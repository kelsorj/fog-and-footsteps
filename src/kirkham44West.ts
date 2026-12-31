import { type Batch, type Building, Wall } from './geometry'
import { bow, iron, ivory, panel, point, railing, roundel, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { block, projection } from './surveyDetails'
import { avenueSteps, roomRoof, streetShell } from './rowHouse'
import { gallery, pairDrive, pairEntry, shutters, sideDoor, yardFence, type PairHouse } from './avenuePair'
import { pickets } from './escondido'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'blue' | 'peach' | 'sage' | 'olive' | 'victorian' | 'cornice' | 'pale' | 'tan' |
    'blueGray' | 'brick' | 'gallery' | 'clipped' | 'shutter' | 'graphite' | 'adobe' |
    'ochre' | 'powder' | 'cocoa' | 'turret' | 'walnut' | 'lawton' | 'corner' | 'shed' | 'store'
}

const homes = new Map<string, Home>([
  ['0145462', { anchor: -8826.29, count: 7, edge: 2, end: 6, outline: 'plain', style: 'blue', trim: 0xf6f2ea,
    paint: 0x78839b, roof: 'gable', eave: 29.74, peak: 31.35, door: 6.72, garage: 3.29, cut: 3.4, reach: 8.3,
    enamel: 0xe3e5e3, span: 2.59, width: 1.34, recess: 3.84 }],
  ['0148703', { anchor: -8827.14, count: 6, edge: 2, end: 5, outline: 'plain', style: 'peach', trim: 0xf6f6e7,
    paint: 0xdcbba4, roof: 'flat', eave: 29.68, peak: 30.29, door: 0.9, garage: 4.16, cut: 4.2, reach: 8,
    enamel: 0xb49572, span: 2.7, width: 1.34, recess: 4.13 }],
  ['0143189', { anchor: -8827.84, count: 8, edge: 2, end: 7, outline: 'plain', style: 'sage', trim: 0x382f2b,
    paint: 0x94aa9f, roof: 'hip', eave: 29.82, peak: 30.91, door: 0.89, garage: 4.89, cut: 4.3, reach: 8,
    enamel: 0xe7e4db, span: 3.51, width: 1.34, recess: 4.24 }],
  ['0149411', { anchor: -8828.45, count: 10, edge: 6, end: 9, outline: 'plain', style: 'olive', trim: 0xf3ede3,
    paint: 0x969878, roof: 'flat', eave: 29.99, peak: 30.54, door: 0.96, garage: 5.27, cut: 5.2, reach: 8.4,
    enamel: 0xe4decb, span: 2.56, width: 1.34, recess: 4.51 }],
  ['0103445', { anchor: -8838.11, count: 12, edge: 6, end: 11, outline: 'plain', style: 'victorian', trim: 0xf4f1e8,
    paint: 0x81908e, roof: 'gable', eave: 32.87, peak: 34.42, door: 5.86, garage: 2.79, cut: 3.2, reach: 9.9,
    enamel: 0xdbd7cd, span: 2.69, width: 1.34, recess: 0.23 }],
  ['0085336', { anchor: -8836.97, count: 5, edge: 2, end: 4, outline: 'plain', style: 'cornice', trim: 0xe4dccd,
    paint: 0xede8db, roof: 'flat', eave: 30.52, peak: 30.93, door: 6.93, garage: 3.17, cut: 3.5, reach: 10,
    enamel: 0xd7d2c3, span: 4.39, width: 1.34, recess: 4.62 }],
  ['0080076', { anchor: -8839.49, count: 8, edge: 4, end: 7, outline: 'plain', style: 'pale', trim: 0xf5f0e8,
    paint: 0xdfdcca, roof: 'slope', eave: 30.56, peak: 31.63, door: 0.86, garage: 3.14, cut: 2.8, reach: 10.5,
    enamel: 0xc6c2ab, span: 2.53, width: 1.34, recess: 1.14 }],
  ['0129168', { anchor: -8836.89, count: 4, edge: 2, outline: 'plain', style: 'tan', trim: 0xf7f6f3,
    paint: 0xc3af98, roof: 'flat', eave: 30.93, peak: 31.33, door: 5.38, garage: 1.93, cut: 1.3, reach: 10.6,
    enamel: 0x695049, span: 2.57, width: 1.34, recess: 0.87 }],
  ['0069813', { anchor: -8837.61, count: 12, edge: 10, outline: 'plain', style: 'blueGray', trim: 0xe9e9dc,
    paint: 0x486571, roof: 'hip', eave: 31.06, peak: 32.43, door: 5.86, garage: 2.47, cut: 2.5, reach: 10.5,
    enamel: 0x405b63, span: 2.49, width: 1.34, recess: 0.16 }],
  ['0046642', { anchor: -8844.58, count: 4, edge: 2, outline: 'plain', style: 'brick', trim: 0x96604b,
    paint: 0xf0eeea, roof: 'slope', eave: 31.47, peak: 32.57, door: 1.88, garage: 5.96, cut: 5.6, reach: 10.5,
    enamel: 0xe5e2dd, span: 2.58, width: 1.34, recess: 0.67 }],
  ['0083365', { anchor: -8844.75, count: 6, edge: 4, outline: 'plain', style: 'gallery', trim: 0xd8c3a2,
    paint: 0xe4d6bf, roof: 'slope', eave: 31.81, peak: 32.67, door: 5.31, garage: 2.05, cut: 2.5, reach: 10.5,
    enamel: 0xb29778, span: 2.54, width: 1.34, recess: 0.51 }],
  ['0090773', { anchor: -8841.71, count: 4, edge: 2, outline: 'plain', style: 'clipped', trim: 0x574f4b,
    paint: 0xafaead, roof: 'flat', eave: 32.04, peak: 32.49, door: 5.99, garage: 2.13, cut: 1.9, reach: 10.5,
    enamel: 0x898483, span: 2.53, width: 1.34, recess: 0.69 }],
  ['0121651', { anchor: -8844.03, count: 8, edge: 6, outline: 'plain', style: 'shutter', trim: 0xfbfbf3,
    paint: 0xebe0cf, roof: 'gable', eave: 32.04, peak: 33.81, door: 2.02, garage: 5.76, cut: 4.1, reach: 10.3,
    enamel: 0xf2ede5, span: 2.49, width: 1.34, recess: 0.48 }],
  ['0086978', { anchor: -8842.71, count: 8, edge: 6, outline: 'plain', style: 'graphite', trim: 0xf0f0eb,
    paint: 0x48474e, roof: 'slope', eave: 32.19, peak: 33.01, door: 6.85, garage: 3.08, cut: 3, reach: 10.4,
    enamel: 0x27262a, span: 2.71, width: 1.34, recess: 4.37 }],
  ['0060115', { anchor: -8846.43, count: 9, edge: 5, end: 8, outline: 'plain', style: 'adobe', trim: 0xc5b794,
    paint: 0xf6eee2, roof: 'gable', eave: 32.08, peak: 33.09, door: 6.76, garage: 3.22, cut: 3.6, reach: 10.3,
    enamel: 0xe1ddd5, span: 2.83, width: 1.34, recess: 4.78 }],
  ['0066274', { anchor: -8839.94, count: 9, edge: 5, end: 8, outline: 'plain', style: 'ochre', trim: 0xd9d4c8,
    paint: 0xe2d9c3, roof: 'gable', eave: 31.91, peak: 33.11, door: 2.09, garage: 5.83, cut: 6.3, reach: 10.4,
    enamel: 0xe9e5e0, span: 2.52, width: 1.34, recess: 0.43 }],
  ['0140633', { anchor: -8840.78, count: 8, edge: 6, outline: 'plain', style: 'powder', trim: 0xdce5ed,
    paint: 0xb7d0e4, roof: 'gable', eave: 31.94, peak: 33.36, door: 2.17, garage: 5.72, cut: 5.2, reach: 10.4,
    enamel: 0xd6dfeb, span: 2.55, width: 1.34, recess: 0.56 }],
  ['0141366', { anchor: -8840.66, count: 8, edge: 6, outline: 'plain', style: 'cocoa', trim: 0x614b42,
    paint: 0xbea493, roof: 'hip', eave: 31.91, peak: 33.06, door: 2.06, garage: 5.87, cut: 5.4, reach: 9.5,
    enamel: 0xc1aa96, span: 2.58, width: 1.34, recess: 0.36 }],
  ['0013951', { anchor: -8847.7, count: 17, edge: 14, end: 16, outline: 'plain', style: 'turret', trim: 0x64707a,
    paint: 0xc39270, roof: 'hip', eave: 31.84, peak: 33.55, door: 0.88, garage: 4.66, cut: 4.6, reach: 8.6,
    enamel: 0x855f49, span: 2.52, width: 1.34, recess: 4.26 }],
  ['0149849', { anchor: -8840.76, count: 4, edge: 1, outline: 'plain', style: 'walnut', trim: 0xf0eee5,
    paint: 0xf0eae2, roof: 'slope', eave: 31.52, peak: 32.58, door: 7.36, garage: 1.66, cut: 1.6, reach: 7.6,
    enamel: 0xe6e2df, span: 2.61, width: 1.34, recess: 0 }],
  ['0147673', { anchor: -8831.92, count: 8, edge: 7, outline: 'plain', style: 'lawton', trim: 0xf5f2ed,
    paint: 0xdebba3, roof: 'slope', eave: 31.15, peak: 32.27, door: 0, garage: 6.29, cut: 6.6, reach: 7.7,
    enamel: 0x413633, span: 2.64, width: 1.34, recess: 0 }],
  ['0152289', { anchor: -8815.61, count: 4, edge: 0, outline: 'plain', style: 'corner', trim: 0xeef1eb,
    paint: 0x817577, roof: 'flat', eave: 32.31, peak: 32.92, door: 0, garage: 0, cut: 0, reach: 5.46,
    enamel: 0x7c7777, span: 0, width: 1.34, recess: 0 }],
  ['0172564', { anchor: -8839.36, count: 4, edge: 0, outline: 'plain', style: 'shed', trim: 0x93917f,
    paint: 0xc1bba0, roof: 'flat', eave: 29.02, peak: 29.4, door: 0, garage: 0, cut: 0, reach: 11,
    enamel: 0x745b4a, span: 0, width: 1.34, recess: 0 }],
  ['0174413', { anchor: -8837.91, count: 4, edge: 0, outline: 'plain', style: 'store', trim: 0x93917f,
    paint: 0xc1bba0, roof: 'flat', eave: 28.81, peak: 29.05, door: 0, garage: 0, cut: 0, reach: 11,
    enamel: 0x745b4a, span: 0, width: 1.34, recess: 0 }],
])

