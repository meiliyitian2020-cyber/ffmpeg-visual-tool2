# TypeScript / Python 核心数据模型接口

## 1. TypeScript 接口定义

### 1.1 Project (项目)

```typescript
interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  settings: ProjectSettings;
  timeline: TimelineState;
}

interface ProjectSettings {
  frameRate: number; // 默认 30
  resolution: {
    width: number;
    height: number;
  };
  duration: number; // 总时长（秒）
  backgroundColor: string; // HEX颜色
  exportFormat: ExportFormat;
}

type ExportFormat = 'mp4' | 'mov' | 'avi' | 'webm';
```

---

### 1.2 Track (轨道)

```typescript
interface Track {
  id: string;
  projectId: string;
  type: TrackType;
  name: string;
  order: number; // 显示顺序（从下往上）
  locked: boolean;
  muted: boolean;
  visible: boolean;
  height: number; // 轨道高度（px）
  color?: string; // 轨道颜色标识
}

type TrackType = 'video' | 'audio';

interface VideoTrack extends Track {
  type: 'video';
  blendMode?: BlendMode; // 混合模式（未来扩展）
}

interface AudioTrack extends Track {
  type: 'audio';
  volume: number; // 0-1
  pan?: number; // -1 到 1
}

type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten';
```

---

### 1.3 Module (模块)

```typescript
interface Module {
  id: string;
  trackId: string;
  name: string;
  type: ModuleType;
  startTime: number; // 开始时间（秒）
  duration: number; // 持续时间（秒）
  assetPool: AssetPool; // 素材池
  mask?: MaskConfig; // 遮罩配置
  properties: ModuleProperties; // 模块属性
  zIndex?: number; // 层级（同轨道内）
}

type ModuleType = 'image' | 'video' | 'audio' | 'text' | 'shape';

interface AssetPool {
  id: string;
  selectionMode: SelectionMode; // 选择模式
  assets: AssetReference[]; // 素材引用列表
}

type SelectionMode = 'random' | 'sequential' | 'all'; // 随机/顺序/全部

interface AssetReference {
  assetId: string;
  weight?: number; // 权重（随机模式使用）
  order?: number; // 顺序（顺序模式使用）
}

interface MaskConfig {
  assetId: string; // 遮罩素材ID（黑白图）
  invert: boolean; // 是否反转遮罩
  threshold?: number; // 阈值（0-255）
  mode: MaskMode; // 遮罩模式
}

type MaskMode = 'luminance' | 'alpha'; // 亮度遮罩 / Alpha遮罩

interface ModuleProperties {
  // 通用属性
  opacity: number; // 0-1
  position: {
    x: number;
    y: number;
  };
  scale: {
    x: number;
    y: number;
  };
  rotation: number; // 角度（度）
  anchorPoint: {
    x: number;
    y: number;
  };
  
  // 视频/图片特定属性
  fitMode?: FitMode; // 适配模式
  crop?: CropConfig; // 裁剪配置
  
  // 文本特定属性
  text?: TextProperties;
  
  // 音频特定属性
  volume?: number; // 0-1
  fadeIn?: number; // 淡入时长（秒）
  fadeOut?: number; // 淡出时长（秒）
}

type FitMode = 'contain' | 'cover' | 'fill' | 'none';

interface CropConfig {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface TextProperties {
  content: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  align: 'left' | 'center' | 'right';
  stroke?: {
    width: number;
    color: string;
  };
  shadow?: {
    x: number;
    y: number;
    blur: number;
    color: string;
  };
}
```

---

### 1.4 Asset (素材)

```typescript
interface Asset {
  id: string;
  projectId: string;
  name: string;
  type: AssetType;
  filePath: string; // 服务器文件路径
  fileSize: number; // 文件大小（字节）
  mimeType: string;
  uploadedAt: string; // ISO 8601
  metadata: AssetMetadata;
  thumbnail?: string; // 缩略图URL
  tags?: string[];
}

type AssetType = 'image' | 'video' | 'audio' | 'mask';

interface AssetMetadata {
  // 图片元数据
  width?: number;
  height?: number;
  format?: string;
  
  // 视频元数据
  duration?: number; // 时长（秒）
  frameRate?: number;
  bitrate?: number;
  codec?: string;
  
  // 音频元数据
  sampleRate?: number;
  channels?: number;
  bitrate?: number;
  
  // 通用
  exif?: Record<string, any>; // EXIF数据
}
```

