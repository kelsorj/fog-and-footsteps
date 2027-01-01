import { type Batch, type Building, Wall } from './geometry'
import { bay, point, ivory, paneled, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

// East side of 21st between Vicente and Wawona. Measure the
// southern frontage up to its chamfer to keep trim clear of the wall.
export function vicente21(b: Batch, lot: Building, near: boolean) {
  const south = lot.id === '0048217'
  if (!south && lot.id !== '0046471') return
  const { p, top } = lot
  const i = south ? 9 : 0
  if (p[i]?.[0] !== (south ? -6877.18 : -6875.71)) return
  const w = new Wall(b, ...p[i], ...p[i + 1])
  const parts: Part[] = []
  const paint = south ? 0xe0dcc0 : 0xf0eee6
  shell(b, parts, p, lot.base - 1.5, top, paint)
  const x = south ? 3.1 : 3.6
  const faces = bay(w, [[x-2.28,-0.04],[x-1.84,0.67],[x+1.84,0.67],[x+2.28,-0.04]],
    top - 3.08, top - 0.36, paint, parts)
  if (near) {
    const trim = south ? 0x924c3e : ivory
    for (const f of faces) {
      const n = f === faces[1] ? (south ? 5 : 3) : 1
      const step = f.len / n
      for (let j = 0; j < n; j++)
        windowPane(f, (j + 0.5) * step, top - 2.55, step - (south ? 0.13 : 0.06), 1.81, 1, 0.055, trim)
      f.ledge(south ? 0xa05d43 : 0x726b65, f.len / 2, top - 0.38, f.len, 0.11, 0.27, 0.09)
    }
    const floor = b.at(...point(w, x, 0))
    const out = 0.04
    w.face('flat', 0x514b42, x - 1.55, floor - 0.12, 3.1, 2.46, out)
    const door = new Wall(b, ...point(w, 0, out), ...point(w, w.len, out))
    paneled(door, x, 2.7, floor, paint, south ? 0xa89f8e : 0xe4dfd1)
    if (south) windowPane(door, x, floor + 1.27, 2.54, 0.5, 4, 0.15, paint)
  }
  return recordProfile(lot, parts)
}
