import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, slate, ivory, panel, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { approach } from './escondido'
import { avenueSteps, balcony, roomRoof } from './rowHouse'
import { pairDrive, pairedRooms, pairEntry, shutters, sideDoor, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'gallery' | 'pebble' | 'yellow' | 'chalk' | 'silver' | 'gray' | 'rose' | 'olive' | 'taupe' | 'balcony'
    | 'cinnamon' | 'clapboard' | 'sage' | 'green' | 'snow' | 'sienna' | 'pink' | 'sand' | 'brick' | 'wawona'
  flight?: { edge: number; floor: number }
}

const homes = new Map<string, Home>([
  ['0039950', { anchor: -9112.72, count: 12, edge: 10, style: 'gallery', paint: 0xb9ac99, trim: 0xf5efe4,
    eave: 19.56, peak: 20.19, roof: 'flat', outline: 'plain', garage: 5.48, span: 2.55, cut: 5.58, reach: 4.84,
    enamel: 0xbeb4a0, door: 1.49, width: 1.38, recess: .9 }],
  ['0081677', { anchor: -9125.54, count: 9, edge: 1, style: 'pebble', paint: 0xc3af9c, trim: 0x373535,
    eave: 19.61, peak: 20.16, roof: 'flat', outline: 'plain', garage: 5.62, span: 2.55, cut: 5.19, reach: 6.79,
    enamel: 0xd9d3c4, door: 1.66, width: 1.38, recess: .68 }],
  ['0145862', { anchor: -9123.3, count: 4, edge: 0, style: 'yellow', paint: 0xe8c873, trim: 0x9e4035,
    eave: 19.62, peak: 20.32, roof: 'slope', outline: 'plain', garage: 5.4, span: 2.55, cut: 5.11, reach: 7.82,
    enamel: 0xb8915e, door: 1.72, width: 1.38, recess: .75 }],
  ['0140155', { anchor: -9124.13, count: 4, edge: 0, style: 'chalk', paint: 0xe5ded6, trim: 0x52423c,
    eave: 19.65, peak: 21, roof: 'gable', outline: 'plain', garage: 5.77, span: 2.55, cut: 5.39, reach: 7.73,
    enamel: 0xd8cabc, door: 1.79, width: 1.38, recess: .81, project: 'left' }],
  ['0134606', { anchor: -9125.57, count: 6, edge: 0, style: 'silver', paint: 0xc5c3ba, trim: 0xe7ede9,
    eave: 19.36, peak: 20.18, roof: 'flat', outline: 'plain', garage: 5.53, span: 2.55, cut: 4.98, reach: 7.13,
    enamel: 0x989898, door: 1.91, width: 1.38, end: 3, recess: .93, project: 'left' }],
  ['0124584', { anchor: -9125.75, count: 8, edge: 0, style: 'gray', paint: 0x928973, trim: 0x5f4033,
    eave: 19.42, peak: 19.76, roof: 'flat', outline: 'plain', garage: 5.44, span: 2.55, cut: 5.44, reach: 7.72,
    enamel: 0xb4ae9a, door: 1.42, width: 1.38, recess: .66, project: 'right' }],
  ['0079800', { anchor: -9126.54, count: 8, edge: 0, style: 'rose', paint: 0xd2a287, trim: 0xa0504c,
    eave: 19.42, peak: 19.74, roof: 'flat', outline: 'plain', garage: 5.68, span: 2.55, cut: 5.25, reach: 7.47,
    enamel: 0xe5dbcb, door: 1.93, width: 1.38, recess: .81 }],
  ['0147813', { anchor: -9127.66, count: 4, edge: 0, style: 'olive', paint: 0xa69e76, trim: 0x454d43,
    eave: 19.36, peak: 20.41, roof: 'slope', outline: 'plain', garage: 1.82, span: 2.55, cut: .89, reach: 7.44,
    enamel: 0xb3b195, door: 5.71, width: 1.38, recess: .72 }],
  ['0101031', { anchor: -9128.42, count: 6, edge: 0, style: 'taupe', paint: 0xa99a89, trim: 0xf2f0e5,
    eave: 19.37, peak: 19.98, roof: 'flat', outline: 'plain', garage: 1.79, span: 2.55, cut: 1.59, reach: 7.41,
    enamel: 0xd8d3c3, door: 5.83, width: 1.38, recess: .91, project: 'right' }],
  ['0148709', { anchor: -9129.0, count: 4, edge: 0, style: 'balcony', paint: 0xe6dfd8, trim: 0x88634c,
    eave: 19.38, peak: 20.65, roof: 'gable', outline: 'plain', garage: 1.78, span: 2.55, cut: 1.94, reach: 7.59,
    enamel: 0xd4d0ca, door: 5.92, width: 1.38, recess: .88, project: 'right' }],
  ['0138901', { anchor: -9129.37, count: 4, edge: 0, style: 'cinnamon', paint: 0xc6864e, trim: 0x6b4534,
    eave: 19.11, peak: 19.58, roof: 'flat', outline: 'plain', garage: 1.84, span: 2.55, cut: 1.65, reach: 7.98,
    enamel: 0xad8a6b, door: 5.72, width: 1.38, recess: .7, project: 'right' }],
  ['0143461', { anchor: -9130.2, count: 4, edge: 0, style: 'clapboard', paint: 0xb4a892, trim: 0xf3f1ed,
    eave: 19.19, peak: 20.48, roof: 'gable', outline: 'plain', garage: 1.89, span: 2.55, cut: 1.77, reach: 7.95,
    enamel: 0xd2c6bc, door: 5.73, width: 1.38, recess: .8, project: 'right' }],
  ['0134023', { anchor: -9131.45, count: 4, edge: 0, style: 'sage', paint: 0xb3a87e, trim: 0x544d3c,
    eave: 19.64, peak: 21.09, roof: 'gable', outline: 'plain', garage: 5.91, span: 2.55, cut: 5.15, reach: 7.28,
    enamel: 0xd1c4a1, door: 2.06, width: 1.38, recess: .8, project: 'right' }],
  ['0111094', { anchor: -9132.31, count: 6, edge: 0, style: 'green', paint: 0xe3e0d8, trim: 0x39665b,
    eave: 19.66, peak: 21.23, roof: 'gable', outline: 'plain', garage: 5.69, span: 2.55, cut: 5.3, reach: 7.27,
    enamel: 0xebebe1, door: 1.86, width: 1.38, recess: .74, project: 'right' }],
  ['0154683', { anchor: -9134.15, count: 6, edge: 0, style: 'snow', paint: 0xe8e4da, trim: 0xb5b3ae,
    eave: 19.29, peak: 20.19, roof: 'flat', outline: 'plain', garage: 1.88, span: 2.38, cut: 1.29, reach: 6.46,
    enamel: 0xe2ddd2, door: 0.89, width: 1.38, flight: { edge: 2, floor: 16.24 } }],
  ['0154811', { anchor: -9126.13, count: 6, edge: 4, style: 'sienna', paint: 0xb18862, trim: 0x77473a,
    eave: 19.27, peak: 20.2, roof: 'flat', outline: 'plain', garage: 1.96, span: 2.38, cut: 1.12, reach: 5.7,
    enamel: 0xb89a73, door: 2.7, width: 1.38, flight: { edge: 2, floor: 16.23 } }],
  ['0134408', { anchor: -9124.84, count: 10, edge: 6, style: 'pink', paint: 0xd5a698, trim: 0xf9f2ed,
    eave: 19.22, peak: 19.77, roof: 'flat', outline: 'plain', garage: 2.17, span: 2.38, cut: 1.07, reach: 4.67,
    enamel: 0xe7d8c9, door: 0.89, width: 1.38, flight: { edge: 8, floor: 16.22 } }],
  ['0154900', { anchor: -9136.72, count: 6, edge: 2, style: 'sand', paint: 0xe0c69d, trim: 0x7e694d,
    eave: 19.28, peak: 19.77, roof: 'flat', outline: 'plain', garage: 1.92, span: 2.38, cut: .92, reach: 4.73,
    enamel: 0xcdb492, door: 2.74, width: 1.38, flight: { edge: 0, floor: 16.21 } }],
  ['0154297', { anchor: -9138.94, count: 6, edge: 0, style: 'brick', paint: 0xb6543b, trim: 0x592d2a,
    eave: 19.25, peak: 19.94, roof: 'flat', outline: 'plain', garage: 1.76, span: 2.38, cut: 1.55, reach: 4.76,
    enamel: 0x767666, door: 1.01, width: 1.38, flight: { edge: 2, floor: 16.21 } }],
  ['0150686', { anchor: -9138.29, count: 6, edge: 2, style: 'wawona', paint: 0xe6dfcd, trim: 0x645647,
    eave: 19.08, peak: 19.98, roof: 'hip', outline: 'plain', garage: 2.3, span: 2.38, cut: 1.87, reach: 4.52,
    enamel: 0xe5e3dc, door: 2.38, width: 1.38, flight: { edge: 0, floor: 16.18 } }],
])

