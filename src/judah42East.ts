import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, iron, ivory, panel, paneled, point, railing, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { avenueSteps, balcony, crossGate, garageArch, paneledDrive as drive, roomRoof, type AvenueHouse } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { stone } from './vicenteWest'
import type { Access } from './portalSteps'

type House = AvenueHouse & { end?: number; trim: number; width: number; roof: 'slope' | 'gable' | 'flat' | 'hip' }

const homes = new Map<string, House>([
  ['0092961', { anchor: -8568.9, count: 6, edge: 2, outline: 'plain', project: 'left', trim: 0x626a5b,
    paint: 0xa5af91, roof: 'gable', eave: 34.37, peak: 35.49, door: 10.11, garage: 4.69, cut: 6.31, reach: 4.11,
    enamel: 0xaba98c, span: 2.16, width: 1.42, recess: 0 }],
  ['0091524', { anchor: -8584.51, count: 9, edge: 0, outline: 'plain', trim: 0xeee8da,
    paint: 0xc8c5b7, roof: 'slope', eave: 34.39, peak: 35.27, door: 1.89, garage: 5.44, cut: 6.1, reach: 4.78,
    enamel: 0xe1dbcf, span: 2.21, width: 1.76, recess: 0 }],
  ['0090370', { anchor: -8585.38, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xe3dfd9,
    paint: 0xdbdede, roof: 'hip', eave: 34.38, peak: 35.53, door: 1.86, garage: 5.64, cut: 5.96, reach: 4.0,
    enamel: 0xd4ceca, span: 2.33, width: 1.73, recess: 0 }],
  ['0101149', { anchor: -8586.04, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xe5dfcf,
    paint: 0xead5b7, roof: 'hip', eave: 34.35, peak: 35.02, door: 2.09, garage: 5.65, cut: 5.38, reach: 4.06,
    enamel: 0xc3a790, span: 2.42, width: 1.78, recess: 0 }],
  ['0075220', { anchor: -8586.04, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0x464046,
    paint: 0xd9bfb3, roof: 'flat', eave: 34.18, peak: 34.6, door: 5.67, garage: 2.28, cut: 1.96, reach: 4.79,
    enamel: 0xccb6a5, span: 2.24, width: 1.97, recess: 0 }],
  ['0086884', { anchor: -8585.11, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0xe8dfd4,
    paint: 0x736e61, roof: 'hip', eave: 34.28, peak: 35.53, door: 1.89, garage: 5.54, cut: 4.07, reach: 7.19,
    enamel: 0x5e5652, span: 2.68, width: 1.61, recess: 0 }],
  ['0105632', { anchor: -8585.92, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0xe5e2db,
    paint: 0x799be1, roof: 'hip', eave: 34.32, peak: 35.5, door: 1.78, garage: 5.47, cut: 4.1, reach: 7.17,
    enamel: 0x5273b0, span: 2.48, width: 1.72, recess: 0 }],
  ['0069408', { anchor: -8586.63, count: 8, edge: 0, outline: 'plain', trim: 0xf4e8d8,
    paint: 0xdbd7bc, roof: 'flat', eave: 34.62, peak: 35.36, door: 2.12, garage: 5.74, cut: 3.93, reach: 7.03,
    enamel: 0x3d3b38, span: 2.36, width: 1.34, recess: 0 }],
  ['0114961', { anchor: -8587.33, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xa35740,
    paint: 0xcda177, roof: 'gable', eave: 34.18, peak: 35.6, door: 5.84, garage: 1.94, cut: 0.77, reach: 6.79,
    enamel: 0xc5a277, span: 2.43, width: 1.91, recess: 0 }],
  ['0084921', { anchor: -8587.9, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x383535,
    paint: 0xe1d8bb, roof: 'hip', eave: 34.18, peak: 35.3, door: 5.78, garage: 1.96, cut: 1.33, reach: 6.96,
    enamel: 0xcead79, span: 2.52, width: 1.8, recess: 0 }],
  ['0070593', { anchor: -8588.78, count: 5, edge: 0, end: 2, outline: 'plain', trim: 0xe3d8ca,
    paint: 0x929598, roof: 'flat', eave: 33.91, peak: 34.76, door: 0.84, garage: 4.59, cut: 3.87, reach: 6.43,
    enamel: 0x655955, span: 2.83, width: 1.42, recess: 1.36 }],
  ['0069691', { anchor: -8589.41, count: 5, edge: 0, end: 2, outline: 'plain', trim: 0xeae9df,
    paint: 0x439c9a, roof: 'flat', eave: 33.9, peak: 34.54, door: 0.83, garage: 4.37, cut: 4.89, reach: 6.34,
    enamel: 0xc6c3ad, span: 2.75, width: 1.4, recess: 1.42 }],
  ['0052871', { anchor: -8590.23, count: 8, edge: 0, outline: 'plain', trim: 0xf2ebdf,
    paint: 0xd9c5a9, roof: 'slope', eave: 34.18, peak: 35.51, door: 5.55, garage: 1.89, cut: 1.32, reach: 6.98,
    enamel: 0xcbbb9c, span: 2.34, width: 1.16, recess: 0 }],
  ['0050343', { anchor: -8590.93, count: 12, edge: 0, end: 5, outline: 'plain', trim: 0x262b34,
    paint: 0xe6e6d5, roof: 'slope', eave: 33.91, peak: 34.48, door: 6.82, garage: 3.31, cut: 3.21, reach: 6.86,
    enamel: 0xdbd8cc, span: 2.58, width: 1.42, recess: 1.63 }],
  ['0039758', { anchor: -8588.02, count: 12, edge: 2, outline: 'plain', trim: 0xf3eee0,
    paint: 0xddd8c7, roof: 'slope', eave: 33.99, peak: 35.01, door: -0.66, garage: 3.02, cut: 2.58, reach: 6.7,
    enamel: 0xb8b6af, span: 2.53, width: 1.14, recess: 4.02 }],
  ['0076811', { anchor: -8593.82, count: 6, edge: 0, end: 3, outline: 'plain', trim: 0xf4f0e7,
    paint: 0xeadfbc, roof: 'hip', eave: 33.95, peak: 35.6, door: 0.89, garage: 4.65, cut: 4.36, reach: 5.78,
    enamel: 0xc2b9a6, span: 2.73, width: 1.32, recess: 1.72 }],
  ['0085142', { anchor: -8576.93, count: 10, edge: 6, end: 9, outline: 'plain', trim: 0xf1ece1,
    paint: 0xcbc2b2, roof: 'hip', eave: 34.07, peak: 35.14, door: 0.82, garage: 4.43, cut: 4.9, reach: 5.49,
    enamel: 0xcfcbc0, span: 2.49, width: 1.38, recess: 1.77 }],
  ['0072592', { anchor: -8594.29, count: 4, edge: 0, outline: 'plain', trim: 0xf3e7d6,
    paint: 0xe19b88, roof: 'gable', eave: 33.93, peak: 35.02, door: 0.84, garage: 4.48, cut: 4.42, reach: 6.64,
    enamel: 0xd0c7b9, span: 2.53, width: 1.28, recess: 0 }],
  ['0070536', { anchor: -8595.3, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0x5d6874,
    paint: 0xc6cdd0, roof: 'flat', eave: 33.99, peak: 34.38, door: 0.83, garage: 4.67, cut: 4.34, reach: 6.58,
    enamel: 0xd2cbc6, span: 2.55, width: 1.48, recess: 0 }],
  ['0072443', { anchor: -8597.73, count: 4, edge: 0, outline: 'plain', trim: 0x882a29,
    paint: 0xf5ece6, roof: 'hip', eave: 33.77, peak: 34.48, door: 0.83, garage: 5.11, cut: 4.9, reach: 4.8,
    enamel: 0xb4a495, span: 2.51, width: 1.37, recess: 1.64 }],
  ['0143226', { anchor: -8598.62, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xd0b692,
    paint: 0xeae7df, roof: 'hip', eave: 33.6, peak: 34.28, door: 1.74, garage: 5.37, cut: 5.32, reach: 4.7,
    enamel: 0xe3ded0, span: 2.49, width: 1.53, recess: 0 }],
  ['0143269', { anchor: -8599.46, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x2d5355,
    paint: 0xe1e1d0, roof: 'hip', eave: 33.71, peak: 35.09, door: 2.01, garage: 5.54, cut: 5.63, reach: 4.76,
    enamel: 0x155566, span: 2.67, width: 1.53, recess: 0 }],
  ['0141411', { anchor: -8600.12, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xebebe3,
    paint: 0xd8d6ce, roof: 'flat', eave: 33.39, peak: 33.87, door: 1.91, garage: 5.91, cut: 4.94, reach: 4.75,
    enamel: 0xd2bb9b, span: 2.41, width: 1.43, recess: 0 }],
  ['0142098', { anchor: -8589.34, count: 4, edge: 1, outline: 'plain', project: 'right', trim: 0xe9e2d8,
    paint: 0xb8a589, roof: 'hip', eave: 33.48, peak: 34.3, door: 5.19, garage: 1.64, cut: 1.81, reach: 4.82,
    enamel: 0x322c27, span: 2.39, width: 2.07, recess: 0 }],
])

