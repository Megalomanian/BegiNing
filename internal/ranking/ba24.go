package ranking

import (
	"math"
	"regexp"
	"strings"
)

const (
	ba24MajorTargetCredits        = 18.0
	ba24PersonalizedTargetCredits = 6.0
	ba24PracticeTargetCredits     = 6.0
)

var reDigits10 = regexp.MustCompile(`^\d{10}$`)

// BA24CourseRecord represents a single course entry audited for 2024 Business Administration students.
type BA24CourseRecord struct {
	CourseCode string  `json:"course_code"`
	BaseCode   string  `json:"base_code"`
	CourseSeq  string  `json:"course_seq"`
	CourseName string  `json:"course_name"`
	Category   string  `json:"category"`
	Semester   string  `json:"semester"`
	Credits    float64 `json:"credits"`
	Score      string  `json:"score"`
	Passed     bool    `json:"passed"`
	Status     string  `json:"status"` // "earned" | "in_progress" | "failed" | "duplicate" | "excluded"
	Note       string  `json:"note,omitempty"`
}

// BA24ModuleSummary summarizes credit progress and missing course estimates for one elective pool.
type BA24ModuleSummary struct {
	TargetCredits           float64            `json:"target_credits"`
	EarnedCredits           float64            `json:"earned_credits"`
	InProgressCredits       float64            `json:"in_progress_credits"`
	ProjectedCredits        float64            `json:"projected_credits"`
	EarnedShortfall         float64            `json:"earned_shortfall"`
	ProjectedShortfall      float64            `json:"projected_shortfall"`
	EarnedMissingCourses    int                `json:"earned_missing_courses"`
	ProjectedMissingCourses int                `json:"projected_missing_courses"`
	EarnedMet               bool               `json:"earned_met"`
	ProjectedMet            bool               `json:"projected_met"`
	OddCreditTrap           bool               `json:"odd_credit_trap"`
	EarnedCourses           []BA24CourseRecord `json:"earned_courses"`
	InProgressCourses       []BA24CourseRecord `json:"in_progress_courses"`
	FailedCourses           []BA24CourseRecord `json:"failed_courses"`
	DuplicateCourses        []BA24CourseRecord `json:"duplicate_courses"`
}

// BA24PracticeItem tracks mandatory non-course practice credits (第二课堂 + 创新分).
type BA24PracticeItem struct {
	Key        string  `json:"key"`
	Name       string  `json:"name"`
	Credits    float64 `json:"credits"`
	Recognized bool    `json:"recognized"`
	Score      string  `json:"score,omitempty"`
	Semester   string  `json:"semester,omitempty"`
}

// BA24KnownOffering describes a known 2024 Business Administration elective offering and the student's live status.
type BA24KnownOffering struct {
	Module     string  `json:"module"` // "major_elective" | "personalized"
	BaseCode   string  `json:"base_code"`
	CourseName string  `json:"course_name"`
	Credits    float64 `json:"credits"`
	TermHint   string  `json:"term_hint"`
	Status     string  `json:"status"` // "earned" | "in_progress" | "unselected"
}

// BA24ElectiveAudit holds the full 2024 Business Administration graduation elective audit.
type BA24ElectiveAudit struct {
	Eligible          bool                `json:"eligible"`
	CohortLabel       string              `json:"cohort_label"`
	MajorElective     BA24ModuleSummary   `json:"major_elective"`
	Personalized      BA24ModuleSummary   `json:"personalized"`
	PracticeTarget    float64             `json:"practice_target"`
	PracticeEarned    float64             `json:"practice_earned"`
	PracticeItems     []BA24PracticeItem  `json:"practice_items"`
	ExcludedItems     []BA24CourseRecord  `json:"excluded_items"`
	KnownOfferings    []BA24KnownOffering `json:"known_offerings"`
	HasInProgressSync bool                `json:"has_in_progress_sync"`
}

type ba24OfferingSpec struct {
	Module     string
	BaseCode   string
	CourseName string
	Aliases    []string
	Credits    float64
	TermHint   string
}

