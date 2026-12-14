package ranking

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"math"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
)

const (
	// NXU school-level verified thresholds:
	// - 《宁夏大学本科生学籍管理规定》（宁大校发〔2025〕20号）第四十条：一学年未取得 1/3（含）→ 学业预警
	// - 《宁夏大学本科生学籍管理规定》（宁大校发〔2025〕20号）第四十一条：一学年所获未达 1/2（含）→ 降级试读
	// - 《宁夏大学本科生学籍管理规定》（宁大校发〔2025〕20号）第十四条：每次申请重修课程不得超过 4 门
	// - 《宁夏大学学士学位授予办法》（宁大学位发〔2022〕8号）第三条：GPA ≥ 2.0 或 非外语专业 CET-4 ≥ 425
	nxuDegreeGPAThreshold   = 2.0
	nxuCET4Threshold        = 425.0
	nxuMaxRetakePerSemester = 4
	nxuRatioEps             = 1e-9
)

var (
	reWarningSchoolYear = regexp.MustCompile(`^(\d{4}-\d{4})`)

	foreignLanguageMajorKeywords = []string{
		"英语", "日语", "俄语", "阿拉伯语", "法语", "德语", "西班牙语", "朝鲜语", "韩语", "翻译", "外国语言",
	}
)

// ExamBrief carries the minimal exam fields needed for make-up/deferred exam alerts without circular imports.
type ExamBrief struct {
	CourseCode string `json:"course_code"`
	CourseName string `json:"course_name"`
	ExamType   string `json:"exam_type"`
	Batch      string `json:"batch"`
	Date       string `json:"date"`
	Time       string `json:"time"`
	Room       string `json:"room"`
	Seat       string `json:"seat"`
	DaysLeft   *int   `json:"days_left"`
	Upcoming   bool   `json:"upcoming"`
}

// WarningInput aggregates read-only snapshot data for NXU school-level academic warning evaluation.
type WarningInput struct {
	Profile           ProfileInput
	Grades            GradesInput
	WeightedGPA       *float64
	CalculatedGPA     *float64
	TotalCredits      float64
	Exams             []ExamBrief
	ExamCETScores     []CETScore
	CurrentSchoolYear string
	CurrentTerm       string
	Now               time.Time
}

// AcademicAlertItem represents a single prioritized high-risk redline or urgent to-do item.
type AcademicAlertItem struct {
	Code      string `json:"code"`     // "year_demotion_1_2" | "year_warning_1_3" | "degree_gpa_redline" | "upcoming_makeup" | "uncleared_failures"
	Severity  string `json:"severity"` // "critical" | "urgent"
	Category  string `json:"category"` // "redline" | "todo"
	TitleZH   string `json:"title_zh"`
	TitleEN   string `json:"title_en"`
	SummaryZH string `json:"summary_zh"`
	SummaryEN string `json:"summary_en"`
	RuleRefZH string `json:"rule_ref_zh"`
	RuleRefEN string `json:"rule_ref_en"`
}

// YearCreditRisk summarizes graded credit pass/fail ratio for one academic year (e.g., "2024-2025").
type YearCreditRisk struct {
	SchoolYear         string  `json:"school_year"`
	AttemptedCredits   float64 `json:"attempted_credits"`
	EarnedCredits      float64 `json:"earned_credits"`
	FailedCredits      float64 `json:"failed_credits"`
	FailedRatio        float64 `json:"failed_ratio"`      // 0..1
	FailedPercent      float64 `json:"failed_percent"`    // 0..100
	EarnedPercent      float64 `json:"earned_percent"`    // 0..100
	FailedCourseCount  int     `json:"failed_course_count"`
	TotalCourseCount   int     `json:"total_course_count"`
	Level              string  `json:"level"`             // "none" | "warning_1_3" | "demotion_1_2"
	IsCurrentYear      bool    `json:"is_current_year"`
	IsLatestGradedYear bool    `json:"is_latest_graded_year"`
	AllClearedLater    bool    `json:"all_cleared_later"`
	ActiveRisk         bool    `json:"active_risk"`
}

