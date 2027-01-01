import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, iron, ivory, panel, paneled, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, crossGate, garageArch, paneledDrive as drive, roomRoof, streetShell, transverseFlight, type AvenueHouse } from './rowHouse'
import { recordProfile } from './surveyLevels'
import type { Access } from './portalSteps'

type House = AvenueHouse & { end?: number; trim: number; width: number; roof: 'slope' | 'gable' | 'flat' | 'hip' }

const homes = new Map<string, House>([
  ['0084823', { anchor: -8607.15, count: 4, edge: 0, outline: 'plain', trim: 0x5c3731,
    paint: 0xe2dacc, roof: 'hip', eave: 34.49, peak: 35.38, door: 0.96, garage: 5.61, cut: 6.27, reach: 8.79,
    enamel: 0x662e24, span: 2.48, width: 1.37, recess: 3.7 }],
  ['0086726', { anchor: -8623.69, count: 4, edge: 2, outline: 'plain', trim: 0xe6e2dd,
    paint: 0xd3ccbd, roof: 'hip', eave: 34.09, peak: 35.03, door: 0.89, garage: 4.52, cut: 4.94, reach: 8.91,
    enamel: 0xd8d1c4, span: 2.74, width: 1.28, recess: 0 }],
  ['0091253', { anchor: -8611.84, count: 8, edge: 2, end: 5, outline: 'plain', trim: 0x284648,
    paint: 0xac907d, roof: 'hip', eave: 34.33, peak: 35.76, door: 0.88, garage: 3.82, cut: 3.14, reach: 9.67,
    enamel: 0x285059, span: 2.78, width: 1.37, recess: 3.57 }],
  ['0076125', { anchor: -8609.6, count: 8, edge: 0, end: 5, outline: 'plain', trim: 0x54372c,
    paint: 0xe6dcd3, roof: 'hip', eave: 34.15, peak: 34.97, door: 0.97, garage: 4.65, cut: 5.24, reach: 8.93,
    enamel: 0x724932, span: 2.73, width: 1.43, recess: 3.88 }],
  ['0086381', { anchor: -8611.85, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xfaf6eb,
    paint: 0xd8d5ce, roof: 'gable', eave: 34.01, peak: 35.29, door: 1.62, garage: 5.38, cut: 6.42, reach: 10.38,
    enamel: 0xd9d7ce, span: 2.57, width: 1.51, recess: 0 }],
  ['0036797', { anchor: -8612.66, count: 8, edge: 0, outline: 'plain', trim: 0x97504a,
    paint: 0xeadac1, roof: 'flat', eave: 34.26, peak: 34.62, door: 6.55, garage: 3.13, cut: 3.52, reach: 10.44,
    enamel: 0xd0c6b8, span: 2.42, width: 1.41, recess: 3.0 }],
  ['0114216', { anchor: -8613.67, count: 4, edge: 0, outline: 'plain', trim: 0xe6e3dd,
    paint: 0xe8e4de, roof: 'slope', eave: 34.13, peak: 34.94, door: 6.91, garage: 3.32, cut: 4.39, reach: 10.59,
    enamel: 0xe0d9c8, span: 2.62, width: 1.35, recess: 3.81 }],
  ['0098382', { anchor: -8614.69, count: 6, edge: 0, end: 3, outline: 'plain', trim: 0xe0dedb,
    paint: 0x96a7bc, roof: 'hip', eave: 34.17, peak: 34.96, door: 6.26, garage: 2.48, cut: 2.4, reach: 10,
    enamel: 0x6d7f8c, span: 2.61, width: 1.32, recess: 3.16 }],
  ['0052567', { anchor: -8615.32, count: 11, edge: 0, end: 3, outline: 'plain', trim: 0xeeeeee,
    paint: 0xe6e6dd, roof: 'flat', eave: 33.91, peak: 34.45, door: 6.52, garage: 3.02, cut: 3.11, reach: 9.94,
    enamel: 0xe1daca, span: 2.55, width: 1.31, recess: 2.29 }],
  ['0072169', { anchor: -8616.14, count: 8, edge: 0, end: 5, outline: 'plain', trim: 0xeae8e9,
    paint: 0xd7d6d4, roof: 'gable', eave: 33.88, peak: 35.07, door: 6.49, garage: 2.57, cut: 3.73, reach: 10.03,
    enamel: 0xa67a74, span: 2.45, width: 1.26, recess: 1.89 }],
  ['0072643', { anchor: -8616.87, count: 8, edge: 0, outline: 'plain', trim: 0xd09984,
    paint: 0xdfd5c9, roof: 'gable', eave: 33.92, peak: 35.61, door: 0.82, garage: 4.03, cut: 4.35, reach: 10.71,
    enamel: 0xb37b69, span: 2.41, width: 1.32, recess: 2.93 }],
  ['0087628', { anchor: -8617.98, count: 7, edge: 0, end: 4, outline: 'plain', project: 'right', trim: 0x35696c,
    paint: 0xdfcfc4, roof: 'flat', eave: 33.64, peak: 34.02, door: 5.54, garage: 1.88, cut: 1.87, reach: 10.87,
    enamel: 0xb9aa96, span: 2.52, width: 1.53, recess: 0 }],
  ['0082259', { anchor: -8618.52, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x775344,
    paint: 0xc7b19a, roof: 'hip', eave: 33.73, peak: 34.91, door: 5.65, garage: 2.18, cut: 2.47, reach: 10.81,
    enamel: 0xb99573, span: 2.46, width: 1.8, recess: 0 }],
  ['0080318', { anchor: -8620.84, count: 8, edge: 1, end: 4, outline: 'plain', trim: 0x954538,
    paint: 0xe0ddd9, roof: 'gable', eave: 33.57, peak: 34.82, door: 5.9, garage: 2.41, cut: 2.54, reach: 10.32,
    enamel: 0x713a35, span: 2.48, width: 1.22, recess: 1.79 }],
  ['0072322', { anchor: -8619.96, count: 7, edge: 0, end: 3, outline: 'plain', trim: 0xeeeae0,
    paint: 0xe4d9c4, roof: 'gable', eave: 33.57, peak: 34.34, door: 6.68, garage: 2.95, cut: 2.16, reach: 10.49,
    enamel: 0x634232, span: 2.68, width: 1.41, recess: 1.69 }],
  ['0123332', { anchor: -8620.63, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x823634,
    paint: 0xbea386, roof: 'hip', eave: 33.5, peak: 35.12, door: 5.76, garage: 2.12, cut: 2.58, reach: 10.75,
    enamel: 0xb4a18a, span: 2.32, width: 1.58, recess: 0 }],
  ['0112682', { anchor: -8621.56, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x765b48,
    paint: 0xcbbca8, roof: 'gable', eave: 33.49, peak: 34.85, door: 5.95, garage: 2.38, cut: 2.69, reach: 10.82,
    enamel: 0xe2dace, span: 2.44, width: 1.73, recess: 0 }],
  ['0034846', { anchor: -8620.83, count: 12, edge: 0, outline: 'plain', project: 'left', trim: 0x7d513d,
    paint: 0xe1c8bb, roof: 'hip', eave: 33.49, peak: 34.42, door: 5.65, garage: 2.46, cut: 1.3, reach: 9.49,
    enamel: 0xcfada0, span: 2.39, width: 1.77, recess: 1.92 }],
  ['0041772', { anchor: -8635.7, count: 10, edge: 6, end: 9, outline: 'plain', project: 'left', trim: 0xe7e8e4,
    paint: 0xafc198, roof: 'flat', eave: 33.37, peak: 33.98, door: 5.95, garage: 2.39, cut: 1.92, reach: 9.37,
    enamel: 0xcdcac4, span: 2.43, width: 1.84, recess: 2.3 }],
  ['0047174', { anchor: -8633.62, count: 8, edge: 3, outline: 'plain', trim: 0xece9e5,
    paint: 0x868280, roof: 'hip', eave: 33.27, peak: 34.22, door: 2.62, garage: 10.54, cut: 10.84, reach: 7.93,
    enamel: 0x868481, span: 2.59, width: 1.36, recess: 0 }],
  ['0166307', { anchor: -8620.86, count: 4, edge: 0, outline: 'plain', trim: 0xf6f1e8,
    paint: 0x85817c, roof: 'flat', eave: 30.18, peak: 30.24, door: 0, garage: 1.69, cut: 1.59, reach: 8.49,
    enamel: 0x8e8986, span: 2.69, width: 0, recess: 0 }],
])

