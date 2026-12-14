package jwgl

import (
	"context"
	"encoding/base64"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/url"
	"strings"
	"time"

	"github.com/Megalomanian/BegiNing/internal/ranking"
	"github.com/Megalomanian/BegiNing/internal/store"
)

const DefaultBaseURL = "https://jwgl.nxu.edu.cn"

var ErrUpstreamExpired = errors.New("UPSTREAM_EXPIRED")

// sharedTransport enforces direct campus-network connections (Proxy: nil == Python trust_env=False)
// and reuses TCP/TLS sockets across concurrent requests.
var sharedTransport = &http.Transport{
	Proxy:               nil,
	MaxIdleConns:        256,
	MaxIdleConnsPerHost: 64,
	IdleConnTimeout:     90 * time.Second,
	TLSHandshakeTimeout: 10 * time.Second,
}

type ProgressFunc func(pct int, zh, en string)

// Client interacts with NXU EAMS (Layuimini + Struts1) using a per-student CookieJar.
type Client struct {
	baseURL    *url.URL
	jar        *cookiejar.Jar
	httpClient *http.Client
}

// NewClient constructs a new Client with direct campus network transport.
func NewClient(baseURL string) *Client {
	if strings.TrimSpace(baseURL) == "" {
		baseURL = DefaultBaseURL
	}
	baseURL = strings.TrimRight(baseURL, "/")
	u, err := url.Parse(baseURL)
	if err != nil {
		u, _ = url.Parse(DefaultBaseURL)
	}
	jar, _ := cookiejar.New(nil)
	return &Client{
		baseURL: u,
		jar:     jar,
		httpClient: &http.Client{
			Transport: sharedTransport,
			Jar:       jar,
			Timeout:   15 * time.Second,
		},
	}
}

// RecognizeCaptcha is a compliance placeholder that always returns "" (manual CAPTCHA only).
func (c *Client) RecognizeCaptcha(_ []byte) string {
	return ""
}

// ExportCookies exports cookies from the jar in Python-compatible CookieItem JSON format.
func (c *Client) ExportCookies() []store.CookieItem {
	cookies := c.jar.Cookies(c.baseURL)
	out := make([]store.CookieItem, 0, len(cookies))
	host := c.baseURL.Hostname()
	for _, ck := range cookies {
		dom := ck.Domain
		if dom == "" {
			dom = host
		}
		path := ck.Path
		if path == "" {
			path = "/"
		}
		out = append(out, store.CookieItem{
			Name:   ck.Name,
			Value:  ck.Value,
			Domain: dom,
			Path:   path,
		})
	}
	return out
}

// ImportCookies resets the jar and loads persisted cookies.
func (c *Client) ImportCookies(cookies []store.CookieItem) {
	jar, _ := cookiejar.New(nil)
	c.jar = jar
	c.httpClient.Jar = jar
	if len(cookies) == 0 {
		return
	}
	byURL := make(map[string][]*http.Cookie)
	for _, ck := range cookies {
		if ck.Name == "" {
			continue
		}
		u := *c.baseURL
		if ck.Domain != "" {
			u.Host = strings.TrimPrefix(ck.Domain, ".")
		}
		p := ck.Path
		if p == "" {
			p = "/"
		}
		u.Path = p
		key := u.String()
		byURL[key] = append(byURL[key], &http.Cookie{
			Name:   ck.Name,
			Value:  ck.Value,
			Domain: ck.Domain,
			Path:   p,
		})
	}
	for rawU, list := range byURL {
		if parsed, err := url.Parse(rawU); err == nil {
			c.jar.SetCookies(parsed, list)
		}
	}
}

