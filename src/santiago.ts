import { santiagoHouses } from './santiagoHouses'
import { type Batch, type Building, type Point, Wall, roof } from './geometry'
import { arch, ivory, slate, windowPane } from './houseDetails'

// Local coordinates follow the curb. Positive v points south from Santiago.
// The three staggered canopies, sign and tree positions use 2023 USGS returns.
const origin: Point = [-6660, 4245]
const angle = Math.atan(0.105)
export const santiagoTrees: Point[] = [[-6658.61, 4248.97], [-6637.4, 4277.6], [-6646.9, 4275.55]]
const red = 0xa82044
const trim = 0xf3f1e9
const dark = 0x2b2b32
type Part = { p: Point[]; base: number; top: number }

export function santiagoGround(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...origin)
  g.rotate(angle)
  g.fillStyle = '#696867'
  g.fillRect(0, 0, 28.6, 27.4)
  g.fillStyle = '#898683'
  for (const x of [0.5, 7.75, 15, 22.25])
    for (const y of [0.25, 7, 13.75, 20.5]) g.fillRect(x, y, 7.16, 6.66)
  g.fillStyle = '#666a47'
  g.fillRect(0, 0, 3.2, 7.8)
  g.fillRect(23.8, 0, 4.7, 3.2)
  g.restore()
}

function point(w: Wall, u: number, v: number): Point {
  const [x, , z] = w.pt(u, 0, v)
  return [x, z]
}

function rect(w: Wall, u: number, v: number, width: number, depth: number) {
  const l = u - width / 2, r = u + width / 2, a = v - depth / 2, b = v + depth / 2
  return [point(w, l, a), point(w, l, b), point(w, r, b), point(w, r, a)]
}

function pylon(w: Wall, parts: Part[]) {
  const x = 26.3, z = 2.1
  const y = w.b.at(...point(w, x, z))
  const top = 123.4
  w.ledge(red, x - 0.84, (top + y) / 2 - 0.25, 0.46, top - y + 0.5, 0.46, z)
  w.ledge(red, x, top - 2, 2.14, 4, 0.46, z)
  parts.push({ p: rect(w, x - 0.84, z, 0.46, 0.46), base: y - 0.5, top })
  parts.push({ p: rect(w, x, z, 2.14, 0.46), base: top - 4, top })
  // Keep price rows abstract. The photographed prices are historical.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      w.ledge(trim, x + (j - 1) * s * 0.15, top - 0.27 - j * 0.19, 0.85, 0.12, 0.04, z + s * 0.24)
    for (let j = 0; j < 4; j++) {
      const mid = top - 1.32 - j * 0.72
      w.ledge(dark, x + 0.15, mid, 1.57, 0.58, 0.04, z + s * 0.24)
      for (let i = 0; i < 3; i++)
        w.ledge(j === 3 ? 0x65c786 : 0xf45658, x - 0.2 + 0.4 * i, mid, 0.25, 0.27, 0.03, z + s * 0.27)
    }
  }
}

