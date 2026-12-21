import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import type { Access } from './portalSteps'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, pairedCap, pairedRooms, pairDrive, pairEntry, quoins, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0154245', { anchor: -8860.43, count: 4, edge: 2, outline: 'plain', trim: 0x413936,
    paint: 0x8e8779, roof: 'flat', eave: 35.6, peak: 36.12, door: 2.04, garage: 5.69, cut: 6.19, reach: 1.38,
    enamel: 0xe2e5ec, span: 2.61, width: 1.63, recess: 0.19 }],
  ['0152168', { anchor: -8861.2, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x633937,
    paint: 0xe7dfcd, roof: 'hip', eave: 35.31, peak: 36.7, door: 5.76, garage: 1.82, cut: 1.11, reach: 1.5,
    enamel: 0xefe5cb, span: 2.39, width: 1.59, recess: 0.14 }],
  ['0154308', { anchor: -8861.36, count: 4, edge: 2, outline: 'plain', trim: 0xfff6ef,
    paint: 0xb05746, roof: 'flat', eave: 35.18, peak: 35.69, door: 1.94, garage: 5.67, cut: 6.13, reach: 1.9,
    enamel: 0x412e26, span: 2.36, width: 1.76, recess: 0.72 }],
  ['0151904', { anchor: -8861.16, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x466088,
    paint: 0x8aa9c3, roof: 'hip', eave: 34.96, peak: 36.14, door: 5.63, garage: 1.77, cut: 1.13, reach: 2.88,
    enamel: 0xeceaea, span: 2.51, width: 1.57, recess: 0.12 }],
  ['0153382', { anchor: -8860.17, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0x61524e,
    paint: 0xded1bd, roof: 'gable', eave: 34.9, peak: 36.45, door: 1.93, garage: 5.66, cut: 4.7, reach: 3.66,
    enamel: 0xd6b988, span: 2.31, width: 1.55, recess: 0.16 }],
  ['0151953', { anchor: -8861.3, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf7f6f3,
    paint: 0xc1ac8e, roof: 'slope', eave: 35.02, peak: 36.14, door: 1.55, garage: 5.39, cut: 5.27, reach: 3.58,
    enamel: 0xf4ebe0, span: 2.45, width: 1.34, recess: 0.2 }],
  ['0151108', { anchor: -8862.19, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf7f3ea,
    paint: 0xeee8de, roof: 'flat', eave: 34.76, peak: 36.49, door: 1.59, garage: 5.43, cut: 4.8, reach: 3.68,
    enamel: 0xe0d5c2, span: 2.45, width: 1.46, recess: 0.42 }],
  ['0118000', { anchor: -8872.37, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf5f4e8,
    paint: 0xa1a4a9, roof: 'gable', eave: 34.39, peak: 35.92, door: 1.73, garage: 5.62, cut: 4.9, reach: 3.81,
    enamel: 0xf0eddd, span: 2.48, width: 1.41, recess: 0.18 }],
  ['0114634', { anchor: -8859.59, count: 4, edge: 2, outline: 'plain', trim: 0xf9f4ea,
    paint: 0x79796e, roof: 'hip', eave: 34.18, peak: 35.45, door: 1.92, garage: 5.46, cut: 4.89, reach: 3.87,
    enamel: 0x777962, span: 2.62, width: 1.52, recess: 0.22 }],
  ['0110769', { anchor: -8860.0, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x653b34,
    paint: 0xe9e0c9, roof: 'hip', eave: 33.97, peak: 35.02, door: 1.93, garage: 5.76, cut: 5.94, reach: 3.94,
    enamel: 0xdbceb6, span: 2.59, width: 1.64, recess: 0.16 }],
  ['0083718', { anchor: -8860.75, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf9f3eb,
    paint: 0xd8e6cb, roof: 'gable', eave: 33.71, peak: 35.24, door: 1.99, garage: 5.56, cut: 5.09, reach: 4.21,
    enamel: 0xf3efdf, span: 2.52, width: 1.51, recess: 0.15 }],
  ['0072768', { anchor: -8857.88, count: 12, edge: 10, outline: 'plain', project: 'right', trim: 0xf8f5f1,
    paint: 0xd2bfa1, roof: 'hip', eave: 33.46, peak: 34.55, door: 1.85, garage: 5.55, cut: 5.01, reach: 4.11,
    enamel: 0xf8f1de, span: 2.48, width: 1.61, recess: 0.16 }],
  ['0067574', { anchor: -8862.33, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xfff6e8,
    paint: 0x625949, roof: 'hip', eave: 33.25, peak: 34.4, door: 1.67, garage: 5.55, cut: 5.82, reach: 3.97,
    enamel: 0x9c4736, span: 2.55, width: 1.83, recess: 0.8 }],
  ['0078279', { anchor: -8863.19, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x5a4234,
    paint: 0xe8cf8e, roof: 'hip', eave: 33.12, peak: 34.24, door: 1.61, garage: 5.61, cut: 5.24, reach: 3.95,
    enamel: 0xcfa56b, span: 2.52, width: 1.5, recess: 0.34 }],
  ['0131763', { anchor: -8863.9, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x4c3834,
    paint: 0xd79080, roof: 'slope', eave: 32.99, peak: 34.04, door: 1.85, garage: 5.46, cut: 4.85, reach: 4.26,
    enamel: 0xae6757, span: 2.45, width: 1.41, recess: 0.74 }],
  ['0061290', { anchor: -8858.87, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0xf6f0e3,
    paint: 0xa89371, roof: 'hip', eave: 33.01, peak: 34.31, door: 2.05, garage: 5.74, cut: 5.01, reach: 4.31,
    enamel: 0xefefec, span: 2.48, width: 1.49, recess: 0.39 }],
  ['0094346', { anchor: -8865.72, count: 12, edge: 10, outline: 'plain', project: 'left', trim: 0x655746,
    paint: 0xc0b8a9, roof: 'flat', eave: 32.37, peak: 33.24, door: 1.92, garage: 5.67, cut: 4.65, reach: 4.25,
    enamel: 0xbbb19f, span: 2.49, width: 1.45, recess: 0.2 }],
  ['0092615', { anchor: -8866.56, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xfbf4ef,
    paint: 0xb9bec3, roof: 'gable', eave: 32.16, peak: 33.62, door: 0.94, garage: 4.51, cut: 4.1, reach: 4.07,
    enamel: 0xf2eee3, span: 3.68, width: 1.14, recess: 0.7 }],
  ['0106760', { anchor: -8866.82, count: 4, edge: 2, outline: 'plain', trim: 0xf7f5ec,
    paint: 0x97928c, roof: 'hip', eave: 32.34, peak: 33.71, door: 6.82, garage: 3.03, cut: 3.02, reach: 3.9,
    enamel: 0xf3eee8, span: 2.47, width: 1.29, recess: 3.46 }],
  ['0101472', { anchor: -8881.75, count: 4, edge: 0, outline: 'plain', trim: 0x423833,
    paint: 0xf2ede6, roof: 'hip', eave: 32.22, peak: 33.53, door: 0.81, garage: 4.62, cut: 4.09, reach: 3.86,
    enamel: 0x544a48, span: 2.76, width: 1.31, recess: 3.57 }],
])

