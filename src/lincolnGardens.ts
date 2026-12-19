import { Wall } from './geometry'
import type { Scene } from './irving'
import {
  arch,
  bay,
  garage,
  hip,
  iron,
  ivory,
  panel,
  point,
  railing,
  ridge,
  roundel,
  shell,
  shrub,
  slate,
  stair,
  volume,
  windowPane,
} from './houseDetails'

const clay = 0x974e36,
  wood = 0x5b352b,
  shingle = 0x524b48

function edge({ b, p }: Scene, i: number) {
  return new Wall(b, ...p[i], ...p[(i + 1) % p.length])
}

function bank(s: Scene, positions: number[], out = 2.4) {
  for (const u of positions) shrub(s.w, u, out + 0.28 * Math.sin(u), 1.5 + 0.34 * Math.cos(2 * u))
}

function chimney({ w, parts }: Scene, u: number, v: number, bottom: number, top: number, color = 0x874539) {
  w.ledge(color, u, (top + bottom) / 2, 0.84, top - bottom, 0.85, v)
  w.ledge(iron, u, top - 0.1, 0.99, 0.2, 1, v)
  parts.push(volume(w, u, v, 0.84, 0.85, bottom, top))
}

// Use the crest for clearance only over the pitched section, not the entire lot.
function peak(
  s: Scene,
  left: number,
  right: number,
  low: number,
  high: number,
  depth: number,
  color: number,
  tile = shingle,
) {
  ridge(s.w, left, right, low, high, depth, tile, color, false)
  s.parts.push(volume(s.w, (left + right) / 2, -depth / 2, (right - left) * 0.64, depth, low, high))
}

export function bungalow(s: Scene) {
  const { w, b, p, parts, base } = s
  shell(b, parts, p, base, 65.23, ivory, shingle)
  peak(s, 0, w.len, 65.23, 66.77, 8.4, ivory)
  windowPane(w, 3.3, 61.95, 4.06, 2.12, 3, 0, wood)
  const porch = edge(s, 0)
  w.ledge(0xcfc8c2, w.len / 2, 61.47, w.len, 0.13, 0.23, 0.09)
  arch(porch, porch.len / 2, 61.14, 0.75, 1.81, 0.39, 0.05, ivory, wood)
  stair(porch, porch.len / 2, 60.1, 1.44, 1.04, ivory, parts, s.near)
  for (const u of [2.1, 5.9, 10.1, 12.2]) windowPane(edge(s, 6), u, 62.15, 1.45, 1.83, 2, 0, wood)
  bank(s, [1.3, 2.7, 5.2])
}

export function scalloped(s: Scene) {
  const { w, parts, b, p, base } = s
  shell(b, parts, p, base, 67.72, ivory)
  garage(w, 2.2, 60, 2.82, 0x833932, false)
  w.ledge(ivory, 2.44, 62.54, 4.93, 0.25, 0.42, 0.19)
  for (let j = 0; j < 4; j++) arch(w, 0.68 + j * 1.16, 62.81, 0.5, 1.19, 0.21, 0.13, wood, slate)
  for (let j = 0; j < 3; j++) arch(w, 1.25 + j * 1.16, 65.08, 0.51, 1.24, 0.54, 0.06, wood, slate)
  w.ledge(wood, 2.4, 65.04, 3.68, 0.12, 0.25, 0.12)
  for (const side of [-1, 1]) w.ledge(clay, 2.45 + side * 1.83, 67.72, 1.38, 0.16, 0.32, 0.1)
  // Curved pediment and small attic light above the three round heads.
  for (let j = 0; j < 15; j++) {
    const u = (j - 7) * 0.18
    const h = 0.21 + 0.63 * Math.sqrt(Math.max(0, 1 - u * u))
    w.ledge(ivory, 2.44 + u, 67.7 + h / 2, 0.182, h + 0.04, 0.31, -0.1)
  }
  parts.push(volume(w, 2.44, -0.1, 2.72, 0.31, 67.72, 68.56))
  roundel(w, 2.44, 67.81, 0.26, 18, 0.09)
  const door = edge(s, 0)
  arch(door, door.len / 2, 61.85, 0.78, 1.94, 0.65, 0.05, ivory, wood)
  stair(door, door.len / 2, 60, 1.54, 1.85, clay, parts, s.near)
  windowPane(door, door.len / 2, 65.38, 1.12, 1.4, 2, 0, wood)
}

