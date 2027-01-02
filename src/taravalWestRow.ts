import { type Batch, type Building, Wall } from './geometry'
import { arch, panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type RowLot = {
  anchor: number
  count: number
  edge: number
  base: number
  top: number
}

const navyThree = '0139896'
const lavenderTwo = '0131588'
const slateGable = '0137609'

const lots = new Map<string, RowLot>([
  [navyThree, { anchor: -9074.28, count: 4, edge: 0, base: 15.06, top: 23.87 }],
  [lavenderTwo, { anchor: -9082.6, count: 8, edge: 1, base: 14.64, top: 20.51 }],
  [slateGable, { anchor: -9090.39, count: 8, edge: 1, base: 14.53, top: 20.27 }],
])

export const taravalWestRowSite = (id: string) => lots.has(id)

function whiteGarageDoor(w: Wall, u: number, floor: number, width: number, height: number, panels = true) {
  const l = u - width / 2
  w.face('flat', 0x45494e, l - 0.06, floor - 0.04, width + 0.12, height + 0.08, 0.024)
  w.face('flat', 0xdcdde2, l, floor, width, height, 0.04)
  if (!panels) return
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      w.face(
        'flat',
        0xc4c6cd,
        l + (col * width) / 4 + 0.06,
        floor + row * (height / 4) + 0.06,
        width / 4 - 0.12,
        height / 4 - 0.12,
        0.052,
      )
    }
  }
}

function buildNavyThree(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x3b4958
  const bayPaint = 0x344250
  const trim = 0xeaecee

  shell(b, parts, p, lo, eave, paint, 0x4a5460)

  const split = wall.len * 0.48
  const bayOut = 0.28
  wall.face('flat', bayPaint, split, lo, wall.len - split, eave - lo, bayOut)
  const side = new Wall(b, ...point(wall, split, 0), ...point(wall, split, bayOut))
  side.face('flat', 0x2a3542, 0, lo, side.len, eave - lo)

  wall.ledge(0xd6dae0, split / 2, eave + 0.04, split + 0.04, 0.1, 0.18, 0.04)
  wall.ledge(0xd6dae0, (split + wall.len) / 2, eave + 0.06, wall.len - split + 0.04, 0.1, 0.18, bayOut + 0.04)
  wall.ledge(0xc4c8cf, 0.16, (lo + eave) / 2, 0.09, eave - lo, 0.09, 0.05)

  if (!near) return
  const leftU = split / 2
  const rightU = (split + wall.len) / 2

  windowPane(wall, leftU, floor + 6.1, 2.02, 1.18, 2, 0.03, trim)
  windowPane(wall, rightU, floor + 6.1, 1.94, 1.16, 2, bayOut + 0.03, trim)

  windowPane(wall, leftU, floor + 3.05, 2.18, 1.56, 3, 0.03, trim)
  windowPane(wall, rightU, floor + 3.12, 1.48, 1.44, 2, bayOut + 0.03, trim)

  whiteGarageDoor(wall, leftU, floor, 2.68, 2.26, true)
  wall.face('flat', 0x1e242a, rightU - 0.56, floor, 1.12, 2.34, bayOut + 0.01)
  wall.face('flat', 0x2e343c, rightU - 0.44, floor, 0.88, 2.24, bayOut + 0.025)
}

function buildLavenderTwo(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xb6b8c4
  const trim = 0xe8e9ee

  shell(b, parts, p, lo, eave, paint, 0x8d909b)
  wall.ledge(0xc4c6d0, wall.len / 2, eave + 0.04, wall.len + 0.08, 0.14, 0.22, 0.04)

  if (!near) return
  const leftU = wall.len * 0.26
  const rightU = wall.len * 0.72

  windowPane(wall, leftU, floor + 2.95, 2.32, 1.62, 3, 0.03, trim)
  windowPane(wall, rightU, floor + 3.05, 1.88, 1.54, 2, 0.03, trim)

  wall.ledge(0xdedfe4, rightU, floor + 2.9, 2.28, 0.42, 0.36, 0.16)
  wall.ledge(0xcaccd4, rightU, floor + 2.7, 2.28, 0.08, 0.38, 0.16)

  wall.face('flat', 0x222024, leftU - 0.56, floor, 1.12, 2.32, 0.02)
  wall.face('flat', 0x3b312d, leftU - 0.44, floor, 0.88, 2.22, 0.036)
  whiteGarageDoor(wall, rightU, floor, 2.52, 2.26, true)
}

function buildSlateGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x424e5d
  const accent = 0x754143
  const trim = 0xdad5d0

  shell(b, parts, p, lo, eave, paint, 0x56383a)

  const split = wall.len * 0.44
  const bayW = wall.len - split
  const bayOut = 0.24
  const bay = panel(wall, split, wall.len, bayOut)
  wall.face('flat', paint, split, lo, bayW, eave - lo, bayOut)
  const side = new Wall(b, ...point(wall, split, 0), ...point(wall, split, bayOut))
  side.face('flat', 0x343e4a, 0, lo, side.len, eave - lo)

  const peak = eave + 1.24
  const gMid = bay.len / 2
  b.triangle('flat', 0x4f3b41, bay.pt(0, eave, 0), bay.pt(bay.len, eave, 0), bay.pt(gMid, peak, 0))
  b.rod(accent, bay.pt(0, eave, 0.05), bay.pt(gMid, peak, 0.05), 0.14)
  b.rod(accent, bay.pt(bay.len, eave, 0.05), bay.pt(gMid, peak, 0.05), 0.14)

  wall.ledge(0x633c3e, split / 2, eave + 0.18, split + 0.1, 0.36, 0.5, 0.04)

  if (!near) return
  const leftU = split / 2
  const rightU = split + bayW / 2

  windowPane(wall, leftU, floor + 3.02, 1.72, 1.48, 2, 0.03, trim)
  wall.ledge(accent, leftU, floor + 4.5, 1.84, 0.06, 0.08, 0.06)
  windowPane(bay, gMid, floor + 2.94, 2.24, 1.62, 3, 0.03, trim)
  bay.ledge(accent, gMid, floor + 4.56, 2.36, 0.06, 0.08, 0.06)

  bay.face('flat', 0x2d3540, gMid - 0.18, eave + 0.42, 0.36, 0.44, 0.045)

  const garW = 2.24
  wall.face('flat', accent, leftU - garW / 2 - 0.09, floor, garW + 0.18, 2.32, 0.022)
  wall.face('flat', 0x3b3f47, leftU - garW / 2, floor, garW, 2.24, 0.038)
  arch(wall, rightU, floor, 0.58, 1.7, 0.48, bayOut + 0.03, accent, 0x202329)

  wall.ledge(accent, wall.len / 2, floor + 2.52, wall.len + 0.04, 0.08, 0.08, bayOut + 0.03)
}

export function taravalWestRow(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === navyThree) buildNavyThree(b, lot, parts, near)
  else if (lot.id === lavenderTwo) buildLavenderTwo(b, lot, parts, near)
  else if (lot.id === slateGable) buildSlateGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
