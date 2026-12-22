import { pickets } from './escondido'
import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, railing, roundel, sash, shell, shrub, tileEdge, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { fanlights, pairDrive, pairedRooms, pairEntry, shutters, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'crest' | 'clay' | 'chalk' | 'cream' | 'gold' | 'butter' | 'fence' | 'green' | 'sand' | 'salmon'
    | 'ivory' | 'pine' | 'pearl' | 'olive' | 'sill' | 'mustard' | 'rail' | 'putty' | 'gray' | 'stone' | 'rose'
  flight?: { edge: number; floor: number }
}

const homes = new Map<string, Home>([
  ['0145572', { anchor: -9103.32, count: 4, edge: 0, style: 'crest', paint: 0xd7bca2, trim: 0xf3e8d5,
    eave: 22.97, peak: 24.39, roof: 'flat', outline: 'plain', garage: 2.33, span: 3.3, cut: 2.33, reach: 7.54,
    enamel: 0xcbbda0, door: 8.19, width: 1.77, recess: .57 }],
  ['0153419', { anchor: -9105.01, count: 4, edge: 0, style: 'clay', paint: 0xdacbbb, trim: 0xf1eade,
    eave: 22.61, peak: 24.21, roof: 'hip', outline: 'plain', garage: 5.37, span: 2.67, cut: 5.37, reach: 8.47,
    enamel: 0xd2bfaa, door: 1.76, width: 1.38, recess: .44 }],
  ['0119416', { anchor: -9109.07, count: 10, edge: 2, style: 'chalk', paint: 0xe3dccf, trim: 0xecead7,
    eave: 22.36, peak: 22.91, roof: 'flat', outline: 'plain', garage: 1.99, span: 2.59, cut: 1.99, reach: 10.55,
    enamel: 0xd5cdc0, door: 2.39, width: 1.38, flight: { edge: 0, floor: 19.59 } }],
  ['0152975', { anchor: -9117.84, count: 6, edge: 2, style: 'cream', paint: 0xe7ddca, trim: 0xf4f0db,
    eave: 22.25, peak: 22.72, roof: 'flat', outline: 'plain', garage: 1.93, span: 2.48, cut: 1.93, reach: 10.41,
    enamel: 0xddd8ce, door: 0.92, width: 1.38, flight: { edge: 4, floor: 19.49 } }],
  ['0044753', { anchor: -9110.37, count: 4, edge: 0, style: 'gold', paint: 0xddb46c, trim: 0x734236,
    eave: 22.39, peak: 22.63, roof: 'flat', outline: 'plain', garage: 4.64, span: 4.31, cut: 4.64, reach: 11.47,
    enamel: 0xd09d60, door: 1.06, width: 1.38, recess: .56 }],
  ['0038133', { anchor: -9131.46, count: 4, edge: 2, style: 'butter', paint: 0xe2c48e, trim: 0x754333,
    eave: 22.29, peak: 22.53, roof: 'flat', outline: 'plain', garage: 4.86, span: 4.41, cut: 4.86, reach: 11.62,
    enamel: 0xe9dab9, door: 1.1, width: 1.38, recess: .59 }],
  ['0105864', { anchor: -9111.24, count: 4, edge: 0, style: 'fence', paint: 0xe7dfd2, trim: 0x746957,
    eave: 21.87, peak: 22.74, roof: 'flat', outline: 'plain', garage: 1.82, span: 2.53, cut: 1.82, reach: 10.78,
    enamel: 0xe1dec7, door: 5.54, width: 1.38, recess: .19, project: 'right' }],
  ['0136275', { anchor: -9111.43, count: 10, edge: 0, style: 'green', paint: 0x789177, trim: 0x414442,
    eave: 21.6, peak: 22.97, roof: 'gable', outline: 'plain', garage: 5.21, span: 2.58, cut: 5.21, reach: 10.16,
    enamel: 0x91a081, door: 1.78, width: 1.38, recess: .79, project: 'left' }],
  ['0084211', { anchor: -9112.62, count: 12, edge: 0, style: 'sand', paint: 0xc1a282, trim: 0x573e38,
    eave: 21.54, peak: 22.78, roof: 'gable', outline: 'plain', garage: 5.58, span: 2.6, cut: 5.58, reach: 10.59,
    enamel: 0xcbb49a, door: 1.81, width: 1.38, recess: .81, project: 'left' }],
  ['0145807', { anchor: -9113.36, count: 4, edge: 0, style: 'salmon', paint: 0xe9d9b6, trim: 0xc89177,
    eave: 21.55, peak: 22.81, roof: 'gable', outline: 'plain', garage: 5.68, span: 2.62, cut: 5.68, reach: 10.55,
    enamel: 0xe8dfc1, door: 1.93, width: 1.38, recess: .88, project: 'left' }],
  ['0085711', { anchor: -9114.18, count: 4, edge: 0, style: 'ivory', paint: 0xe1d8ca, trim: 0x603a28,
    eave: 21.51, peak: 22.79, roof: 'hip', outline: 'plain', garage: 2.01, span: 2.62, cut: 2.01, reach: 10.57,
    enamel: 0xd9c7ac, door: 5.87, width: 1.38, recess: .73, project: 'right' }],
  ['0098922', { anchor: -9114.82, count: 4, edge: 0, style: 'pine', paint: 0x586754, trim: 0x373934,
    eave: 21.25, peak: 22.47, roof: 'hip', outline: 'plain', garage: 1.88, span: 2.69, cut: 1.88, reach: 10.42,
    enamel: 0xc4baa8, door: 5.78, width: 1.38, recess: .74, project: 'right' }],
  ['0095082', { anchor: -9115.67, count: 4, edge: 0, style: 'pearl', paint: 0xe6ddc3, trim: 0xf3ede0,
    eave: 21.11, peak: 22.45, roof: 'hip', outline: 'plain', garage: 1.92, span: 2.68, cut: 1.92, reach: 10.5,
    enamel: 0xd8d1ae, door: 5.64, width: 1.38, recess: .75, project: 'right' }],
  ['0098520', { anchor: -9131.29, count: 4, edge: 2, style: 'olive', paint: 0x9e9867, trim: 0xeae0cc,
    eave: 20.95, peak: 22.3, roof: 'hip', outline: 'plain', garage: 1.83, span: 2.61, cut: 1.83, reach: 10.39,
    enamel: 0xbeaf95, door: 5.58, width: 1.38, recess: .83, project: 'right' }],
  ['0099306', { anchor: -9117.55, count: 4, edge: 0, style: 'sill', paint: 0xd3b88f, trim: 0x453b39,
    eave: 20.8, peak: 21.31, roof: 'flat', outline: 'plain', garage: 1.93, span: 2.52, cut: 1.93, reach: 10.83,
    enamel: 0xccba9b, door: 5.7, width: 1.38, recess: .81, project: 'right' }],
  ['0089803', { anchor: -9132.92, count: 4, edge: 2, style: 'mustard', paint: 0xc8a564, trim: 0xeee9df,
    eave: 20.65, peak: 21.99, roof: 'hip', outline: 'plain', garage: 1.97, span: 2.63, cut: 1.97, reach: 10.57,
    enamel: 0xb79b71, door: 5.81, width: 1.38, recess: .88, project: 'right' }],
  ['0096795', { anchor: -9118.74, count: 4, edge: 0, style: 'rail', paint: 0x978477, trim: 0xf6f1ef,
    eave: 20.59, peak: 21.97, roof: 'hip', outline: 'plain', garage: 1.88, span: 2.67, cut: 1.88, reach: 10.43,
    enamel: 0xead8b8, door: 5.59, width: 1.38, recess: .85, project: 'right' }],
  ['0152624', { anchor: -9117.82, count: 6, edge: 0, style: 'putty', paint: 0xbcb2a1, trim: 0x625951,
    eave: 20.23, peak: 21.56, roof: 'gable', outline: 'plain', garage: 2.22, span: 2.56, cut: 2.22, reach: 8.69,
    enamel: 0xdbceb0, door: 0.94, width: 1.38, flight: { edge: 2, floor: 17.49 } }],
  ['0153812', { anchor: -9118.45, count: 6, edge: 0, style: 'gray', paint: 0x989589, trim: 0x524844,
    eave: 20.11, peak: 20.59, roof: 'flat', outline: 'plain', garage: 2.31, span: 2.57, cut: 2.31, reach: 8.52,
    enamel: 0xa19985, door: 0.94, width: 1.38, flight: { edge: 2, floor: 17.35 } }],
  ['0152597', { anchor: -9119.4, count: 6, edge: 0, style: 'stone', paint: 0xa99e89, trim: 0xeeeae0,
    eave: 19.97, peak: 21.29, roof: 'gable', outline: 'plain', garage: 2.13, span: 2.59, cut: 2.13, reach: 8.69,
    enamel: 0xc6b18f, door: 0.94, width: 1.38, flight: { edge: 2, floor: 17.22 } }],
  ['0154613', { anchor: -9129.51, count: 6, edge: 2, style: 'rose', paint: 0xd9ae9d, trim: 0x9e7864,
    eave: 19.86, peak: 20.36, roof: 'flat', outline: 'plain', garage: 2.48, span: 2.54, cut: 2.48, reach: 9.97,
    enamel: 0xcda18b, door: 1.35, width: 1.38, recess: .56 }],
])

