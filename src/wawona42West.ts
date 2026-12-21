import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { balcony } from './rowHouse'
import { driveway } from './forestView'
import { pairedCap, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0125789', { anchor: -8883.07, count: 6, edge: 4, end: 1, outline: 'plain', project: 'right', trim: 0xfafaf2,
    paint: 0x93a39c, roof: 'hip', eave: 26.95, peak: 28.06, door: 5.66, garage: 1.97, cut: 2.62, reach: 4.28,
    enamel: 0x393e41, span: 2.85, width: 2.6, recess: .71 }],
  ['0125761', { anchor: -8884.66, count: 6, edge: 4, end: 1, outline: 'plain', project: 'right', trim: 0xfbfaf5,
    paint: 0xe1e3dc, roof: 'hip', eave: 26.91, peak: 28.7, door: 5.69, garage: 1.97, cut: 2.99, reach: 5.0,
    enamel: 0xebe8dc, span: 2.84, width: 2.72, recess: .47 }],
  ['0113448', { anchor: -8886.3, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xfffbf5,
    paint: 0xe5d2ce, roof: 'hip', eave: 26.81, peak: 27.93, door: 5.73, garage: 1.93, cut: 2.63, reach: 5.53,
    enamel: 0xf8f5f1, span: 2.82, width: 2.64, recess: .7 }],
  ['0103881', { anchor: -8888.2, count: 10, edge: 8, end: 1, outline: 'plain', project: 'left', trim: 0xf3efe0,
    paint: 0xd8b399, roof: 'hip', eave: 26.74, peak: 27.92, door: 1.95, garage: 5.79, cut: 6.35, reach: 6.04,
    enamel: 0xd5cdc0, span: 2.78, width: 2.51, recess: .69 }],
  ['0139783', { anchor: -8889.01, count: 6, edge: 4, end: 1, outline: 'plain', project: 'left', trim: 0x393a3c,
    paint: 0xeeeae2, roof: 'gable', eave: 26.74, peak: 28.17, door: 1.91, garage: 5.69, cut: 6.6, reach: 6.58,
    enamel: 0xe4e0d9, span: 2.82, width: 2.52, recess: .69 }],
  ['0097912', { anchor: -8889.05, count: 8, edge: 7, outline: 'plain', project: 'left', trim: 0xececea,
    paint: 0x84868a, roof: 'flat', eave: 26.68, peak: 27.29, door: 1.96, garage: 5.76, cut: 5.73, reach: 6.54,
    enamel: 0x666769, span: 2.82, width: 2.72, recess: 1.49 }],
  ['0138814', { anchor: -8889.96, count: 4, edge: 3, outline: 'plain', project: 'right', trim: 0xfcf8ef,
    paint: 0xd5b993, roof: 'gable', eave: 26.49, peak: 28.07, door: 1.93, garage: 5.68, cut: 6.24, reach: 6.87,
    enamel: 0xeae4d6, span: 2.85, width: 2.48, recess: .19 }],
  ['0071872', { anchor: -8890.56, count: 4, edge: 3, outline: 'plain', project: 'right', trim: 0xf3f1e8,
    paint: 0x819348, roof: 'gable', eave: 26.44, peak: 28.02, door: 1.94, garage: 5.68, cut: 6.3, reach: 6.62,
    enamel: 0x33452e, span: 2.84, width: 2.51, recess: .68 }],
  ['0067934', { anchor: -8892.9, count: 8, edge: 6, end: 1, outline: 'plain', project: 'left', trim: 0xf3f3ed,
    paint: 0xece5d8, roof: 'hip', eave: 26.41, peak: 27.58, door: 1.9, garage: 5.73, cut: 6.62, reach: 7.1,
    enamel: 0xc6bfb2, span: 2.82, width: 2.67, recess: .64 }],
  ['0081326', { anchor: -8893.73, count: 8, edge: 6, end: 1, outline: 'plain', project: 'left', trim: 0xfffff6,
    paint: 0xbcc3d1, roof: 'flat', eave: 26.48, peak: 27.38, door: 1.97, garage: 5.74, cut: 6.65, reach: 7.15,
    enamel: 0xeeeff4, span: 2.83, width: 2.58, recess: .66 }],
  ['0135875', { anchor: -8894.46, count: 6, edge: 4, end: 1, outline: 'plain', project: 'left', trim: 0xfdfaf4,
    paint: 0xe1dcc7, roof: 'gable', eave: 26.38, peak: 27.73, door: 1.94, garage: 5.71, cut: 6.48, reach: 7.1,
    enamel: 0xeae2cf, span: 2.84, width: 2.57, recess: .79 }],
  ['0136264', { anchor: -8895.25, count: 6, edge: 4, end: 1, outline: 'plain', project: 'left', trim: 0xccc9c1,
    paint: 0xe7e6e3, roof: 'flat', eave: 26.32, peak: 27.29, door: 1.93, garage: 5.75, cut: 6.55, reach: 7.06,
    enamel: 0xeeece6, span: 2.86, width: 2.44, recess: .24 }],
  ['0136872', { anchor: -8895.82, count: 6, edge: 4, end: 1, outline: 'plain', project: 'right', trim: 0xf7f5ee,
    paint: 0xded4be, roof: 'hip', eave: 26.3, peak: 27.47, door: 5.71, garage: 1.89, cut: 2.62, reach: 7.36,
    enamel: 0xe5dcc4, span: 2.81, width: 2.6, recess: .66 }],
  ['0120255', { anchor: -8881.97, count: 6, edge: 4, end: 1, outline: 'plain', project: 'right', trim: 0x943e32,
    paint: 0xb8a475, roof: 'flat', eave: 26.96, peak: 27.96, door: 5.94, garage: 2.15, cut: 2.6, reach: 5.07,
    enamel: 0xebe5db, span: 2.86, width: 2.65, recess: .67 }],
])