const tile = 0x894636
const slate = 0x47464b

// Kirkham's corner windows turn onto the long return, above the barred lights.
function kirkham(w: Wall, lot: Building, h: Home, parts: Part[], near: boolean) {
  const { paint, trim, eave } = h
  const side = new Wall(w.b, ...lot.p[1], ...lot.p[2])
  roomRoof(w, parts, h, 'flat')
  block(side, parts, 4.38, 0.84, 0.54, 0.61, eave - 3.24, eave + 1.51, paint)
  if (!near) return
  for (const face of [w, side]) {
    for (const y of [eave - 5.98, eave - 3.18]) face.ledge(trim, face.len / 2, y, face.len, 0.144, 0.16, 0.073)
    for (const x of [1.43, 5.15]) {
      windowPane(face, x, eave - 8.24, 1.28, 1.17, 2, 0.066, trim)
      for (let j = -3; j <= 3; j++) face.ledge(iron, x + j * 0.18, eave - 7.66, 0.029, 1.26, 0.085, 0.17)
      windowPane(face, x, eave - 2.11, 1.41, 1.44, 2, 0.059, trim)
    }
    windowPane(face, face === w ? w.len - 1.46 : 1.04, eave - 5.68, face === w ? 2.93 : 2.1, 2.41, 3, 0.06, trim)
  }
  roundel(w, 2.12, eave - 4.15, 0.37, 16, 0.101)
  windowPane(side, 7.37, eave - 5.42, 1.82, 1.69, 2, 0.054, trim)
  windowPane(side, 8.89, eave - 2.12, 1.42, 1.44, 2, 0.054, trim)
  sideDoor(side, 9.62, 1.23, 0x594342, h.reach)
}