export function whitePeak(s: Scene) {
  const { w, b, p, base, parts } = s
  shell(b, parts, p, base, 67.51, 0xece9e2)
  peak(s, 0, 4.19, 67.51, 69.54, 9.82, ivory)
  garage(w, 2.28, 59.76, 2.82, ivory, true)
  arch(w, 0.83, 62.81, 0.52, 1.08, 0.24, 0.06, ivory, iron)
  windowPane(w, 2.61, 62.86, 1.51, 1.35, 2)
  windowPane(w, 2.09, 65.43, 2.19, 1.79, 3)
  for (const u of [0.72, 3.46]) w.ledge(0x64726b, u, 66.32, 0.48, 1.8, 0.12, 0.08)
  const side = edge(s, 2)
  arch(side, 1.3, 62.47, 0.94, 1.72, 0.57, 0.05, ivory, wood)
  stair(side, 1.3, 59.98, 1.67, 2.49, ivory, parts, s.near)
  windowPane(side, 2, 65.38, 2.85, 1.72, 3)
  bank(s, [6.74, 7.97])
}

export function blue(s: Scene) {
  const { w, p, b, parts, base } = s
  const color = 0x839bab
  shell(b, parts, p, base, 68.53, color)
  garage(w, 1.75, 59.72, 2.8, 0x5f6566, false)
  w.face('flat', iron, 4.16, 59.58, 1.16, 2.43, 0.04)
  const front = bay(
    w,
    [
      [0.06, -0.01],
      [0.06, 0.93],
      [w.len - 0.06, 0.93],
      [w.len - 0.06, -0.01],
    ],
    62.44,
    68.53,
    color,
    parts,
  )[1]
  for (const y of [63.05, 65.94]) {
    windowPane(front, 2.79, y, 4.62, 1.93, 4, 0, iron)
    windowPane(edge(s, 3), 1.25, y, 2, 1.93, 2, 0, iron)
    if (s.near) railing(front, 2.79, y, 4.8, 0.24)
    for (const x of [3, 7.4, 11.2]) windowPane(edge(s, 6), x, y, 1.66, 1.83, 2, 0, iron)
  }
  front.ledge(iron, 2.8, 68.43, 5.96, 0.22, 0.82, 0.27)
}

export function villa(s: Scene) {
  const { w, b, p, base, parts } = s
  const pink = 0xebb7ad,
    trim = 0xf7d4bf
  // Low projection on Lincoln Way, front steps on 28th. The raised
  // center ends short of the parapet on both street elevations.
  const end = point(w, 0, -2.64)
  shell(b, parts, [...p.slice(2, 6), p[10], ...p.slice(11), end], base, 67.45, pink)
  shell(b, parts, volume(w, 2.48, -1.35, 4.96, 2.7, base, 64.2).p, base, 64.2, pink)
  shell(b, parts, volume(w, 3.94, -9.47, 7.63, 6.21, 67.45, 69.88).p, 67.45, 69.88, pink)
  const north = new Wall(b, ...end, ...p[2])
  windowPane(north, 1.1, 65.61, 0.97, 1.06, 1, 0, trim)
  windowPane(north, 3.82, 65.05, 3.23, 1.67, 3, 0, trim)
  for (const u of [-0.03, 6.03]) chimney(s, u, -3.04, 64.19, 69.62, pink)
  north.ledge(pink, 3.03, 68.12, 6.08, 1.38, 0.28, -0.09)
  windowPane(w, 2.48, 61.35, 3.58, 1.69, 3, 0, trim)
  const wing = edge(s, 18)
  windowPane(wing, 1.44, 65.13, 1.15, 1.2, 1, 0, trim)
  const door = edge(s, 15)
  arch(door, 2.14, 61.43, 0.88, 1.6, 0.22, 0.05, pink, wood)
  stair(door, 2.14, 59.75, 1.75, 1.68, 0xcea592, parts, s.near)
  door.ledge(trim, door.len / 2, 64.2, door.len + 0.16, 0.22, 1.82, 0.86)
  for (const u of [1.09, 2.87]) windowPane(door, u, 65.1, 1.2, 1.68, 1, 0, trim)
  const east = edge(s, 17)
  for (const u of [1.31, 3.51, 5.71])
    windowPane(east, u, 65.12, u === 3.51 ? 1.84 : 0.94, 1.69, u === 3.51 ? 3 : 1, 0, trim)
  windowPane(east, 3.54, 62.16, 3.32, 1.67, 3, 0, trim)
  garage(east, 3.17, 59.54, 2.92, trim, true)
  windowPane(east, 5.5, 60.57, 1.01, 1.02, 1, 0, trim)
  for (const f of [east, door]) {
    f.ledge(pink, f.len / 2, 67.68, f.len, 0.51, 0.26, -0.06)
    railing(f, f.len / 2, 67.91, f.len, 0)
    for (const u of [0.29, f.len - 0.29]) f.ledge(pink, u, 68.21, 0.61, 1.62, 0.6, -0.14)
  }
  for (const u of [-0.46, 0.94, 5.67, 7.14]) shrub(east, u, 3.6, 1.91)
  for (const u of [0.75, 1.99, 5.03, 6.31]) shrub(east, u, 6.8, 1.29)
  const west = edge(s, 4)
  for (const u of [1, 2.57, 4.1]) windowPane(west, u, 65.05, 1.12, 1.72, 2, 0, trim)
  windowPane(west, 2.57, 61.6, 3.36, 1.76, 3, 0, trim)
  west.ledge(pink, 2.58, 67.74, 5.2, 0.66, 0.37, -0.1)
  for (const u of [8.27, 12.42]) chimney(s, u, -5.47, 67.4, 68.83, pink)
  bank(s, [0.84, 2.06, 3.8, 5.1, 6.6, 8.7, 10.4], 1.38)
  bank(s, [0.54, 2.04, 5.8, 7.2], 3.21)
}

