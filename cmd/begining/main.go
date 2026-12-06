package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	begining "github.com/Megalomanian/BegiNing"
	"github.com/Megalomanian/BegiNing/internal/jwgl"
	"github.com/Megalomanian/BegiNing/internal/pool"
	"github.com/Megalomanian/BegiNing/internal/ranking"
	"github.com/Megalomanian/BegiNing/internal/server"
	"github.com/Megalomanian/BegiNing/internal/store"
)

const sweepInterval = 60 * time.Second

func main() {
	args := os.Args[1:]
	if len(args) > 0 && !strings.HasPrefix(args[0], "-") {
		cmd := args[0]
		rest := args[1:]
		switch cmd {
		case "serve":
			runServe(rest)
		case "token":
			runToken()
		case "list":
			runList()
		case "rebuild":
			runRebuild()
		case "import":
			runImport(rest)
		default:
			printUsage()
			os.Exit(2)
		}
		return
	}
	runServe(args)
}

func printUsage() {
	fmt.Fprintln(os.Stderr, `Usage:
  begining [serve] [--host 127.0.0.1] [--port 18580]
  begining token
  begining list
  begining rebuild
  begining import <file> [--year 2024] [--major ...] [--direction ...] [--college ...] [--total 0] [--overwrite-live]`)
}

func mustStore() *store.PortalStore {
	st, err := store.NewPortalStore(store.ResolveDataDir())
	if err != nil {
		log.Fatalf("init store: %v", err)
	}
	return st
}

func runServe(args []string) {
	fs := flag.NewFlagSet("serve", flag.ExitOnError)
	host := fs.String("host", "127.0.0.1", "HTTP listen host")
	port := fs.Int("port", 18580, "HTTP listen port")
	_ = fs.Parse(args)

	st := mustStore()
	defer st.Close()

	mgr := pool.NewUpstreamSessionManager(st, jwgl.DefaultBaseURL)
	srv, err := server.NewServer(st, mgr, begining.StaticFS, jwgl.DefaultBaseURL)
	if err != nil {
		log.Fatalf("init server: %v", err)
	}

	rootCtx, cancel := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer cancel()

	go mgr.WarmBoot(rootCtx)
	go func() {
		ticker := time.NewTicker(sweepInterval)
		defer ticker.Stop()
		for {
			select {
			case <-ticker.C:
				mgr.SweepIdleKeepalive(rootCtx)
			case <-rootCtx.Done():
				return
			}
		}
	}()

	addr := fmt.Sprintf("%s:%d", *host, *port)
	httpSrv := &http.Server{
		Addr:              addr,
		Handler:           srv.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       120 * time.Second,
	}

	errCh := make(chan error, 1)
	go func() {
		log.Printf("BegiNing listening on http://%s (data=%s)", addr, st.DataDir)
		if err := httpSrv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
		close(errCh)
	}()

	select {
	case err := <-errCh:
		if err != nil {
			log.Fatalf("server failed: %v", err)
		}
	case <-rootCtx.Done():
		shutCtx, shutCancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer shutCancel()
		_ = httpSrv.Shutdown(shutCtx)
	}
}

func runToken() {
	st := mustStore()
	defer st.Close()
	tok, err := st.ReadAdminToken()
	if err != nil {
		log.Fatalf("read token: %v", err)
	}
	fmt.Println(tok)
}

func runList() {
	st := mustStore()
	defer st.Close()
	cohorts, err := st.ListCohortsAdminSummary(context.Background())
	if err != nil {
		log.Fatalf("list cohorts: %v", err)
	}
	for _, c := range cohorts {
		totalStr := "-"
		if c.OfficialTotal > 0 {
			totalStr = fmt.Sprintf("%d", c.OfficialTotal)
		}
		fmt.Printf("%-38s | 已收录=%3d (实时=%d, 基准=%d) | 核定总人数=%s\n",
			c.CohortKey, c.RecordedTotal, c.LiveCount, c.BaselineCount, totalStr)
	}
}

func runRebuild() {
	st := mustStore()
	defer st.Close()
	n, err := st.RebuildAllLiveRankings(context.Background())
	if err != nil {
		log.Fatalf("rebuild: %v", err)
	}
	fmt.Printf("Rebuilt %d live student entries.\n", n)
}

func runImport(args []string) {
	fs := flag.NewFlagSet("import", flag.ExitOnError)
	year := fs.String("year", "", "Default grade year, e.g. 2024")
	major := fs.String("major", "", "Default major name")
	direction := fs.String("direction", "", "Default major direction")
	college := fs.String("college", "", "Default college")
	total := fs.Int("total", 0, "Official cohort headcount")
	overwriteLive := fs.Bool("overwrite-live", false, "Overwrite live portal entries")

	// Allow positional <file> before or after flags
	var fileArg string
	var flagArgs []string
	for i := 0; i < len(args); i++ {
		a := args[i]
		if strings.HasPrefix(a, "-") {
			flagArgs = append(flagArgs, a)
			if a != "--overwrite-live" && a != "-overwrite-live" && !strings.Contains(a, "=") && i+1 < len(args) {
				i++
				flagArgs = append(flagArgs, args[i])
			}
		} else if fileArg == "" {
			fileArg = a
		} else {
			flagArgs = append(flagArgs, a)
		}
	}
	_ = fs.Parse(flagArgs)
	if fileArg == "" && fs.NArg() > 0 {
		fileArg = fs.Arg(0)
	}
	if fileArg == "" {
		log.Fatal("missing CSV/TSV file path")
	}

	raw, err := os.ReadFile(fileArg)
	if err != nil {
		log.Fatalf("read file: %v", err)
	}
	entries := ranking.ParseBaselineCSVText(string(raw), *year, *major, *direction, *college)
	st := mustStore()
	defer st.Close()

	ctx := context.Background()
	res, err := st.ImportBaselineEntries(ctx, entries, *overwriteLive)
	if err != nil {
		log.Fatalf("import: %v", err)
	}
	if *total > 0 && *year != "" && *major != "" {
		ck, _, _, _ := ranking.NormalizeCohort(*year, *major, *direction)
		if ck != "" {
			_ = st.SetCohortOfficialTotal(ctx, ck, *total, "")
		}
	}
	fmt.Printf("Import result: imported=%d skipped_live=%d cohorts=%v\n", res.Imported, res.SkippedLive, res.Cohorts)
}
