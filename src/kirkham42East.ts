import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, railing, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, crossGate, garageArch, roomRoof, streetShell, type AvenueHouse } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { driveway } from './forestView'
import { stone } from './vicenteWest'
import type { Access } from './portalSteps'

type House = AvenueHouse & { end?: number; trim: number; width: number; roof: 'slope' | 'gable' | 'flat' | 'hip' }

const homes = new Map<string, House>([
  ['0118376', { anchor: -8605.1, count: 6, edge: 5, end: 2, outline: 'plain', trim: 0xebeded,
    paint: 0xabc0d6, roof: 'flat', eave: 33.47, peak: 33.87, door: 1.69, garage: 5.73, cut: 5.13, reach: 5.08,
    enamel: 0xbcc7cf, span: 2.53, width: 1.59, recess: 3.36 }],
  ['0138954', { anchor: -8592.73, count: 6, edge: 2, end: 5, outline: 'plain', trim: 0x322d2c,
    paint: 0xe9e4dd, roof: 'gable', eave: 33.68, peak: 34.98, door: 1.63, garage: 5.57, cut: 6.2, reach: 5.59,
    enamel: 0xe8e5df, span: 2.59, width: 1.64, recess: 3.14 }],
  ['0085345', { anchor: -8591.42, count: 14, edge: 10, end: 13, outline: 'plain', trim: 0xe6e5dc,
    paint: 0x99433e, roof: 'hip', eave: 33.54, peak: 34.42, door: 1.25, garage: 5.67, cut: 5.08, reach: 4.97,
    enamel: 0x875334, span: 2.56, width: 1.4, recess: 3.26 }],
  ['0127963', { anchor: -8594.31, count: 6, edge: 2, end: 5, outline: 'plain', trim: 0x286361,
    paint: 0xc2b5a0, roof: 'gable', eave: 33.63, peak: 34.99, door: 1.31, garage: 5.52, cut: 4.66, reach: 4.92,
    enamel: 0xe8eae6, span: 2.6, width: 1.39, recess: 3.18 }],
  ['0070875', { anchor: -8592.05, count: 11, edge: 9, outline: 'plain', project: 'left', trim: 0x657386,
    paint: 0xe2ded5, roof: 'gable', eave: 33.81, peak: 34.97, door: 1.78, garage: 5.38, cut: 4.01, reach: 5.71,
    enamel: 0xdedbd6, span: 2.45, width: 1.6, recess: 0 }],
  ['0036693', { anchor: -8588.91, count: 8, edge: 6, outline: 'plain', trim: 0x333134,
    paint: 0xd9d9cf, roof: 'hip', eave: 34.02, peak: 34.98, door: 6.54, garage: 3.06, cut: 2.14, reach: 6.9,
    enamel: 0xe7e5dc, span: 2.52, width: 1.38, recess: 3.62 }],
  ['0109485', { anchor: -8591.73, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x984f42,
    paint: 0xefe8dc, roof: 'flat', eave: 33.96, peak: 34.29, door: 1.96, garage: 5.29, cut: 3.72, reach: 7.83,
    enamel: 0xf2ede4, span: 2.48, width: 1.69, recess: 0 }],
  ['0074336', { anchor: -8592.56, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x422b2c,
    paint: 0xac8169, roof: 'hip', eave: 34.09, peak: 35.21, door: 1.75, garage: 5.31, cut: 3.66, reach: 7.76,
    enamel: 0x906958, span: 2.51, width: 1.86, recess: 0 }],
  ['0101997', { anchor: -8592.83, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xbbbaba,
    paint: 0xa69f96, roof: 'gable', eave: 34.19, peak: 35.95, door: 1.82, garage: 5.41, cut: 5.24, reach: 7.93,
    enamel: 0x867c70, span: 2.5, width: 1.81, recess: 0 }],
  ['0097382', { anchor: -8593.56, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeee8de,
    paint: 0xb4443d, roof: 'hip', eave: 34.28, peak: 35.31, door: 1.79, garage: 5.42, cut: 4.45, reach: 7.87,
    enamel: 0xa94239, span: 2.55, width: 1.76, recess: 0 }],
  ['0058470', { anchor: -8594.44, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x85b4b5,
    paint: 0xe6bebc, roof: 'gable', eave: 34.41, peak: 35.66, door: 1.85, garage: 5.41, cut: 4.78, reach: 7.87,
    enamel: 0xd3d4d2, span: 2.49, width: 1.97, recess: 0 }],
  ['0044337', { anchor: -8595.26, count: 12, edge: 8, end: 11, outline: 'plain', project: 'left', trim: 0xebdcc7,
    paint: 0xdfe2e4, roof: 'hip', eave: 34.63, peak: 35.68, door: 1.98, garage: 5.61, cut: 4.49, reach: 7.66,
    enamel: 0xe5e0d7, span: 2.48, width: 1.79, recess: 0 }],
  ['0111122', { anchor: -8596.64, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x766b5b,
    paint: 0xded9ca, roof: 'flat', eave: 34.57, peak: 34.92, door: 1.85, garage: 5.41, cut: 4.46, reach: 7.9,
    enamel: 0xc8bfae, span: 2.5, width: 1.74, recess: 0 }],
  ['0105571', { anchor: -8597.35, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x386742,
    paint: 0xb0bf5a, roof: 'gable', eave: 34.61, peak: 36.3, door: 1.81, garage: 5.29, cut: 4.28, reach: 7.91,
    enamel: 0xadbd61, span: 2.46, width: 1.85, recess: 0 }],
  ['0104595', { anchor: -8613.21, count: 5, edge: 4, outline: 'plain', project: 'left', trim: 0x9b9490,
    paint: 0xcaa7a1, roof: 'hip', eave: 34.77, peak: 35.63, door: 1.81, garage: 5.43, cut: 4.79, reach: 7.45,
    enamel: 0x804742, span: 2.53, width: 1.89, recess: 0 }],
  ['0104877', { anchor: -8613.21, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xeae6dc,
    paint: 0xefe6d3, roof: 'gable', eave: 34.76, peak: 36.1, door: 1.8, garage: 5.42, cut: 5.12, reach: 7.51,
    enamel: 0xe1dbcf, span: 2.51, width: 2.18, recess: 0 }],
  ['0084458', { anchor: -8598.08, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x413d3b,
    paint: 0xc4c2b2, roof: 'hip', eave: 34.89, peak: 36.4, door: 1.83, garage: 5.58, cut: 4.49, reach: 7.87,
    enamel: 0x8d9093, span: 2.52, width: 1.89, recess: 0 }],
  ['0106774', { anchor: -8601.02, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x383333,
    paint: 0xdebbb5, roof: 'hip', eave: 34.86, peak: 36.2, door: 1.71, garage: 5.45, cut: 5.46, reach: 6.92,
    enamel: 0xf3ece5, span: 2.53, width: 1.43, recess: 0 }],
  ['0068348', { anchor: -8602.79, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf4efe6,
    paint: 0xabb4bd, roof: 'hip', eave: 34.96, peak: 36.09, door: 1.81, garage: 5.39, cut: 4.74, reach: 6.24,
    enamel: 0xa3a6af, span: 2.45, width: 1.7, recess: 0 }],
  ['0108100', { anchor: -8604.55, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x766057,
    paint: 0xcfae9f, roof: 'hip', eave: 35.01, peak: 36.4, door: 1.87, garage: 5.43, cut: 5.04, reach: 5.34,
    enamel: 0x865f52, span: 2.57, width: 1.79, recess: 0 }],
  ['0104348', { anchor: -8606.29, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeff1ec,
    paint: 0x6f829d, roof: 'gable', eave: 35.1, peak: 36.8, door: 1.95, garage: 5.46, cut: 5.71, reach: 4.47,
    enamel: 0x626e80, span: 2.56, width: 1.76, recess: 0 }],
  ['0136114', { anchor: -8609.43, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x946b50,
    paint: 0xd7b6a4, roof: 'hip', eave: 35.39, peak: 36.42, door: 5.92, garage: 1.68, cut: 1.89, reach: 4.59,
    enamel: 0x493c3b, span: 2.54, width: 1.58, recess: 0.97 }],
  ['0154158', { anchor: -8612.49, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xdbe4ed,
    paint: 0x82abdf, roof: 'gable', eave: 35.57, peak: 36.45, door: 5.32, garage: 1.65, cut: 1.45, reach: 4.67,
    enamel: 0x95b3da, span: 2.44, width: 1.35, recess: 0 }],
  ['0094886', { anchor: -8622.24, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x544338,
    paint: 0xb6aa99, roof: 'hip', eave: 35.78, peak: 36.84, door: 5.71, garage: 1.75, cut: 1.62, reach: 4.68,
    enamel: 0x484449, span: 2.52, width: 1.34, recess: 1.35 }],
])

