# 关键组件清单与职责

## 前端组件

### 1. TimelineCanvas (时间线画布)

**职责**: 渲染时间线的核心画布组件

**输入**:
- `timelineState`: TimelineState 对象
- `viewport`: { startTime: number, endTime: number, zoom: number }
- `selectedModuleIds`: string[]
- `onModuleClick`: (moduleId: string) => void
- `onModuleDrag`: (moduleId: string, newPosition: Position) => void

**输出**:
- 渲染的Canvas元素
- 交互事件（点击、拖拽、选择）

**边界**:
- 不直接修改状态，通过回调通知父组件
- 不处理业务逻辑，只负责渲染和交互
- 使用虚拟滚动优化性能

**依赖**:
- TimelineEngine (计算渲染数据)
- Canvas API / WebGL (渲染)

---

### 2. TimelineRuler (时间标尺)

**职责**: 显示时间刻度、播放头位置、时间标记

**输入**:
- `startTime`: number (秒)
- `endTime`: number (秒)
- `zoom`: number (缩放比例)
- `currentTime`: number (当前播放时间)
- `snapPoints`: number[] (吸附点)

**输出**:
- 渲染的标尺UI
- 时间点击事件 (onTimeClick)

**边界**:
- 独立组件，不依赖Timeline状态
- 支持自定义时间格式显示

---

### 3. TimelineTrack (轨道组件)

**职责**: 渲染单个轨道及其模块

**输入**:
- `track`: Track 对象
- `modules`: Module[] (该轨道的模块列表)
- `viewport`: Viewport 对象
- `onModuleDrop`: (module: Module, position: Position) => void

**输出**:
- 轨道UI（背景、模块列表）
- 拖拽放置事件

**边界**:
- 每个轨道独立渲染
- 支持拖拽模块到轨道
- 支持轨道锁定/隐藏

---

### 4. TimelineModule (模块组件)

**职责**: 渲染单个模块，处理模块交互

**输入**:
- `module`: Module 对象
- `isSelected`: boolean
- `isDragging`: boolean
- `displayWidth`: number (固定150px)
- `onSelect`: (moduleId: string) => void
- `onDragStart`: (moduleId: string) => void
- `onDragEnd`: (moduleId: string, newPosition: Position) => void
- `onResize`: (moduleId: string, newDuration: number) => void

**输出**:
- 模块UI（显示名称、缩略图、时长标签）
- 交互事件（选择、拖拽、调整大小）

**边界**:
- 显示宽度固定，不反映实际素材时长
- 支持拖拽到其他轨道
- 支持右键菜单（删除、复制、属性）

---

### 5. PropertyPanel (属性面板)

**职责**: 显示和编辑选中模块的属性

**输入**:
- `selectedModule`: Module | null
- `onPropertyChange`: (moduleId: string, property: string, value: any) => void

**输出**:
- 属性编辑UI
- 属性变更事件

**边界**:
- 支持多选模块（显示共同属性）
- 属性验证在提交时进行
- 支持撤销/重做

**子组件**:
- `ModuleProperties`: 模块基础属性
- `AssetPoolEditor`: 素材池编辑器
- `MaskSelector`: 遮罩选择器
- `EffectEditor`: 效果编辑器（未来扩展）

---

### 6. AssetLibrary (素材库)

**职责**: 管理素材的上传、预览、选择

**输入**:
- `assets`: Asset[] (素材列表)
- `filters`: { type: AssetType[], tags: string[] }
- `onAssetSelect`: (asset: Asset) => void
- `onAssetUpload`: (files: File[]) => Promise<void>

**输出**:
- 素材库UI（网格/列表视图）
- 素材选择事件
- 上传进度

**边界**:
- 支持拖拽上传
- 支持素材预览（图片/视频）
- 支持素材分类和搜索

**子组件**:
- `AssetGrid`: 素材网格
- `AssetUploader`: 上传组件
- `AssetPreview`: 预览组件

---

### 7. CombinationPanel (组合器面板)

**职责**: 显示所有组合、管理导出任务

**输入**:
- `combinations`: Combination[] (所有组合列表)
- `onExport`: (combinationIds: string[], options: ExportOptions) => void
- `exportProgress`: { [taskId: string]: Progress }

**输出**:
- 组合列表UI
- 导出配置对话框
- 导出进度显示

**边界**:
- 支持筛选组合
- 支持批量导出
- 显示组合预览（缩略图）

---

### 8. PreviewWindow (预览窗口)

**职责**: 实时预览时间线内容

**输入**:
- `timelineState`: TimelineState
- `currentTime`: number
- `onSeek`: (time: number) => void
- `onPlay`: () => void
- `onPause`: () => void

**输出**:
- 预览视频/图片
- 播放控制UI

**边界**:
- 通过WebSocket获取预览帧（或本地Canvas渲染）
- 支持全屏预览
- 支持快捷键控制

---

### 9. DragDropManager (拖拽管理器)

**职责**: 统一管理所有拖拽操作

**输入**:
- `draggableItems`: { type: string, data: any }[]
- `dropZones`: { id: string, accept: string[], onDrop: Function }[]

**输出**:
- 拖拽状态
- 放置事件

**边界**:
- 支持跨组件拖拽
- 支持拖拽预览
- 支持拖拽限制（如不能拖到锁定轨道）

---

### 10. TimelineEngine (时间线引擎 - 前端)

**职责**: 前端时间线状态计算和业务逻辑

**输入**:
- `actions`: TimelineAction[] (用户操作)
- `currentState`: TimelineState

