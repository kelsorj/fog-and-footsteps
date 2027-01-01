import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, archedLight, bay, iron, ivory, panel, point, railing, roundel, shrub, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, stoop } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { fanlights, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'lancet' | 'turret' | 'fan' | 'lavender' | 'blue' | 'crest' | 'grids' | 'double' | 'drum' | 'sage' |
    'navy' | 'ochre' | 'coral' | 'wood' | 'lilac' | 'teal' | 'pearl' | 'caramel' | 'leaf' | 'cobalt' |
    'timber' | 'star' | 'wine' | 'end'
}

const homes = new Map<string, Home>([
  ['0097213', { anchor: -8721.78, count: 10, edge: 7, end: 0, outline: 'plain', style: 'lancet', trim: 0xf8efe6,
    paint: 0xe2c1bd, roof: 'gable', eave: 32.11, peak: 33.12, door: 1.29, garage: 5.25, cut: 4.2, reach: 8.65,
    enamel: 0xa36e6b, span: 2.42, width: 1.34, recess: 0 }],
  ['0056477', { anchor: -8741.58, count: 9, edge: 2, end: 8, outline: 'plain', style: 'turret', trim: 0xf6f2e8,
    paint: 0xdfd7bd, roof: 'flat', eave: 32.21, peak: 32.66, door: 6.79, garage: 2.47, cut: 3.4, reach: 9.11,
    enamel: 0xd6cbb9, span: 2.36, width: 1.34, recess: 0 }],
  ['0111603', { anchor: -8723.44, count: 9, edge: 6, end: 1, outline: 'plain', style: 'fan', trim: 0xf6f2e8,
    paint: 0xece2b8, roof: 'gable', eave: 32.31, peak: 33.29, door: 1.12, garage: 5.09, cut: 2.7, reach: 8.8,
    enamel: 0x9c5a3e, span: 2.26, width: 1.34, recess: 0 }],
  ['0056859', { anchor: -8739.56, count: 14, edge: 6, end: 13, outline: 'plain', style: 'lavender', trim: 0xeee8dd,
    paint: 0xbdaeb1, roof: 'hip', eave: 32.42, peak: 33.31, door: 7.06, garage: 2.71, cut: 4.2, reach: 8.81,
    enamel: 0xa39a94, span: 2.43, width: 1.34, recess: 0 }],
  ['0094601', { anchor: -8742.66, count: 9, edge: 6, end: 8, outline: 'plain', style: 'blue', trim: 0xf0f0ea,
    paint: 0x7389a0, roof: 'flat', eave: 32.61, peak: 33.28, door: 5.52, garage: 2.32, cut: 3, reach: 10.13,
    enamel: 0x8191a0, span: 2.46, width: 1.34, recess: 4.09 }],
  ['0042920', { anchor: -8743.3, count: 10, edge: 6, end: 9, outline: 'plain', style: 'crest', trim: 0x53443a,
    paint: 0xe0d6bd, roof: 'gable', eave: 32.68, peak: 33.52, door: 5.46, garage: 2.29, cut: 1.5, reach: 9.36,
    enamel: 0xe0d8cb, span: 2.4, width: 1.34, recess: 4.15 }],
  ['0062610', { anchor: -8745.82, count: 6, edge: 3, end: 5, outline: 'plain', style: 'grids', trim: 0xf1efe9,
    paint: 0xe1daba, roof: 'flat', eave: 32.91, peak: 33.72, door: 6.35, garage: 2.91, cut: 3.2, reach: 9.95,
    enamel: 0xe4dcce, span: 2.43, width: 1.34, recess: 4.11 }],
  ['0043398', { anchor: -8746.51, count: 10, edge: 6, end: 9, outline: 'plain', style: 'double', trim: 0xe2ddd6,
    paint: 0x7d8797, roof: 'gable', eave: 33.21, peak: 34.12, door: 6.39, garage: 2.89, cut: 2.7, reach: 9.63,
    enamel: 0x78412b, span: 2.44, width: 1.34, recess: 4.12 }],
  ['0046745', { anchor: -8747.45, count: 7, edge: 4, end: 6, outline: 'plain', style: 'drum', trim: 0xeee9dd,
    paint: 0xdfd7c7, roof: 'flat', eave: 33.13, peak: 33.61, door: 7.02, garage: 3.34, cut: 4.0, reach: 9.93,
    enamel: 0xd2c7b6, span: 2.48, width: 1.34, recess: 4.07 }],
  ['0050959', { anchor: -8747.35, count: 10, edge: 6, end: 9, outline: 'plain', style: 'sage', trim: 0x824436,
    paint: 0xc6c8af, roof: 'flat', eave: 33.33, peak: 33.89, door: 6.73, garage: 3.09, cut: 3.8, reach: 9.93,
    enamel: 0x6d3829, span: 2.45, width: 1.34, recess: 4.09 }],
  ['0055760', { anchor: -8749.22, count: 8, edge: 5, end: 7, outline: 'plain', style: 'navy', trim: 0x222d32,
    paint: 0x748a96, roof: 'flat', eave: 33.42, peak: 34.08, door: 6.7, garage: 3.06, cut: 4.1, reach: 10.0,
    enamel: 0x263236, span: 2.38, width: 1.34, recess: 4.18 }],
  ['0040291', { anchor: -8750.01, count: 9, edge: 6, end: 8, outline: 'plain', style: 'ochre', trim: 0x886241,
    paint: 0xc6a978, roof: 'gable', eave: 33.52, peak: 34.39, door: 6.69, garage: 3.15, cut: 3.2, reach: 10.0,
    enamel: 0x856040, span: 2.46, width: 1.34, recess: 4.06 }],
  ['0058086', { anchor: -8750.78, count: 8, edge: 5, end: 7, outline: 'plain', style: 'coral', trim: 0xf3efe6,
    paint: 0xde9480, roof: 'flat', eave: 33.69, peak: 34.39, door: 6.67, garage: 3.03, cut: 4.0, reach: 9.97,
    enamel: 0xa95843, span: 2.4, width: 1.34, recess: 4.12 }],
  ['0057485', { anchor: -8751.44, count: 5, edge: 3, outline: 'plain', style: 'wood', trim: 0xe4e2d6,
    paint: 0x843f36, roof: 'flat', eave: 33.96, peak: 34.24, door: 6.46, garage: 3.08, cut: 3.0, reach: 9.75,
    enamel: 0x422f2a, span: 2.63, width: 1.34, recess: 3.94 }],
  ['0030282', { anchor: -8752.68, count: 10, edge: 6, end: 9, outline: 'plain', style: 'lilac', trim: 0x84413d,
    paint: 0xafb4cc, roof: 'flat', eave: 33.97, peak: 34.52, door: 7.01, garage: 3.23, cut: 4.5, reach: 9.72,
    enamel: 0x4f5055, span: 2.45, width: 1.34, recess: 4.16 }],
  ['0037781', { anchor: -8753.5, count: 9, edge: 6, end: 8, outline: 'plain', style: 'teal', trim: 0x884039,
    paint: 0x287569, roof: 'flat', eave: 34.05, peak: 34.61, door: 0.92, garage: 4.78, cut: 5.8, reach: 9.87,
    enamel: 0x8e3635, span: 2.52, width: 1.34, recess: 4.21 }],
  ['0053088', { anchor: -8754.32, count: 6, edge: 3, end: 5, outline: 'plain', style: 'pearl', trim: 0xf0f0e9,
    paint: 0x99a5b7, roof: 'flat', eave: 34.07, peak: 34.74, door: 0.89, garage: 4.63, cut: 5.2, reach: 9.99,
    enamel: 0x4a4f56, span: 2.46, width: 1.34, recess: 4.08 }],
  ['0061750', { anchor: -8754.39, count: 7, edge: 4, end: 6, outline: 'plain', style: 'caramel', trim: 0xf5f0db,
    paint: 0xd9c09a, roof: 'flat', eave: 33.94, peak: 34.46, door: 6.52, garage: 2.96, cut: 3.4, reach: 9.86,
    enamel: 0xba9e78, span: 2.49, width: 1.34, recess: 4.13 }],
  ['0055512', { anchor: -8755.16, count: 10, edge: 4, end: 9, outline: 'plain', style: 'leaf', trim: 0xeee9db,
    paint: 0xabb0aa, roof: 'gable', eave: 33.78, peak: 34.48, door: 6.91, garage: 3.29, cut: 3.3, reach: 9.88,
    enamel: 0x762426, span: 2.52, width: 1.34, recess: 4.11 }],
  ['0057477', { anchor: -8755.97, count: 9, edge: 3, end: 8, outline: 'plain', style: 'cobalt', trim: 0xefefea,
    paint: 0x597696, roof: 'flat', eave: 33.57, peak: 34.17, door: 6.65, garage: 3.03, cut: 4.1, reach: 9.97,
    enamel: 0x7f3025, span: 2.57, width: 1.34, recess: 4.12 }],
  ['0075679', { anchor: -8755.52, count: 7, edge: 3, end: 6, outline: 'plain', style: 'timber', trim: 0x825333,
    paint: 0xe6d6b3, roof: 'gable', eave: 33.41, peak: 34.89, door: 0.89, garage: 3.89, cut: 4.3, reach: 9.93,
    enamel: 0x86522d, span: 2.54, width: 1.34, recess: 0.95 }],
  ['0068611', { anchor: -8755.93, count: 10, edge: 7, end: 9, outline: 'plain', style: 'star', trim: 0xf0e9d5,
    paint: 0xb7b78b, roof: 'hip', eave: 33.42, peak: 34.48, door: 1.68, garage: 4.45, cut: 5.2, reach: 9.76,
    enamel: 0x765241, span: 2.43, width: 1.34, recess: 0.68 }],
  ['0055919', { anchor: -8739.11, count: 9, edge: 8, end: 1, outline: 'plain', style: 'wine', trim: 0x722831,
    paint: 0xc5cdd2, roof: 'gable', eave: 33.31, peak: 34.46, door: 1.79, garage: 4.66, cut: 4.1, reach: 9.74,
    enamel: 0x9f9991, span: 2.6, width: 1.34, recess: 0.72 }],
  ['0055718', { anchor: -8758.32, count: 12, edge: 6, end: 11, outline: 'plain', style: 'end', trim: 0xf2ecd7,
    paint: 0xb3a085, roof: 'gable', eave: 33.16, peak: 34.11, door: 6.88, garage: 3.12, cut: 3.2, reach: 9.13,
    enamel: 0x68483b, span: 2.85, width: 1.34, recess: 4.28 }],
])

