import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, roomRoof } from './rowHouse'
import { fanlights, meshFence, pairedCap, pairedRooms, pairDrive, pairEntry, quoins, type PairHouse } from './avenuePair'
import { pickets } from './escondido'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'orange' | 'twin' | 'yellow' | 'olive' | 'peach' | 'vent' | 'green' | 'teal'
    | 'pistachio' | 'gray' | 'balcony' | 'linen' | 'clay' | 'roses' | 'cocoa' | 'mint'
    | 'stone' | 'pink' | 'blue' | 'round' | 'ivory' | 'schist' | 'cream' | 'wawona'
}

// The last parcel is indexed on Wawona. Its gate and garage face 44th,
// as do both pairs of garage doors opposite the short Juliet railing.
const homes = new Map<string, Home>([
  ['0146777', { anchor: -9049.52, count: 4, edge: 0, outline: 'plain', style: 'orange', trim: 0x92252c,
    paint: 0xbf673f, roof: 'flat', eave: 21.51, peak: 22.31, door: 6.11, garage: 2.01, cut: 3.09, reach: 6.46,
    enamel: 0x95272c, span: 2.61, width: 1.4, recess: 0.64 }],
  ['0148382', { anchor: -9050.41, count: 4, edge: 0, outline: 'plain', style: 'twin', trim: 0x47474a,
    paint: 0xe1e0dc, roof: 'slope', eave: 21.79, peak: 22.63, door: 1.67, garage: 5.76, cut: 6.51, reach: 6.48,
    enamel: 0xecece8, span: 2.52, width: 1.4, recess: 0.72 }],
  ['0147155', { anchor: -9051.12, count: 4, edge: 0, outline: 'plain', style: 'yellow', trim: 0xeeece8,
    paint: 0xe9c644, roof: 'slope', eave: 21.96, peak: 22.77, door: 1.65, garage: 5.74, cut: 6.96, reach: 6.49,
    enamel: 0xd3cdbc, span: 2.49, width: 1.4, recess: 0.71 }],
  ['0143524', { anchor: -9051.73, count: 4, edge: 0, outline: 'plain', style: 'olive', trim: 0x3b3a36,
    paint: 0x909386, roof: 'flat', eave: 22.13, peak: 23.01, door: 1.96, garage: 5.74, cut: 7.07, reach: 6.39,
    enamel: 0x4c4844, span: 2.57, width: 1.4, recess: 0.68 }],
  ['0134775', { anchor: -9055.5, count: 4, edge: 0, outline: 'plain', style: 'peach', trim: 0xf7f2ec,
    paint: 0xe2d3c2, roof: 'flat', eave: 22.53, peak: 23.19, door: 1.81, garage: 5.67, cut: 6.69, reach: 9.27,
    enamel: 0xe8e1d8, span: 2.61, width: 1.4, recess: 0.72 }],
  ['0132932', { anchor: -9056.32, count: 4, edge: 0, outline: 'plain', style: 'vent', trim: 0xf1eeeb,
    paint: 0xe3ded4, roof: 'gable', eave: 22.51, peak: 23.92, door: 1.86, garage: 5.81, cut: 6.55, reach: 9.28,
    enamel: 0xe7e3da, span: 2.57, width: 1.4, recess: 0.69 }],
  ['0118593', { anchor: -9057.1, count: 8, edge: 0, outline: 'plain', style: 'green', trim: 0xececea,
    paint: 0x66746d, roof: 'gable', eave: 22.62, peak: 24.11, door: 1.67, garage: 5.66, cut: 6.74, reach: 9.42,
    enamel: 0x657168, span: 2.61, width: 1.4, recess: 0.78 }],
  ['0138403', { anchor: -9057.86, count: 4, edge: 0, outline: 'plain', style: 'teal', trim: 0x5c969a,
    paint: 0xe8e8e7, roof: 'flat', eave: 22.71, peak: 23.68, door: 1.82, garage: 5.56, cut: 6.29, reach: 9.43,
    enamel: 0x569197, span: 2.55, width: 1.4, recess: 0.81 }],
  ['0132979', { anchor: -9058.77, count: 4, edge: 0, outline: 'plain', style: 'pistachio', trim: 0xd4d6ce,
    paint: 0xa2b4a7, roof: 'flat', eave: 22.78, peak: 23.81, door: 1.81, garage: 5.79, cut: 7.44, reach: 9.22,
    enamel: 0x8c9c93, span: 2.52, width: 1.4, recess: 0.79 }],
  ['0091631', { anchor: -9059.47, count: 4, edge: 0, outline: 'plain', style: 'gray', trim: 0xdcdfe3,
    paint: 0x858fa2, roof: 'gable', eave: 22.51, peak: 23.91, door: 5.83, garage: 1.81, cut: 4.73, reach: 9.07,
    enamel: 0xa9aaac, span: 2.58, width: 1.4, recess: 0.55 }],
  ['0095782', { anchor: -9060.2, count: 4, edge: 0, outline: 'plain', style: 'balcony', trim: 0xe8e4de,
    paint: 0x879aae, roof: 'hip', eave: 22.59, peak: 23.79, door: 5.9, garage: 1.81, cut: 3.91, reach: 9.09,
    enamel: 0x45516a, span: 2.63, width: 1.4, recess: 0.94 }],
  ['0066922', { anchor: -9060.55, count: 4, edge: 0, outline: 'plain', style: 'linen', trim: 0x464641,
    paint: 0xb1b68f, roof: 'flat', eave: 22.83, peak: 23.32, door: 1.01, garage: 3.47, cut: 3.64, reach: 8.91,
    enamel: 0xc5bf98, span: 2.41, width: 1.4, recess: 0.62 }],
  ['0068895', { anchor: -9078.55, count: 4, edge: 2, outline: 'plain', style: 'clay', trim: 0x704239,
    paint: 0xc2b298, roof: 'flat', eave: 22.84, peak: 23.39, door: 1.13, garage: 3.47, cut: 3.48, reach: 8.94,
    enamel: 0x784337, span: 2.41, width: 1.4, recess: 0.68 }],
  ['0092654', { anchor: -9062.34, count: 4, edge: 0, outline: 'plain', style: 'roses', trim: 0xe5e6e1,
    paint: 0xa6b199, roof: 'hip', eave: 22.89, peak: 24.12, door: 5.91, garage: 1.84, cut: 4.45, reach: 8.94,
    enamel: 0x626362, span: 2.51, width: 1.4, recess: 0.91 }],
  ['0083159', { anchor: -9063.28, count: 4, edge: 0, outline: 'plain', style: 'cocoa', trim: 0x6f4944,
    paint: 0xb18781, roof: 'hip', eave: 22.94, peak: 24, door: 5.71, garage: 1.91, cut: 4.33, reach: 9.01,
    enamel: 0x75433d, span: 2.54, width: 1.4, recess: 0.94 }],
  ['0101524', { anchor: -9063.98, count: 4, edge: 0, outline: 'plain', style: 'mint', trim: 0xeff1e9,
    paint: 0xacd6b0, roof: 'flat', eave: 22.91, peak: 23.89, door: 5.81, garage: 1.79, cut: 4.31, reach: 9.02,
    enamel: 0x8da59b, span: 2.57, width: 1.4, recess: 0.69 }],
  ['0088330', { anchor: -9064.82, count: 4, edge: 0, outline: 'plain', style: 'stone', trim: 0x938574,
    paint: 0xc0b5a1, roof: 'hip', eave: 23.05, peak: 24.32, door: 5.92, garage: 1.9, cut: 4.07, reach: 9.03,
    enamel: 0xa59887, span: 2.51, width: 1.4, recess: 0.81 }],
  ['0096284', { anchor: -9065.69, count: 4, edge: 0, outline: 'plain', style: 'pink', trim: 0xe8e5e4,
    paint: 0xcf8387, roof: 'gable', eave: 23.1, peak: 24.4, door: 5.87, garage: 1.81, cut: 3.64, reach: 9.09,
    enamel: 0xe7e4de, span: 2.49, width: 1.4, recess: 0.76 }],
  ['0092936', { anchor: -9066.38, count: 4, edge: 0, outline: 'plain', style: 'blue', trim: 0x3b4662,
    paint: 0x909fba, roof: 'hip', eave: 23.14, peak: 24.42, door: 5.88, garage: 1.89, cut: 3.31, reach: 9.12,
    enamel: 0x38435f, span: 2.53, width: 1.4, recess: 0.79 }],
  ['0078220', { anchor: -9065.91, count: 4, edge: 0, outline: 'plain', style: 'round', trim: 0x524e43,
    paint: 0xcdbd83, roof: 'gable', eave: 23.11, peak: 24.29, door: 1.87, garage: 5.83, cut: 6.3, reach: 8.42,
    enamel: 0x596555, span: 2.59, width: 1.4, recess: 0.87 }],
  ['0080709', { anchor: -9066.9, count: 4, edge: 0, outline: 'plain', style: 'ivory', trim: 0xe6e4df,
    paint: 0xdedcd1, roof: 'flat', eave: 23.12, peak: 23.51, door: 1.94, garage: 5.71, cut: 7.07, reach: 8.09,
    enamel: 0xf1eee9, span: 2.54, width: 1.4, recess: 0.79 }],
  ['0055368', { anchor: -9067.7, count: 4, edge: 0, outline: 'plain', style: 'schist', trim: 0x63574f,
    paint: 0xb3977d, roof: 'hip', eave: 23.07, peak: 24.25, door: 1.96, garage: 5.81, cut: 7.03, reach: 8.26,
    enamel: 0xb3a99a, span: 2.52, width: 1.4, recess: 0.74 }],
  ['0148651', { anchor: -9068.66, count: 4, edge: 0, outline: 'plain', style: 'cream', trim: 0xeeece6,
    paint: 0xdedcd3, roof: 'slope', eave: 22.94, peak: 24.12, door: 1.76, garage: 5.83, cut: 7.33, reach: 8.31,
    enamel: 0xe3e1db, span: 2.56, width: 1.4, recess: 0.87 }],
  ['0147026', { anchor: -9079.36, count: 4, edge: 2, outline: 'plain', style: 'wawona', trim: 0x8b8fa8,
    paint: 0xd9d6a2, roof: 'flat', eave: 22.77, peak: 23.41, door: 1.86, garage: 5.75, cut: 6.73, reach: 8.24,
    enamel: 0xe8dfb2, span: 2.56, width: 1.4, recess: 0.78 }],
])

