import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { fanlights, pairDrive, quoins, sideDoor, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'ruby' | 'gray' | 'pink' | 'cedar' | 'pine' | 'ledge' | 'shutters' | 'ink' |
    'tiles' | 'vents' | 'visor' | 'hoop' | 'arch' | 'wine' | 'slate' | 'round' | 'mauve' |
    'sea' | 'balcony' | 'screen' | 'peak' | 'clay' | 'stripe' | 'rivera'
}

const homes = new Map<string, Home>([
  ['0093539', { anchor: -8962.7, count: 8, edge: 4, end: 7, outline: 'plain', style: 'ruby', trim: 0xf4eee5,
    paint: 0x993e48, roof: 'gable', eave: 21.04, peak: 22.28, door: 1.24, garage: 5.28, cut: 4.7, reach: 10.72,
    enamel: 0xf1ebe0, span: 2.45, width: 1.34, recess: 2.14 }],
  ['0143229', { anchor: -8959.42, count: 8, edge: 2, end: 7, outline: 'plain', style: 'gray', trim: 0xe8e6e1,
    paint: 0x878880, roof: 'flat', eave: 21.27, peak: 21.86, door: 1.25, garage: 5.04, cut: 5.35, reach: 11.49,
    enamel: 0xe1dfda, span: 2.57, width: 1.34, recess: 1.65 }],
  ['0107029', { anchor: -8962.64, count: 6, edge: 2, end: 5, outline: 'plain', style: 'pink', trim: 0xf4efeb,
    paint: 0xdf96a7, roof: 'gable', eave: 21.58, peak: 22.39, door: 1.13, garage: 5.32, cut: 4.9, reach: 10.69,
    enamel: 0xf6eceb, span: 2.54, width: 1.34, recess: 1.75 }],
  ['0107490', { anchor: -8963.36, count: 6, edge: 2, end: 5, outline: 'plain', style: 'cedar', trim: 0xf3e9d9,
    paint: 0xb7a38d, roof: 'hip', eave: 21.68, peak: 22.92, door: 1.22, garage: 5.13, cut: 4.8, reach: 10.7,
    enamel: 0xf3e9d9, span: 2.57, width: 1.34, recess: 2.17 }],
  ['0092867', { anchor: -8961.84, count: 10, edge: 6, end: 9, outline: 'plain', style: 'pine', trim: 0xf3eee6,
    paint: 0xd7c7a4, roof: 'gable', eave: 21.94, peak: 22.93, door: 1.27, garage: 5.29, cut: 5, reach: 10.61,
    enamel: 0xd7c7a4, span: 2.47, width: 1.34, recess: 2.16 }],
  ['0110271', { anchor: -8962.62, count: 7, edge: 5, outline: 'plain', style: 'ledge', trim: 0xf4f3f1,
    paint: 0xa6bbd7, roof: 'flat', eave: 22.16, peak: 22.79, door: 1.28, garage: 5.07, cut: 4.7, reach: 10.88,
    enamel: 0xc7d2db, span: 2.49, width: 1.34, recess: 2.36 }],
  ['0112990', { anchor: -8963.36, count: 8, edge: 4, end: 7, outline: 'plain', style: 'shutters', trim: 0xf4ebde,
    paint: 0x928b7d, roof: 'hip', eave: 22.27, peak: 23.44, door: 1.02, garage: 4.71, cut: 3.9, reach: 10.65,
    enamel: 0xe3dcd1, span: 2.48, width: 1.34, recess: 2.32 }],
  ['0038960', { anchor: -8964.13, count: 20, edge: 14, end: 19, outline: 'plain', style: 'ink', trim: 0x364965,
    paint: 0x6a7d9b, roof: 'gable', eave: 22.43, peak: 23.86, door: 1.39, garage: 5.84, cut: 5.5, reach: 10.12,
    enamel: 0xf0efec, span: 2.62, width: 1.34, recess: 2.77 }],
  ['0049397', { anchor: -8971.96, count: 20, edge: 12, end: 15, outline: 'plain', style: 'tiles', trim: 0xe7e3d7,
    paint: 0xf1eddf, roof: 'gable', eave: 22.83, peak: 23.71, door: 1.14, garage: 5.18, cut: 4.1, reach: 10.73,
    enamel: 0xf4f0ea, span: 2.59, width: 1.34, recess: 2.48 }],
  ['0134710', { anchor: -8965.73, count: 6, edge: 2, end: 5, outline: 'plain', style: 'vents', trim: 0xf1efea,
    paint: 0xe0e7ed, roof: 'gable', eave: 22.94, peak: 24.03, door: 1.21, garage: 5.43, cut: 4.4, reach: 10.66,
    enamel: 0xf7f4ed, span: 2.66, width: 1.34, recess: 2.41 }],
  ['0134229', { anchor: -8966.46, count: 6, edge: 2, end: 5, outline: 'plain', style: 'visor', trim: 0x403b3b,
    paint: 0xe7e4dd, roof: 'flat', eave: 23.16, peak: 23.75, door: 1.16, garage: 5.01, cut: 4.1, reach: 10.73,
    enamel: 0xbbc6d0, span: 2.49, width: 1.34, recess: 2.13 }],
  ['0136908', { anchor: -8967.21, count: 6, edge: 2, end: 5, outline: 'plain', style: 'hoop', trim: 0x545966,
    paint: 0xd4cfc5, roof: 'gable', eave: 23.32, peak: 24.61, door: 1.23, garage: 5.42, cut: 5.0, reach: 10.69,
    enamel: 0xe7e0cf, span: 2.52, width: 1.34, recess: 2.62 }],
  ['0132418', { anchor: -8968.06, count: 6, edge: 2, end: 5, outline: 'plain', style: 'arch', trim: 0xf6e9cf,
    paint: 0x75453e, roof: 'hip', eave: 23.63, peak: 24.74, door: 1.19, garage: 5.25, cut: 4.4, reach: 10.62,
    enamel: 0xfbf5ee, span: 2.51, width: 1.34, recess: 2.16 }],
  ['0130690', { anchor: -8968.86, count: 6, edge: 2, end: 5, outline: 'plain', style: 'wine', trim: 0x8b4459,
    paint: 0xebe9c6, roof: 'flat', eave: 23.68, peak: 24.16, door: 1.15, garage: 5.16, cut: 4.6, reach: 10.63,
    enamel: 0x8e4251, span: 2.47, width: 1.34, recess: 1.78 }],
  ['0124079', { anchor: -8969.53, count: 10, edge: 6, end: 9, outline: 'plain', style: 'slate', trim: 0xefeae4,
    paint: 0x78869e, roof: 'hip', eave: 23.64, peak: 24.97, door: 1.27, garage: 4.43, cut: 5, reach: 10.64,
    enamel: 0xd3d8da, span: 2.39, width: 1.34, recess: 2.11 }],
  ['0134591', { anchor: -8970.36, count: 6, edge: 2, end: 5, outline: 'plain', style: 'round', trim: 0x503c33,
    paint: 0x748287, roof: 'gable', eave: 24.02, peak: 24.79, door: 1.16, garage: 5.32, cut: 4.4, reach: 10.63,
    enamel: 0x503c33, span: 2.58, width: 1.34, recess: 2.36 }],
  ['0132992', { anchor: -8971.2, count: 6, edge: 2, end: 5, outline: 'plain', style: 'mauve', trim: 0xf4f1ea,
    paint: 0x967f7a, roof: 'flat', eave: 24.14, peak: 24.88, door: 1.31, garage: 5.19, cut: 4.0, reach: 10.53,
    enamel: 0x50494a, span: 2.58, width: 1.34, recess: 1.96 }],
  ['0135208', { anchor: -8971.96, count: 6, edge: 2, end: 5, outline: 'plain', style: 'sea', trim: 0xf1eee6,
    paint: 0x748788, roof: 'hip', eave: 24.37, peak: 25.64, door: 1.22, garage: 5.3, cut: 5.6, reach: 10.57,
    enamel: 0x744440, span: 2.5, width: 1.34, recess: 2.39 }],
  ['0132101', { anchor: -8972.69, count: 6, edge: 2, end: 5, outline: 'plain', style: 'balcony', trim: 0xf5f1e9,
    paint: 0xadb5b1, roof: 'slope', eave: 24.56, peak: 25.49, door: 1.28, garage: 5.15, cut: 5.1, reach: 10.51,
    enamel: 0xd4d5c9, span: 2.58, width: 1.34, recess: 2.17 }],
  ['0096451', { anchor: -8977.99, count: 10, edge: 6, end: 9, outline: 'plain', style: 'screen', trim: 0xf5f1ec,
    paint: 0xc0a589, roof: 'flat', eave: 24.71, peak: 25.31, door: 1.15, garage: 4.62, cut: 4.7, reach: 10.55,
    enamel: 0xf7eee2, span: 2.47, width: 1.34, recess: 2.06 }],
  ['0111674', { anchor: -8974.37, count: 8, edge: 4, end: 7, outline: 'plain', style: 'peak', trim: 0xece6d9,
    paint: 0xbdc2c7, roof: 'gable', eave: 24.95, peak: 26.44, door: 1.22, garage: 5.27, cut: 4.8, reach: 10.61,
    enamel: 0xcbd0d9, span: 2.47, width: 1.34, recess: 2.16 }],
  ['0134747', { anchor: -8975.05, count: 6, edge: 2, end: 5, outline: 'plain', style: 'clay', trim: 0xf7ede5,
    paint: 0x94847d, roof: 'gable', eave: 25.14, peak: 26.2, door: 1.16, garage: 4.78, cut: 3.7, reach: 10.46,
    enamel: 0xe6dcd0, span: 2.44, width: 1.34, recess: 1.88 }],
  ['0111841', { anchor: -8945.48, count: 10, edge: 0, end: 3, outline: 'plain', style: 'stripe', trim: 0x282930,
    paint: 0xe9e7dd, roof: 'hip', eave: 20.94, peak: 21.97, door: 1.39, garage: 5.11, cut: 4.61, reach: 10.19,
    enamel: 0x312e31, span: 2.87, width: 1.34, recess: 2.11 }],
  ['0136402', { anchor: -8975.91, count: 8, edge: 4, end: 7, outline: 'plain', style: 'rivera', trim: 0x805c4a,
    paint: 0xe5d9bd, roof: 'hip', eave: 25.13, peak: 26.76, door: 6.81, garage: 2.98, cut: 3.39, reach: 10.78,
    enamel: 0x59413b, span: 2.65, width: 1.34, recess: 1.73 }],
])

