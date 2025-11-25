# 时间线基础框架实现计划

## 1. 前端组件树

### 1.1 组件层级结构

```
App
├── MainLayout
│   ├── Sidebar (左侧边栏)
│   │   └── ModuleLibrary (模块库 - 占位)
│   │       └── ModuleLibraryItem (模块库项 - 可拖拽)
│   ├── TimelineWorkspace (主工作区)
│   │   ├── TimelineHeader (时间线头部)
│   │   │   ├── TimelineRuler (时间标尺)
│   │   │   └── TimelineControls (时间线控制栏)
│   │   └── TimelineViewport (时间线视口)
│   │       ├── TimelineTracksContainer (轨道容器)
│   │       │   ├── TimelineTrack (轨道组件)
│   │       │   │   ├── TrackHeader (轨道头部 - 名称、锁定等)
│   │       │   │   └── TrackContent (轨道内容区域)
│   │       │   │       └── ModuleItem (模块项)
│   │       │   │           └── ModuleItemContent (模块内容 - 名称显示)
│   │       │   └── TimelineTrack (更多轨道...)
│   │       └── TimelinePlayhead (播放头)
│   └── PropertyPanel (右侧属性面板 - 占位)
│       └── PropertyPanelPlaceholder
```

---

### 1.2 组件职责与 Props

#### App
**职责**: 应用根组件，初始化 store 和路由

**Props**: 无

**状态**: 无

---

#### MainLayout
**职责**: 主布局容器，管理侧边栏、工作区、属性面板的布局

**Props**:
```typescript
interface MainLayoutProps {
  // 无外部 props，内部使用 store
}
```

**状态**: 无（使用全局 store）

---

#### Sidebar
**职责**: 左侧边栏容器

**Props**:
```typescript
interface SidebarProps {
  width?: number; // 默认 200px
}
```

---

#### ModuleLibrary
**职责**: 模块库，显示可用的模块类型（占位）

**Props**:
```typescript
interface ModuleLibraryProps {
  // 无外部 props
}
```

**状态**: 
- 从 store 获取模块类型列表（占位数据）

**事件**:
- 模块拖拽开始

---

#### ModuleLibraryItem
**职责**: 模块库中的单个模块项，可拖拽

**Props**:
```typescript
interface ModuleLibraryItemProps {
  moduleType: 'video' | 'image' | 'audio' | 'text';
  name: string;
  icon?: ReactNode;
}
```

**状态**: 
- 拖拽状态（isDragging）

**事件**:
- `onDragStart`: (moduleType: string) => void
- `onDragEnd`: () => void

---

#### TimelineWorkspace
**职责**: 时间线工作区容器

**Props**:
```typescript
interface TimelineWorkspaceProps {
  // 无外部 props
}
```

**状态**: 
- 从 store 获取时间线状态
- 视口状态（viewport）

---

#### TimelineHeader
**职责**: 时间线头部，包含标尺和控制栏

**Props**:
```typescript
interface TimelineHeaderProps {
  startTime: number;
  endTime: number;
  zoom: number;
  currentTime: number;
  onTimeClick?: (time: number) => void;
  onZoomChange?: (zoom: number) => void;
}
```

---

#### TimelineRuler
**职责**: 时间标尺，显示时间刻度

**Props**:
```typescript
interface TimelineRulerProps {
  startTime: number;
  endTime: number;
  zoom: number; // px/s
  currentTime: number;
  snapPoints?: number[]; // 吸附点
  onTimeClick?: (time: number) => void;
}
```

**状态**: 
- 鼠标悬停时间（hoverTime）

**事件**:
- `onTimeClick`: (time: number) => void

---

#### TimelineControls
**职责**: 时间线控制栏（播放、暂停、缩放等）

**Props**:
```typescript
interface TimelineControlsProps {
  currentTime: number;
  isPlaying: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onSeek?: (time: number) => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onAddTrack?: (type: 'video' | 'audio') => void;
}
```

---

#### TimelineViewport
**职责**: 时间线视口，管理滚动和视口状态

**Props**:
```typescript
interface TimelineViewportProps {
  // 无外部 props
}
```

**状态**: 
- 滚动位置（scrollX, scrollY）
- 视口尺寸（width, height）

**事件**:
- `onScroll`: (scrollX: number, scrollY: number) => void
- `onViewportChange`: (viewport: Viewport) => void

---

#### TimelineTracksContainer
**职责**: 轨道容器，管理所有轨道的渲染

**Props**:
```typescript
interface TimelineTracksContainerProps {
  tracks: Track[];
  modules: Module[];
  viewport: Viewport;
  selectedModuleIds: string[];
  onModuleClick?: (moduleId: string) => void;
  onModuleDrop?: (module: Module, trackId: string, time: number) => void;
}
```

