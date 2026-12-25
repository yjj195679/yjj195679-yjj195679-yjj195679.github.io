# 个人 C/C++ 工作台服务

前端为仓库根目录的 `compiler.html`、`css/compiler.css`、`js/compiler.js`。
阿里云实例使用 `/opt/online-compiler/app.py` 运行本服务，并把上述前端文件复制到该目录下的 `web/`。

- Python 依赖：FastAPI、Uvicorn（兼容 Python 3.12）。
- Docker 镜像：`local/online-compiler:ubuntu24.04`，由 Ubuntu 软件源在服务器本地构建。
- 密码仅在 `/opt/online-compiler/password`；权限 `0600`。
- DeepSeek 配置仅在 `/etc/online-compiler/deepseek.env`；权限 `0600`。不加入仓库。
- systemd 使用 `EnvironmentFile=/etc/online-compiler/deepseek.env` 读取 `DEEPSEEK_API_KEY` 和 `DEEPSEEK_MODEL`。
- 默认模型 `deepseek-flash`，明确指定 `thinking.type=enabled`、`reasoning_effort=high`。网页只展示最终答案。
- 服务仅监听 `127.0.0.1:8080`。Tailscale Serve 提供私有 HTTPS，不开启 Funnel。
- Tailscale 使用 `--tun=userspace-networking`，避免其防火墙规则与阿里云管理网段冲突。
- 允许跨域来源仅为个人站点和 GitHub Pages；所有编译及 AI API 都要求 Basic 登录。
- 编译限时 15 秒，运行限时 3 秒，容器内存 256 MB，禁网、只读根文件系统、普通用户、移除 capabilities。
- 每次编译结果最多保留 30 分钟，单进程最多 10 个；重启后重新编译。
- AI 每小时最多 30 次，单次输出上限 8192 token，密钥和上游原始错误不返回浏览器。

这套服务用于私人机试练习，不包含交互式 GDB 调试器或多文件链接工程。

接口：`GET /api/session`、`POST /api/build`、`POST /api/run`、`POST /api/stop`、`POST /api/ai`。
旧 `POST /run` 保留兼容。文件内容只保存在浏览器本地，运行材料在私有容器内处理。
