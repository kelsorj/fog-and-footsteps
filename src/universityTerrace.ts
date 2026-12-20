import { Wall, type Batch, type Building, type Point } from './geometry'
import { arch, bay, garage, hip, iron, ivory, panel, point, ridge, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, projection, stoop } from './surveyDetails'
import { measuredHeight, recordProfile } from './surveyLevels'

// Upper University above the break in the roadway. The first six houses
// have wide downhill drives. The last four put the garage on the uphill side.
type Front = {
  paint: number
  trim: number
  door: number
  curb: Point
  width: number
  edge?: number
  eave?: number
}
const fronts = new Map<string, Front>([
  ['0029294', { edge: 5, paint: 0xefe4ce, trim: 0x923b3c, door: 0xe3d4bb, curb: [-1461.17, 7750.72], width: 6.65 }],
  ['0042870', { edge: 8, paint: 0x9da7a7, trim: ivory, door: 0xe3e5df, curb: [-1460.04, 7757.8], width: 4.64 }],
  ['0043325', { paint: 0xc9baa1, trim: 0xede5d6, door: 0xc2b099, curb: [-1458.86, 7765.13], width: 4.77 }],
  ['0040518', { paint: 0x697281, trim: ivory, door: 0xe1e2e4, curb: [-1457.59, 7773.05], width: 4.52, eave: 100.42 }],
  ['0034118', { paint: 0xb08a5b, trim: 0xe8d2a8, door: 0x63463f, curb: [-1456.49, 7779.97], width: 4.72, eave: 101.79 }],
  ['0078739', { paint: 0xceaa78, trim: 0x845431, door: 0xeadac1, curb: [-1455.31, 7787.29], width: 4.58 }],
  ['0133056', { paint: 0xd8e5cf, trim: ivory, door: ivory, curb: [-1453.57, 7798.16], width: 2.89, eave: 104.05 }],
  ['0149295', { paint: 0xefd8c1, trim: ivory, door: 0xb8917c, curb: [-1452.4, 7805.47], width: 2.89, eave: 105.14 }],
  ['0150300', { paint: 0xd1a877, trim: 0x844838, door: 0x985747, curb: [-1451.21, 7812.93], width: 2.82, eave: 106.15 }],
  ['0118977', { paint: 0x80949b, trim: ivory, door: 0xdadcd9, curb: [-1450.03, 7820.26], width: 2.85, eave: 107.72 }],
])

function garageCenter(lot: Building, h: Front) {
  return lot.id === '0029294' ? 3.49 : h.width > 4 ? 2.81 : 5.55
}

export function terraceDrives(lots: Building[], visit: (at: Point, curb: Point, width: number, cut: boolean) => void) {
  // The end apron spans z = 7750. Render and cut the same strip in both tiles.
  if (lots.some(l => l.id === '0029294' || l.id === '0042870')) {
    const h = fronts.get('0029294')!
    visit([-1457.655, 7749.916], h.curb, h.width, true)
  }
  for (const lot of lots) {
    const h = fronts.get(lot.id)
    if (!h || lot.id === '0029294' || measuredHeight(lot) === undefined) continue
    const k = h.edge ?? 0
    const [x, z] = lot.p[k], [a, b] = lot.p[k + 1]
    const f = garageCenter(lot, h) / Math.hypot(a - x, b - z)
    visit([x + (a - x) * f, z + (b - z) * f], h.curb, h.width, false)
  }
}

function gridDoor(w: Wall, u: number, y: number, span: number, h: Front, rails: number, glass: boolean) {
  const frame = h.paint === 0x9da7a7 ? 0x8c928c : h.trim
  w.face('flat', frame, u - span / 2, y - 0.43, span, 2.92, 0.023)
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < rails; i++) {
      const x = u - span / 2 + 0.055 + i * span / rails
      const pane = glass || j === 4 && rails === 3
      w.face('flat', pane ? (j < 3 ? 0x57616d : 0x78848c) : h.door, x, y + 0.49 * j + (j ? 0.014 : -0.37),
        span / rails - 0.11, j ? 0.39 : 0.775, 0.05)
    }
  }
}

