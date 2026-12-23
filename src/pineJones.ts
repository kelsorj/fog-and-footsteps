// These two addresses straddle the streamed tile boundary, west of the garage.
import { Batch, Wall, type Building } from './geometry'
import { arch, bay, garage, ivory, iron, railing, shell, type Part } from './houseDetails'
import { light, molding } from './hillDetails'
import { escapeStairs } from './pineRow'
import { recordProfile } from './surveyLevels'

function whiteApartment(w: Wall, parts: Part[], top: number) {
  const y = w.b.at(w.x, w.z),
    c = w.len / 2
  const band = top - 6.62
  arch(w, 1.47, y - 0.11, 1.24, 2.35, 0.5, 0.08, ivory, 0x362f2d)
  for (const d of [-0.54, 0.54]) light(w, 1.47 + d, y + 0.04, 0.83, 2.1, ivory, 1, 0.1)
  garage(w, 6.04, y - 0.08, 2.63, ivory, false)
  w.ledge(ivory, 8.22, y + 0.85, 0.94, 2.6, 0.15, 0.035)
  w.ledge(iron, 7.95, y + 0.86, 0.05, 0.24, 0.075, 0.16)
  arch(w, 6.54, y + 2.86, 1.31, 1.26, 0.49, 0.071, ivory, 0x404249)
  light(w, 6.54, y + 2.88, 2.48, 1.37, ivory, 4, 0.1)
  light(w, c - 0.23, y + 3.23, 0.68, 1.03, ivory, 2)
  for (const u of [2.39, 6.66]) {
    const fs = bay(
      w,
      [
        [u - 1.63, -0.03],
        [u - 1.63, 0.52],
        [u - 0.73, 1.39],
        [u + 0.73, 1.39],
        [u + 1.63, 0.52],
        [u + 1.63, -0.03],
      ],
      band,
      top,
      0xf3f2f3,
      parts,
    )
    for (const f of fs.slice(1, -1)) {
      for (const y0 of [band + 0.61, band + 3.76]) light(f, f.len / 2, y0, f.len - 0.34, 2.32, ivory)
      molding(f, band, ivory)
      molding(f, top, ivory, true)
      f.ledge(0xd6dbdc, f.len / 2, band + 3.23, f.len - 0.24, 0.4, 0.1)
    }
  }
  for (const y0 of [band + 0.13, band + 3.34]) light(w, c, y0, 1.28, 2.56, ivory)
  escapeStairs(w, c, band + 0.09, 3.18, 1.95, ivory, 2)
  molding(w, top, ivory, true)
}

const rose = 0xa28376,
  stone = 0x906853
function corner(w: Wall, parts: Part[], top: number, front: boolean) {
  const base = 80.12
  w.face('flat', rose, 0, 69, w.len, base - 69, 0.017)
  for (let i = 0; i < 8; i++) w.ledge(stone, w.len / 2, base - 0.55 * i, w.len, 0.062, 0.121, 0.062)
  const main = w.len / 2
  for (const c of front ? [2.32, w.len - 2.32] : [3.5, w.len - 3.22]) {
    if (front || c > 10) {
      arch(w, c, 76.48, 1.43, 1.79, 1.3, 0.146, stone, 0x35434a)
      w.ledge(iron, c, 78.03, 0.097, 3.12, 0.083, 0.19)
      w.ledge(iron, c, 78.0, 2.91, 0.089, 0.076, 0.19)
    }
    const fs = bay(
      w,
      [
        [c - 1.97, -0.03],
        [c - 0.91, 0.91],
        [c + 0.91, 0.91],
        [c + 1.97, -0.03],
      ],
      base,
      top,
      rose,
      parts,
    )
    for (const f of fs) {
      for (let k = 0; k < 4; k++) light(f, f.len / 2, base + 0.39 + k * 3.4, f.len - 0.58, 2.21, stone)
      railing(f, f.len / 2, base, f.len, 0.19, iron)
      molding(f, top, stone)
    }
  }
  const n = front ? 1 : 5
  for (let j = 0; j < n; j++) {
    const u = w.len / 2 + (j - (n - 1) / 2) * 2.13
    for (let k = 0; k < 4; k++) if (front || u > 10 || u < 6) light(w, u, base + 0.49 + k * 3.4, 1.13, 2.18, stone)
    if (!front && u > 8) light(w, u, 77.06, 1.15, 1.73, stone, 1, 0.15)
  }
  molding(w, top, stone, true)
  if (!front) {
    const middle = bay(
      w,
      [
        [6, -0.02],
        [7, 0.87],
        [8.65, 0.87],
        [9.65, -0.02],
      ],
      base,
      top,
      rose,
      parts,
    )
    for (const f of middle)
      for (let i = 0; i < 4; i++) light(f, f.len / 2, base + 0.46 + i * 3.4, f.len - 0.44, 2.21, stone)
    escapeStairs(w, 5.34, base + 0.13, 3.39, 2.21, iron, 4)
    return
  }
  const y = w.b.at(w.x, w.z)
  arch(w, main, y - 0.21, 1.54, 3.08, 1.21, 0.2, stone, 0x2c2524)
  light(w, main, y + 0.05, 2.29, 2.75, iron, 2, 0.22)
  w.ledge(stone, main, y + 3.08, 4.91, 0.31, 1.88, 0.85)
  for (const d of [-1, 1]) {
    w.b.rod(stone, w.pt(main, y + 4.33, 1.73), w.pt(main + d * 2.38, y + 3.24, 1.73), 0.16)
    w.ledge(stone, main + d * 2.06, y + 0.32, 0.86, 0.56, 0.63, 0.43)
    w.b.solid('crown', 0x405639, ...w.pt(main + d * 2.06, y + 0.76, 0.43), 0.93, 0.72, 0.78)
  }
  w.ledge(rose, w.len - 1.53, y + 0.67, 2.11, 2.12, 0.12, 0.16)
}

export function pineJones(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot
  const white = id === '0049288' && p.length === 13 && p[0][0] === -417.11
  if (!white && !(id === '0013133' && p.length === 8 && p[2][0] === -430.66)) return
  const top = white ? 85.37 : 93.75
  const parts: Part[] = []
  shell(b, parts, p, lot.base - 4, top, white ? 0xf3f2f3 : 0xb48b74)
  const i = white ? 0 : 2
  const front = new Wall(b, ...p[i], ...p[i + 1])
  if (near) {
    if (white) whiteApartment(front, parts, top)
    else {
      corner(front, parts, top, true)
      corner(new Wall(b, ...p[1], ...p[2]), parts, top, false)
    }
  }
  return recordProfile(lot, parts)
}
