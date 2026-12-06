# AGENTS.md — 欢迎宁来 · BegiNing 开发与架构约定

> 本文件面向 AI Agent 与项目协作者，说明 **BegiNing**（宁夏大学轻量级教务数据看板）的架构约束、安全红线、模块边界与本地开发规范。

---

## 1. 项目定位

`BegiNing`（欢迎宁来）是一个面向宁夏大学教务系统（`https://jwgl.nxu.edu.cn`）的**轻量级教务数据看板**。

技术栈：
- **后端**：Go 1.26+（单二进制内嵌静态资源）/ 标准库 `net/http` + `goquery` / `modernc.org/sqlite`（SQLite WAL 读写分离连接池）/ `golang.org/x/sync/singleflight` / `golang.org/x/crypto/scrypt` + Python 兼容 `Fernet`
- **前端**：原生 HTML / CSS / Vanilla JS（桌面端与移动端两套独立视图，零前端构建工具）

---

## 2. 核心架构不变量（修改代码时务必遵守）

### 2.1 单进程多核并发模型与内存状态
- `internal/pool/pool.go` 中的 `UpstreamSessionManager` / `StudentUpstreamActor`（含每学号互斥锁 `sync.Mutex`、`singleflight.Group` 同步合并、SSE 进度广播通道 `listeners`）以及 `internal/server/server.go` 中的 `ChallengeStore`、`PwdFailTracker` 和速率限制器均驻留单进程内存，由 Go 运行时多核协程调度原生支撑高并发。
- `internal/store/store.go` 采用单写多读双连接池（`writeDB` `MaxOpenConns=1`，`readDB` `MaxOpenConns=max(8, NumCPU*4)`），读接口严禁隐式写入数据库。

### 2.2 源站直连与礼貌限流
- `internal/jwgl/client.go` 中 `sharedTransport` 固定设置 `Proxy: nil`（等效于原 `trust_env = False`），确保系统全局代理环境变量不会劫持校园网直连请求。
- 同一学号对上游教务系统的请求必须经 `StudentUpstreamActor.mu` 串行化，并受全局双层并发信号量保护（前台交互 `fgUpstreamCap = 32`，后台保活 `bgUpstreamCap = 6`），保持：
  - `MinReqGap = 220ms`（单学号最小请求间隔 220 ms）
  - `SyncCooldown = 15s`（15 秒内非强制同步复用缓存快照）
  - `IdleKeepalive = 390s`（空闲满 6.5 分钟才按需保活，由 `sweepInterval = 60s` 后台轮询触发）

### 2.3 安全与合规红线
- **人工验证码合规**：`Client.RecognizeCaptcha` 仅作占位保留并固定返回空字符串。**严禁**引入任何 OCR、自动打码或绕过教务验证码的逻辑。
- **凭据加密与零明文密码**：
  - 上游 `JSESSIONID` 等 Cookie 使用 `data/secret.key`（Python 兼容 Fernet 对称密钥）加密存入 `upstream_accounts.encrypted_cookies`。
  - 同账号免验证码共享挂载仅校验加盐 `scrypt`（`N=16384, r=8, p=1`）单向摘要（`upstream_accounts.password_hash`），绝不落盘明文教务密码。
  - 设备持久化令牌（`nxu_portal_token` Cookie / `X-Portal-Token` Header）仅在 `device_sessions.token_hash` 中存储 `SHA-256` 摘要，多设备共享同一个 `upstream_accounts` 记录，单端退出不会使其他设备掉线，仅当剩余绑定设备数为 0 时释放内存 Actor。

### 2.4 保研排名隐私隔离与学业核对规则
- `internal/ranking/ranking.go` 的 `NormalizeCohort` 严格按 `cohort_key = "{year}|{major}|{direction}"` 划分竞争池（普通班、合作办学、专业方向严格隔离）。
- `ComputeBaoyanMetrics` 自动跳过未出分或 `credits <= 0` 的条目，剔除匹配 `ExcludedElectiveKeywords`（`通识教育选修`、`公共选修`、`公选`、`通选`、`任意选修`、`任选`）的课程，按 `course_code` 去重并保留重修最高分，计算核心课程学分加权均分与 `× 92%` 折算学业分（`baoyan_score_92`）。
- `internal/ranking/electives.go` 与内嵌目录 `internal/ranking/electives_2025_2026.csv`（104 个教学班）严格依据《宁夏大学本科生通识教育选修课管理办法》进行模块核对：按课程代码第 3 位分类（`1` = 自然科学类、`2` = 人文社会科学类、`3` = 艺术鉴赏与审美体验类，缺失时按 2025–2026 目录名称兜底），按基课号去重并剔除挂科条目，同时识别本学期课表中在修的 `88[123]...` 通识课；校验 `理工农` 须 `人文社科类 ≥ 2 学分` + `艺术鉴赏类 ≥ 2 学分`、`人文社科/艺术` 须 `自然科学类 ≥ 2 学分` + `艺术鉴赏类 ≥ 2 学分`（不预设全校统一总学分上限）。该核对在 `buildDashboardMap` 中纯内存只读计算（零写库）。
- `internal/ranking/ba24.go` 为 **2024 级工商管理专业**专属隐藏核对逻辑：仅当 `IsBA24Student` 判定匹配（`2024级 · 工商管理`，支持 `admin_class` 兜底识别转专业同学）时在 `/api/dashboard` 返回 `ba24_audit`，纯内存只读核算「专业教育选修（18 学分，自动剔除 `95*` 普通话训练 1 学分）」与「个性化培养（12 学分 = 6 学分选修课程池 + 第二课堂 3 必 + 创新分 3 必）」，合并已出分与本学期在修进度，标注奇数分差缺提醒（如 17/18 仍需 1 门 2 学分课）。非该专业年级不返回该字段。
- **API 隐私边界**：`/api/ranking/me` 与 `/api/dashboard` 的 `ranking` 字段仅允许返回请求者本人的排名整数、个人成绩指标与本池总人数统计。**严禁**在任何非管理员接口返回同池其他同学的学号、姓名、分数或分差。
- 管理员接口（`/api/admin/ranking/*`）必须通过 `X-Admin-Token` 校验 `data/admin.token`（`hmac.Equal`）。

