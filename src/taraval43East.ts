import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { meshFence, pairedCap, pairedRooms, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0129039', { anchor: -8891.15, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf7f6f2,
    paint: 0xa3aab2, roof: 'hip', eave: 34.77, peak: 35.96, door: 5.7, garage: 2.36, cut: 2.88, reach: 1.42,
    enamel: 0x747f8c, span: 4.35, width: 1.29, recess: 0.18 }],
  ['0132319', { anchor: -8891.93, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xfaf6eb,
    paint: 0xefe9d2, roof: 'flat', eave: 34.84, peak: 35.78, door: 5.69, garage: 2.36, cut: 2.07, reach: 1.52,
    enamel: 0xede6d5, span: 4.28, width: 1.38, recess: 0.16 }],
  ['0132929', { anchor: -8892.69, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xeeeae1,
    paint: 0xb6a894, roof: 'hip', eave: 34.88, peak: 36.1, door: 5.62, garage: 2.39, cut: 2.88, reach: 1.5,
    enamel: 0xe6e3da, span: 4.33, width: 1.21, recess: 0.19 }],
  ['0142163', { anchor: -8891.11, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf5f5ee,
    paint: 0xa2aabf, roof: 'flat', eave: 31.72, peak: 32.55, door: 2.07, garage: 5.79, cut: 5.35, reach: 4.08,
    enamel: 0x49536a, span: 2.4, width: 1.54, recess: 0.21 }],
  ['0139659', { anchor: -8891.87, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf9f5ef,
    paint: 0xdfd4bd, roof: 'gable', eave: 31.96, peak: 33.31, door: 1.97, garage: 5.74, cut: 5.34, reach: 4.12,
    enamel: 0xf6f3eb, span: 2.46, width: 1.5, recess: 0.2 }],
  ['0142365', { anchor: -8881.95, count: 8, edge: 1, outline: 'plain', project: 'left', trim: 0xece9e1,
    paint: 0xc5b598, roof: 'gable', eave: 32.03, peak: 33.18, door: 1.93, garage: 5.48, cut: 5.58, reach: 4.22,
    enamel: 0xf1f0ec, span: 2.31, width: 1.45, recess: 0.19 }],
  ['0136005', { anchor: -8893.39, count: 8, edge: 0, outline: 'plain', trim: 0xfdfaf2,
    paint: 0xe3ddc9, roof: 'flat', eave: 32.14, peak: 32.76, door: 5.36, garage: 1.72, cut: 1.67, reach: 4.12,
    enamel: 0x817968, span: 2.39, width: 1.32, recess: 0.16 }],
  ['0136486', { anchor: -8894.23, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x734746,
    paint: 0xe6cdd0, roof: 'slope', eave: 32.23, peak: 33.22, door: 2.01, garage: 5.78, cut: 5.47, reach: 4.1,
    enamel: 0x965f54, span: 2.45, width: 1.57, recess: 0.16 }],
  ['0135704', { anchor: -8894.97, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xf9f8f1,
    paint: 0xc4c3bf, roof: 'gable', eave: 32.33, peak: 33.97, door: 5.52, garage: 1.76, cut: 1.61, reach: 4.08,
    enamel: 0xceccc2, span: 2.41, width: 1.5, recess: 0.28 }],
  ['0133233', { anchor: -8895.84, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xfbf7f0,
    paint: 0xc7bba6, roof: 'flat', eave: 32.38, peak: 32.93, door: 2.16, garage: 5.88, cut: 5.09, reach: 4.04,
    enamel: 0xf7f2e9, span: 2.35, width: 1.49, recess: 0.18 }],
  ['0139114', { anchor: -8896.52, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0x343639,
    paint: 0xadabae, roof: 'hip', eave: 32.48, peak: 33.58, door: 5.16, garage: 1.72, cut: 1.48, reach: 4.12,
    enamel: 0xe7e4df, span: 2.42, width: 1.51, recess: 1.23 }],
  ['0138942', { anchor: -8887.41, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x373335,
    paint: 0xf4f1e8, roof: 'gable', eave: 32.65, peak: 34.19, door: 2.02, garage: 5.59, cut: 4.65, reach: 4.01,
    enamel: 0x484445, span: 2.52, width: 1.6, recess: 1.12 }],
  ['0133891', { anchor: -8897.96, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xe1d8ac,
    paint: 0x888b74, roof: 'flat', eave: 32.77, peak: 33.56, door: 5.86, garage: 1.89, cut: 1.36, reach: 4.25,
    enamel: 0x482426, span: 2.51, width: 1.61, recess: 0.19 }],
  ['0135222', { anchor: -8889.18, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf8f6ee,
    paint: 0xf1efe5, roof: 'gable', eave: 32.81, peak: 34.29, door: 1.99, garage: 5.55, cut: 5.34, reach: 3.99,
    enamel: 0x4f6580, span: 2.51, width: 1.63, recess: 0.19 }],
  ['0137858', { anchor: -8899.72, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xfbf9f3,
    paint: 0xb29685, roof: 'flat', eave: 32.92, peak: 33.35, door: 5.97, garage: 1.87, cut: 1.94, reach: 4.07,
    enamel: 0x8a7d72, span: 2.59, width: 1.72, recess: 1.1 }],
  ['0137667', { anchor: -8890.67, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xfffcf2,
    paint: 0xede5b7, roof: 'slope', eave: 33.03, peak: 34.25, door: 1.9, garage: 5.87, cut: 4.98, reach: 4.07,
    enamel: 0xf8f7ed, span: 2.48, width: 1.62, recess: 1.21 }],
  ['0136762', { anchor: -8900.8, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xa03e3a,
    paint: 0xd3d4d6, roof: 'flat', eave: 33.1, peak: 33.82, door: 5.75, garage: 1.81, cut: 2.05, reach: 4.47,
    enamel: 0xaf4142, span: 2.47, width: 1.54, recess: 0.18 }],
  ['0139676', { anchor: -8900.77, count: 10, edge: 2, outline: 'plain', project: 'left', trim: 0xfffdf7,
    paint: 0xb3b8bf, roof: 'gable', eave: 33.2, peak: 34.48, door: 1.76, garage: 4.95, cut: 4.27, reach: 3.91,
    enamel: 0xf8f7f4, span: 2.23, width: 1.52, recess: 0.18 }],
  ['0102516', { anchor: -8902.75, count: 8, edge: 0, outline: 'plain', trim: 0xfcfcfa,
    paint: 0x9b9780, roof: 'flat', eave: 33.4, peak: 34.03, door: 5.78, garage: 1.91, cut: 1.31, reach: 4.18,
    enamel: 0xf4f0e6, span: 2.47, width: 1.17, recess: 0.14 }],
])

