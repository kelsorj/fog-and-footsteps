import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const brownGable = '0132592'
const mintClapboard = '0134906'
const blushPink = '0135131'
const tanClapboard = '0137468'

const lots = new Map<string, LotMeta>([
  [brownGable, { anchor: -9282.07, count: 4, base: 9.37, top: 15.33 }],
  [mintClapboard, { anchor: -9290.74, count: 4, base: 8.47, top: 14.31 }],
  [blushPink, { anchor: -9240.35, count: 6, base: 11.27, top: 17.24 }],
  [tanClapboard, { anchor: -9287.6, count: 4, base: 8.76, top: 14.52 }],
])

export const taravalBatch03004eSite = (id: string) => lots.has(id)

function sidingLines(wall: Wall, color: number, u0: number, width: number, y0: number, y1: number, step: number, out: number) {
  for (let y = y0; y < y1; y += step) {
    wall.face('flat', color, u0, y, width, 0.025, out)
  }
}

function buildBrownGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x8e7260
  const darkPaint = 0x745b4c
  const trim = 0xf0eee8
  const roofBrown = 0x7c5842

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.48

  // Left bay brown shingle roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofBrown, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll - 0.18, eave + 0.9, -0.48), lp.pt(0.22, eave + 0.9, -0.48))
  wall.ledge(0x634533, ll / 2, eave - 0.02, ll + 0.04, 0.09, 0.14, 0.03)

  // Right bay slightly cantilevered upper stucco wall & peaked triangular gable
  wall.face('flat', paint, split, floor + 2.58, L - split, eave - (floor + 2.58), 0.13)
  wall.ledge(darkPaint, split + (L - split) / 2, floor + 2.59, L - split, 0.11, 0.17, 0.07)

  const gp = panel(wall, split, L, 0.13)
  const gl = gp.len
  const peak = eave + 1.18
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0xd6cec4, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03), gp.pt(0, eave + 0.08, 0.03))
  b.quad('flat', 0xd6cec4, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.08, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03))

  if (!near) return
  const leftU = L * 0.24
  const rightU = L * 0.74

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.4, 2, 0.03, trim)

  // Upper right wide 3-pane window with lower transom bar
  windowPane(wall, rightU, floor + 2.98, 1.88, 1.56, 3, 0.15, trim)
  wall.face('flat', trim, rightU - 0.94, floor + 3.38, 1.88, 0.06, 0.175)

  // Lower left brown-and-white horizontal-panel garage door
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x7e5f4b, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, leftU - 1.14, floor + i * 0.52, 2.28, 0.08, 0.046)
  }

  // Lower right arched dark entry with diagonal white/dark security grille bars
  wall.face('flat', 0x1e1d1c, rightU - 0.74, floor, 1.48, 1.98, 0.024)
  b.quad('flat', 0x1e1d1c, wall.pt(rightU - 0.74, floor + 1.98, 0.024), wall.pt(rightU + 0.74, floor + 1.98, 0.024), wall.pt(rightU + 0.36, floor + 2.28, 0.024), wall.pt(rightU - 0.36, floor + 2.28, 0.024))
  for (let i = 0; i < 4; i++) {
    const x0 = rightU - 0.64 + i * 0.32
    b.quad('flat', 0xe5e3de, wall.pt(x0, floor + 0.08, 0.04), wall.pt(x0 + 0.045, floor + 0.08, 0.04), wall.pt(x0 + 0.34, floor + 2.02, 0.04), wall.pt(x0 + 0.295, floor + 2.02, 0.04))
  }
}

function buildMintClapboard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xaebfa8
  const darkPaint = 0x8ea088
  const groove = 0x8a9c85
  const darkTrim = 0x3e3229
  const roofDark = 0x36383b

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.52

  // Right bay dark charcoal shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofDark, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.2, eave + 0.9, -0.48), rp.pt(0.2, eave + 0.9, -0.48))
  wall.ledge(0x28292b, split + rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Left bay cantilevered clapboard upper wall & peaked triangular gable
  wall.face('flat', paint, 0, floor + 2.55, split, eave - (floor + 2.55), 0.13)
  wall.ledge(darkPaint, split / 2, floor + 2.56, split, 0.11, 0.17, 0.07)

  const gp = panel(wall, 0, split, 0.13)
  const gl = gp.len
  const peak = eave + 1.24
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0xc9d4c4, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03), gp.pt(0, eave + 0.08, 0.03))
  b.quad('flat', 0xc9d4c4, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.08, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03))
  // Small dark vent near gable peak
  wall.face('flat', 0x2a2b29, gl * 0.5 - 0.11, eave + 0.54, 0.22, 0.22, 0.155)

  // Horizontal clapboard siding lines
  sidingLines(wall, groove, 0, split, floor + 2.66, eave - 0.05, 0.24, 0.142)
  sidingLines(wall, groove, split, L - split, floor + 0.2, eave - 0.05, 0.24, 0.014)
  sidingLines(wall, groove, 0, split, floor + 0.2, floor + 2.5, 0.24, 0.014)

  if (!near) return
  const leftU = L * 0.26
  const rightU = L * 0.76

  // Upper left wide 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.98, 1.98, 1.56, 3, 0.155, darkTrim)
  wall.face('flat', 0xefede6, leftU - 0.96, floor + 3.38, 1.92, 0.06, 0.18)

  // Upper right 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.32, 1.4, 2, 0.03, darkTrim)

  // Lower left white horizontal-panel garage door
  wall.face('flat', 0xefede6, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe2e3df, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xc9cbc6, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }

  // Lower right dark recessed entry with warm brown inner door & security grille
  wall.face('flat', 0x261d17, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  wall.face('flat', 0x5c3e2c, rightU - 0.42, floor + 0.02, 0.84, 2.02, 0.03)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x222324, u - 0.015, floor + 0.06, 0.03, 2.06, 0.044)
  }
}

