import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, archedLight, bow, iron, ivory, panel, point, railing, roundel, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell, turningSteps } from './rowHouse'
import { gallery, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { pickets } from './escondido'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  front?: [Point, Point]
  style: 'mustard' | 'veranda' | 'rose' | 'khaki' | 'lemon' | 'fanlight' | 'diamond' |
    'lilac' | 'double' | 'stepped' | 'timber' | 'fluted' | 'bow' | 'arch' | 'cream' |
    'red' | 'crossed' | 'gold' | 'moss' | 'mauve' | 'ice' | 'moraga'
}

// Where a stair or bay projects past the ground wall, front holds the
// two surveyed lot ends at street level. Preserve the entire rear outline.
const homes = new Map<string, Home>([
  ['0099912', { anchor: -8804.44, count: 8, edge: 1, outline: 'plain', style: 'mustard', trim: 0xf4f1e6,
    paint: 0xb5a26e, roof: 'slope', eave: 31.49, peak: 33.02, door: 6.56, garage: 0, cut: 0, reach: 5.92,
    enamel: 0x564735, span: 0, width: 1.34, recess: 4.37 }],
  ['0119281', { anchor: -8807.54, count: 4, edge: 2, outline: 'plain', style: 'veranda', trim: 0xa96e60,
    paint: 0xdfbda0, roof: 'slope', eave: 30.94, peak: 32.05, door: 9.49, garage: 6.41, cut: 6.34, reach: 4.62,
    enamel: 0xddd8cd, span: 2.82, width: 1.34, recess: 0.57 }],
  ['0123903', { anchor: -8816.58, count: 4, edge: 0, outline: 'plain', style: 'rose', trim: 0x554842,
    paint: 0xd6a7a1, roof: 'flat', eave: 30.65, peak: 31.08, door: 5.38, garage: 2.05, cut: 1.45, reach: 5.45,
    enamel: 0xd69b91, span: 2.51, width: 1.34, recess: 0.56 }],
  ['0079019', { anchor: -8817.41, count: 8, edge: 0, outline: 'plain', style: 'khaki', trim: 0xf5efe6,
    paint: 0xb19d78, roof: 'hip', eave: 30.38, peak: 31.56, door: 5.72, garage: 2.11, cut: 2.1, reach: 5.61,
    enamel: 0xb49b82, span: 2.61, width: 1.34, recess: 0.67 }],
  ['0078112', { anchor: -8817.31, count: 6, edge: 0, end: 3, front: [[-8817.31, 2610.67], [-8818.01, 2618.2]], outline: 'plain', style: 'lemon', trim: 0xf4f4e9,
    paint: 0xe2d099, roof: 'gable', eave: 30.07, peak: 31.27, door: 6.79, garage: 3.04, cut: 2.6, reach: 6.4,
    enamel: 0xe4e0d9, span: 2.55, width: 1.34, recess: 1.81 }],
  ['0076312', { anchor: -8818.01, count: 6, edge: 0, end: 3, front: [[-8818.01, 2618.2], [-8818.85, 2625.94]], outline: 'plain', style: 'fanlight', trim: 0xf2ede3,
    paint: 0xdeb7a3, roof: 'gable', eave: 29.91, peak: 31.38, door: 6.81, garage: 3.01, cut: 3.2, reach: 6.33,
    enamel: 0xd9cdbf, span: 2.59, width: 1.34, recess: 3.49 }],
  ['0128142', { anchor: -8815.44, count: 9, edge: 0, end: 4, front: [[-8815.44, 2626.2], [-8816.35, 2633.7]], outline: 'plain', style: 'diamond', trim: 0xf3efde,
    paint: 0xeee6cb, roof: 'hip', eave: 29.75, peak: 30.91, door: 0.79, garage: 5.42, cut: 5.7, reach: 8.43,
    enamel: 0x493331, span: 2.52, width: 1.34, recess: 0 }],
  ['0130138', { anchor: -8803.69, count: 10, edge: 1, end: 6, front: [[-8816.35, 2633.7], [-8817.03, 2641.29]], outline: 'plain', style: 'lilac', trim: 0x54465b,
    paint: 0xa18a9c, roof: 'flat', eave: 29.51, peak: 29.98, door: 0.84, garage: 5.59, cut: 5.9, reach: 8.4,
    enamel: 0x5d4d5c, span: 2.51, width: 1.34, recess: 0 }],
  ['0063932', { anchor: -8801.63, count: 8, edge: 6, outline: 'plain', style: 'double', trim: 0xf3efdd,
    paint: 0xbd987e, roof: 'gable', eave: 29.32, peak: 30.54, door: 6, garage: 2.35, cut: 3.04, reach: 7.2,
    enamel: 0xece9dd, span: 4.34, width: 1.34, recess: 0.57 }],
  ['0118477', { anchor: -8821.14, count: 8, edge: 0, end: 3, front: [[-8821.14, 2648.45], [-8821.77, 2656.13]], outline: 'plain', style: 'stepped', trim: 0xefece3,
    paint: 0xc5c8ab, roof: 'flat', eave: 29.19, peak: 29.71, door: 6.69, garage: 2.13, cut: 2.15, reach: 6.34,
    enamel: 0x38414c, span: 2.56, width: 1.34, recess: 3.48 }],
  ['0137384', { anchor: -8824.03, count: 6, edge: 4, end: 1, front: [[-8821.77, 2656.13], [-8822.74, 2663.76]], outline: 'plain', style: 'timber', trim: 0x433c40,
    paint: 0xc19582, roof: 'gable', eave: 28.92, peak: 30.15, door: 6.79, garage: 2.16, cut: 1.91, reach: 6.5,
    enamel: 0x343849, span: 2.52, width: 1.34, recess: 3.53 }],
  ['0073309', { anchor: -8819.96, count: 6, edge: 4, end: 1, front: [[-8822.74, 2663.76], [-8823.51, 2671.4]], outline: 'plain', style: 'fluted', trim: 0xf5eede,
    paint: 0xd6a28e, roof: 'gable', eave: 28.76, peak: 30.43, door: 6.87, garage: 2.78, cut: 2.74, reach: 6.32,
    enamel: 0xc1997d, span: 2.52, width: 1.34, recess: 3.93 }],
  ['0065904', { anchor: -8822.79, count: 11, edge: 0, end: 4, front: [[-8823.51, 2671.4], [-8824.37, 2678.92]], outline: 'plain', style: 'bow', trim: 0xede7db,
    paint: 0x8e9c93, roof: 'hip', eave: 28.68, peak: 30.02, door: 5.59, garage: 2.71, cut: 2.7, reach: 6.98,
    enamel: 0x505456, span: 2.52, width: 1.34, recess: 1.14 }],
  ['0078229', { anchor: -8824.62, count: 8, edge: 6, end: 3, front: [[-8824.37, 2678.92], [-8825.19, 2686.52]], outline: 'plain', style: 'arch', trim: 0xb6a078,
    paint: 0xe8dfb8, roof: 'gable', eave: 28.38, peak: 30.01, door: 6.26, garage: 3.21, cut: 3.23, reach: 6.5,
    enamel: 0x643b32, span: 2.54, width: 1.34, recess: 1.28 }],
  ['0075854', { anchor: -8825.19, count: 6, edge: 0, end: 3, front: [[-8825.19, 2686.52], [-8825.92, 2693.81]], outline: 'plain', style: 'cream', trim: 0xefebdc,
    paint: 0xdfc39e, roof: 'gable', eave: 28.25, peak: 29.76, door: 6.49, garage: 3.11, cut: 3.04, reach: 6.36,
    enamel: 0xdddadd, span: 2.63, width: 1.34, recess: 3.89 }],
  ['0086278', { anchor: -8825.18, count: 8, edge: 0, outline: 'plain', style: 'red', trim: 0x943239,
    paint: 0xac888d, roof: 'flat', eave: 27.99, peak: 28.57, door: 2.03, garage: 5.39, cut: 5.45, reach: 6.61,
    enamel: 0x916962, span: 2.61, width: 1.34, recess: 0.63 }],
  ['0116369', { anchor: -8826.17, count: 4, edge: 0, outline: 'plain', style: 'crossed', trim: 0xf4e6c5,
    paint: 0xdfd3ad, roof: 'hip', eave: 27.93, peak: 29.14, door: 1.92, garage: 5.52, cut: 5.64, reach: 6.51,
    enamel: 0xccc0a3, span: 2.57, width: 1.34, recess: 0.79 }],
  ['0112772', { anchor: -8828.16, count: 4, edge: 0, outline: 'plain', style: 'gold', trim: 0x373539,
    paint: 0xdacf85, roof: 'slope', eave: 27.88, peak: 28.84, door: 1.69, garage: 5.76, cut: 5.81, reach: 5.64,
    enamel: 0xf0e4c2, span: 2.48, width: 1.34, recess: 0.53 }],
  ['0140321', { anchor: -8828.45, count: 8, edge: 0, end: 5, outline: 'plain', style: 'moss', trim: 0xe9e4d6,
    paint: 0x827d6d, roof: 'gable', eave: 26.65, peak: 27.85, door: 4.34, garage: 1.84, cut: 1.96, reach: 6.1,
    enamel: 0x686455, span: 2.56, width: 1.34, recess: 0.73 }],
  ['0078001', { anchor: -8829.16, count: 12, edge: 0, end: 5, outline: 'plain', style: 'mauve', trim: 0xfaf7ee,
    paint: 0xaaa1a8, roof: 'hip', eave: 26.61, peak: 27.98, door: 4.45, garage: 1.88, cut: 1.54, reach: 6.13,
    enamel: 0x534e5c, span: 2.53, width: 1.34, recess: 0.54 }],
  ['0117039', { anchor: -8829.84, count: 8, edge: 0, end: 5, outline: 'plain', style: 'ice', trim: 0xb9d5df,
    paint: 0xebe8dc, roof: 'gable', eave: 26.63, peak: 28.48, door: 4.43, garage: 1.91, cut: 1.59, reach: 6.32,
    enamel: 0x59302c, span: 2.56, width: 1.34, recess: 0.63 }],
  ['0115141', { anchor: -8830.69, count: 8, edge: 0, end: 5, outline: 'plain', style: 'moraga', trim: 0x74655c,
    paint: 0xa89e94, roof: 'hip', eave: 26.61, peak: 27.96, door: 4.41, garage: 1.88, cut: 2.36, reach: 6.14,
    enamel: 0x9c8978, span: 2.57, width: 1.34, recess: 0.54 }],
])

