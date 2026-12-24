// North side of Jackson, Mason to Powell. Distances along this street
// increase downhill. Upper projections land on a distinct wall line in
// the 2023 USGS returns, especially above the recessed garage openings.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, cladding, door, escapeFlight, light, overhead } from './clayEast'
import type { Access } from './portalSteps'
import { stoop } from './surveyDetails'
import { recordProfile } from './surveyLevels'

const slate = 0x656568,
  iron = 0x393635,
  navy = 0x364758,
  cream = 0xe2d5bb,
  wood = 0x654334,
  green = 0x334841,
  brick = 0xae7258
type Front = { w: Wall; ring: Point[]; parts: Part[]; top: number; base: number; near: boolean; access?: Access }
type Site = [
  n: number,
  x: number,
  start: number,
  end: number,
  left: number,
  right: number,
  z: number,
  top: number,
  draw: (s: Front) => void,
]
const sites: Record<string, Site> = {
  '0006179': [8, -124.19, 6, 7, -137.65, -124.2, -409.94, 64.85, mason],
  '0068760': [11, -117.18, 4, 10, -124.2, -117, -409.94, 65.24, rosettes],
  '0074013': [20, -117.06, 1, 7, -117, -110.1, -409.94, 66.07, gray],
  '0059678': [19, -103.12, 10, 16, -110.1, -103.08, -409.89, 65.29, pediments],
  '0079617': [7, -103.02, 0, 2, -103.08, -95.98, -409.85, 62.36, blush],
  '0094979': [18, -88.96, 9, 14, -95.98, -88.97, -409.89, 62.13, brickGarage],
  '0086681': [16, -88.99, 0, 1, -88.97, -81.95, -409.89, 61.61, greenGarage],
  '0091386': [19, -81.86, 0, 6, -81.95, -74.88, -409.94, 61.6, (s) => archway(s, true)],
  '0097136': [15, -74.88, 0, 6, -74.88, -67.78, -409.94, 61.11, (s) => archway(s, false)],
  '0143456': [10, -61.86, 2, 3, -67.78, -61.76, -409.94, 61.53, central],
  '0082898': [19, -61.87, 6, 10, -61.76, -54.49, -409.89, 60.12, balconies],
  '0083578': [21, -54.49, 0, 6, -54.49, -47.15, -409.9, 59.7, threeDoors],
  '0038673': [11, -43.89, 5, 7, -47.15, -37.91, -410.06, 52.11, canopy],
  '0098853': [16, -37.82, 4, 9, -37.91, -28.61, -409.93, 57.21, white],
  '0023240': [22, -10.56, 7, 21, -27.03, -12.76, -409.94, 57.46, powell],
}
export function nobRow5Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow5(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const { id, p } = item
  if (!nobRow5Site(id)) return
  const [n, x, start, end, l, r, z, top, draw] = sites[id]
  if (p.length !== n || p[0][0] !== x) return
  const ring: Point[] = [[l, z], [r, z], ...p.slice(end + 1), ...p.slice(0, start)]
  const parts: Part[] = []
  draw({ w: new Wall(b, l, z, r, z), ring, parts, near, access, base: item.base - 3, top })
  return recordProfile(item, parts)
}

function belt(w: Wall, y: number, color: number, h = 0.15, d = 0.23) {
  w.ledge(color, w.len / 2, y, w.len + 0.03, h, d, d * 0.4)
}

function hood(w: Wall, high: number, drop: number, trim: number) {
  const edge = (j: number) =>
    w.pt(
      (w.len * (1 - Math.cos((j * Math.PI) / 16))) / 2,
      high - 0.12 + drop * (Math.sin((j * Math.PI) / 16) - 1),
      0.046,
    )
  const atTop = (j: number) => w.pt((w.len * (1 - Math.cos((j * Math.PI) / 16))) / 2, high + 0.06, 0.046)
  for (let i = 0; i < 16; i++) {
    w.b.quad('flat', trim, edge(i), edge(i + 1), atTop(i + 1), atTop(i))
    w.b.rod(trim, edge(i), edge(i + 1), 0.105)
  }
}

