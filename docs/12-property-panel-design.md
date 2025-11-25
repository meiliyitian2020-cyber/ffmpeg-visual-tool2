# 属性面板设计文档

## 1. 属性面板组件设计

### 1.1 组件层级结构

```
PropertyPanel (主容器)
├── PropertyPanelHeader (头部：模块名称、类型)
└── PropertyPanelContent (内容区域)
    ├── ModulePropertiesEditor (属性编辑器)
    │   ├── PropertySection (通用属性)
    │   │   ├── PropertyField (不透明度)
    │   │   ├── PropertyField (位置 X)
    │   │   ├── PropertyField (位置 Y)
    │   │   ├── PropertyField (缩放 X)
    │   │   ├── PropertyField (缩放 Y)
    │   │   └── PropertyField (旋转)
    │   ├── PropertySection (时长)
    │   │   └── PropertyField (时间轴时长)
    │   └── PropertySection (淡入淡出) - 根据模块类型显示
    │       ├── PropertyField (淡入/音频淡入)
    │       └── PropertyField (淡出/音频淡出)
    └── AssetPoolPlaceholder (素材池占位)
        ├── AssetPoolHeader (头部：标题、添加按钮)
        └── AssetPoolList (素材列表)
```

---

### 1.2 组件 Props 与事件

#### PropertyPanel

**Props**: 无（从 store 获取状态）

**职责**:
- 监听选中模块变化
- 显示空状态或属性编辑器

**事件**: 无

---

#### ModulePropertiesEditor

**Props**:
```typescript
interface ModulePropertiesEditorProps {
  module: Module
}
```

**职责**:
- 根据模块类型显示不同的属性字段
- 处理属性变更事件
- 调用 store 更新方法

**事件**:
- `onPropertyChange`: (propertyPath: string, value: number | object) => void

---

#### PropertySection

**Props**:
```typescript
interface PropertySectionProps {
  title: string
  children: React.ReactNode
}
```

**职责**:
- 显示属性分组标题
- 包含属性字段

---

#### PropertyField

**Props**:
```typescript
interface PropertyFieldProps {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  unit?: string
  hint?: string
  onChange: (value: number) => void
}
```

**职责**:
- 显示数值输入框
- 实时更新值
- 失焦时验证和修正

**事件**:
- `onChange`: (value: number) => void
- `onBlur`: 验证和修正值

---

#### AssetPoolPlaceholder

**Props**:
```typescript
interface AssetPoolPlaceholderProps {
  module: Module
}
```

**职责**:
- 显示素材池占位 UI
- 管理本地状态（路径列表）
- 不执行真实文件操作

**事件**:
- `onAddPath`: () => void
- `onRemovePath`: (index: number) => void

---

## 2. 状态更新流程

### 2.1 编辑 → 校验 → 保存流程

```
用户输入
  ↓
PropertyField.onChange
  ↓
实时更新本地状态（localValue）
  ↓
调用 ModulePropertiesEditor.handlePropertyChange
  ↓
构建更新对象（处理嵌套属性）
  ↓
调用 store.updateModuleProperty
  ↓
store 内部处理：
  1. 保存到 undo stack
  2. 验证属性值（范围检查）
  3. 更新模块状态
  4. 触发 UI 重新渲染
  ↓
PropertyField.onBlur（失焦时）
  ↓
最终验证和修正值
  ↓
确保值在有效范围内
```

### 2.2 属性更新详细流程

```typescript
// 1. 用户输入
<input onChange={handleInputChange} />

// 2. 实时更新（防抖可选）
const handleInputChange = (e) => {
  const value = parseFloat(e.target.value)
  if (!isNaN(value)) {
    // 应用范围限制
    const clampedValue = clamp(value, min, max)
    onChange(clampedValue) // 立即更新
  }
}

// 3. 属性变更处理
const handlePropertyChange = (propertyPath, value) => {
  // 处理嵌套属性
  if (propertyPath.includes('.')) {
    const [parent, child] = propertyPath.split('.')
    updates[parent] = {
      ...properties[parent],
      [child]: value,
    }
  } else {
    updates[propertyPath] = value
  }
  
  // 调用 store 更新
  updateModuleProperty(moduleId, 'properties', {
    ...properties,
    ...updates,
  })
}

// 4. Store 更新
updateModuleProperty: (moduleId, propertyPath, value) => {
  // 保存到 undo stack
  pushToUndoStack({
    type: 'UPDATE_MODULE_PROPERTY',
    moduleId,
    propertyPath,
    previousValue: getNestedValue(module, propertyPath),
  })
  
  // 更新状态
  set((state) => ({
    modules: state.modules.map((m) => {
      if (m.id !== moduleId) return m
      // 更新嵌套属性
      return updateNestedProperty(m, propertyPath, value)
    }),
  }))
}
```

### 2.3 验证规则

