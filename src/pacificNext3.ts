// South Pacific from the supply shop to Jones. The city rings include
// some upper bays. Fit the sidewalk walls separately using 2023 laser
// returns, preserving the stepped backs of the buildings.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, archedLight, bow, bay, ivory, iron, panel, point, railing, shell, type Part } from './houseDetails'
import { bars, cladding, door, light, overhead, pair } from './clayEast'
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
  east: number,
  west: number,
  front: number,
  roof: number,
  build: (s: House) => void,
]
const plans: Record<string, Plan> = {
  '0089159': [6, -562.41, 1, 2, -562.45, -569.95, -494.83, 90.32, display],
  '0110023': [4, -556.38, 0, 1, -556.38, -562.45, -494.94, 85.17, blue],
  '0010780': [5, -542.45, 0, 2, -542.45, -556.38, -495.04, 86.63, supply],
  '0088512': [18, -535.52, 0, 5, -535.52, -542.45, -494.74, 91.78, arched],
  '0025571': [12, -528.51, 4, 5, -528.51, -535.52, -494.79, 91.87, terrace],
  '0039894': [12, -521.66, 0, 1, -521.66, -528.51, -494.79, 88.5, bands],
  '0091611': [13, -514.43, 0, 6, -514.43, -521.66, -494.74, 90.72, green],
  '0162321': [4, -514.4, 2, 3, -509.29, -514.43, -494.81, 83.56, lowGarage],
  '0123237': [14, -500.51, 0, 5, -500.51, -507.24, -492.92, 92.77, porch],
  '0050197': [6, -493.59, 0, 3, -493.59, -500.51, -494.76, 93.16, carport],
  '0019361': [23, -483.64, 0, 3, -483.64, -493.59, -494.82, 93.76, mahogany],
  '0011546': [19, -467.64, 0, 7, -467.64, -483.64, -494.86, 94.28, bronze],
  '0037076': [18, -467.63, 10, 17, -450.43, -467.64, -494.96, 93.07, jones],
}

export function pacificNext3Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext3(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext3Site(lot.id)) return
  const [n, x, first, last, east, west, z, top, build] = plans[lot.id]
  const p = lot.p
  if (p.length !== n || p[0][0] !== x) return
  const ring: Point[] = [[east, z], [west, z], ...p.slice(last + 1), ...p.slice(0, first)]
  const parts: Part[] = []
  build({ w: new Wall(b, east, z, west, z), ring, parts, near, top, base: lot.base - 2, access, owned })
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
function flight(s: House, back: Wall, y: number, trim: number, count = 1) {
  const x = back.len / 2,
    depth = back.z - s.w.z
  stoop(back, x, back.len, y, depth - 1.1, s.near, s.access, 0x8c8378)
  if (!s.near) return
  back.face('flat', dark, 0, y, back.len, 2.39, 0.012)
  const width = back.len / count
  for (let i = 0; i < count; i++) door(back, (i + 0.5) * width, y, Math.min(1.32, width - 0.16), trim, trim)
  for (const u of [0.085, back.len - 0.085])
    back.b.rod(iron, back.pt(u, y + 0.93, 1.08), back.pt(u, level(s.w, s.w.x - back.x + u) + 1.05, depth), 0.045)
}
function boxTop(s: House, x1: number, x2: number, z1: number, z2: number, base: number, top: number, paint: number) {
  shell(
    s.w.b,
    s.parts,
    [
      [x2, z1],
      [x1, z1],
      [x1, z2],
      [x2, z2],
    ],
    base,
    top,
    paint,
  )
}
function border(w: Wall, x: number, width: number, foot: number, spring: number, rise: number, paint: number) {
  const p = (i: number) =>
    w.pt(x + width * 0.5 * Math.cos((i * Math.PI) / 20), spring + rise * Math.sin((i * Math.PI) / 20), 0.121)
  for (let i = 0; i < 20; i++) w.b.rod(paint, p(i), p(i + 1), 0.14)
  for (const dx of [-1, 1]) w.ledge(paint, x + (dx * width) / 2, (foot + spring) / 2, 0.14, spring - foot, 0.14, 0.093)
}

