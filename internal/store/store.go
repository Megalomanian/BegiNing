package store

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"database/sql"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"runtime"
	"sort"
	"strings"
	"sync"
	"time"

	_ "modernc.org/sqlite"

	"github.com/Megalomanian/BegiNing/internal/crypto"
	"github.com/Megalomanian/BegiNing/internal/ranking"
)

const (
	SessionTTLSeconds = 10 * 365 * 86400
	CookieMaxAge      = 400 * 86400
	sessionCacheTTL   = 30 * time.Second
	sessionCacheMax   = 16384
)

// CookieItem mirrors Python requests cookie dict format stored in encrypted_cookies.
type CookieItem struct {
	Name   string `json:"name"`
	Value  string `json:"value"`
	Domain string `json:"domain"`
	Path   string `json:"path"`
}

// UpstreamAccount holds one row from upstream_accounts with decrypted cookies.
type UpstreamAccount struct {
	StudentID         string       `json:"student_id"`
	StudentName       string       `json:"student_name"`
	Cookies           []CookieItem `json:"cookies"`
	UpstreamAlive     bool         `json:"upstream_alive"`
	HasPasswordHash   bool         `json:"has_password_hash"`
	LastUpstreamReqAt float64      `json:"last_upstream_req_at"`
	LastSyncAt        float64      `json:"last_sync_at"`
	UpdatedAt         float64      `json:"updated_at"`
}

// ActiveAccountSummary is lightweight metadata used by Keepalive/WarmBoot sweeps without decrypting cookies.
type ActiveAccountSummary struct {
	StudentID         string
	LastUpstreamReqAt float64
	LastSyncAt        float64
}

// DeviceSession holds an authenticated device session joined with upstream account state.
type DeviceSession struct {
	TokenHash       string  `json:"token_hash"`
	RawToken        string  `json:"raw_token"`
	StudentID       string  `json:"student_id"`
	StudentName     string  `json:"student_name"`
	UpstreamAlive   bool    `json:"upstream_alive"`
	ActiveDevices   int     `json:"active_devices"`
	LastKeepaliveAt float64 `json:"last_keepalive_at"`
	LastSyncAt      float64 `json:"last_sync_at"`
	CreatedAt       float64 `json:"created_at"`
	ExpiresAt       float64 `json:"expires_at"`
}

// SnapshotEntry holds a raw JSON payload and timestamp from student_snapshots.
type SnapshotEntry struct {
	Data      json.RawMessage `json:"data"`
	UpdatedAt float64         `json:"updated_at"`
}

// CohortSummary is returned to admin endpoints and CLI `list`.
type CohortSummary struct {
	CohortKey     string `json:"cohort_key"`
	CohortYear    string `json:"cohort_year"`
	College       string `json:"college"`
	Major         string `json:"major"`
	Direction     string `json:"direction"`
	RecordedTotal int    `json:"recorded_total"`
	LiveCount     int    `json:"live_count"`
	BaselineCount int    `json:"baseline_count"`
	OfficialTotal int    `json:"official_total"`
	LabelZH       string `json:"label_zh"`
}

// ImportResult summarizes a baseline CSV/TSV import.
type ImportResult struct {
	Imported    int      `json:"imported"`
	SkippedLive int      `json:"skipped_live"`
	Cohorts     []string `json:"cohorts"`
}

// RankingCohortInfo describes the student's cohort in privacy-safe ranking output.
type RankingCohortInfo struct {
	Year      string `json:"year"`
	College   string `json:"college"`
	Major     string `json:"major"`
	Direction string `json:"direction"`
	LabelZH   string `json:"label_zh"`
	LabelEN   string `json:"label_en"`
}

// RankingMyMetrics mirrors Python `my_metrics` in `/api/ranking/me`.
type RankingMyMetrics struct {
	CoreWeightedAvg       float64                    `json:"core_weighted_avg"`
	BaoyanScore92         float64                    `json:"baoyan_score_92"`
	CoreGPA               *float64                   `json:"core_gpa"`
	CoreCredits           float64                    `json:"core_credits"`
	CoreCoursesCount      int                        `json:"core_courses_count"`
	ExcludedElectiveCount int                        `json:"excluded_elective_count"`
	UnreleasedCount       int                        `json:"unreleased_count"`
	ExcludedElectives     []ranking.ExcludedElective `json:"excluded_electives"`
	Eligibility           ranking.Eligibility        `json:"eligibility"`
}

// RankingPosition mirrors Python `rank` in `/api/ranking/me`.
type RankingPosition struct {
	Position              int      `json:"position"`
	RecordedTotal         int      `json:"recorded_total"`
	LivePortalCount       int      `json:"live_portal_count"`
	BaselineImportedCount int      `json:"baseline_imported_count"`
	OfficialTotal         *int     `json:"official_total"`
	PercentileTop         float64  `json:"percentile_top"`
	OfficialPercentileTop *float64 `json:"official_percentile_top"`
	InTop30Pct            bool     `json:"in_top_30_pct"`
}

// PrivacySafeRanking is the strict-isolation output for `/api/ranking/me` and `/api/dashboard`.
type PrivacySafeRanking struct {
	Available bool               `json:"available"`
	Reason    string             `json:"reason,omitempty"`
	Cohort    *RankingCohortInfo `json:"cohort,omitempty"`
	MyMetrics *RankingMyMetrics  `json:"my_metrics,omitempty"`
	Rank      *RankingPosition   `json:"rank,omitempty"`
}

type cachedSessionItem struct {
	sess      DeviceSession
	cachedAt  time.Time
}

// PortalStore manages SQLite WAL persistence (dual write/read pools), Fernet cookies, and session cache.
type PortalStore struct {
	DataDir        string
	DBPath         string
	KeyPath        string
	AdminTokenPath string

	fernet     *crypto.Fernet
	adminToken string
	writeDB    *sql.DB
	readDB     *sql.DB

	cacheMu sync.RWMutex
	cache   map[string]cachedSessionItem

	annMu      sync.RWMutex
	annModTime time.Time
	annCached  *Announcement

	updMu      sync.RWMutex
	updModTime time.Time
	updCached  *AppUpdateConfig
}

// ResolveDataDir returns BEGINING_DATA_DIR, falling back to NXU_PORTAL_DATA_DIR or ./data.
func ResolveDataDir() string {
	if v := strings.TrimSpace(os.Getenv("BEGINING_DATA_DIR")); v != "" {
		return v
	}
	if v := strings.TrimSpace(os.Getenv("NXU_PORTAL_DATA_DIR")); v != "" {
		return v
	}
	return "data"
}

