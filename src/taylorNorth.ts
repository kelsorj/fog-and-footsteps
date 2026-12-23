// East side of Taylor, north of Sacramento. The cadastral outlines include
// projecting windows. Only the walls behind them meet the pavement.
import { type Batch, type Building, cell, Wall } from './geometry'
import { arch, bay, garage, ivory, ridge, shell, volume, panel, point, railing, type Part } from './houseDetails'
import type { Walker } from './physics'
import { recordProfile } from './surveyLevels'

const iron = 0x272729
const limestone = 0xe4ded2

function window(w: Wall, u: number, y: number, width: number, height: number, trim: number, panes = 1, rail = 0.54) {
  const x = u - width / 2
  w.face('flat', trim, x, y, width, height, 0.026)
  w.face(
    'glass',
    0xd3dde1,
    x + 0.075,
    y + 0.08,
    width - 0.15,
    height - 0.15,
    0.04,
    cell(16 + (Math.abs(Math.floor(u * 6 + y)) % 16)),
  )
  for (let i = 1; i < panes; i++) w.face('flat', trim, x + (width * i) / panes - 0.024, y, 0.048, height, 0.055)
  if (rail) w.face('flat', trim, x, y + height * rail, width, 0.058, 0.055)
  w.ledge(trim, u, y, width + 0.1, 0.09, 0.18, 0.078)
}

function row(w: Wall, lot: Building, parts: Part[], top: number, color: number, recess: [number, number][] = []) {
  // Retain the deep rear light wells and replace just the street edge.
  const first = lot.p.findIndex(([x]) => x < -282)
  const after = lot.p.findIndex(([x], i) => i > first && x > -282)
  const p = [
    ...lot.p.slice(0, first),
    point(w, 0, 0),
    ...recess,
    point(w, w.len, 0),
    ...(after < 0 ? [] : lot.p.slice(after)),
  ]
  shell(w.b, parts, p, lot.base, top, color)
}

function blueHouse(b: Batch, lot: Building, parts: Part[]) {
  const w = new Wall(b, -283.96, -126.82, -283.96, -119.91)
  const blue = 0x50596b
  row(w, lot, parts, 97.77, blue)
  const y = b.at(-284, -125.6)
  arch(w, 1.23, y - 0.12, 0.91, 3.14, 0.84, 0.063, limestone, iron)
  for (let i = 0; i < 16; i++) w.ledge(0x50525a, 0.42 + i * 0.108, y + 1.22, 0.038, 2.65, 0.056, 0.13)
  w.ledge(iron, 1.23, y + 2.56, 1.76, 0.1, 0.13, 0.11)
  for (const u of [0.31, 2.15]) w.ledge(ivory, u, y + 2.99, 0.4, 0.14, 0.25, 0.13)
  garage(w, 4.4, y + 0.15, 2.74, 0x32333b, false)
  w.ledge(limestone, w.len / 2, y + 3.04, w.len, 0.085, 0.14, 0.054)
  for (const u of [0.83, 1.63]) window(w, u, 92.66, 0.48, 1.25, iron, 1, 0)
  window(w, 1.23, 94.97, 1.28, 2.05, limestone, 2, 0.79)
  const panes = bay(
    w,
    [
      [2.7, -0.01],
      [3.41, 0.93],
      [5.3, 0.93],
      [6.04, -0.01],
    ],
    91.86,
    97.65,
    blue,
    parts,
  )
  for (const f of panes) {
    const u = f.len / 2
    for (const level of [92.01, 95.29]) {
      window(f, u, level, f.len - 0.24, 2.07, limestone, f.len > 1.5 ? 2 : 1, 0.79)
      f.ledge(limestone, u, level + 2.07, f.len - 0.07, 0.11, 0.14, 0.07)
    }
    f.face('flat', limestone, 0.12, 94.24, f.len - 0.24, 0.83, 0.035)
    f.face('flat', 0xccc2b3, 0.22, 94.34, f.len - 0.44, 0.63, 0.045)
    for (const h of [91.89, 97.56, 97.82]) f.ledge(limestone, u, h, f.len + 0.14, 0.14, 0.36, 0.072)
  }
  w.ledge(limestone, 4.36, 97.91, 2.02, 0.11, 0.2, 0.32)
}

