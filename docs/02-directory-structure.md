# 项目目录结构

## 完整目录树

```
ffmpeg-visual-tool/
├── frontend/                          # 前端项目
│   ├── public/                        # 静态资源
│   │   ├── favicon.ico
│   │   └── index.html
│   ├── src/
│   │   ├── assets/                    # 前端资源文件
│   │   │   ├── images/
│   │   │   ├── styles/
│   │   │   └── fonts/
│   │   ├── components/                # React组件
│   │   │   ├── common/                # 通用组件
│   │   │   │   ├── Button/
│   │   │   │   ├── Modal/
│   │   │   │   ├── Input/
│   │   │   │   └── Loading/
│   │   │   ├── timeline/              # 时间线相关组件
│   │   │   │   ├── TimelineCanvas/    # 时间线画布
│   │   │   │   ├── TimelineRuler/     # 时间标尺
│   │   │   │   ├── TimelineTrack/     # 轨道组件
│   │   │   │   ├── TimelineModule/    # 模块组件
│   │   │   │   ├── TimelinePlayhead/  # 播放头
│   │   │   │   └── TimelineControls/  # 时间线控制栏
│   │   │   ├── property-panel/        # 属性面板组件
│   │   │   │   ├── PropertyPanel/
│   │   │   │   ├── ModuleProperties/
│   │   │   │   ├── AssetPoolEditor/
│   │   │   │   └── MaskSelector/
│   │   │   ├── asset-library/         # 素材库组件
│   │   │   │   ├── AssetLibrary/
│   │   │   │   ├── AssetGrid/
│   │   │   │   ├── AssetUploader/
│   │   │   │   └── AssetPreview/
│   │   │   ├── preview/               # 预览组件
│   │   │   │   ├── PreviewWindow/
│   │   │   │   └── PreviewControls/
│   │   │   ├── combination/           # 组合器组件
│   │   │   │   ├── CombinationPanel/
│   │   │   │   ├── CombinationList/
│   │   │   │   └── ExportDialog/
│   │   │   └── layout/                # 布局组件
│   │   │       ├── MainLayout/
│   │   │       ├── Sidebar/
│   │   │       └── Toolbar/
│   │   ├── engine/                    # 前端引擎
│   │   │   ├── timeline/              # 时间线引擎
│   │   │   │   ├── TimelineEngine.ts
│   │   │   │   ├── TimelineState.ts
│   │   │   │   ├── TimelineActions.ts
│   │   │   │   ├── snap.ts            # 吸附逻辑
│   │   │   │   └── renderer.ts        # 渲染逻辑
│   │   │   ├── dragdrop/              # 拖拽引擎
│   │   │   │   ├── DragDropManager.ts
│   │   │   │   └── DragDropTypes.ts
│   │   │   └── utils/                 # 工具函数
│   │   │       ├── time.ts            # 时间转换
│   │   │       ├── math.ts            # 数学计算
│   │   │       └── validation.ts      # 验证函数
│   │   ├── store/                     # 状态管理
│   │   │   ├── timelineStore.ts       # 时间线状态
│   │   │   ├── assetStore.ts          # 素材状态
│   │   │   ├── projectStore.ts        # 项目状态
│   │   │   └── uiStore.ts             # UI状态
│   │   ├── services/                  # API服务
│   │   │   ├── api/                   # HTTP客户端
│   │   │   │   ├── client.ts
│   │   │   │   ├── project.ts
│   │   │   │   ├── asset.ts
│   │   │   │   ├── timeline.ts
│   │   │   │   └── render.ts
│   │   │   └── websocket/             # WebSocket客户端
│   │   │       ├── wsClient.ts
│   │   │       └── wsHandlers.ts
│   │   ├── types/                     # TypeScript类型定义
│   │   │   ├── project.ts
│   │   │   ├── timeline.ts
│   │   │   ├── asset.ts
│   │   │   ├── combination.ts
│   │   │   └── api.ts
│   │   ├── hooks/                     # React Hooks
│   │   │   ├── useTimeline.ts
│   │   │   ├── useAsset.ts
│   │   │   ├── useWebSocket.ts
│   │   │   └── useKeyboard.ts
│   │   ├── utils/                     # 工具函数
│   │   │   ├── constants.ts
│   │   │   ├── formatters.ts
│   │   │   └── validators.ts
│   │   ├── App.tsx                    # 根组件
│   │   ├── main.tsx                   # 入口文件
│   │   └── vite-env.d.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .eslintrc.json
│
├── backend/                            # 后端项目
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI应用入口
│   │   ├── config.py                  # 配置管理
│   │   ├── dependencies.py            # 依赖注入
│   │   │
│   │   ├── api/                       # API路由
│   │   │   ├── __init__.py
│   │   │   ├── v1/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── projects.py        # 项目API
│   │   │   │   ├── assets.py          # 素材API
│   │   │   │   ├── timeline.py        # 时间线API
│   │   │   │   ├── combinations.py    # 组合API
│   │   │   │   └── render.py          # 渲染API
│   │   │   └── websocket.py           # WebSocket路由
│   │   │
│   │   ├── core/                      # 核心业务逻辑
│   │   │   ├── __init__.py
│   │   │   ├── timeline/              # 时间线引擎
│   │   │   │   ├── __init__.py
│   │   │   │   ├── engine.py          # 时间线引擎主类
│   │   │   │   ├── state.py           # 状态管理
│   │   │   │   ├── validator.py       # 验证器
│   │   │   │   └── calculator.py      # 计算器（时长、位置等）
│   │   │   ├── combination/           # 组合器引擎
│   │   │   │   ├── __init__.py
│   │   │   │   ├── generator.py       # 笛卡尔积生成器
│   │   │   │   ├── validator.py       # 组合验证
│   │   │   │   └── optimizer.py       # 组合优化
│   │   │   ├── ffmpeg/                # FFmpeg相关
│   │   │   │   ├── __init__.py
│   │   │   │   ├── command_builder.py # 命令构建器
│   │   │   │   ├── filter_complex.py  # filter_complex构建
│   │   │   │   ├── overlay.py         # 叠加逻辑
│   │   │   │   ├── mask.py            # 遮罩处理
│   │   │   │   └── encoder.py         # 编码器配置
│   │   │   └── asset/                 # 素材管理
│   │   │       ├── __init__.py
│   │   │       ├── manager.py         # 素材管理器
│   │   │       ├── analyzer.py        # 素材分析器（时长、分辨率等）
│   │   │       ├── pool.py            # 素材池管理
│   │   │       └── validator.py       # 素材验证
│   │   │
│   │   ├── models/                    # 数据模型
│   │   │   ├── __init__.py
│   │   │   ├── project.py             # 项目模型
│   │   │   ├── track.py               # 轨道模型
│   │   │   ├── module.py              # 模块模型
│   │   │   ├── asset.py               # 素材模型
│   │   │   ├── combination.py         # 组合模型
│   │   │   └── base.py                # 基础模型
│   │   │
│   │   ├── services/                  # 业务服务
│   │   │   ├── __init__.py
│   │   │   ├── project_service.py     # 项目服务
│   │   │   ├── asset_service.py       # 素材服务
│   │   │   ├── timeline_service.py    # 时间线服务
│   │   │   ├── render_service.py      # 渲染服务
│   │   │   └── file_service.py        # 文件服务
│   │   │
│   │   ├── tasks/                     # Celery任务
│   │   │   ├── __init__.py
│   │   │   ├── render_task.py         # 渲染任务
│   │   │   ├── analyze_task.py        # 素材分析任务
│   │   │   └── cleanup_task.py        # 清理任务
│   │   │
│   │   ├── storage/                   # 存储层
│   │   │   ├── __init__.py
│   │   │   ├── repository.py          # 仓储接口
│   │   │   ├── file_repository.py     # 文件仓储
│   │   │   └── cache_repository.py    # 缓存仓储
│   │   │
│   │   └── utils/                     # 工具函数
│   │       ├── __init__.py
│   │       ├── time.py                # 时间工具
│   │       ├── file.py                # 文件工具
│   │       ├── validation.py          # 验证工具
│   │       └── logger.py              # 日志工具
│   │
│   ├── tests/                         # 测试
│   │   ├── __init__.py
│   │   ├── unit/                      # 单元测试
│   │   │   ├── test_timeline_engine.py
│   │   │   ├── test_combination.py
│   │   │   ├── test_ffmpeg_builder.py
│   │   │   └── test_asset_manager.py
│   │   ├── integration/               # 集成测试
│   │   │   ├── test_api.py
│   │   │   └── test_websocket.py
│   │   └── fixtures/                  # 测试数据
│   │       ├── sample_videos/
│   │       ├── sample_images/
│   │       └── sample_projects.json
│   │
│   ├── scripts/                       # 工具脚本
│   │   ├── setup_env.py               # 环境设置
│   │   ├── migrate_data.py            # 数据迁移
│   │   ├── analyze_assets.py          # 批量分析素材
│   │   └── cleanup_temp.py            # 清理临时文件
│   │
│   ├── requirements.txt               # Python依赖
│   ├── requirements-dev.txt           # 开发依赖
│   ├── .env.example                   # 环境变量示例
│   ├── pyproject.toml                 # 项目配置
│   └── README.md
│
├── shared/                             # 前后端共享（可选）
│   └── types/                          # 共享类型定义（通过代码生成）
│
├── docs/                               # 文档
│   ├── 01-architecture-blueprint.md
│   ├── 02-directory-structure.md
│   ├── 03-component-inventory.md
│   ├── 04-timeline-engine-flow.md
│   ├── 05-data-models.md
│   ├── 06-api-specification.md
│   ├── 07-roadmap.md
│   └── 08-risks-and-considerations.md
│
├── docker/                             # Docker配置
│   ├── Dockerfile.frontend
│   ├── Dockerfile.backend
│   ├── docker-compose.yml
│   └── docker-compose.dev.yml
│
├── .gitignore
├── README.md                           # 项目说明
└── LICENSE
```

## 目录说明

### Frontend 目录说明

- **components/**: 按功能域组织，每个组件独立目录
- **engine/**: 核心业务逻辑，与UI解耦
- **store/**: 状态管理，按领域拆分
- **services/**: 与后端通信的封装
- **types/**: 集中管理TypeScript类型定义

### Backend 目录说明

- **api/**: API路由层，按版本组织
- **core/**: 核心业务逻辑，与框架解耦
- **models/**: 数据模型定义
- **services/**: 业务服务层，协调各模块
- **tasks/**: 异步任务定义
- **storage/**: 存储抽象层，便于切换实现

### 设计原则

1. **关注点分离**: UI、业务逻辑、数据访问分层清晰
2. **可测试性**: 业务逻辑独立，易于单元测试
3. **可扩展性**: 插件化设计，便于添加新功能
4. **类型安全**: 前后端都有完整的类型定义

