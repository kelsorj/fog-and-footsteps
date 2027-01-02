import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const butterCreamFlat = '0140476'
const creamBrownMansard = '0140632'
const blueGableVent = '0141321'
const salmonGableArch = '0141325'

const lots = new Map<string, LotMeta>([
  [butterCreamFlat, { anchor: -9274.47, count: 4, base: 9.03, top: 15.02 }],
  [creamBrownMansard, { anchor: -9255.62, count: 4, base: 9.04, top: 14.99 }],
  [blueGableVent, { anchor: -9263.43, count: 4, base: 8.7, top: 14.48 }],
  [salmonGableArch, { anchor: -9261.93, count: 4, base: 8.76, top: 14.7 }],
])

export const taravalBatch05003eSite = (id: string) => lots.has(id)

function buildButterCreamFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing front: p[2]->p[3] (len 7.60). Facing south (+z), east p[2] is left, west p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xd6caa8
  const darkCream = 0xa99b78
  const blueTrim = 0x526e8c
  const trim = 0xeceae4

  shell(b, parts, p, lo, eave, cream, darkCream)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.72

  // Slightly projecting right bay + flat parapet coping
  wall.face('flat', cream, L * 0.46, floor + 2.46, L * 0.54, eave - (floor + 2.46) + 0.14, 0.1)
  wall.ledge(darkCream, L * 0.24, eave, L * 0.48, 0.1, 0.16, 0.04)
  wall.ledge(darkCream, L * 0.73, eave + 0.14, L * 0.56, 0.12, 0.18, 0.12)

  if (!near) return

  // Left upper 2-pane window (above garage) + right upper wide 3-pane window
  windowPane(wall, lu, floor + 2.92, 1.72, 1.56, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.84, 2.34, 1.66, 3, 0.13, trim)

  // Lower left white paneled garage door
  wall.face('flat', darkCream, lu - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', trim, lu - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xbab6ae, lu - 1.02, floor + i * 0.48, 2.04, 0.03, 0.046)
  }

  // Lower right dark recessed entry alcove with blue-grey surround hint
  wall.face('flat', blueTrim, ru - 0.88, floor, 1.76, 2.18, 0.025)
  wall.face('flat', 0x1e2226, ru - 0.74, floor, 1.48, 2.08, 0.038)
}

function buildCreamBrownMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: p[2]->p[3] (len 7.70). Facing west (-x), south p[2] is left, north p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xd8cbb7
  const darkCream = 0xab9d87
  const roof = 0x4b2f26
  const trim = 0xeceae2

  shell(b, parts, p, lo, eave, cream, darkCream)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left brown shingle mansard cap + right slightly projecting mansard cap
  const lp = panel(wall, 0, L * 0.5, 0.025)
  b.quad('flat', roof, lp.pt(-0.04, eave - 0.02, 0.08), lp.pt(lp.len + 0.04, eave - 0.02, 0.08), lp.pt(lp.len * 0.86, eave + 0.96, 0.08), lp.pt(lp.len * 0.14, eave + 0.96, 0.08))

  const rp = panel(wall, L * 0.48, L, 0.025)
  b.quad('flat', roof, rp.pt(-0.04, eave - 0.02, 0.14), rp.pt(rp.len + 0.04, eave - 0.02, 0.14), rp.pt(rp.len * 0.82, eave + 1.18, 0.14), rp.pt(rp.len * 0.18, eave + 1.18, 0.14))

  wall.face('flat', cream, L * 0.48, floor + 2.46, L * 0.52, eave - (floor + 2.46), 0.12)
  // Small brackets under right bay
  wall.ledge(darkCream, L * 0.52, floor + 2.42, 0.22, 0.22, 0.24, 0.14)
  wall.ledge(darkCream, L * 0.94, floor + 2.42, 0.22, 0.22, 0.24, 0.14)

  if (!near) return

  // Left upper 2-pane window + right upper wide 3-pane window
  windowPane(wall, lu, floor + 2.94, 1.66, 1.52, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.86, 2.28, 1.68, 3, 0.15, trim)

  // Lower left white sectional garage door
  wall.face('flat', darkCream, lu - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', trim, lu - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xbab6ae, lu - 1.02, floor + i * 0.48, 2.04, 0.03, 0.046)
  }

  // Lower right recessed dark arched entry alcove
  wall.face('flat', darkCream, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x261f1a, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

function buildBlueGableVent(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: p[2]->p[3] (len 7.62). Facing west (-x), south p[2] is left, north p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xdad5cc
  const blue = 0x5d82a3
  const darkBlue = 0x3b5873
  const trim = 0xf0eee8

  shell(b, parts, p, lo, eave, cream, blue)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left hipped grey roof cap
  const lp = panel(wall, 0, L * 0.48, 0.025)
  b.quad('flat', 0x8f9294, lp.pt(-0.04, eave - 0.02, 0.08), lp.pt(lp.len + 0.04, eave - 0.02, 0.08), lp.pt(lp.len * 0.82, eave + 0.96, 0.08), lp.pt(lp.len * 0.18, eave + 0.96, 0.08))

  // Right blue front gable peak with dark trim
  const gp = panel(wall, L * 0.46, L, 0.025)
  const gl = gp.len
  const peak = eave + 1.48
  b.quad('flat', blue, gp.pt(0, eave - 0.02, 0.09), gp.pt(gl, eave - 0.02, 0.09), gp.pt(gl * 0.5, peak, 0.09), gp.pt(gl * 0.5, peak, 0.09))
  wall.ledge(darkBlue, ru, eave, gl + 0.08, 0.1, 0.16, 0.1)

  if (!near) return

  // Small circular vent near gable peak
  wall.face('flat', 0xc9bca8, ru - 0.22, eave + 0.46, 0.44, 0.44, 0.105)
  wall.face('flat', 0x523e32, ru - 0.14, eave + 0.54, 0.28, 0.28, 0.115)

  // Left upper 2-pane window + projecting balcony rail
  windowPane(wall, lu, floor + 2.9, 1.88, 1.62, 2, 0.045, trim)
  wall.ledge(0x6e7375, lu, floor + 2.52, 2.24, 0.08, 0.42, 0.36)
  wall.ledge(0x525759, lu, floor + 2.96, 2.24, 0.06, 0.08, 0.4)

  // Right upper wide 3-pane window
  windowPane(wall, ru, floor + 2.86, 2.28, 1.68, 3, 0.065, trim)
  wall.ledge(blue, ru, floor + 2.58, 2.86, 0.14, 0.16, 0.1)

  // Lower left grey-and-cream horizontal sectional garage door
  wall.face('flat', darkBlue, lu - 1.14, floor - 0.02, 2.28, 2.08, 0.02)
  wall.face('flat', 0xbabcc0, lu - 1.04, floor, 2.08, 1.98, 0.034)
  for (let i = 0; i < 4; i++) {
    wall.face('flat', 0x8e9296, lu - 0.96, floor + 0.16 + i * 0.45, 1.92, 0.26, 0.046)
  }

  // Lower right blue-framed barred entry alcove
  wall.face('flat', darkBlue, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x26292d, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

function buildSalmonGableArch(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: p[2]->p[3] (len 7.71). Facing west (-x), south p[2] is left, north p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const salmon = 0xd98e82
  const darkSalmon = 0xa85f55
  const roof = 0x5c362e
  const trim = 0xf0e8e4

  shell(b, parts, p, lo, eave, salmon, darkSalmon)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left hipped brown roof cap
  const lp = panel(wall, 0, L * 0.48, 0.025)
  b.quad('flat', roof, lp.pt(-0.04, eave - 0.02, 0.08), lp.pt(lp.len + 0.04, eave - 0.02, 0.08), lp.pt(lp.len * 0.82, eave + 0.96, 0.08), lp.pt(lp.len * 0.18, eave + 0.96, 0.08))

  // Right salmon front gable peak
  const gp = panel(wall, L * 0.46, L, 0.025)
  const gl = gp.len
  const peak = eave + 1.48
  b.quad('flat', salmon, gp.pt(0, eave - 0.02, 0.09), gp.pt(gl, eave - 0.02, 0.09), gp.pt(gl * 0.5, peak, 0.09), gp.pt(gl * 0.5, peak, 0.09))
  wall.ledge(darkSalmon, ru, eave, gl + 0.08, 0.1, 0.16, 0.1)

  if (!near) return

  // Left upper 2-pane window
  windowPane(wall, lu, floor + 2.94, 1.66, 1.52, 2, 0.045, trim)

  // Right upper wide 3-pane window
  windowPane(wall, ru, floor + 2.86, 2.28, 1.68, 3, 0.065, trim)

  // Lower left red-and-cream striped sectional garage door
  wall.face('flat', darkSalmon, lu - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', 0x99352f, lu - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 0; i < 4; i++) {
    wall.face('flat', trim, lu - 0.94, floor + 0.16 + i * 0.45, 1.88, 0.14, 0.046)
  }

  // Lower right dark recessed arched entry
  wall.face('flat', darkSalmon, ru - 0.72, floor, 1.44, 2.18, 0.025)
  wall.face('flat', 0x241c1a, ru - 0.6, floor, 1.2, 2.08, 0.038)
}

export function taravalBatch05003e(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === butterCreamFlat) buildButterCreamFlat(b, lot, parts, near)
  else if (lot.id === creamBrownMansard) buildCreamBrownMansard(b, lot, parts, near)
  else if (lot.id === blueGableVent) buildBlueGableVent(b, lot, parts, near)
  else if (lot.id === salmonGableArch) buildSalmonGableArch(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
