import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, archedLight, bay, iron, ivory, panel, point, railing, roundel, shrub, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, projection, stoop } from './surveyDetails'
import { avenueSteps, gambrel, garageArch, roomRoof, streetShell } from './rowHouse'
import { pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'lincoln' | 'pediment' | 'garland' | 'green' | 'slate' | 'shingle' | 'greenBay' |
    'stone' | 'red' | 'grille' | 'blue' | 'vent' | 'taupe' | 'ochre' | 'twin' | 'tile' |
    'bow' | 'white' | 'swag' | 'siding' | 'irving'
}

const homes = new Map<string, Home>([
  ['0042897', { anchor: -8626.22, count: 10, edge: 2, outline: 'plain', style: 'lincoln', trim: 0xf4ecd6,
    paint: 0xe2ddb6, roof: 'flat', eave: 30.73, peak: 31.16, door: 12.58, garage: 14.93, cut: 14.93, reach: 9.48,
    enamel: 0xafbdd7, span: 3.06, width: 1.34, recess: 0 }],
  ['0127022', { anchor: -8623.48, count: 9, edge: 6, outline: 'plain', style: 'pediment', trim: 0xeae4d8,
    paint: 0xb9a68f, roof: 'gable', eave: 31.25, peak: 32.66, door: 1.48, garage: 4.06, cut: 4.3, reach: 8.3,
    enamel: 0x6e5041, span: 1.92, width: 1.34, recess: 0.59 }],
  ['0132831', { anchor: -8633.41, count: 17, edge: 2, end: 6, outline: 'plain', style: 'garland', trim: 0xf7efe3,
    paint: 0xddd6c8, roof: 'flat', eave: 31.86, peak: 32.23, door: 0, garage: 3.43, cut: 4.0, reach: 8.6,
    enamel: 0xd3c4b3, span: 2.5, width: 1.34, recess: 0 }],
  ['0129916', { anchor: -8635.32, count: 4, edge: 0, outline: 'plain', style: 'green', trim: 0x282d31,
    paint: 0x687358, roof: 'gable', eave: 31.44, peak: 32.86, door: 5.91, garage: 2.04, cut: 2.5, reach: 8.7,
    enamel: 0x4c5949, span: 2.58, width: 1.34, recess: 0.55 }],
  ['0068788', { anchor: -8636.05, count: 15, edge: 0, outline: 'plain', style: 'slate', trim: 0x5a6683,
    paint: 0xdbcbb3, roof: 'flat', eave: 32.69, peak: 33.19, door: 1.32, garage: 4.09, cut: 5.1, reach: 8.4,
    enamel: 0x5c657a, span: 2.16, width: 1.34, recess: 0 }],
  ['0138176', { anchor: -8637.48, count: 8, edge: 0, outline: 'plain', style: 'shingle', trim: 0xe6dfd0,
    paint: 0x929d84, roof: 'gable', eave: 30.73, peak: 34.39, door: 1.98, garage: 5.82, cut: 5.1, reach: 8.2,
    enamel: 0x545357, span: 2.87, width: 1.34, recess: 0 }],
  ['0156173', { anchor: -8638.45, count: 6, edge: 0, outline: 'plain', style: 'greenBay', trim: 0x515e74,
    paint: 0xcccda2, roof: 'gable', eave: 33.18, peak: 34.86, door: 0, garage: 2.75, cut: 2.6, reach: 8.1,
    enamel: 0xe5dcd1, span: 2.55, width: 1.34, recess: 0 }],
  ['0096892', { anchor: -8629.39, count: 10, edge: 8, outline: 'plain', style: 'stone', trim: 0x493d3c,
    paint: 0xb39c84, roof: 'flat', eave: 34.27, peak: 34.88, door: 0, garage: 3.03, cut: 3.7, reach: 8.0,
    enamel: 0x72352c, span: 2.98, width: 1.34, recess: 0 }],
  ['0148393', { anchor: -8639.42, count: 8, edge: 0, outline: 'plain', style: 'red', trim: 0x403838,
    paint: 0x9b5251, roof: 'gable', eave: 30.82, peak: 34.42, door: 5.73, garage: 2.35, cut: 2.7, reach: 8.8,
    enamel: 0xbbc2a6, span: 2.66, width: 1.34, recess: 0 }],
  ['0119437', { anchor: -8639.92, count: 6, edge: 0, outline: 'plain', style: 'grille', trim: 0xd9c9b5,
    paint: 0xe3dacf, roof: 'gable', eave: 31.86, peak: 33.71, door: 5.72, garage: 3.19, cut: 4.0, reach: 9.0,
    enamel: 0xe2d9c9, span: 2.83, width: 1.34, recess: 0 }],
  ['0064664', { anchor: -8640.7, count: 8, edge: 0, outline: 'plain', style: 'blue', trim: 0xece9da,
    paint: 0x5486c3, roof: 'gable', eave: 31.88, peak: 33.2, door: 5.67, garage: 3.24, cut: 3.8, reach: 9.0,
    enamel: 0xe2e3da, span: 2.88, width: 1.34, recess: 0 }],
  ['0111777', { anchor: -8640.94, count: 9, edge: 1, outline: 'plain', style: 'vent', trim: 0xf2ede5,
    paint: 0xd9d6cf, roof: 'gable', eave: 31.78, peak: 33.62, door: 5.96, garage: 2.96, cut: 3.1, reach: 9.1,
    enamel: 0xe3dfd3, span: 2.51, width: 1.34, recess: 0 }],
  ['0071503', { anchor: -8642.22, count: 11, edge: 0, end: 2, outline: 'plain', style: 'taupe', trim: 0xebe3d8,
    paint: 0xb4a793, roof: 'flat', eave: 31.77, peak: 32.21, door: 0.89, garage: 3.45, cut: 3.1, reach: 9.0,
    enamel: 0xe8e2da, span: 2.42, width: 1.34, recess: 0 }],
  ['0091802', { anchor: -8643.53, count: 9, edge: 0, outline: 'plain', style: 'ochre', trim: 0x793431,
    paint: 0xdcc28b, roof: 'flat', eave: 31.98, peak: 32.44, door: 1.35, garage: 5.16, cut: 5.2, reach: 8.55,
    enamel: 0x76312a, span: 2.4, width: 1.34, recess: 0.33 }],
  ['0053038', { anchor: -8628.0, count: 11, edge: 6, end: 10, outline: 'plain', style: 'twin', trim: 0x68342f,
    paint: 0xc5a68b, roof: 'gable', eave: 30.84, peak: 32.28, door: 1.21, garage: 5.84, cut: 6.3, reach: 9.2,
    enamel: 0x743229, span: 2.65, width: 1.34, recess: 0 }],
  ['0058334', { anchor: -8643.67, count: 11, edge: 0, end: 4, outline: 'plain', style: 'tile', trim: 0x6c2f32,
    paint: 0xf1eee7, roof: 'hip', eave: 31.46, peak: 32.28, door: 1.17, garage: 5.58, cut: 6.1, reach: 9.8,
    enamel: 0x963936, span: 2.34, width: 1.34, recess: 0 }],
  ['0064901', { anchor: -8628.83, count: 15, edge: 10, end: 12, outline: 'plain', style: 'bow', trim: 0xece5da,
    paint: 0xcfc6bc, roof: 'hip', eave: 32.24, peak: 33.18, door: 0, garage: 3.03, cut: 3.4, reach: 9.0,
    enamel: 0xe2dad1, span: 2.76, width: 1.34, recess: 0 }],
  ['0075740', { anchor: -8645.64, count: 8, edge: 0, outline: 'plain', style: 'white', trim: 0xe4dfd4,
    paint: 0xeee8dc, roof: 'flat', eave: 31.38, peak: 31.7, door: 5.94, garage: 2.28, cut: 2.5, reach: 9.37,
    enamel: 0xdbded2, span: 2.52, width: 1.34, recess: 0.36 }],
  ['0101331', { anchor: -8645.85, count: 13, edge: 2, end: 6, outline: 'plain', style: 'swag', trim: 0xf1ede2,
    paint: 0x747b8d, roof: 'flat', eave: 31.63, peak: 31.99, door: 0, garage: 3.44, cut: 3.2, reach: 8.7,
    enamel: 0xe9e8e0, span: 2.77, width: 1.34, recess: 0 }],
  ['0128444', { anchor: -8647.97, count: 4, edge: 0, outline: 'plain', style: 'siding', trim: 0x363338,
    paint: 0xbbbba8, roof: 'flat', eave: 31.9, peak: 32.33, door: 5.71, garage: 2.11, cut: 2.6, reach: 8.6,
    enamel: 0xb4b49d, span: 2.74, width: 1.34, recess: 0.44 }],
  ['0106409', { anchor: -8648.55, count: 13, edge: 1, outline: 'plain', style: 'irving', trim: 0x302f2d,
    paint: 0x75715f, roof: 'flat', eave: 31.82, peak: 32.21, door: 2.31, garage: 10.94, cut: 10.94, reach: 6.3,
    enamel: 0x989179, span: 4.02, width: 1.34, recess: 0.23 }],
])

