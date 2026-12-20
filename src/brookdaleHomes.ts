import { Wall, type Batch, type Building } from './geometry'
import { garage, iron, ivory, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { measuredHeight, recordProfile } from './surveyLevels'

// Ordered downhill from the eastern bend. Trim and colors follow the 2016
// sequence as a row since camera positions can drift across a parcel line.
type Front = [edge: number, layout: 'bay' | 'pair' | 'left' | 'right' | 'flats', wall: number,
  door: number, trim: number]
const homes = new Map<string, Front>([
  ['0121346', [3, 'bay', 0xe8dfd2, ivory, 0x743d41]],
  ['0121000', [6, 'bay', 0xf2eee6, 0xd2d6dc, 0x678197]],
  ['0099249', [2, 'bay', 0x92956d, ivory, ivory]],
  ['0106339', [6, 'pair', 0xa29e97, 0x665957, ivory]],
  ['0122545', [4, 'bay', 0xe2b5af, ivory, ivory]],
  ['0119871', [4, 'bay', 0xb98e69, 0x855739, 0xe5cfac]],
  ['0057077', [6, 'left', 0x4e9548, 0x498745, ivory]],
  ['0127359', [4, 'left', 0xedd4a8, ivory, 0xd2b886]],
  ['0132146', [2, 'left', 0xc8c0b2, 0xe0dfda, ivory]],
  ['0092558', [2, 'left', 0xd2a093, 0x7793a9, ivory]],
  ['0080769', [2, 'left', 0xc6ceb1, ivory, 0x798c59]],
  ['0103034', [2, 'right', 0xdcacb8, 0xd9babd, 0x713f48]],
  ['0133031', [2, 'right', 0xf1dba3, 0xe4d7b8, 0xe6d09c]],
  ['0136362', [2, 'right', 0xe4b188, 0x986644, 0xf1d4b7]],
  ['0141033', [2, 'right', 0xd37e71, ivory, 0xf0c3a7]],
  ['0144997', [2, 'right', 0x939f96, ivory, 0x69736b]],
  ['0126862', [8, 'right', 0xe9bfac, ivory, ivory]],
  // The gray Hamilton Street flats are a separate building from the pink neighbor.
  ['0149927', [0, 'flats', 0x979493, ivory, ivory]],
])

export function brookdaleHome(b: Batch, lot: Building, near: boolean) {
  const home = homes.get(lot.id)
  if (!home) return
  const height = measuredHeight(lot)
  if (height === undefined) return
  const [edge, layout, color, door, trim] = home
  const w = new Wall(b, ...lot.p[edge], ...lot.p[(edge + 1) % lot.p.length])
  const parts: Part[] = []
  const rear = lot.id === '0080769'
  const high = lot.base + height, top = rear ? high - 2.92 : high
  const mid = w.len / 2
  const narrow = layout === 'bay' || layout === 'pair'
  const flats = layout === 'flats'
  shell(b, parts, lot.p, lot.base - 0.85, top, color)
  if (rear) block(w, parts, mid, w.len - 0.38, -7.3, 6.9, top, high, color)
  block(w, parts, mid, w.len, 0.19, 0.18, top - 0.17, top, trim, trim)
  const span = narrow ? 2.9 : flats ? 4.79 : Math.min(4.7, w.len * 0.57)
  const right = layout === 'right'
  const u = right ? w.len - span / 2 - 0.48 : span / 2 + 0.48
  const gateX = right ? 1.46 : w.len - (narrow ? 1.86 : 1.32)
  if (lot.id === '0103034') {
    w.face('flat', trim, 0, lot.base - 0.5, w.len, top - 2.54 - lot.base, 0.012)
  }
  const floor = b.at(...point(w, u, 0))
  garage(w, u, floor, span, door, flats || rear || lot.id === '0057077')
  gate(w, gateX, narrow ? 1.75 : 1.44, narrow ? ivory : iron, near)
  if (near && !flats) {
    const grid = lot.id === '0057077' || lot.id === '0099249' ? ivory : lot.id === '0141033' ? color : trim
    for (let i = 1; i <= 4; i++)
      w.ledge(grid, u, floor + i * 0.55, span, 0.058, 0.03, 0.07)
    for (const i of [-1, 1])
      w.ledge(grid, u + i * span / 6, floor + 1.1, 0.054, 2.27, 0.03, 0.07)
    if (lot.id === '0099249') shrub(w, 4.31, 0.64, 1.82)
  }
  if (rear) w.ledge(trim, mid, top - 2.94, w.len, 0.14, 0.08, 0.04)
  if (flats) w.ledge(color, mid, top - 6.03, w.len, 0.26, 0.46, 0.19)
  for (const side of [-1, 1]) {
    const center = mid + side * mid * 0.5
    const projects = narrow && (side > 0 || layout === 'pair')
    const face = projects ? projection(w, parts, center, mid - 0.16, top - 3.06, top - 0.19, color) : w
    const x = projects ? face.len / 2 : center
    const width = flats ? 2.65 : narrow ? 2.32 : 2.04
    windowPane(face, x, top - 2.36, width, 1.52, narrow || flats ? 3 : 2, 0, ivory)
    if (flats) windowPane(face, x, top - 5.43, width, 1.57, 3)
    if (projects) face.ledge(trim, x, top - 2.94, face.len, 0.18, 0.13, 0.05)
    if (projects && near) {
      face.ledge(trim, x, top - 0.76, width + 0.22, 0.11, 0.17, 0.08)
      for (const k of [-1, 1]) face.ledge(trim, x + k * 1.01, top - 2.67, 0.11, 0.45, 0.16, 0.07)
    }
  }
  return recordProfile(lot, parts)
}