export const judah42WestSite = (id: string) => homes.has(id)

function spaced(w: Wall, x: number, width: number) {
  return panel(w, x - width / 2, x + width / 2, 0)
}

// The detached garage and the gray corner house share a fenced yard.
function yard(w: Wall, h: House, parts: Part[], near: boolean) {
  const end = 26.45, start = w.len
  block(w, parts, (start + end) / 2, end - start, 0, 0.16, 26.84, 29.91, h.paint)
  block(w, parts, end - 0.06, 0.14, 0, 0.41, 26.84, 29.91, h.paint)
  roomRoof(w, parts, h, 'hip', 0x72523e)
  const corner = projection(w, parts, 1.94, 3.86, 30.16, h.eave, h.paint)
  const back = projection(w, parts, 13.07, 4.12, 30.16, h.eave, h.paint)
  if (!near) return
  for (const f of [w, corner, back]) for (let j = 1; j < (f === w ? 25 : 13); j++)
    f.ledge(0x716e69, f.len / 2, h.eave - j * 0.23, f.len, 0.018, 0.026, 0.015)
  for (let x = start; x < end; x += 2.71) w.ledge(h.paint, x, 28.58, 0.11, 2.82, 0.15, 0.079)
  for (let j = 0; j < 16; j++)
    w.ledge(j < 12 ? 0x918a83 : 0x388f91, (start + end) / 2, 27.53 + j * 0.15, end - start, 0.129, 0.082, 0.049)
  w.ledge(0x494442, start + 1.13, 28.69, 0.047, 2.39, 0.056, 0.103)
  w.ledge(iron, start + 0.98, 28.55, 0.12, 0.086, 0.074, 0.14)
  for (const x of [10.54, 13.63]) {
    drive(w, { ...h, cut: x }, x)
    roundel(w, x + 1.48, 29.21, 0.11, 4, 0.09)
  }
  for (const f of [corner, back]) {
    windowPane(f, 1.94, 30.62, 2.78, 2.15, 2, 0.064, ivory)
    f.ledge(ivory, f.len / 2, 30.19, f.len, 0.11, 0.11, 0.06)
  }
  windowPane(w, 10.61, 31.61, 0.86, 1.04, 1, 0.057, ivory)
  for (const x of [1.35, 5.2, 7.28]) windowPane(w, x, 28.41, 1.31, 1.49, 2, 0.058, ivory)
  for (const x of [0.96, 3.61, 6.37]) shrub(w, x, 1.27, 1.38)
  const side = new Wall(w.b, ...point(w, 0, -5.66), ...point(w, 0, 0.54))
  windowPane(side, 3.81, 30.68, 3.77, 2.12, 3, 0.083, ivory)
  windowPane(side, 3.61, 28.38, 2.19, 1.39, 2, 0.07, ivory)
  side.ledge(ivory, 3.08, 30.19, 6.15, 0.11, 0.11, 0.06)
}