function cottage(b: Batch, lot: Building, parts: Part[]) {
  const w = new Wall(b, -283.92, -133.34, -283.92, -127.85)
  const y = b.at(-284, -130)
  row(w, lot, parts, 92.49, iron)
  ridge(w, 0, w.len, 92.49, 93.93, 18.99, 0x66625e, iron, false)
  parts.push(volume(w, w.len / 2, -9.49, 1.1, 18.98, 92.49, 93.93))
  for (const [u, width] of [
    [1.28, 0.97],
    [2.75, 1.4],
    [4.22, 0.97],
  ]) {
    window(w, u, y + 1.17, width, 2.05, ivory, 1, 0.68)
    for (let i = 0; i < 7; i++) w.ledge(iron, u + width * (i / 6 - 0.5), y + 2.15, 0.034, 1.94, 0.052, 0.19)
    for (const h of [1.23, 2.44, 3.06]) w.ledge(iron, u, y + h, width + 0.05, 0.061, 0.053, 0.19)
  }
  w.ledge(iron, 2.74, y + 1.08, 5.38, 0.17, 0.46, 0.17)
  for (const u of [0.27, 5.22]) b.rod(limestone, w.pt(u, 92.55, 0.25), w.pt(2.75, 93.81, 0.25), 0.14)
  for (const h of [92.4, 92.57]) w.ledge(limestone, 2.74, h, 5.73, 0.1, 0.4, 0.15)
  for (let i = 0; i < 14; i++) w.ledge(0x857d73, 0.15 + i * 0.4, 92.31, 0.11, 0.23, 0.26, 0.12)
  const gate = new Wall(b, -283.86, -127.85, -283.86, -126.82)
  for (let i = 0; i < 11; i++) gate.ledge(iron, 0.03 + i * 0.097, y + 1.96, 0.04, 4.08, 0.06)
  for (const h of [0.17, 2.45, 3.82]) gate.ledge(iron, 0.51, y + h, 1.03, 0.08, 0.08)
  parts.push(volume(gate, 0.51, 0, 1.03, 0.09, y - 0.3, y + 4.02))
}

function door(w: Wall, u: number, y: number, width: number, paint: number, count = 1) {
  const span = width / count
  w.face('flat', iron, u - width / 2 - 0.09, y - 0.27, width + 0.18, 2.62, 0.032)
  for (let i = 0; i < count; i++) {
    const x = u - width / 2 + i * span
    w.face('flat', paint, x + 0.02, y - 0.22, span - 0.04, 2.48, 0.065)
    for (const h of [0.15, 1.1])
      w.face('flat', paint, x + 0.12, y + h, span - 0.24, h === 0.15 ? 0.71 : 0.99, 0.082, undefined, 0.52)
    w.ledge(0xb39a67, x + span * (i === 0 ? 0.8 : 0.2), y + 1.01, 0.06, 0.24, 0.06, 0.11)
  }
}

function escape(w: Wall, u: number, width: number, bottom: number, step: number, paint: number) {
  for (const h of [bottom, bottom + step]) {
    w.ledge(paint, u, h, width, 0.11, 1.17, 0.58)
    railing(w, u, h, width, 1.13, paint)
    for (const x of [u - width / 2, u + width / 2]) w.ledge(paint, x, h + 0.82, 0.058, 0.06, 1.1, 0.59)
  }
  for (const side of [-1, 1])
    w.b.rod(paint, w.pt(u - 0.72 + side * 0.29, bottom, 0.58), w.pt(u + 0.72 + side * 0.29, bottom + step, 0.58), 0.068)
  for (let i = 0; i < 12; i++) w.ledge(paint, u - 0.72 + i * 0.12, bottom + (step * i) / 12, 0.62, 0.045, 0.13, 0.58)
}