const corner = '0014945'
export const vicente45EastSite = (id: string) => id === corner || homes.has(id)

function facade(b: Batch, lot: Building, e: number) {
  return new Wall(b, ...lot.p[e], ...lot.p[(e + 1) % lot.p.length])
}

// Several of the sliding windows have no upper transom. The horizontal
// rail on the remaining sashes is given as a distance above the sill.
function sash(w: Wall, u: number, y: number, width: number, height: number, panes: number,
  rail = 0, trim = ivory, out = 0) {
  const left = u - width / 2
  w.face('flat', trim, left, y, width, height, out + 0.025)
  w.face('flat', slate, left + 0.072, y + 0.07, width - 0.144, height - 0.14, out + 0.041)
  for (let i = 1; i < panes; i++) {
    const offset = panes === 3 ? (i === 1 ? 0.23 : 0.77) : i / panes
    w.face('flat', trim, left + width * offset - 0.027, y, 0.054, height, out + 0.057)
  }
  if (rail) w.ledge(trim, u, y + rail, width, 0.052, 0.052, out + 0.071)
  w.ledge(trim, u, y, width + 0.083, 0.071, 0.17, out + 0.069)
}

// A single survey outline includes both the apartment corner and the
// lower hipped annex facing 45th. The two bays on Vicente project over
// the garage and the corner window. Keep the entrance between them free.
function vicente(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const blue = 0x7596c4, upper = 0x91adce, cap = 0x56677c
  const side = facade(b, lot, 4), wing = facade(b, lot, 10)
  const front = facade(b, lot, 3), drive = facade(b, lot, 1)
  const floor = 17.48, top = 21.24
  shell(b, parts, p, lot.base - 1, floor, blue)
  shell(b, parts, [...p.slice(0, 11), point(wing, 1.54, 0), point(wing, 1.54, -9.02), ...p.slice(13)], floor, top, upper)
  roomRoof(panel(wing, 1.54, wing.len, 0), parts,
    { eave: floor, peak: 19.54, paint: blue }, 'hip', 0x616270, 19.54, 9.16)
  function bay(w: Wall, u: number, span: number, depth: number, panes: number) {
    block(w, parts, u, span, depth, depth + 0.08, floor, top + 0.21, upper)
    if (!near) return
    const face = panel(w, u - span / 2, u + span / 2, depth)
    sash(face, span / 2, 18.91, span - 0.65, 1.43, panes)
    face.ledge(upper, span / 2, top - 0.04, span + 0.08, 0.15, 0.21, 0.072)
    for (let i = 1; i < 17; i++)
      face.face('flat', 0x7795b7, 0, floor + i * 0.21, span, 0.019, 0.012)
  }
  bay(front, 0.28, 2.58, 1.01, 3)
  bay(front, front.len - 1.61, 3.22, 0.85, 2)
  bay(side, 1.79, 3.57, 0.66, 2)
  bay(side, 7.44, 3.19, 0.61, 3)
  bay(side, 12.48, 3.05, 0.55, 2)
  if (!near) return
  const last = facade(b, lot, 6)
  sash(last, last.len / 2, 18.91, 2.1, 1.43, 2)
  for (const f of [side, front, drive, last])
    f.ledge(cap, f.len / 2, floor, f.len, 0.19, 1.12, 0.51)
  sash(front, 4.24, 15.07, 2.08, 1.42, 2)
  approach(drive, 1.35, 1.35, 5.74, blue, 2.44)
  front.ledge(0x343c50, 1.17, 14.92, 1.08, 2.46, 0.09, 0.062)
  front.ledge(iron, 1.54, 14.93, 0.087, 0.19, 0.05, 0.123)
  for (const [x, width] of [[2.04, 2.36], [5.37, 1.53], [11.69, 1.85], [14.02, 1.57]])
    sash(side, x, 15.08, width, 1.35, 2)
  approach(side, 8.61, 8.61, 4.47, 0x819abc, 2.78)
  sash(last, 1.63, 15.14, 2.22, 1.29, 2)
  sideDoor(wing, 3.38, 1.15, iron, 3.85)
  sash(wing, 5.88, 15.11, 2.21, 1.31, 2)
}

