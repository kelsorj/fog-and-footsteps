import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, projection, stoop } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, transverseFlight } from './rowHouse'
import { fanlights, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { pickets } from './escondido'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0112450', { anchor: -8708.74, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x2c2628,
    paint: 0xb09a66, roof: 'hip', eave: 32.97, peak: 33.83, door: 5.95, garage: 2.05, cut: 1.16, reach: 4.74,
    enamel: 0x644b3e, span: 2.56, width: 2.14, recess: 0.44 }],
  ['0113227', { anchor: -8708.59, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x873e3b,
    paint: 0xda978d, roof: 'hip', eave: 32.89, peak: 34.42, door: 5.67, garage: 1.99, cut: 0.6, reach: 6.3,
    enamel: 0x893e3c, span: 2.54, width: 1.76, recess: 0.45 }],
  ['0106660', { anchor: -8708.56, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe8e4dd,
    paint: 0xe1d5ba, roof: 'hip', eave: 32.64, peak: 33.45, door: 5.61, garage: 1.91, cut: 1.67, reach: 7.18,
    enamel: 0xac8e61, span: 2.52, width: 1.74, recess: 0.47 }],
  ['0123616', { anchor: -8709.39, count: 4, edge: 2, gambrel: true, outline: 'plain', project: 'left', trim: 0x302f3b,
    paint: 0x878581, roof: 'gable', eave: 32.53, peak: 34.05, door: 5.44, garage: 1.87, cut: 1.25, reach: 7.23,
    enamel: 0x85817c, span: 2.5, width: 1.68, recess: 0.56 }],
  ['0081878', { anchor: -8707.77, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf0efe9,
    paint: 0xe2cfc0, roof: 'gable', eave: 32.44, peak: 33.7, door: 5.8, garage: 1.91, cut: 1.61, reach: 7.32,
    enamel: 0xbca28c, span: 2.53, width: 1.38, recess: 0.52 }],
  ['0115005', { anchor: -8710.95, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xefebe7,
    paint: 0xd3c8b7, roof: 'hip', eave: 32.3, peak: 33.39, door: 5.61, garage: 1.91, cut: 1.14, reach: 7.25,
    enamel: 0x887f71, span: 2.55, width: 1.47, recess: 0.41 }],
  ['0087567', { anchor: -8711.79, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x8f413d,
    paint: 0xcc8f88, roof: 'gable', eave: 32.27, peak: 33.39, door: 5.74, garage: 1.87, cut: 1.78, reach: 7.31,
    enamel: 0x8f4747, span: 2.49, width: 1.73, recess: 0.5 }],
  ['0116354', { anchor: -8712.52, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x4f85b0,
    paint: 0xe1e3e1, roof: 'hip', eave: 32.19, peak: 33.04, door: 5.72, garage: 1.94, cut: 1.98, reach: 7.33,
    enamel: 0x487aa6, span: 2.51, width: 1.71, recess: 0.49 }],
  ['0119161', { anchor: -8713.27, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x353339,
    paint: 0xd9b169, roof: 'hip', eave: 32.02, peak: 33.38, door: 5.6, garage: 1.93, cut: 1.14, reach: 6.55,
    enamel: 0xdcd1af, span: 2.5, width: 1.83, recess: 0.52 }],
  ['0111522', { anchor: -8727.78, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf1edeb,
    paint: 0xac9071, roof: 'hip', eave: 31.92, peak: 33.07, door: 5.75, garage: 1.94, cut: 1.86, reach: 7.24,
    enamel: 0x75513e, span: 2.49, width: 1.87, recess: 0.41 }],
  ['0080629', { anchor: -8718.55, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf1ebe5,
    paint: 0xba8b7e, roof: 'hip', eave: 31.25, peak: 32.66, door: 5.78, garage: 1.88, cut: 2.78, reach: 7.49,
    enamel: 0xf0e6db, span: 2.49, width: 1.68, recess: 1.28 }],
  ['0108751', { anchor: -8719.33, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe2d6ca,
    paint: 0xd5c1ba, roof: 'flat', eave: 31.1, peak: 31.93, door: 1.82, garage: 5.73, cut: 4.47, reach: 7.06,
    enamel: 0x8e3c43, span: 2.51, width: 1.73, recess: 0.56 }],
  ['0128675', { anchor: -8721.79, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xecebe2,
    paint: 0xb7b9b5, roof: 'gable', eave: 30.98, peak: 32.26, door: 1.88, garage: 5.71, cut: 6.19, reach: 7.08,
    enamel: 0xdeddd1, span: 2.52, width: 2.05, recess: 0.62 }],
  ['0132520', { anchor: -8722.63, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf0ede4,
    paint: 0xd9c99f, roof: 'flat', eave: 30.81, peak: 31.62, door: 1.92, garage: 5.62, cut: 6.17, reach: 7.2,
    enamel: 0xece9dc, span: 2.54, width: 1.82, recess: 0.64 }],
])

