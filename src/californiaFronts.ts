// The rectified photo of the wide apartment house used to put its marquee
// on the narrow townhouse next door. Preserve the real footprint boundary.
import { Wall, type Building } from './geometry'
import { arch, bay, ivory, iron, point, railing, volume, type Part } from './houseDetails'
import { light, molding } from './hillDetails'
import type { Walker } from './physics'
import { recordProfile } from './surveyLevels'

const dark = 0x212329,
  stone = 0xe0cdb8,
  brass = 0xa98754
function doors(w: Wall, world: Walker, u: number, width: number, n: number) {
  const ground = w.b.at(...point(w, u, 0.95)) + 0.12
  const y = ground + n * 0.15
  for (let i = 0; i < n; i++) {
    const d = i * 0.234 + 0.115,
      top = y - i * 0.15
    w.ledge(ivory, u, top - 0.63, width, 1.26, 0.235, d)
    world.box(...w.pt(u, top - 0.63, d), width, 1.26, 0.235, w.yaw)
  }
  const span = width * 0.405
  arch(w, u, y, span, 2.15, 0.72, 0.042, stone, dark)
  for (const d of [-1, 1]) {
    const center = u + d * span * 0.45
    light(w, center, y + 0.12, span * 0.77, 1.85, dark)
    w.ledge(brass, u + d * 0.105, y + 1, 0.073, 0.34, 0.067, 0.21)
  }
  return y
}

// 2023 USGS roof returns. The third level sits back from the balustrade.
export function californiaRoof(lot: Building) {
  if (lot.id === '0004653' && lot.p.length === 12 && lot.p[1][0] === -219.34) return 113.18
  if (lot.id === '0137942' && lot.p.length === 4 && lot.p[1][0] === -182.52) return 96.93
}

function townhouse(w: Wall, world: Walker, lot: Building, top: number) {
  const middle = w.len / 2,
    paint = 0xdbac6e
  w.face('flat', paint, 0, 78, w.len, top - 78)
  const y = doors(w, world, middle, 1.46, 3)
  for (const d of [-1, 1]) {
    const u = middle + d * 1.61
    light(w, u, y + 0.48, 0.79, 1.17, ivory)
    light(w, u, y + 1.83, 0.79, 0.57, ivory)
    w.ledge(dark, u, y + 0.77, 0.75, 0.58, 0.12, 0.16)
    w.ledge(iron, u, y - 0.05, 0.71, 0.21, 0.15, 0.12)
    w.ledge(ivory, u, y + 2.66, 0.84, 0.12, 0.18, 0.13)
    for (const j of [-1, 1]) w.ledge(ivory, u + j * 0.39, y + 2.56, 0.17, 0.21, 0.16, 0.13)
    for (let j = 0; j < 3; j++) w.ledge(ivory, middle + d * 0.68, y + j * 0.66 + 0.32, 0.19, 0.31, 0.16, 0.084)
  }
  w.ledge(ivory, middle, y + 2.96, 0.47, 0.36, 0.2, 0.09)
  const balcony = y + 3.19
  molding(w, balcony, ivory, true)
  for (const d of [-1, 1]) {
    light(w, middle + d * 1.41, balcony + 0.29, 0.73, 2.27, ivory)
    w.ledge(dark, middle + d * 1.41, balcony + 0.52, 0.72, 0.56, 0.22, 0.22)
    for (const side of [-0.43, 0.43]) w.ledge(ivory, middle + d * 1.41 + side, balcony + 1.38, 0.16, 2.5, 0.24, 0.24)
  }
  light(w, middle, balcony + 0.29, 1.53, 2.27, ivory, 3)
  railing(w, middle, balcony + 0.14, 1.55, 0.46, dark)
  const parapet = balcony + 3.08
  molding(w, parapet, ivory)
  w.ledge(ivory, middle, parapet + 0.24, w.len, 0.17, 0.34, 0.15)
  railing(w, middle, parapet + 0.27, w.len - 0.17, 0.19, dark)
  for (const u of [0.13, 1.18, w.len - 1.18, w.len - 0.13]) w.ledge(ivory, u, parapet + 0.67, 0.19, 0.83, 0.43, 0.18)
  w.ledge(ivory, middle, parapet + 1.09, w.len, 0.12, 0.42, 0.14)
  w.ledge(dark, middle, parapet + 0.65, w.len - 0.2, 0.61, 0.032, 0.038)
  molding(w, top - 0.19, ivory, true)
  const rear = volume(w, middle, -10.7, w.len - 0.14, 14.4, top, 100.48)
  w.ledge(paint, middle, (rear.top + top) / 2, w.len - 0.14, rear.top - top, 14.4, -10.7)
  w.ledge(ivory, middle, rear.top - 0.12, w.len, 0.24, 14.51, -10.7)
  const back = new Wall(w.b, ...rear.p[1], ...rear.p[2])
  for (const u of [1.16, back.len - 1.16]) {
    back.ledge(0xb68452, u, top + 1.53, 1.88, 1.6, 0.082, 0.046)
    for (const d of [-1, 1]) back.ledge(stone, u + d * 0.99, top + 1.53, 0.08, 1.75, 0.12, 0.08)
  }
  world.wall(rear.p, top, rear.top)
  recordProfile(lot, [{ p: lot.p, base: lot.base, top }, rear])
}

