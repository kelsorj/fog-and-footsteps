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
const slateCrimson = '0087571'
const peachGable = '0093041'
const blueDuplex = '0098753'
const tanCorner = '0098932'
const blushQuoin = '0115466'
const greyDiamond = '0121210'
const yellowPortholeNorth = '0123932'
const greigeBay = '0125234'
const tanRedBelt = '0126265'
const charcoalGable = '0127299'
const terracottaGable = '0128599'
const whiteMansardPenthouse = '0128826'
const periwinkleDeco = '0128880'
const creamGableRow = '0129135'
const butterSiding = '0129141'
const whiteShingleMansard = '0130273'
const navyGableRow = '0130440'
const sageGreyDeco = '0130768'
const whiteBlackMansard = '0132665'
const slateMansardRow = '0133608'
const paleSageRedDoor = '0136907'
const salmonMansard = '0137125'
const sageTudorGable = '0137386'
const beigeXBalcony = '0137983'
const sagePolyBay = '0139934'
const seafoamShutterBay = '0141601'
const charcoalModernRow = '0145128'
const blueOctagonGable = '0152513'
const butterTwinGable = '0152700'
const greigeMansardArch = '0153231'
const sageDiamondRed = '0154516'

const lots = new Map<string, LotMeta>([
  [yellowPorthole, { anchor: -9341.45, count: 12, base: 7.34, top: 17.6 }],
  [skyOchreBay, { anchor: -9354.77, count: 14, base: 7.36, top: 15.46 }],
  [pinkBrick, { anchor: -9325.45, count: 4, base: 7.81, top: 14.09 }],
  [oliveStair, { anchor: -9303.47, count: 14, base: 7.92, top: 13.88 }],
  [taupeTwin, { anchor: -9329.24, count: 12, base: 8.59, top: 14.5 }],
  [creamMansard, { anchor: -9314.06, count: 12, base: 7.78, top: 13.55 }],
  [tealNavy, { anchor: -9328.58, count: 4, base: 7.84, top: 13.87 }],
  [slateCrimson, { anchor: -9363.79, count: 6, base: 7.51, top: 13.43 }],
  [peachGable, { anchor: -9300.57, count: 7, base: 7.8, top: 13.88 }],
  [blueDuplex, { anchor: -9363.22, count: 4, base: 7.5, top: 16.09 }],
  [tanCorner, { anchor: -9378.58, count: 4, base: 7.46, top: 16 }],
  [blushQuoin, { anchor: -9317.6, count: 10, base: 8.33, top: 14.57 }],
  [greyDiamond, { anchor: -9309.8, count: 10, base: 8.34, top: 14.28 }],
  [yellowPortholeNorth, { anchor: -9348.87, count: 4, base: 7.48, top: 17 }],
  [greigeBay, { anchor: -9349.75, count: 4, base: 7.48, top: 13.43 }],
  [tanRedBelt, { anchor: -9289.09, count: 4, base: 10.41, top: 16.54 }],
  [charcoalGable, { anchor: -9359.23, count: 4, base: 7.44, top: 16 }],
  [terracottaGable, { anchor: -9360.62, count: 8, base: 7.45, top: 16.08 }],
  [whiteMansardPenthouse, { anchor: -9362.78, count: 4, base: 7.51, top: 16.48 }],
  [periwinkleDeco, { anchor: -9293.93, count: 9, base: 9.82, top: 16.34 }],
  [creamGableRow, { anchor: -9362.99, count: 4, base: 7.44, top: 15.96 }],
  [butterSiding, { anchor: -9293.97, count: 9, base: 9.62, top: 15.88 }],
  [whiteShingleMansard, { anchor: -9309.56, count: 6, base: 9.02, top: 15.19 }],
  [navyGableRow, { anchor: -9364.64, count: 4, base: 7.49, top: 16.05 }],
  [sageGreyDeco, { anchor: -9306.82, count: 6, base: 8.31, top: 14.33 }],
  [whiteBlackMansard, { anchor: -9363.8, count: 4, base: 7.45, top: 16 }],
  [slateMansardRow, { anchor: -9359.8, count: 4, base: 7.42, top: 16.06 }],
  [paleSageRedDoor, { anchor: -9307.17, count: 4, base: 9.46, top: 18.58 }],
  [salmonMansard, { anchor: -9365.56, count: 8, base: 7.47, top: 13.97 }],
  [sageTudorGable, { anchor: -9307.15, count: 6, base: 8.31, top: 14.15 }],
  [beigeXBalcony, { anchor: -9308.78, count: 4, base: 9.23, top: 15.41 }],
  [sagePolyBay, { anchor: -9321.59, count: 4, base: 8.37, top: 17.45 }],
  [seafoamShutterBay, { anchor: -9353.01, count: 4, base: 7.47, top: 13.47 }],
  [charcoalModernRow, { anchor: -9351.29, count: 4, base: 7.55, top: 13.29 }],
  [blueOctagonGable, { anchor: -9314.81, count: 6, base: 8.38, top: 14.33 }],
  [butterTwinGable, { anchor: -9303.82, count: 4, base: 10.03, top: 15.88 }],
  [greigeMansardArch, { anchor: -9299.09, count: 6, base: 8.21, top: 16.11 }],
  [sageDiamondRed, { anchor: -9313.98, count: 6, base: 8.37, top: 14.22 }],
])

export const sunsetBatch03002Site = (id: string) => lots.has(id)

function buildYellowPorthole(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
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

  windowPane(left, left.len * 0.5, floor + 2.95, 2.15, 1.55, 3, 0.06, white)
  left.face('flat', garageTan, left.len * 0.14, floor, 2.45, 2.18, 0.05)
  for (let i = 0; i < 4; i++) {
    left.face('flat', darkRecess, left.len * 0.14 + 0.18 + i * 0.55, floor + 1.48, 0.45, 0.28, 0.064)
  }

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

  windowPane(front, L * 0.28, floor + 2.95, 2.55, 1.82, 3, 0.06, white)
  front.ledge(white, L * 0.28, floor + 2.86, 2.68, 0.18, 0.28, 0.14)
  front.face('flat', white, L * 0.08, floor, 2.85, 2.22, 0.05)

  windowPane(front, L * 0.74, floor + 3.05, 1.65, 1.5, 2, 0.06, white)
  front.ledge(white, L * 0.74, floor + 2.96, 1.78, 0.18, 0.28, 0.14)
  front.face('flat', white, L * 0.59, floor, 1.82, 2.28, 0.04)
  front.face('flat', darkEntry, L * 0.61, floor, 1.5, 2.15, 0.058)
}

function buildCreamMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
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
  front.ledge(mansard, L * 0.29, eave + 0.34, L * 0.58, 0.92, 0.34, 0.17)
  front.ledge(mansard, L * 0.79, eave + 0.08, L * 0.42, 0.5, 0.3, 0.15)
  front.ledge(bandGrey, L / 2, eave - 0.16, L + 0.1, 0.16, 0.2, 0.1)
  lot.top = Math.max(lot.top, eave + 0.8)
  if (!near) return

  windowPane(front, L * 0.29, floor + 2.75, 1.95, 1.85, 2, 0.06, 0x3f4348)
  front.face('flat', 0x35373a, L * 0.14, floor + 3.25, 2.25, 0.06, 0.22)
  front.face('flat', 0x35373a, L * 0.14, floor + 2.68, 2.25, 0.06, 0.22)
  for (let i = 0; i <= 6; i++) {
    front.face('flat', 0x35373a, L * 0.14 + i * 0.365, floor + 2.68, 0.045, 0.62, 0.22)
  }
  front.face('flat', white, L * 0.1, floor, 2.55, 2.18, 0.045)
  front.face('flat', 0x2f3338, L * 0.14, floor + 1.56, 2.32, 0.32, 0.062)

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
  front.ledge(roofChar, L * 0.46, eave + 0.25, L * 0.94, 0.75, 0.42, 0.14)
  front.ledge(teal, L * 0.96, lo + (eave + 1.05 - lo) / 2, 1.05, eave + 1.05 - lo, 0.68, 0.34)
  front.ledge(white, L * 0.96, eave + 1.1, 1.16, 0.14, 0.74, 0.37)
  lot.top = Math.max(lot.top, eave + 1.17)
  if (!near) return

  front.face('flat', navy, 0, floor + 2.55, L * 0.6, eave - (floor + 2.55), 0.03)
  windowPane(front, L * 0.14, floor + 2.95, 1.48, 1.55, 2, 0.06, white)
  windowPane(front, L * 0.42, floor + 2.95, 1.48, 1.55, 2, 0.06, white)

  for (const frac of [0.06, 0.33]) {
    front.face('flat', white, L * frac, floor, 2.75, 2.18, 0.045)
    for (const gy of [floor + 0.42, floor + 0.88, floor + 1.34, floor + 1.78]) {
      front.face('flat', tealShade, L * frac + 0.16, gy, 2.43, 0.22, 0.06)
    }
  }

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

function buildSlateCrimson(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e0 (p[0]->p[1], len 7.83)
  // Looking east: u=0 is north/left, u=L is south/right
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x5c6d82
  const slateShade = 0x465566
  const crimson = 0x7c2d30
  const roofChar = 0x3b3536
  const white = 0xf0f2f4
  const darkRecess = 0x181c20

  shell(b, parts, p, lo, eave, slate, slateShade)
  const L = front.len
  // Dark shingle roof edge + tall crimson chimney stack at center + projecting crimson upper box bay on right
  front.ledge(roofChar, L / 2, eave + 0.32, L + 0.14, 0.72, 0.48, 0.14)
  front.ledge(crimson, L * 0.46, eave + 0.62, 1.15, 1.45, 0.68, 0.34)
  const bayH = eave - (floor + 2.45)
  front.ledge(crimson, L * 0.73, floor + 2.45 + bayH / 2, L * 0.46, bayH, 0.62, 0.31)
  lot.top = Math.max(lot.top, eave + 1.35)
  if (!near) return

  // Left half: wide white-trimmed 3-part upper window over dark garage opening
  windowPane(front, L * 0.25, floor + 2.85, 2.15, 1.65, 3, 0.06, white)
  front.face('flat', darkRecess, L * 0.07, floor, 2.85, 2.18, 0.05)

  // Right half: white-trimmed 3-pane upper window on projecting crimson bay + dark recessed entry below
  windowPane(front, L * 0.73, floor + 3.05, 2.35, 1.35, 3, 0.64, white)
  front.face('flat', darkRecess, L * 0.6, floor, 1.55, 2.25, 0.05)
}

function buildPeachGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e0 (p[0]->p[1], len 4.69)
  // Looking west: u=0 is south/left, u=L is north/right
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const peach = 0xcdb9ad
  const shade = 0xb39f93
  const white = 0xf0eee9
  const darkEntry = 0x2a2320

  shell(b, parts, p, lo, eave, peach, shade)
  const L = front.len
  // Projecting front gable over left/center garage + chimney stack on right shoulder
  const bayH = eave - (floor + 2.45)
  front.ledge(peach, L * 0.5, floor + 2.45 + bayH / 2, L + 0.12, bayH, 0.62, 0.31)
  front.ledge(peach, L * 0.5, eave + 0.3, L * 0.92, 0.6, 0.62, 0.31)
  front.ledge(peach, L * 0.5, eave + 0.76, L * 0.58, 0.42, 0.62, 0.31)
  front.ledge(peach, L * 0.5, eave + 1.1, L * 0.24, 0.3, 0.62, 0.31)
  front.ledge(peach, L * 0.88, eave + 0.65, 0.95, 1.45, 0.58, 0.24)
  lot.top = Math.max(lot.top, eave + 1.38)
  if (!near) return

  // Triple white-trimmed upper window + cream horizontal-glass garage door
  windowPane(front, L * 0.48, floor + 2.9, 2.25, 1.65, 3, 0.64, white)
  front.face('flat', white, L * 0.16, floor, 2.65, 2.18, 0.045)
  for (const gy of [floor + 0.46, floor + 0.94, floor + 1.42, floor + 1.88]) {
    front.face('flat', shade, L * 0.16 + 0.14, gy, 2.37, 0.06, 0.06)
  }
  // Right recessed dark arched entry accent
  front.face('flat', darkEntry, L * 0.82, floor + 1.1, 0.68, 1.35, 0.05)
}

function buildBlueDuplex(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway 3-story duplex: e2 (p[2]->p[3], len 7.47)
  // Looking east: u=0 is north/left, u=L is south/right
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x5c738a
  const shade = 0x465b70
  const balcony = 0x3a1c1e
  const white = 0xebeff2
  const darkGarage = 0x2b1517

  shell(b, parts, p, lo, eave, blue, shade)
  const L = front.len
  // Slightly-projecting left corner tower
  front.ledge(blue, L * 0.21, lo + (eave + 0.2 - lo) / 2, L * 0.42, eave + 0.2 - lo, 0.42, 0.21)
  lot.top = Math.max(lot.top, eave + 0.25)
  if (!near) return

  // Left tower: 2 stacked square white-trimmed windows
  windowPane(front, L * 0.21, floor + 2.95, 1.38, 1.35, 2, 0.43, white)
  windowPane(front, L * 0.21, floor + 5.65, 1.38, 1.35, 2, 0.43, white)

  // Right bay: 2 stacked slatted dark balconies & wide sliding doors
  for (const by of [floor + 2.85, floor + 5.55]) {
    windowPane(front, L * 0.72, by + 0.12, 2.35, 1.85, 2, 0.06, white)
    front.ledge(balcony, L * 0.72, by, 2.75, 0.18, 0.85, 0.42)
    front.ledge(balcony, L * 0.72, by + 0.92, 2.75, 0.08, 0.08, 0.82)
    for (let i = 0; i <= 6; i++) {
      front.face('flat', balcony, L * 0.72 - 1.32 + i * 0.44, by + 0.08, 0.06, 0.84, 0.82)
    }
  }

  // Ground floor: twin dark maroon garage doors + narrow dark entry
  front.face('flat', darkGarage, L * 0.06, floor, 2.25, 2.15, 0.43)
  front.face('flat', darkGarage, L * 0.44, floor, 2.25, 2.15, 0.05)
  front.face('flat', 0x161c24, L * 0.8, floor, 0.92, 2.15, 0.05)
}

function buildTanCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: e0 (p[0]->p[1], len 7.68) + South-facing side wall: e1 (p[1]->p[2], len 16.06)
  const front = new Wall(b, ...p[0], ...p[1])
  const side = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const tan = 0x9e8c78
  const tanLower = 0xc2a88a
  const shade = 0x7d6d5c
  const balcony = 0x4b3526
  const white = 0xf2f0eb

  shell(b, parts, p, lo, eave, tan, shade)
  const L = front.len
  // Right (south) projecting corner tower
  front.ledge(tan, L * 0.78, lo + (eave + 0.32 - lo) / 2, L * 0.44, eave + 0.32 - lo, 0.42, 0.21)
  lot.top = Math.max(lot.top, eave + 0.35)
  if (!near) return

  // Front lower warm beige band + twin white garage doors (clear of right projecting tower starting at 0.56)
  front.face('flat', tanLower, 0, lo, L, floor - lo + 2.45, 0.03)
  front.face('flat', white, L * 0.03, floor, 1.88, 2.18, 0.05)
  front.face('flat', white, L * 0.3, floor, 1.88, 2.18, 0.05)

  // Front left upper: 2 stacked brown wood-slat balconies & wide sliding windows
  for (const by of [floor + 2.85, floor + 5.55]) {
    windowPane(front, L * 0.28, by + 0.12, 2.35, 1.85, 2, 0.06, white)
    front.ledge(balcony, L * 0.28, by, 2.75, 0.18, 0.85, 0.42)
    front.ledge(balcony, L * 0.28, by + 0.92, 2.75, 0.08, 0.08, 0.82)
    for (let i = 0; i <= 6; i++) {
      front.face('flat', balcony, L * 0.28 - 1.32 + i * 0.44, by + 0.08, 0.06, 0.84, 0.82)
    }
  }
  // Front right projecting corner tower: 2 stacked white-trimmed square windows
  windowPane(front, L * 0.78, floor + 2.95, 1.65, 1.55, 2, 0.43, white)
  windowPane(front, L * 0.78, floor + 5.65, 1.65, 1.55, 2, 0.43, white)

  // South side wall (e1): warm beige stucco with small stacked windows & side entry door
  side.face('flat', tanLower, 0, lo, side.len, eave - lo, 0.03)
  for (const frac of [0.16, 0.44, 0.72]) {
    windowPane(side, side.len * frac, floor + 5.55, 0.92, 1.15, 1, 0.06, white)
    windowPane(side, side.len * frac, floor + 3.05, 0.92, 1.15, 1, 0.06, white)
  }
  side.face('flat', white, side.len * 0.34, floor, 1.15, 2.18, 0.05)
}

function buildBlushQuoin(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: projecting center bay e6 (p[6]->p[7], len 5.79) + recessed right wing e8 (p[8]->p[9], len 1.85)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[6], ...p[7])
  const rightWing = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blush = 0xd6c4ba
  const shade = 0xbfa99e
  const roof = 0x5c5b56
  const white = 0xe8e5e0
  const garageGrey = 0x9aa0a6
  const darkGlass = 0x26292e
  const iron = 0x2f2d2c

  shell(b, parts, p, lo, eave, blush, shade)
  const L = front.len
  // Stepped hipped grey roof cap over projecting center bay
  front.ledge(roof, L / 2, eave + 0.16, L + 0.2, 0.34, 0.36, 0.14)
  front.ledge(roof, L / 2, eave + 0.46, L * 0.68, 0.28, 0.34, 0.12)
  rightWing.ledge(shade, rightWing.len / 2, eave - 0.08, rightWing.len + 0.12, 0.18, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.65)
  if (!near) return

  // Rusticated corner quoins on upper center bay
  for (let y = floor + 2.65; y < eave - 0.25; y += 0.48) {
    front.face('flat', shade, 0.08, y, 0.36, 0.28, 0.04)
    front.face('flat', shade, L - 0.44, y, 0.36, 0.28, 0.04)
  }
  // Centered tall dark-framed upper window + wrought-iron balconet rails
  windowPane(front, L * 0.5, floor + 2.85, 2.08, 1.98, 2, 0.06, darkGlass)
  front.face('flat', iron, L * 0.5 - 1.32, floor + 3.52, 2.64, 0.06, 0.22)
  front.face('flat', iron, L * 0.5 - 1.32, floor + 2.8, 2.64, 0.06, 0.22)
  for (let i = 0; i <= 7; i++) {
    front.face('flat', iron, L * 0.5 - 1.3 + i * 0.37, floor + 2.8, 0.045, 0.76, 0.22)
  }
  // Ground floor centered grey/white horizontal-pane garage door
  front.face('flat', garageGrey, L * 0.28, floor, 2.55, 2.18, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', white, L * 0.28 + 0.12, gy, 2.31, 0.06, 0.06)
  }
  front.face('flat', darkGlass, L * 0.28 + 0.35, floor + 0.12, 0.32, 0.18, 0.062)
  front.face('flat', darkGlass, L * 0.28 + 1.88, floor + 0.12, 0.32, 0.18, 0.062)

  // Right recessed wing: narrow upper window + stepped concrete stair wall
  windowPane(rightWing, rightWing.len * 0.5, floor + 2.95, 0.95, 1.35, 1, 0.06, darkGlass)
  rightWing.ledge(blush, rightWing.len * 0.84, floor + 0.85, 0.32, 1.75, 1.35, 0.67)
  rightWing.ledge(blush, rightWing.len * 0.5, floor + 0.65, rightWing.len * 0.92, 1.35, 1.15, 0.57)
}

