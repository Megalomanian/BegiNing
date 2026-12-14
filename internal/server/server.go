package server

import (
	"compress/gzip"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"mime"
	"net"
	"net/http"
	"os"
	"path"
	"regexp"
	"strings"
	"sync"
	"time"

	"github.com/Megalomanian/BegiNing/internal/jwgl"
	"github.com/Megalomanian/BegiNing/internal/pool"
	"github.com/Megalomanian/BegiNing/internal/ranking"
	"github.com/Megalomanian/BegiNing/internal/store"
)

const (
	CookieName       = "nxu_portal_token"
	challengeTTL     = 300 * time.Second
	challengeMaxSize = 2048
	pwdFailWindow    = 600 * time.Second
	pwdFailMax       = 5
)

var mobileUARegex = regexp.MustCompile(`(?i)Android|iPhone|iPad|iPod|Mobile|HarmonyOS`)

type challengeEntry struct {
	id        string
	createdAt time.Time
	cookies   []store.CookieItem
}

type ChallengeStore struct {
	mu      sync.Mutex
	entries map[string]challengeEntry
}

func NewChallengeStore() *ChallengeStore {
	return &ChallengeStore{entries: make(map[string]challengeEntry)}
}

func (cs *ChallengeStore) cleanupLocked(now time.Time) {
	for k, v := range cs.entries {
		if now.Sub(v.createdAt) > challengeTTL {
			delete(cs.entries, k)
		}
	}
	if len(cs.entries) >= challengeMaxSize {
		// Evict oldest entries
		var oldestKey string
		var oldestTime time.Time
		for len(cs.entries) >= challengeMaxSize {
			oldestKey = ""
			for k, v := range cs.entries {
				if oldestKey == "" || v.createdAt.Before(oldestTime) {
					oldestKey = k
					oldestTime = v.createdAt
				}
			}
			if oldestKey == "" {
				break
			}
			delete(cs.entries, oldestKey)
		}
	}
}

func (cs *ChallengeStore) Put(cookies []store.CookieItem) string {
	var buf [18]byte
	_, _ = rand.Read(buf[:])
	id := base64.RawURLEncoding.EncodeToString(buf[:])
	now := time.Now()

	cs.mu.Lock()
	cs.cleanupLocked(now)
	cs.entries[id] = challengeEntry{id: id, createdAt: now, cookies: cookies}
	cs.mu.Unlock()
	return id
}

func (cs *ChallengeStore) Pop(id string) ([]store.CookieItem, bool) {
	if id == "" {
		return nil, false
	}
	now := time.Now()
	cs.mu.Lock()
	defer cs.mu.Unlock()
	cs.cleanupLocked(now)
	e, ok := cs.entries[id]
	if !ok {
		return nil, false
	}
	delete(cs.entries, id)
	return e.cookies, true
}

type PwdFailTracker struct {
	mu    sync.Mutex
	fails map[string][]time.Time
}

func NewPwdFailTracker() *PwdFailTracker {
	return &PwdFailTracker{fails: make(map[string][]time.Time)}
}

func (pt *PwdFailTracker) IsRateLimited(sid string) bool {
	now := time.Now()
	pt.mu.Lock()
	defer pt.mu.Unlock()
	kept := pt.fails[sid][:0]
	for _, ts := range pt.fails[sid] {
		if now.Sub(ts) < pwdFailWindow {
			kept = append(kept, ts)
		}
	}
	if len(kept) == 0 {
		delete(pt.fails, sid)
		return false
	}
	pt.fails[sid] = kept
	return len(kept) >= pwdFailMax
}

func (pt *PwdFailTracker) RecordFail(sid string) {
	now := time.Now()
	pt.mu.Lock()
	defer pt.mu.Unlock()
	if len(pt.fails) > 10000 {
		for k, list := range pt.fails {
			if len(list) == 0 || now.Sub(list[len(list)-1]) >= pwdFailWindow {
				delete(pt.fails, k)
			}
		}
	}
	pt.fails[sid] = append(pt.fails[sid], now)
}

func (pt *PwdFailTracker) Clear(sid string) {
	pt.mu.Lock()
	delete(pt.fails, sid)
	pt.mu.Unlock()
}

type ipRateLimiter struct {
	mu      sync.Mutex
	hits    map[string][]time.Time
	limit   int
	window  time.Duration
}

func newIPRateLimiter(limit int, window time.Duration) *ipRateLimiter {
	return &ipRateLimiter{
		hits:   make(map[string][]time.Time),
		limit:  limit,
		window: window,
	}
}

func (rl *ipRateLimiter) Allow(ip string) bool {
	now := time.Now()
	rl.mu.Lock()
	defer rl.mu.Unlock()
	if len(rl.hits) > 16384 {
		for k, list := range rl.hits {
			if len(list) == 0 || now.Sub(list[len(list)-1]) >= rl.window {
				delete(rl.hits, k)
			}
		}
	}
	list := rl.hits[ip]
	kept := list[:0]
	for _, ts := range list {
		if now.Sub(ts) < rl.window {
			kept = append(kept, ts)
		}
	}
	if len(kept) >= rl.limit {
		rl.hits[ip] = kept
		return false
	}
	rl.hits[ip] = append(kept, now)
	return true
}

type staticAsset struct {
	data        []byte
	etag        string
	contentType string
}

// Server serves the BegiNing HTTP API, SSE streaming, and embedded static frontend.
type Server struct {
	store      *store.PortalStore
	pool       *pool.UpstreamSessionManager
	jwglBase   string
	staticFS   fs.FS
	assets     map[string]staticAsset
	challenges *ChallengeStore
	pwdFails   *PwdFailTracker
	capLimiter *ipRateLimiter
	preLimiter *ipRateLimiter
	mux        *http.ServeMux
}

