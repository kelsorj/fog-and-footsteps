import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell, turningSteps, type AvenueHouse } from './rowHouse'
import type { Access } from './portalSteps'
import { driveway } from './forestView'
import { pairDrive } from './avenuePair'
import { recordProfile } from './surveyLevels'

type Porch = AvenueHouse & {
  end: number
  style: 'screened' | 'inset' | 'curved' | 'siding' | 'balcony' | 'awning' | 'tudor' | 'hedge'
    | 'tiles' | 'red' | 'visor' | 'teal' | 'crest' | 'blue' | 'gold' | 'yellow' | 'timber'
    | 'rose' | 'cyan' | 'band' | 'corner'
  roof: 'hip' | 'flat' | 'gable'
  tile: number
}
const homes = new Map<string, Porch>([
  ['0137779', { anchor: -8885.79, count: 6, edge: 2, end: 5, outline: 'plain', style: 'screened',
    paint: 0xdbaea2, roof: 'hip', eave: 27.24, peak: 28.52, door: 0.96, garage: 5.28, cut: 4.73, reach: 6.45,
    enamel: 0xd5a499, tile: 0x504b4a, span: 2.41 }],
  ['0068221', { anchor: -8889.36, count: 8, edge: 6, end: 7, outline: 'plain', style: 'inset',
    paint: 0xc6c8b5, roof: 'hip', eave: 27.43, peak: 28.44, door: 0.89, garage: 4.55, cut: 4.89, reach: 7.69,
    enamel: 0xbdbfba, tile: 0x514c4a, span: 2.41 }],
  ['0133332', { anchor: -8887.34, count: 8, edge: 2, end: 7, outline: 'plain', style: 'curved',
    paint: 0xf3f0e9, roof: 'hip', eave: 27.68, peak: 28.89, door: 0.96, garage: 5.48, cut: 5.75, reach: 6.48,
    enamel: 0x7991a2, tile: 0x87604a, span: 2.41 }],
  ['0093793', { anchor: -8891.86, count: 6, edge: 2, end: 5, outline: 'plain', style: 'siding',
    paint: 0x667846, roof: 'gable', eave: 27.94, peak: 29.09, door: 0.96, garage: 5.32, cut: 5.38, reach: 6.55,
    enamel: 0xf3f2e7, tile: 0x726455, span: 2.41 }],
  ['0130139', { anchor: -8888.88, count: 6, edge: 2, end: 5, outline: 'plain', style: 'balcony',
    paint: 0xeee6d2, roof: 'flat', eave: 28.23, peak: 29.1, door: 0.96, garage: 5.12, cut: 4.64, reach: 6.6,
    enamel: 0x506485, tile: 0x5d7a8d, span: 2.41 }],
  ['0130838', { anchor: -8889.66, count: 6, edge: 2, end: 5, outline: 'plain', style: 'awning',
    paint: 0x89908c, roof: 'gable', eave: 28.55, peak: 29.24, door: 0.96, garage: 5.39, cut: 5.21, reach: 6.59,
    enamel: 0x919894, tile: 0x463f3a, span: 2.41 }],
  ['0097081', { anchor: -8890.51, count: 10, edge: 6, end: 9, outline: 'plain', style: 'tudor',
    paint: 0x729cdf, roof: 'hip', eave: 28.81, peak: 29.94, door: 0.96, garage: 5.48, cut: 4.77, reach: 6.38,
    enamel: 0x573631, tile: 0x825539, span: 2.41 }],
  ['0130989', { anchor: -8891.28, count: 6, edge: 2, end: 5, outline: 'plain', style: 'hedge',
    paint: 0x7c987d, roof: 'flat', eave: 29.06, peak: 29.61, door: 0.96, garage: 5.57, cut: 6.04, reach: 6.52,
    enamel: 0xa8b19f, tile: 0x574e4a, span: 2.41 }],
  ['0132775', { anchor: -8892.06, count: 6, edge: 2, end: 5, outline: 'plain', style: 'tiles',
    paint: 0xd49d97, roof: 'flat', eave: 29.32, peak: 29.81, door: 0.96, garage: 5.33, cut: 4.7, reach: 6.54,
    enamel: 0xf0ebe3, tile: 0x9b5941, span: 2.41 }],
  ['0136516', { anchor: -8892.83, count: 6, edge: 2, end: 5, outline: 'plain', style: 'red',
    paint: 0xc8c8bf, roof: 'gable', eave: 29.65, peak: 31.28, door: 0.96, garage: 5.44, cut: 4.8, reach: 6.31,
    enamel: 0xf2eee4, tile: 0xa04e48, span: 2.41 }],
  ['0132217', { anchor: -8893.64, count: 4, edge: 2, end: 3, outline: 'plain', style: 'visor',
    paint: 0xd0c6a6, roof: 'flat', eave: 29.8, peak: 30.49, door: 0.96, garage: 4.98, cut: 4.83, reach: 7.14,
    enamel: 0x5e544b, tile: 0xf4ede0, span: 2.41 }],
  ['0124218', { anchor: -8895.04, count: 6, edge: 2, end: 5, outline: 'plain', style: 'teal',
    paint: 0xe9e5c9, roof: 'gable', eave: 30.21, peak: 31.09, door: 0.96, garage: 5.43, cut: 5.74, reach: 6.54,
    enamel: 0xe1ddcb, tile: 0x488d88, span: 2.41 }],
  ['0129076', { anchor: -8895.84, count: 8, edge: 2, end: 7, outline: 'plain', style: 'crest',
    paint: 0xe3d8cf, roof: 'flat', eave: 30.69, peak: 31.17, door: 0.96, garage: 5.49, cut: 5.19, reach: 6.4,
    enamel: 0xf7f4f0, tile: 0x995333, span: 2.41 }],
  ['0124629', { anchor: -8896.6, count: 4, edge: 2, end: 3, outline: 'plain', style: 'blue',
    paint: 0x729bc6, roof: 'hip', eave: 31.08, peak: 32.34, door: 0.96, garage: 5.08, cut: 4.59, reach: 7.06,
    enamel: 0xe3e3df, tile: 0x814631, span: 2.41 }],
  ['0131559', { anchor: -8897.37, count: 8, edge: 2, end: 7, outline: 'plain', style: 'gold',
    paint: 0xc9c6c1, roof: 'flat', eave: 31.68, peak: 32.28, door: 0.96, garage: 5.48, cut: 5.58, reach: 6.52,
    enamel: 0xc8c6bf, tile: 0xf4f1ec, span: 2.41 }],
  ['0080830', { anchor: -8898.11, count: 10, edge: 6, end: 9, outline: 'plain', style: 'yellow',
    paint: 0xf0d17b, roof: 'gable', eave: 32.2, peak: 33.25, door: 0.96, garage: 5.48, cut: 5.27, reach: 6.58,
    enamel: 0xf3f1e6, tile: 0xa69162, span: 2.41 }],
  ['0128619', { anchor: -8898.87, count: 6, edge: 2, end: 5, outline: 'plain', style: 'curved',
    paint: 0xe7e2d6, roof: 'hip', eave: 32.61, peak: 33.74, door: 0.96, garage: 5.47, cut: 5.77, reach: 6.57,
    enamel: 0x873e2c, tile: 0x564f48, span: 2.41 }],
  ['0081500', { anchor: -8903.08, count: 7, edge: 3, end: 6, outline: 'plain', style: 'timber',
    paint: 0xcbb792, roof: 'gable', eave: 33.09, peak: 34.35, door: 0.96, garage: 5.16, cut: 4.77, reach: 6.57,
    enamel: 0xede7df, tile: 0x635953, span: 2.41 }],
  ['0126232', { anchor: -8900.52, count: 6, edge: 2, end: 5, outline: 'plain', style: 'rose',
    paint: 0xa96475, roof: 'gable', eave: 33.54, peak: 34.39, door: 0.96, garage: 5.55, cut: 5.19, reach: 6.66,
    enamel: 0xac846d, tile: 0x5b5148, span: 2.41 }],
  ['0131854', { anchor: -8901.27, count: 8, edge: 2, end: 7, outline: 'plain', style: 'cyan',
    paint: 0xadccd2, roof: 'hip', eave: 33.9, peak: 34.96, door: 0.96, garage: 5.41, cut: 5.64, reach: 6.54,
    enamel: 0xf5f5f0, tile: 0x353338, span: 2.41 }],
  ['0126422', { anchor: -8888.89, count: 8, edge: 0, end: 5, outline: 'plain', style: 'band',
    paint: 0xa59a8e, roof: 'flat', eave: 34.32, peak: 34.92, door: 0.96, garage: 5.41, cut: 5.42, reach: 6.58,
    enamel: 0x908276, tile: 0x605850, span: 2.41 }],
  ['0126816', { anchor: -8902.81, count: 6, edge: 2, end: 5, outline: 'plain', style: 'tiles',
    paint: 0xc19180, roof: 'flat', eave: 34.64, peak: 35.18, door: 0.96, garage: 5.38, cut: 5.18, reach: 6.61,
    enamel: 0x98643f, tile: 0xa35537, span: 2.41 }],
  ['0126355', { anchor: -8903.55, count: 6, edge: 2, end: 5, outline: 'plain', style: 'corner',
    paint: 0xa3aa72, roof: 'hip', eave: 35.26, peak: 36.42, door: 6.86, garage: 2.86, cut: 3.08, reach: 7.47,
    enamel: 0xf4efdd, tile: 0x686157, span: 2.41 }],
])

