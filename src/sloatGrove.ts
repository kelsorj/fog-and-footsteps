import { Wall, type Batch, type Point, type V } from './geometry'

// The 2023 last returns form a single plane, rising about 17 cm per
// half meter from the long northeast eave. Anchor to the game terrain.
export function groveBuilding(b: Batch, p: Point[], near: boolean) {
  const axis = new Wall(b, ...p[0], ...p[1])
  const ground = b.at(...p[0])
  const eaves: V[] = p.map(([x, z]) => {
    const depth = (x - axis.x) * axis.dz - (z - axis.z) * axis.dx
    return [x, ground + 3.31 + depth / 3, z]
  })
  for (let i = 1; i < p.length - 1; i++) b.triangle('flat', 0x776951, eaves[0], eaves[i], eaves[i + 1])
  const base = ground - 2
  for (const [i, a] of eaves.entries()) {
    const end = (i + 1) % p.length
    const c = eaves[end]
    const w = new Wall(b, ...p[i], ...p[end])
    b.quad('flat', 0x96633c, w.pt(0, base), w.pt(w.len, base), c, a)
    b.rod(0x463b30, a, c, 0.22, 'matte', 'box')
    if (!near) continue
    for (let u = 0.08; u < w.len; u += 0.21) {
      const top = a[1] + ((c[1] - a[1]) * u) / w.len
      w.face('flat', 0x64442f, u, base, 0.025, top - base, 0.02)
    }
  }
  return { base, top: Math.max(...eaves.map((v) => v[1])) }
}

// Local canopy maxima, not surveyed trunk positions. The adjacent path
// passes between the trees and the building on its northeast side.
const canopy: V[] = [
  [-7112.5, 5218.5, 60],
  [-7111.5, 5205.5, 47],
  [-7104.5, 5207.5, 51],
  [-7083.5, 5182.5, 35],
  [-7075.5, 5224.5, 75],
  [-7073.5, 5215.5, 57],
  [-7072.5, 5193.5, 48],
  [-7063.5, 5227.5, 62],
  [-7061.5, 5195.5, 37],
  [-7056.5, 5206.5, 38],
  [-7055.5, 5187.5, 36],
]

export function groveTrees(b: Batch, trunk: (x: number, y: number, z: number, width: number) => void) {
  for (const [x, z, h] of canopy) {
    const y = b.at(x, z)
    const width = h * 0.019
    trunk(x, y, z, width)
    b.solid('cone', 0x69412e, x, y + h * 0.44, z, width * 1.3, h * 0.91, width * 1.3)
    for (let k = 0; k < 12; k++) {
      const angle = 2.4 * k + x
      const reach = (1 - k / 14) * h * 0.084
      const level = y + h * (0.33 + 0.055 * k)
      const u = x + Math.sin(angle) * reach,
        v = z + Math.cos(angle) * reach
      b.rod(0x563c2b, [x, level - reach, z], [u, level, v], width * 0.19)
      b.solid('crown', k % 2 ? 0x38502e : 0x435638, u, level, v, reach * 2.1, h * 0.152, reach * 1.83, angle)
    }
  }
}
