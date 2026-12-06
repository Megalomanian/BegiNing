package pool

import (
	"context"
	"errors"
	"sync"
	"time"

	"golang.org/x/sync/singleflight"

	"github.com/Megalomanian/BegiNing/internal/jwgl"
	"github.com/Megalomanian/BegiNing/internal/ranking"
	"github.com/Megalomanian/BegiNing/internal/store"
)

const (
	MinReqGap       = 220 * time.Millisecond
	SyncCooldown    = 15 * time.Second
	IdleKeepalive   = 390 * time.Second
	ActorIdleEvict  = 30 * time.Minute
	fgUpstreamCap   = 32
	bgUpstreamCap   = 6
	fgAcquireWait   = 12 * time.Second
)

var ErrUpstreamBusy = errors.New("upstream EAMS busy, please retry shortly")

// ProgressEvent is pushed over SSE and polled via /api/sync/progress.
type ProgressEvent struct {
	Type    string  `json:"type"`
	Running bool    `json:"running"`
	Percent int     `json:"percent"`
	ZH      string  `json:"zh"`
	EN      string  `json:"en"`
	TS      float64 `json:"ts"`
}

// StudentUpstreamActor serializes EAMS calls per student_id and coalesces concurrent syncs.
type StudentUpstreamActor struct {
	studentID string
	store     *store.PortalStore
	mgr       *UpstreamSessionManager

	stateMu      sync.Mutex
	mu           sync.Mutex
	client       *jwgl.Client
	alive        bool
	lastReqAt    float64
	lastSyncAt   float64
	lastAccessAt time.Time
	hydrated     bool

	sf singleflight.Group

	progressMu    sync.RWMutex
	progressState ProgressEvent
	listeners     map[chan ProgressEvent]struct{}
}

func newStudentActor(studentID string, st *store.PortalStore, mgr *UpstreamSessionManager) *StudentUpstreamActor {
	return &StudentUpstreamActor{
		studentID:    studentID,
		store:        st,
		mgr:          mgr,
		client:       jwgl.NewClient(mgr.baseURL),
		lastAccessAt: time.Now(),
		progressState: ProgressEvent{
			Type:    "progress",
			Running: false,
			Percent: 0,
		},
		listeners: make(map[chan ProgressEvent]struct{}),
	}
}

func (a *StudentUpstreamActor) ProgressState() ProgressEvent {
	a.progressMu.RLock()
	defer a.progressMu.RUnlock()
	return a.progressState
}

func (a *StudentUpstreamActor) SubscribeProgress() chan ProgressEvent {
	ch := make(chan ProgressEvent, 64)
	a.progressMu.Lock()
	a.listeners[ch] = struct{}{}
	cur := a.progressState
	a.progressMu.Unlock()

	if cur.Running {
		select {
		case ch <- cur:
		default:
		}
	}
	return ch
}

func (a *StudentUpstreamActor) UnsubscribeProgress(ch chan ProgressEvent) {
	a.progressMu.Lock()
	delete(a.listeners, ch)
	a.progressMu.Unlock()
}

func (a *StudentUpstreamActor) emitProgress(pct int, zh, en string, running bool) {
	if pct < 0 {
		pct = 0
	} else if pct > 100 {
		pct = 100
	}
	evt := ProgressEvent{
		Type:    "progress",
		Running: running,
		Percent: pct,
		ZH:      zh,
		EN:      en,
		TS:      float64(time.Now().UnixNano()) / 1e9,
	}
	a.progressMu.Lock()
	a.progressState = evt
	for ch := range a.listeners {
		select {
		case ch <- evt:
		default:
		}
	}
	a.progressMu.Unlock()
}

func (a *StudentUpstreamActor) listenerCount() int {
	a.progressMu.RLock()
	n := len(a.listeners)
	a.progressMu.RUnlock()
	return n
}

