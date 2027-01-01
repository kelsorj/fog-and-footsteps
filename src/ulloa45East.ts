import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, sash, shell, shrub, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, roomRoof, streetShell } from './rowHouse'
import { pairedRooms, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'ulloa' | 'siding' | 'tan' | 'grape' | 'lime' | 'spruce' | 'brass'
    | 'peach' | 'olive' | 'rose' | 'sand' | 'cocoa' | 'moss' | 'honey'
    | 'wood' | 'lavender' | 'vent' | 'cedar' | 'gray' | 'vicente'
}

const homes = new Map<string, Home>([
  ['0111679', { anchor: -9090.98, count: 4, edge: 0, style: 'ulloa', paint: 0xe8e1d6, trim: 0x443c36,
    eave: 20.04, peak: 21.46, roof: 'hip', outline: 'plain', garage: 1.94, span: 2.53, cut: 1.91, reach: 9.11,
    enamel: 0xdcd5c5, door: 2.21, width: 1.41, recess: 0 }],
  ['0086470', { anchor: -9085.58, count: 4, edge: 2, style: 'siding', paint: 0xf3ede0, trim: 0xf8f3e5,
    eave: 20.33, peak: 21.34, roof: 'hip', outline: 'plain', garage: 2.18, span: 2.53, cut: 2.35, reach: 6.77,
    enamel: 0xe3ddce, door: 5.94, width: 1.41, recess: .65, project: 'right' }],
  ['0072119', { anchor: -9100.58, count: 8, edge: 0, style: 'tan', paint: 0xa38464, trim: 0xf7edd7,
    eave: 20.37, peak: 21.58, roof: 'hip', outline: 'plain', garage: 2.08, span: 2.53, cut: 2.51, reach: 7.5,
    enamel: 0x90735c, door: 5.82, width: 1.41, recess: .78, project: 'right' }],
  ['0028778', { anchor: -9101.2, count: 12, edge: 0, style: 'grape', paint: 0x946f63, trim: 0xe6ddcf,
    eave: 20.34, peak: 21.54, roof: 'hip', outline: 'plain', garage: 2.17, span: 2.53, cut: 3.29, reach: 7.61,
    enamel: 0x6b473a, door: 5.96, width: 1.41, recess: .86, project: 'right' }],
  ['0098846', { anchor: -9102.04, count: 4, edge: 0, style: 'lime', paint: 0xc8cc9c, trim: 0x797751,
    eave: 20.46, peak: 21.14, roof: 'flat', outline: 'plain', garage: 1.92, span: 2.53, cut: 2.26, reach: 7.63,
    enamel: 0x99a476, door: 5.53, width: 1.41, recess: .82, project: 'right' }],
  ['0105335', { anchor: -9102.81, count: 4, edge: 0, style: 'spruce', paint: 0x4e655d, trim: 0xf4eedb,
    eave: 20.47, peak: 21.67, roof: 'hip', outline: 'plain', garage: 1.94, span: 2.53, cut: 2.26, reach: 7.63,
    enamel: 0x77837a, door: 5.4, width: 1.41, recess: .73, project: 'right' }],
  ['0087752', { anchor: -9104.2, count: 10, edge: 0, style: 'brass', paint: 0xe5cdaf, trim: 0xefe7d4,
    eave: 20.56, peak: 21.64, roof: 'hip', outline: 'plain', garage: 2.13, span: 2.53, cut: 1.76, reach: 7.13,
    enamel: 0xe9d9bb, door: 5.92, width: 1.41, recess: .71, end: 3, project: 'right' }],
  ['0095175', { anchor: -9089.32, count: 4, edge: 2, style: 'peach', paint: 0xecb598, trim: 0xf6ddc7,
    eave: 20.42, peak: 21.92, roof: 'hip', outline: 'plain', garage: 2.09, span: 2.53, cut: 1.26, reach: 7.65,
    enamel: 0xda9678, door: 5.89, width: 1.41, recess: .65 }],
  ['0098504', { anchor: -9105.25, count: 4, edge: 0, style: 'olive', paint: 0x66633e, trim: 0xefe2cc,
    eave: 20.33, peak: 21.72, roof: 'hip', outline: 'plain', garage: 1.98, span: 2.53, cut: 1.59, reach: 7.64,
    enamel: 0x777246, door: 5.76, width: 1.41, recess: .77, project: 'right' }],
  ['0124377', { anchor: -9104.73, count: 8, edge: 2, style: 'rose', paint: 0xd3a5a2, trim: 0xfff1e6,
    eave: 20.34, peak: 21.39, roof: 'hip', outline: 'plain', garage: 2.59, span: 2.53, cut: 1.52, reach: 8.03,
    enamel: 0xecd6c0, door: 5.85, width: 1.08, recess: .44 }],
  ['0112309', { anchor: -9092.62, count: 8, edge: 4, style: 'sand', paint: 0xc1a172, trim: 0xf6e7cf,
    eave: 20.33, peak: 21.49, roof: 'hip', outline: 'plain', garage: 2.39, span: 2.53, cut: 0.62, reach: 7.51,
    enamel: 0xedd4ac, door: 6.39, width: 1.08, recess: .5 }],
  ['0122452', { anchor: -9107.36, count: 6, edge: 0, style: 'cocoa', paint: 0x785447, trim: 0xe9dfd2,
    eave: 20.29, peak: 22.38, roof: 'gable', outline: 'plain', garage: 2.84, span: 2.53, cut: 2.23, reach: 7.96,
    enamel: 0x976d4d, door: 6.77, width: 1.08, recess: .56 }],
  ['0121767', { anchor: -9107.07, count: 8, edge: 2, style: 'moss', paint: 0x827854, trim: 0xf8f1e1,
    eave: 20.18, peak: 21.27, roof: 'hip', outline: 'plain', garage: 2.73, span: 2.53, cut: 1.78, reach: 7.98,
    enamel: 0x756347, door: 5.84, width: 1.08, recess: .46 }],
  ['0118724', { anchor: -9108.79, count: 6, edge: 0, style: 'honey', paint: 0xdbb67b, trim: 0xeee4d3,
    eave: 20.15, peak: 20.75, roof: 'flat', outline: 'plain', garage: 2.74, span: 2.53, cut: 2.13, reach: 8.06,
    enamel: 0xd1ae79, door: 6.88, width: 1.08, recess: .58 }],
  ['0076415', { anchor: -9110.38, count: 10, edge: 0, style: 'wood', paint: 0xb6854c, trim: 0x533b28,
    eave: 20.03, peak: 21.25, roof: 'hip', outline: 'plain', garage: 2.58, span: 2.53, cut: 2.2, reach: 7.29,
    enamel: 0xc79768, door: 6.75, width: 1.08, recess: .53 }],
  ['0120110', { anchor: -9109.31, count: 8, edge: 2, style: 'lavender', paint: 0xb0bfd6, trim: 0xf8f5eb,
    eave: 19.96, peak: 21.31, roof: 'hip', outline: 'plain', garage: 2.85, span: 2.53, cut: 2.16, reach: 8,
    enamel: 0xadc1d5, door: 6.3, width: 1.08, recess: .64 }],
  ['0120087', { anchor: -9111.11, count: 6, edge: 0, style: 'vent', paint: 0xd5c5af, trim: 0xd4c2a7,
    eave: 19.96, peak: 20.67, roof: 'flat', outline: 'plain', garage: 2.59, span: 2.53, cut: 2.13, reach: 8.11,
    enamel: 0xdcc6af, door: 6.87, width: 1.08, recess: .53 }],
  ['0122754', { anchor: -9111.99, count: 6, edge: 0, style: 'cedar', paint: 0x725636, trim: 0xf8f3e8,
    eave: 19.86, peak: 21.15, roof: 'hip', outline: 'plain', garage: 2.96, span: 2.53, cut: 2.4, reach: 8.01,
    enamel: 0xece3d3, door: 6.83, width: 1.08, recess: .54 }],
  ['0120860', { anchor: -9113.48, count: 8, edge: 7, style: 'gray', paint: 0xababa6, trim: 0xece3d6,
    eave: 19.82, peak: 21.33, roof: 'hip', outline: 'plain', garage: 2.85, span: 2.53, cut: 1.82, reach: 7.98,
    enamel: 0xe4d5c8, door: 6.14, width: 1.08, recess: .66 }],
  ['0153069', { anchor: -9109.33, count: 4, edge: 3, style: 'vicente', paint: 0xccceca, trim: 0x414d4e,
    eave: 19.58, peak: 20.13, roof: 'flat', outline: 'plain', garage: 5.93, span: 2.53, cut: 6.05, reach: 8.31,
    enamel: 0x627777, door: 1.91, width: 1.48, recess: .58 }],
])

