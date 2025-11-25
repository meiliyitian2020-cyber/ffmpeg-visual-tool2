# FFmpeg Visual Tool

基于 Python + FFmpeg 的可视化网页工具，参考 AE 时间线/图层概念，支持拖拽模块、多素材池、批量组合输出等功能。

## 项目状态

**第一阶段：项目基础架构搭建** ✅

- [x] 前后端项目脚手架
- [x] 基础目录结构
- [x] 开发环境配置
- [x] 基础 UI 框架
- [x] API 基础框架

## 快速开始

### 前端开发

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:3000

### 后端开发

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

访问 http://localhost:8000/docs

### Docker 开发

```bash
docker-compose up
```

## 项目结构

```
.
├── frontend/          # 前端项目（React + TypeScript + Vite）
├── backend/           # 后端项目（FastAPI + Python）
├── docs/              # 项目文档
└── docker-compose.yml # Docker 配置
```

## 技术栈

### 前端
- React 18
- TypeScript
- Vite
- Zustand (状态管理)
- React DnD (拖拽)

### 后端
- FastAPI
- Python 3.10+
- SQLAlchemy
- Celery
- Redis
- FFmpeg

## 开发计划

详见 [docs/07-roadmap.md](./docs/07-roadmap.md)

## 文档

- [架构蓝图](./docs/01-architecture-blueprint.md)
- [目录结构](./docs/02-directory-structure.md)
- [组件清单](./docs/03-component-inventory.md)
- [时间线引擎数据流](./docs/04-timeline-engine-flow.md)
- [数据模型](./docs/05-data-models.md)
- [API 规范](./docs/06-api-specification.md)
- [开发路线图](./docs/07-roadmap.md)
- [风险与注意事项](./docs/08-risks-and-considerations.md)
- [时间线基础框架](./docs/09-timeline-basic-framework.md)

## 许可证

[待定]

"# ffmpeg-visual-tool" 
"# ffmpeg-visual-tool" 
