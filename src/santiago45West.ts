import { type Batch, type Building, Wall } from './geometry'
import { archedLight, iron, ivory, panel, point, roundel, sash, shell, shrub, tileEdge, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { avenueSteps, balcony, roomRoof } from './rowHouse'
import { pairDrive, pairedRooms, pairEntry, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'sage' | 'stone' | 'flowers' | 'crest' | 'gallery' | 'cream' | 'arch' | 'ivory'
    | 'yellow' | 'porthole' | 'brick' | 'white' | 'gold' | 'olive' | 'moss' | 'rose'
    | 'crown' | 'veranda' | 'blue' | 'butter' | 'snow' | 'azure' | 'corner' | 'sand'
  flight?: { edge: number; floor: number }
}

const homes = new Map<string, Home>([
  ['0152380', { anchor: -9084.05, count: 9, edge: 2, style: 'sage', paint: 0x9db39d, trim: 0xf3f0e5,
    eave: 23.44, peak: 24.85, roof: 'hip', outline: 'plain', garage: 4.37, span: 2.56, cut: 4.34, reach: 8.72,
    enamel: 0xeae8dd, door: 0.63, width: 1.12, recess: 0, end: 4, flight: { edge: 0, floor: 20.53 } }],
  ['0153568', { anchor: -9084.94, count: 8, edge: 2, style: 'stone', paint: 0xe6dfca, trim: 0xf2efe6,
    eave: 23.57, peak: 25.07, roof: 'gable', outline: 'plain', garage: 4.62, span: 2.56, cut: 4.87, reach: 8.67,
    enamel: 0xe8e0d1, door: 0.62, width: 1.12, recess: 0, flight: { edge: 0, floor: 20.66 } }],
  ['0151183', { anchor: -9084.73, count: 7, edge: 2, style: 'flowers', paint: 0xe6cdac, trim: 0xf5efe5,
    eave: 23.58, peak: 24.94, roof: 'gable', outline: 'plain', garage: 1.68, span: 2.56, cut: 3.9, reach: 8.53,
    enamel: 0xf0eee7, door: 4.77, width: 1.34, recess: .37, end: 4, project: 'right' }],
  ['0035248', { anchor: -9083.58, count: 8, edge: 0, style: 'crest', paint: 0x966f49, trim: 0xf6f1df,
    eave: 23.42, peak: 24.15, roof: 'slope', outline: 'plain', garage: 2.41, span: 2.56, cut: 3.11, reach: 8.36,
    enamel: 0xeee8df, door: 5.7, width: 1.34, recess: .48, project: 'right' }],
  ['0117183', { anchor: -9085.3, count: 8, edge: 0, style: 'gallery', paint: 0xe4d9bb, trim: 0x918f89,
    eave: 23.33, peak: 24.61, roof: 'hip', outline: 'plain', garage: 2.55, span: 2.56, cut: 2.75, reach: 9.31,
    enamel: 0xe6dccb, door: 6.33, width: 1.34, recess: .43 }],
  ['0095853', { anchor: -9086.98, count: 4, edge: 0, style: 'cream', paint: 0xecdfc4, trim: 0xf5f0df,
    eave: 23.38, peak: 23.83, roof: 'flat', outline: 'plain', garage: 2.24, span: 2.56, cut: 2.8, reach: 10.23,
    enamel: 0xe8ddc6, door: 6.22, width: 1.34, recess: .4, flight: { edge: 0, floor: 20.47 } }],
  ['0122981', { anchor: -9087.37, count: 6, edge: 0, style: 'arch', paint: 0x797e89, trim: 0x512d27,
    eave: 23.63, peak: 24, roof: 'flat', outline: 'plain', garage: 2.17, span: 2.56, cut: 2.13, reach: 9.93,
    enamel: 0x463335, door: 1.39, width: 1.34, recess: 0, flight: { edge: 2, floor: 20.72 } }],
  ['0125795', { anchor: -9088.11, count: 6, edge: 0, style: 'ivory', paint: 0xede0c9, trim: 0xf7f5eb,
    eave: 23.73, peak: 24.47, roof: 'gable', outline: 'plain', garage: 2.63, span: 2.56, cut: 3.03, reach: 9.83,
    enamel: 0xf4f0e8, door: 0.91, width: 1.34, recess: 0, flight: { edge: 2, floor: 20.82 } }],
  ['0122260', { anchor: -9089.33, count: 6, edge: 0, style: 'yellow', paint: 0xe5c978, trim: 0x6d6558,
    eave: 23.69, peak: 24.4, roof: 'hip', outline: 'plain', garage: 2.64, span: 2.56, cut: 3.16, reach: 10.1,
    enamel: 0xb99f72, door: 1.31, width: 1.34, recess: 0, flight: { edge: 2, floor: 20.78 } }],
  ['0128697', { anchor: -9089.83, count: 10, edge: 0, style: 'porthole', paint: 0xa78762, trim: 0x664636,
    eave: 23.58, peak: 24.37, roof: 'hip', outline: 'plain', garage: 2.36, span: 2.56, cut: 3.56, reach: 9.72,
    enamel: 0x79513f, door: 5.41, width: 1.34, recess: .52, flight: { edge: 0, floor: 20.67 } }],
  ['0130707', { anchor: -9103.05, count: 4, edge: 2, style: 'brick', paint: 0xe8dac8, trim: 0x533a2d,
    eave: 23.98, peak: 24.84, roof: 'hip', outline: 'plain', garage: 2.32, span: 3.57, cut: 3.38, reach: 10.05,
    enamel: 0x302c2a, door: 5.9, width: 1.34, recess: .47 }],
  ['0111238', { anchor: -9091.68, count: 4, edge: 0, style: 'white', paint: 0xe9e3de, trim: 0xc4bcae,
    eave: 24.02, peak: 25.32, roof: 'gable', outline: 'plain', garage: 2.39, span: 2.56, cut: 3.45, reach: 9.98,
    enamel: 0xdfd7c5, door: 5.66, width: 1.34, recess: .41, project: 'left' }],
  ['0129160', { anchor: -9091.75, count: 4, edge: 0, style: 'gold', paint: 0xe6ae55, trim: 0xeed9bc,
    eave: 23.72, peak: 24.76, roof: 'hip', outline: 'plain', garage: 1.94, span: 2.56, cut: 1.25, reach: 9.66,
    enamel: 0xc6b7a8, door: 5.67, width: 1.34, recess: .37, project: 'left' }],
  ['0128886', { anchor: -9092.67, count: 4, edge: 0, style: 'olive', paint: 0x918156, trim: 0x49382e,
    eave: 23.72, peak: 24.72, roof: 'hip', outline: 'plain', garage: 2.07, span: 2.56, cut: 2.3, reach: 9.81,
    enamel: 0x543b34, door: 5.73, width: 1.34, recess: .57, project: 'left' }],
  ['0125373', { anchor: -9093.55, count: 6, edge: 0, style: 'moss', paint: 0x777858, trim: 0xf5f2e7,
    eave: 23.57, peak: 24.93, roof: 'gable', outline: 'plain', garage: 2.04, span: 2.56, cut: 2.19, reach: 9.91,
    enamel: 0xe8e3da, door: 5.48, width: 1.34, recess: .46, end: 3, project: 'left' }],
  ['0133885', { anchor: -9094.31, count: 4, edge: 0, style: 'rose', paint: 0xe4b8af, trim: 0x584744,
    eave: 23.61, peak: 24.72, roof: 'hip', outline: 'plain', garage: 5.43, span: 2.56, cut: 2.13, reach: 9.85,
    enamel: 0xd1bdad, door: 1.81, width: 1.34, recess: .44, project: 'left' }],
  ['0110204', { anchor: -9096.34, count: 8, edge: 0, style: 'crown', paint: 0xd8ddba, trim: 0x51564b,
    eave: 23.32, peak: 24.52, roof: 'flat', outline: 'plain', garage: 2.17, span: 2.56, cut: 6.05, reach: 11.16,
    enamel: 0xd9d0b6, door: 6.37, width: 1.34, recess: .41, flight: { edge: 0, floor: 20.41 } }],
  ['0057828', { anchor: -9112.97, count: 13, edge: 7, style: 'veranda', paint: 0x977a43, trim: 0xcec8b4,
    eave: 23.08, peak: 24.56, roof: 'slope', outline: 'plain', garage: 5.63, span: 2.56, cut: 3.88, reach: 9.21,
    enamel: 0x885438, door: 1.86, width: 1.34, recess: .47, end: 9 }],
  ['0038703', { anchor: -9095.43, count: 4, edge: 0, style: 'blue', paint: 0x7c9da6, trim: 0xebece1,
    eave: 23.13, peak: 24.44, roof: 'gable', outline: 'plain', garage: 5.58, span: 2.22, cut: 6.13, reach: 8.44,
    enamel: 0xe9e6dc, door: 1.56, width: 1.34, recess: .68, project: 'right', flight: { edge: 0, floor: 20.22 } }],
  ['0140193', { anchor: -9098.18, count: 8, edge: 4, style: 'butter', paint: 0xf2e3bd, trim: 0xf0e7ce,
    eave: 23.04, peak: 24.28, roof: 'gable', outline: 'plain', garage: 2.32, span: 2.56, cut: 2.88, reach: 7.94,
    enamel: 0xe9e2db, door: 1.24, width: 1.34, recess: 0, flight: { edge: 0, floor: 20.13 } }],
  ['0137039', { anchor: -9096.48, count: 11, edge: 4, style: 'snow', paint: 0xf0efed, trim: 0xf7f6f1,
    eave: 23, peak: 24.19, roof: 'gable', outline: 'plain', garage: 2.21, span: 2.56, cut: 3.28, reach: 7.86,
    enamel: 0xe6e2da, door: 1.12, width: 1.34, recess: 0, flight: { edge: 0, floor: 20.09 } }],
  ['0141977', { anchor: -9109.07, count: 8, edge: 6, style: 'azure', paint: 0x5687b0, trim: 0xf1ede3,
    eave: 22.95, peak: 23.74, roof: 'flat', outline: 'plain', garage: 2.15, span: 2.56, cut: 2.48, reach: 7.92,
    enamel: 0xb7c6d1, door: 1.08, width: 1.34, recess: 0, flight: { edge: 2, floor: 20.04 } }],
  ['0127530', { anchor: -9109.8, count: 13, edge: 7, style: 'corner', paint: 0xd9d8c5, trim: 0xf8f3ea,
    eave: 22.91, peak: 23.81, roof: 'flat', outline: 'plain', garage: 3.4, span: 2.56, cut: 3.61, reach: 8.08,
    enamel: 0xd8d2c8, door: 0.97, width: 1.34, recess: 0, flight: { edge: 4, floor: 20.0 } }],
  ['0144320', { anchor: -9081.1, count: 6, edge: 0, style: 'sand', paint: 0xd3a786, trim: 0xf1ebd7,
    eave: 23.1, peak: 24.24, roof: 'hip', outline: 'plain', garage: 5.71, span: 2.56, cut: 6.38, reach: 8.7,
    enamel: 0xaf8568, door: 1.85, width: 1.34, recess: .43, flight: { edge: 0, floor: 20.19 } }],
])

export const santiago45WestSite = (id: string) => homes.has(id)

function edge(b: Batch, lot: Building, start: number, end = (start + 1) % lot.p.length) {
  return new Wall(b, ...lot.p[start], ...lot.p[end])
}

function braces(w: Wall, y: number, color: number) {
  const x = w.len / 2
  w.ledge(color, x, y, 2.54, 0.106, 0.32, 0.14)
  for (const du of [-0.95, -0.32, 0.32, 0.95]) {
    w.b.rod(color, w.pt(x + du, y - 0.29, 0), w.pt(x + du, y, 0.31), 0.119)
  }
}

// Keep the landings on their own short returns. The north group has
// three doors to the right of the garage, the Taraval group to the left.
function inset(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  if (!h.flight) return
  const { style: s, door, eave, peak, paint, trim, flight: { floor } } = h
  const w = edge(b, lot, h.edge, h.end)
  let entry = edge(b, lot, h.flight.edge)
  const right = s === 'ivory' || s === 'arch' || s === 'yellow'
  const corner = s === 'corner', stone = s === 'stone', sage = s === 'sage'
  const x = w.len / 2, tile = stone || sage ? 0x726356 : s === 'yellow' ? 0x8c6746 : 0x946b54
  const p = lot.p
  if (sage) {
    // The angled bay is above the sectional door, not its ground plane.
    shell(b, parts, [...p.slice(0, 3), ...p.slice(4)], lot.base - 1, eave, paint)
    shell(b, parts, p.slice(2, 5), floor, eave, paint)
  } else if (s === 'butter' || s === 'snow' || corner) {
    // Survey corners here turn back across the landing. Bring each
    // stair straight out toward 45th, clear of its neighbor's driveway.
    const depth = corner ? 1.86 : s === 'snow' ? 1.77 : 2.2
    const left = corner ? -2.28 : -3.12, end = corner ? -0.16 : -1.08
    entry = panel(w, left, end, -depth)
    const landing = [point(w, left, -depth), point(w, end, -depth)]
    const base = corner ? [...p.slice(0, 2), ...landing, ...p.slice(7)]
      : [...landing, ...p.slice(2, s === 'snow' ? 9 : p.length)]
    shell(b, parts, base, lot.base - 1, eave, paint)
    block(entry, parts, entry.len / 2, entry.len, depth, depth + 0.14, floor + 2.36, eave, paint)
  } else shell(b, parts, p, lot.base - 1, eave, paint)
  if (stone) {
    roomRoof(panel(w, 0, x + 0.28, 0.49), parts, h, 'gable', tile, peak, 4.43)
    roomRoof(panel(w, x + 0.28, w.len, 0), parts, h, 'slope', tile, peak - 0.38, 4.43)
  } else roomRoof(w, parts, h, h.roof, tile, peak, 4.43)
  if (stone) {
    const front = panel(w, 0.02, x + 0.28, 0.49)
    block(w, parts, front.len / 2, front.len, 0.49, 0.63, floor, eave, paint)
    block(w, parts, 0.19, 0.58, -1.14, 0.75, eave, peak + 0.37, 0x938370)
  }
  if (corner || s === 'azure') {
    block(w, parts, x, w.len - 0.11, 0.48, 0.69, floor, peak, paint)
    for (const lift of [0.13, 0.4, 0.69]) w.ledge(paint, x, peak - lift, w.len + 0.07, 0.08, 0.29, 0.55)
  }
  avenueSteps(entry, h, floor, 3.94, 1.58, near, access, right ? 1 : -1, stone ? 0x685a4a : 0x918274)
  if (!near) return
  const y = pairDrive(w, h, h.enamel, sage || stone || corner || s === 'azure' ? 3 : 0)
  if (stone || sage) {
    const left = stone ? panel(w, 0, x + 0.28, 0.49) : w
    if (stone) {
      for (let j = 0; j < 11; j++) {
        const level = y + j * 0.256
        w.face('flat', 0x968573, 0, level, w.len, 0.249, 0.016)
        for (let k = 0.19 + j % 2 * 0.36; k < w.len; k += 0.72) w.face('flat', 0x645648, k, level, 0.018, 0.25, 0.02)
      }
      for (const lift of [0.83, 0.94, 1.05]) left.ledge(0x635749, left.len / 2, eave + lift, 0.31, 0.064, 0.086, 0.063)
    }
    for (const face of (sage ? [edge(b, lot, 2), edge(b, lot, 3)] : [left, panel(w, x + 0.28, w.len, 0)])) {
      const a = face.len / 2
      sash(face, a, floor + 0.46, 2.19, 1.99, stone ? 4 : 2, sage ? 0.37 : 1.53, trim)
      if (stone) for (const v of [0.51, 1.01]) face.ledge(trim, a, floor + 0.46 + v, 2.13, 0.048, 0.039, 0.069)
    }
    for (const a of [0.53, 1.28, 2.01]) shrub(w, a, 1.21, 1.18)
  } else if (right) {
    if (s === 'arch') {
      w.ledge(0x574039, x, peak - 0.04, w.len + 0.28, 0.19, 0.93, 0.41)
      for (let i = 0; i < 13; i++) w.ledge(0x998e8a, x, floor + i * 0.219, w.len, 0.21, 0.048, 0.026)
      archedLight(w, x, floor + 0.4, 2.69, trim)
    } else {
      sash(w, x, floor + 0.64, 2.78, 1.84, 3, 0, trim)
      sash(w, w.len - 0.53, floor + 1.39, 0.36, 0.75, 1, 0, trim)
    }
    for (let j = -4; j <= 4; j++) entry.ledge(iron, door + j * 0.122, floor + 1.12, 0.034, 2.29, 0.036, 0.094)
  } else {
    const face = corner || s === 'azure' ? panel(w, 0, w.len, 0.48) : w
    sash(face, h.garage, floor + 0.45, 2.68, 1.94, 3, corner ? 0.91 : 0, trim)
    braces(face, floor + 0.22, paint)
    if (corner) {
      const side = edge(b, lot, 1)
      for (const a of [1.62, 5.36]) {
        sash(side, a, floor + 0.82, 0.86, 1.39, 1, 0.67, trim)
        sash(side, a, y + 0.87, 0.82, 1.21, 1, 0.46, trim)
      }
      sash(side, side.len - 1.31, floor + 0.54, 2.13, 1.76, 3, 0.65, trim)
      side.ledge(trim, side.len / 2, eave, side.len, 0.19, 0.47, 0.17)
      for (const a of [1.5, 2.57, 3.78, 5.14]) shrub(side, a, 0.53, 0.62)
    }
  }
}

function front(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style: s, door, paint, eave } = h
  const floor = eave - 2.91
  const tile = s === 'moss' ? 0x615c52 : s === 'blue' ? 0xa64e36 : 0x946748
  const { w, l, r } = pairedRooms(b, lot, parts, { ...h, upperEntry: !!h.flight }, tile, paint, 'hip')
  const mid = w.len / 2
  if (h.flight) {
    const at = panel(w, 0, w.len, -(h.recess ?? 0))
    avenueSteps(at, h, floor, 3.94, h.recess ?? 0, near, access, door < mid ? -1 : 1, 0x826657)
  }
  if (!near) return
  const y = pairDrive(w, h, h.enamel, ['flowers', 'cream', 'gold', 'moss'].includes(s) ? 4 : 0)
  if (!h.flight) pairEntry(w, h, s === 'flowers' || s === 'rose' || s === 'veranda' ? 'point' : 'bars')
  details(w, l, r, h, floor, y)
  if (s === 'sand') {
    const side = edge(b, lot, 1)
    sash(side, 2.03, floor + 0.57, 2.51, 1.91, 3, 0, ivory)
    sash(side, 6.13, floor + 0.54, 1.22, 1.87, 2, 0, ivory)
  }
}

