import { type Batch, type Building, Wall } from './geometry'
import { ivory, panel, point, ridge, shell, windowPane, type Part } from './houseDetails'
import { houseFront } from './houseFronts'
import type { Access } from './portalSteps'
import { stoop } from './surveyDetails'

// The Springfield face runs north to south. USGS 2023 roof returns put
// the forward ridge behind the low garage, then a second ridge across
// the rear. Heights below are local elevations in meters.
export function springfieldHouse(batch: Batch, lot: Building, near: boolean) {
  const { p, id } = lot
  if (id !== '0026635' || p.length !== 11 || p[2][0] !== -7908.26) return
  const w = new Wall(batch, ...p[2], ...p[3])
  if (Math.abs(w.len - 15.6) > 0.18) return
  const parts: Part[] = []
  const stucco = 0xe6d8c2, tile = 0x5e564f
  const garage = 34.74, eave = 38.42, peak = 40.13
  shell(batch, parts, p, lot.base - 1.5, garage, stucco, tile)
  ridge(w, 0, 7.23, garage, 36.48, 5.05, tile, stucco, false, 0.33)
  const at = (x: number, depth: number) => point(w, x, -depth)
  const front = panel(w, 6.24, 12.99, -1.26)
  shell(batch, parts, [at(6.24, 1.26), at(12.99, 1.26), at(12.99, 4.92), at(6.24, 4.92)], garage, eave, stucco, tile)
  ridge(front, 0, front.len, eave, peak, 7.09, tile, stucco, false, 0.27)
  const rear = panel(w, 2.58, 17.47, -4.92)
  shell(batch, parts, [at(2.58, 4.92), at(17.47, 4.92), p[6], p[7], p[8], p[9], p[10]], garage, eave, stucco, tile)
  ridge(rear, 0, rear.len, eave, peak, 6.79, tile, stucco, true)
  for (const [u, h, depth] of [[6.08, 40.57, 4.48], [3.19, 39.83, 6.44]]) {
    w.ledge(stucco, u, (h + 36) / 2, 0.73, h - 36, 0.85, -depth)
    w.ledge(tile, u, h, 0.82, 0.14, 0.98, -depth)
  }
  // Square return between the projecting gable and the cross street.
  shell(batch, parts, [at(12.99, 2.42), at(15.52, 2.42), at(15.52, 4.92), at(12.99, 4.92)], garage, 38.14, stucco, tile)
  // Shed roof over the low room and planting at the corner.
  batch.quad('flat', tile, w.pt(12.91, 35.15, 0.21), w.pt(15.79, 35.15, 0.21),
    w.pt(15.79, 37.19, -4.93), w.pt(12.91, 37.19, -4.93))
  w.ledge(stucco, 14.27, 34.95, 2.62, 0.44, 0.1, -0.04)
  batch.quad('flat', stucco, w.pt(15.58, garage), w.pt(15.58, 35.22),
    w.pt(15.58, 37.19, -4.93), w.pt(15.58, garage, -4.93))
  if (near) {
    houseFront(w, id, 2, lot.base - 1.5, garage, false)
    for (const i of [3, 5, 8]) {
      const side = new Wall(batch, ...p[i], ...p[i + 1])
      for (let x = 1.74; x < side.len - 0.86; x += 3.78) {
        windowPane(side, x, 32.86, 1.68, 1.36, 2, 0.06)
        if (i === 8 || (i === 5 && x > 2)) windowPane(side, x, 36.03, 1.68, 1.49, 2, 0.07)
      }
    }
    const x = front.len / 2
    front.ledge(stucco, x, 36.65, 3.41, 2.53, 0.58, 0.28)
    windowPane(front, x, 35.92, 2.96, 1.78, 3, 0.59)
    for (const sign of [-1, 1])
      batch.rod(tile, front.pt(x + sign * 1.64, 37.79, 0.71), front.pt(x, 38.09, 0.71), 0.14)
    front.ledge(ivory, x, 35.4, 3.44, 0.15, 0.68, 0.26)
    windowPane(rear, 1.66, 36.2, 1.42, 1.24, 2, 0.06)
  }
  return parts
}

// The red steps beside the pair of garages wrap onto the second wall
// of the corner lot. The rest of this wall is the lower wing of the house.
export function eucalyptusPorch(w: Wall, base: number, top: number, access: Access) {
  if (Math.abs(w.len - 10.45) > 0.15) return false
  const u = 1.2, width = 1.68, paint = 0xe6d8c2
  const y = w.b.at(...point(w, u, 0.14)) + 1.31
  w.face('flat', paint, 0, base, w.len, top - base)
  w.ledge(0x66564c, w.len / 2, top, w.len + 0.23, 0.16, 0.64)
  w.face('flat', 0x4b3932, u - 0.72, y, 1.44, 2.32, 0.04)
  w.ledge(0x726555, u, y + 2.49, 2.38, 0.18, 1.66, 0.77)
  for (let j = -5; j <= 5; j++)
    w.ledge(0x9d9b91, u + 0.132 * j, y + 1.14, 0.028, 2.28, 0.04, 0.078)
  for (const sign of [-1, 1]) {
    for (const k of [-1, 1])
      w.b.rod(0xbab7ad, w.pt(u, y + 1.14 + k * 0.49, 0.11), w.pt(u + sign * 0.46, y + 1.14, 0.11), 0.036)
    const x = u + sign * width / 2
    w.b.rod(0x514e48, w.pt(x, y + 0.93, 1.1), w.pt(x, y - 0.22, 3.31), 0.04)
    w.b.post(0x514e48, ...w.pt(x, y - 1.31, 3.31), 1.09, 0.043)
  }
  stoop(w, u, width, y, 2.21, true, access, 0x9e453c)
  for (const x of [3.4, 7.7]) windowPane(w, x, y + 0.16, 2.36, 1.57, 2, 0.1)
  return true
}