// The two small outbuildings are behind one continuous, two-tone fence.
function court(b: Batch, parts: Part[], near: boolean, south: boolean) {
  const fence = new Wall(b, -8831.92, 2528.79, -8830.74, 2517.94)
  const y = b.at(...point(fence, 5.42, 0))
  const [lo, hi, color] = south ? [0, 5.48, 0xcfac99] : [5.48, fence.len, 0x81746c]
  block(fence, parts, (lo + hi) / 2, hi - lo, 0, 0.13, y - 0.28, y + 1.89, color)
  if (near) for (let x = lo + 0.11; x < hi; x += 0.18)
    fence.ledge(color - 0x191713, x, y + 0.94, 0.012, 1.91, 0.025, 0.01)
  if (near && south) for (let i = 0; i < 13; i++) {
    const x = 1.41 + i * 0.384
    for (let j = 0; j < 3; j++) b.solid('crown', i > 7 ? [0x7a1b3a, 0xb71f56, 0x6f153c][j] : [0x414f2c, 0x375235, 0x50603d][j],
      ...fence.pt(x + j * 0.059, y + 1.89 + Math.sin(i * 1.53 + j) * 0.26 + j * 0.17, 0.167), 0.86, 0.66, 0.57)
  }
}

function entrance(w: Wall, h: Home, parts: Part[], near: boolean, access?: Access) {
  const { door, width, paint, eave, recess = 0, style } = h
  const y = eave - (style === 'victorian' ? 5.78 : 3.14)
  const back = panel(w, 0, w.len, -recess)
  if (recess < 3 && style !== 'victorian') {
    if (recess) block(w, parts, door, width + 0.18, 0.01, recess + 0.13, y - 0.13, eave, paint)
    if (!near) return
    if (style === 'blueGray') sideDoor(back, door, 1.06, 0xb06336, h.reach + recess)
    else pairEntry(w, h, ['shutter', 'powder', 'ochre', 'gallery'].includes(style) ? 'round' : 'bars',
      style === 'cocoa' ? 0x9e5041 : 0xb7aca1)
    return
  }
  avenueSteps(back, h, y, 3.89, recess, near, access, door < 2 ? -1 : 1,
    style === 'victorian' ? 0x465d58 : ['cornice', 'turret', 'graphite'].includes(style) ? 0x94877b : 0x993e37)
  if (['cornice', 'adobe', 'turret'].includes(style)) {
    block(w, parts, door, width + 0.21, 0.09, 0.35, style === 'turret' ? y + 2.32 : y + 0.32, style === 'adobe' ? y + 0.85 : eave, paint)
    if (style === 'adobe') block(w, parts, door, width + 0.22, 0.09, 0.31, eave - 0.41, eave, paint)
    if (style === 'turret') roomRoof(panel(w, 0.04, 1.69, 0.12), parts, h, 'gable', slate, eave + 1.32, 1.67)
  }
  if (style === 'victorian') {
    block(w, parts, door, 2.67, 1.06, 1.41, y + 2.51, y + 2.71, paint)
    block(w, parts, door, 1.55, 0.011, 0.26, y + 2.61, eave, paint)
    if (near) for (const s of [-1, 1]) {
      const x = door + s * 0.73
      back.ledge(ivory, x, y + 1.21, 0.14, 2.59, 0.14, 1.05)
      const bottom = w.b.at(...point(back, x, 4.99))
      for (let j = 0; j <= 24; j++)
        back.ledge(ivory, x, y + (bottom - y) * j / 24 + 0.47, 0.047, 0.97, 0.06, 1.1 + 3.89 * j / 24)
      w.b.rod(ivory, back.pt(x, y + 0.96, 1.1), back.pt(x, bottom + 0.96, 4.99), 0.093)
    }
  }
}

