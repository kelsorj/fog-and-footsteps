// South side of Pacific, looking uphill from each eastern boundary.
// The raw outlines join the upstairs bays to the sidewalk. The 2023
// laser returns put the lower walls near z -494.1 on both sides of Phoenix.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, bow, iron, ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, cladding, door, light, overhead } from './clayEast'
import { stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type House = { w: Wall; ring: Point[]; parts: Part[]; near: boolean; base: number; top: number; access?: Access }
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
  '0049946': [19, -398.95, 0, 4, -398.95, -408.05, -494.17, 92.05, brown],
  '0111624': [4, -390.64, 0, 1, -390.64, -398.95, -494.1, 87.66, ribbon],
  '0136236': [10, -383.48, 1, 2, -383.45, -390.64, -494.14, 86.58, ironwork],
  '0083884': [12, -383.48, 8, 11, -375.28, -383.45, -494.14, 85.64, phoenixWest],
  '0092675': [13, -363.14, 0, 4, -363.14, -369.94, -494.14, 84.64, phoenixEast],
  '0120396': [18, -355.55, 0, 4, -355.55, -363.14, -494.14, 83.54, sage],
  '0120184': [6, -355.5, 2, 5, -349.75, -355.55, -494.13, 85.62, modern],
  '0119404': [10, -340.19, 0, 1, -340.19, -346.59, -494.13, 82.51, passage],
  '0110807': [11, -334.23, 0, 2, -334.23, -340.18, -494.1, 82, pale],
  '0009669': [28, -334.42, 11, 27, -304.71, -334.23, -494.15, 89.13, taylor],
}

export function pacificNext2Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext2(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  if (!pacificNext2Site(lot.id)) return
  const [n, x, first, last, east, west, z, top, build] = plans[lot.id]
  const p = lot.p
  if (p.length !== n || p[0][0] !== x) return
  const ring: Point[] = [[east, z], [west, z], ...p.slice(last + 1), ...p.slice(0, first)]
  // Keep each alley wall straight up to its first setback.
  if (build === phoenixWest) ring[ring.length - 1] = [east, -482.15]
  if (build === phoenixEast) ring[2] = [west, -481.61]
  if (build === modern) ring[ring.length - 1] = [east, -475.85]
  if (build === passage) ring[2] = [west, -477.37]
  if (build === taylor) ring.push([east, -479.73])
  const parts: Part[] = []
  build({ w: new Wall(b, east, z, west, z), ring, parts, near, top, base: lot.base - 2, access })
  return recordProfile(lot, parts)
}
const white = 0xeeeae3,
  dark = 0x292b2b
function band(w: Wall, y: number, paint: number, h = 0.13, out = 0.18) {
  w.ledge(paint, w.len / 2, y, w.len + 0.01, h, out + 0.04, out / 2)
}
function level(w: Wall, x: number) {
  return w.b.at(...point(w, x, 0.13))
}

