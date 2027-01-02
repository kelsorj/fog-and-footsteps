import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const twinBayCream = '0098417'
const slateBlueFlat = '0108802'
const greyHipChimney = '0139654'
const creamBox48th = '0140443'
const slateBlueMaroon = '0141490'

const lots = new Map<string, LotMeta>([
  [twinBayCream, { anchor: -9313.26, count: 13, base: 7.97, top: 14.22 }],
  [slateBlueFlat, { anchor: -9314.1, count: 12, base: 8.07, top: 14.4 }],
  [greyHipChimney, { anchor: -9303.09, count: 6, base: 8.76, top: 15.12 }],
  [creamBox48th, { anchor: -9312.15, count: 6, base: 7.89, top: 13.71 }],
  [slateBlueMaroon, { anchor: -9312.96, count: 6, base: 7.91, top: 13.7 }],
])

export const sunsetBatch01011Site = (id: string) => lots.has(id)

function buildTwinBayCream(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway / 48th Ave side front: e0 is east rear (len 7.91), west bays e3 (len 1.95) & e6 (len 1.93)
  const bayL = new Wall(b, ...p[3], ...p[4])
  const bayR = new Wall(b, ...p[6], ...p[7])
  const front = new Wall(b, ...p[2], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xc8c2b4
  const shade = 0xaba596
  const white = 0xe8eae6
  const darkEntry = 0x1c1e1e

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  front.ledge(shade, L / 2, eave - 0.08, L + 0.1, 0.18, 0.22, 0.11)
  bayL.ledge(shade, bayL.len / 2, eave - 0.08, bayL.len + 0.12, 0.18, 0.26, 0.13)
  bayR.ledge(shade, bayR.len / 2, eave - 0.08, bayR.len + 0.12, 0.18, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.22)
  if (!near) return

  // Twin projecting upper octagonal bays with crisp white-trimmed double windows
  windowPane(bayL, bayL.len / 2, floor + 2.95, 1.38, 1.48, 2, 0.06, white)
  windowPane(bayR, bayR.len / 2, floor + 2.95, 1.38, 1.48, 2, 0.06, white)
  // Ground floor: dark arched entry gate on left, cream garage door with dark glass band center, narrow side door right
  front.face('flat', darkEntry, L * 0.08, floor, 1.25, 2.08, 0.05)
  front.face('flat', cream, L * 0.34, floor, 2.45, 2.08, 0.045)
  front.face('flat', darkEntry, L * 0.34 + 0.16, floor + 1.42, 2.13, 0.26, 0.062)
  front.face('flat', shade, L * 0.78, floor, 0.72, 2.02, 0.05)
}

function buildSlateBlueFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: e6 (p[6]->p[7], len 7.63)
  // Looking east: u=0 is left (north), u=L is right (south)
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slateBlue = 0x6f8fb0
  const shade = 0x567392
  const lowerBlue = 0x5e7d9d
  const white = 0xe8ecf0
  const darkEntry = 0x161a20

  shell(b, parts, p, lo, eave, slateBlue, shade)
  const L = front.len
  front.ledge(shade, L / 2, eave + 0.08, L + 0.14, 0.2, 0.28, 0.14)
  lot.top = Math.max(lot.top, eave + 0.2)
  if (!near) return

  // Lower band subtle darker blue stucco base
  front.face('flat', lowerBlue, 0, floor, L, 2.42, 0.03)
  // Two crisp wide white-trimmed horizontal windows on upper level
  windowPane(front, L * 0.28, floor + 3.05, 1.95, 1.18, 2, 0.06, white)
  windowPane(front, L * 0.72, floor + 3.05, 1.95, 1.18, 2, 0.06, white)
  // Ground floor: narrow left service door, slate-blue paneled garage door, dark recessed right entry
  front.face('flat', shade, L * 0.06, floor, 0.72, 2.02, 0.05)
  front.face('flat', lowerBlue, L * 0.24, floor, 2.38, 2.08, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.88]) {
    front.face('flat', shade, L * 0.24 + 0.12, gy, 2.14, 0.055, 0.06)
  }
  front.face('flat', darkEntry, L * 0.72, floor, 1.42, 2.08, 0.05)
}

function buildGreyHipChimney(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: e1 (p[1]->p[2], len 6.63)
  // Looking east: u=0 is left (north), u=L is right (south)
  const front = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const grey = 0x8b9094
  const shade = 0x6f7478
  const roof = 0x3b3a3a
  const white = 0xe8eae8
  const darkTrim = 0x202226

  shell(b, parts, p, lo, eave, grey, shade)
  const L = front.len
  // Dark shingle hip roof + tall projecting left chimney stack
  front.ledge(roof, L * 0.56, eave + 0.26, L * 0.84, 0.54, 0.36, 0.18)
  front.ledge(roof, L * 0.56, eave + 0.64, L * 0.54, 0.32, 0.32, 0.16)
  front.ledge(grey, L * 0.1, eave + 0.42, 0.76, 1.12, 0.44, 0.22)
  front.ledge(shade, L * 0.1, eave + 1.0, 0.84, 0.12, 0.48, 0.24)
  front.ledge(shade, L / 2, floor + 2.45, L + 0.12, 0.16, 0.28, 0.14)
  lot.top = Math.max(lot.top, eave + 1.08)
  if (!near) return

  // Wide dark-trimmed 3-part picture window
  windowPane(front, L * 0.52, floor + 2.95, 2.75, 1.55, 3, 0.06, white)
  front.face('flat', darkTrim, L * 0.52 - 1.48, floor + 2.9, 2.96, 0.08, 0.065)
  // Centered grey garage door with dark frame & white top window slots, flanked by two small white diamonds
  front.face('flat', darkTrim, L * 0.26, floor, 2.38, 2.08, 0.045)
  front.face('flat', grey, L * 0.26 + 0.1, floor + 0.04, 2.18, 1.98, 0.056)
  for (let i = 0; i < 4; i++) {
    front.face('flat', white, L * 0.26 + 0.22 + i * 0.5, floor + 1.52, 0.38, 0.28, 0.066)
  }
  front.face('flat', white, L * 0.14, floor + 1.48, 0.22, 0.22, 0.055)
  front.face('flat', white, L * 0.76, floor + 1.48, 0.22, 0.22, 0.055)
}

