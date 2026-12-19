import type { Rect, Wall } from './geometry'

// The floor grid is level along a wall, but the sidewalk isn't. Probe
// just outside the plaster at both jambs and at the center of the bay.
function grade(w: Wall, u: number) {
  return w.b.at(w.x + w.dx * u - w.dz * 0.15, w.z + w.dz * u + w.dx * 0.15)
}

export type Threshold = { bay: number; low: number; sill: number; height: number; half: number }

export function fitThreshold(
  w: Wall,
  columns: number,
  floor: number,
  ceiling: number,
  blocked?: Float64Array,
  singleLevel = false,
): Threshold | undefined {
  // Only replace a procedural doorway. A shared wall whose original
  // first bay was already hidden should not acquire a new entrance.
  if (blocked && floor < blocked[0]) return
  const pitch = w.len / columns
  for (const half of [0.68, 0.5]) {
    for (let bay = 0; bay < columns; bay++) {
      const u = pitch * (bay + 0.5)
      const left = grade(w, u - half)
      const right = grade(w, u + half)
      const center = grade(w, u)
      const low = Math.min(left, right, center)
      const high = Math.max(left, right, center)
      if (blocked && low < blocked[bay]) continue
      // Do not build a high plinth on the downhill side or squeeze a
      // doorway underneath an upper window. Try the next clear bay.
      if (high - low > 0.39) continue
      const sill = high + 0.045
      const height = Math.min(2.37, ceiling - sill - 0.18)
      // Only low outbuildings can use a short service door. Try every
      // full-size bay before narrowing the frame on a slope.
      const service = half === 0.5 && singleLevel && ceiling - floor < 2.6
      if (height >= (service ? 1.7 : 1.95)) return { bay, low, sill, height, half }
    }
  }
}

export function framedEntry(w: Wall, u: number, fit: Threshold, trim: number, variant: Rect) {
  const { low, sill, height, half } = fit
  const width = half * 2
  const sillDepth = sill - low + 0.14
  w.ledge(0x978e81, u, sill - sillDepth / 2, width + 0.12, sillDepth, 0.35, 0.15)
  w.ledge(trim, u, sill + height / 2, width + 0.02, height, 0.16, 0.065)
  w.face('flat', 0x414846, u - half * 0.82, sill, width * 0.82, height - 0.09, 0.15)
  w.face(
    'glass',
    0xcbbba5,
    u - half * 0.63,
    sill + height * 0.44,
    width * 0.63,
    height * 0.45,
    0.163,
    variant,
  )
  w.ledge(trim, u, sill + height + 0.04, width + 0.32, 0.15, 0.4, 0.13)
  w.ledge(0xb9a17c, u + half * 0.65, sill + height * 0.38, 0.089, 0.11, 0.095, 0.193)
}

export function windowSill(w: Wall, u: number, width: number, bottom: number) {
  const half = width / 2 + 0.105
  let high = Math.max(grade(w, u - half), grade(w, u), grade(w, u + half))
  if (high + 0.58 < bottom) return bottom
  // A terrain grid seam can place a ridge between the middle and jamb.
  for (let j = 1; j < 4; j++) {
    const du = (j * half) / 4
    high = Math.max(high, grade(w, u - du), grade(w, u + du))
  }
  return Math.max(bottom, high + 0.18)
}
