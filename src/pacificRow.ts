// South side of Pacific from Auburn to Mason. The city rings follow the
// projecting upper stories. Keep the walk beneath them open. Heights and
// wall setbacks use the 2023 USGS returns in the local street grid.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, ivory, panel, point, railing, roundel, shell, type Part } from './houseDetails'
import { bars, cladding, door, entryArch, light, overhead } from './clayEast'
import { sign, stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Front = {
  w: Wall
  ring: Point[]
  parts: Part[]
  near: boolean
  base: number
  top: number
  access?: Access
  owned: MeshLambertMaterial[]
}
type Site = [
  vertices: number,
  x: number,
  start: number,
  end: number,
  top: number,
  a: Point,
  c: Point,
  draw: (s: Front) => void,
]
const sites: Record<string, Site> = {
  '0155722': [4, -208.05, 1, 2, 69.27, [-208.15, -493.87], [-215.19, -493.87], auburn],
  '0080117': [4, -200.46, 0, 1, 68.95, [-200.46, -493.98], [-208.15, -493.98], redGarage],
  '0130527': [16, -194.09, 0, 5, 70.09, [-194.09, -493.95], [-200.45, -493.95], raised],
  '0074128': [6, -186.95, 0, 3, 66.47, [-186.95, -493.94], [-193.6, -493.94], smallGarage],
  '0083824': [8, -186.84, 5, 7, 68.21, [-180.05, -493.94], [-186.94, -493.94], facesPlus],
  '0033945': [20, -172.07, 4, 18, 66.26, [-159.2, -493.94], [-179.27, -493.94], corner],
  '0068847': [26, -157.6, 0, 6, 63.84, [-157.94, -480.33], [-157.94, -487.62], mason],
}

const iron = 0x393639,
  wood = 0x69473b,
  cloud = 0xedece7

export function pacificRowSite(id: string) {
  return Object.hasOwn(sites, id)
}
export function pacificRow(
  b: Batch,
  item: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificRowSite(item.id)) return
  const [n, x, start, end, top, a, c, draw] = sites[item.id],
    p = item.p
  if (p.length !== n || p[0][0] !== x) return
  const ring = [a, c, ...p.slice(end + 1), ...p.slice(0, start)]
  if (draw === corner) ring.push([-157.94, -487.79], [-157.94, -492.68])
  const parts: Part[] = []
  draw({ w: new Wall(b, ...a, ...c), ring, parts, near, base: item.base - 2, top, access, owned })
  return recordProfile(item, parts)
}