const corner = '0026897'
export const taraval45WestSite = (id: string) => id === corner || homes.has(id)

function facade(b: Batch, lot: Building, i: number) {
  return new Wall(b, ...lot.p[i], ...lot.p[(i + 1) % lot.p.length])
}

// The residential floors span the gate and turn the corner onto Taraval.
// Leave the driveway clear under the overhang and wrap the end window.
function taraval(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const paint = 0xa4b5d8, frame = 0x343848, enamel = 0xf6f5ee
  const floor = 20.06, top = 26.39
  const w = streetShell(b, lot, parts, { edge: 1, paint, eave: floor, door: 8.85, width: 2.53, recess: 0.44 })
  const side = facade(b, lot, 2)
  shell(b, parts, lot.p, floor, top, paint)
  for (const x of [1.86, w.len - 1.86]) {
    block(w, parts, x, 3.72, 0.95, 1.02, floor, top, paint)
    if (near) for (const lift of [0.95, 3.98]) sash(w, x, floor + lift, 2.23, 1.62, 2, 0, frame, 0.95)
  }
  block(side, parts, 5.99, 9.38, 0.39, 0.49, floor, top, paint)
  if (!near) return
  w.ledge(paint, w.len / 2, top - 0.06, w.len + 0.23, 0.16, 1.41, 0.61)
  side.ledge(paint, side.len / 2, top - 0.06, side.len + 0.25, 0.16, 0.74, 0.29)
  for (const u of [5.36, 8.82, 12.26]) w.ledge(0x93a5c9, u, 23.28, 0.047, 5.71, 0.032, 0.034)
  w.ledge(0x93a5c9, 8.82, floor + 0.41, 6.94, 0.047, 0.032, 0.034)
  for (const lift of [0.95, 3.98]) {
    for (const x of [7.08, 10.59]) sash(w, x, floor + lift, 2.31, 1.62, 2, 0, frame)
    sash(side, 0.15, floor + lift, 1.72, 1.62, 2, 0, frame)
    sash(side, 4.21, floor + lift - 0.42, 1.43, 1.97, 2, 0, frame, 0.39)
    const y = floor + lift - 0.52
    side.ledge(frame, 4.42, y, 2.57, 0.096, 1.15, 0.94)
    railing(side, 4.42, y, 2.52, 1.47, frame)
    for (const x of [3.18, 5.66]) {
      b.rod(frame, side.pt(x, y + 0.82, 0.39), side.pt(x, y + 0.82, 1.47), 0.046)
      b.rod(frame, side.pt(x, y - 0.71, 0.39), side.pt(x, y, 1.47), 0.063)
    }
  }
  for (const x of [5.19, 5.72]) side.ledge(frame, x, 23.59, 0.046, 6.37, 0.06, 1.51)
  for (let j = 0; j < 20; j++) side.ledge(frame, 5.455, 20.56 + j * 0.32, 0.55, 0.032, 0.046, 1.51)
  sash(side, 5.11, 18.46, 1.44, 0.55, 1, 0, 0x8596b7)
  const at = panel(w, 0, w.len, -0.44)
  gate(at, 8.85, 2.53, frame, true)
  w.ledge(frame, 8.85, floor - 0.44, 2.67, 0.17, 0.053, 0.06)
  for (const x of [7.19, 10.5]) w.ledge(enamel, x, floor - 0.46, 0.15, 0.24, 0.16, 0.12)
  driveway(at, 8.85, 8.85, 7.18, 0xb9b4ae, 2.61)
  for (const u of [1.97, 5.05, 12.52, 15.86]) {
    const y = b.at(...point(w, u, 0))
    driveway(w, u, u, 6.74, 0xbcb7af, 2.99)
    w.ledge(enamel, u, y + 1.14, 2.78, 2.34, 0.091, 0.056)
    for (const dx of [-0.88, 0, 0.88]) for (let i = 0; i < 5; i++)
      w.face('flat', 0xb6c5d9, u + dx - 0.39, y + 0.094 + i * 0.444, 0.78, 0.335, 0.108)
  }
}

