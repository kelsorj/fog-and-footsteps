// Pacific north side between Buchanan and Laguna. Roof levels from 2023 USGS.
// Follow the city side walls and keep the upper projections above walking height.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, bow, shrub, volume, railing, iron, panel, point, shell, type Part } from './houseDetails'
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
  '0024409': [15, -1868.85, 6, 11, -1875.83, -1867.63, -512.02, 92.05, columns],
  '0016797': [16, -1856.25, 9, 12, -1863.98, -1856.18, -511.33, 90.51, terraces],
  '0040898': [13, -1848.35, 4, 10, -1855.05, -1845.34, -508.76, 91.12, whiteBays],
  '0014318': [10, -1836.23, 6, 7, -1843.65, -1834.64, -511.4, 89.51, rose],
  '0004179': [15, -1814.56, 10, 11, -1834.01, -1813.38, -508.85, 100.7, brick],
  '0003489': [23, -1814.61, 0, 12, -1813.35, -1791.84, -508.74, 93.65, galleries],
  '0004287': [6, -1772.46, 4, 5, -1787.78, -1771.1, -508.74, 118.54, laguna],
  '0051660': [8, -1898.16, 1, 6, -1897.04, -1878.92, -508.84, 91.51, buchanan],
}
export function pacificNext14Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext14(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  if (!pacificNext14Site(lot.id)) return
  const [size, x, first, last, x1, x2, z, top, build] = plans[lot.id],
    p = lot.p
  if (p.length !== size || p[0][0] !== x) return

  // Surveyed wall lines replace only the street end of the ring. The
  // long rear notches belong to light wells and the low northern decks.
  const rear: Point[] = [...p.slice(last + 1), ...p.slice(0, first)]
  if (build === columns) rear.unshift([x2, -518.02])
  if (build === terraces) rear.unshift([x2, -518])
  if (build === whiteBays) rear.push([x1, -518])
  if (build === brick) rear.unshift([x2, -515])
  if (build === galleries) rear.push([x1, -515])
  if (build === laguna) rear.unshift([x2, -540.96])
  if (build === buchanan) rear.push([x1, -515.94])
  const ring: Point[] = [[x1, z], [x2, z], ...rear],
    parts: Part[] = []
  build({ w: new Wall(b, x1, z, x2, z), ring, parts, base: lot.base - 3, top, near, access })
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
function planter(s: House, l: number, r: number, d: number, h: number, paint: number, inset = 0.44) {
  const { w } = s,
    mid = (l + r) / 2,
    y = grade(w, mid) + h
  block(s, w, mid, d / 2, r - l, d, s.base, y, paint)
  if (s.near) for (let u = l + inset; u < r - inset; u += 1.06) shrub(w, u, d * 0.6, h + 0.92)
}
// The four points on the brick wall are the ends of two clipped hedges.
// Mapillary 461951186022868 and 882023432695128 show no intervening trunks.
export function pacificNext14Tree([x, z]: Point) {
  return !(
    (x === -1813.3 && z === -507.6) ||
    (x === -1817.6 && z === -507.9) ||
    (x === -1827.9 && z === -507.5) ||
    (x === -1832.9 && z === -507.4)
  )
}
export function pacificNext14Canopy(limits: Map<string, number>) {
  // The three pollarded trees below the tall arch stop below the second row of windows.
  for (const tree of ['-1785.6,-504.3', '-1781.4,-504.4', '-1776.5,-504.6']) limits.set(tree, 0.69)
}
function trunk(w: Wall, u: number, d: number, y: number, h: number, c: number, scale = 1) {
  w.ledge(0x5f4b3e, u, y + h * 0.29, 0.124, h * 0.63, 0.124, d)
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3
    w.b.solid(
      'crown',
      c,
      ...w.pt(u + 0.39 * scale * Math.cos(a), y + h * 0.68 + 0.32 * Math.cos(2 * a), d + 0.39 * scale * Math.sin(a)),
      1.05 * scale,
      h * 0.54,
      1.12 * scale,
    )
  }
}
function pier(w: Wall, u: number, d: number, y: number, h: number, width: number, color: number) {
  w.ledge(color, u, y + h / 2, width, h, width, d)
  for (const v of [y + 0.15, y + h - 0.12]) w.ledge(color, u, v, width + 0.18, 0.22, width + 0.18, d)
}
function columns(s: House) {
  const { w } = s,
    c = 0x999693,
    t = 0xf4f1e8
  const [foyer] = lower(s, 85.15, c, [[0.48, 3.81, 1.44]])
  upper(s, 85.15, c)
  const landing = 81.54
  portalSteps(foyer, landing, 4.55, s.near, s.access, [foyer.len / 2], 0xdbceba)
  entry(foyer, 0xc7b399, 0x30292a, 2, landing, 2.98)
  grid(foyer, 1.66, 84.46, 3.22, 0.61, t, glass, 3)
  for (const x of [0.44, 3.85]) {
    pier(w, x, 0.23, 81.39, 3.83, 0.48, t)
    w.ledge(t, x, 80.84, 0.74, 1.72, 0.79, 0.23)
  }
  const balcony = panel(w, 0.03, 4.16, 0.51)
  band(balcony, 85.17, t, 0.27, 0.56)
  railing(balcony, 2.06, 85.32, 4.08, 0.43, t)
  grid(w, 2.09, 85.44, 2.58, 2.44, t, glass, 3, 2)
  for (const y of [81.38, 85.08, 89.17, 89.46, 91.96]) band(w, y, t, 0.17, 0.34)
  for (const f of bow(w, s.parts, 6.21, 3.89, 81.39, 89.41, c, 5)) {
    for (const y of [81.58, 85.17, 85.62, 89.15]) band(f, y, t, 0.21, 0.28)
    for (const y of [81.86, 85.95]) pane(f, f.len / 2, y, f.len - 0.084, 2.76, t)
  }
  for (const x of [2.08, 6.17]) grid(w, x, 89.61, 2.69, 1.63, t, glass, 3)
  block(s, w, 6.3, 0.64, 3.84, 1.28, s.base, 81.47, c)
  block(s, w, 9.34, -0.24, 2.28, 0.28, s.base, 81.38, c)
  grid(w, 9.35, 79.18, 2.15, 2.12, 0x9b9692, 0x807d7b, 4, 5)
  for (const u of [0.41, 4.56]) planter(s, u - 0.5, u + 0.5, 3.46, 0.26, 0xb1a797)
  if (s.near) {
    trunk(w, 5.21, 1.84, 79.32, 4.34, 0x754942)
    for (let y = 85.72; y < 89.12; y += 0.32) w.face('flat', 0xdcd8ce, 0, y, 4.22, 0.018, 0.02)
  }
}
function terraces(s: House) {
  const { w, ring } = s,
    c = 0xe2d5bf,
    t = 0xfff8ee
  // The narrow street wing stops at a balustraded roof below the rear
  // rooms. The stair is alongside this wing, behind the vehicle approach.
  const front = panel(w, 0, 5.41, 0),
    cut = cuts(front, 81.65, c, [[1.05, 4.33, 1.51]])
  const door = panel(w, 5.45, 7.74, -5.71)
  const base: Point[] = [
    ring[0],
    ...cut.path,
    point(w, 5.41, 0),
    point(w, 5.41, -5.71),
    point(w, w.len, -5.71),
    ...ring.slice(2),
  ]
  shell(w.b, s.parts, base, s.base, 81.65, c)
  motor(cut.walls[0], iron, 0x211d1e, 2.21)
  shell(w.b, s.parts, [point(w, 0, -5.71), point(w, w.len, -5.71), ...ring.slice(2)], 81.65, s.top, c)
  block(s, w, 2.705, -3.64, 5.41, 4.15, 81.65, 88.23, c)
  entry(door, white, 0x382e2d, 1, 81.61, 2.52)
  portalSteps(door, 81.61, 6.31, s.near, s.access, [0.1, 2.18], 0x6a6157)
  const back = panel(w, 0, 5.41, -1.56)
  for (const y of [81.65, 85.09]) {
    w.ledge(t, 2.71, y, 5.51, 0.21, 1.9, -0.7)
    railing(w, 2.705, y + 0.11, 5.3, 0.19, t)
    for (const u of [0.21, 5.2]) pier(w, u, -0.02, y, 3.16, 0.19, t)
    grid(back, 2.705, y + 0.22, 3.12, 2.58, t, glass, 3, 2)
  }
  for (const y of [88.04, 88.29, 89.25]) band(front, y, t, 0.22, 0.67)
  w.ledge(c, 2.7, 88.73, 5.39, 1, 0.21, -0.11)
  if (s.near) for (let x = 0.12; x < 5.35; x += 0.36) w.ledge(t, x, 87.85, 0.11, 0.26, 0.55, 0.17)
  pane(door, 1.1, 86.09, 1.19, 1.95, t)
  railing(door, 1.1, 85.21, 2.21, 1.13, t)
  door.ledge(t, 1.1, 85.22, 2.21, 0.21, 1.19, 0.54)
  for (const u of [0.43, 4.96]) planter(s, u - 0.5, u + 0.5, 2.73, 0.54, 0xc6bba8)
  if (s.near) trunk(w, 5.01, 1.38, 79.16, 4.05, 0x896742)
}
function whiteBays(s: House) {
  const { w } = s,
    c = 0x858181
  const [left, right, door] = lower(s, 81.68, c, [
    [0.35, 3.14, 0.45],
    [5.49, 7.87, 0.46],
    [8.21, 9.61, 0.62],
  ])
  upper(s, 81.68, c)
  for (const g of [left, right]) motor(g, 0xdddcd8, 0xc9c9c7)
  entry(door, 0xd5cdbd, 0x333033, 2)
  grid(door, 0.7, 79.11, 1.21, 2.22, white, glass, 4, 6)
  for (const y of [81.53, 81.79, 91.07]) band(w, y, white, 0.16, 0.32)
  for (const m of [2.02, 7.57]) {
    const faces = bay(
      w,
      [
        [m - 1.95, -0.023],
        [m - 1.33, 1.03],
        [m + 1.33, 1.03],
        [m + 1.95, -0.023],
      ],
      82.02,
      91.07,
      white,
      s.parts,
    )
    for (const f of faces) {
      for (const y of [82.13, 84.95, 87.98, 91.19]) band(f, y, 0xe5e5e4, 0.15, 0.29)
      for (let j = 0; j < 3; j++)
        grid(f, f.len / 2, 82.43 + j * 3.01, f.len - 0.14, 2.19, white, glass, f.len > 2 ? 6 : 2, 5)
      w.b.triangle('flat', 0xb1aca3, f.pt(0, 82.02), w.pt(m, 81.74), f.pt(f.len, 82.02))
    }
  }
  for (const x of [8.05, 9.67]) if (s.near) shrub(w, x, 0.31, 1.06)
  if (s.near) escape(w, 4.83, 82.2, 3.01, 3, iron, 1.35, 2.08)
}
function rose(s: House) {
  const { w } = s,
    c = 0xc8988e,
    t = 0xe9d8c3
  const [garage, door] = lower(s, 81.96, 0x9f8270, [
    [0.58, 3.7, 0.42],
    [5.16, 7.89, 1.53],
  ])
  upper(s, 81.96, c)
  motor(garage, 0xddd8cd, 0xe9e4d9)
  entry(door, t, 0x442d2c, 2, grade(door), 2.64)
  for (const u of [5.16, 7.89]) pier(w, u, 0.18, 78.67, 3.25, 0.19, t)
  for (const u of [2.22, 6.78]) {
    w.ledge(0xb2867d, u, 82.19, 4.16, 0.46, 0.33, 0.16)
    grid(w, u, 82.61, 3.65, 2.16, t, glass, 5, 2)
    for (const v of [u - 1.06, u + 1.06]) pane(w, v, 85.94, 1.42, 2.33, t)
    w.ledge(iron, u, 85.56, 3.96, 0.1, 0.51, 0.25)
    if (s.near) railing(w, u, 85.61, 3.87, 0.5, 0x513a34)
  }
  band(w, s.top, 0x89695e, 0.19, 0.96)
  for (const [u, x, r] of [
    [0.17, -0.91, 0.52],
    [4.57, 3.84, 5.57],
    [8.67, 7.52, 9.31],
  ]) {
    planter(s, x, r, 2.76, 0.41, 0x536035)
    if (s.near) {
      w.b.solid('crown', 0x3e3924, ...w.pt(u, 82.23, 0.88), 1.65, 5.45, 1.73)
      for (let j = 0; j < 6; j++)
        w.b.solid(
          'crown',
          j % 2 ? 0xb03c49 : 0xe9ca73,
          ...w.pt(x + 0.25 + j * 0.18, 79.71 + 0.16 * Math.sin(j), 2.15),
          0.35,
          0.31,
          0.36,
        )
    }
  }
}
// The upper floors stop at a yard or lower rear deck on the three deep
// apartment sites. Keep the yard perimeter out of the upper wall profile.
function deck(s: House, start: number, end: number, z: number, y: number) {
  const p = s.ring.slice(start, end)
  const right: Point = [p[0][0], z],
    left: Point = [p[p.length - 1][0], z]
  shell(s.w.b, s.parts, [right, ...p, left], s.base, y, 0x887f74)
  return { ...s, ring: [...s.ring.slice(0, start), right, left, ...s.ring.slice(end)] }
}
function brick(input: House) {
  const s = deck(input, 7, 10, -541.66, 78.41)
  const { w } = s,
    stone = 0xd1b99c,
    t = 0xebd9c0
  const [west, door, east] = lower(s, 81.96, stone, [
    [0.48, 4.34, 0.39],
    [8.96, 11.68, 0.79],
    [16.35, 20.18, 0.42],
  ])
  for (const g of [west, east]) motor(g, 0xae9476, 0xb29b83, 2.34)
  entry(door, iron, 0x253138, 2, grade(door), 3.41)
  grid(door, door.len / 2, 80.64, door.len, 0.95, iron, glass, 4)
  upper(s, 81.96, 0x995341)
  w.face('brick', 0xf8d5c9, 0, 81.96, w.len, 18.74, 0.015, [0, 0, w.len / 1.83, 18.74 / 1.83])
  block(s, w, 11.95, -14.68, 3.77, 8.67, s.top, 104.39, 0x8d7f74)
  for (const y of [81.61, 81.96, 99.61, 100.61]) band(w, y, t, 0.16, 0.35)
  for (const x of [8.79, 11.85]) pier(w, x, 0.15, 78.21, 4.35, 0.29, stone)
  arch(w, 10.32, 81.93, 1.51, 0.37, 0.67, 0.19, stone, 0x29252a)
  for (const [l, r] of [
    [4.48, 7.38],
    [11.99, 16.19],
  ]) {
    block(s, w, (l + r) / 2, 0.51, r - l, 0.97, s.base, 78.86, 0x756655)
    if (s.near)
      for (let x = l + 0.31; x < r; x += 0.78) {
        w.ledge(0x5e452e, x, 79.31, 0.094, 1.85, 0.098, 0.56)
        w.b.solid('crown', 0x3e4a2a, ...w.pt(x, 80.23, 0.59), 1.37, 3.0, 1.06)
      }
  }
  if (!s.near) return
  for (const u of [0.17, 4.72, 15.92, 20.46]) {
    w.face('flat', t, u - 0.084, 81.97, 0.168, 17.68, 0.039)
    for (let j = 0; j < 31; j++) w.face('flat', t, u - 0.161, 82.09 + 0.57 * j, 0.322, 0.21, 0.043)
  }
  for (let j = 0; j < 5; j++) {
    const y = 82.41 + 3.52 * j
    for (const u of [2.45, 18.15]) {
      pane(w, u, y, 3.14, 2.54, t, 3)
      w.ledge(t, u, y + 2.6, 3.52, 0.21, 0.27, 0.15)
      if (j % 2 === 1) railing(w, u, y, 3.22, 0.29)
    }
    if (j > 0)
      for (const u of [7.34, 10.32, 13.3]) {
        pane(w, u, y, 1.62, 2.1, iron)
        w.ledge(t, u, y + 2.19, 1.73, 0.22, 0.28, 0.143)
      }
  }
  for (const u of [7.13, 13.48]) pane(w, u, 82.23, 1.08, 2.07, t)
  escape(w, 10.65, 85.44, 3.52, 4, iron, 1.44, 7.76)
  for (let x = 0.22; x < w.len; x += 0.96) w.face('flat', t, x, 99.87, 0.14, 0.58, 0.042)
}
function galleries(input: House) {
  const s = deck(input, 6, 8, -541.49, 82.35),
    { w } = s,
    t = 0xe1d9cc,
    c = 0x9c9389
  const [lobby, drive1, drive2, pair, single] = lower(s, 81.36, c, [
    [0.2, 4.45, 0.83],
    [5.07, 8.36, 2.24],
    [8.49, 11.85, 2.24],
    [12.47, 17.68, 0.51],
    [17.88, 20.83, 0.51],
  ])
  grid(lobby, 2.12, grade(lobby) - 0.19, 4.24, 3.04, 0x868079, glass, 4, 2)
  entry(panel(lobby, 1.19, 3.02, 0.061), 0x9a948a, 0x3d4548, 2, grade(lobby), 2.43)
  for (const f of [drive1, drive2]) grid(f, f.len / 2, grade(f) - 0.28, f.len, 3.29, iron, 0x202021)
  for (const f of [pair, single]) motor(f, 0xcabdb0, 0xe0d3c4, 2.72)
  upper(s, 81.36, t)
  w.ledge(0x5f605f, w.len / 2, 80.95, w.len, 0.93, 0.13, 0.052)
  band(w, 81.43, t, 0.19, 1.12)
  for (let j = 0; j < 5; j++) {
    const u = 2.24 + 4.25 * j,
      projection = j % 2 === 0
    const face = projection ? panel(w, u - 2.06, u + 2.06, 0.91) : panel(w, u - 2.06, u + 2.06, 0)
    if (projection) block(s, w, u, 0.45, 4.12, 0.9, 81.45, s.top, t)
    for (let level = 0; level < 4; level++) {
      const y = 81.54 + 3.01 * level
      grid(face, 2.06, y + 0.11, 3.88, 2.35, 0x797773, (j + level) % 3 === 0 ? 0x9a9c94 : 0x596368, 4)
      for (const v of [0.27, 0.96]) face.ledge(iron, 2.06, y + v, 3.89, 0.04, 0.053, 0.17)
      if (s.near)
        for (let x = 0.19; x < 4; x += projection ? 0.23 : 1.22) face.ledge(iron, x, y + 0.54, 0.023, 0.89, 0.038, 0.17)
    }
    band(face, s.top, white, 0.18, 0.27)
  }
  if (s.near)
    for (const x of [4.74, 12.19, 21.17])
      w.b.solid('crown', 0x344424, ...w.pt(x, grade(w, x) + 0.96, 0.31), 0.52, 2.09, 0.49)
}
function laguna(input: House) {
  const s = deck(input, 3, 5, -542.94, 74.61),
    { w, ring } = s,
    base = 0x958977,
    t = 0xd0c6af,
    wall = 0xdad4c8
  const [portal] = lower(s, 86.77, base, [[12.87, 16.2, 2.61]])
  upper(s, 86.77, wall)
  block(s, w, 8.16, -16.31, 4.35, 17.31, s.top, 121.65, 0x817871)
  const landing = 77.47
  portalSteps(portal, landing, 2.85, s.near, s.access, [1.665], 0x9b5943)
  entry(portal, 0x493833, 0x1d2022, 2, landing, 2.93)
  grid(portal, 1.66, 80.34, 3.28, 1.07, iron, glass, 4)
  // Frame the actual recess, with nested ribs along the soffit.
  const m = 14.535,
    spring = 80.06
  for (const d of [0.19, -0.14, -0.63, -1.28, -1.96, -2.49]) {
    const a = (j: number) =>
      w.pt(m + 1.66 * Math.cos((Math.PI * j) / 16), spring + 1.61 * Math.sin((Math.PI * j) / 16), d)
    for (let j = 0; j < 16; j++) w.b.rod(d > 0 ? base : 0x615349, a(j), a(j + 1), 0.27, 'matte', 'box')
    if (d > 0) for (const x of [12.84, 16.23]) pier(w, x, d, 76.36, 3.72, 0.32, base)
  }
  for (let j = 0; j < 16; j++) {
    const a = (i: number, d: number) =>
      w.pt(m + 1.67 * Math.cos((Math.PI * i) / 16), spring + 1.64 * Math.sin((Math.PI * i) / 16), d)
    w.b.quad('flat', 0x4e4941, a(j, 0.03), a(j + 1, 0.03), a(j + 1, -2.61), a(j, -2.61))
    w.b.triangle('flat', base, a(j, 0.031), a(j + 1, 0.031), w.pt(m + Math.sign(7.5 - j) * 1.67, spring + 1.66, 0.031))
  }
  w.ledge(base, 14.535, 84.245, 3.33, 5.05, 0.25, -0.123)
  for (const x of [1.82, 5.46, 8.16, 10.87]) arch(w, x, 78.03, 0.86, 1.93, 0.91, 0.099, t, glass)
  for (const x of [1.82, 5.46, 8.16, 10.87, 14.535]) {
    arch(w, x, 82.89, 0.61, 1.69, 0.68, 0.081, base, glass)
    w.ledge(t, x, 82.89, 1.56, 0.13, 0.34, 0.13)
    w.ledge(iron, x, 83.53, 1.19, 0.04, 0.057, 0.15)
  }
  planter(s, 0.18, 12.21, 0.99, 0.32, 0x46452d)
  for (const x of [0.56, 3.65, 6.82, 9.51, 12.05])
    if (s.near) w.b.solid('crown', 0x2b3822, ...w.pt(x, 78.5, 0.52), 0.59, 3.88, 0.62)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const f of [w, side]) {
    for (const y of [85.62, 86.77, 116.89, 117.45, 118.48]) band(f, y, t, 0.2, y > 116 ? 0.72 : 0.28)
    if (s.near) for (let x = 0.15; x < f.len; x += 0.42) f.ledge(base, x, 86.74, 0.2, 0.24, 0.38, 0.24)
  }
  w.ledge(base, 8.19, 90.15, 7.39, 0.45, 1.02, 0.54)
  railing(w, 8.19, 90.42, 7.17, 1.02, t)
  if (!s.near) return
  for (let i = 0; i < 9; i++) {
    const y = 87.54 + 3.19 * i
    for (const u of [1.82, 5.46, 8.16, 10.87, 14.535]) pane(w, u, y, 1.39, 1.96, 0x968d80)
    for (const u of [1.73, 3.47, 7.58, 9.32, 13.47, 15.21, 18.93, 22.47, 26.53, 28.27])
      pane(side, u, y, 1.08, 1.94, 0xb9ad96)
  }
  for (const u of [2.6, 8.45]) {
    arch(side, u, 77.82, 1.68, 2.33, 1.76, 0.069, t, 0x373838)
    side.ledge(t, u, 77.82, 3.66, 0.27, 0.59, 0.34)
    for (const x of [u - 0.68, u + 0.68]) arch(side, x, 83.04, 0.56, 1.77, 0.54, 0.081, base, glass)
  }
  for (const u of [13.59, 18.11, 22.27, 26.58])
    for (const y of [75.65, 79.14, 82.99]) pane(side, u, y, 1.49, 1.82, 0x736a5b, 2)
  grid(side, 28.82, grade(side, 28.82) - 0.35, 4.42, 2.81, iron, 0x383537, 4, 4)
}
function buchanan(s: House) {
  const { w, ring } = s,
    c = 0x989589,
    t = 0x403837
  const garages = lower(s, 82.5, c, [
    [0.51, 3.11, 0.57],
    [3.47, 6.07, 0.57],
    [6.49, 11.38, 0.96],
    [11.89, 14.68, 0.57],
    [14.97, 17.74, 0.56],
  ])
  upper(s, 82.5, c)
  for (const f of garages) motor(f, t, 0x302a2c, 2.47)
  // Low end garage between the apartment wall and the columned house.
  block(s, w, 19.575, -3.27, 2.91, 6.54, s.base, 82.81, c)
  motor(panel(w, 18.29, 20.86, 0.06), t, 0x342d2a, 2.54)
  for (const u of [4.31, 13.96]) {
    block(s, w, u, 0.29, 3.28, 0.62, 85.58, 91.65, c)
    const bay = panel(w, u - 1.61, u + 1.61, 0.612)
    for (const y of [86.21, 89.19]) grid(bay, 1.61, y, 2.77, 1.77, t, 0x60676a, 3)
    grid(w, u, 83.15, 3.34, 1.71, t, 0x494e53, 4)
    band(bay, s.top, 0x5b5044, 0.16, 0.29)
  }
  const side = new Wall(w.b, ...ring.at(-1)!, ...ring[0])
  for (let i = 0; i < 3; i++) {
    const y = 83.15 + i * 3.04
    for (const u of [1.49, 8.11, 9.94, 16.77]) grid(w, u, y, 1.24, 1.63, t, glass, 2)
    for (const u of [1.43, 4.65]) grid(side, u, y, u < 2 ? 1.62 : 2.14, 1.62, t, glass, 2)
  }
  band(w, s.top, t, 0.16, 0.39)
  band(side, s.top, t, 0.16, 0.39)
}
