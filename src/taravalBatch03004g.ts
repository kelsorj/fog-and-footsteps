import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const redTrimCream = '0140935'
const peachHip = '0141267'
const tanStone = '0141506'
const blushMansard = '0142779'

const lots = new Map<string, LotMeta>([
  [redTrimCream, { anchor: -9285.02, count: 4, base: 9.26, top: 15.02 }],
  [peachHip, { anchor: -9228.06, count: 6, base: 11.6, top: 17.4 }],
  [tanStone, { anchor: -9278.82, count: 4, base: 9.06, top: 14.94 }],
  [blushMansard, { anchor: -9259.2, count: 6, base: 9.44, top: 14.94 }],
])

export const taravalBatch03004gSite = (id: string) => lots.has(id)

function sidingLines(wall: Wall, color: number, u0: number, width: number, y0: number, y1: number, step: number, out: number) {
  for (let y = y0; y < y1; y += step) {
    wall.face('flat', color, u0, y, width, 0.025, out)
  }
}

function buildRedTrimCream(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xddd7cc
  const darkPaint = 0xc1bbb0
  const red = 0xa81c28
  const trim = 0xf2f0ea

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.48

  // Stepped flat parapet: right bay slightly higher than left bay
  wall.ledge(darkPaint, split / 2, eave - 0.04, split, 0.14, 0.16, 0.04)
  wall.face('flat', paint, split, eave - 0.05, L - split, 0.34, 0.02)
  wall.ledge(darkPaint, split + (L - split) / 2, eave + 0.28, L - split + 0.04, 0.14, 0.16, 0.04)

  // Story belt line
  wall.ledge(darkPaint, L / 2, floor + 2.58, L, 0.1, 0.12, 0.03)

  if (!near) return
  const leftU = L * 0.24
  const rightU = L * 0.74

  // Upper left window with red eyebrow hood and red sash trim
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.03, red)
  wall.ledge(red, leftU, floor + 4.54, 1.62, 0.1, 0.22, 0.06)

  // Upper right window with red eyebrow hood and projecting bright red X-braced balcony railing
  windowPane(wall, rightU, floor + 3.04, 1.44, 1.44, 2, 0.03, red)
  wall.ledge(red, rightU, floor + 4.54, 1.68, 0.1, 0.22, 0.06)
  const rb = floor + 2.74
  const rt = floor + 3.48
  wall.ledge(red, rightU, rb, 2.08, 0.12, 0.32, 0.1)
  wall.ledge(red, rightU, rt, 2.08, 0.09, 0.14, 0.2)
  for (let i = 0; i < 4; i++) {
    const x0 = rightU - 0.96 + i * 0.48
    const x1 = x0 + 0.48
    b.quad('flat', red, wall.pt(x0, rb + 0.06, 0.2), wall.pt(x0 + 0.05, rb + 0.06, 0.2), wall.pt(x1, rt - 0.04, 0.2), wall.pt(x1 - 0.05, rt - 0.04, 0.2))
    b.quad('flat', red, wall.pt(x1 - 0.05, rb + 0.06, 0.2), wall.pt(x1, rb + 0.06, 0.2), wall.pt(x0 + 0.05, rt - 0.04, 0.2), wall.pt(x0, rt - 0.04, 0.2))
  }

  // Lower left bright red horizontal-panel garage door with 3 dark upper windows
  wall.face('flat', 0x7e141d, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', red, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x8a1620, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.044)
  }
  for (let i = 0; i < 3; i++) {
    const wx = leftU - 0.88 + i * 0.66
    wall.face('flat', 0x1e2022, wx, floor + 1.56, 0.44, 0.26, 0.05)
  }

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x1a1c1e, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x9aa0a6, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildPeachHip(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[0] south/left -> p[1] north/right
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xe4c6ac
  const darkPaint = 0xc9ab91
  const roofBrown = 0x9c6d4a
  const trim = 0xf0ede6

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.52

  // Left bay hipped warm orange-brown shingle roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofBrown, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll * 0.65, eave + 1.02, -0.52), lp.pt(ll * 0.28, eave + 1.02, -0.52))
  // Right bay sloped orange-brown shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.22, eave + 0.88, -0.48), rp.pt(0.15, eave + 0.88, -0.48))
  wall.ledge(0x7c5437, L / 2, eave - 0.02, L + 0.04, 0.09, 0.14, 0.03)

  // Slight cantilevered upper left bay
  wall.face('flat', paint, 0, floor + 2.58, split, eave - (floor + 2.58), 0.12)
  wall.ledge(darkPaint, split / 2, floor + 2.59, split, 0.11, 0.16, 0.06)

  if (!near) return
  const leftU = L * 0.26
  const rightU = L * 0.76

  // Upper left wide 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.98, 1.94, 1.56, 3, 0.145, 0x4b4744)
  wall.face('flat', trim, leftU - 0.97, floor + 3.38, 1.94, 0.055, 0.17)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.32, 1.4, 2, 0.03, trim)

  // Lower left peach-and-white paneled garage door
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe2c1a4, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, leftU - 1.14, floor + i * 0.52, 2.28, 0.07, 0.046)
  }
  wall.face('flat', trim, leftU - 0.03, floor, 0.06, 2.14, 0.046)

  // Lower right arched dark recessed entry with vertical security grille
  wall.face('flat', 0x262423, rightU - 0.72, floor, 1.44, 1.98, 0.024)
  b.quad('flat', 0x262423, wall.pt(rightU - 0.72, floor + 1.98, 0.024), wall.pt(rightU + 0.72, floor + 1.98, 0.024), wall.pt(rightU + 0.36, floor + 2.28, 0.024), wall.pt(rightU - 0.36, floor + 2.28, 0.024))
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.62 + i * 0.31
    wall.face('flat', 0x8e8d8b, u - 0.015, floor + 0.06, 0.03, 1.96, 0.04)
  }
}

