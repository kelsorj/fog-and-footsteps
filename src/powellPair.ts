// The old 0080371-2 photograph repeated the cream house's stair. The next
// two Powell addresses have separate gates, both behind the plaster line.
// USGS 2023 returns put both lower walls near x=9.60, inside the roof lip.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, ivory, panel, point, railing, shell } from './houseDetails'
import { bars, entryArch, escapeFlight, light } from './clayEast'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const yellow = 0xe0bf78,
  gold = 0xc29d60,
  sand = 0xcbb496,
  trim = 0xeadbc1,
  iron = 0x322e2d

function frontage(
  b: Batch,
  parts: Part[],
  ring: Point[],
  base: number,
  color: number,
  mid: number,
  width: number,
  depth: number,
  lintel: number,
  roof: number,
) {
  const w = new Wall(b, ...ring[0], ...ring[1])
  const l = mid - width / 2,
    r = mid + width / 2
  shell(
    b,
    parts,
    [ring[0], point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0), ...ring.slice(1)],
    base,
    lintel,
    color,
  )
  shell(b, parts, ring, lintel, roof, color)
  w.ledge(color, mid, lintel + 0.02, width, 0.06, depth, -depth / 2)
  return { w, gate: panel(w, l, r, -depth) }
}

function ochreHouse(b: Batch, lot: Building, parts: Part[]) {
  const p = lot.p
  const { w, gate } = frontage(
    b,
    parts,
    [[9.6, p[2][1]], [9.6, p[3][1]], p[0], p[1]],
    lot.base,
    yellow,
    1.63,
    1.58,
    0.2,
    67.24,
    75.21,
  )
  const x = gate.len / 2
  gate.face('flat', 0x372a24, 0, 63.11, gate.len, 4.13, 0.014)
  for (const dx of [-0.35, 0.35]) {
    gate.face('flat', 0x554136, x + dx - 0.308, 63.83, 0.616, 0.88, 0.031)
    gate.face('flat', 0x282628, x + dx - 0.308, 64.8, 0.616, 1.54, 0.031)
  }
  gate.ledge(iron, x, 66.4, gate.len, 0.09, 0.081, 0.05)
  gate.ledge(0xac9066, x + 0.1, 64.72, 0.052, 0.21, 0.11, 0.08)
  for (const u of [0.77, 2.49]) w.ledge(trim, u, 65.31, 0.124, 3.99, 0.124, 0.05)
  w.ledge(trim, 1.63, 67.28, 1.85, 0.098, 0.18, 0.079)
  w.ledge(trim, 4.96, 64.93, 4.78, 0.103, 0.16, 0.061)
  w.ledge(trim, 0.38, 64.93, 0.76, 0.103, 0.16, 0.061)
  for (const u of [4.16, 5.84]) {
    light(w, u, 64.11, 0.79, 0.72, 1, gold, 0)
    bars(w, u, 64.11, 0.79, 0.72, iron)
  }
  // The trees screen most upper windows. Continue the visible broad
  // three-light opening, with the narrow stack above the gate.
  for (const [i, y] of [65.59, 68.93, 72.27].entries()) {
    light(w, 4.97, y, 2.94, 1.89, 3, ivory, 0.53)
    w.ledge(trim, 4.97, y + 1.93, 3.16, 0.104, 0.161, 0.065)
    if (i) light(w, 1.63, y, 1.41, 1.89, 2, ivory)
  }
  shell(
    b,
    parts,
    [
      [9.13, -141.69],
      [9.13, -134.34],
      [10.61, -134.34],
      [10.61, -141.69],
    ],
    75.21,
    76.74,
    yellow,
  )
  shell(
    b,
    parts,
    [
      [17.5, -137.51],
      [17.5, -136.21],
      [21.3, -136.21],
      [21.3, -137.51],
    ],
    75.21,
    75.91,
    gold,
  )
  w.ledge(trim, w.len / 2, 75.26, w.len, 0.16, 0.65, 0.29)
  w.ledge(trim, w.len / 2, 76.72, w.len, 0.11, 0.69, 0.26)
}

