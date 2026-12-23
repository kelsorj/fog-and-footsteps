// Clay descends roughly twelve metres from Mason to Powell. Distances in
// this file start at each building's downhill corner and increase uphill.
// Several property outlines include upper bays which stop above the walk.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { arch, bay, ivory, panel, point, railing, shell, shrub, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { sign, stoop } from './surveyDetails'
import { recordProfile } from './surveyLevels'
import { lettering } from './waterfrontGeometry'

const lots: Record<string, [number, number]> = {
  '0012240': [9, -130.25],
  '0019226': [15, -107.91],
  '0084732': [13, -87.39],
  '0023952': [12, -87.08],
  '0022809': [5, -61.8],
  '0031259': [8, -61.71],
  '0080073': [24, -45.77],
  '0051814': [4, -45.86],
  '0047681': [12, -11.35],
  '0019043': [21, -31.13],
}
export function clayEastSite(id: string) {
  return Object.hasOwn(lots, id)
}
const iron = 0x393534,
  cream = 0xe2d3b7,
  grey = 0x8d877c,
  wood = 0x855946
function light(w: Wall, x: number, y: number, width: number, h: number, panes = 1, trim = ivory, rail = 0.57) {
  w.face('flat', trim, x - width / 2, y, width, h, 0.037)
  w.face(
    'glass',
    0xd8dee3,
    x - width / 2 + 0.07,
    y + 0.068,
    width - 0.14,
    h - 0.136,
    0.062,
    cell(16 + (Math.floor(x * 2 + y) % 12)),
  )
  for (let i = 1; i < panes; i++) w.face('flat', trim, x + width * (i / panes - 0.5) - 0.026, y, 0.052, h, 0.089)
  if (rail) w.ledge(trim, x, y + h * rail, width - 0.11, 0.059, 0.043, 0.088)
  w.ledge(trim, x, y - 0.051, width + 0.12, 0.092, 0.186, 0.091)
}
function cladding(w: Wall, y: number, top: number, paint: number) {
  for (; y < top; y += 0.23) w.face('flat', paint, 0, y, w.len, 0.015, 0.017)
}
function bars(w: Wall, x: number, y: number, width: number, h: number, paint = iron) {
  const n = Math.ceil(width / 0.15)
  for (let i = 0; i <= n; i++) w.ledge(paint, x + (i / n - 0.5) * width, y + h / 2, 0.027, h, 0.039, 0.146)
  for (const dy of [0.03, h * 0.56, h]) w.ledge(paint, x, y + dy, width, 0.05, 0.054, 0.156)
}
function door(w: Wall, x: number, y: number, span: number, paint: number, trim = ivory) {
  w.face('flat', trim, x - span / 2 - 0.08, y - 0.43, span + 0.16, 2.81, 0.031)
  w.face('flat', paint, x - span / 2, y - 0.37, span, 2.66, 0.059)
  light(panel(w, x - span / 2, x + span / 2, 0.054), span / 2, y + 1.18, span * 0.73, 0.97, 2, trim, 0.5)
  w.ledge(iron, x + span * 0.39, y + 0.97, 0.074, 0.16, 0.088, 0.12)
}
function overhead(w: Wall, x: number, width: number, paint: number, trim: number, columns: number, glass = false) {
  const y = w.b.at(...point(w, x, 0.13))
  w.face('flat', trim, x - width / 2 - 0.09, y - 0.55, width + 0.18, 2.91, 0.042)
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < 5; j++) {
      const left = x - width / 2 + (width * i) / columns + 0.04
      const span = width / columns - 0.08
      w.face('flat', j === 3 && glass ? iron : paint, left, y - 0.55 + j * 0.567, span, 0.482, 0.073)
      w.face('flat', trim, left, y - 0.55 + j * 0.567, span, 0.057, 0.084, undefined, 0.68)
    }
}
function entryArch(w: Wall, x: number, width: number, y: number, trim: number, gate = iron) {
  arch(w, x, y - 0.185, width * 0.5, 2.03, 0.644, 0.051, trim, 0x252422)
  for (let i = -4; i <= 4; i++)
    w.b.rod(
      gate,
      w.pt(x, y + 1.85, 0.127),
      w.pt(x + width * 0.48 * Math.sin((i * Math.PI) / 8), y + 1.85 + 0.58 * Math.cos((i * Math.PI) / 8), 0.127),
      0.033,
    )
  bars(w, x, y - 0.22, width - 0.14, 2.12, gate)
  w.ledge(gate, x, y + 0.86, 0.061, 2.22, 0.08, 0.176)
}
function pair(
  w: Wall,
  parts: Part[],
  near: boolean,
  x: number,
  width: number,
  low: number,
  top: number,
  paint: number,
  trim: number,
  count = 2,
  square = false,
) {
  const inner = width * (square ? 0.49 : 0.25)
  const faces = bay(
    w,
    [
      [x - width / 2, 0],
      [x - inner, 1],
      [x + inner, 1],
      [x + width / 2, 0],
    ],
    low,
    top - 0.087,
    paint,
    parts,
  )
  if (!near) return
  for (const face of faces) {
    const pitch = (top - low) / count
    for (let i = 0; i < count; i++) {
      const y = low + i * pitch
      light(face, face.len / 2, y + 0.48, face.len - 0.236, Math.min(pitch * 0.612, 2.16), face.len > 2.4 ? 2 : 1, trim)
      face.ledge(trim, face.len / 2, y + 0.131, face.len + 0.078, 0.127, 0.18, 0.064)
    }
    face.ledge(trim, face.len / 2, top - 0.106, face.len + 0.219, 0.204, 0.39, 0.14)
  }
  for (const s of [-1, 1])
    w.b.rod(trim, w.pt(x + s * 0.57, low - 0.394, 0.04), w.pt(x + s * 0.57, low, 0.87), 0.191, 'matte', 'box')
}
function plate(x: number, z: number, x2: number, z2: number): Point[] {
  return [
    [x, z],
    [x2, z],
    [x2, z2],
    [x, z2],
  ]
}