function northGroup(w: Wall, h: Home, parts: Part[], near: boolean) {
  const { style, eave, paint, trim, garage } = h
  const y = eave - 3.04
  if (style === 'victorian' || style === 'cornice' || style === 'turret') {
    const old = style === 'victorian', round = style === 'cornice'
    const x = old ? 2.55 : round ? 2.99 : 4.69
    const bay = bow(w, parts, x, old ? 3.89 : 5.05, y - (old ? 2.84 : 0.18), old ? y - 0.27 : eave, paint, old || round ? 3 : 5)
    roomRoof(w, parts, h, old ? 'gable' : h.roof, old ? slate : 0x785042)
    if (!near) return
    for (const face of bay) {
      const sill = old ? y - 2.35 : y + 0.38
      if (round) {
        if (face === bay[1]) for (const offset of [-0.89, 0, 0.89])
          windowPane(face, face.len / 2 + offset, sill, 0.77, 1.61, 1, 0.069, trim)
      } else windowPane(face, face.len / 2, sill, face.len - 0.21, old ? 1.61 : 1.98,
        face.len > 2 ? 3 : 1, 0.069, trim)
      face.ledge(trim, face.len / 2, sill + 1.99, face.len, 0.14, 0.19, 0.069)
      if (old) {
        face.ledge(0x813e42, face.len / 2, sill + 2.11, face.len, 0.064, 0.18, 0.072)
        face.ledge(slate, face.len / 2, sill - 0.43, face.len, 0.09, 0.13, 0.05)
      }
    }
    if (old) {
      windowPane(w, 3.71, y + 0.38, 4.26, 1.81, 4, 0.064, trim)
      for (let j = 0; j < 19; j++) w.ledge(0x606e6d, 3.9, y - 0.04 + j * 0.161, 7.73, 0.014, 0.06, 0.017)
    }
    if (round) {
      for (let i = 0; i < 10; i++) w.ledge(trim, 0.69 + i * 0.53, eave - 0.16, 0.14, 0.19, 0.26, 0.88)
    }
    return
  }
  const blue = style === 'blue', peach = style === 'peach', sage = style === 'sage'
  const face = panel(w, blue ? 0 : 1.73, blue ? 5.83 : w.len, 0.54)
  const x = blue ? 2.88 : sage ? 5.11 : garage
  const room = projection(w, parts, x, blue ? 5.68 : sage ? 4.37 : peach ? 5.83 : 4.47, y + 0.06, eave, paint)
  roomRoof(face, parts, h, h.roof, blue ? 0x743f3e : slate)
  if (!near) return
  windowPane(room, room.len / 2, y + 0.41, blue || peach ? 3.39 : 2.64, blue || peach ? 2.19 : 1.87, blue || peach ? 4 : 3, 0.069, trim)
  if (blue) {
    roundel(room, room.len / 2, eave + 0.62, 0.259, 14, 0.13)
    w.face('flat', 0x354767, 0.01, y - 3.11, 5.94, 3.11, 0.033)
    for (let j = 0; j < 22; j++) room.ledge(trim, 0.15 + j * 0.252, eave - 0.1, 0.094, 0.16, 0.15, 0.05)
    for (const a of [0.74, 1.42, 4.98, 5.42]) room.ledge(trim, a, y - 0.08, 0.16, 0.41, 0.43, -0.17)
  } else if (sage) {
    railing(room, room.len / 2, y + 0.23, 3.19, 0.48, iron)
    for (const a of [0.26, room.len - 0.26]) for (let j = 0; j < 9; j++)
      room.ledge(paint, a, y + 0.24 + j * 0.34, 0.52, 0.309, 0.11, 0.073)
  } else {
    roundel(peach ? room : w, peach ? 0.47 : 2.27, y + 1.83, 0.241, 16, 0.12)
    room.ledge(peach ? 0xd0bca0 : trim, room.len / 2, eave - 0.25, room.len, 0.112, 0.23, 0.11)
    if (peach) room.ledge(0xe6d9b9, room.len / 2, eave + 0.36, room.len, 0.12, 0.21, 0.09)
    shrub(w, peach ? 1.91 : 2.76, 1.19, peach ? 1.87 : 0.73)
  }
}

