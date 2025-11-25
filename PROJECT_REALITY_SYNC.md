# 项目当前实际状态对齐文档 (Project Reality Sync Document)

**生成时间**: 2025-11-25
**基准**: 基于 `h:/ffmpeg-visual-tool` 目录下的真实代码扫描

---

## 【1】File Tree (实际文件结构)

```text
h:/ffmpeg-visual-tool
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── v1/
│   │   │   │   ├── assets.py
│   │   │   │   ├── combinations.py
│   │   │   │   ├── projects.py
│   │   │   │   ├── render.py
│   │   │   │   └── timeline.py
│   │   │   ├── __init__.py
│   │   │   └── config.py
│   │   ├── models/
│   │   │   ├── base.py
│   │   │   └── project.py
│   │   ├── __init__.py
│   │   └── main.py
│   ├── requirements.txt
│   └── requirements-dev.txt
├── docs/
│   └── (文档文件...)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── debug/
│   │   │   │   └── DebugConsole.tsx
│   │   │   ├── export/
│   │   │   │   └── ExportProgressDialog.tsx
│   │   │   ├── property-panel/
│   │   │   │   ├── AssetPoolEditor.tsx
│   │   │   │   ├── ModulePropertiesEditor.tsx
│   │   │   │   ├── PropertyField.tsx
│   │   │   │   └── PropertyPanel.tsx
│   │   │   └── timeline/
│   │   │       ├── ModuleItem.tsx
│   │   │       ├── TimelineControls.tsx
│   │   │       ├── TimelineHeader.tsx
│   │   │       ├── TimelineTrack.tsx
│   │   │       ├── TimelineTracksContainer.tsx
│   │   │       ├── TimelineWorkspace.tsx
│   │   │       ├── TrackContent.tsx
│   │   │       └── TrackHeader.tsx
│   │   ├── store/
│   │   │   ├── debugStore.ts
│   │   │   └── timelineStore.ts
│   │   ├── types/
│   │   │   └── timeline.ts
│   │   ├── utils/
│   │   │   ├── Combiner.ts
│   │   │   ├── ExportPlanner.ts
│   │   │   └── FFmpegBuilder.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── start-all.ps1
├── start-backend.ps1
└── start-frontend.ps1
```

---

## 【2】File Responsibilities (当前真实职责)

### Frontend (前端)
*   **`src/store/timelineStore.ts`**: **核心状态管理**。实现了完整的轨道/模块增删改查、撤销重做、拖拽排序逻辑。包含最近修复的 `moveModule` 顺序重排逻辑。
*   **`src/components/timeline/ModuleItem.tsx`**: **模块渲染核心**。实现了模块的视觉呈现、宽度计算（包含最近修复的对齐宽度+GAP计算）、位置计算（包含最近重写的递归位置计算）。
*   **`src/components/property-panel/ModulePropertiesEditor.tsx`**: **属性编辑器**。实现了模块属性的修改，包括条件渲染（隐藏无效属性）、音量控制（dB）、对齐设置（Target Track/Module）。
*   **`src/utils/ExportPlanner.ts`**: **导出计划生成器**。实现了基于时间轴状态生成渲染计划的逻辑，包含最近添加的对齐模块时长计算逻辑。
*   **`src/utils/FFmpegBuilder.ts`**: **FFmpeg 命令生成器**。实现了将渲染计划转换为 FFmpeg 命令字符串的逻辑，包含最近添加的音量滤镜 (`volume=XdB`) 和循环播放逻辑 (`-stream_loop`)。
*   **`src/components/debug/DebugConsole.tsx`**: **调试控制台**。目前是导出功能的实际入口（"Test Export"），调用 `ExportPlanner` 并打印结果。
*   **`src/types/timeline.ts`**: **类型定义**。定义了前端使用的所有数据模型，包括 `Module`（含 `volume`, `alignment`）和 `Track`。

### Backend (后端)
*   **`app/main.py`**: **应用入口**。启动 FastAPI 应用，挂载路由。
*   **`app/api/v1/render.py`**: **渲染 API (Stub)**。仅包含 `create_export_task` 和 `get_export_task` 的空壳接口，返回固定的 "queued" 状态，**无实际逻辑**。
*   **`app/api/v1/timeline.py`**: **时间轴 API (Stub)**。仅包含 `get_timeline` 和 `apply_timeline_actions` 的空壳接口，返回空列表，**无实际逻辑**。
*   **`app/models/project.py`**: **项目模型**。仅定义了 `Project` 表的基本字段（id, name），**缺少 Track 和 Module 的模型定义**。