---

### 1.5 Combination (组合)

```typescript
interface Combination {
  id: string;
  projectId: string;
  name: string;
  moduleSelections: ModuleSelection[]; // 每个模块选择的素材
  preview?: string; // 预览图URL
  status: CombinationStatus;
  createdAt: string;
}

interface ModuleSelection {
  moduleId: string;
  assetId: string; // 该模块在此组合中使用的素材
  assetIndex: number; // 在assetPool中的索引
}

type CombinationStatus = 'pending' | 'generating' | 'ready' | 'exporting' | 'completed' | 'failed';

interface CombinationList {
  total: number;
  combinations: Combination[];
  statistics: {
    totalSize: number; // 预估总大小（字节）
    estimatedDuration: number; // 预估导出时长（秒）
  };
}
```

---

### 1.6 TimelineState (时间线状态)

```typescript
interface TimelineState {
  projectId: string;
  tracks: Track[];
  modules: Module[];
  currentTime: number; // 当前播放时间（秒）
  viewport: Viewport;
  selection: Selection;
  snap: SnapConfig;
  version: number; // 版本号（用于冲突检测）
}

interface Viewport {
  startTime: number; // 视口起始时间（秒）
  endTime: number; // 视口结束时间（秒）
  zoom: number; // 缩放比例（px/s）
  scrollX: number; // 水平滚动（px）
  scrollY: number; // 垂直滚动（px）
}

interface Selection {
  moduleIds: string[]; // 选中的模块ID列表
  trackIds: string[]; // 选中的轨道ID列表
}

interface SnapConfig {
  enabled: boolean;
  interval: number; // 吸附间隔（秒）
  threshold: number; // 吸附阈值（秒）
  snapToModules: boolean; // 是否吸附到其他模块
  snapToPlayhead: boolean; // 是否吸附到播放头
}
```

---

### 1.7 ExportOptions (导出选项)

```typescript
interface ExportOptions {
  format: ExportFormat;
  quality: number; // 0-100
  resolution: {
    width: number;
    height: number;
  };
  frameRate: number;
  bitrate?: number; // 比特率（可选）
  codec?: {
    video?: string;
    audio?: string;
  };
  outputPath?: string; // 输出路径（可选）
  watermark?: WatermarkConfig; // 水印（可选）
}

interface WatermarkConfig {
  assetId: string;
  position: {
    x: number;
    y: number;
  };
  opacity: number;
  scale: number;
}
```

---

### 1.8 Action (操作)

```typescript
type TimelineAction =
  | AddModuleAction
  | RemoveModuleAction
  | MoveModuleAction
  | ResizeModuleAction
  | UpdateModulePropertyAction
  | RenameModuleAction
  | AddTrackAction
  | RemoveTrackAction
  | ReorderTrackAction
  | UpdateTrackAction;

interface AddModuleAction {
  type: 'ADD_MODULE';
  payload: {
    module: Omit<Module, 'id'>;
  };
}

interface RemoveModuleAction {
  type: 'REMOVE_MODULE';
  payload: {
    moduleId: string;
  };
}

interface MoveModuleAction {
  type: 'MOVE_MODULE';
  payload: {
    moduleId: string;
    newTrackId?: string;
    newStartTime: number;
  };
}

interface ResizeModuleAction {
  type: 'RESIZE_MODULE';
  payload: {
    moduleId: string;
    newDuration: number;
    resizeFrom: 'start' | 'end';
  };
}

interface UpdateModulePropertyAction {
  type: 'UPDATE_MODULE_PROPERTY';
  payload: {
    moduleId: string;
    property: string;
    value: any;
  };
}

interface RenameModuleAction {
  type: 'RENAME_MODULE';
  payload: {
    moduleId: string;
    newName: string;
  };
}

interface AddTrackAction {
  type: 'ADD_TRACK';
  payload: {
    track: Omit<Track, 'id'>;
  };
}

interface RemoveTrackAction {
  type: 'REMOVE_TRACK';
  payload: {
    trackId: string;
  };
}

interface ReorderTrackAction {
  type: 'REORDER_TRACK';
  payload: {
    trackId: string;
    newOrder: number;
  };
}

interface UpdateTrackAction {
  type: 'UPDATE_TRACK';
  payload: {
    trackId: string;
    updates: Partial<Track>;
  };
}
```