var ba24KnownOfferingSpecs = []ba24OfferingSpec{
	// 专业教育选修（18 学分池，目前已开 9 门共 20 学分）
	{Module: "major_elective", BaseCode: "0210004", CourseName: "经济法", Credits: 2.0, TermHint: "第3学期及以前"},
	{Module: "major_elective", BaseCode: "", CourseName: "运筹学", Credits: 3.0, TermHint: "第4学期"},
	{Module: "major_elective", BaseCode: "0210398", CourseName: "Python语言程序设计", Aliases: []string{"Python", "py"}, Credits: 3.0, TermHint: "第4学期"},
	{Module: "major_elective", BaseCode: "0210246", CourseName: "管理信息系统", Credits: 2.0, TermHint: "第4学期"},
	{Module: "major_elective", BaseCode: "0210053", CourseName: "管理沟通", Credits: 2.0, TermHint: "第5学期"},
	{Module: "major_elective", BaseCode: "0210077", CourseName: "质量管理", Credits: 2.0, TermHint: "第5学期"},
	{Module: "major_elective", BaseCode: "0210416", CourseName: "数字营销", Credits: 2.0, TermHint: "第5学期"},
	{Module: "major_elective", BaseCode: "0210061", CourseName: "商务谈判", Credits: 2.0, TermHint: "第5学期"},
	{Module: "major_elective", BaseCode: "0210345", CourseName: "采购管理", Credits: 2.0, TermHint: "第5学期"},
	// 个性化培养选修课（6 学分课程池，目前已开 5 门共 10 学分）
	{Module: "personalized", BaseCode: "", CourseName: "逻辑学", Credits: 2.0, TermHint: "早期学期"},
	{Module: "personalized", BaseCode: "0210344", CourseName: "选听讲座", Credits: 2.0, TermHint: "第3–7学期"},
	{Module: "personalized", BaseCode: "0220033", CourseName: "营销模拟实战", Credits: 2.0, TermHint: "第4学期"},
	{Module: "personalized", BaseCode: "0210419", CourseName: "机器学习", Credits: 2.0, TermHint: "第5学期"},
	{Module: "personalized", BaseCode: "", CourseName: "营销策划", Credits: 2.0, TermHint: "第5学期"},
}

// IsBA24Student reports whether the profile belongs to the 2024 Business Administration cohort.
func IsBA24Student(prof ProfileInput) bool {
	_, normYear, normMajor, _ := NormalizeCohort(prof.GradeYear, prof.Major, prof.Direction)
	if normYear == "2024" && normMajor == "工商管理" {
		return true
	}
	if (normYear == "" || normYear == "2024") && (normMajor == "" || normMajor == "工商管理") {
		cls := reSpaces.ReplaceAllString(strings.TrimSpace(prof.AdminClass), "")
		if strings.Contains(cls, "工商管理") && (strings.HasPrefix(cls, "24") || strings.Contains(cls, "2024")) {
			return true
		}
	}
	return false
}

// NormalizeBA24CourseCode extracts a clean course code and 7-digit base course code when given a 10-digit offering sequence.
func NormalizeBA24CourseCode(courseCode, courseSeq string) (cleanCode, baseCode string) {
	c1 := extractCleanToken(courseCode)
	c2 := extractCleanToken(courseSeq)

	cleanCode = c1
	if cleanCode == "" {
		cleanCode = c2
	}
	if reDigits10.MatchString(cleanCode) {
		baseCode = cleanCode[:7]
	} else {
		baseCode = cleanCode
	}
	return cleanCode, baseCode
}

func matchKnownBA24Spec(baseCode, courseName string) (ba24OfferingSpec, bool) {
	bc := strings.TrimSpace(baseCode)
	cn := strings.TrimSpace(courseName)
	for _, spec := range ba24KnownOfferingSpecs {
		if spec.BaseCode != "" && bc != "" && spec.BaseCode == bc {
			return spec, true
		}
		if cn != "" {
			if strings.EqualFold(spec.CourseName, cn) {
				return spec, true
			}
			for _, al := range spec.Aliases {
				if strings.EqualFold(al, cn) {
					return spec, true
				}
			}
		}
	}
	return ba24OfferingSpec{}, false
}