const rivera = '0147238'
export const rivera43WestSite = (id: string) => homes.has(id) || id === rivera

function cornerHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot, paint = 0xe8e7dc
  const end = new Wall(b, ...p[0], ...p[1]), drive = new Wall(b, ...p[1], ...p[2])
  shell(b, parts, p, 20, 27.04, paint)
  roomRoof(end, parts, { eave: 27.04, peak: 28.13, paint }, 'hip', 0x8a7148, 28.13, 10.19)
  if (!near) return
  for (const w of [end, drive]) for (const x of [w.len * 0.23, w.len * 0.75])
    windowPane(w, x, 24.98, 1.58, 1.51, 2, 0.061, iron)
  windowPane(end, 1.91, 22.01, 1, 1.4, 2, 0.063, ivory)
  windowPane(drive, 7.29, 22.09, 1.31, 1.33, 2, 0.061, iron)
  paneled(drive, 2.91, 2.62, b.at(...point(drive, 2.91, 0)), paint)
  driveway(drive, 2.91, 2.91, 4.46, 0xb5aea3, 2.82)
}

// The stair and the garage occupy separate halves of the facade. The
// final house mirrors the turn so the window wraps around Santiago.
function porch(b: Batch, lot: Building, parts: Part[], h: Porch, near: boolean, access?: Access) {
  const { style, paint, tile, door, eave, peak, garage } = h
  const corner = style === 'corner', inset = style === 'inset'
  const floor = eave - 2.86, width = 1.41
  const w = streetShell(b, lot, parts, { ...h, width }, inset ? 4.24 : 0)
  const lo = corner ? 0 : inset ? 1.73 : 2.11, hi = corner ? w.len - 2.12 : w.len
  const box = panel(w, lo, hi, 0.84), span = box.len, mid = span / 2
  const x = corner ? 1.51 : Math.min(span - 1.56, garage - lo)
  const frame = panel(box, x - 1.62, x + 1.62, 0.25)
  const bay = ['curved', 'awning', 'tudor', 'teal', 'rose', 'cyan', 'screened'].includes(style)
  const center = bay ? frame : panel(box, x - 1.62, x + 1.62, 0)
  block(w, parts, (lo + hi) / 2, span, 0.84, 0.92, floor - 0.16, eave, paint)
  if (bay) block(box, parts, x, frame.len, 0.25, 0.31, floor - 0.26, eave, paint)
  const small = style === 'awning' || style === 'rose' || style === 'teal'
  const cap = style === 'curved' || style === 'cyan' || style === 'tudor' || small
  if (cap) roomRoof(box, parts, h, 'hip', tile, peak - 0.31, 5.71)
  roomRoof(cap ? frame : box, parts, h, h.roof, tile, peak, h.roof === 'hip' ? 3.6 : 5.32)
  if (style === 'curved') {
    // Rounded stucco parapet across the tiles on the two matching bays.
    for (let j = 0; j < 17; j++) {
      const t = (j - 8) / 8, height = 0.45 + 0.52 * Math.sqrt(1 - t * t)
      block(frame, parts, 1.62 + t * 1.39, 0.17, 0.24, 0.32, eave, eave + height, paint)
    }
  }
  if (['tiles', 'inset', 'visor', 'band', 'screened', 'crest', 'red', 'blue'].includes(style)) {
    block(box, parts, span - 0.45, 0.79, 0.02, 1.04, eave - 0.22, peak + 0.49, paint)
    if (style === 'tiles') roomRoof(center, parts, { paint, eave: peak - 0.24, peak: peak + 0.49 },
      'gable', tile, peak + 0.49, 1.15)
  }
  if (inset) avenueSteps(panel(w, 0, w.len, -4.24), { ...h, width }, floor, 4.61, 4.24, near, access, -1, 0x846958)
  else {
    const stair = corner ? panel(w, w.len - 4.26, w.len, 0) : panel(w, 0, 4.26, 0)
    // Project the turn beyond the upper room so a walker clears the soffit.
    turningSteps(stair, corner ? { ...h, door: 3.31 } : h, parts, floor, !corner,
      style === 'tiles' || style === 'rose' ? 0x974e3c : 0xa49a8b, near, access, style === 'screened', 3.04)
  }
  if (!near) return
  if (!inset) {
    // Sloped stucco cheek at the outside of the lower flight. Follow the
    // same rise as the ramp and keep the inner edge open to the drive.
    const turn = corner ? w.len - 3.49 : 3.49, edge = turn + (corner ? 0.67 : -0.67)
    const bottom = b.at(...point(w, turn, 5.53)) - 0.08
    const height = floor - 1.13 - bottom
    for (let j = 0; j < 16; j++) {
      const t = (j + 0.5) / 16, rise = height * (1 - t)
      w.ledge(paint, edge, bottom + rise / 2 + 0.26, 0.14, rise + 1.26, 0.157, 3.04 + 2.49 * t)
    }
    b.rod(paint, w.pt(edge, floor - 0.22, 3.04), w.pt(edge, bottom + 0.91, 5.53), 0.15, 'matte', 'box')
    w.face('flat', style === 'yellow' ? 0x85573e : 0x413a34, door - 0.51, floor, 1.02, 2.27, 0.05)
    w.ledge(paint, door, eave - 0.12, 2.12, 0.24, 1.62, 0.74)
    if (style === 'screened' || style === 'teal' || style === 'crest' || style === 'balcony')
      for (let j = -4; j <= 4; j++) w.ledge(iron, door + j * 0.118, floor + 1.19, 0.026, 2.32, 0.063, 0.13)
  }
  const fill = style === 'tudor' || style === 'balcony' ? 0x8d989b
    : style === 'corner' || style === 'yellow' ? paint : style === 'timber' ? 0xa28d76
    : lot.id === '0133332' ? 0xe1dfd9 : h.enamel
  const lights = ['tiles', 'rose', 'cyan', 'red', 'teal', 'timber'].includes(style) ? 0
    : ['curved', 'yellow', 'corner', 'inset'].includes(style) ? 4 : 2
  pairDrive(w, h, fill, lights, style === 'tiles' && eave < 31 ? 0xa95443 : 0xb7b0a4)
  if (inset) {
    // Mapillary 3907668212658186 shows two lawn strips and clipped hedges.
    for (const side of [-1, 1]) {
      const u = garage + side * 2.13
      driveway(w, u, h.cut + side * 2.13, h.reach - 1.55, 0x526933, 1.52)
      w.ledge(0x344522, u, b.at(...point(w, u, 0.62)) + 0.39, 1.52, 0.76, 0.83, 0.62)
    }
  }
  const trim = style === 'timber' || style === 'gold' ? iron : ivory
  const tall = style !== 'screened' && style !== 'inset' && style !== 'visor'
  const along = tall ? 2.41 : 2.18
  windowPane(center, 1.62, floor + (tall ? 0.41 : 0.65), along, tall ? 2.02 : 1.69, 3, 0.055, trim)
  center.ledge(trim, 1.62, floor + (style === 'timber' ? 2.08 : 0.91), along, 0.06, 0.065, 0.129)
  if (style === 'inset' || style === 'balcony')
    balcony(center, 2.67, floor + 0.11, style === 'inset' ? ivory : h.enamel, false)
  if (style === 'awning' || style === 'balcony' || style === 'visor')
    center.ledge(style === 'visor' ? ivory : 0x334e69, 1.62, eave - 0.26, 3.65, 0.14, 0.87, 0.42)
  if (style === 'crest') {
    for (let j = 0; j < 16; j++) {
      const u = 0.12 + j * 0.2
      b.rod(tile, center.pt(u, peak + 0.09, 0.01), center.pt(u, peak - 0.14, 0.42), 0.18)
    }
  }
  if (style === 'awning' || style === 'teal' || style === 'rose') {
    const post = panel(w, 1.65, 2.1, 0.68)
    for (let j = 0; j < 3; j++) for (const s of [0, 1])
      b.rod(ivory, post.pt(0, floor + 0.31 + (j + s) * 0.76, 0),
        post.pt(post.len, floor + 0.31 + (j + 1 - s) * 0.76, 0), 0.048)
  }
  if (style === 'timber' || style === 'siding')
    for (let j = 0; j < 10; j++) box.ledge(paint, mid, floor + j * 0.283, span, 0.032, 0.048, 0.016)
  if (corner || style === 'rose' || style === 'teal' || style === 'awning') roundel(box, corner ? span - 0.91 : 0.79, floor + 1.78, 0.32, 12, 0.061)
  if (style === 'siding' || style === 'timber') roundel(box, mid, eave + 0.39, 0.21, 12, 0.061)
  if (['siding', 'tudor', 'curved', 'yellow', 'timber', 'cyan', 'gold'].includes(style))
    windowPane(box, 0.73, floor + 1.21, 0.46, 0.73, 1, 0.05, trim)
  if (style === 'tudor') {
    for (const u of [0.18, 3.07]) frame.ledge(0x603932, u, floor + 1.33, 0.18, 3.03, 0.13, 0.064)
    frame.ledge(0x603932, 1.62, floor + 0.32, 3.24, 0.12, 0.14, 0.063)
  }
  if (style === 'tiles' || style === 'yellow' || style === 'band' || style === 'visor') {
    center.ledge(style === 'tiles' ? 0x875645 : ivory, 1.62, floor + 0.32, 2.61, 0.13, 0.34, 0.15)
    for (const u of [0.56, 1.62, 2.68])
      center.ledge(paint, u, floor + 0.13, 0.15, 0.25, 0.22, 0.11)
  }
  if (style === 'gold') center.ledge(0xa99248, 1.62, floor + 0.22, 2.42, 0.35, 0.06, 0.03)
  if (style === 'red') {
    for (const u of [0.72, 1.62, 2.52]) center.ledge(tile, u, floor + 0.12, 0.66, 0.22, 0.13, 0.07)
    for (const u of [0, span]) b.rod(tile, box.pt(u, eave - 0.1, 0.067), box.pt(mid, peak - 0.1, 0.067), 0.09)
  }
  if (style === 'corner') {
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    for (const u of [2.22, 6.51, side.len - 1.38]) windowPane(side, u, floor + 0.64, 1.54, 1.51, 2, 0.071, ivory)
    windowPane(side, 3.05, floor - 2.01, 1.11, 1.42, 2, 0.061, ivory)
  }
  if (['teal', 'blue', 'tiles', 'band', 'rose', 'corner'].includes(style))
    shrub(w, corner ? 6.1 : 1.65, 2.84, style === 'blue' ? 1.61 : 0.85)
}

export function rivera43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, parts: Part[] = []
  if (id === rivera) {
    if (p.length !== 9 || p[0][0] !== -8872.86) return
    cornerHouse(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    porch(b, lot, parts, h, near, access)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