type Opening = [left: number, right: number, depth: number]
function body(s: House, paint: number, split: number, under: number, openings: Opening[] = []) {
  const { w, base, top, parts, ring } = s
  const lower = [ring[0]]
  for (const [l, r, d] of openings) {
    lower.push(point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0))
    w.ledge(under, (l + r) / 2, split, r - l, 0.04, d, -d / 2)
  }
  shell(w.b, parts, [...lower, ...ring.slice(1)], base, split, under)
  shell(w.b, parts, ring, split, top, paint)
  band(w, top, paint, 0.19, 0.29)
  return openings.map(([l, r, d]) => panel(w, l, r, -d))
}
function stair(s: House, back: Wall, y: number, trim: number) {
  const x = back.len / 2,
    depth = back.z - s.w.z
  stoop(back, x, back.len, y, depth - 1.1, s.near, s.access, 0x948579)
  if (!s.near) return
  back.face('flat', dark, 0, y, back.len, 2.4, 0.012)
  door(back, x, y, Math.min(1.38, back.len - 0.21), 0x573f34, trim)
  for (const u of [0.085, back.len - 0.085])
    back.b.rod(iron, back.pt(u, y + 0.93, 1.08), back.pt(u, level(s.w, s.w.x - back.x + u) + 1.05, depth), 0.045)
}
function gate(w: Wall, x: number, width: number, h: number, trim: number, paint: number) {
  const y = level(w, x)
  w.face('flat', dark, x - width / 2, y - 0.25, width, h + 0.25, 0.021)
  bars(w, x, y - 0.2, width - 0.11, h + 0.2, paint)
  for (const dx of [-1, 1]) w.ledge(trim, x + (dx * width) / 2, y + h / 2 - 0.1, 0.14, h + 0.3, 0.16, 0.078)
  w.ledge(trim, x, y + h, width + 0.34, 0.21, 0.37, 0.13)
}
function rooms(
  s: House,
  x: number,
  width: number,
  bottom: number,
  paint: number,
  trim: number,
  rows: number[],
  depth = 0.87,
) {
  const l = x - width / 2,
    r = x + width / 2
  const faces = bay(
    s.w,
    [
      [l, 0],
      [x - width * 0.26, depth],
      [x + width * 0.26, depth],
      [r, 0],
    ],
    bottom,
    s.top,
    paint,
    s.parts,
  )
  if (s.near)
    for (const f of faces) {
      for (const y of rows)
        light(f, f.len / 2, y, f.len - 0.2, Math.min(s.top - y - 0.34, 1.76), f.len > 1.8 ? 2 : 1, trim)
      band(f, s.top, trim === iron ? 0xd08b62 : trim, 0.17, 0.26)
    }
}
function phoenixWest(s: House) {
  const { w, near, ring, top } = s,
    paint = 0xddd2c5
  body(s, paint, 79.3, paint)
  rooms(s, 1.94, 3.26, 82.44, paint, white, [83.09])
  if (!near) return
  const side = new Wall(w.b, ...ring[ring.length - 1], ...ring[0])
  for (const f of [side, w]) {
    band(f, top - 0.23, white, 0.12, 0.31)
    band(f, top - 0.49, paint)
    band(f, 79.33, white, 0.09, 0.12)
  }
  for (const y of [80.1, 83.25])
    for (const u of [2.76, 7.85]) light(side, side.len - u, y + 0.39, 1.36, 0.54, 1, white, 0)
  light(side, side.len - 5.32, 80.14, 0.59, 1.14, 1)
  gate(w, 6.28, 1.86, 4.49, white, 0x628477)
  w.ledge(0xb5915e, 6.28, 82.02, 0.41, 0.175, 0.16, 0.2)
  overhead(w, 1.96, 2.99, white, 0xb9b8b2, 2, true)
  for (const x of [1.34, 2.59]) light(w, x, 79.96, 1.14, 1.68, 1, white)
  for (const x of [5.26, 6.53]) light(w, x, 83.08, 1.07, 1.76, 1, white)
}
function phoenixEast(s: House) {
  const { w, near, ring, top } = s,
    paint = 0xe1a535
  const [back] = body(s, paint, 80.27, paint, [[0.21, 2.15, 4.31]])
  stair(s, back, 77.46, iron)
  rooms(s, 4.85, 3.16, 81.32, paint, white, [81.96])
  if (!near) return
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const f of [w, side]) {
    band(f, top - 0.38, 0xc76b4e, 0.49, 0.13)
    band(f, top, white, 0.21, 0.38)
    band(f, top - 0.66, white, 0.09, 0.19)
    band(f === w ? panel(w, 2.15, w.len, 0) : f, 78.71, white, 0.12, 0.12)
  }
  overhead(w, 4.87, 2.64, paint, 0xc98a23, 1)
  light(w, 4.78, 79.17, 2.28, 1.66, 2, iron)
  light(w, 1.29, 82.06, 1.72, 1.51, 2, white)
  w.ledge(ivory, 1.18, 80.22, 2.16, 0.17, 0.3, 0.115)
  for (const y of [79.61, 82.58]) for (const x of [1.11, 4.42]) light(side, x, y, 1.07, 0.64, 1, white, 0)
  for (const y of [79.64, 82.15]) for (const x of [7.23, 9.71]) light(side, x, y, 1.2, 1.54, 1, white)
}

