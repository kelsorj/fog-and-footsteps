import { type Building, Wall } from './geometry'
import { recordProfile } from './surveyLevels'
import { arch, point, ivory, volume } from './houseDetails'
import { light, molding } from './hillDetails'
import { sign } from './materials'
import type { Walker } from './physics'

const brass = 0xb49757,
  stone = 0xe6d5b9,
  dark = 0x222122,
  green = 0x15483d
export function huntington(w: Wall, lot: Building, edge: number, world: Walker) {
  if (lot.id !== '0001838' || lot.p.length !== 13 || lot.p[0][0] !== -245.17 || lot.p[5][0] !== -283.39) return false
  if (edge === 3 || edge === 5) {
    taylor(w, lot, edge === 3)
    return true
  }
  if (edge !== 0) return false
  // 2023 roof returns show two taller service volumes over the west wing.
  const parts = [{ p: lot.p, base: lot.base, top: lot.top }]
  for (const [at, depth, width, length, high] of [
    [24.1, 16.8, 10.6, 15.4, 135.65],
    [26.25, 14.37, 5.72, 6.42, 139.21],
  ]) {
    const low = parts.at(-1)!.top
    const core = volume(w, at, -depth, width, length, low, high)
    w.ledge(0x99877c, at, (high + low) / 2, width, high - low, length, -depth)
    w.ledge(stone, at, high - 0.12, width + 0.18, 0.24, length + 0.18, -depth)
    world.wall(core.p, low, high)
    parts.push(core)
  }
  recordProfile(lot, parts)
  const u = 19.48
  const y = w.b.at(...point(w, u, 1.2)) + 0.72
  w.face('brick', 0xe8bbb1, 0, 74, w.len, lot.top - 74, 0, [0, 0, w.len / 2.3, (lot.top - 74) / 2.3])
  for (let row = 0; row < 10; row++) {
    for (let i = 0; i < 10; i++) light(w, 1.65 + i * 3.1, y + 6.73 + row * 3.49, 1.49, 2.02, stone, 2)
  }
  molding(w, y + 5.99, stone, true)
  for (const h of [lot.top - 0.31, lot.top - 3.91]) molding(w, h, stone)
  const ring = (a: number, r: number) => w.pt(u + r * Math.cos(a), y + 3.04 + r * Math.sin(a), 0.18)
  for (let k = 0; k < 24; k++) {
    const a = (Math.PI * k) / 24, b = (Math.PI * (k + 1)) / 24
    w.b.quad('flat', k % 2 ? stone : ivory, ring(a, 2.43), ring(a, 2.77), ring(b, 2.77), ring(b, 2.43))
  }
  for (let j = 0; j < 72; j++) w.ledge(ivory, ((j + 0.5) * w.len) / 72, y + 6.49, 0.15, 0.82, 0.31, 0.31)
  w.ledge(stone, w.len / 2, y + 6.94, w.len, 0.16, 0.62, 0.27)
  const portal = 3.58
  const floor = w.b.at(...point(w, portal, 1)) + 0.12
  w.face('flat', stone, portal - 1.36, floor - 0.4, 2.72, 4.49, 0.036)
  light(w, portal, floor + 0.05, 1.86, 3.61, ivory, 2, 0.19)
  w.ledge(ivory, portal, floor + 1.62, 0.089, 3.13, 0.17, 0.37)
  for (const d of [-1, 1]) {
    const len = d < 0 ? u - 2.77 : w.len - u - 2.77
    const c = u + d * (2.77 + len / 2)
    const extent = d < 0 ? len - 5.32 : len
    w.ledge(0x7e4639, c + (d < 0 ? 2.66 : 0), y - 1, extent, 1.58, 0.68, 0.34)
    for (let k = 0; k < Math.floor(extent / 0.65); k++) {
      const at = u + d * (3.13 + k * 0.65)
      w.b.solid('crown', k % 2 ? 0x3c4d29 : 0x435830, ...w.pt(at, y - 0.13, 0.38), 0.93, 0.61, 0.6)
    }
    for (let i = 0; i < len / 3.45 - 0.5; i++) {
      const at = u + d * (4.93 + 3.45 * i)
      if (Math.abs(at - portal) < 1.6) continue
      for (const h of [0.28, 3.53]) light(w, at, y + h, 1.34, 1.67, stone, 1, 0.078)
      for (let j = -3; j <= 3; j++) w.ledge(dark, at + j * 0.189, y + 1.08, 0.026, 1.7, 0.037, 0.33)
      for (const h of [0.28, 1.18, 1.95]) w.ledge(dark, at, y + h, 1.43, 0.045, 0.06, 0.33)
    }
    const at = u + d * 2.85
    w.b.post(stone, ...w.pt(at, y - 0.7, 0.67), 0.77, 0.72)
    w.b.post(0xc0ac80, ...w.pt(at, y - 0.04, 0.67), 0.17, 0.91)
    w.b.post(0x513724, ...w.pt(at, y, 0.67), 0.65, 0.11)
    w.b.solid('crown', 0x324e26, ...w.pt(at, y + 0.72, 0.67), 1.03, 1.2, 0.95)
    w.b.solid('crown', 0x466330, ...w.pt(at, y + 1.56, 0.67), 0.76, 0.93, 0.77)
    world.box(...w.pt(at, y + 0.01, 0.67), 0.72, 1.48, 0.72, w.yaw)
    w.ledge(stone, u + d * 1.99, y + 1.47, 0.51, 3.1, 0.44, 0.22)
    w.b.post(ivory, ...w.pt(u + d * 1.99, y - 0.12, 0.45), 3.34, 0.35)
    for (let i = 1; i <= 4; i++) w.ledge(stone, u + d * 2.37, y + 0.64 * i, 0.66, 0.34, 0.19, 0.32)
  }
  arch(w, u, y, 2.45, 3.04, 2.42, 0.16, stone, dark)
  for (let i = 0; i < 4; i++) {
    const top = y - 0.15 * i,
      d = 0.125 + i * 0.25
    w.ledge(0x89827c, u, top - 0.48, 4.5, 0.96, 0.25, d)
    w.ledge(ivory, u, top - 0.025, 4.5, 0.05, 0.07, d + 0.108)
    world.box(...w.pt(u, top - 0.48, d), 4.5, 0.96, 0.25, w.yaw)
  }
  for (const d of [-1, 1]) {
    light(w, u + d * 0.69, y + 0.08, 1.28, 2.63, brass, 1, 0.22)
    w.ledge(brass, u + d * 0.13, y + 1.26, 0.07, 0.76, 0.1, 0.45)
    w.ledge(stone, u + d * 2.49, y + 1.56, 0.42, 3.34, 0.54, 0.18)
    w.ledge(stone, u + d * 2.49, y + 3.18, 0.64, 0.24, 0.76, 0.19)
    w.b.post(brass, ...w.pt(u + d * 2.02, y - 1, 1.94), 4.19, 0.092)
    world.box(...w.pt(u + d * 2.02, y + 1.11, 1.94), 0.11, 4.2, 0.11)
  }
  w.ledge(green, u, y + 3.45, 4.27, 0.59, 2.12, 1.06)
  w.ledge(green, u, y + 3.55, 4.33, 0.48, 2.19, 1.09)
  for (const h of [3.31, 3.78]) w.ledge(brass, u, y + h, 4.38, 0.046, 2.21, 1.09)
  // The reopening replaced the dark red valance and ivy with a green hood,
  // a gold monogram, exposed masonry and formal clipped plants.
  w.face(
    'label',
    0xffffff,
    u - 0.72,
    y + 3.33,
    1.44,
    0.43,
    2.21,
    sign('H', '#15483d', '#e5c579', 'italic bold 111px Georgia'),
  )
  w.face(
    'label',
    0xffffff,
    u + 2.83,
    y + 1.24,
    1.68,
    0.4,
    0.26,
    sign('THE HUNTINGTON HOTEL', '#302f28', '#f6dfad', 'bold 69px Georgia'),
  )
  w.face(
    'label',
    0xffffff,
    u - 3.56,
    y + 1.38,
    0.91,
    0.32,
    0.26,
    sign('1075', '#302f28', '#f6dfad', 'bold 98px Georgia'),
  )
  return true
}

