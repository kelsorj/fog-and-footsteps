import { type Batch, type Building, Wall } from './geometry'
import { arch, palm as fanPalm, iron, ivory, panel, paneled, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import { balcony, crossGate, garageArch, roomRoof, streetShell, type AvenueHouse } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { driveway } from './forestView'
import type { Access } from './portalSteps'

type House = AvenueHouse & { end?: number; trim: number; width: number; roof: 'gable' | 'flat' | 'hip' | 'slope' }

const homes = new Map<string, House>([
  ['0128185', { anchor: -8632.53, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xece5dc,
    paint: 0xc7b39b, roof: 'hip', eave: 32.65, peak: 34.11, door: 0.46, garage: 5.55, cut: 4.96, reach: 4.63,
    enamel: 0xb7a28f, span: 2.43, width: 1.56, recess: 0 }],
  ['0138329', { anchor: -8633.34, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xece9df,
    paint: 0xa0b3d0, roof: 'gable', eave: 32.53, peak: 33.88, door: 2.01, garage: 5.81, cut: 4.53, reach: 4.61,
    enamel: 0xd5dfec, span: 2.54, width: 1.48, recess: 0 }],
  ['0128572', { anchor: -8634.05, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe9e6dc,
    paint: 0x66534f, roof: 'hip', eave: 32.51, peak: 33.77, door: 2.03, garage: 5.58, cut: 5.04, reach: 4.67,
    enamel: 0x312526, span: 2.57, width: 1.51, recess: 0 }],
  ['0116897', { anchor: -8633.48, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe9e2d6,
    paint: 0xdbc7a4, roof: 'gable', eave: 32.49, peak: 33.92, door: 1.87, garage: 5.84, cut: 5.12, reach: 4.65,
    enamel: 0xcbbcaa, span: 2.45, width: 1.87, recess: 0 }],
  ['0116749', { anchor: -8634.24, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1f0e8,
    paint: 0x979a8d, roof: 'hip', eave: 32.32, peak: 34.09, door: 1.72, garage: 5.68, cut: 5.99, reach: 4.71,
    enamel: 0xe8e4d7, span: 2.52, width: 2.02, recess: 0 }],
  ['0064745', { anchor: -8634.94, count: 10, edge: 8, outline: 'plain', project: 'right', trim: 0xb68d53,
    paint: 0xd6bf87, roof: 'gable', eave: 32.26, peak: 34.13, door: 1.73, garage: 5.43, cut: 5.16, reach: 4.64,
    enamel: 0xb98a5d, span: 2.43, width: 1.45, recess: 0 }],
  ['0037163', { anchor: -8635.8, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xece9e3,
    paint: 0xa08b61, roof: 'hip', eave: 32.19, peak: 33.34, door: 1.68, garage: 5.37, cut: 5.55, reach: 4.66,
    enamel: 0x655043, span: 2.64, width: 1.71, recess: 0 }],
  ['0117280', { anchor: -8636.62, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe6e6dc,
    paint: 0x8b896c, roof: 'gable', eave: 32.12, peak: 33.47, door: 1.85, garage: 5.52, cut: 4.34, reach: 4.61,
    enamel: 0xb6aba0, span: 2.46, width: 1.32, recess: 0 }],
  ['0117346', { anchor: -8637.5, count: 8, edge: 6, outline: 'plain', trim: 0xeeece7,
    paint: 0x4c5570, roof: 'slope', eave: 32.03, peak: 33.22, door: 1.69, garage: 5.46, cut: 5.13, reach: 4.66,
    enamel: 0xe8e3d9, span: 2.49, width: 1.67, recess: 0 }],
  ['0123673', { anchor: -8636.92, count: 10, edge: 8, outline: 'plain', project: 'right', trim: 0x97b9d7,
    paint: 0xeeeddf, roof: 'flat', eave: 32.07, peak: 32.69, door: 1.52, garage: 5.55, cut: 5.89, reach: 4.78,
    enamel: 0xe4dfda, span: 2.62, width: 2.66, recess: 1.43 }],
  ['0119163', { anchor: -8639.08, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe8e3d9,
    paint: 0xda998c, roof: 'hip', eave: 31.93, peak: 33.34, door: 1.66, garage: 5.51, cut: 5.44, reach: 4.62,
    enamel: 0xe7e2d9, span: 2.43, width: 1.87, recess: 0 }],
  ['0127476', { anchor: -8639.79, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x552e24,
    paint: 0xbaa48b, roof: 'gable', eave: 31.92, peak: 33.45, door: 1.79, garage: 5.49, cut: 5.95, reach: 4.64,
    enamel: 0x652b25, span: 2.52, width: 1.91, recess: 0 }],
  ['0128911', { anchor: -8641.94, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x494344,
    paint: 0xd9cfc4, roof: 'hip', eave: 31.87, peak: 33.14, door: 1.97, garage: 5.72, cut: 4.71, reach: 4.73,
    enamel: 0xe3ded5, span: 2.51, width: 1.31, recess: 0 }],
  ['0133398', { anchor: -8642.71, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe9e6dc,
    paint: 0xb6b2ae, roof: 'hip', eave: 31.85, peak: 33.23, door: 1.92, garage: 5.57, cut: 4.61, reach: 4.67,
    enamel: 0x969091, span: 2.46, width: 1.97, recess: 0 }],
  ['0023213', { anchor: -8633.22, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x8f4a39,
    paint: 0xb7b094, roof: 'gable', eave: 31.73, peak: 33.07, door: 1.99, garage: 5.66, cut: 4.35, reach: 4.71,
    enamel: 0x963b2e, span: 2.51, width: 1.11, recess: 0 }],
  ['0134615', { anchor: -8644.25, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x9b8141,
    paint: 0xede9df, roof: 'hip', eave: 31.68, peak: 33.12, door: 1.92, garage: 5.56, cut: 5.2, reach: 4.63,
    enamel: 0xe9e6de, span: 2.55, width: 1.34, recess: 0 }],
  ['0134025', { anchor: -8645.04, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x85858b,
    paint: 0xbebec4, roof: 'gable', eave: 31.57, peak: 33.47, door: 1.96, garage: 5.76, cut: 5.29, reach: 4.72,
    enamel: 0xe0dfe0, span: 2.58, width: 1.67, recess: 0 }],
  ['0123567', { anchor: -8645.8, count: 12, edge: 10, outline: 'plain', project: 'left', trim: 0x4a6b7c,
    paint: 0x958773, roof: 'hip', eave: 31.53, peak: 32.67, door: 1.72, garage: 5.56, cut: 5.41, reach: 4.54,
    enamel: 0xcdc2ac, span: 2.42, width: 1.74, recess: 0 }],
  ['0126988', { anchor: -8646.55, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x28292c,
    paint: 0xefede7, roof: 'flat', eave: 31.48, peak: 32.23, door: 1.76, garage: 5.78, cut: 5.37, reach: 4.77,
    enamel: 0xe4e1df, span: 2.69, width: 1.86, recess: 0 }],
  ['0114210', { anchor: -8659.49, count: 16, edge: 0, outline: 'plain', project: 'right', trim: 0xefece9,
    paint: 0xd9dadd, roof: 'hip', eave: 31.46, peak: 32.89, door: 1.99, garage: 5.55, cut: 5.16, reach: 4.73,
    enamel: 0xe0dddb, span: 2.54, width: 1.62, recess: 0 }],
  ['0129851', { anchor: -8647.27, count: 4, edge: 1, outline: 'plain', trim: 0x53443c,
    paint: 0xd1baa0, roof: 'gable', eave: 30.42, peak: 32.44, door: 3.36, garage: 6.13, cut: 5.69, reach: 4.9,
    enamel: 0xd3bfaa, span: 2.5, width: 1.41, recess: 1.6 }],
  ['0120010', { anchor: -8648.22, count: 6, edge: 1, end: 4, outline: 'plain', trim: 0xeae6df,
    paint: 0xcba999, roof: 'hip', eave: 30.57, peak: 32.19, door: 3.54, garage: 6.15, cut: 6.67, reach: 4.88,
    enamel: 0xe1d7cf, span: 2.56, width: 1.46, recess: 1.38 }],
  ['0118573', { anchor: -8648.79, count: 8, edge: 1, outline: 'plain', trim: 0xebe9e0,
    paint: 0x7387a9, roof: 'hip', eave: 30.25, peak: 31.68, door: 0.69, garage: 2.15, cut: 2.42, reach: 4.76,
    enamel: 0xe2e4e1, span: 2.43, width: 1.36, recess: 0 }],
])

export const moraga42EastSite = (id: string) => homes.has(id)

const moraga = '0128185', sky = '0138329', brown = '0128572', buff = '0116897'
const sage = '0116749', tall = '0064745', brass = '0037163', olive = '0117280'
const navy = '0117346', ice = '0123673', pink = '0119163', tan = '0127476'
const stone = '0128911', ash = '0133398', green = '0023213', gold = '0134615'
const gray = '0134025', blue = '0123567', modern = '0126988', pearl = '0114210'
const steps = '0129851', palm = '0120010', noriega = '0118573'

// Both corner houses have a narrow notch for the side entrance.
// Keep the grade change along the return independent of the drive.
function corner(w: Wall, h: House, lot: Building, parts: Part[], near: boolean) {
  const { id, p } = lot, { eave, paint } = h
  const north = id === moraga
  const side = (i: number) => new Wall(w.b, ...p[i], ...p[i + 1])
  const front = side(north ? 5 : 2), back = side(north ? 1 : 6)
  const at = side(north ? 3 : 4)
  if (!north) {
    block(front, parts, 4.56, 1.05, 0.34, 0.68, 25.28, h.peak + 0.32, paint)
    // This gate connects the two private side walls across the gap,
    // leaving the pedestrian entrance in the notch on Noriega.
    const y = w.b.at(...point(w, -0.66, 0))
    block(w, parts, -0.66, 1.36, 0.04, 0.14, y - 0.34, y + 2.19, 0x754438)
    if (near) for (let i = 0; i < 10; i++)
      w.ledge(0x54362f, -0.07 - i * 0.13, y + 1.01, 0.015, 2.23, 0.028, 0.051)
  }
  if (!near) return
  const depth = north ? 8.27 : 6.59
  driveway(at, h.door, h.door, depth, 0xbdb1a0, at.len)
  gate(at, h.door, at.len - 0.08, iron, true)
  if (north) {
    windowPane(w, 1.99, eave - 2.28, 2.21, 1.85, 2, 0.08)
    windowPane(w, 2.33, eave - 4.84, 1.34, 1.16, 2, 0.08)
    for (const x of [0.74, 3.89]) shrub(w, x, 0.79, 1.36)
    windowPane(front, 5.13, eave - 2.28, 1.76, 1.85, 2, 0.05)
    windowPane(front, 2.15, eave - 2.22, 1.18, 1.77, 1, 0.05)
    windowPane(back, 3.57, eave - 2.26, 1.54, 1.85, 2, 0.05)
    for (const a of [front, w]) for (let j = 0; j < 3; j++)
      a.ledge(0xab9580, a.len / 2, eave - 3.04 - j * 0.71, a.len, 0.025, 0.05, 0.018)
  } else {
    for (const x of [1.21, 3.14]) windowPane(front, x, eave - 3.2, 1.58, 2.36, 2, 0.048)
    windowPane(back, 3.12, eave - 3.24, 2.42, 2.31, 3, 0.071)
    for (const wall of [w, front, back]) wall.ledge(ivory, wall.len / 2, eave - 3.49, wall.len, 0.12, 0.13, 0.06)
    for (const x of [4.1, 5.33, 6.54, 7.61]) shrub(w, x, 1.13, x > 6 ? 2.68 : 0.92)
  }
}

function drive(w: Wall, h: House, id: string) {
  const { garage: x, span, enamel, paint } = h
  const y = w.b.at(...point(w, x, 0))
  const red = [tall, olive, tan, stone, palm].includes(id)
  driveway(w, x, h.cut, h.reach, red ? 0xba7566 : 0xb8b0a1, span + 0.27)
  const fill = id === navy ? 0x464f64 : id === brown ? 0x655650 :
    [moraga, ash, tall, tan, blue].includes(id) ? 0xe3d9cd : enamel
  paneled(w, x, span, y, enamel, fill)
  if ([sage, tall, ice, pink, stone, gray, palm].includes(id))
    windowPane(w, x, y + 1.42, span - 0.12, 0.48, 3, 0.131, enamel)
  if ([moraga, sky, tall, pink, ash, gold, pearl].includes(id)) garageArch(w, x, span, y, paint)
  if (id === steps) for (const s of [-1, 1]) {
    roundel(w, x + s * 1.51, y + 1.4, 0.12, 4, 0.14)
    for (const k of [0.36, 0.99]) w.ledge(0xe7d7be, x + s * k, y + 1.1, 0.064, 2.22, 0.05, 0.133)
  }
}

function entry(w: Wall, lot: Building, h: House, parts: Part[], near: boolean) {
  const { id } = lot, { door: x, width, paint, eave, recess = 0 } = h
  const at = panel(w, 0, w.len, -recess), y = at.b.at(...point(at, x, 0))
  if (recess) block(w, parts, x, width + 0.18, 0.03, recess + 0.08, eave - 3.07, eave, paint)
  if (id === green) block(w, parts, 3.55, 1.63, 1.77, 0.16, y - 0.36, y + 1.17, 0xa59f92)
  if (id === brown || id === green) {
    const depth = id === brown ? 3.32 : 1.71
    block(w, parts, x + width / 2 + 0.43, 0.17, depth, depth, y - 0.43, y + (id === brown ? 0.44 : 1.17),
      id === brown ? 0x92352c : 0xb1a99d)
  }
  if (!near) return
  driveway(at, x, x, h.reach + recess, [tall, tan, stone].includes(id) ? 0xb16451 : 0xbdb4a4, width + 0.08)
  if ([navy, gold, green].includes(id)) {
    const color = id === gold ? ivory : id === navy ? 0x9c8268 : 0x6d4031
    at.face('flat', color, x - width / 2, y, width, 2.36, 0.053)
    if (id === gold) {
      const rim = (a: number) => at.pt(x + 0.25 * Math.cos(a), y + 1.3 + 0.52 * Math.sin(a), 0.082)
      for (let i = 0; i < 20; i++) {
        const a = rim(i * Math.PI / 10), b = rim((i + 1) * Math.PI / 10)
        w.b.triangle('flat', 0x455761, at.pt(x, y + 1.3, 0.082), a, b)
        w.b.rod(0xb9b4a5, a, b, 0.055)
      }
      for (const s of [-1, 1]) at.ledge(0xd6cfbc, x + s * 0.62, y + 1.18, 0.07, 2.35, 0.069, 0.09)
      at.ledge(0xd6cfbc, x, y + 2.38, 1.33, 0.11, 0.066, 0.09)
    } else if (id === navy) {
      at.ledge(iron, x, y + 1.11, 0.028, 2.25, 0.051, 0.08)
      for (const s of [-1, 1]) windowPane(at, x + s * 1.12, y, 0.52, 2.43, 1, 0.06)
    } else gate(at, x, width - 0.22, 0x53443a, true)
  } else if ([buff, tall, olive, pink, stone, gray].includes(id)) crossGate(at, h, [buff, tall, pink].includes(id))
  else {
    if (![sky, brown, ice, modern].includes(id)) arch(at, x, y, width / 2, 2.14, 0.36, 0.035, id === brass ? ivory : paint, iron)
    gate(at, x, width, iron, true)
  }
  if (id === tall) for (const u of [0.38, 3.22, 7.13]) {
    for (let j = 0; j < 6; j++) w.ledge(j % 2 ? 0x857468 : 0x968579, u, y + j * 0.115, 0.72, 0.11, 0.71, 0.51)
    w.b.post(0x523e32, ...w.pt(u, y + 0.54, 0.51), 0.61, 0.069)
    w.ledge(0x415038, u, y + 1.17, 0.96, 0.32, 0.69, 0.51)
  }
  if (id === brown) {
    for (const u of [0.53, w.len - 0.33]) {
      w.ledge(0x994c3a, u, y + 0.17, 0.58, 0.44, 3.29, 1.66)
      for (let j = 0; j < 6; j++) w.b.solid('crown', 0x485135, ...w.pt(u, y + 0.45, 0.31 + j * 0.53), 0.51, 0.51, 0.6)
    }
  }
  if (id === modern) at.face('flat', iron, x + 0.83, y + 1.13, 0.91, 1.18, 0.083)
  if ([buff, ice, brass, ash, stone, brown, pearl, tan].includes(id)) {
    for (const s of [-1, 1]) {
      const u = x + s * (0.62 + width / 2)
      if (id === brown && s === 1) continue
      shrub(w, u, id === pearl ? 3.17 : 0.93, id === pearl ? 0.68 : id === buff ? 1.53 : 1.16)
      if (id === ice || id === tan) for (let k = 0; k < 5; k++)
        w.b.solid('crown', k % 2 ? 0xb5797b : ivory, ...w.pt(u + (k - 2) * 0.18, y + 0.78 + 0.18 * Math.cos(k), 1.32), 0.21, 0.18, 0.22)
    }
  }
}

// At the south end the living room is half a floor below the bedroom
// over the garage. Retain the low eave over the main footprint.
function splitLevel(w: Wall, h: House, id: string, parts: Part[], near: boolean, access?: Access) {
  const { paint, door, eave, width, recess = 0 } = h
  const cornerLot = id === noriega
  const high = cornerLot ? panel(w, 0, 3.76, 0) : panel(w, 4.25, w.len, 0)
  const low = cornerLot ? panel(w, 3.76, w.len, 0) : panel(w, 0, door - 0.58, 0)
  block(high, parts, high.len / 2, high.len, 0.06, 7.19, eave - 0.98, eave + 0.42, paint)
  roomRoof(high, parts, { ...h, eave: eave + 0.42 }, h.roof, id === palm ? 0x403e3f : 0x534841, h.peak, 3.67)
  roomRoof(low, parts, { ...h, eave: eave - 0.96 }, cornerLot ? 'gable' : 'slope',
    id === palm ? 0x534f49 : id === steps ? 0x995945 : 0x535666, eave + 0.32, 3.33)
  if (cornerLot) {
    if (!near) return
    windowPane(high, 1.79, eave - 2.41, 2.38, 1.91, 3, 0.106)
    windowPane(low, low.len / 2, eave - 3.13, 1.95, 2.17, 2, 0.08)
    roundel(low, low.len / 2, eave - 0.44, 0.39, 18, 0.12)
    low.ledge(ivory, low.len / 2, eave - 0.49, 1.04, 0.13, 0.1, 0.17)
    balcony(high, 3.58, eave - 2.27, ivory, true)
    return
  }
  const stair = panel(w, 0, w.len, -recess), floor = id === steps ? 26.28 : 26.47
  stoop(stair, door, width, floor, id === steps ? 1.73 : 1.95, near, access, 0x9a574c)
  block(w, parts, door, width + 0.23, 0.08, recess + 0.16, floor + 2.54, eave + 0.04, paint)
  if (!near) return
  stair.face('flat', id === palm ? 0x4e2e22 : 0x825c46, door - 0.53, floor, 1.06, 2.31, 0.07)
  windowPane(stair, door, floor + 0.83, 0.84, 1.26, 2, 0.09, h.trim)
  driveway(w, door, door, h.reach, id === steps ? 0xb6a38a : 0xb57c64, width)
  for (const s of [-1, 1]) {
    const u = door + s * (width / 2 + 0.13)
    w.ledge(paint, u, floor - 0.14, 0.19, 1.99, 1.63, 0.47)
    if (id === steps) w.ledge(paint, u, eave - 0.19, 0.44, 0.85, 0.74, -0.19)
    for (let j = 0; j < 8; j++) {
      const distance = 0.54 + j * 0.18
      w.ledge(paint, u, floor - 0.49 - 0.063 * j, 0.18, 1.43, 0.22, distance)
    }
  }
  if (id === palm) {
    for (const side of [-1, 1]) for (let j = 0; j < 9; j++)
      w.ledge(paint, door + side * 0.88, floor - 0.54 + j * 0.44, 0.27, 0.43, 0.29, 0.087)
    garageArch(w, door, width, floor + 0.21, paint)
    fanPalm(w, 2.14, 2.86, 2.84, 0.66)
  } else for (let j = 0; j < 6; j++) high.ledge(h.trim, high.len / 2, eave + 0.83 + j * 0.11, 0.31, 0.063, 0.071, 0.15)
  windowPane(high, high.len / 2, eave - 1.96, 2.14, 1.89, 2, 0.09, h.trim)
  windowPane(low, low.len / 2, eave - 3.8, 2.18, 2.29, 2, 0.059, h.trim)
  for (const u of [0.52, 1.15, 1.74]) shrub(w, u, 0.63, 0.91)
}

function rooms(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { eave, peak, paint, trim, roof } = h
  const half = w.len / 2
  function bay(left: boolean) {
    const start = left ? 0 : half, end = start + half
    const color = id === blue && left ? trim : paint
    return h.project === (left ? 'left' : 'right')
      ? projection(w, parts, start + half / 2, half, eave - 3.02, eave, color)
      : panel(w, start, end, 0)
  }
  const l = bay(true), r = bay(false)
  const red = [navy, tall, gray, sky, pink].includes(id)
  const tile = red ? 0x965c49 : id === gold ? 0x82674f : 0x545452
  if (roof === 'gable') {
    const gable = h.project === 'left' ? l : r
    roomRoof(gable, parts, { ...h, paint: id === olive ? ivory : paint }, 'gable', tile)
    roomRoof(gable === l ? r : l, parts, h, 'slope', tile, peak - 0.31, 3.62)
    if (near) {
      if (id === buff) roundel(gable, gable.len / 2, eave + 0.61, 0.24, 16, 0.13)
      if ([tall, gray, tan].includes(id)) for (let j = 0; j < 7; j++)
        gable.ledge(iron, gable.len / 2, eave + 0.42 + j * 0.09, 0.29, 0.059, 0.063, 0.14)
      if ([sky, olive, tan].includes(id)) for (let j = 1; j < 8; j++)
        gable.ledge(id === tan ? 0x8d7a61 : ivory, gable.len / 2, eave + j * (peak - eave) / 8,
          half * (1 - j / 8), 0.035, 0.054, 0.128)
    }
  } else if (roof === 'flat') {
    roomRoof(l, parts, h, roof, tile, peak - 0.31)
    roomRoof(r, parts, h, roof, tile)
  } else if ([sage, brass, pink, ash, gold].includes(id)) {
    roomRoof(l, parts, h, 'hip', tile, peak - 0.55, 3.61)
    roomRoof(r, parts, h, 'hip', tile, peak, 3.63)
  } else roomRoof(w, parts, h, roof, tile, peak, 4.27)
  if (!near) return
  const frame = [tan, stone, modern].includes(id) ? trim : id === ice ? 0x38465b : ivory
  if (id !== moraga) {
    const wide = [navy, ash, modern, gold].includes(id)
    windowPane(l, half / 2, eave - 2.45, wide ? 2.56 : 1.57, wide ? 1.98 : 1.71, wide ? 3 : 2, 0.054, frame)
    if (id === brown || id === sky) for (const s of [-1, 1]) for (let i = 0; i < 11; i++)
      l.ledge(trim, half / 2 + s * 1.04, eave - 0.8 - 0.16 * i, 0.48, 0.14, 0.093, 0.06)
  }
  windowPane(r, half / 2, eave - 2.49, id === navy || id === sky ? 1.74 : 2.56, 2.09,
    id === ice ? 5 : [navy, sky, tall, pink].includes(id) ? 2 : 3, 0.058, frame)
  if (id === buff || id === sage || id === ash) {
    for (const x of [0.45, half - 0.46]) l.ledge(ivory, x, eave - 2.93, 0.14, 0.56, 0.22, 0.08)
    if (id === sage) r.ledge(ivory, half / 2, eave - 0.28, 2.72, 0.12, 0.27, 0.13)
  }
  if (id === gold) {
    l.ledge(trim, half / 2, eave - 2.31, 2.52, 0.29, 0.11, 0.087)
    for (let i = -2; i <= 2; i++) for (const s of [-1, 1])
      w.b.rod(ivory, r.pt(half / 2 + 0.51 * i + s * 0.23, eave - 2.43, 0.59),
        r.pt(half / 2 + 0.51 * i - s * 0.23, eave - 1.86, 0.59), 0.032)
  }
  if (id === gray || id === blue || id === brass) {
    r.ledge(trim, half / 2, eave - 0.28, 2.97, 0.14, 0.27, 0.12)
    for (const s of [-1, 1]) r.ledge(trim, half / 2 + s * 1.4, eave - 0.46, 0.12, 0.36, 0.18, 0.07)
  }
  if (id === navy) {
    balcony(w, w.len, eave - 2.55, ivory, true)
    for (const u of [0.16, half, w.len - 0.16]) w.ledge(ivory, u, eave - 1.31, 0.12, 2.61, 0.12, 0.57)
    w.ledge(ivory, half, eave - 0.03, w.len, 0.17, 0.96, 0.39)
  }
  if (id === ice || id === olive || id === tall) balcony(l, 1.83, eave - 2.51, id === ice ? trim : ivory, false)
  if ([moraga, sky, brown, brass, olive, ice, tan, stone, green, gold, gray, blue, pearl].includes(id))
    balcony(r, 2.77, eave - 2.57, [moraga, tan, brown, brass, stone].includes(id) ? iron :
      id === ice || id === gold ? trim : ivory, id === sky || id === pearl)
  if ([moraga, buff, tall, brass, ash, pink, gold, gray, modern].includes(id)) {
    const at = h.project === 'left' ? l : r
    for (const x of [0.18, at.len - 0.18]) for (let j = 0; j < 8; j++)
      at.ledge([tall, gray].includes(id) ? trim : paint, x, eave - 0.21 - j * 0.366, 0.39, 0.33, 0.14, 0.06)
  }
  if (id === green) {
    l.ledge(h.trim, half / 2, eave - 0.07, half, 0.12, 0.17, 0.069)
  }
  if (id === blue) {
    w.face('flat', trim, half, eave - 6.11, half, 3.11, 0.018)
    r.ledge(trim, half / 2, eave - 0.047, half, 0.17, 0.28, 0.089)
  }
  if (id === brown || id === brass) for (const u of [h.garage, h.door])
    w.ledge(ivory, u, eave - 3.45, u === h.garage ? 2.85 : 1.77, 0.12, 0.12, 0.064)
}

export function moraga42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const split = id === steps || id === palm || id === noriega
  const w = streetShell(b, lot, parts, split ? { ...h, eave: h.eave - 0.96 } : h)
  if (near) drive(w, h, id)
  if (id === moraga || id === noriega) corner(w, h, lot, parts, near)
  else if (!split) entry(w, lot, h, parts, near)
  if (split) splitLevel(w, h, id, parts, near, access)
  else rooms(w, h, id, parts, near)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
