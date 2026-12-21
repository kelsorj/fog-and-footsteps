import { type Batch, type Building, Wall } from './geometry'
import { hip, iron, ivory, panel, point, railing, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { approach, saddle } from './escondido'
import { driveway } from './forestView'
import { rowHouse, roomRoof, type Front } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { shutters } from './yorbaRow'

type House = Front & {
  anchor: number
  count: number
  garage: number
  cut: number
  reach: number
  enamel: number
  roof: 'hip' | 'flat' | 'gable'
  shutter?: number
  balcony?: number
}

// Three homes assigned to the Yorba path have their doors on Sloat.
// On 41st the driveway openings stagger with the curve of the road.
const homes = new Map<string, House>([
  ['0082290', { anchor: -8786.02, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xd1b99a, eave: 26.25, peak: 27.04, roof: 'hip', door: 2.02, garage: 5.71, cut: 4.49, reach: 10.13, enamel: 0xe8d3b7 }],
  ['0088133', { anchor: -8781.67, count: 4, edge: 3, outline: 'plain', project: 'left',
    paint: 0x72695e, eave: 26.33, peak: 27.24, roof: 'hip', door: 1.95, garage: 5.7, cut: 5.27, reach: 9.87, enamel: 0x957e65, balcony: ivory }],
  ['0052368', { anchor: -8771.66, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xeddcc3, eave: 26.52, peak: 27.49, roof: 'hip', door: 1.98, recess: 0.85, garage: 5.6, cut: 4.04, reach: 9.87, enamel: 0x512924, balcony: ivory }],
  ['0082841', { anchor: -8783.56, count: 4, edge: 1, outline: 'plain', project: 'right',
    paint: 0xc39e79, eave: 26.76, peak: 28.38, roof: 'hip', door: 5.81, recess: 0.82, garage: 1.98, cut: 1.32, reach: 10.41, enamel: 0x5b392a }],
  ['0113128', { anchor: -8783.27, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0x8bbbd6, eave: 27.05, peak: 27.63, roof: 'flat', door: 5.61, garage: 1.95, cut: 1.99, reach: 10.28, enamel: 0x98c1d6, shutter: 0x5a7e98 }],
  ['0053965', { anchor: -8791.21, count: 6, edge: 0, outline: 'plain', project: 'right',
    paint: 0xb8a7cc, eave: 27.03, peak: 27.99, roof: 'gable', door: 5.68, garage: 1.91, cut: 2.34, reach: 9.35, enamel: 0xb8a7cc, shutter: 0xc9bcdb }],
  ['0107190', { anchor: -8775.67, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xe8e2d6, eave: 27.35, peak: 27.71, roof: 'flat', door: 5.8, recess: 1.04, garage: 2.01, cut: 3.17, reach: 8.78, enamel: 0xeae3d8, shutter: 0xd5c9ac }],
  ['0100655', { anchor: -8770.48, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0x886b57, eave: 27.44, peak: 28.45, roof: 'hip', door: 5.79, garage: 1.99, cut: 3.26, reach: 8.91, enamel: 0x5e3e31, shutter: 0x583e32 }],
  ['0112794', { anchor: -8769.96, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xa7b7d9, eave: 27.59, peak: 28.05, roof: 'flat', door: 5.66, garage: 2.13, cut: 2.86, reach: 8.27, enamel: 0xa0aed0 }],
  ['0102001', { anchor: -8767.66, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xe9e1cb, eave: 27.87, peak: 29.09, roof: 'gable', door: 5.86, recess: 0.75, garage: 2.16, cut: 1.87, reach: 7.34, enamel: 0xebdfc7, shutter: ivory }],
  ['0111011', { anchor: -8765.93, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0x6a706d, eave: 28.04, peak: 28.46, roof: 'flat', door: 5.91, garage: 2.09, cut: 2.34, reach: 7.92, enamel: 0xd8ded6, balcony: iron }],
  ['0108311', { anchor: -8764.39, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xccc2b6, eave: 28.09, peak: 28.59, roof: 'flat', door: 5.41, garage: 1.83, cut: 1.88, reach: 8.03, enamel: 0xc6b5a3, shutter: 0xbdb4aa }],
  ['0101344', { anchor: -8760.77, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xc6b894, eave: 28.21, peak: 28.69, roof: 'flat', door: 5.86, garage: 2.01, cut: 2.71, reach: 7.83, enamel: 0xe2d8ba }],
])

const north = new Map<string, House>([
  ['0144669', { anchor: -8755.07, count: 4, edge: 1, outline: 'plain', project: 'left',
    paint: 0xd0c6a5, eave: 30.61, peak: 31.99, roof: 'hip', door: 5.72, recess: 1.16, width: 2.23, garage: 2.08, cut: 2.54, reach: 5.68, enamel: 0xcdc5ad, balcony: iron }],
  ['0138450', { anchor: -8756.61, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xd3d0c8, eave: 30.47, peak: 31.05, roof: 'flat', door: 5.76, garage: 2.03, cut: 1.94, reach: 4.84, enamel: 0xc8bcae, balcony: ivory }],
  ['0145335', { anchor: -8757.4, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xc8a184, eave: 30.21, peak: 31.05, roof: 'flat', door: 5.82, garage: 2.25, cut: 1.65, reach: 5.83, enamel: 0xd2b792 }],
  ['0141549', { anchor: -8756.79, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xe4dac0, eave: 29.96, peak: 30.4, roof: 'flat', door: 5.89, garage: 2.12, cut: 1.19, reach: 6.4, enamel: 0xe2cfad }],
  ['0116060', { anchor: -8754.28, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xd5bd9f, eave: 29.93, peak: 30.37, roof: 'flat', door: 5.81, garage: 2.14, cut: 1.22, reach: 7.29, enamel: 0xd5c4ac }],
  ['0082488', { anchor: -8752.1, count: 8, edge: 2, outline: 'plain', project: 'left',
    paint: 0xb8846b, eave: 29.83, peak: 31.19, roof: 'hip', door: 5.88, garage: 2.07, cut: 1.81, reach: 7.36, enamel: 0x963e33 }],
  ['0092344', { anchor: -8754.52, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0x374160, eave: 29.47, peak: 30.88, roof: 'hip', door: 5.73, garage: 2.14, cut: 2.56, reach: 7.1, enamel: ivory, balcony: ivory }],
  ['0133041', { anchor: -8758.58, count: 6, edge: 1, outline: 'plain', project: 'left',
    paint: 0xd7d1cf, eave: 29.64, peak: 30.98, roof: 'gable', door: 5.61, recess: 1.03, width: 2.26, garage: 2.01, cut: 1.32, reach: 7.29, enamel: 0xc4bcae }],
  ['0107487', { anchor: -8759.29, count: 8, edge: 1, outline: 'plain', project: 'right',
    paint: 0xbae3a0, eave: 29.27, peak: 29.97, roof: 'flat', door: 5.66, garage: 2.05, cut: 2.58, reach: 7.46, enamel: 0xb8d497 }],
  ['0107260', { anchor: -8759.5, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xd6bca3, eave: 29.13, peak: 30.03, roof: 'hip', door: 5.87, recess: 1.18, width: 1.69, garage: 2.08, cut: 1.71, reach: 7.62, enamel: 0xd3b97e, shutter: 0xe1c978 }],
  ['0107921', { anchor: -8760.29, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0x79867b, eave: 28.94, peak: 29.4, roof: 'flat', door: 5.91, garage: 2.13, cut: 1.73, reach: 7.82, enamel: 0x918f7f }],
  ['0102801', { anchor: -8759.65, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xc27470, eave: 28.35, peak: 29.29, roof: 'hip', door: 5.75, recess: 0.97, garage: 2.09, cut: 1.96, reach: 7.68, enamel: 0xca7471, balcony: ivory }],
  ['0108300', { anchor: -8761.81, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xd7b99a, eave: 28.47, peak: 28.86, roof: 'flat', door: 5.83, garage: 2.14, cut: 2.32, reach: 7.69, enamel: 0x7e3332 }],
  ['0107714', { anchor: -8762.56, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xb8c9d0, eave: 28.36, peak: 29.19, roof: 'gable', door: 5.83, garage: 2.11, cut: 1.69, reach: 7.71, enamel: 0xc2cacc, shutter: 0x9eafb7 }],
])

export function fortyFirstSite(id: string) {
  return north.has(id) || id === '0088119' || homes.has(id) || id === '0027412'
}

function bungalow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot, blue = 0x78a6bb, tile = 0x955f45
  // The front faces 41st. The long side window and the entrance
  // around the corner face the boulevard, beyond the screened porch.
  const drive = new Wall(b, ...p[1], ...p[2]), room = new Wall(b, ...p[3], ...p[4])
  const side = new Wall(b, ...p[4], ...p[5]), rear = new Wall(b, ...p[5], ...p[6])
  const deck = 23.65
  shell(b, parts, p, lot.base - 0.92, deck, blue)
  for (const w of [drive, room]) {
    hip(w, w.len, 10.28, deck, 1.29, tile)
    parts.push(volume(w, w.len / 2, -5.14, w.len * 0.49, 3.8, deck, 24.94))
  }
  block(room, parts, 1.73, 0.73, -4.93, 0.84, deck, 25.67, blue)
  room.ledge(0x5e5550, 1.73, 25.68, 0.85, 0.16, 0.93, -5.37)
  if (!near) return
  // Two rows on the west-facing hip, inside its diagonal boundaries.
  for (let i = 0; i < 2; i++) {
    const corner = (x: number, v: number) => room.pt(x, deck + 0.048 + (v + 0.22) * 1.29 / (10.28 * 0.36 + 0.22), -v)
    const x = 2.12 + i * 2.08
    b.quad('flat', 0x363c48, corner(x, 0.44), corner(x + 2, 0.44), corner(x + 2, 1.76), corner(x, 1.76))
  }
  const y = b.at(...p[4])
  approach(drive, 2.51, 2.1, 7.44, 0x88abbd, 4.17)
  windowPane(room, 1.98, y + 0.86, 3.11, 1.68, 3, 0, 0x688b9b)
  windowPane(room, 6.12, y + 0.55, 4.04, 2.11, 5, 0, iron)
  windowPane(side, 1.22, y + 0.55, 2.26, 2.11, 3, 0, iron)
  gate(side, 2.96, 1.04, 0x6e503d, true)
  driveway(side, 2.96, 2.96, 6.62, 0xb4aa93, 1.12)
  windowPane(side, 4.66, y + 0.99, 1.72, 1.38, 2, 0, 0x688b9b)
  for (const x of [0.45, 1.32, 2.21, 3.14]) shrub(room, x, 0.85, 1.28)
  for (let j = 0; j < 6; j++) shrub(rear, 2.09, 1.16 + j * 1.24, j === 1 ? 2.46 : 1.83)
  const yard = new Wall(b, ...p[6], ...p[7])
  for (const x of [0.51, 1.87, 3.14]) shrub(yard, x, 1.03, 2.42)
  windowPane(yard, 1.83, y + 0.88, 1.08, 1.46, 2)
  const annex = new Wall(b, ...p[8], ...p[9])
  windowPane(annex, 1.74, y + 0.95, 1.39, 1.51, 2)
  gate(annex, 3.26, 1.01, 0x6d4435, true)
}

