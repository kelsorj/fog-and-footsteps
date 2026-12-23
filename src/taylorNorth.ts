// East side of Taylor, north of Sacramento. The cadastral outlines include
// projecting windows. Only the walls behind them meet the pavement.
import { type Batch, type Building, cell, Wall } from './geometry'
import { arch, bay, garage, ivory, ridge, shell, volume, panel, point, railing, type Part } from './houseDetails'
import { Vector3, Quaternion } from 'three'
import { parked } from './parkedCar'
import { shrub } from './houseDetails'
import { sign } from './materials'
import { hood } from './nobHillFronts'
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
  const stair = volume(w, u, -depth / 2, width, depth, y + Math.max(4.08, n * 0.171 + 2.45), top)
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
    if (!round) w.b.rod(iron, w.pt(x, y + 0.88, 0.01), w.pt(x, y + 0.88 + n * 0.171, -n * 0.29), 0.057)
  }
  if (round) {
    // The arch returns are dark masonry at stair level. Keep the rails
    // inside the cut-out so they remain visible from the pavement.
    for (const side of [-1, 1]) {
      const end = point(w, u + side * 0.81, 0),
        back = point(w, u + side * 0.81, -depth)
      const cheek = side === -1 ? new Wall(w.b, ...end, ...back) : new Wall(w.b, ...back, ...end)
      cheek.face('flat', trim, 0, y - 0.16, depth, 3.16, 0.018)
      cheek.ledge(limestone, depth / 2, y + 3, depth, 0.14, 0.071, 0.034)
      w.b.rod(
        iron,
        w.pt(u + side * 0.735, y + 0.88, 0.01),
        w.pt(u + side * 0.735, y + 0.88 + n * 0.171, -n * 0.29),
        0.057,
      )
    }
    if (n > 10) w.face('flat', paint, u - 0.81, y + 4.08, 1.62, n * 0.171 + 2.45 - 4.08, 0.042)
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

function buffHouse(b: Batch, world: Walker, lot: Building, parts: Part[]) {
  const w = new Wall(b, -283.97, -154.34, -283.97, -147.19)
  const paint = 0xb69c74,
    trim = 0x37413a
  const y = b.at(-284, -151)
  row(w, lot, parts, 98.04, paint, entry(w, world, parts, 5.31, 6, paint, trim, 98.04, true))
  // Third floor set back behind the two curved bays, above the lower rear.
  const attic = volume(w, 3.55, -5.42, 6.85, 7.58, 98.04, 100.56)
  shell(b, parts, attic.p, attic.base, attic.top, paint)
  const front = panel(w, 0.13, 6.98, -1.63)
  for (const u of [1.68, 5.17]) window(front, u, 98.54, 2.12, 1.69, trim, 3)
  for (const u of [1.83, 5.32]) {
    const sides = bay(
      w,
      [
        [u - 1.62, -0.01],
        [u - 0.74, 0.86],
        [u + 0.74, 0.86],
        [u + 1.62, -0.01],
      ],
      91.2,
      98.04,
      paint,
      parts,
    )
    for (const f of sides) {
      for (const level of [91.93, 95.14]) window(f, f.len / 2, level, f.len - 0.41, 2.09, trim)
      for (const h of [91.23, 97.95]) f.ledge(trim, f.len / 2, h, f.len + 0.17, 0.16, 0.26, 0.078)
    }
    for (const x of [u - 0.68, u + 0.68]) b.rod(trim, w.pt(x, 90.88, 0.16), w.pt(x, 91.2, 0.88), 0.14)
  }
  for (const [u, width] of [
    [0.6, 0.64],
    [1.81, 1.02],
    [3.01, 0.64],
  ])
    window(w, u, 89.26, width, 1.51, trim)
  door(w, 0.68, y - 0.32, 0.66, trim)
  for (const u of [1.87, 2.86]) window(w, u, y + 0.24, 0.78, 0.77, trim)
  w.ledge(trim, 5.31, 90.97, 3.12, 0.14, 1.24, 0.52)
  for (const u of [4.09, 6.52]) b.rod(trim, w.pt(u, 90.16, 0.06), w.pt(u, 90.91, 0.93), 0.14)
}

function mintHouse(b: Batch, world: Walker, lot: Building, parts: Part[]) {
  const w = new Wall(b, -283.97, -161.52, -283.97, -154.34)
  const mint = 0xb1c8ba,
    trim = 0x455653
  const y = b.at(-284, -158)
  const recess = entry(w, world, parts, 6.06, 15, mint, trim, 96.73, true)
  row(w, lot, parts, 96.73, mint, recess)
  for (const [u, width] of [
    [0, 5.25],
    [6.87, 0.31],
  ]) {
    w.face('flat', trim, u, y - 0.51, width, 3.11, 0.021)
    w.ledge(limestone, u + width / 2, y + 2.56, width, 0.236, 0.23, 0.083)
  }
  garage(w, 2.52, y, 3.99, 0x273432, false)
  window(w, 6.06, y + 4.3, 0.71, 1.26, ivory)
  for (const [level, width] of [
    [89.93, 3.86],
    [93.13, 4.86],
  ]) {
    const c = 3.14
    const faces = bay(
      w,
      [
        [c - width / 2, -0.04],
        [c - width / 2, 0.35],
        [c - 1.16, 0.35],
        [c - 0.84, 0.81],
        [c + 0.84, 0.81],
        [c + 1.16, 0.35],
        [c + width / 2, 0.35],
        [c + width / 2, -0.04],
      ],
      level - 0.18,
      level + 2.45,
      mint,
      parts,
    )
    for (const i of [1, 2, 3, 4, 5]) {
      const f = faces[i]
      window(f, f.len / 2, level, f.len - 0.09, 2.19, ivory, 1, 0.67)
      for (const h of [level - 0.08, level + 2.29]) f.ledge(ivory, f.len / 2, h, f.len + 0.13, 0.15, 0.27, 0.07)
    }
    for (const u of [1.68, 2.74, 3.74, 4.8]) w.ledge(trim, u, level - 0.29, 0.16, 0.32, 0.29, 0.16)
  }
  railing(w, 3.24, 93.07, 4.97, 0.94, iron)
  for (const h of [96.19, 96.77]) w.ledge(limestone, 3.59, h, 7.27, 0.15, 0.51, 0.09)
  const rear = volume(w, 3.9, -14.51, 5.82, 12.71, 96.73, 98.86)
  shell(b, parts, rear.p, rear.base, rear.top, mint)
  const screen = panel(w, 0.21, 6.93, -0.58)
  window(screen, 3.36, 96.79, 6.67, 1.96, limestone, 12)
  for (const u of [1.18, 5.73]) {
    const garden = volume(w, u, -5.15, 1.56, 5.28, 96.73, 99.64)
    shell(b, parts, garden.p, garden.base, garden.top, trim)
  }
}

// At Sacramento the three timber arches are under a projecting cream
// balcony, with a narrower second set of lights below a steep metal roof.
function threeArches(b: Batch, lot: Building, parts: Part[]) {
  const w = new Wall(b, -265.96, -112.54, -259.86, -112.54)
  const frame = 0x332e2c,
    timber = 0x794026
  const top = 100.18
  shell(
    b,
    parts,
    [lot.p[0], lot.p[1], point(w, 0, 0), point(w, w.len, 0), lot.p[4], lot.p[5]],
    lot.base,
    top,
    limestone,
  )
  const y = b.at(-263, -112.54)
  w.face('flat', 0x332a26, 0, y - 1, w.len, 5.31, 0.023)
  for (let i = 0; i < 3; i++) {
    const u = 1.09 + i * 1.96
    arch(w, u, y - 0.23, 0.92, 3.69, 0.59, 0.079, timber, iron)
    for (const x of [u - 0.94, u + 0.94]) w.ledge(timber, x, y + 1.58, 0.17, 4.05, 0.24, 0.09)
    for (let k = 0; k < 2; k++) {
      const l = u - 0.84 + k * 0.85
      w.face('glass', 0x667980, l, y - 0.12, 0.83, 3.51, 0.099, cell(16 + i * 2 + k))
      for (let j = 0; j < 4; j++) w.face('flat', frame, l + 0.185 * j, y - 0.18, 0.039, 3.64, 0.126)
    }
    for (const h of [0.47, 1.18, 2.92, 3.42]) w.ledge(frame, u, y + h, 1.76, 0.052, 0.071, 0.15)
    w.ledge(frame, u, y + 1.57, 0.092, 3.81, 0.09, 0.15)
  }
  const balcony = volume(w, 3.05, 0.58, 6.22, 1.42, 93.05, 93.3)
  shell(b, parts, balcony.p, balcony.base, balcony.top, limestone)
  railing(w, 3.05, 93.25, 6.13, 1.26, frame)
  for (const u of [1.11, 3.05, 4.99]) {
    for (const level of [93.34, 96.59]) {
      const offset = level === 93.34 ? 1.27 : 0.07
      const f = panel(w, u - 0.975, u + 0.975, offset)
      f.face('flat', frame, 0.17, level, 1.61, 0.91, 0.036)
      f.face('flat', ivory, 0.24, level + 0.062, 1.47, 0.79, 0.054)
      f.face('flat', frame, 0.61, level + 0.23, 0.73, 0.44, 0.072)
      f.face('flat', 0x655c56, 0.67, level + 0.28, 0.61, 0.34, 0.085)
      window(w, u, level + 1.03, 1.64, 2.16, frame, 2, 0.71)
      w.ledge(frame, u, level + 1.39, 1.64, 0.05, 0.083, 0.08)
      for (const side of [-1, 1])
        b.rod(frame, w.pt(u, level + 3.56, 0.13), w.pt(u + side * 0.87, level + 3.15, 0.13), 0.07)
    }
  }
  for (const h of [96.58, 100.12]) w.ledge(ivory, 3.05, h, 6.29, 0.19, 0.32, 0.12)
  // Recess the upper roof between sloped screens at both ends.
  for (const [v, sign] of [
    [0, -1],
    [-13.91, 1],
  ]) {
    const at = (u: number, y: number) => w.pt(u, y, v + (y - top) * sign * 0.48)
    const a = at(0.16, top),
      b1 = at(5.94, top),
      c = at(5.09, 102.91),
      d = at(1.01, 102.91)
    b.quad('flat', 0x756f68, a, b1, c, d)
    b.triangle('flat', 0x887f77, a, d, w.pt(0.16, top, v + sign * 1.31))
    b.triangle('flat', 0x887f77, b1, c, w.pt(5.94, top, v + sign * 1.31))
    for (let j = 0; j < 9; j++) b.rod(frame, at(0.16 + j * 0.7225, top), at(1.01 + j * 0.51, 102.91), 0.061)
  }
  for (const depth of [-3.59, -10.45]) {
    const high = volume(w, 3.05, depth, 4.23, 4.58, top, 102.91)
    shell(b, parts, high.p, top, high.top, 0xafa79d)
  }
}

// The Taylor side of 1190 has a service entrance. The address and brass
// canopy posts are on Sacramento, between the two clipped street trees.
function corner(b: Batch, world: Walker, lot: Building, parts: Part[]) {
  const paint = 0xe6e2d7,
    trim = 0x33363a,
    brass = 0xc2a264
  const w = new Wall(b, -283.94, -112.46, -267.92, -112.46)
  const side = new Wall(b, -283.94, -119.91, -283.94, -112.46)
  const rear = new Wall(b, -267.92, -119.91, -283.94, -119.91)
  const east = new Wall(b, -267.92, -112.46, -267.92, -119.91)
  const block = volume(w, w.len / 2, -3.725, w.len, 7.45, lot.base, 127.55)
  shell(b, parts, block.p, lot.base, block.top, paint)
  const y = b.at(-274.64, -112.46)
  const mid = 9.3
  w.face('flat', iron, 0, y - 0.44, w.len, 0.59, 0.03)
  for (let i = 0; i < 7; i++) window(w, 0.58 + i * 0.46, y + 1.93, 0.34, 0.44, ivory)
  window(w, mid, y - 0.04, 3.02, 2.94, trim, 3, 0.84)
  w.ledge(brass, mid, y + 0.07, 1.23, 0.105, 0.14, 0.134)
  w.ledge(brass, mid + 0.43, y + 1.09, 0.052, 0.49, 0.07, 0.123)
  window(w, 13.91, y + 1.1, 2.19, 1.54, trim, 3, 0.75)
  hood(w, mid, y + 2.72, 3.88, 2.91, 0.59)
  w.face(
    'label',
    0xffffff,
    mid - 0.44,
    y + 2.78,
    0.88,
    0.31,
    2.93,
    sign('1190', '#211e1f', '#fff9ed', 'italic bold 90px Georgia'),
  )
  for (const u of [mid - 1.83, mid + 1.83]) {
    b.post(brass, ...w.pt(u, y - 0.19, 2.8), 2.84, 0.075)
    world.box(...w.pt(u, y + 1.2, 2.8), 0.088, 2.65, 0.088)
  }
  garage(side, 5.46, y - 0.09, 2.63, 0xcec8b9, false)
  door(side, 3.36, y - 0.13, 1.06, trim)
  garage(side, 1.23, y - 0.21, 2.12, 0x47474a, false)
  const faces = [
    bay(
      w,
      [
        [0.04, -0.03],
        [0.04, 0.85],
        [3.51, 0.85],
        [3.51, -0.03],
      ],
      92.14,
      127.54,
      paint,
      parts,
    )[1],
    bay(
      w,
      [
        [6.05, -0.03],
        [6.05, 0.85],
        [9.73, 0.85],
        [9.73, -0.03],
      ],
      92.14,
      127.54,
      paint,
      parts,
    )[1],
    bay(
      side,
      [
        [4.07, -0.03],
        [4.07, 0.84],
        [7.44, 0.84],
        [7.44, -0.03],
      ],
      92.14,
      127.54,
      paint,
      parts,
    )[1],
  ]
  for (let i = 0; i < 11; i++) {
    const level = 92.45 + i * 3.15
    for (const face of faces) {
      window(face, face.len / 2, level + 0.39, face.len - 0.17, 2.26, trim, 1, 0.73)
      for (const f of [0.24, 0.76]) face.ledge(trim, face.len * f, level + 1.52, 0.064, 2.26, 0.058, 0.068)
      face.ledge(trim, face.len / 2, level + 0.86, face.len - 0.16, 0.057, 0.061, 0.08)
    }
    window(w, 4.89, level + 0.68, 0.63, 1.48, ivory)
    for (const [f, u, width] of [
      [w, 12.88, 6.12],
      [side, 1.95, 3.63],
    ] as const) {
      window(f, u, level + 0.19, width - 0.55, 2.53, trim, width > 4 ? 4 : 2, 0.78)
      f.ledge(trim, u, level, width, 0.126, 1.42, 0.72)
      railing(f, u, level, width, 1.38, trim)
      for (const x of [u - width / 2, u + width / 2]) f.ledge(trim, x, level + 0.82, 0.052, 0.056, 1.37, 0.69)
    }
    if (i < 10) {
      for (const u of [10.26, 10.85]) b.rod(0xaca9a4, w.pt(u, level, 0.71), w.pt(u + 1.45, level + 3.15, 0.71), 0.062)
      for (let j = 0; j < 10; j++) w.ledge(0xaca9a4, 10.55 + 0.145 * j, level + 0.315 * j, 0.62, 0.03, 0.19, 0.71)
    }
    for (const u of [1.82, 5.65, 10.38, 14.24]) window(rear, u, level + 0.67, 2.78, 1.74, trim, 3)
    for (const u of [1.86, 5.55]) window(east, u, level + 0.67, 2.78, 1.74, trim, 3)
  }
  for (const [u, width, high] of [
    [2.61, 2.92, 131.04],
    [9.44, 4.39, 131.86],
  ]) {
    const pent = volume(w, u, -5.78, width, 2.84, 127.55, high)
    shell(b, parts, pent.p, pent.base, high, paint)
  }
  const vent = volume(w, 16.96, -1, 1.99, 2, lot.base, 92.84)
  shell(b, parts, vent.p, vent.base, vent.top, paint)
  for (let i = 0; i < 12; i++) w.ledge(trim, 17.08, y + 0.11 + i * 0.129, 1.52, 0.056, 0.063, 0.061)
}

// 1170 Sacramento. A central lobby separates two open carriageways that
// join behind the core. The upper apartment footprint bridges all three.
const stone = 0xccbdac,
  soffit = 95.28
function arcade(w: Wall, from: number, to: number, spring: number, rise: number, depth: number) {
  const edge = (i: number, v: number) => w.pt(from + ((to - from) * i) / 10, spring + rise * (1 - (i / 5 - 1) ** 2), v)
  for (let i = 0; i < 10; i++) {
    const a = edge(i, 0),
      c = edge(i + 1, 0),
      r = edge(i, -depth),
      s = edge(i + 1, -depth)
    w.b.quad('flat', stone, a, c, [c[0], soffit, c[2]], [a[0], soffit, a[2]])
    w.b.quad('flat', stone, s, r, [r[0], soffit, r[2]], [s[0], soffit, s[2]])
    w.b.quad('flat', 0xb3a494, a, r, s, c)
    w.b.rod(0xb6a591, a, c, 0.078)
  }
}

function drive(
  w: Wall,
  world: Walker,
  u: number,
  distance: number,
  run: number,
  start: number,
  end: number,
  width: number,
) {
  const height = 0.16
  const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.atan2(end - start, run))
  const length = Math.hypot(run, end - start)
  const center = w.pt(u, (start + end - height) / 2, -distance - run / 2)
  w.b.solid('box', 0x5a5856, ...center, width, height, length, 0, 'matte', q)
  world.box(...center, width, height, length, q)
}