function masonry(w: Wall, start: number, end: number, floor: number, height: number) {
  const n = Math.round(height / 0.243)
  w.face('flat', 0xb19c83, start, floor - 0.17, end - start, height + 0.17, 0.035)
  for (let j = 0; j < n; j++) {
    const y = floor + height * j / n
    w.face('flat', 0xdbcbb6, start, y, end - start, 0.022, 0.044)
    for (let x = start + (j % 2 ? 0.33 : 0.66); x < end; x += 0.66)
      w.face('flat', 0x94846d, x, y, 0.022, height / n, 0.046)
  }
  w.ledge(0x9f7961, (end + start) / 2, floor + height, end - start, 0.16, 0.13, 0.051)
}

function steps(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { flight, edge, eave, peak, paint, style: s, door, trim } = h
  if (!flight) return
  const w = facade(b, lot, edge), f = facade(b, lot, flight.edge)
  const right = flight.edge < edge, floor = flight.floor
  const depth = facade(b, lot, right ? edge - 1 : edge + 1).len
  shell(b, parts, lot.p, lot.base - 1, eave, paint)
  if (s === 'wawona') {
    const side = facade(b, lot, 3)
    roomRoof(side, parts, h, 'hip', 0x545c54, peak, 7.67)
    if (near) {
      for (const x of [1.02, side.len - 1.37]) windowPane(side, x, floor + 0.55, 1.51, 1.94, 2)
      masonry(side, 0, side.len, floor - 2.92, 1.97)
      masonry(w, 0, h.garage - h.span / 2, floor - 2.92, 2.57)
      masonry(w, h.garage + h.span / 2, w.len, floor - 2.92, 2.57)
      w.ledge(0x98765f, h.garage, floor - 0.43, h.span, 0.31, 0.15, 0.062)
      side.ledge(0xb79f82, 2.31, floor - 2.86, 4.58, 0.57, 0.16, 1.39)
      for (const x of [0.84, 2.07, 3.29]) shrub(side, x, 0.81, 0.88)
    }
  } else {
    block(w, parts, w.len / 2, w.len, 0, 0.36, eave, peak, paint)
    block(f, parts, f.len / 2, f.len, 0, 0.24, eave, eave + 0.19, paint)
    if (s === 'sienna' || s === 'pink') {
      const x = right ? 0.39 : w.len - 0.39
      block(w, parts, x, 0.76, 0.056, 0.42, peak, peak + 0.21, paint)
      w.ledge(paint, x, eave - 1.47, 0.58, 3.18, 0.12, 0.08)
    }
  }
  avenueSteps(f, h, floor, 3.95, depth, near, access, right ? -1 : 1, s === 'sand' ? 0x674c3d : s === 'snow' ? 0x9b7869 : 0x934035)
  if (!near) return
  const sienna = s === 'sienna', sand = s === 'sand'
  const outside = door + (right ? -1 : 1) * h.width / 2
  const end = b.at(...point(f, outside, 5.05))
  for (const dx of [-0.071, 0.071]) {
    const u = outside + dx
    b.quad('flat', paint, f.pt(u, end - 0.15, 1.1), f.pt(u, end - 0.15, 5.05),
      f.pt(u, end + 1.02, 5.05), f.pt(u, floor + 1.02, 1.1))
  }
  b.rod(paint, f.pt(outside, floor + 1, 1.1), f.pt(outside, end + 1, 5.05), 0.16, 'matte', 'box')
  const ground = pairDrive(w, h, sienna ? 0xf5eee4 : h.enamel, 0)
  if (sienna || s === 'wawona' || s === 'pink')
    sash(w, h.garage, ground + 1.78, h.span - 0.28, 0.41, s === 'wawona' ? 6 : 2, 0, h.enamel, 0.132)
  if (sand) for (const y of [1.69, 2.13])
    w.ledge(trim, h.garage, ground + y, h.span, 0.052, 0.055, 0.147)
  if (s === 'brick')
    w.ledge(0x357968, h.garage + h.span / 2, ground + 1.12, 0.093, 2.29, 0.058, 0.151)
  const x = right ? 0.85 : f.len - 0.85
  const frame = s === 'brick' ? 0x437164 : sand ? 0x674f40 : sienna ? 0xbb8653 : ivory
  sash(f, x, floor + 0.78, 1.15, 1.62, 2, 0, frame)
  sash(w, w.len / 2, floor + 0.61, s === 'wawona' ? 2.83 : 2.24, 1.84, s === 'wawona' ? 2 : 3,
    sienna ? 0.91 : s === 'snow' || s === 'pink' ? 0.43 : 0, frame)
  f.ledge(paint, door, floor + 2.52, 1.71, 0.19, 1.29, 0.58)
  f.ledge(paint, door, floor - 2.73, h.width - 0.03, 1.58, 1.07, 0.55)
  if (s !== 'wawona') w.ledge(paint, w.len / 2, peak - 0.05, w.len + 0.08, 0.12, 0.19, 0.062)
  if (sienna) {
    f.face('flat', 0x903d28, door - 0.49, floor, 0.98, 2.19, 0.08)
    for (const dx of [-0.22, 0.22]) for (const [y, height] of [[0.16, 0.74], [1.01, 0.75], [1.86, 0.22]]) {
      f.face('flat', ivory, door + dx - 0.18, floor + y, 0.36, height, 0.091)
      f.face('flat', 0x83392a, door + dx - 0.138, floor + y + 0.04, 0.276, height - 0.08, 0.107)
    }
    for (let j = 1; j <= 5; j++) f.ledge(ivory, x + 0.25, floor + 0.78 + j * 0.27, 0.51, 0.025, 0.041, 0.074)
    // Short return alongside the drive, leaving the foot of the steps clear.
    const fence = new Wall(b, ...point(w, 0.17, 3.4), ...point(w, 0.17, h.reach - 0.4))
    for (const y of [0.11, 0.54]) fence.ledge(ivory, fence.len / 2, ground + y, fence.len, 0.066, 0.069)
    for (let i = 0; i < 16; i++) fence.ledge(ivory, i * fence.len / 15, ground + 0.28, 0.076, 1.04, 0.053, 0.04)
    for (const x of [-0.51, -0.14]) shrub(w, x, 4.67, 0.46)
  } else if (sand) {
    f.face('flat', ivory, door - 0.438, floor, 0.876, 2.13, 0.083)
    arch(f, door, floor + 1.63, 0.34, 0.02, 0.318, 0.113, ivory, iron)
    for (const a of [0.78, 1.57, 2.36])
      b.rod(ivory, f.pt(door, floor + 1.65, 0.134), f.pt(door + Math.cos(a) * 0.33, floor + 1.65 + 0.31 * Math.sin(a), 0.134), 0.031)
    f.ledge(trim, door, floor + 2.86, 1.78, 0.43, 1.24, 0.58)
  } else windowPane(f, door, floor + 1.28, 0.75, 0.65, 2, 0.084, trim)
}

