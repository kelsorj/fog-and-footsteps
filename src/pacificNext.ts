// Pacific, north side. The city footprint can include the upper window
// bays. Fit the ground walls independently, with the main roof planes
// and rear height changes from 2023 USGS laser returns.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bay, bow, ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, cladding, door, escapeFlight, light, overhead } from './clayEast'
import { stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Front = { w: Wall; ring: Point[]; parts: Part[]; near: boolean; base: number; top: number; access?: Access }
type Site = [
  size: number,
  x: number,
  start: number,
  end: number,
  left: number,
  right: number,
  z: number,
  roof: number,
  draw: (s: Front) => void,
]
const sites: Record<string, Site> = {
  '0045808': [4, -236.99, 2, 3, -242.33, -236.69, -508.98, 71.9, himmelmann],
  '0015718': [8, -236.69, 0, 1, -236.69, -224.17, -508.91, 72.73, salmonWest],
  '0044922': [7, -212.83, 2, 6, -218.78, -212.98, -508.94, 74.92, salmonEast],
  '0076156': [4, -212.98, 0, 1, -212.98, -207.22, -508.95, 70.34, red],
  '0155523': [10, -200.96, 4, 9, -207.07, -200.96, -508.95, 71.05, ochre],
  '0021155': [8, -188.77, 6, 7, -200.96, -188.78, -508.94, 71.47, glass],
  '0081818': [4, -188.78, 0, 1, -188.78, -177.45, -508.96, 63.12, green],
  '0112558': [9, -169.68, 4, 8, -177.42, -169.69, -508.98, 66.31, pink],
  '0020841': [20, -169.69, 0, 15, -169.69, -158.64, -508.98, 65.42, mason],
}

export function pacificNextSite(id: string) {
  return Object.hasOwn(sites, id)
}
export function pacificNext(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  if (!pacificNextSite(item.id)) return
  const [n, x, start, end, l, r, z, top, draw] = sites[item.id],
    p = item.p
  if (p.length !== n || p[0][0] !== x) return
  const right = draw === mason ? r - 1.24 : r
  const ring: Point[] = [
    [l, z],
    [right, z],
  ]
  if (draw === mason) ring.push([-158.64, -510.22], [-158.64, -527.6])
  ring.push(...p.slice(end + 1), ...p.slice(0, start))
  const parts: Part[] = []
  draw({ w: new Wall(b, l, z, right, z), ring, near, parts, top, base: item.base - 2, access })
  return recordProfile(item, parts)
}

const iron = 0x393839,
  wood = 0x63483d,
  silver = 0xb5b2ad,
  cloud = 0xe7e6e3
function band(w: Wall, y: number, color: number, h = 0.16, d = 0.26) {
  w.ledge(color, w.len / 2, y, w.len + 0.014, h, d, d * 0.41)
}
function floor(w: Wall, x: number) {
  return w.b.at(...point(w, x, 0.13))
}
type Recess = [l: number, r: number, depth: number]
function body(
  s: Front,
  paint: number,
  split: number,
  under: number,
  openings: Recess[] = [],
  rear?: [z: number, y: number],
) {
  const { w, base, top, parts, ring } = s
  const lower = [ring[0]]
  for (const [l, r, d] of openings) {
    lower.push(point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0))
    w.ledge(0x61584e, (l + r) / 2, split, r - l, 0.046, d, -d / 2)
  }
  shell(w.b, parts, [...lower, ...ring.slice(1)], base, split, under)
  if (rear) {
    const [z, y] = rear
    shell(w.b, parts, ring, split, y, paint)
    shell(w.b, parts, [ring[0], ring[1], [ring[1][0], z], [ring[0][0], z]], y, top, paint)
  } else shell(w.b, parts, ring, split, top, paint)
  band(w, top, paint, 0.21, 0.45)
  return openings.map(([l, r, d]) => panel(w, l, r, -d))
}
function entry(s: Front, back: Wall, y: number, run: number, trim: number) {
  const x = back.len / 2
  stoop(back, x, back.len, y, run, s.near, s.access, 0x9a8d7e)
  if (!s.near) return
  back.face('flat', iron, 0, y, back.len, 2.41, 0.014)
  door(back, x, y, Math.min(1.32, back.len - 0.23), wood, trim)
  for (const u of [0.09, back.len - 0.09])
    back.b.rod(iron, back.pt(u, y + 0.91, 1.08), back.pt(u, floor(back, x) + 1.04, 1.1 + run), 0.047)
}
function archTrim(w: Wall, x: number, y: number, width: number, rise: number, trim: number, crown?: number) {
  const edge = (j: number) =>
    w.pt(x + width * 0.5 * Math.cos((j * Math.PI) / 20), y + rise * Math.sin((j * Math.PI) / 20), 0.108)
  for (let i = 0; i < 20; i++) {
    const a = edge(i),
      c = edge(i + 1)
    w.b.rod(trim, a, c, 0.126)
    if (crown) w.b.quad('flat', trim, c, a, [a[0], crown, a[2]], [c[0], crown, c[2]])
  }
}
function stack(
  s: Front,
  center: number,
  width: number,
  bottom: number,
  paint: number,
  trim: number,
  rows: number[],
  depth = 0.85,
  rounded = false,
) {
  const { w, top, parts, near } = s
  const faces = rounded
    ? bow(w, parts, center, width, bottom, top, paint, 5)
    : bay(
        w,
        [
          [center - width * 0.5, 0],
          [center - width * 0.247, depth],
          [center + width * 0.247, depth],
          [center + width * 0.5, 0],
        ],
        bottom,
        top,
        paint,
        parts,
      )
  if (near)
    for (const f of faces) {
      band(f, bottom + 0.1, paint, 0.2)
      band(f, top, paint, 0.24, 0.38)
      for (const y of rows)
        light(f, f.len / 2, y, f.len - 0.175, Math.min(2.01, top - y - 0.33), f.len > 1.55 ? 2 : 1, trim)
    }
  return faces
}
function gate(w: Wall, x: number, width: number, trim: number, height = 2.26) {
  const y = floor(w, x)
  w.face('flat', iron, x - width / 2, y - 0.25, width, height + 0.25, 0.034)
  bars(w, x, y - 0.14, width - 0.08, height + 0.14, trim)
}
function cornice(w: Wall, y: number) {
  band(w, y, ivory, 0.15, 0.48)
  for (let u = 0.095; u < w.len; u += 0.32) w.ledge(ivory, u, y - 0.15, 0.13, 0.22, 0.24, 0.12)
}

