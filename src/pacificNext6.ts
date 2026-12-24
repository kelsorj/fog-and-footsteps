// Pacific, north side, between Hyde and Leavenworth. The city rings
// trace the projecting rooms. Use the 2023 roof returns and fit the
// lower openings separately to keep the walk clear under those rooms.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bay, bow, railing, ivory, iron, panel, point, shell, type Part } from './houseDetails'
import { bars, cladding, door, light, pair } from './clayEast'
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
  '0046949': [14, -718.37, 10, 13, -725.4, -718.48, -509.36, 79.71, market],
  '0102321': [8, -712.19, 2, 3, -718.48, -712.19, -509.55, 78.16, studio],
  '0126078': [9, -712.19, 1, 3, -712.19, -706.68, -509.58, 77.72, charcoal],
  '0021504': [22, -694.86, 9, 16, -706.68, -694.9, -509.68, 81.58, twinShops],
  '0078304': [9, -687.89, 7, 8, -694.9, -687.84, -509.58, 79.14, rounds],
  '0160721': [4, -682.38, 3, 0, -687.84, -682.38, -509.55, 76.64, cards],
  '0110803': [4, -682.38, 0, 1, -682.38, -676.45, -509.57, 76.53, stepped],
  '0045240': [21, -668.87, 12, 18, -676.45, -667.78, -509.49, 80.89, display],
  '0063515': [4, -659.41, 2, 3, -667.78, -659.2, -509.53, 83.28, balcony],
  '0097166': [10, -652.77, 6, 7, -659.2, -652.56, -509.5, 81.93, circle],
  '0108844': [16, -646.11, 12, 15, -652.56, -646.52, -509.74, 85.35, burgundy],
  '0127679': [6, -639.64, 4, 5, -646.52, -639.73, -509.76, 84.33, landing],
  '0025544': [17, -639.58, 1, 5, -639.73, -629.01, -509.71, 87.79, paired],
  '0130489': [9, -622.93, 7, 8, -629.01, -623.02, -509.67, 88.8, fins],
  '0097676': [17, -615.83, 7, 13, -623.02, -615.89, -509.7, 85.48, lime],
  '0023656': [10, -615.75, 1, 2, -615.89, -604.54, -509.52, 86.84, carport],
  '0071748': [16, -597.96, 6, 11, -604.54, -597.46, -509.61, 89.46, salon],
}
export function pacificNext6Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext6(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext6Site(lot.id)) return
  const [n, x, first, last, west, east, z, top, build] = plans[lot.id]
  const p = lot.p
  if (p.length !== n || p[0][0] !== x) return
  const back = last < first ? p.slice(last + 1, first) : [...p.slice(last + 1), ...p.slice(0, first)]
  const ring: Point[] = [[west, z], [east, z], ...back]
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
  const p: Point[] = openings[0]?.[0] === 0 ? [] : [ring[0]]
  for (const [l, r, d] of openings) {
    if (l > 0) p.push(point(w, l, 0))
    p.push(point(w, l, -d), point(w, r, -d), point(w, r, 0))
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
function portal(w: Wall, x: number, y: number, span: number, paint: number, trim = ivory) {
  w.face('flat', trim, x - span / 2, y - 0.32, span, 2.71, 0.023)
  w.face('flat', paint, x - span / 2 + 0.049, y - 0.29, span - 0.098, 2.62, 0.046)
  w.ledge(iron, x + span * 0.33, y + 0.95, 0.048, 0.16, 0.08, 0.086)
}
// Street displays have continuous glass without residential crossbars.
// Use thin strips for folds only where a closed curtain is visible.
function pane(
  w: Wall,
  x: number,
  y: number,
  width: number,
  h: number,
  c: number,
  trim: number,
  panes = 1,
  folds = false,
) {
  const l = x - width / 2
  w.face('flat', trim, l, y, width, h, 0.043)
  w.face('flat', c, l + 0.066, y + 0.063, width - 0.132, h - 0.126, 0.062)
  if (folds) {
    for (let j = 0.12; j < width - 0.089; j += 0.089)
      w.face('flat', c, l + j, y + 0.064, 0.029, h - 0.129, 0.069, undefined, 0.67 + 0.15 * Math.sin(j * 13))
  } else w.face('flat', c, l + 0.07, y + h * 0.56, width - 0.14, h * 0.44 - 0.069, 0.068, undefined, 0.78)
  for (let j = 1; j < panes; j++) w.face('flat', trim, l + (width * j) / panes - 0.026, y, 0.052, h, 0.081)
}
function roundBay(s: House, x: number, span: number, low: number, c: number, count: number, trim = ivory) {
  const { w, parts, near, top } = s
  for (const f of bow(w, parts, x, span, low, top, c, 3)) {
    if (!near) continue
    const pitch = (top - low) / count
    for (let i = 0; i < count; i++) {
      light(f, f.len / 2, low + i * pitch + pitch * 0.23, f.len - 0.15, pitch * 0.56, f.len > 1.8 ? 2 : 1, trim, 0.6)
      band(f, low + i * pitch + 0.15, trim, 0.09, 0.1)
    }
    band(f, top, trim, 0.16, 0.31)
  }
}
function oval(w: Wall, x: number, y: number, a: number, b: number, trim: number) {
  const at = (j: number) => w.pt(x + a * Math.cos((j * Math.PI) / 10), y + b * Math.sin((j * Math.PI) / 10), 0.068)
  for (let j = 0; j < 20; j++) {
    w.b.triangle('flat', 0x394953, w.pt(x, y, 0.068), at(j), at(j + 1))
    w.b.rod(trim, at(j), at(j + 1), 0.09)
  }
}
function brick(w: Wall, lo: number, hi: number, c: number) {
  w.face('flat', c, 0, lo, w.len, hi - lo, 0.013)
  for (let y = lo; y < hi; y += 0.136) w.face('flat', 0xbaa994, 0, y, w.len, 0.012, 0.024)
}
// The survey shows the shelter canopy between x -722 and -718.1.
// The short west panel, bench and uprights leave both long edges open.
function shelter(s: House) {
  const b = s.w.b,
    metal = 0x858682
  const roofAt = (i: number, z: number): [number, number, number] => [
    -722 + i * 0.195,
    72.29 + 0.148 * Math.cos((i * Math.PI) / 5),
    z,
  ]
  for (let i = 0; i < 20; i++) {
    const a = roofAt(i, -508.43),
      d = roofAt(i + 1, -508.43),
      e = roofAt(i, -506.41),
      f = roofAt(i + 1, -506.41)
    b.quad('flat', 0xcb3639, a, d, f, e)
    b.quad('flat', 0xad2836, a, e, f, d)
    for (const [u, v] of [
      [a, d],
      [e, f],
    ])
      b.rod(0xb52733, u, v, 0.098, 'matte', 'box')
  }
  const solid = (c: number, x: number, z: number, width: number, height: number, depth: number) => {
    b.box(c, x, 69.21 + height / 2, z, width, height, depth)
    if (s.access) s.access.colliders.push(s.access.walker.box(x, 69.21 + height / 2, z, width, height, depth, 0))
  }
  solid(metal, -721.78, -507.42, 0.14, 2.78, 1.47)
  solid(metal, -718.39, -507.8, 0.13, 2.84, 0.13)
  solid(0x70655b, -720.16, -507.77, 2.92, 0.56, 0.41)
  if (!s.near) return
  for (const dir of [-1, 1]) {
    b.box(0x35576b, -721.78 + dir * 0.081, 70.71, -507.42, 0.03, 1.93, 1.32)
    b.box(0x6dabc0, -721.78 + dir * 0.097, 70.15, -507.42, 0.02, 0.36, 1.32)
  }
  for (const x of [-721.78, -718.39]) {
    b.box(metal, x, 72.02, -507.42, 0.09, 0.14, 1.97)
    b.rod(metal, [x, 71.24, -507.8], [x, 72.03, -506.66], 0.069)
  }
  for (const z of [-508.16, -507.25, -506.68]) b.box(metal, -720.05, 72.08, z, 3.8, 0.09, 0.07)
}
function market(s: House) {
  const { w, parts, near, top, owned } = s,
    c = 0xf0dbc0
  const [corner, east] = body(s, c, 72.76, 0xb78560, [
    [0, 1.81, 1.46],
    [5.35, 6.69, 0.94],
  ])
  const faces = bay(
    w,
    [
      [-0.77, 0],
      [-0.77, 1.02],
      [3.69, 1.02],
      [3.69, 0],
    ],
    72.7,
    top,
    c,
    parts,
  )
  shelter(s)
  if (!near) return
  const side = new Wall(w.b, ...s.ring.at(-1)!, ...s.ring[0])
  for (const y of [73.69, 77.03]) {
    light(faces[1], 2.23, y, 3.61, 1.81, 2, white)
    light(w, 5.9, y, 1.31, 1.74, 1, ivory)
    oval(w, 4.44, y + 0.8, 0.56, 0.27, white)
    light(side, side.len / 2, y, 2.37, 1.86, 2)
  }
  portal(corner, 0.965, 69.11, 1.34, 0x332829, 0xd4b67b)
  pane(corner, 0.965, 69.55, 1.12, 1.67, 0x282329, wood)
  brick(new Wall(w.b, ...s.ring.at(-1)!, ...point(w, 0, -1.46)), 68.53, 72.68, 0xb17a53)
  opening(w, 0, 1.81, 72.31, 72.76, ivory, ivory)
  if (s.access) s.access.colliders.push(s.access.walker.box(...w.pt(0.08, 70.87, 0.09), 0.14, 3.83, 0.14, 0))
  grille(east, east.len / 2, 1.22, iron)
  for (const [l, r] of [
    [1.81, 5.35],
    [6.69, 6.92],
  ])
    brick(panel(w, l, r, 0), 68.82, 72.74, 0xb17a53)
  w.face('flat', 0xe6c4b8, 2.03, 69.82, 1.15, 2.19, 0.041)
  light(w, 4.26, 69.75, 1.8, 2.13, 2, wood)
  bars(w, 4.26, 69.86, 1.71, 2.01, iron)
  for (const f of faces) for (const y of [72.69, 73.35, top]) band(f, y, ivory, 0.17, 0.25)
  sign(faces[1], owned, 'GROCERY MART', '#272325', 2.23, 72.78, 4.21, 0.49, 0.13)
  w.ledge(white, 0.22, 71.69, 0.54, 0.28, 0.075, 0.21)
  sign(w, owned, 'ATM', '#a02126', 0.22, 71.59, 0.51, 0.21, 0.262)
  w.b.post(ivory, ...w.pt(0.08, 68.92, 0.09), 3.83, 0.14)
}
function studio(s: House) {
  const { w, near, parts, top } = s,
    c = 0x988b7c,
    trim = 0x51443e
  const [entry, gate] = body(s, c, 73.33, trim, [
    [0.11, 1.38, 0.67],
    [4.23, 6.17, 0.81],
  ])
  pair(w, parts, near, 4.57, 3.09, 73.59, top, c, ivory, 1)
  if (!near) return
  cladding(w, 73.36, top, 0x70685e)
  light(w, 1.84, 74.54, 1.33, 1.8)
  portal(entry, 0.635, 69.37, 0.98, ivory, dark)
  light(entry, 0.63, 71.26, 0.87, 0.43, 1, dark, 0)
  grille(gate, 0.97, 1.8, dark)
  pane(w, 2.82, 70.08, 2.71, 2.23, 0x453f3b, ivory)
  for (let x = 1.55; x < 4.18; x += 0.23) w.face('flat', 0x685c52, x, 69.34, 0.029, 0.68, 0.029)
  sign(w, s.owned, 'O P A', '#e2e3db', 3.12, 70.29, 1.34, 0.36, 0.097)
  light(w, 3.81, 72.28, 4.58, 0.87, 5, ivory, 0)
}
function charcoal(s: House) {
  const { w, near, parts, top } = s,
    c = 0x302e2d
  const [entry, stair] = body(s, c, 73.29, 0x8c876f, [
    [2.94, 4.36, 0.99],
    [4.47, 5.4, 2.03],
  ])
  pair(w, parts, near, 1.8, 3.28, 73.56, top, c, c, 1)
  steps(s, stair, 70.32, 0xab5a45)
  if (!near) return
  light(w, 4.34, 74.2, 1.39, 1.95, 1, ivory)
  band(w, 73.5, c, 0.3, 0.25)
  portal(entry, 0.71, 69.9, 1.02, ivory, white)
  for (let j = 0; j < 4; j++) entry.ledge(0xcac4b8, 0.71, 70.5 + j * 0.39, 0.94, 0.025, 0.035, 0.065)
  pane(w, 1.48, 70.42, 2.68, 2.18, 0x65788f, ivory, 1, true)
  w.ledge(white, 1.48, 70.34, 2.63, 0.08, 0.1, 0.07)
  w.ledge(c, 2.33, 73.02, 4.43, 1.08, 0.15, 0.085)
  w.ledge(white, 2.33, 73.02, 4.23, 0.93, 0.04, 0.18)
  for (const x of [4.41, 5.46]) w.ledge(c, x, 71.67, 0.12, 4.01, 0.11, 0.078)
}
function twinShops(s: House) {
  const { w, parts, near, top } = s,
    c = 0xecdabb
  const [left, stairs, right] = body(s, c, 75.32, c, [
    [3.37, 4.62, 1.04],
    [4.93, 7.08, 5.96],
    [7.38, 8.63, 0.55],
  ])
  for (const x of [1.94, 9.93]) pair(w, parts, near, x, 3.52, 74.64, top, c, c)
  // The upper landing is dark in both angles. Continue the visible run
  // inside the stairwell and leave a full door height above it.
  steps(s, stairs, 72.81, 0x9d7567)
  if (!near) return
  for (const y of [75.78, 79.17]) light(w, 5.96, y, 2.29, 1.55, 2, ivory)
  for (const x of [4.77, 7.22]) {
    w.ledge(ivory, x, 72.29, 0.27, 4.63, 0.23, 0.088)
    for (const dx of [-0.06, 0.06]) w.ledge(0xb39e88, x + dx, 72.38, 0.021, 4.24, 0.04, 0.207)
  }
  for (const [x, width] of [
    [2.53, 4.1],
    [9.48, 4.16],
  ])
    light(w, x, 73.04, width, 0.9, 4, dark, 0)
  for (const [x, y] of [
    [1.86, 70.63],
    [10, 71.2],
  ]) {
    w.ledge(0x252425, x, y - 0.63, 2.89, 1.15, 0.06, 0.033)
    if (x < 4) pane(w, x, y + 0.23, 2.86, 72.87 - y - 0.23, 0x7d8782, dark, 2, true)
    else light(w, x, y, 2.86, 72.87 - y, 2, dark, 0)
  }
  entrance(left, wood, dark)
  entrance(right, dark, dark)
  for (let i = 0; i < 4; i++) w.ledge(0xe7d2b1, 6, 74.38 + i * 0.074, 2.69, 0.041, 0.13, 0.09)
  w.ledge(c, 6, 74.91, 2.67, 0.78, 0.08, 0.047)
}
function rounds(s: House) {
  const { w, near } = s,
    c = 0xe4e1d7
  const [entry, east] = body(s, c, 75.12, c, [
    [2.42, 3.63, 0.3],
    [5.96, 6.98, 0.8],
  ])
  for (const x of [1.83, 5.21]) roundBay(s, x, 2.95, 75.18, c, 1, c)
  if (!near) return
  for (const x of [1.29, 4.81]) light(w, x, 71.69, 2.08, 2.13, 2, dark, 0.31)
  light(w, 3.03, 73.92, 5.63, 0.77, 5, dark, 0)
  portal(entry, 0.605, 71.28, 1.08, 0x3b352e, ivory)
  for (const y of [71.53, 72.24, 73.01]) entry.ledge(0x867463, 0.61, y, 1.01, 0.14, 0.08, 0.08)
  entrance(east, 0x857b6b)
}
function cards(s: House) {
  const { w, near, owned } = s,
    c = 0xd6c3a4,
    red = 0xc32030
  const [shop] = body(s, c, 74.85, c, [[3.61, 5.22, 1.12]])
  w.ledge(red, 2.67, 75.06, 5.61, 1.08, 0.84, 0.39)
  if (!near) return
  light(w, 1.93, 71.97, 3.21, 2.49, 2, iron, 0.72)
  entrance(shop, wood, iron)
  for (const [x, y, c] of [
    [0.83, 73.9, 0xe8ce95],
    [2.09, 73.89, 0x394f45],
    [3, 73.92, ivory],
    [1.36, 72.36, 0x986440],
    [2.83, 72.49, 0x496060],
  ]) {
    w.face('flat', c, x - 0.27, y, 0.54, 0.26, 0.107)
    w.face('flat', 0x4f463b, x - 0.24, y + 0.08, 0.48, 0.042, 0.115)
  }
  sign(w, owned, 'OPEN', '#eb4843', 2.58, 73.41, 0.75, 0.22, 0.121)
  sign(w, owned, "HOPE'S", '#fffbf2', 2.67, 75.04, 2.6, 0.41, 0.84)
  sign(w, owned, 'SPORTS CARDS & STATIONERY', '#fffbf2', 2.67, 74.78, 3.51, 0.21, 0.84)
  sign(w, owned, '1368', '#fffbf2', 2.67, 74.56, 1.05, 0.22, 0.84)
  for (const x of [0.59, 4.85])
    for (const d of [-1, 1]) w.b.post(white, ...w.pt(x + d * 0.097, 74.89, 0.86), 0.22, 0.16)
}
function stepped(s: House) {
  const { w, near, top } = s,
    c = 0xe8d4b4
  const [gate] = body(s, c, 75.09, c, [[0.41, 2.56, 0.37]])
  w.ledge(c, 2.95, top + 0.21, 2.5, 0.61, 0.32, 0.024)
  w.ledge(ivory, 2.95, top + 0.54, 2.57, 0.075, 0.32, 0.032)
  band(w, 76.02, 0xd2bc9d, 0.29, 0.46)
  if (!near) return
  grille(gate, 1.075, 2, 0x96816e)
  pane(w, 4.27, 72.87, 2.69, 2.29, 0x9fada9, ivory, 4)
  w.ledge(ivory, 4.27, 74.43, 2.67, 0.04, 0.06, 0.075)
  w.ledge(ivory, 4.27, 73.29, 2.63, 0.61, 0.07, 0.11)
  for (const x of [3.31, 3.95, 4.59]) w.ledge(0x785755, x, 73.39, 0.56, 0.43, 0.05, 0.17)
}
function display(s: House) {
  const { w, near, top, parts } = s,
    c = 0xaca298,
    trim = 0x514b44
  const [entry, center] = body(s, c, 76.67, 0xc5b9a8, [
    [0.11, 1.5, 2.18],
    [3.61, 5.89, 0.75],
  ])
  steps(s, entry, 72.98, 0x967664)
  for (const x of [2.31, 6.62]) pair(w, parts, near, x, 4.03, 76.69, top, c, ivory, 1)
  if (!near) return
  opening(w, 0.11, 1.5, 75.02, 76.66, c, c)
  cladding(w, 76.68, top, 0x7a705f)
  for (const x of [0.57, 1.71]) door(center, x, 72.86, 0.98, trim, 0x988a70)
  for (const [x, span] of [
    [2.61, 1.88],
    [7.18, 2.48],
  ]) {
    if (x > 6) pane(w, x, 73.33, span, 2.23, 0xbac1ba, trim)
    else light(w, x, 73.33, span, 2.23, 1, trim, 0)
    light(w, x, 72.88, span - 0.41, 0.33, 1, iron, 0)
  }
  for (const x of [3.33, 6.82]) light(w, x, 75.65, 3.31, 0.74, 3, trim, 0)
}
function gallery(w: Wall, x: number, width: number, y: number) {
  const c = 0x777473
  railing(w, x, y, width, 1.07, c)
  for (let i = 0; i < Math.round(width / 0.15); i++)
    w.ledge(c, x - width / 2 + 0.08 + i * 0.15, y, 0.051, 0.07, 1.1, 0.54)
  for (const z of [0.1, 1]) w.ledge(c, x, y, width, 0.11, 0.075, z)
  for (const u of [x - width * 0.4, x + width * 0.4]) w.b.rod(c, w.pt(u, y - 0.69, 0.05), w.pt(u, y, 0.98), 0.061)
}
function ladder(w: Wall, x: number, y: number, height: number) {
  for (const dx of [-0.29, 0.29]) w.ledge(iron, x + dx, y + height / 2, 0.058, height, 0.056, 1.1)
  for (let h = 0.16; h < height; h += 0.31) w.ledge(iron, x, y + h, 0.6, 0.049, 0.062, 1.1)
}
function balcony(s: House) {
  const { w, near, parts, top } = s,
    c = 0xf1dfc9
  const [small, gate] = body(s, c, 76.91, c, [
    [4.57, 5.64, 0.22],
    [6.03, 8.39, 0.54],
  ])
  const face = bay(
    w,
    [
      [5.48, 0],
      [5.48, 0.94],
      [8.56, 0.94],
      [8.56, 0],
    ],
    76.9,
    top,
    c,
    parts,
  )[1]
  if (!near) return
  for (const y of [76.87, 79.96]) {
    w.ledge(c, 1.86, y, 3.61, 0.41, 1.09, 0.49)
    light(w, 1.84, y + 0.34, 3.17, 2.08, 3, iron, 0)
    railing(w, 1.83, y + 0.18, 3.51, 1.01, dark)
    light(face, 1.54, y + 0.76, 2.69, 1.72, 3, dark, 0.38)
    face.ledge(0xc9a064, 1.54, y + 0.61, 2.66, 0.46, 0.053, 0.038)
  }
  gallery(w, 4.51, 1.92, 80.03)
  pane(w, 1.96, 75.09, 2.62, 1.06, 0x8d8a80, dark, 3)
  light(w, 5.11, 75.69, 1.07, 0.91, 1, dark, 0)
  for (let i = 0; i < 5; i++) {
    const u = i * 0.207 + 0.105
    small.ledge(iron, u, 74.65, 0.032, 2.44, 0.03, 0.116)
    for (const d of [0, 0.74, 1.48])
      for (const r of [-1, 1])
        w.b.rod(iron, small.pt(u, 73.75 + d, 0.13), small.pt(u + r * 0.108, 74.12 + d, 0.13), 0.026)
  }
  light(gate, 1.18, 73.5, 2.31, 3.14, 3, dark, 0.69)
  bars(gate, 1.18, 73.58, 2.25, 3.01, dark)
}
function circle(s: House) {
  const { w, near, top } = s,
    c = 0xc3bbaa
  const [entry] = body(s, c, 77.68, c, [[5.19, 6.44, 0.26]])
  if (!near) return
  oval(w, 0.74, 76.32, 0.36, 0.49, ivory)
  for (const y of [74.86, 78.87]) {
    light(w, 3.06, y, 3.22, 2.14, 3, ivory, 0.7)
    bars(w, 3.06, y, 3.12, 1.48, 0x9a958a)
  }
  grille(entry, 0.625, 1.09, 0xa69990)
  opening(w, 5.19, 6.44, 76.43, 77.43, c, ivory)
  for (const y of [77.57, 77.84, top]) band(w, y, ivory, 0.14, 0.24)
}
function burgundy(s: House) {
  const { w, near, top, parts, ring } = s,
    c = 0xdec393,
    trim = 0x673129
  const [middle, entry] = body(s, c, 78.41, c, [
    [2.01, 3.09, 0.18],
    [4.81, 5.91, 0.39],
  ])
  // A two metre rise begins at the last bay toward Lynch.
  shell(w.b, parts, [[-652.68, -523.91], [-646.23, -523.91], ring[2], ring[3]], top, 87.44, c)
  pair(w, parts, near, 2.48, 3.67, 78.44, top, c, trim)
  if (!near) return
  for (const y of [79.52, 82.89]) light(w, 5.33, y, 0.93, 1.49, 1, trim)
  band(w, 78.38, trim, 0.16, 0.28)
  w.ledge(trim, 2.55, 77.24, 4.66, 0.31, 0.13, 0.046)
  pane(w, 1.12, 75.16, 1.64, 1.9, 0xb8b193, 0x968b79)
  portal(middle, 0.54, 74.59, 0.99, 0xb9ad8f, 0xd6cdb6)
  middle.ledge(iron, 0.54, 75.56, 0.9, 0.053, 0.042, 0.1)
  w.ledge(trim, 3.97, 75.7, 1.61, 2.88, 0.054, 0.039)
  w.ledge(0xbba47e, 3.97, 75.7, 1.48, 2.72, 0.03, 0.09)
  grille(entry, 0.55, 0.99, trim)
  light(w, 5.36, 77.33, 1.04, 0.87, 1, trim, 0)
}
function landing(s: House) {
  const { w, parts, near, top } = s,
    c = 0xd1ba9d
  const [entry] = body(s, c, 78.86, c, [[4.37, 6.19, 1.28]])
  roundBay(s, 5.27, 2.85, 78.92, c, 2, c)
  if (!near) return
  for (const [a, b] of [
    [0, 0.63],
    [3.78, 4.37],
    [6.19, w.len],
  ])
    brick(panel(w, a, b, 0), 74.48, 78.99, 0x9e6246)
  pane(w, 2.16, 76.09, 2.91, 2.32, 0x617170, iron, 4)
  w.ledge(iron, 2.16, 77.8, 2.84, 0.051, 0.066, 0.076)
  entry.ledge(0x9c543e, 0.91, 75.44, 1.8, 0.103, 1.38, 0.65)
  light(entry, 0.91, 75.32, 1.69, 2.86, 2, 0x9a8d7e, 0.75)
  for (const y of [78.98, 81.71]) {
    light(w, 2.04, y + 0.5, 2.58, 1.66, 3, white)
    gallery(w, 1.97, 3.75, y)
  }
  ladder(w, 1.21, 78.97, 5.65)
  band(panel(w, 0, 3.89, 0), top + 0.21, c, 0.51, 0.17)
}
function paired(s: House) {
  const { w, near, top, parts } = s,
    c = 0xb5a796
  const [entry] = body(s, c, 80.32, c, [[4.26, 6.46, 1.98]])
  steps(s, entry, 76.28, 0xa56750, 0.88, 2)
  for (const x of [2.05, 8.6]) pair(w, parts, near, x, 3.86, 80.41, top, c, ivory)
  if (!near) return
  cladding(panel(w, 0, 4.25, 0), 75.63, 80.33, 0x9b8b79)
  cladding(panel(w, 6.46, w.len, 0), 75.63, 80.33, 0x9b8b79)
  cladding(w, 80.33, top, 0x9b8b79)
  w.face('flat', c, 4.25, 78.96, 2.22, 1.38, 0.006)
  for (const x of [2.05, 8.6]) {
    light(w, x, 77.26, 2.69, 2.23, 3, ivory, 0.6)
    for (const dx of [-0.54, 0.54]) {
      light(w, x + dx, 76.11, 0.86, 0.66, 1, c, 0)
      bars(w, x + dx, 76.12, 0.79, 0.58, ivory)
    }
  }
  for (const y of [79.89, 83.72]) light(w, 5.36, y, 1.54, 1.94)
}
// The black-framed facade replaced a much lower roof. The survey
// still finds that lower plane at the rear, with a terrace between.
function fins(s: House) {
  const { w, near, top, parts } = s,
    c = 0xc6b7a8
  const [west, east] = body(
    s,
    c,
    79.64,
    dark,
    [
      [0.19, 1.61, 0.74],
      [4.39, 5.82, 0.55],
    ],
    82.33,
  )
  shell(
    w.b,
    parts,
    [s.ring[0], s.ring[1], ...s.ring.slice(2, 5), [-622.97, -523.74], [-629.01, -523.74]],
    82.33,
    85.62,
    c,
  )
  shell(
    w.b,
    parts,
    [s.ring[0], s.ring[1], ...s.ring.slice(2, 5), [-622.97, -520.14], [-629.01, -520.14]],
    85.62,
    top,
    c,
  )
  const faces = bay(
    w,
    [
      [1.34, 0],
      [1.83, 0.77],
      [4.12, 0.77],
      [4.69, 0],
    ],
    79.64,
    top,
    dark,
    parts,
  )
  if (!near) return
  for (const f of faces) {
    for (let i = 0; i < 3; i++) {
      const y = 79.94 + i * 2.94
      f.face('flat', 0x8ba4a7, 0.046, y, f.len - 0.092, 2.68, 0.033)
      f.ledge(dark, f.len / 2, y - 0.126, f.len + 0.011, 0.24, 0.12, 0.026)
      for (let j = 0.1; j < f.len; j += 0.16) f.face('flat', 0x647d84, j, y, 0.018, 2.68, 0.04)
    }
  }
  for (const x of [1.24, 4.76]) w.ledge(c, x, 84.31, 0.33, 9.38, 0.36, 0.17)
  for (const f of [west, east]) {
    pane(f, f.len / 2, 76.13, 1.18, 3.19, 0x495458, 0x151719)
    f.ledge(iron, 0.23, 77.37, 0.05, 0.36, 0.068, 0.135)
  }
  pane(w, 3.02, 76.11, 2.73, 3.49, 0x516469, 0x151719)
}
function lime(s: House) {
  const { w, near, parts, top } = s,
    c = 0xc2c9a9
  const [doorway, gate] = body(s, c, 81.71, c, [
    [0.15, 1.12, 0.2],
    [4.92, 6.93, 0.37],
  ])
  for (const x of [1.92, 5.53]) pair(w, parts, near, x, 3.03, 81.82, top, c, ivory, 1)
  if (!near) return
  portal(doorway, 0.485, 76.46, 0.87, ivory, white)
  doorway.ledge(iron, 0.49, 77.65, 0.34, 0.061, 0.041, 0.08)
  pane(w, 2.35, 76.91, 2.27, 1.31, 0xbebfb7, ivory)
  light(w, 2.33, 79.19, 3.43, 1.87, 3, ivory)
  for (let j = 0; j < 10; j++) w.face('flat', 0xa6a283, 1.14, 76.62 + j * 0.17, 3.72, 0.015, 0.026)
  w.ledge(white, 2.45, 78.34, 4.87, 0.079, 0.085, 0.035)
  w.face('flat', c, 0.14, 78.33, 1, 3.38, 0.005)
  gate.face('flat', dark, 0.01, 76.3, 2, 5.11, 0.044)
  bars(gate, 1.01, 76.69, 1.91, 4.71, 0x86857f)
  for (const y of [77.29, 78.47])
    for (const dx of [-0.47, 0.47]) {
      const start = 1.01 + dx
      for (let i = 0; i < 10; i++) {
        const at = (j: number) =>
          gate.pt(start + 0.408 * Math.cos((Math.PI * j) / 5), y + 0.488 * Math.sin((Math.PI * j) / 5), 0.182)
        w.b.rod(0x99958c, at(i), at(i + 1), 0.043)
      }
    }
}
function carport(s: House) {
  const { w, near } = s,
    c = 0xbfc1c3
  const [garage] = body(s, c, 80.19, c, [[0.69, 11.14, 6.47]])
  for (const u of [5.96, 9.63]) {
    w.ledge(c, u, 78.38, 0.19, 3.62, 0.24, -0.11)
    if (s.access) s.access.colliders.push(s.access.walker.box(...w.pt(u, 78.38, -0.11), 0.19, 3.62, 0.24, 0))
  }
  if (!near) return
  garage.face('flat', 0x6a6a6a, 0, 75, garage.len, 5.17, 0.016)
  for (const [u, sign] of [
    [0.69, 1],
    [11.14, -1],
  ]) {
    const a = point(w, u, -0.02),
      b = point(w, u, -6.46)
    const side = new Wall(w.b, ...(sign === 1 ? a : b), ...(sign === 1 ? b : a))
    side.face('flat', 0x898a89, 0, 75, side.len, 5.17, 0.017)
  }
  light(garage, 6.17, 78.21, 2.64, 1.28, 3, iron)
  door(garage, 8.07, 77.61, 1.04, wood)
  for (const y of [80.26, 83.6]) {
    for (const x of [2.61, 8.06]) light(w, x, y + 0.51, 4.54, 1.61, 4, 0xd4d6d6, 0.34)
    gallery(w, 5.66, 11.13, y)
  }
  ladder(w, 5.57, 80.3, 6.62)
}
function salon(s: House) {
  const { w, parts, near, top, owned } = s,
    c = 0xc9bba2
  const [entry, shop] = body(s, c, 81.75, c, [
    [0.43, 2.75, 3.11],
    [5.12, 6.85, 0.65],
  ])
  steps(s, entry, 78.94, 0x8f857b)
  pair(w, parts, near, 1.7, 3.18, 81.77, top, c, ivory)
  roundBay(s, 5.1, 3.83, 81.76, c, 2, ivory)
  if (!near) return
  for (const x of [0.24, 2.91, 4.98, 6.96]) w.b.post(ivory, ...w.pt(x, 77.35, 0.1), 4.48, 0.24)
  for (const y of [81.52, 81.79]) band(w, y, ivory, 0.17, 0.33)
  for (let x = 0.2; x < w.len; x += 0.42) w.ledge(ivory, x, 81.31, 0.16, 0.31, 0.54, 0.23)
  light(w, 4.01, 78.47, 1.73, 2.21, 1, ivory, 0)
  w.ledge(iron, 4.01, 80.99, 1.85, 0.51, 0.09, 0.069)
  sign(w, owned, 'NAILS & WAXING', '#ffffff', 4.01, 80.83, 1.62, 0.28, 0.13)
  w.ledge(c, 1.59, 81.39, 2.37, 0.72, 0.07, 0.04)
  light(w, 1.59, 81.32, 2.11, 0.63, 3, white, 0)
  entrance(shop, 0x247e81)
  const side = new Wall(w.b, ...s.ring[1], ...s.ring[2])
  light(side, 1.73, 78.77, 2.01, 2.16, 1, ivory, 0)
  for (const y of [82.86, 86.62]) light(side, 1.91, y, 1.44, 1.98, 2, ivory)
}