---

## 2. Python 数据模型

### 2.1 Project Model

```python
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum

class ExportFormat(str, Enum):
    MP4 = "mp4"
    MOV = "mov"
    AVI = "avi"
    WEBM = "webm"

class Resolution(BaseModel):
    width: int
    height: int

class ProjectSettings(BaseModel):
    frame_rate: float = 30.0
    resolution: Resolution
    duration: float
    background_color: str = "#000000"
    export_format: ExportFormat = ExportFormat.MP4

class Project(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    settings: ProjectSettings
    timeline: 'TimelineState'
```

---

### 2.2 Track Model

```python
from typing import Literal, Optional

class TrackType(str, Enum):
    VIDEO = "video"
    AUDIO = "audio"

class Track(BaseModel):
    id: str
    project_id: str
    type: TrackType
    name: str
    order: int
    locked: bool = False
    muted: bool = False
    visible: bool = True
    height: int = 100
    color: Optional[str] = None

class VideoTrack(Track):
    type: Literal[TrackType.VIDEO] = TrackType.VIDEO
    blend_mode: Optional[str] = None

class AudioTrack(Track):
    type: Literal[TrackType.AUDIO] = TrackType.AUDIO
    volume: float = 1.0
    pan: Optional[float] = None
```

---

### 2.3 Module Model

```python
from typing import List, Optional, Dict, Any

class ModuleType(str, Enum):
    IMAGE = "image"
    VIDEO = "video"
    AUDIO = "audio"
    TEXT = "text"
    SHAPE = "shape"

class SelectionMode(str, Enum):
    RANDOM = "random"
    SEQUENTIAL = "sequential"
    ALL = "all"

class AssetReference(BaseModel):
    asset_id: str
    weight: Optional[float] = None
    order: Optional[int] = None

class AssetPool(BaseModel):
    id: str
    selection_mode: SelectionMode
    assets: List[AssetReference]

class MaskMode(str, Enum):
    LUMINANCE = "luminance"
    ALPHA = "alpha"

class MaskConfig(BaseModel):
    asset_id: str
    invert: bool = False
    threshold: Optional[int] = None
    mode: MaskMode = MaskMode.LUMINANCE

class FitMode(str, Enum):
    CONTAIN = "contain"
    COVER = "cover"
    FILL = "fill"
    NONE = "none"

class CropConfig(BaseModel):
    left: float
    top: float
    right: float
    bottom: float

class Position(BaseModel):
    x: float
    y: float

class Scale(BaseModel):
    x: float = 1.0
    y: float = 1.0

class AnchorPoint(BaseModel):
    x: float = 0.5
    y: float = 0.5

class TextProperties(BaseModel):
    content: str
    font_family: str = "Arial"
    font_size: int = 24
    color: str = "#FFFFFF"
    bold: bool = False
    italic: bool = False
    align: Literal["left", "center", "right"] = "left"
    stroke: Optional[Dict[str, Any]] = None
    shadow: Optional[Dict[str, Any]] = None

class ModuleProperties(BaseModel):
    opacity: float = 1.0
    position: Position
    scale: Scale
    rotation: float = 0.0
    anchor_point: AnchorPoint
    fit_mode: Optional[FitMode] = None
    crop: Optional[CropConfig] = None
    text: Optional[TextProperties] = None
    volume: Optional[float] = None
    fade_in: Optional[float] = None
    fade_out: Optional[float] = None

class Module(BaseModel):
    id: str
    track_id: str
    name: str
    type: ModuleType
    start_time: float
    duration: float
    asset_pool: AssetPool
    mask: Optional[MaskConfig] = None
    properties: ModuleProperties
    z_index: Optional[int] = None
```

---

### 2.4 Asset Model

```python
class AssetType(str, Enum):
    IMAGE = "image"
    VIDEO = "video"
    AUDIO = "audio"
    MASK = "mask"

class AssetMetadata(BaseModel):
    width: Optional[int] = None
    height: Optional[int] = None
    format: Optional[str] = None
    duration: Optional[float] = None
    frame_rate: Optional[float] = None
    bitrate: Optional[int] = None
    codec: Optional[str] = None
    sample_rate: Optional[int] = None
    channels: Optional[int] = None
    exif: Optional[Dict[str, Any]] = None

class Asset(BaseModel):
    id: str
    project_id: str
    name: str
    type: AssetType
    file_path: str
    file_size: int
    mime_type: str
    uploaded_at: datetime
    metadata: AssetMetadata
    thumbnail: Optional[str] = None
    tags: Optional[List[str]] = None
```

