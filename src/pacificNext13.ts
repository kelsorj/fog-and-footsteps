// Pacific north side between Laguna and Octavia. Roof levels from 2023 USGS.
// Follow the city side walls and keep the upper projections above walking height.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import {
  arch,
  bay,
  bow,
  hip,
  archedLight,
  roundel,
  ridge,
  shrub,
  volume,
  railing,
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
  '0003430': [5, -1751.42, 0, 1, -1750.25, -1729.65, -511.6, 98.76, laguna],
  '0006554': [19, -1709.52, 6, 14, -1722.44, -1708.34, -511.48, 97.3, pointed],
  '0004086': [14, -1709.84, 0, 3, -1708.32, -1687.38, -510.53, 87.28, balconies],
  '0006331': [27, -1667.5, 12, 26, -1687.36, -1666.41, -513.93, 85.28, garden],
  '0004918': [16, -1647.96, 10, 11, -1666.39, -1646.62, -514.88, 83.58, tower],
  '0009745': [9, -1647.97, 0, 1, -1646.6, -1634.35, -510.79, 83.47, glassFront],
  '0024509': [12, -1635.16, 0, 3, -1634.29, -1625.1, -513.09, 80.69, octavia],
}
export function pacificNext13Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext13(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext13Site(lot.id)) return
  const [size, x, first, last, x1, x2, z, top, build] = plans[lot.id],
    p = lot.p
  if (p.length !== size || p[0][0] !== x) return

  // Retain rear courtyards and shared lot boundaries. Taper the surveyed
  // street walls back to the parcel line behind the first rooms.
  const rear: Point[] = [...p.slice(last + 1), ...p.slice(0, first)]
  if (build === laguna) rear.push([x1, -546])
  if (build === pointed) rear.unshift([x2, -517.5], [-1709.61, -523.5])
  if (build === balconies) rear.push([x1, -517.5])
  if (build === tower) rear.unshift([x2, -518], [-1648.12, -525.29])
  if (build === glassFront) rear.push([x1, -518])
  const ring: Point[] = [[x1, z], [x2, z], ...rear],
    parts: Part[] = []
  build({ w: new Wall(b, x1, z, x2, z), ring, parts, base: lot.base - 3, top, near, access, owned })
  return recordProfile(lot, parts)
}
const white = 0xf2eee5,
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
function pane(w: Wall, u: number, y: number, width: number, height: number, trim: number, count = 1) {
  grid(w, u, y, width, height, trim, glass, count, 2)
  w.ledge(trim, u, y, width + 0.15, 0.105, 0.15, 0.065)
}
function motor(w: Wall, trim: number, c: number, height = 2.43) {
  grid(w, w.len / 2, grade(w) - 0.25, w.len, height + 0.25, trim, c, 4, 5)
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
function fence(s: House, l: number, r: number, out: number, h: number, c: number) {
  const w = s.w,
    m = (l + r) / 2,
    y = grade(w, m)
  s.parts.push(volume(w, m, out, r - l, 0.09, s.base, y + h))
  for (const v of [0.19, h - 0.14]) w.ledge(c, m, y + v, r - l, 0.054, 0.074, out)
  for (let u = l; u <= r + 0.001; u += c === iron ? 0.14 : 0.24)
    w.ledge(c, u, y + h / 2, c === iron ? 0.032 : 0.106, h, 0.049, out)
}
function planter(s: House, l: number, r: number, d: number, h: number, paint: number, inset = 0.44) {
  const { w } = s,
    mid = (l + r) / 2,
    y = grade(w, mid) + h
  block(s, w, mid, d / 2, r - l, d, s.base, y, paint)
  if (s.near) for (let u = l + inset; u < r - inset; u += 1.06) shrub(w, u, d * 0.6, h + 0.92)
}
function stack(
  s: House,
  w: Wall,
  u: number,
  width: number,
  bottom: number,
  paint: number,
  rows: number,
  pitch: number,
  trim = white,
  arched = false,
) {
  const faces = bow(w, s.parts, u, width, bottom, s.top, paint)
  if (!s.near) return
  for (const f of faces) {
    band(f, bottom + 0.12, trim, 0.2, 0.17)
    if (arched) {
      archedLight(f, f.len / 2, bottom + 0.47, Math.min(f.len - 0.15, 1.05), trim)
      band(f, bottom + 3.02, trim, 0.17, 0.23)
    }
    for (let i = arched ? 1 : 0; i < rows; i++)
      pane(f, f.len / 2, bottom + 0.49 + i * pitch, f.len - 0.17, 2.04, trim, f.len > 1.8 ? 2 : 1)
    band(f, s.top, trim, 0.32, 0.37)
  }
}
// 2090 Pacific. The west wall is fixed by the scan at -1750.25. Place the
// three garage sills separately on Laguna's grade below the projecting bays.
function laguna(s: House) {
  const { w, ring } = s,
    c = 0x96968c,
    t = 0xe0daca
  const side = new Wall(w.b, ...ring[ring.length - 1], ...ring[0])
  const doors = cuts(side, 78.4, c, [
    [13.13, 16.27, 0.71],
    [20.39, 23.51, 0.78],
    [28.26, 33.25, 0.71],
  ])
  const foyer = cuts(w, 78.4, c, [[8.8, 11.25, 0.64]])
  shell(w.b, s.parts, [ring[0], ...foyer.path, ...ring.slice(1), ...doors.path], s.base, 78.4, 0x87847b)
  upper(s, 78.4, c)
  for (const f of doors.walls) motor(f, 0x818078, 0x75756c, 2.25)
  entry(foyer.walls[0], iron, 0x252422, 2, grade(foyer.walls[0]), 2.66)
  for (const f of [w, side]) {
    band(f, 81.76, t, 0.46, 0.32)
    band(f, 82.18, t, 0.11, 0.41)
    band(f, 98.5, t, 0.36, 0.49)
  }
  for (const u of [2.32, 6.29, 13.76, 18.14]) stack(s, w, u, 3.19, 78.42, c, 6, 3.32, t)
  for (const u of [3.71, 7.9, 13.52, 17.74, 25.42, 31.4]) stack(s, side, u, 2.92, 78.43, c, 6, 3.32, t)
  for (const u of [5.6, 21.93]) if (s.near) escape(side, u, 78.57, 3.32, 6, t, 1.11, 2.28)
  for (const f of [w, side]) {
    const v = volume(f, f.len / 2, -0.13, f.len, 0.27, 98.76, 100.92)
    shell(f.b, s.parts, v.p, v.base, v.top, c, t)
  }
  planter(s, 0.18, 8.54, 2.31, 0.45, 0x8c806f)
  planter(s, 11.52, 20.4, 2.31, 0.45, 0x8c806f)
  for (const u of [8.67, 11.38]) s.parts.push(volume(w, u, 6.01, 0.079, 0.079, s.base, 78.65))
  // The east return is visible from the neighboring pointed entrance.
  // Lidar on the strip between the two buildings reaches 83–84 m under
  // the tree canopy. Both dated views show a planted court in this gap.
  const east = new Wall(w.b, ...ring[1], ...ring[2])
  for (const u of [2.31, 11.97]) stack(s, east, u, 3.33, 78.42, c, 6, 3.32, t)
  for (const y of [81.76, 82.18, 98.5]) band(east, y, t, 0.21, 0.31)
  block(s, w, 23.98, -1.1, 0.39, 0.39, s.base, 81.47, 0x534537)
  if (s.near) {
    for (let i = 0; i < 6; i++) for (const u of [5.64, 7.97]) pane(east, u, 78.95 + 3.32 * i, 1.27, 2.02, t)
    for (let i = 0; i < 9; i++) {
      const a = 0.71 * i
      w.b.solid(
        'crown',
        i % 2 ? 0x344225 : 0x445134,
        ...w.pt(23.98 + 1.25 * Math.cos(a), 81.16 + 0.85 * Math.cos(2 * a), -1.11 + 1.32 * Math.sin(a)),
        3.3,
        4.16,
        3.16,
      )
    }
    for (const u of [21.31, 22.48, 23.65, 24.82, 25.99, 27.06]) shrub(w, u, 0.8, 1.53)
  }
  // Barrel canopy ends between the existing two pavement trees.
  const green = 0x0f453b,
    mid = 10.025,
    d = 6.14
  const arc = (j: number, v: number) =>
    w.pt(mid - 1.41 * Math.cos((j * Math.PI) / 16), 78.92 + 0.87 * Math.sin((j * Math.PI) / 16), v)
  w.ledge(green, mid, 78.75, 2.82, 0.36, d, d / 2)
  for (let i = 0; i < 16; i++) {
    w.b.quad('flat', green, arc(i, 0), arc(i, d), arc(i + 1, d), arc(i + 1, 0))
    w.b.triangle('flat', green, w.pt(mid, 78.91, d), arc(i + 1, d), arc(i, d))
  }
  if (!s.near) return
  for (const u of [8.67, 11.38]) w.ledge(0x60523b, u, 77.13, 0.079, 3.14, 0.079, d - 0.13)
  for (const u of [3.71, 7.9, 13.52, 17.74, 25.42, 31.4]) {
    for (let j = 0; j < 5; j++)
      side.ledge(t, u, 78.36 - 0.17 * j, 2.93 - 0.44 * j, 0.19, 0.78 - 0.116 * j, 0.34 - 0.058 * j)
  }
  sign(w, s.owned, '2090', '#eee9da', mid, 78.64, 4.04, 0.46, d + 0.024)
  for (const u of [8.93, 11.08]) for (let i = 0; i < 6; i++) pane(w, u, 78.95 + 3.32 * i, 1.16, 2.02, t)
  for (const u of [5.6, 21.93, 28.37]) for (let i = 0; i < 6; i++) pane(side, u, 78.95 + 3.32 * i, 1.28, 2.02, t)
  for (const u of [3.71, 7.9, 17.74])
    for (const dx of [-0.39, 0.39]) arch(side, u + dx, 76.22, 0.29, 1.41, 0.31, 0.07, t, glass)
}
// Use the two August 2021 sources before the temporary painting scaffold.
function pointed(s: House) {
  const { w } = s,
    c = 0xdbcbb8,
    t = 0xf4eadb
  const [west, gate, east] = lower(s, 77.84, c, [
    [0.74, 3.96, 0.53],
    [5.46, 8.64, 1.28],
    [10.14, 13.36, 0.51],
  ])
  upper(s, 77.84, c)
  for (const g of [west, east]) motor(g, iron, 0x242425)
  entry(gate, 0x3b302a, 0x19191a, 2, grade(gate), 2.93)
  const mid = 7.05
  for (const u of [2.35, 11.75]) {
    stack(s, w, u, 4.22, 77.88, c, 6, 3.24, t, true)
  }
  for (const u of [4.69, 9.41]) {
    block(s, w, u, 1.12, 0.86, 2.24, s.base, 75.46, 0xbca993)
    w.ledge(0x253420, u, 76.79, 1.06, 2.76, 1.47, 1.36)
    if (s.near) shrub(w, u, 1.25, 3.28)
  }
  for (const u of [5.32, 8.78]) {
    w.ledge(t, u, 76.29, 0.38, 3.31, 0.66, 0.27)
    for (const y of [75.12, 77.79]) w.ledge(t, u, y, 0.6, 0.27, 0.89, 0.35)
  }
  arch(w, mid, 77.84, 1.63, 0.21, 2.22, 0.072, t, 0x1b1819, true)
  w.ledge(c, mid, 80.81, 5.31, 0.98, 1.09, 0.54)
  for (const y of [80.33, 81.29]) w.ledge(t, mid, y, 5.58, 0.17, 1.24, 0.58)
  for (const u of [4.6, 5.17, 8.93, 9.5]) w.ledge(t, u, 80.81, 0.16, 0.95, 0.17, 1.1)
  band(w, 97.25, t, 0.38, 0.47)
  if (!s.near) return
  for (let i = 0; i < 5; i++) for (const u of [5.94, 8.16]) pane(w, u, 81.66 + i * 3.24, 1.45, 2.06, t)
  escape(w, mid, 81.31, 3.24, 5, t, 1.17, 3.91)
  for (const u of [2.35, 11.75]) for (const j of [-1, 1]) w.ledge(t, u + j * 1.86, 76.37, 0.31, 3.05, 0.48, 0.21)
}
function balconies(s: House) {
  const { w } = s,
    c = 0xc19978,
    trim = 0xe2cfb7
  const [west, entryway, east] = lower(s, 77.21, 0x837365, [
    [0.79, 5.42, 0.69],
    [6.27, 14.24, 2.03],
    [15.11, 20.03, 0.68],
  ])
  for (const f of [west, east]) motor(f, 0xbeb1a1, 0xb5a58f)
  grid(entryway, entryway.len / 2, grade(entryway) - 0.28, entryway.len, 3.01, iron, 0x1d1c1c, 4)
  entry(panel(entryway, 1.1, 2.91, 0.075), 0x38322e, 0x2a2420, 2, grade(entryway), 2.71)
  upper(s, 77.21, c)
  for (const u of [5.84, 10.31, 14.67]) planter(s, u - 0.57, u + 0.57, 1.51, 0.56, 0x9e7159)
  for (const u of [3.64, 17.84]) w.ledge(trim, u, 82.31, 5.78, 10.03, 0.13, 0.057)
  for (let i = 0; i < 3; i++) {
    const y = 77.21 + i * 3.26
    for (const u of [2.96, 18.32]) {
      w.ledge(trim, u, y, 5.1, 0.18, 1.34, 0.64)
      grid(panel(w, 0, w.len, 0.14), u, y + 0.14, 4.02, 2.28, white, glass, 3)
      if (s.near) railing(w, u, y + 0.08, 5.04, 1.29, iron)
    }
    if (s.near) {
      pane(w, 7.09, y + 0.69, 2.03, 1.66, white, 2)
      pane(w, 11.81, y + 0.84, 1.87, 1.24, white, 2)
      pane(panel(w, 0, w.len, 0.15), 14.34, y + 0.49, 1.08, 1.88, white)
    }
  }
  band(w, 77.21, white, 0.19, 0.39)
  band(w, s.top, trim, 0.23, 1.24)
  if (s.near) escape(w, 6.28, 77.26, 3.26, 3, iron, 1.55, 3.98)
}
// Four bay stacks survive in the footprint and laser returns. Only the
// garden steps and the eastern shutter are clear through the street trees.
function garden(s: House) {
  const { w } = s,
    c = 0xe8d9bf
  const [door, shutter] = lower(s, 76.51, c, [
    [9.57, 11.34, 0.88],
    [16.91, 20.71, 1.19],
  ])
  upper(s, 76.51, c)
  const floor = 73.96
  portalSteps(door, floor, 3.16, s.near, s.access, [0.04, door.len - 0.04], 0x9b9288)
  entry(door, 0x77563d, 0x2f2726, 1, floor)
  motor(shutter, 0x58504a, 0x433b37, 2.44)
  for (let j = 1; j < 12; j++) shutter.face('flat', iron, 0, grade(shutter) + 0.195 * j, shutter.len, 0.029, 0.092)
  for (const m of [2.38, 7.61, 13.39, 18.5]) {
    stack(s, w, m, 3.66, 76.51, c, 3, 2.94)
    if (m < 16) pane(w, m, 74.27, 2.23, 1.64, white, 2)
  }
  for (const [a, b] of [
    [0.12, 9.39],
    [11.52, 16.57],
  ])
    planter(s, a, b, 3.63, 0.52, 0xa59886, 0.9)
  for (const u of [16.67, 20.82]) block(s, w, u, 1.81, 0.2, 3.62, s.base, 74.67, 0x938b7e)
  band(w, s.top, white, 0.21, 0.41)
}
function gallery(
  w: Wall,
  l: number,
  r: number,
  y: number,
  d: number,
  c: number,
  t: number,
  near: boolean,
  cols: number,
) {
  const m = (l + r) / 2
  w.ledge(c, m, y, r - l, 0.18, d, d / 2)
  grid(w, m, y + 0.14, r - l - 0.36, 2.34, t, 0x65707a, cols)
  for (const h of [0.19, 0.94]) w.ledge(iron, m, y + h, r - l - 0.04, 0.045, 0.048, d - 0.06)
  if (near) {
    for (let u = l + 0.08; u < r; u += 1.29) w.ledge(iron, u, y + 0.49, 0.039, 0.95, 0.051, d - 0.061)
    for (let i = 1; i < 5; i++) w.ledge(iron, m, y + 0.19 + i * 0.15, r - l - 0.04, 0.023, 0.038, d - 0.059)
  }
}
function tower(s: House) {
  const { w, ring } = s,
    c = 0x80897c,
    t = 0x8c9381
  const [drive, door] = lower(s, 75.13, 0x5d6459, [
    [0.41, 5.17, 2.96],
    [5.46, 7.83, 1.26],
  ])
  grid(drive, drive.len / 2, grade(drive) - 0.23, drive.len, 2.91, iron, 0x21201f)
  entry(door, 0x8b8577, 0x394043, 2, grade(door), 2.55)
  if (s.near)
    for (const y of [72.59, 72.8, 73.01]) w.b.rod(iron, w.pt(5.32, y + 0.19, -0.3), w.pt(5.32, y, 4.87), 0.037)
  upper(s, 75.13, c)
  shell(w.b, s.parts, ring.slice(6, 16), 83.58, 85.01, c)
  // A short, open driveway under the western balcony, separated by a
  // sloping handrail from the walk to the glazed entrance.
  w.ledge(t, 4.1, 75.11, 8.23, 0.12, 3.65, 1.82)
  w.b.rod(iron, w.pt(5.32, 73.44, -0.3), w.pt(5.32, 73.22, 4.87), 0.063)
  for (let i = 0; i < 6; i++) w.ledge(iron, 5.32, 72.86, 0.037, 1.04, 0.055, i * 0.96)
  s.parts.push(volume(w, 5.32, 2.36, 0.062, 4.98, s.base, 73.43))
  for (let i = 0; i < 3; i++) {
    const y = 75.19 + 2.79 * i
    gallery(w, 0.1, 7.64, y, 1.34, c, iron, s.near, 5)
    gallery(w, 11.41, w.len - 0.1, y, 1.31, c, iron, s.near, 5)
  }
  band(w, s.top, t, 0.21, 1.48)
  block(s, w, 15.38, 1.59, 8.64, 3.18, s.base, 75.39, t)
  const deck = panel(w, 11.06, 19.7, 3.18)
  for (const x of [2.14, 5.73]) grid(deck, x, 73.88, 2.39, 0.64, c, glass, 2)
  band(deck, 75.47, c, 0.24, 0.37)
  block(s, w, 13.82, 5.75, 11.79, 0.132, s.base, 73.98, 0x9ca38f)
  block(s, w, 7.98, 2.86, 0.14, 5.67, s.base, 73.98, c)
  if (s.near)
    for (let u = 8.26; u < 19.69; u += 0.87)
      for (let j = 0; j < 6; j++) w.face('flat', iron, u, 72.18 + 0.312 * j, 0.059, 0.17, 5.83)
  // Stair projection. The opening at its crest is sky through a screen.
  const m = 9.51,
    d = 1.73,
    mid = 84.33
  block(s, w, m, d / 2, 3.58, d, s.base, 83.24, c)
  const face = panel(w, 7.72, 11.3, d)
  for (let i = 0; i < 3; i++) grid(face, 3.12, 75.13 + 2.79 * i, 0.43, 2.42, c, 0x303436, 1, 3)
  for (let i = 0; i < 24; i++) {
    const pt = (j: number, inner: boolean) => {
      const a = (Math.PI * j) / 12,
        x = Math.cos(a),
        y = Math.sin(a),
        f = 1 / Math.max(Math.abs(x), Math.abs(y))
      return w.pt(m + x * (inner ? 0.64 : 1.79 * f), mid + y * (inner ? 0.64 : 1.09 * f), d)
    }
    w.b.quad('flat', c, pt(i, false), pt(i + 1, false), pt(i + 1, true), pt(i, true))
  }
  block(s, w, m, d - 0.14, 3.92, 0.92, 85.42, 85.62, t)
}
function glassFront(s: House) {
  const { w, ring } = s,
    c = 0x83888a,
    t = 0xdad6cc
  const [drive, foyer] = lower(s, 74.47, 0x686561, [
    [0.34, 4.04, 2.43],
    [4.51, 9.34, 1.32],
  ])
  grid(drive, drive.len / 2, grade(drive) - 0.3, drive.len, 3.01, iron, 0x1f1e1e)
  grid(foyer, 1.61, grade(foyer) - 0.12, 3.17, 2.96, t, glass, 3)
  entry(panel(foyer, 3.16, 4.63, 0.032), t, 0x795234, 1, grade(foyer), 2.76)
  upper(s, 74.47, c)
  shell(w.b, s.parts, ring.slice(2, 6), s.top, 83.77, c)
  for (let i = 0; i < 3; i++) {
    const y = 74.52 + i * 2.97
    gallery(w, 0.06, 9.45, y, 0.98, t, t, s.near, 8)
    pane(w, 10.73, y + 0.29, 1.77, 2.29, t, 2)
  }
  band(w, s.top, c, 0.19, 1.19)
  if (s.near) escape(w, 5.52, 74.62, 2.97, 3, 0xbabab1, 1.24, 1.06)
  // The small red tree is rooted in the raised private bed.
  block(s, w, 5.79, 0.81, 3.21, 1.62, s.base, 71.86, 0x746758)
  w.ledge(0x394026, 5.79, 72.27, 3.21, 0.72, 1.62, 0.81)
  if (s.near) {
    w.ledge(0x604635, 5.78, 73.17, 0.17, 2.74, 0.15, 0.94)
    for (let i = 0; i < 8; i++)
      w.b.solid(
        'crown',
        i % 2 ? 0x583b32 : 0x6b4937,
        ...w.pt(5.81 + 1.09 * Math.cos(i * 0.82), 74.38 + 0.53 * Math.cos(i * 1.98), 1.22 + 0.69 * Math.sin(i * 0.82)),
        2.34,
        2.06,
        2.38,
      )
  }
}
function octavia(s: House) {
  const { w, ring } = s,
    c = 0x9d9d78,
    t = 0xf1e2c3,
    roof = 0x564f4b
  const [door] = lower(s, 75.53, c, [[1.12, 3.82, 0.58]])
  upper(s, 75.53, c)
  portalSteps(door, 72.05, 3.64, s.near, s.access, [], 0x9a897c)
  entry(door, 0x523a2a, 0x32221e, 2, 72.05, 2.93)
  const m = 7.29
  const curve: Point[] = [[m - 1.72, -0.06]]
  for (let j = 0; j <= 5; j++)
    curve.push([m - 1.72 * Math.cos((Math.PI * j) / 5), 0.16 + 1.27 * Math.sin((Math.PI * j) / 5)])
  curve.push([m + 1.72, -0.06])
  const faces = bay(w, curve, 71.34, s.top, c, s.parts).slice(1, -1)
  hip(w, w.len, 21.2, s.top, 2.91, roof)
  for (const f of [w, ...faces]) {
    for (const y of [71.72, 75.37, 75.81, 79.37, 80.44, 80.68]) band(f, y, t, y === 80.44 ? 0.26 : 0.11, 0.24)
    if (s.near) for (let u = 0.12; u < f.len; u += 0.29) f.ledge(t, u, 80.22, 0.098, 0.31, 0.37, 0.147)
  }
  for (const f of faces) {
    for (const y of [72.14, 76.38]) pane(f, f.len / 2, y, f.len - 0.09, 2.55, t)
    w.b.triangle('flat', roof, f.pt(0, s.top), f.pt(f.len, s.top), w.pt(m, 82.16, -0.27))
  }
  for (const u of [0.67, 1.17, 3.84, 4.34]) {
    block(s, w, u, 1.81, 0.28, 0.28, s.base, 75.52, t)
    for (const y of [72, 75.31]) w.ledge(t, u, y, 0.43, 0.26, 0.43, 1.81)
  }
  block(s, w, 2.55, 0.98, 4.96, 2.01, 75.42, 75.72, t)
  railing(w, 2.55, 75.73, 4.88, 1.98, t)
  pane(w, 2.42, 76.59, 1.22, 2.02, t)
  roundel(w, 4.63, 77.79, 0.54, 16, 0.13)
  if (s.near)
    for (let j = 0; j < 4; j++)
      w.ledge(
        t,
        4.63 + 0.75 * Math.cos((j * Math.PI) / 2),
        77.79 + 0.75 * Math.sin((j * Math.PI) / 2),
        0.22,
        0.22,
        0.25,
        0.15,
      )
  const dormer = panel(w, 3.33, 5.68, -0.42)
  block(s, w, 4.505, -1.94, 2.35, 3.04, 80.71, 82.57, t)
  ridge(dormer, 0, 2.35, 82.57, 83.61, 3.05, roof, t, false)
  grid(dormer, 1.175, 80.87, 2.08, 1.48, t, 0x282631, 2)
  fence(s, 0.16, 4.58, 3.52, 1.25, iron)
  planter(s, 4.61, 9.04, 3.25, 0.51, 0x8b7766)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const y of [71.71, 75.58, 79.41, 80.54]) band(side, y, t, 0.16, 0.24)
  // The Octavia side is scaffolded. Use the three broad groups that
  // show through the mesh without reproducing the temporary supports.
  const flank = new Wall(w.b, ...ring[3], ...ring[4])
  grid(flank, 2.41, grade(flank, 2.41) - 0.3, 3.51, 2.75, c, 0x807956, 4, 4)
  const rear = new Wall(w.b, ...ring[5], ...ring[6])
  for (const f of [flank, rear]) for (const y of [71.71, 75.58, 79.41, 80.54]) band(f, y, t, 0.16, 0.24)
  if (s.near) {
    for (const y of [72.22, 76.36]) {
      pane(side, 2.72, y, 1.44, 2.48, t)
      pane(side, 5.74, y, 2.09, 2.48, t, 2)
      pane(flank, 2.36, y, 3.52, 2.48, t, 3)
      pane(rear, 3.14, y, 3.45, 2.48, t, 3)
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      w.ledge(t, 4.63 + Math.cos(a) * 0.27, 77.79 + Math.sin(a) * 0.27, 0.12, 0.12, 0.11, 0.22)
    }
  }
  // A narrow evergreen in the side bed separates the two entrances.
  block(s, w, 0.36, 2.62, 0.38, 0.39, s.base, 76.82, 0x51432f)
  if (s.near)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 5; i++) {
        const a = 1.257 * i + 2 * j,
          r = 1.04 - j * 0.22
        w.b.solid(
          'crown',
          i % 2 ? 0x2c3724 : 0x28311f,
          ...w.pt(0.36 + r * Math.cos(a), 74.6 + j * 1.33 + 0.4 * Math.sin(a), 2.62 + r * Math.sin(a)),
          1.66,
          3.85,
          1.54,
        )
      }
}
