import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import {
  arch,
  bay,
  garage,
  iron,
  ivory,
  palm,
  panel,
  point,
  railing,
  ridge,
  shell,
  shrub,
  slate,
  volume,
  windowPane,
  type Part,
} from './houseDetails'
import { block, type Site } from './marquee'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type House = Site & { access?: Access; caps: Part[]; color: number; grade: number }
type Front = [
  firstX: number,
  vertices: number,
  start: number,
  end: number,
  rear: number,
  color: number,
  draw: (house: House) => void,
]
const terra = 0x994331,
  pink = 0xd9aca6,
  wine = 0x783236
// The pointed bays overhang the base. Use the street direction for the
// reference plane, not the long chord between the corners of a bay.
const plans = new Map<string, Front>([
  ['0022512', [-6850.73, 4, 0, 1, 102.47, 0x1d2431, shop]],
  ['0060003', [-6888.91, 9, 0, 2, 85.3, 0xe7ba6b, yellow]],
  ['0065657', [-6891.04, 10, 0, 2, 85.3, 0xcfb29e, brick]],
  ['0027625', [-6907.91, 12, 1, 5, 68.1, 0xe9e0ca, pointed]],
  ['0033365', [-6910.85, 12, 1, 6, 67.43, 0xe0d6d8, arcade]],
  ['0027597', [-6909.39, 11, 2, 5, 67.44, 0xeae8e4, timber]],
  ['0036114', [-6913.06, 13, 1, 6, 67.13, pink, rose]],
  ['0026234', [-6912.72, 13, 1, 6, 67.52, 0xb7cd9f, sage]],
  ['0032135', [-6914.99, 11, 1, 6, 67.18, 0xaaa9b3, gray]],
  ['0024546', [-6914.7, 9, 1, 4, 66.92, 0xddcdbd, buff]],
  ['0023857', [-6915.23, 14, 2, 7, 67.36, 0xd0cfc5, timber]],
  ['0032981', [-6919.06, 9, 1, 4, 67.18, 0xe4cfcb, tower]],
  ['0023669', [-6917.78, 13, 2, 7, 66.91, 0xe9dcc2, timber]],
])
const depth = 6.4
// Keep the overhead camera above every ridge, including the dormers.
// Only return the vertical walls for walking collisions.
function saddle(s: House, ...args: Parameters<typeof ridge>) {
  ridge(...args)
  const [f, l, r, eave, peak, run] = args
  s.caps.push(volume(f, (l + r) / 2, -run / 2, r - l, run, eave, peak))
}
function wing(
  s: House,
  l: number,
  r: number,
  v: number,
  eave: number,
  peak: number,
  across = false,
  tile = terra,
) {
  const { w, color, lot } = s
  block(s, l, r, -depth, v, lot.base - 1, eave, color)
  const f = panel(w, l, r, v)
  saddle(s, f, 0, r - l, eave, peak, depth + v, tile, color, across)
  return f
}

function glazing(
  w: Wall,
  u: number,
  y: number,
  half: number,
  h: number,
  rise: number,
  pointed = false,
  trim = ivory,
  out = 0.07,
) {
  arch(w, u, y, half, h, rise, out, trim, slate, pointed)
  for (const k of [-0.52, 0.52]) {
    const height = h + rise * (pointed ? 0.67 : 0.84)
    w.ledge(trim, u + half * k, y + height / 2, 0.072, height, 0.09, out + 0.04)
  }
  w.ledge(trim, u, y, half * 2 + 0.23, 0.11, 0.28, out + 0.09)
}

function chimney(s: House, x: number, z: number, top: number, stone = false) {
  const { w, color, grade } = s
  const half = stone ? 0.52 : 0.33
  block(s, x - half, x + half, z - 0.82, z, grade - 1, top, stone ? 0xcab7a9 : color)
  w.ledge(stone ? 0x9d877a : ivory, x, top, 2 * half + 0.12, 0.16, 0.96, z - 0.41)
  if (stone && s.near)
    for (let j = 0; j < 18; j++) {
      const side = j % 2 ? 1 : -1
      const tint = [0x907a6a, 0xe2d4bd, 0xb69479, 0x746760][j % 4]
      w.ledge(
        tint,
        x + side * (half - 0.1),
        grade + 1.7 + 0.34 * j,
        0.28 + 0.12 * Math.sin(j),
        0.31,
        0.18,
        z + 0.035,
      )
    }
}

// The doorway can face the street even when the stair runs sideways.
function entry(
  s: House,
  x: number,
  z: number,
  dir: -1 | 0 | 1,
  stair = 0xa54a39,
  trim = s.color,
  arched = true,
) {
  const { w, grade, near, access } = s
  const floor = grade + 2.54
  const landing = panel(w, x - 0.74, x + 0.74, z)
  block(s, x - 0.74, x + 0.74, z, z + 1.38, grade - 0.75, floor, s.color)
  if (access)
    access.colliders.push(access.walker.box(...landing.pt(0.74, floor - 0.08, 0.69), 1.48, 0.16, 1.38, w.yaw))
  const steps = dir
    ? new Wall(
        w.b,
        ...point(landing, 0.74 + dir * 0.74, dir > 0 ? 1.38 : 0),
        ...point(landing, 0.74 + dir * 0.74, dir > 0 ? 0 : 1.38),
      )
    : panel(landing, 0, 1.48, 1.38)
  portalSteps(steps, floor, dir ? 3.55 : 3.81, near, access, undefined, stair)
  if (dir) railing(landing, 0.74, floor, 1.48, 1.36)
  if (arched) arch(landing, 0.74, floor, 0.69, 1.9, 0.73, 0.055, trim, 0x433333)
  else landing.face('flat', iron, 0.04, floor, 1.4, 2.31, 0.04)
  landing.face('flat', trim === wine ? wine : 0x553d35, 0.25, floor, 0.98, 2.09, 0.072)
  windowPane(landing, 0.74, floor + 0.99, 0.72, 0.93, 2, 0.082, trim)
}

function hedge(s: House, a: number, b: number, z: number, h: number) {
  for (let x = a + 0.58; x < b; x += 1.05) shrub(s.w, x, z, h)
}
// The ten houses at 3010 to 3084 21st Avenue follow measurements on the 2016
// street photographs: metres along the front from its left end, and metres
// over the foot of the wall. The real yards stand higher over the street than
// the ground here, so each front is lifted until its ridge meets the laser
// survey.
type Spot = readonly [u: number, h: number]
type Head = 'round' | 'point' | 'scroll'
const clay = 0x845a50,
  white = 0xf1efe8,
  recess = 0x3c3432

const heads: Record<Head, readonly Spot[]> = {
  round: Array.from({ length: 17 }, (_, i): Spot => [-Math.cos((Math.PI * i) / 16), Math.sin((Math.PI * i) / 16)]),
  point: Array.from({ length: 17 }, (_, i): Spot => [i / 8 - 1, Math.sqrt(1 - Math.abs(i / 8 - 1))]),
  scroll: [
    [-1, 0.28],
    [-0.8, 0.5],
    [-0.66, 0.5],
    [-0.56, 0.84],
    [-0.28, 0.9],
    [0, 1],
    [0.28, 0.9],
    [0.56, 0.84],
    [0.66, 0.5],
    [0.8, 0.5],
    [1, 0.28],
  ],
}

function shade(c: number, k: number) {
  return [16, 8, 0].reduce((n, i) => n | (Math.round(((c >> i) & 255) * k) << i), 0)
}

// Flat opening under a curved head. The mapping may bend it around a turret.
function head(
  b: Batch,
  at: (du: number, h: number) => [number, number, number],
  half: number,
  foot: number,
  straight: number,
  rise: number,
  form: Head,
  paint: number,
) {
  const line = heads[form]
  for (let i = 1; i < line.length; i++) {
    const [a, h] = line[i - 1],
      [c, k] = line[i]
    const spring = foot + straight
    b.quad('flat', paint, at(a * half, foot), at(c * half, foot), at(c * half, spring + k * rise), at(a * half, spring + h * rise))
  }
}