export const ulloa45EastSite = (id: string) => homes.has(id)

function siding(w: Wall, base: number, top: number, color: number, step = 0.19) {
  for (let y = base; y < top; y += step) w.face('flat', color, 0, y, w.len, 0.018, 0.014)
}

function boards(w: Wall, parts: Part[], left: number, right: number, paint: number, near: boolean) {
  const middle = (left + right) / 2
  const base = w.b.at(...point(w, middle, 3.68))
  block(w, parts, middle, right - left, 3.68, 0.119, base - 0.39, base + 1.89, paint)
  if (!near) return
  w.ledge(paint, middle, base + 1.9, right - left, 0.079, 0.22, 3.62)
  for (let u = left; u < right; u += 1.54) w.ledge(paint, u, base + 0.94, 0.08, 1.96, 0.14, 3.69)
}

// The long returns face 45th. The curb cuts and garage doors face the
// cross streets. Only the northern house has a gate on the avenue.
function corner(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style, eave, peak, trim, paint, garage, door } = h
  const level = eave - 2.86
  if (style === 'vicente') {
    const w = streetShell(b, lot, parts, h)
    const side = new Wall(b, ...lot.p[2], ...lot.p[3])
    block(w, parts, door, h.width + 0.16, 0.027, 0.75, level - 0.27, eave, paint)
    block(w, parts, w.len / 2, w.len, 0.029, 1.18, eave, peak, paint)
    block(w, parts, 1.27, 2.54, 0.029, 1.18, peak, peak + 0.16, paint)
    block(side, parts, side.len / 2, side.len, 0.023, 0.52, eave, peak, paint)
    boards(side, parts, -8.7, 1.9, 0x756851, near)
    if (!near) return
    for (let x = -8; x < 2; x += 0.89) shrub(side, x, 3.35, 2.45 + 0.36 * Math.cos(2.2 * x))
    for (const x of [5.4, 6.23, 7.06, 7.89, 8.72, 9.55]) shrub(side, x, 1.6, 1.94)
    const y = pairDrive(w, h, h.enamel, 3)
    pairEntry(w, h, 'bars')
    for (const wall of [w, side]) {
      wall.ledge(h.enamel, wall.len / 2, level, wall.len, 0.13, 0.15, 0.066)
      wall.ledge(h.enamel, wall.len / 2, eave - 0.13, wall.len, 0.11, 0.14, 0.066)
      for (let row = 0; row < 4; row++)
        wall.face('flat', 0x818e8d, 0, eave + row * 0.15, wall.len, 0.022, 0.046)
    }
    for (const x of [1.08, 5.83]) sash(side, x, level + 0.7, 1.52, 1.88, 2, 0.44, trim)
    sash(w, 1.12, level + 0.59, 2.04, 2.05, 2, 0.43, trim)
    sash(w, 5.37, level + 0.58, 2.13, 2.03, 3, 0, trim)
    for (const x of [4.41, 7.46]) {
      w.ledge(iron, x, y + 1.86, 0.13, 0.27, 0.12, 0.065)
      w.ledge(ivory, x, y + 1.88, 0.11, 0.17, 0.12, 0.105)
    }
    for (const x of [0.38, 3.47]) {
      w.ledge(0xa46248, x, y + 0.06, 1.23, 0.14, 1.51, 0.88)
      if (x < 1) shrub(w, x, 0.96, 1.99)
      else for (const i of [0, 1, 2])
        b.solid('crown', [0x884830, 0x985737, 0x783928][i], ...w.pt(x + (i - 1) * 0.21, y + 0.84, 0.97), 0.83, 1.75 - i * 0.13, 1.03)
    }
    return
  }

  shell(b, parts, lot.p, lot.base - 1, eave, paint)
  const w = new Wall(b, ...lot.p[0], ...lot.p[1]), side = new Wall(b, ...lot.p[1], ...lot.p[2])
  const roof = panel(side, -0.61, side.len, 0.55)
  roomRoof(roof, parts, h, 'hip', 0x835b3c, peak, w.len + 0.75)
  const bay = panel(w, w.len - 3.55, w.len + 0.45, 0.53)
  block(w, parts, w.len - 1.55, 4, 0.53, 1.34, level, eave, paint)
  const end = new Wall(b, ...point(w, w.len + 0.45, 0.53), ...point(w, w.len + 0.45, -0.79))
  boards(side, parts, 6.14, 12.39, 0x43372d, near)
  boards(side, parts, 12.39, 18.71, 0xd4d0c9, near)
  if (!near) return
  pairDrive(w, h, h.enamel, 0)
  pairEntry(side, { ...h, reach: 7.34 }, 'round')
  for (const wall of [w, side, bay, end]) siding(wall, wall === bay || wall === end ? level : level - 2.92, eave, 0xa59687)
  sash(w, garage, level + 0.56, 2.12, 1.86, 2, 0, trim)
  sash(bay, 2, level + 0.36, 3.12, 2.23, 3, 0.43, trim)
  sash(end, end.len / 2, level + 0.37, 1.04, 2.22, 1, 0.44, trim)
  sash(side, 1.95, level + 0.38, 2.23, 2.21, 2, 0.43, trim)
  for (const x of [7.7, 13.77]) sash(side, x, level + 0.49, 1.19, 1.82, 1, 0, trim)
  sash(side, 10.11, level - 2.26, 1.06, 1.37, 1, 0, trim)
  for (const u of [0.48, 3.97, 4.65]) shrub(side, u, 1.07, 0.86)
}