// Fence follows the bend from the garage to Sloat. Leave the walk
// opposite the side door clear, including at the lower detail level.
function garden(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[3], ...p[4]), side = new Wall(b, ...p[4], ...p[5])
  const a = point(front, 0.2, 0), corner = point(front, 0.2, 4.28)
  const bend = point(front, 7.94, 4.28), end = point(side, -1.7, 2.96)
  const gate = point(side, 2.24, 3.25)
  const chain = [a, corner, bend, end, gate, point(side, 3.72, 3.38), point(side, 13.73, 4.14)]
  for (let i = 1; i < chain.length; i++) {
    if (i === 5) continue
    const w = new Wall(b, ...chain[i - 1], ...chain[i]), floor = b.at(...point(w, w.len / 2, 0))
    parts.push(volume(w, w.len / 2, 0, w.len, 0.09, floor - 0.46, floor + 1.09))
    for (const h of [0.14, 1.01]) w.ledge(0xb0a48d, w.len / 2, floor + h, w.len, 0.051, 0.069)
    const count = Math.ceil(w.len / (near ? 0.15 : 1.26))
    for (let j = 0; j <= count; j++) {
      const u = w.len * j / count
      w.ledge(0x9c9683, u, floor + 0.47, 0.033, 1.26, 0.041)
    }
  }
  if (near) driveway(front, 4.11, 4.11, 4.27, 0x82804f, 7.65)
}

