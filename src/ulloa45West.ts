import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, sash, shell, shrub, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, roomRoof } from './rowHouse'
import { pairedRooms, pairDrive, pairEntry, sideDoor, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'lemon' | 'brick' | 'arch' | 'apricot' | 'gold' | 'cream' | 'white' | 'mustard'
    | 'gray' | 'blush' | 'peak' | 'blue' | 'butter' | 'olive' | 'silver' | 'ivory' | 'stone'
    | 'yellow' | 'clay' | 'snow' | 'pink' | 'slate' | 'ulloa' | 'vicente'
}

const homes = new Map<string, Home>([
  ['0124337', { anchor: -9137.1, count: 6, edge: 2, style: 'lemon', paint: 0xeed68d, trim: 0xeee8df,
    eave: 20.45, peak: 21.52, roof: 'hip', outline: 'plain', garage: 3.82, span: 2.53, cut: 3.62, reach: 8.17,
    enamel: 0xe5deca, door: 1.08, width: 1.4, recess: .58 }],
  ['0086928', { anchor: -9127.85, count: 10, edge: 7, style: 'brick', paint: 0x874533, trim: 0x645248,
    eave: 20.54, peak: 20.98, roof: 'flat', outline: 'plain', garage: 4.5, span: 2.53, cut: 3.99, reach: 8.27,
    enamel: 0x483328, door: 1.54, width: 1.75, recess: .5 }],
  ['0092640', { anchor: -9125.62, count: 6, edge: 0, style: 'arch', paint: 0xe9dfcd, trim: 0x473f35,
    eave: 20.53, peak: 21.61, roof: 'hip', outline: 'plain', garage: 1.92, span: 2.53, cut: 3.15, reach: 8.31,
    enamel: 0x6c6e5f, door: 5.98, width: 1.4, recess: .85, end: 3, project: 'right' }],
  ['0094858', { anchor: -9141.66, count: 4, edge: 2, style: 'apricot', paint: 0xc3987c, trim: 0xeee8db,
    eave: 20.46, peak: 21.47, roof: 'hip', outline: 'plain', garage: 2.03, span: 2.53, cut: 3.52, reach: 8.87,
    enamel: 0xecdbca, door: 5.74, width: 1.4, recess: .74, project: 'right' }],
  ['0089776', { anchor: -9143.39, count: 4, edge: 2, style: 'gold', paint: 0xb79460, trim: 0x554433,
    eave: 20.51, peak: 21.75, roof: 'hip', outline: 'plain', garage: 1.98, span: 2.53, cut: 3.75, reach: 9.8,
    enamel: 0xd6cdad, door: 5.68, width: 1.4, recess: .89, project: 'right' }],
  ['0105361', { anchor: -9130.79, count: 4, edge: 0, style: 'cream', paint: 0xe4dcc7, trim: 0xbeb5a6,
    eave: 20.54, peak: 21.27, roof: 'flat', outline: 'plain', garage: 2.03, span: 2.53, cut: 4.05, reach: 10.98,
    enamel: 0xece7db, door: 5.61, width: 1.4, recess: .72, project: 'left' }],
  ['0107927', { anchor: -9146.05, count: 8, edge: 2, style: 'white', paint: 0xe8e2de, trim: 0x474942,
    eave: 20.58, peak: 21.84, roof: 'hip', outline: 'plain', garage: 2.16, span: 2.53, cut: 3.68, reach: 10.78,
    enamel: 0xd8ddcd, door: 5.73, width: 1.4, recess: .92, project: 'right' }],
  ['0102779', { anchor: -9135.25, count: 10, edge: 7, style: 'mustard', paint: 0xe0bc6d, trim: 0xf2ebe1,
    eave: 20.55, peak: 21.4, roof: 'flat', outline: 'plain', garage: 3.61, span: 2.53, cut: 4.25, reach: 11.2,
    enamel: 0x936e45, door: 1.05, width: 1.28, recess: .61 }],
  ['0056164', { anchor: -9132.8, count: 6, edge: 0, style: 'gray', paint: 0x9e978b, trim: 0x413e36,
    eave: 20.39, peak: 20.97, roof: 'flat', outline: 'plain', garage: 3.89, span: 2.53, cut: 3.95, reach: 10.95,
    enamel: 0xb79c7e, door: 1.15, width: 1.4, recess: .77 }],
  ['0122375', { anchor: -9147.37, count: 6, edge: 2, style: 'blush', paint: 0xe7bfa8, trim: 0x764f45,
    eave: 20.4, peak: 21.84, roof: 'hip', outline: 'plain', garage: 3.76, span: 2.53, cut: 3.8, reach: 10.9,
    enamel: 0xe0cabe, door: 1.08, width: 1.4, recess: .86 }],
  ['0116068', { anchor: -9148.01, count: 6, edge: 2, style: 'peak', paint: 0xe9dfc3, trim: 0x433939,
    eave: 20.42, peak: 21.8, roof: 'gable', outline: 'plain', garage: 2.94, span: 2.53, cut: 4.02, reach: 11.03,
    enamel: 0xd8d4cd, door: 5.47, width: 1.4, recess: .69 }],
  ['0119204', { anchor: -9148.92, count: 6, edge: 2, style: 'blue', paint: 0x556b87, trim: 0xf0f0e3,
    eave: 20.42, peak: 20.98, roof: 'flat', outline: 'plain', garage: 3.69, span: 2.53, cut: 3.99, reach: 10.85,
    enamel: 0x536783, door: 0.96, width: 1.28, recess: .67 }],
  ['0108647', { anchor: -9150.75, count: 8, edge: 2, style: 'butter', paint: 0xeee2b2, trim: 0xf1ead5,
    eave: 20.32, peak: 21.63, roof: 'hip', outline: 'plain', garage: 1.91, span: 2.53, cut: 4.46, reach: 10.71,
    enamel: 0xc19f72, door: 5.68, width: 1.4, recess: .72, project: 'right' }],
  ['0098588', { anchor: -9136.72, count: 4, edge: 0, style: 'olive', paint: 0x87865c, trim: 0x473b28,
    eave: 20.25, peak: 21.22, roof: 'hip', outline: 'plain', garage: 1.95, span: 2.53, cut: 4.03, reach: 10.66,
    enamel: 0xb7b19c, door: 5.71, width: 1.4, recess: .85, project: 'right' }],
  ['0094143', { anchor: -9152.43, count: 4, edge: 2, style: 'silver', paint: 0xd6d1c9, trim: 0xf9f1e6,
    eave: 20.28, peak: 21.55, roof: 'hip', outline: 'plain', garage: 1.96, span: 2.53, cut: 3.81, reach: 10.85,
    enamel: 0xece7e0, door: 5.65, width: 1.4, recess: .85, project: 'right' }],
  ['0098731', { anchor: -9153.17, count: 4, edge: 2, style: 'ivory', paint: 0xe4dac3, trim: 0xf5eee1,
    eave: 20.09, peak: 21.39, roof: 'hip', outline: 'plain', garage: 1.93, span: 2.53, cut: 3.2, reach: 10.84,
    enamel: 0xe3ded0, door: 5.66, width: 1.4, recess: .76, project: 'right' }],
  ['0080385', { anchor: -9153.93, count: 8, edge: 6, style: 'stone', paint: 0xbcb3a2, trim: 0x5c5245,
    eave: 19.89, peak: 20.79, roof: 'flat', outline: 'plain', garage: 1.88, span: 2.53, cut: 3.61, reach: 10.88,
    enamel: 0xe0d8c8, door: 5.86, width: 1.4, recess: .8 }],
  ['0070399', { anchor: -9138.86, count: 8, edge: 0, style: 'yellow', paint: 0xe4c680, trim: 0xf1ebde,
    eave: 19.83, peak: 21.04, roof: 'hip', outline: 'plain', garage: 1.99, span: 2.53, cut: 3.15, reach: 9.81,
    enamel: 0xc7af80, door: 5.64, width: 1.4, recess: .85, project: 'right' }],
  ['0107997', { anchor: -9153.85, count: 8, edge: 2, style: 'clay', paint: 0xdcc9ad, trim: 0x605043,
    eave: 19.77, peak: 21.15, roof: 'hip', outline: 'plain', garage: 1.92, span: 2.53, cut: 2.3, reach: 8.94,
    enamel: 0xe0d5c0, door: 5.66, width: 1.4, recess: .87, project: 'right' }],
  ['0106470', { anchor: -9153.54, count: 8, edge: 2, style: 'snow', paint: 0xf0f0eb, trim: 0x3d3835,
    eave: 19.59, peak: 20.49, roof: 'flat', outline: 'plain', garage: 2.06, span: 2.53, cut: 3.11, reach: 8.36,
    enamel: 0xf9f6ed, door: 5.81, width: 1.4, recess: .72, project: 'right' }],
  ['0123165', { anchor: -9153.3, count: 6, edge: 2, style: 'pink', paint: 0xe9b49e, trim: 0xf7e7d8,
    eave: 19.39, peak: 20.07, roof: 'flat', outline: 'plain', garage: 3.99, span: 2.53, cut: 4.28, reach: 8.43,
    enamel: 0xd99f84, door: 1.13, width: 1.4, recess: .58 }],
  ['0122791', { anchor: -9154.12, count: 8, edge: 4, style: 'slate', paint: 0x526779, trim: 0x27313b,
    eave: 19.3, peak: 20.64, roof: 'hip', outline: 'plain', garage: 3.67, span: 2.53, cut: 3.57, reach: 8.22,
    enamel: 0x2d3843, door: 0.95, width: 1.28, recess: .61 }],
  ['0108974', { anchor: -9122.86, count: 4, edge: 0, style: 'ulloa', paint: 0xc2ad89, trim: 0x544b40,
    eave: 20.37, peak: 21.63, roof: 'hip', outline: 'plain', garage: 2.3, span: 2.53, cut: 3.07, reach: 8.07,
    enamel: 0xe0d2b9, door: 3.39, width: 1.4, recess: 0 }],
  ['0111136', { anchor: -9140.18, count: 4, edge: 3, style: 'vicente', paint: 0xf4f3ea, trim: 0x494744,
    eave: 19.33, peak: 20.72, roof: 'hip', outline: 'plain', garage: 6.04, span: 2.53, cut: 6.47, reach: 8.07,
    enamel: 0xeadecf, door: 13.22, width: 1.4, recess: 0 }],
])