export const judah42EastSite = (id: string) => homes.has(id)

function crown(w: Wall, x: number, width: number, y: number, color: number) {
  arch(w, x, y, width / 2, 0.12, 0.39, 0.06, color, color)
  w.ledge(ivory, x, y + 0.04, width + 0.09, 0.085, 0.19, 0.08)
}

function lower(w: Wall, h: House, id: string) {
  const { garage: g, span, width, door, enamel, paint } = h
  const y = drive(w, h, g, ['0092961', '0090370', '0084921', '0052871', '0143269'].includes(id) ? 2 : 0)
  if (id === '0114961') {
    stone(w, 0, w.len, y - 0.12, y + 2.46, true)
    paneled(w, g, span, y, h.trim, enamel)
  }
  if (id === '0105632') for (const sign of [-1, 1]) roundel(w, g + sign * 0.59, y + 1.67, 0.23, 14, 0.15)
  if (id === '0070536') paneled(w, g, span, y, 0x563b29, enamel)
  if (id === '0072443' || id === '0069691' || id === '0070593' || id === '0076811' || id === '0052871')
    garageArch(w, g, span, y, paint)
  if (id === '0072443') {
    roundel(w, 2.87, y + 1.89, 0.42, 16, 0.07)
    for (const angle of [0, Math.PI / 2]) {
      const dx = 0.46 * Math.cos(angle), dy = 0.46 * Math.sin(angle)
      w.b.rod(h.trim, w.pt(2.87 + dx, y + 1.89 + dy, 0.16), w.pt(2.87 - dx, y + 1.89 - dy, 0.16), 0.054)
    }
    shrub(w, 2.66, 1.32, 1.42)
  }
  if (h.recess || id === '0092961') return
  if (id === '0091524') {
    gate(w, door, width, 0x754429, true)
    shrub(w, 3.42, 1.13, 2.31)
  } else if (id === '0142098') {
    gate(w, door, width, 0x282224, true)
    roundel(w, 3.32, y + 1.57, 0.21, 4, 0.07)
  } else if (id === '0072592') {
    arch(w, door, y + 0.02, width / 2 + 0.04, 1.98, 0.55, 0.026, 0x9c503d, 0x462a22)
    gate(w, door, width, 0x543731, true)
    for (const x of [2.47, 6.59]) shrub(w, x, 1.04, 1.23)
  } else if (id === '0052871') {
    gate(w, door, width, 0x795747, true)
    shrub(w, 3.81, 0.91, 1.69)
  } else {
    crossGate(w, h, ['0090370', '0105632', '0114961', '0084921', '0143226'].includes(id))
    if (id === '0084921') shrub(w, 4.11, 1.16, 2.81)
  }
}