function garage(w: Wall, h: House, id: string) {
  const { garage: x, span, enamel, trim } = h
  const dark = id === '0091253' || id === '0080318' || id === '0082259' || id === '0034846'
  const lights = ['0086381', '0036797', '0098382', '0072169', '0072643', '0123332', '0112682', '0041772'].includes(id)
  const y = drive(w, h, x, lights ? 2 : 0)
  if (dark) paneled(w, x, span, y, id === '0080318' ? 0xb9b5ac : trim, id === '0091253' ? 0xb4aa94 : enamel)
  if (['0076125', '0036797', '0072169', '0072643', '0080318', '0072322', '0123332'].includes(id))
    garageArch(w, x, span, y, h.paint)
  if (id === '0034846' || id === '0091253')
    windowPane(w, x, y + 1.37, span - 0.23, 0.35, id === '0034846' ? 2 : 3, 0.17, trim)
  if (id === '0114216') {
    for (const u of [x - 0.74, x, x + 0.74]) arch(w, u, y + 1.74, 0.28, 0.025, 0.2, 0.13, enamel, iron)
  }
}

function stepped(w: Wall, h: House, id: string, parts: Part[], near: boolean, access?: Access) {
  const { paint, trim, eave, door, recess = 0 } = h, y = eave - 3.13
  const left = door < 2, brick = id === '0072643' || id === '0036797' || id === '0080318'
  const main = panel(w, left ? 1.69 : 0, left ? w.len : w.len - 1.65, 0)
  const mid = main.len / 2
  if (id === '0072169' || id === '0080318') {
    const end = door - 0.71
    transverseFlight(w, h, parts, y - 1.62, end - 1.56, end, 1.07, false, near, access, y)
  } else {
    const stair = panel(w, 0, w.len, -recess)
    avenueSteps(stair, h, y, 3.68, recess, near, access, left ? -1 : 1, brick ? 0x9a5541 : 0xbab2a8)
    if (near) {
      w.ledge(paint, door, eave - 0.26, 1.67, 0.46, recess, -recess / 2)
      if (id === '0072643') {
        w.ledge(0x994d3a, door, y + 0.83, 1.63, 0.15, 0.26, 0.09)
        w.ledge(paint, door, y + 1.51, 1.64, 1.28, 0.18, 0)
      }
      if (id === '0076125' || id === '0084823')
        w.ledge(paint, door, y + 0.6, 1.77, 0.82, 0.24, -0.06)
    }
  }
  const tile = brick || id === '0072169' || id === '0072322' ? 0x914738 : 0x574c43
  if (id === '0036797') {
    roomRoof(main, parts, h, 'flat')
    const faces = bay(main, [[0.44, -0.02], [0.44, 0.25], [1.37, 0.72], [mid - 0.53, 0.94],
      [mid + 0.53, 0.94], [main.len - 1.37, 0.72], [main.len - 0.44, 0.25], [main.len - 0.44, -0.02]],
    y - 0.38, h.peak, paint, parts)
    if (!near) return
    for (const f of faces.slice(1, -1)) {
      windowPane(f, f.len / 2, y + 0.36, f.len - 0.16, 1.79, 1, 0.07, trim)
      roundel(f, f.len / 2, y + 2.43, 0.089, 4, 0.11)
      for (const top of [y - 0.38, h.peak]) f.ledge(tile, f.len / 2, top, f.len + 0.06, 0.14, 0.21, 0.06)
    }
    for (const f of faces.slice(2, 5)) f.ledge(trim, f.len / 2, y + 3.01, 0.29, 0.39, 0.15, 0.07)
  } else if (h.roof === 'gable') {
    const twin = id === '0080318', ochre = id === '0072643', broad = id === '0072322'
    const front = projection(w, parts, h.garage, 4.47, y - 0.21, eave, paint)
    roomRoof(front, parts, h, 'gable', tile, h.peak, 4.12)
    if (!near) return
    if (twin || id === '0072169') {
      w.ledge(paint, door, y + 2.72, 1.54, 0.63, 0.42, -0.17)
      w.ledge(0x984e3e, door, y + 3.09, 1.55, 0.13, 0.49, -0.14)
    }
    if (twin) {
      for (const x of [1.39, 3.08]) {
        arch(front, x, y + 0.29, 0.62, 1.81, 0.44, 0.078, trim, iron)
        windowPane(front, x, y + 0.29, 1.19, 1.84, 3, 0.14, trim)
        for (const a of [0.89, 1.49]) front.ledge(trim, x, y + a, 1.22, 0.068, 0.084, 0.22)
      }
    } else {
      if (ochre || broad) arch(front, 2.235, y + 0.38, 1.44, 2.08, 0.42, 0.061, trim, iron)
      windowPane(front, 2.235, y + 0.39, 2.9, 2.09, 3, 0.14, trim)
      if (ochre) {
        balcony(front, 3.01, y + 0.31, trim, false)
        for (const x of [0.81, 3.66]) front.ledge(trim, x, y - 1.26, 0.22, 2.57, 0.16, -0.45)
      }
      if (broad) roundel(front, 2.235, eave + 0.17, 0.16, 4, 0.09)
    }
  } else {
    roomRoof(main, parts, h, h.roof, tile, h.peak, 3.23)
    if (id === '0091253') block(w, parts, w.len - 0.49, 0.81, 0, 0.92, eave, 37.1, paint)
    const white = id === '0052567', blue = id === '0098382'
    const room = white ? projection(main, parts, 2.46, 4.47, y - 0.29, h.peak, paint) : main
    if (!near) return
    if (id === '0084823' || id === '0114216') {
      for (const x of [mid - 1.47, mid + 1.47]) {
        windowPane(main, x, y + 0.36, 1.36, 1.92, 2, 0.052, trim)
        balcony(spaced(main, x, 1.49), 1.48, y + 0.34, left ? iron : ivory, false)
      }
      if (left) windowPane(w, 3.26, y - 1.71, 0.46, 0.81, 1, 0.069, trim)
      else for (const x of [1.16, 5.59]) shrub(w, x, 1.29, 0.98)
    } else {
      const x = white ? 2.235 : blue ? 2.23 : mid
      windowPane(room, x, y + 0.36, white ? 2.72 : 3.07, 2.04, 3, 0.071, trim)
      if (blue || white) windowPane(main, 5.24, y + 0.98, 0.69, 1.25, 1, 0.064, ivory)
      if (!white) balcony(spaced(main, x, 3.82), blue ? 2.92 : 3.82, y + 0.31, id === '0076125' ? ivory : iron, id === '0076125')
      if (id === '0076125') for (const u of [2.42, 6.52]) shrub(w, u, 1.44, 0.86)
    }
  }
}