---

### 2.5 Combination Model

```python
class CombinationStatus(str, Enum):
    PENDING = "pending"
    GENERATING = "generating"
    READY = "ready"
    EXPORTING = "exporting"
    COMPLETED = "completed"
    FAILED = "failed"

class ModuleSelection(BaseModel):
    module_id: str
    asset_id: str
    asset_index: int

class Combination(BaseModel):
    id: str
    project_id: str
    name: str
    module_selections: List[ModuleSelection]
    preview: Optional[str] = None
    status: CombinationStatus
    created_at: datetime

class CombinationList(BaseModel):
    total: int
    combinations: List[Combination]
    statistics: Dict[str, Any]
```

---

### 2.6 TimelineState Model

```python
class Viewport(BaseModel):
    start_time: float
    end_time: float
    zoom: float
    scroll_x: float = 0.0
    scroll_y: float = 0.0

class Selection(BaseModel):
    module_ids: List[str] = []
    track_ids: List[str] = []

class SnapConfig(BaseModel):
    enabled: bool = True
    interval: float = 1.0
    threshold: float = 0.1
    snap_to_modules: bool = True
    snap_to_playhead: bool = True

class TimelineState(BaseModel):
    project_id: str
    tracks: List[Track]
    modules: List[Module]
    current_time: float = 0.0
    viewport: Viewport
    selection: Selection
    snap: SnapConfig
    version: int = 1
```

---

### 2.7 ExportOptions Model

```python
class CodecConfig(BaseModel):
    video: Optional[str] = None
    audio: Optional[str] = None

class WatermarkConfig(BaseModel):
    asset_id: str
    position: Position
    opacity: float
    scale: float

class ExportOptions(BaseModel):
    format: ExportFormat
    quality: int = 80  # 0-100
    resolution: Resolution
    frame_rate: float
    bitrate: Optional[int] = None
    codec: Optional[CodecConfig] = None
    output_path: Optional[str] = None
    watermark: Optional[WatermarkConfig] = None
```

---

### 2.8 Action Model

```python
from typing import Union

class TimelineAction(BaseModel):
    type: str
    payload: Dict[str, Any]

class AddModuleAction(TimelineAction):
    type: Literal["ADD_MODULE"] = "ADD_MODULE"
    payload: Dict[str, Any]  # 包含 module 字段

class RemoveModuleAction(TimelineAction):
    type: Literal["REMOVE_MODULE"] = "REMOVE_MODULE"
    payload: Dict[str, str]  # 包含 module_id 字段

class MoveModuleAction(TimelineAction):
    type: Literal["MOVE_MODULE"] = "MOVE_MODULE"
    payload: Dict[str, Union[str, float]]  # module_id, new_track_id?, new_start_time

# ... 其他 Action 类似定义
```

---

## 3. 数据验证规则

### 3.1 Module 验证规则

- `startTime >= 0`
- `duration > 0`
- `assetPool.assets.length > 0`
- `properties.opacity` 在 0-1 之间
- `properties.scale.x/y > 0`
- 如果 `type === 'text'`，则 `properties.text` 必须存在
- 如果 `mask` 存在，则 `mask.assetId` 必须指向一个有效的遮罩素材

### 3.2 Track 验证规则

- `order >= 0` 且唯一
- `height > 0`
- 视频模块只能放在视频轨道
- 音频模块只能放在音频轨道

### 3.3 TimelineState 验证规则

- 所有 `module.trackId` 必须存在于 `tracks` 中
- 模块不能重叠（同轨道内，除非允许）
- `viewport.startTime < viewport.endTime`
- `currentTime >= 0`

---

## 4. 数据转换

### 4.1 前后端数据转换

- **时间单位**: 前端使用秒（float），后端使用秒（float），保持一致
- **日期格式**: 使用 ISO 8601 字符串格式传输，后端转换为 datetime
- **文件路径**: 前端只接收URL，后端存储绝对路径
- **枚举值**: 使用字符串枚举，前后端保持一致

### 4.2 序列化/反序列化

- **前端**: JSON.stringify / JSON.parse
- **后端**: Pydantic 自动序列化/验证
- **WebSocket**: JSON 格式传输