// Paired upper rooms with a shallower bay on the entry side.
function paired(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, eave, paint, trim, garage } = h
  const tile = s === 'spruce' || s === 'brass' || s === 'tan' ? 0x807967 : s === 'peach' ? 0xb87d4b : 0x935334
  const { w, l, r } = pairedRooms(b, lot, parts, h, tile, paint, 'hip')
  if (s === 'lime') block(l, parts, l.len / 2, l.len, 0.013, 1.07, h.peak - 0.3, h.peak + 0.22, paint)
  if (!near) return
  const level = eave - 2.9
  const y = pairDrive(w, h, h.enamel, s === 'lime' || s === 'peach' || s === 'olive' ? 3 : 0)
  pairEntry(w, h, s === 'tan' || s === 'spruce' || s === 'olive' ? 'round' : 'bars')
  if (s === 'peach' || s === 'siding') {
    for (const f of [w, r]) siding(f, level, eave, s === 'peach' ? 0xb16d4a : 0xb9ad96, 0.15)
    siding(panel(w, 0, garage - 1.31, 0), y, level, 0xb49b82, 0.15)
  }
  const rail = s === 'grape' || s === 'brass' || s === 'olive'
  sash(l, l.len / 2, level + (rail ? 0.13 : 0.51), 2.25, rail ? 2.31 : 1.92,
    s === 'lime' || s === 'brass' ? 2 : 3, s === 'peach' || s === 'grape' ? 1.54 : s === 'lime' || s === 'siding' ? 0.44 : 0, trim)
  if (rail) balcony(l, 2.89, level + 0.14, s === 'brass' ? 0xbb985b : iron, s !== 'brass')
  const narrow = s === 'tan' || s === 'peach'
  sash(r, r.len / 2, level + (s === 'lime' ? 1.08 : 0.61), narrow ? 1.1 : s === 'lime' ? 2.23 : 1.58,
    s === 'lime' ? 1.29 : 1.81, narrow ? 1 : s === 'lime' ? 3 : 2, 0, trim)
  if (s === 'siding' || s === 'brass' || s === 'tan') {
    const f = s === 'siding' ? l : r, span = s === 'tan' ? 1.1 : s === 'brass' ? 1.58 : 2.25
    const y0 = level + (f === l ? 0.51 : 0.61)
    for (let j = 1; j < 5; j++) f.face('flat', trim, f.len / 2 - span / 2, y0 + j * 0.36, span, 0.027, 0.063)
    for (const sign of [-1, 1]) f.face('flat', trim, f.len / 2 + sign * span / 6, y0, 0.022, 1.81, 0.063)
  }
  if (s === 'grape' || s === 'olive') {
    r.ledge(iron, r.len / 2, level + 0.53, 1.95, 0.14, 0.3, 0.14)
    for (const dx of [-0.75, 0.75]) r.ledge(iron, r.len / 2 + dx, level + 0.4, 0.14, 0.22, 0.28, 0.14)
  }
  if (s === 'lime') {
    for (const f of [l, r]) {
      f.ledge(trim, f.len / 2, h.peak - (f === r ? 0.16 : -0.13), f.len, 0.091, 0.25, 0.11)
      f.ledge(0xeee8cb, f.len / 2, eave - 0.28, 2.63, 0.083, 0.29, 0.14)
    }
  }
  if (s === 'spruce' || s === 'lime') {
    for (const x of [3.72, w.len - 0.47]) shrub(w, x, 1.54, 2.4)
    if (s === 'lime') for (const u of [3.35, 4.07, 6.73]) {
      shrub(w, u, 2.45, 1.68)
      for (const dy of [1.25, 1.49]) b.solid('crown', 0xdba738, ...w.pt(u + dy - 1.3, y + dy, 2.78), 0.26, 0.2, 0.23)
    }
  }
  if (s === 'brass' || s === 'grape' || s === 'olive') {
    for (const x of [0.44, 3.56]) {
      w.ledge(iron, x, y + 1.93, 0.14, 0.32, 0.16, 0.08)
      w.ledge(0xd0b77c, x, y + 1.99, 0.12, 0.14, 0.13, 0.12)
    }
  }
}