const clay = 0x9c4a38
const slate = 0x464649

function entry(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { door, style, eave, paint, recess = 0, width } = h
  const y = eave - 3.12
  if (style === 'diamond' || style === 'lilac') {
    const steps = panel(w, 0, 3.66, 0)
    turningSteps(steps, h, parts, y, true, style === 'diamond' ? 0x8c3939 : 0x908481, near, access, false, 2.12, 0.73, 0.55)
    if (near) {
      const x = 2.21, bottom = w.b.at(...point(w, x, 4.61))
      for (let j = 0; j < 9; j++) {
        const height = 0.91 + (y - 0.73 - bottom) * (1 - j / 9)
        w.ledge(paint, x, bottom + height / 2, 0.126, height, 0.29, 2.26 + j * 0.276)
      }
      w.face('flat', 0x403633, door - 0.51, y, 1.02, 2.29, 0.049)
      w.ledge(paint, door, y + 2.41, 1.63, 0.24, 1.07, 0.49)
    }
    return
  }
  const inset = panel(w, 0, w.len, -recess)
  const low = ['moss', 'mauve', 'ice', 'moraga'].includes(style)
  if (low) {
    avenueSteps(inset, h, y - 0.15, 2.26, recess, near, access, 1, 0x993d35)
    if (!near) return
    arch(inset, door, y - 0.15, 0.54, 1.87, 0.39, 0.13, h.trim, 0x412b2e)
    for (let i = -4; i <= 4; i++) inset.ledge(iron, door + i * 0.11, y + 0.92, 0.028, 2.17, 0.061, 0.21)
    return
  }
  if (recess >= 3) {
    avenueSteps(inset, h, y, 3.93, recess, near, access, 1,
      style === 'mustard' ? 0x736a5e : style === 'fluted' ? 0x976659 : 0xa45948)
    if (style === 'cream' || style === 'fluted') {
      const top = y + 0.35
      block(w, parts, door, width + 0.19, 0.09, 0.25, top, eave, paint)
      if (near) {
        const pt = (a: number, flat: boolean) => w.pt(door + 0.74 * Math.cos(a),
          flat ? top + 0.067 : top - 0.71 + Math.sin(a) * 0.71, 0.12)
        for (let j = 0; j < 12; j++) {
          const a = Math.PI * j / 12, b = a + Math.PI / 12
          w.b.quad('flat', paint, pt(a, false), pt(a, true), pt(b, true), pt(b, false))
        }
      }
    }
    return
  }
  block(w, parts, door, width + 0.19, 0.03, recess + 0.11, y + 0.19, eave, paint)
  if (near) pairEntry(w, h, ['lemon', 'bow', 'arch', 'red'].includes(style) ? 'round' : 'bars',
    ['khaki', 'rose', 'lemon', 'bow', 'veranda'].includes(style) ? 0xaa6154 : 0xc0afa5)
}

