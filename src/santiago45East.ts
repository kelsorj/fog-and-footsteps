import { type Batch, type Building, Wall } from './geometry'
import { archedLight, iron, ivory, panel, point, roundel, sash, shrub, volume, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch } from './rowHouse'
import { fanlights, pairDrive, pairedRooms, pairEntry, quoins, shutters, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'corner' | 'honey' | 'cream' | 'quoins' | 'addition' | 'clapboard' | 'wine' | 'sand'
    | 'lemon' | 'fan' | 'rose' | 'rust' | 'parapet' | 'picket' | 'plum' | 'blue'
    | 'tan' | 'ivory' | 'tile' | 'porch' | 'louver' | 'slate' | 'mint' | 'stone'
  flight?: boolean
}

const homes = new Map<string, Home>([
  ['0133865', { anchor: -9044.46, count: 4, edge: 1, style: 'corner', paint: 0xb59e7b, trim: 0xf0eadc,
    eave: 23.37, peak: 24.12, roof: 'flat', outline: 'plain', garage: 5.36, span: 2.56, cut: 3.9, reach: 4.66,
    enamel: 0xc5b89d, door: 2.06, width: 1.47, recess: .75, project: 'right', flight: true }],
  ['0131754', { anchor: -9057.88, count: 4, edge: 0, style: 'honey', paint: 0xe0b35c, trim: 0xf5f0df,
    eave: 23.49, peak: 24.69, roof: 'gable', outline: 'plain', garage: 5.33, span: 2.56, cut: 4.5, reach: 4.85,
    enamel: 0xedd4a6, door: 1.87, width: 1.34, recess: .63, project: 'right' }],
  ['0136320', { anchor: -9058.67, count: 4, edge: 0, style: 'cream', paint: 0xe1d6c5, trim: 0xf8f3e9,
    eave: 23.53, peak: 24.17, roof: 'flat', outline: 'plain', garage: 5.39, span: 2.56, cut: 5.1, reach: 4.88,
    enamel: 0x803c27, door: 1.87, width: 1.34, recess: .54, project: 'right' }],
  ['0131790', { anchor: -9059.92, count: 8, edge: 0, style: 'quoins', paint: 0xe6d6b8, trim: 0xf7f2ed,
    eave: 23.5, peak: 24.47, roof: 'hip', outline: 'plain', garage: 5.53, span: 2.56, cut: 4.4, reach: 4.62,
    enamel: 0xf9f6ec, door: 1.77, width: 1.47, recess: .86, end: 5, project: 'right', flight: true }],
  ['0095943', { anchor: -9059.82, count: 10, edge: 0, style: 'addition', paint: 0xb3a392, trim: 0xf7f7ee,
    eave: 23.78, peak: 24.95, roof: 'gable', outline: 'plain', garage: 1.84, span: 2.56, cut: 1.1, reach: 5.22,
    enamel: 0x392d29, door: 5.48, width: 1.47, recess: 1.42, end: 3, project: 'left', flight: true }],
  ['0126234', { anchor: -9045.17, count: 8, edge: 4, style: 'clapboard', paint: 0xd5d0ce, trim: 0xf8f5ed,
    eave: 23.54, peak: 24.63, roof: 'gable', outline: 'plain', garage: 5.18, span: 2.56, cut: 4.6, reach: 6.22,
    enamel: 0x68423b, door: 1.82, width: 1.34, recess: .66, end: 7, project: 'right' }],
  ['0137451', { anchor: -9048.01, count: 4, edge: 2, style: 'wine', paint: 0xe4d4b9, trim: 0x813e36,
    eave: 23.61, peak: 24.38, roof: 'flat', outline: 'plain', garage: 5.47, span: 2.56, cut: 5.1, reach: 7.15,
    enamel: 0xded3bf, door: 1.66, width: 1.47, recess: .67, project: 'right', flight: true }],
  ['0105009', { anchor: -9048.67, count: 8, edge: 6, style: 'sand', paint: 0xe1d4b5, trim: 0xf6f1e5,
    eave: 23.75, peak: 24.45, roof: 'hip', outline: 'plain', garage: 5.62, span: 2.56, cut: 5.9, reach: 7.14,
    enamel: 0xeae4d7, door: 1.87, width: 1.47, recess: .8, project: 'right', flight: true }],
  ['0122307', { anchor: -9048.13, count: 4, edge: 2, style: 'lemon', paint: 0xebd474, trim: 0x684236,
    eave: 23.82, peak: 25.21, roof: 'gable', outline: 'plain', garage: 5.29, span: 2.56, cut: 4.5, reach: 7.06,
    enamel: 0xcaaf77, door: 1.68, width: 1.34, recess: .34, project: 'right' }],
  ['0119391', { anchor: -9048.94, count: 4, edge: 2, style: 'fan', paint: 0xdcd9df, trim: 0xf5f4e8,
    eave: 23.8, peak: 25.22, roof: 'hip', outline: 'plain', garage: 5.36, span: 2.56, cut: 4.4, reach: 6.96,
    enamel: 0x474345, door: 1.79, width: 1.34, recess: .38, project: 'right' }],
  ['0102033', { anchor: -9048.71, count: 4, edge: 2, style: 'rose', paint: 0xc9a99a, trim: 0x392a2a,
    eave: 23.94, peak: 24.58, roof: 'hip', outline: 'plain', garage: 4.99, span: 2.84, cut: 4.6, reach: 6.65,
    enamel: 0xdcc6ae, door: 1.37, width: 1.34, recess: .18 }],
  ['0118915', { anchor: -9051.43, count: 8, edge: 6, style: 'rust', paint: 0xf2e5ca, trim: 0x8d5038,
    eave: 23.73, peak: 24.65, roof: 'gable', outline: 'plain', garage: 5.49, span: 2.56, cut: 5.2, reach: 7.55,
    enamel: 0x924a30, door: 1.84, width: 1.34, recess: .53, project: 'left' }],
  ['0117930', { anchor: -9052.42, count: 8, edge: 6, style: 'parapet', paint: 0xd3bd98, trim: 0xf7f4ee,
    eave: 23.63, peak: 24.2, roof: 'flat', outline: 'plain', garage: 5.48, span: 2.56, cut: 4.7, reach: 7.5,
    enamel: 0xc0ac88, door: 1.86, width: 1.34, recess: .5, project: 'left' }],
  ['0109621', { anchor: -9053.05, count: 8, edge: 6, style: 'picket', paint: 0xe4d8c7, trim: 0xf8f6ee,
    eave: 23.64, peak: 24.63, roof: 'gable', outline: 'plain', garage: 5.64, span: 2.56, cut: 5.3, reach: 6.75,
    enamel: 0xeeeae3, door: 1.75, width: 1.34, recess: .41, project: 'left' }],
  ['0113512', { anchor: -9053.87, count: 8, edge: 6, style: 'plum', paint: 0xd5c6b1, trim: 0x554449,
    eave: 23.68, peak: 24.46, roof: 'hip', outline: 'plain', garage: 5.41, span: 2.56, cut: 4.5, reach: 7.26,
    enamel: 0xd3c3a3, door: 1.71, width: 1.34, recess: .47 }],
  ['0102804', { anchor: -9052.49, count: 4, edge: 2, style: 'blue', paint: 0x869fac, trim: 0xf4eee0,
    eave: 23.98, peak: 24.79, roof: 'gable', outline: 'plain', garage: 5.39, span: 2.56, cut: 4.9, reach: 6.74,
    enamel: 0xe5e1d7, door: 1.78, width: 1.34, recess: .4 }],
  ['0107333', { anchor: -9055.03, count: 8, edge: 6, style: 'tan', paint: 0xc6a984, trim: 0xf5f0ea,
    eave: 23.87, peak: 24.64, roof: 'hip', outline: 'plain', garage: 1.93, span: 2.56, cut: .9, reach: 6.55,
    enamel: 0xd9c7ab, door: 5.86, width: 1.34, recess: .45, project: 'left' }],
  ['0128291', { anchor: -9055.78, count: 4, edge: 2, style: 'ivory', paint: 0xefe7d5, trim: 0xf7f3ec,
    eave: 23.78, peak: 25.17, roof: 'gable', outline: 'plain', garage: 1.94, span: 2.56, cut: 1.1, reach: 6.65,
    enamel: 0xf5efe9, door: 5.53, width: 1.34, recess: .37, project: 'left' }],
  ['0106260', { anchor: -9056.24, count: 4, edge: 2, style: 'tile', paint: 0xf2e4ce, trim: 0xa95632,
    eave: 23.6, peak: 24.72, roof: 'gable', outline: 'plain', garage: 5.51, span: 2.56, cut: 4.6, reach: 5.72,
    enamel: 0xa1472b, door: 1.84, width: 1.34, recess: .44, project: 'right' }],
  ['0094027', { anchor: -9056.37, count: 4, edge: 2, style: 'porch', paint: 0xf3eeea, trim: 0xfffdf6,
    eave: 23.62, peak: 24.68, roof: 'gable', outline: 'plain', garage: 5.56, span: 2.56, cut: 4.4, reach: 5.75,
    enamel: 0xf6f0e9, door: 1.88, width: 1.34, recess: .36, project: 'right' }],
  ['0142947', { anchor: -9059.32, count: 8, edge: 2, style: 'louver', paint: 0xb5b1ac, trim: 0xede9dd,
    eave: 23.52, peak: 24.83, roof: 'gable', outline: 'plain', garage: 1.82, span: 2.56, cut: 1, reach: 6.74,
    enamel: 0xdedbd2, door: 5.37, width: 1.34, recess: .62, project: 'right' }],
  ['0102980', { anchor: -9057.37, count: 8, edge: 2, style: 'slate', paint: 0x6996b9, trim: 0x282121,
    eave: 23.66, peak: 24.99, roof: 'gable', outline: 'plain', garage: 2.04, span: 2.56, cut: 1.8, reach: 6.53,
    enamel: 0xe7e1d2, door: 5.82, width: 1.34, recess: .34 }],
  ['0130883', { anchor: -9062.58, count: 4, edge: 2, style: 'mint', paint: 0xced6ba, trim: 0x404c30,
    eave: 23.61, peak: 24.81, roof: 'hip', outline: 'plain', garage: 2.24, span: 2.56, cut: 2.3, reach: 4.87,
    enamel: 0xe8e6da, door: 5.92, width: 1.47, recess: .72, project: 'left', flight: true }],
  ['0135581', { anchor: -9074.9, count: 4, edge: 0, style: 'stone', paint: 0xac9177, trim: 0xe0d2b9,
    eave: 23.6, peak: 24.38, roof: 'flat', outline: 'plain', garage: 2.34, span: 2.56, cut: 2.4, reach: 4.87,
    enamel: 0xb39b82, door: 5.82, width: 1.47, recess: .88, project: 'left', flight: true }],
])