function cap(s: House, w: Wall, trim: number, main = trim) {
  band(w, s.top - 0.24, main, 0.26, 0.31)
  band(w, s.top, trim, 0.14, 0.42)
  if (s.near) for (let x = 0.16; x < w.len - 0.1; x += 0.31) w.ledge(trim, x, s.top - 0.4, 0.12, 0.17, 0.23, 0.15)
}
function topRoom(s: House, x1: number, x2: number, z1: number, z2: number, base: number, top: number) {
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
    0xb3a495,
  )
}
function openArch(
  w: Wall,
  x: number,
  span: number,
  spring: number,
  rise: number,
  ceiling: number,
  trim: number,
  paint: number,
) {
  const at = (i: number) =>
    w.pt(x + span * 0.5 * Math.cos((i * Math.PI) / 18), spring + rise * Math.sin((i * Math.PI) / 18), 0.09)
  for (let i = 0; i < 18; i++) {
    const a = at(i),
      b = at(i + 1)
    w.b.rod(trim, a, b, 0.15)
    w.b.quad('flat', paint, b, a, [a[0], ceiling, a[2]], [b[0], ceiling, b[2]])
  }
  const y = level(w, x)
  for (const dx of [-1, 1]) w.ledge(trim, x + (dx * span) / 2, (y + spring) / 2, 0.15, spring - y + 0.09, 0.16, 0.1)
}
function narrowDoor(w: Wall, x: number, paint: number, trim = ivory) {
  door(w, x, level(w, x), 0.89, paint, trim)
}

function brown(s: House) {
  const { w, parts, near, top } = s,
    paint = 0x98725d,
    base = 0x543f38
  const [back, garage] = body(s, paint, 84.94, base, [
    [1.59, 3.42, 4.74],
    [4.83, 8.21, 0.44],
  ])
  stair(s, back, 81.43, base)
  for (const x of [2.18, 6.77]) {
    const faces = bow(w, parts, x, 3.36, 85.01, top, paint)
    if (near)
      for (const f of faces) {
        for (const y of [85.62, 88.97]) {
          light(f, f.len / 2, y, f.len - 0.19, 2.12, 1, ivory)
          band(f, y - 0.39, ivory, 0.13, 0.24)
          band(f, y + 2.28, ivory, 0.23, 0.19)
        }
        band(f, top, ivory, 0.2, 0.34)
      }
  }
  if (!near) return
  cap(s, w, ivory)
  openArch(w, 2.505, 1.83, 83.69, 0.92, 84.95, ivory, paint)
  for (const x of [1.59, 3.42]) for (const y of [81.19, 83.66]) w.ledge(ivory, x, y, 0.26, 0.23, 0.25, 0.14)
  narrowDoor(w, 0.77, dark)
  overhead(garage, 1.69, 3.18, 0x41312e, 0x4d4039, 1)
  for (const [l, r] of [
    [0, 1.55],
    [3.49, w.len],
  ]) {
    const f = panel(w, l, r, 0)
    f.face('flat', paint, 0, 82.04, f.len, 2.91, 0.012)
    band(f, 82.02, ivory, 0.22, 0.19)
  }
  band(w, 84.96, ivory, 0.2, 0.31)
  light(w, 4.32, 82.67, 0.76, 1.44, 1)
  for (const x of [5.96, 7.52]) light(w, x, 82.38, 1.28, 1.93, 1, ivory, 0.8)
}

