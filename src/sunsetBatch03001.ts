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

const lots = new Map<string, LotMeta>([
  [beachBeige, { anchor: -9328, count: 17, base: 7.88, top: 14.04 }],
  [creamRib, { anchor: -9296.64, count: 10, base: 10.97, top: 17.12 }],
  [sageGable, { anchor: -9293.37, count: 12, base: 10.43, top: 16.71 }],
  [taupeBay, { anchor: -9295.04, count: 4, base: 10.87, top: 17.1 }],
  [spanishBalcony, { anchor: -9289.88, count: 9, base: 10.84, top: 17.04 }],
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

export function sunsetBatch03001(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === beachBeige) buildBeachBeige(b, lot, parts, near)
  else if (lot.id === creamRib) buildCreamRib(b, lot, parts, near)
  else if (lot.id === taupeBay) buildTaupeBay(b, lot, parts, near)
  else if (lot.id === sageGable) buildSageGable(b, lot, parts, near)
  else if (lot.id === spanishBalcony) buildSpanishBalcony(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
