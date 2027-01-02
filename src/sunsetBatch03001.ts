import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const beachBeige = '0019353'
const creamRib = '0059215'
const sageGable = '0061651'
const taupeBay = '0063978'
const spanishBalcony = '0072148'
const butterQuoin = '0082576'
const creamModerne = '0090292'
const greenHipBoug = '0094661'
const tealBeach = '0104829'
const caramelArch = '0107745'
const slateGable = '0131081'
const creamHip = '0142756'
const redShutters = '0144210'
const peachDeco = '0148553'

const lots = new Map<string, LotMeta>([
  [beachBeige, { anchor: -9328, count: 17, base: 7.88, top: 14.04 }],
  [creamRib, { anchor: -9296.64, count: 10, base: 10.97, top: 17.12 }],
  [sageGable, { anchor: -9293.37, count: 12, base: 10.43, top: 16.71 }],
  [taupeBay, { anchor: -9295.04, count: 4, base: 10.87, top: 17.1 }],
  [spanishBalcony, { anchor: -9289.88, count: 9, base: 10.84, top: 17.04 }],
  [butterQuoin, { anchor: -9283.14, count: 4, base: 11.02, top: 16.81 }],
  [creamModerne, { anchor: -9299.34, count: 4, base: 10.93, top: 16.89 }],
  [greenHipBoug, { anchor: -9298.57, count: 4, base: 11.04, top: 16.86 }],
  [tealBeach, { anchor: -9353.56, count: 10, base: 7.74, top: 13.64 }],
  [caramelArch, { anchor: -9290.55, count: 4, base: 11.17, top: 17.29 }],
  [slateGable, { anchor: -9270.38, count: 10, base: 10.48, top: 16.41 }],
  [creamHip, { anchor: -9280.98, count: 8, base: 10.57, top: 16.26 }],
  [redShutters, { anchor: -9295.03, count: 4, base: 10.8, top: 16.73 }],
  [peachDeco, { anchor: -9292.36, count: 6, base: 11.41, top: 17.31 }],
])

export const sunsetBatch03001Site = (id: string) => lots.has(id)

function buildBeachBeige(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing double-wide oceanfront wall: e15 (p[15]->p[16], len 15.23)
  const front = new Wall(b, ...p[15], ...p[16])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const beige = 0xcbb69e
  const beigeShade = 0xad9881
  const trim = 0xdfd0be
  const darkRecess = 0x2f2a27
  const garageDark = 0x3b3530

  shell(b, parts, p, lo, eave, beige, beigeShade)
  const L = front.len
  front.ledge(beigeShade, L / 2, eave, L + 0.14, 0.2, 0.26, 0.12)
  if (!near) return

  front.face('flat', garageDark, L * 0.12, floor, 3.3, 2.25, 0.05)
  front.ledge(trim, L * 0.12 + 1.65, floor + 2.25, 3.44, 0.1, 0.14, 0.07)
  front.face('flat', darkRecess, L * 0.44, floor, 2.1, 2.45, 0.055)
  front.face('flat', garageDark, L * 0.66, floor, 3.3, 2.25, 0.05)
  front.ledge(trim, L * 0.66 + 1.65, floor + 2.25, 3.44, 0.1, 0.14, 0.07)
  front.ledge(beige, L * 0.04, lo, 0.42, floor - lo + 2.65, 1.4, 0.7)
  front.ledge(beige, L * 0.96, lo, 0.42, floor - lo + 2.65, 1.4, 0.7)
  const uy = floor + 3.05
  for (const frac of [0.14, 0.34, 0.5, 0.68, 0.85]) {
    windowPane(front, L * frac, uy, 1.45, 1.5, 2, 0.06, trim)
  }
}