const shop = '0019284', hall = '0004474', corner = '0127076'
const gold = '0112450', rose = '0113227', oat = '0106660', gray = '0123616', arch = '0081878'
const cream = '0115005', coral = '0087567', blue = '0116354', yellow = '0119161', tan = '0111522'
const peach = '0080629', brick = '0108751', vent = '0128675', stucco = '0132520'

// Along 43rd the shop has just one service door, a low enclosure and
// three high lights. The principal glazing wraps the Lawton corner.
function lawton(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p, id } = lot
  if (id === shop) {
    const w = new Wall(b, ...p[3], ...p[0]), front = new Wall(b, ...p[2], ...p[3])
    shell(b, parts, p, lot.base - 1, 31.99, 0x414653)
    const wood = 0x976147
    block(w, parts, 10.38, 4.53, 1.88, 0.13, 27.05, 28.56, wood)
    block(w, parts, 12.59, 0.11, 1.81, 1.75, 27.05, 28.56, wood)
    if (!near) return
    for (const face of [w, front]) face.ledge(ivory, face.len / 2, 31.95, face.len, 0.12, 0.21)
    for (let j = 0; j < 25; j++) w.ledge(0x714331, 8.19 + j * 0.18, 27.99, 0.02, 1.1, 0.033, 1.89)
    for (const x of [5.12, 7.12, 9.12]) windowPane(w, x, 30.44, 0.93, 0.46, 1, 0.062, ivory)
    w.ledge(0x30333b, 10.19, 28.81, 1.91, 2.48, 0.11, 0.071)
    w.ledge(ivory, 13.09, 28.6, 1.03, 2.36, 0.12, 0.071)
    w.ledge(iron, 13.09, 28.55, 0.89, 2.26, 0.12, 0.142)
    for (const [x, width] of [[2.38, 4.3], [7.14, 4.87], [13.14, 3.93]]) {
      windowPane(front, x, 28.09, width, 2.68, 4, 0.07, ivory)
      front.ledge(ivory, x, 30.03, width, 0.094, 0.11, 0.15)
    }
    windowPane(front, 10.37, 27.54, 1.29, 3.22, 1, 0.06, ivory)
    windowPane(w, 1.19, 28.09, 2.18, 2.68, 2, 0.07, ivory)
    w.ledge(ivory, 1.19, 30.03, 2.18, 0.094, 0.11, 0.15)
    return
  }

  // Cut the stair into the middle of the long side of the L-shaped hall.
  const w = new Wall(b, ...p[3], ...p[4]), x = 8.69, paint = 0xbdaa7c
  const at = panel(w, 0, w.len, -2.67), y = 28.23
  shell(b, parts, [...p.slice(0, 4), point(w, x - 1.4, 0), point(at, x - 1.4, 0),
    point(at, x + 1.4, 0), point(w, x + 1.4, 0), ...p.slice(4)], lot.base - 1, 33.82, paint)
  block(w, parts, x, 2.93, 0.04, 2.81, 30.64, 33.82, paint)
  stoop(at, x, 2.77, y, 1.62, near, access, 0x886a5f)
  if (!near) return
  for (const [u, v] of [[3.71, 29.12], [3.71, 32.06], [12.59, 32.06]]) {
    windowPane(w, u, v - 0.63, 1.31, 1.27, 2, 0.065, iron)
    w.ledge(iron, u, v, 1.34, 0.067, 0.063, 0.159)
  }
  for (const side of [-1, 1]) {
    const u = x + side * 1.29
    at.ledge(ivory, x + side * 0.45, y + 1.06, 0.87, 2.11, 0.071, 0.043)
    windowPane(at, x + side * 0.23, y + 0.96, 0.21, 0.84, 1, 0.12, iron)
    b.rod(iron, at.pt(u, y + 0.94, 1.1), at.pt(u, 28.15, 2.86), 0.054)
    const panelX = 1.33 + side * 0.59
    w.ledge(0x735f45, panelX, 28.29, 1.16, 1.96, 0.07, 0.069)
    for (const base of [27.55, 28.61]) for (let j = 0; j < 4; j++)
      w.ledge(iron, panelX, base + 0.082 * j, 0.61, 0.04, 0.043, 0.13)
  }
}

