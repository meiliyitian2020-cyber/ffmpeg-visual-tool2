import React from 'react'
import clsx from 'clsx'
import { useTimelineStore } from '@/store/timelineStore'
import { useDebugStore } from '@/store/debugStore'
import type { Track } from '@/types/timeline'
import './TrackHeader.css'

interface TrackHeaderProps {
  track: Track
  isFirstOfType: boolean
  isLastOfType: boolean
}

export const TrackHeader: React.FC<TrackHeaderProps> = ({ track, isFirstOfType, isLastOfType }) => {
  const selectTrack = useTimelineStore((state) => state.selectTrack)
  const removeTrack = useTimelineStore((state) => state.removeTrack)
  const reorderTrack = useTimelineStore((state) => state.reorderTrack)
  const tracks = useTimelineStore((state) => state.tracks)
  const selectedTrackIds = useTimelineStore((state) => state.selection.trackIds)

  const isSelected = selectedTrackIds.includes(track.id)

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation()
    selectTrack(track.id, e.ctrlKey || e.metaKey)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (tracks.length <= 1) return
    removeTrack(track.id)
  }

  const handleMove = (direction: 'up' | 'down') => (e: React.MouseEvent) => {
    e.stopPropagation()
    const newOrder = direction === 'up' ? track.order - 1 : track.order + 1
    useDebugStore.getState().addLog('TrackHeader: handleMove', {
      trackId: track.id,
      direction,
      currentOrder: track.order,
      newOrder
    }, 'info')
    reorderTrack(track.id, newOrder)
  }

  return (
    <div
      className={clsx('track-header', { selected: isSelected })}
      onClick={handleSelect}
    >
      <div className="track-info">
        <span className="track-name">{track.name || '未命名轨道'}</span>
        <span className="track-type">{track.type}</span>
      </div>
      <div className="track-header-actions">
        <button
          type="button"
          className="track-action-button"
          onClick={handleMove('up')}
          disabled={isFirstOfType}
          title="上移轨道"
        >
          ↑
        </button>
        <button
          type="button"
          className="track-action-button"
          onClick={handleMove('down')}
          disabled={isLastOfType}
          title="下移轨道"
        >
          ↓
        </button>
        <button
          type="button"
          className="track-action-button danger"
          onClick={handleDelete}
          disabled={tracks.length <= 1}
          title="删除轨道"
        >
          ✕
        </button>
      </div>
    </div>
  )
}