function display(s: House) {
  const { w, near, top, parts } = s,
    paint = 0xab8067
  const [back] = body(s, paint, 83.08, 0x8e6b52, [[0.22, 2.37, 4.8]])
  flight(s, back, 80.59, wood)
  for (const x of [1.47, 6.03]) pair(w, parts, near, x, 2.74, 83.14, top, paint, ivory)
  if (!near) return
  for (const y of [83.23, 86.82]) {
    w.ledge(0xa56858, 3.75, y + 0.31, 2.69, 0.66, 0.21, 0.87)
    for (const h of [y, y + 0.63]) w.ledge(ivory, 3.75, h, 3.02, 0.1, 0.27, 0.9)
  }
  const shop = panel(w, 2.38, w.len, 0.028)
  light(shop, 3.01, 79.32, 3.71, 2.12, 3, ivory, 0)
  door(shop, 0.64, 78.77, 0.95, 0x474c50, ivory)
  band(shop, 81.91, wood, 0.1, 0.1)
  band(w, top, ivory, 0.23, 0.38)
}

function blue(s: House) {
  const { w, near, top } = s,
    paint = 0x758ab0
  const [garage] = body(s, paint, 81.63, paint, [[0.38, 5.72, 1.46]])
  boxTop(s, -562.2, -556.57, -485.31, -480.22, top, 88.19, paint)
  if (!near) return
  overhead(garage, 2.67, 5.21, 0x363940, iron, 3)
  for (const x of [1.83, 4.12]) {
    archedLight(w, x, 82.29, 1.08, ivory)
    w.ledge(paint, x, 82.32, 1.44, 0.15, 0.51, 0.24)
    railing(w, x, 82.33, 1.35, 0.46, 0x9eaec3)
  }
  band(w, top - 0.12, 0x776354, 0.28, 0.18)
  band(w, top - 0.32, ivory, 0.095, 0.24)
}
function supply(s: House) {
  const { w, top, near, owned } = s,
    paint = 0xe1dfd6
  // The open loading bay is a recessed threshold. Stock behind it is out of reach.
  const [lobby, loading] = body(s, paint, 83.63, paint, [
    [2.63, 4.19, 0.81],
    [8.76, 12.56, 2.18],
  ])
  if (!near) return
  w.ledge(paint, 3.41, 82.76, 1.57, 1.76, 0.82, -0.394)
  door(lobby, 0.78, 79.32, 1.48, iron, iron)
  for (const x of [1.56, 5.34]) light(w, x, 80.12, 2.08, 1.96, 2, iron, 0)
  overhead(w, 7.83, 1.25, 0x9a9a99, 0x7f807f, 1)
  loading.face('flat', 0x39312a, 0, 78.68, loading.len, 5.01, 0.025)
  for (let j = 0; j < 11; j++)
    loading.ledge(j % 2 ? 0xaa7c4b : 0x97683e, 2.25, 79.3 + j * 0.156, 1.82, 0.146, 0.11, 0.066)
  w.ledge(0x727c7b, 10.66, 83.31, 3.83, 0.68, 0.15, 0.055)
  for (const x of [3.61, 10.33]) {
    border(w, x, 6.72, 79.23, 83.37, 0.68, white)
    w.ledge(iron, x, 84.39, 0.5, 0.18, 0.36, 0.26)
  }
  band(w, 84.62, white, 0.12, 0.23)
  for (let i = 0; i < 13; i++) {
    const x = ((i + 0.5) * w.len) / 13
    arch(w, x, 84.76, 0.45, 0.96, 0.51, 0.07, white, 0xd0cfc6)
  }
  band(w, top - 0.17, white, 0.16, 0.37)
  band(w, top, paint, 0.14, 0.46)
  sign(w, owned, 'Golden City Building Supply', '#1e4682', 3.54, 82.73, 5.57, 0.47, 0.19)

  w.ledge(iron, 6.92, 83.61, 0.17, 1.51, 1.76, 0.83)
  for (const side of [-1, 1]) {
    const x = 6.92 + side * 0.093
    const face = new Wall(w.b, ...point(w, x, side === 1 ? 1.67 : 0), ...point(w, x, side === 1 ? 0 : 1.67))
    face.face('flat', ivory, 0.06, 82.98, 1.55, 1.29, 0.018)
    sign(face, owned, 'GOLDEN CITY', '#9c3938', 0.835, 83.28, 1.46, 0.43, 0.036)
  }
}