func NewServer(st *store.PortalStore, mgr *pool.UpstreamSessionManager, staticFS fs.FS, jwglBase string) (*Server, error) {
	if jwglBase == "" {
		jwglBase = jwgl.DefaultBaseURL
	}
	sub, err := fs.Sub(staticFS, "static")
	if err != nil {
		return nil, err
	}
	assets, err := loadStaticAssets(sub)
	if err != nil {
		return nil, err
	}

	s := &Server{
		store:      st,
		pool:       mgr,
		jwglBase:   jwglBase,
		staticFS:   sub,
		assets:     assets,
		challenges: NewChallengeStore(),
		pwdFails:   NewPwdFailTracker(),
		capLimiter: newIPRateLimiter(30, time.Minute),
		preLimiter: newIPRateLimiter(60, time.Minute),
		mux:        http.NewServeMux(),
	}
	s.registerRoutes()
	return s, nil
}

func loadStaticAssets(sub fs.FS) (map[string]staticAsset, error) {
	assets := make(map[string]staticAsset)
	err := fs.WalkDir(sub, ".", func(p string, d fs.DirEntry, werr error) error {
		if werr != nil || d.IsDir() {
			return werr
		}
		data, err := fs.ReadFile(sub, p)
		if err != nil {
			return err
		}
		sum := sha256.Sum256(data)
		etag := `"` + hex.EncodeToString(sum[:8]) + `"`
		ext := strings.ToLower(path.Ext(p))
		ctype := mime.TypeByExtension(ext)
		switch ext {
		case ".html":
			ctype = "text/html; charset=utf-8"
		case ".css":
			ctype = "text/css; charset=utf-8"
		case ".js":
			ctype = "application/javascript; charset=utf-8"
		case ".svg":
			ctype = "image/svg+xml"
		case ".webmanifest":
			ctype = "application/manifest+json; charset=utf-8"
		case ".ico":
			ctype = "image/x-icon"
		case ".png":
			ctype = "image/png"
		}
		if ctype == "" {
			ctype = "application/octet-stream"
		}
		assets[p] = staticAsset{data: data, etag: etag, contentType: ctype}
		return nil
	})
	return assets, err
}

func (s *Server) registerRoutes() {
	s.mux.HandleFunc("GET /{$}", s.handleIndex)
	s.mux.HandleFunc("GET /m", s.handleMobile)
	s.mux.HandleFunc("GET /favicon.ico", s.handleFavicon)
	s.mux.HandleFunc("GET /static/{filepath...}", s.handleStatic)
	s.mux.HandleFunc("GET /download/BegiNing-android.apk", s.handleDownloadAPK)
	s.mux.HandleFunc("HEAD /download/BegiNing-android.apk", s.handleDownloadAPK)
	s.mux.HandleFunc("GET /download/latest.apk", s.handleDownloadAPK)
	s.mux.HandleFunc("HEAD /download/latest.apk", s.handleDownloadAPK)

	s.mux.HandleFunc("GET /api/health", s.handleHealth)
	s.mux.HandleFunc("GET /api/announcement", s.handleGetPublicAnnouncement)
	s.mux.HandleFunc("GET /api/app/version", s.handleGetPublicAppVersion)
	s.mux.HandleFunc("GET /api/auth/precheck", s.handlePrecheck)
	s.mux.HandleFunc("GET /api/auth/status", s.handleAuthStatus)
	s.mux.HandleFunc("GET /api/auth/captcha", s.handleCaptcha)
	s.mux.HandleFunc("POST /api/auth/login", s.handleLogin)
	s.mux.HandleFunc("POST /api/auth/logout", s.handleLogout)

	s.mux.HandleFunc("GET /api/dashboard", s.handleDashboard)
	s.mux.HandleFunc("GET /api/sync/progress", s.handleSyncProgress)
	s.mux.HandleFunc("POST /api/sync/stream", s.handleSyncStream)
	s.mux.HandleFunc("POST /api/sync", s.handleSync)
	s.mux.HandleFunc("GET /api/timetable/{semester_id}", s.handleTimetable)
	s.mux.HandleFunc("GET /api/grades/detail/{grade_id}", s.handleGradeDetail)

	s.mux.HandleFunc("GET /api/ranking/me", s.handleMyRanking)
	s.mux.HandleFunc("GET /api/admin/ranking/cohorts", s.handleAdminListCohorts)
	s.mux.HandleFunc("POST /api/admin/ranking/import", s.handleAdminImport)
	s.mux.HandleFunc("POST /api/admin/ranking/cohort-meta", s.handleAdminCohortMeta)
	s.mux.HandleFunc("DELETE /api/admin/ranking/baseline", s.handleAdminClearBaseline)
	s.mux.HandleFunc("GET /api/admin/announcement", s.handleAdminGetAnnouncement)
	s.mux.HandleFunc("POST /api/admin/announcement", s.handleAdminSetAnnouncement)
	s.mux.HandleFunc("DELETE /api/admin/announcement", s.handleAdminDisableAnnouncement)
	s.mux.HandleFunc("GET /api/admin/app/version", s.handleAdminGetAppVersion)
	s.mux.HandleFunc("POST /api/admin/app/version", s.handleAdminSetAppVersion)
	s.mux.HandleFunc("DELETE /api/admin/app/version", s.handleAdminDisableAppVersion)
}

// Handler returns the root http.Handler wrapped with panic recovery and safe gzip compression.
func (s *Server) Handler() http.Handler {
	return recoverMiddleware(gzipMiddleware(s.mux))
}

func recoverMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if rec := recover(); rec != nil {
				writeJSON(w, http.StatusInternalServerError, map[string]any{"detail": "INTERNAL_ERROR"})
			}
		}()
		next.ServeHTTP(w, r)
	})
}

type gzipResponseWriter struct {
	http.ResponseWriter
	gz          *gzip.Writer
	wroteHeader bool
	bypass      bool
}

func (g *gzipResponseWriter) WriteHeader(code int) {
	if g.wroteHeader {
		return
	}
	g.wroteHeader = true
	ct := g.Header().Get("Content-Type")
	if strings.HasPrefix(ct, "text/event-stream") || g.Header().Get("Content-Encoding") != "" || code == http.StatusNoContent || code == http.StatusNotModified {
		g.bypass = true
		g.ResponseWriter.WriteHeader(code)
		return
	}
	g.Header().Del("Content-Length")
	g.Header().Set("Content-Encoding", "gzip")
	g.Header().Add("Vary", "Accept-Encoding")
	g.ResponseWriter.WriteHeader(code)
}

