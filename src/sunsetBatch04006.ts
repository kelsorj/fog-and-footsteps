import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const mintDiamond04006 = '0037911'
const duplexA04006 = '0034164'
const duplexB04006 = '0034297'
const duplexC04006 = '0034406'
const duplexD04006 = '0034760'

const lots = new Map<string, LotMeta>([
  [mintDiamond04006, { anchor: -9015.3, count: 8, base: 16.82, top: 22.58 }],
  [duplexA04006, { anchor: -8995.71, count: 10, base: 17.06, top: 23.34 }],
  [duplexB04006, { anchor: -8984.25, count: 10, base: 17.53, top: 23.89 }],
  [duplexC04006, { anchor: -8984.82, count: 10, base: 17.62, top: 24.09 }],
  [duplexD04006, { anchor: -8961.66, count: 10, base: 17.96, top: 24.26 }],
])

export const sunsetBatch04006Site = (id: string) => lots.has(id)

function buildMintDiamond(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const mint = 0xbfd0bc
  const shade = 0xa0b29e
  const olive = 0x727858
  const darkEntry = 0x202620

  shell(b, parts, p, lo, eave, mint, shade)
  const L = front.len
  const bayH = eave - (floor + 2.48)
  // Projecting taller left bay + flat stepped coping across both halves
  front.ledge(mint, L * 0.28, floor + 2.48 + bayH / 2 + 0.14, L * 0.5, bayH + 0.28, 0.36, 0.18)
  front.ledge(shade, L * 0.28, eave + 0.26, L * 0.52, 0.16, 0.4, 0.2)
  front.ledge(shade, L * 0.76, eave + 0.08, L * 0.48, 0.18, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.38)
  if (!near) return

  // Wide olive-green trimmed 3-part upper windows
  windowPane(front, L * 0.28, floor + 2.95, 2.38, 1.56, 3, 0.38, olive)
  windowPane(front, L * 0.74, floor + 2.9, 2.42, 1.62, 3, 0.06, olive)
  // Ground floor: twin olive-green garage doors with pale mint diamond motifs + recessed right entry
  for (const gx of [L * 0.05, L * 0.42]) {
    front.face('flat', olive, gx, floor, 2.32, 2.08, 0.048)
    // Outer & inner stepped diamond motif
    front.face('flat', mint, gx + 0.74, floor + 0.62, 0.84, 0.84, 0.058)
    front.face('flat', olive, gx + 0.94, floor + 0.82, 0.44, 0.44, 0.066)
  }
  front.face('flat', darkEntry, L * 0.78, floor, 1.24, 2.1, 0.05)
}

function buildOliveDuplex(b: Batch, lot: Building, front: Wall, parts: Part[], near: boolean) {
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const upperOlive = 0x696d64
  const lowerBrownOlive = 0x544e3c
  const shade = 0x4b4e47
  const white = 0xe8eae6

  shell(b, parts, lot.p, lo, eave, upperOlive, shade)
  const L = front.len
  // Shallow low-pitched white-fascia gable roof overhang matching all 4 sister buildings
  front.ledge(white, L / 2, eave + 0.08, L + 0.32, 0.16, 0.56, 0.28)
  front.ledge(upperOlive, L / 2, eave + 0.24, L * 0.72, 0.2, 0.48, 0.24)
  front.ledge(white, L / 2, eave + 0.32, L * 0.74, 0.1, 0.56, 0.28)
  front.ledge(upperOlive, L / 2, eave + 0.44, L * 0.38, 0.16, 0.48, 0.24)
  front.ledge(white, L / 2, eave + 0.52, L * 0.4, 0.1, 0.56, 0.28)
  lot.top = Math.max(lot.top, eave + 0.62)
  if (!near) return

  // Two-tone darker brown-olive lower story paint band
  front.face('flat', lowerBrownOlive, 0, floor, L, 2.65, 0.025)
  // Symmetric 2x2 grid of crisp white-trimmed double windows
  for (const fx of [L * 0.26, L * 0.74]) {
    windowPane(front, fx, floor + 3.45, 2.12, 1.32, 2, 0.06, white)
    windowPane(front, fx, floor + 1.05, 2.12, 1.32, 2, 0.06, white)
  }
}

export function sunsetBatch04006(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === mintDiamond04006) buildMintDiamond(b, lot, parts, near)
  else if (lot.id === duplexA04006) buildOliveDuplex(b, lot, new Wall(b, ...lot.p[6], ...lot.p[7]), parts, near)
  else if (lot.id === duplexB04006) buildOliveDuplex(b, lot, new Wall(b, ...lot.p[8], ...lot.p[9]), parts, near)
  else if (lot.id === duplexC04006) buildOliveDuplex(b, lot, new Wall(b, ...lot.p[0], ...lot.p[1]), parts, near)
  else if (lot.id === duplexD04006) buildOliveDuplex(b, lot, new Wall(b, ...lot.p[8], ...lot.p[9]), parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