type Opening = {
  left: number
  right: number
  depth: number
  floor?: number
  leaves?: number
  arch?: number
  trim?: number
  paint?: number
}
function cut(w: Wall, o: Opening) {
  const { left: l, right: r, depth: d } = o
  return [point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0)]
}
function finish(s: Front, w: Wall, o: Opening, ceiling: number, trim: number) {
  const { left: l, right: r, depth: d, floor, leaves = 1 } = o
  const inset = panel(w, l, r, -d)
  if (floor !== undefined) stoop(inset, (r - l) / 2, r - l, floor, d - 1.1, s.near, s.access, 0x92887f)
  if (s.near) {
    const grade = floor ?? w.b.at(...point(inset, inset.len / 2, 0))
    inset.face('flat', 0x574d46, 0, grade - 0.52, r - l, ceiling - grade + 0.52, 0.024)
    w.ledge(0x6c6158, (l + r) / 2, ceiling, r - l, 0.11, d, -d / 2)
    if (o.arch) hood(panel(w, l, r, 0), ceiling, o.arch, trim)
    for (let i = 0; i < leaves; i++)
      door(
        inset,
        (inset.len * (i + 0.5)) / leaves,
        grade,
        Math.min(inset.len / leaves - 0.19, 1.28),
        o.paint ?? wood,
        o.trim ?? trim,
      )
  }
  return inset
}

// The solid lower ring follows the back and sides of every entrance.
// The matching upper shell closes the soffit above the passage.
function body(s: Front, color: number, low: number, baseColor = color, openings: Opening[] = [], trim = color) {
  const { w, parts, ring, top, base } = s
  shell(w.b, parts, [ring[0], ...openings.flatMap((o) => cut(w, o)), ...ring.slice(1)], base, low, baseColor)
  shell(w.b, parts, ring, low, top, color)
  belt(w, top, trim, 0.24, 0.4)
  return openings.map((o) => finish(s, w, o, low, o.trim ?? baseColor))
}

function bow(
  s: Front,
  x: number,
  span: number,
  start: number,
  paint: number,
  trim: number,
  levels: number[],
  depth = 0.87,
  center = 0.43,
) {
  const { w, top, parts, near } = s
  const faces = bay(
    w,
    [
      [x - span / 2, 0],
      [x - (span * center) / 2, depth],
      [x + (span * center) / 2, depth],
      [x + span / 2, 0],
    ],
    start,
    top,
    paint,
    parts,
  )
  if (near)
    for (const f of faces) {
      for (const y of levels) light(f, f.len / 2, y, f.len - 0.26, Math.min(1.97, top - y - 0.39), 1, trim)
      belt(f, start, paint, 0.17, 0.19)
      belt(f, top, trim, 0.23, 0.38)
    }
  return faces
}
function twin(s: Front, start: number, paint: number, trim: number, levels: number[], width = 0.46, center = 0.45) {
  return [0.25, 0.75].map((t) => bow(s, t * s.w.len, s.w.len * width, start, paint, trim, levels, 0.89, center))
}
function cornice(w: Wall, y: number, paint: number) {
  belt(w, y, paint, 0.21, 0.41)
  for (let x = 0.18; x < w.len; x += 0.36) w.ledge(paint, x, y - 0.19, 0.12, 0.21, 0.27, 0.13)
}
function double(w: Wall, x: number, y: number, width: number, trim: number, h = 1.85) {
  for (const d of [-1, 1]) light(w, x + d * width * 0.255, y, width * 0.465, h, 1, trim)
}
function crest(w: Wall, x: number, y: number, size: number, trim: number) {
  const pt = (j: number, r: number) =>
    w.pt(x + Math.cos((j * Math.PI) / 6) * r, y + Math.sin((j * Math.PI) / 6) * r, 0.059)
  for (let j = 0; j < 12; j++) {
    w.b.rod(trim, pt(j, size), pt(j + 1, size), 0.071)
    if (j % 2 === 0) w.b.rod(trim, pt(j, size), pt(j, 0.05), 0.072)
  }
}
function triangle(w: Wall, x: number, y: number, r: number, color: number) {
  for (const d of [-1, 1]) w.b.rod(color, w.pt(x + d * r, y, 0.14), w.pt(x, y + 0.33, 0.14), 0.15, 'matte', 'box')
  w.ledge(color, x, y, r * 2 + 0.05, 0.13, 0.28, 0.13)
}

