// Pacific, north side, between Leavenworth and Jones. The city rings
// trace the projecting rooms. Use the 2023 roof returns and fit the
// lower openings separately to keep the walk clear under those rooms.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bay, ivory, iron, panel, point, shell, type Part } from './houseDetails'
import { bars, cladding, door, light, overhead, pair, escapeFlight } from './clayEast'
import { sign, stoop } from './surveyDetails'
import type { Access } from './portalSteps'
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
  x: number,
  first: number,
  last: number,
  west: number,
  east: number,
  front: number,
  roof: number,
  build: (s: House) => void,
]

const plans: Record<string, Plan> = {
  '0014632': [17, -563.74, 7, 11, -578.17, -563.7, -509.55, 88.91, slate],
  '0100310': [15, -557.01, 8, 14, -563.7, -557.09, -509.72, 89.2, cream],
  '0045942': [4, -549.81, 2, 3, -557.09, -549.9, -509.6, 83.99, warehouse],
  '0075371': [18, -542.76, 9, 15, -549.9, -542.73, -509.65, 87.25, display],
  '0078523': [4, -542.73, 0, 1, -542.73, -535.75, -509.74, 83.92, transom],
  '0109024': [5, -528.5, 2, 4, -535.75, -528.5, -510.91, 84.6, ochre],
  '0116997': [8, -521.79, 2, 3, -528.5, -522.07, -509.67, 86.59, yellow],
  '0109868': [15, -514.7, 10, 14, -522.07, -514.71, -509.69, 89.84, arched],
  '0120763': [16, -507.61, 6, 11, -514.71, -507.73, -509.72, 90.07, peach],
  '0098912': [13, -500.52, 7, 8, -507.73, -500.62, -509.7, 90.52, escape],
  '0106803': [4, -493.64, 2, 3, -500.62, -493.61, -509.77, 92.23, whiteHouse],
  '0098941': [19, -493.55, 1, 6, -493.61, -486.8, -509.9, 88.78, glass],
  '0102411': [15, -479.56, 8, 14, -486.8, -479.55, -509.64, 91.87, medallions],
  '0092163': [18, -479.55, 0, 6, -479.55, -472.49, -509.63, 93.21, rose],
  '0070020': [6, -463.44, 4, 5, -472.49, -463.45, -509.57, 93.31, stucco],
  '0020577': [15, -461.23, 3, 13, -463.45, -453.32, -509.85, 90.29, dental],
}
export function pacificNext4Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext4(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext4Site(lot.id)) return
  const [n, x, first, last, west, east, z, top, build] = plans[lot.id]
  const p = lot.p
  if (p.length !== n || p[0][0] !== x) return
  const ring: Point[] = [[west, z], [east, z], ...p.slice(last + 1), ...p.slice(0, first)]
  const parts: Part[] = []
  build({ w: new Wall(b, west, z, east, z), ring, parts, near, top, base: lot.base - 2, access, owned })
  return recordProfile(lot, parts)
}
const white = 0xeeeae3,
  dark = 0x242426,
  wood = 0x694437
