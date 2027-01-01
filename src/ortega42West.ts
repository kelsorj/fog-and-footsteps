import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { balcony } from './rowHouse'
import { driveway } from './forestView'
import { pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0139485', { anchor: -8715.13, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xe2d9cf,
    paint: 0xb89e86, roof: 'hip', eave: 31.81, peak: 33.15, door: 5.84, garage: 1.94, cut: 2.46, reach: 6.91,
    enamel: 0xd7d1c6, span: 2.53, width: 1.35, recess: 0 }],
  ['0140304', { anchor: -8715.49, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xeae9e3,
    paint: 0x797571, roof: 'gable', eave: 31.98, peak: 33.20, door: 1.96, garage: 5.84, cut: 5.56, reach: 7.04,
    enamel: 0xe4e4dd, span: 2.55, width: 1.41, recess: 0 }],
  ['0141482', { anchor: -8727.65, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xdfdcd2,
    paint: 0xbbbdaa, roof: 'flat', eave: 31.69, peak: 32.08, door: 1.97, garage: 5.71, cut: 5.64, reach: 7.18,
    enamel: 0x373538, span: 2.54, width: 1.39, recess: 0.34 }],
  ['0140595', { anchor: -8716.94, count: 5, edge: 0, end: 2, outline: 'plain', project: 'left', trim: 0xf0e9da,
    paint: 0xccb997, roof: 'hip', eave: 31.90, peak: 32.71, door: 1.94, garage: 5.72, cut: 4.78, reach: 7.16,
    enamel: 0xdbcfbd, span: 2.54, width: 1.38, recess: 0.29 }],
  ['0136458', { anchor: -8718.24, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0x595555,
    paint: 0xd1cbd1, roof: 'hip', eave: 31.86, peak: 33.02, door: 2.04, garage: 5.98, cut: 6.68, reach: 7.15,
    enamel: 0xdfdad1, span: 2.45, width: 1.36, recess: 0 }],
  ['0144797', { anchor: -8729.89, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf0eee7,
    paint: 0x94a8bc, roof: 'gable', eave: 31.85, peak: 33.07, door: 1.87, garage: 5.73, cut: 5.59, reach: 7.11,
    enamel: 0xe4e7ea, span: 2.47, width: 1.41, recess: 0 }],
  ['0143436', { anchor: -8719.78, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x6e353a,
    paint: 0xd3cfaa, roof: 'gable', eave: 31.73, peak: 32.96, door: 2.01, garage: 5.76, cut: 5.95, reach: 7.29,
    enamel: 0x643036, span: 2.48, width: 1.41, recess: 0.78 }],
  ['0098777', { anchor: -8735.13, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xdee4dd,
    paint: 0xd2ded9, roof: 'hip', eave: 31.64, peak: 32.73, door: 1.97, garage: 5.74, cut: 5.69, reach: 7.07,
    enamel: 0xdeebe6, span: 2.58, width: 1.39, recess: 0 }],
  ['0123828', { anchor: -8721.3, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0x6d8197,
    paint: 0xd5d4d5, roof: 'flat', eave: 31.66, peak: 32.26, door: 1.96, garage: 5.73, cut: 5.85, reach: 7.21,
    enamel: 0x50607b, span: 2.51, width: 1.33, recess: 0 }],
  ['0090000', { anchor: -8721.57, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x70353e,
    paint: 0xb69087, roof: 'gable', gambrel: true, eave: 31.45, peak: 32.69, door: 1.99, garage: 5.77, cut: 5.37, reach: 6.98,
    enamel: 0x74353c, span: 2.55, width: 1.43, recess: 0 }],
  ['0087859', { anchor: -8738.84, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf6f1e9,
    paint: 0xe7e5db, roof: 'flat', eave: 31.41, peak: 32.39, door: 2.07, garage: 5.73, cut: 6.34, reach: 7.34,
    enamel: 0xe0e1d8, span: 2.59, width: 1.37, recess: 0 }],
  ['0068144', { anchor: -8742.79, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x573636,
    paint: 0xcecdc1, roof: 'hip', eave: 31.35, peak: 32.58, door: 2.01, garage: 5.98, cut: 5.79, reach: 7.20,
    enamel: 0xd3cfbb, span: 2.49, width: 1.48, recess: 0 }],
  ['0138995', { anchor: -8735.54, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x576d86,
    paint: 0xb5c0ce, roof: 'flat', eave: 31.27, peak: 31.81, door: 2.05, garage: 5.93, cut: 5.24, reach: 7.07,
    enamel: 0xe5e7e4, span: 2.52, width: 1.52, recess: 0 }],
  ['0104426', { anchor: -8737.11, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x473b36,
    paint: 0x977452, roof: 'hip', eave: 31.25, peak: 32.43, door: 1.95, garage: 5.78, cut: 5.80, reach: 6.94,
    enamel: 0x8c6d56, span: 2.46, width: 1.42, recess: 0 }],
  ['0145290', { anchor: -8726.08, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xe3dfd9,
    paint: 0x917d74, roof: 'gable', eave: 31.22, peak: 32.46, door: 1.86, garage: 5.44, cut: 6, reach: 7.14,
    enamel: 0xdbd8ce, span: 2.44, width: 1.42, recess: 0 }],
  ['0141463', { anchor: -8726.79, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xac8874,
    paint: 0xd9cbb5, roof: 'gable', eave: 31.15, peak: 32.35, door: 1.96, garage: 5.85, cut: 6.08, reach: 7.14,
    enamel: 0xd8ccbc, span: 2.48, width: 1.45, recess: 0 }],
  ['0142441', { anchor: -8727.62, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe7dfd0,
    paint: 0xc6a289, roof: 'gable', eave: 31.11, peak: 32.42, door: 2.04, garage: 5.79, cut: 6.28, reach: 7.09,
    enamel: 0xdcd7c8, span: 2.46, width: 1.41, recess: 0 }],
  ['0142161', { anchor: -8739.36, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe3ded1,
    paint: 0xe6e5de, roof: 'hip', eave: 31.07, peak: 31.81, door: 1.99, garage: 5.93, cut: 5.13, reach: 7,
    enamel: 0xe1ded5, span: 2.49, width: 1.42, recess: 0 }],
  ['0078184', { anchor: -8745.36, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x734477,
    paint: 0xd6c7b6, roof: 'hip', eave: 30.89, peak: 32.02, door: 1.96, garage: 5.72, cut: 6.03, reach: 7.03,
    enamel: 0xe4dfdc, span: 2.44, width: 1.46, recess: 0 }],
  ['0101960', { anchor: -8729.85, count: 12, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xe7e7df,
    paint: 0x748da0, roof: 'flat', eave: 30.78, peak: 31.22, door: 2.01, garage: 5.91, cut: 6.47, reach: 7.15,
    enamel: 0x89959e, span: 2.49, width: 1.48, recess: 0.19 }],
  ['0139503', { anchor: -8730.32, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xdedbd4,
    paint: 0xcfcbc3, roof: 'gable', eave: 30.58, peak: 31.96, door: 2.11, garage: 5.82, cut: 5.95, reach: 6.94,
    enamel: 0xd9d9d7, span: 2.51, width: 1.45, recess: 0 }],
  ['0141278', { anchor: -8731.46, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xecebe7,
    paint: 0xd6beae, roof: 'hip', eave: 30.38, peak: 31.56, door: 1.96, garage: 5.72, cut: 6.16, reach: 7.22,
    enamel: 0xd3d4d1, span: 2.53, width: 1.48, recess: 0 }],
  ['0139287', { anchor: -8731.9, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x676364,
    paint: 0xd6dedf, roof: 'gable', gambrel: true, eave: 30.09, peak: 31.20, door: 1.87, garage: 5.67, cut: 6.06, reach: 6.98,
    enamel: 0xdcdcdc, span: 2.49, width: 1.38, recess: 0 }],
  ['0145150', { anchor: -8743.92, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe2e0d4,
    paint: 0xc5cdbb, roof: 'flat', eave: 29.84, peak: 30.56, door: 1.94, garage: 5.61, cut: 5.53, reach: 7.1,
    enamel: 0xdbdacf, span: 2.48, width: 1.35, recess: 0.61 }],
])

