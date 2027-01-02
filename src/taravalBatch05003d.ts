import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const tanGableVent = '0131827'
const oliveSageFlat = '0134476'
const blushIvoryGable = '0139444'
const dustyPinkFlat = '0140210'

const lots = new Map<string, LotMeta>([
  [tanGableVent, { anchor: -9298.43, count: 4, base: 8.14, top: 13.74 }],
  [oliveSageFlat, { anchor: -9265.01, count: 4, base: 8.57, top: 14.47 }],
  [blushIvoryGable, { anchor: -9255.15, count: 7, base: 8.59, top: 14.45 }],
  [dustyPinkFlat, { anchor: -9282.65, count: 4, base: 8.54, top: 14.21 }],
])

export const taravalBatch05003dSite = (id: string) => lots.has(id)

function buildTanGableVent(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.73)
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const tan = 0xcbb89b
  const darkTan = 0x9d8a6f
  const roof = 0x3b342e
  const trim = 0xeae6dc

  shell(b, parts, p, lo, eave, tan, darkTan)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.72

  // Left hipped shingle roof cap
  const lp = panel(wall, 0, L * 0.48, 0.025)
  b.quad('flat', roof, lp.pt(-0.04, eave - 0.02, 0.08), lp.pt(lp.len + 0.04, eave - 0.02, 0.08), lp.pt(lp.len * 0.82, eave + 1.1, 0.08), lp.pt(lp.len * 0.18, eave + 1.1, 0.08))

  // Right projecting front gable peak with dark trim
  const gp = panel(wall, L * 0.46, L, 0.025)
  const gl = gp.len
  const peak = eave + 1.38
  b.quad('flat', tan, gp.pt(0, eave - 0.02, 0.09), gp.pt(gl, eave - 0.02, 0.09), gp.pt(gl * 0.5, peak, 0.09), gp.pt(gl * 0.5, peak, 0.09))
  wall.ledge(darkTan, ru, eave, gl + 0.06, 0.1, 0.16, 0.1)

  if (!near) return

  // Small circular vent/medallion near gable peak
  wall.face('flat', 0x3d3832, ru - 0.18, eave + 0.44, 0.36, 0.36, 0.105)

  // Left upper 2-pane window
  windowPane(wall, lu, floor + 2.94, 1.62, 1.48, 2, 0.045, trim)

  // Right upper wide 3-pane projecting window with lower transom bar
  wall.face('flat', tan, L * 0.46, floor + 2.48, L * 0.54, eave - (floor + 2.48), 0.08)
  windowPane(wall, ru, floor + 2.8, 2.28, 1.72, 3, 0.11, trim)
  wall.face('flat', trim, ru - 1.14, floor + 3.24, 2.28, 0.06, 0.13)

  // Lower left cream sectional garage door with glass strip
  wall.face('flat', darkTan, lu - 1.14, floor - 0.02, 2.28, 2.08, 0.02)
  wall.face('flat', 0xded9cf, lu - 1.04, floor, 2.08, 1.98, 0.034)
  wall.face('flat', 0x2a2622, lu - 0.94, floor + 1.42, 1.88, 0.24, 0.046)

  // Lower right dark recessed entry gate
  wall.face('flat', darkTan, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x1e1a16, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

function buildOliveSageFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: p[2]->p[3] (len 7.76)
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0x7c8a99
  const darkSage = 0x556270
  const garageTan = 0xa0a6ad
  const trim = 0xeff2f4

  shell(b, parts, p, lo, eave, sage, darkSage)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.74

  // Projecting left upper bay + flat parapet coping
  wall.face('flat', sage, 0.06, floor + 2.46, L * 0.52, eave - (floor + 2.46) + 0.16, 0.12)
  wall.ledge(darkSage, L * 0.28, eave + 0.16, L * 0.54, 0.12, 0.18, 0.14)
  wall.ledge(darkSage, L * 0.78, eave, L * 0.46, 0.12, 0.16, 0.04)

  if (!near) return

  // Left upper 3-pane window + metal balcony rail
  windowPane(wall, lu, floor + 2.86, 2.28, 1.66, 3, 0.15, trim)
  wall.ledge(0x6e6f68, lu, floor + 2.8, 2.52, 0.06, 0.2, 0.2)
  wall.ledge(0x4c4d47, lu, floor + 3.36, 2.52, 0.04, 0.05, 0.24)

  // Right upper 3-pane window + balcony rail
  windowPane(wall, ru, floor + 2.94, 2.08, 1.56, 3, 0.045, trim)
  wall.ledge(0x6e6f68, ru, floor + 2.88, 2.28, 0.06, 0.18, 0.12)
  wall.ledge(0x4c4d47, ru, floor + 3.4, 2.28, 0.04, 0.05, 0.16)

  // Lower left warm tan paneled garage door
  wall.face('flat', darkSage, lu - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', garageTan, lu - 1.12, floor, 2.24, 2.02, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x8b6f4a, lu - 1.12, floor + i * 0.48, 2.24, 0.03, 0.046)
  }

  // Lower right dark barred entry alcove
  wall.face('flat', darkSage, ru - 0.9, floor, 1.8, 2.18, 0.025)
  wall.face('flat', 0x262420, ru - 0.78, floor, 1.56, 2.08, 0.038)
}

function buildBlushIvoryGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Projecting left/south bay: p[0]->p[1] (len 4.34), recessed right/north bay: p[2]->p[3] (len 2.76)
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const rightWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(leftWall, leftWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const ivory = 0xdfd3ca
  const darkIvory = 0xb5a89e
  const roof = 0x3b3836
  const trim = 0xf0ece8

  shell(b, parts, p, lo, eave, ivory, darkIvory)
  const lL = leftWall.len
  const rL = rightWall.len
  const lMid = lL * 0.52
  const rMid = rL * 0.5

  // Left bay front gable peak + right bay dark hipped roof cap
  const gp = panel(leftWall, 0.04, lL - 0.04, 0.025)
  const gl = gp.len
  b.quad('flat', ivory, gp.pt(0, eave - 0.02, 0.06), gp.pt(gl, eave - 0.02, 0.06), gp.pt(gl * 0.5, eave + 1.15, 0.06), gp.pt(gl * 0.5, eave + 1.15, 0.06))
  leftWall.ledge(darkIvory, lMid, eave, lL + 0.06, 0.1, 0.16, 0.06)

  const rp = panel(rightWall, 0, rL, 0.025)
  b.quad('flat', roof, rp.pt(-0.04, eave - 0.02, 0.06), rp.pt(rp.len + 0.04, eave - 0.02, 0.06), rp.pt(rp.len * 0.8, eave + 0.96, 0.06), rp.pt(rp.len * 0.2, eave + 0.96, 0.06))

  if (!near) return

  // Left upper 3-pane window + metal balcony rail
  windowPane(leftWall, lMid, floor + 2.86, 2.08, 1.66, 3, 0.045, trim)
  leftWall.ledge(0x6e6a66, lMid, floor + 2.8, 2.24, 0.06, 0.18, 0.1)
  leftWall.ledge(0x4c4844, lMid, floor + 3.34, 2.24, 0.04, 0.05, 0.14)

  // Left lower white sectional garage door with arched window strip
  leftWall.face('flat', darkIvory, lMid - 1.16, floor - 0.02, 2.32, 2.1, 0.02)
  leftWall.face('flat', trim, lMid - 1.06, floor, 2.12, 2.0, 0.034)
  leftWall.face('flat', 0x3b3532, lMid - 0.94, floor + 1.44, 1.88, 0.24, 0.046)

  // Right upper 3-pane window + lower dark barred entry alcove
  windowPane(rightWall, rMid, floor + 2.94, 1.82, 1.56, 3, 0.045, trim)
  rightWall.face('flat', darkIvory, rMid - 0.82, floor, 1.64, 2.18, 0.025)
  rightWall.face('flat', 0x2d2926, rMid - 0.72, floor, 1.44, 2.08, 0.038)
}

function buildDustyPinkFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing front: p[1]->p[2] (len 7.85)
  const wall = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const pink = 0xc59a9c
  const darkPink = 0x997375
  const trim = 0xe8e4e6

  shell(b, parts, p, lo, eave, pink, darkPink)
  const L = wall.len
  const lu = L * 0.26
  const ru = L * 0.74

  // Slightly stepped-up right parapet
  wall.ledge(darkPink, L * 0.26, eave, L * 0.52, 0.1, 0.16, 0.04)
  wall.face('flat', pink, L * 0.5, eave, L * 0.5, 0.26, 0.025)
  wall.ledge(darkPink, L * 0.75, eave + 0.26, L * 0.5 + 0.04, 0.12, 0.16, 0.05)

  if (!near) return

  // Left upper 2-pane window + right upper 3-pane window
  windowPane(wall, lu, floor + 2.94, 1.56, 1.48, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.94, 2.08, 1.48, 3, 0.045, trim)

  // Lower left white grid-glass garage door
  wall.face('flat', darkPink, lu - 1.06, floor - 0.02, 2.12, 2.08, 0.02)
  wall.face('flat', trim, lu - 0.96, floor, 1.92, 1.98, 0.034)
  for (let row = 0; row < 4; row++) {
    const py = floor + 0.16 + row * 0.46
    for (let col = 0; col < 3; col++) {
      const px = lu - 0.84 + col * 0.58
      wall.face('flat', 0x625e60, px, py, 0.46, 0.28, 0.048)
    }
  }

  // Lower right white-framed entry door
  wall.face('flat', darkPink, ru - 0.48, floor, 0.96, 2.14, 0.025)
  wall.face('flat', trim, ru - 0.4, floor, 0.8, 2.04, 0.038)
}

export function taravalBatch05003d(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === tanGableVent) buildTanGableVent(b, lot, parts, near)
  else if (lot.id === oliveSageFlat) buildOliveSageFlat(b, lot, parts, near)
  else if (lot.id === blushIvoryGable) buildBlushIvoryGable(b, lot, parts, near)
  else if (lot.id === dustyPinkFlat) buildDustyPinkFlat(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
