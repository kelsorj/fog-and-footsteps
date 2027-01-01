import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, railing, panel, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, gate, projection, stoop } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell, turningSteps } from './rowHouse'
import { fanlights, pairedRooms, pairDrive, pairEntry, shutters, splitRooms, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0101261', { anchor: -8744.16, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xebe9df,
    paint: 0xccc6b3, roof: 'flat', eave: 32.89, peak: 33.53, door: 1.89, garage: 5.68, cut: 5.2, reach: 7.84,
    enamel: 0x9e9a8c, span: 2.54, width: 1.64, recess: 0.55 }],
  ['0104518', { anchor: -8744.95, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xd0bdae,
    paint: 0x894437, roof: 'slope', eave: 32.79, peak: 34.06, door: 1.86, garage: 5.59, cut: 6.43, reach: 7.6,
    enamel: 0x432920, span: 2.69, width: 1.53, recess: 1.17 }],
  ['0110008', { anchor: -8748.1, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf7f4eb,
    paint: 0xbcb6a8, roof: 'flat', eave: 32.59, peak: 33.29, door: 5.61, garage: 1.97, cut: 4.61, reach: 9.65,
    enamel: 0xb1a89a, span: 2.5, width: 1.67, recess: 0.61 }],
  ['0114768', { anchor: -8748.96, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe1ded5,
    paint: 0xbfb6a8, roof: 'hip', eave: 32.44, peak: 33.46, door: 5.73, garage: 1.9, cut: 2.13, reach: 9.82,
    enamel: 0xccc5bc, span: 2.48, width: 1.75, recess: 0.47 }],
  ['0115340', { anchor: -8749.19, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf9f5ec,
    paint: 0xd3dfe5, roof: 'flat', eave: 32.29, peak: 33.02, door: 5.62, garage: 1.92, cut: 1.43, reach: 9.57,
    enamel: 0xd9dedd, span: 2.47, width: 1.79, recess: 0.43 }],
  ['0078925', { anchor: -8752.2, count: 8, edge: 0, end: 3, outline: 'plain', trim: 0xf0e1a7,
    paint: 0xacb388, roof: 'hip', eave: 31.94, peak: 33.33, door: 1.79, garage: 4.31, cut: 4.86, reach: 9.54,
    enamel: 0x85826a, span: 2.37, width: 1.51, recess: 0.95 }],
  ['0113053', { anchor: -8753.93, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xefebdd,
    paint: 0xded8a0, roof: 'hip', eave: 31.58, peak: 32.78, door: 5.77, garage: 1.86, cut: 3.29, reach: 9.63,
    enamel: 0xe8dfa6, span: 2.46, width: 1.83, recess: 0.55 }],
  ['0078098', { anchor: -8755.12, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xe1dfc9,
    paint: 0xc5c494, roof: 'flat', eave: 31.36, peak: 32.21, door: 5.67, garage: 1.89, cut: 2.58, reach: 9.93,
    enamel: 0x68734e, span: 2.53, width: 1.77, recess: 0.38 }],
  ['0104283', { anchor: -8757.31, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0xf0e6d7,
    paint: 0xdaa747, roof: 'gable', eave: 31.17, peak: 32.13, door: 5.78, garage: 1.97, cut: 2.17, reach: 9.83,
    enamel: 0x662f27, span: 2.51, width: 1.58, recess: 0.43 }],
  ['0080090', { anchor: -8758.65, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0x5e3034,
    paint: 0xdfdfd0, roof: 'gable', eave: 30.99, peak: 32.32, door: 1.36, garage: 4.84, cut: 4.81, reach: 9.77,
    enamel: 0x973c46, span: 4.25, width: 1.28, recess: 0.75 }],
  ['0080924', { anchor: -8758.62, count: 5, edge: 4, outline: 'plain', project: 'left', trim: 0xf4efe7,
    paint: 0xe3ddc5, roof: 'flat', eave: 30.79, peak: 31.67, door: 1.71, garage: 5.24, cut: 5.59, reach: 9.61,
    enamel: 0x9a9c9b, span: 3.94, width: 1.47, recess: 0.55 }],
  ['0041968', { anchor: -8759.77, count: 8, edge: 0, end: 5, outline: 'plain', project: 'left', trim: 0xf0eee7,
    paint: 0x73afd9, roof: 'hip', eave: 30.49, peak: 31.69, door: 4.36, garage: 1.92, cut: 2.38, reach: 7.99,
    enamel: 0xa1bfda, span: 2.55, width: 1.37, recess: 1.33 }],
  ['0145483', { anchor: -8761.3, count: 9, edge: 0, end: 6, outline: 'plain', project: 'left', trim: 0xebe8d7,
    paint: 0xd4c9a9, roof: 'flat', eave: 30.34, peak: 31.07, door: 4.36, garage: 1.86, cut: 2.22, reach: 8.07,
    enamel: 0xd6c5a3, span: 2.52, width: 1.36, recess: 1.32 }],
  ['0136538', { anchor: -8772.93, count: 8, edge: 2, end: 7, outline: 'plain', project: 'right', trim: 0xece8db,
    paint: 0xdbceb2, roof: 'hip', eave: 29.94, peak: 31.01, door: 3.36, garage: 5.77, cut: 6.57, reach: 7.95,
    enamel: 0xd4bfa3, span: 2.45, width: 1.35, recess: 1.24 }],
  ['0140358', { anchor: -8752.98, count: 8, edge: 0, end: 5, outline: 'plain', trim: ivory,
    paint: 0xe1c478, roof: 'hip', eave: 32.26, peak: 33.42, door: 0.79, garage: 6.18, cut: 6.49, reach: 10.44,
    enamel: 0xc5ac73, span: 2.57, width: 1.34 }],
  ['0086951', { anchor: -8757.3, count: 8, edge: 7, outline: 'plain', trim: ivory,
    paint: 0x8796a8, roof: 'flat', eave: 30.91, peak: 31.26, door: 3.71, garage: 6.04, cut: 5.53, reach: 9.78,
    enamel: 0xd5dfec, span: 2.57, width: 1.34 }],
  ['0125442', { anchor: -8764.72, count: 6, edge: 2, end: 5, outline: 'plain', trim: ivory,
    paint: 0xd8ae8d, roof: 'flat', eave: 32.17, peak: 32.91, door: 0.69, garage: 5.71, cut: 5.77, reach: 10.16,
    enamel: 0xe2dfdd, span: 2.54, width: 1.18, recess: 4.17 }],
  ['0079478', { anchor: -8752.8, count: 7, edge: 1, outline: 'plain', trim: ivory,
    paint: 0xe1decd, roof: 'slope', eave: 31.85, peak: 33.29, door: 0.56, garage: 2.54, cut: 2.26, reach: 9.63,
    enamel: 0xb9b59f, span: 2.52, width: 1.01 }],
  ['0061567', { anchor: -8754.1, count: 6, edge: 4, outline: 'plain', trim: 0x633c2c,
    paint: 0xd7c6aa, roof: 'gable', eave: 32.07, peak: 33.39, door: 0.61, garage: 3.19, cut: 3.65, reach: 7.14,
    enamel: 0x613727, span: 2.76, width: 1.11 }],
])
const corner = '0098045', sage = '0101261', cedar = '0104518', sand = '0110008', taupe = '0114768'
const ice = '0115340', gold = '0140358', peach = '0125442', olive = '0078925', green = '0079478', tile = '0061567'
const lemon = '0113053', mint = '0078098', joined = '0016798', mustard = '0104283', slate = '0086951'
const twins = '0080090', cream = '0080924', sky = '0041968', beige = '0145483', moraga = '0136538'
const low = '0161118', high = '0162074'