function entrance(w: Wall, world: Walker) {
  const b = w.b,
    u = 9.6,
    base = 88.56,
    top = base + 8 * 0.164
  for (let i = 0; i <= 8; i++) {
    const depth = i === 8 ? 3.1 : 0.35
    const center = w.pt(u, base + 0.164 * Math.min(i + 1, 8) - 1, -0.38 - 0.35 * i - depth / 2)
    b.box(ivory, ...center, 4.38, 2, depth)
    world.box(...center, 4.38, 2, depth)
  }
  const back = panel(w, 7.4, 11.8, -6.28)
  const brass = 0x94774e
  door(back, 2.2, top, 2.02, 0x684e34, 2)
  back.face('glass', 0x926f45, 1.22, top + 0.05, 1.96, 2.77, 0.088, cell(24))
  for (let j = 0; j <= 16; j++)
    back.ledge(brass, 1.22 + j * 0.1225, top + 1.43, j === 8 ? 0.084 : 0.028, 2.84, 0.045, 0.125)
  for (const h of [0.08, 0.54, 1.51, 2.13, 2.79]) back.ledge(brass, 2.2, top + h, 2.04, 0.066, 0.066, 0.13)
  back.face(
    'label',
    0xffffff,
    1.65,
    top + 3.03,
    1.1,
    0.31,
    0.052,
    sign('1170', '#c9b9a5', '#3b3129', 'bold 92px Georgia'),
  )
  w.face(
    'label',
    0xffffff,
    12.25,
    base + 1.79,
    0.69,
    0.19,
    0.052,
    sign('1170', '#342b21', '#c7af80', 'bold 86px Georgia'),
  )
  for (const side of [-1, 1]) {
    const rail = u + side * 1.37
    for (const d of [0.52, 3.13, 4.09]) b.post(iron, ...w.pt(rail, d < 1 ? base + 0.11 : top, -d), 0.93, 0.053)
    b.rod(iron, w.pt(rail, base + 1.04, -0.52), w.pt(rail, top + 0.93, -3.13), 0.063)
    b.rod(iron, w.pt(rail, top + 0.93, -3.13), w.pt(rail, top + 0.93, -4.09), 0.063)
    w.ledge(0x615c54, u + side * 1.79, top + 0.24, 0.62, 0.5, 0.62, -5.63)
    b.solid('cone', 0x405136, ...w.pt(u + side * 1.79, top + 1, -5.63), 0.71, 1.12, 0.71)
  }
  for (let i = 0; i < 2; i++) {
    const v = -1.57 - 2.58 * i
    b.post(iron, ...w.pt(u, 93.29, v), soffit - 93.29, 0.037)
    b.solid('cone', iron, ...w.pt(u, 93.22, v), 0.69, 0.29, 0.69)
    b.solid('post', 0xb69d76, ...w.pt(u, 92.78, v), 0.54, 0.67, 0.54)
    b.solid('ball', iron, ...w.pt(u, 92.4, v), 0.46, 0.25, 0.46)
    for (const x of [-0.27, 0, 0.27]) b.post(iron, ...w.pt(u + x, 92.45, v + 0.29), 0.69, 0.043)
  }
}

