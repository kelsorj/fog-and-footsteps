import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, paneled, point, roundel, shell, shrub, slate, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { balcony, garageArch, roomRoof } from './rowHouse'
import { pairedRooms, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

const lilac = '0109929', sand = '0110342', cream = '0086709'
const gray = '0039070', blue = '0056175', corner = '0013005'
const houses = new Map<string, PairHouse>([
  [lilac, { anchor: -8694.38, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x52433e,
    paint: 0xbba8ae, roof: 'hip', eave: 34.18, peak: 35.46, door: 2.12, garage: 5.58, cut: 3.62, reach: 6.31,
    enamel: 0x856854, span: 2.34, width: 1.79, recess: 0.48 }],
  [sand, { anchor: -8695.2, count: 4, edge: 2, outline: 'plain', project: 'left', trim: ivory,
    paint: 0xcbad94, roof: 'flat', eave: 33.96, peak: 34.59, door: 1.96, garage: 5.49, cut: 4.06, reach: 6.36,
    enamel: 0xae8e77, span: 2.41, width: 1.81, recess: 0.71 }],
  [cream, { anchor: -8695.8, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x433c37,
    paint: 0xd4cfb4, roof: 'hip', eave: 34.09, peak: 35.33, door: 1.99, garage: 5.86, cut: 4.57, reach: 6.33,
    enamel: 0xdbd5c9, span: 2.52, width: 1.94, recess: 0.64 }],
  [gray, { anchor: -8693.89, count: 10, edge: 6, end: 9, outline: 'plain', trim: 0xdad6c7,
    paint: 0x888278, roof: 'gable', eave: 34.13, peak: 35.97, door: 1.81, garage: 4.89, cut: 4.81, reach: 5.07,
    enamel: 0x712634, span: 2.51, width: 1.29, recess: 0.44 }],
  [blue, { anchor: -8694.64, count: 5, edge: 3, outline: 'plain', trim: ivory,
    paint: 0xa3b9d6, roof: 'gable', eave: 34.19, peak: 35.87, door: 1.49, garage: 4.56, cut: 3.01, reach: 4.93,
    enamel: 0xe6e0d6, span: 2.59, width: 1.21, recess: 0.47 }],
])

function schoolRow(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { door, width, garage, span, trim, paint, eave } = h
  const { w, l, r } = pairedRooms(b, lot, parts, h, id === cream ? 0x795647 : 0x605b59, paint, 'hip')
  if (!near) return
  const y = pairDrive(w, h, id === lilac ? ivory : h.enamel, id === cream ? 3 : 0, 0xb2aba1)
  const stone = id === lilac ? 0xb1987b : paint
  pairEntry(w, h, id === sand ? 'cross' : 'round', 0xb4ac9f, stone)
  if (id !== sand) garageArch(w, garage, span, y, stone)
  const x = l.len / 2, bottom = eave - 2.25
  if (id === sand) {
    w.ledge(h.enamel, garage, y + 1.11, span, 2.23, 0.047, 0.15)
    w.ledge(stone, garage, y + 1.11, 0.045, 2.23, 0.045, 0.19)
    for (const s of [-1, 1]) {
      roundel(w, garage + s * 0.61, y + 1.75, 0.206, 16, 0.213)
      // The narrow translucent sidelights are grids of glass blocks.
      for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++)
        l.ledge((i + j) % 2 ? 0x9dabba : 0xb5bfc6, x + s * (0.74 + j * 0.19), bottom + 0.11 + i * 0.231, 0.18, 0.218, 0.056, 0.071)
    }
    windowPane(l, x, bottom, 1.31, 1.86, 1, 0.081, trim)
    windowPane(r, x, bottom - 0.32, 2.51, 2.19, 3, 0.081, trim)
    balcony(r, 2.68, bottom - 0.38, ivory, false)
    for (const face of [l, r]) face.ledge(trim, x, eave - 0.26, 3.02, 0.13, 0.48, 0.22)
  } else {
    windowPane(l, x, bottom, 1.36, 1.93, 2, 0.08, trim)
    windowPane(r, x, bottom, id === lilac ? 1.88 : 2.32, 1.73, id === lilac ? 2 : 3, 0.08, trim)
    if (id === lilac) {
      for (const [a, z] of [[0, door - width / 2 - 0.06], [door + width / 2 + 0.06, garage - span / 2], [garage + span / 2, w.len]])
        w.ledge(stone, (a + z) / 2, y + 1.33, z - a, 0.14, 0.068, 0.043)
      for (const face of [l, r]) face.ledge(stone, x, eave - 2.94, face.len, 0.18, 0.12, 0.048)
      shrub(w, 0.71, 1.11, 2.09)
      shrub(w, 7.19, 0.84, 2.87)
    } else {
      const at = panel(w, 0, w.len, -h.recess!)
      for (let j = 0; j < 22; j++) {
        const t = j * Math.PI / 11
        b.rod(0xbeb8af, at.pt(door, y + 1.13, 0.19), at.pt(door + 0.91 * Math.cos(t), y + 1.13 + 1.12 * Math.sin(t), 0.19), 0.026)
      }
      for (const s of [-1, 1]) {
        shrub(w, door + 1.49 * s, 1.21, 0.98)
        for (let k = 0; k < 3; k++)
          w.ledge(paint, door + s * 1.47, eave - 2.99 - k * 0.14, 0.43, 0.15, 0.6 - 0.15 * k, 0.23 - 0.074 * k)
      }
    }
  }
}

