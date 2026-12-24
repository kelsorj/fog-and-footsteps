// The building closing Pratt has lower roofs at both ends. The middle of
// its survey footprint rises another three storeys above the end wings.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, arch, bay, garage, panel, shell } from './houseDetails'
import { bars, escapeFlight, light } from './clayEast'
import { block } from './surveyDetails'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const ivory = 0xeee6dc,
  rose = 0xf0dcd5,
  brown = 0x774e3d,
  dark = 0x463832

function vent(w: Wall, u: number, y: number, width: number) {
  w.face('flat', dark, u - width / 2, y, width, 0.34, 0.014)
  for (let j = 1; j < 4; j++) w.face('flat', 0x928378, u - width / 2, y + 0.078 * j, width, 0.033, 0.022)
}

function sacramento(w: Wall, parts: Part[]) {
  // Uphill, the first row is flat under two bays. Downhill the bays start
  // immediately above the dark service level.
  for (const x of [95.13, 90.89, 84.74, 80.36]) {
    const u = w.x - x,
      low = x > 87 ? 55.85 : 58.44
    const faces = bay(
      w,
      [
        [u - 2, 0],
        [u - 1.06, 0.97],
        [u + 1.06, 0.97],
        [u + 2, 0],
      ],
      low,
      72.8,
      ivory,
      parts,
    )
    if (x < 87) for (const dx of [-0.83, 0.83]) light(w, u + dx, 56.45, 1.48, 1.67, 1, dark, 0)
    for (const f of faces) {
      f.ledge(ivory, f.len / 2, low + 0.06, f.len, 0.11, 0.09)
      for (let i = x > 87 ? 0 : 1; i < 7; i++) {
        const y = 56.49 + 2.43 * i
        light(f, f.len / 2, y, f.len - 0.24, 1.58, 1, dark, 0)
        f.face('flat', 0xd0c5b9, 0, y - 0.33, f.len, 0.022, 0.008)
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const y = 56.63 + 2.43 * i
    light(w, 10.97, y, 1.89, 1.43, 1, dark, 0)
    vent(w, 10.97, y + 1.62, 0.95)
  }
  // Barred service door, two blue notice boards, glazing at the low end.
  light(w, 1.24, 49.63, 1.63, 5.14, 2, dark, 0.55)
  const gate = 5.24
  w.face('flat', 0x302420, gate - 1.04, 49.87, 2.08, 3.44, 0.023)
  bars(w, gate, 50.21, 1.86, 2.95, 0xa99d90)
  for (const [x, width, h] of [
    [6.99, 0.85, 0.98],
    [8.14, 1.16, 1.76],
  ]) {
    w.face('flat', ivory, x - width / 2, 53.25 - h, width, h, 0.04)
    w.face('flat', 0x25426a, x - width / 2 + 0.08, 53.33 - h, width - 0.16, h - 0.16, 0.052)
  }
  vent(w, 10.9, 54.98, 1.63)
  for (const y of [54.86, 55.24]) w.b.rod(0xb18e72, w.pt(0, y, 0.12), w.pt(10.12, y, 0.12), 0.099)
}

export function prattEnd(b: Batch, physics: Walker, item: Building): boolean {
  const p = item.p
  if (item.id !== '0003140' || p.length !== 55 || p[0][0] !== 97.61 || p[35][1] !== -94.06) return false
  const parts: Part[] = []
  // Keep the recesses along both long sides. The principal wall planes at
  // the ends sit near z -49.06 and -97.6 in the 2023 laser returns.
  const ring: Point[] = [
    [97.71, -49.06],
    ...p.slice(1, 18),
    [98.74, -97.6],
    [76.81, -97.6],
    ...p.slice(34),
    [89.12, -49.65],
    [89.12, -49.06],
  ]
  const tower: Point[] = [
    [78.06, -55.22],
    [96.2, -55.22],
    ...p.slice(3, 14),
    [97.53, -88.35],
    [78.06, -88.35],
    ...p.slice(38, 52),
  ]
  shell(b, parts, ring, 46.4, 55.85, brown)
  shell(b, parts, ring, 55.85, 72.8, rose)
  shell(b, parts, tower, 72.8, 83.2, 0xb49783)
  const end = new Wall(b, ...ring[ring.length - 1], ...ring[0])
  end.face('flat', brown, 0, 55.82, end.len, 1.28, 0.018)
  end.ledge(ivory, end.len / 2, 57.08, end.len, 0.11, 0.18, 0.06)
  for (let i = 0; i < 5; i++) light(end, 5.95, 60.19 + i * 2.59, 1.09, 1.29, 1, rose, 0)
  const upper = new Wall(b, ...tower[0], ...tower[1])
  for (const u of [2.24, 5.17, 8.13, 11.07, 14.04, 16.97])
    for (const y of [74.02, 77.02, 80.02]) light(upper, u, y, 0.89, 1.48, 1, 0xb79e8a, 0)
  // Window groups in the wider returns along Joice and the east court.
  for (const i of [5, 9, 13, 37, 41, 46, 51]) {
    const wall = new Wall(b, ...p[i], ...p[i + 1])
    for (const f of wall.len > 5 ? [0.21, 0.5, 0.79] : [0.5])
      for (let j = 0; j < 10; j++) {
        const y = j < 7 ? 56.5 + j * 2.43 : 74.02 + (j - 7) * 3
        const z = wall.z + wall.dz * wall.len * f
        if (j > 6 && (z < -87.54 || z > -56.06)) continue
        light(wall, wall.len * f, y, 1.47, 1.5, 1, dark, 0)
      }
  }
  sacramento(new Wall(b, ...ring[18], ...ring[19]), parts)
  block(upper, parts, 7.94, 5.63, 3.89, 3.62, 72.8, 75.3, ivory)
  block(upper, parts, 4.63, 5.43, -7.23, 4.44, 83.2, 85.81, ivory)
  block(upper, parts, 9.73, 7.48, -22.82, 7.33, 83.2, 87.41, ivory)
  for (const part of parts) physics.wall(part.p, part.base, part.top)
  recordProfile(item, parts)
  return true
}

const sand = 0xd5bd95,
  trim = 0xead8b5,
  steel = 0x87735f

function cornerBays(w: Wall, parts: Part[], center: number, offset: number, near: boolean) {
  for (const d of [-1, 1]) {
    const u = center + offset * d
    const faces = bay(
      w,
      [
        [u - 1.68, 0],
        [u - 0.55, 0.49],
        [u + 0.55, 0.49],
        [u + 1.68, 0],
      ],
      57.07,
      73.46,
      sand,
      parts,
    )
    if (near)
      for (const f of faces)
        for (let j = 0; j < 5; j++) light(f, f.len / 2, 57.76 + 3.2 * j, f.len - 0.19, 1.89, 1, dark, 0.73)
  }
  w.ledge(trim, w.len / 2, 57.06, w.len, 0.19, 0.45, 0.16)
  w.ledge(trim, w.len / 2, 73.55, w.len + 1.12, 0.24, 1.37, 0.37)
  block(w, parts, w.len / 2, w.len, 0.08, 0.27, 73.46, 74.51, sand)
  if (!near) return
  for (let u = 0.2; u < w.len; u += 0.73) w.ledge(trim, u, 73.27, 0.22, 0.43, 0.68, 0.36)
  for (let j = 0; j < 5; j++) {
    const y = 57.76 + 3.2 * j
    for (const dx of [-1.27, 1.27]) light(w, center + dx, y, 0.96, 1.91, 1, dark, 0.73)
    escapeFlight(w, center, 3.53, y - 0.15, j === 4 ? 0 : 3.2, -1, steel)
  }
}

// On the uphill half of the pink garage wall, a white square bay and
// three iron landings stand forward of the four residential levels.
function stocktonGarage(b: Batch, item: Building, near: boolean) {
  const p = item.p,
    parts: Part[] = []
  const white = 0xeee9e9,
    pink = 0xd6b5b4,
    metal = 0x36383e
  const ring: Point[] = [...p.slice(0, 4), [134.14, -39.74], [134.14, -51.23]]
  const w = new Wall(b, ...ring[4], ...ring[5])
  shell(b, parts, ring, 45.93, 63.2, white)
  block(w, parts, 5.75, 11.5, 1.23, 1.24, 45.95, 51.68, pink)
  block(w, parts, 4.51, 9.02, 1.29, 1.31, 51.68, 53.54, pink)
  block(w, parts, 7.64, 1.71, 2.08, 0.81, 52.23, 53.62, pink)
  block(w, parts, 5.55, 5.72, 0.96, 0.98, 54.56, 63.22, white)
  if (near) {
    const bayFront = panel(w, 2.69, 8.41, 0.96)
    for (let j = 0; j < 4; j++) {
      const y = 52.65 + 2.68 * j
      light(w, 1.84, y, 1.23, 1.32, 2, metal, 0)
      light(w, 9.32, y, 1.35, 1.32, 2, metal, 0)
      if (j === 0) {
        for (const x of [4.63, 6.49]) light(w, x, y, 1.55, 1.32, 2, metal, 0)
      } else {
        light(bayFront, 2.79, y, 3.73, 1.57, 4, metal, 0)
        escapeFlight(bayFront, 3.14, 4.62, y - 0.11, j < 3 ? 2.68 : 0, 1, metal)
      }
    }
    const base = panel(w, 0, w.len, 1.23)
    base.face('flat', 0x232024, 1.08, 48.24, 5.96, 3.16, 0.02)
    for (let j = 0; j < 12; j++) base.face('flat', metal, 1.08, 48.26 + j * 0.262, 5.96, 0.03, 0.032)
    base.face('flat', metal, 7.17, 48.14, 1.24, 3.43, 0.052)
    light(base, 7.79, 49.32, 1.13, 1.9, 1, metal, 0.66)
    base.ledge(pink, 7.78, 51.6, 1.56, 0.18, 0.42, 0.18)
  }
  return recordProfile(item, parts)
}

// California and Stockton. The Stockton arch faces east. Three descending
// garage sills occupy the downhill half of the same wall.
export function prattCorner(b: Batch, item: Building, near: boolean) {
  const p = item.p
  if (item.id === '0075829' && p.length === 10 && p[0][0] === 123.91 && p[6][1] === -42.46)
    return stocktonGarage(b, item, near)
  if (item.id !== '0008933' || p.length !== 8 || p[0][0] !== 136.62 || p[5][1] !== -17.16) return
  const parts: Part[] = []
  const ring: Point[] = [[117.66, -13.83], [135.47, -13.83], [135.47, -35.41], [119.06, -35.41], ...p.slice(5, 7)]
  const front = new Wall(b, ...ring[0], ...ring[1])
  const side = new Wall(b, ...ring[1], ...ring[2])
  shell(b, parts, ring, 47.7, 73.46, sand)
  // A single stack of paired windows is visible beside the projecting
  // rear landings from Stockton. The return sits just behind the cornice.
  const rear = new Wall(b, ...ring[2], ...ring[3])
  block(rear, parts, 8.43, 4.01, 0.91, 0.94, 54.33, 69.96, sand)
  rear.ledge(trim, 1.54, 73.55, 4.12, 0.24, 1.45, 0.47)
  if (near) {
    const landing = panel(rear, 6.43, 10.43, 0.91)
    for (let j = 0; j < 6; j++) {
      const sill = 54.58 + j * 3.2
      light(rear, 2.06, sill, 1.75, 1.82, 2, dark, 0.73)
      light(rear, 4.96, sill, 1.46, 1.98, 2, dark, 0.71)
      if (j < 5) light(landing, 2.01, sill, 2.85, 1.84, 3, dark, 0.73)
      escapeFlight(rear, 4.94, 2.57, sill - 0.13, j < 5 ? 3.2 : 0, 1, steel)
    }
    rear.ledge(trim, 3.19, 57.06, 6.38, 0.19, 0.45, 0.16)
  }
  cornerBays(front, parts, 9.39, 5.57, near)
  cornerBays(side, parts, 10.95, 3.85, near)
  block(front, parts, 9.5, 3.7, -8.29, 4.9, 73.46, 77.08, trim)
  block(front, parts, 9.33, 3.37, -1.33, 3.82, 73.46, 75.83, trim)
  if (near) {
    for (const dx of [-1.27, 1.27]) light(front, 9.39 + dx, 55.14, 0.91, 1.23, 1, trim, 0)
    for (const u of [2.04, 4.42, 7.1, 14.8, 17.47, 19.83]) {
      const thin = u === 4.42 || u === 17.47
      for (let j = 0; j < 6; j++) {
        if (j && (u === 7.1 || u === 14.8)) continue
        light(
          side,
          u,
          54.58 + j * 3.2 + (thin ? 0.42 : 0),
          thin ? 0.66 : 1.86,
          thin ? 1.28 : 1.84,
          thin ? 1 : 3,
          dark,
          thin ? 0 : 0.75,
        )
      }
    }
    const u = 10.95,
      y = b.at(135.47, -24.78)
    arch(side, u, y - 0.19, 1.36, 3.55, 1.47, 0.03, steel, trim)
    for (const d of [-1, 1])
      for (let i = 0; i < 8; i++) side.ledge(trim, u + d * 1.23, y + 0.06 + i * 0.439, 0.47, 0.41, 0.21, 0.046)
    arch(side, u, y - 0.19, 1.07, 3.55, 1.13, 0.09, trim, 0x302725)
    arch(side, u, y - 0.2, 0.86, 3.42, 0.96, 0.14, steel, 0x37261f)
    const opening = panel(side, u - 0.81, u + 0.81, 0.16)
    light(opening, 0.81, y + 0.26, 1.42, 2.89, 2, dark, 0.71)
    side.ledge(steel, u, y + 0.048, 2.33, 0.26, 0.26, 0.13)
    side.ledge(trim, u, y + 0.17, 2.19, 0.15, 0.17, 0.08)
    for (const x of [14.69, 17.57, 20.34]) {
      const floor = b.at(135.47, -13.83 - x)
      side.face('flat', trim, x - 1.35, floor - 0.3, 2.7, 2.77, 0.016)
      garage(side, x, floor, 2.38, steel, false)
      if (x < 15) {
        const pane = panel(side, x - 1.17, x + 1.17, 0.073)
        light(pane, 1.17, floor + 0.02, 2.33, 2.19, 4, trim, 0.5)
        for (const h of [0.55, 1.65]) pane.ledge(trim, 1.17, floor + h, 2.33, 0.05, 0.04, 0.08)
      } else side.face('flat', ivory, x - 0.14, floor + 1.13, 0.28, 0.39, 0.089)
    }
  }
  return recordProfile(item, parts)
}
