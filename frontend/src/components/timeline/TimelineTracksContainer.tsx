import React from 'react'
import { useTimelineStore } from '@/store/timelineStore'
import { TimelineTrack } from './TimelineTrack'
import './TimelineTracksContainer.css'

export const TimelineTracksContainer: React.FC = () => {
  const tracks = useTimelineStore((state) => state.tracks)
  const modules = useTimelineStore((state) => state.modules)

  const orderedTracks = [...tracks].sort((a, b) => a.order - b.order)

  return (
    <div className="timeline-tracks-container">
      {orderedTracks.length === 0 ? (
        <div className="empty-tracks">
          <p>暂无轨道，点击"添加轨道"开始</p>
        </div>
      ) : (
        orderedTracks.map((track, index) => {
          const tracksOfType = orderedTracks.filter(t => t.type === track.type)
          const indexInType = tracksOfType.findIndex(t => t.id === track.id)
          const isFirstOfType = indexInType === 0
          const isLastOfType = indexInType === tracksOfType.length - 1

          return (
            <TimelineTrack
              key={track.id}
              track={track}
              index={index}
              isFirstOfType={isFirstOfType}
              isLastOfType={isLastOfType}
              modules={modules.filter((m) => m.trackId === track.id)}
            />
          )
        })
      )}
    </div>
  )
}