function apartmentWindows(w: Wall, u: number, y: number, width: number) {
  w.face('flat', 0x5f584f, u - width / 2, y, width, 2.46, 0.027)
  w.face(
    'glass',
    0xa6b0b7,
    u - width / 2 + 0.075,
    y + 0.08,
    width - 0.15,
    2.3,
    0.041,
    cell(16 + (Math.floor(y + u) % 16)),
  )
  for (const f of [-0.27, 0.27]) w.face('flat', 0xa9a29a, u + width * f - 0.03, y, 0.06, 2.46, 0.061)
  w.face('flat', 0xaaa69e, u - width / 2, y + 0.69, width, 0.062, 0.064)
}

function tower(b: Batch, world: Walker, lot: Building, parts: Part[]) {
  const w = new Wall(b, -255.16, -112.72, -235.96, -112.72)
  const east = new Wall(b, -235.96, -112.72, -235.96, -160.72)
  const west = new Wall(b, -255.16, -160.72, -255.16, -112.72)
  const north = new Wall(b, -235.96, -160.72, -255.16, -160.72)
  const body = volume(w, 9.6, -24, 19.2, 48, soffit, 155.76)
  shell(b, parts, body.p, soffit, body.top, stone)
  b.quad('flat', 0xb3a38f, w.pt(0, soffit), w.pt(0, soffit, -48), w.pt(19.2, soffit, -48), w.pt(19.2, soffit))
  const pier = (u: number, v: number, width: number, depth: number) => {
    const piece = volume(w, u, v, width, depth, lot.base, soffit)
    shell(b, parts, piece.p, piece.base, piece.top, stone)
  }
  pier(9.6, -24.62, 8.12, 36.68)
  for (const u of [6.47, 12.73]) pier(u, -3.14, 1.86, 6.28)
  for (const [l, r] of [
    [0.74, 5.54],
    [7.4, 11.8],
    [13.66, 18.46],
  ])
    arcade(w, l, r, 94.15, 0.53, 0.68)
  entrance(w, world)
  // Keep the columns on the outside of the drives. The ground falls
  // away below the raised deck at the rear, beyond the last arches.
  for (const f of [east, west]) {
    for (let i = 0; i < 12; i++) {
      const start = i * 4
      const col = volume(f, start + 0.37, -0.37, 0.74, 0.74, lot.base, soffit)
      shell(b, parts, col.p, col.base, col.top, stone)
      arcade(f, start + 0.74, start + 4, 94.23, 0.48, 0.74)
    }
  }
  for (const u of [0.37, 18.83]) pier(u, u < 1 ? -0.37 : -47.63, 0.74, 0.74)
  for (const u of [3.14, 16.06]) {
    drive(w, world, u, 0, 14.4, u < 9 ? 88.68 : 88.5, 89.82, 4.8)
    drive(w, world, u, 14.4, 28.56, 89.82, 89.82, 4.8)
  }
  drive(w, world, 9.6, 42.96, 5.04, 89.82, 89.82, 17.72)
  for (let i = 0; i < 6; i++) w.ledge(0x56493a, 9.6, 89.92 + i * 0.15, 17.76, 0.08, 0.08, -47.81)
  parts.push(volume(w, 9.6, -47.81, 17.76, 0.1, lot.base, 90.83))
  const site = { w, lot, parts, near: true, owned: [] }
  parked(site, 1.91, -18, 89.82, 0xd8d5cd)
  parked(site, 1.91, -28, 89.82, 0x353437)
  parked(site, 17.26, -23, 89.82, 0x485965)
  // Preserve the narrow planted side passage visible from Sacramento.
  const gate = panel(w, -4.69, 0, -0.22)
  for (let i = 0; i < 24; i++) gate.ledge(iron, 0.1 + i * 0.195, 89.47, 0.034, 2.4, 0.059)
  for (const y of [88.65, 90.32]) gate.ledge(iron, 2.35, y, 4.7, 0.056, 0.056)
  parts.push(volume(gate, 2.35, 0, 4.7, 0.08, lot.base, 90.65))
  for (let i = 0; i < 8; i++) shrub(w, -1.18 - (i % 3) * 1.05, -1.4 - i * 1.3, 1.24)
  for (const f of [w, north, east, west]) {
    const short = f.len < 20,
      groups = short ? 3 : 9,
      pitch = f.len / groups
    for (let i = 0; i < groups; i++) {
      const x = (i + 0.5) * pitch
      const glazing =
        short && i !== 1
          ? bay(
              f,
              [
                [x - 2.36, -0.02],
                [x - 2.36, 0.89],
                [x + 2.36, 0.89],
                [x + 2.36, -0.02],
              ],
              95.68,
              155.46,
              stone,
              parts,
            )[1]
          : panel(f, x - 2.36, x + 2.36, 0)
      for (let k = 0; k < 19; k++) {
        const y = 95.69 + 3.14 * k
        apartmentWindows(glazing, 2.36, y + 0.24, i === 1 && short ? 2.67 : 4.31)
        if (!short && i % 2 === 1) {
          f.ledge(stone, x, y + 0.14, 4.75, 0.22, 1.16, 0.48)
          f.face('flat', 0x655e52, x - 2.3, y + 0.29, 4.6, 0.52, 1.04)
          f.ledge(iron, x, y + 0.99, 4.61, 0.047, 0.053, 1.045)
          for (const dx of [-2.29, 0, 2.29]) f.face('flat', iron, x + dx - 0.03, y + 0.29, 0.06, 0.71, 1.061)
        }
      }
    }
  }
  // The raised roof is cruciform. Keep the roof camera low elsewhere.
  for (const [v, width, d] of [
    [-24, 10.99, 11.92],
    [-14.56, 5.71, 6.96],
    [-33.44, 5.71, 6.96],
  ]) {
    const pent = volume(w, 9.6, v, width, d, 155.76, 160.74)
    shell(b, parts, pent.p, pent.base, pent.top, stone)
  }
}

