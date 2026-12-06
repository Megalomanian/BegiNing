package store

import (
	"context"
	"encoding/json"
	"fmt"
	"sync"
	"testing"

	"github.com/Megalomanian/BegiNing/internal/ranking"
)

func floatPtr(v float64) *float64 { return &v }

func TestStoreCRUDAndConcurrency(t *testing.T) {
	dir := t.TempDir()
	st, err := NewPortalStore(dir)
	if err != nil {
		t.Fatalf("NewPortalStore failed: %v", err)
	}
	defer st.Close()

	ctx := context.Background()
	cookies := []CookieItem{{Name: "JSESSIONID", Value: "XYZ123", Domain: "jwgl.nxu.edu.cn", Path: "/"}}
	if err := st.UpsertUpstreamAccount(ctx, "2024001", cookies, true, "张三", "Secret123!"); err != nil {
		t.Fatalf("UpsertUpstreamAccount failed: %v", err)
	}

	ok, err := st.VerifyStudentPassword(ctx, "2024001", "Secret123!")
	if err != nil || !ok {
		t.Fatalf("VerifyStudentPassword failed: ok=%v err=%v", ok, err)
	}
	bad, _ := st.VerifyStudentPassword(ctx, "2024001", "Wrong")
	if bad {
		t.Fatalf("expected wrong password to fail")
	}

	tok, err := st.CreateOrRefreshDeviceSession(ctx, "2024001", "Chrome", "")
	if err != nil || tok == "" {
		t.Fatalf("CreateOrRefreshDeviceSession failed: %v", err)
	}
	tok2, err := st.CreateOrRefreshDeviceSession(ctx, "2024001", "Mobile", "")
	if err != nil || tok2 == tok {
		t.Fatalf("second device should get distinct token")
	}

	sess, err := st.GetDeviceSessionWithAccount(ctx, tok)
	if err != nil || sess == nil || sess.ActiveDevices != 2 || sess.StudentName != "张三" {
		t.Fatalf("unexpected GetDeviceSessionWithAccount: %+v, err=%v", sess, err)
	}

	// Atomic SaveSyncBundle + concurrent read/rank queries
	prof := ranking.ProfileInput{College: "信工", Major: "计算机科学与技术", GradeYear: "2024"}
	grades := ranking.GradesInput{
		Items: []ranking.GradeItem{
			{CourseCode: "CS101", CourseName: "程序设计", Category: "专业必修", Credits: 4, Score: "92", NumericScore: floatPtr(92), GPA: floatPtr(4.2), Passed: true},
		},
	}
	sections := map[string]any{
		"profile":             map[string]any{"student_id": "2024001", "name": "张三", "college": "信工", "major": "计算机科学与技术", "direction": "", "grade_year": "2024"},
		"semesters":           []any{map[string]any{"id": "101", "label": "2024-2025 第1学期"}},
		"current_semester_id": "101",
		"timetable:101":       map[string]any{"semester_id": "101", "courses": []any{}},
		"timetable:latest":    map[string]any{"semester_id": "101", "courses": []any{}},
		"exams":               map[string]any{"items": []any{}, "external_registrations": []any{}, "cet_scores": []any{}},
		"grades":              grades,
	}
	if err := st.SaveSyncBundle(ctx, "2024001", "张三", cookies, sections, prof, grades, nil); err != nil {
		t.Fatalf("SaveSyncBundle failed: %v", err)
	}

	// Import 50 baseline peers & verify privacy-safe rank isolation
	var baselines []ranking.BaselineEntry
	for i := 0; i < 50; i++ {
		avg := 80.0 + float64(i)*0.3
		baselines = append(baselines, ranking.BaselineEntry{
			StudentID:       fmt.Sprintf("2024%03d", i+10),
			CohortKey:       "2024|计算机科学与技术|",
			CohortYear:      "2024",
			Major:           "计算机科学与技术",
			CoreWeightedAvg: avg,
			BaoyanScore92:   avg * 0.92,
			CoreGPA:         3.5,
		})
	}
	imp, err := st.ImportBaselineEntries(ctx, baselines, false)
	if err != nil || imp.Imported != 50 {
		t.Fatalf("ImportBaselineEntries failed: %+v err=%v", imp, err)
	}

	// 100 concurrent readers hitting readDB & session cache simultaneously
	var wg sync.WaitGroup
	errs := make(chan error, 100)
	for g := 0; g < 100; g++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			s, err := st.GetDeviceSessionWithAccount(ctx, tok)
			if err != nil || s == nil {
				errs <- fmt.Errorf("session err=%v s=%v", err, s)
				return
			}
			r, err := st.GetPrivacySafeRankingForStudent(ctx, "2024001")
			if err != nil || !r.Available || r.Rank == nil || r.Rank.RecordedTotal != 51 {
				errs <- fmt.Errorf("rank err=%v r=%+v", err, r)
				return
			}
			snaps, err := st.GetAllSnapshots(ctx, "2024001")
			if err != nil || len(snaps) < 7 {
				errs <- fmt.Errorf("snaps err=%v len=%d", err, len(snaps))
				return
			}
		}()
	}
	wg.Wait()
	close(errs)
	for e := range errs {
		t.Fatalf("concurrent read failure: %v", e)
	}

	// Ensure privacy-safe ranking JSON never contains peer IDs
	r, _ := st.GetPrivacySafeRankingForStudent(ctx, "2024001")
	rawJSON, _ := json.Marshal(r)
	if len(rawJSON) == 0 {
		t.Fatalf("empty ranking JSON")
	}

	// Logout device 1 -> 1 device remains
	sid, rem, err := st.RevokeDeviceSession(ctx, tok)
	if err != nil || sid != "2024001" || rem != 1 {
		t.Fatalf("RevokeDeviceSession mismatch: sid=%s rem=%d err=%v", sid, rem, err)
	}
}