func (g *gzipResponseWriter) Write(p []byte) (int, error) {
	if !g.wroteHeader {
		g.WriteHeader(http.StatusOK)
	}
	if g.bypass {
		return g.ResponseWriter.Write(p)
	}
	if g.gz == nil {
		g.gz, _ = gzip.NewWriterLevel(g.ResponseWriter, gzip.BestSpeed)
	}
	return g.gz.Write(p)
}

func (g *gzipResponseWriter) Flush() {
	if g.gz != nil {
		_ = g.gz.Flush()
	}
	if f, ok := g.ResponseWriter.(http.Flusher); ok {
		f.Flush()
	}
}

func (g *gzipResponseWriter) Close() {
	if g.gz != nil {
		_ = g.gz.Close()
	}
}

func gzipMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Never buffer or compress SSE stream, binary downloads, or HEAD requests
		if r.Method == http.MethodHead ||
			r.URL.Path == "/api/sync/stream" ||
			strings.HasPrefix(r.URL.Path, "/download/") ||
			!strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") {
			next.ServeHTTP(w, r)
			return
		}
		grw := &gzipResponseWriter{ResponseWriter: w}
		defer grw.Close()
		next.ServeHTTP(grw, r)
	})
}

func clientIP(r *http.Request) string {
	if cf := strings.TrimSpace(r.Header.Get("CF-Connecting-IP")); cf != "" {
		return cf
	}
	if xff := strings.TrimSpace(r.Header.Get("X-Forwarded-For")); xff != "" {
		first := strings.TrimSpace(strings.Split(xff, ",")[0])
		if first != "" {
			return first
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err == nil && host != "" {
		return host
	}
	return r.RemoteAddr
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	data, err := json.Marshal(payload)
	if err != nil {
		http.Error(w, "encode error", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_, _ = w.Write(data)
}

func attachForeverCookie(w http.ResponseWriter, r *http.Request, token string) {
	isHTTPS := r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
	http.SetCookie(w, &http.Cookie{
		Name:     CookieName,
		Value:    token,
		MaxAge:   store.CookieMaxAge,
		HttpOnly: true,
		Secure:   isHTTPS,
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})
}

func extractTokens(r *http.Request) (cookieTok, headerTok string) {
	if c, err := r.Cookie(CookieName); err == nil {
		cookieTok = c.Value
	}
	headerTok = strings.TrimSpace(r.Header.Get("X-Portal-Token"))
	return cookieTok, headerTok
}

func (s *Server) resolveSession(r *http.Request) *store.DeviceSession {
	cookieTok, headerTok := extractTokens(r)
	if cookieTok != "" {
		if sess, err := s.store.GetDeviceSessionWithAccount(r.Context(), cookieTok); err == nil && sess != nil {
			return sess
		}
	}
	if headerTok != "" {
		if sess, err := s.store.GetDeviceSessionWithAccount(r.Context(), headerTok); err == nil && sess != nil {
			return sess
		}
	}
	return nil
}

func (s *Server) requireSession(w http.ResponseWriter, r *http.Request) (*store.DeviceSession, bool) {
	sess := s.resolveSession(r)
	if sess == nil {
		writeJSON(w, http.StatusUnauthorized, map[string]any{"detail": "UNAUTHORIZED"})
		return nil, false
	}
	return sess, true
}

func (s *Server) requireAdmin(w http.ResponseWriter, r *http.Request) bool {
	if !s.store.VerifyAdminToken(r.Header.Get("X-Admin-Token")) {
		writeJSON(w, http.StatusForbidden, map[string]any{"detail": "INVALID_ADMIN_TOKEN"})
		return false
	}
	return true
}

func (s *Server) serveEmbeddedFile(w http.ResponseWriter, r *http.Request, name, cacheControl string, varyUA bool) {
	asset, ok := s.assets[name]
	if !ok {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", asset.contentType)
	w.Header().Set("ETag", asset.etag)
	if cacheControl != "" {
		w.Header().Set("Cache-Control", cacheControl)
	}
	if varyUA {
		w.Header().Set("Vary", "User-Agent")
	}
	if inm := r.Header.Get("If-None-Match"); inm != "" && strings.Contains(inm, asset.etag) {
		w.WriteHeader(http.StatusNotModified)
		return
	}
	w.WriteHeader(http.StatusOK)
	if r.Method != http.MethodHead {
		_, _ = w.Write(asset.data)
	}
}

func (s *Server) handleIndex(w http.ResponseWriter, r *http.Request) {
	view := r.URL.Query().Get("view")
	ua := r.Header.Get("User-Agent")
	if view == "mobile" || (view != "desktop" && mobileUARegex.MatchString(ua)) {
		s.serveEmbeddedFile(w, r, "mobile.html", "no-cache", true)
		return
	}
	s.serveEmbeddedFile(w, r, "index.html", "no-cache", true)
}

func (s *Server) handleMobile(w http.ResponseWriter, r *http.Request) {
	s.serveEmbeddedFile(w, r, "mobile.html", "no-cache", false)
}

func (s *Server) handleFavicon(w http.ResponseWriter, r *http.Request) {
	s.serveEmbeddedFile(w, r, "favicon.ico", "public, max-age=86400", false)
}

func (s *Server) handleStatic(w http.ResponseWriter, r *http.Request) {
	rel := path.Clean("/" + r.PathValue("filepath"))
	rel = strings.TrimPrefix(rel, "/")
	if rel == "" || rel == "." {
		http.NotFound(w, r)
		return
	}
	s.serveEmbeddedFile(w, r, rel, "public, max-age=86400", false)
}

func (s *Server) handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"ok": true,
		"ts": float64(time.Now().UnixNano()) / 1e9,
	})
}

func (s *Server) handlePrecheck(w http.ResponseWriter, r *http.Request) {
	if !s.preLimiter.Allow(clientIP(r)) {
		writeJSON(w, http.StatusTooManyRequests, map[string]any{"detail": "RATE_LIMITED"})
		return
	}
	sid := strings.TrimSpace(r.URL.Query().Get("student_id"))
	if len(sid) < 5 {
		writeJSON(w, http.StatusOK, map[string]any{"can_fast_attach": false})
		return
	}
	acct, err := s.store.GetUpstreamAccount(r.Context(), sid)
	canAttach := err == nil && acct != nil && acct.UpstreamAlive && acct.HasPasswordHash
	writeJSON(w, http.StatusOK, map[string]any{"can_fast_attach": canAttach})
}

func (s *Server) handleAuthStatus(w http.ResponseWriter, r *http.Request) {
	sess := s.resolveSession(r)
	if sess == nil {
		writeJSON(w, http.StatusOK, map[string]any{"authenticated": false})
		return
	}
	attachForeverCookie(w, r, sess.RawToken)
	writeJSON(w, http.StatusOK, map[string]any{
		"authenticated":     true,
		"portal_token":      sess.RawToken,
		"student_id":        sess.StudentID,
		"student_name":      sess.StudentName,
		"upstream_alive":    sess.UpstreamAlive,
		"active_devices":    sess.ActiveDevices,
		"last_keepalive_at": sess.LastKeepaliveAt,
		"last_sync_at":      sess.LastSyncAt,
		"expires_at":        sess.ExpiresAt,
	})
}

func (s *Server) handleCaptcha(w http.ResponseWriter, r *http.Request) {
	if !s.capLimiter.Allow(clientIP(r)) {
		writeJSON(w, http.StatusTooManyRequests, map[string]any{"detail": "请求验证码过于频繁，请稍后再试"})
		return
	}
	if err := s.pool.AcquireForeground(r.Context()); err != nil {
		writeJSON(w, http.StatusServiceUnavailable, map[string]any{"detail": "服务器繁忙，请稍后重试"})
		return
	}
	cl := jwgl.NewClient(s.jwglBase)
	dataURL, err := cl.FetchCaptchaChallenge(r.Context())
	s.pool.ReleaseForeground()

	if err != nil {
		writeJSON(w, http.StatusBadGateway, map[string]any{"detail": "无法连接宁大教务系统获取验证码: " + err.Error()})
		return
	}
	cid := s.challenges.Put(cl.ExportCookies())
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":           true,
		"challenge_id": cid,
		"image":        dataURL,
	})
}

