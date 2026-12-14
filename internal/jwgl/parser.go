package jwgl

import (
	"fmt"
	"math"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
	"unicode"

	"github.com/PuerkitoBio/goquery"
	"golang.org/x/net/html"

	"github.com/Megalomanian/BegiNing/internal/ranking"
)

// PeriodTimes defines the standard Ningxia University bell schedule.
var PeriodTimes = map[string][2]string{
	"1":  {"08:00", "08:45"},
	"2":  {"08:55", "09:40"},
	"3":  {"10:00", "10:45"},
	"4":  {"10:55", "11:40"},
	"5":  {"14:00", "14:45"},
	"6":  {"14:55", "15:40"},
	"7":  {"16:00", "16:45"},
	"8":  {"16:55", "17:40"},
	"9":  {"19:00", "19:45"},
	"10": {"19:55", "20:40"},
	"11": {"20:50", "21:35"},
	"12": {"21:45", "22:30"},
}

type Profile struct {
	StudentID      string `json:"student_id"`
	Name           string `json:"name"`
	College        string `json:"college"`
	Major          string `json:"major"`
	Direction      string `json:"direction"`
	AdminClass     string `json:"admin_class"`
	Campus         string `json:"campus"`
	GradeYear      string `json:"grade_year"`
	EducationLevel string `json:"education_level"`
}

type Semester struct {
	ID         string `json:"id"`
	Raw        string `json:"raw"`
	SchoolYear string `json:"school_year"`
	Term       string `json:"term"`
	Label      string `json:"label"`
	LabelEN    string `json:"label_en"`
}

type Course struct {
	CourseName  string `json:"course_name"`
	CourseCode  string `json:"course_code"`
	Teacher     string `json:"teacher"`
	Room        string `json:"room"`
	Day         int    `json:"day"`
	Periods     []int  `json:"periods"`
	StartPeriod int    `json:"start_period"`
	EndPeriod   int    `json:"end_period"`
	TimeRange   string `json:"time_range"`
	Weeks       []int  `json:"weeks"`
	WeeksText   string `json:"weeks_text"`
	UnitCount   int    `json:"unit_count"`
}

type LabItem struct {
	CourseCode  string `json:"course_code"`
	CourseName  string `json:"course_name"`
	ProjectName string `json:"project_name"`
	Weeks       string `json:"weeks"`
	Date        string `json:"date"`
	Day         string `json:"day"`
	Periods     string `json:"periods"`
	Teacher     string `json:"teacher"`
	Room        string `json:"room"`
}

type TimetableData struct {
	SemesterID  string               `json:"semester_id"`
	StdIDs      string               `json:"std_ids"`
	ClassIDs    string               `json:"class_ids,omitempty"`
	Week1Monday string               `json:"week1_monday,omitempty"`
	CurrentWeek *int                 `json:"current_week,omitempty"`
	TotalWeeks  int                  `json:"total_weeks,omitempty"`
	PeriodTimes map[string][2]string `json:"period_times,omitempty"`
	Courses     []Course             `json:"courses"`
	Labs        []LabItem            `json:"labs"`
}

type ExamItem struct {
	CourseCode string `json:"course_code"`
	CourseName string `json:"course_name"`
	ExamType   string `json:"exam_type"`
	Batch      string `json:"batch"`
	Date       string `json:"date"`
	Time       string `json:"time"`
	Room       string `json:"room"`
	Seat       string `json:"seat"`
	Status     string `json:"status"`
	DaysLeft   *int   `json:"days_left"`
	Upcoming   bool   `json:"upcoming"`
}

type ExternalRegistration struct {
	Subject    string `json:"subject"`
	Fee        string `json:"fee"`
	SignupTime string `json:"signup_time"`
	ExamTime   string `json:"exam_time"`
	Room       string `json:"room"`
}

type ExamsData struct {
	Items                 []ExamItem             `json:"items"`
	ExternalRegistrations []ExternalRegistration `json:"external_registrations"`
	CETScores             []ranking.CETScore     `json:"cet_scores"`
}

type GradeSummary struct {
	TotalCourses  int      `json:"total_courses"`
	PassedCourses int      `json:"passed_courses"`
	TotalCredits  float64  `json:"total_credits"`
	WeightedGPA   *float64 `json:"weighted_gpa"`
	CalculatedGPA *float64 `json:"calculated_gpa"`
	WeightedAvg   *float64 `json:"weighted_avg"`
	ArithmeticAvg *float64 `json:"arithmetic_avg"`
}

type SemesterTrendItem struct {
	Semester string   `json:"semester"`
	Courses  int      `json:"courses"`
	Credits  float64  `json:"credits"`
	GPA      *float64 `json:"gpa"`
	AvgScore *float64 `json:"avg_score"`
}

type GradesData struct {
	Summary       GradeSummary        `json:"summary"`
	SemesterTrend []SemesterTrendItem `json:"semester_trend"`
	CETScores     []ranking.CETScore  `json:"cet_scores"`
	Items         []ranking.GradeItem `json:"items"`
}

type GradeDetailItem struct {
	Kind   string `json:"kind"`
	Mode   string `json:"mode"`
	Score  string `json:"score"`
	Passed string `json:"passed"`
	Status string `json:"status"`
}

type SyncBundle struct {
	Profile           Profile       `json:"profile"`
	Semesters         []Semester    `json:"semesters"`
	CurrentSemesterID string        `json:"current_semester_id"`
	Timetable         TimetableData `json:"timetable"`
	Exams             ExamsData     `json:"exams"`
	Grades            GradesData    `json:"grades"`
	SyncedAt          float64       `json:"synced_at"`
}

