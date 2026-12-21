import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, railing, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { gate, projection } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, garageArch, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'

const homes = new Map<string, House>([
  ['0086992', { anchor: -8548.91, count: 6, edge: 4, outline: 'plain', trim: 0x50312a,
    paint: 0xd1be78, roof: 'hip', eave: 38.32, peak: 40.04, door: 0.68, garage: 4.32, cut: 4.34, reach: 8.62,
    enamel: 0x852f2c, span: 2.64, width: 1.25, recess: 0 }],
  ['0035857', { anchor: -8556.32, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x4d4542,
    paint: 0xc8b69e, roof: 'hip', eave: 38.42, peak: 39.58, door: 5.61, garage: 2.04, cut: 2.84, reach: 8.79,
    enamel: 0xc4b7a7, span: 2.36, width: 2.12, recess: 0.89 }],
  ['0127434', { anchor: -8548.92, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1ede6,
    paint: 0xe7e1d9, roof: 'gable', eave: 38.53, peak: 40.13, door: 5.54, garage: 1.86, cut: 1.87, reach: 9.25,
    enamel: 0xded4c8, span: 2.36, width: 1.54, recess: 0 }],
  ['0127285', { anchor: -8550.24, count: 4, edge: 2, outline: 'plain', trim: 0x36353e,
    paint: 0xb4ac87, roof: 'hip', eave: 38.49, peak: 39.75, door: 5.54, garage: 2.13, cut: 2.47, reach: 9.94,
    enamel: 0x302d2c, span: 2.36, width: 2.34, recess: 0.46 }],
  ['0131762', { anchor: -8551.5, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x93605b,
    paint: 0xddb1a5, roof: 'hip', eave: 38.53, peak: 40.32, door: 5.84, garage: 2.1, cut: 3.41, reach: 10.86,
    enamel: 0xc2978a, span: 2.36, width: 1.66, recess: 0 }],
  ['0119525', { anchor: -8554.37, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe6edf1,
    paint: 0xc2d1dd, roof: 'gable', eave: 38.6, peak: 40.19, door: 5.8, garage: 1.97, cut: 1.93, reach: 11.65,
    enamel: 0xa3a8ad, span: 2.36, width: 1.66, recess: 0 }],
  ['0087132', { anchor: -8555.14, count: 8, edge: 6, outline: 'plain', trim: 0xe9e6da,
    paint: 0xd6c6a9, roof: 'hip', eave: 38.67, peak: 40.16, door: 5.68, garage: 2.24, cut: 2.2, reach: 11.59,
    enamel: 0xb89f8e, span: 2.36, width: 1.89, recess: 0 }],
  ['0115482', { anchor: -8555.95, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xd6cfc3,
    paint: 0xb4ac93, roof: 'gable', eave: 38.69, peak: 40.22, door: 5.68, garage: 1.87, cut: 1.26, reach: 11.23,
    enamel: 0xb9ad9f, span: 2.36, width: 1.91, recess: 0 }],
  ['0014406', { anchor: -8543.6, count: 10, edge: 0, outline: 'plain', trim: 0xf1f0ed,
    paint: 0xe2e1db, roof: 'hip', eave: 38.8, peak: 40.08, door: 5.97, garage: 2.24, cut: 2.18, reach: 11.12,
    enamel: 0xe0ddcf, span: 2.36, width: 1.7, recess: 0 }],
  ['0119308', { anchor: -8558.27, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x294660,
    paint: 0xe6e4db, roof: 'hip', eave: 38.86, peak: 40.79, door: 5.79, garage: 2.09, cut: 2.71, reach: 11.64,
    enamel: 0xd3caba, span: 2.36, width: 1.67, recess: 0 }],
  ['0113850', { anchor: -8559.05, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xded9c9,
    paint: 0xe1d7af, roof: 'gable', eave: 38.9, peak: 40.48, door: 5.69, garage: 2.17, cut: 1.35, reach: 11.32,
    enamel: 0xe2dfd8, span: 2.36, width: 1.82, recess: 0 }],
  ['0113666', { anchor: -8560.01, count: 4, edge: 2, outline: 'plain', trim: 0xd5d2cd,
    paint: 0xc9c8be, roof: 'hip', eave: 38.91, peak: 40.53, door: 5.58, garage: 2.17, cut: 2.68, reach: 11.55,
    enamel: 0xb5aba0, span: 2.36, width: 1.73, recess: 0 }],
  ['0027468', { anchor: -8560.76, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe1dcd0,
    paint: 0xd8c299, roof: 'hip', eave: 38.99, peak: 40.14, door: 5.63, garage: 2.18, cut: 2.47, reach: 11.79,
    enamel: 0xd0b498, span: 2.36, width: 1.68, recess: 0 }],
  ['0110142', { anchor: -8561.52, count: 6, edge: 4, outline: 'plain', trim: 0xf4e8d3,
    paint: 0xc6b19a, roof: 'hip', eave: 39.06, peak: 40.87, door: 5.04, garage: 1.96, cut: 1.33, reach: 11.43,
    enamel: 0xc6aa96, span: 2.36, width: 1.38, recess: 0 }],
  ['0102635', { anchor: -8562.25, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe8e3dc,
    paint: 0xcfbda8, roof: 'gable', eave: 39.14, peak: 40.7, door: 5.93, garage: 2.1, cut: 2.07, reach: 11.44,
    enamel: 0xc4bcb1, span: 2.36, width: 1.67, recess: 0 }],
  ['0107876', { anchor: -8563.14, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xa83148,
    paint: 0xa2c17c, roof: 'flat', eave: 39.21, peak: 39.54, door: 5.48, garage: 2.12, cut: 1.3, reach: 11.06,
    enamel: 0xa46030, span: 2.36, width: 1.57, recess: 0 }],
  ['0085440', { anchor: -8563.96, count: 10, edge: 8, outline: 'plain', project: 'left', trim: 0x607470,
    paint: 0xdbd1ba, roof: 'hip', eave: 39.13, peak: 40.89, door: 5.82, garage: 2.07, cut: 2.89, reach: 11.59,
    enamel: 0xccd1bd, span: 2.36, width: 1.63, recess: 0 }],
  ['0109457', { anchor: -8564.75, count: 4, edge: 2, outline: 'plain', trim: 0xeae8e2,
    paint: 0xbfc5ce, roof: 'hip', eave: 39.13, peak: 40.29, door: 5.76, garage: 2.05, cut: 2.66, reach: 11.11,
    enamel: 0xb7bec2, span: 2.36, width: 1.73, recess: 0 }],
  ['0114897', { anchor: -8565.48, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xd4c19d,
    paint: 0xe2b9b3, roof: 'gable', eave: 39.15, peak: 40.59, door: 5.74, garage: 2.12, cut: 2.19, reach: 11.29,
    enamel: 0xdfcab8, span: 2.36, width: 1.61, recess: 0 }],
  ['0110296', { anchor: -8566.33, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe4e1d8,
    paint: 0xa1997e, roof: 'hip', eave: 39.04, peak: 41.03, door: 5.93, garage: 1.98, cut: 1.77, reach: 11.28,
    enamel: 0xb49b86, span: 2.36, width: 1.69, recess: 0 }],
  ['0093373', { anchor: -8565.66, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xebe7d8,
    paint: 0xd4c4a4, roof: 'gable', eave: 39.15, peak: 40.14, door: 1.69, garage: 5.25, cut: 6.31, reach: 11,
    enamel: 0xbfb3a2, span: 2.64, width: 1.73, recess: 0 }],
  ['0106782', { anchor: -8531.9, count: 8, edge: 7, outline: 'plain', project: 'right', trim: 0xe5dece,
    paint: 0xb4a286, roof: 'hip', eave: 38.34, peak: 39.54, door: 6.72, garage: 1.97, cut: 2.79, reach: 8.4,
    enamel: 0xc6b69d, span: 2.36, width: 1.45, recess: 0 }],
  ['0111552', { anchor: -8567.39, count: 4, edge: 2, outline: 'plain', trim: 0xeeecea,
    paint: 0x757975, roof: 'hip', eave: 39.28, peak: 40.13, door: 7.03, garage: 5.76, cut: 6.02, reach: 10.92,
    enamel: 0xdad8d4, span: 2.36, width: 1.42, recess: 0 }],
])

