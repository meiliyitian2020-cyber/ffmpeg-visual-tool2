# 快速运行指南

## 前置要求

### 必需软件

1. **Node.js** (版本 18+)
   - 下载：https://nodejs.org/
   - 验证：`node --version`

2. **Python** (版本 3.10+)
   - 下载：https://www.python.org/
   - 验证：`python --version`

3. **npm** 或 **yarn**
   - 通常随 Node.js 一起安装
   - 验证：`npm --version`

### 可选软件

- **Docker** 和 **Docker Compose**（如果使用 Docker 方式运行）
- **FFmpeg**（后端功能需要，第一阶段暂不需要）

---

## 方式一：本地开发运行（推荐）

### 步骤 1：启动后端

打开第一个终端窗口：

```bash
# 进入后端目录
cd backend

# 创建虚拟环境（首次运行）
python -m venv venv

# 激活虚拟环境
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 安装依赖（首次运行）
pip install -r requirements.txt

# 启动后端服务器
uvicorn app.main:app --reload --port 8000
```

**成功标志**：看到类似以下输出
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

**访问地址**：
- API 文档：http://localhost:8000/docs
- API 根路径：http://localhost:8000

---

### 步骤 2：启动前端

打开第二个终端窗口：

```bash
# 进入前端目录
cd frontend

# 安装依赖（首次运行）
npm install

# 启动前端开发服务器
npm run dev
```

**成功标志**：看到类似以下输出
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

**访问地址**：http://localhost:3000

---

### 步骤 3：验证运行

1. 打开浏览器访问 http://localhost:3000
2. 应该能看到应用界面：
   - 左侧：模块库（视频、图片、音频、文本模块）
   - 中间：时间线工作区（空状态）
   - 右侧：属性面板（占位）

3. 打开 http://localhost:8000/docs 查看 API 文档

---

## 方式二：Docker 运行

### 前置要求

- 已安装 Docker 和 Docker Compose

### 运行步骤

```bash
# 在项目根目录执行
docker-compose up
```

**首次运行**会构建镜像，可能需要几分钟。

**成功标志**：看到所有服务启动
```
frontend_1  | VITE v5.0.8  ready in 500 ms
backend_1   | INFO:     Uvicorn running on http://0.0.0.0:8000
redis_1     | Ready to accept connections
```

**访问地址**：
- 前端：http://localhost:3000
- 后端 API：http://localhost:8000
- API 文档：http://localhost:8000/docs

**停止服务**：
```bash
docker-compose down
```

---

## 常见问题排查

### 问题 1：前端启动失败

**错误**：`npm install` 失败或 `npm run dev` 报错

**解决方案**：
```bash
# 清除缓存
npm cache clean --force

# 删除 node_modules 重新安装
rm -rf node_modules package-lock.json
npm install

# 检查 Node.js 版本
node --version  # 应该是 18+
```

---

### 问题 2：后端启动失败

**错误**：`pip install` 失败或 `uvicorn` 命令不存在

**解决方案**：
```bash
# 确保虚拟环境已激活
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 升级 pip
python -m pip install --upgrade pip

# 重新安装依赖
pip install -r requirements.txt

# 检查 Python 版本
python --version  # 应该是 3.10+
```

---

### 问题 3：端口被占用

**错误**：`Port 3000 is already in use` 或 `Port 8000 is already in use`

**解决方案**：

**前端端口**（修改 `frontend/vite.config.ts`）：
```typescript
server: {
  port: 3001,  // 改为其他端口
  // ...
}
```

**后端端口**（修改启动命令）：
```bash
uvicorn app.main:app --reload --port 8001
```

---

### 问题 4：CORS 错误

**错误**：浏览器控制台显示 CORS 相关错误

**解决方案**：
1. 确保后端已启动（http://localhost:8000）
2. 检查 `backend/app/config.py` 中的 `CORS_ORIGINS` 配置
3. 确保前端代理配置正确（`frontend/vite.config.ts`）

---

### 问题 5：模块导入错误

**错误**：`Cannot find module` 或 TypeScript 类型错误

**解决方案**：
```bash
# 前端
cd frontend
npm install
npm run type-check  # 检查类型错误

# 后端
cd backend
pip install -r requirements.txt
```

---

## 开发命令参考

### 前端命令

```bash
cd frontend

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 类型检查
npm run type-check

# 代码检查
npm run lint
```

### 后端命令

```bash
cd backend

# 激活虚拟环境
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 开发模式（自动重载）
uvicorn app.main:app --reload --port 8000

# 生产模式
uvicorn app.main:app --host 0.0.0.0 --port 8000

# 运行测试（后续添加）
pytest
```

---

## 项目结构说明

```
ffmpeg-visual-tool-cursor/
├── frontend/              # 前端项目
│   ├── src/               # 源代码
│   │   ├── components/    # React 组件
│   │   ├── store/         # 状态管理
│   │   ├── types/         # 类型定义
│   │   └── utils/         # 工具函数
│   ├── package.json       # 依赖配置
│   └── vite.config.ts     # Vite 配置
│
├── backend/               # 后端项目
│   ├── app/               # 应用代码
│   │   ├── api/           # API 路由
│   │   ├── models/        # 数据模型
│   │   └── main.py        # 应用入口
│   └── requirements.txt   # Python 依赖
│
└── docs/                  # 项目文档
```

---

## 下一步

项目成功运行后，可以：

1. **查看 API 文档**：访问 http://localhost:8000/docs
2. **查看前端界面**：访问 http://localhost:3000
3. **开始开发**：参考 `docs/09-timeline-basic-framework.md` 实现时间线功能
4. **阅读文档**：查看 `docs/` 目录下的其他文档

---

## 获取帮助

如果遇到问题：

1. 检查控制台错误信息
2. 查看项目文档（`docs/` 目录）
3. 检查依赖是否正确安装
4. 确认端口未被占用

---

**祝开发愉快！** 🚀