var (
	reErrorMsg     = regexp.MustCompile(`var\s+errorMsg\s*=\s*["']([^"']*)["']`)
	reUserName     = regexp.MustCompile(`用户姓名[：:]\s*([^\s<]+)`)
	reColonSpaces  = regexp.MustCompile(`[\s\p{Z}：:]+`)
	reMultiSpaces  = regexp.MustCompile(`[\s\p{Z}]+`)
	reCurSem       = regexp.MustCompile(`form\["semesterId"\]\.value\s*=\s*["'](\d+)["']`)
	reStdIDs       = regexp.MustCompile(`getCourseTable\(\s*['"]std['"]\s*,\s*['"](\d+)['"]`)
	reClassIDs     = regexp.MustCompile(`getCourseTable\(\s*['"]class['"]\s*,\s*['"](\d+)['"]`)
	reSemIDInput   = regexp.MustCompile(`name=["']semester\.id["']\s+value=["'](\d+)["']`)
	reUnitCount    = regexp.MustCompile(`var\s+unitCount\s*=\s*(\d+)`)
	reCourseTable  = regexp.MustCompile(`new\s+CourseTable\(\s*(\d+)\s*,\s*(\d+)\s*\)`)
	reNingda       = regexp.MustCompile(`marshalTableForNingda\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)`)
	reTaskStart    = regexp.MustCompile(`activity\s*=\s*new\s+TaskActivity\s*\(`)
	reTaskActivity = regexp.MustCompile(`new\s+TaskActivity\(\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"[^,]*,\s*"([01]+)"\s*\)`)
	reEmptyParens  = regexp.MustCompile(`[(（][\s\p{Z}]*[)）]`)
	reCourseSeq    = regexp.MustCompile(`\(([^()]+)\)`)
	reSlotIndex    = regexp.MustCompile(`index\s*=\s*(\d+)\s*\*\s*unitCount\s*\+\s*(\d+)`)
	reExamDate     = regexp.MustCompile(`(\d{4}-\d{2}-\d{2})`)
	reExamTime     = regexp.MustCompile(`(\d{1,2}:\d{2}\s*[~-]\s*\d{1,2}:\d{2})`)
	reExamToolBar  = regexp.MustCompile(`new\s+ToolBar\(\s*['"][^'"]*['"]\s*,\s*['"]([^'"]+)['"]`)
	reExamFrameSem = regexp.MustCompile(`stdExamTable\.action\?[^"']*semester\.id=(\d+)`)
	reGradeIDHref  = regexp.MustCompile(`gradeId=(\d+)`)
	reSchoolYear   = regexp.MustCompile(`^\d{4}-\d{4}`)
	reDigitsOnly   = regexp.MustCompile(`^\d+$`)
)

func isLoginHTML(body string) bool {
	return strings.Contains(body, `name="loginForm.name"`) || strings.Contains(body, `id="loginForm"`)
}

func extractErrorMsg(body string) string {
	if m := reErrorMsg.FindStringSubmatch(body); len(m) > 1 && strings.TrimSpace(m[1]) != "" {
		return strings.TrimSpace(m[1])
	}
	doc, err := goquery.NewDocumentFromReader(strings.NewReader(body))
	if err != nil {
		return ""
	}
	for _, sel := range []string{".actionError", ".errorMessage", "#error", ".layui-form-item[style*='red']"} {
		if el := doc.Find(sel).First(); el.Length() > 0 {
			if txt := nodeTextTrim(el); txt != "" {
				return txt
			}
		}
	}
	return ""
}

// nodeTextTrim mimics BeautifulSoup's get_text(strip=True).
func nodeTextTrim(sel *goquery.Selection) string {
	if sel == nil || sel.Length() == 0 {
		return ""
	}
	var b strings.Builder
	var walk func(*html.Node)
	walk = func(n *html.Node) {
		if n.Type == html.TextNode {
			t := strings.TrimSpace(n.Data)
			if t != "" {
				b.WriteString(t)
			}
		}
		for c := n.FirstChild; c != nil; c = c.NextSibling {
			walk(c)
		}
	}
	for _, n := range sel.Nodes {
		walk(n)
	}
	return strings.TrimSpace(b.String())
}

// nodeTextSep mimics BeautifulSoup's get_text(" ", strip=True).
func nodeTextSep(sel *goquery.Selection) string {
	if sel == nil || sel.Length() == 0 {
		return ""
	}
	parts := make([]string, 0, 4)
	var walk func(*html.Node)
	walk = func(n *html.Node) {
		if n.Type == html.TextNode {
			t := strings.TrimFunc(n.Data, unicode.IsSpace)
			if t != "" {
				parts = append(parts, t)
			}
		}
		for c := n.FirstChild; c != nil; c = c.NextSibling {
			walk(c)
		}
	}
	for _, n := range sel.Nodes {
		walk(n)
	}
	return strings.Join(parts, " ")
}

func hasClass(sel *goquery.Selection, className string) bool {
	cls, ok := sel.Attr("class")
	if !ok {
		return false
	}
	for _, c := range strings.Fields(cls) {
		if c == className {
			return true
		}
	}
	return false
}

func ParseProfileHTML(studentID, portalHTML, detailHTML string) Profile {
	prof := Profile{StudentID: studentID}
	if m := reUserName.FindStringSubmatch(portalHTML); len(m) > 1 {
		prof.Name = strings.TrimSpace(m[1])
	}
	if detailHTML == "" || isLoginHTML(detailHTML) {
		return prof
	}
	doc, err := goquery.NewDocumentFromReader(strings.NewReader(detailHTML))
	if err != nil {
		return prof
	}
	doc.Find("tr").Each(func(_ int, tr *goquery.Selection) {
		tds := tr.Find("td")
		n := tds.Length()
		for i := 0; i < n-1; i++ {
			td := tds.Eq(i)
			if !hasClass(td, "title") {
				continue
			}
			label := reColonSpaces.ReplaceAllString(nodeTextTrim(td), "")
			val := nodeTextSep(tds.Eq(i + 1))
			if val == "" || len([]rune(val)) > 80 {
				continue
			}
			switch label {
			case "姓名":
				prof.Name = val
			case "院系":
				prof.College = val
			case "专业":
				prof.Major = val
			case "专业方向":
				prof.Direction = val
			case "班级":
				prof.AdminClass = val
			case "校区":
				prof.Campus = val
			case "所在年级":
				prof.GradeYear = val
			case "学生类别", "培养类型":
				if prof.EducationLevel == "" {
					prof.EducationLevel = val
				}
			}
		}
	})
	return prof
}

