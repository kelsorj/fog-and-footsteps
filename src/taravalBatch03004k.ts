import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const tanSidingDarkRoof = '0154191'
const coolGrayBrownHip = '0154272'
const peachClapboard = '0154328'
const deepBlueFlat = '0154559'

const lots = new Map<string, LotMeta>([
  [tanSidingDarkRoof, { anchor: -9234.01, count: 4, base: 12.09, top: 17.98 }],
  [coolGrayBrownHip, { anchor: -9227.24, count: 4, base: 12.46, top: 18.24 }],
  [peachClapboard, { anchor: -9241.07, count: 4, base: 11.29, top: 17.17 }],
  [deepBlueFlat, { anchor: -9221.11, count: 4, base: 12.28, top: 18.08 }],
])

export const taravalBatch03004kSite = (id: string) => lots.has(id)

function sidingLines(wall: Wall, color: number, u0: number, width: number, y0: number, y1: number, step: number, out: number) {
  for (let y = y0; y < y1; y += step) {
    wall.face('flat', color, u0, y, width, 0.025, out)
  }
}

function buildTanSidingDarkRoof(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const siding = 0xc2b28a
  const darkSiding = 0xa3936e
  const groove = 0x948562
  const roofDark = 0x3a3d40
  const trim = 0xf0ede6

  shell(b, parts, p, lo, eave, siding, darkSiding)
  const L = wall.len
  const split = L * 0.52

  // Left bay hipped dark charcoal shingle roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofDark, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll * 0.68, eave + 1.04, -0.52), lp.pt(ll * 0.28, eave + 1.04, -0.52))
  // Right bay sloped dark charcoal shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofDark, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.22, eave + 0.88, -0.48), rp.pt(0.14, eave + 0.88, -0.48))
  wall.ledge(0x282a2c, L / 2, eave - 0.02, L + 0.04, 0.09, 0.14, 0.03)

  // Slight cantilevered left upper bay
  wall.face('flat', siding, 0, floor + 2.55, split, eave - (floor + 2.55), 0.12)
  wall.ledge(darkSiding, split / 2, floor + 2.56, split, 0.11, 0.16, 0.06)

  // Horizontal clapboard siding lines
  sidingLines(wall, groove, 0, split, floor + 2.66, eave - 0.05, 0.22, 0.132)
  sidingLines(wall, groove, split, L - split, floor + 0.2, eave - 0.05, 0.22, 0.015)

  if (!near) return
  const leftU = L * 0.26
  const rightU = L * 0.76

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.48, 1.44, 2, 0.145, trim)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.32, 1.44, 2, 0.03, trim)

  // Lower left white horizontal-panel garage door
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe6e3dc, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xc8c5bc, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x22201e, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x767a7e, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildCoolGrayBrownHip(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x9ea2a6
  const darkPaint = 0x82868a
  const roofBrown = 0x6b4b38
  const trim = 0xf0eee8

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.48

  // Left bay sloped warm brown shingle roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofBrown, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll - 0.14, eave + 0.88, -0.48), lp.pt(0.24, eave + 0.88, -0.48))
  // Right bay hipped warm brown shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl * 0.68, eave + 1.04, -0.52), rp.pt(rl * 0.28, eave + 1.04, -0.52))
  wall.ledge(0x4f3628, L / 2, eave - 0.02, L + 0.04, 0.09, 0.14, 0.03)

  // Slight cantilevered upper right bay
  wall.face('flat', paint, split, floor + 2.55, L - split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkPaint, split + (L - split) / 2, floor + 2.56, L - split, 0.11, 0.18, 0.08)

  if (!near) return
  const leftU = L * 0.24
  const rightU = L * 0.74

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)

  // Upper right wide white-trimmed 3-pane window with lower transom bar
  windowPane(wall, rightU, floor + 2.98, 1.94, 1.56, 3, 0.165, trim)
  wall.face('flat', trim, rightU - 0.97, floor + 3.36, 1.94, 0.055, 0.19)

  // Lower left dark recessed entry with vertical security grille
  wall.face('flat', 0x202224, leftU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 0.64 + i * 0.32
    wall.face('flat', 0xa6aab0, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }

  // Lower right gray-and-white horizontal-panel garage door
  wall.face('flat', trim, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x8e9296, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, rightU - 1.14, floor + i * 0.52, 2.28, 0.06, 0.046)
  }
  wall.face('flat', trim, rightU - 0.03, floor, 0.06, 2.14, 0.046)
}

function buildPeachClapboard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const siding = 0xcfc0b0
  const darkSiding = 0xb2a393
  const groove = 0xa39484
  const trim = 0xf0ede6

  shell(b, parts, p, lo, eave, siding, darkSiding)
  const L = wall.len
  const split = L * 0.48

  // Flat parapet trim
  wall.ledge(darkSiding, L / 2, eave - 0.02, L + 0.04, 0.12, 0.16, 0.04)

  // Slight cantilevered upper right bay
  wall.face('flat', siding, split, floor + 2.55, L - split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkSiding, split + (L - split) / 2, floor + 2.56, L - split, 0.11, 0.18, 0.08)

  // Horizontal clapboard siding lines
  sidingLines(wall, groove, 0, split, floor + 0.2, eave - 0.05, 0.22, 0.015)
  sidingLines(wall, groove, split, L - split, floor + 2.66, eave - 0.05, 0.22, 0.152)

  if (!near) return
  const leftU = L * 0.24
  const rightU = L * 0.74

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)

  // Upper right wide 3-pane window with lower transom bar and eyebrow hood
  windowPane(wall, rightU, floor + 2.98, 1.88, 1.56, 3, 0.165, trim)
  wall.face('flat', trim, rightU - 0.94, floor + 3.36, 1.88, 0.055, 0.19)
  wall.ledge(darkSiding, rightU, floor + 4.6, 2.12, 0.12, 0.24, 0.18)

  // Lower left dark recessed entry with vertical security grille
  wall.face('flat', 0x201f1d, leftU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 0.64 + i * 0.32
    wall.face('flat', 0x8d9094, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }

  // Lower right white horizontal-panel garage door
  wall.face('flat', trim, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe8e6e0, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xcac8c0, rightU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }
}

function buildDeepBlueFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[0] south/left -> p[1] north/right
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x264878
  const darkBlue = 0x1b365c
  const trim = 0xeeede6

  shell(b, parts, p, lo, eave, blue, darkBlue)
  const L = wall.len

  // Crisp white coping parapet trim
  wall.ledge(trim, L / 2, eave - 0.02, L + 0.04, 0.14, 0.18, 0.04)

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.74

  // Two white-trimmed 2-pane upper windows
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)
  windowPane(wall, rightU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)

  // Lower left white horizontal-panel garage door
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe6e4de, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xcac8c0, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }

  // Lower right dark recessed entry with warm wood inner door
  wall.face('flat', 0x181c22, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  wall.face('flat', 0x5c3e2c, rightU - 0.42, floor + 0.02, 0.84, 2.02, 0.034)
}

export function taravalBatch03004k(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === tanSidingDarkRoof) buildTanSidingDarkRoof(b, lot, parts, near)
  else if (lot.id === coolGrayBrownHip) buildCoolGrayBrownHip(b, lot, parts, near)
  else if (lot.id === peachClapboard) buildPeachClapboard(b, lot, parts, near)
  else if (lot.id === deepBlueFlat) buildDeepBlueFlat(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