export const ortega42WestSite = (id: string) => homes.has(id)

const corner = '0139485', slate = '0140304', ivoryFlat = '0141482', buff = '0140595'
const lilac = '0136458', blue = '0144797', yellow = '0143436', mint = '0098777'
const shutters = '0123828', rose = '0090000', tile = '0087859', sage = '0068144'
const cloud = '0138995', ochre = '0104426', taupe = '0145290', cream = '0141463'
const sand = '0142441', white = '0142161', vine = '0078184', marine = '0101960'
const siding = '0139503', blush = '0141278', ice = '0139287', green = '0145150'

// The curb inventory has a tree in the corner drive and five at the arbor.
// Their replacements follow the planting beds and leave the openings clear.
export function keepWestOrtegaTree(x: number, z: number) {
  return !(x === -8711.8 && z === 3204.8 || x === -8721.8 && z === 3340.4 ||
    x === -8722.1 && z === 3342.7 || x === -8722 && z === 3343.2 ||
    x === -8722.5 && z === 3343.7 || x === -8722.4 && z === 3345)
}

const timber = 0x6b4332

function arbor(w: Wall, parts: Part[], near: boolean) {
  // Open timber canopy above the entry and the continuation into the next garden.
  const y = w.b.at(...point(w, 1.96, 5.5))
  for (const x of [0.1, 3.92, 7.74, 11.63]) {
    for (const v of [1.71, 5.48]) {
      block(w, parts, x, 0.15, v + 0.075, 0.15, y - 0.53, y + 2.62, timber)
      if (near) {
        const sign = x === 0.1 || x === 7.74 ? 1 : -1
        w.b.rod(timber, w.pt(x, y + 1.93, v), w.pt(x + 0.61 * sign, y + 2.55, v), 0.078)
        w.ledge(0x593a62, x, y + 0.16, 0.26, 0.39, 0.26, v)
      }
    }
  }
  for (const x of [2.01, 9.685]) {
    for (const v of [1.71, 5.48]) block(w, parts, x, 4.53, v + 0.08, 0.16, y + 2.49, y + 2.67, timber)
    if (!near) continue
    for (let i = -3; i <= 3; i++) w.ledge(0x895942, x + i * 0.61, y + 2.72, 0.13, 0.15, 4.39, 3.55)
    for (const sign of [-1, 1]) driveway(w, x + sign * 1.31, x + sign * 1.31, 5.49, 0x4b8147, 1.09)
  }
}

