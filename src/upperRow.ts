// North walk of Washington. Wall distances increase toward Powell
// on Washington, toward Clay on Mason and toward Jackson on Powell.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, bow, garage, ivory, panel, point, railing, ridge, shell, shrub, type Part } from './houseDetails'
import { bars, cladding, door, entryArch, escapeFlight, light, overhead, pair, stairwell } from './clayEast'
import { sign } from './surveyDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const iron = 0x302e31,
  slate = 0x555762,
  cream = 0xe0cfad,
  stone = 0xbbaa90,
  clay = 0x984e39,
  brass = 0xa6875e,
  grey = 0x808286,
  navy = 0x303848
type Front = {
  w: Wall
  ring: Point[]
  parts: Part[]
  near: boolean
  top: number
  access?: Access
  owned: MeshLambertMaterial[]
}
type Site = [vertices: number, firstX: number, start: number, end: number, roof: number, build: (f: Front) => void]
// In the footprint survey several upper rooms extend past the actual
// wall at street level. Only replace those front vertices, keeping courts.
const sites: Record<string, Site> = {
  '0008790': [39, -122.63, 24, 29, 72.59, consorcia],
  '0107228': [10, -117.03, 6, 9, 69.82, redLoggia],
  '0047024': [6, -116.93, 0, 3, 63.98, tiledPorch],
  '0022996': [16, -107.93, 5, 11, 67.59, boardedBays],
  '0060352': [15, -89.67, 8, 14, 67.13, blueArches],
  '0020766': [14, -79.27, 8, 9, 66.75, yellow],
  '0024598': [8, -79.09, 0, 1, 67.1, banded],
  '0036111': [14, -54.01, 8, 13, 65.43, aqua],
  '0092970': [8, -53.99, 0, 1, 64.87, shopEscape],
  '0094939': [8, -46.33, 0, 1, 62.1, brickBase],
  '0055939': [4, -40.19, 0, 1, 60.01, planter],
  '0058961': [16, -25.83, 5, 11, 65.21, olive],
  '0016411': [19, -12.27, 10, 16, 60.94, cornerShop],
  '0017799': [19, -138.4, 0, 7, 68.6, greyCanopy],
  '0043753': [10, -137.89, 0, 5, 67.67, twinEntry],
  '0022560': [30, -138.41, 0, 6, 67.46, salmon],
  '0009277': [30, -128.08, 10, 29, 65.05, jackson],
  '0010601': [10, -18.58, 5, 6, 56.95, palace],
  '0003945': [20, -18.23, 11, 0, 58.46, readingRoom],
  '0060357': [4, -10.92, 0, 1, 55.96, missionArch],
  '0100091': [7, -27.43, 4, 6, 54.61, blueGarage],
}
export function upperRowSite(id: string) {
  return Object.hasOwn(sites, id)
}
export function upperRow(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
  access?: Access,
): Part[] | undefined {
  if (!upperRowSite(lot.id)) return
  const [n, x, start, end, top, build] = sites[lot.id],
    p = lot.p
  if (p.length !== n || p[0][0] !== x) return
  let ring = [p[start], ...p.slice(end), ...p.slice(0, start)]
  switch (lot.id) {
    case '0008790':
      ring = [[-137.61, -311.1], [-125.42, -311.1], ...p.slice(30), ...p.slice(0, 6), [-138.58, -312.07]]
      break
    case '0107228':
      ring[0] = [-123.82, -312.06]
      ring[1] = [-116.94, -312.06]
      break
    case '0047024':
      ring[1] = [-109.52, -311.55]
      break
    case '0022996':
      ring[0] = [-107.53, -311.13]
      break
    case '0060352':
      ring[0] = [-96.13, -311.01]
      break
    case '0036111':
      ring = [[-63.48, -311.75], p[13], ...p.slice(0, 7)]
      break
    case '0058961':
      ring[0] = [-32.77, -311.12]
      break
    case '0016411':
      ring = [p[10], [-12.96, -311.62], [-12.12, -312.46], [-12.07, -332.57], ...p.slice(3, 10)]
      break
    case '0043753':
      ring[0] = [-137.42, -359.94]
      break
    case '0022560':
      ring[1] = [-138.31, -359.94]
      break
    case '0009277':
      ring = [p[10], [-138.47, -368.14], ...p.slice(0, 5)]
      break
    case '0003945':
      ring = [p[11], p[0], ...p.slice(1, 11)]
      break
    case '0100091':
      ring[1] = [-11.73, -388.53]
      break
  }
  const parts: Part[] = []
  build({ w: new Wall(b, ...ring[0], ...ring[1]), ring, top, parts, near, owned, access })
  return recordProfile(lot, parts)
}
// Thin iron gates close three passages between the houses. Keep the
// space between their bars transparent, with a single collision surface.
function alleyGate(f: Front, x: number, z: number, x2: number, z2: number, height: number, crest = false) {
  const { w, near, access } = f
  const face = new Wall(w.b, x, z, x2, z2)
  const y = w.b.at(...point(face, face.len / 2, 0)) - 0.21
  if (access)
    access.colliders.push(
      access.walker.box(...face.pt(face.len / 2, y + height / 2, 0.14), face.len, height, 0.08, face.yaw),
    )
  if (!near) return
  bars(face, face.len / 2, y, face.len, height, grey)
  for (const u of [0, face.len / 2, face.len]) face.ledge(grey, u, y + height / 2, 0.071, height + 0.17, 0.077, 0.15)
  if (crest) arc(face, face.len / 2, y + height + 0.49, face.len, 0.49, grey)
}
function body(f: Front, base: number, paint: number, level?: number, lower = paint) {
  const { w, parts, ring, top } = f
  if (level !== undefined) shell(w.b, parts, ring, base, level, lower)
  shell(w.b, parts, ring, level ?? base, top, paint)
}
function cap(
  { w, parts, top }: Front,
  x: number,
  z: number,
  width: number,
  depth: number,
  high: number,
  paint = stone,
) {
  shell(
    w.b,
    parts,
    [
      [x, z],
      [x + width, z],
      [x + width, z - depth],
      [x, z - depth],
    ],
    top,
    high,
    paint,
  )
}
function room(
  { w, parts, near, top }: Front,
  x: number,
  span: number,
  y: number,
  paint: number,
  trim: number,
  count = 2,
  square = false,
) {
  pair(w, parts, near, x, span, y, top, paint, trim, count, square)
}
function gate(w: Wall, x: number, span: number, y: number, h: number, trim = iron) {
  w.face('flat', 0x27232a, x - span / 2, y, span, h, 0.04)
  bars(w, x, y, span, h, trim)
  w.ledge(trim, x, y + h / 2, 0.071, h, 0.1, 0.172)
}
function head(w: Wall, y: number, paint: number) {
  w.ledge(paint, w.len / 2, y - 0.14, w.len + 0.14, 0.28, 0.46, 0.18)
  const count = Math.floor(w.len / 0.55)
  for (let i = 0; i < count; i++) w.ledge(paint, ((i + 0.5) * w.len) / count, y - 0.39, 0.16, 0.22, 0.36, 0.15)
}
function rise(
  { w, parts, ring, near, top, access }: Front,
  x: number,
  span: number,
  depth: number,
  base: number,
  floor: number,
  ceiling: number,
  paint: number,
  lower = paint,
) {
  stairwell(w.b, parts, ring, x, span, depth, base, ceiling, floor, lower, near, access)
  shell(w.b, parts, ring, ceiling, top, paint)
}
function recess(
  { w, parts, ring, top }: Front,
  l: number,
  r: number,
  depth: number,
  base: number,
  ceiling: number,
  paint: number,
  lower = paint,
) {
  const cut = [ring[0], point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0), ...ring.slice(1)]
  shell(w.b, parts, cut, base, ceiling, lower)
  shell(w.b, parts, ring, ceiling, top, paint)
  w.ledge(lower, (l + r) / 2, ceiling + 0.065, r - l, 0.13, depth, -depth / 2)
  return panel(w, l, r, -depth)
}
function arc(w: Wall, x: number, y: number, span: number, lift: number, trim: number, paint?: number) {
  const p = (i: number) =>
    w.pt(x - span * 0.5 * Math.cos((i * Math.PI) / 16), y - lift + lift * Math.sin((i * Math.PI) / 16), 0.11)
  for (let i = 0; i < 16; i++) {
    const a = p(i),
      b = p(i + 1)
    if (paint !== undefined) w.b.quad('flat', paint, a, b, [b[0], y + 0.05, b[2]], [a[0], y + 0.05, a[2]])
    w.b.rod(trim, a, b, 0.13, 'matte', 'box')
  }
}
// Cap a curved parapet or canopy with a solid segment.
function crest(w: Wall, x: number, y: number, span: number, lift: number, paint: number, trim: number) {
  const pt = (i: number) =>
    w.pt(x - 0.5 * span * Math.cos((i * Math.PI) / 16), y + lift * Math.sin((i * Math.PI) / 16), 0.11)
  for (let i = 0; i < 16; i++) {
    const a = pt(i),
      b = pt(i + 1)
    w.b.triangle('flat', paint, w.pt(x, y, 0.11), b, a)
    w.b.rod(trim, a, b, 0.13, 'matte', 'box')
  }
}
function tiled(w: Wall, x: number, y: number, span: number, depth: number, slope = 0.36) {
  const a = x - span / 2,
    b = x + span / 2
  w.b.quad('flat', clay, w.pt(a, y - slope, depth), w.pt(b, y - slope, depth), w.pt(b, y, 0), w.pt(a, y, 0))
  w.ledge(clay, x, y - slope, span, 0.15, 0.18, depth)
  for (let i = a; i <= b; i += 0.18) w.b.rod(0xb3634b, w.pt(i, y + 0.02, 0), w.pt(i, y - slope + 0.02, depth), 0.087)
}
function shop(w: Wall, x: number, span: number, y: number, trim: number, panes = 2) {
  light(w, x, y + 0.28, span, 2.2, panes, trim, 0)
  light(w, x, y + 2.52, span, 0.5, Math.ceil(span / 0.39), trim, 0)
}