func (a *StudentUpstreamActor) hydrateIfNeeded(ctx context.Context) (alive bool, lastReqAt, lastSyncAt float64) {
	a.stateMu.Lock()
	a.lastAccessAt = time.Now()
	if a.hydrated {
		alive, lastReqAt, lastSyncAt = a.alive, a.lastReqAt, a.lastSyncAt
		a.stateMu.Unlock()
		return
	}
	a.stateMu.Unlock()

	acct, err := a.store.GetUpstreamAccount(ctx, a.studentID)

	a.stateMu.Lock()
	defer a.stateMu.Unlock()
	if !a.hydrated {
		if err == nil && acct != nil && len(acct.Cookies) > 0 {
			a.client.ImportCookies(acct.Cookies)
			a.alive = acct.UpstreamAlive
			a.lastReqAt = acct.LastUpstreamReqAt
			a.lastSyncAt = acct.LastSyncAt
		}
		a.hydrated = true
	}
	return a.alive, a.lastReqAt, a.lastSyncAt
}

func (a *StudentUpstreamActor) paceLocked(ctx context.Context) error {
	a.stateMu.Lock()
	lastReq := a.lastReqAt
	a.stateMu.Unlock()
	if lastReq <= 0 {
		return nil
	}
	now := float64(time.Now().UnixNano()) / 1e9
	elapsed := time.Duration((now - lastReq) * float64(time.Second))
	if elapsed < MinReqGap {
		t := time.NewTimer(MinReqGap - elapsed)
		defer t.Stop()
		select {
		case <-t.C:
		case <-ctx.Done():
			return ctx.Err()
		}
	}
	return nil
}

func (a *StudentUpstreamActor) persistTouchLocked(ctx context.Context, alive bool, studentName string) {
	a.stateMu.Lock()
	a.alive = alive
	if alive {
		a.lastReqAt = float64(time.Now().UnixNano()) / 1e9
	}
	a.stateMu.Unlock()
	if alive {
		_ = a.store.UpdateUpstreamTouch(ctx, a.studentID, true, a.client.ExportCookies(), studentName)
	} else {
		_ = a.store.UpdateUpstreamTouch(ctx, a.studentID, false, nil, "")
	}
}

// AdoptAuthenticatedClient replaces the shared EAMS client after CAPTCHA login succeeds.
func (a *StudentUpstreamActor) AdoptAuthenticatedClient(ctx context.Context, newClient *jwgl.Client, studentName, rawPassword string) error {
	a.mu.Lock()
	defer a.mu.Unlock()
	a.stateMu.Lock()
	a.client = newClient
	a.alive = true
	a.lastReqAt = float64(time.Now().UnixNano()) / 1e9
	a.lastAccessAt = time.Now()
	a.hydrated = true
	a.stateMu.Unlock()
	return a.store.UpsertUpstreamAccount(ctx, a.studentID, newClient.ExportCookies(), true, studentName, rawPassword)
}

// EnsureAlive verifies the upstream EAMS session and persists updated cookies/status.
func (a *StudentUpstreamActor) EnsureAlive(ctx context.Context, background bool) bool {
	a.hydrateIfNeeded(ctx)
	a.mu.Lock()
	defer a.mu.Unlock()

	if len(a.client.ExportCookies()) == 0 {
		a.persistTouchLocked(ctx, false, "")
		return false
	}

	if background {
		if err := a.mgr.AcquireBackground(ctx); err != nil {
			a.stateMu.Lock()
			al := a.alive
			a.stateMu.Unlock()
			return al
		}
		defer a.mgr.ReleaseBackground()
	} else {
		if err := a.mgr.AcquireForeground(ctx); err != nil {
			a.stateMu.Lock()
			al := a.alive
			a.stateMu.Unlock()
			return al
		}
		defer a.mgr.ReleaseForeground()
	}

	if err := a.paceLocked(ctx); err != nil {
		a.stateMu.Lock()
		al := a.alive
		a.stateMu.Unlock()
		return al
	}
	alive, name := a.client.Keepalive(ctx)
	a.persistTouchLocked(ctx, alive, name)
	return alive
}