function ribbon(s: House) {
  const { w, near, top } = s,
    paint = 0xaaa99f
  const [lobby, garage] = body(s, paint, 81.32, 0x8b877e, [
    [0.22, 2.44, 0.72],
    [2.66, 6.92, 1.32],
  ])
  if (!near) return
  band(w, top, white, 0.15, 0.29)
  light(w, 4.16, 81.99, 6.33, 1.83, 4, white, 0)
  light(w, 4.16, 84.98, 6.33, 1.93, 6, white, 0.57)
  light(lobby, 0.52, 78.95, 0.85, 1.58, 1, white, 0)
  lobby.face('flat', white, 1.05, 77.89, 1.04, 2.73, 0.023)
  light(panel(lobby, 0, lobby.len, 0.049), 1.57, 78.59, 0.91, 1.61, 1, white, 0)
  // The small glazed panel faces downhill inside the garage reveal.
  // The street side of the pier carries only a plaque.
  const side = new Wall(w.b, ...point(w, 6.92, -1.32), ...point(w, 6.92, 0))
  narrowDoor(side, 0.66, 0x524d47, 0x907f6e)
  const sign = level(w, 7.27) + 1.51
  w.ledge(white, 7.27, sign, 0.3, 0.41, 0.04, 0.024)
  w.ledge(0x95776b, 7.27, sign + 0.07, 0.2, 0.055, 0.02, 0.051)
  w.ledge(0x847976, 7.27, sign - 0.07, 0.15, 0.039, 0.02, 0.051)
  const y = level(garage, 2.13)
  garage.face('flat', 0x857360, 0.05, y - 0.45, 4.16, 2.81, 0.025)
  for (let j = 0; j < 4; j++) garage.face('flat', 0xd5cabb, 0.05, y - 0.38 + j * 0.72, 4.16, 0.28, 0.046)
}

function ironwork(s: House) {
  const { w, near, parts, top } = s,
    paint = 0xd3c3a6
  body(s, paint, 80.02, paint)
  topRoom(s, -389.36, -385.88, -487.04, -484, top, 89.29)
  for (const x of [1.77, 5.38]) {
    const faces = bay(
      w,
      [
        [x - 1.34, 0],
        [x - 1.32, 0.87],
        [x + 1.32, 0.87],
        [x + 1.34, 0],
      ],
      83.62,
      top,
      paint,
      parts,
    )
    if (!near) continue
    for (const f of faces) {
      band(f, 84.02, iron, 0.064, 0.097)
      band(f, top, dark, 0.25, 0.27)
    }
    const face = faces[1]
    for (const u of [0.69, 1.95]) {
      light(face, u, 84.22, 1.12, 1.98, 1, dark, 0.7)
      for (let j = -1; j <= 1; j++) face.ledge(white, u + 0.24 * j, 85.91, 0.022, 0.5, 0.025, 0.095)
      face.ledge(white, u, 85.91, 1.01, 0.026, 0.024, 0.095)
    }
  }
  if (!near) return
  band(w, top, dark, 0.25, 0.42)
  overhead(w, 1.85, 2.9, dark, iron, 1)
  light(w, 1.82, 80.81, 2.55, 1.48, 3, dark, 0.79)
  const x = 5.48,
    y = level(w, x)
  arch(w, x, y - 0.19, 1.09, 3.94, 0.61, 0.039, white, dark)
  bars(w, x, y - 0.19, 2.14, 3.95, white)
  for (let j = -6; j <= 6; j++) {
    const dx = j * 0.15
    w.ledge(
      white,
      x + dx,
      y + 3.68 + 0.3 * Math.sqrt(1 - (dx / 1.09) ** 2),
      0.028,
      0.56 * Math.sqrt(1 - (dx / 1.09) ** 2),
      0.05,
      0.146,
    )
    if (j % 2 === 0) w.b.rod(white, w.pt(x, y + 1.83, 0.16), w.pt(x + dx, y + 2.51, 0.16), 0.038)
  }
}

