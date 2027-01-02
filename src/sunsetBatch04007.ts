import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const tanMansard04007 = '0134141'
const slateGable04007 = '0147817'
const creamBlueTrim04007 = '0137739'
const greyFlat04007 = '0135966'
const navyDutch04007 = '0139101'
const peachGreenTrim04007 = '0136647'
const mintGable04007 = '0137700'

const lots = new Map<string, LotMeta>([
  [tanMansard04007, { anchor: -9109.33, count: 8, base: 14.12, top: 19.96 }],
  [slateGable04007, { anchor: -9101.76, count: 4, base: 14.36, top: 20.26 }],
  [creamBlueTrim04007, { anchor: -9094.06, count: 8, base: 14.46, top: 20.3 }],
  [greyFlat04007, { anchor: -9086.54, count: 8, base: 14.87, top: 20.7 }],
  [navyDutch04007, { anchor: -9078.9, count: 8, base: 15.04, top: 20.74 }],
  [peachGreenTrim04007, { anchor: -9062.62, count: 8, base: 15.26, top: 21.03 }],
  [mintGable04007, { anchor: -9063.79, count: 8, base: 15.6, top: 21.21 }],
])

export const sunsetBatch04007Site = (id: string) => lots.has(id)

function buildTanMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const tan = 0xc9b498
  const shade = 0xa99478
  const trim = 0x7c5c46
  const roof = 0x6f4d34
  const white = 0xe8e4dc
  const darkEntry = 0x2a1c16

  shell(b, parts, p, lo, eave, tan, shade)
  const L = front.len
  const bayH = eave - (floor + 2.48)
  // Projecting right box bay + stepped brown shingle mansard roof
  front.ledge(tan, L * 0.72, floor + 2.48 + bayH / 2, L * 0.48, bayH, 0.42, 0.21)
  front.ledge(roof, L * 0.24, eave + 0.22, L * 0.48, 0.56, 0.36, 0.18)
  front.ledge(roof, L * 0.72, eave + 0.34, L * 0.5, 0.78, 0.5, 0.25)
  front.ledge(roof, L * 0.72, eave + 0.76, L * 0.4, 0.18, 0.44, 0.22)
  // Horizontal brown accent band between floors
  front.ledge(trim, L / 2, floor + 2.46, L + 0.08, 0.12, 0.18, 0.09)
  lot.top = Math.max(lot.top, eave + 0.88)
  if (!near) return

  // Upper windows: left 2-pane, right wide 3-pane projecting bay
  windowPane(front, L * 0.24, floor + 2.98, 1.9, 1.56, 2, 0.06, white)
  windowPane(front, L * 0.72, floor + 2.92, 2.75, 1.85, 3, 0.44, white)
  // Ground floor: cream paneled garage door left + dark arched recessed entry right
  front.face('flat', tan, L * 0.08, floor, 2.35, 2.08, 0.045)
  for (const gy of [floor + 0.46, floor + 0.94, floor + 1.42]) {
    front.face('flat', shade, L * 0.08 + 0.14, gy, 2.07, 0.045, 0.06)
  }
  for (let i = 0; i < 4; i++) {
    front.face('flat', white, L * 0.08 + 0.22 + i * 0.5, floor + 1.62, 0.36, 0.24, 0.066)
  }
  front.face('flat', darkEntry, L * 0.62, floor, 1.62, 2.12, 0.05)
  // Diamond wall sconces flanking garage
  front.face('flat', trim, L * 0.03, floor + 1.38, 0.18, 0.18, 0.055)
  front.face('flat', trim, L * 0.42, floor + 1.38, 0.18, 0.18, 0.055)
}

function buildSlateGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x5c758a
  const shade = 0x475d70
  const roof = 0x5e3b30
  const white = 0xe8eae6
  const darkGarage = 0x1a1c1e

  shell(b, parts, p, lo, eave, slate, shade)
  const L = front.len
  const bayH = eave - (floor + 2.48)
  // Projecting right bay + white triangular gable peak
  front.ledge(slate, L * 0.72, floor + 2.48 + bayH / 2, L * 0.52, bayH, 0.44, 0.22)
  front.ledge(roof, L * 0.24, eave + 0.22, L * 0.48, 0.52, 0.36, 0.18)
  // Stepped white gable triangle on right wing
  const gx = L * 0.72
  front.ledge(white, gx, eave + 0.18, L * 0.52, 0.36, 0.48, 0.24)
  front.ledge(white, gx, eave + 0.52, L * 0.38, 0.34, 0.48, 0.24)
  front.ledge(white, gx, eave + 0.84, L * 0.24, 0.3, 0.48, 0.24)
  front.ledge(white, gx, eave + 1.08, L * 0.1, 0.2, 0.48, 0.24)
  front.face('flat', shade, gx - 0.16, eave + 0.38, 0.32, 0.32, 0.49)
  lot.top = Math.max(lot.top, eave + 1.2)
  if (!near) return

  // Left upper window with small dark balcony railing
  windowPane(front, L * 0.24, floor + 2.95, 1.92, 1.62, 2, 0.06, white)
  front.ledge(darkGarage, L * 0.24, floor + 2.66, 2.25, 0.08, 0.38, 0.19)
  front.ledge(darkGarage, L * 0.24, floor + 3.22, 2.25, 0.06, 0.38, 0.19)
  // Right projecting bay wide 3-part window
  windowPane(front, gx, floor + 2.95, 2.68, 1.82, 3, 0.46, white)
  // Ground floor: black paneled garage door left + dark recessed entry right
  front.face('flat', darkGarage, L * 0.08, floor, 2.45, 2.12, 0.05)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5]) {
    front.face('flat', shade, L * 0.08 + 0.16, gy, 2.13, 0.04, 0.062)
  }
  front.face('flat', darkGarage, L * 0.62, floor, 1.82, 2.12, 0.05)
}

function buildCreamBlueTrim(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xd6d4c4
  const shade = 0xb8b5a4
  const blueTrim = 0x5ca4b8
  const roof = 0x6b3a24
  const white = 0xe8ecee
  const darkEntry = 0x20262a

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  const bayH = eave - (floor + 2.48)
  // Left projecting bay + continuous reddish-brown shingle mansard roof
  front.ledge(cream, L * 0.28, floor + 2.48 + bayH / 2, L * 0.5, bayH, 0.36, 0.18)
  front.ledge(roof, L * 0.28, eave + 0.32, L * 0.52, 0.72, 0.48, 0.24)
  front.ledge(roof, L * 0.74, eave + 0.24, L * 0.5, 0.58, 0.36, 0.18)
  front.ledge(shade, L / 2, floor + 2.46, L + 0.08, 0.12, 0.22, 0.11)
  lot.top = Math.max(lot.top, eave + 0.72)
  if (!near) return

  // Baby-blue trimmed upper windows
  windowPane(front, L * 0.28, floor + 2.9, 2.55, 1.85, 2, 0.38, blueTrim)
  windowPane(front, L * 0.74, floor + 2.98, 1.98, 1.56, 2, 0.06, blueTrim)
  // Ground floor: left arched dark gate + right white paneled garage door framed in baby blue
  front.face('flat', darkEntry, L * 0.18, floor, 1.55, 2.1, 0.05)
  front.face('flat', blueTrim, L * 0.56, floor, 2.48, 2.12, 0.045)
  front.face('flat', white, L * 0.56 + 0.12, floor + 0.04, 2.24, 1.96, 0.056)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', shade, L * 0.56 + 0.2, gy, 2.08, 0.04, 0.064)
  }
}

function buildGreyFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const grey = 0x7e8a96
  const shade = 0x66727e
  const brownGarage = 0x5c2f24
  const darkTrim = 0x20282e
  const darkEntry = 0x1c2024

  shell(b, parts, p, lo, eave, grey, shade)
  const L = front.len
  const bayH = eave - (floor + 2.48)
  // Flat parapet left, slightly taller projecting bay right
  front.ledge(shade, L * 0.26, eave + 0.08, L * 0.52, 0.2, 0.26, 0.13)
  front.ledge(grey, L * 0.74, floor + 2.48 + bayH / 2 + 0.12, L * 0.5, bayH + 0.24, 0.42, 0.21)
  front.ledge(shade, L * 0.74, eave + 0.24, L * 0.52, 0.2, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 0.36)
  if (!near) return

  // Upper dark-framed windows
  windowPane(front, L * 0.24, floor + 2.98, 2.02, 1.56, 2, 0.06, darkTrim)
  windowPane(front, L * 0.74, floor + 2.92, 2.65, 1.85, 3, 0.44, darkTrim)
  // Ground floor: rich brown paneled garage door left + recessed gated entry right
  front.face('flat', brownGarage, L * 0.08, floor, 2.38, 2.08, 0.048)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', darkEntry, L * 0.08 + 0.16, gy, 2.06, 0.04, 0.06)
  }
  front.face('flat', darkEntry, L * 0.62, floor, 1.62, 2.12, 0.05)
}

function buildNavyDutch(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const navy = 0x1e3242
  const shade = 0x162532
  const roof = 0x484d50
  const white = 0xe8ecee
  const darkEntry = 0x0e1214

  shell(b, parts, p, lo, eave, navy, shade)
  const L = front.len
  const bayH = eave - (floor + 2.48)
  // Projecting left bay with distinctive stepped Dutch gable & white louvered vent
  const gx = L * 0.28
  front.ledge(navy, gx, floor + 2.48 + bayH / 2, L * 0.52, bayH, 0.42, 0.21)
  front.ledge(navy, gx, eave + 0.22, L * 0.52, 0.44, 0.44, 0.22)
  front.ledge(navy, gx, eave + 0.58, L * 0.36, 0.34, 0.44, 0.22)
  front.ledge(navy, gx, eave + 0.88, L * 0.2, 0.28, 0.44, 0.22)
  front.ledge(navy, gx, eave + 1.12, L * 0.1, 0.2, 0.44, 0.22)
  front.face('flat', white, gx - 0.16, eave + 0.42, 0.32, 0.44, 0.45)
  // Right hip shingle roof
  front.ledge(roof, L * 0.76, eave + 0.24, L * 0.48, 0.52, 0.34, 0.17)
  front.ledge(shade, L / 2, floor + 2.46, L + 0.08, 0.14, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 1.24)
  if (!near) return

  // Crisp white-trimmed upper windows
  windowPane(front, gx, floor + 2.9, 2.55, 1.85, 3, 0.44, white)
  windowPane(front, L * 0.76, floor + 2.98, 2.08, 1.62, 2, 0.06, white)
  // Ground floor: dark arched entry left + crisp white paneled garage door right flanked by white diamonds
  front.face('flat', darkEntry, L * 0.16, floor, 1.62, 2.1, 0.05)
  front.face('flat', white, L * 0.56, floor, 2.42, 2.1, 0.048)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', 0xc8ccce, L * 0.56 + 0.14, gy, 2.14, 0.04, 0.06)
  }
  front.face('flat', white, L * 0.51, floor + 1.46, 0.22, 0.22, 0.056)
  front.face('flat', white, L * 0.93, floor + 1.46, 0.22, 0.22, 0.056)
}