function paired(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { door, eave, paint, garage, trim, enamel, span } = h
  const white = id === joined && h.roof === 'flat', moss = id === joined && !white
  const { w, l, r } = pairedRooms(b, lot, parts, h,
    id === cedar || id === olive ? 0x693934 : id === twins ? 0x776c5d : 0x4b4545)
  if (id === sage) {
    block(w, parts, w.len / 2, w.len, -5.17, 9.2, eave, 36.13, paint)
    if (near) {
      const wall = panel(w, 0, w.len, -5.17)
      for (const x of [1.89, 5.71]) windowPane(wall, x, 33.88, 2.52, 1.9, 3, 0.09, trim)
      railing(wall, w.len / 2, 33.63, w.len, 0.63, iron)
      wall.ledge(trim, w.len / 2, 33.56, w.len, 0.12, 0.74, 0.32)
    }
  }
  if (id === twins) roomRoof(l, parts, h, 'gable', 0x776c5d, 32.33, 4.47)
  if (id === olive) {
    block(w, parts, 0.27, 0.47, 0.14, 1.08, eave - 2.1, 33.52, paint)
    block(w, parts, 0.27, 0.57, 0.19, 1.2, 33.52, 33.66, trim)
  }
  if (!near) return
  // The surveyed reach includes the public sidewalk along this frontage.
  const apron = { ...h, reach: h.reach - 3.8 }
  const lights = moss || id === taupe || id === lemon ? 3 : 0
  const y = pairDrive(w, apron, moss ? paint : [mustard, twins, mint].includes(id) ? 0xded4c6 : enamel, lights, 0xb9af9e, moss || id === mint || id === lemon ? 3 : 2)
  if (id === cedar || id === olive || id === cream) w.ledge(enamel, garage, y + 1.12, span, 2.24, 0.051, 0.16)
  if (id === twins) for (const s of [-1, 1])
    w.ledge(enamel, garage + s * span / 4, y + 1.09, 0.11, 2.22, 0.06, 0.094)
  if (id === ice) fanlights(w, h, y, 4)
  if (white) for (const s of [-1, 1]) roundel(w, garage + s * 0.64, y + 1.66, 0.16, 12, 0.17)
  pairEntry(w, apron, [lemon, taupe, ice, joined].includes(id) ? 'round' : id === cedar ? 'bars' : 'cross')
  if (white || id === cedar) {
    const [a, z] = [garage, door].sort((x, y) => x - y)
    for (const [i, j] of [[0, a - 1.27], [a + 1.29, z - 1.27], [z + 1.26, w.len]])
      w.face('brick', 0xa46753, i, y - 0.26, j - i, id === cedar ? 3.02 : 0.98, 0.045)
  }
  const bottom = eave - 2.46, mid = l.len / 2
  for (const face of [l, r]) {
    const left = face === l
    if (id === olive) {
      windowPane(face, mid + (left ? 0.69 : -0.69), bottom, 1.04, 2.11, 1, 0.08, trim)
      if (!left) balcony(panel(w, 1.57, 5.91, 0), 4.31, bottom - 0.08, trim, true)
      continue
    }
    const wide = left ? [mustard, ice, lemon, mint, cream, joined, taupe].includes(id)
      : [sage, cedar, twins, cream].includes(id)
    const width = wide ? id === mustard ? 3.16 : 2.43 : 1.65
    const sill = bottom + (wide ? 0 : 0.22)
    windowPane(face, mid, sill, width, wide ? 2.03 : 1.77, wide ? 3 : 2, 0.084, trim)
    if (id === mustard || left && [ice, mint, cream].includes(id))
      face.ledge(trim, mid, sill + 0.52, width, 0.074, 0.073, 0.15)
    if (left && [sage, sand].includes(id)) shutters(face, sill, width, 0x31333b, true)
    if (left && ([ice, mint, sand].includes(id) || white)) for (const f of [-1, 1])
      face.ledge(id === sand ? trim : paint, mid + f * 1.58, eave - 1.12, 0.21, 3.71, 0.19, 0.089)
    if (!left && wide) {
      const cross = [sage, cedar].includes(id)
      balcony(face, cross ? 3.73 : 2.67, bottom, id === cedar ? paint : cross ? trim : iron, cross)
      if (cross) for (const f of [-1, 1]) face.ledge(id === cedar ? paint : trim, mid + f * 1.72, eave - 1.29, 0.11, 2.52, 0.11, 0.54)
      if (id === cream) for (const f of [-1, 1]) {
        face.ledge(0x955849, mid + f, bottom + 0.17, 0.39, 0.34, 0.32, 0.25)
        b.post(0x74853a, ...face.pt(mid + f, bottom + 0.34, 0.26), 0.56, 0.19)
      }
    }
    if (id === cedar) for (let u = eave - 2.82; u < eave; u += 0.19)
      face.ledge(0x693829, mid, u, face.len, 0.028, 0.042, 0.027)
  }
  if (id === twins) {
    l.ledge(0x963f42, mid, eave + 0.46, 0.38, 0.55, 0.08, 0.06)
    for (let k = 0; k < 4; k++) l.ledge(iron, mid, eave + 0.29 + 0.11 * k, 0.27, 0.04, 0.04, 0.12)
  }
  if (id === cedar || id === sage || id === lemon || id === mint)
    for (const s of [-1, 1]) shrub(w, (id === sage || id === cedar ? door : garage) + 1.53 * s, 1.39, id === sage ? 2.73 : id === cedar ? 1.91 : 0.97)
}