function sage(s: House) {
  const { w, near, top } = s,
    paint = 0xaeb5ac,
    trim = 0xe1d4bb
  const [back] = body(s, paint, 79.92, paint, [[5.22, 7.27, 4.45]])
  stair(s, back, 77.23, iron)
  rooms(s, 1.91, 3.08, 80.35, paint, trim, [81.03])
  if (!near) return
  band(w, top, trim, 0.13, 0.29)
  band(w, top - 0.24, paint, 0.17, 0.33)
  band(w, top - 0.42, trim, 0.09, 0.25)
  band(panel(w, 0, 5.19, 0), 77.41, trim, 0.115, 0.13)
  narrowDoor(w, 0.71, trim, trim)
  overhead(w, 2.84, 2.56, 0xcfbd9f, 0xb8a389, 1)
  for (const [x, y] of [
    [1.23, 78.16],
    [2.59, 78.16],
    [5.19, 81.12],
    [6.52, 81.12],
  ])
    light(w, x, y, 1.12, 1.58, 1, trim)
  w.ledge(trim, 6.245, 79.89, 2.37, 0.17, 0.34, 0.16)
  w.ledge(0x976e4a, 6.245, 80.12, 0.32, 0.27, 0.17, 0.09)
}

function modern(s: House) {
  const { w, near, ring, parts, top } = s
  body(s, white, 77.04, 0xc9bfb1)
  const faces = bay(
    w,
    [
      [0.03, 0],
      [0.03, 0.89],
      [4.61, 0.89],
      [4.61, 0],
    ],
    77.08,
    top,
    white,
    parts,
  )
  topRoom(s, -352.19, -350.42, -487.16, -482.75, top, 88.19)
  if (!near) return
  overhead(w, w.len / 2, 4.84, white, 0xc2bcb4, 4, true)
  const side = new Wall(w.b, ...ring[ring.length - 1], ...ring[0])
  for (const y of [77.82, 80.59, 83.38]) {
    light(faces[1], 1.13, y, 2.19, y < 79 ? 1.22 : 1.99, y < 79 ? 2 : 4, dark, y < 79 ? 0.57 : 0)
    light(faces[0], 0.44, y, 0.81, y < 79 ? 1.22 : 1.99, 1, dark, 0)
    light(faces[2], 0.46, y, 0.84, 1.31, 1, dark, 0)
    for (const u of [3.77, 9.84, 14.63]) light(side, side.len - u, y, 1.34, 1.6, 2, dark, 0)
  }
}

function passage(s: House) {
  const { w, near, ring, top } = s,
    paint = 0xdec39d,
    brick = 0xa46f50
  const [back] = body(s, paint, 78.21, paint, [[4.86, 6.25, 4.35]])
  stair(s, back, 75.37, iron)
  for (const x of [1.57, 4.75]) rooms(s, x, 2.99, 78.96, paint, iron, [79.89], 0.63)
  if (!near) return
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  cladding(side, 74.17, top, 0xb19a7e)
  for (const [x, y] of [
    [3.24, 76.65],
    [7.18, 79.77],
    [10.17, 76.65],
    [12.82, 79.77],
  ])
    light(side, x, y, 1.03, 1.44, 1, iron)
  light(w, 3.08, 76.52, 3.31, 1.68, 4, dark, 0.74)
  bars(w, 3.08, 76.52, 3.19, 1.68, iron)
  const f = panel(w, 0, 4.86, 0)
  f.face('brick', 0xffe4c1, 0, 71.77, f.len, 4.25, 0.012, [0, 0, 2.68, 2.5])
  for (const u of [4.78, 6.32]) w.ledge(brick, u, 74.29, 0.19, 3.31, 0.15, 0.13)
  openArch(w, 5.555, 1.39, 75.78, 0.7, 78.21, paint, paint)
  narrowDoor(w, 0.73, 0x694333, brick)
  overhead(w, 3.03, 2.51, 0xb69f79, dark, 2, true)
  band(w, top, 0xc78559, 0.18, 0.32)
  band(w, top - 0.23, paint, 0.17, 0.27)
}