function consorcia(f: Front) {
  const { w, parts, near, top, ring, owned } = f
  const paint = 0xd4bfa5,
    trim = 0xdfd9cc,
    blue = 0x4c6270
  body(f, 53.31, paint)
  cap(f, -131.23, -335.65, 3.36, 2.14, 74.1)
  const mason = new Wall(w.b, ...ring.at(-2)!, ...ring.at(-1)!)
  const angle = new Wall(w.b, ...ring.at(-1)!, ...ring[0])
  const side = { ...f, w: mason }
  for (const x of [2.23, 7.36, 11.81, 17.48, 22.01]) room(side, x, 3.45, 61.65, paint, trim, 3)
  for (const face of bow(w, parts, 10.29, 2.86, 61.65, top, paint))
    if (near) for (const y of [62.21, 65.67, 69.14]) light(face, face.len / 2, y, face.len - 0.12, 1.89, 1, trim)
  room({ ...f, w: angle }, angle.len / 2, 2.45, 61.66, paint, trim, 3)
  if (!near) return
  for (const wall of [w, mason]) {
    cladding(wall, 61.71, top, 0xb59d86)
    head(wall, top, trim)
  }
  for (const y of [62.12, 65.61, 69.18]) {
    light(w, 2.08, y, 1.34, 2, 1, trim)
    light(w, 6.08, y + 0.49, 0.89, 1.39, 1, trim)
  }
  for (const x of [9.89, 11.52]) light(w, x, 58.87, x < 10 ? 1.31 : 0.84, 1.72, 1, trim)
  cladding(w, 57.71, 61.73, 0xb59d86)
  shop(w, 1.18, 2.16, 58.34, blue)
  shop(mason, 23.76, 3.78, 58.39, trim)
  for (const [x, width] of [
    [2.77, 3.24],
    [7.18, 3.21],
    [10.64, 2.56],
    [16.31, 3.04],
    [20.41, 2.55],
  ])
    shop(mason, x, width, 58.28, trim)
  entryArch(mason, 13.45, 2.17, 58.43, blue, blue)
  mason.ledge(blue, 13.45, 61.14, 2.42, 0.47, 0.2, 0.094)
  sign(mason, owned, 'The Consorcia', '#f2dfca', 13.45, 61.03, 2.05, 0.3, 0.213)
  door(mason, 0.57, 58.19, 0.91, clay, cream)
  for (const x of [4.99, 18.52, 26.43]) door(mason, x, 58.42, 1.01, blue, cream)
  door(angle, angle.len / 2, 58.48, 1.04, blue, ivory)
  sign(angle, owned, '1200', '#c9a53a', angle.len / 2, 60.83, 0.81, 0.21, 0.19)
  for (const x of [0.53, 1.82]) w.ledge(blue, x, 59.64, 0.065, 2.46, 0.08, 0.087)
  for (const wall of [angle, panel(mason, mason.len - 1.61, mason.len, 0), panel(w, 0, 1.56, 0)])
    wall.ledge(navy, wall.len / 2, 61.02, wall.len + 0.55, 0.81, 1.05, 0.52)
  w.b.post(blue, ...angle.pt(angle.len / 2, 58.04, 1.09), 2.63, 0.19)
}
function redLoggia(f: Front) {
  const { w, parts, near, top } = f
  const paint = 0xcbab84,
    red = 0x823c36
  const back = recess(f, 0.38, 4.09, 1.28, 53.31, 60.56, paint)
  const faces = bay(
    w,
    [
      [0.16, 0],
      [0.88, 1.16],
      [3.44, 1.16],
      [4.31, 0],
    ],
    60.71,
    67.09,
    paint,
    parts,
  )
  cap(f, -122.95, -310.87, 3.41, 4.34, 70.85, paint)
  cap(f, -118.91, -316.13, 1.89, 2.41, 72.24, stone)
  if (!near) return
  for (const y of [61.38, 64.55]) {
    light(faces[1], faces[1].len / 2, y, 2.37, 1.91, 2, ivory, 0.69)
    railing(faces[1], 1.27, y - 0.4, 2.68, 0.22, red)
    light(w, 5.58, y, 1.84, 1.94, 2, ivory, 0.72)
  }
  light(w, 2.18, 67.42, 2.52, 1.89, 2, red)
  light(w, 5.59, 67.81, 1.11, 1.31, 1, ivory)
  for (const x of [0.44, 1.67, 3.54]) w.b.post(cream, ...w.pt(x, 67.04, 0.94), 2.82, 0.22)
  railing(w, 2.05, 67.06, 3.7, 1.03, red)
  w.ledge(red, 2.06, top + 0.64, 4.32, 0.3, 1.71, 0.62)
  overhead(back, 1.87, 3.16, red, 0x71352c, 1)
  door(w, 5.59, 57.39, 1.09, red, paint)
}
function tiledPorch(f: Front) {
  const { w, near, top } = f
  const paint = 0xe0c49f,
    red = 0x8b4740
  const back = recess(f, 4.67, 7.27, 0.81, 53.24, 59.81, paint)
  if (!near) return
  tiled(w, 2.31, top + 0.04, 4.65, 0.86, 0.93)
  w.ledge(paint, 5.88, top + 0.26, 3, 0.59, 0.31, 0.014)
  tiled(w, 5.94, top + 0.52, 3.59, 1.37, 1.19)
  light(w, 1.93, 61.06, 1.92, 1.68, 3, slate, 0.65)
  light(w, 5.88, 60.23, 1.69, 2.89, 2, iron)
  w.ledge(paint, 5.91, 60.01, 3.16, 0.39, 1.21, 0.54)
  for (const x of [4.61, 7.24]) w.ledge(red, x, 61.94, 0.21, 3.51, 0.21, 0.84)
  railing(w, 5.93, 60.21, 2.68, 0.96, 0x537367)
  garage(w, 2.03, 57.27, 2.3, paint, false)
  arc(w, 2.03, 59.66, 2.54, 0.33, ivory)
  door(back, 0.62, 56.97, 0.83, ivory, stone)
  light(back, 1.82, 57.79, 1.29, 1.36, 1, ivory, 0)
}
function boardedBays(f: Front) {
  alleyGate(f, -109.52, -311.72, -107.53, -311.42, 2.31, true)
  alleyGate(f, -99.21, -311.11, -96.13, -311.07, 2.01)
  const { w, ring, near, top } = f
  const paint = 0xc7cdd3
  body(f, 52.58, paint)
  cap(f, -106.34, -320.42, 1.95, 2.58, 69.44)
  for (const x of [2.11, 6.22]) room(f, x, 3.95, 60.57, paint, ivory)
  if (!near) return
  cladding(w, 55.83, top, 0xacb4be)
  head(w, top, ivory)
  gate(w, 2.39, 3.13, 56.36, 3.41, grey)
  arc(w, 2.39, 59.91, 3.24, 0.41, stone, paint)
  light(w, 6.07, 57.89, 2.94, 1.93, 3, ivory, 0.72)
  w.face('flat', stone, 5.18, 55.99, 1.74, 0.95, 0.032)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const x of [1.77, 5.31]) for (const y of [57.97, 61.21, 64.51]) light(side, x, y, 1.69, 1.79, 2, ivory)
}
function blueArches(f: Front) {
  const { w, near, top } = f
  const paint = 0xc8d7e5,
    trim = 0x98a4b3
  rise(f, 5.12, 1.68, 2.47, 52.47, 56.21, 58.49, paint)
  for (const x of [1.61, 4.74]) room(f, x, 2.84, 58.83, paint, ivory)
  if (!near) return
  head(w, top, trim)
  light(w, 1.44, 56.31, 1.68, 1.37, 2, trim)
  gate(w, 1.42, 2.2, 55.51, 2.19, grey)
  arc(w, 1.42, 58.28, 2.29, 0.63, trim)
  gate(w, 3.32, 1.03, 55.34, 2.35, iron)
  arc(w, 5.12, 58.49, 1.68, 0.71, trim, paint)
}
function yellow(f: Front) {
  const { w, near, top } = f
  const paint = 0xe5cb96
  rise(f, 5.42, 2.16, 2.58, 51.63, 55.91, 58.54, paint)
  for (const x of [1.98, 8.63]) room(f, x, 3.66, 57.05, paint, ivory, 3)
  if (!near) return
  head(w, top, slate)
  for (const y of [59.37, 62.74]) {
    light(w, 5.35, y, 1, 1.96, 1, ivory)
    for (const t of [-1, 1]) w.b.rod(cream, w.pt(5.35, y - 0.79, 0.08), w.pt(5.35 + t * 0.49, y - 0.56, 0.08), 0.15)
  }
  w.face('flat', iron, 9.08, 54.42, 0.94, 2.17, 0.041)
}
function banded(f: Front) {
  const { w, near, top, ring } = f
  const paint = 0xbdb097,
    green = 0x7d8b7d
  rise(f, 7.04, 2.82, 3.26, 50.18, 55.49, 58.7, paint)
  for (const x of [2.39, 7.08]) room(f, x, 3.61, 61.21, paint, green, 2, true)
  if (!near) return
  head(w, top, green)
  for (let y = 54.62; y < 61.21; y += 0.52) {
    if (y < 58.7) {
      w.face('flat', 0x998772, 0, y, 5.63, 0.027, 0.014)
      w.face('flat', 0x998772, 8.45, y, w.len - 8.45, 0.027, 0.014)
    } else w.face('flat', 0x998772, 0, y, w.len, 0.027, 0.014)
  }
  for (const x of [2.34, 7.05]) light(w, x, 59.04, 2.35, 1.64, 2, green, 0.79)
  garage(w, 2.34, 54.78, 2.37, slate, false)
  arc(w, 2.34, 57.54, 2.57, 0.56, stone)
  arc(w, 7.04, 58.7, 2.82, 0.48, stone, paint)
  w.ledge(green, 7.04, 58.98, 3.54, 0.16, 1.12, 0.51)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const x of [1.8, 5.51, 9.11, 12.61, 17.11])
    for (const y of [56.39, 59.47, 62.81]) light(side, x, y, 1.45, 1.49, 2, green)
  escapeFlight(side, 8.77, 3.29, 59.27, 3.34, 1, grey)
}

