import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const yellowPorthole = '0032951'
const skyOchreBay = '0035135'
const pinkBrick = '0041253'
const oliveStair = '0046711'
const taupeTwin = '0053288'
const creamMansard = '0063197'
const tealNavy = '0079293'

const lots = new Map<string, LotMeta>([
  [yellowPorthole, { anchor: -9341.45, count: 12, base: 7.34, top: 17.6 }],
  [skyOchreBay, { anchor: -9354.77, count: 14, base: 7.36, top: 15.46 }],
  [pinkBrick, { anchor: -9325.45, count: 4, base: 7.81, top: 14.09 }],
  [oliveStair, { anchor: -9303.47, count: 14, base: 7.92, top: 13.88 }],
  [taupeTwin, { anchor: -9329.24, count: 12, base: 8.59, top: 14.5 }],
  [creamMansard, { anchor: -9314.06, count: 12, base: 7.78, top: 13.55 }],
  [tealNavy, { anchor: -9328.58, count: 4, base: 7.84, top: 13.87 }],
])

export const sunsetBatch03002Site = (id: string) => lots.has(id)

function buildYellowPorthole(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing facade: e8 (p[8]->p[9], len 11.22)
  // Looking south: u=0 is east/left, u=L is west/right
  const front = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const yellow = 0xe0be12
  const yellowShade = 0xc4a50e
  const steel = 0x46525e
  const bandCream = 0xd6d2b4
  const white = 0xf2f2ef
  const glass = 0x263442

  shell(b, parts, p, lo, eave, yellow, yellowShade)
  const L = front.len
  const bandBottom = eave - 2.65
  front.ledge(steel, L / 2, bandBottom + 0.55, L + 0.12, 1.1, 0.22, 0.11)
  front.ledge(bandCream, L / 2, bandBottom + 1.65, L + 0.12, 1.1, 0.22, 0.11)
  front.ledge(steel, L / 2, eave - 0.15, L + 0.16, 0.42, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.08)
  if (!near) return

  const py = bandBottom + 1.65
  for (const frac of [0.12, 0.24, 0.48, 0.6, 0.72, 0.84]) {
    const px = L * frac
    front.face('flat', white, px - 0.36, py - 0.36, 0.72, 0.72, 0.23)
    front.face('flat', glass, px - 0.26, py - 0.26, 0.52, 0.52, 0.245)
  }
  windowPane(front, L * 0.36, py - 0.55, 0.68, 1.1, 1, 0.23, white)

  windowPane(front, L * 0.34, floor + 2.85, 1.48, 1.45, 2, 0.06, white)
  windowPane(front, L * 0.64, floor + 2.85, 1.48, 1.45, 2, 0.06, white)

  front.face('flat', white, L * 0.12, floor, 2.85, 2.22, 0.05)
  for (let i = 0; i < 4; i++) {
    front.face('flat', glass, L * 0.12 + 0.22 + i * 0.64, floor + 1.62, 0.52, 0.42, 0.065)
  }
  windowPane(front, L * 0.49, floor + 0.92, 1.15, 1.05, 2, 0.06, white)
}

function buildSkyOchreBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing facade chord spanning the stepped front e1..e11: p[1] -> p[12]
  // Looking east: u=0 is north/left, u=L is south/right
  const front = new Wall(b, ...p[1], ...p[12])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sky = 0x669cc2
  const skyShade = 0x4f80a3
  const ochre = 0xd4b278
  const sage = 0x8ea69a
  const white = 0xf2f4f5
  const darkGarage = 0x1f282e

  shell(b, parts, p, lo, eave, sky, skyShade)
  const L = front.len
  const bayH = eave - (floor + 2.45)
  front.ledge(ochre, L * 0.46, floor + 2.45 + bayH / 2, L * 0.38, bayH, 1.6, 0.8)
  front.ledge(skyShade, L / 2, eave + 0.08, L + 0.14, 0.18, 0.3, 0.15)
  lot.top = Math.max(lot.top, eave + 0.18)
  if (!near) return

  windowPane(front, L * 0.46, floor + 2.95, L * 0.3, 1.95, 3, 1.62, white)
  windowPane(front, L * 0.39, floor + 0.65, 1.85, 1.5, 2, 0.72, white)
  front.face('flat', sage, L * 0.52, floor, 0.96, 2.22, 0.7)
  front.face('flat', 0x35474f, L * 0.54, floor + 0.35, 0.22, 1.6, 0.72)
  front.face('flat', darkGarage, L * 0.66, floor, 2.95, 2.15, 0.55)
  for (let i = 0; i < 3; i++) {
    front.face('flat', 0x5c7382, L * 0.68 + i * 0.85, floor + 1.65, 0.68, 0.34, 0.57)
  }
}

