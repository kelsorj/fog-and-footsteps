import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const ochreGableBalconet = '0151726'
const butterYellowGable = '0154376'

const lots = new Map<string, LotMeta>([
  [ochreGableBalconet, { anchor: -9190.48, count: 4, base: 11.36, top: 17.18 }],
  [butterYellowGable, { anchor: -9191.75, count: 4, base: 11.7, top: 17.43 }],
])

export const taravalBatch05002eSite = (id: string) => lots.has(id)

function buildOchreGableBalconet(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front: p[0]->p[1] (len 7.93); in street view u=0 is left (east), u=L is right (west)
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const ochre = 0x9b7c5c
  const darkOchre = 0x785d42
  const trim = 0xe4e0d8
  const garageWhite = 0xdce0e4

  shell(b, parts, p, lo, eave, ochre, darkOchre)
  const L = wall.len
  const lu = L * 0.28 // left side in photo: 2-pane window + balconet + white garage
  const ru = L * 0.72 // right side in photo: gable peak + 3-pane window + dark recessed entry

  // Flat parapet coping on left half + white-trimmed pitched gable peak over right bay
  wall.ledge(darkOchre, lu, eave, L * 0.52 + 0.04, 0.12, 0.16, 0.04)
  const gp = panel(wall, L * 0.48, L - 0.12, 0.025)
  const gl = gp.len
  const gMid = gl * 0.5
  const peak = eave + 1.38
  b.quad('flat', ochre, gp.pt(0, eave - 0.02, 0.06), gp.pt(gl, eave - 0.02, 0.06), gp.pt(gMid, peak, 0.06), gp.pt(gMid, peak, 0.06))
  b.quad('flat', trim, gp.pt(-0.08, eave - 0.04, 0.1), gp.pt(gMid, peak + 0.12, 0.1), gp.pt(gMid, peak - 0.08, 0.1), gp.pt(0.08, eave - 0.04, 0.1))
  b.quad('flat', trim, gp.pt(gMid, peak + 0.12, 0.1), gp.pt(gl + 0.08, eave - 0.04, 0.1), gp.pt(gl - 0.08, eave - 0.04, 0.1), gp.pt(gMid, peak - 0.08, 0.1))

  if (!near) return

  // Right bay: projecting upper 3-pane window + recessed dark entry below
  windowPane(wall, ru, floor + 2.86, 2.28, 1.88, 3, 0.08, trim)
  wall.face('flat', trim, ru - 1.14, floor + 4.18, 2.28, 0.06, 0.1)
  wall.face('flat', darkOchre, ru - 0.86, floor, 1.72, 2.18, 0.025)
  wall.face('flat', 0x1a1816, ru - 0.74, floor, 1.48, 2.08, 0.038)

  // Left bay: 2-pane upper window with white decorative balconet + white garage door below
  windowPane(wall, lu, floor + 3.04, 1.72, 1.56, 2, 0.045, trim)
  wall.ledge(trim, lu, floor + 2.98, 2.08, 0.08, 0.22, 0.12)
  wall.ledge(trim, lu, floor + 2.48, 2.08, 0.06, 0.2, 0.12)
  for (let u = lu - 0.96; u <= lu + 0.96; u += 0.48) {
    wall.face('flat', trim, u, floor + 2.48, 0.05, 0.52, 0.21)
  }

  wall.face('flat', darkOchre, lu - 1.18, floor - 0.02, 2.36, 2.08, 0.02)
  wall.face('flat', garageWhite, lu - 1.08, floor, 2.16, 1.98, 0.034)
}

function buildButterYellowGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front: p[2]->p[3] (len 7.42); in street view u=0 is left (east), u=L is right (west)
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const yellow = 0xcfc497
  const darkYellow = 0xafa377
  const trim = 0xe8e6de

  shell(b, parts, p, lo, eave, yellow, darkYellow)
  const L = wall.len
  const lu = L * 0.28 // left side in photo: gable peak + 3-pane window + double white entry doors
  const ru = L * 0.72 // right side in photo: flat parapet + 2-pane window + white garage

  // Shallow pitched gable peak over left bay + flat parapet on right bay
  wall.ledge(darkYellow, ru, eave, L * 0.5 + 0.04, 0.12, 0.16, 0.04)
  const gp = panel(wall, 0.08, L * 0.52, 0.025)
  const gl = gp.len
  const gMid = gl * 0.5
  const peak = eave + 0.96
  b.quad('flat', yellow, gp.pt(0, eave - 0.02, 0.06), gp.pt(gl, eave - 0.02, 0.06), gp.pt(gMid, peak, 0.06), gp.pt(gMid, peak, 0.06))
  b.quad('flat', darkYellow, gp.pt(-0.04, eave - 0.02, 0.09), gp.pt(gMid, peak + 0.08, 0.09), gp.pt(gMid, peak - 0.04, 0.09), gp.pt(0.06, eave - 0.02, 0.09))
  b.quad('flat', darkYellow, gp.pt(gMid, peak + 0.08, 0.09), gp.pt(gl + 0.04, eave - 0.02, 0.09), gp.pt(gl - 0.06, eave - 0.02, 0.09), gp.pt(gMid, peak - 0.04, 0.09))

  if (!near) return

  // Left bay: large 3-pane upper window + recessed white double entry doors
  windowPane(wall, lu, floor + 2.86, 2.28, 1.88, 3, 0.05, trim)
  wall.face('flat', darkYellow, lu - 0.86, floor, 1.72, 2.18, 0.025)
  wall.face('flat', trim, lu - 0.72, floor, 1.44, 2.08, 0.038)
  wall.face('flat', darkYellow, lu - 0.03, floor, 0.06, 2.08, 0.048)

  // Right bay: 2-pane upper window + white garage door below
  windowPane(wall, ru, floor + 3.04, 1.68, 1.48, 2, 0.045, trim)
  wall.face('flat', darkYellow, ru - 1.18, floor - 0.02, 2.36, 2.08, 0.02)
  wall.face('flat', trim, ru - 1.08, floor, 2.16, 1.98, 0.034)
}

export function taravalBatch05002e(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === ochreGableBalconet) buildOchreGableBalconet(b, lot, parts, near)
  else if (lot.id === butterYellowGable) buildButterYellowGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