function band(w: Wall, y: number, color: number, d = 0.26, h = 0.15) {
  w.ledge(color, w.len / 2, y, w.len + 0.018, h, d, d * 0.4)
}
function floor(w: Wall, x: number) {
  return w.b.at(...point(w, x, 0.1))
}
type Recess = [l: number, r: number, depth: number]
function body(s: Front, paint: number, split: number, lower = paint, openings: Recess[] = []) {
  const { w, ring, parts, base, top } = s
  const lowerRing = [ring[0]]
  for (const [l, r, d] of openings) {
    lowerRing.push(point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0))
    w.ledge(0x615950, (l + r) / 2, split, r - l, 0.048, d, -d / 2)
  }
  shell(w.b, parts, [...lowerRing, ...ring.slice(1)], base, split, lower)
  shell(w.b, parts, ring, split, top, paint)
  band(w, top, paint, 0.35, 0.19)
  return openings.map(([l, r, d]) => panel(w, l, r, -d))
}
function stack(
  s: Front,
  center: number,
  width: number,
  depth: number,
  bottom: number,
  paint: number,
  trim: number,
  rows: number[],
  middle = 0.43,
) {
  const span = (width * middle) / 2
  const faces = bay(
    s.w,
    [
      [center - width / 2, 0],
      [center - span, depth],
      [center + span, depth],
      [center + width / 2, 0],
    ],
    bottom,
    s.top,
    paint,
    s.parts,
  )
  if (s.near)
    for (const f of faces) {
      band(f, bottom + 0.07, paint)
      band(f, s.top, paint, 0.37, 0.2)
      for (const y of rows)
        light(f, f.len / 2, y, f.len - 0.235, Math.min(2.13, s.top - y - 0.42), f.len > 2 ? 2 : 1, trim, 0.63)
    }
  return faces
}
function entrance(s: Front, back: Wall, y: number, run: number, trim: number) {
  stoop(back, back.len / 2, back.len, y, run, s.near, s.access, 0x9a867a)
  if (s.near) {
    back.face('flat', iron, 0, y, back.len, 2.56, 0.014)
    door(back, back.len / 2, y, Math.min(back.len - 0.16, 1.35), wood, trim)
  }
}
function auburn(s: Front) {
  const { w, ring, near } = s,
    paint = 0xe7dbb9,
    blue = 0x1f4f90
  const [entry, shop] = body(s, paint, 62.93, paint, [
    [0.62, 2.43, 0.88],
    [4.13, 5.36, 0.42],
  ])
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  band(side, s.top, paint, 0.25)
  if (!near) return
  for (const y of [63.97, 66.77]) {
    light(w, 1.39, y, 1.61, 1.29, 2, ivory, 0)
    light(w, 5, y, 2.38, 1.29, 3, ivory, 0)
  }
  for (const u of [4.18, 7.48]) light(side, u, 63.96, 1.48, 1.17, 2, ivory, 0)
  light(side, 7.48, 66.76, 1.47, 1.16, 2, ivory, 0)
  door(entry, 0.91, floor(w, 1.53), 1.53, wood, iron)
  door(shop, 0.61, floor(w, 4.75), 1.04, cloud, wood)
  for (const u of [3.65, 5.91]) {
    w.face('flat', 0x985948, u - 0.54, 59.6, 1.08, 1.54, 0.034)
    light(w, u, 61.15, 0.99, 1.48, 1, wood, 0.71)
  }
  // Barrel canopy and perpendicular blade above the two display windows.
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 16,
      c = ((j + 1) * Math.PI) / 16
    const p = (u: number, t: number) => w.pt(u, 63.11 + 0.5 * Math.cos(t), 0.81 * Math.sin(t))
    w.b.quad('flat', blue, p(2.94, c), p(6.84, c), p(6.84, a), p(2.94, a))
    for (const u of [2.94, 6.84]) w.b.triangle('flat', blue, w.pt(u, 63.11), p(u, a), p(u, c))
  }
  w.ledge(blue, 4.89, 63, 3.9, 0.24, 0.09, 0.805)
  w.ledge(iron, 6.5, 64.21, 0.19, 1.1, 1.4, 0.73)
  w.ledge(cloud, 6.5, 64.21, 0.21, 0.93, 1.24, 0.73)
  for (const y of [64.08, 64.42]) w.ledge(blue, 6.5, y, 0.23, 0.088, 0.91, 0.73)
}
function redGarage(s: Front) {
  const { w, parts, near, top } = s,
    grey = 0xb5b7b6
  body(s, grey, 61.98, 0xa66e56)
  const front = bay(
    w,
    [
      [0.05, 0],
      [0.05, 0.9],
      [3.56, 0.9],
      [3.56, 0],
    ],
    62,
    top,
    cloud,
    parts,
  )[1]
  band(front, top, cloud)
  if (!near) return
  cladding(w, 58.8, 61.98, 0x815440)
  for (const u of [0.58, 7.02]) {
    door(w, u, floor(w, u), 0.93, 0x645149, iron)
    bars(w, u, floor(w, u), 0.94, 2.29)
  }
  overhead(w, 3.74, 4.63, 0xe2d7bd, 0xa53426, 4)
  for (const y of [62.99, 66.15]) {
    light(front, 1.75, y, 2.94, 1.72, 3, cloud, 0)
    light(w, 5.86, y, 2.55, 1.72, 3, cloud, 0)
  }
  for (let i = 0; i < 4; i++) {
    const u = 4.92 + i * 0.63
    w.face('flat', cloud, u - 0.193, 64.91, 0.386, 1, 0.056)
    w.face('flat', grey, u - 0.14, 64.98, 0.28, 0.86, 0.073)
  }
  for (const u of [1.81, 5.86]) w.ledge(iron, u, 68.33, 0.37, 0.135, 0.08, u < 3 ? 0.94 : 0.04)
}
// The tree conceals most of the eastern bay. The survey ring gives its
// span. Use the western bay and cornice for the upper trim on both.
function raised(s: Front) {
  const { w, near } = s,
    paint = 0x535966,
    trim = 0x473638
  const [back] = body(s, paint, 62.53, paint, [[3.09, 5.42, 3.44]])
  entrance(s, back, 59.82, 2.34, trim)
  for (const u of [1.54, 4.77]) {
    const faces = stack(s, u, 2.99, 1.19, 62.54, paint, trim, [63.2, 66.65], 0.58)
    if (near) for (const f of faces) for (const y of [62.62, 65.92, 69.8]) band(f, y, trim, 0.25)
  }
  if (!near) return
  band(w, 62.44, trim)
  light(w, 1.48, 58.36, 1.91, 0.87, 2, trim)
  light(w, 1.46, 60.03, 2.24, 2.08, 2, trim)
  light(w, 5.89, 61.1, 0.68, 1, 1, trim)
  for (const x of [3, 5.5]) {
    w.ledge(0xb1a495, x, 59.12, 0.24, 1.71, 0.23, 0.04)
    w.ledge(0xc0b5a8, x, 60, 0.3, 0.11, 0.31, 0.06)
  }
}
function smallGarage(s: Front) {
  const { w, near } = s,
    paint = 0xebdfc7
  const [back] = body(s, paint, 60.06, paint, [[2.28, 4.96, 0.74]])
  const faces = stack(s, 3.8, 3.41, 0.72, 63.08, paint, wood, [63.81], 0.35)
  if (!near) return
  door(w, 0.7, floor(w, 0.7), 1.06, iron, wood)
  bars(w, 0.7, 57.32, 1.03, 2.17)
  overhead(back, 1.34, 2.39, 0xd0bfa4, wood, 2)
  light(w, 0.7, 61.11, 0.89, 1.14, 1, wood, 0)
  light(w, 0.7, 64.27, 0.51, 0.96, 1, wood)
  light(w, 3.8, 60.89, 3.08, 1.7, 3, wood)
  for (const [idx, f] of [panel(w, 2.26, 5.34, 0), ...faces].entries()) {
    const y = idx > 0 ? 63.81 : 60.89
    const h = y > 62 ? 2.13 : 1.7,
      n = y > 62 ? 2 : 7
    for (let j = 1; j < n; j++) f.ledge(cloud, (f.len * j) / n, y + h / 2, 0.032, h - 0.12, 0.035, 0.127)
    for (let j = 1; j < 5; j++) f.ledge(cloud, f.len / 2, y + (j * h) / 5, f.len - 0.21, 0.041, 0.035, 0.125)
  }
}
function facesPlus(s: Front) {
  const { w, near, parts, top, owned } = s,
    paint = 0x72615a,
    trim = 0x352f2e
  const [shop] = body(s, paint, 59.85, trim, [[2.07, 3.73, 0.65]])
  shell(
    w.b,
    parts,
    [
      [-180.63, -486.46],
      [-183.89, -486.46],
      [-183.89, -482.31],
      [-180.63, -482.31],
    ],
    top,
    70.45,
    paint,
  )
  stack(s, 1.99, 3.81, 0.91, 60.31, paint, trim, [61.25, 64.84], 0.35)
  if (!near) return
  for (const y of [61.25, 64.84]) light(w, 5.29, y, 1.33, 2.13, 1, trim)
  for (const x of [1.12, 4.66]) light(w, x, 57.35, 1.71, 2.06, 1, trim, 0)
  door(shop, 0.83, 56.71, 1.13, 0xab693d, trim)
  entryArch(w, 6.23, 0.99, 57, trim)
  w.ledge(0xeeeae4, 2.87, 59.79, 5.52, 0.95, 0.85, 0.39)
  sign(w, owned, 'FACES PLUS', '#3b3242', 2.87, 59.62, 3.43, 0.46, 0.828)
}