function arched(s: House) {
  const { w, near, top, parts } = s,
    paint = 0xcab79c
  const [stair] = body(s, paint, 85.05, paint, [[0.29, 3.24, 4.31]])
  flight(s, stair, 81.44, 0x675b4c, 3)
  for (const x of [1.76, 5.17]) {
    const faces = bay(
      w,
      [
        [x - 1.61, 0],
        [x - 0.8, 0.86],
        [x + 0.8, 0.86],
        [x + 1.61, 0],
      ],
      85.18,
      top,
      paint,
      parts,
    )
    if (near) for (const f of faces) for (const y of [85.81, 89.06]) light(f, f.len / 2, y, f.len - 0.17, 2.08, 1, iron)
  }
  if (!near) return
  border(w, 1.765, 2.95, 79.51, 83.39, 1.49, paint)
  // Fill only the spandrels above the arch, leaving the stair open.
  const p = (i: number) =>
    w.pt(1.765 + 1.475 * Math.cos((i * Math.PI) / 20), 83.39 + 1.49 * Math.sin((i * Math.PI) / 20), 0.071)
  for (let i = 0; i < 20; i++) {
    const a = p(i),
      b = p(i + 1)
    w.b.quad('flat', paint, b, a, [a[0], 85.06, a[2]], [b[0], 85.06, b[2]])
  }
  for (const x of [4.62, 5.77]) light(w, x, 82.35, 1.04, 2.03, 1, iron)
  overhead(w, 5.14, 2.75, 0xb8aa97, 0x8f816f, 3)
  band(w, top, paint, 0.12, 0.19)
}

function terrace(s: House) {
  const { w, near, top, parts, ring, base } = s,
    paint = 0xe7e0d7,
    brown = 0x864d3e
  // A low wing behind the light well has its own roof.
  shell(w.b, parts, ring, base, 82.78, brown)
  shell(w.b, parts, ring, 82.78, 89.06, paint)
  shell(w.b, parts, ring.slice(0, 5).concat(ring.slice(-3)), 89.06, top, paint)
  // Solid angled room, with three open loggias to its west.
  const [left, front] = bay(
    w,
    [
      [0.96, 0],
      [2.01, 0.89],
      [3.11, 0.89],
      [3.11, 0],
    ],
    82.84,
    top,
    paint,
    parts,
  )
  for (const [low, high] of [
    [82.84, 84.04],
    [85.42, 87.05],
    [88.43, 90.05],
    [91.43, top],
  ])
    bay(
      w,
      [
        [3.11, 0],
        [3.11, 0.89],
        [4.83, 0.89],
        [5.68, 0],
      ],
      low,
      high,
      paint,
      parts,
    )
  if (!near) return
  door(w, 1.17, 79.81, 1.43, dark, iron)
  overhead(w, 4.48, 4.44, brown, 0xd6cabc, 4)
  for (const y of [83.94, 86.95, 89.95]) {
    light(left, left.len * 0.5, y, 1.06, 1.62, 1, iron)
    light(front, 0.53, y, 0.92, 1.61, 1, iron)
    light(w, 6.19, y, 0.69, 1.57, 1, white)
    light(w, 4.36, y - 0.1, 2.38, 1.59, 2, iron, 0)
  }
  band(w, top, paint)
}

function bands(s: House) {
  const { w, near, ring, parts } = s,
    paint = 0xe2d3c1,
    trim = 0x744c42
  const [front] = lower(s, paint, 82.55, [[0.18, 6.64, 1.01]])
  shell(w.b, parts, ring, 82.55, 82.72, paint)
  shell(w.b, parts, [...ring.slice(0, 7), ...ring.slice(10)], 82.72, 88.5, paint)
  if (!near) return
  for (const x of [0.55, front.len - 0.55]) door(front, x, 80.12, 0.95, 0x493429, trim)
  overhead(front, 3.23, 4.05, 0x5b3c33, 0x523730, 2)
  front.ledge(white, 3.22, 82, 0.29, 0.36, 0.092, 0.122)
  front.ledge(0xb24435, 3.22, 82, 0.16, 0.063, 0.06, 0.183)
  for (const y of [83.68, 86.52]) {
    for (const x of [1.86, 4.98]) light(w, x, y, 2.61, 1.33, 3, white, 0)
    light(w, 3.42, y, 0.55, 1.33, 1, white, 0)
    for (const t of [y - 0.08, y + 1.38]) w.ledge(trim, 3.42, t, 5.93, 0.084, 0.17, 0.116)
  }
  for (const x of [0.43, 6.4]) w.ledge(trim, x, 85.52, 0.11, 5.99, 0.18, 0.077)
  band(w, 88.5, trim)
}
function green(s: House) {
  const { w, near, top, parts } = s,
    paint = 0xb2b8ab,
    trim = 0x3f554f
  const [entry, steps] = body(s, paint, 84.18, trim, [
    [3.18, 4.32, 0.73],
    [4.58, 6.99, 2.47],
  ])
  flight(s, steps, 80.97, trim, 2)
  for (const x of [1.79, 5.39]) pair(w, parts, near, x, 3.48, 84.22, top, paint, trim)
  if (!near) return
  door(w, 0.68, 80.45, 0.99, trim, trim)
  for (let i = 0; i < 5; i++)
    for (const sign of [-1, 1]) {
      const x = i * 0.19
      w.b.rod(
        ivory,
        w.pt(0.21 + x, sign > 0 ? 82.49 : 83.44, 0.1),
        w.pt(0.33 + x, sign > 0 ? 83.44 : 82.49, 0.1),
        0.034,
      )
    }
  light(w, 2.22, 81.62, 1.85, 1.42, 1, ivory, 0)
  light(w, 2.81, 83.4, 3.03, 0.49, 4, trim, 0)
  door(entry, 0.57, 80.35, 0.95, wood, trim)
  border(w, 5.785, 2.41, 80.32, 82.91, 0.98, paint)
  band(w, 84.23, trim)
  band(w, top, trim, 0.27, 0.39)
}

