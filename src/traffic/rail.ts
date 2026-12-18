import * as T from 'three'
import { Batch, Wall, white, type Finish, type Elevation } from '../geometry'
import { sign } from '../materials'
import type { Mode } from './service'

// Approximate subway and tunnel portals in the street grid. GTFS has no height dimension.
export function tunnel(kind: Mode, route: string, x: number, z: number) {
  if (kind === 'bart') return z < 6710
  if (kind === 'caltrain')
    return (z > 3100 && z < 3810) || (z > 4430 && z < 4970) || (z > 6460 && z < 6890) || (z > 8220 && z < 8680)
  if (kind !== 'tram' || route === 'F') return false
  if (route === 'T') return z < 1465
  if (route === 'J' || route === 'N')
    return (x > -2070 && x < 1510 && z < 2220) || (route === 'N' && x < -2630 && x > -3730)
  return x > -5740 && x < 1510
}

export type RailStyle = 'Caltrain' | 'BART' | 'Metro' | 'Streetcar'
export const length: Record<RailStyle, number> = { Caltrain: 24.5, BART: 21.5, Metro: 11.6, Streetcar: 14 }
export function train(b: Batch, style: RailStyle, lead: boolean) {
  const cal = style === 'Caltrain',
    bart = style === 'BART',
    old = style === 'Streetcar',
    light = style === 'Metro'
  const l = length[style],
    p = l / 2,
    w = cal ? 1.48 : bart ? 1.54 : 1.28,
    h = cal ? 4.52 : bart ? 3.45 : 3.2
  const body = old ? 0xf8e1aa : bart ? 0xeaf2f2 : 0xc9cece
  const stripe = cal ? 0xce241e : bart ? 0x1882bc : old ? 0x226248 : 0xb73831
  const frame = 0x101d25,
    glass = 0x294552,
    metal = 0x566064
  const box = (c: number, x: number, y: number, z: number, dx: number, dy: number, dz: number, m = 'paint') =>
    b.box(c, x, y, z, dx, dy, dz, 0, m)
  box(0x21292d, 0, 0.58, 0, l - 0.65, 0.52, w * 1.77)
  box(body, 0, (h + 0.75) / 2, 0, l - 0.35, h - 0.75, w * 2)
  box(stripe, 0, 1.04, 0, l - 0.28, old ? 0.85 : 0.36, w * 2 + 0.04)
  box(old ? stripe : metal, 0, h + 0.07, 0, l - 0.42, 0.19, w * 1.87)
  box(stripe, 0, h - 0.12, 0, l - 0.28, 0.19, w * 2 + 0.05)
  box(metal, 0, h + 0.21, 0, l * 0.52, 0.28, 1.55)
  for (const s of [-1, 1]) {
    const end = s * p
    box(metal, s * (p - 2.6), 0.45, 0, 3.45, 0.4, w * 1.67)
    for (const offset of [-0.86, 0.86]) {
      const x = s * (p - 2.6) + offset
      b.rod(0x282c2d, [x, 0.39, -0.9], [x, 0.39, 0.9], 0.81)
      for (const side of [-1, 1]) b.rod(metal, [x, 0.39, side * 0.9], [x, 0.39, side * 1.02], 0.51, 'metal')
    }
    const n = cal ? 16 : bart ? 14 : old ? 10 : 7
    for (const y of cal ? [1.71, 3.48] : [2.24]) {
      box(frame, 0, y, w * s, l - 0.4, cal ? 1.15 : 1.33, 0.05)
      for (let k = 0; k < n; k++) {
        const a = (l - 0.72) / n,
          x = (k - (n - 1) / 2) * a
        box(k % 4 === 1 ? 0x456173 : glass, x, y, s * (w + 0.028), a - 0.101, cal ? 0.94 : 1.12, 0.04)
        box(0x7091a1, x, y + 0.36, s * (w + 0.053), a - 0.17, 0.042, 0.016)
        if (old) box(0xdfd2aa, x, y + 0.18, s * (w + 0.055), a, 0.049, 0.03)
      }
    }
    const doors = bart ? [-p + 2.8, 0, p - 2.8] : [-p + 2.14, p - 2.14]
    for (const x of doors) {
      box(frame, x, 1.91, w * s + s * 0.065, 1.7, 2.47, 0.065)
      for (const j of [-1, 1]) {
        box(bart ? 0xb3cc4f : stripe, x + j * 0.39, 1.91, (w + 0.115) * s, 0.75, 2.39, 0.054)
        box(glass, x + j * 0.39, 2.18, (w + 0.15) * s, 0.59, 1.14, 0.027)
      }
    }
    if (lead && s === 1) {
      box(stripe, end - 0.22, (h + 0.85) / 2, 0, 0.68, h - 0.85, w * 2 + 0.015)
      box(frame, end + 0.145, 2.44, 0, 0.075, 1.62, w * 1.88)
      for (const j of [-1, 1]) {
        box(glass, end + 0.194, 2.27, j * w * 0.46, 0.05, 1.15, w * 0.86)
        box(0xfff5bc, end + 0.16, 1.31, j * w * 0.72, 0.1, 0.23, 0.41, 'unlit')
        b.rod(frame, [end + 0.26, 1.71, j * 0.32], [end + 0.26, 2.25, j * 0.94], 0.036)
      }
      new Wall(b, end + 0.28, w * 0.78, end + 0.28, -w * 0.78).face(
        'label',
        white,
        0,
        2.88,
        w * 1.56,
        0.36,
        0,
        sign(old ? 'F   WHARVES' : light ? 'MUNI METRO' : style.toUpperCase(), '#132129', '#ffcd67'),
      )
      box(frame, end + 0.07, 0.74, 0, 0.36, 0.27, w * 1.88)
      box(cal ? stripe : body, end - 0.05, h - 0.025, 0, 0.38, 0.19, w * 1.75)
    } else box(0x394346, end, 1.93, 0, 0.38, 2.48, 1.54)
  }
  if ((cal || light) && lead)
    for (const s of [-1, 1]) {
      const a = -p + 2.5
      b.rod(frame, [a, h + 0.26, s * 0.39], [a + 1.65, h + 1.11, s * 0.39], 0.058)
      b.rod(frame, [a + 1.65, h + 1.11, s * 0.39], [a + 0.25, h + 2.06, s * 0.39], 0.055)
      box(frame, a + 0.25, h + 2.06, 0, 0.14, 0.055, 1.94)
    }
  if (old) b.rod(frame, [-1, h + 0.27, 0], [-7, 5.65, 0], 0.072)
}

