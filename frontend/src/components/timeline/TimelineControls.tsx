import React from 'react'
import { useTimelineStore } from '@/store/timelineStore'
import './TimelineControls.css'

export const TimelineControls: React.FC = () => {
  const project = useTimelineStore((state) => state.project)
  const tracks = useTimelineStore((state) => state.tracks)
  const addTrack = useTimelineStore((state) => state.addTrack)

  const handleAddTrack = (type: 'video' | 'audio') => {
    const nextOrder = tracks.length
    addTrack({
      projectId: project.id,
      type,
      name: `${type === 'audio' ? '音频' : '视频'}轨道 ${tracks.filter((t) => t.type === type).length + 1}`,
      order: nextOrder,
      locked: false,
      muted: false,
      visible: true,
      height: type === 'audio' ? 90 : 120,
      color: type === 'audio' ? '#5c6ac4' : '#7bdcb5',
    })
  }

  return (
    <div className="timeline-controls">
      <div className="control-group">
        <button type="button" className="control-button" disabled>
          ▶ 播放
        </button>
        <button type="button" className="control-button" disabled>
          ❚❚ 暂停
        </button>
      </div>
      <div className="control-group track-group">
        <span className="control-label">轨道管理</span>
        <button
          type="button"
          className="control-button primary"
          onClick={() => handleAddTrack('video')}
        >
          + 视频轨道
        </button>
        <button
          type="button"
          className="control-button"
          onClick={() => handleAddTrack('audio')}
        >
          + 音频轨道
        </button>
        <span className="track-count">当前轨道：{tracks.length}</span>
      </div>
    </div>
  )
}