export const vicente44WestSite = (id: string) => homes.has(id)

function corner(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { eave, paint, trim, peak } = h
  const orange = h.style === 'orange'
  const side = new Wall(w.b, ...lot.p[1], ...lot.p[2])
  const y = eave - 2.91
  const front = panel(w, 0, w.len, h.reach - 0.29)
  if (orange) {
    // Leave the yard gate open between the garage and the corner boards.
    const x = w.len - 0.08
    const cap = 0x8b3232
    pickets(panel(front, 6.89, x, 0), parts, near, cap)
    pickets(panel(front, 3.89, 5.39, 0), parts, near, cap)
    pickets(new Wall(w.b, ...point(front, x, 0), ...point(w, x, 0)), parts, near, cap)
    pickets(panel(side, 0, side.len, 0.14), parts, near, cap)
    block(w, parts, w.len * 0.77, w.len * 0.46, 0.07, 0.51, peak, peak + 0.23, trim)
    w.ledge(trim, w.len / 2, peak - 0.13, w.len, 0.26, 0.12, 0.05)
    side.ledge(trim, side.len / 2, peak - 0.13, side.len, 0.26, 0.12, 0.05)
  } else {
    meshFence(new Wall(w.b, ...point(w, 0.03, 0), ...point(front, 0.03, 0)), parts, near, 0x8d8983)
    block(side, parts, side.len / 2, side.len, 0.016, 0.36, eave, peak, paint)
    block(w, parts, 1.23, 2.46, 0.06, 0.56, peak, peak + 0.21, paint)
    for (const f of [w, side]) {
      for (const dy of [0.04, 0.22, 0.37]) f.ledge(trim, f.len / 2, peak - dy, f.len, 0.083, 0.16, 0.07)
      f.ledge(trim, f.len / 2, y, f.len, 0.14, 0.18, 0.08)
    }
  }
  if (!near) return
  const x = orange ? 1.21 : side.len - 1.11
  windowPane(side, x, y + 0.66, 1.64, 1.59, 2, 0.072, trim)
  if (orange) {
    for (const u of [side.len * 0.51, side.len * 0.81]) windowPane(side, u, y + 0.81, 0.79, 1.44, 1, 0.072, trim)
    windowPane(side, x, y - 1.99, 1.72, 1.19, 3, 0.071, trim)
    for (let j = 0; j < 20; j++) side.ledge(trim, side.len / 2, y - 2.02 + j * 0.24, side.len, 0.024, 0.05, 0.015)
  } else {
    windowPane(side, 1.89, y + 0.69, 1.31, 1.46, 2, 0.062, ivory)
    windowPane(side, 2.1, y - 1.87, 2.08, 1.12, 3, 0.062, ivory)
  }
}

