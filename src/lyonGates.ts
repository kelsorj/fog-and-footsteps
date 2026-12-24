import { Quaternion } from 'three'
import { type Batch, type V, random } from './geometry'
import type { Walker } from './physics'

// The Presidio edge is west of the street ends. Both walls are separate
// from the stair flights, and neither gate provides a route for cars.
export function lyonGates(b: Batch, player: Walker) {
  const colliders = []
  const rng = random(30821000)
  const iron = 0x423b32, cap = 0x897b64
  function wall(x: number, z: number, end: number, h: number) {
    const n = Math.ceil((end - z) / 1.8)
    for (let i = 0; i < n; i++) {
      const d = (end - z) / n
      const v = z + (i + 0.5) * d, y = b.at(x + 0.3, v)
      b.box(0x6d6658, x, y + h / 2 - 0.7, v, 0.52, h + 1.4, d + 0.015)
      b.box(cap, x, y + h, v, 0.61, 0.15, d + 0.01)
      for (let row = 0; row < 5; row++) {
        const count = 2 + row % 2, width = d / count
        for (let j = 0; j < count; j++) {
          const tone = [0x777363, 0x827769, 0x686255, 0x88806f][Math.floor(rng() * 4)]
          b.box(tone, x + 0.27, y + h - 0.25 - row * 0.34, v - d / 2 + (j + 0.5) * width,
            0.08 + rng() * 0.06, 0.32, width - 0.025)
        }
      }
      colliders.push(player.box(x, y + h / 2 - 0.4, v, 0.62, h + 0.8, d))
    }
  }
  function tree(x: number, z: number, h: number) {
    const y = b.at(x, z)
    b.post(0x5a4938, x, y - 0.35, z, h * 0.79, h * 0.028)
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4, r = h * (0.04 + rng() * 0.13)
      const c = Math.cos(a), s = Math.sin(a)
      const u = x + c * r, v = z + s * r, top = y + h * (0.6 + i * 0.064)
      const size = h * (0.22 + rng() * 0.11)
      b.rod(0x574937, [x, top - 0.21 * h, z], [u, top, v], 0.015 * h)
      b.solid('crown', i % 2 ? 0x334b33 : 0x405634, u, top, v, size, size, size, a)
      for (const side of [-1, 1]) {
        const pt = (l: number, t: number): V =>
          [u + size * (c * l - s * side * 0.4), top + t * size, v + size * (s * l + c * side * 0.4)]
        b.quad('leaves', 0x648057, pt(-0.72, -0.69), pt(0.72, -0.69), pt(0.72, 0.69), pt(-0.72, 0.69))
      }
    }
  }

  const x = -3239.35, z = -600.59, y = b.at(x, z)
  wall(x, -614, z - 3.84, 1.15)
  wall(x, z + 3.84, -580, 1.31)
  for (const side of [-1, 1]) {
    const v = z + side * 3.84
    b.box(0x897c67, x, y + 0.82, v, 1.04, 2.96, 1.04)
    for (const level of [0.45, 1.98, 2.31]) b.box(cap, x, y + level, v, 1.16, 0.14, 1.16)
    b.box(0x61553e, x, y + 2.47, v, 0.85, 0.24, 0.85)
    b.box(0x65362c, x + 0.54, y + 1.22, v, 0.055, 0.44, 0.68)
    for (const h of [0.31, 1.48, 1.71]) b.box(iron, x, y + h, z + side * 1.69, 0.09, 0.081, 3.32)
    for (let j = 0; j < 22; j++) b.post(iron, x, y + 0.15, z + side * (0.048 + 0.151 * j), 1.68, 0.038)
  }
  colliders.push(player.box(x, y + 0.8, z, 0.3, 2.16, 7.15))
  for (const side of [-1, 1]) colliders.push(player.box(x, y + 0.96, z + side * 3.84, 1.12, 2.8, 1.12))
  for (const [u, v, h] of [[-3247, -614, 13], [-3246, -609, 10], [-3244, -605.9, 6],
    [-3256, -600, 17], [-3260, -595, 13], [-3254, -587, 16], [-3248, -582, 11]]) tree(u, v, h)

  // Low wall, wooded bank and the two separate posts west of Vallejo.
  wall(-3235.55, -713.9, -697.4, 1.12)
  for (const [u, v, h] of [[-3247, -719, 16], [-3241, -716, 12], [-3243, -708, 18],
    [-3248, -702, 16], [-3241, -698, 14], [-3238, -704, 4], [-3238, -710, 5]]) tree(u, v, h)
  // Understory on the Presidio side only. Keep the path ends clear.
  for (const [u, start, length, depth] of [[-3238, -713.6, 15, 2], [-3248, -615, 35, 5]]) {
    for (let i = 0; i < length; i++) {
      const px = u - depth * rng(), pz = start + i + rng(), py = b.at(px, pz)
      const d = 2.5 + rng() * 2.4
      b.solid('crown', i % 2 ? 0x2c4325 : 0x364c26, px, py + 0.34 * d, pz, d, 1.25 * d, d, i)
      b.quad('leaves', 0x465e36, [px + 0.4, py, pz - 0.7 * d], [px + 0.4, py, pz + 0.7 * d],
        [px + 0.4, py + 1.3 * d, pz + 0.7 * d], [px + 0.4, py + 1.3 * d, pz - 0.7 * d])
    }
  }
  const sx = -3230.16, sz = -707.24, sy = b.at(sx, sz)
  b.post(0x666057, sx, sy, sz, 3.8, 0.083)
  b.solid('box', 0xb99538, sx, sy + 1.43, sz, 0.05, 0.43, 0.43, 0, 'matte',
    new Quaternion(Math.sin(Math.PI / 8), 0, 0, Math.cos(Math.PI / 8)))
  b.box(0xd4c9ac, sx, sy + 3.21, sz, 0.053, 0.73, 0.42)
  b.post(0x765640, sx - 0.55, sy, sz - 0.74, 8.46, 0.18)
  return colliders
}