function aqua(f: Front) {
  const { w, near, ring, top } = f
  const paint = 0x97c8da,
    blue = 0x4d737e
  rise(f, 7.61, 2.21, 3.43, 49.67, 54.81, 57.8, paint)
  for (const x of [1.66, 7.77]) room(f, x, 2.96, 57.92, paint, paint)
  if (!near) return
  head(w, top, paint)
  w.face('flat', blue, 0, 52.42, 6.48, 2.25, 0.017)
  w.face('flat', blue, 8.73, 52.42, w.len - 8.73, 2.25, 0.017)
  const back = panel(w, 6.51, 8.71, -3.29)
  for (const x of [0.45, 1.1, 1.74]) light(back, x, 55.31, 0.55, 1.64, 1, blue, 0)
  for (const x of [3.68, 4.89]) {
    light(w, x, 55.37, 1, 1.84, 1, ivory)
    bars(w, x, 55.37, 0.96, 1.74, slate)
  }
  for (const y of [58.94, 62.39]) light(w, 4.12, y, 1.13, 1.89, 1, paint)
  const side = new Wall(w.b, ...ring.at(-1)!, ...ring[0])
  for (const x of [2.3, 6.71, 10.68, 14.06])
    for (const y of [55.47, 58.94, 62.39]) light(side, x, y, 1.73, 1.76, 2, paint)
}
function shopEscape(f: Front) {
  const { w, near, top } = f
  const paint = 0x948d89
  body(f, 48.32, paint, 55.14, ivory)
  cap(f, -47.38, -320.17, 0.78, 2.24, 66.76)
  if (!near) return
  for (const x of [0.12, 0.41, 7.24, 7.52]) w.ledge(paint, x, 60.11, 0.09, 9.71, 0.23, 0.11)
  head(w, top, paint)
  for (const [i, y] of [55.59, 58.61, 61.69].entries()) {
    for (const x of [1.91, 5.75]) light(w, x, y, 2.56, 1.76, 4, iron, 0)
    escapeFlight(w, 3.83, 3.46, y - 0.26, i === 2 ? 0 : 3.05, i % 2 ? 1 : -1, grey)
  }
  for (const x of [2.31, 5.37]) light(w, x, 52.98, 1.99, 1.98, 1, iron, 0)
  for (const x of [0.73, 3.84, 6.91]) door(w, x, 52.62, 0.8, iron, ivory)
  w.b.post(0x9f3936, ...w.pt(5.93, 55.1, 0.41), 0.32, 0.27)
}
function brickBase(f: Front) {
  const { w, parts, near, top } = f
  const paint = 0xe6d4ad,
    brick = 0xb3724f
  const lower = recess(f, 1.73, 4.78, 1.03, 48.86, 55.18, paint, brick)
  cap(f, -46.12, -317.01, 4.68, 7.53, 64.51, paint)
  const faces = bow(w, parts, 3.14, 3.73, 55.42, top - 0.86, paint, 5)
  if (!near) return
  for (const face of faces) {
    if (face.len > 0.49)
      for (const y of [55.98, 58.92]) light(face, face.len / 2, y, face.len - 0.07, 1.96, 1, 0x965a42, 0.78)
    for (const y of [55.57, 58.51, 61.13]) face.ledge(clay, face.len / 2, y, face.len + 0.099, 0.11, 0.24, 0.083)
  }
  for (const x of [0.99, 5.39]) for (const y of [56.49, 59.42]) light(w, x, y, 0.54, 1.09, 1, 0x9c614c, 0)
  tiled(w, 3.13, 61.61, 4.32, 1.12)
  crest(w, 3.11, 62.02, 4.37, 0.43, paint, clay)
  for (let y = 51.39; y < 55.11; y += 0.153)
    for (const [l, r] of [
      [0, 1.71],
      [4.79, w.len],
    ])
      w.face('flat', 0x905e46, l, y, r - l, 0.018, 0.016)
  entryArch(w, 0.96, 1.16, 52.28, brick, slate)
  arc(w, 3.25, 55.18, 3.05, 0.55, brick, brick)
  garage(lower, 1.53, 52.27, 2.82, cream, true)
  light(w, 5.41, 53.29, 0.55, 1.06, 1, brick)
}
function planter(f: Front) {
  const { w, near, top } = f
  const paint = 0xc6c5bf
  rise(f, 5.84, 1.14, 2.94, 48.76, 52.54, 55.11, paint)
  cap(f, -37.67, -319.15, 1.82, 3.23, 62.66, slate)
  if (!near) return
  w.ledge(slate, w.len / 2, top - 0.12, w.len + 0.11, 0.21, 0.61, 0.25)
  for (const x of [1.91, 5.15]) light(w, x, 56.32, 2.29, 1.57, 2, ivory, 0)
  light(w, 2.08, 53.11, 2.18, 1.33, 2, ivory, 0)
  escapeFlight(w, 1.93, 3.1, 56.05, 0, 1, iron)
  for (const x of [2.39, 2.89]) w.ledge(iron, x, 58.21, 0.038, 4.49, 0.057, 1.13)
  for (let i = 0; i < 12; i++) w.ledge(iron, 2.64, 56.24 + i * 0.36, 0.51, 0.04, 0.056, 1.13)
  w.ledge(0x714e40, 2.33, 51.86, 4.54, 0.51, 0.63, 0.32)
  for (const x of [0.71, 1.77, 2.83, 3.84]) shrub(w, x, 0.39, 0.97)
}
function olive(f: Front) {
  const { w, ring, near, top } = f
  const paint = 0x91a083,
    trim = 0x52584c
  rise(f, 1.52, 2.39, 2.18, 48.03, 51.78, 54.48, paint)
  cap(f, -31.57, -324.08, 1.74, 2.7, 66.81)
  for (const x of [1.8, 5.15]) room(f, x, 3, 54.53, paint, trim, 3)
  if (!near) return
  for (const x of [3.91, 5.67]) light(w, x, 52.19, 0.89, 1.75, 1, trim)
  for (const [i, y] of [54.94, 58.29, 61.71].entries())
    escapeFlight(w, 3.5, 2.32, y, i === 2 ? 0 : 3.38, i % 2 ? 1 : -1, grey)
  const back = panel(w, 0.32, 2.72, -1.94)
  for (const x of [0.64, 1.76]) door(back, x, 51.78, 1.01, iron, paint)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  cladding(side, 51.28, top, trim)
  for (const x of [2.84, 6.78, 10.34]) for (const y of [55.29, 58.61, 62.03]) light(side, x, y, 1.03, 1.67, 1, trim)
}
function diamond(w: Wall, x: number, y: number, span: number) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) w.b.rod(stone, w.pt(x + s * span * 0.5, y, 0.12), w.pt(x, y + 0.43 * t, 0.12), 0.035)
}
function cornerShop(f: Front) {
  alleyGate(f, -25.89, -311.41, -23.96, -311.79, 2.53)
  const { w, parts, ring, near, top } = f
  const paint = 0xe6dccc,
    yellow = 0xd4ae57,
    green = 0x2e644f
  body(f, 45.57, paint, 53.94, yellow)
  cap(f, -23.79, -319.04, 2.26, 2.58, 63.18)
  const powell = new Wall(w.b, ...ring[2], ...ring[3])
  const angle = new Wall(w.b, ...ring[1], ...ring[2])
  for (const [wall, u, span] of [
    [w, 1.93, 2.91],
    [angle, 0.6, 3.29],
    [powell, 17.93, 3.07],
  ] as const) {
    const faces = bay(
      wall,
      [
        [u - span * 0.5, 0],
        [u - 0.68, 0.89],
        [u + 0.68, 0.89],
        [u + span * 0.5, 0],
      ],
      53.94,
      top,
      paint,
      parts,
    )
    if (near)
      for (const face of faces)
        for (const y of [54.57, 57.84]) {
          light(face, face.len / 2, y, face.len - 0.35, 1.87, 1, stone)
          diamond(face, face.len / 2, y + 1.37, face.len - 0.41)
        }
  }
  if (!near) return
  for (const y of [54.57, 57.84]) {
    for (const x of [5.76, 6.79]) {
      light(w, x, y, 0.97, 1.89, 1, stone)
      diamond(w, x, y + 1.36, 0.87)
    }
    for (const x of [2.52, 4.46, 6.29, 9.36, 10.67, 13.84, 15.79])
      light(powell, x, y, x === 4.46 ? 0.69 : 1.13, 1.89, 1, stone)
  }
  for (const [wall, span] of [
    [w, 10.33],
    [powell, 3.07],
  ] as const)
    wall.ledge(green, span / 2, 50.18, span, 0.49, 0.16, 0.067)
  light(w, 1.45, 51.31, 1.14, 1.42, 1, stone)
  bars(w, 1.45, 51.31, 1.14, 0.91, iron)
  // The July 2025 wall is yellow. The notice panel is represented by
  // grayscale blocks to keep the printed artwork out of the game.
  w.face('flat', slate, 2.86, 50.62, 3.78, 3.21, 0.048)
  for (const [x, y, width, height, ink] of [
    [3.02, 51.04, 0.72, 1.88, grey],
    [4.07, 50.86, 1.83, 2.38, 0xb1b0aa],
    [5.98, 52.31, 0.53, 1.31, stone],
    [3.31, 53.08, 0.48, 0.51, ivory],
  ])
    w.face('flat', ink, x, y, width, height, 0.072)
  for (let i = 0; i < 4; i++) {
    w.face('flat', ivory, 4.14 + i * 0.43, 53.06 + i * 0.035, 0.34, 0.29, 0.089)
    w.face('flat', iron, 4.23 + i * 0.43, 53.13 + i * 0.035, 0.13, 0.15, 0.094)
  }
  for (const x of [4.54, 5.41]) w.ledge(iron, x, 52.34, 0.67, 0.23, 0.066, 0.101)
  for (const [wall, x, width] of [
    [w, 8.72, 2.42],
    [powell, 1.52, 2.71],
  ] as const) {
    gate(wall, x, width, 50.36, 2.15, iron)
    light(wall, x, 52.84, width, 0.81, 3, green, 0)
    wall.ledge(yellow, x, 52.74, width + 0.32, 0.15, 0.55, 0.24)
  }
  door(angle, 0.6, 50.15, 1, iron, brass)
  powell.face('flat', paint, 3.02, 47.42, powell.len - 3.02, 6.49, 0.014)
  door(powell, 3.84, 50.2, 1.02, ivory, stone)
  overhead(powell, 5.84, 2.34, stone, slate, 1)
  for (const x of [8.75, 9.76, 10.77]) door(powell, x, 49.64, 0.93, cream, stone)
  shop(powell, 17.12, 3.53, 48.77, iron)
  door(powell, 19.35, 48.66, 0.94, iron, slate)
  powell.ledge(0xad6d76, 17.63, 51.67, 4.68, 0.7, 0.66, 0.29)
}