export const santiago45EastSite = (id: string) => homes.has(id)

function courses(face: Wall, y: number, color: number, masonry = false) {
  for (let i = 0; i < 14; i++) {
    const v = y + i * 0.206
    face.face('flat', color, 0, v, face.len, 0.011, 0.015)
    if (masonry) for (let x = 0.27 + i % 2 * 0.34; x < face.len; x += 0.68)
      face.face('flat', color, x, v, 0.012, 0.206, 0.015)
  }
}

// Leave the whole opening clear, including the reveals at the gate.
function foundation(w: Wall, h: Home, y: number, paint: number, joint: number) {
  const half = h.width / 2 + 0.06
  for (const face of [panel(w, 0, h.door - half, 0), panel(w, h.door + half, w.len, 0)]) {
    face.face('flat', paint, 0, y, face.len, h.eave - 2.91 - y, 0.008)
    courses(face, y, joint, true)
  }
}

// The third storey starts behind the little tile gable. The last section
// of the measured roof drops back to two storeys over the rear extension.
function addition(w: Wall, parts: Part[], near: boolean, eave: number) {
  const top = 27.58, gray = 0x8e827e
  const face = panel(w, 0.32, w.len - 0.46, -3.41)
  block(face, parts, face.len / 2, face.len, 0, 8.69, eave, top, gray)
  if (!near) return
  courses(face, top - 2.91, 0x635756)
  sash(face, face.len / 2, top - 2.37, 2.21, 1.97, 2, 0.44)
  face.ledge(ivory, face.len / 2, top - 1.92, 2.34, 0.055, 0.17, 0.18)
}

