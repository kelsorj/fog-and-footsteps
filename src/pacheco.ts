import { type Batch, type Building, Wall } from './geometry'
import {
  type Part, arch, bay, garage, hip, iron, ivory, panel, point, railing, ridge, shell, shrub, stair, volume, windowPane,
} from './houseDetails'
import { canopy, kiosk, mintCorner, stationNeighbor } from './pachecoStation'
import { garageRow } from './pachecoRow'
import { measuredHeight, recordProfile } from './surveyLevels'

// Pacheco near Marcela. The two adjoining bays are carried above the
// garage doors. Their angled returns have separate panes and trim.
function timberBay(w: Wall, parts: Part[], center: number, floor: number, trim: number) {
  const glazing = bay(w, [
    [center - 1.58, -0.08], [center - 1.15, 0.93], [center + 1.15, 0.93], [center + 1.58, -0.08],
  ], floor, floor + 3.19, trim, parts)
  for (const [i, face] of glazing.entries()) {
    const half = face.len / 2
    windowPane(face, half, floor + 0.74, face.len - 0.16, 2.21, i === 1 ? 3 : 1)
    face.face('flat', ivory, 0.1, floor + 0.14, face.len - 0.2, 0.44, 0.03)
    for (const y of [0, 0.65, 3.14]) face.ledge(trim, half, floor + y, face.len + 0.08, 0.11, 0.15, 0.06)
  }
}

function chimney(w: Wall, parts: Part[], u: number, bottom: number, top: number, paint: number) {
  w.ledge(paint, u, (bottom + top) / 2, 0.75, top - bottom, 0.83, -2.29)
  w.ledge(iron, u, top, 0.89, 0.12, 0.98, -2.29)
  for (const k of [-0.17, 0.17]) w.ledge(iron, u + k, top + 0.16, 0.19, 0.31, 0.25, -2.29)
  parts.push(volume(w, u, -2.29, 0.75, 0.83, bottom, top))
}

// Multiple lidar returns put the canopy over 30 m above the base.
// The continuous roof surface below the branches peaks at about 11.7 m.
function hipHouse(b: Batch, { p, base: y }: Building, h: number, near: boolean) {
  const parts: Part[] = []
  const sage = 0xbcc0a6, brick = 0x885944, tile = 0x61615b
  const w = new Wall(b, ...p[7], ...p[9])
  const body = [...p.slice(0, 8), ...p.slice(9)]
  shell(b, parts, body, y - 0.95, y + 2.18, brick)
  shell(b, parts, body, y + 2.18, y + 8.38, sage)
  hip(w, w.len, 9.71, y + 8.38, h - 8.38, tile)
  const rear = panel(w, 1.13, 8.32, -6.44)
  hip(rear, rear.len, 7.77, y + 8.38, 2.18, tile)
  parts.push(volume(w, 3.42, -4.85, 6.41, 9.7, y + 8.38, y + h))
  chimney(w, parts, 0.24, y + 7.72, y + 11.55, sage)
  garage(w, 3.4, y - 0.16, 2.9, 0xabae9e, false)
  timberBay(w, parts, 3.4, y + 2.27, 0x8b7862)
  const cap = panel(w, 1.82, 4.98, 0.99)
  hip(cap, cap.len, 1.56, y + 5.46, 0.72, tile)
  windowPane(w, 3.4, y + 6.29, 1.71, 1.85, 2)
  const side = new Wall(b, ...p[6], ...p[7])
  for (const u of [2.2, 6.39]) windowPane(side, u, y + 3.44, 1, 1.71, 2)
  arch(w, 6.09, y + 1.85, 0.61, 1.76, 0.62, 0.049, sage, iron)
  stair(w, 6.09, y - 0.94, 1.53, 2.79, brick, parts, near)
  for (let i = 0; i < 6; i++) shrub(w, 0.16, i * 0.78 + 0.7, 0.94)
  b.solid('crown', 0x364c32, ...w.pt(5.1, y + 2.9, 1.33), 1.25, 6.2, 1.4)
  // Step the retaining wall with the grade on the uphill side of the stairs.
  const wall = new Wall(b, -5381.94, 4181.1, -5381.32, 4170.9)
  for (let i = 0; i < 5; i++) {
    const span = wall.len / 5, u = span * (i + 0.5)
    const at = b.at(...point(wall, u, 0))
    wall.ledge(0x95684d, u, at + 0.14, span, 0.94, 0.36, 0)
    wall.ledge(0xc09f77, u, at + 0.63, span, 0.1, 0.47, 0)
    parts.push(volume(wall, u, 0, span, 0.36, at - 0.33, at + 0.68))
    shrub(wall, u, -0.89, 1.41 + 0.33 * (i % 3))
    shrub(wall, u - 0.41, -1.76, 2.23 + i / 3)
  }
  // A tall tree grows behind the garden wall on the uphill side of the steps.
  const x = -5386.2, z = 4176.51, ground = b.at(x, z)
  b.post(0x665444, x, ground - 0.3, z, 24, 0.82)
  for (let k = 0; k < 4; k++) {
    b.solid('crown', k % 2 ? 0x405639 : 0x385335, x - 0.69 * k, ground + 3.2 + k * 1.43, z - 3.1, 4, 6.3, 4.6)
  }
  parts.push(volume(new Wall(b, x, z, x + 1, z), 0, 0, 0.82, 0.82, ground - 0.3, ground + 24))
  for (let k = 0; k < 9; k++) {
    const dx = Math.cos(k * 2.4) * 2.6, dz = Math.sin(k * 2.4) * 2.8
    const top = ground + 16 + k * 1.82
    b.rod(0x615043, [x, top - 8, z], [x + dx, top, z + dz], 0.39)
    b.solid('crown', k % 2 ? 0x425e42 : 0x344f37, x + dx, top, z + dz, 7.8, 9.2, 7.6)
  }
  return parts
}

