// Pacific, north side, between Larkin and Hyde. The city rings
// trace the projecting rooms. Use the 2023 roof returns and fit the
// lower openings separately to keep the walk clear under those rooms.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bay, arch, railing, ivory, iron, panel, point, shell, type Part } from './houseDetails'
import { bars, cladding, door, light, pair, overhead, escapeFlight } from './clayEast'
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
  '0015616': [6, -850.82, 4, 5, -871.23, -850.78, -509.34, 70.86, larkin],
  '0143072': [8, -844.42, 4, 7, -850.78, -844.38, -509.46, 75.38, louvres],
  '0155625': [12, -839.67, 6, 11, -844.38, -839.74, -509.46, 70.91, ice],
  '0074328': [8, -830.67, 4, 7, -839.74, -830.74, -509.38, 71.45, stone],
  '0155719': [6, -823.35, 4, 5, -830.74, -823.27, -509.4, 70.71, siding],
  '0153958': [4, -818.41, 3, 0, -823.27, -818.41, -509.14, 72.72, peach],
  '0078805': [7, -817.36, 2, 5, -818.41, -811.28, -509.12, 72.0, morrell],
  '0023490': [12, -796.37, 4, 9, -805.71, -795.37, -509.25, 74.81, milano],
  '0043314': [12, -792.38, 5, 6, -795.37, -787.46, -509.23, 76.73, ochre],
  '0047498': [17, -787.46, 0, 6, -787.46, -780.44, -509.09, 78.05, mint],
  '0096763': [18, -780.44, 5, 10, -780.44, -773.44, -509.04, 78.57, planter],
  '0095630': [17, -773.44, 0, 4, -773.44, -766.29, -509.05, 79.49, green],
  '0049594': [18, -766.27, 0, 6, -766.29, -759.14, -509.12, 79.94, masonry],
  '0054520': [11, -758.75, 0, 4, -759.14, -752.12, -509.27, 78.54, charcoal],
  '0029650': [14, -752.12, 0, 2, -752.12, -744.64, -509.29, 79.55, hyde],
}
export function pacificNext7Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext7(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext7Site(lot.id)) return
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