// Mason rises slowly from Jackson. The short plate on the south end
// of the corner building carries another story above the shop windows.
function greyCanopy(f: Front) {
  const { w, near, top, owned } = f
  const paint = 0x777983,
    blue = 0xa8bbc6
  body(f, 53.06, paint)
  cap(f, -126.41, -340.56, 5.54, 2.41, 69.77)
  for (const x of [2.52, 10.58]) room(f, x, 3.12, 62.01, blue, ivory)
  if (!near) return
  head(w, top, ivory)
  for (const x of [2.64, 10.54]) light(w, x, 59.98, 2.51, 1.67, 2, ivory)
  for (const y of [61.19, 64.86]) {
    light(w, 6.64, y, 1.44, 1.79, 1, blue)
    for (const s of [-1, 1]) w.b.rod(cream, w.pt(6.64, y + 2.19, 0.055), w.pt(6.64 + s * 0.72, y + 2.02, 0.063), 0.12)
  }
  overhead(w, 2.64, 2.77, iron, slate, 4)
  for (const x of [0.61, 4.66]) {
    w.ledge(paint, x, 58.13, 0.81, 1.31, 0.64, 0.28)
    shrub(w, x, 0.52, 1.38)
  }
  for (const x of [6.09, 7.11]) door(w, x, 57.76, 1.02, slate, grey)
  w.ledge(0x785845, 6.63, 60.18, 3.21, 0.33, 1.23, 0.59)
  const awning = panel(w, 5.03, 8.23, 1.08)
  crest(awning, 1.6, 60.32, 3.21, 0.61, 0x815c46, 0x755340)
  for (let i = 0; i < 16; i++) {
    const pt = (k: number, v: number) =>
      w.pt(6.63 - 1.61 * Math.cos((k * Math.PI) / 16), 60.33 + 0.61 * Math.sin((k * Math.PI) / 16), v)
    w.b.quad('flat', 0x815c46, pt(i, 1.19), pt(i + 1, 1.19), pt(i + 1, 0.01), pt(i, 0.01))
  }
  sign(w, owned, '1230', '#efdfbf', 6.63, 60.06, 1.02, 0.26, 1.24)
}
function twinEntry(f: Front) {
  const { w, parts, top, near } = f
  const paint = 0x948980,
    band = 0x584c47
  rise(f, 1.64, 2.38, 2.5, 51.97, 58.04, 60.89, paint)
  cap(f, -128.96, -353.27, 2.76, 2.42, 69.57)
  for (const x of [1.79, 5.34]) {
    const first = x > 3 ? 57.99 : 61.03
    const sides = bay(
      w,
      [
        [x - 1.75, 0],
        [x - 0.91, 0.93],
        [x + 0.91, 0.93],
        [x + 1.75, 0],
      ],
      first,
      top,
      paint,
      parts,
    )
    if (!near) continue
    for (const side of sides) {
      for (let y = first; y < top - 0.91; y += 3.22) {
        light(side, side.len / 2, y + 0.47, side.len - 0.24, 2.11, 1, ivory)
        side.ledge(cream, side.len / 2, y + 2.87, side.len + 0.11, 0.13, 0.27, 0.086)
        side.ledge(band, side.len / 2, y + 3.02, side.len + 0.09, 0.14, 0.34, 0.125)
      }
      head(side, top, cream)
    }
  }
  if (!near) return
  const back = panel(w, 0.46, 2.82, -2.24)
  for (const x of [0.64, 1.74]) door(back, x, 58.04, 0.98, iron, cream)
  for (const x of [0.41, 2.88]) {
    w.b.post(cream, ...w.pt(x, 57.21, 0.056), 3.69, 0.18)
    w.ledge(brass, x, 60.76, 0.34, 0.19, 0.34, 0.09)
  }
}
function salmon(f: Front) {
  const { w, near } = f
  const paint = 0xc78770
  body(f, 50.06, paint)
  for (const x of [1.88, 5.93]) room(f, x, 3.72, 60.29, paint, iron)
  if (!near) return
  gate(w, 1.74, 2.68, 56.65, 3.12, iron)
  w.ledge(iron, 5.43, 59.68, 4.36, 0.62, 0.24, 0.1)
  light(w, 4.19, 57.39, 1.64, 1.91, 1, iron, 0)
  door(w, 5.66, 57.04, 1.06, iron, iron)
  light(w, 6.96, 57.39, 1.33, 1.91, 1, iron, 0)
}
function jackson(f: Front) {
  const { w, near, top, parts, ring } = f
  const paint = 0x566276,
    white = 0xd8d8ce
  body(f, 49.45, paint)
  cap(f, -138.33, -368.19, 11.17, 4.12, 68.39, paint)
  const north = new Wall(w.b, ...ring.at(-1)!, ...ring[0])
  function projecting(wall: Wall, x: number, span: number, extra: boolean) {
    const high = extra ? 68.39 : top
    const faces = bay(
      wall,
      [
        [x - span / 2, 0],
        [x - span * 0.27, 1],
        [x + span * 0.27, 1],
        [x + span / 2, 0],
      ],
      60.53,
      high,
      paint,
      parts,
    )
    if (!near) return
    for (const face of faces) {
      const mid = face.len / 2
      for (const y of extra ? [61.42, 64.95] : [61.42]) {
        light(face, mid, y, face.len - 0.23, 2.14, face.len > 2.11 ? 2 : 1, white)
        face.ledge(white, mid, y - 0.12, face.len + 0.06, 0.18, 0.21, 0.064)
        face.face('flat', white, 0.045, y - 0.81, face.len - 0.09, 0.64, 0.041)
        face.face('flat', navy, 0.14, y - 0.69, face.len - 0.28, 0.4, 0.057)
      }
      head(face, high, white)
    }
  }
  for (const x of [2.34, 7.59, 12.27, 16.94, 21.44, 25.84]) projecting(w, x, 3.68, x > 24)
  for (const x of [6.45, 11.51]) projecting(north, x, 3.59, false)
  if (!near) return
  w.ledge(white, w.len / 2, 60.38, w.len, 0.27, 0.31, 0.14)
  w.face('flat', white, 0, 55.1, 19.78, 5.11, 0.016)
  w.face('flat', iron, 19.78, 55.1, w.len - 19.78, 5.11, 0.016)
  const y = 56.61
  for (const [x, span] of [
    [2.23, 4.11],
    [7.06, 2.91],
    [12.14, 3.61],
    [16.78, 2.92],
    [21.91, 3.3],
    [26.27, 3.06],
  ])
    shop(w, x, span, y + 0.25, x < 20 ? white : iron, 1)
  for (const x of [4.91, 9.41, 14.56, 19.13, 24.07]) door(w, x, y, x > 20 ? 1.09 : 0.92, slate, x > 20 ? iron : white)
  shop(north, 11.35, 4.55, 56.96, white, 1)
  light(north, 2.92, 61.72, 1.19, 1.72, 1, white)
  north.ledge(white, north.len / 2, 60.44, north.len, 0.19, 0.29, 0.12)
  cladding(north, 56.35, 60.38, 0x46525e)
}

