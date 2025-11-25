import { useRef } from 'react'
import { useDrag, useDrop } from 'react-dnd'
import { useTimelineStore } from '@/store/timelineStore'
import { TrackHeader } from './TrackHeader'
import { TrackContent } from './TrackContent'
import type { Track, Module } from '@/types/timeline'
import './TimelineTrack.css'

interface TimelineTrackProps {
  track: Track
  modules: Module[]
  index: number
  isFirstOfType: boolean
  isLastOfType: boolean
}

interface DragItem {
  index: number
  id: string
  type: string
  trackType: string
}

export const TimelineTrack: React.FC<TimelineTrackProps> = ({
  track,
  modules,
  index,
  isFirstOfType,
  isLastOfType
}) => {
  const reorderTrack = useTimelineStore((state) => state.reorderTrack)
  const ref = useRef<HTMLDivElement>(null)

  const [{ isDragging }, drag] = useDrag({
    type: 'TRACK',
    item: { type: 'TRACK', id: track.id, index, trackType: track.type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  })

  const [, drop] = useDrop({
    accept: 'TRACK',
    hover(item: DragItem, monitor) {
      if (!ref.current) {
        return
      }

      // 检查轨道类型是否一致，不一致则不允许拖拽交换
      if (item.trackType !== track.type) {
        return
      }

      const dragIndex = item.index
      const hoverIndex = index

      // Don't replace items with themselves
      if (dragIndex === hoverIndex) {
        return
      }

      // Determine rectangle on screen
      const hoverBoundingRect = ref.current?.getBoundingClientRect()

      // Get vertical middle
      const hoverMiddleY =
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2

      // Determine mouse position
      const clientOffset = monitor.getClientOffset()

      // Get pixels to the top
      const hoverClientY = clientOffset!.y - hoverBoundingRect.top

      // Only perform the move when the mouse has crossed half of the items height
      // When dragging downwards, only move when the cursor is below 50%
      // When dragging upwards, only move when the cursor is above 50%

      // Dragging downwards
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return
      }

      // Dragging upwards
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return
      }

      // Time to actually perform the action
      reorderTrack(item.id, hoverIndex)

      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      item.index = hoverIndex
    },
  })

  drag(drop(ref))

  return (
    <div
      ref={ref}
      className="timeline-track"
      data-track-id={track.id}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <TrackHeader
        track={track}
        isFirstOfType={isFirstOfType}
        isLastOfType={isLastOfType}
      />
      <TrackContent track={track} modules={modules} />
    </div>
  )
}