function pale(s: House) {
  const { w, near } = s,
    paint = 0xd5d4cd
  body(s, paint, 75.15, paint)
  rooms(s, 2.38, 3.58, 75.53, paint, ivory, [76.19, 79.25], 0.55)
  if (!near) return
  cap(s, w, ivory)
  narrowDoor(w, 0.59, 0xbfb9aa)
  overhead(w, 2.71, 2.49, white, 0xb9b3aa, 1, true)
  gate(w, 5.06, 1.37, 4.37, iron, iron)
  light(w, 5.03, 79.25, 0.93, 1.85, 1, white)
}

// The west end steps down against the gray house. The corner and the two
// larger rooftop enclosures have separate, higher laser profiles.
function taylor(s: House) {
  const { w, ring, base, top, parts, near } = s,
    paint = 0xd6c7af,
    under = 0x9a8169
  const side = new Wall(w.b, ...ring[ring.length - 1], ...ring[0])
  const lower = [ring[0]]
  for (const [l, r, d] of [
    [8.79, 10.93, 1.01],
    [27.92, 29.19, 0.64],
  ]) {
    lower.push(point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0))
    w.ledge(under, (l + r) / 2, 74.5, r - l, 0.05, d, -d / 2)
  }
  shell(w.b, parts, [...lower, ...ring.slice(1)], base, 74.5, under)
  shell(w.b, parts, ring, 74.5, 81.9, paint)
  shell(w.b, parts, [ring[0], [-332.24, w.z], [-332.24, -486.23], ...ring.slice(3)], 81.9, top, paint)
  topRoom(s, -332.08, -329.58, -490.9, -486.37, top, 91.97)
  topRoom(s, -315.68, -309.67, -492.97, -487.93, top, 91.97)
  topRoom(s, -314.97, -312.04, -490, -487.97, 91.97, 93.75)
  const rows = [77.83, 80.81, 83.79, 86.77]
  for (const x of [1.99, 6.81, 12.06, 20.03, 25.21]) rooms(s, x, 3.39, 77.05, paint, white, rows, 0.96)
  for (const x of [2.21, 8.3, 12.62]) rooms({ ...s, w: side }, x, 3.33, 74.58, paint, white, [74.88, ...rows], 0.91)
  if (!near) return
  const doorWall = panel(w, 8.79, 10.93, -1.01)
  const second = panel(w, 27.92, 29.19, -0.64)
  door(doorWall, 1.07, level(doorWall, 1.07), 1.67, dark, iron)
  narrowDoor(second, 0.63, under)
  overhead(side, 9.46, 3.56, 0x796756, 0x62503d, 2)
  for (const f of [
    panel(w, 0, 8.79, 0),
    panel(w, 10.93, 27.92, 0),
    panel(side, 0, 7.46, 0),
    panel(side, 11.38, side.len, 0),
  ]) {
    for (let y = 69.44; y < 74.42; y += 0.51) band(f, y, 0xc9baa0, 0.043, 0.03)
  }
  for (const f of [w, side]) band(f, 74.53, 0xae9780, 0.26, 0.24)
  w.ledge(iron, 9.86, 73.27, 3.13, 0.42, 0.5, 0.2)
  for (const x of [1.72, 4.49, 7.22, 9.62, 12.26, 14.72, 17.19, 20.32, 22.61, 25.39])
    light(w, x, 74.88, 1.27, 1.87, 2, white, 0.78)
  for (const y of rows) {
    for (const x of [4.47, 9.47, 14.87, 17.31, 22.66]) light(w, x, y, 1.01, 1.78, 1, white)
    for (const x of [5.1, 11.26]) light(side, x, y, 1.07, 1.78, 1, white)
  }
  band(panel(w, 0, 27.52, 0), top, ivory, 0.19, 0.24)
  band(side, top, ivory, 0.19, 0.24)
}