// KeepaliveIfIdle pings EAMS only if the account has been idle >= IdleKeepalive.
func (a *StudentUpstreamActor) KeepaliveIfIdle(ctx context.Context) bool {
	alive, lastReq, _ := a.hydrateIfNeeded(ctx)
	now := float64(time.Now().UnixNano()) / 1e9
	if now-lastReq < IdleKeepalive.Seconds() {
		return alive
	}
	return a.EnsureAlive(ctx, true)
}

// Sync runs a singleflight-coalesced EAMS crawl & atomic DB persistence.
func (a *StudentUpstreamActor) Sync(ctx context.Context, force bool) (bool, error) {
	_, _, lastSync := a.hydrateIfNeeded(ctx)

	now := float64(time.Now().UnixNano()) / 1e9
	if !force && lastSync > 0 && (now-lastSync) < SyncCooldown.Seconds() {
		snaps, err := a.store.GetAllSnapshots(ctx, a.studentID)
		if err == nil {
			_, hasGrades := snaps["grades"]
			_, hasProf := snaps["profile"]
			if hasGrades && hasProf {
				a.emitProgress(65, "正在核验最新缓存快照…", "Checking recent snapshot…", true)
				time.Sleep(80 * time.Millisecond)
				a.emitProgress(100, "已是最新数据", "Already up to date", false)
				return true, nil
			}
		}
	}

	v, err, _ := a.sf.Do("sync", func() (any, error) {
		sctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 90*time.Second)
		defer cancel()

		a.emitProgress(4, "准备连接宁大教务系统…", "Preparing EAMS sync…", true)

		a.hydrateIfNeeded(sctx)
		a.mu.Lock()
		defer a.mu.Unlock()

		if len(a.client.ExportCookies()) == 0 {
			a.persistTouchLocked(sctx, false, "")
			a.emitProgress(0, "", "", false)
			return false, jwgl.ErrUpstreamExpired
		}

		if err := a.mgr.AcquireForeground(sctx); err != nil {
			a.emitProgress(0, "", "", false)
			return false, err
		}
		if err := a.paceLocked(sctx); err != nil {
			a.mgr.ReleaseForeground()
			a.emitProgress(0, "", "", false)
			return false, err
		}

		bundle, crawlErr := a.client.DiscoverAndSyncAll(sctx, a.studentID, func(pct int, zh, en string) {
			a.emitProgress(pct, zh, en, true)
		})
		a.mgr.ReleaseForeground()

		if crawlErr != nil {
			if errors.Is(crawlErr, jwgl.ErrUpstreamExpired) {
				a.persistTouchLocked(sctx, false, "")
			}
			a.emitProgress(0, "", "", false)
			return false, crawlErr
		}

		a.emitProgress(76, "正在保存课程与成绩快照…", "Saving academic snapshots…", true)

		semID := bundle.CurrentSemesterID
		if semID == "" {
			semID = "default"
		}
		sections := map[string]any{
			"profile":             bundle.Profile,
			"semesters":           bundle.Semesters,
			"current_semester_id": bundle.CurrentSemesterID,
			"timetable:" + semID:  bundle.Timetable,
			"timetable:latest":    bundle.Timetable,
			"exams":               bundle.Exams,
			"grades":              bundle.Grades,
		}
		profIn := ranking.ProfileInput{
			College:   bundle.Profile.College,
			Major:     bundle.Profile.Major,
			Direction: bundle.Profile.Direction,
			GradeYear: bundle.Profile.GradeYear,
		}
		gradesIn := ranking.GradesInput{
			CETScores: bundle.Grades.CETScores,
			Items:     bundle.Grades.Items,
		}
		examsIn := &ranking.ExamsInput{CETScores: bundle.Exams.CETScores}

		if err := a.store.SaveSyncBundle(
			sctx,
			a.studentID,
			bundle.Profile.Name,
			a.client.ExportCookies(),
			sections,
			profIn,
			gradesIn,
			examsIn,
		); err != nil {
			a.emitProgress(0, "", "", false)
			return false, err
		}

		a.emitProgress(92, "正在核验各学期课表快照…", "Verifying semester caches…", true)
		nowTS := float64(time.Now().UnixNano()) / 1e9
		a.stateMu.Lock()
		a.alive = true
		a.lastReqAt = nowTS
		a.lastSyncAt = nowTS
		a.lastAccessAt = time.Now()
		a.stateMu.Unlock()

		a.emitProgress(100, "数据同步完成", "Sync complete", false)
		return false, nil
	})
	if err != nil {
		return false, err
	}
	cached, _ := v.(bool)
	return cached, nil
}