function buildPinkBrick(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e2 (p[2]->p[3], len 6.24)
  // Looking west: u=0 is south/left, u=L is north/right
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const pink = 0xe3cfd4
  const pinkShade = 0xcbb5bb
  const oxblood = 0x8c3035
  const brick = 0x7c4541
  const brickDark = 0x61322e
  const white = 0xf2f0ee
  const darkRecess = 0x1b1817

  shell(b, parts, p, lo, eave, pink, pinkShade)
  const L = front.len
  const split = floor + 2.65
  front.face('flat', brick, 0, lo, L, split - lo, 0.03)
  front.ledge(oxblood, L / 2, split + 0.09, L + 0.1, 0.18, 0.22, 0.11)
  front.ledge(oxblood, L / 2, eave - 0.06, L + 0.12, 0.2, 0.24, 0.12)
  front.face('flat', oxblood, 0, split, 0.18, eave - split, 0.05)
  front.face('flat', oxblood, L - 0.18, split, 0.18, eave - split, 0.05)
  lot.top = Math.max(lot.top, eave + 0.06)
  if (!near) return

  for (let u = 0.55; u < L - 0.35; u += 0.5) {
    front.face('flat', pinkShade, u, split + 0.18, 0.03, eave - split - 0.3, 0.025)
  }
  front.face('flat', oxblood, L * 0.22 - 0.14, split + 0.48, L * 0.56 + 0.28, 1.98, 0.04)
  windowPane(front, L * 0.5, split + 0.62, L * 0.52, 1.7, 2, 0.06, white)

  for (let y = floor + 0.35; y < split - 0.08; y += 0.36) {
    front.face('flat', brickDark, 0, y, L, 0.035, 0.038)
  }
  windowPane(front, L * 0.52, floor + 0.42, 1.55, 1.65, 3, 0.06, 0x2a2423)
  front.face('flat', darkRecess, L * 0.08, floor, 0.88, 2.02, 0.05)
}

