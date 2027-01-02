import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, stoop } from './surveyDetails'
import { balcony, roomRoof } from './rowHouse'
import type { Access } from './portalSteps'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { meshFence, pairedCap, pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import { pickets } from './escondido'
import { recordProfile } from './surveyLevels'

const houses = new Map<string, PairHouse>([
  ['0153465', { anchor: -8922.98, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f4ef,
    paint: 0xb5d1c6, roof: 'gable', eave: 31.02, peak: 32.39, door: 5.42, garage: 1.78, cut: 2.55, reach: 4.57,
    enamel: 0xc2d3c6, span: 2.43, width: 1.39, recess: 0.21 }],
  ['0154617', { anchor: -8923.76, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfbf5e9,
    paint: 0xeaa879, roof: 'gable', eave: 31.09, peak: 32.28, door: 1.95, garage: 5.64, cut: 6.32, reach: 4.77,
    enamel: 0xf3eee2, span: 2.43, width: 1.54, recess: 0.22 }],
  ['0097196', { anchor: -8924.5, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf8f8f4,
    paint: 0xd9d4c8, roof: 'hip', eave: 31.87, peak: 32.84, door: 5.56, garage: 1.68, cut: 2.94, reach: 4.52,
    enamel: 0xefede4, span: 2.36, width: 1.54, recess: 0.24 }],
  ['0077171', { anchor: -8932.89, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x44413d,
    paint: 0xa79d8f, roof: 'slope', eave: 31.33, peak: 32.56, door: 1.99, garage: 5.73, cut: 6.39, reach: 5.38,
    enamel: 0xf6f4ef, span: 2.44, width: 1.47, recess: 0.35 }],
  ['0153292', { anchor: -8918.9, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf7f5ef,
    paint: 0xd49775, roof: 'flat', eave: 31.52, peak: 32.17, door: 5.73, garage: 1.85, cut: 2.59, reach: 6.45,
    enamel: 0xf6f5f3, span: 2.42, width: 1.35, recess: 0.23 }],
  ['0154719', { anchor: -8929.59, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf8f6f1,
    paint: 0x6f8dc1, roof: 'gable', eave: 31.58, peak: 32.97, door: 1.95, garage: 5.4, cut: 5.89, reach: 7.28,
    enamel: 0x697b78, span: 2.32, width: 1.43, recess: 0.18 }],
  ['0152406', { anchor: -8930.48, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f5ef,
    paint: 0xbdb7af, roof: 'flat', eave: 31.79, peak: 32.58, door: 5.53, garage: 1.9, cut: 2.96, reach: 7.42,
    enamel: 0xf9f9ef, span: 2.35, width: 1.44, recess: 0.21 }],
  ['0155089', { anchor: -8922.05, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xfdfbf3,
    paint: 0xdbd4b8, roof: 'gable', eave: 31.99, peak: 33.48, door: 1.96, garage: 5.6, cut: 6.37, reach: 7.24,
    enamel: 0xf5f4e7, span: 2.32, width: 1.49, recess: 0.23 }],
  ['0081838', { anchor: -8936.74, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf2eee1,
    paint: 0xcaba9e, roof: 'hip', eave: 32.04, peak: 33.32, door: 5.58, garage: 1.66, cut: 2.52, reach: 7.18,
    enamel: 0xf9f4eb, span: 2.5, width: 1.37, recess: 0.17 }],
  ['0153786', { anchor: -8932.77, count: 4, edge: 2, outline: 'plain', trim: 0xfcfcf9,
    paint: 0xf3f0e6, roof: 'flat', eave: 32.17, peak: 32.91, door: 5.63, garage: 1.77, cut: 2.78, reach: 7.59,
    enamel: 0xe8e2d9, span: 2.48, width: 1.51, recess: 0.25 }],
  ['0090313', { anchor: -8924.32, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x353334,
    paint: 0xd6c5b9, roof: 'gable', eave: 32.29, peak: 33.51, door: 1.87, garage: 5.6, cut: 6.72, reach: 7.25,
    enamel: 0xf5ede3, span: 2.32, width: 1.42, recess: 0.23 }],
  ['0146231', { anchor: -8937.23, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf8f7ef,
    paint: 0xe0d5b4, roof: 'hip', eave: 32.29, peak: 33.6, door: 5.61, garage: 1.91, cut: 2.69, reach: 7.24,
    enamel: 0xf3efe6, span: 2.32, width: 1.5, recess: 0.84 }],
  ['0139178', { anchor: -8934.99, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x454349,
    paint: 0xece6ce, roof: 'flat', eave: 32.48, peak: 33.52, door: 2.03, garage: 5.94, cut: 6.65, reach: 7.57,
    enamel: 0x862e3e, span: 2.64, width: 1.55, recess: 0.28 }],
  ['0142312', { anchor: -8913.11, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0x8c5347,
    paint: 0x7ec2ba, roof: 'slope', eave: 30.89, peak: 32.17, door: 5.65, garage: 1.84, cut: 2.11, reach: 3.21,
    enamel: 0xdadbd5, span: 2.35, width: 1.5, recess: 0.22 }],
])

const corner = '0142312', mint = '0153465', peach = '0154617', penthouse = '0097196'
const stone = '0077171', oval = '0153292', blue = '0154719', gray = '0152406'
const cream = '0155089', sand = '0081838', awning = '0153786', blush = '0090313'
const butter = '0146231', striped = '0139178'

function paneledStone(w: Wall, y: number, top: number) {
  for (let i = 0; y + i * 0.24 < top; i++) {
    const h = y + i * 0.24
    w.ledge(0x827b70, w.len / 2, h, w.len, 0.024, 0.04, 0.018)
    for (let u = i % 2 ? 0.28 : 0.66; u < w.len; u += 0.67)
      w.ledge(0x857e74, u, h + 0.12, 0.022, 0.24, 0.04, 0.018)
  }
}

function pair(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id, p } = lot, { eave, peak, paint, trim, door, garage, enamel, width } = h
  const tile = id === corner ? 0x3b4144 : id === blue || id === sand || id === blush ? 0x7b5648 : 0x504d4a
  const { w, l, r } = h.roof === 'hip' ? pairedCap(b, lot, parts, h, tile)
    : pairedRooms(b, lot, parts, { ...h, gambrel: id === mint }, tile, paint, 'hip')
  const x = w.len / 4, y = eave - 2.42
  if (id === corner || id === stone)
    roomRoof(id === corner ? r : l, parts, h, 'slope', tile, peak + 0.15, 2.56)
  if (id === penthouse) block(w, parts, 3.18, 5.49, -5.44, 7.7, eave, 34.32, 0xe3e1db)
  if (id === awning || id === gray) block(w, parts, w.len * 0.7, 3.87, -0.35, 3.4, peak - 0.17, peak + 0.33, paint)
  if (id === blue) {
    yardFence(w, parts, 0.09, h.reach, near)
    yardFence(w, parts, 3.32, h.reach, near)
    meshFence(panel(w, 3.28, 4.03, h.reach), parts, near, 0x7c7b73)
  }
  if (id === striped) {
    for (const u of [0.26, l.len - 0.25])
      block(l, parts, u, 0.6, 0.08, 0.68, eave - 2.9, peak + 0.21, paint)
    roomRoof(l, parts, { ...h, eave: peak - 0.36 }, 'slope', 0x904736, peak + 0.085, 1.38)
  }
  if (!near) return
  const floor = w.b.at(...point(w, garage, 0))
  if (id === stone) {
    paneledStone(w, floor + 2.56, eave)
    for (const [a, b] of [[0, door - width / 2 - 0.09], [door + width / 2 + 0.09, garage - h.span / 2], [garage + h.span / 2, w.len]])
      paneledStone(panel(w, a, b, 0), floor, floor + 2.55)
    paneledStone(l, eave - 2.9, eave)
  }
  if (id === striped) for (const side of [w, l]) {
    for (let v = side === l ? eave - 2.85 : floor + 2.52; v < peak - 0.27; v += 0.26)
      side.ledge(0xd6cdb3, side.len / 2, v, side.len, 0.035, 0.046, 0.032)
  }
  const plain = id === mint || id === butter || id === awning || id === blue || id === gray || id === sand
  const infill = id === peach ? paint : id === penthouse ? 0xb1afa7 : id === cream || id === sand ? 0xcabfa9
    : id === striped ? ivory : id === blue ? 0x8293a0 : id === gray ? 0xc4c0b6 : enamel
  pairDrive(w, h, infill, plain ? 0 : 2, id === blue || id === awning ? 0xaf7970 : 0xb1a798)
  if (id === mint) {
    w.face('flat', paint, garage - 1.21, floor, 2.42, 2.26, 0.16)
    for (let u = -1.12; u < 1.16; u += 0.28)
      w.ledge(0x9caca7, garage + u, floor + 1.14, 0.023, 2.28, 0.036, 0.18)
  }
  const at = panel(w, 0, w.len, -(h.recess ?? 0))
  if ([mint, oval, sand, awning, butter].includes(id)) {
    entry(at, door, width - 0.18, 2.18, id === butter ? 0x7b7167 : ivory)
    driveway(at, door, door, h.reach + (h.recess ?? 0), id === awning ? 0xb87d72 : 0xb3a799, width)
    if (id === oval) {
      at.face('flat', ivory, door - 0.53, floor + 0.05, 1.06, 2.13, 0.14)
      for (let j = 0; j < 12; j++) {
        const rim = (i: number) => at.pt(door + 0.21 * Math.cos(i * Math.PI / 6), floor + 1.24 + 0.48 * Math.sin(i * Math.PI / 6), 0.16)
        b.triangle('flat', iron, at.pt(door, floor + 1.24, 0.16), rim(j), rim(j + 1))
      }
    }
  } else pairEntry(w, h, id === peach || id === blue || id === penthouse ? 'cross'
    : id === gray || id === blush ? 'bars' : 'round', id === blue ? 0xa66c5d : 0xaaa193)
  if (id === awning || id === oval) {
    const depth = id === awning ? 1.03 : 0.53
    w.ledge(ivory, door, floor + 2.36, 1.97, 0.13, depth, depth / 2)
    if (id === awning) for (let i = -6; i <= 6; i++)
      b.rod(0xdddcd6, w.pt(door + i * 0.15, floor + 2.76, 0.04), w.pt(door + i * 0.15, floor + 2.34, depth), 0.14)
  }
  for (const side of [l, r]) {
    const main = side === (h.project === 'left' ? l : r)
    const span = main && id !== corner ? 2.43 : 1.86
    windowPane(side, x, y + (main ? 0 : 0.36), span, main ? 1.94 : 1.52, main ? 3 : 2, 0.079, trim)
    if (main && id !== corner) side.ledge(trim, x, y + 0.46, span, 0.052, 0.059, 0.15)
  }
  if (id === mint) {
    at.face('flat', ivory, door - 0.47, floor + 0.04, 0.94, 2.11, 0.15)
    windowPane(at, door, floor + 1.13, 0.77, 0.94, 3, 0.16)
    w.ledge(0x96bdb7, door, floor + 2.59, 2.81, 0.18, 0.67, 0.33)
  }
  if (id === corner) {
    for (let i = -4; i <= 4; i++) at.ledge(ivory, door + i * 0.15, floor + 1.11, 0.034, 2.24, 0.054, 0.174)
    const side = new Wall(b, ...p[1], ...p[2])
    roundel(r, 0.54, y + 1.51, 0.27, 16, 0.14)
    for (const u of [2.11, 5.48, 8.16]) windowPane(side, u, y + 0.27, 1.47, 1.55, 2, 0.06, trim)
    balcony(r, 2.02, y + 0.05, ivory, false)
  }
  if (id === peach || id === penthouse || id === sand)
    balcony(id === peach ? r : l, id === sand ? 3.36 : 2.62, y + 0.16, id === sand ? iron : ivory, false)
  if (id === blush || id === blue) {
    if (id === blue)
      b.triangle('flat', 0x97a892, l.pt(0.04, eave, 0.11), l.pt(l.len - 0.04, eave, 0.11), l.pt(x, peak - 0.05, 0.11))
    else {
      const gable = 0xf2f0ea
      b.triangle('flat', gable, l.pt(0.04, eave, 0.11), l.pt(l.len - 0.04, eave, 0.11), l.pt(x, peak - 0.05, 0.11))
      for (let v = eave + 0.16; v < peak - 0.14; v += 0.16) {
        const span = (l.len - 0.18) * (1 - (v - eave) / (peak - eave))
        if (span > 0.2) l.ledge(0xdad8cf, x, v, span, 0.024, 0.032, 0.118)
      }
      l.ledge(gable, x, eave + 0.015, l.len + 0.14, 0.065, 0.11, 0.115)
      for (const u of [-0.08, l.len + 0.08])
        b.rod(gable, l.pt(u, eave, 0.125), l.pt(x, peak, 0.125), 0.175)
    }
    roundel(l, x, eave + 0.61, 0.175, 12, 0.147)
  }
  if (id === mint) for (let k = 0; k < 5; k++) r.ledge(iron, x, eave + 0.26 + 0.081 * k, 0.26, 0.046, 0.059, 0.134)
  if ([peach, stone, oval, cream, awning, butter].includes(id))
    for (const u of id === cream ? [door - 1.23] : [door - 1.23, door + 1.21])
      shrub(w, u, 0.85, id === cream ? 1.82 : 0.97)
}

