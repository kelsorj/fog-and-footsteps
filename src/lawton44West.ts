import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, iron, ivory, panel, point, railing, roundel, shrub, windowPane, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { fanlights, meshFence, pairedRooms, pairDrive, pairEntry, quoins, shutters, sideDoor, type PairHouse } from './avenuePair'
import { pickets } from './escondido'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  front?: [Point, Point]
  style: 'tan' | 'salmon' | 'silver' | 'blue' | 'snow' | 'dormer' | 'cottage' | 'pink' |
    'cross' | 'mint' | 'red' | 'pine' | 'sand' | 'triangle' | 'ash' | 'ocean' |
    'board' | 'chestnut' | 'gold' | 'blush' | 'stone' | 'shell' | 'lawton' | 'moraga'
}

const homes = new Map<string, Home>([
  ['0117242', { anchor: -8851.15, count: 4, edge: 2, outline: 'plain', style: 'tan', trim: 0x3d3737,
    paint: 0xcdb39a, roof: 'gable', eave: 30.58, peak: 31.97, door: 5.91, garage: 2.06, cut: 2.2, reach: 8.57,
    enamel: 0xbca28e, span: 2.55, width: 1.34, recess: 0.51 }],
  ['0131243', { anchor: -8837.89, count: 6, edge: 0, end: 3, front: [[-8838.47, 2584.78], [-8837.88, 2577.86]], outline: 'plain', style: 'salmon', trim: 0xf7f4e9,
    paint: 0xc29e8a, roof: 'flat', eave: 30.46, peak: 31.07, door: 5.31, garage: 1.78, cut: 1.63, reach: 8.14,
    enamel: 0xf1e6d3, span: 2.53, width: 1.34, recess: 0.63 }],
  ['0084717', { anchor: -8852.61, count: 10, edge: 6, end: 9, front: [[-8839.41, 2593.07], [-8838.54, 2584.76]], outline: 'plain', style: 'silver', trim: 0xf5f4ed,
    paint: 0xb4b5b5, roof: 'hip', eave: 30.19, peak: 31.18, door: 6.48, garage: 2.21, cut: 2.06, reach: 8.43,
    enamel: 0xbabdbf, span: 2.71, width: 1.34, recess: 0.62 }],
  ['0138017', { anchor: -8852.13, count: 4, edge: 2, outline: 'plain', style: 'blue', trim: 0xefefed,
    paint: 0x8eabca, roof: 'flat', eave: 30.24, peak: 30.48, door: 5.53, garage: 1.91, cut: 2.31, reach: 8.89,
    enamel: 0xe9e9e1, span: 2.45, width: 1.94, recess: 1.22 }],
  ['0100881', { anchor: -8859.41, count: 6, edge: 2, end: 5, front: [[-8844.62, 2607.72], [-8843.86, 2600.58]], outline: 'plain', style: 'snow', trim: 0xe8e8df,
    paint: 0xe9e7e1, roof: 'hip', eave: 31.29, peak: 32.46, door: 5.67, garage: 2.16, cut: 2.01, reach: 12.14,
    enamel: 0xe4e2da, span: 2.52, width: 1.34, recess: 0 }],
  ['0081784', { anchor: -8855.84, count: 9, edge: 5, end: 8, front: [[-8845.34, 2614.52], [-8844.74, 2608.63]], outline: 'plain', style: 'dormer', trim: 0xfcfbf5,
    paint: 0xacaea8, roof: 'hip', eave: 30.74, peak: 31.83, door: 4.76, garage: 1.79, cut: 1.5, reach: 13.1,
    enamel: 0xdbdad5, span: 2.42, width: 1.34, recess: 0 }],
  ['0098988', { anchor: -8862.34, count: 4, edge: 2, outline: 'plain', style: 'cottage', trim: 0x32343b,
    paint: 0xc1bfba, roof: 'gable', eave: 27.96, peak: 30.06, door: 5.49, garage: 2.81, cut: 3.51, reach: 12.7,
    enamel: 0xc3bfb6, span: 2.53, width: 1.34, recess: 0.67 }],
  ['0106535', { anchor: -8847.03, count: 6, edge: 5, outline: 'plain', style: 'pink', trim: 0x594849,
    paint: 0xd2bfbb, roof: 'hip', eave: 29.11, peak: 30.35, door: 5.94, garage: 2.09, cut: 2.52, reach: 12.85,
    enamel: 0xa48781, span: 2.62, width: 1.34, recess: 0.6 }],
  ['0112270', { anchor: -8848.15, count: 6, edge: 0, outline: 'plain', style: 'cross', trim: 0xfbf9ec,
    paint: 0xb7bbb9, roof: 'flat', eave: 29.02, peak: 29.61, door: 5.79, garage: 2.06, cut: 1.57, reach: 12.77,
    enamel: 0xbfc0b9, span: 2.48, width: 1.34, recess: 0.62 }],
  ['0043708', { anchor: -8849.47, count: 7, edge: 0, end: 4, outline: 'plain', style: 'mint', trim: 0xeff5ed,
    paint: 0x443d3d, roof: 'gable', eave: 28.87, peak: 30.2, door: 5.85, garage: 2.11, cut: 2.02, reach: 12.88,
    enamel: 0x302b2b, span: 2.55, width: 1.34, recess: 0.73 }],
  ['0114153', { anchor: -8849.78, count: 4, edge: 0, outline: 'plain', style: 'red', trim: 0xf7edde,
    paint: 0xe4dcce, roof: 'hip', eave: 28.86, peak: 29.87, door: 6.09, garage: 2.24, cut: 1.4, reach: 12.75,
    enamel: 0x7b2f34, span: 2.58, width: 1.34, recess: 0.71 }],
  ['0066613', { anchor: -8849.08, count: 9, edge: 0, end: 4, front: [[-8850.36, 2660.51], [-8849.7, 2653.38]], outline: 'plain', style: 'pine', trim: 0x28252c,
    paint: 0x3b5458, roof: 'gable', eave: 28.47, peak: 29.91, door: 1.36, garage: 4.94, cut: 4.97, reach: 12.06,
    enamel: 0x2a3031, span: 2.69, width: 1.34, recess: 0.66 }],
  ['0071206', { anchor: -8851.12, count: 5, edge: 0, outline: 'plain', style: 'sand', trim: 0x746456,
    paint: 0xd9cdbb, roof: 'hip', eave: 28.26, peak: 29.39, door: 5.52, garage: 2.09, cut: 2.77, reach: 12.43,
    enamel: 0xb6aa96, span: 2.58, width: 1.34, recess: 0.65 }],
  ['0084550', { anchor: -8868.16, count: 6, edge: 2, end: 5, front: [[-8851.89, 2676.03], [-8851.12, 2668.28]], outline: 'plain', style: 'triangle', trim: 0x383538,
    paint: 0xdfdfd6, roof: 'gable', eave: 28.19, peak: 30.06, door: 6.82, garage: 2.61, cut: 2.69, reach: 12.37,
    enamel: 0xb8b4a8, span: 2.78, width: 1.34, recess: 2.08 }],
  ['0052232', { anchor: -8853.48, count: 6, edge: 0, end: 3, front: [[-8852.77, 2683.53], [-8851.96, 2676.06]], outline: 'plain', style: 'ash', trim: 0xe7e8e4,
    paint: 0xa7acaf, roof: 'slope', eave: 27.99, peak: 29.17, door: 6.51, garage: 2.52, cut: 2.17, reach: 12.84,
    enamel: 0xa2a3a0, span: 2.64, width: 1.34, recess: 1.53 }],
  ['0109249', { anchor: -8852.26, count: 11, edge: 0, end: 4, outline: 'plain', style: 'ocean', trim: 0x2e2427,
    paint: 0x436066, roof: 'hip', eave: 27.61, peak: 28.69, door: 1.71, garage: 5.74, cut: 5.5, reach: 11.6,
    enamel: 0x654343, span: 2.62, width: 1.34, recess: 0.53 }],
  ['0023019', { anchor: -8852.06, count: 8, edge: 0, outline: 'plain', style: 'board', trim: 0x37383b,
    paint: 0xe1dccc, roof: 'flat', eave: 27.49, peak: 28.13, door: 1.87, garage: 5.66, cut: 4.63, reach: 10.64,
    enamel: 0x343437, span: 2.61, width: 1.34, recess: 0.78 }],
  ['0038944', { anchor: -8852.33, count: 8, edge: 0, outline: 'plain', style: 'chestnut', trim: 0x593934,
    paint: 0xe7e4df, roof: 'slope', eave: 27.38, peak: 28.37, door: 5.69, garage: 2.02, cut: 2.72, reach: 9.68,
    enamel: 0xd2d1cc, span: 2.59, width: 2.38, recess: 0.75 }],
  ['0096712', { anchor: -8852.69, count: 8, edge: 0, outline: 'plain', style: 'gold', trim: 0x665948,
    paint: 0xddceac, roof: 'gable', eave: 27.18, peak: 29.08, door: 5.71, garage: 2.09, cut: 2.53, reach: 9.22,
    enamel: 0x987c62, span: 2.58, width: 1.34, recess: 0.66 }],
  ['0132769', { anchor: -8852.19, count: 4, edge: 0, outline: 'plain', style: 'blush', trim: 0xcc9286,
    paint: 0xc7d2dc, roof: 'hip', eave: 27.07, peak: 28.11, door: 5.97, garage: 1.88, cut: 2.08, reach: 7.95,
    enamel: 0xd9c994, span: 2.53, width: 1.34, recess: 0.72 }],
  ['0130252', { anchor: -8853.37, count: 4, edge: 0, outline: 'plain', style: 'stone', trim: 0xf7f6ed,
    paint: 0xdfd8ce, roof: 'flat', eave: 26.96, peak: 27.57, door: 5.71, garage: 2.02, cut: 2.76, reach: 8.19,
    enamel: 0xe0c685, span: 2.53, width: 1.34, recess: 0.6 }],
  ['0131546', { anchor: -8853.88, count: 4, edge: 0, outline: 'plain', style: 'shell', trim: 0xf4f1ed,
    paint: 0xdebfbb, roof: 'gable', eave: 26.91, peak: 28.07, door: 5.69, garage: 2.09, cut: 2.57, reach: 8.01,
    enamel: 0xdfc7bb, span: 2.64, width: 1.34, recess: 0.61 }],
  ['0120485', { anchor: -8836.98, count: 4, edge: 0, outline: 'plain', style: 'lawton', trim: 0xf4f0eb,
    paint: 0xa58d7d, roof: 'hip', eave: 30.79, peak: 32.23, door: 0, garage: 1.99, cut: 1.19, reach: 8.48,
    enamel: 0xdbdcd8, span: 2.51, width: 1.34, recess: 0 }],
  ['0138528', { anchor: -8866.5, count: 10, edge: 6, end: 9, front: [[-8854.52, 2744.64], [-8853.94, 2737.12]], outline: 'plain', style: 'moraga', trim: 0xf7efe7,
    paint: 0xdfcfc6, roof: 'hip', eave: 26.93, peak: 28.16, door: 0, garage: 5.36, cut: 4.12, reach: 9.21,
    enamel: 0xd1bdb4, span: 2.69, width: 1.34, recess: 0 }],
])