func ParseSemestersHTML(htmlBody string) ([]Semester, string) {
	semesters := make([]Semester, 0)
	currentID := ""
	if m := reCurSem.FindStringSubmatch(htmlBody); len(m) > 1 {
		currentID = m[1]
	}
	doc, err := goquery.NewDocumentFromReader(strings.NewReader(htmlBody))
	if err != nil {
		return semesters, currentID
	}
	doc.Find("select[name='semesterId'] option").Each(func(_ int, opt *goquery.Selection) {
		sid := strings.TrimSpace(opt.AttrOr("value", ""))
		txt := strings.TrimSpace(reMultiSpaces.ReplaceAllString(nodeTextTrim(opt), " "))
		if !reDigitsOnly.MatchString(sid) || txt == "" {
			return
		}
		parts := strings.Split(txt, " ")
		sy := parts[0]
		term := ""
		if len(parts) > 1 {
			term = parts[1]
		}
		termZH := term
		if term == "1" || term == "2" || term == "3" {
			termZH = "第" + term + "学期"
		}
		labelEN := sy
		if term != "" {
			labelEN = sy + " Term " + term
		}
		semesters = append(semesters, Semester{
			ID:         sid,
			Raw:        txt,
			SchoolYear: sy,
			Term:       term,
			Label:      strings.TrimSpace(sy + " " + termZH),
			LabelEN:    labelEN,
		})
	})

	sort.Slice(semesters, func(i, j int) bool {
		ai, _ := strconv.Atoi(semesters[i].ID)
		aj, _ := strconv.Atoi(semesters[j].ID)
		return ai > aj
	})
	if currentID == "" && len(semesters) > 0 {
		currentID = semesters[0].ID
	}
	return semesters, currentID
}

func ParseTimetableHomeMeta(htmlBody string) (stdIDs, classIDs, semID string) {
	if m := reStdIDs.FindStringSubmatch(htmlBody); len(m) > 1 {
		stdIDs = m[1]
	}
	if m := reClassIDs.FindStringSubmatch(htmlBody); len(m) > 1 {
		classIDs = m[1]
	}
	if m := reSemIDInput.FindStringSubmatch(htmlBody); len(m) > 1 {
		semID = m[1]
	}
	return stdIDs, classIDs, semID
}

type parsedTimetable struct {
	Week1Monday string
	CurrentWeek *int
	TotalWeeks  int
	Courses     []Course
}

func ParseNXUTimetable(htmlBody string, now time.Time) parsedTimetable {
	unitCount := 12
	if m := reUnitCount.FindStringSubmatch(htmlBody); len(m) > 1 {
		if v, err := strconv.Atoi(m[1]); err == nil && v > 0 {
			unitCount = v
		}
	}

	calYear := now.Year()
	if m := reCourseTable.FindStringSubmatch(htmlBody); len(m) > 1 {
		if v, err := strconv.Atoi(m[1]); err == nil && v > 0 {
			calYear = v
		}
	}

	fromWeek, startWeek, endWeek := 1, 1, 18
	if m := reNingda.FindStringSubmatch(htmlBody); len(m) > 3 {
		if v, err := strconv.Atoi(m[1]); err == nil {
			fromWeek = v
		}
		if v, err := strconv.Atoi(m[2]); err == nil {
			startWeek = v
		}
		if v, err := strconv.Atoi(m[3]); err == nil {
			endWeek = v
		}
	}

	week1MondayStr := ""
	var currentWeek *int
	jan1 := time.Date(calYear, 1, 1, 0, 0, 0, 0, now.Location())
	pyWeekday := (int(jan1.Weekday()) + 6) % 7
	jan1Monday := jan1.AddDate(0, 0, -pyWeekday)
	semStart := jan1Monday.AddDate(0, 0, (fromWeek-1)*7)
	week1MondayStr = semStart.Format("2006-01-02")

	todayDate := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	deltaDays := int(math.Floor(todayDate.Sub(semStart).Hours() / 24.0))
	if deltaDays >= 0 {
		w := deltaDays/7 + 1
		if w >= 1 && w <= endWeek {
			currentWeek = &w
		}
	}

	// Split JS blocks at `activity = new TaskActivity(` without RE2 lookahead
	starts := reTaskStart.FindAllStringIndex(htmlBody, -1)
	merged := make(map[string]*Course)

	for i, st := range starts {
		endIdx := len(htmlBody)
		if i+1 < len(starts) {
			endIdx = starts[i+1][0]
		}
		blk := htmlBody[st[0]:endIdx]
		mAct := reTaskActivity.FindStringSubmatch(blk)
		if len(mAct) < 8 {
			continue
		}
		tNameRaw := mAct[2]
		cIDRaw := mAct[3]
		cName := strings.TrimSpace(mAct[4])
		rName := strings.TrimSpace(mAct[6])
		bitmap := mAct[7]

		teacher := strings.TrimSpace(reEmptyParens.ReplaceAllString(tNameRaw, ""))
		courseCode := cIDRaw
		if mSeq := reCourseSeq.FindStringSubmatch(cIDRaw); len(mSeq) > 1 {
			courseCode = mSeq[1]
		}

		activeWeeks := decodeNingdaWeeks(bitmap, fromWeek, startWeek, endWeek)
		weeksText := formatWeeks(activeWeeks)

		slots := reSlotIndex.FindAllStringSubmatch(blk, -1)
		byDay := make(map[int][]int)
		for _, sl := range slots {
			d, errD := strconv.Atoi(sl[1])
			p, errP := strconv.Atoi(sl[2])
			if errD != nil || errP != nil {
				continue
			}
			byDay[d+1] = append(byDay[d+1], p+1)
		}

		for day, rawPeriods := range byDay {
			periods := uniqueSortedInts(rawPeriods)
			if len(periods) == 0 {
				continue
			}
			pStart, pEnd := periods[0], periods[len(periods)-1]
			key := fmt.Sprintf("%s\x00%s\x00%s\x00%d\x00%d-%d", cName, teacher, rName, day, pStart, pEnd)
			if existing, ok := merged[key]; ok {
				comb := uniqueSortedInts(append(append([]int(nil), existing.Weeks...), activeWeeks...))
				existing.Weeks = comb
				existing.WeeksText = formatWeeks(comb)
			} else {
				tStart := PeriodTimes[strconv.Itoa(pStart)][0]
				tEnd := PeriodTimes[strconv.Itoa(pEnd)][1]
				timeRange := ""
				if tStart != "" && tEnd != "" {
					timeRange = tStart + "-" + tEnd
				}
				merged[key] = &Course{
					CourseName:  cName,
					CourseCode:  courseCode,
					Teacher:     teacher,
					Room:        rName,
					Day:         day,
					Periods:     periods,
					StartPeriod: pStart,
					EndPeriod:   pEnd,
					TimeRange:   timeRange,
					Weeks:       activeWeeks,
					WeeksText:   weeksText,
					UnitCount:   unitCount,
				}
			}
		}
	}

	courses := make([]Course, 0, len(merged))
	for _, c := range merged {
		if c.Weeks == nil {
			c.Weeks = []int{}
		}
		if c.Periods == nil {
			c.Periods = []int{}
		}
		courses = append(courses, *c)
	}
	sort.Slice(courses, func(i, j int) bool {
		if courses[i].Day != courses[j].Day {
			return courses[i].Day < courses[j].Day
		}
		if courses[i].StartPeriod != courses[j].StartPeriod {
			return courses[i].StartPeriod < courses[j].StartPeriod
		}
		wi, wj := 0, 0
		if len(courses[i].Weeks) > 0 {
			wi = courses[i].Weeks[0]
		}
		if len(courses[j].Weeks) > 0 {
			wj = courses[j].Weeks[0]
		}
		return wi < wj
	})

	return parsedTimetable{
		Week1Monday: week1MondayStr,
		CurrentWeek: currentWeek,
		TotalWeeks:  endWeek,
		Courses:     courses,
	}
}

