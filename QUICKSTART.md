# 🚀 快速开始

## 一键运行（推荐）

### Windows PowerShell

```powershell
# 1. 启动后端（第一个终端）
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 2. 启动前端（第二个终端）
cd frontend
npm install
npm run dev
```

### Linux/Mac

```bash
# 1. 启动后端（第一个终端）
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 2. 启动前端（第二个终端）
cd frontend
npm install
npm run dev
```

## 访问地址

- **前端应用**：http://localhost:3000
- **后端 API 文档**：http://localhost:8000/docs
- **后端 API**：http://localhost:8000

## 详细说明

查看 [docs/QUICKSTART.md](./docs/QUICKSTART.md) 获取完整运行指南。