function chimney(w: Wall, parts: Part[], h: Home, x: number, near: boolean) {
  const top = h.peak + 0.41
  block(w, parts, x, 0.83, 0.81, 0.97, h.eave - 2.59, top, h.paint)
  if (near) {
    w.ledge(h.paint, x, top - 0.27, 0.96, 0.19, 1.09, 0.33)
    w.ledge(slate, x, top + 0.16, 0.51, 0.33, 0.44, 0.32)
    w.ledge(slate, x, top + 0.37, 0.63, 0.094, 0.58, 0.32)
  }
}

function corner(w: Wall, parts: Part[], h: Home, lot: Building, near: boolean) {
  const { paint, eave, trim, door } = h
  const y = eave - 2.54
  const room = projection(w, parts, 2.91, 5.74, y - 0.59, eave, paint)
  roomRoof(panel(w, 0, w.len, 0.64), parts, h, 'slope', slate, h.peak, 3.71)
  chimney(w, parts, h, 5.31, near)
  pickets(panel(w, 0, door - 0.84, 2.41), parts, near)
  pickets(panel(w, door + 0.84, w.len + 3.47, 2.41), parts, near)
  if (!near) return
  windowPane(room, 2.36, y, 2.19, 2.06, 3, 0.068, trim)
  railing(room, 2.36, y - 0.06, 2.59, 0.36, iron)
  windowPane(w, 8.94, y + 0.41, 1.64, 1.59, 2, 0.062, trim)
  const side = new Wall(w.b, ...lot.p[0], ...lot.p[1])
  for (const x of [2.06, 8.89]) {
    windowPane(w, x, y - 2.72, 1.41, 1.56, 2, 0.06, trim)
    windowPane(side, x, y + 0.34, 1.51, 1.67, 2, 0.061, trim)
    shrub(w, x, 1.51, 1.17)
  }
  for (let j = 0; j < 4; j++) shrub(w, 3.26 + j * 0.59, 1.51, 1.63)
}

