<div align="center">
  <img src="static/icon-192.png" width="84" height="84" alt="BegiNing Icon" style="border-radius: 20px;" />
  <h1>欢迎宁来 · BegiNing</h1>
  <p>面向宁夏大学（<code>jwgl.nxu.edu.cn</code>）的轻量级教务数据看板</p>
  <p>
    <img src="https://img.shields.io/badge/Go-1.26%2B-00ADD8?style=flat-square" alt="Go 1.26+" />
    <img src="https://img.shields.io/badge/HTTP-SSE%20Streaming-009688?style=flat-square" alt="SSE Streaming" />
    <img src="https://img.shields.io/badge/Storage-SQLite%20WAL%20%2B%20Fernet-D97757?style=flat-square" alt="SQLite WAL + Fernet" />
    <img src="https://img.shields.io/badge/License-MIT-2E6B4E?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## ✨ 简介

**欢迎宁来 · BegiNing** 是一个面向宁夏大学教务系统的**轻量级教务数据看板**，使用 Go 单二进制驱动（内嵌桌面端与移动端静态资源），在保留低占用、免前端构建的前提下支持高并发访问：

- **桌面端 `/` 与移动端 `/m` 自适应分流**：支持中英双语、浅色/深色/跟随系统三态切换，覆盖课表（含校历教学周与实验课）、期末与四六级考试日程，以及集「官方绩点与分项成绩明细、同专业保研隐私排名、海外申研多口径取高转换与 CSV 导出、宁大通识选修模块核对（内嵌 2025–2026 目录）」于一体的**成绩与排名**看板。
- **高并发单二进制后端**：基于 Go 多核协程调度、读写分离 SQLite WAL 连接池、`singleflight` 并发请求合并、双层上游限流与 SSE 流式进度推送。
- **无缝兼容既有数据**：完全兼容 `data/secret.key`（Fernet）、`scrypt` 密码摘要、`SHA-256` 设备令牌及 `data/portal.db` 表结构，升级迁移期间已登录设备无需重登。

---

## 🗂️ 目录结构

```text
BegiNing/
├── assets.go                 # //go:embed static 静态资源嵌入
├── cmd/begining/main.go      # 统一服务端与管理员 CLI 入口
├── internal/
│   ├── crypto/               # Fernet 加解密、限流 scrypt 摘要与 SHA-256
│   ├── jwgl/                 # 宁大教务协议直连客户端与课表/成绩/考场解析
│   ├── pool/                 # 学号级 Actor、singleflight 合并与双层并发限流
│   ├── ranking/              # 核心课程加权均分与保研排名、通识选修分类核对及内嵌 2025–2026 选课目录
│   ├── server/               # HTTP/SSE 服务、UA 分流、Gzip 与防刷限流
│   └── store/                # 读写分离 SQLite WAL 存储、会话缓存与无缝迁移
├── deploy/
│   └── begining.service.example  # systemd 守护进程配置示例
└── static/                   # 桌面端与移动端原生静态页面及 PWA 资源
```

---

## 🚀 快速部署

> **网络前提**：运行后端的机器需能直接访问宁夏大学教务系统 `https://jwgl.nxu.edu.cn`（校园网内网环境或已配置校园网路由的环境）。

### 1. 编译并本地启动

```bash
git clone https://github.com/Megalomanian/BegiNing.git
cd BegiNing

# 编译单二进制（静态资源已内嵌，无需额外运行时依赖）
go build -trimpath -ldflags="-s -w" -o begining ./cmd/begining

# 启动服务（默认监听 127.0.0.1:18580）
./begining serve --host 127.0.0.1 --port 18580
```

首次启动时程序会在 `data/` 目录（可通过环境变量 `BEGINING_DATA_DIR` 自定义路径，兼容 `NXU_PORTAL_DATA_DIR`）自动生成 `0600` 权限的 `secret.key`、`admin.token` 与 `portal.db`。

### 2. 配置 systemd 常驻服务（Linux）

```bash
sudo cp deploy/begining.service.example /etc/systemd/system/begining.service
# 按实际目录与运行用户编辑 WorkingDirectory / User / ExecStart
sudo systemctl daemon-reload
sudo systemctl enable --now begining
```

---

## 🛠️ 管理命令

```bash
./begining token
./begining list
./begining rebuild
./begining import cohort_2024.csv --year 2024 --major 计算机科学与技术 --total 120
```

---

## 🔒 安全与合规说明

1. **人工验证码合规**：首次建立或重连教务源站会话时均由人工看图输入验证码，服务端不包含任何验证码识别、OCR 或绕过逻辑。
2. **凭据零明文落盘**：上游 `JSESSIONID` 使用 `Fernet`（AES-128-CBC + HMAC-SHA256）加密落盘；同账号多设备免验证码挂载仅校验加盐 `scrypt` 单向摘要；设备令牌仅保存 `SHA-256` 摘要。
3. **排名隐私隔离**：所有计算均在服务端完成，对外接口仅返回请求者本人名次与同池统计，不泄露他人学号、姓名或分数。

---

## 👤 作者与开源协议

- **作者**：[VioLina](https://github.com/Megalomanian)
- **项目地址**：<https://github.com/Megalomanian/BegiNing>
- **开源协议**：MIT License
