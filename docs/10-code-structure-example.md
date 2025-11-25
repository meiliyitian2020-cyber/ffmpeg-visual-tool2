# 代码结构示例

## 文件组织

```
frontend/src/
├── components/
│   ├── layout/
│   │   ├── MainLayout.tsx
│   │   ├── Sidebar.tsx
│   │   └── PropertyPanel.tsx
│   ├── timeline/
│   │   ├── TimelineWorkspace.tsx
│   │   ├── TimelineHeader.tsx
│   │   │   ├── TimelineRuler.tsx
│   │   │   └── TimelineControls.tsx
│   │   ├── TimelineViewport.tsx
│   │   ├── TimelineTracksContainer.tsx
│   │   ├── TimelineTrack.tsx
│   │   │   ├── TrackHeader.tsx
│   │   │   └── TrackContent.tsx
│   │   ├── ModuleItem.tsx
│   │   │   └── ModuleItemContent.tsx
│   │   └── TimelinePlayhead.tsx
│   └── module-library/
│       ├── ModuleLibrary.tsx
│       └── ModuleLibraryItem.tsx
├── store/
│   ├── timelineStore.ts
│   └── selectors.ts
├── types/
│   ├── timeline.ts
│   └── viewport.ts
├── utils/
│   ├── time.ts          // 时间转换工具
│   ├── snap.ts          // 吸附算法
│   └── position.ts      // 位置计算
└── hooks/
    ├── useTimeline.ts
    ├── useDragDrop.ts
    └── useSnap.ts
```

---

## 关键文件示例

### types/timeline.ts

```typescript
export interface Track {
  id: string;
  projectId: string;
  type: 'video' | 'audio';
  name: string;
  order: number;
  locked: boolean;
  muted: boolean;
  visible: boolean;
  height: number;
  color?: string;
}

export interface Module {
  id: string;
  trackId: string;
  name: string;
  type: 'video' | 'image' | 'audio' | 'text';
  timelinePosition: number;
  visualLengthPx: number;
}

export interface Viewport {
  startTime: number;
  endTime: number;
  zoom: number;
  scrollX: number;
  scrollY: number;
}

export interface Selection {
  moduleIds: string[];
  trackIds: string[];
}

export interface SnapConfig {
  enabled: boolean;
  interval: number;
  threshold: number;
  snapToModules: boolean;
  snapToPlayhead: boolean;
}
```

---

### utils/time.ts

```typescript
import { Viewport } from '@/types/timeline';

export function timeToPixel(time: number, viewport: Viewport): number {
  return (time - viewport.startTime) * viewport.zoom + viewport.scrollX;
}

export function pixelToTime(pixel: number, viewport: Viewport): number {
  return (pixel - viewport.scrollX) / viewport.zoom + viewport.startTime;
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
}
```

---

### utils/snap.ts

```typescript
export function calculateSnap(
  targetTime: number,
  snapPoints: number[],
  threshold: number
): { snapped: boolean; time: number } {
  if (snapPoints.length === 0) {
    return { snapped: false, time: targetTime };
  }
  
  let nearestPoint = snapPoints[0];
  let minDistance = Math.abs(targetTime - nearestPoint);
  
  for (const point of snapPoints) {
    const distance = Math.abs(targetTime - point);
    if (distance < minDistance) {
      minDistance = distance;
      nearestPoint = point;
    }
  }
  
  if (minDistance < threshold) {
    return { snapped: true, time: nearestPoint };
  }
  
  return { snapped: false, time: targetTime };
}
```

---

### hooks/useTimeline.ts

```typescript
import { useTimelineStore } from '@/store/timelineStore';
import { useCallback } from 'react';

export function useTimeline() {
  const store = useTimelineStore();
  
  const addTrack = useCallback((type: 'video' | 'audio') => {
    store.addTrack({
      projectId: store.project.id,
      type,
      name: `${type === 'video' ? '视频' : '音频'}轨道 ${store.tracks.length + 1}`,
      order: store.tracks.length,
      locked: false,
      muted: false,
      visible: true,
      height: 100,
    });
  }, [store]);
  
  const removeTrack = useCallback((trackId: string) => {
    store.removeTrack(trackId);
  }, [store]);
  
  const addModule = useCallback((
    moduleType: 'video' | 'image' | 'audio' | 'text',
    trackId: string,
    time: number
  ) => {
    store.addModule({
      trackId,
      name: `${moduleType}模块 ${Date.now()}`,
      type: moduleType,
      timelinePosition: time,
      visualLengthPx: 150,
    });
  }, [store]);
  
  return {
    addTrack,
    removeTrack,
    addModule,
    // ... 其他方法
  };
}
```

---

## 测试文件结构

```
frontend/src/
├── __tests__/
│   ├── components/
│   │   ├── timeline/
│   │   │   ├── TimelineTrack.test.tsx
│   │   │   ├── ModuleItem.test.tsx
│   │   │   └── TimelineRuler.test.tsx
│   │   └── module-library/
│   │       └── ModuleLibraryItem.test.tsx
│   ├── store/
│   │   └── timelineStore.test.ts
│   └── utils/
│       ├── time.test.ts
│       └── snap.test.ts
```

---

## 样式文件结构

```
frontend/src/
├── styles/
│   ├── timeline.css
│   ├── module-item.css
│   └── track.css
```

或使用 CSS Modules:

```
frontend/src/
├── components/
│   └── timeline/
│       ├── TimelineWorkspace.module.css
│       ├── TimelineTrack.module.css
│       └── ModuleItem.module.css
```