function sideRooms(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, paint, trim, eave, garage, door } = h
  const y = eave - 2.59
  if (style === 'diamond' || style === 'lilac') {
    const room = projection(w, parts, garage, 3.81, y - 0.39, eave, paint)
    roomRoof(room, parts, h, h.roof, slate, h.peak, 3.22)
    roomRoof(panel(w, 0, 3.55, 0.16), parts, h, 'slope', slate, eave + 0.63, 3.44)
    if (!near) return
    windowPane(room, room.len / 2, y + 0.24, style === 'diamond' ? 1.74 : 2.29, 1.81, 2, 0.06, trim)
    if (style === 'diamond') roundel(w, 2.68, y + 1.37, 0.28, 4, 0.096)
    else {
      windowPane(w, 1.94, y + 0.48, 0.86, 1.18, 1, 0.067, trim)
      windowPane(w, 3.02, y + 1.31, 0.35, 0.46, 2, 0.067, trim)
      railing(room, room.len / 2, y + 0.18, 2.91, 0.23, trim)
      shutters(room, y + 0.22, 2.16, trim, true)
      for (const x of [0.52, 1.86]) shrub(w, x, 2.68, 0.97)
    }
    return
  }
  const veranda = style === 'veranda', pink = style === 'rose', gold = style === 'gold'
  const isRed = style === 'red', crossed = style === 'crossed', wide = style === 'double'
  const x = veranda ? 2.28 : pink ? 1.94 : wide ? 5.39 : crossed || isRed ? garage : 2.06
  const size = veranda ? 4.45 : wide ? 3.43 : 3.83
  const room = gold ? w : projection(w, parts, x, size, y - 0.47, eave, paint)
  const other = wide || crossed || isRed ? 1.74 : 5.62
  const color = veranda || crossed ? 0x79534a : wide ? clay : slate
  if (veranda) {
    // The narrow gap along the picket garden ends in a pale panel gate.
    const fence = new Wall(w.b, -8815.46, 2575.61, -8816.27, 2584.66)
    const floor = w.b.at(...point(fence, fence.len / 2, 0))
    block(fence, parts, fence.len / 2, fence.len, 0.02, 0.14, floor - 0.36, floor + 1.88, 0xe0d8ce)
    if (near) {
      for (let i = 0; i < 5; i++) fence.ledge(trim, i * fence.len / 4, floor + 0.91, 0.08, 1.98, 0.081, 0.074)
      fence.ledge(trim, fence.len / 2, floor + 1.82, fence.len, 0.09, 0.088, 0.065)
    }
  }
  if (veranda || gold) roomRoof(panel(w, 0, w.len, 0.82), parts, h, 'slope', color, h.peak, 3.58)
  else {
    roomRoof(room, parts, h, h.roof, color, h.peak, 3.67)
    const back = other < x ? panel(w, 0, x - size / 2, 0.06) : panel(w, x + size / 2, w.len, 0.04)
    roomRoof(back, parts, h, h.roof === 'flat' ? 'flat' : 'slope', color, eave + (isRed || pink ? 0.23 : 0.78), 3.49)
  }
  if (!near) return
  if (gold) {
    balcony(w, w.len, y - 0.16, trim, true)
    for (const a of [1.83, 5.79]) {
      windowPane(w, a, y, 1.47, 2.18, 1, 0.065, trim)
      shutters(panel(w, a - 1.46, a + 1.46, 0), y, 1.48, paint, true)
    }
    for (const a of [0.08, 0.36, 3.59, 3.87, 7.27, 7.55]) w.ledge(trim, a, y + 1.17, 0.056, 2.59, 0.085, 0.52)
    for (const a of [0.57, 3.01, 3.71]) shrub(w, a, 1.73, 1.23)
    return
  }
  const span = wide || pink || style === 'khaki' ? 2.94 : 1.58
  windowPane(room, size / 2, y + 0.16, span, 1.91, span > 2 ? 3 : 2, 0.067, veranda ? iron : trim)
  if (veranda) {
    const balconyFace = panel(w, 4.48, w.len, 0)
    gallery(balconyFace, eave, trim)
    windowPane(w, 5.78, y, 1.41, 2.17, 2, 0.06, iron)
    windowPane(w, 8.06, y + 0.94, 1.17, 1.11, 2, 0.06, iron)
    windowPane(w, 2.22, y - 2.78, 1.71, 1.53, 3, 0.06, iron)
    for (let j = -4; j <= 4; j++) w.ledge(iron, 2.22 + j * 0.19, y - 2.02, 0.034, 1.58, 0.043, 0.17)
    return
  }
  windowPane(w, other, y + 0.22, wide ? 1.83 : pink || isRed ? 1.38 : 2.31, 1.79, 2, 0.061, isRed ? ivory : trim)
  if (pink || style === 'khaki') {
    railing(w, other, y + 0.01, 3.06, 0.41, pink ? paint : iron)
    shrub(w, door - 1.22, 0.93, 1.35)
  }
  if (isRed) {
    railing(room, size / 2, y - 0.02, 2.63, 0.51, trim)
    for (const face of [w, room]) face.ledge(trim, face === w ? other : size / 2, eave - 0.34, 2.27, 0.123, 0.21, 0.16)
    for (const s of [-1, 1]) shrub(w, door + 1.27 * s, 0.93, 1.91)
  } else if (crossed) {
    balcony(room, 2.72, y - 0.12, trim, true)
    shrub(w, 3.27, 1.54, 2.34)
  } else if (wide) tileEdge(panel(w, 0, 3.59, 0.12), eave)
}

