import * as T from 'three'
import type { Walker } from './physics'
import { Batch, type Elevation, type Finish, type V, clamp } from './geometry'
import { urbanTrees } from './trees'
import { Boards } from './stationAccess'

// Long axis of 1 Harding Road from the mapped footprint. v points lakeward.
const angle = 0.8555,
  c = Math.cos(angle),
  s = Math.sin(angle)
const point = (u: number, y: number, v: number): V => [-9031.6 + c * u - s * v, y, 6000.3 + s * u + c * v]
function local(x: number, z: number) {
  return [(x + 9031.6) * c + (z - 6000.3) * s, -(x + 9031.6) * s + (z - 6000.3) * c]
}
export const boatView = point(5.9, 0, 65.5)
export const boatHeading = angle - Math.PI / 2 + 0.32
const dock = 6.24
const piers = [
  // u, v, length along the boathouse, length offshore
  [15.5, 35.6, 2, 10],
  [15.5, 40.7, 27, 2.6],
  [5.9, 55.75, 2.8, 28.5],
  [24.8, 55.75, 2.8, 28.5],
  [56.8, 36, 2, 14],
  [67, 42, 22, 2],
]
export function onDock(x: number, z: number) {
  if (Math.abs(x + 9030) > 110 || Math.abs(z - 6030) > 100) return false
  const [u, v] = local(x, z)
  return piers.some(([a, b, w, d]) => Math.abs(u - a) <= w / 2 - 0.14 && Math.abs(v - b) <= d / 2 - 0.14)
}
export function boatGrade(t: Elevation) {
  const [west, north, w, , step] = t.info
  for (let x = -9110; x <= -8960; x += step)
    for (let z = 5970; z <= 6110; z += step) {
      const [u, v] = local(x, z),
        k = (x - west) / step + ((z - north) / step) * w
      const fade = clamp(Math.max(-8 - u, u - 57, -3 - v, v - 36) / 12, 0, 1)
      const y = v > 36 ? Math.max(5.35, dock - (v - 36) * 0.155) : dock + 6 * clamp((14 - v) / 15, 0, 1)
      t.values[k] = y * (1 - fade) + t.values[k] * fade
    }
}
const wings = [
  [0, 47.3, 0, 14],
  [18, 47.3, 14, 19.3],
  [24.4, 47.3, 19.3, 29.2],
]
export function boatColliders(p: Walker) {
  return [
    ...piers.map(([u, v, w, d]) => p.box(...point(u, dock - 0.2, v), w, 0.4, d, -angle)),
    ...wings.map(([a, b, f, r]) => p.box(...point((a + b) / 2, 11, (f + r) / 2), b - a, 12, r - f, -angle)),
  ]
}
export function boathouse(scene: T.Scene, t: Elevation, finish: Finish) {
  const boards = new Boards(2)
  const b = new Batch(t, { ...finish, wayfinding: boards.material })
  const box = (color: number, u: number, y: number, v: number, w: number, h: number, d: number) =>
    b.box(color, ...point(u, y, v), w, h, d, -angle)
  urbanTrees(
    b,
    [
      [-13, 4],
      [-18, 15],
      [-15, 23],
      [64, 7],
      [67, 16],
      [70, 24],
    ].map(([u, v]) => {
      const [x, , z] = point(u, 0, v)
      return [x, z]
    }),
    1.9,
  )
  const cream = 0xe0d7bd,
    green = 0x305b58,
    glass = 0x284654,
    rail = 0xb1bcba
  for (const [a, end, f, r] of wings) {
    const u = (a + end) / 2,
      w = end - a,
      v = (f + r) / 2,
      d = r - f
    box(cream, u, 10.9, v, w, 10.3, d)
    box(green, u, 16.04, v, w + 1.4, 0.48, d + 1.4)
    box(0xb4b3a7, u, 16.35, v, w + 0.85, 0.21, d + 0.85)
    box(cream, u, 12.1, r + 1.48, w, 0.32, 3.1)
    for (let j = 0; j < Math.floor(w / 2); j++) {
      const bay = w / Math.floor(w / 2)
      box(glass, a + (j + 0.5) * bay, 14.05, r + 0.04, bay - 0.15, 2.64, 0.17)
      box(rail, a + (j + 0.5) * bay, 14.68, r + 0.14, bay, 0.085, 0.085)
    }
    for (let j = a + 0.26; j < end; j += 2.4) {
      box(green, j, 9.27, r + 2.82, 0.2, 6.1, 0.21)
      box(rail, j, 12.8, r + 2.82, 0.07, 1.1, 0.07)
    }
    for (let j = 0; j < 5; j++) box(rail, u, 12.36 + j * 0.238, r + 2.82, w, 0.048, 0.06)
    const count = Math.floor(w / 5.5)
    for (let j = 0; j < count; j++) {
      const width = w / count,
        x = a + (j + 0.5) * width
      box(0x4a6463, x, 8.7, r + 0.08, width - 0.7, 4.9, 0.21)
      for (let k = 0; k < 13; k++) box(0x769192, x, 6.55 + k * 0.36, r + 0.19, width - 0.72, 0.054, 0.04)
      box(glass, x, 9.65, r + 0.21, width - 0.9, 0.53, 0.03)
    }
  }
  for (let x = 1.3; x < 47; x += 2.48) box(glass, x, 14, -0.1, 2.15, 2.52, 0.14)
  box(green, 23.65, 12.43, -0.6, 47.3, 0.4, 1.33)
  boards.sign(
    b,
    ...point(23.6, 14.6, -0.33),
    7.2,
    boatHeading,
    'LAKE MERCED',
    '#275b54',
    'BOATHOUSE    •    1 HARDING ROAD',
  )
  boards.sign(b, ...point(8.9, 11.48, 17.14), 5.55, angle + Math.PI / 2, 'PACIFIC ROWING CLUB', '#243d56')
  boards.sign(b, ...point(35.9, 11.48, 32.4), 5.5, angle + Math.PI / 2, 'LAKE MERCED', '#205755', 'BOATHOUSE')
  // Stair to the boat bays on the west side of the upper entrance.
  for (let j = 0; j < 36; j++) box(0xc8bfb0, -2.3, 12.1 - j / 6, -0.8 + j * 0.42, 3.3, 0.29, 0.42)
  for (const x of [-3.85, -0.75]) {
    b.rod(rail, point(x, 13.22, -1), point(x, 7.22, 14.12), 0.091)
    for (let j = 0; j <= 9; j++) b.post(rail, ...point(x, 12.2 - (j * 2) / 3, -1 + 1.68 * j), 1, 0.082)
  }
  for (const [u, v, w, d] of piers) {
    box(0x4a4641, u, dock - 0.26, v, w, 0.39, d)
    const n = Math.ceil(Math.max(w, d) / 0.36)
    for (let i = 0; i < n; i++) {
      const delta = (i + 0.5) / n - 0.5
      box(
        i % 3 ? 0xa08869 : 0xb39e81,
        u + (w > d ? delta * w : 0),
        dock - 0.052,
        v + (w > d ? 0 : delta * d),
        w > d ? w / n - 0.012 : w,
        0.104,
        w > d ? d : d / n - 0.012,
      )
    }
    for (const sign of [-1, 1]) {
      box(
        0xe3ddd0,
        u + (w < d ? (sign * w) / 2 : 0),
        dock - 0.091,
        v + (w > d ? (sign * d) / 2 : 0),
        w > d ? w : 0.1,
        0.17,
        w > d ? 0.1 : d,
      )
    }
  }
  // Low floating racing shells with tapered ends, seats, outriggers and blades.
  for (const [u, v, col] of [
    [8.25, 56, 0xf1c944],
    [22.38, 53, 0xe5e8e4],
    [27.3, 60, 0xbf4536],
  ]) {
    b.solid('ball', col, ...point(u, 6.02, v), 0.62, 0.42, 16.9, -angle)
    for (let j = 0; j < 8; j++) {
      const z = v + (j - 3.5) * 1.38,
        side = j % 2 ? 1 : -1
      box(0x253539, u, 6.23, z, 0.38, 0.07, 0.66)
      b.rod(rail, point(u, 6.24, z - 0.42), point(u + 0.8 * side, 6.29, z), 0.056)
      b.rod(0x2a363f, point(u - 0.34 * side, 6.32, z), point(u + 2.75 * side, 6.08, z + 0.45), 0.055)
      box(0x175480, u + 2.93 * side, 6.09, z + 0.46, 0.55, 0.073, 0.22)
    }
  }
  const group = new T.Group()
  group.name = 'Lake Merced boathouse and Pacific Rowing Club docks'
  b.build(group)
  scene.add(group)
}
