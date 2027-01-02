import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type TrioLot = {
  anchor: number
  count: number
  base: number
  top: number
}

const taupeHouse = '0154198'
const gableStair = '0090919'
const blueCorner = '0152254'

const lots = new Map<string, TrioLot>([
  [taupeHouse, { anchor: -9186.73, count: 4, base: 12.43, top: 18.11 }],
  [gableStair, { anchor: -9197.88, count: 14, base: 11.29, top: 16.92 }],
  [blueCorner, { anchor: -9165.42, count: 4, base: 12.86, top: 18.72 }],
])

export const taravalFinalTrioSite = (id: string) => lots.has(id)

function paneledGarage(
  w: Wall,
  u: number,
  floor: number,
  width: number,
  height: number,
  color: number,
  frame: number,
  inset: number,
  glassRow = -1,
  glassColor = 0x38444f,
) {
  const l = u - width / 2
  w.face('flat', frame, l - 0.06, floor - 0.04, width + 0.12, height + 0.08, 0.024)
  w.face('flat', color, l, floor, width, height, 0.04)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const paneColor = row === glassRow ? glassColor : inset
      w.face(
        'flat',
        paneColor,
        l + (col * width) / 4 + 0.06,
        floor + row * (height / 4) + 0.06,
        width / 4 - 0.12,
        height / 4 - 0.12,
        0.052,
      )
    }
  }
}

function buildTaupeHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x766c67
  const trim = 0x8e837c

  shell(b, parts, p, lo, eave, paint, 0x5c534f)
  wall.ledge(trim, wall.len / 2, eave + 0.03, wall.len + 0.04, 0.14, 0.2, 0.03)

  if (!near) return
  const leftU = wall.len * 0.27
  const rightU = wall.len * 0.74

  // Left bay: wide 3-part window with bottom transom over dark entry door
  windowPane(wall, leftU, floor + 2.86, 2.38, 1.72, 3, 0.03, 0x383230)
  wall.face('flat', 0x383230, leftU - 1.19, floor + 3.3, 2.38, 0.06, 0.055)
  wall.face('flat', 0x161413, leftU - 0.62, floor, 1.24, 2.18, 0.025)
  wall.face('flat', 0x24201e, leftU - 0.5, floor, 1.0, 2.1, 0.04)

  // Right bay: smaller 3-part window over brown paneled garage door with glass row
  windowPane(wall, rightU, floor + 3.04, 1.82, 1.46, 3, 0.03, 0x383230)
  paneledGarage(wall, rightU, floor, 2.38, 2.16, 0x3d2e26, 0x261d18, 0x2d211b, 3, 0x4b555f)
}

