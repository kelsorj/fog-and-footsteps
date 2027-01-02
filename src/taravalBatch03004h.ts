import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const charcoalMansard = '0143924'
const taupeClapboard = '0145133'
const oliveHip = '0145485'

const lots = new Map<string, LotMeta>([
  [charcoalMansard, { anchor: -9258.34, count: 6, base: 9.31, top: 15.05 }],
  [taupeClapboard, { anchor: -9265.99, count: 6, base: 9.09, top: 14.71 }],
  [oliveHip, { anchor: -9232.6, count: 6, base: 10.89, top: 16.71 }],
])

export const taravalBatch03004hSite = (id: string) => lots.has(id)

function sidingLines(wall: Wall, color: number, u0: number, width: number, y0: number, y1: number, step: number, out: number) {
  for (let y = y0; y < y1; y += step) {
    wall.face('flat', color, u0, y, width, 0.025, out)
  }
}

function buildCharcoalMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front viewed from south looking north: p[4] west/left -> p[5] east/right
  const wall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x4b5861
  const darkPaint = 0x38434b
  const roofDark = 0x2d3236
  const trim = 0xf0ede8

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.48

  // Left bay sloped dark charcoal shingle mansard roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofDark, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll - 0.16, eave + 0.9, -0.48), lp.pt(0.24, eave + 0.9, -0.48))
  // Right bay slightly taller hipped dark charcoal shingle mansard roof
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofDark, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl * 0.66, eave + 1.04, -0.52), rp.pt(rl * 0.28, eave + 1.04, -0.52))
  wall.ledge(0x212529, L / 2, eave - 0.02, L + 0.04, 0.09, 0.14, 0.03)

  // Cantilevered upper right bay
  wall.face('flat', paint, split, floor + 2.55, L - split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkPaint, split + (L - split) / 2, floor + 2.56, L - split, 0.11, 0.18, 0.08)

  if (!near) return
  const leftU = L * 0.24
  const rightU = L * 0.74

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)

  // Upper right tall white-trimmed 2-pane window with lower transom bar
  windowPane(wall, rightU, floor + 2.86, 1.48, 1.72, 2, 0.165, trim)
  wall.face('flat', trim, rightU - 0.74, floor + 3.34, 1.48, 0.06, 0.19)

  // Lower left deep dark recessed entry alcove
  wall.face('flat', 0x202224, leftU - 0.78, floor, 1.56, 2.22, 0.022)

  // Lower right dark charcoal horizontal-panel garage door with crisp white frame
  wall.face('flat', trim, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x3e474e, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x2c343a, rightU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }
}

