export function calculateSnap(
  targetTime: number,
  snapPoints: number[],
  threshold: number
): { snapped: boolean; time: number } {
  if (snapPoints.length === 0) {
    return { snapped: false, time: targetTime }
  }

  let nearestPoint = snapPoints[0]
  let minDistance = Math.abs(targetTime - nearestPoint)

  for (const point of snapPoints) {
    const distance = Math.abs(targetTime - point)
    if (distance < minDistance) {
      minDistance = distance
      nearestPoint = point
    }
  }

  if (minDistance < threshold) {
    return { snapped: true, time: nearestPoint }
  }

  return { snapped: false, time: targetTime }
}