function mason(s: Front) {
  const { w, parts, base, near, top } = s
  const paint = 0xe0c8b0,
    yellow = 0xe0b857
  const t = new Wall(w.b, -137.65, -447.94, -137.65, -409.94)
  const j: Opening = { left: 9.52, right: 12.49, depth: 1.43, leaves: 2, paint: yellow, trim: cream }
  const n: Opening = { left: 0.57, right: 2.54, depth: 1.92, leaves: 1, paint: iron }
  const ring: Point[] = [
    [-137.65, -447.94],
    [-137.65, -409.94],
    [-124.2, -409.94],
    [-124.2, -447.94],
  ]
  const lower = [ring[0], ...cut(t, n), ring[1], ...cut(w, j), ...ring.slice(2)]
  shell(w.b, parts, lower, base, 59.14, paint)
  shell(w.b, parts, ring, 59.14, top, paint)
  shell(
    w.b,
    parts,
    [
      [-137.56, -442.31],
      [-137.56, -415.87],
      [-125.61, -415.87],
      [-125.61, -442.31],
    ],
    top,
    66.09,
    paint,
  )
  shell(
    w.b,
    parts,
    [
      [-133.87, -421.78],
      [-133.87, -418.8],
      [-131.11, -418.8],
      [-131.11, -421.78],
    ],
    66.09,
    68.28,
    0xb7ab9e,
  )
  const inner = finish(s, w, j, 59.14, paint)
  finish(s, t, n, 59.14, paint)
  if (!near) return
  light(inner, 1.46, 57.48, 2.63, 1.43, 2, cream, 0)
  w.face('flat', yellow, 0.6, 54.57, 8.87, 4.32, 0.031)
  for (const x of [5.18, 6.62, 8.06]) {
    w.ledge(0xd2a744, x, 57.79, 1.41, 2.11, 0.09, 0.08)
    if (x < 8) light(panel(w, 0, w.len, 0.12), x, 58.22, 1.33, 0.57, 2, yellow, 0)
  }
  for (const u of [2.51, 6.62, 10.76]) for (const d of [-0.94, 0.94]) light(w, u + d, 60.52, 1.61, 1.66, 3, cream, 0)
  for (const u of [0.57, 4.55, 8.71, 12.79]) w.ledge(paint, u, 59.92, 0.32, 8.09, 0.27, 0.11)
  belt(w, 63.37, paint, 0.19, 0.28)
  belt(w, top, paint, 0.18, 0.24)
  for (let i = 0; i < 10; i++) {
    const u = 5.66 + 2.24 * i
    t.face('flat', yellow, u - 0.82, 55.99, 1.64, 2.29, 0.043)
    light(t, u, 57.72, 1.68, 0.65, 1, cream, 0)
  }
  overhead(t, 28.39, 2.46, yellow, 0xd4a846, 3, true)
  for (const [l, r] of [
    [25.81, 27.05],
    [29.72, 35.79],
  ]) {
    t.face('flat', yellow, l, 55.78, r - l, 2.78, 0.057)
    light(t, (l + r) / 2, 57.8, r - l, 0.69, 2, cream, 0)
  }
  for (const y of [59.64, 62.97]) {
    const lower = y < 60
    for (let i = 0; i < 14; i++) {
      if (!lower && (i < 2 || i > 11)) continue
      const u = 1.17 + i * 2.39
      light(t, u, y, 1.64, 1.78, 2, cream, 0)
    }
    const l = lower ? 3.59 : 6.08,
      r = 26.99
    t.ledge(0x6d6d6b, (l + r) / 2, y - 0.13, r - l, 0.15, 1.21, 0.56)
    bars(panel(t, l, r, 0.95), (r - l) / 2, y - 0.08, r - l, 0.94, slate)
    for (const u of [6.27, 22.58]) escapeFlight(t, u, 2.86, y - 0.1, lower ? 3.33 : 0, u < 10 ? 1 : -1, slate)
  }
  const side = new Wall(w.b, ...ring[3], ...ring[0])
  for (const y of [56.9, 60.25]) for (const x of [1.8, 8.29, 10.62]) light(side, x, y, 1.13, 1.53, 1, paint)
  side.face('flat', iron, 8.32, 53.11, 3.42, 1.81, 0.048)
}