function gables(w: Wall, h: Home, parts: Part[], near: boolean) {
  const { style, paint, trim, eave, garage, door } = h
  const y = eave - 2.58
  const adobe = style === 'adobe', cocoa = style === 'cocoa'
  const x = adobe ? 3.16 : door
  const span = adobe ? 5.08 : 3.87
  const face = projection(w, parts, x, span, y - 0.41, eave, paint)
  roomRoof(face, parts, h, h.roof, adobe ? tile : cocoa ? 0x785046 : slate)
  roomRoof(panel(w, adobe ? 5.73 : 4.09, w.len, 0.04), parts, h, adobe || style === 'powder' ? 'slope' : 'hip',
    adobe ? tile : cocoa ? 0x785046 : slate, eave + (adobe ? 0.61 : 0.89))
  if (style === 'shutter') block(w, parts, 4.46, 0.76, 0.14, 0.91, eave - 0.11, eave + 1.42, paint)
  if (!near) return
  if (adobe) {
    for (const s of [-1, 1]) {
      windowPane(face, span / 2 + s * 0.76, y + 0.21, 1.26, 1.79, 2, 0.062, trim)
      for (const d of [0, 1]) w.b.rod(tile, face.pt(span / 2 + s * (d ? 2.26 : 0), d ? y + 1.17 : h.peak, 0.12),
        face.pt(span / 2 + s * (d ? 2.81 : 2.44), d ? y + 0.54 : eave, 0.12), 0.17)
      shrub(w, x + s * 2.19, 0.71, 1.87)
    }
    tileEdge(panel(w, 5.82, w.len, 0.17), eave)
    roundel(face, span / 2, eave + 0.18, 0.19, 12, 0.16)
  } else {
    windowPane(face, span / 2, y, 1.64, 2.09, 2, 0.067, trim)
    windowPane(w, garage, y + 0.38, 1.67, 1.59, 2, 0.067, trim)
    if (style === 'powder') {
      const center = span / 2
      face.ledge(trim, center, y + .56, 1.64, .085, .07, .15)
      face.ledge(trim, center, eave, span, .11, .18, .14)
      for (let i = 0; i < 6; i++)
        face.ledge(trim, center, eave + .1 + i * .16, span - .38 - i * .44, .03, .06, .13)
      for (let i = 0; i < 5; i++)
        face.ledge(slate, center, eave + .35 + i * .09, .31, .045, .05, .23)
      w.ledge(trim, garage, y + .25, 2.04, .13, .23, .12)
      for (const side of [-1, 1]) roundel(w, garage + side * 1.5, y - 1.2, .11, 4, .15)
    } else if (style === 'shutter') {
      shutters(face, y, 1.64, trim, true)
      for (const a of [0.62, 3.42]) windowPane(w, a, y - 2.69, 0.54, 1.42, 1, 0.071, iron)
    } else if (cocoa) {
      for (const a of [0.26, span - 0.26]) for (let j = 0; j < 8; j++)
        face.ledge(trim, a, y - 0.22 + j * 0.37, 0.49, 0.352, 0.09, 0.061)
      face.ledge(ivory, span / 2, y + .63, 1.52, .065, .06, .16)
      w.ledge(ivory, garage, y + .9, 1.54, .065, .06, .16)
      for (const side of [-1, 1]) {
        face.ledge(trim, span / 2 + side * 1.64, y - .51, .32, .29, .19, .1)
        shrub(w, door + side * 1.45, 1.03, .89)
      }
      w.ledge(trim, garage, y + 0.23, 2.09, 0.17, 0.34, 0.16)
    } else for (let j = 0; j < 4; j++) face.ledge(slate, span / 2, eave + 0.21 + j * 0.09, 0.39, 0.041, 0.043, 0.052)
  }
}