function triple(w: Wall, u: number, y: number, width: number, trim: number, rail = 0.54) {
  for (const side of [-1, 0, 1])
    window(w, u + side * width * 0.377, y, side === 0 ? width * 0.48 : width * 0.226, 1.82, trim, 1, rail)
  for (const h of [y, y + 1.86]) w.ledge(trim, u, h, width + 0.15, 0.12, 0.21, 0.11)
}

function roseHouse(b: Batch, lot: Building, parts: Part[]) {
  const w = new Wall(b, -283.94, -140.36, -283.94, -133.34)
  const rose = 0xbb9993,
    trim = 0x886962
  row(w, lot, parts, 100.6, rose)
  const y = b.at(-284, -137)
  arch(w, 1.62, y - 0.16, 1.16, 2.42, 0.29, 0.043, trim, iron)
  door(w, 1.62, y, 2.06, 0x482e2a, 2)
  door(w, 6.06, y + 0.14, 0.89, 0xa33827)
  window(w, 4.26, y + 0.77, 1.45, 1.46, limestone, 2)
  for (let i = 0; i < 8; i++) w.ledge(iron, 3.55 + i * 0.2, y + 1.49, 0.035, 1.53, 0.041, 0.16)
  for (let i = 0; i < 11; i++)
    for (const u of [3.21, 5.32, 6.79]) w.ledge(trim, u, y + 0.12 + i * 0.235, 0.29, 0.205, 0.18, 0.096)
  for (const h of [90.63, 93.73, 100.52]) w.ledge(trim, w.len / 2, h, w.len, 0.18, 0.27, 0.11)
  for (const u of [1.76, 5.31]) {
    triple(w, u, 90.94, 2.46, limestone)
    const sections = bay(
      w,
      [
        [u - 1.61, -0.02],
        [u - 0.6, 0.95],
        [u + 0.6, 0.95],
        [u + 1.61, -0.02],
      ],
      93.69,
      100.54,
      rose,
      parts,
    )
    for (const f of sections) {
      for (const h of [94.15, 97.39]) window(f, f.len / 2, h, f.len - 0.24, 1.99, limestone)
      f.face('flat', trim, 0.115, 96.36, f.len - 0.23, 0.81, 0.033)
      f.face('flat', rose, 0.195, 96.44, f.len - 0.39, 0.65, 0.064)
      for (const h of [93.78, 93.96, 100.41]) f.ledge(trim, f.len / 2, h, f.len + 0.11, 0.11, 0.19, 0.08)
    }
    for (const x of [u - 0.52, u + 0.52]) w.b.rod(trim, w.pt(x, 93.11, 0.06), w.pt(x, 93.72, 0.83), 0.14)
  }
  escape(w, 3.53, 1.94, 94.11, 3.24, trim)
}