export function taylorNorth(b: Batch, world: Walker, lot: Building): boolean {
  const parts: Part[] = []
  if (lot.id === '0131066' && lot.p.length === 13 && lot.p[8][0] === -284.34) blueHouse(b, lot, parts)
  else if (lot.id === '0084072' && lot.p.length === 8 && lot.p[3][0] === -284.89) cottage(b, lot, parts)
  else if (lot.id === '0057225' && lot.p.length === 14 && lot.p[7][0] === -285.61) roseHouse(b, lot, parts)
  else if (lot.id === '0082819' && lot.p.length === 12 && lot.p[5][0] === -284.93) grayHouse(b, world, lot, parts)
  else if (lot.id === '0058428' && lot.p.length === 14 && lot.p[7][0] === -285.45) buffHouse(b, world, lot, parts)
  else if (lot.id === '0051475' && lot.p.length === 9 && lot.p[2][0] === -284.86) mintHouse(b, world, lot, parts)
  else if (lot.id === '0073334' && lot.p.length === 6 && lot.p[0][0] === -284.38) corner(b, world, lot, parts)
  else if (lot.id === '0143184' && lot.p.length === 6 && lot.p[1][0] === -266.04) threeArches(b, lot, parts)
  else if (lot.id === '0003110' && lot.p.length === 38 && lot.p[2][0] === -255.3) tower(b, world, lot, parts)
  else return false
  recordProfile(lot, parts)
  for (const { p, base, top } of parts) world.wall(p, base, top)
  return true
}
