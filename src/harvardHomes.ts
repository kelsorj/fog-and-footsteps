import { Wall, type Batch, type Building, type Point } from './geometry'
import { garage, iron, ivory, point, railing, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { measuredHeight, recordProfile } from './surveyLevels'

// Distances along the uphill-to-downhill front edge. Curb centers are SFMTA
// driveway openings projected onto the road edge, in world coordinates.
type Home = {
  edge: number
  paint: number
  surround: number
  door: number
  curb: Point
  garage: number
  planter?: number
  lights?: boolean
  siding?: boolean
  bars?: boolean
}
const row = new Map<string, Home>([
  ['0113383', { edge: 4, paint: 0xeadbc7, surround: ivory, door: 0xe7dcca, curb: [-2095.71, 7262.94], garage: 1.55, planter: 0xab674e }],
  ['0120565', { edge: 4, paint: 0xead5ca, surround: 0xe6cfc0, door: 0x528a80, curb: [-2094.6, 7269.86], garage: 1.56, planter: 0x9f5842 }],
  ['0139443', { edge: 2, paint: 0xf6e7b9, surround: 0xc48d4c, door: 0xb88244, curb: [-2093.74, 7275.23], garage: 1.96, planter: 0x965039 }],
  ['0137040', { edge: 2, paint: 0xcbbda9, surround: 0xdcd1b8, door: 0x692d37, curb: [-2092.48, 7283.07], garage: 1.97, planter: 0x984c39 }],
  ['0137507', { edge: 2, paint: 0xe9ecd6, surround: ivory, door: ivory, curb: [-2091.29, 7290.52], garage: 1.95, planter: 0xe0dcc6, lights: true, bars: true }],
  ['0128452', { edge: 2, paint: 0xe2ded6, surround: ivory, door: 0x784631, curb: [-2090.03, 7298.35], garage: 1.94, planter: 0x9f573e, siding: true }],
  ['0059860', { edge: 2, paint: 0x9caa88, surround: ivory, door: 0x747f62, curb: [-2088.86, 7305.7], garage: 2.02, planter: 0x954735, bars: true, siding: true }],
  ['0070133', { edge: 2, paint: 0xeee9de, surround: 0xe1cfac, door: 0xb99f70, curb: [-2087.67, 7313.11], garage: 2.17, planter: 0x974839, siding: true }],
])

// Corners face Bacon, Burrows and Felton. Three aprons already exist in
// the city data. Only the Bacon driveway needs a new opening.
const corners = new Map<string, Pick<Home, 'edge' | 'paint' | 'curb' | 'garage'> & { width: number }>([
  ['0130708', { edge: 3, paint: 0x787a6e, garage: 1.95, width: 3.13, curb: [-2074.03, 7363.0] }],
  ['0089325', { edge: 0, paint: 0xabb39a, garage: 2.92, width: 3.65, curb: [-2091.97, 7231.92] }],
  ['0061786', { edge: 1, paint: 0xe3d8bd, garage: 3.81, width: 3.76, curb: [-2121.6, 7101.46] }],
  ['0112583', { edge: 3, paint: ivory, garage: 6.25, width: 3.63, curb: [-2092.5, 7222.89] }],
])

export function harvardDrives(lots: Building[], visit: (at: Point, curb: Point, width: number, newCut: boolean) => void) {
  for (const lot of lots) {
    const corner = corners.get(lot.id)
    const home = corner ?? row.get(lot.id)
    if (!home || measuredHeight(lot) === undefined) continue
    const [x, z] = lot.p[home.edge], [u, v] = lot.p[(home.edge + 1) % lot.p.length]
    const t = home.garage / Math.hypot(u - x, v - z)
    visit([x + t * (u - x), z + t * (v - z)], home.curb, corner?.width ?? 3.04, lot.id === '0130708')
  }
}

function bacon(w: Wall, end: Wall, parts: Part[], top: number, near: boolean) {
  const clapboard = 0x787a6e
  const ground = w.b.at(...point(w, w.len / 2, 0))
  for (const side of [w, end]) {
    side.ledge(ivory, side.len / 2, top - 0.12, side.len, 0.24, 0.2, 0.05)
    if (near) for (let y = top - 0.31; y > ground - 2.5; y -= 0.21)
      side.ledge(0x64675c, side.len / 2, y, side.len, 0.024, 0.018, 0.012)
  }
  for (const [x, width, height] of [[1.62, 1.65, 1.52], [5.65, 0.96, 0.83], [7.71, 1.03, 0.83], [11.48, 1.71, 1.52]])
    windowPane(w, x, top - 0.94 - height, width, height, width < 1.1 ? 1 : 2)
  for (let j = 0; j < 7; j++) shrub(w, 1 + j * 1.81, 0.64, 0.85)
  windowPane(end, 1.91, top - 2.3, 2.16, 1.57, 2)
  windowPane(end, end.len - 1.87, top - 2.3, 2.79, 1.57, 3)
  const x = end.len - 1.9
  const y = end.b.at(...point(end, x, 0))
  barredEntry(end, x - 1.43, x + 1.43, y, top - 2.81, near, ivory)
  block(end, parts, x + 0.62, 1.7, 0.44, 0.5, y - 0.35, y + 0.53, 0xb38662)
  block(w, parts, w.len / 2, w.len, 0.1, 0.2, top - 0.33, top - 0.23, clapboard)
}

function burrowsSteps(w: Wall, side: Wall, stairs: Wall, parts: Part[], top: number, near: boolean, access?: Access) {
  const level = top - 2.99
  w.ledge(0x989b87, 0.59, top + 0.36, 0.81, 0.87, 0.8, -0.94)
  w.ledge(ivory, 0.59, top + 0.77, 0.92, 0.13, 0.91, -0.94)
  const face = projection(w, parts, w.len / 2, w.len, level, top - 0.1, 0xa8ae94)
  w.ledge(ivory, w.len / 2, level, w.len + 0.2, 0.15, 0.94, 0.39)
  w.ledge(ivory, w.len / 2, top - 0.06, w.len + 0.16, 0.13, 0.83, 0.3)
  windowPane(face, 3.05, level + 0.41, 3.32, 2.01, 4)
  railing(face, 3.05, level + 0.28, 3.64, 0.39)
  for (const x of [0.45, w.len - 0.84]) shrub(w, x, 0.74, 0.89)
  side.ledge(ivory, side.len / 2, level, side.len, 0.093, 0.11)
  windowPane(side, 2.9, top - 2.16, 2.1, 1.49, 3)
  const u = stairs.len / 2
  stairs.face('flat', iron, u - 0.56, level, 1.12, 2.24, 0.04)
  stairs.ledge(ivory, u, top - 0.33, stairs.len, 0.17, 1.4, 0.67)
  stoop(stairs, u, stairs.len, level, 3.48, near, access, 0xb9b4a3)
}

function burrowsBay(w: Wall, side: Wall, parts: Part[], top: number, near: boolean) {
  const tan = 0xc3af8e
  const face = projection(w, parts, w.len / 2, w.len, top - 2.95, top - 0.12, tan)
  const ret = projection(side, parts, side.len - 2.14, 4.28, top - 2.95, top - 0.12, tan)
  block(w, parts, -0.26, 0.54, 0.54, 0.56, top - 2.95, top - 0.12, tan)
  for (const wall of [face, ret]) {
    wall.ledge(0x934c3e, wall.len / 2, top - 0.15, wall.len + 1.28, 0.19, 0.61)
    if (near) for (let j = 1; j < 10; j++)
      wall.ledge(0xa68e70, wall.len / 2, top - 0.14 - j * 0.28, wall.len, 0.018, 0.01, 0.01)
  }
  windowPane(face, 1.44, top - 2.27, 2.77, 1.67, 3, 0, iron)
  windowPane(face, 7.03, top - 2.17, 1.6, 1.55, 2, 0, iron)
  windowPane(ret, 2.83, top - 2.27, 2.8, 1.67, 3, 0, iron)
  for (const x of [1.4, 5.11]) windowPane(side, x, top - 2.22, 1.47, 1.41, 2, 0, iron)
  gate(w, 1.91, 1.17, iron, near)
  windowPane(w, 0.76, top - 4.67, 1, 1.17, 2, 0, iron)
}

function felton(w: Wall, side: Wall, parts: Part[], top: number, near: boolean) {
  const face = projection(side, parts, side.len / 2, side.len, top - 3.04, top - 0.15, 0xdacdaf)
  side.ledge(0x98594b, side.len / 2, top - 0.12, side.len + 0.84, 0.23, 0.93, 0.4)
  for (const u of [2.35, 6.06]) {
    windowPane(face, u, top - 2.41, 2.4, 1.85, 2, 0, 0x86755f)
    windowPane(side, u, top - 4.98, 2.12, 1.21, 2, 0, iron)
    if (near) for (let j = -5; j <= 5; j++) side.ledge(iron, u + j * 0.18, top - 4.37, 0.025, 1.22, 0.04, 0.1)
  }
  const upper = projection(w, parts, w.len / 2, w.len, top - 3.04, top - 0.15, 0xdacdaf)
  w.ledge(0x98594b, w.len / 2, top - 0.12, w.len + 1.6, 0.23, 0.93, 0.4)
  windowPane(upper, 2.46, top - 2.4, 3.53, 1.88, 3)
  windowPane(upper, 5.72, top - 2.4, 1.35, 1.88, 2)
  gate(w, w.len - 0.65, 1.13, iron, near)
}

// Tall grilles run continuously across the planter and the pedestrian gate.
function barredEntry(w: Wall, left: number, right: number, y: number, head: number, near: boolean, metal: number) {
  const width = right - left
  w.face('flat', 0x332e2d, left, y - 0.24, width, head - y + 0.24, 0.038)
  const bars = Math.ceil(width / (near ? 0.155 : 0.32))
  for (let i = 0; i <= bars; i++)
    w.ledge(metal, left + i * width / bars, (head + y) / 2, 0.033, head - y, 0.04, 0.11)
  for (const h of [y + 0.23, y + 1.19, head - 0.28, head])
    w.ledge(metal, left + width / 2, h, width, 0.039, 0.045, 0.11)
  if (near) for (let i = 0; i < bars; i += 2) {
    const x = left + i * width / bars
    for (const h of [y + 1.19, head - 0.72])
      w.b.rod(metal, w.pt(x, h, 0.12), w.pt(x + width / bars, h + 0.4, 0.12), 0.026)
  }
}

const splitGate = new Set(['0137040', '0128452', '0059860', '0070133'])

export function harvardHome(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = row.get(lot.id)
  const corner = corners.get(lot.id)
  if (!h && !corner) return
  const height = measuredHeight(lot)
  if (height === undefined) return
  const top = lot.base + height
  const parts: Part[] = []
  const wall = (i: number) => new Wall(b, ...lot.p[i], ...lot.p[(i + 1) % lot.p.length])
  if (corner) {
    shell(b, parts, lot.p, lot.base - 0.85, top, corner.paint)
    const front = wall(corner.edge)
    const floor = b.at(...point(front, corner.garage, 0))
    const paint = lot.id === '0130708' ? 0xa38b7a : lot.id === '0112583' ? 0xbe9975 : ivory
    garage(front, corner.garage, floor, corner.width, paint, lot.id === '0089325' || lot.id === '0061786')
    if (lot.id === '0130708') bacon(wall(2), front, parts, top, near)
    if (lot.id === '0089325') burrowsSteps(front, wall(3), wall(2), parts, top, near, access)
    if (lot.id === '0112583') burrowsBay(front, wall(2), parts, top, near)
    if (lot.id === '0061786') felton(front, wall(0), parts, top, near)
    return recordProfile(lot, parts)
  }
  if (!h) return
  const w = wall(h.edge)
  shell(b, parts, lot.p, lot.base - 0.85, top, h.paint)
  const floor = b.at(...point(w, h.garage, 0))
  const steps = lot.id === '0139443'
  const grille = splitGate.has(lot.id)
  const x = w.len - (steps ? 1.07 : 0.97)
  const balcony = lot.id === '0120565'
  const split = ['0137040', '0137507', '0128452', '0059860', '0070133'].includes(lot.id)
  const mid = w.len * 0.54
  const face = projection(w, parts, mid / 2, mid - 0.1, top - 3.05, top - 0.15, h.paint)
  const trim = lot.id === '0137040' ? h.door : lot.id === '0139443' ? 0x795137 : ivory
  w.ledge(h.surround, w.len / 2, top - 0.1, w.len + 0.04, 0.2, 0.83, 0.26)
  if (split) {
    if (lot.id === '0137040' && near) {
      for (let j = 1; j < 9; j++) {
        const y = top - 0.16 - j * 0.31
        face.ledge(0xa79983, face.len / 2, y, face.len, 0.018, 0.012, 0.01)
        w.ledge(0xa79983, (mid + w.len) / 2, y, w.len - mid, 0.018, 0.012, 0.01)
      }
    }
    w.ledge(h.surround, w.len - 0.09, top - 1.6, 0.18, 2.91, 0.65, 0.29)
  } else {
    block(w, parts, mid + (w.len - mid) / 2, w.len - mid, 0.54, 0.59, top - 3.05, top - 0.15, h.paint)
    w.ledge(h.surround, w.len / 2, top - 3.05, w.len, 0.18, 0.81, 0.32)
  }
  garage(w, h.garage, floor, 2.89, h.door, !!h.lights)
  if (steps) {
    const level = b.at(...point(w, x, 0)) + 0.62
    w.face('flat', 0x58402e, x - 0.7, level, 1.4, 2.18, 0.04)
    w.ledge(0xc8a072, x + 0.46, level + 1.08, 0.05, 0.26, 0.05, 0.09)
    stoop(w, x, 1.58, level, 1.13, near, access, 0x907a68)
  } else if (grille) {
    barredEntry(w, h.garage + 1.6, w.len - 0.19, b.at(...point(w, x, 0)), top - 3.06, near, 0x978c82)
  } else {
    gate(w, x, 1.59, lot.id === '0137507' ? ivory : iron, near)
  }
  if (near && !h.lights && lot.id !== '0128452' && lot.id !== '0113383') {
    for (let j = 0; j < 4; j++)
      for (const d of [-1, 0, 1])
        w.face('flat', lot.id === '0113383' ? 0xe6d7c4 : h.paint, h.garage + d * 0.96 - 0.43,
          floor + 0.065 + j * 0.55, 0.86, 0.405, 0.071)
  }
  if (h.planter) {
    const left = h.garage + 1.57, span = x - 0.83 - left, center = left + span / 2
    const base = b.at(...point(w, center, 0.42))
    block(w, parts, center, span, 0.78, 0.8, base - 0.48, base + 0.55, h.planter)
    if (near) for (let j = 0; j < 5; j++) w.ledge(0xd6b097, center, base + j * 0.113, span, 0.014, 0.024, 0.79)
    if (balcony || lot.id === '0113383') {
      shrub(w, center, 0.52, 1.05)
      if (span > 1.4) shrub(w, center + 0.37, 0.54, 1.15)
    }
  }
  for (const first of [true, false]) {
    const wall = first ? face : w
    const center = first ? face.len / 2 : (mid + w.len) / 2
    const out = first || split ? 0 : 0.54
    const wideRight = balcony || steps
    const ratio = wideRight ? (first ? 0.5 : 0.89) : split ? (first ? 0.68 : 0.52) : 0.78
    const width = (first ? mid : w.len - mid) * ratio
    const y = top - 2.2
    if (h.siding && near) {
      const length = first ? face.len : w.len - mid - 0.15
      for (let j = 1; j < 15; j++) wall.ledge(0xb1ada1, center + length * (j / 15 - 0.5), top - 1.6, 0.019, 2.86, 0.014, out + 0.009)
    }
    windowPane(wall, center, y, width, 1.49, width > 2.26 ? 3 : 2, out, trim)
    if (near && h.bars) {
      for (let j = 1; j < 7; j++) wall.ledge(ivory, center + width * (j / 7 - 0.5), y + 0.74, 0.021, 1.43, 0.02, out + 0.09)
      for (const dy of [0.37, 0.74]) wall.ledge(ivory, center, y + dy, width, 0.022, 0.02, out + 0.09)
    }
    if (balcony) {
      railing(wall, center, y - 0.12, width + 0.21, out + 0.29)
      wall.ledge(iron, center, y - 0.12, width + 0.22, 0.07, 0.31, out + 0.15)
    }
  }
  return recordProfile(lot, parts)
}
