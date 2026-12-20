import { Wall, type Batch, type Building, type Point } from './geometry'
import { bay, hip, iron, ivory, panel, point, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { projection } from './surveyDetails'
import { measuredHeight, recordProfile } from './surveyLevels'
import { universityGrille } from './universityTerrace'
import { tileCap } from './universityNorth'

// University 12881000 and its corner on Silliman. The first two points of a recessed front can be just
// half a bay. Use the endpoints of the whole frontage to place its openings.
type Front = {
  edge?: [number, number]
  paint: number
  base: number
  trim: number
  door: number
  gate: 'left' | 'right' | 'garden'
  curb: Point
  grid?: number
  lights?: number
  pair?: boolean
}
const brick = 0x844136, wine = 0x853430, dark = 0x493534, cream = 0xf0e4ca
const tile = 0xa35431, brown = 0x765340, pink = 0xe3ae94
const fronts = new Map<string, Front>([
  ['0063009', { edge: [6,9], paint: 0xe2c29b, base: brick, trim: wine, door: cream, grid: wine, lights: 4, gate: 'left', curb: [-1602.23,6876.62] }],
  ['0061823', { edge: [0,3], paint: 0xb29780, base: brick, trim: brown, door: wine, grid: ivory, gate: 'left', curb: [-1601.08,6883.76] }],
  ['0090757', { edge: [0,3], paint: 0xe3ae8c, base: 0xd69673, trim: 0xc46037, door: cream, lights: 4, gate: 'left', curb: [-1599.91,6891.09] }],
  ['0082694', { edge: [0,3], paint: 0x956859, base: 0x895a4e, trim: 0x693c32, door: 0x895e4e, grid: dark, gate: 'left', curb: [-1598.72,6898.47] }],
  ['0074736', { paint: 0xa33933, base: wine, trim: ivory, door: 0x9c302b, lights: 4, gate: 'right', curb: [-1597.77,6904.43] }],
  ['0078325', { paint: 0xf0d495, base: 0xe4c184, trim: brown, door: ivory, lights: 4, gate: 'right', curb: [-1596.59,6911.76] }],
  ['0077672', { paint: 0xa45146, base: 0xccb195, trim: dark, door: cream, grid: brick, lights: 2, gate: 'right', curb: [-1595.25,6920.12] }],
  ['0075597', { paint: 0x795747, base: brown, trim: ivory, door: brown, grid: ivory, lights: 2, gate: 'right', curb: [-1594.07,6927.51] }],
  ['0074271', { paint: 0xdabc82, base: 0xd0a258, trim: ivory, door: 0xe2c889, grid: ivory, gate: 'right', curb: [-1592.88,6934.91] }],
  ['0077537', { paint: ivory, base: 0xd4c9b5, trim: 0x907865, door: ivory, lights: 4, gate: 'right', curb: [-1591.69,6942.33] }],
  ['0085667', { paint: 0xebe4d8, base: 0xe1d5c2, trim: 0x729cba, door: ivory, lights: 8, gate: 'right', curb: [-1590.51,6949.71] }],
  ['0071935', { paint: 0xe4b49b, base: 0xd3a084, trim: ivory, door: 0xe9cbb4, lights: 8, gate: 'right', curb: [-1589.32,6957.10] }],
  ['0120572', { paint: 0x98928e, base: brick, trim: ivory, door: ivory, lights: 4, gate: 'left', curb: [-1587.98,6965.48] }],
  ['0093172', { paint: 0xd89168, base: brick, trim: cream, door: ivory, lights: 4, gate: 'left', curb: [-1586.64,6973.84] }],
  ['0118519', { edge: [2,3], paint: 0x464e49, base: 0x702f2b, trim: 0xc8a892, door: 0x414b40, lights: 4, gate: 'left', curb: [-1585.38,6981.69] }],
  ['0050514', { paint: 0xf2dfd6, base: 0xe7cec2, trim: ivory, door: 0xeaccc3, grid: ivory, gate: 'left', curb: [-1584.28,6988.56] }],
  ['0096437', { edge: [2,8], paint: 0xecc3b3, base: ivory, trim: 0xc47269, door: ivory, gate: 'left', curb: [-1608.07,6897.05] }],
  ['0035789', { edge: [0,2], paint: 0xf0d8b8, base: 0xb97c60, trim: 0xab5a3c, door: cream, grid: 0xad7154, lights: 4, gate: 'left', curb: [-1606.49,6906.91] }],
  ['0032616', { paint: 0xf4c581, base: 0xa65138, trim: ivory, door: ivory, grid: 0xd2b18c, lights: 3, gate: 'right', curb: [-1604.75,6917.70] }],
  ['0045056', { paint: cream, base: 0xb18770, trim: ivory, door: 0xeee2a8, lights: 2, pair: true, gate: 'right', curb: [-1603.42,6926.01] }],
  ['0038865', { paint: pink, base: 0xb57663, trim: ivory, door: 0xecd6cb, pair: true, gate: 'right', curb: [-1602.07,6934.44] }],
  ['0037174', { edge: [6,11], paint: ivory, base: 0xcac4b7, trim: ivory, door: 0xd5d3c9, grid: ivory, lights: 4, gate: 'right', curb: [-1600.56,6943.88] }],
  ['0020383', { paint: 0xdacba9, base: ivory, trim: ivory, door: ivory, lights: 4, gate: 'garden', curb: [-1597.96,6960.04] }],
  ['0057349', { paint: 0xebe0cb, base: 0xd9c6ab, trim: 0x775e53, door: ivory, gate: 'right', curb: [-1596.54,6968.92] }],
  ['0073588', { edge: [4,5], paint: 0xa4a79d, base: ivory, trim: ivory, door: ivory, grid: 0x797978, gate: 'right', curb: [-1595.52,6975.27] }],
])

function layout(h: Front, span: number, id: string) {
  const left = h.gate === 'left'
  const width = id === '0057349' ? 3.07 : h.pair ? span - 2.6 : Math.min(5.12, span - 2.73)
  const center = h.gate === 'garden' ? span / 2 : span * (left ? 0.64 : 0.36)
  const gate = left ? 1.13 : span - 1.13
  return { width, center, gate }
}

export function hillDrives(lots: Building[], visit: (at: Point, curb: Point, width: number, cut: boolean) => void) {
  for (const lot of lots) {
    const h = fronts.get(lot.id)
    if (!h || measuredHeight(lot) === undefined) continue
    const [a, c] = h.edge ?? [0, 1]
    const [x, z] = lot.p[a], [u, v] = lot.p[c]
    const span = Math.hypot(u - x, v - z)
    const { center, width } = layout(h, span, lot.id)
    visit([x + (u - x) * center / span, z + (v - z) * center / span], h.curb, width, false)
  }
}

// Each threshold starts at the actual hillside, several metres above
// the lowest surveyed point of some rear walls.
function garage(w: Wall, h: Front, u: number, width: number, id: string, near: boolean) {
  const y = w.b.at(...point(w, u, 0)), l = u - width / 2
  const trim = h.grid ?? (id === '0074736' ? ivory : iron)
  w.face('flat', trim, l - 0.055, y - 0.47, width + 0.11, 2.76, 0.03)
  w.face('flat', h.door, l, y - 0.45, width, 2.69, 0.043)
  const cols = id === '0032616' ? 3 : h.pair ? 2 : 4
  const course = 2.24 / 5
  if (h.grid) {
    for (let k = 1; k < cols; k++)
      w.ledge(trim, l + k * width / cols, y + 0.92, 0.076, 2.58, 0.04, 0.067)
  }
  if (h.grid || near) for (let k = 1; k < 5; k++)
    w.ledge(h.grid ?? 0x9f9185, u, y + course * k, width, h.grid ? 0.07 : 0.016, 0.034, 0.064)
  if (id === '0057349') {
    w.b.quad('flat', 0x504a63, w.pt(u - 0.92, y + 1.12, 0.109), w.pt(u, y + 0.39, 0.109),
      w.pt(u + 0.92, y + 1.12, 0.109), w.pt(u, y + 1.85, 0.109))
  }
  if (!h.lights) return
  const step = width / (h.lights === 2 && !h.pair ? 4 : h.lights)
  const low = y + (h.lights === 2 && !h.pair ? 1.43 : 1.88)
  for (let i = 0; i < h.lights; i++) {
    const x = u + step * (i - (h.lights - 1) / 2)
    w.face('flat', 0x413733, x - step / 2 + 0.062, low, step - 0.124, 0.27, 0.096)
    if (near && ['0063009','0074736','0077537','0093172','0090757'].includes(id)) {
      for (const side of [-1, 1]) w.b.rod(h.door,
        w.pt(x - (step / 2 - 0.068), low + 0.13 + side * 0.122, 0.11),
        w.pt(x + (step / 2 - 0.068), low + 0.13 - side * 0.122, 0.11), 0.037)
    }
  }
}

function boxed(w: Wall, h: Front, id: string, parts: Part[], floor: number, top: number, near: boolean) {
  const x = w.len * 0.653, span = w.len * 0.53
  const f = projection(w, parts, x, span, floor + 0.12, top, h.paint)
  const frame = id === '0090757' ? h.trim : cream
  windowPane(w, w.len * 0.19, floor + 1, 1.48, 1.39, 2, 0, frame)
  windowPane(f, span / 2, floor + 1, span - 0.51, 1.57, id === '0090757' ? 5 : 3, 0, frame)
  if (near && id === '0090757') for (let k = 1; k < 7; k++)
    f.face('flat', ivory, 0.28, floor + 1 + k * 0.22, span - 0.56, 0.026, 0.075)
  f.ledge(h.trim, span / 2, top - 0.17, span + 0.18, 0.32, 0.28, 0.12)
  for (const u of [0.04, span - 0.04]) f.ledge(h.trim, u, (top + floor) / 2, 0.075, top - floor, 0.06, 0.029)
  w.ledge(h.trim, w.len / 2, top - 0.32, w.len, 0.28, 0.18, 0.075)
}

function siding(w: Wall, h: Front, id: string, parts: Part[], floor: number, top: number, near: boolean) {
  const mid = w.len / 2
  const f = projection(w, parts, mid, w.len - 0.03, floor, top - 0.02, h.paint)
  const low = floor + 0.96
  const guard = id === '0120572' || id === '0093172' || id === '0118519'
  const stripe = id === '0074736' || id === '0074271' || id === '0071935' || id === '0093172'
  if (near && !['0074736','0078325','0075597'].includes(id)) {
    for (let y = floor + 0.14; y < top - 0.14; y += 0.17)
      f.ledge(0x9a8571, mid, y, f.len, 0.014, 0.018, 0.01)
  }
  f.ledge(id === '0077672' ? 0x775048 : h.trim, mid, top - 0.17, f.len, 0.24, 0.22, 0.093)
  for (const dir of [-1, 1]) {
    const x = mid + dir * f.len * 0.249
    const width = f.len * 0.323
    const bottom = guard ? floor + 0.44 : low
    const trim = id === '0077672' ? 0x764135 : h.trim
    windowPane(f, x, bottom, width, guard ? 2.14 : 1.54, 3, 0, trim)
    if (guard || id === '0074271') {
      const rail = id === '0074271' ? iron : h.trim
      f.ledge(rail, x, bottom + 0.54, width, 0.074, 0.08, 0.178)
      for (let i = 0; i <= 10; i++) f.ledge(rail, x + width * (i / 10 - 0.5), bottom + 0.27, 0.034, 0.56, 0.042, 0.17)
    }
    if (stripe) for (const side of [-1, 1])
      f.ledge(h.trim, x + side * width / 2, (top + floor) / 2, 0.069, top - floor, 0.06, 0.05)
    if (id === '0057349') for (const side of [-1, 1])
      f.ledge(0xbda484, x + side * 0.55, floor - 0.07, 0.12, 0.17, 0.47, -0.23)
  }
  if (id === '0075597' || id === '0078325') for (const y of [low,low + 1.54])
    f.ledge(h.trim, mid, y, f.len * 0.82, 0.056, 0.065, 0.043)
}

function tiled(w: Wall, h: Front, parts: Part[], floor: number, top: number, near: boolean) {
  const mid = w.len / 2, eave = top - 0.68
  if (h.pair) {
    const end = w.len * 0.393
    const left = projection(w, parts, end / 2, end, floor, eave, h.paint)
    for (const u of [0.15, 0.38, 0.62, 0.85]) windowPane(left, u * end, floor + 1.22, 0.69, 1.19, 1)
    projection(w, parts, mid, w.len, floor, floor + 0.31, h.paint)
    projection(w, parts, mid, w.len, eave - 0.18, eave, h.paint)
    projection(w, parts, w.len - 0.09, 0.17, floor + 0.31, eave - 0.18, h.paint)
    windowPane(w, end + 1.24, floor + 0.79, 1.5, 1.48, 2)
    windowPane(w, end + 3.54, floor + 0.34, 1.43, 2.03, 2)
    const width = w.len - end
    const center = end + width / 2
    w.ledge(ivory, center, floor + 1.39, width, 0.075, 0.099, 0.52)
    for (let i = 1; i < 20; i++)
      w.ledge(ivory, end + width * i / 20, floor + 0.83, 0.075, 1.12, 0.076, 0.52)
  } else {
    const f = projection(w, parts, mid, w.len, floor, eave, h.paint)
    for (const x of [mid - 2.04, mid + 2.04]) windowPane(f, x, floor + 0.94, 2.86, 1.55, 3)
  }
  const lip = panel(w, 0, w.len, 0.54)
  tileCap(lip, mid, w.len, top, tile, near)
  if (near) for (let x = 0.24; x < w.len - 0.24; x += 0.156)
    w.b.rod(0xbd6c42, lip.pt(x, top, -0.33), lip.pt(x, top - 0.71, 0.21), 0.081)
  parts.push(volume(w, mid, 0.19, w.len - 0.48, 0.12, eave, top))
}

function west(w: Wall, h: Front, id: string, parts: Part[], floor: number, top: number, near: boolean) {
  const mid = w.len / 2
  if (id === '0037174') {
    for (const u of [mid * 0.48, mid * 1.52]) {
      const faces = bay(w, [[u-1.79,-0.06],[u-1.79,0.27],[u-1.05,0.92],[u+1.05,0.92],[u+1.79,0.27],[u+1.79,-0.06]],
        floor, top - 1.1, ivory, parts)
      for (const f of faces.slice(1,4)) {
        windowPane(f, f.len / 2, floor + 0.36, f.len - 0.11, top - floor - 1.78, f === faces[2] ? 2 : 1)
        f.ledge(ivory, f.len / 2, floor + 0.98, f.len, 0.095, 0.09, 0.084)
      }
      hip(panel(w, u - 1.83, u + 1.83, 0.83), 3.66, 1.44, top - 1.1, 1.1, 0xc9c3b4)
    }
    return
  }
  if (id === '0020383') {
    // The long upper floor returns behind the landscaped side yard.
    const f = projection(w, parts, mid, w.len, floor, floor + 0.31, h.paint)
    windowPane(w, mid, floor + 0.57, 5.7, 1.81, 4, 0, ivory)
    for (const x of [0.3, 3.16, 5.98]) f.ledge(ivory, x, (floor + top) / 2, 0.14, top - floor, 0.15, -0.08)
    f.ledge(cream, mid, top - 0.14, w.len, 0.19, 0.94, -0.18)
    for (let x = 0.46; x < w.len; x += 0.68)
      w.b.solid('crown', 0x51632e, ...f.pt(x, floor + 0.52, 0.09), 1.27, 0.91, 0.91)
    for (let x = w.len + 0.55; x < w.len + 5.4; x += 0.96) shrub(w, x, 0.31, 1.13)
    const yard = panel(w, w.len, w.len + 6.13, -2.51)
    const ground = w.b.at(...point(yard, 2.9, 0))
    yard.ledge(ivory, 3.06, ground + 0.17, 6.12, 1.22, 0.21)
    parts.push(volume(yard, 3.06, 0, 6.12, 0.21, ground - 0.44, ground + 0.78))
    return
  }
  if (id === '0096437') {
    const fence = panel(w, w.len, w.len + 5.13, 0.15)
    const y = w.b.at(...point(fence, 2.56, 0))
    fence.ledge(0xb67446, 2.56, y + 0.83, 5.13, 1.92, 0.12)
    if (near) for (let x = 0.13; x < 5.13; x += 0.16)
      fence.ledge(0x955730, x, y + 0.84, 0.018, 1.9, 0.022, 0.061)
    parts.push(volume(fence, 2.56, 0, 5.13, 0.12, y - 0.13, y + 1.79))
  }
  for (const dir of [-1, 1]) {
    const center = mid + dir * mid * 0.495
    const stepped = id === '0073588'
    const span = mid * (stepped ? 0.99 : id === '0035789' ? (dir === -1 ? 0.96 : 0.68) : 0.84)
    const f = projection(w, parts, center, span, floor, top - (stepped && dir < 0 ? 0.23 : 0.01),
      stepped && dir < 0 ? ivory : h.paint)
    windowPane(f, span / 2, floor + 0.88, span - 0.69, 1.66, 3, 0, h.trim)
    if (id === '0096437') f.ledge(h.trim, dir < 0 ? span - 0.12 : 0.12, (floor + top) / 2, 0.24, top - floor, 0.05, 0.03)
    if (id === '0096437' && near) for (let i = -7; i <= 7; i++)
      f.ledge(iron, span / 2 + i * 0.13, floor + 1.71, 0.024, 1.58, 0.025, 0.094)
    if (id === '0035789' && dir < 0) for (const side of [-1, 1])
      w.b.rod(tile, f.pt(span / 2, top + 0.01, 0.09), f.pt(span / 2 + side * span / 2, top - 0.34, 0.09), 0.122)
    if (stepped && near && dir === 1) for (let y = floor + 0.21; y < top; y += 0.19)
      f.ledge(0x72766b, span / 2, y, span, 0.016, 0.02, 0.012)
  }
}

// Keep the rear notches. Footprint steps under a projecting upstairs room
// belong to that room alone and are removed from the ground-floor collision.
export function hillHome(b: Batch, lot: Building, near: boolean) {
  const { id, p, base } = lot
  const h = fronts.get(id)
  if (!h) return
  const height = measuredHeight(lot)
  if (height === undefined) return
  const [a, c] = h.edge ?? [0, 1]
  const w = new Wall(b, ...p[a], ...p[c])
  const plan = [...p.slice(0, a + 1), ...p.slice(c)]
  const parts: Part[] = []
  const { width, center, gate } = layout(h, w.len, id)
  const ground = b.at(...point(w, center, 0)), entry = b.at(...point(w, gate, 0))
  const floor = Math.max(ground, entry) + 2.62, top = base + height
  const pitched = h.pair || id === '0032616'
  shell(b, parts, plan, base - 0.72, floor, h.base)
  shell(b, parts, plan, floor, pitched ? top - 0.68 : top, h.paint)
  if (h.pair) for (const dir of [-1, 1])
    garage(w, h, center + dir * width * 0.25, width / 2 - 0.34, id, near)
  else garage(w, h, center, width, id, near)
  if (h.gate !== 'garden') {
    const arch = id === '0035789' || id === '0032616'
    universityGrille(w, gate, entry + 2.36, near, arch)
    if (['0090757','0085667','0035789','0032616','0045056','0038865'].includes(id)) {
      const x = gate + (h.gate === 'left' ? 1 : -1)
      w.ledge(brick, x, entry + 0.11, 0.41, 0.35, 0.38, 0.27)
      b.solid('crown', 0x526333, ...w.pt(x, entry + 0.51, 0.27), 0.52, 0.59, 0.53)
    }
  }
  if (pitched) tiled(w, h, parts, floor, top, near)
  else if (['0037174','0020383','0035789','0096437','0073588'].includes(id)) west(w, h, id, parts, floor, top, near)
  else if (['0063009','0090757','0082694','0061823'].includes(id)) {
    // Only the lower storey and the projection outline can be checked at
    // the scaffolded lot. The upper windows there are provisional.
    boxed(w, h, id, parts, floor, top, near)
    if (id === '0063009') {
      const side = new Wall(b, ...p[1], ...p[6])
      for (const x of [4.7, 11.21]) windowPane(side, x, floor + 0.97, 1.63, 1.38, 2, 0, cream)
    }
  } else {
    siding(w, h, id, parts, floor, top, near)
    if (id === '0050514') {
      const side = new Wall(b, ...p[1], ...p[2])
      const upper = projection(side, parts, side.len / 2, side.len, floor, top - 0.02, h.paint)
      for (const x of [1.9, 6.3, 8.84, 12.1, 15.43]) {
        windowPane(upper, x, floor + 0.94, x === 8.84 ? 1.12 : 1.85, x === 8.84 ? 0.78 : 1.51, 2)
        if (x === 6.3 || x === 12.1) windowPane(side, x, floor - 1.67, 1.72, 1.2, 2)
      }
      upper.ledge(ivory, side.len / 2, top - 0.15, side.len, 0.21, 0.19, 0.084)
    }
  }
  return recordProfile(lot, parts)
}