// The city outline covers two distinct houses. Split at the rear return
// so the front and rear party walls meet without a gap.
function doubleFront(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, w = new Wall(b, ...p[0], ...p[1]), m = point(w, w.len / 2, 0)
  const h: PairHouse = { anchor: p[0][0], edge: 0, count: 4, roof: 'flat', outline: 'plain', project: 'left',
    paint: 0xe0e0df, trim: ivory, door: 5.69, garage: 1.9, span: 2.48, cut: 2.37, reach: 9.71, enamel: 0xd7d8d8,
    width: 1.78, recess: 0.51, eave: 31.27, peak: 31.94 }
  paired(b, { ...lot, p: [p[0], m, p[4], p[5]] }, parts, h, near)
  paired(b, { ...lot, p: [m, p[1], p[2], p[3], p[4]] }, parts, { ...h, count: 5,
    paint: 0x9fa27f, enamel: 0xede7d7, roof: 'hip', peak: 32.29, cut: 1.89 }, near)
}

function lawton(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, w = new Wall(b, ...p[0], ...p[1]), paint = 0xe5e5df
  shell(b, parts, p, lot.base - 1, 36.19, paint)
  const upper = projection(w, parts, 1.92, 3.84, 30.14, 36.19, paint)
  if (!near) return
  w.face('brick', 0x9a5343, 0, 26.91, w.len, 1.44, 0.056)
  for (const face of [upper, panel(w, 3.84, w.len, 0)]) {
    const x = face.len / 2
    for (let u = 30.23; u < 36.2; u += 0.19) face.ledge(0xc4c3bb, x, u, face.len, 0.025, 0.044, 0.02)
    for (const y of [30.74, 33.77]) windowPane(face, x, y, face === upper ? 1.71 : 2.94, 2.01, 3, 0.081, ivory)
  }
  for (const x of [1.92, 5.77]) {
    windowPane(w, x, 28.48, 2.11, 1.29, 3, 0.079, ivory)
    for (let i = -6; i <= 6; i++) w.ledge(iron, x + i * 0.16, 29.13, 0.033, 1.28, 0.042, 0.147)
  }
  balcony(panel(w, 3.84, w.len, 0), 3.72, 30.48, ivory, false)
  const side = new Wall(b, ...p[1], ...p[2])
  for (const x of [3.66, 8.61, 12.34]) for (const y of [30.92, 33.91])
    windowPane(side, x, y, 1.77, 1.89, 2, 0.076, ivory)
}