function light(
  f: Wall,
  u: number,
  foot: number,
  half: number,
  straight: number,
  rise: number,
  form: Head,
  trim: number,
  columns: readonly number[],
  rows: readonly number[] = [],
  band = 0.1,
  out = 0.02,
) {
  const on = (v: number) => (du: number, h: number) => f.pt(u + du, h, v)
  head(f.b, on(out), half + band, foot, straight, rise + band, form, trim)
  head(f.b, on(out + 0.025), half, foot, straight, rise, form, slate)
  const line = heads[form]
  for (const du of columns) {
    const i = Math.max(
      1,
      line.findIndex(([x]) => x * half >= du),
    )
    const [a, h] = line[i - 1],
      [c, k] = line[i]
    const high = straight + rise * (h + ((k - h) * (du / half - a)) / (c - a || 1))
    f.ledge(trim, u + du, foot + high / 2, 0.08, high, 0.06, out + 0.05)
  }
  for (const h of rows) f.ledge(trim, u, foot + h, half * 2, 0.05, 0.05, out + 0.05)
  f.ledge(trim, u, foot, half * 2 + band * 2, 0.09, 0.16, out + 0.06)
}

// Casements side by side, each divided by fine bars that only read up close.
function casements(
  s: House,
  f: Wall,
  l: number,
  r: number,
  low: number,
  high: number,
  count: number,
  trim: number,
  grid: readonly [number, number] = [1, 1],
  gap = 0.1,
  out = 0.02,
) {
  f.face('flat', trim, l, low, r - l, high - low, out)
  const span = (r - l - gap * (count + 1)) / count
  for (let i = 0; i < count; i++) {
    const a = l + gap + i * (span + gap)
    f.face('flat', slate, a, low + 0.08, span, high - low - 0.16, out + 0.02)
    if (!s.near) continue
    for (let j = 1; j < grid[0]; j++) f.ledge(trim, a + (span * j) / grid[0], (low + high) / 2, 0.03, high - low - 0.1, 0.03, out + 0.03)
    for (let j = 1; j < grid[1]; j++) f.ledge(trim, a + span / 2, low + ((high - low) * j) / grid[1], span, 0.03, 0.03, out + 0.03)
  }
}

// Gable flush with its wall. The eaves may stand at different heights.
function facade(
  s: House,
  l: number,
  r: number,
  v: number,
  left: number,
  right: number,
  [at, peak]: Spot,
  tile = clay,
  foot = s.lot.base - 1,
  run = depth + v,
) {
  const { w, color, caps } = s
  const low = Math.min(left, right)
  block(s, l, r, v - run, v, foot, low, color)
  const p = (u: number, h: number, d = 0, over = 0) => w.pt(u, h, v - d + over)
  for (const d of [0, run]) {
    w.b.triangle('flat', color, p(l, low, d), p(r, low, d), p(at, peak, d))
    w.b.triangle('flat', color, p(l, low, d), p(at, peak, d), p(l, left, d))
    w.b.triangle('flat', color, p(r, low, d), p(r, right, d), p(at, peak, d))
  }
  w.b.quad('flat', color, p(l, low, run), p(l, low), p(l, left), p(l, left, run))
  w.b.quad('flat', color, p(r, low), p(r, low, run), p(r, right, run), p(r, right))
  const top = (u: number, h: number, d: number) => p(u, h + 0.05, d, d ? 0 : 0.14)
  w.b.quad('flat', tile, top(l, left, 0), top(at, peak, 0), top(at, peak, run), top(l, left, run))
  w.b.quad('flat', tile, top(at, peak, 0), top(r, right, 0), top(r, right, run), top(at, peak, run))
  for (const [u, h] of [
    [l, left],
    [r, right],
  ]) {
    w.b.rod(tile, top(u, h, 0), top(at, peak, 0), 0.17)
    w.b.rod(tile, top(u, h, 0), top(u, h, run), 0.15)
  }
  caps.push(volume(w, (l + r) / 2, v - run / 2, r - l, run, low, peak))
  return panel(w, 0, w.len, v)
}

// Round stair turret under a low tiled cone. The mapping puts openings on it.
function drum(s: House, x: number, v: number, radius: number, top: number, rise: number, tile = clay) {
  const { w, color, parts, caps, lot } = s
  const at = (r: number, h: number) => (i: number) =>
    w.pt(x - r * Math.cos((Math.PI * i) / 8), h, v + r * Math.sin((Math.PI * i) / 8))
  const wall = at(radius, top),
    eave = at(radius + 0.14, top)
  const ring = Array.from({ length: 16 }, (_, i) => wall(i))
  shell(
    w.b,
    parts,
    ring.map(([a, , c]): Point => [a, c]),
    lot.base - 1,
    top,
    color,
  )
  for (let i = 0; i < 16; i++) {
    w.b.triangle('flat', tile, eave(i), eave(i + 1), w.pt(x, top + rise, v))
    w.b.rod(tile, eave(i), eave(i + 1), 0.17)
  }
  caps.push(volume(w, x, v, radius * 1.4, radius * 1.4, top, top + rise))
  return (out: number) => (du: number, h: number) =>
    w.pt(x + (radius + out) * Math.sin(du / radius), h, v + (radius + out) * Math.cos(du / radius))
}

// Small railed shelf in front of a window or doorway.
function basket(f: Wall, l: number, r: number, foot: number, top: number, reach: number, paint: number, shelf = paint) {
  const at = (l + r) / 2
  f.ledge(shelf, at, foot - 0.06, r - l, 0.12, reach, reach / 2)
  for (const h of [foot + 0.07, top]) {
    f.ledge(paint, at, h, r - l, 0.045, 0.045, reach - 0.03)
    for (const u of [l, r]) f.ledge(paint, u, h, 0.045, 0.045, reach, reach / 2)
  }
  const count = Math.ceil((r - l) / 0.19)
  for (let j = 0; j <= count; j++) f.ledge(paint, l + ((r - l) * j) / count, (foot + top) / 2, 0.026, top - foot, 0.026, reach - 0.03)
}

// Stucco wall along the edge of a stair. Its top follows the steps.
function coping(s: House, v: number, line: readonly Spot[], low: number, paint = s.color) {
  const { w, parts } = s
  const p = (u: number, h: number, d: number) => w.pt(u, h, v - d)
  for (let i = 1; i < line.length; i++) {
    const [a, h] = line[i - 1],
      [b, k] = line[i]
    w.b.quad('flat', paint, p(a, low, 0), p(b, low, 0), p(b, k, 0), p(a, h, 0))
    w.b.quad('flat', paint, p(b, low, 0.18), p(a, low, 0.18), p(a, h, 0.18), p(b, k, 0.18))
    w.b.quad('flat', shade(paint, 0.94), p(a, h, 0), p(b, k, 0), p(b, k, 0.18), p(a, h, 0.18))
    parts.push(volume(w, (a + b) / 2, v - 0.09, b - a, 0.18, low, Math.min(h, k)))
  }
  const [[a, h]] = line,
    [b, k] = line[line.length - 1]
  w.b.quad('flat', paint, p(a, low, 0.18), p(a, low, 0), p(a, h, 0), p(a, h, 0.18))
  w.b.quad('flat', paint, p(b, low, 0), p(b, low, 0.18), p(b, k, 0.18), p(b, k, 0))
}

