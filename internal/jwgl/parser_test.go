package jwgl

import (
	"testing"
	"time"
)

func TestParseNXUTimetable(t *testing.T) {
	sample := `
	<script>
	var unitCount = 12;
	var table0 = new CourseTable(2025, 12);
	activity = new TaskActivity("18123","陈强()","36543(1110033002)","发育生物学","8911","笃行楼208","01010101000000000000");
	index = 0*unitCount+0;
	index = 0*unitCount+1;
	activity = new TaskActivity("18124","武建江(外聘)(　)","36544(1110033003)","高等数学","8912","怀远楼101","00100000000000000000");
	index = 0*unitCount+0;
	index = 0*unitCount+1;
	activity = new TaskActivity("18124","武建江(外聘)(　)","36544(1110033003)","高等数学","8912","怀远楼101","00001000000000000000");
	index = 0*unitCount+0;
	index = 0*unitCount+1;
	table0.marshalTableForNingda(9, 1, 18);
	</script>`

	now := time.Date(2025, 3, 10, 10, 0, 0, 0, time.Local)
	res := ParseNXUTimetable(sample, now)
	if res.Week1Monday == "" {
		t.Fatalf("expected week1_monday to be set")
	}
	if len(res.Courses) != 2 {
		t.Fatalf("expected 2 merged courses, got %d: %+v", len(res.Courses), res.Courses)
	}
	var bio, math *Course
	for i := range res.Courses {
		switch res.Courses[i].CourseName {
		case "发育生物学":
			bio = &res.Courses[i]
		case "高等数学":
			math = &res.Courses[i]
		}
	}
	if bio == nil || bio.Teacher != "陈强" || bio.CourseCode != "1110033002" {
		t.Fatalf("unexpected bio course: %+v", bio)
	}
	if math == nil || math.Teacher != "武建江(外聘)" {
		t.Fatalf("expected clean full-width parens removed on teacher, got: %+v", math)
	}
}

func TestParseProfileAndGrades(t *testing.T) {
	detailHTML := `<table>
	<tr><td class="title">姓名：</td><td>李明</td><td class="title">所在年级：</td><td>2024</td></tr>
	<tr><td class="title">院系：</td><td>信息工程学院</td><td class="title">专业：</td><td>计算机科学与技术</td></tr>
	<tr><td class="title">专业方向：</td><td></td><td class="title">班级：</td><td>24计科1班</td></tr>
	</table>`
	prof := ParseProfileHTML("2024001", "用户姓名：李明", detailHTML)
	if prof.Name != "李明" || prof.Major != "计算机科学与技术" || prof.GradeYear != "2024" {
		t.Fatalf("unexpected profile: %+v", prof)
	}

	gradesHTML := `
	<table>
		<tr class="darkColumn"><td>学年度</td><td>学期</td><td>门数</td><td>总学分</td><td>平均绩点</td></tr>
		<tr><td>2024-2025</td><td>1</td><td>1</td><td>4.0</td><td>4.0</td></tr>
		<tr><td>汇总</td><td>1</td><td>4.0</td><td>4.0</td></tr>
	</table>
	<table>
		<tr class="darkColumn"><td>课程代码</td><td>课程序号</td><td>课程名称</td><td>课程类别</td><td>学分</td><td>成绩</td><td>绩点</td><td>学年学期</td></tr>
		<tr><td>CS101</td><td>01</td><td><a href="personGrade.action?method=detail&gradeId=98765">程序设计</a></td><td>专业必修</td><td>4.0</td><td>90</td><td>4.0</td><td>2024-2025 1</td></tr>
	</table>`
	g := ParseNXUGradesHTML(gradesHTML)
	if len(g.Items) != 1 || g.Items[0].GradeID != "98765" || !g.Items[0].Passed {
		t.Fatalf("unexpected parsed grade items: %+v", g.Items)
	}
	if g.Summary.WeightedGPA == nil || *g.Summary.WeightedGPA != 4.0 {
		t.Fatalf("unexpected GPA summary: %+v", g.Summary)
	}
	if len(g.SemesterTrend) != 1 || g.SemesterTrend[0].AvgScore == nil || *g.SemesterTrend[0].AvgScore != 90.0 {
		t.Fatalf("unexpected semester trend: %+v", g.SemesterTrend)
	}
}