function pair(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot
  const { eave, door, garage, paint, trim, enamel, span } = h
  const tile = [rose, yellow, peach, arch].includes(id) ? 0x7d4b3e : [gray, cream, vent].includes(id) ? 0x413f46 : 0x645650
  const { w, l, r } = pairedRooms(b, lot, parts, h, tile)
  if (!near) return
  const paved = id === gold || id === yellow ? 0x9c473c : 0xb6a899
  const lights = [oat, blue].includes(id) ? 2 : [yellow, peach, brick].includes(id) ? 3 : 0
  const infill = [gold, tan].includes(id) ? enamel : [cream, arch, oat, stucco, vent].includes(id) ? ivory : paint
  const y = pairDrive(w, h, infill, lights, paved)
  if (id === gold) w.ledge(enamel, garage, y + 1.12, span, 2.24, 0.051, 0.16)
  if (id === arch) fanlights(w, h, y, 2)
  if ([rose, cream, tan, peach].includes(id)) garageArch(w, garage, span, y, paint)
  if (id === gray) {
    for (const side of [-1, 1]) {
      w.ledge(enamel, garage + side * 0.62, y + 1.12, 1.22, 2.22, 0.067, 0.159)
      roundel(w, garage + side * 0.62, y + 1.75, 0.21, 12, 0.23)
      for (const k of [0.44, 1.33]) w.ledge(iron, garage + side * 1.07, y + k, 0.36, 0.046, 0.054, 0.25)
    }
    const at = panel(w, 0, w.len, -h.recess!)
    windowPane(at, door, y, h.width, 2.28, 2, 0.09, iron)
    driveway(at, door, door, h.reach + h.recess!, paved, h.width)
  } else pairEntry(w, h, [yellow, coral, vent].includes(id) ? 'round' : id === peach ? 'bars' : 'cross', paved)
  if (id === brick) for (const [start, end] of [[0, 0.87], [2.79, 4.38], [7.06, w.len]])
    w.face('brick', 0xa96553, start, y - 0.15, end - start, 1.05, 0.049)
  const mid = w.len / 4, bottom = eave - 2.49
  for (const room of [l, r]) {
    const left = room === l
    const large = left || id === brick
    const width = left && id === brick ? 1.36 : large ? 2.44 : id === yellow ? 1.61 : 1.31
    const count = large && id !== brick ? 3 : 2
    const frame = id === gray ? ivory : trim
    if (id === gray) room.ledge(0x292636, mid, bottom + 0.98, width + 0.18, 2.13, 0.063, 0.057)
    windowPane(room, mid, bottom, width, 1.97, count, 0.098, frame)
    if (left && [gold, rose, coral, vent, gray, arch, tan].includes(id))
      room.ledge(frame, mid, bottom + 0.45, width, 0.055, 0.047, 0.166)
    if (left && [blue, peach].includes(id)) balcony(room, 2.71, bottom, iron, false)
    if (!left && [oat, yellow, brick].includes(id)) balcony(room, 2.72, bottom, id === oat ? 0xb39765 : ivory, id === oat)
    if ((left && [cream, brick].includes(id)) || (!left && [yellow, blue, stucco].includes(id)))
      shutters(room, bottom, width, id === blue ? 0x5a98ca : id === yellow ? ivory : 0x948980, id !== blue)
    if (!left && [peach, cream].includes(id)) room.ledge(ivory, mid, bottom - 0.09, width + 0.36, 0.12, 0.39, 0.21)
    if (id === brick) room.ledge(0x734940, mid, eave - 0.35, width + 0.43, 0.12, 0.33, 0.15)
  }
  if (id === yellow) for (let j = 0; j < 4; j++) {
    const x = 1.04 + j * 0.57
    l.ledge(0xe0d6bc, x, bottom + 1, 0.48, 1.79, 0.05, 0.17)
    for (let i = 0; i < 10; i++) l.ledge(0xbfb7a6, x, bottom + 0.17 + i * 0.167, 0.47, 0.039, 0.05, 0.194)
  }
  if (id === stucco) l.ledge(paint, mid, bottom + 0.13, l.len, 0.78, 0.24, 0.23)
  if (id === arch) roundel(l, mid, eave + 0.39, 0.22, 16, 0.081)
  if (id === coral || id === vent) {
    const room = id === vent ? r : l
    for (let k = 0; k < 6; k++) room.ledge(0x533e3b, mid, eave + 0.23 + k * 0.068, 0.37 - k * 0.023, 0.037, 0.062, 0.078)
  }
  if (id === blue || id === rose || id === cream) for (const side of [-1, 1])
    for (let j = 0; j < 3; j++)
      l.ledge(paint, mid + side * 1.62, bottom - 0.57 - j * 0.15, 0.32 - j * 0.049, 0.17, 0.53 - j * 0.13, 0.2 - j * 0.059)
  if ([rose, peach, coral, arch, brick, vent, stucco].includes(id)) {
    const pos = door < garage ? door + 1.81 : door - 1.81
    shrub(w, pos, 1.5, id === rose || id === peach ? 2.31 : 1.42)
    if (id === vent || id === brick) for (let i = 0; i < 5; i++) shrub(w, pos, 2.39 + i * 0.78, 0.97)
  }
  if (id === cream) for (const u of [0.31, 3.92, 6.89]) driveway(w, u, u, h.reach, 0x63744b, 0.64)
}