// Steps rise from the walk to a corner landing, turn, and climb along the
// front behind a wall to the door. Heights are over the foot of the house.
type Climb = {
  door: Spot
  back: number
  clear?: number
  out: number
  floor: number
  foot: Spot
  low: number
  tread: number
  wall: readonly Spot[]
  rail?: number
}
function climb(s: House, y: number, c: Climb) {
  const { w, near, access, grade } = s
  const [l, r] = c.door,
    [a, b] = c.foot
  const top = y + c.floor,
    low = y + c.low
  const box = (from: number, to: number, back: number, h: number) =>
    access?.colliders.push(
      access.walker.box(...w.pt((from + to) / 2, h - 0.08, (back + c.out) / 2), to - from, 0.16, c.out - back, w.yaw),
    )
  block(s, l, r, c.back, c.out, grade - 0.75, top, s.color)
  box(l, r, c.clear ?? c.back, top)
  const up = a > l
  const flight = up
    ? new Wall(w.b, ...point(w, r, c.out), ...point(w, r, c.back))
    : new Wall(w.b, ...point(w, l, c.back), ...point(w, l, c.out))
  portalSteps(flight, top, up ? a - r : l - b, near, access, [], c.tread, low)
  block(s, a, b, c.back, c.out, grade - 0.75, low, c.tread)
  box(a, b, c.back, low)
  const drop = low - w.b.at(...point(w, (a + b) / 2, c.out + 1.2))
  portalSteps(panel(w, a, b, c.out), low, Math.max(2, Math.round(drop / 0.17)) * 0.28, near, access, [], c.tread)
  coping(
    s,
    c.out + 0.09,
    c.wall.map(([u, h]): Spot => [u, y + h]),
    grade - 0.75,
  )
  if (c.rail === undefined) return
  for (let i = 1; i < c.wall.length; i++) {
    const [p, h] = c.wall[i - 1],
      [q, k] = c.wall[i]
    for (const up of [0.12, 0.86]) w.b.rod(c.rail, w.pt(p, y + h + up, c.out), w.pt(q, y + k + up, c.out), 0.05)
    const count = Math.max(1, Math.round((q - p) / 0.24))
    for (let j = 0; j <= count; j++) {
      const t = j / count
      w.b.post(c.rail, ...w.pt(p + (q - p) * t, y + h + (k - h) * t, c.out), 0.86, 0.03)
    }
  }
}

// Plastered chimney breast with rough stones set along both edges.
function breast(s: House, l: number, r: number, v: number, top: number) {
  const { w, grade, color } = s
  block(s, l, r, v - 0.8, v, grade - 1, top, color)
  const f = panel(w, l, r, v)
  const tones = [0x8d8378, 0xb9ab99, 0xa2907e, 0x756e68, 0xc9bda9]
  for (let j = 0, h = grade + 0.1; h < top - 0.1; j++) {
    const tall = 0.24 + 0.1 * Math.abs(Math.sin(j * 1.7))
    const half = j % 2 ? 0.36 + 0.07 * Math.sin(j * 2.3) : 0.21
    for (const u of j % 3 === 2 ? [half / 2] : [half / 2, f.len - half / 2])
      f.ledge(tones[(j * 3 + (u > f.len / 2 ? 2 : 0)) % 5], u, h + tall / 2, half, tall - 0.03, 0.1, 0.03)
    h += tall
  }
  f.ledge(0xa59a8d, f.len / 2, top, f.len + 0.16, 0.16, 0.9, -0.4)
}

// Run of roof tiles over a shoulder of the wall.
function tiles(f: Wall, a: Spot, b: Spot, tile = clay) {
  f.b.rod(tile, f.pt(...a, 0.1), f.pt(...b, 0.1), 0.24)
  f.b.rod(tile, f.pt(a[0], a[1] - 0.12, 0.2), f.pt(b[0], b[1] - 0.12, 0.2), 0.16)
}

function doorway(f: Wall, u: number, floor: number, width: number, height: number, leaf = 0x5b4036) {
  f.face('flat', recess, u - width / 2, floor, width, height, 0.02)
  f.face('flat', leaf, u - width / 2 + 0.08, floor, width - 0.16, height - 0.08, 0.04)
}

function shop(s: House) {
  const { w, lot, parts, grade: y, color } = s
  const cap = 102.47,
    span = w.len
  // The white band has three separate dark openings. Recess the shop glazing
  // under the canopy and leave the taller dark end pilasters at the street.
  shell(w.b, parts, [point(w, 0, -0.56), point(w, span, -0.56), ...lot.p.slice(2)], y - 0.85, cap, color)
  const rear = panel(w, 0, span, -0.56)
  for (let j = 0; j < 5; j++)
    windowPane(rear, (span * (j + 0.5)) / 5, y - 0.13, span / 5 - 0.14, 2.93, (j % 2) + 1, 0.02, iron)
  for (const x of [0.26, span - 0.26]) block(s, x - 0.26, x + 0.26, -0.56, 0.08, y - 0.85, cap + 0.44, color)
  block(s, 0.52, span - 0.52, -0.56, 0, y + 3.05, cap, color)
  w.ledge(0x191b20, span / 2, y + 3.09, span + 0.32, 0.19, 1.46, 0.49)
  w.face('flat', 0xe0dace, 0.59, y + 3.33, span - 1.18, 1.44, 0.024)
  for (const u of [-1.76, 0, 1.76]) windowPane(w, span / 2 + u, y + 3.53, 1.02, 1.06, 1, 0.058, 0x1b1f27)
  const side = new Wall(w.b, ...point(w, span, -0.56), ...lot.p[2])
  side.face('flat', ivory, 0, y + 3.33, 2.61, 1.44, 0.024)
  windowPane(side, 1.28, y + 3.53, 1.38, 1.06, 1, 0.058, color)
  const section = (side.len - 3.12) / 3
  for (let j = 0; j < 3; j++) {
    const left = 3.12 + j * section
    side.face('flat', ivory, left, y - 0.85, section - 0.58, 5.62, 0.024)
    for (let i = 0; i < 3; i++) {
      const u = left + ((section - 0.58) * (i + 0.5)) / 3
      windowPane(side, u, y + 2.94, 1.02, 1.51, 1, 0.055, color)
      if (j < 2) windowPane(side, u, y + 0.49, 1.02, 1.34, 1, 0.055, color)
    }
  }
  for (const face of [w, side]) {
    const count = Math.round((face.len - 1.04) / 0.5)
    const step = (face.len - 1.04) / count
    for (let j = 0; j < count; j++) {
      const l = 0.52 + step * j
      w.b.triangle('flat', color, face.pt(l, cap), face.pt(l + step, cap), face.pt(l + step / 2, cap + 0.28))
    }
  }
}

function yellow(s: House) {
  const { w, grade: y, color } = s
  const tile = 0x625854
  const f = wing(s, 0, 6.48, -0.66, 84.69, 86.76, true, tile)
  wing(s, 6.48, w.len, -4.53, 84.56, 85.63, true, tile)
  garage(f, 3.25, y, 2.63, 0x934334, true)
  // Projecting pointed room on paired corbels over the garage.
  const g = panel(w, 1.24, 5.28, 0)
  block(s, 1.24, 5.28, -0.66, 0, y + 2.61, y + 3.46, color)
  saddle(s, g, -0.46, 4.5, y + 3.46, 87.43, 3.52, tile, color, false, 0.12)
  for (const u of [1.41, 1.68, 4.85, 5.12]) w.ledge(color, u, y + 2.42, 0.19, 0.68, 0.6, -0.34)
  glazing(g, 2.02, y + 2.87, 0.94, 1.09, 1.54, true, ivory, 0.18)
  for (const i of [-1, 0, 1]) g.ledge(ivory, 2.02, y + 3.96 + i * 0.51, 1.69, 0.04, 0.06, 0.24)
  chimney(s, 0.57, -2.26, 86.94)
  entry(s, 7.23, -4.53, 0, 0x814734, color, false)
  hedge(s, 0, 1.62, 0.82, 0.62)
  hedge(s, 4.87, 6.35, 0.82, 0.66)
}

