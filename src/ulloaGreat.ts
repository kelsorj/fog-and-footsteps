import { type Batch, type Building, Wall } from './geometry'
import { ivory, paneled, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

// Great Highway east frontage, ordered south from Ulloa. Use the original
// projecting edges so that each garage sits beneath its own upper room.
const fronts = new Map<string, [number, number, number]>([
  ['0119719', [8, -9385.28, 0x476586]],
  ['0062248', [3, -9386.10, 0x88695a]],
  ['0059237', [3, -9386.12, 0x6589ae]],
  ['0123220', [3, -9387.54, 0x9eaaa9]],
])

export function ulloaGreat(b: Batch, lot: Building, near: boolean) {
  const spec = fronts.get(lot.id)
  if (!spec) return
  const [i, anchor, paint] = spec
  const { p, base, top, id } = lot
  if (p[i]?.[0] !== anchor) return
  const parts: Part[] = []
  const face = (j: number) => new Wall(b, ...p[j], ...p[j + 1])
  const w = face(i), wing = face(i - 2), mid = w.len / 2
  const tall = id === '0123220', cedar = id === '0062248', navy = id === '0119719'
  const sill = base + 3.16
  shell(b, parts, p, base - 1, top, paint, 0x595458)
  w.ledge(navy ? ivory : paint, mid, base + 2.79, w.len, 0.17, 0.36, 0.14)
  if (!tall) {
    const cap = navy ? 0x514845 : 0x373438
    w.ledge(cap, mid, top, w.len + 0.16, 0.19, 0.44, 0.12)
  }
  if (near) {
    const floor = b.at(...point(w, mid, 0))
    const x = mid + (tall ? 0 : 0.35)
    if (navy) paneled(w, x, 2.88, floor, ivory, 0x384961)
    else {
      w.face('flat', 0x312e30, x - 1.4, floor - 0.14, 2.8, 2.53, 0.05)
      w.face('flat', 0x484343, x - 1.29, floor, 2.58, 2.25, 0.065)
    }
    if (cedar) for (let j = 0; j < 13; j++)
      w.ledge(0x684c40, mid, base + 2.88 + j * 0.21, w.len, 0.035, 0.055, 0.018)
    const trim = cedar ? 0x443630 : ivory
    windowPane(w, mid + (tall ? 0 : 0.69), sill, tall ? 2.62 : 1.73, 1.64, 1, 0.094, trim)
    if (navy || id === '0059237') windowPane(w, 0.95, sill + 0.51, 0.52, 1.03, 1, 0.09, ivory)
    windowPane(wing, wing.len / 2, sill, wing.len - 0.42, 1.59, 1, 0.075, trim)
    if (tall) windowPane(w, mid, top - 2.39, w.len - 0.54, 1.52, 4, 0.07, ivory)
  }
  return recordProfile(lot, parts)
}
