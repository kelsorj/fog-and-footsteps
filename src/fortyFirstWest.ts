import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, garage, hip, iron, ivory, panel, point, railing, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { rowHouse, roomRoof, type Front } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { shutters } from './yorbaRow'

type House = Front & {
  anchor: number
  count: number
  roof: 'gable' | 'hip' | 'flat' | 'rib' | 'mixed'
  garage: number
  cut: number
  reach: number
  enamel: number
  shutter?: number
}

// From Wawona to the bend at Sloat. Coordinates on a stepped front
// are relative to its outer bay. Negative distances are to its left.
const homes = new Map<string, House>([
  ['0135771', { anchor: -8790.11, count: 6, edge: 4, outline: 'left', paint: 0xe5d7a6, roof: 'hip',
    eave: 29.8, peak: 30.81, door: 1.97, garage: 5.75, cut: 5.83, reach: 8.64, enamel: 0xa56e40 }],
  ['0138378', { anchor: -8790.96, count: 6, edge: 4, outline: 'left', paint: 0xdadbd9, roof: 'rib',
    eave: 29.48, peak: 30.04, door: 1.96, garage: 5.57, cut: 5.39, reach: 8.71, enamel: 0xe2e0dc }],
  ['0135246', { anchor: -8791.65, count: 6, edge: 4, outline: 'left', paint: 0x879172, roof: 'hip',
    eave: 29.35, peak: 30.18, door: 1.93, garage: 5.89, cut: 6.18, reach: 8.63, enamel: 0xe4ddda, shutter: 0x857772, recess: 1.18 }],
  ['0137181', { anchor: -8792.76, count: 6, edge: 4, outline: 'left', paint: 0xb9b3a6, roof: 'flat',
    eave: 29.03, peak: 29.42, door: 1.88, garage: 5.64, cut: 5.66, reach: 8.96, enamel: 0x525e72, shutter: 0xf1f0e3, recess: 1.01 }],
  ['0136378', { anchor: -8794.44, count: 6, edge: 4, outline: 'left', paint: 0xefd7d2, roof: 'gable',
    eave: 28.92, peak: 30.08, door: 2.02, garage: 5.76, cut: 6.35, reach: 9.87, enamel: 0xe5c5c5, shutter: 0xcc8986 }],
  ['0117578', { anchor: -8796.23, count: 10, edge: 8, outline: 'left', paint: 0xb8c6de, roof: 'rib',
    eave: 28.78, peak: 29.31, door: 1.87, garage: 5.59, cut: 5.92, reach: 10.87, enamel: 0x96a8bc }],
  ['0139875', { anchor: -8796.51, count: 4, edge: 3, outline: 'plain', paint: 0xd8c7a2, roof: 'mixed',
    eave: 28.79, peak: 29.46, door: 1.91, garage: 5.8, cut: 4.74, reach: 10.6, enamel: 0xe6e0d3 }],
  ['0133902', { anchor: -8797.47, count: 6, edge: 3, outline: 'left', paint: 0xb1ac97, roof: 'flat',
    eave: 28.53, peak: 28.98, door: 1.82, garage: 5.49, cut: 5.4, reach: 11.12, enamel: 0x495c75, shutter: 0xede1cd, recess: 0.97 }],
  ['0134941', { anchor: -8810.32, count: 4, edge: 2, outline: 'plain', paint: 0xa3acb2, roof: 'gable',
    eave: 28.34, peak: 29.64, door: 1.87, garage: 5.72, cut: 5.6, reach: 10.72, enamel: 0x443d39, shutter: 0xe5e2d9, recess: 0.78 }],
  ['0135406', { anchor: -8799.69, count: 6, edge: 4, outline: 'left', paint: 0xd8cdb5, roof: 'flat',
    eave: 28.28, peak: 28.75, door: 1.89, garage: 5.61, cut: 6.49, reach: 11.22, enamel: 0xeae7dd }],
  ['0135709', { anchor: -8812.21, count: 4, edge: 2, outline: 'plain', paint: 0xb1a996, roof: 'hip',
    eave: 28.25, peak: 29.13, door: 1.94, garage: 5.69, cut: 5.02, reach: 11.03, enamel: 0x492d2d, shutter: 0x807965 }],
  ['0105824', { anchor: -8801.31, count: 11, edge: 9, outline: 'left', paint: 0xdc9172, roof: 'flat',
    eave: 28.02, peak: 28.49, door: 1.95, garage: 5.65, cut: 5.77, reach: 11.45, enamel: 0xe7a58e }],
  ['0135808', { anchor: -8801.93, count: 6, edge: 4, outline: 'left', paint: 0xada898, roof: 'gable',
    eave: 27.95, peak: 29.21, door: 1.8, garage: 5.61, cut: 5.89, reach: 11.11, enamel: 0xd6cfbf, shutter: 0x6d5645 }],
  ['0134390', { anchor: -8803.92, count: 6, edge: 4, outline: 'left', paint: 0xe9dfbd, roof: 'gable',
    eave: 27.82, peak: 29.12, door: 1.93, garage: 5.77, cut: 7.03, reach: 11.49, enamel: 0xeee5cf }],
  ['0139978', { anchor: -8805.6, count: 6, edge: 4, outline: 'left', paint: 0xc5a27c, roof: 'flat',
    eave: 27.72, peak: 28.21, door: 1.92, garage: 5.62, cut: 6.45, reach: 11.83, enamel: 0xefdfbf }],
  ['0132002', { anchor: -8819.26, count: 4, edge: 2, outline: 'plain', paint: 0xd4d1c8, roof: 'hip',
    eave: 27.47, peak: 28.46, door: 1.84, garage: 5.81, cut: 5.12, reach: 12.23, enamel: 0xd7d4ce, shutter: 0xf4f1ea }],
  ['0099507', { anchor: -8810.11, count: 10, edge: 8, outline: 'left', paint: 0xe4d9c8, roof: 'rib',
    eave: 27.34, peak: 28.02, door: 1.89, garage: 5.52, cut: 4.6, reach: 12.88, enamel: 0xece9de }],
  ['0140649', { anchor: -8812.41, count: 6, edge: 0, outline: 'right', paint: 0xc4bba4, roof: 'hip',
    eave: 27.31, peak: 28.08, door: 1.81, garage: -1.64, cut: -2.56, reach: 11.98, enamel: 0xece4d5, shutter: 0xe0daca }],
  ['0123100', { anchor: -8813.71, count: 8, edge: 0, outline: 'right', paint: 0xb6ac94, roof: 'flat',
    eave: 26.94, peak: 27.38, door: 1.78, garage: -2.12, cut: -3.62, reach: 10.72, enamel: 0xd1c4ac, shutter: 0xe3e2d7 }],
  ['0135811', { anchor: -8829.07, count: 4, edge: 2, outline: 'plain', paint: 0x9b90a7, roof: 'mixed',
    eave: 26.61, peak: 27.42, door: 1.86, garage: 5.68, cut: 5.47, reach: 10.17, enamel: 0x9a9eaf, shutter: 0xeae6dd }],
  ['0123748', { anchor: -8833.22, count: 8, edge: 6, outline: 'plain', paint: 0x79c3a5, roof: 'flat',
    eave: 26.24, peak: 26.96, door: 1.93, garage: 5.68, cut: 4.12, reach: 9.88, enamel: 0xede9df }],
  ['0134421', { anchor: -8829.1, count: 4, edge: 3, outline: 'plain', paint: 0xb1c5a4, roof: 'gable',
    eave: 26.04, peak: 27.26, door: 1.98, garage: 5.83, cut: 5.68, reach: 8.67, enamel: 0xdad8ce, shutter: 0xdeddd1 }],
])