// NewPortalStore initializes dataDir, secret.key, admin.token, dual SQLite pools, and migrates legacy tables.
func NewPortalStore(dataDir string) (*PortalStore, error) {
	if strings.TrimSpace(dataDir) == "" {
		dataDir = ResolveDataDir()
	}
	if err := os.MkdirAll(dataDir, 0o700); err != nil {
		return nil, err
	}
	_ = os.Chmod(dataDir, 0o700)

	keyPath := filepath.Join(dataDir, "secret.key")
	adminPath := filepath.Join(dataDir, "admin.token")
	dbPath := filepath.Join(dataDir, "portal.db")

	fernet, err := crypto.LoadOrCreateKey(keyPath)
	if err != nil {
		return nil, fmt.Errorf("load secret.key: %w", err)
	}
	adminTok, err := ensureAdminToken(adminPath)
	if err != nil {
		return nil, fmt.Errorf("load admin.token: %w", err)
	}

	writeDSN := sqliteDSN(dbPath, false)
	writeDB, err := sql.Open("sqlite", writeDSN)
	if err != nil {
		return nil, fmt.Errorf("open writeDB: %w", err)
	}
	writeDB.SetMaxOpenConns(1)
	writeDB.SetMaxIdleConns(1)
	writeDB.SetConnMaxLifetime(0)

	if err := initSchemaAndMigrate(writeDB, dbPath, dataDir); err != nil {
		_ = writeDB.Close()
		return nil, err
	}

	readDSN := sqliteDSN(dbPath, true)
	readDB, err := sql.Open("sqlite", readDSN)
	if err != nil {
		_ = writeDB.Close()
		return nil, fmt.Errorf("open readDB: %w", err)
	}
	readConns := max(8, runtime.NumCPU()*4)
	readDB.SetMaxOpenConns(readConns)
	readDB.SetMaxIdleConns(max(4, runtime.NumCPU()*2))
	readDB.SetConnMaxLifetime(30 * time.Minute)

	s := &PortalStore{
		DataDir:        dataDir,
		DBPath:         dbPath,
		KeyPath:        keyPath,
		AdminTokenPath: adminPath,
		fernet:         fernet,
		adminToken:     adminTok,
		writeDB:        writeDB,
		readDB:         readDB,
		cache:          make(map[string]cachedSessionItem),
	}

	_ = os.Chmod(dbPath, 0o600)
	_, _ = s.BackfillMissingLiveRankings(context.Background())
	return s, nil
}

// Close closes both database pools.
func (s *PortalStore) Close() error {
	var errs []error
	if s.readDB != nil {
		if err := s.readDB.Close(); err != nil {
			errs = append(errs, err)
		}
	}
	if s.writeDB != nil {
		if err := s.writeDB.Close(); err != nil {
			errs = append(errs, err)
		}
	}
	return errors.Join(errs...)
}

func sqliteDSN(dbPath string, readOnly bool) string {
	slashPath := filepath.ToSlash(dbPath)
	if readOnly {
		return fmt.Sprintf("%s?_pragma=busy_timeout(15000)&_pragma=synchronous(NORMAL)&_pragma=query_only(1)&_pragma=cache_size(-16000)", slashPath)
	}
	return fmt.Sprintf("%s?_pragma=busy_timeout(15000)&_pragma=journal_mode(WAL)&_pragma=synchronous(NORMAL)&_pragma=cache_size(-16000)", slashPath)
}

func ensureAdminToken(path string) (string, error) {
	if data, err := os.ReadFile(path); err == nil {
		return strings.TrimSpace(string(data)), nil
	} else if !os.IsNotExist(err) {
		return "", err
	}
	var buf [24]byte
	if _, err := rand.Read(buf[:]); err != nil {
		return "", err
	}
	tok := base64.RawURLEncoding.EncodeToString(buf[:])
	if err := os.WriteFile(path, []byte(tok+"\n"), 0o600); err != nil {
		return "", err
	}
	_ = os.Chmod(path, 0o600)
	return tok, nil
}

// ReadAdminToken returns the current admin token from disk (creating it if removed).
func (s *PortalStore) ReadAdminToken() (string, error) {
	return ensureAdminToken(s.AdminTokenPath)
}

// VerifyAdminToken checks candidate against admin.token using constant-time comparison.
func (s *PortalStore) VerifyAdminToken(candidate string) bool {
	c := strings.TrimSpace(candidate)
	if c == "" {
		return false
	}
	expected, err := ensureAdminToken(s.AdminTokenPath)
	if err != nil || expected == "" {
		return false
	}
	return hmac.Equal([]byte(c), []byte(expected))
}