const taupe = '0154245', cream = '0152168', terra = '0154308', blue = '0151904'
const mission = '0153382', crossed = '0151953', deco = '0151108', gray = '0118000'
const gallery = '0114634', split = '0110769', mint = '0083718', sand = '0072768'
const cedar = '0067574', ochre = '0078279', coral = '0131763', tan = '0061290'
const stone = '0094346', silver = '0092615', chimney = '0106760', white = '0101472'
const apartments = '0012190'
export const santiago43EastSite = (id: string) => homes.has(id) || id === apartments

function house(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { garage, door, eave, trim, paint } = h
  const tile = [silver, mission, split, cedar].includes(id) ? 0x854e39 : 0x504e50
  const cap = [cream, blue, sand, tan, cedar, ochre].includes(id)
  const { w, l, r } = cap ? pairedCap(b, lot, parts, h, tile, id === tan)
    : pairedRooms(b, lot, parts, id === deco ? { ...h, peak: eave + 0.42 } : h, tile,
      id === coral ? 0xb4503f : paint, id === split ? 'hip' : 'slope')
  if (id === taupe || id === terra || id === deco) {
    const rise = id === deco ? 0.67 : 0.14
    const start = id === deco ? eave + 0.13 : h.peak
    block(l, parts, l.len / 2, l.len, -0.09, 0.23, start - 0.03, start + rise, paint)
    l.ledge(trim, l.len / 2, start + rise, l.len + 0.04, 0.082, 0.21, 0.06)
    if (id === deco) block(l, parts, 0.46, 0.91, -0.08, 0.23, start + rise, h.peak, paint)
  }
  if (id === mission) block(l, parts, l.len / 2, 0.93, -0.04, 0.23, eave + 0.97, h.peak + 0.09, paint)
  if (!near) return
  const front = h.project === 'right' ? r : l
  const base = pairDrive(w, h, id === crossed || id === sand ? 0xc6b59a : h.enamel,
    [terra, cream, split, blue, gallery, stone].includes(id) ? 0 : id === silver ? 4 : id === taupe ? 6 : 2,
    id === blue ? 0x537357 : 0xb4ab9b)
  const arch = [taupe, cream, blue, mission, crossed, gray, gallery, sand].includes(id)
  if (id === cedar || id === silver || id === terra) {
    const back = panel(w, 0, w.len, -(h.recess ?? 0))
    if (id !== terra) entry(back, door, 1.02, 2.14, iron)
    driveway(back, door, door, h.reach + (h.recess ?? 0), 0xaea18b, h.width)
    if (id === terra) gate(back, door, 1.59, iron, true)
    if (id === terra) for (let j = 0; j < 4; j++)
      w.ledge(ivory, door, w.b.at(...point(w, door, j * 0.41)) + 0.032, h.width, 0.052, 0.34, j * 0.41)
  } else pairEntry(w, h, arch ? 'round' : 'bars', id === blue ? 0x537357 : 0xada694)
  if (id === gallery || id === blue) fanlights(w, h, base, 2)
  if (id === split) w.ledge(0x675348, garage, base + 1, 0.049, 2.06, 0.04, 0.167)
  const y = eave - 2.47
  for (const side of [l, r]) {
    const main = side === front, x = side.len / 2
    const span = main ? id === coral ? 2.74 : id === silver || id === stone ? 1.81 : 2.36
      : id === mission || id === sand || id === mint || id === deco ? 1.61 : 2.04
    const tall = main && id !== stone && id !== coral && id !== crossed
    windowPane(side, x, y + (tall ? 0 : 0.36), span, tall ? 1.97 : 1.55, span >= 2.24 || id === terra ? 3 : 2, 0.058, id === coral || id === stone || id === taupe ? ivory : trim)
    if (tall && id !== mission && id !== mint) side.ledge(trim, x, y + 0.47, span, 0.059, 0.052, 0.149)
    if (id === cedar) for (let j = 0; j < 18; j++)
      side.ledge(0x47382e, (j + 0.5) * side.len / 18, y + 1.01, 0.026, 2.88, 0.033, 0.017)
    if (id === gallery || (id === gray && side === r)) balcony(side, side.len - 0.18, y - 0.22, ivory, true)
    if (id === stone || (main && [cream, sand, mission, tan, ochre].includes(id)))
      quoins(side, eave - 2.91, id === sand ? ivory : id === stone ? 0x9f9385 : paint)
  }
  if (id === deco) {
    l.ledge(ivory, 2.29, eave + 0.78, 3.09, 0.17, 0.17, 0.09)
    l.ledge(ivory, 0.82, eave + 1.18, 0.17, 0.81, 0.17, 0.09)
  }
  if (id === terra || id === mint || id === taupe || id === sand || id === mission) {
    const side = id === taupe || id === mission ? r : id === sand ? l : front
    const x = side.len / 2, lift = id === terra || id === mint ? y - 0.09 : y + 0.24
    side.ledge(trim, x, lift, 2.64, 0.083, 0.38, 0.17)
    for (const off of [-1, 0, 1]) side.ledge(trim, x + off, lift - 0.17, 0.081, 0.29, 0.23, 0.12)
    if (id === terra) {
      side.ledge(ivory, x, eave + 0.21, 0.29, 0.85, 0.098, 0.058)
      side.ledge(ivory, x, y + 2.04, 2.95, 0.107, 0.21, 0.06)
    }
  }
  if (id === mission || id === gray || id === silver) {
    l.ledge(paint, l.len / 2, eave + 0.62, 0.46, 0.57, 0.105, 0.059)
    for (let i = 0; i < 5; i++)
      l.ledge(iron, l.len / 2, eave + 0.43 + i * 0.093, 0.29, 0.047, 0.038, 0.13)
  }
  if (id === mint) for (let i = 0; i < 7; i++)
    r.ledge(0xb1bba9, r.len / 2, eave + i * 0.19, r.len * (0.94 - i * 0.12), 0.023, 0.051, 0.023)
  if (id === crossed) for (const u of [door - 0.72, door + 0.72]) for (const sign of [-1, 1])
    b.rod(ivory, w.pt(u + sign * 0.13, base + 0.64, 0.07), w.pt(u - sign * 0.13, base + 2.16, 0.07), 0.073)
  if (id === cedar) {
    for (const [a, end] of [[0, 0.66], [2.72, 4.16], [6.89, w.len]])
      w.face('flat', 0x934c3a, a, base - 0.21, end - a, 3.01, 0.039)
    shrub(w, 3.87, 1.14, 2.95)
  }
  if ([terra, blue, mission, crossed, sand, cedar, ochre, tan, stone, silver].includes(id))
    for (const u of [door - 1.17, door + 1.18])
      if (u > 0.35) shrub(w, u, 0.78, id === tan || id === ochre ? 1.69 : 0.59)
}

