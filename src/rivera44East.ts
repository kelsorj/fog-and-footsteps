import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, railing, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { fanlights, pairDrive, pairEntry, pairedRooms, quoins, returnHip, sideDoor, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'bands' | 'scarlet' | 'plain' | 'clipped' | 'iron' | 'inlay' | 'straw' | 'shingle'
    | 'brick' | 'siding' | 'emerald' | 'mint' | 'cream' | 'vent' | 'stone' | 'powder' | 'olive'
    | 'sage' | 'terrace' | 'roundel' | 'curved' | 'lilac' | 'gray' | 'corner'
}

// East side of 44th, Rivera to Santiago. Two runs of raised porches
// interrupt the ground-level entries. Chords span the staggered bay outlines.
const homes = new Map<string, Home>([
  ['0143609', { anchor: -8930.62, count: 4, edge: 2, outline: 'plain', style: 'bands', trim: 0xf6f1df,
    paint: 0x85886f, roof: 'flat', eave: 25.79, peak: 26.19, door: 3.22, garage: 5.69, cut: 4.86, reach: 4.69,
    enamel: 0xdedacf, span: 2.34, width: 1.34, recess: 0.3 }],
  ['0140365', { anchor: -8931.41, count: 4, edge: 2, outline: 'plain', style: 'scarlet', trim: 0xa62727,
    paint: 0xfaf6ef, roof: 'hip', eave: 26.05, peak: 27.31, door: 5.74, garage: 1.76, cut: 1.77, reach: 4.74,
    enamel: 0xf7f5f1, span: 2.24, width: 1.34, recess: 0.34 }],
  ['0144509', { anchor: -8932.14, count: 4, edge: 2, outline: 'plain', style: 'plain', trim: 0x403f40,
    paint: 0xd2cbc5, roof: 'flat', eave: 26.13, peak: 26.51, door: 1.68, garage: 5.74, cut: 5.73, reach: 4.67,
    enamel: 0xeae7e2, span: 2.39, width: 1.34, recess: 0.36 }],
  ['0141063', { anchor: -8932.97, count: 4, edge: 2, outline: 'plain', style: 'clipped', trim: 0x667fa6,
    paint: 0xa2a9b1, roof: 'gable', eave: 26.28, peak: 27.63, door: 5.8, garage: 1.79, cut: 1.78, reach: 4.56,
    enamel: 0xb9b9b7, span: 2.23, width: 1.34, recess: 0.33 }],
  ['0133314', { anchor: -8930.87, count: 6, edge: 2, end: 5, outline: 'plain', style: 'iron', trim: 0xe7e5da,
    paint: 0xebe5d8, roof: 'flat', eave: 26.44, peak: 26.68, door: 6.46, garage: 2.19, cut: 2.23, reach: 6.68,
    enamel: 0x746a58, span: 2.42, width: 1.34, recess: 0.82 }],
  ['0133651', { anchor: -8931.62, count: 6, edge: 2, end: 5, outline: 'plain', style: 'inlay', trim: 0x3c526c,
    paint: 0xf9f7f2, roof: 'flat', eave: 26.71, peak: 27.02, door: 6.39, garage: 2.29, cut: 2.32, reach: 6.67,
    enamel: 0xd9d6cd, span: 2.42, width: 1.34, recess: 1.06 }],
  ['0132178', { anchor: -8932.35, count: 4, edge: 2, outline: 'plain', style: 'straw', trim: 0xe9e7df,
    paint: 0xdab375, roof: 'gable', eave: 26.77, peak: 27.47, door: 6.34, garage: 2.12, cut: 2.15, reach: 6.58,
    enamel: 0xe3d4b4, span: 2.41, width: 1.34, recess: 1.14 }],
  ['0098004', { anchor: -8933.13, count: 8, edge: 6, outline: 'plain', style: 'shingle', trim: 0xeeece3,
    paint: 0xd9d0b7, roof: 'hip', eave: 26.9, peak: 28.34, door: 6.37, garage: 3.13, cut: 3.12, reach: 6.61,
    enamel: 0xf4f1eb, span: 2.47, width: 1.34, recess: 0.86 }],
  ['0097469', { anchor: -8933.94, count: 8, edge: 6, outline: 'plain', style: 'brick', trim: 0xf7f5ee,
    paint: 0xaea598, roof: 'hip', eave: 27.29, peak: 28.72, door: 5.84, garage: 2.08, cut: 2.07, reach: 6.39,
    enamel: 0xfbf8ef, span: 2.41, width: 1.34, recess: 0.34 }],
  ['0100760', { anchor: -8934.72, count: 8, edge: 6, outline: 'plain', style: 'siding', trim: 0xf2eeed,
    paint: 0x9ca1ab, roof: 'gable', eave: 27.49, peak: 29.39, door: 5.84, garage: 1.96, cut: 1.96, reach: 6.35,
    enamel: 0xb27749, span: 2.41, width: 1.34, recess: 0.42 }],
  ['0101427', { anchor: -8935.67, count: 8, edge: 6, outline: 'plain', style: 'emerald', trim: 0x39685e,
    paint: 0xefefe9, roof: 'hip', eave: 27.65, peak: 28.98, door: 5.57, garage: 1.88, cut: 1.87, reach: 6.4,
    enamel: 0x396357, span: 2.34, width: 1.34, recess: 0.35 }],
  ['0133039', { anchor: -8936.47, count: 6, edge: 2, outline: 'plain', style: 'mint', trim: 0x444648,
    paint: 0xa6bf98, roof: 'gable', eave: 27.84, peak: 29.08, door: 5.29, garage: 1.93, cut: 1.94, reach: 6.41,
    enamel: 0xf1f2e8, span: 2.42, width: 1.34, recess: 0.39 }],
  ['0128950', { anchor: -8937.24, count: 4, edge: 2, outline: 'plain', style: 'cream', trim: 0xe3dcd0,
    paint: 0xefece4, roof: 'hip', eave: 27.94, peak: 29.38, door: 5.57, garage: 1.86, cut: 1.86, reach: 6.36,
    enamel: 0xf6f4ef, span: 2.42, width: 1.34, recess: 0.55 }],
  ['0130093', { anchor: -8938.02, count: 4, edge: 2, outline: 'plain', style: 'vent', trim: 0xf9f7ef,
    paint: 0xf1ebc8, roof: 'gable', eave: 28.14, peak: 29.83, door: 5.66, garage: 1.97, cut: 1.97, reach: 6.46,
    enamel: 0xf5f2df, span: 2.42, width: 1.34, recess: 0.47 }],
  ['0104064', { anchor: -8938.82, count: 8, edge: 6, outline: 'plain', style: 'stone', trim: 0xf6f4ee,
    paint: 0xb4a89c, roof: 'hip', eave: 28.29, peak: 29.57, door: 5.72, garage: 1.95, cut: 1.96, reach: 6.37,
    enamel: 0xf8f4ea, span: 2.38, width: 1.34, recess: 0.48 }],
  ['0146557', { anchor: -8941.42, count: 4, edge: 2, outline: 'plain', style: 'powder', trim: 0xfbf9f5,
    paint: 0x94aeca, roof: 'hip', eave: 28.28, peak: 29.51, door: 5.89, garage: 1.93, cut: 1.94, reach: 6.51,
    enamel: 0xfaf9f5, span: 2.38, width: 1.34, recess: 0.5 }],
  ['0149236', { anchor: -8942.25, count: 4, edge: 2, outline: 'plain', style: 'olive', trim: 0xece4ca,
    paint: 0x727260, roof: 'gable', eave: 28.44, peak: 29.92, door: 5.42, garage: 1.64, cut: 1.62, reach: 6.53,
    enamel: 0xe9dbb4, span: 2.32, width: 1.34, recess: 0.6 }],
  ['0137197', { anchor: -8943.08, count: 8, edge: 6, outline: 'plain', style: 'sage', trim: 0xf6f4ef,
    paint: 0xb3ba9f, roof: 'flat', eave: 28.56, peak: 29.12, door: 6.03, garage: 1.85, cut: 1.86, reach: 6.35,
    enamel: 0xefece5, span: 2.41, width: 1.34, recess: 0.47 }],
  ['0057909', { anchor: -8941.7, count: 10, edge: 6, end: 9, outline: 'plain', style: 'terrace', trim: 0xf7f3e8,
    paint: 0xecdf9b, roof: 'slope', eave: 29.21, peak: 29.69, door: 6.38, garage: 2.24, cut: 2.26, reach: 6.55,
    enamel: 0xf9f8f1, span: 2.4, width: 1.34, recess: 1.18 }],
  ['0135049', { anchor: -8942.58, count: 6, edge: 2, end: 5, outline: 'plain', style: 'roundel', trim: 0xf5f4f3,
    paint: 0x9dabb2, roof: 'gable', eave: 29.11, peak: 30.12, door: 6.37, garage: 2.05, cut: 2.06, reach: 6.49,
    enamel: 0x929da4, span: 2.39, width: 1.34, recess: 1.12 }],
  ['0131184', { anchor: -8943.35, count: 4, edge: 2, outline: 'plain', style: 'curved', trim: 0xf3f3ee,
    paint: 0xb4cce7, roof: 'hip', eave: 29.32, peak: 30.37, door: 6.61, garage: 2.09, cut: 2.1, reach: 6.78,
    enamel: 0xd5e0e7, span: 2.42, width: 1.34, recess: 1.11 }],
  ['0134914', { anchor: -8944.12, count: 6, edge: 2, end: 5, outline: 'plain', style: 'lilac', trim: 0xb3a6c8,
    paint: 0x817b51, roof: 'flat', eave: 29.46, peak: 29.97, door: 6.22, garage: 2.37, cut: 2.38, reach: 6.54,
    enamel: 0xb3a6c8, span: 2.41, width: 1.34, recess: 0.94 }],
  ['0137130', { anchor: -8944.94, count: 6, edge: 2, end: 5, outline: 'plain', style: 'gray', trim: 0xf6f6f2,
    paint: 0x99948a, roof: 'gable', eave: 29.59, peak: 30.63, door: 6.47, garage: 2.18, cut: 2.2, reach: 6.5,
    enamel: 0xf5f3ea, span: 2.45, width: 1.34, recess: 1.15 }],
  ['0135286', { anchor: -8955.79, count: 6, edge: 0, end: 3, outline: 'plain', style: 'corner', trim: 0xf5f6ee,
    paint: 0xa6bcb8, roof: 'hip', eave: 29.75, peak: 30.46, door: 1.27, garage: 5.53, cut: 5.54, reach: 7.0,
    enamel: 0xaac0bc, span: 2.51, width: 1.34, recess: 1.19 }],
])

