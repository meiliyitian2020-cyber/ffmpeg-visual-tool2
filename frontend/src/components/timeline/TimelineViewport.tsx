import React from 'react'
import { TimelineTracksContainer } from './TimelineTracksContainer'
import { TimelinePlayhead } from './TimelinePlayhead'
import './TimelineViewport.css'

export const TimelineViewport: React.FC = () => {
  // TODO: 实现视口滚动和状态管理
  return (
    <div className="timeline-viewport">
      <TimelineTracksContainer />
      <TimelinePlayhead />
    </div>
  )
}