export function fortyFirstWestSite(id: string) {
  return homes.has(id) || id === '0053517' || id === '0081715'
}

function lowHip(w: Wall, parts: Part[], eave: number, peak: number, tile: number) {
  hip(w, w.len, 3.85, eave, peak - eave, tile)
  parts.push(volume(w, w.len / 2, -1.48, 1.33, 1.59, eave, peak))
}

function skyline(w: Wall, left: Wall, right: Wall, parts: Part[], h: House, id: string) {
  const { roof, eave, peak, paint } = h
  const tile = ['0135771', '0132002', '0134421', '0134941', '0134390'].includes(id) ? 0x784837 : 0x554d46
  if (roof === 'hip') lowHip(left, parts, eave, peak, tile)
  else if (roof === 'gable') roomRoof(left, parts, h, 'gable', tile)
  else roomRoof(left, parts, h, 'flat', tile, roof === 'mixed' ? eave + 0.34 : peak)
  if (roof === 'flat' || roof === 'rib')
    roomRoof(right, parts, h, 'flat', tile, eave + (id === '0123100' ? 0.45 : 0.22))
  else lowHip(right, parts, eave, peak - (roof === 'gable' ? 0.5 : 0.06), tile)
  if (roof === 'rib') {
    for (let i = -3; i <= 3; i++) {
      const x = left.len / 2 + i * 0.47
      const color = id === '0099507' ? ivory : paint
      const top = peak + 0.26 - 0.064 * Math.abs(i)
      const base = Math.abs(i) <= 1 ? eave - 0.5 : eave - 2.99
      left.ledge(color, x, (base + top) * 0.5, 0.145, top - base, 0.18, 0.066)
    }
  }
  // One exceptionally tall metal flue is visible above the cream parapet.
  const x = h.outline === 'right' ? 0 : left.len
  if (id === '0123100') {
    for (const room of [left, right]) room.ledge(ivory, room.len / 2, eave + (room === right ? 0.49 : 0.23),
      room.len + 0.25, 0.12, 0.65, 0.24)
    return
  }
  const stack = id === '0135406' ? 29.43 : peak + (roof === 'gable' ? 0.19 : 0.47)
  block(w, parts, x, 0.63, -0.58, 0.89, eave, stack, paint)
  w.ledge(paint, x, stack, 0.72, 0.15, 1.03, -1.03)
  const flue = id === '0135406' ? 1.57 : 0.26
  w.b.post(0x555051, ...w.pt(x, stack, -1.04), flue, 0.21)
  w.ledge(iron, x, stack + flue, 0.32, 0.087, 0.32, -1.04)
}