func decodeNingdaWeeks(bitmap string, fromWeek, startWeek, endWeek int) []int {
	ext := bitmap
	if fromWeek > 1 && fromWeek-1 <= len(bitmap) && strings.Contains(bitmap[:fromWeek-1], "1") {
		ext = bitmap + bitmap[:fromWeek-1]
	}
	weeks := make([]int, 0)
	for w := startWeek; w <= endWeek; w++ {
		idx := fromWeek + w - 2
		if idx >= 0 && idx < len(ext) && ext[idx] == '1' {
			weeks = append(weeks, w)
		}
	}
	if len(weeks) == 0 && strings.Contains(bitmap, "1") {
		for i := 1; i < len(bitmap); i++ {
			if bitmap[i] == '1' {
				weeks = append(weeks, i)
			}
		}
	}
	return weeks
}

func formatWeeks(weeks []int) string {
	ws := uniqueSortedInts(weeks)
	if len(ws) == 0 {
		return ""
	}
	if len(ws) >= 2 {
		allStep2 := true
		for i := 1; i < len(ws); i++ {
			if ws[i]-ws[i-1] != 2 {
				allStep2 = false
				break
			}
		}
		if allStep2 {
			tag := "双周"
			if ws[0]%2 == 1 {
				tag = "单周"
			}
			return fmt.Sprintf("%d-%d%s", ws[0], ws[len(ws)-1], tag)
		}
	}
	var ranges []string
	start, prev := ws[0], ws[0]
	for _, w := range ws[1:] {
		if w == prev+1 {
			prev = w
		} else {
			if start != prev {
				ranges = append(ranges, fmt.Sprintf("%d-%d", start, prev))
			} else {
				ranges = append(ranges, strconv.Itoa(start))
			}
			start, prev = w, w
		}
	}
	if start != prev {
		ranges = append(ranges, fmt.Sprintf("%d-%d", start, prev))
	} else {
		ranges = append(ranges, strconv.Itoa(start))
	}
	return strings.Join(ranges, ",") + "周"
}

func uniqueSortedInts(in []int) []int {
	if len(in) == 0 {
		return []int{}
	}
	cp := append([]int(nil), in...)
	sort.Ints(cp)
	out := cp[:0]
	for _, v := range cp {
		if len(out) == 0 || out[len(out)-1] != v {
			out = append(out, v)
		}
	}
	return out
}

func ParseLabTableHTML(htmlBody string) []LabItem {
	labs := make([]LabItem, 0)
	doc, err := goquery.NewDocumentFromReader(strings.NewReader(htmlBody))
	if err != nil {
		return labs
	}
	table := doc.Find("table#listTable").First()
	if table.Length() == 0 {
		return labs
	}
	table.Find("tr").Each(func(_ int, tr *goquery.Selection) {
		if hasClass(tr, "darkColumn") {
			return
		}
		tdSel := tr.Find("td")
		if tdSel.Length() < 10 {
			return
		}
		tds := make([]string, tdSel.Length())
		for i := 0; i < tdSel.Length(); i++ {
			tds[i] = nodeTextSep(tdSel.Eq(i))
		}
		if tds[1] != "" && !strings.Contains(tds[0], "最前页") {
			labs = append(labs, LabItem{
				CourseCode:  tds[1],
				CourseName:  tds[2],
				ProjectName: tds[3],
				Weeks:       tds[4],
				Date:        tds[5],
				Day:         tds[6],
				Periods:     tds[7],
				Teacher:     tds[8],
				Room:        tds[9],
			})
		}
	})
	return labs
}

