import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const cornerMansard = '0072835'
const pinkFlat = '0092404'
const skyBlueCorner = '0092560'

const lots = new Map<string, LotMeta>([
  [cornerMansard, { anchor: -9001.45, count: 12, base: 13.77, top: 17.73 }],
  [pinkFlat, { anchor: -9025.48, count: 14, base: 15.54, top: 19.39 }],
  [skyBlueCorner, { anchor: -9030.04, count: 10, base: 16.05, top: 20.03 }],
])

export const sunsetBatch02004Site = (id: string) => lots.has(id)

function buildCornerMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Corner lot: e5 (p[5]->p[6], len 15.61) faces north along cross street; e6..e10 face west.
  const north = new Wall(b, ...p[5], ...p[6])
  const westBay = new Wall(b, ...p[6], ...p[7])
  const westBayN = new Wall(b, ...p[7], ...p[8])
  const westBayF = new Wall(b, ...p[8], ...p[9])
  const westEntry = new Wall(b, ...p[10], ...p[11])

  const floor = b.at(...point(north, north.len * 0.6, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const wallBlue = 0xadb5c4
  const wallShade = 0x8f97a6
  const trim = 0xe9ecf0
  const roofBrown = 0x6b472d
  const roofDark = 0x4f3320
  const stoneBase = 0x6e6252
  const stoneLite = 0x8b7e6b
  const darkGlass = 0x262c32

  shell(b, parts, p, lo, eave, wallBlue, wallShade)

  // Brown mansard shingle crown wrapping the west/corner half of the north wall & west bay
  const mLen = 6.2
  const mStart = north.len - mLen
  const mTop = eave + 1.55
  north.ledge(roofBrown, mStart + mLen / 2, eave - 0.05, mLen + 0.14, 1.6, 0.34, 0.08)
  north.ledge(roofDark, mStart + mLen / 2, mTop - 0.08, mLen + 0.18, 0.12, 0.38, 0.08)
  for (let u = mStart + 0.45; u < north.len - 0.2; u += 0.65) {
    north.face('flat', roofDark, u, eave + 0.06, 0.05, 1.38, 0.245)
  }

  // Wrap mansard shingle fascia onto west front bays
  for (const w of [westBay, westBayN, westBayF]) {
    w.ledge(roofBrown, w.len / 2, eave - 0.05, w.len + 0.16, 1.6, 0.34, 0.08)
    w.ledge(roofDark, w.len / 2, mTop - 0.08, w.len + 0.2, 0.12, 0.38, 0.08)
    for (let u = 0.35; u < w.len - 0.2; u += 0.6) {
      w.face('flat', roofDark, u, eave + 0.06, 0.05, 1.38, 0.245)
    }
  }
  lot.top = Math.max(lot.top, mTop)

  // Parapet coping on the lower east half of the north wall
  north.ledge(wallShade, mStart / 2, eave, mStart + 0.1, 0.16, 0.22, 0.1)

  if (!near) return

  // Dark stone wainscot along north wall base and corner piers
  north.face('flat', stoneBase, 0, lo, north.len, floor - lo + 0.92, 0.05)
  for (let u = 0.6; u < north.len - 0.5; u += 1.2) {
    north.face('flat', stoneLite, u, floor + 0.2, 0.55, 0.24, 0.062)
  }
  // Small white-trimmed vertical window on the lower east side of north wall
  windowPane(north, north.len * 0.32, floor + 1.45, 0.95, 1.25, 2, 0.06, trim)

  // Corner bay multi-pane windows (north corner & west face)
  windowPane(north, north.len - 2.35, floor + 1.25, 2.25, 1.58, 3, 0.06, trim)
  windowPane(westBay, westBay.len * 0.5, floor + 1.25, 1.9, 1.58, 2, 0.06, trim)
  windowPane(westBayF, westBayF.len * 0.5, floor + 1.25, 1.15, 1.58, 2, 0.06, trim)
  westBay.face('flat', stoneBase, 0, lo, westBay.len, floor - lo + 1.15, 0.06)
  westBayF.face('flat', stoneBase, 0, lo, westBayF.len, floor - lo + 1.15, 0.06)
  westBayN.face('flat', stoneBase, 0, lo, westBayN.len, floor - lo + 1.15, 0.06)

  // Stone corner pier + small white awning over south-west entry
  westEntry.face('flat', darkGlass, westEntry.len * 0.3, floor + 0.1, 0.98, 2.15, 0.05)
  westEntry.ledge(trim, westEntry.len * 0.5, floor + 2.35, 1.45, 0.18, 0.65, 0.3)
  westEntry.face('flat', stoneBase, 0, lo, 0.55, floor - lo + 2.35, 0.07)
}

function buildPinkFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: e0 (north bay), e2 (center bay), e4 (south bay)
  const northBay = new Wall(b, ...p[0], ...p[1])
  const centerBay = new Wall(b, ...p[2], ...p[3])
  const southBay = new Wall(b, ...p[4], ...p[5])
  const southStep = new Wall(b, ...p[3], ...p[4])
  const northStep = new Wall(b, ...p[1], ...p[2])

  const floor = b.at(...point(northBay, northBay.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const pink = 0xe39fa6
  const pinkShade = 0xcf8991
  const pinkTrim = 0xf0c2c7
  const darkEntry = 0x2b2022
  const darkGlass = 0x23282e
  const trim = 0xf4ecee

  shell(b, parts, p, lo, eave, pink, pinkShade)

  // Projecting flat parapet cornice wrapping the west front
  for (const w of [northBay, centerBay, southBay]) {
    w.ledge(pinkTrim, w.len / 2, eave - 0.22, w.len + 0.24, 0.28, 0.42, 0.2)
    w.ledge(pinkShade, w.len / 2, eave + 0.06, w.len + 0.28, 0.1, 0.46, 0.22)
  }
  southStep.ledge(pinkTrim, southStep.len / 2, eave - 0.22, southStep.len + 0.18, 0.28, 0.36, 0.18)
  northStep.ledge(pinkTrim, northStep.len / 2, eave - 0.22, northStep.len + 0.18, 0.28, 0.36, 0.18)

  if (!near) return

  // Left/north bay: wide picture window with dark glass and crisp light frame
  windowPane(northBay, northBay.len * 0.5, floor + 1.05, 1.9, 1.48, 2, 0.06, trim)

  // Center bay: dark recessed entry door flanked by stepped pink porch wing walls
  centerBay.face('flat', darkEntry, centerBay.len * 0.5 - 0.52, floor + 0.18, 1.04, 2.22, 0.05)
  centerBay.ledge(pinkTrim, centerBay.len * 0.5, floor + 2.45, 1.32, 0.14, 0.18, 0.08)
  centerBay.ledge(pinkShade, 0.19, lo, 0.28, floor - lo + 1.05, 0.72, 0.36)
  centerBay.ledge(pinkShade, centerBay.len - 0.19, lo, 0.28, floor - lo + 1.05, 0.72, 0.36)
  centerBay.ledge(pinkTrim, 0.19, floor + 1.05, 0.34, 0.1, 0.78, 0.36)
  centerBay.ledge(pinkTrim, centerBay.len - 0.19, floor + 1.05, 0.34, 0.1, 0.78, 0.36)

  // Right/south bay: pink-framed garage door with horizontal glass band
  const gSpan = Math.min(2.05, southBay.len - 0.22)
  const gu = southBay.len * 0.5
  southBay.face('flat', pinkShade, gu - gSpan / 2 - 0.06, floor, gSpan + 0.12, 2.15, 0.04)
  southBay.face('flat', pinkTrim, gu - gSpan / 2, floor + 0.04, gSpan, 2.02, 0.055)
  southBay.face('flat', darkGlass, gu - gSpan / 2 + 0.12, floor + 1.48, gSpan - 0.24, 0.26, 0.068)
  southBay.face('flat', darkGlass, gu - gSpan / 2 + 0.12, floor + 0.75, gSpan - 0.24, 0.08, 0.066)
}

function buildSkyBlueCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Corner lot: e6 (p[6]->p[7], len 6.81) faces east toward camera; e5 (p[5]->p[6], len 15.76) faces south.
  const east = new Wall(b, ...p[6], ...p[7])
  const south = new Wall(b, ...p[5], ...p[6])

  const floor = b.at(...point(east, east.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sky = 0x8eaec7
  const skyShade = 0x7394ae
  const trim = 0xf2f5f7
  const doorGreen = 0x5c7f7c
  const fenceBlue = 0x99b8d0

  shell(b, parts, p, lo, eave, sky, skyShade)

  // Low flat parapet fascia cap wrapping east and south walls
  east.ledge(skyShade, east.len / 2, eave, east.len + 0.1, 0.16, 0.24, 0.12)
  south.ledge(skyShade, south.len / 2, eave, south.len + 0.1, 0.16, 0.24, 0.12)

  if (!near) return

  // East face: pair of white-trimmed 2-pane windows + green-grey door near left (south) corner
  windowPane(east, east.len * 0.52, floor + 1.25, 1.55, 1.32, 2, 0.06, trim)
  windowPane(east, east.len * 0.78, floor + 1.25, 1.05, 1.22, 1, 0.06, trim)
  east.face('flat', doorGreen, east.len * 0.14 - 0.46, floor + 0.08, 0.92, 2.08, 0.05)
  east.ledge(trim, east.len * 0.14, floor + 2.16, 1.08, 0.09, 0.12, 0.07)

  // South side: light-trimmed windows and pale blue vertical wood fence strip near corner
  windowPane(south, south.len * 0.76, floor + 1.25, 1.35, 1.25, 2, 0.06, trim)
  south.face('flat', fenceBlue, south.len * 0.1, floor, 4.2, 1.42, 0.18)
  south.ledge(trim, south.len * 0.1 + 2.1, floor + 1.42, 4.28, 0.08, 0.22, 0.18)
}

export function sunsetBatch02004(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === cornerMansard) buildCornerMansard(b, lot, parts, near)
  else if (lot.id === pinkFlat) buildPinkFlat(b, lot, parts, near)
  else if (lot.id === skyBlueCorner) buildSkyBlueCorner(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
