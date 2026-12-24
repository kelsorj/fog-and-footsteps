// California at Pratt. The old survey ring folded the overhanging cornice
// down to sidewalk level. The 2023 returns along the wall cluster at x98.83.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, garage, panel, shell, type Part } from './houseDetails'
import { escapeFlight, light } from './clayEast'
import { recordProfile } from './surveyLevels'

const limestone = 0xd4c5aa,
  brick = 0xaa916e,
  trim = 0xe8dec6,
  iron = 0x786e64

export function prattEast(b: Batch, lot: Building, near: boolean) {
  if (lot.id !== '0008846' || lot.p.length !== 10 || lot.p[0][0] !== 115.58) return
  const parts: Part[] = []
  const ring: Point[] = [
    ...lot.p.slice(0, 3),
    [98.83, -35.93], [98.83, -13.82], [117.17, -13.82],
    ...lot.p.slice(8),
  ]
  const side = new Wall(b, ...ring[3], ...ring[4])
  const front = new Wall(b, ...ring[4], ...ring[5])
  const top = 71.12
  shell(b, parts, ring, lot.base - 1, 61.78, brick)
  shell(b, parts, ring, 61.78, top, limestone)

  for (const w of [side, front]) {
    w.ledge(trim, w.len / 2, 61.76, w.len, 0.28, 0.32, 0.12)
    w.ledge(trim, w.len / 2, top - 0.12, w.len, 0.24, 0.36, 0.14)
  }
  // Four shallow projections with slim angled returns on California.
  for (const u of [2.06, 6.03, 12.32, 16.28]) {
    const faces = bay(front, [[u - 1.65, 0], [u - 1.06, 0.98], [u + 1.06, 0.98], [u + 1.65, 0]], 61.86, top, limestone, parts)
    for (const face of faces) {
      face.ledge(trim, face.len / 2, 61.98, face.len, 0.23, 0.17, 0.06)
      for (const y of [62.32, 65.35, 68.38]) light(face, face.len / 2, y, face.len - 0.31, 2.08, face === faces[1] ? 2 : 1, trim)
    }
  }
  // Run the jambs below the downhill edge of this steep sidewalk.
  const threshold = b.at(108, -13.82)
  arch(front, 9.17, threshold - 0.36, 1.31, 60.94 - threshold, 0.42, 0.08, trim, 0x2b2420)
  for (const u of [8.52, 9.82]) {
    front.face('glass', 0x614e42, u - 0.53, threshold - 0.27, 1.06, 60.67 - threshold, 0.097)
    front.ledge(iron, u, 59.19, 1.14, 0.06, 0.05, 0.12)
  }
  light(front, 4.21, 59.68, 1.38, 0.91, 1, iron, 0)
  garage(front, 14.02, b.at(112.85, -13.18), 3.15, 0x967e62, false)

  for (const y of [62.32, 65.35, 68.38]) {
    light(front, 9.17, y, 2.36, 2.08, 2, trim)
    for (const x of [2.1, 5.6, 9.84, 12.33, 16.19, 19.65]) light(side, x, y, 1.24, 1.95, 1, trim)
    if (near) {
      escapeFlight(front, 9.17, 2.79, y - 0.13, y < 68 ? 3.03 : 0, 1, iron)
      escapeFlight(side, 11.06, 4.09, y - 0.13, y < 68 ? 3.03 : 0, -1, iron)
    }
  }
  if (near) {
    // Painted grilles and planter below the trim along Pratt.
    for (let y = 57.92; y < 61.6; y += 0.14) side.face('flat', 0x8e7759, 0, y, side.len, 0.012, 0.008)
    for (const u of [3.02, 6.48, 12.75, 16.46, 19.92]) {
      const sill = Math.max(58.42, b.at(98.45, u - 35.93) + 0.21)
      const h = 61.36 - sill
      side.face('flat', 0x564332, u - 1.1, sill, 2.2, h, 0.029)
      for (let i = 0; i <= 6; i++) side.face('flat', brick, u - 1.12 + i * 0.36, sill, 0.067, h, 0.052)
      for (let i = 0; i <= 4; i++) side.face('flat', brick, u - 1.12, sill + h * i / 4, 2.25, 0.077, 0.055)
    }
    for (const u of [6.4, 9.22, 12.15]) {
      const base = b.at(98.44, -35.93 + u)
      side.ledge(0x8c3731, u, base + 0.61, 0.094, 1.34, 0.1, 0.14)
    }
    const box = panel(side, 14.39, 15.17, 0.1)
    box.ledge(iron, 0.39, 59.69, 0.78, 0.32, 0.25)
    box.ledge(0x4d6443, 0.39, 59.91, 0.69, 0.15, 0.22)
  }
  return recordProfile(lot, parts)
}
