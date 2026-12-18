import * as T from 'three'
import type { Walker } from './physics'
import { Batch, type Elevation, type Finish, type V } from './geometry'

// Dimensions follow the SF Planning tower section. Three trussed legs
// converge at level four, then spread out to carry the antenna platform.
export const mastLots = new Set(['0009087', '0062170', '0168289'])
export const sutroX = -4440.7,
  sutroZ = 3426.9
const origin = 254.3
const levels = [0, 34, 68, 103, 138, 174, 211]
const radius = (h: number) => (h <= 138 ? 26.4 - (h * (26.4 - 10.56)) / 138 : 10.56 + ((h - 138) * 7.04) / 73)
const point = (i: number, h: number, u = 0, v = 0): V => {
  const a = -0.89 + (i * 2 * Math.PI) / 3,
    s = Math.sin(a),
    c = Math.cos(a)
  return [sutroX + c * (radius(h) + u) - s * v, origin + h, sutroZ + s * (radius(h) + u) + c * v]
}
const pads = [0, 1, 2].map((i) => point(i, 0))
export function towerFeet(p: Walker) {
  return pads.map(([x, , z]) => p.box(x, origin - 1, z, 7.1, 6, 7.1))
}
export function sutro(scene: T.Scene, t: Elevation, finish: Finish) {
  const b = new Batch(t, finish),
    red = 0xd84a2e,
    white = 0xf6f4ea
  const interpolate = (a: V, d: V, r: number): V => [
    a[0] + r * (d[0] - a[0]),
    a[1] + r * (d[1] - a[1]),
    a[2] + r * (d[2] - a[2]),
  ]
  for (let i = 0; i < 3; i++) {
    const [x, , z] = pads[i]
    b.box(0xb5aea0, x, origin - 1, z, 7.1, 6, 7.1)
    for (let j = 1; j < levels.length; j++) {
      const bottom = levels[j - 1],
        top = levels[j],
        color = j % 2 ? white : red
      const rib = (h: number, k: number) =>
        point(i, h, 1.8 * Math.cos((k * Math.PI * 2) / 3), 1.8 * Math.sin((k * Math.PI * 2) / 3))
      b.rod(color, point(i, bottom), point(i, top), 1.05)
      for (let k = 0; k < 3; k++) {
        b.rod(color, rib(bottom, k), rib(top, k), 0.62)
        for (let a = 0; a < 9; a++) {
          const y = bottom + ((top - bottom) * a) / 9
          b.rod(color, rib(y, k + (a % 2)), rib(y + (top - bottom) / 9, k + 1 - (a % 2)), 0.24)
          b.rod(color, rib(y, k), rib(y, k + 1), 0.17)
        }
      }
      const a = point(i, top),
        d = point(i + 1, top)
      // Open triangular platforms and projecting catwalks.
      const ext = j === 6 ? 0.48 : j > 3 ? 0.16 : 0.05
      const from = interpolate(a, d, -ext),
        to = interpolate(a, d, 1 + ext)
      const above = ([x, y, z]: V, h: number): V => [x, y + h, z]
      b.rod(color, from, to, 1.55, 'matte', 'box')
      b.rod(color, above(from, -2.7), above(to, -2.7), 0.58)
      for (let k = 0; k < 12; k++)
        b.rod(
          color,
          above(interpolate(from, to, k / 12), k % 2 ? -2.7 : 0),
          above(interpolate(from, to, (k + 1) / 12), k % 2 ? 0 : -2.7),
          0.34,
        )
      if (j === 6) {
        for (const p of [from, to]) {
          b.post(red, ...p, 8, 0.6)
          b.post(white, ...above(p, 8), 5, 0.42)
          b.post(red, ...above(p, 13), 3, 0.27)
        }
      }
      if (j >= 2 && j < 6) {
        b.rod(white, point(i, bottom), d, 0.22)
        b.rod(white, point(i + 1, bottom), a, 0.22)
      }
      if (j >= 2 && j <= 5) b.solid('ball', 0xe6dfcf, ...point(i, top - 4, 2), 2.5, 2.5, 2.5)
    }
    const [u, y, v] = point(i, 211)
    for (let k = 0; k < 7; k++) {
      const h = 86.79 / 7,
        diam = k < 2 ? 2.12 : k < 5 ? 1.53 : 0.84
      b.post(k % 2 ? white : red, u, y + h * k, v, h, diam)
      if (k < 4) b.post(white, u, y + h * k + 1, v, 0.7, diam + 1)
    }
    b.solid('ball', 0xff2818, u, y + 86.79, v, 0.55, 0.55, 0.55, 0, 'unlit')
  }
  const group = new T.Group()
  group.name = 'Sutro Tower'
  b.build(group)
  scene.add(group)
}