---

#### TimelineTrack
**职责**: 单个轨道组件

**Props**:
```typescript
interface TimelineTrackProps {
  track: Track;
  modules: Module[]; // 该轨道的模块
  viewport: Viewport;
  selectedModuleIds: string[];
  isDropTarget?: boolean;
  onModuleClick?: (moduleId: string) => void;
  onModuleDragStart?: (moduleId: string) => void;
  onModuleDrag?: (moduleId: string, newTime: number, newTrackId?: string) => void;
  onModuleDragEnd?: (moduleId: string, newTime: number, newTrackId?: string) => void;
  onModuleDrop?: (module: Module, time: number) => void;
  onTrackDelete?: (trackId: string) => void;
}
```

**状态**: 
- 拖拽状态（draggingModuleId）

---

#### TrackHeader
**职责**: 轨道头部，显示轨道信息和控制

**Props**:
```typescript
interface TrackHeaderProps {
  track: Track;
  onDelete?: (trackId: string) => void;
  onToggleLock?: (trackId: string) => void;
  onToggleMute?: (trackId: string) => void;
}
```

---

#### TrackContent
**职责**: 轨道内容区域，可放置模块

**Props**:
```typescript
interface TrackContentProps {
  track: Track;
  modules: Module[];
  viewport: Viewport;
  selectedModuleIds: string[];
  isDropTarget?: boolean;
  onModuleClick?: (moduleId: string) => void;
  onModuleDragStart?: (moduleId: string) => void;
  onModuleDrag?: (moduleId: string, newTime: number) => void;
  onModuleDragEnd?: (moduleId: string, newTime: number) => void;
  onModuleDrop?: (module: Module, time: number) => void;
}
```

---

#### ModuleItem
**职责**: 时间线上的模块项

**Props**:
```typescript
interface ModuleItemProps {
  module: Module;
  isSelected: boolean;
  isDragging: boolean;
  viewport: Viewport;
  visualLengthPx: number; // 固定 150px
  onSelect?: (moduleId: string) => void;
  onDragStart?: (moduleId: string) => void;
  onDrag?: (moduleId: string, newTime: number) => void;
  onDragEnd?: (moduleId: string, newTime: number) => void;
  onDelete?: (moduleId: string) => void;
  onRename?: (moduleId: string, newName: string) => void;
}
```

**状态**: 
- 拖拽偏移（dragOffset）

---

#### ModuleItemContent
**职责**: 模块内容显示（名称等）

**Props**:
```typescript
interface ModuleItemContentProps {
  module: Module;
  isSelected: boolean;
}
```

---

#### TimelinePlayhead
**职责**: 播放头指示器

**Props**:
```typescript
interface TimelinePlayheadProps {
  currentTime: number;
  viewport: Viewport;
  onSeek?: (time: number) => void;
}
```

---

#### PropertyPanel
**职责**: 右侧属性面板（占位）

**Props**:
```typescript
interface PropertyPanelProps {
  selectedModule?: Module;
  width?: number; // 默认 300px
}
```

---

#### PropertyPanelPlaceholder
**职责**: 属性面板占位内容

**Props**:
```typescript
interface PropertyPanelPlaceholderProps {
  message?: string; // 默认 "参数面板（占位）"
}
```

---

## 2. UI 状态管理 Schema

### 2.1 Store 结构（Zustand）

