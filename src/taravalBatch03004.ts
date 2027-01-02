import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const mintHouse = '0063206'
const oliveHouse = '0083928'
const blueCorner = '0146603'

const lots = new Map<string, LotMeta>([
  [mintHouse, { anchor: -9292.46, count: 6, base: 9.33, top: 15.14 }],
  [oliveHouse, { anchor: -9275.57, count: 4, base: 9.33, top: 15.21 }],
  [blueCorner, { anchor: -9295.9, count: 4, base: 7.89, top: 13.58 }],
])

export const taravalBatch03004Site = (id: string) => lots.has(id)

function buildMintHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from west looking east: p[0] north/left -> p[1] south/right
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x54ba95
  const darkPaint = 0x3e9b79
  const trim = 0xe9efec

  shell(b, parts, p, lo, eave, paint, darkPaint)
  // Flat parapet cap ledge
  wall.ledge(0x4cae8b, wall.len / 2, eave + 0.04, wall.len + 0.04, 0.14, 0.22, 0.03)

  if (!near) return
  const L = wall.len
  const leftU = L * 0.24
  const rightU = L * 0.72

  // Subtle horizontal projecting soffit bands below upper bays
  wall.ledge(0x45a380, leftU, floor + 2.66, 2.38, 0.14, 0.18, 0.04)
  wall.ledge(0x45a380, rightU, floor + 2.66, 2.66, 0.14, 0.18, 0.04)

  // Upper left 2-pane window with white awning and flowerbox
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.34, 2, 0.03, trim)
  wall.ledge(trim, leftU, floor + 4.48, 1.72, 0.1, 0.22, 0.06)
  wall.ledge(trim, leftU, floor + 2.94, 1.56, 0.18, 0.18, 0.06)

  // Upper right wider window with top transom bar and white awning
  windowPane(wall, rightU, floor + 3.0, 1.66, 1.48, 1, 0.03, trim)
  wall.face('flat', trim, rightU - 0.83, floor + 4.02, 1.66, 0.06, 0.055)
  wall.ledge(trim, rightU, floor + 4.58, 2.04, 0.1, 0.22, 0.06)

  // Lower left recessed mint-green horizontal-panel garage door
  wall.face('flat', 0xd6e8e0, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x45a582, leftU - 1.16, floor, 2.32, 2.16, 0.032)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x358869, leftU - 1.16, floor + i * 0.54, 2.32, 0.035, 0.042)
  }

  // Lower right recessed dark entry with white/silver security grille
  wall.face('flat', 0x16191e, rightU - 0.72, floor, 1.44, 2.18, 0.025)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0xb8bec2, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
  wall.face('flat', 0xb8bec2, rightU - 0.68, floor + 1.08, 1.36, 0.03, 0.042)
}

function buildOliveHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x8e9285
  const darkPaint = 0x707468
  const trim = 0x32363b

  shell(b, parts, p, lo, eave, paint, darkPaint)

  // Dark charcoal pitched shingle roof strip along top
  const gp = panel(wall, 0, wall.len, 0.03)
  const gl = gp.len
  const ridge = eave + 0.92
  b.quad('flat', 0x34383d, gp.pt(0, eave - 0.04, 0.04), gp.pt(gl, eave - 0.04, 0.04), gp.pt(gl - 0.25, ridge, -0.55), gp.pt(0.25, ridge, -0.55))
  wall.ledge(0x282b2f, gl / 2, eave - 0.02, gl + 0.04, 0.1, 0.16, 0.04)

  if (!near) return
  const L = wall.len
  const leftU = L * 0.25
  const rightU = L * 0.72

  // Upper left dark-trimmed 2-pane window with light planter sill
  windowPane(wall, leftU, floor + 3.04, 1.32, 1.38, 2, 0.03, trim)
  wall.ledge(0xd8dad6, leftU, floor + 2.94, 1.48, 0.14, 0.18, 0.06)

  // Upper right dark-trimmed wide picture window with transom bar
  windowPane(wall, rightU, floor + 2.96, 1.72, 1.56, 1, 0.03, trim)
  wall.face('flat', trim, rightU - 0.86, floor + 4.02, 1.72, 0.07, 0.055)

  // Lower left recessed warm taupe paneled garage door in dark frame
  wall.face('flat', 0x3d4145, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x8f8878, leftU - 1.12, floor, 2.24, 2.12, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x70695b, leftU - 1.12, floor + i * 0.52, 2.24, 0.035, 0.044)
  }

  // Lower right recessed ornate brown double entry doors
  wall.face('flat', 0x221b17, rightU - 0.84, floor, 1.68, 2.18, 0.022)
  wall.face('flat', 0x6b432a, rightU - 0.72, floor, 0.68, 2.1, 0.038)
  wall.face('flat', 0x6b432a, rightU + 0.04, floor, 0.68, 2.1, 0.038)
  wall.face('flat', 0x3c2516, rightU - 0.54, floor + 0.44, 0.32, 1.24, 0.046)
  wall.face('flat', 0x3c2516, rightU + 0.22, floor + 0.44, 0.32, 1.24, 0.046)
}

function buildBlueCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing side wall viewed from south looking north: p[3] west/left -> p[0] east/right
  const wall = new Wall(b, ...p[3], ...p[0])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x9aaec4
  const darkPaint = 0x7d92aa
  const trim = 0xebeef2

  shell(b, parts, p, lo, eave, paint, darkPaint)

  // Brown shingle pitched roof strip along top with white fascia trim
  const gp = panel(wall, 0, wall.len, 0.025)
  const gl = gp.len
  const ridge = eave + 0.92
  b.quad('flat', 0x6d5442, gp.pt(0, eave - 0.03, 0.04), gp.pt(gl, eave - 0.03, 0.04), gp.pt(gl - 0.2, ridge, -0.58), gp.pt(0.2, ridge, -0.58))
  // Slightly peaked corner turret bump on far left
  const tw = gl * 0.17
  b.quad('flat', 0x7a5e4a, gp.pt(0, eave - 0.02, 0.05), gp.pt(tw, eave - 0.02, 0.05), gp.pt(tw * 0.5, eave + 1.28, -0.25), gp.pt(tw * 0.5, eave + 1.28, -0.25))
  wall.ledge(trim, gl / 2, eave - 0.02, gl + 0.06, 0.11, 0.16, 0.04)

  if (!near) return
  // Blank lower story, 3 upper white-trimmed 2-pane windows
  windowPane(wall, gl * 0.09, floor + 2.75, 0.96, 1.65, 2, 0.03, trim)
  windowPane(wall, gl * 0.49, floor + 2.95, 1.28, 1.48, 2, 0.03, trim)
  windowPane(wall, gl * 0.72, floor + 3.42, 1.02, 1.08, 2, 0.03, trim)
}

export function taravalBatch03004(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === mintHouse) buildMintHouse(b, lot, parts, near)
  else if (lot.id === oliveHouse) buildOliveHouse(b, lot, parts, near)
  else if (lot.id === blueCorner) buildBlueCorner(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
