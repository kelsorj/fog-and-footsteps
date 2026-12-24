// Pacific north side between Gough and Franklin. Roof levels from 2023 USGS.
// Follow the city side walls and keep the upper projections above walking height.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bow, ridge, shrub, volume, railing, iron, panel, point, shell, type Part } from './houseDetails'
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
  '0004481': [15, -1439.03, 7, 13, -1456.9, -1441.05, -512.78, 92.8, gough],
  '0005068': [19, -1438.8, 4, 12, -1438, -1420.73, -512.82, 87.94, flanking],
  '0004331': [24, -1420.73, 0, 8, -1420.73, -1394.3, -512.52, 86.42, whitePair],
  '0008368': [19, -1379.73, 11, 18, -1393, -1378.75, -514.56, 73.72, turret],
  '0007405': [9, -1379.46, 0, 2, -1378.75, -1364.39, -512.86, 83.82, pink],
  '0002822': [6, -1364.38, 0, 1, -1364.38, -1331.2, -512.61, 92.86, franklin],
}
export function pacificNext11Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext11(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext11Site(lot.id)) return
  const [size, x, first, last, x1, x2, z, top, build] = plans[lot.id],
    p = lot.p
  if (p.length !== size || p[0][0] !== x) return
  const rear: Point[] =
    build === gough
      ? [
          [x2, -547.17],
          [x1, -547.17],
        ]
      : build === franklin
        ? [[x2, -540.37], ...p.slice(3)]
        : build === turret
          ? p.slice(1, first)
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
function canopy(w: Wall, y: number) {
  const at = (i: number, d: number) =>
    w.pt(1.58 + 1.58 * Math.cos((i * Math.PI) / 14), y + 0.76 + 0.83 * Math.sin((i * Math.PI) / 14), d)
  for (let i = 0; i < 14; i++) {
    const a = at(i, 0),
      b = at(i, 2.59),
      c = at(i + 1, 2.59),
      d = at(i + 1, 0)
    w.b.quad('flat', i % 2 ? 0x947357 : 0xb08a65, a, b, c, d)
    w.b.triangle('flat', 0xb08a65, w.pt(1.58, y + 0.76, 2.59), b, c)
  }
  w.ledge(0x2f2522, 1.58, y + 0.56, 3.17, 0.58, 2.58, 1.29)
  for (let i = 0; i < 13; i++)
    w.ledge(i % 2 ? 0x886549 : 0xb28d67, ((i + 0.5) * 3.16) / 13, y + 0.12, 0.242, 0.34, 0.09, 2.56)
}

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
function garden(s: House, w: Wall, a: number, b: number, d: number, high: number, c: number) {
  const m = (a + b) / 2
  block(s, w, m, d, b - a, 0.22, s.base, high, c)
  w.ledge(c, m, high, b - a, 0.09, 0.29, d)
}
function pane(w: Wall, u: number, y: number, width: number, height: number, trim: number, count = 1) {
  grid(w, u, y, width, height, trim, glass, count, 2)
  w.ledge(trim, u, y, width + 0.15, 0.105, 0.15, 0.065)
}
function door(w: Wall, floor = grade(w), trim = iron) {
  entry(w, trim, dark, 2, floor, 2.54)
  grid(w, w.len / 2, floor + 2.51, w.len, 0.49, trim, glass, 3)
}
function motor(w: Wall, trim: number, c: number, height = 2.43) {
  grid(w, w.len / 2, grade(w) - 0.25, w.len, height + 0.25, trim, c, 4, 5)
}
function beds(s: House, groups: number[][], depth: number, wall: number, tall = false) {
  const { w } = s
  for (const [a, b] of groups) {
    garden(s, w, a, b, depth, grade(w, (a + b) / 2) + 0.35, wall)
    if (s.near) for (let j = a + 0.57; j < b - 0.3; j += 0.91) shrub(w, j, depth - 0.29, 1.03)
    if (tall) block(s, w, (a + b) / 2, depth / 2, b - a - 0.25, 0.59, s.base, grade(w, (a + b) / 2) + 1.63, 0x3c512c)
  }
}
function stacked(
  s: House,
  u: number,
  width: number,
  floor: number,
  count: number,
  color: number,
  trim: number,
  bottom = 2.23,
) {
  const top = s.top,
    spacing = (top - floor) / count
  const faces = bow(s.w, s.parts, u, width, floor, top, color)
  for (const face of faces) {
    band(face, floor + 0.09, trim, 0.2, 0.22)
    band(face, top, trim, 0.22, 0.28)
    if (!s.near) continue
    for (let j = 0; j < count; j++) {
      const y = floor + j * spacing
      pane(face, face.len / 2, y + 0.64, face.len - 0.24, bottom, trim, face === faces[1] ? 2 : 1)
      if (j === 0 || j === count - 1) band(face, y + 0.14, trim, 0.09, 0.21)
    }
  }
}