export function universityGrille(w: Wall, x: number, head: number, near: boolean, curved = false) {
  const y = w.b.at(...point(w, x, 0))
  if (curved) arch(w, x, y - 0.26, 0.79, head - y - 0.17, 0.43, 0.06, 0xe1c391, 0x3c3732)
  else w.face('flat', 0x332c28, x - 0.79, y - 0.26, 1.58, head - y + 0.26, 0.043)
  for (let i = -5; i <= 5; i++) {
    const high = head - (curved ? i * i * 0.014 : 0)
    w.ledge(0x867f78, x + i * 0.143, (y + high) / 2 - 0.08, 0.025, high - y + 0.16, 0.043, 0.093)
  }
  for (const dy of [0.15, 1.01, 1.98]) w.ledge(iron, x, y + dy, 1.55, 0.051, 0.06, 0.112)
  if (near) for (const side of [-1, 1]) for (const j of [0, 1])
    for (const a of [0.03, 0.7]) w.b.rod(0xb4a18a,
      w.pt(x, y + 0.31 + j + a, 0.128), w.pt(x + 0.68 * side, y + 0.66 + j, 0.128), 0.036)
}

function twinBays(w: Wall, h: Front, parts: Part[], floor: number, top: number, near: boolean) {
  for (const x of [1.84, 5.58]) {
    const panels = bay(w, [[x - 1.31, -0.04], [x - 0.76, 0.57], [x + 0.76, 0.57], [x + 1.31, -0.04]],
      floor + 0.33, floor + 2.24, 0x84664a, parts)
    for (const wall of panels) {
      windowPane(wall, wall.len / 2, floor + 0.42, wall.len - 0.04, 1.65, 1, 0, h.trim)
      w.b.triangle('flat', 0x83624f, wall.pt(0, floor + 2.24), wall.pt(wall.len, floor + 2.24), w.pt(x, floor + 2.83, 0))
    }
  }
  w.ledge(h.trim, w.len / 2, floor - 0.03, w.len + 0.1, 0.18, 0.44, 0.18)
  const y = h.eave!
  block(w, parts, w.len / 2, w.len - 0.44, -2.58, 14.44, y, top - 0.24, h.paint)
  const setback = panel(w, 0.22, w.len - 0.22, -2.58)
  const center = setback.len / 2
  arch(setback, center, y + 0.5, 2.13, 1.66, 0.47, 0.04, ivory, 0x384e60)
  for (const x of [-1.21, 0, 1.21]) setback.ledge(ivory, center + x, y + 1.52, 0.07, 1.97, 0.038, 0.13)
  setback.ledge(h.trim, center, top - 0.17, setback.len + 0.1, 0.34, 0.29, 0.093)
  parts.push(volume(setback, center, -0.07, setback.len, 0.32, top - 0.34, top))
  w.ledge(h.trim, w.len / 2, y + 0.38, w.len, 0.81, 0.29)
  if (near) for (let k = 0; k < 12; k++) {
    const x = w.len * k / 12
    w.b.rod(0x936e48, w.pt(x, y + (k % 2 ? 0.57 : 0.18), 0.22),
      w.pt(x + w.len / 12, y + (k % 2 ? 0.18 : 0.57), 0.22), 0.047)
  }
}