// DegreeGPACheck summarizes NXU Bachelor's degree GPA 2.0 & CET-4 425 alternative eligibility.
type DegreeGPACheck struct {
	CurrentGPA          *float64 `json:"current_gpa"`
	GPASource           string   `json:"gpa_source"` // "official" | "calculated" | "none"
	GPACredits          float64  `json:"gpa_credits"`
	Threshold           float64  `json:"threshold"`
	BelowThreshold      bool     `json:"below_threshold"`
	SafetyMargin        *float64 `json:"safety_margin"` // CurrentGPA - 2.0
	IsForeignLangMajor  bool     `json:"is_foreign_lang_major"`
	CET4Score           *float64 `json:"cet4_score"`
	CET4Passed          bool     `json:"cet4_passed"`
	CET4Exempt          bool     `json:"cet4_exempt"` // Non-foreign-lang student with GPA < 2.0 but CET-4 >= 425
	RedlineTriggered    bool     `json:"redline_triggered"`
	RecoveryNextCredits float64  `json:"recovery_next_credits,omitempty"`
	RecoveryNeededGPA   *float64 `json:"recovery_needed_gpa,omitempty"`
	RecoveryNeedsRetake bool     `json:"recovery_needs_retake,omitempty"`
}

// UnclearedFailedCourse represents a course that has failed attempt(s) and has NOT been passed later.
type UnclearedFailedCourse struct {
	CourseCode     string  `json:"course_code"`
	BaseCode       string  `json:"base_code"`
	CourseName     string  `json:"course_name"`
	Category       string  `json:"category"`
	Credits        float64 `json:"credits"`
	LatestSemester string  `json:"latest_semester"`
	LatestScore    string  `json:"latest_score"`
	FailCount      int     `json:"fail_count"`
	IsCompulsory   bool    `json:"is_compulsory"`
	RetakePolicy   string  `json:"retake_policy"` // "must_retake" | "retake_or_reselect" | "optional_replace"
}

// AcademicWarningReport is the read-only, school-rule-backed warning report attached to /api/dashboard.
type AcademicWarningReport struct {
	Status                    string                  `json:"status"` // "insufficient_data" | "ok" | "urgent" | "critical"
	HasAlert                  bool                    `json:"has_alert"`
	RedlineCount              int                     `json:"redline_count"`
	TodoCount                 int                     `json:"todo_count"`
	GradedCourseCount         int                     `json:"graded_course_count"`
	Alerts                    []AcademicAlertItem     `json:"alerts"`
	YearlyRisks               []YearCreditRisk        `json:"yearly_risks"`
	DegreeGPA                 DegreeGPACheck          `json:"degree_gpa"`
	UpcomingMakeups           []ExamBrief             `json:"upcoming_makeups"`
	UnclearedFailures         []UnclearedFailedCourse `json:"uncleared_failures"`
	UnclearedCount            int                     `json:"uncleared_count"`
	UnclearedCredits          float64                 `json:"uncleared_credits"`
	UnclearedCompulsoryCount  int                     `json:"uncleared_compulsory_count"`
	UnclearedCompulsoryCredit float64                 `json:"uncleared_compulsory_credits"`
	ClearedHistoryCount       int                     `json:"cleared_history_count"`
	RetakeLimitPerTerm        int                     `json:"retake_limit_per_term"`
	RetakeLimitExceeded       bool                    `json:"retake_limit_exceeded"`
	Fingerprint               string                  `json:"fingerprint"`
}

// IsForeignLanguageMajor detects foreign-language majors whose degree English alternative is TEM-4 rather than CET-4.
func IsForeignLanguageMajor(major string) bool {
	m := strings.TrimSpace(major)
	if m == "" {
		return false
	}
	for _, kw := range foreignLanguageMajorKeywords {
		if strings.Contains(m, kw) {
			return true
		}
	}
	return false
}

func isCompulsoryCategory(category string) bool {
	cat := strings.TrimSpace(category)
	return strings.Contains(cat, "必修") || strings.Contains(cat, "基础")
}

func classifyRetakePolicy(category, courseCode, courseSeq string) (bool, string) {
	if isCompulsoryCategory(category) {
		return true, "must_retake"
	}
	if IsGeneralElectiveItem(category, courseCode, courseSeq) {
		return false, "optional_replace"
	}
	return false, "retake_or_reselect"
}