function buildPeachGreenTrim(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const peach = 0xd69374
  const shade = 0xb87658
  const green = 0x1e604a
  const darkEntry = 0x1e2222

  shell(b, parts, p, lo, eave, peach, shade)
  const L = front.len
  // Stepped flat parapet slightly taller on right half
  front.ledge(shade, L * 0.24, eave + 0.06, L * 0.48, 0.18, 0.24, 0.12)
  front.ledge(peach, L * 0.72, eave + 0.14, L * 0.54, 0.28, 0.28, 0.14)
  front.ledge(shade, L * 0.72, eave + 0.28, L * 0.56, 0.1, 0.3, 0.15)
  front.ledge(shade, L / 2, floor + 2.46, L + 0.08, 0.1, 0.18, 0.09)
  lot.top = Math.max(lot.top, eave + 0.35)
  if (!near) return

  // Wide green-trimmed upper windows
  windowPane(front, L * 0.24, floor + 2.98, 2.02, 1.56, 2, 0.06, green)
  windowPane(front, L * 0.72, floor + 2.98, 2.68, 1.62, 3, 0.06, green)
  // Ground floor: rich forest-green garage door left + recessed gated entry right + green square sconces
  front.face('flat', green, L * 0.08, floor, 2.45, 2.1, 0.05)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', 0x124434, L * 0.08 + 0.16, gy, 2.13, 0.04, 0.062)
  }
  front.face('flat', green, L * 0.03, floor + 1.42, 0.2, 0.2, 0.056)
  front.face('flat', green, L * 0.44, floor + 1.42, 0.2, 0.2, 0.056)
  front.face('flat', darkEntry, L * 0.62, floor, 1.72, 2.12, 0.05)
}

function buildMintGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const mint = 0xb4c2a8
  const shade = 0x94a288
  const roof = 0x4b504e
  const white = 0xe8eae4
  const wood = 0x5c4a3c
  const darkEntry = 0x1e2420

  shell(b, parts, p, lo, eave, mint, shade)
  const L = front.len
  const bayH = eave - (floor + 2.48)
  // Projecting left mint gable wing + stepped triangle peak with round vent
  const gx = L * 0.28
  front.ledge(mint, gx, floor + 2.48 + bayH / 2, L * 0.52, bayH, 0.4, 0.2)
  front.ledge(mint, gx, eave + 0.18, L * 0.52, 0.36, 0.42, 0.21)
  front.ledge(mint, gx, eave + 0.52, L * 0.38, 0.34, 0.42, 0.21)
  front.ledge(mint, gx, eave + 0.84, L * 0.22, 0.3, 0.42, 0.21)
  front.face('flat', shade, gx - 0.18, eave + 0.42, 0.36, 0.36, 0.43)
  // Right hip shingle roof
  front.ledge(roof, L * 0.76, eave + 0.24, L * 0.48, 0.52, 0.34, 0.17)
  front.ledge(shade, L / 2, floor + 2.46, L + 0.08, 0.14, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 1.05)
  if (!near) return

  // Left wide picture window + dark recessed arched entry below
  windowPane(front, gx, floor + 2.9, 2.52, 1.82, 3, 0.42, white)
  front.face('flat', darkEntry, L * 0.18, floor, 1.55, 2.1, 0.05)
  // Right upper window + wooden balcony railing + white arched-glass garage door below
  windowPane(front, L * 0.74, floor + 2.95, 1.72, 1.52, 2, 0.06, white)
  front.ledge(wood, L * 0.74, floor + 2.66, 2.12, 0.08, 0.42, 0.21)
  front.ledge(wood, L * 0.74, floor + 3.24, 2.12, 0.06, 0.42, 0.21)
  front.face('flat', wood, L * 0.74 - 1.0, floor + 2.68, 2.0, 0.54, 0.42)
  front.face('flat', white, L * 0.56, floor, 2.38, 2.08, 0.048)
  for (let i = 0; i < 4; i++) {
    front.face('flat', darkEntry, L * 0.56 + 0.22 + i * 0.5, floor + 1.62, 0.36, 0.24, 0.062)
  }
}

export function sunsetBatch04007(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === tanMansard04007) buildTanMansard(b, lot, parts, near)
  else if (lot.id === slateGable04007) buildSlateGable(b, lot, parts, near)
  else if (lot.id === creamBlueTrim04007) buildCreamBlueTrim(b, lot, parts, near)
  else if (lot.id === greyFlat04007) buildGreyFlat(b, lot, parts, near)
  else if (lot.id === navyDutch04007) buildNavyDutch(b, lot, parts, near)
  else if (lot.id === peachGreenTrim04007) buildPeachGreenTrim(b, lot, parts, near)
  else if (lot.id === mintGable04007) buildMintGable(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
