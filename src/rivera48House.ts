import { type Batch, type Building, Wall } from './geometry'
import { ivory, point, panel, paneled, shell, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { roomRoof } from './rowHouse'
import { recordProfile } from './surveyLevels'

// East side of 48th, Mapillary 461207338488472. Project the upper
// room over the garage, leaving the right-hand stair bay open.
export function rivera48House(b: Batch, lot: Building, near: boolean) {
  const { id, p, base } = lot
  if (id === '0141661' || id === '0138258') return pairedFront(b, lot, near)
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

// The wider view in 616765459721839 shows both halves of the next house.
function pairedFront(b: Batch, lot: Building, near: boolean) {
  const { p, base } = lot
  // The previous texture straddled both lots and duplicated the aqua bay.
  const blue = lot.id === '0138258'
  if (p.length !== 6 || p[0][0] !== (blue ? -9313.83 : -9314.52)) return
  const w = new Wall(b, ...p[4], ...p[5])
  const parts: Part[] = []
  const paint = 0xe4e2d7, aqua = blue ? 0x556e8b : 0x82aaaf, eave = base + 5.86
  shell(b, parts, p, base - 0.32, eave, paint)
  const bay = panel(w, 0, 4.04, 0.54)
  block(w, parts, 2.02, 4.04, 0.54, 0.65, base + 2.68, eave, aqua)
  if (blue) {
    block(w, parts, 5.86, 3.64, 0.08, 0.16, base + 2.68, eave, aqua)
    w.ledge(0x71363a, 3.84, eave, 7.68, 0.14, 0.2, 0.1)
    bay.ledge(0x71363a, 2.02, eave + 0.12, 4.06, 0.24, 0.2, 0.04)
    windowPane(bay, 2.02, base + 3.24, 2.52, 1.87, 3, 0.06, 0x712e37)
    windowPane(w, 5.86, base + 3.46, 1.66, 1.66, 2, 0.14, 0x712e37)
    paneled(w, 2.06, 2.42, b.at(...point(w, 2.06, 0)), 0x414953, aqua)
    w.face('flat', 0x332326, 4.9, base - 0.16, 2.22, 2.56, 0.04)
    if (near) windowPane(w, 6.51, base + 0.53, 1.04, 1.8, 2, 0.08, 0x712e37)
  } else {
    roomRoof(w, parts, { paint, eave, peak: eave + 1.06 }, 'hip', 0x454248)
    block(bay, parts, 0.36, 0.63, 0.16, 0.88, base + 2.61, eave + 1.32, aqua)
    bay.ledge(0x414549, 0.36, eave + 1.34, 0.78, 0.09, 1, -0.28)
    windowPane(bay, 2.43, base + 3.24, 2.47, 1.87, 3, 0.06, ivory)
    windowPane(w, 5.61, base + 3.46, 1.74, 1.66, 2, 0.06, ivory)
    paneled(w, 1.86, 2.37, b.at(...point(w, 1.86, 0)), 0x49312c, 0x58332c)
    w.face('flat', 0x685f55, 4.74, base - 0.16, 2.51, 2.56, 0.04)
    if (near) {
      windowPane(w, 5.73, base + 0.68, 1.27, 1.47, 1, 0.08, ivory)
      w.ledge(paint, 6.61, base + 0.36, 1.14, 0.81, 0.47, 0.24)
      for (const u of [1.27, 3.71]) bay.ledge(ivory, u, base + 4.18, 0.05, 1.87, 0.08, 0.12)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