export const rivera44EastSite = (id: string) => homes.has(id)

function siding(w: Wall, y: number) {
  for (let j = 0; j < 14; j++) w.ledge(0x837d73, w.len / 2, y + j * 0.21, w.len, 0.018, 0.032, 0.014)
}

function paired(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { paint, trim, style: s, eave, peak } = h
  const flat = s === 'plain' || s === 'bands'
  const tile = ['scarlet', 'clipped', 'brick', 'stone', 'powder'].includes(s) ? 0x694940 : 0x575554
  const { w, l, r } = pairedRooms(b, lot, parts,
    { ...h, project: flat ? undefined : 'right', gambrel: s === 'clipped' }, tile, paint, 'slope')
  if (!near) return
  const y = eave - 2.86, mid = w.len / 4
  const quoin = s === 'brick' || s === 'stone' || s === 'scarlet'
  // Leave a real opening through the brick veneer for the recessed gate.
  if (s === 'brick' || s === 'scarlet') {
    const gap = h.width / 2 + 0.06, left = h.door - gap, right = h.door + gap
    const bottom = lot.base - 0.3, header = lot.base + 2.49
    if (s === 'brick') {
      w.face('brick', 0xffc5a7, 0, bottom, left, y - bottom, 0.017)
      w.face('brick', 0xffc5a7, right, bottom, w.len - right, y - bottom, 0.017)
      w.face('brick', 0xffc5a7, left, header, right - left, y - header, 0.017)
    } else {
      for (const side of [-1, 1]) {
        w.ledge(trim, h.door + side * (gap + 0.1), y - 1.5, 0.21, 3.02, 0.13, 0.033)
        w.ledge(trim, h.garage + side * (h.span / 2 + 0.06), y - 1.54, 0.12, 2.42, 0.14, 0.046)
      }
      w.ledge(trim, h.door, header + 0.12, h.width + 0.41, 0.24, 0.15, 0.043)
      w.ledge(trim, h.garage, header, h.span + 0.24, 0.14, 0.15, 0.043)
    }
  }
  const dark = s === 'brick' || s === 'stone' || s === 'mint' || s === 'emerald' || s === 'bands' || s === 'sage'
  const base = pairDrive(w, h, dark ? (s === 'emerald' ? ivory : paint) : h.enamel,
    ['scarlet', 'clipped', 'cream', 'bands', 'sage'].includes(s) ? 0 : 2, s === 'stone' ? 0x964338 : 0xb9b0a3)
  if (s === 'brick' || s === 'olive') fanlights(w, h, base, 2)
  const cross = s === 'stone' || s === 'sage' || s === 'brick'
  pairEntry(w, h, cross ? 'cross' : ['plain', 'bands', 'mint', 'olive'].includes(s) ? 'bars' : 'round')
  if (!flat && s !== 'mint') garageArch(w, h.door, h.width, base, s === 'brick' ? 0x965240 : s === 'scarlet' ? trim : paint)
  for (const face of [l, r]) {
    const right = face === r
    const wide = right && ['scarlet', 'clipped', 'powder', 'olive', 'sage'].includes(s)
    const narrow = right && ['brick', 'siding', 'mint', 'stone', 'vent'].includes(s)
    const juliet = !right && (s === 'emerald' || s === 'vent')
    const span = wide ? 2.68 : narrow ? 1.45 : s === 'plain' && !right ? 2.78 : 2.13
    const bottom = y + (juliet ? 0.16 : wide ? 0.41 : 0.65)
    const frame = s === 'plain' || s === 'emerald' || s === 'mint' ? trim : ivory
    if (s === 'siding') siding(face, y)
    if (s === 'scarlet' || s === 'emerald' || s === 'clipped')
      face.ledge(trim, mid, y + 1.49, span + 0.25, 2.13, 0.052, 0.036)
    windowPane(face, mid, bottom, span, eave - bottom - 0.36, wide || juliet ? 3 : 2, 0.074, frame)
    if (wide || s === 'brick' || s === 'mint' || s === 'siding' && !right)
      face.ledge(frame, mid, bottom + 0.48, span, 0.068, 0.04, 0.149)
    if (juliet) balcony(face, span + 0.15, bottom, iron, false)
    if (flat || quoin || s === 'clipped')
      face.ledge(trim, mid, y, face.len, 0.129, 0.131, 0.064)
    if (s === 'bands') face.ledge(trim, mid, peak - 0.23, face.len, 0.098, 0.13, 0.06)
    if (s === 'sage' || s === 'emerald') face.ledge(trim, mid, eave - 0.22, 0.21, 0.43, 0.125, 0.082)
    if (right && quoin) quoins(face, y, trim)
    if (right && !flat) for (const x of [0.36, r.len - 0.36])
      face.ledge(quoin ? trim : paint, x, y - 0.13, 0.36, 0.32, 0.56, -0.24)
  }
  if (s === 'clipped' || s === 'vent') {
    r.ledge(iron, mid, peak - 0.68, 0.32, 0.47, 0.06, 0.034)
    for (let i = -2; i <= 2; i++) r.ledge(paint, mid, peak - 0.68 + i * 0.09, 0.36, 0.032, 0.06, 0.077)
  }
  if (s === 'olive') {
    r.ledge(trim, mid, eave, r.len, 0.134, 0.092, 0.066)
    for (const sign of [-1, 1]) {
      b.rod(trim, r.pt(mid, peak, 0.069), r.pt(mid + sign * mid, eave, 0.069), 0.115)
      for (let i = 0; i < 8; i++) {
        const stem = (k: number) => r.pt(mid + sign * k * k * 0.018, eave + k * 0.107, 0.069)
        b.rod(trim, stem(i), stem(i + 1), 0.102)
      }
    }
  }
  if (['cream', 'emerald', 'scarlet', 'clipped', 'powder'].includes(s))
    shrub(w, w.len * 0.515, 1.56, s === 'cream' || s === 'powder' ? 1.93 : 1.08)
  if (s === 'bands') {
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    for (const lift of [y, peak - 0.23]) side.ledge(trim, side.len / 2, lift, side.len, 0.12, 0.14, 0.06)
    windowPane(side, side.len - 1.34, y + 0.65, 1.76, 1.85, 2, 0.067, trim)
  }
}