const clay = 0x924e39
const gray = 0x514d48

// Match the small yard trees to the garden strips, leaving the
// recessed stair mouths and the double landing unobstructed.
const planting = new Map<string, [Point, number]>([
  // West side. The large crown is at the Irving end of the row.
  ['-8651.6,1758.7', [[-8652, 1754.27], 0.43]],
  ['-8658.2,1768.2', [[-8658.79, 1769.16], 0.32]],
  ['-8663,1814', [[-8661.85, 1814.6], 0.62]],
  ['-8665.4,1838', [[-8667.52, 1834.29], 0.27]],
  ['-8670,1882.2', [[-8668.11, 1881.07], 0.92]],
  // East side.
  ['-8637.9,1756.1', [[-8637.59, 1753.65], 0.42]],
  ['-8635.6,1785.8', [[-8640.43, 1777.11], 0.91]],
  ['-8637,1801', [[-8637.86, 1802.7], 0.36]],
  ['-8638.9,1815.9', [[-8643.81, 1814], 0.58]],
  ['-8637.8,1824.9', [[-8641.66, 1828.16], 0.34]],
  ['-8640.6,1838.7', [[-8643.2, 1840.84], 0.47]],
  ['-8649.5,1921.4', [[-8650.82, 1924.16], 0.26]],
])

