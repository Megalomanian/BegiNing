package ranking

import (
	"math"
	"testing"
	"time"
)

func intPtr(v int) *int { return &v }

func TestComputeAcademicWarning_NoGradesInsufficientData(t *testing.T) {
	rep := ComputeAcademicWarning(WarningInput{
		Profile: ProfileInput{Major: "计算机科学与技术", GradeYear: "2026"},
		Grades: GradesInput{
			Items: []GradeItem{
				// Ungraded / in-progress course must not trigger any failure or alert
				{Semester: "2026-2027 1", CourseCode: "CS101", CourseName: "程序设计", Category: "专业必修课", Credits: 4, Score: "", Passed: false},
			},
		},
		CurrentSchoolYear: "2026-2027",
		CurrentTerm:       "1",
	})

	if rep.Status != "insufficient_data" || rep.HasAlert || len(rep.Alerts) != 0 {
		t.Fatalf("expected insufficient_data with zero alerts, got %+v", rep)
	}
}

func TestComputeAcademicWarning_HealthyAndClearedHistory(t *testing.T) {
	rep := ComputeAcademicWarning(WarningInput{
		Profile: ProfileInput{Major: "工商管理", GradeYear: "2024"},
		Grades: GradesInput{
			Items: []GradeItem{
				// Failed in year 1, retaken and passed in year 2 -> cleared!
				{Semester: "2024-2025 1", CourseCode: "0210001", CourseName: "高等数学", Category: "学科基础必修", Credits: 4, Score: "52", NumericScore: floatPtr(52), GPA: floatPtr(0), Passed: false},
				{Semester: "2024-2025 2", CourseCode: "0210002", CourseName: "管理学", Category: "专业必修课", Credits: 3, Score: "88", NumericScore: floatPtr(88), GPA: floatPtr(3.7), Passed: true},
				{Semester: "2024-2025 2", CourseCode: "0210003", CourseName: "微观经济学", Category: "专业必修课", Credits: 3, Score: "85", NumericScore: floatPtr(85), GPA: floatPtr(3.7), Passed: true},
				{Semester: "2025-2026 1", CourseCode: "0210001", CourseName: "高等数学", Category: "学科基础必修", Credits: 4, Score: "80", NumericScore: floatPtr(80), GPA: floatPtr(3.0), Passed: true},
				{Semester: "2025-2026 1", CourseCode: "0210004", CourseName: "会计学", Category: "专业必修课", Credits: 4, Score: "86", NumericScore: floatPtr(86), GPA: floatPtr(3.7), Passed: true},
			},
		},
		WeightedGPA:       floatPtr(3.32),
		CurrentSchoolYear: "2025-2026",
	})

	if rep.Status != "ok" || rep.HasAlert {
		t.Fatalf("expected ok status after historical failure cleared, got %+v", rep)
	}
	if rep.ClearedHistoryCount != 1 || rep.UnclearedCount != 0 {
		t.Fatalf("expected 1 cleared historical failure and 0 uncleared, got cleared=%d uncleared=%d", rep.ClearedHistoryCount, rep.UnclearedCount)
	}
	// 2024-2025 had 4/10 failed (40% >= 1/3), but it is NOT latest year and all its failed courses were cleared later -> must not fire active redline
	for _, yr := range rep.YearlyRisks {
		if yr.SchoolYear == "2024-2025" {
			if yr.Level != "warning_1_3" || !yr.AllClearedLater || yr.ActiveRisk {
				t.Fatalf("expected 2024-2025 to be historical cleared warning_1_3 with ActiveRisk=false, got %+v", yr)
			}
		}
	}
}