function brick(s: House) {
  const { w, grade: y } = s
  const tile = 0x876854
  const f = wing(s, 0, 6.32, -1.26, 84.97, 86.72, true, tile)
  wing(s, 6.32, w.len, -4.3, 84.6, 85.54, true, tile)
  f.face('flat', 0x8b5547, 0, y - 0.51, f.len, 3.1, 0.024)
  if (s.near)
    for (let k = 0; k < 20; k++) f.ledge(0xc6aa94, f.len / 2, y + 0.13 * k, f.len, 0.015, 0.03, 0.046)
  garage(panel(f, 0, f.len, 0.06), 3.17, y, 2.35, 0xccc6b9, false)
  const g = bay(
    w,
    [
      [1.51, -1.26],
      [2.17, -0.02],
      [4.12, -0.02],
      [4.8, -1.26],
    ],
    y + 2.54,
    84.99,
    s.color,
    s.parts,
  )
  for (let j = 0; j < 3; j++) {
    const a = g[j]
    windowPane(a, a.len / 2, y + 3.17, a.len - 0.15, 2.06, 1, 0.032, wine)
    a.ledge(wine, a.len / 2, y + 2.63, a.len + 0.02, 0.2, 0.21, 0.05)
  }
  saddle(s, w, 1.42, 4.92, 84.99, 86.87, 3.14, tile, 0xa58163, false, 0.15)
  f.ledge(wine, 3.16, 84.93, 6.32, 0.17, 0.18, 0.08)
  for (const u of [0.15, 1.46, 4.83, 6.15]) {
    f.ledge(wine, u, y + 4, 0.15, 2.91, 0.18, 0.07)
    if (u < 1 || u > 6)
      w.b.rod(wine, f.pt(u, y + 4.23, 0.09), f.pt(u < 1 ? 1.44 : 4.85, 84.94, 0.09), 0.15, 'matte', 'box')
  }
  chimney(s, 1.38, -2.84, 87.34)
  entry(s, 7.01, -4.3, 0, 0x884735, wine, false)
  hedge(s, 0, 1.86, 0.4, 1.09)
}

function pointed(s: House) {
  const { w, color } = s
  const y = s.grade + 0.5
  const f = facade(s, 0, 5.28, 0, y + 5.92, y + 5.4, [2.82, y + 7.03])
  head(f.b, (du, h) => f.pt(2.85 + du, h, 0.012), 1.42, y + 2.74, 1.5, 1.85, 'point', shade(color, 0.87))
  light(f, 2.87, y + 2.74, 1.05, 1.35, 1.5, 'point', white, [-0.52, 0.52], [], 0.15)
  for (const u of [2.35, 3.39]) f.ledge(white, u, y + 3.75, 0.17, 2, 0.1, 0.1)
  basket(f, 1.18, 4.83, y + 2.82, y + 3.59, 0.6, white)
  casements(s, f, 2.03, 3.71, y + 1.15, y + 2.1, 1, white, [6, 1])
  chimney(s, 0.5, -0.9, y + 7.35)
  const on = drum(s, 6.2, -2, 1.02, y + 6.6, 0.32)
  head(w.b, on(0.02), 0.62, y + 2.15, 1.85, 0.62, 'round', recess)
  head(w.b, on(0.04), 0.4, y + 2.15, 1.7, 0.4, 'round', 0x58433b)
  wing(s, 5.28, w.len, -2.29, y + 5.65, y + 6.7, true, clay)
  const side = panel(w, 0, w.len, -2.29)
  casements(s, side, 7.93, 9.56, y + 3.4, y + 4.86, 2, white, [2, 2], 0.13)
  side.ledge(white, 8.75, y + 4.97, 1.95, 0.17, 0.2, 0.08)
  side.ledge(white, 8.95, y + 2.66, 3.3, 0.24, 0.08, 0.03)
  climb(s, y, {
    door: [5.28, 7.25],
    back: -2.29,
    clear: -0.98,
    out: 0.05,
    floor: 2.15,
    foot: [9.2, w.len],
    low: 0.65,
    tread: 0xa4503f,
    wall: [
      [5.28, 2.85],
      [7.39, 2.86],
      [8.29, 2.26],
      [8.8, 1.75],
      [9.2, 1.15],
    ],
  })
  hedge(s, 0.1, 2.1, 1.1, 1.1)
  hedge(s, 5.1, 8.3, 0.85, 1.15)
}

function arcade(s: House) {
  const { w, parts } = s
  const y = s.grade + 0.42
  const f = facade(s, 0, 4.47, -3.11, y + 6.5, y + 6.1, [2.7, y + 7.7])
  f.ledge(0x86483f, 2.25, y + 2.83, 3.5, 0.15, 0.14, 0.04)
  head(f.b, (du, h) => f.pt(2.7 + du, h, 0.02), 1.2, y + 2.9, 2.1, 1.2, 'scroll', shade(s.color, 1.06))
  light(f, 2.7, y + 2.9, 0.86, 2.05, 0.95, 'scroll', wine, [-0.3, 0.3], [1, 2], 0.1, 0.05)
  basket(f, 1.6, 3.8, y + 2.95, y + 3.5, 0.24, iron)
  chimney(s, 0.24, -3.02, y + 6.95)
  wing(s, 4.47, w.len, -1.23, y + 5.43, y + 6.55, true, clay)
  // The porch is entered from the side and looks out through a wider arch.
  const porch = new Wall(w.b, ...point(w, 4.47, -3.11), ...point(w, 4.47, -1.23))
  head(w.b, (du, h) => porch.pt(1.25 + du, h, 0.03), 0.42, y + 2.5, 1.65, 0.42, 'round', recess)
  const b = panel(w, 0, w.len, -1.23)
  head(w.b, (du, h) => b.pt(5.42 + du, h, 0.03), 0.54, y + 2.6, 1.65, 0.54, 'round', recess)
  basket(b, 4.9, 5.94, y + 2.66, y + 3.35, 0.14, iron)
  // Timbered bay under the tail of the main roof.
  const bays = bay(
    w,
    [
      [6.25, -1.23],
      [6.25, 0],
      [10.34, 0],
      [10.34, -1.23],
    ],
    y + 2.2,
    y + 4.8,
    white,
    parts,
  )
  for (const a of bays) {
    const count = a.len > 2 ? 3 : 1
    casements(s, a, 0.05, a.len - 0.05, y + 3.1, y + 4.45, count, wine, count > 1 ? [3, 3] : [2, 3], 0.13)
    for (const h of [2.28, 4.6]) a.ledge(wine, a.len / 2, y + h, a.len + 0.08, 0.16, 0.14, 0.05)
    for (let i = 0; i <= count; i++) a.ledge(wine, 0.07 + ((a.len - 0.14) * i) / count, y + 2.7, 0.13, 0.8, 0.1, 0.03)
  }
  w.b.quad('flat', clay, w.pt(6.15, y + 4.82, 0.16), w.pt(10.42, y + 4.82, 0.16), w.pt(10.42, y + 5.5, -1.23), w.pt(6.15, y + 5.5, -1.23))
  w.b.rod(clay, w.pt(6.15, y + 4.82, 0.16), w.pt(10.42, y + 4.82, 0.16), 0.16)
  for (const u of [6.25, 10.34]) w.b.triangle('flat', s.color, w.pt(u, y + 4.8, 0), w.pt(u, y + 4.8, -1.23), w.pt(u, y + 5.5, -1.23))
  casements(s, b, 7.5, 8.7, y + 0.75, y + 1.7, 2, wine)
  for (const u of [7.2, 9]) b.ledge(0x4f2f31, u, y + 1.22, 0.5, 1.05, 0.06, 0.04)
  climb(s, y, {
    door: [3.42, 4.47],
    back: -3.11,
    out: -1.35,
    floor: 2.5,
    foot: [0.38, 1.6],
    low: 1,
    tread: 0x9a5a4c,
    wall: [
      [1.6, 1.25],
      [1.98, 1.3],
      [3, 2.1],
      [4.47, 3.25],
    ],
  })
  block(s, 0.1, 0.38, -3.11, -2.2, s.grade - 0.75, y + 2, s.color)
  block(s, 0.1, 0.38, -2.2, -1.1, s.grade - 0.75, y + 1.3, s.color)
  hedge(s, 2.4, 9.93, 0.93, 0.77)
  hedge(s, 2.9, 7.3, 0.1, 2.3)
}