function garden(w: Wall, parts: Part[], h: PairHouse, id: string, near: boolean) {
  const { reach, door } = h
  if (id === vine) arbor(w, parts, near)
  if (id === corner) {
    for (const x of [0.11, 3.86, w.len - 0.13]) {
      const d = x < 1 ? reach - 1.83 : reach
      const y = w.b.at(...point(w, x, d))
      block(w, parts, x, 0.11, d, d, y - 0.46, y + 0.53, 0x883e38)
      if (near) for (let i = 0; i < d; i += 0.24)
        w.ledge(0x994842, x, y + 0.28, 0.14, 0.61, 0.21, d - i - 0.08)
    }
  }
  if (id === sand || id === blush || id === green) {
    yardFence(w, parts, w.len - 0.13, reach, near, id === blush ? ivory : 0x776864, 0.92, 0.23)
    if (id === green) yardFence(w, parts, 0.09, reach, near, 0x726d63, 0.94, 0.23)
    if (id === blush) {
      const y = w.b.at(...point(w, w.len, reach))
      block(w, parts, w.len + 0.69, 1.6, reach, 0.13, y - 0.26, y + 1.01, ivory)
      if (near) for (let i = 0; i < 7; i++)
        w.ledge(0xc0bcb1, w.len + i * 0.22, y + 0.53, 0.04, 0.96, 0.036, reach + 0.015)
    }
  }
  if (!near) return
  if (id === corner) {
    shrub(w, 3.97, 1.51, 2.93)
    shrub(w, 7.18, 0.85, 1.55)
  }
  if ([slate, yellow, shutters, rose, tile, cloud, ochre, white, vine, marine, siding, blush, ice].includes(id)) {
    if (![cloud, marine].includes(id)) shrub(w, door - 1.48, 0.94, id === tile || id === vine ? 1.52 : 0.71)
    const height = id === cloud || id === vine || id === siding || id === ice ? 1.93 : id === ochre ? 1.72 : 0.92
    shrub(w, door + 1.52, 1.09, height)
    if (id === vine || id === ochre || id === yellow)
      for (let j = 0; j < 12; j++) w.b.solid('crown', id === yellow ? ivory : 0xaa3454,
        ...w.pt(door + 1.49 + 0.47 * Math.cos(j), h.eave - 5.26 + j * height * 0.056, 1.53 + Math.sin(j * 4) * 0.15),
        0.17, 0.16, 0.18)
  }
  if (id === ice || id === sage)
    for (let i = 0; i < 6; i++) shrub(w, 0.4, 1.26 + 0.86 * i, 0.78)
}