const mustard = '0120255', mint = '0125789', slate = '0125761', pink = '0113448', bronze = '0103881'
const white = '0139783', gray = '0097912', tan = '0138814', olive = '0071872', cream = '0067934'
const blue = '0081326', ivoryPeak = '0135875', redDrive = '0136264', rails = '0136872', sloat = '0095196'

export const wawona42WestSite = (id: string) => id === sloat || homes.has(id)

function upper(l: Wall, r: Wall, h: PairHouse, id: string) {
  const { trim, eave } = h, a = l.len / 2
  const wide = [mustard, mint, slate, pink, bronze, white, gray, rails].includes(id)
  const left = id === gray ? 2.82 : wide ? 2.36 : 1.43
  const right = [mint, slate, pink, rails].includes(id) ? 1.57 : id === gray ? 2.44 : 2.12
  const y = eave - 2.44
  if ([mustard, pink, rails, gray, blue].includes(id)) {
    const vertical = id !== rails && id !== gray && id !== blue
    const color = id === blue ? 0x989fae : id === pink ? 0xb2c9cc : h.paint
    const n = vertical ? 17 : 10
    for (let i = 0; i < n; i++) {
      if (vertical) r.ledge(color, (i + 0.5) * r.len / n, eave - 1.45, 0.032, 2.9, 0.043, 0.03)
      else r.ledge(color, a, eave - (i + 0.5) * 2.9 / n, r.len, 0.281, 0.056, 0.036)
    }
  }
  const picture = [mustard, mint, slate].includes(id)
  windowPane(l, a, y, left, 1.79, picture || id === gray ? 1 : wide ? 3 : 2, 0.073, trim)
  windowPane(r, a, y + 0.09, right, 1.76, id === olive ? 3 : 2, 0.081, trim)
  if (picture) {
    // One broad picture window with narrow opening lights at the sides.
    for (const s of [-1, 1]) {
      l.ledge(trim, a + s * 0.66, y + 0.89, 0.068, 1.79, 0.052, 0.19)
      if (id !== slate) l.ledge(trim, a + s * 0.92, y + 0.79, 0.5, 0.061, 0.057, 0.19)
    }
  }
  if ([slate, pink].includes(id)) l.ledge(trim, a, y + 0.46, left, 0.093, 0.06, 0.204)
  if ([cream, blue, ivoryPeak, redDrive].includes(id)) r.ledge(trim, a, y + 0.48, right, 0.074, 0.06, 0.16)
  if ([mint, slate].includes(id)) shutters(r, y + 0.11, right, id === mint ? 0x4e5559 : ivory, id === slate)
  if (id === cream) shutters(l, y, left, 0xf7f6f3, false)
  if ([mustard, mint, bronze, white, rails].includes(id))
    balcony(l, left + 0.43, y - 0.15, id === bronze ? 0x47617a : id === rails ? 0xa19b92 : iron, false)
  if (id === rails) balcony(r, 3.51, y - 0.17, 0xa19b92, false)
  if (id === gray) {
    l.ledge(trim, a - 0.59, y + 0.89, 0.088, 1.79, 0.064, 0.16)
    for (const v of [0.59, 1.19]) {
      l.ledge(trim, a - 1, y + v, 0.82, 0.088, 0.068, 0.16)
      r.ledge(trim, a, y + v + 0.09, right, 0.088, 0.068, 0.16)
    }
    l.ledge(h.paint, a, eave + 0.059, l.len + 0.17, 0.19, 0.78, 0.29)
    r.ledge(h.paint, a, h.peak - 0.01, r.len, 0.21, 0.5, 0.22)
  }
  if (id === tan || id === olive) {
    for (let j = -3; j <= 3; j++) {
      const span = id === tan ? 0.35 : Math.sqrt(16 - j * j) * 0.123
      r.ledge(iron, a, eave + 0.42 + j * 0.062, span, 0.043, 0.071, 0.22)
    }
    if (id === tan) for (const k of [-1, 1]) r.ledge(ivory, a + k * 0.205, eave + 0.42, 0.066, 0.59, 0.071, 0.22)
  }
  if (id === blue || id === ivoryPeak) {
    l.ledge(ivory, a, y - 0.19, left + 0.51, 0.12, 0.38, 0.16)
    for (const k of [-1, 0, 1]) l.ledge(ivory, a + k * 0.59, y - 0.31, 0.13, 0.22, 0.24, 0.12)
  }
}

