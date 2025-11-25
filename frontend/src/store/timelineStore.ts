import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { useDebugStore } from './debugStore'
import type { Track, Module, Viewport, Selection, SnapConfig } from '@/types/timeline'

// 工具函数：获取嵌套属性值
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj)
}

// 工具函数：设置嵌套属性值
function setNestedValue(obj: any, path: string, value: any): void {
  const keys = path.split('.')
  const lastKey = keys.pop()!
  const target = keys.reduce((current, key) => {
    if (!current[key]) current[key] = {}
    return current[key]
  }, obj)
  target[lastKey] = value
}

// 轨道排序辅助函数
function normalizeTrackOrder(tracks: Track[]): Track[] {
  // 直接根据数组当前的顺序重新分配 order
  return tracks.map((track, index) => ({ ...track, order: index }))
}

interface TimelineStore {
  // ========== State ==========
  project: {
    id: string
    name: string
  }
  tracks: Track[]
  modules: Module[]
  currentTime: number
  viewport: Viewport
  selection: Selection
  snap: SnapConfig
  ui: {
    isPlaying: boolean
    draggingModuleId?: string
    hoveredTrackId?: string
  }

  // ========== Undo/Redo Stack ==========
  undoStack: UndoAction[]
  redoStack: UndoAction[]
  maxUndoStackSize: number

  // ========== Track Actions ==========
  addTrack: (track: Omit<Track, 'id'>) => void
  removeTrack: (trackId: string) => void
  updateTrack: (trackId: string, updates: Partial<Track>) => void
  reorderTrack: (trackId: string, newOrder: number) => void

  // ========== Module Actions ==========
  addModule: (module: Omit<Module, 'id'>) => void
  removeModule: (moduleId: string) => void
  updateModule: (moduleId: string, updates: Partial<Module>) => void
  updateModuleProperty: (moduleId: string, propertyPath: string, value: any) => void
  moveModule: (moduleId: string, newIndex: number, newTrackId?: string) => void
  renameModule: (moduleId: string, newName: string) => void
  handleModuleDrop: (item: any, trackId: string, index: number) => void
  checkTrackCompatibility: (moduleType: string, trackType: string) => boolean

  // ========== Asset Pool Actions ==========
  addAssetToModule: (moduleId: string, asset: string) => void
  removeAssetFromModule: (moduleId: string, index: number) => void
  updateModuleSelectMode: (moduleId: string, mode: 'random' | 'sequential') => void

  // ========== Selection Actions ==========
  selectModule: (moduleId: string, multiSelect?: boolean) => void
  selectTrack: (trackId: string, multiSelect?: boolean) => void
  clearSelection: () => void

  // ========== Time Actions ==========
  setCurrentTime: (time: number) => void
  seek: (time: number) => void

  // ========== Viewport Actions ==========
  setViewport: (updates: Partial<Viewport>) => void
  setZoom: (zoom: number) => void
  scrollToTime: (time: number) => void

  // ========== Snap Actions ==========
  calculateSnap: (time: number, excludeModuleId?: string) => number
  setSnapEnabled: (enabled: boolean) => void

  // ========== UI Actions ==========
  setPlaying: (isPlaying: boolean) => void
  setDraggingModule: (moduleId?: string) => void
  setHoveredTrack: (trackId?: string) => void

  // ========== Undo/Redo Actions ==========
  pushToUndoStack: (action: UndoAction) => void
  undo: () => void
  redo: () => void
  clearUndoStack: () => void
}

// Undo Action 类型
interface UndoAction {
  type: 'UPDATE_MODULE' | 'UPDATE_MODULE_PROPERTY' | 'MOVE_MODULE' | 'ADD_MODULE' | 'REMOVE_MODULE' | 'ADD_TRACK' | 'REMOVE_TRACK' | 'REORDER_TRACK'
  moduleId?: string
  trackId?: string
  previousState?: Module  // 模块的旧状态
  previousTrackState?: Track  // 轨道的旧状态
  previousModules?: Module[]  // 轨道上的模块（用于轨道删除）
  previousValue?: any
  newValue?: any
  propertyPath?: string
  previousTime?: number
  previousTrackId?: string
  previousIndex?: number
  previousOrder?: number
  newOrder?: number
}