func sleepCtx(ctx context.Context, d time.Duration) error {
	if d <= 0 {
		return nil
	}
	t := time.NewTimer(d)
	defer t.Stop()
	select {
	case <-t.C:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (c *Client) resolveURL(path string) string {
	rel, err := url.Parse(strings.TrimLeft(path, "/"))
	if err != nil {
		return c.baseURL.String() + "/" + strings.TrimLeft(path, "/")
	}
	baseWithSlash := *c.baseURL
	if !strings.HasSuffix(baseWithSlash.Path, "/") {
		baseWithSlash.Path += "/"
	}
	return baseWithSlash.ResolveReference(rel).String()
}

func (c *Client) setCommonHeaders(req *http.Request, refererPath string) {
	req.Header.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
	req.Header.Set("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")
	req.Header.Set("Accept-Language", "zh-CN,zh;q=0.9,en;q=0.8")
	if refererPath != "" {
		req.Header.Set("Referer", c.resolveURL(refererPath))
	}
}

func (c *Client) get(ctx context.Context, path, referer string, delay time.Duration) (int, string, error) {
	if err := sleepCtx(ctx, delay); err != nil {
		return 0, "", err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.resolveURL(path), nil)
	if err != nil {
		return 0, "", err
	}
	c.setCommonHeaders(req, referer)
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return 0, "", err
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, 8<<20))
	if err != nil {
		return resp.StatusCode, "", err
	}
	return resp.StatusCode, string(body), nil
}

func (c *Client) postForm(ctx context.Context, path string, form url.Values, referer string, delay time.Duration) (int, string, error) {
	if err := sleepCtx(ctx, delay); err != nil {
		return 0, "", err
	}
	encoded := ""
	if form != nil {
		encoded = form.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.resolveURL(path), strings.NewReader(encoded))
	if err != nil {
		return 0, "", err
	}
	c.setCommonHeaders(req, referer)
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return 0, "", err
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, 8<<20))
	if err != nil {
		return resp.StatusCode, "", err
	}
	return resp.StatusCode, string(body), nil
}

// FetchCaptchaChallenge primes an EAMS JSESSIONID and fetches the manual CAPTCHA image as a data URL.
func (c *Client) FetchCaptchaChallenge(ctx context.Context) (string, error) {
	req1, err := http.NewRequestWithContext(ctx, http.MethodGet, c.resolveURL("index.action"), nil)
	if err != nil {
		return "", err
	}
	c.setCommonHeaders(req1, "")
	resp1, err := c.httpClient.Do(req1)
	if err != nil {
		return "", err
	}
	_, _ = io.Copy(io.Discard, resp1.Body)
	_ = resp1.Body.Close()
	if resp1.StatusCode >= 400 {
		return "", fmt.Errorf("HTTP %d", resp1.StatusCode)
	}

	ts := time.Now().UnixMilli()
	req2, err := http.NewRequestWithContext(ctx, http.MethodGet, c.resolveURL(fmt.Sprintf("captcha/image.action?t=%d", ts)), nil)
	if err != nil {
		return "", err
	}
	c.setCommonHeaders(req2, "index.action")
	resp2, err := c.httpClient.Do(req2)
	if err != nil {
		return "", err
	}
	defer resp2.Body.Close()
	if resp2.StatusCode >= 400 {
		return "", fmt.Errorf("captcha HTTP %d", resp2.StatusCode)
	}
	imgBytes, err := io.ReadAll(io.LimitReader(resp2.Body, 2<<20))
	if err != nil {
		return "", err
	}
	ctype := strings.TrimSpace(strings.Split(resp2.Header.Get("Content-Type"), ";")[0])
	if !strings.HasPrefix(ctype, "image/") {
		ctype = "image/png"
	}
	return fmt.Sprintf("data:%s;base64,%s", ctype, base64.StdEncoding.EncodeToString(imgBytes)), nil
}