const slate = 0x49494a
const rust = 0x905546

function lintel(w: Wall, y: number, color: number, length: number) {
  w.ledge(color, w.len / 2, y, length, 0.116, 0.31, 0.17)
  for (const s of [-1, 1]) w.ledge(color, w.len / 2 + length * s * 0.41, y - 0.11, 0.1, 0.16, 0.23, 0.11)
}

// The two corner homes have only a garage and windows on 44th.
// Both front doors are on the cross street, set back from the intersection.
function returns(w: Wall, lot: Building, h: Home, parts: Part[], near: boolean) {
  const { style, eave, paint, trim } = h
  const lawton = style === 'lawton'
  const wing = panel(w, lawton ? w.len / 2 : 0, lawton ? w.len : w.len / 2, 0)
  const room = projection(w, parts, w.len * (lawton ? 0.25 : 0.75), w.len / 2, eave - 2.92, eave, paint)
  roomRoof(w, parts, h, 'hip', lawton ? slate : 0x845e4a, h.peak - 0.08, 5.65)
  roomRoof(room, parts, h, 'hip', lawton ? slate : 0x845e4a, h.peak, 4.34)
  if (!near) return
  const y = eave - 2.54
  windowPane(room, room.len / 2, y, lawton ? 2.04 : 2.41, 1.86, 3, 0.067, trim)
  windowPane(wing, wing.len / 2, y + 0.24, 1.39, 1.54, 2, 0.067, trim)
  const side = (i: number) => new Wall(w.b, ...lot.p[i], ...lot.p[i + 1])
  if (lawton) {
    arch(wing, 1.92, y - 1.59, 0.29, 0.53, 0.27, 0.052, paint, 0x957967)
    lintel(wing, y - 1.62, paint, 0.91)
    const wall = side(1)
    pairEntry(wall, { ...h, door: 5.31, width: 1.21, reach: 4.24 }, 'round')
    windowPane(wall, 2.54, y - 2.67, 1.11, 1.34, 2, 0.069, trim)
    for (const x of [3.11, 6.08, 10.49]) windowPane(wall, x, y + 0.32, 1.04, 1.23, 2, 0.069, trim)
    const base = w.b.at(...point(w, 4.36, 1.71))
    w.ledge(0x66513c, 4.36, base + 1.04, 0.17, 2.12, 0.17, 1.71)
    for (const s of [-1, 0, 1]) {
      const crown = w.pt(4.36 + s * 0.77, base + (s ? 2.36 : 2.63), 1.71)
      w.b.rod(0x66513c, w.pt(4.36, base + 1.37, 1.71), crown, 0.12)
      w.b.solid('crown', s ? 0x38492c : 0x465033, ...crown, 1.18, 1.34, 1.27)
    }
    for (const x of [5.03, 6.16, 7.29]) shrub(w, x, 3.21, 0.91)
  } else {
    shutters(wing, y + 0.17, 1.39, ivory, true)
    roundel(wing, 1.98, y - 1.61, 0.36, 8, 0.11)
    for (const s of [-1, 1]) wing.ledge(ivory, 1.98 + 0.087 * s, y - 1.61, 0.035, 0.64, 0.053, 0.17)
    wing.ledge(ivory, 1.98, y - 1.61, 0.72, 0.035, 0.051, 0.16)
    lintel(room, eave - 0.49, trim, 2.63)
    quoins(wing, eave - 5.76, paint, 11)
    pairEntry(side(5), { ...h, door: 2.38, width: 1.05, reach: 4.17 }, 'bars')
    for (const [wall, x] of [[side(1), 1.83], [side(1), 3.89], [side(5), 2.47], [side(5), 4.85]] as const) {
      windowPane(wall, x, y + 0.29, 1.02, 1.31, 2, 0.064, trim)
      if (x > 3) windowPane(wall, x, y - 2.45, 0.93, 1.27, 2, 0.068, trim)
    }
  }
}

