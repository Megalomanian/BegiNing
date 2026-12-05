# AGENTS.md — 欢迎宁来 · BegiNing 开发与架构约定

> 本文件面向 AI Agent 与项目协作者，说明 **BegiNing** 的架构约束、安全红线、模块边界与本地开发规范。

---

## 1. 项目定位

`BegiNing`（欢迎宁来）是一个面向宁夏大学教务系统（`https://jwgl.nxu.edu.cn`）的轻量级教务数据看板、学号级单例共享会话池与同专业保研隐私排名助手。

技术栈：
- **后端**：Python 3.10+ / FastAPI / Uvicorn / `requests` + `BeautifulSoup4` / SQLite WAL / `cryptography`（Fernet）
- **前端**：原生 HTML / CSS / Vanilla JS（桌面端与移动端两套独立视图，零前端构建工具）

---

## 2. 核心架构不变量（修改代码时务必遵守）

### 2.1 单进程约束（`--workers 1`）
- `session_pool.py` 中的 `UpstreamSessionManager` / `StudentUpstreamActor`（含每学号异步锁 `asyncio.Lock`、Singleflight `_inflight_sync` 任务、SSE 进度订阅队列 `_listeners`）以及 `app.py` 中的 `pending_challenges`、`pwd_fail_tracker` 均驻留单进程内存。
- **生产与本地启动必须保持 `--workers 1`**，严禁开启多进程 worker。

### 2.2 源站直连与礼貌限流
- `jwgl_client.py` 中 `NXUJwglClient.__init__` 固定设置 `self.session.trust_env = False`，确保系统全局代理环境变量不会劫持校园网直连请求。
- 同一学号对上游教务系统的请求必须经 `StudentUpstreamActor.lock` 串行化，保持：
  - `MIN_REQ_GAP = 0.22`（单学号最小请求间隔 220 ms）
  - `SYNC_COOLDOWN_SEC = 15.0`（15 秒内非强制同步复用缓存快照）
  - `IDLE_KEEPALIVE_SEC = 390`（空闲满 6.5 分钟才按需保活，由 `SWEEP_INTERVAL_SEC = 60` 后台轮询触发）

### 2.3 安全与合规红线
- **人工验证码合规**：`NXUJwglClient.recognize_captcha` 仅作占位保留并固定返回 `None`。**严禁**引入任何 OCR、自动打码或绕过教务验证码的逻辑。
- **凭据加密与零明文密码**：
  - 上游 `JSESSIONID` 等 Cookie 使用 `data/secret.key`（Fernet 对称密钥）加密存入 `upstream_accounts.encrypted_cookies`。
  - 同账号免验证码共享挂载仅校验加盐 `scrypt`（`N=16384, r=8, p=1`）单向摘要（`upstream_accounts.password_hash`），绝不落盘明文教务密码。
  - 设备持久化令牌（`nxu_portal_token` Cookie / `X-Portal-Token` Header）仅在 `device_sessions.token_hash` 中存储 `SHA-256` 摘要，多设备共享同一个 `upstream_accounts` 记录，单端退出不会使其他设备掉线，仅当剩余绑定设备数为 0 时释放内存 Actor。

### 2.4 保研排名隐私隔离红线
- `ranking.py` 的 `normalize_cohort` 严格按 `cohort_key = "{year}|{major}|{direction}"` 划分竞争池（普通班、合作办学、专业方向严格隔离）。
- `compute_baoyan_metrics` 自动跳过未出分或 `credits <= 0` 的条目，剔除匹配 `EXCLUDED_ELECTIVE_KEYWORDS`（`通识教育选修`、`公共选修`、`公选`、`通选`、`任意选修`、`任选`）的课程，按 `course_code` 去重并保留重修最高分，计算核心课程学分加权均分与 `× 92%` 折算学业分（`baoyan_score_92`）。
- **API 隐私边界**：`/api/ranking/me` 与 `/api/dashboard` 的 `ranking` 字段仅允许返回请求者本人的排名整数、个人成绩指标与本池总人数统计。**严禁**在任何非管理员接口返回同池其他同学的学号、姓名、分数或分差。
- 管理员接口（`/api/admin/ranking/*`）必须通过 `X-Admin-Token` 校验 `data/admin.token`（`hmac.compare_digest`）。