```typescript
interface TimelineStore {
  // ========== State ==========
  
  // 项目基础信息
  project: {
    id: string;
    name: string;
  };
  
  // 轨道列表
  tracks: Track[];
  
  // 模块列表
  modules: Module[];
  
  // 当前时间
  currentTime: number;
  
  // 视口状态
  viewport: {
    startTime: number; // 视口起始时间（秒）
    endTime: number; // 视口结束时间（秒）
    zoom: number; // 缩放比例（px/s）
    scrollX: number; // 水平滚动（px）
    scrollY: number; // 垂直滚动（px）
  };
  
  // 选择状态
  selection: {
    moduleIds: string[];
    trackIds: string[];
  };
  
  // 吸附配置
  snap: {
    enabled: boolean;
    interval: number; // 吸附间隔（秒）
    threshold: number; // 吸附阈值（秒）
    snapToModules: boolean; // 是否吸附到其他模块
    snapToPlayhead: boolean; // 是否吸附到播放头
  };
  
  // UI 状态
  ui: {
    isPlaying: boolean;
    draggingModuleId?: string; // 正在拖拽的模块ID
    hoveredTrackId?: string; // 悬停的轨道ID
  };
  
  // ========== Actions ==========
  
  // 轨道操作
  addTrack: (track: Omit<Track, 'id'>) => void;
  removeTrack: (trackId: string) => void;
  updateTrack: (trackId: string, updates: Partial<Track>) => void;
  reorderTrack: (trackId: string, newOrder: number) => void;
  
  // 模块操作
  addModule: (module: Omit<Module, 'id'>) => void;
  removeModule: (moduleId: string) => void;
  updateModule: (moduleId: string, updates: Partial<Module>) => void;
  moveModule: (moduleId: string, newTime: number, newTrackId?: string) => void;
  renameModule: (moduleId: string, newName: string) => void;
  
  // 选择操作
  selectModule: (moduleId: string, multiSelect?: boolean) => void;
  selectTrack: (trackId: string, multiSelect?: boolean) => void;
  clearSelection: () => void;
  
  // 时间操作
  setCurrentTime: (time: number) => void;
  seek: (time: number) => void;
  
  // 视口操作
  setViewport: (viewport: Partial<Viewport>) => void;
  setZoom: (zoom: number) => void;
  scrollToTime: (time: number) => void;
  
  // 吸附操作
  calculateSnap: (time: number, excludeModuleId?: string) => number;
  setSnapEnabled: (enabled: boolean) => void;
  
  // UI 操作
  setPlaying: (isPlaying: boolean) => void;
  setDraggingModule: (moduleId?: string) => void;
  setHoveredTrack: (trackId?: string) => void;
}
```

---

### 2.2 数据模型

```typescript
// 轨道模型
interface Track {
  id: string;
  projectId: string;
  type: 'video' | 'audio';
  name: string;
  order: number; // 显示顺序（从下往上，0开始）
  locked: boolean;
  muted: boolean;
  visible: boolean;
  height: number; // 轨道高度（px）
  color?: string; // 轨道颜色标识
}

// 模块模型（最小化）
interface Module {
  id: string;
  trackId: string;
  name: string;
  type: 'video' | 'image' | 'audio' | 'text';
  timelinePosition: number; // 时间轴位置（秒）
  visualLengthPx: number; // 视觉长度（固定 150px）
  // 注意：不包含 duration、assetPool 等，这些是占位模块
}

// 视口模型
interface Viewport {
  startTime: number; // 视口起始时间（秒）
  endTime: number; // 视口结束时间（秒）
  zoom: number; // 缩放比例（px/s）
  scrollX: number; // 水平滚动（px）
  scrollY: number; // 垂直滚动（px）
}
```

---

### 2.3 计算属性（Selectors）

```typescript
// 从 store 中派生的计算属性

// 获取轨道的模块
const getModulesByTrack = (trackId: string) => (state: TimelineStore) => 
  state.modules.filter(m => m.trackId === trackId);

// 获取选中的模块
const getSelectedModules = (state: TimelineStore) =>
  state.modules.filter(m => state.selection.moduleIds.includes(m.id));

// 获取吸附点列表
const getSnapPoints = (excludeModuleId?: string) => (state: TimelineStore) => {
  const points: number[] = [];
  
  // 时间刻度点
  if (state.snap.interval > 0) {
    const start = Math.floor(state.viewport.startTime / state.snap.interval);
    const end = Math.ceil(state.viewport.endTime / state.snap.interval);
    for (let i = start; i <= end; i++) {
      points.push(i * state.snap.interval);
    }
  }
  
  // 播放头位置
  if (state.snap.snapToPlayhead) {
    points.push(state.currentTime);
  }
  
  // 其他模块边缘
  if (state.snap.snapToModules) {
    state.modules
      .filter(m => m.id !== excludeModuleId)
      .forEach(m => {
        points.push(m.timelinePosition);
        // 注意：由于是占位模块，没有 duration，所以只有开始位置
      });
  }
  
  return points.sort((a, b) => a - b);
};

// 时间转像素
const timeToPixel = (time: number) => (state: TimelineStore) =>
  (time - state.viewport.startTime) * state.viewport.zoom + state.viewport.scrollX;

// 像素转时间
const pixelToTime = (pixel: number) => (state: TimelineStore) =>
  (pixel - state.viewport.scrollX) / state.viewport.zoom + state.viewport.startTime;
```

---

## 3. 组件骨架代码

### 3.1 Store 实现骨架