function gough(s: House) {
  const { w, ring, near } = s
  const sand = 0xd6bc8a,
    c = 0xa26a4b,
    brown = 0x493327
  const side = new Wall(w.b, ...ring[3], ...ring[0])
  const front = cuts(w, 69.87, sand, [[6.56, 9.29, 1.17]])
  const west = cuts(side, 69.87, sand, [[24.98, 29.15, 0.23]])
  shell(w.b, s.parts, [ring[0], ...front.path, ...ring.slice(1), ...west.path], s.base, 69.87, sand)
  upper(s, 69.87, c)
  // The northern part of the roof rises from the broad lower deck at z -529.
  shell(
    w.b,
    s.parts,
    [
      [-1456.83, -529.44],
      [-1441.18, -529.44],
      [-1441.18, -547.08],
      [-1456.83, -547.08],
    ],
    92.8,
    96.35,
    c,
  )
  const y = steps(s, front.walls[0], 2.39, 0.78)
  motor(west.walls[0], 0xba9e72, 0xccae80, 2.77)
  beds(
    s,
    [
      [0.25, 6.12],
      [9.73, 15.52],
    ],
    2.39,
    iron,
    true,
  )
  const hood = panel(w, 6.34, 9.5, 0)
  canopy(hood, y + 2.07)
  sign(hood, s.owned, '1896', '#e4cfab', 1.58, y + 2.33, 3.11, 0.58, 2.63)
  for (const f of [w, side]) {
    band(f, 69.92, sand, 0.42, 0.41)
    band(f, 89.32, sand, 0.2, 0.32)
    band(f, 92.82, sand, 0.44, 0.58)
    if (near) {
      for (let v = 65.48; v < 69.54; v += 0.48) {
        if (f === side || v > 67.54) f.face('flat', 0xa88d63, 0, v, f.len, 0.029, 0.021)
        else
          for (const [l, r] of [
            [0, 6.56],
            [9.29, f.len],
          ])
            f.face('flat', 0xa88d63, l, v, r - l, 0.029, 0.021)
      }
      for (let j = 0.24; j < f.len; j += 0.48) f.ledge(sand, j, 92.43, 0.11, 0.36, 0.39, 0.13)
    }
  }
  if (!near) return
  for (const u of [2.44, 4.92, 10.97, 13.49]) pane(w, u, 66.47, 1.38, 1.89, sand)
  railing(w, 7.92, 70.13, 5.41, 0.39, sand)
  for (const u of [6.23, 9.61]) w.ledge(sand, u, 67.12, 0.39, 5.48, 0.38, 0.16)
  for (let j = 0; j < 7; j++) {
    const base = 70.43 + j * 3.14
    for (let i = 0; i < 6; i++) pane(w, 1.79 + i * 2.46, base, 1.32, 1.91, sand, 2)
    for (let i = 0; i < 13; i++) pane(side, 1.72 + i * 2.56, base, 1.31, 1.91, sand, 2)
  }
  for (let i = 0; i < 13; i++) pane(side, 1.72 + i * 2.56, 66.63, 1.29, 1.77, sand)
  for (const u of [6.72, 12.36, 18.03, 23.79]) pane(side, u, 64.05, 1.22, 1.55, brown)
  for (const u of [2.58, 25.82]) escape(side, u, 70.18, 3.14, 7, 0xbc9c7a, 1.18, 3.03)
}