function rosettes(s: Front) {
  const { w, near, top } = s
  const paint = 0xe4dace,
    trim = 0xc8bba8
  const [entry, garage] = body(
    s,
    paint,
    57.01,
    paint,
    [
      { left: 0.48, right: 2.59, depth: 1.34, arch: 0.8, trim: trim },
      { left: 2.97, right: 5.84, depth: 1.46, leaves: 0 },
    ],
    trim,
  )
  const bays = twin(s, 58.46, paint, iron, [58.92, 62.09], 0.46, 0.41)
  if (!near) return
  for (const faces of bays) {
    for (const f of faces) {
      belt(f, 61.31, trim)
      belt(f, top, paint, 0.27, 0.46)
    }
    crest(faces[1], faces[1].len / 2, 61.56, 0.4, trim)
  }
  for (let x = 0.13; x < w.len; x += 0.25) w.ledge(trim, x, top + 0.4, 0.075, 0.86, 0.11, 0.06)
  belt(w, top + 0.82, trim)
  overhead(garage, garage.len / 2, garage.len - 0.25, 0x89837a, 0x655e58, 4)
  light(entry, entry.len / 2, 56.59, 1.62, 0.39, 2, wood, 0)
  light(w, 3.06, 57.19, 0.56, 1.13, 1, iron)
  light(w, 4.95, 57.18, 1.95, 1.13, 2, iron)
  w.face('flat', wood, 6.07, 53.63, 0.89, 2.55, 0.044)
}

function gray(s: Front) {
  const { w, near } = s
  const paint = 0xbab2a5
  body(s, paint, 58.11, paint, [
    { left: 0.41, right: 3.16, depth: 3.45, floor: 55.13, leaves: 2, paint: iron, trim: 0x857665 },
  ])
  twin(s, 58.62, paint, ivory, [59.37, 62.74], 0.47, 0.49)
  if (!near) return
  cladding(w, 58.12, s.top, 0x9f9589)
  const lower = panel(w, 3.22, w.len, 0)
  cladding(lower, 55.22, 58.09, 0x9f9589)
  belt(lower, 55.13, ivory)
  double(w, 5.07, 55.8, 2.22, ivory)
  w.face('flat', 0xb5a999, 5.76, 52.72, 0.91, 2.11, 0.038)
  bars(w, 6.2, 54.21, 0.91, 0.69)
  light(w, 4.21, 53.69, 1.03, 0.92, 1, cream)
}

function pediments(s: Front) {
  const { w, near } = s
  const paint = 0xe7ce92,
    trim = 0xa68450
  body(s, paint, 57.57, paint, [{ left: 1.24, right: 3.2, depth: 3.03, floor: 54.25, leaves: 1, trim, paint: iron }])
  const groups = twin(s, 58.12, paint, trim, [58.81, 62.02], 0.39, 0.56)
  if (!near) return
  for (const [l, f, r] of groups) {
    for (const side of [l, f, r]) for (const y of [60.89, 64.17]) belt(side, y, trim)
    triangle(f, f.len / 2, 61.02, f.len / 2, trim)
    w.b.rod(trim, f.pt(f.len / 2, 58.11, 0.04), f.pt(f.len / 2, 57.68, -0.72), 0.18)
  }
  w.face('flat', 0x755c45, 0.31, 52.79, 0.83, 0.87, 0.049)
  light(w, 0.75, 55.39, 0.75, 1.05, 1, trim)
  light(w, 5.23, 54.98, 1.74, 2.09, 2, trim)
  bars(w, 5.24, 54.98, 1.7, 1.71)
  w.face('flat', 0xae935e, 4.37, 53.16, 1.52, 0.67, 0.028)
}

function blush(s: Front) {
  const { w, near, top } = s
  const paint = 0xe7d4ce
  body(s, paint, 55.43, paint, [{ left: 0.32, right: 1.39, depth: 2.58, floor: 53.04, paint: iron }])
  const faces = bow(s, 4.31, 3.13, 55.72, paint, iron, [56.14, 59.32])
  if (!near) return
  for (const f of faces) {
    belt(f, top, paint, 0.25, 0.36)
    f.ledge(cream, f.len / 2, 56.06, f.len - 0.16, 0.18, 0.32, 0.19)
  }
  belt(w, 55.5, ivory)
  arch(w, 0.88, 56.29, 0.51, 1.33, 0.61, 0.05, paint, 0x473936)
  light(w, 1.08, 59.79, 0.54, 1.29, 1, ivory)
  overhead(w, 4.29, 2.28, navy, 0x293643, 2)
  w.face('flat', navy, 6.05, 51.42, 0.76, 2.74, 0.043)
  for (const x of [2.06, 6.46]) crest(w, x, 57.41, 0.22, ivory)
}