const shop = '0131214', ulloa = '0027090'
const ash = '0129039', cream = '0132319', sand = '0132929'
const lavender = '0142163', buff = '0139659', stepped = '0142365', low = '0136005'
const rose = '0136486', dutch = '0135704', stone = '0133233', gray = '0139114'
const white = '0138942', olive = '0133891', blue = '0135222', brown = '0137858'
const lemon = '0137667', red = '0136762', vent = '0139676', sage = '0102516'

export const taraval43EastSite = (id: string) => homes.has(id) || id === shop || id === ulloa

function quoins(w: Wall, y: number, paint: number, levels = 6) {
  for (const x of [0.21, w.len - 0.21]) for (let i = 0; i < levels; i++)
    w.ledge(paint, x, y + 0.24 + 0.49 * i, 0.41, 0.46, 0.094, 0.04)
}

function fanlights(w: Wall, h: PairHouse, y: number, count: number) {
  const step = (h.span - 0.24) / count
  for (let i = 0; i < count; i++) {
    const x = h.garage + step * (i + 0.5 - count / 2)
    arch(w, x, y + 1.8, step * 0.46, 0.043, 0.21, 0.17, h.enamel, iron)
    for (const s of [-1, 1])
      w.b.rod(h.enamel, w.pt(x, y + 1.8, 0.2), w.pt(x + 0.22 * s, y + 2.04, 0.2), 0.033)
  }
}