function lower(w: Wall, h: PairHouse, id: string) {
  const { door, width, garage, reach, recess } = h
  const color = id === mint ? 0xa4b8b0 : id === pink ? 0xadc0c2 : id === olive ? h.paint
    : id === blue ? 0xa1a6ae : id === rails ? 0x77766d : id === mustard ? 0xeee9dc : h.enamel
  const drive = id === redDrive ? 0xac5f51 : 0xada598
  const floor = pairDrive(w, h, color, [gray, olive, blue, cream].includes(id) ? 3 : id === white ? 2 : 0, drive)
  if (id === mustard) for (const s of [-1, 1])
    w.ledge(h.trim, garage + s * 1.47, floor + 1.13, 0.12, 2.34, 0.089, 0.11)
  if ([tan, ivoryPeak, redDrive, rails].includes(id)) for (const s of [-1, 1]) {
    const x = garage + s * 0.62
    windowPane(w, x, floor + 1.68, 1.09, 0.35, 3, 0.148, h.enamel)
    for (const j of [-1, 1])
      w.b.rod(h.enamel, w.pt(x, floor + 1.68, 0.21), w.pt(x + j * 0.46, floor + 2.01, 0.21), 0.042)
  }
  const back = panel(w, 0, w.len, -(recess ?? 0))
  const y = w.b.at(...point(back, door, 0))
  if (id === gray) {
    back.face('flat', 0x352f2c, door - width / 2, y - 0.15, width, 2.71, 0.04)
    windowPane(back, door + 0.77, y + 0.23, 0.81, 1.94, 3, 0.079, iron)
    for (let j = 0; j < 22; j++) w.ledge(0xaf6c59, 3.68, y + j * 0.13, 0.52, 0.107, 0.077, 0.05)
    driveway(w, door, door, reach, 0xa9a298, 1.1)
    for (const x of [0.71, 3.26]) driveway(w, x, x, reach, 0x56753c, 1.41)
  } else if (id === tan || id === mustard || id === redDrive) {
    gate(back, door, width, id === redDrive ? 0xbcaaa2 : ivory, true)
    driveway(back, door, door, reach + (recess ?? 0), drive, width)
    if (id !== redDrive) for (let j = 0; j < 8; j++) {
      const x = door - width / 2 + j * width / 8
      w.b.rod(ivory, back.pt(x, y + 0.11, 0.19), back.pt(x + width / 8, y + 2.23, 0.19), 0.047)
    }
  } else {
    const round = id === slate || id === white || id === ivoryPeak
    pairEntry(w, h, round ? 'round' : id === blue || id === pink ? 'cross' : 'bars')
    if (id === slate || id === white) {
      back.ledge(0x898580, door, y + 1.16, width, 0.04, 0.043, 0.18)
      for (const s of [-1, 0, 1]) back.ledge(0x898580, door + 0.69 * s, y + 1.11, 0.048, 2.17, 0.046, 0.18)
    }
  }
}