// Three relatives of the same plan. Each has its own finish, and the last one
// closes the porch with a window.
function timber(s: House) {
  const { w, lot } = s
  const red = lot.id === '0027597',
    gold = lot.id === '0023669'
  const y = s.grade + (red ? 0.5 : 0.7)
  const trim = red ? wine : gold ? 0xb98350 : 0x8b8a82
  const frame = gold ? white : red ? wine : 0x7d7e7b
  const tile = red ? 0x6e4444 : gold ? 0x626b60 : 0x55575a
  const x = red ? 3.95 : gold ? 3.45 : 3.85
  const end = red ? 6.45 : 6.56,
    back = red ? -1.78 : gold ? -3.15 : -3
  const foot = red ? 2.5 : 2.42,
    eave = red ? 5.95 : gold ? 5.9 : 6,
    peak = red ? 7.55 : gold ? 7.2 : 7.5
  // Main roof along the street, with the gabled room thrown out in front.
  block(s, 0, x, -depth, -1.26, lot.base - 1, y + foot, s.color)
  wing(s, x * 0.5, end, -1.26, y + 5.5, y + peak - 0.1, true, tile)
  facade(s, 0, x, 0, y + eave, y + eave, [x / 2, y + peak], tile, y + foot)
  const front = panel(w, 0, x, 0)
  w.b.quad('flat', shade(s.color, 0.8), w.pt(0, y + foot, -1.26), w.pt(x, y + foot, -1.26), w.pt(x, y + foot, 0), w.pt(0, y + foot, 0))
  const [low, high]: [Spot, Spot] = red
    ? [
        [3.4, 4.85],
        [4.98, 5.82],
      ]
    : [
        [3.36, 4.8],
        [4.92, 5.76],
      ]
  for (const [[a, b], rows] of [
    [low, 4],
    [high, 2],
  ] as const)
    casements(s, front, 0.16, x - 0.16, y + a, y + b, 3, frame, [3, rows], gold ? 0.16 : 0.15)
  for (const u of gold ? [0.08, x / 3, (x * 2) / 3, x - 0.08] : [0.08, x - 0.08]) front.ledge(trim, u, y + (foot + eave) / 2, 0.16, eave - foot, 0.1, 0.06)
  for (const h of [foot + 0.07, low[0] - 0.09, low[1] + 0.06, eave]) front.ledge(trim, x / 2, y + h, x + 0.04, 0.15, 0.12, 0.06)
  if (!red && !gold) for (const u of [x / 3, (x * 2) / 3]) front.ledge(trim, u, y + 2.9, 0.1, 0.8, 0.06, 0.04)
  // Three quatrefoils fill the panels of the gold house.
  const quatrefoil = (g: Wall, u: number, h: number, size: number) => {
    for (const [a, b] of [
      [-0.5, 0],
      [0.5, 0],
      [0, 0.42],
      [0, -0.42],
    ])
      for (let i = 0; i < 10; i++) {
        const at = (k: number) => g.pt(u + size * (a + 0.52 * Math.cos((Math.PI * k) / 5)), y + h + size * (b + 0.5 * Math.sin((Math.PI * k) / 5)), 0.045)
        g.b.triangle('flat', s.color, g.pt(u + size * a, y + h + size * b, 0.045), at(i), at(i + 1))
      }
  }
  if (gold) {
    front.face('flat', trim, 0.1, y + 2.55, x - 0.2, 0.75, 0.03)
    for (const k of [1, 3, 5]) quatrefoil(front, (x * k) / 6, 2.92, 0.3)
  }
  // Gable timbers and the louvred vent.
  for (const k of [-1, 1]) w.b.rod(trim, front.pt(x / 2 + (k * x) / 2, y + eave, 0.16), front.pt(x / 2, y + peak, 0.16), 0.15, 'matte', 'box')
  for (const u of [x * 0.3, x * 0.7]) front.ledge(trim, u, y + eave + (peak - eave) * 0.28, 0.12, (peak - eave) * 0.56, 0.08, 0.05)
  front.ledge(0x3d3735, x / 2, y + peak - 0.62, 0.24, 0.5, 0.06, 0.05)
  for (const u of gold ? [0.15, x / 3, (x * 2) / 3, x - 0.15] : [0.15, x * 0.38, x * 0.62, x - 0.15]) {
    w.ledge(trim, u, y + foot - 0.1, 0.15, 0.2, 1.1, -0.55)
    if (gold) w.b.rod(trim, w.pt(u, y + foot - 0.15, -0.15), w.pt(u, y + foot - 1.2, -1.2), 0.15, 'matte', 'box')
  }
  const lower = panel(w, 0, w.len, -1.26)
  const at = gold ? 1.63 : x / 2 + 0.3
  casements(s, lower, at - 0.3, at + 0.3, y + 1.28, y + 2.25, 1, trim, [2, 3], 0.08)
  breast(s, x, x + (red ? 1.05 : gold ? 1.05 : 0.75), -0.3, y + (red ? 7.5 : 7.15))
  const side = wing(s, end, w.len, back, y + (red ? 4.6 : gold ? 5.27 : 5), y + (gold ? 7.1 : 6.9), true, tile)
  // Cross gable on the recessed wing.
  const [a, b, top] = red ? [7.95, 10.2, 6.5] : gold ? [7.3, 9.45, 7.05] : [8.5, 10.45, 6.75]
  const base = red ? 4.6 : gold ? 5.27 : 5
  const g = facade(s, a, b, back + 0.1, y + base, y + base, [(a + b) / 2, y + top], tile, y + base - 0.4, 2.2)
  for (const k of [-1, 1]) w.b.rod(trim, g.pt((a + b) / 2 + (k * (b - a)) / 2, y + base, 0.16), g.pt((a + b) / 2, y + top, 0.16), 0.13, 'matte', 'box')
  g.ledge(trim, (a + b) / 2, y + base, b - a, 0.14, 0.1, 0.06)
  if (gold) {
    const mid = (a + b) / 2
    w.b.quad('flat', trim, g.pt(mid - 1.02, y + base + 0.05, 0.02), g.pt(mid + 1.02, y + base + 0.05, 0.02), g.pt(mid + 0.56, y + base + 0.84, 0.02), g.pt(mid - 0.56, y + base + 0.84, 0.02))
    for (const k of [-0.43, 0.43]) quatrefoil(g, mid + k, base + 0.44, 0.25)
  }
  else {
    for (const k of [-0.3, 0.3]) g.ledge(trim, (a + b) / 2 + k * (b - a) * 0.6, y + base + 0.5, 0.1, 0.9, 0.08, 0.05)
    g.ledge(trim, (a + b) / 2, y + base + 0.72, (b - a) * 0.6, 0.1, 0.08, 0.05)
  }
  g.b.rod(trim, g.pt((a + b) / 2, y + top, 0.1), g.pt((a + b) / 2, y + top + 0.5, 0.1), 0.06)
  const wall = panel(w, 0, w.len, back)
  if (red) casements(s, wall, 8.6, 9.5, y + 3.15, y + 4.5, 1, trim, [2, 4], 0.14)
  else casements(s, wall, gold ? 7.66 : 8.8, gold ? 9.34 : 10.25, y + 3.38, y + 4.84, 2, frame, [3, 4], 0.14)
  // Lean-to over the porch between the chimney and the wing.
  const open = x + (red ? 1.05 : gold ? 1.05 : 0.75)
  const edge = gold ? end : end + 0.5,
    out = gold ? -0.8 : 0.05
  w.b.quad('flat', tile, w.pt(open, y + 5.05, out), w.pt(edge, y + 5.05, out), w.pt(edge, y + 5.95, -1.9), w.pt(open, y + 5.95, -1.9))
  w.b.rod(trim, w.pt(open, y + 5, out), w.pt(edge, y + 5, out), 0.16, 'matte', 'box')
  if (gold) {
    block(s, open, end, -1.26, -0.95, y + 2.4, y + 5.1, s.color)
    const glass = panel(w, 0, w.len, -0.95)
    casements(s, glass, 4.75, 6.3, y + 3.47, y + 4.82, 2, white, [3, 4], 0.1)
    glass.ledge(trim, 5.52, y + 3.35, 1.9, 0.16, 0.12, 0.05)
    const hall = new Wall(w.b, ...point(w, end, -1.05), ...point(w, end, back))
    doorway(hall, 1.2, y + 2.4, 0.95, 2.1)
  } else {
    w.b.post(trim, ...w.pt(end + 0.35, y + 2.45, -0.12), 2.55, 0.17, 'matte')
    for (const k of [-1, 1]) w.b.rod(trim, w.pt(end + 0.35, y + 4.2, -0.12), w.pt(end + 0.35 + k * 0.6, y + 4.95, -0.12), 0.13, 'matte', 'box')
    doorway(lower, (open + end) / 2 + 0.2, y + 2.45, 1, 2.15, red ? 0x6c3336 : 0x5b4f46)
  }
  climb(s, y, {
    door: [open, end + 0.55],
    back,
    clear: gold ? -0.95 : -1.26,
    out: 0.12,
    floor: gold ? 2.4 : 2.45,
    foot: [9.2, w.len],
    low: gold ? 0.95 : 0.85,
    tread: red ? 0xb3aca0 : 0xa79d90,
    wall: [
      [open, gold ? 2.45 : 2.5],
      [end + 0.55, gold ? 2.45 : 2.5],
      [9.2, 0.95],
    ],
    rail: iron,
  })
  // Rubble cheeks at the foot of the steps.
  for (let j = 0; j < 7; j++) {
    const high = 0.35 + j * 0.13
    w.ledge([0xa99d8b, 0x8d8378, 0xc4b8a4][j % 3], 7 + j * 0.34, s.grade + high / 2 - 0.2, 0.33, high + 0.4, 0.26, 0.24)
  }
  for (let j = 0; j < 4; j++) {
    const high = y + 1.15 - j * 0.3 - s.grade
    w.ledge([0x8d8378, 0xc4b8a4, 0xa99d8b][j % 3], 9.1, s.grade + high / 2 - 0.2, 0.24, high + 0.4, 0.36, 0.3 + j * 0.37)
  }
  if (red) {
    shrub(w, 4.58, 1.14, 1.9)
    shrub(w, 0.5, 0.5, 1.2)
  } else {
    hedge(s, 0.2, gold ? 1.9 : 4.96, 1.18, gold ? 1.1 : 1.75)
    if (gold) {
      hedge(s, 3.1, 5.3, 1.1, 2.6)
      hedge(s, 7.2, 9.1, 1.1, 2.4)
    } else shrub(w, 8.6, 1.38, 2.3)
  }
  side.ledge(trim, side.len / 2, y + 2.95, side.len, 0.1, 0.06, 0.03)
}

