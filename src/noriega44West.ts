import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { fanlights, gallery, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'porch' | 'brick' | 'tile' | 'mint' | 'rose' | 'step' | 'green' | 'ice' | 'powder' |
    'narrow' | 'gable' | 'chalk' | 'stone' | 'blush' | 'sage' | 'sand' | 'navy' | 'black' | 'blue' | 'lemon' | 'pink'
}

// Two street fronts beyond the last city footprint. The measured roofs
// end at different depths. Keep separate IDs outside the survey inventory.
export function ortega44CornerHomes(): Building[] {
  return [
    { id: 'ortega44-yellow', base: 17.97, top: 25.12,
      p: [[-8899.23, 3148.91], [-8898.45, 3141.29], [-8908.15, 3140.25], [-8908.95, 3147.92]] },
    { id: 'ortega44-pink', base: 17.71, top: 24.76,
      p: [[-8900.09, 3157.05], [-8899.24, 3148.93], [-8911.72, 3147.65], [-8912.55, 3155.76]] },
  ]
}

const homes = new Map<string, Home>([
  ['0128460', { anchor: -8883.34, count: 4, edge: 0, outline: 'plain', style: 'porch', trim: 0xf5f0e7,
    paint: 0xd4ba7a, roof: 'slope', eave: 25.02, peak: 26.17, door: 2.67, garage: 5.98, cut: 6.51, reach: 9.26,
    enamel: 0xf0efea, span: 2.48, width: 1.34, recess: 0.53 }],
  ['0077911', { anchor: -8901.96, count: 6, edge: 2, outline: 'plain', style: 'brick', trim: 0xefe8d8,
    paint: 0xefe9da, roof: 'flat', eave: 25.03, peak: 25.71, door: 0.61, garage: 3.22, cut: 4.27, reach: 10.30,
    enamel: 0xeee3d9, span: 2.55, width: 1.34, recess: 0 }],
  ['0112806', { anchor: -8899.77, count: 8, edge: 2, end: 5, outline: 'plain', style: 'tile', trim: 0x363643,
    paint: 0xc1c4cc, roof: 'flat', eave: 25.01, peak: 25.55, door: 0.66, garage: 3.17, cut: 3.02, reach: 10.3,
    enamel: 0xa79b96, span: 2.46, width: 1.34, recess: 0 }],
  ['0131380', { anchor: -8886.81, count: 8, edge: 0, outline: 'plain', style: 'mint', trim: 0x88a88a,
    paint: 0xe3e2c6, roof: 'flat', eave: 25.08, peak: 25.61, door: 1.96, garage: 5.72, cut: 5.91, reach: 10.45,
    enamel: 0x6c422b, span: 2.48, width: 1.34, recess: 0.49 }],
  ['0089200', { anchor: -8900.18, count: 8, edge: 6, outline: 'plain', style: 'rose', trim: 0x7d1f2a,
    paint: 0xe9cace, roof: 'slope', eave: 25.09, peak: 26.48, door: 2.06, garage: 5.68, cut: 5.99, reach: 10.43,
    enamel: 0x812533, span: 2.34, width: 1.34, recess: 0.26 }],
  ['0047240', { anchor: -8900.93, count: 16, edge: 10, outline: 'plain', style: 'step', trim: 0xf1f0e9,
    paint: 0xadb8b1, roof: 'hip', eave: 24.76, peak: 25.49, door: 1.97, garage: 5.63, cut: 6.08, reach: 10.51,
    enamel: 0xedebe3, span: 2.48, width: 1.34, recess: 0.27 }],
  ['0124900', { anchor: -8901.76, count: 4, edge: 2, outline: 'plain', style: 'green', trim: 0x6b8968,
    paint: 0xb8ccad, roof: 'flat', eave: 25.03, peak: 25.79, door: 1.99, garage: 5.56, cut: 5.02, reach: 10.53,
    enamel: 0x698263, span: 2.56, width: 1.34, recess: 0.51 }],
  ['0132099', { anchor: -8902.45, count: 8, edge: 2, outline: 'plain', style: 'ice', trim: 0x90929b,
    paint: 0xc5c6d2, roof: 'hip', eave: 25.01, peak: 26.45, door: 1.96, garage: 5.68, cut: 5.58, reach: 10.49,
    enamel: 0x4c4a52, span: 2.67, width: 1.34, recess: 0.42 }],
  ['0061375', { anchor: -8904.43, count: 8, edge: 6, outline: 'plain', style: 'powder', trim: 0xe3e6e3,
    paint: 0xaad0df, roof: 'flat', eave: 24.71, peak: 25.49, door: 5.59, garage: 1.98, cut: 2.74, reach: 10.21,
    enamel: 0xede9dd, span: 2.48, width: 1.34, recess: 0.31 }],
  ['0127212', { anchor: -8891.3, count: 4, edge: 0, outline: 'plain', style: 'narrow', trim: 0x38363d,
    paint: 0xd2c6b4, roof: 'slope', eave: 24.87, peak: 25.87, door: 0.72, garage: 2.94, cut: 3.41, reach: 10.28,
    enamel: 0xe1d6cc, span: 2.17, width: 1.34, recess: 0.17 }],
  ['0043666', { anchor: -8912.68, count: 12, edge: 6, outline: 'plain', style: 'gable', trim: 0x4d5258,
    paint: 0xe3dfd1, roof: 'gable', eave: 24.54, peak: 26.01, door: 5.51, garage: 1.85, cut: 2.17, reach: 10.56,
    enamel: 0xe8dfd5, span: 2.48, width: 1.34, recess: 0.36 }],
  ['0118929', { anchor: -8906.76, count: 12, edge: 6, outline: 'plain', style: 'chalk', trim: 0x504c51,
    paint: 0xe9e6d5, roof: 'hip', eave: 24.52, peak: 25.57, door: 5.46, garage: 1.91, cut: 2.84, reach: 10.51,
    enamel: 0xece9df, span: 2.53, width: 1.34, recess: 0.33 }],
  ['0154085', { anchor: -8902.64, count: 4, edge: 2, outline: 'plain', style: 'stone', trim: 0xece6dc,
    paint: 0xc7a992, roof: 'gable', eave: 24.52, peak: 25.63, door: 5.64, garage: 1.82, cut: 2.96, reach: 10.48,
    enamel: 0x684939, span: 2.55, width: 1.34, recess: 0.41 }],
  ['0135436', { anchor: -8903.52, count: 8, edge: 6, outline: 'plain', style: 'blush', trim: 0xf2efe6,
    paint: 0xefd6d4, roof: 'flat', eave: 24.46, peak: 25.13, door: 5.61, garage: 1.9, cut: 2.97, reach: 10.56,
    enamel: 0xf2efea, span: 2.54, width: 1.34, recess: 0.34 }],
  ['0152763', { anchor: -8895.25, count: 4, edge: 0, outline: 'plain', style: 'sage', trim: 0xf1ece0,
    paint: 0xb4c1a7, roof: 'hip', eave: 24.51, peak: 25.91, door: 5.47, garage: 1.87, cut: 3.2, reach: 10.41,
    enamel: 0xe6e4d7, span: 2.46, width: 1.34, recess: 0.7 }],
  ['0152887', { anchor: -8905.09, count: 4, edge: 2, outline: 'plain', style: 'sand', trim: 0x413d42,
    paint: 0xeeeae0, roof: 'gable', eave: 24.32, peak: 25.83, door: 5.78, garage: 1.88, cut: 2.98, reach: 10.45,
    enamel: 0x533e39, span: 2.7, width: 1.34, recess: 0.51 }],
  ['0152609', { anchor: -8905.76, count: 4, edge: 2, outline: 'plain', style: 'navy', trim: 0xf1eee9,
    paint: 0xddd4c2, roof: 'hip', eave: 24.33, peak: 25.75, door: 5.48, garage: 1.82, cut: 2.58, reach: 10.48,
    enamel: 0xe5e1db, span: 2.51, width: 1.34, recess: 0.25 }],
  ['0153507', { anchor: -8906.62, count: 4, edge: 2, outline: 'plain', style: 'black', trim: 0x332f31,
    paint: 0xeee4cf, roof: 'flat', eave: 24.26, peak: 25.08, door: 5.59, garage: 1.8, cut: 2.45, reach: 10.39,
    enamel: 0x342e30, span: 2.47, width: 1.34, recess: 0.53 }],
  ['0153206', { anchor: -8907.43, count: 4, edge: 2, outline: 'plain', style: 'blue', trim: 0xf2f1ef,
    paint: 0xc5d1db, roof: 'hip', eave: 24.05, peak: 25.28, door: 5.47, garage: 1.85, cut: 2.85, reach: 10.44,
    enamel: 0xf0ede5, span: 2.6, width: 1.34, recess: 0.25 }],
  ['ortega44-yellow', { anchor: -8899.23, count: 4, edge: 0, outline: 'plain', style: 'lemon', trim: 0xf0ece2,
    paint: 0xd7c974, roof: 'gable', eave: 23.99, peak: 25.12, door: 5.51, garage: 1.84, cut: 1.97, reach: 10.51,
    enamel: 0xfff6e3, span: 2.48, width: 1.34, recess: 0.31 }],
  ['ortega44-pink', { anchor: -8900.09, count: 4, edge: 0, outline: 'plain', style: 'pink', trim: 0x403c43,
    paint: 0xf1d4d3, roof: 'hip', eave: 23.78, peak: 24.76, door: 2.24, garage: 6.18, cut: 6.58, reach: 10.56,
    enamel: 0xd8988c, span: 2.53, width: 1.34, recess: 0.32 }],
])