function squared(s: House, l: number, r: number, d: number, lo: number, top: number, c: number) {
  return bay(
    s.w,
    [
      [l, 0],
      [l, d],
      [r, d],
      [r, 0],
    ],
    lo,
    top,
    c,
    s.parts,
  )[1]
}
function escape(w: Wall, x: number, width: number, y: number, h: number, c: number) {
  escapeFlight(w, x, width, y, h, 1, c)
  escapeFlight(w, x, width, y + h, 0, -1, c)
}
function relief(w: Wall, y: number, top: number, c: number, pitch: number) {
  for (; y < top; y += pitch) w.face('flat', c, 0, y, w.len, 0.016, 0.011)
}
function gate(w: Wall, c: number) {
  grille(w, w.len / 2, w.len - 0.065, c)
  w.ledge(c, w.len / 2, level(w, w.len / 2) + 1.17, 0.063, 2.52, 0.06, 0.156)
}
function larkin(s: House) {
  const { w, ring } = s,
    c = 0xe1d3bc,
    m = w.len / 2
  const [entry] = body(s, c, 63.59, c, [[m - 1.05, m + 1.05, 3.35]])
  steps(s, entry, 60.94, 0x99826a)
  if (!s.near) return
  const west = new Wall(w.b, ...ring.at(-1)!, ...ring[0])
  for (const face of [w, west]) {
    relief(face, 64.07, 70.65, 0xb4a790, 0.38)
    band(face, 70.39, ivory, 0.18, 0.3)
    for (const y of [61.76, 64.71, 67.66]) {
      if (y > 62 || face === west) band(face, y - 0.21, ivory, 0.14)
      for (let x = 1.24; x < face.len - 0.68; x += 2.93) {
        if (face === w && Math.abs(x - m) < 1.65 && y < 62) continue
        for (const a of [-0.54, 0.54]) light(face, x + a, y, 0.99, 2.05, 1, white, 0.49)
      }
    }
  }
  for (const d of [-1, 1]) {
    w.ledge(white, m + d * 5.66, 61.54, 9.13, 0.15, 0.18, 0.08)
    const x = m + d * 1.25
    w.ledge(white, x, 62.59, 0.4, 2.73, 0.24, 0.12)
    for (let i = 0; i < 11; i++) w.ledge(0xb6aa95, x, 61.46 + i * 0.233, 0.132, 0.132, 0.047, 0.25)
    w.ledge(iron, m + d * 2.04, 62.05, 0.15, 0.63, 0.25, 0.14)
    w.ledge(0xfcefc6, m + d * 2.04, 62.17, 0.19, 0.25, 0.21, 0.23)
    escape(w, m + d * 5.58, 3.72, 64.23, 2.95, 0x92836d)
  }
  w.ledge(white, m, 63.79, 2.99, 0.47, 0.33, 0.17)
  for (let j = -4; j <= 4; j++) w.ledge(white, m + j * 0.268, 64.14, 0.255, 0.65 - Math.abs(j) * 0.12, 0.35, 0.23)
}
function louvres(s: House) {
  const { w } = s,
    c = 0x794e40,
    black = 0x282226
  const [garage, door] = body(s, c, 63.64, black, [
    [0.16, 3.08, 0.21],
    [3.23, 4.27, 1.19],
  ])
  const front = squared(s, 1.01, 4.03, 0.64, 64.29, 74.03, black)
  if (!s.near) return
  const east = panel(w, 4.3, 6.28, 0.05)
  east.face('flat', c, 0, 60.8, east.len, 3.01, 0.02)
  relief(panel(east, 0, east.len, 0.02), 60.86, 74.94, 0x412c26, 0.139)
  relief(panel(w, 0.09, 3.11, 0.012), 63.44, 64.29, 0x141319, 0.091)
  pane(garage, 1.46, 60.47, 2.91, 2.5, 0x3a3333, black)
  for (let j = 0; j < 5; j++) {
    garage.face('flat', 0x7a8583, 0.056, 60.57 + j * 0.469, 0.59, 0.358, 0.092)
    garage.face('flat', black, 0, 60.52 + j * 0.469, 2.9, 0.043, 0.095)
  }
  portal(door, 0.52, 60.88, 0.94, black, black)
  for (let y = 64.92; y < 73.96; y += 0.79) front.ledge(black, 1.51, y, 3.16, 0.115, 0.37, 0.16)
  for (const y of [64.53, 67.61, 70.69]) {
    pane(front, 1.51, y, 2.98, 2.59, 0x526875, black, 2)
    pane(w, 0.55, y, 0.81, 2.59, 0x526875, black)
    pane(w, 4.79, y, 1.07, 2.59, 0x526875, black)
  }
}
function ice(s: House) {
  const { w } = s,
    black = 0x33363b
  const [garage, door] = body(s, white, 64.05, white, [
    [0.3, 2.65, 0.14],
    [2.83, 3.66, 0.69],
  ])
  const front = squared(s, 0.77, 4.03, 0.89, 64.16, 70.86, white)
  shell(
    w.b,
    s.parts,
    [
      [-843.64, -518.1],
      [-840.44, -518.1],
      [-840.44, -522.83],
      [-843.64, -522.83],
    ],
    s.top,
    72.16,
    white,
  )
  if (!s.near) return
  garage.face('flat', black, 0, 60.9, 2.35, 2.93, 0.03)
  relief(panel(garage, 0, 2.35, 0.035), 61.36, 63.79, dark, 0.48)
  portal(door, 0.415, 61.34, 0.81, dark, black)
  w.face('flat', black, 3.81, 61.13, 0.64, 2.67, 0.051)
  sign(w, s.owned, '1476', '#c5c7c8', 4.13, 63.14, 0.48, 0.16)
  for (const y of [64.95, 67.93]) {
    pane(front, 1.63, y, 2.91, 2.04, 0x798591, white, 2)
    relief(panel(front, 0.245, 3.02, 0.073), y + 0.12, y + 1.99, 0xbfc2c4, 0.073)
  }
}
function stone(s: House) {
  const { w } = s,
    c = 0xe4ddca
  const [garage, entry] = body(s, c, 65.16, 0x916853, [
    [0.54, 5.41, 0.22],
    [6.97, 8.59, 0.38],
  ])
  const front = squared(s, 0.03, 8.97, 0.78, 65.12, 71.41, c)
  if (!s.near) return
  for (const [l, r] of [
    [0, 0.54],
    [5.41, 6.97],
    [8.59, 9],
  ])
    relief(panel(w, l, r, 0), 61.26, 65.14, 0x594734, 0.12)
  relief(panel(w, 0.54, 5.41, 0), 64.15, 65.15, 0x594734, 0.12)
  overhead(garage, 2.435, 4.67, 0xbebdbb, 0x877f79, 4)
  gate(entry, 0x777173)
  for (const y of [65.82, 68.64]) {
    for (const x of [1.58, 7.36]) pane(front, x, y, 2.2, 1.98, 0xc0c1b8, white, 2, true)
    pane(front, 4.47, y, 2.56, 2.36, 0x7b8187, white, 2, true)
  }
  escape(front, 4.49, 3.47, 65.26, 2.91, 0xcdccca)
}
function siding(s: House) {
  const { w } = s,
    c = 0xb28d71
  const [door, garage] = body(s, c, 65.04, 0x915747, [
    [0.33, 2.12, 0.52],
    [2.75, 7.19, 0.39],
  ])
  const front = squared(s, 1.66, 7.42, 0.57, 65.02, 70.69, c)
  if (!s.near) return
  for (const [l, r] of [
    [0.01, 0.33],
    [2.12, 2.75],
    [7.19, 7.45],
  ])
    relief(panel(w, l, r, 0.017), 61.93, 64.99, 0xcfab95, 0.113)
  gate(door, iron)
  overhead(garage, 2.22, 4.23, 0x584139, 0x3d2f2a, 4)
  relief(front, 65.21, 70.64, wood, 0.276)
  pane(front, 0.93, 69.35, 1.37, 0.96, 0x7d8181, white, 2)
  pane(front, 3.69, 69.35, 2.95, 0.96, 0x7d8181, white, 2)
  const y = 65.94
  for (const x of [1.44, 4.19]) {
    pane(front, x, y, 2.44, 1.69, 0xadb5ab, white, 3)
    for (let i = 0; i < 15; i++) front.face('flat', 0xe5e3d7, x - 0.51, y + 0.1 + i * 0.102, 1.02, 0.047, 0.084)
  }
}
function peach(s: House) {
  const { w } = s,
    c = 0xe89979,
    trim = 0x216068
  const [low, tall] = body(s, c, 65.86, c, [
    [2.4, 3.41, 0.16],
    [3.76, 4.77, 0.24],
  ])
  pair(w, s.parts, s.near, 2.17, 3.36, 69.32, 72.64, c, trim, 1)
  if (!s.near) return
  scroll(tall, 0xb9aeab)
  tall.face('flat', dark, 0, 65.23, tall.len, 0.53, 0.022)
  bars(tall, 0.505, 65.23, 0.97, 0.49, 0xb9aeab)
  portal(low, 0.505, 62.78, 0.99, 0xb1b2ad, trim)
  bars(low, 0.505, 62.65, 0.93, 2.31, 0xd5d2cb)
  w.ledge(trim, 1.73, 63.92, 1.39, 2.61, 0.04, 0.025)
  w.face('flat', c, 1.19, 62.78, 1.1, 0.85, 0.066)
  pane(panel(w, 1.09, 2.44, 0.047), 0.675, 63.75, 1.3, 1.3, 0x757e79, trim)
  pane(w, 2.23, 66.39, 2.51, 2.14, 0x4a565e, trim, 2)
}
function morrell(s: House) {
  const { w, ring } = s,
    c = 0xd0d9de
  const [door] = body(s, c, 67.44, c, [[0.76, 2.32, 0.26]])
  const bayFront = squared(s, 3.08, 7.06, 0.98, 67.93, 71.95, c)
  if (!s.near) return
  relief(panel(w, 2.32, 7.13, 0), 63.66, 71.89, 0xbcc4cb, 0.37)
  opening(w, 0.76, 2.32, 66.84, 67.44, c, c)
  door.face('flat', dark, 0, 62.71, 1.56, 4.82, 0.022)
  bars(door, 0.78, 62.97, 1.52, 4.22, 0xa7a2a0)
  for (const x of [4.24, 5.78]) {
    pane(w, x, 65.16, 1.24, 2.29, 0x939299, white, 1, true)
    light(bayFront, x - 3.08, 68.54, 1.24, 2.31)
  }
  light(w, 1.53, 68.54, 1.21, 2.28)
  pane(w, 3.26, 63.88, 0.33, 0.49, 0x45474b, white)
  pane(w, 4.99, 63.67, 0.69, 0.89, 0x45474b, white)
  bars(w, 4.99, 63.67, 0.66, 0.89, c)
  band(panel(w, 2.34, 7.12, 0), 64.81, c, 0.1, 0.11)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const x of [1.55, 5.06, 8.55, 12.46]) for (const y of [65.29, 68.72]) light(side, x, y, 1.42, 1.92, 2)
}