function lowGarage(s: House) {
  const { w, parts, ring, base, top, near } = s
  shell(w.b, parts, ring, base, top, 0xe4d5bd)
  // The narrow side entrance belongs to the passage, separate from the large door.
  const side = panel(w, -2, 0, 0)
  const gate = bay(
    side,
    [
      [0, 0],
      [0, 0.21],
      [2, 0.21],
      [2, 0],
    ],
    base,
    82.62,
    0x723d32,
    parts,
  )[1]
  if (!near) return
  for (const x of [0.16, w.len - 0.16]) w.ledge(0x965640, x, 81.55, 0.32, 2.83, 0.23, 0.1)
  overhead(w, 2.57, 4.47, 0xe5d4b4, 0x7b5944, 4)
  for (const x of [1.09, 2.57, 4.05]) w.ledge(0xa56f54, x, 83.03, 0.34, 0.35, 0.11, 0.06)
  band(w, top, ivory, 0.13, 0.2)
  gate.face('flat', iron, 0.25, 80.2, 1.46, 2.29, 0.028)
  bars(gate, 0.98, 80.29, 1.32, 2.61, iron)
}

function porch(s: House) {
  const { w, near, ring, parts, base, top } = s,
    paint = 0xa6b4c0
  const [landing] = lower(s, paint, 85.01, [[3.92, 6.38, 1.12]])
  shell(w.b, parts, ring, 85.01, 89.66, paint)
  shell(w.b, parts, [[ring[0][0], -491.89], [ring[1][0], -491.89], ...ring.slice(2)], 89.66, top, paint)
  const faces = bay(
    w,
    [
      [0.1, 0],
      [0.88, 0.76],
      [2.84, 0.76],
      [3.55, 0],
    ],
    82.23,
    89.66,
    paint,
    parts,
  )
  const garage = bay(
    w,
    [
      [0.1, 0],
      [0.1, 0.76],
      [3.55, 0.76],
      [3.55, 0],
    ],
    base,
    82.23,
    paint,
    parts,
  )[1]
  const y = 82.26
  stoop(landing, 1.23, 2.46, y, 2.04, near, s.access, 0x6b6460)
  const roof = bay(
    w,
    [
      [3.65, 0],
      [3.65, 1.43],
      [6.64, 1.43],
      [6.64, 0],
    ],
    85.01,
    85.35,
    ivory,
    parts,
  )
  if (!near) return
  for (const x of [0.12, 2.34]) {
    landing.ledge(ivory, x, 83.61, 0.21, 2.81, 0.21, 1.16)
    w.b.rod(iron, landing.pt(x, 83.14, 1.1), landing.pt(x, 81.5, 3.14), 0.058)
    for (let i = 0; i < 5; i++) w.b.post(iron, ...landing.pt(x, 82.27 - i * 0.411, 1.12 + i * 0.49), 0.89, 0.04)
  }
  for (const u of [4.58, 5.72]) door(landing, u - 3.92, y, 1.03, ivory, ivory)
  for (const f of roof) band(f, 85.36, white)
  for (const f of [...faces, w]) {
    band(f, 89.66, white, 0.19, 0.26)
    band(f, 89.36, ivory)
  }
  for (const f of faces) {
    for (const u of [82.91, 86.67]) light(f, f.len / 2, u, f.len - 0.16, 1.98, f.len > 1.64 ? 2 : 1, white)
    band(f, 82.1, ivory)
  }
  door(garage, 0.47, 80.41, 0.73, 0x849098, ivory)
  overhead(garage, 2.18, 2.26, 0x849098, ivory, 3)
  for (const x of [4.03, 6.27]) w.ledge(ivory, x, 83.64, 0.18, 2.74, 0.18, 1.19)
  band(garage, 82.27, ivory, 0.15, 0.18)
  light(w, 5.17, 86.64, 1.19, 1.98, 1, white)
  const attic = panel(w, 0, w.len, -1.03)
  cladding(attic, 89.74, top, 0x8999a9)
  light(attic, 1.82, 90.47, 3.12, 1.72, 3, white, 0)
  light(attic, 5.17, 90.47, 1.26, 1.72, 2, white)
  band(attic, top, white)
}