export function outbuilding({ w, b, parts, p, base }: Scene) {
  shell(b, parts, p, base, 62.46, 0xb3a69a, 0x846d58)
  w.ledge(iron, w.len / 2, 62.37, w.len, 0.17, 0.17, 0.045)
}

export function tileRoof(s: Scene) {
  const { w, p, b, parts, base } = s
  shell(b, parts, p, base, 66.27, ivory, clay)
  hip(panel(w, -8.3, 3.4, 1.91), 11.7, 11.76, 66.27, 1.12, clay)
  parts.push(volume(w, -2.44, -3.82, 9.5, 7.1, 66.27, 67.39))
  const left = edge(s, 6),
    middle = edge(s, 0)
  windowPane(left, 2.15, 63.76, 2, 1.6, 2)
  windowPane(left, 2.15, 60.95, 2.1, 1.69, 2)
  windowPane(middle, 1.9, 64.04, 1.14, 1.35, 2)
  for (const u of [0.69, 1.69, 2.69]) arch(w, u, 63.73, 0.43, 1.66, 0.4, 0.06, ivory, slate)
  windowPane(w, 1.71, 61.58, 2.69, 1.62, 3)
  garage(w, 1.71, 59.1, 2.89, 0x556465, false)
  middle.face('flat', iron, 1.24, 60.61, 1.24, 2.27, 0.04)
  const porch = panel(middle, -1.1, 4.69, 1.58)
  hip(porch, 5.79, 2.07, 63.09, 0.54, clay)
  parts.push(volume(porch, 2.89, -1.03, 5.79, 2.07, 63, 63.63))
  for (const u of [0.15, 5.64]) b.post(ivory, ...porch.pt(u, 59.08), 4.01, 0.16)
  stair(middle, 1.85, 59.1, 1.61, 1.51, clay, parts, s.near)
  bank(s, [-4.18, -5.7, -7.08, 0.21], 3.05)
  bank(s, [-4.7, -5.77, -7.3], 4.31)
}

export function terraGable(s: Scene) {
  const { b, p, w, parts, base } = s
  const salmon = 0xc28572
  shell(b, parts, p, base, 63.17, salmon)
  peak(s, 0, 6.64, 63.17, 66.61, 12.65, salmon)
  ridge(w, 6.61, 14.78, 63.17, 65.81, 9.74, shingle, salmon, true)
  parts.push(volume(w, 10.69, -5.16, 8.17, 5.3, 63.17, 65.81))
  chimney(s, 3.41, 0.18, base, 67.36)
  for (const u of [1.44, 5.16, 8.75]) windowPane(w, u, 60.21, u === 8.75 ? 2.04 : 1.16, 2.35, 2, 0, wood)
  for (const u of [0.77, 2.5]) windowPane(edge(s, 0), u, 60.39, 0.97, 1.98, 1, 0, wood)
  garage(edge(s, 0), 1.64, 57.55, 2.65, wood, false)
  for (const u of [1.7, 4.4, 8.17]) windowPane(edge(s, 5), u, 60.54, 1.6, 1.93, 2, 0, wood)
  for (let i = 0; i < 14; i++) {
    const t = (i / 13 - 0.5) * 1.78
    const u = 3.15 + Math.sin(t) * 3.04
    const v = 3.04 * Math.cos(t)
    const y = b.at(...point(w, u, v))
    b.box(salmon, ...w.pt(u, y + 0.19, v), 0.45, 0.65, 0.25, w.yaw - t)
  }
  bank(s, [0.83, 2.48, 3.94, 5.12], 1.9)
}