```typescript
// store/timelineStore.ts

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface TimelineStore {
  // State (见上方 schema)
  project: Project;
  tracks: Track[];
  modules: Module[];
  currentTime: number;
  viewport: Viewport;
  selection: Selection;
  snap: SnapConfig;
  ui: UIState;
  
  // Actions (见上方 schema)
  addTrack: (track: Omit<Track, 'id'>) => void;
  removeTrack: (trackId: string) => void;
  // ... 其他 actions
}

export const useTimelineStore = create<TimelineStore>()(
  devtools(
    (set, get) => ({
      // ========== Initial State ==========
      project: {
        id: 'project-1',
        name: 'Untitled Project',
      },
      tracks: [],
      modules: [],
      currentTime: 0,
      viewport: {
        startTime: 0,
        endTime: 60,
        zoom: 10, // 10px/s
        scrollX: 0,
        scrollY: 0,
      },
      selection: {
        moduleIds: [],
        trackIds: [],
      },
      snap: {
        enabled: true,
        interval: 1,
        threshold: 0.1,
        snapToModules: true,
        snapToPlayhead: true,
      },
      ui: {
        isPlaying: false,
      },
      
      // ========== Track Actions ==========
      addTrack: (track) => {
        // TODO: 实现添加轨道逻辑
        // 1. 生成 track.id
        // 2. 设置 track.order（自动计算）
        // 3. 添加到 tracks 数组
      },
      
      removeTrack: (trackId) => {
        // TODO: 实现删除轨道逻辑
        // 1. 删除轨道
        // 2. 删除该轨道上的所有模块
        // 3. 重新计算其他轨道的 order
      },
      
      updateTrack: (trackId, updates) => {
        // TODO: 实现更新轨道逻辑
      },
      
      reorderTrack: (trackId, newOrder) => {
        // TODO: 实现重排序轨道逻辑
      },
      
      // ========== Module Actions ==========
      addModule: (module) => {
        // TODO: 实现添加模块逻辑
        // 1. 生成 module.id
        // 2. 设置 module.timelinePosition（从拖拽位置计算）
        // 3. 设置 module.visualLengthPx = 150
        // 4. 添加到 modules 数组
      },
      
      removeModule: (moduleId) => {
        // TODO: 实现删除模块逻辑
      },
      
      updateModule: (moduleId, updates) => {
        // TODO: 实现更新模块逻辑
      },
      
      moveModule: (moduleId, newTime, newTrackId) => {
        // TODO: 实现移动模块逻辑
        // 1. 计算吸附位置（如果启用）
        // 2. 更新 module.timelinePosition
        // 3. 如果 newTrackId 存在，更新 module.trackId
        // 4. 验证新位置（不超出边界）
      },
      
      renameModule: (moduleId, newName) => {
        // TODO: 实现重命名模块逻辑
      },
      
      // ========== Selection Actions ==========
      selectModule: (moduleId, multiSelect = false) => {
        // TODO: 实现选择模块逻辑
      },
      
      selectTrack: (trackId, multiSelect = false) => {
        // TODO: 实现选择轨道逻辑
      },
      
      clearSelection: () => {
        // TODO: 实现清除选择逻辑
      },
      
      // ========== Time Actions ==========
      setCurrentTime: (time) => {
        // TODO: 实现设置当前时间逻辑
      },
      
      seek: (time) => {
        // TODO: 实现跳转逻辑
        // 1. 设置 currentTime
        // 2. 可选：滚动视口到该时间
      },
      
      // ========== Viewport Actions ==========
      setViewport: (updates) => {
        // TODO: 实现设置视口逻辑
      },
      
      setZoom: (zoom) => {
        // TODO: 实现设置缩放逻辑
      },
      
      scrollToTime: (time) => {
        // TODO: 实现滚动到时间逻辑
      },
      
      // ========== Snap Actions ==========
      calculateSnap: (time, excludeModuleId) => {
        // TODO: 实现计算吸附位置逻辑
        // 1. 获取所有吸附点
        // 2. 找到最近的吸附点
        // 3. 如果距离 < threshold，返回吸附点，否则返回原时间
      },
      
      setSnapEnabled: (enabled) => {
        // TODO: 实现设置吸附启用逻辑
      },
      
      // ========== UI Actions ==========
      setPlaying: (isPlaying) => {
        // TODO: 实现设置播放状态逻辑
      },
      
      setDraggingModule: (moduleId) => {
        // TODO: 实现设置拖拽模块逻辑
      },
      
      setHoveredTrack: (trackId) => {
        // TODO: 实现设置悬停轨道逻辑
      },
    }),
    { name: 'TimelineStore' }
  )
);
```

---

### 3.2 主要组件骨架

