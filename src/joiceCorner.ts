// East-facing alley return and south-facing Sacramento frontage.
// The escape decks are level even as both pavements fall away.
import { type Batch, type Building, Wall } from './geometry'
import { bay, panel, point, shell, volume, type Part } from './houseDetails'
import { bars, escapeFlight, light, stairwell } from './clayEast'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const buff = 0xe6c6a3,
  sandstone = 0xc5a282,
  cream = 0xf3dfc4,
  sash = 0xf4efe5,
  iron = 0x514940
const floor = 3.05

function masonry(w: Wall, front: boolean) {
  // Stronger recessed bands on the rusticated first floor. Stop at the
  // stair opening and the stone panel beside it.
  for (let j = 0; j < 132; j++) {
    const y = 57.27 + j * 0.123
    const reveal = j < 27 && j % 3 === 0
    const joint = (l: number, r: number) =>
      w.face('flat', reveal ? 0xb58d6d : 0xd7b593, l, y, r - l, reveal ? 0.037 : 0.011, 0.009)
    if (front && y < 60.37) {
      joint(0, 6.72)
      joint(10.43, w.len)
    } else joint(0, w.len)
  }
  w.ledge(sandstone, w.len / 2, 60.59, w.len, 0.11, 0.12, 0.048)
  w.ledge(cream, w.len / 2, 73.53, w.len, 0.11, 0.18, 0.08)
  for (const f of [0.075, 0.28, 0.5, 0.72, 0.925])
    for (const dx of [-0.21, 0.21]) w.ledge(sandstone, w.len * f + dx, 73.78, 0.18, 0.43, 0.39, 0.17)
  w.ledge(sandstone, w.len / 2, 74, w.len + 0.32, 0.19, 0.51, 0.19)
  w.ledge(cream, w.len / 2, 74.19, w.len + 0.67, 0.21, 0.65, 0.29)
}

function windowRow(w: Wall, u: number, y: number, width: number, panes = 2, trim = sash) {
  light(w, u, y, width, 1.51, panes, trim, panes === 1 ? 0.55 : 0)
  w.ledge(sandstone, u, y - 0.11, width + 0.18, 0.1, 0.18, 0.068)
  w.face('flat', sandstone, u - width / 2 - 0.06, y + 1.52, width + 0.12, 0.2, 0.035)
  const count = Math.round(width / 0.12)
  for (let j = 0; j < count; j++)
    w.face('flat', buff, u - width / 2 + (width * j) / count, y + 1.52, width / count - 0.017, 0.2, 0.043)
}

function bow(w: Wall, parts: Part[], x: number) {
  const faces = bay(
    w,
    [
      [x - 1.29, -0.025],
      [x - 0.7, 0.62],
      [x + 0.7, 0.62],
      [x + 1.29, -0.025],
    ],
    60.47,
    73.13,
    cream,
    parts,
  )
  for (const face of faces) {
    const mid = face.len / 2
    for (let j = 0; j < 4; j++) {
      const y = 61.62 + j * floor
      light(face, mid, y, face.len - 0.14, 1.58, 1, sash, 0.52)
      const h = j ? 0.9 : 0.53
      face.face('flat', sandstone, 0.105, y - h - 0.31, face.len - 0.21, h, 0.025)
      face.face('flat', cream, 0.148, y - h - 0.26, face.len - 0.296, h - 0.1, 0.046)
      for (const base of [y - h - 0.4, y - 0.22, y + 1.68])
        face.ledge(cream, mid, base, face.len + 0.07, 0.103, 0.16, 0.059)
    }
    face.ledge(cream, mid, 73.11, face.len + 0.16, 0.19, 0.23, 0.097)
  }
}

function grate(w: Wall, u: number, y: number) {
  w.face('flat', 0x393532, u - 0.43, y, 0.86, 0.76, 0.044)
  bars(w, u, y - 0.055, 0.98, 0.89, 0x96826e)
}

