import { type Batch, type Building, Wall } from './geometry'
import { ivory, point, panel, paneled, shell, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { roomRoof } from './rowHouse'
import { recordProfile } from './surveyLevels'

// East side of 48th, Mapillary 461207338488472. Project the upper
// room over the garage, leaving the right-hand stair bay open.
export function rivera48House(b: Batch, lot: Building, near: boolean) {
  const { id, p, base } = lot
  if (id !== '0041416' || p.length !== 12 || p[0][0] !== -9305.89) return
  const w = new Wall(b, ...p[6], ...p[7])
  const parts: Part[] = []
  const paint = 0xe2dbb4, eave = base + 5.83
  shell(b, parts, p, base - 0.32, eave, paint)
  const width = w.len - 1.34
  const front = panel(w, 0, width, 0.73)
  block(w, parts, width / 2, width, 0.73, 0.8, base + 2.58, eave, paint)
  roomRoof(front, parts, { paint, eave, peak: eave + 1.34 }, 'hip', 0x454248)
  block(front, parts, 0.46, 0.88, 0.13, 0.94, base + 2.57, eave + 1.26, paint)
  front.ledge(0x514c48, 0.46, eave + 1.28, 1, 0.12, 1.06, -0.3)
  const x = 3.44
  windowPane(front, x, base + 3.24, 2.76, 1.92, 3, 0.06, ivory)
  paneled(w, x, 2.86, b.at(...point(w, x, 0)), 0x545055, 0x433f3b)
  w.face('flat', 0x433931, width, base - 0.2, 1.31, 5.12, 0.04)
  if (near) {
    for (const u of [x - 1.64, x + 1.64]) front.ledge(0x484544, u, base + 4.2, 0.44, 1.95, 0.09, 0.06)
    for (let j = 1; j < 21; j++) front.face('flat', 0xbeb796, 0.95, base + 2.58 + j * 0.15, width - 0.95, 0.012, 0.02)
    for (let j = 0; j < 13; j++) w.face('flat', 0x813b33, width, base - 0.2 + j * 0.18, 1.31, 0.16, 0.06)
    for (let j = 0; j < 10; j++) w.ledge(0x232026, width + 0.08 + j * 0.13, base + 3.34, 0.03, 2.38, 0.06, 0.1)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