const clay = 0x9d523c

// The four stoops by Kirkham rise outside the footprint. The rest of the
// flights run back between the party wall and the garage.
function steps(w: Wall, h: Home, floor: number, near: boolean, access?: Access) {
  const { door, width, paint, recess, style } = h
  const run = 3.89, color = ['crest', 'navy', 'lancet', 'lavender'].includes(style) ? 0x8b4437 : 0x998f87
  if (recess) {
    avenueSteps(panel(w, 0, w.len, -recess), h, floor, run, recess, near, access, door < 2 ? -1 : 1, color)
    return
  }
  stoop(w, door, width, floor, run, near, access, color)
  if (!near) return
  const base = w.b.at(...point(w, door, run + 1.1))
  w.ledge(style === 'fan' ? 0x8a402d : iron, door, floor + 1.09, 1.05, 2.18, 0.081, 0.054)
  driveway(w, door, door, h.reach, 0xb7ad9e, width)
  for (const side of [-1, 1]) {
    const x = door + side * (width / 2 + 0.06)
    w.ledge(paint, x, floor - 1, 0.15, 3.6, 1.13, 0.55)
    for (let i = 0; i < 16; i++) {
      const t = (i + 0.5) / 16, height = 0.97 + (floor - base) * (1 - t)
      w.ledge(paint, x, base + height / 2 - 0.21, 0.15, height, run / 16, 1.1 + run * t)
    }
    w.b.rod(ivory, w.pt(x, floor + 0.84, 1.1), w.pt(x, base + 0.84, 1.1 + run), 0.086)
  }
}