```typescript
// components/timeline/TimelineWorkspace.tsx

import React from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { TimelineHeader } from './TimelineHeader';
import { TimelineViewport } from './TimelineViewport';

export const TimelineWorkspace: React.FC = () => {
  const viewport = useTimelineStore((state) => state.viewport);
  const currentTime = useTimelineStore((state) => state.currentTime);
  
  return (
    <div className="timeline-workspace">
      <TimelineHeader
        startTime={viewport.startTime}
        endTime={viewport.endTime}
        zoom={viewport.zoom}
        currentTime={currentTime}
      />
      <TimelineViewport />
    </div>
  );
};
```

---

```typescript
// components/timeline/TimelineTrack.tsx

import React from 'react';
import { Track, Module } from '@/types/timeline';
import { TrackHeader } from './TrackHeader';
import { TrackContent } from './TrackContent';

interface TimelineTrackProps {
  track: Track;
  modules: Module[];
  viewport: Viewport;
  selectedModuleIds: string[];
  onModuleClick?: (moduleId: string) => void;
  onModuleDragStart?: (moduleId: string) => void;
  onModuleDrag?: (moduleId: string, newTime: number) => void;
  onModuleDragEnd?: (moduleId: string, newTime: number) => void;
  onModuleDrop?: (module: Module, time: number) => void;
  onTrackDelete?: (trackId: string) => void;
}

export const TimelineTrack: React.FC<TimelineTrackProps> = ({
  track,
  modules,
  viewport,
  selectedModuleIds,
  onModuleClick,
  onModuleDragStart,
  onModuleDrag,
  onModuleDragEnd,
  onModuleDrop,
  onTrackDelete,
}) => {
  return (
    <div className="timeline-track" data-track-id={track.id}>
      <TrackHeader
        track={track}
        onDelete={onTrackDelete}
      />
      <TrackContent
        track={track}
        modules={modules}
        viewport={viewport}
        selectedModuleIds={selectedModuleIds}
        onModuleClick={onModuleClick}
        onModuleDragStart={onModuleDragStart}
        onModuleDrag={onModuleDrag}
        onModuleDragEnd={onModuleDragEnd}
        onModuleDrop={onModuleDrop}
      />
    </div>
  );
};
```

---

```typescript
// components/timeline/ModuleItem.tsx

import React, { useState } from 'react';
import { Module } from '@/types/timeline';
import { useTimelineStore } from '@/store/timelineStore';

interface ModuleItemProps {
  module: Module;
  isSelected: boolean;
  viewport: Viewport;
  visualLengthPx: number;
  onSelect?: (moduleId: string) => void;
  onDragStart?: (moduleId: string) => void;
  onDrag?: (moduleId: string, newTime: number) => void;
  onDragEnd?: (moduleId: string, newTime: number) => void;
  onDelete?: (moduleId: string) => void;
  onRename?: (moduleId: string, newName: string) => void;
}

export const ModuleItem: React.FC<ModuleItemProps> = ({
  module,
  isSelected,
  viewport,
  visualLengthPx,
  onSelect,
  onDragStart,
  onDrag,
  onDragEnd,
  onDelete,
  onRename,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  
  const calculatePosition = () => {
    // TODO: 计算模块在时间线上的像素位置
    // timeToPixel(module.timelinePosition)
  };
  
  const handleMouseDown = (e: React.MouseEvent) => {
    // TODO: 处理鼠标按下，开始拖拽
  };
  
  const handleMouseMove = (e: React.MouseEvent) => {
    // TODO: 处理鼠标移动，更新位置
  };
  
  const handleMouseUp = (e: React.MouseEvent) => {
    // TODO: 处理鼠标释放，结束拖拽
  };
  
  const handleDoubleClick = () => {
    // TODO: 处理双击，进入重命名模式
  };
  
  const handleContextMenu = (e: React.MouseEvent) => {
    // TODO: 处理右键菜单（删除等）
  };
  
  return (
    <div
      className={`module-item ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
      style={{
        position: 'absolute',
        left: calculatePosition(),
        width: visualLengthPx,
        height: '100%',
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
    >
      <ModuleItemContent
        module={module}
        isSelected={isSelected}
        isRenaming={isRenaming}
        onRename={(newName) => {
          onRename?.(module.id, newName);
          setIsRenaming(false);
        }}
      />
    </div>
  );
};
```

---

```typescript
// components/timeline/TimelineRuler.tsx

import React from 'react';

interface TimelineRulerProps {
  startTime: number;
  endTime: number;
  zoom: number;
  currentTime: number;
  snapPoints?: number[];
  onTimeClick?: (time: number) => void;
}

