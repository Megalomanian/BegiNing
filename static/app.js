(function () {
  const CACHE_KEY = "nxu_dashboard_cache_v4";
  const TOKEN_KEY = "nxu_portal_token_v4";

  const I18N = {
    zh: {
      "login.title": "欢迎宁来",
      "login.subtitle": "清爽查看课程表、考试日程与成绩排名 · 一次登录永久直达看板",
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
      "nav.grades": "成绩与排名",
      "nav.gradesShort": "成绩排名",
      "nav.baElectives": "毕业选修",
      "nav.baElectivesShort": "毕业选修",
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
      "rank.disclaimer": "免责声明：本模块按宁夏大学常规核心课程加权均分与 ×92% 折算模型进行测算，未包含科研竞赛、志愿服务等综合素质附加分；同专业名次仅基于已登录门户同学及管理员导入基准样本统计，最终推免资格与排名请以学校及所在学院当年正式公示为准。",
      "abroad.bestBadge": "★ 最优推荐",
      "abroad.heroTitle": "海外留学开成绩单 · 最优口径结论",
      "abroad.best100": "最高百分制均分",
      "abroad.best4": "最高 4.0 制绩点",
      "abroad.ukRef": "英国学位对照参考",
      "abroad.simTitle": "开单口径模拟器（实时重算）",
      "abroad.optBest": "重修/刷分仅取最高分",
      "abroad.optNoGen": "剔除通识教育选修课",
      "abroad.optNoPub": "剔除体育/军训/思政公共课",
      "abroad.optLast2": "仅看后两年 / 后半程学期",
      "abroad.copyBtn": "复制申请摘要",
      "abroad.copied": "✓ 已复制到剪贴板",
      "abroad.exportBtn": "导出明细 CSV",
      "abroad.scopeNote": "当前口径纳入 {n} 门课程 · 共 {cr} 学分 · 百分制加权 {w} / 算术 {a}",
      "abroad.colAlgo": "换算口径 / 制度",
      "abroad.colVal": "折算结果",
      "abroad.colRule": "算法说明",
      "abroad.colRegion": "常见适用地区",
      "abroad.noData": "暂无已出分数值课程，同步成绩单后自动生成留学开单测算。",
      "abroad.disclaimer": "免责声明：各换算体系及筛选口径（如算术均分、WES、北大 4.0 等）仅供参考与申请前策略对比；不同海外院校及认证机构（WES/CHESICC 等）可能采用独立计算规则或要求完整原始成绩单，开具正式成绩单与网申填报请以宁夏大学官方成绩单及目标院校官方规定为准。",
      "elec.title": "宁大通识教育选修课毕业核对",
      "elec.sub": "依据《宁夏大学本科生通识教育选修课管理办法》第 3 位课程代码自动归类核验（未设定全校统一总学分上限）",
      "elec.trackStem": "理工农专业",
      "elec.trackHum": "人文社科 / 艺术专业",
      "elec.autoTag": "自动识别",
      "elec.memoLabel": "培养方案总学分备忘",
      "elec.memoNone": "不限（按校规仅核对模块）",
      "elec.memoGap": "距个人备忘 {m} 学分还差 {gap} 学分",
      "elec.memoDone": "✓ 已达到个人备忘 {m} 学分",
      "elec.modNat": "自然科学类",
      "elec.modHum": "人文社会科学类",
      "elec.modArt": "艺术鉴赏与审美体验类",
      "elec.codeRule1": "课程代码第 3 位 = 1",
      "elec.codeRule2": "课程代码第 3 位 = 2",
      "elec.codeRule3": "课程代码第 3 位 = 3",
      "elec.reqMin2": "必选 ≥ 2 学分",
      "elec.reqOpt": "本大类未作强制",
      "elec.met": "✓ 已达标",
      "elec.miss": "⚠ 还缺 {x} 学分",
      "elec.earnedHead": "已通过且有效计分通识课（按课号去重）",
      "elec.inProgHead": "本学期在修 / 待出分通识课",
      "elec.failedHead": "未通过（不计入已修学分）",
      "elec.dupHead": "重复选修（按校规不重复计学分）",
      "elec.emptyEarned": "成绩单中暂未识别到已通过的通识教育选修课。",
      "elec.catTitle": "2025–2026 学年宁大通识教育选修课参考目录",
      "elec.catCount": "共 {n} 个教学班",
      "elec.catFilterAuto": "优先看缺口类别",
      "elec.catFilterAll": "全部类别",
      "elec.catSearch": "搜课名 / 教师 / 课程序号…",
      "elec.catPassedTag": "✓ 已修过（勿重选）",
      "elec.catProgTag": "在修中",
      "elec.offlineTip": "提示：2023 级及后续年级学生在校期间还需至少选修 2 学分线下通识选修课，且同一门课不可重复获取学分。",
      "elec.disclaimer": "免责声明：本模块严格依据《宁夏大学本科生通识教育选修课管理办法》按课程代码第 3 位及 2025–2026 课程目录进行自动化核对；跨学科专业大类归属、各专业独立要求的通识总学分以及线下课修读条件，请务必结合本专业人才培养方案与教务系统最终毕业审核结果确认。",
      "ba24.title": "24级工商管理 · 毕业选修核对",
      "ba24.sub": "专选（18学分）+ 个性化培养（12学分 = 6选 + 6必）专属进度检测",
      "ba24.cohortBadge": "2024级工商管理专属",
      "ba24.jumpGenElec": "前往查看通识教育选修课（6分）核对 →",
      "ba24.syncHint": "提示：当前快照未检测到在修明细，如刚完成第 5 学期选课请点击右上角「同步最新数据」。",
      "ba24.majorTitle": "专业教育选修课",
      "ba24.majorTarget": "毕业要求 18 学分（本院 02 开头专业选修池）",
      "ba24.persTitle": "个性化培养选修课",
      "ba24.persTarget": "课程池要求 6 学分（3门×2分）+ 固定实践 6 学分 = 共 12 学分",
      "ba24.statusMet": "✓ 预计已修满",
      "ba24.statusShort": "还差 {cr} 学分 · 约差 {n} 门",
      "ba24.earnedLabel": "已获及格：{cr} 分",
      "ba24.inProgLabel": "本学期在修：{cr} 分",
      "ba24.earnedOnlyNote": "仅按已出分：还差 {cr} 分（约 {n} 门）",
      "ba24.earnedOnlyDone": "仅按已出分已达标 ✓",
      "ba24.oddTrap": "⚠ 奇数分提醒：已含 3 学分课程（如运筹学/Python），目前仅差 {cr} 学分；因后续选修多为 2 学分，仍需再修 1 门 2 学分课（总计将达 19 学分）方可毕业。",
      "ba24.practiceTitle": "个性化固定实践必拿项（6 学分，全员毕业前认定）",
      "ba24.practiceNote": "不计入上方 6 学分选修课程缺口，毕业前由学院统一认定。",
      "ba24.practiceDone": "✓ 已认定",
      "ba24.practicePending": "毕业前认定",
      "ba24.secEarned": "已出分且及格（计入学分）",
      "ba24.secInProg": "本学期在修 / 待出分（计入预计进度）",
      "ba24.secFailed": "未通过（不计学分）",
      "ba24.secDup": "重复修读（仅取高分计一次）",
      "ba24.emptyEarned": "暂无已出分课程记录",
      "ba24.emptyInProg": "本学期暂无在修记录",
      "ba24.exclTitle": "已自动剔除的公共技能认定学分",
      "ba24.exclFallback": "9510002 普通话训练（1 学分）属公共技能认定，不计入经管院 18 学分专业选修池。",
      "ba24.refTitle": "24级工商管理已开选修课归属速查（防选混抽屉）",
      "ba24.refSub": "截至第 5 学期已开设课程清单；第 6–7 学期新开选修课将依据教务系统课程性质自动计入。",
      "ba24.refMajor": "专业教育选修池（9门 · 20分）",
      "ba24.refPers": "个性化培养课程池（5门 · 10分）",
      "ba24.tagEarned": "✓ 已修",
      "ba24.tagInProg": "● 在修",
      "ba24.tagUnselected": "未选",
      "ba24.disclaimer": "免责声明：本专属模块依据 2024 级工商管理专业毕业选修学分统计规则（专业选修 18 学分，剔除 95* 普通话训练 1 学分；个性化培养 12 学分 = 第二课堂 3 必 + 创新分 3 必 + 选修课 6 学分）及教务系统实时课程性质自动核算；后续学期培养方案微调或个人学分认定请以经济管理学院及宁夏大学教务处最终毕业审核结论为准。",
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
      "grades.title": "成绩与排名",
      "grades.sub": "官方绩点、保研名次、海外申研取高口径与通识选修核对 · 点击顶部卡片切换视角",
      "grades.kpiOfficial": "官方绩点",
      "grades.kpiBaoyan": "保研分",
      "grades.kpiAbroad": "申研分（留学）",
      "grades.kpiElectives": "选修学分",
      "grades.btnViewing": "当前查看",
      "grades.btnOpen": "查看 ›",
      "grades.summaryExactGpa": "精确均值",
      "grades.summaryWeighted": "全科加权",
      "grades.summaryArith": "全科算术",
      "grades.summaryCredits": "已获总学分",
      "grades.summaryPassed": "通过门数",
      "grades.disclaimerOfficial": "免责声明：以上绩点、加权均分及分项成绩均同步自宁夏大学教务系统当前展示记录（含未出分或缓考状态变化可能影响最终均值）；正式成绩证明与学分认定请以教务处自助打印终端或官方纸质成绩单为准。",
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
      "warn.modalTitle": "宁大学业预警与紧急待办核对",
      "warn.badgeCritical": "高危红线预警",
      "warn.badgeUrgent": "紧急学业待办",
      "warn.badgeOk": "学业状态正常",
      "warn.summaryCounts": "{r} 项红线 · {t} 项紧急待办",
      "warn.summaryRedlineOnly": "{r} 项高危红线",
      "warn.summaryTodoOnly": "{t} 项紧急待办",
      "warn.viewDetail": "查看预警与处置明细 →",
      "warn.chipOk": "✓ 学业预警：正常（自查）",
      "warn.chipCritical": "⚠ 高危预警 {n} 项 · 查看",
      "warn.chipUrgent": "⚠ 紧急待办 {n} 项 · 查看",
      "warn.heroOkTitle": "当前未触及校级学业红线，无紧急挂科或补考待办",
      "warn.heroOkSub": "已核验各学年学分通过率、学位绩点 2.0 门槛及待考补缓考日程。",
      "warn.clearedHistory": "✓ 历史上曾有 {n} 门挂科课程已通过重修/补考清零，不再计入待办欠账。",
      "warn.secAlerts": "当前触发项",
      "warn.secMakeups": "待考补缓考日程",
      "warn.secUncleared": "尚未清零挂科清单（按重修优先级排序）",
      "warn.secDegree": "学位绩点 2.0 红线核对",
      "warn.secYearly": "各学年学分获得比例（1/3 预警 · 1/2 试读）",
      "warn.makeupTip": "提示：缺考将失去补考机会，须直接重修；补考成绩最高记 C（绩点 2.0）。",
      "warn.policyMust": "必修 · 须重修",
      "warn.policyMajorElec": "专选 · 重修/重选",
      "warn.policyOpt": "通选 · 可改选",
      "warn.retakeCapTip": "⚠ 当前有 {n} 门未清零课程，按《宁夏大学本科生学籍管理规定》第十四条每次申请重修课程不得超过 {m} 门，请尽早按「高学分必修优先」分学期安排。",
      "warn.retakeScoreTip": "提示：跟班重修取最高成绩并正常计绩点；直接参加重修考试最高记 C（绩点 2.0）。",
      "warn.degCurrent": "当前参考绩点",
      "warn.degMarginOk": "高于 2.00 红线 +{m}",
      "warn.degMarginLow": "低于 2.00 红线 {m}",
      "warn.degCet4Passed": "✓ 已查到 CET-4 = {cet}（≥ 425），符合宁大学位发〔2022〕8号替代条件之一；仍建议关注所在学院学位细则并提升 GPA。",
      "warn.degCet4Missing": "未查到 CET-4 ≥ 425 成绩（满足 GPA ≥ 2.0 或 CET-4 ≥ 425 其一即可申请学士学位）。",
      "warn.degForeign": "外语类专业不适用 CET-4 替代条件，GPA 低于 2.0 时请确认国家专业外语四级是否合格。",
      "warn.degRecovery": "回血估算：若后续再修 {next} 学分，平均绩点需约 {need} 即可拉回 2.00 以上。",
      "warn.degRecoveryRetake": "回血估算：单靠后续常规修课较难在 40 学分内拉回 2.00，强烈建议优先跟班重修低分或挂科的高学分课程。",
      "warn.yearEarnedFmt": "已获 {earn} / 已出分 {att} 学分（未过 {pct}%）",
      "warn.yearTagCurrent": "本学年进行中(估算)",
      "warn.yearTagCleared": "历史已清零",
      "warn.yearTagDemotion": "触及 1/2 试读线",
      "warn.yearTagWarning": "触及 1/3 预警线",
      "warn.yearTagOk": "正常",
      "warn.disclaimer": "规则与口径说明：本模块依据《宁夏大学本科生学籍管理规定》（宁大校发〔2025〕20号，第十四、二十一、四十、四十一条）及《宁夏大学学士学位授予办法》（宁大学位发〔2022〕8号，第三条）纯内存只读核算。因系统暂未接入各专业完整人才培养方案，学年比例以成绩单中已出分学分为近似分母、学位绩点以官方总绩点近似估算，且各二级学院/学部可能另有补充预警细则；最终学业预警、试读与学位审核结果请以所在学部、书院及本科生院正式通知为准。",
      "meta.authorPrefix": "作者",
      "days": ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    },
    en: {
      "login.title": "BegiNing",
      "login.subtitle": "欢迎宁来 · Timetable, Exams, Grades & Ranking Dashboard",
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
      "nav.grades": "Grades & Rank",
      "nav.gradesShort": "Grades & Rank",
      "nav.baElectives": "Major Audit",
      "nav.baElectivesShort": "Audit",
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
      "rank.disclaimer": "Disclaimer: Baoyan scores reflect core-course credit-weighted averages and the ×92% academic component only, excluding research/competition bonus points. Cohort rank only reflects portal-synced students and admin-imported baselines; official nomination follows university and college announcements.",
      "abroad.bestBadge": "★ Highest",
      "abroad.heroTitle": "Study Abroad Optimal Transcript Strategy",
      "abroad.best100": "Best 100-pt Mean",
      "abroad.best4": "Best 4.0 Scale GPA",
      "abroad.ukRef": "UK Honours Reference",
      "abroad.simTitle": "Transcript Scope Simulator (Live)",
      "abroad.optBest": "Best attempt on retakes",
      "abroad.optNoGen": "Exclude general electives",
      "abroad.optNoPub": "Exclude PE / Military / Politics",
      "abroad.optLast2": "Upper-division (Last 2 yrs)",
      "abroad.copyBtn": "Copy Summary",
      "abroad.copied": "✓ Copied",
      "abroad.exportBtn": "Export CSV",
      "abroad.scopeNote": "{n} courses · {cr} credits · Weighted {w} / Arith {a}",
      "abroad.colAlgo": "GPA Scale / Formula",
      "abroad.colVal": "Result",
      "abroad.colRule": "Conversion Rule",
      "abroad.colRegion": "Common Regions",
      "abroad.noData": "No numeric grades yet. Sync transcript to evaluate study abroad conversions.",
      "abroad.disclaimer": "Disclaimer: GPA conversions (WES, PKU 4.0, arithmetic vs. weighted, etc.) are provided solely for application strategy comparison. Target universities and credential evaluators (e.g. WES/CHESICC) apply their own official rules to complete transcripts.",
      "elec.title": "NXU General Education Elective Audit",
      "elec.sub": "Classified automatically by the 3rd digit of the course code per NXU regulations (no universal total-credit cap assumed)",
      "elec.trackStem": "STEM / Agriculture",
      "elec.trackHum": "Humanities / Social Sci / Arts",
      "elec.autoTag": "Auto-detected",
      "elec.memoLabel": "Major Plan Total Memo",
      "elec.memoNone": "No cap (module rules only)",
      "elec.memoGap": "{gap} cr remaining to personal memo ({m} cr)",
      "elec.memoDone": "✓ Reached personal memo ({m} cr)",
      "elec.modNat": "Natural Sciences",
      "elec.modHum": "Humanities & Social Sciences",
      "elec.modArt": "Arts & Aesthetic Appreciation",
      "elec.codeRule1": "3rd code digit = 1",
      "elec.codeRule2": "3rd code digit = 2",
      "elec.codeRule3": "3rd code digit = 3",
      "elec.reqMin2": "Required ≥ 2 cr",
      "elec.reqOpt": "Optional for your track",
      "elec.met": "✓ Met",
      "elec.miss": "⚠ Need {x} cr",
      "elec.earnedHead": "Passed & Counted Electives (Deduplicated)",
      "elec.inProgHead": "In-Progress / Ungraded Electives",
      "elec.failedHead": "Failed (Not Counted)",
      "elec.dupHead": "Repeated Offerings (Counted Once)",
      "elec.emptyEarned": "No passed general education electives found yet.",
      "elec.catTitle": "2025–2026 NXU General Elective Catalog Reference",
      "elec.catCount": "{n} offerings",
      "elec.catFilterAuto": "Missing Modules First",
      "elec.catFilterAll": "All Modules",
      "elec.catSearch": "Search title, instructor, or code…",
      "elec.catPassedTag": "✓ Completed (No Repeat)",
      "elec.catProgTag": "In Progress",
      "elec.offlineTip": "Note: 2023+ cohorts must also complete at least 2 credits via offline general electives; repeating the same course does not grant duplicate credits.",
      "elec.disclaimer": "Disclaimer: Module classification follows the 3rd-digit rule in NXU's General Elective Regulations and the embedded 2025–2026 catalog. Always verify interdisciplinary track placement, major-specific total credit requirements, and offline-course rules against your official training plan.",
      "ba24.title": "2024 Business Admin · Graduation Elective Audit",
      "ba24.sub": "Major Electives (18 cr) + Personalized Cultivation (12 cr = 6 courses + 6 practice)",
      "ba24.cohortBadge": "Class of 2024 · Business Admin",
      "ba24.jumpGenElec": "View General Electives (6 cr) Audit →",
      "ba24.syncHint": "Note: No in-progress items detected in this snapshot. Click 'Sync Now' after course registration.",
      "ba24.majorTitle": "Major Electives",
      "ba24.majorTarget": "18 cr required (College 02* major elective pool)",
      "ba24.persTitle": "Personalized Cultivation Courses",
      "ba24.persTarget": "6 cr coursework (3×2 cr) + 6 cr practice = 12 cr total",
      "ba24.statusMet": "✓ Projected Met",
      "ba24.statusShort": "Need {cr} cr · ~{n} course(s)",
      "ba24.earnedLabel": "Earned: {cr} cr",
      "ba24.inProgLabel": "In progress: {cr} cr",
      "ba24.earnedOnlyNote": "Graded only: need {cr} cr (~{n} course(s))",
      "ba24.earnedOnlyDone": "Graded credits already met ✓",
      "ba24.oddTrap": "⚠ Odd-credit alert: You have a 3-cr course (e.g. Python / Operations Research) leaving {cr} cr short. Since most electives are 2 cr, you still need 1 full 2-cr course (19 cr total).",
      "ba24.practiceTitle": "Mandatory Practice Credits (6 cr, credited before graduation)",
      "ba24.practiceNote": "Tracked separately from the 6-cr coursework pool.",
      "ba24.practiceDone": "✓ Credited",
      "ba24.practicePending": "Pending recognition",
      "ba24.secEarned": "Passed & Credited",
      "ba24.secInProg": "In Progress / Ungraded (Projected)",
      "ba24.secFailed": "Failed (Not Counted)",
      "ba24.secDup": "Repeated (Counted Once)",
      "ba24.emptyEarned": "No graded courses yet",
      "ba24.emptyInProg": "No in-progress courses this term",
      "ba24.exclTitle": "Excluded Public Skill Credit",
      "ba24.exclFallback": "9510002 Mandarin Training (1 cr) is excluded from the 18-cr major elective pool.",
      "ba24.refTitle": "Known BA 2024 Electives Quick Reference",
      "ba24.refSub": "Offerings up to Term 5; Term 6–7 electives auto-classify by EAMS course category.",
      "ba24.refMajor": "Major Electives (9 courses · 20 cr)",
      "ba24.refPers": "Personalized Courses (5 courses · 10 cr)",
      "ba24.tagEarned": "✓ Done",
      "ba24.tagInProg": "● Taking",
      "ba24.tagUnselected": "Unselected",
      "ba24.disclaimer": "Disclaimer: Calculated for Class of 2024 Business Administration rules (18 cr Major Electives excluding 95* Mandarin Training; 12 cr Personalized Cultivation = 3 cr 2nd Classroom + 3 cr Innovation + 6 cr coursework). Official graduation audit by the School of Economics & Management and NXU EAMS governs.",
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
      "grades.title": "Grades & Ranking",
      "grades.sub": "Official GPA, Baoyan rank, study-abroad optimizer & general electives · Tap cards to switch",
      "grades.kpiOfficial": "Official GPA",
      "grades.kpiBaoyan": "Baoyan Score",
      "grades.kpiAbroad": "Study Abroad",
      "grades.kpiElectives": "Electives",
      "grades.btnViewing": "Viewing",
      "grades.btnOpen": "View ›",
      "grades.summaryExactGpa": "Exact GPA",
      "grades.summaryWeighted": "Weighted Mean",
      "grades.summaryArith": "Arith Mean",
      "grades.summaryCredits": "Earned Credits",
      "grades.summaryPassed": "Passed",
      "grades.disclaimerOfficial": "Disclaimer: Grades and GPAs are synced directly from NXU EAMS and may change as pending or deferred grades post. Official certified transcripts issued by the NXU Registrar govern final academic records.",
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
      "warn.modalTitle": "NXU Academic Warning & Urgent To-Dos",
      "warn.badgeCritical": "Critical Redline",
      "warn.badgeUrgent": "Urgent Academic To-Do",
      "warn.badgeOk": "Academic Standing OK",
      "warn.summaryCounts": "{r} redline(s) · {t} urgent item(s)",
      "warn.summaryRedlineOnly": "{r} critical redline(s)",
      "warn.summaryTodoOnly": "{t} urgent item(s)",
      "warn.viewDetail": "View warning breakdown →",
      "warn.chipOk": "✓ Academic Standing: OK",
      "warn.chipCritical": "⚠ {n} Redline Alert(s) · View",
      "warn.chipUrgent": "⚠ {n} Urgent To-Do(s) · View",
      "warn.heroOkTitle": "No school-level academic redlines or urgent make-up/retake to-dos",
      "warn.heroOkSub": "Checked academic-year credit ratios, degree GPA 2.0 threshold, and make-up exams.",
      "warn.clearedHistory": "✓ {n} previously failed course(s) have already been cleared via retake/make-up.",
      "warn.secAlerts": "Active Alerts",
      "warn.secMakeups": "Upcoming Make-up / Deferred Exams",
      "warn.secUncleared": "Uncleared Failed Courses (Retake Priority)",
      "warn.secDegree": "Degree GPA 2.0 Redline Check",
      "warn.secYearly": "Academic-Year Credit Ratios (1/3 Warning · 1/2 Probation)",
      "warn.makeupTip": "Note: Missing a make-up exam forfeits the attempt and requires retaking the course. Make-up scores are capped at C (GPA 2.0).",
      "warn.policyMust": "Compulsory · Must Retake",
      "warn.policyMajorElec": "Major Elec · Retake/Reselect",
      "warn.policyOpt": "Gen Elec · Replaceable",
      "warn.retakeCapTip": "⚠ {n} uncleared courses exceed the NXU limit of {m} retake applications per semester (2025 No. 20 Art. 14). Prioritize high-credit compulsory courses across terms.",
      "warn.retakeScoreTip": "Tip: Retaking with a class keeps the highest score with normal GPA; direct retake exam is capped at C (GPA 2.0).",
      "warn.degCurrent": "Reference GPA",
      "warn.degMarginOk": "+{m} above 2.00 threshold",
      "warn.degMarginLow": "{m} below 2.00 threshold",
      "warn.degCet4Passed": "✓ CET-4 = {cet} (≥ 425) recorded, satisfying one alternative condition under NXU Degree Regs (2022 No. 8). Still verify college rules and raise GPA.",
      "warn.degCet4Missing": "No CET-4 ≥ 425 recorded yet (Bachelor's degree requires GPA ≥ 2.0 OR CET-4 ≥ 425).",
      "warn.degForeign": "CET-4 does not substitute for foreign-language majors; confirm TEM-4 pass status if GPA < 2.0.",
      "warn.degRecovery": "Recovery estimate: Averaging ~{need} GPA over the next {next} credits brings GPA back to 2.00.",
      "warn.degRecoveryRetake": "Recovery estimate: Hard to recover within 40 new credits alone — prioritize retaking failed/low-score high-credit courses with a class.",
      "warn.yearEarnedFmt": "Earned {earn} / Graded {att} cr ({pct}% unpassed)",
      "warn.yearTagCurrent": "In Progress (Est.)",
      "warn.yearTagCleared": "Cleared Later",
      "warn.yearTagDemotion": "≥1/2 Probation Line",
      "warn.yearTagWarning": "≥1/3 Warning Line",
      "warn.yearTagOk": "Normal",
      "warn.disclaimer": "Rule & Scope Note: Computed read-only in memory per NXU Undergraduate Regulations (2025 No. 20, Art. 14, 21, 40, 41) and Bachelor's Degree Regulations (2022 No. 8, Art. 3). Because full major training plans are not synced, yearly ratios use graded transcript credits and degree GPA approximates via overall GPA. Individual colleges may enforce additional thresholds; official university notices govern.",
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

  function applyDashboardPayload(data, fromCache) {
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
    const sid = (data.session && data.session.student_id) || "";
    if (sid) {
      state.electiveTrackOverride = localStorage.getItem(`nxu_elective_track_${sid}`) || "";
      state.electiveTargetMemo = Number(localStorage.getItem(`nxu_elective_memo_${sid}`)) || 0;
    }
    if (!fromCache) {
      handlePromoAnnouncement(data.announcement || null, false, false);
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

    if (state.activePromo) {
      renderPromoModalContent(state.activePromo);
    }
    const warnModal = document.getElementById("warningDetailModal");
    if (warnModal && !warnModal.classList.contains("hidden")) {
      renderWarningModalContent();
    }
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
        applyDashboardPayload(cached, true);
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
    fetch("/api/announcement", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.announcement) {
          handlePromoAnnouncement(d.announcement, true, false);
        }
      })
      .catch(() => {});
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

    syncBA24NavVisibility();
    populateControls();
    renderHeader();
    renderOverview();
    renderTimetable();
    renderExams();
    renderGrades();
    renderBA24Electives();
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
    } else if (state.tab === "ba-electives") {
      h2.textContent = t("ba24.title");
      sub.textContent = t("ba24.sub");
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
          openGradesSubtab("official");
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

    // Overview Academic Warning Strip (quiet when healthy; surfaces only verified redlines & urgent to-dos)
    renderOverviewWarningStrip(d.academic_warning);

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
      document.getElementById("overviewGotoRankBtn").addEventListener("click", () => openGradesSubtab("baoyan"));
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

  function openGradesSubtab(subtab) {
    state.gradeSubtab = subtab || "official";
    switchTab("grades");
    renderGrades();
  }

  function renderDisclaimerHtml(i18nKey) {
    return `<div class="module-disclaimer"><span>ⓘ</span><div>${esc(t(i18nKey))}</div></div>`;
  }

  function isGenElectiveItemJS(item) {
    const cat = String(item.category || "");
    if (/通识教育选修|公共选修|公选|通选|任意选修|任选/.test(cat)) return true;
    const code = String(item.course_code || "").trim();
    const seq = String(item.course_seq || "").trim();
    return /^88[123]\d{4}(\d{3})?$/.test(code) || /^88[123]\d{4}(\d{3})?$/.test(seq);
  }

  function isPublicNonMajorCourseJS(item) {
    const cat = String(item.category || "");
    const name = String(item.course_name || "");
    if (/体育|军事|思政/.test(cat)) return true;
    return /体育|太极|篮球|足球|排球|网球|羽毛球|乒乓|武术|健美|游泳|军事|军训|马克思主义|毛泽东|习近平|思想道德|近现代史纲要|形势与政策|心理健康|职业生涯|就业指导|劳动教育|国家安全/.test(name);
  }

  function computeStudyAbroadMetrics(allItems, officialGpa, opts) {
    const numeric = (allItems || []).filter((i) => i.numeric_score != null && Number(i.credits) > 0);
    let filtered = numeric.slice();

    if (opts.excludeGeneral) {
      filtered = filtered.filter((i) => !isGenElectiveItemJS(i));
    }
    if (opts.excludePublic) {
      filtered = filtered.filter((i) => !isPublicNonMajorCourseJS(i));
    }
    if (opts.lastTwoYears) {
      const years = Array.from(
        new Set(
          filtered
            .map((i) => {
              const m = String(i.semester || "").match(/^(\d{4}-\d{4})/);
              return m ? m[1] : "";
            })
            .filter(Boolean)
        )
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
        if (!code) {
          noCode.push(it);
          return;
        }
        const prev = bestMap.get(code);
        if (!prev || Number(it.numeric_score) > Number(prev.numeric_score)) {
          bestMap.set(code, it);
        }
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

      const wesPt = s >= 85 ? 4.0 : s >= 75 ? 3.0 : s >= 60 ? 2.0 : 0.0;
      const impPt = s >= 85 ? 4.0 : s >= 70 ? 3.0 : s >= 60 ? 2.0 : 0.0;
      const pkuPt = s >= 60 ? Math.min(4.0, Math.max(0.0, 4.0 - (3.0 * Math.pow(100 - s, 2)) / 1600.0)) : 0.0;
      const stdPt = s >= 90 ? 4.0 : s >= 80 ? 3.0 : s >= 70 ? 2.0 : s >= 60 ? 1.0 : 0.0;

      wesNum += wesPt * c;
      impNum += impPt * c;
      pkuNum += pkuPt * c;
      stdNum += stdPt * c;

      if (it.gpa != null) {
        nxuNum += Number(it.gpa) * c;
        nxuDen += c;
      }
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
      { key: "wes", val: wes4, labelZh: "WES 4.0 认证口径", labelEn: "WES 4.0 Scale" },
      { key: "improved", val: improved4, labelZh: "改进 4.0（港新常用）", labelEn: "Improved 4.0 (HK/SG)" },
      { key: "pku", val: pku4, labelZh: "北大 4.0 连续曲线", labelEn: "PKU 4.0 Formula" },
      { key: "std", val: std4, labelZh: "标准 4.0（美加通用）", labelEn: "Standard 4.0" },
      { key: "nxu", val: nxu4, labelZh: "宁大原校内绩点", labelEn: "NXU Native GPA" },
    ].filter((x) => x.val != null);

    let best4 = null;
    fourScales.forEach((x) => {
      if (!best4 || x.val > best4.val) best4 = x;
    });

    let best100 = null;
    if (weightedAvg != null && arithAvg != null) {
      best100 =
        arithAvg >= weightedAvg
          ? { key: "arith", val: arithAvg, labelZh: "算术平均分", labelEn: "Arithmetic Mean" }
          : { key: "weighted", val: weightedAvg, labelZh: "加权平均分", labelEn: "Weighted Mean" };
    } else if (weightedAvg != null) {
      best100 = { key: "weighted", val: weightedAvg, labelZh: "加权平均分", labelEn: "Weighted Mean" };
    } else if (arithAvg != null) {
      best100 = { key: "arith", val: arithAvg, labelZh: "算术平均分", labelEn: "Arithmetic Mean" };
    }

    return {
      items: filtered,
      count,
      totalCredits: Math.round(wDen * 100) / 100,
      weightedAvg,
      arithAvg,
      wes4,
      improved4,
      pku4,
      std4,
      nxu4,
      best4,
      best100,
    };
  }

  function computeAbroadBestOverview(d) {
    const g = (d && d.grades) || {};
    const items = g.items || [];
    const offGpa = g.summary ? g.summary.weighted_gpa : null;
    const presets = [
      { nameZh: "全科(重修取高)", nameEn: "All (Best Attempt)", opts: { bestAttempt: true, excludeGeneral: false, excludePublic: false, lastTwoYears: false } },
      { nameZh: "剔除通识选修", nameEn: "Core Only", opts: { bestAttempt: true, excludeGeneral: true, excludePublic: false, lastTwoYears: false } },
      { nameZh: "纯专业核心", nameEn: "Major Core", opts: { bestAttempt: true, excludeGeneral: true, excludePublic: true, lastTwoYears: false } },
      { nameZh: "后两年课程", nameEn: "Last 2 Years", opts: { bestAttempt: true, excludeGeneral: false, excludePublic: false, lastTwoYears: true } },
    ];
    let top4 = null;
    let top100 = null;
    presets.forEach((p) => {
      const m = computeStudyAbroadMetrics(items, offGpa, p.opts);
      if (m.best4 && (!top4 || m.best4.val > top4.val)) {
        top4 = { val: m.best4.val, labelZh: `${m.best4.labelZh} · ${p.nameZh}`, labelEn: `${m.best4.labelEn} · ${p.nameEn}` };
      }
      if (m.best100 && (!top100 || m.best100.val > top100.val)) {
        top100 = { val: m.best100.val, labelZh: `${m.best100.labelZh} · ${p.nameZh}`, labelEn: `${m.best100.labelEn} · ${p.nameEn}` };
      }
    });
    return { top4, top100 };
  }

  function ukDegreeHint(score) {
    if (score == null) return "—";
    if (score >= 85) return state.lang === "en" ? "1st Class (85+)" : "一等学位区间 (85+)";
    if (score >= 80) return state.lang === "en" ? "High 2:1 (80–84)" : "高二等一区间 (80–84)";
    if (score >= 75) return state.lang === "en" ? "2:1 Honours (75–79)" : "二等一学位区间 (75–79)";
    if (score >= 70) return state.lang === "en" ? "2:2 Honours (70–74)" : "二等二学位区间 (70–74)";
    return state.lang === "en" ? "Pass (<70)" : "及格区间 (<70)";
  }

  function highlightElectiveCode(code) {
    const s = String(code || "").trim();
    if (!s) return "—";
    if (s.length >= 3 && (s[2] === "1" || s[2] === "2" || s[2] === "3")) {
      return `<span class="code-hl">${esc(s.slice(0, 2))}<span class="digit-mark">${esc(s[2])}</span>${esc(s.slice(3))}</span>`;
    }
    return `<span class="code-hl">${esc(s)}</span>`;
  }

  function computeElectiveViewModel(d) {
    const srv = (d && d.elective_audit) || {};
    const detectedTrack = srv.detected_track || "stem";
    const activeTrack = state.electiveTrackOverride || detectedTrack;
    const natCr = Number(srv.natural_credits || 0);
    const humCr = Number(srv.humanities_credits || 0);
    const artCr = Number(srv.arts_credits || 0);
    const othCr = Number(srv.other_credits || 0);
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
      othCr,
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
    const cets = g.cet_scores || [];
    const rk = d.ranking;
    const abroadTop = computeAbroadBestOverview(d);
    const elecVM = computeElectiveViewModel(d);
    const sub = state.gradeSubtab || "official";

    // Card 2 summary
    let baoyanVal = "—";
    let baoyanSub = state.lang === "en" ? "Core mean & rank" : "同专业排名测算";
    if (rk && rk.available && rk.my_metrics) {
      baoyanVal = rk.my_metrics.baoyan_score_92 != null ? rk.my_metrics.baoyan_score_92.toFixed(2) : "—";
      const effP = rk.rank.official_percentile_top != null ? rk.rank.official_percentile_top : rk.rank.percentile_top;
      baoyanSub = `${t("rank.posFmt", { pos: rk.rank.position })} · ${t("rank.topPct", { p: effP })}`;
    }

    // Card 3 summary
    const abroadVal = abroadTop.top4 ? abroadTop.top4.val.toFixed(2) : "—";
    const abroadSub = abroadTop.top100
      ? (state.lang === "en" ? `Best 100-pt ${abroadTop.top100.val.toFixed(2)}` : `最高百分制 ${abroadTop.top100.val.toFixed(2)}`)
      : t("abroad.best4");

    // Card 4 summary
    const elecVal = `${elecVM.earnedTotal}`;
    let elecCueCls = elecVM.mandatoryMet ? "ok" : "warn";
    let elecSub = elecVM.mandatoryMet
      ? t("elec.met")
      : t("elec.miss", { x: elecVM.totalShortfall });
    if (state.electiveTargetMemo > 0 && elecVM.earnedTotal < state.electiveTargetMemo) {
      const gap = Math.round((state.electiveTargetMemo - elecVM.earnedTotal) * 100) / 100;
      elecSub = elecVM.mandatoryMet
        ? t("elec.memoGap", { m: state.electiveTargetMemo, gap })
        : `${elecSub} · -${gap}cr`;
    }

    const cards = [
      {
        id: "official",
        label: t("grades.kpiOfficial"),
        val: gSum.weighted_gpa != null ? Number(gSum.weighted_gpa).toFixed(2) : "—",
        sub: `${t("grades.summaryWeighted")} ${gSum.weighted_avg != null ? gSum.weighted_avg.toFixed(2) : "—"} · ${gSum.total_credits != null ? gSum.total_credits : "—"} cr`,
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
        val: elecVal,
        sub: elecSub,
        cueCls: sub === "electives" ? "" : elecCueCls,
      },
    ];

    const kpiBox = document.getElementById("gradesKpis");
    kpiBox.innerHTML = cards
      .map((c) => {
        const isAct = sub === c.id;
        const cueTxt = isAct ? t("grades.btnViewing") : t("grades.btnOpen");
        return `
        <button type="button" role="tab" aria-selected="${isAct ? "true" : "false"}" class="kpi-card kpi-tab-btn ${isAct ? "active" : ""}" data-gsub="${c.id}">
          <div class="kpi-btn-head">
            <span class="kpi-label">${esc(c.label)}</span>
            <span class="kpi-btn-cue ${c.cueCls}">${esc(cueTxt)}</span>
          </div>
          <div class="kpi-value tabular">${esc(c.val)}</div>
          <div class="kpi-sub tabular">${esc(c.sub)}</div>
        </button>`;
      })
      .join("");

    kpiBox.querySelectorAll(".kpi-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.gradeSubtab = btn.getAttribute("data-gsub") || "official";
        renderGrades();
      });
    });

    // Show/hide 4 subpanes
    ["official", "baoyan", "abroad", "electives"].forEach((id) => {
      const el = document.getElementById(`gsub-${id}`);
      if (el) el.classList.toggle("hidden", id !== sub);
    });

    if (sub === "baoyan") {
      renderRanking();
      return;
    }
    if (sub === "abroad") {
      renderStudyAbroad();
      return;
    }
    if (sub === "electives") {
      renderElectives();
      return;
    }

    // Subpane 1: Official Transcript
    const stripEl = document.getElementById("officialSummaryStrip");
    if (stripEl) {
      const aw = d.academic_warning;
      let warnChipHtml = "";
      if (aw && aw.status && aw.status !== "insufficient_data") {
        let chipCls = "ok";
        let chipLbl = t("warn.chipOk");
        if (aw.status === "critical") {
          chipCls = "critical";
          chipLbl = t("warn.chipCritical", { n: aw.redline_count || 1 });
        } else if (aw.status === "urgent") {
          chipCls = "urgent";
          chipLbl = t("warn.chipUrgent", { n: aw.todo_count || 1 });
        }
        warnChipHtml = `<button id="officialWarnChipBtn" type="button" class="warning-status-chip ${chipCls}">${esc(chipLbl)}</button>`;
      }
      stripEl.innerHTML = `
        <span class="summary-chip">${esc(t("grades.summaryExactGpa"))}：<strong class="tabular">${gSum.calculated_gpa != null ? gSum.calculated_gpa.toFixed(3) : "—"}</strong></span>
        <span class="summary-chip">${esc(t("grades.summaryWeighted"))}：<strong class="tabular">${gSum.weighted_avg != null ? gSum.weighted_avg.toFixed(2) : "—"}</strong></span>
        <span class="summary-chip">${esc(t("grades.summaryArith"))}：<strong class="tabular">${gSum.arithmetic_avg != null ? gSum.arithmetic_avg.toFixed(2) : "—"}</strong></span>
        <span class="summary-chip">${esc(t("grades.summaryCredits"))}：<strong class="tabular">${gSum.total_credits != null ? gSum.total_credits : "—"}</strong></span>
        <span class="summary-chip">${esc(t("grades.summaryPassed"))}：<strong class="tabular">${gSum.passed_courses || 0} / ${gSum.total_courses || 0}</strong></span>
        ${warnChipHtml}
      `;
      const warnBtn = document.getElementById("officialWarnChipBtn");
      if (warnBtn) warnBtn.addEventListener("click", openWarningModal);
    }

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

    let items = (g.items || []).slice();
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
    } else {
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

    const discOff = document.getElementById("disclaimerOfficial");
    if (discOff) {
      discOff.innerHTML = `<span>ⓘ</span><div>${esc(t("grades.disclaimerOfficial"))}</div>`;
    }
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
      box.innerHTML = `
        <div class="panel-card"><div class="empty-state">${esc(t("rank.unavailable"))}</div></div>
        ${renderDisclaimerHtml("rank.disclaimer")}
      `;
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

      ${renderDisclaimerHtml("rank.disclaimer")}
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

  function renderStudyAbroad() {
    const box = document.getElementById("abroadMainBox");
    if (!box) return;
    const d = state.dashboard || {};
    const g = d.grades || {};
    const items = g.items || [];
    const offGpa = g.summary ? g.summary.weighted_gpa : null;

    const m = computeStudyAbroadMetrics(items, offGpa, state.abroadOpts);
    const bestOver = computeAbroadBestOverview(d);

    if (!items.length || !m.count) {
      box.innerHTML = `
        <div class="panel-card"><div class="empty-state">${esc(t("abroad.noData"))}</div></div>
        ${renderDisclaimerHtml("abroad.disclaimer")}
      `;
      return;
    }

    const best100Lbl = m.best100 ? (state.lang === "en" ? m.best100.labelEn : m.best100.labelZh) : "—";
    const best4Lbl = m.best4 ? (state.lang === "en" ? m.best4.labelEn : m.best4.labelZh) : "—";
    const preset100Hint = bestOver.top100
      ? (state.lang === "en" ? `Preset Peak: ${bestOver.top100.val.toFixed(2)} (${bestOver.top100.labelEn})` : `全方案峰值 ${bestOver.top100.val.toFixed(2)}（${bestOver.top100.labelZh}）`)
      : "";
    const preset4Hint = bestOver.top4
      ? (state.lang === "en" ? `Preset Peak: ${bestOver.top4.val.toFixed(3)} (${bestOver.top4.labelEn})` : `全方案峰值 ${bestOver.top4.val.toFixed(3)}（${bestOver.top4.labelZh}）`)
      : "";

    const rows = [
      {
        key: "arith",
        group: "100",
        name: state.lang === "en" ? "Arithmetic Mean (100-pt)" : "算术平均分（百分制）",
        val: m.arithAvg != null ? m.arithAvg.toFixed(2) : "—",
        isBest: m.best100 && m.best100.key === "arith",
        rule: state.lang === "en" ? "Equal weight per course" : "各门课程等权重平均（适合学分小、分数高的选修拉分）",
        region: state.lang === "en" ? "UK / AU / HK / SG" : "英 / 澳 / 港 / 新",
      },
      {
        key: "weighted",
        group: "100",
        name: state.lang === "en" ? "Credit-Weighted Mean (100-pt)" : "学分加权均分（百分制）",
        val: m.weightedAvg != null ? m.weightedAvg.toFixed(2) : "—",
        isBest: m.best100 && m.best100.key === "weighted",
        rule: state.lang === "en" ? "Σ(Score × Credits) / ΣCredits" : "Σ(成绩×学分) / Σ学分（适合高学分专业主干课高分）",
        region: state.lang === "en" ? "UK / EU / HK / SG" : "英 / 欧 / 港 / 新 / 澳",
      },
      {
        key: "wes",
        group: "4",
        name: state.lang === "en" ? "WES 4.0 Scale" : "WES 4.0 认证算法",
        val: m.wes4 != null ? m.wes4.toFixed(3) : "—",
        isBest: m.best4 && m.best4.key === "wes",
        rule: "85–100=4.0 · 75–84=3.0 · 60–74=2.0",
        region: state.lang === "en" ? "US / Canada" : "美 / 加（ECE/WES 认证最常用）",
      },
      {
        key: "improved",
        group: "4",
        name: state.lang === "en" ? "Improved 4.0 Scale" : "改进 4.0 算法",
        val: m.improved4 != null ? m.improved4.toFixed(3) : "—",
        isBest: m.best4 && m.best4.key === "improved",
        rule: "85–100=4.0 · 70–84=3.0 · 60–69=2.0",
        region: state.lang === "en" ? "HK / SG / AU" : "港 / 新 / 澳部分院校",
      },
      {
        key: "pku",
        group: "4",
        name: state.lang === "en" ? "PKU 4.0 Continuous" : "北大 4.0 连续算法",
        val: m.pku4 != null ? m.pku4.toFixed(3) : "—",
        isBest: m.best4 && m.best4.key === "pku",
        rule: "4 − 3×(100−x)² / 1600 (≥60)",
        region: state.lang === "en" ? "US / HK / SG" : "美 / 港 / 新网申自填常用",
      },
      {
        key: "std",
        group: "4",
        name: state.lang === "en" ? "Standard 4.0 Scale" : "标准 4.0 算法",
        val: m.std4 != null ? m.std4.toFixed(3) : "—",
        isBest: m.best4 && m.best4.key === "std",
        rule: "90+=4.0 · 80–89=3.0 · 70–79=2.0 · 60–69=1.0",
        region: state.lang === "en" ? "North America" : "北美传统分级换算",
      },
      {
        key: "nxu",
        group: "4",
        name: state.lang === "en" ? "NXU Official GPA" : "宁大教务原绩点",
        val: m.nxu4 != null ? m.nxu4.toFixed(3) : "—",
        isBest: m.best4 && m.best4.key === "nxu",
        rule: state.lang === "en" ? "Direct NXU transcript GPA" : "直接采用教务系统原绩点",
        region: state.lang === "en" ? "Official Transcript" : "官方成绩单原值对照",
      },
    ];

    const toggles = [
      { key: "bestAttempt", label: t("abroad.optBest") },
      { key: "excludeGeneral", label: t("abroad.optNoGen") },
      { key: "excludePublic", label: t("abroad.optNoPub") },
      { key: "lastTwoYears", label: t("abroad.optLast2") },
    ];

    box.innerHTML = `
      <div class="panel-card">
        <div class="panel-head">
          <h3 class="panel-title">🏆 ${esc(t("abroad.heroTitle"))}</h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button id="abroadCopyBtn" class="ghost-btn" style="flex:0 0 auto;" type="button">${esc(t("abroad.copyBtn"))}</button>
            <button id="abroadExportBtn" class="action-btn" type="button">⬇ ${esc(t("abroad.exportBtn"))}</button>
          </div>
        </div>

        <div class="abroad-hero-grid">
          <div class="abroad-best-box highlight">
            <div class="kpi-label">${esc(t("abroad.best4"))}</div>
            <div class="kpi-value tabular" style="color:var(--accent);">${m.best4 ? m.best4.val.toFixed(3) : "—"} <span class="algo-badge-best">${esc(best4Lbl)}</span></div>
            <div class="kpi-sub tabular">${esc(preset4Hint)}</div>
          </div>
          <div class="abroad-best-box highlight">
            <div class="kpi-label">${esc(t("abroad.best100"))}</div>
            <div class="kpi-value tabular">${m.best100 ? m.best100.val.toFixed(2) : "—"} <span class="algo-badge-best">${esc(best100Lbl)}</span></div>
            <div class="kpi-sub tabular">${esc(t("abroad.ukRef"))}：${esc(ukDegreeHint(m.best100 ? m.best100.val : null))}${preset100Hint ? " · " + esc(preset100Hint) : ""}</div>
          </div>
        </div>

        <div style="font-size:12.5px; font-weight:600; color:var(--text-secondary); margin-bottom:8px;">${esc(t("abroad.simTitle"))}</div>
        <div class="sim-toggle-bar">
          ${toggles
            .map(
              (tg) =>
                `<button type="button" class="sim-chip ${state.abroadOpts[tg.key] ? "active" : ""}" data-abroadopt="${tg.key}">
                  <span>${state.abroadOpts[tg.key] ? "✓" : "○"}</span>
                  <span>${esc(tg.label)}</span>
                </button>`
            )
            .join("")}
        </div>
        <div class="tabular" style="font-size:12.5px; color:var(--text-muted); margin-bottom:14px;">
          ${esc(t("abroad.scopeNote", {
            n: m.count,
            cr: m.totalCredits,
            w: m.weightedAvg != null ? m.weightedAvg.toFixed(2) : "—",
            a: m.arithAvg != null ? m.arithAvg.toFixed(2) : "—",
          }))}
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${esc(t("abroad.colAlgo"))}</th>
                <th>${esc(t("abroad.colVal"))}</th>
                <th>${esc(t("abroad.colRule"))}</th>
                <th>${esc(t("abroad.colRegion"))}</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r) => `
                <tr>
                  <td>
                    <strong>${esc(r.name)}</strong>
                    ${r.isBest ? `<span class="algo-badge-best">${esc(t("abroad.bestBadge"))}</span>` : ""}
                  </td>
                  <td class="tabular" style="font-weight:700; font-size:15px; color:${r.isBest ? "var(--accent)" : "var(--text-primary)"};">${esc(r.val)}</td>
                  <td class="tabular" style="font-size:12.5px; color:var(--text-secondary);">${esc(r.rule)}</td>
                  <td style="font-size:12.5px; color:var(--text-muted);">${esc(r.region)}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${renderDisclaimerHtml("abroad.disclaimer")}
    `;

    box.querySelectorAll("[data-abroadopt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.getAttribute("data-abroadopt");
        state.abroadOpts[k] = !state.abroadOpts[k];
        renderGrades();
      });
    });

    const copyBtn = document.getElementById("abroadCopyBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const prof = d.profile || {};
        const lines = [
          `${prof.name || ""} (${(d.session && d.session.student_id) || ""}) · ${prof.major || ""}`,
          `Scope: ${m.count} courses, ${m.totalCredits} credits`,
          `Best 100-pt: ${m.best100 ? m.best100.val.toFixed(2) + " (" + m.best100.labelEn + ")" : "—"}`,
          `Weighted Mean: ${m.weightedAvg != null ? m.weightedAvg.toFixed(2) : "—"} | Arithmetic Mean: ${m.arithAvg != null ? m.arithAvg.toFixed(2) : "—"}`,
          `WES 4.0: ${m.wes4 != null ? m.wes4.toFixed(3) : "—"} | Improved 4.0: ${m.improved4 != null ? m.improved4.toFixed(3) : "—"} | PKU 4.0: ${m.pku4 != null ? m.pku4.toFixed(3) : "—"} | Standard 4.0: ${m.std4 != null ? m.std4.toFixed(3) : "—"} | NXU GPA: ${m.nxu4 != null ? m.nxu4.toFixed(3) : "—"}`,
        ].join("\n");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lines).then(() => {
            copyBtn.textContent = t("abroad.copied");
            setTimeout(() => (copyBtn.textContent = t("abroad.copyBtn")), 1600);
          });
        }
      });
    }

    const expBtn = document.getElementById("abroadExportBtn");
    if (expBtn) {
      expBtn.addEventListener("click", () => {
        const csvCell = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
        const header = ["Semester", "CourseCode", "CourseName", "Category", "Credits", "Score", "NumericScore", "NXU_GPA", "WES_4", "PKU_4"].join(",");
        const body = m.items
          .map((it) => {
            const s = Number(it.numeric_score);
            const wesPt = s >= 85 ? 4.0 : s >= 75 ? 3.0 : s >= 60 ? 2.0 : 0.0;
            const pkuPt = s >= 60 ? Math.min(4.0, Math.max(0.0, 4.0 - (3.0 * Math.pow(100 - s, 2)) / 1600.0)) : 0.0;
            return [
              csvCell(it.semester),
              csvCell(it.course_code),
              csvCell(it.course_name),
              csvCell(it.category),
              it.credits,
              csvCell(it.score),
              s,
              it.gpa != null ? it.gpa : "",
              wesPt.toFixed(1),
              pkuPt.toFixed(3),
            ].join(",");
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

  function renderElectives() {
    const box = document.getElementById("electivesMainBox");
    if (!box) return;
    const d = state.dashboard || {};
    const sid = (d.session && d.session.student_id) || "";
    const vm = computeElectiveViewModel(d);
    const isStem = vm.activeTrack === "stem";

    const modCards = [
      {
        key: "natural",
        title: t("elec.modNat"),
        rule: t("elec.codeRule1"),
        earned: vm.natCr,
        required: !isStem,
        shortfall: vm.natShort,
      },
      {
        key: "humanities",
        title: t("elec.modHum"),
        rule: t("elec.codeRule2"),
        earned: vm.humCr,
        required: isStem,
        shortfall: vm.humShort,
      },
      {
        key: "arts",
        title: t("elec.modArt"),
        rule: t("elec.codeRule3"),
        earned: vm.artCr,
        required: true,
        shortfall: vm.artShort,
      },
    ];

    const earnedListHtml = vm.earnedCourses.length
      ? `<div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${esc(t("grades.colSemester"))}</th>
                <th>${esc(t("grades.colName"))}</th>
                <th>${esc(t("grades.colCategory"))}</th>
                <th>${esc(t("grades.colCredits"))}</th>
                <th>${esc(t("grades.colScore"))}</th>
              </tr>
            </thead>
            <tbody>
              ${vm.earnedCourses
                .map((c) => {
                  const modName = c.module === "natural" ? t("elec.modNat") : c.module === "humanities" ? t("elec.modHum") : c.module === "arts" ? t("elec.modArt") : "—";
                  return `
                  <tr>
                    <td class="tabular" style="color:var(--text-secondary);">${esc(c.semester || "—")}</td>
                    <td>
                      <strong>${esc(c.course_name)}</strong>
                      <div>${highlightElectiveCode(c.course_code || c.course_seq)}</div>
                    </td>
                    <td><span class="score-pill pass">${esc(modName)}</span></td>
                    <td class="tabular">${c.credits}</td>
                    <td class="tabular"><span class="score-pill high">${esc(c.score || "—")}</span></td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>`
      : `<div style="font-size:13px; color:var(--text-muted);">${esc(t("elec.emptyEarned"))}</div>`;

    const extraBadges = [];
    if (vm.inProgressCourses.length) {
      extraBadges.push(`
        <div style="margin-top:14px;">
          <div style="font-size:12.5px; font-weight:600; color:var(--text-secondary); margin-bottom:6px;">${esc(t("elec.inProgHead"))} (${vm.inProgressCourses.length})</div>
          ${vm.inProgressCourses.map((c) => `<span class="score-pill mid tabular" style="margin:3px 6px 3px 0;">${esc(c.course_name)} · ${esc(c.course_code || c.course_seq)} (${esc(c.score || "在修")})</span>`).join("")}
        </div>`);
    }
    if (vm.failedCourses.length) {
      extraBadges.push(`
        <div style="margin-top:14px;">
          <div style="font-size:12.5px; font-weight:600; color:var(--danger); margin-bottom:6px;">${esc(t("elec.failedHead"))} (${vm.failedCourses.length})</div>
          ${vm.failedCourses.map((c) => `<span class="score-pill fail tabular" style="margin:3px 6px 3px 0;">${esc(c.course_name)} · ${c.credits}cr · ${esc(c.score)}</span>`).join("")}
        </div>`);
    }
    if (vm.duplicateCourses.length) {
      extraBadges.push(`
        <div style="margin-top:14px;">
          <div style="font-size:12.5px; font-weight:600; color:var(--warn); margin-bottom:6px;">${esc(t("elec.dupHead"))} (${vm.duplicateCourses.length})</div>
          ${vm.duplicateCourses.map((c) => `<span class="score-pill pass tabular" style="margin:3px 6px 3px 0;">${esc(c.course_name)} · ${esc(c.semester)} · ${esc(c.score)}</span>`).join("")}
        </div>`);
    }

    // Catalog filter logic
    const passedBaseCodes = new Set(vm.earnedCourses.map((c) => c.base_code).filter(Boolean));
    const passedNames = new Set(vm.earnedCourses.map((c) => c.course_name).filter(Boolean));
    const progBaseCodes = new Set(vm.inProgressCourses.map((c) => c.base_code).filter(Boolean));

    const missingCats = new Set();
    if (vm.natShort > 0) missingCats.add("natural");
    if (vm.humShort > 0) missingCats.add("humanities");
    if (vm.artShort > 0) missingCats.add("arts");

    let filteredCat = vm.catalog.slice();
    if (state.catalogFilter === "auto") {
      if (missingCats.size > 0) {
        filteredCat = filteredCat.filter((c) => missingCats.has(c.category));
      }
    } else if (state.catalogFilter !== "all") {
      filteredCat = filteredCat.filter((c) => c.category === state.catalogFilter);
    }
    if (state.catalogQuery) {
      const q = state.catalogQuery.toLowerCase();
      filteredCat = filteredCat.filter(
        (c) =>
          (c.course_name || "").toLowerCase().includes(q) ||
          (c.teacher || "").toLowerCase().includes(q) ||
          (c.course_seq || "").toLowerCase().includes(q)
      );
    }

    const memoGapHtml =
      state.electiveTargetMemo > 0
        ? `<span class="score-pill ${vm.earnedTotal >= state.electiveTargetMemo ? "high" : "mid"} tabular">
            ${esc(
              vm.earnedTotal >= state.electiveTargetMemo
                ? t("elec.memoDone", { m: state.electiveTargetMemo })
                : t("elec.memoGap", {
                    m: state.electiveTargetMemo,
                    gap: Math.round((state.electiveTargetMemo - vm.earnedTotal) * 100) / 100,
                  })
            )}
          </span>`
        : "";

    box.innerHTML = `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h3 class="panel-title">${esc(t("elec.title"))}</h3>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${esc(t("elec.sub"))}</div>
          </div>
          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <div class="segmented">
              <button type="button" class="seg-btn ${isStem ? "active" : ""}" data-track="stem">
                ${esc(t("elec.trackStem"))}${vm.detectedTrack === "stem" ? " · " + esc(t("elec.autoTag")) : ""}
              </button>
              <button type="button" class="seg-btn ${!isStem ? "active" : ""}" data-track="humanities_arts">
                ${esc(t("elec.trackHum"))}${vm.detectedTrack === "humanities_arts" ? " · " + esc(t("elec.autoTag")) : ""}
              </button>
            </div>
            <label style="font-size:12px; color:var(--text-secondary); display:inline-flex; align-items:center; gap:6px;">
              <span>${esc(t("elec.memoLabel"))}</span>
              <select id="elecMemoSelect" class="select-control" style="padding:5px 8px; font-size:12.5px;">
                <option value="0" ${state.electiveTargetMemo === 0 ? "selected" : ""}>${esc(t("elec.memoNone"))}</option>
                ${[4, 6, 8, 10, 12]
                  .map((v) => `<option value="${v}" ${state.electiveTargetMemo === v ? "selected" : ""}>${v} 学分</option>`)
                  .join("")}
              </select>
            </label>
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:16px;">
          <span class="score-pill ${vm.mandatoryMet ? "high" : "mid"} tabular">
            ${esc(state.lang === "en" ? `Total Earned: ${vm.earnedTotal} cr` : `已获通识总学分：${vm.earnedTotal} 学分`)}
          </span>
          ${memoGapHtml}
          <span style="font-size:12px; color:var(--text-muted);">${esc(t("elec.offlineTip"))}</span>
        </div>

        <div class="elective-mod-grid">
          ${modCards
            .map((mc) => {
              const cardCls = mc.required ? (mc.shortfall === 0 ? "required-ok" : "required-miss") : "";
              const statusPill = mc.required
                ? `<span class="score-pill ${mc.shortfall === 0 ? "high" : "fail"} tabular">${esc(mc.shortfall === 0 ? t("elec.met") : t("elec.miss", { x: mc.shortfall }))}</span>`
                : `<span class="score-pill pass">${esc(t("elec.reqOpt"))}</span>`;
              return `
              <div class="elective-mod-card ${cardCls}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
                  <strong style="font-size:15px;">${esc(mc.title)}</strong>
                  ${statusPill}
                </div>
                <div class="kpi-value tabular" style="font-size:26px;">${mc.earned} <span style="font-size:13px; color:var(--text-muted); font-weight:400;">cr</span></div>
                <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">
                  ${esc(mc.rule)} · ${esc(mc.required ? t("elec.reqMin2") : t("elec.reqOpt"))}
                </div>
              </div>`;
            })
            .join("")}
        </div>

        <div class="panel-head" style="margin-top:6px;">
          <h3 class="panel-title" style="font-size:16.5px;">${esc(t("elec.earnedHead"))}</h3>
        </div>
        ${earnedListHtml}
        ${extraBadges.join("")}
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h3 class="panel-title">${esc(t("elec.catTitle"))}</h3>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${esc(t("elec.catCount", { n: vm.catalog.length }))}</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <select id="elecCatFilterSel" class="select-control">
              <option value="auto" ${state.catalogFilter === "auto" ? "selected" : ""}>${esc(t("elec.catFilterAuto"))}</option>
              <option value="all" ${state.catalogFilter === "all" ? "selected" : ""}>${esc(t("elec.catFilterAll"))}</option>
              <option value="natural" ${state.catalogFilter === "natural" ? "selected" : ""}>${esc(t("elec.modNat"))} (1)</option>
              <option value="humanities" ${state.catalogFilter === "humanities" ? "selected" : ""}>${esc(t("elec.modHum"))} (2)</option>
              <option value="arts" ${state.catalogFilter === "arts" ? "selected" : ""}>${esc(t("elec.modArt"))} (3)</option>
            </select>
            <input id="elecCatSearchInput" class="search-control" type="search" value="${esc(state.catalogQuery)}" placeholder="${esc(t("elec.catSearch"))}" />
          </div>
        </div>

        <div class="catalog-list-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>课程序号</th>
                <th>${esc(t("grades.colName"))}</th>
                <th>${esc(t("grades.colCategory"))}</th>
                <th>${esc(t("timetable.colTeacher"))}</th>
                <th>上课时间地点</th>
              </tr>
            </thead>
            <tbody>
              ${
                filteredCat.length
                  ? filteredCat
                      .map((c) => {
                        const modName = c.category === "natural" ? t("elec.modNat") : c.category === "humanities" ? t("elec.modHum") : t("elec.modArt");
                        const done = passedBaseCodes.has(c.base_code) || passedNames.has(c.course_name);
                        const prog = progBaseCodes.has(c.base_code);
                        return `
                        <tr>
                          <td>${highlightElectiveCode(c.course_seq)}</td>
                          <td>
                            <strong>${esc(c.course_name)}</strong>
                            ${done ? `<span class="score-pill pass" style="margin-left:6px; font-size:11px;">${esc(t("elec.catPassedTag"))}</span>` : prog ? `<span class="score-pill mid" style="margin-left:6px; font-size:11px;">${esc(t("elec.catProgTag"))}</span>` : ""}
                            ${c.requirement ? `<div style="font-size:11.5px; color:var(--warn); margin-top:2px;">⚠ ${esc(c.requirement)}</div>` : ""}
                          </td>
                          <td><span class="score-pill pass" style="font-size:11.5px;">${esc(modName)}</span></td>
                          <td style="font-size:13px; color:var(--text-secondary);">${esc(c.teacher)}</td>
                          <td class="tabular" style="font-size:12.5px; color:var(--text-secondary);">${esc(c.schedule)} <span style="color:var(--text-muted);">(${c.weeks}周 · ${c.capacity}人)</span></td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="5"><div class="empty-state">${esc(t("grades.empty"))}</div></td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      ${renderDisclaimerHtml("elec.disclaimer")}
    `;

    box.querySelectorAll("[data-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-track");
        state.electiveTrackOverride = val;
        if (sid) localStorage.setItem(`nxu_elective_track_${sid}`, val);
        renderGrades();
      });
    });

    const memoSel = document.getElementById("elecMemoSelect");
    if (memoSel) {
      memoSel.addEventListener("change", (e) => {
        const v = Number(e.target.value) || 0;
        state.electiveTargetMemo = v;
        if (sid) localStorage.setItem(`nxu_elective_memo_${sid}`, String(v));
        renderGrades();
      });
    }

    const catSel = document.getElementById("elecCatFilterSel");
    if (catSel) {
      catSel.addEventListener("change", (e) => {
        state.catalogFilter = e.target.value;
        renderElectives();
      });
    }

    const catSearch = document.getElementById("elecCatSearchInput");
    if (catSearch) {
      catSearch.addEventListener("input", (e) => {
        state.catalogQuery = e.target.value.trim();
        const pos = e.target.selectionStart;
        renderElectives();
        const nextInp = document.getElementById("elecCatSearchInput");
        if (nextInp) {
          nextInp.focus();
          if (pos != null && nextInp.setSelectionRange) nextInp.setSelectionRange(pos, pos);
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

    // Client fallback when localStorage cache predates backend ba24_audit before live refresh resolves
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
        note: "公共技能认定学分，不计入经管院 18 学分专业选修池",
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

  function syncBA24NavVisibility() {
    const eligible = isBA24Eligible(state.dashboard);
    ["navBaElectivesBtn", "mNavBaElectivesBtn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("hidden", !eligible);
    });
    if (!eligible && state.tab === "ba-electives") {
      switchTab("overview");
    }
  }

  function renderBA24Electives() {
    const box = document.getElementById("baElectivesMainBox");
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

    const pctWidth = (val, target) => {
      if (!target || target <= 0) return 0;
      return Math.max(0, Math.min(100, (val / target) * 100));
    };

    function renderCourseRows(title, list, badgeClass, emptyKey) {
      const rows = (list || []).length
        ? `<div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${esc(t("grades.colSemester"))}</th>
                  <th>${esc(t("grades.colName"))}</th>
                  <th>${esc(t("grades.colCredits"))}</th>
                  <th>${esc(t("grades.colScore"))}</th>
                </tr>
              </thead>
              <tbody>
                ${list
                  .map(
                    (c) => `
                  <tr>
                    <td class="tabular" style="color:var(--text-secondary);">${esc(c.semester || (c.status === "in_progress" ? (state.lang === "zh" ? "本学期在修" : "In Progress") : "—"))}</td>
                    <td>
                      <strong>${esc(c.course_name)}</strong>
                      <div class="code-hl">${esc(c.course_code || c.course_seq || "")}</div>
                    </td>
                    <td class="tabular">${c.credits}</td>
                    <td class="tabular"><span class="score-pill ${badgeClass}">${esc(c.score || (state.lang === "zh" ? "在修" : "Taking"))}</span></td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`
        : `<div style="font-size:13px; color:var(--text-muted); padding:6px 0;">${esc(t(emptyKey))}</div>`;

      return `
        <div style="margin-top:14px;">
          <div style="font-size:13px; font-weight:600; color:var(--text-secondary); margin-bottom:8px;">
            ${esc(title)} <span class="tabular" style="color:var(--text-muted);">(${(list || []).length})</span>
          </div>
          ${rows}
        </div>`;
    }

    function renderExtraWarnings(mod) {
      const parts = [];
      if ((mod.failed_courses || []).length) {
        parts.push(
          `<div style="margin-top:12px;">
            <div style="font-size:12.5px; font-weight:600; color:var(--danger); margin-bottom:6px;">${esc(t("ba24.secFailed"))} (${mod.failed_courses.length})</div>
            ${mod.failed_courses.map((c) => `<span class="score-pill fail tabular" style="margin:3px 6px 3px 0;">${esc(c.course_name)} · ${c.credits}分 (${esc(c.score)})</span>`).join("")}
          </div>`
        );
      }
      if ((mod.duplicate_courses || []).length) {
        parts.push(
          `<div style="margin-top:12px;">
            <div style="font-size:12.5px; font-weight:600; color:var(--warn); margin-bottom:6px;">${esc(t("ba24.secDup"))} (${mod.duplicate_courses.length})</div>
            ${mod.duplicate_courses.map((c) => `<span class="score-pill pass tabular" style="margin:3px 6px 3px 0;">${esc(c.course_name)} · ${esc(c.semester)} (${esc(c.score)})</span>`).join("")}
          </div>`
        );
      }
      return parts.join("");
    }

    const majEarnedPct = pctWidth(major.earned_credits || 0, major.target_credits || 18);
    const majInProgPct = Math.min(100 - majEarnedPct, pctWidth(major.in_progress_credits || 0, major.target_credits || 18));
    const persEarnedPct = pctWidth(pers.earned_credits || 0, pers.target_credits || 6);
    const persInProgPct = Math.min(100 - persEarnedPct, pctWidth(pers.in_progress_credits || 0, pers.target_credits || 6));

    const majorOfferings = offerings.filter((o) => o.module === "major_elective");
    const persOfferings = offerings.filter((o) => o.module === "personalized");

    function renderOfferingChips(list) {
      return list
        .map((o) => {
          const tag = o.status === "earned" ? t("ba24.tagEarned") : o.status === "in_progress" ? t("ba24.tagInProg") : t("ba24.tagUnselected");
          return `<span class="ba24-offering-chip ${esc(o.status)} tabular">
            <strong>${esc(o.course_name)}</strong>
            <span>${o.credits}分</span>
            <span style="opacity:0.78;">· ${esc(o.term_hint)}</span>
            <span style="font-size:11.5px;">${esc(tag)}</span>
          </span>`;
        })
        .join("");
    }

    box.innerHTML = `
      <div class="ba24-banner">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span class="rank-cohort-pill" style="margin-bottom:0;">✦ ${esc(t("ba24.cohortBadge"))}</span>
          <span style="font-size:13px; color:var(--text-secondary);">
            ${esc(audit.has_in_progress_sync ? t("ba24.sub") : t("ba24.syncHint"))}
          </span>
        </div>
        <button id="ba24JumpGenBtn" class="link-btn" type="button">${esc(t("ba24.jumpGenElec"))}</button>
      </div>

      <div class="ba24-hero-grid">
        <!-- Major Electives Card (18 credits) -->
        <div class="ba24-mod-card ${major.projected_met ? "is-met" : "is-short"}">
          <div class="ba24-mod-head">
            <div>
              <h3 class="panel-title">${esc(t("ba24.majorTitle"))}</h3>
              <div style="font-size:12.5px; color:var(--text-muted); margin-top:2px;">${esc(t("ba24.majorTarget"))}</div>
            </div>
            <span class="score-pill ${major.projected_met ? "high" : "mid"} tabular">
              ${esc(major.projected_met ? t("ba24.statusMet") : t("ba24.statusShort", { cr: major.projected_shortfall, n: major.projected_missing_courses }))}
            </span>
          </div>

          <div class="ba24-big-score tabular">
            <span class="ba24-big-num">${major.projected_credits ?? 0}</span>
            <span class="ba24-big-den">/ ${major.target_credits ?? 18} 学分</span>
          </div>

          <div class="ba24-progress-track" aria-hidden="true">
            <div class="ba24-progress-fill" style="width:${majEarnedPct.toFixed(1)}%"></div>
            <div class="ba24-prog-inprog" style="width:${majInProgPct.toFixed(1)}%"></div>
          </div>

          <div class="ba24-legend-row tabular">
            <div style="display:flex; gap:14px; flex-wrap:wrap;">
              <span><span class="ba24-dot" style="background:var(--ok);"></span>${esc(t("ba24.earnedLabel", { cr: major.earned_credits ?? 0 }))}</span>
              <span><span class="ba24-dot" style="background:var(--accent);"></span>${esc(t("ba24.inProgLabel", { cr: major.in_progress_credits ?? 0 }))}</span>
            </div>
            <span style="color:var(--text-muted);">
              ${esc(major.earned_met ? t("ba24.earnedOnlyDone") : t("ba24.earnedOnlyNote", { cr: major.earned_shortfall, n: major.earned_missing_courses }))}
            </span>
          </div>

          ${
            major.odd_credit_trap
              ? `<div class="ba24-trap-callout">${esc(t("ba24.oddTrap", { cr: major.projected_shortfall }))}</div>`
              : ""
          }
        </div>

        <!-- Personalized Cultivation Card (12 credits = 6 courses + 6 practice) -->
        <div class="ba24-mod-card ${pers.projected_met ? "is-met" : "is-short"}">
          <div class="ba24-mod-head">
            <div>
              <h3 class="panel-title">${esc(t("ba24.persTitle"))}</h3>
              <div style="font-size:12.5px; color:var(--text-muted); margin-top:2px;">${esc(t("ba24.persTarget"))}</div>
            </div>
            <span class="score-pill ${pers.projected_met ? "high" : "mid"} tabular">
              ${esc(pers.projected_met ? t("ba24.statusMet") : t("ba24.statusShort", { cr: pers.projected_shortfall, n: pers.projected_missing_courses }))}
            </span>
          </div>

          <div class="ba24-big-score tabular">
            <span class="ba24-big-num">${pers.projected_credits ?? 0}</span>
            <span class="ba24-big-den">/ ${pers.target_credits ?? 6} 学分（选修课池）</span>
          </div>

          <div class="ba24-progress-track" aria-hidden="true">
            <div class="ba24-progress-fill" style="width:${persEarnedPct.toFixed(1)}%"></div>
            <div class="ba24-prog-inprog" style="width:${persInProgPct.toFixed(1)}%"></div>
          </div>

          <div class="ba24-legend-row tabular">
            <div style="display:flex; gap:14px; flex-wrap:wrap;">
              <span><span class="ba24-dot" style="background:var(--ok);"></span>${esc(t("ba24.earnedLabel", { cr: pers.earned_credits ?? 0 }))}</span>
              <span><span class="ba24-dot" style="background:var(--accent);"></span>${esc(t("ba24.inProgLabel", { cr: pers.in_progress_credits ?? 0 }))}</span>
            </div>
            <span style="color:var(--text-muted);">
              ${esc(pers.earned_met ? t("ba24.earnedOnlyDone") : t("ba24.earnedOnlyNote", { cr: pers.earned_shortfall, n: pers.earned_missing_courses }))}
            </span>
          </div>

          <div style="margin-top:4px;">
            <div style="font-size:12px; font-weight:600; color:var(--text-secondary); margin-bottom:6px;">
              ${esc(t("ba24.practiceTitle"))}
            </div>
            <div class="ba24-practice-grid">
              ${practices
                .map(
                  (p) => `
                <div class="ba24-practice-tile">
                  <span><strong>${esc(p.name)}</strong> <span class="tabular" style="color:var(--text-muted);">(${p.credits}必)</span></span>
                  <span class="score-pill ${p.recognized ? "high" : "pass"}" style="font-size:11px;">
                    ${esc(p.recognized ? t("ba24.practiceDone") : t("ba24.practicePending"))}
                  </span>
                </div>`
                )
                .join("")}
            </div>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:5px;">${esc(t("ba24.practiceNote"))}</div>
          </div>
        </div>
      </div>

      <!-- Detailed Courses Split -->
      <div class="two-col">
        <div class="panel-card">
          <div class="panel-head" style="margin-bottom:6px;">
            <h3 class="panel-title">${esc(t("ba24.majorTitle"))}明细</h3>
            <span class="score-pill ${major.projected_met ? "high" : "mid"} tabular">${major.projected_credits ?? 0} / ${major.target_credits ?? 18}</span>
          </div>
          ${renderCourseRows(t("ba24.secEarned"), major.earned_courses, "high", "ba24.emptyEarned")}
          ${renderCourseRows(t("ba24.secInProg"), major.in_progress_courses, "mid", "ba24.emptyInProg")}
          ${renderExtraWarnings(major)}
          <div class="ba24-excluded-box">
            <strong>${esc(t("ba24.exclTitle"))}：</strong>
            ${
              excluded.length
                ? excluded
                    .map((ex) => `${esc(ex.course_name)} (${esc(ex.course_code)} · ${ex.credits}分${ex.score ? " · " + esc(ex.score) : ""}) — ${esc(ex.note || "")}`)
                    .join("；")
                : esc(t("ba24.exclFallback"))
            }
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-head" style="margin-bottom:6px;">
            <h3 class="panel-title">${esc(t("ba24.persTitle"))}明细</h3>
            <span class="score-pill ${pers.projected_met ? "high" : "mid"} tabular">${pers.projected_credits ?? 0} / ${pers.target_credits ?? 6}</span>
          </div>
          ${renderCourseRows(t("ba24.secEarned"), pers.earned_courses, "high", "ba24.emptyEarned")}
          ${renderCourseRows(t("ba24.secInProg"), pers.in_progress_courses, "mid", "ba24.emptyInProg")}
          ${renderExtraWarnings(pers)}
        </div>
      </div>

      <!-- Known Offerings Reference -->
      <div class="panel-card">
        <div class="panel-head" style="margin-bottom:8px;">
          <div>
            <h3 class="panel-title">${esc(t("ba24.refTitle"))}</h3>
            <div style="font-size:12.5px; color:var(--text-muted); margin-top:2px;">${esc(t("ba24.refSub"))}</div>
          </div>
        </div>
        <div style="margin-bottom:14px;">
          <div style="font-size:13px; font-weight:600; color:var(--text-secondary);">${esc(t("ba24.refMajor"))}</div>
          <div class="ba24-catalog-chips">${renderOfferingChips(majorOfferings)}</div>
        </div>
        <div>
          <div style="font-size:13px; font-weight:600; color:var(--text-secondary);">${esc(t("ba24.refPers"))}</div>
          <div class="ba24-catalog-chips">${renderOfferingChips(persOfferings)}</div>
        </div>
      </div>

      ${renderDisclaimerHtml("ba24.disclaimer")}
    `;

    const jumpBtn = document.getElementById("ba24JumpGenBtn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        openGradesSubtab("electives");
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
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-goto");
      if (target === "grades") openGradesSubtab("official");
      else switchTab(target);
    });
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

  // Backend-Driven Promotion / Announcement Modal
  function isSafePromoHref(raw) {
    const s = (raw || "").trim();
    if (!s) return false;
    if (s.startsWith("/") && !s.startsWith("//")) return true;
    return /^https:\/\//i.test(s) || /^http:\/\/(127\.0\.0\.1|localhost|10\.0\.2\.2)(:\d+)?(\/|$)/i.test(s);
  }

  function renderPromoModalContent(ann) {
    if (!ann) return;
    const isEn = state.lang === "en";
    const badge = (isEn && ann.badge_en) || ann.badge_zh || "";
    const title = (isEn && ann.title_en) || ann.title_zh || "";
    const body = (isEn && ann.body_en) || ann.body_zh || "";
    const ctaLabel = (isEn && ann.cta_label_en) || ann.cta_label_zh || (isEn ? "Open →" : "立即前往 →");
    const dismissLabel = (isEn && ann.dismiss_label_en) || ann.dismiss_label_zh || (isEn ? "Got it" : "我知道了");

    const pillBtn = document.getElementById("promoPillBtn");
    const pillTxt = document.getElementById("promoPillText");
    if (pillBtn && pillTxt) {
      pillTxt.textContent = badge || (isEn ? "Notice" : "公告");
    }

    const badgeEl = document.getElementById("promoBadge");
    if (badge) {
      badgeEl.textContent = "✦ " + badge;
      badgeEl.classList.remove("hidden");
    } else {
      badgeEl.classList.add("hidden");
    }

    document.getElementById("promoTitle").textContent = title;

    const imgWrap = document.getElementById("promoImgWrap");
    const imgEl = document.getElementById("promoImg");
    if (ann.image_url && isSafePromoHref(ann.image_url)) {
      imgEl.src = ann.image_url.trim();
      imgWrap.classList.remove("hidden");
    } else {
      imgEl.removeAttribute("src");
      imgWrap.classList.add("hidden");
    }

    const bodyBox = document.getElementById("promoBody");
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

    document.getElementById("promoDismissBtn").textContent = dismissLabel;
    const ctaBtn = document.getElementById("promoCtaBtn");
    if (ann.cta_url && isSafePromoHref(ann.cta_url)) {
      ctaBtn.href = ann.cta_url.trim();
      ctaBtn.textContent = ctaLabel;
      ctaBtn.classList.remove("hidden");
    } else {
      ctaBtn.removeAttribute("href");
      ctaBtn.classList.add("hidden");
    }
  }

  function closePromoModal(markSeen) {
    const modal = document.getElementById("promoModal");
    if (modal) modal.classList.add("hidden");
    const ann = state.activePromo;
    if (markSeen && ann && ann.id && ann.show_once !== false) {
      try {
        localStorage.setItem("nxu_promo_seen_" + ann.id, "1");
      } catch (e) {}
    }
  }

  function handlePromoAnnouncement(ann, fromLogin, forceOpen) {
    const pillBtn = document.getElementById("promoPillBtn");
    if (!ann || !ann.enabled || (!ann.title_zh && !ann.body_zh)) {
      state.activePromo = null;
      if (pillBtn) pillBtn.classList.add("hidden");
      closePromoModal(false);
      return;
    }
    state.activePromo = ann;
    renderPromoModalContent(ann);
    if (pillBtn) pillBtn.classList.remove("hidden");

    if (fromLogin && !ann.show_on_login && !forceOpen) return;
    if (!forceOpen && ann.show_once !== false && ann.id) {
      if (localStorage.getItem("nxu_promo_seen_" + ann.id) === "1") return;
    }
    document.getElementById("promoModal").classList.remove("hidden");
  }

  document.getElementById("promoPillBtn").addEventListener("click", () => {
    if (state.activePromo) handlePromoAnnouncement(state.activePromo, false, true);
  });
  document.getElementById("closePromoModalBtn").addEventListener("click", () => closePromoModal(true));
  document.getElementById("promoDismissBtn").addEventListener("click", () => closePromoModal(true));
  document.getElementById("promoCtaBtn").addEventListener("click", () => closePromoModal(true));
  document.getElementById("promoModal").addEventListener("click", (e) => {
    if (e.target.id === "promoModal") closePromoModal(true);
  });

  // Academic Warning Strip & Detail Modal (NXU 2025 No.20 + 2022 No.8)
  function warningCountsLabel(w) {
    const r = Number(w.redline_count || 0);
    const td = Number(w.todo_count || 0);
    if (r > 0 && td > 0) return t("warn.summaryCounts", { r, t: td });
    if (r > 0) return t("warn.summaryRedlineOnly", { r });
    if (td > 0) return t("warn.summaryTodoOnly", { t: td });
    return "";
  }

  function renderOverviewWarningStrip(w) {
    const box = document.getElementById("overviewWarningStrip");
    if (!box) return;
    if (!w || !w.has_alert || !w.alerts || !w.alerts.length) {
      box.innerHTML = "";
      return;
    }
    const isCrit = w.status === "critical";
    const cls = isCrit ? "critical" : "urgent";
    const badgeTxt = isCrit ? t("warn.badgeCritical") : t("warn.badgeUrgent");
    const isEn = state.lang === "en";
    const topAlerts = w.alerts.slice(0, 2);

    box.innerHTML = `
      <div class="warning-strip-card ${cls}">
        <div class="warning-strip-main">
          <div class="warning-strip-head">
            <span class="warning-pill ${cls}">${isCrit ? "●" : "▲"} ${esc(badgeTxt)}</span>
            <span class="warning-strip-count tabular">${esc(warningCountsLabel(w))}</span>
          </div>
          <div class="warning-strip-list">
            ${topAlerts
              .map(
                (a) => `
              <div class="warning-strip-row">
                <strong>${esc(isEn ? a.title_en : a.title_zh)}</strong>
                <span>${esc(isEn ? a.summary_en : a.summary_zh)}</span>
              </div>`
              )
              .join("")}
          </div>
        </div>
        <button id="overviewOpenWarnBtn" class="action-btn warning-strip-cta" type="button">${esc(t("warn.viewDetail"))}</button>
      </div>
    `;
    const btn = document.getElementById("overviewOpenWarnBtn");
    if (btn) btn.addEventListener("click", openWarningModal);
  }

  function renderWarningModalContent() {
    const w = state.dashboard && state.dashboard.academic_warning;
    const titleEl = document.getElementById("warningModalTitle");
    const bodyEl = document.getElementById("warningModalBody");
    if (!titleEl || !bodyEl) return;
    titleEl.textContent = t("warn.modalTitle");
    if (!w) {
      bodyEl.innerHTML = "";
      return;
    }

    const isEn = state.lang === "en";
    const statusCls = w.status === "critical" ? "critical" : w.status === "urgent" ? "urgent" : "ok";
    const badgeTxt =
      w.status === "critical"
        ? t("warn.badgeCritical")
        : w.status === "urgent"
        ? t("warn.badgeUrgent")
        : t("warn.badgeOk");

    let html = `
      <div class="warning-hero-box ${statusCls}">
        <div>
          <span class="warning-pill ${statusCls}">${esc(badgeTxt)}</span>
          <div style="font-size:13.5px; font-weight:600; margin-top:6px; color:var(--text-primary);">
            ${w.has_alert ? esc(warningCountsLabel(w)) : esc(t("warn.heroOkTitle"))}
          </div>
          ${!w.has_alert ? `<div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">${esc(t("warn.heroOkSub"))}</div>` : ""}
        </div>
        ${
          w.cleared_history_count > 0
            ? `<div class="warning-note-ok" style="margin-top:0;">${esc(t("warn.clearedHistory", { n: w.cleared_history_count }))}</div>`
            : ""
        }
      </div>
    `;

    if (w.alerts && w.alerts.length) {
      html += `
        <div>
          <div class="warning-sec-title">${esc(t("warn.secAlerts"))}</div>
          ${w.alerts
            .map(
              (a) => `
            <div class="warning-alert-item ${a.severity === "critical" ? "critical" : "urgent"}">
              <div class="warning-alert-title">${esc(isEn ? a.title_en : a.title_zh)}</div>
              <div class="warning-alert-desc">${esc(isEn ? a.summary_en : a.summary_zh)}</div>
              <div class="warning-alert-ref">${esc(isEn ? a.rule_ref_en : a.rule_ref_zh)}</div>
            </div>`
            )
            .join("")}
        </div>
      `;
    }

    if (w.upcoming_makeups && w.upcoming_makeups.length) {
      html += `
        <div>
          <div class="warning-sec-title">
            <span>${esc(t("warn.secMakeups"))}</span>
            <span class="tabular" style="font-size:12px; color:var(--text-muted);">${w.upcoming_makeups.length}</span>
          </div>
          ${w.upcoming_makeups
            .map((m) => {
              const dl =
                m.days_left === 0
                  ? t("exams.today")
                  : m.days_left != null
                  ? t("exams.inDays", { n: m.days_left })
                  : m.exam_type;
              return `
              <div class="warning-list-row">
                <div>
                  <div style="font-weight:600;">${esc(m.course_name)} <span style="font-size:11.5px; color:var(--text-muted);" class="tabular">${esc(m.course_code || "")}</span></div>
                  <div class="tabular" style="font-size:12px; color:var(--text-secondary); margin-top:2px;">
                    ${esc(m.date || "—")} ${esc(m.time || "")} · ${esc(m.room || "—")}${m.seat ? " #" + esc(m.seat) : ""}
                  </div>
                </div>
                <span class="warning-pill urgent tabular">${esc(dl)}</span>
              </div>`;
            })
            .join("")}
          <div class="warning-tip-box">${esc(t("warn.makeupTip"))}</div>
        </div>
      `;
    }

    if (w.uncleared_failures && w.uncleared_failures.length) {
      html += `
        <div>
          <div class="warning-sec-title">
            <span>${esc(t("warn.secUncleared"))}</span>
            <span class="tabular" style="font-size:12px; color:var(--text-muted);">${w.uncleared_count} · ${w.uncleared_credits} cr</span>
          </div>
          ${w.uncleared_failures
            .map((f) => {
              const polLbl =
                f.retake_policy === "must_retake"
                  ? t("warn.policyMust")
                  : f.retake_policy === "optional_replace"
                  ? t("warn.policyOpt")
                  : t("warn.policyMajorElec");
              const polCls = f.is_compulsory ? "critical" : "urgent";
              return `
              <div class="warning-list-row">
                <div>
                  <div style="font-weight:600;">${esc(f.course_name)} <span style="font-size:11.5px; color:var(--text-muted);" class="tabular">${esc(f.course_code || "")}</span></div>
                  <div class="tabular" style="font-size:12px; color:var(--text-secondary); margin-top:2px;">
                    ${esc(f.category || "—")} · ${f.credits} cr · ${esc(f.latest_semester || "")} (${esc(f.latest_score || "—")})
                  </div>
                </div>
                <span class="warning-pill ${polCls}" style="flex-shrink:0;">${esc(polLbl)}</span>
              </div>`;
            })
            .join("")}
          ${
            w.retake_limit_exceeded
              ? `<div class="warning-tip-box">${esc(t("warn.retakeCapTip", { n: w.uncleared_count, m: w.retake_limit_per_term || 4 }))}</div>`
              : `<div style="font-size:12px; color:var(--text-muted); margin-top:6px;">${esc(t("warn.retakeScoreTip"))}</div>`
          }
        </div>
      `;
    }

    // Two-column Redline Self-Check Breakdown (Degree GPA + Yearly Credit Pass Ratios)
    const dg = w.degree_gpa || {};
    const gpaStr = dg.current_gpa != null ? Number(dg.current_gpa).toFixed(2) : "—";
    let degNoteHtml = "";
    if (dg.below_threshold) {
      if (dg.cet4_exempt && dg.cet4_score != null) {
        degNoteHtml += `<div class="warning-note-ok">${esc(t("warn.degCet4Passed", { cet: Math.round(dg.cet4_score) }))}</div>`;
      } else if (dg.is_foreign_lang_major) {
        degNoteHtml += `<div class="warning-tip-box">${esc(t("warn.degForeign"))}</div>`;
      } else {
        degNoteHtml += `<div class="warning-tip-box">${esc(t("warn.degCet4Missing"))}</div>`;
      }
      if (dg.recovery_needed_gpa != null) {
        degNoteHtml += `<div style="font-size:12px; color:var(--text-secondary); margin-top:7px;">${esc(
          t("warn.degRecovery", { next: dg.recovery_next_credits || 20, need: Number(dg.recovery_needed_gpa).toFixed(2) })
        )}</div>`;
      } else if (dg.recovery_needs_retake) {
        degNoteHtml += `<div style="font-size:12px; color:var(--text-secondary); margin-top:7px;">${esc(t("warn.degRecoveryRetake"))}</div>`;
      }
    }

    const yearlyList = w.yearly_risks || [];
    html += `
      <div class="warning-grid-two">
        <div class="warning-subcard">
          <div class="warning-sec-title" style="margin-bottom:6px;">${esc(t("warn.secDegree"))}</div>
          <div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px;">
            <span style="font-size:12.5px; color:var(--text-secondary);">${esc(t("warn.degCurrent"))}</span>
            <strong class="tabular" style="font-family:var(--font-serif); font-size:24px; color:${dg.redline_triggered ? "var(--danger)" : "var(--text-primary)"};">${esc(gpaStr)}</strong>
          </div>
          ${
            dg.safety_margin != null
              ? `<div class="tabular" style="font-size:12px; color:${dg.below_threshold ? "var(--danger)" : "var(--ok)"}; margin-top:2px;">${
                  dg.below_threshold
                    ? esc(t("warn.degMarginLow", { m: Number(dg.safety_margin).toFixed(2) }))
                    : esc(t("warn.degMarginOk", { m: Number(dg.safety_margin).toFixed(2) }))
                }</div>`
              : ""
          }
          ${degNoteHtml}
        </div>

        <div class="warning-subcard">
          <div class="warning-sec-title" style="margin-bottom:6px;">${esc(t("warn.secYearly"))}</div>
          ${
            yearlyList.length
              ? yearlyList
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
                    <div style="margin-bottom:9px;">
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:12.5px;">
                        <strong class="tabular">${esc(y.school_year)}${y.is_current_year ? ` <span style="font-weight:400; color:var(--text-muted); font-size:11px;">· ${esc(t("warn.yearTagCurrent"))}</span>` : ""}</strong>
                        <span class="warning-pill ${tagCls}" style="font-size:11px; padding:1px 7px;">${esc(tagTxt)}</span>
                      </div>
                      <div class="warning-year-bar"><div class="warning-year-fill ${fillCls}" style="width:${earnedPct}%"></div></div>
                      <div class="tabular" style="font-size:11.5px; color:var(--text-secondary);">
                        ${esc(t("warn.yearEarnedFmt", { earn: y.earned_credits, att: y.attempted_credits, pct: Number(y.failed_percent || 0).toFixed(1) }))}
                      </div>
                    </div>`;
                  })
                  .join("")
              : `<div style="font-size:12.5px; color:var(--text-muted);">—</div>`
          }
        </div>
      </div>

      <div class="module-disclaimer" style="margin-top:0;">
        <span>ⓘ</span>
        <div>${esc(t("warn.disclaimer"))}</div>
      </div>
    `;

    bodyEl.innerHTML = html;
  }

  function openWarningModal() {
    renderWarningModalContent();
    const modal = document.getElementById("warningDetailModal");
    if (modal) modal.classList.remove("hidden");
  }

  function closeWarningModal() {
    const modal = document.getElementById("warningDetailModal");
    if (modal) modal.classList.add("hidden");
  }

  document.getElementById("closeWarningModalBtn").addEventListener("click", closeWarningModal);
  document.getElementById("warningDetailModal").addEventListener("click", (e) => {
    if (e.target.id === "warningDetailModal") closeWarningModal();
  });

  checkBoot();
})();