// Keep the glass on the facets of the bow, including the short returns
// of the cedar and blue picture windows.
function upper(w: Wall, parts: Part[], h: Home, floor: number, near: boolean) {
  const { style, paint, eave, peak, trim, door, garage: x } = h
  const wide = ['lancet', 'ochre', 'wine', 'timber'].includes(style)
  const picture = ['wood', 'cobalt', 'pearl', 'double'].includes(style)
  const count = wide ? 1 : picture || style === 'fan' || style === 'star' || style === 'lavender' ? 3 :
    ['blue', 'crest', 'sage', 'teal', 'lilac', 'caramel', 'drum'].includes(style) ? 5 : 4
  const span = Math.min(2 * Math.min(x, w.len - x) - 0.28, wide ? 3.98 : style === 'wood' ? 4.84 : 4.23)
  const lo = x - span / 2, hi = x + span / 2
  const profile: Point[] = [[lo, -0.04]]
  for (let i = 0; i <= count; i++) {
    const t = picture ? [0, 0.2, 0.8, 1][i] : i / count
    profile.push([lo + span * t, wide || style === 'fan' ? 1.05 : 0.53 + 0.59 * Math.sin(t * Math.PI)])
  }
  profile.push([hi, -0.04])
  const faces = bay(w, profile, floor - 0.14, eave, paint, parts).slice(1, -1)
  const cap = panel(w, lo, hi, 1.14)
  const tile = style === 'timber' ? 0x644436 : style === 'wood' ? iron : clay
  if (style === 'double') roomRoof(panel(w, lo + 1.48, hi + 1.18, -2.55), parts, h, 'gable', tile, peak + 1.04)
  if (style === 'turret') {
    block(w, parts, door, 1.44, 0.04, 1.35, eave, peak + 0.36, paint)
    roomRoof(panel(w, door - 0.78, door + 0.78, 0.1), parts, { ...h, eave: peak + 0.36 }, 'hip', tile, peak + 0.84, 2.52)
  }
  if (h.roof === 'flat') {
    roomRoof(w, parts, h, 'flat', tile, peak - 0.18)
    if (style !== 'wood') {
      for (const s of [-1, 1]) block(w, parts, x + s * (span / 2 + 0.39), 0.55, 0.04, 0.68, eave, peak, paint)
      if (style !== 'turret' && style !== 'blue')
        roomRoof(cap, parts, h, 'hip', tile, eave + 0.45, 2.85)
      else roomRoof(cap, parts, h, 'flat', tile, peak - 0.13)
    }
  } else roomRoof(cap, parts, h, h.roof, tile, peak, 5.01)
  // A low tile eyebrow follows the curve. The stepped coping behind it
  // rises towards the middle of the bay, independently of the tile line.
  if (h.roof === 'flat' && style !== 'wood') {
    const ledge = style === 'turret' || style === 'caramel' || style === 'blue'
    for (const [i, f] of faces.entries()) {
      const rise = Math.sin((i + 0.5) * Math.PI / count)
      const top = peak - 0.19 + 0.29 * rise
      f.ledge(paint, f.len / 2, (top + eave) / 2, f.len + 0.04, top - eave, 0.28, -0.08)
      f.ledge(paint, f.len / 2, top, f.len + 0.06, 0.085, 0.31, -0.029)
      if (!ledge) {
        const y = eave - 0.16 + 0.22 * rise
        f.ledge(clay, f.len / 2, y, f.len + 0.08, 0.16, 0.39, 0.12)
        if (near) {
          const n = Math.ceil(f.len / 0.16)
          for (let j = 0; j < n; j++) {
            const u = (j + 0.5) * f.len / n
            f.b.rod(0xb06549, f.pt(u, y + 0.23, 0.041), f.pt(u, y + 0.015, 0.35), 0.105)
          }
        }
      }
    }
  }
  if (!near) return
  for (const [i, f] of faces.entries()) {
    const mid = f.len / 2
    if (wide || ['lavender', 'navy', 'coral'].includes(style) || (style === 'fan' && i === 1))
      archedLight(f, mid, floor + 0.33, f.len * (wide ? 0.78 : 0.81), trim, style === 'lancet')
    else {
      const panes = picture && i === 1 ? style === 'wood' ? 1 : 3 : style === 'grids' || style === 'star' ? 2 : 1
      windowPane(f, mid, floor + 0.47, f.len - 0.077, 1.81, panes, 0.05, trim)
      if (style === 'grids' || style === 'star') {
        for (let j = 1; j < 6; j++) f.ledge(trim, mid, floor + 0.47 + j * 0.3, f.len - 0.13, 0.038, 0.045, 0.134)
      }
      if (style === 'caramel' || style === 'crest')
        arch(f, mid, floor + 2.3, mid - 0.09, 0.046, 0.33, 0.064, 0xb49a73, paint, style === 'crest')
    }
    f.ledge(style === 'wood' ? iron : paint, mid, floor - 0.114, f.len, 0.078, 0.15, 0.069)
  }
  if (style === 'wood') cap.ledge(iron, span / 2, eave + 0.035, span + 1.29, 0.2, 1.36, -0.49)
  if (style === 'ochre') roundel(cap, span / 2, eave + 0.32, 0.14, 10, 0.12)
  if (style === 'timber') {
    cap.ledge(trim, span / 2, eave, span, 0.12, 0.09, 0.12)
    for (const t of [0.25, 0.5, 0.75])
      w.b.rod(trim, cap.pt(span / 2, eave, 0.12), cap.pt(t * span, eave + (peak - eave) * (1 - 2 * Math.abs(t - 0.5)), 0.12), 0.085)
  }
  if (style === 'wine') balcony(cap, 3.02, floor + 0.27, trim, false)
}