function rose(s: House) {
  const { w } = s
  const y = s.grade + 0.3
  const f = facade(s, 0, 4.5, -2, y + 5.9, y + 5.85, [2.25, y + 7.05])
  light(f, 2.02, y + 3.2, 1.08, 1.2, 1.08, 'round', white, [-0.5, 0.5], [], 0.13)
  basket(f, 0.55, 3.4, y + 3.05, y + 3.72, 0.3, white)
  tiles(f, [3.3, y + 5.02], [4.5, y + 5.28])
  tiles(f, [0, y + 4.55], [0.66, y + 5.02])
  const b = wing(s, 6.28, w.len, 0, y + 5.6, y + 6.3, true, clay)
  garage(b, b.len / 2, w.b.at(...point(b, 2, 0.05)), 2.78, white, false)
  light(w, 8.3, y + 2.98, 0.93, 1.15, 0.95, 'round', white, [-0.42, 0.42], [], 0.13)
  basket(w, 7.1, 9.42, y + 2.88, y + 3.65, 0.3, white)
  const on = drum(s, 5.38, -1.72, 0.95, y + 6.35, 0.45)
  head(w.b, on(0.02), 0.52, y + 2.6, 1.8, 0.52, 'round', recess)
  const sill = panel(w, 4.7, 6.06, -0.82)
  basket(sill, 0, sill.len, y + 2.72, y + 3.38, 0.3, white, 0x9a4a42)
  climb(s, y, {
    door: [3.45, 4.5],
    back: -2,
    out: -0.5,
    floor: 2.6,
    foot: [0.15, 1.4],
    low: 1.05,
    tread: 0x9a5148,
    wall: [
      [1.4, 1.35],
      [1.9, 1.5],
      [3.1, 2.75],
      [4.5, 3.1],
    ],
  })
  hedge(s, 1.7, 6.1, 0.9, 2.5)
  for (const u of [6.5, 10.05]) shrub(w, u, 0.62, 1.7)
}

function sage(s: House) {
  const { w, parts, color } = s
  const y = s.grade + 0.55
  const olive = 0xa0a48c
  const f = facade(s, 0, 6.73, -0.86, y + 6, y + 4.6, [2.7, y + 6.87])
  wing(s, 6.73, w.len, -2.56, y + 5.1, y + 6.15, true, clay)
  const plan: Point[] = [
    [0.74, -0.86],
    [1.35, 0],
    [3.12, 0],
    [4, -0.86],
  ]
  const g = bay(w, plan, y + 2.15, y + 5.2, color, parts)
  for (const b of g) {
    casements(s, b, 0.08, b.len - 0.08, y + 3.2, y + 4.9, 1, olive, [1, 1], 0.16)
    for (const h of [2.2, 3.08, 5.08]) b.ledge(olive, b.len / 2, y + h, b.len + 0.1, 0.18, 0.2, 0.05)
    b.face('flat', olive, 0.12, y + 2.42, b.len - 0.24, 0.5, 0.02)
    b.face('flat', shade(color, 1.05), 0.22, y + 2.5, b.len - 0.44, 0.34, 0.035)
  }
  for (let i = 0; i < 3; i++) {
    const [[a, c], [d, e]] = [plan[i], plan[i + 1]]
    const inner = (u: number) => 1.05 + ((u - 0.74) / 3.26) * 2.6
    w.b.quad('flat', clay, w.pt(a, y + 5.2, c + 0.12), w.pt(d, y + 5.2, e + 0.12), w.pt(inner(d), y + 5.62, -0.82), w.pt(inner(a), y + 5.62, -0.82))
    w.b.rod(clay, w.pt(a, y + 5.2, c + 0.12), w.pt(d, y + 5.2, e + 0.12), 0.16)
  }
  head(w.b, (du, h) => f.pt(5.55 + du, h, 0.02), 0.72, y + 2.3, 1.72, 0.72, 'round', olive)
  head(w.b, (du, h) => f.pt(5.55 + du, h, 0.04), 0.54, y + 2.3, 1.72, 0.54, 'round', recess)
  // Bowed stucco balcony below the arch.
  for (let i = 0; i < 10; i++) {
    const at = (k: number, h: number) => f.pt(5.55 - 0.64 * Math.cos((Math.PI * k) / 10), h, 0.5 * Math.sin((Math.PI * k) / 10))
    w.b.quad('flat', shade(color, 1.05), at(i, y + 2.3), at(i + 1, y + 2.3), at(i + 1, y + 3), at(i, y + 3))
    for (const h of [2.3, 3]) w.b.rod(olive, at(i, y + h), at(i + 1, y + h), 0.1)
  }
  const side = panel(w, 0, w.len, -2.56)
  casements(s, side, 7.45, 9.65, y + 2.88, y + 4.27, 3, olive, [1, 1], 0.13)
  side.ledge(olive, 8.55, y + 4.35, 2.4, 0.14, 0.14, 0.05)
  doorway(new Wall(w.b, ...point(w, 6.73, -0.9), ...point(w, 6.73, -2.56)), 0.9, y + 2.1, 0.95, 2.1)
  climb(s, y, {
    door: [6.73, 7.78],
    back: -2.56,
    out: -0.6,
    floor: 2.1,
    foot: [9.08, w.len],
    low: 0.95,
    tread: 0xa34a3c,
    wall: [
      [6.73, 2.87],
      [7.2, 2.87],
      [7.97, 2.31],
      [8.6, 1.7],
      [9.08, 1.25],
    ],
  })
  chimney(s, 0.34, -4, y + 7.3)
  // Discrete lobes leave gaps through this row of pruned trees.
  for (const x of [1.1, 3.14, 5.05, 7.12]) {
    const origin = w.pt(x, s.grade - 0.34, 1.31)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4
      const c = w.pt(x + 0.87 * Math.sin(a), s.grade + 1.22 + j * 0.17, 1.31 + 0.44 * Math.cos(a))
      w.b.rod(0x52412c, origin, c, 0.079)
      w.b.solid('crown', j % 2 ? 0x384426 : 0x505b34, ...c, 0.94, 0.65, 0.77)
    }
  }
}

