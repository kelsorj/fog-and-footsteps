import * as T from 'three'
import { Batch, type Building, type Elevation, type Finish } from './geometry'
import { rectangle, transform } from './skylineSite'
import type { Street } from './streetDetail'

// The surface layer ends at the Battery and Main Post tunnel mouths.
// Face each opening toward the approach, leaving the park above walkable.
export function parkwayPortals(scene: T.Scene, t: Elevation, finish: Finish, roads: Street[]) {
  const group = new T.Group()
  group.name = 'Presidio Parkway portals'
  const b = new Batch(t, finish)
  const barriers: Building[] = []
  for (const [name, width, p, lanes] of roads) {
    if (!name.startsWith('Hwy 101 ')) continue
    for (const [i, j] of [
      [0, 1],
      [p.length - 1, p.length - 2],
    ]) {
      const [x, z] = p[i]
      if (x < -4660 || x > -3715 || z < -1900 || z > -1720) continue
      const [a, c] = p[j]
      const yaw = Math.atan2(z - c, a - x)
      const at = (u: number, v: number) => transform(x, z, yaw, u, v)
      const base = t.at(...at(6, 0))
      const slab = (color: number, u: number, y: number, v: number, w: number, h: number, d: number) => {
        const [px, pz] = at(u, v)
        b.box(color, px, base + y, pz, w, h, d, yaw)
      }
      // Recessed shadow, concrete lintel, parapet and a vegetated cap.
      slab(0x171c20, 2.5, 1.1, 0, 1, 9.2, width)
      slab(0xbcb3a0, 2.4, 5.85, 0, 6, 1.1, width + 2.5)
      slab(0x78865c, 1.5, 6.42, 0, 4.4, 0.16, width + 2)
      slab(0xdad2c4, 5.15, 6.55, 0, 0.45, 0.8, width + 2.5)
      for (const side of [-1, 1]) {
        const v = side * (width / 2 + 0.45)
        slab(0x9e988a, 3.1, 1, v, 5, 9, 1.14)
        for (let k = 0; k < 4; k++) slab(0xbcb3a0, 6.6 + k * 2, 0.9 - 0.55 * k, v, 2, 7.7 - 1.1 * k, 0.82)
      }
      for (let k = 0; k < (lanes ?? 1); k++) {
        const v = width * ((k + 0.5) / (lanes ?? 1) - 0.5)
        slab(0xf5d698, 3.4, 4.75, v, 0.35, 0.12, 1.2)
      }
      barriers.push({
        id: 'central-portal-' + barriers.length,
        p: rectangle(...at(3.1, 0), 5, width + 2, yaw),
        base,
        top: base + 6.95,
      })
    }
  }
  b.build(group)
  scene.add(group)
  return barriers
}