type Cottage = {
  anchor: number
  count: number
  paint: number
  doorColor: number
  enamel: number
  entryWall: number
  door: number
  driveWall: number
  garage: number
  bayWall: number
  window: number
  floor: number
  run: number
  eave: number
  peak: number
  reach: number
}

const ochre = '0112227'
const snow = '0071220'
const sage = '0108493'
const cherry = '0086878'
const yellow = '0110719'
const seafoam = '0123797'
const pearl = '0110708'
const clay = '0116291'
const sky = '0109230'
const ulloa = '0084660'

const cottages = new Map<string, Cottage>([
  [ochre, { anchor: -8942.37, count: 8, paint: 0xd19a60, doorColor: 0x879842, enamel: 0x95ac53,
    entryWall: 6, door: 3.67, driveWall: 6, garage: 1.45, bayWall: 6, window: 5.99,
    floor: 27.65, run: 1.11, eave: 30.33, peak: 31.28, reach: 7.35 }],
  [snow, { anchor: -8934.25, count: 6, paint: 0xf2eee6, doorColor: 0xd9d6ca, enamel: 0xf4f1e9,
    entryWall: 4, door: 3.51, driveWall: 4, garage: 6.28, bayWall: 4, window: 1.39,
    floor: 27.89, run: 1.22, eave: 30.43, peak: 31.32, reach: 7.58 }],
  [sage, { anchor: -8943.84, count: 10, paint: 0xaaa987, doorColor: 0xeae7da, enamel: 0xc3b898,
    entryWall: 6, door: 3.71, driveWall: 6, garage: 1.49, bayWall: 8, window: 1.56,
    floor: 27.89, run: 1.02, eave: 30.39, peak: 31.22, reach: 7.12 }],
  [cherry, { anchor: -8947.04, count: 10, paint: 0xa13838, doorColor: 0x492626, enamel: 0xe7d8c5,
    entryWall: 4, door: 2.39, driveWall: 6, garage: 3.19, bayWall: 4, window: 1.04,
    floor: 27.97, run: 1.24, eave: 30.44, peak: 31.89, reach: 7.34 }],
  [yellow, { anchor: -8945.47, count: 8, paint: 0xe8dfac, doorColor: 0x364d50, enamel: 0xf7f4e8,
    entryWall: 6, door: 3.66, driveWall: 6, garage: 1.57, bayWall: 6, window: 6.03,
    floor: 28.14, run: 1.26, eave: 30.56, peak: 31.79, reach: 7.44 }],
  [seafoam, { anchor: -8937.61, count: 8, paint: 0xa2d1bf, doorColor: 0xfaf7f2, enamel: 0xf5f2f0,
    entryWall: 6, door: 3.72, driveWall: 4, garage: 1.38, bayWall: 6, window: 1.43,
    floor: 28.03, run: 1.09, eave: 30.76, peak: 31.54, reach: 7.2 }],
  [pearl, { anchor: -8946.94, count: 10, paint: 0xe1e1dc, doorColor: 0xf6f2e5, enamel: 0xdcdeda,
    entryWall: 6, door: 3.78, driveWall: 6, garage: 1.42, bayWall: 8, window: 1.6,
    floor: 28.04, run: 1.06, eave: 30.79, peak: 31.61, reach: 7.47 }],
  [clay, { anchor: -8939.11, count: 8, paint: 0x958678, doorColor: 0xa54841, enamel: 0x948d82,
    entryWall: 6, door: 0.7, driveWall: 6, garage: 2.52, bayWall: 4, window: 1.75,
    floor: 28.23, run: 1.43, eave: 30.93, peak: 32.08, reach: 7.46 }],
  [sky, { anchor: -8948.55, count: 8, paint: 0xd5dce0, doorColor: 0x465364, enamel: 0xf1eee6,
    entryWall: 4, door: 3.32, driveWall: 4, garage: 1.54, bayWall: 6, window: 1.07,
    floor: 28.31, run: 1.52, eave: 30.93, peak: 32.46, reach: 7.44 }],
  [ulloa, { anchor: -8933.28, count: 10, paint: 0xc4b7a2, doorColor: 0xa93232, enamel: 0xf3f1ed,
    entryWall: 9, door: 0.91, driveWall: 9, garage: 3.15, bayWall: 7, window: 1.59,
    floor: 28.36, run: 1.49, eave: 30.91, peak: 31.99, reach: 7.5 }],
])