export const kirkhamAvenueWestSite = (id: string) => homes.has(id) || id === '0168961'

const openings: Record<string, [number, number]> = {
  '0035857': [1.69, 1.36], '0127434': [1.64, 1.14], '0127285': [1.68, 1.58],
  '0131762': [1.63, 1.27], '0119525': [1.58, 1.16], '0087132': [1.53, 1.62],
  '0115482': [1.53, 1.43], '0014406': [2.05, 2], '0119308': [1.63, 1.28],
  '0113850': [1.59, 1.31], '0113666': [1.65, 1.64], '0027468': [2.56, 1.23],
  '0110142': [1.45, 1.51], '0102635': [1.63, 1.35], '0107876': [2.73, 1.36],
  '0085440': [1.67, 1.41], '0109457': [1.92, 1.96], '0114897': [1.56, 1.23],
  '0110296': [1.71, 1.16], '0093373': [1.31, 2.49], '0106782': [2.77, 2.19],
  '0111552': [2.31, 2.37],
}

function gallery(w: Wall, y: number, cross: boolean) {
  balcony(w, w.len, y - 2.96, ivory, cross)
  for (const x of [0.19, w.len / 2, w.len - 0.19]) {
    w.ledge(ivory, x, y - 1.48, 0.073, 2.95, 0.073, 0.55)
    if (cross) for (let j = 0; j < 4; j++) for (const s of [-1, 1])
      w.b.rod(ivory, w.pt(x + s * 0.16, y - 0.72 * j, 0.55), w.pt(x - s * 0.16, y - 0.72 * (j + 1), 0.55), 0.046)
  }
}

