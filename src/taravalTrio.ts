import { type Batch, type Building, Wall } from './geometry'
import { arch, ivory, panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type TrioLot = {
  anchor: number
  count: number
  base: number
  top: number
}

const blueHouse = '0152229'
const darkStepped = '0153019'
const tealMansard = '0149261'

const lots = new Map<string, TrioLot>([
  [blueHouse, { anchor: -9190.39, count: 4, base: 11.64, top: 17.27 }],
  [darkStepped, { anchor: -9198.77, count: 6, base: 11.34, top: 16.83 }],
  [tealMansard, { anchor: -9185.95, count: 4, base: 12.57, top: 18.24 }],
])

export const taravalTrioSite = (id: string) => lots.has(id)

function whiteGarageDoor(w: Wall, u: number, floor: number, width: number, height: number, color = 0xdde0e4) {
  const l = u - width / 2
  w.face('flat', 0x3b4248, l - 0.06, floor - 0.04, width + 0.12, height + 0.08, 0.024)
  w.face('flat', color, l, floor, width, height, 0.04)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      w.face(
        'flat',
        0xc4c9cf,
        l + (col * width) / 4 + 0.06,
        floor + row * (height / 4) + 0.06,
        width / 4 - 0.12,
        height / 4 - 0.12,
        0.052,
      )
    }
  }
}

function buildBlueHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x7c97ad
  const trim = 0x9eb3c4
  const darkTrim = 0x342f32

  shell(b, parts, p, lo, eave, paint, 0x62788a)

  // Shallow stepped cornice molding: slightly taller left half
  const split = wall.len * 0.56
  const leftCap = panel(wall, 0, split, 0.03)
  b.quad('flat', paint, leftCap.pt(0, eave, 0), leftCap.pt(split, eave, 0), leftCap.pt(split, eave + 0.18, 0), leftCap.pt(0, eave + 0.18, 0))
  leftCap.ledge(trim, split / 2, eave + 0.22, split + 0.04, 0.1, 0.2, 0.02)
  wall.ledge(trim, wall.len / 2, eave + 0.02, wall.len + 0.06, 0.1, 0.2, 0.03)
  wall.ledge(0x6d899f, wall.len - 0.16, (lo + eave) / 2, 0.08, eave - lo, 0.08, 0.04)

  if (!near) return
  const leftU = wall.len * 0.28
  const rightU = wall.len * 0.74

  // Upper windows: wide 3-part left, 2-pane right, dark outer frames
  windowPane(wall, leftU, floor + 2.98, 2.38, 1.56, 3, 0.03, darkTrim)
  windowPane(wall, rightU, floor + 3.04, 1.88, 1.48, 2, 0.03, darkTrim)

  // Ground floor: recessed dark barred entry door on left, white paneled garage door on right
  wall.face('flat', 0x1a1e22, leftU - 0.58, floor, 1.16, 2.28, 0.02)
  wall.face('flat', 0x2c3036, leftU - 0.46, floor, 0.92, 2.2, 0.035)
  for (let dx = -0.34; dx <= 0.35; dx += 0.17)
    wall.ledge(0x52575e, leftU + dx, floor + 1.1, 0.025, 2.16, 0.03, 0.05)

  whiteGarageDoor(wall, rightU, floor, 2.48, 2.22, 0xd8dde2)
}