function buildCreamBox48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: e4 (p[4]->p[5], len 7.67) — looking east: u=0 is left (north), u=L is right (south)
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xc6c4b6
  const shade = 0xa8a596
  const roof = 0x5c4e42
  const darkTrim = 0x2a2b2e
  const darkGarage = 0x1e2226

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  const bayH = eave - (floor + 2.45)
  // Projecting left cream box bay + brown shingle roof trim across both halves
  front.ledge(cream, L * 0.28, floor + 2.45 + bayH / 2, L * 0.56, bayH, 0.44, 0.22)
  front.ledge(roof, L / 2, eave + 0.16, L + 0.14, 0.34, 0.48, 0.24)
  front.ledge(roof, L * 0.78, floor + 2.38, L * 0.44, 0.18, 0.32, 0.16)
  lot.top = Math.max(lot.top, eave + 0.38)
  if (!near) return

  // Left projecting bay: wide dark-trimmed 2-pane window + dark charcoal garage door below
  windowPane(front, L * 0.28, floor + 2.95, 2.38, 1.55, 2, 0.46, darkTrim)
  front.face('flat', darkGarage, L * 0.08, floor, 2.55, 2.12, 0.05)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5]) {
    front.face('flat', shade, L * 0.08 + 0.12, gy, 2.31, 0.045, 0.062)
  }

  // Right recessed wing: square upper window + dark recessed entry porch
  windowPane(front, L * 0.78, floor + 2.95, 1.38, 1.48, 2, 0.06, darkTrim)
  front.face('flat', darkGarage, L * 0.68, floor, 1.35, 2.08, 0.05)
}

function buildSlateBlueMaroon(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: e4 (p[4]->p[5], len 7.62) — looking east: u=0 is left (north), u=L is right (south)
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x5c7c9a
  const slateShade = 0x46617a
  const cream = 0xcfcbbd
  const maroon = 0x6c242a
  const darkEntry = 0x1e1818

  shell(b, parts, p, lo, eave, slate, slateShade)
  const L = front.len
  const bayH = eave - (floor + 2.45)
  // Projecting left slate-blue upper bay + burgundy-maroon coping across both halves
  front.ledge(slate, L * 0.28, floor + 2.45 + bayH / 2, L * 0.56, bayH, 0.44, 0.22)
  front.ledge(maroon, L * 0.28, eave + 0.08, L * 0.58, 0.2, 0.48, 0.24)
  front.ledge(maroon, L * 0.78, eave + 0.06, L * 0.44, 0.18, 0.3, 0.15)
  lot.top = Math.max(lot.top, eave + 0.22)
  if (!near) return

  // Pale cream stucco ground floor across entire facade
  front.face('flat', cream, 0, floor, L, 2.45, 0.03)
  // Vertical siding lines on upper slate-blue projecting bay
  for (let u = 0.25; u < L * 0.54; u += 0.34) {
    front.face('flat', slateShade, u, floor + 2.45, 0.03, bayH, 0.445)
  }
  // Wide burgundy-trimmed upper windows
  windowPane(front, L * 0.28, floor + 2.95, 2.38, 1.55, 2, 0.46, maroon)
  windowPane(front, L * 0.78, floor + 2.95, 1.38, 1.48, 2, 0.06, maroon)
  // Ground floor: slate-blue garage door framed in maroon + dark recessed entry on right wing
  front.face('flat', maroon, L * 0.08, floor, 2.65, 2.15, 0.045)
  front.face('flat', slate, L * 0.08 + 0.1, floor + 0.04, 2.45, 2.02, 0.056)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5]) {
    front.face('flat', slateShade, L * 0.08 + 0.16, gy, 2.33, 0.045, 0.064)
  }
  front.face('flat', darkEntry, L * 0.68, floor, 1.35, 2.08, 0.05)
}

export function sunsetBatch01011(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === twinBayCream) buildTwinBayCream(b, lot, parts, near)
  else if (lot.id === slateBlueFlat) buildSlateBlueFlat(b, lot, parts, near)
  else if (lot.id === greyHipChimney) buildGreyHipChimney(b, lot, parts, near)
  else if (lot.id === creamBox48th) buildCreamBox48th(b, lot, parts, near)
  else if (lot.id === slateBlueMaroon) buildSlateBlueMaroon(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