func TestParseNXUExamIndexAndRealExamTable(t *testing.T) {
	indexHTML := `
	<input type="hidden" id="semester.id" name="semester.id" value="1003"/>
	<iframe src="stdExamTable.action?method=examTable&semester.id=1003&examType.id=1" id="examTableFrame"></iframe>`
	if got := ParseExamIndexMeta(indexHTML); got != "1003" {
		t.Fatalf("expected semester.id=1003 from index HTML, got %q", got)
	}

	realCurHTML := `<body>
	  <table id="examActivity1Bar" width="100%"></table>
	  <script>
	     var bar=new ToolBar('examActivity1Bar','期末考试',null,true,false);
	  </script>
	  <table width="100%" class="listTable" id="listTable">
	    <tr align="center" class="darkColumn">
	      <td width="15%">课程名称</td>
	      <td width="10%">考试日期</td>
	      <td width="25%">考试安排</td>
	      <td width="8%">考试地点</td>
	    </tr>
	    <tr class="brightStyle" align="center">
	      <td>计算机网络</td>
	      <td>2027-01-08</td>
	      <td>第19周 星期五 14:00-16:00</td>
	      <td>怀远一教121</td>
	    </tr>
	    <tr class="grayStyle" align="center">
	      <td>数值分析</td>
	      <td>2027-01-05</td>
	      <td>第19周 星期二 14:00-16:00</td>
	      <td>兰山一教A阶103</td>
	    </tr>
	  </table>
	</body>`

	realPastHTML := `<body>
	  <table id="examActivity1Bar" width="100%"></table>
	  <script>
	     var bar=new ToolBar('examActivity1Bar','期末考试',null,true,false);
	  </script>
	  <table width="100%" class="listTable" id="listTable">
	    <tr align="center" class="darkColumn">
	      <td>课程名称</td><td>考试日期</td><td>考试安排</td><td>考试地点</td>
	    </tr>
	    <tr class="brightStyle"><td>操作系统</td><td>2026-07-06</td><td>第19周 星期一 09:00-11:00</td><td>怀远一教121</td></tr>
	    <tr class="grayStyle"><td>中华民族共同体概论</td><td>2026-06-29</td><td>第18周 星期一 14:00-16:00</td><td>怀远一教131</td></tr>
	  </table>
	</body>`

	now := time.Date(2026, 12, 14, 15, 0, 0, 0, time.Local)

	// Even when caller passes fallback "补缓考" (simulating NXU ignoring examType.id=2),
	// ToolBar('examActivity1Bar','期末考试') must win so finals are never mislabeled as make-ups.
	cur1 := ParseNXUExamTable(realCurHTML, "2026-2027 第1学期", "期末考试", now)
	cur2 := ParseNXUExamTable(realCurHTML, "2026-2027 第1学期", "补缓考", now)
	past := ParseNXUExamTable(realPastHTML, "2025-2026 第2学期", "期末考试", now)

	if len(cur1) != 2 || len(cur2) != 2 {
		t.Fatalf("expected 2 current exams, got %d and %d", len(cur1), len(cur2))
	}
	if cur1[0].CourseCode != "" {
		t.Fatalf("expected empty CourseCode for 4-col table without code column, got %q", cur1[0].CourseCode)
	}
	if cur1[0].Time != "第19周 星期五 14:00-16:00" {
		t.Fatalf("expected full 考试安排 preserved, got %q", cur1[0].Time)
	}
	if cur2[0].ExamType != "期末考试" {
		t.Fatalf("expected ToolBar title 期末考试 to override fallback 补缓考, got %q", cur2[0].ExamType)
	}

	// Simulate legacy cached snapshot containing both past exams and mislabeled duplicate "补缓考"
	legacyDup := cur1[0]
	legacyDup.ExamType = "补缓考"
	combined := append(append([]ExamItem{legacyDup}, past...), cur1...)
	combined = append(combined, cur2...)

	sorted := RefreshAndSortExams(combined, now)
	if len(sorted) != 4 {
		t.Fatalf("expected 4 deduplicated exams, got %d: %+v", len(sorted), sorted)
	}
	// Order must be: upcoming soonest first (2027-01-05, 2027-01-08), then past most recent first (2026-07-06, 2026-06-29)
	wantNames := []string{"数值分析", "计算机网络", "操作系统", "中华民族共同体概论"}
	for i, w := range wantNames {
		if sorted[i].CourseName != w {
			t.Fatalf("index %d: want %s, got %s (%+v)", i, w, sorted[i].CourseName, sorted)
		}
		if sorted[i].ExamType != "期末考试" {
			t.Fatalf("index %d: expected ExamType=期末考试, got %q", i, sorted[i].ExamType)
		}
	}
	if !sorted[0].Upcoming || sorted[0].DaysLeft == nil || *sorted[0].DaysLeft != 22 {
		t.Fatalf("expected 数值分析 upcoming in 22 days, got %+v", sorted[0])
	}
	if sorted[2].Upcoming {
		t.Fatalf("expected past exam 操作系统 upcoming=false, got %+v", sorted[2])
	}
}