function buildTaupeClapboard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front viewed from south looking north: p[4] west/left -> p[5] east/right
  const wall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const siding = 0xc4b9ab
  const darkSiding = 0xa89d8f
  const groove = 0x998e80
  const rust = 0x8c2e26
  const trim = 0xf0ede8

  shell(b, parts, p, lo, eave, siding, darkSiding)
  const L = wall.len
  const split = L * 0.56

  // Stepped flat parapet: left bay taller than right bay
  wall.face('flat', siding, 0, eave - 0.04, split, 0.42, 0.02)
  wall.ledge(darkSiding, split / 2, eave + 0.36, split + 0.04, 0.12, 0.16, 0.04)
  wall.ledge(darkSiding, split + (L - split) / 2, eave - 0.02, L - split, 0.12, 0.16, 0.04)

  // Horizontal clapboard siding lines across entire front
  sidingLines(wall, groove, 0, split, floor + 0.2, eave + 0.3, 0.22, 0.028)
  sidingLines(wall, groove, split, L - split, floor + 0.2, eave - 0.06, 0.22, 0.015)

  // Prominent projecting horizontal overhang canopy over garage
  wall.ledge(0xb4a89a, L * 0.32, floor + 2.54, L * 0.64, 0.36, 0.38, 0.2)

  // White painted stone/brick piers flanking right entry
  const leftU = L * 0.27
  const rightU = L * 0.78
  wall.face('flat', 0xdcdad4, split - 0.08, floor - 0.04, Math.max(0.2, rightU - 0.74 - (split - 0.08)), 0.92, 0.04)
  wall.face('flat', 0xdcdad4, rightU + 0.74, floor - 0.04, Math.max(0.2, L - (rightU + 0.74)), 0.92, 0.04)

  if (!near) return

  // Upper left wide white-trimmed 3-pane window with eyebrow hood
  windowPane(wall, leftU, floor + 2.98, 1.98, 1.56, 3, 0.04, trim)
  wall.ledge(darkSiding, leftU, floor + 4.64, 2.24, 0.18, 0.28, 0.08)

  // Upper right white-trimmed 2-pane window with eyebrow hood
  windowPane(wall, rightU, floor + 3.04, 1.32, 1.44, 2, 0.035, trim)
  wall.ledge(darkSiding, rightU, floor + 4.56, 1.58, 0.16, 0.26, 0.08)

  // Lower left white-and-rust-red horizontal-panel garage door
  wall.face('flat', rust, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.024)
  wall.face('flat', 0xe8e5de, leftU - 1.14, floor, 2.28, 2.14, 0.038)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', rust, leftU - 1.14, floor + i * 0.52, 2.28, 0.06, 0.05)
  }
  wall.face('flat', rust, leftU - 0.03, floor, 0.06, 2.14, 0.05)

  // Lower right dark recessed entry with decorative gray security grille
  wall.face('flat', 0x202224, rightU - 0.74, floor, 1.48, 2.18, 0.03)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x8e9296, u - 0.015, floor + 0.06, 0.03, 2.06, 0.045)
  }
}

function buildOliveHip(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[0] south/left -> p[1] north/right
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x8f8364
  const darkPaint = 0x74694f
  const roofBrown = 0x6f4b37
  const trim = 0xeceae3

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.48

  // Warm brown shingle hip roof strip across full frontage
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.38, eave + 0.98, -0.5), rp.pt(0.38, eave + 0.98, -0.5))
  wall.ledge(0x523626, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Slight cantilevered upper right bay
  wall.face('flat', paint, split, floor + 2.55, L - split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkPaint, split + (L - split) / 2, floor + 2.56, L - split, 0.11, 0.18, 0.08)

  // Low warm red-brick terrace/planter wall segments at base
  const leftU = L * 0.24
  const rightU = L * 0.74
  wall.face('flat', 0x8f4e37, leftU + 0.76, floor - 0.04, Math.max(0.2, rightU - 1.24 - (leftU + 0.76)), 0.56, 0.18)

  if (!near) return

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)

  // Upper right taller white-trimmed 2-pane window with lower transom bar
  windowPane(wall, rightU, floor + 2.88, 1.48, 1.66, 2, 0.165, trim)
  wall.face('flat', trim, rightU - 0.74, floor + 3.34, 1.48, 0.06, 0.19)

  // Lower left dark recessed entry with vertical security grille
  wall.face('flat', 0x1c1b19, leftU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 0.64 + i * 0.32
    wall.face('flat', 0x4b4a48, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }

  // Lower right white horizontal-panel garage door with 3 dark upper panes
  wall.face('flat', 0x9b9484, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe8e5de, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xcac8c0, rightU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }
  for (let i = 0; i < 3; i++) {
    const wx = rightU - 0.88 + i * 0.66
    wall.face('flat', 0x1e2022, wx, floor + 1.56, 0.44, 0.24, 0.05)
  }
}

export function taravalBatch03004h(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === charcoalMansard) buildCharcoalMansard(b, lot, parts, near)
  else if (lot.id === taupeClapboard) buildTaupeClapboard(b, lot, parts, near)
  else if (lot.id === oliveHip) buildOliveHip(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