// The yellow perimeter wall is a separate structure in front of the
// recessed entrance. The short square turret rises above the gable.
function palace(f: Front) {
  alleyGate(f, -12.12, -334.51, -12.12, -339.72, 2.24)
  alleyGate(f, -12.12, -347.98, -12.12, -353.32, 2.16)
  const { w, near, parts, owned } = f
  const paint = 0xe4bd73,
    trim = 0x843c27
  const front = new Wall(w.b, -14.34, -339.81, -14.34, -351.82)
  shell(
    w.b,
    parts,
    [
      [-14.34, -339.81],
      [-14.34, -351.82],
      [-18.31, -351.82],
      [-18.31, -352.79],
      [-31.11, -352.79],
      [-31.11, -340.98],
      [-18.08, -341.09],
      [-18.08, -339.81],
    ],
    45.19,
    56.03,
    paint,
  )
  shell(
    w.b,
    parts,
    [
      [-31.11, -340.98],
      [-31.11, -352.79],
      [-43.34, -352.79],
      [-43.28, -340.82],
    ],
    46.18,
    58.56,
    paint,
  )
  shell(
    w.b,
    parts,
    [
      [-18.43, -349.26],
      [-18.43, -352.74],
      [-31.11, -352.74],
      [-31.11, -349.26],
    ],
    56.03,
    57.2,
    paint,
  )
  const low = 55.81
  const turret = panel(front, 0.09, 3.39, 0.65)
  shell(
    w.b,
    parts,
    [point(turret, 0, 0), point(turret, 3.3, 0), point(turret, 3.3, -3.44), point(turret, 0, -3.44)],
    47.45,
    low,
    paint,
  )
  const peak = turret.pt(1.65, 58.71, -1.74)
  const eave = [
    turret.pt(-0.25, low, 0.24),
    turret.pt(3.55, low, 0.24),
    turret.pt(3.55, low, -3.76),
    turret.pt(-0.25, low, -3.76),
  ]
  for (let k = 0; k < 4; k++) {
    const a = eave[k],
      d = eave[(k + 1) % 4]
    w.b.triangle('flat', clay, a, d, peak)
    w.b.rod(trim, a, peak, 0.097)
    if (near)
      for (let j = 1; j < 18; j++)
        w.b.rod(0xb16a50, [a[0] + ((d[0] - a[0]) * j) / 18, low, a[2] + ((d[2] - a[2]) * j) / 18], peak, 0.046)
  }
  ridge(front, 2.02, 9.72, 56.03, 57.11, 15.07, clay, paint, false)
  shell(
    w.b,
    parts,
    [
      [-11.93, -339.72],
      [-11.93, -347.98],
      [-12.33, -347.98],
      [-12.33, -339.72],
    ],
    45.58,
    51.25,
    paint,
  )
  if (!near) return
  for (const [wall, x, y, width, h] of [
    [turret, 1.61, 51.12, 1.09, 1.58],
    [turret, 1.61, 53.95, 0.49, 1.41],
    [front, 5.65, 53.86, 0.77, 1.82],
    [front, 8.08, 51.45, 0.59, 1.36],
    [front, 8.94, 51.45, 0.59, 1.36],
    [front, 10.97, 52.74, 0.97, 1.73],
  ] as const)
    light(wall, x, y, width, h, 1, trim, 0)
  for (const x of [5.21, 6.26]) {
    front.face('flat', trim, x - 0.52, 50.37, 1.04, 2.86, 0.04)
    front.face('flat', iron, x - 0.41, 51.03, 0.82, 1.81, 0.07)
  }
  front.ledge(brass, 5.74, 53.37, 3.39, 0.39, 0.92, 0.44)
  front.ledge(trim, 5.74, 53.11, 3.14, 0.16, 0.55, 0.38)
  const signWall = new Wall(w.b, -11.93, -339.72, -11.93, -347.98)
  sign(signWall, owned, 'JADE EMPEROR PALACE', '#503e29', 4.31, 49.91, 4.67, 0.32, 0.038)
  for (let j = 0; j < 8; j++) {
    const x = 1.24 + j * 0.86
    const p = (n: number) =>
      signWall.pt(x + 0.325 * Math.cos((n * Math.PI) / 6), 50.69 + 0.325 * Math.sin((n * Math.PI) / 6), 0.049)
    for (let i = 0; i < 12; i++) w.b.rod(0x527554, p(i), p(i + 1), 0.059)
    signWall.ledge(trim, x, 50.69, 0.11, 0.27, 0.062, 0.074)
  }
  for (const x of [1.41, 7.88]) w.b.post(grey, ...signWall.pt(x, 51.23, -1.13), 5.41, 0.052)
  const west = new Wall(w.b, -31.09, -340.98, -18.09, -341.09)
  for (const x of [1.82, 5.44, 9.18]) for (const y of [50.69, 53.78]) light(west, x, y, 1, 1.69, 1, trim)
}