### 2.5 双端同步与 SSE 反代兼容
- 桌面端（`static/index.html`、`static/styles.css`、`static/app.js`）与移动端（`static/mobile.html`、`static/mobile.css`、`static/mobile.js`）通过 `internal/server/server.go` 的 User-Agent 识别及 `?view=desktop|mobile` 分流，也可直访 `/m`。主导航默认统一为 4 项（`数据看板 · 课程表 · 考试日程 · 成绩与排名`），对 `2024 级 · 工商管理` 同学双端条件解锁第 5 项 `毕业选修`；其中 `成绩与排名` 通过顶部 4 枚交互式按钮卡片切换 `官方绩点`、`保研分`、`申研分（留学）` 与 `选修学分`，且各子视图均展示对应的中英双语免责声明。调整接口字段、主题变量或 i18n 文案时需检查并同步双端。
- `POST /api/sync/stream` 严格绕过 Gzip 压缩中间件，首包输出 1 KB SSE 注释填充（`:   ...\n\n`）并设置 `Cache-Control: no-cache, no-transform` 与 `X-Accel-Buffering: no`，确保经过反向代理或 HTTP/2 边缘节点时进度条即时流式渲染。

---

## 3. 目录与模块速查

| 文件 / 包 | 职责 |
|---|---|
| `assets.go` | 通过 `//go:embed static` 嵌入全部前端静态资源 |
| `cmd/begining/main.go` | 统一可执行文件入口（HTTP 服务 `serve` + 管理员 CLI `token`/`list`/`rebuild`/`import`） |
| `internal/server/server.go` | HTTP 路由、Cookie/Header 鉴权、SSE 流式同步、Gzip（自动跳过 SSE）、防刷限流 |
| `internal/jwgl/` | 宁大教务系统（Layuimini + Struts1）直连客户端、`marshalTableForNingda` 课表解析、成绩/考试/四六级抓取 |
| `internal/pool/pool.go` | 学号级 `StudentUpstreamActor`、`singleflight` 并发合并、双层全局限流与空闲保活 |
| `internal/store/store.go` | 读写分离 SQLite WAL 存储、Fernet Cookie 加解密、30s 会话缓存、旧表无损迁移 |
| `internal/crypto/` | Python `cryptography.fernet` 兼容加解密、并发限流 `scrypt` 校验、`SHA-256` 摘要 |
| `internal/ranking/ranking.go` | 年级·专业·方向归一化、核心课程加权均分与 `×92%` 折算、CSV/TSV 基准表解析 |
| `internal/ranking/electives.go`<br>`internal/ranking/electives_2025_2026.csv` | 宁大通识选修课代码第 3 位（`1/2/3`）分类、104 门 2025–2026 目录内嵌及跨学科/美育模块核对 |
| `internal/ranking/ba24.go` | 2024 级工商管理专属专业教育选修（18 分）与个性化培养（12 分）毕业学分核对 |
| `deploy/begining.service.example` | `systemd` 守护进程配置示例 |
| `static/` | 桌面端与移动端静态资源、PWA 清单与图标 |

SQLite 数据表（位于 `${BEGINING_DATA_DIR:-${NXU_PORTAL_DATA_DIR:-./data}}/portal.db`）：
- `upstream_accounts`：每学号一行，存储加密 Cookie、存活状态与 `scrypt` 密码摘要
- `device_sessions`：设备令牌哈希与所属学号的多对一映射
- `student_snapshots`：按 `(student_id, section)` 缓存的档案、学期、课表、考试与成绩快照
- `baoyan_cohort_entries`：保研排名池实时（`live`）与导入基准（`baseline`）成绩记录
- `baoyan_cohort_meta`：各 `cohort_key` 的核定总人数与备注

---

## 4. 本地开发与验证

```bash
# 1. 运行全量静态检查与单元测试
go vet ./...
go test -v ./...

# 2. 编译本地二进制并启动（默认使用 ./data，可通过 BEGINING_DATA_DIR 或 NXU_PORTAL_DATA_DIR 指定临时目录）
go build -trimpath -o begining ./cmd/begining
./begining serve --host 127.0.0.1 --port 18580

# 3. Linux 生产环境静态交叉编译
# PowerShell:
# $env:CGO_ENABLED="0"; $env:GOOS="linux"; $env:GOARCH="amd64"; go build -trimpath -ldflags="-s -w" -o begining-linux-amd64 ./cmd/begining
```

常用管理员 CLI（通过单二进制直接调用，读写 `${BEGINING_DATA_DIR:-${NXU_PORTAL_DATA_DIR:-./data}}`）：

```bash
./begining token
./begining list
./begining rebuild
./begining import cohort.csv --year 2024 --major 计算机科学与技术 --total 120
```

> **本地运维补充**：若工作区根目录存在 `AGENTS.local.md`（已被 `.gitignore` 忽略），执行生产部署、线上日志排查或服务端同步任务前应同时阅读该文件。
