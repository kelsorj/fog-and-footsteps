import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const streamlineBrick04001 = '0155200'
const taupeMansard04001 = '0142416'
const oliveGableWest04001 = '0029954'
const oliveGableEast04001 = '0030062'

const lots = new Map<string, LotMeta>([
  [streamlineBrick04001, { anchor: -9050.47, count: 4, base: 18.47, top: 24.34 }],
  [taupeMansard04001, { anchor: -9042.35, count: 6, base: 18.57, top: 24.63 }],
  [oliveGableWest04001, { anchor: -9043.99, count: 10, base: 19.01, top: 25.54 }],
  [oliveGableEast04001, { anchor: -9020.21, count: 10, base: 19.94, top: 26.05 }],
])

export const sunsetBatch04001Site = (id: string) => lots.has(id)

function buildStreamlineBrick(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xd6c6be
  const shade = 0xb8a69e
  const brick = 0x8e564e
  const maroon = 0x6e2a2c
  const white = 0xeae8e4
  const darkEntry = 0x1e1818

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  // Streamline Moderne stepped crest parapet + maroon speed-stripe cornice bars
  front.ledge(cream, L * 0.62, eave + 0.14, L * 0.56, 0.28, 0.26, 0.13)
  front.ledge(maroon, L * 0.62, eave + 0.3, L * 0.58, 0.08, 0.3, 0.15)
  front.ledge(maroon, L * 0.84, eave - 0.2, 1.32, 0.08, 0.2, 0.1)
  front.ledge(maroon, L * 0.84, eave - 0.42, 1.32, 0.08, 0.2, 0.1)
  front.ledge(maroon, L * 0.84, eave - 0.64, 1.32, 0.08, 0.2, 0.1)
  // Maroon vertical framing bars around left upper bay crest
  front.face('flat', maroon, L * 0.32, eave - 0.85, 0.1, 1.12, 0.16)
  front.face('flat', maroon, L * 0.42, eave - 0.65, 0.1, 0.92, 0.16)
  lot.top = Math.max(lot.top, eave + 0.36)
  if (!near) return

  // Brick/stone ground floor veneer across entire facade
  front.face('flat', brick, 0, floor, L, 2.48, 0.03)
  // Two wide white-trimmed upper windows
  windowPane(front, L * 0.22, floor + 2.98, 1.88, 1.56, 2, 0.06, white)
  windowPane(front, L * 0.68, floor + 2.98, 2.55, 1.62, 3, 0.06, white)
  // Ground floor: white paneled garage door with glass slots left + recessed dark entry right
  front.face('flat', white, L * 0.14, floor, 2.45, 2.1, 0.05)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', shade, L * 0.14 + 0.16, gy, 2.13, 0.04, 0.062)
  }
  for (let i = 0; i < 4; i++) {
    front.face('flat', darkEntry, L * 0.14 + 0.22 + i * 0.52, floor + 1.62, 0.38, 0.24, 0.066)
  }
  front.face('flat', darkEntry, L * 0.64, floor, 1.48, 2.12, 0.052)
}

function buildTaupeMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Polygon has real front step: p[2]->p[3] (main projecting bay, 5.17m) and p[4]->p[5] (right recessed wing, 2.11m)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0x8f8a7a
  const shade = 0x726d5e
  const roof = 0x42403c
  const white = 0xe8e8e2
  const darkEntry = 0x1c1e1c

  shell(b, parts, p, lo, eave, taupe, shade)
  const L = front.len
  // Stepped dark grey shingle mansard roof over main front bay
  front.ledge(roof, L / 2, eave + 0.26, L + 0.16, 0.56, 0.38, 0.19)
  front.ledge(roof, L / 2, eave + 0.62, L * 0.62, 0.32, 0.34, 0.17)
  front.ledge(white, L / 2, floor + 2.48, L + 0.12, 0.1, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.82)
  if (!near) return

  // Wide centered white-trimmed 3-part bay window on upper level
  windowPane(front, L / 2, floor + 2.95, 2.85, 1.68, 3, 0.06, white)
  // Ground floor: dark recessed garage/storefront opening framed in white
  front.face('flat', darkEntry, L * 0.16, floor, 3.35, 2.12, 0.05)
  front.face('flat', white, L * 0.16, floor + 2.12, 3.35, 0.08, 0.06)
}

function buildOliveGableApartment(b: Batch, lot: Building, front: Wall, parts: Part[], near: boolean) {
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const olive = 0x9ea288
  const shade = 0x80846c
  const orange = 0xb86234

  shell(b, parts, lot.p, lo, eave, olive, shade)
  const L = front.len
  // Shallow terracotta-orange gable roof overhang matching photo
  front.ledge(orange, L / 2, eave + 0.1, L + 0.36, 0.22, 0.64, 0.32)
  front.ledge(orange, L / 2, eave + 0.28, L * 0.66, 0.2, 0.64, 0.32)
  front.ledge(orange, L / 2, eave + 0.44, L * 0.32, 0.16, 0.64, 0.32)
  lot.top = Math.max(lot.top, eave + 0.56)
  if (!near) return

  // Clean symmetric 2x2 grid of 2-pane windows with warm orange-brown trim
  for (const fx of [L * 0.26, L * 0.74]) {
    windowPane(front, fx, floor + 3.45, 2.12, 1.32, 2, 0.06, orange)
    windowPane(front, fx, floor + 1.05, 2.12, 1.32, 2, 0.06, orange)
  }
}

export function sunsetBatch04001(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === streamlineBrick04001) buildStreamlineBrick(b, lot, parts, near)
  else if (lot.id === taupeMansard04001) buildTaupeMansard(b, lot, parts, near)
  else if (lot.id === oliveGableWest04001) buildOliveGableApartment(b, lot, new Wall(b, ...lot.p[0], ...lot.p[1]), parts, near)
  else if (lot.id === oliveGableEast04001) buildOliveGableApartment(b, lot, new Wall(b, ...lot.p[6], ...lot.p[7]), parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