export const ulloa45WestSite = (id: string) => homes.has(id)

function stack(w: Wall, parts: Part[], u: number, top: number, paint: number, near: boolean) {
  block(w, parts, u, 0.84, 0.083, 0.92, top - 2.07, top, paint)
  if (!near) return
  for (const d of [0.12, 0.35]) w.ledge(ivory, u, top - d, 0.93, 0.087, 1.01, -0.35)
  w.ledge(iron, u, top + 0.12, 0.34, 0.23, 0.34, -0.36)
  w.ledge(iron, u, top + 0.26, 0.51, 0.061, 0.51, -0.36)
}

function courses(w: Wall, start: number, end: number, base: number, height: number, brick: boolean) {
  const rows = Math.max(1, Math.round(height / (brick ? 0.12 : 0.234))), width = brick ? 0.36 : 0.71
  w.face('flat', brick ? 0x813f30 : 0xa48969, start, base, end - start, height, 0.037)
  for (let i = 0; i < rows; i++) {
    const y = base + i * height / rows
    w.face('flat', 0xd4b697, start, y, end - start, 0.016, 0.049)
    for (let u = start + (i % 2 ? width / 2 : width); u < end; u += width)
      w.face('flat', 0xc5ae91, u, y, 0.014, height / rows, 0.053)
  }
}