export const TimelineRuler: React.FC<TimelineRulerProps> = ({
  startTime,
  endTime,
  zoom,
  currentTime,
  snapPoints = [],
  onTimeClick,
}) => {
  const calculateTickPositions = () => {
    // TODO: 计算刻度位置
    // 根据 zoom 计算合适的刻度间隔
  };
  
  const handleClick = (e: React.MouseEvent) => {
    // TODO: 处理点击，转换为时间并调用 onTimeClick
  };
  
  return (
    <div className="timeline-ruler" onClick={handleClick}>
      {/* TODO: 渲染时间刻度 */}
      {/* TODO: 渲染播放头位置 */}
      {/* TODO: 渲染吸附点指示 */}
    </div>
  );
};
```

---

```typescript
// components/module-library/ModuleLibrary.tsx

import React from 'react';
import { ModuleLibraryItem } from './ModuleLibraryItem';

const MODULE_TYPES = [
  { type: 'video', name: '视频模块', icon: '🎬' },
  { type: 'image', name: '图片模块', icon: '🖼️' },
  { type: 'audio', name: '音频模块', icon: '🎵' },
  { type: 'text', name: '文本模块', icon: '📝' },
] as const;

export const ModuleLibrary: React.FC = () => {
  return (
    <div className="module-library">
      <h3>模块库</h3>
      <div className="module-library-list">
        {MODULE_TYPES.map((item) => (
          <ModuleLibraryItem
            key={item.type}
            moduleType={item.type}
            name={item.name}
            icon={item.icon}
          />
        ))}
      </div>
    </div>
  );
};
```

---

```typescript
// components/module-library/ModuleLibraryItem.tsx

import React, { useState } from 'react';
import { useDrag } from 'react-dnd'; // 或使用原生拖拽

interface ModuleLibraryItemProps {
  moduleType: 'video' | 'image' | 'audio' | 'text';
  name: string;
  icon?: ReactNode;
}

