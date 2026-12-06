package ranking

import "testing"

func fPtr(v float64) *float64 {
	return &v
}

func TestIsBA24Student(t *testing.T) {
	cases := []struct {
		name string
		prof ProfileInput
		want bool
	}{
		{
			name: "standard 2024-9 business admin",
			prof: ProfileInput{GradeYear: "2024-9", Major: "工商管理"},
			want: true,
		},
		{
			name: "transfer student matched by admin_class",
			prof: ProfileInput{GradeYear: "", Major: "", AdminClass: "24工商管理2班（2402012）"},
			want: true,
		},
		{
			name: "2023 business admin excluded",
			prof: ProfileInput{GradeYear: "2023-9", Major: "工商管理"},
			want: false,
		},
		{
			name: "2024 CS excluded",
			prof: ProfileInput{GradeYear: "2024-9", Major: "计算机科学与技术"},
			want: false,
		},
		{
			name: "2024 accounting excluded",
			prof: ProfileInput{GradeYear: "2024-9", Major: "会计学"},
			want: false,
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := IsBA24Student(tc.prof); got != tc.want {
				t.Fatalf("IsBA24Student(%+v) = %v, want %v", tc.prof, got, tc.want)
			}
		})
	}
}

func TestComputeBA24ElectiveAudit_NonBA24ReturnsNil(t *testing.T) {
	audit := ComputeBA24ElectiveAudit(
		ProfileInput{GradeYear: "2024-9", Major: "计算机科学与技术"},
		GradesInput{},
		nil,
	)
	if audit != nil {
		t.Fatalf("expected nil audit for non-BA24 student, got %+v", audit)
	}
}