function buildGreyDiamond(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: projecting center bay e7 (p[7]->p[8], len 5.42) + recessed right wing e9 (p[9]->p[0], len 2.16)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[7], ...p[8])
  const rightWing = new Wall(b, ...p[9], ...p[0])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const grey = 0xa9aba6
  const shade = 0x8f928d
  const white = 0xedece8
  const garageGrey = 0x7c7f7c
  const darkGlass = 0x25282c

  shell(b, parts, p, lo, eave, grey, shade)
  const L = front.len
  front.ledge(white, L / 2, eave - 0.06, L + 0.14, 0.18, 0.24, 0.12)
  // Right vertical projecting strip on center bay carrying diamond ornament
  const stripH = eave - (floor + 2.45)
  front.ledge(grey, L * 0.84, floor + 2.45 + stripH / 2, 1.25, stripH, 0.38, 0.19)
  lot.top = Math.max(lot.top, eave + 0.12)
  if (!near) return

  // Wide 3-part white-trimmed upper window + horizontal louver vent above
  windowPane(front, L * 0.38, floor + 2.85, 2.38, 1.62, 3, 0.06, white)
  front.face('flat', darkGlass, L * 0.38 - 0.48, floor + 4.65, 0.96, 0.26, 0.05)
  // Diamond ornament & 3 small white slats on right projecting strip (out > 0.38)
  front.face('flat', white, L * 0.84 - 0.26, floor + 4.18, 0.52, 0.52, 0.4)
  front.face('flat', shade, L * 0.84 - 0.16, floor + 4.28, 0.32, 0.32, 0.415)
  for (const dx of [-0.14, 0, 0.14]) {
    front.face('flat', white, L * 0.84 + dx - 0.035, floor + 3.45, 0.07, 0.32, 0.4)
  }
  // Ground floor horizontal-pane grey garage door
  front.face('flat', white, L * 0.12, floor, 2.42, 2.15, 0.045)
  front.face('flat', garageGrey, L * 0.12 + 0.12, floor + 0.08, 2.18, 1.98, 0.058)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', white, L * 0.12 + 0.14, gy, 2.14, 0.06, 0.068)
  }

  // Right recessed wing: stacked white-trimmed windows + solid stepped concrete stair wall
  windowPane(rightWing, rightWing.len * 0.46, floor + 4.45, 1.12, 1.15, 1, 0.06, white)
  windowPane(rightWing, rightWing.len * 0.46, floor + 2.75, 1.12, 1.18, 1, 0.06, white)
  rightWing.ledge(grey, rightWing.len * 0.58, floor + 0.72, rightWing.len * 0.95, 1.45, 1.35, 0.67)
}

function buildYellowPortholeNorth(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing long facade e1 (p[1]->p[2], len 12.96) + West-facing corner wall e2 (p[2]->p[3], len 7.96)
  const front = new Wall(b, ...p[1], ...p[2])
  const west = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const yellow = 0xdcb816
  const yellowShade = 0xc2a010
  const steel = 0x45525e
  const bandCream = 0xd2cfb4
  const navy = 0x1d3448
  const white = 0xebeef0
  const glass = 0x22303c

  shell(b, parts, p, lo, eave, yellow, yellowShade)
  const L = front.len
  const bandBottom = eave - 2.65
  // North facade striped upper bands + projecting right (west) navy corner tower
  front.ledge(steel, L * 0.37, bandBottom + 0.55, L * 0.74, 1.1, 0.22, 0.11)
  front.ledge(bandCream, L * 0.37, bandBottom + 1.65, L * 0.74, 1.1, 0.22, 0.11)
  front.ledge(steel, L * 0.37, eave - 0.15, L * 0.74, 0.42, 0.26, 0.13)
  const towerH = eave - (floor + 2.55)
  front.ledge(navy, L * 0.86, floor + 2.55 + towerH / 2, L * 0.28, towerH, 0.56, 0.28)
  front.ledge(white, L * 0.86, eave + 0.08, L * 0.3, 0.18, 0.64, 0.32)

  // Wrap west corner wall (e2): navy tower on left (u=0..0.48), striped bands on right (u=0.48..1.0)
  const W = west.len
  west.ledge(navy, W * 0.24, floor + 2.55 + towerH / 2, W * 0.48, towerH, 0.36, 0.18)
  west.ledge(steel, W * 0.74, bandBottom + 0.55, W * 0.52, 1.1, 0.2, 0.1)
  west.ledge(bandCream, W * 0.74, bandBottom + 1.65, W * 0.52, 1.1, 0.2, 0.1)
  west.ledge(steel, W * 0.74, eave - 0.15, W * 0.52, 0.42, 0.22, 0.11)
  lot.top = Math.max(lot.top, eave + 0.18)
  if (!near) return

  // Portholes on north facade cream stripe (out > 0.22 to clear bandCream ledge)
  const py = bandBottom + 1.65
  for (const frac of [0.12, 0.24, 0.44, 0.54, 0.64]) {
    const px = L * frac
    front.face('flat', white, px - 0.36, py - 0.36, 0.72, 0.72, 0.23)
    front.face('flat', glass, px - 0.26, py - 0.26, 0.52, 0.52, 0.245)
  }
  windowPane(front, L * 0.34, py - 0.55, 0.68, 1.1, 1, 0.23, white)
  // Second floor yellow wall windows
  windowPane(front, L * 0.28, floor + 3.85, 1.62, 1.65, 2, 0.06, white)
  windowPane(front, L * 0.5, floor + 3.85, 1.62, 1.65, 2, 0.06, white)
  // Ground floor garage + windows
  front.face('flat', white, L * 0.06, floor, 2.85, 2.22, 0.05)
  for (let i = 0; i < 4; i++) {
    front.face('flat', glass, L * 0.06 + 0.22 + i * 0.64, floor + 1.62, 0.52, 0.42, 0.065)
  }
  windowPane(front, L * 0.36, floor + 0.92, 1.15, 1.05, 2, 0.06, white)
  windowPane(front, L * 0.58, floor + 1.45, 0.72, 0.52, 1, 0.06, white)
  // Corner tower windows (out > 0.56)
  windowPane(front, L * 0.86, floor + 6.05, 1.5, 1.5, 2, 0.58, white)
  windowPane(front, L * 0.86, floor + 3.35, 1.5, 1.65, 2, 0.58, white)

  // West corner return windows & entry door
  windowPane(west, W * 0.24, floor + 5.65, 1.35, 1.45, 2, 0.38, white)
  windowPane(west, W * 0.24, floor + 2.95, 1.35, 1.45, 2, 0.38, white)
  windowPane(west, W * 0.68, floor + 3.05, 1.42, 1.4, 2, 0.06, white)
  west.face('flat', glass, W * 0.64, floor, 0.96, 2.18, 0.05)
}

function buildGreigeBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: e2 (p[2]->p[3], len 7.62)
  // Looking east: u=0 is left (north, touching 0123932), u=L is right (south)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const greige = 0xcdc6ba
  const shade = 0xb4ada2
  const trimDark = 0x3b332d
  const white = 0xeeece8
  const darkGarage = 0x26211e

  shell(b, parts, p, lo, eave, greige, shade)
  const L = front.len
  // Dark brown roof fascia trim
  front.ledge(trimDark, L / 2, eave + 0.06, L + 0.16, 0.32, 0.38, 0.19)
  // Left projecting upper box bay
  const bayH = eave - (floor + 2.45)
  front.ledge(greige, L * 0.24, floor + 2.45 + bayH / 2, L * 0.44, bayH, 0.64, 0.32)
  lot.top = Math.max(lot.top, eave + 0.22)
  if (!near) return

  // Left projecting bay upper 2-pane window (out > 0.64) + dark recessed entry door below
  windowPane(front, L * 0.24, floor + 2.95, 1.48, 1.62, 2, 0.66, white)
  front.face('flat', darkGarage, L * 0.1, floor, 1.18, 2.15, 0.05)

  // Right wide 3-part white-trimmed upper window + dark brown garage door below
  windowPane(front, L * 0.72, floor + 2.85, 2.55, 1.85, 3, 0.06, white)
  front.face('flat', darkGarage, L * 0.54, floor, 2.75, 2.15, 0.05)
}

function buildTanRedBelt(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing corner front e0 (p[0]->p[1], len 7.76) + North-facing side wall e1 (p[1]->p[2], len 12.86)
  // Looking west on e0: u=0 is left (south), u=L is right (north corner)
  const front = new Wall(b, ...p[0], ...p[1])
  const side = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const tan = 0xa0917e
  const shade = 0x877968
  const redBelt = 0x7c463e
  const roofDark = 0x45403c
  const white = 0xebebe6
  const darkRecess = 0x1e1a18

  shell(b, parts, p, lo, eave, tan, shade)
  const L = front.len
  // Dark roof overhang + chimney stack + projecting upper left bay
  front.ledge(roofDark, L / 2, eave + 0.14, L + 0.18, 0.34, 0.4, 0.18)
  front.ledge(tan, L * 0.46, eave + 0.52, 0.95, 1.05, 0.55, 0.25)
  const bayH = eave - (floor + 2.45)
  front.ledge(tan, L * 0.24, floor + 2.45 + bayH / 2, L * 0.42, bayH, 0.52, 0.26)
  // Reddish-brown horizontal belt course wrapping front & north side wall
  front.ledge(redBelt, L / 2, floor + 2.45, L + 0.14, 0.28, 0.22, 0.11)
  side.ledge(roofDark, side.len / 2, eave + 0.14, side.len + 0.16, 0.34, 0.36, 0.16)
  side.ledge(redBelt, side.len / 2, floor + 2.45, side.len + 0.12, 0.28, 0.22, 0.11)
  lot.top = Math.max(lot.top, eave + 1.05)
  if (!near) return

  // Front left upper 2-pane window (out > 0.52) + dark recessed garage below
  windowPane(front, L * 0.24, floor + 2.95, 1.55, 1.6, 2, 0.54, white)
  front.face('flat', darkRecess, L * 0.08, floor, 2.35, 2.15, 0.05)
  // Front right wide 3-part upper window + horizontal lower window
  windowPane(front, L * 0.72, floor + 2.9, 2.45, 1.65, 3, 0.06, white)
  windowPane(front, L * 0.72, floor + 1.15, 1.55, 0.85, 2, 0.06, white)

  // North side wall small stacked windows
  for (const frac of [0.22, 0.58]) {
    windowPane(side, side.len * frac, floor + 3.15, 1.05, 1.25, 1, 0.06, white)
  }
}

function buildCharcoalGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e2 (p[2]->p[3], len 7.82)
  // Looking east: u=0 is left (north), u=L is right (south)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const charcoal = 0x202226
  const shade = 0x16181c
  const white = 0xdfe3e6
  const garageLight = 0x9aa3ab
  const darkEntry = 0x111214

  shell(b, parts, p, lo, eave, charcoal, shade)
  const L = front.len
  // Right peaked gable steps above eave
  front.ledge(charcoal, L * 0.76, eave + 0.34, L * 0.46, 0.68, 0.34, 0.17)
  front.ledge(charcoal, L * 0.76, eave + 0.82, L * 0.3, 0.44, 0.34, 0.17)
  front.ledge(charcoal, L * 0.76, eave + 1.18, L * 0.14, 0.32, 0.34, 0.17)
  front.ledge(white, L * 0.26, floor + 2.45, L * 0.48, 0.12, 0.2, 0.1)
  lot.top = Math.max(lot.top, eave + 1.38)
  if (!near) return

  // Left half: two stacked square white-trimmed windows + wide light-grey garage door with white surround
  windowPane(front, L * 0.26, floor + 5.75, 1.48, 1.35, 2, 0.06, white)
  windowPane(front, L * 0.26, floor + 3.05, 1.48, 1.35, 2, 0.06, white)
  front.face('flat', white, L * 0.05, floor, 3.25, 2.25, 0.04)
  front.face('flat', garageLight, L * 0.05 + 0.12, floor, 3.01, 2.13, 0.055)

  // Right half: two stacked tall white-trimmed 2-pane windows + white-framed dark entry below
  windowPane(front, L * 0.74, floor + 5.65, 1.95, 1.85, 2, 0.06, white)
  windowPane(front, L * 0.74, floor + 2.85, 1.95, 1.85, 2, 0.06, white)
  front.face('flat', white, L * 0.59, floor, 1.68, 2.25, 0.04)
  front.face('flat', darkEntry, L * 0.59 + 0.12, floor, 1.44, 2.13, 0.055)
}

function buildTerracottaGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e6 (p[6]->p[7], len 8.07)
  // Looking east: u=0 is left (north), u=L is right (south)
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const terra = 0x5c3631
  const shade = 0x472824
  const white = 0xdce0e2
  const roofDark = 0x262628
  const darkRecess = 0x161414

  shell(b, parts, p, lo, eave, terra, shade)
  const L = front.len
  // Left lower dark awning/roof trim; right taller peaked gable wing
  front.ledge(roofDark, L * 0.24, floor + 2.45, L * 0.46, 0.22, 0.48, 0.24)
  front.ledge(terra, L * 0.75, eave + 0.34, L * 0.48, 0.68, 0.34, 0.17)
  front.ledge(terra, L * 0.75, eave + 0.84, L * 0.32, 0.46, 0.34, 0.17)
  front.ledge(terra, L * 0.75, eave + 1.2, L * 0.14, 0.32, 0.34, 0.17)
  lot.top = Math.max(lot.top, eave + 1.4)
  if (!near) return

  // Left half: two stacked square white-trimmed windows, white entry door, wide dark horizontal window
  windowPane(front, L * 0.24, floor + 5.75, 1.48, 1.38, 2, 0.06, white)
  windowPane(front, L * 0.24, floor + 3.05, 1.48, 1.38, 2, 0.06, white)
  front.face('flat', white, L * 0.05, floor, 0.96, 2.15, 0.05)
  windowPane(front, L * 0.33, floor + 0.88, 1.95, 1.15, 2, 0.06, white)

  // Vertical white divider trim + right gable stacked tall 2-pane windows + white-framed dark entry
  front.face('flat', white, L * 0.5, floor, 0.09, eave - floor, 0.04)
  windowPane(front, L * 0.75, floor + 5.65, 1.95, 1.85, 2, 0.06, white)
  windowPane(front, L * 0.75, floor + 2.85, 1.95, 1.85, 2, 0.06, white)
  front.face('flat', white, L * 0.62, floor, 1.68, 2.25, 0.04)
  front.face('flat', darkRecess, L * 0.62 + 0.12, floor, 1.44, 2.13, 0.055)
}

function buildWhiteMansardPenthouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e0 (p[0]->p[1], len 7.64)
  // Looking east: u=0 is left (north, next to greige house), u=L is right (south)
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const white = 0xeaeae6
  const shade = 0xd2d2cd
  const mansard = 0x26282b
  const iron = 0x222528
  const darkGarage = 0x1a1a1c
  const woodDoor = 0x5c341f

  shell(b, parts, p, lo, eave, white, shade)
  const L = front.len
  const f2Top = floor + 5.85
  // Dark shingle mansard band across top of 2nd floor + white coping cap on 3rd-story penthouse
  front.ledge(mansard, L / 2, f2Top + 0.55, L + 0.14, 1.15, 0.36, 0.18)
  front.ledge(mansard, L / 2, eave + 0.06, L + 0.14, 0.24, 0.3, 0.15)
  // Floor 2 belt ledge & twin vertical white column piers dividing the two balcony bays
  front.ledge(white, L / 2, floor + 2.48, L + 0.12, 0.22, 0.36, 0.18)
  for (const fx of [0.05, 0.48, 0.95]) {
    front.ledge(white, L * fx, floor + 4.15, 0.48, 3.25, 0.28, 0.14)
  }
  lot.top = Math.max(lot.top, eave + 0.22)
  if (!near) return

  // Penthouse 3rd-floor twin horizontal dark-framed windows (below eave)
  windowPane(front, L * 0.28, f2Top + 1.42, 1.65, 1.12, 2, 0.06, iron)
  windowPane(front, L * 0.72, f2Top + 1.42, 1.65, 1.12, 2, 0.06, iron)

  // Floor 2 twin sliding doors with wrought-iron balconet railings
  for (const cx of [L * 0.26, L * 0.72]) {
    windowPane(front, cx, floor + 2.62, 1.98, 2.35, 2, 0.06, iron)
    front.face('flat', iron, cx - 1.12, floor + 3.45, 2.24, 0.055, 0.26)
    front.face('flat', iron, cx - 1.12, floor + 2.62, 2.24, 0.055, 0.26)
    for (let i = 0; i <= 6; i++) {
      front.face('flat', iron, cx - 1.1 + i * 0.365, floor + 2.62, 0.045, 0.88, 0.26)
    }
  }

  // Ground floor: dark charcoal garage on left + warm wood entry door with dark sidelights on right
  front.face('flat', darkGarage, L * 0.08, floor, 2.75, 2.18, 0.05)
  front.face('flat', iron, L * 0.58, floor, 2.45, 2.22, 0.04)
  front.face('flat', woodDoor, L * 0.65, floor, 1.25, 2.15, 0.058)
}

function buildPeriwinkleDeco(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: e6 (p[6]->p[7], len 5.20)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x5c7394
  const shade = 0x475a75
  const white = 0xeaeae6
  const glass = 0x1d232a
  const darkRecess = 0x1c1e20

  shell(b, parts, p, lo, eave, blue, shade)
  const L = front.len
  // Art Deco stepped parapet crest + corner vertical piers + projecting upper bay
  const bayH = eave - (floor + 2.45)
  front.ledge(blue, L * 0.42, floor + 2.45 + bayH / 2, L * 0.78, bayH, 0.52, 0.26)
  front.ledge(blue, L * 0.08, eave + 0.34, 0.52, 0.72, 0.58, 0.29)
  front.ledge(blue, L * 0.76, eave + 0.34, 0.52, 0.72, 0.58, 0.29)
  front.ledge(blue, L * 0.42, eave + 0.22, L * 0.48, 0.48, 0.52, 0.26)
  front.ledge(blue, L * 0.42, eave + 0.52, L * 0.22, 0.28, 0.52, 0.26)
  lot.top = Math.max(lot.top, eave + 0.75)
  if (!near) return

  // Triple tall white-trimmed black-framed window on projecting bay (out > 0.52)
  windowPane(front, L * 0.36, floor + 2.8, 2.55, 1.88, 3, 0.54, white)
  // Small vertical glass-block accent slot right of triple window
  front.face('flat', 0x9aa9b8, L * 0.72, floor + 3.05, 0.34, 1.15, 0.54)
  // Recessed dark garage opening on ground floor
  front.face('flat', darkRecess, L * 0.08, floor, 2.35, 2.18, 0.05)
  // Right shoulder stepped concrete stair wing
  front.ledge(shade, L * 0.9, floor + 0.72, 0.98, 1.45, 1.35, 0.67)
  windowPane(front, L * 0.9, floor + 3.05, 0.58, 1.15, 1, 0.06, glass)
}

function buildCreamGableRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e2 (p[2]->p[3], len 7.28)
  // Looking east: u=0 is left (north), u=L is right (south)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xe4e2dc
  const shade = 0xc9c7c0
  const frameDark = 0x26292e
  const white = 0xefeee9

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  // Right slightly projecting bay + stepped triangular gable above eave
  const bayH = eave - (floor + 2.45)
  front.ledge(cream, L * 0.76, floor + 2.45 + bayH / 2, L * 0.46, bayH, 0.38, 0.19)
  front.ledge(cream, L * 0.76, eave + 0.32, L * 0.46, 0.64, 0.38, 0.19)
  front.ledge(cream, L * 0.76, eave + 0.78, L * 0.3, 0.44, 0.38, 0.19)
  front.ledge(cream, L * 0.76, eave + 1.14, L * 0.14, 0.3, 0.38, 0.19)
  lot.top = Math.max(lot.top, eave + 1.32)
  if (!near) return

  // Left half: two stacked dark-framed square 2-pane windows + wide bright garage door
  windowPane(front, L * 0.26, floor + 5.75, 1.48, 1.35, 2, 0.06, frameDark)
  windowPane(front, L * 0.26, floor + 3.05, 1.48, 1.35, 2, 0.06, frameDark)
  front.face('flat', white, L * 0.04, floor, 3.35, 2.22, 0.05)

  // Right projecting gable bay: two stacked dark-framed tall 2-pane windows (out > 0.38)
  windowPane(front, L * 0.76, floor + 5.65, 1.65, 1.82, 2, 0.4, frameDark)
  windowPane(front, L * 0.76, floor + 2.85, 1.65, 1.82, 2, 0.4, frameDark)
  // Ground floor right dark recessed entry door framed in white
  front.face('flat', white, L * 0.7, floor, 1.05, 2.22, 0.04)
  front.face('flat', frameDark, L * 0.72, floor, 0.85, 2.1, 0.055)
}

