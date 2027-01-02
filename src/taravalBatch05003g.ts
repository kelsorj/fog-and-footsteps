import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const iceBlueFlat = '0146579'
const slateBlueRedTrim = '0148317'
const sandBeigePortico = '0151416'

const lots = new Map<string, LotMeta>([
  [iceBlueFlat, { anchor: -9258.79, count: 4, base: 8.93, top: 14.83 }],
  [slateBlueRedTrim, { anchor: -9302.75, count: 4, base: 8.31, top: 13.91 }],
  [sandBeigePortico, { anchor: -9305.87, count: 4, base: 8.4, top: 14.13 }],
])

export const taravalBatch05003gSite = (id: string) => lots.has(id)

function buildIceBlueFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: p[2]->p[3] (len 7.14). Facing west (-x), south p[2] is left, north p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const ice = 0xc9d1d9
  const darkIce = 0x8b98a6
  const steelBlue = 0x6f8496
  const trim = 0xeff2f4

  shell(b, parts, p, lo, eave, ice, darkIce)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Projecting right bay + stepped flat parapet coping
  wall.ledge(darkIce, L * 0.24, eave, L * 0.48, 0.1, 0.16, 0.04)
  wall.face('flat', ice, L * 0.48, floor + 2.46, L * 0.52, eave - (floor + 2.46) + 0.16, 0.1)
  wall.ledge(darkIce, L * 0.74, eave + 0.16, L * 0.54, 0.12, 0.18, 0.12)

  // Subtle horizontal belt courses
  wall.ledge(darkIce, L * 0.5, eave - 0.34, L, 0.06, 0.08, 0.06)
  wall.ledge(darkIce, ru, floor + 2.44, L * 0.52, 0.08, 0.1, 0.12)

  if (!near) return

  windowPane(wall, lu, floor + 2.94, 1.72, 1.48, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.86, 2.24, 1.66, 3, 0.13, trim)

  // Lower left steel-blue paneled garage door
  wall.face('flat', darkIce, lu - 1.08, floor - 0.02, 2.16, 2.08, 0.02)
  wall.face('flat', steelBlue, lu - 0.98, floor, 1.96, 1.98, 0.034)
  wall.face('flat', darkIce, lu - 0.03, floor, 0.06, 1.98, 0.046)

  // Lower right dark recessed entry alcove
  wall.face('flat', darkIce, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x202428, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

function buildSlateBlueRedTrim(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 8.50). Facing east (+x), north p[2] is left, south p[3] is right.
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
  const lu = L * 0.27
  const ru = L * 0.73

  // Projecting left upper bay + red top fascia stripe
  wall.face('flat', slate, 0.02, floor + 2.46, L * 0.5, eave - (floor + 2.46), 0.09)
  wall.ledge(red, L * 0.5, eave, L + 0.04, 0.12, 0.16, 0.1)
  wall.ledge(red, L * 0.5, eave - 0.4, L + 0.02, 0.06, 0.08, 0.11)

  if (!near) return

  // Left upper wide 3-pane window with red trim frame
  wall.face('flat', red, lu - 1.24, floor + 2.74, 2.48, 1.88, 0.095)
  windowPane(wall, lu, floor + 2.84, 2.28, 1.68, 3, 0.11, trim)

  // Right upper 2-pane window with red trim frame
  wall.face('flat', red, ru - 0.96, floor + 2.86, 1.92, 1.68, 0.03)
  windowPane(wall, ru, floor + 2.94, 1.72, 1.5, 2, 0.045, trim)

  // Lower left brown double entry door
  wall.face('flat', 0x362820, lu - 0.72, floor, 1.44, 2.12, 0.025)
  wall.face('flat', wood, lu - 0.62, floor, 1.24, 2.04, 0.038)
  wall.face('flat', 0x2a1f18, lu - 0.03, floor, 0.06, 2.04, 0.048)

  // Lower right red-framed white sectional garage door with dark arched glass strip
  wall.face('flat', red, ru - 1.18, floor - 0.02, 2.36, 2.1, 0.02)
  wall.face('flat', trim, ru - 1.04, floor, 2.08, 1.98, 0.034)
  for (let i = 0; i < 4; i++) {
    wall.face('flat', red, ru - 0.98, floor + 0.22 + i * 0.44, 1.96, 0.08, 0.046)
  }
  wall.face('flat', 0x262222, ru - 0.94, floor + 1.44, 1.88, 0.24, 0.05)
}

function buildSandBeigePortico(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.89). Facing east (+x), north p[2] is left, south p[3] is right.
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
  const ru = L * 0.72

  // Flat parapet with slight raised center-right lip
  wall.ledge(darkBeige, L * 0.24, eave, L * 0.48, 0.1, 0.16, 0.04)
  wall.face('flat', beige, L * 0.48, eave, L * 0.52, 0.2, 0.025)
  wall.ledge(darkBeige, L * 0.74, eave + 0.2, L * 0.54, 0.12, 0.16, 0.05)

  if (!near) return

  // Left upper 2-pane window + right upper wide 3-pane window
  windowPane(wall, lu, floor + 2.94, 1.62, 1.48, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.86, 2.28, 1.62, 3, 0.045, trim)

  // Lower left white sectional garage door with dark glass strip
  wall.face('flat', darkBeige, lu - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', trim, lu - 1.02, floor, 2.04, 1.98, 0.034)
  wall.face('flat', 0x262422, lu - 0.92, floor + 1.42, 1.84, 0.24, 0.046)

  // Lower right deep recessed portico entry with twin slender columns
  wall.face('flat', darkBeige, ru - 1.18, floor, 2.36, 2.18, 0.025)
  wall.face('flat', 0x1e1b18, ru - 1.06, floor, 2.12, 2.08, 0.038)
  wall.face('flat', beige, ru - 0.68, floor, 0.14, 2.08, 0.052)
  wall.face('flat', beige, ru + 0.54, floor, 0.14, 2.08, 0.052)
}

export function taravalBatch05003g(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === iceBlueFlat) buildIceBlueFlat(b, lot, parts, near)
  else if (lot.id === slateBlueRedTrim) buildSlateBlueRedTrim(b, lot, parts, near)
  else if (lot.id === sandBeigePortico) buildSandBeigePortico(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
