import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const whiteRoyalBlueGable = '0153262'
const chocolateTaupeMansard = '0153576'

const lots = new Map<string, LotMeta>([
  [whiteRoyalBlueGable, { anchor: -9299.61, count: 4, base: 8.08, top: 13.76 }],
  [chocolateTaupeMansard, { anchor: -9306.69, count: 4, base: 8.45, top: 14.12 }],
])

export const taravalBatch05003jSite = (id: string) => lots.has(id)

function buildWhiteRoyalBlueGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.54). Facing east (+x), north p[2] is left, south p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const white = 0xe8edf2
  const royal = 0x24498a
  const roof = 0x3a3e42
  const trim = 0xf4f6f8

  shell(b, parts, p, lo, eave, white, royal)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left hipped charcoal roof cap
  const lp = panel(wall, 0, L * 0.48, 0.025)
  b.quad('flat', roof, lp.pt(-0.04, eave - 0.02, 0.08), lp.pt(lp.len + 0.04, eave - 0.02, 0.08), lp.pt(lp.len * 0.82, eave + 0.94, 0.08), lp.pt(lp.len * 0.18, eave + 0.94, 0.08))

  // Right off-white projecting gable peak with royal-blue fascia band
  wall.face('flat', white, L * 0.46, floor + 2.46, L * 0.54, eave - (floor + 2.46), 0.09)
  const gp = panel(wall, L * 0.46, L, 0.025)
  const gl = gp.len
  b.quad('flat', white, gp.pt(0, eave - 0.02, 0.095), gp.pt(gl, eave - 0.02, 0.095), gp.pt(gl * 0.5, eave + 1.44, 0.095), gp.pt(gl * 0.5, eave + 1.44, 0.095))
  wall.ledge(royal, ru, eave, gl + 0.06, 0.1, 0.14, 0.1)
  wall.ledge(royal, L * 0.24, eave, L * 0.48, 0.08, 0.12, 0.06)

  if (!near) return

  // Left upper 2-pane window with royal-blue surround
  wall.face('flat', royal, lu - 0.92, floor + 2.86, 1.84, 1.66, 0.03)
  windowPane(wall, lu, floor + 2.94, 1.62, 1.48, 2, 0.045, trim)

  // Right upper wide 3-pane window with royal-blue surround
  wall.face('flat', royal, ru - 1.24, floor + 2.74, 2.48, 1.88, 0.095)
  windowPane(wall, ru, floor + 2.84, 2.28, 1.68, 3, 0.11, trim)

  // Lower left royal-blue-framed white sectional garage door
  wall.face('flat', royal, lu - 1.16, floor - 0.02, 2.32, 2.08, 0.02)
  wall.face('flat', trim, lu - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xc2c8ce, lu - 1.02, floor + i * 0.48, 2.04, 0.03, 0.046)
  }

  // Lower right dark barred entry alcove
  wall.face('flat', royal, ru - 0.82, floor, 1.64, 2.18, 0.025)
  wall.face('flat', 0x262b30, ru - 0.7, floor, 1.4, 2.08, 0.038)
}

function buildChocolateTaupeMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.53). Facing east (+x), north p[2] is left, south p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0xa29382
  const darkChoc = 0x4f4338
  const roof = 0x5c4c36
  const trim = 0xe8e4dc

  shell(b, parts, p, lo, eave, taupe, darkChoc)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left projecting dark-chocolate upper bay + mansard roof cap
  wall.face('flat', darkChoc, 0.02, floor + 2.46, L * 0.5, eave - (floor + 2.46), 0.12)
  const lp = panel(wall, 0, L * 0.52, 0.025)
  b.quad('flat', roof, lp.pt(-0.04, eave - 0.02, 0.14), lp.pt(lp.len + 0.04, eave - 0.02, 0.14), lp.pt(lp.len * 0.82, eave + 1.12, 0.14), lp.pt(lp.len * 0.18, eave + 1.12, 0.14))

  // Right recessed taupe bay + matching mansard cap
  const rp = panel(wall, L * 0.5, L, 0.025)
  b.quad('flat', roof, rp.pt(-0.04, eave - 0.02, 0.08), rp.pt(rp.len + 0.04, eave - 0.02, 0.08), rp.pt(rp.len * 0.86, eave + 0.94, 0.08), rp.pt(rp.len * 0.14, eave + 0.94, 0.08))

  if (!near) return

  // Left upper wide 3-pane window + right upper 2-pane window
  windowPane(wall, lu, floor + 2.86, 2.28, 1.66, 3, 0.15, trim)
  windowPane(wall, ru, floor + 2.94, 1.66, 1.48, 2, 0.045, trim)

  // Lower left dark recessed arched entry
  wall.face('flat', darkChoc, lu - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x1c1816, lu - 0.66, floor, 1.32, 2.08, 0.038)

  // Lower right warm brown paneled garage door
  wall.face('flat', darkChoc, ru - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', 0x6b5c4d, ru - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x453b31, ru - 1.02, floor + i * 0.48, 2.04, 0.03, 0.046)
  }
}

export function taravalBatch05003j(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === whiteRoyalBlueGable) buildWhiteRoyalBlueGable(b, lot, parts, near)
  else if (lot.id === chocolateTaupeMansard) buildChocolateTaupeMansard(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