function brickGarage(s: Front) {
  const { w, near, top } = s
  const paint = 0xd7c8ad
  const [garage] = body(
    s,
    paint,
    54.59,
    brick,
    [{ left: 2.73, right: 5.99, depth: 1.29, leaves: 0, arch: 0.29 }],
    ivory,
  )
  const bays = twin(s, 54.59, paint, ivory, [55.32, 58.99])
  if (!near) return
  for (const faces of bays)
    for (const f of faces) {
      cornice(f, top, ivory)
      cornice(f, 58.27, cream)
      belt(f, 54.68, ivory)
    }
  arch(w, 1.41, 51.36, 1.04, 2.45, 0.46, 0.045, brick, 0x605852)
  bars(w, 1.41, 51.41, 2.01, 2.4, 0x696765)
  overhead(garage, 1.26, 2.31, 0xb19c87, cream, 2, true)
  garage.face('flat', 0x987a68, 2.56, 50.61, 0.61, 2.67, 0.041)
  light(w, 6.52, 52.16, 0.56, 0.87, 1, ivory)
}

function greenGarage(s: Front) {
  const { w, near, top } = s
  const paint = 0xe8d5a6,
    trim = 0xddd5bc
  body(s, paint, 53.92, paint)
  const groups = twin(s, 53.92, paint, trim, [54.93, 58.38], 0.37, 0.46)
  if (!near) return
  cornice(w, top, cream)
  for (const faces of groups)
    for (const f of faces) {
      for (const y of [54.77, 57.47, 58.11, 60.6]) belt(f, y, cream)
      for (const x of [0.29, f.len - 0.29]) f.ledge(cream, x, 54.57, 0.16, 0.36, 0.24, 0.15)
    }
  arch(w, 1.22, 50.51, 0.83, 2.21, 0.47, 0.038, paint, 0x463e3c)
  bars(w, 1.22, 50.66, 1.57, 2.15)
  for (const y of [51.09, 52.44]) for (const x of [0.84, 1.61]) crest(w, x, y, 0.27, 0x78706a)
  overhead(w, 4.04, 2.93, 0x698884, ivory, 3)
  w.face('flat', 0xaa885f, 5.96, 50, 0.77, 2.77, 0.053)
  light(w, 6.35, 52.39, 0.72, 0.89, 1, cream, 0)
  for (const [l, r] of [
    [0, 0.34],
    [2.11, 2.52],
    [5.58, 5.92],
    [6.77, w.len],
  ])
    w.face('flat', 0x989590, l, 50.06, r - l, 1.19, 0.073)
}

function archway(s: Front, left: boolean) {
  const { w, near, parts, top } = s
  const paint = left ? 0xb5bac4 : 0xe8d4cb,
    trim = left ? ivory : 0xa97c6c
  const floor = left ? 51.19 : 50.39
  const u = left ? 1.82 : 5.28
  const low = left ? 54.52 : 53.85
  body(s, paint, low, paint, [
    {
      left: u - 1.39,
      right: u + 1.39,
      depth: left ? 2.57 : 3.12,
      floor,
      leaves: 3,
      paint: left ? iron : wood,
      arch: 1.05,
    },
  ])
  const groups = twin(s, low, paint, trim, [low + 0.72, low + 3.74])
  if (!left)
    shell(
      w.b,
      parts,
      [
        [-71.37, -418.73],
        [-71.37, -413.05],
        [-67.93, -413.05],
        [-67.93, -418.73],
      ],
      top,
      63.85,
      paint,
    )
  if (!near) return
  for (const faces of groups) {
    if (left) crest(faces[1], faces[1].len / 2, low + 3.22, 0.28, 0x7a705e)
    for (const f of faces) {
      belt(f, top, left ? iron : 0xa46353, 0.22, 0.37)
      if (left) belt(f, low + 0.12, ivory)
    }
  }
  const at = left ? 5.19 : 1.76
  double(w, at, low - 2.45, 2.09, trim, 1.99)
  if (left) {
    const lower = panel(w, 3.44, w.len, 0)
    lower.face('flat', 0x858187, 0, 49.62, lower.len, 1.68, 0.028)
    belt(lower, 51.31, ivory)
    light(w, 4.55, 50.55, 1.18, 0.58, 2, cream, 0)
    w.face('flat', 0x4c4947, 5.62, 50.07, 1.03, 1.19, 0.057)
    bars(w, 6.14, 50.17, 1.03, 1.02)
  } else for (const x of [0.52, 1.59, 2.63]) light(w, x, 49.97, 0.91, 0.54, 1, paint, 0)
  for (const q of [u - 1.51, u + 1.51]) w.ledge(0xa89886, q, floor - 0.38, 0.24, 1.68, 0.28, 0.09)
}