function paired(w: Wall, lot: Building, h: Home, parts: Part[], near: boolean) {
  const { style, eave, paint, door, garage, trim } = h
  const y = eave - 2.54, mid = w.len / 2
  const graphite = style === 'graphite', brick = style === 'brick'
  const walnut = style === 'walnut', lawton = style === 'lawton'
  if (graphite || brick) {
    block(w, parts, brick ? mid : 0.47, 0.82, 0.49, 0.83, brick ? eave - 0.01 : y - 3.92,
      eave + (brick ? 1.26 : 1.85), brick ? tile : paint)
    if (graphite) block(w, parts, mid, 6.97, -7.43, 6.43, eave, 34.47, paint)
  }
  if (style === 'blueGray') {
    roomRoof(panel(w, 0, 4.3, 0.61), parts, h, 'hip', slate, h.peak, 3.71)
    roomRoof(panel(w, 4.3, w.len, 0.1), parts, h, 'hip', slate, h.peak - 0.21, 3.71)
  } else roomRoof(graphite ? panel(w, 0.04, 6.13, 0.12) : panel(w, 0, w.len, 0.59),
    parts, h, h.roof, graphite ? tile : style === 'pale' ? 0x824941 : slate, h.peak, 3.26)
  const flat = graphite || walnut || lawton || style === 'gallery'
  const face = flat ? w : projection(w, parts, mid, w.len - 0.09, y - 0.52, eave, paint)
  if (walnut) pickets(panel(w, w.len, w.len + 1.54, 0.01), parts, near)
  if (lawton) yardFence(w, parts, 0.023, 4.85, near, iron, 1.26)
  if (!near) return
  if (style === 'gallery') {
    gallery(w, eave, trim)
    for (const x of [0.58, w.len - 0.58]) w.ledge(trim, x, eave - 1.43, 0.063, 2.83, 0.079, 0.79)
  }
  if (graphite) {
    sideDoor(w, 5.21, 0.82, iron, h.reach)
    tileEdge(panel(w, 0, 6.11, 0.12), eave)
    windowPane(w, 3.09, y + 0.19, 2.69, 1.93, 3, 0.056, trim)
    windowPane(w, 5.47, y + 0.79, 0.64, 1.37, 1, 0.068, trim)
    return
  }
  const wide = ['blueGray', 'clipped', 'tan'].includes(style)
  for (const s of [-1, 1]) {
    const x = mid + s * (lawton ? 2.53 : mid * 0.51)
    const span = wide && s < 0 ? 2.65 : style === 'pale' ? 1.62 : 1.84
    const tall = style === 'gallery' || lawton && s < 0
    windowPane(face, x, y + (tall ? 0.02 : 0.39), span, tall ? 2.09 : 1.72, span > 2 ? 3 : 2, 0.067, brick ? iron : trim)
    if (walnut) shutters(panel(w, x - 1.53, x + 1.53, 0.01), y + 0.32, span, trim, true)
  }
  if (lawton || walnut || style === 'clipped' || style === 'pale') {
    const dark = walnut ? 0x534544 : paint - 0x161310
    const n = walnut ? 21 : style === 'pale' ? 41 : 11
    if (walnut) face.face('flat', 0x443636, 0.02, y - 0.41, face.len - 0.04, 2.94, 0.019)
    for (let i = 0; i < n; i++) {
      if (style === 'pale') face.ledge(dark, i * face.len / n, y + 1.02, 0.021, 3.01, 0.047, 0.017)
      else face.ledge(dark, mid, y - 0.37 + i * 2.91 / n, face.len, 0.017, 0.032, 0.034)
    }
    if (walnut || lawton) {
      const side = new Wall(w.b, ...lot.p[lawton ? 6 : 0], ...lot.p[lawton ? 7 : 1])
      windowPane(w, lawton ? 2.18 : 5.83, y - 2.63, 1.92, 1.52, 2, 0.067, trim)
      if (walnut) side.face('flat', 0x473a39, 0, y - 0.41, side.len, 2.94, 0.028)
      windowPane(side, side.len - 1.12, y + 0.37, 1.52, 1.89, 2, 0.068, trim)
    }
  }
  if (brick) {
    w.face('flat', tile, 0, y - 3.63, 1.14, 3.14, 0.035)
    for (const [a, length] of [[3.59, 1.98], [7.59, 0.59]]) w.ledge(tile, a, y - 2.07, length, 3.14, 0.07, 0.032)
    w.ledge(tile, garage, y - 0.81, 2.81, 0.59, 0.074, 0.031)
    for (const x of [door - 1.07, door + 1.07]) {
      shrub(w, x, 1.49, 2.43)
      w.ledge(tile, x, y - 3.19, 1.17, 0.82, 0.26, 2.21)
    }
  }
  if (style === 'clipped' || walnut) {
    const base = w.b.at(...point(w, 4.51, 1.5))
    for (const x of [3.88, walnut ? 6.24 : 7.24]) {
      w.b.post(0x564436, ...w.pt(x, base, 1.51), 2.03, 0.087)
      for (let i = 0; i < 3; i++) w.b.solid('crown', 0x30402c,
        ...w.pt(x + (i === 1 ? -0.28 : 0.17), base + 0.71 + i * 0.64, 1.51), 1.13, 0.61, 1.12)
    }
    if (walnut) for (let i = 0; i < 6; i++) shrub(w, 3.59 + i * 0.51, 2.68, 0.85)
  }
  if (style === 'tan') {
    shrub(w, 6.79, 0.66, 1.81)
    for (let j = 0; j < 6; j++) w.b.solid('crown', 0xab2941, ...w.pt(6.66 - j * 0.29, y - 1.36 + 0.08 * j, 0.7), 0.52, 0.49, 0.65)
  }
  if (style === 'blueGray') for (const x of [garage - 1.68, garage + 1.68]) roundel(w, x, y - 1.47, 0.13, 4, 0.121)
}