function upper(w: Wall, left: Wall, right: Wall, h: House, id: string, long: boolean) {
  const { eave: y, trim = ivory } = h
  for (const [i, r] of [left, right].entries()) {
    const x = r.len / 2, span = openings[id][i]
    const low = long || (i ? ['0127285', '0087132', '0113666', '0110142', '0093373'].includes(id) : id !== '0093373')
    const frame = ['0085440', '0113850', '0114897'].includes(id) ? 0x614f44 : ivory
    windowPane(r, x, y - (low ? 2.51 : 2.05), span, low ? 2.06 : 1.61, span > 2.3 ? 3 : 2, 0.048, frame)
    if (id === '0119308' || id === '0127285') {
      const color = trim
      r.ledge(color, x, y - 2.96, r.len, 0.16, 0.12, 0.09)
      r.ledge(color, x, y - 0.068, r.len, 0.14, 0.12, 0.09)
    }
    if (id === '0127434' || i && (id === '0102635' || id === '0119525')) for (const s of [-1, 1])
      r.ledge(id === '0102635' ? 0x65423a : id === '0119525' ? 0x8393a0 : ivory,
        x + s * (span / 2 + 0.32), y - (low ? 1.48 : 1.24), 0.54, low ? 2.08 : 1.65, 0.072, 0.061)
    if (id === '0127285' || id === '0110142') {
      const color = id === '0127285' ? trim : ivory
      for (const s of [-1, 1]) w.b.rod(color, r.pt(x + s * 0.95, y, 0.2), r.pt(x, y + 0.66, 0.2), 0.096)
      r.ledge(color, x, y, 1.97, 0.081, 0.16)
    }
    if (!i && ['0035857', '0127434', '0119525', '0119308', '0113850', '0114897', '0110296', '0093373', '0106782'].includes(id) ||
        ['0087132', '0110142', '0113666'].includes(id)) {
      const color = ['0035857', '0110142', '0093373'].includes(id) ? iron : id === '0114897' || id === '0119308' ? trim : ivory
      balcony(r, id === '0113850' || id === '0114897' ? r.len - 0.14 : span + 0.34,
        y - 2.73, color, id === '0113850' || id === '0119308')
    }
    if (id === '0085440' || id === '0127434' && i || id === '0119525' && !i) {
      for (let j = 0; j < 11; j++) {
        if (id === '0119525') r.ledge(0x8c9395, (j + 0.5) * r.len / 11, y - 1.46, 0.028, 2.92, 0.021, 0.018)
        else r.ledge(0x948b79, x, y - j * 0.27, r.len, 0.016, 0.021, 0.018)
      }
    }
    if (id === '0110142' || id === '0127285') {
      for (const s of [-1, 1]) r.ledge(id === '0127285' ? trim : 0x684737, x + s * (span / 2 + 0.024),
        y - 1.51, 0.099, 2.06, 0.095, 0.068)
    }
  }
  if (long) {
    w.face('flat', id === '0111552' ? 0x525559 : 0xa4a5a2, 0, y - 3.01, w.len, 3.01, 0.021)
    gallery(w, y, id === '0111552')
  }
  if (['0115482', '0113850', '0114897'].includes(id)) roundel(left, left.len / 2, y + 0.56, 0.215, 16, 0.17)
  if (id === '0093373') for (let j = 0; j < 4; j++)
    right.ledge(iron, right.len / 2, y + 0.21 + j * 0.12, 0.46 - j * 0.064, 0.055, 0.073, 0.15)
  if (id === '0107876') {
    for (const x of [0.15, left.len - 0.15]) left.ledge(trim, x, y - 1.49, 0.32, 3.06, 0.12, 0.047)
    for (const y0 of [y - 2.81, y - 0.19]) left.ledge(trim, left.len / 2, y0, left.len, 0.52, 0.12, 0.047)
    left.ledge(ivory, left.len / 2, y - 0.32, left.len, 0.12, 0.44, 0.15)
    for (let j = 0; j < 14; j++) left.ledge(iron, 0.43 + j * 0.207, y - 1.48, 0.019, 2.09, 0.037, 0.14)
  }
}