// Five narrow side flights. The survey follows the upper window boxes,
// so use the lower wall and retain the original rear and party lines.
const flights = new Map<string, PairHouse>([
  ['0114718', { anchor: -8714.59, count: 9, edge: 2, outline: 'plain', paint: 0xbfc5ca, trim: 0x605b5c,
    roof: 'hip', eave: 31.66, peak: 33.01, door: 6.99, width: 1.19, recess: 3.51, garage: 3.55, span: 2.32,
    enamel: 0x4b494b, cut: 3.37, reach: 8.44 }],
  ['0116668', { anchor: -8715.39, count: 10, edge: 2, outline: 'plain', paint: 0xe3d8c8, trim: 0x3f332e,
    roof: 'gable', eave: 31.58, peak: 32.65, door: 6.89, width: 1.14, recess: 3.58, garage: 3.51, span: 2.38,
    enamel: 0xb5a998, cut: 3.09, reach: 7.63 }],
  ['0133038', { anchor: -8716.08, count: 6, edge: 4, outline: 'plain', paint: 0x95c2b3, trim: 0xb6b9ac,
    roof: 'hip', eave: 31.45, peak: 32.46, door: 5.74, width: 1.19, recess: 4.25, garage: 2.39, span: 2.33,
    enamel: 0xaca59b, cut: 2.07, reach: 7.02 }],
  ['0073460', { anchor: -8717, count: 13, edge: 8, end: 10, outline: 'plain', paint: 0xeae7df, trim: 0xefede5,
    roof: 'gable', eave: 31.39, peak: 33.17, door: 6.9, width: 1.13, recess: 3.59, garage: 3.57, span: 2.39,
    enamel: 0xcfc8bc, cut: 3.31, reach: 7.59 }],
  ['0077149', { anchor: -8717.53, count: 10, edge: 6, outline: 'plain', paint: 0x847f71, trim: 0xd0cfc6,
    roof: 'hip', eave: 31.27, peak: 32.32, door: 7.02, width: 1.26, recess: 4.41, garage: 3.73, span: 2.49,
    enamel: 0x463838, cut: 3.64, reach: 7.27 }],
])