function lawton(w: Wall, parts: Part[], h: Home, floor: number, near: boolean) {
  const { garage, eave, paint, trim, door } = h
  const front = panel(w, garage - 2.36, garage + 2.36, 1.06)
  block(w, parts, garage, 4.72, 1.06, 1.15, floor - 0.16, eave, paint)
  roomRoof(front, parts, h, 'gable', clay, h.peak, 4.86)
  block(w, parts, door, 1.5, 0.13, 0.58, floor + 0.67, eave - 0.47, paint)
  if (!near) return
  for (const x of [1.56, 3.16]) archedLight(front, x, floor + 0.36, 1.26, trim)
  front.ledge(iron, 2.36, eave, 4.67, 0.12, 0.085, 0.08)
  balcony(front, 3.68, floor + 0.18, trim, false)
  for (const s of [-1, 1]) {
    const u = garage + s * 0.59
    w.b.rod(0x947659, w.pt(garage, floor - 0.56, 0.193), w.pt(u, floor - 1.64, 0.193), 0.041)
    w.b.rod(0x947659, w.pt(garage, floor - 2.62, 0.193), w.pt(u, floor - 1.64, 0.193), 0.041)
  }
  roundel(w, door, floor + 1.47, 0.34, 6, 0.17)
  shrub(w, 0.74, 1.7, 1.57)
  shrub(w, 5.15, 1.94, 1.29)
}

