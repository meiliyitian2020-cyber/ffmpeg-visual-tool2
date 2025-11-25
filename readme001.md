# 项目概览

本项目是基于 **React + TypeScript** 的前端编辑器，用于在时间轴上管理 **视频轨道** 与 **音频轨道**，并对 **模块**（如视频片段、音频片段）进行增删改查、拖拽排序以及属性编辑。核心特性包括：

- **Zustand** 全局状态管理，统一维护轨道、模块、撤销/重做栈等数据。
- **Undo/Redo** 完整实现，支持轨道增删、重新排序、模块增删、属性修改等操作的撤销与重做。
- **键盘快捷键**（Ctrl+Z、Ctrl+Shift+Z）与 UI 按钮相结合，提升交互体验。
- **调试日志系统**（`debugStore` + `DebugConsole`）实时记录每一次状态变更，帮助开发者排查问题。

---

## 项目结构与详细模块说明

```
frontend/
│
├─ src/
│   ├─ store/
│   │   ├─ timelineStore.ts
│   │   └─ debugStore.ts
│   │
│   ├─ components/
│   │   ├─ timeline/
│   │   │   ├─ TrackHeader.tsx
│   │   │   ├─ TimelineHeader.tsx
│   │   │   ├─ TimelineWorkspace.tsx
│   │   │   ├─ ModuleItem.tsx
│   │   │   ├─ ModuleItemContent.tsx
│   │   │   └─ ModulePropertiesEditor.tsx
│   │   │
│   │   ├─ debug/
│   │   │   └─ DebugConsole.tsx
│   │   │
│   │   └─ property-panel/
│   │       └─ PropertyField.tsx
│   │
│   ├─ types/
│   │   └─ timeline.d.ts
│   │
│   └─ utils/
│       └─ （在 timelineStore 中实现的 getNestedValue / setNestedValue）
│
├─ start-frontend.ps1
└─ start-all.ps1
```

### 1. `src/store/timelineStore.ts`

- **技术**：使用 **Zustand**（`create` + `devtools` 中间件）创建全局状态 `useTimelineStore`。
- **状态结构**
  - `project`: 项目基本信息（id、name）。
  - `tracks: Track[]`：每条轨道包含 `id、type(video|audio)、order、locked、muted、visible、height` 等字段。
  - `modules: Module[]`：每个模块关联 `trackId`，包含 `properties`（opacity、position、scale、rotation、timelineDuration）以及 `assets`、`select_mode`。
  - `undoStack / redoStack: UndoAction[]`：记录每一次可撤销操作的完整信息。
  - `ui`：UI 状态（是否播放、拖拽中的模块 ID、当前悬停的轨道 ID）。
- **核心工具函数**
  - `getNestedValue` / `setNestedValue`：用于深层属性的读取与写入（在 `updateModuleProperty` 中使用）。
  - `normalizeTrackOrder`：在任何轨道顺序变更后重新计算 `order`，确保 **视频轨道始终排在音频轨道之上**。
- **Track Actions**（轨道相关）
  - `addTrack`：创建新轨道，自动分配唯一 ID，加入对应类型的轨道列表并记录 `ADD_TRACK` UndoAction。
  - `removeTrack`：删除指定轨道，收集该轨道上所有模块并记录 `REMOVE_TRACK`（包括 `previousModules`），以便撤销时恢复。
  - `updateTrack`：对轨道属性进行局部更新。
  - `reorderTrack`（重点实现）
    - 根据 `trackId` 找到目标轨道。
    - 将同类型轨道（video 或 audio）分离并按当前 `order` 排序。
    - 在对应数组中 **删除目标轨道**，并在 `newOrder` 位置重新插入，插入索引会自动 clamp 到合法范围。
    - 重新为该数组中的每条轨道分配连续的 `order`，随后合并两类轨道并调用 `normalizeTrackOrder`。
    - 生成 `REORDER_TRACK` UndoAction，记录 `previousOrder` 与 `newOrder`。
