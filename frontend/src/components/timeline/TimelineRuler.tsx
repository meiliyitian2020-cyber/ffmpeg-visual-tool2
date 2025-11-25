import React from 'react'
import './TimelineRuler.css'

interface TimelineRulerProps {
  startTime: number
  endTime: number
  zoom: number
  currentTime: number
  snapPoints?: number[]
  onTimeClick?: (time: number) => void
}

export const TimelineRuler: React.FC<TimelineRulerProps> = ({
  startTime,
  endTime,
  zoom,
  currentTime,
  snapPoints = [],
  onTimeClick,
}) => {
  // TODO: 实现时间标尺渲染
  return (
    <div className="timeline-ruler" onClick={(e) => {
      // TODO: 处理点击，转换为时间
      if (onTimeClick) {
        // onTimeClick(calculatedTime)
      }
    }}>
      <div className="timeline-ruler-content">
        {/* TODO: 渲染时间刻度 */}
        <span>时间标尺（待实现）</span>
      </div>
    </div>
  )
}

