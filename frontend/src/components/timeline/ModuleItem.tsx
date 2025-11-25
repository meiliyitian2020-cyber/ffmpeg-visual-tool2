import React from 'react'
import { useDrag } from 'react-dnd'
import { useTimelineStore } from '@/store/timelineStore'
import { ModuleItemContent } from './ModuleItemContent'
import type { Module } from '@/types/timeline'
import './ModuleItem.css'

interface ModuleItemProps {
  module: Module
}

export const ModuleItem: React.FC<ModuleItemProps> = ({ module }) => {
  const selectedModuleIds = useTimelineStore((state) => state.selection.moduleIds)
  const selectModule = useTimelineStore((state) => state.selectModule)
  const removeModule = useTimelineStore((state) => state.removeModule)
  const modules = useTimelineStore((state) => state.modules)
  const tracks = useTimelineStore((state) => state.tracks)

  const isSelected = selectedModuleIds.includes(module.id)

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'MODULE',
    item: { type: 'EXISTING_MODULE', id: module.id, moduleType: module.type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [module.id, module.type])

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    selectModule(module.id, e.ctrlKey || e.metaKey)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    removeModule(module.id)
  }

  // 计算宽度
  const width = React.useMemo(() => {
    if (module.properties.alignment) {
      const { targetModuleIds } = module.properties.alignment
      const targetModules = modules.filter(m => targetModuleIds.includes(m.id))

      if (targetModules.length === 0) {
        return module.visualLengthPx || 150
      }

      // 计算目标模块的总宽度，包括模块之间的间隙
      const GAP = 2
      const totalWidth = targetModules.reduce((sum, m) => sum + (m.visualLengthPx || 150), 0)
      // 添加模块之间的间隙（n个模块有n-1个间隙）
      const gaps = (targetModules.length - 1) * GAP

      return totalWidth + gaps
    }
    return module.visualLengthPx || 150
  }, [module.properties.alignment, module.visualLengthPx, modules])

  // 计算位置偏移
  const positionOffset = React.useMemo(() => {
    const GAP = 2
    const PADDING_LEFT = 10

    // 如果模块设置了对齐，位置由对齐目标决定
    if (module.properties.alignment) {
      const { targetTrackId, targetModuleIds } = module.properties.alignment
      if (!targetModuleIds || targetModuleIds.length === 0) return PADDING_LEFT

      // 获取目标轨道的所有模块
      const targetTrackModules = modules
        .filter(m => m.trackId === targetTrackId)
        .sort((a, b) => modules.indexOf(a) - modules.indexOf(b))

      // 找到第一个目标模块的索引
      const firstTargetIndex = targetTrackModules.findIndex(m => targetModuleIds.includes(m.id))
      if (firstTargetIndex === -1) return PADDING_LEFT

      // 计算前面所有模块的总宽度 + gap
      let offset = PADDING_LEFT
      for (let i = 0; i < firstTargetIndex; i++) {
        offset += (targetTrackModules[i].visualLengthPx || 150)
        if (i < firstTargetIndex - 1 || firstTargetIndex > 0) {
          offset += GAP
        }
      }
      return offset
    }

    // 非对齐模块：按顺序计算每个模块的结束位置
    const currentTrackModules = modules
      .filter(m => m.trackId === module.trackId)
      .sort((a, b) => modules.indexOf(a) - modules.indexOf(b))

    const currentIndex = currentTrackModules.findIndex(m => m.id === module.id)
    if (currentIndex === -1) return PADDING_LEFT
    if (currentIndex === 0) return PADDING_LEFT

    // 递归计算前一个模块的结束位置
    function getModuleEndPosition(moduleIndex: number): number {
      if (moduleIndex < 0) return PADDING_LEFT

      const mod = currentTrackModules[moduleIndex]

      // 计算这个模块的起始位置
      let startPos: number
      if (mod.properties.alignment) {
        // 对齐模块：根据目标轨道计算
        const { targetTrackId, targetModuleIds } = mod.properties.alignment
        if (targetTrackId && targetModuleIds && targetModuleIds.length > 0) {
          const targetTrackModules = modules
            .filter(m => m.trackId === targetTrackId)
            .sort((a, b) => modules.indexOf(a) - modules.indexOf(b))

          const firstTargetIndex = targetTrackModules.findIndex(m => targetModuleIds.includes(m.id))
          if (firstTargetIndex >= 0) {
            startPos = PADDING_LEFT
            for (let i = 0; i < firstTargetIndex; i++) {
              startPos += (targetTrackModules[i].visualLengthPx || 150) + GAP
            }
          } else {
            startPos = getModuleEndPosition(moduleIndex - 1) + GAP
          }
        } else {
          startPos = getModuleEndPosition(moduleIndex - 1) + GAP
        }
      } else {
        // 非对齐模块：紧跟前一个模块
        startPos = getModuleEndPosition(moduleIndex - 1) + GAP
      }

      // 计算这个模块的宽度
      let modWidth = mod.visualLengthPx || 150
      if (mod.properties.alignment) {
        const { targetModuleIds } = mod.properties.alignment
        const targetModules = modules.filter(m => targetModuleIds && targetModuleIds.includes(m.id))
        if (targetModules.length > 0) {
          const totalWidth = targetModules.reduce((sum, m) => sum + (m.visualLengthPx || 150), 0)
          const gaps = (targetModules.length - 1) * GAP
          modWidth = totalWidth + gaps
        }
      }

      return startPos + modWidth
    }

    return getModuleEndPosition(currentIndex - 1) + GAP
  }, [module.properties.alignment, module.trackId, module.id, modules])

  return (
    <div
      ref={drag}
      className={`module-item ${isSelected ? 'selected' : ''} ${module.type === 'placeholder' ? 'placeholder' : ''}`}
      style={{
        width,
        opacity: isDragging ? 0.5 : 1,
        cursor: 'move',
        flexShrink: 0,
        position: 'absolute',
        left: `${positionOffset}px`,
      }}
      onClick={handleClick}
    >
      <button
        className="module-delete-btn"
        onClick={handleDelete}
        title="删除模块"
        aria-label="删除模块"
      >
        ×
      </button>
      <ModuleItemContent module={module} />
    </div>
  )
}
