import type { Viewport } from '@/types/timeline'

export function timeToPixel(time: number, viewport: Viewport): number {
  return (time - viewport.startTime) * viewport.zoom + viewport.scrollX
}

export function pixelToTime(pixel: number, viewport: Viewport): number {
  return (pixel - viewport.scrollX) / viewport.zoom + viewport.startTime
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 100)

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
}