function buildButterSiding(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: e0 (p[0]->p[1], len 5.98)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const butter = 0xcfc4a0
  const butterGroove = 0xb5a985
  const roofBrown = 0x6b5848
  const white = 0xebe9e3
  const iron = 0x2c2a28

  shell(b, parts, p, lo, eave, butter, butterGroove)
  const L = front.len
  // Pitched brown wood-shingle mansard/roof band along top
  front.ledge(roofBrown, L / 2, eave + 0.22, L + 0.14, 0.72, 0.42, 0.18)
  lot.top = Math.max(lot.top, eave + 0.62)
  if (!near) return

  // Horizontal lap siding lines across facade
  for (let y = floor + 0.35; y < eave - 0.2; y += 0.32) {
    front.face('flat', butterGroove, 0, y, L, 0.03, 0.025)
  }
  // Far left full-height wrought-iron gated entry alcove
  front.face('flat', iron, L * 0.03, floor, 0.92, 4.75, 0.04)
  for (let i = 0; i <= 4; i++) {
    front.face('flat', butter, L * 0.03 + 0.1 + i * 0.18, floor + 0.15, 0.035, 4.45, 0.055)
  }
  // Upper floor: wide left 3-part window + right 2-part window
  windowPane(front, L * 0.42, floor + 2.95, 2.05, 1.48, 3, 0.06, white)
  windowPane(front, L * 0.8, floor + 2.95, 1.38, 1.48, 2, 0.06, white)
  // Ground floor: narrow vertical window, cream horizontal-pane garage door, narrow side door
  windowPane(front, L * 0.28, floor + 1.05, 0.72, 1.08, 1, 0.06, white)
  front.face('flat', white, L * 0.4, floor, 2.25, 2.15, 0.045)
  for (const gy of [floor + 0.46, floor + 0.94, floor + 1.42, floor + 1.88]) {
    front.face('flat', butterGroove, L * 0.4 + 0.12, gy, 2.01, 0.06, 0.06)
  }
  front.face('flat', butter, L * 0.83, floor, 0.72, 2.15, 0.045)
}

function buildWhiteShingleMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: e4 (p[4]->p[5], len 7.70)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const white = 0xdfdfd9
  const shade = 0xc4c4be
  const mansard = 0x464442
  const stripe = 0x5c6470
  const darkRecess = 0x1b1c1f

  shell(b, parts, p, lo, eave, white, shade)
  const L = front.len
  // Stepped dark wood-shingle mansard roof band (taller on left half, lower on right half)
  front.ledge(mansard, L * 0.25, eave + 0.34, L * 0.5, 0.95, 0.42, 0.21)
  front.ledge(mansard, L * 0.75, eave - 0.02, L * 0.5, 0.62, 0.36, 0.18)
  // Thin slate-grey accent stripe just below mansard
  front.ledge(stripe, L / 2, eave - 0.45, L + 0.12, 0.16, 0.2, 0.1)
  lot.top = Math.max(lot.top, eave + 0.85)
  if (!near) return

  // Left upper: wide dark-framed window with thin wrought-iron balconet railing
  windowPane(front, L * 0.25, floor + 2.85, 2.12, 1.72, 3, 0.06, stripe)
  front.face('flat', stripe, L * 0.25 - 1.18, floor + 3.45, 2.36, 0.05, 0.22)
  front.face('flat', stripe, L * 0.25 - 1.18, floor + 2.8, 2.36, 0.05, 0.22)
  for (let i = 0; i <= 6; i++) {
    front.face('flat', stripe, L * 0.25 - 1.15 + i * 0.38, floor + 2.8, 0.045, 0.7, 0.22)
  }
  // Right upper: square dark-framed window
  windowPane(front, L * 0.75, floor + 2.95, 1.55, 1.48, 2, 0.06, stripe)

  // Left lower: white & slate-grey striped horizontal garage door with thin surround frame
  front.face('flat', stripe, L * 0.12 - 0.08, floor, 2.61, 2.26, 0.04)
  front.face('flat', white, L * 0.12, floor, 2.45, 2.18, 0.05)
  for (const gy of [floor + 0.38, floor + 0.86, floor + 1.34, floor + 1.82]) {
    front.face('flat', stripe, L * 0.12 + 0.14, gy, 2.17, 0.24, 0.065)
  }
  // Right lower: dark recessed gated entry alcove
  front.face('flat', darkRecess, L * 0.62, floor, 1.88, 2.22, 0.05)
}

function buildNavyGableRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e2 (p[2]->p[3], len 7.44)
  // Looking east: u=0 is left (north), u=L is right (south)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const navy = 0x1b232e
  const shade = 0x131921
  const garageBrown = 0x45261e
  const entryTan = 0x5c473b
  const frameDark = 0x10151c

  shell(b, parts, p, lo, eave, navy, shade)
  const L = front.len
  // Right slightly projecting bay + stepped triangular gable above eave
  const bayH = eave - (floor + 2.45)
  front.ledge(navy, L * 0.76, floor + 2.45 + bayH / 2, L * 0.46, bayH, 0.36, 0.18)
  front.ledge(navy, L * 0.76, eave + 0.32, L * 0.46, 0.64, 0.36, 0.18)
  front.ledge(navy, L * 0.76, eave + 0.78, L * 0.3, 0.44, 0.36, 0.18)
  front.ledge(navy, L * 0.76, eave + 1.14, L * 0.14, 0.3, 0.36, 0.18)
  lot.top = Math.max(lot.top, eave + 1.32)
  if (!near) return

  // Left half: two stacked dark-framed 2-pane windows + dark reddish-brown garage door
  windowPane(front, L * 0.26, floor + 5.75, 1.48, 1.35, 2, 0.06, frameDark)
  windowPane(front, L * 0.26, floor + 3.05, 1.48, 1.35, 2, 0.06, frameDark)
  front.face('flat', garageBrown, L * 0.05, floor, 3.35, 2.2, 0.05)

  // Right projecting bay: two stacked tall dark-framed 2-pane windows (out > 0.36)
  windowPane(front, L * 0.76, floor + 5.65, 1.65, 1.82, 2, 0.38, frameDark)
  windowPane(front, L * 0.76, floor + 2.85, 1.65, 1.82, 2, 0.38, frameDark)
  front.face('flat', entryTan, L * 0.72, floor, 0.88, 2.15, 0.05)
}

function buildSageGreyDeco(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e3 (p[3]->p[4], len 5.64) + recessed right wing e5 (p[5]->p[0], len 1.89)
  // Looking west: u=0 is left (south), u=L is right (north, next to 0115466 blushQuoin)
  const front = new Wall(b, ...p[3], ...p[4])
  const rightWing = new Wall(b, ...p[5], ...p[0])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0x8e938b
  const shade = 0x767a73
  const white = 0xedece8
  const glassBlock = 0xa8b3b8
  const darkRecess = 0x1b1d1f

  shell(b, parts, p, lo, eave, sage, shade)
  const L = front.len
  // Art Deco flat parapet with stepped center rise + horizontal white cornice stripes
  front.ledge(sage, L * 0.44, eave + 0.24, L * 0.82, 0.48, 0.24, 0.12)
  front.ledge(white, L * 0.44, eave + 0.5, L * 0.84, 0.1, 0.28, 0.14)
  front.ledge(white, L / 2, eave - 0.08, L + 0.14, 0.1, 0.26, 0.13)
  rightWing.ledge(white, rightWing.len / 2, eave - 0.14, rightWing.len + 0.12, 0.12, 0.22, 0.11)
  lot.top = Math.max(lot.top, eave + 0.58)
  if (!near) return

  // Wide 3-part white-trimmed upper window + narrow vertical glass-block slot
  windowPane(front, L * 0.42, floor + 2.85, 2.38, 1.68, 3, 0.06, white)
  front.face('flat', white, L * 0.78 - 0.2, floor + 3.05, 0.4, 1.25, 0.045)
  front.face('flat', glassBlock, L * 0.78 - 0.14, floor + 3.11, 0.28, 1.13, 0.06)
  // Twin short white curved-bracket ledges flanking dark lower garage opening
  front.ledge(white, L * 0.12, floor + 2.28, 0.78, 0.22, 0.26, 0.13)
  front.ledge(white, L * 0.76, floor + 2.28, 0.78, 0.22, 0.26, 0.13)
  front.face('flat', darkRecess, L * 0.18, floor, 2.55, 2.15, 0.05)

  // Right recessed wing: dark upper window + stepped concrete stair wall
  windowPane(rightWing, rightWing.len * 0.5, floor + 2.95, 0.96, 1.38, 1, 0.06, white)
  rightWing.ledge(sage, rightWing.len * 0.52, floor + 0.72, rightWing.len * 0.92, 1.45, 1.25, 0.62)
}

function buildWhiteBlackMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e2 (p[2]->p[3], len 7.56)
  // Looking east: u=0 is left (north, touching 0129135), u=L is right (south, touching 0130440)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const white = 0xdcdad4
  const shade = 0xc2c0ba
  const mansard = 0x1e2024
  const trimWhite = 0xedece8
  const darkRecess = 0x141619

  shell(b, parts, p, lo, eave, white, shade)
  const L = front.len
  // Dark charcoal mansard shingle roof band across left & right + slightly projecting right bay peak
  front.ledge(mansard, L * 0.25, eave + 0.28, L * 0.52, 0.85, 0.34, 0.17)
  const bayH = eave - (floor + 2.45)
  front.ledge(white, L * 0.76, floor + 2.45 + bayH / 2, L * 0.48, bayH, 0.36, 0.18)
  front.ledge(mansard, L * 0.76, eave + 0.36, L * 0.48, 0.98, 0.42, 0.21)
  front.ledge(mansard, L * 0.76, eave + 0.92, L * 0.26, 0.34, 0.42, 0.21)
  // Dark awning above lower garage opening on left
  front.ledge(mansard, L * 0.26, floor + 2.45, L * 0.48, 0.22, 0.42, 0.21)
  lot.top = Math.max(lot.top, eave + 1.15)
  if (!near) return

  // Left half: two stacked white-trimmed square windows + dark recessed garage opening
  windowPane(front, L * 0.26, floor + 5.75, 1.48, 1.35, 2, 0.06, trimWhite)
  windowPane(front, L * 0.26, floor + 3.05, 1.48, 1.35, 2, 0.06, trimWhite)
  front.face('flat', darkRecess, L * 0.06, floor, 3.25, 2.2, 0.05)

  // Right projecting bay: two stacked tall white-trimmed 2-pane windows (out > 0.36)
  windowPane(front, L * 0.76, floor + 5.65, 1.65, 1.82, 2, 0.38, trimWhite)
  windowPane(front, L * 0.76, floor + 2.85, 1.65, 1.82, 2, 0.38, trimWhite)
  // Right lower cream entry door flanked by dark sidelights
  front.face('flat', shade, L * 0.62, floor, 1.48, 2.18, 0.04)
  front.face('flat', trimWhite, L * 0.67, floor, 0.88, 2.12, 0.055)
}

function buildSlateMansardRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e2 (p[2]->p[3], len 7.50)
  // Looking east: u=0 is left (north, touching 0127299), u=L is right (south, touching 0128599)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x576780
  const shade = 0x445266
  const mansard = 0x1b1d21
  const white = 0xe3e7ea
  const darkEntry = 0x141518

  shell(b, parts, p, lo, eave, slate, shade)
  const L = front.len
  // Dark charcoal mansard shingle roof band + slightly projecting right bay peak
  front.ledge(mansard, L * 0.25, eave + 0.28, L * 0.52, 0.85, 0.34, 0.17)
  const bayH = eave - (floor + 2.45)
  front.ledge(slate, L * 0.76, floor + 2.45 + bayH / 2, L * 0.48, bayH, 0.36, 0.18)
  front.ledge(mansard, L * 0.76, eave + 0.36, L * 0.48, 0.98, 0.42, 0.21)
  front.ledge(mansard, L * 0.76, eave + 0.92, L * 0.26, 0.34, 0.42, 0.21)
  front.ledge(white, L * 0.26, floor + 2.45, L * 0.48, 0.1, 0.2, 0.1)
  lot.top = Math.max(lot.top, eave + 1.15)
  if (!near) return

  // Left half: two stacked white-trimmed square 2-pane windows + matching slate-blue garage door
  windowPane(front, L * 0.26, floor + 5.75, 1.48, 1.35, 2, 0.06, white)
  windowPane(front, L * 0.26, floor + 3.05, 1.48, 1.35, 2, 0.06, white)
  front.face('flat', shade, L * 0.05, floor, 3.32, 2.2, 0.05)

  // Right projecting bay: two stacked tall white-trimmed 2-pane windows (out > 0.36)
  windowPane(front, L * 0.76, floor + 5.65, 1.65, 1.82, 2, 0.38, white)
  windowPane(front, L * 0.76, floor + 2.85, 1.65, 1.82, 2, 0.38, white)
  // Ground floor right dark recessed entry door
  front.face('flat', darkEntry, L * 0.66, floor, 1.48, 2.16, 0.05)
}

function buildPaleSageRedDoor(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e2 (p[2]->p[3], len 7.40)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = Math.min(lot.top, floor + 5.95)
  const sageCream = 0xd2d8ce
  const shade = 0xb8bfb4
  const garageSage = 0x99ab9b
  const crimson = 0x8f2224
  const white = 0xedece8
  const roofDark = 0x4b4c47

  shell(b, parts, p, lo, eave, sageCream, shade)
  const L = front.len
  // Dark roof band at eave
  front.ledge(roofDark, L / 2, eave + 0.08, L + 0.14, 0.34, 0.36, 0.18)
  // Projecting subtle horizontal belt trim separating lower garage & upper 2nd floor
  front.ledge(white, L * 0.72, floor + 2.48, L * 0.44, 0.2, 0.36, 0.18)
  lot.top = Math.max(lot.top, eave + 0.26)
  if (!near) return

  // Left upper: wide 3-part white-trimmed window
  windowPane(front, L * 0.25, floor + 2.9, 2.38, 1.68, 3, 0.06, white)
  // Right upper: 2-pane white-trimmed window
  windowPane(front, L * 0.72, floor + 2.95, 1.55, 1.52, 2, 0.06, white)

  // Ground floor left: pale sage-green horizontal-pane garage door with dark glass slots
  front.face('flat', garageSage, L * 0.08, floor, 2.55, 2.18, 0.05)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', shade, L * 0.08 + 0.12, gy, 2.31, 0.06, 0.062)
  }
  front.face('flat', 0x242a2c, L * 0.08 + 0.34, floor + 1.56, 0.88, 0.24, 0.065)
  front.face('flat', 0x242a2c, L * 0.08 + 1.34, floor + 1.56, 0.88, 0.24, 0.065)

  // Ground floor right: crimson-red entry door flanked by white trim
  front.face('flat', white, L * 0.62, floor, 1.24, 2.22, 0.04)
  front.face('flat', crimson, L * 0.64, floor, 0.94, 2.12, 0.058)
}

function buildSalmonMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e6 (p[6]->p[7], len 7.93)
  // Looking east: u=0 is left (north, touching 0130440), u=L is right (south)
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const salmon = 0xd99b7c
  const shade = 0xbe8266
  const mansard = 0x1f2124
  const white = 0xedeae4
  const darkRecess = 0x1a1c1f

  shell(b, parts, p, lo, eave, salmon, shade)
  const L = front.len
  // Dark charcoal mansard shingle roof band: slightly taller peak on left half
  front.ledge(mansard, L * 0.24, eave + 0.34, L * 0.48, 0.98, 0.42, 0.21)
  front.ledge(mansard, L * 0.24, eave + 0.9, L * 0.28, 0.32, 0.42, 0.21)
  front.ledge(mansard, L * 0.74, eave + 0.24, L * 0.52, 0.78, 0.36, 0.18)
  front.ledge(white, L / 2, floor + 2.46, L + 0.12, 0.14, 0.22, 0.11)
  lot.top = Math.max(lot.top, eave + 1.08)
  if (!near) return

  // Left half: white-trimmed 2-pane upper window + white-framed dark entry/window opening below
  windowPane(front, L * 0.25, floor + 2.95, 1.55, 1.65, 2, 0.06, white)
  front.face('flat', white, L * 0.08, floor, 2.38, 2.2, 0.04)
  front.face('flat', darkRecess, L * 0.08 + 0.14, floor, 2.1, 2.08, 0.055)

  // Right half: white-trimmed square upper window + white horizontal-pane garage door with dark transom
  windowPane(front, L * 0.74, floor + 2.95, 1.65, 1.52, 2, 0.06, white)
  front.face('flat', white, L * 0.52, floor, 2.95, 2.2, 0.045)
  for (let i = 0; i < 4; i++) {
    front.face('flat', darkRecess, L * 0.52 + 0.2 + i * 0.68, floor + 1.62, 0.52, 0.36, 0.06)
  }
}

function buildSageTudorGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e0 (p[0]->p[1], len 5.65) + recessed right wing e2 (p[2]->p[3], len 1.85)
  // Looking west: u=0 is left (south, next to 0121210), u=L is right (north, next to 0130768)
  const front = new Wall(b, ...p[0], ...p[1])
  const rightWing = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0x8d9e7e
  const shade = 0x738266
  const roofDark = 0x262f2c
  const redBracket = 0x8c2f2c
  const darkRecess = 0x1a1d1c

  shell(b, parts, p, lo, eave, sage, shade)
  const L = front.len
  // Pitched dark Tudor gable roof peak over main left bay
  front.ledge(roofDark, L * 0.38, eave + 0.26, L * 0.72, 0.52, 0.36, 0.18)
  front.ledge(roofDark, L * 0.38, eave + 0.66, L * 0.46, 0.38, 0.36, 0.18)
  front.ledge(roofDark, L * 0.38, eave + 0.96, L * 0.2, 0.28, 0.36, 0.18)
  rightWing.ledge(roofDark, rightWing.len / 2, eave + 0.06, rightWing.len + 0.12, 0.34, 0.3, 0.15)
  // Dark cantilevered canopy overhang supported by twin small red brackets
  front.ledge(roofDark, L * 0.42, floor + 2.48, L * 0.78, 0.26, 0.56, 0.28)
  lot.top = Math.max(lot.top, eave + 1.15)
  if (!near) return

  // Left main bay: wide dark-framed leaded upper window + narrow vertical window on right shoulder
  windowPane(front, L * 0.38, floor + 2.8, 2.22, 1.72, 3, 0.06, roofDark)
  windowPane(front, L * 0.84, floor + 3.1, 0.68, 1.18, 1, 0.06, roofDark)
  // Twin red corbel brackets & dark garage door below canopy
  front.ledge(redBracket, L * 0.1, floor + 2.15, 0.28, 0.52, 0.38, 0.19)
  front.ledge(redBracket, L * 0.72, floor + 2.15, 0.28, 0.52, 0.38, 0.19)
  front.face('flat', darkRecess, L * 0.16, floor, 2.65, 2.18, 0.05)

  // Right recessed wing: dark-framed upper window + stepped sage-green concrete stair wall
  windowPane(rightWing, rightWing.len * 0.5, floor + 2.9, 1.18, 1.48, 2, 0.06, roofDark)
  rightWing.ledge(sage, rightWing.len * 0.5, floor + 0.75, rightWing.len * 0.94, 1.5, 1.25, 0.62)
}