func normalizeWarningCourseKey(courseCode, courseSeq, courseName string) (cleanCode, baseCode, key string) {
	cleanCode, baseCode = NormalizeBA24CourseCode(courseCode, courseSeq)
	if baseCode != "" {
		return cleanCode, baseCode, "code:" + baseCode
	}
	if cleanCode != "" {
		return cleanCode, cleanCode, "code:" + cleanCode
	}
	name := strings.TrimSpace(courseName)
	return "", "", "name:" + name
}

func extractSchoolYear(semester string) string {
	s := strings.TrimSpace(semester)
	if m := reWarningSchoolYear.FindStringSubmatch(s); len(m) > 1 {
		return m[1]
	}
	return ""
}

func isMakeupExamType(examType string) bool {
	et := strings.TrimSpace(examType)
	return strings.Contains(et, "补") || strings.Contains(et, "缓")
}

func extractMaxCET4(lists ...[]CETScore) *float64 {
	var maxScore *float64
	for _, list := range lists {
		for _, c := range list {
			subj := strings.ToUpper(strings.TrimSpace(c.Subject))
			if !(strings.Contains(subj, "四级") || strings.Contains(subj, "CET4") || strings.Contains(subj, "CET-4")) {
				continue
			}
			sc, err := strconv.ParseFloat(strings.TrimSpace(c.Score), 64)
			if err != nil {
				continue
			}
			if maxScore == nil || sc > *maxScore {
				v := sc
				maxScore = &v
			}
		}
	}
	return maxScore
}

func isGradedGradeItem(it GradeItem) bool {
	return strings.TrimSpace(it.Score) != "" || it.NumericScore != nil || it.GPA != nil
}