// Split the rise across two parallel flights and turn back on the
// landing. A full straight run here extends into the Lincoln traffic lanes.
function returnSteps(s: Scene, left: number, y: number, top: number, color: number) {
  const { w, b, parts } = s
  const rise = (top - y) / 2
  const run = Math.round(rise / 0.18) * 0.26
  const landing = volume(w, left + 1.06, run + 0.48, 2.12, 0.96, y - 0.4, y + rise)
  shell(b, parts, landing.p, landing.base, landing.top, color)
  railing(w, left + 1.06, y + rise, 2.12, run + 0.95)
  const back = panel(w, left + 1.06, left, run)
  stair(back, 0.53, y, 1.06, rise, color, parts, s.near)
  stair(w, left + 1.59, y + rise, 1.06, rise, color, parts, s.near)
  w.ledge(color, left + 1.59, y + rise / 2 - 0.2, 1.06, rise + 0.4, run, run / 2)
  parts.push(volume(w, left + 1.59, run / 2, 1.06, run, y - 0.4, y + rise))
}

function terrace(s: Scene, color: number, high: number) {
  const { b, w, p, parts, base } = s
  const corner = point(w, -1.93, 0)
  shell(b, parts, [...p.slice(2), corner], base, high, color, shingle)
  // Only the terrace and cellar reach the street on the east side.
  shell(b, parts, [p[0], p[1], p[2], corner], base, 60.76, color)
  const deck = edge(s, 0)
  railing(deck, deck.len / 2, 60.76, deck.len, 0.06)
  chimney(s, -1.34, -0.6, 60.74, high + 1.48, color)
}

export function grey(s: Scene) {
  const { w, parts } = s,
    color = 0x88929c
  terrace(s, color, 65.32)
  peak(s, 0, 5.58, 65.32, 67.68, 11.52, color)
  windowPane(w, 2.73, 63.47, 3.18, 1.81, 3)
  for (const u of [0.86, 4.6]) w.ledge(iron, u, 64.35, 0.49, 1.84, 0.1, 0.06)
  garage(w, 4, 57.64, 2.7, 0xcbd0d3, true)
  windowPane(w, 1.68, 60.72, 2.95, 1.74, 3)
  arch(w, 4.39, 60.39, 0.91, 1.65, 0.82, 0.12, ivory, wood)
  w.ledge(color, 4.27, 60.37, 2.53, 0.31, 0.71, 0.33)
  returnSteps(s, 0.21, 57.62, 60.39, color)
  roundel(w, 2.75, 66.08, 0.2, 12, 0.14)
}

export function dormers(s: Scene) {
  const { w, parts } = s,
    color = 0x79645b
  terrace(s, color, 63.12)
  ridge(w, 0, 5.21, 63.12, 66.29, 7.3, shingle, color, true)
  parts.push(volume(w, 2.6, -4.12, 5.21, 6, 63.12, 66.29))
  chimney(s, -1.34, -0.6, 64.59, 66.81)
  const upper = panel(w, 0, w.len, -0.38)
  shell(w.b, parts, volume(upper, 2.59, -1.43, 4.6, 2.87, 63.13, 65.96).p, 63.13, 65.96, color, shingle)
  for (const u of [1.09, 4.08]) {
    ridge(upper, u - 0.82, u + 0.82, 65.96, 67.43, 2.61, shingle, color, false)
    parts.push(volume(upper, u, -1.33, 1.6, 2.66, 65.96, 67.43))
    roundel(upper, u, 66.39, 0.18, 12, 0.22)
    windowPane(upper, u, 63.9, 0.93, 1.89, 2)
  }
  windowPane(upper, 2.6, 64.1, 1.38, 1.71, 2)
  garage(w, 3.68, 57.68, 2.56, wood, false)
  windowPane(w, 1.36, 60.84, 2.43, 1.67, 3)
  arch(w, 3.94, 60.57, 1.02, 1.85, 0.68, 0.09, ivory, wood)
  w.ledge(color, 3.7, 60.42, 2.96, 0.27, 1, 0.45)
  w.ledge(ivory, 3.68, 61.36, 2.91, 0.11, 0.16, 0.89)
  for (let i = 0; i < 12; i++) w.ledge(ivory, 2.4 + i * 0.23, 60.91, 0.08, 0.85, 0.09, 0.89)
  returnSteps(s, 0.12, 57.62, 60.57, clay)
}