// The pair behind the white fence stands well behind the blue house.
// Preserve the opening of each walk and driveway through the fence.
function gardens(w: Wall, h: Home, parts: Part[], near: boolean, access?: Access) {
  const { eave, door, garage, paint, trim } = h
  const white = h.style === 'snow', floor = eave - 4.54
  roomRoof(w, parts, h, 'hip', white ? 0x88634c : 0x666461, h.peak, 4.06)
  avenueSteps(w, h, floor, 3.36, 0, near, access, 1, white ? 0x963e34 : 0x997d75)
  const fence = white ? 7.41 : 8.07
  for (const [a, b] of [[-0.32, garage - 1.41], [garage + 1.41, door - 0.85], [door + 0.85, w.len + 0.29]])
    if (b - a > 0.12) pickets(panel(w, a, b, fence), parts, near)
  const canopy = panel(w, door - 1.16, Math.min(w.len, door + 1.14), 1.36)
  roomRoof(canopy, parts, { ...h, eave: floor + 2.49 }, 'slope', white ? 0x88634c : slate, floor + 2.96, 1.6)
  if (!white) {
    const dormer = projection(w, parts, 3.54, 1.67, eave - 0.83, eave + 0.54, paint)
    roomRoof(dormer, parts, { ...h, eave: eave + 0.54 }, 'hip', slate, eave + 1.01, 2.31)
    if (near) windowPane(dormer, 0.835, eave - 0.76, 1.44, 1.21, 2, 0.061, trim)
  }
  if (!near) return
  if (white) {
    for (const x of [2.11, 4.91]) windowPane(w, x, eave - 1.65, 0.96, 1.19, 1, 0.06, trim)
    railing(w, garage + 0.17, floor + 0.03, 2.39, 0.31, trim)
  }
  windowPane(w, garage + 0.15, floor + 0.43, white ? 2.16 : 1.51, white ? 1.54 : 1.09, white ? 3 : 2, 0.067, trim)
}

