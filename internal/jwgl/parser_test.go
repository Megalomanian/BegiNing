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
