import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, archedLight, bow, iron, ivory, panel, point, railing, roundel, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { block, projection } from './surveyDetails'
import { avenueSteps, garageArch, roomRoof, streetShell, turningSteps } from './rowHouse'
import { driveway } from './forestView'
import { pairDrive, pairEntry, sideDoor, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const rosePaving = 0xa96460

type Home = PairHouse & {
  style: 'primrose' | 'cloud' | 'wine' | 'moss' | 'salmon' | 'charcoal' | 'oriel' | 'cream' |
    'sunburst' | 'diamond' | 'crest' | 'mint' | 'rose' | 'shell' | 'ashlar' | 'apricot' |
    'honey' | 'china' | 'pearl' | 'coral' | 'cross' | 'sand' | 'pink' | 'scallop'
}

const homes = new Map<string, Home>([
  ['0108144', { anchor: -8791.33, count: 7, edge: 5, end: 2, outline: 'plain', style: 'primrose', trim: 0xf8f4ed,
    paint: 0xe6dcba, roof: 'gable', eave: 29.94, peak: 31.16, door: 4.66, garage: 2.04, cut: 1.81, reach: 7.35,
    enamel: 0xe4e0cd, span: 2.56, width: 1.34, recess: 0 }],
  ['0079651', { anchor: -8774.61, count: 10, edge: 4, end: 9, outline: 'plain', style: 'cloud', trim: 0x767b86,
    paint: 0xcdd2e3, roof: 'flat', eave: 30.07, peak: 30.69, door: 3.04, garage: 5.46, cut: 4.3, reach: 6.87,
    enamel: 0xd4dbee, span: 2.57, width: 1.34, recess: 0 }],
  ['0072371', { anchor: -8775.39, count: 9, edge: 4, end: 8, outline: 'plain', style: 'wine', trim: 0x763436,
    paint: 0xe8dbbf, roof: 'gable', eave: 30.25, peak: 31.39, door: 4.58, garage: 2.02, cut: 3.9, reach: 7.3,
    enamel: 0x792431, span: 2.56, width: 1.34, recess: 0 }],
  ['0065569', { anchor: -8776.14, count: 8, edge: 2, end: 7, outline: 'plain', style: 'moss', trim: 0xfdfbf5,
    paint: 0x7a8776, roof: 'hip', eave: 30.31, peak: 31.18, door: 3.04, garage: 5.52, cut: 3.7, reach: 6.8,
    enamel: 0x392b23, span: 2.58, width: 1.34, recess: 0 }],
  ['0079517', { anchor: -8776.7, count: 12, edge: 6, end: 11, outline: 'plain', style: 'salmon', trim: 0xf1dec1,
    paint: 0xdf9778, roof: 'flat', eave: 30.34, peak: 31.03, door: 3.46, garage: 5.55, cut: 3.5, reach: 6.69,
    enamel: 0xe3cbb0, span: 2.43, width: 1.34, recess: 0 }],
  ['0050745', { anchor: -8795.23, count: 10, edge: 9, end: 2, outline: 'plain', style: 'charcoal', trim: 0x282730,
    paint: 0xaaa9a5, roof: 'gable', eave: 30.72, peak: 31.81, door: 6.81, garage: 3.61, cut: 3.6, reach: 7.31,
    enamel: 0x4e4b49, span: 2.67, width: 1.34, recess: 4.76 }],
  ['0039604', { anchor: -8778.26, count: 10, edge: 7, end: 9, outline: 'plain', style: 'oriel', trim: 0xffffff,
    paint: 0xddd6c8, roof: 'hip', eave: 31.01, peak: 31.92, door: 6.31, garage: 3.93, cut: 4.1, reach: 7.7,
    enamel: 0x878789, span: 2.49, width: 1.34, recess: 4.82 }],
  ['0045893', { anchor: -8795.9, count: 12, edge: 8, end: 0, outline: 'plain', style: 'cream', trim: 0x363533,
    paint: 0xe4d4b4, roof: 'gable', eave: 31.15, peak: 32.13, door: 5.84, garage: 3.38, cut: 3.6, reach: 7.8,
    enamel: 0x39302a, span: 2.64, width: 1.34, recess: 4.67 }],
  ['0065387', { anchor: -8779.08, count: 6, edge: 2, end: 5, outline: 'plain', style: 'sunburst', trim: 0x9a463a,
    paint: 0xe6bfba, roof: 'gable', eave: 31.32, peak: 33.34, door: 1.13, garage: 4.11, cut: 4.3, reach: 7.8,
    enamel: 0x412f2c, span: 2.72, width: 1.34, recess: 2.59 }],
  ['0082664', { anchor: -8780.31, count: 6, edge: 2, end: 5, outline: 'plain', style: 'diamond', trim: 0xf9f7f1,
    paint: 0xf5f1ed, roof: 'gable', eave: 31.42, peak: 32.46, door: 6.41, garage: 3.2, cut: 5.3, reach: 7.35,
    enamel: 0xe1d5cd, span: 2.53, width: 1.34, recess: 4.68 }],
  ['0067524', { anchor: -8781.11, count: 9, edge: 2, end: 8, outline: 'plain', style: 'crest', trim: 0xfbf7ee,
    paint: 0xa8a39d, roof: 'gable', eave: 31.57, peak: 32.55, door: 6.79, garage: 3.24, cut: 2.8, reach: 7.3,
    enamel: 0x928980, span: 2.54, width: 1.34, recess: 4.74 }],
  ['0061732', { anchor: -8799.67, count: 7, edge: 5, end: 2, outline: 'plain', style: 'mint', trim: 0xf5f3ed,
    paint: 0xc0d7c8, roof: 'gable', eave: 31.67, peak: 32.62, door: 7.04, garage: 3.32, cut: 3.8, reach: 7.69,
    enamel: 0xe9e6db, span: 2.54, width: 1.34, recess: 4.8 }],
  ['0048703', { anchor: -8782.75, count: 10, edge: 6, end: 9, outline: 'plain', style: 'rose', trim: 0x843f48,
    paint: 0xdac2ba, roof: 'gable', eave: 31.83, peak: 32.95, door: 6.69, garage: 3.84, cut: 3.4, reach: 7.34,
    enamel: 0xae9289, span: 2.43, width: 1.34, recess: 4.73 }],
  ['0073724', { anchor: -8800.58, count: 6, edge: 5, end: 2, outline: 'plain', style: 'shell', trim: 0xe5dfda,
    paint: 0xe2ddce, roof: 'gable', eave: 32.07, peak: 33.13, door: 6.72, garage: 3.37, cut: 3.6, reach: 7.8,
    enamel: 0x868480, span: 2.55, width: 1.34, recess: 4.8 }],
  ['0067386', { anchor: -8800.76, count: 5, edge: 0, end: 2, outline: 'plain', style: 'ashlar', trim: 0xfdf6eb,
    paint: 0xb39d82, roof: 'hip', eave: 32.16, peak: 33.73, door: 5.91, garage: 3.32, cut: 3.6, reach: 7.79,
    enamel: 0x706558, span: 2.56, width: 1.34, recess: 0.74 }],
  ['0072008', { anchor: -8785.02, count: 6, edge: 2, end: 5, outline: 'plain', style: 'apricot', trim: 0xe6cbb1,
    paint: 0xedc4a6, roof: 'flat', eave: 32.16, peak: 32.62, door: 6.14, garage: 3.59, cut: 2.7, reach: 7.36,
    enamel: 0xe9cfbe, span: 2.65, width: 1.34, recess: 4.51 }],
  ['0087850', { anchor: -8787.42, count: 6, edge: 2, end: 5, outline: 'plain', style: 'honey', trim: 0x866a57,
    paint: 0xd8b793, roof: 'gable', eave: 32.21, peak: 33.15, door: 6.71, garage: 3.23, cut: 2.6, reach: 7.62,
    enamel: 0x75625a, span: 2.58, width: 1.34, recess: 4.71 }],
  ['0098141', { anchor: -8788.25, count: 6, edge: 2, end: 5, outline: 'plain', style: 'china', trim: 0xf8f8f2,
    paint: 0xe9e7df, roof: 'gable', eave: 32.13, peak: 33.14, door: 6.69, garage: 3.26, cut: 2.3, reach: 7.38,
    enamel: 0xc5bdb6, span: 2.64, width: 1.34, recess: 4.76 }],
  ['0090249', { anchor: -8788.99, count: 8, edge: 2, end: 7, outline: 'plain', style: 'pearl', trim: 0x514238,
    paint: 0xe7dacf, roof: 'gable', eave: 32.11, peak: 33.39, door: 6.64, garage: 3.42, cut: 3.3, reach: 8.18,
    enamel: 0xc4b9ae, span: 2.6, width: 1.34, recess: 0.8 }],
  ['0089388', { anchor: -8789.78, count: 6, edge: 2, end: 5, outline: 'plain', style: 'coral', trim: 0xf4ece2,
    paint: 0xe5bcaa, roof: 'gable', eave: 32.03, peak: 33.21, door: 6.72, garage: 3.65, cut: 1.8, reach: 7.55,
    enamel: 0x362d2b, span: 2.57, width: 1.34, recess: 4.71 }],
  ['0093973', { anchor: -8790.5, count: 5, edge: 2, end: 4, outline: 'plain', style: 'cross', trim: 0x332d32,
    paint: 0xe7dab8, roof: 'gable', eave: 31.98, peak: 33.14, door: 6.84, garage: 4.3, cut: 3.5, reach: 7.59,
    enamel: 0x3a3030, span: 2.6, width: 1.34, recess: 4.78 }],
  ['0087172', { anchor: -8791.33, count: 7, edge: 2, end: 6, outline: 'plain', style: 'sand', trim: 0xffffff,
    paint: 0xe8c8ae, roof: 'gable', eave: 31.98, peak: 33.05, door: 6.97, garage: 3.05, cut: 2.6, reach: 8.1,
    enamel: 0xe5d4bd, span: 2.53, width: 1.34, recess: 0.74 }],
  ['0097033', { anchor: -8792.12, count: 6, edge: 2, end: 5, outline: 'plain', style: 'pink', trim: 0xecece3,
    paint: 0xcd9d8f, roof: 'gable', eave: 31.89, peak: 32.78, door: 6.78, garage: 3.16, cut: 2.1, reach: 7.6,
    enamel: 0x9a7164, span: 2.41, width: 1.34, recess: 4.12 }],
  ['0063743', { anchor: -8807.46, count: 5, edge: 0, end: 2, outline: 'plain', style: 'scallop', trim: 0xecece5,
    paint: 0xd1d1be, roof: 'gable', eave: 31.82, peak: 32.93, door: 0.95, garage: 3.77, cut: 3.9, reach: 7.74,
    enamel: 0xa3a9a8, span: 2.62, width: 1.34, recess: 4.73 }],
])

const clay = 0x974638
const slate = 0x514e4f

// The first five footprints include alternating upper bays and the
// projecting edges of the front stairs. Restore their shared ground line.
const wallEnds: Point[] = [
  [-8790.3, 2359.01], [-8791.1, 2366.32], [-8791.88, 2373.96],
  [-8792.67, 2381.44], [-8793.39, 2389.12], [-8794.24, 2396.32],
]

function turningHouse(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { door, garage, eave, paint, trim, style } = h
  const right = style === 'primrose' || style === 'wine'
  const y = eave - 3.13
  turningSteps(w, h, parts, y, right, style === 'cloud' ? 0x924d43 : 0xab9585, near, access, false, 2.12, 0.73, 0.55)
  if (style === 'salmon') {
    roomRoof(w, parts, h, 'flat', slate, eave + 0.21)
    const tower = panel(w, door - 0.97, door + 0.97, 0.01)
    block(w, parts, door, 1.94, 0.04, 0.92, eave - 0.62, eave + 0.51, paint)
    if (!near) return
    for (const x of [1.4, 5.56]) windowPane(w, x, eave - 2.18, 2.31, 1.51, 2, 0.053, trim)
    arch(w, door, y, 0.56, 1.92, 0.37, 0.15, paint, 0x492c22)
    roundel(tower, tower.len / 2, eave + 0.13, 0.18, 12, 0.1)
    const base = w.b.at(...point(w, 2.78, 3))
    for (let j = 0; j < 9; j++) {
      for (const sign of [-1, 1]) {
        const a = 1.52 + j * 0.25
        w.b.rod(ivory, w.pt(a, base + 0.61 + sign * 0.48, 3), w.pt(a + 0.47, base + 0.61 - sign * 0.48, 3), 0.062)
      }
    }
    w.ledge(ivory, 2.75, base + 1.11, 2.57, 0.074, 0.09, 3)
  } else {
    const center = right ? garage : w.len - 2
    const small = right ? w.len - 1.01 : 1.01
    const wide = style === 'cloud' || style === 'moss'
    const left = right ? 3.81 : 0, end = right ? w.len : w.len - 3.81
    roomRoof(panel(w, left, end, 0.22), parts, h, 'slope', clay, eave + 0.83, 3.94)
    const faces = wide
      ? bow(w, parts, center, 3.54, y + 0.36, eave, paint, style === 'moss' ? 4 : 3)
      : [projection(w, parts, center, 3.54, y + 0.36, eave, paint)]
    roomRoof(panel(w, center - 1.8, center + 1.8, wide ? 0.92 : 0.57), parts, h, h.roof, clay, h.peak, 4.62)
    const side = bow(w, parts, small, 1.96, y - 0.1, eave, paint)
    if (!near) return
    for (const face of side) windowPane(face, face.len / 2, y + 0.41, face.len - 0.12, 1.71, 1, 0.058, trim)
    if (wide) {
      for (const face of faces) {
        if (style === 'moss') archedLight(face, face.len / 2, y + 0.48, face.len - 0.14, trim)
        else windowPane(face, face.len / 2, y + 0.67, face.len - 0.11, 1.64, face.len > 1 ? 2 : 1, 0.055, trim)
      }
    } else {
      const front = faces[0]
      archedLight(front, front.len / 2, y + 0.54, 1.12, trim)
      for (const x of [0.61, front.len - 0.61]) {
        if (style === 'primrose') arch(front, x, y + 0.54, 0.38, 1.43, 0.31, 0.075, trim, 0x253541)
        else windowPane(front, x, y + 0.54, 0.72, 1.69, 1, 0.051, trim)
      }
    }
    for (const face of side) {
      if (style === 'cloud') face.ledge(0x874939, face.len / 2, y - 0.37, face.len, 1.56, 0.11, 0.04)
      else tileEdge(face, eave)
    }
    railing(w, door, y + 0.03, 1.49, 2.19, style === 'wine' ? trim : ivory)
    if (style === 'primrose' || style === 'cloud') shrub(w, right ? 4.21 : 3.81, 3.54, right ? 1.11 : 2.1)
    if (style === 'primrose') {
      const base = w.b.at(...point(w, 4.21, 4.56))
      for (let i = 0; i < 17; i++) w.ledge(ivory, 3.38 + i * 0.13, base + 0.38, 0.091, 0.83, 0.064, 4.56)
      w.ledge(ivory, 4.42, base + 0.56, 2.19, 0.092, 0.084, 4.53)
    }
    if (style === 'wine' || style === 'moss') {
      const side = right ? w.len - 1.32 : 1.32
      const bottom = w.b.at(...point(w, side, 4.61))
      const top = y + 0.05
      for (let j = 0; j < 10; j++) {
        const height = top - (top - bottom - 0.86) * j / 10 - bottom
        w.ledge(paint, side, bottom + height / 2, 0.14, height, 0.26, 2.25 + j * 0.249)
      }
    }
  }
  if (near) {
    w.ledge(style === 'primrose' ? 0x925332 : 0x533332, door, y + 1.09, 1.02, 2.18, 0.11, 0.07)
    w.ledge(trim, door, y + 2.22, 1.19, 0.14, 0.22, 0.1)
  }
}

// The arch is in front of the steps. Its solid lintel spans the opening
// only at the street end, leaving the upper landing open to the sky.
function passage(w: Wall, h: Home, parts: Part[], near: boolean, access?: Access) {
  const { door, paint, eave, style, recess = 0, width } = h
  const y = eave - 3.12
  const wall = panel(w, 0, w.len, -recess)
  const straight = style === 'sunburst' || style === 'pink'
  const foot = w.b.at(...point(w, door, 0))
  const rise = Math.max(0, 1 - (recess - 1.1) / 3.93) * (y - foot)
  const spring = foot + rise + 2.02
  if (!straight) block(w, parts, door, width + 0.22, 0.04, 0.28, spring + 0.74, eave - 1.35, paint)
  avenueSteps(wall, h, y, 3.93, recess, near, access, door < 2 ? -1 : 1,
    ['sunburst', 'coral', 'apricot'].includes(style) ? 0x9f5146 : 0x95867b,
    style === 'sunburst' ? rosePaving : undefined)
  if (!near) return
  if (straight) {
    arch(wall, door, y, 0.6, 1.92, 0.44, 0.095, paint, iron)
    for (const x of [-0.43, -0.21, 0, 0.21, 0.43]) wall.ledge(slate, door + x, y + 1.09, 0.023, 2.11, 0.067, 0.18)
  } else {
    const p = (i: number, fill: boolean) => {
      const a = Math.PI * i / 16
      return w.pt(door + (width / 2 + 0.053) * Math.cos(a), spring + (fill ? 0.81 : 0.68 * Math.sin(a)), 0.064)
    }
    for (let j = 0; j < 16; j++) {
      w.b.quad('flat', paint, p(j, false), p(j, true), p(j + 1, true), p(j + 1, false))
      w.b.rod(paint, p(j, false), p(j + 1, false), 0.081)
    }
    const sign = door < 2 ? 1 : -1
    for (let i = 0; i < 16; i++) {
      const a = i / 16, height = 0.74 * a ** 2
      w.ledge(paint, door + sign * ((a + 0.03125) * 1.46 - 0.73),
        eave - 1.42 + height / 2, 0.096, 0.18 + height, 0.19, 0)
    }
  }
  for (let i = -4; i <= 4; i++) wall.ledge(iron, door + 0.108 * i, y + 1.07, 0.031, 2.17, 0.056, 0.144)
}

function chimney(w: Wall, h: Home, parts: Part[], near: boolean) {
  const { eave, paint } = h
  const x = 0.61
  block(w, parts, x, 0.87, 0.56, 0.78, eave - 2.51, eave + 1.67, paint)
  if (near) {
    w.ledge(paint, x, eave + 1.57, 1.07, 0.13, 0.94, 0.2)
    w.ledge(slate, x, eave + 1.76, 0.49, 0.19, 0.5, 0.21)
    for (const u of [0.31, 0.62, 0.92]) w.ledge(paint, u, eave - 2.6, 0.19, 0.25, 0.39, 0.29)
  }
}

function siding(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, paint, eave, trim, peak } = h
  const stone = style === 'ashlar', dark = style === 'sand' || stone
  const width = stone ? 4.52 : 4.75
  const room = bow(w, parts, 3.24, width, eave - 3.08, eave, paint)
  roomRoof(w, parts, h, 'slope', dark ? 0x3f4148 : slate, peak + 0.53, 3.74)
  if (!stone) roomRoof(panel(w, 0.78, 5.69, 0.96), parts, h, 'gable', paint, peak - 0.05, 3.03)
  else roomRoof(panel(w, 0.88, 5.56, 0.98), parts, h, 'hip', 0x434346, peak - 0.34, 3.19)
  if (!near) return
  const center = room[1]
  if (style === 'sand') windowPane(center, center.len / 2, eave - 2.57, center.len - 0.14, 2.07, 3, 0.06, trim)
  else for (const face of room)
    windowPane(face, face.len / 2, eave - 2.43, face.len - 0.18, 1.89, face === center && !stone ? 3 : 1, 0.06, trim)
  if (stone) {
    for (const face of [w, ...room]) {
      for (let i = 1; i < 13; i++) face.ledge(0x84715e, face.len / 2, eave - i * 0.239, face.len, 0.024, 0.04, 0.024)
    }
    for (const [u, span] of [[0.96, 1.91], [4.89, 0.42], [7.24, 0.76]]) {
      for (let j = 0; j < 15; j++)
        w.ledge(j % 3 === 1 ? 0x90755e : 0xbda490, u, eave - 3.26 - j * 0.18, span, 0.166, 0.12, 0.064)
    }
  } else {
    center.ledge(trim, center.len / 2, eave - 0.06, 4.87, 0.17, 0.19, 0.08)
    if (style === 'crest') {
      roundel(center, center.len / 2, eave + 0.37, 0.14, 6, 0.29)
      for (const dx of [-0.44, 0.44]) center.ledge(ivory, center.len / 2 + dx, eave + 0.37, 0.45, 0.074, 0.086, 0.27)
      for (const x of [1.22, 5.2]) shrub(w, x, 2.71, 1.28)
    }
  }
}