// FetchSemesterTimetable fetches one semester timetable on demand and caches it.
func (a *StudentUpstreamActor) FetchSemesterTimetable(ctx context.Context, semesterID, stdIDs, classIDs string) (jwgl.TimetableData, error) {
	a.hydrateIfNeeded(ctx)
	a.mu.Lock()
	defer a.mu.Unlock()

	if len(a.client.ExportCookies()) == 0 {
		a.persistTouchLocked(ctx, false, "")
		return jwgl.TimetableData{}, jwgl.ErrUpstreamExpired
	}
	if err := a.mgr.AcquireForeground(ctx); err != nil {
		return jwgl.TimetableData{}, err
	}
	defer a.mgr.ReleaseForeground()

	if err := a.paceLocked(ctx); err != nil {
		return jwgl.TimetableData{}, err
	}
	alive, _ := a.client.Keepalive(ctx)
	if !alive {
		a.persistTouchLocked(ctx, false, "")
		return jwgl.TimetableData{}, jwgl.ErrUpstreamExpired
	}
	data := a.client.FetchSemesterTimetable(ctx, semesterID, stdIDs, classIDs)
	_ = a.store.SaveSnapshot(ctx, a.studentID, "timetable:"+semesterID, data)
	a.persistTouchLocked(ctx, true, "")
	return data, nil
}

// FetchGradeDetail fetches component score breakdown for one gradeId.
func (a *StudentUpstreamActor) FetchGradeDetail(ctx context.Context, gradeID string) ([]jwgl.GradeDetailItem, error) {
	a.hydrateIfNeeded(ctx)
	a.mu.Lock()
	defer a.mu.Unlock()

	if len(a.client.ExportCookies()) == 0 {
		a.persistTouchLocked(ctx, false, "")
		return nil, jwgl.ErrUpstreamExpired
	}
	if err := a.mgr.AcquireForeground(ctx); err != nil {
		return nil, err
	}
	defer a.mgr.ReleaseForeground()

	if err := a.paceLocked(ctx); err != nil {
		return nil, err
	}
	det, err := a.client.FetchGradeDetail(ctx, gradeID)
	if err != nil {
		return nil, err
	}
	if len(det) == 0 {
		alive, _ := a.client.Keepalive(ctx)
		if !alive {
			a.persistTouchLocked(ctx, false, "")
			return nil, jwgl.ErrUpstreamExpired
		}
		return det, nil
	}
	_ = a.store.SaveSnapshot(ctx, a.studentID, "grade_detail:"+gradeID, det)
	a.persistTouchLocked(ctx, true, "")
	return det, nil
}

// UpstreamSessionManager manages per-student actors and two-tier global upstream concurrency.
type UpstreamSessionManager struct {
	store   *store.PortalStore
	baseURL string

	mu     sync.Mutex
	actors map[string]*StudentUpstreamActor

	fgSem chan struct{}
	bgSem chan struct{}
}