function central(s: Front) {
  const { w, near, top } = s
  const paint = 0xb6afa0
  body(s, paint, 51.79, 0xb1a596, [{ left: 2.22, right: 3.67, depth: 1.17, trim: cream }])
  const faces = bow(s, 2.98, 3.18, 51.88, paint, ivory, [52.46, 55.46, 58.7], 0.89, 0.48)
  if (!near) return
  for (const f of faces) for (const y of [51.88, 55.02, 58.28]) belt(f, y, green, 0.14, 0.32)
  for (const y of [54.55, 57.81]) triangle(faces[1], faces[1].len / 2, y, faces[1].len / 2, green)
  for (const x of [0.76, 5.21]) for (const y of [53.08, 56.23, 59.34]) light(w, x, y, 0.48, 1.01, 1, ivory)
  belt(w, 51.81, green, 0.21, 0.31)
  cornice(w, top, green)
  for (const [l, r] of [
    [0, 2.22],
    [3.67, w.len],
  ])
    cladding(panel(w, l, r, 0), 48.37, 51.73, 0x877763)
  light(w, 1.08, 49.26, 1.01, 1.66, 1, cream)
  bars(w, 1.08, 49.26, 1.02, 1.62)
  w.face('flat', ivory, 4.51, 48.25, 1.02, 2.34, 0.04)
}

function balconies(s: Front) {
  const { w, near, top, parts } = s
  const blue = 0x91a8be
  body(s, ivory, 53.02, ivory, [{ left: 1.26, right: 3.37, depth: 3.25, floor: 49.54, leaves: 2, paint: wood }])
  const faces = bay(
    w,
    [
      [0.42, 0],
      [0.42, 0.82],
      [3.44, 0.82],
      [3.44, 0],
    ],
    53.02,
    top,
    blue,
    parts,
  )
  if (!near) return
  const front = faces[1]
  for (const y of [53.02, 56.43]) {
    light(front, front.len / 2, y + 0.62, 1.92, 2.16, 1, ivory)
    light(w, 4.89, y + 0.49, 2.61, 1.95, 3, ivory)
    w.ledge(blue, 4.88, y + 0.54, 2.94, 1.05, 0.15, 0.78)
    w.ledge(blue, 6.29, y + 0.54, 0.15, 1.05, 0.79, 0.39)
    w.ledge(blue, 4.88, y + 0.04, 2.94, 0.13, 0.91, 0.41)
    w.ledge(iron, 4.88, y + 1.09, 2.97, 0.045, 0.074, 0.8)
  }
  for (const x of [0.08, 2.95]) front.ledge(ivory, x, (top + 53.02) / 2, 0.15, top - 53.02, 0.11, 0.03)
  belt(front, 53.07, ivory)
  light(w, 5.21, 50.31, 2.34, 1.79, 3, ivory, 0)
  light(w, 4.63, 48.58, 1.45, 0.84, 1, cream, 0)
  bars(w, 4.63, 48.58, 1.45, 0.84)
  w.face('flat', 0x878582, 6.11, 47.25, 0.75, 1.97, 0.038)
}

function threeDoors(s: Front) {
  const { w, near } = s
  const paint = 0xe6bc8b
  body(s, paint, 52.52, paint, [
    { left: 0.43, right: 3.39, depth: 3.13, floor: 48.7, leaves: 3, paint: wood, trim: 0xac916d },
  ])
  twin(s, 52.52, paint, cream, [53.15, 56.52], 0.37, 0.49)
  if (!near) return
  light(w, 5.63, 49.68, 2.17, 1.85, 3, cream, 0.78)
  for (const x of [4.26, 5.37]) {
    light(w, x, 47.55, 0.88, 1.05, 1, cream, 0)
    bars(w, x, 47.55, 0.88, 1.05)
  }
  w.face('flat', wood, 6.21, 46.65, 0.83, 1.93, 0.046)
  for (const x of [0.28, 3.55]) w.ledge(0xbe996c, x, 48.09, 0.22, 1.59, 0.26, 0.08)
}