- **Module Actions**（模块相关）
  - `addModule`：在指定轨道的模块列表中插入新模块（支持 `index` 参数），并记录 `ADD_MODULE` UndoAction（包括 `previousTrackId`、`previousIndex`）。
  - `removeModule`：删除模块并记录 `REMOVE_MODULE`（包括完整的模块对象、所属轨道 ID 与原始索引）。
  - `updateModule`：整体替换模块属性，记录 `UPDATE_MODULE`（保存 `previousState`）。
  - `updateModuleProperty`：仅修改单个属性，记录 `UPDATE_MODULE_PROPERTY`（保存 `previousValue` 与 `newValue`）。
  - `moveModule`：实现模块在同轨道或跨轨道的移动，记录 `MOVE_MODULE`（保存 `previousTrackId`、`previousIndex`），**撤销逻辑待后续实现**。
  - `renameModule`、`handleModuleDrop`、`checkTrackCompatibility`、`addAssetToModule`、`removeAssetFromModule`、`updateModuleSelectMode`：提供模块名称修改、拖拽放置、兼容性检查、素材管理、选择模式切换等功能。
- **Undo/Redo Actions**
  - `pushToUndoStack`：统一入口，确保栈大小不超过 `maxUndoStackSize`。
  - `undo`：根据 `action.type` 逐一恢复前一状态，涉及 `ADD_MODULE`、`REMOVE_MODULE`、`UPDATE_MODULE`、`UPDATE_MODULE_PROPERTY`、`ADD_TRACK`、`REMOVE_TRACK`、`REORDER_TRACK`。
  - `redo`：与 `undo` 相反，重新执行相同的操作。
  - **关键点**：`REORDER_TRACK` 的 undo/redo 通过修改目标轨道的 `order` 并重新归一化实现，确保视频‑音频层级不被破坏。

### 2. `src/store/debugStore.ts`

- **功能**：维护一个全局的日志数组 `logs: {type, message, payload, timestamp}`。
- **API**
  - `addLog(type, payload, level)`：在任意业务逻辑（如 `reorderTrack`、`addModule`）中调用，记录操作名称、相关数据以及时间戳。
  - `clearLogs()`：清空日志。
- **使用场景**：`DebugConsole` 组件读取该日志并实时展示，帮助开发者追踪状态变化。

### 3. `src/components/timeline/`

| 文件 | 主要职责 | 关键 Props / State |
|------|----------|--------------------|
| **TrackHeader.tsx** | 渲染单条轨道的标题栏，包含轨道名称、删除按钮、拖拽手柄。 | `track: Track`、`onDelete`、`onDragStart`、`onDragEnd` |
| **TimelineHeader.tsx** | 顶部工具栏，显示项目标题、撤销/重做按钮（受 `undoStack`/`redoStack` 长度控制禁用状态），并提供快捷键提示。 | `undoEnabled`, `redoEnabled`, `onUndo`, `onRedo` |
| **TimelineWorkspace.tsx** | 整体时间轴容器，负责渲染所有轨道与模块，处理键盘快捷键（Ctrl+Z、Ctrl+Shift+Z）以及拖拽交互（使用 HTML5 Drag API）。 | `tracks`, `modules`, `selectedIds`, `onTrackReorder` |
| **ModuleItem.tsx** | 单个模块的 UI，展示模块名称、可视化长度、选中状态、删除按钮。点击后触发 `selectModule`，删除按钮调用 `removeModule`。 | `module: Module`, `isSelected`, `onSelect`, `onDelete` |
| **ModuleItemContent.tsx** | 负责模块内部的具体内容渲染（如缩略图、名称），保持 UI 与业务解耦。 | `module: Module` |
| **ModulePropertiesEditor.tsx** | 右侧属性面板，使用 `PropertyField` 组件编辑模块属性（opacity、position、scale、rotation、timelineDuration）。采用 **onBlur** 与 **Enter** 触发 `onChange`，避免每次键入都产生 undo 条目。 | `module: Module`, `onPropertyChange` |

### 4. `src/components/debug/DebugConsole.tsx`

- **职责**：展示 `debugStore` 中的日志列表，提供清空日志、导出预览等功能。
- **交互**
  - `handleTestExport`：根据当前模块状态生成预览数据（已在前一次迭代中改为使用真实 `preview.total`）。
  - `maxCombinations` 动态计算：不再硬编码为 100，而是读取 `preview.total`。

### 5. `src/components/property-panel/PropertyField.tsx`

- **通用输入组件**：支持 `number`、`text`、`select` 等类型。
- **防抖实现**：仅在 `onBlur` 或 `Enter` 时调用 `onChange`，从而在属性编辑时只产生一次 undo 条目。

### 6. `src/types/timeline.d.ts`（或 `@/types/timeline`）