function pair(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, eave, paint, trim } = h
  const tile = s === 'yellow' || s === 'olive' || s === 'balcony' ? 0x876046 : 0x685e53
  const { w, l, r } = pairedRooms(b, lot, parts, h, tile)
  const y = eave - 2.92
  if (s === 'gallery') {
    block(w, parts, w.len / 2, w.len, 0.91, 0.94, eave - 0.09, eave + 0.11, paint)
    block(w, parts, w.len / 2, w.len, 0.87, 0.91, y - 0.19, y, paint)
  }
  if (!near) return
  const garage = pairDrive(w, h, h.enamel, s === 'pebble' || s === 'yellow' || s === 'taupe' ? 4 : 0)
  if (s === 'gray') {
    for (const dx of [-0.76, 0, 0.76])
      sash(w, h.garage + dx, garage + 1.73, 0.62, 0.43, 2, 0.21, ivory, 0.14)
    for (const u of [0.35, 2.57]) {
      w.ledge(0x835237, u, garage + 0.23, 0.48, 0.47, 0.48, 0.52)
      shrub(w, u, 0.52, 0.69)
    }
    for (const u of [3.11, 3.72, w.len - 0.42]) shrub(w, u, 1.97, 0.92)
  }
  if (s === 'clapboard') for (let j = 1; j <= 6; j++) {
    const width = r.len * (1 - j / 7)
    r.ledge(0x928578, r.len / 2, eave + j * (h.peak - eave) / 7, width, 0.04, 0.05, 0.027)
  }
  pairEntry(w, h, s === 'taupe' || s === 'balcony' || s === 'sage' || s === 'chalk' ? 'round' : 'bars')
  for (const f of [l, r]) {
    const small = f === l ? s === 'gray' || s === 'clapboard' : s === 'yellow' || s === 'silver'
    const span = small ? 1.69 : s === 'gallery' ? 3.21 : 2.34
    const sill = y + (small ? 0.8 : s === 'gallery' ? 0.34 : 0.6)
    const frame = s === 'chalk' || s === 'olive' || s === 'cinnamon' ? iron : s === 'green' ? trim : ivory
    const rail = s === 'gallery' || s === 'yellow' || (s === 'silver' && f === l) ? 0 : s === 'clapboard' ? 1.48 : 0.45
    sash(f, f.len / 2, sill, span, small ? 1.51 : 1.86, small || s === 'gray' || s === 'rose' ? 2 : 3, rail, frame, 0.022)
    if (s === 'silver') f.ledge(0x9caea1, f.len / 2, sill + (small ? 1.53 : 1.88), span + 0.12, 0.13, 0.39, 0.18)
    if (s === 'gray' || (s === 'green' && f === l))
      shutters(f, sill, span, trim, s !== 'green')
    if (s === 'yellow' || s === 'rose' || s === 'taupe')
      f.ledge(trim, f.len / 2, sill - 0.11, span + 0.28, 0.2, 0.26, 0.14)
    if (s === 'pebble') for (let j = 0; j < 19; j++) {
      const left = f.len / 2 - span / 2
      const py = y + j * 0.19
      const band = py > sill - 0.16 && py < sill + 1.86 ? left : f.len / 2
      for (const x of [0, f.len - band])
        f.face('flat', j % 3 ? 0x9c8672 : 0xd9c9af, x, py, band, 0.135, 0.027)
    }
  }
  if (s === 'gallery') {
    for (let i = 0; i < 8; i++) {
      const start = w.len * i / 8
      for (const dy of [0, 0.73]) w.ledge(ivory, start + 0.47, y + 0.08 + dy, 0.92, 0.067, 0.085, 0.85)
      w.ledge(ivory, start + 0.06, y + 0.45, 0.065, 0.79, 0.062, 0.85)
      w.ledge(ivory, start + 0.52, y + 0.31, 0.066, 0.46, 0.062, 0.85)
    }
    for (const x of [0.11, w.len / 2, w.len - 0.11]) w.ledge(trim, x, y + 1.43, 0.13, 2.86, 0.16, 0.82)
  }
  if (s === 'balcony') balcony(l, 3.11, y + 0.32, trim, true)
  if (s === 'balcony' || s === 'sage') roundel(r, r.len / 2, eave + 0.42, 0.21, 10, 0.095)
  if (s === 'green') r.ledge(trim, r.len / 2, eave + 0.51, 0.18, 0.87, 0.1, 0.067)
  if (s === 'cinnamon') for (const u of [0.22, w.len - 0.22]) w.ledge(paint, u, y + 1.37, 0.38, 3.91, 0.29, 0.11)
  if (s === 'pebble' || s === 'rose' || s === 'yellow' || s === 'taupe') shrub(w, w.len / 2, 1.38, s === 'pebble' ? 2.39 : 1.38)
}

export function vicente45East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const parts: Part[] = []
  if (lot.id === corner) {
    if (lot.p.length !== 15 || lot.p[0][0] !== -9111.79) return
    vicente(b, lot, parts, near)
  } else {
    const h = homes.get(lot.id)
    if (!h || h.count !== lot.p.length || h.anchor !== lot.p[0][0]) return
    if (h.flight) steps(b, lot, parts, h, near, access)
    else pair(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