function upper(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { eave, peak, paint, trim } = h
  for (const a of [l, r]) {
    const wide = (a === l) !== (id === corner)
    const mid = a.len / 2
    const x = wide && id === corner ? mid + 0.63 : wide && id === green ? mid - 0.69 : mid
    const width = wide ? id === corner || id === green ? 1.89 : 2.43 : 1.83
    const bottom = eave - (wide ? 2.32 : 2.14)
    const dark = [blue, lilac, shutters, tile, cloud, vine, ice, siding].includes(id)
    const color = dark ? iron : ivory
    windowPane(a, x, bottom, width, wide ? 1.94 : 1.58, wide ? 3 : 2, 0.055, color)
    if ([mint, cloud, ice, blush, slate, green].includes(id) && wide)
      a.ledge(color, x, bottom + 0.41, width, 0.069, 0.05, 0.157)
    if ([corner, buff, white, taupe, ice, mint].includes(id) && !wide)
      a.ledge(id === ice ? iron : ivory, mid, bottom - 0.14, width + 0.32, 0.12, 0.33, 0.13)
    if (wide) {
      for (const u of [0.32, a.len - 0.32])
        for (let j = 0; j < 3; j++) a.ledge(paint, u, eave - 2.93 - j * 0.083, 0.47 - j * 0.048, 0.094, 0.46 - j * 0.08, -0.17)
      if (id === taupe || id === ochre || id === shutters) {
        for (const sign of [-1, 1]) {
          const u = mid + sign * (id === shutters ? 1.46 : mid - 0.18)
          if (id === shutters) {
            a.ledge(trim, u, bottom + 0.98, 0.43, 1.93, 0.14, 0.07)
            for (let j = 0; j < 13; j++) a.ledge(0x465367, u, bottom + 0.11 + j * 0.14, 0.28, 0.061, 0.08, 0.15)
          } else for (let j = 0; j < 9; j++) a.ledge(id === ochre ? paint : trim, u, eave - 2.71 + j * 0.38, 0.35, 0.35, 0.14, 0.064)
        }
      }
    }
    if (id === cloud || id === marine || id === shutters || id === vine || id === rose)
      for (const lift of (wide ? [0.09, 2.84] : [0.09]))
        a.ledge(trim, mid, eave - lift, a.len, 0.13, 0.19, 0.076)
    if (id === tile || id === siding || id === vine)
      for (let j = 0; j < 19; j++) a.ledge(id === vine ? 0xb09683 : 0xaca99e, mid, eave - 2.83 + j * 0.16, a.len, 0.019, 0.026, 0.017)
  }
  if (id === rose || id === ice || id === slate || id === taupe || id === sage) {
    const a = id === rose || id === ice ? l : r
    const x = a.len / 2
    if (a === l) a.ledge(trim, x, eave - 0.13, 2.79, 0.076, 0.2, 0.12)
    else for (let k = 0; k < 5; k++) a.ledge(ivory, x, eave - 0.86 - k * 0.199, 1.76, 0.021, 0.045, 0.143)
  }
  if (id === vine) for (const a of [l, r]) {
    const span = a === l ? 2.5 : 1.92
    for (const s of [-1, 1]) a.ledge(trim, a.len / 2 + s * span / 2, eave - 1.36, 0.13, 2.03, 0.12, 0.073)
    for (let k = -2; k <= 2; k++) a.ledge(ivory, a.len / 2 + k * span / 6, eave - 1.31, 0.024, 1.73, 0.03, 0.16)
  }
  if (id === tile) {
    for (let k = -3; k <= 3; k++) l.ledge(0xb5603d, l.len / 2 + k * 0.27, eave + 0.24, 0.17, 0.43, 0.21, 0.23)
    for (let k = 0; k < 6; k++) l.ledge(0xb8afa5, l.len / 2, eave - 2.74 - 0.19 * k, l.len, 0.024, 0.026, 0.036)
  }
  if (id === corner) roundel(r, 0.83, eave - 1.07, 0.32, 22, 0.11)
  if (id === blue || id === sand || id === cream)
    roundel(l, l.len / 2, eave + 0.38, 0.193, 18, 0.11)
  if (id === taupe || id === rose)
    for (let i = 0; i < 4; i++) l.ledge(iron, l.len / 2, eave + 0.32 + i * 0.1, 0.31, 0.058, 0.09, 0.107)
  if (id === yellow || id === taupe || id === blue || id === ice || id === rose) {
    for (const x of [0.08, l.len - 0.08]) {
      const color = id === yellow ? 0xc4c099 : trim
      if (id === yellow || id === taupe)
        l.ledge(color, x + (x < 1 ? 0.11 : -0.11), eave + 0.28, 0.39, 0.92, 0.22, 0.08)
      if (!h.gambrel) w.b.rod(color, l.pt(x, eave + 0.06, 0.18), l.pt(l.len / 2, peak, 0.18), 0.085)
      else {
        const u = x < 1 ? 0.51 : l.len - 0.51
        const breakY = eave + (peak - eave) * 0.72
        w.b.rod(color, l.pt(x, eave, 0.13), l.pt(u, breakY, 0.13), 0.074)
        w.b.rod(color, l.pt(u, breakY, 0.13), l.pt(l.len / 2, peak, 0.13), 0.074)
      }
    }
  }
  if ([blue, yellow, cream, sage, blush].includes(id))
    balcony(r, r.len - 0.81, eave - 2.64, id === yellow || id === sage ? trim : ivory, id !== yellow)
  if (id === vine || id === tile) {
    r.ledge(id === vine ? trim : iron, r.len / 2, eave - 2.35, 2.13, 0.12, 0.4, 0.16)
    if (id === tile) {
      r.ledge(iron, r.len / 2, eave - 1.93, 2.12, 0.045, 0.044, 0.32)
      for (let j = -6; j <= 6; j++)
        r.ledge(iron, r.len / 2 + j * 0.17, eave - 2.14, 0.025, 0.42, 0.025, 0.32)
    } else for (let j = -1; j <= 1; j++) r.ledge(0xa56d4f, r.len / 2 + 0.57 * j, eave - 2.19, 0.36, 0.21, 0.22, 0.18)
  }
}

