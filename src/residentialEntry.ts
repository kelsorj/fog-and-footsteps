// For a small residential parcel, assume a common entrance. Parcel
// boundaries and the adjacent street constrain its likely location.
import { storyRows } from './roofTones'
import { blockingRoofs } from './wallClearance'
import type { Batch, Point, Wall } from './geometry'

export function wallColumns(length: number) {
  return Math.min(24, Math.max(1, Math.round(length / 2.85)))
}

// The low byte is the one-based wall index. Reject stale records on a
// split ring or when the frontage has changed width since the survey.
export function entryBay(code: number, ring: Point[]) {
  if (!code || (code >>> 24) !== ring.length) return
  const edge = (code & 255) - 1
  const bay = (code >>> 8) & 255, count = (code >>> 16) & 255
  if (edge < 0 || edge >= ring.length || bay >= count) return
  const a = ring[edge], b = ring[(edge + 1) % ring.length]
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  if (length >= 3.4 && wallColumns(length) === count) return { edge, bay }
}

// Do not remove the existing entrances if a steep grade or a neighboring
// building would hide the proposed door. Use the same floor spacing as
// the renderer. The grade at the center of a long wall is not its sill.
export function streetEntry(b: Batch, code: number, p: Point[], top: number, stories: number,
                            clearance: Uint32Array, id: string) {
  const layout = entryBay(code, p)
  if (!layout) return
  const { edge, bay } = layout
  const [x, z] = p[edge], [a, c] = p[(edge + 1) % p.length]
  const dx = a - x, dz = c - z
  const len = Math.hypot(dx, dz)
  const cols = wallColumns(len)
  const t = (bay + 0.5) / cols
  // The door is level. Span the whole landing so its lower corner
  // reaches the ground and its upper corner clears the sidewalk.
  let low = Infinity, high = -Infinity
  const cx = x + t * dx - 0.15 * dz / len
  const cz = z + t * dz + 0.15 * dx / len
  for (let j = -4; j <= 4; j++) {
    const offset = 0.675 * j / (4 * len)
    const y = b.at(cx + offset * dx, cz + offset * dz)
    low = Math.min(low, y)
    high = Math.max(high, y)
  }
  const sill = high + 0.035
  const mid = b.at((a + x) / 2, (c + z) / 2)
  const ceiling = mid + (top - mid) / storyRows(stories, top - mid)
  if (!Number.isFinite(ceiling - sill) || high - low > 0.42 || ceiling - sill < 2.13) return
  if (low < (blockingRoofs(clearance, id, edge, cols)?.[bay] ?? -Infinity)) return
  return { ...layout, low, sill }
}

// Estimated paint and inset panel colors. Use the building ID independently
// of the window seed so the other walls keep the same finishes on reload.
const doors = [
  [0x314841, 0x243932], [0x874138, 0x6c2e2b], [0x35465a, 0x233444], [0x78503b, 0x583523],
  [0xccc4ae, 0xafa793], [0x4a6363, 0x324b4d], [0x59433a, 0x3f2c27], [0x424448, 0x2f3034],
]

export function residentialDoor(w: Wall, u: number, y: number, ceiling: number, trim: number, id: string, low = y) {
  // On a hill the grade at the first bay can differ appreciably from
  // the wall midpoint. Fit a threshold and a lintel below the next floor.
  const h = Math.min(2.31, ceiling - y - 0.17)
  if (h < 1.95) return false
  const style = Math.imul(+id, 0x9e3779b1) >>> 28
  const [paint, panel] = doors[style >> 1]
  w.ledge(trim, u, y + h / 2 - 0.09, 1.32, h + 0.23, 0.14, 0.074)
  w.face('flat', paint, u - 0.54, y - 0.16, 1.08, h + 0.11, 0.155)
  w.ledge(trim, u, y + h + 0.04, 1.53, 0.13, 0.31, 0.14)
  const depth = y - low + 0.22
  w.ledge(0x988c7c, u, y + 0.045 - depth / 2, 1.35, depth, 0.3, 0.15)
  for (const sign of [-1, 1]) {
    const center = u + sign * 0.224
    w.face('flat', panel, center - 0.18, y + 0.19, 0.36, 0.68, 0.17)
    if (style & 1) {
      w.face('flat', panel, center - 0.18, y + 1.05, 0.36, h - 1.85, 0.17)
      w.face('flat', 0x556f79, center - 0.2, y + h - 0.66, 0.4, 0.45, 0.17)
    } else {
      w.face('flat', 0x76909a, center - 0.2, y + 1.16, 0.4, h - 1.39, 0.17)
    }
  }
  w.ledge(0xc5ad74, u + 0.42, y + 1, 0.08, 0.11, 0.1, 0.19)
  return true
}