type loginRequest struct {
	ChallengeID string `json:"challenge_id"`
	Username    string `json:"username"`
	Password    string `json:"password"`
	Captcha     string `json:"captcha"`
	DeferSync   bool   `json:"defer_sync"`
}

func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
	var body loginRequest
	if err := json.NewDecoder(io.LimitReader(r.Body, 64*1024)).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"ok": false, "message": "Invalid JSON"})
		return
	}
	sid := strings.TrimSpace(body.Username)
	uaLabel := r.Header.Get("User-Agent")
	if len(uaLabel) > 100 {
		uaLabel = uaLabel[:100]
	}
	cookieTok, headerTok := extractTokens(r)
	existingTok := cookieTok
	if existingTok == "" {
		existingTok = headerTok
	}

	if s.pwdFails.IsRateLimited(sid) {
		writeJSON(w, http.StatusTooManyRequests, map[string]any{
			"ok":         false,
			"error_type": "rate_limited",
			"message":    "密码错误次数过多，请 10 分钟后再试",
			"message_en": "Too many failed attempts. Try again in 10 minutes.",
		})
		return
	}

	ctx := r.Context()
	// Path 1: Fast-attach onto existing live upstream JSESSIONID without CAPTCHA
	acct, _ := s.store.GetUpstreamAccount(ctx, sid)
	if acct != nil && acct.UpstreamAlive && acct.HasPasswordHash {
		pwdOK, _ := s.store.VerifyStudentPassword(ctx, sid, body.Password)
		if pwdOK {
			s.pwdFails.Clear(sid)
			actor := s.pool.GetActor(sid)
			if actor.EnsureAlive(ctx, false) {
				if body.ChallengeID != "" {
					s.challenges.Pop(body.ChallengeID)
				}
				rawToken, err := s.store.CreateOrRefreshDeviceSession(ctx, sid, uaLabel, existingTok)
				if err != nil {
					writeJSON(w, http.StatusInternalServerError, map[string]any{"ok": false, "message": err.Error()})
					return
				}
				attachForeverCookie(w, r, rawToken)
				writeJSON(w, http.StatusOK, map[string]any{
					"ok":              true,
					"attached_shared": true,
					"portal_token":    rawToken,
					"student_id":      sid,
					"student_name":    acct.StudentName,
				})
				return
			}
			if strings.TrimSpace(body.Captcha) == "" {
				writeJSON(w, http.StatusBadRequest, map[string]any{
					"ok":         false,
					"error_type": "need_captcha",
					"message":    "教务源站会话刚刚过期，请输入图形验证码重新连接",
					"message_en": "EAMS session just expired. Please enter the CAPTCHA to reconnect.",
				})
				return
			}
		} else if strings.TrimSpace(body.Captcha) == "" {
			s.pwdFails.RecordFail(sid)
			writeJSON(w, http.StatusBadRequest, map[string]any{
				"ok":         false,
				"error_type": "credentials",
				"message":    "教务密码不正确（若你近期修改过教务密码，请点击下方使用验证码重新登录）",
				"message_en": "Incorrect password.",
			})
			return
		}
	}

	// Path 2: Standard EAMS Login with manual CAPTCHA
	if strings.TrimSpace(body.Captcha) == "" || body.ChallengeID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{
			"ok":         false,
			"error_type": "need_captcha",
			"message":    "请输入图形验证码",
			"message_en": "Please enter the verification code.",
		})
		return
	}

	challengeCookies, ok := s.challenges.Pop(body.ChallengeID)
	if !ok {
		writeJSON(w, http.StatusBadRequest, map[string]any{
			"ok":         false,
			"error_type": "captcha_expired",
			"message":    "验证码会话已过期，已自动刷新验证码",
			"message_en": "CAPTCHA challenge expired. Refreshed automatically.",
		})
		return
	}

	if err := s.pool.AcquireForeground(ctx); err != nil {
		writeJSON(w, http.StatusServiceUnavailable, map[string]any{
			"ok":         false,
			"error_type": "busy",
			"message":    "当前登录人数较多，请稍后再试",
		})
		return
	}
	tempClient := jwgl.NewClient(s.jwglBase)
	tempClient.ImportCookies(challengeCookies)
	loginOK, errType, msg, studentName := tempClient.SubmitLogin(ctx, sid, body.Password, body.Captcha)
	s.pool.ReleaseForeground()

	if !loginOK {
		if errType == "credentials" {
			s.pwdFails.RecordFail(sid)
		}
		writeJSON(w, http.StatusBadRequest, map[string]any{
			"ok":         false,
			"error_type": errType,
			"message":    msg,
		})
		return
	}

	s.pwdFails.Clear(sid)
	actor := s.pool.GetActor(sid)
	if err := actor.AdoptAuthenticatedClient(ctx, tempClient, studentName, body.Password); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"ok": false, "message": err.Error()})
		return
	}
	rawToken, err := s.store.CreateOrRefreshDeviceSession(ctx, sid, uaLabel, existingTok)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"ok": false, "message": err.Error()})
		return
	}

	syncErrMsg := ""
	if !body.DeferSync {
		if _, serr := actor.Sync(ctx, true); serr != nil {
			syncErrMsg = serr.Error()
		} else if snaps, gerr := s.store.GetAllSnapshots(ctx, sid); gerr == nil {
			if p, okP := snaps["profile"]; okP {
				var prof jwgl.Profile
				if json.Unmarshal(p.Data, &prof) == nil && prof.Name != "" {
					studentName = prof.Name
				}
			}
		}
	}

	attachForeverCookie(w, r, rawToken)
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":              true,
		"attached_shared": false,
		"sync_deferred":   body.DeferSync,
		"portal_token":    rawToken,
		"student_id":      sid,
		"student_name":    studentName,
		"sync_warning":    syncErrMsg,
	})
}