function ground(w: Wall, h: PairHouse, id: string) {
  const { door, garage, span, trim, recess, reach } = h
  const path = id === green || id === vine ? 0xa96757 : id === taupe ? 0x84978b : id === blush ? 0xb6bcc1 : 0xb4a796
  const panels = id === slate ? 0x766e63 : id === blue || id === cloud ? 0x969ea4 :
    [marine, ivoryFlat, ochre, rose].includes(id) ? h.enamel : 0xd8d5cc
  const lights = [white, sage, taupe, marine, siding, blush].includes(id)
  const threeLights = [tile, ice, cloud, rose, ochre].includes(id)
  const columns = [cloud, rose, ochre, tile].includes(id) ? 3 : 2
  const y = pairDrive(w, h, panels, threeLights ? 3 : lights ? 2 : 0, id === vine ? 0xb6a899 : path, columns)
  const kind = [yellow, marine, green, ivoryFlat, shutters, rose].includes(id) ? 'bars' :
    [vine, mint, cream, cloud].includes(id) ? 'cross' : 'round'
  const floor = pairEntry(w, h, kind, id === taupe ? 0xb6aa9e : path, id === ochre || id === taupe ? ivory : h.paint)
  if (id === yellow || id === green || id === marine) {
    const offset = 0.21 - (recess ?? 0)
    w.face('flat', id === marine ? 0xb28951 : 0x36312f, door - 0.63, floor, 1.26, 2.34, offset)
    if (id !== green) {
      windowPane(w, door, floor + 1.55, 0.84, 0.56, 3, offset + 0.045, trim)
      for (const dir of [-1, 1]) w.ledge(trim, door + dir * 0.655, floor + 1.19, 0.09, 2.43, 0.13, offset)
    }
  }
  if ([slate, marine, yellow].includes(id)) {
    for (const sign of [-1, 1]) w.ledge(h.enamel, garage + sign * span / 6, y + 1.09, 0.072, 2.23, 0.07, 0.147)
  }
  if (id === green || id === cream) for (const x of [garage - 0.61, garage + 0.61]) {
    for (let j = -2; j <= 2; j++) w.b.rod(iron, w.pt(x, y + 1.64, 0.142),
      w.pt(x + 0.23 * j, y + 1.99 - Math.abs(j) * 0.044, 0.142), 0.09)
  }
  if (id === green) {
    for (const sign of [-1, 1]) driveway(w, door + sign * 1.22, door + sign * 1.22, reach, path, 1.08)
    for (let i = 0; i < 10; i++) for (const x of [0.64, 3.4, 7.1])
      w.ledge(0x919580, x, floor + i * 0.267, x === 7.1 ? 0.47 : 1.26, 0.022, 0.041, 0.021)
  }
  if ([slate, tile, blue, white, sage, ice, blush].includes(id)) {
    for (let i = 0; i < 6; i++) for (const sign of [-1, 1]) {
      const u = door + sign * 0.33, z = floor + 0.24 + i * 0.31
      w.b.rod(0x979693, w.pt(u - 0.27, z, 0.17), w.pt(u + 0.27, z + (id === ice ? 0 : sign * 0.23), 0.17), 0.029)
    }
  }
}

