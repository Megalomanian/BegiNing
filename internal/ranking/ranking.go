package ranking

import (
	"bytes"
	"encoding/csv"
	"io"
	"math"
	"regexp"
	"sort"
	"strconv"
	"strings"
)

var ExcludedElectiveKeywords = []string{
	"通识教育选修",
	"公共选修",
	"公选",
	"通选",
	"任意选修",
	"任选",
}

var (
	reCohortYear = regexp.MustCompile(`(20\d{2})`)
	reSpaces     = regexp.MustCompile(`[\s\p{Z}]+`)
)

// RoundTo rounds val to the specified decimal places cleanly.
func RoundTo(val float64, places int) float64 {
	if math.IsNaN(val) || math.IsInf(val, 0) {
		return 0
	}
	pow := math.Pow10(places)
	return math.Round(val*pow) / pow
}

// NormalizeCohort strictly partitions by (grade_year, major, direction).
func NormalizeCohort(gradeYear, major, direction string) (cohortKey, normYear, normMajor, normDir string) {
	rawYr := strings.TrimSpace(gradeYear)
	if m := reCohortYear.FindStringSubmatch(rawYr); len(m) > 1 {
		normYear = m[1]
	} else {
		normYear = rawYr
	}

	normMajor = reSpaces.ReplaceAllString(strings.TrimSpace(major), "")
	normDir = reSpaces.ReplaceAllString(strings.TrimSpace(direction), "")
	switch normDir {
	case "无", "-", "—", "None", "null", "NULL":
		normDir = ""
	}

	if normYear == "" || normMajor == "" {
		return "", normYear, normMajor, normDir
	}
	return normYear + "|" + normMajor + "|" + normDir, normYear, normMajor, normDir
}

// FormatCohortLabel formats a cohort label in Chinese or English.
func FormatCohortLabel(year, major, direction, lang string) string {
	if year == "" && major == "" {
		return "—"
	}
	if lang == "en" {
		dirEn := ""
		if direction != "" {
			dirEn = " (" + direction + ")"
		}
		return strings.Trim(strings.TrimSpace("Class of "+year+" · "+major+dirEn), " ·")
	}
	dirPart := ""
	if direction != "" {
		dirPart = "（" + direction + "）"
	}
	yrZh := year
	if year != "" && !strings.HasSuffix(year, "级") {
		yrZh = year + "级"
	}
	return strings.Trim(strings.TrimSpace(yrZh+" · "+major+dirPart), " ·")
}

// IsExcludedGeneralElective reports whether a course category is an excluded general elective.
func IsExcludedGeneralElective(category string) bool {
	cat := strings.TrimSpace(category)
	for _, kw := range ExcludedElectiveKeywords {
		if strings.Contains(cat, kw) {
			return true
		}
	}
	return false
}

// GradeItem represents a single course grade record from student snapshots.
type GradeItem struct {
	GradeID      string   `json:"grade_id"`
	Semester     string   `json:"semester"`
	CourseCode   string   `json:"course_code"`
	CourseSeq    string   `json:"course_seq"`
	CourseName   string   `json:"course_name"`
	Category     string   `json:"category"`
	Credits      float64  `json:"credits"`
	Score        string   `json:"score"`
	NumericScore *float64 `json:"numeric_score"`
	GPA          *float64 `json:"gpa"`
	Passed       bool     `json:"passed"`
}

// CETScore represents a CET/external exam score.
type CETScore struct {
	Subject  string `json:"subject"`
	Score    string `json:"score"`
	Level    string `json:"level"`
	Semester string `json:"semester"`
}

// ExcludedElective records a filtered-out general elective course.
type ExcludedElective struct {
	CourseName string  `json:"course_name"`
	Category   string  `json:"category"`
	Credits    float64 `json:"credits"`
	Score      string  `json:"score"`
	Semester   string  `json:"semester"`
}

// Eligibility summarizes personal Baoyan threshold checks.
type Eligibility struct {
	GPA28OK             *bool    `json:"gpa_28_ok"`
	NoFailedCompulsory  bool     `json:"no_failed_compulsory"`
	FailedCompulsoryCnt int      `json:"failed_compulsory_count"`
	CET4Score           *float64 `json:"cet4_score"`
	CET4425OK           *bool    `json:"cet4_425_ok"`
	CET6Score           *float64 `json:"cet6_score"`
}