// Three connected street walls, with a glazed door across the clipped
// corner and a separate recessed stair facing the cable tracks on Mason.
function corner(s: Front) {
  const { w, ring, parts, near, base, top } = s,
    paint = 0xe2ded6,
    stone = 0xd5b77f
  const side = new Wall(w.b, ...ring[ring.length - 2], ...ring[ring.length - 1]),
    cut = new Wall(w.b, ...ring[ring.length - 1], ...ring[0])
  const opening = [point(side, 0.28, 0), point(side, 0.28, -1.86), point(side, 2.41, -1.86), point(side, 2.41, 0)]
  shell(w.b, parts, [...ring.slice(0, -1), ...opening, ring[ring.length - 1]], base, 58.48, paint)
  shell(w.b, parts, ring, 58.48, top, paint)
  shell(
    w.b,
    parts,
    [
      [-175.75, -490.16],
      [-179.09, -490.16],
      [-179.09, -487.8],
      [-175.75, -487.8],
    ],
    top,
    69.11,
    paint,
  )
  const back = panel(side, 0.28, 2.41, -1.86)
  stoop(back, 1.065, 2.13, 54.52, 0.76, near, s.access, 0x938273)
  const rows = [59.27, 62.96]
  for (const u of [10.25, 14.44]) stack(s, u, 3.37, 0.85, 58.54, paint, ivory, rows)
  stack({ ...s, w: side }, 1.64, 3.12, 0.82, 58.54, paint, ivory, rows)
  // The corner room projects on both streets and rounds the turn.
  const arc = bay(
    cut,
    [
      [-0.96, -0.96],
      [-0.95, 0.11],
      [-0.48, 0.79],
      [0.32, 1.17],
      [cut.len - 0.32, 1.17],
      [cut.len + 0.48, 0.79],
      [cut.len + 0.95, 0.11],
      [cut.len + 0.96, -0.96],
    ],
    58.52,
    top,
    paint,
    parts,
  )
  if (!near) return
  side.ledge(paint, 1.345, 58.45, 2.13, 0.06, 1.86, -0.93)
  for (const f of [w, side, cut]) {
    band(f, 58.48, ivory, 0.34, 0.21)
    band(f, top, ivory, 0.48, 0.24)
    cladding(f, 58.64, top, 0xbcb6af)
    for (let j = 0.11; j < f.len; j += 0.32) f.ledge(ivory, j, top - 0.27, 0.127, 0.24, 0.27, 0.12)
  }
  for (const f of arc) {
    band(f, 58.52, ivory, 0.3)
    band(f, top, ivory, 0.38, 0.24)
    for (const y of rows) light(f, f.len / 2, y, f.len - 0.17, 2.11, 1, ivory, 0.74)
  }
  for (const y of rows) {
    for (const u of [3.09, 5.18, 7.32]) {
      light(w, u, y, 0.98, 2.11, 1, ivory, 0.73)
      w.ledge(ivory, u, y + 2.16, 1.26, 0.16, 0.24, 0.09)
    }
    light(w, 18.03, y, 1.69, 2.11, 2, ivory, 0.75)
    w.ledge(ivory, 18.03, y + 2.18, 2.01, 0.155, 0.24, 0.09)
  }
  w.ledge(iron, 6.21, 58.86, 3.48, 0.14, 1.01, 0.46)
  railing(w, 6.21, 58.92, 3.48, 0.94)
  for (const u of [4.52, 7.9]) w.b.rod(iron, w.pt(u, 59.75), w.pt(u, 59.75, 0.94), 0.049)
  cladding(panel(w, 3.13, w.len, 0), 54.81, 58.46, 0xb8afa4)
  w.face('flat', iron, 5.31, 57.14, 0.53, 0.49, 0.04)
  for (const u of [14.35, 18.06]) light(w, u, 56.15, 1.79, 1.59, 2, ivory, 0.78)
  door(w, 12.62, floor(w, 12.62), 1.18, 0x988b77)
  for (const f of [side, cut, panel(w, 0, 3.13, 0)]) {
    const u = f === side ? 3.66 : f.len / 2
    if (f === side) {
      f.face('flat', stone, 0, 53.28, 0.28, 3.79, 0.022)
      f.face('flat', stone, 2.41, 53.28, f.len - 2.41, 3.79, 0.022)
    } else f.face('flat', stone, 0, 53.28, f.len, 3.79, 0.022)
    if (f === cut) door(f, u, 54.06, 1.39, 0x656958, ivory)
    else light(f, u, 54.87, f === side ? 2.14 : 2.72, 1.87, 2, ivory, 0.49)
  }
  arch(back, 1.065, 54.42, 1, 2.12, 0.79, 0.045, ivory, iron)
  for (const u of [0.58, 1.55]) back.face('flat', ivory, u - 0.462, 54.51, 0.924, 2.03, 0.079)
  for (let j = 0; j < 16; j++) {
    const edge = (i: number) =>
      side.pt(1.345 + 1.065 * Math.cos((i * Math.PI) / 16), 56.6 + 0.91 * Math.sin((i * Math.PI) / 16), 0.04)
    const a = edge(j),
      c = edge(j + 1)
    w.b.quad('flat', paint, c, a, [a[0], 58.49, a[2]], [c[0], 58.49, c[2]])
    w.b.rod(ivory, a, c, 0.13)
  }
}
function mason(s: Front) {
  const { w, near } = s,
    paint = 0xc7c3bc,
    base = 0x92b6a5
  const [shop, entry] = body(s, paint, 56.94, paint, [
    [1.88, 3.15, 1.12],
    [4.94, 7.13, 1.68],
  ])
  entrance(s, entry, 54.46, 0.58, ivory)
  for (const u of [1.85, 5.47]) stack(s, u, 3.24, 0.84, 59.96, paint, ivory, [60.92], 0.5)
  if (!near) return
  light(w, 2.61, 57.65, 2.85, 1.82, 4, ivory, 0.78)
  for (const u of [1, 4]) {
    w.face('flat', base, u - 0.82, 53.76, 1.64, 1.04, 0.04)
    light(w, u, 54.85, 1.64, 1.83, 1, ivory, 0)
  }
  door(shop, 0.64, 54.18, 1.14, 0x48534e, iron)
  for (const u of [4.86, 7.19]) {
    w.ledge(ivory, u, 55.72, 0.22, 3.18, 0.3, 0.11)
    w.ledge(ivory, u, 57.18, 0.33, 0.23, 0.41, 0.17)
  }
  for (const y of [57.23, 57.52]) w.ledge(ivory, 6.03, y, 2.51, 0.18, 0.43, 0.17)
  roundel(w, 6.03, 57.95, 0.31, 16, 0.143)
}