// Cut the stair into the body behind the facade. The highest tread
// reaches the landing, keeping the entire public sidewalk at grade.
function entry(
  w: Wall,
  world: Walker,
  parts: Part[],
  u: number,
  n: number,
  paint: number,
  trim: number,
  top: number,
  round: boolean,
) {
  const width = 1.62,
    depth = n * 0.29 + 0.65,
    y = w.b.at(...point(w, u, 0))
  const stair = volume(w, u, -depth / 2, width, depth, y + 4.08, top)
  shell(w.b, parts, stair.p, stair.base, top, paint)
  const back = panel(w, u - width / 2, u + width / 2, -depth)
  door(back, width / 2, y + n * 0.171, 1.3, 0x4f3830, 2)
  for (let i = 0; i <= n; i++) {
    const run = i === n ? 0.65 : 0.29
    const v = -i * 0.29 - run / 2
    const center = w.pt(u, y + Math.min(n, i + 1) * 0.171 - 0.52, v)
    w.b.box(0x998d82, ...center, width, 1.04, run, w.yaw)
    world.box(...center, width, 1.04, run, w.yaw)
  }
  for (const x of [u - 0.86, u + 0.86]) {
    w.ledge(trim, x, y + 1.87, 0.15, 4.38, 0.25, 0.08)
    w.ledge(trim, x, y + 3.91, 0.28, 0.21, 0.32, 0.13)
    w.b.rod(iron, w.pt(x, y + 0.88, 0.01), w.pt(x, y + 0.88 + n * 0.171, -n * 0.29), 0.057)
  }
  if (round) {
    for (let i = 0; i < 12; i++) {
      const edge = (n: number) =>
        w.pt(u + 0.83 * Math.cos((Math.PI * n) / 12), y + 3.34 + 0.74 * Math.sin((Math.PI * n) / 12), 0.052)
      const a = edge(i),
        b = edge(i + 1)
      w.b.quad('flat', paint, b, a, [a[0], y + 4.1, a[2]], [b[0], y + 4.1, b[2]])
      w.b.rod(trim, a, b, 0.117)
    }
  } else w.ledge(trim, u, y + 4.03, 2.16, 0.24, 0.52, 0.14)
  return [
    point(w, u - width / 2, 0),
    point(w, u - width / 2, -depth),
    point(w, u + width / 2, -depth),
    point(w, u + width / 2, 0),
  ]
}

function grayHouse(b: Batch, world: Walker, lot: Building, parts: Part[]) {
  const w = new Wall(b, -283.94, -147.19, -283.94, -140.36)
  const paint = 0x918f89
  row(w, lot, parts, 98.65, paint, entry(w, world, parts, 1.21, 10, paint, ivory, 98.65, false))
  const y = b.at(-284, -144)
  w.face('flat', 0xbebbb6, 2.02, y - 0.46, 4.81, 1.99, 0.02)
  w.ledge(limestone, 3.82, y + 1.54, 3.6, 0.126, 0.18, 0.08)
  door(w, 6.22, y + 0.16, 0.75, iron)
  window(w, 4.21, y + 0.47, 1.01, 0.69, ivory, 3)
  triple(w, 4.17, 89.34, 2.87, ivory, 0.76)
  const face = bay(
    w,
    [
      [2.57, -0.02],
      [2.57, 0.85],
      [6.56, 0.85],
      [6.56, -0.02],
    ],
    91.86,
    98.8,
    paint,
    parts,
  )[1]
  for (const h of [92.54, 95.78]) {
    triple(face, 1.99, h, 3.31, ivory, 0.76)
    window(w, 1.27, h, 1.42, 1.88, ivory, 2, 0.77)
    face.ledge(limestone, 1.99, h + 2.04, 4.08, 0.19, 0.4, 0.1)
  }
  escape(w, 1.26, 2.22, 92.22, 3.24, iron)
  w.ledge(ivory, 3.42, 98.76, 6.97, 0.28, 1.45, 0.42)
}

export function taylorNorth(b: Batch, world: Walker, lot: Building): boolean {
  const parts: Part[] = []
  if (lot.id === '0131066' && lot.p.length === 13 && lot.p[8][0] === -284.34) blueHouse(b, lot, parts)
  else if (lot.id === '0084072' && lot.p.length === 8 && lot.p[3][0] === -284.89) cottage(b, lot, parts)
  else if (lot.id === '0057225' && lot.p.length === 14 && lot.p[7][0] === -285.61) roseHouse(b, lot, parts)
  else if (lot.id === '0082819' && lot.p.length === 12 && lot.p[5][0] === -284.93) grayHouse(b, world, lot, parts)
  else return false
  recordProfile(lot, parts)
  for (const { p, base, top } of parts) world.wall(p, base, top)
  return true
}
