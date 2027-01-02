import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const creamGable = '0100449'
const sidingGable = '0101788'
const maroonBalcony = '0125971'

const lots = new Map<string, LotMeta>([
  [creamGable, { anchor: -9232.84, count: 12, base: 11.24, top: 17 }],
  [sidingGable, { anchor: -9286.62, count: 8, base: 8.91, top: 14.67 }],
  [maroonBalcony, { anchor: -9279.57, count: 4, base: 9.13, top: 15.09 }],
])

export const taravalBatch03004cSite = (id: string) => lots.has(id)

function buildCreamGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[0] south/left -> p[1] north/right
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xe4dfd3
  const darkPaint = 0xc8c2b5
  const trim = 0xf2f0eb

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.48

  // Left bay peaked triangular gable
  const gp = panel(wall, 0, split, 0.025)
  const gl = gp.len
  const peak = eave + 1.18
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0x706c66, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03), gp.pt(0, eave + 0.09, 0.03))
  b.quad('flat', 0x706c66, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.09, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03))

  // Right bay dark charcoal shingle pitched roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', 0x3b3f44, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.2, eave + 0.88, -0.5), rp.pt(0.2, eave + 0.88, -0.5))
  wall.ledge(0x2e3236, split + rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.74

  // Upper left wide 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.94, 1.98, 1.56, 3, 0.03, trim)
  wall.face('flat', trim, leftU - 0.99, floor + 3.34, 1.98, 0.06, 0.055)

  // Upper right smaller 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.24, 1.38, 2, 0.03, trim)

  // Lower left recessed off-white garage door with dark horizontal glass/panel rows
  wall.face('flat', 0xc9c3b6, leftU - 1.22, floor - 0.02, 2.44, 2.22, 0.02)
  wall.face('flat', 0xebe6db, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 0; i < 3; i++) {
    wall.face('flat', 0x5c4b3d, leftU - 0.98, floor + 0.42 + i * 0.56, 1.96, 0.22, 0.046)
  }

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x1a1e22, rightU - 0.72, floor, 1.44, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x9aa0a4, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildSidingGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[6] north/left -> p[7] south/right
  const wall = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xa8a496
  const darkPaint = 0x8b8779
  const trim = 0xe8e6df

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.45

  // Subtle horizontal clapboard siding shadow lines
  for (let y = floor + 0.36; y < eave - 0.1; y += 0.36) {
    wall.face('flat', 0x8e8a7c, 0, y, L, 0.035, 0.012)
  }

  // Left bay dark charcoal shingle pitched roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', 0x373b40, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll - 0.2, eave + 0.88, -0.5), lp.pt(0.2, eave + 0.88, -0.5))

  // Right bay peaked triangular siding gable
  const gp = panel(wall, split, L, 0.025)
  const gl = gp.len
  const peak = eave + 1.24
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0x3b3f44, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03), gp.pt(0, eave + 0.09, 0.03))
  b.quad('flat', 0x3b3f44, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.09, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03))

  if (!near) return
  const leftU = L * 0.22
  const rightU = L * 0.72

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.28, 1.38, 2, 0.03, trim)

  // Upper right wide white-trimmed 2-pane window with lower transom bar
  windowPane(wall, rightU, floor + 2.94, 1.72, 1.56, 2, 0.03, trim)
  wall.face('flat', trim, rightU - 0.86, floor + 3.34, 1.72, 0.06, 0.055)

  // Lower left white horizontal-panel garage door
  wall.face('flat', 0xc9c6bc, leftU - 1.2, floor - 0.02, 2.4, 2.22, 0.022)
  wall.face('flat', 0xdcdad4, leftU - 1.12, floor, 2.24, 2.14, 0.035)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xc2c0b8, leftU - 1.12, floor + i * 0.52, 2.24, 0.035, 0.044)
  }

  // Lower right dark recessed entry with vertical silver security grille
  wall.face('flat', 0x16191d, rightU - 0.72, floor, 1.44, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0xa2a8ac, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildMaroonBalcony(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x9d8a72
  const darkPaint = 0x7f6e59
  const trim = 0xeae6dc
  const maroon = 0x7e2522

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.48

  // Left bay white-painted peaked triangular gable with circular red vent medallion
  const gp = panel(wall, 0, split, 0.025)
  const gl = gp.len
  const peak = eave + 1.36
  b.quad('flat', 0xe5e0d4, gp.pt(0, eave - 0.03, 0.01), gp.pt(gl, eave - 0.03, 0.01), gp.pt(gl / 2, peak, 0.01), gp.pt(gl / 2, peak, 0.01))
  b.quad('flat', 0x45494d, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03), gp.pt(0, eave + 0.09, 0.03))
  b.quad('flat', 0x45494d, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.09, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03))
  // Circular-ish red vent medallion in center of gable
  wall.face('flat', 0x8e2c26, gl * 0.5 - 0.24, eave + 0.34, 0.48, 0.48, 0.04)

  // Right bay dark gray shingle pitched roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', 0x4e5255, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.2, eave + 0.88, -0.5), rp.pt(0.2, eave + 0.88, -0.5))

  if (!near) return
  const leftU = L * 0.24
  const rightU = L * 0.74

  // Upper left wide sliding window + projecting dark-red wood balcony railing
  windowPane(wall, leftU, floor + 2.98, 1.98, 1.48, 2, 0.03, trim)
  wall.ledge(maroon, leftU, floor + 2.74, 2.52, 0.14, 0.28, 0.08)
  wall.ledge(maroon, leftU, floor + 3.44, 2.52, 0.09, 0.12, 0.14)
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 1.18 + i * 0.59
    wall.face('flat', maroon, u - 0.03, floor + 2.78, 0.06, 0.66, 0.14)
  }

  // Upper right tall narrow white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 2.98, 1.18, 1.56, 2, 0.03, trim)

  // Lower left white-framed dark-red paneled garage door with white horizontal dividers
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x8e2521, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, leftU - 1.14, floor + i * 0.52, 2.28, 0.055, 0.046)
  }

  // Lower right dark recessed entry with vertical silver security grille
  wall.face('flat', 0x16191d, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0xa2a8ac, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

export function taravalBatch03004c(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === creamGable) buildCreamGable(b, lot, parts, near)
  else if (lot.id === sidingGable) buildSidingGable(b, lot, parts, near)
  else if (lot.id === maroonBalcony) buildMaroonBalcony(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
