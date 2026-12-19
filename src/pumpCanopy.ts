import { Wall, roof, type Point } from './geometry'
import { fuelPump } from './fuelStation'
import { ivory, point, shell, volume } from './houseDetails'
import type { Scene } from './irving'

// A plan is in metres along and behind the selected edge. Keep collision
// volumes separate so a canopy does not close off the whole driveway.
export function pumpCanopy(
  { w, b, parts, p, near }: Scene,
  soffit: number,
  deck: number,
  top: number,
  band: number,
  stripe: number,
  islands: Point[],
  along = false,
  spacing = 2.53,
) {
  shell(b, parts, p, soffit, deck, ivory, 0xc1beba)
  roof(b, p, soffit, ivory)
  const height = top - soffit
  for (const [i, a] of p.entries()) {
    const edge = new Wall(b, ...a, ...p[(i + 1) % p.length])
    edge.ledge(ivory, edge.len / 2, soffit + height * 0.5, edge.len + 0.08, height, 0.14, 0)
    edge.ledge(band, edge.len / 2, soffit + height * 0.54, edge.len, height * 0.59, 0.036, 0.08)
    edge.ledge(stripe, edge.len / 2, soffit + height * 0.15, edge.len, height * 0.19, 0.036, 0.08)
    parts.push(volume(edge, edge.len / 2, 0, edge.len, 0.14, soffit, top))
  }
  for (const [u, depth] of islands) {
    const axis = along
      ? new Wall(b, ...point(w, u, -depth), ...point(w, u + 1, -depth))
      : new Wall(b, ...point(w, u, -depth), ...point(w, u, -depth - 1))
    const foot = b.at(...point(axis, 0, 0))
    axis.ledge(ivory, 0, (foot + soffit) / 2 - 0.19, 0.52, soffit - foot + 0.38, 0.52, 0)
    parts.push(volume(axis, 0, 0, 0.52, 0.52, foot - 0.38, soffit))
    for (const side of [-1, 1]) {
      const a = side * spacing
      const y = b.at(...point(axis, a, 0))
      const plinth = 2 * Math.min(1.2, spacing - 0.2)
      axis.ledge(0x88847b, a, y - 0.09, plinth, 0.54, 1.26, 0)
      const f = new Wall(b, ...point(axis, a, 0), ...point(axis, a, 1))
      fuelPump(f, 0, y, 0, near, stripe)
      f.ledge(band, 0, y + 2.14, 0.8, 0.15, 1.25, 0)
      parts.push(volume(axis, a, 0, plinth, 1.26, y - 0.36, y + 2.22))
      if (near)
        for (const edge of [-1, 1]) {
          b.post(ivory, ...axis.pt(a + side * (plinth / 2 - 0.18), y, 0.38 * edge), 0.96, 0.11)
          axis.ledge(0xfff3d3, a, soffit, 0.69, 0.04, 0.55, 2.1 * edge)
        }
    }
  }
}