// The first pair share a stair court. At the Ulloa end the two flights
// are parallel with a full-width room between them.
function stairs(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  if (!h.flight) return
  const { edge, flight, paint, trim, door, eave, peak, style: s } = h
  const { floor } = flight
  const w = facade(b, lot, edge), f = facade(b, lot, flight.edge)
  const left = s === 'chalk', stone = s === 'stone', gray = s === 'gray'
  const depth = facade(b, lot, left ? 1 : edge + 1).len
  shell(b, parts, lot.p, lot.base - 1, eave, paint)
  roomRoof(w, parts, h, h.roof, stone ? 0x954e39 : 0x746451, peak, 3.97)
  block(f, parts, f.len / 2, f.len, 0, 0.38, eave, eave + 0.23, paint)
  if (s === 'cream' || left) {
    const end = left ? 0.56 : w.len - 0.56
    block(w, parts, end, 1.12, 0.065, 0.38, peak, peak + 0.19, paint)
  }
  avenueSteps(f, h, floor, 3.95, depth, near, access, left ? -1 : 1, stone ? 0x895847 : 0x9e644c)
  if (!near) return
  const x = w.len / 2, u = left ? 0.84 : f.len - 0.82
  f.ledge(paint, door, floor + 2.45, 1.69, 0.21, depth + 0.19, depth / 2)
  sash(f, u, floor + 0.81, stone ? 0.87 : gray ? 0.69 : 1.23, 1.54, gray || stone ? 1 : 2, 0, trim)
  const y = pairDrive(w, h, h.enamel, stone || gray ? 0 : 4)
  sash(w, x, floor + (gray ? 0.37 : 0.52), stone ? 2.59 : 2.31, gray ? 2.14 : 1.89, 3,
    stone ? 0.45 : 0, trim)
  if (gray) {
    railing(w, x, floor + 0.37, 2.45, 0.22, trim)
    shrub(w, 3.75, 1.78, 2.69)
    shrub(f, u, 2.61, 3.34)
    for (const face of [w, f]) face.ledge(0x8f735b, face.len / 2, eave + 0.14, face.len, 0.075, 0.11, 0.041)
  } else if (s === 'putty') {
    shutters(panel(f, u - 0.91, u + 0.91, 0), floor + 0.68, 1.12, ivory, true)
    w.ledge(trim, x, floor + 0.49, 2.49, 0.11, 0.21, 0.076)
    for (const v of [1.11, 2.4]) shrub(w, 4.14, v, 1.83)
  } else if (stone) {
    // Irregular courses around the two openings, with a tall glazed
    // insert and a low hatch replacing the usual sectional door.
    for (const face of [w, f]) for (let j = 0; j < 24; j++) {
      const lift = y + j * 0.227
      face.face('flat', 0x796e60, 0, lift, face.len, 0.015, 0.011)
      for (let k = 0.16 + (j * 0.39) % 0.73; k < face.len; k += 0.74)
        face.face('flat', 0x73685a, k, lift, 0.018, 0.23, 0.012)
    }
    w.ledge(trim, h.garage, y + 1.14, 2.62, 2.32, 0.05, 0.14)
    for (const dx of [-0.61, 0.61]) w.ledge(h.enamel, h.garage + dx, y + 1.1, 1.14, 2.09, 0.047, 0.178)
    sash(w, h.garage - 0.6, y + 1.51, 1.09, 0.41, 1, 0, trim, 0.2)
    sash(w, h.garage + 0.6, y + 0.27, 0.53, 0.39, 1, 0, trim, 0.2)
    for (const center of [0.41, w.len - 0.41]) roundel(w, center, y + 1.45, 0.23, 4, 0.087)
    shrub(w, w.len - 0.28, 0.56, 0.82)
  } else {
    const end = left ? 0.56 : w.len - 0.56
    for (const dx of [-0.38, 0.38]) shrub(w, end + dx, 3.28, 0.74)
    f.ledge(ivory, door, floor + 1.1, 1.04, 2.2, 0.11, 0.097)
    railing(f, door, floor, 1.14, 0.18, 0xb8aa83)
  }
}