export function lincoln43Tree(p: Point) {
  return planting.get(String(p))?.[0] ?? p
}

export function lincoln43Canopies(limits: Map<string, number>) {
  for (const [point, scale] of planting.values()) limits.set(String(point), scale)
}

function service(w: Wall, u: number, color: number, upperGlass = false) {
  const base = w.b.at(...point(w, u, 0))
  w.ledge(gray, u, base + 1.09, 0.94, 2.31, 0.04, 0.041)
  w.ledge(color, u, base + 1.1, 0.84, 2.22, 0.09, 0.073)
  if (upperGlass) windowPane(w, u, base + 1.12, 0.71, 0.91, 2, 0.14, color)
  w.ledge(iron, u + 0.29, base + 1.02, 0.065, 0.065, 0.09, 0.16)
}

// The garage faces 43rd at Lincoln, but wraps around the corner onto
// Irving at the other end of the block. Both have a second entrance.
function corner(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { eave, paint, trim } = h
  roomRoof(w, parts, h, 'flat')
  if (h.style === 'lincoln') {
    roomRoof(panel(w, 4.82, w.len, 0.27), parts, { ...h, eave: eave - 0.5 }, 'slope', gray, eave, 1.52)
    if (!near) return
    const front = new Wall(w.b, ...lot.p[1], ...lot.p[2])
    for (const x of [3.72, 7.13]) windowPane(front, x, 28.84, 1.42, 1.36, 2, 0.03, gray)
    service(front, 0.58, h.enamel)
    windowPane(front, 0.58, 27.24, 1.02, 0.59, 1, 0.04, ivory)
    driveway(front, 0.58, 0.58, 2.69, 0xb6aaa0, 1.24)
    for (const x of [2.14, 3.69, 5.46, 6.84]) shrub(front, x, 1.65, 1.04)
    for (const [x, width] of [[1.21, 1.54], [3.73, 1.48], [6.12, 1.55], [9.92, 2.23], [15.4, 1.56]])
      windowPane(w, x, x === 6.12 ? 28.96 : 28.04, width, x === 6.12 ? 0.85 : 1.66, 2, 0.044, x < 4 ? gray : trim)
    for (const x of [1.29, 5.37, 9.81]) {
      windowPane(w, x, 25.63, 0.84, 1.33, 1)
      shrub(w, x + 0.63, 2.66, 1.15)
    }
    service(w, h.door, h.enamel)
    pairDrive(w, h, 0x989dad, 3)
    return
  }
  block(w, parts, h.door, 1.7, 0.01, 0.36, eave - 3.19, eave, paint)
  const upper = projection(w, parts, 1.79, 3.46, eave - 3.36, h.peak, paint)
  if (!near) return
  const left = new Wall(w.b, ...lot.p[2], ...lot.p[3])
  const right = new Wall(w.b, ...lot.p[6], ...lot.p[7])
  for (const f of [upper, w, left, right]) {
    for (const y of [eave - 0.06, eave + 0.14]) f.ledge(trim, f.len / 2, y, f.len, 0.12, 0.17, 0.08)
    if (f !== upper) f.ledge(trim, f.len / 2, eave - 3.37, f.len, 0.19, 0.12, 0.048)
  }
  windowPane(upper, 1.73, 28.99, 2.41, 1.93, 3)
  windowPane(w, 6.15, 29.02, 1.43, 1.59, 2)
  w.ledge(trim, 5.23, 29.82, 0.33, 1.68, 0.07, 0.08)
  pairEntry(w, h, 'bars')
  for (const [x, width] of [[0.72, 0.83], [6.13, 1.4]]) {
    windowPane(w, x, 26.35, width, 1.01, 2)
    for (let j = -2; j <= 2; j++) w.ledge(iron, x + width * j / 6, 26.86, 0.023, 0.97, 0.04, 0.1)
  }
  windowPane(left, 1.04, 26.39, 1.33, 0.98, 2)
  for (const x of [1.26, 3.72, 5.57]) windowPane(left, x, 29.17, 1.47, 1.49, 2)
  service(new Wall(w.b, ...lot.p[4], ...lot.p[5]), 0.66, gray, true)
  pairDrive(right, { ...h, garage: 3.32, cut: 3.32 }, h.enamel, 0)
  windowPane(right, 6.42, 26.39, 0.82, 0.79, 1)
  windowPane(right, 2.26, 29.24, 1.47, 1.52, 2)
}