function planting(w: Wall, id: string, x: number, reach: number) {
  if (id === '0053965' || id === '0113128') {
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const u = x + s * 1.34, v = 0.66 + i * 0.94
      shrub(w, u, v, 0.69)
      const floor = w.b.at(...point(w, u, v))
      for (let j = 0; j < 4; j++) w.b.solid('crown', j % 2 ? 0xb74958 : 0x8d223d,
        ...w.pt(u + 0.28 * Math.sin(j + i), floor + 0.52 + j * 0.05, v + 0.21 * Math.cos(j)), 0.18, 0.17, 0.15)
    }
  } else if (id === '0102001') {
    for (const u of [3.06, 4.21]) for (let j = 0; j < 8; j++) shrub(w, u, 0.56 + j * 0.76, 0.54)
  } else if (id === '0082290' || id === '0088133' || id === '0112794' || id === '0052368') {
    for (const s of [-1, 1]) shrub(w, x + s * 1.33, reach * 0.18, id === '0082290' ? 0.61 : 1.19)
  }
}

function frontage(w: Wall, left: Wall, right: Wall, id: string, h: House) {
  const { garage, door, cut, reach, enamel, eave, paint, shutter, balcony, recess = 0 } = h
  const sloat = h.project === 'left', g = sloat ? right : left, a = sloat ? left : right
  const mid = a.len / 2, gx = g.len / 2
  const y = w.b.at(...point(w, door, -recess)), back = panel(w, 0, w.len, -recess)
  const corner = id === '0082841', porch = id === '0053965'
  approach(w, garage, cut, reach, enamel, 2.59, !['0100655', '0052368', '0082841'].includes(id))
  driveway(back, door, door, reach + recess - 0.47, corner || id === '0082290' ? 0xa44e3e : 0xb8ad98, 1.25)
  if (recess) {
    back.ledge(0x403630, door, y + 1.04, 1.27, 2.35, 0.105, 0.046)
    back.ledge(id === '0102001' ? 0x876954 : 0x554336, door, y + 1.03, 1, 2.21, 0.071, 0.1)
    back.ledge(0xc1a662, door + 0.39, y + 0.96, 0.074, 0.12, 0.11, 0.16)
  } else gate(w, door, id === '0082290' ? 1.63 : 1.24, iron, true)
  if (porch || id === '0102001' || id === '0113128') {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1])
      w.ledge(paint, door + s * (0.63 - 0.051 * i), y + 2.03 + 0.094 * i, 0.13 + 0.11 * i, 0.13, 0.16, 0.143)
  }
  const dark = id === '0101344' || id === '0107190' || sloat
  if (shutter) shutters(a, mid, eave - 2.4, 1.41, shutter, id === '0113128')
  else windowPane(a, mid, eave - 2.37, corner ? 1.87 : 1.34, 1.49, 2, 0, dark ? ivory : iron)
  windowPane(g, gx, eave - 2.48, sloat ? 1.97 : 2.21, 1.77, 3, 0, porch || id === '0112794' ? iron : ivory)
  if (balcony) {
    railing(g, gx, eave - 2.59, 2.39, 0.41, balcony)
    g.ledge(paint, gx, eave - 2.66, 2.52, 0.12, 0.54, 0.19)
    if (id === '0111011') railing(a, mid, eave - 2.43, 1.65, 0.29)
    if (id === '0088133') for (let j = 0; j < 5; j++) w.ledge(0xe9dbca, garage, y + 0.53 * j, 2.58, 0.083, 0.055, 0.089)
  }
  if (id === '0112794' || id === '0107190' || sloat) {
    for (let j = 0; j < 11; j++) a.ledge(paint, mid, eave - j * 0.264, a.len, 0.244, 0.034, 0)
  }
  if (id === '0082290') {
    for (let j = 0; j < 27; j++) for (const room of [a, g])
      room.ledge(j % 2 ? 0xb6997b : 0xe1c7a4, room.len / 2, eave - 0.105 * j, room.len, 0.031, 0.022, 0.012)
    for (const s of [-1, 1]) w.b.rod(ivory, w.pt(door - 0.6 * s, y + 0.39, 0.19), w.pt(door + 0.6 * s, y + 1.93, 0.19), 0.039)
  }
  if (id === '0108311' || id === '0112794') railing(g, gx, eave - 2.56, 2.17, 0.21)
  if (id === '0102001') a.ledge(0x485353, mid, eave - 2.61, 1.72, 0.068, 0.39, 0.13)
  if (id === '0101344') for (let k = -3; k <= 3; k++) a.ledge(0xb3a07e, mid + k * 0.28, eave - 1.18, 0.035, 3.23, 0.036, 0)
  if (id === '0082841') {
    for (const room of [g, a]) railing(room, room.len / 2, eave - 2.57, 2.11, 0.28, 0x64392e)
    for (const x of [0.36, 3.54]) {
      const begin = w.pt(x, y + 0.36, 0.11)
      const end = w.pt(x - 0.55, w.b.at(...point(w, x - 0.55, 7.11)) + 0.14, 7.11)
      w.b.rod(0x953e2f, begin, end, 0.24, 'matte', 'box')
    }
  }
  if (id === '0100655') w.ledge(0xb06c50, 3.91, y + 0.14, 1.64, 0.29, 0.43, 0.18)
  if (porch) {
    g.ledge(0x62493c, gx, eave - 2.68, 3.27, 0.14, 0.48, 0.21)
    for (let j = -4; j <= 4; j++) w.b.solid('crown', 0x405631, ...g.pt(gx + j * 0.34, eave - 2.59, 0.29), 0.54, 0.28, 0.54)
  }
  planting(w, id, door, reach)
}