function paired(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { paint, trim, eave, roof, peak, door, recess = 0 } = h, y = eave - 2.64, mid = w.len / 2
  const red = id === '0123332', shutters = id === '0112682', mint = id === '0041772'
  const left = h.project === 'left' ? projection(w, parts, mid / 2, mid, y - 0.67, eave, paint) : panel(w, 0, mid, 0)
  const right = h.project === 'right' ? projection(w, parts, 1.5 * mid, mid, y - 0.58, eave, paint) : panel(w, mid, w.len, 0)
  const tile = red ? 0x843f38 : id === '0082259' ? 0x704d3e : 0x574f48
  if (recess) block(w, parts, door, h.width + 0.12, 0, recess, y - 0.56, eave, paint)
  if (id === '0086726') {
    roomRoof(panel(w, 1.5, w.len, 0), parts, h, 'hip', 0x796451)
    if (!near) return
    for (const x of [3.19, 5.71]) {
      windowPane(w, x, y + 0.05, 1.21, 1.91, 2, 0.074, ivory)
      shrub(w, x + (x < 4 ? -0.9 : 0.91), 1.48, 2.28)
    }
    balcony(spaced(w, 4.45, 4.19), 4.18, y, ivory, false)
    crossGate(w, h)
    return
  }
  roomRoof(left, parts, h, roof, tile, peak, 3.64)
  roomRoof(right, parts, h, roof === 'flat' ? 'flat' : 'slope', tile, Math.max(eave + 0.09, peak - (mint ? 0.54 : 0.33)), 3.2)
  if (!near) return
  if (recess) {
    const inset = panel(w, 0, w.len, -recess)
    inset.face('flat', 0x4a3930, door - 0.51, w.b.at(...point(inset, door, 0)), 1.02, 2.32, 0.06)
  } else crossGate(w, h, id !== '0087628')
  const x = mid / 2
  const frame = red || id === '0087628' || shutters || id === '0082259' ? ivory : trim
  windowPane(left, x, y, red || shutters ? 1.48 : 2.26, 2.02, red || shutters ? 2 : 3, 0.074, frame)
  windowPane(right, x, y + 0.33, id === '0087628' ? 2.36 : 1.48, 1.62, id === '0087628' ? 3 : 2, 0.074, frame)
  if (shutters) {
    roundel(left, x, eave + 0.51, 0.23, 12, 0.08)
    for (const a of [left, right]) for (const sign of [-1, 1]) for (let k = 0; k < 11; k++)
      a.ledge(trim, x + sign * 1.03, y + 0.22 + k * 0.16, 0.49, 0.145, 0.14, 0.08)
    balcony(left, 3.26, y - 0.06, trim, true)
  } else if (red) {
    balcony(left, 1.63, y - 0.06, iron, false)
    for (const u of [0.13, mid - 0.13]) left.ledge(trim, u, y + 1.04, 0.26, 3.01, 0.15, 0.09)
  } else if (id === '0087628') {
    for (const a of [left, right]) a.ledge(trim, x, y + 2.26, 2.86, 0.14, 0.49, 0.22)
  } else if (mint) {
    for (let i = -5; i <= 5; i++)
      left.ledge(trim, x + i * 0.19, y + 1.01, 0.026, 2.02, 0.035, 0.17)
    for (const u of [0.19, mid - 0.19]) left.ledge(paint, u, y + 1.42, 0.27, 3.9, 0.19, 0.082)
    for (const u of [0.58, 4.41]) shrub(w, u, 1.48, 1.44)
  } else if (id === '0034846') {
    for (const a of [left, right]) for (const dy of [0.61, 1.07, 1.49])
      a.ledge(trim, x, y + dy, a === left ? 2.26 : 1.48, 0.029, 0.04, 0.17)
  } else balcony(right, 2.24, y + 0.23, trim, false)
}