function buildBlushPink(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[4] south/left -> p[5] north/right
  const wall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xdac7be
  const darkPaint = 0xc0aba2
  const darkTrim = 0x1b1c1f
  const roofGray = 0x4b4a4a

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len

  // Dark gray shingle hip roof strip across full frontage
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofGray, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.32, eave + 0.96, -0.5), rp.pt(0.32, eave + 0.96, -0.5))
  wall.ledge(0x373636, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Subtle horizontal belt course line between stories
  wall.ledge(darkPaint, L / 2, floor + 2.54, L, 0.08, 0.1, 0.02)

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.74

  // Two dark-framed 2-pane upper windows with lower transom bar
  windowPane(wall, leftU, floor + 2.98, 1.38, 1.48, 2, 0.035, darkTrim)
  wall.face('flat', darkTrim, leftU - 0.69, floor + 3.36, 1.38, 0.06, 0.06)

  windowPane(wall, rightU, floor + 2.98, 1.38, 1.48, 2, 0.035, darkTrim)
  wall.face('flat', darkTrim, rightU - 0.69, floor + 3.36, 1.38, 0.06, 0.06)

  // Lower left dark/black garage door
  wall.face('flat', darkTrim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.025)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x2c2d31, leftU - 1.14, floor + i * 0.52, 2.28, 0.035, 0.04)
  }

  // Lower right dark recessed entry doorway
  wall.face('flat', 0x161719, rightU - 0.72, floor, 1.44, 2.18, 0.024)
}

function buildTanClapboard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xc2bca8
  const darkPaint = 0xa39d8a
  const groove = 0x9b9582
  const trim = 0xeeece5
  const roofDark = 0x3b3d3e

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.48

  // Left bay dark charcoal shingle roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofDark, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll - 0.2, eave + 0.9, -0.48), lp.pt(0.2, eave + 0.9, -0.48))
  wall.ledge(0x2b2d2e, ll / 2, eave - 0.02, ll + 0.04, 0.09, 0.14, 0.03)

  // Right bay cantilevered clapboard upper wall & peaked triangular gable
  wall.face('flat', paint, split, floor + 2.55, L - split, eave - (floor + 2.55), 0.13)
  wall.ledge(darkPaint, split + (L - split) / 2, floor + 2.56, L - split, 0.11, 0.17, 0.07)

  const gp = panel(wall, split, L, 0.13)
  const gl = gp.len
  const peak = eave + 1.24
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0xdcd7c8, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03), gp.pt(0, eave + 0.08, 0.03))
  b.quad('flat', 0xdcd7c8, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.08, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03))
  // Small dark vent near gable peak
  wall.face('flat', 0x3b3a34, split + gl * 0.5 - 0.11, eave + 0.52, 0.22, 0.22, 0.155)

  // Horizontal clapboard siding lines
  sidingLines(wall, groove, split, L - split, floor + 2.66, eave - 0.05, 0.24, 0.142)
  sidingLines(wall, groove, 0, split, floor + 0.2, eave - 0.05, 0.24, 0.014)
  sidingLines(wall, groove, split, L - split, floor + 0.2, floor + 2.5, 0.24, 0.014)

  // Low red-brick planter strip at ground floor between garage and entry
  const leftU = L * 0.24
  const rightU = L * 0.74
  wall.face('flat', 0x8e4035, leftU + 1.24, floor - 0.04, Math.max(0.2, rightU - 0.74 - (leftU + 1.24)), 0.48, 0.04)

  if (!near) return

  // Upper left white-trimmed 2-pane window with lower transom
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.4, 2, 0.03, trim)
  wall.face('flat', trim, leftU - 0.69, floor + 3.38, 1.38, 0.055, 0.055)

  // Upper right wider white-trimmed 2-pane window with lower transom
  windowPane(wall, rightU, floor + 2.98, 1.62, 1.48, 2, 0.155, trim)
  wall.face('flat', trim, rightU - 0.81, floor + 3.34, 1.62, 0.06, 0.18)

  // Lower left white horizontal-panel garage door
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe8e7e2, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xcac8c0, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }

  // Lower right arched dark recessed entry with vertical security grille
  wall.face('flat', 0x1d1f21, rightU - 0.74, floor, 1.48, 2.02, 0.024)
  b.quad('flat', 0x1d1f21, wall.pt(rightU - 0.74, floor + 2.02, 0.024), wall.pt(rightU + 0.74, floor + 2.02, 0.024), wall.pt(rightU + 0.36, floor + 2.34, 0.024), wall.pt(rightU - 0.36, floor + 2.34, 0.024))
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x626669, u - 0.015, floor + 0.06, 0.03, 2.0, 0.04)
  }
}

export function taravalBatch03004e(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === brownGable) buildBrownGable(b, lot, parts, near)
  else if (lot.id === mintClapboard) buildMintClapboard(b, lot, parts, near)
  else if (lot.id === blushPink) buildBlushPink(b, lot, parts, near)
  else if (lot.id === tanClapboard) buildTanClapboard(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