func (s *Server) handleLogout(w http.ResponseWriter, r *http.Request) {
	cookieTok, headerTok := extractTokens(r)
	tok := cookieTok
	if tok == "" {
		tok = headerTok
	}
	sid, remaining, _ := s.store.RevokeDeviceSession(r.Context(), tok)
	if headerTok != "" && headerTok != tok {
		if sid2, rem2, err := s.store.RevokeDeviceSession(r.Context(), headerTok); err == nil && sid2 != "" {
			sid, remaining = sid2, rem2
		}
	}
	if sid != "" && remaining == 0 {
		s.pool.DropActor(sid)
	}
	http.SetCookie(w, &http.Cookie{
		Name:   CookieName,
		Value:  "",
		MaxAge: -1,
		Path:   "/",
	})
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":                true,
		"remaining_devices": remaining,
	})
}

func (s *Server) buildDashboardMap(ctx context.Context, sess *store.DeviceSession) (map[string]any, error) {
	sid := sess.StudentID
	snaps, err := s.store.GetAllSnapshots(ctx, sid)
	if err != nil {
		return nil, err
	}

	var profile any = map[string]any{"student_id": sid, "name": sess.StudentName}
	if p, ok := snaps["profile"]; ok && len(p.Data) > 0 {
		profile = p.Data
	}

	var semesters any = []any{}
	if sem, ok := snaps["semesters"]; ok && len(sem.Data) > 0 {
		semesters = sem.Data
	}

	curSem := ""
	if cs, ok := snaps["current_semester_id"]; ok && len(cs.Data) > 0 {
		_ = json.Unmarshal(cs.Data, &curSem)
	}

	var timetable any = map[string]any{"semester_id": curSem, "courses": []any{}}
	if tt, ok := snaps["timetable:"+curSem]; ok && len(tt.Data) > 0 {
		timetable = tt.Data
	} else if ttLat, ok := snaps["timetable:latest"]; ok && len(ttLat.Data) > 0 {
		timetable = ttLat.Data
	}

	now := time.Now()
	var exams any = map[string]any{"items": []any{}, "external_registrations": []any{}, "cet_scores": []any{}}
	var examItems []ranking.ExamBrief
	var examCETScores []ranking.CETScore
	if ex, ok := snaps["exams"]; ok && len(ex.Data) > 0 {
		var parsedEx jwgl.ExamsData
		if json.Unmarshal(ex.Data, &parsedEx) == nil {
			parsedEx.Items = jwgl.RefreshAndSortExams(parsedEx.Items, now)
			if parsedEx.ExternalRegistrations == nil {
				parsedEx.ExternalRegistrations = []jwgl.ExternalRegistration{}
			}
			if parsedEx.CETScores == nil {
				parsedEx.CETScores = []ranking.CETScore{}
			}
			exams = parsedEx
			examCETScores = parsedEx.CETScores
			examItems = make([]ranking.ExamBrief, 0, len(parsedEx.Items))
			for _, it := range parsedEx.Items {
				examItems = append(examItems, ranking.ExamBrief{
					CourseCode: it.CourseCode,
					CourseName: it.CourseName,
					ExamType:   it.ExamType,
					Batch:      it.Batch,
					Date:       it.Date,
					Time:       it.Time,
					Room:       it.Room,
					Seat:       it.Seat,
					DaysLeft:   it.DaysLeft,
					Upcoming:   it.Upcoming,
				})
			}
		} else {
			exams = ex.Data
		}
	}

	var grades any = map[string]any{"summary": map[string]any{}, "semester_trend": []any{}, "cet_scores": []any{}, "items": []any{}}
	if gr, ok := snaps["grades"]; ok && len(gr.Data) > 0 {
		grades = gr.Data
	}

	timetablesBySem := make(map[string]json.RawMessage)
	for k, v := range snaps {
		if strings.HasPrefix(k, "timetable:") && k != "timetable:latest" {
			semKey := strings.SplitN(k, ":", 2)[1]
			timetablesBySem[semKey] = v.Data
		}
	}

	rankRes, err := s.store.GetPrivacySafeRankingForStudent(ctx, sid)
	if err != nil {
		rankRes = store.PrivacySafeRanking{Available: false, Reason: "NO_GRADES_OR_COHORT"}
	}

	var profInput ranking.ProfileInput
	if p, ok := snaps["profile"]; ok && len(p.Data) > 0 {
		_ = json.Unmarshal(p.Data, &profInput)
	}
	var gradesInput ranking.GradesInput
	var gradeSummary struct {
		WeightedGPA   *float64 `json:"weighted_gpa"`
		CalculatedGPA *float64 `json:"calculated_gpa"`
		TotalCredits  float64  `json:"total_credits"`
	}
	if gr, ok := snaps["grades"]; ok && len(gr.Data) > 0 {
		_ = json.Unmarshal(gr.Data, &gradesInput)
		var gWrap struct {
			Summary struct {
				WeightedGPA   *float64 `json:"weighted_gpa"`
				CalculatedGPA *float64 `json:"calculated_gpa"`
				TotalCredits  float64  `json:"total_credits"`
			} `json:"summary"`
		}
		if json.Unmarshal(gr.Data, &gWrap) == nil {
			gradeSummary = gWrap.Summary
		}
	}
	curSchoolYear, curTerm := "", ""
	if sem, ok := snaps["semesters"]; ok && len(sem.Data) > 0 {
		var semList []struct {
			ID         string `json:"id"`
			SchoolYear string `json:"school_year"`
			Term       string `json:"term"`
		}
		if json.Unmarshal(sem.Data, &semList) == nil {
			for _, sm := range semList {
				if sm.ID == curSem && curSem != "" {
					curSchoolYear = sm.SchoolYear
					curTerm = sm.Term
					break
				}
			}
			if curSchoolYear == "" && len(semList) > 0 {
				curSchoolYear = semList[0].SchoolYear
				curTerm = semList[0].Term
			}
		}
	}
	var curCourses []ranking.TimetableCourseBrief
	if rawTT, ok := timetable.(json.RawMessage); ok && len(rawTT) > 0 {
		var ttWrap struct {
			Courses []ranking.TimetableCourseBrief `json:"courses"`
		}
		if json.Unmarshal(rawTT, &ttWrap) == nil {
			curCourses = ttWrap.Courses
		}
	}
	electiveAudit := ranking.ComputeElectiveAudit(profInput, gradesInput, curCourses)
	ba24Audit := ranking.ComputeBA24ElectiveAudit(profInput, gradesInput, curCourses)
	academicWarning := ranking.ComputeAcademicWarning(ranking.WarningInput{
		Profile:           profInput,
		Grades:            gradesInput,
		WeightedGPA:       gradeSummary.WeightedGPA,
		CalculatedGPA:     gradeSummary.CalculatedGPA,
		TotalCredits:      gradeSummary.TotalCredits,
		Exams:             examItems,
		ExamCETScores:     examCETScores,
		CurrentSchoolYear: curSchoolYear,
		CurrentTerm:       curTerm,
		Now:               now,
	})

	studentName := sess.StudentName
	if p, ok := snaps["profile"]; ok {
		var pObj struct {
			Name string `json:"name"`
		}
		if json.Unmarshal(p.Data, &pObj) == nil && pObj.Name != "" {
			studentName = pObj.Name
		}
	}

	dash := map[string]any{
		"portal_token": sess.RawToken,
		"session": map[string]any{
			"student_id":        sid,
			"student_name":      studentName,
			"upstream_alive":    sess.UpstreamAlive,
			"active_devices":    sess.ActiveDevices,
			"last_keepalive_at": sess.LastKeepaliveAt,
			"last_sync_at":      sess.LastSyncAt,
			"expires_at":        sess.ExpiresAt,
		},
		"profile":             profile,
		"semesters":           semesters,
		"current_semester_id": curSem,
		"timetable":           timetable,
		"timetables_by_sem":   timetablesBySem,
		"exams":               exams,
		"grades":              grades,
		"ranking":             rankRes,
		"elective_audit":      electiveAudit,
		"elective_catalog":    ranking.GetElectiveCatalog2025JSON(),
		"academic_warning":    academicWarning,
		"announcement":        s.store.GetActiveAnnouncement(),
		"app_update":          s.store.GetActiveAppUpdate(),
	}
	if ba24Audit != nil {
		dash["ba24_audit"] = ba24Audit
	}
	return dash, nil
}