export const kirkham43WestSite = (id: string) => homes.has(id)

export function kirkham43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const home = homes.get(lot.id)
  if (!home || home.anchor !== lot.p[0][0] || home.count !== lot.p.length) return
  // Stop the finish at the back of the public sidewalk on this row.
  const h = { ...home, reach: home.reach - 3.75 }
  const parts: Part[] = []
  const { style, eave, paint, garage, door, span, trim } = h, floor = eave - 2.86
  const w = streetShell(b, lot, parts, h)
  const ground = style === 'star' || style === 'wine' || style === 'timber'
  if (ground) {
    block(w, parts, door, 1.55, 0.04, 1.18, floor - 0.11, eave, paint)
    if (style === 'timber') roomRoof(panel(w, 0, 1.99, 0.74), parts, { ...h, eave: floor - 0.24 }, 'hip', 0x644436, floor + 0.37, 1.75)
    else block(w, parts, w.len - 1.05, 1.14, 0.6, 1.19, floor + 0.17, h.peak + 0.76, paint, iron)
    if (near) pairEntry(w, h, 'round')
  } else {
    steps(w, h, floor, near, access)
    if (h.recess) block(w, parts, door, 1.52, 0.011, h.recess + 0.06, floor + 2.32, eave, paint)
  }
  if (style === 'end') lawton(w, parts, h, floor, near)
  else upper(w, parts, h, floor, near)
  if (near) {
    const y = pairDrive(w, h, style === 'sage' || style === 'fan' ? 0xb8aca1 : h.enamel,
      ['lancet', 'crest', 'grids', 'coral', 'blue', 'lavender'].includes(style) ? 4 : 0,
      style === 'star' || style === 'wine' ? 0x9e7163 : 0xb6ae9f)
    // The two low arched passages pass above the feet of the stairs.
    if (['end', 'teal', 'navy'].includes(style)) {
      const start = style === 'end' ? floor + 0.67 : floor + 0.58
      w.ledge(paint, door, (start + eave - 0.39) / 2, 1.48, eave - 0.39 - start, 0.16, 0.01)
      for (let i = -7; i <= 7; i++) {
        const d = 0.37 * (1 - Math.sqrt(1 - (i / 7) ** 2)) + 0.02
        w.ledge(paint, door + 0.098 * i, start - d / 2, 0.102, d, 0.17, 0.01)
      }
    }
    if (style === 'pearl' || style === 'wine' || style === 'blue' || style === 'navy') {
      const color = style === 'navy' ? 0x535453 : 0xc1c0b8
      for (let j = 0; j <= 5; j++) w.ledge(color, garage, y + j * 0.432, span, 0.07, 0.045, 0.146)
      for (const s of [-1, 0, 1]) w.ledge(color, garage + s * span / 2, y + 1.08, 0.087, 2.2, 0.048, 0.146)
    }
    if (style === 'lancet') {
      w.ledge(ivory, garage, y + 1.12, 0.086, 2.25, 0.096, 0.21)
      windowPane(w, 2.59, floor + 0.5, 1.32, 1.63, 2, 0.048, trim)
    }
    if (style === 'sage' || style === 'ochre' || style === 'crest') {
      const u = garage - span / 2 - 0.54
      w.ledge(paint, u, y + 1.08, 0.79, 2.16, 0.11, 0.069)
      for (const s of [-1, 1]) w.ledge(iron, u + s * 0.36, y + 1.06, 0.041, 2.13, 0.04, 0.139)
      w.ledge(iron, u + 0.23, y + 1.06, 0.074, 0.16, 0.05, 0.15)
    }
    if (style === 'grids' || style === 'drum') shrub(w, 0.84, 1.32, 0.71)
    if (['turret', 'timber', 'star', 'caramel'].includes(style)) fanlights(w, h, y, 2)
    if (['teal', 'leaf', 'cobalt', 'wine', 'end'].includes(style)) garageArch(w, garage, span, y, paint)
    if (style === 'fan' || style === 'lavender') {
      const u = style === 'fan' ? 2.23 : 5.71
      windowPane(w, u, floor + 0.52, 0.92, 1.53, 1, 0.06, ivory)
      railing(w, u, floor + 0.09, 1.04, 0.37, ivory)
    }
    if (style === 'turret' || style === 'blue' || style === 'sage' || style === 'pearl' || style === 'caramel') {
      const entry = panel(w, 0, w.len, -(h.recess ?? 0))
      for (let i = -4; i <= 4; i++) entry.ledge(0x96918c, door + i * 0.12, floor + 1.03, 0.029, 2.06, 0.04, 0.155)
    }
    if (style === 'star') {
      for (let j = 0; j < 5; j++) {
        const p = (i: number) => w.pt(w.len - 1.05 + 0.27 * Math.sin(i * Math.PI * 0.4), eave + 0.27 * Math.cos(i * Math.PI * 0.4), 0.65)
        b.rod(0x963c39, p(j), p(j + 2), 0.058)
      }
    }
    if (style === 'lilac') {
      // 180926097226018 shows lights inside the medallions and brick edging.
      for (const s of [-1, 1]) {
        roundel(w, garage + 2.32 * s, y + 1.24, 0.29, 6, 0.058)
        const x = garage + 1.75 * s
        w.ledge(iron, x, y + 2.29, 0.19, 0.32, 0.18, 0.12)
        w.ledge(0xaaa089, x, y + 2.29, 0.13, 0.2, 0.07, 0.22)
        const u = garage + 1.8 * s
        const edge = (v: number) => {
          const p = w.pt(u + (h.cut - garage) * v / h.reach, 0, v)
          p[1] = b.at(p[0], p[2]) + 0.11
          return p
        }
        b.rod(0x974f3b, edge(0.22), edge(h.reach - 0.22), 0.14, 'matte', 'box')
      }
    }
    if (style === 'wood') {
      for (const x of [0.8, 5.22]) w.ledge(0x854637, x, y + 1.24, 1.37, 2.61, 0.19, 0.11)
    }
    if (['double', 'ochre', 'wood', 'pearl', 'wine', 'timber'].includes(style)) {
      for (const s of [-1, 1]) shrub(w, garage + 2.07 * s, 1.37, style === 'double' || style === 'timber' ? 2.34 : 0.95)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