export function judah42West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, site = homes.get(id)
  if (!site || p.length !== site.count || p[0][0] !== site.anchor) return
  // End the private paving at the sidewalk, preserving the garage approach angle.
  const reach = site.reach - 3.8
  const h = { ...site, reach, cut: site.garage + (site.cut - site.garage) * reach / site.reach }
  const parts: Part[] = []
  // Replace the surveyed narrow stair cut with the full width of the
  // ochre house's flight. Keeping both would fold the side wall across it.
  const footprint = id === '0072643' ? { ...lot, p: p.slice(0, 5) } : lot
  const w = streetShell(b, footprint, parts, h)
  if (id === '0047174') yard(w, h, parts, near)
  else if (id === '0166307') {
    if (near) {
      drive(w, h)
      for (let j = 1; j < 11; j++) w.ledge(h.enamel, 1.68, 27.5 + j * 0.215, 2.69, 0.185, 0.04, 0.13)
      for (const x of [0.24, 3.12]) w.ledge(ivory, x, 28.73, 0.071, 2.33, 0.091, 0.07)
      w.ledge(ivory, 1.68, 29.9, 2.96, 0.08, 0.11, 0.06)
    }
  } else {
    if (h.recess && id !== '0034846' && id !== '0041772')
      stepped(w, h, id, parts, near, access)
    else paired(w, h, id, parts, near)
    if (near) garage(w, h, id)
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