export const kirkham44WestSite = (id: string) => homes.has(id)

export function kirkham44West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  if (!site || lot.p.length !== site.count || lot.p[0][0] !== site.anchor) return
  const h = { ...site, reach: site.reach - 2.31 }
  const { style, enamel, garage, eave } = h
  const parts: Part[] = []
  const w = streetShell(b, lot, parts, h)
  if (style === 'corner') kirkham(w, lot, h, parts, near)
  else if (style === 'shed' || style === 'store') {
    court(b, parts, near, style === 'shed')
  } else {
    if (style === 'walnut') {
      const side = new Wall(b, ...lot.p[2], ...lot.p[3])
      if (near) sideDoor(side, 1.69, 1.03, 0x6b5955, 1.26)
    } else if (style !== 'lawton') entrance(w, h, parts, near, access)
    if (['blue', 'peach', 'olive', 'sage', 'victorian', 'cornice', 'turret'].includes(style)) northGroup(w, h, parts, near)
    else if (['shutter', 'adobe', 'ochre', 'powder', 'cocoa'].includes(style)) gables(w, h, parts, near)
    else paired(w, lot, h, parts, near)
    if (style === 'turret' && near) {
      const rear = new Wall(b, ...lot.p[12], ...lot.p[13])
      rear.face('flat', 0xc4bda4, 0, eave - 5.91, rear.len, 5.91, 0.052)
      for (let i = 0; i < rear.len; i += 0.23) rear.ledge(0xbcb59d, i, eave - 2.94, 0.018, 5.89, 0.062, 0.069)
    }
    if (style === 'adobe') {
      const y = b.at(...point(w, 0.27, 3))
      block(w, parts, 0.27, 0.19, 4.09, 4.16, y - 0.41, y + 1.21, h.paint)
      block(w, parts, 1.25, 2.01, 4.09, 0.17, y - 0.41, y + 1.21, h.paint)
    }
    if (near) {
      const lights = ['blue', 'peach', 'sage', 'olive', 'brick', 'shutter', 'ochre', 'powder'].includes(style)
      const y = pairDrive(w, h, style === 'tan' ? 0xa09283 : enamel, style === 'powder' ? 2 : lights ? 3 : 0,
        ['olive', 'ochre', 'tan'].includes(style) ? 0xa5554c : 0xb9afa5)
      if (style === 'cocoa') {
        // Four separate divided lights, visible above the parked car in 812459536317879.
        for (let i = 0; i < 4; i++)
          windowPane(w, garage + (i - 1.5) * .59, y + 1.73, .53, .46, 2, .16, enamel)
      }
      if (style === 'lawton') w.face('flat', 0x201d20, garage - 1.28, y, 2.56, 2.24, 0.17)
      if (style === 'walnut') w.ledge(0xa59d92, garage, y + 1.09, 0.061, 2.17, 0.097, 0.147)
      if (style === 'blue' || style === 'cornice') w.ledge(ivory, garage, eave - 3.04, h.span + 0.67, 0.119, 0.73, 0.26)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
