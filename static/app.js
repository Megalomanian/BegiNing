(function () {
  const CACHE_KEY = "nxu_dashboard_cache_v4";
  const TOKEN_KEY = "nxu_portal_token_v4";

  const I18N = {
    zh: {
      "login.title": "欢迎宁来",
      "login.subtitle": "清爽查看课程表、考试日程与历年成绩 · 一次登录永久直达看板",
      "login.studentId": "学号",
      "login.password": "教务密码",
      "login.captcha": "图形验证码",
      "login.captchaHint": "点击右侧图片可刷新验证码（人工看图输入）",
      "login.fastAttachHint": "● 服务端已保持该学号的教务会话，输入密码即可直接共享接入（免验证码）",
      "login.useCaptcha": "改用验证码重登",
      "login.submit": "登录并进入数据看板",
      "login.submitting": "正在验证并同步教务数据…",
      "login.persistNote": "同账号多设备共享唯一教务源站会话（不互踢、免重复验证码），空闲 6.5 分钟智能发送心跳保活。",
      "app.brand": "欢迎宁来",
      "app.logout": "退出",
      "app.reconnect": "重连教务源站",
      "app.syncNow": "同步最新数据",
      "app.syncing": "同步中…",
      "sync.starting": "准备连接宁大教务系统…",
      "sync.verifying": "正在验证账号与验证码…",
      "sync.verified": "验证通过，正在拉取教务数据…",
      "sync.loadingSnap": "已接入共享会话，正在加载数据看板…",
      "sync.fetchingSem": "正在拉取该学期课程表…",
      "sync.done": "✓ 数据同步完成",
      "app.onlineAlive": "共享保活 · 源站在线",
      "app.onlineAliveMulti": "共享保活 · {n} 端在线",
      "app.cachedOnly": "本地快照 · 点击重连",
      "nav.overview": "数据看板",
      "nav.timetable": "课程表",
      "nav.exams": "考试日程",
      "nav.grades": "历年成绩",
      "nav.ranking": "保研排名",
      "rank.title": "同专业保研学业名次",
      "rank.sub": "严格按「同年级 · 同专业 · 同专业方向」独立核算核心课程加权均分，严格隐私隔离",
      "rank.stripTitle": "同专业保研学业排名",
      "rank.viewDetail": "查看测算明细 →",
      "rank.posFmt": "第 {pos} 名",
      "rank.recordedFmt": "当前本方向已收录 {n} 人",
      "rank.officialFmt": "专业核定 {m} 人",
      "rank.topPct": "前 {p}%",
      "rank.coreAvg": "核心课程加权均分",
      "rank.coreAvgNote": "剔除通识教育选修课/公选课",
      "rank.score92": "折算推免学业分 (×92%)",
      "rank.score92Note": "满分 92.000 · 不含附加分",
      "rank.coreGpa": "核心课程平均绩点",
      "rank.coreGpaNote": "均分相同时第二排序依据",
      "rank.coreScope": "纳入核算学分 / 门数",
      "rank.exclCount": "已自动剔除 {n} 门通识选修课",
      "rank.noExcl": "成绩单中无通识选修课需剔除",
      "rank.zone30Label": "前 30% 推免参考线",
      "rank.eligTitle": "宁大推免基本学业条件自检（仅本人可见）",
      "rank.eligGpa": "核心课程平均学分绩点 ≥ 2.8",
      "rank.eligPass": "必修课与学科基础课无不及格",
      "rank.eligCet4": "全国大学英语四级 (CET-4) ≥ 425",
      "rank.ok": "✓ 已达标",
      "rank.warn": "⚠ 未达标",
      "rank.cetNone": "暂未读取到四级成绩",
      "rank.exclTitle": "本人已剔除的通识教育选修课明细",
      "rank.privacyNote": "严格隐私保护：每个账号仅可查询本人在同年级、同专业、同专业方向池内的名次位置与收录总人数，服务端绝不向任何前端返回他人的姓名、学号或具体分数。",
      "rank.adminBtn": "管理员导入基准名单",
      "rank.unavailable": "暂无已出分核心课程数据，同步成绩单后自动生成保研学业排名。",
      "greet.lateNight": "夜深了",
      "greet.morning": "早上好",
      "greet.forenoon": "上午好",
      "greet.noon": "中午好",
      "greet.afternoon": "下午好",
      "greet.evening": "晚上好",
      "theme.system": "主题：跟随系统（点击切换）",
      "theme.light": "主题：浅色模式（点击切换）",
      "theme.dark": "主题：深色模式（点击切换）",
      "overview.sub": "最近同步：",
      "overview.kpiGpa": "官方平均绩点",
      "overview.kpiAvg": "加权平均分",
      "overview.kpiCredits": "已获总学分",
      "overview.kpiCourses": "本学期课程门次",
      "overview.todayClasses": "今日课程",
      "overview.viewFullTimetable": "查看完整课表 →",
      "overview.viewTranscript": "完整成绩单 →",
      "overview.noClassToday": "今天没有排课，享受自在的一天吧。",
      "overview.upcomingExams": "考试与等级成绩",
      "overview.viewAllExams": "查看详情 →",
      "overview.noExams": "教务处暂未公布本学期考场安排",
      "timetable.title": "我的课程表",
      "timetable.sub": "按宁大校历精准对齐每日日期，支持左右滑动、胶囊点选与键盘切换周次",
      "timetable.allWeeks": "全部教学周",
      "timetable.shortAll": "全部",
      "timetable.weekN": "第 {n} 周",
      "timetable.shortW": "{n}周",
      "timetable.curWeekN": "第 {n} 周（本周）",
      "timetable.shortCurW": "{n}周·本周",
      "timetable.jumpCurrent": "回到本周",
      "timetable.swipeHint": "⇄ 左右滑动课表、点击上方周次胶囊或按键盘 ← → 键可切换教学周",
      "timetable.todayTag": "今天",
      "timetable.gridView": "周网格",
      "timetable.listView": "课程列表",
      "timetable.empty": "该周没有排课（可左右滑动切换其他周，或切至「全部教学周」查看）。",
      "timetable.colCourse": "课程名称",
      "timetable.colTeacher": "任课教师",
      "timetable.colTime": "星期 / 节次",
      "timetable.colWeeks": "教学周次",
      "timetable.colRoom": "上课教室",
      "timetable.periodUnit": "节",
      "exams.title": "考试日程与等级成绩",
      "exams.sub": "期末考场座位、倒计时及四六级/普通话考试记录",
      "exams.courseExamsTitle": "课程期末 / 补缓考安排",
      "exams.externalTitle": "四六级与校外考试记录",
      "exams.filterAll": "全部",
      "exams.filterUpcoming": "待考",
      "exams.filterPast": "已结束",
      "exams.empty": "教务处暂未发布本学期考场安排（公布后点击右上角「同步最新数据」即可拉取）。",
      "exams.date": "考试日期",
      "exams.time": "考试时间",
      "exams.room": "考场教室",
      "exams.seat": "座位号",
      "exams.today": "今天考试",
      "exams.inDays": "还有 {n} 天",
      "exams.done": "已结束",
      "exams.extSubject": "考试科目",
      "exams.extScoreOrTime": "成绩 / 时间",
      "exams.extSem": "学期 / 报名时间",
      "grades.title": "历年成绩单",
      "grades.sub": "自动汇总官方绩点、加权均分与各学期走势，点击行可看平时/期末分项",
      "grades.semesterTrend": "各学期绩点与加权均分走势",
      "grades.chartClickHint": "点击折线上的任意学期节点，可同步筛选下方成绩明细（再次点击取消）",
      "grades.legendGpa": "平均绩点 (GPA)",
      "grades.legendAvg": "加权均分",
      "grades.allSemesters": "全部学年学期",
      "grades.allCategories": "全部课程类别",
      "grades.searchPlaceholder": "搜索课程名称或代码…",
      "grades.arithAvg": "算术平均分",
      "grades.passedCount": "通过课程",
      "grades.colSemester": "学年学期",
      "grades.colName": "课程名称",
      "grades.colCategory": "课程类别",
      "grades.colCredits": "学分",
      "grades.colScore": "总评成绩",
      "grades.colGpa": "绩点",
      "grades.empty": "暂无符合筛选条件的成绩记录。",
      "grades.showingCount": "共 {n} 门课程",
      "grades.clickRowHint": "✦ 点击任意课程行可查看平时成绩、期末成绩等分项明细",
      "grades.detailLoading": "正在读取分项成绩…",
      "grades.detailEmpty": "该课程暂无分项成绩明细。",
      "grades.detailKind": "成绩分项",
      "grades.detailMode": "记分方式",
      "grades.detailScore": "分数",
      "grades.detailStatus": "状态",
      "reconnect.title": "重连宁大教务源站",
      "reconnect.desc": "教务源站会话因学校维护已重置。输入密码与验证码即可恢复实时同步并继续后台保活。",
      "reconnect.submit": "重新连接并同步",
      "meta.authorPrefix": "作者",
      "days": ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    },
    en: {
      "login.title": "BegiNing",
      "login.subtitle": "欢迎宁来 · Lightweight NXU Academic Dashboard",
      "login.studentId": "Student ID",
      "login.password": "EAMS Password",
      "login.captcha": "Verification Code",
      "login.captchaHint": "Click image to refresh CAPTCHA (manual entry)",
      "login.fastAttachHint": "● Active EAMS session found on server — enter password to attach directly (no CAPTCHA)",
      "login.useCaptcha": "Use CAPTCHA instead",
      "login.submit": "Sign in & Open Dashboard",
      "login.submitting": "Verifying & syncing academic data…",
      "login.persistNote": "All your devices share a single server-side EAMS session without kicking each other out, with smart idle keep-alive.",
      "app.brand": "BegiNing",
      "app.logout": "Sign out",
      "app.reconnect": "Reconnect EAMS",
      "app.syncNow": "Sync Now",
      "app.syncing": "Syncing…",
      "sync.starting": "Connecting to NXU EAMS…",
      "sync.verifying": "Verifying credentials…",
      "sync.verified": "Verified — syncing academic data…",
      "sync.loadingSnap": "Shared session attached — loading dashboard…",
      "sync.fetchingSem": "Fetching semester timetable…",
      "sync.done": "✓ Sync complete",
      "app.onlineAlive": "Shared EAMS · Live",
      "app.onlineAliveMulti": "Shared EAMS · {n} online",
      "app.cachedOnly": "Cached Mode · Reconnect",
      "nav.overview": "Dashboard",
      "nav.timetable": "Timetable",
      "nav.exams": "Exams",
      "nav.grades": "Transcript",
      "nav.ranking": "Ranking",
      "rank.title": "Cohort Academic Ranking",
      "rank.sub": "Core-course credit-weighted ranking strictly within your Grade · Major · Direction cohort",
      "rank.stripTitle": "Cohort Academic Rank",
      "rank.viewDetail": "View breakdown →",
      "rank.posFmt": "#{pos}",
      "rank.recordedFmt": "{n} recorded in cohort",
      "rank.officialFmt": "Cohort size {m}",
      "rank.topPct": "Top {p}%",
      "rank.coreAvg": "Core Weighted Mean",
      "rank.coreAvgNote": "Excludes general electives",
      "rank.score92": "Academic Score (×92%)",
      "rank.score92Note": "Max 92.000 · Excludes bonus",
      "rank.coreGpa": "Core Course GPA",
      "rank.coreGpaNote": "Tie-breaker metric",
      "rank.coreScope": "Counted Credits / Courses",
      "rank.exclCount": "{n} general elective(s) excluded",
      "rank.noExcl": "0 general electives excluded",
      "rank.zone30Label": "Top 30% Reference Zone",
      "rank.eligTitle": "NXU Basic Eligibility Self-Check (Private)",
      "rank.eligGpa": "Core Course GPA ≥ 2.8",
      "rank.eligPass": "No Failed Compulsory Courses",
      "rank.eligCet4": "CET-4 Score ≥ 425",
      "rank.ok": "✓ Met",
      "rank.warn": "⚠ Below threshold",
      "rank.cetNone": "No CET-4 record yet",
      "rank.exclTitle": "Your Excluded General Elective Courses",
      "rank.privacyNote": "Strict Privacy Isolation: You can only view your own rank within your exact Grade · Major · Direction cohort. Peer names, IDs, and scores are never transmitted by the server.",
      "rank.adminBtn": "Admin Baseline Import",
      "rank.unavailable": "No graded core courses yet. Sync your transcript to compute cohort ranking.",
      "greet.lateNight": "Up late",
      "greet.morning": "Good morning",
      "greet.forenoon": "Good morning",
      "greet.noon": "Good afternoon",
      "greet.afternoon": "Good afternoon",
      "greet.evening": "Good evening",
      "theme.system": "Theme: Follow System (click to cycle)",
      "theme.light": "Theme: Light (click to cycle)",
      "theme.dark": "Theme: Dark (click to cycle)",
      "overview.sub": "Last synced: ",
      "overview.kpiGpa": "Official GPA",
      "overview.kpiAvg": "Weighted Average",
      "overview.kpiCredits": "Earned Credits",
      "overview.kpiCourses": "Active Course Slots",
      "overview.todayClasses": "Today's Schedule",
      "overview.viewFullTimetable": "Full timetable →",
      "overview.viewTranscript": "Full transcript →",
      "overview.noClassToday": "No classes scheduled today. Enjoy your day.",
      "overview.upcomingExams": "Exams & Standardized Scores",
      "overview.viewAllExams": "View details →",
      "overview.noExams": "No final exam rooms published by NXU yet",
      "timetable.title": "Course Timetable",
      "timetable.sub": "Exact calendar dates per weekday · Swipe, click pills, or press ← → to switch weeks",
      "timetable.allWeeks": "All Weeks",
      "timetable.shortAll": "All",
      "timetable.weekN": "Week {n}",
      "timetable.shortW": "W{n}",
      "timetable.curWeekN": "Week {n} (Current)",
      "timetable.shortCurW": "W{n}·Now",
      "timetable.jumpCurrent": "This Week",
      "timetable.swipeHint": "⇄ Swipe left/right on timetable, tap week pills, or use ← → arrow keys to switch weeks",
      "timetable.todayTag": "Today",
      "timetable.gridView": "Weekly Grid",
      "timetable.listView": "Course List",
      "timetable.empty": "No classes scheduled for this week (swipe to another week or select All Weeks).",
      "timetable.colCourse": "Course",
      "timetable.colTeacher": "Instructor",
      "timetable.colTime": "Day / Period",
      "timetable.colWeeks": "Weeks",
      "timetable.colRoom": "Classroom",
      "timetable.periodUnit": "P",
      "exams.title": "Exams & Standardized Tests",
      "exams.sub": "Final exam rooms, seat numbers, and CET-4/6 & Mandarin records",
      "exams.courseExamsTitle": "Course Final / Makeup Exams",
      "exams.externalTitle": "CET-4/6 & External Test Records",
      "exams.filterAll": "All",
      "exams.filterUpcoming": "Upcoming",
      "exams.filterPast": "Completed",
      "exams.empty": "Final exam rooms for this semester have not been posted yet. Click Sync Now once announced.",
      "exams.date": "Date",
      "exams.time": "Time",
      "exams.room": "Room",
      "exams.seat": "Seat",
      "exams.today": "Today",
      "exams.inDays": "In {n}d",
      "exams.done": "Completed",
      "exams.extSubject": "Test Name",
      "exams.extScoreOrTime": "Score / Time",
      "exams.extSem": "Term / Registered At",
      "grades.title": "Academic Transcript",
      "grades.sub": "Official GPA, weighted mean, and semester progression · Click any row for breakdown",
      "grades.semesterTrend": "Semester GPA & Weighted Mean Progression",
      "grades.chartClickHint": "Click any semester node on the chart to filter the transcript table below",
      "grades.legendGpa": "GPA",
      "grades.legendAvg": "Weighted Mean",
      "grades.allSemesters": "All Semesters",
      "grades.allCategories": "All Categories",
      "grades.searchPlaceholder": "Filter by course name or code…",
      "grades.arithAvg": "Arithmetic Mean",
      "grades.passedCount": "Passed",
      "grades.colSemester": "Semester",
      "grades.colName": "Course",
      "grades.colCategory": "Category",
      "grades.colCredits": "Credits",
      "grades.colScore": "Final Score",
      "grades.colGpa": "GPA",
      "grades.empty": "No transcript records match your filter.",
      "grades.showingCount": "{n} courses",
      "grades.clickRowHint": "✦ Click any course row to view regular / final exam score breakdown",
      "grades.detailLoading": "Loading score breakdown…",
      "grades.detailEmpty": "No sub-score breakdown available for this course.",
      "grades.detailKind": "Component",
      "grades.detailMode": "Scale",
      "grades.detailScore": "Score",
      "grades.detailStatus": "Status",
      "reconnect.title": "Reconnect NXU EAMS",
      "reconnect.desc": "The upstream EAMS session was reset by university maintenance. Enter your password and CAPTCHA to resume live sync.",
      "reconnect.submit": "Reconnect & Sync",
      "meta.authorPrefix": "By",
      "days": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
  };

  const DEFAULT_BELL = {
    "1": ["08:00", "08:45"],
    "2": ["08:55", "09:40"],
    "3": ["10:00", "10:45"],
    "4": ["10:55", "11:40"],
    "5": ["14:00", "14:45"],
    "6": ["14:55", "15:40"],
    "7": ["16:00", "16:45"],
    "8": ["16:55", "17:40"],
    "9": ["19:00", "19:45"],
    "10": ["19:55", "20:40"],
    "11": ["20:50", "21:35"],
    "12": ["21:45", "22:30"],
  };

  const sysDarkMql =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");

  function resolveEffectiveTheme(pref) {
    if (pref === "dark") return "dark";
    if (pref === "light") return "light";
    return sysDarkMql && sysDarkMql.matches ? "dark" : "light";
  }

  const state = {
    lang: localStorage.getItem("nxu_lang") || "zh",
    themePref: localStorage.getItem("nxu_theme_pref") || "system",
    theme: resolveEffectiveTheme(localStorage.getItem("nxu_theme_pref") || "system"),
    tab: "overview",
    ttMode: "grid",
    selectedWeek: null,
    ttAnimDir: "",
    selectedSemester: "",
    examFilter: "all",
    gradeSem: "all",
    gradeCat: "all",
    gradeQuery: "",
    challengeId: "",
    modalChallengeId: "",
    fastAttachAvailable: false,
    forceManualCaptcha: false,
    precheckSeq: 0,
    dashboard: null,
  };

  function apiFetch(url, options) {
    const opts = Object.assign({}, options || {});
    opts.headers = Object.assign({}, opts.headers || {});
    const backupTok = localStorage.getItem(TOKEN_KEY);
    if (backupTok) {
      opts.headers["X-Portal-Token"] = backupTok;
    }
    return fetch(url, opts);
  }

  function t(key, vars) {
    let s = (I18N[state.lang] && I18N[state.lang][key]) || I18N.zh[key] || key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        s = s.replace(`{${k}}`, vars[k]);
      });
    }
    return s;
  }

  function esc(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTime(ts) {
    if (!ts) return "—";
    const d = new Date(ts * 1000);
    return d.toLocaleString(state.lang === "zh" ? "zh-CN" : "en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function parseIsoDateLocal(iso) {
    if (!iso) return null;
    const parts = iso.split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function addDays(baseDate, days) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
    d.setDate(d.getDate() + days);
    return d;
  }

  function fmtMonthDay(d) {
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${m}/${day}`;
  }

  function fmtIsoLocal(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function applyDashboardPayload(data) {
    if (!data) return;
    if (data.portal_token) {
      localStorage.setItem(TOKEN_KEY, data.portal_token);
    }
    state.dashboard = data;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch (e) {}

    if (!state.selectedSemester) {
      state.selectedSemester =
        data.current_semester_id || (data.semesters && data.semesters[0] && data.semesters[0].id) || "";
    }
    if (state.selectedWeek === null) {
      state.selectedWeek = (data.timetable && data.timetable.current_week) || 1;
    }
  }

  function applyThemeAndLang() {
    state.theme = resolveEffectiveTheme(state.themePref);
    document.documentElement.setAttribute("data-theme", state.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", state.theme === "dark" ? "#1B1A17" : "#FAF8F3");
    }
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    const nextLangLabel = state.lang === "zh" ? "EN" : "中文";
    const themeIcon =
      state.themePref === "system" ? "◐" : state.themePref === "light" ? "☀" : "☾";
    const themeTitle = t(`theme.${state.themePref}`);

    document.getElementById("langToggleBtn").textContent = nextLangLabel;
    document.getElementById("sideLangBtn").textContent = nextLangLabel;
    ["themeToggleBtn", "sideThemeBtn"].forEach((id) => {
      const btn = document.getElementById(id);
      btn.textContent = themeIcon;
      btn.title = themeTitle;
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    const searchEl = document.getElementById("gradeSearchInput");
    if (searchEl) searchEl.placeholder = t("grades.searchPlaceholder");

    if (state.dashboard) {
      renderAll();
    }
  }

  async function loadCaptcha(isModal) {
    const imgEl = document.getElementById(isModal ? "modalCaptchaImg" : "captchaImg");
    imgEl.style.opacity = "0.35";
    try {
      const res = await fetch("/api/auth/captcha", { cache: "no-store" });
      const data = await res.json();
      if (data.ok) {
        if (isModal) state.modalChallengeId = data.challenge_id;
        else state.challengeId = data.challenge_id;
        imgEl.src = data.image;
      }
    } catch (e) {
      console.error(e);
    } finally {
      imgEl.style.opacity = "1";
    }
  }

  async function checkBoot() {
    applyThemeAndLang();
    const savedSid = localStorage.getItem("nxu_last_sid") || "";
    if (savedSid) document.getElementById("usernameInput").value = savedSid;

    // 1. Instant 0ms render from local snapshot if available -> opens straight to dashboard!
    const rawCache = localStorage.getItem(CACHE_KEY);
    if (rawCache) {
      try {
        const cached = JSON.parse(rawCache);
        applyDashboardPayload(cached);
        showAppView();
      } catch (e) {}
    }

    // 2. Background verify & refresh dashboard (auto-renews 400-day cookie + 10-year server session)
    try {
      const res = await apiFetch("/api/dashboard", { cache: "no-store" });
      if (res.ok) {
        const fresh = await res.json();
        // Preserve currently viewed semester if user switched it
        if (
          state.selectedSemester &&
          fresh.timetables_by_sem &&
          fresh.timetables_by_sem[state.selectedSemester]
        ) {
          fresh.timetable = fresh.timetables_by_sem[state.selectedSemester];
        }
        applyDashboardPayload(fresh);
        showAppView();
        return;
      }
      if (res.status === 401) {
        localStorage.removeItem(CACHE_KEY);
        localStorage.removeItem(TOKEN_KEY);
        showLoginView();
      }
    } catch (e) {
      if (!state.dashboard) {
        showLoginView();
      }
    }
  }

  function syncFastAttachUI(loadCapWhenHidden) {
    const banner = document.getElementById("fastAttachBanner");
    const capGroup = document.getElementById("captchaFieldGroup");
    const capInput = document.getElementById("captchaInput");
    const useFast = state.fastAttachAvailable && !state.forceManualCaptcha;

    if (useFast) {
      banner.classList.remove("hidden");
      capGroup.classList.add("hidden");
      capInput.required = false;
      capInput.value = "";
    } else {
      banner.classList.add("hidden");
      capGroup.classList.remove("hidden");
      capInput.required = true;
      if (loadCapWhenHidden || !state.challengeId) {
        loadCaptcha(false);
      }
    }
  }

  async function checkFastAttach(rawSid, ensureCapFallback) {
    const sid = (rawSid || "").trim();
    const seq = ++state.precheckSeq;
    if (!sid || sid.length < 5) {
      state.fastAttachAvailable = false;
      syncFastAttachUI(ensureCapFallback);
      return;
    }
    try {
      const r = await fetch(`/api/auth/precheck?student_id=${encodeURIComponent(sid)}`, {
        cache: "no-store",
      });
      const d = await r.json();
      if (seq !== state.precheckSeq) return;
      state.fastAttachAvailable = Boolean(d && d.can_fast_attach);
    } catch (e) {
      if (seq !== state.precheckSeq) return;
      state.fastAttachAvailable = false;
    }
    syncFastAttachUI(ensureCapFallback);
  }

  function showLoginView() {
    document.getElementById("appView").classList.add("hidden");
    document.getElementById("floatingControls").classList.remove("hidden");
    document.getElementById("loginView").classList.remove("hidden");
    state.forceManualCaptcha = false;
    const curSid = document.getElementById("usernameInput").value;
    checkFastAttach(curSid, true);
  }

  function showAppView() {
    document.getElementById("loginView").classList.add("hidden");
    document.getElementById("floatingControls").classList.add("hidden");
    document.getElementById("appView").classList.remove("hidden");
    renderAll();
  }

  async function fetchDashboard() {
    const res = await apiFetch("/api/dashboard", { cache: "no-store" });
    if (res.status === 401) {
      showLoginView();
      return;
    }
    const data = await res.json();
    applyDashboardPayload(data);
  }

  function populateControls() {
    const d = state.dashboard;
    if (!d) return;

    const semSel = document.getElementById("semesterSelect");
    const sems = d.semesters || [];
    semSel.innerHTML = sems
      .map(
        (s) =>
          `<option value="${esc(s.id)}" ${s.id === state.selectedSemester ? "selected" : ""}>${esc(
            state.lang === "zh" ? s.label : s.label_en || s.label
          )}</option>`
      )
      .join("");

    const tt = d.timetable || {};
    const curW = tt.current_week || 0;
    const totalW = tt.total_weeks || 18;
    const wkSel = document.getElementById("weekSelect");
    let wkHtml = `<option value="0" ${state.selectedWeek === 0 ? "selected" : ""}>${esc(
      t("timetable.allWeeks")
    )}</option>`;
    for (let w = 1; w <= totalW; w++) {
      const label =
        w === curW ? t("timetable.curWeekN", { n: w }) : t("timetable.weekN", { n: w });
      wkHtml += `<option value="${w}" ${state.selectedWeek === w ? "selected" : ""}>${esc(
        label
      )}</option>`;
    }
    wkSel.innerHTML = wkHtml;

    // Prev / Next arrow disabled state & Jump Current visibility
    document.getElementById("prevWeekBtn").disabled = state.selectedWeek <= 0;
    document.getElementById("nextWeekBtn").disabled = state.selectedWeek >= totalW;
    const jumpBtn = document.getElementById("jumpCurWeekBtn");
    if (curW > 0 && state.selectedWeek !== curW) {
      jumpBtn.classList.remove("hidden");
    } else {
      jumpBtn.classList.add("hidden");
    }

    // Horizontal Week Pill Strip
    const strip = document.getElementById("weekPillStrip");
    let pillsHtml = `<button type="button" class="week-pill tabular ${state.selectedWeek === 0 ? "active" : ""}" data-week="0">${esc(t("timetable.shortAll"))}</button>`;
    for (let w = 1; w <= totalW; w++) {
      const isCur = w === curW;
      const isAct = w === state.selectedWeek;
      const lbl = isCur ? t("timetable.shortCurW", { n: w }) : t("timetable.shortW", { n: w });
      pillsHtml += `<button type="button" class="week-pill tabular ${isAct ? "active" : ""} ${isCur ? "is-current" : ""}" data-week="${w}">${esc(lbl)}</button>`;
    }
    strip.innerHTML = pillsHtml;
    strip.querySelectorAll(".week-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetW = parseInt(btn.getAttribute("data-week"), 10);
        setWeekWithSlide(targetW);
      });
    });
    const activePill = strip.querySelector(".week-pill.active");
    if (activePill && activePill.scrollIntoView) {
      activePill.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    }

    // Grade filters
    const gItems = (d.grades && d.grades.items) || [];
    const gSem = document.getElementById("gradeSemFilter");
    const uniqueSems = Array.from(new Set(gItems.map((i) => i.semester).filter(Boolean)))
      .sort()
      .reverse();
    gSem.innerHTML =
      `<option value="all">${esc(t("grades.allSemesters"))}</option>` +
      uniqueSems
        .map(
          (s) =>
            `<option value="${esc(s)}" ${state.gradeSem === s ? "selected" : ""}>${esc(s)}</option>`
        )
        .join("");

    const gCat = document.getElementById("gradeCatFilter");
    const uniqueCats = Array.from(new Set(gItems.map((i) => i.category).filter(Boolean)));
    gCat.innerHTML =
      `<option value="all">${esc(t("grades.allCategories"))}</option>` +
      uniqueCats
        .map(
          (c) =>
            `<option value="${esc(c)}" ${state.gradeCat === c ? "selected" : ""}>${esc(c)}</option>`
        )
        .join("");
  }

  function setWeekWithSlide(newWeek) {
    const tt = (state.dashboard && state.dashboard.timetable) || {};
    const totalW = tt.total_weeks || 18;
    const clamped = Math.max(0, Math.min(totalW, newWeek));
    if (clamped === state.selectedWeek) return;
    state.ttAnimDir = clamped > state.selectedWeek ? "next" : "prev";
    state.selectedWeek = clamped;
    populateControls();
    renderTimetable();
  }

  function getGreeting() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    if (mins < 300) return t("greet.lateNight");   // 00:00 - 04:59
    if (mins < 540) return t("greet.morning");     // 05:00 - 08:59
    if (mins < 690) return t("greet.forenoon");    // 09:00 - 11:29
    if (mins < 840) return t("greet.noon");        // 11:30 - 13:59
    if (mins < 1080) return t("greet.afternoon");  // 14:00 - 17:59
    if (mins < 1350) return t("greet.evening");    // 18:00 - 22:29
    return t("greet.lateNight");                   // 22:30 - 23:59
  }

  function getGreetingCelestialSvg() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();

    // 05:00 - 08:59: Minimalist Sunrise
    if (mins >= 300 && mins < 540) {
      return `<svg class="greet-celestial" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v3"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/>
        <path d="M22 22H2"/><path d="M16 18a4 4 0 0 0-8 0" fill="currentColor" fill-opacity="0.12"/>
      </svg>`;
    }

    // 09:00 - 13:59: Minimalist Sun
    if (mins >= 540 && mins < 840) {
      return `<svg class="greet-celestial" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity="0.12"/>
        <path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/>
        <path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
      </svg>`;
    }

    // 14:00 - 17:59: Minimalist Sun & Cloud
    if (mins >= 840 && mins < 1080) {
      return `<svg class="greet-celestial" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/>
        <path d="M15.95 11.65a4 4 0 0 0-5.92-3.52"/>
        <path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z" fill="currentColor" fill-opacity="0.1"/>
      </svg>`;
    }

    // 18:00 - 04:59: Minimalist Crescent Moon (+ tiny static star in deep night)
    const isDeepNight = mins >= 1350 || mins < 300;
    return `<svg class="greet-celestial" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" fill="currentColor" fill-opacity="0.12"/>
      ${isDeepNight ? `<path d="M19 3v4"/><path d="M21 5h-4"/>` : ""}
    </svg>`;
  }

  function renderAll() {
    const d = state.dashboard;
    if (!d) return;

    const sess = d.session || {};
    const prof = d.profile || {};
    const displayName = prof.name || sess.student_name || sess.student_id || "";

    document.getElementById("sidebarStudentName").textContent = displayName;
    document.getElementById("sidebarStudentId").textContent = sess.student_id || "";
    document.getElementById("sidebarCampusLine").textContent = [prof.college, prof.campus]
      .filter(Boolean)
      .join(" · ");

    const badge = document.getElementById("upstreamBadge");
    const badgeTxt = document.getElementById("upstreamBadgeText");
    const reconBtn = document.getElementById("reconnectBtn");
    if (sess.upstream_alive) {
      badge.className = "status-badge online";
      const devCnt = sess.active_devices || 1;
      badgeTxt.textContent =
        devCnt > 1 ? t("app.onlineAliveMulti", { n: devCnt }) : t("app.onlineAlive");
      badge.onclick = null;
      reconBtn.classList.add("hidden");
    } else {
      badge.className = "status-badge cached";
      badgeTxt.textContent = t("app.cachedOnly");
      badge.onclick = openReconnectModal;
      reconBtn.classList.remove("hidden");
    }

    populateControls();
    renderHeader();
    renderOverview();
    renderTimetable();
    renderExams();
    renderGrades();
    renderRanking();
  }

  function renderHeader() {
    const d = state.dashboard;
    const sess = d.session || {};
    const prof = d.profile || {};
    const name = prof.name || sess.student_name || sess.student_id;
    const h2 = document.getElementById("pageHeading");
    const sub = document.getElementById("pageSubheading");

    if (state.tab === "overview") {
      const greetStr = `${getGreeting()}${state.lang === "zh" ? "，" : ", "}${name}`;
      h2.innerHTML = `<span class="greet-heading-wrap">${getGreetingCelestialSvg()}<span>${esc(greetStr)}</span></span>`;
      const majorFull = prof.direction ? `${prof.major}（${prof.direction}）` : prof.major;
      const meta = [prof.college, majorFull, prof.admin_class].filter(Boolean).join(" · ");
      sub.textContent =
        (meta ? meta + "  |  " : "") + t("overview.sub") + formatTime(sess.last_sync_at);
    } else if (state.tab === "timetable") {
      h2.textContent = t("timetable.title");
      sub.textContent = t("timetable.sub");
    } else if (state.tab === "exams") {
      h2.textContent = t("exams.title");
      sub.textContent = t("exams.sub");
    } else if (state.tab === "grades") {
      h2.textContent = t("grades.title");
      sub.textContent = t("grades.sub");
    } else if (state.tab === "ranking") {
      h2.textContent = t("rank.title");
      sub.textContent = t("rank.sub");
    }
  }

  /**
   * Shared Dual-Series SVG Line Chart Renderer (Synchronized between Overview & Grades, adapts to 1..N semesters!)
   */
  function renderDualLineChart(containerEl, legendEl, trendList, interactiveFilter) {
    legendEl.innerHTML = `
      <span class="legend-item"><span class="legend-swatch" style="background:var(--accent);"></span>${esc(t("grades.legendGpa"))}</span>
      <span class="legend-item"><span class="legend-swatch" style="background:var(--line-secondary);"></span>${esc(t("grades.legendAvg"))}</span>
    `;

    if (!trendList || !trendList.length) {
      containerEl.innerHTML = `<div class="empty-state">${esc(t("grades.empty"))}</div>`;
      return;
    }

    const n = trendList.length;
    const colSpan = 128;
    const padL = 48;
    const padR = 48;
    const padT = 30;
    const padB = 46;
    const height = 220;
    const width = Math.max(640, padL + padR + Math.max(1, n - 1) * colSpan);
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const gpas = trendList.map((d) => d.gpa).filter((v) => v != null);
    const scores = trendList.map((d) => d.avg_score).filter((v) => v != null);

    let minGpa = gpas.length ? Math.floor((Math.min(...gpas) - 0.25) * 10) / 10 : 2.0;
    let maxGpa = gpas.length ? Math.ceil((Math.max(...gpas) + 0.25) * 10) / 10 : 4.0;
    if (maxGpa - minGpa < 0.6) {
      minGpa = Math.max(0, minGpa - 0.3);
      maxGpa = Math.min(4.5, maxGpa + 0.3);
    }

    let minSc = scores.length ? Math.floor(Math.min(...scores) - 3) : 70;
    let maxSc = scores.length ? Math.ceil(Math.max(...scores) + 3) : 95;
    if (maxSc - minSc < 8) {
      minSc -= 4;
      maxSc += 4;
    }

    const xAt = (idx) => (n === 1 ? padL + plotW / 2 : padL + (idx / (n - 1)) * plotW);
    const yGpa = (val) => padT + (1 - (val - minGpa) / (maxGpa - minGpa)) * plotH;
    const ySc = (val) => padT + (1 - (val - minSc) / (maxSc - minSc)) * plotH;

    function smoothPath(pts) {
      if (!pts.length) return "";
      if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = ((p0.x + p1.x) / 2).toFixed(1);
        d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      return d;
    }

    const gpaPts = [];
    const scPts = [];
    trendList.forEach((item, idx) => {
      const x = xAt(idx);
      if (item.gpa != null) gpaPts.push({ x, y: yGpa(item.gpa), item, idx });
      if (item.avg_score != null) scPts.push({ x, y: ySc(item.avg_score), item, idx });
    });

    const gradId = "gpaAreaGrad_" + containerEl.id;
    let svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="width:100%; min-width:${Math.min(width, Math.max(480, n * 105))}px; height:auto; display:block; overflow:visible;">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.0"/>
        </linearGradient>
      </defs>`;

    // Horizontal grid lines (4 steps)
    for (let s = 0; s <= 3; s++) {
      const ratio = s / 3;
      const y = (padT + ratio * plotH).toFixed(1);
      const gLabel = (maxGpa - ratio * (maxGpa - minGpa)).toFixed(2);
      const scLabel = Math.round(maxSc - ratio * (maxSc - minSc));
      svg += `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="${s === 3 ? "none" : "4 4"}" stroke-width="1"/>`;
      svg += `<text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="11" fill="var(--text-muted)">${gLabel}</text>`;
      if (scPts.length) {
        svg += `<text x="${width - padR + 8}" y="${Number(y) + 4}" text-anchor="start" font-size="11" fill="var(--text-muted)">${scLabel}</text>`;
      }
    }

    // Area fill under GPA curve
    if (gpaPts.length >= 2) {
      const curve = smoothPath(gpaPts);
      const area = `${curve} L ${gpaPts[gpaPts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${gpaPts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
      svg += `<path d="${area}" fill="url(#${gradId})"/>`;
    }

    // Weighted Score Line
    if (scPts.length >= 2) {
      svg += `<path d="${smoothPath(scPts)}" fill="none" stroke="var(--line-secondary)" stroke-width="2.2" stroke-dasharray="5 4"/>`;
    }

    // GPA Primary Line
    if (gpaPts.length >= 2) {
      svg += `<path d="${smoothPath(gpaPts)}" fill="none" stroke="var(--accent)" stroke-width="2.8"/>`;
    } else if (gpaPts.length === 1) {
      svg += `<line x1="${padL}" y1="${gpaPts[0].y.toFixed(1)}" x2="${width - padR}" y2="${gpaPts[0].y.toFixed(1)}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 4"/>`;
    }

    // Semester X-axis labels & interactive node groups
    trendList.forEach((item, idx) => {
      const x = xAt(idx);
      const isSelected = interactiveFilter && state.gradeSem === item.semester;
      const yg = item.gpa != null ? yGpa(item.gpa) : null;
      const ys = item.avg_score != null ? ySc(item.avg_score) : null;

      svg += `<g class="chart-node-group ${isSelected ? "selected" : ""}" data-sem="${esc(item.semester)}" data-idx="${idx}">`;
      // Subtle vertical guide on selected
      if (isSelected) {
        svg += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${padT + plotH}" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="3 3"/>`;
      }
      // Invisible wider hit zone
      svg += `<rect x="${(x - 32).toFixed(1)}" y="${padT - 10}" width="64" height="${plotH + 36}" fill="transparent"/>`;

      if (ys != null) {
        svg += `<circle cx="${x.toFixed(1)}" cy="${ys.toFixed(1)}" r="4.2" fill="var(--bg-surface)" stroke="var(--line-secondary)" stroke-width="2.2"/>`;
        svg += `<text x="${x.toFixed(1)}" y="${(ys + 16).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="500" fill="var(--line-secondary)">${item.avg_score.toFixed(1)}</text>`;
      }

      if (yg != null) {
        svg += `<circle class="node-ring" cx="${x.toFixed(1)}" cy="${yg.toFixed(1)}" r="${isSelected ? 6.5 : 5}" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="${isSelected ? 3 : 2.5}"/>`;
        svg += `<text x="${x.toFixed(1)}" y="${(yg - 10).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--text-primary)">${item.gpa.toFixed(2)}</text>`;
      }

      svg += `<text x="${x.toFixed(1)}" y="${padT + plotH + 20}" text-anchor="middle" font-size="11.5" font-weight="${isSelected ? "700" : "500"}" fill="${isSelected ? "var(--accent)" : "var(--text-secondary)"}">${esc(item.semester)}</text>`;
      svg += `<text x="${x.toFixed(1)}" y="${padT + plotH + 35}" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">${item.credits}cr · ${item.courses}${state.lang === "zh" ? "门" : ""}</text>`;
      svg += `</g>`;
    });

    svg += `</svg>`;
    containerEl.innerHTML = svg;

    const tip = document.getElementById("chartTooltip");
    containerEl.querySelectorAll(".chart-node-group").forEach((gEl) => {
      const idx = parseInt(gEl.getAttribute("data-idx"), 10);
      const item = trendList[idx];
      gEl.addEventListener("mouseenter", (ev) => {
        tip.innerHTML = `
          <div style="font-weight:600; margin-bottom:4px;">${esc(item.semester)}</div>
          <div class="tabular" style="color:var(--accent);">GPA: <strong>${item.gpa != null ? item.gpa.toFixed(2) : "—"}</strong></div>
          <div class="tabular" style="color:var(--line-secondary);">${esc(t("grades.legendAvg"))}: <strong>${item.avg_score != null ? item.avg_score.toFixed(2) : "—"}</strong></div>
          <div class="tabular" style="color:var(--text-muted); font-size:11.5px; margin-top:3px;">${item.credits} credits · ${item.courses} courses</div>
        `;
        tip.classList.remove("hidden");
        moveTip(ev);
      });
      gEl.addEventListener("mousemove", moveTip);
      gEl.addEventListener("mouseleave", () => tip.classList.add("hidden"));
      gEl.addEventListener("click", () => {
        tip.classList.add("hidden");
        if (interactiveFilter) {
          state.gradeSem = state.gradeSem === item.semester ? "all" : item.semester;
          populateControls();
          renderGrades();
        } else {
          state.gradeSem = item.semester;
          switchTab("grades");
          populateControls();
          renderGrades();
        }
      });
    });

    function moveTip(ev) {
      const x = Math.min(window.innerWidth - 200, ev.clientX + 14);
      const y = Math.max(12, ev.clientY - 76);
      tip.style.left = x + "px";
      tip.style.top = y + "px";
    }
  }

  function renderOverview() {
    const d = state.dashboard;
    const gSum = (d.grades && d.grades.summary) || {};
    const trend = (d.grades && d.grades.semester_trend) || [];
    // Always use current semester timetable for "Today's Schedule" on Overview
    const curSemId = d.current_semester_id || "";
    const curTt =
      (d.timetables_by_sem && curSemId && d.timetables_by_sem[curSemId]) || d.timetable || {};
    const courses = curTt.courses || [];
    const curWeek = curTt.current_week || 0;
    const exams = (d.exams && d.exams.items) || [];
    const cetScores =
      (d.grades && d.grades.cet_scores) || (d.exams && d.exams.cet_scores) || [];
    const uniqueCourseNames = new Set(courses.map((c) => c.course_name)).size;

    document.getElementById("overviewKpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">${esc(t("overview.kpiGpa"))}</div>
        <div class="kpi-value tabular">${gSum.weighted_gpa != null ? Number(gSum.weighted_gpa).toFixed(2) : "—"}</div>
        <div class="kpi-sub">${esc(t("grades.passedCount"))}: ${gSum.passed_courses || 0} / ${gSum.total_courses || 0}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(t("overview.kpiAvg"))}</div>
        <div class="kpi-value tabular">${gSum.weighted_avg != null ? gSum.weighted_avg.toFixed(2) : "—"}</div>
        <div class="kpi-sub">${esc(t("grades.arithAvg"))}: ${gSum.arithmetic_avg != null ? gSum.arithmetic_avg.toFixed(2) : "—"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(t("overview.kpiCredits"))}</div>
        <div class="kpi-value tabular">${gSum.total_credits != null ? gSum.total_credits : "—"}</div>
        <div class="kpi-sub">${cetScores.map((c) => `${esc(c.subject.replace("全国大学英语", "CET-"))} ${esc(c.score)}`).join(" · ") || "—"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(t("overview.kpiCourses"))}</div>
        <div class="kpi-value tabular">${uniqueCourseNames} <span style="font-size:15px; color:var(--text-muted);">(${courses.length})</span></div>
        <div class="kpi-sub">${esc((d.semesters && d.semesters[0] && (state.lang === "zh" ? d.semesters[0].label : d.semesters[0].label_en)) || "")}${curWeek ? " · " + esc(t("timetable.weekN", { n: curWeek })) : ""}</div>
      </div>
    `;

    // Overview Compact Same-Major Baoyan Ranking Strip
    const rk = d.ranking;
    const rkStrip = document.getElementById("overviewRankingStrip");
    if (rk && rk.available) {
      const cLabel = state.lang === "en" ? rk.cohort.label_en : rk.cohort.label_zh;
      const posTxt = t("rank.posFmt", { pos: rk.rank.position });
      const recTxt = t("rank.recordedFmt", { n: rk.rank.recorded_total });
      const effPct = rk.rank.official_percentile_top != null ? rk.rank.official_percentile_top : rk.rank.percentile_top;
      rkStrip.innerHTML = `
        <div class="rank-strip-card">
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
            <span class="rank-cohort-pill" style="margin-bottom:0;">🏆 ${esc(cLabel)}</span>
            <div>
              <span style="font-weight:600; font-size:15px;">${esc(t("rank.stripTitle"))}：</span>
              <span class="tabular" style="font-family:var(--font-serif); font-size:21px; font-weight:700; color:var(--accent);">${esc(posTxt)}</span>
              <span class="tabular" style="font-size:13px; color:var(--text-muted); margin-left:6px;">/ ${esc(recTxt)}${rk.rank.official_total ? " · " + esc(t("rank.officialFmt", { m: rk.rank.official_total })) : ""}</span>
              <span class="score-pill ${rk.rank.in_top_30_pct ? "high" : "mid"} tabular" style="margin-left:8px;">${esc(t("rank.topPct", { p: effPct }))}</span>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
            <span class="tabular" style="font-size:13px; color:var(--text-secondary);">
              ${esc(t("rank.coreAvg"))} <strong>${rk.my_metrics.core_weighted_avg.toFixed(2)}</strong>
              · ×92% <strong>${rk.my_metrics.baoyan_score_92.toFixed(2)}</strong>
            </span>
            <button id="overviewGotoRankBtn" class="link-btn" type="button">${esc(t("rank.viewDetail"))}</button>
          </div>
        </div>
      `;
      document.getElementById("overviewGotoRankBtn").addEventListener("click", () => switchTab("ranking"));
    } else {
      rkStrip.innerHTML = "";
    }

    const now = new Date();
    const jsDay = now.getDay();
    const todayDow = jsDay === 0 ? 7 : jsDay;
    const todayLabel = `${fmtMonthDay(now)} ${I18N[state.lang].days[todayDow - 1]}${curWeek ? " · " + t("timetable.weekN", { n: curWeek }) : ""}`;
    document.getElementById("todayClassesHeading").textContent = `${t("overview.todayClasses")} (${todayLabel})`;

    const todayCourses = courses
      .filter(
        (c) =>
          c.day === todayDow &&
          (!curWeek || !c.weeks || !c.weeks.length || c.weeks.includes(curWeek))
      )
      .sort((a, b) => a.start_period - b.start_period);

    const todayBox = document.getElementById("todayClassesBox");
    if (!todayCourses.length) {
      todayBox.innerHTML = `<div class="empty-state">${esc(t("overview.noClassToday"))}</div>`;
    } else {
      todayBox.innerHTML = todayCourses
        .map(
          (c) => `
          <div class="today-item">
            <div>
              <div style="font-weight:600; font-size:14.5px;">${esc(c.course_name)}</div>
              <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
                ${esc(c.teacher || "")} ${c.weeks_text ? "· " + esc(c.weeks_text) : ""}
              </div>
            </div>
            <div style="text-align:right; flex-shrink:0;">
              <div class="tabular" style="font-weight:600; color:var(--accent); font-size:13.5px;">
                ${c.start_period}-${c.end_period}${esc(t("timetable.periodUnit"))} ${c.time_range ? `<span style="font-weight:400; color:var(--text-muted);">(${esc(c.time_range)})</span>` : ""}
              </div>
              <div style="font-size:12px; color:var(--text-muted);">${esc(c.room || "—")}</div>
            </div>
          </div>`
        )
        .join("");
    }

    const examBox = document.getElementById("upcomingExamsBox");
    if (exams.length) {
      examBox.innerHTML = exams
        .slice(0, 4)
        .map(
          (e) => `
          <div class="today-item">
            <div>
              <div style="font-weight:600; font-size:14.5px;">${esc(e.course_name)}</div>
              <div class="tabular" style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
                ${esc(e.date || "")} ${esc(e.time || "")}
              </div>
            </div>
            <div style="text-align:right;">
              ${renderCountdownBadge(e)}
              <div style="font-size:12px; color:var(--text-muted); margin-top:3px;">${esc(e.room || "")} ${e.seat ? "#" + esc(e.seat) : ""}</div>
            </div>
          </div>`
        )
        .join("");
    } else {
      let html = `<div style="font-size:13px; color:var(--text-muted); padding:6px 2px 12px;">${esc(t("overview.noExams"))}</div>`;
      if (cetScores.length) {
        html += cetScores
          .map(
            (s) => `
            <div class="today-item">
              <div>
                <div style="font-weight:600; font-size:14px;">${esc(s.subject)}</div>
                <div class="tabular" style="font-size:12px; color:var(--text-muted);">${esc(s.semester)}</div>
              </div>
              <span class="score-pill high tabular">${esc(s.score)}</span>
            </div>`
          )
          .join("");
      }
      examBox.innerHTML = html;
    }

    // Synchronized Line Chart on Overview!
    renderDualLineChart(
      document.getElementById("overviewTrendBox"),
      document.getElementById("overviewChartLegend"),
      trend,
      false
    );
  }

  function renderTimetable() {
    const d = state.dashboard;
    const container = document.getElementById("timetableContainer");
    const rangeBadge = document.getElementById("weekDateRangeBadge");
    const tt = d.timetable || {};
    const bell = tt.period_times || DEFAULT_BELL;
    const w1Monday = parseIsoDateLocal(tt.week1_monday);
    const totalW = tt.total_weeks || 18;
    const todayIso = fmtIsoLocal(new Date());

    // Compute exact dates for each weekday column (1..7) if a specific week is chosen
    const colDates = {};
    if (w1Monday && state.selectedWeek > 0) {
      const weekMon = addDays(w1Monday, (state.selectedWeek - 1) * 7);
      const weekSun = addDays(weekMon, 6);
      rangeBadge.textContent = `${weekMon.getFullYear()}.${fmtMonthDay(weekMon)} – ${fmtMonthDay(weekSun)}`;
      rangeBadge.classList.remove("hidden");
      for (let dIdx = 1; dIdx <= 7; dIdx++) {
        colDates[dIdx] = addDays(weekMon, dIdx - 1);
      }
    } else if (w1Monday && state.selectedWeek === 0) {
      const semEnd = addDays(w1Monday, totalW * 7 - 1);
      rangeBadge.textContent = `${w1Monday.getFullYear()}.${fmtMonthDay(w1Monday)} – ${fmtMonthDay(semEnd)}`;
      rangeBadge.classList.remove("hidden");
    } else {
      rangeBadge.classList.add("hidden");
    }

    let courses = (tt.courses || []).slice();
    if (state.selectedWeek > 0) {
      courses = courses.filter(
        (c) => !c.weeks || !c.weeks.length || c.weeks.includes(state.selectedWeek)
      );
    }

    const animClass =
      state.ttAnimDir === "next"
        ? "tt-anim-next"
        : state.ttAnimDir === "prev"
        ? "tt-anim-prev"
        : "";
    state.ttAnimDir = "";

    const days = I18N[state.lang].days;
    if (state.ttMode === "list") {
      if (!courses.length) {
        container.innerHTML = `<div class="empty-state ${animClass}">${esc(t("timetable.empty"))}</div>`;
        return;
      }
      container.innerHTML = `
        <div class="data-table-wrap ${animClass}">
          <table class="data-table">
            <thead>
              <tr>
                <th>${esc(t("timetable.colCourse"))}</th>
                <th>${esc(t("timetable.colTeacher"))}</th>
                <th>${esc(t("timetable.colTime"))}</th>
                <th>${esc(t("timetable.colWeeks"))}</th>
                <th>${esc(t("timetable.colRoom"))}</th>
              </tr>
            </thead>
            <tbody>
              ${courses
                .map((c) => {
                  const dtTxt =
                    c.day && colDates[c.day] ? ` (${fmtMonthDay(colDates[c.day])})` : "";
                  return `
                  <tr>
                    <td><strong>${esc(c.course_name)}</strong> <div style="color:var(--text-muted); font-size:11.5px;" class="tabular">${esc(c.course_code || "")}</div></td>
                    <td>${esc(c.teacher || "—")}</td>
                    <td class="tabular">${c.day ? esc(days[c.day - 1]) + dtTxt + " " + c.start_period + "-" + c.end_period + t("timetable.periodUnit") : "—"}<div style="font-size:11.5px; color:var(--text-muted);">${esc(c.time_range || "")}</div></td>
                    <td class="tabular">${esc(c.weeks_text || "—")}</td>
                    <td>${esc(c.room || "—")}</td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>`;
      return;
    }

    // Even when a week has 0 classes, keep the dated weekly grid header visible so swiping across empty weeks feels continuous!
    const cellGroups = {};
    courses.forEach((c) => {
      if (!c.day || !c.start_period) return;
      const k = `${c.day}:${c.start_period}:${c.end_period || c.start_period}`;
      if (!cellGroups[k]) cellGroups[k] = [];
      cellGroups[k].push(c);
    });

    const maxPeriod = Math.max(10, ...courses.map((c) => c.end_period || 0));
    const colorMap = {};
    let colorIdx = 0;
    ((tt && tt.courses) || []).forEach((c) => {
      if (!(c.course_name in colorMap)) {
        colorMap[c.course_name] = colorIdx++ % 6;
      }
    });

    let html = `<div class="timetable-scroll ${animClass}"><div class="tt-grid" style="grid-template-rows: auto repeat(${maxPeriod}, minmax(58px, auto));">`;
    const cornerMonth =
      colDates[1] != null ? `${colDates[1].getMonth() + 1}${state.lang === "zh" ? "月" : "M"}` : "";
    html += `<div class="tt-head tabular" style="grid-row:1; grid-column:1; font-size:12px; color:var(--text-muted);">${esc(cornerMonth)}</div>`;

    const todayColSet = {};
    for (let dIdx = 1; dIdx <= 7; dIdx++) {
      const dtObj = colDates[dIdx];
      const isRealToday = dtObj ? fmtIsoLocal(dtObj) === todayIso : false;
      if (isRealToday) todayColSet[dIdx] = true;
      const dateLine = dtObj
        ? `<span class="tt-day-date tabular">${esc(fmtMonthDay(dtObj))}${isRealToday ? " · " + esc(t("timetable.todayTag")) : ""}</span>`
        : "";
      html += `<div class="tt-head ${isRealToday ? "today" : ""}" style="grid-row:1; grid-column:${dIdx + 1};">
        <span class="tt-day-name">${esc(days[dIdx - 1])}</span>
        ${dateLine}
      </div>`;
    }

    for (let p = 1; p <= maxPeriod; p++) {
      const bt = bell[String(p)] || [];
      html += `<div class="tt-period tabular" style="grid-row:${p + 1}; grid-column:1;">
        <strong style="font-size:12.5px; color:var(--text-secondary);">${p}</strong>
        <span style="font-size:10px;">${esc(bt[0] || "")}</span>
      </div>`;
      for (let dIdx = 1; dIdx <= 7; dIdx++) {
        html += `<div class="tt-cell-bg ${todayColSet[dIdx] ? "today-col" : ""}" style="grid-row:${p + 1}; grid-column:${dIdx + 1};"></div>`;
      }
    }

    Object.values(cellGroups).forEach((grp) => {
      const first = grp[0];
      const rStart = first.start_period + 1;
      const rEnd = (first.end_period || first.start_period) + 2;
      const col = first.day + 1;
      const pal = colorMap[first.course_name] || 0;

      const sameCourse = grp.every((x) => x.course_name === first.course_name);
      if (sameCourse) {
        const segText = grp
          .map((x) => `${x.teacher || ""} ${x.weeks_text || ""}`.trim())
          .join(" / ");
        html += `
          <div class="course-chip palette-${pal}" style="grid-column:${col}; grid-row:${rStart} / ${rEnd};" title="${esc(first.course_name)} | ${esc(segText)} | ${esc(first.room)}">
            <div>
              <div class="course-chip-title">${esc(first.course_name)}</div>
              <div class="course-chip-meta">${esc(first.room || "")}</div>
            </div>
            <div class="course-chip-meta" style="margin-top:4px;">${esc(segText)}</div>
          </div>`;
      } else {
        const multiHtml = grp
          .map(
            (x) =>
              `<div style="margin-bottom:4px;"><strong>${esc(x.course_name)}</strong><div class="course-chip-meta">${esc(x.room)} · ${esc(x.weeks_text)}</div></div>`
          )
          .join("");
        html += `
          <div class="course-chip palette-${pal}" style="grid-column:${col}; grid-row:${rStart} / ${rEnd};">
            ${multiHtml}
          </div>`;
      }
    });

    html += `</div></div>`;
    if (!courses.length) {
      html += `<div style="text-align:center; color:var(--text-muted); font-size:13px; margin-top:12px;">${esc(t("timetable.empty"))}</div>`;
    }
    container.innerHTML = html;
  }

  function renderCountdownBadge(e) {
    if (e.days_left === 0) {
      return `<span class="countdown-pill soon">${esc(t("exams.today"))}</span>`;
    }
    if (e.days_left != null && e.days_left > 0) {
      const cls = e.days_left <= 7 ? "soon" : "upcoming";
      return `<span class="countdown-pill ${cls} tabular">${esc(t("exams.inDays", { n: e.days_left }))}</span>`;
    }
    return `<span class="countdown-pill done">${esc(t("exams.done"))}</span>`;
  }

  function renderExams() {
    const d = state.dashboard;
    const exObj = d.exams || {};
    let items = (exObj.items || []).slice();
    if (state.examFilter === "upcoming") items = items.filter((e) => e.upcoming);
    else if (state.examFilter === "past") items = items.filter((e) => !e.upcoming);

    const box = document.getElementById("examsContainer");
    if (!items.length) {
      box.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">${esc(t("exams.empty"))}</div>`;
    } else {
      box.innerHTML = items
        .map(
          (e) => `
        <div class="exam-card">
          <div class="exam-top">
            <div>
              <div class="exam-name">${esc(e.course_name)}</div>
              <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                ${esc(e.exam_type || "")} ${e.batch ? "· " + esc(e.batch) : ""}
              </div>
            </div>
            ${renderCountdownBadge(e)}
          </div>
          <div class="exam-meta-grid tabular">
            <div>
              <span class="exam-meta-label">${esc(t("exams.date"))}</span>
              <strong>${esc(e.date || "—")}</strong>
            </div>
            <div>
              <span class="exam-meta-label">${esc(t("exams.time"))}</span>
              <strong>${esc(e.time || "—")}</strong>
            </div>
            <div>
              <span class="exam-meta-label">${esc(t("exams.room"))}</span>
              <strong>${esc(e.room || "—")}</strong>
            </div>
            <div>
              <span class="exam-meta-label">${esc(t("exams.seat"))}</span>
              <strong>${esc(e.seat || "—")}</strong>
            </div>
          </div>
        </div>`
        )
        .join("");
    }

    const cets = exObj.cet_scores || (d.grades && d.grades.cet_scores) || [];
    const regs = exObj.external_registrations || [];
    const extCard = document.getElementById("externalExamsCard");
    const extBox = document.getElementById("externalExamsBox");
    if (!cets.length && !regs.length) {
      extCard.classList.add("hidden");
    } else {
      extCard.classList.remove("hidden");
      const rows = [
        ...cets.map((c) => ({
          name: c.subject,
          val: c.score,
          isScore: true,
          meta: c.semester,
        })),
        ...regs.map((r) => ({
          name: r.subject,
          val: r.exam_time || "已报名",
          isScore: false,
          meta: r.signup_time,
        })),
      ];
      extBox.innerHTML = `
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${esc(t("exams.extSubject"))}</th>
                <th>${esc(t("exams.extScoreOrTime"))}</th>
                <th>${esc(t("exams.extSem"))}</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r) => `
                <tr>
                  <td><strong>${esc(r.name)}</strong></td>
                  <td class="tabular">${r.isScore ? `<span class="score-pill high">${esc(r.val)}</span>` : esc(r.val)}</td>
                  <td class="tabular" style="color:var(--text-secondary);">${esc(r.meta)}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    }
  }

  function renderGrades() {
    const d = state.dashboard;
    const g = d.grades || {};
    const gSum = g.summary || {};
    const trend = g.semester_trend || [];
    const cets = g.cet_scores || [];
    let items = (g.items || []).slice();

    document.getElementById("gradesKpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">${esc(t("overview.kpiGpa"))}</div>
        <div class="kpi-value tabular">${gSum.weighted_gpa != null ? Number(gSum.weighted_gpa).toFixed(2) : "—"}</div>
        <div class="kpi-sub">${gSum.calculated_gpa != null ? `精确均值 ${gSum.calculated_gpa.toFixed(3)}` : ""}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(t("overview.kpiAvg"))}</div>
        <div class="kpi-value tabular">${gSum.weighted_avg != null ? gSum.weighted_avg.toFixed(2) : "—"}</div>
        <div class="kpi-sub">${esc(t("grades.passedCount"))}: ${gSum.passed_courses || 0} / ${gSum.total_courses || 0}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(t("grades.arithAvg"))}</div>
        <div class="kpi-value tabular">${gSum.arithmetic_avg != null ? gSum.arithmetic_avg.toFixed(2) : "—"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(t("overview.kpiCredits"))}</div>
        <div class="kpi-value tabular">${gSum.total_credits != null ? gSum.total_credits : "—"}</div>
      </div>
    `;

    document.getElementById("cetPillsBox").innerHTML = cets
      .map(
        (c) =>
          `<span class="status-badge online tabular">${esc(c.subject)}: ${esc(c.score)}</span>`
      )
      .join("");

    renderDualLineChart(
      document.getElementById("gradesTrendBox"),
      document.getElementById("gradesChartLegend"),
      trend,
      true
    );

    if (state.gradeSem !== "all") {
      items = items.filter((i) => i.semester === state.gradeSem);
    }
    if (state.gradeCat !== "all") {
      items = items.filter((i) => i.category === state.gradeCat);
    }
    if (state.gradeQuery) {
      const q = state.gradeQuery.toLowerCase();
      items = items.filter(
        (i) =>
          (i.course_name || "").toLowerCase().includes(q) ||
          (i.course_code || "").toLowerCase().includes(q)
      );
    }

    document.getElementById("gradeCountInfo").textContent = t("grades.showingCount", {
      n: items.length,
    });

    const tableBox = document.getElementById("gradesTableBox");
    if (!items.length) {
      tableBox.innerHTML = `<div class="empty-state">${esc(t("grades.empty"))}</div>`;
      return;
    }

    tableBox.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>${esc(t("grades.colSemester"))}</th>
            <th>${esc(t("grades.colName"))}</th>
            <th>${esc(t("grades.colCategory"))}</th>
            <th>${esc(t("grades.colCredits"))}</th>
            <th>${esc(t("grades.colScore"))}</th>
            <th>${esc(t("grades.colGpa"))}</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map((i) => {
              let cls = "pass";
              if (!i.passed) cls = "fail";
              else if (i.numeric_score >= 90) cls = "high";
              else if (i.numeric_score >= 80) cls = "mid";
              const clickable = i.grade_id
                ? `data-gradeid="${esc(i.grade_id)}" data-coursename="${esc(i.course_name)}" style="cursor:pointer;"`
                : "";
              return `
                <tr ${clickable}>
                  <td class="tabular" style="color:var(--text-secondary);">${esc(i.semester)}</td>
                  <td>
                    <strong>${esc(i.course_name)}</strong>
                    <div style="font-size:11.5px; color:var(--text-muted);" class="tabular">${esc(i.course_code)}</div>
                  </td>
                  <td style="color:var(--text-secondary); font-size:13px;">${esc(i.category || "—")}</td>
                  <td class="tabular">${i.credits}</td>
                  <td class="tabular"><span class="score-pill ${cls}">${esc(i.score)}</span></td>
                  <td class="tabular" style="font-weight:600;">${i.gpa != null ? i.gpa.toFixed(1) : "—"}</td>
                </tr>`;
            })
            .join("")}
        </tbody>
      </table>`;

    tableBox.querySelectorAll("tr[data-gradeid]").forEach((tr) => {
      tr.addEventListener("click", () => {
        openGradeDetail(tr.getAttribute("data-gradeid"), tr.getAttribute("data-coursename"));
      });
    });
  }

  async function openGradeDetail(gradeId, courseName) {
    const modal = document.getElementById("gradeDetailModal");
    const titleEl = document.getElementById("gradeDetailTitle");
    const bodyEl = document.getElementById("gradeDetailBody");
    titleEl.textContent = courseName;
    bodyEl.innerHTML = `<div class="empty-state" style="padding:20px;">${esc(t("grades.detailLoading"))}</div>`;
    modal.classList.remove("hidden");

    try {
      const res = await apiFetch(`/api/grades/detail/${encodeURIComponent(gradeId)}`);
      if (res.status === 409) {
        modal.classList.add("hidden");
        openReconnectModal();
        return;
      }
      const data = await res.json();
      const det = data.details || [];
      if (!det.length) {
        bodyEl.innerHTML = `<div class="empty-state" style="padding:20px;">${esc(t("grades.detailEmpty"))}</div>`;
        return;
      }
      bodyEl.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>${esc(t("grades.detailKind"))}</th>
              <th>${esc(t("grades.detailMode"))}</th>
              <th>${esc(t("grades.detailScore"))}</th>
              <th>${esc(t("grades.detailStatus"))}</th>
            </tr>
          </thead>
          <tbody>
            ${det
              .map(
                (r) => `
              <tr>
                <td><strong>${esc(r.kind)}</strong></td>
                <td style="color:var(--text-secondary);">${esc(r.mode)}</td>
                <td class="tabular"><span class="score-pill mid">${esc(r.score)}</span></td>
                <td style="color:var(--text-muted); font-size:12.5px;">${esc(r.status || r.passed)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`;
    } catch (e) {
      bodyEl.innerHTML = `<div class="empty-state">${esc(String(e))}</div>`;
    }
  }

  function renderRanking() {
    const box = document.getElementById("rankingMainBox");
    if (!box) return;
    const rk = state.dashboard && state.dashboard.ranking;
    if (!rk || !rk.available) {
      box.innerHTML = `<div class="panel-card"><div class="empty-state">${esc(t("rank.unavailable"))}</div></div>`;
      return;
    }

    const c = rk.cohort;
    const m = rk.my_metrics;
    const r = rk.rank;
    const el = m.eligibility || {};
    const cLabel = state.lang === "en" ? c.label_en : c.label_zh;
    const denForMeter = r.official_total && r.official_total >= r.recorded_total ? r.official_total : r.recorded_total;
    const dotLeft =
      denForMeter <= 1
        ? 8
        : Math.min(96, Math.max(4, ((r.position - 0.5) / denForMeter) * 100));
    const effPct = r.official_percentile_top != null ? r.official_percentile_top : r.percentile_top;

    const poolBreak =
      state.lang === "en"
        ? `${r.live_portal_count} synced` +
          (r.baseline_imported_count > 0 ? ` + ${r.baseline_imported_count} baseline` : "")
        : `门户实时同步 ${r.live_portal_count} 人` +
          (r.baseline_imported_count > 0 ? ` + 基准导入 ${r.baseline_imported_count} 人` : "");

    const exclRows = (m.excluded_electives || [])
      .map(
        (x) =>
          `<span class="score-pill pass tabular" style="margin:3px 6px 3px 0;">${esc(x.course_name)} · ${x.credits}学分 · ${esc(x.score)}</span>`
      )
      .join("");

    box.innerHTML = `
      <div class="rank-hero-card">
        <div>
          <div class="rank-cohort-pill">
            <span>🎓</span>
            <span>${esc(c.college ? c.college + " · " : "")}${esc(cLabel)}</span>
          </div>
          <div style="display:flex; align-items:baseline; flex-wrap:wrap; gap:8px;">
            <span class="rank-big-num tabular">${esc(t("rank.posFmt", { pos: r.position }))}</span>
            <span class="rank-big-den tabular">/ ${esc(t("rank.recordedFmt", { n: r.recorded_total }))}${
              r.official_total ? " · " + esc(t("rank.officialFmt", { m: r.official_total })) : ""
            }</span>
          </div>
          <div style="font-size:12.5px; color:var(--text-muted); margin-top:6px;">
            ${esc(poolBreak)}
          </div>

          <div class="rank-meter-wrap">
            <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--text-secondary);">
              <span style="color:var(--ok); font-weight:600;">${esc(t("rank.zone30Label"))}</span>
              <span class="tabular" style="font-weight:700; color:${r.in_top_30_pct ? "var(--ok)" : "var(--accent)"};">
                ${esc(t("rank.topPct", { p: effPct }))}
              </span>
            </div>
            <div class="rank-meter-track">
              <div class="rank-meter-zone30"></div>
              <div class="rank-meter-dot" style="left:${dotLeft.toFixed(1)}%;"></div>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--text-muted);" class="tabular">
              <span>Top 1%</span>
              <span>30%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        <div class="rank-metrics-grid">
          <div class="rank-metric-tile">
            <div class="rank-metric-label">${esc(t("rank.coreAvg"))}</div>
            <div class="rank-metric-val tabular">${m.core_weighted_avg.toFixed(3)}</div>
            <div class="rank-metric-note">${esc(t("rank.coreAvgNote"))}</div>
          </div>
          <div class="rank-metric-tile">
            <div class="rank-metric-label">${esc(t("rank.score92"))}</div>
            <div class="rank-metric-val tabular" style="color:var(--accent);">${m.baoyan_score_92.toFixed(3)}</div>
            <div class="rank-metric-note">${esc(t("rank.score92Note"))}</div>
          </div>
          <div class="rank-metric-tile">
            <div class="rank-metric-label">${esc(t("rank.coreGpa"))}</div>
            <div class="rank-metric-val tabular">${m.core_gpa != null ? m.core_gpa.toFixed(3) : "—"}</div>
            <div class="rank-metric-note">${esc(t("rank.coreGpaNote"))}</div>
          </div>
          <div class="rank-metric-tile">
            <div class="rank-metric-label">${esc(t("rank.coreScope"))}</div>
            <div class="rank-metric-val tabular" style="font-size:19px;">${m.core_credits} <span style="font-size:13px; font-weight:500; color:var(--text-muted);">/ ${m.core_courses_count}</span></div>
            <div class="rank-metric-note">${esc(m.excluded_elective_count > 0 ? t("rank.exclCount", { n: m.excluded_elective_count }) : t("rank.noExcl"))}</div>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <h3 class="panel-title">${esc(t("rank.eligTitle"))}</h3>
        </div>
        <div class="elig-grid">
          <div class="elig-item">
            <span>${esc(t("rank.eligGpa"))}</span>
            <span class="score-pill ${el.gpa_28_ok ? "high" : "fail"} tabular">
              ${esc(el.gpa_28_ok ? t("rank.ok") : t("rank.warn"))} (${m.core_gpa != null ? m.core_gpa.toFixed(2) : "—"})
            </span>
          </div>
          <div class="elig-item">
            <span>${esc(t("rank.eligPass"))}</span>
            <span class="score-pill ${el.no_failed_compulsory ? "high" : "fail"} tabular">
              ${esc(el.no_failed_compulsory ? t("rank.ok") : t("rank.warn") + " (" + el.failed_compulsory_count + ")")}
            </span>
          </div>
          <div class="elig-item">
            <span>${esc(t("rank.eligCet4"))}</span>
            <span class="score-pill ${el.cet4_425_ok === true ? "high" : el.cet4_425_ok === false ? "fail" : "pass"} tabular">
              ${
                el.cet4_score != null
                  ? esc(el.cet4_425_ok ? t("rank.ok") : t("rank.warn")) + ` (${el.cet4_score})`
                  : esc(t("rank.cetNone"))
              }
            </span>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <h3 class="panel-title">${esc(t("rank.exclTitle"))}</h3>
        </div>
        <div style="margin-bottom:14px;">
          ${exclRows || `<span style="font-size:13px; color:var(--text-muted);">${esc(t("rank.noExcl"))}</span>`}
        </div>
        <div class="privacy-callout">
          <span>🔒</span>
          <div style="flex:1;">${esc(t("rank.privacyNote"))}</div>
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:12px;">
          <button id="openAdminModalBtn" class="ghost-btn" style="flex:0 0 auto; font-size:12px; padding:5px 12px;" type="button">
            ⚙ ${esc(t("rank.adminBtn"))}
          </button>
        </div>
      </div>
    `;

    const admBtn = document.getElementById("openAdminModalBtn");
    if (admBtn) {
      admBtn.addEventListener("click", () => {
        document.getElementById("admYearInput").value = c.year || "";
        document.getElementById("admMajorInput").value = c.major || "";
        document.getElementById("admDirInput").value = c.direction || "";
        document.getElementById("adminModalMsg").classList.add("hidden");
        document.getElementById("adminImportModal").classList.remove("hidden");
      });
    }
  }

  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll(".tab-pane").forEach((el) => el.classList.add("hidden"));
    document.getElementById(`tab-${tab}`).classList.remove("hidden");
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tab);
    });
    renderHeader();
  }

  function openReconnectModal() {
    document.getElementById("modalError").classList.add("hidden");
    document.getElementById("modalCaptchaInput").value = "";
    document.getElementById("reconnectModal").classList.remove("hidden");
    loadCaptcha(true);
  }

  // Swipe / Drag / Keyboard Week Switching on Timetable
  (function initTimetableGestures() {
    const stage = document.getElementById("timetableStage");
    let startX = 0;
    let startY = 0;
    let tracking = false;

    stage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
      },
      { passive: true }
    );

    stage.addEventListener(
      "touchend",
      (e) => {
        if (!tracking || !e.changedTouches.length) return;
        tracking = false;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) setWeekWithSlide(state.selectedWeek + 1);
          else setWeekWithSlide(state.selectedWeek - 1);
        }
      },
      { passive: true }
    );

    // Desktop mouse drag support
    let mouseDown = false;
    stage.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      mouseDown = true;
      startX = e.clientX;
      startY = e.clientY;
    });
    window.addEventListener("mouseup", (e) => {
      if (!mouseDown) return;
      mouseDown = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0) setWeekWithSlide(state.selectedWeek + 1);
        else setWeekWithSlide(state.selectedWeek - 1);
      }
    });

    // Keyboard Left / Right arrows when viewing Timetable tab
    window.addEventListener("keydown", (e) => {
      if (state.tab !== "timetable" || !state.dashboard) return;
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setWeekWithSlide(state.selectedWeek - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setWeekWithSlide(state.selectedWeek + 1);
      }
    });
  })();

  document.getElementById("prevWeekBtn").addEventListener("click", () =>
    setWeekWithSlide(state.selectedWeek - 1)
  );
  document.getElementById("nextWeekBtn").addEventListener("click", () =>
    setWeekWithSlide(state.selectedWeek + 1)
  );
  document.getElementById("jumpCurWeekBtn").addEventListener("click", () => {
    const curW =
      (state.dashboard && state.dashboard.timetable && state.dashboard.timetable.current_week) || 1;
    setWeekWithSlide(curW);
  });

  document.getElementById("captchaBox").addEventListener("click", () => loadCaptcha(false));
  document.getElementById("modalCaptchaBox").addEventListener("click", () => loadCaptcha(true));
  document.getElementById("closeGradeModalBtn").addEventListener("click", () => {
    document.getElementById("gradeDetailModal").classList.add("hidden");
  });
  document.getElementById("gradeDetailModal").addEventListener("click", (e) => {
    if (e.target.id === "gradeDetailModal") {
      document.getElementById("gradeDetailModal").classList.add("hidden");
    }
  });

  document.getElementById("togglePwdBtn").addEventListener("click", () => {
    const inp = document.getElementById("passwordInput");
    inp.type = inp.type === "password" ? "text" : "password";
  });

  function toggleLang() {
    state.lang = state.lang === "zh" ? "en" : "zh";
    localStorage.setItem("nxu_lang", state.lang);
    applyThemeAndLang();
  }

  function toggleTheme() {
    const order = ["system", "light", "dark"];
    const nextIdx = (order.indexOf(state.themePref) + 1) % order.length;
    state.themePref = order[nextIdx];
    localStorage.setItem("nxu_theme_pref", state.themePref);
    applyThemeAndLang();
  }

  if (sysDarkMql) {
    const onSysThemeChange = () => {
      if (state.themePref === "system") applyThemeAndLang();
    };
    if (sysDarkMql.addEventListener) sysDarkMql.addEventListener("change", onSysThemeChange);
    else if (sysDarkMql.addListener) sysDarkMql.addListener(onSysThemeChange);
  }

  document.getElementById("langToggleBtn").addEventListener("click", toggleLang);
  document.getElementById("sideLangBtn").addEventListener("click", toggleLang);
  document.getElementById("themeToggleBtn").addEventListener("click", toggleTheme);
  document.getElementById("sideThemeBtn").addEventListener("click", toggleTheme);

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-goto")));
  });

  document.querySelectorAll("[data-ttmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ttMode = btn.getAttribute("data-ttmode");
      document.querySelectorAll("[data-ttmode]").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      renderTimetable();
    });
  });

  document.getElementById("weekSelect").addEventListener("change", (e) => {
    setWeekWithSlide(parseInt(e.target.value, 10) || 0);
  });

  function createProgressController(boxId, labelId, pctId, fillId) {
    let timer = null;
    let hideTimer = null;
    let curPct = 0;
    let srvPct = 0;

    function els() {
      return {
        box: document.getElementById(boxId),
        label: document.getElementById(labelId),
        pct: document.getElementById(pctId),
        fill: document.getElementById(fillId),
      };
    }

    function paint(p, text) {
      const { label, pct, fill } = els();
      const clamped = Math.max(0, Math.min(100, Math.round(p)));
      if (text && label) label.textContent = text;
      if (pct) pct.textContent = `${clamped}%`;
      if (fill) fill.style.width = `${clamped}%`;
    }

    return {
      start(initialPct, text) {
        clearInterval(timer);
        clearTimeout(hideTimer);
        const { box } = els();
        if (!box) return;
        box.classList.remove("hidden", "is-done");
        curPct = initialPct || 4;
        srvPct = curPct;
        paint(curPct, text);
        timer = setInterval(() => {
          const cap = Math.min(96, srvPct + 8);
          if (curPct < cap) {
            curPct += 1;
            paint(curPct, null);
          }
        }, 120);
      },
      set(pctVal, text) {
        if (typeof pctVal === "number" && pctVal > srvPct) {
          srvPct = pctVal;
        }
        if (srvPct > curPct) {
          curPct = srvPct;
        }
        paint(curPct, text);
      },
      complete(doneText, autoHideMs) {
        clearInterval(timer);
        clearTimeout(hideTimer);
        const { box } = els();
        if (!box) return;
        curPct = 100;
        srvPct = 100;
        box.classList.add("is-done");
        paint(100, doneText);
        if (autoHideMs > 0) {
          hideTimer = setTimeout(() => {
            box.classList.add("hidden");
            box.classList.remove("is-done");
            paint(0, "");
          }, autoHideMs);
        }
      },
      reset() {
        clearInterval(timer);
        clearTimeout(hideTimer);
        const { box } = els();
        if (!box) return;
        box.classList.add("hidden");
        box.classList.remove("is-done");
        paint(0, "");
      },
    };
  }

  const headerSyncBar = createProgressController(
    "syncProgressBanner",
    "syncProgressLabel",
    "syncProgressPct",
    "syncProgressFill"
  );
  const loginSyncBar = createProgressController(
    "loginProgressBox",
    "loginProgressLabel",
    "loginProgressPct",
    "loginProgressFill"
  );
  const modalSyncBar = createProgressController(
    "modalProgressBox",
    "modalProgressLabel",
    "modalProgressPct",
    "modalProgressFill"
  );

  async function runStreamingSync(ctrl, force, autoHideMs) {
    const res = await apiFetch(`/api/sync/stream?force=${force ? "true" : "false"}`, {
      method: "POST",
    });
    if (res.status === 401 || res.status === 409) {
      const e = new Error(res.status === 409 ? "UPSTREAM_EXPIRED" : "UNAUTHORIZED");
      e.code = res.status;
      throw e;
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    if (!res.body || !res.body.getReader) {
      const fallback = await apiFetch(`/api/sync?force=${force ? "true" : "false"}`, {
        method: "POST",
      });
      if (fallback.status === 409) {
        const e = new Error("UPSTREAM_EXPIRED");
        e.code = 409;
        throw e;
      }
      const d = await fallback.json();
      ctrl.complete(t("sync.done"), autoHideMs);
      return d;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buf = "";
    let finalDash = null;

    function handleLine(rawLine) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) return;
      const evt = JSON.parse(line.slice(5).trim());
      if (evt.type === "progress") {
        const msg = state.lang === "en" ? evt.en || evt.zh : evt.zh || evt.en;
        ctrl.set(evt.percent, msg);
      } else if (evt.type === "error") {
        const err = new Error(evt.detail || "Sync error");
        err.code = evt.code || 502;
        throw err;
      } else if (evt.type === "done") {
        finalDash = evt.dashboard;
      }
    }

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() || "";
      for (let i = 0; i < lines.length; i++) {
        handleLine(lines[i]);
      }
    }
    if (buf.trim()) handleLine(buf);

    if (
      finalDash &&
      state.selectedSemester &&
      finalDash.timetables_by_sem &&
      finalDash.timetables_by_sem[state.selectedSemester]
    ) {
      finalDash.timetable = finalDash.timetables_by_sem[state.selectedSemester];
    }
    ctrl.complete(t("sync.done"), autoHideMs);
    return finalDash;
  }

  document.getElementById("semesterSelect").addEventListener("change", async (e) => {
    const semId = e.target.value;
    state.selectedSemester = semId;
    const cachedMap = (state.dashboard && state.dashboard.timetables_by_sem) || {};
    if (cachedMap[semId]) {
      state.dashboard.timetable = cachedMap[semId];
      state.selectedWeek = cachedMap[semId].current_week || 1;
      populateControls();
      renderTimetable();
      return;
    }
    headerSyncBar.start(30, t("sync.fetchingSem"));
    try {
      const res = await apiFetch(`/api/timetable/${encodeURIComponent(semId)}`);
      if (res.ok) {
        const payload = await res.json();
        if (state.dashboard) {
          state.dashboard.timetable = payload.timetable;
          if (!state.dashboard.timetables_by_sem) state.dashboard.timetables_by_sem = {};
          state.dashboard.timetables_by_sem[semId] = payload.timetable;
          state.selectedWeek = payload.timetable.current_week || 1;
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(state.dashboard));
          } catch (ex) {}
          populateControls();
          renderTimetable();
        }
        headerSyncBar.complete(t("sync.done"), 500);
      } else {
        headerSyncBar.reset();
      }
    } catch (err) {
      headerSyncBar.reset();
      console.error(err);
    }
  });

  document.querySelectorAll("[data-examfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.examFilter = btn.getAttribute("data-examfilter");
      document.querySelectorAll("[data-examfilter]").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      renderExams();
    });
  });

  document.getElementById("gradeSemFilter").addEventListener("change", (e) => {
    state.gradeSem = e.target.value;
    renderGrades();
  });

  document.getElementById("gradeCatFilter").addEventListener("change", (e) => {
    state.gradeCat = e.target.value;
    renderGrades();
  });

  document.getElementById("gradeSearchInput").addEventListener("input", (e) => {
    state.gradeQuery = e.target.value.trim();
    renderGrades();
  });

  let precheckTimer = null;
  document.getElementById("usernameInput").addEventListener("input", (e) => {
    state.forceManualCaptcha = false;
    clearTimeout(precheckTimer);
    const val = e.target.value;
    precheckTimer = setTimeout(() => checkFastAttach(val, false), 220);
  });
  document.getElementById("usernameInput").addEventListener("blur", (e) => {
    clearTimeout(precheckTimer);
    checkFastAttach(e.target.value, false);
  });
  document.getElementById("forceCaptchaBtn").addEventListener("click", () => {
    state.forceManualCaptcha = true;
    syncFastAttachUI(true);
    document.getElementById("captchaInput").focus();
  });

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = document.getElementById("loginError");
    const btn = document.getElementById("loginSubmitBtn");
    const btnTxt = document.getElementById("loginBtnText");
    errBox.classList.add("hidden");
    btn.disabled = true;
    btnTxt.textContent = t("login.submitting");

    const username = document.getElementById("usernameInput").value.trim();
    const password = document.getElementById("passwordInput").value;
    const usingFast = state.fastAttachAvailable && !state.forceManualCaptcha;
    const captcha = usingFast ? "" : document.getElementById("captchaInput").value.trim();

    loginSyncBar.start(6, t("sync.verifying"));

    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challenge_id: usingFast ? "" : state.challengeId,
          username,
          password,
          captcha,
          defer_sync: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        loginSyncBar.reset();
        errBox.textContent =
          (state.lang === "en" && data.message_en) || data.message || "Login failed";
        errBox.classList.remove("hidden");
        if (data.error_type === "need_captcha") {
          state.fastAttachAvailable = false;
          state.forceManualCaptcha = true;
          syncFastAttachUI(true);
          document.getElementById("captchaInput").focus();
          return;
        }
        if (!usingFast) {
          document.getElementById("captchaInput").value = "";
          document.getElementById("captchaInput").focus();
          await loadCaptcha(false);
        } else {
          document.getElementById("passwordInput").focus();
        }
        return;
      }
      if (data.portal_token) {
        localStorage.setItem(TOKEN_KEY, data.portal_token);
      }
      localStorage.setItem("nxu_last_sid", username);
      state.forceManualCaptcha = false;
      state.selectedWeek = null;

      if (data.attached_shared) {
        loginSyncBar.set(68, t("sync.loadingSnap"));
        await fetchDashboard();
        if (
          !state.dashboard ||
          !state.dashboard.semesters ||
          !state.dashboard.semesters.length
        ) {
          const synced = await runStreamingSync(loginSyncBar, true, 0);
          if (synced) applyDashboardPayload(synced);
        } else {
          loginSyncBar.complete(t("sync.done"), 0);
        }
      } else {
        loginSyncBar.set(14, t("sync.verified"));
        const synced = await runStreamingSync(loginSyncBar, true, 0);
        if (synced) applyDashboardPayload(synced);
        else await fetchDashboard();
      }
      loginSyncBar.reset();
      showAppView();
    } catch (err) {
      loginSyncBar.reset();
      errBox.textContent = String(err.message || err);
      errBox.classList.remove("hidden");
      if (!usingFast) await loadCaptcha(false);
    } finally {
      btn.disabled = false;
      btnTxt.textContent = t("login.submit");
    }
  });

  document.getElementById("syncBtn").addEventListener("click", async () => {
    const btn = document.getElementById("syncBtn");
    const span = btn.querySelector("span");
    btn.disabled = true;
    btn.classList.add("spinning");
    span.textContent = t("app.syncing");
    headerSyncBar.start(5, t("sync.starting"));
    try {
      const fresh = await runStreamingSync(headerSyncBar, true, 750);
      if (fresh) {
        applyDashboardPayload(fresh);
        renderAll();
      }
    } catch (err) {
      headerSyncBar.reset();
      if (err && err.code === 409) {
        await fetchDashboard();
        openReconnectModal();
      } else if (err && err.code === 401) {
        showLoginView();
      } else {
        console.error(err);
      }
    } finally {
      btn.disabled = false;
      btn.classList.remove("spinning");
      span.textContent = t("app.syncNow");
    }
  });

  document.getElementById("reconnectBtn").addEventListener("click", openReconnectModal);
  document.getElementById("closeModalBtn").addEventListener("click", () => {
    modalSyncBar.reset();
    document.getElementById("reconnectModal").classList.add("hidden");
  });

  document.getElementById("reconnectForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = document.getElementById("modalError");
    const btn = document.getElementById("modalSubmitBtn");
    errBox.classList.add("hidden");
    btn.disabled = true;

    const username =
      (state.dashboard && state.dashboard.session && state.dashboard.session.student_id) || "";
    const password = document.getElementById("modalPwdInput").value;
    const captcha = document.getElementById("modalCaptchaInput").value.trim();

    modalSyncBar.start(6, t("sync.verifying"));

    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challenge_id: state.modalChallengeId,
          username,
          password,
          captcha,
          defer_sync: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        modalSyncBar.reset();
        errBox.textContent = data.message || "Reconnect failed";
        errBox.classList.remove("hidden");
        document.getElementById("modalCaptchaInput").value = "";
        await loadCaptcha(true);
        return;
      }
      if (data.portal_token) {
        localStorage.setItem(TOKEN_KEY, data.portal_token);
      }
      modalSyncBar.set(15, t("sync.verified"));
      const fresh = await runStreamingSync(modalSyncBar, true, 0);
      modalSyncBar.reset();
      document.getElementById("reconnectModal").classList.add("hidden");
      if (fresh) applyDashboardPayload(fresh);
      else await fetchDashboard();
      renderAll();
    } catch (err) {
      modalSyncBar.reset();
      errBox.textContent = String(err.message || err);
      errBox.classList.remove("hidden");
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("closeAdminModalBtn").addEventListener("click", () => {
    document.getElementById("adminImportModal").classList.add("hidden");
  });
  document.getElementById("adminImportModal").addEventListener("click", (e) => {
    if (e.target.id === "adminImportModal") {
      document.getElementById("adminImportModal").classList.add("hidden");
    }
  });

  function renderAdminCohortsList(cohorts) {
    const box = document.getElementById("admCohortsBox");
    if (!cohorts || !cohorts.length) {
      box.innerHTML = "";
      return;
    }
    box.innerHTML = cohorts
      .map(
        (c) =>
          `<div style="display:flex; justify-content:space-between; padding:5px 8px; border-bottom:1px solid var(--border);">
            <span><strong>${esc(c.label_zh)}</strong></span>
            <span class="tabular">共 ${c.recorded_total} 人 (实时 ${c.live_count} / 基准 ${c.baseline_count})${
              c.official_total ? " · 核定 " + c.official_total : ""
            }</span>
          </div>`
      )
      .join("");
  }

  document.getElementById("admLoadCohortsBtn").addEventListener("click", async () => {
    const tok = document.getElementById("adminTokenInput").value.trim();
    const msgEl = document.getElementById("adminModalMsg");
    msgEl.classList.add("hidden");
    if (!tok) {
      msgEl.textContent = "请先填写管理员密钥 (Admin Token)";
      msgEl.classList.remove("hidden");
      return;
    }
    const r = await fetch("/api/admin/ranking/cohorts", {
      headers: { "X-Admin-Token": tok },
    });
    const d = await r.json();
    if (!r.ok) {
      msgEl.textContent = d.detail || "密钥无效";
      msgEl.classList.remove("hidden");
      return;
    }
    renderAdminCohortsList(d.cohorts);
  });

  document.getElementById("adminImportForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const tok = document.getElementById("adminTokenInput").value.trim();
    const msgEl = document.getElementById("adminModalMsg");
    const btn = document.getElementById("admSubmitBtn");
    msgEl.classList.add("hidden");
    btn.disabled = true;
    try {
      const r = await fetch("/api/admin/ranking/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": tok,
        },
        body: JSON.stringify({
          csv_text: document.getElementById("admCsvInput").value,
          default_year: document.getElementById("admYearInput").value.trim(),
          default_major: document.getElementById("admMajorInput").value.trim(),
          default_direction: document.getElementById("admDirInput").value.trim(),
          official_total: parseInt(document.getElementById("admTotalInput").value || "0", 10) || 0,
          overwrite_live: false,
        }),
      });
      const d = await r.json();
      if (!r.ok || !d.ok) {
        msgEl.style.background = "var(--danger-bg)";
        msgEl.style.color = "var(--danger)";
        msgEl.textContent = d.detail || "导入失败";
        msgEl.classList.remove("hidden");
        return;
      }
      msgEl.style.background = "var(--ok-bg)";
      msgEl.style.color = "var(--ok)";
      msgEl.textContent = `✓ 成功导入/更新 ${d.imported} 条基准记录（跳过已实时同步同学 ${d.skipped_live} 人）`;
      msgEl.classList.remove("hidden");
      renderAdminCohortsList(d.all_cohorts);
      await fetchDashboard();
      renderAll();
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    await apiFetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(TOKEN_KEY);
    state.dashboard = null;
    showLoginView();
  });

  checkBoot();
})();