// The lower building has an open pair of red gates below a shallow
// curved canopy. Its taller front sections stand above the broad flat roof.
function canopy(s: Front) {
  const { w, near, top, parts } = s
  const wall = 0xd9c8b4,
    red = 0x923e46,
    trim = 0xb2919c
  const [inner] = body(s, wall, 50.58, wall, [
    { left: 3.35, right: 5.89, depth: 1.27, leaves: 2, paint: 0x6c2532, trim: red },
  ])
  for (const [x, l, r, high] of [
    [0, 2.61, 14.65, 55.03],
    [2.68, 4.21, 3.29, 54.65],
    [3.2, 5.71, 13.73, 54.6],
  ]) {
    const d = x > 3 ? 10.76 : 0
    shell(w.b, parts, [point(w, x, -d), point(w, x + l, -d), point(w, x + l, -r), point(w, x, -r)], top, high, wall)
  }
  if (!near) return
  for (const [l, r, h] of [
    [0, 2.61, 55.03],
    [2.68, 6.89, 54.65],
    [6.89, w.len, 53.85],
  ]) {
    const f = panel(w, l, r, 0.03)
    if (l > 6) f.face('flat', wall, 0, top, f.len, h - top, 0.025)
    belt(f, h, wall, 0.2, 0.31)
    belt(f, h - 0.32, 0xb9a99a, 0.13, 0.23)
  }
  for (const x of [1.96, 7.28]) {
    w.face('flat', 0x555451, x - 1.64, 45.77, 3.21, 1.63, 0.042)
    light(w, x, 47.49, 1.44, 3.81, 2, red, 0.55)
    w.ledge(0xc7b5a2, x, 47.47, 1.65, 0.19, 0.39, 0.13)
  }
  light(inner, inner.len / 2, 49.29, 2.35, 1.06, 4, red, 0.56)
  light(w, 4.62, 50.67, 2.52, 1.01, 4, red, 0)
  for (const [x, width, y] of [
    [1.95, 1.66, 52.02],
    [4.62, 2.38, 52.66],
    [7.28, 1.64, 52.02],
  ]) {
    w.face('flat', 0x88786a, x - width / 2, y - 0.32, width, 0.65, 0.065)
    for (let i = 0; i < 6; i++) crest(panel(w, 0, w.len, 0.11), x + ((i - 2.5) * width) / 6, y, width / 16, cream)
  }
  for (const [u, v] of [
    [0.35, 2.68],
    [6.56, 8.89],
  ]) {
    w.ledge(trim, (u + v) / 2, 49.94, v - u, 0.24, 1.01, 0.48)
    for (let j = 0; j < 3; j++) {
      const x = u + 0.28 + j * 0.86
      w.b.rod(trim, w.pt(x, 49.39), w.pt(x, 49.98, 0.8), 0.16, 'matte', 'box')
    }
  }
  for (let i = 0; i < 16; i++) {
    const pt = (j: number, h: number, out: number) =>
      w.pt(2.68 + (3.88 * j) / 16, h + 0.4 * Math.sin((j * Math.PI) / 16), out)
    w.b.quad('flat', trim, pt(i, 49.81, 1), pt(i + 1, 49.81, 1), pt(i + 1, 50.12, 1), pt(i, 50.12, 1))
    w.b.quad('flat', trim, pt(i, 50.12, 1), pt(i + 1, 50.12, 1), pt(i + 1, 50.12, 0), pt(i, 50.12, 0))
    w.b.rod(red, pt(i, 49.08, 0.21), pt(i + 1, 49.08, 0.21), 0.085)
  }
  for (const [l, r] of [
    [2.71, 3.46],
    [5.78, 6.53],
  ]) {
    const gate = panel(w, l, r, 0.11)
    bars(gate, gate.len / 2, 46.69, gate.len, 2.4, red)
    gate.face('flat', red, 0, 46.71, gate.len, 0.78, 0.183)
  }
}

function white(s: Front) {
  const { w, near, top } = s
  const paint = 0xd1cdc5
  body(s, paint, 50.66, paint, [{ left: 3.75, right: 5.49, depth: 3.26, floor: 47.38, paint: iron, trim: ivory }])
  const groups = twin(s, 50.67, paint, ivory, [51.3, 54.21], 0.35, 0.51)
  if (!near) return
  for (const faces of groups)
    for (const f of faces) {
      cornice(f, top, ivory)
      belt(f, 53.56, ivory)
      belt(f, 50.93, ivory)
    }
  for (const x of [1.97, 7.33]) {
    double(w, x, 48.01, 2.34, ivory, 1.98)
    light(w, x, 46.39, 1.97, 0.95, 2, ivory, 0)
    const f = panel(w, x - 1.81, x + 1.81, 0)
    belt(f, 47.44, ivory)
  }
  light(w, 4.63, 51.39, 1.28, 1.76, 1, ivory)
  light(w, 4.63, 54.29, 1.28, 1.84, 1, ivory)
  for (const y of [50.93, 53.98, 57.03]) escapeFlight(w, 4.64, 3.11, y, y > 57 ? 0 : 3.05, y < 53 ? 1 : -1, 0x867f75)
  w.face('flat', 0xc5baa8, 8.56, 45.41, 0.6, 1.79, 0.033)
}