function flanking(s: House) {
  const { w, near } = s
  const c = 0xe7e2d4,
    t = 0xfbf8e9
  const [l, m, r] = lower(s, 66.89, c, [
    [0.57, 3.69, 0.32],
    [7.23, 10.12, 1.39],
    [13.51, 16.37, 0.34],
  ])
  upper(s, 66.89, c)
  motor(l, iron, dark)
  motor(r, iron, dark)
  door(m)
  for (const u of [2.22, 15.05]) stacked(s, u, 4.28, 66.89, 6, c, t)
  for (const u of [6.74, 10.61]) {
    w.ledge(t, u, 64.93, 0.88, 3.93, 0.65, 0.31)
    w.ledge(t, u, 66.72, 1.13, 0.28, 0.89, 0.34)
  }
  beds(
    s,
    [
      [4.01, 6.26],
      [11.16, 13.3],
    ],
    1.57,
    0xb7aa83,
  )
  band(w, s.top, t, 0.23, 0.39)
  if (!near) return
  for (let j = 0; j < 6; j++) {
    const y = 67.47 + 3.51 * j
    for (const u of [5.31, 7.65, 9.71, 11.96]) pane(w, u, y, 1.52, 2.31, t, 2)
  }
  for (const v of [70.28, 70.52, 87.02]) band(w, v, t, 0.17, 0.42)
  escape(w, 8.66, 67.16, 3.51, 6, 0xcabeaa, 1.43, 3.99)
  for (const u of [4.47, 12.82]) shrub(w, u, 0.67, 2.89)
}
// Two city footprints each contain two very different street fronts. Retain
// the rear vertices on the appropriate side of the roof break.
function split(s: House, x: number, i: number, z: number, rightRoof: number): [House, House] {
  const r: Point = [x, s.w.z],
    l: Point = [x, z],
    b: Point = [s.ring[1][0], z]
  return [
    { ...s, w: new Wall(s.w.b, ...s.ring[0], ...r), ring: [s.ring[0], r, ...s.ring.slice(i)] },
    { ...s, w: new Wall(s.w.b, ...l, ...b), ring: [l, b, ...s.ring.slice(2, i + 1)], top: rightRoof },
  ]
}
function whitePair(s: House) {
  const [high, low] = split(s, -1404.75, 8, -512.07, 78.36)
  const { w, near } = high,
    c = 0xf7f6f0,
    trim = 0xd3cfbf
  const [west, lobby, east] = lower(high, 65.95, c, [
    [0.25, 3.54, 0.27],
    [6.41, 9.69, 1.37],
    [12.35, 15.65, 0.24],
  ])
  upper(high, 65.95, c)
  motor(west, trim, white)
  motor(east, trim, white)
  door(lobby)
  for (const u of [2.03, 13.97]) stacked(high, u, 3.79, 65.95, 6, c, white, 2.17)
  band(w, 86.39, white, 0.21, 0.26)
  w.ledge(0x8c704d, 8.05, 66.14, 4.12, 0.91, 0.53, 0.23)
  for (const u of [6.8, 8.05, 9.3]) w.ledge(white, u, 66.14, 0.49, 0.98, 0.16, 0.53)
  for (const u of [4.98, 11.01]) {
    block(s, w, u, 0.36, 1.7, 0.68, s.base, 64.56, 0x3d532e)
    if (near) {
      shrub(w, u, 0.51, 2.41)
      for (const d of [-0.6, 0, 0.6]) w.b.solid('crown', 0x932f52, ...w.pt(u + d, 64.7, 0.54), 1.14, 0.54, 0.78)
    }
  }
  if (near) {
    for (let j = 0; j < 6; j++) {
      for (const u of [5.78, 7.77, 9.78, 11.31]) pane(w, u, 66.62 + 3.39 * j, 1.28, 2.08, 0x5b5351, 2)
    }
    escape(w, 10.56, 66.52, 3.39, 6, 0xd7d4cc, 1.25, 3.02)
  }
  const f = low.w
  const [gate, a, b] = lower(low, 65.42, white, [
    [0.61, 2.85, 0.37],
    [4.01, 6.84, 0.37],
    [7.15, 10.04, 1.12],
  ])
  upper(low, 65.42, white)
  const y = steps(low, gate, 2.78, 0.59)
  grid(panel(gate, 0, gate.len, 0.1), gate.len / 2, y + 0.25, gate.len, 2.18, 0x90948f, 0x292b2a, 2, 8)
  for (const u of [0.36, 3.11]) block(low, f, u, 1.21, 0.32, 2.61, s.base, y + 0.26, white)
  motor(a, 0x353839, iron)
  motor(b, 0x313235, dark)
  for (const u of [2.11, 8.35]) block(low, f, u, 0.42, 3.56, 0.91, 65.29, 75.38, c)
  band(f, 75.32, white, 0.3, 1.41)
  band(f, low.top, white, 0.19, 0.43)
  if (!near) return
  for (let j = 0; j < 4; j++) {
    const bottom = 65.88 + j * 3.28
    for (const u of [2.11, 5.22, 8.35]) {
      const face = j === 3 || u === 5.22 ? f : panel(f, 0, f.len, 0.895)
      arch(face, u, bottom, 1.02, 1.91, 0.42, 0.065, iron, 0x5d7475)
    }
  }
  escape(f, 5.22, 65.42, 3.29, 3, iron, 1.12, 2.78)
}
function turret(s: House) {
  const [a, b] = split(s, -1383.75, 3, -514.93, 72.7)
  const { w, near } = a,
    c = 0x454958,
    t = 0xcfd3d6,
    r = 0x2c303d
  const [below, doorway] = lower(a, 67.41, c, [
    [1.15, 3.44, 0.39],
    [5.46, 8.38, 0.78],
  ])
  upper(a, 67.41, c)
  grid(below, below.len / 2, 61.12, below.len, 1.55, r, 0x595e66, 4)
  const y = steps(a, doorway, 4.02, 1.84, 0xb4b6b4)
  for (const v of [63.32, 67.32, 71.55]) band(w, v, t, 0.17, 0.39)
  const bayFaces = bow(w, a.parts, 2.64, 4.57, 62.91, 71.41, c)
  for (const f of bayFaces) {
    band(f, 67.32, t, 0.18, 0.3)
    band(f, 71.42, t, 0.28, 0.4)
    if (!near) continue
    for (const level of [63.67, 67.89]) pane(f, f.len / 2, level, f.len - 0.22, 2.88, t, f === bayFaces[1] ? 2 : 1)
    for (const u of [0.07, f.len - 0.07]) f.ledge(t, u, 67.07, 0.113, 8.22, 0.14, 0.08)
  }
  for (const u of [4.99, 8.8]) w.ledge(t, u, 65.14, 0.29, 4.53, 0.64, 0.32)
  for (let i = 0; i < 10; i++) {
    const at = (j: number) =>
      w.pt(6.91 + 1.87 * Math.cos((j * Math.PI) / 10), 65.79 + 0.99 * Math.sin((j * Math.PI) / 10), 0.64)
    w.b.rod(t, at(i), at(i + 1), 0.155, 'matte', 'box')
  }
  const span = panel(w, 0.16, 5.21, 0.82)
  ridge(span, 0, span.len, 71.87, 75.36, 5.19, r, c, false, 0.29)
  const dormer = panel(span, 0.97, span.len - 0.97, 0.42)
  pane(dormer, dormer.len / 2, 72.19, 2.44, 1.34, t, 3)
  for (const z of [72.03, 73.69]) band(dormer, z, t, 0.13, 0.29)
  for (let j = 0; j < 12; j++) span.ledge(t, 0.13 + j * 0.43, 71.64, 0.12, 0.32, 0.44, 0.26)
  railing(w, 6.85, 67.16, 4.38, 0.74, t)
  for (const u of [0, span.len]) w.b.rod(t, span.pt(u, 71.87, 0.36), span.pt(span.len / 2, 75.36, 0.36), 0.135)
  const top = w.pt(7.41, 77.31, -0.17)
  const pt = (i: number, y: number) => {
    const k = ((i - 2) * Math.PI) / 6
    return w.pt(7.41 + 1.39 * Math.cos(k), y, -0.17 + 1.39 * Math.sin(k))
  }
  for (let i = 0; i < 12; i++) {
    const p = pt(i, 74.44),
      q = pt(i + 1, 74.44)
    w.b.triangle('flat', r, p, q, top)
    w.b.rod(t, p, q, 0.112)
    const face = new Wall(w.b, q[0], q[2], p[0], p[2])
    face.face('flat', c, 0, 67.28, face.len, 7.16)
    for (const y of [67.51, 71.32, 72.44, 74.28]) band(face, y, t, 0.12, 0.15)
    if (near && i >= 2 && i <= 7) {
      pane(face, face.len / 2, 68.03, face.len - 0.12, 2.69, t)
      pane(face, face.len / 2, 72.55, face.len - 0.09, 1.29, t)
    }
  }
  const f = panel(w, 4.71, 9.15, 3.51)
  // Keep the locked gate solid to the walker, with views through the bars.
  a.parts.push(volume(w, 6.93, 3.46, 4.44, 0.1, a.base, y - 0.19))
  for (const u of [0, 1.17, 3.34, 4.4]) f.ledge(r, u, 62.37, 0.084, 1.93, 0.12, 0.09)
  railing(f, 2.22, 61.63, 4.44, 0.09)
  railing(f, 2.22, 62.46, 4.44, 0.09)
  for (const u of [0.45, 4.38]) {
    block(a, w, u, 3.04, 0.94, 1.08, a.base, 62.39, 0x66686a)
    if (near) shrub(w, u, 3.06, 2.01)
  }
  const c2 = 0xa7a790
  const [garage, side] = lower(b, 65.27, c2, [
    [0.22, 3.02, 0.42],
    [3.55, 4.81, 0.43],
  ])
  upper(b, 65.27, c2)
  motor(garage, c2, 0x535142, 1.74)
  steps(b, side, 3.27, 1.75)
  const wing = b.w
  for (const u of [0.38, 1.36, 2.33, 3.28, 4.25]) {
    for (const v of [63.05, 66.37, 70.36]) {
      if (u > 3 && v < 64) continue
      grid(wing, u, v, 0.85, v > 70 ? 1.48 : 2.36, 0xd4d2bf, glass)
    }
  }
  for (const u of [62.79, 65.61, 69.87, 72.55]) band(wing, u, c2)
}
function pink(s: House) {
  const { w, near } = s
  const pink = 0xe4bda9,
    t = 0xffebd4,
    base = 0xcb957e
  const [left, lobby] = lower(s, 66.76, base, [
    [0.34, 3.42, 0.21],
    [6.05, 8.39, 0.73],
  ])
  upper(s, 66.76, pink)
  motor(left, 0xbc856c, 0xd09a7f, 2.28)
  const top = steps(s, lobby, 1.27, 0.43)
  grid(lobby, lobby.len / 2, top + 1.87, lobby.len, 0.69, 0x997968, dark, 3)
  for (const u of [2.28, 12.08]) {
    stacked(s, u, 4.4, 66.76, 5, pink, t, 2.03)
    pane(w, u, 64.02, 2.65, 1.84, t, 3)
  }
  band(w, 83.85, t, 0.22, 0.51)
  band(w, 66.76, t, 0.24, 0.49)
  beds(
    s,
    [
      [3.71, 5.81],
      [8.62, 14.14],
    ],
    2.41,
    0x885038,
  )
  for (const u of [5.03, 9.36]) block(s, w, u, 0.43, 1.26, 0.87, s.base, 63.67, 0x3c502c)
  for (const d of [-1, 1]) {
    const u = 7.22 + 1.37 * d
    w.ledge(t, u, 63.19, 0.29, 4.39, 0.29, 0.13)
    for (const y of [65.08, 65.54]) w.b.rod(t, w.pt(7.22, y + 0.37, 0.14), w.pt(u, y, 0.14), 0.15, 'matte', 'box')
  }
  if (!near) return
  grid(w, 12.18, 61.63, 1.73, 1.34, t, iron, 5, 2)
  for (const u of [4.97, 9.47]) arch(w, u, 64.45, 0.27, 0.85, 0.23, 0.06, t, dark)
  for (let j = 0; j < 5; j++) for (const u of [5.67, 8.79]) pane(w, u, 67.43 + 3.39 * j, 2.15, 2.16, t, 2)
  escape(w, 7.22, 67.22, 3.39, 5, 0xb78d73, 1.31, 5.42)
  for (const u of [10.13, 10.59]) w.ledge(iron, u, 66.19, 0.033, 4.27, 0.038, 0.91)
  for (let j = 0; j < 13; j++) w.ledge(iron, 10.36, 64.26 + j * 0.315, 0.46, 0.031, 0.035, 0.91)
}