// 1083 Clay has a deep central stair, garage at either end, ribbon
// windows and a roof set back from the lower crest of the center bays.
function ribbon(b: Batch, near: boolean, parts: Part[], owned: MeshLambertMaterial[], access?: Access) {
  const ring = plate(-107.9, -196.44, -130.2, -182.42)
  const w = new Wall(b, ...ring[0], ...ring[1])
  const u = w.len / 2,
    span = 3.12,
    left = u - span / 2,
    right = u + span / 2
  const depth = 5.25
  const paint = 0xc2b6a6
  const opening = [
    ring[0],
    point(w, left, 0),
    point(w, left, -depth),
    point(w, right, -depth),
    point(w, right, 0),
    ...ring.slice(1),
  ]
  shell(b, parts, opening, 67.13, 75.26, 0x9a897b)
  shell(b, parts, ring, 75.26, 88.74, paint)
  shell(b, parts, plate(-111.18, -194.92, -127.12, -185.22), 88.74, 89.62, cream)
  shell(b, parts, plate(-114.18, -186.45, -120.66, -183.48), 88.74, 91.32, grey)
  const back = panel(w, left, right, -depth)
  stoop(back, span / 2, span, 72.72, depth - 1.1, near, access, 0x975747)
  if (near) {
    back.ledge(wood, span / 2, 75.18, span, 0.16, depth, depth / 2)
    back.face('flat', iron, 0, 72.72, span, 2.42, 0.046)
    for (const s of [-1, 1]) {
      door(back, span / 2 + s * 0.57, 72.72, 1.06, wood, grey)
      b.rod(iron, w.pt(u + s * 1.49, 71.51, 0.04), w.pt(u + s * 1.49, 73.72, -4.11), 0.05)
    }
    sign(w, owned, '1083', '#ece6d8', u + 2.74, 72.18, 1.09, 0.39, 0.092)
  }
  for (const side of [-1, 1]) {
    const center = u + side * 8.89,
      utility = u + side * 5.99
    if (near) {
      const y = b.at(...point(w, center, 0.09))
      w.face('flat', iron, center - 2.11, y - 0.31, 4.22, 2.81, 0.023)
      w.face('flat', 0xc7baa9, center - 2.02, y - 0.31, 4.04, 2.68, 0.056)
      w.face('flat', 0xe6d6bb, utility - 0.43, y - 0.29, 0.86, 2.69, 0.061)
      for (let i = 0; i < 24; i++) w.face('flat', grey, utility - 0.34, y + i * 0.087, 0.68, 0.049, 0.082)
    }
    const coords: [number, number][] = [
      [0.05, 0],
      [0.05, 0.29],
      [3.42, 0.91],
      [6.27, 0.87],
      [6.27, 0.24],
      [9.57, 0.47],
      [9.57, 0],
    ]
    const plan = coords.map(([x, d]) => [side === 1 ? w.len - x : x, d] as Point)
    if (side === 1) plan.reverse()
    const faces = bay(w, plan, 73.1, 88.71, paint, parts)
    if (!near) continue
    for (const face of faces) {
      if (face.len < 1.2) continue
      for (let i = 0; i < 5; i++) {
        const y = 73.85 + 2.99 * i
        light(face, face.len / 2, y, face.len - 0.14, 1.88, 2, ivory, 0.65)
        face.ledge(ivory, face.len / 2, y + 0.52, face.len - 0.2, 0.054, 0.052, 0.088)
      }
    }
  }
  if (near) {
    for (let j = 0; j < 3; j++) light(w, u, 76.64 + j * 3, 3.05, 1.78, 2)
    const rear = new Wall(b, ...ring[2], ...ring[3])
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 6; i++) light(rear, 1.86 + i * 3.69, 76.98 + j * 2.92, 2.51, 1.74, 2)
  }
}