**输出**:
- `newState`: TimelineState (新状态)
- `validationErrors`: ValidationError[]

**边界**:
- 纯函数，无副作用
- 不直接操作DOM
- 状态计算逻辑与后端保持一致

**核心方法**:
- `addModule(state, module)`: 添加模块
- `removeModule(state, moduleId)`: 删除模块
- `moveModule(state, moduleId, newTrackId, newStartTime)`: 移动模块
- `resizeModule(state, moduleId, newDuration)`: 调整模块时长
- `calculateSnap(state, position)`: 计算吸附位置
- `validateState(state)`: 验证状态有效性

---

## 后端组件

### 1. TimelineEngine (时间线引擎 - 后端)

**职责**: 后端时间线状态管理和验证

**输入**:
- `projectId`: string
- `actions`: TimelineAction[]

**输出**:
- `updatedState`: TimelineState
- `validationResult`: ValidationResult

**边界**:
- 与前端引擎逻辑保持一致
- 负责持久化状态
- 处理并发冲突

**核心方法**:
- `applyAction(state, action)`: 应用操作
- `validateState(state)`: 验证状态
- `calculateTimelineBounds(state)`: 计算时间线边界
- `resolveConflicts(state1, state2)`: 解决冲突

---

### 2. CombinationGenerator (组合生成器)

**职责**: 生成所有可能的素材组合（笛卡尔积）

**输入**:
- `modules`: Module[] (所有模块)
- `options`: { maxCombinations?: number, filters?: Filter[] }

**输出**:
- `combinations`: Combination[] (所有组合列表)
- `statistics`: { total: number, estimatedSize: number }

**边界**:
- 支持组合数量限制（防止爆炸）
- 支持组合过滤（排除无效组合）
- 支持组合去重

**核心方法**:
- `generate(modules)`: 生成所有组合
- `filter(combinations, filters)`: 过滤组合
- `optimize(combinations)`: 优化组合顺序

---

### 3. FFmpegCommandBuilder (FFmpeg命令构建器)

**职责**: 根据时间线状态生成FFmpeg命令

**输入**:
- `timelineState`: TimelineState
- `combination`: Combination (可选，用于批量导出)
- `exportOptions`: ExportOptions

**输出**:
- `command`: FFmpegCommand (命令对象)
- `estimatedDuration`: number (预估时长)

**边界**:
- 支持复杂filter_complex
- 处理遮罩（亮度遮罩）
- 处理多轨道叠加
- 优化命令性能

**核心方法**:
- `buildCommand(state, combination, options)`: 构建命令
- `buildFilterComplex(state)`: 构建filter_complex
- `applyMask(module, maskAsset)`: 应用遮罩
- `optimizeCommand(command)`: 优化命令

---

### 4. AssetManager (素材管理器)

**职责**: 管理素材的存储、分析、元数据

**输入**:
- `file`: File (上传的文件)
- `assetId`: string (查询时)

**输出**:
- `asset`: Asset (素材对象，包含元数据)
- `analysis`: AssetAnalysis (分析结果：时长、分辨率等)

**边界**:
- 支持多种格式（图片、视频、音频）
- 异步分析大文件
- 缓存分析结果

**核心方法**:
- `upload(file)`: 上传素材
- `analyze(assetId)`: 分析素材
- `getMetadata(assetId)`: 获取元数据
- `delete(assetId)`: 删除素材

---

### 5. RenderService (渲染服务)

**职责**: 管理渲染任务的生命周期

**输入**:
- `projectId`: string
- `combinationIds`: string[]
- `exportOptions`: ExportOptions

**输出**:
- `taskId`: string
- `progress`: RenderProgress (通过WebSocket推送)

**边界**:
- 异步执行，不阻塞API
- 支持任务取消
- 支持任务重试
- 资源清理

**核心方法**:
- `createTask(projectId, combinations, options)`: 创建任务
- `cancelTask(taskId)`: 取消任务
- `getProgress(taskId)`: 获取进度
- `getResult(taskId)`: 获取结果

---

### 6. ProjectService (项目服务)

**职责**: 管理项目的CRUD操作

**输入**:
- `projectData`: ProjectData (创建/更新时)
- `projectId`: string (查询/删除时)

**输出**:
- `project`: Project (项目对象)

**边界**:
- 项目版本管理（可选）
- 项目导入/导出
- 项目共享（未来）

**核心方法**:
- `create(data)`: 创建项目
- `get(id)`: 获取项目
- `update(id, data)`: 更新项目
- `delete(id)`: 删除项目
- `list(filters)`: 列出项目

---

## 组件交互图

```
┌─────────────┐
│   Timeline  │
│    Canvas   │
└──────┬──────┘
       │ 渲染数据
       ↓
┌─────────────┐
│  Timeline   │
│   Engine    │
└──────┬──────┘
       │ 状态更新
       ↓
┌─────────────┐      ┌─────────────┐
│   Store     │ ←──→ │   Property  │
│  (Zustand)  │      │    Panel    │
└──────┬──────┘      └─────────────┘
       │
       │ API调用
       ↓
┌─────────────┐
│  Backend    │
│    API      │
└──────┬──────┘
       │
       ↓
┌─────────────┐      ┌─────────────┐
│  Timeline   │      │ Combination │
│  Service    │      │  Generator  │
└──────┬──────┘      └─────────────┘
       │
       ↓
┌─────────────┐
│   FFmpeg    │
│  Command    │
│  Builder    │
└─────────────┘
```