function sideFlight(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, paint, trim, door, garage } = h
  const brick = h.style === 'brick'
  const w = streetShell(b, lot, parts, h)
  const edge = brick ? 4 : 6
  const entry = new Wall(b, ...lot.p[edge], ...lot.p[edge + 1])
  const y = eave - 3.04, floor = b.at(...point(w, garage, 0))
  avenueSteps(entry, { ...h, width: entry.len - 0.09 }, y, brick ? 3.49 : 3.78,
    brick ? 3.81 : 4.28, near, access, 1, 0xa36451)
  const room = projection(w, parts, garage, brick ? 3.99 : 4.04, y + 0.19, eave, paint)
  roomRoof(room, parts, h, brick ? 'slope' : 'gable', 0x834536, h.peak, 4.21)
  for (const x of brick ? [0.59, w.len - 0.61] : [0.62])
    block(w, parts, x, 1.19, 0.06, 1.04, y - 0.07, eave + (brick ? 1.25 : 1.01), paint)
  if (brick) block(entry, parts, door, entry.len, 2.83, 2.91, y + 2.39, y + 2.82, paint)
  else {
    block(entry, parts, door, entry.len, 4.19, 0.78, y + 0.71, y + 0.98, paint)
    for (const x of [0, entry.len])
      entry.ledge(paint, x, (floor + y + 0.98) / 2, 0.12, y + 0.98 - floor, 0.78, 3.8)
    b.post(0x857d73, ...w.pt(0.62, eave + 1, -0.38), 0.22, 0.15)
  }
  if (!near) return
  if (brick) {
    for (let i = -3; i <= 3; i++) entry.ledge(iron, door + i * 0.13, y + 1.11, 0.029, 2.23, 0.031, 0.1)
    w.face('flat', 0x9d6454, 0, floor - 0.41, w.len, y - floor + 0.48, 0.009)
    for (let j = 0; j < 19; j++) w.ledge(0xc0927f, garage, floor + j * 0.134, w.len, 0.017, 0.022, 0.023)
    for (const x of [1.17, 5.41]) shrub(w, x, 0.69, 0.86)
    room.ledge(trim, 2, y + 1.96, 3.02, 0.06, 0.04, 0.18)
  } else {
    for (const x of [0.49, 3.54]) room.ledge(paint, x, y - 0.04, 0.39, 0.49, 0.34, -0.16)
    for (const s of [-1, 1])
      b.rod(0xa54a30, room.pt(2.02, h.peak, 0.11), room.pt(2.02 + s * 2.02, eave, 0.11), 0.21)
  }
  windowPane(room, room.len / 2, y + 0.8, 3.08, 1.78, 3, 0.089, trim)
  pairDrive(w, h, brick ? 0x873e37 : h.enamel, brick ? 2 : 0)
  if (!brick) for (const sign of [1, -1]) {
    const x = garage + sign * 0.61
    w.face('flat', 0xc7c4bf, x - 0.59, floor, 1.18, 2.14, 0.15)
    windowPane(w, x, floor + 1.21, 0.68, 0.31, 2, 0.18)
  }
}