function stairs(w: Wall, h: Home, parts: Part[], near: boolean, access?: Access) {
  const { style, door, eave, paint, trim, recess = 0 } = h
  const cottage = style === 'cottage', gable = style === 'triangle'
  const floor = eave - 3.16
  const inset = panel(w, 0, w.len, -recess)
  avenueSteps(inset, h, floor, cottage ? 2.67 : 3.85, recess, near, access, 1,
    cottage ? 0x535963 : gable ? 0x963e35 : 0xb5aa9d)
  const room = projection(w, parts, cottage ? 2.57 : 3.01, cottage ? 3.83 : 4.96, floor + 0.11, eave - (cottage ? 0.24 : 0), paint)
  if (cottage) {
    roomRoof(panel(w, 0, w.len, 0.85), parts, h, 'gable', slate)
    block(w, parts, door, 1.91, 0.37, 1.25, eave - 0.47, eave, paint)
    pickets(panel(w, 0, 1.06, 8.84), parts, near)
    pickets(panel(w, 4.31, 4.67, 8.84), parts, near)
    pickets(panel(w, 6.39, 7.43, 8.84), parts, near)
    if (!near) return
    windowPane(room, 1.915, floor + 0.79, 3.03, 1.83, 5, 0.068, ivory)
    windowPane(panel(w, 0, w.len, 0.86), w.len / 2, eave + 0.24, 1.04, 0.73, 1, 0.06, trim)
    inset.face('flat', 0x3e5975, door - 0.48, floor, 0.96, 2.22, 0.073)
    for (const sign of [-1, 1]) w.b.rod(trim, w.pt(w.len / 2, h.peak, 0.94),
      w.pt(w.len / 2 + sign * 3.53, eave, 0.94), 0.134)
    return
  }
  const tile = gable ? 0x976e4d : slate
  roomRoof(room, parts, h, 'slope', tile, h.peak - (gable ? 0.38 : 0.14), 5.37)
  if (gable) {
    const tip = panel(room, 1.1, 3.85, 0.07)
    roomRoof(tip, parts, h, 'gable', tile, h.peak, 2.51)
    if (near) for (let i = 0; i < 4; i++)
      tip.ledge(slate, tip.len / 2, eave + 0.27 + i * 0.149, 0.36, 0.047, 0.091, 0.097)
  } else {
    block(w, parts, door, 1.82, 0.08, 1.77, eave - 0.57, eave, paint)
    if (near) roundel(w, h.garage, floor - 0.19, 0.13, 4, 0.096)
  }
  block(w, parts, 0.54, 0.93, 0.71, 1.23, floor - 0.68, h.peak + 0.49, paint)
  if (!near) return
  w.ledge(slate, 0.54, h.peak + 0.59, 0.69, 0.24, 0.51, 0.24)
  windowPane(room, 2.49, floor + 0.65, 2.69, 1.87, gable ? 2 : 3, 0.068, trim)
  if (!gable) for (let i = 0; i < 10; i++)
    room.ledge(0x93999c, 2.48, floor + 0.19 + 0.28 * i, 4.96, 0.019, 0.04, 0.03)
}