function sideFlight(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const { p, id } = lot
  const { eave, peak, paint, garage, span, edge, trim, door, width, recess = 0 } = h
  const smoke = id === '0114718', plaster = id === '0116668', jade = id === '0133038'
  const white = id === '0073460', stone = id === '0077149'
  const w = new Wall(b, ...p[edge], ...p[h.end ?? edge + 1])
  const start = jade ? -1.24 : 0, end = door - width / 2 - 0.045
  const inset = panel(w, 0, door + width / 2, -recess), floor = eave - 2.85
  const rear = white ? p.slice(0, 8) : p.slice(0, jade ? 2 : edge)
  shell(b, parts, [point(w, start, 0), point(w, end, 0), point(inset, end, 0),
    point(inset, door + width / 2, 0), ...rear], lot.base - 1, eave, paint)
  avenueSteps(inset, h, floor, 3.74, recess, near, access, 1, jade ? 0x557863 : 0xb1a497)
  const chimney = start + 0.68, x = (start + 1.28 + end) / 2
  const face = projection(w, parts, x, end - start - 1.28, floor - 0.08, eave, paint)
  const tile = plaster ? 0x794c3c : 0x4a4847
  roomRoof(face, parts, h, h.roof, tile, peak, 4.87)
  roomRoof(panel(inset, end, door + width / 2, 0), parts, h, 'slope', tile, eave + 0.41, 1.18)
  block(w, parts, chimney, 1.22, 0.22, 1.55, floor - 0.82, peak + 0.14, paint)
  block(w, parts, chimney, 1.36, 0.31, 1.71, peak + 0.14, peak + 0.31, paint)
  if (!near) return
  const y = pairDrive(w, h, stone || smoke ? 0x9c9896 : h.enamel, jade ? 3 : white ? 2 : 0)
  garageArch(w, garage, span, y, paint)
  if (smoke || white) windowPane(w, garage - 1.69, y + 0.62, 0.49, 1.43, 1, 0.066, trim)
  const midpoint = face.len / 2
  windowPane(face, midpoint, floor + 0.53, 3.28, 1.97, 3, 0.083, trim)
  if (white || plaster || smoke) face.ledge(trim, midpoint, floor + 1.01, 3.28, 0.061, 0.081, 0.15)
  if (white) roundel(face, midpoint, eave + 0.55, 0.21, 16, 0.102)
  if (jade || stone) b.post(iron, ...w.pt(chimney, peak + 0.29, -0.54), 0.44, 0.16)
  if (jade) for (const pos of [0.51, 4.51]) for (let i = 0; i < 3; i++)
    w.ledge(paint, pos, floor - 0.13 - i * 0.12, 0.39, 0.13, 0.47 - i * 0.12, 0.22 - i * 0.06)
  if (smoke || plaster || jade) for (const side of [-1, 1]) {
    const pos = garage + side * 1.97
    shrub(w, pos, 1.08, plaster ? 1.78 : 1.12)
    if (plaster) shrub(w, pos, 3.82, 1.43)
  }
}

