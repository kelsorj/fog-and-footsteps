import { type Batch, type Building, Wall } from './geometry'
import { arch, panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type PairLot = {
  anchor: number
  count: number
  edge: number
  base: number
  top: number
}

const oliveHouse = '0152656'
const mauveHouse = '0152783'

const lots = new Map<string, PairLot>([
  [oliveHouse, { anchor: -9196.41, count: 4, edge: 0, base: 12.24, top: 17.9 }],
  [mauveHouse, { anchor: -9187.13, count: 4, edge: 2, base: 12.14, top: 17.78 }],
])

export const taravalPairSite = (id: string) => lots.has(id)

function buildOliveHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x5c5b40
  const trim = 0xc8bfa8
  const coping = 0x827f75
  const winTrim = 0xe8e6e0

  shell(b, parts, p, lo, eave, paint, 0x4b4a36)

  // Left slightly projecting bay with shallow peaked pediment
  const split = wall.len * 0.44
  const bayOut = 0.22
  const bay = panel(wall, 0, split, bayOut)
  wall.face('flat', paint, 0, lo, split, eave - lo, bayOut)
  const side = new Wall(b, ...point(wall, split, 0), ...point(wall, split, bayOut))
  side.face('flat', 0x4c4b34, 0, lo, side.len, eave - lo)

  const gMid = bay.len / 2
  const peak = eave + 0.72
  b.triangle('flat', paint, bay.pt(0, eave, 0), bay.pt(bay.len, eave, 0), bay.pt(gMid, peak, 0))
  b.rod(coping, bay.pt(0, eave, 0.04), bay.pt(gMid, peak, 0.04), 0.14)
  b.rod(coping, bay.pt(bay.len, eave, 0.04), bay.pt(gMid, peak, 0.04), 0.14)

  // Right flat cornice lip
  wall.ledge(coping, (split + wall.len) / 2, eave + 0.04, wall.len - split + 0.06, 0.16, 0.24, 0.04)

  // Downspout on right edge
  wall.ledge(0x88847a, wall.len - 0.16, (lo + eave) / 2, 0.08, eave - lo, 0.08, 0.05)

  if (!near) return
  const rightU = (split + wall.len) / 2

  // Upper windows: wide 3-part on left bay, 2-pane on right bay
  windowPane(bay, gMid, floor + 2.98, 2.24, 1.56, 3, 0.03, winTrim)
  windowPane(wall, rightU, floor + 3.06, 1.88, 1.48, 2, 0.03, winTrim)

  // Subtle horizontal belt trim separating stories on left bay
  bay.ledge(trim, gMid, floor + 2.66, bay.len + 0.12, 0.09, 0.14, 0.06)

  // Ground floor: dark arched entry doorway on left, olive-taupe garage door with 3 glass lights on right
  arch(bay, gMid, floor, 0.62, 1.66, 0.48, 0.03, 0x3b3a2e, 0x181a1c)

  const garW = 2.48
  const garH = 2.22
  const garL = rightU - garW / 2
  wall.face('flat', 0x454434, garL - 0.07, floor - 0.04, garW + 0.14, garH + 0.08, 0.022)
  wall.face('flat', 0x736f5e, garL, floor, garW, garH, 0.038)
  for (const dx of [-0.62, 0, 0.62])
    wall.face('flat', 0x2a2e33, rightU + dx - 0.24, floor + 1.62, 0.48, 0.34, 0.052)
}

function buildMauveHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x8f7e83
  const darkTrim = 0x342f32
  const winTrim = 0xdad6da

  shell(b, parts, p, lo, eave, paint, 0x706266)

  // Flat stepped parapet: left lower, right slightly higher
  const split = wall.len * 0.44
  const stepTop = eave + 0.26
  const rightCap = panel(wall, split, wall.len, 0.03)
  b.quad('flat', paint, rightCap.pt(0, eave, 0), rightCap.pt(rightCap.len, eave, 0), rightCap.pt(rightCap.len, stepTop, 0), rightCap.pt(0, stepTop, 0))
  rightCap.ledge(0x7c6c71, rightCap.len / 2, stepTop + 0.04, rightCap.len + 0.04, 0.12, 0.22, 0.02)
  wall.ledge(0x7c6c71, split / 2, eave + 0.04, split + 0.04, 0.12, 0.22, 0.03)

  if (!near) return
  const leftU = split / 2
  const rightU = (split + wall.len) / 2

  // Upper windows: left 2-pane, right wide 3-part with dark outer frame
  windowPane(wall, leftU, floor + 3.06, 1.88, 1.48, 2, 0.03, winTrim)
  wall.ledge(darkTrim, leftU, floor + 3.04, 2.02, 0.06, 0.07, 0.06)
  wall.ledge(darkTrim, leftU, floor + 4.54, 2.02, 0.06, 0.07, 0.06)

  windowPane(wall, rightU, floor + 2.96, 2.42, 1.62, 3, 0.03, winTrim)
  wall.ledge(darkTrim, rightU, floor + 2.94, 2.56, 0.06, 0.07, 0.06)
  wall.ledge(darkTrim, rightU, floor + 4.58, 2.56, 0.06, 0.07, 0.06)

  // Ground floor: dusty mauve-gray garage door on left, recessed dark entry doorway on right
  const garW = 2.48
  const garH = 2.22
  const garL = leftU - garW / 2
  wall.face('flat', darkTrim, garL - 0.07, floor - 0.04, garW + 0.14, garH + 0.08, 0.022)
  wall.face('flat', 0x7d6e73, garL, floor, garW, garH, 0.038)

  wall.face('flat', 0x1e1c20, rightU - 0.58, floor, 1.16, 2.3, 0.02)
  wall.face('flat', 0x352e31, rightU - 0.46, floor, 0.92, 2.22, 0.036)
}

export function taravalPair(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === oliveHouse) buildOliveHouse(b, lot, parts, near)
  else if (lot.id === mauveHouse) buildMauveHouse(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