// SubmitLogin submits credentials and manual CAPTCHA to EAMS.
func (c *Client) SubmitLogin(ctx context.Context, username, password, captchaCode string) (ok bool, errType, msg, studentName string) {
	form := url.Values{}
	form.Set("request_locale", "zh_CN")
	form.Set("loginForm.name", strings.TrimSpace(username))
	form.Set("loginForm.password", password)
	form.Set("loginForm.captcha", strings.TrimSpace(captchaCode))

	status, body, err := c.postForm(ctx, "login.action", form, "index.action", 0)
	if err != nil {
		return false, "network", fmt.Sprintf("连接教务系统失败: %v", err), ""
	}
	if status != 200 {
		return false, "network", fmt.Sprintf("教务系统响应异常 (HTTP %d)", status), ""
	}

	if errMsg := extractErrorMsg(body); errMsg != "" {
		kind := "credentials"
		if strings.Contains(errMsg, "验证码") {
			kind = "captcha"
		}
		return false, kind, errMsg, ""
	}

	st2, checkBody, err := c.get(ctx, "index.action", "", 0)
	if err == nil && st2 == 200 && !isLoginHTML(checkBody) {
		_, portalBody, perr := c.get(ctx, "miniHome.action?method=studentPortal", "index.action", 100*time.Millisecond)
		name := ""
		if perr == nil {
			if m := reUserName.FindStringSubmatch(portalBody); len(m) > 1 {
				name = strings.TrimSpace(m[1])
			}
		}
		return true, "ok", "登录成功", name
	}

	err2 := extractErrorMsg(checkBody)
	if err2 == "" {
		err2 = "登录未成功，请刷新验证码重试"
	}
	return false, "unknown", err2, ""
}

// Keepalive pings studentPortal to keep JSESSIONID alive and refresh student name.
func (c *Client) Keepalive(ctx context.Context) (bool, string) {
	kctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	status, body, err := c.get(kctx, "miniHome.action?method=studentPortal", "", 0)
	if err != nil || status != 200 || isLoginHTML(body) || len(body) <= 150 {
		return false, ""
	}
	name := ""
	if m := reUserName.FindStringSubmatch(body); len(m) > 1 {
		name = strings.TrimSpace(m[1])
	}
	return true, name
}

// DiscoverAndSyncAll crawls profile, semesters, current timetable+labs, exams+CET, and grades.
func (c *Client) DiscoverAndSyncAll(ctx context.Context, studentID string, progressCb ProgressFunc) (*SyncBundle, error) {
	report := func(pct int, zh, en string) {
		if progressCb != nil {
			progressCb(pct, zh, en)
		}
	}

	report(8, "正在校验教务源站会话…", "Verifying EAMS session…")
	stPortal, portalBody, err := c.get(ctx, "miniHome.action?method=studentPortal", "index.action", 50*time.Millisecond)
	if err != nil {
		return nil, err
	}
	if stPortal != 200 || isLoginHTML(portalBody) {
		return nil, ErrUpstreamExpired
	}

	report(18, "正在读取学籍与专业信息…", "Reading student profile…")
	_, detailBody, _ := c.get(ctx, "stdDetail.action?method=detail", "index.action", 220*time.Millisecond)
	profile := ParseProfileHTML(studentID, portalBody, detailBody)

	report(28, "正在获取学年校历与学期列表…", "Fetching semester list…")
	stGradeHome, gradeHomeBody, err := c.get(ctx, "personGrade.action", "index.action", 220*time.Millisecond)
	var semesters []Semester
	var currentSemID string
	if err == nil && stGradeHome == 200 && !isLoginHTML(gradeHomeBody) {
		semesters, currentSemID = ParseSemestersHTML(gradeHomeBody)
	} else {
		semesters = []Semester{}
	}

	report(38, "正在拉取本学期课程表与实验课…", "Syncing current timetable & labs…")
	timetable := c.fetchTimetable(ctx, currentSemID)

	report(50, "正在查询期末与补缓考考场安排…", "Checking final exam rooms…")
	exams := c.fetchExams(ctx, currentSemID, semesters, report)

	report(70, "正在解析历年成绩单与绩点走势…", "Syncing transcript & GPA trend…")
	grades := c.fetchGrades(ctx, currentSemID, exams.CETScores)

	return &SyncBundle{
		Profile:           profile,
		Semesters:         semesters,
		CurrentSemesterID: currentSemID,
		Timetable:         timetable,
		Exams:             exams,
		Grades:            grades,
		SyncedAt:          float64(time.Now().UnixNano()) / 1e9,
	}, nil
}