function buildCreamRib(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e6 (p[6]->p[7], len 4.49), looking west: u=0 left (south), u=L right (north)
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xd8dcc9
  const shade = 0xbec3af
  const trim = 0xf2f3ee
  const darkTrim = 0x3b4448

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  front.ledge(shade, L / 2, eave, L + 0.14, 0.2, 0.26, 0.12)
  // Small rooftop flue/chimney near center
  front.ledge(shade, L * 0.45, eave + 0.18, 0.55, 0.72, 0.45, 0.2)
  lot.top = Math.max(lot.top, eave + 0.9)
  if (!near) return

  // Horizontal lap siding lines across the front
  for (let y = floor + 0.45; y < eave - 0.1; y += 0.38) {
    front.face('flat', shade, 0, y, L, 0.035, 0.015)
  }
  // Right (north) upper wide dark-framed window + white garage door below
  windowPane(front, L * 0.72, floor + 2.95, 1.85, 1.68, 2, 0.06, darkTrim)
  front.face('flat', darkTrim, L * 0.42, floor, 2.52, 2.22, 0.045)
  front.face('flat', trim, L * 0.42 + 0.1, floor + 0.04, 2.32, 2.08, 0.058)
  // Left (south) upper 1-pane dark-framed window
  windowPane(front, L * 0.22, floor + 3.05, 1.15, 1.55, 1, 0.06, darkTrim)
}

function buildTaupeBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e2 (p[2]->p[3], len 7.75), looking west: u=0 left (south), u=L right (north)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0x9e988f
  const shade = 0x827c74
  const trim = 0xeae7e2
  const roofBrown = 0x7b6554
  const darkEntry = 0x22201d

  shell(b, parts, p, lo, eave, taupe, shade)
  const L = front.len
  // Left half projecting upper box bay over recessed entry
  const bayH = eave - (floor + 2.55) + 0.18
  front.ledge(taupe, L * 0.26, floor + 2.55 + bayH / 2, L * 0.5, bayH, 0.52, 0.26)
  front.ledge(shade, L * 0.26, eave + 0.16, L * 0.52, 0.16, 0.58, 0.28)
  // Right half low brown tile roof cap & central chimney stack
  front.ledge(roofBrown, L * 0.76, eave - 0.12, L * 0.48, 0.45, 0.65, 0.25)
  front.ledge(shade, L * 0.53, eave + 0.45, 0.65, 1.05, 0.55, 0.25)
  lot.top = Math.max(lot.top, eave + 1.05)
  if (!near) return

  // Left upper single window on projecting bay + dark recessed entry door below
  windowPane(front, L * 0.26, floor + 3.05, 1.4, 1.72, 2, 0.54, trim)
  front.face('flat', darkEntry, L * 0.18, floor, 1.45, 2.32, 0.05)

  // Right upper wide 2-pane window + paneled taupe garage door below
  windowPane(front, L * 0.76, floor + 3.05, 2.05, 1.65, 2, 0.06, trim)
  front.face('flat', shade, L * 0.56, floor, 2.95, 2.18, 0.045)
  front.face('flat', 0xa8a299, L * 0.56 + 0.1, floor + 0.04, 2.75, 2.08, 0.058)
  for (const gy of [floor + 0.52, floor + 1.04, floor + 1.56]) {
    front.face('flat', shade, L * 0.56 + 0.14, gy, 2.67, 0.05, 0.066)
  }
}

function buildSageGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e8 (p[8]->p[9], len 5.67), looking west: u=0 left (south), u=L right (north)
  const front = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0x768576
  const shade = 0x5c6b5c
  const tile = 0xa64e36
  const trim = 0xf0f2ee
  const darkRecess = 0x262d26

  shell(b, parts, p, lo, eave, sage, shade)
  const L = front.len
  // Terracotta-trimmed Spanish Revival front gable crown (stepped peak)
  front.ledge(sage, L * 0.36, eave + 0.29, L * 0.72, 0.58, 0.42, 0.21)
  front.ledge(sage, L * 0.36, eave + 0.805, L * 0.46, 0.45, 0.42, 0.21)
  front.ledge(sage, L * 0.36, eave + 1.19, L * 0.2, 0.32, 0.42, 0.21)
  front.ledge(tile, L * 0.36, eave + 1.43, L * 0.26, 0.16, 0.48, 0.24)
  front.ledge(tile, L * 0.1, eave + 0.66, L * 0.22, 0.16, 0.48, 0.24)
  front.ledge(tile, L * 0.62, eave + 0.66, L * 0.22, 0.16, 0.48, 0.24)
  // Upper-right chimney stack behind gable
  front.ledge(shade, L * 0.78, eave + 0.62, 0.75, 1.35, 0.6, 0.22)
  lot.top = Math.max(lot.top, eave + 1.51)
  if (!near) return

  // Central attic louvered vent + 3 tall vertical windows across upper floor
  front.face('flat', 0x424d42, L * 0.33, eave + 0.25, 0.36, 0.68, 0.43)
  windowPane(front, L * 0.16, floor + 2.85, 0.92, 1.82, 1, 0.43, trim)
  windowPane(front, L * 0.36, floor + 2.85, 0.92, 1.82, 1, 0.43, trim)
  windowPane(front, L * 0.56, floor + 2.85, 0.92, 1.82, 1, 0.43, trim)

  // Projecting upper floor over cream horizontal-glass garage door
  const upH = eave - (floor + 2.45)
  front.ledge(sage, L * 0.36, floor + 2.45 + upH / 2, L * 0.72, upH, 0.42, 0.21)
  front.face('flat', 0xc9cbbd, L * 0.06, floor, 3.05, 2.18, 0.05)
  for (const gy of [floor + 0.55, floor + 1.1, floor + 1.65]) {
    front.face('flat', 0x3b403c, L * 0.12, gy, 2.75, 0.22, 0.064)
  }

  // Right-side stair wing wall & arched recessed entry
  const wingH = floor - lo + 1.75
  front.ledge(sage, L * 0.88, lo + wingH / 2, 0.38, wingH, 0.88, 0.44)
  front.face('flat', darkRecess, L * 0.76, floor + 1.25, 0.92, 1.95, 0.05)
  front.ledge(tile, L * 0.86, floor + 3.25, 1.28, 0.16, 0.42, 0.2)
}

function buildSpanishBalcony(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e5 (p[5]->p[6], len 6.35), looking west: u=0 left (south), u=L right (north)
  const front = new Wall(b, ...p[5], ...p[6])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const brown = 0x7a6f69
  const shade = 0x625853
  const tile = 0x9e4b34
  const teal = 0x284c5c
  const trim = 0xedece8
  const garageNavy = 0x202730

  shell(b, parts, p, lo, eave, brown, shade)
  const L = front.len
  // Terracotta barrel-tile cornice cap + tall right (north) chimney stack
  front.ledge(tile, L * 0.42, eave - 0.06, L * 0.84, 0.26, 0.42, 0.2)
  front.ledge(brown, L * 0.88, eave + 0.625, 1.05, 1.45, 0.65, 0.26)
  front.ledge(shade, L * 0.88, eave + 1.41, 1.12, 0.12, 0.7, 0.28)
  lot.top = Math.max(lot.top, eave + 1.47)
  if (!near) return

  // Upper floor: teal-trimmed tall French window pair with white louvered shutters
  front.ledge(teal, L * 0.42, floor + 4.72, 2.35, 0.2, 0.22, 0.1)
  windowPane(front, L * 0.42, floor + 2.75, 2.1, 1.98, 2, 0.06, trim)
  // Projecting teal balcony floor & railing
  front.ledge(teal, L * 0.42, floor + 2.55, 2.95, 0.18, 0.72, 0.36)
  front.ledge(teal, L * 0.42, floor + 3.42, 2.95, 0.1, 0.1, 0.68)
  for (const frac of [0.19, 0.31, 0.42, 0.53, 0.65]) {
    front.face('flat', teal, L * frac - 0.04, floor + 2.72, 0.08, 0.72, 0.68)
  }

  // Lower floor: dark navy-charcoal garage door + small teal-trimmed side window
  front.face('flat', garageNavy, L * 0.22, floor, 2.65, 2.18, 0.05)
  front.ledge(shade, L * 0.22 + 1.325, floor + 2.18, 2.78, 0.1, 0.12, 0.06)
  windowPane(front, L * 0.82, floor + 1.1, 0.68, 0.85, 1, 0.06, teal)
}