function buildTanStone(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const siding = 0xc9bd94
  const darkSiding = 0xaca079
  const groove = 0x9c906b
  const stone = 0x7e766b
  const darkStone = 0x625a50
  const darkTrim = 0x2c2b29

  shell(b, parts, p, lo, eave, siding, darkSiding)
  const L = wall.len
  const split = L * 0.52

  // Left bay cantilevered upper horizontal clapboard wall with crisp overhanging fascia
  wall.face('flat', siding, 0, floor + 2.55, split, eave - (floor + 2.55), 0.14)
  wall.ledge(0x8e8670, split / 2, eave - 0.02, split + 0.08, 0.16, 0.28, 0.18)
  wall.ledge(darkSiding, split / 2, floor + 2.56, split, 0.1, 0.18, 0.07)

  // Right bay fascia trim
  wall.ledge(0x8e8670, split + (L - split) / 2, eave - 0.04, L - split, 0.12, 0.18, 0.04)

  // Horizontal clapboard siding lines on upper stories
  sidingLines(wall, groove, 0, split, floor + 2.66, eave - 0.08, 0.22, 0.152)
  sidingLines(wall, groove, split, L - split, floor + 2.58, eave - 0.08, 0.22, 0.015)

  // Ground floor mottled fieldstone veneer base
  const leftU = L * 0.26
  const rightU = L * 0.76
  wall.face('flat', stone, 0, floor - 0.04, L, 2.58, 0.02)
  sidingLines(wall, darkStone, 0, L, floor + 0.28, floor + 2.48, 0.36, 0.028)

  if (!near) return

  // Upper left wide dark-trimmed 2-pane window
  windowPane(wall, leftU, floor + 2.98, 1.88, 1.54, 2, 0.165, darkTrim)

  // Upper right dark-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.32, 1.44, 2, 0.03, darkTrim)

  // Lower left gray horizontal-panel garage door
  wall.face('flat', 0x56595c, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.032)
  wall.face('flat', 0x878b8e, leftU - 1.14, floor, 2.28, 2.14, 0.046)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x676b6e, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.056)
  }

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x1b1c1e, rightU - 0.74, floor, 1.48, 2.18, 0.034)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x767a7d, u - 0.015, floor + 0.06, 0.03, 2.06, 0.05)
  }
}

function buildBlushMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front viewed from south looking north: p[0] west/left -> p[1] east/right
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xe6c8be
  const darkPaint = 0xcab0a6
  const roofSlate = 0x5b605c
  const trim = 0xf0ede8

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.52

  // Left bay hipped slate-gray shingle mansard roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofSlate, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll * 0.66, eave + 1.04, -0.52), lp.pt(ll * 0.28, eave + 1.04, -0.52))
  // Right bay sloped slate-gray shingle mansard roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofSlate, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.22, eave + 0.9, -0.48), rp.pt(0.15, eave + 0.9, -0.48))
  wall.ledge(0x434844, L / 2, eave - 0.02, L + 0.04, 0.09, 0.14, 0.03)

  // Slight cantilevered upper left bay
  wall.face('flat', paint, 0, floor + 2.55, split, eave - (floor + 2.55), 0.12)
  wall.ledge(darkPaint, split / 2, floor + 2.56, split, 0.11, 0.16, 0.06)

  // Low red-brick planter border along base between garage and entry
  const leftU = L * 0.26
  const rightU = L * 0.76
  wall.face('flat', 0x9e5042, leftU + 1.24, floor - 0.04, Math.max(0.2, rightU - 0.74 - (leftU + 1.24)), 0.34, 0.05)

  if (!near) return

  // Upper left dark-framed wide 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.98, 1.98, 1.56, 3, 0.145, 0x3b3d3e)
  wall.face('flat', trim, leftU - 0.99, floor + 3.36, 1.98, 0.055, 0.17)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.32, 1.4, 2, 0.03, trim)

  // Lower left blush-pink & white horizontal-panel garage door with 2 dark upper glass panes
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe2c3b8, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, leftU - 1.14, floor + i * 0.52, 2.28, 0.06, 0.046)
  }
  wall.face('flat', 0x202224, leftU - 0.94, floor + 1.52, 0.88, 0.24, 0.05)
  wall.face('flat', 0x202224, leftU + 0.06, floor + 1.52, 0.88, 0.24, 0.05)

  // Lower right recessed dark entry with decorative gray security grille door
  wall.face('flat', 0x5c6066, rightU - 0.72, floor, 1.44, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.62 + i * 0.31
    wall.face('flat', 0x3a3d42, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

export function taravalBatch03004g(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === redTrimCream) buildRedTrimCream(b, lot, parts, near)
  else if (lot.id === peachHip) buildPeachHip(b, lot, parts, near)
  else if (lot.id === tanStone) buildTanStone(b, lot, parts, near)
  else if (lot.id === blushMansard) buildBlushMansard(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