func (c *Client) fetchTimetable(ctx context.Context, currentSemID string) TimetableData {
	st, homeBody, err := c.get(ctx, "courseTableForStd.action?method=stdHome", "index.action", 220*time.Millisecond)
	if err != nil || st != 200 || isLoginHTML(homeBody) {
		return TimetableData{SemesterID: currentSemID, Courses: []Course{}, Labs: []LabItem{}}
	}
	stdIDs, classIDs, homeSem := ParseTimetableHomeMeta(homeBody)
	semID := currentSemID
	if semID == "" {
		semID = homeSem
	}
	if stdIDs == "" || semID == "" {
		return TimetableData{SemesterID: semID, StdIDs: stdIDs, ClassIDs: classIDs, Courses: []Course{}, Labs: []LabItem{}}
	}
	return c.FetchSemesterTimetable(ctx, semID, stdIDs, classIDs)
}

// FetchSemesterTimetable fetches one semester's timetable and lab arrangement.
func (c *Client) FetchSemesterTimetable(ctx context.Context, semesterID, stdIDs, classIDs string) TimetableData {
	path := fmt.Sprintf("courseTableForStd.action?method=courseTable&setting.forSemester=0&setting.kind=std&semester.id=%s&ids=%s&ignoreHead=1",
		url.QueryEscape(semesterID), url.QueryEscape(stdIDs))
	st, body, err := c.get(ctx, path, "courseTableForStd.action?method=stdHome", 220*time.Millisecond)
	if err != nil || st != 200 || isLoginHTML(body) {
		return TimetableData{
			SemesterID: semesterID,
			StdIDs:     stdIDs,
			ClassIDs:   classIDs,
			Courses:    []Course{},
			Labs:       []LabItem{},
		}
	}
	parsed := ParseNXUTimetable(body, time.Now())

	labs := []LabItem{}
	form := url.Values{}
	form.Set("task.semester.id", semesterID)
	form.Set("semester.id", semesterID)
	stLab, labBody, lerr := c.postForm(ctx, "experimentStudentArrangeResult.action?method=search", form, "experimentStudentArrangeResult.action", 220*time.Millisecond)
	if lerr == nil && stLab == 200 && !isLoginHTML(labBody) {
		labs = ParseLabTableHTML(labBody)
	}

	return TimetableData{
		SemesterID:  semesterID,
		StdIDs:      stdIDs,
		ClassIDs:    classIDs,
		Week1Monday: parsed.Week1Monday,
		CurrentWeek: parsed.CurrentWeek,
		TotalWeeks:  parsed.TotalWeeks,
		PeriodTimes: PeriodTimes,
		Courses:     parsed.Courses,
		Labs:        labs,
	}
}

func (c *Client) fetchExams(ctx context.Context, currentSemID string, semesters []Semester, report ProgressFunc) ExamsData {
	items := make([]ExamItem, 0)
	semIDs := make([]string, 0, 4)
	addSemID := func(id string) {
		id = strings.TrimSpace(id)
		if id == "" {
			return
		}
		for _, existing := range semIDs {
			if existing == id {
				return
			}
		}
		semIDs = append(semIDs, id)
	}

	// Visit stdExamTable.action?method=index first to prime EAMS exam session state,
	// match the real iframe Referer, and capture the authoritative exam semester.id.
	if stIdx, idxBody, err := c.get(ctx, "stdExamTable.action?method=index", "index.action", 220*time.Millisecond); err == nil && stIdx == 200 && !isLoginHTML(idxBody) {
		if examSemID := ParseExamIndexMeta(idxBody); examSemID != "" {
			addSemID(examSemID)
		}
	}
	addSemID(currentSemID)
	for i := 0; i < len(semesters) && i < 2; i++ {
		addSemID(semesters[i].ID)
	}

	semLabels := make(map[string]string, len(semesters))
	for _, s := range semesters {
		semLabels[s.ID] = s.Label
	}
	examTypes := [][2]string{{"1", "期末考试"}, {"2", "补缓考"}}
	now := time.Now()

	for _, sid := range semIDs {
		lbl := semLabels[sid]
		if lbl == "" {
			lbl = sid
		}
		prevBody := ""
		for _, et := range examTypes {
			path := fmt.Sprintf("stdExamTable.action?method=examTable&semester.id=%s&examType.id=%s", url.QueryEscape(sid), et[0])
			st, body, err := c.get(ctx, path, "stdExamTable.action?method=index", 220*time.Millisecond)
			if err != nil || st != 200 || isLoginHTML(body) {
				continue
			}
			// NXU EAMS often ignores examType.id=2 and returns the identical 期末考试 HTML; skip duplicate body.
			if prevBody != "" && body == prevBody {
				continue
			}
			prevBody = body
			items = append(items, ParseNXUExamTable(body, lbl, et[1], now)...)
		}
	}

	if report != nil {
		report(62, "正在读取四六级与校外考试成绩…", "Loading CET-4/6 & external tests…")
	}

	extRegs := make([]ExternalRegistration, 0)
	cetScores := make([]ranking.CETScore, 0)
	stExt, extBody, err := c.get(ctx, "stdOtherExamSignUp.action", "index.action", 220*time.Millisecond)
	if err == nil && stExt == 200 && !isLoginHTML(extBody) {
		extRegs, cetScores = ParseExternalExamsHTML(extBody)
	}

	items = RefreshAndSortExams(items, now)

	return ExamsData{
		Items:                 items,
		ExternalRegistrations: extRegs,
		CETScores:             cetScores,
	}
}