function projectionGroup(w: Wall, h: Home, parts: Part[], near: boolean) {
  const { style, paint, eave, trim, garage } = h
  const y = eave - 2.68
  const wood = style === 'timber', olive = style === 'stepped', bay = style === 'bow'
  if (bay) {
    const faces = bow(w, parts, 2.78, 4.64, y - 0.21, eave, paint, 5)
    roomRoof(panel(w, 0, 6.04, 0.93), parts, h, 'hip', slate, h.peak, 4.11)
    if (near) for (const face of faces) windowPane(face, face.len / 2, y + 0.28, face.len - 0.12, 1.83, 1, 0.068, trim)
    return
  }
  const width = olive ? 5.43 : wood ? 5.68 : style === 'arch' ? 4.67 : 5.39
  const x = olive || wood ? 2.86 : style === 'arch' ? 3.04 : 3.09
  const room = projection(w, parts, x, width, y - 0.32, eave, paint)
  roomRoof(room, parts, h, h.roof, wood || olive ? slate : clay, h.peak, 3.62)
  if (olive) block(w, parts, garage, 1.51, 0.73, 0.38, eave - 0.63, eave + 0.71, paint)
  if (!wood && !olive) chimney(w, parts, h, 0.61, near)
  if (!near) return
  const u = width / 2
  if (style === 'arch') {
    arch(room, u, y - 0.03, 1.51, 1.39, 1.08, 0.085, trim, trim)
    arch(room, u, y + 0.05, 1.29, 1.31, 0.83, 0.18, ivory, 0x384451)
    for (const s of [-1, 1]) {
      room.ledge(ivory, u + s * 0.67, y + 1.04, 0.092, 2, 0.076, 0.26)
      room.ledge(ivory, u + s * 0.99, y + 0.72, 0.61, 0.072, 0.082, 0.26)
    }
    room.ledge(trim, u, y - 0.06, 3.29, 0.14, 0.36, 0.21)
    for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++)
      w.ledge(trim, 7.02 + j * 0.18, y - 1.23 + k * 0.18, 0.147, 0.146, 0.069, 0.076)
  } else if (style === 'fanlight' || style === 'fluted') {
    for (const s of [-1, 1]) {
      if (style === 'fanlight') archedLight(room, u + s * 0.69, y + 0.069, 1.12, trim)
      else windowPane(room, u + s * 0.69, y + 0.09, 1.12, 2.11, 2, 0.068, trim)
    }
  } else {
    windowPane(room, olive || wood ? u - 0.59 : u, y + 0.17, olive || wood ? 1.63 : 2.64, 1.94, wood ? 2 : 3, 0.061, trim)
  }
  if (olive) {
    room.ledge(paint, u - 0.67, eave - 0.51, 2.48, 0.13, 0.31, 0.15)
    windowPane(room, 4.74, y + 1.52, 0.59, 0.26, 2, 0.06, trim)
    shrub(w, 4.71, 1.38, 1.81)
  } else if (wood) {
    for (let j = 0; j < 12; j++) room.ledge(0xa17565, u, y - 0.24 + 0.24 * j, width, 0.019, 0.037, 0.031)
  } else {
    const slope = (h.peak - eave) / u
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 18; j++) {
        const x = u * j / 18
        w.b.rod(j % 3 === 1 ? 0x80342c : clay, room.pt(u + x * sign, h.peak - slope * x, 0.14),
          room.pt(u + (x + 0.16) * sign, h.peak - slope * (x + 0.16), 0.14), 0.131)
      }
    }
    roundel(room, u, eave + 0.21, 0.13, 4, 0.114)
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
      w.ledge(paint, x + s * 2.04, y - 0.63 + 0.135 * i, 0.33, 0.125, 0.23 + i * 0.11, 0.12)
  }
}