function apartments(b: Batch, lot: Building, parts: Part[]) {
  const p = lot.p
  const { w, gate } = frontage(
    b,
    parts,
    [[9.6, p[0][1]], [9.6, p[1][1]], ...p.slice(2)],
    lot.base,
    sand,
    1.47,
    1.68,
    0.41,
    67.11,
    81.4,
  )
  entryArch(gate, gate.len / 2, 1.53, 64.44, ivory, iron)
  gate.ledge(iron, gate.len / 2, 64.7, 1.38, 0.64, 0.081, 0.127)
  w.ledge(iron, 2.56, 65.65, 0.29, 0.14, 0.068, 0.061)
  for (const x of [3.4, 5.12]) {
    light(w, x, 65.24, 1.03, 1.81, 1, ivory)
    railing(w, x, 65.18, 1.09, 0.22, iron)
    light(w, x, 64.53, 0.81, 0.45, 1, sand, 0)
    bars(w, x, 64.53, 0.81, 0.45, iron)
  }
  w.ledge(trim, w.len / 2, 68.21, w.len, 0.16, 0.25, 0.086)
  // Four distinct iron landings at a 3.05 m pitch. The pale diagonal
  // ladders are visible through the dark rails from the uphill side.
  for (const [i, y] of [68.35, 71.4, 74.45, 77.5].entries()) {
    for (const x of [1.04, 2.42]) {
      light(w, x, y + 0.13, 1.12, 2.12, 1, ivory)
      railing(w, x, y, 1.14, 0.23, iron)
    }
    light(w, 3.57, y + 0.13, 0.53, 2.12, 1, ivory)
    light(w, 5.21, y + 0.13, 0.94, 2.12, 1, ivory)
    escapeFlight(w, 4.5, 2.83, y, 0, 1, iron)
    if (i === 3) continue
    const rung = (j: number, s: number) => w.pt(4.36 + j * 0.093 + s, y + j * 0.305, 0.91)
    for (const s of [-0.23, 0.23]) b.rod(trim, rung(0, s), rung(10, s), 0.063)
    for (let j = 1; j < 10; j++) b.rod(trim, rung(j, -0.23), rung(j, 0.23), 0.042)
  }
  shell(
    b,
    parts,
    [
      [9.15, -134.34],
      [9.15, -128.24],
      [10.75, -128.24],
      [10.75, -134.34],
    ],
    81.4,
    82.56,
    sand,
  )
  shell(
    b,
    parts,
    [
      [16, -134.07],
      [16, -129.64],
      [24, -129.64],
      [24, -134.07],
    ],
    81.4,
    83.88,
    sand,
  )
  shell(
    b,
    parts,
    [
      [16.25, -134.1],
      [16.25, -131.54],
      [19.6, -131.54],
      [19.6, -134.1],
    ],
    83.88,
    85.31,
    sand,
  )
  shell(
    b,
    parts,
    [
      [16.32, -134.01],
      [16.32, -133.17],
      [18.3, -133.17],
      [18.3, -134.01],
    ],
    85.31,
    86,
    trim,
  )
  for (const y of [81.34, 82.51]) w.ledge(trim, w.len / 2, y, w.len, 0.14, 0.68, 0.26)
}

export function powellPair(b: Batch, physics: Walker, lot: Building): boolean {
  const p = lot.p
  const parts: Part[] = []
  if (lot.id === '0080371' && p.length === 4 && p[0][0] === 26.7 && p[2][1] === -141.69 && p[3][0] === 9.09)
    ochreHouse(b, lot, parts)
  else if (lot.id === '0131489' && p.length === 9 && p[0][0] === 9.09 && p[1][1] === -128.24 && p[8][0] === 26.7)
    apartments(b, lot, parts)
  else return false
  for (const { p, base, top } of parts) physics.wall(p, base, top)
  recordProfile(lot, parts)
  return true
}
