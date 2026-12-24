// Pacific north side between Franklin and Van Ness. Roof levels from 2023 USGS.
// Follow the city side walls and keep the upper projections above walking height.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import {
  arch,
  bay,
  palm,
  ridge,
  shrub,
  volume,
  windowPane,
  railing,
  ivory,
  iron,
  panel,
  point,
  shell,
  type Part,
} from './houseDetails'
import { sign } from './surveyDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type House = {
  w: Wall
  ring: Point[]
  parts: Part[]
  near: boolean
  base: number
  top: number
  access?: Access
  owned: MeshLambertMaterial[]
}
type Plan = [
  vertices: number,
  firstX: number,

  west: number,
  east: number,
  x1: number,
  x2: number,
  z: number,
  roof: number,
  build: (s: House) => void,
]
const plans: Record<string, Plan> = {
  '0010666': [23, -1293.55, 12, 20, -1310.2, -1298.65, -512.95, 69.37, franklin],
  '0004982': [27, -1294.55, 0, 6, -1292.63, -1275.31, -510.74, 74.05, lobby],
  '0009614': [21, -1260.24, 13, 15, -1274.18, -1260.71, -509.04, 76.87, brick],
  '0019783': [20, -1260.3, 4, 5, -1260.22, -1252.91, -509.54, 69.85, passage],
  '0013581': [21, -1241.14, 16, 20, -1250.37, -1241.22, -509.01, 68.33, terrace],
  '0121738': [11, -1238.8, 3, 7, -1240.35, -1233.15, -516.1, 65.34, gable],
  '0007913': [31, -1224.78, 12, 20, -1231.85, -1217.64, -509.09, 67.12, grille],
  '0003548': [8, -1192.96, 4, 7, -1215.49, -1193.1, -509.32, 69.37, vanNess],
}
export function pacificNext10Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext10(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext10Site(lot.id)) return
  const [size, x, first, last, x1, x2, z, top, build] = plans[lot.id],
    p = lot.p
  if (p.length !== size || p[0][0] !== x) return
  // The Franklin footprint includes the street and extends over the low east wing.
  const rear: Point[] =
    build === franklin
      ? [
          [x2, -525.87],
          [x1, -525.87],
        ]
      : build === vanNess
        ? [[x2, -549.91], ...p.slice(1, 4)]
        : [...p.slice(last + 1), ...p.slice(0, first)]
  const ring: Point[] = [[x1, z], [x2, z], ...rear],
    parts: Part[] = []
  build({ w: new Wall(b, x1, z, x2, z), ring, parts, base: lot.base - 3, top, near, access, owned })
  return recordProfile(lot, parts)
}
const white = 0xf2eee5,
  dark = 0x272529,
  glass = 0x4d5055
