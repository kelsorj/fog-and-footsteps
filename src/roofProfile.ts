import type { Batch, Building, Elevation, Point, V } from './geometry'

// Coordinates use game x/z and height above the common eave. The survey
// splits each outline at the measured ridge, preserving concave setbacks.
export type RoofProfile = {
  kind: 'gable' | 'hip'
  eave: number
  points: V[]
  faces: [number, number, number][]
  edges: [number, number][]
}

export function fitsRoof(shape: RoofProfile, p: Point[], grade: number[]) {
  if (shape.eave < Math.max(...grade) + 2.1 || Math.min(...grade) <= 0) return false
  return p.every(([x, z]) => shape.points.some(([a, , b]) => a === x && b === z))
}

export function pitchedRoof(b: Batch, shape: RoofProfile, color: number | V, wall: number | V, trim: number) {
  const base = shape.eave
  const points: V[] = shape.points.map(([x, rise, z]) => [x, base + rise, z])
  const uv: Point[] = points.map(([x, , z]) => [x / 6, z / 6])
  for (const [i, j, k] of shape.faces) {
    b.triangle('roof', color, points[i], points[j], points[k], [uv[i], uv[j], uv[k]])
  }
  // Fill from the last full story to the sloping edge. A hip may also
  // expose a short return where the building steps back from the street.
  for (const [i, j] of shape.edges) {
    const a = points[i], c = points[j]
    const foot: V = [a[0], base, a[2]]
    const end: V = [c[0], base, c[2]]
    const dx = c[0] - a[0], dz = c[2] - a[2]
    const length = Math.hypot(dx, dz)
    const u = length / 5, v = (a[1] - base) / 5, w = (c[1] - base) / 5
    if (w > 0) b.triangle('stucco', wall, foot, end, c, [[0, 0], [u, 0], [u, w]])
    if (v > 0) b.triangle('stucco', wall, foot, c, a, [[0, 0], [u, w], [0, v]])
    if (length < 0.15 || Math.max(a[1], c[1]) < base + 0.15) continue
    // Tie the sloped fascia to the trim below the eaves.
    const offset = ([x, y, z]: V, drop: number): V =>
      [x - dz * 0.06 / length, y - drop, z + dx * 0.06 / length]
    const left = offset(a, 0), right = offset(c, 0)
    b.quad('flat', trim, offset(a, 0.14), offset(c, 0.14), right, left)
    b.quad('flat', trim, left, right, c, a)
  }
}

// Check the source ring and original top before applying an absolute
// elevation. The terrain varies around a building, especially on hills.
export function setFlatRoof(lot: Building, level: number[], ground: Elevation) {
  const [x, z, sides, original, top] = level
  if (lot.p.length !== sides || lot.p[0][0] !== x || lot.p[0][1] !== z || lot.top !== original) return
  const heights = lot.p.map(([a, b]) => ground.at(a, b))
  const high = Math.max(...heights)
  const old = Math.max(high + 2, heights.reduce((a, b) => a + b, 0) / sides + lot.top - lot.base)
  if (Math.min(...heights) <= 0 || !(top > high + 2.6 && Math.abs(top - old) <= 6)) return
  lot.top = top
  lot.absoluteRoof = true
}
