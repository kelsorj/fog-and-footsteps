import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { garageArch, roomRoof } from './rowHouse'
import type { Access } from './portalSteps'
import { driveway } from './forestView'
import { pairedCap, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'
import { vicenteGalleries } from './vicenteGalleries'

const homes = new Map<string, PairHouse>([
  ['0151493', { anchor: -8944.26, count: 4, edge: 1, outline: 'plain', trim: 0xe0e6e6,
    paint: 0x98b2cd, roof: 'slope', eave: 32.59, peak: 33.31, door: -0.48, garage: 1.88, cut: 2, reach: 4.22,
    enamel: 0x91aecf, span: 2.5, width: 0.81, recess: 0 }],
  ['0151083', { anchor: -8935.96, count: 4, edge: 0, outline: 'plain', trim: 0x423a3a,
    paint: 0xe2b9ac, roof: 'slope', eave: 32.54, peak: 33.39, door: 8.88, garage: 1.82, cut: 2.37, reach: 4.35,
    enamel: 0x9d8c7b, span: 2.54, width: 1.78, recess: 0 }],
  ['0035760', { anchor: -8937.63, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xfdfbf5,
    paint: 0xabbacb, roof: 'hip', eave: 32.47, peak: 33.44, door: 1.81, garage: 5.98, cut: 6.84, reach: 5.15,
    enamel: 0xf3f3ec, span: 2.77, width: 1.25, recess: 0.16 }],
  ['0125711', { anchor: -8939.31, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf9f7ed,
    paint: 0xe3dec9, roof: 'flat', eave: 32.41, peak: 33.04, door: 1.78, garage: 5.69, cut: 6.04, reach: 6.29,
    enamel: 0xf1ece2, span: 2.66, width: 1.29, recess: 0.14 }],
  ['0101962', { anchor: -8940.99, count: 10, edge: 7, end: 0, outline: 'plain', project: 'left', trim: 0x5c4543,
    paint: 0xf2efe3, roof: 'gable', eave: 32.35, peak: 33.58, door: 1.82, garage: 5.68, cut: 6.72, reach: 6.54,
    enamel: 0xf4f2ed, span: 2.67, width: 1.29, recess: 0.74 }],
  ['0120641', { anchor: -8955.05, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe9ece3,
    paint: 0x98a67d, roof: 'flat', eave: 32.46, peak: 33.14, door: 1.74, garage: 5.67, cut: 5.67, reach: 7.29,
    enamel: 0xdbd5bc, span: 2.62, width: 1.32, recess: 0.12 }],
  ['0126955', { anchor: -8942.61, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xecece4,
    paint: 0xd4bda6, roof: 'hip', eave: 32.32, peak: 33.29, door: 1.85, garage: 5.71, cut: 5.58, reach: 7.03,
    enamel: 0x75817a, span: 2.61, width: 1.19, recess: 0.13 }],
  ['0121656', { anchor: -8943.38, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf3e8d8,
    paint: 0x987359, roof: 'flat', eave: 32.23, peak: 32.89, door: 1.95, garage: 5.81, cut: 6.57, reach: 6.56,
    enamel: 0xf3ead9, span: 2.72, width: 1.37, recess: 0.13 }],
  ['0127181', { anchor: -8944.12, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x343342,
    paint: 0xaf9b8d, roof: 'gable', eave: 32.17, peak: 33.46, door: 1.89, garage: 5.81, cut: 6.3, reach: 7.03,
    enamel: 0x2f2930, span: 2.62, width: 1.19, recess: 0.89 }],
  ['0121137', { anchor: -8944.91, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x735c4c,
    paint: 0xdfd5bb, roof: 'flat', eave: 32.04, peak: 32.69, door: 1.92, garage: 5.83, cut: 5.83, reach: 7.18,
    enamel: 0x664735, span: 2.63, width: 1.41, recess: 0.45 }],
  ['0126967', { anchor: -8945.9, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xe7e1dc,
    paint: 0xacaa85, roof: 'hip', eave: 31.95, peak: 32.88, door: 1.89, garage: 5.73, cut: 7.21, reach: 6.58,
    enamel: 0xc29c9b, span: 2.6, width: 1.19, recess: 0.12 }],
  ['0125869', { anchor: -8947.18, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf3f3ea,
    paint: 0xc18c3b, roof: 'flat', eave: 31.61, peak: 32.46, door: 1.74, garage: 5.86, cut: 7.44, reach: 6.4,
    enamel: 0x594132, span: 2.63, width: 2.09, recess: 0.91 }],
  ['0124157', { anchor: -8947.36, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0x704033,
    paint: 0xeee4b6, roof: 'gable', eave: 31.49, peak: 32.74, door: 1.97, garage: 5.81, cut: 6.93, reach: 6.48,
    enamel: 0x873d41, span: 2.63, width: 1.21, recess: 0.76 }],
  ['0038265', { anchor: -8948.09, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0x6a252a,
    paint: 0xaea17b, roof: 'flat', eave: 30.76, peak: 31.56, door: 1.91, garage: 5.76, cut: 5.49, reach: 7.2,
    enamel: 0x5d202b, span: 2.73, width: 1.33, recess: 0.47 }],
  ['0034815', { anchor: -8949.02, count: 13, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xe8e7dc,
    paint: 0xd0cdbd, roof: 'hip', eave: 30.04, peak: 31.03, door: 1.76, garage: 5.62, cut: 7.26, reach: 6.56,
    enamel: 0x4d6858, span: 2.69, width: 1.28, recess: 0.11 }],
  ['0037388', { anchor: -8949.93, count: 13, edge: 0, outline: 'plain', project: 'left', trim: 0xf6f5f1,
    paint: 0xb5aebb, roof: 'flat', eave: 29.16, peak: 29.91, door: 1.83, garage: 5.72, cut: 5.84, reach: 7.25,
    enamel: 0xf3eeeb, span: 2.65, width: 1.29, recess: 0.12 }],
  ['0052228', { anchor: -8949.87, count: 10, edge: 0, outline: 'plain', project: 'left', trim: 0xfcfcf5,
    paint: 0xe2dac5, roof: 'gable', eave: 28.48, peak: 29.82, door: 1.71, garage: 5.63, cut: 5.45, reach: 6.49,
    enamel: 0xb3a387, span: 2.63, width: 1.26, recess: 0.14 }],
  ['0106417', { anchor: -8961.62, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf5f0e4,
    paint: 0xa28a80, roof: 'flat', eave: 27.43, peak: 28.21, door: 1.87, garage: 5.62, cut: 5.29, reach: 5.56,
    enamel: 0x872d35, span: 2.72, width: 1.36, recess: 0.75 }],
])

const sky = '0151493', rose = '0151083', powder = '0035760', tree = '0125711'
const redwood = '0101962', olive = '0120641', tile = '0126955', cocoa = '0121656'
const charcoal = '0127181', hedge = '0121137', moss = '0126967', ochre = '0125869'
const lemon = '0124157', wine = '0038265', ivoryHip = '0034815', lilac = '0037388'
const straw = '0052228', end = '0106417', vicente = '0015009'

export const ulloa43WestSite = (id: string) => homes.has(id) || id === vicente

// The uphill pair both enter through gates in the space between the houses.
// Keep the lower windows on the street face and carry the fence to each gate.
function gated(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const blue = lot.id === sky, { p } = lot
  const w = new Wall(b, ...p[h.edge], ...p[h.edge + 1])
  const base = blue ? 0x737d8b : 0xd3a994
  const { door, width, paint, eave, trim, garage, span } = h
  shell(b, parts, p, lot.base - 0.7, 29.98, base)
  shell(b, parts, p, 29.98, eave, paint)
  roomRoof(w, parts, h, 'slope', blue ? 0x414957 : 0x7d6a5a, h.peak, 3.65)
  block(w, parts, door, width, 0, 0.13, 26.32, 29.29, blue ? 0x497062 : 0x655b58)
  const fence = blue ? 0x5c4940 : 0xd9a19b
  const start = blue ? -4.51 : -4.98, length = blue ? 3.64 : 5.01
  block(w, parts, start + length / 2, length, -0.09, 0.14, 26.18, 29.26, fence)
  if (!near) return
  const floor = b.at(...point(w, garage, 0))
  for (let i = 0; i < 12; i++) w.ledge(base, w.len / 2, 30.14 + i * 0.209, w.len, 0.022, 0.054, 0.038)
  for (let u = start; u < start + length; u += 0.31) w.ledge(fence, u, 28.11, 0.061, 2.37, 0.063, -0.064)
  gate(w, door, width, blue ? 0x66816e : 0xaca297, true)
  driveway(w, door, door, h.reach, 0xbab3a6, width)
  driveway(w, garage, h.cut, h.reach, 0xbab3a6, span + 0.28)
  if (blue) {
    paneled(w, garage, span, floor, 0x7989a5, h.enamel)
    for (let j = 0; j < 4; j++) for (let k = 0; k < 10; k++) {
      const x = garage + (k - 4.5) * 0.236
      for (const s of [-1, 1]) b.rod(0xdee6f4, w.pt(x + s * 0.094, floor + j * 0.55 + 0.1, 0.146),
        w.pt(x - s * 0.094, floor + j * 0.55 + 0.45, 0.146), 0.032)
    }
    for (const u of [3.86, 4.87, 5.64, 6.56, 7.23]) shrub(w, u, 1.18, 0.67)
    const side = new Wall(b, ...p[2], ...p[3])
    for (const u of [1.44, 4.31, 8.28]) windowPane(side, u, 30.74, 1.49, 1.51, 2, 0.056)
    windowPane(side, 1.47, 27.86, 1.44, 1.32, 2, 0.058)
  } else {
    w.face('flat', 0x342f30, garage - span / 2, floor, span, 2.26, 0.044)
    w.ledge(ivory, garage, floor + 2.26, span + 0.14, 0.11, 0.12, 0.086)
    for (let j = -3; j <= 3; j++) w.ledge(ivory, 5.69 + j * 0.25, floor + 1.45, 0.034, 1.5, 0.036, 0.166)
    w.ledge(0x953940, start + length / 2, floor + 0.08, length, 0.22, 0.16, -0.061)
  }
  windowPane(w, 5.69, floor + (blue ? 1.11 : 0.72), 1.95, blue ? 0.98 : 1.52, 2, 0.073)
  for (const u of [1.92, 6.93]) windowPane(w, u, 30.61, u < 3 ? 2.03 : 1.78, 1.58, 2, 0.069, trim)
}

function pair(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { paint, trim, eave, peak, door, width, garage, reach, span } = h
  const roof = id === tile ? 0x94402f : id === lemon ? 0x78574a : id === ivoryHip ? 0x596052 : 0x565555
  const accent = id === redwood ? 0x975e54 : paint
  const { w, l, r } = h.roof === 'hip' ? pairedCap(b, lot, parts, h, roof, true)
    : pairedRooms(b, lot, parts, h, roof, accent, 'hip')
  const x = w.len / 4, y = eave - 2.41
  if (id === lilac || id === straw || id === end || id === olive) {
    const top = peak + (id === end ? 0.23 : 0.41)
    block(w, parts, 2 * x - 0.22, 0.62, -0.39, 0.85, eave - 0.04, top, paint)
    const height = id === end ? 1.42 : 0.39
    w.ledge(iron, 2 * x - 0.22, top + height / 2, 0.27, height, 0.27, -0.78)
    w.ledge(iron, 2 * x - 0.22, top + height, 0.46, 0.11, 0.44, -0.78)
  }
  if (id === end) {
    const low = b.at(...point(w, 0.19, reach))
    block(w, parts, 0.17, 0.27, reach, reach, low - 0.56, low + 0.66, 0xa05641)
  }
  if (!near) return
  if (id === redwood) {
    r.face('flat', accent, 0, eave - 2.89, r.len, 2.89, 0.039)
    for (const face of [l, r]) for (let i = 0; i < 16; i++)
      face.ledge(0x794c46, i * 0.23 + 0.13, eave - 1.43, 0.029, 2.8, 0.055, 0.056)
  }
  const redPath = id === moss ? 0xa05c51 : 0xb5a792
  const direct = [redwood, charcoal, lemon, ochre, wine, end].includes(id)
  if (direct) {
    const recess = h.recess ?? 0
    const wall = panel(w, 0, w.len, -recess)
    const floor = b.at(...point(wall, door, 0))
    wall.face('flat', 0x443d39, door - width / 2, floor, width, 2.37, 0.054)
    wall.ledge(id === redwood ? 0x786e67 : 0x45322e, door, floor + 1.08, 0.93, 2.14, 0.067, 0.088)
    if (id === lemon) garageArch(w, door, width, eave - 5.24, paint)
    driveway(wall, door, door, reach + recess, redPath, width)
  } else pairEntry(w, h, [straw, ivoryHip, cocoa].includes(id) ? 'cross'
    : [powder, tree, lilac, moss].includes(id) ? 'round' : 'bars', redPath)
  const lights = [powder, charcoal, hedge, moss, ochre, lemon, wine].includes(id) ? 0 : 3
  const inside = id === charcoal ? 0xb7a698 : id === moss ? 0xbdac76 : id === ivoryHip ? 0xe1e2db
    : id === lemon || id === hedge || id === straw ? 0xe6d9c8 : id === wine ? 0x403b3a : h.enamel
  const ground = pairDrive(w, h, inside, lights)
  if (id === hedge || id === lemon) {
    w.face('flat', inside, garage - span / 2, ground, span, 2.17, 0.157)
    const n = id === hedge ? 4 : 2
    for (let j = 0; j <= n; j++) w.ledge(h.enamel, garage + span * (j / n - 0.5), ground + 1.11, 0.11, 2.22, 0.08, 0.201)
    for (const lift of [0.1, 1.53, 2.15]) w.ledge(h.enamel, garage, ground + lift, span, 0.11, 0.08, 0.201)
  }
  for (const face of [l, r]) {
    const color = id === lilac ? ivory : id === end ? 0x454550 : id === wine ? trim : paint
    if (h.roof === 'flat') {
      const top = peak - (face === r ? 0.28 : 0)
      face.ledge(color, x, top - 0.33, face.len, 0.11, 0.12, 0.073)
    }
    if (id === ochre) face.ledge(0xc7bbaa, x, eave - 1.19, 1.56, 3.32, 0.118, 0.063)
    if (face === l && [tile, powder, ivoryHip, olive].includes(id)) {
      for (const s of [-1, 1]) for (let k = 0; k < 7; k++)
        face.ledge(0xa59e92, x + s * 1.57, eave - 2.54 + k * 0.393, 0.49, 0.026, 0.062, 0.046)
    }
    const narrow = face === l && (id === end || id === lilac || id === straw)
    const broad = face === r && (id === straw || id === end || id === lilac)
    const wide = narrow ? 1.29 : broad ? 2.15 : 1.68
    const frame = [charcoal, hedge].includes(id) ? ivory : trim
    windowPane(face, x, y, wide, broad ? 1.93 : 1.71, broad || id === cocoa ? 3 : 2, 0.123, frame)
    if (id === hedge || id === charcoal || (id === cocoa && face === l) || (id === powder && face === r))
      shutters(face, y, wide, id === powder ? ivory : trim, true)
    if (id === cocoa) {
      for (let j = 1; j < 6; j++) face.ledge(ivory, x, y + 0.27 * j, wide, 0.029, 0.036, 0.19)
      for (let j = -2; j < 3; j++) face.ledge(ivory, x + j * 0.28, y + 0.85, 0.028, 1.72, 0.038, 0.19)
    }
    if (id === wine || broad) face.ledge(ivory, x, y + 0.48, wide - 0.14, 0.076, 0.071, 0.207)
    if (id === wine || id === lilac) face.ledge(color, x, eave - 2.85, face.len, 0.13, 0.21, 0.088)
  }
  if ([powder, redwood, hedge, olive, cocoa, lemon, wine].includes(id)) {
    for (const u of [0.59, 3.21]) shrub(w, u, 1.23, id === hedge ? 2.26 : id === cocoa ? 1.31 : 0.91)
    if (id === cocoa) for (const u of [0.41, 0.85, 1.49])
      b.solid('crown', 0x97353c, ...w.pt(u, ground + 1.52, 1.53), 0.62, 0.73, 0.88)
    if (id === wine) for (const u of [0.51, 3.59]) for (const d of [2.76, 4.32, 5.91]) shrub(w, u, d, 0.58)
  }
}

// The uphill end of the ground floor is open for parking. Keep the
// supporting post between the parking places out of the through paths.
function apartments(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot
  const west = new Wall(b, ...p[4], ...p[5])
  const side = new Wall(b, ...p[0], ...p[1]), wing = new Wall(b, ...p[2], ...p[3])
  const porch = panel(west, 0, 5.75, -1.29)
  const paint = 0xbdbcb3, first = 20.53, high = first + 2.74
  const inner = [point(west, 0, -1.29), point(west, 5.75, -1.29), point(west, 5.75, 0)]
  shell(b, parts, [...p.slice(0, 5), ...inner, point(west, 9.73, 0), point(west, 9.73, -6.56),
    point(west, west.len, -6.56), ...p.slice(6)], 17.05, high, paint)
  shell(b, parts, [...p.slice(0, 5), ...inner, ...p.slice(5)], high, 26.51, paint)
  block(porch, parts, 2.88, 5.79, 3.09, 3.14, 26.29, 26.64, paint)
  vicenteGalleries(porch, first, true, near, access)
  const balcony = 0xaaa99e
  const bay = projection(wing, parts, 1.43, 2.88, high, 26.56, balcony)
  const angle = new Wall(b, ...p[1], ...p[2])
  const turn = projection(angle, parts, angle.len / 2, angle.len + 0.41, high, 26.56, balcony)
  const south = projection(side, parts, side.len - 1.55, 3.14, high, 26.56, balcony)
  block(west, parts, 13.03, 0.19, -0.11, 0.19, 19.27, high, ivory)
  if (!near) return
  for (const u of [2.44, 6.87]) {
    const floor = b.at(...point(side, u, 0))
    paneled(side, u, 3.91, floor, 0x969186, 0xafafa5)
    driveway(side, u, u, 4.71, 0xbdb3a1, 4.22)
  }
  for (const u of [11.36, 14.53]) driveway(panel(west, 0, west.len, -6.56), u, u, 11.03, 0xb7afa3, 3.26)
  driveway(porch, 2.37, 2.72, 6.21, 0xb3ada7, 3.47)
  for (const y of [first + 0.77, high + 0.77]) {
    windowPane(side, 1.73, y, 1.95, 1.32, 2, 0.076)
    windowPane(side, 4.63, y, 2.35, 1.32, 2, 0.076)
    windowPane(wing, 5.49, y, 2.43, 1.51, 3, 0.067)
    windowPane(west, 7.83, y, 2.52, 1.56, 3, 0.067)
  }
  windowPane(wing, 1.48, first + 0.97, 2.32, 1.22, 2, 0.075)
  windowPane(angle, angle.len / 2, first + 0.97, 2.11, 1.22, 2, 0.074)
  for (const u of [11.23, 14.45]) windowPane(west, u, high + 0.59, 2.29, 1.57, 2, 0.081)
  for (const face of [bay, turn, south]) {
    for (let i = 0.1; i < face.len; i += 0.136)
      face.ledge(0x8e8b7c, i, high + 0.77, 0.034, 1.46, 0.053, 0.066)
    windowPane(face, face.len / 2, high + 1.44, face.len - 0.18, 1.15, 3, 0.082)
  }
  for (const x of [3.57, 6.77]) shrub(wing, x, 1.27, 1.36)
}

export function ulloa43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, parts: Part[] = []
  if (id === vicente) {
    if (p.length !== 11 || p[0][0] !== -8962.41) return
    apartments(b, lot, parts, near, access)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    if (id === sky || id === rose) gated(b, lot, parts, h, near)
    else pair(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
