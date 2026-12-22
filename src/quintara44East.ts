import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, palm, panel, paneled, point, roundel, shell, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { block, stoop } from './surveyDetails'
import { balcony, roomRoof } from './rowHouse'
import { driveway } from './forestView'
import { fanlights, meshFence, pairedRooms, pairDrive, pairEntry, quoins, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { stone } from './vicenteWest'
import { recordProfile } from './surveyLevels'

type Tall = PairHouse & { style: 'silver' | 'merlot' | 'wheat' | 'snow' | 'cars' }
type Cottage = Pick<PairHouse, 'anchor' | 'count' | 'trim' | 'paint' | 'door' | 'garage' | 'enamel' | 'span' |
  'cut' | 'reach' | 'eave' | 'peak' | 'roof'> & {
  drive: number
  porch: number
  bay: number
  floor: number
  run: number
  doorColor: number
  style: 'curtains' | 'crimson' | 'cobalt' | 'fern' | 'crescent' | 'rose' | 'aqua' | 'olive' | 'lace' |
    'navy' | 'lilac' | 'solar' | 'sage' | 'palm' | 'awning' | 'wreath' | 'diamond' | 'powder' | 'rivera'
}

const homes = new Map<string, Tall | Cottage>([
  ['0114815', { anchor: -8911.28, count: 10, drive: 8, porch: 6, bay: 4, style: 'curtains', trim: 0xf1e8d4,
    paint: 0xf5ebd7, roof: 'hip', eave: 19.58, peak: 20.69, door: 0.94, garage: 1.47, cut: 2.28, reach: 7.6,
    enamel: 0xe9dfc8, span: 2.44, floor: 16.68, doorColor: 0xf7efdc, run: 1.48 }],
  ['0123869', { anchor: -8903.53, count: 12, drive: 6, porch: 8, bay: 10, style: 'crimson', trim: 0xf3eada,
    paint: 0xeae4d8, roof: 'flat', eave: 19.62, peak: 20.49, door: 0.94, garage: 1.37, cut: 0.46, reach: 7.5,
    enamel: 0xf4efe6, span: 2.48, floor: 16.93, doorColor: 0xf2ebdf, run: 1.48 }],
  ['0110188', { anchor: -8912.82, count: 10, drive: 8, porch: 6, bay: 4, style: 'cobalt', trim: 0x234f86,
    paint: 0x749cde, roof: 'hip', eave: 19.86, peak: 20.87, door: 0.95, garage: 1.28, cut: 1.92, reach: 7.6,
    enamel: 0x345c98, span: 2.38, floor: 16.91, doorColor: 0x537fc4, run: 1.21 }],
  ['0111044', { anchor: -8905.33, count: 12, drive: 6, porch: 8, bay: 10, style: 'fern', trim: 0xf2eee6,
    paint: 0xb1b9a6, roof: 'flat', eave: 19.98, peak: 20.99, door: 0.94, garage: 1.39, cut: 0.42, reach: 7.6,
    enamel: 0x92ab80, span: 2.47, floor: 17.12, doorColor: 0x92ae85, run: 1.48 }],
  ['0126481', { anchor: -8906.92, count: 4, edge: 2, outline: 'plain', style: 'cars', trim: 0xf5f0e8,
    paint: 0xe0d9bb, roof: 'flat', eave: 22.21, peak: 22.84, door: 1.66, garage: 5.16, cut: 4.83, reach: 8.94,
    enamel: 0xc1b99b, span: 2.47, width: 1.34, recess: 0.48 }],
  ['0112338', { anchor: -8915.18, count: 10, drive: 8, porch: 6, bay: 4, style: 'crescent', trim: 0xf2eee3,
    paint: 0xe6dfd4, roof: 'flat', eave: 20.25, peak: 21.22, door: 0.93, garage: 1.51, cut: 2.28, reach: 7.7,
    enamel: 0xe9e7dc, span: 2.52, floor: 17.48, doorColor: 0xf4f2e7, run: 1.48 }],
  ['0128057', { anchor: -8908.51, count: 8, drive: 4, porch: 4, bay: 6, style: 'rose', trim: 0xf2e7db,
    paint: 0xbc8c86, roof: 'hip', eave: 20.45, peak: 21.47, door: 3.39, garage: 1.39, cut: 0.56, reach: 7.7,
    enamel: 0xe7d4c7, span: 2.42, floor: 17.54, doorColor: 0x90472e, run: 1.39 }],
  ['0118054', { anchor: -8916.77, count: 12, drive: 10, porch: 8, bay: 6, style: 'aqua', trim: 0x367c7f,
    paint: 0xf2f3ed, roof: 'flat', eave: 20.65, peak: 21.76, door: 1.12, garage: 1.35, cut: 2.24, reach: 7.6,
    enamel: 0x409b9c, span: 2.46, floor: 17.89, doorColor: 0x51a6a8, run: 1.67 }],
  ['0121859', { anchor: -8910.12, count: 8, drive: 4, porch: 4, bay: 6, style: 'olive', trim: 0xf4eedf,
    paint: 0x84876b, roof: 'slope', eave: 20.89, peak: 21.58, door: 3.82, garage: 1.64, cut: 0.42, reach: 7.6,
    enamel: 0x767954, span: 2.51, floor: 18.01, doorColor: 0x796152, run: 1.48 }],
  ['0118342', { anchor: -8923.92, count: 12, drive: 4, porch: 2, bay: 0, style: 'lace', trim: 0xf5efe8,
    paint: 0xe1d8c9, roof: 'flat', eave: 21.03, peak: 22.07, door: 1.01, garage: 1.43, cut: 2.24, reach: 7.6,
    enamel: 0xe8dece, span: 2.47, floor: 18.12, doorColor: 0xbfa697, run: 1.43 }],
  ['0114274', { anchor: -8911.61, count: 14, drive: 8, porch: 10, bay: 12, style: 'navy', trim: 0x434e64,
    paint: 0xc5c7cb, roof: 'slope', eave: 21.04, peak: 21.92, door: 1.08, garage: 1.17, cut: 0.54, reach: 7.7,
    enamel: 0xe1ded6, span: 2.21, floor: 18.32, doorColor: 0x596071, run: 1.48 }],
  ['0030416', { anchor: -8902.7, count: 18, drive: 9, porch: 7, bay: 5, style: 'lilac', trim: 0xebe8e1,
    paint: 0xa39da6, roof: 'flat', eave: 21.27, peak: 22.21, door: 0.92, garage: 1.39, cut: 1.85, reach: 7.6,
    enamel: 0xf3ede8, span: 2.46, floor: 18.49, doorColor: 0x6d6169, run: 1.61 }],
  ['0122103', { anchor: -8913.22, count: 8, drive: 4, porch: 4, bay: 6, style: 'solar', trim: 0xe8e0d1,
    paint: 0xd9bf82, roof: 'hip', eave: 21.41, peak: 22.57, door: 3.59, garage: 1.53, cut: 0.49, reach: 7.6,
    enamel: 0x422e26, span: 2.49, floor: 18.61, doorColor: 0xa43c30, run: 1.48 }],
  ['0118125', { anchor: -8927.05, count: 12, drive: 4, porch: 2, bay: 0, style: 'sage', trim: 0xebe8df,
    paint: 0xc9c9b6, roof: 'flat', eave: 21.62, peak: 22.63, door: 1.07, garage: 1.43, cut: 2.36, reach: 7.7,
    enamel: 0xd6d2c0, span: 2.51, floor: 18.96, doorColor: 0xf0eee3, run: 1.69 }],
  ['0120710', { anchor: -8914.78, count: 10, drive: 4, porch: 6, bay: 8, style: 'palm', trim: 0xf4e7d2,
    paint: 0xc9ad7a, roof: 'slope', eave: 21.81, peak: 22.86, door: 1.1, garage: 1.18, cut: 0.54, reach: 7.7,
    enamel: 0xefeada, span: 2.26, floor: 19.08, doorColor: 0xeeeadc, run: 1.63 }],
  ['0029397', { anchor: -8919.58, count: 10, drive: 8, porch: 6, bay: 4, style: 'awning', trim: 0xf0e9dd,
    paint: 0x7498da, roof: 'flat', eave: 22.01, peak: 23.00, door: 1.02, garage: 1.37, cut: 0.77, reach: 7.6,
    enamel: 0xf7f3e8, span: 2.51, floor: 19.17, doorColor: 0x596374, run: 1.54 }],
  ['0140397', { anchor: -8919.76, count: 4, edge: 2, outline: 'plain', style: 'silver', trim: 0xf1ede4,
    paint: 0xb6bda7, roof: 'hip', eave: 24.28, peak: 25.38, door: 1.94, garage: 5.87, cut: 4.73, reach: 7.44,
    enamel: 0xe6e4dd, span: 2.51, width: 1.34, recess: 0.28 }],
  ['0138804', { anchor: -8920.52, count: 7, edge: 2, end: 6, outline: 'plain', style: 'merlot', trim: 0x362e33,
    paint: 0xefeae7, roof: 'flat', eave: 24.67, peak: 25.46, door: 5.65, garage: 1.98, cut: 2.13, reach: 7.7,
    enamel: 0xeeeae1, span: 2.53, width: 1.34, recess: 0.51 }],
  ['0142438', { anchor: -8921.29, count: 4, edge: 2, outline: 'plain', style: 'snow', trim: 0x343234,
    paint: 0xebedef, roof: 'gable', eave: 24.79, peak: 26.31, door: 1.88, garage: 5.9, cut: 5.23, reach: 7.65,
    enamel: 0xf0efea, span: 2.56, width: 1.34, recess: 0.48 }],
  ['0141595', { anchor: -8921.95, count: 4, edge: 2, outline: 'plain', style: 'wheat', trim: 0xf8f1db,
    paint: 0xd4bc91, roof: 'gable', eave: 24.99, peak: 26.44, door: 5.77, garage: 1.85, cut: 1.6, reach: 7.73,
    enamel: 0xd8c7a2, span: 2.49, width: 1.34, recess: 0.43 }],
  ['0119909', { anchor: -8927.06, count: 10, drive: 8, porch: 6, bay: 4, style: 'wreath', trim: 0xebe9e4,
    paint: 0xc8bda9, roof: 'flat', eave: 22.91, peak: 23.95, door: 1.12, garage: 1.32, cut: 2.33, reach: 7.7,
    enamel: 0x9b8465, span: 2.44, floor: 20.06, doorColor: 0x3f5545, run: 1.39 }],
  ['0124851', { anchor: -8920.3, count: 8, drive: 4, porch: 4, bay: 6, style: 'diamond', trim: 0xdfcdb9,
    paint: 0xad9e86, roof: 'hip', eave: 23.11, peak: 24.33, door: 3.46, garage: 1.39, cut: 0.52, reach: 7.7,
    enamel: 0xb5a184, span: 2.47, floor: 20.28, doorColor: 0x91806c, run: 1.48 }],
  ['0117221', { anchor: -8928.61, count: 12, drive: 10, porch: 8, bay: 6, style: 'powder', trim: 0xf4efe9,
    paint: 0xc6d7df, roof: 'flat', eave: 23.28, peak: 24.26, door: 1, garage: 1.31, cut: 2.16, reach: 7.7,
    enamel: 0xf3ece2, span: 2.46, floor: 20.38, doorColor: 0xf7f5ee, run: 1.48 }],
  ['0119821', { anchor: -8936.24, count: 8, drive: 0, porch: 0, bay: 2, style: 'rivera', trim: 0xf4ede1,
    paint: 0xb9afa1, roof: 'hip', eave: 23.39, peak: 24.59, door: 3.89, garage: 1.65, cut: 0.62, reach: 7.7,
    enamel: 0x505660, span: 2.51, floor: 20.59, doorColor: 0x6d716e, run: 1.52 }],
])

function tall(b: Batch, lot: Building, parts: Part[], site: Tall, near: boolean) {
  const { paint, style, eave, peak, trim } = site
  const h = { ...site, reach: site.reach - 2.31 }
  const silver = style === 'silver', wine = style === 'merlot', wheat = style === 'wheat'
  const snow = style === 'snow', left = snow || silver
  const { w, main, other } = pairedRooms(b, lot, parts,
    { ...h, project: left ? 'left' : 'right' }, 0x4a4643, paint, 'hip')
  const y = eave - 2.91
  if (wheat) {
    block(main, parts, main.len / 2, 0.77, 0.11, 0.32, peak - 0.39, peak + 0.16, paint)
    for (const x of [0.24, main.len - 0.24]) block(main, parts, x, 0.48, 0.07, 0.19, eave, eave + 0.44, paint)
  }
  if (!near) return
  windowPane(main, main.len / 2, y + 0.39, 2.51, 1.99, 3, 0.085, trim)
  windowPane(other, other.len / 2, y + 0.66, 2.01, 1.76, silver ? 2 : 3, 0.063, trim)
  for (const x of [0.38, main.len - 0.38])
    main.ledge(paint, x, y - 0.13, 0.41, 0.27, 0.47, -0.18)
  if (snow || wine || style === 'cars')
    main.ledge(trim, main.len / 2, y + 0.86, 2.51, 0.067, 0.06, 0.18)
  if (wheat) {
    quoins(main, y, paint)
    for (let j = 0; j < 5; j++) main.ledge(iron, main.len / 2, eave + 0.47 + j * 0.075, 0.27, 0.035, 0.037, 0.12)
  }
  if (snow) for (let i = 1; i < 7; i++)
    main.ledge(0xbbc1ca, main.len / 2, eave + (peak - eave) * i / 7, main.len * (1 - i / 7), 0.038, 0.058, 0.056)
  if (wine) {
    for (const wall of [main, other]) for (const anchor of [eave - 0.08, peak - (wall === main ? 0.07 : 0.39)])
      wall.ledge(0x742937, wall.len / 2, anchor, wall.len, 0.13, 0.18, 0.091)
    main.ledge(0x742937, main.len / 2, y - 0.04, main.len, 0.12, 0.18, 0.091)
    balcony(other, 2.63, y + 0.32, 0x742937, false)
  }
  if (silver) {
    other.ledge(ivory, other.len / 2, y + 0.55, 2.17, 0.14, 0.31, 0.132)
    const face = panel(w, 0, w.len, -(h.recess ?? 0))
    const threshold = b.at(...point(face, h.door, 0))
    face.ledge(0xdad4c1, h.door, threshold + 1.09, 1.21, 2.18, 0.126, 0.079)
    face.ledge(iron, h.door + 0.46, threshold + 1.04, 0.06, 0.14, 0.064, 0.16)
    driveway(face, h.door, h.door, h.reach + (h.recess ?? 0), 0xbbb2a4, 1.48)
  } else pairEntry(w, h, wine || style === 'cars' ? 'cross' : 'round')
  const foot = pairDrive(w, h, h.enamel, wheat || wine ? 0 : 2)
  if (wine) fanlights(w, h, foot, 2)
  if (wine || snow) for (const x of (wine ? [3.59, 7.14] : [0.46, 3.72])) {
    shrub(w, x, 1.78, 1.73)
    shrub(w, x + (x > 4 ? -0.15 : 0.28), 1.61, 2.4)
  }
}

// Each of the three faces has its own survey edge. On the shorter plans the
// door shares the garage wall and the living-room window is set farther back.
function cottage(b: Batch, lot: Building, parts: Part[], h: Cottage, near: boolean, access?: Access) {
  const { p } = lot
  const { style, trim, span, enamel, paint, doorColor, door, floor, run, eave, peak, garage } = h
  const edge = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const room = edge(h.bay), porch = edge(h.porch), drive = edge(h.drive)
  const mid = room.len / 2, shared = h.porch === h.drive
  const rose = style === 'rose', fern = style === 'fern', palmHouse = style === 'palm', navy = style === 'navy'
  const rivera = style === 'rivera', diamond = style === 'diamond', olive = style === 'olive', solar = style === 'solar'
  const blue = style === 'cobalt', lilac = style === 'lilac', lace = style === 'lace', aqua = style === 'aqua'
  const awning = style === 'awning', crimson = style === 'crimson', shade = style === 'curtains'
  const powder = style === 'powder', wreath = style === 'wreath', crescent = style === 'crescent'
  const roof = palmHouse || rose ? 0x80372f : rivera || diamond ? 0x966848 : shade ? 0x603b34 : 0x605e5d
  const tiled = palmHouse || rose || rivera || diamond
  const band = palmHouse || rose ? 0xa16455 : crimson || awning ? 0x72373c : navy ? 0x40577a :
    lilac ? 0x60705a : shade ? 0xcfb480 : 0xb4b0aa
  const width = rose || diamond ? 1.06 : 1.31
  const limit = h.reach - 2.31
  // Compute the path length at each setback in the garage wall's frame.
  const reach = (i: number) => {
    const [x, z] = point(drive, 0, 1)
    const [a, c] = p[h.drive]
    return limit - (p[i][0] - a) * (x - a) - (p[i][1] - c) * (z - c)
  }
  const porchReach = reach(h.porch), bed = reach(h.bay)
  const hood = panel(porch, door - 0.93, door + 0.93, 0.97)
  const gable = blue || olive || navy || palmHouse
  shell(b, parts, p, Math.min(lot.base - 0.71, floor - 1.72), eave, paint)
  if (h.roof === 'flat' || rose || diamond || shade) {
    const front = shade || rose || diamond ? panel(room, -0.07, room.len, 0.23) : room
    roomRoof(front, parts, h, shade || rose || diamond ? 'slope' : h.roof, roof, peak - (crimson ? 0.11 : 0), 4.31)
    roomRoof(drive, parts, h, 'flat', roof, peak - (shade || rose || diamond ? 0.39 : 0.52), 4.29)
    if (!shared) roomRoof(porch, parts, h, 'flat', roof, peak - (crimson || powder ? 0 : shade ? 0.49 : 0.15), 3.81)
  } else {
    const start = h.drive < h.bay ? drive : room
    const end = h.drive < h.bay ? room : drive
    const cross = new Wall(b, ...point(start, 0, 0), ...point(end, end.len, 0))
    if (!solar) {
      roomRoof(panel(drive, -0.07, drive.len + 0.08, 0.18), parts, h, 'slope', roof, peak, 4.91)
      roomRoof(panel(room, -0.08, room.len + 0.08, 0.12), parts, h, rivera ? 'hip' : 'slope', roof, peak, 4.96)
      if (!shared) roomRoof(panel(porch, 0, porch.len, -1.41), parts, h, 'slope', roof, peak - 0.14, 3.52)
    } else roomRoof(cross, parts, h, h.roof, roof, peak, 5.32)
  }
  if (gable) {
    roomRoof(hood, parts, h, 'gable', roof, eave + (navy ? 0.96 : 0.61), 2.54)
    block(porch, parts, door, 1.85, 1, 1.09, eave - 0.13, eave, paint)
    for (const s of [-1, 1]) block(porch, parts, door + 0.824 * s, 0.168, 0.96, 1.02, floor - 1.43, eave, paint)
  } else block(porch, parts, door, 1.83, 1.02, 1.11, eave - 0.21, eave + 0.09, awning ? 0x803c28 : paint)
  if (rose) {
    const trough = panel(room, -0.52, room.len, bed - 0.38)
    const ground = b.at(...point(trough, 0, 0))
    block(trough, parts, trough.len / 2, trough.len, 0.12, 0.66, ground - 0.22, ground + 0.53, 0x874431, 0xa45a44)
    for (let i = 0; i < 7; i++) b.solid('crown', 0x9c9d35, ...trough.pt(0.21 + i * 0.44, ground + 0.67, -0.21), 0.79, 0.48, 0.76)
    block(room, parts, 1.25, 2.52, 0.76, 0.78, ground - 0.16, floor - 0.21, paint)
    if (near) {
      for (let j = 0; j < 4; j++) room.ledge(paint, 0.12 + j * 0.73, floor + 0.17, 0.21, 0.91, 0.23, 0.64)
      room.ledge(paint, 1.26, floor + 0.69, 2.57, 0.18, 0.26, 0.64)
    }
  }
  if (powder) for (const s of [-1, 1])
    block(porch, parts, door + 0.83 * s, 0.145, 0.97, 0.17, floor, eave, ivory)
  if (lilac) meshFence(panel(room, 0, room.len - 0.19, bed - 0.2), parts, near, iron)
  if (rivera) {
    const fence = panel(room, 0.21, room.len, bed - 0.34)
    const base = b.at(...point(fence, 1, 0))
    if (near) for (let j = 0; j < 8; j++)
      shrub(room, 0.57 + j % 3, bed - 0.73 - j * 0.48, 0.71 + 0.39 * Math.sin(j))
    for (let i = 0; i < 17; i++) {
      const y = base + 0.64 + 0.24 * Math.cos(6.6 * i)
      block(fence, parts, 0.09 + i * 0.17, 0.156, 0.09, 0.16, base - 0.29, y, i % 2 ? 0x816e5a : 0x655343)
    }
    const side = edge(3)
    if (near) {
      windowPane(side, 2.13, floor + 0.2, 2.04, 1.82, 3, 0.067)
      windowPane(side, side.len - 3.19, floor + 1.13, 1.87, 0.96, 2, 0.073)
    }
  }
  if (shade && near) windowPane(edge(3), 10.38, floor + 0.38, 2.26, 1.68, 3, 0.071)
  stoop(porch, door, width, floor, run, near, access, band)
  if (!near) return
  const foot = b.at(...point(drive, garage, 0))
  if (diamond) {
    stone(drive, 0, drive.len, foot - 0.03, peak - 0.48, false)
    stone(room, 0, room.len, foot - 0.12, eave - 0.07, false)
  }
  const glass = Math.min(room.len - 0.26, rose || rivera || shade ? 2.54 : 2.31)
  const sill = floor + (awning ? 0.49 : 0.22)
  windowPane(room, mid, sill, glass, floor + 2.21 - sill, aqua || powder ? 4 : 3, 0.079, navy ? ivory : trim)
  if (aqua || rose || shade || fern || lace || olive || powder || wreath || diamond || style === 'sage')
    room.ledge(trim, mid, sill + (powder || rose ? 0.72 : 0.47), glass, 0.069, 0.06, 0.171)
  if (shade || crescent || lilac) {
    for (let j = 0; j < 3; j++) {
      room.face('flat', shade ? 0x742e41 : lilac ? 0x925565 : 0xccb378,
        mid + (j - 1.5) * glass / 3 + 0.09, sill + 0.11, glass / 3 - 0.17, crescent ? 0.39 : 1.72, 0.129)
    }
  }
  if (tiled && !rivera) tileEdge(room, eave - 0.08)
  if (rose || diamond) roundel(drive, door - 0.81, foot + 2.59, 0.205, 16, 0.175)
  if (crimson) for (let j = 0; j < 4; j++)
    drive.ledge(iron, garage, foot + 2.84 + j * 0.104, 0.25, 0.044, 0.063, 0.071)
  if (fern) {
    for (const x of [garage - 0.09, garage + 0.09]) drive.ledge(trim, x, foot + 2.96, 0.059, 1.19, 0.051, 0.046)
    room.ledge(trim, mid, eave + 0.43, room.len, 0.086, 0.172, 0.036)
  }
  if (aqua || lilac) for (let j = 0; j <= 13; j++)
    room.ledge(iron, mid + (j - 6.5) * glass / 14, sill + 1, 0.022, 2.03, 0.04, 0.224)
  if (solar) for (const pos of [1.25, 3.12]) {
    const at = (x: number, z: number) => drive.pt(x, eave + 0.08 + z * 0.48, -z)
    b.quad('flat', 0xbfb4ab, at(pos, 0.26), at(pos + 0.76, 0.26), at(pos + 0.76, 1.51), at(pos, 1.51))
  }
  paneled(drive, garage, span, foot, enamel, blue || awning ? paint : enamel, palmHouse ? 3 : 2)
  if (crimson || wreath || palmHouse || rivera)
    windowPane(drive, garage, foot + 1.39, span - 0.16, rivera ? 0.65 : 0.43, palmHouse ? 4 : 2, 0.134, enamel)
  if (fern) for (const side of [-1, 1])
    arch(drive, garage + side * 0.57, foot + 1.78, 0.46, 0.04, 0.17, 0.17, enamel, iron)
  if (diamond) {
    const pt = (x: number, y: number) => drive.pt(garage + x, foot + 1.14 + y, 0.181)
    b.quad('flat', ivory, pt(-0.81, 0), pt(0, 0.74), pt(0.81, 0), pt(0, -0.74))
  }
  if (fern || powder) {
    for (const s of [-1, 0, 1])
      driveway(drive, garage + s * 0.82, h.cut + s * 0.82, limit, s ? 0xbfb8a7 : 0x918271, 0.82)
  } else if (rose || crimson) {
    const end = shared ? door - width / 2 : drive.len
    driveway(drive, end / 2, end / 2, limit, band, end)
  } else driveway(drive, garage, h.cut, limit, lilac ? 0x799080 : 0xbcb3a2, span + 0.26)
  driveway(porch, door, door, porchReach, crimson || rose || palmHouse ? band : 0xb9b2a7, width)
  porch.ledge(0x463c39, door, floor + 1.14, 1.14, 2.28, 0.127, 0.078)
  if (shade || crimson || powder || fern || rivera || rose || wreath || solar || style === 'sage') {
    const bevel = shade || crimson || powder || style === 'sage' ? 0xbcb7ae : 0x524f45
    for (const x of [door - 0.217, door + 0.217]) for (const y of [0.54, 1.52]) {
      porch.ledge(bevel, x, floor + y, 0.372, 0.85, 0.029, 0.218)
      porch.ledge(doorColor, x, floor + y, 0.328, 0.796, 0.029, 0.242)
    }
  }
  porch.ledge(doorColor, door, floor + 1.07, 0.97, 2.14, 0.091, 0.159)
  porch.ledge(iron, door + 0.38, floor + 1.03, 0.06, 0.14, 0.056, 0.23)
  if (palmHouse || rivera) windowPane(porch, door, floor + 1.21, 0.39, 0.72, 1, 0.194, doorColor)
  if (crescent) arch(porch, door, floor + 1.74, 0.34, 0.04, 0.21, 0.21, doorColor, iron)
  if (navy || lilac || olive || awning || lace) {
    const color = lilac || lace ? 0xdacbbf : 0x585659
    for (let k = -5; k <= 5; k++) porch.ledge(color, door + 0.11 * k, floor + 1.13, 0.029, 2.24, 0.05, 0.253)
    for (const dy of [0.13, 1.93, 2.19]) porch.ledge(color, door, floor + dy, 1.19, 0.042, 0.065, 0.254)
  }
  for (const s of [-1, 1]) {
    const x = door + s * (width / 2 + 0.077)
    if (gable) b.rod(navy ? trim : paint, hood.pt(0.93, eave + (navy ? 0.96 : 0.61), 0.106),
      hood.pt(0.93 + s * 0.93, eave, 0.106), 0.112)
    const height = wreath || lace || diamond ? 0.16 : 0.72
    porch.ledge(paint, x, floor + height - 0.91, 0.151, 1.82, 1.09, 0.56)
    const foot = b.at(...point(porch, x, run + 1.1))
    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5
      porch.ledge(paint, x, floor + (foot - floor) * t + height - 0.91, 0.151, 1.82, run / 5 + 0.007, 1.1 + t * run)
    }
    if (height < 0.5 || fern || navy) {
      b.rod(trim, porch.pt(x, floor + 0.97, 1.1), porch.pt(x, foot + 0.97, run + 1.1), 0.057)
      for (let i = 0; i < 6; i++) b.post(trim, ...porch.pt(x, floor + (foot - floor) * i / 5, 1.1 + run * i / 5), 0.98, 0.033)
    }
  }
  if (palmHouse) {
    palm(room, mid + 0.89, 2.74, 2.46, 1.03)
    for (const s of [-1, 1]) palm(room, mid + 0.89 + s * 0.44, 2.56, 1.76, 0.84)
  }
  if (fern || diamond || crimson || blue || solar || rivera || powder || rose || lilac || shade) {
    driveway(room, mid, mid, bed, fern || powder ? 0x606946 : 0x88715d, room.len - 0.09)
    if (!rose) for (const s of [-1, 1]) {
      shrub(room, mid + s * 0.63, 2.04 + 0.42 * s, blue || crimson || diamond ? 2.83 : rivera ? 1.18 : 0.57)
    }
  }
}

export const quintara44EastSite = (id: string) => homes.has(id)

export function quintara44East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  if ('drive' in site) cottage(b, lot, parts, site, near, access)
  else tall(b, lot, parts, site, near)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