function himmelmann(s: Front) {
  const { w, near, top } = s,
    paint = 0xc7b599,
    trim = 0x84745f
  const [garage, back] = body(
    s,
    paint,
    67.56,
    paint,
    [
      [2.19, 4.37, 0.55],
      [4.45, 5.59, 4.71],
    ],
    [-524, 70.61],
  )
  entry(s, back, 65.16, 3.61, trim)
  for (const u of [1.46, 4.18]) {
    const faces = stack(s, u, 2.63, 68.17, paint, trim, [68.98], 0.84)
    if (near) for (const f of faces) band(f, 68.61, trim, 0.112)
  }
  if (!near) return
  cornice(w, top)
  w.face('flat', 0xb5a591, 0, 62.56, 2.19, 2.68, 0.022)
  cladding(w, 65.24, 68.18, trim)
  light(w, 1.57, 65.65, 2.47, 1.94, 3, trim, 0)
  for (const u of [0.56, 1.61]) {
    light(w, u, 63.62, 0.91, 1.21, 1, trim)
    bars(w, u, 63.62, 0.87, 1.21, iron)
  }
  overhead(garage, 1.09, 2.01, 0x9b896e, trim, 1)
  const alley = new Wall(w.b, ...s.ring[3], ...s.ring[0])
  cladding(panel(alley, alley.len - 8.31, alley.len, 0), 63.37, 71.67, 0x988972)
  light(alley, alley.len - 3.03, 63.57, 0.84, 0.92, 1, trim)
  for (const y of [65.25, 68.53]) light(alley, alley.len - 3.03, y, 0.91, 1.74, 1, trim)
}

