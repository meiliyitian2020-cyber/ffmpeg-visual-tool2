import React from 'react'
import './TimelinePlayhead.css'

interface TimelinePlayheadProps {
  currentTime?: number
}

export const TimelinePlayhead: React.FC<TimelinePlayheadProps> = ({ currentTime = 0 }) => {
  // TODO: 实现播放头位置计算和渲染
  return (
    <div className="timeline-playhead" style={{ left: 0 }}>
      <div className="playhead-line" />
      <div className="playhead-handle" />
    </div>
  )
}