function buildDarkStepped(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const leftWall = new Wall(b, ...p[2], ...p[3])
  const rightWall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(rightWall, rightWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x323b42
  const trim = 0xe8eaed

  shell(b, parts, p, lo, eave, paint, 0x262d33)

  // Stepped taller parapet along right projecting bay
  const stepH1 = eave + 0.42
  const stepH2 = eave + 0.68
  const stepA = panel(rightWall, 0, 0.55, 0.02)
  b.quad('flat', paint, stepA.pt(0, eave, 0), stepA.pt(0.55, eave, 0), stepA.pt(0.55, stepH1, 0), stepA.pt(0, stepH1, 0))
  const stepB = panel(rightWall, 0.55, rightWall.len, 0.02)
  b.quad('flat', paint, stepB.pt(0, eave, 0), stepB.pt(stepB.len, eave, 0), stepB.pt(stepB.len, stepH2, 0), stepB.pt(0, stepH2, 0))
  stepB.ledge(0x424c54, stepB.len / 2, stepH2 + 0.04, stepB.len + 0.04, 0.1, 0.2, 0.02)

  if (!near) return
  // Left recessed bay: 2-pane white-framed upper window
  windowPane(leftWall, leftWall.len / 2, floor + 3.04, 1.38, 1.48, 2, 0.03, trim)

  // Right projecting bay: 2-pane white-framed upper window & dark garage door with white surround
  const rMid = rightWall.len / 2
  windowPane(rightWall, rMid, floor + 3.04, 1.72, 1.56, 2, 0.03, trim)
  const garW = 2.52
  const garH = 2.22
  const garL = rMid - garW / 2
  rightWall.face('flat', trim, garL - 0.09, floor - 0.04, garW + 0.18, garH + 0.09, 0.022)
  rightWall.face('flat', 0x22282d, garL, floor, garW, garH, 0.038)
}

function buildTealMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x3c7d78
  const trim = 0xe8e2d8
  const roofBrown = 0x593d33

  shell(b, parts, p, lo, eave, paint, 0x453129)

  // Right projecting bay with taller brown shingle mansard roof cap
  const split = wall.len * 0.48
  const bayOut = 0.24
  const bay = panel(wall, split, wall.len, bayOut)
  wall.face('flat', paint, split, lo, wall.len - split, eave - lo, bayOut)
  const side = new Wall(b, ...point(wall, split, 0), ...point(wall, split, bayOut))
  side.face('flat', 0x2f635f, 0, lo, side.len, eave - lo)

  // Brown shingle mansard caps on both halves (right slightly taller)
  wall.ledge(roofBrown, split / 2, eave + 0.26, split + 0.08, 0.52, 0.44, 0.06)
  bay.ledge(roofBrown, bay.len / 2, eave + 0.42, bay.len + 0.1, 0.84, 0.46, 0.06)

  if (!near) return
  const leftU = split / 2
  const gMid = bay.len / 2

  // Upper windows: left 2-pane, right wide 3-part on projecting bay
  windowPane(wall, leftU, floor + 3.04, 1.88, 1.48, 2, 0.03, trim)
  windowPane(bay, gMid, floor + 2.94, 2.38, 1.62, 3, 0.03, trim)

  // Ground floor: teal-and-cream paneled garage door on left with twin white diamonds
  const garW = 2.48
  const garH = 2.22
  const garL = leftU - garW / 2
  wall.face('flat', trim, garL - 0.07, floor - 0.04, garW + 0.14, garH + 0.08, 0.022)
  wall.face('flat', paint, garL, floor, garW, garH, 0.036)
  for (let row = 0; row < 4; row++) {
    wall.ledge(trim, leftU, floor + row * (garH / 4) + 0.22, garW - 0.06, 0.12, 0.03, 0.048)
  }
  for (const u of [garL - 0.24, garL + garW + 0.24]) {
    b.quad('flat', ivory,
      wall.pt(u, floor + 1.56, 0.05),
      wall.pt(u + 0.11, floor + 1.42, 0.05),
      wall.pt(u, floor + 1.28, 0.05),
      wall.pt(u - 0.11, floor + 1.42, 0.05))
  }

  // Ground-right arched cream/iron doorway
  arch(bay, gMid, floor, 0.62, 1.66, 0.46, 0.03, trim, 0x203836)
}

export function taravalTrio(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === blueHouse) buildBlueHouse(b, lot, parts, near)
  else if (lot.id === darkStepped) buildDarkStepped(b, lot, parts, near)
  else if (lot.id === tealMansard) buildTealMansard(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