function clapboard(b: Batch, p: Point[], near: boolean, parts: Part[]) {
  const ring = [p[8], p[14], ...p.slice(0, 8)],
    w = new Wall(b, ...ring[0], ...ring[1])
  const paint = 0xd5c5ae,
    trim = 0x8c755b
  shell(b, parts, ring, 67.4, 72.83, 0x976f54)
  shell(b, parts, ring, 72.83, 81.87, paint)
  for (const x of [2.35, 8.73]) {
    pair(w, parts, near, x, 3.57, 75.85, 81.87, paint, trim)
    if (!near) continue
    light(w, x, 73.05, 2.62, 2.05, 2, trim)
    for (const offset of [-1.03, 0, 1.03]) {
      w.face('flat', trim, x + offset - (offset ? 0.27 : 0.59), 71.54, offset ? 0.54 : 1.18, 0.56, 0.042)
      w.face('flat', 0xb2a796, x + offset - (offset ? 0.2 : 0.51), 71.61, offset ? 0.4 : 1.02, 0.42, 0.067)
    }
  }
  if (!near) return
  cladding(w, 70.05, 72.83, 0x745039)
  cladding(w, 72.93, 81.84, 0xb1a08a)
  w.ledge(trim, 5.54, 72.82, 11.03, 0.13, 0.16, 0.075)
  door(w, 5.54, 70.03, 1.42, 0x928264, trim)
  w.ledge(trim, 5.54, 73.65, 3.06, 0.17, 0.94, 0.41)
  w.ledge(wood, 5.54, 72.68, 1.68, 0.34, 0.18, 0.08)
  for (const x of [4.57, 6.51]) b.rod(trim, w.pt(x, 72.74, 0.077), w.pt(x, 73.57, 0.81), 0.166, 'matte', 'box')
  for (let j = 0; j < 2; j++) light(w, 5.54, 74.47 + 3.11 * j, 1.27, 1.92, 1, trim, 0.68)
}

function tiled(b: Batch, p: Point[], near: boolean, parts: Part[]) {
  const ring = [p[0], ...p.slice(4)],
    w = new Wall(b, ...ring[0], ...ring[1])
  shell(b, parts, ring, 67.12, 79.64, 0xe1dcd4)
  for (const z of [-194.76, -188.03]) shell(b, parts, plate(-88.72, z, -93.63, z + 1.57), 79.64, 80.56, grey)
  pair(w, parts, near, 4.64, 3.57, 75.97, 79.64, 0xebe7df, grey, 1)
  if (!near) return
  overhead(w, 4.71, 4.49, 0xe2dfd9, 0xbab8b3, 4, true)
  w.ledge(0xf4f0e8, 3.6, 72.13, 7.19, 0.27, 0.29, 0.133)
  const gate = panel(w, 0, 2.42, 0.293)
  w.ledge(ivory, 1.21, 70.17, 2.42, 5.14, 0.311, 0.145)
  entryArch(gate, 1.21, 1.64, 68.96, grey, 0x87857c)
  for (let i = 0; i < 5; i++)
    b.rod(
      [0xad624e, 0x458782, 0x976445, 0x87816a, 0x973e32][i],
      gate.pt(0.39 + i * 0.417, 72.16, 0.091),
      gate.pt(0.39 + i * 0.417, 72.32, 0.091),
      i === 2 ? 0.237 : 0.117,
      'matte',
      'box',
    )
  for (const x of [1.17, 3.78, 5.51]) light(w, x, 73.19, x === 1.17 ? 0.94 : 1.24, 1.89, 1, grey)
  light(w, 1.17, 76.67, 0.94, 1.9, 1, grey)
}