**通用验证**:
- `opacity`: 0-1
- `position.x/y`: 无限制（但可设置合理范围）
- `scale.x/y`: 0.1-5
- `rotation`: -360 到 360
- `timelineDuration`: 0.1-3600 秒

**Fade 验证**:
- `fadeIn/fadeOut`: 0 到 `timelineDuration`
- `audioFadeIn/audioFadeOut`: 0 到 `timelineDuration`

**实时验证**:
- 输入时立即应用范围限制
- 失焦时修正无效值

---

## 3. UI Mock

### 3.1 ASCII Mock

```
┌─────────────────────────────────┐
│ 视频模块 1          [video]     │ ← Header
├─────────────────────────────────┤
│                                 │
│ ┌─ 通用属性 ─────────────────┐  │
│ │ 不透明度        [0.80]      │  │
│ │ 位置 X          [100]      │  │
│ │ 位置 Y          [200]      │  │
│ │ 缩放 X          [1.00]     │  │
│ │ 缩放 Y          [1.00]     │  │
│ │ 旋转            [0]°        │  │
│ └─────────────────────────────┘  │
│                                 │
│ ┌─ 时长 ─────────────────────┐  │
│ │ 时间轴时长      [5.0] 秒    │  │
│ │ ℹ️ 修改此值不会改变模块的   │  │
│ │    视觉宽度                 │  │
│ └─────────────────────────────┘  │
│                                 │
│ ┌─ 淡入淡出 ─────────────────┐  │
│ │ 淡入时长        [0.5] 秒    │  │
│ │ 淡出时长        [0.5] 秒    │  │
│ └─────────────────────────────┘  │
│                                 │
│ ┌─ 素材池 ────────────────────┐  │
│ │ 素材池        [+ 添加路径]  │  │
│ │                            │  │
│ │ 暂无素材                    │  │
│ │ 点击"添加路径"按钮添加素材  │  │
│ │ （占位功能）                │  │
│ └─────────────────────────────┘  │
│                                 │
└─────────────────────────────────┘
```

### 3.2 布局说明

**头部区域**:
- 模块名称（可编辑，双击重命名）
- 模块类型标签（badge）

**内容区域**（可滚动）:
- 属性分组（折叠/展开，当前为展开）
- 每个属性字段：标签 + 输入框 + 单位
- 提示信息（hint icon）

**素材池区域**:
- 标题 + 添加按钮
- 空状态提示
- 素材列表（路径 + 删除按钮）

---

## 4. Undo Stack 实现思路

### 4.1 数据结构

```typescript
interface UndoAction {
  type: 'UPDATE_MODULE' | 'UPDATE_MODULE_PROPERTY' | 'MOVE_MODULE' | ...
  moduleId: string
  previousState?: Module        // 完整模块状态（用于 UPDATE_MODULE）
  previousValue?: any            // 单个属性值（用于 UPDATE_MODULE_PROPERTY）
  propertyPath?: string          // 属性路径
  previousTime?: number         // 之前的时间位置
  previousTrackId?: string       // 之前的轨道ID
}
```

### 4.2 最小实现

```typescript
// Store 中的 undo stack
undoStack: UndoAction[]
redoStack: UndoAction[]
maxUndoStackSize: number = 50

// 保存操作
pushToUndoStack: (action: UndoAction) => {
  set((state) => {
    const newUndoStack = [...state.undoStack, action]
    // 限制栈大小
    if (newUndoStack.length > state.maxUndoStackSize) {
      newUndoStack.shift()
    }
    return {
      undoStack: newUndoStack,
      redoStack: [], // 新操作时清空 redo
    }
  })
}

// 撤销
undo: () => {
  const action = undoStack.pop()
  if (!action) return
  
  switch (action.type) {
    case 'UPDATE_MODULE_PROPERTY':
      // 恢复之前的属性值
      updateModuleProperty(action.moduleId, action.propertyPath!, action.previousValue)
      break
    // ... 其他类型
  }
  
  // 将操作移到 redo stack
  redoStack.push(action)
}

// 重做
redo: () => {
  const action = redoStack.pop()
  if (!action) return
  
  // 重新执行操作（需要保存当前状态）
  // ...
  
  undoStack.push(action)
}
```

### 4.3 使用场景

**何时保存到 undo stack**:
- 属性值变更（`updateModuleProperty`）
- 模块移动（`moveModule`）
- 模块删除（`removeModule`）

**何时不清空 redo stack**:
- 撤销操作时不清空
- 新操作时清空（表示新的操作分支）

---

## 5. 测试用例

### 测试用例 1: 修改不透明度

**步骤**:
1. 选中一个模块
2. 在属性面板中找到"不透明度"字段
3. 将值从 1.0 改为 0.5
4. 验证模块的 `properties.opacity` 已更新为 0.5