function lower(w: Wall, h: House, id: string) {
  const { door: u, width = 1.48, garage: x, span, trim = ivory, enamel, cut, reach, recess = 0 } = h
  const y = w.b.at(...point(w, x, 0))
  const red = ['0119525', '0115482', '0107876', '0027468'].includes(id)
  driveway(w, x, cut, reach, red ? 0xa4574a : 0xb9afa0, span + 0.33)
  if (['0131762', '0119525', '0087132', '0115482', '0027468', '0110142', '0102635', '0085440', '0093373'].includes(id))
    paneled(w, x, span, y, id === '0131762' || id === '0085440' ? trim : ivory, enamel)
  else garage(w, x, y, span, enamel, ['0106782', '0114897', '0113666'].includes(id))
  if (['0035857', '0127434', '0131762', '0087132', '0115482', '0119308', '0113850',
    '0110142', '0085440', '0114897', '0110296', '0093373', '0106782'].includes(id)) garageArch(w, x, span, y, h.paint)
  if (id === '0106782') return
  if (id === '0111552') {
    windowPane(w, 1.91, y + 1.37, 1.38, 0.92, 3, 0.05, ivory)
    for (let j = 0; j < 7; j++) w.ledge(iron, 1.31 + j * 0.2, y + 1.85, 0.029, 0.97, 0.043, 0.14)
    for (let j = 0; j < 6; j++) shrub(w, 0.24 + j * 0.58, 0.74, 0.71)
    return
  }
  const door = panel(w, 0, w.len, -recess)
  driveway(w, u, u, reach, id === '0107876' || id === '0115482' ? 0xa75746 : 0xbab2a5, width)
  if (!['0127285', '0131762', '0110142', '0107876'].includes(id)) {
    const high = ['0127434', '0119525', '0014406', '0109457'].includes(id)
    const floor = w.b.at(...point(door, u, 0)), spring = high ? 1.62 : 2.04, rise = high ? 0.81 : 0.36
    arch(door, u, floor, width / 2, spring, rise, 0.077, id === '0119308' ? trim : h.paint, iron)
    for (let j = -5; j <= 5; j++) {
      const height = spring + rise * Math.sqrt(1 - (j / 6) ** 2)
      door.ledge(0x686461, u + j * width / 12, floor + height / 2, 0.031, height, 0.035, 0.14)
    }
    for (const a of [0.16, spring - 0.09]) door.ledge(0x595656, u, floor + a, width, 0.036, 0.04, 0.14)
  } else gate(door, u, width - 0.04, iron, true)
  if (['0115482', '0087132', '0107876', '0114897', '0110296'].includes(id)) for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) w.b.rod(0x8c8781, w.pt(u - s * 0.36, y + j * 0.7, 0.19), w.pt(u + s * 0.36, y + (j + 1) * 0.7, 0.19), 0.027)
  if (['0119308', '0115482', '0119525', '0131762', '0102635', '0085440', '0110296', '0114897'].includes(id))
    shrub(w, u - 1.4, 1.27, id === '0102635' || id === '0131762' ? 1.86 : 1.18)
  if (id === '0107876') {
    w.ledge(0x92552f, x, y + 1.14, 0.054, 2.22, 0.063, 0.119)
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++)
      w.ledge(0xb96b3a, x + s * 0.59, y + 0.32 + j * 0.52, 0.94, 0.34, 0.048, 0.114)
  }
}