function raised(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style: s, paint, eave, peak, trim, door, recess } = h
  const w = streetShell(b, lot, parts, h)
  const left = s === 'corner', y = eave - 2.82
  const width = left ? 5.41 : 4.97
  const center = left ? w.len - width / 2 : width / 2
  const bay = projection(w, parts, center, width, y - 0.12, eave, paint)
  const tile = s === 'shingle' || s === 'curved' || left ? 0x4a494b : 0x71716e
  const side = left ? new Wall(b, ...lot.p[3], ...lot.p[4]) : undefined
  const wing = left ? panel(w, 0, w.len - width, 0.09) : panel(w, width, w.len, 0.09)
  roomRoof(bay, parts, h, h.roof, tile, peak, 5.12)
  roomRoof(wing, parts, h, h.roof === 'flat' ? 'flat' : 'slope', tile, eave + 0.24, 3.58)
  if (side) returnHip(side, parts, eave, tile)
  const red = s === 'gray'
  const back = panel(w, 0, w.len, -recess)
  avenueSteps(back, h, y, 4.21, recess, near, access, left ? -1 : 1, red ? 0x984135 : 0xc2b6a6,
    s === 'lilac' ? 0x994137 : 0xbcb5a7)
  if (s === 'inlay' || s === 'shingle')
    block(w, parts, 0.62, 0.72, -0.19, 0.82, eave, peak + 0.67, paint)
  if (s === 'terrace') {
    block(w, parts, w.len / 2, w.len, -3.43, 7.5, eave, eave + 2.54, paint)
    if (near) {
      const upper = panel(w, 0, w.len, -3.43)
      for (const x of [2.26, 5.93]) windowPane(upper, x, eave + 0.32, x < 3 ? 2.68 : 1.49, 1.66, 2, 0.037, trim)
      railing(w, w.len / 2, eave + 0.31, w.len, -0.44, trim)
    }
  }
  if (s === 'curved') {
    for (let i = -6; i <= 6; i++)
      block(bay, parts, 1.91 + i * 0.18, 0.18, 0.04, 0.24, eave - 0.01, eave + 0.71 - 0.011 * i * i, paint)
  }
  if (s === 'lilac') block(w, parts, 1.14, 2.16, -1.23, 2.67, peak, peak + 0.58, paint)
  if (!near) return
  const base = pairDrive(w, h, s === 'iron' ? 0xd6cfc2 : s === 'lilac' ? 0x887657 : h.enamel,
    s === 'gray' ? 4 : left || s === 'lilac' || s === 'terrace' ? 0 : 2, s === 'lilac' ? 0x994137 : 0xbbb1a2,
    s === 'lilac' ? 3 : 2)
  if (s === 'shingle') {
    sideDoor(w, 1.17, 0.95, ivory, h.reach)
    shrub(w, 6.18, 4.67, 2.43)
  }
  if (s === 'inlay' || s === 'lilac') for (const x of [0.56, 4.45]) {
    const c = w.pt(x, base + 1.64, 0.078)
    b.rod(trim, [c[0], c[1] - 0.085, c[2]], [c[0], c[1] + 0.085, c[2]], 0.18)
  }
  if (s === 'lilac') {
    // The red apron spans the front garden and stops before the sidewalk.
    const edge = (h.span + 0.27) / 2
    const right = h.garage + edge
    const left = h.garage - edge
    driveway(w, left / 2, left / 2 + h.cut - h.garage, h.reach, 0x994137, left)
    driveway(w, right + 0.83, right + 0.83 + h.cut - h.garage, h.reach, 0x994137, 1.66)
    fanlights(w, h, base, 3)
    for (const f of [bay, wing]) f.ledge(trim, f.len / 2, eave - 0.24, f.len, 0.21, 0.144, 0.082)
  }
  if (s === 'iron') {
    for (let j = 0; j <= 10; j++) {
      const height = y - 0.298 * j
      back.ledge(iron, door - 0.65, height + 0.49, 0.042, 1.03, 0.036, 1.1 + j * 0.421)
    }
    b.rod(iron, back.pt(door - 0.65, y + 1, 1.1), back.pt(door - 0.65, y - 1.98, 5.31), 0.063)
  }
  if (s === 'iron' || s === 'inlay') {
    windowPane(w, 5.33, y + 0.65, 0.6, 1.63, 1, 0.055, trim)
    if (s === 'iron') {
      for (let j = -4; j <= 4; j++) back.ledge(iron, door + j * 0.115, y + 1.1, 0.038, 2.21, 0.041, 0.135)
    } else {
      for (const x of [-0.48, 0.48])
        windowPane(w, h.garage + x, base + 1.18, 0.89, 0.98, 2, 0.177, 0x90674e)
    }
  }
  if (s === 'roundel') back.ledge(0x932f25, door, y + 1.08, 1.01, 2.16, 0.04, 0.093)
  const gallery = s === 'inlay' || s === 'straw' || s === 'terrace'
  const small = s === 'curved' || s === 'roundel' || left
  const mid = left ? width - 1.22 : small ? 1.91 : width / 2
  const span = small ? 2.34 : s === 'iron' ? 2.13 : 2.65
  if (s === 'shingle' || left || s === 'roundel') siding(bay, y)
  const sill = y + (gallery ? 0.12 : 0.47)
  windowPane(bay, mid, sill, span, eave - sill - 0.34, left ? 2 : 3, 0.067, ivory)
  if (!left) bay.ledge(ivory, mid, sill + 0.49, span, 0.064, 0.071, 0.136)
  if (gallery) {
    balcony(bay, s === 'terrace' ? width : span + 0.26, y + 0.05, s === 'inlay' ? iron : ivory, false)
    if (s === 'terrace') for (const sign of [-1, 1])
      windowPane(w, h.garage + sign * 0.32, base + 1.14, 0.43, 0.83, 1, 0.162, ivory)
  }
  if (small) windowPane(bay, left ? 0.83 : 4.13, y + 1.36, 0.68, 0.71, 1, 0.064, ivory)
  if (s === 'roundel') roundel(bay, width / 2, eave + 0.44, 0.226, 12, 0.084)
  if (side) {
    side.ledge(trim, side.len / 2, y, side.len, 0.12, 0.15, 0.047)
    windowPane(side, 1.22, sill, 2.34, 1.99, 2, 0.064, ivory)
    shrub(w, 0.28, 4.61, 1.84)
  }
}

export function rivera44East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id)
  if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
  const parts: Part[] = []
  if (['iron', 'inlay', 'straw', 'shingle', 'terrace', 'roundel', 'curved', 'lilac', 'gray', 'corner'].includes(h.style))
    raised(b, lot, parts, h, near, access)
  else paired(b, lot, parts, h, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