function wetmoreWest(b: Batch, p: Point[], near: boolean, parts: Part[]) {
  const ring = [p[6], p[11], ...p.slice(0, 6)],
    w = new Wall(b, ...ring[0], ...ring[1])
  const paint = 0x918c5c,
    trim = 0xd6b577
  shell(b, parts, ring, 65.81, 71.27, 0x393532)
  shell(b, parts, ring, 71.27, 78.84, paint)
  shell(b, parts, plate(-78.74, -185, -85.66, -176), 78.84, 80.12, cream)
  for (const x of [2.46, 6.86]) pair(w, parts, near, x, 3.49, 71.33, 78.84, paint, cream)
  if (!near) return
  entryArch(w, 7.41, 2.16, 68.65, trim)
  overhead(w, 4.32, 2.48, trim, 0x765b39, 3)
  arch(w, 2.07, 69.33, 0.55, 1.02, 0.49, 0.043, trim, iron)
  w.ledge(cream, 2.07, 70.07, 0.045, 1.41, 0.06, 0.079)
  w.ledge(cream, 2.07, 70.31, 1.05, 0.051, 0.06, 0.079)
  const side = new Wall(b, ...p[5], ...p[6])
  for (const x of [2.01, 5.7, 9.48, 13.19, 17.17])
    for (const y of [72.03, 75.46]) light(side, x, y, 1.95, 1.62, 2, cream)
}

// Recessed entries cut the base only. The measured upper wall bridges the stair.
function stairwell(
  b: Batch,
  parts: Part[],
  ring: Point[],
  x: number,
  width: number,
  depth: number,
  base: number,
  ceiling: number,
  floor: number,
  paint: number,
  near: boolean,
  access?: Access,
) {
  const w = new Wall(b, ...ring[0], ...ring[1])
  const l = x - width / 2,
    r = x + width / 2
  const opening = [ring[0], point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0), ...ring.slice(1)]
  shell(b, parts, opening, base, ceiling, paint)
  const back = panel(w, l, r, -depth)
  stoop(back, width / 2, width, floor, depth - 1.1, near, access, 0xa79988)
  if (near) {
    back.ledge(0x857364, width / 2, ceiling + 0.08, width, 0.16, depth, depth / 2)
    door(back, width / 2, floor, width - 0.24, iron, grey)
  }
  return w
}

function wetmoreEast(b: Batch, p: Point[], near: boolean, parts: Part[], access?: Access) {
  const ring = [p[0], p[2], p[3], p[4]],
    paint = 0xb9a599
  const w = stairwell(b, parts, ring, 4.42, 1.47, 4.4, 63.81, 71.45, 68.26, 0x6f665c, near, access)
  shell(b, parts, ring, 71.45, 78.22, paint)
  for (const x of [2.09, 6.79]) {
    pair(w, parts, near, x, 3.48, 71.64, 78.22, paint, ivory)
    if (!near) continue
    const sub = panel(w, x < 3 ? 0 : 5.17, x < 3 ? 3.67 : w.len, 0.008)
    sub.face('flat', paint, 0, 68.11, sub.len, 3.34, 0.001)
    cladding(sub, 68.16, 71.43, 0x958478)
    sub.ledge(ivory, sub.len / 2, 68.14, sub.len, 0.2, 0.138, 0.056)
    light(sub, x < 3 ? x : x - 5.17, 69.03, 2.13, 1.94, 2)
  }
  if (!near) return
  for (const x of [3.64, 5.2]) w.ledge(ivory, x, 69.64, 0.191, 3.16, 0.18, 0.063)
  w.ledge(ivory, 4.42, 71.26, 1.76, 0.18, 0.48, 0.21)
  overhead(w, 2.16, 2.51, 0x605045, 0x847261, 3, true)
  w.face('flat', iron, 6.52, 67, 0.55, 0.89, 0.053)
  for (const y of [72.04, 75.18]) {
    w.ledge(grey, 4.42, y, 3.21, 0.094, 0.99, 0.48)
    railing(w, 4.42, y, 3.21, 0.97, grey)
  }
  const side = new Wall(b, ...p[2], ...p[3])
  for (const x of [2.71, 7.3, 11.65, 16.41, 20.74])
    for (const y of [69.03, 72.46, 75.57]) light(side, x, y, 1.98, 1.7, 2)
}