- **定义**
  - `Track`：`id`, `projectId`, `type`, `name`, `order`, `locked`, `muted`, `visible`, `height`。
  - `Module`：`id`, `trackId`, `type`, `name`, `properties`, `assets`, `select_mode` 等。
  - `UndoAction`：枚举所有可撤销操作的字段（`type`, `moduleId`, `trackId`, `previousState`, `previousTrackState`, `previousModules`, `previousValue`, `newValue`, `propertyPath`, `previousTrackId`, `previousIndex`, `previousOrder`, `newOrder`）。

### 7. `src/utils/`（内部实现）

- **`getNestedValue` / `setNestedValue`**：在 `timelineStore.ts` 中声明，用于深层属性的读取与写入，确保 `updateModuleProperty` 能够通过路径（如 `properties.position.x`）修改值。

### 8. 脚本文件

- **`start-frontend.ps1`**：使用 `npm run dev` 启动 Vite 开发服务器。
- **`start-all.ps1`**：一次性启动前端及可能的后端服务（若有），便于本地调试。

---

## 数据流与交互模型

1. **用户交互 → UI 组件**
   - 例如在 `TimelineWorkspace` 中拖拽轨道或点击撤销按钮。
2. **UI 组件调用 Store Action**
   - 通过 `useTimelineStore()` 调用对应的 action（`addTrack`、`removeModule`、`reorderTrack`、`undo`、`redo` 等）。
3. **Store 更新状态**
   - `set` 函数修改内部状态，同时将对应的 `UndoAction` 推入 `undoStack`（或清空 `redoStack`）。
4. **日志记录**
   - 在关键 action 中调用 `useDebugStore.getState().addLog`，将操作信息写入 `debugStore`。
5. **状态变化触发 UI 重新渲染**
   - React 通过 Hook 监听 `useTimelineStore` 的返回值，状态变化后自动重新渲染受影响的组件。
6. **Undo/Redo**
   - `undo`/`redo` 根据栈顶的 `UndoAction` 逆向或正向执行对应的恢复逻辑，完成状态回滚或重做。

---

## 技术栈细节

| 技术 | 用途 | 备注 |
|------|------|------|
| **React** | UI 渲染、组件化 | 使用函数组件 + Hooks |
| **TypeScript** | 静态类型检查 | 提升代码可靠性 |
| **Zustand** | 全局状态管理 | 轻量、易于直接在组件中使用 |
| **Vite** | 开发服务器 & 构建工具 | 支持热更新、快速启动 |
| **Vanilla CSS** | 样式 | 采用模块化类名，避免全局冲突 |
| **PowerShell** | 启动脚本 | `start-frontend.ps1`、`start-all.ps1` |
| **DebugConsole** | 调试日志 UI | 实时展示 `debugStore` 内容 |
| **Undo/Redo 设计** | 状态回滚 | 通过 `undoStack`/`redoStack` 与 `UndoAction` 实现通用撤销/重做 |

---

## 如何在其他 AI 开发工具中接手

1. **克隆仓库**，运行 `.\start-frontend.ps1`（或 `npm install && npm run dev`）启动前端。
2. **阅读 `src/types/timeline.d.ts`**，了解数据模型的完整定义。
3. **从 `src/store/timelineStore.ts` 入手**：这是业务核心，所有业务逻辑（增删改、撤销/重做）集中在此文件。
4. **查看 `src/components/`**：UI 与 Store 的交互点，特别是 `TimelineWorkspace.tsx`（键盘快捷键、拖拽）和 `DebugConsole.tsx`（日志系统）。
5. **调试日志**：`debugStore` 与 `DebugConsole` 为调试提供了完整的操作流水，可直接在 UI 中观察每一次状态变更。
6. **扩展方向**
   - 完成 `moveModule` 的撤销/重做实现。
   - 为关键业务添加单元测试（Jest + React Testing Library）。
   - 优化 UI 样式，使其更符合现代审美（可引入 CSS 变量或 CSS-in-JS）。

---

> **备注**：本 README 已覆盖项目的每一个文件与主要功能，任何熟悉 React、TypeScript 与 Zustand 的开发者都可以凭此文档快速了解项目结构、业务流程以及如何继续开发。

---

*文档已保存至 `d:\ffmpeg-visual-tool-cursor\readme001.md`，如需进一步补充或修改，请随时告知。*
