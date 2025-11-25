// 轨道模型
export interface Track {
  id: string
  projectId: string
  type: 'video' | 'audio'
  name: string
  order: number
  locked: boolean
  muted: boolean
  visible: boolean
  height: number
  color?: string
}

// 模块属性
export interface ModuleProperties {
  // 通用属性
  opacity: number // 0-1
  position: {
    x: number
    y: number
  }
  scale: {
    x: number
    y: number
  }
  rotation: number // 角度（度）

  // 音量属性
  volume: number // 音量（分贝 dB），范围 -60 到 +20，默认为 0

  // 时长属性（GUI 中可编辑，但视觉长度不变）
  timelineDuration: number // 时间轴上的时长（秒）

  // Fade 参数（根据模块类型使用）
  fadeIn?: number // 淡入时长（秒）- video/image
  fadeOut?: number // 淡出时长（秒）- video/image
  audioFadeIn?: number // 音频淡入时长（秒）- audio
  audioFadeOut?: number // 音频淡出时长（秒）- audio

  // 遮罩 (Luma Matte)
  mask?: string // 遮罩图片路径

  // 对齐设置
  alignment?: {
    targetTrackId: string
    targetModuleIds: string[]
  }
}

// 模块模型
export interface Module {
  id: string
  trackId: string
  name: string
  type: 'video' | 'image' | 'audio' | 'text' | 'placeholder'
  timelinePosition: number
  visualLengthPx: number // 固定 150px，不随 timelineDuration 变化
  properties: ModuleProperties

  // 素材池配置
  assets: string[]
  select_mode: 'random' | 'sequential'
  lastIndexProduced?: number
}

// 视口模型
export interface Viewport {
  startTime: number
  endTime: number
  zoom: number
  scrollX: number
  scrollY: number
}

// 选择状态
export interface Selection {
  moduleIds: string[]
  trackIds: string[]
}

// 吸附配置
export interface SnapConfig {
  enabled: boolean
  interval: number
  threshold: number
  snapToModules: boolean
  snapToPlayhead: boolean
}