// Shallow stone courses stop at the jambs of the recessed entrances.
function stonework(f: Wall, x: number, end: number, base: number, top: number, color: number) {
  const width = end - x
  f.face('flat', color, x, base, width, top - base, 0.016)
  for (let j = 1; base + j * 0.166 < top; j++) {
    const y = base + j * 0.166
    f.ledge(0x8e8174, x + width / 2, y, width, 0.012, 0.019, 0.021)
    for (let u = x + 0.21 + j % 3 * 0.24; u < end; u += 0.77)
      f.ledge(0x8e8174, u, y - 0.081, 0.012, 0.164, 0.019, 0.021)
  }
}

export function vicente44West(b: Batch, lot: Building, near: boolean) {
  const h = homes.get(lot.id)
  if (!h || h.count !== lot.p.length || h.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  const { style: s, eave, peak, paint, door, garage, trim, enamel } = h
  const double = s === 'linen' || s === 'clay'
  const end = s === 'orange' || s === 'wawona'
  const flush = end || double || s === 'olive' || s === 'twin' || s === 'yellow' || s === 'mint'
  const left = s === 'round' || s === 'ivory' || s === 'schist' || s === 'cream'
  const tile = s === 'stone' || s === 'twin' || s === 'balcony' ? 0x785c4e : s === 'cream' ? 0x683d37 : 0x4c4d4e
  const y = eave - 2.91
  const { w, l, r } = s === 'teal' ? pairedCap(b, lot, parts, h, tile) : pairedRooms(b, lot, parts, {
    ...h, project: flush ? undefined : left ? 'left' : 'right', roof: s === 'cream' ? 'hip' : h.roof,
    frontHip: s === 'cream' || s === 'roses' || s === 'schist' || s === 'balcony',
  }, tile, paint, s === 'round' || s === 'vent' || s === 'green' || s === 'pink' ? 'slope' : 'hip', 0.65)

  const main = left ? l : r
  if (end) corner(w, lot, parts, h, near)
  if (s === 'peach' || s === 'pistachio')
    for (const x of [0.24, r.len - 0.24]) block(r, parts, x, 0.46, 0.14, 0.5, y, peak + 0.14, s === 'peach' ? trim : paint)
  if (s === 'olive' || s === 'ivory') block(l, parts, l.len / 2, l.len, 0.07, 0.57, peak, peak + 0.34, paint)
  if (s === 'teal') r.ledge(trim, r.len / 2, peak, r.len + 0.09, 0.16, 0.24, 0.08)
  if (s === 'twin') {
    for (const x of [2.04, 5.71])
      roomRoof(panel(w, x - 0.73, x + 0.73, 0.47), parts, h, 'gable', tile, eave + 0.59, 1.89)
  }
  if (s === 'schist') {
    block(w, parts, 4.35, 0.72, -0.2, 0.93, eave, peak + 0.46, paint)
    block(w, parts, 4.35, 0.81, -0.15, 1.03, peak + 0.46, peak + 0.56, trim)
  }
  if (near) {
    const round = s === 'cream' || s === 'round' || s === 'teal' || s === 'vent' || s === 'stone' || s === 'twin'
    // Preserve the original lot depth for fences and gate placement.
    // Only private paving ends at the inner edge of the sidewalk.
    const paving = { ...h, reach: h.reach - 2.65 }
    const gate = pairEntry(w, paving, round ? 'round' : s === 'yellow' || s === 'blue' || s === 'olive' || s === 'mint' ? 'cross' : 'bars')
    const panels = s === 'blue' || s === 'balcony' || s === 'roses' ? 0xafb7c5 : s === 'round' ? paint
      : s === 'clay' || s === 'cocoa' ? 0xc7ad99 : s === 'pistachio' ? 0xa4b3a7 : enamel
    const glazed = s === 'green' || s === 'balcony' || s === 'linen' || s === 'roses' ||
      s === 'blue' || s === 'mint' || s === 'schist' || s === 'wawona'
    const grade = pairDrive(w, paving, panels, glazed ? 2 : 0, 0xb1a699, s === 'twin' || s === 'round' || s === 'ivory' ? 3 : 2)
    if (double) pairDrive(w, { ...paving, garage: 6.19, cut: 6.19 }, panels, glazed ? 2 : 0)
    if (s === 'orange') {
      const center = r.len / 2
      for (const lift of [0.73, 1.26]) r.ledge(iron, center, y + lift, 1.95, 0.037, 0.05, 0.26)
      for (let j = -5; j <= 5; j++) r.ledge(iron, center + j * 0.19, y + 1, 0.026, 0.56, 0.04, 0.26)
    }
    if (s === 'twin' || s === 'orange') fanlights(w, h, grade, s === 'twin' ? 3 : 2)
    if (s === 'yellow') for (const dx of [-0.93, 0.93])
      w.ledge(iron, garage + dx, grade + 1.85, 0.39, 0.21, 0.06, 0.17)
    if (s === 'stone' || s === 'schist' || s === 'gray' || s === 'orange' || s === 'blue') {
      const top = s === 'orange' ? gate + 0.84 : y
      const base = Math.min(gate, grade) - 0.31
      const ground = s === 'gray' || s === 'blue' ? 0x777373 : s === 'orange' ? 0xc19e7b : paint
      stonework(w, 0, door - 0.71, base, top, ground)
      stonework(w, door + 0.71, w.len, base, top, ground)
      if (s === 'stone' || s === 'schist') {
        for (const f of [l, r]) stonework(f, 0, f.len, y, eave, paint)
        if (s === 'stone') panel(w, 0, w.len, -h.recess).ledge(0x925d3d, door, gate + 1.04, 1.32, 2.11, 0.06, 0.21)
      }
    }
    if (s === 'linen' || s === 'yellow' || s === 'blue') {
      const seam = s === 'yellow' ? 0xb2943d : s === 'blue' ? 0x697990 : 0x8d906d
      for (const f of [l, r]) for (let x = 0.12; x < f.len; x += s === 'linen' ? 0.12 : 0.34)
        f.ledge(seam, x, y + 1.46, 0.018, 2.89, 0.053, 0.017)
      if (s === 'linen') w.ledge(trim, w.len / 2, peak, w.len + 0.28, 0.13, 0.63, 0.24)
    }
    if (s === 'olive' || s === 'orange' || s === 'gray' || s === 'twin') {
      const seam = s === 'orange' ? 0x973b27 : s === 'gray' ? 0x667287 : s === 'olive' ? 0x626558 : 0xbdbbb6
      for (const f of [l, r]) for (let i = 1; i <= 13; i++)
        f.ledge(seam, f.len / 2, y + i * 0.21, f.len, 0.021, 0.046, 0.019)
      if (s === 'orange' || s === 'olive') for (const [a, c] of [[0, door - 0.73], [door + 0.73, w.len]])
        for (let j = 0; j < (s === 'orange' ? 10 : 14); j++)
          w.ledge(seam, (a + c) / 2, y - j * 0.21, c - a, 0.022, 0.042, 0.016)
    }
    if (s === 'pink' || s === 'cocoa' || s === 'cream') quoins(main, y, s === 'cocoa' ? trim : paint)
    if (s === 'green' || s === 'round') roundel(main, main.len / 2, eave + 0.47, 0.26, 12, 0.17)
    if (s === 'pink' || s === 'vent') for (let i = 0; i < 6; i++)
      r.ledge(s === 'pink' ? ivory : iron, r.len / 2, eave + 0.34 + i * 0.067, 0.33, 0.044, 0.079, 0.16)
    if (s === 'vent' || s === 'green' || s === 'cream' || s === 'teal') for (const u of [0.41, main.len - 0.41]) {
      main.ledge(s === 'teal' ? trim : paint, u, y - 0.12, 0.39, 0.26, 0.61, -0.25)
      main.ledge(trim, u, y - 0.058, 0.47, 0.11, 0.68, -0.24)
    }
    if (s === 'balcony' || s === 'pink' || s === 'cocoa') balcony(l, 3.08, y + 0.33, s === 'cocoa' ? trim : ivory, s === 'pink')
    if (s === 'round') balcony(r, 3.17, y + 0.29, paint, false)
    for (const f of [l, r]) {
      const right = f === r
      const wide = double || (right ? s === 'vent' || s === 'green' || s === 'peach' || s === 'pistachio' || s === 'teal' : !end)
      const span = wide ? (double ? 2.52 : 2.41) : end ? 1.73 : 1.84
      const sill = y + (wide ? 0.57 : 0.75)
      const frame = s === 'orange' || s === 'twin' || s === 'blue' || s === 'linen' || s === 'schist' ? trim : ivory
      windowPane(f, f.len / 2, sill, span, wide ? 1.83 : 1.59, wide ? 3 : 2, 0.065, frame)
      if (s === 'green' || s === 'teal' || s === 'yellow' || s === 'blue' || s === 'mint' || double)
        f.ledge(frame, f.len / 2, sill + (double ? 0.98 : 0.49), span, 0.057, 0.061, 0.127)
      if (s === 'mint') f.ledge(trim, f.len / 2, sill + 1.97, span + 0.57, 0.12, 0.37, 0.15)
      if ((right && (s === 'wawona' || s === 'cream' || s === 'olive')) ||
          (!right && (s === 'vent' || s === 'green' || s === 'teal'))) {
        f.ledge(trim, f.len / 2, sill - 0.06, span + 0.26, 0.13, 0.43, 0.17)
        for (const dir of [-1, 1]) f.ledge(trim, f.len / 2 + dir * span * 0.39, sill - 0.14, 0.1, 0.22, 0.19, 0.09)
      }
    }
    if (s === 'orange' || s === 'twin' || s === 'vent' || s === 'pistachio' || s === 'wawona')
      shrub(w, 3.87, 1.81, s === 'pistachio' ? 0.98 : 1.79)
    if (s === 'roses' || s === 'balcony' || s === 'blue' || s === 'round') {
      const x = s === 'round' || s === 'roses' ? 0.39 : w.len - 0.47
      shrub(w, x, 1.11, 4.82)
      shrub(w, 3.76, 1.49, 2.18)
      if (s === 'roses') for (let j = 0; j < 19; j++)
        b.solid('crown', 0xb82544, ...w.pt(x + 0.49 * Math.sin(j * 2.43), gate + 1.31 + 0.147 * j, 1.56), 0.29, 0.24, 0.32)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