function backStair(w: Wall, lot: Building, h: Home, near: boolean, access?: Access) {
  const left = ['garland', 'swag', 'stone'].includes(h.style)
  const i = left ? h.edge - 2 : (h.end ?? h.edge + 1) + 1
  const landing = new Wall(w.b, ...lot.p[i], ...lot.p[i + 1])
  const floor = h.style === 'greenBay' || h.style === 'stone' ? 27.53 : 28.04
  const step = { ...h, door: landing.len / 2, width: landing.len - 0.05 }
  const front = left ? lot.p[h.edge] : lot.p[h.end ?? h.edge + 1]
  const back = lot.p[left ? i + 1 : i]
  const depth = Math.hypot(back[0] - front[0], back[1] - front[1])
  avenueSteps(landing, step, floor, 3.89, depth, near, access, left ? -1 : 1,
    h.style === 'garland' ? 0x943c34 : 0x96857d)
  if (!near) return
  windowPane(landing, step.door, floor + 0.81, Math.min(0.77, step.width), 1.18, 2, 0.071, h.trim)
  if (h.style === 'greenBay' || h.style === 'stone')
    windowPane(landing, step.door, floor + 3.53, 1.17, 1.16, 2, 0.066, h.trim)
}

function ornament(w: Wall, y: number) {
  const x = w.len / 2
  roundel(w, x, y, 0.14, 12, 0.06)
  for (const s of [-1, 1]) {
    w.b.rod(ivory, w.pt(x, y, 0.11), w.pt(x + s * 0.71, y + 0.17, 0.11), 0.049)
    w.ledge(ivory, x + s * 0.71, y, 0.08, 0.29, 0.104, 0.089)
  }
}

function bow(w: Wall, parts: Part[], u: number, span: number, bottom: number, top: number,
  paint: number, count = 3) {
  const stops = count === 3 ? [0, 0.21, 0.79, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1]
  const profile: Point[] = [[u - span / 2, -0.03]]
  for (const t of stops) profile.push([u + span * (t - 0.5), 0.38 + 0.53 * Math.sin(t * Math.PI)])
  profile.push([u + span / 2, -0.03])
  return bay(w, profile, bottom, top, paint, parts).slice(1, -1)
}