// The two deep openings at 1800 share a pier under the window wall.
// Franklin has a separate uphill return and a much lower garage threshold.
function franklin(s: House) {
  const { w, near, ring } = s,
    side = new Wall(w.b, ...ring[1], ...ring[2])
  const cool = 0xe7eced,
    metal = 0x9b9996,
    rust = 0x954736,
    blue = 0x628695
  const front = cuts(w, 63.18, white, [
    [0.84, 6.16, 1.83],
    [8.48, 15.69, 5.81],
    [17.03, 23.75, 5.81],
  ])
  const east = cuts(side, 60.97, white, [[18.84, 24.37, 1.64]])
  shell(w.b, s.parts, [ring[0], ...front.path, ring[1], ...east.path, ...ring.slice(2)], s.base, 65.92, cool)
  upper(s, 65.92, cool)
  const [service, drive, lobby] = front.walls
  motor(service, 0x929087, 0xc2bfb6)
  motor(drive, iron, dark, 3.07)
  const y = grade(lobby)
  grid(lobby, lobby.len / 2, y - 0.15, lobby.len, 3, 0x969796, glass, 6)
  door(panel(lobby, 0.09, 2.65, 0.12), y, 0x8f9695)
  motor(east.walls[0], 0x989b9a, 0x9b9994, 2.63)
  w.ledge(white, 16.08, 64.53, 31.97, 2.72, 0.46, 0.19)
  side.ledge(white, 21.61, 63.29, 5.55, 4.63, 0.21, -0.06)
  for (const [a, b] of [
    [0.1, 2.02],
    [6.27, 25.59],
    [31.94, 33.12],
  ]) {
    w.face('flat', metal, a, 63.16, b - a, 2.72, 0.44)
    if (near) for (let j = 0; j < 29; j++) w.face('flat', 0xbdbebc, a, 63.2 + j * 0.093, b - a, 0.022, 0.46)
  }
  sign(w, s.owned, '1800', '#666660', 28.73, 63.53, 7.24, 2.26, 0.46)
  grid(side, 7.49, 60.62, 5.08, 1.56, white, glass, 3)
  grid(side, 11.89, 58.84, 1.21, 6.94, cool, glass, 1, 8)
  for (const [a, b] of [
    [3.88, 10.21],
    [15.76, 24.32],
  ]) {
    side.face('flat', metal, a, 62.83, b - a, 3.01, 0.058)
    if (near) for (let j = 0; j < 36; j++) side.face('flat', 0xbdbebc, a, 62.86 + j * 0.082, b - a, 0.023, 0.075)
  }
  const span = (f: Wall, u: number, end: number, units: number) => {
    const d = (end - u) / units
    for (let j = 0; j < 9; j++) {
      const base = 65.93 + 2.98 * j
      f.face('flat', blue, u, base, end - u, 2.95, 0.021)
      f.ledge(cool, (end + u) / 2, base, end - u, 0.15, 0.32, 0.14)
      if (!near) continue
      for (let i = 0; i < units; i++) {
        const L = u + d * i
        f.ledge(cool, L, base + 1.48, 0.077, 2.89, 0.12, 0.074)
        grid(f, L + d * 0.69, base + 0.13, d * 0.37, 2.71, rust, 0x414d52, 1, 2)
        f.ledge(rust, L + d * 0.48, base + 1.48, 0.073, 2.89, 0.15, 0.09)
      }
    }
  }
  const balcony = (f: Wall, u: number, end: number) => {
    const at = (u + end) / 2
    for (let j = 0; j < 9; j++) {
      const y = 65.95 + 2.98 * j
      grid(f, at, y, end - u, 2.98, cool, glass, 4)
      f.ledge(cool, at, y, end - u, 0.19, 1.27, 0.61)
      f.face('flat', 0x77929d, u, y + 0.11, end - u, 0.91, 1.24)
      f.ledge(white, at, y + 1.05, end - u, 0.061, 0.063, 1.25)
      if (near) {
        for (let i = 0; i <= 5; i++) f.ledge(white, u + (i * (end - u)) / 5, y + 0.54, 0.05, 0.99, 0.07, 1.26)
        if (end - u > 5) f.ledge(white, at, y + 1.48, 0.18, 2.91, 1.22, 0.61)
      }
    }
  }
  span(w, 3.56, 11.85, 3)
  span(w, 20.11, 32.99, 5)
  balcony(w, 0.18, 3.56)
  balcony(w, 11.85, 20.11)
  balcony(side, 0.13, 3.87)
  span(side, 3.87, 9.05, 2)
  span(side, 15.42, 20.81, 2)
  balcony(side, 20.81, 25.54)
  grid(side, 11.93, 65.94, 1.26, 26.81, cool, glass, 1, 9)
  for (const f of [w, side]) band(f, 92.86, cool, 0.24, 0.39)
}