function buildOliveStair(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e0 (south/left, protruding) & e2 (north/right, recessed)
  const left = new Wall(b, ...p[0], ...p[1])
  const right = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(left, left.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const olive = 0x666356
  const shade = 0x514e44
  const white = 0xedece8
  const garageTan = 0xb8a894
  const darkRecess = 0x1e1d1a

  shell(b, parts, p, lo, eave, olive, shade)
  left.ledge(shade, left.len / 2, eave + 0.14, left.len + 0.14, 0.32, 0.28, 0.14)
  right.ledge(shade, right.len / 2, eave - 0.08, right.len + 0.14, 0.2, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.3)
  if (!near) return

  // Left (south) bay: wide white-trimmed 3-pane upper window + tan horizontal-glass garage door
  windowPane(left, left.len * 0.5, floor + 2.95, 2.15, 1.55, 3, 0.06, white)
  left.face('flat', garageTan, left.len * 0.14, floor, 2.45, 2.18, 0.05)
  for (let i = 0; i < 4; i++) {
    left.face('flat', darkRecess, left.len * 0.14 + 0.18 + i * 0.55, floor + 1.48, 0.45, 0.28, 0.064)
  }

  // Right (north) bay: dark barred entry recess + wide right sliding window + stair wing wall
  right.face('flat', darkRecess, right.len * 0.06, floor + 2.85, 0.96, 1.75, 0.05)
  windowPane(right, right.len * 0.58, floor + 2.75, 1.95, 1.52, 2, 0.06, white)
  right.ledge(olive, right.len * 0.88, floor + 0.9, 0.34, 1.9, 1.45, 0.72)
  right.ledge(olive, right.len * 0.54, floor + 0.9, 0.34, 1.9, 1.45, 0.72)
  for (let s = 0; s < 5; s++) {
    right.face('flat', shade, right.len * 0.56, floor + s * 0.34, right.len * 0.3, 0.3, 1.38 - s * 0.2)
  }
}

function buildTaupeTwin(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing facade: e10 (p[10]->p[11], len 7.60)
  // Looking south: u=0 is east/left, u=L is west/right
  const front = new Wall(b, ...p[10], ...p[11])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0x7b6a64
  const shade = 0x62544f
  const white = 0xf2f0ee
  const darkEntry = 0x1e1a18

  shell(b, parts, p, lo, eave, taupe, shade)
  const L = front.len
  front.ledge(white, L / 2, eave + 0.06, L + 0.16, 0.18, 0.28, 0.14)
  lot.top = Math.max(lot.top, eave + 0.15)
  if (!near) return

  // Left half: wide white-trimmed 3-part upper window with box sill + white garage door below
  windowPane(front, L * 0.28, floor + 2.95, 2.55, 1.82, 3, 0.06, white)
  front.ledge(white, L * 0.28, floor + 2.86, 2.68, 0.18, 0.28, 0.14)
  front.face('flat', white, L * 0.08, floor, 2.85, 2.22, 0.05)

  // Right half: white-trimmed 2-pane upper window with sill shelf + dark recessed entry below
  windowPane(front, L * 0.74, floor + 3.05, 1.65, 1.5, 2, 0.06, white)
  front.ledge(white, L * 0.74, floor + 2.96, 1.78, 0.18, 0.28, 0.14)
  front.face('flat', white, L * 0.59, floor, 1.82, 2.28, 0.04)
  front.face('flat', darkEntry, L * 0.61, floor, 1.5, 2.15, 0.058)
}

function buildCreamMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e8 (p[8]->p[9], len 7.34)
  // Looking west: u=0 is south/left, u=L is north/right
  const front = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xebeae3
  const shade = 0xcfcfc8
  const mansard = 0x3a322d
  const bandGrey = 0x7a8086
  const white = 0xf4f4f2
  const darkLeaf = 0x263a24

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  // Shingle mansard parapet band across left/main section + lower right band
  front.ledge(mansard, L * 0.29, eave + 0.34, L * 0.58, 0.92, 0.34, 0.17)
  front.ledge(mansard, L * 0.79, eave + 0.08, L * 0.42, 0.5, 0.3, 0.15)
  front.ledge(bandGrey, L / 2, eave - 0.16, L + 0.1, 0.16, 0.2, 0.1)
  lot.top = Math.max(lot.top, eave + 0.8)
  if (!near) return

  // Left half: louvered tall window with slim dark wrought-iron balconet + cream horizontal-glass garage
  windowPane(front, L * 0.29, floor + 2.75, 1.95, 1.85, 2, 0.06, 0x3f4348)
  front.face('flat', 0x35373a, L * 0.14, floor + 3.25, 2.25, 0.06, 0.22)
  front.face('flat', 0x35373a, L * 0.14, floor + 2.68, 2.25, 0.06, 0.22)
  for (let i = 0; i <= 6; i++) {
    front.face('flat', 0x35373a, L * 0.14 + i * 0.365, floor + 2.68, 0.045, 0.62, 0.22)
  }
  front.face('flat', white, L * 0.1, floor, 2.55, 2.18, 0.045)
  front.face('flat', 0x2f3338, L * 0.14, floor + 1.56, 2.32, 0.32, 0.062)

  // Right half: white-trimmed louvered 2-pane window + low hedge at sidewalk
  windowPane(front, L * 0.78, floor + 2.95, 1.55, 1.48, 2, 0.06, 0x3f4348)
  for (const [u, y, r] of [
    [L * 0.64, floor + 0.7, 1.25],
    [L * 0.78, floor + 0.82, 1.38],
    [L * 0.9, floor + 0.68, 1.15],
  ] as [number, number, number][]) {
    b.solid('crown', darkLeaf, ...front.pt(u, y, 0.35), r * 1.1, r * 0.85, r * 0.7)
  }
}