**断言**:
- `module.properties.opacity === 0.5`
- undo stack 包含一个 `UPDATE_MODULE_PROPERTY` 操作
- 属性面板显示值为 0.5

---

### 测试用例 2: 修改位置（X, Y）

**步骤**:
1. 选中一个模块
2. 修改"位置 X"为 100
3. 修改"位置 Y"为 200
4. 验证位置已更新

**断言**:
- `module.properties.position.x === 100`
- `module.properties.position.y === 200`
- undo stack 包含 2 个操作

---

### 测试用例 3: 修改缩放（X, Y）

**步骤**:
1. 选中一个模块
2. 修改"缩放 X"为 1.5
3. 修改"缩放 Y"为 0.8
4. 验证缩放已更新

**断言**:
- `module.properties.scale.x === 1.5`
- `module.properties.scale.y === 0.8`
- 值在有效范围内（0.1-5）

---

### 测试用例 4: 修改时间轴时长

**步骤**:
1. 选中一个模块
2. 修改"时间轴时长"为 10 秒
3. 验证时长已更新，但视觉宽度不变

**断言**:
- `module.properties.timelineDuration === 10`
- `module.visualLengthPx === 150`（不变）

---

### 测试用例 5: 修改淡入淡出（视频模块）

**步骤**:
1. 选中一个视频模块
2. 修改"淡入时长"为 1.0 秒
3. 修改"淡出时长"为 0.5 秒
4. 验证 fade 参数已更新

**断言**:
- `module.properties.fadeIn === 1.0`
- `module.properties.fadeOut === 0.5`
- 值不超过 `timelineDuration`

---

### 测试用例 6: 修改音频淡入淡出（音频模块）

**步骤**:
1. 选中一个音频模块
2. 修改"音频淡入"为 0.8 秒
3. 修改"音频淡出"为 1.2 秒
4. 验证音频 fade 参数已更新

**断言**:
- `module.properties.audioFadeIn === 0.8`
- `module.properties.audioFadeOut === 1.2`
- 属性面板显示"音频淡入淡出"分组（不是"淡入淡出"）

---

### 测试用例 7: 值范围验证

**步骤**:
1. 选中一个模块
2. 在"不透明度"字段输入 2.0（超出范围）
3. 失焦
4. 验证值被修正为 1.0

**断言**:
- 输入时值被限制为 1.0
- 失焦后值保持为 1.0
- `module.properties.opacity === 1.0`

---

### 测试用例 8: Undo 功能

**步骤**:
1. 选中一个模块
2. 修改不透明度为 0.5
3. 执行 undo
4. 验证不透明度恢复为之前的值

**断言**:
- `module.properties.opacity` 恢复为修改前的值
- undo stack 减少一个操作
- redo stack 增加一个操作

---

### 测试用例 9: 素材池占位功能

**步骤**:
1. 选中一个模块
2. 在素材池区域点击"添加路径"
3. 输入路径（如 "/path/to/video.mp4"）
4. 验证路径添加到列表
5. 点击删除按钮
6. 验证路径从列表移除

**断言**:
- 路径添加到本地状态（不写入 store）
- 删除后路径从列表移除
- 不执行真实文件操作

---

### 测试用例 10: 多选模块处理

**步骤**:
1. 选中多个模块（Ctrl+点击）
2. 验证属性面板显示第一个模块的属性
3. 修改属性
4. 验证只更新第一个模块

**断言**:
- 属性面板显示第一个模块的属性
- 修改只影响第一个模块
- 其他模块属性不变

---

## 6. 实现检查清单

### 组件实现
- [x] PropertyPanel 主组件
- [x] ModulePropertiesEditor 属性编辑器
- [x] PropertySection 属性分组
- [x] PropertyField 属性字段
- [x] AssetPoolPlaceholder 素材池占位

### 状态管理
- [x] 更新 Module 类型定义（添加 properties）
- [x] 实现 updateModuleProperty 方法
- [x] 实现 undo stack 基础结构
- [x] 实现 pushToUndoStack 方法
- [x] 实现 undo/redo 方法（基础）

### 交互功能
- [x] 点击模块显示属性面板
- [x] 实时更新属性值
- [x] 值范围验证
- [x] 根据模块类型显示不同属性

### 测试
- [x] 测试用例定义（10 条）
- [ ] 单元测试实现（待实现）

---

## 7. 注意事项

1. **视觉宽度不变**: `timelineDuration` 的变化不影响 `visualLengthPx`（固定 150px）
2. **实时更新**: 属性变更立即写入 store，无需"保存"按钮
3. **Undo Stack 限制**: 最多保存 50 个操作，超出时删除最旧的操作
4. **素材池占位**: 不执行真实文件操作，仅 UI 展示
5. **模块类型区分**: video/image 显示 fadeIn/fadeOut，audio 显示 audioFadeIn/audioFadeOut