function buildButterQuoin(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e0 (p[0]->p[1], len 7.60), looking west: u=0 south/left, u=L north/right
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const yellow = 0xe2d59a
  const shade = 0xc5b87f
  const white = 0xf2f0eb
  const roofChar = 0x4b4c4e
  const darkRecess = 0x1e2022

  shell(b, parts, p, lo, eave, yellow, shade)
  const L = front.len
  // Left charcoal hip roof cap
  front.ledge(roofChar, L * 0.25, eave + 0.35, L * 0.5, 0.72, 0.65, 0.1)
  // Right projecting gable with white quoin corners
  const gH = eave - (floor + 2.45)
  front.ledge(yellow, L * 0.74, floor + 2.45 + gH / 2, L * 0.52, gH, 0.48, 0.24)
  front.ledge(yellow, L * 0.74, eave + 0.32, L * 0.52, 0.64, 0.48, 0.24)
  front.ledge(yellow, L * 0.74, eave + 0.85, L * 0.34, 0.48, 0.48, 0.24)
  front.ledge(yellow, L * 0.74, eave + 1.25, L * 0.16, 0.34, 0.48, 0.24)
  front.ledge(white, L * 0.74, eave + 0.04, L * 0.56, 0.12, 0.54, 0.27)
  lot.top = Math.max(lot.top, eave + 1.42)
  if (!near) return

  // White quoin blocks flanking the right projecting upper bay
  for (let y = floor + 2.75; y < eave - 0.15; y += 0.62) {
    front.face('flat', white, L * 0.49, y, 0.38, 0.42, 0.49)
    front.face('flat', white, L * 0.94, y, 0.38, 0.42, 0.49)
  }
  windowPane(front, L * 0.74, floor + 2.95, 1.45, 1.5, 2, 0.49, 0x35373a)
  front.face('flat', darkRecess, L * 0.6, floor, 1.75, 2.15, 0.05)

  // Left wide picture window & white paneled garage door
  windowPane(front, L * 0.25, floor + 2.9, 2.25, 1.68, 2, 0.06, white)
  front.face('flat', white, L * 0.08, floor, 2.55, 2.18, 0.05)
}

function buildCreamModerne(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e2 (p[2]->p[3], len 7.36), looking west: u=0 south/left, u=L north/right
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xe1dfd3
  const shade = 0xc5c3b6
  const darkTrim = 0x2a2e33
  const garageCream = 0xcfc9b8

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  front.ledge(shade, L / 2, eave + 0.08, L + 0.14, 0.2, 0.28, 0.14)
  // Left projecting upper bay + rooftop stair bump
  const bayH = eave - (floor + 2.45) + 0.2
  front.ledge(cream, L * 0.26, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.46, 0.23)
  front.ledge(cream, L * 0.42, eave + 0.55, 1.35, 0.72, 0.52, 0.24)
  lot.top = Math.max(lot.top, eave + 0.91)
  if (!near) return

  // Left upper multi-lite window & cream paneled garage door
  windowPane(front, L * 0.24, floor + 2.9, 2.05, 1.72, 3, 0.47, darkTrim)
  front.face('flat', shade, L * 0.06, floor, 2.85, 2.18, 0.045)
  front.face('flat', garageCream, L * 0.06 + 0.1, floor + 0.04, 2.65, 2.08, 0.058)
  for (const gy of [floor + 0.55, floor + 1.05, floor + 1.55]) {
    front.face('flat', shade, L * 0.06 + 0.14, gy, 2.57, 0.05, 0.066)
  }

  // Right upper paired 4-pane window & shelf cornice
  windowPane(front, L * 0.74, floor + 3.05, 1.75, 1.48, 2, 0.06, darkTrim)
  front.ledge(shade, L * 0.74, floor + 2.65, 2.15, 0.12, 0.28, 0.14)
  front.face('flat', 0x2c3034, L * 0.58, floor + 0.4, 2.25, 1.65, 0.05)
}