function residence(w: Wall, lot: Building, world: Walker, top: number) {
  const center = w.len / 2,
    paint = 0xdcb7a7
  const parts: Part[] = [{ p: lot.p, base: lot.base, top }]
  w.face('flat', paint, 0, lot.base - 3, w.len, top - lot.base + 3)
  const y = doors(w, world, center, 3.41, 5),
    belt = y + 3.84
  w.b.rod(iron, w.pt(center, y + 0.79, 0.22), w.pt(center, y + 0.07, 1.16), 0.042)
  for (const d of [0.22, 1.16]) w.ledge(iron, center, y + 0.41 - (d - 0.22) * 0.75, 0.062, 0.8, 0.062, d)
  w.face('flat', stone, 0, 84, w.len, belt - 84, 0.011)
  for (const d of [-1, 1]) w.ledge(dark, center + (d * (center + 1.74)) / 2, y - 0.78, center - 1.74, 0.8, 0.05, 0.041)
  for (let j = 0; j < 11; j++) {
    const high = y - 0.64 + j * 0.425
    for (const d of [-1, 1]) {
      const span = center - 1.84
      w.ledge(0x89786b, center + d * (1.84 + span / 2), high, span, 0.015, 0.023, 0.026)
    }
  }
  for (const d of [-1, 1]) {
    const u = center + d * 1.82
    w.b.post(stone, ...w.pt(u, y - 0.74, 0.81), 3.75, 0.38)
    world.box(...w.pt(u, y + 0.94, 0.81), 0.38, 3.65, 0.38)
    for (const h of [y - 0.12, y + 2.86]) w.ledge(ivory, u, h, 0.53, 0.26, 0.59, 0.81)
    w.b.rod(dark, w.pt(u + d * 0.28, y + 1.02, 0.16), w.pt(u + d * 0.28, y + 3, 2.39), 0.063)
    w.b.rod(iron, w.pt(center + 1.4 * d, y + 0.69, 0.18), w.pt(center + 1.4 * d, y + 0.07, 1.16), 0.049)
  }
  // Segmented glass surround and paneled underside of the projecting hood.
  for (let i = 0; i < 12; i++) {
    const a = (j: number) => center - 2.63 + (j * 5.26) / 12
    const depth = (j: number) => 2.22 + 0.39 * Math.sin((Math.PI * j) / 12)
    const high = (j: number) => y + 3.52 + 0.17 * Math.sin((Math.PI * j) / 12)
    const pos = (j: number, h: number) => w.pt(a(j), h, depth(j))
    const bottom = y + 2.94
    const l = pos(i, bottom),
      r = pos(i + 1, bottom)
    w.b.quad('flat', 0x726b59, l, r, pos(i + 1, high(i + 1)), pos(i, high(i)))
    w.b.quad('flat', 0xb3a58b, w.pt(a(i), bottom), w.pt(a(i + 1), bottom), r, l)
    w.b.rod(dark, l, r, 0.112)
    w.b.rod(dark, pos(i, high(i)), pos(i + 1, high(i + 1)), 0.098)
    w.b.rod(dark, pos(i, bottom), pos(i, high(i)), 0.065)
    w.b.rod(dark, l, w.pt(a(i), bottom), 0.038)
  }
  for (const d of [-1, 1]) {
    const u = center + d * 2.63
    w.ledge(dark, u, y + 3.23, 0.09, 0.61, 2.22, 1.11)
    light(w, center + d * 3.75, y + 0.39, 1.17, 2.15, stone, 1, 0.08)
    light(w, center + d * 7.01, y + 0.25, 2.81, 2.47, stone, 3, 0.12)
    if (d < 0) {
      const u = 1.97
      w.ledge(0xbfae9a, u, y + 0.53, 3.42, 3.31, 0.19, 0.15)
      for (let i = 0; i < 5; i++) w.ledge(stone, 0.54 + 0.71 * i, y + 0.6, 0.58, 2.79, 0.13, 0.3)
      w.ledge(ivory, u, y + 2.43, 3.68, 0.17, 1.19, 0.55)
    } else light(w, w.len - 1.74, y + 0.27, 2.19, 2.49, ivory, 3)
  }
  molding(w, belt, ivory)
  for (let i = 0; i < 81; i++)
    w.ledge(ivory, ((i + 0.5) * w.len) / 81, belt + 0.39, i % 11 ? 0.116 : 0.27, 0.74, 0.21, 0.27)
  w.ledge(ivory, center, belt + 0.81, w.len, 0.136, 0.47, 0.27)
  const rise = (top - belt - 0.26) / 7
  for (let row = 0; row < 7; row++)
    for (const d of [-1, 1]) {
      const y = belt + 0.94 + rise * row
      for (const u of [center + d * 0.79, center + d * 2.44, center + d * 6.61, center + d * 11.32]) {
        light(w, u, y, 1.18, 2.12, stone, 2)
        if (row > 0) w.ledge(dark, u, y + 0.25, 1.23, 0.44, 0.11, 0.19)
      }
    }
  for (const d of [-1, 1]) {
    const mid = center + d * 9.08
    const faces = bay(
      w,
      [
        [mid - 1.77, -0.02],
        [mid - 0.94, 0.65],
        [mid + 0.94, 0.65],
        [mid + 1.77, -0.02],
      ],
      belt + 0.07,
      top,
      paint,
      parts,
    )
    for (const f of faces)
      for (let j = 0; j < 7; j++) {
        light(f, f.len / 2, belt + 0.94 + j * rise, f.len - 0.23, 2.09, stone, f.len > 1.6 ? 2 : 1)
        f.ledge(dark, f.len / 2, belt + 1.07 + j * rise, f.len, 0.06, 0.22, 0.12)
      }
  }
  molding(w, top, ivory)
  recordProfile(lot, parts)
}

