import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const beachBeige = '0019353'

const lots = new Map<string, LotMeta>([
  [beachBeige, { anchor: -9328, count: 17, base: 7.88, top: 14.04 }],
])

export const sunsetBatch03001Site = (id: string) => lots.has(id)

function buildBeachBeige(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing double-wide oceanfront wall: e15 (p[15]->p[16], len 15.23)
  const front = new Wall(b, ...p[15], ...p[16])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const beige = 0xcbb69e
  const beigeShade = 0xad9881
  const trim = 0xdfd0be
  const darkRecess = 0x2f2a27
  const garageDark = 0x3b3530

  shell(b, parts, p, lo, eave, beige, beigeShade)
  const L = front.len

  // Flat parapet coping
  front.ledge(beigeShade, L / 2, eave, L + 0.14, 0.2, 0.26, 0.12)

  if (!near) return

  // Lower level: left & right recessed garage bays flanking center entry
  front.face('flat', garageDark, L * 0.12, floor, 3.3, 2.25, 0.05)
  front.ledge(trim, L * 0.12 + 1.65, floor + 2.25, 3.44, 0.1, 0.14, 0.07)
  front.face('flat', darkRecess, L * 0.44, floor, 2.1, 2.45, 0.055)
  front.face('flat', garageDark, L * 0.66, floor, 3.3, 2.25, 0.05)
  front.ledge(trim, L * 0.66 + 1.65, floor + 2.25, 3.44, 0.1, 0.14, 0.07)

  // Low stepped front courtyard wing walls matching reference U-shape profile
  front.ledge(beige, L * 0.04, lo, 0.42, floor - lo + 2.65, 1.4, 0.7)
  front.ledge(beige, L * 0.96, lo, 0.42, floor - lo + 2.65, 1.4, 0.7)

  // Upper level row of evenly spaced dark-framed windows
  const uy = floor + 3.05
  for (const frac of [0.14, 0.34, 0.5, 0.68, 0.85]) {
    windowPane(front, L * frac, uy, 1.45, 1.5, 2, 0.06, trim)
  }
}

export function sunsetBatch03001(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === beachBeige) buildBeachBeige(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