export const kirkham42EastSite = (id: string) => homes.has(id)

// The six-point survey outline follows 0138954's stair enclosure. Its walls
// and landing are modeled with the house, so a second solid blocks the steps.
export function kirkhamPorch(lot: Building) {
  return lot.id === '0175068' && lot.p.length === 6 && lot.p[0][0] === -8604.65
}

const brick = '0085345', stoneFront = '0127963', slate = '0104348', corner = '0094886'
const blue = '0118376', white = '0138954', sideFlight = '0036693'
const green = '0105571', coral = '0097382', picket = '0058470', redTrim = '0109485'

function paintedBrick(w: Wall, left: number, right: number, ground: number, top: number) {
  const colors = [0xa05a50, 0xd3b6a2, 0x954239, 0xe9dcd1, 0x803e31, 0xac756b, 0xe4d6c3]
  for (let j = 0; ground + j * 0.111 < top; j++) {
    for (let i = 0; ; i++) {
      const x = left + i * 0.34 - (j % 2) * 0.17
      if (x >= right) break
      const u = Math.max(left, x), end = Math.min(right, x + 0.322)
      if (u < end) w.face('flat', colors[(5 * i + j * j + 13 * j * i) % colors.length],
        u, ground + j * 0.111, end - u, 0.098, 0.033)
    }
  }
}