function peach(b: Batch, p: Point[], near: boolean, parts: Part[]) {
  const ring = [p[2], p[7], p[0], p[1]],
    w = new Wall(b, ...ring[0], ...ring[1])
  const paint = 0xe1b699,
    trim = 0xad7359
  shell(b, parts, ring, 62, 68.39, 0x5f4336)
  shell(b, parts, ring, 68.39, 77.74, paint)
  for (const x of [1.66, 6.91]) {
    pair(w, parts, near, x, 3.01, 70.8, 77.74, paint, trim)
    if (!near) continue
    overhead(w, x, 2.12, 0xd6aa85, 0x88533c, 2)
    light(w, x, 68.01, 1.53, 1.88, 2, wood)
    w.ledge(trim, x, b.at(...point(w, x, 0.13)) + 2.47, 2.19, 0.21, 0.16, 0.078)
  }
  if (!near) return
  entryArch(w, 4.26, 2.18, 64.87, wood, 0x8c8474)
  light(w, 4.26, 69.52, 1.34, 1.71, 1, wood)
  w.ledge(trim, 4.26, 68.42, 2.7, 0.22, 0.42, 0.19)
  for (const x of [3.27, 5.25]) b.rod(trim, w.pt(x, 68.07, 0.041), w.pt(x, 68.41, 0.35), 0.15, 'matte', 'box')
}

function blue(b: Batch, p: Point[], near: boolean, parts: Part[], access?: Access) {
  const ring = [p[0], ...p.slice(9)]
  const w = stairwell(b, parts, ring, 1.02, 1.35, 2.22, 60.12, 66.52, 64.14, 0x547598, near, access)
  const paint = 0xa8b6c6
  shell(b, parts, ring, 66.52, 76.07, paint)
  shell(b, parts, p.slice(15, 19), 76.07, 78.65, paint)
  shell(b, parts, plate(-48.08, -185.01, -51.91, -182.96), 78.65, 80.2, grey)
  for (const x of [1.89, 5.36]) pair(w, parts, near, x, 2.46, 70.96, 76.07, paint, ivory, 2, true)
  if (!near) return
  overhead(w, 4.4, 4.64, 0xd2d1cd, 0xb8b4ac, 4, true)
  w.face('glass', 0xdcd9cf, 0.39, 68.69, 6.47, 1.35, 0.041, cell(23))
  for (const y of [66.51, 68.69, 70.03]) w.ledge(ivory, w.len / 2, y, w.len, 0.091, 0.14, 0.085)
  for (const x of [0.38, 1.44, 3.61, 4.67, 6.86]) w.ledge(ivory, x, 68.73, 0.092, 4.49, 0.16, 0.082)
  for (const x of [2.53, 5.76]) w.ledge(ivory, x, 69.38, 0.054, 1.32, 0.11, 0.063)
}

function creamHouse(b: Batch, p: Point[], near: boolean, parts: Part[]) {
  const ring = [p[2], p[3], p[0], p[1]],
    w = new Wall(b, ...ring[0], ...ring[1])
  const trim = 0x8d4b39
  shell(b, parts, ring, 60.38, 73.74, 0xdecfb9)
  for (const x of [1.91, 5.79]) pair(w, parts, near, x, 3.38, 66.17, 73.74, 0xdecfb9, trim, 2, true)
  if (!near) return
  overhead(w, 2.72, 4.38, 0xccb698, trim, 4, true)
  w.ledge(0xcac0ab, 3.62, 65.49, 6.85, 0.46, 0.118, 0.048)
  door(w, 6.54, 63.01, 1.24, iron, 0xb8a68f)
  bars(w, 6.54, 63.01, 1.17, 2.32, grey)
  shrub(w, 5.48, 0.56, 1.52)
  const side = new Wall(b, ...p[1], ...p[2])
  for (const x of [2.76, 7.14, 11.86, 16.61]) for (const y of [67.19, 70.74]) light(side, x, y, 1.96, 1.73, 2, trim)
}

