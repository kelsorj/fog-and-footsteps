// Distances in world metres. Keep the same screen-relative bearing and
// normalize diagonals on foot and in the air.
export function direction(forward: number, side: number, yaw: number) {
  const n = Math.hypot(forward, side) || 1
  return {
    x: (forward * Math.cos(yaw) - side * Math.sin(yaw)) / n,
    z: (forward * Math.sin(yaw) + side * Math.cos(yaw)) / n,
  }
}

export function overheadHeight(zoom: number, aspect: number) {
  const far = Math.max(0, zoom - 1)
  return zoom * zoom * 293 + zoom * 18 + far ** 3 * Math.max(14000, 15800 / aspect)
}

export function flightSpeed(height: number, fast: boolean) {
  return Math.max(12, Math.min(680, height * 0.46)) * (fast ? 3 : 1)
}
