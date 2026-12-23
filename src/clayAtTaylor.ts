// The survey traces upper bays along Clay. Keep the lower house walls
// behind those outlines and the two deep porches accessible from the walk.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { type Part, arch, bay, garage, ivory, panel, point, shell, railing } from './houseDetails'
import { sign } from './surveyDetails'
import { recordProfile } from './surveyLevels'

const iron = 0x343132,
  cream = 0xe3d3b9
export function light(w: Wall, u: number, y: number, width: number, h: number, trim: number, panes = 1, rail = 0.52) {
  const x = u - width / 2
  w.face('flat', trim, x, y, width, h, 0.026)
  w.face('glass', 0xd7dce2, x + 0.071, y + 0.072, width - 0.142, h - 0.145, 0.041, cell(16 + (Math.floor(y + u) % 16)))
  for (let i = 1; i < panes; i++) w.face('flat', trim, x + (i * width) / panes - 0.028, y, 0.056, h, 0.057)
  w.ledge(trim, u, y + rail * h, width, 0.044, 0.057, 0.07)
  w.ledge(trim, u, y, width + 0.13, 0.11, 0.19, 0.071)
}
export function bars(w: Wall, u: number, y: number, width: number, h: number, paint = iron) {
  const n = Math.ceil(width / 0.136)
  for (let i = 0; i <= n; i++) w.ledge(paint, u + width * (i / n - 0.5), y + h / 2, 0.032, h, 0.039, 0.154)
  for (const z of [0, 0.58, 1]) w.ledge(paint, u, y + z * h, width, 0.06, 0.068, 0.154)
}
export function entry(w: Wall, u: number, y: number, width: number, paint: number, barred = false) {
  w.face('flat', iron, u - width / 2 - 0.044, y - 0.42, width + 0.088, 2.71, 0.031)
  w.face('flat', paint, u - width / 2, y - 0.31, width, 2.53, 0.046)
  if (barred) {
    w.face('flat', iron, u - width * 0.4, y + 0.74, width * 0.8, 1.34, 0.073)
    bars(w, u, y + 0.74, width * 0.8, 1.34, paint)
  }
  w.ledge(0xbca374, u + width * 0.33, y + 0.91, 0.079, 0.17, 0.053, 0.13)
}
export function frontBay(
  w: Wall,
  parts: Part[],
  near: boolean,
  u: number,
  width: number,
  low: number,
  high: number,
  paint: number,
  trim: number,
  count: number,
  cone = false,
) {
  const h = (high - low) / count
  for (const f of bay(
    w,
    [
      [u - width / 2, -0.022],
      [u - width * 0.237, 0.96],
      [u + width * 0.237, 0.96],
      [u + width / 2, -0.022],
    ],
    low,
    high,
    paint,
    parts,
  )) {
    if (!near) continue
    for (let i = 0; i < count; i++)
      light(f, f.len / 2, low + h * (i + 0.19), f.len - 0.3, Math.min(2.05, h * 0.62), trim, f.len > 1.52 ? 2 : 1)
    for (const k of [low + 0.09, low + 0.34, high - 0.11]) f.ledge(trim, f.len / 2, k, f.len + 0.08, 0.11, 0.18, 0.061)
    if (cone) w.b.triangle('flat', paint, f.pt(f.len, low), f.pt(0, low), w.pt(u, low - 0.76, 0.017))
  }
}
function portal(w: Wall, u: number, y: number, width: number, rise: number, trim: number) {
  for (let j = 0; j < 14; j++) {
    const e = (i: number) =>
      w.pt(u + width * 0.5 * Math.cos((i * Math.PI) / 14), y + 1.97 + rise * Math.sin((i * Math.PI) / 14), 0.046)
    const a = e(j),
      b = e(j + 1)
    w.b.quad('flat', trim, b, a, [a[0], y + 2.95, a[2]], [b[0], y + 2.95, b[2]])
    w.b.rod(trim, a, b, 0.145)
  }
  for (const x of [u - width / 2, u + width / 2]) {
    w.ledge(trim, x, y + 0.81, 0.155, 2.4, 0.174, 0.065)
    w.ledge(trim, x, y + 1.94, 0.31, 0.14, 0.28, 0.096)
  }
  w.ledge(trim, u, y + 2.77, 0.24, 0.46, 0.26, 0.083)
}
function porch(
  w: Wall,
  lot: Building,
  parts: Part[],
  ring: Point[],
  u: number,
  y: number,
  lower: number,
  top: number,
  paint: number,
  cap: number,
  near: boolean,
) {
  const a = u - 1.16,
    b = u + 1.16,
    depth = 1.68
  const p = [ring[0], point(w, a, 0), point(w, a, -depth), point(w, b, -depth), point(w, b, 0), ...ring.slice(1)]
  shell(w.b, parts, p, lot.base - 3, lower, paint)
  shell(w.b, parts, ring, lower, top, cap)
  if (!near) return
  const back = panel(w, a, b, -depth)
  light(back, 1.16, y + 0.13, 1.03, 2.22, 0x774831)
  for (const x of [0.31, 2.01]) light(back, x, y + 0.51, 0.55, 1.73, iron)
  back.ledge(0xad914c, 1.51, y + 0.98, 0.04, 0.21, 0.08, 0.143)
  w.ledge(iron, u, lower - 0.071, 0.37, 0.14, 0.37, -0.84)
  w.b.solid('ball', 0xffdc90, ...w.pt(u, lower - 0.17, -0.84), 0.18, 0.18, 0.18)
}
function whiteBays(w: Wall, lot: Building, parts: Part[], ring: Point[], near: boolean) {
  const y = w.b.at(...point(w, 1.73, 0.1))
  porch(w, lot, parts, ring, 1.73, y, 85.7, 95.32, 0x8d9093, ivory, near)
  for (const u of [1.73, 5.21]) frontBay(w, parts, near, u, 3.27, 86.43, 96.04, ivory, 0x5f5651, 3, true)
  if (!near) return
  garage(w, 4.64, y + 0.27, 1.96, 0x96928c, false)
  entry(w, 6.25, y + 0.41, 0.77, 0x9b9890)
  for (let i = 0; i < 41; i++) w.face('flat', 0xcac6bd, 0, 85.86 + i * 0.221, w.len, 0.016, 0.024)
}
function sage(w: Wall, lot: Building, parts: Part[], ring: Point[], near: boolean) {
  const paint = 0xc9c8a8,
    trim = 0xc7af91
  const y = w.b.at(...point(w, 1.73, 0.1))
  porch(w, lot, parts, ring, 1.73, y, 83.59, 93.02, paint, 0xf0ddc9, near)
  for (const u of [1.88, 5.76]) {
    frontBay(w, parts, near, u, 3.58, 86.28, 93.14, 0xeddcc8, trim, 2)
    if (near) light(w, u, 83.91, 2.31, 1.89, trim, 2, 0.78)
  }
  if (!near) return
  w.face('flat', paint, 0, 83.59, w.len, 2.72, 0.017)
  portal(w, 1.73, y, 2.32, 0.72, trim)
  garage(w, 4.59, y + 0.26, 2.31, 0xb49a77, false)
  arch(w, 6.65, y + 0.18, 0.53, 1.84, 0.52, 0.024, trim, iron)
  entry(w, 6.65, y + 0.27, 0.88, 0xc3af91, true)
}

