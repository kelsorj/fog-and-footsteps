import type { Batch, Elevation, Point, V } from './geometry'
import type { Walker } from './physics'

function segments(profiles: number[][][]) {
  return profiles.flatMap((rows) =>
    rows.slice(1).map(([x, z, lo, hi], i) => {
      const [a, b, low, high] = rows[i]
      const dx = x - a,
        dz = z - b,
        length = Math.hypot(dx, dz)
      return { a, b, x, z, low, high, lo, hi, dx, dz, length, first: !i, last: i + 2 === rows.length }
    }),
  )
}

type Segments = ReturnType<typeof segments>
const unit = (n: number) => Math.max(0, Math.min(1, n))
function sample(pieces: Segments, x: number, z: number) {
  let distance = Infinity,
    offset = 0,
    lower = 0,
    upper = 0,
    weight = 0
  for (const p of pieces) {
    if (Math.abs(x - p.a) > 24 || Math.abs(z - p.b) > 24) continue
    const along = ((x - p.a) * p.dx + (z - p.b) * p.dz) / p.length
    const t = unit(along / p.length)
    const u = x - p.a - t * p.dx,
      v = z - p.b - t * p.dz
    const sq = u * u + v * v
    if (sq >= distance) continue
    distance = sq
    offset = (u * p.dz - v * p.dx) / p.length
    lower = p.low + t * (p.lo - p.low)
    upper = p.high + t * (p.hi - p.high)
    // Merge into the continuous terrain beyond each end of the parapet.
    weight = p.first ? unit(1 + along / 4) : p.last ? unit(1 + (p.length - along) / 4) : 1
  }
  return { distance: Math.sqrt(distance), offset, lower, upper, weight }
}

function height(pieces: Segments, x: number, z: number, terrain: number) {
  const { distance, offset, lower, upper, weight } = sample(pieces, x, z)
  const blend = weight * unit((11 - distance) / 4)
  // Spread the last step over the pavement beyond the end of each wall.
  const side = weight < 1 ? unit(0.5 + offset / (6 * (1 - weight))) : Number(offset > 0)
  return terrain + blend * (lower + side * (upper - lower) - terrain)
}

// The normal 5 m grid turns a vertical drop into a ramp across both lanes.
// Subdivide only along the split. Stitch coarse cells to smaller neighbors
// using the same edge vertices, including at streaming tile boundaries.
function surface(
  pieces: Segments,
  terrain: Elevation,
  x: number,
  z: number,
  positions: number[],
  uv: number[],
  indices: number[],
) {
  const vertices = new Map<number, number>()
  function point(u: number, v: number) {
    const code = Math.round((u - x) * 10) + Math.round((v - z) * 10) * 2501
    const existing = vertices.get(code)
    if (existing !== undefined) return existing
    const k = positions.length / 3
    positions.push(u, terrain.at(u, v), v)
    uv.push((u - x) / 250, 1 - (v - z) / 250)
    vertices.set(code, k)
    return k
  }
  const cells = new Map<number, boolean>()
  function divide(u: number, v: number, size: number) {
    const key = (u - x) * 10000 + (v - z) * 10 + size
    const memo = cells.get(key)
    if (memo !== undefined) return memo
    const split = sample(pieces, u + size / 2, v + size / 2).distance < (size === 5 ? 15 : 1.1)
    cells.set(key, split)
    return split
  }
  function cell(u: number, v: number, size = 5): boolean {
    if (size >= 1 && divide(u, v, size)) {
      const d = size / 5
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) cell(u + i * d, v + j * d, d)
      return true
    }
    const left = size >= 1 && divide(u - size, v, size)
    const bottom = size >= 1 && divide(u, v + size, size)
    const right = size >= 1 && divide(u + size, v, size)
    const top = size >= 1 && divide(u, v - size, size)
    if (!left && !bottom && !right && !top) {
      if (size === 5) return false
      const a = point(u, v),
        b = point(u, v + size),
        c = point(u + size, v)
      indices.push(a, b, c, c, b, point(u + size, v + size))
      return true
    }
    const ring: number[] = []
    function edge(a: number, b: number, dx: number, dz: number, split: boolean) {
      const n = split ? 5 : 1
      for (let i = 0; i < n; i++) ring.push(point(a + (dx * i) / n, b + (dz * i) / n))
    }
    edge(u, v, 0, size, left)
    edge(u, v + size, size, 0, bottom)
    edge(u + size, v + size, 0, -size, right)
    edge(u + size, v, -size, 0, top)
    const center = point(u + size / 2, v + size / 2)
    for (let i = 0; i < ring.length; i++) indices.push(center, ring[i], ring[(i + 1) % ring.length])
    return true
  }
  return cell
}

// In the 2016 street views the lower lane has a plain concrete retaining
// face, and a projecting cap and expansion joints follow the upper lane.
function walls(pieces: Segments, batch: Batch, x: number, z: number, player?: Walker) {
  const colliders = []
  for (const p of pieces) {
    const cx = (p.a + p.x) / 2,
      cz = (p.b + p.z) / 2
    if (cx < x || cx >= x + 250 || cz < z || cz >= z + 250) continue
    const yaw = Math.atan2(-p.dz, p.dx)
    const at = (s: number, across: number, rise: number, lower = false): V => {
      const t = s / p.length
      const y = lower ? p.low + t * (p.lo - p.low) : p.high + t * (p.hi - p.high)
      return [
        p.a + t * p.dx + (p.dz / p.length) * across,
        y + rise,
        p.b + t * p.dz - (p.dx / p.length) * across,
      ]
    }
    function strip(width: number, base: number, top: number, color: number, lower = false) {
      const end = p.length + 0.035
      for (const side of [-width, width]) {
        batch.quad(
          'roof',
          color,
          at(-0.035, side, base, lower),
          at(end, side, base, lower),
          at(end, side, top),
          at(-0.035, side, top),
          [0, 0, p.length / 3, (top - base + (lower ? p.high - p.low : 0)) / 3],
        )
      }
      batch.quad(
        'roof',
        color,
        at(-0.035, -width, top),
        at(end, -width, top),
        at(end, width, top),
        at(-0.035, width, top),
        [0, 0, p.length / 3, width / 1.5],
      )
      for (const s of [0, p.length]) {
        batch.quad(
          'flat',
          color,
          at(s, -width, base, lower),
          at(s, width, base, lower),
          at(s, width, top),
          at(s, -width, top),
        )
      }
    }
    strip(0.36, -0.35, 0.71, 0xb1a38f, true)
    strip(0.41, 0.7, 0.82, 0xd9ceb9)
    for (const side of [-0.363, 0.363]) {
      batch.rod(0x746b5f, at(0.07, side, -0.07, side < 0), at(0.07, side, 0.7), 0.035, 'matte', 'box')
    }
    if (player) {
      const low = Math.min(p.low, p.lo) - 0.25,
        high = Math.max(p.high, p.hi) + 0.82
      colliders.push(player.box(cx, (low + high) / 2, cz, p.length + 0.08, high - low, 0.74, yaw))
    }
  }
  return colliders
}

export function splitGrade(profiles: number[][][]) {
  const pieces = segments(profiles)
  return {
    // The 1 m sidewalk grid must not bridge a vertical drop. Clear one
    // full triangle diagonal on each side, leaving the outer curbs intact.
    clearDivider(cut: (a: Point, b: Point, radius: number) => void) {
      for (const p of pieces) cut([p.a, p.b], [p.x, p.z], 1.5)
    },
    height: height.bind(null, pieces),
    walls: walls.bind(null, pieces),
    surface: surface.bind(null, pieces),
  }
}
