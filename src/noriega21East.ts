import { type Batch, type Building, Wall } from './geometry'
import { paneled, point, shell, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { roomRoof } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { driveway } from './forestView'

export function noriega21East(b: Batch, lot: Building, near: boolean) {
  const { p } = lot
  if (lot.id !== '0077586' || p.length !== 7 || p[0][0] !== -6675.32) return
  const parts: Part[] = []
  const w = new Wall(b, ...p[3], ...p[4])
  const x = w.len / 2
  const ground = b.at(...point(w, x, 0))
  const paint = 0xcac6bb, trim = 0xeeeade
  const eave = Math.max(106.11, ground + 5.52)
  shell(b, parts, p, Math.min(lot.base, ground) - 1, eave, paint)
  roomRoof(w, parts, { paint, eave, peak: eave + 1.28, frontHip: true }, 'hip', 0x696765, undefined, 5.4)
  const bay = projection(w, parts, x, 4.21, eave - 2.91, eave + 0.22, paint)
  block(w, parts, w.len - 0.34, 0.62, -0.24, 0.83, eave, eave + 1.84, paint)
  if (near) {
    driveway(w, x, x, 4.5, 0xbeb6a8, 3.18)
    paneled(w, x, 2.81, ground, 0x574d46, 0x87796b, 3)
    windowPane(w, x, ground + 1.71, 2.7, 0.4, 3, 0.14, 0x574d46)
    for (const [center, width] of [[1.07, 0.7], [2.105, 1.37], [3.14, 0.7]])
      windowPane(bay, center, eave - 2.22, width, 1.68, 1, 0.064, trim)
    bay.ledge(trim, 2.105, eave - 2.25, 2.94, 0.1, 0.21, 0.1)
    bay.ledge(trim, 2.105, eave + 0.21, 4.32, 0.12, 0.21, 0.08)
    for (let i = 0; i < 10; i++)
      bay.ledge(trim, 0.2 + i * 0.423, eave + 0.03, 0.13, 0.22, 0.16, 0.08)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