// The courtyard stair occupies the narrow strip between the tan and yellow houses.
// Cutting both levels keeps the upper wall from blocking the top of the flight.
function yellow(b: Batch, lot: Building, parts: Part[], h: House, near: boolean, access?: Access) {
  const { p } = lot, w = new Wall(b, ...p[4], ...p[5])
  const { paint, eave, door, garage: x } = h
  const wall = panel(w, 1.36, w.len, 0), back = panel(w, 0, 1.36, -3.3)
  shell(b, parts, [point(w, 0, -3.3), point(w, 1.36, -3.3), point(w, 1.36, 0), p[5], ...p.slice(0, 4)],
    lot.base - 0.86, eave, paint)
  shortHip(wall, parts, h)
  avenueSteps(back, h, 35.45, 3.98, 3.3, near, access)
  if (near) {
    const y = b.at(...point(w, x, 0))
    back.ledge(paint, door, 37.85, 1.36, 0.21, 0.21, 0.081)
    back.face('flat', 0x6b3026, door - 0.51, 35.45, 1.02, 2.16, 0.086)
    garage(w, x, y, h.span, h.enamel, false)
    for (const a of [1.55, 7.5]) for (let j = 0; j < 7; j++)
      w.ledge(0xb59d54, a, eave - 0.24 - j * 0.46, j % 2 ? 0.31 : 0.43, 0.43, 0.083, 0.055)
    w.ledge(ivory, x, eave - 0.37, 3.15, 0.081, 0.14, 0.07)
    garageArch(w, x, h.span, y, h.paint)
    w.ledge(0x471f1a, x, y + 1.08, 0.064, 2.21, 0.066, 0.133)
    windowPane(w, x, eave - 2.46, 2.89, 2.05, 3, 0.052, ivory)
    w.ledge(paint, x, eave - 2.76, 3.73, 0.14, 0.53, 0.24)
    railing(w, x, eave - 2.69, 3.67, 0.47, iron)
    driveway(w, x, h.cut, h.reach, 0xb5a492, 3.16)
    for (const a of [2.11, 6.49]) shrub(w, a, 0.95, 1.38)
  }
}

function paired(w: Wall, h: House, lot: Building, parts: Part[], near: boolean) {
  // The street-facing boundary continues along two more walls beyond
  // the long white porch. The green bay has its own driveway and gate.
  const { eave: y } = h, g = 0xb5c387, bay = projection(w, parts, 9.71, 3.87, y - 3.03, y, g)
  shortHip(bay, parts, { ...h, peak: 40.88 })
  const end = new Wall(w.b, ...lot.p[4], ...lot.p[5])
  saddle(end, parts, y, 40.1, 3.83, 0x554f47, g, true)
  w.face('flat', g, 7.75, y - 2.98, 0.88, 2.98, 0.04)
  if (!near) return
  const floor = w.b.at(...point(w, 9.7, 0.59))
  const garageWall = new Wall(w.b, ...lot.p[2], ...lot.p[3])
  garageWall.face('flat', g, 0, floor - 0.49, 2.48, 3.09, 0.012)
  paneled(garageWall, 1.26, 2.29, floor, 0x534937)
  for (const s of [-1, 1]) garageWall.ledge(0x534937, 1.26 + s * 0.57, floor + 1.09, 0.069, 2.24, 0.052, 0.094)
  windowPane(bay, 1.96, y - 2.43, 1.74, 2.01, 2, 0.054, ivory)
  balcony(bay, 2.45, y - 2.67, iron, false)
  end.face('flat', g, 0, floor - 0.51, end.len, y - floor + 0.51, 0.025)
  windowPane(end, 1.52, y - 2.05, 1.21, 1.59, 2, 0.059, ivory)
  gate(end, 1.52, 1.91, iron, true)
  driveway(w, 9.83, 9.61, 11.52, 0xada98e)
  driveway(w, 13.62, 13.6, 11.12, 0x9e5040, 1.65)
  shrub(w, 11.92, 1.4, 1.57)
}