// The smaller houses have a gate in the gap to the right of the
// chimney-fronted room. Keep the setback independent of the garage.
function single(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, paint, trim, eave, peak, garage, door, width, recess = 0 } = h
  const w = streetShell(b, lot, parts, h, 0), level = eave - 2.88
  const tile = s === 'moss' || s === 'lavender' ? 0x915334 : s === 'gray' ? 0x72704f : 0x7e7463
  const wood = s === 'wood', top = eave + (s === 'cocoa' ? 2.19 : s === 'lavender' ? 2.08 : 1.81)
  const front = wood ? panel(w, 0, w.len, 0.84) : w
  roomRoof(front, parts, h, h.roof, tile, peak, wood ? 5.42 : 4.69)
  const stack = s === 'cedar' ? 0x63492e : paint
  block(w, parts, 0.58, 1.08, 0.14, 1.15, s === 'cedar' ? level : level - 0.14, top, stack)
  const y = b.at(...point(w, door, -recess))
  const arch = s === 'wood' || s === 'lavender' || s === 'gray'
  block(w, parts, door, width + 0.14, -recess, 0.17, y - 0.36, y + (arch ? 2.98 : 2.46), arch ? paint : iron)
  if (!near) return
  const floor = pairDrive(w, h, h.enamel, wood ? 0 : s === 'lavender' || s === 'gray' ? 3 : 2)
  pairEntry(w, h, arch ? 'round' : s === 'sand' ? 'cross' : 'bars')
  const cap = s === 'cedar' || s === 'lavender' ? ivory : s === 'cocoa' || s === 'moss' ? iron : paint
  for (const dy of [0.09, 0.29]) w.ledge(cap, 0.58, top - dy, 1.19, 0.13, 1.21, -0.4)
  w.ledge(iron, 0.58, top + 0.15, 0.31, 0.27, 0.31, -0.41)
  w.ledge(0x8e8883, 0.58, top + 0.32, 0.57, 0.082, 0.51, -0.41)
  const x = w.len * 0.59, double = s === 'gray' || s === 'lavender' || s === 'cocoa' || wood
  const rail = s === 'rose' || s === 'moss' || (double && s !== 'cocoa')
  if (double) {
    for (const dx of [-0.83, 0.83]) sash(w, x + dx, level + (rail ? 0.21 : 0.52), 1.08, rail ? 2.25 : 1.89,
      wood ? 2 : 1, wood ? 1.45 : s === 'cocoa' ? 0.36 : 0, trim)
  } else {
    const center = s === 'vent' ? 4.5 : x
    sash(w, center, level + (rail ? 0.18 : 0.62), s === 'vent' ? 1.96 : 2.69, rail ? 2.28 : 1.86,
      s === 'vent' || s === 'moss' ? 2 : 3, s === 'cedar' || s === 'vent' ? 0.44 : s === 'rose' ? 1.77 : 0, trim)
  }
  if (rail) {
    const length = double ? 4.31 : 3.62, color = wood ? 0x523b29 : s === 'moss' ? iron : ivory
    balcony(panel(w, x - length / 2, x + length / 2, wood ? 0.19 : 0.038), length, level + 0.17, color, s === 'moss')
    if (wood) for (const dx of [-1.99, 1.99]) {
      w.ledge(color, x + dx, level + 1.45, 0.097, 2.9, 0.098, 0.69)
      w.ledge(color, x + dx, level - 0.016, 0.16, 0.18, 0.87, 0.37)
    }
  }
  if (s === 'vent') roundel(w, 1.87, level + 1.87, 0.35, 12, 0.065)
  if (s === 'cedar') {
    for (const f of [panel(w, 0.04, 1.12, 0.14), panel(w, 1.13, w.len, 0)]) {
      const base = f.len < 2 ? level : floor
      for (let j = 0; base + j * 0.17 < (f.len < 2 ? top - 0.34 : eave); j++) {
        const y0 = base + j * 0.17
        for (let u = (j % 2) * 0.12; u < f.len; u += 0.24) {
          if (base === floor && y0 < floor + 2.38 && Math.abs(u + 1.23 - garage) < 1.44) continue
          f.face('flat', (j + Math.floor(u * 4)) % 3 ? 0x826446 : 0x785635, u, y0, Math.min(0.225, f.len - u), 0.155, 0.018)
        }
      }
    }
  }
  if (s === 'moss') {
    for (const u of [0.39, 0.78]) w.ledge(iron, u, eave, 0.073, 2.76, 0.057, 0.162)
    for (const u of [0.67, 4.58]) shrub(w, u, 2.16, 0.94)
  }
  if (s === 'sand' || s === 'honey') {
    w.ledge(trim, x, level + 2.64, 3, 0.12, 0.32, 0.14)
    if (s === 'sand') sash(w, w.len - 0.46, level + 0.58, 0.53, 1.96, 1, 0.32, trim)
  }
}

export function ulloa45East(b: Batch, lot: Building, near: boolean) {
  const site = homes.get(lot.id)
  // Exclude sidewalk width from the private approach to 45th Avenue.
  const h = site && { ...site, reach: site.reach - 2.85 }
  if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
  const parts: Part[] = []
  if (h.style === 'ulloa' || h.style === 'vicente') corner(b, lot, parts, h, near)
  else if (h.project || h.style === 'peach') paired(b, lot, parts, h, near)
  else single(b, lot, parts, h, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