export function escapeStair(w: Wall, u: number, y: number, step: number, paint: number) {
  for (let i = 0; i < 2; i++) {
    const h = y + i * step
    w.ledge(paint, u, h, 2.13, 0.09, 1.13, 0.58)
    railing(w, u, h, 2.13, 1.12, paint)
    for (const x of [-0.92, 0.92]) w.b.rod(paint, w.pt(u + x, h - 0.7, 0.04), w.pt(u + x, h, 1.06), 0.045)
  }
  for (const x of [-0.23, 0.23]) w.ledge(paint, u + x, y + step / 2, 0.04, step + 1.5, 0.04, 1.18)
  for (let i = 0; i < 14; i++) w.ledge(paint, u, y - 0.58 + (i * (step + 1.18)) / 13, 0.45, 0.029, 0.035, 1.18)
}
// Warm buff bond and gray stone have fine horizontal joints. Use the neutral
// shared texture so the red brick diffuse cannot tint these bases.
export function courses(w: Wall, base: number, h: number, color: number, spacing = 0.093) {
  w.face('stucco', color, 0, base, w.len, h, 0.008, [0, 0, w.len / 3, h / 3])
  for (let y = base + 0.02; y < base + h; y += spacing)
    w.face('flat', color, 0, y, w.len, 0.012, 0.013, undefined, 0.44)
}
function creamBrick(w: Wall, lot: Building, parts: Part[], ring: Point[], near: boolean) {
  const paint = 0xd1c9b8,
    trim = 0x93634e,
    stone = 0xd2b489
  shell(w.b, parts, ring, lot.base - 3, 94.37, paint)
  for (const u of [1.88, 5.58]) {
    frontBay(w, parts, near, u, 3.53, 87.54, 94.45, paint, trim, 2)
    if (!near) continue
    light(w, u, 85.02, 1.35, 2.08, trim)
    for (const d of [-1.1, 1.1]) light(w, u + d, 85.02, 0.69, 2.08, trim)
  }
  if (!near) return
  const y = w.b.at(...point(w, 1.82, 0.08))
  courses(w, 81, 3.94, 0xffe4b9)
  w.ledge(trim, w.len / 2, 84.92, w.len, 0.09, 0.17, 0.07)
  arch(w, 1.86, y - 0.23, 1.55, 2.2, 0.27, 0.032, stone, iron)
  for (const x of [1.02, 2.69]) w.ledge(stone, x, y + 0.77, 0.25, 2.68, 0.23, 0.086)
  w.ledge(stone, 1.86, y + 2.44, 0.21, 0.42, 0.22, 0.086)
  bars(w, 1.86, y - 0.08, 1.42, 2.22, 0x848284)
  w.face('flat', 0x676260, 1.15, y - 0.31, 1.42, 1.16, 0.182)
  for (const x of [0.55, 3.11]) w.ledge(stone, x, y - 0.03, 0.51, 1.24, 0.23, 0.086)
  garage(w, 4.8, y + 0.31, 2.14, 0xc6ad89, false)
  entry(w, 6.63, y + 0.49, 0.91, 0xd7bc94)
  for (const x of [6.43, 6.63, 6.83]) w.face('flat', iron, x - 0.052, y + 2.03, 0.104, 0.45, 0.089)
}
function silverGate(w: Wall, lot: Building, parts: Part[], ring: Point[], near: boolean) {
  const paint = 0xc4bdb1,
    grey = 0xb2b2a9
  shell(w.b, parts, ring, lot.base - 3, 96.36, paint)
  for (const u of [2.31, 6.72]) {
    frontBay(w, parts, near, u, 3.29, 87.61, 98.16, grey, ivory, 3)
    if (near) for (const x of [-0.64, 0.64]) w.ledge(0x817b71, u + x, 87.51, 0.16, 0.21, 0.91, 0.43)
  }
  if (!near) return
  const y = w.b.at(...point(w, 7.02, 0.04))
  escapeStair(w, 4.5, 90.47, 3.27, 0xbababa)
  courses(w, 83, 4.59, 0xfff6de, 0.227)
  entry(w, 0.77, y - 0.72, 1.06, ivory, true)
  for (const x of [2.33, 3.46]) {
    light(w, x, y + 0.21, 1.03, 1.8, iron)
    bars(w, x, y + 0.21, 0.89, 1.8)
  }
  w.face('flat', 0x241e1c, 5.58, y - 0.53, 2.7, 2.97, 0.031)
  bars(w, 6.93, y - 0.31, 2.7, 2.67, 0xaeaaa9)
  w.ledge(iron, 6.93, y + 1.01, 0.067, 2.67, 0.08, 0.16)
}

