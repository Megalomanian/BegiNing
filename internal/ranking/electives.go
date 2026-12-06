package ranking

import (
	"bytes"
	_ "embed"
	"encoding/csv"
	"encoding/json"
	"io"
	"math"
	"regexp"
	"strconv"
	"strings"
	"sync"
)

//go:embed electives_2025_2026.csv
var electives2025CSV []byte

// ElectiveCatalogItem represents one course offering from the 2025-2026 NXU general elective catalog.
type ElectiveCatalogItem struct {
	CourseSeq   string `json:"course_seq"`
	BaseCode    string `json:"base_code"`
	CourseName  string `json:"course_name"`
	Category    string `json:"category"` // "natural" | "humanities" | "arts"
	Teacher     string `json:"teacher"`
	Schedule    string `json:"schedule"`
	Capacity    int    `json:"capacity"`
	Weeks       int    `json:"weeks"`
	Requirement string `json:"requirement,omitempty"`
}

// TimetableCourseBrief carries minimal current-semester timetable fields to spot in-progress general electives.
type TimetableCourseBrief struct {
	CourseName string `json:"course_name"`
	CourseCode string `json:"course_code"`
	Teacher    string `json:"teacher"`
	WeeksText  string `json:"weeks_text"`
}

// ElectiveCourseRecord represents one general elective record in the audit summary.
type ElectiveCourseRecord struct {
	CourseCode string  `json:"course_code"`
	BaseCode   string  `json:"base_code"`
	CourseSeq  string  `json:"course_seq"`
	CourseName string  `json:"course_name"`
	Semester   string  `json:"semester"`
	Credits    float64 `json:"credits"`
	Score      string  `json:"score"`
	Passed     bool    `json:"passed"`
	Module     string  `json:"module"` // "natural" | "humanities" | "arts" | "other"
	CodeDigit  string  `json:"code_digit"`
}

// ElectiveAudit summarizes NXU general education elective module compliance without any invented total-credit cap.
type ElectiveAudit struct {
	DetectedTrack       string                 `json:"detected_track"` // "stem" | "humanities_arts"
	EarnedTotalCredits  float64                `json:"earned_total_credits"`
	NaturalCredits      float64                `json:"natural_credits"`
	HumanitiesCredits   float64                `json:"humanities_credits"`
	ArtsCredits         float64                `json:"arts_credits"`
	OtherCredits        float64                `json:"other_credits"`
	NaturalShortfall    float64                `json:"natural_shortfall"`
	HumanitiesShortfall float64                `json:"humanities_shortfall"`
	ArtsShortfall       float64                `json:"arts_shortfall"`
	MandatoryMet        bool                   `json:"mandatory_met"`
	EarnedCourses       []ElectiveCourseRecord `json:"earned_courses"`
	FailedCourses       []ElectiveCourseRecord `json:"failed_courses"`
	DuplicateCourses    []ElectiveCourseRecord `json:"duplicate_courses"`
	InProgressCourses   []ElectiveCourseRecord `json:"in_progress_courses"`
}

var (
	reParenCode       = regexp.MustCompile(`\(([^()]+)\)`)
	reGeneralCode88   = regexp.MustCompile(`^88[123]\d{4}(\d{3})?$`)
	reGeneralCode8810 = regexp.MustCompile(`^88[123]\d{7}$`)

	catalogOnce     sync.Once
	catalogItems    []ElectiveCatalogItem
	catalogByName   map[string]string
	catalogJSONRaw  json.RawMessage
)

