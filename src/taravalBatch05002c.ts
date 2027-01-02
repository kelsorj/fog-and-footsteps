import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const rustStairBay = '0152429'
const ceruleanCorner = '0136971'
const beigeTwoToneCorner = '0152086'
const grayShutterHip = '0152324'

const lots = new Map<string, LotMeta>([
  [rustStairBay, { anchor: -9225.06, count: 6, base: 9.09, top: 14.6 }],
  [ceruleanCorner, { anchor: -9217.4, count: 4, base: 8.96, top: 14.33 }],
  [beigeTwoToneCorner, { anchor: -9206.46, count: 4, base: 10.93, top: 16.56 }],
  [grayShutterHip, { anchor: -9170.84, count: 6, base: 12.44, top: 17.87 }],
])

export const taravalBatch05002cSite = (id: string) => lots.has(id)

function buildRustStairBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: recessed left bay p[0]->p[1] (len 3.34), return p[1]->p[2], projecting right bay p[2]->p[3] (len 4.47)
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const rightWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(rightWall, rightWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const rust = 0x9e3f32
  const darkRust = 0x762b21
  const trim = 0xe8e4e0
  const garageWhite = 0xe6e4e2

  shell(b, parts, p, lo, eave, rust, darkRust)
  const L = rightWall.len
  const midU = L * 0.52

  // Flat parapet coping
  rightWall.ledge(darkRust, L * 0.5, eave, L + 0.06, 0.12, 0.16, 0.04)
  leftWall.ledge(darkRust, leftWall.len * 0.5, eave - 0.22, leftWall.len + 0.04, 0.1, 0.14, 0.03)

  if (!near) return

  // Left recessed bay upper 2-pane window + sloped stair wall + landing door
  windowPane(leftWall, leftWall.len * 0.42, floor + 2.74, 1.48, 1.38, 2, 0.045, trim)
  leftWall.face('flat', rust, 0.85, floor, leftWall.len - 0.9, 1.25, 0.36)
  leftWall.face('flat', rust, 1.65, floor + 1.25, leftWall.len - 1.7, 1.05, 0.36)
  leftWall.face('flat', 0x3b2622, leftWall.len - 0.72, floor + 2.3, 0.68, 1.86, 0.04)

  // Right bay 2-pane upper window with lower transom bar
  windowPane(rightWall, midU, floor + 2.72, 1.66, 1.56, 2, 0.045, trim)
  rightWall.face('flat', trim, midU - 0.83, floor + 3.16, 1.66, 0.06, 0.065)

  // Right bay white sectional garage door
  rightWall.face('flat', darkRust, midU - 1.18, floor - 0.02, 2.36, 2.08, 0.02)
  rightWall.face('flat', garageWhite, midU - 1.08, floor, 2.16, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    rightWall.face('flat', 0xc9c2be, midU - 1.08, floor + i * 0.48, 2.16, 0.03, 0.046)
  }
}

function buildCeruleanCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West street front p[2]->p[3] (len 7.57), right/north alley side wall p[3]->p[0] (len 12.47)
  const frontWall = new Wall(b, ...p[2], ...p[3])
  const alleyWall = new Wall(b, ...p[3], ...p[0])
  const floor = b.at(...point(frontWall, frontWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cerulean = 0x3e7e99
  const darkCerulean = 0x2a5f75
  const alleyTeal = 0x5b95a3
  const hood = 0x3a3f42
  const trim = 0xe8ecf0

  shell(b, parts, p, lo, eave, cerulean, darkCerulean)
  const L = frontWall.len

  // Subtle stepped flat parapet coping
  frontWall.ledge(darkCerulean, L * 0.5, eave, L + 0.08, 0.14, 0.18, 0.05)
  alleyWall.ledge(darkCerulean, alleyWall.len * 0.5, eave, alleyWall.len + 0.08, 0.14, 0.18, 0.05)

  // Lighter teal horizontal siding overlay along the right/alley side wall
  alleyWall.face('flat', alleyTeal, 0, floor, alleyWall.len, eave - floor, 0.015)
  for (let y = floor + 0.25; y < eave - 0.1; y += 0.26) {
    alleyWall.face('flat', darkCerulean, 0, y, alleyWall.len, 0.02, 0.025)
  }

  if (!near) return

  // Front facade upper windows: left 3-pane gridded, right corner wraparound window
  windowPane(frontWall, L * 0.34, floor + 2.86, 1.92, 1.48, 3, 0.05, trim)
  frontWall.ledge(hood, L * 0.34, floor + 4.4, 2.16, 0.12, 0.24, 0.06)

  windowPane(frontWall, L - 0.92, floor + 2.86, 1.62, 1.48, 2, 0.05, trim)
  frontWall.ledge(hood, L - 0.86, floor + 4.4, 1.92, 0.14, 0.28, 0.08)

  // Corner return on alley wall + tall vertical staircase window
  windowPane(alleyWall, 0.72, floor + 2.86, 1.24, 1.48, 2, 0.05, trim)
  alleyWall.ledge(hood, 0.72, floor + 4.4, 1.48, 0.14, 0.28, 0.08)
  windowPane(alleyWall, 5.2, floor + 1.55, 0.92, 2.85, 1, 0.05, trim)
  alleyWall.face('flat', trim, 4.74, floor + 2.5, 0.92, 0.05, 0.07)
  alleyWall.face('flat', trim, 4.74, floor + 3.45, 0.92, 0.05, 0.07)

  // Two recessed dark ground bays on the west street front
  for (const gu of [L * 0.32, L * 0.74]) {
    frontWall.face('flat', darkCerulean, gu - 0.96, floor - 0.02, 1.92, 2.12, 0.02)
    frontWall.face('flat', 0x162228, gu - 0.86, floor, 1.72, 2.02, 0.034)
  }
}

function buildBeigeTwoToneCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing side wall along cross-street: p[1]->p[2] (len 10.00)
  const wall = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const upperBeige = 0xa89b82
  const darkBeige = 0x7f735e
  const lowerGray = 0xd2d6dc
  const trim = 0xe8eaec

  shell(b, parts, p, lo, eave, upperBeige, darkBeige)
  const L = wall.len
  const midY = floor + 2.48

  // Lower pale gray stucco band
  wall.face('flat', lowerGray, 0, floor, L, midY - floor, 0.02)

  // Subtle horizontal siding lines on upper beige story
  for (let y = midY + 0.18; y < eave - 0.1; y += 0.22) {
    wall.face('flat', darkBeige, 0, y, L, 0.02, 0.025)
  }

  // Slightly raised parapet step on right corner
  wall.ledge(darkBeige, L * 0.36, eave, L * 0.72, 0.12, 0.16, 0.04)
  wall.face('flat', upperBeige, L * 0.72, eave, L * 0.28, 0.28, 0.03)
  wall.ledge(darkBeige, L * 0.86, eave + 0.28, L * 0.28 + 0.04, 0.12, 0.16, 0.05)

  if (!near) return

  // Upper left 2-pane window + upper right tall 3-pane corner window
  windowPane(wall, 1.05, floor + 3.12, 1.38, 1.48, 2, 0.045, trim)
  windowPane(wall, L - 1.32, floor + 2.86, 1.92, 1.72, 3, 0.045, trim)
  wall.face('flat', trim, L - 2.28, floor + 3.24, 1.92, 0.06, 0.068)

  // Lower ground barred dark windows
  wall.face('flat', 0x3b3d42, 3.15, floor + 0.82, 0.84, 1.28, 0.034)
  wall.face('flat', 0x3b3d42, L - 1.95, floor + 0.64, 1.56, 1.46, 0.034)
}

function buildGrayShutterHip(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing cross-street front: main bay p[0]->p[1] (len 4.85), recessed left bay p[4]->p[5] (len 2.82)
  const mainWall = new Wall(b, ...p[0], ...p[1])
  const leftWall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(mainWall, mainWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const gray = 0xc2c6c4
  const darkGray = 0x8e9491
  const charcoal = 0x2a2f34

  shell(b, parts, p, lo, eave, gray, darkGray)
  const L = mainWall.len
  const midU = L * 0.5

  // Dark charcoal hipped roof cap over main bay
  const rp = panel(mainWall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', charcoal, rp.pt(-0.08, eave - 0.04, 0.1), rp.pt(rl + 0.08, eave - 0.04, 0.1), rp.pt(rl * 0.78, eave + 1.08, 0.1), rp.pt(rl * 0.22, eave + 1.08, 0.1))
  mainWall.ledge(charcoal, midU, eave, L + 0.12, 0.12, 0.16, 0.05)

  // Flat charcoal coping on recessed bay
  leftWall.ledge(charcoal, leftWall.len * 0.5, eave - 0.28, leftWall.len + 0.04, 0.12, 0.16, 0.04)

  if (!near) return

  // Tall centered upper window flanked by charcoal shutters
  windowPane(mainWall, midU, floor + 2.74, 1.48, 1.88, 2, 0.045, charcoal)
  mainWall.face('flat', charcoal, midU - 1.24, floor + 2.74, 0.44, 1.88, 0.04)
  mainWall.face('flat', charcoal, midU + 0.8, floor + 2.74, 0.44, 1.88, 0.04)

  // Ground dark recessed entry/garage opening
  mainWall.face('flat', charcoal, midU - 0.88, floor, 1.76, 2.24, 0.03)
  mainWall.face('flat', 0x161a1d, midU - 0.78, floor, 1.56, 2.14, 0.042)

  // Secondary window on recessed bay
  windowPane(leftWall, leftWall.len * 0.5, floor + 2.86, 1.12, 1.38, 2, 0.045, charcoal)
}

export function taravalBatch05002c(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === rustStairBay) buildRustStairBay(b, lot, parts, near)
  else if (lot.id === ceruleanCorner) buildCeruleanCorner(b, lot, parts, near)
  else if (lot.id === beigeTwoToneCorner) buildBeigeTwoToneCorner(b, lot, parts, near)
  else if (lot.id === grayShutterHip) buildGrayShutterHip(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