function rose(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { eave, peak, paint, trim } = h
  const w = streetShell(b, lot, parts, h), f = facade(b, lot, 4), side = facade(b, lot, 1)
  const floor = eave - 2.91
  block(w, parts, h.door, 1.58, 0.04, 0.67, floor, eave, paint)
  block(w, parts, 0.88, 1.76, 0.04, 0.24, eave, peak, paint)
  block(f, parts, f.len / 2, f.len, 0.03, 0.28, eave, peak - 0.13, paint)
  const fence = panel(w, -3.59, -0.08, 5.35)
  const ground = b.at(...point(fence, 1.71, 0))
  const garden = panel(side, -0.01, side.len + 5.35, 3.59)
  block(garden, parts, garden.len / 2, garden.len, 0, 0.105, ground - 0.48, ground + 1.91, 0xbcb6ab)
  block(fence, parts, 1.74, 3.48, 0, 0.096, ground - 0.29, ground + 1.91, 0xbcb6ab)
  if (!near) return
  fence.ledge(trim, 1.74, ground + 2.05, 3.62, 0.13, 0.37, 0)
  pairEntry(w, h, 'bars')
  pairDrive(f, { ...h, reach: h.reach - 1.16 }, 0xb49781, 0)
  for (const face of [w, f]) face.ledge(trim, face.len / 2, floor, face.len, 0.21, 0.12, 0.051)
  for (const u of [side.len - 1.07, side.len - 5.38]) sash(side, u, floor + 0.62, 1.14, 1.62, 2)
  sash(f, h.garage, floor + 0.28, 1.98, 2.24, 2, 0.5, trim)
  sash(w, 1.92, floor + 0.59, 1.62, 1.72, 2, 0.51)
  roundel(f, 0.67, floor + 1.96, 0.29, 15, 0.093)
  const screen = panel(w, 0, 1.93, 0)
  balcony(screen, 1.92, floor + 0.67, trim, false)
  for (let j = 0; j < 12; j++) screen.ledge(0x865f43, 0.97, floor + 1.5 + j * 0.12, 1.92, 0.079, 0.09, 0.56)
  for (const x of [0.06, 0.97, 1.88]) screen.ledge(trim, x, floor + 1.75, 0.066, 2.15, 0.087, 0.61)
  for (let i = 0; i < 18; i++) fence.ledge(0x948f87, 0.08 + i * 0.193, ground + 0.95, 0.016, 1.91, 0.019, 0.009)
  for (const u of [0.35, 3.13]) for (const dy of [0.32, 1.66])
    fence.ledge(iron, u, ground + dy, 0.61, 0.067, 0.07, 0.044)
}

