import React, { useRef } from 'react'
import { useDrop } from 'react-dnd'
import { useTimelineStore } from '@/store/timelineStore'
import { ModuleItem } from './ModuleItem'
import type { Track, Module } from '@/types/timeline'
import './TrackContent.css'

interface TrackContentProps {
  track: Track
  modules: Module[]
}

export const TrackContent: React.FC<TrackContentProps> = ({ track, modules }) => {
  const handleModuleDrop = useTimelineStore((state) => state.handleModuleDrop)
  const checkTrackCompatibility = useTimelineStore((state) => state.checkTrackCompatibility)
  const containerRef = useRef<HTMLDivElement>(null)

  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: 'MODULE',
    canDrop: (item: any) => {
      return checkTrackCompatibility(item.moduleType, track.type)
    },
    drop: (item: any, monitor) => {
      const clientOffset = monitor.getClientOffset()
      if (!clientOffset || !containerRef.current) return

      const containerRect = containerRef.current.getBoundingClientRect()
      const x = clientOffset.x - containerRect.left

      // 简单的索引计算：假设每个模块宽度固定为 150px
      // 实际上应该遍历子元素计算更精确的位置
      const moduleWidth = 150
      const index = Math.floor(x / moduleWidth)

      handleModuleDrop(item, track.id, index)
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }), [track.id, track.type])

  // 合并 ref
  const setRefs = (element: HTMLDivElement | null) => {
    containerRef.current = element
    drop(element)
  }

  return (
    <div
      ref={setRefs}
      className={`track-content ${isOver && canDrop ? 'drag-over' : ''}`}
      style={{ height: track.height }}
    >
      {modules.map((module) => (
        <ModuleItem key={module.id} module={module} />
      ))}
    </div>
  )
}