// The uphill parking recess is open to the walk. The other side is
// screened by a rectilinear field of breeze blocks.
function carport(s: House) {
  const { w, near, parts, top } = s,
    paint = 0xe4d9c7
  const [inside] = body(s, paint, 83.53, paint, [[2.64, 6.52, 3.22]])
  for (const x of [1.75, 5.19]) pair(w, parts, near, x, 3.25, 83.61, 90.27, paint, ivory)
  if (!near) return
  overhead(inside, 1.49, 2.79, 0x8b8176, 0xa99989, 1)
  door(inside, 3.38, level(inside, 3.38), 0.78, wood, iron)
  w.face('flat', 0x78695c, 0.34, 80.66, 1.74, 2.53, 0.028)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const x = 0.566 + i * 0.43,
        y = 81.46 + j * 0.43
      for (const d of [-1, 1])
        w.b.rod(ivory, w.pt(x - 0.198, y - d * 0.198, 0.09), w.pt(x + 0.198, y + d * 0.198, 0.09), 0.063)
    }
  for (const x of [1.75, 5.19]) {
    light(w, x, 90.59, 2.48, 1.99, 2, white, 0)
    railing(w, x, 90.43, 2.61, 0.15)
  }
  band(w, 90.28, ivory, 0.14, 0.28)
  band(w, top, white)
}

function mahogany(s: House) {
  const { w, near, parts, top } = s,
    paint = 0xb59a67,
    trim = 0x624038
  const [back, side] = body(s, paint, 84.41, paint, [
    [3.55, 6.39, 2.21],
    [8.84, 9.83, 0.62],
  ])
  flight(s, back, 81.54, trim)
  if (near) for (const x of [0.31, back.len - 0.31]) light(back, x, 81.98, 0.45, 1.56, 1, trim, 0)
  for (const x of [1.86, 8.04]) pair(w, parts, near, x, 3.31, 83.69, top, paint, trim, 3)
  if (!near) return
  overhead(w, 1.79, 2.73, trim, wood, 1)
  door(side, 0.495, 80.83, 0.82, 0x392f28, trim)
  for (const x of [7.02, 8.09]) {
    light(w, x, 81.16, 0.87, 1.21, 1, trim, 0)
    bars(w, x, 81.16, 0.83, 1.18, iron)
  }
  for (const x of [3.46, 6.48]) w.ledge(trim, x, 82.55, 0.22, 3.55, 0.27, 0.14)
  w.ledge(trim, 4.97, 84.25, 3.17, 0.35, 0.39, 0.15)
  for (const y of [85.09, 88.4, 91.73]) light(w, 4.98, y, 1.19, 1.66, 1, trim, 0.69)
  band(w, top, trim, 0.27, 0.42)
  band(w, top - 0.33, trim, 0.14, 0.29)
  for (let x = 0.14; x < w.len; x += 0.33) w.ledge(trim, x, top - 0.48, 0.14, 0.21, 0.33, 0.2)
}