// ParseExamIndexMeta extracts the active semester.id from stdExamTable.action?method=index.
func ParseExamIndexMeta(htmlBody string) string {
	if m := reExamFrameSem.FindStringSubmatch(htmlBody); len(m) > 1 {
		return m[1]
	}
	if m := reSemIDInput.FindStringSubmatch(htmlBody); len(m) > 1 {
		return m[1]
	}
	return ""
}

func ParseNXUExamTable(htmlBody, semesterLabel, examType string, today time.Time) []ExamItem {
	out := make([]ExamItem, 0)
	doc, err := goquery.NewDocumentFromReader(strings.NewReader(htmlBody))
	if err != nil {
		return out
	}
	todayDate := time.Date(today.Year(), today.Month(), today.Day(), 0, 0, 0, 0, today.Location())

	// NXU examTable renders `var bar=new ToolBar('examActivity1Bar','期末考试',...)` right above each listTable,
	// and ignores unknown examType.id parameters (returning 期末考试 again). Extract real ToolBar section titles.
	barTitles := make([]string, 0, 2)
	for _, m := range reExamToolBar.FindAllStringSubmatch(htmlBody, -1) {
		if len(m) > 1 {
			if title := strings.TrimSpace(m[1]); title != "" {
				barTitles = append(barTitles, title)
			}
		}
	}

	examTableIdx := 0
	doc.Find("table").Each(func(_ int, table *goquery.Selection) {
		headerTr := table.Find("tr.darkColumn").First()
		if headerTr.Length() == 0 {
			headerTr = table.Find("tr").First()
		}
		if headerTr.Length() == 0 {
			return
		}
		hCells := headerTr.Find("th, td")
		headers := make([]string, hCells.Length())
		for i := 0; i < hCells.Length(); i++ {
			headers[i] = reMultiSpaces.ReplaceAllString(nodeTextTrim(hCells.Eq(i)), "")
		}
		hJoined := strings.Join(headers, "")
		if !strings.Contains(hJoined, "考场") &&
			!strings.Contains(hJoined, "考试") &&
			!strings.Contains(hJoined, "座位") &&
			!strings.Contains(hJoined, "时间") &&
			!strings.Contains(hJoined, "地点") {
			return
		}

		sectionType := examType
		if examTableIdx < len(barTitles) {
			sectionType = barTitles[examTableIdx]
		} else if len(barTitles) > 0 {
			sectionType = barTitles[len(barTitles)-1]
		}
		examTableIdx++

		firstColIsName := len(headers) > 0 && strings.Contains(headers[0], "名称")
		headerNode := headerTr.Get(0)
		table.Find("tr").Each(func(_ int, tr *goquery.Selection) {
			if tr.Get(0) == headerNode || hasClass(tr, "darkColumn") {
				return
			}
			tdSel := tr.Find("td")
			if tdSel.Length() < 4 {
				return
			}
			tds := make([]string, tdSel.Length())
			for i := 0; i < tdSel.Length(); i++ {
				tds[i] = nodeTextSep(tdSel.Eq(i))
			}
			joinedNoSpace := strings.Join(tds, "")
			if strings.Contains(joinedNoSpace, "没有") ||
				strings.Contains(joinedNoSpace, "暂无") ||
				strings.Contains(joinedNoSpace, "最前页") {
				return
			}
			rmap := make(map[string]string, len(headers))
			for i := 0; i < len(headers) && i < len(tds); i++ {
				rmap[headers[i]] = tds[i]
			}
			code := firstNonEmpty(rmap["课程序号"], rmap["课程代码"])
			if code == "" && !firstColIsName {
				code = tds[0]
			}
			name := firstNonEmpty(rmap["课程名称"], sliceGet(tds, 1))
			if name == "" && firstColIsName {
				name = tds[0]
			}
			dateVal := firstNonEmpty(rmap["考试日期"], rmap["日期"])
			timeVal := firstNonEmpty(rmap["考试时间"], rmap["考试安排"], rmap["时间"])
			room := firstNonEmpty(rmap["考试地点"], rmap["考场"], rmap["教室"], rmap["地点"])
			seat := firstNonEmpty(rmap["座位号"], rmap["座位"])
			status := firstNonEmpty(rmap["考试情况"], rmap["状态"])

			joined := strings.Join(tds, " ")
			if dateVal == "" {
				if m := reExamDate.FindStringSubmatch(joined); len(m) > 1 {
					dateVal = m[1]
				}
			}
			if timeVal == "" {
				if m := reExamTime.FindStringSubmatch(joined); len(m) > 1 {
					timeVal = m[1]
				}
			}

			var daysLeft *int
			if len(dateVal) >= 10 {
				if dt, perr := time.ParseInLocation("2006-01-02", dateVal[:10], today.Location()); perr == nil {
					d := int(math.Round(dt.Sub(todayDate).Hours() / 24.0))
					daysLeft = &d
				}
			}

			exType := rmap["考试类别"]
			if exType == "" {
				exType = sectionType
			}
			out = append(out, ExamItem{
				CourseCode: code,
				CourseName: name,
				ExamType:   exType,
				Batch:      semesterLabel,
				Date:       dateVal,
				Time:       timeVal,
				Room:       room,
				Seat:       seat,
				Status:     status,
				DaysLeft:   daysLeft,
				Upcoming:   daysLeft == nil || *daysLeft >= 0,
			})
		})
	})
	return out
}