function buildGreenHipBoug(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e2 (p[2]->p[3], len 7.55), looking west: u=0 south/left, u=L north/right
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xd6d2c5
  const shade = 0xbcb8aa
  const greenRoof = 0x3f5a47
  const boug = 0x992a68
  const leaf = 0x2e452a

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  // Dark green hip roof crown
  front.ledge(greenRoof, L * 0.36, eave + 0.42, L * 0.68, 0.85, 0.9, 0.12)
  front.ledge(greenRoof, L * 0.36, eave + 1.05, L * 0.42, 0.48, 0.8, 0.1)
  lot.top = Math.max(lot.top, eave + 1.29)
  if (!near) return

  windowPane(front, L * 0.36, floor + 2.95, 2.25, 1.55, 2, 0.06, 0x454f48)
  // Lush overlapping dark-green bougainvillea mound & magenta blossoms grounded at sidewalk
  for (const [u, y, r, c] of [
    [L * 0.36, floor + 0.65, 1.65, leaf],
    [L * 0.52, floor + 0.85, 1.85, leaf],
    [L * 0.68, floor + 0.75, 1.75, leaf],
    [L * 0.82, floor + 0.7, 1.45, leaf],
    [L * 0.44, floor + 1.55, 1.45, leaf],
    [L * 0.62, floor + 1.7, 1.55, leaf],
    [L * 0.76, floor + 1.5, 1.35, leaf],
    [L * 0.52, floor + 2.15, 1.15, boug],
    [L * 0.66, floor + 2.05, 1.1, boug],
    [L * 0.78, floor + 1.85, 0.95, boug],
    [L * 0.42, floor + 1.9, 0.88, boug],
  ] as [number, number, number, number][]) {
    b.solid('crown', c, ...front.pt(u, y, 0.35), r * 1.18, r * 0.95, r * 0.75)
  }
}

function buildTealBeach(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway oceanfront: e0 (north/left), e2 (south/right)
  const leftBay = new Wall(b, ...p[0], ...p[1])
  const rightBay = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(leftBay, leftBay.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const teal = 0x2b8b87
  const tealShade = 0x1f6b68
  const darkUpper = 0x203235
  const white = 0xf0f3f2
  const woodDoor = 0x8f502b
  const roofChar = 0x4a5054

  shell(b, parts, p, lo, eave, teal, tealShade)
  leftBay.ledge(roofChar, leftBay.len / 2, eave + 0.32, leftBay.len + 0.14, 0.65, 0.5, 0.12)
  rightBay.ledge(roofChar, rightBay.len / 2, eave + 0.32, rightBay.len + 0.14, 0.65, 0.5, 0.12)
  lot.top = Math.max(lot.top, eave + 0.65)
  if (!near) return

  // Left bay: dark upper siding w/ white window, warm wood door flanked by white pilasters below
  leftBay.face('flat', darkUpper, 0, floor + 2.45, leftBay.len, eave - (floor + 2.45), 0.04)
  windowPane(leftBay, leftBay.len * 0.5, floor + 2.88, 1.85, 1.52, 2, 0.06, white)
  leftBay.face('flat', white, leftBay.len * 0.24, floor, 1.75, 2.22, 0.045)
  leftBay.face('flat', woodDoor, leftBay.len * 0.33, floor, 0.96, 2.1, 0.06)

  // Right bay: turquoise front with white-trimmed 3-pane bay window & white garage door below
  windowPane(rightBay, rightBay.len * 0.5, floor + 2.88, 2.25, 1.58, 3, 0.06, white)
  rightBay.face('flat', white, rightBay.len * 0.14, floor, 2.65, 2.18, 0.05)
}


function buildCaramelArch(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e2 (p[2]->p[3], len 7.71), looking west: u=0 south/left, u=L north/right
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const caramel = 0xbe9069
  const shade = 0x9c7250
  const darkWood = 0x4f3524
  const darkRecess = 0x1e1916

  shell(b, parts, p, lo, eave, caramel, shade)
  const L = front.len
  // Twin tall side pilaster/chimney towers flanking the central front gable
  front.ledge(caramel, L * 0.1, eave + 0.45, 1.05, 1.15, 0.56, 0.28)
  front.ledge(shade, L * 0.1, eave + 1.06, 1.12, 0.12, 0.62, 0.31)
  front.ledge(caramel, L * 0.9, eave + 0.45, 1.05, 1.15, 0.56, 0.28)
  front.ledge(shade, L * 0.9, eave + 1.06, 1.12, 0.12, 0.62, 0.31)
  // Central projecting upper front gable
  const gH = eave - (floor + 2.45)
  front.ledge(caramel, L * 0.5, floor + 2.45 + gH / 2, L * 0.68, gH, 0.52, 0.26)
  front.ledge(caramel, L * 0.5, eave + 0.35, L * 0.68, 0.7, 0.52, 0.26)
  front.ledge(caramel, L * 0.5, eave + 0.85, L * 0.44, 0.46, 0.52, 0.26)
  front.ledge(caramel, L * 0.5, eave + 1.2, L * 0.2, 0.3, 0.52, 0.26)
  lot.top = Math.max(lot.top, eave + 1.35)
  if (!near) return

  // Large central 3-part brown-trimmed arched upper window
  windowPane(front, L * 0.5, floor + 2.95, 2.75, 1.95, 3, 0.53, darkWood)
  // Lower dark recessed garage opening + small left arched side window
  front.face('flat', darkRecess, L * 0.28, floor, 3.05, 2.18, 0.05)
  windowPane(front, L * 0.18, floor + 1.05, 0.62, 0.92, 1, 0.06, darkWood)
}

function buildSlateGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e0 (p[0]->p[1], len 5.39), looking west: u=0 south/left, u=L north/right
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x6b7b8f
  const shade = 0x526174
  const white = 0xf0f2f4
  const roofBrown = 0x685042
  const darkRecess = 0x1a1e24

  shell(b, parts, p, lo, eave, slate, shade)
  const L = front.len
  // Left projecting front gable with white trim & louvered attic vent
  front.ledge(slate, L * 0.32, eave + 0.3, L * 0.56, 0.6, 0.36, 0.18)
  front.ledge(slate, L * 0.32, eave + 0.78, L * 0.36, 0.42, 0.36, 0.18)
  front.ledge(slate, L * 0.32, eave + 1.12, L * 0.16, 0.28, 0.36, 0.18)
  front.ledge(white, L * 0.32, eave + 0.04, L * 0.6, 0.1, 0.4, 0.2)
  // Right bay brown shingle roof slope
  front.ledge(roofBrown, L * 0.78, eave + 0.32, L * 0.44, 0.66, 0.56, 0.1)
  lot.top = Math.max(lot.top, eave + 1.26)
  if (!near) return

  // Attic louvered vent
  front.face('flat', white, L * 0.28, eave + 0.4, 0.36, 0.48, 0.37)
  // Left upper tall white-trimmed window & dark recessed arched entry below
  windowPane(front, L * 0.32, floor + 2.85, 1.55, 1.82, 1, 0.06, white)
  front.face('flat', darkRecess, L * 0.16, floor, 1.45, 2.22, 0.05)

  // Right upper white-trimmed 2-pane window & white-striped slate garage door below
  windowPane(front, L * 0.78, floor + 3.0, 1.35, 1.42, 2, 0.06, white)
  front.face('flat', white, L * 0.56, floor, 2.15, 2.15, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.88]) {
    front.face('flat', slate, L * 0.56 + 0.1, gy, 1.95, 0.22, 0.06)
  }
}