func NewUpstreamSessionManager(st *store.PortalStore, baseURL string) *UpstreamSessionManager {
	if baseURL == "" {
		baseURL = jwgl.DefaultBaseURL
	}
	return &UpstreamSessionManager{
		store:   st,
		baseURL: baseURL,
		actors:  make(map[string]*StudentUpstreamActor),
		fgSem:   make(chan struct{}, fgUpstreamCap),
		bgSem:   make(chan struct{}, bgUpstreamCap),
	}
}

func (m *UpstreamSessionManager) AcquireForeground(ctx context.Context) error {
	t := time.NewTimer(fgAcquireWait)
	defer t.Stop()
	select {
	case m.fgSem <- struct{}{}:
		return nil
	case <-t.C:
		return ErrUpstreamBusy
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (m *UpstreamSessionManager) ReleaseForeground() {
	<-m.fgSem
}

func (m *UpstreamSessionManager) AcquireBackground(ctx context.Context) error {
	select {
	case m.bgSem <- struct{}{}:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (m *UpstreamSessionManager) ReleaseBackground() {
	<-m.bgSem
}

func (m *UpstreamSessionManager) GetActor(studentID string) *StudentUpstreamActor {
	sid := studentID
	m.mu.Lock()
	defer m.mu.Unlock()
	actor, ok := m.actors[sid]
	if !ok {
		actor = newStudentActor(sid, m.store, m)
		m.actors[sid] = actor
	}
	actor.stateMu.Lock()
	actor.lastAccessAt = time.Now()
	actor.stateMu.Unlock()
	return actor
}

func (m *UpstreamSessionManager) DropActor(studentID string) {
	m.mu.Lock()
	delete(m.actors, studentID)
	m.mu.Unlock()
}

// WarmBoot asynchronously verifies persisted active sessions using bounded background workers.
func (m *UpstreamSessionManager) WarmBoot(ctx context.Context) {
	accts, err := m.store.ListActiveUpstreamStudentIDs(ctx)
	if err != nil || len(accts) == 0 {
		return
	}
	var wg sync.WaitGroup
	workerCh := make(chan string, len(accts))
	for _, a := range accts {
		workerCh <- a.StudentID
	}
	close(workerCh)

	workers := bgUpstreamCap
	if len(accts) < workers {
		workers = len(accts)
	}
	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for sid := range workerCh {
				if ctx.Err() != nil {
					return
				}
				m.GetActor(sid).EnsureAlive(ctx, true)
			}
		}()
	}
	wg.Wait()
}

// SweepIdleKeepalive pings idle active accounts (>= 6.5m) and evicts stale dead actors from memory.
func (m *UpstreamSessionManager) SweepIdleKeepalive(ctx context.Context) {
	accts, err := m.store.ListActiveUpstreamStudentIDs(ctx)
	if err == nil {
		now := float64(time.Now().UnixNano()) / 1e9
		var wg sync.WaitGroup
		sem := make(chan struct{}, bgUpstreamCap)
		for _, a := range accts {
			if ctx.Err() != nil {
				break
			}
			if now-a.LastUpstreamReqAt < IdleKeepalive.Seconds() {
				continue
			}
			wg.Add(1)
			sem <- struct{}{}
			go func(sid string) {
				defer wg.Done()
				defer func() { <-sem }()
				if ctx.Err() != nil {
					return
				}
				m.GetActor(sid).KeepaliveIfIdle(ctx)
			}(a.StudentID)
		}
		wg.Wait()
	}

	// Evict dead & unsubscribed idle actors to cap memory over months of uptime
	m.mu.Lock()
	nowTime := time.Now()
	for sid, actor := range m.actors {
		if actor.listenerCount() > 0 {
			continue
		}
		if actor.mu.TryLock() {
			actor.stateMu.Lock()
			idleLong := nowTime.Sub(actor.lastAccessAt) > ActorIdleEvict
			dead := !actor.alive
			actor.stateMu.Unlock()
			if dead && idleLong {
				delete(m.actors, sid)
			}
			actor.mu.Unlock()
		}
	}
	m.mu.Unlock()
}
