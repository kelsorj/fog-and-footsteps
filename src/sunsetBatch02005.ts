import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const offWhiteGable = '0136961'
const oliveGreyHip = '0141192'
const paleYellowFlat = '0144018'

const lots = new Map<string, LotMeta>([
  [offWhiteGable, { anchor: -8884.55, count: 4, base: 16.95, top: 23.71 }],
  [oliveGreyHip, { anchor: -8885.75, count: 4, base: 19.43, top: 25.65 }],
  [paleYellowFlat, { anchor: -8878.15, count: 4, base: 20.59, top: 26.32 }],
])

export const sunsetBatch02005Site = (id: string) => lots.has(id)

function buildOffWhiteGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing front: p[2]->p[3] (len 7.80). Looking north (-z), west p[2] is left, east p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xeee9df
  const darkCream = 0xd2cbbd
  const roof = 0x62666b
  const trim = 0xf7f5f0
  const iron = 0x26282b

  shell(b, parts, p, lo, eave, cream, darkCream)
  const L = wall.len
  const mid = L * 0.48
  const lu = L * 0.25
  const ru = L * 0.74

  // Left bay front gable peak
  const gp = panel(wall, -0.04, mid + 0.14, 0.025)
  const gl = gp.len
  b.quad('flat', cream, gp.pt(0, eave - 0.04, 0.1), gp.pt(gl, eave - 0.04, 0.1), gp.pt(gl * 0.5, eave + 1.38, 0.1), gp.pt(gl * 0.5, eave + 1.38, 0.1))
  b.quad('flat', roof, gp.pt(-0.08, eave - 0.08, 0.16), gp.pt(gl * 0.5, eave + 1.44, 0.16), gp.pt(gl * 0.5, eave + 1.32, 0.16), gp.pt(0.06, eave - 0.08, 0.16))
  b.quad('flat', roof, gp.pt(gl * 0.5, eave + 1.44, 0.16), gp.pt(gl + 0.08, eave - 0.08, 0.16), gp.pt(gl - 0.06, eave - 0.08, 0.16), gp.pt(gl * 0.5, eave + 1.32, 0.16))

  // Right bay grey hipped roof
  const rp = panel(wall, mid, L + 0.04, 0.025)
  const rl = rp.len
  b.quad('flat', roof, rp.pt(0, eave - 0.04, 0.12), rp.pt(rl, eave - 0.04, 0.12), rp.pt(rl * 0.78, eave + 1.02, 0.12), rp.pt(rl * 0.22, eave + 1.02, 0.12))

  if (!near) return

  // Attic louvered vent in left gable
  wall.face('flat', 0x5c5b57, lu - 0.26, eave + 0.26, 0.52, 0.62, 0.12)
  wall.ledge(trim, lu, eave + 0.24, 0.58, 0.06, 0.06, 0.12)

  // Upper 2-pane windows
  const uh = floor + 3.25
  windowPane(wall, lu, uh, 1.82, 1.72, 2, 0.06, trim)
  windowPane(wall, ru, uh, 1.88, 1.56, 2, 0.06, trim)

  // Iron balcony rail across left upper window
  wall.ledge(iron, lu, uh + 0.72, 2.02, 0.06, 0.06, 0.18)
  wall.ledge(iron, lu, uh + 0.04, 2.02, 0.06, 0.06, 0.18)
  for (let i = -3; i <= 3; i++) {
    wall.face('flat', iron, lu + i * 0.28 - 0.02, uh + 0.04, 0.04, 0.68, 0.18)
  }

  // Ground left: dark arched barred entry
  wall.face('flat', 0x1b1a19, lu - 0.72, floor, 1.44, 2.28, 0.045)
  for (let i = -2; i <= 2; i++) {
    wall.face('flat', iron, lu + i * 0.26 - 0.02, floor + 0.06, 0.035, 2.18, 0.065)
  }
  wall.ledge(trim, lu, floor + 2.34, 1.66, 0.14, 0.18, 0.08)

  // Ground right: white garage door
  wall.face('flat', trim, ru - 1.38, floor, 2.76, 2.14, 0.045)
  wall.ledge(0xc4beb4, ru, floor + 2.14, 2.86, 0.08, 0.08, 0.06)
}