export const taraval43WestSite = (id: string) => houses.has(id) || cottages.has(id)

// The porch, garage and living room may occupy three different planes.
// Take all three edges directly from the stepped survey outline.
function cottage(b: Batch, lot: Building, parts: Part[], h: Cottage, near: boolean, access?: Access) {
  const { p, id } = lot
  const { paint, doorColor, enamel, door, garage, window, floor, run, eave, peak, reach } = h
  const edge = (e: number) => new Wall(b, ...p[e], ...p[(e + 1) % p.length])
  const porch = edge(h.entryWall), drive = edge(h.driveWall), room = edge(h.bayWall)
  const flat = id === pearl || id === seafoam || id === sage
  const tile = id === sky || id === snow ? 0xac523d : 0x4e4843
  const span = id === cherry ? 1.09 : id === clay ? 1.22 : 1.32
  const red = id === cherry || id === snow || id === ochre || id === seafoam
  const landing = red ? 0xa64a40 : id === yellow ? 0xd4ba91 : 0xb5a698
  shell(b, parts, p, Math.min(lot.base - 0.65, floor - 2.14), eave, paint)
  const across = id === sky || id === clay
  const main = id === snow ? panel(room, 0, 3.16, 0) : id === ochre ? panel(room, 4.49, room.len, 0)
    : id === yellow ? panel(room, 4.39, room.len, 0) : room
  const wing = id === snow ? panel(drive, 3.18, drive.len, 0) : id === ochre ? panel(drive, 0, 4.48, 0)
    : id === yellow ? panel(drive, 0, 4.4, 0) : drive
  roomRoof(main, parts, h, flat ? 'flat' : id === cherry ? 'gable' : id === ulloa ? 'hip' : 'slope',
    tile, peak - (id === ochre ? 0.38 : 0), flat ? 4.08 : 3.54)
  roomRoof(wing, parts, h, flat || id === ulloa ? 'flat' : across || id === yellow || id === cherry ? 'slope' : 'gable',
    tile, peak - (id === cherry || id === ulloa ? 0.68 : flat ? 0.47 : 0), 3.51)
  const awning = panel(porch, door - 0.85, door + 0.85, 0.95)
  if (id === yellow || id === sky) roomRoof(awning, parts, h, 'gable', tile, eave + 0.53, 1.49)
  else if (flat || id === cherry) block(porch, parts, door, 1.66, 0.95, 1.03, eave - 0.14, eave + 0.16, paint)
  if (id === snow || id === ochre)
    meshFence(panel(room, window - 1.05, window + 1.07, 3.87), parts, near, ivory)
  if (id === ulloa) pickets(panel(room, 0, room.len, 6.33), parts, near)
  if (id === seafoam) {
    meshFence(panel(room, 0, 2.49, 6.85), parts, near, 0x746e65)
    yardFence(room, parts, 2.47, 6.85, near)
  }
  if (id === clay) {
    const fence = panel(room, 0, 3.35, 6.91)
    const y = b.at(...point(fence, 1.65, 0))
    for (const x of [0.06, 1.67, 3.28]) block(fence, parts, x, 0.129, 0.07, 0.14, y - 0.29, y + 1.22, 0x665240)
    for (let j = 0; j < 4; j++) fence.ledge(0x836650, 1.67, y + 0.18 + j * 0.27, 3.35, 0.16, 0.085, 0.1)
  }
  stoop(porch, door, span, floor, run, near, access, landing)
  if (!near) return
  const width = id === cherry ? 1.62 : id === sky ? 1.71 : 2.24
  windowPane(room, window, floor + 0.19, width, 1.94, id === cherry || id === seafoam ? 4 : 3, 0.069)
  if (id === cherry || id === seafoam || id === ulloa)
    for (const i of [0.53, 0.99]) room.ledge(ivory, window, floor + i, width, 0.053, 0.036, 0.15)
  const foot = b.at(...point(drive, garage, 0)), size = id === clay ? 2.21 : id === seafoam ? 2.37 : 2.49
  const path = id === cherry ? 0xb17972 : id === ulloa ? 0x92947c : 0xb5aa9b
  paneled(drive, garage, size, foot, enamel, enamel)
  if (id !== sage && id !== snow && id !== cherry)
    windowPane(drive, garage, foot + 1.39, size - 0.16, 0.48, id === clay || id === ulloa ? 4 : 2, 0.124, enamel)
  const apron = reach + p[h.entryWall][0] - p[h.driveWall][0]
  driveway(drive, garage, garage, apron, path, size + 0.27)
  driveway(porch, door, door, reach, id === cherry ? 0xbf7864 : 0xb8ae9d, span)
  if (id === sage || id === seafoam || id === ochre || id === yellow || id === cherry || id === sky) {
    const depth = reach + p[h.entryWall][0] - p[h.bayWall][0] - (id === seafoam ? 0.61 : 0.26)
    const bed = id === seafoam ? 0x9a9285 : id === sage ? 0x995043 : id === cherry ? 0x8d8757 : 0x888060
    driveway(room, window, window, depth, bed, width + 0.28)
    if (id === ochre || id === yellow || id === sky || id === cherry)
      for (const u of [-0.58, 0.49]) shrub(room, window + u, depth * (u > 0 ? 0.6 : 0.77), id === ochre ? 1.07 : 0.48)
  }
  porch.face('flat', iron, door - 0.55, floor, 1.1, 2.27, 0.052)
  porch.face('flat', doorColor, door - 0.48, floor, 0.96, 2.21, 0.079)
  if (id !== clay && id !== sage) windowPane(porch, door, floor + 1.49, 0.74, 0.58, 2, 0.085, doorColor)
  porch.ledge(0xcab899, door + 0.33, floor + 1.04, 0.065, 0.13, 0.068, 0.128)
  for (const s of [-1, 1]) {
    const x = door + s * (span / 2 + 0.068)
    porch.ledge(paint, x, floor - 0.16, 0.156, 1.95, 1.1, 0.55)
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6, out = 1.1 + t * run
      const y = floor + (b.at(...point(porch, x, out)) - floor) * t
      porch.ledge(paint, x, y - 0.16, 0.156, 1.94, run / 6 + 0.006, out)
    }
  }
  if (id === yellow || id === ulloa) {
    for (const x of [door - 0.21, door + 0.21]) for (const y of [floor + 0.5, floor + 1.13])
      porch.face('flat', id === yellow ? ivory : 0x782820, x - 0.13, y - 0.24, 0.26, 0.48, 0.106)
  }
  if (id === cherry || id === ochre) roundel(id === cherry ? room : wing, id === cherry ? 1.88 : 2.26, eave + 0.5, 0.19, 12, 0.136)
  if (id === yellow || id === cherry || id === clay || id === sky || id === ulloa)
    for (const dx of [-0.55, 0.38]) shrub(room, window + dx, 1.31, id === sky ? 1.76 : 0.75)
}

export function taraval43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, parts: Part[] = []
  const h = houses.get(id), low = cottages.get(id)
  const profile = h ?? low
  if (!profile || p[0][0] !== profile.anchor || p.length !== profile.count) return
  if (h) pair(b, lot, parts, h, near)
  else if (low) cottage(b, lot, parts, low, near, access)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