func initSchemaAndMigrate(db *sql.DB, dbPath, dataDir string) error {
	if _, err := db.Exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;`); err != nil {
		return fmt.Errorf("set sqlite WAL pragmas: %w", err)
	}

	const schema = `
CREATE TABLE IF NOT EXISTS upstream_accounts (
	student_id TEXT PRIMARY KEY,
	student_name TEXT NOT NULL DEFAULT '',
	encrypted_cookies BLOB NOT NULL,
	upstream_alive INTEGER NOT NULL DEFAULT 1,
	password_hash TEXT NOT NULL DEFAULT '',
	last_upstream_req_at REAL NOT NULL DEFAULT 0,
	last_sync_at REAL NOT NULL DEFAULT 0,
	updated_at REAL NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS device_sessions (
	token_hash TEXT PRIMARY KEY,
	student_id TEXT NOT NULL,
	device_label TEXT NOT NULL DEFAULT '',
	created_at REAL NOT NULL,
	expires_at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_device_student ON device_sessions(student_id);

CREATE TABLE IF NOT EXISTS student_snapshots (
	student_id TEXT NOT NULL,
	section TEXT NOT NULL,
	payload_json TEXT NOT NULL,
	updated_at REAL NOT NULL,
	PRIMARY KEY (student_id, section)
);

CREATE TABLE IF NOT EXISTS baoyan_cohort_entries (
	student_id TEXT PRIMARY KEY,
	cohort_key TEXT NOT NULL,
	cohort_year TEXT NOT NULL,
	college TEXT NOT NULL DEFAULT '',
	major TEXT NOT NULL,
	direction TEXT NOT NULL DEFAULT '',
	core_weighted_avg REAL NOT NULL,
	baoyan_score_92 REAL NOT NULL,
	core_gpa REAL NOT NULL DEFAULT 0,
	core_credits REAL NOT NULL DEFAULT 0,
	core_courses_count INTEGER NOT NULL DEFAULT 0,
	source TEXT NOT NULL DEFAULT 'live',
	updated_at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_baoyan_cohort ON baoyan_cohort_entries(cohort_key);

CREATE TABLE IF NOT EXISTS baoyan_cohort_meta (
	cohort_key TEXT PRIMARY KEY,
	official_total INTEGER NOT NULL DEFAULT 0,
	note TEXT NOT NULL DEFAULT '',
	updated_at REAL NOT NULL
);`
	if _, err := db.Exec(schema); err != nil {
		return fmt.Errorf("create schema: %w", err)
	}

	// Seamless migration of legacy `portal_sessions` table if present
	var legacyName string
	err := db.QueryRow(`SELECT name FROM sqlite_master WHERE type='table' AND name='portal_sessions'`).Scan(&legacyName)
	if err == nil && legacyName == "portal_sessions" {
		ts := time.Now().Format("20060102150405")
		bak := filepath.Join(dataDir, "portal.db.bak-pre-pool-"+ts)
		_ = copyFile(dbPath, bak)
		_ = os.Chmod(bak, 0o600)

		tx, txErr := db.Begin()
		if txErr != nil {
			return txErr
		}
		defer func() { _ = tx.Rollback() }()

		rows, qErr := tx.Query(`SELECT token_hash, student_id, student_name, encrypted_cookies, upstream_alive, created_at, expires_at, last_keepalive_at, last_sync_at FROM portal_sessions ORDER BY last_keepalive_at DESC`)
		if qErr != nil {
			return qErr
		}
		now := nowUnixFloat()
		seenStudents := make(map[string]bool)
		type legacyRow struct {
			tokenHash       string
			studentID       string
			studentName     sql.NullString
			encCookies      []byte
			upstreamAlive   int
			createdAt       float64
			expiresAt       float64
			lastKeepaliveAt sql.NullFloat64
			lastSyncAt      sql.NullFloat64
		}
		var legacyRows []legacyRow
		for rows.Next() {
			var r legacyRow
			if err := rows.Scan(&r.tokenHash, &r.studentID, &r.studentName, &r.encCookies, &r.upstreamAlive, &r.createdAt, &r.expiresAt, &r.lastKeepaliveAt, &r.lastSyncAt); err != nil {
				_ = rows.Close()
				return err
			}
			legacyRows = append(legacyRows, r)
		}
		_ = rows.Close()

		for _, r := range legacyRows {
			exp := r.expiresAt
			if now+SessionTTLSeconds > exp {
				exp = now + SessionTTLSeconds
			}
			if _, err := tx.Exec(
				`INSERT OR IGNORE INTO device_sessions (token_hash, student_id, device_label, created_at, expires_at) VALUES (?, ?, 'migrated', ?, ?)`,
				r.tokenHash, r.studentID, r.createdAt, exp,
			); err != nil {
				return err
			}
			if !seenStudents[r.studentID] {
				seenStudents[r.studentID] = true
				lastKeep := now
				if r.lastKeepaliveAt.Valid && r.lastKeepaliveAt.Float64 > 0 {
					lastKeep = r.lastKeepaliveAt.Float64
				}
				if _, err := tx.Exec(
					`INSERT OR IGNORE INTO upstream_accounts (student_id, student_name, encrypted_cookies, upstream_alive, password_hash, last_upstream_req_at, last_sync_at, updated_at) VALUES (?, ?, ?, ?, '', ?, ?, ?)`,
					r.studentID, r.studentName.String, r.encCookies, r.upstreamAlive, lastKeep, r.lastSyncAt.Float64, now,
				); err != nil {
					return err
				}
			}
		}
		if _, err := tx.Exec(`ALTER TABLE portal_sessions RENAME TO portal_sessions_migrated_bak`); err != nil {
			return err
		}
		if err := tx.Commit(); err != nil {
			return err
		}
	}
	return nil
}

func copyFile(src, dst string) error {
	in, err := os.Open(src)
	if err != nil {
		return err
	}
	defer in.Close()
	out, err := os.Create(dst)
	if err != nil {
		return err
	}
	defer out.Close()
	if _, err := io.Copy(out, in); err != nil {
		return err
	}
	return out.Close()
}

func nowUnixFloat() float64 {
	return float64(time.Now().UnixNano()) / 1e9
}

// EncryptCookies encrypts a slice of CookieItem using Fernet.
func (s *PortalStore) EncryptCookies(cookies []CookieItem) ([]byte, error) {
	if cookies == nil {
		cookies = []CookieItem{}
	}
	raw, err := json.Marshal(cookies)
	if err != nil {
		return nil, err
	}
	return s.fernet.Encrypt(raw)
}

// DecryptCookies decrypts encrypted_cookies; returns an empty slice on invalid/empty blobs.
func (s *PortalStore) DecryptCookies(blob []byte) []CookieItem {
	if len(blob) == 0 {
		return []CookieItem{}
	}
	raw, err := s.fernet.Decrypt(blob)
	if err != nil {
		return []CookieItem{}
	}
	var out []CookieItem
	if err := json.Unmarshal(raw, &out); err != nil || out == nil {
		return []CookieItem{}
	}
	return out
}

func (s *PortalStore) invalidateStudentCache(studentID string) {
	s.cacheMu.Lock()
	for k, v := range s.cache {
		if v.sess.StudentID == studentID {
			delete(s.cache, k)
		}
	}
	s.cacheMu.Unlock()
}

func (s *PortalStore) invalidateTokenCache(tokenHash string) {
	s.cacheMu.Lock()
	delete(s.cache, tokenHash)
	s.cacheMu.Unlock()
}

func (s *PortalStore) putSessionCache(tokenHash string, sess DeviceSession) {
	s.cacheMu.Lock()
	if len(s.cache) >= sessionCacheMax {
		// Evict expired first, otherwise clear a small batch
		now := time.Now()
		evicted := 0
		for k, v := range s.cache {
			if now.Sub(v.cachedAt) > sessionCacheTTL {
				delete(s.cache, k)
				evicted++
			}
		}
		if evicted == 0 {
			for k := range s.cache {
				delete(s.cache, k)
				evicted++
				if evicted >= 1024 {
					break
				}
			}
		}
	}
	s.cache[tokenHash] = cachedSessionItem{sess: sess, cachedAt: time.Now()}
	s.cacheMu.Unlock()
}

// ---- Upstream Account Operations ----

// UpsertUpstreamAccount inserts or updates the single upstream_accounts row for studentID.
func (s *PortalStore) UpsertUpstreamAccount(ctx context.Context, studentID string, cookies []CookieItem, alive bool, studentName, rawPassword string) error {
	now := nowUnixFloat()
	enc, err := s.EncryptCookies(cookies)
	if err != nil {
		return err
	}
	pwdHash := ""
	if rawPassword != "" {
		pwdHash, err = crypto.HashPasswordScrypt(rawPassword)
		if err != nil {
			return err
		}
	}
	aliveInt := 0
	if alive {
		aliveInt = 1
	}
	_, err = s.writeDB.ExecContext(ctx, `
		INSERT INTO upstream_accounts (
			student_id, student_name, encrypted_cookies, upstream_alive,
			password_hash, last_upstream_req_at, last_sync_at, updated_at
		) VALUES (?, ?, ?, ?, ?, ?, 0, ?)
		ON CONFLICT(student_id) DO UPDATE SET
			encrypted_cookies = excluded.encrypted_cookies,
			upstream_alive = excluded.upstream_alive,
			student_name = CASE WHEN excluded.student_name != '' THEN excluded.student_name ELSE upstream_accounts.student_name END,
			password_hash = CASE WHEN excluded.password_hash != '' THEN excluded.password_hash ELSE upstream_accounts.password_hash END,
			last_upstream_req_at = excluded.last_upstream_req_at,
			updated_at = excluded.updated_at
	`, studentID, studentName, enc, aliveInt, pwdHash, now, now)
	if err == nil {
		s.invalidateStudentCache(studentID)
	}
	return err
}

// GetUpstreamAccount fetches and decrypts the upstream account for studentID.
func (s *PortalStore) GetUpstreamAccount(ctx context.Context, studentID string) (*UpstreamAccount, error) {
	var (
		sid         string
		name        string
		encCookies  []byte
		aliveInt    int
		pwdHash     string
		lastReqAt   float64
		lastSyncAt  float64
		updatedAt   float64
	)
	err := s.readDB.QueryRowContext(ctx, `
		SELECT student_id, student_name, encrypted_cookies, upstream_alive, password_hash,
		       last_upstream_req_at, last_sync_at, updated_at
		FROM upstream_accounts
		WHERE student_id = ?
	`, studentID).Scan(&sid, &name, &encCookies, &aliveInt, &pwdHash, &lastReqAt, &lastSyncAt, &updatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &UpstreamAccount{
		StudentID:         sid,
		StudentName:       name,
		Cookies:           s.DecryptCookies(encCookies),
		UpstreamAlive:     aliveInt != 0,
		HasPasswordHash:   pwdHash != "",
		LastUpstreamReqAt: lastReqAt,
		LastSyncAt:        lastSyncAt,
		UpdatedAt:         updatedAt,
	}, nil
}

// VerifyStudentPassword checks rawPassword against stored scrypt hash.
func (s *PortalStore) VerifyStudentPassword(ctx context.Context, studentID, password string) (bool, error) {
	var pwdHash string
	err := s.readDB.QueryRowContext(ctx, `SELECT password_hash FROM upstream_accounts WHERE student_id = ?`, studentID).Scan(&pwdHash)
	if errors.Is(err, sql.ErrNoRows) || pwdHash == "" {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	return crypto.VerifyPasswordScrypt(password, pwdHash), nil
}

// UpdateUpstreamTouch updates upstream_alive and optionally refreshed cookies.
func (s *PortalStore) UpdateUpstreamTouch(ctx context.Context, studentID string, alive bool, cookies []CookieItem, studentName string) error {
	now := nowUnixFloat()
	var err error
	if alive && cookies != nil {
		var enc []byte
		enc, err = s.EncryptCookies(cookies)
		if err != nil {
			return err
		}
		_, err = s.writeDB.ExecContext(ctx, `
			UPDATE upstream_accounts
			SET upstream_alive = 1,
				encrypted_cookies = ?,
				last_upstream_req_at = ?,
				updated_at = ?,
				student_name = CASE WHEN ? != '' THEN ? ELSE student_name END
			WHERE student_id = ?
		`, enc, now, now, studentName, studentName, studentID)
	} else {
		_, err = s.writeDB.ExecContext(ctx, `
			UPDATE upstream_accounts SET upstream_alive = 0, updated_at = ? WHERE student_id = ?
		`, now, studentID)
	}
	if err == nil {
		s.invalidateStudentCache(studentID)
	}
	return err
}

// MarkSynced records last_sync_at on upstream_accounts.
func (s *PortalStore) MarkSynced(ctx context.Context, studentID, studentName string) error {
	now := nowUnixFloat()
	_, err := s.writeDB.ExecContext(ctx, `
		UPDATE upstream_accounts
		SET last_sync_at = ?, last_upstream_req_at = ?, updated_at = ?,
			student_name = CASE WHEN ? != '' THEN ? ELSE student_name END
		WHERE student_id = ?
	`, now, now, now, studentName, studentName, studentID)
	if err == nil {
		s.invalidateStudentCache(studentID)
	}
	return err
}

// ListActiveUpstreamStudentIDs returns lightweight info for upstream_alive=1 accounts with >=1 valid device session.
func (s *PortalStore) ListActiveUpstreamStudentIDs(ctx context.Context) ([]ActiveAccountSummary, error) {
	now := nowUnixFloat()
	rows, err := s.readDB.QueryContext(ctx, `
		SELECT u.student_id, u.last_upstream_req_at, u.last_sync_at
		FROM upstream_accounts u
		WHERE u.upstream_alive = 1
		  AND EXISTS (
			  SELECT 1 FROM device_sessions d
			  WHERE d.student_id = u.student_id AND d.expires_at > ?
		  )
	`, now)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]ActiveAccountSummary, 0)
	for rows.Next() {
		var item ActiveAccountSummary
		if err := rows.Scan(&item.StudentID, &item.LastUpstreamReqAt, &item.LastSyncAt); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

// ---- Device Session Operations ----

// CreateOrRefreshDeviceSession creates or refreshes a per-device token mapped to studentID.
func (s *PortalStore) CreateOrRefreshDeviceSession(ctx context.Context, studentID, deviceLabel, existingToken string) (string, error) {
	now := nowUnixFloat()
	expiresAt := now + SessionTTLSeconds
	label := deviceLabel
	if len(label) > 120 {
		label = label[:120]
	}

	if existingToken != "" {
		th := crypto.HashTokenSHA256(existingToken)
		var sid string
		err := s.readDB.QueryRowContext(ctx, `SELECT student_id FROM device_sessions WHERE token_hash = ?`, th).Scan(&sid)
		if err == nil && sid == studentID {
			if _, uerr := s.writeDB.ExecContext(ctx, `UPDATE device_sessions SET expires_at = ?, device_label = ? WHERE token_hash = ?`, expiresAt, label, th); uerr != nil {
				return "", uerr
			}
			s.invalidateTokenCache(th)
			return existingToken, nil
		}
	}

	var buf [36]byte
	if _, err := rand.Read(buf[:]); err != nil {
		return "", err
	}
	rawToken := base64.RawURLEncoding.EncodeToString(buf[:])
	th := crypto.HashTokenSHA256(rawToken)
	if _, err := s.writeDB.ExecContext(ctx, `
		INSERT INTO device_sessions (token_hash, student_id, device_label, created_at, expires_at)
		VALUES (?, ?, ?, ?, ?)
	`, th, studentID, label, now, expiresAt); err != nil {
		return "", err
	}
	s.invalidateStudentCache(studentID)
	return rawToken, nil
}

// GetDeviceSessionWithAccount resolves a raw portal token (cookie or header) using short-TTL cache + readDB.
func (s *PortalStore) GetDeviceSessionWithAccount(ctx context.Context, rawToken string) (*DeviceSession, error) {
	if rawToken == "" {
		return nil, nil
	}
	th := crypto.HashTokenSHA256(rawToken)
	now := nowUnixFloat()

	s.cacheMu.RLock()
	cached, ok := s.cache[th]
	s.cacheMu.RUnlock()
	if ok && time.Since(cached.cachedAt) < sessionCacheTTL && cached.sess.ExpiresAt >= now {
		copySess := cached.sess
		copySess.RawToken = rawToken
		return &copySess, nil
	}

	var (
		sess          DeviceSession
		studentName   sql.NullString
		upstreamAlive sql.NullInt64
		lastReq       sql.NullFloat64
		lastSync      sql.NullFloat64
	)
	err := s.readDB.QueryRowContext(ctx, `
		SELECT d.token_hash, d.student_id, d.created_at, d.expires_at,
		       u.student_name, u.upstream_alive, u.last_upstream_req_at, u.last_sync_at,
		       (SELECT COUNT(*) FROM device_sessions d2 WHERE d2.student_id = d.student_id AND d2.expires_at > ?) AS active_devices
		FROM device_sessions d
		LEFT JOIN upstream_accounts u ON u.student_id = d.student_id
		WHERE d.token_hash = ?
	`, now, th).Scan(
		&sess.TokenHash, &sess.StudentID, &sess.CreatedAt, &sess.ExpiresAt,
		&studentName, &upstreamAlive, &lastReq, &lastSync, &sess.ActiveDevices,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	if sess.ExpiresAt < now {
		return nil, nil
	}

	if sess.ExpiresAt-now < float64(SessionTTLSeconds-86400) {
		newExp := now + SessionTTLSeconds
		_, _ = s.writeDB.ExecContext(ctx, `UPDATE device_sessions SET expires_at = ? WHERE token_hash = ?`, newExp, th)
		sess.ExpiresAt = newExp
	}

	sess.RawToken = rawToken
	sess.StudentName = studentName.String
	sess.UpstreamAlive = upstreamAlive.Valid && upstreamAlive.Int64 != 0
	sess.LastKeepaliveAt = lastReq.Float64
	sess.LastSyncAt = lastSync.Float64

	s.putSessionCache(th, sess)
	return &sess, nil
}

// RevokeDeviceSession removes only this device's token and returns (student_id, remaining_active_devices).
func (s *PortalStore) RevokeDeviceSession(ctx context.Context, rawToken string) (string, int, error) {
	if rawToken == "" {
		return "", 0, nil
	}
	th := crypto.HashTokenSHA256(rawToken)
	now := nowUnixFloat()

	var sid string
	err := s.readDB.QueryRowContext(ctx, `SELECT student_id FROM device_sessions WHERE token_hash = ?`, th).Scan(&sid)
	if errors.Is(err, sql.ErrNoRows) {
		return "", 0, nil
	}
	if err != nil {
		return "", 0, err
	}

	if _, err := s.writeDB.ExecContext(ctx, `DELETE FROM device_sessions WHERE token_hash = ?`, th); err != nil {
		return "", 0, err
	}
	s.invalidateStudentCache(sid)

	var rem int
	if err := s.readDB.QueryRowContext(ctx, `SELECT COUNT(*) FROM device_sessions WHERE student_id = ? AND expires_at > ?`, sid, now).Scan(&rem); err != nil {
		return sid, 0, err
	}
	return sid, rem, nil
}

// ---- Snapshots & Atomic Sync Persistence ----

// SaveSnapshot saves a single section payload for studentID.
func (s *PortalStore) SaveSnapshot(ctx context.Context, studentID, section string, payload any) error {
	raw, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	now := nowUnixFloat()
	_, err = s.writeDB.ExecContext(ctx, `
		INSERT INTO student_snapshots (student_id, section, payload_json, updated_at)
		VALUES (?, ?, ?, ?)
		ON CONFLICT(student_id, section) DO UPDATE SET
			payload_json = excluded.payload_json,
			updated_at = excluded.updated_at
	`, studentID, section, string(raw), now)
	return err
}

// GetSnapshot returns the raw JSON payload and timestamp for (studentID, section).
func (s *PortalStore) GetSnapshot(ctx context.Context, studentID, section string) (json.RawMessage, float64, error) {
	var raw string
	var updatedAt float64
	err := s.readDB.QueryRowContext(ctx, `SELECT payload_json, updated_at FROM student_snapshots WHERE student_id = ? AND section = ?`, studentID, section).Scan(&raw, &updatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, 0, nil
	}
	if err != nil {
		return nil, 0, err
	}
	return json.RawMessage(raw), updatedAt, nil
}

// GetAllSnapshots fetches all snapshot sections for studentID in a single query.
func (s *PortalStore) GetAllSnapshots(ctx context.Context, studentID string) (map[string]SnapshotEntry, error) {
	rows, err := s.readDB.QueryContext(ctx, `SELECT section, payload_json, updated_at FROM student_snapshots WHERE student_id = ?`, studentID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make(map[string]SnapshotEntry)
	for rows.Next() {
		var sec, raw string
		var ts float64
		if err := rows.Scan(&sec, &raw, &ts); err != nil {
			return nil, err
		}
		out[sec] = SnapshotEntry{Data: json.RawMessage(raw), UpdatedAt: ts}
	}
	return out, rows.Err()
}

// SaveSyncBundle atomically writes all synced snapshots, refreshes Baoyan ranking entry, and updates upstream_accounts in one SQLite transaction.
func (s *PortalStore) SaveSyncBundle(
	ctx context.Context,
	studentID string,
	studentName string,
	cookies []CookieItem,
	sections map[string]any,
	prof ranking.ProfileInput,
	grades ranking.GradesInput,
	exams *ranking.ExamsInput,
) error {
	now := nowUnixFloat()
	encCookies, err := s.EncryptCookies(cookies)
	if err != nil {
		return err
	}

	encodedSections := make(map[string]string, len(sections))
	for sec, payload := range sections {
		b, merr := json.Marshal(payload)
		if merr != nil {
			return merr
		}
		encodedSections[sec] = string(b)
	}

	m := ranking.ComputeBaoyanMetrics(prof, grades, exams)

	tx, err := s.writeDB.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()

	stmt, err := tx.PrepareContext(ctx, `
		INSERT INTO student_snapshots (student_id, section, payload_json, updated_at)
		VALUES (?, ?, ?, ?)
		ON CONFLICT(student_id, section) DO UPDATE SET
			payload_json = excluded.payload_json,
			updated_at = excluded.updated_at
	`)
	if err != nil {
		return err
	}
	for sec, rawJSON := range encodedSections {
		if _, err := stmt.ExecContext(ctx, studentID, sec, rawJSON, now); err != nil {
			_ = stmt.Close()
			return err
		}
	}
	_ = stmt.Close()

	if m.CohortKey != "" && m.CoreWeightedAvg != nil && m.BaoyanScore92 != nil {
		gpa := 0.0
		if m.CoreGPA != nil {
			gpa = *m.CoreGPA
		}
		if _, err := tx.ExecContext(ctx, `
			INSERT INTO baoyan_cohort_entries (
				student_id, cohort_key, cohort_year, college, major, direction,
				core_weighted_avg, baoyan_score_92, core_gpa, core_credits,
				core_courses_count, source, updated_at
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'live', ?)
			ON CONFLICT(student_id) DO UPDATE SET
				cohort_key = excluded.cohort_key,
				cohort_year = excluded.cohort_year,
				college = excluded.college,
				major = excluded.major,
				direction = excluded.direction,
				core_weighted_avg = excluded.core_weighted_avg,
				baoyan_score_92 = excluded.baoyan_score_92,
				core_gpa = excluded.core_gpa,
				core_credits = excluded.core_credits,
				core_courses_count = excluded.core_courses_count,
				source = 'live',
				updated_at = excluded.updated_at
		`,
			studentID, m.CohortKey, m.CohortYear, m.College, m.Major, m.Direction,
			*m.CoreWeightedAvg, *m.BaoyanScore92, gpa, m.CoreCredits, m.CoreCoursesCount, now,
		); err != nil {
			return err
		}
	}

	if _, err := tx.ExecContext(ctx, `
		UPDATE upstream_accounts
		SET upstream_alive = 1,
			encrypted_cookies = ?,
			last_sync_at = ?,
			last_upstream_req_at = ?,
			updated_at = ?,
			student_name = CASE WHEN ? != '' THEN ? ELSE student_name END
		WHERE student_id = ?
	`, encCookies, now, now, now, studentName, studentName, studentID); err != nil {
		return err
	}

	if err := tx.Commit(); err != nil {
		return err
	}
	s.invalidateStudentCache(studentID)
	return nil
}

// ---- Baoyan Ranking Operations ----

func (s *PortalStore) computeMetricsFromSnapshots(ctx context.Context, studentID string) (*ranking.BaoyanMetrics, error) {
	snaps, err := s.GetAllSnapshots(ctx, studentID)
	if err != nil {
		return nil, err
	}
	profSnap, okP := snaps["profile"]
	gradesSnap, okG := snaps["grades"]
	if !okP || !okG {
		return nil, nil
	}
	var prof ranking.ProfileInput
	if err := json.Unmarshal(profSnap.Data, &prof); err != nil {
		return nil, nil
	}
	var grades ranking.GradesInput
	if err := json.Unmarshal(gradesSnap.Data, &grades); err != nil {
		return nil, nil
	}
	var exams *ranking.ExamsInput
	if examsSnap, okE := snaps["exams"]; okE {
		var ex ranking.ExamsInput
		if err := json.Unmarshal(examsSnap.Data, &ex); err == nil {
			exams = &ex
		}
	}
	m := ranking.ComputeBaoyanMetrics(prof, grades, exams)
	return &m, nil
}

// RefreshStudentBaoyanEntry computes and persists the student's live Baoyan entry.
func (s *PortalStore) RefreshStudentBaoyanEntry(ctx context.Context, studentID string) (*ranking.BaoyanMetrics, error) {
	m, err := s.computeMetricsFromSnapshots(ctx, studentID)
	if err != nil || m == nil {
		return m, err
	}
	if m.CohortKey == "" || m.CoreWeightedAvg == nil || m.BaoyanScore92 == nil {
		return m, nil
	}
	gpa := 0.0
	if m.CoreGPA != nil {
		gpa = *m.CoreGPA
	}
	now := nowUnixFloat()
	_, err = s.writeDB.ExecContext(ctx, `
		INSERT INTO baoyan_cohort_entries (
			student_id, cohort_key, cohort_year, college, major, direction,
			core_weighted_avg, baoyan_score_92, core_gpa, core_credits,
			core_courses_count, source, updated_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'live', ?)
		ON CONFLICT(student_id) DO UPDATE SET
			cohort_key = excluded.cohort_key,
			cohort_year = excluded.cohort_year,
			college = excluded.college,
			major = excluded.major,
			direction = excluded.direction,
			core_weighted_avg = excluded.core_weighted_avg,
			baoyan_score_92 = excluded.baoyan_score_92,
			core_gpa = excluded.core_gpa,
			core_credits = excluded.core_credits,
			core_courses_count = excluded.core_courses_count,
			source = 'live',
			updated_at = excluded.updated_at
	`,
		studentID, m.CohortKey, m.CohortYear, m.College, m.Major, m.Direction,
		*m.CoreWeightedAvg, *m.BaoyanScore92, gpa, m.CoreCredits, m.CoreCoursesCount, now,
	)
	return m, err
}

// RebuildAllLiveRankings recomputes baoyan_cohort_entries for all students with grades snapshots.
func (s *PortalStore) RebuildAllLiveRankings(ctx context.Context) (int, error) {
	rows, err := s.readDB.QueryContext(ctx, `SELECT DISTINCT student_id FROM student_snapshots WHERE section = 'grades'`)
	if err != nil {
		return 0, err
	}
	var sids []string
	for rows.Next() {
		var sid string
		if err := rows.Scan(&sid); err != nil {
			_ = rows.Close()
			return 0, err
		}
		sids = append(sids, sid)
	}
	_ = rows.Close()

	cnt := 0
	for _, sid := range sids {
		m, err := s.RefreshStudentBaoyanEntry(ctx, sid)
		if err == nil && m != nil && m.CohortKey != "" && m.CoreWeightedAvg != nil {
			cnt++
		}
	}
	return cnt, nil
}

// BackfillMissingLiveRankings only refreshes students who have grades snapshots but no baoyan_cohort_entries row yet.
func (s *PortalStore) BackfillMissingLiveRankings(ctx context.Context) (int, error) {
	rows, err := s.readDB.QueryContext(ctx, `
		SELECT DISTINCT s.student_id
		FROM student_snapshots s
		LEFT JOIN baoyan_cohort_entries b ON b.student_id = s.student_id
		WHERE s.section = 'grades' AND b.student_id IS NULL
	`)
	if err != nil {
		return 0, err
	}
	var sids []string
	for rows.Next() {
		var sid string
		if err := rows.Scan(&sid); err != nil {
			_ = rows.Close()
			return 0, err
		}
		sids = append(sids, sid)
	}
	_ = rows.Close()

	cnt := 0
	for _, sid := range sids {
		m, err := s.RefreshStudentBaoyanEntry(ctx, sid)
		if err == nil && m != nil && m.CohortKey != "" && m.CoreWeightedAvg != nil {
			cnt++
		}
	}
	return cnt, nil
}

// GetPrivacySafeRankingForStudent reads ONLY the caller's metrics and cohort rank without returning any peer PII/scores.
func (s *PortalStore) GetPrivacySafeRankingForStudent(ctx context.Context, studentID string) (PrivacySafeRanking, error) {
	m, err := s.computeMetricsFromSnapshots(ctx, studentID)
	if err != nil {
		return PrivacySafeRanking{}, err
	}
	if m == nil || m.CohortKey == "" || m.CoreWeightedAvg == nil || m.BaoyanScore92 == nil {
		return PrivacySafeRanking{Available: false, Reason: "NO_GRADES_OR_COHORT"}, nil
	}

	// Ensure student exists in baoyan_cohort_entries (pure read fast path; one-time backfill only if missing)
	var existingSID string
	errCheck := s.readDB.QueryRowContext(ctx, `SELECT student_id FROM baoyan_cohort_entries WHERE student_id = ?`, studentID).Scan(&existingSID)
	if errors.Is(errCheck, sql.ErrNoRows) {
		_, _ = s.RefreshStudentBaoyanEntry(ctx, studentID)
	}

	ck := m.CohortKey
	rows, err := s.readDB.QueryContext(ctx, `
		SELECT student_id, core_weighted_avg, core_gpa, source
		FROM baoyan_cohort_entries
		WHERE cohort_key = ?
	`, ck)
	if err != nil {
		return PrivacySafeRanking{}, err
	}
	type cohortRow struct {
		studentID string
		avg       float64
		gpa       float64
		source    string
	}
	var entries []cohortRow
	for rows.Next() {
		var r cohortRow
		if err := rows.Scan(&r.studentID, &r.avg, &r.gpa, &r.source); err != nil {
			_ = rows.Close()
			return PrivacySafeRanking{}, err
		}
		entries = append(entries, r)
	}
	_ = rows.Close()

	var officialTotalRaw int
	var hasMeta bool
	var note string
	if err := s.readDB.QueryRowContext(ctx, `SELECT official_total, note FROM baoyan_cohort_meta WHERE cohort_key = ?`, ck).Scan(&officialTotalRaw, &note); err == nil {
		hasMeta = true
	}

	sort.Slice(entries, func(i, j int) bool {
		ai := ranking.RoundTo(entries[i].avg, 4)
		aj := ranking.RoundTo(entries[j].avg, 4)
		if ai != aj {
			return ai > aj
		}
		gi := ranking.RoundTo(entries[i].gpa, 4)
		gj := ranking.RoundTo(entries[j].gpa, 4)
		return gi > gj
	})

	recordedTotal := len(entries)
	liveCount := 0
	for _, r := range entries {
		if r.source == "live" {
			liveCount++
		}
	}
	baselineCount := recordedTotal - liveCount

	var prevAvg, prevGPA float64
	hasPrev := false
	curRank := 1
	myPosition := 1
	for idx, r := range entries {
		ra := ranking.RoundTo(r.avg, 4)
		rg := ranking.RoundTo(r.gpa, 4)
		if !hasPrev || ra != prevAvg || rg != prevGPA {
			curRank = idx + 1
			prevAvg, prevGPA = ra, rg
			hasPrev = true
		}
		if r.studentID == studentID {
			myPosition = curRank
			break
		}
	}

	var officialTotal *int
	if hasMeta && officialTotalRaw > 0 {
		v := officialTotalRaw
		officialTotal = &v
	}
	pctDen := recordedTotal
	if pctDen <= 0 {
		pctDen = 1
	}
	percentileTop := ranking.RoundTo((float64(myPosition)/float64(pctDen))*100.0, 1)
	var officialPct *float64
	if officialTotal != nil && *officialTotal >= recordedTotal {
		op := ranking.RoundTo((float64(myPosition)/float64(*officialTotal))*100.0, 1)
		officialPct = &op
	}

	effPct := percentileTop
	if officialPct != nil {
		effPct = *officialPct
	}

	var coreGPAPtr *float64
	if m.CoreGPA != nil {
		v := ranking.RoundTo(*m.CoreGPA, 3)
		coreGPAPtr = &v
	}

	return PrivacySafeRanking{
		Available: true,
		Cohort: &RankingCohortInfo{
			Year:      m.CohortYear,
			College:   m.College,
			Major:     m.Major,
			Direction: m.Direction,
			LabelZH:   ranking.FormatCohortLabel(m.CohortYear, m.Major, m.Direction, "zh"),
			LabelEN:   ranking.FormatCohortLabel(m.CohortYear, m.Major, m.Direction, "en"),
		},
		MyMetrics: &RankingMyMetrics{
			CoreWeightedAvg:       ranking.RoundTo(*m.CoreWeightedAvg, 3),
			BaoyanScore92:         ranking.RoundTo(*m.BaoyanScore92, 3),
			CoreGPA:               coreGPAPtr,
			CoreCredits:           m.CoreCredits,
			CoreCoursesCount:      m.CoreCoursesCount,
			ExcludedElectiveCount: m.ExcludedElectiveCount,
			UnreleasedCount:       m.UnreleasedCount,
			ExcludedElectives:     m.ExcludedElectives,
			Eligibility:           m.Eligibility,
		},
		Rank: &RankingPosition{
			Position:              myPosition,
			RecordedTotal:         recordedTotal,
			LivePortalCount:       liveCount,
			BaselineImportedCount: baselineCount,
			OfficialTotal:         officialTotal,
			PercentileTop:         percentileTop,
			OfficialPercentileTop: officialPct,
			InTop30Pct:            effPct <= 30.0,
		},
	}, nil
}

// ---- Admin Baseline Operations ----

// ImportBaselineEntries bulk-imports CSV/TSV baseline student entries in a single transaction.
func (s *PortalStore) ImportBaselineEntries(ctx context.Context, entries []ranking.BaselineEntry, overwriteLive bool) (ImportResult, error) {
	now := nowUnixFloat()
	res := ImportResult{Cohorts: make([]string, 0)}
	cohortSet := make(map[string]struct{})

	tx, err := s.writeDB.BeginTx(ctx, nil)
	if err != nil {
		return res, err
	}
	defer func() { _ = tx.Rollback() }()

	for _, e := range entries {
		cohortSet[e.CohortKey] = struct{}{}
		var src string
		err := tx.QueryRowContext(ctx, `SELECT source FROM baoyan_cohort_entries WHERE student_id = ?`, e.StudentID).Scan(&src)
		if err == nil && src == "live" && !overwriteLive {
			res.SkippedLive++
			continue
		}
		if _, err := tx.ExecContext(ctx, `
			INSERT INTO baoyan_cohort_entries (
				student_id, cohort_key, cohort_year, college, major, direction,
				core_weighted_avg, baoyan_score_92, core_gpa, core_credits,
				core_courses_count, source, updated_at
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'baseline', ?)
			ON CONFLICT(student_id) DO UPDATE SET
				cohort_key = excluded.cohort_key,
				cohort_year = excluded.cohort_year,
				college = CASE WHEN excluded.college != '' THEN excluded.college ELSE baoyan_cohort_entries.college END,
				major = excluded.major,
				direction = excluded.direction,
				core_weighted_avg = excluded.core_weighted_avg,
				baoyan_score_92 = excluded.baoyan_score_92,
				core_gpa = CASE WHEN excluded.core_gpa > 0 THEN excluded.core_gpa ELSE baoyan_cohort_entries.core_gpa END,
				core_credits = CASE WHEN excluded.core_credits > 0 THEN excluded.core_credits ELSE baoyan_cohort_entries.core_credits END,
				source = 'baseline',
				updated_at = excluded.updated_at
		`, e.StudentID, e.CohortKey, e.CohortYear, e.College, e.Major, e.Direction,
			e.CoreWeightedAvg, e.BaoyanScore92, e.CoreGPA, e.CoreCredits, now); err != nil {
			return res, err
		}
		res.Imported++
	}

	if err := tx.Commit(); err != nil {
		return res, err
	}
	for ck := range cohortSet {
		res.Cohorts = append(res.Cohorts, ck)
	}
	sort.Strings(res.Cohorts)
	return res, nil
}

// SetCohortOfficialTotal updates baoyan_cohort_meta for cohortKey.
func (s *PortalStore) SetCohortOfficialTotal(ctx context.Context, cohortKey string, officialTotal int, note string) error {
	if officialTotal < 0 {
		officialTotal = 0
	}
	now := nowUnixFloat()
	_, err := s.writeDB.ExecContext(ctx, `
		INSERT INTO baoyan_cohort_meta (cohort_key, official_total, note, updated_at)
		VALUES (?, ?, ?, ?)
		ON CONFLICT(cohort_key) DO UPDATE SET
			official_total = excluded.official_total,
			note = excluded.note,
			updated_at = excluded.updated_at
	`, cohortKey, officialTotal, note, now)
	return err
}

// ClearCohortBaseline deletes baseline rows for cohortKey and returns deleted count.
func (s *PortalStore) ClearCohortBaseline(ctx context.Context, cohortKey string) (int64, error) {
	res, err := s.writeDB.ExecContext(ctx, `DELETE FROM baoyan_cohort_entries WHERE cohort_key = ? AND source = 'baseline'`, cohortKey)
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

// ListCohortsAdminSummary lists all cohort summaries for admin management.
func (s *PortalStore) ListCohortsAdminSummary(ctx context.Context) ([]CohortSummary, error) {
	rows, err := s.readDB.QueryContext(ctx, `
		SELECT e.cohort_key, e.cohort_year, e.college, e.major, e.direction,
		       COUNT(*) AS recorded_total,
		       SUM(CASE WHEN e.source = 'live' THEN 1 ELSE 0 END) AS live_count,
		       SUM(CASE WHEN e.source = 'baseline' THEN 1 ELSE 0 END) AS baseline_count,
		       COALESCE(m.official_total, 0) AS official_total
		FROM baoyan_cohort_entries e
		LEFT JOIN baoyan_cohort_meta m ON m.cohort_key = e.cohort_key
		GROUP BY e.cohort_key
		ORDER BY e.cohort_year DESC, e.college, e.major, e.direction
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]CohortSummary, 0)
	for rows.Next() {
		var c CohortSummary
		if err := rows.Scan(
			&c.CohortKey, &c.CohortYear, &c.College, &c.Major, &c.Direction,
			&c.RecordedTotal, &c.LiveCount, &c.BaselineCount, &c.OfficialTotal,
		); err != nil {
			return nil, err
		}
		c.LabelZH = ranking.FormatCohortLabel(c.CohortYear, c.Major, c.Direction, "zh")
		out = append(out, c)
	}
	return out, rows.Err()
}
