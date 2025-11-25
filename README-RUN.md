# 🚀 运行指南

## 快速启动（推荐）

### 方式一：使用启动脚本（Windows）

双击运行 `start-all.ps1`，或在 PowerShell 中执行：

```powershell
.\start-all.ps1
```

这会自动启动：
- ✅ 后端服务（http://localhost:8000）
- ✅ 前端服务（http://localhost:3000，需要 Node.js）

### 方式二：分别启动

**启动后端**：
```powershell
.\start-backend.ps1
```

**启动前端**（需要先安装 Node.js）：
```powershell
.\start-frontend.ps1
```

---

## 手动启动

### 1. 启动后端

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install fastapi uvicorn pydantic pydantic-settings
uvicorn app.main:app --reload --port 8000
```

### 2. 启动前端

```powershell
cd frontend
npm install
npm run dev
```

---

## 前置要求

### ✅ 必需
- **Python 3.10+** - 已检测到 ✅
- **Node.js 18+** - ⚠️ 未检测到，需要安装

### 📥 安装 Node.js

1. 访问：https://nodejs.org/
2. 下载 LTS 版本
3. 安装后重启终端
4. 验证：`node --version`

---

## 访问地址

启动成功后访问：

- **前端应用**：http://localhost:3000
- **后端 API**：http://localhost:8000
- **API 文档**：http://localhost:8000/docs

---

## 当前状态

- ✅ **Python 已安装** (3.13.7)
- ❌ **Node.js 未安装** - 需要安装才能运行前端

---

## 故障排查

### 后端无法启动

1. 检查 Python 版本：`python --version`
2. 检查虚拟环境：`backend\venv` 目录是否存在
3. 重新安装依赖：`pip install -r requirements.txt`

### 前端无法启动

1. 检查 Node.js：`node --version`
2. 清除缓存：`npm cache clean --force`
3. 重新安装：删除 `node_modules` 后运行 `npm install`

### 端口被占用

- 修改 `frontend/vite.config.ts` 中的端口
- 修改后端启动命令中的端口

---

## 下一步

1. **安装 Node.js**（如果未安装）
2. **运行启动脚本**或手动启动服务
3. **访问应用**开始开发