---

## 【3】Mismatch Map (项目真实状态中的问题)

基于代码对比，发现以下严重错位：

1.  **逻辑断层：前端已跑通，后端未开始**
    *   **前端**：`ExportPlanner` 和 `FFmpegBuilder` 已经能生成非常详细且正确的 FFmpeg 命令（包含对齐、音量、循环播放等高级特性）。
    *   **后端**：`render.py` 完全是空的。前端生成的命令目前只能在 Debug Console 里看，无法传给后端执行。
    *   **后果**：用户点击导出只能看日志，无法生成视频文件。

2.  **数据模型严重脱节**
    *   **前端**：`types/timeline.ts` 定义了丰富的 `Module` 结构（包含 `properties`, `alignment`, `volume`, `assets` 等）。
    *   **后端**：`models/` 目录下甚至没有 `Track` 和 `Module` 的定义。数据库无法存储前端编辑的时间轴数据。
    *   **后果**：刷新页面后，前端状态虽然可以通过 `localStorage`（如果有实现）或内存保持，但无法持久化到数据库。

3.  **API 虚假交互**
    *   前端 `timelineStore.ts` 目前主要依赖本地状态操作。虽然有 API 定义，但后端 `timeline.py` 返回的是空数据。
    *   如果前端尝试调用后端保存或加载，数据会丢失或报错。

4.  **功能孤岛**
    *   **对齐功能**：前端 UI 和逻辑已闭环（设置对齐 -> 计算宽度 -> 计算位置 -> 生成命令）。后端完全不知道"对齐"这个概念。
    *   **音量功能**：前端已支持 dB 设置和命令生成。后端模型中没有 `volume` 字段。

---

## 【4】Grounded Development Plan (落地开发计划)

基于当前"前端超前，后端滞后"的状态，下一步必须全力补齐后端能力。

### Phase 1: 后端数据模型补齐 (Backend Data Models)
**目标**：让后端能够理解和存储前端的数据结构。
1.  **`backend/app/models/timeline.py` (新建)**
    *   定义 `Track` 模型：对应前端 `Track` 接口。
    *   定义 `Module` 模型：对应前端 `Module` 接口，必须包含 `properties` (JSON字段) 以存储 `volume`, `alignment` 等复杂结构。
2.  **`backend/app/api/v1/timeline.py` (实现)**
    *   实现 `GET /{project_id}`：从数据库读取并组装完整的 timeline JSON。
    *   实现 `POST /{project_id}/save`：接收前端的完整 timeline JSON 并保存/更新到数据库。

### Phase 2: 导出逻辑后端迁移 (Export Logic Migration)
**目标**：将前端的 FFmpeg 生成逻辑复刻到后端，实现真正的视频生成。
1.  **`backend/app/services/ffmpeg_builder.py` (新建)**
    *   **Python 复刻**前端的 `FFmpegBuilder.ts`。
    *   实现 `build_command(render_plan)`，支持 `volume` (dB), `alignment` (duration calculation), `loop` 等逻辑。
2.  **`backend/app/services/export_planner.py` (新建)**
    *   **Python 复刻**前端的 `ExportPlanner.ts`。
    *   实现 `generate_plan(timeline_data)`，包含对齐模块的时长计算逻辑。
3.  **`backend/app/api/v1/render.py` (实现)**
    *   接收导出请求 -> 调用 `ExportPlanner` -> 调用 `FFmpegBuilder` -> 执行 `subprocess.run(ffmpeg_cmd)`。

### Phase 3: 前后端联调 (Integration)
**目标**：打通 UI 到 视频生成的全链路。
1.  **前端 `timelineStore.ts`**
    *   添加 `saveProject()`：调用后端保存 API。
    *   添加 `loadProject()`：初始化时从后端加载数据。
2.  **前端 `DebugConsole.tsx`**
    *   将 "Test Export" 按钮改为 "Real Export"（或新增按钮）。
    *   调用后端 `create_export_task` API。
    *   轮询 `get_export_task` 显示真实进度。

### 立即执行建议
建议优先完成 **Phase 1**，确保数据能持久化，否则前端做的任何复杂编辑（如对齐设置）在刷新后都面临丢失风险（除非仅依赖本地存储）。