func (c *Client) fetchGrades(ctx context.Context, currentSemID string, cetScores []ranking.CETScore) GradesData {
	if cetScores == nil {
		cetScores = []ranking.CETScore{}
	}
	form := url.Values{}
	form.Set("semesterId", currentSemID)
	st, body, err := c.postForm(ctx, "personGrade.action?method=historyCourseGrade", form, "personGrade.action", 220*time.Millisecond)
	if err != nil || st != 200 || isLoginHTML(body) {
		return GradesData{
			Summary:       GradeSummary{},
			SemesterTrend: []SemesterTrendItem{},
			CETScores:     cetScores,
			Items:         []ranking.GradeItem{},
		}
	}

	parsed := ParseNXUGradesHTML(body)
	parsed.CETScores = cetScores

	if currentSemID != "" {
		stCur, curBody, cerr := c.postForm(ctx, "personGrade.action?method=search", form, "personGrade.action", 220*time.Millisecond)
		if cerr == nil && stCur == 200 && !isLoginHTML(curBody) {
			curParsed := ParseNXUGradesHTML(curBody)
			seen := make(map[string]struct{}, len(parsed.Items))
			for _, it := range parsed.Items {
				idPart := it.CourseSeq
				if idPart == "" {
					idPart = it.CourseCode
				}
				seen[idPart+"\x00"+it.Semester] = struct{}{}
			}
			merged := false
			for _, it := range curParsed.Items {
				idPart := it.CourseSeq
				if idPart == "" {
					idPart = it.CourseCode
				}
				k := idPart + "\x00" + it.Semester
				if _, ok := seen[k]; !ok {
					parsed.Items = append([]ranking.GradeItem{it}, parsed.Items...)
					seen[k] = struct{}{}
					merged = true
				}
			}
			if merged {
				parsed = FinalizeGradesData(parsed.Items, parsed.SemesterTrend, nil, nil, nil, cetScores)
			}
		}
	}

	return parsed
}

// FetchGradeDetail fetches component score breakdown for one gradeId.
func (c *Client) FetchGradeDetail(ctx context.Context, gradeID string) ([]GradeDetailItem, error) {
	if !reDigitsOnly.MatchString(gradeID) {
		return []GradeDetailItem{}, nil
	}
	st, body, err := c.get(ctx, "personGrade.action?method=detail&gradeId="+gradeID, "personGrade.action?method=historyCourseGrade", 50*time.Millisecond)
	if err != nil {
		return nil, err
	}
	if st != 200 || isLoginHTML(body) {
		return []GradeDetailItem{}, nil
	}
	return ParseGradeDetailHTML(body), nil
}
