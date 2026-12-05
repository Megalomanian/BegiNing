<div align="center">
  <img src="static/icon-192.png" width="84" height="84" alt="NXU Academic Portal Icon" style="border-radius: 20px;" />
  <h1>宁大教务轻门户 · NXU Academic Portal</h1>
  <p>面向宁夏大学（<code>jwgl.nxu.edu.cn</code>）的轻量级现代教务数据看板与同专业保研学业名次助手</p>
  <p>
    <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square" alt="Python 3.10+" />
    <img src="https://img.shields.io/badge/FastAPI-SSE%20Streaming-009688?style=flat-square" alt="FastAPI" />
    <img src="https://img.shields.io/badge/Storage-SQLite%20%2B%20Fernet-D97757?style=flat-square" alt="SQLite + Fernet" />
    <img src="https://img.shields.io/badge/License-MIT-2E6B4E?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## ✨ 核心特性

- **双端原生级体验（桌面宽屏版 `/` + 独立移动版 `/m`）**
  - 温暖克制的衬线排版与莫兰迪课表色块设计，支持 **中 / 英双语** 切换；
  - 默认自动跟随操作系统 `prefers-color-scheme` 深浅色模式（首屏零白屏闪烁），亦支持手动三态切换（`◐ 跟随系统` / `☀ 浅色` / `☾ 深色`）；
  - 根据移动端 User-Agent 自动分流至专为触屏优化的移动版（无横向滚动周网格课表、手势左右滑周、原生底部抽屉详情）。
- **学号级单例上游会话池（Shared Upstream Session Pool）**
  - 同一学号在电脑、手机、平板多端登录时，后端 `StudentUpstreamActor` 全局仅维护 **唯一一条** 教务源站 `JSESSIONID` 与持久化连接池，彻底消除多设备互踢与重复保活；
  - 内置 `asyncio.Lock` 串行队列（`≥ 220ms` 礼貌请求间隔）、**Singleflight 并发同步合并** 与 **6.5 分钟空闲智能按需保活**；
  - **免验证码共享挂载**：当服务端已持有某学号的活跃教务会话时，同账号新设备仅需通过本地加盐 `scrypt` 密码校验即可直接挂载共享会话，无需重复请求源站登录或输入验证码。
- **全场景 SSE 实时分步同步进度条**
  - `POST /api/sync/stream` 基于 `text/event-stream` 逐阶段推送真实抓取进度（校验会话 → 学籍档案 → 校历学期 → 本学期课表与实验课 → 期末考场与四六级 → 历年成绩单 → 缺失历史课表补全 → 完成），日常增量同步仅需约 **3.7 秒**。
- **完整适配宁夏大学教务数据结构**
  - 精确解析宁大 `marshalTableForNingda` 教学周位图与校历起始周一日期，支持任意教学周切换、跨学期历史课表查看及实验课表合并；
  - 自动汇总官方绩点、加权平均分与自适应多学期双轴折线走势图（看板与成绩页双向联动，点击课程行可按需拉取平时/期末分项成绩）；
  - 聚合期末/补缓考考场座位倒计时及全国大学英语四六级（CET-4/6）与校外考试记录。
- **严格隐私隔离的同级同专业（含专业方向）保研学业名次**
  - 严格按 **`年级 + 专业名称 + 专业方向`** 独立划分排名池（如普通班与合作办学、师范方向严格隔离）；
  - 自动剔除未出分课程与「通识教育选修课 / 公选网课」，同课程代码重修取最高成绩，计算核心课程学分加权均分与 `× 92%` 折算学业分；
  - **API 级隐私保护**：后端仅向当前登录学生返回本人的名次数字与本方向收录总人数（不返回任何同学姓名、学号、具体分数乃至前后名分差），同时支持管理员通过 `Admin Token` 导入专业基准名单与核定总人数。

---

## 🗂️ 目录结构