// The doors are around the corners on Ulloa and Vicente. The white
// pickets along 45th stop short of the Vicente garage and side walk.
function corner(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { edge, eave, trim, paint, garage } = h
  const vicente = h.style === 'vicente', level = eave - 2.94
  const wall = (e: number) => new Wall(b, ...lot.p[e], ...lot.p[(e + 1) % lot.p.length])
  const side = wall(vicente ? 2 : 1), front = wall(edge)
  shell(b, parts, lot.p, lot.base - 1, eave, paint)
  const eaves = panel(side, vicente ? -0.08 : -0.91, side.len + (vicente ? 0.94 : 0.07), 0.38)
  roomRoof(eaves, parts, h, 'hip', vicente ? 0x7c8079 : 0x8d7356, h.peak, front.len + 0.56)
  const left = vicente ? -0.38 : front.len - 3.57
  const bay = panel(front, left, left + 3.97, 0.57)
  block(front, parts, left + 1.985, 3.97, 0.57, 1.08, level, eave, paint)
  if (vicente) stack(side, parts, 7.66, h.peak + 0.49, paint, near)
  if (!near) return
  pairDrive(front, h, h.enamel, 0)
  sideDoor(side, h.door, 1.21, 0x4c372e, 6.71)
  sash(front, garage, level + 0.63, 2.06, 1.78, 2, 0.33, trim)
  if (vicente) {
    // A dark screen covers both faces of the corner bay in September 2024.
    const cover = 0x28292c
    bay.face('flat', cover, 0, level + 0.02, bay.len, 2.87, 0.028)
    const end = new Wall(b, ...point(front, left, -0.5), ...point(front, left, 0.57))
    end.face('flat', cover, 0, level + 0.02, end.len, 2.87, 0.028)
    bay.ledge(0x715147, 0.12, level + 1.43, 0.046, 2.78, 0.07, 0.051)
    roundel(front, 1.86, level - 0.68, 0.44, 16, 0.061)
    front.ledge(ivory, 1.86, level - 0.69, 0.88, 0.067, 0.08, 0.102)
    for (const [u, width] of [[0.95, 1.04], [5.25, 1.76]]) sash(side, u, level + 0.74, width, 1.57, 2)
    sash(side, 5.25, level - 2.16, 1.86, 1.29, 2)
    sash(side, 9.53, level - 1.96, 0.91, 1.09, 1)
    roundel(side, 7.66, level + 1.61, 0.34, 8, 0.158)
    const fence = (f: Wall) => {
      const y = b.at(...point(f, f.len / 2, 0))
      for (const dy of [0.24, 0.76]) f.ledge(ivory, f.len / 2, y + dy, f.len, 0.066, 0.065)
      for (let u = 0; u < f.len; u += 0.19) f.ledge(ivory, u, y + 0.39, 0.084, 1.22, 0.064, 0.054)
    }
    fence(panel(front, 0.21, 4.22, 3.53))
    for (const u of [0.21, 4.22])
      fence(new Wall(b, ...point(front, u, 0.04), ...point(front, u, 3.53)))
    for (const u of [1.24, 2.13, 3.07]) shrub(front, u, 2.32, 1.07)
  } else {
    courses(front, 0, garage - 1.31, level - 3.19, 3.19, false)
    courses(front, garage + 1.31, front.len, level - 3.19, 3.19, false)
    courses(front, garage - 1.31, garage + 1.31, level - 0.42, 0.42, false)
    courses(side, 0, h.door - 0.68, level - 3.19, 3.19, false)
    for (const f of [front, side, bay]) for (let i = 1; i < 13; i++)
      f.face('flat', 0xa99b81, 0, level + i * 0.22, f.len, 0.021, 0.017)
    sash(bay, 2.01, level + 0.48, 3, 2.02, 3, 0.32, iron)
    sash(side, 1.42, level + 0.49, 2.56, 2.01, 3, 0.32, iron)
    shrub(front, 5.58, 0.85, 1.06)
  }
}