export const ModuleLibraryItem: React.FC<ModuleLibraryItemProps> = ({
  moduleType,
  name,
  icon,
}) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'module-library-item',
    item: { moduleType },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });
  
  return (
    <div
      ref={drag}
      className={`module-library-item ${isDragging ? 'dragging' : ''}`}
    >
      {icon && <span className="icon">{icon}</span>}
      <span className="name">{name}</span>
    </div>
  );
};
```

---

## 4. 单元测试用例清单

### 4.1 拖拽模块到轨道

**测试用例**: `should add module to track when dragged from library`

**步骤**:
1. 初始化：创建一个视频轨道
2. 从模块库拖拽一个视频模块
3. 放置到轨道的某个时间位置（例如 5 秒）
4. 验证：模块已添加到该轨道，timelinePosition = 5

**断言**:
- `modules.length === 1`
- `modules[0].trackId === track.id`
- `modules[0].timelinePosition === 5`
- `modules[0].visualLengthPx === 150`

---

### 4.2 吸附功能

**测试用例**: `should snap module to time grid when dragging`

**步骤**:
1. 初始化：创建一个轨道，启用吸附（interval = 1s, threshold = 0.1s）
2. 添加一个模块，timelinePosition = 0
3. 拖拽模块到 5.05 秒位置
4. 验证：模块吸附到 5 秒位置

**断言**:
- `modules[0].timelinePosition === 5`（不是 5.05）

**额外测试**:
- 拖拽到 4.95 秒，应吸附到 5 秒
- 拖拽到 5.15 秒，应吸附到 5 秒（如果 threshold = 0.1）
- 拖拽到 5.2 秒，不应吸附（距离 > threshold）

---

### 4.3 添加轨道

**测试用例**: `should add new track with correct order`

**步骤**:
1. 初始化：已有 2 个轨道（order: 0, 1）
2. 添加一个新的视频轨道
3. 验证：新轨道 order = 2

**断言**:
- `tracks.length === 3`
- `tracks[2].order === 2`
- `tracks[2].type === 'video'`

**额外测试**:
- 删除中间轨道后，其他轨道 order 自动调整
- 添加音频轨道，type 正确

---

### 4.4 模块重命名

**测试用例**: `should rename module when double-clicked`

**步骤**:
1. 初始化：添加一个模块，name = "Module 1"
2. 双击模块
3. 输入新名称 "My Module"
4. 按 Enter 确认
5. 验证：模块名称已更新

**断言**:
- `modules[0].name === "My Module"`

**额外测试**:
- 按 Esc 取消重命名，名称不变
- 空名称验证（不允许空名称）
- 特殊字符处理

---

### 4.5 模块删除

**测试用例**: `should remove module when deleted`

**步骤**:
1. 初始化：添加 2 个模块
2. 选中第一个模块
3. 右键菜单选择删除（或按 Delete 键）
4. 验证：模块已删除

**断言**:
- `modules.length === 1`
- `modules[0].id !== deletedModuleId`
- `selection.moduleIds` 不包含已删除的模块ID

**额外测试**:
- 删除选中的多个模块
- 删除模块后，选择状态清除

---

### 4.6 模块跨轨道移动

**测试用例**: `should move module to different track when dragged vertically`

**步骤**:
1. 初始化：创建 2 个视频轨道，第一个轨道有一个模块
2. 拖拽模块垂直移动到第二个轨道
3. 验证：模块 trackId 已更新

**断言**:
- `modules[0].trackId === secondTrack.id`
- 第一个轨道没有模块
- 第二个轨道有该模块

**额外测试**:
- 视频模块不能移动到音频轨道
- 音频模块不能移动到视频轨道

---

### 4.7 吸附到其他模块边缘

**测试用例**: `should snap to other module edges when enabled`

**步骤**:
1. 初始化：创建一个轨道，已有模块 A（timelinePosition = 5）
2. 启用吸附到模块边缘
3. 添加模块 B，拖拽到 4.95 秒（接近模块 A）
4. 验证：模块 B 吸附到 5 秒（模块 A 的位置）

**断言**:
- `modules[1].timelinePosition === 5`

---

## 5. 验收标准

### 5.1 功能演示流程

#### 场景1：创建时间线并添加模块

1. **打开应用**
   - ✅ 显示主界面（侧边栏、工作区、属性面板）

2. **添加视频轨道**
   - ✅ 点击"添加轨道"按钮，选择"视频轨道"
   - ✅ 时间线区域显示新的视频轨道
   - ✅ 轨道头部显示轨道名称（如"视频轨道 1"）

3. **从模块库拖拽模块**
   - ✅ 侧边栏显示模块库（视频、图片、音频、文本模块）
   - ✅ 拖拽"视频模块"到时间线
   - ✅ 模块显示在轨道上，宽度为 150px
   - ✅ 模块显示名称（如"视频模块 1"）

4. **移动模块**
   - ✅ 拖拽模块左右移动，位置实时更新
   - ✅ 拖拽时显示时间位置提示
   - ✅ 释放后模块位置固定

5. **验证吸附功能**
   - ✅ 拖拽模块接近时间刻度（如 1 秒、2 秒），自动吸附
   - ✅ 拖拽模块接近其他模块边缘，自动吸附
   - ✅ 吸附时显示吸附指示线

---

#### 场景2：多轨道操作

1. **添加多个轨道**
   - ✅ 添加 2 个视频轨道和 1 个音频轨道
   - ✅ 轨道按顺序显示（从下往上）

2. **跨轨道移动模块**
   - ✅ 拖拽模块垂直移动到另一个轨道
   - ✅ 模块 trackId 更新
   - ✅ 模块在新轨道上正确显示

3. **删除轨道**
   - ✅ 右键点击轨道头部，选择"删除"
   - ✅ 轨道删除，该轨道上的模块也删除
   - ✅ 其他轨道顺序自动调整

---

#### 场景3：模块管理

1. **重命名模块**
   - ✅ 双击模块，进入编辑模式
   - ✅ 输入新名称，按 Enter 确认
   - ✅ 模块名称更新

2. **删除模块**
   - ✅ 选中模块，右键菜单选择"删除"（或按 Delete 键）
   - ✅ 模块从时间线移除
   - ✅ 选择状态清除

3. **多选模块**
   - ✅ Ctrl/Cmd + 点击选择多个模块
   - ✅ 选中模块高亮显示
   - ✅ 可以批量删除

---

#### 场景4：时间线交互

1. **时间标尺**
   - ✅ 显示时间刻度（根据 zoom 调整）
   - ✅ 点击标尺跳转到对应时间
   - ✅ 播放头显示当前时间位置

2. **缩放**
   - ✅ 使用滚轮或缩放按钮调整 zoom
   - ✅ 时间线内容相应缩放
   - ✅ 模块宽度保持 150px（不随 zoom 变化）

3. **滚动**
   - ✅ 水平滚动查看不同时间段
   - ✅ 垂直滚动查看不同轨道

---

### 5.2 验收检查清单

#### 功能完整性
- [ ] 可以添加视频轨道
- [ ] 可以添加音频轨道
- [ ] 可以删除轨道
- [ ] 可以从模块库拖拽模块到轨道
- [ ] 模块显示固定宽度 150px
- [ ] 模块可以左右移动（改变 timelinePosition）
- [ ] 模块可以上下移动（改变 trackId）
- [ ] 吸附功能正常工作（时间刻度、模块边缘）
- [ ] 模块可以重命名
- [ ] 模块可以删除
- [ ] 时间标尺显示正确
- [ ] 播放头显示正确
- [ ] 缩放功能正常
- [ ] 滚动功能正常

#### 交互体验
- [ ] 拖拽流畅，无卡顿
- [ ] 吸附有视觉反馈（指示线）
- [ ] 选中状态清晰（高亮）
- [ ] 右键菜单正常显示
- [ ] 双击重命名响应及时
- [ ] 错误操作有提示（如不能跨类型移动）

#### 状态管理
- [ ] 所有操作正确更新 store
- [ ] 状态持久化（刷新后恢复）
- [ ] 撤销/重做（如果实现）
- [ ] 多选状态正确

#### 性能
- [ ] 100+ 模块时操作流畅
- [ ] 拖拽时帧率稳定（>30fps）
- [ ] 无内存泄漏

#### 边界情况
- [ ] 删除最后一个轨道时的处理
- [ ] 删除最后一个模块时的处理
- [ ] 模块移动到轨道边界外的处理
- [ ] 极端 zoom 值（过大/过小）的处理

---

### 5.3 演示脚本

**演示时长**: 5-10 分钟

**演示步骤**:

1. **开场**（30秒）
   - 介绍应用界面布局
   - 说明左侧模块库、中间时间线、右侧属性面板

2. **基础操作**（2分钟）
   - 添加视频轨道
   - 从模块库拖拽视频模块到轨道
   - 演示模块移动和吸附
   - 添加第二个模块，演示吸附到模块边缘

3. **多轨道操作**（2分钟）
   - 添加音频轨道
   - 演示跨轨道移动模块
   - 演示删除轨道

4. **模块管理**（1分钟）
   - 演示模块重命名
   - 演示模块删除
   - 演示多选和批量删除

5. **时间线交互**（1分钟）
   - 演示时间标尺点击跳转
   - 演示缩放功能
   - 演示滚动功能

6. **总结**（30秒）
   - 总结核心功能
   - 说明下一步开发计划

---

## 6. 技术实现要点

### 6.1 拖拽实现

**方案选择**:
- 使用 `react-dnd` 或 `@dnd-kit/core`
- 或使用原生 HTML5 Drag & Drop API

**关键点**:
- 拖拽开始：记录初始位置
- 拖拽中：计算新位置，应用吸附
- 拖拽结束：更新 store

---

### 6.2 吸附算法

```typescript
function calculateSnap(
  targetTime: number,
  snapPoints: number[],
  threshold: number
): number {
  // 找到最近的吸附点
  let nearestPoint = snapPoints[0];
  let minDistance = Math.abs(targetTime - nearestPoint);
  
  for (const point of snapPoints) {
    const distance = Math.abs(targetTime - point);
    if (distance < minDistance) {
      minDistance = distance;
      nearestPoint = point;
    }
  }
  
  // 如果距离小于阈值，返回吸附点，否则返回原时间
  return minDistance < threshold ? nearestPoint : targetTime;
}
```

---

### 6.3 时间到像素转换

```typescript
function timeToPixel(time: number, viewport: Viewport): number {
  return (time - viewport.startTime) * viewport.zoom + viewport.scrollX;
}