function turning(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const yellow = lot.id === gold, y = yellow ? 29.42 : 28.1
  const { paint, garage, eave } = h
  const w = streetShell(b, lot, parts, h), x = yellow ? 4.36 : 4.48
  const face = projection(w, parts, (w.len + x) / 2, w.len - x, y - 0.08, eave, paint)
  roomRoof(face, parts, h, h.roof, 0x827d70, h.peak, 4.31)
  turningSteps(panel(w, 0, x, 0), h, parts, y, yellow, yellow ? 0xbdaa7c : 0x776359, near, access, !yellow)
  if (!near) return
  pairDrive(w, h, h.enamel, yellow ? 3 : 2)
  const mid = face.len / 2
  if (yellow) for (const s of [-1, 1]) windowPane(face, mid + s * 0.74, y + 0.24, 1.08, 2.17, 1, 0.075, ivory)
  else windowPane(face, mid, y + 0.67, 2.53, 1.82, 3, 0.073, ivory)
  balcony(face, yellow ? 3.64 : 2.59, y + (yellow ? 0.21 : 0.64), iron, false)
  w.face('flat', iron, h.door - 0.52, y, 1.04, 2.24, 0.09)
  windowPane(w, yellow ? 2.56 : 1.59, y + 0.66, 1.51, 1.53, 2, 0.081, ivory)
  if (!yellow) {
    // Security screen follows the outside of the flight. Keep the tread clear.
    for (const pos of [0.09, 1.45]) w.ledge(iron, pos, y - 1.68, 0.076, 2.42, 0.074, 4.34)
    w.ledge(iron, 0.77, y - 0.46, 1.44, 0.083, 0.081, 4.34)
    for (let k = 0; k < 15; k++) w.ledge(iron, 1.45, y - 1.34 + k * 0.045, 0.039, 2.61, 0.039, 4.32 - k * 0.17)
  } else for (const s of [-1, 1]) shrub(w, garage + s * 1.54, 1.7, 0.58)
}

