import { Wall, type Batch, type Building, type Point } from './geometry'
import { garage, hip, iron, ivory, panel, point, ridge, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { projection } from './surveyDetails'
import { measuredHeight, recordProfile } from './surveyLevels'
import { universityGrille } from './universityTerrace'

// University, 800 block. Four lower houses interrupt the two groups of
// three-storey homes. The shallow buildings behind the row are separate lots.
type Home = {
  wall: number
  trim: number
  door: number
  curb: Point
  edge?: number
  eave?: number
}
const row = new Map<string, Home>([
  ['0144328', { wall: 0xe2ded3, trim: 0x536f84, door: ivory, curb: [-1446.04, 7845.18] }],
  ['0145998', { wall: 0x97d7ad, trim: ivory, door: 0x8bc9a2, curb: [-1444.83, 7852.73] }],
  ['0147384', { wall: 0xe8e2cf, trim: 0xc5bcaa, door: 0xf2e7d5, curb: [-1443.64, 7860.16] }],
  ['0146014', { wall: 0xf1eee6, trim: 0xc6ae91, door: ivory, curb: [-1442.46, 7867.54] }],
  ['0080756', { wall: 0xb8b294, trim: ivory, door: 0xe4dbc7, curb: [-1441.05, 7876.36], edge: 6, eave: 113.05 }],
  ['0076211', { wall: 0x9e4644, trim: 0xeb88ae, door: 0x9d343e, curb: [-1440.03, 7882.7], edge: 6, eave: 113.76 }],
  ['0105264', { wall: 0xe7b26d, trim: 0x9c402d, door: 0xe3b26f, curb: [-1438.76, 7890.66], edge: 4, eave: 114.73 }],
  ['0125354', { wall: 0xeeeae1, trim: 0xe6d177, door: ivory, curb: [-1437.5, 7898.5], edge: 6, eave: 115.85 }],
  ['0146568', { wall: 0xded9c9, trim: 0x5d786e, door: 0xe6dfcf, curb: [-1436.47, 7904.96] }],
  ['0143967', { wall: 0xebe9e4, trim: ivory, door: 0x842b35, curb: [-1435.21, 7912.85] }],
  ['0146329', { wall: 0xd9cda9, trim: 0xe1d6ba, door: 0xab9058, curb: [-1434.02, 7920.23] }],
  ['0145280', { wall: 0xe1d5b6, trim: 0xbca282, door: 0xf2e7cf, curb: [-1432.69, 7928.52] }],
  ['0115103', { wall: 0xc1c2bf, trim: 0x292728, door: 0xb8bab7, curb: [-1431.59, 7935.45], edge: 3 }],
  ['0121364', { wall: 0x8099aa, trim: ivory, door: 0x8fa5b1, curb: [-1430.4, 7942.83], edge: 0 }],
  ['0147756', { wall: 0xc3aa8b, trim: 0x795440, door: 0x754f3a, curb: [-1429.22, 7950.21] }],
])

export function southDrives(lots: Building[], visit: (at: Point, curb: Point, width: number, cut: boolean) => void) {
  for (const lot of lots) {
    if (lot.id === '0145569' && lot.p[0][0] === -1413.82 && lot.p.length === 4) {
      visit([-1424.39, 7958.02], [-1428.03, 7957.63], 5.46, false)
      continue
    }
    const h = row.get(lot.id)
    if (!h || measuredHeight(lot) === undefined) continue
    const k = h.edge ?? 2
    const [x, z] = lot.p[k], [a, b] = lot.p[k + 1]
    const t = h.eave ? 0.75 : 0.60
    visit([x + t * (a - x), z + t * (b - z)], h.curb, h.eave ? 3.04 : 5.46, false)
  }
}

// Each door follows its own section of the grade. Keep the lower panel
// buried on both sides, even on the steep part below the gabled houses.
function sectional(w: Wall, id: string, h: Omit<Home, 'curb'>, u: number, width: number) {
  const base = w.b.at(...point(w, u, 0))
  const l = u - width / 2
  w.face('flat', iron, l - 0.04, base - 0.36, width + 0.08, 2.78, 0.025)
  w.face('flat', h.trim, l, base - 0.35, width, 2.72, 0.042)
  if (id === '0143967' || id === '0146329') {
    w.face('flat', h.door, l + 0.18, base - 0.18, width - 0.36, 2.34, 0.062)
    if (id === '0143967') {
      w.b.quad('flat', ivory, w.pt(l + 0.17, base - 0.12, 0.074), w.pt(l + 0.52, base - 0.12, 0.074),
        w.pt(l + width - 0.12, base + 2.17, 0.074), w.pt(l + width - 0.48, base + 2.17, 0.074))
    } else w.face('flat', h.trim, u - 0.47, base + 0.77, 0.94, 0.67, 0.074)
    return
  }
  const n = id === '0076211' ? 3 : 2
  for (let i = 0; i < n; i++) {
    const x = l + 0.06 + i * width / n, span = width / n - 0.12
    for (let j = 0; j < 5; j++) {
      const y = base + 0.46 * j
      const glass = j === 3 && id === '0144328' || j === 4 && id === '0121364'
      w.face('flat', glass ? 0x394651 : h.door, x, y + (j ? 0.047 : -0.3), span, j ? 0.365 : 0.712, 0.061)
      if (id === '0147384' && j === 4) {
        for (const d of [-1, 1]) {
          const mid = x + span / 2
          w.b.triangle('flat', iron, w.pt(mid + 0.02 * d, y + 0.06, 0.075),
            w.pt(mid + 0.47 * d, y + (d > 0 ? 0.06 : 0.35), 0.075),
            w.pt(mid + 0.47 * d, y + (d > 0 ? 0.35 : 0.06), 0.075))
        }
      }
    }
  }
  w.ledge(iron, u - width * 0.29, base + 1.15, 0.24, 0.044, 0.052, 0.086)
}

export function mansellFront(w: Wall, parts: Part[], top: number, near: boolean) {
  flats(w, '0145569', { wall: 0xe4ddce, trim: 0xe6dcc8, door: 0xb99d81 }, parts, top, near)
}

function flats(w: Wall, id: string, h: Omit<Home, 'curb'>, parts: Part[], top: number, near: boolean) {
  const floor = top - 5.91
  const first = id === '0144328', last = id === '0145569'
  const edge = (w.len - 1.68) / 2
  for (const j of [0.5, 1.5]) sectional(w, id, h, 1.57 + edge * j, edge - 0.15)
  universityGrille(w, 0.84, floor - 0.07, near)
  const face = projection(w, parts, w.len / 2, w.len - 0.04, floor, top - 0.14, h.wall)
  face.ledge(first ? 0xc3b298 : h.wall, face.len / 2, top - 0.09, face.len + 0.11, 0.18, 0.39, 0.064)
  if (id === '0145280' && near) for (let x = 0.08; x < face.len; x += 0.155)
    face.ledge(0xcbbb9f, x, floor + 2.86, 0.018, 5.68, 0.018, 0.009)
  for (const high of [0, 1]) {
    const y = floor + 0.68 + high * 2.84
    for (const u of [face.len * 0.244, face.len * 0.756]) {
      const frame = id === '0145998' || id === '0146568' ? 0x726f66 : ivory
      windowPane(face, u, y, last ? 2.16 : 2.42, 1.43, 3, 0, frame)
      if (!high && near && id === '0146568') {
        for (let j = 0; j < 5; j++) face.ledge(iron, u, y + 0.12 + 0.12 * j, 2.25, 0.026, 0.036, 0.118)
      }
    }
  }
  if (id === '0147384' || id === '0146329') shrub(w, 1.67, 0.83, 0.82)
}

function cottages(w: Wall, lot: Building, h: Home, parts: Part[], top: number, near: boolean) {
  const sage = lot.id === '0080756', pink = lot.id === '0076211', gold = lot.id === '0105264'
  const eave = h.eave!, floor = eave - 2.91, split = w.len / 2
  const tile = sage ? 0x826951 : pink || gold ? 0x804139 : 0x655f59
  const u = w.len * 0.75
  if (gold || pink) sectional(w, lot.id, h, u, 2.92)
  else garage(w, u, w.b.at(...point(w, u, 0)), 2.89, h.door, sage)
  if (sage) {
    w.face('flat', 0x644731, 1.1, lot.base - 0.29, 1.55, floor - lot.base + 0.28, 0.044)
    windowPane(w, 1.51, floor - 1.33, 0.71, 1.19, 1, 0.058)
  } else universityGrille(w, 1.85, floor - 0.07, near)
  const face = projection(w, parts, split / 2, split - 0.04, floor, eave, h.wall)
  const right = panel(w, split, w.len, 0)
  if (sage || gold) ridge(face, 0.08, face.len - 0.08, eave, top, 4.1, tile, h.wall, false)
  else hip(face, face.len, 3.7, eave, top - eave, tile)
  ridge(right, 0.08, right.len - 0.08, eave, top - 0.26, 4.32, tile, h.wall, true)
  parts.push(volume(face, face.len / 2, -2, face.len, 4, eave, top),
    volume(right, right.len / 2, -2, right.len, 4, eave, top - 0.26))
  windowPane(face, face.len / 2, floor + 0.63, 1.42, 1.68, 2, 0, pink ? h.trim : ivory)
  windowPane(right, right.len / 2, floor + 0.6, 2.34, 1.64, sage || gold ? 3 : 2, 0, pink ? h.trim : ivory)
  if (sage || gold) {
    if (near) for (let i = 1; i < 15; i++)
      face.ledge(gold ? 0xbc8244 : 0x928d73, face.len / 2, floor + 0.19 * i, face.len, 0.013, 0.016, 0.011)
    right.ledge(gold ? h.trim : iron, right.len / 2, floor + 0.45, 2.48, 0.13, 0.48, 0.19)
    if (gold) {
      for (const p of [-0.85, 0, 0.85]) right.ledge(iron, right.len / 2 + p, floor + 0.65, 0.32, 0.31, 0.29, 0.29)
      for (const x of [0.32, 0.91, 2.74, 3.33]) w.ledge(h.trim, x, floor - 1.1, 0.19, 2.18, 0.08, 0.05)
    } else {
      for (let i = -6; i <= 6; i++) right.ledge(iron, right.len / 2 + i * 0.18, floor + 0.71, 0.033, 0.49, 0.04, 0.41)
      right.ledge(iron, right.len / 2, floor + 0.96, 2.39, 0.051, 0.06, 0.41)
      for (const x of [0.79, 2.87]) face.ledge(ivory, x, floor + 1.48, 0.44, 1.66, 0.061, 0.044)
    }
  } else {
    face.ledge(h.trim, face.len / 2, floor, face.len, 0.16, 0.17, 0.04)
    right.ledge(h.trim, right.len / 2, floor, right.len, 0.16, 0.17, 0.04)
    if (!pink) for (const x of [0.15, face.len - 0.15])
      for (let j = 0; j < 5; j++) face.ledge(h.trim, x, floor + 0.27 + 0.56 * j, 0.31, 0.21, 0.05, 0.037)
  }
  if (pink) {
    // The pickets span the lower garden. The walk comes in beside the drive.
    const y = w.b.at(...point(w, 1.43, 2.31)) + 0.76
    w.ledge(0xa7564b, 1.43, y - 0.64, 2.86, 1.28, 0.25, 2.31)
    parts.push(volume(w, 1.43, 2.31, 2.86, 0.25, y - 1.28, y + 0.46))
    w.ledge(h.trim, 1.43, y + 0.34, 2.86, 0.055, 0.07, 2.31)
    for (let j = 0; j <= 24; j++) w.ledge(h.trim, 0.03 + j * 0.116, y + 0.23, 0.054, 0.46, 0.05, 2.31)
    return
  }
  // The other garden walls have an opening in front of the entry.
  for (const x of [0.57, 3.22]) {
    const y = w.b.at(...point(w, x, 1.15))
    shrub(w, x, 1.28, sage ? 1.41 : gold ? 1.16 : 0.71)
    if (gold) continue
    const edge = y + 0.36
    const color = sage ? 0xb7a38c : ivory
    w.ledge(color, x, edge - 0.59, 1.07, 1.18, 0.28, 2.05)
    parts.push(volume(w, x, 2.05, 1.07, 0.28, edge - 1.18, edge))
  }
}

export function southHome(b: Batch, lot: Building, near: boolean) {
  const h = row.get(lot.id)
  if (!h) return
  const height = measuredHeight(lot)
  if (height === undefined) return
  const top = lot.base + height, k = h.edge ?? 2
  const w = new Wall(b, ...lot.p[k], ...lot.p[k + 1])
  const parts: Part[] = []
  shell(b, parts, lot.p, lot.base - 1.12, h.eave ?? top, h.wall)
  if (h.eave) cottages(w, lot, h, parts, top, near)
  else {
    flats(w, lot.id, h, parts, top, near)
    if (lot.id === '0144328') {
      const side = new Wall(b, ...lot.p[1], ...lot.p[2])
      for (const y of [top - 5.23, top - 2.39]) {
        windowPane(side, 1.05, y, 1.33, 1.48, 2)
        windowPane(side, side.len - 1.57, y, 2.01, 1.48, 2)
      }
      windowPane(side, 5.46, top - 1.98, 1.28, 1.05, 1)
      for (let i = 1; i < 11; i++) shrub(side, i, 0.72, 2.4)
    }
  }
  return recordProfile(lot, parts)
}
