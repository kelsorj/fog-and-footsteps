import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, arch, bay, bow, garage, ivory, panel, point, shell, volume, railing } from './houseDetails'
import { bars, courses, entry, escapeStair, frontBay, light } from './clayAtTaylor'
import { type Access, portalSteps } from './portalSteps'
import { recordProfile } from './surveyLevels'

type House = { lot: Building; parts: Part[]; near: boolean; access?: Access }
const iron = 0x353236

function glazed(w: Wall, u: number, floor: number, width: number, paint: number) {
  light(w, u, floor + 0.07, width, 2.19, paint, 1, 0.77)
  w.ledge(0xbca36e, u + width * 0.35, floor + 0.98, 0.056, 0.22, 0.082, 0.11)
}
function wall(h: House, b: Batch, start: number, end: number) {
  const p = h.lot.p
  const ring = [p[start], ...p.slice(end), ...p.slice(0, start)]
  return { w: new Wall(b, ...ring[0], ...ring[1]), ring }
}
// Remove a pocket at street level while the upper wall stays continuous.
// Raised landings need a box top and the stairs a walkable ramp collider.
function recess(
  h: House,
  w: Wall,
  ring: Point[],
  u: number,
  span: number,
  rise: number,
  depth: number,
  ceiling: number,
  roof: number,
  paint: number,
  trim: number,
  upper = ring,
) {
  const { lot, parts, near, access } = h,
    b = w.b
  const l = u - span / 2,
    r = u + span / 2,
    run = rise ? Math.min(depth - 0.44, rise * 1.99) : 0
  const base = b.at(...point(w, u, 0)) + 0.1,
    top = base + rise
  const lower = [ring[0], point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0), ...ring.slice(1)]
  shell(b, parts, lower, lot.base - 3, ceiling, paint)
  shell(b, parts, upper, ceiling, roof, paint)
  if (!near) return
  const back = panel(w, l, r, -depth)
  if (run) {
    const stepDepth = depth - run
    const [x, y, z] = w.pt(u, top - 0.12, -depth + stepDepth / 2)
    b.box(trim, x, y, z, span, 0.24, stepDepth, w.yaw)
    if (access) access.colliders.push(access.walker.box(x, y, z, span, 0.24, stepDepth, w.yaw))
    portalSteps(panel(w, l, r, -run), top, run, near, access, [], trim, base - 0.11)
  }
  glazed(back, span / 2, top, 1.01, trim)
  const side = (span - 1.29) / 2
  if (side > 0.37)
    for (const x of [side * 0.5 + 0.065, span - side * 0.5 - 0.065])
      light(back, x, top + 0.48, side, 1.74, trim, 1, 0.71)
  for (const x of [l, r]) w.ledge(trim, x, (base + ceiling) / 2, 0.12, ceiling - base + 0.33, 0.13, 0.085)
  w.ledge(trim, u, ceiling, span + 0.23, 0.16, 0.19, 0.082)
}
function graphite(h: House, b: Batch) {
  const ring = h.lot.p.slice(0, 8)
  const w = new Wall(b, ...ring[7], ...ring[0])
  const paint = 0x555c68
  recess(h, w, [ring[7], ...ring.slice(0, 7)], 1.97, 2.52, 0, 1.72, 86.68, 96.46, paint, 0xb5afa6)
  for (const u of [1.93, 6.53]) {
    frontBay(w, h.parts, h.near, u, 3.17, 87.11, 96.78, paint, ivory, 3)
    if (!h.near) continue
    for (const k of [-0.66, 0.66]) w.ledge(ivory, u + k, 87.04, 0.24, 0.19, 0.82, 0.47)
    for (const y of [90.21, 93.4]) {
      w.ledge(ivory, u, y, 1.15, 0.69, 0.08, 0.97)
      b.solid('ball', 0xb7b6b5, ...w.pt(u, y, 1.04), 0.43, 0.41, 0.13)
    }
  }
  if (!h.near) return
  const y = b.at(...point(w, 6.25, 0.17))
  garage(w, 6.25, y + 0.03, 3.34, iron, false)
  w.ledge(0x928c84, 6.25, y + 1.15, 0.051, 2.53, 0.08, 0.135)
  w.ledge(ivory, 6.25, y + 2.57, 3.62, 0.21, 0.15, 0.097)
  escapeStair(w, 4.24, 90.39, 3.2, iron)
  for (let k = 0; k < 18; k++) w.ledge(ivory, 0.18 + 0.48 * k, 96.33, 0.087, 0.16, 0.34, 0.095)
  w.ledge(ivory, w.len / 2, 96.46, w.len, 0.121, 0.35, 0.14)
}
function blueWalkup(h: House, b: Batch) {
  const { w, ring } = wall(h, b, 26, 30)
  const paint = 0x515d6d,
    trim = 0xdddacc
  recess(h, w, ring, 3.64, 2.94, 0.52, 1.93, 86.18, 98.97, paint, 0xaba9a4)
  for (const u of [1.95, 7.12]) frontBay(w, h.parts, h.near, u, 3.34, 86.54, 98.74, paint, trim, 4)
  if (!h.near) return
  light(w, 7.15, 84.28, 2.78, 1.28, trim, 3, 0.84)
  const canopy = 0x332f31
  w.ledge(canopy, 3.63, 86.06, 3.84, 0.37, 1.13, 0.53)
  b.quad('flat', canopy, w.pt(1.71, 86.24, 1.09), w.pt(5.55, 86.24, 1.09), w.pt(5.55, 86.61, 0), w.pt(1.71, 86.61, 0))
  escapeStair(w, 4.55, 86.33, 3.21, trim)
  escapeStair(w, 4.55, 92.77, 3.21, trim)
}
function rounded(
  h: House,
  w: Wall,
  u: number,
  width: number,
  base: number,
  roof: number,
  count: number,
  paint: number,
  trim: number,
) {
  const step = (roof - base) / count
  for (const f of bow(w, h.parts, u, width, base, roof, paint)) {
    if (!h.near) continue
    for (let j = 0; j < count; j++) {
      light(f, f.len / 2, base + (j + 0.18) * step, f.len - 0.109, step * 0.62, trim)
      f.ledge(trim, f.len / 2, base + (j + 0.13) * step, f.len + 0.084, 0.093, 0.164, 0.047)
    }
    f.ledge(trim, f.len / 2, roof - 0.11, f.len + 0.11, 0.18, 0.22, 0.045)
  }
}
function creamWalkup(h: House, b: Batch) {
  const { w, ring } = wall(h, b, 6, 7)
  const paint = 0xd6c2a7,
    trim = 0x5e4836
  recess(h, w, ring, 5.87, 2.46, 0.57, 1.94, 86.03, 96.41, paint, trim)
  for (const u of [1.87, 6.04]) rounded(h, w, u, 3.19, 86.12, 96.7, 3, paint, ivory)
  if (!h.near) return
  const y = b.at(...point(w, 0.76, 0.13))
  arch(w, 0.76, y, 0.42, 1.91, 0.32, 0.031, paint, iron)
  entry(w, 0.76, y, 0.74, 0x808b9b)
  arch(w, 1.87, y + 1.05, 0.37, 0.81, 0.23, 0.03, paint, iron)
  bars(w, 1.87, y + 1.05, 0.65, 0.92)
  const blue = 0x3e5161
  w.ledge(blue, 5.87, 86.06, 3.81, 0.3, 1.07, 0.49)
  for (const x of [4.36, 7.38]) b.rod(blue, w.pt(x, 85.16, 0.03), w.pt(x, 85.96, 0.97), 0.087)
  for (let i = 0; i < 8; i++) b.solid('ball', ivory, ...w.pt(4.22 + i * 0.466, 86.07, 1.03), 0.071, 0.071, 0.036)
}