// RefreshAndSortExams recalculates DaysLeft/Upcoming against `now`, deduplicates identical exam rows,
// and orders upcoming exams first (soonest ascending) followed by past exams (most recent descending).
func RefreshAndSortExams(items []ExamItem, now time.Time) []ExamItem {
	if len(items) == 0 {
		return []ExamItem{}
	}
	todayDate := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	seen := make(map[string]int, len(items))
	deduped := make([]ExamItem, 0, len(items))

	for _, raw := range items {
		it := raw
		if len(it.Date) >= 10 {
			if dt, err := time.ParseInLocation("2006-01-02", it.Date[:10], now.Location()); err == nil {
				d := int(math.Round(dt.Sub(todayDate).Hours() / 24.0))
				it.DaysLeft = &d
				it.Upcoming = d >= 0
			}
		}

		clock := it.Time
		if m := reExamTime.FindStringSubmatch(it.Time); len(m) > 1 {
			clock = m[1]
		}
		key := strings.Join([]string{
			strings.TrimSpace(it.CourseName),
			strings.TrimSpace(it.Date),
			strings.TrimSpace(clock),
			strings.TrimSpace(it.Room),
		}, "\x00")

		if prevIdx, exists := seen[key]; exists {
			// Keep richer time description (e.g. "第19周 星期五 14:00-16:00") and prefer non-empty seat/status.
			prev := deduped[prevIdx]
			if len(it.Time) > len(prev.Time) {
				prev.Time = it.Time
			}
			if prev.Seat == "" && it.Seat != "" {
				prev.Seat = it.Seat
			}
			if prev.Status == "" && it.Status != "" {
				prev.Status = it.Status
			}
			if prev.CourseCode == "" && it.CourseCode != "" {
				prev.CourseCode = it.CourseCode
			}
			if (strings.Contains(prev.ExamType, "补") || strings.Contains(prev.ExamType, "缓")) && it.ExamType == "期末考试" {
				prev.ExamType = it.ExamType
			}
			deduped[prevIdx] = prev
			continue
		}
		seen[key] = len(deduped)
		deduped = append(deduped, it)
	}

	sort.SliceStable(deduped, func(i, j int) bool {
		a, b := deduped[i], deduped[j]
		if a.Upcoming != b.Upcoming {
			return a.Upcoming
		}
		da, db := a.Date, b.Date
		if a.Upcoming {
			if da == "" {
				da = "9999-99-99"
			}
			if db == "" {
				db = "9999-99-99"
			}
			if da != db {
				return da < db
			}
			return a.Time < b.Time
		}
		// Past exams: most recently finished first
		if da != db {
			return da > db
		}
		return a.Time > b.Time
	})
	return deduped
}

func ParseExternalExamsHTML(htmlBody string) ([]ExternalRegistration, []ranking.CETScore) {
	regs := make([]ExternalRegistration, 0)
	scores := make([]ranking.CETScore, 0)
	doc, err := goquery.NewDocumentFromReader(strings.NewReader(htmlBody))
	if err != nil {
		return regs, scores
	}

	doc.Find("table.layui-table").Each(func(_ int, table *goquery.Selection) {
		headerTr := table.Find("tr.darkColumn").First()
		if headerTr.Length() == 0 {
			return
		}
		hCells := headerTr.Find("td")
		headers := make([]string, hCells.Length())
		for i := 0; i < hCells.Length(); i++ {
			headers[i] = nodeTextTrim(hCells.Eq(i))
		}
		hStr := strings.Join(headers, "|")
		headerNode := headerTr.Get(0)

		if strings.Contains(hStr, "报名科目") {
			table.Find("tr").Each(func(_ int, tr *goquery.Selection) {
				if tr.Get(0) == headerNode {
					return
				}
				tdSel := tr.Find("td")
				if tdSel.Length() < 5 {
					return
				}
				tds := make([]string, tdSel.Length())
				for i := 0; i < tdSel.Length(); i++ {
					tds[i] = nodeTextSep(tdSel.Eq(i))
				}
				exTime := tds[4]
				if exTime == "-" {
					exTime = ""
				}
				regs = append(regs, ExternalRegistration{
					Subject:    tds[1],
					Fee:        tds[2],
					SignupTime: tds[3],
					ExamTime:   exTime,
					Room:       sliceGet(tds, 5),
				})
			})
		} else if strings.Contains(hStr, "科目名称") && strings.Contains(hStr, "成绩") {
			table.Find("tr").Each(func(_ int, tr *goquery.Selection) {
				if tr.Get(0) == headerNode {
					return
				}
				tdSel := tr.Find("td")
				if tdSel.Length() < 4 {
					return
				}
				tds := make([]string, tdSel.Length())
				for i := 0; i < tdSel.Length(); i++ {
					tds[i] = nodeTextSep(tdSel.Eq(i))
				}
				scores = append(scores, ranking.CETScore{
					Subject:  tds[0],
					Score:    tds[1],
					Level:    tds[2],
					Semester: strings.TrimSpace(reMultiSpaces.ReplaceAllString(tds[3], " ")),
				})
			})
		}
	})
	return regs, scores
}

func ParseGradeDetailHTML(htmlBody string) []GradeDetailItem {
	details := make([]GradeDetailItem, 0)
	doc, err := goquery.NewDocumentFromReader(strings.NewReader(htmlBody))
	if err != nil {
		return details
	}
	doc.Find("table.layui-table").Each(func(_ int, table *goquery.Selection) {
		headerTr := table.Find("tr.darkColumn").First()
		if headerTr.Length() == 0 {
			return
		}
		headerNode := headerTr.Get(0)
		table.Find("tr").Each(func(_ int, tr *goquery.Selection) {
			if tr.Get(0) == headerNode {
				return
			}
			tdSel := tr.Find("td")
			if tdSel.Length() < 6 {
				return
			}
			tds := make([]string, tdSel.Length())
			for i := 0; i < tdSel.Length(); i++ {
				tds[i] = nodeTextSep(tdSel.Eq(i))
			}
			details = append(details, GradeDetailItem{
				Kind:   tds[0],
				Mode:   tds[2],
				Score:  tds[3],
				Passed: tds[5],
				Status: sliceGet(tds, 6),
			})
		})
	})
	return details
}