function paired(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { trim, eave, paint, roof, peak } = h
  const mid = w.len / 2
  const room = (side: 'left' | 'right') => {
    const x = mid * (side === 'left' ? 0.5 : 1.5)
    return h.project === side ? projection(w, parts, x, mid, eave - 3.21, eave, paint)
      : panel(w, x - mid / 2, x + mid / 2, 0)
  }
  const l = room('left'), r = room('right')
  const tile = id === '0091524' ? 0x963f32 : id === '0114961' ? 0x9f694b :
    id === '0084921' || id.startsWith('014') ? 0x494542 : 0x725345
  if (id === '0092961') {
    roomRoof(l, parts, h, 'hip', tile, 34.91)
    roomRoof(r, parts, h, 'gable', tile)
    block(w, parts, w.len - 0.42, 0.7, 0, 0.83, eave, 35.74, paint)
  } else if (id === '0114961') {
    roomRoof(l, parts, h, 'gable', tile)
    roomRoof(r, parts, h, 'slope', tile, 34.96, 2.64)
  } else if (id === '0090370' || id === '0086884' || id === '0084921') {
    roomRoof(l, parts, h, 'hip', tile, peak, 3.21)
    roomRoof(r, parts, h, 'slope', tile, peak - 0.24, 2.58)
  } else if (id === '0101149' || id === '0105632' || id === '0143226' || id === '0143269') {
    roomRoof(l, parts, h, 'hip', tile, peak, 2.98)
    roomRoof(r, parts, h, 'slope', tile, peak - 0.11, 2.66)
  } else roomRoof(w, parts, h, roof, tile, peak, 2.89)
  if (!near) return
  const y = eave - 2.56
  const window = (a: Wall, width: number, n: number, high = false) =>
    windowPane(a, a.len / 2, high ? y + 0.26 : y, width, high ? 1.48 : 1.82, n, 0.069, trim)
  switch (id) {
    case '0092961':
      window(l, 1.39, 2)
      window(r, 2.14, 2)
      balcony(r, 2.41, y - 0.14, ivory, false)
      roundel(r, r.len / 2, eave + 0.34, 0.16, 8, 0.087)
      break
    case '0091524':
      window(l, 2.28, 2)
      window(r, 2.66, 3)
      balcony(r, 2.98, y - 0.08, ivory, false)
      crown(l, l.len / 2, 2.48, eave - 0.2, paint)
      break
    case '0090370':
      window(l, 1.66, 2)
      window(r, 2.64, 3)
      balcony(r, 3.28, y - 0.29, 0x9d9288, false)
      crown(r, r.len / 2, 2.47, eave - 0.16, paint)
      break
    case '0075220':
      window(l, 2.94, 3)
      window(r, 1.47, 2)
      for (const x of [0.25, r.len - 0.25]) r.ledge(0xe9dace, x, eave - 1.41, 0.23, 3.2, 0.17, 0.07)
      w.ledge(ivory, mid, peak - 0.14, w.len, 0.16, 0.16, 0.08)
      break
    case '0086884':
    case '0105632':
      window(l, 1.62, 2, true)
      window(r, 2.43, id === '0105632' ? 3 : 2)
      if (id === '0086884') railing(r, mid / 2, y - 0.06, 2.49, 0.16)
      else r.ledge(0x516da3, mid / 2, y - 0.07, 2.77, 0.11, 0.33, 0.12)
      break
    case '0069408':
    case '0084921':
    case '0114961': {
      const right = id === '0069408', front = right ? r : l
      window(front, 2.64, 4)
      window(right ? l : r, 1.81, 2, true)
      balcony(front, 2.78, y - 0.24, id === '0114961' ? ivory : iron, false)
      if (id === '0114961') {
        for (const t of [0.42, 0.91, 1.37]) front.ledge(ivory, mid / 2, y + t, 2.56, 0.035, 0.04, 0.15)
      }
      break
    }
    case '0070536':
      window(l, 1.39, 2)
      window(r, 2.66, 2)
      balcony(r, 3.34, y - 0.22, trim, false)
      r.ledge(0x738290, mid / 2, y + 2.03, 2.99, 0.17, 0.45, 0.18)
      break
    case '0142098':
      window(l, 1.58, 2, true)
      window(r, 1.94, 2)
      for (const a of [l, r]) for (let t = y - 0.64; t < eave; t += 0.24)
        a.ledge(0x948270, mid / 2, t, mid, 0.025, 0.03, 0.016)
      break
    default:
      window(l, id === '0141411' ? 2.26 : 1.58, 2)
      window(r, 1.78, 2, true)
      if (id === '0143269') r.ledge(trim, mid / 2, y + 0.17, 2.17, 0.15, 0.39, 0.13)
  }
}