// Taylor falls sharply beyond the brick corner. The ground floor changes
// to a service entrance and barred lights here, then a plain stucco wall.
function taylor(w: Wall, lot: Building, corner: boolean) {
  const belt = 89.79
  const base = lot.base - 4
  w.face('flat', 0xe9ddc8, 0, base, w.len, (corner ? belt : lot.top) - base)
  if (corner) {
    w.face('brick', 0xe8bbb1, 0, belt, w.len, lot.top - belt, 0, [0, 0, w.len / 2.3, (lot.top - belt) / 2.3])
    molding(w, belt, stone)
    light(w, 6.24, 86.85, 1.25, 2.18, ivory)
    for (let j = -4; j <= 4; j++) w.ledge(dark, 6.24 + j * 0.137, 87.94, 0.035, 2.21, 0.036, 0.23)
    for (const h of [87.4, 88.79]) w.ledge(dark, 6.24, h, 1.34, 0.04, 0.06, 0.23)
    w.ledge(0x838782, 5.22, 88, 0.45, 1.18, 0.15, 0.11)
    for (const h of [87.64, 88, 88.36]) w.ledge(dark, 5.22, h, 0.22, 0.21, 0.25, 0.24)
    for (let j = 0; j < 11; j++)
      for (const x of [1.3, 3.68, 6.11]) light(w, x, belt + 0.57 + j * 3.58, 1.23, 1.96, stone)
    for (const h of [belt + 0.48, belt + 4.08, belt + 7.66]) {
      w.ledge(0x9a7560, 6.22, h, 2.42, 0.14, 1.02, 0.46)
      for (let j = 0; j <= 10; j++) w.ledge(0x765848, 5.05 + j * 0.234, h + 0.56, 0.036, 1.06, 0.04, 0.94)
      w.ledge(0x765848, 6.22, h + 1.07, 2.43, 0.058, 0.068, 0.94)
    }
  } else {
    const entrance = w.b.at(...point(w, 1.45, 0.43)) + 0.1
    w.ledge(dark, 1.45, entrance + 1.39, 2.38, 3.46, 0.05, 0.05)
    light(w, 1.45, entrance + 0.04, 1.76, 2.7, stone, 2, 0.057)
    for (let j = 0; j < 9; j++) {
      const at = 4.23 + j * 3.08
      const ground = w.b.at(...point(w, at, 0.22))
      for (let level = 0; level < 13; level++) {
        const bottom = lot.top - 2.7 - level * 3.62
        if (bottom > ground + 1.28) light(w, at, bottom, 1.26, 1.71, ivory)
      }
      if (j % 3 === 0) w.ledge(dark, at, ground + 0.64, 0.51, 0.19, 0.09, 0.055)
    }
  }
}