func TestComputeAcademicWarning_ExactOneThirdAndOneHalfRedlines(t *testing.T) {
	// Exactly 1/3 failed (2 of 6 credits) -> warning_1_3
	rep13 := ComputeAcademicWarning(WarningInput{
		Profile: ProfileInput{Major: "软件工程"},
		Grades: GradesInput{
			Items: []GradeItem{
				{Semester: "2025-2026 1", CourseCode: "C01", CourseName: "离散数学", Category: "专业必修课", Credits: 2, Score: "45", NumericScore: floatPtr(45), GPA: floatPtr(0), Passed: false},
				{Semester: "2025-2026 2", CourseCode: "C02", CourseName: "数据结构", Category: "专业必修课", Credits: 4, Score: "82", NumericScore: floatPtr(82), GPA: floatPtr(3.4), Passed: true},
			},
		},
		WeightedGPA:       floatPtr(2.27),
		CurrentSchoolYear: "2025-2026",
	})
	if rep13.Status != "critical" || rep13.RedlineCount != 1 {
		t.Fatalf("expected critical with 1 redline at exact 1/3, got %+v", rep13)
	}
	if len(rep13.YearlyRisks) != 1 || rep13.YearlyRisks[0].Level != "warning_1_3" || !rep13.YearlyRisks[0].ActiveRisk {
		t.Fatalf("expected warning_1_3 active risk, got %+v", rep13.YearlyRisks)
	}

	// Exactly 1/2 failed (4 of 8 credits) -> demotion_1_2
	rep12 := ComputeAcademicWarning(WarningInput{
		Profile: ProfileInput{Major: "软件工程"},
		Grades: GradesInput{
			Items: []GradeItem{
				{Semester: "2025-2026 1", CourseCode: "C01", CourseName: "高等数学", Category: "学科基础必修", Credits: 4, Score: "40", NumericScore: floatPtr(40), GPA: floatPtr(0), Passed: false},
				{Semester: "2025-2026 2", CourseCode: "C02", CourseName: "大学物理", Category: "学科基础必修", Credits: 4, Score: "80", NumericScore: floatPtr(80), GPA: floatPtr(3.0), Passed: true},
			},
		},
		WeightedGPA:       floatPtr(2.10),
		CurrentSchoolYear: "2025-2026",
	})
	if rep12.Status != "critical" || rep12.YearlyRisks[0].Level != "demotion_1_2" {
		t.Fatalf("expected demotion_1_2 at exact 1/2, got %+v", rep12)
	}
	if rep12.Alerts[0].Code != "year_demotion_1_2" {
		t.Fatalf("expected first alert year_demotion_1_2, got %+v", rep12.Alerts)
	}
}

func TestComputeAcademicWarning_DegreeGPAAndCET4Alternative(t *testing.T) {
	baseGrades := GradesInput{
		Items: []GradeItem{
			{Semester: "2025-2026 1", CourseCode: "C01", CourseName: "线性代数", Category: "学科基础必修", Credits: 3, Score: "65", NumericScore: floatPtr(65), GPA: floatPtr(1.7), Passed: true},
			{Semester: "2025-2026 2", CourseCode: "C02", CourseName: "概率论", Category: "学科基础必修", Credits: 3, Score: "68", NumericScore: floatPtr(68), GPA: floatPtr(1.8), Passed: true},
		},
	}

	// 1. Non-foreign-lang major, GPA 1.75, NO CET-4 >= 425 -> triggers degree redline + recovery estimate
	repRisk := ComputeAcademicWarning(WarningInput{
		Profile:       ProfileInput{Major: "计算机科学与技术"},
		Grades:        baseGrades,
		WeightedGPA:   floatPtr(1.75),
		ExamCETScores: []CETScore{{Subject: "大学英语四级(CET-4)", Score: "410"}},
	})
	if repRisk.Status != "critical" || !repRisk.DegreeGPA.RedlineTriggered || repRisk.DegreeGPA.CET4Exempt {
		t.Fatalf("expected degree GPA redline when GPA<2.0 and CET4<425, got %+v", repRisk.DegreeGPA)
	}
	if repRisk.DegreeGPA.RecoveryNeededGPA == nil || math.Abs(*repRisk.DegreeGPA.RecoveryNeededGPA-2.08) > 0.02 {
		t.Fatalf("unexpected recovery GPA estimate: %+v", repRisk.DegreeGPA)
	}

	// 2. Non-foreign-lang major, GPA 1.75, WITH CET-4 = 450 -> exempt under 宁大学位发〔2022〕8号 Art.3
	repExempt := ComputeAcademicWarning(WarningInput{
		Profile:       ProfileInput{Major: "计算机科学与技术"},
		Grades:        baseGrades,
		WeightedGPA:   floatPtr(1.75),
		ExamCETScores: []CETScore{{Subject: "全国大学英语四级", Score: "450"}},
	})
	if repExempt.Status != "ok" || repExempt.DegreeGPA.RedlineTriggered || !repExempt.DegreeGPA.CET4Exempt {
		t.Fatalf("expected CET-4 exemption for non-foreign-lang major, got status=%s deg=%+v", repExempt.Status, repExempt.DegreeGPA)
	}

	// 3. Foreign-language major (英语), GPA 1.75, even with CET-4 = 560 -> still triggers redline (needs TEM-4)
	repForeign := ComputeAcademicWarning(WarningInput{
		Profile:       ProfileInput{Major: "英语"},
		Grades:        baseGrades,
		WeightedGPA:   floatPtr(1.75),
		ExamCETScores: []CETScore{{Subject: "全国大学英语四级", Score: "560"}},
	})
	if repForeign.Status != "critical" || !repForeign.DegreeGPA.RedlineTriggered || !repForeign.DegreeGPA.IsForeignLangMajor {
		t.Fatalf("foreign language major must not be exempted by CET-4, got %+v", repForeign.DegreeGPA)
	}
}