// Wawona corner. The garage opens on the forward wall, the grille
// is one step back and the upper room extends over the driveway.
function wawona(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, w = new Wall(b, ...p[4], ...p[5]), entrance = new Wall(b, ...p[6], ...p[7])
  const white = 0xe0ded2, lower = 27.57, eave = 30.79
  const base = [...p.slice(0, 5), point(w, 1.01, 0), point(w, 1.01, -0.66),
    point(w, 3.89, -0.66), point(w, 3.89, 0), ...p.slice(5)]
  shell(b, parts, base, lot.base - 0.91, lower, white)
  const edge = point(w, 4.74, -1.16)
  shell(b, parts, [...p.slice(0, 4), point(w, 0, 0.48), point(w, 4.74, 0.48), edge, ...p.slice(7)], lower, eave, white)
  const room = panel(w, 0, 4.74, 0.48), small = new Wall(b, ...edge, ...p[7])
  room.ledge(white, 2.37, eave, 5.49, 0.18, 0.91, 0.33)
  if (!near) return
  for (let i = 0; i < 16; i++) room.ledge(0xcccac1, 2.37, lower + i * 0.2, room.len, 0.029, 0.04)
  windowPane(room, 2.15, 28.13, 3.64, 2.22, 3, 0, 0x877f73)
  windowPane(small, 1.76, 28.03, 2.76, 1.87, 3, 0, 0x877f73)
  const inset = panel(w, 0, w.len, -0.66), y = b.at(...point(inset, 2.45, 0))
  inset.ledge(0x211f23, 2.45, y + 0.98, 2.88, 2.59, 0.058, 0.04)
  inset.ledge(white, 2.45, y + 1.91, 2.87, 0.52, 0.081, 0.11)
  for (const u of [1.87, 3.01]) inset.ledge(iron, u, y + 1.93, 0.48, 0.22, 0.067, 0.17)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++)
    w.ledge((i + j) % 3 ? 0xb0a392 : 0x888881, 0.16 + i * 0.33, y + 0.35 * j, 0.32, 0.34, 0.07)
  driveway(inset, 2.45, 3.03, 5.84, 0xb1aa9c, 2.95)
  gate(entrance, 1.19, 2.25, iron, true)
  driveway(entrance, 1.19, 1.19, 6.17, 0xa99a87, 2.28)
  shrub(w, 4.64, 0.42, 1.02)
  shrub(w, 5.18, 0.82, 1.76)
}

