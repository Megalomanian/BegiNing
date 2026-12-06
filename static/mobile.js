(function () {
  const CACHE_KEY = "nxu_dashboard_cache_v4";
  const TOKEN_KEY = "nxu_portal_token_v4";

  const I18N = {
    zh: {
      "login.title": "欢迎宁来",
      "login.subtitle": "清爽查看课程表、考试日程与历年成绩",
      "login.sid": "学号",
      "login.pwd": "教务密码",
      "login.captcha": "图形验证码",
      "login.fastAttach": "● 服务端已有该学号的活跃会话，输密码即可免验证码共享接入",
      "login.useCaptcha": "改用验证码",
      "login.submit": "登录并进入看板",
      "login.submitting": "正在登录并同步…",
      "sync.starting": "准备同步教务数据…",
      "sync.verifying": "正在验证账号…",
      "sync.verified": "验证通过，正在拉取数据…",
      "sync.loadingSnap": "已接入共享会话，加载看板…",
      "sync.fetchingSem": "正在拉取该学期课表…",
      "sync.done": "✓ 数据同步完成",
      "app.brand": "欢迎宁来",
      "nav.overview": "看板",
      "nav.timetable": "课表",
      "nav.exams": "考试",
      "nav.grades": "成绩",
      "nav.ranking": "保研",
      "rank.cardTitle": "同专业保研学业名次",
      "rank.posFmt": "第 {pos} 名",
      "rank.recordedFmt": "已收录 {n} 人",
      "rank.officialFmt": "核定 {m} 人",
      "rank.topPct": "前 {p}%",
      "rank.coreAvg": "核心加权均分",
      "rank.score92": "×92% 学业分",
      "rank.coreGpa": "核心平均绩点",
      "rank.scope": "纳入课程/学分",
      "rank.zone30": "前 30% 推免参考区",
      "rank.eligTitle": "推免基本学业条件自检",
      "rank.eligGpa": "核心绩点 ≥ 2.8",
      "rank.eligPass": "必修/基础课无挂科",
      "rank.eligCet4": "英语四级 ≥ 425",
      "rank.ok": "✓ 达标",
      "rank.warn": "⚠ 未达标",
      "rank.cetNone": "暂无记录",
      "rank.exclTitle": "已自动剔除的通识选修课",
      "rank.noExcl": "无通识教育选修课需剔除",
      "rank.privacy": "🔒 严格隐私隔离：仅展示你在同年级、同专业、同专业方向内的本人名次与收录总人数，绝不显示任何他人的姓名或分数。",
      "rank.unavailable": "暂无已出分核心课程，同步成绩后自动生成保研排名。",
      "greet.lateNight": "夜深了",
      "greet.morning": "早上好",
      "greet.forenoon": "上午好",
      "greet.noon": "中午好",
      "greet.afternoon": "下午好",
      "greet.evening": "晚上好",
      "theme.system": "主题：跟随系统",
      "theme.light": "主题：浅色",
      "theme.dark": "主题：深色",
      "overview.kpiGpa": "官方平均绩点",
      "overview.kpiAvg": "加权平均分",
      "overview.kpiCredits": "已获总学分",
      "overview.kpiCourses": "本学期门数",
      "overview.today": "今日课程",
      "overview.noClass": "今天没有排课，好好休息吧。",
      "overview.moreTt": "完整课表 →",
      "overview.trend": "各学期绩点与均分走势",
      "overview.moreGrades": "全部成绩 →",
      "overview.exams": "考试与四六级",
      "overview.moreExams": "查看 →",
      "overview.noExams": "教务处暂未发布本学期考场安排",
      "tt.weekView": "周课表",
      "tt.dayView": "按日看",
      "tt.allWeeks": "全部教学周",
      "tt.shortAll": "全部",
      "tt.weekN": "第 {n} 周",
      "tt.curWeekN": "第 {n} 周 · 本周",
      "tt.shortW": "{n}周",
      "tt.shortCur": "{n}·本周",
      "tt.backNow": "回到本周",
      "tt.emptyWeek": "本周暂无排课（左右滑动可切换周次）",
      "tt.emptyDay": "当天没有排课",
      "tt.unit": "节",
      "exams.finalTitle": "期末 / 补缓考日程",
      "exams.cetTitle": "四六级与校外考试",
      "exams.empty": "暂未发布考场安排，公布后点顶部刷新图标即可同步。",
      "exams.today": "今天",
      "exams.inDays": "{n}天后",
      "exams.done": "已结束",
      "grades.arith": "算术均分",
      "grades.passed": "通过门数",
      "grades.tapNode": "点节点筛选",
      "grades.allSem": "全部学期",
      "grades.search": "搜课程名…",
      "grades.tapCardHint": "✦ 点击课程查看平时/期末分项",
      "grades.count": "{n} 门",
      "grades.empty": "没有匹配的成绩记录",
      "sheet.courseInfo": "课程详情",
      "sheet.teacher": "任课教师",
      "sheet.room": "上课教室",
      "sheet.time": "上课时间",
      "sheet.weeks": "教学周次",
      "sheet.code": "课程代码",
      "sheet.loading": "正在读取分项成绩…",
      "sheet.noDetail": "暂无分项成绩明细",
      "sheet.account": "账号与同步状态",
      "sheet.online": "共享教务会话在线 · 空闲智能保活",
      "sheet.onlineMulti": "共享教务会话在线 · 当前 {n} 端接入",
      "sheet.cached": "本地快照模式 · 点击下方重连源站",
      "sheet.desktopView": "切换至电脑宽屏版",
      "sheet.logout": "退出当前账号",
      "sheet.reconnect": "重新连接教务源站",
      "meta.authorPrefix": "作者",
      "daysShort": ["一", "二", "三", "四", "五", "六", "日"],
      "daysFull": ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    },
    en: {
      "login.title": "BegiNing",
      "login.subtitle": "欢迎宁来 · Lightweight NXU Academic Dashboard",
      "login.sid": "Student ID",
      "login.pwd": "EAMS Password",
      "login.captcha": "CAPTCHA",
      "login.fastAttach": "● Active EAMS session found — enter password to attach without CAPTCHA",
      "login.useCaptcha": "Use CAPTCHA",
      "login.submit": "Sign in",
      "login.submitting": "Signing in…",
      "sync.starting": "Connecting to EAMS…",
      "sync.verifying": "Verifying credentials…",
      "sync.verified": "Verified — syncing data…",
      "sync.loadingSnap": "Shared session attached…",
      "sync.fetchingSem": "Fetching semester timetable…",
      "sync.done": "✓ Sync complete",
      "app.brand": "BegiNing",
      "nav.overview": "Home",
      "nav.timetable": "Schedule",
      "nav.exams": "Exams",
      "nav.grades": "Grades",
      "nav.ranking": "Rank",
      "rank.cardTitle": "Cohort Academic Rank",
      "rank.posFmt": "#{pos}",
      "rank.recordedFmt": "{n} recorded",
      "rank.officialFmt": "Total {m}",
      "rank.topPct": "Top {p}%",
      "rank.coreAvg": "Core Weighted Avg",
      "rank.score92": "×92% Score",
      "rank.coreGpa": "Core GPA",
      "rank.scope": "Courses / Credits",
      "rank.zone30": "Top 30% Reference",
      "rank.eligTitle": "Basic Eligibility Check",
      "rank.eligGpa": "Core GPA ≥ 2.8",
      "rank.eligPass": "No Failed Compulsory",
      "rank.eligCet4": "CET-4 ≥ 425",
      "rank.ok": "✓ Met",
      "rank.warn": "⚠ Below",
      "rank.cetNone": "No record",
      "rank.exclTitle": "Excluded General Electives",
      "rank.noExcl": "0 general electives excluded",
      "rank.privacy": "🔒 Strict Privacy: Only your own position within your exact Grade · Major · Direction cohort is shown. Peer names and scores are never exposed.",
      "rank.unavailable": "No graded core courses yet.",
      "greet.lateNight": "Up late",
      "greet.morning": "Good morning",
      "greet.forenoon": "Good morning",
      "greet.noon": "Good afternoon",
      "greet.afternoon": "Good afternoon",
      "greet.evening": "Good evening",
      "theme.system": "Theme: System",
      "theme.light": "Theme: Light",
      "theme.dark": "Theme: Dark",
      "overview.kpiGpa": "Official GPA",
      "overview.kpiAvg": "Weighted Avg",
      "overview.kpiCredits": "Earned Credits",
      "overview.kpiCourses": "Active Courses",
      "overview.today": "Today's Classes",
      "overview.noClass": "No classes scheduled today.",
      "overview.moreTt": "Schedule →",
      "overview.trend": "Semester GPA & Avg Trend",
      "overview.moreGrades": "All Grades →",
      "overview.exams": "Exams & CET",
      "overview.moreExams": "Details →",
      "overview.noExams": "No final exam rooms posted yet",
      "tt.weekView": "Week",
      "tt.dayView": "Day",
      "tt.allWeeks": "All Weeks",
      "tt.shortAll": "All",
      "tt.weekN": "Week {n}",
      "tt.curWeekN": "Week {n} · Now",
      "tt.shortW": "W{n}",
      "tt.shortCur": "W{n}·Now",
      "tt.backNow": "This Week",
      "tt.emptyWeek": "No classes this week (swipe left/right to switch)",
      "tt.emptyDay": "No classes on this day",
      "tt.unit": "P",
      "exams.finalTitle": "Course Final / Makeup Exams",
      "exams.cetTitle": "CET-4/6 & External Tests",
      "exams.empty": "No exam rooms posted yet. Tap refresh once announced.",
      "exams.today": "Today",
      "exams.inDays": "In {n}d",
      "exams.done": "Done",
      "grades.arith": "Arith Mean",
      "grades.passed": "Passed",
      "grades.tapNode": "Tap node to filter",
      "grades.allSem": "All Terms",
      "grades.search": "Filter courses…",
      "grades.tapCardHint": "✦ Tap any course for score breakdown",
      "grades.count": "{n} items",
      "grades.empty": "No matching records",
      "sheet.courseInfo": "Course Details",
      "sheet.teacher": "Instructor",
      "sheet.room": "Classroom",
      "sheet.time": "Time",
      "sheet.weeks": "Weeks",
      "sheet.code": "Code",
      "sheet.loading": "Loading breakdown…",
      "sheet.noDetail": "No component breakdown available",
      "sheet.account": "Account & Keep-Alive",
      "sheet.online": "Shared EAMS Live · Smart Keep-Alive",
      "sheet.onlineMulti": "Shared EAMS Live · {n} devices connected",
      "sheet.cached": "Cached Mode · Reconnect below",
      "sheet.desktopView": "Switch to Desktop Layout",
      "sheet.logout": "Sign out",
      "sheet.reconnect": "Reconnect EAMS",
      "meta.authorPrefix": "By",
      "daysShort": ["M", "T", "W", "T", "F", "S", "S"],
      "daysFull": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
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
    ttMode: "week",
    selectedWeek: null,
    selectedDay: (() => {
      const d = new Date().getDay();
      return d === 0 ? 7 : d;
    })(),
    animDir: "",
    selectedSemester: "",
    gradeSem: "all",
    gradeQuery: "",
    challengeId: "",
    sheetChallengeId: "",
    fastAttachAvailable: false,
    forceManualCaptcha: false,
    precheckSeq: 0,
    dashboard: null,
  };

  function t(k, vars) {
    let s = (I18N[state.lang] && I18N[state.lang][k]) || I18N.zh[k] || k;
    if (vars) Object.keys(vars).forEach((v) => (s = s.replace(`{${v}}`, vars[v])));
    return s;
  }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function apiFetch(url, options) {
    const opts = Object.assign({}, options || {});
    opts.headers = Object.assign({}, opts.headers || {});
    const tok = localStorage.getItem(TOKEN_KEY);
    if (tok) opts.headers["X-Portal-Token"] = tok;
    return fetch(url, opts);
  }

  function parseIsoLocal(iso) {
    if (!iso) return null;
    const p = iso.split("-").map(Number);
    return p.length === 3 ? new Date(p[0], p[1] - 1, p[2]) : null;
  }

  function addDays(d, n) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  }

  function fmtMD(d) {
    return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
  }

  function fmtIso(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function applyThemeLang() {
    state.theme = resolveEffectiveTheme(state.themePref);
    document.documentElement.setAttribute("data-theme", state.theme);
    document.querySelector('meta[name="theme-color"]').setAttribute(
      "content",
      state.theme === "dark" ? "#1B1A17" : "#FAF9F5"
    );
    const nextL = state.lang === "zh" ? "EN" : "中";
    const tIcon =
      state.themePref === "system" ? "◐" : state.themePref === "light" ? "☀" : "☾";
    const tTitle = t(`theme.${state.themePref}`);
    ["mLangBtn", "mLoginLangBtn"].forEach((id) => (document.getElementById(id).textContent = nextL));
    ["mThemeBtn", "mLoginThemeBtn"].forEach((id) => {
      const b = document.getElementById(id);
      b.textContent = tIcon;
      b.title = tTitle;
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.getElementById("mGradeSearch").placeholder = t("grades.search");
    if (state.dashboard) renderAll();
  }

  function applyDashboard(data) {
    if (!data) return;
    if (data.portal_token) localStorage.setItem(TOKEN_KEY, data.portal_token);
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

  async function loadCaptcha(imgId, isSheet) {
    const img = document.getElementById(imgId);
    if (!img) return;
    img.style.opacity = "0.35";
    try {
      const r = await fetch("/api/auth/captcha", { cache: "no-store" });
      const d = await r.json();
      if (d.ok) {
        if (isSheet) state.sheetChallengeId = d.challenge_id;
        else state.challengeId = d.challenge_id;
        img.src = d.image;
      }
    } finally {
      img.style.opacity = "1";
    }
  }

  async function boot() {
    applyThemeLang();
    const savedSid = localStorage.getItem("nxu_last_sid") || "";
    if (savedSid) document.getElementById("mSidInput").value = savedSid;

    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        applyDashboard(JSON.parse(cached));
        showApp();
      } catch (e) {}
    }

    try {
      const r = await apiFetch("/api/dashboard", { cache: "no-store" });
      if (r.ok) {
        const fresh = await r.json();
        if (
          state.selectedSemester &&
          fresh.timetables_by_sem &&
          fresh.timetables_by_sem[state.selectedSemester]
        ) {
          fresh.timetable = fresh.timetables_by_sem[state.selectedSemester];
        }
        applyDashboard(fresh);
        showApp();
        return;
      }
      if (r.status === 401) {
        localStorage.removeItem(CACHE_KEY);
        localStorage.removeItem(TOKEN_KEY);
        showLogin();
      }
    } catch (e) {
      if (!state.dashboard) showLogin();
    }
  }

  function syncMobileFastUI(loadCapFallback) {
    const banner = document.getElementById("mFastAttachBanner");
    const capField = document.getElementById("mCapField");
    const capInput = document.getElementById("mCapInput");
    const useFast = state.fastAttachAvailable && !state.forceManualCaptcha;
    if (useFast) {
      banner.classList.remove("hidden");
      capField.classList.add("hidden");
      capInput.required = false;
      capInput.value = "";
    } else {
      banner.classList.add("hidden");
      capField.classList.remove("hidden");
      capInput.required = true;
      if (loadCapFallback || !state.challengeId) {
        loadCaptcha("mCapImg", false);
      }
    }
  }

  async function checkMobileFastAttach(rawSid, ensureCapFallback) {
    const sid = (rawSid || "").trim();
    const seq = ++state.precheckSeq;
    if (!sid || sid.length < 5) {
      state.fastAttachAvailable = false;
      syncMobileFastUI(ensureCapFallback);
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
    syncMobileFastUI(ensureCapFallback);
  }

  function showLogin() {
    document.getElementById("mAppView").classList.add("hidden");
    document.getElementById("mLoginView").classList.remove("hidden");
    state.forceManualCaptcha = false;
    checkMobileFastAttach(document.getElementById("mSidInput").value, true);
  }

  function showApp() {
    document.getElementById("mLoginView").classList.add("hidden");
    document.getElementById("mAppView").classList.remove("hidden");
    renderAll();
  }

  function renderAll() {
    const d = state.dashboard;
    if (!d) return;
    const sess = d.session || {};
    const prof = d.profile || {};
    const name = prof.name || sess.student_name || sess.student_id || "";

    document.getElementById("mTopName").textContent = name.slice(0, 4) || sess.student_id;
    const dot = document.getElementById("mStatusDot");
    dot.className = "m-status-dot" + (sess.upstream_alive ? "" : " cached");

    populateSelectors();
    renderOverview();
    renderTimetable();
    renderExams();
    renderGrades();
    renderMobileRanking();
  }

  function populateSelectors() {
    const d = state.dashboard;
    const sems = d.semesters || [];
    document.getElementById("mSemSelect").innerHTML = sems
      .map(
        (s) =>
          `<option value="${esc(s.id)}" ${s.id === state.selectedSemester ? "selected" : ""}>${esc(
            state.lang === "zh" ? s.label : s.label_en || s.label
          )}</option>`
      )
      .join("");

    const gItems = (d.grades && d.grades.items) || [];
    const uSems = Array.from(new Set(gItems.map((i) => i.semester).filter(Boolean)))
      .sort()
      .reverse();
    document.getElementById("mGradeSemSel").innerHTML =
      `<option value="all">${esc(t("grades.allSem"))}</option>` +
      uSems
        .map((s) => `<option value="${esc(s)}" ${state.gradeSem === s ? "selected" : ""}>${esc(s)}</option>`)
        .join("");
  }

  function renderMobileLineChart(boxEl, trend, interactive) {
    if (!trend || !trend.length) {
      boxEl.innerHTML = `<div class="m-empty">${esc(t("grades.empty"))}</div>`;
      return;
    }
    const n = trend.length;
    const stepX = 78;
    const padL = 32;
    const padR = 30;
    const padT = 24;
    const padB = 38;
    const h = 172;
    const w = Math.max(310, padL + padR + Math.max(1, n - 1) * stepX);
    const pw = w - padL - padR;
    const ph = h - padT - padB;

    const gpas = trend.map((x) => x.gpa).filter((v) => v != null);
    const scs = trend.map((x) => x.avg_score).filter((v) => v != null);
    let minG = gpas.length ? Math.floor((Math.min(...gpas) - 0.2) * 10) / 10 : 2.0;
    let maxG = gpas.length ? Math.ceil((Math.max(...gpas) + 0.2) * 10) / 10 : 4.0;
    if (maxG - minG < 0.5) { minG -= 0.25; maxG += 0.25; }

    let minS = scs.length ? Math.floor(Math.min(...scs) - 3) : 70;
    let maxS = scs.length ? Math.ceil(Math.max(...scs) + 3) : 95;
    if (maxS - minS < 6) { minS -= 3; maxS += 3; }

    const xAt = (i) => (n === 1 ? padL + pw / 2 : padL + (i / (n - 1)) * pw);
    const yG = (v) => padT + (1 - (v - minG) / (maxG - minG)) * ph;
    const yS = (v) => padT + (1 - (v - minS) / (maxS - minS)) * ph;

    function curve(pts) {
      if (!pts.length) return "";
      if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const cx = ((pts[i].x + pts[i + 1].x) / 2).toFixed(1);
        d += ` C ${cx} ${pts[i].y.toFixed(1)}, ${cx} ${pts[i + 1].y.toFixed(1)}, ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
      }
      return d;
    }

    const gPts = [];
    const sPts = [];
    trend.forEach((it, idx) => {
      const x = xAt(idx);
      if (it.gpa != null) gPts.push({ x, y: yG(it.gpa) });
      if (it.avg_score != null) sPts.push({ x, y: yS(it.avg_score) });
    });

    const gid = "mg_" + boxEl.id;
    let svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="width:100%; min-width:${Math.min(w, Math.max(295, n * 74))}px; height:auto; display:block;">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>
        </linearGradient>
      </defs>`;

    for (let s = 0; s <= 2; s++) {
      const r = s / 2;
      const y = (padT + r * ph).toFixed(1);
      svg += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="${s === 2 ? "none" : "3 3"}"/>`;
      svg += `<text x="${padL - 5}" y="${Number(y) + 3.5}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">${(maxG - r * (maxG - minG)).toFixed(1)}</text>`;
    }

    if (gPts.length >= 2) {
      const c = curve(gPts);
      svg += `<path d="${c} L ${gPts[gPts.length - 1].x.toFixed(1)} ${(padT + ph).toFixed(1)} L ${gPts[0].x.toFixed(1)} ${(padT + ph).toFixed(1)} Z" fill="url(#${gid})"/>`;
    }
    if (sPts.length >= 2) {
      svg += `<path d="${curve(sPts)}" fill="none" stroke="var(--line-secondary)" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    }
    if (gPts.length >= 2) {
      svg += `<path d="${curve(gPts)}" fill="none" stroke="var(--accent)" stroke-width="2.4"/>`;
    }

    trend.forEach((it, idx) => {
      const x = xAt(idx);
      const sel = interactive && state.gradeSem === it.semester;
      const shortSem = it.semester.replace(/^20(\d{2})-20(\d{2})\s*/, "$1-$2·");
      svg += `<g class="m-cnode" data-sem="${esc(it.semester)}" style="cursor:pointer;">`;
      svg += `<rect x="${(x - 28).toFixed(1)}" y="${padT - 8}" width="56" height="${ph + 34}" fill="transparent"/>`;
      if (it.avg_score != null) {
        const ys = yS(it.avg_score);
        svg += `<circle cx="${x.toFixed(1)}" cy="${ys.toFixed(1)}" r="3.4" fill="var(--bg-surface)" stroke="var(--line-secondary)" stroke-width="1.8"/>`;
        svg += `<text x="${x.toFixed(1)}" y="${(ys + 13).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="var(--line-secondary)">${it.avg_score.toFixed(1)}</text>`;
      }
      if (it.gpa != null) {
        const yg = yG(it.gpa);
        svg += `<circle cx="${x.toFixed(1)}" cy="${yg.toFixed(1)}" r="${sel ? 5.5 : 4.2}" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="${sel ? 2.8 : 2.2}"/>`;
        svg += `<text x="${x.toFixed(1)}" y="${(yg - 8).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--text-primary)">${it.gpa.toFixed(2)}</text>`;
      }
      svg += `<text x="${x.toFixed(1)}" y="${padT + ph + 16}" text-anchor="middle" font-size="10" font-weight="${sel ? "700" : "500"}" fill="${sel ? "var(--accent)" : "var(--text-secondary)"}">${esc(shortSem)}</text>`;
      svg += `</g>`;
    });

    svg += `</svg>`;
    boxEl.innerHTML = svg;

    boxEl.querySelectorAll(".m-cnode").forEach((el) => {
      el.addEventListener("click", () => {
        const sem = el.getAttribute("data-sem");
        if (interactive) {
          state.gradeSem = state.gradeSem === sem ? "all" : sem;
          populateSelectors();
          renderGrades();
        } else {
          state.gradeSem = sem;
          switchTab("grades");
          populateSelectors();
          renderGrades();
        }
      });
    });
  }

  function getMobileCelestialSvg(mins) {
    if (mins >= 300 && mins < 540) {
      return `<svg class="m-celestial" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v3"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/>
        <path d="M22 22H2"/><path d="M16 18a4 4 0 0 0-8 0" fill="currentColor" fill-opacity="0.12"/>
      </svg>`;
    }
    if (mins >= 540 && mins < 840) {
      return `<svg class="m-celestial" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity="0.12"/>
        <path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/>
        <path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
      </svg>`;
    }
    if (mins >= 840 && mins < 1080) {
      return `<svg class="m-celestial" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/>
        <path d="M15.95 11.65a4 4 0 0 0-5.92-3.52"/>
        <path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z" fill="currentColor" fill-opacity="0.1"/>
      </svg>`;
    }
    const deep = mins >= 1350 || mins < 300;
    return `<svg class="m-celestial" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" fill="currentColor" fill-opacity="0.12"/>
      ${deep ? `<path d="M19 3v4"/><path d="M21 5h-4"/>` : ""}
    </svg>`;
  }

  function renderOverview() {
    const d = state.dashboard;
    const prof = d.profile || {};
    const sess = d.session || {};
    const gSum = (d.grades && d.grades.summary) || {};
    const trend = (d.grades && d.grades.semester_trend) || [];
    const curSemId = d.current_semester_id || "";
    const curTt =
      (d.timetables_by_sem && curSemId && d.timetables_by_sem[curSemId]) || d.timetable || {};
    const courses = curTt.courses || [];
    const curW = curTt.current_week || 0;
    const cets = (d.grades && d.grades.cet_scores) || [];
    const exams = (d.exams && d.exams.items) || [];

    const nowDt = new Date();
    const mins = nowDt.getHours() * 60 + nowDt.getMinutes();
    const gr =
      mins < 300
        ? t("greet.lateNight")
        : mins < 540
          ? t("greet.morning")
          : mins < 690
            ? t("greet.forenoon")
            : mins < 840
              ? t("greet.noon")
              : mins < 1080
                ? t("greet.afternoon")
                : mins < 1350
                  ? t("greet.evening")
                  : t("greet.lateNight");
    const name = prof.name || sess.student_name || sess.student_id;
    document.getElementById("mGreetTitle").innerHTML = `${getMobileCelestialSvg(mins)}<span>${esc(gr)}${state.lang === "zh" ? "，" : ", "}${esc(name)}</span>`;
    document.getElementById("mGreetSub").textContent = [prof.college, prof.major, prof.admin_class]
      .filter(Boolean)
      .join(" · ");

    const uniqC = new Set(courses.map((c) => c.course_name)).size;
    document.getElementById("mOverviewKpis").innerHTML = `
      <div class="m-kpi">
        <div class="m-kpi-label">${esc(t("overview.kpiGpa"))}</div>
        <div class="m-kpi-val tabular">${gSum.weighted_gpa != null ? Number(gSum.weighted_gpa).toFixed(2) : "—"}</div>
        <div class="m-kpi-sub">${esc(t("grades.passed"))} ${gSum.passed_courses || 0}/${gSum.total_courses || 0}</div>
      </div>
      <div class="m-kpi">
        <div class="m-kpi-label">${esc(t("overview.kpiAvg"))}</div>
        <div class="m-kpi-val tabular">${gSum.weighted_avg != null ? gSum.weighted_avg.toFixed(2) : "—"}</div>
        <div class="m-kpi-sub">${esc(t("grades.arith"))} ${gSum.arithmetic_avg != null ? gSum.arithmetic_avg.toFixed(2) : "—"}</div>
      </div>
      <div class="m-kpi">
        <div class="m-kpi-label">${esc(t("overview.kpiCredits"))}</div>
        <div class="m-kpi-val tabular">${gSum.total_credits != null ? gSum.total_credits : "—"}</div>
        <div class="m-kpi-sub">${cets.map((c) => `${c.subject.replace("全国大学英语", "")} ${c.score}`).join(" · ") || "—"}</div>
      </div>
      <div class="m-kpi">
        <div class="m-kpi-label">${esc(t("overview.kpiCourses"))}</div>
        <div class="m-kpi-val tabular">${uniqC}</div>
        <div class="m-kpi-sub">${curW ? esc(t("tt.weekN", { n: curW })) : ""}</div>
      </div>
    `;

    const rk = d.ranking;
    const rkBox = document.getElementById("mOverviewRankBox");
    if (rk && rk.available) {
      const cLbl = state.lang === "en" ? rk.cohort.label_en : rk.cohort.label_zh;
      const effP = rk.rank.official_percentile_top != null ? rk.rank.official_percentile_top : rk.rank.percentile_top;
      rkBox.innerHTML = `
        <div id="mOverviewRankCardTap" class="m-card" style="display:flex; align-items:center; justify-content:space-between; gap:10px; cursor:pointer;">
          <div style="min-width:0;">
            <div style="font-size:11.5px; color:var(--accent); font-weight:600; margin-bottom:2px;">🏆 ${esc(cLbl)}</div>
            <div style="font-weight:700; font-size:15px;">
              ${esc(t("rank.cardTitle"))}：<span class="tabular" style="color:var(--accent); font-size:18px;">${esc(t("rank.posFmt", { pos: rk.rank.position }))}</span>
              <span class="tabular" style="font-size:12px; font-weight:400; color:var(--text-muted);">/ ${esc(t("rank.recordedFmt", { n: rk.rank.recorded_total }))}</span>
            </div>
            <div class="tabular" style="font-size:11.5px; color:var(--text-secondary); margin-top:2px;">
              ${esc(t("rank.coreAvg"))} ${rk.my_metrics.core_weighted_avg.toFixed(2)} · ×92% ${rk.my_metrics.baoyan_score_92.toFixed(2)}
            </div>
          </div>
          <span class="m-score-badge ${rk.rank.in_top_30_pct ? "high" : "mid"} tabular" style="flex-shrink:0;">${esc(t("rank.topPct", { p: effP }))} ›</span>
        </div>
      `;
      document.getElementById("mOverviewRankCardTap").addEventListener("click", () => switchTab("ranking"));
    } else {
      rkBox.innerHTML = "";
    }

    const now = new Date();
    const dow = now.getDay() === 0 ? 7 : now.getDay();
    document.getElementById("mTodayTitle").textContent = `${t("overview.today")} · ${fmtMD(now)} ${I18N[state.lang].daysFull[dow - 1]}`;
    const todayList = courses
      .filter((c) => c.day === dow && (!curW || !c.weeks || !c.weeks.length || c.weeks.includes(curW)))
      .sort((a, b) => a.start_period - b.start_period);

    const tBox = document.getElementById("mTodayBox");
    if (!todayList.length) {
      tBox.innerHTML = `<div class="m-empty" style="padding:14px;">${esc(t("overview.noClass"))}</div>`;
    } else {
      tBox.innerHTML = todayList
        .map(
          (c) => `
        <div class="m-row-item">
          <div style="min-width:0;">
            <div style="font-weight:600; font-size:14px;">${esc(c.course_name)}</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">${esc(c.room || "—")} · ${esc(c.teacher || "")}</div>
          </div>
          <div style="text-align:right; flex-shrink:0;">
            <div class="tabular" style="font-weight:600; color:var(--accent); font-size:13px;">${c.start_period}-${c.end_period}${esc(t("tt.unit"))}</div>
            <div class="tabular" style="font-size:11px; color:var(--text-muted);">${esc(c.time_range || "")}</div>
          </div>
        </div>`
        )
        .join("");
    }

    renderMobileLineChart(document.getElementById("mOverviewChart"), trend, false);

    const exBox = document.getElementById("mOverviewExams");
    if (exams.length) {
      exBox.innerHTML = exams
        .slice(0, 3)
        .map(
          (e) => `
        <div class="m-row-item">
          <div>
            <div style="font-weight:600; font-size:14px;">${esc(e.course_name)}</div>
            <div class="tabular" style="font-size:12px; color:var(--text-secondary);">${esc(e.date)} ${esc(e.time)}</div>
          </div>
          <div style="text-align:right; font-size:12px;">${esc(e.room)}</div>
        </div>`
        )
        .join("");
    } else {
      exBox.innerHTML =
        `<div style="font-size:12.5px; color:var(--text-muted); margin-bottom:8px;">${esc(t("overview.noExams"))}</div>` +
        cets
          .map(
            (s) => `
          <div class="m-row-item">
            <span style="font-weight:600; font-size:13.5px;">${esc(s.subject)}</span>
            <span class="m-score-badge high tabular">${esc(s.score)}</span>
          </div>`
          )
          .join("");
    }
  }

  function setWeek(w) {
    const tt = (state.dashboard && state.dashboard.timetable) || {};
    const totalW = tt.total_weeks || 18;
    const nw = Math.max(0, Math.min(totalW, w));
    if (nw === state.selectedWeek) return;
    state.animDir = nw > state.selectedWeek ? "next" : "prev";
    state.selectedWeek = nw;
    renderTimetable();
  }

  function renderTimetable() {
    const d = state.dashboard;
    const tt = d.timetable || {};
    const curW = tt.current_week || 0;
    const totalW = tt.total_weeks || 18;
    const w1Mon = parseIsoLocal(tt.week1_monday);
    const todayIso = fmtIso(new Date());

    document.getElementById("mPrevWeek").disabled = state.selectedWeek <= 0;
    document.getElementById("mNextWeek").disabled = state.selectedWeek >= totalW;

    const jumpBtn = document.getElementById("mJumpNowBtn");
    if (curW > 0 && state.selectedWeek !== curW) jumpBtn.classList.remove("hidden");
    else jumpBtn.classList.add("hidden");

    document.getElementById("mWeekLabel").textContent =
      state.selectedWeek === 0
        ? t("tt.allWeeks")
        : state.selectedWeek === curW
        ? t("tt.curWeekN", { n: state.selectedWeek })
        : t("tt.weekN", { n: state.selectedWeek });

    const colDates = {};
    if (w1Mon && state.selectedWeek > 0) {
      const wm = addDays(w1Mon, (state.selectedWeek - 1) * 7);
      const ws = addDays(wm, 6);
      document.getElementById("mWeekDates").textContent = `${wm.getFullYear()}.${fmtMD(wm)} – ${fmtMD(ws)}`;
      for (let i = 1; i <= 7; i++) colDates[i] = addDays(wm, i - 1);
    } else if (w1Mon) {
      const se = addDays(w1Mon, totalW * 7 - 1);
      document.getElementById("mWeekDates").textContent = `${w1Mon.getFullYear()}.${fmtMD(w1Mon)} – ${fmtMD(se)}`;
    } else {
      document.getElementById("mWeekDates").textContent = "";
    }

    // Pills strip
    const pills = document.getElementById("mWeekPills");
    let pHtml = `<button type="button" class="m-wpill tabular ${state.selectedWeek === 0 ? "active" : ""}" data-w="0">${esc(t("tt.shortAll"))}</button>`;
    for (let w = 1; w <= totalW; w++) {
      const act = w === state.selectedWeek;
      const isC = w === curW;
      pHtml += `<button type="button" class="m-wpill tabular ${act ? "active" : ""} ${isC ? "cur" : ""}" data-w="${w}">${esc(isC ? t("tt.shortCur", { n: w }) : t("tt.shortW", { n: w }))}</button>`;
    }
    pills.innerHTML = pHtml;
    pills.querySelectorAll(".m-wpill").forEach((b) =>
      b.addEventListener("click", () => setWeek(parseInt(b.getAttribute("data-w"), 10)))
    );
    const actPill = pills.querySelector(".m-wpill.active");
    if (actPill && actPill.scrollIntoView) {
      actPill.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    }

    let courses = (tt.courses || []).slice();
    if (state.selectedWeek > 0) {
      courses = courses.filter(
        (c) => !c.weeks || !c.weeks.length || c.weeks.includes(state.selectedWeek)
      );
    }

    const animCls =
      state.animDir === "next" ? "m-anim-next" : state.animDir === "prev" ? "m-anim-prev" : "";
    state.animDir = "";

    const dayStrip = document.getElementById("mDayStrip");
    const container = document.getElementById("mTtContainer");
    const daysShort = I18N[state.lang].daysShort;
    const daysFull = I18N[state.lang].daysFull;

    if (state.ttMode === "day") {
      dayStrip.classList.remove("hidden");
      let dsHtml = "";
      for (let i = 1; i <= 7; i++) {
        const dt = colDates[i];
        dsHtml += `<button type="button" class="m-day-btn ${state.selectedDay === i ? "active" : ""}" data-d="${i}">
          <span style="font-size:11.5px; font-weight:600;">${esc(daysShort[i - 1])}</span>
          <span class="tabular" style="font-size:10px; opacity:0.85;">${dt ? esc(fmtMD(dt)) : ""}</span>
        </button>`;
      }
      dayStrip.innerHTML = dsHtml;
      dayStrip.querySelectorAll(".m-day-btn").forEach((b) =>
        b.addEventListener("click", () => {
          state.selectedDay = parseInt(b.getAttribute("data-d"), 10);
          renderTimetable();
        })
      );

      const dayCourses = courses
        .filter((c) => c.day === state.selectedDay)
        .sort((a, b) => a.start_period - b.start_period);
      if (!dayCourses.length) {
        container.innerHTML = `<div class="m-card m-empty ${animCls}">${esc(t("tt.emptyDay"))}</div>`;
      } else {
        container.innerHTML = `<div class="m-card ${animCls}">
          ${dayCourses
            .map(
              (c, idx) => `
            <div class="m-row-item" data-cidx="${idx}" style="cursor:pointer;">
              <div style="min-width:0;">
                <div style="font-weight:600; font-size:14.5px;">${esc(c.course_name)}</div>
                <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">${esc(c.room || "—")} · ${esc(c.teacher || "")}</div>
                <div style="font-size:11px; color:var(--text-muted); margin-top:1px;">${esc(c.weeks_text || "")}</div>
              </div>
              <div style="text-align:right; flex-shrink:0;">
                <div class="tabular" style="font-weight:700; color:var(--accent); font-size:13.5px;">${c.start_period}-${c.end_period}${esc(t("tt.unit"))}</div>
                <div class="tabular" style="font-size:11px; color:var(--text-muted);">${esc(c.time_range || "")}</div>
              </div>
            </div>`
            )
            .join("")}
        </div>`;
        container.querySelectorAll("[data-cidx]").forEach((el) => {
          el.addEventListener("click", () =>
            openCourseSheet(dayCourses[parseInt(el.getAttribute("data-cidx"), 10)], daysFull)
          );
        });
      }
      return;
    }

    dayStrip.classList.add("hidden");
    const maxP = Math.max(10, ...courses.map((c) => c.end_period || 0));
    const colorMap = {};
    let cIdx = 0;
    ((tt && tt.courses) || []).forEach((c) => {
      if (!(c.course_name in colorMap)) colorMap[c.course_name] = cIdx++ % 6;
    });

    const groups = {};
    courses.forEach((c) => {
      if (!c.day || !c.start_period) return;
      const k = `${c.day}:${c.start_period}:${c.end_period || c.start_period}`;
      if (!groups[k]) groups[k] = [];
      groups[k].push(c);
    });

    const cornerM = colDates[1] ? `${colDates[1].getMonth() + 1}` : "";
    let html = `<div class="m-grid ${animCls}" style="grid-template-rows: auto repeat(${maxP}, minmax(46px, auto));">`;
    html += `<div class="m-ghead tabular" style="grid-row:1; grid-column:1; font-size:10px; color:var(--text-muted); justify-content:center;">${esc(cornerM)}</div>`;

    const todayCols = {};
    for (let dIdx = 1; dIdx <= 7; dIdx++) {
      const dt = colDates[dIdx];
      const isT = dt ? fmtIso(dt) === todayIso : false;
      if (isT) todayCols[dIdx] = true;
      html += `<div class="m-ghead ${isT ? "today" : ""}" style="grid-row:1; grid-column:${dIdx + 1};">
        <span class="m-ghead-day">${esc(daysShort[dIdx - 1])}</span>
        <span class="m-ghead-date tabular">${dt ? esc(fmtMD(dt)) : ""}</span>
      </div>`;
    }

    for (let p = 1; p <= maxP; p++) {
      html += `<div class="m-gperiod tabular" style="grid-row:${p + 1}; grid-column:1;">${p}</div>`;
      for (let dIdx = 1; dIdx <= 7; dIdx++) {
        html += `<div class="m-gcell ${todayCols[dIdx] ? "today-col" : ""}" style="grid-row:${p + 1}; grid-column:${dIdx + 1};"></div>`;
      }
    }

    const groupKeys = Object.keys(groups);
    groupKeys.forEach((gk, gIdx) => {
      const grp = groups[gk];
      const first = grp[0];
      const rs = first.start_period + 1;
      const re = (first.end_period || first.start_period) + 2;
      const col = first.day + 1;
      const pal = colorMap[first.course_name] || 0;
      const shortRoom = (first.room || "").replace(/-\S+$/, "");
      html += `<div class="m-cblock mpal-${pal}" data-gidx="${gIdx}" style="grid-column:${col}; grid-row:${rs} / ${re};">
        <div class="m-cblock-name">${esc(first.course_name)}${grp.length > 1 ? ` +${grp.length - 1}` : ""}</div>
        <div class="m-cblock-room">${esc(shortRoom)}</div>
      </div>`;
    });

    html += `</div>`;
    if (!courses.length) {
      html += `<div class="m-empty" style="padding:12px;">${esc(t("tt.emptyWeek"))}</div>`;
    }
    container.innerHTML = html;

    container.querySelectorAll("[data-gidx]").forEach((el) => {
      const grp = groups[groupKeys[parseInt(el.getAttribute("data-gidx"), 10)]];
      el.addEventListener("click", () => openCourseGroupSheet(grp, daysFull, colDates));
    });
  }

  function openCourseSheet(c, daysFull) {
    openCourseGroupSheet([c], daysFull, {});
  }

  function openCourseGroupSheet(grp, daysFull, colDates) {
    const first = grp[0];
    const dt = colDates[first.day] ? ` (${fmtMD(colDates[first.day])})` : "";
    openSheet(
      t("sheet.courseInfo"),
      grp
        .map(
          (c) => `
        <div class="m-row-item" style="flex-direction:column; align-items:flex-start; gap:6px;">
          <div style="font-weight:700; font-size:15.5px; color:var(--text-primary);">${esc(c.course_name)}</div>
          <div style="font-size:13px; color:var(--text-secondary);"><strong>${esc(t("sheet.room"))}：</strong>${esc(c.room || "—")}</div>
          <div style="font-size:13px; color:var(--text-secondary);"><strong>${esc(t("sheet.teacher"))}：</strong>${esc(c.teacher || "—")}</div>
          <div style="font-size:13px; color:var(--text-secondary);" class="tabular"><strong>${esc(t("sheet.time"))}：</strong>${esc(daysFull[c.day - 1] || "")}${esc(dt)} · ${c.start_period}-${c.end_period}${esc(t("tt.unit"))} ${c.time_range ? `(${esc(c.time_range)})` : ""}</div>
          <div style="font-size:13px; color:var(--text-secondary);" class="tabular"><strong>${esc(t("sheet.weeks"))}：</strong>${esc(c.weeks_text || "—")}</div>
          <div style="font-size:12px; color:var(--text-muted);" class="tabular">${esc(t("sheet.code"))}：${esc(c.course_code || "—")}</div>
        </div>`
        )
        .join("")
    );
  }

  function renderExams() {
    const d = state.dashboard;
    const exObj = d.exams || {};
    const items = exObj.items || [];
    const box = document.getElementById("mExamsBox");
    if (!items.length) {
      box.innerHTML = `<div class="m-empty">${esc(t("exams.empty"))}</div>`;
    } else {
      box.innerHTML = items
        .map((e) => {
          let badge = t("exams.done");
          let bCls = "pass";
          if (e.days_left === 0) { badge = t("exams.today"); bCls = "mid"; }
          else if (e.days_left > 0) { badge = t("exams.inDays", { n: e.days_left }); bCls = "high"; }
          return `
          <div class="m-row-item" style="flex-direction:column; align-items:stretch; gap:6px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-size:14.5px;">${esc(e.course_name)}</strong>
              <span class="m-score-badge ${bCls} tabular">${esc(badge)}</span>
            </div>
            <div class="tabular" style="font-size:12.5px; color:var(--text-secondary);">${esc(e.date)} ${esc(e.time)}</div>
            <div style="font-size:12.5px; color:var(--text-muted);">${esc(e.room || "—")} ${e.seat ? "· #" + esc(e.seat) : ""}</div>
          </div>`;
        })
        .join("");
    }

    const cets = exObj.cet_scores || (d.grades && d.grades.cet_scores) || [];
    const regs = exObj.external_registrations || [];
    const extCard = document.getElementById("mExtExamsCard");
    if (!cets.length && !regs.length) {
      extCard.classList.add("hidden");
    } else {
      extCard.classList.remove("hidden");
      document.getElementById("mExtExamsBox").innerHTML = [
        ...cets.map(
          (c) => `
          <div class="m-row-item">
            <div>
              <div style="font-weight:600; font-size:14px;">${esc(c.subject)}</div>
              <div class="tabular" style="font-size:11.5px; color:var(--text-muted);">${esc(c.semester)}</div>
            </div>
            <span class="m-score-badge high tabular">${esc(c.score)}</span>
          </div>`
        ),
        ...regs.map(
          (r) => `
          <div class="m-row-item">
            <div>
              <div style="font-weight:600; font-size:13.5px;">${esc(r.subject)}</div>
              <div class="tabular" style="font-size:11.5px; color:var(--text-muted);">${esc(r.signup_time)}</div>
            </div>
            <span class="tabular" style="font-size:12px; color:var(--text-secondary);">${esc(r.exam_time || "已报名")}</span>
          </div>`
        ),
      ].join("");
    }
  }

  function renderGrades() {
    const d = state.dashboard;
    const g = d.grades || {};
    const gSum = g.summary || {};
    const trend = g.semester_trend || [];
    let items = (g.items || []).slice();

    document.getElementById("mGradesKpis").innerHTML = `
      <div class="m-kpi">
        <div class="m-kpi-label">${esc(t("overview.kpiGpa"))}</div>
        <div class="m-kpi-val tabular">${gSum.weighted_gpa != null ? Number(gSum.weighted_gpa).toFixed(2) : "—"}</div>
      </div>
      <div class="m-kpi">
        <div class="m-kpi-label">${esc(t("overview.kpiAvg"))}</div>
        <div class="m-kpi-val tabular">${gSum.weighted_avg != null ? gSum.weighted_avg.toFixed(2) : "—"}</div>
      </div>
      <div class="m-kpi">
        <div class="m-kpi-label">${esc(t("grades.arith"))}</div>
        <div class="m-kpi-val tabular">${gSum.arithmetic_avg != null ? gSum.arithmetic_avg.toFixed(2) : "—"}</div>
      </div>
      <div class="m-kpi">
        <div class="m-kpi-label">${esc(t("overview.kpiCredits"))}</div>
        <div class="m-kpi-val tabular">${gSum.total_credits != null ? gSum.total_credits : "—"}</div>
      </div>
    `;

    renderMobileLineChart(document.getElementById("mGradesChart"), trend, true);

    if (state.gradeSem !== "all") items = items.filter((i) => i.semester === state.gradeSem);
    if (state.gradeQuery) {
      const q = state.gradeQuery.toLowerCase();
      items = items.filter(
        (i) =>
          (i.course_name || "").toLowerCase().includes(q) ||
          (i.course_code || "").toLowerCase().includes(q)
      );
    }

    document.getElementById("mGradeCount").textContent = t("grades.count", { n: items.length });
    const listBox = document.getElementById("mGradesList");
    if (!items.length) {
      listBox.innerHTML = `<div class="m-empty">${esc(t("grades.empty"))}</div>`;
      return;
    }

    listBox.innerHTML = items
      .map((i) => {
        let cls = "pass";
        if (!i.passed) cls = "fail";
        else if (i.numeric_score >= 90) cls = "high";
        else if (i.numeric_score >= 80) cls = "mid";
        return `
        <div class="m-grade-card" data-gid="${esc(i.grade_id || "")}" data-cname="${esc(i.course_name)}">
          <div style="min-width:0;">
            <div style="font-weight:600; font-size:14.2px;">${esc(i.course_name)}</div>
            <div class="tabular" style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">
              ${esc(i.semester)} · ${i.credits}cr · ${esc(i.category || "")}
            </div>
          </div>
          <div style="text-align:right; flex-shrink:0;">
            <span class="m-score-badge ${cls} tabular">${esc(i.score)}</span>
            <div class="tabular" style="font-size:11px; color:var(--text-secondary); margin-top:3px;">
              GPA ${i.gpa != null ? i.gpa.toFixed(1) : "—"}
            </div>
          </div>
        </div>`;
      })
      .join("");

    listBox.querySelectorAll(".m-grade-card").forEach((el) => {
      const gid = el.getAttribute("data-gid");
      if (!gid) return;
      el.addEventListener("click", () => openGradeSheet(gid, el.getAttribute("data-cname")));
    });
  }

  function renderMobileRanking() {
    const box = document.getElementById("mRankingMainBox");
    if (!box) return;
    const rk = state.dashboard && state.dashboard.ranking;
    if (!rk || !rk.available) {
      box.innerHTML = `<div class="m-card"><div class="m-empty">${esc(t("rank.unavailable"))}</div></div>`;
      return;
    }

    const c = rk.cohort;
    const m = rk.my_metrics;
    const r = rk.rank;
    const el = m.eligibility || {};
    const cLbl = state.lang === "en" ? c.label_en : c.label_zh;
    const den = r.official_total && r.official_total >= r.recorded_total ? r.official_total : r.recorded_total;
    const dotLeft = den <= 1 ? 8 : Math.min(96, Math.max(4, ((r.position - 0.5) / den) * 100));
    const effP = r.official_percentile_top != null ? r.official_percentile_top : r.percentile_top;

    const exclHtml = (m.excluded_electives || [])
      .map(
        (x) =>
          `<div style="font-size:12px; color:var(--text-secondary); padding:4px 0; border-bottom:1px dashed var(--border);" class="tabular">${esc(x.course_name)} · ${x.credits}cr · ${esc(x.score)}</div>`
      )
      .join("");

    box.innerHTML = `
      <div class="m-card">
        <div class="m-rank-pill">🎓 ${esc(cLbl)}</div>
        <div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div>
            <span class="m-rank-big tabular">${esc(t("rank.posFmt", { pos: r.position }))}</span>
            <span class="tabular" style="font-size:13px; color:var(--text-muted); margin-left:4px;">
              / ${esc(t("rank.recordedFmt", { n: r.recorded_total }))}${r.official_total ? " · " + esc(t("rank.officialFmt", { m: r.official_total })) : ""}
            </span>
          </div>
          <span class="m-score-badge ${r.in_top_30_pct ? "high" : "mid"} tabular">${esc(t("rank.topPct", { p: effP }))}</span>
        </div>

        <div class="m-rank-meter">
          <div class="m-rank-zone30"></div>
          <div class="m-rank-dot" style="left:${dotLeft.toFixed(1)}%;"></div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:10.5px; color:var(--text-muted);" class="tabular">
          <span style="color:var(--ok); font-weight:600;">${esc(t("rank.zone30"))}</span>
          <span>100%</span>
        </div>
      </div>

      <div class="m-kpi-grid">
        <div class="m-kpi">
          <div class="m-kpi-label">${esc(t("rank.coreAvg"))}</div>
          <div class="m-kpi-val tabular" style="font-size:21px;">${m.core_weighted_avg.toFixed(3)}</div>
          <div class="m-kpi-sub">100.000</div>
        </div>
        <div class="m-kpi">
          <div class="m-kpi-label">${esc(t("rank.score92"))}</div>
          <div class="m-kpi-val tabular" style="font-size:21px; color:var(--accent);">${m.baoyan_score_92.toFixed(3)}</div>
          <div class="m-kpi-sub">92.000</div>
        </div>
        <div class="m-kpi">
          <div class="m-kpi-label">${esc(t("rank.coreGpa"))}</div>
          <div class="m-kpi-val tabular" style="font-size:21px;">${m.core_gpa != null ? m.core_gpa.toFixed(3) : "—"}</div>
          <div class="m-kpi-sub">4.000</div>
        </div>
        <div class="m-kpi">
          <div class="m-kpi-label">${esc(t("rank.scope"))}</div>
          <div class="m-kpi-val tabular" style="font-size:21px;">${m.core_courses_count} <span style="font-size:13px; color:var(--text-muted);">/ ${m.core_credits}</span></div>
          <div class="m-kpi-sub">cr</div>
        </div>
      </div>

      <div class="m-card">
        <div class="m-sec-head"><span class="m-sec-title">${esc(t("rank.eligTitle"))}</span></div>
        <div style="display:flex; flex-direction:column; gap:8px; font-size:13px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span>${esc(t("rank.eligGpa"))}</span>
            <span class="m-score-badge ${el.gpa_28_ok ? "high" : "fail"} tabular" style="font-size:12px;">${esc(el.gpa_28_ok ? t("rank.ok") : t("rank.warn"))} (${m.core_gpa != null ? m.core_gpa.toFixed(2) : "—"})</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span>${esc(t("rank.eligPass"))}</span>
            <span class="m-score-badge ${el.no_failed_compulsory ? "high" : "fail"} tabular" style="font-size:12px;">${esc(el.no_failed_compulsory ? t("rank.ok") : t("rank.warn"))}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span>${esc(t("rank.eligCet4"))}</span>
            <span class="m-score-badge ${el.cet4_425_ok === true ? "high" : el.cet4_425_ok === false ? "fail" : "pass"} tabular" style="font-size:12px;">
              ${el.cet4_score != null ? esc(el.cet4_425_ok ? t("rank.ok") : t("rank.warn")) + " (" + el.cet4_score + ")" : esc(t("rank.cetNone"))}
            </span>
          </div>
        </div>
      </div>

      <div class="m-card">
        <div class="m-sec-head"><span class="m-sec-title">${esc(t("rank.exclTitle"))}</span></div>
        <div style="margin-bottom:10px;">
          ${exclHtml || `<div style="font-size:12.5px; color:var(--text-muted);">${esc(t("rank.noExcl"))}</div>`}
        </div>
        <div style="font-size:11.8px; color:var(--text-secondary); line-height:1.5; background:var(--bg-subtle); padding:10px 12px; border-radius:10px;">
          ${esc(t("rank.privacy"))}
        </div>
      </div>
    `;
  }

  async function openGradeSheet(gid, cname) {
    openSheet(cname, `<div class="m-empty">${esc(t("sheet.loading"))}</div>`);
    try {
      const r = await apiFetch(`/api/grades/detail/${encodeURIComponent(gid)}`);
      if (r.status === 409) {
        openAccountSheet();
        return;
      }
      const d = await r.json();
      const det = d.details || [];
      if (!det.length) {
        document.getElementById("mSheetBody").innerHTML = `<div class="m-empty">${esc(t("sheet.noDetail"))}</div>`;
        return;
      }
      document.getElementById("mSheetBody").innerHTML = det
        .map(
          (x) => `
        <div class="m-row-item">
          <div>
            <div style="font-weight:600; font-size:14px;">${esc(x.kind)}</div>
            <div style="font-size:11.5px; color:var(--text-muted);">${esc(x.mode)} · ${esc(x.status || "")}</div>
          </div>
          <span class="m-score-badge mid tabular">${esc(x.score)}</span>
        </div>`
        )
        .join("");
    } catch (e) {
      document.getElementById("mSheetBody").innerHTML = `<div class="m-empty">${esc(String(e))}</div>`;
    }
  }

  function openAccountSheet() {
    const d = state.dashboard || {};
    const sess = d.session || {};
    const prof = d.profile || {};
    const alive = sess.upstream_alive;

    const devCnt = sess.active_devices || 1;
    const onlineMsg = devCnt > 1 ? t("sheet.onlineMulti", { n: devCnt }) : t("sheet.online");

    let html = `
      <div class="m-row-item" style="flex-direction:column; align-items:flex-start; gap:4px; margin-bottom:12px;">
        <div style="font-weight:700; font-size:15px;">${esc(prof.name || "")} <span class="tabular" style="font-weight:400; color:var(--text-muted);">${esc(sess.student_id || "")}</span></div>
        <div style="font-size:12.5px; color:var(--text-secondary);">${esc([prof.college, prof.major, prof.campus].filter(Boolean).join(" · "))}</div>
        <div style="font-size:12px; color:${alive ? "var(--ok)" : "var(--warn)"}; font-weight:600; margin-top:4px;">
          ● ${esc(alive ? onlineMsg : t("sheet.cached"))}
        </div>
      </div>`;

    if (!alive) {
      html += `
        <form id="mReconForm" style="margin-bottom:14px;">
          <div id="mReconErr" class="m-alert hidden"></div>
          <div class="m-field">
            <label>${esc(t("login.pwd"))}</label>
            <input id="mReconPwd" class="m-input" type="password" required />
          </div>
          <div class="m-field">
            <label>${esc(t("login.captcha"))}</label>
            <div class="m-captcha-row">
              <input id="mReconCap" class="m-input tabular" type="text" maxlength="6" autocomplete="off" required />
              <div id="mReconCapBox" class="m-captcha-box"><img id="mReconCapImg" alt="CAPTCHA" /></div>
            </div>
          </div>
          <div id="mReconProgBox" class="m-prog-inline hidden">
            <div class="m-prog-meta">
              <span id="mReconProgLabel" class="m-prog-text">正在重连…</span>
              <span id="mReconProgPct" class="m-prog-pct tabular">0%</span>
            </div>
            <div class="m-prog-track">
              <div id="mReconProgFill" class="m-prog-fill" style="width:0%"></div>
            </div>
          </div>
          <button id="mReconBtn" class="m-primary-btn" type="submit">${esc(t("sheet.reconnect"))}</button>
        </form>`;
    }

    html += `
      <div style="display:flex; flex-direction:column; gap:8px;">
        <a href="/?view=desktop" class="m-icon-btn" style="height:40px; border-radius:11px; text-decoration:none; justify-content:center;">${esc(t("sheet.desktopView"))}</a>
        <button id="mLogoutSheetBtn" type="button" class="m-icon-btn" style="height:40px; border-radius:11px; color:var(--danger); border-color:rgba(184,66,51,0.28);">${esc(t("sheet.logout"))}</button>
      </div>
      <div class="m-credit-footer" style="margin-top:14px;">
        <a href="https://github.com/Megalomanian/BegiNing" target="_blank" rel="noopener noreferrer">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>
          <span>GitHub · BegiNing</span>
        </a>
        <span aria-hidden="true">·</span>
        <span>${esc(t("meta.authorPrefix"))} <a href="https://github.com/Megalomanian" target="_blank" rel="noopener noreferrer">VioLina</a></span>
      </div>`;

    openSheet(t("sheet.account"), html);

    if (!alive) {
      loadCaptcha("mReconCapImg", true);
      const reconBar = createMobileProg("mReconProgBox", "mReconProgLabel", "mReconProgPct", "mReconProgFill");
      document.getElementById("mReconCapBox").addEventListener("click", () => loadCaptcha("mReconCapImg", true));
      document.getElementById("mReconForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const errEl = document.getElementById("mReconErr");
        const rBtn = document.getElementById("mReconBtn");
        errEl.classList.add("hidden");
        rBtn.disabled = true;
        reconBar.start(6, t("sync.verifying"));
        try {
          const r = await apiFetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              challenge_id: state.sheetChallengeId,
              username: sess.student_id,
              password: document.getElementById("mReconPwd").value,
              captcha: document.getElementById("mReconCap").value.trim(),
              defer_sync: true,
            }),
          });
          const res = await r.json();
          if (!r.ok || !res.ok) {
            reconBar.reset();
            errEl.textContent = res.message || "Failed";
            errEl.classList.remove("hidden");
            loadCaptcha("mReconCapImg", true);
            return;
          }
          if (res.portal_token) localStorage.setItem(TOKEN_KEY, res.portal_token);
          reconBar.set(15, t("sync.verified"));
          const fresh = await runMobileSyncStream(reconBar, true, 0);
          reconBar.reset();
          closeSheet();
          if (fresh) applyDashboard(fresh);
          else {
            const fb = await (await apiFetch("/api/dashboard", { cache: "no-store" })).json();
            applyDashboard(fb);
          }
          renderAll();
        } catch (ex) {
          reconBar.reset();
          errEl.textContent = String(ex.message || ex);
          errEl.classList.remove("hidden");
        } finally {
          rBtn.disabled = false;
        }
      });
    }

    document.getElementById("mLogoutSheetBtn").addEventListener("click", async () => {
      await apiFetch("/api/auth/logout", { method: "POST" });
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem(TOKEN_KEY);
      state.dashboard = null;
      closeSheet();
      showLogin();
    });
  }

  function openSheet(title, bodyHtml) {
    document.getElementById("mSheetTitle").textContent = title;
    document.getElementById("mSheetBody").innerHTML = bodyHtml;
    document.getElementById("mSheetBackdrop").classList.remove("hidden");
  }

  function closeSheet() {
    document.getElementById("mSheetBackdrop").classList.add("hidden");
  }

  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll(".m-pane").forEach((p) => p.classList.add("hidden"));
    document.getElementById(`mtab-${tab}`).classList.remove("hidden");
    document.querySelectorAll("[data-mtab]").forEach((b) =>
      b.classList.toggle("active", b.getAttribute("data-mtab") === tab)
    );
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Touch Swipe Gesture on Timetable Stage
  (function initSwipe() {
    const stage = document.getElementById("mTtStage");
    let sx = 0, sy = 0, active = false;
    stage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        active = true;
      },
      { passive: true }
    );
    stage.addEventListener(
      "touchend",
      (e) => {
        if (!active || !e.changedTouches.length) return;
        active = false;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          if (dx < 0) setWeek(state.selectedWeek + 1);
          else setWeek(state.selectedWeek - 1);
        }
      },
      { passive: true }
    );
  })();

  // Wire buttons
  document.getElementById("mCapBox").addEventListener("click", () => loadCaptcha("mCapImg", false));
  document.getElementById("mSheetClose").addEventListener("click", closeSheet);
  document.getElementById("mSheetBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "mSheetBackdrop") closeSheet();
  });
  document.getElementById("mAccountBtn").addEventListener("click", openAccountSheet);

  ["mLangBtn", "mLoginLangBtn"].forEach((id) =>
    document.getElementById(id).addEventListener("click", () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      localStorage.setItem("nxu_lang", state.lang);
      applyThemeLang();
    })
  );

  ["mThemeBtn", "mLoginThemeBtn"].forEach((id) =>
    document.getElementById(id).addEventListener("click", () => {
      const order = ["system", "light", "dark"];
      state.themePref = order[(order.indexOf(state.themePref) + 1) % order.length];
      localStorage.setItem("nxu_theme_pref", state.themePref);
      applyThemeLang();
    })
  );

  if (sysDarkMql) {
    const onSysChange = () => {
      if (state.themePref === "system") applyThemeLang();
    };
    if (sysDarkMql.addEventListener) sysDarkMql.addEventListener("change", onSysChange);
    else if (sysDarkMql.addListener) sysDarkMql.addListener(onSysChange);
  }

  document.querySelectorAll("[data-mtab]").forEach((b) =>
    b.addEventListener("click", () => switchTab(b.getAttribute("data-mtab")))
  );
  document.querySelectorAll("[data-mgoto]").forEach((b) =>
    b.addEventListener("click", () => switchTab(b.getAttribute("data-mgoto")))
  );

  document.querySelectorAll("[data-mttmode]").forEach((b) =>
    b.addEventListener("click", () => {
      state.ttMode = b.getAttribute("data-mttmode");
      document.querySelectorAll("[data-mttmode]").forEach((x) => x.classList.toggle("active", x === b));
      renderTimetable();
    })
  );

  document.getElementById("mPrevWeek").addEventListener("click", () => setWeek(state.selectedWeek - 1));
  document.getElementById("mNextWeek").addEventListener("click", () => setWeek(state.selectedWeek + 1));
  document.getElementById("mJumpNowBtn").addEventListener("click", () => {
    const cw = (state.dashboard && state.dashboard.timetable && state.dashboard.timetable.current_week) || 1;
    setWeek(cw);
  });

  function createMobileProg(boxId, labelId, pctId, fillId) {
    let timer = null;
    let hideTimer = null;
    let cur = 0;
    let srv = 0;

    function els() {
      return {
        box: document.getElementById(boxId),
        label: document.getElementById(labelId),
        pct: document.getElementById(pctId),
        fill: document.getElementById(fillId),
      };
    }

    function paint(p, txt) {
      const { label, pct, fill } = els();
      const v = Math.max(0, Math.min(100, Math.round(p)));
      if (txt && label) label.textContent = txt;
      if (pct) pct.textContent = `${v}%`;
      if (fill) fill.style.width = `${v}%`;
    }

    return {
      start(initP, txt) {
        clearInterval(timer);
        clearTimeout(hideTimer);
        const { box } = els();
        if (!box) return;
        box.classList.remove("hidden", "is-done");
        cur = initP || 4;
        srv = cur;
        paint(cur, txt);
        timer = setInterval(() => {
          const cap = Math.min(96, srv + 8);
          if (cur < cap) {
            cur += 1;
            paint(cur, null);
          }
        }, 120);
      },
      set(pVal, txt) {
        if (typeof pVal === "number" && pVal > srv) srv = pVal;
        if (srv > cur) cur = srv;
        paint(cur, txt);
      },
      complete(doneTxt, autoHideMs) {
        clearInterval(timer);
        clearTimeout(hideTimer);
        const { box } = els();
        if (!box) return;
        cur = 100;
        srv = 100;
        box.classList.add("is-done");
        paint(100, doneTxt);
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

  const mTopSyncBar = createMobileProg("mSyncBar", "mSyncLabel", "mSyncPct", "mSyncFill");
  const mLoginProg = createMobileProg("mLoginProgBox", "mLoginProgLabel", "mLoginProgPct", "mLoginProgFill");

  async function runMobileSyncStream(ctrl, force, autoHideMs) {
    const r = await apiFetch(`/api/sync/stream?force=${force ? "true" : "false"}`, {
      method: "POST",
    });
    if (r.status === 401 || r.status === 409) {
      const e = new Error(r.status === 409 ? "UPSTREAM_EXPIRED" : "UNAUTHORIZED");
      e.code = r.status;
      throw e;
    }
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    if (!r.body || !r.body.getReader) {
      const fb = await apiFetch(`/api/sync?force=${force ? "true" : "false"}`, { method: "POST" });
      if (fb.status === 409) {
        const e = new Error("UPSTREAM_EXPIRED");
        e.code = 409;
        throw e;
      }
      const d = await fb.json();
      ctrl.complete(t("sync.done"), autoHideMs);
      return d;
    }

    const reader = r.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buf = "";
    let finalDash = null;

    function parseLine(raw) {
      const line = raw.trim();
      if (!line.startsWith("data:")) return;
      const evt = JSON.parse(line.slice(5).trim());
      if (evt.type === "progress") {
        ctrl.set(evt.percent, state.lang === "en" ? evt.en || evt.zh : evt.zh || evt.en);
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
      for (let i = 0; i < lines.length; i++) parseLine(lines[i]);
    }
    if (buf.trim()) parseLine(buf);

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

  document.getElementById("mSemSelect").addEventListener("change", async (e) => {
    const sid = e.target.value;
    state.selectedSemester = sid;
    const map = (state.dashboard && state.dashboard.timetables_by_sem) || {};
    if (map[sid]) {
      state.dashboard.timetable = map[sid];
      state.selectedWeek = map[sid].current_week || 1;
      renderTimetable();
      return;
    }
    mTopSyncBar.start(30, t("sync.fetchingSem"));
    try {
      const r = await apiFetch(`/api/timetable/${encodeURIComponent(sid)}`);
      if (r.ok) {
        const p = await r.json();
        state.dashboard.timetable = p.timetable;
        if (!state.dashboard.timetables_by_sem) state.dashboard.timetables_by_sem = {};
        state.dashboard.timetables_by_sem[sid] = p.timetable;
        state.selectedWeek = p.timetable.current_week || 1;
        renderTimetable();
        mTopSyncBar.complete(t("sync.done"), 500);
      } else {
        mTopSyncBar.reset();
      }
    } catch (ex) {
      mTopSyncBar.reset();
    }
  });

  document.getElementById("mGradeSemSel").addEventListener("change", (e) => {
    state.gradeSem = e.target.value;
    renderGrades();
  });
  document.getElementById("mGradeSearch").addEventListener("input", (e) => {
    state.gradeQuery = e.target.value.trim();
    renderGrades();
  });

  document.getElementById("mSyncBtn").addEventListener("click", async () => {
    const btn = document.getElementById("mSyncBtn");
    btn.classList.add("spinning");
    btn.disabled = true;
    mTopSyncBar.start(5, t("sync.starting"));
    try {
      const fresh = await runMobileSyncStream(mTopSyncBar, true, 750);
      if (fresh) {
        applyDashboard(fresh);
        renderAll();
      }
    } catch (err) {
      mTopSyncBar.reset();
      if (err && err.code === 409) {
        openAccountSheet();
      } else if (err && err.code === 401) {
        showLogin();
      }
    } finally {
      btn.classList.remove("spinning");
      btn.disabled = false;
    }
  });

  let mPreTimer = null;
  document.getElementById("mSidInput").addEventListener("input", (e) => {
    state.forceManualCaptcha = false;
    clearTimeout(mPreTimer);
    const val = e.target.value;
    mPreTimer = setTimeout(() => checkMobileFastAttach(val, false), 220);
  });
  document.getElementById("mSidInput").addEventListener("blur", (e) => {
    clearTimeout(mPreTimer);
    checkMobileFastAttach(e.target.value, false);
  });
  document.getElementById("mForceCapBtn").addEventListener("click", () => {
    state.forceManualCaptcha = true;
    syncMobileFastUI(true);
    document.getElementById("mCapInput").focus();
  });

  document.getElementById("mLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("mLoginError");
    const btn = document.getElementById("mLoginBtn");
    errEl.classList.add("hidden");
    btn.disabled = true;
    btn.textContent = t("login.submitting");
    const username = document.getElementById("mSidInput").value.trim();
    const usingFast = state.fastAttachAvailable && !state.forceManualCaptcha;
    mLoginProg.start(6, t("sync.verifying"));
    try {
      const r = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challenge_id: usingFast ? "" : state.challengeId,
          username,
          password: document.getElementById("mPwdInput").value,
          captcha: usingFast ? "" : document.getElementById("mCapInput").value.trim(),
          defer_sync: true,
        }),
      });
      const d = await r.json();
      if (!r.ok || !d.ok) {
        mLoginProg.reset();
        errEl.textContent = (state.lang === "en" && d.message_en) || d.message || "Login failed";
        errEl.classList.remove("hidden");
        if (d.error_type === "need_captcha") {
          state.fastAttachAvailable = false;
          state.forceManualCaptcha = true;
          syncMobileFastUI(true);
          document.getElementById("mCapInput").focus();
          return;
        }
        if (!usingFast) {
          document.getElementById("mCapInput").value = "";
          await loadCaptcha("mCapImg", false);
        }
        return;
      }
      if (d.portal_token) localStorage.setItem(TOKEN_KEY, d.portal_token);
      localStorage.setItem("nxu_last_sid", username);
      state.forceManualCaptcha = false;
      state.selectedWeek = null;

      if (d.attached_shared) {
        mLoginProg.set(68, t("sync.loadingSnap"));
        const fb = await (await apiFetch("/api/dashboard", { cache: "no-store" })).json();
        applyDashboard(fb);
        if (!fb.semesters || !fb.semesters.length) {
          const synced = await runMobileSyncStream(mLoginProg, true, 0);
          if (synced) applyDashboard(synced);
        }
      } else {
        mLoginProg.set(14, t("sync.verified"));
        const synced = await runMobileSyncStream(mLoginProg, true, 0);
        if (synced) applyDashboard(synced);
        else {
          const fb = await (await apiFetch("/api/dashboard", { cache: "no-store" })).json();
          applyDashboard(fb);
        }
      }
      mLoginProg.reset();
      showApp();
    } catch (ex) {
      mLoginProg.reset();
      errEl.textContent = String(ex.message || ex);
      errEl.classList.remove("hidden");
      if (!usingFast) await loadCaptcha("mCapImg", false);
    } finally {
      btn.disabled = false;
      btn.textContent = t("login.submit");
    }
  });

  boot();
})();