function escape(w: Wall, x: number, width: number, floors: number) {
  for (let i = 0; i < floors; i++) {
    const y = 69.99 - i * floor
    escapeFlight(w, x, width, y, i ? floor : 0, 1, cream)
    for (const side of [-1, 1]) {
      const u = x + side * (width / 2 - 0.035)
      w.b.rod(cream, w.pt(u, y + 0.82), w.pt(u, y + 0.82, 1.06), 0.044)
      w.b.rod(sandstone, w.pt(u, y - 0.43), w.pt(u, y, 0.99), 0.058)
    }
  }
  for (const u of [x - 1.45, x - 0.91]) w.ledge(cream, u, 72.78, 0.046, 5.58, 0.046, 0.45)
  for (let j = 1; j < 19; j++) w.ledge(cream, x - 1.18, 70 + j * 0.29, 0.54, 0.034, 0.046, 0.45)
}

export function joiceCorner(b: Batch, world: Walker, lot: Building): boolean {
  const p = lot.p
  if (lot.id !== '0015103' || p.length !== 4 || p[0][0] !== 68.92 || p[3][1] !== -112.79) return false
  const parts: Part[] = []
  const front = stairwell(b, parts, [p[3], p[0], p[1], p[2]], 7.6, 1.52, 3.23, 49, 60.36, 57.79, buff, true, {
    walker: world,
    colliders: [],
  })
  const side = new Wall(b, ...p[0], ...p[1])
  shell(b, parts, p, 60.36, 73.95, buff)
  for (const [i, a] of p.entries()) {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    const parapet = volume(w, w.len / 2, -0.125, w.len, 0.27, 73.95, 74.95)
    shell(b, parts, parapet.p, parapet.base, parapet.top, buff, cream)
    w.ledge(cream, w.len / 2, 74.9, w.len + 0.11, 0.1, 0.35, -0.11)
  }
  const penthouse = volume(front, 5.6, -9.58, 4.16, 3.52, 73.95, 77.2)
  shell(b, parts, penthouse.p, penthouse.base, penthouse.top, 0xbda994)

  masonry(front, true)
  masonry(side, false)
  // Clip the foundation to the reveals at the foot of the stair.
  side.face('flat', cream, 0, 49, side.len, 8.27, 0.016)
  front.face('flat', cream, 0, 49, 6.84, 8.27, 0.016)
  front.face('flat', cream, 8.36, 49, front.len - 8.36, 8.27, 0.016)
  for (const u of [2.23, 14.72]) bow(front, parts, u)
  for (let j = 0; j < 4; j++) for (const u of [5.42, 7.57, 9.72, 11.87]) windowRow(front, u, 61.58 + floor * j, 1.34)
  front.face('flat', cream, 8.36, 56, 2.07, 4.38, 0.023)
  for (const u of [6.74, 8.46, 10.4]) front.ledge(cream, u, 58.39, 0.19, 4.04, 0.18, 0.078)
  front.ledge(cream, 8.58, 60.37, 3.97, 0.17, 0.22, 0.09)
  windowRow(front, 2.23, 58.48, 2.59, 3, 0x373538)
  windowRow(front, 5.42, 58.48, 1.33)
  windowRow(front, 9.39, 58.48, 1.44, 1)
  windowRow(front, 11.83, 58.48, 1.29, 1)
  windowRow(front, 14.72, 58.48, 2.42, 3)
  for (const [u, y] of [
    [9.39, 56.51],
    [11.8, 56.27],
    [14.08, 56.14],
    [15.72, 55.87],
  ])
    grate(front, u, y)
  escape(front, 6.43, 3.72, 4)

  for (let j = 0; j < 5; j++)
    for (const u of [2.32, 5.94, 9.68, 11.84, 14.22]) windowRow(side, u, 58.48 + floor * j, u < 3 ? 2.16 : 1.28)
  grate(side, 1.39, 55.9)
  grate(side, 3.25, 55.6)
  const service = panel(side, 5.24, 6.62, 0.02)
  const ground = b.at(...point(service, 0.69, 0.07))
  service.face('flat', iron, 0, ground - 0.24, service.len, 2.51, 0.02)
  service.ledge(sandstone, 0.69, ground + 2.31, 1.54, 0.11, 0.21, 0.066)
  escape(side, 10.74, 3.52, 5)
  for (const part of parts) world.wall(part.p, part.base, part.top)
  recordProfile(lot, parts)
  return true
}