type ba24ModuleAcc struct {
	earnedMap      map[string]BA24CourseRecord
	earnedNumeric  map[string]float64
	earnedOrder    []string
	inProgress     []BA24CourseRecord
	inProgressKeys map[string]struct{}
	failed         []BA24CourseRecord
	duplicates     []BA24CourseRecord
}

func newBA24ModuleAcc() *ba24ModuleAcc {
	return &ba24ModuleAcc{
		earnedMap:      make(map[string]BA24CourseRecord),
		earnedNumeric:  make(map[string]float64),
		earnedOrder:    make([]string, 0),
		inProgress:     make([]BA24CourseRecord, 0),
		inProgressKeys: make(map[string]struct{}),
		failed:         make([]BA24CourseRecord, 0),
		duplicates:     make([]BA24CourseRecord, 0),
	}
}

func ba24DedupKey(baseCode, courseName string) string {
	if bc := strings.TrimSpace(baseCode); bc != "" {
		return "code:" + bc
	}
	return "name:" + strings.TrimSpace(courseName)
}

func (a *ba24ModuleAcc) addGradeRecord(rec BA24CourseRecord, numericScore *float64) {
	key := ba24DedupKey(rec.BaseCode, rec.CourseName)
	if rec.Score == "" && numericScore == nil {
		if _, done := a.earnedMap[key]; done {
			return
		}
		if _, prog := a.inProgressKeys[key]; prog {
			return
		}
		if rec.Credits <= 0 {
			if spec, ok := matchKnownBA24Spec(rec.BaseCode, rec.CourseName); ok {
				rec.Credits = spec.Credits
			} else {
				rec.Credits = 2.0
			}
		}
		rec.Status = "in_progress"
		a.inProgress = append(a.inProgress, rec)
		if key != "" {
			a.inProgressKeys[key] = struct{}{}
		}
		return
	}

	if !rec.Passed {
		rec.Status = "failed"
		a.failed = append(a.failed, rec)
		return
	}

	if rec.Credits <= 0 {
		return
	}

	numVal := 0.0
	if numericScore != nil {
		numVal = *numericScore
	}

	if prev, exists := a.earnedMap[key]; exists {
		if numVal > a.earnedNumeric[key] {
			prev.Status = "duplicate"
			a.duplicates = append(a.duplicates, prev)
			rec.Status = "earned"
			a.earnedMap[key] = rec
			a.earnedNumeric[key] = numVal
		} else {
			rec.Status = "duplicate"
			a.duplicates = append(a.duplicates, rec)
		}
		return
	}

	rec.Status = "earned"
	a.earnedMap[key] = rec
	a.earnedNumeric[key] = numVal
	a.earnedOrder = append(a.earnedOrder, key)
}

func (a *ba24ModuleAcc) finalize(targetCredits float64) BA24ModuleSummary {
	earned := make([]BA24CourseRecord, 0, len(a.earnedOrder))
	earnedKeys := make(map[string]struct{}, len(a.earnedOrder))
	var earnedCr float64
	for _, k := range a.earnedOrder {
		rec := a.earnedMap[k]
		earned = append(earned, rec)
		earnedKeys[k] = struct{}{}
		earnedCr += rec.Credits
	}

	inProgress := make([]BA24CourseRecord, 0, len(a.inProgress))
	var inProgCr float64
	for _, rec := range a.inProgress {
		key := ba24DedupKey(rec.BaseCode, rec.CourseName)
		if _, done := earnedKeys[key]; done {
			continue
		}
		inProgress = append(inProgress, rec)
		inProgCr += rec.Credits
	}

	failed := make([]BA24CourseRecord, 0, len(a.failed))
	for _, rec := range a.failed {
		key := ba24DedupKey(rec.BaseCode, rec.CourseName)
		if _, done := earnedKeys[key]; done {
			continue
		}
		failed = append(failed, rec)
	}

	earnedCr = RoundTo(earnedCr, 2)
	inProgCr = RoundTo(inProgCr, 2)
	projCr := RoundTo(earnedCr+inProgCr, 2)

	earnedShort := RoundTo(math.Max(0, targetCredits-earnedCr), 2)
	projShort := RoundTo(math.Max(0, targetCredits-projCr), 2)

	earnedMiss := 0
	if earnedShort > 0 {
		earnedMiss = int(math.Ceil(earnedShort / 2.0))
	}
	projMiss := 0
	if projShort > 0 {
		projMiss = int(math.Ceil(projShort / 2.0))
	}

	return BA24ModuleSummary{
		TargetCredits:           targetCredits,
		EarnedCredits:           earnedCr,
		InProgressCredits:       inProgCr,
		ProjectedCredits:        projCr,
		EarnedShortfall:         earnedShort,
		ProjectedShortfall:      projShort,
		EarnedMissingCourses:    earnedMiss,
		ProjectedMissingCourses: projMiss,
		EarnedMet:               earnedShort == 0,
		ProjectedMet:            projShort == 0,
		OddCreditTrap:           projShort > 0 && projShort <= 1.0,
		EarnedCourses:           earned,
		InProgressCourses:       inProgress,
		FailedCourses:           failed,
		DuplicateCourses:        a.duplicates,
	}
}