// The last four homes have the same short red steps between a taller
// garage bay and a lower room. At Moraga that room carries another floor.
function split(w: Wall, h: Home, parts: Part[], lot: Building, near: boolean) {
  const { style, paint, trim, eave, garage } = h
  const ice = style === 'ice', end = style === 'moraga'
  const room = projection(w, parts, garage, 3.57, eave - 2.42, eave, paint)
  const side = panel(w, 3.78, w.len, 0.06)
  roomRoof(room, parts, h, h.roof, slate, h.peak, 3.82)
  if (end) {
    block(w, parts, 5.73, 3.77, 0.64, 13.61, eave - 0.56, 29.44, 0xbbb3a8)
    pickets(panel(w, 5.33, w.len + 0.54, 3.67), parts, near)
    pickets(new Wall(w.b, ...point(w, w.len + 0.54, 3.67), ...point(w, w.len + 0.54, -12.73)), parts, near)
  } else roomRoof(side, parts, h, 'slope', ice ? 0x8e6254 : slate, eave + 0.56, 3.4)
  if (!near) return
  windowPane(room, room.len / 2, eave - 2.06, end ? 2.48 : 1.59, 1.79, end ? 3 : 2, 0.068, end ? ivory : trim)
  if (h.style === 'mauve') {
    room.ledge(h.enamel, room.len / 2, eave - 2.32, room.len, 0.16, 0.18, 0.14)
    w.ledge(h.enamel, h.door, eave - 0.21, 1.63, 0.14, 0.19, 0.98)
  }
  if (ice) shutters(room, eave - 2.09, 1.66, trim, true)
  windowPane(w, 6.33, eave - 3.05, 1.79, 1.89, 2, 0.068, ice ? iron : ivory)
  w.ledge(paint, h.door, eave - 0.41, 1.45, 0.39, 0.96, 0.41)
  if (end) {
    windowPane(w, 6.34, eave - 4.44, 1.27, 0.61, 2, 0.074, trim)
    windowPane(panel(w, 3.86, 7.61, 0.64), 1.89, eave + 0.23, 1.86, 1.4, 2, 0.073, trim)
    const side = new Wall(w.b, ...lot.p[5], ...lot.p[6])
    for (const x of [1.71, 8.04, 11.66]) {
      windowPane(side, x, eave - 3.07, x < 2 ? 1.71 : 1.05, 1.59, 2, 0.061, ivory)
      windowPane(side, x, eave + 0.24, 1.22, 1.29, 2, 0.064, trim)
    }
  } else roundel(room, room.len / 2, eave + 0.15, 0.14, 4, 0.084)
}

