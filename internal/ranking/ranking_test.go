package ranking

import (
	"math"
	"testing"
)

func floatPtr(v float64) *float64 { return &v }

func TestNormalizeCohort(t *testing.T) {
	ck, yr, maj, dir := NormalizeCohort("2024-9", " 计算机科学与技术 ", " 无 ")
	if ck != "2024|计算机科学与技术|" || yr != "2024" || maj != "计算机科学与技术" || dir != "" {
		t.Fatalf("unexpected normalize result: %q %q %q %q", ck, yr, maj, dir)
	}

	ck2, _, _, dir2 := NormalizeCohort("2024级", "软件工程", " 中外合作办学 ")
	if ck2 != "2024|软件工程|中外合作办学" || dir2 != "中外合作办学" {
		t.Fatalf("unexpected normalize with direction: %q %q", ck2, dir2)
	}
}

func TestComputeBaoyanMetrics(t *testing.T) {
	prof := ProfileInput{
		College:   "信息工程学院",
		Major:     "计算机科学与技术",
		Direction: "",
		GradeYear: "2024-9",
	}
	grades := GradesInput{
		CETScores: []CETScore{
			{Subject: "大学英语四级(CET-4)", Score: "540"},
			{Subject: "大学英语六级(CET-6)", Score: "480"},
		},
		Items: []GradeItem{
			{CourseCode: "C01", CourseName: "高等数学", Category: "学科基础必修", Credits: 4, Score: "80", NumericScore: floatPtr(80), GPA: floatPtr(3.0), Passed: true},
			// Retake with higher score must win
			{CourseCode: "C01", CourseName: "高等数学", Category: "学科基础必修", Credits: 4, Score: "90", NumericScore: floatPtr(90), GPA: floatPtr(4.0), Passed: true},
			// General elective must be excluded
			{CourseCode: "G01", CourseName: "音乐鉴赏", Category: "通识教育选修课", Credits: 2, Score: "98", NumericScore: floatPtr(98), GPA: floatPtr(4.8), Passed: true},
			// Unreleased score
			{CourseCode: "C02", CourseName: "数据结构", Category: "专业必修", Credits: 3, Score: "", NumericScore: nil, GPA: nil, Passed: false},
		},
	}

	m := ComputeBaoyanMetrics(prof, grades, nil)
	if m.CohortKey != "2024|计算机科学与技术|" {
		t.Fatalf("bad cohort key: %s", m.CohortKey)
	}
	if m.CoreWeightedAvg == nil || math.Abs(*m.CoreWeightedAvg-90.0) > 1e-6 {
		t.Fatalf("expected 90.0, got %v", m.CoreWeightedAvg)
	}
	if m.BaoyanScore92 == nil || math.Abs(*m.BaoyanScore92-82.8) > 1e-6 {
		t.Fatalf("expected 82.8, got %v", m.BaoyanScore92)
	}
	if m.ExcludedElectiveCount != 1 || m.UnreleasedCount != 1 || m.CoreCoursesCount != 1 {
		t.Fatalf("unexpected counts: %+v", m)
	}
	if m.Eligibility.CET4425OK == nil || !*m.Eligibility.CET4425OK {
		t.Fatalf("expected CET4 ok")
	}
}

func TestParseBaselineCSVText(t *testing.T) {
	tsv := "\ufeff学号\t加权平均分\t绩点\t方向\n2024001\t88.5\t3.65\t\n2024002\t91.0\t3.90\t实验班\n"
	entries := ParseBaselineCSVText(tsv, "2024", "计算机科学与技术", "默认方向", "信工")
	if len(entries) != 2 {
		t.Fatalf("expected 2 entries, got %d", len(entries))
	}
	if entries[0].Direction != "" || entries[0].CohortKey != "2024|计算机科学与技术|" {
		t.Fatalf("explicit empty direction column should override default: %+v", entries[0])
	}
	if entries[1].Direction != "实验班" || math.Abs(entries[1].BaoyanScore92-83.72) > 1e-4 {
		t.Fatalf("unexpected second entry: %+v", entries[1])
	}
}