function band(w: Wall, y: number, paint: number, h = 0.13, out = 0.18) {
  w.ledge(paint, w.len / 2, y, w.len + 0.01, h, out + 0.04, out / 2)
}
function level(w: Wall, x: number) {
  return w.b.at(...point(w, x, 0.13))
}
type Opening = [left: number, right: number, depth: number]
function lower(s: House, paint: number, split: number, openings: Opening[] = []) {
  const { w, base, parts, ring } = s
  const p = [ring[0]]
  for (const [l, r, d] of openings) {
    p.push(point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0))
    w.ledge(paint, (l + r) / 2, split, r - l, 0.04, d, -d / 2)
  }
  shell(w.b, parts, [...p, ...ring.slice(1)], base, split, paint)
  return openings.map(([l, r, d]) => panel(w, l, r, -d))
}
function body(s: House, paint: number, split: number, under: number, openings: Opening[] = [], roof = s.top) {
  const backs = lower(s, under, split, openings)
  shell(s.w.b, s.parts, s.ring, split, roof, paint)
  band(s.w, roof, paint, 0.19, 0.29)
  return backs
}
function entrance(w: Wall, paint: number, trim = ivory) {
  door(w, w.len / 2, level(w, w.len / 2) + 0.08, Math.min(1.21, w.len - 0.14), paint, trim)
}
function steps(s: House, w: Wall, y: number, paint: number, run = s.w.z - w.z - 1.1, count = 1) {
  stoop(w, w.len / 2, w.len, y, run, s.near, s.access, paint)
  if (!s.near) return
  for (let i = 0; i < count; i++)
    door(w, (w.len * (i + 0.5)) / count, y, Math.min(1.27, w.len / count - 0.12), wood, ivory)
  for (const x of [0.075, w.len - 0.075]) {
    const low = level(panel(w, 0, w.len, run + 1.1), x)
    w.b.rod(iron, w.pt(x, y + 0.86, 1.05), w.pt(x, low + 0.9, run + 1.1), 0.044)
    w.b.post(iron, ...w.pt(x, low, run + 1.1), 0.9, 0.042)
  }
}
// Close only the spandrels, leaving each recessed approach open below.
function opening(w: Wall, l: number, r: number, spring: number, top: number, paint: number, trim: number) {
  const x = (l + r) / 2
  const at = (j: number) =>
    w.pt(
      x + (r - l) * 0.5 * Math.cos((Math.PI * j) / 16),
      spring + (top - spring - 0.04) * Math.sin((Math.PI * j) / 16),
      0.032,
    )
  for (let j = 0; j < 16; j++) {
    const a = at(j),
      b = at(j + 1)
    w.b.quad('flat', paint, b, a, [a[0], top, a[2]], [b[0], top, b[2]])
    w.b.rod(trim, a, b, 0.12)
  }
}
function grille(w: Wall, x: number, width: number, color = iron) {
  const y = level(w, x)
  w.face('flat', dark, x - width / 2, y - 0.36, width, 2.96, 0.021)
  bars(w, x, y - 0.15, width, 2.69, color)
}
function slate(s: House) {
  const { w, parts, top, near } = s,
    paint = 0x4f5b66
  body(s, paint, 81.78, paint)
  for (const u of [1.65, 12.78]) pair(w, parts, near, u, 3.12, 81.82, top, paint, white)
  if (!near) return
  band(w, 81.76, white, 0.18, 0.36)
  band(w, top, white, 0.23, 0.56)
  w.ledge(0x565657, 7.22, 78.39, w.len, 0.94, 0.13, 0.06)
  for (const x of [1.64, 5.14, 8.75, 12.74]) {
    light(w, x, 79.48, x === 12.74 ? 2.91 : 2.04, 1.83, x === 12.74 ? 3 : 2, white)
    if (x === 5.14 || x === 8.75) for (const y of [82.5, 85.96]) light(w, x, y, 2.06, 2, 2, white)
  }
  escapeFlight(w, 7.67, 4.26, 82.13, 3.46, 1, dark)
  escapeFlight(w, 7.67, 4.26, 85.59, 0, 1, dark)
}
function cream(s: House) {
  const { w, parts, top, near } = s,
    c = 0xe3cfac,
    trim = 0x643b36
  const [a, b] = body(s, c, 81.81, c, [
    [3.88, 4.95, 0.68],
    [5.12, 6.39, 0.64],
  ])
  for (const u of [1.49, 5.06]) pair(w, parts, near, u, 2.74, 81.91, top, c, trim)
  if (!near) return
  for (const u of [0.87, 1.95, 3.03]) light(w, u, 79.39, 1.01, 1.96, 1, trim, 0)
  for (const [i, j] of [
    [3.88, 4.95],
    [5.12, 6.39],
  ])
    opening(w, i, j, 80.99, 81.81, c, c)
  for (const p of [a, b]) grille(p, p.len / 2, p.len - 0.07)
}
function warehouse(s: House) {
  const { w, near, top, owned } = s,
    c = 0xd6d9d6
  const [load] = body(s, c, 83.02, c, [[1.36, 5.47, 2.4]])
  if (!near) return
  load.face('flat', 0x2b2520, 0, 78.28, load.len, 4.74, 0.018)
  for (let j = 0; j < 8; j++) load.ledge(0x846446, 0.99, 79.16 + j * 0.187, 1.83, 0.175, 0.15, 0.09)
  for (let j = 0; j < 6; j++) load.ledge(0xb98a64, 3.12 + j * 0.12, 80.6, 0.107, 3.18, 0.16, 0.12)
  w.ledge(0x716e67, 3.42, 82.89, 4.18, 0.35, 0.09, 0.04)
  w.face('flat', 0xc3c3bc, 5.94, 79.03, 1, 2.56, 0.04)
  w.face('flat', dark, 6.015, 79.06, 0.85, 2.45, 0.07)
  w.ledge(0xb5b7ae, 6.11, 79.96, 0.04, 0.22, 0.063, 0.09)
  sign(w, owned, '1278', '#893e3c', 6.44, 81.58, 2.74, 0.34)
  band(w, 83.18, white, 0.17, 0.41)
  band(w, 83.34, white, 0.11, 0.34)
  w.ledge(c, w.len / 2, 84.06, w.len, 0.93, 0.3, -0.12)
  w.ledge(c, w.len / 2, 84.55, 5.91, 0.27, 0.3, -0.12)
  sign(w, owned, 'Golden City Building Supply', '#295786', 3.59, 83.44, 6.68, 0.65)
}
function display(s: House) {
  const { w, parts, top, near } = s,
    c = 0xe5d7bd
  const [shop, stair] = body(s, c, 82.86, c, [
    [3.6, 5.09, 1.14],
    [5.52, 7.01, 1.88],
  ])
  steps(s, stair, 79.86, 0x948474)
  for (const x of [1.81, 5.33]) pair(w, parts, near, x, 3.47, 82.89, top, c, ivory, 1)
  if (!near) return
  const side = new Wall(w.b, ...point(w, 3.6, 0), ...point(w, 3.6, -1.14))
  for (const p of [panel(w, 0.15, 3.6, 0), side]) {
    light(p, p.len / 2, 79.96, p.len, 2.67, p === side ? 3 : 9, ivory, 0.72)
    for (let i = 1; i <= 3; i++) p.ledge(ivory, p.len / 2, 79.99 + 0.46 * i, p.len, 0.047, 0.055, 0.09)
  }
  grille(shop, 0.74, 1.34)
  light(shop, 0.74, 82.04, 1.39, 0.68, 3, ivory, 0)
  light(stair, 0.74, 82.25, 1.33, 0.44, 1, ivory, 0)
  cladding(panel(w, 5.1, 5.51, 0), 79.32, 82.86, 0xbcae99)
  for (const y of [82.81, 83.07, 87.02, 87.25]) band(w, y, ivory, 0.117, 0.29)
}
function transom(s: House) {
  const { w, near } = s,
    c = 0xf2efe8
  const [back] = body(s, c, 82.02, c, [[1.94, 5.18, 1.26]])
  if (!near) return
  w.ledge(c, w.len / 2, 84.15, w.len, 0.61, 0.19, -0.06)
  cladding(w, 82.04, 84.39, 0xc0bcb1)
  for (const p of [panel(w, 0, 1.93, 0), panel(w, 5.19, w.len, 0)]) {
    cladding(p, 79.49, 82.01, 0xc0bcb1)
    p.ledge(0xe4ded3, p.len / 2, 80.96, p.len - 0.23, 1.82, 0.078, 0.038)
  }
  overhead(back, 1.44, 1.39, 0xd4cdc0, ivory, 1)
  const side = new Wall(w.b, ...point(w, 5.18, -1.26), ...point(w, 5.18, 0))
  entrance(side, 0xd8d1c4)
  light(w, 3.48, 82.18, 6.44, 1.09, 4, white, 0)
  for (const y of [82.19, 82.32, 83.27]) w.ledge(0x939490, 3.48, y, 6.96, 0.037, 0.09, 0.32)
  for (let i = 0; i < 17; i++) w.ledge(0x939490, 0.11 + 0.42 * i, 82.75, 0.025, 1.16, 0.027, 0.33)
}
function ochre(s: House) {
  const { w, near, top } = s,
    c = 0xe1cc9e
  const [entry] = body(s, c, 83.17, c, [[4.66, 6.68, 1.15]])
  steps(s, entry, 80.62, 0x96513a, 1.43)
  if (!near) return
  for (const x of [1.61, 2.28, 2.95]) light(w, x, 81.35, 0.61, 1.52, 1, white, 0.41)
  const base = panel(w, 0, 4.66, 0.03)
  base.ledge(0xaf8560, 2.33, 80.09, 4.66, 2.19, 0.24, 0.09)
  for (let i = 0; i < 9; i++) base.ledge(0xd5b08c, 2.33, 79.67 + i * 0.18, 4.68, 0.046, 0.047, 0.22)
  band(w, top, white, 0.13, 0.32)
}
function yellow(s: House) {
  const { w, parts, top, near } = s,
    c = 0xeac976
  const [store, house] = body(s, c, 82.96, c, [
    [1.84, 3.26, 1.08],
    [5.11, 6.24, 1.14],
  ])
  for (const x of [1.54, 4.75]) {
    const f = bay(
      w,
      [
        [x - 1.32, 0],
        [x - 1.32, 0.58],
        [x + 1.32, 0.58],
        [x + 1.32, 0],
      ],
      83.04,
      top - 0.62,
      c,
      parts,
    )[1]
    if (!near) continue
    for (const u of [0.74, 1.87]) light(f, u, 83.81, 1.01, 1.66, 1, wood, 0)
    for (const i of [-1, 1]) {
      const a = f.pt(1.32 + i * 1.39, top - 0.65, 0.13),
        b = f.pt(1.32, top - 0.06, 0.13)
      f.b.triangle('flat', c, a, b, f.pt(1.32, top - 0.67, 0.13))
      f.b.rod(0xa2553d, a, b, 0.15)
    }
  }
  if (!near) return
  for (const x of [0.95, 4.22]) {
    light(w, x, 80.69, 1.42, 1.23, 1, wood, 0)
    for (let j = 0; j < 14; j++) w.ledge(0xcbc7b5, x, 80.82 + j * 0.074, 1.27, 0.069, 0.021, 0.11)
  }
  band(panel(w, 0.14, 4.97, 0), 82.43, 0x282627, 0.61, 0.15)
  entrance(store, dark, wood)
  entrance(house, wood, wood)
  opening(w, 5.11, 6.24, 82.21, 82.96, c, c)
}
function arched(s: House) {
  const { w, near, parts, top } = s,
    c = 0x908478
  const [stair] = body(s, c, 85.51, c, [[4.15, 6.73, 4.31]])
  steps(s, stair, 82.06, 0x807267, 3.21, 2)
  for (const x of [2.12, 5.54]) pair(w, parts, near, x, 2.92, 85.61, top, c, dark, 1)
  if (!near) return
  for (const p of [panel(w, 0, 4.15, 0.02), panel(w, 6.73, w.len, 0.02)]) {
    p.ledge(0x8a7661, p.len / 2, 80.79, p.len, 2.53, 0.14, 0.025)
    for (let j = 0; j < 9; j++) p.ledge(0x715f50, p.len / 2, 80.16 + j * 0.207, p.len, 0.024, 0.096, 0.08)
    band(p, 82.04, ivory, 0.14, 0.18)
  }
  const f = panel(w, 0, 4.15, 0.12)
  door(f, 0.74, 80.01, 0.84, dark)
  light(f, 2.71, 80.62, 1.94, 1.23, 2, ivory)
  bars(f, 2.71, 80.51, 2.1, 1.48)
  for (const x of [0.91, 2.11, 3.29]) light(w, x, 82.64, x === 2.11 ? 1.39 : 0.76, 1.92, 1, ivory)
  opening(w, 4.15, 6.73, 83.96, 85.51, c, c)
}
function peach(s: House) {
  const { w, near, parts, top } = s,
    c = 0xd7a888,
    brick = 0x9d6346,
    trim = 0x7b4838
  const [entry, garage, side] = body(s, c, 83.45, brick, [
    [0.31, 2.03, 1.83],
    [2.7, 5.08, 0.39],
    [5.69, 6.79, 0.34],
  ])
  steps(s, entry, 80.57, 0x938372)
  for (const x of [1.71, 5.16]) pair(w, parts, near, x, 3.16, 83.47, top, c, trim)
  if (!near) return
  for (const [l, r] of [
    [0, 0.31],
    [2.03, 2.7],
    [5.08, 5.69],
    [6.79, w.len],
  ]) {
    const pier = panel(w, l, r, 0)
    for (let i = 0; i < 28; i++) pier.ledge(0xc99068, pier.len / 2, 80.11 + 0.12 * i, pier.len, 0.015, 0.032, 0.021)
  }
  for (const [l, r] of [
    [0.31, 2.03],
    [2.7, 5.08],
    [5.69, 6.79],
  ])
    opening(w, l, r, 82.24, 83.45, brick, 0xb57451)
  overhead(garage, 1.19, 2.27, wood, 0x53332a, 1)
  garage.face('flat', wood, 0.01, 82.54, 2.36, 0.87, 0.041)
  side.face('flat', wood, 0.018, 80.01, 1.06, 2.59, 0.04)
  side.face('flat', dark, 0.018, 82.6, 1.06, 0.74, 0.04)
  for (const y of [80.6, 81.39, 82.35]) side.ledge(0x492e25, 0.55, y, 1.07, 0.064, 0.09, 0.1)
  band(w, 83.46, trim, 0.13, 0.31)
}
function escape(s: House) {
  const { w, parts, top, near } = s,
    paint = 0xdeceb3
  const [left, right] = body(s, paint, 83.59, 0xba8d68, [
    [0.26, 1.17, 0.61],
    [4.42, 6.45, 0.9],
  ])
  const front = bay(
    w,
    [
      [0.14, 0],
      [0.14, 0.75],
      [6.97, 0.75],
      [6.97, 0],
    ],
    83.65,
    top,
    paint,
    parts,
  )[1]
  if (!near) return
  for (const [a, b] of [
    [0, 0.26],
    [1.17, 4.42],
    [6.45, w.len],
  ])
    for (let x = a + 0.05; x < b; x += 0.22) w.ledge(0x79543d, x, 81.88, 0.016, 3.39, 0.034, 0.02)
  entrance(left, wood, wood)
  entrance(right, wood, wood)
  light(w, 2.83, 81.32, 1.98, 1.33, 2, 0x785e4d, 0)
  bars(w, 2.83, 81.29, 2.04, 1.42, 0x66615f)
  for (const y of [84.19, 87.58]) light(front, 3.4, y, 5.39, 1.74, 4, white, 0.35)
  escapeFlight(front, 3.4, 5.29, 84, 3.39, 1, ivory)
  escapeFlight(front, 3.4, 5.29, 87.39, 0, -1, ivory)
  for (let i = 0; i < 39; i++) front.ledge(ivory, 0.06 + i * 0.175, 90.44, 0.057, 0.24, 0.27, 0.16)
}
function whiteHouse(s: House) {
  const { w, parts, top, near } = s
  body(s, white, 83.24, 0xe6e2d5, [], 89.65)
  shell(
    w.b,
    parts,
    [
      [-500.46, -512.22],
      [-493.71, -512.22],
      [-493.71, -522.1],
      [-500.46, -522.1],
    ],
    89.65,
    top,
    white,
  )
  const upper = bay(
    w,
    [
      [0.13, 0],
      [0.13, 0.96],
      [6.91, 0.96],
      [6.91, 0],
    ],
    86.67,
    89.65,
    white,
    parts,
  )[1]
  if (!near) return
  door(w, 0.76, 80.47, 1.04, 0x6a777e, white)
  light(w, 0.76, 82.86, 1.09, 0.31, 1, iron, 0)
  overhead(w, 4.24, 4.55, 0xc7c9c6, 0xb7bab9, 1)
  for (const u of [2.49, 3.49, 4.94, 5.94]) light(w, u, 82.47, 0.98, 0.47, 1, white, 0)
  light(w, 4.17, 83.94, 3.18, 1.83, 3, white, 0.28)
  for (const x of [1.69, 5.11]) light(upper, x, 87.09, 2.96, 2.13, 2, white, 0.21)
  band(upper, 86.72, white, 0.22, 0.16)
}
function glass(s: House) {
  const { w, near, parts, top, owned } = s,
    c = 0xf3eee9
  const [garage, entry] = body(s, c, 84.51, c, [
    [0.41, 2.98, 0.42],
    [3.75, 6.17, 0.81],
  ])
  for (const u of [1.52, 5.16]) pair(w, parts, near, u, 2.81, 84.57, top, c, dark, 1)
  if (!near) return
  for (const x of [0.35, 2.06]) light(entry, x, 80.46, 0.55, 2.39, 1, iron, 0.21)
  entry.face('flat', 0x4b3129, 0.65, 80.33, 1.13, 2.48, 0.054)
  sign(w, owned, '1230', '#252425', 3.35, 82.21, 0.52, 0.2)
  garage.face('flat', dark, 0, 80.11, garage.len, 2.93, 0.02)
  for (const u of [0.11, 1.33])
    for (let j = 0; j < 4; j++) garage.face('flat', 0x818989, u, 80.46 + j * 0.62, 1.12, 0.542, 0.057)
  for (const u of [3.34, 6.48]) w.ledge(iron, u, 82.72, 0.13, 0.27, 0.22, 0.13)
}
function medallions(s: House) {
  const { w, parts, near, top } = s,
    trim = 0x7b4747
  const [entry, gate] = body(s, white, 84.49, white, [
    [1.53, 3.35, 0.88],
    [4.34, 6.9, 0.32],
  ])
  for (const x of [1.96, 5.53]) {
    pair(w, parts, near, x, 3.18, 84.57, top, white, ivory)
    if (!near) continue
    const front = panel(w, x - 0.8, x + 0.8, 1)
    band(front, 87.66, trim, 0.15, 0.11)
    for (let j = 0; j < 14; j++) {
      const p = (n: number) =>
        front.pt(0.8 + 0.71 * Math.cos((Math.PI * n) / 14), 87.71 + 0.46 * Math.sin((Math.PI * n) / 14), 0.08)
      w.b.rod(trim, p(j), p(j + 1), 0.09)
    }
    front.ledge(trim, 0.8, 87.91, 0.29, 0.21, 0.17, 0.08)
  }
  if (!near) return
  for (const u of [1.08, 4.09]) light(w, u, 83.4, 0.31, 0.34, 1, white, 0)
  entry.face('flat', 0xccc4b5, 0.14, 80.49, 1.5, 2.47, 0.04)
  light(entry, 0.91, 83.02, 1.48, 0.42, 4, white)
  grille(gate, 1.28, 2.51, 0x8d8b87)
}
function rose(s: House) {
  const { w, near, parts, top } = s,
    c = 0xbc8976
  const [gate, shop, side] = body(s, c, 84.12, c, [
    [0.39, 2.55, 0.49],
    [2.97, 4.05, 1.13],
    [6.03, 6.86, 0.46],
  ])
  for (const x of [1.72, 5.39]) pair(w, parts, near, x, 3.13, 84.16, top, c, ivory, 3)
  if (!near) return
  grille(gate, 1.08, 2.08, 0x696865)
  opening(w, 0.39, 2.55, 83.47, 84.12, c, ivory)
  entrance(shop, wood, wood)
  light(w, 4.94, 81.69, 1.77, 1.91, 1, ivory, 0)
  w.face('flat', 0xcacacd, 4.12, 81.73, 1.65, 1.04, 0.11)
  grille(side, 0.41, 0.77)
  for (const y of [83.96, 84.19]) band(w, y, 0xc8b7a5, 0.18, 0.31)
  for (let i = 0; i < 2; i++) escapeFlight(w, 3.54, 2.41, 87.18 + 3 * i, i === 0 ? 3 : 0, 1, 0xb18173)
}
function stucco(s: House) {
  const { w, parts, near, top } = s,
    c = 0xe4cda3
  const [gate, garage] = body(s, c, 84.48, c, [
    [0.24, 1.42, 0.35],
    [4.69, 8.87, 1.46],
  ])
  for (const x of [1.64, 7.39]) {
    const face = bay(
      w,
      [
        [x - 1.48, 0],
        [x - 1.48, 0.94],
        [x + 1.48, 0.94],
        [x + 1.48, 0],
      ],
      84.49,
      top,
      c,
      parts,
    )[1]
    if (near) {
      for (const y of [85, 87.96, 90.95]) light(face, 1.48, y, 1.98, 1.63, 2, wood, 0)
      for (let j = 0; j < 7; j++) face.ledge(0xeedbbd, 0.18 + j * 0.43, 84.66, 0.35, 0.25, 0.12, 0.059)
    }
  }
  if (!near) return
  grille(gate, 0.59, 1.09)
  light(w, 2.47, 82.09, 1.81, 1.79, 1, wood, 0)
  door(w, 4, 81.49, 1.03, 0xa39b8d, wood)
  overhead(garage, 2.1, 4.03, 0xcca779, 0xb68b61, 5)
  for (let j = 0; j < 3; j++) {
    light(w, 4.52, 84.94 + j * 2.96, 1.43, 1.72, 2, wood)
    escapeFlight(w, 4.53, 2.7, 84.66 + j * 2.96, j === 2 ? 0 : 2.96, j % 2 ? -1 : 1, 0xc6a877)
  }
}
function dental(s: House) {
  const { w, ring, parts, top, near, owned } = s,
    c = 0x51535b,
    green = 0x39594e
  // A chamfered shop entrance sits under the projecting corner room.
  ring.splice(2, 0, [-451.72, -511.45])
  body(s, c, 86.28, c)
  const corner = new Wall(w.b, ...ring[1], ...ring[2])
  const side = new Wall(w.b, ...ring[2], ...ring[3])
  for (const [face, x, width] of [
    [w, 4.92, 3.33],
    [corner, corner.len / 2, 3.12],
    [side, 5.41, 3.22],
  ] as [Wall, number, number][]) {
    const faces = bay(
      face,
      [
        [x - width / 2, 0],
        [x - 0.78, 1],
        [x + 0.78, 1],
        [x + width / 2, 0],
      ],
      86.29,
      top,
      c,
      parts,
    )
    if (!near) continue
    for (const p of faces) {
      light(p, p.len / 2, 86.92, p.len - 0.26, 2.12, 1, dark, 0.44)
      band(p, 89.99, 0x373940, 0.066, 0.084)
      band(p, 90.23, 0x393b41, 0.08, 0.15)
    }
  }
  if (!near) return
  for (const x of [1.41, 2.56]) light(w, x, 86.92, 1.01, 2.07, 1, dark, 0.51)
  for (const x of [9.11, 10.36, 13.03, 14.36, 16.85]) light(side, x, 87.06, 0.96, 1.92, 1, dark, 0.46)
  door(w, 0.52, 81.55, 0.81, dark, dark)
  for (const face of [panel(w, 1.05, 2.78, 0), panel(w, 3.96, w.len, 0)])
    face.ledge(green, face.len / 2, 81.85, face.len, 1.46, 0.12, 0.046)
  light(w, 1.92, 82.61, 1.64, 1.89, 1, dark, 0)
  door(w, 3.36, 81.73, 1.07, dark, dark)
  light(w, 4.87, 82.61, 1.83, 1.91, 1, dark, 0)
  light(w, 3.49, 84.58, 4.91, 0.95, 3, dark, 0)
  light(w, 7.99, 82.64, 4.04, 1.91, 3, dark, 0)
  door(corner, corner.len / 2, 81.94, 1.43, dark, dark)
  side.ledge(0x959693, 0.99, 83.58, 1.31, 1.59, 0.13, 0.08)
  for (const face of [panel(w, 5.83, w.len, 0), corner]) {
    const y = 84.79,
      depth = face === corner ? 0.57 : 1.11
    face.b.quad(
      'flat',
      0x7692ae,
      face.pt(0, y, depth),
      face.pt(face.len, y, depth),
      face.pt(face.len, y + 0.65, 0),
      face.pt(0, y + 0.65, 0),
    )
    face.ledge(0x324363, face.len / 2, y - 0.15, face.len, 0.34, 0.079, depth)
    sign(face, owned, 'NOB HILL DENTAL', '#f2ede6', face.len / 2, y - 0.235, face.len * 0.77, 0.22, depth + 0.054)
  }
}