function escapeFlight(w: Wall, x: number, width: number, y: number, dy: number, step: number, color: number) {
  w.ledge(color, x, y, width, 0.09, 1.09, 0.55)
  railing(w, x, y, width, 1.058, color)
  if (!dy) return
  const tread = (i: number, z: number, h = 0) =>
    w.pt(x + step * (i / 14 - 0.5) * width * 0.59, y + (dy * i) / 14 + h, z)
  for (const z of [0.27, 0.98]) {
    for (const h of [0, 0.81]) w.b.rod(color, tread(0, z, h), tread(14, z, h), 0.052)
    for (let j = 1; j < 14; j += 4) w.b.rod(color, tread(j, z), tread(j, z, 0.81), 0.035)
  }
  for (let i = 1; i < 14; i++) w.b.rod(color, tread(i, 0.27), tread(i, 0.98), 0.068, 'matte', 'box')
}

// One cadastral feature spans a two-level shop and the taller, uphill
// building behind it. Each side of the salon follows a different grade.
function salon(b: Batch, p: Point[], near: boolean, parts: Part[], owned: MeshLambertMaterial[]) {
  const ring: Point[] = [p[1], [-22.24, -197.05], [-22.24, -190.07], p[0]]
  shell(b, parts, ring, 56.14, 66.47, 0xe6c9ac)
  const upper = [ring[1], ...p.slice(6), ring[2]]
  shell(b, parts, upper, 57.2, 70.03, 0xcebca8)
  const clay = new Wall(b, ...ring[0], ...ring[1]),
    powell = new Wall(b, ...ring[3], ...ring[0])
  const shop = 0xd9ac53
  const corner = bay(
    clay,
    [
      [6.66, 0],
      [6.66, 1.26],
      [10.16, 1.26],
      [10.16, 0],
    ],
    62.37,
    66.43,
    0xe6c9ac,
    parts,
  )[1]
  if (!near) return
  light(corner, 1.75, 63.04, 2.79, 1.81, 3, 0x753831)
  // Both faces share a single texture. Only the upper sign persists in
  // the 2022 and 2025 views, so omit the changing tenant lettering below.
  const label = 'clay-powell-salon'
  if (typeof document !== 'undefined') {
    lettering(b, label, 'BEAUTY BEGINNING', '#2d345a')
    owned.push(b.materials[label] as MeshLambertMaterial)
  }
  for (const [w, start] of [
    [clay, 0],
    [powell, 0.1],
  ] as const) {
    const len = w === clay ? 5.85 : 6.88
    w.face('flat', shop, start, 57.49, len, 4.42, 0.027)
    light(panel(w, start, len, 0.027), w === clay ? 3.15 : 2.93, 59.12, 2.95, 1.91, 2, 0x6e613a, 0)
    w.ledge(0x9c8584, len / 2, 61.29, len + 0.66, 0.64, 0.839, 0.384)
    w.ledge(ivory, len / 2, 61.964, len + 0.77, 0.691, 0.65, 0.303)
    if (b.materials[label]) w.face(label, 0xffffff, 0.22, 61.73, len - 0.44, 0.407, 0.654)
  }
  door(clay, 0.91, 58.56, 1.32, 0x544d32)
  light(clay, 2.24, 62.92, 1.16, 1.81, 1, 0x713931)
  for (const x of [1.57, 5.43]) light(powell, x, 62.84, 1.61, 1.8, 2)
  light(clay, 8.46, 60.35, 2.92, 1.81, 2, grey)
  clay.ledge(0x8d3930, 8.46, 62.3, 3.29, 0.26, 1.3, 0.6)
  const w = new Wall(b, ...upper[0], ...upper[1])
  overhead(w, 9.57, 2.44, 0xb7a38d, 0x887361, 2)
  door(w, 1.43, 59.99, 0.93, 0xc9b7a5, wood)
  w.ledge(wood, 1.43, 62.48, 1.59, 0.088, 0.54, 0.222)
  for (const x of [5.19, 6.29]) w.face('flat', 0xb8a794, x - 0.418, 60.66, 0.84, 2.53, 0.037)
  for (const x of [3.81, 6.28])
    for (let i = 0; i < 6; i++) w.face('flat', grey, x - 0.41, (x < 5 ? 62.54 : 61.27) + i * 0.117, 0.79, 0.065, 0.075)
  for (const y of [64.1, 67.13]) for (const x of [6.76, 9.92]) light(w, x, y, 1.05, 1.48, 1, grey)
  escapeFlight(w, 9.83, 3.07, 63.3, 3.05, -1, grey)
  escapeFlight(w, 8.67, 3.02, 66.35, 0, 1, grey)
  const side = new Wall(b, ...p[6], ...p[7])
  for (const x of [1.89, 5.08]) for (const y of [64.17, 67.27]) light(side, x, y, 1.35, 1.44, 2, grey)
}