// Three double garages separate the Taraval shop from the lower houses.
function tall(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { paint, eave, trim } = h
  const w = streetShell(b, lot, parts, h)
  block(w, parts, h.door, h.width + 0.22, 0.03, 0.32, eave - 5.89, eave, paint)
  const l = panel(w, 0, w.len / 2, 0)
  const r = projection(w, parts, w.len * 0.75, w.len / 2, eave - 5.89, eave, paint)
  roomRoof(w, parts, h, h.roof, 0x564f49)
  roomRoof(r, parts, h, h.roof, 0x564f49, h.peak - 0.085, 4.22)
  if (!near) return
  const y = pairDrive(w, h, id === sand ? 0xb4ab9f : h.enamel, id === sand ? 4 : 0)
  if (id === cream) fanlights(w, h, y, 4)
  pairEntry(w, h, id === sand ? 'bars' : 'round')
  if (id === ash) quoins(r, eave - 5.89, 0x939ba7, 12)
  for (const base of [eave - 5.38, eave - 2.43]) {
    for (const side of [l, r]) {
      const x = side.len / 2, span = side === l && id !== cream ? 2.28 : 1.74
      if (id === cream) arch(side, x, base + 1.79, 0.87, 0.08, 0.31, 0.035, 0xd9d0ba, paint)
      windowPane(side, x, base, span, 1.84, span > 2 ? 3 : 2, 0.059, trim)
      if (id === ash) side.ledge(trim, x, base + 0.46, span, 0.066, 0.065, 0.125)
    }
    if (id === sand) balcony(l, 3.34, base - 0.04, ivory, false)
  }
}