func ParseNXUGradesHTML(htmlBody string) GradesData {
	semTrend := make([]SemesterTrendItem, 0)
	items := make([]ranking.GradeItem, 0)
	var offCourses *int
	var offCredits *float64
	var offGPA *float64

	doc, err := goquery.NewDocumentFromReader(strings.NewReader(htmlBody))
	if err == nil {
		doc.Find("table").Each(func(_ int, table *goquery.Selection) {
			headerTr := table.Find("tr.darkColumn").First()
			if headerTr.Length() == 0 {
				return
			}
			hCells := headerTr.Find("td, th")
			headers := make([]string, hCells.Length())
			for i := 0; i < hCells.Length(); i++ {
				headers[i] = reMultiSpaces.ReplaceAllString(nodeTextTrim(hCells.Eq(i)), "")
			}
			hStr := strings.Join(headers, "|")
			headerNode := headerTr.Get(0)

			if strings.Contains(hStr, "平均绩点") && !strings.Contains(hStr, "课程名称") {
				table.Find("tr").Each(func(_ int, tr *goquery.Selection) {
					if tr.Get(0) == headerNode {
						return
					}
					tdSel := tr.Find("td")
					tds := make([]string, tdSel.Length())
					for i := 0; i < tdSel.Length(); i++ {
						tds[i] = nodeTextSep(tdSel.Eq(i))
					}
					if len(tds) == 5 && reSchoolYear.MatchString(tds[0]) {
						cF, errC := strconv.ParseFloat(tds[2], 64)
						crF, errCr := strconv.ParseFloat(tds[3], 64)
						gF, errG := strconv.ParseFloat(tds[4], 64)
						if errC == nil && errCr == nil && errG == nil {
							gpaCopy := gF
							semTrend = append(semTrend, SemesterTrendItem{
								Semester: tds[0] + " " + tds[1],
								Courses:  int(cF),
								Credits:  crF,
								GPA:      &gpaCopy,
								AvgScore: nil,
							})
						}
					} else if len(tds) == 4 && strings.Contains(tds[0], "汇总") {
						cF, errC := strconv.ParseFloat(tds[1], 64)
						crF, errCr := strconv.ParseFloat(tds[2], 64)
						gF, errG := strconv.ParseFloat(tds[3], 64)
						if errC == nil && errCr == nil && errG == nil {
							cInt := int(cF)
							offCourses = &cInt
							offCredits = &crF
							offGPA = &gF
						}
					}
				})
				return
			}

			if strings.Contains(hStr, "课程名称") && (strings.Contains(hStr, "成绩") || strings.Contains(hStr, "学分")) {
				table.Find("tr").Each(func(_ int, tr *goquery.Selection) {
					if tr.Get(0) == headerNode || hasClass(tr, "darkColumn") {
						return
					}
					tdSel := tr.Find("td")
					if tdSel.Length() < 6 {
						return
					}
					tds := make([]string, tdSel.Length())
					for i := 0; i < tdSel.Length(); i++ {
						tds[i] = nodeTextSep(tdSel.Eq(i))
					}
					row := make(map[string]string, len(headers))
					for i := 0; i < len(headers) && i < len(tds); i++ {
						row[headers[i]] = tds[i]
					}

					gradeID := ""
					tr.Find("a[href]").EachWithBreak(func(_ int, a *goquery.Selection) bool {
						href := a.AttrOr("href", "")
						if m := reGradeIDHref.FindStringSubmatch(href); len(m) > 1 {
							gradeID = m[1]
							return false
						}
						return true
					})

					code := firstNonEmpty(row["课程代码"], tds[0])
					seq := firstNonEmpty(row["课程序号"], tds[1])
					name := firstNonEmpty(row["课程名称"], tds[2])
					category := firstNonEmpty(row["课程类别"], tds[3])
					creditsStr := firstNonEmpty(row["学分"], tds[4])
					scoreStr := firstNonEmpty(row["成绩"], row["总评成绩"], tds[5])
					gpaStr := firstNonEmpty(row["绩点"], sliceGet(tds, 6))
					sem := strings.TrimSpace(reMultiSpaces.ReplaceAllString(firstNonEmpty(row["学年学期"], sliceGet(tds, 7)), " "))

					credits, errC := strconv.ParseFloat(creditsStr, 64)
					if errC != nil {
						credits = 0
					}
					var gpaPtr *float64
					if g, errG := strconv.ParseFloat(gpaStr, 64); errG == nil {
						gpaPtr = &g
					}
					numScore := scoreToNumber(scoreStr)
					passed := isPassed(scoreStr, numScore, gpaPtr)

					items = append(items, ranking.GradeItem{
						GradeID:      gradeID,
						Semester:     sem,
						CourseCode:   code,
						CourseSeq:    seq,
						CourseName:   name,
						Category:     category,
						Credits:      credits,
						Score:        scoreStr,
						NumericScore: numScore,
						GPA:          gpaPtr,
						Passed:       passed,
					})
				})
			}
		})
	}

	return FinalizeGradesData(items, semTrend, offCourses, offCredits, offGPA, []ranking.CETScore{})
}