export function californiaFront(w: Wall, lot: Building, edge: number, world: Walker) {
  const top = californiaRoof(lot)
  if (lot.id === '0137942' && edge === 1 && top !== undefined) townhouse(w, world, lot, top)
  else if (edge === 8 && lot.id === '0006767' && lot.p.length === 10 && w.x === -156.76)
    residence(w, lot, world, lot.top)
  else return false
  return true
}

// The taller returns are concentrated at the service core over the narrow link.
export function apartmentRoof(w: Wall, lot: Building, world: Walker, top: number) {
  // The reference image contained two flat lamp silhouettes. Place the real
  // pair by the curb, keeping the path behind them clear.
  for (const side of [-1, 1]) {
    const u = w.len / 2 + side * 5.1
    const [x, z] = point(w, u, 3.44)
    const y = w.b.at(x, z) + 0.08
    w.b.post(dark, x, y, z, 0.39, 0.42)
    w.b.post(dark, x, y + 0.39, z, 2.27, 0.13)
    w.b.post(dark, x, y + 0.39, z, 0.35, 0.22)
    w.b.post(dark, x, y + 2.61, z, 0.11, 0.36)
    w.b.post(stone, x, y + 2.72, z, 0.58, 0.37)
    w.b.post(dark, x, y + 3.3, z, 0.12, 0.56)
    w.b.post(dark, x, y + 3.42, z, 0.09, 0.31)
    w.b.post(dark, x, y + 3.51, z, 0.12, 0.105)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        w.b.rod(dark, [x + a * 0.12, y + 2.72, z + b * 0.12], [x + a * 0.19, y + 3.32, z + b * 0.19], 0.04)
    world.box(x, y + 1.36, z, 0.32, 2.72, 0.32)
  }
  const core = volume(w, 9.3, -13.48, 5.1, 7.72, top, 116.44)
  w.ledge(0xada697, 9.3, (top + core.top) / 2, 5.1, core.top - top, 7.72, -13.48)
  w.ledge(stone, 9.3, core.top - 0.12, 5.31, 0.24, 7.9, -13.48)
  world.wall(core.p, top, core.top)
  recordProfile(lot, [{ p: lot.p, base: lot.base, top }, core])
}
