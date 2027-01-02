import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const taupeMansardTwin = '0153993'
const sandBeigeCleanFlat = '0154738'
const slateBlueRedNeighbor = '0156512'

const lots = new Map<string, LotMeta>([
  [taupeMansardTwin, { anchor: -9307.42, count: 4, base: 8.5, top: 14.16 }],
  [sandBeigeCleanFlat, { anchor: -9305.12, count: 4, base: 8.4, top: 14.14 }],
  [slateBlueRedNeighbor, { anchor: -9301.91, count: 4, base: 8.3, top: 13.84 }],
])

export const taravalBatch05003kSite = (id: string) => lots.has(id)

function buildTaupeMansardTwin(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.52). Facing east (+x), north p[2] is left, south p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0xa29382
  const darkTaupe = 0x5c4f42
  const roof = 0x5c4c36
  const trim = 0xe8e4dc

  shell(b, parts, p, lo, eave, taupe, darkTaupe)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  const lp = panel(wall, 0, L * 0.5, 0.025)
  b.quad('flat', roof, lp.pt(-0.04, eave - 0.02, 0.08), lp.pt(lp.len + 0.04, eave - 0.02, 0.08), lp.pt(lp.len * 0.86, eave + 0.94, 0.08), lp.pt(lp.len * 0.14, eave + 0.94, 0.08))

  const rp = panel(wall, L * 0.48, L, 0.025)
  b.quad('flat', roof, rp.pt(-0.04, eave - 0.02, 0.12), rp.pt(rp.len + 0.04, eave - 0.02, 0.12), rp.pt(rp.len * 0.82, eave + 1.08, 0.12), rp.pt(rp.len * 0.18, eave + 1.08, 0.12))

  if (!near) return

  windowPane(wall, lu, floor + 2.94, 1.66, 1.48, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.86, 2.18, 1.62, 3, 0.085, trim)

  wall.face('flat', darkTaupe, lu - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', 0x6b5c4d, lu - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x453b31, lu - 1.02, floor + i * 0.48, 2.04, 0.03, 0.046)
  }

  wall.face('flat', darkTaupe, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x1c1816, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

function buildSandBeigeCleanFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.27). Facing east (+x), north p[2] is left, south p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const beige = 0xcbb9a3
  const darkBeige = 0x9c8b76
  const trim = 0xece8e0

  shell(b, parts, p, lo, eave, beige, darkBeige)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  wall.ledge(darkBeige, L * 0.5, eave, L + 0.02, 0.1, 0.16, 0.04)

  if (!near) return

  windowPane(wall, lu, floor + 2.94, 1.62, 1.48, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.86, 2.24, 1.62, 3, 0.045, trim)

  wall.face('flat', darkBeige, lu - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', trim, lu - 1.02, floor, 2.04, 1.98, 0.034)
  wall.face('flat', 0x262422, lu - 0.92, floor + 1.42, 1.84, 0.24, 0.046)

  wall.face('flat', darkBeige, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x1e1b18, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

function buildSlateBlueRedNeighbor(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 6.71). Facing east (+x), north p[2] is left, south p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x8fa3ad
  const red = 0x8e2422
  const wood = 0x4b382e
  const trim = 0xe8e8ea

  shell(b, parts, p, lo, eave, slate, red)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.72

  wall.ledge(red, L * 0.5, eave, L + 0.04, 0.12, 0.16, 0.08)
  wall.ledge(red, L * 0.5, eave - 0.4, L + 0.02, 0.06, 0.08, 0.09)

  if (!near) return

  wall.face('flat', red, lu - 1.14, floor + 2.76, 2.28, 1.82, 0.03)
  windowPane(wall, lu, floor + 2.84, 2.08, 1.66, 3, 0.045, trim)

  wall.face('flat', red, ru - 0.9, floor + 2.86, 1.8, 1.68, 0.03)
  windowPane(wall, ru, floor + 2.94, 1.62, 1.5, 2, 0.045, trim)

  wall.face('flat', 0x362820, lu - 0.68, floor, 1.36, 2.12, 0.025)
  wall.face('flat', wood, lu - 0.58, floor, 1.16, 2.04, 0.038)

  wall.face('flat', red, ru - 1.08, floor - 0.02, 2.16, 2.1, 0.02)
  wall.face('flat', trim, ru - 0.96, floor, 1.92, 1.98, 0.034)
  for (let i = 0; i < 4; i++) {
    wall.face('flat', red, ru - 0.9, floor + 0.22 + i * 0.44, 1.8, 0.08, 0.046)
  }
}

export function taravalBatch05003k(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === taupeMansardTwin) buildTaupeMansardTwin(b, lot, parts, near)
  else if (lot.id === sandBeigeCleanFlat) buildSandBeigeCleanFlat(b, lot, parts, near)
  else if (lot.id === slateBlueRedNeighbor) buildSlateBlueRedNeighbor(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