### 2.5 双端同步与 SSE 反代兼容
- 桌面端（`static/index.html`、`static/styles.css`、`static/app.js`）与移动端（`static/mobile.html`、`static/mobile.css`、`static/mobile.js`）通过 `app.py` 的 User-Agent 识别及 `?view=desktop|mobile` 分流，也可直访 `/m`。调整接口字段、主题变量或 i18n 文案时需检查并同步双端。
- `POST /api/sync/stream` 首包输出 1 KB SSE 注释填充（`:   ...\n\n`）并设置 `Cache-Control: no-cache, no-transform` 与 `X-Accel-Buffering: no`，确保经过反向代理或 HTTP/2 边缘节点时进度条即时流式渲染。

---

## 3. 目录与模块速查

| 文件 | 职责 |
|---|---|
| `app.py` | FastAPI 路由、Cookie/Header 鉴权、SSE 流式同步、保研隐私排名与管理员导入 API |
| `jwgl_client.py` | 宁大教务系统（Layuimini + Struts1）登录、`marshalTableForNingda` 课表位图解析、成绩/考试/四六级抓取 |
| `session_pool.py` | 学号级单例 `StudentUpstreamActor`、`UpstreamSessionManager`、Singleflight 同步合并与空闲保活 |
| `store.py` | SQLite WAL 存储、Fernet Cookie 加解密、`scrypt` 校验、旧表无损迁移 |
| `ranking.py` | 年级·专业·方向归一化、核心课程加权均分与 `×92%` 折算、CSV/TSV 基准表解析 |
| `manage_ranking.py` | 管理员 CLI（`token` / `list` / `rebuild` / `import`） |
| `deploy/nxu-jwgl.service.example` | `systemd` 守护进程配置示例 |
| `static/` | 桌面端与移动端静态资源、PWA 清单与图标 |

SQLite 数据表（位于 `${NXU_PORTAL_DATA_DIR:-./data}/portal.db`）：
- `upstream_accounts`：每学号一行，存储加密 Cookie、存活状态与 `scrypt` 密码摘要
- `device_sessions`：设备令牌哈希与所属学号的多对一映射
- `student_snapshots`：按 `(student_id, section)` 缓存的档案、学期、课表、考试与成绩快照
- `baoyan_cohort_entries`：保研排名池实时（`live`）与导入基准（`baseline`）成绩记录
- `baoyan_cohort_meta`：各 `cohort_key` 的核定总人数与备注

---

## 4. 本地开发与验证

```bash
# 1. 创建虚拟环境并安装依赖
python -m venv venv
# Windows: .\venv\Scripts\Activate.ps1
# Linux/macOS: source venv/bin/activate
pip install -r requirements.txt

# 2. 启动本地开发服务（单进程异步）
uvicorn app:app --host 127.0.0.1 --port 18580 --workers 1

# 3. 冒烟验证（使用临时 data 目录避免污染仓库根目录）
# Windows PowerShell:
# $env:NXU_PORTAL_DATA_DIR="$env:TEMP\begining-smoke"; python -c "import app; print(app.app.title)"
```

常用管理员 CLI（默认读写 `data/`，可通过 `NXU_PORTAL_DATA_DIR` 指定数据目录）：

```bash
python manage_ranking.py token
python manage_ranking.py list
python manage_ranking.py rebuild
python manage_ranking.py import cohort.csv --year 2024 --major 计算机科学与技术 --total 120
```

> **本地运维补充**：若工作区根目录存在 `AGENTS.local.md`（已被 `.gitignore` 忽略），执行生产部署、线上日志排查或服务端同步任务前应同时阅读该文件。