function corner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, w = new Wall(b, ...p[7], ...p[8])
  // Carry the ground wall through the two doors. The shuttered room
  // overhangs the left garage and the narrow barred window next to it.
  const paint = 0xb8afa2
  shell(b, parts, [p[5], point(w, 7.35, 0), ...p.slice(1, 5)], 19.08, 26.38, paint)
  const end = projection(w, parts, -7.87, 3.89, 22.97, 26.48, paint)
  const bay = projection(w, parts, 1.94, 3.86, 23.04, 26.7, paint)
  for (const wall of [panel(w, -9.98, 7.35, 0), bay]) {
    const y = wall === bay ? 26.7 : 26.38
    for (const height of [23.02, y - 0.03]) wall.ledge(ivory, wall.len / 2, height, wall.len, 0.115, 0.26, 0.091)
  }
  block(w, parts, -1.98, 0.81, -0.23, 0.81, 26.24, 27.15, paint, ivory)
  if (!near) return
  windowPane(end, 1.36, 23.58, 1.64, 1.86, 2, 0.07)
  const side = new Wall(b, ...p[4], ...p[5])
  windowPane(side, side.len - 1.19, 23.62, 1.14, 1.85, 2, 0.06)
  windowPane(bay, 1.93, 23.65, 1.64, 1.85, 2, 0.08)
  shutters(bay, 23.65, 1.64, 0x958c80, false)
  for (const x of [4.72, 6.53]) windowPane(w, x, 24.31, 0.9, 1.23, 2, 0.07)
  windowPane(w, 0.63, 21.31, 0.87, 1.16, 2, 0.07)
  for (let j = -3; j <= 3; j++) w.ledge(iron, 0.63 + j * 0.126, 21.91, 0.04, 1.24, 0.06, 0.16)
  for (const x of [2.95, 6]) {
    paneled(w, x, 2.64, b.at(...point(w, x, 0)), ivory, 0xbbafa1)
    driveway(w, x, x - 0.91, 6.29, 0x994b41, 3.16)
  }
  for (let i = 0; i < 9; i++) shrub(w, 0.15 - i * 0.98, 5.85, 1.16)
  const y = b.at(...point(w, -2.45, 2.68))
  b.post(0x695041, ...w.pt(-2.45, y, 2.68), 3.83, 0.24)
  for (const j of [-1, 0, 1]) b.solid('crown', j === 0 ? 0x425937 : 0x3c5033,
    ...w.pt(-2.81 + j * 1.46, y + (j === 0 ? 4.87 : 4.07), 2.68), 3.95, 4.38, 4.18)
}