function upper(w: Wall, h: Home, parts: Part[], near: boolean) {
  const { style, paint, trim, eave, peak, garage } = h
  const balcony = style === 'cross' || style === 'rose'
  const wide = ['mint', 'china', 'honey', 'coral', 'pink', 'apricot'].includes(style)
  const tile = ['pink', 'honey', 'sunburst'].includes(style) ? slate : clay
  const x = balcony ? 4.57 : style === 'scallop' ? 3.25 : garage
  const span = balcony ? 4.21 : wide ? 5.79 : 4.34
  const y = eave - 2.64
  roomRoof(w, parts, h, style === 'apricot' ? 'flat' : 'slope', tile, peak - 0.16, 4.87)
  if (style === 'oriel') {
    const rooms = bow(w, parts, x, span, y - 0.29, eave, paint)
    roomRoof(panel(w, x - 2.16, x + 2.16, 0.94), parts, h, 'hip', clay, peak, 3.01)
    if (near) {
      archedLight(rooms[1], rooms[1].len / 2, y + 0.16, 1.87, trim)
      for (const face of [rooms[0], rooms[2]]) windowPane(face, face.len / 2, y + 0.16, face.len - 0.23, 1.82, 1, 0.048, trim)
    }
    return
  }
  const room = projection(w, parts, x, span, eave - 2.96, eave, paint)
  if (style !== 'apricot') roomRoof(room, parts, h, 'gable', tile, peak, 3.83)
  if (!near) return
  const u = room.len / 2
  const rail = ['sunburst', 'mint', 'cream', 'china', 'pink', 'coral', 'scallop'].includes(style)
  if (['charcoal', 'diamond', 'honey', 'coral'].includes(style)) {
    for (const a of [u - 0.71, u + 0.71]) archedLight(room, a, y + 0.04, 1.12, trim)
  } else if (['cream', 'mint', 'pearl', 'rose', 'scallop', 'sunburst'].includes(style)) {
    archedLight(room, u, y + 0.05, 2.39, trim)
  } else windowPane(room, u, y + 0.02, 2.67, 2.11, style === 'cross' ? 2 : 3, 0.063, trim)
  if (rail) railing(room, u, y - 0.15, 2.89, 0.32, iron)
  if (balcony) {
    const tone = style === 'rose' ? trim : iron
    windowPane(w, 1.28, y, 0.99, 2.23, 1, 0.06, tone)
    for (const a of [0.23, 2.34]) w.ledge(tone, a, y + 1.19, 0.11, 2.74, 0.13, 0.69)
    railing(w, 1.28, y - 0.16, 2.17, 0.69, tone)
    w.ledge(tone, 1.28, y - 0.27, 2.22, 0.18, 0.94, 0.42)
    if (style === 'cross') {
      for (const a of [0.74, 1.81]) for (const s of [-1, 1])
        w.b.rod(tone, w.pt(a - 0.48, y + 0.32 + s * 0.47, 0.74), w.pt(a + 0.48, y + 0.32 - s * 0.47, 0.74), 0.067)
    }
    tileEdge(panel(w, 0, 2.41, 0.67), eave)
  }
  if (style === 'rose' || style === 'cross' || style === 'coral') {
    if (style === 'cross') {
      const a = room.pt(u, peak - 0.07, 0.064)
      w.b.triangle('flat', 0x463539, room.pt(0.07, eave, 0.064), room.pt(room.len - 0.07, eave, 0.064), a)
    }
    for (const sign of [-1, 1]) {
      const u = garage + sign * (h.span / 2 + 0.29)
      if (style !== 'cross' && (style !== 'rose' || sign > 0)) shrub(w, u, 1.51, 0.73)
      w.ledge(paint, u, eave - 3.17, 0.31, 0.49, 0.41, 0.2)
    }
  }
  if (style === 'scallop') {
    for (let j = -5; j <= 5; j++) {
      const a = Math.abs(j) * 0.21
      room.ledge(ivory, u + 0.39 * j, eave + 0.43 - a * 0.67, 0.41, 1.15 - a * 0.31, 0.12, 0.09)
      arch(room, u + 0.39 * j, eave - 0.23 - a * 0.57, 0.17, 0.06, 0.19, 0.17, ivory, paint)
    }
    windowPane(w, 6.31, y, 1.41, 2.17, 2)
    tileEdge(panel(w, 5.45, w.len, 0.23), eave)
    for (let i = 0; i < 4; i++) shrub(w, 6.44 + i * 0.29, 1.62, 1.86 + i * 0.49)
  } else if (style === 'sunburst') {
    for (let i = -2; i <= 2; i++) {
      const a = Math.cos(i * 0.6)
      room.b.rod(trim, room.pt(u, eave, 0.14), room.pt(u + 0.91 * i, eave + (peak - eave) * a, 0.14), 0.09)
    }
    roundel(room, u, eave, 0.21, 12, 0.17)
  } else if (['diamond', 'honey', 'coral', 'pearl', 'pink', 'mint', 'shell'].includes(style)) {
    roundel(room, u, eave + 0.18, 0.17, 4, 0.13)
    if (style === 'diamond') roundel(w, 6.32, eave - 1.72, 0.34, 4, 0.13)
  }
}