function house(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { paint, trim, enamel, garage, width, door, eave, peak } = h
  const tile = id === rose ? 0x71433b : id === white ? 0x795747 : id === blue ? 0x506987 : 0x514e4c
  const { w, l, r } = id === gray ? pairedCap(b, lot, parts, h, tile)
    : pairedRooms(b, lot, parts, { ...h, gambrel: id === dutch }, tile, paint, 'hip')
  const x = w.len / 4, y = eave - 2.44
  if (id === rose || id === lemon) roomRoof(l, parts, h, 'slope', tile, peak + 0.16, 2.67)
  if (id === stepped || id === vent)
    block(l, parts, x, 0.79, 0.059, 0.31, peak - 0.37, peak + 0.07, paint)
  if (id === red) {
    for (const u of [0.14, r.len - 0.14])
      block(r, parts, u, 0.48, 0.092, 0.69, eave - 2.93, peak + 0.37, paint)
    roomRoof(r, parts, { ...h, eave: peak - 0.19 }, 'slope', 0xb95738, peak + 0.14, 1.29)
  }
  if (id === low || id === sage) {
    block(w, parts, x * 3, x * 2, 0.04, 1.01, peak - 0.11, peak + 0.24, paint)
    if (id === sage) {
      block(w, parts, 4.66, 3.39, -6.1, 4.02, eave, 36.59, 0xc4bfa7)
      roomRoof(panel(w, 2.48, 6.82, -4.37), parts, { ...h, eave: 36.48 }, 'slope', 0x545654, 37.06, 3.91)
    }
  }
  if (!near) return
  const light = [buff, lavender, low, rose, vent, red, blue, brown].includes(id)
  const infill = id === lavender ? 0x959aad : id === low || id === sage || id === stone ? 0xb3aa96
    : id === blue || id === red || id === vent || id === rose ? 0xc4c1bb : id === white ? ivory : id === gray ? iron : enamel
  const floor = pairDrive(w, id === white ? { ...h, enamel: ivory } : h, infill, light ? 2 : 0)
  if (id === gray) w.face('flat', iron, garage - h.span / 2 + 0.08, floor, h.span - 0.16, 2.18, 0.14)
  if (id === stepped) fanlights(w, h, floor, 2)
  if (id === sage) windowPane(w, garage, floor + 1.69, 2.19, 0.38, 8, 0.124)
  const at = panel(w, 0, w.len, -(h.recess ?? 0))
  if ([lemon, gray, white, brown, sage, dutch].includes(id)) {
    entry(at, door, width - 0.025, 2.19, id === sage || id === dutch ? ivory : 0x756760)
    if (id === dutch) at.face('flat', 0xf0ecdf, door - 0.48, floor + 0.07, 0.96, 2.09, 0.15)
    if (id === lemon || id === gray || id === white) garageArch(w, door, width, floor, paint)
    driveway(at, door, door, h.reach + (h.recess ?? 0), 0xb6aa99, width)
  } else pairEntry(w, h, [stepped, olive, lavender, low].includes(id) ? 'cross'
    : id === stone ? 'bars' : id === buff ? 'point' : 'round')
  const wide = [lavender, stepped, rose, dutch, gray, white, blue, red, lemon, vent, stone, olive].includes(id)
  for (const side of [l, r]) {
    const main = side === (h.project === 'right' ? r : l)
    const span = main && wide ? 2.48 : side === r && (id === lavender || id === buff) ? 1.51 : 2.01
    const tall = main && id !== lavender && id !== low && id !== sage
    windowPane(side, x, y + (tall ? 0 : 0.31), span, tall ? 1.98 : 1.58, id === lemon && main ? 1 : span > 2.1 || id === sage ? 3 : 2, 0.063, trim)
    if (tall) side.ledge(trim, x, y + 0.51, span, 0.061, 0.052, 0.142)
  }
  if (id === olive || id === gray || id === stone) balcony(id === stone ? r : l, 2.52, y + 0.06, id === gray ? ivory : trim, false)
  if (id === vent || id === stepped || id === lemon) quoins(l, eave - 2.91, paint)
  if (id === blue) roundel(l, x, eave + 0.67, 0.21, 14, 0.13)
  if ([buff, dutch, stepped, vent].includes(id)) {
    const side = id === dutch ? r : l
    side.ledge(trim, x, eave + 0.58, 0.41, 0.52, 0.12, 0.065)
    for (let i = 0; i < 5; i++) side.ledge(iron, x, eave + 0.41 + 0.083 * i, 0.29, 0.048, 0.044, 0.154)
  }
  if (id === red) for (const u of [0.79, x, l.len - 0.72])
    l.ledge(trim, u, eave + 0.21, 0.18, 0.19, 0.23, 0.12)
  if (id === lemon) for (const offset of [-0.74, 0.74]) {
    l.ledge(trim, x + offset, y + 1.04, 0.063, 1.98, 0.059, 0.159)
    l.ledge(trim, x + offset * 1.29, y + 1.58, 0.46, 0.046, 0.059, 0.169)
  }
  if (id === lemon) w.ledge(0xb6ae95, garage, floor + 1.05, 0.049, 2.09, 0.039, 0.146)
  if ([lavender, stepped, stone, gray, lemon, white, olive, dutch, vent].includes(id))
    for (const u of [door - 1.16, door + 1.16]) {
      if (id === gray) b.post(0x304081, ...w.pt(u, floor, 0.61), 0.49, 0.223)
      else if (id !== dutch || u < door) shrub(w, u, 0.89, id === dutch ? 2.46 : 0.87)
    }
}