func loadCatalog2025() {
	catalogOnce.Do(func() {
		raw := bytes.TrimPrefix(electives2025CSV, []byte{0xEF, 0xBB, 0xBF})
		r := csv.NewReader(bytes.NewReader(raw))
		r.FieldsPerRecord = -1

		items := make([]ElectiveCatalogItem, 0, 128)
		byName := make(map[string]string, 128)

		rowIdx := 0
		for {
			rec, err := r.Read()
			if err == io.EOF {
				break
			}
			if err != nil {
				continue
			}
			rowIdx++
			if rowIdx == 1 {
				// Skip CSV header
				continue
			}
			if len(rec) < 6 {
				continue
			}
			seq := strings.TrimSpace(rec[0])
			name := strings.TrimSpace(rec[1])
			if seq == "" || name == "" {
				continue
			}
			teacher := strings.TrimSpace(rec[2])
			schedule := normalizeSchedule(rec[3])
			capF, _ := strconv.ParseFloat(strings.TrimSpace(rec[4]), 64)
			wksF, _ := strconv.ParseFloat(strings.TrimSpace(rec[5]), 64)
			req := ""
			if len(rec) > 6 {
				req = strings.TrimSpace(rec[6])
			}

			_, base := NormalizeElectiveCode(seq, "")
			cat, _ := classifyByDigit(seq)
			if cat == "other" {
				cat = "natural"
			}

			items = append(items, ElectiveCatalogItem{
				CourseSeq:   seq,
				BaseCode:    base,
				CourseName:  name,
				Category:    cat,
				Teacher:     teacher,
				Schedule:    schedule,
				Capacity:    int(math.Round(capF)),
				Weeks:       int(math.Round(wksF)),
				Requirement: req,
			})
			if _, ok := byName[name]; !ok {
				byName[name] = cat
			}
		}

		catalogItems = items
		catalogByName = byName
		b, err := json.Marshal(items)
		if err != nil {
			catalogJSONRaw = json.RawMessage("[]")
		} else {
			catalogJSONRaw = json.RawMessage(b)
		}
	})
}

func normalizeSchedule(s string) string {
	lines := strings.Split(strings.ReplaceAll(s, "\r\n", "\n"), "\n")
	cleaned := make([]string, 0, len(lines))
	for _, ln := range lines {
		ln = strings.TrimSpace(reSpaces.ReplaceAllString(ln, " "))
		if ln != "" {
			cleaned = append(cleaned, ln)
		}
	}
	return strings.Join(cleaned, " / ")
}

// GetElectiveCatalog2025 returns a copy of the 101 embedded 2025-2026 general elective offerings.
func GetElectiveCatalog2025() []ElectiveCatalogItem {
	loadCatalog2025()
	out := make([]ElectiveCatalogItem, len(catalogItems))
	copy(out, catalogItems)
	return out
}

// GetElectiveCatalog2025JSON returns the pre-marshaled JSON array of the 2025-2026 elective catalog.
func GetElectiveCatalog2025JSON() json.RawMessage {
	loadCatalog2025()
	return catalogJSONRaw
}

func extractCleanToken(raw string) string {
	s := strings.TrimSpace(raw)
	if s == "" {
		return ""
	}
	if m := reParenCode.FindStringSubmatch(s); len(m) > 1 {
		inner := strings.TrimSpace(m[1])
		if inner != "" {
			return inner
		}
	}
	return s
}

// NormalizeElectiveCode extracts a clean code and base course code (7 digits for 10-digit 88[123]xxxxxxx offerings).
func NormalizeElectiveCode(courseCode, courseSeq string) (cleanCode, baseCode string) {
	c1 := extractCleanToken(courseCode)
	c2 := extractCleanToken(courseSeq)

	cleanCode = c1
	if cleanCode == "" {
		cleanCode = c2
	}
	if reGeneralCode8810.MatchString(cleanCode) {
		baseCode = cleanCode[:7]
	} else {
		baseCode = cleanCode
	}
	return cleanCode, baseCode
}

func classifyByDigit(code string) (module, digit string) {
	if len(code) < 3 {
		return "other", ""
	}
	switch code[2] {
	case '1':
		return "natural", "1"
	case '2':
		return "humanities", "2"
	case '3':
		return "arts", "3"
	default:
		return "other", ""
	}
}

// ClassifyElectiveModule classifies a general elective using the 3rd character of its code (1/2/3), falling back to catalog name.
func ClassifyElectiveModule(courseCode, courseSeq, courseName string) (module, digit string) {
	loadCatalog2025()

	c1 := extractCleanToken(courseCode)
	c2 := extractCleanToken(courseSeq)

	if mod, dig := classifyByDigit(c1); mod != "other" {
		return mod, dig
	}
	if mod, dig := classifyByDigit(c2); mod != "other" {
		return mod, dig
	}

	if cat, ok := catalogByName[strings.TrimSpace(courseName)]; ok {
		switch cat {
		case "natural":
			return "natural", "1"
		case "humanities":
			return "humanities", "2"
		case "arts":
			return "arts", "3"
		}
	}
	return "other", ""
}