// Stop at the edges of the paved approaches. Keep the opening by the
// stairs free at both detail levels, including the bottom landing.
function pickets(w: Wall, parts: Part[], near: boolean, h: Home) {
  const depth = h.reach + 0.14
  const center = h.garage + (h.cut - h.garage) * depth / h.reach
  const left = Math.min(h.door + h.width / 2, center + h.span / 2) + 0.19
  const right = Math.max(h.door - h.width / 2, center - h.span / 2) - 0.19
  const fence = panel(w, left, right, depth)
  const y = w.b.at(...point(fence, 0, 0))
  parts.push(volume(fence, fence.len / 2, 0, fence.len, 0.11, y - 0.36, y + 0.94))
  if (!near) return
  const color = h.style === 'picket' ? 0x84472e : 0xeee8dc
  const n = Math.ceil(fence.len / 0.19)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * fence.len / n
    fence.ledge(color, x, y + 0.44, 0.116, 0.93, 0.058, 0)
    w.b.triangle('flat', color, fence.pt(x - 0.058, y + 0.90, 0.029),
      fence.pt(x + 0.058, y + 0.90, 0.029), fence.pt(x, y + 1, 0.029))
  }
  for (const lift of [0.19, 0.75]) fence.ledge(color, fence.len / 2, y + lift, fence.len, 0.07, 0.052, -0.048)
}