function pair(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style, paint, trim, eave } = h
  const red = style === 'red', mint = style === 'mint', stone = style === 'stone'
  const blue = style === 'blue', pine = style === 'pine', gold = style === 'gold'
  const project = ['blue', 'chestnut', 'gold', 'shell', 'pine', 'stone', 'blush'].includes(style) ? 'right' : 'left'
  const accent = mint ? 0xbcd5c8 : red ? 0x913938 : paint
  const tile = ['ocean', 'gold', 'sand'].includes(style) ? rust : slate
  const { w, l, r } = pairedRooms(b, lot, parts, { ...h, project }, tile, accent)
  const y = eave - 2.69
  if (style === 'pink') {
    const side = new Wall(b, ...point(w, 0.07, 0.36), ...point(w, 0.07, 8.14))
    meshFence(side, parts, near, 0x938a80)
  }
  if (red) block(w, parts, 0.19, 0.63, 0.27, 1.08, y - 0.06, h.peak + 0.43, 0x505b55)
  if (style === 'ocean' || style === 'chestnut') {
    const x = style === 'ocean' ? 3.91 : 3.13
    block(w, parts, x, 0.88, -0.43, 0.81, eave, h.peak + 0.49, paint)
    if (near) w.ledge(slate, x, h.peak + 0.83, 0.39, 0.74, 0.49, -0.86)
  }
  if (pine) {
    const canopy = panel(w, 0, 2.69, 1.64)
    roomRoof(canopy, parts, { ...h, eave: y - 0.11 }, 'gable', slate, y + 0.73, 1.97)
  }
  if (!near) return w
  if (red) r.face('flat', accent, 0, y - 0.2, r.len, 2.88, 0.052)
  if (blue || style === 'silver' || style === 'tan' || style === 'salmon' || style === 'chestnut' || red) {
    const top = eave - 2.88
    const pt = (j: number, flat: boolean) => {
      const a = Math.PI * j / 12
      return w.pt(h.door + (h.width / 2 + 0.06) * Math.cos(a),
        flat ? top : top - 0.49 + 0.21 * Math.sin(a), 0.043)
    }
    for (let j = 0; j < 12; j++)
      b.quad('flat', paint, pt(j, false), pt(j, true), pt(j + 1, true), pt(j + 1, false))
  }
  if (style === 'chestnut') {
    const base = b.at(...point(w, h.door, 0))
    for (const [start, end] of [[h.garage + h.span / 2 + .09, h.door - h.width / 2], [h.door + h.width / 2, w.len]]) {
      w.face('flat', 0x934d40, start, base - .18, end - start, .79, .06)
      for (let j = 1; j <= 5; j++)
        w.face('flat', 0xb88070, start, base + .1 * j, end - start, .012, .07)
    }
    roundel(w, 3.74, base + 1.86, .15, 4, .1)
  }
  const lspan = stone || pine || style === 'sand' ? 2.61 : style === 'silver' || gold ? 2.26 : 1.82
  const rspan = pine || blue ? 2.83 : style === 'ocean' || style === 'board' ? 2.18 : 1.61
  const left = l.len / 2, right = r.len / 2
  windowPane(l, left, y + 0.16, lspan, 1.92, lspan > 2.2 ? 3 : 2, 0.067, trim)
  windowPane(r, right, y + (rspan > 2 ? 0.21 : 0.42), rspan, rspan > 2 ? 1.84 : 1.57, rspan > 2 ? 3 : 2, 0.067, trim)
  if (mint || style === 'tan') {
    if (style === 'tan') l.face('flat', ivory, 0.07, eave - 0.05, l.len - 0.14, 0.09, 0.075)
    if (mint) {
      l.ledge(trim, left, eave, l.len, .12, .18, .09)
      for (let i = 0; i < 5; i++)
        l.ledge(iron, left, eave + .26 + i * .075, .28, .04, .05, .13)
      for (const f of [l, r]) {
        const center = f.len / 2
        for (let j = -2; j <= 2; j++)
          f.ledge(trim, center + j * .27, y + 1.22, .036, 1.55, .05, .15)
      }
      railing(r, right, y + .42, 1.55, .17, trim)
    } else roundel(l, left, eave + 0.37, 0.17, 4, 0.089)
    if (style === 'tan') lintel(l, y + 0.05, ivory, 2.41)
    else railing(l, left, y + 0.03, 2.03, 0.31, iron)
  }
  if (blue || ['salmon', 'cross', 'silver', 'pink'].includes(style)) {
    lintel(r, blue ? eave - 0.32 : y + 0.32, trim, rspan + 0.36)
    if (blue || style === 'salmon' || style === 'cross') lintel(l, eave - 0.32, trim, lspan + 0.53)
    if (style === 'pink') for (const f of [l, r]) {
      for (let j = -3; j <= 3; j++) f.ledge(iron, f.len / 2 + 0.19 * j, y + 1.19, 0.032, 1.78, 0.058, 0.18)
    }
    if (!blue) balcony(l, 2.49, y + 0.06, style === 'pink' ? 0x96796b : ivory, style !== 'salmon')
  }
  if (red || style === 'chestnut' || gold) shutters(r, y + 0.31, rspan, gold ? 0xb79c78 : trim, red)
  if (style === 'ocean' || style === 'blush') shutters(l, y + 0.16, lspan, style === 'ocean' ? 0x764b41 : trim, style === 'blush')
  if (red || style === 'sand' || style === 'chestnut') balcony(l, 2.98, y + 0.01, trim, !red)
  if (style === 'shell') {
    for (const x of [0.42, 0.84, r.len - 0.84, r.len - 0.42]) r.ledge(paint, x, y - 0.41, 0.19, 0.42, 0.43, -0.23)
    railing(l, left, y + 0.08, 1.92, 0.36, iron)
    for (const s of [-1, 1]) shrub(w, h.door + 1.31 * s, 1.18, 1.39)
  }
  if (style === 'board') {
    for (const f of [l, r]) {
      for (let i = 0; i < 13; i++) f.ledge(0xb4a88e, f.len / 2, y - 0.1 + 0.249 * i, f.len, 0.018, 0.037, 0.025)
      f.ledge(trim, f.len / 2, h.peak - (f === l ? 0 : 0.27), f.len + 0.09, 0.16, 0.17, 0.06)
    }
  }
  if (red) {
    // The tall planting flanks the garage and arch, behind two clipped hedges.
    shrub(w, .49, 2.43, 3.68)
    shrub(w, 4.37, 2.01, 1.62)
    shrub(w, 7.05, 2.4, 3.91)
    for (const x of [6.83, 7.42]) shrub(w, x, 8.23, .97)
    for (let j = 0; j < 4; j++) shrub(w, 3.09 + j * 0.5, 8.23, 0.93)
  }
  if (gold) {
    roundel(r, right, eave + 0.86, 0.19, 12, 0.089)
    quoins(r, y - 0.19, paint)
    for (let i = 0; i < 9; i++) l.ledge(iron, left, y + 0.29 + i * 0.21, 2.26, 0.026, 0.048, 0.16)
  }
  if (stone) {
    for (const face of [l, r]) for (let j = 0; j < 7; j++)
      face.ledge(0xbeb8af, j * face.len / 7, y + 1.24, 0.022, 2.84, 0.03, 0.026)
    const colors = [0x928374, 0xa89886, 0x857b71, 0xafa090]
    for (const [lo, hi, height] of [[0, 0.61, 3], [3.42, 4.86, 3], [6.53, w.len, 3], [0.6, 6.53, 0.52]]) {
      const n = Math.ceil((hi - lo) / 0.77)
      for (let i = 0; i < n; i++) for (let j = 0; j < Math.ceil(height / 0.26); j++)
        w.ledge(colors[(i * 7 + j * 11 + i * j) % 4], lo + (hi - lo) * (i + 0.5) / n,
          y - 0.33 - j * 0.26, (hi - lo) / n - 0.014, 0.247, 0.091, 0.054)
    }
  }
  if (style === 'blush' || style === 'silver') quoins(l, y - 0.14, paint)
  if (style === 'blush') {
    for (const f of [l, r]) f.ledge(trim, f.len / 2, eave - 0.04, f.len, 0.16, 0.19, 0.089)
    w.ledge(0xddcdac, 4.42, eave - 5.19, 1.42, 1.07, 0.62, 1.14)
    shrub(w, 0.36, 1.12, 2.39)
    shrub(w, 6.98, 1.82, 2.21)
  }
  const path = ['salmon', 'silver', 'mint', 'gold', 'shell'].includes(style) ? 0xab6554 : 0xbeb1a0
  if (blue || style === 'blush') {
    const inset = panel(w, 0, w.len, -h.recess!)
    if (blue) {
      // Set the entry in deep shade behind the open arch.
      const floor = b.at(...point(inset, h.door, 0))
      inset.face('flat', 0x304258, h.door - 1.03, floor, 2.06, 2.79, 0.03)
    }
    sideDoor(inset, h.door, 1.05, blue ? 0x676b72 : ivory, h.reach + h.recess!)
  } else {
    pairEntry(w, h, ['tan', 'silver', 'pink', 'cross', 'chestnut', 'shell', 'stone'].includes(style) ? 'cross' :
      ['ocean', 'board'].includes(style) ? 'bars' : 'round', path)
  }
  return w
}