const grade = (w: Wall, x = w.len / 2) => w.b.at(...point(w, x, 0.2))
function band(w: Wall, y: number, c: number, h = 0.125, d = 0.19) {
  w.ledge(c, w.len / 2, y, w.len, h, d, d / 2 - 0.01)
}
// Recesses change the actual wall. Keep their returns in the same collider
// as the ground floor and close each opening at the lintel.
type Cut = [start: number, end: number, depth: number]
function cuts(w: Wall, height: number, wall: number, openings: Cut[]) {
  const path: Point[] = []
  const walls = openings.map(([a, b, d]) => {
    path.push(point(w, a, 0), point(w, a, -d), point(w, b, -d), point(w, b, 0))
    w.ledge(wall, (a + b) / 2, height, b - a, 0.055, d, -d / 2)
    return panel(w, a, b, -d)
  })
  return { path, walls }
}
function lower(s: House, y: number, c: number, openings: Cut[]) {
  const { path, walls } = cuts(s.w, y, c, openings)
  shell(s.w.b, s.parts, [s.ring[0], ...path, ...s.ring.slice(1)], s.base, y, c)
  return walls
}
function upper(s: House, y: number, c: number, ring = s.ring, top = s.top) {
  shell(s.w.b, s.parts, ring, y, top, c)
}
function grid(w: Wall, x: number, y: number, width: number, h: number, trim: number, c: number, cols = 1, rows = 1) {
  const u = x - width / 2
  w.face('flat', trim, u, y, width, h, 0.032)
  w.face('flat', c, u + 0.065, y + 0.065, width - 0.13, h - 0.13, 0.056)
  for (let i = 1; i < cols; i++) w.face('flat', trim, u + (i * width) / cols - 0.023, y, 0.046, h, 0.068)
  for (let j = 1; j < rows; j++) w.face('flat', trim, u, y + (j * h) / rows - 0.022, width, 0.044, 0.076)
}
function entry(w: Wall, trim: number, c: number, leaves = 1, y = grade(w), h = 2.43) {
  const x = w.len / 2
  grid(w, x, y - 0.24, w.len, h + 0.24, trim, c, leaves)
  w.ledge(trim, x, y + 0.18, w.len, 0.28, 0.048, 0.084)
  w.ledge(0x948982, leaves === 2 ? x - 0.09 : w.len - 0.16, y + 1.08, 0.04, 0.39, 0.055, 0.124)
}
function canopy(w: Wall, y: number, c: number, d: number, h: number) {
  const at = (u: number, i: number) =>
    w.pt(u, y + 0.18 + h * Math.sin((i * Math.PI) / 12), d * Math.cos((i * Math.PI) / 12))
  for (let i = 0; i < 6; i++) {
    const a = at(0, i),
      b = at(w.len, i),
      p = at(w.len, i + 1),
      q = at(0, i + 1)
    w.b.quad('flat', c, a, b, p, q)
    w.b.triangle('flat', c, w.pt(0, y + 0.18, 0), a, q)
    w.b.triangle('flat', c, w.pt(w.len, y + 0.18, 0), p, b)
  }
  band(w, y + 0.085, c, 0.19, d + 0.01)
}