function bronze(s: House) {
  const { w, parts, near, ring, top } = s,
    paint = 0x99714e,
    trim = 0x75523c
  const [entry] = lower(s, trim, 84.32, [[6.44, 9.78, 1.07]])
  shell(w.b, parts, ring, 84.32, 93.28, paint)
  boxTop(s, -483.39, -467.86, -489.07, -486.59, 93.28, top, paint)
  boxTop(s, -478.04, -470.62, -494.85, -489.07, 93.28, top, paint)
  boxTop(s, -474.97, -473.08, -486.5, -483.94, 93.28, 95.85, paint)
  const left = bay(
    w,
    [
      [0.05, 0],
      [1.26, 0.94],
      [8.87, 0.94],
      [9.23, 0],
    ],
    84.39,
    93.2,
    paint,
    parts,
  )
  bay(
    w,
    [
      [9.26, 0],
      [9.26, 1.12],
      [10.53, 1.12],
      [10.53, 0],
    ],
    84.41,
    96.08,
    trim,
    parts,
  )
  const right = bay(
    w,
    [
      [11.72, 0],
      [11.72, 0.91],
      [14.85, 0.91],
      [15.94, 0],
    ],
    84.39,
    93.2,
    paint,
    parts,
  )
  if (!near) return
  for (const x of [3.23, 12.86]) overhead(w, x, 5.92, 0x744c41, 0x6e493d, 1)
  door(entry, 0.57, 81.25, 0.95, iron, dark)
  door(entry, 2.17, 81.25, 1.93, iron, dark)
  for (const y of [85.11, 88.08, 91.01]) {
    for (const f of [left[0], right[2]]) light(f, f.len / 2, y, f.len - 0.14, 1.79, 1, iron, 0)
    for (const x of [1.58, 5.6]) light(left[1], x, y, 2.95, 1.79, 2, iron, 0)
    light(right[1], 1.91, y, 2.27, 1.79, 2, iron, 0)
    for (const f of [...left, ...right]) band(f, y - 0.34, trim, 0.075, 0.077)
  }
  band(w, 93.28, trim)
}

function jones(s: House) {
  const { w, near, parts, top, ring } = s,
    paint = 0x9caec1,
    base = 0x7890a5
  body(s, paint, 85.79, base)
  const side = new Wall(w.b, ...ring[ring.length - 1], ...ring[0])
  const stacks = [bow(w, parts, 1.34, 2.53, 85.93, top, paint, 4)]
  for (const x of [7.37, 15.08])
    stacks.push(
      bay(
        w,
        [
          [x - 1.58, 0],
          [x - 0.76, 0.85],
          [x + 0.76, 0.85],
          [x + 1.58, 0],
        ],
        85.93,
        top,
        paint,
        parts,
      ),
    )
  stacks.push(
    bay(
      side,
      [
        [0.09, 0],
        [0.81, 0.8],
        [2.31, 0.8],
        [3.02, 0],
      ],
      85.93,
      top,
      paint,
      parts,
    ),
  )
  if (!near) return
  for (const faces of stacks) {
    for (const f of faces) {
      for (const y of [86.52, 90.21]) light(f, f.len / 2, y, f.len - 0.15, 2.17, 1, ivory, 0.66)
      for (const y of [86.03, 86.25, top - 0.16, top]) band(f, y, ivory, 0.136, 0.23)
    }
    const face = faces[Math.floor(faces.length / 2)]
    // A plaster wreath between the windows, with no opening behind it.
    const u = face.len / 2
    const edge = (i: number) =>
      face.pt(u + 0.235 * Math.cos((i * Math.PI) / 8), 89.44 + 0.235 * Math.sin((i * Math.PI) / 8), 0.137)
    face.ledge(ivory, u, 89.44, Math.min(1.23, face.len), 0.77, 0.11, 0.06)
    for (let j = 0; j < 16; j++) w.b.rod(0x807267, edge(j), edge(j + 1), 0.067)
    for (const dx of [-1, 1])
      w.b.rod(0x807267, edge(dx < 0 ? 7 : 1), face.pt(u + dx * Math.min(0.48, face.len * 0.48), 89.63, 0.14), 0.072)
  }
  for (const y of [86.58, 90.22]) light(w, 11.1, y, 2.16, 2.07, 2, ivory, 0.65)
  for (const f of [side, w]) {
    band(f, top, ivory, 0.2, 0.41)
    band(f, 85.84, 0x758b9b, 0.26, 0.44)
    band(f, 85.41, base, 0.21, 0.31)
    band(f, 84.69, base, 0.11, 0.26)
  }
  for (const [x, span] of [
    [1.31, 2.36],
    [6.55, 3.81],
    [10.59, 3.91],
  ]) {
    w.ledge(base, x, 82.18, span, 0.13, 0.21, 0.11)
    w.face('flat', 0x8196a2, x - span * 0.5, 82.24, span, 2.37, 0.04)
  }
  for (const x of [2.61, 4.52, 8.59, 12.74, 16.97]) w.ledge(base, x, 83.1, 0.16, 3.36, 0.15, 0.093)
  door(w, 3.56, level(w, 3.56), 1.59, dark, iron)
  overhead(w, 14.89, 3.18, 0x989fa4, ivory, 3, true)
}
