// University Club, Powell and California. The survey ring follows the
// projecting cornice. The 2023 wall returns lie well behind its edge.
import { type Batch, type Building, type Point, Wall, roof } from './geometry'
import { arch, panel, point, railing, shell, volume, type Part } from './houseDetails'
import { light } from './clayEast'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const brick = 0x994f41,
  terracotta = 0xad6550,
  stone = 0xd6b58a,
  gold = 0xc29b68,
  bronze = 0x48312b,
  navy = 0x191e39

// Keep the courses level across the soffit and the recessed doorway.
function masonry(b: Batch, parts: Part[], p: Point[], base: number, top: number) {
  parts.push({ p, base, top })
  roof(b, p, top, 0x90867a)
  const repeat = 1.78
  for (const [i, a] of p.entries()) {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    const u = (w.dx * w.x + w.dz * w.z) / repeat
    w.face('brick', 0xf5dbd7, 0, base, w.len, top - base, 0, [u, base / repeat, u + w.len / repeat, top / repeat])
  }
}

function elevation(w: Wall, powell: boolean) {
  const span = w.len
  const mid = span / 2
  const row = powell
    ? [1.95, 4.67, 8.54, 11.67, 14.8, 17.93, 21.06, 24.19, 27.32, 31.19, 33.91]
    : [2.79, 6.71, 10.62, 14.54]
  for (const [index, x] of row.entries()) {
    for (const y of [78.73, 83.39]) {
      const blind = !powell && index < 2 && y > 83
      arch(w, x, y, 0.92, 2.41, 0.95, 0.064, terracotta, blind ? 0x925347 : 0x343238)
      if (blind) w.face('flat', 0xd38d72, x - 0.84, y, 1.68, 2.37, 0.084)
      else {
        light(panel(w, x - 0.84, x + 0.84, 0.051), 0.84, y + 0.02, 1.68, 2.32, 1, bronze, 0)
        w.ledge(bronze, x, y + 2.35, 1.79, 0.09, 0.08, 0.107)
      }
      w.ledge(terracotta, x, y - 0.054, 2.03, 0.127, 0.24, 0.073)
    }
    for (const y of [72.99, 75.63]) {
      if (powell && (index === 5 || (y > 75 && index < 8))) continue
      light(w, x, y, 1.01, 1.53, 1, bronze, 0.54)
    }
  }
  for (const u of [0.54, span - 0.54]) w.ledge(terracotta, u, 80.53, 0.21, 16.48, 0.17, 0.04)
  for (const [y, h, d] of [
    [77.51, 0.19, 0.32],
    [77.73, 0.23, 0.16],
    [78.56, 0.19, 0.44],
    [88.35, 0.22, 0.41],
  ])
    w.ledge(stone, mid, y, span + d, h, d, d * 0.4)
  for (const x of row) w.ledge(terracotta, x, 87.32, 0.24, 0.24, 0.09, 0.03)
}

function hedge(w: Wall, world: Walker, left: number, right: number, out: number, depth: number) {
  const count = Math.ceil((right - left) / 0.78)
  const width = (right - left) / count
  for (let i = 0; i < count; i++) {
    const x = left + width * (i + 0.5)
    const y = w.b.at(...point(w, x, out))
    w.ledge(i % 3 ? 0x486137 : 0x52693d, x, y + 0.37, width + 0.018, 1.04, depth, out)
    // The clipped hedge has an uneven leafy edge, clear of the walk.
    w.b.solid('crown', i % 3 ? 0x506537 : 0x5c713c, ...w.pt(x, y + 0.82, out), width * 1.19, 0.39, depth * 1.05, w.yaw)
    world.box(...w.pt(x, y + 0.37, out), width, 1.04, depth, w.yaw)
  }
}

function pennant(w: Wall, x: number, y: number, height: number, color: number) {
  const b = w.b
  const tip = w.pt(x, y + height, 1.44)
  b.rod(bronze, w.pt(x, y, 0.05), tip, 0.059)
  b.solid('ball', gold, ...tip, 0.103, 0.103, 0.103)
  const flag = (t: number, h: number) =>
    w.pt(x - 0.81 * t, y + height - 0.13 - t * 0.53 - h, 1.41 - h * 0.37 + 0.28 * Math.sin(t * 5))
  for (let j = 0; j < 5; j++) {
    const a = j / 5,
      c = (j + 1) / 5
    w.b.quad('flat', color, flag(c, 1.05), flag(a, 1.05), flag(a, 0), flag(c, 0))
  }
}