function details(w: Wall, l: Wall, r: Wall, h: Home, floor: number, y: number) {
  const { style: s, eave, paint, trim, garage, span } = h
  const mid = w.len / 2, x = l.len / 2, u = r.len / 2
  if (s === 'veranda' || s === 'gallery') {
    const cross = s === 'veranda'
    for (const face of [l, r]) {
      sash(face, face.len / 2, floor + 0.09, cross ? 1.38 : 1.74, 2.34, 2, 0, trim, 0.051)
      balcony(face, face.len, floor, trim, cross)
    }
    for (const a of [0.06, mid, w.len - 0.06]) w.ledge(trim, a, floor + 1.42, 0.079, 2.89, 0.081, 0.54)
    w.ledge(paint, mid, eave - 0.04, w.len, 0.143, 0.83, 0.33)
    if (cross) {
      for (const du of [-1.52, 1.52]) roundel(w, garage + du, y + 1.49, 0.106, 4, 0.091)
    }
  } else if (s === 'cream' || s === 'porthole' || s === 'crown') {
    const crown = s === 'crown'
    if (crown) {
      for (const a of [1.25, 2.61, 3.97]) {
        sash(w, a, floor + 0.51, 1.25, 1.97, 1, 1.19, trim)
        w.ledge(paint, a, eave + 0.27, 0.83, 0.44, 0.068, 0.042)
      }
      for (const a of [0.29, 4.97]) for (let j = 0; j < 6; j++) w.ledge(0xa65139, a, eave + 0.44 + j * 0.12, 0.52, 0.16, 0.24, 0.65 - j * 0.116)
    } else {
      const glass = panel(w, 0, 4.37, 0)
      sash(glass, glass.len / 2, floor + 0.59, 2.72, 1.87, 3, 0, trim)
      roundel(w, 4.21, floor + 1.57, 0.31, 16, 0.086)
      if (s === 'cream') braces(glass, floor + 0.36, trim)
      else tileEdge(w, eave)
    }
    if (s === 'cream') sash(w, 3.91, y + 1.13, 0.57, 0.81, 1, 0, trim)
  } else if (s === 'sand' || s === 'blue') {
    sash(r, u - (s === 'sand' ? 0.5 : 0), floor + 0.4, s === 'sand' ? 2.42 : 2.81, 2.17, 3, s === 'sand' ? 0.41 : 0, trim)
    if (s === 'sand') {
      sash(l, 3.11, floor + 0.54, 0.82, 1.91, 1, 0, trim)
      sash(r, r.len - 0.58, floor + 0.54, 0.88, 1.91, 2, 0, trim)
    } else {
      braces(r, floor, paint)
      for (const sign of [-1, 1]) w.b.rod(0xb0432c, r.pt(u, h.peak + 0.076, 0.09),
        r.pt(u + sign * u, eave + 0.07, 0.09), 0.21)
      for (let j = 0; j < 4; j++) r.ledge(paint, u, eave + j * 0.21, r.len - j * 0.69, 0.038, 0.067, 0.031)
      w.ledge(ivory, 3.55, y + 1.37, 0.39, 0.48, 0.071, 0.057)
      shrub(w, 3.55, 1.25, 0.91)
    }
  } else if (s === 'brick') {
    for (const [start, end] of [[0, h.door - 0.76], [h.door + 0.76, w.len]])
      w.face('brick', 0xa4674b, start, y - 0.24, end - start, floor - y + 0.24, 0.016)
    sash(w, garage, y + 0.16, span - 0.14, 1.96, 4, 0.91, iron, 0.139)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
      w.face('flat', 0x898983, garage - span / 2 + 0.17 + i * 0.83, y + 0.25 + j * 0.35, 0.73, 0.293, 0.25)
    }
    for (const face of [l, r]) sash(face, face.len / 2, floor + 0.43, 2.31, 1.95, 3, 0.42, trim)
    w.ledge(iron, mid, floor + 0.23, 0.26, 0.14, 0.19, 0.093)
  } else {
    const crest = s === 'crest', flowers = s === 'flowers', rose = s === 'rose'
    const wide = s === 'gold' || s === 'white'
    const edge = s === 'moss' || s === 'olive' ? 0x413a36 : trim
    sash(l, x, floor + 0.56, flowers || rose ? 1.74 : 2.07, 1.93, 2, wide ? 0.37 : 0, edge, 0.057)
    sash(r, u, floor + (crest ? 0.27 : 0.56), flowers ? 1.68 : 2.46, crest ? 2.37 : 1.91, wide ? 3 : 2,
      crest ? 0.41 : wide ? 0.36 : 0, trim, 0.059)
    if (flowers || s === 'white' || s === 'moss' || s === 'olive') braces(r, floor + 0.27, paint)
    if (flowers) {
      for (let j = 0; j < 4; j++) r.ledge(paint, u, eave + 0.24 * j, r.len - 0.71 * j, 0.049, 0.068, 0.047)
      shrub(w, 3.59, 1.32, 1.46)
      shrub(w, 5.94, 1.83, 1.79)
    }
    if (s === 'gold') {
      w.ledge(trim, garage, y + 1.605, span - 0.19, 0.046, 0.035, 0.21)
      w.ledge(iron, garage, y + 2.53, 0.39, 0.13, 0.26, 0.13)
      for (let k = 0; k < 5; k++) w.ledge(trim, h.door + (k - 2) * 0.19, y + 1.27, 0.061, 2.09, 0.083, 0.07)
    }
    if (crest) {
      for (let i = 0; i < 8; i++) {
        const at = (k: number) => r.pt(u + 1.43 * Math.cos(k * Math.PI / 8), eave + 0.42 * Math.sin(k * Math.PI / 8), 0.064)
        w.b.triangle('flat', paint, at(i), at(i + 1), r.pt(u, eave - 0.06, 0.064))
      }
      for (let i = 0; i < 8; i++) {
        const t = i * Math.PI / 8, a = t + Math.PI / 8
        w.b.rod(0x624734, r.pt(u + 1.43 * Math.cos(t), eave + 0.42 * Math.sin(t), 0.08),
          r.pt(u + 1.43 * Math.cos(a), eave + 0.42 * Math.sin(a), 0.08), 0.117)
      }
      for (let i = 0; i < 11; i++) r.ledge(paint, u, floor + 0.25 * i, r.len, 0.036, 0.053, 0.021)
    }
  }
}

export function santiago45West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  // Stop the private drive and entry paving at the sidewalk.
  const h = site && { ...site, reach: site.reach - 2.75 }
  if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
  const parts: Part[] = []
  if (h.flight && h.flight.edge !== h.edge) inset(b, lot, parts, h, near, access)
  else front(b, lot, parts, h, near, access)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