function streetHouse(b: Batch, lot: Building, parts: Part[], h: House, near: boolean) {
  const { p, id } = lot, { eave, peak, paint, roof } = h
  const { wall: w, ...rooms } = rowHouse(b, lot, parts, h)
  const twin = id === '0014406'
  const long = twin || id === '0109457' || id === '0111552'
  const main = twin ? panel(w, 0, 7.75, 0) : w
  const left = twin ? panel(main, 0, 3.87, 0) : rooms.left
  const right = twin ? panel(main, 3.87, 7.75, 0) : rooms.right
  const tile = id === '0119308' || id === '0102635' ? 0x9f4632 :
    ['0035857', '0131762', '0106782'].includes(id) ? 0x734a3c : 0x504d4a
  if (twin) paired(w, h, lot, parts, near)
  if (id === '0107876') {
    // Two different setbacks show up in the laser profiles. Only
    // the short band of windows above the red bay faces the street.
    const a = panel(w, 0.27, 3.71, -3.18)
    shell(b, parts, [point(a, 0, 0), point(a, a.len, 0), point(w, 3.84, -7.77), point(w, 7.52, -7.77),
      point(w, 7.95, -12.88), point(w, 0.93, -12.88)], eave, 42.8, 0x9caf83)
    roomRoof(left, parts, { ...h, paint: 0xa83148 }, 'flat')
    if (near) {
      windowPane(a, 1.71, 41.26, 3.29, 0.72, 7, 0.044, 0x869276)
      panel(w, 3.84, 7.52, -7.77).face('flat', 0xab4152, 0, eave, 3.68, 42.8 - eave, 0.041)
    }
  } else if (long) {
    saddle(panel(main, 0, main.len, 0.73), parts, eave, peak, 3.76, tile, paint, true)
  } else if (h.project && id !== '0035857') {
    const [bay, other] = h.project === 'left' ? [left, right] : [right, left]
    if (roof === 'hip') shortHip(bay, parts, h, tile)
    else roomRoof(bay, parts, h, 'gable', tile)
    saddle(other, parts, eave, peak - (id === '0102635' ? 0.84 : 0.3), 3.43, tile, paint, true)
  } else saddle(w, parts, eave, peak, 3.84, tile, paint, true)
  if (id === '0110142' || id === '0127285') {
    for (const r of [left, right]) {
      const pediment = panel(r, r.len / 2 - 0.96, r.len / 2 + 0.96, 0.08)
      saddle(pediment, parts, eave, eave + 0.66, 1.3, tile, paint)
    }
  }
  if (!near) return
  lower(w, h, id)
  upper(main, left, right, h, id, long)
  if (id === '0102635') {
    const center = left.len / 2
    for (let j = 0; j < 16; j++) {
      const pt = (k: number) => left.pt(center + 1.13 * Math.cos(k * Math.PI / 16), eave - 0.64 + Math.sin(k * Math.PI / 16), 0.166)
      b.rod(0xa8947f, pt(j), pt(j + 1), 0.078)
    }
    left.ledge(ivory, center, eave - 2.7, 2.58, 0.13, 0.27, 0.12)
  }
  if (id === '0106782') {
    const side = new Wall(b, ...p[0], ...p[1])
    const entry = new Wall(b, ...p[2], ...p[3])
    gate(entry, entry.len / 2, 0.81, 0x6c5741, true)
    windowPane(side, 1.61, 36.26, 2.06, 1.64, 2, 0.05, ivory)
    windowPane(side, 4.84, 33.48, 1.13, 1.31, 2, 0.05, ivory)
    roundel(side, 6.4, 37.13, 0.41, 12, 0.064)
  }
}

export function kirkhamAvenueWest(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, h = homes.get(id)
  const parts: Part[] = []
  if (id === '0168961' && p.length === 5 && p[0][0] === -8565.33) {
    // Rear outbuilding, outside street sightlines. The high returns on
    // the inset footprint group around 35.8 m, far below the old 42.09 m.
    shell(b, parts, p, lot.base - 0.7, 35.82, 0xb8ac94)
  } else {
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    if (id === '0086992') yellow(b, lot, parts, h, near, access)
    else streetHouse(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