function yard(w: Wall, h: PairHouse, id: string) {
  if (id === mint) {
    const y = w.b.at(...point(w, 3.95, 2.64))
    w.b.post(0x866e4d, ...w.pt(3.95, y, 2.64), 2.87, 0.067)
    w.b.solid('crown', 0x5d693d, ...w.pt(3.95, y + 2.91, 2.64), 0.72, 1.55, 0.76)
    for (const x of [3.49, 6.9]) shrub(w, x, 1.53, 1.28)
  } else if ([slate, pink, white, olive, ivoryPeak, redDrive, rails].includes(id)) {
    shrub(w, 3.81, 1.45, id === olive || id === rails ? 1.58 : 1.09)
    if (id === pink || id === ivoryPeak || id === rails) shrub(w, 7.21, 1.34, 1.42)
  }
  if (id === mustard) {
    w.ledge(h.paint, 5.94, h.peak, 4.43, 0.18, 1.29, 0.91)
    w.ledge(h.trim, 5.94, h.peak + 0.07, 4.46, 0.069, 1.33, 0.94)
    for (const x of [4.08, 7.69]) shrub(w, x, 1.12, 1.48)
  }
}

export function wawona42West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot
  const parts: Part[] = []
  if (id === sloat) {
    if (p.length !== 10 || p[0][0] !== -8897.31) return
    corner(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    const tile = [bronze, olive, ivoryPeak, pink].includes(id) ? 0x765848 : 0x585755
    const { w, l, r } = id === rails || id === mint
      ? pairedCap(b, lot, parts, h, tile)
      : pairedRooms(b, lot, parts, h, tile, id === pink ? 0xb2c9cc : h.paint, id === cream ? 'hip' : 'slope')
    if (id === slate) {
      // A steep shingled apron flares out below the taller right crown.
      for (const face of [l, r]) {
        const span = face.len, rise = face === r ? 1.63 : 0.99
        const low = h.eave, top = low + rise
        const inset = face === r ? 0.98 : 0.25
        b.quad('flat', tile, face.pt(0, low, 0.14), face.pt(span, low, 0.14),
          face.pt(span - inset, top, -0.45), face.pt(inset, top, -0.45))
        face.ledge(ivory, span / 2, low, span, 0.115, 0.36, 0.071)
        if (near) for (let j = 1; j <= 5; j++)
          face.ledge(0x494844, span / 2, low + rise * j / 6, span - inset * j / 3, 0.037, 0.046, 0.15 - 0.59 * j / 6)
      }
    }
    if ([cream, blue, redDrive, rails].includes(id)) {
      const x = w.len / 2 - 0.31, top = h.peak + 0.62
      block(w, parts, x, 0.71, -0.38, 0.71, h.eave - 0.09, top, h.paint)
      w.ledge(iron, x, top + 0.17, 0.23, 0.36, 0.23, -0.69)
      w.ledge(iron, x, top + 0.33, 0.48, 0.072, 0.48, -0.69)
    }
    if (id === blue) {
      const y = b.at(...point(w, 0.14, h.reach))
      block(w, parts, 0.14, 0.18, h.reach, h.reach, y - 0.31, y + 1.17, 0xaa9174)
    }
    if (near) {
      lower(w, h, id)
      upper(l, r, h, id)
      yard(w, h, id)
      if (id === mustard) {
        const side = new Wall(b, ...p[1], ...p[2])
        for (const x of [1.31, 5.28, 8.53, 12.28]) windowPane(side, x, 24.62, 1.32, 1.69, 2, 0.062, h.trim)
        windowPane(side, 4.57, 22.31, 1.19, 1.17, 4, 0.066, h.trim)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