// ComputeBA24ElectiveAudit audits 2024 Business Administration major electives & personalized cultivation credits.
// Returns nil for any student outside the 2024 Business Administration cohort.
func ComputeBA24ElectiveAudit(prof ProfileInput, grades GradesInput, currentCourses []TimetableCourseBrief) *BA24ElectiveAudit {
	if !IsBA24Student(prof) {
		return nil
	}

	majorAcc := newBA24ModuleAcc()
	persAcc := newBA24ModuleAcc()
	excluded := make([]BA24CourseRecord, 0)
	excludedKeys := make(map[string]struct{})

	practiceItems := []BA24PracticeItem{
		{Key: "second_classroom", Name: "第二课堂", Credits: 3.0, Recognized: false},
		{Key: "innovation", Name: "创新分（创新创业实践）", Credits: 3.0, Recognized: false},
	}

	hasUngraded := false

	for _, it := range grades.Items {
		cleanCode, baseCode := NormalizeBA24CourseCode(it.CourseCode, it.CourseSeq)
		cat := strings.TrimSpace(it.Category)
		name := strings.TrimSpace(it.CourseName)
		scoreStr := strings.TrimSpace(it.Score)

		if scoreStr == "" && it.NumericScore == nil {
			hasUngraded = true
		}

		// Check mandatory practice items (第二课堂 / 创新分) without touching 通识教育必修课 5110003 创新创业导论
		if strings.Contains(name, "第二课堂") {
			if it.Passed {
				practiceItems[0].Recognized = true
				practiceItems[0].Score = scoreStr
				practiceItems[0].Semester = strings.TrimSpace(it.Semester)
				if it.Credits > 0 {
					practiceItems[0].Credits = RoundTo(it.Credits, 2)
				}
			}
			continue
		}
		if strings.Contains(name, "创新") && name != "创新创业导论" && cleanCode != "5110003" && baseCode != "5110003" {
			if strings.Contains(cat, "个性") || strings.Contains(cat, "实践") || strings.Contains(cat, "创新") || strings.Contains(cat, "选修") {
				if it.Passed {
					practiceItems[1].Recognized = true
					practiceItems[1].Score = scoreStr
					practiceItems[1].Semester = strings.TrimSpace(it.Semester)
					if it.Credits > 0 {
						practiceItems[1].Credits = RoundTo(it.Credits, 2)
					}
				}
				continue
			}
		}

		// Exclude 95* public skill recognition (e.g., 9510002 普通话训练) from 18-credit college major electives
		if cat == "专业选修课" && (strings.HasPrefix(cleanCode, "95") || strings.HasPrefix(baseCode, "95") || name == "普通话训练") {
			key := ba24DedupKey(baseCode, name)
			if _, seen := excludedKeys[key]; !seen {
				excludedKeys[key] = struct{}{}
				excluded = append(excluded, BA24CourseRecord{
					CourseCode: cleanCode,
					BaseCode:   baseCode,
					CourseSeq:  strings.TrimSpace(it.CourseSeq),
					CourseName: name,
					Category:   cat,
					Semester:   strings.TrimSpace(it.Semester),
					Credits:    RoundTo(it.Credits, 2),
					Score:      scoreStr,
					Passed:     it.Passed,
					Status:     "excluded",
					Note:       "公共技能认定学分，不计入经管院 18 学分专业选修池",
				})
			}
			continue
		}

		rec := BA24CourseRecord{
			CourseCode: cleanCode,
			BaseCode:   baseCode,
			CourseSeq:  strings.TrimSpace(it.CourseSeq),
			CourseName: name,
			Category:   cat,
			Semester:   strings.TrimSpace(it.Semester),
			Credits:    RoundTo(it.Credits, 2),
			Score:      scoreStr,
			Passed:     it.Passed,
		}

		switch cat {
		case "专业选修课":
			majorAcc.addGradeRecord(rec, it.NumericScore)
		case "个性化培养选修课":
			persAcc.addGradeRecord(rec, it.NumericScore)
		}
	}

	// Timetable fallback for current-semester known electives if grades snapshot has not listed them as ungraded yet
	for _, tc := range currentCourses {
		cleanCode, baseCode := NormalizeBA24CourseCode(tc.CourseCode, "")
		spec, ok := matchKnownBA24Spec(baseCode, tc.CourseName)
		if !ok {
			continue
		}
		rec := BA24CourseRecord{
			CourseCode: cleanCode,
			BaseCode:   baseCode,
			CourseName: strings.TrimSpace(tc.CourseName),
			Semester:   strings.TrimSpace(tc.WeeksText),
			Credits:    spec.Credits,
			Score:      "",
			Passed:     false,
		}
		if spec.Module == "major_elective" {
			rec.Category = "专业选修课"
			majorAcc.addGradeRecord(rec, nil)
		} else {
			rec.Category = "个性化培养选修课"
			persAcc.addGradeRecord(rec, nil)
		}
	}

	majorSummary := majorAcc.finalize(ba24MajorTargetCredits)
	persSummary := persAcc.finalize(ba24PersonalizedTargetCredits)

	var practiceEarned float64
	for _, pi := range practiceItems {
		if pi.Recognized {
			practiceEarned += pi.Credits
		}
	}
	practiceEarned = RoundTo(practiceEarned, 2)

	knownOfferings := buildBA24KnownOfferings(majorSummary, persSummary)

	return &BA24ElectiveAudit{
		Eligible:          true,
		CohortLabel:       "2024级 · 工商管理",
		MajorElective:     majorSummary,
		Personalized:      persSummary,
		PracticeTarget:    ba24PracticeTargetCredits,
		PracticeEarned:    practiceEarned,
		PracticeItems:     practiceItems,
		ExcludedItems:     excluded,
		KnownOfferings:    knownOfferings,
		HasInProgressSync: hasUngraded || len(currentCourses) > 0,
	}
}