function buildCreamHip(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e6 (p[6]->p[7], len 7.54), looking west: u=0 south/left, u=L north/right
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xe3e1cf
  const shade = 0xc5c3b1
  const roofChar = 0x4b514a
  const slateGarage = 0x4a5763
  const white = 0xf2f1eb
  const darkEntry = 0x1f2224

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  // Shingle hip roof cap
  front.ledge(roofChar, L / 2, eave + 0.36, L - 0.1, 0.72, 0.75, 0.1)
  front.ledge(roofChar, L / 2, eave + 0.92, L * 0.62, 0.42, 0.6, 0.1)
  lot.top = Math.max(lot.top, eave + 1.13)
  if (!near) return

  // Left upper tall white-trimmed window & dark recessed entry
  windowPane(front, L * 0.25, floor + 2.9, 1.5, 1.72, 2, 0.06, white)
  front.face('flat', darkEntry, L * 0.14, floor, 1.45, 2.22, 0.05)

  // Right upper 2-pane window & slate-grey paneled garage door
  windowPane(front, L * 0.74, floor + 3.0, 1.65, 1.42, 2, 0.06, white)
  front.face('flat', slateGarage, L * 0.54, floor, 2.75, 2.18, 0.05)
  for (const gy of [floor + 0.54, floor + 1.08, floor + 1.62]) {
    front.face('flat', 0x3b4752, L * 0.58, gy, 2.55, 0.05, 0.062)
  }
}