function bands(w: Wall, y: number, color: number) {
  for (let k = 0; k < 9; k++) w.ledge(color, w.len / 2, y - k * 0.34, w.len, 0.027, 0.04)
}

function upper(left: Wall, right: Wall, h: House, id: string) {
  const { eave, shutter, paint } = h
  const l = left.len / 2, r = right.len / 2
  const frame = ['0135771', '0139978', '0134390', '0105824'].includes(id) ? iron : ivory
  if (id === '0140649') {
    windowPane(left, l, eave - 2.54, 2.08, 1.94, 3)
    railing(left, l, eave - 2.52, 2.17, 0.31, ivory)
    shutters(right, r, eave - 2.42, 1.33, shutter ?? ivory)
    right.ledge(0x918573, r, eave - 2.54, 2.36, 0.11, 0.39, 0.14)
    return
  }
  if (id === '0123100') {
    shutters(right, r, eave - 2.46, 1.39, ivory)
    right.ledge(0x8e816d, r, eave - 2.55, 2.38, 0.084, 0.48, 0.15)
  } else if (shutter) shutters(left, l, eave - 2.46, 1.39, shutter)
  else windowPane(left, l, eave - 2.42, 1.37, 1.64, 2, 0, frame)
  if (id !== '0123100') windowPane(right, r, eave - 2.54, 2.09, 1.93, 3, 0, frame)
  if (id === '0135406' || id === '0135709' || id === '0132002') bands(left, eave, id === '0135406' ? 0xb2a894 : paint)
  if (id === '0123748' || id === '0134390') {
    const color = id === '0123748' ? 0xd9e0db : paint
    if (id === '0123748') right.ledge(color, r, eave - 1.57, right.len, 2.62, 0.045)
    bands(right, eave - 0.18, color)
  }
  if (id === '0123100') {
    bands(left, eave, paint)
    windowPane(left, 1.39, eave - 2.4, 2.35, 1.72, 2)
    left.ledge(0x8e816d, 1.39, eave - 2.51, 2.65, 0.084, 0.48, 0.15)
  }
  if (id === '0132002' || id === '0137181' || id === '0135771' || id === '0136378') {
    left.ledge(id === '0136378' ? 0xd28f89 : paint, l, eave - 2.59, 2.46, 0.12, 0.43, 0.18)
    for (const i of [-1, 0, 1]) left.ledge(paint, l + i * 0.75, eave - 2.73, 0.12, 0.28, 0.29, 0.13)
  }
  if (id === '0105824' || id === '0139978' || id === '0134390') {
    for (let j = -6; j <= 6; j++)
      right.ledge(iron, r + j * 0.16, eave - 1.56, 0.021, 1.93, 0.034, 0.13)
  }
}