// The Sproule Lane corner has a round bay wrapping the two street faces.
// It steps out above the first row of windows, clear of the garage.
function rotunda(b: Batch, parts: Part[], near: boolean) {
  const stone = 0xd5b698
  for (const [base, top, r, levels] of [
    [82.79, 85.96, 1.66, 1],
    [85.96, 93.15, 2.05, 2],
  ]) {
    const p: Point[] = Array.from({ length: 8 }, (_, j) => {
      const a = Math.PI * (0.405 - j * 0.187)
      return [-235.9 + Math.cos(a) * r, -196.2 + Math.sin(a) * r]
    })
    shell(b, parts, p, base, top, 0xefdac1)
    if (!near) continue
    for (let i = 0; i < p.length - 1; i++) {
      const w = new Wall(b, ...p[i], ...p[i + 1])
      if (i > 0 && i < 6)
        for (let j = 0; j < levels; j++) {
          light(w, w.len / 2, base + 0.54 + j * 3.31, w.len - 0.09, 2.02, stone)
        }
      for (const y of [base + 0.04, base + 0.29, top - 0.28, top - 0.08])
        w.ledge(stone, w.len / 2, y, w.len + 0.14, 0.13, 0.21, 0.06)
    }
  }
}
function sproule(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const paint = 0xf0dfca,
    stone = 0xd5b698
  const corner: Point = [-234.82, -197.2]
  const ring: Point[] = [corner, lot.p[24], lot.p[0], [-234.82, -171.02]]
  shell(b, parts, ring, lot.base - 3, 92.57, paint)
  const w = new Wall(b, ...corner, ...ring[1])
  const lane = new Wall(b, ...ring[3], ...corner)
  rotunda(b, parts, near)
  frontBay(w, parts, near, 7.9, 3.62, 86.25, 93.15, paint, stone, 2)
  for (const u of [1.97, 8.9, 13.22, 19.13]) {
    frontBay(lane, parts, near, u, 3.81, 86.27, 93.02, paint, stone, 2)
    if (!near) continue
    for (const [x, width] of [
      [u - 1.09, 0.63],
      [u, 1.4],
      [u + 1.09, 0.63],
    ]) {
      light(lane, x, 83.51, width, 1.99, stone)
      lane.face('flat', iron, x - width / 2, 81.92, width, 0.72, 0.031)
    }
  }
  if (!near) return
  for (const f of [w, lane]) {
    courses(f, 79, 3.83, 0xffebc3)
    f.ledge(stone, f.len / 2, 82.85, f.len, 0.14, 0.19, 0.06)
    f.ledge(stone, f.len / 2, 92.46, f.len, 0.19, 0.26, 0.071)
  }
  for (const x of [5.29, 16.02]) for (let i = 0; i < 3; i++) light(lane, x, 83.57 + i * 3.19, 1.03, 2.04, stone)
  for (let i = 0; i < 3; i++) light(w, 4.11, 83.52 + i * 3.19, 1.23, 2.03, stone)
  const y = b.at(...point(w, 2.61, 0.09)),
    step = b.at(...point(w, 7.87, 0.09))
  garage(w, 2.72, y, 2.29, 0xd2a791, false)
  w.ledge(stone, 2.72, y + 2.53, 2.66, 0.28, 0.31, 0.091)
  arch(w, 7.86, step - 0.43, 1.34, 3.07, 1.25, 0.049, stone, 0x201d1a)
  bars(w, 7.86, step, 2.57, 2.85, iron)
  w.face('flat', 0x3d3833, 6.55, step - 0.37, 2.62, 1.1, 0.189)
  for (const x of [6.4, 9.31]) {
    w.ledge(stone, x, step + 1.72, 0.23, 4.32, 0.26, 0.08)
    w.ledge(stone, x, step + 3.66, 0.38, 0.17, 0.38, 0.12)
  }
  w.ledge(stone, 7.86, step + 3.88, 0.33, 0.51, 0.37, 0.12)
  w.ledge(stone, 7.86, step + 4.27, 3.46, 0.16, 0.28, 0.1)
  escapeStair(w, 4.33, 86.48, 3.17, 0x999489)
}