// Both peaked fronts have a recessed garage under the balcony. The
// gray house also has a walled court with separate gaps for each path.
function arched(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id, p } = lot, { door, width, eave, garage, span, paint, trim, peak } = h
  const court = id === gray, end = h.end ?? h.edge + 1
  const w = new Wall(b, ...p[h.edge], ...p[end]), recess = h.recess!
  const a = door - width / 2 - 0.05, z = door + width / 2 + 0.05
  const l = garage - span / 2 - 0.21, r = garage + span / 2 + 0.21
  const outline = [p[h.edge], point(w, a, 0), point(w, a, -recess), point(w, z, -recess), point(w, z, 0),
    point(w, l, 0), point(w, l, -1.04), point(w, r, -1.04), point(w, r, 0), ...p.slice(end), ...p.slice(0, h.edge)]
  shell(b, parts, outline, lot.base - 1, eave, paint)
  block(w, parts, door, width + 0.11, 0.01, recess + 0.11, eave - 3.24, eave, paint)
  block(w, parts, garage, r - l + 0.05, 0.01, 1.16, eave - 3.22, eave, paint)
  const bay = projection(w, parts, garage, 3.81, eave - 3.12, eave, paint)
  roomRoof(bay, parts, h, 'gable', 0x934439, peak, 5.39)
  roomRoof(panel(w, 0, garage - 1.9, 0), parts, h, 'slope', 0x8d4436, eave + 0.86, 4.19)
  if (court) {
    block(w, parts, w.len - 0.54, 0.89, -0.37, 1.29, eave - 0.16, peak + 0.34, paint)
    for (const [start, stop] of [[0, 1.02], [2.58, 3.41], [6.52, w.len]]) {
      const mid = (start + stop) / 2, y = b.at(...point(w, mid, 3.39))
      block(w, parts, mid, stop - start, 3.47, 0.29, y - 0.29, y + 1.09, paint)
      const x = start === 0 ? stop - 0.21 : start + 0.21
      block(w, parts, x, 0.42, 3.54, 0.43, y + 0.93, y + 1.53, paint)
      block(w, parts, x, 0.34, 3.49, 0.34, y + 1.52, y + 1.61, paint)
    }
    block(w, parts, 0.12, 0.24, 3.31, 3.31, lot.base - 0.28, lot.base + 1.12, paint)
  }
  if (!near) return
  const back = panel(w, 0, w.len, -1.04)
  const y = pairDrive(back, { ...h, reach: h.reach + 1.04 }, h.enamel, 0)
  if (!court) garageArch(w, garage, r - l - 0.13, y + 0.35, paint)
  pairEntry(w, h, 'round', 0xb9aaa0)
  const metal = court ? 0x242327 : ivory
  const x = bay.len / 2, sill = eave - 2.84
  arch(bay, x, sill, 0.77, 2.13, court ? 0.78 : 0.92, 0.085, trim, slate)
  if (!court) {
    // The blue window has a smaller central arch inside a raised stucco surround.
    arch(bay, x, sill, 0.56, 2.13, 0.92, 0.095, trim, slate)
    for (const s of [-1, 1])
      b.rod(0x8f9db5, bay.pt(x + s * 1.67, sill - 0.08, 0.089), bay.pt(x + s * 1.67, sill + 2.86, 0.089), 0.098)
  }
  for (const sign of [-1, 1]) {
    const u = x + sign * 1.12
    windowPane(bay, u, sill, 0.74, 2.16, 1, 0.067, trim)
    bay.ledge(trim, x + sign * 0.27, sill + 1.11, 0.057, 2.24, 0.06, 0.143)
    b.rod(trim, bay.pt(x + sign * 0.71, sill + 2.79, 0.13), bay.pt(x + sign * 1.51, sill + 2.14, 0.13), 0.09)
    for (let k = 0; k < 3; k++) roundel(bay, x + sign * (0.88 + k * 0.21), sill + 2.87 - k * 0.16, 0.076, 10, 0.097)
  }
  bay.ledge(trim, x, sill + 1.28, 2.92, 0.091, 0.06, 0.15)
  bay.ledge(trim, x, sill + 2.12, 1.55, 0.066, 0.058, 0.14)
  balcony(bay, 3.07, sill - 0.09, metal, false)
  for (const s of [-1, 1]) {
    if (court) w.ledge(ivory, door + s * 0.89, y + 1.21, 0.112, 2.45, 0.16, 0.068)
    else shrub(w, s < 0 ? 0.38 : 6.78, 0.79, 1.13)
  }
  roundel(w, door, y + 3.02, 0.16, 12, 0.08)
}