function scroll(w: Wall, c: number) {
  gate(w, c)
  const m = w.len / 2,
    y = level(w, m) + 1.22
  for (const d of [-1, 1])
    for (const a of [-1, 1]) {
      const at = (t: number) =>
        w.pt(
          m + d * ((0.064 + 0.31 * t) * m * Math.cos(t * 3.23) + 0.54 * m),
          y + a * (0.24 * t * Math.sin(t * 3.23) + 0.52),
          0.191,
        )
      for (let j = 0; j < 16; j++) w.b.rod(c, at(j / 8), at((j + 1) / 8), 0.034)
      w.b.rod(c, w.pt(m, y, 0.19), at(0), 0.04)
    }
}
// Morrell drops away from Pacific, exposing the basement below the dining room.
// Distances run north from the corner, opposite the alley wall's winding.
function milanoAlley(side: Wall, s: House) {
  const run = side.len - 2.28
  side.face('flat', 0x908c85, 0, s.base, run, 64.43 - s.base, 0.016)
  side.face('flat', 0xaaa8a4, 0, 64.43, run, 3.65, 0.016)
  if (!s.near) return
  side.ledge(0x948d84, run / 2, 64.43, run, 0.14, 0.09, 0.05)
  for (const y of [68.08, 71.35]) band(side, y, 0x98958f, 0.085, 0.063)
  band(side, s.top, white, 0.18, 0.22)
  for (const d of [5.24, 9.12]) pane(side, side.len - d, 62.29, 0.94, 0.6, 0x494644, 0x78726b)
  for (const d of [4.42, 7.07, 10.41, 13.38, 16.43, 18.57])
    light(side, side.len - d, 65.16, 0.83, 1.67, 1, white, 0.68)
  for (const y of [68.64, 71.87]) {
    for (const d of [1.29, 6.96, 10.41, 13.38, 16.43, 18.57])
      light(side, side.len - d, y, d === 6.96 ? 2.04 : 1.03, 1.92, d === 6.96 ? 3 : 1, white)
    light(side, side.len - 4.42, y + 0.55, 0.63, 1.33, 1, white)
  }
}
function milano(s: House) {
  const { w } = s,
    c = 0xa6a39f,
    metal = 0xc4cbd7
  const [entry, archway] = body(s, c, 68.08, 0x2e2928, [
    [2.92, 4.09, 0.46],
    [8.26, 10.12, 0.56],
  ])
  for (const x of [1.86, 8.29]) pair(w, s.parts, s.near, x, 3.48, 68.18, s.top, c, white)
  const side = new Wall(w.b, ...s.ring.at(-1)!, ...s.ring[0])
  milanoAlley(side, s)
  if (!s.near) return
  pane(w, 1.51, 64.47, 2.83, 2.33, 0x61636b, dark, 2)
  pane(w, 6.13, 64.47, 4.03, 2.33, 0x605e62, dark, 2)
  pane(entry, 0.585, 63.93, 1.14, 2.81, 0x57575d, dark)
  entry.ledge(iron, 0.97, 65.16, 0.06, 1.11, 0.13, 0.19)
  gate(archway, iron)
  opening(w, 8.26, 10.12, 67.05, 68.08, c, white)
  for (const x of [8.18, 10.2]) w.ledge(white, x, 65.86, 0.15, 2.59, 0.19, 0.09)
  pane(side, side.len - 1.16, 64.49, 2.09, 2.31, 0x625f63, dark, 2)
  side.ledge(metal, side.len - 1.67, 67.41, 3.38, 1.32, 0.54, 0.23)
  w.ledge(metal, 3.85, 67.41, 8.7, 1.32, 1.2, 0.59)
  sign(w, s.owned, 'RISTORANTE', '#494849', 3.81, 67.39, 3.84, 0.35, 1.21)
  sign(w, s.owned, 'MILANO', '#474747', 3.81, 66.96, 3.88, 0.48, 1.21)
  for (const y of [68.64, 71.87]) light(w, 5.02, y, 1.84, 2.25, 2)
  escape(w, 5.05, 3.1, 68.23, 3.23, 0xbcb8b7)
}
function ochre(s: House) {
  const { w } = s,
    c = 0xbb6346,
    cream = 0xe3c9a9
  const [small, doors] = body(s, c, 68.19, c, [
    [0.27, 1.27, 0.24],
    [2.97, 5.04, 0.22],
  ])
  for (const x of [1.48, 6.45]) pair(w, s.parts, s.near, x, 2.75, 70.98, 76.39, cream, wood)
  if (!s.near) return
  for (const [l, r] of [
    [0, 0.27],
    [1.27, 2.91],
  ])
    w.face('flat', 0x847d79, l, 64.37, r - l, 3.19, 0.022)
  portal(small, 0.5, 64.61, 0.95, white, ivory)
  scroll(doors, 0x635957)
  for (const x of [2.03, 6.71]) {
    const y = x === 2.03 ? 65.48 : 65.33
    pane(w, x, y, 1.12, 1.19, 0x544644, x < 3 ? white : c)
    bars(w, x, y, 1.06, 1.18, x < 3 ? 0x948886 : wood)
    pane(w, x < 3 ? 1.49 : 6.45, 67.82, 1.27, 2.54, 0x373639, dark, 2)
  }
  for (const y of [68.35, 71.99]) {
    pane(w, 3.98, y, 2.09, 3.03, 0x452723, wood, 2)
    w.ledge(c, 3.98, y - 0.09, 2.28, 0.22, 0.85, 0.41)
    railing(w, 3.98, y, 2.2, 0.81, white)
  }
  band(w, 76.34, wood, 0.21, 0.42)
}
function mint(s: House) {
  const { w } = s,
    c = 0x64ceae,
    teal = 0x24765f,
    cream = 0xe1e2d7
  const [l, r] = body(s, cream, 69.1, c, [
    [0.37, 1.4, 0.32],
    [4.09, 6.42, 0.21],
  ])
  for (const x of [1.69, 5.38]) pair(w, s.parts, s.near, x, 3.27, 72.22, s.top, c, white)
  if (!s.near) return
  gate(l, c)
  scroll(r, iron)
  opening(w, 0.37, 1.4, 67.86, 68.55, c, c)
  w.face('flat', c, 0.37, 68.54, 1.03, 0.56, 0.031)
  opening(w, 4.09, 6.42, 67.87, 68.97, c, c)
  l.face('flat', dark, 0, 67.75, 1.03, 1.34, 0.01)
  r.face('flat', dark, 0, 67.85, 2.33, 1.21, 0.01)
  arch(w, 2.71, 66.34, 0.79, 1.58, 0.88, 0.056, teal, 0x454b4a)
  bars(w, 2.71, 66.38, 1.49, 1.86, c)
  band(w, 69.07, white, 0.2)
  for (const x of [0.99, 2.29, 4.59, 5.98]) {
    arch(w, x, 69.49, 0.519, 1.48, 0.68, 0.054, teal, 0x596570)
    w.ledge(teal, x, 70.58, 1.04, 0.077, 0.13, 0.092)
  }
  escape(panel(w, 0, w.len, 0.83), 3.43, 3.47, 72.29, 2.83, white)
}
function planter(s: House) {
  const { w } = s,
    c = 0xb19e97
  const [garage, entry] = body(s, c, 70.68, c, [
    [0.4, 2.93, 0.3],
    [4.7, 6.57, 0.55],
  ])
  for (const x of [1.63, 5.44]) pair(w, s.parts, s.near, x, 3.01, 72.17, s.top, c, white)
  if (!s.near) return
  cladding(panel(w, 2.95, 4.68, 0), 66.12, 72.27, 0x826e66)
  cladding(w, 70.7, 78.37, 0x826e66)
  cladding(panel(w, 0, 2.95, 0), 68.57, 72.27, 0x826e66)
  overhead(garage, 1.265, 2.32, c, white, 2, true)
  gate(entry, 0x969195)
  entry.face('flat', dark, 0, 68.85, 1.87, 1.41, 0.022)
  bars(entry, 0.935, 68.84, 1.75, 1.23, 0x969195)
  for (const x of [4.59, 6.67]) w.ledge(white, x, 68.54, 0.21, 3.83, 0.19, 0.08)
  w.ledge(white, 5.63, 70.41, 2.59, 0.24, 0.38, 0.17)
  pane(w, 1.55, 69.36, 1.96, 1.55, 0x53535a, white, 2)
  w.ledge(0xc8b6a7, 3.76, 66.49, 1.45, 0.87, 0.38, 0.18)
  for (let i = 0; i < 7; i++)
    w.ledge(i % 2 ? 0x826847 : 0x939451, 3.17 + 0.184 * i, 66.99, 0.23, 0.17 + (i % 3) * 0.084, 0.24, 0.22)
}
function green(s: House) {
  const { w } = s,
    c = 0xafd2b3,
    trim = 0x307762
  const [grate, entry] = body(s, c, 70.23, c, [
    [0.43, 1.59, 0.11],
    [4.64, 6.91, 1.17],
  ])
  pair(w, s.parts, s.near, 2.08, 3.87, 72.64, s.top, c, trim)
  if (!s.near) return
  cladding(panel(w, 1.61, 4.62, 0), 67.08, 70.2, 0x71977a)
  cladding(w, 70.24, 79.26, 0x71977a)
  for (const [l, r] of [
    [0, 0.43],
    [1.59, 4.64],
    [6.91, 7.15],
  ])
    w.face('flat', trim, l, 66.14, r - l, 1.06, 0.032)
  pane(grate, 0.58, 66.39, 1.15, 2.17, 0x767778, iron)
  bars(grate, 0.58, 66.85, 1.09, 1.64, 0x94979b)
  w.face('flat', 0x789781, 2.46, 67.14, 1.19, 1.42, 0.026)
  bars(w, 3.05, 67.16, 1.13, 1.33, 0x839d88)
  pane(w, 2.16, 69.48, 3.01, 2.31, 0x63686a, dark, 3)
  entrance(entry, 0x723131, trim)
  for (const y of [73.26, 76.27]) light(w, 5.59, y, 1.28, 2.08, 1, trim)
}
function masonry(s: House) {
  const { w } = s,
    c = 0xe2bfb0
  const [small, garage, gate] = body(s, c, 70.39, c, [
    [0.29, 1.11, 0.24],
    [1.52, 3.87, 0.34],
    [4.55, 6.72, 0.34],
  ])
  for (const x of [1.78, 5.41]) pair(w, s.parts, s.near, x, 3.29, 73.47, s.top, c, ivory)
  if (!s.near) return
  portal(small, 0.41, 67.21, 0.79, 0xc39e8a)
  overhead(garage, 1.175, 2.14, 0xcaa48d, 0xb48e7b, 2)
  scroll(gate, 0x857d79)
  opening(w, 4.55, 6.72, 69.72, 70.39, c, c)
  for (const [l, r] of [
    [0, 0.29],
    [1.11, 1.52],
    [3.87, 4.55],
    [6.72, 7.15],
  ])
    relief(panel(w, l, r, 0.01), 67.06, 70.39, 0xb99486, 0.094)
  relief(w, 70.41, 73.62, 0xb99486, 0.095)
  for (const x of [1.88, 5.38]) {
    arch(w, x, 70.73, 1.13, 1.44, 0.61, 0.038, ivory, 0x946959)
    pane(panel(w, x - 1.11, x + 1.11, 0.021), 1.11, 70.76, 2.21, 1.63, 0xa29f99, ivory, 3, true)
  }
}
function canopy(w: Wall, y: number, c: number, band: number) {
  const at = (u: number, i: number) =>
    w.pt(u, y + 0.18 + 0.79 * Math.sin((i * Math.PI) / 16), 1.16 * Math.cos((i * Math.PI) / 16))
  for (let i = 0; i < 8; i++) {
    const a = at(0, i),
      b = at(w.len, i),
      p = at(w.len, i + 1),
      q = at(0, i + 1)
    w.b.quad('flat', c, a, b, p, q)
    w.b.triangle('flat', c, w.pt(0, y + 0.18, 0), a, q)
    w.b.triangle('flat', c, w.pt(w.len, y + 0.18, 0), p, b)
  }
  w.ledge(band, w.len / 2, y + 0.071, w.len, 0.232, 1.17, 0.576)
}
function charcoal(s: House) {
  const { w } = s,
    c = 0xc99d5e,
    grey = 0xa5a79f
  const [l, m, r] = body(s, c, 71.77, grey, [
    [0.24, 1.21, 0.32],
    [2.94, 4.12, 0.28],
    [5.77, 6.78, 0.35],
  ])
  for (const x of [1.59, 5.43]) pair(w, s.parts, s.near, x, 3.06, 71.78, s.top, c, white)
  if (!s.near) return
  portal(l, 0.485, 67.69, 0.96, ivory, white)
  bars(l, 0.485, 68.83, 0.9, 1.07, grey)
  portal(m, 0.59, 67.98, 1.12, dark, white)
  pane(panel(m, 0.04, 1.14, 0.028), 0.55, 68.03, 1.07, 2.21, 0x262427, iron)
  sign(m, s.owned, '1408', '#eeeeeb', 0.59, 69.96, 0.57, 0.21, 0.142)
  gate(r, iron)
  for (const x of [0.72, 6.28]) opening(w, x - 0.51, x + 0.51, 70.19, 70.71, grey, dark)
  for (const x of [2.05, 4.91]) pane(w, x, 68.98, 1.23, 1.82, 0x272829, dark)
  canopy(panel(w, -0.08, 7.09, 0.02), 70.88, 0x3d3d43, 0x353539)
  escape(panel(w, 0, 7.02, 0.95), 3.46, 3.05, 71.86, 3.15, 0xb7aa98)
}
function hyde(s: House) {
  const { w, ring } = s,
    c = 0xe6d4b7,
    shade = 0x8b3037
  // Open the ground corner under the upper room wrapping onto Hyde.
  const above = ring.slice()
  ring.splice(2, 1)
  const [entry] = lower(s, c, 72.11, [[5.6, 7.31, 1.24]])
  shell(w.b, s.parts, above, 72.11, s.top, c)
  pair(w, s.parts, s.near, 6.12, 2.57, 72.34, s.top, c, ivory)
  if (!s.near) return
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  cladding(panel(w, 0, 5.57, 0), 68.23, 72.09, 0xbcaa92)
  cladding(w, 72.13, 79.39, 0xbcaa92)
  pane(w, 3.97, 68.89, 3.23, 2.37, 0x342729, wood, 2)
  w.face('flat', wood, 2.38, 68.19, 3.19, 0.77, 0.067)
  entrance(entry, wood, dark)
  pane(side, 2.36, 69.12, 3.96, 2.23, 0x372c29, wood, 3)
  canopy(panel(w, 1.87, w.len, 0.017), 71.14, shade, dark)
  canopy(panel(side, 0, 4.85, 0.01), 71.14, shade, dark)
  sign(w, s.owned, 'A San Francisco Wine Bar', '#fcfaf9', 5.28, 71.11, 2.56, 0.169, 1.22)
  for (const y of [72.87, 76.47]) light(w, 2.24, y, 1.75, 2.11, 2, ivory)
  escape(w, 2.23, 2.99, 72.6, 3.53, 0xb3a08d)
}