// A single street-facing room with a narrow return on the north side.
// Preserve the notches rather than widening the facade across the entry.
function single(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { w } = pairedRooms(b, lot, parts, h, h.style === 'blush' ? 0x955536 : 0x77604c)
  const { eave, peak, style: s, trim, paint, width, door, garage } = h
  const level = eave - 2.92
  const stackColor = s === 'lemon' ? 0xa09273 : paint
  if (s !== 'brick') stack(w, parts, 0.48, peak + (s === 'blue' ? 1.18 : 0.72), stackColor, near)
  if (!near) return
  const ground = pairDrive(w, h, h.enamel, s === 'mustard' || s === 'blue' ? 3 : 0)
  pairEntry(w, h, s === 'peak' ? 'round' : 'bars')
  if (s === 'brick' || s === 'lemon') {
    const intervals = [[0, door - width / 2 - 0.06], [door + width / 2 + 0.06, garage - 1.32], [garage + 1.32, w.len]]
    for (const [start, end] of intervals) if (end > start) courses(w, start, end, ground - 0.2, 2.76, s === 'brick')
    courses(w, 0, w.len, ground + 2.56, level - ground - 2.56, s === 'brick')
  }
  if (s === 'peak') {
    for (const x of [2.43, 4.06]) {
      sash(w, x, level + 0.58, 1.17, 1.96, 1, 0.43, trim)
      w.ledge(iron, x, level + 0.49, 1.42, 0.082, 0.32, 0.14)
      for (const dx of [-0.48, 0.48]) w.ledge(iron, x + dx, level + 0.38, 0.11, 0.21, 0.25, 0.122)
    }
    return
  }
  const rail = s === 'gray' || s === 'brick'
  const center = w.len * (s === 'pink' || s === 'mustard' ? 0.675 : 0.554)
  const span = s === 'pink' ? 1.69 : s === 'brick' ? 2.93 : 2.48
  sash(w, center, level + (rail ? 0.18 : 0.65), span, rail ? 2.31 : 1.79, s === 'pink' ? 2 : 3,
    s === 'mustard' || s === 'blue' || s === 'pink' ? 0.39 : 0, trim)
  if (rail) balcony(panel(w, center - 1.77, center + 1.77, 0.01), span + 0.39, level + 0.17, iron, true)
  if (s === 'blue') {
    w.ledge(ivory, center, eave - 0.21, span + 0.48, 0.13, 0.33, 0.13)
    w.ledge(ivory, w.len / 2, peak - 0.09, w.len + 0.08, 0.104, 0.241, 0.11)
    const gate = panel(w, 0, w.len, -(h.recess ?? 0))
    for (const x of [door - width / 2, door + width / 2]) gate.ledge(ivory, x, ground + 1.18, 0.074, 2.34, 0.14, 0.07)
    gate.ledge(ivory, door, ground + 2.34, width, 0.068, 0.13, 0.07)
    shrub(w, 5.56, 1.06, 1.43)
  }
  if (s === 'pink') {
    sash(w, 1.95, level + 1, 1.12, 1.37, 2, 0, trim)
    w.ledge(0xa5674d, w.len / 2, level, w.len, 0.16, 0.26, 0.11)
    shrub(w, 2.18, 1.76, 1.33)
  }
  if (s === 'mustard') roundel(w, 1.33, level + 1.71, 0.22, 12, 0.084)
  if (s === 'slate') w.ledge(0x292d31, w.len / 2, eave - 0.04, w.len + 0.09, 0.096, 0.2, 0.091)
  if (s === 'lemon' || s === 'blush') shrub(w, w.len - 0.62, 1.12, 1.62)
}