// Four taller houses in a row. The inner pair share a deep opening
// between two projecting rooms, flanked by two shingled gambrels.
function tall(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, paint, trim, eave, peak, garage, door } = h
  if (style === 'stone' || style === 'greenBay') {
    const stone = style === 'stone'
    backStair(w, lot, h, near, access)
    const center = w.len / 2
    const faces = stone ? [projection(w, parts, center, 3.1, 27.42, eave - 0.29, trim)]
      : bow(w, parts, center, 3.07, 27.38, 30.28, paint)
    roomRoof(w, parts, h, h.roof, gray)
    if (!stone) roomRoof(panel(w, 0.71, w.len - 0.71, 1.05), parts, { ...h, eave: 30.24 }, 'hip', gray, 30.75, 1.99)
    if (!near) return
    pairDrive(w, h, h.enamel, 2)
    if (!stone) service(w, 0.68, trim)
    for (const face of faces) {
      const u = face.len / 2
      windowPane(face, u, 27.9, face.len - 0.19, 1.95, stone ? 3 : 1, 0.048, stone ? ivory : trim)
      face.ledge(trim, u, 27.51, face.len, 0.18, 0.13, 0.07)
    }
    if (stone) {
      for (let j = 0; j < 10; j++) for (const u of [0.65, w.len - 0.63])
        w.ledge(j % 3 ? 0x694e43 : 0x876a5b, u, 25.11 + j * 0.24, 1.21, 0.21, 0.11, 0.068)
      windowPane(faces[0], 1.55, 31.1, 2.88, 1.8, 3, 0.04, ivory)
      faces[0].ledge(paint, 1.55, 30.48, 2.48, 0.52, 0.1, 0.06)
      ornament(faces[0], 30.46)
      w.ledge(trim, center, peak - 0.17, w.len + 0.15, 0.27, 0.64, 0.28)
    } else {
      windowPane(w, center, 31.1, 2.09, 1.44, 3, 0.05, ivory)
      shutters(w, 30.98, 2.08, trim, true)
    }
    return
  }
  const red = style === 'red'
  const face = panel(w, 0, w.len, 0.56)
  gambrel(face, parts, { ...h, paint: red ? 0xa2a87e : paint }, gray, 0.98)
  const room = projection(w, parts, garage, red ? 3.64 : 3.85, 27.44, eave, paint)
  const floor = red ? 27.61 : 27.55
  stoop(w, door, 1.52, floor, 3.89, near, access, red ? 0x8e4239 : 0xb1a290)
  if (!near) return
  pairDrive(w, h, h.enamel, red ? 1 : 0)
  driveway(w, door, door, h.reach, red ? 0xa29b91 : 0x924b3f, 1.71)
  w.ledge(red ? gray : 0x423942, door, floor + 1.14, 1.26, 2.28, 0.11, 0.073)
  windowPane(room, room.len / 2, 28.05, room.len - 0.61, 1.86, red ? 1 : 2, 0.024, trim)
  for (const s of [-1, 1]) {
    const x = door + s * 0.85
    w.ledge(paint, x, 29.04, 0.37, 3.01, 0.47, 0.41)
    w.ledge(trim, x, 30.36, 0.57, 0.23, 0.62, 0.41)
    const low = w.b.at(...point(w, x, 4.99))
    for (let j = 0; j < 16; j++) {
      const d = 1.1 + 3.89 * (j + 0.5) / 16
      w.ledge(iron, x, floor + (low - floor) * (j + 0.5) / 16 + 0.46, 0.03, 0.91, 0.04, d)
    }
    w.b.rod(iron, w.pt(x, floor + 0.92, 1.1), w.pt(x, low + 0.92, 4.99), 0.051)
  }
  const u = face.len / 2
  for (const dx of [-1.38, 1.38]) windowPane(face, u + dx, eave + 0.48, 0.79, 1.56, 1, 0.06, trim)
  if (red) {
    windowPane(face, u, eave + 0.48, 1.78, 1.56, 1, 0.06, trim)
    for (let j = 0; j < 13; j++) {
      const width = j < 10 ? w.len - j * 0.19 : (13 - j) * 1.44
      face.ledge(0x93996f, u, eave + 0.14 + j * 0.24, width, 0.024, 0.04, 0.01)
    }
  } else archedLight(face, u, eave + 0.41, 1.92, trim)
  face.ledge(gray, u, eave + 0.4, 4.02, 0.15, 0.32, 0.12)
}