```text
nxu-academic-portal/
├── app.py                 # FastAPI 路由、SSE 流式同步、免验证码挂载与隐私排名 API
├── jwgl_client.py         # 宁夏大学教务系统（Layuimini + Struts1）协议解析客户端
├── session_pool.py        # 学号级单例 StudentUpstreamActor、Singleflight 与智能空闲保活
├── ranking.py             # 核心课程加权均分计算、年级·专业·方向归一化与 CSV/TSV 导入解析
├── store.py               # SQLite WAL 存储、Fernet Cookie 加密、scrypt 密码摘要与平滑迁移
├── manage_ranking.py      # 管理员命令行工具（查看密钥、各专业池统计、批量导入基准名单）
├── requirements.txt       # Python 依赖清单
├── deploy/
│   └── nxu-jwgl.service.example  # systemd 守护进程配置示例
└── static/
    ├── index.html         # 桌面端主页面
    ├── styles.css         # 桌面端样式表（含莫兰迪色板与深色主题变量）
    ├── app.js             # 桌面端交互逻辑与自适应 SVG 双折线图引擎
    ├── mobile.html        # 移动端专属页面
    ├── mobile.css         # 移动端样式表
    └── mobile.js          # 移动端触控交互逻辑
```

---

## 🚀 快速部署

> **网络前提**：运行本后端的机器需能直接访问宁夏大学教务系统 `https://jwgl.nxu.edu.cn`（校园网内网环境或已配置校园网路由的环境）。

### 1. 安装依赖并本地启动

```bash
git clone https://github.com/Megalomanian/nxu-academic-portal.git
cd nxu-academic-portal

python3 -m venv venv
source venv/bin/activate  # Windows: .\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# 启动服务（默认仅监听本机回环地址，推荐配合反向代理或 Cloudflare Tunnel 暴露 HTTPS）
uvicorn app:app --host 127.0.0.1 --port 18580 --workers 1
```

> ⚠️ **注意**：由于 `session_pool.py` 在进程内存中维护学号级单例 `StudentUpstreamActor` 锁与 SSE 进度订阅队列，生产环境请保持 `--workers 1` 单进程异步模式运行。

首次启动时程序会在 `data/` 目录（可通过环境变量 `NXU_PORTAL_DATA_DIR` 自定义路径）自动生成 `0600` 权限的：
- `data/secret.key`：用于加密存储上游教务 Cookie 的 Fernet 对称密钥；
- `data/admin.token`：用于导入保研基准名单的随机管理员令牌；
- `data/portal.db`：SQLite WAL 本地数据库。

### 2. 配置 systemd 常驻服务（Linux）

```bash
sudo cp deploy/nxu-jwgl.service.example /etc/systemd/system/nxu-jwgl.service
# 按实际目录与运行用户编辑 WorkingDirectory / User / ExecStart
sudo systemctl daemon-reload
sudo systemctl enable --now nxu-jwgl
```

---

## 🛠️ 保研基准名单管理（管理员）

除了由登录过门户的同学自动实时汇总排名外，管理员可通过 Web 界面（「保研排名」页右下角 `⚙ 管理员导入基准名单`）或命令行工具导入基准成绩表（已登录门户的同学自动以其实时教务成绩为准，按学号去重不重复计数）：

```bash
# 查看自动生成的管理员密钥
./venv/bin/python manage_ranking.py token

# 查看当前已收录的各「年级|专业|方向」池统计
./venv/bin/python manage_ranking.py list

# 从 CSV / TSV 批量导入基准成绩并设置专业核定总人数
./venv/bin/python manage_ranking.py import cohort_2024.csv --year 2024 --major 计算机科学与技术 --total 120
```

---

## 🔒 安全与合规说明

1. **人工验证码合规**：首次建立或重连教务源站会话时均由人工看图输入验证码，客户端**不包含任何验证码识别、OCR 或绕过逻辑**。
2. **凭据零明文落盘**：上游 `JSESSIONID` 使用 `Fernet`（AES-128-CBC + HMAC-SHA256）加密落盘；同账号多设备免验证码挂载仅校验加盐 `scrypt`（`N=16384, r=8, p=1`）单向哈希，绝不存储明文教务密码；设备端持久化令牌仅在库中保存 `SHA-256` 摘要。
3. **排名绝对隐私隔离**：所有排名计算均在服务端 SQLite 内完成，对外接口仅输出请求者本人的名次整数与同池总人数，杜绝通过接口侧信道反推他人成绩。

---

## 📄 开源许可

本项目基于 [MIT License](LICENSE) 开源。仅供宁夏大学师生个人学习与教务数据可视化参考使用，与宁夏大学官方无隶属关系。
