// Equirectangular, image centre = compass bearing. The game's +X axis is 9.04°
// north of east. Return texture UVs with a bottom-left origin, unwrapped in U.
export type CameraPose = {
  x: number
  y: number
  z: number
  heading: number
  grade?: [number, number]
  frame?: number[]
  lens?: { type: 'perspective' | 'fisheye'; parameters: number[]; aspect: number }
}
export function projectPhoto(camera: CameraPose, x: number, y: number, z: number): [number, number] {
  let dx = x - camera.x,
    dy = y - camera.y,
    dz = z - camera.z
  const r = camera.frame
  if (r) {
    const right = r[0] * dx + r[1] * dy + r[2] * dz
    const down = r[3] * dx + r[4] * dy + r[5] * dz
    const forward = r[6] * dx + r[7] * dy + r[8] * dz
    if (camera.lens) {
      // OpenSfM normalizes the longest image dimension to one.
      if (forward <= 0) return [NaN, NaN]
      const {
        type,
        parameters: [f, k1, k2],
        aspect,
      } = camera.lens
      const radius = Math.hypot(right, down) / forward
      const r = type === 'fisheye' ? Math.atan(radius) : radius
      const factor = f * (1 + k1 * r ** 2 + k2 * r ** 4) * (radius ? r / radius : 1)
      if (1 + 3 * k1 * r ** 2 + 5 * k2 * r ** 4 <= 0) return [NaN, NaN]
      return [
        0.5 + (factor * right * Math.max(1, 1 / aspect)) / forward,
        0.5 - (factor * down * Math.max(1, aspect)) / forward,
      ]
    }
    return [
      0.5 + Math.atan2(right, forward) / (2 * Math.PI),
      0.5 - Math.atan2(down, Math.hypot(right, forward)) / Math.PI,
    ]
  }
  // A rigid roof-mounted camera pitches with the road. Rotate the world ray
  // into the camera's tilted frame before calculating longitude and latitude.
  if (camera.grade) {
    const [gx, gz] = camera.grade
    const c = 1 / Math.sqrt(1 + gx * gx + gz * gz),
      slope = dx * gx + dz * gz
    const offset = c * (dy - (c * slope) / (1 + c))
    dx += gx * offset
    dz += gz * offset
    dy = c * (dy - slope)
  }
  return [
    0.5 + Math.atan2(dz, dx) / (2 * Math.PI) - (camera.heading - 80.96) / 360,
    0.5 + Math.atan2(dy, Math.hypot(dx, dz)) / Math.PI,
  ]
}