function island(b: Batch, near: boolean, x: number, z: number, top: number) {
  const w = new Wall(b, ...origin, -6650, 4246.05)
  const y = b.at(...point(w, x, z))
  const parts: Part[] = [
    { p: rect(w, x, z, 7.35, 7.84), base: top - 0.73, top },
    { p: rect(w, x, z, 1.1, 5.6), base: y - 0.35, top: y + 2.1 },
    { p: rect(w, x, z, 0.46, 0.55), base: y, top: top - 0.73 },
  ]
  w.ledge(trim, x, top - 0.35, 7.35, 0.7, 7.84, z)
  w.ledge(0x999994, x, top, 7.2, 0.04, 7.7, z)
  w.ledge(0xb9b8b3, x, top - 0.69, 7.36, 0.08, 7.85, z)
  w.ledge(trim, x, (top + y) / 2 - 0.37, 0.46, top - y - 0.5, 0.55, z)
  w.ledge(0x9f9c92, x, y - 0.1, 1.1, 0.55, 5.6, z)
  for (const s of [-1, 1]) {
    w.ledge(red, x, top - 0.38, 2.35, 0.32, 0.04, z + s * 3.92)
    w.ledge(red, x + s * 3.67, top - 0.38, 0.04, 0.32, 2.35, z)
    const v = z + s * 1.63
    w.ledge(red, x, y + 0.64, 0.66, 0.94, 1.03, v)
    w.ledge(dark, x, y + 1.51, 0.62, 0.81, 1.03, v)
    w.ledge(red, x, y + 2, 0.76, 0.2, 1.22, v)
    if (!near) continue
    b.post(red, ...w.pt(x, y, z + s * 2.55), 1, 0.14)
    for (const side of [-1, 1]) {
      w.ledge(trim, x + side * 0.32, y + 1.52, 0.04, 0.68, 0.84, v)
      w.ledge(slate, x + side * 0.35, y + 1.62, 0.03, 0.28, 0.53, v)
      const loop = w.pt(x + side * 0.34, y + 0.42, v + side * 0.77)
      b.rod(dark, w.pt(x, y + 1.98, v + side * 0.54), loop, 0.046)
      b.rod(dark, loop, w.pt(x + side * 0.35, y + 1.23, v + side * 0.38), 0.046)
      w.ledge(0xfff4db, x + side * 2, top - 0.735, 0.62, 0.06, 0.44, v)
    }
  }
  if (x === 14) {
    pylon(w, parts)
    // Small low return at the back of the center island, between the lanes.
    const back = 17.43
    const grade = b.at(...point(w, x, back))
    w.ledge(0xcaab86, x, grade + 1.26, 2.75, 2.95, 1.76, back)
    w.ledge(red, x, grade + 2.73, 2.96, 0.19, 1.95, back)
    w.ledge(trim, x, grade + 2.88, 3, 0.12, 2, back)
    w.ledge(slate, x, grade + 1.61, 2.08, 1.16, 1.8, back)
    parts.push({ p: rect(w, x, back, 2.75, 1.76), base: grade - 0.3, top: grade + 2.94 })
    if (near) {
      for (const [tx, tz] of santiagoTrees) {
        const tree = new Wall(b, tx, tz, tx + 1, tz)
        const soil = b.at(tx, tz)
        parts.push({ p: rect(tree, 0, 0, 0.43, 0.43), base: soil - 0.1, top: soil + 4 })
      }
    }
  }
  return parts
}