export function timber(s: Scene) {
  const { w, parts, p, b, base } = s
  shell(b, parts, p, base, 63.09, 0xddcdb9)
  ridge(w, 0, 6, 63.09, 65.92, 7.9, shingle, wood, true)
  parts.push(volume(w, 3, -4.14, 6, 4.4, 63.09, 65.92))
  const dormer = panel(w, 1.16, 4.97, 0.08)
  shell(b, parts, volume(dormer, 1.9, -2.32, 3.81, 4.64, 63.11, 66.12).p, 63.11, 66.12, ivory, shingle)
  ridge(dormer, 0, 3.8, 66.12, 67.71, 4.63, shingle, wood, true)
  parts.push(volume(dormer, 1.9, -2.32, 3.81, 4.64, 66.12, 67.71))
  const faces = bay(
    dormer,
    [
      [0.57, -0.01],
      [1.06, 0.51],
      [2.73, 0.51],
      [3.21, -0.01],
    ],
    63.5,
    66.09,
    wood,
    parts,
  )
  for (const f of faces) windowPane(f, f.len / 2, 63.74, f.len - 0.05, 2.09, f.len > 1 ? 2 : 1, 0, wood)
  for (const u of [0.13, 3.68]) {
    dormer.ledge(wood, u, 64.64, 0.14, 3.02, 0.17, 0.07)
    b.rod(wood, dormer.pt(u, 65.91, 0.13), dormer.pt(u < 1 ? 0.7 : 3.1, 64.13, 0.13), 0.14)
  }
  chimney(s, 5.55, -1.63, 63.03, 67.82, ivory)
  garage(w, 1.65, 57.59, 2.62, wood, false)
  arch(w, 1.53, 60.23, 0.79, 1.91, 0.44, 0.08, wood, iron)
  arch(w, 4.52, 60.55, 1.18, 1.55, 0.25, 0.06, wood, slate)
  w.ledge(wood, 1.55, 62.75, 2.91, 0.19, 0.93, 0.38)
  railing(w, 1.49, 60.19, 2.67, 0.83)
  returnSteps(s, 3.11, 57.58, 60.19, ivory)
  bank(s, [5.92], 1.47)
}

export function cypress(s: Scene) {
  const { w, b, parts, p, base } = s,
    red = 0xb15e51
  shell(b, parts, p, base, 62.87, red)
  shell(b, parts, p.slice(0, 9).concat([point(w, 0, -11.1)]), 62.87, 65.61, red)
  hip(w, w.len, 11.4, 65.61, 1.63, shingle)
  parts.push(volume(w, 5.96, -5.36, 11.92, 8.82, 65.61, 67.24))
  chimney(s, 0.3, -2.53, 62.83, 67.95)
  const wing = edge(s, 10)
  garage(wing, 1.46, 57.35, 2.42, wood, false)
  for (const x of [0.84, 2.01]) windowPane(wing, x, 60.08, 0.97, 1.62, 1)
  for (const u of [2.1, 6.01, 9.83]) {
    const faces = bay(
      w,
      [
        [u - 1.5, -0.03],
        [u - 1.11, 0.68],
        [u + 1.11, 0.68],
        [u + 1.49, -0.03],
      ],
      62.74,
      65.48,
      red,
      parts,
    )
    for (const f of faces) windowPane(f, f.len / 2, 63.16, f.len - 0.15, 2.06, f.len > 1 ? 3 : 1)
    arch(w, u, 59.41, 1.16, 2.16, 0.41, 0.06, red, slate)
  }
  for (const u of [1.08, 2.4, 7.64, 9.41]) {
    const v = 0.79
    const y = b.at(...point(w, u, v))
    b.solid('crown', 0x263922, ...w.pt(u, y + 3.22, v), 1.91, 6.86, 1.82)
  }
}