export const quintara44WestSite = (id: string) => homes.has(id)

// These houses share an uphill flight next to a garage. The projection
// above the garage and the porch recess have separate depths.
export function quintara44West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id)
  if (!h || h.count !== lot.p.length || h.anchor !== lot.p[0][0]) return
  const { door, garage, width, style, roof, paint, eave, peak, recess } = h
  const parts: Part[] = []
  const south = style === 'rivera'
  // On the gray house the first street edge is the outside stair wall.
  // Carry the line of the garage across the bottom of that projection.
  let shape = lot
  if (style === 'gray') {
    const wall = new Wall(b, ...lot.p[2], ...lot.p[3])
    const p = lot.p.slice()
    p[2] = point(wall, 0, -2.92)
    p[7] = point(wall, 7.59, -2.92)
    shape = { ...lot, p }
  }
  const w = streetShell(b, shape, parts, h)
  const floor = eave - 2.82
  const entry = panel(w, 0, w.len, -recess)
  const border = door + (south ? -1 : 1) * (width / 2 + 0.41)
  const left = south ? 0 : border, right = south ? border : w.len
  const span = right - left
  const front = projection(w, parts, left + span / 2, span, floor - 0.24, eave, paint)
  const wing = panel(w, south ? border : 0, south ? w.len : border, 0)
  block(wing, parts, wing.len / 2, wing.len, 0.11, recess + 0.22, eave - 0.32, eave, paint)
  const tiled = ['tiles', 'vents', 'clay'].includes(style)
  const tile = tiled ? 0xa9583c : style === 'rivera' || style === 'arch' ? 0x664a3c : 0x504c49
  const inner = ['pink', 'tiles', 'round', 'clay', 'arch'].includes(style)
  const mid = south ? 1.96 : Math.min(span - 1.65, garage - left + (style === 'clay' || style === 'slate' ? 0.4 : 0))
  const main = inner ? projection(front, parts, mid, 3.23, floor - 0.16, eave, paint) : front
  const center = inner ? main.len / 2 : mid
  const chimney = ['visor', 'ink', 'slate', 'shutters', 'mauve', 'peak', 'screen', 'ledge'].includes(style)
  if (inner || style === 'rivera') roomRoof(front, parts, h, 'hip', tile, peak - 0.28, 4.62)
  if (style === 'rivera') {
    // The roof over the bay sits below the setback top wall.
    block(w, parts, w.len / 2, w.len - 0.08, -3.21, 6.82, eave, 27.09, paint)
  } else roomRoof(main, parts, h, roof, tile, peak, 5.15)
  roomRoof(wing, parts, h, roof === 'flat' ? 'flat' : 'slope', tile,
    Math.max(eave + 0.14, peak - 0.66), 4.77)
  if (chimney) {
    const x = span - 0.63
    block(front, parts, x, style === 'screen' ? 1.96 : 0.72, -0.24, 1.22, eave - 0.12, peak + 0.52, paint)
    front.ledge(paint, x, peak + 0.51, style === 'screen' ? 2.06 : 0.86, 0.13, 1.33, -0.82)
  }
  if (style === 'arch') {
    for (let j = -9; j <= 9; j++) {
      const top = eave + 0.48 + 0.62 * Math.sqrt(1 - (j / 9.5) ** 2)
      block(main, parts, center + j * 0.17, 0.171, 0.17, 0.24, eave, top, paint)
    }
  }
  const brick = style === 'cedar' || style === 'pink' || style === 'rivera'
  const path = style === 'clay' || style === 'cedar' ? 0x984a39 : south ? 0x9b8069 : 0xb6aba2
  avenueSteps(entry, h, floor, 4.21, recess, near, access, south ? 1 : -1, brick ? 0x9e604c : 0xaaa195, path)
  if (style === 'hoop') {
    // Leave a walking opening in the fence on the line of the flight.
    const base = b.at(...point(w, door, 7.17))
    for (const [lo, hi] of [[0, door - 0.72], [door + 0.72, 3.59], [7.19, w.len]]) {
      block(w, parts, (lo + hi) / 2, hi - lo, 7.21, 0.11, base - 0.16, base + 1.46, 0x67554c)
      if (near) for (let u = lo + 0.07; u < hi; u += 0.17)
        w.ledge(0x503d36, u, base + 0.68, 0.025, 1.59, 0.035, 7.23)
    }
  }
  if (near) details(w, entry, front, main, h, floor, center, lot)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}

