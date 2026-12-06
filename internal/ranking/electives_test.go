package ranking

import (
	"encoding/json"
	"testing"
)

func TestGetElectiveCatalog2025(t *testing.T) {
	items := GetElectiveCatalog2025()
	if len(items) != 104 {
		t.Fatalf("expected 104 catalog offerings from 2025-2026 CSV, got %d", len(items))
	}

	var hulusi, animal *ElectiveCatalogItem
	for i := range items {
		switch items[i].CourseSeq {
		case "8830112001":
			hulusi = &items[i]
		case "8810005001":
			animal = &items[i]
		}
	}
	if hulusi == nil || hulusi.Category != "arts" || hulusi.BaseCode != "8830112" || hulusi.Requirement == "" {
		t.Fatalf("unexpected hulusi item: %+v", hulusi)
	}
	if animal == nil || animal.Category != "natural" || animal.BaseCode != "8810005" {
		t.Fatalf("unexpected multi-line animal behavior item: %+v", animal)
	}

	raw := GetElectiveCatalog2025JSON()
	var decoded []ElectiveCatalogItem
	if err := json.Unmarshal(raw, &decoded); err != nil || len(decoded) != 104 {
		t.Fatalf("unexpected JSON catalog length=%d err=%v", len(decoded), err)
	}
}

func TestClassifyElectiveModule(t *testing.T) {
	cases := []struct {
		code   string
		seq    string
		name   string
		mod    string
		digit  string
	}{
		{"8810005", "", "动物行为学", "natural", "1"},
		{"8820035001", "", "日语入门", "humanities", "2"},
		{"36543(8830112001)", "", "葫芦丝(基础班)", "arts", "3"},
		{"GE20101", "", "某人文课", "humanities", "2"},
		{"CUSTOM99", "", "走进音乐", "arts", "3"},
		{"OTHER1", "", "未知课程", "other", ""},
	}
	for _, tc := range cases {
		mod, dig := ClassifyElectiveModule(tc.code, tc.seq, tc.name)
		if mod != tc.mod || dig != tc.digit {
			t.Fatalf("ClassifyElectiveModule(%q, %q, %q) = (%q, %q), want (%q, %q)",
				tc.code, tc.seq, tc.name, mod, dig, tc.mod, tc.digit)
		}
	}
}

func TestComputeElectiveAudit(t *testing.T) {
	stemProf := ProfileInput{College: "信息工程学院", Major: "计算机科学与技术"}
	grades := GradesInput{
		Items: []GradeItem{
			// Passed natural science (2 cr)
			{CourseCode: "8810005001", CourseName: "动物行为学", Category: "通识教育选修", Credits: 2, Score: "85", NumericScore: floatPtr(85), Passed: true, Semester: "2024-2025 1"},
			// Duplicate offering of same base code 8810005 -> should not double-count
			{CourseCode: "8810005002", CourseName: "动物行为学", Category: "通识教育选修", Credits: 2, Score: "88", NumericScore: floatPtr(88), Passed: true, Semester: "2024-2025 2"},
			// Failed arts course -> must NOT count toward earned credits
			{CourseCode: "8830105001", CourseName: "走进音乐", Category: "通识教育选修", Credits: 2, Score: "45", NumericScore: floatPtr(45), Passed: false, Semester: "2024-2025 2"},
			// Passed humanities course (2 cr)
			{CourseCode: "8820035001", CourseName: "日语入门", Category: "通识教育选修", Credits: 2, Score: "91", NumericScore: floatPtr(91), Passed: true, Semester: "2025-2026 1"},
			// Core course should be ignored by elective audit
			{CourseCode: "1110033002", CourseName: "高等数学", Category: "学科基础必修", Credits: 4, Score: "90", NumericScore: floatPtr(90), Passed: true, Semester: "2024-2025 1"},
		},
	}
	tt := []TimetableCourseBrief{
		{CourseCode: "8830112001", CourseName: "葫芦丝(基础班)", WeeksText: "1-16周"},
	}

	audit := ComputeElectiveAudit(stemProf, grades, tt)
	if audit.DetectedTrack != "stem" {
		t.Fatalf("expected stem track, got %s", audit.DetectedTrack)
	}
	if audit.EarnedTotalCredits != 4 || audit.NaturalCredits != 2 || audit.HumanitiesCredits != 2 || audit.ArtsCredits != 0 {
		t.Fatalf("unexpected credit totals: %+v", audit)
	}
	if audit.HumanitiesShortfall != 0 || audit.ArtsShortfall != 2 || audit.NaturalShortfall != 0 || audit.MandatoryMet {
		t.Fatalf("unexpected shortfalls for STEM: %+v", audit)
	}
	if len(audit.DuplicateCourses) != 1 || len(audit.FailedCourses) != 1 || len(audit.InProgressCourses) != 1 {
		t.Fatalf("expected 1 dup, 1 fail, 1 in-progress, got dup=%d fail=%d prog=%d",
			len(audit.DuplicateCourses), len(audit.FailedCourses), len(audit.InProgressCourses))
	}

	// Humanities/Arts track requires natural >= 2 and arts >= 2
	humProf := ProfileInput{College: "文学院", Major: "汉语言文学"}
	humAudit := ComputeElectiveAudit(humProf, grades, nil)
	if humAudit.DetectedTrack != "humanities_arts" {
		t.Fatalf("expected humanities_arts track, got %s", humAudit.DetectedTrack)
	}
	if humAudit.NaturalShortfall != 0 || humAudit.ArtsShortfall != 2 || humAudit.MandatoryMet {
		t.Fatalf("unexpected shortfalls for humanities_arts: %+v", humAudit)
	}
}
