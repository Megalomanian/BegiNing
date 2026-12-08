package server

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	begining "github.com/Megalomanian/BegiNing"
	"github.com/Megalomanian/BegiNing/internal/pool"
	"github.com/Megalomanian/BegiNing/internal/store"
)

func TestAnnouncementPushAndAPKDownload(t *testing.T) {
	dataDir := t.TempDir()
	st, err := store.NewPortalStore(dataDir)
	if err != nil {
		t.Fatalf("NewPortalStore: %v", err)
	}
	defer st.Close()

	adminTok, err := st.ReadAdminToken()
	if err != nil {
		t.Fatalf("ReadAdminToken: %v", err)
	}

	mgr := pool.NewUpstreamSessionManager(st, "http://127.0.0.1:9")
	srv, err := NewServer(st, mgr, begining.StaticFS, "http://127.0.0.1:9")
	if err != nil {
		t.Fatalf("NewServer: %v", err)
	}
	ts := httptest.NewServer(srv.Handler())
	defer ts.Close()

	// 1. Default announcement is null
	resp, err := http.Get(ts.URL + "/api/announcement")
	if err != nil || resp.StatusCode != http.StatusOK {
		t.Fatalf("GET /api/announcement failed: %v", err)
	}
	var pub1 struct {
		OK           bool                `json:"ok"`
		Announcement *store.Announcement `json:"announcement"`
	}
	_ = json.NewDecoder(resp.Body).Decode(&pub1)
	_ = resp.Body.Close()
	if !pub1.OK || pub1.Announcement != nil {
		t.Fatalf("expected nil default announcement, got %+v", pub1)
	}

	// 2. Admin endpoint rejects missing token and unsafe javascript: URL
	unauthReq, _ := http.NewRequest("POST", ts.URL+"/api/admin/announcement", bytes.NewBufferString(`{"enabled":true,"title_zh":"hi"}`))
	unauthResp, err := http.DefaultClient.Do(unauthReq)
	if err != nil || unauthResp.StatusCode != http.StatusForbidden {
		t.Fatalf("expected 403 without admin token, got %v", unauthResp)
	}
	_ = unauthResp.Body.Close()

	badURLReq, _ := http.NewRequest("POST", ts.URL+"/api/admin/announcement", bytes.NewBufferString(`{"enabled":true,"title_zh":"XSS","cta_url":"javascript:alert(1)"}`))
	badURLReq.Header.Set("X-Admin-Token", adminTok)
	badURLResp, err := http.DefaultClient.Do(badURLReq)
	if err != nil || badURLResp.StatusCode != http.StatusBadRequest {
		t.Fatalf("expected 400 for javascript: cta_url, got %v", badURLResp)
	}
	_ = badURLResp.Body.Close()

	// 3. Push valid campus promotion announcement
	payload := `{"enabled":true,"badge_zh":"校内生态","title_zh":"宁大 AI 模型中转站上线","body_zh":"支持欢迎宁来一键登录","cta_label_zh":"立即体验","cta_url":"https://course.20051004.xyz","show_on_login":true,"show_once":true,"bump_id":true}`
	pushReq, _ := http.NewRequest("POST", ts.URL+"/api/admin/announcement", bytes.NewBufferString(payload))
	pushReq.Header.Set("X-Admin-Token", adminTok)
	pushResp, err := http.DefaultClient.Do(pushReq)
	if err != nil || pushResp.StatusCode != http.StatusOK {
		t.Fatalf("POST /api/admin/announcement failed: %v", pushResp)
	}
	_ = pushResp.Body.Close()

	// Verify public endpoint & /api/dashboard include the active announcement
	resp2, err := http.Get(ts.URL + "/api/announcement")
	if err != nil || resp2.StatusCode != http.StatusOK {
		t.Fatalf("GET /api/announcement after push: %v", err)
	}
	var pub2 struct {
		Announcement *store.Announcement `json:"announcement"`
	}
	_ = json.NewDecoder(resp2.Body).Decode(&pub2)
	_ = resp2.Body.Close()
	if pub2.Announcement == nil || pub2.Announcement.TitleZh != "宁大 AI 模型中转站上线" || pub2.Announcement.ID == "" {
		t.Fatalf("unexpected public announcement: %+v", pub2.Announcement)
	}

	ctx := context.Background()
	_ = st.UpsertUpstreamAccount(ctx, "12024001", nil, true, "测试生", "pw")
	devTok, _ := st.CreateOrRefreshDeviceSession(ctx, "12024001", "test", "")
	dashReq, _ := http.NewRequest("GET", ts.URL+"/api/dashboard", nil)
	dashReq.Header.Set("X-Portal-Token", devTok)
	dashResp, err := http.DefaultClient.Do(dashReq)
	if err != nil || dashResp.StatusCode != http.StatusOK {
		t.Fatalf("GET /api/dashboard: %v", dashResp)
	}
	var dashMap map[string]any
	_ = json.NewDecoder(dashResp.Body).Decode(&dashMap)
	_ = dashResp.Body.Close()
	if dashMap["announcement"] == nil {
		t.Fatalf("expected announcement inside /api/dashboard")
	}

	// Disable announcement via DELETE
	delReq, _ := http.NewRequest("DELETE", ts.URL+"/api/admin/announcement", nil)
	delReq.Header.Set("X-Admin-Token", adminTok)
	delResp, err := http.DefaultClient.Do(delReq)
	if err != nil || delResp.StatusCode != http.StatusOK {
		t.Fatalf("DELETE /api/admin/announcement: %v", delResp)
	}
	_ = delResp.Body.Close()

	resp3, _ := http.Get(ts.URL + "/api/announcement")
	var pub3 struct {
		Announcement *store.Announcement `json:"announcement"`
	}
	_ = json.NewDecoder(resp3.Body).Decode(&pub3)
	_ = resp3.Body.Close()
	if pub3.Announcement != nil {
		t.Fatalf("expected nil announcement after DELETE, got %+v", pub3.Announcement)
	}

	// 4. Test /download/BegiNing-android.apk 404 -> 200 + HTTP 206 Range + no gzip
	apk404, err := http.Get(ts.URL + "/download/BegiNing-android.apk")
	if err != nil || apk404.StatusCode != http.StatusNotFound {
		t.Fatalf("expected 404 before APK upload, got %v", apk404)
	}
	_ = apk404.Body.Close()

	dlDir := filepath.Join(dataDir, "downloads")
	_ = os.MkdirAll(dlDir, 0o755)
	fakeAPK := []byte("PK\x03\x04FAKE_BEGINING_ANDROID_APK_PAYLOAD_0123456789")
	_ = os.WriteFile(filepath.Join(dlDir, "BegiNing-android.apk"), fakeAPK, 0o644)

	dlReq, _ := http.NewRequest("GET", ts.URL+"/download/BegiNing-android.apk", nil)
	dlReq.Header.Set("Accept-Encoding", "gzip")
	dlResp, err := http.DefaultClient.Do(dlReq)
	if err != nil || dlResp.StatusCode != http.StatusOK {
		t.Fatalf("APK download failed: %v", dlResp)
	}
	if ce := dlResp.Header.Get("Content-Encoding"); ce != "" {
		t.Fatalf("APK download must bypass gzip middleware, got %q", ce)
	}
	gotBytes, _ := io.ReadAll(dlResp.Body)
	_ = dlResp.Body.Close()
	if !bytes.Equal(gotBytes, fakeAPK) {
		t.Fatalf("APK payload mismatch")
	}

	rangeReq, _ := http.NewRequest("GET", ts.URL+"/download/BegiNing-android.apk", nil)
	rangeReq.Header.Set("Range", "bytes=0-3")
	rangeResp, err := http.DefaultClient.Do(rangeReq)
	if err != nil || rangeResp.StatusCode != http.StatusPartialContent {
		t.Fatalf("expected 206 Partial Content for Range request, got %v", rangeResp)
	}
	rangeBytes, _ := io.ReadAll(rangeResp.Body)
	_ = rangeResp.Body.Close()
	if !bytes.Equal(rangeBytes, []byte("PK\x03\x04")) {
		t.Fatalf("unexpected Range slice: %q", rangeBytes)
	}
}