func (s *Server) handleDashboard(w http.ResponseWriter, r *http.Request) {
	sess, ok := s.requireSession(w, r)
	if !ok {
		return
	}
	attachForeverCookie(w, r, sess.RawToken)
	dash, err := s.buildDashboardMap(r.Context(), sess)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"detail": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, dash)
}

func (s *Server) handleSyncProgress(w http.ResponseWriter, r *http.Request) {
	sess, ok := s.requireSession(w, r)
	if !ok {
		return
	}
	actor := s.pool.GetActor(sess.StudentID)
	writeJSON(w, http.StatusOK, actor.ProgressState())
}

func (s *Server) handleSyncStream(w http.ResponseWriter, r *http.Request) {
	sess, ok := s.requireSession(w, r)
	if !ok {
		return
	}
	force := r.URL.Query().Get("force") == "true"
	rawTok := sess.RawToken
	sid := sess.StudentID
	actor := s.pool.GetActor(sid)

	rc := http.NewResponseController(w)
	_ = rc.SetWriteDeadline(time.Time{})

	w.Header().Set("Content-Type", "text/event-stream; charset=utf-8")
	w.Header().Set("Cache-Control", "no-cache, no-transform")
	w.Header().Set("X-Accel-Buffering", "no")
	w.Header().Set("Connection", "keep-alive")
	w.WriteHeader(http.StatusOK)

	// 1 KB SSE comment flush padding for reverse proxies & Cloudflare HTTP/2
	_, _ = w.Write([]byte(": " + strings.Repeat(" ", 1024) + "\n\n"))
	_ = rc.Flush()

	ch := actor.SubscribeProgress()
	defer actor.UnsubscribeProgress(ch)

	syncErrCh := make(chan error, 1)
	go func() {
		_, err := actor.Sync(r.Context(), force)
		syncErrCh <- err
	}()

	writeEvent := func(v any) {
		b, err := json.Marshal(v)
		if err != nil {
			return
		}
		_, _ = w.Write([]byte("data: "))
		_, _ = w.Write(b)
		_, _ = w.Write([]byte("\n\n"))
		_ = rc.Flush()
	}

	ticker := time.NewTicker(250 * time.Millisecond)
	defer ticker.Stop()

	var syncErr error
	done := false
	for !done {
		select {
		case evt := <-ch:
			writeEvent(evt)
		case syncErr = <-syncErrCh:
			done = true
		case <-ticker.C:
			_, _ = w.Write([]byte(": ping\n\n"))
			_ = rc.Flush()
		case <-r.Context().Done():
			return
		}
	}

	for {
		select {
		case evt := <-ch:
			writeEvent(evt)
		default:
			goto finished
		}
	}

finished:
	if syncErr != nil {
		code := 502
		if errors.Is(syncErr, jwgl.ErrUpstreamExpired) {
			code = 409
		}
		writeEvent(map[string]any{
			"type":   "error",
			"code":   code,
			"detail": syncErr.Error(),
		})
		return
	}

	freshSess, _ := s.store.GetDeviceSessionWithAccount(r.Context(), rawTok)
	if freshSess == nil {
		freshSess = sess
	}
	dash, err := s.buildDashboardMap(r.Context(), freshSess)
	if err != nil {
		writeEvent(map[string]any{"type": "error", "code": 500, "detail": err.Error()})
		return
	}
	writeEvent(map[string]any{
		"type":      "done",
		"percent":   100,
		"dashboard": dash,
	})
}