function salmonWest(s: Front) {
  const { w, near, ring, top } = s,
    paint = 0xe5e1d9
  const [back] = body(s, paint, 65.52, 0xbba995, [[5.61, 8.18, 2.72]])
  entry(s, back, 62.96, 1.62, cloud)
  if (!near) return
  cornice(w, top)
  for (const [l, r] of [
    [0.27, 5.32],
    [8.52, 12.18],
  ]) {
    const dx = (r - l) / 5
    for (let i = 0; i < 5; i++) {
      const u = l + dx * (i + 0.5)
      w.face('flat', silver, u - dx * 0.5, 61.14, dx - 0.01, 4.21, 0.02)
      light(w, u, 63.81, dx, 1.47, 1, cloud, 0)
      w.ledge(cloud, u - dx * 0.5, 63.21, 0.064, 4.46, 0.074, 0.086)
    }
    door(w, l + dx * 2.5, floor(w, l + dx * 2.5), dx - 0.09, cloud, cloud)
  }
  for (const y of [66.31, 69.71]) {
    for (const u of [1.02, 4.92, 7.41, 10.97]) light(w, u, y, 1.04, 1.8, 1, silver)
    light(w, 3.04, y, 1.71, 2.22, 2, silver)
    escapeFlight(w, 3.03, 2.27, y - 0.24, y < 67 ? 3.4 : 0, 1, 0x807e7b)
  }
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const y of [66.31, 69.71]) for (const u of [2.84, 7.5, 11.97, 17.63]) light(side, u, y, 1.12, 1.85, 1, silver)
}

function salmonEast(s: Front) {
  const { w, near, ring, top } = s,
    paint = 0xe2dfd5,
    dark = 0x484741
  const [back] = body(s, paint, 64.16, dark, [[4.07, 5.56, 2.88]])
  entry(s, back, 61.75, 1.78, dark)
  const rows = [64.84, 68.27, 71.7]
  for (const u of [1.4, 4.47]) stack(s, u, 2.56, 64.12, paint, cloud, rows, 0.95, true)
  if (!near) return
  cornice(w, top)
  for (const [j, y] of rows.entries()) {
    light(w, 2.94, y, 0.98, 2.27, 1, cloud)
    escapeFlight(panel(w, 0, w.len, 0.65), 2.94, 1.66, y - 0.45, j < 2 ? 3.43 : 0, j === 1 ? -1 : 1, silver)
  }
  door(w, 0.76, floor(w, 0.76), 1.09, dark, silver)
  light(w, 2.69, 61.34, 2.41, 2.32, 1, silver, 0.82)
  w.face('flat', 0x45625a, 1.57, 61.47, 2.24, 1.73, 0.092)
  archTrim(w, 4.815, 63.33, 1.53, 0.72, ivory, 64.16)
  for (const u of [4.04, 5.59]) w.ledge(cloud, u, 62.34, 0.093, 2, 0.11, 0.11)
  const side = new Wall(w.b, ...ring[3], ...ring[0])
  for (const y of rows) {
    for (const u of [2.65, 7.48, 12.68, 18.22]) light(side, side.len - u, y, 1.15, 1.88, 1, silver)
    band(side, y - 0.44, silver, 0.105, 0.13)
  }
  for (const u of [2.84, 5.91]) light(side, side.len - u, 61.75, 1.96, 1.17, 3, dark)
  for (let j = 0; j < 18; j++) {
    const l = side.len - 1.83 - j * 0.23
    w.b.quad(
      'flat',
      j % 2 ? cloud : dark,
      side.pt(l - 0.23, 63.08, 0.85),
      side.pt(l, 63.08, 0.85),
      side.pt(l, 63.86, 0),
      side.pt(l - 0.23, 63.86, 0),
    )
  }
}