function lower(w: Wall, h: House, id: string) {
  const { garage: x, door, paint, enamel, trim, span, reach } = h
  const y = w.b.at(...point(w, x, 0))
  const apron = id === brick ? 0xa56857 : id === stoneFront ? 0x60a8a5 : 0xbeb5a7
  // Reach is measured to the curb. Keep private surfaces behind the sidewalk.
  const length = reach - 2.65
  driveway(w, x, x + (h.cut - x) * length / reach, length, apron, span + 0.32)
  if ((id === brick || id === stoneFront) && length > 4.92 - h.recess!) driveway(panel(w, 0, w.len, 4.92 - h.recess!),
    door, door, length - (4.92 - h.recess!), apron, h.width)
  if (id === sideFlight) for (const s of [-1, 1])
    driveway(w, x + s * 1.96, x + s * 1.96 - 0.45, length, 0xad7e6d, 0.96)
  const grid = id === stoneFront || id === redTrim || id === green ? trim :
    id === corner ? 0xb2a57f : id === brick ? 0x623f29 : ivory
  paneled(w, x, span, y, grid, enamel)
  if (![redTrim, '0104348', '0074336', '0068348', '0136114', corner, '0106774'].includes(id))
    garageArch(w, x, span, y, paint)
  if (![brick, corner, '0136114', '0070875'].includes(id))
    windowPane(w, x, y + 1.32, span - 0.13, 0.36, id === '0106774' ? 3 : 2, 0.129, grid)
  if (id === brick || id === stoneFront) {
    for (const [a, z] of [[0, door - h.width / 2 - 0.08], [door + h.width / 2 + 0.08, x - span / 2 - 0.06], [x + span / 2 + 0.06, w.len]])
      if (id === brick) paintedBrick(w, a, z, y - 0.17, h.eave - 3.2)
      else stone(w, a, z, y - 0.17, h.eave - 3.2, false)
    if (id === brick) for (const sign of [-1, 1]) shrub(w, x + sign * 1.94, 0.91, 1.26)
    else w.ledge(trim, x - 1.87, y + 2.93, 0.094, 5.93, 0.14, 0.12)
  }
  if (id === corner || id === '0136114') {
    const inner = panel(w, 0, w.len, -h.recess!)
    inner.face('flat', 0x393336, door - 0.5, y - 0.16, 1, 2.43, 0.056)
    driveway(inner, door, door, length + h.recess!, paving, h.width)
  } else if (!h.recess) {
    crossGate(w, h, ![redTrim, '0111122', '0106774'].includes(id))
    driveway(w, door, door, length, id === coral ? 0x9a635a : 0xb5aca2, h.width)
    if (id === '0108100') {
      for (let i = -2; i <= 2; i++) for (let j = 0; j < 4; j++) {
        const u = door + i * 0.34, v = y + j * 0.5 + 0.35
        w.b.quad('flat', 0xd1d1cd, w.pt(u, v - 0.24, 0.22), w.pt(u + 0.16, v, 0.22),
          w.pt(u, v + 0.24, 0.22), w.pt(u - 0.16, v, 0.22))
      }
    }
    if (id === green) {
      w.face('flat', 0x9b4538, 2.83, y - 0.1, 1.2, 0.72, 0.08)
      for (const u of [0.45, w.len - 0.46]) shrub(w, u, 0.67, 2.04)
    }
  }
  if (id === '0104595' || id === '0044337' || id === '0074336') {
    for (const u of [0.64, 3.36]) {
      w.ledge(0xa26a59, u, y + 0.16, 1, 0.46, 1.1, 0.55)
      shrub(w, u, 0.56, 0.89)
    }
  }
  if (id === '0084458' || id === '0068348' || id === sideFlight)
    for (const u of [0.63, id === sideFlight ? 5.08 : 3.19]) shrub(w, u, 1.43, id === '0084458' ? 2.78 : 1.06)
  if (id === picket || id === slate) {
    for (const side of id === picket ? [0.12, w.len - 0.13] : [w.len - 0.12]) {
      for (const off of [0.31, 0.83]) w.ledge(ivory, side, y + off, 0.06, 0.064, length, length / 2)
      for (let k = 0; k < length; k += 0.21) w.ledge(id === picket && k > 1.7 ? 0xe8bdb9 : ivory, side,
        w.b.at(...point(w, side, k)) + 0.48, 0.08, 1, 0.121, k)
    }
  }
}