func (s *Server) handleSync(w http.ResponseWriter, r *http.Request) {
	sess, ok := s.requireSession(w, r)
	if !ok {
		return
	}
	force := r.URL.Query().Get("force") == "true"
	actor := s.pool.GetActor(sess.StudentID)
	if _, err := actor.Sync(r.Context(), force); err != nil {
		if errors.Is(err, jwgl.ErrUpstreamExpired) {
			writeJSON(w, http.StatusConflict, map[string]any{"detail": "UPSTREAM_EXPIRED"})
			return
		}
		writeJSON(w, http.StatusBadGateway, map[string]any{"detail": err.Error()})
		return
	}
	s.handleDashboard(w, r)
}

func (s *Server) handleTimetable(w http.ResponseWriter, r *http.Request) {
	sess, ok := s.requireSession(w, r)
	if !ok {
		return
	}
	semID := r.PathValue("semester_id")
	refresh := r.URL.Query().Get("refresh") == "true"
	ctx := r.Context()

	cachedRaw, updatedAt, err := s.store.GetSnapshot(ctx, sess.StudentID, "timetable:"+semID)
	if err == nil && len(cachedRaw) > 0 && !refresh {
		var check struct {
			Week1Monday string `json:"week1_monday"`
		}
		if json.Unmarshal(cachedRaw, &check) == nil && check.Week1Monday != "" {
			writeJSON(w, http.StatusOK, map[string]any{
				"timetable":  cachedRaw,
				"updated_at": updatedAt,
				"from_cache": true,
			})
			return
		}
	}

	latestRaw, _, _ := s.store.GetSnapshot(ctx, sess.StudentID, "timetable:latest")
	var latestMeta struct {
		StdIDs   string `json:"std_ids"`
		ClassIDs string `json:"class_ids"`
	}
	if len(latestRaw) > 0 {
		_ = json.Unmarshal(latestRaw, &latestMeta)
	}

	if !sess.UpstreamAlive || latestMeta.StdIDs == "" {
		var fallback any = map[string]any{"semester_id": semID, "courses": []any{}}
		if len(cachedRaw) > 0 {
			fallback = cachedRaw
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"timetable":        fallback,
			"updated_at":       updatedAt,
			"from_cache":       true,
			"upstream_expired": !sess.UpstreamAlive,
		})
		return
	}

	actor := s.pool.GetActor(sess.StudentID)
	data, err := actor.FetchSemesterTimetable(ctx, semID, latestMeta.StdIDs, latestMeta.ClassIDs)
	if err != nil {
		var fallback any = map[string]any{"semester_id": semID, "courses": []any{}}
		if len(cachedRaw) > 0 {
			fallback = cachedRaw
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"timetable":        fallback,
			"updated_at":       updatedAt,
			"from_cache":       true,
			"upstream_expired": true,
		})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"timetable":  data,
		"updated_at": float64(time.Now().UnixNano()) / 1e9,
		"from_cache": false,
	})
}

func (s *Server) handleGradeDetail(w http.ResponseWriter, r *http.Request) {
	sess, ok := s.requireSession(w, r)
	if !ok {
		return
	}
	gradeID := r.PathValue("grade_id")
	ctx := r.Context()

	cachedRaw, _, err := s.store.GetSnapshot(ctx, sess.StudentID, "grade_detail:"+gradeID)
	if err == nil && len(cachedRaw) > 0 {
		writeJSON(w, http.StatusOK, map[string]any{
			"ok":         true,
			"details":    cachedRaw,
			"from_cache": true,
		})
		return
	}
	if !sess.UpstreamAlive {
		writeJSON(w, http.StatusConflict, map[string]any{"detail": "UPSTREAM_EXPIRED"})
		return
	}
	actor := s.pool.GetActor(sess.StudentID)
	det, err := actor.FetchGradeDetail(ctx, gradeID)
	if err != nil {
		writeJSON(w, http.StatusConflict, map[string]any{"detail": "UPSTREAM_EXPIRED"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":         true,
		"details":    det,
		"from_cache": false,
	})
}

func (s *Server) handleMyRanking(w http.ResponseWriter, r *http.Request) {
	sess, ok := s.requireSession(w, r)
	if !ok {
		return
	}
	res, err := s.store.GetPrivacySafeRankingForStudent(r.Context(), sess.StudentID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"detail": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, res)
}

func (s *Server) handleAdminListCohorts(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	cohorts, err := s.store.ListCohortsAdminSummary(r.Context())
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"detail": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "cohorts": cohorts})
}

type adminImportRequest struct {
	CSVText          string `json:"csv_text"`
	DefaultYear      string `json:"default_year"`
	DefaultMajor     string `json:"default_major"`
	DefaultDirection string `json:"default_direction"`
	DefaultCollege   string `json:"default_college"`
	OfficialTotal    int    `json:"official_total"`
	OverwriteLive    bool   `json:"overwrite_live"`
}