function buildRedShutters(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e2 (p[2]->p[3], len 7.47), looking west: u=0 south/left, u=L north/right
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xe3dec1
  const shade = 0xc5c0a4
  const red = 0xa63030
  const garageCream = 0xcfc9ac

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  front.ledge(shade, L / 2, eave + 0.08, L + 0.14, 0.2, 0.26, 0.13)
  // Left projecting horizontal-clapboard upper bay
  const bayH = eave - (floor + 2.45) + 0.16
  front.ledge(cream, L * 0.26, floor + 2.45 + bayH / 2, L * 0.5, bayH, 0.48, 0.24)
  lot.top = Math.max(lot.top, eave + 0.18)
  if (!near) return

  // Horizontal siding lines on left projecting upper bay
  for (let y = floor + 2.65; y < eave - 0.1; y += 0.34) {
    front.face('flat', shade, L * 0.02, y, L * 0.48, 0.035, 0.49)
  }
  windowPane(front, L * 0.26, floor + 2.95, 2.05, 1.58, 2, 0.49, 0x6e2424)
  front.face('flat', shade, L * 0.08, floor, 2.75, 2.18, 0.045)
  front.face('flat', garageCream, L * 0.08 + 0.1, floor + 0.04, 2.55, 2.08, 0.058)

  // Right upper window flanked by crimson-red shutters & dark gated lower window
  windowPane(front, L * 0.74, floor + 3.05, 1.65, 1.48, 2, 0.06, 0x6e2424)
  front.face('flat', red, L * 0.56, floor + 3.02, 0.46, 1.54, 0.07)
  front.face('flat', red, L * 0.85, floor + 3.02, 0.46, 1.54, 0.07)
  front.face('flat', 0x2a2e33, L * 0.56, floor + 0.4, 2.35, 1.65, 0.05)
}

function buildPeachDeco(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e2 (p[2]->p[3], len 5.73), looking west: u=0 south/left, u=L north/right
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const peach = 0xd2b59e
  const shade = 0xb3967f
  const navy = 0x28323e
  const white = 0xf2f0eb
  const garageBrown = 0x9e634c
  const darkEntry = 0x1e2024

  shell(b, parts, p, lo, eave, peach, shade)
  const L = front.len
  front.ledge(shade, L / 2, eave + 0.08, L + 0.14, 0.18, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.17)
  if (!near) return

  // Left: navy brow hood, wide white-trimmed 3-pane window, terracotta horizontal-glass garage
  front.ledge(navy, L * 0.28, floor + 4.72, 2.35, 0.16, 0.28, 0.14)
  windowPane(front, L * 0.28, floor + 2.88, 2.05, 1.68, 3, 0.06, white)
  front.face('flat', garageBrown, L * 0.06, floor, 2.55, 2.18, 0.05)
  for (const gy of [floor + 0.56, floor + 1.12, floor + 1.66]) {
    front.face('flat', 0x2c2e32, L * 0.1, gy, 2.35, 0.2, 0.064)
  }

  // Right: navy brow hood, white-trimmed 2-pane window, dark recessed entry
  front.ledge(navy, L * 0.78, floor + 4.72, 1.85, 0.16, 0.28, 0.14)
  windowPane(front, L * 0.78, floor + 3.05, 1.55, 1.42, 2, 0.06, white)
  front.face('flat', darkEntry, L * 0.64, floor, 1.42, 2.2, 0.05)
}

export function sunsetBatch03001(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === beachBeige) buildBeachBeige(b, lot, parts, near)
  else if (lot.id === creamRib) buildCreamRib(b, lot, parts, near)
  else if (lot.id === taupeBay) buildTaupeBay(b, lot, parts, near)
  else if (lot.id === sageGable) buildSageGable(b, lot, parts, near)
  else if (lot.id === spanishBalcony) buildSpanishBalcony(b, lot, parts, near)
  else if (lot.id === butterQuoin) buildButterQuoin(b, lot, parts, near)
  else if (lot.id === creamModerne) buildCreamModerne(b, lot, parts, near)
  else if (lot.id === greenHipBoug) buildGreenHipBoug(b, lot, parts, near)
  else if (lot.id === tealBeach) buildTealBeach(b, lot, parts, near)
  else if (lot.id === caramelArch) buildCaramelArch(b, lot, parts, near)
  else if (lot.id === slateGable) buildSlateGable(b, lot, parts, near)
  else if (lot.id === creamHip) buildCreamHip(b, lot, parts, near)
  else if (lot.id === redShutters) buildRedShutters(b, lot, parts, near)
  else if (lot.id === peachDeco) buildPeachDeco(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
