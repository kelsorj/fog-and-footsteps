// Pacific, north side, between Jones and Taylor. The city rings
// trace the projecting rooms. Use the 2023 roof returns and fit the
// lower openings separately to keep the walk clear under those rooms.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bay, bow, tileEdge, ivory, iron, panel, point, shell, type Part } from './houseDetails'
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
  west: number,
  east: number,
  front: number,
  roof: number,
  build: (s: House) => void,
]

const plans: Record<string, Plan> = {
  '0014116': [25, -417.06, 17, 0, -431.4, -417.06, -509.24, 93.42, jones],
  '0104605': [13, -410.25, 6, 12, -417.06, -410.13, -509.32, 88.99, gray],
  '0125680': [12, -410.13, 0, 5, -410.13, -402.58, -509.6, 89.37, blue],
  '0114717': [14, -396, 9, 10, -402.58, -395.94, -509.46, 88.46, canopy],
  '0115179': [8, -388.85, 6, 7, -395.94, -388.87, -509.53, 86.64, sand],
  '0128196': [9, -374.97, 6, 8, -381.86, -375.03, -509.74, 82.53, scallop],
  '0121373': [4, -367.8, 3, 0, -374.78, -367.8, -509.51, 85.01, shingles],
  '0157426': [10, -360.78, 7, 9, -367.8, -360.78, -509.5, 87.32, pink],
  '0116874': [6, -360.78, 0, 1, -360.78, -353.72, -509.07, 84.72, brackets],
  '0122610': [9, -346.68, 2, 8, -353.72, -346.58, -509.11, 85.6, olive],
  '0099294': [7, -346.59, 1, 2, -346.58, -339.64, -509.03, 81.95, powder],
  '0118118': [12, -332.69, 6, 7, -339.64, -332.71, -508.93, 83.01, stucco],
  '0121954': [17, -325.57, 14, 16, -332.71, -325.67, -509.03, 80.46, quoin],
  '0023251': [20, -314.84, 7, 18, -325.67, -303.56, -508.96, 80.75, taylor],
}
export function pacificNext5Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext5(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext5Site(lot.id)) return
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
function portal(w: Wall, x: number, y: number, span: number, paint: number, trim = ivory) {
  w.face('flat', trim, x - span / 2, y - 0.32, span, 2.71, 0.023)
  w.face('flat', paint, x - span / 2 + 0.049, y - 0.29, span - 0.098, 2.62, 0.046)
  w.ledge(iron, x + span * 0.33, y + 0.95, 0.048, 0.16, 0.08, 0.086)
}
function jambs(w: Wall, lo: number, hi: number, start: number, end: number, c: number) {
  const face = panel(w, lo, hi, 0.013)
  face.face('flat', c, 0, start, face.len, end - start, 0.028)
  for (let y = start; y < end; y += 0.12) face.ledge(iron, face.len / 2, y, face.len, 0.012, 0.037, 0.054)
}
function jones(s: House) {
  const { w, parts, near, top } = s,
    c = 0xc6a77e,
    trim = 0x9f805b,
    frame = 0x544940
  const [corner, shop, stairs] = body(s, c, 86.31, c, [
    [0.1, 2.07, 1.37],
    [8.47, 10.23, 1.15],
    [12.16, 14.03, 2.12],
  ])
  steps(s, stairs, 81.19, 0x938873, 1.02, 2)
  const side = new Wall(w.b, ...s.ring.at(-1)!, ...s.ring[0])
  const cornerWall = new Wall(w.b, ...point(side, side.len - 1.37, 0), ...point(w, 1.45, 0))
  const faces = bow(cornerWall, parts, cornerWall.len / 2, 3.69, 86.32, top, c, 5)
  for (const u of [5.64, 10.06]) pair(w, parts, near, u, 3.53, 86.4, top, c, trim)
  if (!near) return
  for (const f of faces) {
    for (const y of [87.17, 90.57]) {
      light(f, f.len / 2, y, f.len - 0.128, 1.87, 1, ivory)
      band(f, y - 0.58, trim, 0.21, 0.29)
    }
    band(f, top, trim, 0.21, 0.45)
  }
  for (const x of [7.79, 12.77]) for (const y of [87.58, 91.14]) light(w, x, y, 1.13, 0.9, 2, ivory, 0)
  cladding(w, 86.32, top, trim)
  for (const y of [86.15, 86.34]) band(w, y, trim, 0.15, 0.31)
  entrance(corner, dark, frame)
  light(w, 4.51, 82.43, 4.66, 2.03, 4, dark, 0)
  for (const [x, width] of [
    [3.47, 6.54],
    [9.43, 4.84],
  ])
    light(w, x, 84.71, width, 1.29, 7, frame, 0)
  light(w, 9.43, 84.04, 4.81, 0.63, 3, ivory, 0)
  for (const [l, r] of [
    [6.98, 8.45],
    [10.26, 11.84],
  ]) {
    const f = panel(w, l, r, 0)
    light(f, f.len / 2, 81.77, f.len, 2.15, 1, ivory, 0)
    f.ledge(0xd4bc84, f.len / 2, 81.05, f.len, 1.34, 0.1, 0.05)
    band(f, 81.65, 0x7baf97, 0.11, 0.09)
  }
  entrance(shop, 0xc8bba1)
  for (const [l, r] of [
    [11.87, 12.16],
    [14.03, w.len],
  ])
    jambs(w, l, r, 80.11, 81.36, 0xa9654e)
  cladding(panel(w, 11.87, 12.16, 0), 81.37, 86.06, trim)
  opening(w, 12.16, 14.03, 83.88, 84.85, c, c)
  w.ledge(c, 13.095, 85.5, 1.87, 1.31, 0.114, -0.033)
  // Keep the surveyed outline on Jones. Its tall bays carry upper windows only.
  for (const j of [9, 13]) {
    const f = new Wall(w.b, ...s.ring[j + 1], ...s.ring[j + 2])
    for (const y of [87.04, 90.46]) light(f, f.len / 2, y, f.len - 0.24, 1.95, 1, ivory)
  }
}
function gray(s: House) {
  const { w, parts, near, top } = s,
    c = 0x848b8a
  const [entry, garage] = body(s, c, 85.93, c, [
    [0.45, 2.86, 3.98],
    [4.06, 6.72, 0.36],
  ])
  steps(s, entry, 82.13, 0x575756, 2.88, 2)
  for (const u of [1.67, 5.19]) pair(w, parts, near, u, 3.29, 85.98, top, c, white, 1)
  if (!near) return
  for (const [l, r] of [
    [0, 0.45],
    [2.86, 3.35],
  ])
    jambs(w, l, r, 79.86, 82.09, 0x67635e)
  light(w, 4.97, 83.28, 2.66, 1.95, 3, white, 0)
  overhead(garage, 1.33, 2.5, 0x72777d, 0x666971, 2, true)
}
function blue(s: House) {
  const { w, parts, near, top } = s,
    c = 0x86a1b0
  const [entry, garage] = body(s, c, 82.24, c, [
    [0.72, 1.91, 1.35],
    [2.22, 7.12, 1.24],
  ])
  for (const u of [1.94, 5.61]) {
    pair(w, parts, near, u, 3.35, 85.85, top, c, white, 1)
    if (near) light(w, u, 83.14, 2.96, 1.99, 3, white, 0.74)
  }
  if (!near) return
  entrance(entry, dark, dark)
  garage.face('flat', white, 0, 79.01, garage.len, 2.74, 0.031)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 4; i++) garage.face('flat', 0x646765, 0.112 + i * 1.19, 79.19 + j * 0.493, 1.087, 0.393, 0.068)
  const ret = new Wall(w.b, ...point(w, 7.12, -1.24), ...point(w, 7.12, 0))
  for (const y of [79.8, 80.1, 81.16, 81.45]) light(ret, 0.74, y, 0.19, 0.21, 1, white, 0)
}
function canopy(s: House) {
  const { w, near, parts, top } = s,
    c = 0xece5d8,
    blue = 0x547c89
  const [entries] = body(s, c, 82.09, c, [[0.38, 3.47, 1.14]])
  for (const u of [1.84, 4.93]) pair(w, parts, near, u, 2.86, 82.12, top, c, 0xd6d2ca)
  if (!near) return
  for (let j = 0; j < 3; j++) portal(entries, 0.53 + j * 1.019, 79.03, 1.01, 0x733330)
  w.b.quad('flat', blue, w.pt(0.2, 81.63, 1.04), w.pt(3.67, 81.63, 1.04), w.pt(3.67, 81.94, 0), w.pt(0.2, 81.94, 0))
  w.ledge(blue, 1.94, 81.53, 3.51, 0.21, 0.1, 1.04)
  light(w, 4.98, 79.96, 2.23, 1.81, 3, white, 0)
  w.ledge(c, 5.51, 78.94, 1.95, 1.07, 0.65, 0.3)
  bars(w, 4.03, 78.54, 0.87, 0.9, 0x858482)
}
function sand(s: House) {
  const { w, near, parts, top } = s,
    c = 0xd3b284
  const [garage, entry] = body(
    s,
    c,
    80.98,
    c,
    [
      [0.38, 4.99, 0.82],
      [5.45, 6.86, 1.17],
    ],
    83.6,
  )
  // A lower rear roof begins at the west light well.
  shell(w.b, parts, [s.ring[0], s.ring[1], [-388.87, -517.48], [-395.94, -517.48]], 83.6, top, c)
  if (!near) return
  overhead(garage, garage.len / 2, 4.51, 0xbd9663, 0xb98f5c, 4)
  opening(w, 5.45, 6.86, 79.87, 80.98, c, c)
  entrance(entry, wood)
  bars(entry, 0.71, 78.28, 0.93, 1.65, ivory)
  for (const [y, x, width] of [
    [81.61, 4.52, 4.76],
    [84.61, 5.24, 3.31],
    [84.61, 1.82, 1.02],
  ]) {
    light(w, x, y, width, 1.42, Math.round(width * 1.37), 0x8d7960, 0)
  }
  for (const [y, l] of [
    [81.61, 2.11],
    [84.61, 1.28],
  ])
    cladding(panel(w, 0, l, 0), y, y + 1.38, 0x947a54)
  band(w, top, c, 0.13, 0.36)
}
function scallop(s: House) {
  const { w, near, parts, top } = s,
    c = 0xd4b4a9
  const [stairs, garage, back] = body(s, c, 81.72, c, [
    [0.08, 1.48, 4.53],
    [3.49, 5.36, 0.34],
    [5.73, 6.65, 0.32],
  ])
  steps(s, stairs, 79.14, 0xb48870, 3.92)
  const faces = bow(w, parts, 3.49, 3.84, 79.02, top, c, 5)
  if (!near) return
  for (const f of faces) {
    const x = f.len / 2
    light(f, x, 79.59, f.len - 0.142, 1.73, 1, white, 0)
    for (let j = 0; j < 12; j++) {
      const a = (n: number) =>
        f.pt(x + 0.296 * Math.cos((Math.PI * n) / 12), 81.36 + 0.226 * Math.sin((Math.PI * n) / 12), 0.08)
      w.b.rod(ivory, a(j), a(j + 1), 0.057)
    }
    tileEdge(f, top)
    band(f, 79.1, ivory, 0.114, 0.16)
  }
  tileEdge(panel(w, 0, 1.56, 0), top)
  overhead(garage, 0.935, 1.75, c, 0xb39488, 1)
  entrance(back, c, ivory)
  opening(w, 0.08, 1.48, 80.94, 81.72, c, c)
}
function shingles(s: House) {
  const { w, near, top, parts } = s
  const [garage, entry] = body(s, white, 79.09, white, [
    [0.27, 4.87, 1.34],
    [5.31, 6.84, 1.66],
  ])
  steps(s, entry, 76.09, 0xa0a988)
  const f = bay(
    w,
    [
      [0.02, 0],
      [0.02, 1.01],
      [6.93, 1.01],
      [6.93, 0],
    ],
    79.12,
    top,
    white,
    parts,
  )[1]
  if (!near) return
  overhead(garage, 2.3, 4.47, 0xd2cfbd, 0xb8b4a4, 4, true)
  for (const u of [0.47, 1.53, 2.65, 3.71, 4.55])
    for (const dx of [-0.12, 0, 0.12]) garage.ledge(wood, u + dx, 78.71, 0.055, 0.49, 0.083, 0.04)
  jambs(w, 4.88, 5.3, 75.46, 79.02, 0x827c6a)
  for (const x of [1.86, 5.05]) for (const y of [80.1, 83.07]) light(f, x, y, 2.71, 1.52, 3, 0x564335, 0)
  for (const x of [0.22, 3.46, 6.69]) {
    f.ledge(wood, x, 82.05, 0.47, 5.87, 0.09, 0.044)
    for (let i = 0; i < 29; i++) f.ledge(0xaf7553, x, 79.21 + i * 0.197, 0.39, 0.172, 0.11, 0.08)
  }
  band(f, top, white, 0.22, 0.44)
}
function pink(s: House) {
  const { w, parts, near, top } = s,
    c = 0xe0929d,
    trim = 0x873d45
  const [stairs, garage, side] = body(s, c, 80.57, c, [
    [0.28, 2.14, 3.44],
    [3.96, 5.97, 0.16],
    [6.04, 6.84, 0.27],
  ])
  steps(s, stairs, 76.73, 0xb79576)
  const west = bay(
    w,
    [
      [0.09, 0],
      [0.09, 0.77],
      [2.31, 0.77],
      [2.31, 0],
    ],
    80.65,
    84.04,
    c,
    parts,
  )[1]
  const east = bay(
    w,
    [
      [3.23, 0],
      [4.11, 0.89],
      [5.78, 0.89],
      [6.61, 0],
    ],
    80.34,
    84.04,
    c,
    parts,
  )
  if (!near) return
  light(west, 1.11, 81.31, 1.61, 1.91, 1, trim, 0.8)
  for (const face of east) light(face, face.len / 2, 81.07, face.len - 0.19, 1.93, 1, trim, 0.8)
  light(w, 4.71, 77.61, 2.19, 1.97, 2, trim, 0.74)
  band(w, 84.06, c, 0.18, 0.92)
  for (const x of [0.94, 2.63, 4.36, 6.04]) light(w, x, 84.86, 1.23, 1.29, 2, trim, 0)
  for (let i = 0; i < 13; i++) garage.ledge(c, 1.005, 75.02 + 0.15 * i, 1.93, 0.14, 0.078, 0.06)
  portal(side, 0.4, 75.09, 0.77, c, trim)
  w.ledge(0x857464, 3.29, 77.53, 0.4, 0.4, 0.09, 0.057)
}
function brackets(s: House) {
  const { w, near, top } = s,
    c = 0xe3c077,
    trim = 0x9c8768,
    iv = 0xe6dbc0
  const [stairs, garage, gate] = body(s, c, 77.86, c, [
    [0.37, 2.54, 1.98],
    [3.18, 5.68, 0.46],
    [6.04, 6.9, 0.32],
  ])
  steps(s, stairs, 75.32, 0x9c8768, 0.88, 2)
  if (!near) return
  opening(w, 0.37, 2.54, 77.13, 77.86, c, c)
  opening(w, 3.18, 5.68, 77.02, 77.86, c, c)
  overhead(garage, 1.25, 2.37, 0xc9bd99, 0xab9c78, 3)
  for (const x of [0.46, 1.25, 2.04]) {
    for (let n = 0; n < 8; n++) {
      const t = (j: number) =>
        garage.pt(x + 0.214 * Math.cos((j * Math.PI) / 8), 76.44 + 0.153 * Math.sin((j * Math.PI) / 8), 0.13)
      w.b.triangle('flat', iron, t(n), t(n + 1), garage.pt(x, 76.44, 0.13))
      if (n % 2 === 0) w.b.rod(iv, t(n), garage.pt(x, 76.44, 0.14), 0.023)
    }
  }
  grille(gate, 0.43, 0.76)
  for (const x of [1.78, 5.18]) {
    light(w, x, 78.86, 2.73, 2.03, 4, iv, 0.8)
    light(w, x, 82.21, 2.73, 1.72, 4, iv, 0)
    w.ledge(trim, x, 82.07, 2.93, 0.148, 0.34, 0.13)
    w.ledge(trim, x, 81.67, 2.43, 0.063, 0.057, 0.064)
    for (const u of [-1, 0, 1]) w.ledge(0x8a5744, x + u, 81.67, 0.19, 0.17, 0.11, 0.08)
  }
  for (const y of [78.44, top]) band(w, y, trim, 0.12, 0.38)
  for (let i = 0; i < 12; i++) w.ledge(c, 0.29 + i * 0.59, 78.25, 0.119, 0.24, 0.29, 0.17)
}
function olive(s: House) {
  const { w, near, parts, top } = s,
    c = 0x95968b
  const [side, entry, garage] = body(s, c, 79.26, c, [
    [0.32, 1.25, 0.06],
    [1.63, 3.76, 4.17],
    [4.32, 6.83, 1.29],
  ])
  steps(s, entry, 75.86, 0x998675, 3.07, 2)
  for (const u of [1.81, 5.33]) pair(w, parts, near, u, 3.32, 79.34, top, c, ivory)
  if (!near) return
  portal(side, 0.465, 74.13, 0.92, 0xcac9b8)
  overhead(garage, 1.255, 2.4, 0xb5afa0, 0x9b9486, 3)
  light(w, 0.79, 76.82, 0.77, 1.72, 1, white, 0.52)
  for (const u of [4.89, 6.18]) light(w, u, 76.75, 1.18, 1.86, 1, white, 0.54)
  w.ledge(white, 2.695, 78.6, 2.38, 0.17, 0.32, 0.11)
  w.ledge(c, 2.695, 78.96, 2.17, 0.63, 0.11, -0.045)
}
function powder(s: House) {
  const { w, near, owned, top } = s,
    c = 0xaec4d1,
    under = 0x505257
  const [entry] = body(s, c, 75.35, c, [[2.71, 4.39, 0.22]])
  if (!near) return
  for (const [l, r, x] of [
    [0, 2.71, 1.35],
    [4.39, w.len, 5.61],
  ]) {
    jambs(w, l, r, 72.3, 74.9, under)
    w.face('flat', dark, x - 0.39, 73.54, 0.78, 0.69, 0.111)
    for (let i = 0; i < 6; i++) w.ledge(0x8a8a88, x, 73.6 + i * 0.1, 0.76, 0.034, 0.079, 0.13)
    for (const y of [75.81, 79.21]) light(w, x, y, 1.36, 1.91, 1, white)
  }
  light(entry, 0.84, 73.06, 1.63, 2.21, 2, 0x54565b, 0.42)
  light(w, 3.55, 77.71, 1.91, 1.98, 3, white, 0)
  sign(w, owned, '1126-1130', '#3b3937', 3.55, 75.49, 2.21, 0.19)
  for (let j = 0; j < 25; j++) w.ledge(white, 0.14 + 0.277 * j, top - 0.19, 0.097, 0.17, 0.182, 0.2)
}
function stucco(s: House) {
  const { w, near, owned } = s,
    c = 0xebe7d3
  const [gate, stepside] = body(s, c, 75.37, c, [
    [0.25, 1.16, 0.24],
    [2.36, 3.29, 1.59],
  ])
  steps(s, stepside, 72.79, ivory, 0.91)
  if (!near) return
  grille(gate, 0.45, 0.84, 0x8b8983)
  light(w, 4.99, 73.49, 2.42, 1.54, 1, ivory, 0)
  w.face('flat', 0x769384, 3.95, 73.55, 2.12, 1.36, 0.096)
  for (let j = 0; j < 4; j++) sign(w, owned, '1120'[j], '#413634', 2.17, 74.86 - j * 0.239, 2.29, 0.245, 0.045)
  for (const y of [76.22, 78.66, 81.05]) light(w, 1.35, y, 2.11, 1.32, 2, white, 0.47)
  for (const u of [3.86, 5.67]) for (const y of [76.79, 80.11]) light(w, u, y, 1.12, 1.89, 1, white)
}
function quoin(s: House) {
  const { w, parts, near, top } = s,
    c = 0xa59a91,
    stone = 0x736565
  const [gate, garage] = body(s, c, 75.53, c, [
    [0.61, 2.55, 0.25],
    [3.63, 6.21, 0.39],
  ])
  pair(w, parts, near, 1.68, 2.86, 77.21, top, c, white, 1)
  pair(w, parts, near, 5.18, 2.98, 74.21, top, c, white)
  if (!near) return
  for (const [u, base] of [
    [1.68, 77.21],
    [5.18, 74.21],
  ]) {
    for (const x of [u - 0.697, u + 0.697])
      for (let y = base + 0.42; y < top - 0.33; y += 0.42) w.ledge(white, x, y, 0.19, 0.226, 0.14, 1.069)
  }
  grille(gate, 0.97, 1.86, 0x726863)
  gate.face('flat', dark, 0.032, 73.5, 1.87, 1.99, 0.03)
  garage.face('flat', c, 0, 73.68, garage.len, 1.85, 0.019)
  garage.ledge(c, 1.29, 73.79, 2.58, 0.17, 0.41, 0.21)
  bars(gate, 0.97, 73.51, 1.84, 1.85, 0x675950)
  for (const u of [0.4, 2.73]) w.ledge(ivory, u, 74.52, 0.26, 1.85, 0.16, 0.067)
  for (const y of [75.49, 76.11]) w.ledge(ivory, 1.57, y, 2.53, 0.164, 0.31, 0.133)
  for (let i = 0; i < 13; i++) w.ledge(ivory, 0.58 + 0.164 * i, 75.8, 0.078, 0.53, 0.13, 0.1)
  overhead(garage, 1.29, 2.41, 0x847571, stone, 1, true)
  for (const [l, r] of [
    [0, 0.61],
    [2.55, 3.63],
    [6.21, w.len],
  ])
    jambs(w, l, r, 71.01, 73.61, stone)
  for (const [l, r] of [
    [0, 0.61],
    [2.55, w.len],
  ])
    band(panel(w, l, r, 0), 73.66, white, 0.089, 0.22)
  for (let j = 0; j < 19; j++) w.ledge(white, 0.16 + 0.366 * j, top - 0.22, 0.163, 0.16, 0.221, 0.22)
}
function taylor(s: House) {
  const { w, near, parts, top, owned } = s,
    c = 0xd3c2a4,
    base = 0x40525e
  const [gate, doorway, corner] = body(s, c, 73.04, base, [
    [4.61, 6.21, 0.18],
    [9.63, 10.84, 0.24],
    [20.52, 21.98, 1.06],
  ])
  for (const x of [2.31, 8.06]) pair(w, parts, near, x, 3.9, 77.41, top, c, ivory, 1)
  for (const u of [14.88, 20.45]) {
    const faces = bow(w, parts, u, 3.21, 73.39, top, c, 4)
    if (near)
      for (const face of faces)
        for (const y of [74.49, 77.91]) light(face, face.len / 2, y, face.len - 0.14, 1.93, 1, ivory, 0.61)
  }
  if (!near) return
  grille(gate, 0.8, 1.56, 0x868483)
  opening(w, 4.61, 6.21, 73.19, 74.02, c, ivory)
  w.face('flat', iron, 4.63, 73.01, 1.57, 0.56, 0.017)
  bars(w, 5.42, 73.02, 1.42, 0.44, 0x999490)
  for (const x of [1.49, 3.51]) {
    light(w, x, 71.58, 0.98, 1.21, 1, iron, 0)
    bars(w, x, 71.62, 1, 1.23, 0x7d807b)
  }
  entrance(doorway, dark, dark)
  w.ledge(0x242336, 10.23, 73.51, 2.52, 0.83, 1.08, 0.52)
  sign(w, owned, '1106', '#efeee6', 10.23, 73.19, 2.57, 0.28, 1.076)
  light(w, 7.88, 71.16, 2.31, 1.68, 1, dark, 0)
  for (const u of [2.34, 8.12]) light(w, u, 74.41, 2.94, 1.86, 3, ivory)
  for (const y of [74.54, 77.97]) light(w, 11.38, y, 2.2, 1.85, 2, ivory, 0)
  for (const x of [5.27, 17.66]) light(w, x, 78.09, 1.05, 1.48, 1, ivory)
  const shop = panel(w, 14.03, w.len, 0)
  light(shop, 4.01, 71.78, 7.92, 0.99, 10, iron, 0)
  light(shop, 3.17, 70.01, 6.17, 1.65, 3, dark, 0)
  shop.face('flat', 0x81979d, 0.17, 70.17, 6, 1.27, 0.102)
  entrance(corner, dark, dark)
  band(shop, 72.96, iron, 0.24, 0.37)
}
