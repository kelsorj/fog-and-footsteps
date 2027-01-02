import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const royalBlue = '0084604'
const terracottaGable = '0137124'

const lots = new Map<string, LotMeta>([
  [royalBlue, { anchor: -9321.74, count: 6, base: 9.5, top: 15.56 }],
  [terracottaGable, { anchor: -9361.41, count: 4, base: 7.38, top: 16.06 }],
])

export const sunsetPair03002Site = (id: string) => lots.has(id)

function buildRoyalBlue(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing long street front: p[4] (-9305.81,4180.78) on left (east) -> p[5] (-9320.98,4179.16) on right (west)
  const wall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x1c4578
  const darkPaint = 0x163660
  const trim = 0xdce2e8

  shell(b, parts, p, lo, eave, paint, darkPaint)

  // Flat parapet with slight pitched trim strip and raised chimney block on the far right (west) corner
  wall.ledge(0x3a4859, wall.len * 0.44, eave + 0.08, wall.len * 0.88, 0.22, 0.2, 0.03)
  const ch = panel(wall, wall.len - 1.35, wall.len - 0.08, 0.025)
  b.quad('flat', paint, ch.pt(0, eave, 0), ch.pt(ch.len, eave, 0), ch.pt(ch.len, eave + 0.95, 0), ch.pt(0, eave + 0.95, 0))
  ch.ledge(trim, ch.len / 2, eave + 0.96, ch.len + 0.08, 0.08, 0.16, 0.02)

  if (!near) return
  const L = wall.len

  // Two white garage doors on the left
  wall.face('flat', trim, 0.65, floor, 2.35, 2.22, 0.035)
  wall.face('flat', 0xcad0d6, 0.72, floor + 0.04, 2.21, 2.12, 0.045)
  wall.face('flat', trim, 3.35, floor, 2.35, 2.22, 0.035)
  wall.face('flat', 0xcad0d6, 3.42, floor + 0.04, 2.21, 2.12, 0.045)

  // Upper left window above first garage
  windowPane(wall, 1.82, floor + 3.02, 1.28, 1.32, 2, 0.03, trim)

  // Center recessed entry with white grille gate & upper window above
  const entryU = L * 0.49
  wall.face('flat', 0x101c2d, entryU - 0.75, floor, 1.5, 2.28, 0.02)
  wall.face('flat', 0xd5dbe0, entryU - 0.05, floor, 0.78, 2.18, 0.035)
  // White horizontal security grille bars across the left half of entry
  for (let y = floor + 0.25; y < floor + 2.2; y += 0.28) {
    wall.ledge(trim, entryU - 0.4, y, 0.72, 0.03, 0.03, 0.05)
  }
  windowPane(wall, entryU - 0.18, floor + 3.0, 1.05, 1.38, 1, 0.03, trim)

  // Large 3-part picture window with bottom transom on upper right-center
  const picU = L * 0.67
  windowPane(wall, picU, floor + 2.86, 2.55, 1.72, 3, 0.03, trim)
  wall.face('flat', trim, picU - 1.275, floor + 3.3, 2.55, 0.07, 0.055)

  // Two small square white-trimmed windows on lower right
  windowPane(wall, L * 0.67, floor + 1.15, 0.88, 0.76, 1, 0.03, trim)
  windowPane(wall, L * 0.81, floor + 1.15, 0.88, 0.76, 1, 0.03, trim)
}

function buildTerracottaGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: p[2] (-9373.58,4296.68) on left (north) -> p[3] (-9374.95,4303.62) on right (south)
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x6f473e
  const trim = 0xdce1e6

  shell(b, parts, p, lo, eave, paint, 0x56362f)

  // Left half flat eave; right half rises into a crisp triangular gable
  const split = wall.len * 0.48
  const gp = panel(wall, split, wall.len, 0.025)
  const gl = gp.len
  const peak = eave + 1.18
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0x8e6b62, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03), gp.pt(0, eave + 0.09, 0.03))
  b.quad('flat', 0x8e6b62, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.09, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03))

  // Subtle vertical corner trim separating left and right bays
  wall.ledge(0xc4b8b2, split, (floor + eave) / 2, 0.08, eave - floor, 0.06, 0.035)
  // Dark low awning overhang above ground-floor left entry/window
  wall.ledge(0x282627, split / 2, floor + 2.48, split - 0.1, 0.24, 0.34, 0.08)

  if (!near) return
  const leftU = split * 0.52
  const rightU = (split + wall.len) / 2

  // Left bay: 3rd & 2nd floor white-trimmed square windows
  windowPane(wall, leftU, floor + 6.08, 1.38, 1.36, 2, 0.03, trim)
  windowPane(wall, leftU, floor + 3.45, 1.38, 1.36, 2, 0.03, trim)
  // Left ground: white entry door far left + wide horizontal window
  wall.face('flat', 0xd8dde2, 0.34, floor, 0.9, 2.08, 0.04)
  windowPane(wall, split * 0.65, floor + 0.95, 1.65, 1.12, 2, 0.03, trim)

  // Right bay: 3rd & 2nd floor windows with lower transom bar
  windowPane(wall, rightU, floor + 5.95, 1.32, 1.56, 2, 0.03, trim)
  wall.face('flat', trim, rightU - 0.66, floor + 6.32, 1.32, 0.06, 0.055)
  windowPane(wall, rightU, floor + 3.32, 1.32, 1.56, 2, 0.03, trim)
  wall.face('flat', trim, rightU - 0.66, floor + 3.69, 1.32, 0.06, 0.055)
  // Right ground: dark recessed garage/utility opening with white trim frame
  wall.face('flat', trim, rightU - 0.88, floor, 1.76, 2.18, 0.03)
  wall.face('flat', 0x161414, rightU - 0.8, floor, 1.6, 2.1, 0.045)
}

export function sunsetPair03002(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === royalBlue) buildRoyalBlue(b, lot, parts, near)
  else if (lot.id === terracottaGable) buildTerracottaGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