function buildOliveGreyHip(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing front: p[0]->p[1] (len 7.64). Looking north (-z), west p[0] is left, east p[1] is right.
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const olive = 0x9b9e96
  const darkOlive = 0x73766e
  const charcoal = 0x2c2f33
  const trim = 0xe9eae6

  shell(b, parts, p, lo, eave, olive, darkOlive)
  const L = wall.len
  const lu = L * 0.26
  const ru = L * 0.74

  // Dark charcoal hipped shingle roof
  const rp = panel(wall, -0.06, L + 0.06, 0.025)
  const rl = rp.len
  b.quad('flat', charcoal, rp.pt(0, eave - 0.06, 0.14), rp.pt(rl, eave - 0.06, 0.14), rp.pt(rl * 0.8, eave + 1.18, 0.14), rp.pt(rl * 0.2, eave + 1.18, 0.14))
  wall.ledge(charcoal, L * 0.5, eave - 0.04, L + 0.12, 0.14, 0.2, 0.1)

  if (!near) return

  // Left tall 2-pane window with small corbels underneath
  const uh = floor + 3.1
  windowPane(wall, lu, uh, 1.88, 1.78, 2, 0.07, trim)
  for (const dx of [-0.72, 0.72]) {
    wall.face('flat', trim, lu + dx - 0.09, uh - 0.24, 0.18, 0.22, 0.14)
  }

  // Right 2-pane window with small dark awning above
  windowPane(wall, ru, uh + 0.12, 1.88, 1.56, 2, 0.07, trim)
  wall.ledge(charcoal, ru, uh + 1.72, 2.08, 0.12, 0.28, 0.14)

  // Ground left: dark arched entry
  wall.face('flat', 0x1a1c1d, lu - 0.68, floor, 1.36, 2.22, 0.045)
  wall.ledge(darkOlive, lu, floor + 2.28, 1.62, 0.14, 0.18, 0.08)

  // Ground right: white garage door with glass strip
  wall.face('flat', trim, ru - 1.36, floor, 2.72, 2.12, 0.045)
  wall.face('flat', 0x222629, ru - 1.24, floor + 1.56, 2.48, 0.26, 0.058)
}

function buildPaleYellowFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing front: p[0]->p[1] (len 7.46). Looking north (-z), west p[0] is left, east p[1] is right.
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const yellow = 0xe8dfa8
  const darkYellow = 0xc5ba7d
  const trim = 0xf4f1e6
  const wood = 0x3b281c

  shell(b, parts, p, lo, eave, yellow, darkYellow)
  const L = wall.len
  const lu = L * 0.26
  const ru = L * 0.72

  // Flat parapet coping
  wall.ledge(darkYellow, L * 0.5, eave, L + 0.08, 0.18, 0.24, 0.12)

  if (!near) return

  // Upper 2-pane windows
  const uh = floor + 3.04
  windowPane(wall, lu, uh, 1.78, 1.56, 2, 0.06, trim)
  windowPane(wall, ru, uh, 1.84, 1.56, 2, 0.06, trim)

  // Ground left: projecting entry hood/canopy + dark wood entry door
  wall.ledge(trim, lu, floor + 2.38, 1.72, 0.16, 0.52, 0.18)
  wall.face('flat', wood, lu - 0.52, floor, 1.04, 2.18, 0.045)
  wall.ledge(trim, lu, floor + 2.22, 1.24, 0.08, 0.1, 0.06)

  // Ground right: white paneled garage door with glass strip
  wall.face('flat', trim, ru - 1.32, floor, 2.64, 2.1, 0.045)
  wall.face('flat', 0x262624, ru - 1.2, floor + 1.54, 2.4, 0.24, 0.058)
}

export function sunsetBatch02005(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === offWhiteGable) buildOffWhiteGable(b, lot, parts, near)
  else if (lot.id === oliveGreyHip) buildOliveGreyHip(b, lot, parts, near)
  else if (lot.id === paleYellowFlat) buildPaleYellowFlat(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
