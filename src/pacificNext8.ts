// Pacific north side between Polk and Larkin. Roof levels from 2023 USGS.
// Follow the city side walls and keep the upper projections above walking height.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bay, bow, railing, ivory, iron, panel, point, shell, tileEdge, type Part } from './houseDetails'
import { bars, light, overhead, escapeFlight } from './clayEast'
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
  firstX: number,
  west: number,
  east: number,
  front: number,
  roof: number,
  build: (s: House) => void,
]
const plans: Record<string, Plan> = {
  '0008438': [4, -976.32, 0, 1, -509.71, 60.89, reliable],
  '0036816': [6, -955.13, 4, 5, -509.53, 62.61, porch],
  '0050383': [8, -947.11, 6, 7, -509.17, 64.89, edge],
  '0007015': [20, -947, 4, 8, -509.81, 68.83, village],
  '0041036': [8, -930.73, 0, 1, -509.98, 67.34, cream],
  '0020747': [4, -912.17, 2, 3, -509.56, 63.73, ribbed],
  '0072099': [12, -911.91, 0, 1, -509.25, 67.63, tile],
  '0016394': [10, -901.66, 7, 8, -509.55, 70.19, larkin],
}
export function pacificNext8Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext8(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext8Site(lot.id)) return
  const [n, x, west, east, z, top, build] = plans[lot.id],
    p = lot.p
  if (p.length !== n || p[0][0] !== x) return
  const left: Point = [p[west][0], z],
    right: Point = [lot.id === '0016394' ? -891.4 : p[east][0], z]
  const ring = [left, right, ...p.slice(east + 1), ...p.slice(0, west)]
  const parts: Part[] = []
  build({ w: new Wall(b, ...left, ...right), ring, parts, near, top, base: lot.base - 2, access, owned })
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
function masonry(w: Wall, u: number, end: number, y: number, top: number, c: number) {
  w.face('flat', c, u, y, end - u, top - y, 0.012)
  // Fine horizontal joints on the light buff and russet facades.
  for (let j = Math.ceil(Math.max(y, grade(w, (u + end) / 2) - 0.48) / 0.093); j * 0.093 < top - 0.01; j++)
    w.face('flat', 0x745849, u, j * 0.093, end - u, 0.011, 0.021)
}
function grid(
  w: Wall,
  x: number,
  y: number,
  width: number,
  h: number,
  trim: number,
  c: number,
  cols = 1,
  rows = 1,
) {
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

function reliable(s: House) {
  const { w, ring, top, base } = s,
    blue = 0x204887,
    brick = 0xb47c4f
  // In June 2022 the outer shutters were open. Limit the visible
  // recesses to a short length of shaded wall inside each bay.
  const [west, center, east] = lower(s, 57.96, brick, [
    [0.78, 3.67, 1.89],
    [4.08, 7.02, 0.26],
    [7.43, 10.42, 1.73],
  ])
  upper(s, 57.96, brick)
  // The ridge begins behind the street parapet.
  const ridge: Point[] = [
    [-973.07, -514.9],
    [-973.34, -543.62],
    [-968.4, -543.62],
    [-968.15, -514.9],
  ]
  const cap = ridge.map(([x, z]) => [x, top, z] as [number, number, number])
  const [a, b, c, d] = cap,
    front: [number, number, number] = [-970.61, 61.95, -514.9],
    rear: [number, number, number] = [-970.87, 61.95, -543.62]
  w.b.quad('flat', 0x8a8279, front, rear, b, a)
  w.b.quad('flat', 0x8a8279, d, c, rear, front)
  w.b.triangle('flat', brick, a, d, front)
  w.b.triangle('flat', brick, c, b, rear)
  if (!s.near) return
  masonry(w, 0, w.len, 57.96, top, 0xd49b60)
  for (const [a, b] of [
    [0, 0.78],
    [3.67, 4.08],
    [7.02, 7.43],
    [10.42, w.len],
  ])
    masonry(w, a, b, base, 57.96, 0xd49b60)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  masonry(side, 0, 9, base, top, 0xc89d79)
  for (const back of [west, east]) {
    const floor = grade(back)
    back.face('flat', 0x171619, 0, floor - 0.42, back.len, 58.41 - floor, 0.02)
    for (const end of [0, back.len]) {
      const depth = back === west ? 1.89 : 1.73
      back.ledge(0x706e66, end, 56.05, 0.048, 3.75, depth - 0.05, depth / 2)
      back.ledge(blue, end, 54.73, 0.065, 0.54, depth - 0.04, depth / 2)
    }
  }
  for (const [a, b] of [
    [0.78, 3.67],
    [4.08, 7.02],
    [7.43, 10.42],
  ]) {
    w.ledge(blue, (a + b) / 2, 57.96, b - a + 0.12, 0.13, 0.22, 0.035)
    for (const u of [a, b]) w.ledge(blue, u, 56.1, 0.103, 3.76, 0.24, 0.03)
  }
  w.ledge(0xddd9d3, 8.93, 57.69, 2.65, 0.28, 0.09, -0.09)
  center.face('flat', 0xaaa7a4, 0, 54.22, center.len, 3.75, 0.02)
  for (let i = 0; i < 25; i++) center.face('flat', 0x696564, 0, 54.65 + i * 0.125, center.len, 0.013, 0.034)
  const door = panel(center, 0.08, 1.04, 0.033)
  entry(door, blue, 0xb33632, 1, 54.67, 2.08)
  door.ledge(white, 0.46, 56.36, 0.39, 0.053, 0.036, 0.12)
  door.ledge(white, 0.46, 56.25, 0.27, 0.053, 0.036, 0.12)
  center.ledge(blue, 1.47, 57.62, 2.49, 0.32, 0.09, 0.071)
  center.ledge(white, 1.47, 57.62, 2.23, 0.2, 0.056, 0.134)
  band(w, 60.84, 0xb68855, 0.15, 0.19)
  w.ledge(blue, 5.5, 59.87, 10.83, 1.49, 0.66, 0.32)
  for (const x of [2.81, 8.19]) {
    w.face('flat', white, x - 2.63, 59.2, 5.26, 1.33, 0.67)
    sign(w, s.owned, 'R E L I A B L E', '#b02924', x, 59.86, 5.21, 0.72, 0.69)
    sign(w, s.owned, 'A U T O  B O D Y', '#193572', x, 59.19, 5.19, 0.75, 0.69)
  }
  w.ledge(blue, 5.62, 58.92, 0.29, 1.07, 2.13, 1.12)
  for (const k of [-1, 1])
    for (const y of [58.54, 59.19]) w.ledge(white, 5.62 + k * 0.147, y, 0.024, 0.042, 1.85, 1.12)
}

function porch(s: House) {
  const { w, parts, ring, base, top } = s,
    c = 0x523b38,
    trim = 0xe8e1d3
  const [door] = lower(s, 58.83, c, [[6.44, 7.98, 0.79]])
  stoop(door, 0.77, 1.53, 55.77, 0.59, s.near, s.access, 0x996048)
  // The upper wall and paired windows sit behind the open iron porch.
  const recessed = panel(w, 0, w.len, -1.03)
  upper(s, 58.83, c, [point(recessed, 0, 0), point(recessed, w.len, 0), ...ring.slice(2)])
  band(w, 58.83, trim, 0.16, 0.16)
  w.ledge(trim, 4.16, 62.19, 8.4, 0.18, 1.33, -0.42)
  w.ledge(c, 2.74, 62.89, 1.02, 1.61, 0.82, -1.38)
  // Keep the gap between the two brick buildings and the grille inside it.
  const gate = new Wall(w.b, -965.32, -510.34, -963.5, -510.34)
  const corners: Point[] = [
    [0, 0],
    [gate.len, 0],
    [gate.len, -0.056],
    [0, -0.056],
  ]
  parts.push({ p: corners.map(([u, v]) => point(gate, u, v)), base: 54.82, top: 57.48 })
  if (!s.near) return
  bars(gate, gate.len / 2, 54.92, gate.len, 2.56, iron)
  for (const u of [0, gate.len / 2, gate.len]) gate.ledge(iron, u, 56.28, 0.072, 2.47, 0.068, 0.14)
  masonry(w, 0, 6.44, base, 58.8, 0x734e44)
  masonry(recessed, 0, w.len, 58.89, top, 0x704b41)
  for (const x of [1.37, 5.12]) {
    grid(w, x, 55.86, 2.26, 2.47, trim, 0x50514b, 4, 4)
    w.ledge(white, x, 55.85, 2.36, 0.12, 0.2, 0.07)
    canopy(panel(w, x - 1.22, x + 1.22, 0.02), 57.98, 0x656c73, 0.8, 0.65)
  }
  grid(w, 3.24, 55.84, 1.32, 2.67, white, 0xe1dcd4, 1, 2)
  entry(door, white, white, 2, 55.77)
  for (const x of [0.41, 1.13]) grid(panel(door, 0, 1.54, 0.07), x, 56.93, 0.68, 1.07, trim, glass, 2, 3)
  grid(door, 0.77, 58.26, 1.52, 0.36, trim, iron, 3)
  for (const x of [1.49, 4.65]) {
    light(recessed, x, 59.39, 1.34, 1.96, 2, trim, 0)
    recessed.ledge(trim, x, 61.44, 1.5, 0.24, 0.18, 0.06)
  }
  railing(w, 4.16, 58.94, 8.16, 0.04, iron)
  for (const x of [0.12, 2.9, 5.72, 8.17]) {
    w.ledge(iron, x, 60.55, 0.071, 3.24, 0.077, 0.025)
    for (let j = 0; j < 12; j++) w.ledge(iron, x, 59.12 + j * 0.263, 0.121, 0.049, 0.115, 0.026)
  }
  for (let j = 0; j < 45; j++) w.ledge(iron, 0.13 + j * 0.183, 62, 0.065, 0.23, 0.06, 0.103)
  for (const x of [2.48, 2.99]) w.ledge(iron, x, 63.77, 0.21, 0.32, 0.23, -1.31)
  const west = new Wall(w.b, ...ring.at(-1)!, ...ring[0])
  for (const u of [west.len - 2.22, west.len - 5.14]) light(west, u, 59.56, 1.09, 1.6, 2, trim)
  grid(west, west.len - 3.31, 56.34, 2.16, 1.04, trim, glass, 4, 2)
}
function edge(s: House) {
  const { w, top } = s,
    c = 0x9a604b
  const [shop, door] = lower(s, 58.61, dark, [
    [1.36, 3.22, 0.34],
    [6.57, 7.62, 0.51],
  ])
  upper(s, 58.61, c)
  band(w, top, ivory, 0.21, 0.53)
  if (!s.near) return
  masonry(w, 0, w.len, 58.6, top, 0xbc7758)
  for (const x of [0, 7.64]) masonry(w, x, x + 0.44, 55.03, 58.65, 0xbc7758)
  for (const [x, span] of [
    [0.91, 0.87],
    [4.91, 3.31],
  ])
    grid(w, x, 56.28, span, 2.09, dark, 0x817c77, span > 1 ? 3 : 1)
  entry(shop, dark, 0x8a887d, 2)
  for (const y of [56.18, 57.04, 57.96]) shop.ledge(dark, 0.93, y, 1.85, 0.036, 0.046, 0.076)
  entry(door, dark, 0x302e2c)
  bars(door, 0.53, 55.84, 1.01, 2.59, dark)
  canopy(panel(w, 0.08, 8, 0.01), 58.28, 0x413e42, 1.33, 0.92)
  sign(w, s.owned, '1546', '#eeeae7', 0.54, 58.33, 1.96, 0.243, 1.37)
  sign(w, s.owned, 'E D G E B R O W S', '#faf4f6', 6.7, 58.33, 2.23, 0.21, 1.37)
  for (const y of [59.21, 61.98])
    for (const x of [2.18, 5.81]) {
      grid(w, x, y, 3.15, 1.83, white, 0x7d8997, 3)
      w.ledge(white, x, y + 1.33, 3.1, 0.07, 0.04, 0.083)
      w.ledge(white, x, y, 3.21, 0.09, 0.21, 0.098)
      w.ledge(white, x, y + 1.87, 3.23, 0.084, 0.16, 0.067)
    }
  escapeFlight(w, 0.91, 1.52, 61.94, 0, -1, white)
  for (const d of [0, 0.38]) {
    w.b.rod(white, w.pt(0.88 + d, 62.05, 0.96), w.pt(2.23 + d, 59.19, 0.96), 0.046)
    w.b.rod(white, w.pt(0.93 + d, 61.94, 0.79), w.pt(0.93 + d, top, 0.79), 0.032)
  }
  for (let i = 0; i < 11; i++) {
    w.ledge(white, 1.07 + i * 0.123, 62.03 - i * 0.26, 0.39, 0.037, 0.036, 0.96)
    w.ledge(white, 1.12, 62.17 + i * 0.25, 0.39, 0.032, 0.034, 0.79)
  }
  w.ledge(white, 2.43, 59.15, 1.1, 0.067, 1.08, 0.58)
}
function village(s: House) {
  const { w, ring, base, top, parts } = s,
    c = 0xbfc6b4,
    stone = 0x504c49
  // Remove the needle that doubles back along the east party wall.
  ring.splice(8, 1)
  const [shop, garage] = lower(s, 59.82, stone, [
    [2.62, 6.05, 0.85],
    [10.13, 14.87, 1.4],
  ])
  // The north wing drops a full two storeys behind the main roof.
  const east: Point = [-930.71, -531.14],
    west: Point = [-947.14, -531.14]
  const back = [...ring.slice(2, -6), east, west, ...ring.slice(-4)]
  upper(s, 59.82, c, [ring[0], ring[1], ...back], 65.93)
  shell(w.b, parts, [west, east, ...ring.slice(-6, -4)], 59.82, 60.19, c)
  upper(s, 65.93, c, [point(w, 0, -1.71), point(w, w.len, -1.71), ...back])
  for (const x of [4.31, 12.16]) {
    const faces = bow(w, parts, x, 5.84, 59.82, 65.88, c, 4)
    for (const f of faces) {
      if (!s.near) continue
      for (const y of [60.45, 63.43]) {
        grid(f, f.len / 2, y, f.len - 0.085, 2.22, dark, 0x638a9a, 2)
        f.ledge(dark, f.len / 2, y + 0.46, f.len - 0.11, 0.051, 0.044, 0.084)
      }
      band(f, 59.86, c, 0.13, 0.09)
      railing(f, f.len / 2, 65.93, f.len, 0.04, iron)
    }
  }
  if (!s.near) return
  for (const x of [1.98, 6.7, 10.16, 14.53]) light(panel(w, 0, w.len, -1.71), x, 66.18, 2.12, 2.07, 2, dark)
  for (const x of [7.46, 8.42]) w.ledge(0x705148, x, 61.03, 0.08, 9.88, 0.087, 0.059)
  for (const [a, b] of [
    [0, 2.62],
    [6.05, 10.13],
  ])
    masonry(w, a, b, base, 59.83, 0x786e68)
  const frame = 0xc8c8b4
  grid(shop, 1.715, 56.04, 1.91, 2.71, 0x4d4949, 0x615b55, 2)
  for (const x of [0.4, 3.03]) grid(shop, x, 56.58, 0.76, 2.18, frame, 0x737779)
  w.ledge(stone, 4.34, 59.06, 3.59, 0.62, 0.16, 0.068)
  sign(w, s.owned, 'SALON VILLAGE', '#e3e0d9', 4.34, 58.79, 3.06, 0.57, 0.161)
  for (const x of [1.41, 6.8]) w.ledge(iron, x, 58.38, 0.125, 0.36, 0.39, 0.13)
  const gate = panel(garage, 0.07, 1.25, 0.01)
  entry(gate, iron, 0x222226)
  grid(garage, 2.93, 56.33, 3.12, 2.89, 0x85776c, 0x685e57, 4, 6)
  shop.ledge(0x999384, 1.74, 57.19, 0.08, 0.43, 0.056, 0.12)
  w.ledge(c, 12.48, 59.49, 4.72, 0.66, 1.39, -0.7)
  w.ledge(c, 9.1, 58.05, 2.02, 3.54, 0.093, 0.035)
  w.ledge(c, 15.55, 58.13, 1.38, 3.43, 0.093, 0.035)
}

function cream(s: House) {
  const { w, parts, top } = s,
    c = 0xdccdb8,
    navy = 0x394054
  const [garage, shop, door] = lower(s, 60.03, navy, [
    [0.3, 2.67, 0.14],
    [4.22, 5.34, 0.6],
    [6.71, 7.77, 0.46],
  ])
  upper(s, 60.03, c)
  shell(
    w.b,
    parts,
    [
      [-929.48, -524.93],
      [-923.12, -524.93],
      [-923.12, -529.66],
      [-929.48, -529.66],
    ],
    top,
    68.31,
    0xbeb3a5,
  )
  const faces = bow(w, parts, 4.09, 3.98, 61.05, 66.9, c, 5)
  band(w, 60.37, iron)
  if (!s.near) return
  overhead(garage, garage.len / 2, garage.len - 0.1, 0x4d5664, navy, 2)
  grid(w, 1.49, 59.36, 2.3, 0.58, 0x75777a, 0x45454b, 2)
  grid(w, 3.52, 57.87, 1.26, 1.51, navy, 0x555558, 6, 7)
  grid(w, 5.96, 57.59, 1.08, 1.98, iron, 0x778180)
  entry(shop, navy, 0x615d61)
  entry(door, dark, 0x2d2627)
  for (const y of [61.12, 64.28]) {
    for (const x of [1.04, 7.12]) light(w, x, y, 0.75, 1.63, 1, iron, 0)
    for (const f of faces) light(f, f.len / 2, y + 0.03, f.len - 0.053, 1.69, 1, iron, 0)
  }
  for (const f of faces) band(f, 61.07, iron, 0.11, 0.09)
  band(w, top, ivory, 0.17, 0.34)
}
// One city ring. The red pier divides the blue storefront from a ribbed
// office wall with no street-level entrance of its own.
function ribbed(s: House) {
  const { w, parts, top } = s,
    c = 0x878d8f,
    blue = 0x91b4bc
  const [gate] = lower(s, 60.11, c, [[2.08, 3.55, 0.44]])
  upper(s, 60.11, c, s.ring, 62.98)
  upper(s, 62.98, c, [s.ring[0], s.ring[1], [-912.04, -518.92], [-922.63, -518.92]])
  band(w, top, 0x777978, 0.33, 0.1)
  if (!s.near) return
  for (const [u, v, y] of [
    [0, 2.08, 56.9],
    [2.08, 3.55, 60.11],
    [3.55, 3.9, 56.9],
  ])
    w.face('flat', blue, u, y, v - u, 63.56 - y, 0.013)
  w.ledge(0xbf7967, 3.95, 60.67, 0.48, 6.21, 0.155, 0.072)
  w.ledge(0x818686, 1.95, 60.32, 3.89, 0.36, 0.2, 0.085)
  grid(w, 1.01, 57.81, 1.48, 2.11, 0xc9c4ab, 0x716b53, 2, 4)
  entry(gate, dark, 0x4a4844)
  bars(gate, 0.735, 57.46, 1.42, 2.51, iron)
  for (const x of [1.21, 2.94]) light(w, x, 61.53, 0.94, 1.09, 2, ivory, 0)
  for (let x = 4.21; x < w.len; x += 0.104) w.face('flat', 0x666c70, x, 57.13, 0.029, 6.44, 0.024)
  w.ledge(0x666a6d, 7.41, 60.34, 6.43, 0.045, 0.074, 0.028)
  for (const y of [58.97, 61.97]) {
    light(w, 5.18, y + 0.23, 0.74, 0.74, 1, ivory, 0)
    for (const x of [7.17, 9.46]) grid(w, x, y, 1.32, 1.27, 0xc2beba, y < 60 ? 0x8c8669 : 0x444146, 2)
  }
}
function tile(s: House) {
  const { w, parts, top } = s,
    c = 0x8b8780
  const [garage, door] = lower(s, 60.63, c, [
    [1.64, 4.58, 0.76],
    [6.22, 7.14, 0.45],
  ])
  upper(s, 60.63, c)
  const faces = bow(w, parts, 3.77, 3.79, 63.82, top - 0.21, c, 3)
  if (!s.near) return
  grid(garage, 1.47, 57.76, 2.93, 2.65, dark, 0x68635d, 3, 4)
  entry(door, dark, 0x695351)
  for (const x of [0.81, 5.31]) light(w, x, 58.94, 0.45, 0.85, 1, 0x827868, 0)
  for (const y of [60.79, 61.05]) band(w, y, 0x695e55, 0.08, 0.09)
  for (const x of [1.03, 2.94, 4.86, 6.65]) {
    light(w, x, 61.59, 1.08, 1.93, 1, 0x4c3b34, 0.75)
    w.ledge(iron, x, 63.61, 1.19, 0.083, 0.16, 0.05)
    if (x < 2 || x > 6) light(w, x, 64.68, 1.09, 1.91, 1, 0x4c3b34, 0.74)
  }
  tileEdge(w, 67.49)
  for (const f of faces) {
    light(f, f.len / 2, 64.64, f.len - 0.17, 1.92, f.len > 1.6 ? 2 : 1, 0x4c3b34, 0.74)
    tileEdge(f, 67.43)
  }
}

function balconies(s: House, wall: Wall, x: number, width: number, paint: number) {
  const left = x - width / 2,
    right = x + width / 2
  const rooms = [left, right - 2.08]
  for (const a of rooms) {
    const faces = bay(
      wall,
      [
        [a, 0],
        [a + 0.38, 0.95],
        [a + 1.79, 0.95],
        [a + 2.08, 0],
      ],
      62.31,
      s.top - 0.13,
      paint,
      s.parts,
    )
    if (!s.near) continue
    for (const f of faces) {
      band(f, 62.32, ivory, 0.16, 0.09)
      for (const y of [62.96, 66.31]) light(f, f.len / 2, y, f.len - 0.36, 2.02, 1, ivory, 0.75)
    }
  }
  if (!s.near) return
  const mid = width - 4.16
  for (const y of [62.34, 65.72]) {
    wall.ledge(ivory, x, y, mid + 0.25, 0.145, 0.91, 0.43)
    railing(wall, x, y + 0.083, mid + 0.17, 0.91, dark)
    grid(wall, x, y + 0.1, mid - 0.38, 2.21, 0x643e34, 0x393539, 2)
  }
}
function larkin(s: House) {
  const { w, ring, parts, top, base } = s,
    teal = 0x729997,
    rust = 0x85514a,
    trim = 0xd8c09d
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  const front = cuts(w, 62.26, teal, [[5.46, 7.48, 0.61]])
  const flank = cuts(side, 62.26, rust, [
    [9.55, 11.56, 0.83],
    [15.92, 20.23, 0.32],
  ])
  // The glass door faces the corner, across the clipped wall between
  // Pacific and Larkin. Keep the diagonal inside the property line.
  const a = point(w, w.len - 1.35, 0),
    b = point(side, 1.35, 0)
  const corner = new Wall(w.b, ...a, ...b)
  shell(w.b, parts, [ring[0], ...front.path, a, b, ...flank.path, ...ring.slice(2)], base, 62.26, teal)
  upper(s, 62.26, rust)
  balconies(s, w, 6.02, 7.21, rust)
  for (const x of [4.98, 16.22]) balconies(s, side, x, 7.19, rust)
  for (const wall of [w, side]) {
    band(wall, 62.31, trim, 0.19, 0.31)
    band(wall, top, trim, 0.33, 1.15)
  }
  if (!s.near) return
  const [gate] = front.walls,
    [door, garage] = flank.walls
  entry(gate, dark, 0x3d3934)
  bars(gate, 1.01, 58.5, 1.94, 2.74, dark)
  for (const x of [3.58, 8.84]) grid(w, x, 59.85, 1.61, 1.29, iron, 0x77736d, 2)
  grid(corner, 0.95, 58.57, 1.58, 2.61, iron, glass, 1, 2)
  grid(side, 2.56, 60.04, 0.92, 1.49, iron, 0x696a64)
  for (const [l, r] of [
    [4.22, 9.55],
    [11.56, 15.92],
    [20.23, side.len],
  ])
    side.face('flat', 0x724642, l, base, r - l, 62.26 - base, 0.014)
  // The side wall returns turn red above the lintels as well.
  for (const [l, r, y] of [
    [9.55, 11.56, 60.56],
    [15.92, 20.23, 59.84],
  ]) {
    side.face('flat', 0x724642, l, y, r - l, 62.26 - y, 0.014)
  }
  entry(door, 0x523830, 0x534339, 2)
  for (const x of [9.49, 11.62]) side.ledge(trim, x, 59.19, 0.13, 2.87, 0.21, 0.089)
  side.ledge(trim, 10.55, 60.66, 2.27, 0.14, 0.21, 0.089)
  overhead(garage, garage.len / 2, garage.len - 0.15, trim, 0xc3aa8a, 4)
  for (const x of [13.98, 18.44]) light(side, x, 59.91, 2.07, 1.68, 2, trim, 0.64)
  grid(side, 14.29, 58.13, 1.98, 0.98, trim, 0x645757, 2)
  for (const y of [62.43, 65.24]) light(side, 10.51, y, 1.05, 1.89, 1, trim, 0.53)
  grid(side, 0.8, 63.83, 0.98, 0.88, trim, glass)
}