// The newer Taraval view shows navy upper walls over the shop. The
// residential gate on 43rd is independent of the glazed shop entrance.
function barbershop(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot
  const w = new Wall(b, ...p[2], ...p[3]), side = new Wall(b, ...p[1], ...p[2])
  const navy = 0x394962, buff = 0xb79970, border = 0x212b36
  shell(b, parts, p, 24.84, 28.91, buff)
  shell(b, parts, p, 28.91, 34.68, navy)
  const bay = projection(w, parts, 5.74, 3.99, 28.89, 34.68, navy)
  roomRoof(w, parts, { paint: navy, eave: 34.68, peak: 35.84 }, 'hip', 0x544c4a, 35.84, 12.7)
  block(side, parts, 6.14, 1.09, 0.12, 0.94, 34.37, 35.99, navy)
  if (!near) return
  windowPane(side, 9.52, 26.45, 4.54, 1.96, 3, 0.052, border)
  windowPane(w, 1.46, 26.43, 2.38, 1.95, 2, 0.051, border)
  entry(side, 6.38, 1.23, 2.59, border)
  gate(w, 5.65, 1.08, iron, true)
  for (const [i, color] of [ivory, 0x963337, ivory, navy, ivory, 0x963337, ivory, navy, ivory].entries())
    b.post(color, ...side.pt(12.43, 26.49 + 0.127 * i, 0.14), 0.128, 0.098)
  for (const y of [29.59, 32.53]) {
    for (const x of [1.33, 4.88, 8.61]) windowPane(side, x, y, x === 1.33 ? 1.15 : 1.75, 1.5, 2, 0.08, border)
    windowPane(bay, 2.01, y, 1.68, 1.79, 2, 0.07, border)
    windowPane(w, 1.89, y, 2.18, 1.77, 2, 0.068, border)
    w.ledge(border, 3.83, y - 0.66, 7.73, 0.11, 0.18, 0.09)
    side.ledge(border, side.len / 2, y - 0.66, side.len, 0.11, 0.18, 0.09)
  }
  balcony(panel(w, 0, 3.78, 0), 2.76, 29.28, border, false)
}

function fencedCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot
  const w = new Wall(b, ...p[1], ...p[2]), side = new Wall(b, ...p[2], ...p[3])
  const paint = 0xc7b99f
  shell(b, parts, p, 26.74, 33.87, paint)
  const bay = projection(w, parts, 15.17, 7.93, 30.64, 33.93, paint)
  block(w, parts, -4.12, 8.25, -0.21, 0.18, 26.93, 30.07, 0xbeb398)
  for (const [left, right] of [[-8.23, -4.84], [-3.52, 5.02], [11.93, 19.2]])
    meshFence(panel(w, left, right, 1.61), parts, near, 0x776b5f)
  if (!near) return
  entry(panel(w, -8.23, 0, -0.21), 4.05, 1.08, 2.1, paint)
  paneled(w, 7.57, 4.64, 27.84, ivory, 0xb9ab97)
  driveway(w, 7.57, 7.57, 1.45, 0xb9ae9f, 4.86)
  gate(w, 11.03, 1.01, iron, true)
  windowPane(bay, 5.97, 31.37, 2.78, 1.88, 3, 0.053)
  for (const x of [3.47, 13.23]) windowPane(w, x, 29.31, 1.27, 0.65, 6, 0.053, 0xa29989)
  for (const x of [1.74, 4.68, 7.61]) {
    b.post(0x504032, ...side.pt(x, 27.41, 1.37), 3.48, 0.19)
    b.solid('crown', 0x374732, ...side.pt(x, 31.47, 1.37), 2.14, 5.77, 2.46)
  }
}

export function taraval43East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, parts: Part[] = []
  if (id === shop || id === ulloa) {
    if (p.length !== 4 || p[0][0] !== (id === shop ? -8878.72 : -8897.52)) return
    if (id === shop) barbershop(b, lot, parts, near)
    else fencedCorner(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    if (id === ash || id === cream || id === sand) tall(b, lot, parts, h, near)
    else house(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