function frontPath(w: Wall, h: House, id: string) {
  const { door, garage: gx, recess = 0, reach, cut, enamel } = h
  const y = w.b.at(...point(w, gx, 0)), back = panel(w, 0, w.len, -recess)
  const stone = id === '0134390', rose = id === '0136378', coral = id === '0105824'
  const brick = id === '0137181', lavender = id === '0135811'
  const paving = lavender ? 0xc69383 : coral ? 0xb29584 : 0xb9ae98
  driveway(w, gx, cut, reach, paving)
  driveway(back, door, door, reach + recess - 0.27, paving, coral || lavender ? 2.28 : 1.28)
  if (coral || lavender) {
    const center = (gx + door) / 2
    driveway(w, center, (cut + door) / 2, reach - 0.12, paving, 1.97)
  }
  if (rose) {
    for (const side of [-1, 1]) {
      driveway(w, door + side * 0.48, door + side * 0.48, reach - 0.36, 0xac5345, 0.24)
      driveway(w, gx + side * 1.37, cut + side * 1.37, reach - 0.39, 0xac5345, 0.24)
    }
  }
  if (stone || brick || id === '0139875') {
    const masonry = brick ? [0x774435, 0xac7259, 0x8a594c] : [0xb2a493, 0x8e7f70, 0x655951]
    const dx = brick ? 0.32 : 0.47
    for (let row = 0; row < (brick ? 6 : 9); row++) {
      for (let x = 0.28 + (row % 2) * dx / 2; x < 7.32; x += dx) {
        if (Math.abs(x - door) < 0.96 || Math.abs(x - gx) < 1.55) continue
        w.ledge(masonry[(row + Math.floor(x / dx)) % 3], x, y + row * (brick ? 0.16 : 0.293),
          dx - 0.015, brick ? 0.149 : 0.27, 0.055, 0.029)
      }
    }
  }
  if (id === '0134941') w.ledge(0x262425, gx, y + 1.02, 2.83, 2.67, 0.044, 0.028)
  else {
    garage(w, gx, y, 2.55, enamel, !['0135709', '0135808', '0134390', '0123748', '0135246'].includes(id))
    if (rose || coral || ['0135246', '0117578', '0140649', '0123100'].includes(id)) {
      const trim = rose || id === '0135246' ? 0x905053 : ivory
      for (let j = 0; j < 5; j++) w.ledge(trim, gx, y + j * 0.53, 2.56, 0.051, 0.062, 0.086)
      for (const s of [-1, 1]) w.ledge(trim, gx + s * 0.43, y + 1.07, 0.05, 2.16, 0.063, 0.087)
    }
  }
  if (recess) {
    const floor = w.b.at(...point(back, door, 0))
    back.ledge(0x393534, door, floor + 1.04, 1.36, 2.61, 0.09, 0.054)
    back.ledge(id === '0134941' ? 0x414959 : 0x584736, door, floor + 1.09, 1.11, 2.29, 0.06, 0.123)
    back.ledge(0xc9a565, door + 0.4, floor + 0.91, 0.09, 0.1, 0.07, 0.163)
  } else {
    gate(w, door, id === '0139978' ? 1.95 : 1.33, iron, true)
    for (let j = -2; j <= 2; j++) {
      const u = door + j * 0.25
      for (const s of [-1, 1]) w.b.rod(0x887f74, w.pt(u, y + 0.14, 0.18), w.pt(u + 0.125 * s, y + 1.1, 0.18), 0.034)
    }
  }
  if (id === '0134941' || id === '0135808' || id === '0134421') {
    for (const side of [1, -1]) for (let i = 0; i < 4; i++)
      w.ledge(h.paint, door + side * (0.67 - 0.047 * i), y + 2.05 + 0.08 * i, 0.12 + i * 0.092, 0.12, 0.18, recess ? -0.065 : 0.119)
  }
  if (id === '0134421' || id === '0140649') {
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) shrub(w, door + s * 1.27, 0.48 + j * 0.62, 0.93)
  } else if (id === '0099507') {
    for (const side of [-1, 1]) {
      const a = door + side * 1.42
      for (const off of [-0.52, 0.52])
        w.b.rod(0x995945, w.pt(a + off, y + 0.17, 0.25),
          w.pt(a + off, w.b.at(...point(w, a + off, reach - 0.5)) + 0.12, reach - 0.5), 0.115, 'matte', 'box')
      for (let i = 0; i < 10; i++) {
        const v = 0.72 + i
        shrub(w, a, v, 0.42)
        w.b.solid('crown', i % 2 ? 0x884867 : 0xb17891, ...w.pt(a, w.b.at(...point(w, a, v)) + 0.39, v), 0.45, 0.23, 0.41)
      }
    }
  } else if (!coral && !lavender && id !== '0134941' && id !== '0135406') {
    for (const s of [-1, 1]) {
      const height = id === '0135246' ? 1.81 : id === '0140649' ? 1.02 : 0.57
      shrub(w, door + 1.33 * s, 0.87, height)
    }
  }
}