// The pair on 19th shares a stairwell. Both upper bays follow the three
// angled survey edges. The lower openings sit back behind those projections.
function pair(b: Batch, { p, base }: Building, near: boolean, blue: boolean) {
  const color = blue ? 0x356073 : 0xece5d8
  const tile = 0x9d4936
  const first = blue ? 2 : 0
  const stair = blue ? 0 : 4
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const landing = wall(stair)
  const y = b.at(...point(landing, landing.len / 2, 3.51))
  const sill = y + 2.72
  const top = base + (blue ? 6.74 : 6.63)
  roof(b, p, top, 0x91867b)
  for (let i = 0; i < p.length; i++) {
    const w = wall(i)
    const bay = i >= first && i < first + 3
    const lo = bay ? sill : base - 2
    w.face('flat', color, 0, lo, w.len, top - lo)
    if (bay) {
      const mid = i === first + 1
      const n = mid ? 3 : 1
      for (let j = 0; j < n; j++) {
        const width = w.len / n
        windowPane(w, (j + 0.5) * width, sill + 0.61, Math.min(blue ? 1.37 : 1.04, width - (blue ? 0.04 : 0.12)), 1.7, 1)
      }
      w.ledge(color, w.len / 2, sill, w.len, 0.16, 0.15)
      w.ledge(tile, w.len / 2, top - 0.19, w.len, 0.4, 0.19)
      if (near) {
        for (let j = 0.05; j < w.len; j += 0.18)
          b.rod(tile, w.pt(j, top - 0.42, 0.16), w.pt(j, top, 0.07), 0.105)
        if (!blue && mid) arch(w, w.len / 2, top - 0.51, 0.46, 0.08, 0.43, 0.17, ivory, color)
      }
    } else if (i === stair) {
      w.face('flat', dark, 0, sill - 0.1, w.len, 2.21, 0.035)
      w.face('flat', blue ? 0x173341 : 0x994433, 0.17, sill, w.len - 0.34, 2.03, 0.05)
      arch(w, w.len / 2, sill + 2, w.len / 2 - 0.09, 0.04, 0.26, 0.05, color, dark)
      for (let k = 0; k < 16; k++) {
        const height = (16 - k) * 0.17
        const step = y + height
        w.ledge(blue ? 0x9a8e81 : 0xd4cdbd, w.len / 2, (step + y) / 2 - 0.2, w.len, height + 0.4, 0.24, 0.12 + k * 0.24)
        if (near) w.ledge(blue ? 0xc8b8a4 : ivory, w.len / 2, step, w.len, 0.028, 0.06, 0.238 + k * 0.24)
      }
      for (const x of [0.05, w.len - 0.05]) {
        b.rod(ivory, w.pt(x, sill + 0.75, 0.06), w.pt(x, y + 0.9, 3.84), 0.065)
        for (let k = 0; k < 5; k++) {
          const z = 0.12 + 0.9 * k
          b.post(ivory, ...w.pt(x, sill - 0.1 - 0.7 * z, z), 0.91, 0.055)
        }
      }
    }
  }
  const front = new Wall(b, ...p[first], ...p[first + 3])
  const width = front.len
  const opening = blue ? 4.62 : 3.55
  const depth = blue ? 0.32 : 1.58
  const pier = (width - opening) / 2
  // Short returns and a shaded soffit beneath the overhang.
  for (const u of [pier / 2, width - pier / 2])
    front.ledge(color, u, sill - 1.91, pier, 3.82, depth + 0.11, -depth / 2)
  front.ledge(color, width / 2, sill - 0.1, width, 0.25, depth + 0.1, -depth / 2)
  roof(b, p.slice(first, first + 4), sill, color)
  front.face('flat', dark, pier, y - 0.4, opening, 2.97, -depth)
  if (!blue && near) {
    for (const edge of [0.17, width - 0.2]) {
      for (const x of [-0.36, 0, 0.36]) {
        b.solid('crown', 0x506036, ...front.pt(edge + x, y + 0.36, 0.37), 1.15, 0.94, 1.08)
      }
    }
  }
  if (blue) {
    windowPane(front, width / 2 + 0.55, y + 0.12, 3.3, 2.21, 4, -depth)
    front.face('flat', color, pier + 0.06, y - 0.28, 0.98, 2.55, 0.04)
  }
  const parts: Part[] = [{ p, base: sill, top }]
  const bottom = p.slice()
  bottom.splice(first, 4, ...[
    point(front, 0, 0), point(front, pier, 0), point(front, pier, -depth),
    point(front, width - pier, -depth), point(front, width - pier, 0), point(front, width, 0),
  ])
  parts.push({ p: bottom, base: base - 2, top: sill })
  parts.push({ p: rect(landing, landing.len / 2, 1.92, landing.len, 3.84), base: y - 0.3, top: sill })
  return parts
}

export function santiagoBuilding(b: Batch, lot: Building, near: boolean) {
  const x = lot.p[0]?.[0]
  switch (lot.id) {
    case '0160387':
      if (x === -6645 && lot.p.length === 7) return island(b, near, 14, 13.32, 119.66)
      break
    case '0159212':
      if (x === -6652.31 && lot.p.length === 5) return island(b, near, 7, 15.52, 118.96)
      break
    case '0159453':
      if (x === -6638.76 && lot.p.length === 6) return island(b, near, 21.5, 17.38, 118.51)
      break
    case '0037965':
      if (x === -6642.72 && lot.p.length === 12) return pair(b, lot, near, true)
      break
    case '0046588':
      if (x === -6640.24 && lot.p.length === 12) return pair(b, lot, near, false)
  }
  return santiagoHouses(b, lot, near)
}