function blueGarage(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const ring: Point[] = [...p.slice(0, 7), [-284.02, -169.03], [-284.02, -161.52], ...p.slice(13)]
  shell(b, parts, ring, lot.base - 3, 99.08, 0x777e89)
  const w = new Wall(b, ...ring[7], ...ring[8])
  for (const u of [1.84, 5.58]) frontBay(w, parts, near, u, 3.37, 89.36, 99.21, 0x6c798b, ivory, 3)
  if (!near) return
  const y = b.at(...point(w, 3.86, 0.09))
  courses(w, y - 0.34, 89.69 - y, 0x65696c, 0.109)
  garage(w, 6.12, y, 2.21, 0x175e9c, false)
  entry(w, 3.79, y, 1.05, 0x1a5991)
  w.face('flat', 0x29272d, 0.41, y - 0.26, 2.36, 2.65, 0.019)
  light(w, 1.61, y + 0.01, 1.05, 2.28, 0x77706c, 1, 0.79)
  w.ledge(0xbba87d, 2, y + 1, 0.051, 0.23, 0.11, 0.098)
  for (const x of [0.38, 2.82]) {
    w.ledge(iron, x, y + 1.78, 0.18, 0.42, 0.26, 0.13)
    for (const d of [-0.18, 0.18]) w.ledge(0xffd89d, x, y + 1.78 + d, 0.16, 0.052, 0.26, 0.16)
  }
  escapeStair(w, 3.76, 92.76, 3.11, 0x444444)
}
function awning(
  w: Wall,
  owned: MeshLambertMaterial[],
  start: number,
  width: number,
  y: number,
  paint: number,
  label: string,
  ink: string,
  stripe = false,
) {
  const n = stripe ? Math.ceil(width / 0.31) : 1
  for (let j = 0; j < n; j++) {
    const color = stripe && j % 2 ? 0xfaf3df : paint
    const l = start + (j * width) / n,
      r = l + width / n
    w.b.quad(
      'flat',
      color,
      w.pt(l, y + 0.34, 1.05),
      w.pt(r, y + 0.34, 1.05),
      w.pt(r, y + 0.84, 0.01),
      w.pt(l, y + 0.84, 0.01),
    )
    w.face('flat', color, l, y, r - l, 0.34, 1.05)
  }
  const textWidth = Math.min(width - 0.13, 0.225 * label.length)
  if (stripe) w.face('flat', paint, start + (width - textWidth) / 2 - 0.06, y, textWidth + 0.12, 0.34, 1.062)
  if (label) sign(w, owned, label, ink, start + width / 2, y + 0.039, textWidth, 0.27, 1.073)
}
function shopWindow(w: Wall, x: number, y: number, width: number, trim: number) {
  w.face('flat', trim, x - width / 2, y - 0.41, width, 2.94, 0.041)
  w.face('glass', 0xa8bccb, x - width / 2 + 0.11, y + 0.67, width - 0.22, 1.66, 0.057, cell(19))
  w.ledge(trim, x, y + 0.65, width, 0.078, 0.19, 0.136)
}
function clayCorner(b: Batch, lot: Building, parts: Part[], near: boolean, owned: MeshLambertMaterial[]) {
  const paint = 0x77837a,
    base = 0x324239,
    trim = 0xf6f0db,
    navy = 0x17334a
  const p: Point[] = [[-275.89, -197.33], [-283.42, -197.33], [-284.99, -195.74], [-284.99, -171.92], lot.p[19]]
  shell(b, parts, p, lot.base - 3, 96.76, paint)
  // The one-storey cafe continues almost to the next house.
  const extension: Point[] = [p[3], [-284.99, -169.06], [-277.21, -169.06], [-277.21, -172.04]]
  shell(b, parts, extension, lot.base - 3, 90.53, paint)
  const clay = new Wall(b, ...p[0], ...p[1])
  const door = new Wall(b, ...p[1], ...p[2])
  const w = new Wall(b, ...p[2], ...extension[1])
  for (const u of [1.57, 5.97]) frontBay(clay, parts, near, u, 3.04, 89.71, 96.97, paint, trim, 2)
  for (const u of [1.68, 6.68, 10.91, 14.88, 21.68]) frontBay(w, parts, near, u, 3.21, 89.71, 96.97, paint, trim, 2)
  if (!near) return
  const y = (f: Wall, u: number) => b.at(...point(f, u, 0.08))
  const shop = y(w, 3),
    entrance = y(w, 10.62),
    laundry = y(w, 14.61),
    cafe = y(w, 20.82),
    corner = y(door, 1.11)
  for (const f of [clay, door, w]) {
    const width = f === w ? 23.82 : f.len
    for (const h of [89.47, 89.64, 96.52, 96.68]) f.ledge(trim, width / 2, h, width + 0.15, 0.086, 0.32, 0.086)
    for (let i = 0; i < 24; i++) f.face('flat', 0x657068, 0, 89.83 + i * 0.272, width, 0.021, 0.016)
  }
  for (let i = 0; i < 2; i++) {
    light(w, 4.17, 90.48 + i * 3.41, 1.15, 1.99, trim)
    light(w, 12.9, 90.87 + i * 3.41, 0.85, 1.12, trim)
    light(w, 18.22, 90.48 + i * 3.41, 1.05, 1.99, trim)
    light(door, door.len / 2, 90.48 + i * 3.41, 1.43, 1.99, trim)
  }
  for (const x of [4.17, 18.22]) escapeStair(w, x, 90.04, 3.35, iron)
  clay.face('flat', base, 0, 83.32, clay.len, 2.94, 0.017)
  for (const x of [0.76, 1.93]) entry(clay, x, y(clay, x), 1.01, base)
  door.face('flat', base, 0, corner - 0.31, door.len, 89.43 - corner + 0.31, 0.013)
  light(door, door.len / 2, corner + 0.04, 1.54, 2.67, trim, 1, 0.78)
  for (const x of [2.01, 6.21]) shopWindow(w, x, shop, 3.97, base)
  awning(clay, owned, 4.54, 3.42, corner + 2.4, base, '', '#f1d89a')
  awning(door, owned, -0.45, door.len + 0.9, corner + 2.4, base, '1199', '#f1d89a')
  awning(w, owned, -0.44, 8.97, shop + 2.49, base, 'V J GROCERY', '#f1d89a')
  arch(w, 10.26, entrance - 0.18, 1.22, 2.31, 1.04, 0.031, trim, 0x393635)
  w.face('flat', trim, 9.112, entrance - 0.11, 2.296, 2.51, 0.038)
  light(w, 10.26, entrance + 0.03, 1.13, 2.14, iron, 2, 0.74)
  w.ledge(trim, 10.26, entrance + 2.24, 2.37, 0.17, 0.19, 0.089)
  w.ledge(0xbba87d, 10.7, entrance + 1, 0.051, 0.23, 0.11, 0.098)
  w.ledge(iron, 10.26, entrance + 2.91, 0.17, 0.29, 0.21, 0.14)
  w.ledge(trim, 10.26, entrance + 3.26, 2.5, 0.086, 0.18, 0.11)
  for (const side of [-0.87, 0.87]) light(w, 10.26 + side, entrance + 0.42, 0.48, 1.75, trim)
  shopWindow(w, 12.37, laundry, 1.52, navy)
  shopWindow(w, 15.49, laundry, 1.57, navy)
  light(w, 13.89, laundry + 0.02, 1.45, 2.29, navy, 2, 0.87)
  awning(w, owned, 11.53, 4.81, laundry + 2.38, navy, 'NOB SPRING CLEANERS', '#faf8ee')
  for (const x of [17.33, 20.52, 23.64, 25.64]) shopWindow(w, x, cafe, 1.96, navy)
  for (const x of [18.92, 22.11]) {
    const doorY = y(w, x)
    entry(w, x, doorY, 1.05, 0xb4916a)
    w.face('flat', iron, x - 0.415, doorY + 0.84, 0.83, 1.19, 0.08)
    for (const d of [-1, 1]) {
      for (const z of [0, 0.39, 0.78])
        w.b.rod(0xb4916a, w.pt(x - 0.398 * d, doorY + 0.87 + z, 0.1), w.pt(x + 0.398 * d, doorY + 1.24 + z, 0.1), 0.031)
    }
  }
  awning(w, owned, 16.34, w.len - 16.34, cafe + 2.34, navy, 'NOB HILL CAFE', '#f6f2db', true)
  w.ledge(trim, 25.22, 90.44, 2.89, 0.19, 0.34, 0.11)
}