function frontHip(w: Wall, parts: Part[], h: House, tile: number, peak: number) {
  hip(w, w.len, 3.09, h.eave, peak - h.eave, tile)
  parts.push(volume(w, w.len / 2, -1.18, 1.12, 1.26, h.eave, peak))
}

function northFront(w: Wall, left: Wall, right: Wall, id: string, h: House) {
  const { paint, door, garage, eave, reach, recess = 0, width = 1.36, shutter } = h
  const dark = id === '0144669' || id === '0141549', burgundy = id === '0082488'
  const blue = id === '0092344', pink = id === '0102801', sage = id === '0107921'
  const tan = id === '0145335', wide = tan || blue || burgundy || id === '0141549' || id === '0138450'
  const back = panel(w, 0, w.len, -recess), y = w.b.at(...point(back, door, 0))
  const x = left.len / 2, u = right.len / 2, trim = dark ? 0x38343d : burgundy ? 0x732d28 : ivory
  approach(w, garage, h.cut, reach, h.enamel, blue || id === '0141549' ? 2.32 : 2.64, !blue)
  if (blue) {
    const base = w.b.at(...point(w, garage, 0))
    for (const side of [1, -1]) {
      const mid = garage + side * 0.48
      for (let j = -2; j <= 2; j++) w.ledge(0x2f2e37, mid + 0.16 * j,
        base + 1.92 - 0.017 * j * j, 0.15, 0.21 - 0.032 * j * j, 0.051, 0.135)
    }
    left.ledge(ivory, left.len, eave, w.len, 0.16, 0.24, 0.059)
  }
  if (pink || tan || dark || sage || id === '0107714') {
    const color = tan ? 0x4b2c2c : pink || sage ? ivory : 0x686f74
    const y0 = w.b.at(...point(w, garage, 0))
    for (let i = 0; i <= 5; i++) w.ledge(color, garage, y0 + i * 0.44, 2.64, 0.055, 0.04, 0.144)
    for (const i of [-1, 1]) w.ledge(color, garage + i * 0.44, y0 + 1.1, 0.046, 2.21, 0.048, 0.14)
  }
  driveway(back, door, door, reach + recess - 0.39, pink ? 0xab6654 : 0xbfb5a8, wide ? 2.19 : 1.46)
  if (recess) {
    back.ledge(0x383337, door, y + 1.01, width, 2.61, 0.07, 0.04)
    const pos = door - (width - 1.16) / 2
    back.ledge(pink ? 0x6e3942 : 0x715443, pos, y + 1.06, 1.04, 2.2, 0.061, 0.09)
    back.ledge(0xd2b66e, pos + 0.38, y + 0.96, 0.09, 0.11, 0.074, 0.14)
    if (width > 2) windowPane(back, door + 0.57, y + 0.19, 0.92, 1.9, 2, 0.115)
  } else {
    const span = wide ? 2.14 : id === '0116060' ? 1.68 : 1.26
    gate(w, door, span, iron, true)
    if (wide || sage || id === '0116060') for (let i = 0; i < 6; i++) {
      const a = door + (i - 2.5) * span / 6
      if (burgundy || blue || sage) w.ledge(0x857975, door, y + 0.39 * i, span, 0.037, 0.052, 0.167)
      else w.b.rod(0x938d87, w.pt(a - 0.16, y, 0.17), w.pt(a + 0.16, y + 2.26, 0.17), 0.046)
    }
  }
  if (blue || tan || pink || ['0107714', '0107487', '0133041', '0108300'].includes(id)) {
    if (recess) w.ledge(paint, door, (y + 2.35 + eave - 3.01) / 2, width + 0.035, eave - 3.01 - y - 2.35, 0.24, -0.096)
    const half = (recess ? width : wide ? 2.14 : 1.26) / 2
    for (const sign of [-1, 1]) for (let j = 0; j < 4; j++)
      w.ledge(paint, door + sign * half * (1 - 0.102 * j), y + 2.04 + 0.088 * j,
        0.08 + half * j * 0.215, 0.12, 0.25, recess ? -0.091 : 0.085)
  }
  const wideGlass = h.project === 'left'
  windowPane(left, x, eave - 2.52, wideGlass ? 2.91 : 2.16, wideGlass ? 1.94 : 1.76, 3, 0, trim)
  if (shutter) {
    shutters(right, u, eave - 2.36, 1.33, shutter, id === '0107260')
    if (id === '0107714') for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
      right.ledge(0xd3dbd7, u + s * 0.92, eave - 2.14 + 0.59 * i, 0.47, 0.26, 0.049, 0.15)
  } else windowPane(right, u, eave - 2.33, wideGlass ? 2.07 : 1.39, 1.58, 2, 0, trim)
  if (h.balcony || tan || burgundy) {
    const room = pink || burgundy ? left : right
    railing(room, room.len / 2, eave - 2.59, burgundy ? 2.95 : 2.51, tan ? 0.16 : 0.45, h.balcony || (tan ? 0x6c4136 : trim))
    room.ledge(blue ? ivory : paint, room.len / 2, eave - 2.68, room.len, 0.139, 0.59, 0.22)
  }
  if (tan || id === '0138450' || blue || id === '0144669') {
    const cap = tan ? 0x602c34 : id === '0144669' ? 0x6b8182 : ivory
    if (tan || id === '0138450') {
      left.ledge(cap, x, h.peak - 0.05, left.len + 0.13, 0.14, tan ? 0.26 : 0.97, 0.17)
      if (tan) right.ledge(cap, u, eave + (h.peak - eave) * 0.47 - 0.04, right.len, 0.14, 0.23, 0.08)
    } else {
      for (const room of [left, right]) room.ledge(cap, room.len / 2, eave - 2.87, room.len, 0.21, 0.68, 0.23)
    }
  }
  if (id === '0138450' || id === '0116060')
    for (let j = 0; j < 16; j++) left.ledge(0xb6ac99, x, eave - j * 0.186, left.len, 0.02, 0.033)
  if (sage) {
    for (let j = -7; j <= 7; j++) right.ledge(0x5e6f61, u + j * 0.24, eave - 1.27, 0.019, 3.34, 0.055)
    for (let j = -4; j <= 4; j++) right.ledge(ivory, u, eave - 1.55 + j * 0.16, 1.42, 0.027, 0.04, 0.12)
  }
  if (pink) {
    for (const s of [1, -1]) {
      driveway(w, garage + s * 1.69, h.cut + s * 1.69, reach - 0.08, 0x6f8042, 0.54)
      for (let i = 0; i < 5; i++) right.ledge(ivory, u + s * 0.83, eave - 2.22 + i * 0.35, i % 2 ? 0.34 : 0.22, 0.32, 0.131, 0.08)
    }
  }
  if (id === '0107260') {
    shrub(w, 0.47, 0.86, 2.13)
    shrub(w, 3.85, 1.24, 1.37)
  }
  if (['0144669', '0133041', '0116060', '0107714', '0092344', '0082488', '0102801'].includes(id)) {
    const purple = id === '0133041'
    for (const u of [0.45, 3.97]) {
      w.ledge(0x9d503c, u, y + 0.08, 0.93, 0.28, 0.93, 0.6)
      shrub(w, u, 0.61, purple ? 1.21 : 0.84)
      if (purple || id === '0116060') for (let j = 0; j < 7; j++)
        w.b.solid('crown', purple ? 0xb560a2 : 0xd05567, ...w.pt(u + 0.35 * Math.cos(j),
          y + (purple ? 0.83 : 0.48) + j * 0.05, 0.88 + 0.22 * Math.sin(j)), 0.21, 0.17, 0.17)
    }
  }
}