function downhill(w: Wall, lot: Building, h: Front, parts: Part[], top: number, near: boolean) {
  const id = lot.id, eave = h.eave ?? top, floor = eave - 2.93
  const end = id === '0029294', bayHouse = id === '0034118', glass = id === '0040518'
  const x = garageCenter(lot, h)
  const y = w.b.at(...point(w, x, 0))
  if (end) {
    for (const u of [1.83, 5.15]) gridDoor(w, u, w.b.at(...point(w, u, 0)), 3.06, h, 3, false)
    universityGrille(w, 7.63, floor - 0.05, near)
  } else {
    if (bayHouse) {
      w.face('flat', h.door, x - 2.37, y - 0.41, 4.74, 2.88, 0.048)
      if (near) for (let k = 0; k < 28; k++) w.ledge(iron, x, y - 0.32 + k * 0.098, 4.72, 0.015, 0.022, 0.064)
    } else if (id === '0043325') garage(w, x, y, h.width, h.door, true)
    else gridDoor(w, x, y, h.width, h, 4, glass)
    universityGrille(w, w.len - 1.09, floor - 0.12, near, bayHouse)
    if (id !== '0043325') {
      shrub(w, 5.41, 0.77, bayHouse ? 1.11 : 0.89)
      if (id === '0042870' || bayHouse) shrub(w, w.len - 0.07, 0.97, 1.07)
    }
  }
  if (bayHouse) return twinBays(w, h, parts, floor, top, near)
  const face = projection(w, parts, w.len / 2, w.len - 0.05, floor, eave - 0.15, h.paint)
  w.ledge(id === '0078739' ? h.trim : ivory, w.len / 2, eave - 0.088, w.len + 0.09, 0.176, 0.92, 0.42)
  if (end) face.face('flat', h.trim, 4.06, floor, 3.89, 2.76, 0.016)
  if (near && id === '0042870') for (let i = 1; i < 15; i++)
    face.ledge(0x798080, face.len / 2, floor + i * 0.185, face.len, 0.021, 0.024, 0.01)
  if (near && (end || id === '0078739')) for (let u = end ? 4.11 : 0.11; u < face.len - (end ? 0.56 : 0.05); u += 0.143)
    face.ledge(end ? 0x813836 : 0xb08961, u, floor + 1.38, 0.018, 2.72, 0.013, end ? 0.024 : 0.012)
  if (glass) {
    // The taller rear volume is set back beyond the flat parapet.
    block(w, parts, w.len / 2, w.len - 0.38, -5.49, 11.8, eave, top, h.paint)
    face.face('flat', 0xe5ded0, 0.53, eave - 2.24, face.len - 1.06, 1.62, 0.019)
  }
  for (const u of [1.98, w.len - 1.99])
    windowPane(face, u, eave - 2.12, end ? 2.16 : 2.63, 1.39, 3, 0, end ? ivory : h.trim)
}

function uphill(w: Wall, lot: Building, h: Front, parts: Part[], top: number, near: boolean, access?: Access) {
  const id = lot.id
  const mint = id === '0133056', blue = id === '0118977', gable = id === '0150300'
  const x = garageCenter(lot, h), eave = h.eave!, floor = eave - 2.94
  const y = w.b.at(...point(w, x, 0))
  garage(w, x, y, h.width, h.door, mint || blue)
  universityGrille(w, 1.87, floor - 0.12, near)
  if (mint) stoop(w, 1.87, 1.38, w.b.at(...point(w, 1.87, 0)) + 0.32, 0.81, near, access, 0xc9c4b8)
  for (const u of [0.6, 3.26]) {
    const soil = w.b.at(...point(w, u, 0.83))
    if (mint || blue) block(w, parts, u, 1.12, 1.4, 1.37, soil - 0.48, soil + 0.33, 0xb6ac99)
    if (!gable) shrub(w, u, 0.98, mint || blue ? 1.02 : 1.66)
  }
  const face = projection(w, parts, 1.91, 3.81, floor, mint ? top : eave, h.paint)
  const right = panel(w, 3.81, w.len, 0)
  windowPane(face, 1.91, floor + 0.67, gable || mint ? 1.33 : 1.58, 1.69, 2, 0, h.trim)
  windowPane(right, right.len / 2, floor + 0.49, 2.14, 1.94, mint ? 3 : 2, 0, h.trim)
  if (mint) {
    block(w, parts, 1.91, 3.8, 0, 6.59, eave, top, h.paint)
    windowPane(face, 1.91, top - 2.52, 2.06, 1.88, 2)
    const side = new Wall(w.b, ...point(w, 3.81, 0), ...point(w, 3.81, -6.59))
    windowPane(side, 1.68, top - 1.69, 1.49, 0.57, 2)
    hip(right, right.len, 4.1, eave, 0.67, 0x6c6963)
    parts.push(volume(right, right.len / 2, -2.05, right.len, 4.1, eave, eave + 0.67))
    right.ledge(ivory, right.len / 2, y + 2.38, 3.21, 0.16, 0.3, 0.15)
    return
  }
  const tile = blue ? 0x5b5752 : 0x966956
  ridge(right, 0.08, right.len - 0.08, eave, top - 0.21, 3.84, tile, h.paint, true)
  ridge(face, 0.08, face.len - 0.08, eave, top, 3.87, tile, h.paint, !gable)
  parts.push(volume(face, face.len / 2, -1.86, face.len, 4, eave, top),
    volume(right, right.len / 2, -1.86, right.len, 4, eave, top - 0.21))
  if (blue) {
    right.ledge(iron, right.len / 2, floor + 0.07, right.len, 0.15, 0.77, 0.33)
    for (const v of [0.19, 0.62, 0.94]) right.ledge(ivory, right.len / 2, floor + v, right.len, 0.039, 0.05, 0.65)
    for (let i = 0; i <= 9; i++) right.ledge(ivory, i * right.len / 9, floor + 0.52, 0.047, 0.83, 0.04, 0.65)
  }
  if (gable) {
    w.ledge(h.trim, 0.54, floor - 1.16, 1.06, 0.13, 0.06, 0.026)
    w.ledge(h.trim, 3.35, floor - 1.16, 1.37, 0.13, 0.06, 0.026)
    right.ledge(h.trim, right.len / 2, floor + 0.39, right.len, 0.14, 0.06, 0.012)
  }
}

