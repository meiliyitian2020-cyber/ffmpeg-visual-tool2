# Timeline 引擎内部数据流

## 1. 状态模型

### 1.1 核心状态结构

```
TimelineState {
  projectId: string
  tracks: Track[]
  modules: Module[]
  currentTime: number
  viewport: Viewport
  selection: Selection
  snapEnabled: boolean
  snapInterval: number
}
```

### 1.2 状态变更流程

```
用户操作
  ↓
UI事件捕获
  ↓
Action创建 (TimelineAction)
  ↓
Action验证 (前端验证)
  ↓
状态计算 (TimelineEngine.applyAction)
  ↓
状态验证 (TimelineEngine.validateState)
  ↓
状态更新 (Store更新)
  ↓
UI重新渲染
  ↓
API同步 (可选，防抖)
  ↓
后端验证与持久化
```

## 2. 事件流

### 2.1 模块添加事件流

```
用户拖拽素材到时间线
  ↓
onAssetDrop事件触发
  ↓
创建Module对象
  ├─ 生成moduleId
  ├─ 设置trackId (目标轨道)
  ├─ 设置startTime (计算位置)
  ├─ 设置duration (从素材分析或默认值)
  └─ 设置assetPool (单素材或多素材池)
  ↓
调用TimelineEngine.addModule(state, module)
  ├─ 验证模块有效性
  │   ├─ 检查轨道存在
  │   ├─ 检查时间范围
  │   └─ 检查素材可用性
  ├─ 计算吸附位置 (如果启用)
  ├─ 检查冲突 (与其他模块重叠)
  └─ 更新状态
  ↓
Store更新 (timelineStore.addModule)
  ↓
UI重新渲染
  ├─ TimelineCanvas更新
  ├─ PropertyPanel更新 (如果选中)
  └─ PreviewWindow更新 (如果播放中)
  ↓
API调用 (POST /api/v1/timeline/modules)
  ↓
后端处理
  ├─ 验证请求
  ├─ 应用操作到后端状态
  ├─ 持久化到数据库
  └─ WebSocket广播 (多客户端同步)
```

### 2.2 模块移动事件流

```
用户拖拽模块
  ↓
onModuleDragStart事件
  ├─ 设置isDragging = true
  └─ 记录初始位置
  ↓
拖拽过程中
  ├─ onModuleDrag事件持续触发
  ├─ 计算新位置 (考虑吸附)
  └─ 实时预览 (不更新状态)
  ↓
onModuleDragEnd事件
  ↓
调用TimelineEngine.moveModule(state, moduleId, newTrackId, newStartTime)
  ├─ 验证新位置有效性
  │   ├─ 检查目标轨道存在
  │   ├─ 检查目标轨道类型兼容
  │   ├─ 检查时间范围
  │   └─ 检查冲突
  ├─ 计算吸附位置 (如果启用)
  ├─ 更新模块位置
  └─ 更新状态
  ↓
Store更新
  ↓
UI重新渲染
  ↓
API调用 (PATCH /api/v1/timeline/modules/{moduleId})
  ↓
后端处理与同步
```

### 2.3 模块跨轨道移动

```
用户拖拽模块到其他轨道
  ↓
检测目标轨道
  ├─ 验证轨道类型兼容性
  │   ├─ 视频模块 → 视频轨道 ✓
  │   ├─ 视频模块 → 音频轨道 ✗
  │   ├─ 音频模块 → 音频轨道 ✓
  │   └─ 音频模块 → 视频轨道 ✗
  └─ 验证轨道是否锁定
  ↓
调用TimelineEngine.moveModule
  ├─ 从原轨道移除模块
  ├─ 添加到新轨道
  ├─ 保持startTime不变 (或调整)
  └─ 更新trackId
  ↓
状态更新与同步
```

### 2.4 吸附(Snap)事件流

```
用户移动模块
  ↓
计算模块边界
  ├─ moduleStart = module.startTime
  ├─ moduleEnd = module.startTime + module.duration
  └─ moduleCenter = module.startTime + module.duration / 2
  ↓
查找附近吸附点
  ├─ 时间线刻度点 (基于snapInterval)
  ├─ 其他模块边界
  │   ├─ 其他模块的startTime
  │   ├─ 其他模块的endTime
  │   └─ 其他模块的centerTime
  └─ 播放头位置 (currentTime)
  ↓
计算距离
  ├─ 如果距离 < snapThreshold
  └─ 应用吸附
  ↓
更新模块位置到吸附点
  ↓
视觉反馈 (高亮吸附点)
```

### 2.5 属性修改事件流