// ComputeAcademicWarning evaluates NXU verified school-level redlines and urgent to-dos in memory (read-only).
func ComputeAcademicWarning(in WarningInput) AcademicWarningReport {
	type courseAgg struct {
		cleanCode   string
		baseCode    string
		name        string
		category    string
		credits     float64
		everPassed  bool
		failCount   int
		latestFailS string
		latestScore string
		isComp      bool
		policy      string
	}
	type yearCourseAgg struct {
		credits float64
		passed  bool
	}

	courseMap := make(map[string]*courseAgg)
	yearCourses := make(map[string]map[string]*yearCourseAgg)

	gradedCount := 0
	var gpaNum, gpaDen float64

	for _, it := range in.Grades.Items {
		if !isGradedGradeItem(it) {
			continue
		}
		gradedCount++

		if it.GPA != nil && it.Credits > 0 {
			gpaNum += (*it.GPA) * it.Credits
			gpaDen += it.Credits
		}

		cleanCode, baseCode, cKey := normalizeWarningCourseKey(it.CourseCode, it.CourseSeq, it.CourseName)
		agg, ok := courseMap[cKey]
		if !ok {
			isComp, policy := classifyRetakePolicy(it.Category, it.CourseCode, it.CourseSeq)
			agg = &courseAgg{
				cleanCode: cleanCode,
				baseCode:  baseCode,
				name:      strings.TrimSpace(it.CourseName),
				category:  strings.TrimSpace(it.Category),
				credits:   it.Credits,
				isComp:    isComp,
				policy:    policy,
			}
			courseMap[cKey] = agg
		} else {
			if agg.name == "" {
				agg.name = strings.TrimSpace(it.CourseName)
			}
			if agg.category == "" {
				agg.category = strings.TrimSpace(it.Category)
				agg.isComp, agg.policy = classifyRetakePolicy(it.Category, it.CourseCode, it.CourseSeq)
			}
			if it.Credits > agg.credits {
				agg.credits = it.Credits
			}
		}

		if it.Passed {
			agg.everPassed = true
		} else {
			agg.failCount++
			sem := strings.TrimSpace(it.Semester)
			if agg.latestFailS == "" || sem >= agg.latestFailS {
				agg.latestFailS = sem
				agg.latestScore = strings.TrimSpace(it.Score)
			}
		}

		if it.Credits > 0 {
			if sy := extractSchoolYear(it.Semester); sy != "" {
				ym, ok := yearCourses[sy]
				if !ok {
					ym = make(map[string]*yearCourseAgg)
					yearCourses[sy] = ym
				}
				yc, exists := ym[cKey]
				if !exists {
					ym[cKey] = &yearCourseAgg{
						credits: it.Credits,
						passed:  it.Passed,
					}
				} else {
					if it.Credits > yc.credits {
						yc.credits = it.Credits
					}
					if it.Passed {
						yc.passed = true
					}
				}
			}
		}
	}

	// 1. Urgent To-do #2: Uncleared failed courses (excluding later-passed retakes)
	uncleared := make([]UnclearedFailedCourse, 0)
	clearedHistory := 0
	var unclearedCredits, unclearedCompCredits float64
	unclearedCompCount := 0

	for _, agg := range courseMap {
		if agg.failCount == 0 {
			continue
		}
		if agg.everPassed {
			clearedHistory++
			continue
		}
		cr := RoundTo(agg.credits, 2)
		uncleared = append(uncleared, UnclearedFailedCourse{
			CourseCode:     agg.cleanCode,
			BaseCode:       agg.baseCode,
			CourseName:     agg.name,
			Category:       agg.category,
			Credits:        cr,
			LatestSemester: agg.latestFailS,
			LatestScore:    agg.latestScore,
			FailCount:      agg.failCount,
			IsCompulsory:   agg.isComp,
			RetakePolicy:   agg.policy,
		})
		unclearedCredits += cr
		if agg.isComp {
			unclearedCompCount++
			unclearedCompCredits += cr
		}
	}
	unclearedCredits = RoundTo(unclearedCredits, 2)
	unclearedCompCredits = RoundTo(unclearedCompCredits, 2)

	sort.SliceStable(uncleared, func(i, j int) bool {
		if uncleared[i].IsCompulsory != uncleared[j].IsCompulsory {
			return uncleared[i].IsCompulsory
		}
		if uncleared[i].Credits != uncleared[j].Credits {
			return uncleared[i].Credits > uncleared[j].Credits
		}
		if uncleared[i].FailCount != uncleared[j].FailCount {
			return uncleared[i].FailCount > uncleared[j].FailCount
		}
		if uncleared[i].LatestSemester != uncleared[j].LatestSemester {
			return uncleared[i].LatestSemester > uncleared[j].LatestSemester
		}
		return uncleared[i].CourseName < uncleared[j].CourseName
	})

	// 2. Redline #1: Academic-year unacquired credit ratio (NXU 2025 No.20 Art.40 1/3 & Art.41 1/2)
	years := make([]string, 0, len(yearCourses))
	for sy := range yearCourses {
		years = append(years, sy)
	}
	sort.Slice(years, func(i, j int) bool {
		return years[i] > years[j] // latest academic year first
	})
	latestGradedYear := ""
	if len(years) > 0 {
		latestGradedYear = years[0]
	}

	curSY := strings.TrimSpace(in.CurrentSchoolYear)
	yearlyRisks := make([]YearCreditRisk, 0, len(years))
	for _, sy := range years {
		ym := yearCourses[sy]
		var att, earn, fail float64
		failCnt := 0
		allClearedLater := true

		for cKey, yc := range ym {
			att += yc.credits
			if yc.passed {
				earn += yc.credits
			} else {
				fail += yc.credits
				failCnt++
				if agg := courseMap[cKey]; agg == nil || !agg.everPassed {
					allClearedLater = false
				}
			}
		}

		if att <= 0 {
			continue
		}

		ratio := fail / att
		level := "none"
		// Art.41: earned <= 1/2 attempted  <=>  failed >= 1/2 attempted
		// Art.40: unacquired >= 1/3 attempted <=> failed >= 1/3 attempted
		if fail*2.0+nxuRatioEps >= att {
			level = "demotion_1_2"
		} else if fail*3.0+nxuRatioEps >= att {
			level = "warning_1_3"
		}

		isCur := curSY != "" && sy == curSY
		isLatest := sy == latestGradedYear
		// A historical year whose failed credits were ALL cleared later is kept in history but does not fire an active redline.
		activeRisk := level != "none" && (isLatest || isCur || !allClearedLater)

		yearlyRisks = append(yearlyRisks, YearCreditRisk{
			SchoolYear:         sy,
			AttemptedCredits:   RoundTo(att, 2),
			EarnedCredits:      RoundTo(earn, 2),
			FailedCredits:      RoundTo(fail, 2),
			FailedRatio:        RoundTo(ratio, 4),
			FailedPercent:      RoundTo(ratio*100.0, 1),
			EarnedPercent:      RoundTo((earn/att)*100.0, 1),
			FailedCourseCount:  failCnt,
			TotalCourseCount:   len(ym),
			Level:              level,
			IsCurrentYear:      isCur,
			IsLatestGradedYear: isLatest,
			AllClearedLater:    failCnt > 0 && allClearedLater,
			ActiveRisk:         activeRisk,
		})
	}

	// 3. Redline #2: Bachelor's degree GPA 2.0 check (NXU 2022 No.8 Art.3: GPA >= 2.0 OR CET-4 >= 425 for non-foreign-lang majors)
	var curGPA *float64
	gpaSource := "none"
	if in.WeightedGPA != nil && *in.WeightedGPA > 0 {
		v := RoundTo(*in.WeightedGPA, 2)
		curGPA = &v
		gpaSource = "official"
	} else if in.CalculatedGPA != nil && *in.CalculatedGPA > 0 {
		v := RoundTo(*in.CalculatedGPA, 3)
		curGPA = &v
		gpaSource = "calculated"
	} else if gpaDen > 0 {
		v := RoundTo(gpaNum/gpaDen, 3)
		curGPA = &v
		gpaSource = "calculated"
	}

	gpaCredits := gpaDen
	if gpaCredits <= 0 {
		gpaCredits = in.TotalCredits
	}
	gpaCredits = RoundTo(gpaCredits, 2)

	cet4 := extractMaxCET4(in.Grades.CETScores, in.ExamCETScores)
	cet4Passed := cet4 != nil && *cet4 >= nxuCET4Threshold
	isForeign := IsForeignLanguageMajor(in.Profile.Major)

	degCheck := DegreeGPACheck{
		CurrentGPA:         curGPA,
		GPASource:          gpaSource,
		GPACredits:         gpaCredits,
		Threshold:          nxuDegreeGPAThreshold,
		IsForeignLangMajor: isForeign,
		CET4Score:          cet4,
		CET4Passed:         cet4Passed,
	}

	if curGPA != nil {
		margin := RoundTo(*curGPA-nxuDegreeGPAThreshold, 2)
		degCheck.SafetyMargin = &margin
		if *curGPA+nxuRatioEps < nxuDegreeGPAThreshold {
			degCheck.BelowThreshold = true
			if !isForeign && cet4Passed {
				degCheck.CET4Exempt = true
			} else {
				degCheck.RedlineTriggered = true
			}
			// Practical recovery estimate assuming next 20 credits
			if gpaCredits > 0 {
				nextCr := 20.0
				needed := (nxuDegreeGPAThreshold*(gpaCredits+nextCr) - (*curGPA)*gpaCredits) / nextCr
				if needed > 4.0 {
					nextCr = 40.0
					needed = (nxuDegreeGPAThreshold*(gpaCredits+nextCr) - (*curGPA)*gpaCredits) / nextCr
				}
				degCheck.RecoveryNextCredits = nextCr
				if needed <= 4.0 {
					v := RoundTo(math.Max(2.0, needed), 2)
					degCheck.RecoveryNeededGPA = &v
				} else {
					degCheck.RecoveryNeedsRetake = true
				}
			}
		}
	}

	// 4. Urgent To-do #1: Upcoming make-up / deferred exams (recompute days_left dynamically from date so cached snapshots never drift)
	now := in.Now
	if now.IsZero() {
		now = time.Now()
	}
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	makeups := make([]ExamBrief, 0)
	for _, ex := range in.Exams {
		if !isMakeupExamType(ex.ExamType) {
			continue
		}
		item := ex
		if dStr := strings.TrimSpace(ex.Date); dStr != "" {
			if dt, err := time.ParseInLocation("2006-01-02", dStr, now.Location()); err == nil {
				dl := int(math.Floor(dt.Sub(today).Hours() / 24.0))
				item.DaysLeft = &dl
				item.Upcoming = dl >= 0
			}
		}
		if !item.Upcoming {
			continue
		}
		if item.DaysLeft != nil && *item.DaysLeft < 0 {
			continue
		}
		makeups = append(makeups, item)
	}
	sort.SliceStable(makeups, func(i, j int) bool {
		di, dj := 99999, 99999
		if makeups[i].DaysLeft != nil {
			di = *makeups[i].DaysLeft
		}
		if makeups[j].DaysLeft != nil {
			dj = *makeups[j].DaysLeft
		}
		if di != dj {
			return di < dj
		}
		if makeups[i].Date != makeups[j].Date {
			return makeups[i].Date < makeups[j].Date
		}
		return makeups[i].Time < makeups[j].Time
	})

	// 5. Assemble prioritized active alerts (Redlines first, then Urgent To-dos)
	alerts := make([]AcademicAlertItem, 0, 5)
	redlineCount := 0
	todoCount := 0

	// Pick active yearly credit redlines (if multiple years, order demotion_1_2 before warning_1_3)
	for _, yr := range yearlyRisks {
		if !yr.ActiveRisk {
			continue
		}
		curNoteZH := ""
		curNoteEN := ""
		if yr.IsCurrentYear {
			curNoteZH = "（当前学年进行中，按已出分课程估算）"
			curNoteEN = " (in-progress year, estimated from graded courses)"
		}
		if yr.Level == "demotion_1_2" {
			redlineCount++
			alerts = append(alerts, AcademicAlertItem{
				Code:      "year_demotion_1_2",
				Severity:  "critical",
				Category:  "redline",
				TitleZH:   fmt.Sprintf("%s 学年触及降级试读红线（未过 %.1f%%）", yr.SchoolYear, yr.FailedPercent),
				TitleEN:   fmt.Sprintf("%s Academic Year Reaches Probation Redline (%.1f%% Unpassed)", yr.SchoolYear, yr.FailedPercent),
				SummaryZH: fmt.Sprintf("该学年已出分 %.1f 学分中，已获 %.1f 学分（%.1f%%）、未获 %.1f 学分（%d 门），已达“一学年所获学分未达 1/2（含）”降级试读标准%s。", yr.AttemptedCredits, yr.EarnedCredits, yr.EarnedPercent, yr.FailedCredits, yr.FailedCourseCount, curNoteZH),
				SummaryEN: fmt.Sprintf("%.1f of %.1f graded credits unpassed (%d course(s); %.1f%% earned), reaching the ≤1/2 earned-credit probation threshold%s.", yr.FailedCredits, yr.AttemptedCredits, yr.FailedCourseCount, yr.EarnedPercent, curNoteEN),
				RuleRefZH: "依据《宁夏大学本科生学籍管理规定》（宁大校发〔2025〕20号）第四十一条",
				RuleRefEN: "Ref: NXU Undergraduate Regulations (2025 No. 20), Art. 41",
			})
		} else if yr.Level == "warning_1_3" {
			redlineCount++
			alerts = append(alerts, AcademicAlertItem{
				Code:      "year_warning_1_3",
				Severity:  "critical",
				Category:  "redline",
				TitleZH:   fmt.Sprintf("%s 学年触及学业预警红线（未过 %.1f%%）", yr.SchoolYear, yr.FailedPercent),
				TitleEN:   fmt.Sprintf("%s Academic Year Reaches Academic Warning Redline (%.1f%% Unpassed)", yr.SchoolYear, yr.FailedPercent),
				SummaryZH: fmt.Sprintf("该学年已出分 %.1f 学分中，未获 %.1f 学分（%d 门，占 %.1f%%），已达“一学年未取得 1/3（含）”书面学业预警标准%s。", yr.AttemptedCredits, yr.FailedCredits, yr.FailedCourseCount, yr.FailedPercent, curNoteZH),
				SummaryEN: fmt.Sprintf("%.1f of %.1f graded credits unpassed (%d course(s), %.1f%%), reaching the ≥1/3 academic warning threshold%s.", yr.FailedCredits, yr.AttemptedCredits, yr.FailedCourseCount, yr.FailedPercent, curNoteEN),
				RuleRefZH: "依据《宁夏大学本科生学籍管理规定》（宁大校发〔2025〕20号）第四十条",
				RuleRefEN: "Ref: NXU Undergraduate Regulations (2025 No. 20), Art. 40",
			})
		}
	}

	if degCheck.RedlineTriggered && degCheck.CurrentGPA != nil {
		redlineCount++
		var sumZH, sumEN string
		if degCheck.IsForeignLangMajor {
			sumZH = fmt.Sprintf("当前平均学分绩点 %.2f（低于 2.00 门槛）。外语类专业如未达 2.00，请确认是否已通过国家专业外语四级。", *degCheck.CurrentGPA)
			sumEN = fmt.Sprintf("Current GPA is %.2f (below 2.00). For foreign-language majors, please confirm whether TEM-4 has been passed.", *degCheck.CurrentGPA)
		} else {
			cetNoteZH := "且教务记录中暂未查到 CET-4 ≥ 425 成绩"
			cetNoteEN := "and no CET-4 ≥ 425 score is recorded yet"
			if degCheck.CET4Score != nil {
				cetNoteZH = fmt.Sprintf("且当前最高 CET-4 成绩为 %.0f（低于 425）", *degCheck.CET4Score)
				cetNoteEN = fmt.Sprintf("and best CET-4 score is %.0f (below 425)", *degCheck.CET4Score)
			}
			sumZH = fmt.Sprintf("当前平均学分绩点 %.2f（低于 2.00），%s，可能影响学士学位授予。满足 GPA ≥ 2.0 或 CET-4 ≥ 425 其一即可达标。", *degCheck.CurrentGPA, cetNoteZH)
			sumEN = fmt.Sprintf("Current GPA is %.2f (below 2.00) %s, putting Bachelor's degree eligibility at risk (requires GPA ≥ 2.0 or CET-4 ≥ 425).", *degCheck.CurrentGPA, cetNoteEN)
		}
		alerts = append(alerts, AcademicAlertItem{
			Code:      "degree_gpa_redline",
			Severity:  "critical",
			Category:  "redline",
			TitleZH:   fmt.Sprintf("学位绩点低于 2.0 红线（当前 %.2f）", *degCheck.CurrentGPA),
			TitleEN:   fmt.Sprintf("Degree GPA Below 2.0 Redline (Current %.2f)", *degCheck.CurrentGPA),
			SummaryZH: sumZH,
			SummaryEN: sumEN,
			RuleRefZH: "依据《宁夏大学学士学位授予办法》（宁大学位发〔2022〕8号）第三条",
			RuleRefEN: "Ref: NXU Bachelor's Degree Regulations (2022 No. 8), Art. 3",
		})
	}

	if len(makeups) > 0 {
		todoCount++
		first := makeups[0]
		whenZH := strings.TrimSpace(first.Date + " " + first.Time)
		whenEN := whenZH
		if first.DaysLeft != nil {
			if *first.DaysLeft == 0 {
				whenZH = "今天开考 · " + whenZH
				whenEN = "Today · " + whenEN
			} else {
				whenZH = fmt.Sprintf("%d 天后开考 · %s", *first.DaysLeft, whenZH)
				whenEN = fmt.Sprintf("In %d day(s) · %s", *first.DaysLeft, whenEN)
			}
		}
		loc := strings.TrimSpace(first.Room)
		if first.Seat != "" {
			loc = strings.TrimSpace(loc + " #" + first.Seat)
		}
		locZH := ""
		locEN := ""
		if loc != "" {
			locZH = " · " + loc
			locEN = " · " + loc
		}
		alerts = append(alerts, AcademicAlertItem{
			Code:      "upcoming_makeup",
			Severity:  "urgent",
			Category:  "todo",
			TitleZH:   fmt.Sprintf("有 %d 门待考补缓考日程", len(makeups)),
			TitleEN:   fmt.Sprintf("%d Upcoming Make-up / Deferred Exam(s)", len(makeups)),
			SummaryZH: fmt.Sprintf("最近一场：%s（%s%s）。请按时赴考，缺考将失去补考资格须直接重修。", first.CourseName, whenZH, locZH),
			SummaryEN: fmt.Sprintf("Next up: %s (%s%s). Missing a make-up exam forfeits the chance and requires retaking the course.", first.CourseName, whenEN, locEN),
			RuleRefZH: "依据《宁夏大学本科生学籍管理规定》（宁大校发〔2025〕20号）第十四条、第二十一条",
			RuleRefEN: "Ref: NXU Undergraduate Regulations (2025 No. 20), Art. 14 & 21",
		})
	}

	if len(uncleared) > 0 {
		todoCount++
		compNoteZH := ""
		compNoteEN := ""
		if unclearedCompCount > 0 {
			compNoteZH = fmt.Sprintf("（含 %d 门必修/基础课共 %.1f 学分须重修）", unclearedCompCount, unclearedCompCredits)
			compNoteEN = fmt.Sprintf(" (incl. %d compulsory/core course(s), %.1f cr, mandatory retake)", unclearedCompCount, unclearedCompCredits)
		}
		limitNoteZH := ""
		limitNoteEN := ""
		if len(uncleared) > nxuMaxRetakePerSemester {
			limitNoteZH = fmt.Sprintf("；每次申请重修最多 %d 门，建议尽早分批安排。", nxuMaxRetakePerSemester)
			limitNoteEN = fmt.Sprintf("; up to %d retake courses allowed per term — plan ahead.", nxuMaxRetakePerSemester)
		} else {
			limitNoteZH = "。跟班重修取最高分，补考/直接重修考最高记 C（绩点 2.0）。"
			limitNoteEN = ". Retaking with a class keeps the highest score; make-up/direct retake exam is capped at C (GPA 2.0)."
		}
		alerts = append(alerts, AcademicAlertItem{
			Code:      "uncleared_failures",
			Severity:  "urgent",
			Category:  "todo",
			TitleZH:   fmt.Sprintf("%d 门挂科课程尚未清零（共 %.1f 学分）", len(uncleared), unclearedCredits),
			TitleEN:   fmt.Sprintf("%d Uncleared Failed Course(s) (%.1f Credits)", len(uncleared), unclearedCredits),
			SummaryZH: fmt.Sprintf("尚有 %d 门未通过且未重修通过的课程%s%s", len(uncleared), compNoteZH, limitNoteZH),
			SummaryEN: fmt.Sprintf("%d course(s) remain unpassed with no subsequent passing attempt%s%s", len(uncleared), compNoteEN, limitNoteEN),
			RuleRefZH: "依据《宁夏大学本科生学籍管理规定》（宁大校发〔2025〕20号）第十四条、第二十一条",
			RuleRefEN: "Ref: NXU Undergraduate Regulations (2025 No. 20), Art. 14 & 21",
		})
	}

	// Determine overall status
	status := "ok"
	if gradedCount == 0 && len(makeups) == 0 {
		status = "insufficient_data"
	} else if redlineCount > 0 {
		status = "critical"
	} else if todoCount > 0 {
		status = "urgent"
	}

	fp := computeWarningFingerprint(status, yearlyRisks, degCheck, makeups, uncleared)

	return AcademicWarningReport{
		Status:                    status,
		HasAlert:                  status == "critical" || status == "urgent",
		RedlineCount:              redlineCount,
		TodoCount:                 todoCount,
		GradedCourseCount:         gradedCount,
		Alerts:                    alerts,
		YearlyRisks:               yearlyRisks,
		DegreeGPA:                 degCheck,
		UpcomingMakeups:           makeups,
		UnclearedFailures:         uncleared,
		UnclearedCount:            len(uncleared),
		UnclearedCredits:          unclearedCredits,
		UnclearedCompulsoryCount:  unclearedCompCount,
		UnclearedCompulsoryCredit: unclearedCompCredits,
		ClearedHistoryCount:       clearedHistory,
		RetakeLimitPerTerm:        nxuMaxRetakePerSemester,
		RetakeLimitExceeded:       len(uncleared) > nxuMaxRetakePerSemester,
		Fingerprint:               fp,
	}
}