func buildBA24KnownOfferings(majorSum, persSum BA24ModuleSummary) []BA24KnownOffering {
	earnedMatch := func(summary BA24ModuleSummary, spec ba24OfferingSpec) string {
		matchRec := func(r BA24CourseRecord) bool {
			if spec.BaseCode != "" && r.BaseCode == spec.BaseCode {
				return true
			}
			if strings.EqualFold(r.CourseName, spec.CourseName) {
				return true
			}
			for _, al := range spec.Aliases {
				if strings.EqualFold(r.CourseName, al) {
					return true
				}
			}
			return false
		}
		for _, r := range summary.EarnedCourses {
			if matchRec(r) {
				return "earned"
			}
		}
		for _, r := range summary.InProgressCourses {
			if matchRec(r) {
				return "in_progress"
			}
		}
		return "unselected"
	}

	out := make([]BA24KnownOffering, 0, len(ba24KnownOfferingSpecs))
	for _, spec := range ba24KnownOfferingSpecs {
		sum := majorSum
		if spec.Module == "personalized" {
			sum = persSum
		}
		out = append(out, BA24KnownOffering{
			Module:     spec.Module,
			BaseCode:   spec.BaseCode,
			CourseName: spec.CourseName,
			Credits:    spec.Credits,
			TermHint:   spec.TermHint,
			Status:     earnedMatch(sum, spec),
		})
	}
	return out
}
