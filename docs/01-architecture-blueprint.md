# 架构蓝图

## 1. 整体架构

### 1.1 技术栈选型

**前端**
- 框架: React 18+ (TypeScript)
- 状态管理: Zustand / Redux Toolkit
- UI库: Ant Design / Material-UI
- 时间线渲染: Canvas / SVG (自定义渲染引擎)
- 拖拽库: react-dnd / dnd-kit
- 构建工具: Vite

**后端**
- 框架: FastAPI (Python 3.10+)
- 任务队列: Celery + Redis
- 文件存储: 本地文件系统 / MinIO (可选)
- WebSocket: FastAPI WebSocket / Socket.IO

**核心依赖**
- FFmpeg: 通过 subprocess 调用
- 图像处理: Pillow (PIL)
- 视频分析: ffmpeg-python / opencv-python

### 1.2 架构分层

```
┌─────────────────────────────────────────┐
│         前端展示层 (Presentation)        │
│  - Timeline UI                          │
│  - 属性面板                              │
│  - 素材库管理                            │
│  - 预览窗口                              │
└─────────────────────────────────────────┘
                    ↕ HTTP/WebSocket
┌─────────────────────────────────────────┐
│        API 服务层 (Application)         │
│  - RESTful API                          │
│  - WebSocket 实时通信                    │
│  - 请求验证与路由                        │
└─────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────┐
│        业务逻辑层 (Business Logic)      │
│  - Timeline 引擎                        │
│  - 组合器引擎                            │
│  - 命令生成器                            │
│  - 素材管理器                            │
└─────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────┐
│        数据访问层 (Data Access)         │
│  - 项目持久化                            │
│  - 素材元数据管理                        │
│  - 缓存管理                              │
└─────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────┐
│        执行层 (Execution)               │
│  - FFmpeg 命令执行                       │
│  - 任务队列处理                          │
│  - 进度监控                              │
└─────────────────────────────────────────┘
```

### 1.3 核心模块划分

#### 前端模块
1. **Timeline Engine** - 时间线核心引擎
2. **DragDrop Manager** - 拖拽管理器
3. **Property Panel** - 属性面板组件
4. **Asset Library** - 素材库组件
5. **Preview Window** - 预览窗口组件
6. **Combination Generator** - 组合器UI

#### 后端模块
1. **Timeline Service** - 时间线业务逻辑
2. **Combination Engine** - 笛卡尔积组合引擎
3. **FFmpeg Command Builder** - FFmpeg命令构建器
4. **Asset Service** - 素材管理服务
5. **Render Service** - 渲染任务服务
6. **Project Service** - 项目管理服务

## 2. 数据流架构

### 2.1 前端数据流

```
用户操作
  ↓
UI事件 (拖拽/点击/输入)
  ↓
Action Dispatcher
  ↓
State Store (Zustand/Redux)
  ↓
Timeline Engine (计算新状态)
  ↓
UI更新 (React Re-render)
```

### 2.2 前后端数据同步

```
前端状态变更
  ↓
API调用 / WebSocket推送
  ↓
后端验证与处理
  ↓
持久化存储
  ↓
WebSocket广播 (多客户端同步)
  ↓
前端状态同步
```

### 2.3 渲染任务流程

```
用户触发导出
  ↓
组合器生成所有组合
  ↓
任务队列 (Celery)
  ↓
FFmpeg命令生成
  ↓
异步执行 (subprocess)
  ↓
进度回调 (WebSocket)
  ↓
完成通知
```

## 3. 关键技术决策

### 3.1 Timeline渲染策略
- **方案**: 虚拟滚动 + Canvas渲染
- **原因**: 支持大量模块、高性能、精确像素控制
- **备选**: SVG (更易交互，但性能较差)

### 3.2 状态管理策略
- **方案**: Zustand (轻量) 或 Redux Toolkit (成熟)
- **原因**: Timeline状态复杂，需要时间旅行调试
- **模块化**: 按功能域拆分store (timeline, assets, project)

### 3.3 素材存储策略
- **方案**: 本地文件系统 + 元数据数据库
- **原因**: 大文件不适合数据库，元数据需要快速查询
- **扩展**: 支持对象存储 (MinIO/S3)

### 3.4 FFmpeg执行策略
- **方案**: Celery异步任务 + Redis队列
- **原因**: 长时间运行，需要进度监控、错误恢复
- **隔离**: 每个任务独立进程，避免资源竞争

## 4. 扩展性设计

### 4.1 插件化架构
- 模块类型可扩展 (自定义模块插件)
- 滤镜系统可扩展 (自定义FFmpeg滤镜)
- 导出格式可扩展 (自定义导出器)

### 4.2 多租户支持 (可选)
- 项目隔离
- 资源配额管理
- 权限控制

### 4.3 分布式渲染 (未来)
- 任务分发到多节点
- 负载均衡
- 结果聚合