function red(s: Front) {
  const { w, near } = s,
    paint = 0xeadcc2,
    trim = 0x93412f
  body(s, paint, 62.59, paint, [], [-522.38, 66.67])
  for (const x of [1.39, 4.26]) stack(s, x, 2.61, 62.86, paint, trim, [63.68, 66.98], 0.69)
  if (!near) return
  for (const x of [0.61, 1.68, 5.1]) {
    gate(w, x, 0.91, silver)
    for (let j = 0; j < 6; j++) w.ledge(silver, x, floor(w, x) + j * 0.27 + 0.27, 0.89, 0.024, 0.052, 0.19)
    if (x < 2) w.face('flat', 0xc5bfb8, x - 0.355, floor(w, x) + 0.74, 0.71, 0.64, 0.2)
  }
  light(w, 0.61, 62.07, 0.84, 0.49, 1, trim)
  light(w, 5.1, 61.79, 0.92, 0.57, 1, trim)
  w.face('flat', 0xb24b31, 2.23, 59.34, 2.14, 2.97, 0.021)
  light(w, 3.3, 60.74, 1.97, 1.47, 2, trim)
  bars(w, 3.3, 60.74, 1.85, 1.46, silver)
  band(w, s.top, trim, 0.085, 0.31)
}

function ochre(s: Front) {
  const { w, near } = s,
    paint = 0xd5b481,
    trim = 0x564333
  body(s, paint, 63.15, paint)
  for (const x of [1.46, 4.56]) stack(s, x, 2.84, 63.19, paint, trim, [64.01, 67.47])
  if (!near) return
  gate(w, 1.24, 1.69, silver, 3.62)
  for (const u of [0.28, 2.2]) w.ledge(0xacbcaa, u, 59.7, 0.235, 1.59, 0.24, 0.091)
  light(w, 4.76, 60.49, 2.32, 2.13, 2, trim, 0.77)
  light(w, 3.92, 58.86, 1.32, 1.18, 1, iron)
  gate(w, 5.29, 1.29, silver, 1.59)
  band(w, s.top, trim)
}

function boxRoof(s: Front, x: number, x2: number, z: number, z2: number, y: number, top: number) {
  shell(
    s.w.b,
    s.parts,
    [
      [x, z],
      [x2, z],
      [x2, z2],
      [x, z2],
    ],
    y,
    top,
    0xa79b90,
  )
}
function glazing(w: Wall, x: number, y: number, width: number, h: number, panes: number) {
  w.face('flat', 0x242f34, x - width / 2, y, width, h, 0.027)
  for (let i = 0; i < panes; i++) {
    w.face(
      'flat',
      0x436979,
      x - width / 2 + (i * width) / panes + 0.047,
      y + 0.045,
      width / panes - 0.092,
      h - 0.09,
      0.039,
    )
    w.face(
      'flat',
      0x648999,
      x - width / 2 + (i * width) / panes + 0.047,
      y + h * 0.66,
      width / panes - 0.092,
      h * 0.34 - 0.045,
      0.046,
    )
  }
}
// The rear terrace in the original footprint was used as the height of
// the entire site. Two glass stacks flank a taller central stair core.
function glass(s: Front) {
  const { w, near, parts, top } = s,
    paint = 0xa69181,
    dark = 0x443c35
  const [garage, back] = body(
    s,
    paint,
    61.03,
    dark,
    [
      [0.51, 4.78, 0.74],
      [8.12, 11.7, 1.35],
    ],
    [-522.15, 62.06],
  )
  boxRoof(s, -196.23, -192.89, -509.35, -522.08, top, 72.79)
  boxRoof(s, -196.23, -192.89, -511.69, -522.08, 72.79, 74.28)
  boxRoof(s, -195.94, -193.07, -515.77, -518.03, 74.28, 76)
  for (const u of [2.68, 9.86]) {
    const faces = bay(
      w,
      [
        [u - 1.85, 0],
        [u - 1.79, 0.94],
        [u + 1.79, 0.94],
        [u + 1.85, 0],
      ],
      61.1,
      top,
      0x746354,
      parts,
    )
    if (near)
      for (const f of faces)
        for (const y of [61.68, 64.93, 68.33]) {
          glazing(f, f.len / 2, y, f.len - 0.09, 2.89, f.len > 2 ? 2 : 1)
          f.ledge(0x272f32, f.len / 2, y + 0.93, f.len, 0.067, 0.046, 0.065)
        }
  }
  if (!near) return
  for (const y of [65.34, 68.61]) glazing(w, 6.26, y, 2.48, 1.24, 3)
  glazing(panel(w, 4.73, 8.07, -0.41), 1.67, 71.63, 2.99, 0.93, 3)
  glazing(w, 6.26, 60.12, 2.44, 0.87, 3)
  garage.face('flat', dark, 0.09, 57.62, 4.09, 3.28, 0.034)
  for (const u of [1.14, 3.13]) {
    glazing(garage, u, 60.1, 1.74, 0.29, 1)
    garage.ledge(iron, u, 58.62, 0.48, 0.115, 0.09, 0.08)
  }
  back.face('flat', 0x302e2c, 0, 56.78, back.len, 4.19, 0.027)
  door(back, 1.05, 57.2, 1.37, 0x424947, iron)
  glazing(back, 1.05, 57.58, 1.16, 1.8, 2)
  w.ledge(0x95603b, 10.64, 57.32, 0.84, 0.52, 0.73, -0.33)
  w.b.solid('crown', 0x496039, ...w.pt(10.64, 58.05, -0.33), 0.89, 0.96, 0.79)
}