export function fortyFirst(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, parts: Part[] = []
  if (id === '0088119' && p.length === 10 && p[0][0] === -8750.3) {
    wawona(b, lot, parts, near)
  } else if (north.has(id)) {
    const h = north.get(id)!
    if (p.length !== h.count || p[0][0] !== h.anchor) return
    const { wall, left, right } = rowHouse(b, lot, parts, h)
    const tile = id === '0082488' || id === '0092344' || id === '0102801' ? 0x8c4f38 : 0x514c4b
    if (id === '0144669' || id === '0092344') {
      const wide = panel(wall, 0, wall.len, 0.54)
      if (id === '0092344') saddle(wide, parts, h.eave, h.peak, 2.55, tile, h.paint, true)
      else {
        hip(wide, wide.len, 4.7, h.eave, h.peak - h.eave, tile)
        parts.push(volume(wide, wide.len / 2, -1.52, 2.41, 1.6, h.eave, h.peak))
      }
    } else {
      const projectsLeft = h.project === 'left'
      const main = projectsLeft ? left : right, other = projectsLeft ? right : left
      if (h.roof !== 'hip') roomRoof(main, parts, h, h.roof, tile)
      else frontHip(main, parts, h, tile, h.peak)
      if (h.roof === 'flat') roomRoof(other, parts, h, 'flat', tile, h.eave + (h.peak - h.eave) * 0.47)
      else if (projectsLeft) saddle(other, parts, h.eave, h.eave + 0.83, 2.34, tile, h.paint, true)
      else frontHip(other, parts, h, tile, h.peak - (h.roof === 'gable' ? 0.28 : 0.04))
    }
    if (id === '0107921') for (let j = 0; j < 5; j++)
      block(right, parts, 0.26 + 0.823 * j, 0.42, 0, 0.41, h.peak, h.peak + 0.26, h.paint)
    if (['0107260', '0102801', '0107714', '0107487'].includes(id)) {
      block(wall, parts, 3.83, 0.61, -0.71, 0.85, h.eave, h.peak + 0.39, h.paint)
      wall.ledge(0x6b6862, 3.83, h.peak + 0.41, 0.74, 0.086, 1, -1.12)
    }
    if (near) northFront(wall, left, right, id, h)
  } else if (id === '0027412' && p.length === 10 && p[0][0] === -8796.37) {
    bungalow(b, lot, parts, near)
    garden(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p[0][0] !== h.anchor || p.length !== h.count) return
    const { wall, left, right } = rowHouse(b, lot, parts, h)
    const sloat = h.project === 'left'
    const tile = id === '0082841' || id === '0052368' ? 0x874b35 : 0x524b47
    if (sloat || id === '0082841') {
      hip(panel(wall, 0, wall.len, 0.56), wall.len, 6.24, h.eave, h.peak - h.eave, tile)
      parts.push(volume(wall, wall.len / 2, -1.7, 1.25, 1.7, h.eave, h.peak))
    } else {
      if (id === '0100655') {
        for (const room of [left, right]) {
          hip(room, room.len, 4.72, h.eave, h.peak - h.eave, tile)
          parts.push(volume(room, room.len / 2, -1.7, 0.86, 1.12, h.eave, h.peak))
        }
      } else {
        roomRoof(right, parts, h, h.roof, tile)
        roomRoof(left, parts, h, h.roof === 'flat' && id !== '0108311' ? 'flat' : 'hip', tile,
          h.eave + Math.min(h.peak - h.eave, h.roof === 'flat' ? 0.23 : 0.73))
      }
      if (id !== '0111011') {
        wall.ledge(h.paint, 3.78, h.eave + 0.49, 0.64, 1.23, 0.87, -1.57)
        wall.ledge(tile, 3.78, h.eave + 1.14, 0.62, 0.15, 0.71, -1.57)
      }
    }
    if (near) frontage(wall, left, right, id, h)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