function moraga(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const p = lot.p, w = new Wall(b, ...p[0], ...p[1]), paint = 0x904339
  const h: PairHouse = { anchor: -8735.38, count: 6, edge: 0, outline: 'plain', paint, trim: ivory,
    door: 6.76, width: 1.37, recess: 1.24, eave: 30.76, peak: 31.94, roof: 'gable',
    garage: 1.91, span: 2.52, cut: 2.1, enamel: 0xe3d8c9, reach: 6.61 }
  shell(b, parts, p, lot.base - 1, h.eave, paint)
  const room = projection(w, parts, 1.96, 3.91, 27.62, h.eave, paint)
  roomRoof(room, parts, h, 'gable', 0x663933, h.peak, 4.43)
  roomRoof(panel(w, 3.91, 7.59, 0), parts, h, 'hip', 0x584943, 31.42, 4.07)
  transverseFlight(w, h, parts, 26.35, 3.81, 5.99, 1.23, false, near, access, 27.69)
  // Leave an opening in the front fence opposite the foot of the stair.
  pickets(panel(w, 4.83, 9.46, 5.88), parts, near)
  pickets(new Wall(b, ...point(w, 9.46, 5.88), ...point(w, 9.46, 0.26)), parts, near)
  if (!near) return
  pairDrive(w, h, paint, 2, 0x9e574a)
  const side = new Wall(b, ...p[3], ...p[4])
  for (const face of [room, panel(w, 3.94, w.len, 0), side]) {
    for (let y = face === room ? 27.76 : 24.87; y < h.eave; y += 0.154)
      face.ledge(0x783c32, face.len / 2, y, face.len, 0.024, 0.04, 0.024)
  }
  roundel(room, 1.96, 31.11, 0.29, 20, 0.078)
  for (let j = -2; j <= 2; j++) room.ledge(ivory, 1.96, 31.11 + j * 0.087, 0.38, 0.028, 0.054, 0.134)
  windowPane(room, 1.96, 28.13, 2.63, 2.27, 3, 0.082, ivory)
  balcony(room, 2.78, 28.09, iron, false)
  windowPane(w, 5.73, 28.47, 0.57, 1.69, 1, 0.094, ivory)
  for (const x of [1.96, 5.78, 10.49]) windowPane(side, x, 28.37, 1.27, 1.76, 2, 0.079, ivory)
  w.ledge(paint, 6.76, 26.83, 1.53, 1.07, 0.13, 2.88)
  w.ledge(ivory, 6.76, 27.38, 1.57, 0.067, 0.18, 2.88)
  for (let j = 0; j < 20; j++) {
    const t = (j + 0.5) / 20, x = 3.81 + t * 2.18
    w.ledge(paint, x, 25.04 + t * 0.76, 0.114, 1.61 + t * 1.52, 0.15, 2.88)
  }
  b.rod(ivory, w.pt(3.81, 25.86, 2.88), w.pt(6, 27.38, 2.88), 0.063)
}

export const lawton43EastSite = (id: string) =>
  homes.has(id) || flights.has(id) || id === corner || id === shop || id === hall

export function lawton43East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, parts: Part[] = []
  if (id === shop || id === hall) {
    if (id === shop ? p.length !== 4 || p[0][0] !== -8721.86 : p.length !== 6 || p[0][0] !== -8689.93) return
    lawton(b, lot, parts, near, access)
  } else if (id === corner) {
    if (p.length !== 6 || p[0][0] !== -8735.38) return
    moraga(b, lot, parts, near, access)
  } else {
    const h = homes.get(id) ?? flights.get(id)
    if (!h || h.anchor !== p[0][0] || h.count !== p.length) return
    if (flights.has(id)) sideFlight(b, lot, parts, h, near, access)
    else pair(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