// BaoyanMetrics holds computed core academic metrics for one student.
type BaoyanMetrics struct {
	CohortKey             string             `json:"cohort_key"`
	CohortYear            string             `json:"cohort_year"`
	College               string             `json:"college"`
	Major                 string             `json:"major"`
	Direction             string             `json:"direction"`
	CoreWeightedAvg       *float64           `json:"core_weighted_avg"`
	BaoyanScore92         *float64           `json:"baoyan_score_92"`
	CoreGPA               *float64           `json:"core_gpa"`
	CoreCredits           float64            `json:"core_credits"`
	CoreCoursesCount      int                `json:"core_courses_count"`
	ExcludedElectiveCount int                `json:"excluded_elective_count"`
	UnreleasedCount       int                `json:"unreleased_count"`
	ExcludedElectives     []ExcludedElective `json:"excluded_electives"`
	Eligibility           Eligibility        `json:"eligibility"`
}

// ProfileInput contains the student profile fields needed for cohort computation.
type ProfileInput struct {
	College    string `json:"college"`
	Major      string `json:"major"`
	Direction  string `json:"direction"`
	GradeYear  string `json:"grade_year"`
	AdminClass string `json:"admin_class"`
}

// GradesInput contains the grade fields needed for Baoyan metric computation.
type GradesInput struct {
	CETScores []CETScore  `json:"cet_scores"`
	Items     []GradeItem `json:"items"`
}

// ExamsInput contains exam CET scores fallback.
type ExamsInput struct {
	CETScores []CETScore `json:"cet_scores"`
}