function twin(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, eave, paint, trim } = h
  const tile = s === 'silver' || s === 'white' || s === 'arch' ? 0x817761 : 0xa66442
  const { w, l, r } = pairedRooms(b, lot, parts, h, tile, paint, 'hip')
  if (!near) return
  const level = eave - 2.92, arch = s === 'arch' || s === 'white' || s === 'butter' || s === 'yellow'
  const glass = s === 'arch' || s === 'gold' || s === 'apricot' || s === 'silver' || s === 'cream'
  const y = pairDrive(w, h, s === 'arch' ? 0xece9dd : h.enamel, glass ? 2 : 0)
  pairEntry(w, h, arch ? 'round' : s === 'ivory' ? 'cross' : 'bars')
  const rail = s === 'gold' || s === 'cream' || s === 'butter' || s === 'olive' || s === 'silver' || s === 'clay'
  const narrow = s === 'snow' || s === 'stone'
  sash(l, l.len / 2, level + (rail ? 0.14 : 0.54), narrow ? 1.27 : 2.23, rail ? 2.29 : 1.82,
    s === 'stone' ? 1 : 2, rail || narrow ? 0 : 0.42, trim)
  const span = s === 'snow' ? 2.41 : s === 'stone' || s === 'cream' ? 2.02 : 1.52
  sash(r, r.len / 2, level + (s === 'stone' ? 1.23 : 0.72), span, s === 'stone' ? 1.16 : 1.68,
    span > 2.01 ? 2 : 1, s === 'apricot' ? 0.31 : 0, trim)
  if (rail) balcony(l, 2.87, level + 0.17, s === 'gold' || s === 'clay' || s === 'olive' ? iron : ivory, s !== 'butter')
  if (s === 'gold' || s === 'white' || s === 'arch' || s === 'butter' || s === 'clay' || s === 'olive') {
    r.ledge(paint, r.len / 2, level + 0.04, r.len, 0.14, 0.24, 0.12)
    for (const sign of [-1, 1]) {
      r.ledge(paint, r.len / 2 + sign * 1.37, level - 0.11, 0.21, 0.22, 0.42, 0.17)
      for (let i = 1; i < 6; i++)
        r.face('flat', 0x948772, r.len / 2 + sign * (r.len / 2 - 0.24) - 0.225, level + 0.48 * i, 0.45, 0.016, 0.013)
    }
  }
  if (s === 'stone' || s === 'cream') {
    for (const [start, end] of [[0, h.garage - 1.31], [h.garage + 1.31, h.door - 0.78], [h.door + 0.78, w.len]])
      if (end > start) courses(w, start, end, y - 0.21, level - y + 0.21, false)
    if (s === 'stone') {
      for (let u = 0.07; u < w.len; u += 0.27) w.face('flat', 0x908579, u, level, 0.019, 2.92, 0.018)
      for (const offset of [0.48, 1.14, 1.82]) sash(w, h.garage + 0.53, y + offset, 0.47, 0.39, 1, 0, iron, 0.134)
    }
  }
  if (s === 'arch') {
    for (const u of [0.48, 3.31, 4.82, 7.12]) {
      w.ledge(iron, u, y + 1.93, 0.09, 0.32, 0.17, 0.091)
      w.ledge(0xb19561, u, y + 2.04, 0.16, 0.15, 0.14, 0.139)
    }
  }
  if (s === 'butter' || s === 'olive' || s === 'silver') {
    for (const x of [0.38, 3.54, 4.27, 6.99]) shrub(w, x, 1.48, s === 'olive' ? 2.85 : 1.74)
    // Continue the hedge between the entry paths. Keep both the gate
    // line and the diagonal garage approach free all the way to the curb.
    for (const u of [0.68, 1.34, 6.97]) shrub(w, u, h.reach - 1.79, 0.78)
  } else if (s === 'arch' || s === 'white' || s === 'apricot' || s === 'ivory' || s === 'stone' || s === 'snow') {
    for (const x of [3.51, 4.29]) shrub(w, x, 1.15, s === 'white' ? 2.13 : 1.03)
  }
}

export function ulloa45West(b: Batch, lot: Building, near: boolean) {
  const site = homes.get(lot.id)
  // Exclude sidewalk width from the private approach to 45th Avenue.
  const h = site && { ...site, reach: site.reach - 2.85 }
  if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
  const parts: Part[] = []
  if (h.style === 'ulloa' || h.style === 'vicente') corner(b, lot, parts, h, near)
  else if (h.project || h.style === 'stone') twin(b, lot, parts, h, near)
  else single(b, lot, parts, h, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