func TestComputeBA24ElectiveAudit_RealStudentScenarios(t *testing.T) {
	prof := ProfileInput{
		College:    "经济管理学院",
		Major:      "工商管理",
		GradeYear:  "2024-9",
		AdminClass: "24工商管理2班（2402012）",
	}

	t.Run("Jia Yuting scenario with 9510002 excluded", func(t *testing.T) {
		grades := GradesInput{
			Items: []GradeItem{
				{Semester: "2024-2025 2", CourseCode: "9510002", CourseName: "普通话训练", Category: "专业选修课", Credits: 1.0, Score: "87.6", NumericScore: fPtr(87.6), Passed: true},
				{Semester: "2025-2026 1", CourseCode: "0210004", CourseSeq: "0210004002", CourseName: "经济法", Category: "专业选修课", Credits: 2.0, Score: "75", NumericScore: fPtr(75), Passed: true},
				{Semester: "2025-2026 2", CourseCode: "0210246", CourseSeq: "0210246001", CourseName: "管理信息系统", Category: "专业选修课", Credits: 2.0, Score: "83", NumericScore: fPtr(83), Passed: true},
				{Semester: "2025-2026 2", CourseCode: "0210398", CourseSeq: "0210398001", CourseName: "Python语言程序设计", Category: "专业选修课", Credits: 3.0, Score: "82", NumericScore: fPtr(82), Passed: true},
				{Semester: "", CourseCode: "0210061", CourseSeq: "0210061001", CourseName: "商务谈判", Category: "专业选修课", Credits: 2.0, Score: "", Passed: false},
				{Semester: "", CourseCode: "0210077", CourseSeq: "0210077001", CourseName: "质量管理", Category: "专业选修课", Credits: 2.0, Score: "", Passed: false},
				{Semester: "", CourseCode: "0210416", CourseSeq: "0210416002", CourseName: "数字营销", Category: "专业选修课", Credits: 2.0, Score: "", Passed: false},
				// Personalized + compulsory entrepreneurship intro (must stay untouched)
				{Semester: "2025-2026 1", CourseCode: "5110003", CourseSeq: "5110003008", CourseName: "创新创业导论", Category: "通识教育必修课", Credits: 1.0, Score: "88", NumericScore: fPtr(88), Passed: true},
				{Semester: "2025-2026 1", CourseCode: "0210344", CourseSeq: "0210344022", CourseName: "选听讲座", Category: "个性化培养选修课", Credits: 2.0, Score: "94", NumericScore: fPtr(94), Passed: true},
				{Semester: "2025-2026 2", CourseCode: "0220033", CourseSeq: "0220033002", CourseName: "营销模拟实战", Category: "个性化培养选修课", Credits: 2.0, Score: "92", NumericScore: fPtr(92), Passed: true},
				{Semester: "", CourseCode: "0210419", CourseSeq: "0210419001", CourseName: "机器学习", Category: "个性化培养选修课", Credits: 2.0, Score: "", Passed: false},
			},
		}

		res := ComputeBA24ElectiveAudit(prof, grades, nil)
		if res == nil || !res.Eligible {
			t.Fatalf("expected eligible audit")
		}
		if len(res.ExcludedItems) != 1 || res.ExcludedItems[0].CourseCode != "9510002" {
			t.Fatalf("expected 9510002 in excluded_items, got %+v", res.ExcludedItems)
		}
		if res.MajorElective.EarnedCredits != 7.0 || res.MajorElective.InProgressCredits != 6.0 || res.MajorElective.ProjectedCredits != 13.0 {
			t.Fatalf("unexpected major credits: %+v", res.MajorElective)
		}
		if res.MajorElective.ProjectedShortfall != 5.0 || res.MajorElective.ProjectedMissingCourses != 3 {
			t.Fatalf("expected shortfall=5, missing=3, got shortfall=%v missing=%d", res.MajorElective.ProjectedShortfall, res.MajorElective.ProjectedMissingCourses)
		}
		if res.Personalized.EarnedCredits != 4.0 || res.Personalized.InProgressCredits != 2.0 || res.Personalized.ProjectedCredits != 6.0 || !res.Personalized.ProjectedMet {
			t.Fatalf("unexpected personalized summary: %+v", res.Personalized)
		}
		if res.PracticeEarned != 0 || res.PracticeItems[1].Recognized {
			t.Fatalf("5110003 创新创业导论 must not trigger 创新分 recognition: %+v", res.PracticeItems)
		}
	})

	t.Run("Lin Yue scenario", func(t *testing.T) {
		grades := GradesInput{
			Items: []GradeItem{
				{Semester: "2024-2025 2", CourseCode: "9510002", CourseName: "普通话训练", Category: "专业选修课", Credits: 1.0, Score: "89.5", NumericScore: fPtr(89.5), Passed: true},
				{Semester: "2025-2026 2", CourseCode: "0210398", CourseName: "Python语言程序设计", Category: "专业选修课", Credits: 3.0, Score: "64", NumericScore: fPtr(64), Passed: true},
				{Semester: "2025-2026 2", CourseCode: "0210246", CourseName: "管理信息系统", Category: "专业选修课", Credits: 2.0, Score: "87", NumericScore: fPtr(87), Passed: true},
				{Semester: "", CourseCode: "0210053", CourseName: "管理沟通", Category: "专业选修课", Credits: 2.0, Score: "", Passed: false},
				{Semester: "", CourseCode: "0210345", CourseName: "采购管理", Category: "专业选修课", Credits: 2.0, Score: "", Passed: false},
				{Semester: "", CourseCode: "0210416", CourseName: "数字营销", Category: "专业选修课", Credits: 2.0, Score: "", Passed: false},
				{Semester: "2025-2026 1", CourseCode: "0210344", CourseName: "选听讲座", Category: "个性化培养选修课", Credits: 2.0, Score: "87", NumericScore: fPtr(87), Passed: true},
				{Semester: "2025-2026 2", CourseCode: "0220033", CourseName: "营销模拟实战", Category: "个性化培养选修课", Credits: 2.0, Score: "92", NumericScore: fPtr(92), Passed: true},
				{Semester: "", CourseCode: "0210419", CourseName: "机器学习", Category: "个性化培养选修课", Credits: 2.0, Score: "", Passed: false},
			},
		}

		res := ComputeBA24ElectiveAudit(prof, grades, nil)
		if res.MajorElective.ProjectedCredits != 11.0 || res.MajorElective.ProjectedShortfall != 7.0 || res.MajorElective.ProjectedMissingCourses != 4 {
			t.Fatalf("unexpected Lin Yue major summary: %+v", res.MajorElective)
		}
		if !res.Personalized.ProjectedMet || res.Personalized.ProjectedCredits != 6.0 {
			t.Fatalf("expected Lin Yue personalized met at 6.0, got %+v", res.Personalized)
		}
	})

	t.Run("Odd credit 17 of 18 trap + retake/fail dedup + timetable fallback", func(t *testing.T) {
		grades := GradesInput{
			Items: []GradeItem{
				{Semester: "2024-2025 2", CourseCode: "0210004", CourseName: "经济法", Category: "专业选修课", Credits: 2.0, Score: "50", NumericScore: fPtr(50), Passed: false},
				{Semester: "2025-2026 1", CourseCode: "0210004", CourseName: "经济法", Category: "专业选修课", Credits: 2.0, Score: "84", NumericScore: fPtr(84), Passed: true},
				{Semester: "2025-2026 1", CourseCode: "0210004", CourseName: "经济法", Category: "专业选修课", Credits: 2.0, Score: "78", NumericScore: fPtr(78), Passed: true},
				{Semester: "2025-2026 2", CourseCode: "0210398", CourseName: "Python语言程序设计", Category: "专业选修课", Credits: 3.0, Score: "85", NumericScore: fPtr(85), Passed: true},
				{Semester: "2025-2026 2", CourseCode: "0210246", CourseName: "管理信息系统", Category: "专业选修课", Credits: 2.0, Score: "88", NumericScore: fPtr(88), Passed: true},
				{Semester: "2026-2027 1", CourseCode: "0210053", CourseName: "管理沟通", Category: "专业选修课", Credits: 2.0, Score: "80", NumericScore: fPtr(80), Passed: true},
				{Semester: "2026-2027 1", CourseCode: "0210077", CourseName: "质量管理", Category: "专业选修课", Credits: 2.0, Score: "81", NumericScore: fPtr(81), Passed: true},
				{Semester: "2026-2027 1", CourseCode: "0210416", CourseName: "数字营销", Category: "专业选修课", Credits: 2.0, Score: "82", NumericScore: fPtr(82), Passed: true},
				{Semester: "2026-2027 1", CourseCode: "0210061", CourseName: "商务谈判", Category: "专业选修课", Credits: 2.0, Score: "83", NumericScore: fPtr(83), Passed: true},
				{Semester: "2026-2027 1", CourseCode: "0210999", CourseName: "商业伦理", Category: "专业选修课", Credits: 2.0, Score: "86", NumericScore: fPtr(86), Passed: true},
			},
		}
		// 2 + 3 + 2 + 2 + 2 + 2 + 2 + 2 = 17.0 credits -> shortfall 1.0, missing 1, odd_credit_trap true
		res17 := ComputeBA24ElectiveAudit(prof, grades, nil)
		if res17.MajorElective.ProjectedCredits != 17.0 || res17.MajorElective.ProjectedShortfall != 1.0 || res17.MajorElective.ProjectedMissingCourses != 1 || !res17.MajorElective.OddCreditTrap {
			t.Fatalf("expected 17/18 odd-credit trap, got %+v", res17.MajorElective)
		}
		if len(res17.MajorElective.DuplicateCourses) != 1 || len(res17.MajorElective.FailedCourses) != 0 {
			t.Fatalf("expected 1 duplicate and 0 unresolved failed after retake pass, got dup=%d fail=%d", len(res17.MajorElective.DuplicateCourses), len(res17.MajorElective.FailedCourses))
		}

		// Now add 采购管理 in timetable -> 19.0 credits, met!
		res19 := ComputeBA24ElectiveAudit(prof, grades, []TimetableCourseBrief{
			{CourseCode: "0210345001", CourseName: "采购管理", WeeksText: "1-16周"},
		})
		if res19.MajorElective.InProgressCredits != 2.0 || res19.MajorElective.ProjectedCredits != 19.0 || !res19.MajorElective.ProjectedMet || res19.MajorElective.OddCreditTrap {
			t.Fatalf("expected 19.0 met with timetable fallback, got %+v", res19.MajorElective)
		}
	})
}