// ComputeBaoyanMetrics computes core-course credit-weighted average and × 92% score.
func ComputeBaoyanMetrics(prof ProfileInput, grades GradesInput, exams *ExamsInput) BaoyanMetrics {
	ck, normYear, normMajor, normDir := NormalizeCohort(prof.GradeYear, prof.Major, prof.Direction)

	excluded := make([]ExcludedElective, 0)
	unreleasedCount := 0
	bestByCode := make(map[string]GradeItem)
	noCodeItems := make([]GradeItem, 0)

	for _, it := range grades.Items {
		credits := it.Credits
		if it.NumericScore == nil || credits <= 0 {
			unreleasedCount++
			continue
		}
		cat := strings.TrimSpace(it.Category)
		if IsExcludedGeneralElective(cat) {
			scoreStr := it.Score
			if scoreStr == "" {
				scoreStr = strconv.FormatFloat(*it.NumericScore, 'f', -1, 64)
			}
			excluded = append(excluded, ExcludedElective{
				CourseName: it.CourseName,
				Category:   cat,
				Credits:    credits,
				Score:      scoreStr,
				Semester:   it.Semester,
			})
			continue
		}

		code := strings.TrimSpace(it.CourseCode)
		if code == "" {
			noCodeItems = append(noCodeItems, it)
			continue
		}
		prev, exists := bestByCode[code]
		if !exists {
			bestByCode[code] = it
			continue
		}
		prevScore := 0.0
		if prev.NumericScore != nil {
			prevScore = *prev.NumericScore
		}
		prevGPA := 0.0
		if prev.GPA != nil {
			prevGPA = *prev.GPA
		}
		currScore := *it.NumericScore
		currGPA := 0.0
		if it.GPA != nil {
			currGPA = *it.GPA
		}
		if currScore > prevScore || (currScore == prevScore && currGPA >= prevGPA) {
			bestByCode[code] = it
		}
	}

	coreItems := make([]GradeItem, 0, len(bestByCode)+len(noCodeItems))
	for _, it := range bestByCode {
		coreItems = append(coreItems, it)
	}
	coreItems = append(coreItems, noCodeItems...)
	sort.SliceStable(coreItems, func(i, j int) bool {
		if coreItems[i].Semester != coreItems[j].Semester {
			return coreItems[i].Semester > coreItems[j].Semester
		}
		return coreItems[i].CourseCode > coreItems[j].CourseCode
	})

	var scoreNum, scoreDen, gpaNum, gpaDen float64
	failedCompulsory := 0
	for _, c := range coreItems {
		scoreNum += (*c.NumericScore) * c.Credits
		scoreDen += c.Credits
		if c.GPA != nil {
			gpaNum += (*c.GPA) * c.Credits
			gpaDen += c.Credits
		}
		if (strings.Contains(c.Category, "必修") || strings.Contains(c.Category, "基础")) && !c.Passed {
			failedCompulsory++
		}
	}

	var coreWeightedAvg, baoyanScore92, coreGPA *float64
	if scoreDen > 0 {
		v := RoundTo(scoreNum/scoreDen, 4)
		coreWeightedAvg = &v
		b := RoundTo(v*0.92, 4)
		baoyanScore92 = &b
	}
	if gpaDen > 0 {
		g := RoundTo(gpaNum/gpaDen, 4)
		coreGPA = &g
	}

	cetList := grades.CETScores
	if len(cetList) == 0 && exams != nil {
		cetList = exams.CETScores
	}
	var cet4Max, cet6Max *float64
	for _, c := range cetList {
		subj := strings.ToUpper(c.Subject)
		sc, err := strconv.ParseFloat(strings.TrimSpace(c.Score), 64)
		if err != nil {
			continue
		}
		if strings.Contains(subj, "四级") || strings.Contains(subj, "CET4") || strings.Contains(subj, "CET-4") {
			if cet4Max == nil || sc > *cet4Max {
				v := sc
				cet4Max = &v
			}
		} else if strings.Contains(subj, "六级") || strings.Contains(subj, "CET6") || strings.Contains(subj, "CET-6") {
			if cet6Max == nil || sc > *cet6Max {
				v := sc
				cet6Max = &v
			}
		}
	}

	var gpa28OK *bool
	if coreGPA != nil {
		ok := *coreGPA >= 2.8
		gpa28OK = &ok
	}
	var cet4OK *bool
	if cet4Max != nil {
		ok := *cet4Max >= 425.0
		cet4OK = &ok
	}

	return BaoyanMetrics{
		CohortKey:             ck,
		CohortYear:            normYear,
		College:               strings.TrimSpace(prof.College),
		Major:                 normMajor,
		Direction:             normDir,
		CoreWeightedAvg:       coreWeightedAvg,
		BaoyanScore92:         baoyanScore92,
		CoreGPA:               coreGPA,
		CoreCredits:           RoundTo(scoreDen, 2),
		CoreCoursesCount:      len(coreItems),
		ExcludedElectiveCount: len(excluded),
		UnreleasedCount:       unreleasedCount,
		ExcludedElectives:     excluded,
		Eligibility: Eligibility{
			GPA28OK:             gpa28OK,
			NoFailedCompulsory:  failedCompulsory == 0,
			FailedCompulsoryCnt: failedCompulsory,
			CET4Score:           cet4Max,
			CET4425OK:           cet4OK,
			CET6Score:           cet6Max,
		},
	}
}

// BaselineEntry represents one parsed row from CSV/TSV admin baseline import.
type BaselineEntry struct {
	StudentID       string  `json:"student_id"`
	CohortKey       string  `json:"cohort_key"`
	CohortYear      string  `json:"cohort_year"`
	College         string  `json:"college"`
	Major           string  `json:"major"`
	Direction       string  `json:"direction"`
	CoreWeightedAvg float64 `json:"core_weighted_avg"`
	BaoyanScore92   float64 `json:"baoyan_score_92"`
	CoreGPA         float64 `json:"core_gpa"`
	CoreCredits     float64 `json:"core_credits"`
}