// The north porch is a stair opening under a covered gallery. Keep its
// diagonal stair clear of the shell and the left-hand ground entrance.
function skyGallery(h: House, b: Batch) {
  const { w, ring } = wall(h, b, 2, 7)
  const { lot, parts, near, access } = h
  const blue = 0x83a2bf,
    cream = 0xffeed2,
    red = 0x9e6048
  const floor = b.at(...point(w, 2, 0.11)) + 0.09
  const lower = [
    point(w, 0, -1.92),
    point(w, 4.06, -1.92),
    point(w, 4.06, -1.54),
    point(w, 8.21, -1.54),
    point(w, 8.21, 0),
    ...ring.slice(1),
  ]
  shell(b, parts, lower, lot.base - 3, 89.58, blue)
  shell(b, parts, ring, 89.58, 94.23, blue)
  rounded(h, w, 1.96, 3.48, 86.27, 94.39, 2, blue, cream)
  const profile: Point[] = [
    [4.49, -0.041],
    [4.49, 0.18],
    [5.33, 0.81],
    [7.05, 0.81],
    [7.92, 0.18],
    [7.92, -0.041],
  ]
  const gallery = bay(w, profile, 86.21, 86.68, blue, parts)
  parts.push(volume(w, 5.92, 0.023, 4.51, 0.09, lot.base - 1, floor + 1.13))
  rounded(h, w, 6.2, 3.44, 89.55, 94.37, 1, blue, cream)
  if (!near) return
  for (const f of gallery) f.ledge(cream, f.len / 2, 86.49, f.len + 0.07, 0.107, 0.151, 0.066)
  for (const u of [5, 7.4]) b.post(cream, ...w.pt(u, 86.65, 0.47), 2.98, 0.194)
  const entryWall = panel(w, 0.13, 4, -1.92)
  glazed(entryWall, 1.11, floor + 0.44, 1.02, iron)
  light(entryWall, 2.75, floor + 1.09, 1.14, 1.38, cream)
  for (const x of [0.15, 3.9]) {
    w.ledge(blue, x, floor + 0.39, 0.46, 1.47, 0.51, 0.02)
    b.post(cream, ...w.pt(x, floor + 1.07, 0.046), 1.46, 0.21)
    w.ledge(cream, x, floor + 2.52, 0.4, 0.16, 0.48, 0.04)
  }
  w.ledge(blue, 2.03, 85.94, 4.11, 0.63, 0.34, 0.09)
  for (let j = 0; j <= 10; j++) {
    const p = (i: number) => w.pt(0.1 + (3.86 * i) / 11, 85.54 + 0.34 * Math.sin((i * Math.PI) / 11), 0.296)
    b.rod(cream, p(j), p(j + 1), 0.091)
  }
  const y = floor + 0.44
  portalSteps(panel(w, 0.45, 3.68, -1), y, 1, near, access, [], red, floor - 0.12)
  const platform = (u: number, v: number, span: number, depth: number, top: number) => {
    const xyz = w.pt(u, top - 0.105, v)
    b.box(red, ...xyz, span, 0.21, depth, w.yaw)
    if (access) access.colliders.push(access.walker.box(...xyz, span, 0.21, depth, w.yaw))
  }
  platform(2.18, -1.45, 3.83, 0.94, y)
  const flight = new Wall(b, ...point(w, 7.17, -1.5), ...point(w, 7.17, -0.04))
  portalSteps(flight, 86.68, 3.6, near, access, [0.09, 1.4], red, y)
  for (let i = 0; i < 10; i++) {
    const top = y + ((86.68 - y) * (i + 0.35)) / 10
    w.ledge(blue, 3.74 + i * 0.36, (top + floor - 1.07) / 2, 0.363, top - floor + 1.18, 0.084, 0.012)
  }
  platform(7.68, -0.79, 1.06, 1.52, 86.68)
  w.ledge(blue, 7.68, (86.68 + floor - 1.07) / 2, 1.07, 86.68 - floor + 1.07, 0.17, 0.014)
  const outer = panel(w, 7.14, 8.21, 0.1)
  light(outer, 0.54, floor + 1.04, 0.69, 0.63, iron)
  bars(outer, 0.54, floor + 1.04, 0.68, 0.63)
  w.ledge(blue, 6.26, 89.49, 4.1, 0.22, 1.68, -0.73)
  w.ledge(blue, 2.03, 86.14, 4.11, 0.31, 2.03, -0.91)
  glazed(panel(w, 6.39, 8.13, -1.54), 1.02, 86.68, 1.13, cream)
}
function ochre(h: House, b: Batch) {
  const { w, ring } = wall(h, b, 7, 8)
  const slate = 0x453b36
  // The low center roof rises to a shingled front and a single dormer.
  const ridge = volume(w, 4, -5.08, 7.93, 3.32, 95.39, 98.06)
  shell(b, h.parts, ridge.p, ridge.base, ridge.top, slate, slate)
  b.quad(
    'flat',
    slate,
    w.pt(0, 95.38, 0.84),
    w.pt(w.len, 95.38, 0.84),
    w.pt(w.len, 98.06, -3.42),
    w.pt(0, 98.06, -3.42),
  )
  for (const u of [0, w.len])
    b.triangle('flat', slate, w.pt(u, 95.32, 0.84), w.pt(u, 95.32, -3.42), w.pt(u, 98.06, -3.42))
  const dormer = volume(w, 4, -2.03, 3.06, 2.71, 95.39, 98.19)
  shell(b, h.parts, dormer.p, dormer.base, dormer.top, 0x624137, slate)
  if (h.near) {
    const f = panel(w, 2.47, 5.53, -0.675)
    light(f, 1.53, 96.53, 2.7, 1.45, 0x835749, 3)
    f.ledge(slate, 1.53, 98.19, 3.47, 0.21, 0.42, 0.101)
  }
  const paint = 0xe7d9be,
    trim = 0x865849
  recess(h, w, ring, 6.06, 2.67, 0.13, 1.89, 85.31, 95.39, paint, trim)
  for (const u of [1.92, 6.05]) {
    rounded(h, w, u, 3.36, 85.84, 95.56, 3, paint, trim)
    if (h.near) for (const x of [-0.62, 0.62]) w.ledge(trim, u + x, 85.79, 0.21, 0.21, 0.79, 0.39)
  }
  if (!h.near) return
  const floor = b.at(...point(w, 1.89, 0.13))
  w.face('flat', 0xd2bc9e, 0.39, floor - 0.19, 2.93, 2.79, 0.024)
  for (let j = 0; j < 3; j++)
    for (const d of [0, 1])
      w.face('flat', paint, 0.47 + j * 0.94, floor + 0.17 + d * 1.71, 0.859, d ? 0.48 : 1.58, 0.043)
  for (const x of [4.82, 7.29]) w.ledge(paint, x, floor + 0.29, 0.33, 1.04, 0.44, 0.063)
}