function straight(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const { p, id } = lot, { paint, garage, eave, trim } = h
  const ochre = id === peach, spanish = id === tile
  const floor = eave - 2.85
  const wall = (i: number) => new Wall(b, ...p[i], ...p[i + 1])
  const w = ochre ? streetShell(b, lot, parts, h) : wall(h.edge)
  if (!ochre) shell(b, parts, p, lot.base - 1, eave, paint)
  const entry = ochre ? panel(w, 0, w.len, -4.17) : wall(spanish ? 0 : 3)
  avenueSteps(entry, h, floor, 3.78, 4.12, near, access, ochre ? -1 : 1)
  const front = ochre ? projection(w, parts, 5.66, 3.72, floor - 0.08, eave, paint)
    : spanish ? projection(w, parts, garage, 3.89, floor - 0.11, eave, paint) : w
  roomRoof(front, parts, h, h.roof, spanish ? 0xa54834 : 0x949185, h.peak, 4.23)
  if (ochre) {
    roomRoof(panel(w, 1.32, 3.8, 0), parts, h, 'flat', paint, eave + 0.27)
    block(w, parts, 0.69, 1.36, -3.1, 1.18, floor + 2.42, eave, paint)
  } else if (spanish) {
    block(w, parts, 7.43, 0.19, 0.27, 0.56, lot.base - 0.31, floor, paint)
    block(w, parts, 6.1, 0.18, 0.28, 0.6, lot.base - 0.31, floor, paint)
    block(w, parts, 0.63, 0.89, 0.02, 1.21, eave - 0.15, 33.63, paint)
    for (const [a, z] of [[0, 1.28], [5.11, 7.42]]) {
      const wing = panel(w, a, z, 0.27)
      block(wing, parts, wing.len / 2, wing.len, 0, 0.51, floor, floor + 0.36, paint)
      roomRoof(wing, parts, { ...h, eave: floor + 0.36 }, 'slope', 0xae4e38, floor + 0.88, 1.13)
    }
  }
  if (!near) return
  const y = pairDrive(w, h, spanish ? paint : h.enamel, ochre ? 4 : 0)
  if (ochre) {
    const opening = panel(w, 1.36, 3.79, 0)
    gate(opening, 1.21, 2.31, iron, true)
    driveway(w, 2.56, 2.56, h.reach, 0xa99d8f, 2.37)
    windowPane(opening, 1.21, floor + 0.44, 1.98, 1.94, 3, 0.082, trim)
    balcony(opening, 2.22, floor + 0.4, iron, false)
  } else {
    windowPane(w, 0.61, y + 0.76, 0.68, 1.31, 1, 0.078, spanish ? trim : 0x58814d)
    if (spanish) {
      garageArch(w, garage, h.span, y, paint)
      garageArch(panel(w, 0, w.len, 0.13), 6.76, 1.14, floor - 2.42, paint)
      for (const [a, z] of [[0, 1.28], [5.11, 7.42]])
        for (let j = a; j <= z; j += 0.16) b.rod(0xb5553b, w.pt(j, floor + 0.36, 0.28), w.pt(j, floor + 0.87, -0.29), 0.079)
    } else front.ledge(0x538156, 2.86, eave - 0.08, 4.81, 0.18, 0.48, 0.19)
  }
  const mid = front.len / 2
  if (id === green) for (const s of [-1, 1]) windowPane(front, mid + s * 1.27, floor + 0.46, 1.57, 1.96, 2, 0.076, trim)
  else windowPane(front, mid, floor + 0.36, 2.54, 2.08, 3, 0.078, trim)
  if (spanish) {
    front.ledge(trim, mid, floor + 2.49, 2.94, 0.14, 0.19, 0.11)
    for (const u of [-1, 0, 1]) roundel(front, mid + u * 0.21, eave + 0.29 - Math.abs(u) * 0.21, 0.075, 10, 0.084)
  }
  balcony(front, id === green ? 4.47 : 2.72, floor + 0.33, iron, false)
}

