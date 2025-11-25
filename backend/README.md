# FFmpeg Visual Tool - Backend

后端项目基于 FastAPI + Python 构建。

## 开发

```bash
# 创建虚拟环境
python -m venv venv

# 激活虚拟环境
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 安装开发依赖
pip install -r requirements-dev.txt

# 启动开发服务器
uvicorn app.main:app --reload --port 8000
```

## 项目结构

```
app/
├── api/           # API 路由
│   └── v1/        # API v1
├── models/        # 数据模型
├── core/          # 核心业务逻辑
├── services/      # 业务服务
├── tasks/          # Celery 任务
└── main.py         # 应用入口
```

## 技术栈

- FastAPI
- SQLAlchemy
- Pydantic
- Celery
- Redis
- FFmpeg