function green(s: Front) {
  const { w, near } = s,
    paint = 0xc7c09f,
    tile = 0x91523e
  const [east] = body(s, paint, 58.98, paint, [[10.05, 11.22, 1.71]])
  entry(s, east, 55.91, 0.61, ivory)
  if (!near) return
  for (const x of [1.85, 5.48, 9.27]) light(w, x, 60.28, 2.35, 1.45, 3, cloud, 0)
  w.face('brick', 0xdeb4af, 0.06, 56.18, 3.12, 3.27, 0.019)
  w.face('brick', 0xdeb4af, 7.13, 55.44, 2.91, 1.3, 0.021)
  for (const [a, c] of [
    [0.06, 3.18],
    [7.13, 10.04],
  ]) {
    const f = panel(w, a, c, 0)
    for (let j = 0; j <= 10; j++)
      f.ledge(tile, (j * f.len) / 10, a > 6 ? 56.15 : 57.93, 0.021, a > 6 ? 1.17 : 3.04, 0.029, 0.048)
  }
  gate(w, 1.38, 1.75, iron)
  overhead(w, 5.19, 3.63, ivory, cloud, 3, true)
  light(w, 8.56, 56.77, 2.78, 1.92, 3, ivory, 0)
}

const salmon = 0xe7ba9d,
  brick = 0xa46748
function baseWall(w: Wall, left: number, right: number, top: number) {
  if (right <= left) return
  const f = panel(w, left, right, 0)
  f.face('brick', 0xf7c8a7, 0, top - 7, f.len, 7, 0.013, [0, 0, f.len / 3.5, 2])
  for (let y = top - 0.45; y > top - 6; y -= 0.5) f.ledge(brick, f.len / 2, y, f.len, 0.042, 0.028, 0.027)
}
function fan(w: Wall, x: number, y: number) {
  light(w, x, y, 2.21, 1.43, 3, ivory, 0)
  archTrim(w, x, y + 1.47, 2.16, 0.29, ivory)
}
function pink(s: Front) {
  const { w, near } = s
  const [back] = body(s, salmon, 58.9, brick, [[0.35, 2.79, 2.09]])
  entry(s, back, 55.94, 0.99, ivory)
  for (const x of [1.73, 5.97]) stack(s, x, 3.23, 58.94, salmon, ivory, [59.95, 63.2], 0.91)
  if (!near) return
  baseWall(w, 0, 0.35, 58.9)
  baseWall(w, 2.79, w.len, 58.9)
  archTrim(w, 1.57, 57.73, 2.46, 0.61, ivory, 58.91)
  fan(w, 5.48, 56.15)
  light(w, 6.19, 55.03, 1.19, 0.43, 1, wood)
  cornice(w, s.top)
}

