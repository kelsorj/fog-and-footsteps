import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const creamFlat = '0125932'

const lots = new Map<string, LotMeta>([
  [creamFlat, { anchor: -9024.05, count: 4, base: 18.95, top: 24.73 }],
])

export const sunsetBatch02007Site = (id: string) => lots.has(id)

function buildCreamFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing front: p[2]->p[3] (len 12.38). Looking north (-z), west p[2] is left, east p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xf0eee5
  const darkCream = 0xd9d5c8
  const trim = 0xf9f8f3
  const brick = 0x8f4e3c
  const shrub = 0x2f3b26
  const darkGlass = 0x252a2e

  shell(b, parts, p, lo, eave, cream, darkCream)
  const L = wall.len

  // Flat parapet coping and small rooftop vent/chimney stack
  wall.ledge(darkCream, L * 0.5, eave, L + 0.08, 0.16, 0.22, 0.1)
  wall.face('flat', cream, L * 0.42, eave, 1.55, 0.72, 0.04)
  wall.ledge(darkCream, L * 0.42 + 0.775, eave + 0.72, 1.65, 0.12, 0.2, 0.08)

  if (!near) return

  // Horizontal lap siding lines across the front wall
  for (let y = floor + 0.4; y < eave - 0.15; y += 0.34) {
    wall.face('flat', 0xe2dfd4, 0, y, L, 0.03, 0.015)
  }

  // Right bay: white paneled garage door with glass horizontal strips
  const gu = L * 0.8
  wall.face('flat', darkGlass, gu - 1.52, floor, 3.04, 2.26, 0.045)
  wall.face('flat', trim, gu - 1.4, floor + 0.04, 2.8, 2.1, 0.055)
  for (const gy of [floor + 0.68, floor + 1.18, floor + 1.68]) {
    wall.face('flat', 0x2a3136, gu - 1.24, gy, 2.48, 0.22, 0.068)
  }
  wall.ledge(darkCream, gu, floor + 2.26, 3.16, 0.1, 0.1, 0.07)

  // Center-right: tall narrow vertical slit window
  wall.face('flat', darkGlass, L * 0.61 - 0.24, floor + 2.48, 0.48, 2.15, 0.05)
  wall.ledge(trim, L * 0.61, floor + 2.46, 0.58, 0.07, 0.09, 0.07)
  wall.ledge(trim, L * 0.61, floor + 4.63, 0.58, 0.07, 0.09, 0.07)

  // Left bay: corner window above low red brick planter with dark green shrubs
  windowPane(wall, L * 0.22, floor + 3.05, 1.55, 1.52, 2, 0.06, trim)
  wall.face('flat', brick, L * 0.08, floor, L * 0.52, 0.52, 0.35)
  wall.ledge(0xb8725d, L * 0.34, floor + 0.52, L * 0.52 + 0.08, 0.08, 0.4, 0.18)
  wall.face('flat', shrub, L * 0.1, floor + 0.52, L * 0.48, 1.05, 0.32)
}

export function sunsetBatch02007(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === creamFlat) buildCreamFlat(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
