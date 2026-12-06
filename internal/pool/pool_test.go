package pool

import (
	"context"
	"net/http"
	"net/http/httptest"
	"sync"
	"sync/atomic"
	"testing"

	"github.com/Megalomanian/BegiNing/internal/jwgl"
	"github.com/Megalomanian/BegiNing/internal/store"
)

func TestSingleflightSyncCoalescing(t *testing.T) {
	var portalHits atomic.Int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/miniHome.action":
			portalHits.Add(1)
			_, _ = w.Write([]byte("<html>用户姓名：测试同学 " + string(make([]byte, 200)) + "</html>"))
		case "/stdDetail.action":
			_, _ = w.Write([]byte(`<table><tr><td class="title">姓名</td><td>测试同学</td><td class="title">专业</td><td>计算机</td><td class="title">所在年级</td><td>2024</td></tr></table>`))
		case "/personGrade.action":
			_, _ = w.Write([]byte(`<select name="semesterId"><option value="101">2024-2025 1</option></select>`))
		case "/courseTableForStd.action":
			_, _ = w.Write([]byte(`<script>getCourseTable('std','12345')</script>`))
		default:
			_, _ = w.Write([]byte(`<html></html>`))
		}
	}))
	defer srv.Close()

	st, err := store.NewPortalStore(t.TempDir())
	if err != nil {
		t.Fatalf("NewPortalStore failed: %v", err)
	}
	defer st.Close()

	mgr := NewUpstreamSessionManager(st, srv.URL)
	cl := jwgl.NewClient(srv.URL)
	cl.ImportCookies([]store.CookieItem{{Name: "JSESSIONID", Value: "LIVE1", Domain: "127.0.0.1", Path: "/"}})

	ctx := context.Background()
	actor := mgr.GetActor("2024999")
	if err := actor.AdoptAuthenticatedClient(ctx, cl, "测试同学", "pw"); err != nil {
		t.Fatalf("AdoptAuthenticatedClient failed: %v", err)
	}

	// Launch 20 concurrent Sync(force=true) calls -> singleflight must coalesce them into 1 EAMS crawl!
	var wg sync.WaitGroup
	errs := make(chan error, 20)
	for i := 0; i < 20; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			_, err := actor.Sync(ctx, true)
			if err != nil {
				errs <- err
			}
		}()
	}
	wg.Wait()
	close(errs)
	for e := range errs {
		t.Fatalf("concurrent Sync failed: %v", e)
	}

	if hits := portalHits.Load(); hits != 1 {
		t.Fatalf("expected singleflight to make 1 upstream crawl, got %d", hits)
	}
}
