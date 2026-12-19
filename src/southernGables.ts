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
  cream = 0xeeddbf,
  pink = 0xe5afa4,
  wine = 0x783236
// The pointed bays overhang the base. Use the street direction for the
// reference plane, not the long chord between the corners of a bay.
const plans = new Map<string, Front>([
  ['0022512', [-6850.73, 4, 0, 1, 102.47, 0x1d2431, shop]],
  ['0060003', [-6888.91, 9, 0, 2, 85.3, 0xe7ba6b, yellow]],
  ['0065657', [-6891.04, 10, 0, 2, 85.3, 0xcfb29e, brick]],
  ['0027625', [-6907.91, 12, 1, 5, 68.1, cream, pointed]],
  ['0033365', [-6910.85, 12, 1, 6, 67.43, 0xeee0db, arcade]],
  ['0027597', [-6909.39, 11, 2, 5, 67.44, ivory, timber]],
  ['0036114', [-6913.06, 13, 1, 6, 67.13, pink, rose]],
  ['0026234', [-6912.72, 13, 1, 6, 67.52, 0xb6c58d, sage]],
  ['0032135', [-6914.99, 11, 1, 6, 67.18, 0xb6b3b5, gray]],
  ['0024546', [-6914.7, 9, 1, 4, 66.92, 0xe7c8a3, buff]],
  ['0023857', [-6915.23, 14, 2, 7, 67.36, 0xdad3bd, timber]],
  ['0032981', [-6919.06, 9, 1, 4, 67.18, 0xf0c7ba, tower]],
  ['0023669', [-6917.78, 13, 2, 7, 66.91, 0xe4cdb2, timber]],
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

function leaded(f: Wall, y: number, trim: number, cols = 3) {
  windowPane(f, f.len / 2, y, f.len - 0.13, 2.76, cols, 0.018, trim)
  for (let i = 1; i <= 5; i++)
    if (i !== 4) f.ledge(0x918f8e, f.len / 2, y + i * 0.455, f.len - 0.32, 0.022, 0.036, 0.089)
  for (let j = 0; j < cols; j++)
    f.ledge(0x918f8e, ((j + 0.5) * f.len) / cols, y + 1.37, 0.022, 2.59, 0.036, 0.089)
}

function hedge(s: House, a: number, b: number, z: number, h: number) {
  for (let x = a + 0.58; x < b; x += 1.05) shrub(s.w, x, z, h)
}
function turret(s: House, x: number, z: number, top: number) {
  const { w, grade, color, parts } = s
  const front = bay(
    w,
    [
      [x - 1, z - 0.65],
      [x - 0.72, z],
      [x + 0.72, z],
      [x + 1, z - 0.65],
    ],
    grade - 0.75,
    top,
    color,
    parts,
  )
  for (const f of front) f.ledge(terra, f.len / 2, top, f.len + 0.09, 0.14, 0.22, 0.06)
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
  const { grade: y, w } = s
  const f = wing(s, 0, 5.28, 0, 67.28, 68.67)
  const side = wing(s, 5.28, w.len, -2.29, 66.74, 68.16, true)
  glazing(f, 2.63, y + 2.59, 1.24, 1.61, 1.34, true, 0xc3c3bf)
  railing(f, 2.63, y + 2.6, 3.56, 0.35)
  windowPane(f, 2.63, y + 0.77, 1.64, 0.97, 2)
  windowPane(side, 3.22, y + 2.84, 1.76, 1.72, 2)
  chimney(s, 0.38, -0.43, 68.81)
  turret(s, 5.9, -1.53, 68.96)
  entry(s, 5.9, -1.53, 1)
  hedge(s, 0.16, 2.28, 1.1, 1.39)
  hedge(s, 5.12, 8.38, 0.83, 1.04)
}

function arcade(s: House) {
  const { w, grade: y, parts } = s
  const f = wing(s, 0, 4.47, -3.11, 67.52, 69.09)
  const b = wing(s, 4.47, w.len, -1.23, 66.32, 67.52, true)
  glazing(f, 1.64, y + 2.58, 1.01, 2.18, 0.85, true, wine)
  railing(f, 1.64, y + 2.58, 2.42, 0.22)
  chimney(s, 0.21, -4.08, 69.32)
  entry(s, 3.68, -3.1, 0, 0xa94b3a, wine)
  for (const u of [0.36, 1.23]) arch(b, u, y + 2.61, 0.34, 1.63, 0.46, 0.07, ivory, 0x392f2e)
  const sections = bay(
    w,
    [
      [5.78, -1.23],
      [6.51, 0],
      [9.8, 0],
      [10.24, -1.23],
    ],
    y + 2.42,
    66.24,
    ivory,
    parts,
  )
  for (const a of sections) {
    windowPane(a, a.len / 2, y + 3.17, a.len - 0.07, 1.89, a === sections[1] ? 3 : 1, 0.022, wine)
    a.ledge(wine, a.len / 2, y + 2.49, a.len, 0.16, 0.16, 0.04)
  }
  windowPane(b, 3.75, y + 0.68, 1.39, 1.02, 2, 0.05, wine)
  hedge(s, 4.85, 9.93, 0.93, 0.77)
  hedge(s, 5.23, 7.9, 0.12, 2.42)
}

// Three relatives of the same plan. The brown and gray houses share a
// setback, while the wine-colored frame reaches farther over the stairs.
function timber(s: House) {
  const { w, lot, grade: y } = s
  const red = lot.id === '0027597',
    gold = lot.id === '0023669'
  const trim = red ? wine : gold ? 0xb47c52 : 0x696459
  const tile = red ? 0x893e30 : 0x464441
  const peak = red ? 69.07 : gold ? 68.17 : 68.51
  const x = red ? 4.1 : gold ? 3.54 : 3.82
  const end = red ? 6.97 : 6.62,
    setback = red ? -1.78 : -3.06
  const f = wing(s, 0, end, -1.26, y + 5.72, peak - 0.02, true, tile)
  const side = wing(s, end, w.len, setback, y + 5.43, peak - 0.16, true, tile)
  const bayFront = panel(w, 0, x, 0)
  block(s, 0, x, -1.26, 0, y + 2.54, y + 5.72, s.color)
  saddle(s, w, 0, x, y + 5.72, peak, 5.61, tile, s.color, false)
  leaded(bayFront, y + 2.95, trim)
  windowPane(f, x / 2, y + 0.78, 0.59, 1.12, 1, 0.016, trim)
  for (let j = 0; j < 4; j++) {
    const u = 0.1 + ((x - 0.2) * j) / 3
    w.ledge(trim, u, y + 4.12, 0.13, 3.15, 0.15, 0.055)
    w.ledge(trim, u, y + 2.44, 0.12, 0.25, 1.2, -0.61)
  }
  const gable = panel(w, end + 0.19, w.len - 0.22, setback)
  saddle(s, gable, 0, gable.len, y + 5.43, peak - 0.42, 2.35, tile, s.color, false)
  for (const [a, h, t] of [
    [bayFront, y + 5.72, peak],
    [gable, y + 5.43, peak - 0.42],
  ] as const) {
    for (const k of [-1, 1]) {
      const u = a.len * (0.5 + 0.5 * k)
      w.b.rod(trim, a.pt(u, h, 0.26), a.pt(a.len / 2, t, 0.26), 0.13, 'matte', 'box')
    }
    a.ledge(trim, a.len / 2, h, a.len, 0.14, 0.32, 0.135)
    a.ledge(trim, a.len / 2, (t + h) / 2, 0.11, t - h, 0.13, 0.22)
  }
  w.ledge(trim, x / 2, y + 2.62, x, 0.18, 0.24, 0.068)
  const mid = side.len / 2
  for (const u of [mid - 1.09, mid + 1.09]) side.ledge(trim, u, y + 4.09, 0.123, 2.62, 0.16, 0.096)
  windowPane(side, mid, y + 3.1, red ? 1.14 : 2.08, 1.86, red ? 1 : 2, 0.04, trim)
  chimney(s, x + 0.52, -0.39, peak + 0.39, true)
  entry(s, end - 0.77, -1.24, 1, red ? 0xcdbda7 : 0xa88676, trim)
  if (!red) hedge(s, 0.2, 4.96, 1.18, gold ? 2.93 : 2.14)
  else shrub(w, 4.58, 1.14, 1.56)
  shrub(w, w.len - 1.08, 1.38, gold ? 3.13 : 1.52)
}

function rose(s: House) {
  const { w, grade: y } = s
  const a = wing(s, 0, 4.75, -2, 66.83, 68.11)
  wing(s, 4.75, 6.28, -1.51, 66.83, 67.85, true)
  const b = wing(s, 6.28, w.len, 0, 66.51, 67.73, true)
  garage(b, b.len / 2, w.b.at(...point(b, 2, 0.05)), 2.78, ivory, false)
  for (const r of [a, b]) {
    glazing(r, r.len / 2, y + 2.89, 0.95, 1.34, 0.97)
    railing(r, r.len / 2, y + 2.91, 2.06, 0.29)
  }
  turret(s, 5.46, -0.91, 67.94)
  entry(s, 5.46, -0.91, -1, 0xa0392d, ivory)
  hedge(s, 1.6, 6.29, 1.16, 2.39)
  shrub(w, 9.8, 0.72, 1.21)
}

function sage(s: House) {
  const { w, parts, grade: y } = s
  const olive = 0x7e8162
  wing(s, 0, 4.73, -0.88, 66.41, 68.01)
  wing(s, 4.73, w.len, -2.56, 66.14, 67.62, true)
  const g = bay(
    w,
    [
      [0.46, -0.88],
      [0.96, 0],
      [3.08, 0],
      [3.69, -0.88],
    ],
    y + 2.53,
    66.08,
    s.color,
    parts,
  )
  for (const b of g) {
    windowPane(b, b.len / 2, y + 3.24, b.len - 0.07, 1.96, 1, 0.053, olive)
    for (const h of [y + 2.62, y + 5.39, 66.08])
      b.ledge(h === 66.08 ? terra : olive, b.len / 2, h, b.len + 0.07, 0.13, 0.19, 0.07)
  }
  block(s, 4.73, 6.73, -2.56, -0.88, y - 0.81, 66.18, s.color)
  windowPane(panel(w, 6.73, w.len, -2.56), 1.74, y + 3.18, 2.58, 1.63, 3, 0.08, olive)
  entry(s, 5.83, -0.88, 1, 0x9d3828, olive)
  chimney(s, 0.21, -4, 68.95)
  // Discrete lobes leave gaps through this row of pruned trees.
  for (const x of [1.1, 3.14, 5.05, 7.12]) {
    const origin = w.pt(x, y - 0.34, 1.31)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4
      const c = w.pt(x + 0.87 * Math.sin(a), y + 1.22 + j * 0.17, 1.31 + 0.44 * Math.cos(a))
      w.b.rod(0x52412c, origin, c, 0.079)
      w.b.solid('crown', j % 2 ? 0x384426 : 0x505b34, ...c, 0.94, 0.65, 0.77)
    }
  }
}

function gray(s: House) {
  const { w, grade: y } = s
  const f = wing(s, 0, 4.66, -0.67, 66.59, 67.91)
  wing(s, 4.66, 7, -0.88, 67.59, 68.29, true)
  const r = wing(s, 7, w.len, -2.31, 66.04, 67.22, true)
  block(s, 1.22, 4.19, -0.67, 0, y + 2.54, 66.56, s.color)
  const g = panel(w, 1.22, 4.19, 0)
  saddle(s, g, 0, g.len, 66.56, 67.61, 1.74, iron, s.color, false)
  leaded(g, y + 2.91, iron, 2)
  railing(g, g.len / 2, y + 2.64, g.len, 0.24)
  windowPane(f, 2.72, y + 0.72, 0.93, 1.33, 1, 0.04, iron)
  windowPane(r, 1.69, y + 3.11, 1.64, 1.66, 2, 0.03, iron)
  chimney(s, 4.76, 0.04, 68.49, true)
  entry(s, 6.19, -0.86, 1, 0x968678, iron, false)
  hedge(s, 0.14, 6.33, 1.23, 0.64)
  shrub(w, 5.1, 0.72, 2.26)
}

function buff(s: House) {
  const { grade: y, w } = s
  const f = wing(s, 0, 5.23, -0.12, 66.57, 68.08)
  wing(s, 5.23, w.len, -2.41, 65.91, 67.24, true)
  block(s, 5.23, 7.19, -2.41, -0.37, y - 0.77, 66.42, s.color)
  glazing(f, 2.85, y + 2.72, 1.08, 1.45, 1.14, true)
  railing(f, 2.85, y + 2.71, 2.46, 0.28)
  const side = panel(w, 7.19, w.len, -2.41)
  glazing(side, 1.68, y + 3.23, 0.89, 0.74, 0.92)
  chimney(s, 0.26, -3.67, 68.23)
  entry(s, 6.24, -0.37, 1, 0xac4332, iron, false)
  hedge(s, 0, 7.67, 1.64, 0.66)
  for (const x of [1.11, 4.35, 7.25]) shrub(w, x, 1.14, x === 4.35 ? 1.86 : 1.29)
}

function tower(s: House) {
  const { w, grade: y } = s
  const f = wing(s, 0, 5.12, -0.11, 66.28, 67.54)
  wing(s, 5.12, w.len, -1.96, 65.86, 67.36, true)
  glazing(f, 2.59, y + 2.74, 1.34, 2.06, 0.44, false, 0xb57f6b)
  railing(f, 2.59, y + 2.69, 2.82, 0.33)
  windowPane(f, 2.61, y + 0.73, 0.92, 1, 1, 0.08, 0xa36a56)
  glazing(panel(w, 6.84, w.len, -1.96), 1.71, y + 2.96, 0.67, 1.16, 0.85, false, 0xb29177)
  block(s, 5.12, 6.87, -1.96, -0.56, y - 0.86, 67.23, s.color)
  turret(s, 6, -0.04, 67.99)
  entry(s, 6, -0.04, 1, 0xa73728)
  for (const x of [3.83, 5.17]) palm(w, x, 1.66, 2.61, 0.31)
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