func TestComputeAcademicWarning_UpcomingMakeupsAndRetakePriority(t *testing.T) {
	rep := ComputeAcademicWarning(WarningInput{
		Profile: ProfileInput{Major: "土木工程"},
		Grades: GradesInput{
			Items: []GradeItem{
				{Semester: "2024-2025 1", CourseCode: "8820001", CourseName: "哲学导论", Category: "通识教育选修课", Credits: 2, Score: "48", NumericScore: floatPtr(48), GPA: floatPtr(0), Passed: false},
				{Semester: "2024-2025 2", CourseCode: "0310001", CourseName: "材料力学", Category: "专业必修课", Credits: 4, Score: "54", NumericScore: floatPtr(54), GPA: floatPtr(0), Passed: false},
				{Semester: "2024-2025 2", CourseCode: "0310002", CourseName: "理论力学", Category: "学科基础课", Credits: 3, Score: "50", NumericScore: floatPtr(50), GPA: floatPtr(0), Passed: false},
				{Semester: "2024-2025 1", CourseCode: "0310003", CourseName: "工程制图", Category: "专业必修课", Credits: 3, Score: "86", NumericScore: floatPtr(86), GPA: floatPtr(3.7), Passed: true},
				{Semester: "2024-2025 1", CourseCode: "0310004", CourseName: "高等数学", Category: "学科基础必修", Credits: 5, Score: "88", NumericScore: floatPtr(88), GPA: floatPtr(3.7), Passed: true},
				{Semester: "2024-2025 2", CourseCode: "0310005", CourseName: "大学英语", Category: "通识教育必修课", Credits: 4, Score: "85", NumericScore: floatPtr(85), GPA: floatPtr(3.7), Passed: true},
				{Semester: "2025-2026 1", CourseCode: "0310006", CourseName: "结构力学", Category: "专业必修课", Credits: 4, Score: "84", NumericScore: floatPtr(84), GPA: floatPtr(3.4), Passed: true},
				{Semester: "2025-2026 1", CourseCode: "0310007", CourseName: "土力学", Category: "专业必修课", Credits: 4, Score: "82", NumericScore: floatPtr(82), GPA: floatPtr(3.4), Passed: true},
				{Semester: "2025-2026 1", CourseCode: "0310008", CourseName: "混凝土原理", Category: "专业必修课", Credits: 4, Score: "85", NumericScore: floatPtr(85), GPA: floatPtr(3.7), Passed: true},
			},
		},
		WeightedGPA: floatPtr(2.90),
		Exams: []ExamBrief{
			// Final exam should NOT appear in upcoming makeups
			{CourseCode: "0310009", CourseName: "钢结构", ExamType: "期末考试", Date: "2026-12-20", DaysLeft: intPtr(6), Upcoming: true},
			// Past makeup should NOT appear
			{CourseCode: "0310010", CourseName: "旧补考", ExamType: "补缓考", Date: "2026-09-01", DaysLeft: intPtr(-10), Upcoming: false},
			// Upcoming makeups sorted by DaysLeft ascending
			{CourseCode: "0310002", CourseName: "理论力学", ExamType: "补缓考", Date: "2026-12-25", Time: "14:00-16:00", Room: "文萃楼202", Seat: "15", DaysLeft: intPtr(11), Upcoming: true},
			{CourseCode: "0310001", CourseName: "材料力学", ExamType: "补缓考", Date: "2026-12-17", Time: "09:00-11:00", Room: "怀远楼101", Seat: "08", DaysLeft: intPtr(3), Upcoming: true},
		},
		CurrentSchoolYear: "2025-2026",
		Now:               time.Date(2026, 12, 14, 10, 0, 0, 0, time.Local),
	})

	// 2024-2025 has 9 failed / 21 attempted = 42.9% >= 1/3 AND uncleared -> critical!
	if rep.Status != "critical" {
		t.Fatalf("expected critical, got %+v", rep.Status)
	}
	if len(rep.UpcomingMakeups) != 2 {
		t.Fatalf("expected 2 upcoming makeups, got %d", len(rep.UpcomingMakeups))
	}
	if rep.UpcomingMakeups[0].CourseName != "材料力学" {
		t.Fatalf("expected nearest makeup first, got %+v", rep.UpcomingMakeups[0])
	}
	// Retake priority: compulsory highest credits first (材料力学 4cr > 理论力学 3cr > 哲学导论 2cr elective)
	if len(rep.UnclearedFailures) != 3 {
		t.Fatalf("expected 3 uncleared failures, got %d", len(rep.UnclearedFailures))
	}
	if rep.UnclearedFailures[0].CourseName != "材料力学" || rep.UnclearedFailures[1].CourseName != "理论力学" || rep.UnclearedFailures[2].CourseName != "哲学导论" {
		t.Fatalf("unexpected uncleared ordering: %+v", rep.UnclearedFailures)
	}
	if rep.UnclearedFailures[0].RetakePolicy != "must_retake" || rep.UnclearedFailures[2].RetakePolicy != "optional_replace" {
		t.Fatalf("unexpected retake policies: %+v", rep.UnclearedFailures)
	}
	if rep.Fingerprint == "" {
		t.Fatalf("expected non-empty deterministic fingerprint")
	}
}