function powell(b: Batch, p: Point[], near: boolean, parts: Part[]) {
  const ring: Point[] = [p[10], [-11.24, -189.92], ...p.slice(17), ...p.slice(0, 10)]
  const w = new Wall(b, ...ring[0], ...ring[1])
  const paint = 0xc3a887,
    boards = 0x725a4d
  shell(b, parts, ring, 56.94, 62.15, 0x706055)
  shell(b, parts, ring, 62.15, 72.08, paint)
  shell(b, parts, plate(-15.08, -186.35, -17.41, -182.39), 72.08, 74.1, grey)
  for (const x of [1.67, 10.51]) {
    const face = bay(
      w,
      [
        [x - 1.65, 0],
        [x - 1.65, 0.97],
        [x + 1.65, 0.97],
        [x + 1.65, 0],
      ],
      62.15,
      72.08,
      paint,
      parts,
    )[1]
    if (!near) continue
    for (let j = 0; j < 3; j++) {
      const y = 62.67 + j * 3.15
      if (x < 2 && j === 2) {
        face.face('flat', 0xb58a5f, 0.33, y, 2.64, 2.04, 0.062)
        for (const u of [1.17, 2.01]) face.ledge(wood, u, y + 1.02, 0.036, 2.04, 0.04, 0.074)
      } else {
        light(face, 1.65, y, 2.66, 2.08, 1, cream, 0.738)
        for (const u of [1.22, 2.08]) face.ledge(cream, u, y + 1.81, 0.049, 0.52, 0.053, 0.085)
      }
    }
    face.ledge(cream, 1.65, 71.95, 3.35, 0.184, 0.23, 0.091)
  }
  if (!near) return
  cladding(w, 59.45, 62.11, 0x5e5148)
  for (let i = 0; i < 7; i++) {
    const u = 1.36 + 1.42 * i
    w.face('flat', boards, u, 58.44, 1.406, 3.13, 0.082)
    w.ledge(0x553d32, u + 0.71, 61.68, 1.42, 0.22, 0.115, 0.096)
  }
  for (let j = 0; j < 3; j++) {
    const y = 62.33 + 3.15 * j
    for (const x of [4.42, 7.76]) light(w, x, y + 0.17, 1.04, 2.46, 1, j === 1 ? wood : cream)
    escapeFlight(w, 6.09, 5.53, y, j === 2 ? 0 : 3.15, j === 0 ? -1 : 1, iron)
  }
}

export function clayEast(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
  access?: Access,
): Part[] | undefined {
  if (!clayEastSite(lot.id)) return
  const [count, x] = lots[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== x) return
  const parts: Part[] = []
  switch (lot.id) {
    case '0012240':
      ribbon(b, near, parts, owned, access)
      break
    case '0019226':
      clapboard(b, lot.p, near, parts)
      break
    case '0084732':
      tiled(b, lot.p, near, parts)
      break
    case '0023952':
      wetmoreWest(b, lot.p, near, parts)
      break
    case '0022809':
      wetmoreEast(b, lot.p, near, parts, access)
      break
    case '0031259':
      peach(b, lot.p, near, parts)
      break
    case '0080073':
      blue(b, lot.p, near, parts, access)
      break
    case '0051814':
      creamHouse(b, lot.p, near, parts)
      break
    case '0047681':
      salon(b, lot.p, near, parts, owned)
      break
    case '0019043':
      powell(b, lot.p, near, parts)
      break
  }
  return recordProfile(lot, parts)
}

export { light, overhead, bars, door, entryArch, pair, cladding, escapeFlight, stairwell }