// Sloping tile strips over upper windows and above the garage.
function canopy(w: Wall, y: number, depth: number, rise: number, tile: number) {
  const a = w.pt(0, y, depth), c = w.pt(w.len, y, depth)
  w.b.quad('flat', tile, a, c, w.pt(w.len, y + rise, 0), w.pt(0, y + rise, 0))
  for (let u = 0.05; u < w.len; u += 0.17)
    w.b.rod(tile, w.pt(u, y, depth), w.pt(u, y + rise, 0), 0.077)
}

function pairs(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, paint, trim, eave, peak } = h
  const gold = s === 'gold' || s === 'butter', crest = s === 'crest'
  const tile = s === 'clay' || s === 'sand' ? 0x954b35 : s === 'green' ? 0x615e52
    : s === 'olive' || s === 'mustard' || s === 'pearl' ? 0x8e6749 : 0x584e4a
  const { w, l, r } = pairedRooms(b, lot, parts, crest ? { ...h, peak: eave + 0.31 } : h, tile, paint, 'hip')
  const mid = w.len / 2, floor = eave - 2.9
  if (crest) {
    for (let j = -5; j <= 5; j++)
      block(w, parts, mid + j * 0.282, 0.284, 0.061, 1.26, eave + 0.19,
        eave + 0.31 + (peak - eave - 0.31) * Math.sqrt(1 - (j / 5.5) ** 2), paint)
  }
  if (gold) for (const x of [0.26, w.len - 0.26])
    block(w, parts, x, 0.52, 0.12, 0.71, eave - 0.21, peak + 0.18, paint)
  if (s === 'fence') {
    block(l, parts, mid / 2, mid, 0.05, 0.21, peak - 0.27, peak, paint)
    block(r, parts, mid / 2, mid, 0.009, 0.29, peak - 0.31, peak, paint)
  }
  if (s === 'fence' || s === 'green') {
    const x = s === 'fence' ? 3.62 : 0.19
    const fence = new Wall(b, ...point(w, x, 0.31), ...point(w, x, h.reach - 3.14))
    pickets(fence, parts, near)
    if (near && s === 'fence') for (const u of [0, fence.len / 2, fence.len]) {
      const y = b.at(...point(fence, u, 0))
      fence.ledge(0x624338, u, y + 0.51, 0.15, 1.12, 0.16, 0.07)
    }
  }
  if (!near) return
  const y = pairDrive(w, h, h.enamel, s === 'green' || s === 'pearl' || s === 'rail' ? 4 : 0)
  pairEntry(w, h, crest || s === 'clay' ? 'round' : 'bars')
  if (crest) {
    sash(w, 2.29, floor + 0.31, 2.72, 2.35, 2, 1.78, trim)
    balcony(panel(w, 0.88, 3.7, 0), 2.81, floor + 0.33, trim, false)
    sash(w, mid, floor + 0.72, 1.29, 2.01, 2, 0, trim)
    for (const x of [7.21, 8.86]) {
      sash(w, x, floor + 1.37, 0.88, 1.31, 2, 0, trim)
      roundel(w, x, floor + 0.66, 0.12, 9, 0.08)
    }
    roundel(w, mid, eave + 0.62, 0.17, 13, 0.11)
    shrub(w, 5.73, 0.82, 1.43)
  } else if (gold) {
    const face = panel(w, 0.47, w.len - 0.47, 0)
    canopy(face, eave - 0.24, 0.72, 0.48, 0xb3773c)
    canopy(face, floor - 0.24, 0.77, 0.51, 0x72432a)
    for (const x of [mid - 1.91, mid, mid + 1.91]) sash(w, x, floor + 0.53, 1.09, 1.92, 2, 0, trim)
    sash(w, h.garage, y + 1.7, h.span - 0.21, 0.37, 7, 0, trim, 0.14)
    for (const x of [0.31, w.len - 0.31]) w.ledge(paint, x, floor, 0.52, 6.01, 0.22, 0.11)
  } else if (s === 'fence') {
    sash(l, l.len / 2, floor + 0.41, 1.39, 2.12, 2, 0, trim)
    sash(r, r.len / 2, floor + 0.91, 1.69, 1.63, 2, 0, trim)
    for (const dx of [-0.99, 0.99]) r.ledge(trim, r.len / 2 + dx, floor + 1.72, 0.19, 1.71, 0.062, 0.041)
    for (const dx of [-0.74, 0, 0.74]) roundel(l, l.len / 2 + dx, eave + 0.24, 0.091, 11, 0.083)
    for (const x of [0.29, 3.37, 4.44]) w.ledge(iron, x, y + 1.54, 0.099, 0.21, 0.13, 0.11)
    for (const d of [1.21, 3.22, 5.11, 6.68]) shrub(w, 3.59, d, d === 6.68 ? 1.09 : 0.52)
  } else {
    const gable = h.roof === 'gable', clay = s === 'clay', rail = s === 'rail'
    const tall = rail || s === 'salmon' || s === 'ivory'
    sash(l, l.len / 2, floor + (tall ? 0.27 : 0.54), clay ? 2.51 : 1.93, tall ? 2.16 : 1.97,
      clay || rail ? 3 : 2, clay ? 1.61 : 0, trim)
    sash(r, r.len / 2, floor + 0.59, gable ? 1.81 : 1.97, 1.88, 2, s === 'pearl' ? 1.44 : 0, trim)
    if (clay) tileEdge(w, eave)
    if (gable) {
      if (s !== 'salmon') roundel(l, l.len / 2, eave + 0.41, 0.19, 6, 0.086)
      if (s === 'salmon') fanlights(w, h, y, 4)
      else shutters(l, floor + 0.57, 1.93, trim, true)
    }
    if (rail || s === 'salmon') balcony(l, 2.71, floor + 0.29, trim, false)
    if (s === 'mustard' || s === 'sill') shutters(r, floor + 0.57, 1.97, trim, false)
    if (rail || s === 'ivory' || s === 'pine') {
      r.ledge(trim, r.len / 2, floor + 0.49, 2.32, 0.11, 0.41, 0.17)
      for (const dx of [-0.82, 0.82]) r.ledge(trim, r.len / 2 + dx, floor + 0.34, 0.14, 0.25, 0.28, 0.11)
    }
    if (s === 'green' || s === 'sand' || s === 'olive') shrub(w, mid, 3.18, s === 'green' ? 3.61 : 2.69)
  }
}

export function taraval45West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const parts: Part[] = []
  if (lot.id === corner) {
    if (lot.p.length !== 4 || lot.p[0][0] !== -9111.81) return
    taraval(b, lot, parts, near)
  } else {
    const h = homes.get(lot.id)
    if (!h || lot.p.length !== h.count || h.anchor !== lot.p[0][0]) return
    if (h.flight) stairs(b, lot, parts, h, near, access)
    else if (h.style === 'rose') rose(b, lot, parts, h, near)
    else pairs(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