function sideRooms(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, trim, garage, paint, eave, peak } = h
  const center = w.len / 2
  backStair(w, lot, h, near, access)
  const round = style === 'taupe' || style === 'bow'
  const signed = style === 'garland' || style === 'swag'
  const cap = panel(w, 0, w.len, round ? 0.88 : signed ? 0.61 : 0.12)
  roomRoof(cap, parts, h, h.roof, style === 'blue' ? paint : clay)
  const faces = round ? bow(w, parts, center, w.len - 0.83, eave - 3.37, eave, paint, style === 'bow' ? 5 : 3)
    : signed ? [projection(w, parts, center, w.len - 1.22, eave - 3.58, eave, paint)] : [w]
  if (!near) return
  const y = pairDrive(w, h, h.enamel, style === 'garland' ? 0 : 3)
  if (signed) {
    const room = faces[0]
    ornament(room, eave - 0.68)
    windowPane(room, room.len / 2, eave - 2.84, room.len - 1.12, 1.64, 4, 0.06, trim)
    cap.ledge(trim, center, peak - 0.12, w.len, 0.14, 0.34, 0.08)
    service(w, w.len - 0.66, h.enamel, true)
    if (style === 'garland') {
      windowPane(w, 0.72, y + 1.11, 0.94, 0.89, 2, 0.04, trim)
      for (const x of [-0.54, 0.54])
        w.b.rod(gray, w.pt(garage + x, y + 1.61, 0.17), w.pt(garage + x, y + 1.72, 0.17), 0.073)
    } else shrub(w, 0.61, 1.08, 1.82)
  } else if (round) {
    for (const face of faces) {
      const x = face.len / 2
      windowPane(face, x, eave - 2.64, face.len - 0.16, 1.76, face.len > 1.47 ? 2 : 1, 0.06, trim)
      face.ledge(trim, x, eave - 0.1, face.len, 0.09, 0.29, 0.13)
    }
    if (style === 'taupe') {
      service(w, 0.84, h.enamel, true)
      windowPane(w, 5.76, y + 1.36, 0.94, 0.77, 2)
    } else {
      garageArch(w, garage, h.span, y, paint)
      shrub(w, 0.74, 0.86, 1.91)
    }
  } else {
    windowPane(w, center, eave - 3.16, 3.55, 2.41, 4, 0.1, trim)
    railing(w, center, eave - 3.21, 3.66, 0.33, iron)
    garageArch(w, garage, h.span, y, paint)
    if (style === 'blue') shrub(w, 5.47, 1.63, 2.43)
  }
}

// The two tiled houses have a turn on the top landing. The door is
// next to the left bay and the last step lands in front of the bay.
function tiled(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, eave, paint, door, trim, peak, garage } = h
  const floor = 27.78, entrance = 3.27, white = style === 'tile'
  const right = white ? bow(w, parts, garage, 3.66, floor - 0.09, eave, paint)
    : [projection(w, parts, garage, 3.41, floor - 0.09, eave, paint)]
  const left = white ? bow(w, parts, 1.43, 2.45, floor - 0.05, eave - 0.44, paint)
    : [projection(w, parts, 1.41, 2.53, floor - 0.05, eave - 0.42, paint)]
  roomRoof(panel(w, white ? 3.67 : 4.01, w.len, 1), parts, h, h.roof, clay)
  roomRoof(panel(w, 0, 2.77, 0.94), parts, { ...h, eave: eave - 0.41 }, h.roof, clay, peak - 0.82, 3.54)
  block(w, parts, entrance, 1.24, 0.17, 2.34, eave, peak - 0.41, paint)
  roomRoof(panel(w, 2.63, 3.91, 0.24), parts, { ...h, eave: peak - 0.41 }, 'hip', clay, peak, 1.41)
  const depth = white ? 0.38 + 0.53 * Math.sin(0.21 * Math.PI) : 0.54
  stoop(panel(w, 0, w.len, depth), door, 1.58, floor, 3.89, near, access, 0x9b4337)
  const start = door + 0.79, end = entrance + 0.64, x = (start + end) / 2, length = depth + 1.1
  w.ledge(paint, x, floor - 0.13, end - start, 0.26, length, length / 2)
  if (access) access.colliders.push(access.walker.box(...w.pt(x, floor - 0.1, length / 2), end - start, 0.2, length, w.yaw))
  if (!near) return
  pairDrive(w, h, white ? ivory : h.enamel, white ? 0 : 2, white ? 0x984639 : 0xb7ab98)
  driveway(w, door, door, h.reach, 0x93433a, 1.57)
  railing(w, x, floor, end - start, length, trim)
  for (const side of [-1, 1]) {
    const u = door + side * 0.83, low = w.b.at(...point(w, u, 4.99))
    for (let j = 0; j < 16; j++) {
      const t = (j + 0.5) / 16
      const dy = (floor - low) * (1 - t) + 0.8 + 0.13 * Math.cos(2 * t * Math.PI)
      w.ledge(paint, u, low - 0.15 + dy / 2, 0.16, dy + 0.31, 0.25, length + 3.89 * t)
    }
  }
  arch(w, entrance, floor, 0.54, 1.99, 0.34, 0.06, trim, h.enamel)
  service(w, entrance, white ? ivory : 0x754337)
  for (const face of left) windowPane(face, face.len / 2, floor + 0.26, face.len * 0.84, 1.67, 1, 0.047, trim)
  for (const face of right) {
    if (white) archedLight(face, face.len / 2, floor + 0.33, face.len - 0.19, trim)
    else {
      windowPane(face, face.len / 2, floor + 0.19, 2.46, 2.16, 3, 0.047, trim)
      ornament(face, eave + 0.26)
    }
  }
  shrub(w, 2.49, 1.52, 1.16)
}