// IsGeneralElectiveItem reports whether a grade or timetable entry belongs to general education electives.
func IsGeneralElectiveItem(category, courseCode, courseSeq string) bool {
	if IsExcludedGeneralElective(category) {
		return true
	}
	c1 := extractCleanToken(courseCode)
	c2 := extractCleanToken(courseSeq)
	return reGeneralCode88.MatchString(c1) || reGeneralCode88.MatchString(c2)
}

var (
	humanitiesArtsKeywords = []string{
		"文学院", "人文", "新闻", "传播", "外国语", "外语", "英语", "日语", "俄语", "阿拉伯",
		"法学", "政法", "经济", "管理", "商学", "会计", "金融", "工商", "公共管理", "行政管理",
		"旅游", "历史", "民族学", "哲学", "马克思主义", "思想政治", "教育", "心理", "体育",
		"音乐", "美术", "艺术", "设计", "舞蹈", "书法", "社会学", "汉语言", "汉语国际", "广告",
		"出版", "播音", "编导", "表演",
	}
	stemOverrideMajorKeywords = []string{
		"信息管理与信息系统", "工程管理", "计算机", "软件工程", "物联网", "电子", "通信",
		"自动化", "机械", "土木", "水利", "化学", "化工", "材料", "物理", "数学", "统计",
		"生物", "农学", "园艺", "草业", "葡萄酒", "食品", "动物", "林学", "地理", "环境",
		"建筑", "电气", "能源", "人工智能", "数据科学",
	}
)

// DetectDisciplineTrack infers "stem" (理工农) vs "humanities_arts" (人文社科/艺术) from profile major and college.
func DetectDisciplineTrack(college, major string) string {
	maj := strings.TrimSpace(major)
	col := strings.TrimSpace(college)

	for _, kw := range stemOverrideMajorKeywords {
		if maj != "" && strings.Contains(maj, kw) {
			return "stem"
		}
	}
	for _, kw := range humanitiesArtsKeywords {
		if strings.Contains(maj, kw) || strings.Contains(col, kw) {
			return "humanities_arts"
		}
	}
	return "stem"
}