function buildTealNavy(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing facade: e0 (p[0]->p[1], len 15.20)
  // Looking south: u=0 is east/left, u=L is west/right
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const teal = 0x287c7f
  const tealShade = 0x1e6063
  const navy = 0x163240
  const roofChar = 0x1c2228
  const white = 0xf2f4f5
  const darkLeaf = 0x1e2b1d

  shell(b, parts, p, lo, eave, teal, tealShade)
  const L = front.len
  // Dark shingle roof edge across full width + full-height teal chimney tower at far right (west) edge
  front.ledge(roofChar, L * 0.46, eave + 0.25, L * 0.94, 0.75, 0.42, 0.14)
  front.ledge(teal, L * 0.96, lo + (eave + 1.05 - lo) / 2, 1.05, eave + 1.05 - lo, 0.68, 0.34)
  front.ledge(white, L * 0.96, eave + 1.1, 1.16, 0.14, 0.74, 0.37)
  lot.top = Math.max(lot.top, eave + 1.17)
  if (!near) return

  // Left/east 2/3: dark navy upper siding band with 2 white-trimmed square windows
  front.face('flat', navy, 0, floor + 2.55, L * 0.6, eave - (floor + 2.55), 0.03)
  windowPane(front, L * 0.14, floor + 2.95, 1.48, 1.55, 2, 0.06, white)
  windowPane(front, L * 0.42, floor + 2.95, 1.48, 1.55, 2, 0.06, white)

  // Two matching white horizontal-glass garage doors on lower left teal wall
  for (const frac of [0.06, 0.33]) {
    front.face('flat', white, L * frac, floor, 2.75, 2.18, 0.045)
    for (const gy of [floor + 0.42, floor + 0.88, floor + 1.34, floor + 1.78]) {
      front.face('flat', tealShade, L * frac + 0.16, gy, 2.43, 0.22, 0.06)
    }
  }

  // Right/west 1/3: wide white-trimmed 3-part upper window + horizontal 3-pane lower window behind hedge
  windowPane(front, L * 0.76, floor + 2.95, 2.55, 1.65, 3, 0.06, white)
  windowPane(front, L * 0.8, floor + 1.15, 2.75, 0.85, 3, 0.06, white)
  for (const [u, r] of [
    [L * 0.64, 0.88],
    [L * 0.76, 0.92],
    [L * 0.87, 0.86],
  ] as [number, number][]) {
    b.solid('crown', darkLeaf, ...front.pt(u, floor + 0.45, 0.35), r * 1.4, r * 0.75, r * 0.7)
  }
}

export function sunsetBatch03002(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === yellowPorthole) buildYellowPorthole(b, lot, parts, near)
  else if (lot.id === skyOchreBay) buildSkyOchreBay(b, lot, parts, near)
  else if (lot.id === pinkBrick) buildPinkBrick(b, lot, parts, near)
  else if (lot.id === oliveStair) buildOliveStair(b, lot, parts, near)
  else if (lot.id === taupeTwin) buildTaupeTwin(b, lot, parts, near)
  else if (lot.id === creamMansard) buildCreamMansard(b, lot, parts, near)
  else if (lot.id === tealNavy) buildTealNavy(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