// A cutaway for following underground service. It moves with the camera,
// while sleepers and tunnel lights advance by the train's travelled distance.
export function bore(flat: Elevation, finish: Finish) {
  const group = new T.Group(),
    b = new Batch(flat, finish)
  b.box(0x494646, 0, -0.26, 0, 240, 0.33, 24)
  for (let j = 0; j < 16; j++) {
    const a = (j * Math.PI) / 16
    b.solid(
      'box',
      0x56585b,
      0,
      10 * Math.sin(a),
      10 * Math.cos(a),
      240,
      2.1,
      0.45,
      0,
      'matte',
      new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -a),
    )
  }
  for (const z of [-0.77, 0.77]) b.box(0x959490, 0, -0.02, z, 240, 0.13, 0.12, 0, 'metal')
  for (let i = -120; i < 120; i++) b.box(0x514436, i, -0.1, 0, 0.23, 0.09, 2.48)
  for (let i = -120; i < 120; i += 8) {
    b.box(0xf8e8cc, i, 6, 7.78, 2.8, 0.18, 0.12, 0, 'unlit')
    b.box(0x8a929a, i, 4.2, -8.9, 0.18, 8, 0.45)
  }
  b.box(0x1d292d, -119, 4, 0, 1, 16, 24)
  b.box(0x1d292d, 119, 4, 0, 1, 16, 24)
  b.build(group, false)
  group.visible = false
  return group
}