function buildGableStair(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Total west front spans from p[10] (-9206.44, 4544.97) on the left to p[13] (-9208.74, 4552.46) on the right.
  const leftWall = new Wall(b, ...p[10], ...p[11])
  const rightWall = new Wall(b, ...p[12], ...p[13])
  const floor = b.at(...point(rightWall, rightWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x8d8983
  const trim = 0xe4e2dd

  shell(b, parts, p, lo, eave, paint, 0x6f6c67)

  // Flat coping on recessed left bay
  leftWall.ledge(trim, leftWall.len / 2, eave + 0.02, leftWall.len + 0.04, 0.1, 0.16, 0.03)

  // Crisp triangular gable on projecting right bay
  const gp = panel(rightWall, 0, rightWall.len, 0.025)
  const gl = gp.len
  const peak = eave + 1.48
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0xa8a49e, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03), gp.pt(0, eave + 0.09, 0.03))
  b.quad('flat', 0xa8a49e, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.09, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03))

  if (!near) return
  // Left bay: upper window + diagonal exterior stair rising to entry landing on the right
  windowPane(leftWall, leftWall.len * 0.44, floor + 2.98, 1.48, 1.18, 2, 0.03, trim)
  const steps = 8
  for (let i = 0; i < steps; i++) {
    const t = i / steps
    const su = 0.25 + t * (leftWall.len - 0.85)
    const sy = floor + 0.22 + t * 2.15
    leftWall.ledge(0x63605c, su, sy, 0.52, 0.22, 0.72, 0.36)
  }
  // Landing railing & recessed door at top of stair
  const stairLen = leftWall.len - 0.85
  for (let i = 0; i <= 4; i++) {
    const t = i / 4
    leftWall.ledge(0x282b2e, 0.25 + t * stairLen, floor + 0.62 + t * 2.15, 0.04, 0.78, 0.04, 0.72)
  }
  b.quad(
    'flat',
    0x282b2e,
    leftWall.pt(0.25, floor + 0.96, 0.74),
    leftWall.pt(0.25 + stairLen, floor + 3.11, 0.74),
    leftWall.pt(0.25 + stairLen, floor + 3.18, 0.74),
    leftWall.pt(0.25, floor + 1.03, 0.74),
  )
  leftWall.face('flat', 0x26282a, leftWall.len - 0.9, floor + 2.38, 0.85, 2.05, 0.04)

  // Right bay: paired double-hung upper windows over 4x4 white paneled garage door
  const rMid = rightWall.len / 2
  windowPane(rightWall, rMid - 0.82, floor + 2.98, 1.24, 1.38, 2, 0.03, trim)
  windowPane(rightWall, rMid + 0.82, floor + 2.98, 1.24, 1.38, 2, 0.03, trim)
  paneledGarage(rightWall, rMid, floor, 2.48, 2.16, 0xd8d6d2, 0x5c5854, 0x585c62, 3, 0x2f363c)
}

function buildBlueCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // p[0]->p[1]: north-facing long side wall (east to west)
  // p[1]->p[2]: west-facing street front (north to south)
  const sideWall = new Wall(b, ...p[0], ...p[1])
  const frontWall = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(frontWall, frontWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x4b9bc4
  const darkPaint = 0x3b7fa3
  const trim = 0xdbe3e8

  shell(b, parts, p, lo, eave, paint, darkPaint)
  sideWall.ledge(trim, sideWall.len / 2, eave + 0.03, sideWall.len + 0.04, 0.14, 0.18, 0.03)
  frontWall.ledge(trim, frontWall.len / 2, eave + 0.03, frontWall.len + 0.04, 0.14, 0.18, 0.03)

  if (!near) return
  // Long north side wall: solid gray horizontal-slat fence along lower level + 1 small upper window at rear (u ~ 0.14 * len)
  sideWall.face('flat', 0x7a7c7e, 0.08, floor, sideWall.len - 0.16, 2.55, 0.18)
  for (let y = floor + 0.32; y < floor + 2.48; y += 0.36) {
    sideWall.ledge(0x646668, sideWall.len / 2, y, sideWall.len - 0.14, 0.04, 0.04, 0.2)
  }
  sideWall.ledge(0x555759, sideWall.len / 2, floor + 2.56, sideWall.len - 0.12, 0.08, 0.1, 0.2)
  // Small rear upper window
  windowPane(sideWall, sideWall.len * 0.16, floor + 3.15, 0.96, 1.15, 1, 0.03, trim)

  // West corner front: corner picture window at north corner (u=0.22*len) + small right window + lower entry & garage
  const fLen = frontWall.len
  windowPane(frontWall, fLen * 0.24, floor + 2.95, 2.28, 1.62, 3, 0.03, trim)
  windowPane(frontWall, fLen * 0.72, floor + 3.05, 1.25, 1.42, 1, 0.03, trim)
  frontWall.face('flat', 0x1e2b33, fLen * 0.24 - 0.56, floor, 1.12, 2.22, 0.025)
  frontWall.face('flat', 0x2c3c45, fLen * 0.24 - 0.44, floor, 0.88, 2.12, 0.04)
  paneledGarage(frontWall, fLen * 0.7, floor, 2.46, 2.2, 0x3b7a9e, 0x285670, 0x2e6482)
}

export function taravalFinalTrio(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === taupeHouse) buildTaupeHouse(b, lot, parts, near)
  else if (lot.id === gableStair) buildGableStair(b, lot, parts, near)
  else if (lot.id === blueCorner) buildBlueCorner(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
