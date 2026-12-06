package server

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	begining "github.com/Megalomanian/BegiNing"
	"github.com/Megalomanian/BegiNing/internal/pool"
	"github.com/Megalomanian/BegiNing/internal/store"
)

func TestRoutesUAAndSSEStream(t *testing.T) {
	eamsMock := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/miniHome.action":
			_, _ = w.Write([]byte("<html>用户姓名：王同学 " + strings.Repeat("x", 200) + "</html>"))
		case "/stdDetail.action":
			_, _ = w.Write([]byte(`<table><tr><td class="title">姓名</td><td>王同学</td><td class="title">专业</td><td>软件工程</td><td class="title">所在年级</td><td>2024</td></tr></table>`))
		case "/personGrade.action":
			_, _ = w.Write([]byte(`<select name="semesterId"><option value="101">2024-2025 1</option></select>`))
		case "/courseTableForStd.action":
			_, _ = w.Write([]byte(`<script>getCourseTable('std','555')</script>`))
		default:
			_, _ = w.Write([]byte(`<html></html>`))
		}
	}))
	defer eamsMock.Close()

	st, err := store.NewPortalStore(t.TempDir())
	if err != nil {
		t.Fatalf("NewPortalStore failed: %v", err)
	}
	defer st.Close()

	mgr := pool.NewUpstreamSessionManager(st, eamsMock.URL)
	srv, err := NewServer(st, mgr, begining.StaticFS, eamsMock.URL)
	if err != nil {
		t.Fatalf("NewServer failed: %v", err)
	}
	ts := httptest.NewServer(srv.Handler())
	defer ts.Close()

	// 1. Health check
	resp, err := http.Get(ts.URL + "/api/health")
	if err != nil || resp.StatusCode != 200 {
		t.Fatalf("health check failed: %v %v", resp, err)
	}
	_ = resp.Body.Close()

	// 2. Desktop vs Mobile UA routing
	reqMob, _ := http.NewRequest("GET", ts.URL+"/", nil)
	reqMob.Header.Set("User-Agent", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")
	respMob, err := http.DefaultClient.Do(reqMob)
	if err != nil || respMob.StatusCode != 200 {
		t.Fatalf("mobile index failed: %v", err)
	}
	var mobBuf bytes.Buffer
	_, _ = mobBuf.ReadFrom(respMob.Body)
	_ = respMob.Body.Close()
	if !strings.Contains(mobBuf.String(), "mLoginView") {
		t.Fatalf("expected mobile.html for iPhone UA")
	}

	// 3. Create upstream + device session and test /api/sync/stream SSE
	ctx := context.Background()
	_ = st.UpsertUpstreamAccount(ctx, "2024111", []store.CookieItem{{Name: "JSESSIONID", Value: "S1", Domain: "127.0.0.1", Path: "/"}}, true, "王同学", "pass")
	tok, _ := st.CreateOrRefreshDeviceSession(ctx, "2024111", "test", "")

	reqSSE, _ := http.NewRequest("POST", ts.URL+"/api/sync/stream?force=true", nil)
	reqSSE.Header.Set("X-Portal-Token", tok)
	respSSE, err := http.DefaultClient.Do(reqSSE)
	if err != nil || respSSE.StatusCode != 200 {
		t.Fatalf("SSE request failed: %v", err)
	}
	defer respSSE.Body.Close()
	if ce := respSSE.Header.Get("Content-Encoding"); ce != "" {
		t.Fatalf("SSE must never be gzip compressed, got %q", ce)
	}

	scanner := bufio.NewScanner(respSSE.Body)
	scanner.Buffer(make([]byte, 64*1024), 1024*1024)
	sawDone := false
	for scanner.Scan() {
		line := scanner.Text()
		if strings.HasPrefix(line, "data: ") {
			var evt map[string]any
			if err := json.Unmarshal([]byte(strings.TrimPrefix(line, "data: ")), &evt); err != nil {
				t.Fatalf("bad SSE JSON: %v", err)
			}
			if evt["type"] == "done" {
				sawDone = true
			}
		}
	}
	if !sawDone {
		t.Fatalf("did not receive SSE done event")
	}

	// 4. Verify /api/dashboard includes elective_audit and 104-row elective_catalog
	reqDash, _ := http.NewRequest("GET", ts.URL+"/api/dashboard", nil)
	reqDash.Header.Set("X-Portal-Token", tok)
	respDash, err := http.DefaultClient.Do(reqDash)
	if err != nil || respDash.StatusCode != 200 {
		t.Fatalf("dashboard request failed: %v %v", respDash, err)
	}
	defer respDash.Body.Close()
	var dashPayload struct {
		ElectiveAudit struct {
			DetectedTrack string `json:"detected_track"`
		} `json:"elective_audit"`
		ElectiveCatalog []json.RawMessage `json:"elective_catalog"`
	}
	if err := json.NewDecoder(respDash.Body).Decode(&dashPayload); err != nil {
		t.Fatalf("decode dashboard failed: %v", err)
	}
	if dashPayload.ElectiveAudit.DetectedTrack != "stem" {
		t.Fatalf("expected detected_track=stem for 软件工程, got %q", dashPayload.ElectiveAudit.DetectedTrack)
	}
	if len(dashPayload.ElectiveCatalog) != 104 {
		t.Fatalf("expected 104 elective_catalog items, got %d", len(dashPayload.ElectiveCatalog))
	}
}