export function terraceHome(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = fronts.get(lot.id)
  if (!h) return
  const height = measuredHeight(lot)
  if (height === undefined) return
  const k = h.edge ?? 0
  const w = new Wall(b, ...lot.p[k], ...lot.p[k + 1])
  const parts: Part[] = []
  const top = lot.base + height
  shell(b, parts, lot.p, lot.base - 0.86, h.eave ?? top, h.paint)
  if (h.width > 4) downhill(w, lot, h, parts, top, near)
  else uphill(w, lot, h, parts, top, near, access)
  return recordProfile(lot, parts)
}

// The steep intervening right of way is open on foot around the rail ends.
export function universityBarrier(b: Batch) {
  const w = new Wall(b, -1470.76, 7748.1, -1461.75, 7746.66)
  const middle = w.len / 2
  const y = b.at(...point(w, middle, 0))
  for (let i = 0; i <= 5; i++) {
    const u = 0.13 + (w.len - 0.26) * i / 5
    const ground = b.at(...point(w, u, 0))
    w.ledge(0x928e88, u, (y + ground) / 2 + 0.34, 0.15, y - ground + 0.98, 0.17, -0.06)
    shrub(w, u, -1.3, 1.36 + (i % 2) * 0.48)
  }
  w.ledge(0xa5a39f, middle, y + 0.62, w.len, 0.33, 0.09, 0.05)
  for (const h of [0.53, 0.71]) w.ledge(ivory, middle, y + h, w.len, 0.103, 0.1, 0.123)
  w.ledge(iron, middle, y + 0.85, 0.07, 0.78, 0.07)
  b.quad('flat', 0xd13931, w.pt(middle, y + 0.76, 0.18), w.pt(middle + 0.32, y + 1.08, 0.18),
    w.pt(middle, y + 1.4, 0.18), w.pt(middle - 0.32, y + 1.08, 0.18))
  for (const [u, v, h] of [[0, -5, 5], [5, -5, 4], [9, -6, 9], [3, -10, 7], [8, -13, 9]]) {
    const base = b.at(...point(w, u, v))
    b.rod(0x574d3f, w.pt(u, base - 0.3, v), w.pt(u, base + h * 0.54, v), 0.31)
    for (const side of [-1, 0, 1])
      b.solid('crown', side ? 0x3c5132 : 0x30482c, ...w.pt(u + side * h * 0.18, base + (side ? 0.48 : 0.73) * h, v), h * 0.64, h * 0.7, h * 0.63)
  }
  return volume(w, middle, 0.05, w.len, 0.32, y - 0.45, y + 0.89)
}