function pixelToTime(pixel: number, viewport: Viewport): number {
  return (pixel - viewport.scrollX) / viewport.zoom + viewport.startTime;
}
```

---

### 6.4 模块位置计算

```typescript
function calculateModulePosition(
  module: Module,
  viewport: Viewport
): { left: number; width: number } {
  const left = timeToPixel(module.timelinePosition, viewport);
  const width = 150; // 固定宽度
  
  return { left, width };
}
```

---

## 7. 开发顺序建议

### Phase 1: 基础结构（1-2天）
1. 创建项目结构
2. 设置 Zustand store（骨架）
3. 创建基础组件（Layout、Workspace）

### Phase 2: 轨道功能（2-3天）
1. 实现轨道添加/删除
2. 实现轨道 UI
3. 实现轨道选择

### Phase 3: 模块功能（3-4天）
1. 实现模块库和拖拽
2. 实现模块添加
3. 实现模块移动（左右）
4. 实现模块跨轨道移动

### Phase 4: 吸附功能（2-3天）
1. 实现时间刻度吸附
2. 实现模块边缘吸附
3. 实现吸附视觉反馈

### Phase 5: 模块管理（2天）
1. 实现模块重命名
2. 实现模块删除
3. 实现多选

### Phase 6: 时间线交互（2-3天）
1. 实现时间标尺
2. 实现播放头
3. 实现缩放和滚动

### Phase 7: 测试与优化（2-3天）
1. 编写单元测试
2. 性能优化
3. 边界情况处理

**总计**: 14-20 天

