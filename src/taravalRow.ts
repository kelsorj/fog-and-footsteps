import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, point, shell, shrub, slate, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type RowLot = {
  anchor: number
  count: number
  edge: number
  base: number
  top: number
}

const slateHouse = '0153601'
const oliveHouse = '0150662'
const grayHouse = '0031894'

const lots = new Map<string, RowLot>([
  [slateHouse, { anchor: -8938.11, count: 4, edge: 2, base: 23.77, top: 29.42 }],
  [oliveHouse, { anchor: -8945.91, count: 4, edge: 2, base: 23.35, top: 29.12 }],
  [grayHouse, { anchor: -8944.84, count: 8, edge: 0, base: 22.71, top: 28.53 }],
])

export const taravalRowSite = (id: string) => lots.has(id)

function whiteGarageDoor(w: Wall, u: number, floor: number, width: number, height: number, panels: boolean) {
  const l = u - width / 2
  w.face('flat', 0x454547, l - 0.06, floor - 0.05, width + 0.12, height + 0.09, 0.024)
  w.face('flat', 0xf0eee8, l, floor, width, height, 0.04)
  if (!panels) return
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const glass = row === 3
      w.face(
        'flat',
        glass ? slate : 0xdad7cf,
        l + (col * width) / 4 + 0.05,
        floor + row * (height / 4) + 0.07,
        width / 4 - 0.1,
        height / 4 - 0.14,
        0.054,
        undefined,
        glass ? 1 : 0.85,
      )
    }
  }
}

function buildSlateHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const paint = 0x62808b
  const trim = 0xf1f0eb
  const eave = lot.top
  const stepX = wall.len * 0.57
  const stepTop = eave + 0.34

  shell(b, parts, p, lo, eave, paint, 0x5c6368)
  // Taller left parapet tier stepping down toward the olive house.
  const leftCap = panel(wall, 0, stepX, 0.03)
  b.quad('flat', paint, leftCap.pt(0, eave, 0), leftCap.pt(stepX, eave, 0), leftCap.pt(stepX - 0.18, stepTop, 0), leftCap.pt(0, stepTop, 0))
  leftCap.ledge(paint, (stepX - 0.09) / 2, stepTop + 0.04, stepX - 0.08, 0.12, 0.24, 0.02)
  wall.ledge(0x4b636d, wall.len / 2, eave + 0.02, wall.len + 0.06, 0.09, 0.22, 0.03)

  if (!near) return
  const upY = floor + 2.86
  // Upper-left wide 4-pane white-trimmed window.
  windowPane(wall, 2.02, upY, 2.55, 1.72, 4, 0.03, trim)
  wall.ledge(trim, 2.02, upY + 0.86, 2.5, 0.045, 0.05, 0.088)
  // Upper-right 2-pane white-trimmed window.
  windowPane(wall, 5.65, upY, 1.82, 1.72, 2, 0.03, trim)
  wall.ledge(trim, 5.65, upY + 0.86, 1.76, 0.045, 0.05, 0.088)

  // Ground-left recessed doorway.
  const doorU = 1.92
  wall.face('flat', 0x26292d, doorU - 0.56, floor, 1.12, 2.24, 0.02)
  wall.face('flat', 0x6f6870, doorU - 0.46, floor, 0.92, 2.16, 0.035)
  wall.ledge(0xc4b8a6, doorU + 0.34, floor + 1.0, 0.06, 0.12, 0.06, 0.07)

  // Ground-right single blue-gray garage door with white frame and twin horizontal glass lights.
  const garU = 5.62, garW = 2.46, garH = 2.24
  wall.face('flat', trim, garU - garW / 2 - 0.09, floor, garW + 0.18, garH + 0.09, 0.022)
  wall.face('flat', 0x56717b, garU - garW / 2, floor, garW, garH, 0.04)
  for (const dx of [-0.56, 0.56])
    wall.face('flat', 0x252c31, garU + dx - 0.5, floor + 1.5, 1.0, 0.28, 0.055)
  wall.ledge(0x4b636d, garU, floor + 1.5, garW, 0.04, 0.04, 0.06)
}

function buildOliveHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const paint = 0x465249
  const tanTrim = 0xa69b84
  const woodTrim = 0xb09068
  const eave = lot.top

  shell(b, parts, p, lo, eave, paint, 0x3b3d3a)

  // Right-half projecting bay with Spanish stepped gable parapet.
  const bayL = 3.45, bayR = wall.len
  const bayW = bayR - bayL
  const bayOut = 0.22
  const peak = eave + 1.26
  const bay = panel(wall, bayL, bayR, bayOut)
  wall.face('flat', paint, bayL, lo, bayW, eave - lo, bayOut)
  for (const u of [bayL, bayR]) {
    const side = new Wall(b, ...point(wall, u, 0), ...point(wall, u, bayOut))
    side.face('flat', 0x3c473f, 0, lo, side.len, eave - lo)
  }
  const gL = 0, gR = bay.len, gM = bay.len / 2
  b.quad('flat', paint, bay.pt(gL, eave, 0), bay.pt(gR, eave, 0), bay.pt(gM + 0.42, peak, 0), bay.pt(gM - 0.42, peak, 0))
  b.rod(0x3a443c, bay.pt(gL, eave, 0.04), bay.pt(gM - 0.42, peak, 0.04), 0.14)
  b.rod(0x3a443c, bay.pt(gR, eave, 0.04), bay.pt(gM + 0.42, peak, 0.04), 0.14)
  bay.ledge(0x3a443c, gM, peak + 0.04, 0.96, 0.16, 0.24, 0.02)
  // Left low dark shingle edge.
  wall.ledge(0x35322e, bayL / 2, eave + 0.05, bayL + 0.06, 0.18, 0.28, 0.02)

  if (!near) return
  const upY = floor + 2.86
  // Small louvered gable vent near peak.
  bay.face('flat', 0xc9bfa8, gM - 0.17, eave + 0.42, 0.34, 0.56, 0.045)
  for (let k = 0; k < 4; k++)
    bay.ledge(0x4b443b, gM, eave + 0.5 + k * 0.12, 0.26, 0.035, 0.03, 0.06)

  // Upper-left 2-pane tan-trimmed window.
  windowPane(wall, 1.78, upY, 1.84, 1.72, 2, 0.03, tanTrim)
  wall.ledge(tanTrim, 1.78, upY + 0.86, 1.78, 0.045, 0.05, 0.088)
  // Upper-right wide 3-part warm wood-trimmed window on projecting bay.
  windowPane(bay, gM, upY - 0.08, 2.52, 1.9, 3, 0.03, woodTrim)
  bay.ledge(woodTrim, gM, upY + 1.24, 2.48, 0.05, 0.05, 0.088)

  // Ground-left warm ochre double-leaf garage door with twin grid windows.
  const garU = 1.78, garW = 2.46, garH = 2.16
  wall.face('flat', woodTrim, garU - garW / 2 - 0.06, floor, garW + 0.12, garH + 0.08, 0.02)
  wall.face('flat', 0xa47a42, garU - garW / 2, floor, garW, garH, 0.04)
  wall.ledge(0x7c5b2f, garU, floor + garH / 2, 0.04, garH, 0.03, 0.055)
  for (const dx of [-0.58, 0.58]) {
    wall.face('flat', 0x26292a, garU + dx - 0.45, floor + 1.38, 0.9, 0.58, 0.055)
    for (let c = -1; c <= 1; c++)
      wall.ledge(0x8e6937, garU + dx + c * 0.22, floor + 1.67, 0.028, 0.58, 0.03, 0.068)
    wall.ledge(0x8e6937, garU + dx, floor + 1.67, 0.9, 0.028, 0.03, 0.068)
  }
  // Small flanking white diamond ornaments beside garage.
  for (const u of [0.34, 3.22]) {
    const c = wall.pt(u, floor + 1.48, 0.05)
    b.quad('flat', ivory,
      wall.pt(u, floor + 1.64, 0.05),
      wall.pt(u + 0.14, floor + 1.48, 0.05),
      wall.pt(u, floor + 1.32, 0.05),
      wall.pt(u - 0.14, floor + 1.48, 0.05))
    b.triangle('flat', paint, c, wall.pt(u + 0.07, floor + 1.48, 0.06), wall.pt(u, floor + 1.56, 0.06))
    b.triangle('flat', paint, c, wall.pt(u, floor + 1.4, 0.06), wall.pt(u - 0.07, floor + 1.48, 0.06))
  }

  // Ground-right arched dark doorway and flanking shrub.
  arch(bay, gM + 0.12, floor, 0.56, 1.66, 0.48, 0.035, 0x313933, 0x1b1d1d)
  shrub(bay, 1.15, 0.85, 1.65)
}

function buildGrayHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const paint = 0xa1a5a6
  const trim = 0xf2f2ee
  const eave = lot.top

  shell(b, parts, p, lo, eave, paint, 0x8d8e8c)
  // Flat horizontal parapet with shallow projecting cornice lip.
  wall.ledge(0x8c9091, wall.len / 2, eave + 0.04, wall.len + 0.1, 0.14, 0.24, 0.04)
  wall.ledge(0x939798, wall.len - 0.12, (lo + eave) / 2, 0.26, eave - lo, 0.2, 0.04)

  if (!near) return
  const upY = floor + 2.84
  // Twin upper 3-pane white-trimmed windows.
  for (const u of [1.96, 5.54])
    windowPane(wall, u, upY, 2.12, 1.68, 3, 0.03, trim)

  // Two white paneled garage doors flanking a centered recessed dark entry door.
  whiteGarageDoor(wall, 1.48, floor, 2.42, 2.18, true)
  whiteGarageDoor(wall, 6.02, floor, 2.42, 2.18, true)
  const doorU = 3.75
  wall.face('flat', 0x222325, doorU - 0.56, floor, 1.12, 2.22, 0.025)
  wall.face('flat', 0x3b3532, doorU - 0.46, floor, 0.92, 2.12, 0.038)
  wall.ledge(iron, doorU + 0.34, floor + 0.98, 0.06, 0.12, 0.06, 0.07)
}

export function taravalRow(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === slateHouse) buildSlateHouse(b, lot, parts, near)
  else if (lot.id === oliveHouse) buildOliveHouse(b, lot, parts, near)
  else if (lot.id === grayHouse) buildGrayHouse(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
