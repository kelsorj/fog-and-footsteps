import { Wall, type Batch, type Building, type Point } from './geometry'
import { bay, iron, ivory, point, shell, shrub, volume, type Part, windowPane } from './houseDetails'
import { projection } from './surveyDetails'
import { measuredHeight, recordProfile } from './surveyLevels'
import { universityGrille } from './universityTerrace'
import { tileCap } from './universityNorth'

// University, segment 12882000. Adjacent pairs of garage doors use one
// existing curb opening. The house obscured by the trees is left out.
type Front = { paint: number; base: number; door: number; curb: Point }
const row = new Map<string, Front>([
  ['0032298', { paint: 0xe0b79b, base: 0xc29c84, door: 0xc39d87, curb: [-1584.35, 7044.98] }],
  ['0026551', { paint: 0xc9d69e, base: 0xc18e6b, door: 0xbacc91, curb: [-1582.99, 7053.40] }],
  ['0040026', { paint: 0xf1d5b4, base: 0xbb8869, door: 0xe8cdb9, curb: [-1581.73, 7061.31] }],
  ['0055544', { paint: 0x919aa5, base: 0x9e7059, door: ivory, curb: [-1580.39, 7069.67] }],
  ['0056020', { paint: 0xd2debc, base: 0xb5c598, door: 0xe0e5cf, curb: [-1579.13, 7077.52] }],
  ['0059514', { paint: 0xecc974, base: 0xe7be62, door: 0xf1dda3, curb: [-1578.02, 7084.44] }],
])
const blue = 0x556b89, green = 0x57603b, clay = 0x99482e
const gateEnd = 1.87
export function balconyDrives(lots: Building[], visit: (at: Point, curb: Point, width: number, cut: boolean) => void) {
  for (const lot of lots) {
    const h = row.get(lot.id)
    if (!h || measuredHeight(lot) === undefined) continue
    const [[x, z], [x2, z2]] = lot.p
    const width = Math.hypot(x2 - x, z2 - z) - gateEnd
    const t = (lot.id === '0032298' ? 5.06 : gateEnd + width / 2) / (width + gateEnd)
    visit([x + t * (x2 - x), z + t * (z2 - z)], h.curb, lot.id === '0032298' ? 5.6 : width - 0.29, false)
  }
}

function garage(w: Wall, id: string, h: Front, floor: number, near: boolean) {
  universityGrille(w, 0.94, floor - 0.23, near)
  if (id === '0032298') {
    const y = w.b.at(...point(w, 5.06, 0))
    w.face('flat', iron, 2.19, y - 0.25, 5.74, 2.65, 0.021)
    w.face('flat', h.door, 2.26, y - 0.24, 5.6, 2.58, 0.042)
    for (const [i, color] of [ivory, 0x825d4b, ivory, h.door].entries())
      w.face('flat', color, 2.9 + i * 0.09, y + 0.38 + i * 0.09, 4.32 - i * 0.18, 1.6 - i * 0.18, 0.054 + i * 0.012)
    return
  }
  const pitch = (w.len - gateEnd) / 2, width = pitch - 0.36
  const yellow = id === '0059514', olive = id === '0026551'
  const count = yellow || id === '0056020' ? 2 : 3
  for (let i = 0; i < 2; i++) {
    const u = gateEnd + (i + 0.5) * pitch, x = u - width / 2
    const y = w.b.at(...point(w, u, 0))
    w.face('flat', iron, x - 0.06, y - 0.3, width + 0.12, 2.7, 0.025)
    w.face('flat', yellow ? blue : olive ? green : 0xa8a097, x, y - 0.29, width, 2.63, 0.039)
    const gap = yellow ? 0.047 : 0.014
    for (let k = 0; k < 5; k++) {
      const low = k ? y + 0.46 * k : y - 0.27
      w.face('flat', h.door, x + gap, low + gap, width - 2 * gap, y + 0.46 * (k + 1) - gap - low, 0.058)
      if (olive && k > 0 && k < 4) {
        w.face('flat', green, i ? x + width - 0.74 : x + 0.08, low + 0.05, 0.66, 0.36, 0.076)
        w.face('flat', green, i ? x + 0.14 : x + 0.92, low + 0.17, width - 1.06, 0.06, 0.077)
      }
    }
    if (!olive) for (let j = 0; j < count; j++) {
      const left = x + j * width / count
      if (yellow) w.face('flat', blue, left, y - 0.24, 0.065, 2.56, 0.068)
      w.face('flat', 0x403d3b, left + 0.064, y + 1.51, width / count - 0.128, 0.29, 0.079)
    }
  }
  if (id === '0040026') for (const x of [gateEnd, gateEnd + pitch, w.len - 0.14]) {
    const y = w.b.at(...point(w, x, 0.45))
    w.ledge(0x955d42, x, y + 0.13, 0.45, 0.37, 0.45, 0.46)
    w.b.solid('crown', 0x4a6125, ...w.pt(x, y + 0.67, 0.46), 0.68, x === gateEnd + pitch ? 1.21 : 0.77, 0.66)
  }
}

