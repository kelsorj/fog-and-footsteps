import { type Batch, type Building, Wall } from './geometry'
import { archedLight, bay, iron, ivory, paneled, point, shell, windowPane, type Part } from './houseDetails'
import { gate, projection } from './surveyDetails'
import { recordProfile } from './surveyLevels'

// Two adjacent homes on the east side of 21st near Vicente. Both appear
// in the same panorama. Keep the survey bend in the northern frontage.
export function ulloa21(b: Batch, lot: Building, near: boolean) {
  const north = lot.id === '0090617'
  if (!north && lot.id !== '0019909') return
  const { p, top } = lot
  if (p[0]?.[0] !== (north ? -6855.59 : -6846.93)) return
  const parts: Part[] = []
  const paint = north ? 0xeee8dc : 0xc5b6a5
  shell(b, parts, p, lot.base - 1.5, top, paint)
  const w = new Wall(b, ...p[1], ...p[2])
  const left = north ? new Wall(b, ...p[0], ...p[1]) : w
  for (const wall of north ? [left, w] : [w])
    wall.ledge(0x974f3c, wall.len / 2, top, wall.len + 0.04, 0.13, 0.22)
  const y = top - 2.68
  if (north) {
    if (near) {
      for (const wall of [left, w]) {
        const start = wall === left ? 1.19 : 0
        const pitch = (wall.len - start - (wall === w ? 0.49 : 0)) / (wall === left ? 2 : 3)
        for (let i = 0; i < (wall === left ? 2 : 3); i++) {
          const x = start + pitch * (i + 0.5)
          windowPane(wall, x, y, pitch - 0.14, 1.73, 1, 0.07, ivory)
          wall.ledge(0x873f38, x, top - 0.47, 0.16, 0.21, 0.1, 0.08)
        }
      }
      for (const [wall, x] of [[left, 2.53], [w, 3.43]] as const) {
        const floor = b.at(...point(wall, x, 0))
        wall.ledge(0x913b33, x, floor + 1.07, 0.83, 2.18, 0.08, 0.06)
        wall.ledge(iron, x + 0.31, floor + 1, 0.07, 0.11, 0.06, 0.12)
        windowPane(wall, x, floor + 1.58, 0.24, 0.31, 1, 0.14, 0x913b33)
      }
    }
  } else {
    const bow = bay(w, [[0.25,-0.02],[0.9,0.67],[2.68,0.67],[3.34,-0.02]], y - 0.43, top - 0.59, paint, parts)
    const right = projection(w, parts, 5.25, 2.53, y - 0.43, top, paint)
    if (near) {
      for (const f of bow) {
        windowPane(f, f.len / 2, y, f.len - 0.17, 1.65, f === bow[1] ? 2 : 1, 0.065, ivory)
        f.ledge(0x944533, f.len / 2, top - 0.59, f.len, 0.11, 0.24)
      }
      for (const x of [0.75, 1.78]) archedLight(right, x, y, 0.88, ivory)
      gate(w, 5.48, 1.59, iron, true)
      const floor = b.at(...point(w, 0.61, 0))
      w.ledge(ivory, 0.61, floor + 1.05, 0.86, 2.18, 0.08, 0.06)
      windowPane(w, 0.61, floor + 1.3, 0.57, 0.59, 2, 0.14, ivory)
    }
  }
  if (near) {
    const x = north ? 1.47 : 2.62
    const floor = b.at(...point(w, x, 0))
    paneled(w, x, 2.59, floor, ivory, north ? ivory : paint)
    windowPane(w, x, floor + 1.31, 2.44, 0.4, 2, 0.16, ivory)
  }
  return recordProfile(lot, parts)
}