function lawton(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, w = new Wall(b, ...p[2], ...p[3]), tan = 0xc49875, beige = 0xb3a08f
  const split = 12.91, front = point(w, split, 0), back = point(w, split, -9.81)
  // The two-story section with a brick base ends before the pair of wide garage bays.
  // Only the corner has a third floor and the two projecting window stacks.
  shell(b, parts, [p[1], p[2], front, back], lot.base - 1, 34.83, tan)
  shell(b, parts, [back, front, point(w, 30.54, 0), ...p.slice(12), p[0]], lot.base - 1, 30.94, beige)
  shell(b, parts, [back, front, ...p.slice(3), p[0]], 30.94, 32.46, beige)
  shell(b, parts, [point(w, 16.13, -9.81), point(w, 16.13, 0), ...p.slice(3), p[0]], 32.46, 36.37, beige)
  for (const [a, z] of [[4, 5], [8, 9]]) {
    const face = new Wall(b, ...p[a], ...p[z])
    if (near) for (const y of [31.54, 34.32])
      windowPane(face, face.len / 2, y, face.len - 0.72, 1.52, 3, 0.067)
  }
  if (!near) return
  const y = b.at(...point(w, 6.41, 0))
  const opening = (face: Wall, pos: number, tint: number, distance: number) => {
    const base = b.at(...point(face, pos, 0))
    face.ledge(tint, pos, base + 1.14, 1.09, 2.28, 0.085, 0.047)
    face.ledge(iron, pos + 0.42, base + 1, 0.098, 0.14, 0.061, 0.13)
    driveway(face, pos, pos, distance, 0xb4a493, 1.24)
  }
  for (const [x, span] of [[3.67, 2.86], [8.47, 2.89]]) {
    w.face('brick', 0x954836, x - span / 2, y - 0.21, span, 1.02, 0.06)
    windowPane(w, x, y + 0.83, span, 1.62, 1, 0.071, tan)
  }
  arch(w, 0.91, y, 0.62, 2.29, 0.59, 0.033, tan, iron)
  for (const x of [0.91, 5.66, 10.83, 12.24]) opening(w, x, 0x986e4e, 4.64)
  for (const [x, width] of [[1.02, 0.58], [4.04, 1.62], [8.79, 1.39], [11.18, 1.24]])
    windowPane(w, x, y + 3.58, width, x === 1.02 ? 1.18 : 1.94, width < 1 ? 1 : 2, 0.076, ivory)
  w.ledge(0xdabb94, split / 2, 34.69, split, 0.22, 0.19, 0.05)
  for (const x of [15.4, 19.96]) {
    paneled(w, x, 4.29, b.at(...point(w, x, 0)), 0xc5c1b9, ivory)
    driveway(w, x, x, 4.66, 0xb1a499, 4.54)
  }
  const entrance = panel(w, 0, 30.52, 0.046)
  gate(entrance, 23.12, 1.78, iron, true)
  driveway(w, 23.12, 23.12, 4.68, 0xad9d8d, 1.94)
  for (const x of [26.02, 29.09]) windowPane(entrance, x, y + 0.53, 2.33, 1.93, 2, 0.09, ivory)
  for (const x of [16.98, 22.92, 29.05]) for (const level of [31.42, 34.18])
    windowPane(w, x, level, x === 22.92 ? 0.78 : 1.52, 1.53, x === 22.92 ? 1 : 2, 0.082, ivory)
  const side = new Wall(b, ...point(w, 30.54, 0), ...p[12])
  opening(side, 5.19, iron, 3.7)
  for (const x of [2.33, 7.93]) {
    const wall = x < 5 ? side : new Wall(b, ...p[13], ...p[0])
    const u = x < 5 ? x : 1.91
    windowPane(wall, u, y + 0.53, 3.39, 1.89, 3, 0.079, ivory)
    for (const level of [31.42, 34.18]) windowPane(wall, u, level, 3.69, 1.51, 3, 0.079, ivory)
  }
}

export const kirkham43EastSite = (id: string) => id === corner || houses.has(id)

export function kirkham43East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, parts: Part[] = []
  if (id === corner) {
    if (p.length !== 14 || p[0][0] !== -8707.99) return
    lawton(b, lot, parts, near)
  } else {
    const h = houses.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    if (id === gray || id === blue) arched(b, lot, parts, h, near)
    else schoolRow(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