function balcony(w: Wall, parts: Part[], floor: number, top: number, paint: number, cream: boolean, near: boolean) {
  const mid = w.len / 2, rail = cream ? ivory : 0x434552
  projection(w, parts, mid, w.len - 0.04, floor, floor + 0.23, paint)
  projection(w, parts, mid, w.len - 0.04, top - 0.25, top, paint)
  for (const x of [0.1, w.len - 0.1]) projection(w, parts, x, 0.17, floor + 0.23, top - 0.25, paint)
  for (const s of [-1, 1]) {
    const u = mid + s * w.len * 0.215
    windowPane(w, u, floor + 0.54, w.len * 0.284, 1.9, 2, 0, ivory)
    if (!cream) windowPane(w, u + s * 1.49, floor + 0.54, 0.71, 1.9, 1)
  }
  windowPane(w, mid, floor + 0.24, 0.94, 2.2, 1)
  if (near && !cream) for (let i = 2; i < 18; i++)
    w.ledge(0x757c87, mid, floor + 0.17 * i, w.len - 0.33, 0.014, 0.017, 0.011)
  for (const y of [0.32, 0.99]) w.ledge(rail, mid, floor + y, w.len - 0.34, 0.043, 0.056, 0.51)
  const pitch = (w.len - 0.34) / 10
  for (let i = 0; i <= 10; i++) {
    const x = 0.17 + i * pitch
    w.ledge(rail, x, floor + 0.66, 0.04, 0.68, 0.04, 0.51)
    if (near && i < 10) for (const d of [-1, 1])
      w.b.rod(rail, w.pt(x + pitch / 2, floor + 0.34, 0.51), w.pt(x + pitch * (0.5 + d * 0.48), floor + 0.94, 0.51), 0.024)
  }
}

function upper(w: Wall, id: string, h: Front, parts: Part[], floor: number, top: number, near: boolean) {
  const mid = w.len / 2
  if (id === '0040026' || id === '0055544') {
    balcony(w, parts, floor, top, h.paint, id === '0040026', near)
    return
  }
  if (id === '0056020') {
    const faces = bay(w, [[0,-0.02],[0,0.48],[mid,0.79],[w.len,0.48],[w.len,-0.02]], floor, top, h.paint, parts)
    for (const f of faces.slice(1, 3)) {
      windowPane(f, f.len / 2, floor + 0.97, 2.45, 1.58, 3)
      f.ledge(ivory, f.len / 2, top - 0.13, f.len, 0.22, 0.22, 0.083)
    }
    return
  }
  const yellow = id === '0059514', olive = id === '0026551'
  const f = projection(w, parts, mid, w.len - 0.04, floor, top - (yellow ? 0.7 : 0.02), h.paint)
  const center = f.len / 2
  if (yellow) {
    tileCap(f, center, f.len, top, 0x6f5848, near)
    if (near) for (let x = 0.13; x < f.len; x += 0.19)
      f.ledge(0xb48c41, x, floor + 1.43, 0.017, 2.86, 0.023, 0.01)
    for (const x of [center - 1.73, center + 1.73]) {
      f.face('flat', blue, x - 1.33, floor + 1, 2.66, 1.71, 0.028)
      windowPane(f, x, floor + 1.08, 2.49, 1.55, 3, 0.027)
    }
    return
  }
  f.ledge(h.paint, center, top - 0.13, f.len, 0.22, 0.23, 0.085)
  if (olive) {
    f.face('flat', green, center - 2.36, floor + 0.19, 4.72, top - floor - 0.48, 0.026)
    if (near) for (let i = -10; i <= 10; i++) f.ledge(0x41492b, center + i * 0.22, floor + 1.51, 0.026, 2.63, 0.038, 0.039)
    let x = center - 3.3
    for (const span of [0.87, 0.87, 1.56, 1.56, 0.87, 0.87]) {
      f.face('flat', 0x483c32, x, floor + 1.02, span, 1.66, 0.092)
      f.face('flat', 0xded6c3, x + 0.05, floor + 1.1, span - 0.1, 1.5, 0.103)
      if (near) for (let j = 1; j < 10; j++)
        f.face('flat', 0xc8bfad, x + 0.05, floor + 1.1 + j * 0.15, span - 0.1, 0.019, 0.12)
      x += span
    }
    f.ledge(0x473d34, center, floor + 1.02, 6.67, 0.078, 0.17, 0.107)
  } else {
    for (const d of [-1, 1]) {
      f.face('flat', 0x835949, center + d * 3.91 - 0.34, floor + 1.02, 0.68, 1.67, 0.028)
      windowPane(f, center + d * 2.68, floor + 1.02, 1.66, 1.67, 2)
      windowPane(f, center + d * 0.89, floor + 1.02, 1.78, 1.67, 1)
    }
    for (const y of [0.4, 0.92, 2.77]) f.ledge(0xc79476, center, floor + y, f.len, 0.041, 0.038, 0.021)
  }
}