function gray(s: House) {
  const { w, color, lot } = s
  const y = s.grade + 0.5
  const dark = 0x54525a
  // The upper room oversails the base on rounded corbels.
  block(s, 0, 4.66, -depth, -0.45, lot.base - 1, y + 1.95, color)
  const f = facade(s, 0, 3.6, 0, y + 5.2, y + 5.65, [2.05, y + 6.4], clay, y + 1.9)
  for (let j = 0; j < 4; j++) {
    w.ledge(color, 0.45 - j * 0.07, y + 1.84 - j * 0.14, 0.9 - j * 0.14, 0.14, 0.45 - j * 0.1, -0.22 - j * 0.05)
    w.ledge(shade(color, 0.9), 1.8, y + 1.84, 3.5, 0.1, 0.45, -0.23)
  }
  light(f, 1.95, y + 2.4, 0.84, 2.55, 0.55, 'point', dark, [0], [0.95, 1.9], 0.1)
  f.ledge(dark, 1.78, y + 2.2, 2.1, 0.2, 0.34, 0.15)
  basket(f, 1.02, 2.88, y + 2.42, y + 3.1, 0.24, iron)
  casements(s, panel(w, 0, w.len, -0.45), 1.64, 2.32, y + 0.9, y + 1.8, 1, dark, [2, 3], 0.1)
  breast(s, 2.92, 4.05, 0.1, y + 6.9)
  // Square tower with two sunk slots over a balcony opening.
  block(s, 3.6, 6.3, -2.31, -0.86, lot.base - 1, y + 6.3, color)
  const t = panel(w, 0, w.len, -0.86)
  tiles(t, [3.95, y + 6.36], [6.34, y + 6.36])
  for (const u of [4.98, 5.5]) t.face('flat', shade(color, 0.82), u, y + 5.15, 0.26, 0.92, 0.015)
  t.face('flat', recess, 4.68, y + 2.34, 0.86, 1.85, 0.02)
  basket(t, 4.66, 5.58, y + 2.4, y + 3.05, 0.16, iron, 0x8d5549)
  wing(s, 6.3, w.len, -2.31, y + 4.95, y + 6, true, clay)
  const r = panel(w, 0, w.len, -2.31)
  r.ledge(0x5b4a44, 8.6, y + 4.86, 3.8, 0.14, 0.3, 0.1)
  casements(s, r, 7.66, 8.86, y + 2.95, y + 4.28, 1, dark, [1, 2], 0.16)
  doorway(new Wall(w.b, ...point(w, 6.3, -0.9), ...point(w, 6.3, -2.31)), 0.75, y + 1.9, 0.95, 2.1, 0x4c4644)
  climb(s, y, {
    door: [6.3, 7.35],
    back: -2.31,
    out: -0.35,
    floor: 1.9,
    foot: [8.7, 10.2],
    low: 0.75,
    tread: 0x97938d,
    wall: [
      [5.9, 3.35],
      [6.35, 2.75],
      [6.73, 2.2],
      [7.65, 2.1],
      [7.75, 1.5],
      [8.2, 1.3],
      [8.7, 1],
    ],
  })
  hedge(s, 0.14, 8.3, 1.23, 0.64)
  hedge(s, 3.6, 5.9, 0.5, 2.1)
}

function buff(s: House) {
  const { w, color, lot } = s
  const y = s.grade + 0.6
  const brick = 0x9c5548
  const f = facade(s, 0, 4.7, -0.12, y + 6, y + 5.85, [2.43, y + 7.2])
  head(w.b, (du, h) => f.pt(2.43 + du, h, 0.012), 1.42, y + 3.06, 1.55, 1.75, 'round', shade(color, 0.87))
  light(f, 2.43, y + 3.15, 1, 1.25, 1.02, 'round', white, [-0.45, 0.45], [], 0.13)
  f.ledge(brick, 2.4, y + 3, 2.6, 0.16, 0.34, 0.15)
  basket(f, 1.2, 3.66, y + 3.12, y + 3.8, 0.3, iron, brick)
  f.face('flat', shade(color, 0.78), 0.89, y + 1.34, 3.29, 1.25, 0.014)
  casements(s, f, 1.9, 2.56, y + 1.72, y + 2.44, 1, 0x6b625a, [3, 1], 0.08)
  // A tiled shed shelters the landing beside the tall open slot.
  block(s, 4.7, 5.75, -2.41, -0.37, lot.base - 1, y + 5.4, color)
  block(s, 5.75, 6.9, -2.41, -1.62, lot.base - 1, y + 6, color)
  const p = panel(w, 0, w.len, -0.37)
  head(w.b, (du, h) => p.pt(5.18 + du, h, 0.02), 0.45, y + 2.85, 2.2, 0.25, 'round', recess)
  basket(p, 4.72, 5.64, y + 2.9, y + 3.6, 0.16, iron, brick)
  w.b.quad('flat', clay, w.pt(4.55, y + 5.4, 0.05), w.pt(7, y + 5.4, 0.05), w.pt(7, y + 6.15, -1.9), w.pt(4.55, y + 6.15, -1.9))
  w.b.rod(clay, w.pt(4.55, y + 5.4, 0.05), w.pt(7, y + 5.4, 0.05), 0.17)
  w.ledge(color, 5.8, y + 5.3, 2.35, 0.16, 0.4, -0.18)
  for (let u = 4.8; u < 7; u += 0.36) w.ledge(shade(color, 0.92), u, y + 5.14, 0.14, 0.2, 0.3, -0.18)
  doorway(panel(w, 0, w.len, -1.62), 6.32, y + 2.65, 0.9, 2.1)
  wing(s, 6.9, w.len, -2.41, y + 5.65, y + 6.7, true, clay)
  light(panel(w, 0, w.len, -2.41), 8.4, y + 3.55, 0.92, 0.5, 0.92, 'round', white, [0], [0.5], 0.12)
  chimney(s, 0.36, -3.67, y + 7.35)
  climb(s, y, {
    door: [5.75, 6.8],
    back: -2.41,
    clear: -1.62,
    out: -0.35,
    floor: 2.65,
    foot: [8.88, 10.55],
    low: 1.05,
    tread: brick,
    wall: [
      [5.75, 2.72],
      [6.8, 2.72],
      [8.88, 1.2],
    ],
    rail: iron,
  })
  block(s, 10.55, w.len, -2.2, 0.3, s.grade - 0.75, y + 1.5, color)
  hedge(s, 0, 8.6, 1.64, 0.66)
  for (const x of [1.11, 3.45, 7.4]) shrub(w, x, 1, x === 1.11 ? 1.3 : 2)
}