// The middle group has side flights. Leave the entire slot open through
// the upper storey so the camera can climb to the recessed door.
function raised(w: Wall, h: House, id: string, parts: Part[], near: boolean, access?: Access) {
  const { door, eave, trim, paint, garage, recess = 0 } = h
  const porch = id === '0039758', right = id === '0050343', red = id === '0072443'
  const x = porch ? 0 : right ? 0 : 1.67
  const a = panel(w, x, right ? 5.97 : w.len, 0)
  const y = eave - 3.13, u = a.len / 2
  const stair = panel(w, 0, w.len, -recess)
  avenueSteps(stair, h, y, porch ? 4.19 : 3.55, recess, near, access, right ? 1 : -1,
    red ? 0xa45745 : 0xc8c2b6)
  roomRoof(a, parts, h, h.roof, right ? 0x62635a : 0x524946, h.peak, porch ? 1.96 : 3.21)
  if (right) {
    block(w, parts, 0.67, 0.98, 0.12, 1.43, y - 0.34, 35.9, 0xece7dc)
    if (!near) return
    windowPane(w, 3.31, y + 0.61, 2.86, 1.85, 3, 0.091, trim)
    for (const v of [1.24, 5.16]) shrub(w, v, 0.77, 2.14)
    w.ledge(paint, door, y + 2.58, 1.89, 0.38, 1.16, -1.09)
  } else if (porch) {
    if (!near) return
    for (const t of [1.85, 4.36]) windowPane(w, t, y + 0.19, 1.65, 2.04, 2, 0.064, ivory)
    balcony(w, w.len - 0.04, y, ivory, false)
    for (const t of [0.13, u, w.len - 0.13]) w.ledge(ivory, t, y + 1.51, 0.11, 3.02, 0.12, 0.55)
    w.ledge(0x786751, u, eave - 0.08, w.len + 0.09, 0.21, 0.93, 0.41)
  } else if (id === '0070593' || id === '0069691') {
    const green = id === '0069691'
    const faces = bay(a, [[0.57, -0.04], [0.57, 0.21], [1.43, 0.63], [u - 0.52, 0.8],
      [u + 0.52, 0.8], [a.len - 1.43, 0.63], [a.len - 0.57, 0.21], [a.len - 0.57, -0.04]],
    y - 0.14, eave - 0.16, paint, parts)
    if (!near) return
    for (const side of faces.slice(1, -1)) {
      const center = side.len / 2
      windowPane(side, center, y + 0.57, side.len - 0.12, 1.79, 1, 0.055, trim)
      if (green) roundel(side, center, y + 2.72, 0.091, 4, 0.082)
      side.ledge(0xa34f39, side.len / 2, eave - 0.13, side.len + 0.09, 0.19, 0.32, 0.083)
    }
    if (green) shrub(w, 2.11, 1.11, 1.27)
    else crown(a, u, a.len * 0.83, eave + 0.34, paint)
    arch(stair, door, y, 0.55, 1.91, 0.42, 0.084, paint, 0x342e30)
  } else if (red) {
    block(w, parts, w.len - 0.66, 0.68, 0, 0.89, eave, 35.3, paint)
    if (!near) return
    stair.face('flat', 0x354958, door - 0.53, y, 1.06, 2.13, 0.093)
    windowPane(w, 3.02, y + 0.71, 2.24, 1.81, 2, 0.054, trim)
    windowPane(w, 5.97, y + 0.47, 1.18, 2.12, 2, 0.081, trim)
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++)
      w.ledge(trim, 5.97 + s * 0.81, y + 0.53 + i * 0.18, 0.51, 0.164, 0.13, 0.077)
    balcony(panel(w, 4.72, 7.22, 0), 2.41, y + 0.36, trim, false)
  } else {
    const tan = id === '0076811'
    const front = projection(w, parts, garage, 3.98, y - 0.23, eave, paint)
    if (!near) return
    crown(front, 1.99, 3.59, eave - 0.36, trim)
    windowPane(front, 1.99, y + 0.36, 3.12, 2.13, 3, 0.064, ivory)
    balcony(front, 3.41, y + 0.11, iron, false)
    if (!tan) {
      roundel(front, 1.99, eave - 0.32, 0.16, 6, 0.19)
      w.ledge(paint, door, y + 2.46, 1.66, 0.42, 1.72, -0.89)
    }
  }
}