const paving = 0xc4bdb1

// Four stairs along the Kirkham end face 42nd on the left. The freestanding
// gray balcony house has its stair along the right side instead.
function stairHouse(w: Wall, h: House, id: string, parts: Part[], near: boolean, access?: Access) {
  const { door, width, trim, garage, eave, paint, recess = 0 } = h, y = eave - 3.13
  const side = id === sideFlight
  avenueSteps(panel(w, 0, w.len, -recess), { ...h, reach: h.reach - 2.65 }, y, 3.82, recess, near, access, side ? 1 : -1, paving)
  const span = side ? 5.91 : id === blue ? 3.68 : 4.03
  const main = projection(w, parts, garage, span, y - 0.23, eave, paint)
  roomRoof(main, parts, h, h.roof, id === white ? 0x724b41 : 0x584e49)
  if (!side) roomRoof(panel(w, 0, garage - span / 2, 0), parts, h,
    id === blue ? 'flat' : 'slope', 0x675548, eave + (id === blue ? 0.2 : 0.49), 3.6)
  if (!side) block(w, parts, door, width + 0.15, 0, 0.13, y + 0.94, eave, paint)
  if (!near) return
  const x = span / 2
  if (id === stoneFront) stone(main, 0, span, y - 0.2, eave - 0.18, false)
  if (id === brick) {
    for (let j = 0; j < 15; j++) {
      const v = y - 0.2 + j * 0.221
      main.face('flat', 0x73332f, 0, v, span, 0.022, 0.034)
      for (let k = 0.16 + (j % 2) * 0.16; k < span; k += 0.32)
        main.face('flat', 0x773836, k, v, 0.015, 0.21, 0.032)
    }
  }
  if (side) for (let j = 0; j < 5; j++)
    main.face('flat', ivory, 0, y - 0.12 + j * 0.18, span, 0.022, 0.043)
  windowPane(main, x, y + 0.27, side ? 2.85 : id === white ? 1.5 : id === stoneFront ? 1.74 : 2.58,
    1.96, id === white || id === stoneFront ? 2 : 3, 0.062, id === stoneFront ? trim : ivory)
  if (side) for (const s of [-1, 1]) for (let i = 0; i < 10; i++)
    main.ledge(0xadaea8, x + 1.72 * s, y + 0.43 + 0.18 * i, 0.42, 0.15, 0.14, 0.08)
  if (id === blue) {
    // Horizontal stucco bands and low sash on the corner house, photo 4005997936187735.
    for (const dy of [0.04, 0.23, 0.42])
      main.ledge(0x94aabd, x, eave + dy - 0.11, span, 0.045, 0.09, 0.062)
    main.face('flat', 0x61717e, x - 1.2, y + 0.36, 2.4, 1.78, 0.15)
    main.face('flat', trim, x - 1.22, y + 0.73, 2.44, 0.075, 0.17)
    for (const side of [-1, 1]) main.face('flat', trim, x + side * 0.65 - 0.03, y + 0.34, 0.06, 1.82, 0.17)
    main.ledge(0x869aa5, x, y + 2.42, 3.09, 0.15, 0.77, 0.31)
    windowPane(w, 2.96, y + 0.76, 0.41, 1.44, 1, 0.06, trim)
    shrub(w, 0.41, 1.92, 2.4)
  } else if (id === white) {
    balcony(main, 2.41, y + 0.18, trim, true)
    roundel(main, x, eave + 0.52, 0.24, 14, 0.11)
  } else balcony(main, side ? 3.94 : id === brick ? 2.84 : 1.82, y + 0.12, trim, false)
  if (side) return
  const rise = y - w.b.at(...point(w, door, 4.92 - recess))
  const start = 1.1 + 3.82 - recess
  for (const sign of [-1, 1]) {
    const u = door + sign * (width / 2 + 0.07)
    for (let j = 0; j < 6; j++) {
      const high = 1.05 + rise * start / 3.82 * (1 - j / 6)
      w.ledge(paint, u, y - rise + high / 2 - 0.09, 0.15, high, start / 6, start * (j + 0.5) / 6)
    }
  }
  w.ledge(paint, door, eave - 0.24, width + 0.22, 0.48, recess, -recess / 2)
  windowPane(w, door, y + 1.02, width - 0.14, 1.56, 2, 0.06, trim)
  if (id === blue) {
    // Keep the center passage clear between the iron side panels.
    for (const sign of [-1, 1]) {
      const u = door + sign * 0.99
      for (const height of [0.98, 2.36])
        w.ledge(iron, u, y - rise + height, 0.68, 0.04, 0.045, start)
      for (let i = -2; i <= 2; i++)
        w.ledge(iron, u + i * 0.15, y - rise + 1.2, 0.026, 2.6, 0.032, start)
    }
  }
  if (id === blue || id === white) {
    for (const s of [-1, 1]) for (let i = 0; i <= 4; i++)
      w.ledge(0x7f7e7a, door + s * (width / 2 - 0.05), y - rise + 1.19, 0.034, 2.38, 0.051, start - i * 0.17)
  }
}