export function clayAtTaylor(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  const { id, p } = lot
  if (id === '0015252' && p.length === 20 && p[0][0] === -276.32) {
    const parts: Part[] = []
    clayCorner(b, lot, parts, near, owned)
    return recordProfile(lot, parts)
  }
  if (id === '0057595' && p.length === 16 && p[0][0] === -271.41) {
    const parts: Part[] = []
    blueGarage(b, lot, parts, near)
    return recordProfile(lot, parts)
  }
  if (id === '0014401' && p.length === 25 && p[0][0] === -244.56) {
    const parts: Part[] = []
    sproule(b, lot, parts, near)
    return recordProfile(lot, parts)
  }
  const white = id === '0057607' && p.length === 11 && p[0][0] === -259.85
  const green = id === '0037550' && p.length === 17 && p[0][0] === -244.75
  const brick = id === '0037841' && p.length === 15 && p[0][0] === -252.38
  const silver = id === '0026963' && p.length === 9 && p[0][0] === -266.83
  if (!white && !green && !brick && !silver) return
  const ring = [p[0], ...p.slice(white ? 4 : silver ? 2 : 6)]
  const w = new Wall(b, ...ring[0], ...ring[1]),
    parts: Part[] = []
  if (white) whiteBays(w, lot, parts, ring, near)
  if (green) sage(w, lot, parts, ring, near)
  if (brick) creamBrick(w, lot, parts, ring, near)
  if (silver) silverGate(w, lot, parts, ring, near)
  return recordProfile(lot, parts)
}