// On Powell the upper entrance is four metres above the street. Two
// flights turn round at each side. Keep the lower door and the center of
// the arcade free under the top landing.
function readingRoom(f: Front) {
  const { w, ring, parts, access, near, top } = f
  const brick = 0x945c44,
    dark = 0x764834,
    trim = 0xca9e80
  const c = w.len / 2,
    high = 50.78,
    half = 48.74
  shell(w.b, parts, ring, 43.41, 57.13, brick)
  shell(w.b, parts, [ring[0], ring[1], [-31.52, -374.51], [-31.52, -353.54]], 57.13, top, brick)
  shell(
    w.b,
    parts,
    [
      [-31.52, -353.54],
      [-31.52, -372.76],
      [-39.87, -372.76],
      [-39.87, -353.54],
    ],
    57.13,
    59.11,
    dark,
  )
  shell(
    w.b,
    parts,
    [
      [-33.91, -354.87],
      [-33.91, -357.62],
      [-36.1, -357.62],
      [-36.1, -354.87],
    ],
    59.11,
    61.34,
    stone,
  )
  shell(
    w.b,
    parts,
    [
      [-35.11, -368.29],
      [-35.11, -371.61],
      [-40.69, -371.61],
      [-40.69, -368.29],
    ],
    59.11,
    60.25,
    stone,
  )
  function landing(x: number, v: number, width: number, depth: number, y: number, base: number) {
    w.ledge(brick, x, (base + y) / 2, width, y - base, depth, v)
    w.ledge(trim, x, y - 0.09, width + 0.07, 0.18, depth + 0.12, v)
    if (access) access.colliders.push(access.walker.box(...w.pt(x, (base + y) / 2, v), width, y - base, depth, w.yaw))
  }
  landing(c, 1.29, 4.12, 2.58, high, high - 0.31)
  for (const s of [-1, 1]) {
    const outer = c + s * 6.45,
      inner = c + s * 2.06
    landing(c + s * 7.57, 2.58, 2.24, 5.16, half, 44.36)
    // Flight walls always face downhill, so the order flips at the turn.
    const run = 4.39
    const flight = (x: number, v: number, direction: number) =>
      new Wall(w.b, ...point(w, x, v - direction * 1.05), ...point(w, x, v + direction * 1.05))
    const lower = flight(outer, 4.11, s)
    const upper = flight(inner, 1.31, -s)
    const foot = Math.min(...[0, 2.1].map((q) => w.b.at(...point(lower, q, run)))) - 0.08
    portalSteps(lower, half, run, near, access, [], brick, foot)
    portalSteps(upper, high, run, near, access, [], brick, half)
    // Enclose the space under each upper flight, leaving the lower
    // passage clear. The top collider lies below every tread.
    landing(c + s * 4.255, 1.31, 4.39, 2.09, half - 0.29, 44.59)
    if (!near) continue
    for (const [side, floor, bottom] of [
      [lower, half, foot],
      [upper, high, half],
    ] as const) {
      for (const x of [0.075, side.len - 0.075]) {
        for (const offset of [0.08, 0.89])
          w.b.rod(trim, side.pt(x, floor + offset, 0), side.pt(x, bottom + offset, run), 0.142, 'matte', 'box')
        for (let k = 0; k <= 17; k++) {
          const t = k / 17
          w.b.post(dark, ...side.pt(x, floor + (bottom - floor) * t + 0.05, run * t), 0.84, 0.11)
        }
      }
    }
    for (const x of [outer, c + s * 8.61]) w.ledge(brick, x, half + 0.42, 0.42, 0.94, 0.43, 4.98)
    w.ledge(trim, c + 7.57 * s, half + 0.91, 2.43, 0.19, 0.48, 4.98)
    railing(w, c + 7.57 * s, half, 2.25, 4.98, trim)
    w.ledge(brick, c + 8.56 * s, half + 0.42, 0.23, 0.87, 4.84, 2.61)
    w.ledge(trim, c + 8.56 * s, half + 0.89, 0.37, 0.17, 5.07, 2.55)
  }
  if (!near) return
  for (const y of [50.78, 56.96, 57.68, 58.37]) w.ledge(y < 51 ? trim : dark, c, y, w.len + 0.29, 0.21, 0.61, 0.28)
  w.ledge(trim, c, 57.28, w.len, 0.42, 0.33, 0.15)
  for (let x = 0.15; x < w.len; x += 0.31) w.ledge(brick, x, 57.21, 0.12, 0.31, 0.24, 0.34)
  for (const x of [2.89, 6.61, 14.36, 18.08]) {
    arch(w, x, 52.26, 1.28, 2.43, 1.31, 0.084, trim, 0x714434)
    for (const u of [x - 0.55, x + 0.55]) {
      arch(w, u, 52.26, 0.486, 2.24, 0.63, 0.166, trim, 0xbcb4a3)
      w.ledge(cream, u, 53.37, 0.75, 2.21, 0.069, 0.189)
    }
    w.ledge(trim, x, 52.21, 2.69, 0.16, 0.25, 0.14)
    w.b.post(trim, ...w.pt(x, 52.28, 0.23), 2.49, 0.122)
  }
  arch(w, c, high, 1.63, 3.83, 1.35, 0.071, trim, 0xae8566)
  for (const x of [c - 3.88, c + 3.88]) {
    w.ledge(trim, x, 51.89, 2.55, 0.14, 0.22, 0.13)
    w.ledge(dark, x, 52.09, 2.47, 0.16, 0.21, 0.12)
  }
  for (let y = 46.11; y < 57.1; y += 0.21) w.face('flat', 0x825139, 0, y, w.len, 0.015, 0.012)
  for (const s of [-1, 1]) {
    w.b.rod(trim, w.pt(c, 55.81, 0.12), w.pt(c + s * 1.47, 54.56, 0.12), 0.103)
    w.b.post(iron, ...w.pt(c + 1.61 * s, 51.21, 0.42), 1.46, 0.057)
    w.b.post(cream, ...w.pt(c + 1.61 * s, 52.67, 0.42), 0.36, 0.19)
  }
  w.ledge(trim, c, 54.44, 3.27, 0.19, 0.34, 0.19)
  w.ledge(dark, c, 54.19, 2.69, 0.22, 0.31, 0.18)
  for (const s of [-1, 1]) {
    const x = c + s * 1.36
    w.ledge(trim, x, 52.66, 0.31, 3.71, 0.41, 0.257)
    w.ledge(cream, x, 54.49, 0.61, 0.21, 0.56, 0.28)
    door(w, c + s * 9.37, 46.46, 0.91, iron, dark)
  }
  const entry = panel(w, c - 1.23, c + 1.23, 0.156)
  door(entry, 1.23, high, 1.77, iron, dark)
  light(entry, 1.23, 53.19, 1.83, 0.66, 4, dark, 0)
  for (const x of [c - 2.01, c, c + 2.01]) {
    arch(w, x, 46.54, 0.81, 2.16, 0.81, 0.091, dark, navy)
    light(panel(w, x - 0.75, x + 0.75, 0.109), 0.75, 46.82, 1.45, 1.89, 2, iron, 0.61)
  }
  railing(w, c, high, 4.08, 2.52, trim)
  w.ledge(trim, c, high + 0.89, 4.29, 0.18, 0.29, 2.55)
  w.ledge(brick, c, high + 0.46, 1.61, 0.84, 0.28, 2.51)
}
function missionArch(f: Front) {
  const { w, near, parts, ring, top } = f
  const paint = 0xe0d8c8
  body(f, 41.78, paint)
  cap(f, -26.06, -374.89, 2.29, 1.63, 57.77)
  const face = bay(
    w,
    [
      [2.01, 0],
      [2.04, 0.64],
      [5.03, 0.64],
      [5.08, 0],
    ],
    48.79,
    52.48,
    paint,
    parts,
  )[1]
  if (!near) return
  for (const x of [1.01, 6.01]) tiled(w, x, top + 0.11, 2.28, 0.78, 0.57)
  const porch = panel(w, 2.19, 4.89, 0.34)
  w.ledge(paint, 3.54, 54.59, 2.71, 4.07, 0.39, 0.14)
  crest(porch, 1.35, 56.59, 2.67, 0.91, paint, stone)
  arch(porch, 1.35, 52.72, 0.93, 1.57, 0.94, 0.039, stone, iron)
  light(panel(porch, 0.55, 2.15, 0.074), 0.8, 53.18, 1.56, 1.54, 2, stone)
  for (const x of [0.21, 2.49]) porch.ledge(stone, x, 55.41, 0.21, 0.47, 0.21, 0.14)
  for (const s of [-1, 1]) w.b.post(cream, ...w.pt(3.54 + s * 1.22, 52.71, 0.52), 2.72, 0.18)
  railing(w, 3.54, 52.48, 2.95, 0.67, grey)
  w.ledge(stone, 3.54, 52.49, 3.35, 0.24, 0.92, 0.39)
  light(face, 1.51, 49.62, 2.67, 2.04, 4, stone, 0.68)
  for (const x of [1.13, 5.86]) {
    light(w, x, 49.98, 0.76, 1.71, 1, stone)
    w.ledge(stone, x, 51.74, 1.01, 0.22, 0.46, 0.19)
  }
  shop(w, 1.68, 2.87, 45.46, slate, 1)
  door(w, 3.87, 45.28, 1.36, iron, slate)
  w.ledge(iron, 2.45, 47.74, 4.6, 0.29, 0.22, 0.13)
  entryArch(w, 5.71, 1.93, 45.39, stone, iron)
  const side = new Wall(w.b, ...ring.at(-1)!, ...ring[0])
  for (const x of [6.15, 10.19, 15.08, 18.59]) for (const y of [49.51, 52.98]) light(side, x, y, 0.91, 1.49, 1, stone)
}
function blueGarage(f: Front) {
  const { w, parts, near, top } = f
  const paint = 0x333b48
  body(f, 41.79, paint)
  const faces = bow(w, parts, 2.91, 5.53, 47.92, top, paint, 5)
  if (!near) return
  for (const face of faces) {
    for (const y of [48.56, 51.92]) light(face, face.len / 2, y, face.len - 0.19, 2.01, 1, ivory, 0)
    face.ledge(cream, face.len / 2, top - 0.13, face.len + 0.12, 0.21, 0.32, 0.12)
  }
  for (const x of [1.39, 3.94]) overhead(w, x, 2.38, 0x29303c, navy, 1)
  door(w, 6.02, 44.81, 0.97, iron, navy)
  light(w, 6.19, 51.92, 0.88, 1.78, 1, ivory, 0)
}