function flowers(w: Wall, x: number, color: number) {
  shrub(w, x, 0.81, 0.91)
  const y = w.b.at(...point(w, x, 0.81))
  for (let j = 0; j < 7; j++)
    w.b.solid('crown', color, ...w.pt(x + 0.48 * Math.sin(j), y + 0.81 + j % 2 * 0.12, 1.07 + 0.19 * Math.cos(j)), 0.24, 0.22, 0.24)
}

function details(w: Wall, l: Wall, r: Wall, h: Home, floor: number, y: number) {
  const { style: s, paint, trim, eave, peak, door, garage, span } = h
  const x = l.len / 2, u = r.len / 2
  const light = (face: Wall, width: number, panes = 3, rail = 0, color = trim, sill = 0.56) =>
    sash(face, face.len / 2, floor + sill, width, 2.43 - sill, panes, rail, color)
  if (['clapboard', 'lemon', 'rose', 'rust', 'plum', 'blue', 'slate', 'mint'].includes(s)) {
    for (const face of (h.flight ? [l] : [l, r])) courses(face, floor, 0x8e8072)
  }
  if (h.roof === 'flat') {
    const front = h.project === 'left' ? l : r
    for (const v of [0.32, 0.57]) front.ledge(s === 'wine' ? trim : paint, front.len / 2, peak - v, front.len + 0.16, 0.12, 0.26, 0.105)
  }
  if (s === 'corner' || s === 'cream' || s === 'wine') {
    light(r, 2.72, 3, s === 'cream' ? 0.55 : 0, s === 'wine' ? trim : ivory, 0.43)
    if (s === 'cream') light(l, 1.29, 2)
    if (s === 'corner') {
      sash(l, 0.55, floor + 0.52, 0.96, 1.85, 1)
      for (const d of [1.34, 2.56, 3.72]) shrub(w, 0.76, d, 1.96)
      shrub(w, 3.32, 1.44, 2.64)
    } else if (s === 'cream') flowers(w, 2.87, 0xc86191)
  } else if (s === 'honey' || s === 'tile' || s === 'porch') {
    const right = s === 'honey'
    light(right ? r : l, 1.92, 2, 0, trim, 0.11)
    light(right ? l : r, right ? 1.41 : 2.21, right ? 2 : 3)
    balcony(right ? r : l, (right ? r : l).len - 0.29, floor, ivory, false)
    if (s === 'porch') for (let i = 0; i < 4; i++) r.ledge(iron, u, peak - 0.34 - i * 0.084, 0.48, 0.034, 0.09, 0.046)
    if (s === 'tile') garageArch(w, garage, span, y, paint, 0.55)
  } else if (s === 'quoins' || s === 'sand') {
    quoins(r, floor, ivory)
    light(r, 2.18, 3, 0.47, ivory, 0.26)
    fanlights(w, h, y, 4)
    sash(l, 0.46, floor + 0.66, 0.62, 1.71, 1, 0.61)
    for (const d of [1.34, 2.39]) shrub(w, 3.23, d, 1.02)
  } else if (s === 'addition') {
    light(l, 2.64, 3, 0.57, ivory, 0.34)
    for (const v of [1.48, 1.96]) l.ledge(ivory, x, floor + v, 2.61, 0.041, 0.04, 0.064)
    sash(r, r.len - 0.58, floor + 0.61, 0.59, 1.64, 1, 0.68)
  } else if (s === 'clapboard' || s === 'lemon') {
    light(r, 2.03)
    light(l, 1.54, 2)
    shutters(r, floor + 0.56, 2.03, s === 'lemon' ? 0x743e2c : 0x5f5150, true)
    if (s === 'lemon') roundel(r, u, eave + 0.51, 0.23, 16, 0.092)
    else for (let i = 0; i < 4; i++) r.ledge(0x513830, u, eave + i * 0.07 + 0.17, 0.27, 0.04, 0.066, 0.053)
    foundation(w, h, y, 0xa5694c, 0xd8b899)
  } else if (s === 'fan') {
    light(l, 1.49, 2)
    archedLight(r, u, floor + 0.52, 2.24, trim)
    garageArch(w, garage, span, y, paint)
    for (let i = 0; i < 4; i++) {
      const v = y + 0.11 + i * 0.47
      for (const sign of [-1, 1]) w.face('flat', 0xd7d6ca, garage + sign * 0.61 - 0.55, v, 1.1, 0.38, 0.146)
    }
    flowers(w, 3.12, 0xb13128)
  } else if (s === 'rose' || s === 'tan' || s === 'blue') {
    light(l, 1.53, 2)
    light(r, 2.43)
    if (s === 'rose') {
      for (const face of [panel(w, 0, door - 0.73, 0), panel(w, door + 0.73, w.len, 0)])
        courses(face, y, 0x9b7a68)
      for (let i = 0; i < 5; i++) w.face('flat', h.enamel, garage - span / 2, y + 0.45 * i, span, 0.439, 0.137)
      for (const face of [l, r]) face.ledge(0x553c30, face.len / 2, eave - 0.03, face.len, 0.145, 0.29, 0.093)
      w.ledge(0x644431, w.len - 0.25, y + 1.42, 0.093, 2.84, 0.12, 0.131)
      for (const at of [0.36, 2.86]) flowers(w, at, 0xb9446a)
      w.ledge(iron, 3.04, y + 2.13, 0.16, 0.2, 0.15, 0.12)
      w.ledge(0xf4e8c6, 3.04, y + 2.13, 0.11, 0.14, 0.14, 0.17)
    }
  } else if (s === 'rust' || s === 'parapet' || s === 'picket' || s === 'plum') {
    light(l, 2.76, 3, s === 'rust' || s === 'picket' ? 0.52 : 0, s === 'rust' ? ivory : trim, 0.34)
    light(r, 1.55, 2, s === 'parapet' ? 0.43 : 0)
    if (s === 'rust') shutters(r, floor + 0.56, 1.55, trim, true)
    if (s === 'plum') shrub(w, 3.05, 2.91, 3.11)
  } else if (s === 'ivory' || s === 'louver') {
    for (const face of [l, r]) {
      light(face, 1.97, 2, 0.91)
      for (const lift of [0.99, 1.96]) face.ledge(trim, face.len / 2, floor + lift, 1.89, 0.04, 0.051, 0.052)
    }
    if (s === 'louver') for (let i = 0; i < 9; i++) r.ledge(0x514434, u, eave + 0.1 + i * 0.106, 0.23, 0.07, 0.09, 0.05)
    else {
      shutters(l, floor + 0.56, 1.97, trim, false)
      shrub(w, 4.14, 1.53, 1.97)
    }
  } else if (s === 'slate') {
    light(l, 2.32, 3, 0.59, trim, 0.38)
    light(r, 1.31, 2, 0.59, trim, 0.38)
    foundation(w, h, y, 0xa38366, 0x594a40)
    flowers(w, 3.99, 0xdaa638)
  } else if (s === 'mint') {
    for (const dx of [-0.76, 0.76]) sash(l, x + dx, floor + 0.34, 0.92, 2.06, 1, 0.52, trim)
  } else {
    courses(l, floor, 0x655245, true)
    foundation(w, h, y, paint, 0x655245)
    sash(l, x - 0.39, floor + 0.64, 1.92, 1.67, 1, 0, trim)
    roundel(l, l.len - 0.53, floor + 1.69, 0.39, 4, 0.087)
  }
}