// The last two stairs face each other across the property line. Their
// upper landings sit behind the garages, level with the projecting rooms.
function stairs(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const { door, eave, paint, trim } = h, left = lot.id === white
  const w = streetShell(b, lot, parts, h), offset = left ? 1.55 : 0
  const floor = eave - 2.81, recess = h.recess ?? 0
  const room = projection(w, parts, offset + 2.99, 5.97, floor - 0.16, eave, paint)
  roomRoof(room, parts, h, left ? 'hip' : 'slope', left ? 0x733631 : 0x834c35, h.peak, left ? 2.12 : 5.17)
  if (!left) block(room, parts, 0.44, 0.58, 0.07, 0.51, floor - 0.56, h.peak + 0.62, paint)
  const porch = panel(w, 0, w.len, -recess)
  avenueSteps(porch, h, floor, 3.91, recess, near, access, left ? -1 : 1, 0x90847a)
  if (!near) return
  const y = pairDrive(w, h, left ? 0xa9a3a4 : h.enamel, left ? 3 : 0)
  if (left) {
    garageArch(w, h.garage, h.span, y, paint)
    for (const [x, width] of [[1.55, 1.57], [6.12, 1.39]]) w.face('flat', 0x7a7373, x, y - 0.2, width, 0.7, 0.04)
    quoins(room, floor, paint)
    balcony(room, 3.41, floor + 0.17, iron, false)
    for (const sign of [-1, 1]) room.ledge(iron, 2.99 + sign * 1.35, floor + 1.44, 0.06, 2.48, 0.053, 0.097)
  } else {
    fanlights(w, h, y, 2)
    room.ledge(iron, 0.44, h.peak + 0.67, 0.74, 0.125, 0.65, 0.07)
    shrub(w, 5.22, 0.73, 0.87)
  }
  windowPane(room, left ? 2.99 : 3.01, floor + 0.46, left ? 2.89 : 2.32, 1.89, 3, 0.055, trim)
}