function powell(s: Front) {
  const { ring, w, near, top, parts, base } = s
  const paint = 0xe2b762,
    dark = 0x713f39,
    trim = 0x6b3b33
  const edge: Point = [-11.33, -411.38],
    end: Point = [-11.33, -422.77]
  const p = new Wall(w.b, ...edge, ...end)
  const corner = new Wall(w.b, ...ring[1], ...edge)
  const footprint = [ring[0], ring[1], edge, end, ...ring.slice(4)]
  shell(w.b, parts, footprint, base, 47.96, dark)
  shell(w.b, parts, footprint, 47.96, top, paint)
  shell(
    w.b,
    parts,
    [
      [-25.37, -418.55],
      [-25.37, -416.28],
      [-23.07, -416.28],
      [-23.07, -418.55],
    ],
    top,
    59.93,
    paint,
  )
  // The side gate closes the gap to the white building without merging
  // the upper walls. Above it the two buildings remain separate.
  const gate: Point[] = [
    [-28.61, -410.24],
    [-28.61, -409.98],
    [-27.03, -409.98],
    [-27.03, -410.24],
  ]
  shell(w.b, parts, gate, base, 48.14, paint)
  const room = bay(
    corner,
    [
      [-0.98, 0],
      [-0.58, 1.06],
      [0.33, 1.68],
      [1.61, 1.68],
      [2.51, 1.04],
      [3, 0],
    ],
    47.96,
    top,
    ivory,
    parts,
  )
  const levels = [48.58, 51.66, 54.67]
  const bays = [room]
  for (const [f, x] of [
    [w, 1.86],
    [w, 8.28],
    [p, 4.78],
    [p, 9.67],
  ] as const)
    bays.push(bow({ ...s, w: f }, x, 3.23, 47.96, ivory, cream, levels, 0.89, 0.43))
  if (!near) return
  const sideGate = new Wall(w.b, ...gate[1], ...gate[2])
  sideGate.face('flat', cream, 0.19, 45.04, 1.16, 2.31, 0.04)
  triangle(sideGate, 0.77, 47.39, 0.52, trim)
  for (const row of bays)
    for (const f of row) {
      if (row === room) for (const y of levels) light(f, f.len / 2, y, f.len - 0.18, 1.94, 1, cream)
      for (const y of [47.99, 51.13, 54.11, top]) belt(f, y, y > 50 ? trim : ivory, 0.16, 0.29)
      if (f === row[Math.floor(row.length / 2)]) crest(f, f.len / 2, 54.21, 0.23, cream)
    }
  for (const f of [w, p]) {
    belt(f, 47.93, paint, 0.13, 0.26)
    belt(f, top, trim, 0.24, 0.38)
  }
  for (const x of [4.79, 11.52]) for (const y of levels) light(w, x, y, 1.04, 1.88, 1, cream)
  for (const [f, x] of [
    [w, 5.02],
    [w, 11.42],
    [p, 2.12],
    [p, 7.26],
  ] as const)
    for (const y of [51.16, 54.18]) escapeFlight(f, x, 3.39, y, y < 52 ? 3.02 : 0, x < 6 ? 1 : -1, 0xb99451)
  for (const x of [1.29, 2.66, 5.35]) {
    light(w, x, 45.84, 1.08, 1.59, 1, 0x72564d)
    bars(w, x, 45.84, 1.09, 1.57, 0x675d57)
  }
  arch(w, 8.25, 44.36, 0.86, 2.56, 0.52, 0.064, dark, 0x564e48)
  bars(w, 8.24, 44.58, 1.68, 2.31)
  w.face('flat', 0x4a3730, 10.54, 46.25, 0.96, 0.66, 0.05)
  corner.face('flat', 0x554645, 0.08, 43.67, corner.len - 0.16, 3.16, 0.052)
  bars(corner, corner.len / 2, 44.05, corner.len - 0.23, 2.75, iron)
  for (const [x, width] of [
    [2.03, 3.23],
    [5.49, 3.27],
    [9.03, 3.39],
  ]) {
    light(p, x, 44.14, width, 2.27, 3, iron, 0)
    bars(p, x, 44.06, width, 2.47, 0x817a72)
  }
}