function corner(b: Batch, lot: Building, top: number, parts: Part[], near: boolean) {
  const { p, base } = lot, floor = base + 4.01
  const salmon = 0xd59c81, sand = 0xe1b495
  shell(b, parts, p, base - 0.64, floor, salmon)
  shell(b, parts, p, floor, top, sand)
  // The fenced garden ends short of the driveway at the intersection.
  const garden = new Wall(b, ...p[9], ...p[10])
  const y = b.at(...point(garden, 3.6, 3.64))
  garden.ledge(iron, 3.6, y + 0.75, 9, 1.56, 0.09, 3.64)
  for (const x of [-0.8, 2.1, 5, 8]) garden.ledge(salmon, x, y + 0.73, 0.26, 1.81, 0.27, 3.64)
  parts.push(volume(garden, 3.6, 3.64, 9, 0.12, y - 0.03, y + 1.53))
  for (let x = -0.45; x < 7.9; x += 1.17) shrub(garden, x, 2.89, 1.84)
  for (const k of [0, 9, 12]) {
    const w = new Wall(b, ...p[k], ...p[(k + 1) % p.length])
    const mid = w.len / 2
    for (const y of [floor, top - 0.17]) {
      w.ledge(clay, mid, y, w.len, 0.15, 0.24, 0.1)
      w.ledge(salmon, mid, y - 0.18, w.len, 0.18, 0.17, 0.06)
    }
    for (const x of k === 0 ? [1.89, 11.19] : [mid]) {
      windowPane(w, x, floor + 0.99, 2.62, 1.96, 3, 0, 0x744737)
      if (k === 0) windowPane(w, x, base + 1.15, 2.11, 1.72, 2, 0, 0x744737)
      for (const y of [floor - 0.25, top - 0.37]) {
        w.ledge(clay, x, y - 0.16, 3.53, 0.17, 0.62, 0.24)
        if (near) for (let j = -10; j <= 10; j++) {
          const u = x + j * 0.165
          b.rod(0xb75c33, w.pt(u, y, 0), w.pt(u, y - 0.25, 0.61), 0.132)
          if (!(j % 2)) w.ledge(sand, u, y - 0.35, 0.105, 0.27, 0.4, 0.18)
        }
      }
    }
  }
}

export function balconyHome(b: Batch, lot: Building, near: boolean) {
  const { id, p, base } = lot
  const h = row.get(id)
  if (!h && id !== '0038713') return
  const height = measuredHeight(lot)
  if (height === undefined) return
  const top = base + height, floor = base + 2.73, parts: Part[] = []
  if (h) {
    const w = new Wall(b, ...p[0], ...p[1])
    shell(b, parts, p, base - 0.64, floor, h.base)
    shell(b, parts, p, floor, id === '0059514' ? top - 0.71 : top, h.paint)
    if (id === '0059514') parts.push(volume(w, w.len / 2, 0.2, w.len - 0.49, 0.1, top - 0.71, top))
    garage(w, id, h, floor, near)
    upper(w, id, h, parts, floor, top, near)
  } else corner(b, lot, top, parts, near)
  return recordProfile(lot, parts)
}
