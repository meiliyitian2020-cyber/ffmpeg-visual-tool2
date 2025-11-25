import React from 'react'
import { TimelineRuler } from './TimelineRuler'
import { TimelineControls } from './TimelineControls'
import { useTimelineStore } from '@/store/timelineStore'
import './TimelineHeader.css'

export const TimelineHeader: React.FC = () => {
  const undo = useTimelineStore((state) => state.undo)
  const redo = useTimelineStore((state) => state.redo)
  const canUndo = useTimelineStore((state) => state.undoStack.length > 0)
  const canRedo = useTimelineStore((state) => state.redoStack.length > 0)

  // TODO: 从 store 获取时间线状态
  const startTime = 0
  const endTime = 60
  const zoom = 10
  const currentTime = 0

  return (
    <div className="timeline-header">
      <div className="timeline-header-actions">
        <button
          className="undo-btn"
          onClick={undo}
          disabled={!canUndo}
          title="撤销 (Ctrl+Z)"
          aria-label="撤销"
        >
          ↶
        </button>
        <button
          className="redo-btn"
          onClick={redo}
          disabled={!canRedo}
          title="重做 (Ctrl+Shift+Z)"
          aria-label="重做"
        >
          ↷
        </button>
      </div>
      <TimelineRuler
        startTime={startTime}
        endTime={endTime}
        zoom={zoom}
        currentTime={currentTime}
      />
      <TimelineControls />
    </div>
  )
}

