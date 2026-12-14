(function () {
  const CACHE_KEY = "nxu_dashboard_cache_v4";
  const TOKEN_KEY = "nxu_portal_token_v4";

  const I18N = {
    zh: {
      "login.title": "欢迎宁来",
      "login.subtitle": "清爽查看课程表、考试日程与成绩排名",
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
      "nav.grades": "成绩与排名",
      "nav.baElectives": "毕业选修",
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
      "rank.disclaimer": "免责声明：本模块按宁夏大学常规核心课程加权均分与 ×92% 折算模型进行测算，未包含科研竞赛等综合素质附加分；排名仅统计已登录门户同学及导入基准，最终结果请以学校及学院正式公示为准。",
      "abroad.bestBadge": "★ 最高",
      "abroad.heroTitle": "海外留学开单最优策略",
      "abroad.best100": "最高百分制均分",
      "abroad.best4": "最高 4.0 制绩点",
      "abroad.ukRef": "英国学位对照",
      "abroad.simTitle": "开单口径模拟（点击开关实时重算）",
      "abroad.optBest": "重修取高",
      "abroad.optNoGen": "去通识选修",
      "abroad.optNoPub": "去体军思政",
      "abroad.optLast2": "后两年",
      "abroad.copyBtn": "复制摘要",
      "abroad.copied": "✓ 已复制",
      "abroad.exportBtn": "导出 CSV",
      "abroad.scopeNote": "{n} 门 · {cr} 学分 · 加权 {w} / 算术 {a}",
      "abroad.noData": "暂无已出分数值课程，同步成绩后自动生成留学测算。",
      "abroad.disclaimer": "免责声明：各换算体系（WES、北大 4.0、算术与加权均分等）仅供参考与申请前策略对比；正式开具成绩单与网申换算请以宁夏大学官方成绩单及目标院校/认证机构规则为准。",
      "elec.title": "宁大通识选修课核对",
      "elec.sub": "按《宁夏大学本科生通识教育选修课管理办法》第 3 位课程代码自动归类（未设全校统一总学分上限）",
      "elec.trackStem": "理工农专业",
      "elec.trackHum": "人文社科/艺术",
      "elec.autoTag": "自动",
      "elec.memoLabel": "个人备忘",
      "elec.memoNone": "不限(仅核模块)",
      "elec.memoGap": "距备忘 {m} 分差 {gap}",
      "elec.memoDone": "✓ 达备忘 {m} 分",
      "elec.modNat": "自然科学类",
      "elec.modHum": "人文社科类",
      "elec.modArt": "艺术鉴赏类",
      "elec.codeRule1": "第3位=1",
      "elec.codeRule2": "第3位=2",
      "elec.codeRule3": "第3位=3",
      "elec.reqMin2": "必选 ≥ 2 分",
      "elec.reqOpt": "未强要求",
      "elec.met": "✓ 已达标",
      "elec.miss": "⚠ 缺 {x} 分",
      "elec.earnedHead": "已通过有效通识课（已去重）",
      "elec.inProgHead": "在修 / 待出分",
      "elec.failedHead": "未通过（不计学分）",
      "elec.dupHead": "重复选修（仅计一次）",
      "elec.emptyEarned": "暂未识别到已通过的通识教育选修课。",
      "elec.catTitle": "2025–2026 通识选修目录",
      "elec.catCount": "{n} 班",
      "elec.catFilterAuto": "优先看缺口",
      "elec.catFilterAll": "全部类别",
      "elec.catSearch": "搜课名 / 教师 / 课号…",
      "elec.catPassedTag": "✓ 已修",
      "elec.catProgTag": "在修",
      "elec.offlineTip": "提示：2023 级起还需至少 2 学分线下通识课；同课不可重复计分。",
      "elec.disclaimer": "免责声明：模块核对依据校规课程代码第 3 位及 2025–2026 课程目录生成；跨学科专业归属、专业总学分要求及线下课条件请以本专业人才培养方案与教务毕业审核为准。",
      "ba24.cohortBadge": "2024级 · 工商管理专属",
      "ba24.sub": "专选 18 分 + 个性化培养 12 分（6选+6必）",
      "ba24.jumpGenElec": "通识选修(6分)核对 →",
      "ba24.syncHint": "未检测到在修明细，如刚选完第5学期课请点右上角刷新。",
      "ba24.majorTitle": "专业教育选修课",
      "ba24.majorTarget": "要求 18 学分（本院 02 开头专业选修池）",
      "ba24.persTitle": "个性化培养选修课",
      "ba24.persTarget": "课程池 6 学分（3门×2分）+ 固定实践 6 学分 = 12 分",
      "ba24.statusMet": "✓ 预计满",
      "ba24.statusShort": "差 {cr} 分 · 约 {n} 门",
      "ba24.earnedLabel": "已获 {cr} 分",
      "ba24.inProgLabel": "在修 {cr} 分",
      "ba24.earnedOnlyNote": "仅已出分差 {cr} 分（约 {n} 门）",
      "ba24.earnedOnlyDone": "仅已出分已达标 ✓",
      "ba24.oddTrap": "⚠ 奇数分提醒：含3分课导致仅差 {cr} 分；因后续多为2分课，仍需再修1门2分课（总19分）才达标。",
      "ba24.practiceTitle": "个性化固定实践（6分，毕业前学院认定）",
      "ba24.practiceDone": "✓ 已认定",
      "ba24.practicePending": "毕业前认定",
      "ba24.secEarned": "已出分及格",
      "ba24.secInProg": "本学期在修（待出分）",
      "ba24.secFailed": "未通过（不计学分）",
      "ba24.secDup": "重复修读（仅计一次）",
      "ba24.emptyEarned": "暂无已出分课程",
      "ba24.emptyInProg": "暂无在修记录",
      "ba24.exclTitle": "已剔除公共技能分",
      "ba24.exclFallback": "9510002 普通话训练（1分）不计入本院 18 分专选池。",
      "ba24.refTitle": "已开选修课归属速查",
      "ba24.refSub": "第6–7学期新开选修课将按教务课程性质自动归入",
      "ba24.refMajor": "专业选修池（9门·20分）",
      "ba24.refPers": "个性化课程池（5门·10分）",
      "ba24.tagEarned": "✓ 已修",
      "ba24.tagInProg": "● 在修",
      "ba24.tagUnselected": "未选",
      "ba24.disclaimer": "免责声明：本模块依据 2024 级工商管理毕业选修规则（专选 18 学分剔除 95* 普通话 1 分；个性化 12 学分 = 第二课堂 3 必 + 创新分 3 必 + 选修课 6 分）及教务实时课程性质核算；最终毕业审核请以学院及教务处结论为准。",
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
      "grades.kpiOfficial": "官方绩点",
      "grades.kpiBaoyan": "保研分",
      "grades.kpiAbroad": "申研分",
      "grades.kpiElectives": "选修学分",
      "grades.btnViewing": "查看中",
      "grades.btnOpen": "查看 ›",
      "grades.disclaimerOfficial": "免责声明：以上绩点与分项成绩同步自宁大教务系统当前记录；正式学分认定与证明请以教务处官方成绩单为准。",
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
      "warn.sheetTitle": "宁大学业预警与待办",
      "warn.badgeCritical": "高危红线预警",
      "warn.badgeUrgent": "紧急学业待办",
      "warn.badgeOk": "学业状态正常",
      "warn.summaryCounts": "{r} 项红线 · {t} 项待办",
      "warn.summaryRedlineOnly": "{r} 项高危红线",
      "warn.summaryTodoOnly": "{t} 项紧急待办",
      "warn.viewDetail": "详情 ›",
      "warn.barOk": "✓ 学业预警自查：正常（零红线预警）",
      "warn.barCritical": "⚠ 触发 {n} 项高危红线 · 点击查看",
      "warn.barUrgent": "⚠ 有 {n} 项紧急学业待办 · 点击查看",
      "warn.heroOk": "当前未触及校级学业红线，无紧急挂科或补考待办。",
      "warn.clearedHistory": "✓ 历史上有 {n} 门挂科已通过重修/补考清零。",
      "warn.secAlerts": "当前触发项",
      "warn.secMakeups": "待考补缓考日程",
      "warn.secUncleared": "未清零挂科（按重修优先级）",
      "warn.secDegree": "学位绩点 2.0 红线核对",
      "warn.secYearly": "各学年学分通过率（1/3 预警 · 1/2 试读）",
      "warn.makeupTip": "缺考将失去补考资格须直接重修；补考最高记 C（绩点 2.0）。",
      "warn.policyMust": "必修·须重修",
      "warn.policyMajorElec": "专选·重修/重选",
      "warn.policyOpt": "通选·可改选",
      "warn.retakeCapTip": "⚠ 当前有 {n} 门未清零，按校规每次申请重修不得超过 {m} 门，请尽早分批重修高学分必修课。",
      "warn.retakeScoreTip": "跟班重修取最高分正常计绩点；直接重修考最高记 C（2.0）。",
      "warn.degMarginOk": "高于 2.00 红线 +{m}",
      "warn.degMarginLow": "低于 2.00 红线 {m}",
      "warn.degCet4Passed": "✓ 已过 CET-4（{cet} ≥ 425），符合宁大学位发〔2022〕8号替代条件之一；仍建议关注院系细则。",
      "warn.degCet4Missing": "暂未查到 CET-4 ≥ 425（满足 GPA ≥ 2.0 或四级 ≥ 425 其一即可申请学位）。",
      "warn.degForeign": "外语类专业不适用 CET-4 替代，GPA 低于 2.0 请核对专业四级是否合格。",
      "warn.degRecovery": "回血估算：后续修 {next} 学分平均绩点约达 {need} 可拉回 2.00。",
      "warn.degRecoveryRetake": "单靠新课难在 40 学分内拉回 2.00，建议优先跟班重修挂科/低分高学分课。",
      "warn.yearEarnedFmt": "已获 {earn}/{att} 分 · 未过 {pct}%",
      "warn.yearTagCurrent": "本学年估算",
      "warn.yearTagCleared": "已清零",
      "warn.yearTagDemotion": "1/2 试读线",
      "warn.yearTagWarning": "1/3 预警线",
      "warn.yearTagOk": "正常",
      "warn.disclaimer": "规则说明：依据《宁夏大学本科生学籍管理规定》（宁大校发〔2025〕20号）与《宁夏大学学士学位授予办法》（宁大学位发〔2022〕8号）纯内存估算（已出分学分近似培养方案分母、官方总绩点近似学位绩点）；各学院可能另有细则，最终以学校官方书面通知为准。",
      "meta.authorPrefix": "作者",
      "daysShort": ["一", "二", "三", "四", "五", "六", "日"],
      "daysFull": ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    },
    en: {
      "login.title": "BegiNing",
      "login.subtitle": "欢迎宁来 · Timetable, Exams, Grades & Ranking",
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
      "nav.grades": "Grades & Rank",
      "nav.baElectives": "Major Audit",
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
      "rank.disclaimer": "Disclaimer: Baoyan scores cover core-course weighted averages and the ×92% academic part only, excluding bonus points. Cohort rank reflects synced students and baselines; official nomination follows university notices.",
      "abroad.bestBadge": "★ Best",
      "abroad.heroTitle": "Study Abroad Optimal Strategy",
      "abroad.best100": "Best 100-pt Mean",
      "abroad.best4": "Best 4.0 GPA",
      "abroad.ukRef": "UK Ref",
      "abroad.simTitle": "Scope Simulator (Tap to Toggle)",
      "abroad.optBest": "Best Retake",
      "abroad.optNoGen": "No Gen-Elec",
      "abroad.optNoPub": "No PE/Mil/Pol",
      "abroad.optLast2": "Last 2 Yrs",
      "abroad.copyBtn": "Copy Summary",
      "abroad.copied": "✓ Copied",
      "abroad.exportBtn": "Export CSV",
      "abroad.scopeNote": "{n} courses · {cr} cr · Weighted {w} / Arith {a}",
      "abroad.noData": "No numeric grades yet.",
      "abroad.disclaimer": "Disclaimer: GPA conversions (WES, PKU 4.0, arithmetic vs. weighted, etc.) are for strategy comparison only. Official evaluation follows NXU transcripts and target university/WES rules.",
      "elec.title": "NXU General Elective Audit",
      "elec.sub": "Classified by the 3rd digit of course code per NXU regulations (no universal total cap)",
      "elec.trackStem": "STEM / Agri",
      "elec.trackHum": "Hum / Soc / Arts",
      "elec.autoTag": "Auto",
      "elec.memoLabel": "Plan Memo",
      "elec.memoNone": "No cap",
      "elec.memoGap": "{gap} cr to {m} cr",
      "elec.memoDone": "✓ {m} cr met",
      "elec.modNat": "Natural Sciences",
      "elec.modHum": "Humanities & SocSci",
      "elec.modArt": "Arts & Aesthetics",
      "elec.codeRule1": "3rd digit = 1",
      "elec.codeRule2": "3rd digit = 2",
      "elec.codeRule3": "3rd digit = 3",
      "elec.reqMin2": "Req ≥ 2 cr",
      "elec.reqOpt": "Optional",
      "elec.met": "✓ Met",
      "elec.miss": "⚠ -{x} cr",
      "elec.earnedHead": "Passed & Counted Electives",
      "elec.inProgHead": "In Progress / Ungraded",
      "elec.failedHead": "Failed (Not Counted)",
      "elec.dupHead": "Repeated (Counted Once)",
      "elec.emptyEarned": "No passed general electives yet.",
      "elec.catTitle": "2025–2026 Elective Catalog",
      "elec.catCount": "{n} classes",
      "elec.catFilterAuto": "Missing First",
      "elec.catFilterAll": "All Modules",
      "elec.catSearch": "Search title / teacher / code…",
      "elec.catPassedTag": "✓ Done",
      "elec.catProgTag": "Taking",
      "elec.offlineTip": "Note: 2023+ cohorts also need ≥2 offline credits; repeats do not grant duplicate credits.",
      "elec.disclaimer": "Disclaimer: Module audit follows the 3rd-digit rule and 2025–2026 catalog. Confirm major-specific credit totals and offline rules with your official training plan.",
      "ba24.cohortBadge": "Class of 2024 · Business Admin",
      "ba24.sub": "18 cr Major + 12 cr Personalized (6 courses + 6 practice)",
      "ba24.jumpGenElec": "Gen-Elec (6 cr) →",
      "ba24.syncHint": "No in-progress items detected. Tap refresh after course registration.",
      "ba24.majorTitle": "Major Electives",
      "ba24.majorTarget": "18 cr required (02* college elective pool)",
      "ba24.persTitle": "Personalized Courses",
      "ba24.persTarget": "6 cr courses (3×2 cr) + 6 cr practice = 12 cr",
      "ba24.statusMet": "✓ Met",
      "ba24.statusShort": "-{cr} cr · ~{n} cls",
      "ba24.earnedLabel": "Earned {cr} cr",
      "ba24.inProgLabel": "Taking {cr} cr",
      "ba24.earnedOnlyNote": "Graded only: -{cr} cr (~{n} cls)",
      "ba24.earnedOnlyDone": "Graded credits met ✓",
      "ba24.oddTrap": "⚠ Odd-credit alert: 3-cr course leaves {cr} cr short; since electives are 2 cr, you still need 1 full 2-cr course (19 cr total).",
      "ba24.practiceTitle": "Mandatory Practice (6 cr, credited before graduation)",
      "ba24.practiceDone": "✓ Credited",
      "ba24.practicePending": "Pending",
      "ba24.secEarned": "Passed & Credited",
      "ba24.secInProg": "In Progress (Projected)",
      "ba24.secFailed": "Failed (Not Counted)",
      "ba24.secDup": "Repeated (Counted Once)",
      "ba24.emptyEarned": "No graded courses yet",
      "ba24.emptyInProg": "No in-progress items",
      "ba24.exclTitle": "Excluded Public Credit",
      "ba24.exclFallback": "9510002 Mandarin Training (1 cr) excluded from 18-cr major pool.",
      "ba24.refTitle": "Known BA 2024 Offerings",
      "ba24.refSub": "Term 6–7 electives auto-classify by EAMS course category",
      "ba24.refMajor": "Major Electives (9 · 20 cr)",
      "ba24.refPers": "Personalized (5 · 10 cr)",
      "ba24.tagEarned": "✓ Done",
      "ba24.tagInProg": "● Taking",
      "ba24.tagUnselected": "Unselected",
      "ba24.disclaimer": "Disclaimer: Calculated per Class of 2024 Business Admin rules (18 cr Major Electives excluding 95* Mandarin; 12 cr Personalized = 3 cr 2nd Classroom + 3 cr Innovation + 6 cr coursework). Official school audit governs.",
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
      "grades.kpiOfficial": "Official GPA",
      "grades.kpiBaoyan": "Baoyan",
      "grades.kpiAbroad": "Abroad",
      "grades.kpiElectives": "Electives",
      "grades.btnViewing": "Viewing",
      "grades.btnOpen": "View ›",
      "grades.disclaimerOfficial": "Disclaimer: Grades are synced from NXU EAMS and may update as pending grades post. Official certified NXU transcripts govern final records.",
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
      "warn.sheetTitle": "Academic Warning & To-Dos",
      "warn.badgeCritical": "Critical Redline",
      "warn.badgeUrgent": "Urgent To-Do",
      "warn.badgeOk": "Standing OK",
      "warn.summaryCounts": "{r} redline · {t} urgent",
      "warn.summaryRedlineOnly": "{r} redline(s)",
      "warn.summaryTodoOnly": "{t} urgent to-do(s)",
      "warn.viewDetail": "Details ›",
      "warn.barOk": "✓ Academic Standing: OK (Self-Check)",
      "warn.barCritical": "⚠ {n} Critical Redline(s) · View",
      "warn.barUrgent": "⚠ {n} Urgent Academic To-Do(s) · View",
      "warn.heroOk": "No school-level redlines or urgent make-up/retake to-dos.",
      "warn.clearedHistory": "✓ {n} previously failed course(s) already cleared.",
      "warn.secAlerts": "Active Alerts",
      "warn.secMakeups": "Upcoming Make-up Exams",
      "warn.secUncleared": "Uncleared Failures (Priority)",
      "warn.secDegree": "Degree GPA 2.0 Check",
      "warn.secYearly": "Yearly Credit Ratios (1/3 · 1/2)",
      "warn.makeupTip": "Missing a make-up exam requires retaking the course. Make-up is capped at C (2.0).",
      "warn.policyMust": "Must Retake",
      "warn.policyMajorElec": "Retake/Reselect",
      "warn.policyOpt": "Replaceable",
      "warn.retakeCapTip": "⚠ {n} uncleared courses exceed the {m}-course per-term retake limit (2025 No. 20 Art. 14).",
      "warn.retakeScoreTip": "Class retake keeps highest score; direct retake exam is capped at C (2.0).",
      "warn.degMarginOk": "+{m} above 2.00",
      "warn.degMarginLow": "{m} below 2.00",
      "warn.degCet4Passed": "✓ CET-4 {cet} (≥ 425) satisfies one alternative under 2022 No. 8; verify college rules too.",
      "warn.degCet4Missing": "No CET-4 ≥ 425 yet (degree needs GPA ≥ 2.0 OR CET-4 ≥ 425).",
      "warn.degForeign": "CET-4 does not exempt foreign-language majors; confirm TEM-4 pass status.",
      "warn.degRecovery": "Estimate: ~{need} GPA over next {next} credits recovers 2.00.",
      "warn.degRecoveryRetake": "Hard to recover in 40 new credits alone; prioritize class retakes for failed/low courses.",
      "warn.yearEarnedFmt": "{earn}/{att} cr · {pct}% unpassed",
      "warn.yearTagCurrent": "In Progress",
      "warn.yearTagCleared": "Cleared",
      "warn.yearTagDemotion": "1/2 Line",
      "warn.yearTagWarning": "1/3 Line",
      "warn.yearTagOk": "OK",
      "warn.disclaimer": "Note: Read-only estimate per NXU Regulations (2025 No. 20) and Degree Rules (2022 No. 8) using graded credits and overall GPA. Official university notices govern.",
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
    gradeSubtab: "official",
    abroadOpts: {
      bestAttempt: true,
      excludeGeneral: false,
      excludePublic: false,
      lastTwoYears: false,
    },
    electiveTrackOverride: "",
    electiveTargetMemo: 0,
    catalogFilter: "auto",
    catalogQuery: "",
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
    if (state.activePromo) renderMobilePromoContent(state.activePromo);
    if (state.dashboard) renderAll();
  }

  function applyDashboard(data, fromCache) {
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
    const sid = (data.session && data.session.student_id) || "";
    if (sid) {
      state.electiveTrackOverride = localStorage.getItem(`nxu_elective_track_${sid}`) || "";
      state.electiveTargetMemo = Number(localStorage.getItem(`nxu_elective_memo_${sid}`)) || 0;
    }
    if (!fromCache) {
      handleMobilePromo(data.announcement || null, false, false);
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
        applyDashboard(JSON.parse(cached), true);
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
    fetch("/api/announcement", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.announcement) handleMobilePromo(d.announcement, true, false);
      })
      .catch(() => {});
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

    syncMobileBA24Nav();
    populateSelectors();
    renderOverview();
    renderTimetable();
    renderExams();
    renderGrades();
    renderBA24Electives();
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
          openMobileGradesSubtab("official");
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

    renderMobileOverviewWarning(d.academic_warning);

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
      document.getElementById("mOverviewRankCardTap").addEventListener("click", () => openMobileGradesSubtab("baoyan"));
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

  function openMobileGradesSubtab(subtab) {
    state.gradeSubtab = subtab || "official";
    switchTab("grades");
    renderGrades();
  }

  function renderMobileDisclaimer(i18nKey) {
    return `<div class="m-disclaimer"><span>ⓘ</span><div>${esc(t(i18nKey))}</div></div>`;
  }

  function isGenElectiveItemM(item) {
    const cat = String(item.category || "");
    if (/通识教育选修|公共选修|公选|通选|任意选修|任选/.test(cat)) return true;
    const code = String(item.course_code || "").trim();
    const seq = String(item.course_seq || "").trim();
    return /^88[123]\d{4}(\d{3})?$/.test(code) || /^88[123]\d{4}(\d{3})?$/.test(seq);
  }

  function isPublicNonMajorCourseM(item) {
    const cat = String(item.category || "");
    const name = String(item.course_name || "");
    if (/体育|军事|思政/.test(cat)) return true;
    return /体育|太极|篮球|足球|排球|网球|羽毛球|乒乓|武术|健美|游泳|军事|军训|马克思主义|毛泽东|习近平|思想道德|近现代史纲要|形势与政策|心理健康|职业生涯|就业指导|劳动教育|国家安全/.test(name);
  }

  function computeMobileStudyAbroad(allItems, officialGpa, opts) {
    const numeric = (allItems || []).filter((i) => i.numeric_score != null && Number(i.credits) > 0);
    let filtered = numeric.slice();

    if (opts.excludeGeneral) filtered = filtered.filter((i) => !isGenElectiveItemM(i));
    if (opts.excludePublic) filtered = filtered.filter((i) => !isPublicNonMajorCourseM(i));
    if (opts.lastTwoYears) {
      const years = Array.from(
        new Set(filtered.map((i) => (String(i.semester || "").match(/^(\d{4}-\d{4})/) || [])[1]).filter(Boolean))
      ).sort();
      if (years.length >= 3) {
        const keep = new Set(years.slice(-2));
        filtered = filtered.filter((i) => {
          const m = String(i.semester || "").match(/^(\d{4}-\d{4})/);
          return m && keep.has(m[1]);
        });
      } else {
        const sems = Array.from(new Set(filtered.map((i) => i.semester).filter(Boolean))).sort();
        if (sems.length >= 3) {
          const keepS = new Set(sems.slice(-Math.ceil(sems.length / 2)));
          filtered = filtered.filter((i) => keepS.has(i.semester));
        }
      }
    }

    if (opts.bestAttempt) {
      const bestMap = new Map();
      const noCode = [];
      filtered.forEach((it) => {
        const code = String(it.course_code || "").trim();
        if (!code) { noCode.push(it); return; }
        const prev = bestMap.get(code);
        if (!prev || Number(it.numeric_score) > Number(prev.numeric_score)) bestMap.set(code, it);
      });
      filtered = Array.from(bestMap.values()).concat(noCode);
    }

    let wNum = 0, wDen = 0, aSum = 0;
    let wesNum = 0, impNum = 0, pkuNum = 0, stdNum = 0, nxuNum = 0, nxuDen = 0;
    filtered.forEach((it) => {
      const s = Number(it.numeric_score);
      const c = Number(it.credits);
      wNum += s * c;
      wDen += c;
      aSum += s;
      wesNum += (s >= 85 ? 4.0 : s >= 75 ? 3.0 : s >= 60 ? 2.0 : 0.0) * c;
      impNum += (s >= 85 ? 4.0 : s >= 70 ? 3.0 : s >= 60 ? 2.0 : 0.0) * c;
      pkuNum += (s >= 60 ? Math.min(4.0, Math.max(0.0, 4.0 - (3.0 * Math.pow(100 - s, 2)) / 1600.0)) : 0.0) * c;
      stdNum += (s >= 90 ? 4.0 : s >= 80 ? 3.0 : s >= 70 ? 2.0 : s >= 60 ? 1.0 : 0.0) * c;
      if (it.gpa != null) { nxuNum += Number(it.gpa) * c; nxuDen += c; }
    });

    const count = filtered.length;
    const weightedAvg = wDen > 0 ? wNum / wDen : null;
    const arithAvg = count > 0 ? aSum / count : null;
    const wes4 = wDen > 0 ? wesNum / wDen : null;
    const improved4 = wDen > 0 ? impNum / wDen : null;
    const pku4 = wDen > 0 ? pkuNum / wDen : null;
    const std4 = wDen > 0 ? stdNum / wDen : null;
    const nxu4 = nxuDen > 0 ? nxuNum / nxuDen : officialGpa != null ? Number(officialGpa) : null;

    const fourScales = [
      { key: "wes", val: wes4, labelZh: "WES 4.0", labelEn: "WES 4.0" },
      { key: "improved", val: improved4, labelZh: "改进 4.0", labelEn: "Improved 4.0" },
      { key: "pku", val: pku4, labelZh: "北大 4.0", labelEn: "PKU 4.0" },
      { key: "std", val: std4, labelZh: "标准 4.0", labelEn: "Standard 4.0" },
      { key: "nxu", val: nxu4, labelZh: "原校内绩点", labelEn: "NXU GPA" },
    ].filter((x) => x.val != null);

    let best4 = null;
    fourScales.forEach((x) => { if (!best4 || x.val > best4.val) best4 = x; });

    let best100 = null;
    if (weightedAvg != null && arithAvg != null) {
      best100 = arithAvg >= weightedAvg
        ? { key: "arith", val: arithAvg, labelZh: "算术均分", labelEn: "Arith Mean" }
        : { key: "weighted", val: weightedAvg, labelZh: "加权均分", labelEn: "Weighted Mean" };
    } else if (weightedAvg != null) {
      best100 = { key: "weighted", val: weightedAvg, labelZh: "加权均分", labelEn: "Weighted Mean" };
    } else if (arithAvg != null) {
      best100 = { key: "arith", val: arithAvg, labelZh: "算术均分", labelEn: "Arith Mean" };
    }

    return { items: filtered, count, totalCredits: Math.round(wDen * 100) / 100, weightedAvg, arithAvg, wes4, improved4, pku4, std4, nxu4, best4, best100 };
  }

  function computeMobileAbroadBestOverview(d) {
    const g = (d && d.grades) || {};
    const items = g.items || [];
    const offGpa = g.summary ? g.summary.weighted_gpa : null;
    const presets = [
      { bestAttempt: true, excludeGeneral: false, excludePublic: false, lastTwoYears: false },
      { bestAttempt: true, excludeGeneral: true, excludePublic: false, lastTwoYears: false },
      { bestAttempt: true, excludeGeneral: true, excludePublic: true, lastTwoYears: false },
      { bestAttempt: true, excludeGeneral: false, excludePublic: false, lastTwoYears: true },
    ];
    let top4 = null, top100 = null;
    presets.forEach((opts) => {
      const m = computeMobileStudyAbroad(items, offGpa, opts);
      if (m.best4 && (!top4 || m.best4.val > top4.val)) top4 = m.best4;
      if (m.best100 && (!top100 || m.best100.val > top100.val)) top100 = m.best100;
    });
    return { top4, top100 };
  }

  function highlightElectiveCodeM(code) {
    const s = String(code || "").trim();
    if (!s) return "—";
    if (s.length >= 3 && (s[2] === "1" || s[2] === "2" || s[2] === "3")) {
      return `<span class="m-code-hl">${esc(s.slice(0, 2))}<span class="digit-mark">${esc(s[2])}</span>${esc(s.slice(3))}</span>`;
    }
    return `<span class="m-code-hl">${esc(s)}</span>`;
  }

  function computeMobileElectiveVM(d) {
    const srv = (d && d.elective_audit) || {};
    const detectedTrack = srv.detected_track || "stem";
    const activeTrack = state.electiveTrackOverride || detectedTrack;
    const natCr = Number(srv.natural_credits || 0);
    const humCr = Number(srv.humanities_credits || 0);
    const artCr = Number(srv.arts_credits || 0);
    const totalCr = Number(srv.earned_total_credits || 0);

    const natShort = activeTrack === "humanities_arts" ? Math.max(0, Math.round((2 - natCr) * 100) / 100) : 0;
    const humShort = activeTrack === "stem" ? Math.max(0, Math.round((2 - humCr) * 100) / 100) : 0;
    const artShort = Math.max(0, Math.round((2 - artCr) * 100) / 100);
    const mandatoryMet = natShort === 0 && humShort === 0 && artShort === 0;
    const totalShortfall = Math.round((natShort + humShort + artShort) * 100) / 100;

    return {
      detectedTrack,
      activeTrack,
      earnedTotal: totalCr,
      natCr,
      humCr,
      artCr,
      natShort,
      humShort,
      artShort,
      mandatoryMet,
      totalShortfall,
      earnedCourses: srv.earned_courses || [],
      failedCourses: srv.failed_courses || [],
      duplicateCourses: srv.duplicate_courses || [],
      inProgressCourses: srv.in_progress_courses || [],
      catalog: (d && d.elective_catalog) || [],
    };
  }

  function renderGrades() {
    const d = state.dashboard;
    const g = d.grades || {};
    const gSum = g.summary || {};
    const trend = g.semester_trend || [];
    const rk = d.ranking;
    const abroadTop = computeMobileAbroadBestOverview(d);
    const elecVM = computeMobileElectiveVM(d);
    const sub = state.gradeSubtab || "official";

    let baoyanVal = "—";
    let baoyanSub = state.lang === "en" ? "Rank & core avg" : "同专业排名";
    if (rk && rk.available && rk.my_metrics) {
      baoyanVal = rk.my_metrics.baoyan_score_92 != null ? rk.my_metrics.baoyan_score_92.toFixed(2) : "—";
      const effP = rk.rank.official_percentile_top != null ? rk.rank.official_percentile_top : rk.rank.percentile_top;
      baoyanSub = `${t("rank.posFmt", { pos: rk.rank.position })} · ${t("rank.topPct", { p: effP })}`;
    }

    const abroadVal = abroadTop.top4 ? abroadTop.top4.val.toFixed(2) : "—";
    const abroadSub = abroadTop.top100
      ? (state.lang === "en" ? `Best ${abroadTop.top100.val.toFixed(2)}` : `均分 ${abroadTop.top100.val.toFixed(2)}`)
      : t("abroad.best4");

    let elecCueCls = elecVM.mandatoryMet ? "ok" : "warn";
    let elecSub = elecVM.mandatoryMet ? t("elec.met") : t("elec.miss", { x: elecVM.totalShortfall });
    if (state.electiveTargetMemo > 0 && elecVM.earnedTotal < state.electiveTargetMemo) {
      const gap = Math.round((state.electiveTargetMemo - elecVM.earnedTotal) * 100) / 100;
      elecSub = elecVM.mandatoryMet ? t("elec.memoGap", { m: state.electiveTargetMemo, gap }) : `${elecSub} · -${gap}`;
    }

    const cards = [
      {
        id: "official",
        label: t("grades.kpiOfficial"),
        val: gSum.weighted_gpa != null ? Number(gSum.weighted_gpa).toFixed(2) : "—",
        sub: `${t("overview.kpiAvg")} ${gSum.weighted_avg != null ? gSum.weighted_avg.toFixed(2) : "—"}`,
        cueCls: "",
      },
      {
        id: "baoyan",
        label: t("grades.kpiBaoyan"),
        val: baoyanVal,
        sub: baoyanSub,
        cueCls: "",
      },
      {
        id: "abroad",
        label: t("grades.kpiAbroad"),
        val: abroadVal,
        sub: abroadSub,
        cueCls: "",
      },
      {
        id: "electives",
        label: t("grades.kpiElectives"),
        val: `${elecVM.earnedTotal}`,
        sub: elecSub,
        cueCls: sub === "electives" ? "" : elecCueCls,
      },
    ];

    const kpiBox = document.getElementById("mGradesKpis");
    kpiBox.innerHTML = cards
      .map((c) => {
        const isAct = sub === c.id;
        return `
        <button type="button" role="tab" aria-selected="${isAct ? "true" : "false"}" class="m-kpi m-kpi-btn ${isAct ? "active" : ""}" data-mgsub="${c.id}">
          <div class="m-kpi-head">
            <span class="m-kpi-label">${esc(c.label)}</span>
            <span class="m-kpi-cue ${c.cueCls}">${esc(isAct ? t("grades.btnViewing") : t("grades.btnOpen"))}</span>
          </div>
          <div class="m-kpi-val tabular">${esc(c.val)}</div>
          <div class="m-kpi-sub tabular">${esc(c.sub)}</div>
        </button>`;
      })
      .join("");

    kpiBox.querySelectorAll(".m-kpi-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.gradeSubtab = btn.getAttribute("data-mgsub") || "official";
        renderGrades();
      });
    });

    ["official", "baoyan", "abroad", "electives"].forEach((id) => {
      const el = document.getElementById(`mgsub-${id}`);
      if (el) el.classList.toggle("hidden", id !== sub);
    });

    if (sub === "baoyan") {
      renderMobileRanking();
      return;
    }
    if (sub === "abroad") {
      renderMobileAbroad();
      return;
    }
    if (sub === "electives") {
      renderMobileElectives();
      return;
    }

    // Subpane 1: Official Transcript
    const sumStrip = document.getElementById("mOfficialSummary");
    if (sumStrip) {
      sumStrip.innerHTML = `
        <span>${esc(t("overview.kpiAvg"))}: <strong class="tabular">${gSum.weighted_avg != null ? gSum.weighted_avg.toFixed(2) : "—"}</strong></span>
        <span>${esc(t("grades.arith"))}: <strong class="tabular">${gSum.arithmetic_avg != null ? gSum.arithmetic_avg.toFixed(2) : "—"}</strong></span>
        <span>${esc(t("overview.kpiCredits"))}: <strong class="tabular">${gSum.total_credits != null ? gSum.total_credits : "—"}</strong></span>
        <span>${esc(t("grades.passed"))}: <strong class="tabular">${gSum.passed_courses || 0}/${gSum.total_courses || 0}</strong></span>
      `;
    }

    const warnBarEl = document.getElementById("mOfficialWarnBar");
    if (warnBarEl) {
      const aw = d.academic_warning;
      if (aw && aw.status && aw.status !== "insufficient_data") {
        let barCls = "ok";
        let barTxt = t("warn.barOk");
        if (aw.status === "critical") {
          barCls = "critical";
          barTxt = t("warn.barCritical", { n: aw.redline_count || 1 });
        } else if (aw.status === "urgent") {
          barCls = "urgent";
          barTxt = t("warn.barUrgent", { n: aw.todo_count || 1 });
        }
        warnBarEl.innerHTML = `<button id="mOfficialWarnBtn" type="button" class="m-warn-bar-btn ${barCls}"><span>${esc(barTxt)}</span><span>${esc(t("warn.viewDetail"))}</span></button>`;
        document.getElementById("mOfficialWarnBtn").addEventListener("click", openMobileWarningSheet);
      } else {
        warnBarEl.innerHTML = "";
      }
    }

    renderMobileLineChart(document.getElementById("mGradesChart"), trend, true);

    let items = (g.items || []).slice();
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
    } else {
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

    const discOff = document.getElementById("mDisclaimerOfficial");
    if (discOff) {
      discOff.innerHTML = `<span>ⓘ</span><div>${esc(t("grades.disclaimerOfficial"))}</div>`;
    }
  }

  function renderMobileRanking() {
    const box = document.getElementById("mRankingMainBox");
    if (!box) return;
    const rk = state.dashboard && state.dashboard.ranking;
    if (!rk || !rk.available) {
      box.innerHTML = `<div class="m-card"><div class="m-empty">${esc(t("rank.unavailable"))}</div></div>${renderMobileDisclaimer("rank.disclaimer")}`;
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

      ${renderMobileDisclaimer("rank.disclaimer")}
    `;
  }

  function renderMobileAbroad() {
    const box = document.getElementById("mAbroadMainBox");
    if (!box) return;
    const d = state.dashboard || {};
    const g = d.grades || {};
    const items = g.items || [];
    const offGpa = g.summary ? g.summary.weighted_gpa : null;
    const m = computeMobileStudyAbroad(items, offGpa, state.abroadOpts);

    if (!items.length || !m.count) {
      box.innerHTML = `<div class="m-card"><div class="m-empty">${esc(t("abroad.noData"))}</div></div>${renderMobileDisclaimer("abroad.disclaimer")}`;
      return;
    }

    const best4Lbl = m.best4 ? (state.lang === "en" ? m.best4.labelEn : m.best4.labelZh) : "—";
    const best100Lbl = m.best100 ? (state.lang === "en" ? m.best100.labelEn : m.best100.labelZh) : "—";
    const sc100 = m.best100 ? m.best100.val : null;
    const ukTxt = sc100 == null ? "—" : sc100 >= 85 ? "1st (85+)" : sc100 >= 80 ? "High 2:1" : sc100 >= 75 ? "2:1 (75+)" : sc100 >= 70 ? "2:2" : "Pass";

    const rows = [
      { key: "arith", name: state.lang === "en" ? "Arithmetic Mean" : "算术平均分（百分制）", val: m.arithAvg != null ? m.arithAvg.toFixed(2) : "—", best: m.best100 && m.best100.key === "arith", sub: state.lang === "en" ? "UK / AU / HK" : "英 / 澳 / 港 / 新" },
      { key: "weighted", name: state.lang === "en" ? "Weighted Mean" : "加权平均分（百分制）", val: m.weightedAvg != null ? m.weightedAvg.toFixed(2) : "—", best: m.best100 && m.best100.key === "weighted", sub: state.lang === "en" ? "UK / EU / HK" : "英 / 欧 / 港 / 新" },
      { key: "wes", name: "WES 4.0", val: m.wes4 != null ? m.wes4.toFixed(3) : "—", best: m.best4 && m.best4.key === "wes", sub: "85+=4 · 75–84=3 · 60–74=2" },
      { key: "improved", name: state.lang === "en" ? "Improved 4.0" : "改进 4.0（港新常用）", val: m.improved4 != null ? m.improved4.toFixed(3) : "—", best: m.best4 && m.best4.key === "improved", sub: "85+=4 · 70–84=3 · 60–69=2" },
      { key: "pku", name: state.lang === "en" ? "PKU 4.0" : "北大 4.0 连续算法", val: m.pku4 != null ? m.pku4.toFixed(3) : "—", best: m.best4 && m.best4.key === "pku", sub: "4 − 3(100−x)²/1600" },
      { key: "std", name: state.lang === "en" ? "Standard 4.0" : "标准 4.0 算法", val: m.std4 != null ? m.std4.toFixed(3) : "—", best: m.best4 && m.best4.key === "std", sub: "90+=4 · 80+=3 · 70+=2 · 60+=1" },
      { key: "nxu", name: state.lang === "en" ? "NXU Official GPA" : "宁大教务原绩点", val: m.nxu4 != null ? m.nxu4.toFixed(3) : "—", best: m.best4 && m.best4.key === "nxu", sub: state.lang === "en" ? "Transcript native" : "官方成绩单原值" },
    ];

    const toggles = [
      { key: "bestAttempt", label: t("abroad.optBest") },
      { key: "excludeGeneral", label: t("abroad.optNoGen") },
      { key: "excludePublic", label: t("abroad.optNoPub") },
      { key: "lastTwoYears", label: t("abroad.optLast2") },
    ];

    box.innerHTML = `
      <div class="m-card">
        <div class="m-sec-head">
          <span class="m-sec-title">🏆 ${esc(t("abroad.heroTitle"))}</span>
        </div>
        <div class="m-kpi-grid" style="margin-bottom:10px;">
          <div class="m-kpi" style="border-color:var(--accent);">
            <div class="m-kpi-label">${esc(t("abroad.best4"))}</div>
            <div class="m-kpi-val tabular" style="color:var(--accent);">${m.best4 ? m.best4.val.toFixed(3) : "—"}</div>
            <div class="m-kpi-sub">${esc(best4Lbl)}</div>
          </div>
          <div class="m-kpi" style="border-color:var(--accent);">
            <div class="m-kpi-label">${esc(t("abroad.best100"))}</div>
            <div class="m-kpi-val tabular">${m.best100 ? m.best100.val.toFixed(2) : "—"}</div>
            <div class="m-kpi-sub">${esc(best100Lbl)} · ${esc(ukTxt)}</div>
          </div>
        </div>

        <div style="font-size:12px; font-weight:600; color:var(--text-secondary); margin-bottom:6px;">${esc(t("abroad.simTitle"))}</div>
        <div class="m-sim-chips">
          ${toggles.map((tg) => `<button type="button" class="m-sim-chip ${state.abroadOpts[tg.key] ? "active" : ""}" data-mabopt="${tg.key}">${state.abroadOpts[tg.key] ? "✓" : "○"} ${esc(tg.label)}</button>`).join("")}
        </div>
        <div class="tabular" style="font-size:11.5px; color:var(--text-muted); margin-bottom:10px;">
          ${esc(t("abroad.scopeNote", { n: m.count, cr: m.totalCredits, w: m.weightedAvg != null ? m.weightedAvg.toFixed(2) : "—", a: m.arithAvg != null ? m.arithAvg.toFixed(2) : "—" }))}
        </div>
        <div style="display:flex; gap:8px;">
          <button id="mAbroadCopyBtn" class="m-icon-btn" style="flex:1; height:36px; border-radius:10px;" type="button">${esc(t("abroad.copyBtn"))}</button>
          <button id="mAbroadExpBtn" class="m-icon-btn" style="flex:1; height:36px; border-radius:10px; color:var(--accent); border-color:var(--accent);" type="button">⬇ ${esc(t("abroad.exportBtn"))}</button>
        </div>
      </div>

      <div class="m-card">
        ${rows
          .map(
            (r) => `
          <div class="m-row-item">
            <div>
              <div style="font-weight:600; font-size:13.8px;">${esc(r.name)} ${r.best ? `<span class="m-score-badge high" style="font-size:10px; padding:1.5px 6px;">${esc(t("abroad.bestBadge"))}</span>` : ""}</div>
              <div class="tabular" style="font-size:11px; color:var(--text-muted);">${esc(r.sub)}</div>
            </div>
            <span class="tabular" style="font-weight:700; font-size:16px; color:${r.best ? "var(--accent)" : "var(--text-primary)"};">${esc(r.val)}</span>
          </div>`
          )
          .join("")}
      </div>

      ${renderMobileDisclaimer("abroad.disclaimer")}
    `;

    box.querySelectorAll("[data-mabopt]").forEach((b) => {
      b.addEventListener("click", () => {
        const k = b.getAttribute("data-mabopt");
        state.abroadOpts[k] = !state.abroadOpts[k];
        renderGrades();
      });
    });

    const cpBtn = document.getElementById("mAbroadCopyBtn");
    if (cpBtn) {
      cpBtn.addEventListener("click", () => {
        const prof = d.profile || {};
        const txt = [
          `${prof.name || ""} (${(d.session && d.session.student_id) || ""})`,
          `Scope: ${m.count} courses / ${m.totalCredits} cr`,
          `Weighted: ${m.weightedAvg != null ? m.weightedAvg.toFixed(2) : "—"} | Arithmetic: ${m.arithAvg != null ? m.arithAvg.toFixed(2) : "—"}`,
          `WES 4.0: ${m.wes4 != null ? m.wes4.toFixed(3) : "—"} | Improved 4.0: ${m.improved4 != null ? m.improved4.toFixed(3) : "—"} | PKU 4.0: ${m.pku4 != null ? m.pku4.toFixed(3) : "—"} | Std 4.0: ${m.std4 != null ? m.std4.toFixed(3) : "—"}`,
        ].join("\n");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => {
            cpBtn.textContent = t("abroad.copied");
            setTimeout(() => (cpBtn.textContent = t("abroad.copyBtn")), 1500);
          });
        }
      });
    }

    const exBtn = document.getElementById("mAbroadExpBtn");
    if (exBtn) {
      exBtn.addEventListener("click", () => {
        const csvCell = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
        const header = ["Semester", "CourseCode", "CourseName", "Category", "Credits", "Score", "NumericScore", "NXU_GPA", "WES_4", "PKU_4"].join(",");
        const body = m.items
          .map((it) => {
            const s = Number(it.numeric_score);
            const wesPt = s >= 85 ? 4.0 : s >= 75 ? 3.0 : s >= 60 ? 2.0 : 0.0;
            const pkuPt = s >= 60 ? Math.min(4.0, Math.max(0.0, 4.0 - (3.0 * Math.pow(100 - s, 2)) / 1600.0)) : 0.0;
            return [csvCell(it.semester), csvCell(it.course_code), csvCell(it.course_name), csvCell(it.category), it.credits, csvCell(it.score), s, it.gpa != null ? it.gpa : "", wesPt.toFixed(1), pkuPt.toFixed(3)].join(",");
          })
          .join("\n");
        const blob = new Blob(["\ufeff" + header + "\n" + body], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `BegiNing_Transcript_${(d.session && d.session.student_id) || "export"}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
    }
  }

  function renderMobileElectives() {
    const box = document.getElementById("mElectivesMainBox");
    if (!box) return;
    const d = state.dashboard || {};
    const sid = (d.session && d.session.student_id) || "";
    const vm = computeMobileElectiveVM(d);
    const isStem = vm.activeTrack === "stem";

    const mods = [
      { key: "natural", title: t("elec.modNat"), rule: t("elec.codeRule1"), earned: vm.natCr, req: !isStem, short: vm.natShort },
      { key: "humanities", title: t("elec.modHum"), rule: t("elec.codeRule2"), earned: vm.humCr, req: isStem, short: vm.humShort },
      { key: "arts", title: t("elec.modArt"), rule: t("elec.codeRule3"), earned: vm.artCr, req: true, short: vm.artShort },
    ];

    const passedCodes = new Set(vm.earnedCourses.map((c) => c.base_code).filter(Boolean));
    const passedNames = new Set(vm.earnedCourses.map((c) => c.course_name).filter(Boolean));
    const progCodes = new Set(vm.inProgressCourses.map((c) => c.base_code).filter(Boolean));
    const missingCats = new Set();
    if (vm.natShort > 0) missingCats.add("natural");
    if (vm.humShort > 0) missingCats.add("humanities");
    if (vm.artShort > 0) missingCats.add("arts");

    let catList = vm.catalog.slice();
    if (state.catalogFilter === "auto" && missingCats.size > 0) {
      catList = catList.filter((c) => missingCats.has(c.category));
    } else if (state.catalogFilter !== "auto" && state.catalogFilter !== "all") {
      catList = catList.filter((c) => c.category === state.catalogFilter);
    }
    if (state.catalogQuery) {
      const q = state.catalogQuery.toLowerCase();
      catList = catList.filter(
        (c) => (c.course_name || "").toLowerCase().includes(q) || (c.teacher || "").toLowerCase().includes(q) || (c.course_seq || "").toLowerCase().includes(q)
      );
    }

    box.innerHTML = `
      <div class="m-card">
        <div class="m-sec-head">
          <span class="m-sec-title">${esc(t("elec.title"))}</span>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:10px;">${esc(t("elec.sub"))}</div>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <div class="m-seg">
            <button type="button" class="${isStem ? "active" : ""}" data-mtrack="stem">${esc(t("elec.trackStem"))}${vm.detectedTrack === "stem" ? "·" + esc(t("elec.autoTag")) : ""}</button>
            <button type="button" class="${!isStem ? "active" : ""}" data-mtrack="humanities_arts">${esc(t("elec.trackHum"))}${vm.detectedTrack === "humanities_arts" ? "·" + esc(t("elec.autoTag")) : ""}</button>
          </div>
          <select id="mElecMemoSel" class="m-select" style="max-width:130px; font-size:12px;">
            <option value="0" ${state.electiveTargetMemo === 0 ? "selected" : ""}>${esc(t("elec.memoNone"))}</option>
            ${[4, 6, 8, 10, 12].map((v) => `<option value="${v}" ${state.electiveTargetMemo === v ? "selected" : ""}>${v} cr</option>`).join("")}
          </select>
        </div>

        <div style="font-size:11.5px; color:var(--text-secondary); margin-bottom:2px;">${esc(t("elec.offlineTip"))}</div>
      </div>

      ${mods
        .map((mc) => {
          const cls = mc.req ? (mc.short === 0 ? "ok" : "miss") : "";
          const badge = mc.req
            ? `<span class="m-score-badge ${mc.short === 0 ? "high" : "fail"} tabular" style="font-size:11.5px;">${esc(mc.short === 0 ? t("elec.met") : t("elec.miss", { x: mc.short }))}</span>`
            : `<span class="m-score-badge pass" style="font-size:11.5px;">${esc(t("elec.reqOpt"))}</span>`;
          return `
          <div class="m-elec-mod ${cls}">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div>
                <div style="font-weight:700; font-size:14.5px;">${esc(mc.title)}</div>
                <div style="font-size:11px; color:var(--text-muted);">${esc(mc.rule)} · ${esc(mc.req ? t("elec.reqMin2") : t("elec.reqOpt"))}</div>
              </div>
              <div style="text-align:right;">
                <div class="tabular" style="font-weight:700; font-size:18px;">${mc.earned} cr</div>
                ${badge}
              </div>
            </div>
          </div>`;
        })
        .join("")}

      <div class="m-card">
        <div class="m-sec-head"><span class="m-sec-title">${esc(t("elec.earnedHead"))}</span></div>
        ${
          vm.earnedCourses.length
            ? vm.earnedCourses
                .map((c) => {
                  const modN = c.module === "natural" ? t("elec.modNat") : c.module === "humanities" ? t("elec.modHum") : c.module === "arts" ? t("elec.modArt") : "—";
                  return `
                  <div class="m-row-item">
                    <div style="min-width:0;">
                      <div style="font-weight:600; font-size:13.8px;">${esc(c.course_name)}</div>
                      <div style="font-size:11px; color:var(--text-muted);">${highlightElectiveCodeM(c.course_code || c.course_seq)} · ${esc(modN)}</div>
                    </div>
                    <div style="text-align:right; flex-shrink:0;">
                      <span class="m-score-badge high tabular">${esc(c.score || "—")}</span>
                      <div class="tabular" style="font-size:11px; color:var(--text-muted); margin-top:2px;">${c.credits}cr</div>
                    </div>
                  </div>`;
                })
                .join("")
            : `<div class="m-empty" style="padding:12px;">${esc(t("elec.emptyEarned"))}</div>`
        }
        ${vm.inProgressCourses.length ? `<div style="margin-top:8px; font-size:11.5px; color:var(--accent); font-weight:600;">${esc(t("elec.inProgHead"))}: ${vm.inProgressCourses.map((c) => esc(c.course_name)).join("、")}</div>` : ""}
        ${vm.failedCourses.length ? `<div style="margin-top:6px; font-size:11.5px; color:var(--danger);">${esc(t("elec.failedHead"))}: ${vm.failedCourses.map((c) => esc(c.course_name)).join("、")}</div>` : ""}
        ${vm.duplicateCourses.length ? `<div style="margin-top:6px; font-size:11.5px; color:var(--warn);">${esc(t("elec.dupHead"))}: ${vm.duplicateCourses.map((c) => esc(c.course_name)).join("、")}</div>` : ""}
      </div>

      <div class="m-card">
        <div class="m-sec-head">
          <span class="m-sec-title">${esc(t("elec.catTitle"))}</span>
          <span style="font-size:11px; color:var(--text-muted);">${esc(t("elec.catCount", { n: vm.catalog.length }))}</span>
        </div>
        <div class="m-filter-row">
          <select id="mElecCatSel" class="m-select" style="max-width:none; width:100%;">
            <option value="auto" ${state.catalogFilter === "auto" ? "selected" : ""}>${esc(t("elec.catFilterAuto"))}</option>
            <option value="all" ${state.catalogFilter === "all" ? "selected" : ""}>${esc(t("elec.catFilterAll"))}</option>
            <option value="natural" ${state.catalogFilter === "natural" ? "selected" : ""}>${esc(t("elec.modNat"))} (1)</option>
            <option value="humanities" ${state.catalogFilter === "humanities" ? "selected" : ""}>${esc(t("elec.modHum"))} (2)</option>
            <option value="arts" ${state.catalogFilter === "arts" ? "selected" : ""}>${esc(t("elec.modArt"))} (3)</option>
          </select>
          <input id="mElecCatSearch" class="m-input" style="height:34px; font-size:13px;" type="search" value="${esc(state.catalogQuery)}" placeholder="${esc(t("elec.catSearch"))}" />
        </div>
        <div style="max-height:360px; overflow-y:auto;">
          ${
            catList.length
              ? catList
                  .map((c) => {
                    const modN = c.category === "natural" ? t("elec.modNat") : c.category === "humanities" ? t("elec.modHum") : t("elec.modArt");
                    const done = passedCodes.has(c.base_code) || passedNames.has(c.course_name);
                    const prog = progCodes.has(c.base_code);
                    return `
                    <div class="m-row-item" style="flex-direction:column; align-items:stretch; gap:4px;">
                      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                        <strong style="font-size:13.5px;">${esc(c.course_name)}</strong>
                        ${done ? `<span class="m-score-badge pass" style="font-size:10.5px;">${esc(t("elec.catPassedTag"))}</span>` : prog ? `<span class="m-score-badge mid" style="font-size:10.5px;">${esc(t("elec.catProgTag"))}</span>` : `<span class="m-score-badge pass" style="font-size:10.5px;">${esc(modN)}</span>`}
                      </div>
                      <div style="font-size:11.5px; color:var(--text-secondary);">${highlightElectiveCodeM(c.course_seq)} · ${esc(c.teacher)}</div>
                      <div class="tabular" style="font-size:11px; color:var(--text-muted);">${esc(c.schedule)} (${c.weeks}w)</div>
                      ${c.requirement ? `<div style="font-size:11px; color:var(--warn);">⚠ ${esc(c.requirement)}</div>` : ""}
                    </div>`;
                  })
                  .join("")
              : `<div class="m-empty" style="padding:14px;">${esc(t("grades.empty"))}</div>`
          }
        </div>
      </div>

      ${renderMobileDisclaimer("elec.disclaimer")}
    `;

    box.querySelectorAll("[data-mtrack]").forEach((b) => {
      b.addEventListener("click", () => {
        const val = b.getAttribute("data-mtrack");
        state.electiveTrackOverride = val;
        if (sid) localStorage.setItem(`nxu_elective_track_${sid}`, val);
        renderGrades();
      });
    });

    const mSel = document.getElementById("mElecMemoSel");
    if (mSel) {
      mSel.addEventListener("change", (e) => {
        const v = Number(e.target.value) || 0;
        state.electiveTargetMemo = v;
        if (sid) localStorage.setItem(`nxu_elective_memo_${sid}`, String(v));
        renderGrades();
      });
    }

    const cSel = document.getElementById("mElecCatSel");
    if (cSel) {
      cSel.addEventListener("change", (e) => {
        state.catalogFilter = e.target.value;
        renderMobileElectives();
      });
    }

    const cSrch = document.getElementById("mElecCatSearch");
    if (cSrch) {
      cSrch.addEventListener("input", (e) => {
        state.catalogQuery = e.target.value.trim();
        const pos = e.target.selectionStart;
        renderMobileElectives();
        const nextI = document.getElementById("mElecCatSearch");
        if (nextI) {
          nextI.focus();
          if (pos != null && nextI.setSelectionRange) nextI.setSelectionRange(pos, pos);
        }
      });
    }
  }

  function isBA24Eligible(d) {
    if (!d) return false;
    if (d.ba24_audit && d.ba24_audit.eligible) return true;
    const prof = d.profile || {};
    const yr = String(prof.grade_year || "");
    const maj = String(prof.major || "").replace(/\s+/g, "");
    if (/2024/.test(yr) && maj === "工商管理") return true;
    const cls = String(prof.admin_class || "").replace(/\s+/g, "");
    if ((!yr || /2024/.test(yr)) && (!maj || maj === "工商管理") && cls.includes("工商管理") && (cls.startsWith("24") || cls.includes("2024"))) {
      return true;
    }
    return false;
  }

  function getOrBuildBA24Audit(d) {
    if (!d || !isBA24Eligible(d)) return null;
    if (d.ba24_audit && d.ba24_audit.eligible) return d.ba24_audit;

    const items = (d.grades && d.grades.items) || [];
    const knownMajor = [
      { module: "major_elective", base_code: "0210004", course_name: "经济法", credits: 2, term_hint: "第3学期及以前" },
      { module: "major_elective", base_code: "", course_name: "运筹学", credits: 3, term_hint: "第4学期" },
      { module: "major_elective", base_code: "0210398", course_name: "Python语言程序设计", credits: 3, term_hint: "第4学期" },
      { module: "major_elective", base_code: "0210246", course_name: "管理信息系统", credits: 2, term_hint: "第4学期" },
      { module: "major_elective", base_code: "0210053", course_name: "管理沟通", credits: 2, term_hint: "第5学期" },
      { module: "major_elective", base_code: "0210077", course_name: "质量管理", credits: 2, term_hint: "第5学期" },
      { module: "major_elective", base_code: "0210416", course_name: "数字营销", credits: 2, term_hint: "第5学期" },
      { module: "major_elective", base_code: "0210061", course_name: "商务谈判", credits: 2, term_hint: "第5学期" },
      { module: "major_elective", base_code: "0210345", course_name: "采购管理", credits: 2, term_hint: "第5学期" },
    ];
    const knownPers = [
      { module: "personalized", base_code: "", course_name: "逻辑学", credits: 2, term_hint: "早期学期" },
      { module: "personalized", base_code: "0210344", course_name: "选听讲座", credits: 2, term_hint: "第3–7学期" },
      { module: "personalized", base_code: "0220033", course_name: "营销模拟实战", credits: 2, term_hint: "第4学期" },
      { module: "personalized", base_code: "0210419", course_name: "机器学习", credits: 2, term_hint: "第5学期" },
      { module: "personalized", base_code: "", course_name: "营销策划", credits: 2, term_hint: "第5学期" },
    ];

    function buildPool(catName, target) {
      const earnedMap = new Map();
      const inProg = [];
      const failed = [];
      const dups = [];
      items.forEach((it) => {
        if (String(it.category || "").trim() !== catName) return;
        const code = String(it.course_code || "").trim();
        const name = String(it.course_name || "").trim();
        if (catName === "专业选修课" && (code.startsWith("95") || name === "普通话训练")) return;
        if (name.includes("第二课堂")) return;
        if (name.includes("创新") && name !== "创新创业导论" && code !== "5110003") return;
        const key = code || name;
        const rec = {
          course_code: code,
          base_code: code.length === 10 ? code.slice(0, 7) : code,
          course_seq: it.course_seq || "",
          course_name: name,
          category: catName,
          semester: it.semester || "",
          credits: Number(it.credits) || 0,
          score: it.score || "",
          passed: Boolean(it.passed),
        };
        if (!rec.score && it.numeric_score == null) {
          inProg.push(rec);
        } else if (!rec.passed) {
          failed.push(rec);
        } else if (rec.credits > 0) {
          const prev = earnedMap.get(key);
          const sc = Number(it.numeric_score || 0);
          if (!prev || sc > prev._num) {
            if (prev) dups.push(prev);
            rec._num = sc;
            earnedMap.set(key, rec);
          } else {
            dups.push(rec);
          }
        }
      });
      const earned = Array.from(earnedMap.values());
      const earnedCr = Math.round(earned.reduce((a, b) => a + b.credits, 0) * 100) / 100;
      const inProgCr = Math.round(inProg.reduce((a, b) => a + b.credits, 0) * 100) / 100;
      const projCr = Math.round((earnedCr + inProgCr) * 100) / 100;
      const earnedShort = Math.max(0, Math.round((target - earnedCr) * 100) / 100);
      const projShort = Math.max(0, Math.round((target - projCr) * 100) / 100);
      return {
        target_credits: target,
        earned_credits: earnedCr,
        in_progress_credits: inProgCr,
        projected_credits: projCr,
        earned_shortfall: earnedShort,
        projected_shortfall: projShort,
        earned_missing_courses: earnedShort > 0 ? Math.ceil(earnedShort / 2) : 0,
        projected_missing_courses: projShort > 0 ? Math.ceil(projShort / 2) : 0,
        earned_met: earnedShort === 0,
        projected_met: projShort === 0,
        odd_credit_trap: projShort > 0 && projShort <= 1,
        earned_courses: earned,
        in_progress_courses: inProg,
        failed_courses: failed,
        duplicate_courses: dups,
      };
    }

    const major = buildPool("专业选修课", 18);
    const pers = buildPool("个性化培养选修课", 6);
    const excluded = items
      .filter((it) => String(it.category || "").trim() === "专业选修课" && (String(it.course_code || "").startsWith("95") || it.course_name === "普通话训练"))
      .map((it) => ({
        course_code: it.course_code || "",
        course_name: it.course_name || "",
        credits: Number(it.credits) || 1,
        score: it.score || "",
        semester: it.semester || "",
        note: "公共技能认定学分，不计入本院 18 分专选池",
      }));

    const annotate = (list, sum) =>
      list.map((o) => {
        const hitE = sum.earned_courses.some((r) => (o.base_code && r.base_code === o.base_code) || r.course_name === o.course_name);
        const hitP = sum.in_progress_courses.some((r) => (o.base_code && r.base_code === o.base_code) || r.course_name === o.course_name);
        return Object.assign({}, o, { status: hitE ? "earned" : hitP ? "in_progress" : "unselected" });
      });

    return {
      eligible: true,
      cohort_label: "2024级 · 工商管理",
      major_elective: major,
      personalized: pers,
      practice_target: 6,
      practice_earned: 0,
      practice_items: [
        { key: "second_classroom", name: "第二课堂", credits: 3, recognized: false },
        { key: "innovation", name: "创新分（创新创业实践）", credits: 3, recognized: false },
      ],
      excluded_items: excluded,
      known_offerings: annotate(knownMajor, major).concat(annotate(knownPers, pers)),
      has_in_progress_sync: major.in_progress_courses.length > 0 || pers.in_progress_courses.length > 0,
    };
  }

  function syncMobileBA24Nav() {
    const eligible = isBA24Eligible(state.dashboard);
    const btn = document.getElementById("mTabBaElectivesBtn");
    const bar = document.getElementById("mTabbar") || document.querySelector(".m-tabbar");
    if (btn) btn.classList.toggle("hidden", !eligible);
    if (bar) bar.classList.toggle("cols-5", eligible);
    if (!eligible && state.tab === "ba-electives") {
      switchTab("overview");
    }
  }

  function renderBA24Electives() {
    const box = document.getElementById("mBaElectivesBox");
    if (!box) return;
    const audit = getOrBuildBA24Audit(state.dashboard);
    if (!audit) {
      box.innerHTML = "";
      return;
    }

    const major = audit.major_elective || {};
    const pers = audit.personalized || {};
    const practices = audit.practice_items || [];
    const excluded = audit.excluded_items || [];
    const offerings = audit.known_offerings || [];

    const pct = (v, tgt) => (tgt > 0 ? Math.max(0, Math.min(100, (v / tgt) * 100)) : 0);
    const majE = pct(major.earned_credits || 0, major.target_credits || 18);
    const majP = Math.min(100 - majE, pct(major.in_progress_credits || 0, major.target_credits || 18));
    const perE = pct(pers.earned_credits || 0, pers.target_credits || 6);
    const perP = Math.min(100 - perE, pct(pers.in_progress_credits || 0, pers.target_credits || 6));

    function mCourseRows(title, list, badgeCls, emptyKey) {
      return `
        <div style="margin-top:10px;">
          <div style="font-size:12px; font-weight:600; color:var(--text-secondary); margin-bottom:4px;">${esc(title)} (${(list || []).length})</div>
          ${
            (list || []).length
              ? list
                  .map(
                    (c) => `
                  <div class="m-row-item">
                    <div>
                      <div style="font-weight:600; font-size:13px;">${esc(c.course_name)}</div>
                      <div class="m-code-hl">${esc(c.semester || (state.lang === "zh" ? "本学期在修" : "In Progress"))} · ${esc(c.course_code || c.course_seq || "")} · ${c.credits}分</div>
                    </div>
                    <span class="m-score-badge ${badgeCls} tabular">${esc(c.score || (state.lang === "zh" ? "在修" : "Taking"))}</span>
                  </div>`
                  )
                  .join("")
              : `<div style="font-size:12px; color:var(--text-muted); padding:4px 0;">${esc(t(emptyKey))}</div>`
          }
        </div>`;
    }

    function mExtraBadges(mod) {
      let html = "";
      if ((mod.failed_courses || []).length) {
        html += `<div style="margin-top:8px;"><div style="font-size:11.5px; font-weight:600; color:var(--danger);">${esc(t("ba24.secFailed"))}</div>
          <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:4px;">
            ${mod.failed_courses.map((c) => `<span class="m-score-badge fail tabular">${esc(c.course_name)} (${esc(c.score)})</span>`).join("")}
          </div></div>`;
      }
      if ((mod.duplicate_courses || []).length) {
        html += `<div style="margin-top:8px;"><div style="font-size:11.5px; font-weight:600; color:var(--warn);">${esc(t("ba24.secDup"))}</div>
          <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:4px;">
            ${mod.duplicate_courses.map((c) => `<span class="m-score-badge pass tabular">${esc(c.course_name)} (${esc(c.score)})</span>`).join("")}
          </div></div>`;
      }
      return html;
    }

    function mOfferingChips(list) {
      return list
        .map((o) => {
          const tag = o.status === "earned" ? t("ba24.tagEarned") : o.status === "in_progress" ? t("ba24.tagInProg") : t("ba24.tagUnselected");
          return `<span class="m-ba24-chip ${esc(o.status)} tabular"><strong>${esc(o.course_name)}</strong> ${o.credits}分 · ${esc(tag)}</span>`;
        })
        .join("");
    }

    box.innerHTML = `
      <div class="m-card" style="padding:12px 14px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <span class="m-rank-pill" style="margin-bottom:0;">✦ ${esc(t("ba24.cohortBadge"))}</span>
          <button id="mBa24JumpGenBtn" class="m-link" type="button">${esc(t("ba24.jumpGenElec"))}</button>
        </div>
        <div style="font-size:12px; color:var(--text-muted); margin-top:6px;">
          ${esc(audit.has_in_progress_sync ? t("ba24.sub") : t("ba24.syncHint"))}
        </div>
      </div>

      <!-- Major Electives Card -->
      <div class="m-ba24-card ${major.projected_met ? "is-met" : "is-short"}">
        <div class="m-sec-head" style="margin-bottom:6px;">
          <div>
            <div class="m-sec-title">${esc(t("ba24.majorTitle"))}</div>
            <div style="font-size:11.5px; color:var(--text-muted);">${esc(t("ba24.majorTarget"))}</div>
          </div>
          <span class="m-score-badge ${major.projected_met ? "high" : "mid"} tabular">
            ${esc(major.projected_met ? t("ba24.statusMet") : t("ba24.statusShort", { cr: major.projected_shortfall, n: major.projected_missing_courses }))}
          </span>
        </div>
        <div class="m-ba24-big tabular">${major.projected_credits ?? 0} <span style="font-size:13px; color:var(--text-muted); font-weight:500;">/ ${major.target_credits ?? 18} 分</span></div>
        <div class="m-ba24-track">
          <div class="m-ba24-fill" style="width:${majE.toFixed(1)}%"></div>
          <div class="m-ba24-inprog" style="width:${majP.toFixed(1)}%"></div>
        </div>
        <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; font-size:11.5px; color:var(--text-secondary);" class="tabular">
          <span>${esc(t("ba24.earnedLabel", { cr: major.earned_credits ?? 0 }))} · ${esc(t("ba24.inProgLabel", { cr: major.in_progress_credits ?? 0 }))}</span>
          <span style="color:var(--text-muted);">${esc(major.earned_met ? t("ba24.earnedOnlyDone") : t("ba24.earnedOnlyNote", { cr: major.earned_shortfall, n: major.earned_missing_courses }))}</span>
        </div>
        ${major.odd_credit_trap ? `<div class="m-ba24-trap">${esc(t("ba24.oddTrap", { cr: major.projected_shortfall }))}</div>` : ""}
        ${mCourseRows(t("ba24.secEarned"), major.earned_courses, "high", "ba24.emptyEarned")}
        ${mCourseRows(t("ba24.secInProg"), major.in_progress_courses, "mid", "ba24.emptyInProg")}
        ${mExtraBadges(major)}
        <div style="margin-top:10px; padding:8px 10px; border-radius:10px; background:var(--bg-subtle); border:1px dashed var(--border-strong); font-size:11.5px; color:var(--text-secondary);">
          <strong>${esc(t("ba24.exclTitle"))}：</strong>
          ${excluded.length ? excluded.map((ex) => `${esc(ex.course_name)}(${ex.credits}分)`).join("、") + " — " + esc(excluded[0].note || "") : esc(t("ba24.exclFallback"))}
        </div>
      </div>

      <!-- Personalized Cultivation Card -->
      <div class="m-ba24-card ${pers.projected_met ? "is-met" : "is-short"}">
        <div class="m-sec-head" style="margin-bottom:6px;">
          <div>
            <div class="m-sec-title">${esc(t("ba24.persTitle"))}</div>
            <div style="font-size:11.5px; color:var(--text-muted);">${esc(t("ba24.persTarget"))}</div>
          </div>
          <span class="m-score-badge ${pers.projected_met ? "high" : "mid"} tabular">
            ${esc(pers.projected_met ? t("ba24.statusMet") : t("ba24.statusShort", { cr: pers.projected_shortfall, n: pers.projected_missing_courses }))}
          </span>
        </div>
        <div class="m-ba24-big tabular">${pers.projected_credits ?? 0} <span style="font-size:13px; color:var(--text-muted); font-weight:500;">/ ${pers.target_credits ?? 6} 分</span></div>
        <div class="m-ba24-track">
          <div class="m-ba24-fill" style="width:${perE.toFixed(1)}%"></div>
          <div class="m-ba24-inprog" style="width:${perP.toFixed(1)}%"></div>
        </div>
        <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; font-size:11.5px; color:var(--text-secondary);" class="tabular">
          <span>${esc(t("ba24.earnedLabel", { cr: pers.earned_credits ?? 0 }))} · ${esc(t("ba24.inProgLabel", { cr: pers.in_progress_credits ?? 0 }))}</span>
          <span style="color:var(--text-muted);">${esc(pers.earned_met ? t("ba24.earnedOnlyDone") : t("ba24.earnedOnlyNote", { cr: pers.earned_shortfall, n: pers.earned_missing_courses }))}</span>
        </div>
        <div style="margin-top:10px;">
          <div style="font-size:11.5px; font-weight:600; color:var(--text-secondary);">${esc(t("ba24.practiceTitle"))}</div>
          <div class="m-ba24-practice-row">
            ${practices
              .map(
                (p) => `
              <div class="m-ba24-practice-tile">
                <div><strong>${esc(p.name)}</strong> <span class="tabular">(${p.credits}必)</span></div>
                <span class="m-score-badge ${p.recognized ? "high" : "pass"}" style="align-self:flex-start; font-size:10.5px;">${esc(p.recognized ? t("ba24.practiceDone") : t("ba24.practicePending"))}</span>
              </div>`
              )
              .join("")}
          </div>
        </div>
        ${mCourseRows(t("ba24.secEarned"), pers.earned_courses, "high", "ba24.emptyEarned")}
        ${mCourseRows(t("ba24.secInProg"), pers.in_progress_courses, "mid", "ba24.emptyInProg")}
        ${mExtraBadges(pers)}
      </div>

      <!-- Known Offerings Reference -->
      <div class="m-card">
        <div class="m-sec-head" style="margin-bottom:4px;">
          <span class="m-sec-title">${esc(t("ba24.refTitle"))}</span>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;">${esc(t("ba24.refSub"))}</div>
        <div style="font-size:12px; font-weight:600; color:var(--text-secondary);">${esc(t("ba24.refMajor"))}</div>
        <div class="m-ba24-chips" style="margin-bottom:10px;">${mOfferingChips(offerings.filter((o) => o.module === "major_elective"))}</div>
        <div style="font-size:12px; font-weight:600; color:var(--text-secondary);">${esc(t("ba24.refPers"))}</div>
        <div class="m-ba24-chips">${mOfferingChips(offerings.filter((o) => o.module === "personalized"))}</div>
      </div>

      ${renderMobileDisclaimer("ba24.disclaimer")}
    `;

    const jBtn = document.getElementById("mBa24JumpGenBtn");
    if (jBtn) {
      jBtn.addEventListener("click", () => {
        openMobileGradesSubtab("electives");
      });
    }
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
    b.addEventListener("click", () => {
      const target = b.getAttribute("data-mgoto");
      if (target === "grades") openMobileGradesSubtab("official");
      else switchTab(target);
    })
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

  function isSafeMobilePromoHref(raw) {
    const s = (raw || "").trim();
    if (!s) return false;
    if (s.startsWith("/") && !s.startsWith("//")) return true;
    return /^https:\/\//i.test(s) || /^http:\/\/(127\.0\.0\.1|localhost|10\.0\.2\.2)(:\d+)?(\/|$)/i.test(s);
  }

  function renderMobilePromoContent(ann) {
    if (!ann) return;
    const isEn = state.lang === "en";
    const badge = (isEn && ann.badge_en) || ann.badge_zh || "";
    const title = (isEn && ann.title_en) || ann.title_zh || "";
    const body = (isEn && ann.body_en) || ann.body_zh || "";
    const ctaLabel = (isEn && ann.cta_label_en) || ann.cta_label_zh || (isEn ? "Open →" : "立即前往 →");
    const dismissLabel = (isEn && ann.dismiss_label_en) || ann.dismiss_label_zh || (isEn ? "Got it" : "我知道了");

    const badgeEl = document.getElementById("mPromoBadge");
    if (badge) {
      badgeEl.textContent = "✦ " + badge;
      badgeEl.classList.remove("hidden");
    } else {
      badgeEl.classList.add("hidden");
    }

    document.getElementById("mPromoTitle").textContent = title;
    const imgWrap = document.getElementById("mPromoImgWrap");
    const imgEl = document.getElementById("mPromoImg");
    if (ann.image_url && isSafeMobilePromoHref(ann.image_url)) {
      imgEl.src = ann.image_url.trim();
      imgWrap.classList.remove("hidden");
    } else {
      imgEl.removeAttribute("src");
      imgWrap.classList.add("hidden");
    }

    const bodyBox = document.getElementById("mPromoBody");
    bodyBox.textContent = "";
    String(body)
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const p = document.createElement("p");
        p.textContent = line;
        bodyBox.appendChild(p);
      });

    document.getElementById("mPromoDismissBtn").textContent = dismissLabel;
    const ctaBtn = document.getElementById("mPromoCtaBtn");
    if (ann.cta_url && isSafeMobilePromoHref(ann.cta_url)) {
      ctaBtn.href = ann.cta_url.trim();
      ctaBtn.textContent = ctaLabel;
      ctaBtn.classList.remove("hidden");
    } else {
      ctaBtn.removeAttribute("href");
      ctaBtn.classList.add("hidden");
    }
  }

  function closeMobilePromo(markSeen) {
    document.getElementById("mPromoBackdrop").classList.add("hidden");
    const ann = state.activePromo;
    if (markSeen && ann && ann.id && ann.show_once !== false) {
      try {
        localStorage.setItem("nxu_promo_seen_" + ann.id, "1");
      } catch (e) {}
    }
  }

  function handleMobilePromo(ann, fromLogin, forceOpen) {
    const pill = document.getElementById("mPromoBtn");
    if (!ann || !ann.enabled || (!ann.title_zh && !ann.body_zh)) {
      state.activePromo = null;
      if (pill) pill.classList.add("hidden");
      closeMobilePromo(false);
      return;
    }
    state.activePromo = ann;
    renderMobilePromoContent(ann);
    if (pill) pill.classList.remove("hidden");

    if (fromLogin && !ann.show_on_login && !forceOpen) return;
    if (!forceOpen && ann.show_once !== false && ann.id) {
      if (localStorage.getItem("nxu_promo_seen_" + ann.id) === "1") return;
    }
    document.getElementById("mPromoBackdrop").classList.remove("hidden");
  }

  document.getElementById("mPromoBtn").addEventListener("click", () => {
    if (state.activePromo) handleMobilePromo(state.activePromo, false, true);
  });
  document.getElementById("mPromoClose").addEventListener("click", () => closeMobilePromo(true));
  document.getElementById("mPromoDismissBtn").addEventListener("click", () => closeMobilePromo(true));
  document.getElementById("mPromoCtaBtn").addEventListener("click", () => closeMobilePromo(true));
  document.getElementById("mPromoBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "mPromoBackdrop") closeMobilePromo(true);
  });

  // Mobile Academic Warning Card & Bottom Sheet (NXU 2025 No.20 + 2022 No.8)
  function mobileWarnCountsLabel(w) {
    const r = Number(w.redline_count || 0);
    const td = Number(w.todo_count || 0);
    if (r > 0 && td > 0) return t("warn.summaryCounts", { r, t: td });
    if (r > 0) return t("warn.summaryRedlineOnly", { r });
    if (td > 0) return t("warn.summaryTodoOnly", { t: td });
    return "";
  }

  function renderMobileOverviewWarning(w) {
    const box = document.getElementById("mOverviewWarningBox");
    if (!box) return;
    if (!w || !w.has_alert || !w.alerts || !w.alerts.length) {
      box.innerHTML = "";
      return;
    }
    const isCrit = w.status === "critical";
    const cls = isCrit ? "critical" : "urgent";
    const isEn = state.lang === "en";
    const first = w.alerts[0];
    box.innerHTML = `
      <div id="mOverviewWarnTap" class="m-warn-card ${cls}">
        <div class="m-warn-head">
          <span class="m-warn-pill ${cls}">${isCrit ? "●" : "▲"} ${esc(isCrit ? t("warn.badgeCritical") : t("warn.badgeUrgent"))}</span>
          <span class="tabular" style="font-size:11.5px; color:var(--text-secondary); font-weight:600;">${esc(mobileWarnCountsLabel(w))} · ${esc(t("warn.viewDetail"))}</span>
        </div>
        <div style="font-weight:600; font-size:13.5px; color:var(--text-primary);">${esc(isEn ? first.title_en : first.title_zh)}</div>
        <div style="font-size:12px; color:var(--text-secondary); margin-top:2px; line-height:1.45;">${esc(isEn ? first.summary_en : first.summary_zh)}</div>
      </div>
    `;
    const tap = document.getElementById("mOverviewWarnTap");
    if (tap) tap.addEventListener("click", openMobileWarningSheet);
  }

  function openMobileWarningSheet() {
    const w = state.dashboard && state.dashboard.academic_warning;
    if (!w) return;
    const isEn = state.lang === "en";
    const statusCls = w.status === "critical" ? "critical" : w.status === "urgent" ? "urgent" : "ok";
    const badgeTxt =
      w.status === "critical"
        ? t("warn.badgeCritical")
        : w.status === "urgent"
        ? t("warn.badgeUrgent")
        : t("warn.badgeOk");

    let html = `
      <div class="m-warn-box ${statusCls}" style="background:${statusCls === "critical" ? "var(--danger-bg)" : statusCls === "urgent" ? "var(--warn-bg)" : "var(--ok-bg)"};">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <span class="m-warn-pill ${statusCls}">${esc(badgeTxt)}</span>
          ${w.has_alert ? `<span class="tabular" style="font-size:12px; font-weight:600;">${esc(mobileWarnCountsLabel(w))}</span>` : ""}
        </div>
        ${!w.has_alert ? `<div style="margin-top:6px; font-weight:500;">${esc(t("warn.heroOk"))}</div>` : ""}
        ${w.cleared_history_count > 0 ? `<div style="margin-top:5px; color:var(--ok); font-size:12px;">${esc(t("warn.clearedHistory", { n: w.cleared_history_count }))}</div>` : ""}
      </div>
    `;

    if (w.alerts && w.alerts.length) {
      html += `<div class="m-warn-sec"><div class="m-warn-sec-title">${esc(t("warn.secAlerts"))}</div>`;
      html += w.alerts
        .map(
          (a) => `
        <div class="m-warn-box ${a.severity === "critical" ? "critical" : "urgent"}">
          <div style="font-weight:600; color:var(--text-primary); margin-bottom:2px;">${esc(isEn ? a.title_en : a.title_zh)}</div>
          <div style="color:var(--text-secondary);">${esc(isEn ? a.summary_en : a.summary_zh)}</div>
          <div style="font-size:11px; color:var(--text-muted); margin-top:4px;">${esc(isEn ? a.rule_ref_en : a.rule_ref_zh)}</div>
        </div>`
        )
        .join("");
      html += `</div>`;
    }

    if (w.upcoming_makeups && w.upcoming_makeups.length) {
      html += `<div class="m-warn-sec"><div class="m-warn-sec-title"><span>${esc(t("warn.secMakeups"))}</span><span class="tabular">${w.upcoming_makeups.length}</span></div>`;
      html += w.upcoming_makeups
        .map((m) => {
          const dl =
            m.days_left === 0
              ? t("exams.today")
              : m.days_left != null
              ? t("exams.inDays", { n: m.days_left })
              : m.exam_type;
          return `
          <div class="m-row-item">
            <div style="min-width:0;">
              <div style="font-weight:600; font-size:13.5px;">${esc(m.course_name)}</div>
              <div class="tabular" style="font-size:11.5px; color:var(--text-secondary);">${esc(m.date || "—")} ${esc(m.time || "")} · ${esc(m.room || "—")}${m.seat ? " #" + esc(m.seat) : ""}</div>
            </div>
            <span class="m-warn-pill urgent tabular" style="flex-shrink:0;">${esc(dl)}</span>
          </div>`;
        })
        .join("");
      html += `<div style="font-size:11.5px; color:var(--warn); margin-top:5px;">${esc(t("warn.makeupTip"))}</div></div>`;
    }

    if (w.uncleared_failures && w.uncleared_failures.length) {
      html += `<div class="m-warn-sec"><div class="m-warn-sec-title"><span>${esc(t("warn.secUncleared"))}</span><span class="tabular">${w.uncleared_count} · ${w.uncleared_credits} cr</span></div>`;
      html += w.uncleared_failures
        .map((f) => {
          const polLbl =
            f.retake_policy === "must_retake"
              ? t("warn.policyMust")
              : f.retake_policy === "optional_replace"
              ? t("warn.policyOpt")
              : t("warn.policyMajorElec");
          return `
          <div class="m-row-item">
            <div style="min-width:0;">
              <div style="font-weight:600; font-size:13.5px;">${esc(f.course_name)}</div>
              <div class="tabular" style="font-size:11.5px; color:var(--text-secondary);">${esc(f.category || "—")} · ${f.credits} cr · ${esc(f.latest_semester || "")} (${esc(f.latest_score || "—")})</div>
            </div>
            <span class="m-warn-pill ${f.is_compulsory ? "critical" : "urgent"}" style="flex-shrink:0;">${esc(polLbl)}</span>
          </div>`;
        })
        .join("");
      html += w.retake_limit_exceeded
        ? `<div class="m-warn-box urgent" style="background:var(--warn-bg); color:var(--warn); margin-top:6px;">${esc(t("warn.retakeCapTip", { n: w.uncleared_count, m: w.retake_limit_per_term || 4 }))}</div>`
        : `<div style="font-size:11.5px; color:var(--text-muted); margin-top:5px;">${esc(t("warn.retakeScoreTip"))}</div>`;
      html += `</div>`;
    }

    const dg = w.degree_gpa || {};
    const gpaStr = dg.current_gpa != null ? Number(dg.current_gpa).toFixed(2) : "—";
    html += `<div class="m-warn-sec"><div class="m-warn-sec-title"><span>${esc(t("warn.secDegree"))}</span><strong class="tabular" style="font-size:16px; color:${dg.redline_triggered ? "var(--danger)" : "var(--text-primary)"};">${esc(gpaStr)}</strong></div>`;
    if (dg.safety_margin != null) {
      html += `<div class="tabular" style="font-size:12px; color:${dg.below_threshold ? "var(--danger)" : "var(--ok)"}; margin-bottom:4px;">${
        dg.below_threshold
          ? esc(t("warn.degMarginLow", { m: Number(dg.safety_margin).toFixed(2) }))
          : esc(t("warn.degMarginOk", { m: Number(dg.safety_margin).toFixed(2) }))
      }</div>`;
    }
    if (dg.below_threshold) {
      if (dg.cet4_exempt && dg.cet4_score != null) {
        html += `<div style="font-size:12px; color:var(--ok);">${esc(t("warn.degCet4Passed", { cet: Math.round(dg.cet4_score) }))}</div>`;
      } else if (dg.is_foreign_lang_major) {
        html += `<div style="font-size:12px; color:var(--warn);">${esc(t("warn.degForeign"))}</div>`;
      } else {
        html += `<div style="font-size:12px; color:var(--warn);">${esc(t("warn.degCet4Missing"))}</div>`;
      }
      if (dg.recovery_needed_gpa != null) {
        html += `<div style="font-size:12px; color:var(--text-secondary); margin-top:4px;">${esc(
          t("warn.degRecovery", { next: dg.recovery_next_credits || 20, need: Number(dg.recovery_needed_gpa).toFixed(2) })
        )}</div>`;
      } else if (dg.recovery_needs_retake) {
        html += `<div style="font-size:12px; color:var(--text-secondary); margin-top:4px;">${esc(t("warn.degRecoveryRetake"))}</div>`;
      }
    }
    html += `</div>`;

    const yearlyList = w.yearly_risks || [];
    if (yearlyList.length) {
      html += `<div class="m-warn-sec"><div class="m-warn-sec-title">${esc(t("warn.secYearly"))}</div>`;
      html += yearlyList
        .map((y) => {
          let fillCls = "";
          let tagCls = "ok";
          let tagTxt = t("warn.yearTagOk");
          if (y.level === "demotion_1_2") {
            fillCls = "danger";
            tagCls = y.active_risk ? "critical" : "ok";
            tagTxt = y.all_cleared_later && !y.active_risk ? t("warn.yearTagCleared") : t("warn.yearTagDemotion");
          } else if (y.level === "warning_1_3") {
            fillCls = "warn";
            tagCls = y.active_risk ? "critical" : "ok";
            tagTxt = y.all_cleared_later && !y.active_risk ? t("warn.yearTagCleared") : t("warn.yearTagWarning");
          }
          const earnedPct = Math.max(0, Math.min(100, Number(y.earned_percent || 0)));
          return `
          <div style="margin-bottom:8px;">
            <div style="display:flex; align-items:center; justify-content:space-between; font-size:12px;">
              <strong class="tabular">${esc(y.school_year)}${y.is_current_year ? ` · <span style="font-weight:400; color:var(--text-muted);">${esc(t("warn.yearTagCurrent"))}</span>` : ""}</strong>
              <span class="m-warn-pill ${tagCls}" style="font-size:10.5px; padding:1px 7px;">${esc(tagTxt)}</span>
            </div>
            <div class="m-warn-bar-track"><div class="m-warn-bar-fill ${fillCls}" style="width:${earnedPct}%"></div></div>
            <div class="tabular" style="font-size:11.5px; color:var(--text-secondary);">${esc(
              t("warn.yearEarnedFmt", { earn: y.earned_credits, att: y.attempted_credits, pct: Number(y.failed_percent || 0).toFixed(1) })
            )}</div>
          </div>`;
        })
        .join("");
      html += `</div>`;
    }

    html += renderMobileDisclaimer("warn.disclaimer");
    openSheet(t("warn.sheetTitle"), html);
  }

  boot();
})();