export const useTimelineStore = create<TimelineStore>()(
  devtools(
    (set, get) => ({
      // ========== Initial State ==========
      project: {
        id: 'project-1',
        name: 'Untitled Project',
      },
      tracks: [
        {
          id: 'track-video-1',
          projectId: 'project-1',
          type: 'video',
          name: '视频轨道 1',
          order: 0,
          locked: false,
          muted: false,
          visible: true,
          height: 120,
        },
        {
          id: 'track-audio-1',
          projectId: 'project-1',
          type: 'audio',
          name: '音频轨道 1',
          order: 1,
          locked: false,
          muted: false,
          visible: true,
          height: 90,
        },
      ],
      modules: [],
      currentTime: 0,
      viewport: {
        startTime: 0,
        endTime: 60,
        zoom: 10,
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
      undoStack: [],
      redoStack: [],
      maxUndoStackSize: 50,

      // ========== Track Actions ==========
      addTrack: (track) => {
        set((state) => {
          // 分离现有轨道
          const videoTracks = state.tracks.filter((t) => t.type === 'video').sort((a, b) => a.order - b.order)
          const audioTracks = state.tracks.filter((t) => t.type === 'audio').sort((a, b) => a.order - b.order)

          const newTrack: Track = {
            id: `track-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            projectId: track.projectId ?? state.project.id,
            type: track.type,
            name:
              track.name ||
              `${track.type === 'audio' ? '音频' : '视频'}轨道 ${state.tracks.filter((t) => t.type === track.type).length + 1
              }`,
            // order 暂时不重要，后面会重新计算
            order: 0,
            locked: track.locked ?? false,
            muted: track.muted ?? false,
            visible: track.visible ?? true,
            height: track.height ?? (track.type === 'audio' ? 90 : 120),
          }

          let newTracks: Track[] = []

          if (newTrack.type === 'video') {
            // 视频轨道添加到视频组的末尾
            newTracks = [...videoTracks, newTrack, ...audioTracks]
          } else {
            // 音频轨道添加到音频组的末尾
            newTracks = [...videoTracks, ...audioTracks, newTrack]
          }

          // 记录到 undo stack
          const undoAction: UndoAction = {
            type: 'ADD_TRACK',
            trackId: newTrack.id,
            previousTrackState: { ...newTrack },
          }

          return {
            tracks: normalizeTrackOrder(newTracks),
            undoStack: [...state.undoStack, undoAction].slice(-state.maxUndoStackSize),
            redoStack: [],
          }
        })
      },

      removeTrack: (trackId) => {
        set((state) => {
          const track = state.tracks.find(t => t.id === trackId)
          if (!track) return state

          // 保存轨道上的所有模块
          const trackModules = state.modules.filter(m => m.trackId === trackId)

          // 记录到 undo stack
          const undoAction: UndoAction = {
            type: 'REMOVE_TRACK',
            trackId,
            previousTrackState: { ...track },
            previousOrder: track.order,
            previousModules: trackModules.map(m => ({ ...m })),  // 保存模块！
          }

          const remainingTracks = state.tracks.filter((t) => t.id !== trackId)
          return {
            tracks: normalizeTrackOrder(remainingTracks),
            modules: state.modules.filter((m) => m.trackId !== trackId),
            selection: {
              ...state.selection,
              trackIds: state.selection.trackIds.filter((id) => id !== trackId),
            },
            undoStack: [...state.undoStack, undoAction].slice(-state.maxUndoStackSize),
            redoStack: [],
          }
        })
      },

      updateTrack: (trackId, updates) => {
        // TODO: 实现更新轨道逻辑
        set((state) => ({
          tracks: state.tracks.map((t) =>
            t.id === trackId ? { ...t, ...updates } : t
          ),
        }))
      },

      reorderTrack: (trackId, newOrder) => {
        const state = get()
        useDebugStore.getState().addLog('reorderTrack called', { trackId, newOrder }, 'action')

        set((state) => {
          const total = state.tracks.length
          if (total === 0) return state

          const targetTrack = state.tracks.find((t) => t.id === trackId)
          if (!targetTrack) {
            useDebugStore.getState().addLog('Target track not found', { trackId }, 'error')
            return state
          }

          // Record previous order for undo
          const previousOrder = targetTrack.order

          // Separate tracks by type
          const videoTracks = state.tracks.filter(t => t.type === 'video').sort((a, b) => a.order - b.order)
          const audioTracks = state.tracks.filter(t => t.type === 'audio').sort((a, b) => a.order - b.order)

          let newTracks: Track[] = []

          if (targetTrack.type === 'video') {
            const otherVideo = videoTracks.filter(t => t.id !== trackId)
            let insertIdx = newOrder
            if (insertIdx < 0) insertIdx = 0
            if (insertIdx > otherVideo.length) insertIdx = otherVideo.length
            otherVideo.splice(insertIdx, 0, { ...targetTrack, order: insertIdx })
            otherVideo.forEach((t, i) => (t.order = i))
            newTracks = [...otherVideo, ...audioTracks]
          } else {
            const otherAudio = audioTracks.filter(t => t.id !== trackId)
            let insertIdx = newOrder
            if (insertIdx < 0) insertIdx = 0
            if (insertIdx > otherAudio.length) insertIdx = otherAudio.length
            otherAudio.splice(insertIdx, 0, { ...targetTrack, order: insertIdx })
            otherAudio.forEach((t, i) => (t.order = i))
            newTracks = [...videoTracks, ...otherAudio]
          }

          const undoAction: UndoAction = {
            type: 'REORDER_TRACK',
            trackId,
            previousOrder,
            newOrder,
          }

          return {
            tracks: normalizeTrackOrder(newTracks),
            undoStack: [...state.undoStack, undoAction].slice(-state.maxUndoStackSize),
            redoStack: [],
          }
        })
      },


      // ========== Module Actions ==========
      // ========== Module Actions ==========
      addModule: (module) => {
        set((state) => {
          const newModule: Module = {
            id: `module-${Date.now()}`,
            ...module,
            // 确保有默认属性
            properties: module.properties || {
              opacity: 1,
              position: { x: 0, y: 0 },
              scale: { x: 1, y: 1 },
              rotation: 0,
              volume: 0,
              timelineDuration: 5,
            },
            assets: module.assets || [],
            select_mode: module.select_mode || 'random',
          }

          // 如果指定了 index，则插入到指定位置
          const trackModules = state.modules.filter(m => m.trackId === module.trackId)
          const otherModules = state.modules.filter(m => m.trackId !== module.trackId)

          let insertIndex = trackModules.length
          if (typeof (module as any).index === 'number') {
            insertIndex = (module as any).index
          }

          if (insertIndex < 0) insertIndex = 0
          if (insertIndex > trackModules.length) insertIndex = trackModules.length

          trackModules.splice(insertIndex, 0, newModule)

          // 记录到 undo stack（保存完整模块状态用于 redo）
          const undoAction: UndoAction = {
            type: 'ADD_MODULE',
            moduleId: newModule.id,
            previousState: { ...newModule },
            previousTrackId: newModule.trackId,
            previousIndex: insertIndex,
          }

          return {
            modules: [...otherModules, ...trackModules],
            undoStack: [...state.undoStack, undoAction].slice(-state.maxUndoStackSize),
            redoStack: [],
          }
        })
      },

      removeModule: (moduleId) => {
        set((state) => {
          const module = state.modules.find((m) => m.id === moduleId)
          if (!module) return state

          // 获取模块在其轨道中的索引
          const trackModules = state.modules.filter(m => m.trackId === module.trackId)
          const moduleIndex = trackModules.findIndex(m => m.id === moduleId)

          // 记录到 undo stack（保存完整模块状态和位置）
          const undoAction: UndoAction = {
            type: 'REMOVE_MODULE',
            moduleId,
            previousState: { ...module },
            previousTrackId: module.trackId,
            previousIndex: moduleIndex,
          }

          return {
            modules: state.modules.filter((m) => m.id !== moduleId),
            selection: {
              ...state.selection,
              moduleIds: state.selection.moduleIds.filter((id) => id !== moduleId),
            },
            undoStack: [...state.undoStack, undoAction].slice(-state.maxUndoStackSize),
            redoStack: [],
          }
        })
      },

      updateModule: (moduleId, updates) => {
        set((state) => {
          const module = state.modules.find((m) => m.id === moduleId)
          if (!module) return state

          const previousState = { ...module }
          const updatedModule = { ...module, ...updates }

          // 记录到撤销栈
          const undoAction: UndoAction = {
            type: 'UPDATE_MODULE',
            moduleId,
            previousState,
          }

          return {
            modules: state.modules.map((m) =>
              m.id === moduleId ? updatedModule : m
            ),
            undoStack: [...state.undoStack, undoAction].slice(-state.maxUndoStackSize),
            redoStack: [],
          }
        })
      },

      updateModuleProperty: (moduleId, propertyPath, value) => {
        set((state) => {
          const module = state.modules.find((m) => m.id === moduleId)
          if (!module) return state

          const previousValue = getNestedValue(module.properties, propertyPath)

          // 记录到撤销栈（保存旧值和新值）
          const undoAction: UndoAction = {
            type: 'UPDATE_MODULE_PROPERTY',
            moduleId,
            propertyPath,
            previousValue,
            newValue: value,  // 保存新值用于 redo
          }

          const newProperties = { ...module.properties }
          setNestedValue(newProperties, propertyPath, value)

          return {
            modules: state.modules.map((m) =>
              m.id === moduleId ? { ...m, properties: newProperties } : m
            ),
            undoStack: [...state.undoStack, undoAction].slice(-state.maxUndoStackSize),
            redoStack: [],
          }
        })
      },

      moveModule: (moduleId, newIndex, newTrackId) => {
        set((state) => {
          const module = state.modules.find((m) => m.id === moduleId)
          if (!module) return state

          const currentTrackId = module.trackId
          const targetTrackId = newTrackId || currentTrackId

          // 记录到 undo stack
          const currentIndex = state.modules.filter(m => m.trackId === currentTrackId).findIndex(m => m.id === moduleId)
          const undoAction: UndoAction = {
            type: 'MOVE_MODULE',
            moduleId,
            previousTrackId: currentTrackId,
            previousIndex: currentIndex,
          }

          // 移除当前模块
          const otherModules = state.modules.filter(m => m.id !== moduleId)

          // 获取目标轨道的模块（保持原始顺序）
          const targetTrackModules = otherModules.filter(m => m.trackId === targetTrackId)

          // 插入到新位置
          let insertIndex = newIndex
          if (insertIndex < 0) insertIndex = 0
          if (insertIndex > targetTrackModules.length) insertIndex = targetTrackModules.length

          const updatedModule = { ...module, trackId: targetTrackId }
          targetTrackModules.splice(insertIndex, 0, updatedModule)

          // 重新组合所有模块，保持轨道内和轨道间的顺序
          // 按轨道分组
          const modulesByTrack = new Map<string, typeof state.modules>()

          // 先添加目标轨道的模块（已经包含移动的模块）
          modulesByTrack.set(targetTrackId, targetTrackModules)

          // 添加其他轨道的模块
          otherModules.forEach(m => {
            if (m.trackId !== targetTrackId) {
              if (!modulesByTrack.has(m.trackId)) {
                modulesByTrack.set(m.trackId, [])
              }
              modulesByTrack.get(m.trackId)!.push(m)
            }
          })

          // 按轨道顺序重新组合（视频轨道在前，音频轨道在后）
          const newModules: typeof state.modules = []
          state.tracks.forEach(track => {
            const trackModules = modulesByTrack.get(track.id) || []
            newModules.push(...trackModules)
          })

          return {
            modules: newModules,
            undoStack: [...state.undoStack, undoAction].slice(-state.maxUndoStackSize),
            redoStack: [],
          }
        })
      },

      renameModule: (moduleId, newName) => {
        set((state) => ({
          modules: state.modules.map((m) =>
            m.id === moduleId ? { ...m, name: newName } : m
          ),
        }))
      },

      handleModuleDrop: (item, trackId, index) => {
        const state = get()

        if (item.type === 'NEW_MODULE') {
          // 添加新模块
          state.addModule({
            trackId,
            type: item.moduleType,
            name: item.name || 'New Module',
            visualLengthPx: 150, // 默认长度
            // properties: {}, // 让 addModule 使用默认属性
            timelinePosition: 0, // 不再使用，但为了类型兼容保留
            index, // 传递索引

            // 素材池默认值
            assets: [],
            select_mode: 'random'
          } as any)
        } else if (item.type === 'EXISTING_MODULE') {
          // 移动现有模块
          state.moveModule(item.id, index, trackId)
        }
      },

      checkTrackCompatibility: (moduleType, trackType) => {
        if (moduleType === 'placeholder') return true // 占位模块可以放入任何轨道
        if (trackType === 'video') {
          // 视频轨道只能接受 video、image、text 模块，不能接受 audio
          return moduleType === 'video' || moduleType === 'image' || moduleType === 'text'
        }
        if (trackType === 'audio') {
          // 音频轨道接受音频和视频（取其音频流）
          return moduleType === 'audio' || moduleType === 'video'
        }
        return false
      },

      // ========== Asset Pool Actions ==========
      addAssetToModule: (moduleId, asset) => {
        set((state) => ({
          modules: state.modules.map((m) =>
            m.id === moduleId
              ? { ...m, assets: [...(m.assets || []), asset] }
              : m
          ),
        }))
      },

      removeAssetFromModule: (moduleId, index) => {
        set((state) => ({
          modules: state.modules.map((m) =>
            m.id === moduleId
              ? { ...m, assets: (m.assets || []).filter((_, i) => i !== index) }
              : m
          ),
        }))
      },

      updateModuleSelectMode: (moduleId, mode) => {
        set((state) => ({
          modules: state.modules.map((m) =>
            m.id === moduleId
              ? { ...m, select_mode: mode }
              : m
          ),
        }))
      },

      // ========== Selection Actions ==========
      selectModule: (moduleId, multiSelect = false) => {
        set((state) => ({
          selection: {
            ...state.selection,
            moduleIds: multiSelect
              ? state.selection.moduleIds.includes(moduleId)
                ? state.selection.moduleIds.filter((id) => id !== moduleId)
                : [...state.selection.moduleIds, moduleId]
              : [moduleId],
          },
        }))
      },

      selectTrack: (trackId, multiSelect = false) => {
        set((state) => ({
          selection: {
            ...state.selection,
            trackIds: multiSelect
              ? state.selection.trackIds.includes(trackId)
                ? state.selection.trackIds.filter((id) => id !== trackId)
                : [...state.selection.trackIds, trackId]
              : [trackId],
          },
        }))
      },

      clearSelection: () => {
        set((state) => ({
          selection: {
            moduleIds: [],
            trackIds: [],
          },
        }))
      },

      // ========== Time Actions ==========
      setCurrentTime: (time) => {
        set({ currentTime: time })
      },

      seek: (time) => {
        set({ currentTime: time })
      },

      // ========== Viewport Actions ==========
      setViewport: (updates) => {
        set((state) => ({
          viewport: { ...state.viewport, ...updates },
        }))
      },

      setZoom: (zoom) => {
        set((state) => ({
          viewport: { ...state.viewport, zoom },
        }))
      },

      scrollToTime: (time) => {
        // TODO: 实现滚动到时间逻辑
      },

      // ========== Snap Actions ==========
      calculateSnap: (time, excludeModuleId) => {
        const state = get()
        // 简单实现，暂时返回原值
        return time
      },

      setSnapEnabled: (enabled) => {
        set((state) => ({
          snap: { ...state.snap, enabled },
        }))
      },

      // ========== UI Actions ==========
      setPlaying: (isPlaying) => {
        set((state) => ({
          ui: { ...state.ui, isPlaying },
        }))
      },

      setDraggingModule: (moduleId) => {
        set((state) => ({
          ui: { ...state.ui, draggingModuleId: moduleId },
        }))
      },

      setHoveredTrack: (trackId) => {
        set((state) => ({
          ui: { ...state.ui, hoveredTrackId: trackId },
        }))
      },

      // ========== Undo/Redo Actions ==========
      pushToUndoStack: (action) => {
        set((state) => {
          const newUndoStack = [...state.undoStack, action]
          if (newUndoStack.length > state.maxUndoStackSize) {
            newUndoStack.shift()
          }
          return {
            undoStack: newUndoStack,
            redoStack: [],
          }
        })
      },

      undo: () => {
        const state = get()
        if (state.undoStack.length === 0) return

        const action = state.undoStack[state.undoStack.length - 1]
        const newUndoStack = state.undoStack.slice(0, -1)

        // 执行撤销操作
        if (action.type === 'ADD_MODULE') {
          // 撤销添加 = 删除模块（不记录新的 undo）
          set((state) => ({
            modules: state.modules.filter((m) => m.id !== action.moduleId),
            undoStack: newUndoStack,
            redoStack: [...state.redoStack, action],
          }))
        } else if (action.type === 'REMOVE_MODULE' && action.previousState && action.previousTrackId !== undefined && action.previousIndex !== undefined) {
          // 撤销删除 = 恢复模块到原位置
          set((state) => {
            const trackModules = state.modules.filter(m => m.trackId === action.previousTrackId)
            const otherModules = state.modules.filter(m => m.trackId !== action.previousTrackId)

            // 在原位置插入模块
            trackModules.splice(action.previousIndex!, 0, action.previousState!)

            return {
              modules: [...otherModules, ...trackModules],
              undoStack: newUndoStack,
              redoStack: [...state.redoStack, action],
            }
          })
        } else if (action.type === 'UPDATE_MODULE' && action.previousState) {
          // 撤销更新 = 恢复之前的状态
          set((state) => ({
            modules: state.modules.map((m) =>
              m.id === action.moduleId ? action.previousState! : m
            ),
            undoStack: newUndoStack,
            redoStack: [...state.redoStack, action],
          }))
        } else if (action.type === 'UPDATE_MODULE_PROPERTY' && action.previousValue !== undefined && action.propertyPath) {
          // 撤销属性更新 = 恢复属性值
          set((state) => {
            const module = state.modules.find(m => m.id === action.moduleId)
            if (!module) return state
            const newProperties = { ...module.properties }
            setNestedValue(newProperties, action.propertyPath!, action.previousValue)
            return {
              modules: state.modules.map(m => m.id === action.moduleId ? { ...m, properties: newProperties } : m),
              undoStack: newUndoStack,
              redoStack: [...state.redoStack, action]
            }
          })
        } else if (action.type === 'ADD_TRACK' && action.trackId) {
          // 撤销添加轨道 = 删除轨道
          set((state) => ({
            tracks: normalizeTrackOrder(state.tracks.filter(t => t.id !== action.trackId)),
            undoStack: newUndoStack,
            redoStack: [...state.redoStack, action],
          }))
        } else if (action.type === 'REMOVE_TRACK' && action.previousTrackState && action.previousOrder !== undefined) {
          // 撤销删除轨道 = 恢复轨道和模块
          set((state) => {
            // 分离现有轨道
            const videoTracks = state.tracks.filter((t) => t.type === 'video').sort((a, b) => a.order - b.order)
            const audioTracks = state.tracks.filter((t) => t.type === 'audio').sort((a, b) => a.order - b.order)

            const restoredTrack = action.previousTrackState!

            // 根据类型插入到正确位置
            if (restoredTrack.type === 'video') {
              let insertIdx = action.previousOrder!
              if (insertIdx < 0) insertIdx = 0
              if (insertIdx > videoTracks.length) insertIdx = videoTracks.length
              videoTracks.splice(insertIdx, 0, restoredTrack)
            } else {
              // 音频轨道的 order 是全局的，需要减去视频轨道的数量才能得到在 audioTracks 中的相对索引
              let insertIdx = action.previousOrder! - videoTracks.length
              if (insertIdx < 0) insertIdx = 0
              if (insertIdx > audioTracks.length) insertIdx = audioTracks.length
              audioTracks.splice(insertIdx, 0, restoredTrack)
            }

            const newTracks = [...videoTracks, ...audioTracks]

            // 恢复轨道上的模块
            const restoredModules = action.previousModules || []

            return {
              tracks: normalizeTrackOrder(newTracks),
              modules: [...state.modules, ...restoredModules],  // 恢复模块！
              undoStack: newUndoStack,
              redoStack: [...state.redoStack, action],
            }
          })
        }
        // TODO: MOVE_MODULE 撤销支持
      },

      redo: () => {
        const state = get()
        if (state.redoStack.length === 0) return

        const action = state.redoStack[state.redoStack.length - 1]
        const newRedoStack = state.redoStack.slice(0, -1)

        // 执行重做操作（与撤销相反）
        if (action.type === 'ADD_MODULE' && action.previousState && action.previousTrackId !== undefined && action.previousIndex !== undefined) {
          // 重做添加 = 恢复模块到原位置
          set((state) => {
            const trackModules = state.modules.filter(m => m.trackId === action.previousTrackId)
            const otherModules = state.modules.filter(m => m.trackId !== action.previousTrackId)

            // 在原位置插入模块
            trackModules.splice(action.previousIndex!, 0, action.previousState!)

            return {
              modules: [...otherModules, ...trackModules],
              undoStack: [...state.undoStack, action],
              redoStack: newRedoStack,
            }
          })
        } else if (action.type === 'REMOVE_MODULE') {
          // 重做删除 = 删除模块
          set((state) => ({
            modules: state.modules.filter((m) => m.id !== action.moduleId),
            undoStack: [...state.undoStack, action],
            redoStack: newRedoStack,
          }))
        } else if (action.type === 'UPDATE_MODULE') {
          // 重做更新（需要当前状态）
          set((state) => {
            const module = state.modules.find(m => m.id === action.moduleId)
            if (!module || !action.previousState) return state
            return {
              modules: state.modules.map((m) =>
                m.id === action.moduleId ? action.previousState! : m
              ),
              undoStack: [...state.undoStack, action],
              redoStack: newRedoStack,
            }
          })
        } else if (action.type === 'UPDATE_MODULE_PROPERTY' && action.propertyPath && action.newValue !== undefined) {
          // 重做属性更新 = 应用新值
          set((state) => {
            const module = state.modules.find(m => m.id === action.moduleId)
            if (!module) return state
            const newProperties = { ...module.properties }
            setNestedValue(newProperties, action.propertyPath!, action.newValue)  // 使用新值！
            return {
              modules: state.modules.map(m => m.id === action.moduleId ? { ...m, properties: newProperties } : m),
              undoStack: [...state.undoStack, action],
              redoStack: newRedoStack
            }
          })
        } else if (action.type === 'ADD_TRACK' && action.previousTrackState) {
          // 重做添加轨道 = 恢复轨道
          set((state) => {
            const newTracks = [...state.tracks, action.previousTrackState!]
            // 按类型排序
            newTracks.sort((a, b) => {
              if (a.type !== b.type) {
                return a.type === 'video' ? -1 : 1
              }
              return a.order - b.order
            })
            return {
              tracks: normalizeTrackOrder(newTracks),
              undoStack: [...state.undoStack, action],
              redoStack: newRedoStack,
            }
          })
        } else if (action.type === 'REMOVE_TRACK' && action.trackId) {
          // 重做删除轨道 = 删除轨道
          set((state) => ({
            tracks: normalizeTrackOrder(state.tracks.filter(t => t.id !== action.trackId)),
            undoStack: [...state.undoStack, action],
            redoStack: newRedoStack,
          }))
        }
        // TODO: MOVE_MODULE 重做支持
      },

      clearUndoStack: () => {
        set({
          undoStack: [],
          redoStack: [],
        })
      },
    }),
    { name: 'TimelineStore' }
  )
)
