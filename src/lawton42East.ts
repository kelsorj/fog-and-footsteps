import { type Batch, type Building, type Point, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, railing, roundel, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { avenueSteps, balcony, crossGate, garageArch, roomRoof, streetShell, type AvenueHouse } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { driveway } from './forestView'
import { stone } from './vicenteWest'
import type { Access } from './portalSteps'

type House = AvenueHouse & { end?: number; trim: number; width: number; roof: 'slope' | 'gable' | 'flat' | 'hip' }

const homes = new Map<string, House>([
  ['0131768', { anchor: -8614.09, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x283d5f,
    paint: 0xe2dfd3, roof: 'hip', eave: 35.63, peak: 37.32, door: 0.65, garage: 5.64, cut: 6.38, reach: 4.13,
    enamel: 0xdcdad0, span: 2.51, width: 1.21, recess: 0 }],
  ['0134019', { anchor: -8623.62, count: 12, edge: 2, end: 5, outline: 'plain', trim: 0xdadddf,
    paint: 0x96abc1, roof: 'gable', eave: 35.16, peak: 36.51, door: 0.57, garage: 3.12, cut: 3.1, reach: 5.16,
    enamel: 0xb5afa7, span: 2.59, width: 1.11, recess: 0 }],
  ['0133212', { anchor: -8626.25, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xe7ded8,
    paint: 0xc89991, roof: 'hip', eave: 35.15, peak: 36.78, door: 5.74, garage: 1.86, cut: 1.77, reach: 5.63,
    enamel: 0xc69489, span: 2.55, width: 1.95, recess: 0 }],
  ['0138051', { anchor: -8626.65, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe7e1d7,
    paint: 0xbfb8ad, roof: 'gable', eave: 34.94, peak: 36.47, door: 1.61, garage: 5.12, cut: 5.09, reach: 6.34,
    enamel: 0xe7d9ad, span: 2.42, width: 1.22, recess: 0 }],
  ['0104549', { anchor: -8627.1, count: 4, edge: 0, outline: 'plain', trim: 0x67594b,
    paint: 0xd5c9b4, roof: 'slope', eave: 34.93, peak: 35.85, door: 1.68, garage: 5.56, cut: 4.78, reach: 6.4,
    enamel: 0x867467, span: 2.56, width: 1.78, recess: 0 }],
  ['0087671', { anchor: -8626.59, count: 7, edge: 0, end: 4, outline: 'plain', project: 'right', trim: 0xf3ede6,
    paint: 0xa89e92, roof: 'flat', eave: 34.8, peak: 35.17, door: 1.47, garage: 5.33, cut: 5.31, reach: 7.4,
    enamel: 0xac9c90, span: 2.46, width: 1.62, recess: 0 }],
  ['0089500', { anchor: -8627.9, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf1ede6,
    paint: 0x885f49, roof: 'hip', eave: 34.61, peak: 36.02, door: 5.69, garage: 1.96, cut: 1.53, reach: 7.33,
    enamel: 0xbfb4a1, span: 2.53, width: 1.66, recess: 0.72 }],
  ['0082050', { anchor: -8628.4, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xd5ccb3,
    paint: 0x465649, roof: 'gable', eave: 34.43, peak: 35.96, door: 5.84, garage: 2.1, cut: 1.99, reach: 7.48,
    enamel: 0xd7cfb9, span: 2.52, width: 1.67, recess: 0 }],
  ['0090275', { anchor: -8629.23, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x672126,
    paint: 0xedece9, roof: 'hip', eave: 34.44, peak: 35.8, door: 5.74, garage: 2.03, cut: 1.73, reach: 7.59,
    enamel: 0xf4f2ed, span: 2.51, width: 1.52, recess: 0 }],
  ['0119421', { anchor: -8629.87, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xefefe6,
    paint: 0xe4c6b2, roof: 'gable', eave: 34.38, peak: 35.5, door: 1.71, garage: 5.33, cut: 5.63, reach: 7.43,
    enamel: 0xe0c3b3, span: 2.48, width: 1.8, recess: 0 }],
  ['0076877', { anchor: -8617.32, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf4f2ef,
    paint: 0xc5c8c8, roof: 'flat', eave: 36.91, peak: 37.12, door: 1.71, garage: 5.27, cut: 5.75, reach: 7.76,
    enamel: 0xe5e5de, span: 2.51, width: 1.75, recess: 0 }],
  ['0110215', { anchor: -8631.42, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x926049,
    paint: 0xdbc6b3, roof: 'gable', eave: 34.21, peak: 36.16, door: 1.71, garage: 5.32, cut: 5.32, reach: 7.58,
    enamel: 0xc2a98f, span: 2.54, width: 1.55, recess: 0 }],
  ['0112832', { anchor: -8632.17, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x545663,
    paint: 0xc7c8d3, roof: 'hip', eave: 34.05, peak: 35.56, door: 1.68, garage: 5.36, cut: 4.69, reach: 7.59,
    enamel: 0xe5e4da, span: 2.49, width: 1.88, recess: 0 }],
  ['0123850', { anchor: -8632.97, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xe1dfd8,
    paint: 0xccb9b7, roof: 'flat', eave: 33.86, peak: 34.21, door: 1.75, garage: 5.14, cut: 4.67, reach: 7.77,
    enamel: 0xd9bdba, span: 2.46, width: 1.69, recess: 0 }],
  ['0070926', { anchor: -8633.89, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0x8a3032,
    paint: 0xece6db, roof: 'gable', eave: 33.72, peak: 35.04, door: 1.73, garage: 5.63, cut: 5.24, reach: 7.76,
    enamel: 0xe3d9c9, span: 2.49, width: 1.7, recess: 0 }],
  ['0133473', { anchor: -8632.91, count: 4, edge: 0, outline: 'plain', trim: 0xede7dc,
    paint: 0xdbd7ca, roof: 'slope', eave: 33.68, peak: 34.91, door: 1.79, garage: 5.38, cut: 5.29, reach: 9.58,
    enamel: 0xceccbf, span: 2.53, width: 1.49, recess: 0 }],
  ['0086394', { anchor: -8635.28, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0xf3f2e5,
    paint: 0x76a8de, roof: 'hip', eave: 33.42, peak: 34.88, door: 1.72, garage: 5.47, cut: 5.57, reach: 7.72,
    enamel: 0x80add4, span: 2.52, width: 1.42, recess: 0 }],
  ['0039591', { anchor: -8636.44, count: 7, edge: 0, outline: 'plain', project: 'right', trim: 0xe7e7df,
    paint: 0x344b6c, roof: 'gable', eave: 33.62, peak: 34.47, door: 5.78, garage: 1.88, cut: 1.52, reach: 7.53,
    enamel: 0x263855, span: 2.51, width: 1.96, recess: 0 }],
  ['0054971', { anchor: -8621.8, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf2ecdc,
    paint: 0xd0c9b5, roof: 'gable', eave: 33.48, peak: 34.99, door: 1.62, garage: 4.98, cut: 4.93, reach: 7.2,
    enamel: 0xc3bda5, span: 2.53, width: 1.81, recess: 0 }],
  ['0049517', { anchor: -8638.6, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0xb3b3b2,
    paint: 0x959ba3, roof: 'hip', eave: 33.39, peak: 34.64, door: 1.83, garage: 5.33, cut: 4.73, reach: 7.37,
    enamel: 0x858992, span: 2.53, width: 1.92, recess: 0 }],
  ['0066464', { anchor: -8624.82, count: 8, edge: 6, outline: 'plain', trim: 0x786659,
    paint: 0xdedbc4, roof: 'flat', eave: 32.96, peak: 33.34, door: 0.89, garage: 4.45, cut: 3.72, reach: 7.71,
    enamel: 0xc4c3ab, span: 2.61, width: 1.44, recess: 3.31 }],
  ['0104970', { anchor: -8636.34, count: 6, edge: 2, outline: 'plain', trim: 0xe5e3db,
    paint: 0x9d9591, roof: 'gable', eave: 32.77, peak: 34.21, door: 0.61, garage: 3.11, cut: 2.89, reach: 7.72,
    enamel: 0x89817c, span: 2.54, width: 1.17, recess: 0 }],
  ['0029530', { anchor: -8623.42, count: 4, edge: 2, outline: 'plain', trim: 0xece1d4,
    paint: 0xa56f68, roof: 'hip', eave: 32.98, peak: 33.84, door: 7.65, garage: 16.32, cut: 16.75, reach: 9.53,
    enamel: 0xd7bfae, span: 3.49, width: 1.66, recess: 0 }],
])

export const lawton42EastSite = (id: string) => homes.has(id)

// Preserve the recorded trees, but keep trunks in the strips beside the
// measured cuts and clear of the two narrow stairs and the blue house gate.
export function lawton42Tree([x, z]: Point): Point {
  if (x === -8630 && z === 2589.6) return [-8629.8, 2587.1]
  if (x === -8641.3 && z === 2707.3) return [-8641.9, 2705.6]
  if (x === -8644.8 && z === 2740.8) return [-8645.7, 2738.6]
  if (x === -8645.9 && z === 2749.1) return [-8646.7, 2749.9]
  return [x, z]
}

const lawton = '0131768', blueSteps = '0134019', moraga = '0029530'
const pink = '0133212', tan = '0138051', wood = '0104549', flat = '0087671'
const brown = '0089500', green = '0082050', brick = '0090275', peach = '0119421'
const tall = '0076877', peak = '0110215', lavender = '0112832', blush = '0123850'
const red = '0070926', shutters = '0133473', sky = '0086394', navy = '0039591'
const cream = '0054971', gray = '0049517', garden = '0066464', tile = '0104970'

function siding(w: Wall, y: number, top: number, color: number) {
  for (let v = y; v < top; v += 0.19) w.face('flat', color, 0, v, w.len, 0.02, 0.028)
}

// End private paving at the sidewalk, including walks under the stairs.
function privateReach(reach: number) {
  return Math.max(1.5, reach - 3.6)
}

function drive(w: Wall, h: House, id: string) {
  const { garage: x, reach, cut, enamel, span, trim, paint } = h
  const y = w.b.at(...point(w, x, 0))
  const color = id === navy || id === lawton ? 0x9e4b42 : id === blueSteps ? 0xc47e6d : 0xbab2a5
  const depth = privateReach(reach)
  driveway(w, x, x + (cut - x) * depth / reach, depth, color, span + 0.31)
  const grid = [brick, lawton, red, peak].includes(id) ? trim :
    [flat, pink, sky, brown, blush].includes(id) ? ivory : enamel
  paneled(w, x, span, y, grid, enamel)
  if ([pink, tan, brown, green, peach, peak, sky, lavender].includes(id)) garageArch(w, x, span, y, paint)
  if (id === brick) {
    windowPane(w, x, y + 1.76, span - 0.07, 0.36, 4, 0.13, trim)
    for (const u of [x - 0.68, x + 0.68]) w.ledge(trim, u, y + 1.03, 0.058, 2.09, 0.042, 0.12)
  }
  if ([tall, wood, brick, peak, green, moraga, red, garden, tile].includes(id)) return
  windowPane(w, x, y + (id === lawton || id === peach ? 1.79 : 1.55), span - 0.13, 0.39,
    id === lawton ? 3 : 2, 0.138, grid)
}

function beds(w: Wall, h: House, id: string, y: number) {
  if (id === brick || id === green) {
    for (const u of [3.99, w.len - 0.54]) {
      const length = h.reach - 2.51
      const stain = id === green ? 0x885437 : 0xa15a52
      for (const s of [-1, 1]) w.ledge(stain, u + s * 0.54, y + 0.07, 0.075, 0.39, length, length / 2)
      w.ledge(stain, u, y + 0.07, 1.14, 0.39, 0.09, length)
      w.ledge(id === green ? 0x79644c : 0xe7dfcd, u, y + 0.09, 1.04, 0.11, length, length / 2)
      for (const v of [0.8, 2.3, 3.97]) shrub(w, u, v, id === green ? 0.79 : 0.56)
    }
  } else if ([pink, wood, shutters, gray, blueSteps].includes(id)) {
    const left = id === pink || id === blueSteps
    for (const u of left ? [0.82, w.len - 0.69] : [0.53, h.door + 1.65]) {
      w.ledge(0x995746, u, y + 0.12, 1.02, 0.34, 1.1, 0.58)
      shrub(w, u, 0.67, id === blueSteps ? 1.34 : 0.68)
    }
  } else if (id === sky) {
    for (const u of [0.47, 3.39]) driveway(w, u, u, h.reach - 2.25, 0x673e32, 0.89)
  } else if ([navy, cream, lavender].includes(id)) {
    for (const s of [-1, 1]) shrub(w, h.door + s * 1.51, 1.04, id === lavender ? 1.37 : 2.62)
  }
}

// The drive angles to the left on its way to the curb. Narrow the bed on
// that side and leave the full garage width between the inner posts.
function gardenFence(w: Wall, parts: Part[], near: boolean) {
  for (const [u, half] of [[2.08, 0.32], [6.69, 0.66]]) {
    const y = w.b.at(...point(w, u, 3.94))
    parts.push(volume(w, u, 3.94, 2 * half + 0.32, 0.32, y - 0.15, y + 1.16))
    if (!near) continue
    for (const v of [0.86, 2.1, 3.44]) {
      const base = w.b.at(...point(w, u, v))
      w.b.solid('crown', 0x485130, ...w.pt(u, base + 0.55, v), 2 * half, 1.18, 1.22)
    }
    for (const s of [-1, 1]) blockPost(w, u + s * half, 3.94)
    for (let k = -4; k <= 4; k++) w.ledge(iron, u + k * half / 5, y + 0.67, 0.032, 1.08, 0.044, 3.94)
    for (const v of [0.34, 1.1]) w.ledge(iron, u, y + v, half * 2, 0.049, 0.05, 3.94)
  }
}

function blockPost(w: Wall, u: number, v: number) {
  const y = w.b.at(...point(w, u, v))
  w.ledge(0x884c40, u, y + 0.54, 0.32, 1.18, 0.32, v)
  w.ledge(0xae7367, u, y + 1.13, 0.38, 0.076, 0.38, v)
}

function street(w: Wall, h: House, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, { door, width, garage, eave, span } = h
  const y = w.b.at(...point(w, garage, 0))
  const side = (i: number) => new Wall(w.b, ...p[i], ...p[(i + 1) % p.length])
  if (id === blueSteps || id === garden) {
    // The blue stair is on the short return behind the projecting front.
    const wall = id === blueSteps ? side(0) : panel(w, 0, w.len, -h.recess!)
    avenueSteps(wall, { ...h, reach: privateReach(h.reach) }, eave - 3.13, 3.82, id === blueSteps ? 2.37 : h.recess!, near, access, -1,
      id === blueSteps ? 0xa74c40 : 0x875d51)
  }
  if (!near) return
  drive(w, h, id)
  beds(w, h, id, y)
  if (id === lawton) {
    roundel(w, 1.81, y + 1.91, 0.39, 8, 0.09)
    gate(side(3), door, width, 0x39445c, true)
    for (const e of [1, 5]) windowPane(side(e), side(e).len / 2, eave - 2.53, 1.71, 1.72, 2, 0.07)
  } else if (id === tile) {
    const wall = side(0)
    gate(wall, door, 1.02, iron, true)
    driveway(wall, door, door, privateReach(9.23), 0xb2ada3, 1.08)
    w.ledge(0x9e5642, -0.56, y + 2.7, 1.24, 0.17, 1.19, 0.6)
  } else if (id !== garden && id !== blueSteps) {
    const entry = h.recess ? panel(w, 0, w.len, -h.recess) : w
    crossGate(entry, h, ![tall, brick, flat, shutters, brown, navy].includes(id))
    driveway(entry, door, door, privateReach(h.reach) + (h.recess ?? 0), [brick, navy, tall].includes(id) ? 0xa75448 : 0xbdb5ab, width)
    if (id === brick || id === tan) {
      const a = door - width / 2, b = door + width / 2, l = garage - span / 2, r = garage + span / 2
      for (const [start, end] of [[0, Math.min(l, a)], [Math.min(r, b), Math.max(l, a)], [Math.max(r, b), w.len]]) {
        if (id === tan) stone(w, start, end, y - 0.14, eave - 3.04, true)
        else for (let k = 0; k < 26; k++) {
          const v = y + k * 0.119 - 0.14
          w.face('flat', 0x91483a, start, v, end - start, 0.106, 0.04)
          for (let x = start + 0.15 * (1 + k % 2); x < end; x += 0.31)
            w.face('flat', 0xc9bfb2, x, v, 0.014, 0.11, 0.054)
        }
      }
    }
    if (id === tall) windowPane(w, garage, y + 1.76, 2.29, 0.41, 4, 0.17)
    if (id === shutters) for (const s of [-1, 1]) windowPane(w, door + s * 1.03, y + 0.71, 0.42, 1.48, 1, 0.07)
  }
}

function moragaCorner(w: Wall, lot: Building, h: House, parts: Part[], near: boolean) {
  const { paint, eave, door, trim } = h
  const side = new Wall(w.b, ...lot.p[3], ...lot.p[0])
  const left = projection(w, parts, 2.41, 4.65, eave - 3.04, eave, paint)
  const right = projection(w, parts, 7, 4.52, eave - 3.19, eave, paint)
  roomRoof(w, parts, h, 'hip', 0x5b4643, h.peak, 19.68)
  block(w, parts, 1.05, 0.83, -2.19, 0.95, eave, eave + 1.16, paint)
  if (!near) return
  drive(side, h, moraga)
  crossGate(side, h, true)
  driveway(side, door, door, h.reach - 2.2, 0xc1b3a3, h.width)
  siding(left, eave - 3, eave, 0x7f4947)
  siding(right, eave - 3.15, eave, 0x7f4947)
  siding(side, eave - 3.15, eave, 0x7f4947)
  windowPane(left, 2.36, eave - 2.59, 3.21, 1.97, 3, 0.07)
  balcony(left, 3.57, eave - 2.78, trim, true)
  windowPane(right, 3.04, eave - 2.44, 1.7, 1.73, 1, 0.06)
  for (const x of [3.12, 7.87]) windowPane(w, x, eave - 5.11, 1.67, 1.28, 2, 0.07)
  for (const x of [0.97, 4.73, 7.44, 12.34, 17.86])
    windowPane(side, x, eave - 2.42, x === 0.97 ? 1.31 : 2.04, 1.5, 2, 0.056)
  windowPane(side, 1.18, eave - 5.11, 1.37, 1.28, 2, 0.056)
  for (const u of [2.6, 5.96, 8.84]) shrub(w, u, 0.79, 1.14)
}

function longPorch(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { eave, trim } = h, y = eave - 3.08, half = w.len / 2
  roomRoof(panel(w, 0, w.len, 1.05), parts, h, 'slope', id === wood ? 0x4b4b50 : 0x827b6d)
  if (!near) return
  w.ledge(trim, half, y - 0.06, w.len, 0.15, 1.05, 0.48)
  const rail = panel(w, 0.13, w.len - 0.13, 0.38)
  balcony(rail, rail.len, y, trim, id === shutters)
  for (const u of [0.15, half, w.len - 0.15]) w.ledge(trim, u, y + 1.52, 0.12, 3.08, 0.12, 0.91)
  for (const u of [half / 2, half * 1.5]) {
    windowPane(w, u, y + 0.13, id === wood ? 1.82 : 1.61, 2.1, 2, 0.077, trim)
    if (id === shutters) for (const s of [-1, 1]) {
      for (let i = 0; i < 14; i++) w.ledge(0x6891bd, u + s * 1.21, y + 0.31 + i * 0.14, 0.68, 0.136, 0.093, 0.061)
    }
  }
}

function upper(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  if (id === wood || id === shutters) return longPorch(w, h, id, parts, near)
  const { eave, peak: top, paint, roof, trim, garage } = h
  const y = eave - (id === tall ? 5.94 : 3.13)
  const solo = [blueSteps, tile, garden].includes(id)
  const west = h.project === 'left'
  const width = solo ? w.len - (id === garden ? 1.71 : 1.52) : w.len / 2
  const mid = solo ? garage : west ? width / 2 : w.len - width / 2
  const main = projection(w, parts, mid, width, y - 0.13, id === tall ? y + 2.92 : eave, paint)
  const minor = panel(w, west ? width : 0, west ? w.len : mid - width / 2, 0)
  const clay = [tile, lawton, peach, tan].includes(id)
  const cap = clay ? 0xa75a43 : [pink, lavender].includes(id) ? 0x785f57 : 0x504f50
  if (id === tall || id === garden) roomRoof(w, parts, h, 'flat')
  else {
    roomRoof(main, parts, h, roof, cap, top, 4.14)
    if (solo) roomRoof(w, parts, h, 'slope', cap, eave + 0.71)
    else roomRoof(minor, parts, h, roof === 'flat' ? 'flat' : [peak, red, tan, peach, green].includes(id) ?
      'slope' : 'hip', cap, roof === 'gable' ? Math.min(eave + 1.12, top - 0.1) : top - 0.09)
  }
  if (id === garden || id === tile) {
    block(w, parts, w.len - 0.59, 1, -1.39, 0.92, eave, top + 0.35, paint)
    if (id === garden) block(w, parts, 0.86, 1.66, -2.51, 0.86, y + 2.06, eave - 0.31, paint)
  }
  if (!near) return
  const x = width / 2, other = minor.len / 2
  const light = [red, brick, pink, lawton, peak, lavender, garden].includes(id) ? trim : ivory
  if (id === brown || id === green || id === tall) {
    siding(main, y - 0.09, y + 2.9, id === tall ? 0x979ea6 : 0x463932)
    siding(minor, y - 0.09, eave, id === tall ? 0x8e9399 : 0x483c34)
    if (id === tall) {
      siding(w, y + 2.92, eave - 0.11, 0x869197)
      windowPane(w, 1.71, y + 3.79, 1.24, 1.34, 1, 0.06)
      windowPane(w, 5.39, y + 3.66, 2.17, 1.49, 3, 0.06)
      main.ledge(0x766352, x, y + 2.91, width + 0.17, 0.14, 0.76, -0.29)
    }
  }
  const narrow = [tan, green, red, navy, gray].includes(id)
  const large = solo || [flat, brown, brick, peak, sky, cream, tall].includes(id)
  const wideMinor = [red, navy, pink, brick, brown, green, lavender, blush, gray].includes(id)
  windowPane(main, x, y + (large ? 0.28 : 0.52), narrow ? 1.38 : solo ? 3.09 : large ? 2.56 : 2.09,
    large ? 2.02 : 1.76, large ? 3 : 2, 0.068, light)
  if (!solo) windowPane(minor, other, y + (wideMinor ? 0.26 : 0.56), wideMinor ? 2.56 : 1.46,
    wideMinor ? 2.09 : 1.58, wideMinor ? 3 : 2, 0.063, light)
  if ([pink, red, peak, cream, lavender, sky].includes(id))
    for (let j = 0; j < 9; j++) for (const u of [0.14, width - 0.14])
      main.ledge(id === pink ? ivory : paint, u, y + 0.06 + j * 0.35, 0.29, 0.32, 0.095, 0.064)
  if (id === lawton || id === peach) main.ledge(light, x, y + 2.52, 2.75, 0.13, 0.82, 0.31)
  if (id === green) main.ledge(0xc7bda9, x, y + 0.42, 1.76, 0.14, 0.46, 0.23)
  if (id === sky) {
    main.ledge(trim, x, eave - 0.08, width, 0.08, 0.14, 0.081)
    for (let i = 0; i < 21; i++) {
      const u = (i + 0.5) * width / 21, arch = 0.47 * Math.sin(u / width * Math.PI) ** 4
      main.face('flat', paint, u - width / 42, eave - 0.02, width / 21, arch + 0.04, 0.072)
      main.ledge(trim, u, eave + arch + 0.05, width / 21, 0.09, 0.13, 0.116)
    }
  }
  if (id === brick) {
    for (const u of [h.door, garage]) {
      const span = u === garage ? h.span : h.width
      for (let i = 0; i < 18; i++)
        w.face('flat', 0x834036, u - span / 2 + i * span / 18, y - 0.64, span / 18 - 0.01, 0.67, 0.065)
    }
  }
  if (id === blueSteps) for (const u of [0.68, w.len - 0.68]) roundel(w, u, y - 0.98, 0.095, 4, 0.067)
  if (id === blueSteps || id === lawton || id === peach || id === lavender)
    railing(main, x, y + 0.17, 2.94, 0.44, id === peach ? ivory : iron)
  if (id === green || id === red || id === pink) balcony(minor, 2.91, y + 0.14, trim, false)
  if (id === flat) for (let i = 0; i < 4; i++) main.ledge(ivory, x, y + i * 0.18, width, 0.06, 0.091, 0.44)
  if (id === blueSteps || id === green || id === tan || id === red || id === navy)
    roundel(main, x, eave + (top - eave) * 0.34, 0.23, 12, 0.084)
  if (id === green || id === peach) for (const s of [-1, 1]) {
    const wall = id === green ? main : minor
    for (let j = 0; j < 13; j++) wall.ledge(trim, wall.len / 2 + s * 1.03, y + 0.54 + j * 0.13, 0.57, 0.119, 0.088, 0.083)
  }
  if (id === peak || id === cream)
    for (let j = 0; j < 5; j++) main.ledge(iron, x, eave + 0.32 + j * 0.115, 0.22, 0.046, 0.06, 0.06)
  if (id === garden) {
    main.ledge(0x663b28, x, y - 0.19, 3.64, 0.15, 0.93, 0.11)
    for (const s of [-1, 1]) w.ledge(0x67372b, garage + s * 1.55, y - 1.56, 0.15, 2.82, 0.17, 0.39)
  }
}

export function lawton42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const w = streetShell(b, lot, parts, h)
  if (id === moraga) moragaCorner(w, lot, h, parts, near)
  else {
    if (id === garden) gardenFence(w, parts, near)
    street(w, h, lot, near, access)
    upper(w, h, id, parts, near)
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