export const lawton44WestSite = (id: string) => homes.has(id)

export function lawton44West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
  const h = { ...site, reach: site.reach - 2.31 }
  const { front, style, enamel } = h
  const parts: Part[] = []
  const p = lot.p.slice()
  if (front) {
    p[h.edge] = front[0]
    p[h.end!] = front[1]
  }
  const outline = { ...lot, p }
  let w: Wall
  if (['lawton', 'moraga', 'snow', 'dormer', 'cottage', 'ash', 'triangle'].includes(style)) {
    w = streetShell(b, outline, parts, h)
    if (style === 'lawton' || style === 'moraga') returns(w, outline, h, parts, near)
    else if (style === 'snow' || style === 'dormer') gardens(w, h, parts, near, access)
    else stairs(w, h, parts, near, access)
  } else w = pair(b, outline, parts, h, near)
  if (near) {
    const fan = ['lawton', 'salmon', 'dormer'].includes(style)
    const grid = ['red', 'board', 'ocean', 'gold'].includes(style)
    const lights = ['pink', 'blue', 'moraga', 'mint', 'blush'].includes(style) || fan || grid ? 0 : 3
    const path = style === 'lawton' ? 0x597560 : ['salmon', 'silver', 'mint', 'gold', 'shell'].includes(style) ? 0xaa6856 : 0xb9af9e
    const infill = style === 'ocean' ? 0x46505b : grid ? 0xd7d0be : enamel
    const y = pairDrive(w, h, infill, style === 'chestnut' ? 2 : lights, path, style === 'red' ? 3 : 2)
    if (fan) fanlights(w, h, y, style === 'dormer' ? 3 : 2)
    if (style === 'shell' || style === 'blush') garageArch(w, h.garage, h.span, y, h.paint)
    if (style === 'gold') w.ledge(enamel, h.garage, y + 1.14, 0.14, 2.29, 0.079, 0.16)
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