function details(w: Wall, entry: Wall, front: Wall, main: Wall, h: Home, y: number, mid: number, lot: Building) {
  const { paint, style, trim, eave, peak, door, reach, garage } = h
  const west = style === 'stripe', south = style === 'rivera'
  const { b } = w
  const red = 0x984a39
  const infill = style === 'ink' ? paint : west ? 0xeeeae5 : style === 'hoop' ? 0x77899b : style === 'wine' ? ivory :
    ['ledge', 'vents', 'peak', 'visor', 'mauve', 'pine'].includes(style) ? h.enamel : paint
  const lights = ['ink', 'pink', 'mauve', 'round', 'slate', 'sea', 'balcony'].includes(style) ? 0 :
    ['ruby', 'ledge', 'vents', 'arch'].includes(style) ? 4 : 2
  const ground = pairDrive(w, h, infill, lights, style === 'clay' || style === 'cedar' ? 0xa36459 : 0xb4ab9d,
    style === 'pink' || style === 'gray' || style === 'hoop' || style === 'ink' || style === 'clay' ? 3 : 2)
  if (style === 'pink') fanlights(w, h, ground, 3)
  if (style === 'slate' || style === 'screen' || style === 'clay') {
    const x = garage + h.span / 2 + 0.62
    const dark = style === 'screen'
    sideDoor(w, x, 0.86, dark ? iron : style === 'slate' ? paint : ivory, reach)
    if (dark) for (let j = -3; j <= 3; j++) w.ledge(iron, x + j * 0.1, ground + 1.17, 0.042, 2.24, 0.04, 0.19)
  }
  // A second solid cheek frames the bottom of the flight below the overhang.
  const x = door + (south ? -1 : 1) * h.width / 2
  const bottom = b.at(...point(entry, x, 5.31))
  const brick = style === 'cedar' || south
  const parapet = south ? 0xb5926e : paint
  const low = style === 'cedar' ? 0.14 : 0.89
  for (let j = 0; j < 17; j++) {
    const t = (j + 0.5) / 17
    const d = 1.1 + t * 4.21
    if (d < h.recess) continue
    const top = y + (bottom - y) * t + low
    entry.ledge(parapet, x, (top + bottom - 0.29) / 2, 0.16, top - bottom + 0.29, 0.25, d)
    if (brick) entry.ledge(ivory, x, top + 0.44, 0.031, 0.92, 0.031, d)
  }
  if (brick) b.rod(ivory, entry.pt(x, y + low + 0.9, 1.1), entry.pt(x, bottom + low + 0.9, 5.31), 0.049)
  const grille = style === 'screen' || style === 'tiles' || style === 'pine' || west || style === 'ledge'
  const glass = style === 'peak' ? red : style === 'wine' ? 0x772238 : west ? iron : trim
  entry.ledge(glass, door, y + 1.06, 1.03, 2.12, 0.034, 0.093)
  windowPane(entry, door, y + 0.92, 0.74, 1.02, 2, 0.113, glass)
  if (grille) for (let j = -5; j <= 5; j++) {
    entry.ledge(west ? iron : ivory, door + j * 0.112, y + 1.1, 0.026, 2.19, 0.047, 0.214)
  }
  if (style === 'balcony' || style === 'pink' || style === 'round') {
    for (let i = 0; i < 3; i++) for (const s of [0, 1])
      b.rod(ivory, w.pt(1.71, y + (i + s) * 0.8, 0.06), w.pt(2.13, y + (i + 1 - s) * 0.8, 0.06), 0.048)
  }
  const narrow = style === 'slate' || style === 'sea' || style === 'shutters'
  const wide = style === 'balcony' || style === 'screen' || style === 'wine'
  const span = narrow ? 1.93 : wide ? 2.87 : 2.49
  const floor = y + (style === 'balcony' ? 0.13 : narrow ? 0.56 : 0.36)
  const sash = style === 'hoop' ? ivory : trim
  const height = y + 2.32 - floor
  windowPane(main, mid, floor, span, height, style === 'balcony' || west ? 2 : 3, 0.074, sash)
  if (!['visor', 'wine', 'arch', 'balcony', 'tiles', 'ink', 'gray'].includes(style))
    main.ledge(sash, mid, floor + (style === 'clay' ? 1.47 : 0.46), span, 0.061, 0.071, 0.17)
  if (style === 'balcony') balcony(panel(main, mid - 1.6, mid + 1.6, 0.14), 3.31, y + 0.08, ivory, true)
  if (style === 'ink') {
    main.face('flat', 0xaaa9a4, mid - 0.49, floor + 0.45, 0.98, height - 0.55, 0.163)
    main.ledge(ivory, mid, floor + 0.45, span, 0.064, 0.05, 0.19)
    for (const side of [-1, 1]) {
      main.ledge(ivory, mid + side * span / 2, floor + height / 2, 0.07, height, 0.05, 0.19)
      main.ledge(trim, mid + side * 0.49, floor + height / 2, 0.05, height, 0.05, 0.19)
    }
    main.ledge(trim, mid, floor + height + 0.32, span - 0.41, 0.11, 0.08, 0.12)
    main.ledge(trim, mid, eave + 0.65, 0.11, 0.72, 0.08, 0.12)
  }
  if (style === 'visor' || style === 'pink') for (let j = -8; j <= 8; j++)
    main.ledge(iron, mid + j * 0.143, floor + height / 2, 0.022, height, 0.061, 0.194)
  if (style === 'ruby' || style === 'hoop') roundel(front, front.len / 2, eave + 0.45, 0.197, 12, 0.072)
  if (style === 'pink' || style === 'round' || south) roundel(front, south ? front.len - 0.68 : 0.68, y + 1.64, 0.31, 8, 0.061)
  if (['ruby', 'cedar', 'arch', 'wine', 'sea', 'stripe'].includes(style))
    windowPane(front, 0.73, y + 1.28, 0.46, 0.77, 1, 0.083, style === 'wine' ? ivory : trim)
  if (style === 'visor' || style === 'ledge')
    main.ledge(style === 'visor' ? 0x989188 : paint, mid, eave - 0.21, 3.66, 0.18, 0.76, 0.35)
  if (style === 'screen' || style === 'ledge' || west) {
    front.ledge(ivory, front.len / 2, y + 0.14, front.len, 0.13, 0.25, 0.12)
    front.ledge(ivory, front.len / 2, eave - 0.12, front.len, 0.11, 0.17, 0.08)
  }
  if (style === 'shutters') {
    quoins(main, y, 0x817a6c)
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
      const x = mid + s * 1.27
      b.rod(0x5d564d, main.pt(x - 0.21, floor + i * 0.208, 0.116), main.pt(x + 0.21, floor + i * 0.208 + 0.21, 0.116), 0.108)
    }
  }
  if (style === 'ruby' || style === 'arch' || style === 'wine' || style === 'shutters' || style === 'tiles') {
    main.ledge(sash, mid, floor - 0.061, span + 0.18, 0.11, 0.31, 0.18)
    for (const j of [-1, 0, 1]) main.ledge(sash, mid + j, floor - 0.18, 0.086, 0.17, 0.24, 0.16)
  }
  if (['ruby', 'hoop', 'balcony', 'stripe', 'pine'].includes(style))
    for (let j = 0; j < 12; j++) front.ledge(paint, front.len / 2, y + 0.24 * j, front.len, 0.034, 0.052, 0.018)
  if (south || style === 'pink' || style === 'round')
    for (let i = 1; i < 21; i++) front.ledge(paint, i * front.len / 21, y + 1.29, 0.031, 2.94, 0.041, 0.037)
  if (style === 'ink' || style === 'peak' || style === 'tiles' || style === 'vents' || style === 'clay') {
    const tiled = ['tiles', 'vents', 'clay'].includes(style)
    const color = tiled ? red : style === 'peak' ? 0x999da4 : trim
    for (const x of [0, main.len]) {
      b.rod(color, main.pt(x, eave, 0.16), main.pt(main.len / 2, peak, 0.16), tiled ? 0.178 : 0.102)
      if (!tiled) main.ledge(color, Math.abs(x - 0.17), y + 1.46, 0.188, 3.36, 0.14, 0.07)
    }
  }
  if (style === 'hoop') {
    const p = (x: number, height: number, depth = 6.43) => w.pt(x, ground + height, depth)
    b.rod(iron, p(2.66, 0), p(2.66, 2.41), 0.095)
    b.rod(iron, p(2.66, 2.41), p(2.66, 3.24, 5.94), 0.084)
    for (const s of [-1, 1]) {
      b.rod(iron, p(2.66, 3.65 + s * 0.5, 5.94), p(2.66, 3.65 + s * 0.5, 4.58), 0.076)
      b.rod(iron, p(2.66, 3.15, 5.26 + 0.68 * s), p(2.66, 4.15, 5.26 + 0.68 * s), 0.076)
    }
    const ring = (t: number) => p(2.94 + 0.23 * Math.cos(t), 3.24, 5.26 + 0.23 * Math.sin(t))
    for (let i = 0; i < 12; i++) b.rod(red, ring(i * Math.PI / 6), ring((i + 1) * Math.PI / 6), 0.035)
  }
  if (style === 'vents') for (const j of [-1, 0, 1]) roundel(front, front.len / 2 + j * 0.34, eave + 0.37, 0.063, 8, 0.09)
  if (style === 'pine' || style === 'wine' || style === 'shutters' || style === 'tiles' || style === 'round' || south)
    shrub(w, south ? garage + 2.11 : door + 1.36, 4.53, style === 'pine' ? 3.81 : style === 'wine' ? 2.02 : 1.29)
  if (south) for (let i = 0; i < 4; i++) {
    front.ledge(trim, 3.47, y + 0.63 + i * 0.46, 0.38, 0.46, 0.12, 0.075)
    front.ledge(ivory, 3.47, y + 0.63 + i * 0.46, 0.2, 0.21, 0.07, 0.154)
  }
  if (style === 'screen' || style === 'tiles') for (let i = -6; i <= 6; i++)
    main.ledge(ivory, mid + i * 0.179, floor + height / 2, 0.026, height, 0.043, 0.204)
  if (west || south) {
    const side = new Wall(b, ...lot.p[3], ...lot.p[4])
    for (const x of [2.14, 6.25, side.len - 1.73])
      windowPane(side, x, y + 0.68, 1.61, 1.45, 2, 0.067, trim)
  }
}