```
用户在PropertyPanel修改属性
  ↓
onPropertyChange事件
  ├─ 获取moduleId
  ├─ 获取propertyName
  └─ 获取newValue
  ↓
调用TimelineEngine.updateModuleProperty(state, moduleId, property, value)
  ├─ 验证属性值
  │   ├─ 类型检查
  │   ├─ 范围检查
  │   └─ 业务规则检查
  ├─ 更新模块属性
  └─ 触发相关计算
  │   ├─ 如果修改duration → 重新计算冲突
  │   ├─ 如果修改assetPool → 重新验证素材
  │   └─ 如果修改mask → 重新验证遮罩
  ↓
Store更新
  ↓
UI重新渲染
  ├─ PropertyPanel更新
  ├─ TimelineCanvas更新 (如果影响显示)
  └─ PreviewWindow更新 (如果播放中)
  ↓
API调用 (PATCH /api/v1/timeline/modules/{moduleId})
  ↓
后端处理与同步
```

## 3. 状态更新机制

### 3.1 前端状态更新

```
Action触发
  ↓
TimelineEngine.applyAction (纯函数)
  ├─ 输入: (currentState, action)
  └─ 输出: newState
  ↓
Store更新 (不可变更新)
  ├─ 创建新状态对象
  └─ 触发订阅者更新
  ↓
React组件重新渲染
  ├─ 使用useSelector获取状态
  └─ 只渲染变化的部分
```

### 3.2 后端状态同步

```
前端API调用
  ↓
后端接收请求
  ├─ 验证权限
  ├─ 验证请求数据
  └─ 加载当前项目状态
  ↓
应用操作
  ├─ TimelineEngine.applyAction
  ├─ 状态验证
  └─ 冲突检测 (如果多客户端)
  ↓
持久化
  ├─ 保存到数据库
  └─ 更新缓存
  ↓
WebSocket广播
  ├─ 发送状态更新事件
  └─ 其他客户端接收并同步
```

### 3.3 冲突解决策略

```
检测到冲突 (多客户端同时修改)
  ↓
比较版本号 (或时间戳)
  ↓
应用冲突解决策略
  ├─ Last Write Wins (最后写入获胜)
  ├─ 合并策略 (如果可能)
  └─ 拒绝策略 (返回错误，要求刷新)
  ↓
通知客户端
  ├─ 返回冲突错误
  └─ 提供最新状态
```

## 4. 渲染更新流程

### 4.1 TimelineCanvas渲染流程

```
状态变更
  ↓
TimelineEngine.calculateRenderData(state, viewport)
  ├─ 过滤可见模块 (基于viewport)
  ├─ 计算模块位置 (时间 → 像素)
  ├─ 计算模块尺寸 (固定宽度150px)
  ├─ 计算层级 (轨道顺序)
  └─ 生成渲染指令
  ↓
Canvas渲染
  ├─ 清空画布
  ├─ 绘制背景
  ├─ 绘制轨道
  ├─ 绘制模块 (按层级)
  ├─ 绘制选中高亮
  ├─ 绘制播放头
  └─ 绘制吸附指示
  ↓
交互检测
  ├─ 鼠标位置 → 模块ID
  ├─ 点击事件处理
  └─ 拖拽事件处理
```

### 4.2 时间到像素转换

```
时间 → 像素转换公式:
  pixelX = (time - viewport.startTime) * pixelsPerSecond + offsetX
  
其中:
  - viewport.startTime: 视口起始时间 (秒)
  - pixelsPerSecond: 缩放比例 (px/s)
  - offsetX: 画布偏移 (px)

像素 → 时间转换公式:
  time = (pixelX - offsetX) / pixelsPerSecond + viewport.startTime
```

### 4.3 虚拟滚动优化

```
计算可见区域
  ├─ 基于viewport计算
  └─ 添加缓冲区 (上下各50%)
  ↓
只渲染可见模块
  ├─ 过滤模块列表
  └─ 减少渲染负担
  ↓
滚动时动态加载
  ├─ 检测滚动位置
  └─ 更新viewport
```

## 5. 性能优化策略

### 5.1 防抖与节流

```
用户操作
  ↓
防抖处理 (debounce)
  ├─ 拖拽: 实时更新 (节流 16ms)
  ├─ 属性输入: 防抖 300ms
  └─ API调用: 防抖 1000ms
  ↓
批量更新
  └─ 合并多个操作
```

### 5.2 状态缓存

```
计算缓存
  ├─ 模块位置缓存
  ├─ 冲突检测缓存
  └─ 渲染数据缓存
  ↓
缓存失效
  ├─ 状态变更时清除
  └─ 按需重新计算
```

### 5.3 增量更新

```
状态变更
  ↓
计算变更差异 (diff)
  ├─ 只更新变化的模块
  └─ 只重绘变化的区域
  ↓
Canvas局部更新
  └─ 使用dirty rect技术
```

## 6. 错误处理流程

```
操作失败
  ↓
捕获错误
  ├─ 前端验证错误
  ├─ 后端验证错误
  └─ 网络错误
  ↓
错误处理
  ├─ 显示错误提示
  ├─ 回滚状态 (如果可能)
  └─ 记录错误日志
  ↓
用户反馈
  └─ 提供重试选项
```