// All step runs use sloped collision surfaces. The wall behind the top
// step is the same recess seen in the model and in the walk tests.
function steps(s: House, f: Wall, run: number, rise: number, c = 0xada194) {
  const foot = f.b.at(...point(f, f.len / 2, run))
  const y = foot + rise
  portalSteps(f, y, run, s.near, s.access, [], c, foot - 0.04)
  entry(f, iron, 0x392a21, 2, y, 2.65)
  return y
}
function block(
  s: House,
  f: Wall,
  u: number,
  d: number,
  width: number,
  depth: number,
  y: number,
  top: number,
  c: number,
) {
  const v = volume(f, u, d, width, depth, y, top)
  shell(f.b, s.parts, v.p, y, top, c, c)
}
function railGate(f: Wall, y: number, h: number, c = iron) {
  grid(f, f.len / 2, y - 0.22, f.len, h + 0.22, c, 0x333539, 2)
  for (let u = 0.1; u < f.len; u += 0.13) f.face('flat', c, u, y, 0.027, h, 0.081)
  for (const t of [0.12, h * 0.55, h - 0.12]) f.ledge(c, f.len / 2, y + t, f.len, 0.054, 0.05, 0.1)
}
function escape(f: Wall, u: number, y: number, h: number, n: number, c: number, depth = 1.35, width = 2.84) {
  for (let i = 0; i < n; i++) {
    const floor = y + i * h
    f.ledge(c, u, floor, width, 0.09, depth, depth / 2)
    railing(f, u, floor, width, depth, c)
    if (i === n - 1) continue
    const offset = Math.min(0.93, width * 0.36)
    for (const d of [depth - 0.39, depth]) f.b.rod(c, f.pt(u - offset, floor, d), f.pt(u + offset, floor + h, d), 0.05)
    for (let j = 0; j < 14; j++)
      f.ledge(c, u + offset * (j / 7 - 1), floor + (j * h) / 14, 0.15, 0.039, 0.42, depth - 0.195)
  }
}
function projection(
  s: House,
  w: Wall,
  u: number,
  width: number,
  d: number,
  bottom: number,
  top: number,
  c: number,
  trim: number,
  rows: number[],
  height: number,
  ornate = false,
) {
  const h = width / 2,
    edge = width * 0.22
  const faces = bay(
    w,
    [
      [u - h, -0.04],
      [u - edge, d],
      [u + edge, d],
      [u + h, -0.04],
    ],
    bottom,
    top,
    c,
    s.parts,
  )
  for (const f of faces) {
    band(f, bottom + 0.09, trim, 0.17, 0.19)
    band(f, top - 0.06, trim, 0.21, 0.32)
    if (!s.near) continue
    for (const y of rows) {
      if (ornate) {
        arch(f, f.len / 2, y, (f.len - 0.18) / 2, height - 0.4, 0.37, 0.04, trim, glass)
        f.ledge(trim, f.len / 2, y + height * 0.55, f.len - 0.08, 0.054, 0.06, 0.085)
        for (const x of [0.05, f.len - 0.05]) f.ledge(trim, x, y + height * 0.5, 0.075, height + 0.37, 0.11, 0.09)
        band(f, y - 0.15, trim, 0.15, 0.3)
      } else windowPane(f, f.len / 2, y, f.len - 0.22, height, 1, 0, trim)
    }
  }
  return faces
}
function garden(s: House, w: Wall, a: number, b: number, d: number, high: number, c: number) {
  const m = (a + b) / 2
  block(s, w, m, d, b - a, 0.22, s.base, high, c)
  w.ledge(c, m, high, b - a, 0.09, 0.29, d)
}
function franklin(s: House) {
  const { w, near, parts } = s,
    paint = 0x73889d,
    trim = 0xf5f1e6,
    base = 0x525968
  const [door] = lower(s, 63.92, paint, [[4.755, 6.785, 0.58]])
  upper(s, 63.92, paint)
  const y = steps(s, door, 2.6, 1.08)
  const side = new Wall(w.b, -1310.2, -525.87, -1310.2, -512.95)
  // The side wall steps back at the rear. The east annex is only one level.
  shell(
    w.b,
    parts,
    [
      [-1308.45, -525.87],
      [-1298.65, -525.87],
      [-1298.65, -530.04],
      [-1301.71, -530.08],
      [-1301.76, -536.32],
      [-1308.45, -536.27],
    ],
    s.base,
    70.81,
    paint,
  )
  const annex = new Wall(w.b, -1298.65, -513.75, -1294.01, -513.75)
  shell(
    w.b,
    parts,
    [
      [-1298.65, -513.75],
      [-1294.01, -513.75],
      [-1293.55, -527.62],
      [-1298.65, -527.62],
    ],
    s.base,
    63.39,
    paint,
  )
  band(annex, 63.37, trim, 0.19, 0.35)
  for (const f of [side, w]) {
    band(f, 69.35, trim, 0.34, 0.77)
    band(f, 68.96, trim, 0.13, 0.39)
    band(f, 64.59, trim, 0.15, 0.2)
    if (near) for (let u = 0.21; u < f.len; u += 0.53) f.ledge(trim, u, 68.89, 0.084, 0.47, 0.37, 0.16)
  }
  for (const u of [2.44, 9.09]) projection(s, w, u, 3.76, 1.05, 60.03, 69.4, paint, trim, [60.54, 65.12], 3.1, true)
  projection(s, side, 3.37, 4.23, 1.1, 59.64, 69.4, paint, trim, [60.54, 65.12], 3.1, true)
  for (const [a, b] of [
    [-0.08, 4.55],
    [6.99, 16.52],
  ]) {
    garden(s, w, a, b, 3.97, 59.93, trim)
    railing(w, (a + b) / 2, 59.94, b - a, 3.97, iron)
  }
  garden(s, side, side.len, side.len + 3.97, 0, 59.93, trim)
  if (!near) return
  for (const u of [1.09, 11.42]) w.ledge(trim, u, 64.39, 0.18, 9.8, 0.22, 0.08)
  for (const u of [4.64, 6.9]) w.ledge(trim, u, 62.35, 0.27, 4.28, 0.38, 0.14)
  for (const level of [60.51, 65.03]) {
    arch(side, 8.21, level, 0.69, 2.59, 0.49, 0.04, trim, glass)
    band(panel(side, 7.34, 9.08, 0), level - 0.08, trim, 0.14, 0.23)
  }
  side.face('flat', base, 0, s.base, side.len, 59.61 - s.base, 0.014)
  arch(door, door.len / 2, y + 2.66, 0.91, 0.15, 0.61, 0.058, trim, 0x2f2927)
  arch(w, 5.78, 65.17, 0.71, 2.26, 0.51, 0.05, trim, glass)
  railing(w, 5.77, 64.83, 2.24, 0.24)
  for (const x of [1.1, 3.76, 7.72, 10.86, 14.54]) shrub(w, x, 3.16, 1.8)
  palm(w, 12.9, 2.51, 2.2, 0.61)
  grid(annex, 2.32, 59.19, 3.75, 2.37, trim, glass, 4)
  for (const d of [-1, 1]) w.b.rod(trim, annex.pt(2.32, 63.38, 0.18), annex.pt(2.32 + d * 2.35, 62.5, 0.18), 0.16)
}
function lobby(s: House) {
  const { w, near } = s,
    cream = 0xdbc8ad,
    gray = 0x9e9d99,
    black = 0x272322
  const [door] = lower(s, 62.1, gray, [[7.71, 10.09, 0.72]])
  upper(s, 62.1, cream)
  const floor = steps(s, door, 1.92, 0.68)
  band(w, 62.08, ivory, 0.17, 0.36)
  band(w, s.top, black, 0.23, 0.46)
  for (const u of [1.32, 6.26, 11.53, 16.01]) {
    const outer = u < 2 || u > 15
    const faces = projection(
      s,
      w,
      u,
      outer ? 2.58 : 3.02,
      outer ? 0.94 : 1.13,
      62.14,
      s.top,
      cream,
      ivory,
      [62.87, 66.55, 70.29],
      2.31,
    )
    if (near && outer)
      for (const y of [65.88, 69.57]) faces[1].ledge(ivory, faces[1].len / 2, y, 0.53, 0.49, 0.11, 0.07)
  }
  // 1770 has a half-round fabric tunnel over the walking line. Only
  // the narrow supports by the curb have a footprint on the sidewalk.
  const mid = 8.9,
    ext = 5.37,
    width = 1.24
  for (const x of [mid - width, mid + width]) {
    w.b.post(0x906c46, ...w.pt(x, grade(w, x) - 0.35, ext), 3.18, 0.07)
    s.parts.push(volume(w, x, ext, 0.075, 0.075, s.base, 61.29))
  }
  for (let j = 0; j < 18; j++) {
    const at = (k: number, d: number) =>
      w.pt(mid + width * Math.cos((k * Math.PI) / 18), 61.21 + 1.06 * Math.sin((k * Math.PI) / 18), d)
    w.b.quad('flat', black, at(j, 0), at(j, ext), at(j + 1, ext), at(j + 1, 0))
    w.b.triangle('flat', black, w.pt(mid, 61.18, ext), at(j, ext), at(j + 1, ext))
  }
  w.ledge(black, mid, 61.14, 2.49, 0.31, 0.08, ext)
  for (const [a, b] of [
    [0, 7.39],
    [10.37, 16.46],
  ])
    garden(s, w, a, b, 1.78, 58.91, ivory)
  const gate = panel(w, w.len, w.len + 1.12, -0.35)
  block(s, gate, gate.len / 2, -0.12, gate.len, 0.24, s.base, 60.3, iron)
  railGate(gate, grade(gate), 2.1, 0xa4a4a0)
  if (!near) return
  sign(w, s.owned, '1770 Pacific', '#eed4a0', mid, 61.03, 1.85, 0.42, ext + 0.051)
  for (const u of [4.25, 13.56]) {
    windowPane(w, u, 59.42, 1.69, 2.18, 2, 0, ivory)
    w.b.solid('crown', 0x435632, ...w.pt(u, 60.75, 1.21), 2.19, 4.58, 1.74)
    for (const d of [-1, 1]) shrub(w, u + d * 1.96, 1.28, 1.23)
  }
  escape(w, mid, 62.63, 3.65, 4, 0x554e45)
  for (let u = 0.25; u < w.len; u += 0.52) w.ledge(0x54483e, u, 73.72, 0.12, 0.42, 0.28, 0.12)
  for (const u of [7.34, 10.46]) w.ledge(0xfde9b6, u, floor + 1.72, 0.14, 0.31, 0.21, 0.14)
}
function brick(s: House) {
  const { w, near } = s,
    c = 0x9c5842,
    stone = 0xc9baa4
  const [garage, door] = lower(s, 61.42, c, [
    [1.11, 4.33, 0.28],
    [6.04, 7.8, 0.69],
  ])
  upper(s, 61.42, c)
  const y = steps(s, door, 1.17, 0.38)
  arch(door, 0.88, y + 2.66, 0.86, 0.04, 0.31, 0.05, iron, dark)
  grid(garage, garage.len / 2, 57.76, garage.len, 2.51, iron, 0x585555, 1, 5)
  for (const u of [2.91, 10.57])
    projection(s, w, u, 3.61, 0.84, 61.94, s.top, c, stone, [62.62, 65.93, 69.26, 72.61], 2.38)
  band(w, 61.72, c, 0.21, 0.29)
  band(w, 76.81, stone, 0.27, 0.46)
  if (!near) return
  for (const u of [9.92, 12.11]) {
    arch(w, u, 59.21, 0.71, 1.72, 0.28, 0.04, iron, glass)
    arch(w, u, 57.12, 0.67, 0.81, 0.27, 0.045, stone, dark)
  }
  for (let level = 57.52; level < 76.55; level += 0.144) {
    for (const [a, b] of [
      [0, 1.07],
      [4.36, 6.01],
      [7.83, w.len],
    ])
      w.face('flat', 0x754537, a, level, b - a, 0.012, 0.013)
  }
  for (const y of [62.62, 65.93, 69.26, 72.61]) windowPane(w, 6.86, y, 1.56, 2.32, 2, 0, stone)
}
function passage(s: House) {
  const { w, near } = s,
    c = 0xd4aa89,
    trim = 0xf7eddd
  upper(s, s.base, c)
  band(w, 69.83, trim, 0.26, 0.45)
  band(w, 65.61, 0xae805e, 0.11, 0.13)
  // The locked grille closes the mouth of a passage, not a fourth wall
  // through the narrow space between the two residences.
  const f = panel(w, w.len, w.len + 2.54, 0.18)
  block(s, f, 1.27, -0.17, 2.54, 0.34, s.base, 61.44, c)
  arch(f, 1.27, 56.93, 0.85, 2.5, 0.83, 0.061, trim, 0x33312f)
  railGate(panel(f, 0.44, 2.1, 0.085), 57.08, 2.27)
  if (!near) return
  for (let i = 0; i < 9; i++) {
    const at = (j: number) =>
      f.pt(1.27 + 1.006 * Math.cos((j * Math.PI) / 9), 59.41 + 0.994 * Math.sin((j * Math.PI) / 9), 0.12)
    w.b.rod(trim, at(i + 0.06), at(i + 0.94), 0.29, 'matte', 'box')
  }
  for (const u of [0.29, 2.25]) for (let j = 0; j < 6; j++) f.ledge(trim, u, 57.24 + j * 0.397, 0.34, 0.36, 0.25, 0.1)
  railing(f, 1.27, 61.41, 2.48, 0.06, trim)
  for (const y of [58.03, 62.06, 66.18])
    for (const u of [1.93, 5.37]) {
      grid(w, u, y, 2.22, 2.16, trim, glass, 1, 2)
      for (const x of [-0.63, 0.63]) w.ledge(trim, u + x, y + 1.09, 0.086, 2.19, 0.045, 0.1)
      grid(w, u, y + 2.14, 2.22, 0.46, trim, 0x524844, 6)
      w.ledge(trim, u, y, 2.39, 0.13, 0.21, 0.09)
    }
  const side = new Wall(w.b, ...s.ring[1], ...s.ring[2])
  escape(side, 2.14, 61.98, 4.02, 2, 0xab886a, 1.03, 2.52)
}
function terrace(s: House) {
  const { w, near } = s,
    paint = 0xe7dfcf,
    trim = 0x927868
  const [door] = lower(s, 61.09, paint, [[3.58, 5.56, 1.54]])
  upper(s, 61.09, paint)
  steps(s, door, 2.55, 1.61)
  for (const u of [1.99, 7.16]) {
    const faces = projection(s, w, u, 3.77, 0.96, 61.14, 68.33, paint, ivory, [61.95, 65.23], 2.33)
    for (const f of faces) band(f, 68.41, 0xb96041, 0.26, 0.32)
    if (near) windowPane(w, u, 59, 2.43, 1.91, 2, 0, trim)
  }
  const garage = panel(w, 5.76, 8.96, 0.95)
  block(s, w, 7.36, 0.475, 3.2, 0.95, s.base, 58.91, 0xc0aa8c)
  garden(s, w, 0.08, 3.32, 0.89, 57.72, 0xb47059)
  for (const u of [3.42, 5.68]) w.ledge(ivory, u, 59.71, 0.24, 2.92, 0.25, 0.1)
  if (!near) return
  grid(garage, 1.6, 56.5, 2.58, 2.11, 0x816643, 0xbfaf8c, 1, 5)
  railing(garage, 1.6, 58.91, 3.19, 0.04)
  shrub(w, 1.72, 0.73, 2.91)
  for (const d of [-0.64, 0.64]) shrub(w, 1.72 + d, 0.7, 2.7)
  escape(w, 4.57, 61.51, 3.28, 3, 0xb9bdba, 1.36, 2.32)
  for (let i = 0; i < 2; i++) w.ledge(0xe5cc9e, 4.12 + i * 0.9, 60.47, 0.14, 0.18, 0.14, 0.11)
}
function gable(s: House) {
  const { w, parts, near } = s,
    c = 0xa9a58c,
    t = 0xe2e3d2
  // Half metre survey bands at z -520.25 place the ridge at -1236.75.
  const rear: Point[] = [[-1240.35, -525.09], [-1233.15, -525.09], ...s.ring.slice(3)]
  const [door] = lower({ ...s, ring: [s.ring[0], s.ring[1], rear[1], rear[0]] }, 61.6, c, [[5.25, 6.92, 0.25]])
  upper(s, 61.6, c, [s.ring[0], s.ring[1], rear[1], rear[0]])
  shell(w.b, parts, rear, s.base, 65.94, c)
  ridge(w, 0, w.len, 65.34, 68.24, 8.99, 0x665b4c, c, false, 0.17)
  const faces = projection(s, w, 2.65, 3.49, 1.22, 58.4, 65.26, c, t, [58.95, 62.16], 2.14)
  steps(s, door, 4.46, 2.19, 0x798c8b)
  for (const d of [5.22, 6.98]) w.b.rod(t, w.pt(d, 59.39, -0.23), w.pt(d, 57.19, 4.29), 0.06)
  // The fence and gate are at the public end of the enclosed front yard.
  block(s, w, 4.24, 6.8, 8.48, 0.09, s.base, 58.1, 0x514e4b)
  const f = panel(w, 0, 8.48, 6.85)
  railGate(f, 56.25, 1.82, 0x858884)
  if (!near) return
  for (const u of [5.17, 7]) f.ledge(t, u, 57.16, 0.08, 1.98, 0.1, 0.04)
  palm(w, 2.26, 4.08, 10.41, 1.72)
  for (const u of [0.74, 2.16, 3.94]) shrub(w, u, 6.05, 1.47)
  windowPane(w, 6.04, 62.12, 1.13, 2.24, 1, 0, t)
  for (const f of faces) band(f, 61.82, t, 0.18, 0.28)
}
function grille(s: House) {
  const { w, near } = s,
    c = 0xe4debc
  const [gate] = lower(s, 58.63, c, [[3.85, 5.39, 0.17]])
  upper(s, 58.63, c)
  railGate(gate, 55.88, 2.57, 0x7b7774)
  for (const u of [2.22, 7.22, 12.1]) {
    projection(s, w, u, 3.54, 0.86, 59.61, 67.12, c, ivory, [60.4, 63.68], 2.29)
    if (near) windowPane(w, u, 57.31, 2.44, 1.99, 3, 0, ivory)
  }
  band(w, 67.12, ivory, 0.21, 0.44)
  for (const [a, b] of [
    [0, 3.85],
    [5.39, w.len],
  ])
    garden(s, w, a, b, 0.09, 57.29, c)
  if (!near) return
  grid(panel(w, 12.82, 13.68, 0.2), 0.43, 55.51, 0.86, 1.41, 0xb4ae9c, 0xe4e1dc)
  escape(w, 4.64, 59.94, 3.39, 3, 0xa99c83, 1.26, 2.53)
  for (let u = 0.3; u < w.len; u += 0.6) w.ledge(0xbcad89, u, 66.76, 0.135, 0.38, 0.41, 0.12)
}
function vanNess(s: House) {
  const { w, near, ring } = s,
    side = new Wall(w.b, ...ring[1], ...ring[2])
  const gray = 0x78808b,
    orange = 0xc36742,
    red = 0xc42438
  const slots: Cut[] = [
    [1.21, 3.12, 0.46],
    [11.14, 13.22, 0.19],
    [15.6, 17.92, 0.23],
    [21.26, 23.28, 0.72],
    [25.22, 27.61, 0.26],
    [32.8, 35.1, 0.21],
  ]
  const { path, walls } = cuts(side, 58.34, white, slots)
  const service = cuts(w, 58.34, white, [[10.55, 12.7, 0.14]])
  shell(w.b, s.parts, [ring[0], ...service.path, ring[1], ...path, ...ring.slice(2)], s.base, 58.34, white)
  const upperSlots: Cut[] = [
    [11.83, 14.19, 4.87],
    [25.83, 28.21, 4.81],
  ]
  const high = cuts(side, 69.27, white, upperSlots)
  shell(w.b, s.parts, [ring[0], ring[1], ...high.path, ...ring.slice(2)], 58.34, 69.27, white)
  upper(s, 69.27, orange, ring, 69.37)
  for (const f of [w, side]) {
    band(f, 58.48, orange, 0.86, 0.34)
    band(f, 69.8, orange, 0.89, 0.69)
  }
  const levels = [59.27, 62.71, 66.08]
  for (const u of [3.21, 11.63, 19.48]) projection(s, w, u, 2.82, 0.78, 58.97, 69.27, white, gray, levels, 2.47)
  for (const u of [2.76, 8.93, 17.54, 23.32, 31.71, 37.89])
    projection(s, side, u, 2.66, 0.86, 58.97, 69.27, white, gray, levels, 2.47)
  canopy(panel(w, w.len - 4.21, w.len + 0.6, 0), 56.92, red, 1.53, 0.91)
  canopy(panel(side, -0.75, 10.21, 0), 56.92, red, 1.54, 0.91)
  for (const [i, f] of walls.entries()) {
    entry(f, i === 3 ? ivory : iron, i === 0 ? dark : glass, i === 0 ? 1 : 2, grade(f), 3.04)
  }
  entry(service.walls[0], white, white, 2, grade(service.walls[0]), 2.92)
  if (!near) return
  for (const [a, b] of [
    [0, 10.55],
    [12.7, w.len],
  ])
    w.face('flat', gray, a, s.base, b - a, 55.41 - s.base, 0.018)
  grid(w, 11.63, 57.08, 2.34, 0.89, iron, glass, 2)
  grid(w, 20.13, 55.49, 2.7, 1.26, iron, glass, 3)
  for (const y of levels) {
    for (const u of [7.49, 15.52]) windowPane(w, u, y, 1.72, 2.49, 1, 0, gray)
    for (const u of [5.84, 20.43, 34.72]) windowPane(side, u, y, 1.39, 2.49, 1, 0, gray)
    for (const f of high.walls) windowPane(f, f.len / 2, y, 1.21, 2.33, 1, 0, gray)
  }
  side.face('flat', gray, 0, s.base, 1.21, 55.49 - s.base, 0.02)
  grid(side, 6.53, 54.93, 6.24, 2.04, iron, 0x435051, 5, 2)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 2; j++) {
      const x = 3.51 + i * 1.2
      side.face('flat', [0xe6d7b6, 0xa5ad82, 0xd19a68, 0xcaba80][(i + j) % 4], x, 55.01 + j * 0.96, 1.05, 0.74, 0.095)
    }
  for (const [a, b] of [
    [13.22, 15.6],
    [17.92, 21.26],
    [23.28, 25.22],
    [27.61, 31.69],
  ])
    side.face('flat', 0x434945, a, s.base, b - a, 58.04 - s.base, 0.024)
  for (const [a, b, c] of [
    [10.52, 14.52, 0x21588a],
    [15.17, 18.73, 0x295143],
    [24.31, 27.92, 0x295143],
    [28.95, 32.17, white],
  ]) {
    const f = panel(side, a, b, 0)
    canopy(f, grade(f) + 2.79, c, 1.09, 0.64)
  }
  grid(side, 22.27, 56.46, 2.12, 1.5, iron, glass, 1)
}