// computeWarningFingerprint produces a deterministic digest of active warning state (ready for future notification dedup).
func computeWarningFingerprint(
	status string,
	yearly []YearCreditRisk,
	deg DegreeGPACheck,
	makeups []ExamBrief,
	uncleared []UnclearedFailedCourse,
) string {
	parts := make([]string, 0, 16)
	parts = append(parts, "s:"+status)
	for _, y := range yearly {
		if y.ActiveRisk {
			parts = append(parts, fmt.Sprintf("y:%s:%s:%.1f", y.SchoolYear, y.Level, y.FailedCredits))
		}
	}
	if deg.RedlineTriggered && deg.CurrentGPA != nil {
		parts = append(parts, fmt.Sprintf("g:%.2f", *deg.CurrentGPA))
	}
	for _, m := range makeups {
		parts = append(parts, fmt.Sprintf("m:%s:%s:%s", m.CourseCode, m.CourseName, m.Date))
	}
	for _, u := range uncleared {
		k := u.BaseCode
		if k == "" {
			k = u.CourseName
		}
		parts = append(parts, fmt.Sprintf("f:%s:%d", k, u.FailCount))
	}
	sum := sha256.Sum256([]byte(strings.Join(parts, "|")))
	return hex.EncodeToString(sum[:8])
}