function upper(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const right = h.project === 'right', { paint, trim, eave, peak, roof } = h
  const y = eave - 3.13, half = w.len / 2, x = half / 2
  const entry = projection(w, parts, right ? w.len - x : x, half, y - 0.14, eave, paint)
  const room = panel(w, right ? 0 : half, right ? half : w.len, 0)
  const tile = id === picket ? 0x994838 : id === '0104877' || id === '0106774' || id === '0136114' ?
    0x765347 : 0x564f4e
  roomRoof(entry, parts, id === picket ? { ...h, paint: trim } : h, roof, tile, peak, 3.52)
  const other = [slate, green, '0070875'].includes(id) ? 'slope' : roof === 'flat' ? 'flat' : 'hip'
  roomRoof(room, parts, h, other, tile, roof === 'gable' ? eave + 0.89 : peak - 0.07, 4.17)
  if (!near) return
  const boxed = id === '0111122' || id === redTrim, shutters = ['0074336', '0044337', '0084458'].includes(id)
  const narrow = id === '0106774' || id === '0108100'
  const glass = id === redTrim ? trim : ivory
  windowPane(entry, x, y + 0.51, boxed ? 2.35 : narrow ? 1.21 : id === corner ? 1.87 : 1.41,
    id === '0070875' ? 1.96 : 1.64, boxed ? 3 : 2, 0.07, glass)
  windowPane(room, x, y + (right ? 0.47 : 0.19), right ? 1.69 : 2.57, right ? 1.76 : 2.18,
    right ? 2 : 3, 0.078, glass)
  if (shutters) for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++)
      entry.ledge(id === '0074336' ? trim : ivory, x + 1.04 * s, y + 0.57 + i * 0.15, 0.47, 0.137, 0.131, 0.07)
  }
  if (id === '0074336') for (const s of [-1, 1]) {
    const u = x + 1.04 * s
    entry.b.quad('flat', 0xd8b59b, entry.pt(u, y + 1.53, 0.15), entry.pt(u + 0.1, y + 1.7, 0.15),
      entry.pt(u, y + 1.87, 0.15), entry.pt(u - 0.1, y + 1.7, 0.15))
  }
  if (id === '0044337') {
    for (let j = 1; j < 8; j++) room.face('flat', ivory, x - 1.28, y + 0.19 + j * 0.272, 2.56, 0.035, 0.145)
    for (const s of [-1, 1]) room.face('flat', ivory, x + s * 0.17, y + 0.19, 0.038, 2.18, 0.143)
  }
  if (id === '0070875') {
    for (const u of [0.16, half - 0.16]) room.ledge(trim, u, y + 1.36, 0.104, 2.44, 0.102, 0.55)
    for (let i = 0; i < 9; i++) room.ledge(trim, 0.33 + i * 0.39, y + 2.29, 0.053, 0.31, 0.081, 0.55)
  }
  if ([green, '0101997', slate].includes(id)) {
    entry.face('flat', iron, x - 0.16, eave + 0.38, 0.32, 0.56, 0.07)
    for (let k = 0; k <= 4; k++) entry.ledge(trim, x, eave + 0.39 + k * 0.136, 0.39, 0.046, 0.075, 0.11)
  }
  if (id === green || id === picket || id === '0154158') {
    entry.ledge(trim, x, y + 0.39, 1.97, 0.12, 0.48, 0.2)
    if (id === green) entry.ledge(trim, x, eave - 0.73, 2.86, 0.12, 0.46, 0.18)
    if (id === picket)
      for (const u of [0.25, half - 0.25]) w.ledge(trim, u, y - 1.28, 0.31, 2.64, 0.22, 0.1)
  }
  if (id === slate) {
    for (let i = 1; i < 15; i++) for (const a of [entry, room])
      a.ledge(0x516381, x, y + i * 0.211, half, 0.021, 0.017, 0.012)
    for (let i = 0; i < 4; i++) room.ledge(ivory, x, y + 0.26 + i * 0.217, 2.76, 0.05, 0.051, 0.29)
  } else if (id === redTrim) {
    for (const a of [entry, room]) a.ledge(trim, x, eave - 0.12, half, 0.13, 0.114, 0.066)
  } else if (id === '0154158') roundel(room, x, y - 0.62, 0.11, 4, 0.09)
  else if (id === '0136114') railing(entry, x, y + 0.26, 2.01, 0.41, trim)
  else balcony(room, id === '0068348' || id === '0070875' || id === corner ? 3.66 : 2.92, y + 0.09,
    id === picket || id === green ? ivory : trim, ['0068348', '0074336', picket].includes(id))
  if (id === '0111122' || id === '0070875') {
    for (const a of [entry, room]) a.ledge(trim, x, y + 2.44, 3.23, 0.15, 0.84, 0.35)
  }
  if (id === '0106774') for (const u of [x - 0.82, x, x + 0.82])
    room.b.triangle('flat', 0xdad9d8, room.pt(u - 0.4, y + 2.32, 0.149), room.pt(u + 0.4, y + 2.32, 0.149), room.pt(u, y + 1.44, 0.149))
}

export function kirkham42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const w = streetShell(b, lot, parts, h)
  if (h.recess && id !== corner && id !== '0136114') stairHouse(w, h, id, parts, near, access)
  else upper(w, h, id, parts, near)
  if (near) lower(w, h, id)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