function portal(
  w: Wall,
  u: number,
  span: number,
  spring: number,
  rise: number,
  paint: number,
  edge: number,
  pointed = false,
) {
  const n = pointed ? 4 : 16
  const foot = w.b.at(...point(w, u, 0.11))
  for (const x of [u - span / 2, u + span / 2])
    w.ledge(edge, x, (spring + foot - 0.39) / 2, 0.147, spring - foot + 0.39, 0.15, 0.078)
  for (let j = 0; j < n; j++) {
    const node = (i: number) => {
      const t = i / n
      const dx = pointed ? t * 2 - 1 : -Math.cos(Math.PI * t)
      const dy = pointed ? 1 - Math.abs(dx) : Math.sin(Math.PI * t)
      return w.pt(u + span * 0.5 * dx, spring + rise * dy, 0.075)
    }
    const a = node(j),
      b = node(j + 1)
    w.b.quad('flat', paint, a, b, [b[0], spring + rise + 0.11, b[2]], [a[0], spring + rise + 0.11, a[2]])
    w.b.rod(edge, a, b, 0.16)
  }
}
// The neighboring gray entries step up Washington with separate garage
// thresholds. The lower entrance is round and the uphill one is peaked.
function grayHouses(h: House, b: Batch) {
  const uphill = h.lot.id === '0011122'
  const { w, ring } = uphill ? wall(h, b, 0, 1) : wall(h, b, 11, 18)
  const plaster = 0xeceadf,
    base = uphill ? 0x6d737d : 0x515862
  const roof = uphill ? 112.86 : 109.67,
    cap = uphill ? 114.03 : 110.37
  const sill = uphill ? 104.03 : 100.62
  const door = uphill ? 9.71 : 9.36
  const foot = b.at(...point(w, door, 0))
  recess(h, w, ring, door, 2.74, 1.04, 2.93, sill, roof, base, 0x685649)
  for (const u of [1.93, 8.53, 15.17]) frontBay(w, h.parts, h.near, u, 3.39, sill, cap, plaster, ivory, 3)
  if (!h.near) return
  w.face('flat', plaster, 0, sill, w.len, roof - sill, 0.019)
  w.ledge(ivory, w.len / 2, sill, w.len, 0.14, 0.22, 0.1)
  w.ledge(ivory, w.len / 2, roof - 0.03, w.len, 0.24, 0.34, 0.14)
  for (const u of [4.42, 5.88, 11.14, 12.93]) {
    for (let j = 0; j < 3; j++) light(w, u, sill + 0.56 + (j * (cap - sill)) / 3, 1.09, 1.96, ivory, 2)
  }
  for (const u of [1.94, 8.56, 15.23])
    for (const x of [-0.59, 0.59]) w.ledge(base, u + x, sill - 0.086, 0.21, 0.26, 0.86, 0.43)
  escapeStair(w, 5.02, sill + 0.13, (cap - sill) / 3, 0x58575a)
  portal(w, door, 2.74, sill - 1.27, 1.16, base, ivory, uphill)
  for (const x of [door - 1.5, door + 1.5]) {
    w.ledge(iron, x, foot + 2.21, 0.19, 0.55, 0.25, 0.17)
    b.solid('ball', 0xffe3aa, ...w.pt(x, foot + 2.29, 0.23), 0.16, 0.29, 0.19)
  }
  entry(w, 0.72, b.at(...point(w, 0.72, 0.1)), 0.91, iron)
  for (const u of [2.94, 6.13, 12.65, 15.51]) {
    const y = b.at(...point(w, u, 0.11))
    garage(w, u, y + 0.07, 2.55, uphill ? 0x72757a : 0x35353b, uphill)
    if (uphill) for (let j = -3; j <= 3; j++) w.ledge(0xb9b6af, u + j * 0.404, y + 2.64, 0.38, 0.49, 0.135, 0.064)
  }
}
function blush(h: House, b: Batch) {
  const { w, ring } = wall(h, b, 2, 3)
  const pink = 0xd6afa3,
    trim = 0x644139
  shell(b, h.parts, ring, h.lot.base - 2, 106.93, pink)
  const faces = bay(
    w,
    [
      [1.23, -0.03],
      [1.62, 0.56],
      [5.65, 0.56],
      [6, -0.03],
    ],
    97.69,
    107.64,
    pink,
    h.parts,
  )
  if (!h.near) return
  const face = faces[1]
  for (let i = 0; i < 3; i++) light(face, face.len / 2, 98.36 + 3.06 * i, 3.75, 1.96, trim, 5, 0.79)
  w.ledge(trim, w.len / 2, 97.75, w.len, 0.22, 0.55, 0.23)
  for (const x of [0.41, 6.69]) w.ledge(trim, x, 100.55, 0.17, 0.59, 0.58, 0.27)
  garage(w, 1.61, b.at(...point(w, 1.61, 0.16)), 2.33, 0xcdad9e, false)
  light(w, 1.59, 95.93, 1.94, 1.24, trim, 2)
  light(w, 4.01, 95.91, 1.13, 1.31, trim)
  const y = b.at(...point(w, 6, 0.12))
  arch(w, 5.96, y - 0.21, 0.88, 2.37, 0.77, 0.049, pink, iron)
  bars(w, 5.96, y - 0.11, 1.62, 2.31, 0x91827a)
  for (const u of [5.58, 6.36])
    for (const dy of [0.53, 1.18, 1.83]) {
      w.ledge(0xb09f8d, u, y + dy, 0.55, 0.041, 0.069, 0.171)
    }
}
function twinArches(h: House, b: Batch) {
  const { w, ring } = wall(h, b, 5, 6)
  const stone = 0xc1bcaf,
    trim = 0xb2a08c
  recess(h, w, ring, 6.36, 2.56, 0.87, 2.61, 96.61, 105.51, stone, trim)
  for (const x of [1.49, 6.61]) rounded(h, w, x, 2.86, 96.62, 106.04, 3, stone, trim)
  if (!h.near) return
  const y = b.at(...point(w, 1.53, 0.09))
  portal(w, 6.36, 2.56, 95.43, 1.08, stone, trim)
  arch(w, 1.54, y - 0.33, 1.31, 2.61, 1.32, 0.053, trim, iron)
  for (let i = 1; i <= 5; i++)
    b.rod(
      trim,
      w.pt(1.54, y + 2.28, 0.13),
      w.pt(1.54 + 1.27 * Math.cos((i * Math.PI) / 6), y + 2.28 + 1.26 * Math.sin((i * Math.PI) / 6), 0.13),
      0.038,
    )
  w.ledge(trim, 1.54, y + 2.28, 2.62, 0.089, 0.12, 0.099)
  for (let i = 0; i < 3; i++) light(w, 4.12, 97.47 + i * 2.96, 0.72, 1.01, trim)
}