function tower(s: House) {
  const { w, color, lot } = s
  const y = s.grade + 0.6
  const salmon = 0xc79383
  const f = facade(s, 0, 4, -0.11, y + 5.45, y + 5.6, [1.95, y + 6.75])
  tiles(f, [0, y + 4.15], [0.8, y + 4.6])
  tiles(f, [3.05, y + 4.78], [4, y + 5])
  head(w.b, (du, h) => f.pt(1.9 + du, h, 0.015), 1.2, y + 3, 1.75, 0.95, 'scroll', shade(color, 1.05))
  light(f, 1.9, y + 2.95, 0.95, 1.65, 0.75, 'scroll', salmon, [], [], 0.11, 0.03)
  basket(f, 0.9, 2.9, y + 3, y + 3.55, 0.16, 0x6a4a42, salmon)
  f.ledge(salmon, 1.9, y + 2.62, 2.3, 0.22, 0.2, 0.08)
  casements(s, f, 1.62, 2.26, y + 1.55, y + 2.25, 1, 0x8d7a70, [4, 4], 0.07)
  // Tapered tower with sunk slots and a bowed balcony.
  block(s, 4, 6.05, -1.95, -0.04, lot.base - 1, y + 6.75, color)
  tiles(w, [3.95, y + 6.82], [6.1, y + 6.82])
  for (const u of [4.45, 4.88, 5.31]) w.face('flat', shade(color, 0.84), u, y + 5.5, 0.24, 0.95, 0)
  head(w.b, (du, h) => w.pt(4.95 + du, h, 0), 0.45, y + 2.75, 1.5, 0.45, 'round', recess)
  for (let i = 0; i < 10; i++) {
    const at = (k: number, h: number, r = 1) => w.pt(4.95 - 0.7 * r * Math.cos((Math.PI * k) / 10), h, 0.55 * r * Math.sin((Math.PI * k) / 10))
    w.b.quad('flat', color, at(i, y + 2.15, 0.35), at(i + 1, y + 2.15, 0.35), at(i + 1, y + 2.65), at(i, y + 2.65))
    w.b.rod(0x94443c, at(i, y + 2.7), at(i + 1, y + 2.7), 0.13)
    w.b.rod(iron, at(i, y + 3.45), at(i + 1, y + 3.45), 0.045)
    w.b.post(iron, ...at(i, y + 2.7), 0.76, 0.03)
  }
  wing(s, 6.05, w.len, -1.95, y + 5.5, y + 6.6, true, clay)
  light(panel(w, 0, w.len, -1.95), 8.45, y + 3, 0.62, 1.35, 0.62, 'round', salmon, [], [], 0.1)
  doorway(new Wall(w.b, ...point(w, 6.05, -0.1), ...point(w, 6.05, -1.95)), 1, y + 1.95, 0.95, 2.1)
  climb(s, y, {
    door: [6.05, 7.1],
    back: -1.95,
    out: 0.15,
    floor: 1.95,
    foot: [8.87, 10.4],
    low: 0.85,
    tread: 0xa34a3c,
    wall: [
      [5.85, 4.83],
      [6.05, 3.7],
      [6.33, 2.92],
      [7.24, 2.54],
      [7.33, 1.85],
      [8.06, 1.75],
      [8.15, 1.2],
      [8.87, 1.1],
    ],
  })
  for (const x of [3.2, 5.05]) palm(w, x, 1.66, 2.61, 0.31)
}

function registered(lot: Building) {
  const plan = plans.get(lot.id)
  if (plan && lot.p[0]?.[0] === plan[0] && lot.p.length === plan[1]) return plan
}

function frontage(lot: Building, side: number) {
  const [x, z] = lot.p[0]
  const angle = Math.atan2(0.99468 * side, -0.103 * side)
  const dx = Math.cos(angle),
    dz = Math.sin(angle)
  const u = lot.p.map(([a, c]) => (a - x) * dx + (c - z) * dz)
  const v = Math.max(...lot.p.map(([a, c]) => (c - z) * dx - (a - x) * dz))
  const l = Math.min(...u),
    r = Math.max(...u)
  const at = (d: number, out: number): Point => [
    x + (l + d) * dx - (v + out) * dz,
    z + (l + d) * dz + (v + out) * dx,
  ]
  return { at, angle, width: r - l }
}

// Keep the three paved approaches and their curb openings aligned with the
// garage door axes. The south row has narrow lawns up to the back of the walk.
export function gableDrives(lots: Building[], draw: (start: Point, end: Point, width: number) => void) {
  for (const lot of lots) {
    const plan = registered(lot)
    if (!plan) continue
    const build = plan[6]
    if (build !== rose && build !== brick && build !== yellow) continue
    const { at, width } = frontage(lot, build === rose ? 1 : -1)
    const x = build === rose ? (6.28 + width) / 2 : build === brick ? 3.17 : 3.25
    draw(at(x, build === rose ? 0 : -1.26), at(x, build === rose ? 5.43 : 8.4), build === rose ? 3.1 : 2.87)
  }
}

export function gableYards(g: CanvasRenderingContext2D, lots: Building[]) {
  for (const lot of lots) {
    const plan = registered(lot)
    if (!plan || !plan[2]) continue
    const { angle, at } = frontage(lot, 1)
    const [x, z] = at(0, 0)
    const dist = (x + 6933.27) * Math.sin(angle) - (z - 5566.96) * Math.cos(angle)
    const build = plan[6]
    const l = build === arcade ? 4.56 : build === rose ? 2.04 : 0.05
    const r = build === rose ? 6.43 : build === tower ? 7.15 : 8.9
    g.save()
    g.translate(x, z)
    g.rotate(angle)
    g.fillStyle = build === tower ? '#9b6f5c' : build === pointed ? '#848455' : '#59733f'
    g.fillRect(l, -1.5, r - l, dist - 7.12 + 1.5)
    g.restore()
  }
}

export function hasSouthernGable(id: string) {
  return plans.has(id)
}
export function southernGables(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[],
  access?: Access,
) {
  const plan = registered(lot)
  if (!plan) return
  const [, , l, r, rear, color, draw] = plan
  const { at, width } = frontage(lot, l === 0 ? -1 : 1)
  const w = draw === shop ? new Wall(b, ...lot.p[0], ...lot.p[1]) : new Wall(b, ...at(0, 0), ...at(width, 0))
  const s: House = {
    w,
    lot,
    near,
    owned,
    access,
    color,
    grade: b.at(...point(w, w.len / 2, 0)),
    parts: [],
    caps: [],
  }
  if (draw !== shop)
    shell(
      b,
      s.parts,
      [...lot.p.slice(0, l), point(w, 0, -depth), point(w, w.len, -depth), ...lot.p.slice(r + 1)],
      lot.base - 1,
      rear,
      color,
    )
  draw(s)
  const profile = [...s.parts, ...s.caps]
  lot.top = Math.max(...profile.map((p) => p.top))
  recordProfile(lot, profile)
  return s.parts
}