// ParseBaselineCSVText parses CSV or TSV (Excel copy-paste) baseline rows for admin import.
func ParseBaselineCSVText(rawText, defaultYear, defaultMajor, defaultDirection, defaultCollege string) []BaselineEntry {
	txt := strings.TrimSpace(rawText)
	txt = strings.TrimPrefix(txt, "\ufeff")
	if txt == "" {
		return []BaselineEntry{}
	}

	firstLine := txt
	if idx := strings.IndexAny(txt, "\r\n"); idx >= 0 {
		firstLine = txt[:idx]
	}
	delim := ','
	if strings.Contains(firstLine, "\t") {
		delim = '\t'
	}

	reader := csv.NewReader(bytes.NewBufferString(txt))
	reader.Comma = delim
	reader.FieldsPerRecord = -1
	reader.LazyQuotes = true

	var rows [][]string
	for {
		rec, err := reader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			continue
		}
		nonEmpty := false
		for _, cell := range rec {
			if strings.TrimSpace(cell) != "" {
				nonEmpty = true
				break
			}
		}
		if nonEmpty {
			rows = append(rows, rec)
		}
	}
	if len(rows) == 0 {
		return []BaselineEntry{}
	}

	headerAliases := map[string][]string{
		"student_id": {"学号", "student_id", "sid", "id"},
		"grade_year": {"年级", "所在年级", "入学年份", "grade_year", "year"},
		"college":    {"学院", "院系", "college"},
		"major":      {"专业", "专业名称", "major"},
		"direction":  {"专业方向", "方向", "direction"},
		"core_weighted_avg": {
			"核心课程加权均分", "核心加权均分", "加权平均分", "加权均分",
			"专业课程平均成绩", "平均成绩", "平均分",
			"core_weighted_avg", "weighted_avg", "avg", "score",
		},
		"core_gpa":     {"核心绩点", "平均学分绩点", "平均绩点", "绩点", "core_gpa", "gpa"},
		"core_credits": {"核心学分", "总学分", "学分", "core_credits", "credits"},
	}

	colMap := make(map[string]int)
	firstNorm := make([]string, len(rows[0]))
	for i, c := range rows[0] {
		firstNorm[i] = strings.ToLower(reSpaces.ReplaceAllString(strings.TrimSpace(c), ""))
	}

	hasHeader := false
	for field, aliases := range headerAliases {
		for idx, cell := range firstNorm {
			matched := false
			for _, a := range aliases {
				if cell == strings.ToLower(a) {
					matched = true
					break
				}
			}
			if matched {
				colMap[field] = idx
				hasHeader = true
				break
			}
		}
	}

	dataRows := rows
	if hasHeader {
		dataRows = rows[1:]
	} else {
		colMap = map[string]int{
			"student_id":        0,
			"core_weighted_avg": 1,
			"core_gpa":          2,
			"grade_year":        3,
			"major":             4,
			"direction":         5,
		}
	}

	parsed := make([]BaselineEntry, 0, len(dataRows))
	for _, r := range dataRows {
		cell := func(f string) string {
			i, ok := colMap[f]
			if !ok || i < 0 || i >= len(r) {
				return ""
			}
			return strings.TrimSpace(r[i])
		}

		sid := cell("student_id")
		avgS := cell("core_weighted_avg")
		if sid == "" || avgS == "" {
			continue
		}
		avgVal, err := strconv.ParseFloat(avgS, 64)
		if err != nil {
			continue
		}

		gpaVal := 0.0
		if gpaS := cell("core_gpa"); gpaS != "" {
			if v, perr := strconv.ParseFloat(gpaS, 64); perr == nil {
				gpaVal = v
			}
		}
		credVal := 0.0
		if credS := cell("core_credits"); credS != "" {
			if v, perr := strconv.ParseFloat(credS, 64); perr == nil {
				credVal = v
			}
		}

		yr := cell("grade_year")
		if yr == "" {
			yr = defaultYear
		}
		maj := cell("major")
		if maj == "" {
			maj = defaultMajor
		}
		direc := defaultDirection
		if _, hasDirCol := colMap["direction"]; hasDirCol {
			direc = cell("direction")
		}
		col := cell("college")
		if col == "" {
			col = defaultCollege
		}

		ck, nYr, nMaj, nDir := NormalizeCohort(yr, maj, direc)
		if ck == "" {
			continue
		}

		parsed = append(parsed, BaselineEntry{
			StudentID:       sid,
			CohortKey:       ck,
			CohortYear:      nYr,
			College:         col,
			Major:           nMaj,
			Direction:       nDir,
			CoreWeightedAvg: RoundTo(avgVal, 4),
			BaoyanScore92:   RoundTo(avgVal*0.92, 4),
			CoreGPA:         RoundTo(gpaVal, 4),
			CoreCredits:     RoundTo(credVal, 2),
		})
	}
	return parsed
}