function tileCap(h: House, b: Batch) {
  const p = h.lot.p,
    ring = p.slice(6)
  ring.unshift(ring.pop()!)
  const w = new Wall(b, ...ring[0], ...ring[1])
  const tan = 0xe6ded0,
    trim = 0x423c38
  shell(b, h.parts, ring, h.lot.base - 2, 98.9, tan)
  for (const u of [1.97, 9.04]) frontBay(w, h.parts, h.near, u, 3.48, 92.19, 99.11, tan, trim, 2)
  const middle = bay(
    w,
    [
      [4.14, -0.03],
      [4.14, 0.58],
      [6.91, 0.58],
      [6.91, -0.03],
    ],
    93.27,
    96.41,
    tan,
    h.parts,
  )[1]
  if (!h.near) return
  light(middle, middle.len / 2, 94.64, 1.45, 1.24, trim, 2, 0.77)
  middle.ledge(ivory, middle.len / 2, 96.42, 3.28, 0.18, 0.51, 0.13)
  const tile = 0x975344
  b.quad(
    'flat',
    tile,
    w.pt(3.91, 96.48, 0.99),
    w.pt(7.14, 96.48, 0.99),
    w.pt(6.59, 97.27, 0.01),
    w.pt(4.48, 97.27, 0.01),
  )
  const y = b.at(...point(w, 2.11, 0))
  garage(w, 2.11, y, 2.45, 0xc0ac95, false)
  const foot = b.at(...point(w, 6.19, 0.11))
  w.face('flat', iron, 4.21, foot - 0.56, 2.65, 93.27 - foot + 0.57, 0.023)
  for (const u of [4.89, 6.19]) {
    const base = u === 4.89 ? foot - 0.56 : foot + 0.35
    bars(w, u, base, 1.27, 93.21 - base, 0x403933)
  }
  const stair = panel(w, 5.56, 6.82, 0.08)
  portalSteps(stair, foot + 0.35, 1.01, true, h.access, [0.06], 0xbdb5ad, foot - 0.04)
  w.ledge(0xf0dfa2, 5.72, foot + 1.35, 0.051, 0.18, 0.057, 0.191)
  w.ledge(0x783c2b, 4.98, foot + 1.48, 0.44, 0.29, 0.052, 0.192)
  for (let j = 0; j <= 5; j++) w.ledge(ivory, 2.11, y - 0.16 + 0.48 * j, 2.49, 0.078, 0.081, 0.094)
  w.ledge(ivory, 2.11, y + 1.02, 0.07, 2.54, 0.078, 0.091)
  for (let i = -1; i <= 1; i++) w.ledge(trim, 8.91 + i * 0.36, 91.39, 0.25, 0.15, 0.1, 0.053)
}
function courtyard(h: House, b: Batch) {
  // The perforated band spans an open motor court with a second garage
  // and the front door at the back. Keep the sidewalk clear of the bays.
  const p = h.lot.p,
    ring = p.slice(5, 15)
  ring.unshift(ring.pop()!)
  const w = new Wall(b, ...ring[0], ...ring[1])
  const peach = 0xd1a286,
    gold = 0xc69460,
    trim = 0xe9c2a3
  const l = 0.47,
    r = 6.27,
    d = 3.42
  const lower = [ring[0], point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0), ...ring.slice(1)]
  shell(b, h.parts, lower, 83.54, 89.07, gold)
  shell(b, h.parts, ring, 89.07, 91.97, gold)
  shell(b, h.parts, ring, 91.97, 104.13, peach)
  for (const x of [2.86, 13.69]) {
    const faces = bay(
      w,
      [
        [x - 1.92, -0.036],
        [x - 1.92, 0.91],
        [x + 1.92, 0.91],
        [x + 1.92, -0.036],
      ],
      91.94,
      104.36,
      peach,
      h.parts,
    )
    if (!h.near) continue
    for (const f of faces)
      for (let j = 0; j < 4; j++) {
        const y = 92.13 + j * 3.01
        light(f, f.len / 2, y, f.len - 0.13, 2.48, iron, f.len > 2 ? 3 : 1, 0.94)
        railing(f, f.len / 2, y, f.len, 0.18)
        f.ledge(trim, f.len / 2, y - 0.096, f.len + 0.15, 0.18, 0.27, 0.091)
      }
  }
  if (!h.near) return
  for (let j = 0; j < 4; j++) {
    const y = 92.09 + j * 3.01
    for (const x of [7.09, 9.71]) light(w, x, y, 0.96, 2.61, iron, 1, 0.32)
    w.ledge(trim, w.len / 2, y + 2.81, w.len, 0.36, 0.15, 0.066)
  }
  const back = panel(w, l, r, -d)
  const door = 4.74,
    y = b.at(...point(back, door, 0))
  garage(back, 1.83, b.at(...point(back, 1.83, 0.11)), 3.29, 0xdac5ab, false)
  light(back, door, y - 0.12, 1.51, 2.43, iron, 2, 0.76)
  back.ledge(0xae8a58, door + 0.11, y + 0.89, 0.052, 0.34, 0.088, 0.17)
  garage(w, 13.44, b.at(...point(w, 13.44, 0.15)), 3.6, 0xd6b597, false)
  entry(w, 15.94, b.at(...point(w, 15.94, 0.12)), 0.97, 0xe2cbb2)
  courses(panel(w, 0, 0.44, 0), 85, 4.13, gold)
  courses(panel(w, 6.3, w.len, 0), 86, 5.86, gold)
  courses(w, 89.11, 2.76, gold)
  w.face('flat', 0x3d2921, l, 89.68, r - l, 2.16, 0.021)
  for (let j = 0; j <= 27; j++) w.ledge(0x864935, l + ((r - l) * j) / 27, 90.76, 0.101, 2.18, 0.081, 0.077)
  for (let j = 0; j <= 10; j++) w.ledge(0x864935, (l + r) / 2, 89.68 + j * 0.216, r - l, 0.103, 0.078, 0.071)
  for (const x of [7.21, 8.94, 10.67]) {
    const t = b.at(...point(w, x, 0.34))
    w.ledge(0x935742, x, t + 0.24, 1.7, 0.89, 0.64, 0.33)
    b.solid('ball', 0x51663a, ...w.pt(x, t + 0.86, 0.28), 1.85, 0.61, 0.82)
  }
}
function whiteCorner(h: House, b: Batch) {
  // Current (July and August 2025) views show a pair of lanterns and
  // planters here. The projecting Washington awning seen in 2022 is gone.
  const p = h.lot.p
  const origin: Point = [-303.88, -278.48],
    corner: Point = [-303.9, -296.25]
  const ring = [origin, corner, ...p.slice(16)]
  const t = new Wall(b, ...origin, ...corner)
  const w = new Wall(b, ...corner, ...p[16])
  const paint = 0xf1ede6
  const low = 85.92,
    roof = 95.64
  const door = 13.89
  const pocket = [
    point(w, door - 0.98, 0),
    point(w, door - 0.98, -0.52),
    point(w, door + 0.98, -0.52),
    point(w, door + 0.98, 0),
  ]
  recess(h, t, [origin, corner, ...pocket, ...ring.slice(2)], 8.83, 3.23, 0.55, 2.37, low, roof, paint, ivory, ring)
  for (const u of [6.15, 16.66, 21.11])
    frontBay(w, h.parts, h.near, u, 3.85, u > 8 ? 89.1 : low, 96.31, paint, ivory, u > 8 ? 2 : 3)
  if (!h.near) return
  const y = b.at(...point(w, door, 0))
  const back = panel(w, door - 0.98, door + 0.98, -0.52)
  light(back, 0.98, y - 0.19, 1.91, 2.58, iron, 6, 0.54)
  for (const y0 of [0.48, 1.69, 1.99]) back.ledge(iron, 0.98, y + y0, 1.91, 0.042, 0.052, 0.088)
  back.ledge(0xb89350, 0.94, y + 1, 0.041, 0.28, 0.073, 0.13)
  for (const u of [door - 1.28, door + 1.28]) {
    w.ledge(iron, u, y + 2.04, 0.23, 0.37, 0.19, 0.11)
    w.ledge(ivory, u, y + 2.04, 0.14, 0.28, 0.023, 0.21)
    const floor = b.at(...point(w, u, 0.23))
    w.ledge(paint, u, floor + 0.33, 0.85, 0.85, 0.76, 0.37)
    b.solid('ball', 0x47633c, ...w.pt(u, floor + 0.89, 0.44), 0.87, 0.54, 0.84)
  }
  for (const u of [17.96, 20.93, 23.52]) {
    const width = u === 17.96 ? 0.62 : 1.29
    const y = b.at(...point(w, u, 0.04)) + 0.17
    w.face('flat', iron, u - width / 2, y, width, 0.47, 0.03)
    for (let i = 1; i <= 4; i++) w.ledge(0x847e79, u, y + i * 0.094, width, 0.03, 0.06, 0.052)
  }
  const garageCenter = 2.62,
    floor = b.at(...point(t, garageCenter, 0))
  arch(t, garageCenter, floor - 0.28, 1.31, 2.77, 1.19, 0.024, ivory, iron)
  for (let i = 1; i < 8; i++)
    b.rod(
      paint,
      t.pt(garageCenter, floor + 2.49, 0.15),
      t.pt(garageCenter + 1.29 * Math.cos((i * Math.PI) / 8), floor + 2.49 + 1.16 * Math.sin((i * Math.PI) / 8), 0.15),
      0.057,
    )
  t.face('flat', paint, garageCenter - 1.26, floor - 0.22, 2.52, 2.73, 0.061)
  for (const du of [-0.62, 0.62]) {
    const sash = panel(t, garageCenter + du - 0.57, garageCenter + du + 0.57, 0.063)
    light(sash, 0.57, floor + 0.41, 1.12, 1.91, ivory, 3, 0.5)
    for (const dy of [0.91, 1.84]) sash.ledge(ivory, 0.57, floor + dy, 1.13, 0.042, 0.061, 0.093)
  }
  portal(t, 8.83, 3.23, 85.03, 0.78, paint, ivory)
  for (const [f, u] of [
    [t, 16.16],
    [w, 1.32],
  ] as const) {
    const m = b.at(...point(f, u, 0.04))
    f.face('flat', iron, u - 1.04, m - 0.41, 2.08, 4.24, 0.029)
    bars(f, u, m - 0.12, 1.91, 2.98)
  }
  for (const f of [w, t]) {
    for (const height of [low - 0.14, low + 0.06, roof - 0.21, roof])
      f.ledge(ivory, f.len / 2, height, f.len, 0.16, 0.31, 0.138)
    for (let i = 0; i < 3; i++) {
      const base = low + i * 3.24
      for (const u of f === t ? [5.72, 8.87, 12.35] : [10.16, 12.67, 23.62]) light(f, u, base + 0.59, 1.12, 1.93, ivory)
      for (const u of f === t ? [2.67, 15.32] : [2.05]) {
        light(f, u, base + 0.13, 1.83, 2.43, ivory, 2, 0.82)
        f.ledge(paint, u, base, 3.71, 0.27, 1.21, 0.58)
        railing(f, u, base + 0.16, 3.61, 1.11, ivory)
        f.ledge(ivory, u, base + 0.93, 3.78, 0.13, 0.21, 1.11)
        for (const du of [-1.61, 1.61]) {
          if (i === 1) b.post(ivory, ...f.pt(u + du, base + 0.08, 0.87), 6.47, 0.23)
          if (!i) f.ledge(ivory, u + du, base - 0.28, 0.24, 0.41, 0.79, 0.41)
        }
      }
    }
  }
  for (const u of [16.66, 21.11]) light(w, u, 86.52, 2.42, 2.03, ivory, 3, 0.76)
  for (const u of [3.97, 13.73]) {
    t.ledge(iron, u, 83.92, 0.17, 0.34, 0.23, 0.14)
    t.ledge(ivory, u, 83.92, 0.1, 0.24, 0.066, 0.257)
  }
  escapeStair(t, 8.87, 89.19, 3.21, ivory)
  escapeStair(w, 11.46, 89.19, 3.21, ivory)
}