func (s *Server) handleAdminImport(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	var body adminImportRequest
	if err := json.NewDecoder(io.LimitReader(r.Body, 4<<20)).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"detail": "Invalid JSON"})
		return
	}
	entries := ranking.ParseBaselineCSVText(body.CSVText, body.DefaultYear, body.DefaultMajor, body.DefaultDirection, body.DefaultCollege)
	if len(entries) == 0 && body.OfficialTotal <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]any{
			"detail": "未能解析出有效记录，请确认包含「学号」与「加权平均分」列，并填写年级与专业",
		})
		return
	}

	ctx := r.Context()
	res := store.ImportResult{Cohorts: []string{}}
	if len(entries) > 0 {
		var err error
		res, err = s.store.ImportBaselineEntries(ctx, entries, body.OverwriteLive)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]any{"detail": err.Error()})
			return
		}
	}

	if body.OfficialTotal > 0 {
		targetCK := ""
		if len(res.Cohorts) == 1 {
			targetCK = res.Cohorts[0]
		} else if body.DefaultYear != "" && body.DefaultMajor != "" {
			targetCK, _, _, _ = ranking.NormalizeCohort(body.DefaultYear, body.DefaultMajor, body.DefaultDirection)
		}
		if targetCK != "" {
			_ = s.store.SetCohortOfficialTotal(ctx, targetCK, body.OfficialTotal, "")
		}
	}

	cohorts, _ := s.store.ListCohortsAdminSummary(ctx)
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":           true,
		"imported":     res.Imported,
		"skipped_live": res.SkippedLive,
		"cohorts":      res.Cohorts,
		"all_cohorts":  cohorts,
	})
}

type adminCohortMetaRequest struct {
	Year          string `json:"year"`
	Major         string `json:"major"`
	Direction     string `json:"direction"`
	CohortKey     string `json:"cohort_key"`
	OfficialTotal int    `json:"official_total"`
	Note          string `json:"note"`
}

func (s *Server) handleAdminCohortMeta(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	var body adminCohortMetaRequest
	if err := json.NewDecoder(io.LimitReader(r.Body, 64*1024)).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"detail": "Invalid JSON"})
		return
	}
	ck := strings.TrimSpace(body.CohortKey)
	if ck == "" {
		ck, _, _, _ = ranking.NormalizeCohort(body.Year, body.Major, body.Direction)
	}
	if ck == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"detail": "Missing cohort_key or year+major"})
		return
	}
	if err := s.store.SetCohortOfficialTotal(r.Context(), ck, body.OfficialTotal, body.Note); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"detail": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "cohort_key": ck})
}

func (s *Server) handleAdminClearBaseline(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	ck := strings.TrimSpace(r.URL.Query().Get("cohort_key"))
	if ck == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"detail": "Missing cohort_key"})
		return
	}
	deleted, err := s.store.ClearCohortBaseline(r.Context(), ck)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"detail": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "deleted": deleted})
}

func (s *Server) handleDownloadAPK(w http.ResponseWriter, r *http.Request) {
	apkPath := s.store.UploadedAPKPath()
	f, err := os.Open(apkPath)
	if err != nil {
		writeJSON(w, http.StatusNotFound, map[string]any{"detail": "APK_NOT_UPLOADED"})
		return
	}
	defer f.Close()

	info, err := f.Stat()
	if err != nil || info.IsDir() {
		writeJSON(w, http.StatusNotFound, map[string]any{"detail": "APK_NOT_UPLOADED"})
		return
	}

	etag := fmt.Sprintf(`"%x-%x"`, info.ModTime().Unix(), info.Size())
	w.Header().Set("ETag", etag)
	w.Header().Set("Content-Type", "application/vnd.android.package-archive")
	w.Header().Set("Content-Disposition", `attachment; filename="BegiNing-android.apk"`)
	w.Header().Set("Cache-Control", "public, max-age=300")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	http.ServeContent(w, r, "BegiNing-android.apk", info.ModTime(), f)
}

func (s *Server) handleGetPublicAnnouncement(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":           true,
		"announcement": s.store.GetActiveAnnouncement(),
	})
}

func (s *Server) handleAdminGetAnnouncement(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":           true,
		"announcement": s.store.GetAnnouncementConfig(),
	})
}

type adminAnnouncementRequest struct {
	store.Announcement
	BumpID bool `json:"bump_id"`
}

func (s *Server) handleAdminSetAnnouncement(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	var req adminAnnouncementRequest
	req.ShowOnce = true
	if err := json.NewDecoder(io.LimitReader(r.Body, 128*1024)).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"detail": "Invalid JSON"})
		return
	}
	saved, err := s.store.SaveAnnouncement(req.Announcement, req.BumpID)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"detail": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":           true,
		"announcement": saved,
	})
}

func (s *Server) handleAdminDisableAnnouncement(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	saved, err := s.store.DisableAnnouncement()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"detail": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":           true,
		"announcement": saved,
	})
}

func (s *Server) handleGetPublicAppVersion(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Cache-Control", "no-store")
	platform := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("platform")))
	if platform == "" {
		platform = "android"
	}
	var active *store.AppUpdateConfig
	if platform == "android" {
		active = s.store.GetActiveAppUpdate()
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":         true,
		"platform":   platform,
		"app_update": active,
	})
}

func (s *Server) handleAdminGetAppVersion(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":         true,
		"app_update": s.store.GetAppUpdateConfig(),
	})
}

type adminAppUpdateRequest struct {
	store.AppUpdateConfig
	AutoSHA256 bool `json:"auto_sha256"`
}

func (s *Server) handleAdminSetAppVersion(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	var req adminAppUpdateRequest
	if err := json.NewDecoder(io.LimitReader(r.Body, 128*1024)).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"detail": "Invalid JSON"})
		return
	}
	saved, err := s.store.SaveAppUpdate(req.AppUpdateConfig, req.AutoSHA256)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"detail": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":         true,
		"app_update": saved,
	})
}

func (s *Server) handleAdminDisableAppVersion(w http.ResponseWriter, r *http.Request) {
	if !s.requireAdmin(w, r) {
		return
	}
	saved, err := s.store.DisableAppUpdate()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"detail": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":         true,
		"app_update": saved,
	})
}