function stairDetail(w: Wall, entry: Wall, door: number, width: number, y: number, floor: number, paint: number, curved = false) {
  entry.ledge(iron, door, floor + 1.11, 1.05, 2.22, 0.076, 0.063)
  for (const sign of [-1, 1]) {
    const x = door + sign * (width / 2 + 0.05)
    w.ledge(paint, x, floor + 0.65, 0.14, 3.58, 0.69, 0.34)
    for (let j = 0; j < 12; j++) {
      const t = (j + 0.5) / 12
      const height = (floor - y) * (1 - t) + (curved ? 0.81 + (1 - t) ** 5 : 0.79)
      entry.ledge(paint, x, y - 0.08 + height / 2, 0.14, height + 0.16, 0.17, 1.1 + 1.92 * t)
    }
  }
}

function split(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const { id } = lot, { door, width, paint, eave, trim } = h
  const roof = id === sky ? 0x794235 : 0x73695b
  const { w, low, high, entry, x, u, floor } = splitRooms(b, lot, parts, h, roof, 0x983f32, near, access)
  if (id === moraga) block(w, parts, 0.52, 0.64, -2.41, 0.91, eave - 1.54, eave + 0.48, paint)
  if (!near) return
  const y = pairDrive(w, h, id === sky ? trim : h.enamel, id === sky ? 2 : 0)
  driveway(w, door, door, h.reach, 0xb7aca2, width + 0.12)
  stairDetail(w, entry, door, width, y, floor, paint, id === sky)
  windowPane(high, x, eave - 2.27, 1.77, 1.81, 2, 0.08, trim)
  high.ledge(trim, x, eave - 0.43, 2.24, 0.12, 0.42, 0.21)
  windowPane(low, u, floor + 0.26, low.len - 0.58, 1.93, 3, 0.08, trim)
  if (id === sky) {
    for (let i = -4; i <= 4; i++) low.ledge(iron, u + i * 0.187, floor + 1.21, 0.031, 1.92, 0.046, 0.172)
    for (const s of [0.19, high.len - 0.19]) for (let i = 0; i < 8; i++) high.ledge(paint, s, eave - 0.28 - i * 0.46, 0.34, 0.37, 0.12, 0.046)
    for (let j = -4; j <= 4; j++) entry.ledge(iron, door + 0.12 * j, floor + 1.13, 0.04, 2.26, 0.036, 0.126)
  } else low.ledge(trim, u, floor + 0.84, low.len - 0.58, 0.059, 0.052, 0.168)
  if (id === moraga) {
    balcony(high, 2.54, eave - 2.33, iron, false)
    shrub(low, 1.19, 1.34, 1.98)
    for (const s of [-1, 1]) shrub(high, x + 1.59 * s, 0.82, 4.57)
  } else {
    low.face('brick', 0x915044, 0, y - 0.15, low.len, 1.04, 0.051)
    for (let k = -4; k <= 4; k++) entry.ledge(trim, door + k * 0.12, floor + 1.11, 0.031, 2.24, 0.04, 0.13)
  }
}