export function taylorNext(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
  access?: Access,
): Part[] | undefined {
  const { id, p } = lot
  if (p[0][0] > -294 || p[0][0] < -415 || p[0][1] > -207 || p[0][1] < -300) return
  const h: House = { lot, parts: [], near, access: near ? access : undefined }
  if (id === '0016719' && p.length === 11 && p[0][0] === -303.77) graphite(h, b)
  else if (id === '0009649' && p.length === 35 && p[0][0] === -330.26) blueWalkup(h, b)
  else if (id === '0021563' && p.length === 16 && p[0][0] === -332.59) creamWalkup(h, b)
  else if (id === '0023600' && p.length === 8 && p[0][0] === -327.65) skyGallery(h, b)
  else if (id === '0021486' && p.length === 9 && p[0][0] === -314.72) ochre(h, b)
  else if (id === '0011122' && p.length === 14 && p[0][0] === -392.97) grayHouses(h, b)
  else if (id === '0011000' && p.length === 19 && p[0][0] === -393.14) grayHouses(h, b)
  else if (id === '0012841' && p.length === 8 && p[0][0] === -368.29) twinArches(h, b)
  else if (id === '0023413' && p.length === 9 && p[0][0] === -375.71) blush(h, b)
  else if (id === '0014150' && p.length === 16 && p[0][0] === -331.08) courtyard(h, b)
  else if (id === '0013377' && p.length === 14 && p[0][0] === -348.16) tileCap(h, b)
  else if (id === '0009311' && p.length === 20 && p[0][0] === -302.83) whiteCorner(h, b)
  else return
  return recordProfile(lot, h.parts)
}