// A clipped ridge above the little attic slit. The entrance is set back
// on the right, between this house and the one with the hipped roof.
function clippedGable(b: Batch, { p, base: y }: Building, h: number, near: boolean) {
  const w = new Wall(b, ...p[5], ...p[6])
  const parts: Part[] = []
  const stucco = 0xe9ddc5, trim = 0x815039, tile = 0x554940
  const low = y + 7.64, peak = y + h
  const body = [p[0], p[1], p[2], p[3], point(w, -2.17, 0), ...p.slice(6)]
  shell(b, parts, body, y - 0.84, low, stucco)
  const a = w.pt(-2.17, low), d = w.pt(w.len, low)
  const c = w.pt(2.08, peak), l = w.pt(0.66, peak)
  b.quad('flat', stucco, a, d, c, l)
  const left = w.pt(0.66, peak, -6.53), right = w.pt(2.08, peak, -6.53)
  b.quad('flat', tile, a, l, left, w.pt(-2.17, low, -6.53))
  b.quad('flat', tile, d, w.pt(w.len, low, -6.53), right, c)
  b.quad('flat', tile, l, c, right, left)
  b.quad('flat', stucco, w.pt(w.len, low, -6.53), w.pt(-2.17, low, -6.53), left, right)
  for (const [a1, a2] of [[a, l], [l, c], [c, d]]) b.rod(tile, a1, a2, 0.14)
  ridge(panel(w, 0, 1, -6.25), -1.68, 7.08, low, y + 10.91, 7.86, tile, stucco, false)
  parts.push(volume(w, 1.36, -3.25, 7, 6.5, low, peak))
  chimney(w, parts, -2.14, y + 7, y + 11.44, stucco)
  garage(w, 1.36, y + 0.1, 3.1, trim, true)
  timberBay(w, parts, 1.36, y + 2.64, trim)
  windowPane(w, 1.36, y + 6.54, 2.66, 1.89, 4)
  w.face('flat', iron, 1.24, y + 10.04, 0.25, 0.89, 0.061)
  const entry = new Wall(b, ...p[7], ...p[8])
  arch(entry, entry.len / 2, y + 2.63, 0.59, 1.89, 0.54, 0.06, ivory, iron)
  stair(entry, entry.len / 2, y + 0.44, 1.32, 2.19, 0xb37858, parts, near)
  for (const u of [-1.96, -0.73, 4.28]) shrub(w, u, 1.14, u < -1 ? 2.43 : 1.48)
  return parts
}

function terrace(b: Batch, { p, base: y }: Building, h: number) {
  const parts: Part[] = []
  const sand = 0xd6bd88
  const w = new Wall(b, ...p[6], ...p[7])
  const upper = new Wall(b, ...p[4], ...p[1])
  shell(b, parts, p.slice(1, 5), y - 0.62, y + 5.91, sand)
  shell(b, parts, [p[5], p[6], p[7], p[0]], y - 1.09, y + 2.58, sand)
  garage(w, 3.26, y - 0.25, 4.85, ivory, true)
  railing(w, w.len / 2, y + 2.59, w.len, 0.02)
  for (const [i, j] of [[5, 6], [7, 0]]) {
    const edge = new Wall(b, ...p[i], ...p[j])
    railing(edge, edge.len / 2, y + 2.59, edge.len, 0)
  }
  windowPane(upper, 3.28, y + 2.69, 5.97, 2.73, 5)
  upper.face('flat', 0x9e734f, 6.38, y + 2.56, 2.36, 3.34, 0.029)
  ridge(upper, 0, upper.len, y + 5.91, y + h, 18.66, 0x776853, sand, false, 0.73)
  parts.push(volume(upper, 4.61, -9.1, 9.24, 18.2, y + 5.91, y + h))
  for (const u of [6.38, 7.02, 7.69]) shrub(w, u, 0.54, 2.32)
  return parts
}

export function pachecoBuilding(b: Batch, lot: Building, near: boolean) {
  const h = measuredHeight(lot, 'Pacheco')
  if (!h) return
  switch (lot.id) {
    case '0110316':
    case '0108698':
    case '0106704': return recordProfile(lot, garageRow(b, lot, h, near))
    case '0048819': return recordProfile(lot, canopy(b, lot.base + h, near))
    case '0164759': return recordProfile(lot, kiosk(b, lot, h))
    case '0066933': return recordProfile(lot, stationNeighbor(b, lot, h))
    case '0074650': return recordProfile(lot, mintCorner(b, lot, h))
    case '0081859': return recordProfile(lot, hipHouse(b, lot, h, near))
    case '0105934': return recordProfile(lot, clippedGable(b, lot, h, near))
    case '0020275': return recordProfile(lot, terrace(b, lot, h))
  }
}