// The two ends step forward from the six middle bays. The middle doors
// share a setback screened by low brick returns below a projecting tower.
function corner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot
  const edge = (i: number) => new Wall(b, ...p[i], ...p[i + 1])
  const w = edge(3), center = w.len / 2, olive = 0x8b8973, brick = 0x813a2f
  const ring = [...p]
  const l = center - 1.41, r = center + 1.41
  ring.splice(4, 0, point(w, l, 0), point(w, l, -0.85), point(w, r, -0.85), point(w, r, 0))
  shell(b, parts, ring, 24.81, 34.66, olive)
  block(w, parts, center, 2.96, -0.11, 1.46, 28.19, 34.69, olive)
  for (const x of [l + 0.33, r - 0.33])
    block(w, parts, x, 0.02, 0.67, 1.71, 25.15, 26.46, brick)
  const left = edge(1), right = edge(5)
  const ends = [left, right].map((side, i) =>
    projection(side, parts, i ? side.len - 1.42 : 1.42, 2.84, 31.62, 34.66, olive))
  if (!near) return
  const porch = panel(w, 0, w.len, -0.85)
  entry(porch, center, 1.02, 2.27, ivory)
  for (const sign of [-1, 1]) windowPane(porch, center + sign, 26.14, 0.64, 1.96, 1, 0.057, ivory)
  driveway(porch, center, center, 1.63, 0xb5aa9d, 1.45)
  for (const [i, side] of [left, w, right].entries()) {
    const mid = side.len / 2, middle = i === 1
    const positions = middle ? [1.46, 4.31, 7.15, 12.79, 15.63, 18.48] : [i ? 1.61 : side.len - 1.61]
    const sections = middle ? [[0, l], [r, side.len]] : [[0, side.len]]
    for (const [a, end] of sections) {
      side.face('flat', brick, a, 25.14, end - a, 1.32, 0.016)
      side.ledge(ivory, (a + end) / 2, 28.84, end - a, 0.28, 0.126, 0.06)
    }
    for (const x of positions) {
      const y = b.at(...point(side, x, 0))
      paneled(side, x, 2.65, y, ivory, 0xe0dacc)
      windowPane(side, x, y + 1.43, 2.46, 0.41, 3, 0.134, ivory)
      driveway(side, x, x, middle ? 1.37 : 0.94, 0xb6aba1, 2.79)
    }
    for (const y of [29.36, 32.32]) {
      if (middle) for (const x of [2.11, 5.98, 13.96, 17.83])
        windowPane(side, x, y, x < 3 || x > 17 ? 2.47 : 1.84, 1.45, 3, 0.057, ivory)
      else {
        const bay = ends[i ? 1 : 0]
        const upper = y > 32
        windowPane(upper ? bay : side, upper ? bay.len / 2 : mid, y, 1.43, 1.46, 2, 0.058, ivory)
      }
    }
    side.ledge(ivory, mid, 34.65, side.len + 0.03, 0.18, 1.21, 0.48)
  }
  const flank = edge(6)
  flank.face('flat', brick, 0, 25.1, flank.len, 1.27, 0.029)
  for (const y of [29.32, 32.24]) {
    for (const x of [2.11, 4.42, 8.82]) windowPane(flank, x, y, 1.55, 1.62, 2, 0.056, ivory)
    balcony(panel(flank, 1.17, 5.29, 0), 4.12, y - 0.43, iron, false)
  }
}

export function santiago43East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, parts: Part[] = []
  if (id === apartments) {
    if (p.length !== 12 || p[0][0] !== -8875.41) return
    corner(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    if (id === chimney || id === white) stairs(b, lot, parts, h, near, access)
    else house(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