function center(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const pink = id === '0072592', y = h.eave - 3.12
  const main = projection(w, parts, pink ? 4.52 : 1.99, 3.85, y - 0.26, h.eave, h.paint)
  roomRoof(pink ? main : w, parts, h, h.roof, pink ? 0x993e2a : 0x51463f)
  block(w, parts, pink ? 6.67 : 0.49, 0.76, 0.02, 1.23, h.eave, pink ? 35.3 : 36.3, h.paint)
  if (!near) return
  windowPane(main, 1.925, y + 0.23, pink ? 2.94 : 1.75, 2.08, 3, 0.042, h.trim)
  balcony(main, pink ? 3.13 : 2.91, y + 0.14, iron, false)
  if (pink) {
    arch(w, h.door, y, 0.65, 1.05, 0.59, 0.043, h.paint, 0x694330)
    w.ledge(0x9a4934, h.door, y - 0.04, 1.69, 0.26, 0.39, 0.13)
  } else {
    windowPane(w, 5.69, y + 0.66, 1.78, 1.76, 3, 0.041, ivory)
    crown(main, 1.925, 2.38, h.eave - 0.32, h.paint)
  }
}

export function judah42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const end = h.end ?? (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  const ring = [p[h.edge], ...p.slice(end, h.edge > end ? h.edge : p.length)]
  if (h.edge < end) ring.push(...p.slice(0, h.edge))
  if (h.recess && id !== '0039758') {
    const l = h.door - h.width / 2 - 0.06, r = h.door + h.width / 2 + 0.06
    ring.splice(1, 0, point(w, l, 0), point(w, l, -h.recess), point(w, r, -h.recess), point(w, r, 0))
  }
  shell(b, parts, ring, lot.base - 1, h.eave, h.paint)
  if (h.recess) raised(w, h, id, parts, near, access)
  else if (id === '0052871' || id === '0072592') center(w, h, id, parts, near)
  else paired(w, h, id, parts, near)
  if (near) {
    lower(w, h, id)
    if (id === '0092961') {
      const side = new Wall(b, ...p[1], ...p[2])
      const y = b.at(...point(side, h.door, 0))
      arch(side, h.door, y, h.width / 2, 1.98, 0.44, 0.027, h.paint, iron)
      gate(side, h.door, h.width, iron, true)
      windowPane(side, 13.07, y + 0.91, 0.98, 1.36, 2, 0.045, h.trim)
      for (const u of [3.51, 7.87, 12.87]) windowPane(side, u, y + 3.43, 1.72, 1.65, 2, 0.061, h.trim)
    } else if (id === '0142098') {
      const side = new Wall(b, ...p[2], ...p[3])
      for (const u of [1.12, 10.78]) windowPane(side, u, h.eave - 2.47, 1.76, 1.66, 2, 0.06, ivory)
      windowPane(side, 9.56, h.eave - 4.93, 1.38, 1.32, 3, 0.08, iron)
      for (let i = 0; i < 23; i++) side.ledge(0x8e7c6b, side.len / 2, h.eave - 0.21 - 0.26 * i, side.len, 0.019, 0.024, 0.014)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