// FinalizeGradesData computes summary averages and semester_trend from items and official summary.
func FinalizeGradesData(
	items []ranking.GradeItem,
	semTrend []SemesterTrendItem,
	offCourses *int,
	offCredits *float64,
	offGPA *float64,
	cetScores []ranking.CETScore,
) GradesData {
	if items == nil {
		items = []ranking.GradeItem{}
	}
	if cetScores == nil {
		cetScores = []ranking.CETScore{}
	}

	var wScoreNum, wScoreDen, wGPANum, wGPADen, earnedCredits, numSum float64
	numCount, passedCourses := 0, 0
	type semAgg struct {
		count   int
		credits float64
		sNum    float64
		sDen    float64
		gNum    float64
		gDen    float64
	}
	bySem := make(map[string]*semAgg)

	for _, it := range items {
		if it.Passed {
			passedCourses++
			earnedCredits += it.Credits
		}
		if it.NumericScore != nil {
			numSum += *it.NumericScore
			numCount++
			if it.Credits > 0 {
				wScoreNum += (*it.NumericScore) * it.Credits
				wScoreDen += it.Credits
			}
		}
		if it.GPA != nil && it.Credits > 0 {
			wGPANum += (*it.GPA) * it.Credits
			wGPADen += it.Credits
		}
		if it.Semester != "" {
			b, ok := bySem[it.Semester]
			if !ok {
				b = &semAgg{}
				bySem[it.Semester] = b
			}
			b.count++
			if it.Passed {
				b.credits += it.Credits
			}
			if it.NumericScore != nil && it.Credits > 0 {
				b.sNum += (*it.NumericScore) * it.Credits
				b.sDen += it.Credits
			}
			if it.GPA != nil && it.Credits > 0 {
				b.gNum += (*it.GPA) * it.Credits
				b.gDen += it.Credits
			}
		}
	}

	trendMap := make(map[string]SemesterTrendItem, len(semTrend)+len(bySem))
	for _, st := range semTrend {
		trendMap[st.Semester] = st
	}
	for s, b := range bySem {
		var avgSc, calcG *float64
		if b.sDen > 0 {
			v := ranking.RoundTo(b.sNum/b.sDen, 2)
			avgSc = &v
		}
		if b.gDen > 0 {
			v := ranking.RoundTo(b.gNum/b.gDen, 2)
			calcG = &v
		}
		if existing, ok := trendMap[s]; ok {
			existing.AvgScore = avgSc
			trendMap[s] = existing
		} else {
			trendMap[s] = SemesterTrendItem{
				Semester: s,
				Courses:  b.count,
				Credits:  ranking.RoundTo(b.credits, 2),
				GPA:      calcG,
				AvgScore: avgSc,
			}
		}
	}

	finalTrend := make([]SemesterTrendItem, 0, len(trendMap))
	for _, st := range trendMap {
		finalTrend = append(finalTrend, st)
	}
	sort.Slice(finalTrend, func(i, j int) bool {
		return finalTrend[i].Semester < finalTrend[j].Semester
	})

	sort.SliceStable(items, func(i, j int) bool {
		if items[i].Semester != items[j].Semester {
			return items[i].Semester > items[j].Semester
		}
		return items[i].CourseCode > items[j].CourseCode
	})

	totalCourses := len(items)
	if offCourses != nil && *offCourses > 0 {
		totalCourses = *offCourses
	}
	totalCredits := ranking.RoundTo(earnedCredits, 2)
	if offCredits != nil && *offCredits > 0 {
		totalCredits = *offCredits
	}
	var weightedGPA, calcGPA, weightedAvg, arithAvg *float64
	if wGPADen > 0 {
		cg := ranking.RoundTo(wGPANum/wGPADen, 3)
		calcGPA = &cg
		wg := ranking.RoundTo(wGPANum/wGPADen, 2)
		weightedGPA = &wg
	}
	if offGPA != nil && *offGPA > 0 {
		og := *offGPA
		weightedGPA = &og
	}
	if wScoreDen > 0 {
		wa := ranking.RoundTo(wScoreNum/wScoreDen, 2)
		weightedAvg = &wa
	}
	if numCount > 0 {
		aa := ranking.RoundTo(numSum/float64(numCount), 2)
		arithAvg = &aa
	}

	return GradesData{
		Summary: GradeSummary{
			TotalCourses:  totalCourses,
			PassedCourses: passedCourses,
			TotalCredits:  totalCredits,
			WeightedGPA:   weightedGPA,
			CalculatedGPA: calcGPA,
			WeightedAvg:   weightedAvg,
			ArithmeticAvg: arithAvg,
		},
		SemesterTrend: finalTrend,
		CETScores:     cetScores,
		Items:         items,
	}
}

func scoreToNumber(s string) *float64 {
	s = strings.TrimSpace(s)
	if s == "" {
		return nil
	}
	if v, err := strconv.ParseFloat(s, 64); err == nil {
		return &v
	}
	mapping := map[string]float64{
		"优秀": 95.0, "优": 95.0,
		"良好": 85.0, "良": 85.0,
		"中等": 75.0, "中": 75.0,
		"及格": 65.0,
		"合格": 80.0, "通过": 80.0,
		"不及格": 50.0, "不合格": 50.0,
	}
	if v, ok := mapping[s]; ok {
		return &v
	}
	return nil
}

func isPassed(scoreStr string, num *float64, gpa *float64) bool {
	if gpa != nil && *gpa > 0 {
		return true
	}
	if num != nil {
		return *num >= 60.0
	}
	switch strings.TrimSpace(scoreStr) {
	case "优秀", "优", "良好", "良", "中等", "中", "及格", "合格", "通过", "免修", "P":
		return true
	}
	return false
}

func firstNonEmpty(vals ...string) string {
	for _, v := range vals {
		if v != "" {
			return v
		}
	}
	return ""
}

func sliceGet(s []string, idx int) string {
	if idx >= 0 && idx < len(s) {
		return s[idx]
	}
	return ""
}
