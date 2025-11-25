import React, { useEffect } from 'react'
import { TimelineHeader } from './TimelineHeader'
import { TimelineViewport } from './TimelineViewport'
import { useTimelineStore } from '@/store/timelineStore'
import './TimelineWorkspace.css'

export const TimelineWorkspace: React.FC = () => {
  const selectedModuleIds = useTimelineStore((state) => state.selection.moduleIds)
  const removeModule = useTimelineStore((state) => state.removeModule)
  const undo = useTimelineStore((state) => state.undo)
  const redo = useTimelineStore((state) => state.redo)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 如果焦点在输入框或文本区域，不处理快捷键
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return
      }

      // Ctrl+Z 撤销
      if (e.ctrlKey && !e.shiftKey && e.key === 'z') {
        e.preventDefault()
        undo()
        return
      }

      // Ctrl+Shift+Z 重做
      if (e.ctrlKey && e.shiftKey && e.key === 'Z') {
        e.preventDefault()
        redo()
        return
      }

      // Delete 或 Backspace 键删除选中的模块
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        if (selectedModuleIds.length > 0) {
          selectedModuleIds.forEach((moduleId) => {
            removeModule(moduleId)
          })
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedModuleIds, removeModule, undo, redo])

  return (
    <div className="timeline-workspace">
      <TimelineHeader />
      <TimelineViewport />
    </div>
  )
}

