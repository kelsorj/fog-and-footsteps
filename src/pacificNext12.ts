// Pacific north side between Octavia and Gough. Roof levels from 2023 USGS.
// Follow the city side walls and keep the upper projections above walking height.
import { urbanTrees } from './trees'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bow, ridge, shrub, volume, iron, panel, point, shell, type Part } from './houseDetails'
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
  '0007093': [16, -1562.14, 10, 11, -1582.4, -1561.05, -513.9, 80.93, apartments],
  '0015117': [22, -1552.93, 16, 17, -1559.55, -1551.83, -512.08, 78.92, stone],
  '0014515': [10, -1552.86, 1, 6, -1551.81, -1543.86, -515.6, 79.61, porch],
  '0030685': [8, -1530.17, 2, 5, -1541.16, -1530.7, -520.1, 75.73, rearHouse],
  '0006700': [14, -1517.67, 8, 9, -1529.1, -1517, -513.78, 77.87, balconies],
}
// GoProMAX3M, June 2022, Mapillary 540570874204041. The staked
// tree is still below the porch roof. The 2023 scan shows no high crown.
// Two more street views (564402318827893 and 1082282382457570)
// place its trunk opposite the gate, off the garage drive.
export function pacificNext12Tree([x, z]: Point): Point {
  return x === -1546.9 && z === -505 ? [-1550.3, -505.45] : [x, z]
}
export function pacificNext12Canopy(limits: Map<string, number>) {
  limits.set('-1550.3,-505.45', 0.5)
}
export function pacificNext12Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext12(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  if (!pacificNext12Site(lot.id)) return
  const [size, x, first, last, x1, x2, z, top, build] = plans[lot.id],
    p = lot.p
  if (p.length !== size || p[0][0] !== x) return
  // Keep all vertices beyond the surveyed front. At Gough the school
  // wall already occupies the last metre beside the projecting balconies.
  const rear = [...p.slice(last + 1), ...p.slice(0, first)]
  const ring: Point[] = [[x1, z], [x2, z], ...rear],
    parts: Part[] = []
  build({ w: new Wall(b, x1, z, x2, z), ring, parts, base: lot.base - 3, top, near, access })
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
// The two large trees grow within the private courts behind the public walk.
// Both trunks are visible across several panoramas and have no city tree here.
function tree(s: House, u: number, d: number, h: number) {
  const w = s.w,
    [x, z] = point(w, u, d)
  s.parts.push(volume(w, u, d, 0.52, 0.52, s.base, w.b.at(x, z) + 3.6))
  if (s.near) urbanTrees(w.b, [[x, z, h]])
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
function apartments(s: House) {
  const { w, ring } = s,
    wall = 0x908e8a
  const [one, two, center, east, screen] = lower(s, 71.94, wall, [
    [0.49, 3.63, 0.51],
    [4.06, 9.31, 0.53],
    [9.72, 12.08, 1.52],
    [12.52, 17.8, 0.51],
    [18.23, 20.94, 0.42],
  ])
  upper(s, 71.94, wall, ring, 79.51)
  shell(w.b, s.parts, [ring[0], ring[1], ...ring.slice(2, 5), ...ring.slice(-3)], 79.51, s.top, wall)
  for (const f of [one, two, east]) motor(f, 0x777372, 0x696564, 2.31)
  entry(center, iron, dark, 2)
  grid(screen, screen.len / 2, 68.44, screen.len, 3.27, white, dark, 13, 3)
  for (const u of [0.22, 17.89]) {
    block(s, w, u, 2.03, 0.32, 4.04, s.base, 69.41, 0x914f40)
    block(s, w, u, 2.03, 0.38, 4.04, 69.41, 69.81, 0x414e24)
  }
  tree(s, 11.43, 3.57, 12.3)
  if (!s.near) return
  for (let i = 0; i < 3; i++) {
    const y = 72.65 + 2.98 * i
    for (const m of [2.67, 8, 13.35, 18.68]) grid(w, m, y, 4.23, 1.73, white, 0x3d4649, 3)
  }
}
function stone(s: House) {
  const { w } = s,
    cream = 0xe9d2a8,
    stone = 0xb0936c
  const [foyer] = lower(s, 70.83, stone, [[5.11, 6.81, 0.66]])
  upper(s, 70.83, cream)
  const floor = 68.46
  portalSteps(foyer, floor, 1.12, s.near, s.access, [], 0xb09a7e)
  entry(foyer, iron, 0x322825, 2, floor, 2.29)
  // The white semicircle is a real opening over the inset doors.
  for (const u of [4.89, 7.03]) {
    w.ledge(white, u, 69.12, 0.44, 1.84, 0.45, 0.17)
    for (const y of [68.42, 69.93]) w.ledge(white, u, y, 0.64, 0.19, 0.52, 0.18)
  }
  for (let i = 0; i < 16; i++) {
    const v = (j: number) =>
      w.pt(5.96 + 1.076 * Math.cos((j * Math.PI) / 16), 69.92 + 1.08 * Math.sin((j * Math.PI) / 16), 0.18)
    w.b.rod(white, v(i), v(i + 1), 0.44, 'matte', 'box')
  }
  for (const y of [70.92, 74.61, 78.79]) band(w, y, white, 0.18, 0.39)
  const bay = bow(w, s.parts, 2.03, 3.63, 70.86, 74.17, cream)
  for (const f of bay) {
    band(f, 74.12, white, 0.21, 0.44)
    pane(f, f.len / 2, 71.51, f.len - 0.15, 2.03, white)
  }
  const top = panel(w, 1.56, 5.25, 0.69)
  block(s, w, 3.405, 0.34, 3.69, 0.7, 75.11, 77.77, cream)
  grid(top, top.len / 2, 75.37, 3.51, 2.12, white, 0x434047, 4)
  for (const y of [75.11, 77.77]) band(top, y, white, 0.24, 0.38)
  pane(w, 6.18, 75.27, 1.23, 2.01, white)
  pane(w, 5.95, 72.01, 2.1, 1.38, white, 3)
  for (const y of [71.93, 73.51]) w.ledge(white, 5.95, y, 2.52, 0.19, 0.46, 0.21)
  for (const u of [4.82, 7.08]) w.ledge(white, u, 72.72, 0.12, 1.64, 0.26, 0.12)
  for (let i = 0; i < 5; i++) top.ledge(white, 0.075 + i * 0.885, 76.4, 0.12, 2.28, 0.18, 0.09)
  top.ledge(white, top.len / 2, 77.14, 3.6, 0.12, 0.13, 0.12)
  if (!s.near) return
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 6; j++) {
      const u = 0.12 + j * 0.75 + (i % 2) * 0.3
      w.ledge(i % 2 === j % 2 ? 0xb79872 : 0xc7aa81, u + 0.35, 68.38 + 0.36 * i, 0.71, 0.318, 0.088, 0.07)
    }
  for (let i = 0.17; i < w.len; i += 0.26) w.ledge(white, i, 78.56, 0.12, 0.23, 0.29, 0.13)
  for (const u of [1.87, 2.9, 3.93, 4.96]) w.ledge(white, u, 74.93, 0.14, 0.37, 0.67, 0.36)
  shrub(w, 0.55, 1.16, 2.53)
}
function porch(s: House) {
  const { w } = s,
    fac = 0x736f73,
    t = 0xffedce
  const [door, garage] = lower(s, 74.46, fac, [
    [0.55, 2.66, 0.78],
    [3.87, 7.27, 0.32],
  ])
  upper(s, 74.46, fac)
  const landing = 70.81,
    run = 5.54
  portalSteps(door, landing, run, s.near, s.access, [0.09, door.len - 0.09], 0x554944)
  entry(door, 0x5b2a23, 0xa13627, 1, landing, 2.57)
  grid(door, 1.055, 73.3, 2.04, 0.48, t, dark, 2)
  motor(garage, t, 0xaba79a)
  grid(garage, garage.len / 2, 69.71, garage.len - 0.13, 0.54, t, glass, 3)
  for (const u of [0.36, 2.87]) {
    w.b.rod(t, w.pt(u, 71.48, -0.33), w.pt(u, 68.76, 4.78), 0.23, 'matte', 'box')
    w.ledge(t, u, 72.55, 0.23, 3.76, 1.9, 0.05)
    for (const y of [70.89, 73.96]) w.ledge(t, u, y, 0.44, 0.26, 2.15, 0.05)
  }
  // The June 2022 view shows the gate shut across the stair but
  // the drive beside it open. Preserve the gate as the public stop.
  fence(s, 0.04, 3.12, 4.94, 1.31, iron)
  block(s, w, 3.43, 3.29, 0.56, 2.88, s.base, 68.78, 0x625950)
  if (s.near) shrub(w, 3.43, 3.64, 1.25)
  for (const y of [70.88, 74.58, 79.46]) band(w, y, t, 0.205, 0.4)
  const faces = bow(w, s.parts, 5.43, 4.11, 70.83, 79.5, fac)
  for (const f of faces) {
    for (const y of [71.22, 74.51, 78.73, 79.55]) band(f, y, t, 0.19, 0.22)
    for (const y of [71.39, 75.25]) pane(f, f.len / 2, y, f.len - 0.15, 2.62, t)
  }
  pane(w, 1.64, 75.3, 1.2, 2.57, t)
  for (const u of [0.48, 2.8]) w.ledge(t, u, 76.81, 0.44, 3.72, 0.12, 0.066)
  for (const u of [3.61, 4.23, 6.63, 7.25]) {
    w.ledge(t, u, 76.76, 0.12, 3.75, 0.15, 0.8)
    w.ledge(t, u, 72.8, 0.12, 2.92, 0.15, 0.8)
  }
  for (const u of [0.61, 2.59]) w.ledge(t, u, 72.55, 0.12, 3.67, 0.16, 0.13)
  w.ledge(t, 1.61, 74.44, 3.08, 0.24, 1.2, 0.57)
  const cap = panel(w, 2.95, 7.88, 0.81)
  ridge(cap, 0, cap.len, 79.58, 81.61, 4.98, 0x755949, fac, false)
  ridge(panel(w, 0, w.len, -3.08), 0.05, w.len - 0.08, 79.59, 83.66, 17.82, 0x775948, fac, false)
  grid(panel(cap, 0, cap.len, 0.19), cap.len / 2, 79.82, 1.71, 0.89, t, glass, 2)
  for (const u of [1.61, 5.42]) {
    w.ledge(t, u, 74.56, 2.8, 0.1, 0.95, 0.48)
    const a = w.pt(u - 1.37, 74.62, 0.92),
      b = w.pt(u, 75.19, 0.92),
      c = w.pt(u + 1.37, 74.62, 0.92)
    w.b.triangle('flat', 0xcbb998, a, b, c)
    w.b.rod(t, a, b, 0.102)
    w.b.rod(t, b, c, 0.102)
  }
  if (s.near) for (let u = 0.2; u < w.len; u += 0.29) w.ledge(t, u, 79.19, 0.095, 0.32, 0.24, 0.158)
}
// The garage roof at 68.64 is in front of the house. The high
// ridge only starts behind that deck, at z -520.
function rearHouse(s: House) {
  const { w } = s,
    t = 0xe6dccb,
    fac = 0x9d9d93
  shell(w.b, s.parts, s.ring, s.base, s.top, fac)
  ridge(w, 1.59, 10.37, s.top, 79.56, 13.48, 0x5d5857, fac, false)
  grid(panel(w, 0, w.len, 0.19), 6.06, 76.11, 3.43, 1.39, t, glass, 2)
  w.ledge(t, 6.06, 76.11, 3.74, 0.13, 0.43, 0.15)
  w.ledge(t, 6.06, 77.57, 3.74, 0.13, 0.43, 0.15)
  for (const u of [4.38, 6.06, 7.74]) w.ledge(t, u, 76.8, 0.14, 1.36, 0.18, 0.24)
  pane(w, 3.46, 72.91, 1.5, 2.12, t)
  pane(w, 6.46, 73.61, 0.91, 1.48, t)
  grid(w, 4.33, 69.13, 4.2, 2.13, t, glass, 4, 2)
  for (const y of [68.97, 71.76, 75.62]) band(w, y, t, 0.2, 0.33)
  const garage = panel(w, 1.15, 7.43, 5.47)
  block(s, w, 4.29, 2.735, 6.28, 5.47, s.base, 68.64, 0xbcb2a6)
  grid(garage, 3.14, 65.97, 5.87, 2.52, 0x91877a, 0x595450, 4, 4)
  for (const u of [1.2, 7.24]) block(s, w, u, 7.84, 0.21, 4.71, s.base, 67.68, 0xad9f89)
  if (s.near) for (let u = 1.3; u < 7.35; u += 0.34) w.ledge(t, u, 71.52, 0.105, 0.36, 0.42, 0.21)
  tree(s, 9.21, 9.21, 4.92)
}
function balconies(s: House) {
  const { w, ring } = s,
    c = 0xa17964,
    pale = 0x8eabbc
  // Leave the west car passage open under the blue balconies. The
  // far edge of its court is visible through the opening in the photo.
  const passageWidth = 4.92
  const east: Point[] = [point(w, passageWidth, 0), ...ring.slice(1, 7), [-1524.18, -553.083]]
  shell(w.b, s.parts, east, s.base, 69.35, 0x755749)
  for (const d of [0.38, 7.4, 13.61, 20.8])
    block(s, w, d === 13.61 ? 2.28 : 0.37, -d, 0.215, 0.23, s.base, 69.35, 0xcdbda4)
  upper(s, 69.35, c)
  w.ledge(0x897973, 2.68, 69.36, 4.51, 0.07, 38.96, -19.48)
  for (let j = 0; j < 3; j++) {
    const floor = 69.35 + j * 2.84
    for (const [l, r] of [
      [0, 5.26],
      [7.79, w.len],
    ]) {
      const m = (l + r) / 2
      w.ledge(pale, m, floor + 0.67, r - l, 1.36, 0.14, 1.23)
      w.ledge(pale, m, floor, r - l, 0.138, 1.3, 0.616)
      for (const u of [l + 0.04, r - 0.04]) w.ledge(pale, u, floor + 0.67, 0.08, 1.35, 1.2, 0.64)
      grid(w, m, floor + 0.18, r - l - 0.54, 2.35, 0x8a7a74, 0x353334, 3)
    }
    if (s.near) for (let k = 0; k < 8; k++) w.ledge(0x8e6355, 6.5, floor + 0.27 + k * 0.326, 2.32, 0.032, 0.08, 0.049)
  }
  band(w, s.top, 0x686762, 0.18, 1.42)
  fence(s, 5.34, 11.4, 3.56, 1.16, white)
  for (const u of [5.34, 11.4]) {
    const end = grade(w, u) + 1.16
    s.parts.push(volume(w, u, 1.79, 0.09, 3.58, s.base, end))
    for (let i = 0.14; i < 3.5; i += 0.24) w.ledge(white, u, end - 0.58, 0.049, 1.16, 0.106, i)
    for (const v of [0.17, 0.96]) w.ledge(white, u, end - v, 0.074, 0.054, 3.58, 1.79)
  }
  if (s.near) for (const u of [6.13, 7.43, 10.08]) shrub(w, u, 1.36, 1.17)
  tree(s, 9.02, 2.78, 8.93)
}