function inset(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { trim, paint, eave, door, garage } = h
  roomRoof(w, parts, h, 'gable', clay)
  const inner = panel(w, 0, w.len, -3.11)
  const floor = 27.86
  stoop(inner, door, 1.21, floor, 3.89, near, access, 0xa99986)
  block(w, parts, door, 1.45, 0.01, 3.21, 30.18, eave, paint)
  if (!near) return
  const base = pairDrive(w, h, h.enamel, 3)
  garageArch(w, garage, h.span, base, paint)
  driveway(inner, door, door, h.reach + 3.11, 0xb0a79c, 1.22)
  inner.ledge(iron, door, floor + 1.1, 1.19, 2.21, 0.06, 0.04)
  roundel(w, door, 30.53, 0.23, 16, 0.083)
  windowPane(w, 2.91, 28.03, 2.73, 2.48, 3, 0.058, trim)
  for (let i = 1; i < 7; i++) w.ledge(trim, 2.91, 28.03 + 0.35 * i, 2.65, 0.027, 0.049, 0.152)
  w.b.triangle('flat', iron, w.pt(3.02, 31.64, 0.045), w.pt(2.68, 31.33, 0.045), w.pt(3.36, 31.33, 0.045))
  for (let j = 0; j < 12; j++) {
    const a = Math.PI * j / 12, b = Math.PI * (j + 1) / 12
    const rim = (t: number, top: boolean) => w.pt(door + 0.72 * Math.cos(t), top ? 30.19 : 27.97 + 0.54 * Math.sin(t), 0.056)
    w.b.quad('flat', paint, rim(a, false), rim(a, true), rim(b, true), rim(b, false))
    w.b.rod(paint, rim(a, false), rim(b, false), 0.079)
  }
}