function endWall(b: Batch, lot: Building, north: boolean, h: PairHouse) {
  const { p } = lot
  const a = new Wall(b, ...p[1], ...p[2])
  if (north) {
    windowPane(a, 0.79, h.eave - 2.28, 1.32, 1.86, 2, 0.058)
    windowPane(a, 8.3, h.eave - 2.16, 1.29, 1.68, 2, 0.053)
    gate(a, 4.15, 1.19, iron, true)
    for (let k = 0; k < 5; k++) shrub(a, 0.24 + k * 0.68, 0.74, 1.46)
  } else {
    windowPane(a, a.len - 0.84, h.eave - 2.29, 1.32, 1.87, 2, 0.052)
    windowPane(a, 2.06, h.eave - 2.28, 1.39, 1.67, 2, 0.051)
    for (let i = 0; i < 12; i++) a.ledge(0x9ea68e, a.len / 2, h.eave - 5.71 + i * 0.25, a.len, 0.021, 0.026, 0.012)
  }
}

export function ortega42West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const color = [blue, white, ice, mint, rose, vine, blush].includes(id) ? 0x754e42 :
    [corner, slate, lilac, taupe, cream].includes(id) ? 0x464449 : 0x625e56
  const { w, l, r } = pairedRooms(b, lot, parts, h, color)
  if (id === taupe) block(l, parts, l.len / 2, 0.74, 0.19, 0.73, h.peak - 0.31, h.peak + 0.17, h.paint)
  if (id === tile) {
    for (const x of [0.41, l.len - 0.41]) block(l, parts, x, 0.82, 0.08, 1.07, h.eave - 0.15, h.peak + 0.27, h.paint)
    l.ledge(0x954f36, l.len / 2, h.eave + 0.26, l.len - 1.61, 0.39, 0.31, 0.12)
  }
  garden(w, parts, h, id, near)
  if (near) {
    upper(w, l, r, h, id)
    ground(w, h, id)
    if (id === corner || id === green) endWall(b, lot, id === corner, h)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