export function santiago45East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  // Stop the private drive and entry paving at the sidewalk.
  const h = site && { ...site, reach: site.reach - 2.75 }
  if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { style: s, paint, door, eave, recess = 0 } = h
  const floor = eave - 2.91
  const tile = ['tile', 'honey', 'addition'].includes(s) ? 0xb35335
    : ['rose', 'picket', 'ivory', 'louver'].includes(s) ? 0x815640 : 0x655e55
  const overhang = s === 'rose' || s === 'blue' || s === 'slate'
  const rooms = pairedRooms(b, lot, parts, { ...h, upperEntry: h.flight }, tile, paint, 'hip', overhang ? 0.54 : 0)
  const { w } = rooms
  let { l, r } = rooms
  if (overhang) {
    const face = projection(w, parts, w.len / 2, w.len, floor, eave, paint)
    l = panel(face, 0, face.len / 2, 0)
    r = panel(face, face.len / 2, face.len, 0)
  }
  if (s === 'addition') addition(w, parts, near, eave)
  if (['picket', 'louver', 'slate', 'mint'].includes(s)) pickets(w, parts, near, h)
  if (h.flight) {
    const entry = panel(w, 0, w.len, -recess)
    const outer = door < w.len / 2 ? -1 : 1
    avenueSteps(entry, h, floor, 3.94, recess, near, access, outer, 0x976853)
    if (near && (s === 'stone' || s === 'wine')) {
      const at = door - outer * h.width / 2
      const foot = b.at(...point(entry, at, 5.04))
      b.rod(0x89342d, entry.pt(at, floor + 0.94, 1.1), entry.pt(at, foot + 0.94, 5.04), 0.064)
      for (let j = 0; j <= 4; j++)
        b.post(0x89342d, ...entry.pt(at, floor + (foot - floor) * j / 4, 1.1 + 3.94 * j / 4), 0.95, 0.028)
    }
  }
  if (near) {
    const y = pairDrive(w, h, h.enamel, ['cream', 'wine', 'picket', 'blue', 'porch', 'slate', 'mint'].includes(s) ? 4 : 0)
    if (!h.flight) pairEntry(w, h, s === 'rose' ? 'point' : ['fan', 'rust', 'tile', 'louver'].includes(s) ? 'round' : 'bars')
    details(w, l, r, h, floor, y)
    if (s === 'corner' || s === 'stone') {
      const side = s === 'corner' ? new Wall(b, ...lot.p[0], ...lot.p[1]) : new Wall(b, ...lot.p[1], ...lot.p[2])
      if (s === 'stone') courses(side, floor, 0x655245, true)
      for (const x of [2.54, 6.24, 10.48]) sash(side, x, floor + 0.59, 1.83, 1.76, 2)
      for (const x of [3.52, 8.13]) sash(side, x, y + 1.33, 1.24, 0.91, 2)
      side.ledge(paint, side.len / 2, eave, side.len, 0.17, 0.27, 0.12)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