function alongside(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, door, garage, paint, trim, eave, peak, recess } = h
  const mid = w.len / 2
  if (recess) block(w, parts, door, h.width + 0.18, 0.025, recess + 0.05, eave - 3.03, eave, paint)
  if (style === 'pediment') {
    // The yard behind the Lincoln corner ends at a plank fence.
    const level = w.b.at(...point(w, -3.72, 5.36))
    block(w, parts, -3.78, 7.46, 5.39, 0.11, level - 0.45, level + 1.89, 0x76655a)
    if (near) for (let j = 0; j < 43; j++)
      w.ledge(j % 3 ? 0x907b69 : 0x807164, -0.15 - 0.172 * j, level + 0.87, 0.164, 2.1, 0.045, 5.394)
  }
  const rooms = [0, mid].map(x => {
    const projected = style === 'pediment' || (x && style !== 'ochre') || (!x && style === 'white')
    return projected ? projection(w, parts, x + mid / 2, mid, eave - 3.02, eave, paint) : panel(w, x, x + mid, 0)
  })
  if (style === 'green') {
    roomRoof(rooms[1], parts, h, 'gable', gray)
    roomRoof(rooms[0], parts, h, 'slope', gray, eave + 0.69)
  } else {
    const cap = panel(w, 0, w.len, style === 'ochre' ? 0 : 0.56)
    roomRoof(cap, parts, h, h.roof, style === 'pediment' ? paint : gray)
    if (style === 'pediment' || style === 'slate')
      block(cap, parts, mid, 2.58, -0.12, 0.29, eave, peak + 0.17, paint)
  }
  if (style === 'slate') {
    avenueSteps(w, { ...h, width: 1.77 }, 26.11, 1.43, 0, near, access, -1, 0x9a3836)
    if (near) {
      arch(w, door, 26.11, 0.74, 2.17, 0.29, 0.12, paint, iron)
      for (let j = -4; j <= 4; j++) w.ledge(ivory, door + j * 0.154, 27.17, 0.022, 2.16, 0.04, 0.21)
      for (const s of [-1, 1]) w.ledge(0x933638, door + s * 0.91, 25.68, 0.24, 1.43, 1.21, 0.61)
    }
  }
  if (!near) return
  if (style !== 'slate') pairEntry(w, { ...h, width: style === 'white' || style === 'ochre' ? 1.65 : 1.47 },
    style === 'white' ? 'cross' : style === 'ochre' ? 'round' : 'bars')
  if (style === 'ochre') {
    driveway(w, garage, h.cut, h.reach, 0xb4ada0, 2.91)
    const base = w.b.at(...point(w, garage, 0))
    arch(w, garage, base, 1.19, 2.04, 0.31, 0.043, paint, gray)
    for (const s of [-1, 1]) {
      const x = garage + s * 0.51
      w.ledge(trim, x, base + 1.02, 0.94, 2.04, 0.08, 0.109)
      windowPane(w, x, base + 1.22, 0.86, 0.77, 2, 0.166, h.paint)
    }
    for (const y of [peak - 0.14, eave - 0.32, eave - 2.81]) w.ledge(trim, mid, y, w.len, 0.16, 0.32, 0.12)
    for (let j = 0; j < 10; j++) w.ledge(trim, (j + 0.5) * w.len / 10, peak - 0.37, 0.13, 0.33, 0.51, 0.18)
  } else if (style === 'siding') {
    driveway(w, garage, h.cut, h.reach, 0xb6ada4, h.span + 0.2)
    const y = w.b.at(...point(w, garage, 0))
    w.ledge(gray, garage, y + 1.05, h.span + 0.14, 2.28, 0.034, 0.029)
    w.ledge(h.enamel, garage, y + 1.04, h.span, 2.14, 0.054, 0.079)
    w.ledge(iron, garage - 0.98, y + 1.17, 0.13, 0.07, 0.065, 0.124)
  } else pairDrive(w, h, style === 'slate' ? paint : h.enamel, style === 'pediment' ? 3 : 2)
  if (style === 'slate' || style === 'pediment') service(w, w.len - 0.69, paint)
  if (style === 'green') for (const x of [4.12, 7.17]) shrub(w, x, 1.34, 2.43)
  for (const [i, room] of rooms.entries()) {
    const u = room.len / 2
    const slim = i && (style === 'white' || style === 'green')
    if (style === 'slate' && !i) {
      room.ledge(trim, u, eave - 0.19, room.len, 0.16, 0.21, 0.07)
      continue
    }
    windowPane(room, u, eave - 2.38, slim ? 1.76 : room.len - 0.91, 1.74, slim ? 2 : 3, 0.071,
      style === 'ochre' || style === 'siding' ? trim : ivory)
    if (style === 'green' && i) shutters(room, eave - 2.39, 1.76, trim, true)
    if (style === 'slate') for (const y of [eave - 0.04, eave - 2.43])
      room.ledge(trim, u, y, room.len, 0.1, 0.14, 0.12)
    if (style === 'siding') for (let j = 0; j < 12; j++)
      room.ledge(0x9b9a8d, u, eave - j * 0.25, room.len, 0.018, 0.026, 0.014)
  }
}

export const lincoln43EastSite = (id: string) => homes.has(id)

export function lincoln43East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const home = homes.get(lot.id)
  if (!home || lot.p[0][0] !== home.anchor || lot.p.length !== home.count) return
  // The survey measures to the curb cut. End the aprons at the inner
  // sidewalk edge so the raised pavement does not extend into the road.
  const h = { ...home, reach: home.reach - 2.32 }
  const parts: Part[] = []
  const { style } = h
  // The vent house footprint already follows the middle of the old
  // stair. Replace that notch with one continuous recess to the landing.
  const w = style === 'vent'
    ? streetShell(b, { ...lot, p: [lot.p[1], lot.p[2], ...lot.p.slice(7)] }, parts, { ...h, edge: 0 }, 3.11)
    : streetShell(b, lot, parts, h)
  if (style === 'lincoln' || style === 'irving') corner(w, lot, parts, h, near)
  else if (['greenBay', 'stone', 'red', 'shingle'].includes(style)) tall(w, lot, parts, h, near, access)
  else if (['garland', 'swag', 'taupe', 'bow', 'grille', 'blue'].includes(style)) sideRooms(w, lot, parts, h, near, access)
  else if (style === 'twin' || style === 'tile') tiled(w, parts, h, near, access)
  else if (style === 'vent') inset(w, parts, h, near, access)
  else alongside(w, parts, h, near, access)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