// ComputeElectiveAudit audits general education electives strictly against NXU's module rules.
func ComputeElectiveAudit(prof ProfileInput, grades GradesInput, currentCourses []TimetableCourseBrief) ElectiveAudit {
	track := DetectDisciplineTrack(prof.College, prof.Major)

	earnedMap := make(map[string]ElectiveCourseRecord)
	earnedNumeric := make(map[string]float64)
	earnedOrder := make([]string, 0)

	failed := make([]ElectiveCourseRecord, 0)
	duplicates := make([]ElectiveCourseRecord, 0)
	inProgress := make([]ElectiveCourseRecord, 0)
	inProgressKeys := make(map[string]struct{})

	for _, it := range grades.Items {
		if !IsGeneralElectiveItem(it.Category, it.CourseCode, it.CourseSeq) {
			continue
		}
		cleanCode, baseCode := NormalizeElectiveCode(it.CourseCode, it.CourseSeq)
		mod, dig := ClassifyElectiveModule(it.CourseCode, it.CourseSeq, it.CourseName)

		rec := ElectiveCourseRecord{
			CourseCode: cleanCode,
			BaseCode:   baseCode,
			CourseSeq:  strings.TrimSpace(it.CourseSeq),
			CourseName: strings.TrimSpace(it.CourseName),
			Semester:   strings.TrimSpace(it.Semester),
			Credits:    RoundTo(it.Credits, 2),
			Score:      strings.TrimSpace(it.Score),
			Passed:     it.Passed,
			Module:     mod,
			CodeDigit:  dig,
		}

		if rec.Score == "" && it.NumericScore == nil {
			key := dedupElectiveKey(rec)
			inProgress = append(inProgress, rec)
			if key != "" {
				inProgressKeys[key] = struct{}{}
			}
			continue
		}

		if !it.Passed {
			failed = append(failed, rec)
			continue
		}

		if it.Credits <= 0 {
			continue
		}

		key := dedupElectiveKey(rec)
		numVal := 0.0
		if it.NumericScore != nil {
			numVal = *it.NumericScore
		}

		if prev, exists := earnedMap[key]; exists {
			if numVal > earnedNumeric[key] {
				duplicates = append(duplicates, prev)
				earnedMap[key] = rec
				earnedNumeric[key] = numVal
			} else {
				duplicates = append(duplicates, rec)
			}
		} else {
			earnedMap[key] = rec
			earnedNumeric[key] = numVal
			earnedOrder = append(earnedOrder, key)
		}
	}

	earned := make([]ElectiveCourseRecord, 0, len(earnedOrder))
	earnedKeys := make(map[string]struct{}, len(earnedOrder))
	var natCr, humCr, artCr, othCr float64

	for _, k := range earnedOrder {
		rec := earnedMap[k]
		earned = append(earned, rec)
		earnedKeys[k] = struct{}{}
		switch rec.Module {
		case "natural":
			natCr += rec.Credits
		case "humanities":
			humCr += rec.Credits
		case "arts":
			artCr += rec.Credits
		default:
			othCr += rec.Credits
		}
	}

	// Detect in-progress general electives from current semester timetable (only 88[123]xxxx codes)
	for _, tc := range currentCourses {
		cleanCode, baseCode := NormalizeElectiveCode(tc.CourseCode, "")
		if !reGeneralCode88.MatchString(cleanCode) {
			continue
		}
		mod, dig := ClassifyElectiveModule(cleanCode, "", tc.CourseName)
		rec := ElectiveCourseRecord{
			CourseCode: cleanCode,
			BaseCode:   baseCode,
			CourseName: strings.TrimSpace(tc.CourseName),
			Semester:   strings.TrimSpace(tc.WeeksText),
			Credits:    2.0,
			Score:      "在修",
			Passed:     false,
			Module:     mod,
			CodeDigit:  dig,
		}
		key := dedupElectiveKey(rec)
		if _, done := earnedKeys[key]; done {
			continue
		}
		if _, prog := inProgressKeys[key]; prog {
			continue
		}
		inProgress = append(inProgress, rec)
		if key != "" {
			inProgressKeys[key] = struct{}{}
		}
	}

	natCr = RoundTo(natCr, 2)
	humCr = RoundTo(humCr, 2)
	artCr = RoundTo(artCr, 2)
	othCr = RoundTo(othCr, 2)
	totalCr := RoundTo(natCr+humCr+artCr+othCr, 2)

	var natShort, humShort, artShort float64
	if track == "humanities_arts" {
		if natCr < 2.0 {
			natShort = RoundTo(2.0-natCr, 2)
		}
	} else {
		if humCr < 2.0 {
			humShort = RoundTo(2.0-humCr, 2)
		}
	}
	if artCr < 2.0 {
		artShort = RoundTo(2.0-artCr, 2)
	}

	mandatoryMet := natShort == 0 && humShort == 0 && artShort == 0

	return ElectiveAudit{
		DetectedTrack:       track,
		EarnedTotalCredits:  totalCr,
		NaturalCredits:      natCr,
		HumanitiesCredits:   humCr,
		ArtsCredits:         artCr,
		OtherCredits:        othCr,
		NaturalShortfall:    natShort,
		HumanitiesShortfall: humShort,
		ArtsShortfall:       artShort,
		MandatoryMet:        mandatoryMet,
		EarnedCourses:       earned,
		FailedCourses:       failed,
		DuplicateCourses:    duplicates,
		InProgressCourses:   inProgress,
	}
}

func dedupElectiveKey(rec ElectiveCourseRecord) string {
	if rec.BaseCode != "" {
		return "code:" + rec.BaseCode
	}
	return "name:" + rec.CourseName
}