function buildBeigeXBalcony(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e2 (p[2]->p[3], len 7.59)
  // Looking west: u=0 is left (south, next to 0136907), u=L is right (north, next to 0130273)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const beige = 0xc3b7a6
  const shade = 0xa99e8d
  const roofBrown = 0x614e42
  const white = 0xf0eee8
  const darkEntry = 0x1d1a18

  shell(b, parts, p, lo, eave, beige, shade)
  const L = front.len
  // Brown wood-shingle pitched roof band along top
  front.ledge(roofBrown, L / 2, eave + 0.2, L + 0.14, 0.76, 0.44, 0.2)
  // Left projecting bay + triangular front gable peak
  const bayH = eave - (floor + 2.45)
  front.ledge(beige, L * 0.25, floor + 2.45 + bayH / 2, L * 0.48, bayH, 0.48, 0.24)
  front.ledge(white, L * 0.25, eave + 0.26, L * 0.42, 0.42, 0.48, 0.24)
  front.ledge(white, L * 0.25, eave + 0.62, L * 0.24, 0.3, 0.48, 0.24)
  lot.top = Math.max(lot.top, eave + 0.85)
  if (!near) return

  // Left half: wide 3-part white-trimmed upper window (out > 0.48) + white corbels + white garage door below
  windowPane(front, L * 0.25, floor + 2.85, 2.38, 1.72, 3, 0.5, white)
  front.ledge(white, L * 0.08, floor + 2.25, 0.32, 0.36, 0.36, 0.18)
  front.ledge(white, L * 0.42, floor + 2.25, 0.32, 0.36, 0.36, 0.18)
  front.face('flat', white, L * 0.08, floor, 2.55, 2.18, 0.045)
  for (const gy of [floor + 0.46, floor + 0.94, floor + 1.42, floor + 1.88]) {
    front.face('flat', shade, L * 0.08 + 0.14, gy, 2.27, 0.06, 0.06)
  }

  // Right half: recessed upper sliding door behind white cross-braced balcony railing
  windowPane(front, L * 0.74, floor + 2.85, 1.85, 1.72, 2, 0.06, white)
  front.ledge(white, L * 0.74, floor + 2.56, 3.25, 0.12, 0.52, 0.26)
  front.ledge(white, L * 0.74, floor + 3.45, 3.25, 0.08, 0.08, 0.5)
  for (let i = 0; i <= 5; i++) {
    front.face('flat', white, L * 0.74 - 1.56 + i * 0.62, floor + 2.58, 0.055, 0.88, 0.5)
  }
  // Ground floor right: dark recessed entry alcove framed subtly
  front.face('flat', darkEntry, L * 0.62, floor, 1.62, 2.18, 0.05)
}

function buildSagePolyBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e2 (p[2]->p[3], len 7.37)
  // Looking west: u=0 is left (south), u=L is right (north, touching 0121210 grey diamond)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = Math.min(lot.top, floor + 5.95)
  const sage = 0x768d6f
  const shade = 0x5f7359
  const white = 0xeceee8
  const darkRecess = 0x20261e

  shell(b, parts, p, lo, eave, sage, shade)
  const L = front.len
  // Right half projecting bay rising slightly above eave
  const bayH = eave + 0.34 - (floor + 2.45)
  front.ledge(sage, L * 0.69, floor + 2.45 + bayH / 2, L * 0.54, bayH, 0.56, 0.28)
  front.ledge(shade, L * 0.69, eave + 0.38, L * 0.56, 0.14, 0.62, 0.31)
  front.ledge(shade, L * 0.21, eave + 0.04, L * 0.42, 0.14, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.48)
  if (!near) return

  // Left half: square white-trimmed upper window + dark lower hedge/garage opening
  windowPane(front, L * 0.21, floor + 3.05, 1.48, 1.45, 2, 0.06, white)
  front.face('flat', darkRecess, L * 0.05, floor, 2.35, 2.18, 0.05)

  // Right projecting bay: 3 tall white-trimmed upper windows (out > 0.56) + recessed lower entry
  windowPane(front, L * 0.69, floor + 2.95, 2.95, 1.75, 3, 0.58, white)
  front.face('flat', white, L * 0.54, floor, 2.15, 2.18, 0.045)
  front.face('flat', darkRecess, L * 0.58, floor, 1.42, 2.08, 0.06)
}

function buildSeafoamShutterBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e2 (p[2]->p[3], len 7.30)
  // Looking east: u=0 is left (north, touching 0087571 slate-crimson), u=L is right (south)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const seafoam = 0x8ea4a3
  const shade = 0x748888
  const white = 0xebeef0
  const glass = 0x1b2429

  shell(b, parts, p, lo, eave, seafoam, shade)
  const L = front.len
  // Right half projecting box bay + stepped chimney-like pilaster on left shoulder
  const bayH = eave + 0.08 - (floor + 2.45)
  front.ledge(seafoam, L * 0.73, floor + 2.45 + bayH / 2, L * 0.54, bayH, 0.52, 0.26)
  front.ledge(shade, L * 0.73, eave + 0.14, L * 0.56, 0.16, 0.58, 0.29)
  front.ledge(seafoam, L * 0.46, eave + 0.26, 0.68, 0.64, 0.44, 0.22)
  front.ledge(shade, L * 0.23, eave + 0.06, L * 0.46, 0.16, 0.28, 0.14)
  lot.top = Math.max(lot.top, eave + 0.58)
  if (!near) return

  // Left half: wide white-trimmed 2-pane upper window + white horizontal-pane garage door with dark top glass slots
  windowPane(front, L * 0.23, floor + 2.95, 2.25, 1.55, 2, 0.06, white)
  front.face('flat', white, L * 0.06, floor, 2.75, 2.2, 0.045)
  for (let i = 0; i < 4; i++) {
    front.face('flat', glass, L * 0.06 + 0.2 + i * 0.62, floor + 1.62, 0.48, 0.36, 0.062)
  }

  // Right projecting bay: centered 2-pane window flanked by twin white shutters (out > 0.52)
  windowPane(front, L * 0.73, floor + 2.95, 1.62, 1.55, 2, 0.54, white)
  front.face('flat', white, L * 0.73 - 1.18, floor + 2.95, 0.32, 1.55, 0.54)
  front.face('flat', white, L * 0.73 + 0.86, floor + 2.95, 0.32, 1.55, 0.54)
  // Dark recessed entry alcove below
  front.face('flat', glass, L * 0.62, floor, 1.85, 2.2, 0.05)
}

function buildCharcoalModernRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: e2 (p[2]->p[3], len 7.31)
  // Looking east: u=0 is left (north, touching 0128826), u=L is right (south, touching 0087571)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const charcoal = 0x3e4145
  const shade = 0x2f3135
  const white = 0xe8eaec
  const darkTrim = 0x161719

  shell(b, parts, p, lo, eave, charcoal, shade)
  const L = front.len
  // Right half projecting upper box bay with thin dark eave brow
  const bayH = eave + 0.12 - (floor + 2.45)
  front.ledge(charcoal, L * 0.73, floor + 2.45 + bayH / 2, L * 0.54, bayH, 0.48, 0.24)
  front.ledge(darkTrim, L * 0.73, eave + 0.18, L * 0.56, 0.14, 0.58, 0.29)
  // Thin dark brow overhang above left upper window
  front.ledge(darkTrim, L * 0.23, eave + 0.06, L * 0.46, 0.14, 0.36, 0.18)
  lot.top = Math.max(lot.top, eave + 0.28)
  if (!near) return

  // Left half: white-trimmed 2-pane upper window + dark charcoal garage door below
  windowPane(front, L * 0.23, floor + 2.95, 2.15, 1.55, 2, 0.06, white)
  front.face('flat', darkTrim, L * 0.06, floor, 2.75, 2.2, 0.05)

  // Right projecting bay: wide 2-pane white-trimmed sliding window behind dark slatted balconet railing
  windowPane(front, L * 0.73, floor + 2.75, 2.45, 1.85, 2, 0.5, white)
  front.face('flat', darkTrim, L * 0.73 - 1.32, floor + 3.45, 2.64, 0.055, 0.62)
  front.face('flat', darkTrim, L * 0.73 - 1.32, floor + 2.68, 2.64, 0.055, 0.62)
  for (let i = 0; i <= 7; i++) {
    front.face('flat', darkTrim, L * 0.73 - 1.3 + i * 0.37, floor + 2.68, 0.045, 0.82, 0.62)
  }
  // Dark recessed entry door below
  front.face('flat', darkTrim, L * 0.64, floor, 1.65, 2.18, 0.05)
}

function buildBlueOctagonGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: projecting left bay e2 (p[2]->p[3], len 3.26) + right wing e4 (p[4]->p[5], len 4.32)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[2], ...p[3])
  const rightWing = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blueGrey = 0x8d9f9f
  const shade = 0x758585
  const navy = 0x22364a
  const roofChar = 0x3b4042
  const white = 0xedece8
  const darkGlass = 0x1d2328

  shell(b, parts, p, lo, eave, blueGrey, shade)
  const L = front.len
  // Stepped gable peak over projecting left wing + dark shingle roof cap on right wing
  front.ledge(blueGrey, L * 0.5, eave + 0.34, L * 0.94, 0.68, 0.36, 0.18)
  front.ledge(blueGrey, L * 0.5, eave + 0.82, L * 0.62, 0.44, 0.36, 0.18)
  front.ledge(blueGrey, L * 0.5, eave + 1.18, L * 0.28, 0.3, 0.36, 0.18)
  rightWing.ledge(roofChar, rightWing.len / 2, eave + 0.22, rightWing.len + 0.12, 0.52, 0.36, 0.18)
  lot.top = Math.max(lot.top, eave + 1.38)
  if (!near) return

  // Left projecting bay: wide 3-part white-trimmed upper window with navy header + thin balconet rail
  windowPane(front, L * 0.5, floor + 2.85, 2.38, 1.65, 3, 0.06, white)
  front.ledge(navy, L * 0.5, floor + 4.58, 2.6, 0.2, 0.2, 0.1)
  front.face('flat', navy, L * 0.5 - 1.24, floor + 3.45, 2.48, 0.05, 0.18)
  // Dark navy horizontal garage door below
  front.face('flat', navy, L * 0.1, floor, 2.55, 2.18, 0.05)
  front.face('flat', darkGlass, L * 0.1 + 0.22, floor + 1.48, 2.11, 0.32, 0.062)

  // Right wing: dark-framed octagon accent window on left shoulder + recessed upper window + stair wall
  front.ledge(roofChar, L * 0.92, floor + 4.65, 0.85, 0.18, 0.42, 0.21)
  rightWing.face('flat', navy, rightWing.len * 0.18 - 0.34, floor + 3.62, 0.68, 0.78, 0.05)
  rightWing.face('flat', white, rightWing.len * 0.18 - 0.22, floor + 3.74, 0.44, 0.54, 0.062)
  windowPane(rightWing, rightWing.len * 0.68, floor + 2.95, 1.48, 1.45, 2, 0.06, white)
  rightWing.ledge(blueGrey, rightWing.len * 0.62, floor + 0.72, rightWing.len * 0.72, 1.45, 1.25, 0.62)
}

function buildButterTwinGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e2 (p[2]->p[3], len 7.63)
  // Looking west: u=0 is left (south, next to 0136907 paleSageRedDoor), u=L is right (north, next to 0129141 butterSiding)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const butter = 0xe4e2c8
  const shade = 0xc8c5ad
  const white = 0xf0f0ec
  const garageSage = 0x96a888
  const darkEntry = 0x222624

  shell(b, parts, p, lo, eave, butter, shade)
  const L = front.len
  // Left projecting gable peak + higher central rear gable peek
  front.ledge(butter, L * 0.24, eave + 0.26, L * 0.46, 0.52, 0.36, 0.18)
  front.ledge(butter, L * 0.24, eave + 0.64, L * 0.28, 0.34, 0.36, 0.18)
  front.ledge(butter, L * 0.52, eave + 0.42, L * 0.5, 0.84, 0.24, 0.08)
  front.ledge(butter, L * 0.52, eave + 0.94, L * 0.26, 0.36, 0.24, 0.08)
  lot.top = Math.max(lot.top, eave + 1.15)
  if (!near) return

  // Small attic vent under left gable
  front.face('flat', white, L * 0.24 - 0.32, eave + 0.26, 0.64, 0.28, 0.38)
  // Upper floor: two wide 3-part white-trimmed windows
  windowPane(front, L * 0.24, floor + 2.9, 2.38, 1.65, 3, 0.06, white)
  windowPane(front, L * 0.74, floor + 2.9, 2.48, 1.65, 3, 0.06, white)
  // Ground floor left: dark recessed entry alcove
  front.face('flat', darkEntry, L * 0.09, floor, 2.15, 2.2, 0.05)
  // Ground floor right: pale sage-green horizontal-pane garage door with dark glass slots
  front.face('flat', garageSage, L * 0.56, floor, 2.75, 2.18, 0.05)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', shade, L * 0.56 + 0.12, gy, 2.51, 0.06, 0.062)
  }
  front.face('flat', darkEntry, L * 0.56 + 0.32, floor + 1.54, 0.96, 0.26, 0.065)
  front.face('flat', darkEntry, L * 0.56 + 1.46, floor + 1.54, 0.96, 0.26, 0.065)
}

function buildGreigeMansardArch(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e5 (p[5]->p[0], len 7.57)
  // Looking west: u=0 is left (south, next to 0093041 peachGable), u=L is right (north, next to 0041253 pinkBrick)
  const front = new Wall(b, ...p[5], ...p[0])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const greige = 0xcdc9be
  const shade = 0xb3afa4
  const mansard = 0x323438
  const white = 0xebeae4
  const darkRecess = 0x22201e

  shell(b, parts, p, lo, eave, greige, shade)
  const L = front.len
  // Heavy charcoal mansard shingle roof band across top ~1.95m
  front.ledge(mansard, L / 2, eave - 0.95, L + 0.14, 1.95, 0.42, 0.21)
  // Subtle belt trim below 2nd-floor bay
  front.ledge(greige, L / 2, floor + 2.48, L + 0.12, 0.22, 0.36, 0.18)
  // Centered white-trimmed arched dormer projecting from mansard
  front.ledge(white, L * 0.5, eave - 0.92, 1.32, 1.25, 0.58, 0.29)
  lot.top = Math.max(lot.top, eave + 0.12)
  if (!near) return

  // Dormer window glass on front of dormer (out > 0.58)
  windowPane(front, L * 0.5, eave - 1.35, 0.88, 0.92, 1, 0.6, white)
  // Twin tall white-trimmed 2-pane upper windows below mansard
  windowPane(front, L * 0.3, floor + 2.85, 1.65, 1.98, 2, 0.06, white)
  windowPane(front, L * 0.7, floor + 2.85, 1.65, 1.98, 2, 0.06, white)
  // Subtle dark arch brow lines above twin upper windows
  front.ledge(white, L * 0.3, floor + 4.92, 1.78, 0.14, 0.2, 0.1)
  front.ledge(white, L * 0.7, floor + 4.92, 1.78, 0.14, 0.2, 0.1)
  // Ground floor recessed twin white-framed garage/entry bays
  front.face('flat', white, L * 0.08, floor, 2.55, 2.18, 0.04)
  front.face('flat', darkRecess, L * 0.08 + 0.16, floor, 2.23, 2.04, 0.055)
  front.face('flat', white, L * 0.54, floor, 2.55, 2.18, 0.04)
  front.face('flat', darkRecess, L * 0.54 + 0.16, floor, 2.23, 2.04, 0.055)
}

function buildSageDiamondRed(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: projecting left bay e2 (p[2]->p[3], len 3.31) + recessed right wing e4 (p[4]->p[5], len 4.28)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[2], ...p[3])
  const rightWing = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0xa1be9e
  const shade = 0x87a385
  const darkFrame = 0x26282a
  const crimson = 0x8c2228
  const white = 0xeeeeea

  shell(b, parts, p, lo, eave, sage, shade)
  const L = front.len
  front.ledge(shade, L / 2, eave + 0.04, L + 0.12, 0.16, 0.24, 0.12)
  rightWing.ledge(shade, rightWing.len / 2, eave + 0.04, rightWing.len + 0.12, 0.16, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.14)
  if (!near) return

  // Left projecting bay: wide dark-framed upper window + white garage door with bold crimson center accent
  windowPane(front, L * 0.5, floor + 2.85, 2.05, 1.55, 2, 0.06, darkFrame)
  front.face('flat', white, L * 0.1, floor, 2.45, 2.18, 0.045)
  front.face('flat', crimson, L * 0.1 + 0.48, floor + 0.35, 1.49, 1.48, 0.06)

  // Right recessed wing: tall narrow stairwell window + wide dark-framed 2-pane upper window + stepped stair wall
  windowPane(rightWing, rightWing.len * 0.2, floor + 2.95, 0.92, 1.72, 2, 0.06, darkFrame)
  windowPane(rightWing, rightWing.len * 0.68, floor + 2.85, 1.95, 1.55, 2, 0.06, darkFrame)
  rightWing.ledge(sage, rightWing.len * 0.58, floor + 0.72, rightWing.len * 0.76, 1.45, 1.25, 0.62)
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
  else if (lot.id === slateCrimson) buildSlateCrimson(b, lot, parts, near)
  else if (lot.id === peachGable) buildPeachGable(b, lot, parts, near)
  else if (lot.id === blueDuplex) buildBlueDuplex(b, lot, parts, near)
  else if (lot.id === tanCorner) buildTanCorner(b, lot, parts, near)
  else if (lot.id === blushQuoin) buildBlushQuoin(b, lot, parts, near)
  else if (lot.id === greyDiamond) buildGreyDiamond(b, lot, parts, near)
  else if (lot.id === yellowPortholeNorth) buildYellowPortholeNorth(b, lot, parts, near)
  else if (lot.id === greigeBay) buildGreigeBay(b, lot, parts, near)
  else if (lot.id === tanRedBelt) buildTanRedBelt(b, lot, parts, near)
  else if (lot.id === charcoalGable) buildCharcoalGable(b, lot, parts, near)
  else if (lot.id === terracottaGable) buildTerracottaGable(b, lot, parts, near)
  else if (lot.id === whiteMansardPenthouse) buildWhiteMansardPenthouse(b, lot, parts, near)
  else if (lot.id === periwinkleDeco) buildPeriwinkleDeco(b, lot, parts, near)
  else if (lot.id === creamGableRow) buildCreamGableRow(b, lot, parts, near)
  else if (lot.id === butterSiding) buildButterSiding(b, lot, parts, near)
  else if (lot.id === whiteShingleMansard) buildWhiteShingleMansard(b, lot, parts, near)
  else if (lot.id === navyGableRow) buildNavyGableRow(b, lot, parts, near)
  else if (lot.id === sageGreyDeco) buildSageGreyDeco(b, lot, parts, near)
  else if (lot.id === whiteBlackMansard) buildWhiteBlackMansard(b, lot, parts, near)
  else if (lot.id === slateMansardRow) buildSlateMansardRow(b, lot, parts, near)
  else if (lot.id === paleSageRedDoor) buildPaleSageRedDoor(b, lot, parts, near)
  else if (lot.id === salmonMansard) buildSalmonMansard(b, lot, parts, near)
  else if (lot.id === sageTudorGable) buildSageTudorGable(b, lot, parts, near)
  else if (lot.id === beigeXBalcony) buildBeigeXBalcony(b, lot, parts, near)
  else if (lot.id === sagePolyBay) buildSagePolyBay(b, lot, parts, near)
  else if (lot.id === seafoamShutterBay) buildSeafoamShutterBay(b, lot, parts, near)
  else if (lot.id === charcoalModernRow) buildCharcoalModernRow(b, lot, parts, near)
  else if (lot.id === blueOctagonGable) buildBlueOctagonGable(b, lot, parts, near)
  else if (lot.id === butterTwinGable) buildButterTwinGable(b, lot, parts, near)
  else if (lot.id === greigeMansardArch) buildGreigeMansardArch(b, lot, parts, near)
  else if (lot.id === sageDiamondRed) buildSageDiamondRed(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