// The two pink buildings share a parcel. The corner shop was boarded in
// 2022, but the August 2025 Mason view shows the red tile and glass again.
function mason(s: Front) {
  const { w, near, ring, parts, base, top } = s
  const side = new Wall(w.b, ...ring[2], ...ring[3]),
    cut = new Wall(w.b, ...ring[1], ...ring[2])
  const insert = [point(side, 8.02, 0), point(side, 8.02, -4.45), point(side, 10.42, -4.45), point(side, 10.42, 0)]
  shell(w.b, parts, [...ring.slice(0, 3), ...insert, ...ring.slice(3)], base, 58.4, brick)
  shell(w.b, parts, ring, 58.4, top, salmon)
  const back = panel(side, 8.02, 10.42, -4.45)
  entry(s, back, 54.42, 3.35, ivory)
  const rows = [59.25, 62.44]
  stack(s, 4.74, 3.43, 58.4, salmon, ivory, rows, 0.97)
  for (const u of [5.36, 9.79, 15.24]) stack({ ...s, w: side }, u, 3.24, 58.4, salmon, ivory, rows)
  const arc = bay(
    cut,
    [
      [-1.14, -1.14],
      [-1.13, 0.06],
      [-0.57, 0.84],
      [0.26, 1.25],
      [cut.len - 0.26, 1.25],
      [cut.len + 0.57, 0.84],
      [cut.len + 1.13, 0.06],
      [cut.len + 1.14, -1.14],
    ],
    58.42,
    top,
    salmon,
    parts,
  )
  if (!near) return
  for (const f of [side, w, ...arc]) cornice(f, top)
  for (const y of rows) {
    light(w, 1.42, y, 2.14, 1.93, 2)
    for (const f of arc) light(f, f.len / 2, y, f.len - 0.16, 1.98)
    light(side, 2.7, y + 0.5, 1.02, 0.7)
    light(side, 12.46, y, 1.04, 1.83)
  }
  baseWall(w, 0, w.len - 2.92, 58.41)
  baseWall(side, 2.81, 8.02, 58.41)
  baseWall(side, 10.42, side.len, 58.41)
  for (const f of [panel(w, w.len - 2.92, w.len, 0), panel(side, 0, 2.81, 0), cut]) {
    f.face('flat', 0xaf3247, 0, 52.91, f.len, 1.68, 0.026)
    if (f === cut) door(f, f.len / 2, 53.85, 1.35, 0x38393b, iron)
    else glazing(f, f.len / 2, 54.53, f.len - 0.087, 2.03, 1)
    light(f, f.len / 2, 56.71, f.len - 0.067, 0.72, 4, ivory, 0)
  }
  light(w, 2.5, 56.55, 0.81, 0.8, 1, ivory)
  bars(w, 2.5, 56.55, 0.81, 0.8, silver)
  side.ledge(brick, 9.22, 58.38, 2.4, 0.041, 4.45, -2.225)
  archTrim(side, 9.22, 55.82, 2.44, 0.83, ivory, 56.86)
  for (const x of [6.65, 12.57]) light(side, x, 55.48, 0.87, 1.61, 1, ivory)
  light(side, 6.63, 53.62, 0.95, 0.53, 1, wood)
  door(side, 11.98, floor(side, 11.98), 0.9, 0x74706c, iron)
  overhead(side, 15.34, 2.37, ivory, 0xc5b5a2, 2)
  fan(side, 15.31, 55.63)
}