// Both records represent one charcoal house. The tall half ends at the
// stair jamb, the low half contains the only entrance.
function charcoal(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const p = lot.p, paint = 0x575753
  if (lot.id === high) {
    const w = new Wall(b, ...p[0], ...p[1])
    shell(b, parts, p, lot.base - 1, 30.13, paint)
    roomRoof(w, parts, { paint, eave: 30.13, peak: 31.39 }, 'gable', 0x473a37)
    if (!near) return
    w.ledge(0x302c2e, 1.77, 25.69, 2.59, 2.27, 0.081, 0.06)
    driveway(w, 1.77, 1.77, 8.03, 0xb2a598, 2.91)
    windowPane(w, 1.78, 27.7, 1.73, 1.65, 2, 0.082, ivory)
    balcony(w, 1.94, 27.66, iron, false)
    w.ledge(iron, 1.77, 30.54, 0.23, 0.45, 0.049, 0.08)
    return
  }
  const h: PairHouse = { anchor: p[0][0], edge: 0, end: 3, count: 6, roof: 'slope', outline: 'plain',
    paint, trim: ivory, eave: 28.96, peak: 29.85, door: 0.87, width: 1.26, recess: 1.38,
    garage: 0, cut: 0, span: 0, enamel: iron, reach: 8.1 }
  const w = streetShell(b, { ...lot, p: [[-8760.94, 2743.15], ...p.slice(1)] }, parts, h)
  const entry = panel(w, 0, w.len, -1.38)
  roomRoof(w, parts, h, 'slope', 0x85413e, 29.85, 3.82)
  block(w, parts, 0.87, 1.41, 0.53, 1.96, 28.61, 28.96, paint)
  stoop(entry, 0.87, 1.26, 26.13, 1.92, near, access, 0x933832)
  if (!near) return
  stairDetail(w, entry, 0.87, 1.26, 24.6, 26.13, paint)
  driveway(w, 0.87, 0.87, 8.1, 0xb6ada2, 1.41)
  windowPane(w, 2.91, 26.36, 1.82, 1.93, 3, 0.089, ivory)
  w.ledge(ivory, 2.91, 26.84, 1.81, 0.063, 0.068, 0.17)
}

export const lawton43WestSite = (id: string) =>
  homes.has(id) || id === corner || id === joined || id === high || id === low

export function lawton43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, parts: Part[] = []
  if (id === corner) {
    if (p.length !== 4 || p[0][0] !== -8743.36) return
    lawton(b, lot, parts, near)
  } else if (id === joined) {
    if (p.length !== 6 || p[0][0] !== -8756.36) return
    doubleFront(b, lot, parts, near)
  } else if (id === high || id === low) {
    if (id === high ? p.length !== 4 || p[0][0] !== -8761.36 : p.length !== 6 || p[0][0] !== -8759.95) return
    charcoal(b, lot, parts, near, access)
  } else {
    const h = homes.get(id)
    if (!h || h.anchor !== p[0][0] || h.count !== p.length) return
    if (id === gold || id === slate) turning(b, lot, parts, h, near, access)
    else if (id === green || id === tile || id === peach) straight(b, lot, parts, h, near, access)
    else if (id === sky || id === beige || id === moraga) split(b, lot, parts, h, near, access)
    else paired(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