export const lawton44EastSite = (id: string) => homes.has(id)

export function lawton44East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
  const h = { ...site, reach: site.reach - 2.31 }
  const { front, style, garage, span, paint, enamel } = h
  const p = lot.p.slice()
  if (front) {
    p[h.edge] = front[0]
    p[h.end!] = front[1]
  }
  const parts: Part[] = []
  const w = streetShell(b, { ...lot, p }, parts, h)
  entry(w, parts, h, near, access)
  if (style === 'mustard') corner(w, parts, h, lot, near)
  else if (['moss', 'mauve', 'ice', 'moraga'].includes(style)) split(w, h, parts, lot, near)
  else if (['lemon', 'fanlight', 'stepped', 'timber', 'fluted', 'bow', 'arch', 'cream'].includes(style))
    projectionGroup(w, h, parts, near)
  else sideRooms(w, parts, h, near)
  if (near && span) {
    const dark = ['timber', 'arch', 'mauve', 'moraga', 'lilac'].includes(style)
    const red = ['veranda', 'rose', 'khaki', 'lemon', 'stepped', 'bow', 'arch', 'gold'].includes(style)
    const fill = style === 'gold' ? 0xc69b51 : style === 'crossed' ? 0xe5dbbd : dark ? 0xb5a49c : enamel
    const lights = ['ice', 'diamond', 'crossed', 'gold'].includes(style) ? 0 : style === 'red' || style === 'moss' ? 2 : 3
    const y = pairDrive(w, h, fill, lights, red ? 0xaa6258 : 0xb7ab9b,
      style === 'gold' || style === 'crossed' ? 3 : 2)
    if (['arch', 'fluted', 'cream', 'fanlight'].includes(style))
      garageArch(w, garage, span, y, paint, style === 'cream' ? 1.41 : 0.34)
    if (style === 'ice' || style === 'red' || style === 'moss') w.ledge(enamel, garage, y + 1.17, 0.084, 2.23, 0.12, 0.119)
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