// Five arches across each floor, with the outer pair on the two returns.
function archedHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const w = new Wall(b, ...lot.p[0], ...lot.p[1]), cream = 0xdcded9, dark = 0x343638
  const eave = 31.06, y = 24.96
  shell(b, parts, lot.p, lot.base - 1, y, 0x763d36)
  shell(b, parts, lot.p, y, eave, cream)
  const walls = bay(w, [[1.56, -0.03], [2.41, 0.71], [5.34, 0.71], [6.19, -0.03]], y, eave, cream, parts)
  hip(w, w.len, 5.63, eave, 1.45, 0x744738)
  parts.push(volume(w, 3.85, -1.95, 1.67, 1.66, eave, 32.51))
  if (!near) return
  for (const h of [y, y + 3.03, eave]) {
    w.ledge(dark, w.len / 2, h, w.len, 0.21, 0.22, 0.08)
    for (const wall of walls) wall.ledge(dark, wall.len / 2, h, wall.len + 0.055, 0.21, 0.13, 0.055)
  }
  for (const x of [0.27, w.len - 0.27]) for (let i = 0; i < 16; i++)
    w.ledge(dark, x, y + 0.22 + i * 0.374, i % 2 ? 0.52 : 0.31, 0.38, 0.09, 0.05)
  // 203868611328432 shows pale corbels under the dark fascia.
  for (const face of [w, ...walls]) {
    const n = Math.round(face.len / 0.43)
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * face.len / n
      if (face === w && u > 1.56 && u < 6.19) continue
      face.ledge(cream, u, eave - 0.14, 0.11, 0.19, 0.24, 0.13)
    }
  }
  for (const [i, pane] of walls.entries()) {
    const count = i === 1 ? 3 : 1
    for (let j = 0; j < count; j++) for (const floor of [y + 0.74, y + 3.72]) {
      const x = (j + 0.5) * pane.len / count
      arch(pane, x, floor, 0.345, 1.39, 0.35, 0.058, dark, 0x84939b)
      pane.face('flat', 0xb7bdbd, x - 0.27, floor + 0.04, 0.54, 1.23, 0.078)
      pane.ledge(dark, x, floor, 0.73, 0.065, 0.14, 0.09)
      pane.ledge(dark, x, floor + 1.32, 0.69, 0.07, 0.07, 0.109)
    }
  }
  gate(w, 1.69, 1.16, iron, true)
  const gy = b.at(...point(w, 5.67, 0))
  garage(w, 5.67, gy, 2.56, 0xd6d9dc, true)
  for (let i = 0; i < 6; i++) w.ledge(dark, 5.67, gy + 0.45 * i, 2.56, 0.087, 0.058, 0.09)
  for (const s of [-1, 1]) w.ledge(dark, 5.67 + s * 0.44, gy + 1.11, 0.066, 2.21, 0.06, 0.093)
  for (let i = 0; i < 17; i++) for (const x of [0.51, 3.27, 7.24])
    w.ledge(0x966157, x, gy + i * 0.15, x === 3.27 ? 1.94 : 0.93, 0.026, 0.044, 0.019)
  driveway(w, 5.67, 6.68, 10.27, 0xbdb3a3)
  driveway(w, 1.69, 1.69, 10.18, 0xac937f, 1.24)
  for (const x of [0.6, 2.89]) shrub(w, x, 0.62, 1.37)
}

function sloatCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot, w = new Wall(b, ...p[2], ...p[3]), side = new Wall(b, ...p[1], ...p[2])
  const cream = 0xccc6bb, eave = 25.73, y = 23.04
  shell(b, parts, p, lot.base - 1, eave, cream)
  const room = bay(w, [[0, -0.04], [0, 0.64], [3.87, 0.64], [3.87, -0.04]], y, eave, cream, parts)[1]
  const roof = panel(w, 0, w.len, 0.64)
  hip(roof, w.len, 5.82, eave, 1.39, 0x704330)
  parts.push(volume(roof, w.len / 2, -1.96, 1.87, 2.13, eave, 27.12))
  if (!near) return
  windowPane(room, 1.98, y + 0.48, 1.67, 1.77, 2)
  windowPane(w, 5.63, y + 0.36, 2.34, 1.97, 3)
  w.ledge(iron, 1.94, y, 3.96, 0.12, 0.74, 0.36)
  for (const x of [1.42, 1.68, 1.97, 2.25]) w.ledge(iron, x, y - 1, 0.029, 0.82, 0.074, 0.09)
  for (const off of [-0.16, 0, 0.16]) w.ledge(iron, 1.85, y - 1 + off, 1.18, 0.036, 0.075, 0.12)
  garage(w, 5.68, b.at(...point(w, 5.68, 0)), 2.65, 0xd7d1c6, false)
  driveway(w, 5.68, 6.13, 6.06, 0xbbaa96)
  gate(side, 10.43, 1.22, 0x403a35, true)
  driveway(side, 10.43, 10.43, 3.06, 0xbbaa96, 1.31)
  for (const u of [2.03, 6.93, 12.75]) windowPane(side, u, y + 0.67, 1.06, 1.41, 2)
  for (const u of [3.24, 13.79]) windowPane(side, u, y - 1.86, 0.84, 1.06, 1)
}

export function fortyFirstWest(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, parts: Part[] = []
  if (id === '0053517' && p.length === 6 && p[0][0] === -8802.26) archedHouse(b, lot, parts, near)
  else if (id === '0081715' && p.length === 4 && p[0][0] === -8846.31) sloatCorner(b, lot, parts, near)
  else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || h.anchor !== p[0][0]) return
    const { wall, left, right } = rowHouse(b, lot, parts, { ...h, project: 'left' })
    skyline(wall, left, right, parts, h, id)
    if (near) {
      upper(left, right, h, id)
      frontPath(wall, h, id)
      if (id === '0135811') bands(new Wall(b, ...p[3], ...p[0]), h.eave, 0x82798f)
      if (id === '0132002') {
        for (let k = 0; k < 9; k++) shrub(wall, 3.59 - k * 0.11, 1.62 + k * 0.91, 0.87 - 0.036 * k)
      }
      if (id === '0123100') {
        const turn = new Wall(b, ...p[5], ...p[6])
        windowPane(turn, turn.len - 1.13, h.eave - 2.4, 1.98, 1.72, 2)
        shrub(left, 0.97, 0.96, 1.87)
        for (let k = 0; k < 18; k++) {
          const u = 1.04 + 0.77 * Math.cos(k * 1.8), v = 1.29 + 0.56 * Math.sin(k * 1.8)
          b.solid('crown', k % 2 ? 0xce8d81 : 0xd5d3cb, ...left.pt(u, lot.base + 0.56 + k * 0.071, v), 0.27, 0.2, 0.25)
        }
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