export const kirkham44EastSite = (id: string) => homes.has(id)

export function kirkham44East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  if (!site || lot.p.length !== site.count || lot.p[0][0] !== site.anchor) return
  const h = { ...site, reach: site.reach - 2.31, cut: site.style === 'sunburst' ? site.garage : site.cut }
  const { style, garage, eave, paint } = h
  const parts: Part[] = []
  const i = ['primrose', 'cloud', 'wine', 'moss', 'salmon'].indexOf(style)
  const p = lot.p.slice()
  if (i >= 0) {
    p[h.edge] = wallEnds[i]
    p[h.end!] = wallEnds[i + 1]
  }
  const w = streetShell(b, { ...lot, p }, parts, h)
  if (i >= 0) turningHouse(w, parts, h, near, access)
  else {
    if (['ashlar', 'sand', 'pearl'].includes(style)) {
      block(w, parts, h.door, h.width + 0.19, 0, 1.12, eave - 3.04, eave, paint)
      if (near) pairEntry(w, h, 'round')
    } else passage(w, h, parts, near, access)
    if (['ashlar', 'sand', 'crest'].includes(style)) siding(w, parts, h, near)
    else upper(w, h, parts, near)
    if (['charcoal', 'oriel', 'cream', 'shell', 'honey', 'china', 'pearl', 'coral', 'pink'].includes(style))
      chimney(w, h, parts, near)
  }
  if (near) {
    const dark = ['wine', 'honey', 'cream', 'cross', 'coral', 'sunburst'].includes(style)
    const y = pairDrive(w, h, style === 'moss' ? 0xa29673 : h.enamel, dark || ['moss', 'sand', 'salmon', 'pink', 'mint', 'scallop'].includes(style) ? 0 : 2,
      style === 'sunburst' ? rosePaving : ['salmon', 'charcoal', 'coral', 'pink'].includes(style) ? 0xa35949 : style === 'scallop' ? 0x678474 : 0xbeb5a7)
    if (style === 'wine') windowPane(w, garage - 0.35, y + 1.34, 1.14, 0.34, 1, 0.15, h.enamel)
    if (style === 'cloud' || style === 'moss') {
      const x = style === 'cloud' ? garage + 0.41 : garage
      w.ledge(paint, x, eave + 0.11, 2.91, 0.29, 0.18, 0.98)
    }
    if (i < 0 && !['ashlar', 'sand', 'sunburst'].includes(style)) garageArch(w, garage, h.span, y, paint)
    if (style === 'rose' || style === 'mint' || style === 'pink' || style === 'sand')
      sideDoor(w, style === 'rose' ? 1.94 : style === 'mint' ? 1.43 : style === 'pink' ? 1.12 : 0.83,
        0.86, style === 'mint' ? 0x8d3436 : style === 'sand' ? iron : 0x816257, h.reach)
    if (style === 'pink' || style === 'scallop') {
      for (const sign of [-1, 1]) for (let j = 0; j < 6; j++)
        w.ledge(ivory, garage + sign * (h.span / 2 + 0.16), y + 0.21 + j * 0.354, 0.28, 0.334, 0.21, 0.12)
    }
    if (style === 'sand' || style === 'salmon') {
      const shade = style === 'sand' ? iron : 0xe9dcc8
      for (const dx of [-0.62, 0.62]) windowPane(w, garage + dx, y + 1.54, 0.81, 0.33, 1, 0.17, shade)
      w.ledge(h.enamel, garage, y + 1.09, 0.082, 2.21, 0.19, 0.14)
    }
    if (style === 'sunburst') {
      // 917522172365110 shows continuous rose paving to the side wall.
      const half = (h.span + 0.27) / 2
      const left = h.door + h.width / 2, right = w.len
      const gap = garage - half - left
      driveway(w, left + gap / 2, left + gap / 2, h.reach, rosePaving, gap)
      const side = right - garage - half
      driveway(w, right - side / 2, right - side / 2, h.reach, rosePaving, side)
      const bottom = b.at(...point(w, garage, 0))
      w.face('flat', 0x1a1717, garage - 1.36, bottom, 2.72, 2.19, 0.18)
    }
    if (style === 'coral' || style === 'china') {
      w.ledge(iron, garage, y + 1.12, 0.053, 2.23, 0.19, 0.12)
      for (const dx of [-0.57, 0.57]) roundel(w, garage + dx, y + 1.34, 0.16, 4, 0.15)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