function portal(w: Wall, u: number) {
  const b = w.b
  const back = panel(w, u - 1.24, u + 1.24, -1.12)
  const y = b.at(...point(back, 1.24, 0))
  back.face('flat', bronze, 0, y - 0.21, back.len, 3.54, 0.02)
  for (const x of [0.66, 1.82]) {
    light(back, x, y + 0.45, 1.13, 2.19, 1, bronze, 0.7)
    back.ledge(gold, x < 1 ? 1.12 : 1.36, y + 1.15, 0.04, 0.49, 0.08, 0.14)
  }
  arch(w, u, 75.23, 1.23, 0.08, 1.2, 0.09, stone, 0x352a29)
  for (const dx of [-0.46, 0.46]) w.ledge(bronze, u + dx, 75.8, 0.085, 1.07, 0.14, 0.12)
  w.ledge(bronze, u, 75.21, 2.51, 0.14, 1.23, -0.51)
  for (const side of [-1, 1]) {
    const x = u + side * 1.46
    w.ledge(stone, x, 74.03, 0.44, 4.64, 0.27, 0.12)
    w.ledge(stone, x, 72.34, 0.57, 0.84, 0.48, 0.21)
    w.ledge(gold, x, 76.65, 0.54, 0.73, 0.33, 0.14)
    const lamp = u + side * 2.68
    w.ledge(bronze, lamp, 75.03, 0.19, 0.53, 0.32, 0.19)
    w.ledge(0xffc886, lamp, 75.05, 0.16, 0.34, 0.11, 0.35)
  }
  // Broad dark valance, round badge and the two taller flagstaffs.
  w.ledge(navy, u, 77.51, 7.61, 0.18, 1.91, 0.91)
  w.ledge(navy, u, 77, 7.61, 1.04, 0.1, 1.8)
  for (const s of [-1, 1]) w.ledge(navy, u + s * 3.77, 77.03, 0.09, 1.03, 1.81, 0.9)
  for (let i = 0; i < 14; i++) {
    const t = (i * Math.PI) / 7
    b.solid('ball', stone, ...w.pt(u + 0.24 * Math.cos(t), 77 + 0.24 * Math.sin(t), 1.867), 0.081, 0.081, 0.081)
  }
  const colors = [navy, 0x803045, 0xbd922f, 0x387059, 0x9f4138]
  for (let i = -7; i <= 7; i++) {
    if (Math.abs(i) < 2) continue
    pennant(w, u + i * 2.29, 78.57, 1.91, colors[(i + 7) % colors.length])
  }
  for (const side of [-1, 1]) {
    pennant(w, u + side * 1.18, 78.66, 3.87, side < 0 ? 0x9b3945 : navy)
    b.solid('ball', gold, ...w.pt(u + side * 1.05, 82.14, 0.16), 0.52, 0.73, 0.22)
  }
  b.solid('ball', gold, ...w.pt(u, 82.54, 0.17), 0.87, 1.08, 0.26)
}

export function universityClub(b: Batch, physics: Walker, item: Building): boolean {
  const p = item.p
  if (item.id !== '0004352' || p.length !== 4 || p[0][0] !== 8.46 || p[2][1] !== -13.05) return false
  const parts: Part[] = []
  const ring: Point[] = [
    [9.85, -49.33],
    [9.85, -13.91],
    [26.76, -13.91],
    [26.76, -49.33],
  ]
  const powell = new Wall(b, ...ring[0], ...ring[1])
  const california = new Wall(b, ...ring[1], ...ring[2])
  const u = 17.93,
    l = u - 1.24,
    r = u + 1.24
  masonry(
    b,
    parts,
    [
      ring[0],
      point(powell, l, 0),
      point(powell, l, -1.12),
      point(powell, r, -1.12),
      point(powell, r, 0),
      ...ring.slice(1),
    ],
    66,
    75.23,
  )
  masonry(b, parts, ring, 75.23, 89.28)
  elevation(powell, true)
  elevation(california, false)
  portal(powell, u)
  for (const [a, c] of [
    [0.24, l - 0.63],
    [r + 0.63, powell.len - 0.24],
  ])
    hedge(powell, physics, a, c, 0.18, 0.34)
  hedge(california, physics, 0.33, california.len - 0.37, 0.79, 0.78)
  for (const y of [72.4, 75.05]) {
    light(california, 8.65, y, 0.78, 2.09, 1, bronze, 0.63)
    california.ledge(bronze, 8.65, y - 0.08, 1.99, 0.12, 1.01, 0.48)
    railing(california, 8.65, y, 1.91, 0.93, bronze)
  }
  for (const [i, a] of p.entries()) {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    const edge = volume(w, w.len / 2, -1.28, w.len, 2.56, 88.91, 90.28)
    shell(b, parts, edge.p, edge.base, edge.top, stone)
    w.ledge(stone, w.len / 2, 88.88, w.len + 0.13, 0.16, 2.62, -1.22)
    for (let x = 0.32; x < w.len; x += 0.58) w.ledge(gold, x, 88.73, 0.19, 0.25, 1.47, -0.68)
    for (const y of [89.19, 90.19]) w.ledge(stone, w.len / 2, y, w.len + 0.24, 0.18, 0.42)
  }
  for (const [x, z, width, depth, top] of [
    [18.2, -29.4, 2.78, 5.31, 91.39],
    [18.53, -46.85, 3.17, 4.04, 91.23],
    [22.58, -39.96, 2.86, 3.39, 91.76],
    [23.76, -23.71, 1.18, 4.41, 92.19],
    [11.08, -36.04, 1.37, 2.18, 92.43],
    [21.11, -16.44, 0.82, 1.18, 92.53],
    [22.35, -16.44, 0.82, 1.18, 92.53],
    [23.59, -16.44, 0.82, 1.18, 92.53],
  ]) {
    const room = volume(california, x - california.x, z - california.z, width, depth, 89.28, top)
    shell(b, parts, room.p, room.base, room.top, brick, stone)
  }
  for (const part of parts) physics.wall(part.p, part.base, part.top)
  recordProfile(item, parts)
  return true
}