// The 4.35 m frontage has one strip of glass and a short roof in
// front of the third storey. Keep that room well back from the walk.
function slender(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const w = streetShell(b, lot, parts, h)
  roomRoof(w, parts, h, 'slope', 0x826148, h.peak, 4.54)
  const attic = panel(w, 0.21, w.len - 0.03, -5.11)
  block(attic, parts, attic.len / 2, attic.len, 0, 17.44, h.eave, 28.26, h.paint)
  attic.ledge(0xb1a48b, attic.len / 2, 28.16, attic.len, 0.22, 0.88, 0.37)
  if (!near) return
  windowPane(attic, attic.len / 2, 25.82, 2.42, 1.43, 2, 0.09, h.trim)
  windowPane(w, 2.21, h.eave - 1.94, 2.52, 1.28, 3, 0.06, h.trim)
  w.ledge(0x7b7372, w.len / 2, h.eave - 2.78, w.len, 0.11, 0.11, 0.04)
  pairDrive(w, h, h.enamel, 0, 0xb36152)
  pairEntry(w, h, 'cross')
}

function front(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style, eave, trim, garage, door, paint } = h
  const porch = style === 'porch', mint = style === 'mint', rose = style === 'rose'
  const step = style === 'step', green = style === 'green', ice = style === 'ice', powder = style === 'powder'
  const stone = style === 'stone', blush = style === 'blush', sage = style === 'sage', sand = style === 'sand'
  const navy = style === 'navy', black = style === 'black', lemon = style === 'lemon', pink = style === 'pink'
  const accent = stone ? 0xc3a48a : sand ? 0xede9e1 : paint
  const tile = rose ? 0x862534 : stone || lemon || sage ? 0x886048 :
    ice || step || pink || style === 'blue' ? 0x82746a : 0x41434a
  const { w, l, r } = pairedRooms(b, lot, parts, {
    ...h, project: porch ? undefined : rose || step || ice || pink ? 'left' : 'right',
  }, tile, accent, ice || pink ? 'hip' : 'slope', porch ? 0.93 : 0)
  const mid = l.len / 2, y = eave - 2.91, base = b.at(...point(w, garage, 0))
  if (step) {
    block(l, parts, mid, l.len, 0, 1.19, eave - 0.06, eave + 0.67, paint)
    for (let j = 0; j < 3; j++) l.ledge(paint, mid, eave + 0.75 + j * 0.13,
      l.len - 0.54 * (j + 1), 0.14, 0.81, -0.35)
  }
  if (green || powder) roomRoof(l, parts, h, 'slope', 0x525150, eave + 0.94, 4.74)
  if (!near) return
  if (porch) {
    gallery(w, eave, trim)
    for (const x of [mid, 3 * mid]) windowPane(w, x, y + 0.23, 1.56, 2.15, 2, 0.055, trim)
  } else if (rose) {
    windowPane(l, mid, y + 0.74, 1.52, 1.64, 2, 0.061, trim)
    shutters(l, y + 0.66, 1.52, trim, true)
    for (const x of [mid - 0.83, mid + 0.83]) windowPane(r, x, y + 0.16, 1.15, 2.13, 1, 0.072, trim)
    balcony(r, r.len, y + 0.14, trim, true)
  } else {
    if (ice) {
      for (const x of [mid - 0.74, mid + 0.74]) windowPane(r, x, y + 0.73, 1.12, 1.74, 2, 0.069, trim)
    } else {
      const span = step ? 3.15 : mint || green || pink ? 2.11 : 1.79
      windowPane(r, mid, y + 0.46, span, 1.93, step || mint || black ? 3 : 2, 0.081, trim)
      if (step || blush || navy || style === 'blue' || pink)
        r.ledge(trim, mid, y + 0.91, span, 0.063, 0.059, 0.15)
    }
    const span = powder ? 2.31 : pink || ice ? 1.77 : 1.42
    windowPane(l, pink ? 1.21 : mid, y + 0.72, span, 1.73, powder ? 3 : 2, 0.072, trim)
    if (mint || navy || sand) l.ledge(trim, mid, y + 0.55, 1.99, 0.13, 0.43, 0.17)
    if (black || mint || green || powder) {
      const color = powder ? 0xcbdee0 : trim
      balcony(powder ? l : r, black ? 2.43 : 3.23, y + 0.19, color, false)
      r.ledge(color, mid, y + 2.54, 2.73, 0.13, 0.6, 0.21)
      if (black) l.ledge(trim, mid, y + 2.54, 2.11, 0.13, 0.59, 0.21)
      if (mint) for (const f of [l, r]) f.ledge(trim, mid, eave + 0.09, f.len, 0.13, 0.15, 0.07)
    }
    if (black || navy || style === 'gable') {
      for (const sign of [-1, 1]) r.ledge(trim, mid + sign * 0.48, y + 1.42, 0.042, 1.91, 0.041, 0.17)
      if (black) for (const f of [l, r]) for (const dy of [1.03, 1.46, 1.89])
        f.ledge(trim, mid, y + dy, f === l ? 1.43 : 1.79, 0.029, 0.018, 0.18)
      if (style === 'gable') for (let i = -5; i <= 5; i++)
        r.ledge(iron, mid + i * 0.15, y + 1.44, 0.025, 1.94, 0.036, 0.17)
    }
    if (step) for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) {
      const u = mid + i * 0.78
      b.rod(trim, r.pt(u, y + 0.51, 0.19), r.pt(u + s * 0.17, y + 0.68, 0.19), 0.029)
      b.rod(trim, r.pt(u, y + 0.85, 0.19), r.pt(u + s * 0.17, y + 0.68, 0.19), 0.029)
    }
    if (navy) shutters(r, y + 0.51, 1.86, 0x4e617b, true)
    if (lemon) shutters(l, y + 0.61, 1.51, ivory, true)
    if (style === 'gable' || sand || lemon || stone) {
      const color = style === 'gable' || sand ? trim : stone ? 0x785940 : ivory
      for (const s of [1, -1])
        b.rod(color, r.pt(mid, h.peak, 0.115), r.pt(mid + mid * s, eave, 0.115), 0.135)
      r.ledge(color, mid, eave, r.len, 0.11, 0.12, 0.08)
      if (style === 'gable' || sand) for (let i = -5; i <= 5; i++) {
        const height = (1 - Math.abs(i) / 6) * (h.peak - eave)
        r.ledge(0xbab8ae, mid + i * mid / 6, eave + height / 2, 0.031, height, 0.051, 0.054)
      }
      r.ledge(color, mid, eave + 0.44, 0.22, 0.39, 0.069, 0.07)
    }
    if (sage || lemon || blush) for (const x of [0.38, 0.77, r.len - 0.77, r.len - 0.38])
      r.ledge(paint, x, y - 0.13, 0.19, 0.29, 0.38, -0.17)
  }
  if (stone || sand) {
    for (const f of [panel(w, 0, door - 0.74, 0), panel(w, door + 0.74, w.len, 0)]) {
      f.face('flat', stone ? 0x705e51 : 0x6d544a, 0, base - 0.4, f.len, y - base + 0.4, 0.016)
      if (stone) for (let i = 0; i < 8; i++) for (let j = 0; j < 2 * f.len; j++) {
        const x = 0.23 + j * 0.47 + (i % 2) * 0.12
        if (x > f.len - 0.19 || (f.len > mid && Math.abs(x - garage) < h.span / 2 + 0.27)) continue
        f.ledge([0xb0987c, 0x978676, 0xbfb4a3][(i + j) % 3], x, base + 0.19 + i * 0.31, 0.44, 0.27, 0.052, 0.045)
      }
    }
    if (stone) for (const f of [l, r]) for (let j = 1; j < 12; j++)
      f.ledge(0x876c58, mid, y + j * 0.239, f.len, 0.032, 0.034, 0.032)
  }
  if (pink) {
    const side = new Wall(b, ...lot.p[3], ...lot.p[0])
    for (const u of [2.53, 7.34, 11.08]) windowPane(side, u, y + 0.67, 1.22, 1.76, 2, 0.056, trim)
    windowPane(side, 4.37, base + 1.41, 0.93, 0.79, 1, 0.063, trim)
  }
  const infill = pink || rose || lemon || green ? paint : black || ice ? 0xe1dcd1 : h.enamel
  const path = powder || lemon || pink ? 0xb37168 : 0xb6aa9d
  const floor = pairDrive(w, h, infill, ice || green || blush ? 2 : 0, path)
  if (rose || porch || powder) fanlights(w, h, floor, rose ? 3 : 2)
  if (ice) garageArch(w, garage, h.span, floor, paint)
  const entry = pairEntry(w, h, sage || porch || lemon || ice || sand ? 'round' : powder || black || step ? 'bars' : 'cross',
    powder || pink ? path : 0xb5aca1)
  if (step) {
    // Paired rectangular lights and recessed panels below the stepped parapet.
    for (const side of [-1, 1]) {
      const x = garage + side * h.span / 4
      w.ledge(0x615951, x, floor + 1.92, 1.11, 0.36, 0.035, 0.15)
      w.ledge(0x97a4a9, x, floor + 1.92, 1, 0.26, 0.035, 0.178)
      for (const dy of [0.28, 0.83, 1.38])
        w.ledge(0xd2cfc5, x, floor + dy, 1.01, 0.33, 0.024, 0.14)
    }
    const gate = panel(w, 0, w.len, -(h.recess ?? 0))
    for (const offset of [-0.63, 0, 0.63])
      gate.ledge(trim, door + offset, entry + 1.06, 0.041, 2.12, 0.04, 0.19)
    gate.ledge(trim, door, entry + 1.06, 1.3, 0.045, 0.04, 0.19)
    for (const dy of [0.06, 1.07]) for (const dx of [-0.62, 0])
      for (const sign of [-1, 1])
        b.rod(trim, gate.pt(door + dx + 0.31 + sign * 0.3, entry + dy, 0.19),
          gate.pt(door + dx + 0.31 - sign * 0.3, entry + dy + 0.99, 0.19), 0.035)
  }
  if (navy || mint || black || stone || style === 'gable' || sand || green || pink) {
    for (const sign of pink || green ? [1] : [-1, 1]) {
      const x = door + sign * 1.38
      if (black || stone || mint || style === 'gable') {
        b.post(0x624b3a, ...w.pt(x, base, 1.28), 1.23, 0.106)
        b.solid('crown', 0x3e4b29, ...w.pt(x, base + 1.73, 1.28), 1.56, 1.63, 1.46)
      } else shrub(w, x, 1.26, navy ? 0.76 : 1.83)
    }
  }
}

export const noriega44WestSite = (id: string) => homes.has(id)

export function noriega44West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  const h = { ...site, reach: site.reach - 2.31 }
  if (h.style === 'brick' || h.style === 'tile') sideFlight(b, lot, parts, h, near, access)
  else if (h.style === 'narrow') slender(b, lot, parts, { ...h, width: 0.94 }, near)
  else front(b, lot, parts, h, near)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
