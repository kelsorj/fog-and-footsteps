import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const sageShutterBox = '0056725'
const coolGreyModern = '0059237'
const brownMansardRow = '0062248'
const whiteVictorianRow = '0075017'
const slateBlueTwinBay = '0093352'
const iceBlueCubeModern = '0104849'
const periwinklePorthole = '0116519'
const indigoMansardDeck = '0117162'
const blueHipGarage = '0119719'
const navyTwinGable = '0123220'
const periwinkleOctBay = '0127388'
const cedarModernRow = '0128692'
const coralBoxModern = '0129056'
const charcoalArchHip = '0131318'
const skyBlueHipDark = '0131580'
const limeHipRow = '0132306'
const terracottaGableRow = '0133449'
const sageBoxModern = '0133709'
const iceGlassModern = '0134734'
const skyBlueGableRow = '0135017'
const mustardModernRow = '0135394'
const creamHipRow = '0136497'
const powderBlueHipRow = '0136701'
const greigeShutter48th = '0136818'
const oliveMaroon48th = '0136857'
const lavenderShutter48th = '0136949'
const warmTaupeHip48th = '0138311'
const tealHipGreatHwy = '0138550'
const butterGable48th = '0138593'
const aquaDecoPorthole = '0139338'
const slateBlueOctBay = '0142821'
const tangerine48th = '0146899'
const sageCorner48th = '0147143'
const plumCornerGreatHwy = '0147492'
const periwinkleCorner48th = '0148004'
const greigeHip48th = '0148743'
const whiteBlueTrim48th = '0149116'
const creamGable48th = '0149375'
const cedarBay48th = '0149862'
const taupeGable48th = '0150008'
const sageQuoin48th = '0150092'
const blueBayGreatHwy = '0157526'

const lots = new Map<string, LotMeta>([
  [sageShutterBox, { anchor: -9344.68, count: 4, base: 8.71, top: 14.16 }],
  [coolGreyModern, { anchor: -9365.81, count: 6, base: 8.13, top: 14.32 }],
  [brownMansardRow, { anchor: -9366.52, count: 8, base: 7.94, top: 13.61 }],
  [whiteVictorianRow, { anchor: -9375.24, count: 6, base: 7.95, top: 15.54 }],
  [slateBlueTwinBay, { anchor: -9389.63, count: 8, base: 7.95, top: 16.71 }],
  [iceBlueCubeModern, { anchor: -9380.32, count: 13, base: 7.95, top: 17.52 }],
  [periwinklePorthole, { anchor: -9377.61, count: 12, base: 8.05, top: 14.04 }],
  [indigoMansardDeck, { anchor: -9376.1, count: 8, base: 8.04, top: 16.07 }],
  [blueHipGarage, { anchor: -9372.04, count: 12, base: 8, top: 13.75 }],
  [navyTwinGable, { anchor: -9373.55, count: 12, base: 8.02, top: 17.1 }],
  [periwinkleOctBay, { anchor: -9378.97, count: 8, base: 8.01, top: 17.46 }],
  [cedarModernRow, { anchor: -9381.37, count: 8, base: 8.07, top: 15.2 }],
  [coralBoxModern, { anchor: -9367.34, count: 8, base: 7.87, top: 17.81 }],
  [charcoalArchHip, { anchor: -9369.86, count: 8, base: 7.95, top: 13.88 }],
  [skyBlueHipDark, { anchor: -9376.33, count: 8, base: 7.96, top: 15.97 }],
  [limeHipRow, { anchor: -9371.35, count: 8, base: 8.02, top: 14.7 }],
  [terracottaGableRow, { anchor: -9376.85, count: 8, base: 7.94, top: 17.73 }],
  [sageBoxModern, { anchor: -9386.05, count: 8, base: 8.04, top: 17.11 }],
  [iceGlassModern, { anchor: -9380.65, count: 8, base: 7.96, top: 17.54 }],
  [skyBlueGableRow, { anchor: -9322.82, count: 8, base: 9.42, top: 14.88 }],
  [mustardModernRow, { anchor: -9368.33, count: 8, base: 7.92, top: 17.79 }],
  [creamHipRow, { anchor: -9357.28, count: 8, base: 8.1, top: 14.3 }],
  [powderBlueHipRow, { anchor: -9349.82, count: 8, base: 8.3, top: 14.2 }],
  [greigeShutter48th, { anchor: -9331.26, count: 8, base: 9.5, top: 15.01 }],
  [oliveMaroon48th, { anchor: -9320.6, count: 8, base: 9.41, top: 14.98 }],
  [lavenderShutter48th, { anchor: -9329.14, count: 8, base: 9.34, top: 14.89 }],
  [warmTaupeHip48th, { anchor: -9332.93, count: 8, base: 9.26, top: 14.77 }],
  [tealHipGreatHwy, { anchor: -9390.43, count: 8, base: 8.05, top: 14.09 }],
  [butterGable48th, { anchor: -9330.61, count: 8, base: 9.35, top: 14.94 }],
  [aquaDecoPorthole, { anchor: -9379.88, count: 8, base: 7.97, top: 13.77 }],
  [slateBlueOctBay, { anchor: -9378.31, count: 8, base: 8.04, top: 17.36 }],
  [tangerine48th, { anchor: -9328.7, count: 5, base: 9.12, top: 14.66 }],
  [sageCorner48th, { anchor: -9310.85, count: 4, base: 8.17, top: 13.74 }],
  [plumCornerGreatHwy, { anchor: -9370.05, count: 4, base: 7.65, top: 13.38 }],
  [periwinkleCorner48th, { anchor: -9339.13, count: 4, base: 7.84, top: 13.38 }],
  [greigeHip48th, { anchor: -9335.75, count: 4, base: 9.04, top: 14.6 }],
  [whiteBlueTrim48th, { anchor: -9327.03, count: 4, base: 8.97, top: 14.46 }],
  [creamGable48th, { anchor: -9322.66, count: 4, base: 8.43, top: 13.95 }],
  [cedarBay48th, { anchor: -9336.24, count: 4, base: 8.64, top: 14.2 }],
  [taupeGable48th, { anchor: -9313.82, count: 4, base: 8.63, top: 14.19 }],
  [sageQuoin48th, { anchor: -9321.9, count: 5, base: 8.35, top: 13.83 }],
  [blueBayGreatHwy, { anchor: -9385.87, count: 8, base: 7.74, top: 15.8 }],
])

export const sunsetBatch03005Site = (id: string) => lots.has(id)

function buildSageShutterBox(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e2 (p[2]->p[3], len 7.47)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0x7b8d8d
  const shade = 0x647474
  const white = 0xecedee
  const roofChar = 0x3b3f42
  const darkEntry = 0x222628

  shell(b, parts, p, lo, eave, sage, shade)
  const L = front.len
  // Left recessed roof cap + right taller projecting parapet box bay
  front.ledge(roofChar, L * 0.21, eave + 0.14, L * 0.44, 0.36, 0.32, 0.16)
  const bayH = eave + 0.38 - (floor + 2.45)
  front.ledge(sage, L * 0.71, floor + 2.45 + bayH / 2, L * 0.58, bayH, 0.52, 0.26)
  front.ledge(shade, L * 0.71, eave + 0.42, L * 0.6, 0.14, 0.58, 0.29)
  lot.top = Math.max(lot.top, eave + 0.52)
  if (!near) return

  // Left half: wide 3-part white-trimmed window flanked by white shutters
  windowPane(front, L * 0.21, floor + 2.85, 1.55, 1.55, 3, 0.06, white)
  front.face('flat', white, L * 0.21 - 1.12, floor + 2.85, 0.32, 1.55, 0.055)
  front.face('flat', white, L * 0.21 + 0.8, floor + 2.85, 0.32, 1.55, 0.055)
  // Left ground floor: white horizontal-pane garage door with dark glass bands
  front.face('flat', white, L * 0.05, floor, 2.45, 2.18, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', shade, L * 0.05 + 0.12, gy, 2.21, 0.2, 0.06)
  }
  for (const dx of [0.24, 0.96, 1.68]) {
    front.face('flat', darkEntry, L * 0.05 + dx, floor + 1.48, 0.52, 0.24, 0.066)
  }

  // Right projecting box bay: centered 2-pane window flanked by twin white shutters (out > 0.52)
  windowPane(front, L * 0.71, floor + 2.95, 1.45, 1.58, 2, 0.54, white)
  front.face('flat', white, L * 0.71 - 1.1, floor + 2.95, 0.34, 1.58, 0.54)
  front.face('flat', white, L * 0.71 + 0.76, floor + 2.95, 0.34, 1.58, 0.54)
  // Subtle corbel bar under bay + dark gated entry alcove below
  front.ledge(shade, L * 0.71, floor + 2.34, L * 0.5, 0.18, 0.46, 0.23)
  front.face('flat', darkEntry, L * 0.6, floor, 1.38, 2.18, 0.05)
}

function buildCoolGreyModern(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e1 (p[1]->p[2], len 2.70) + projecting right bay e3 (p[3]->p[4], len 4.75)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[1], ...p[2])
  const front = new Wall(b, ...p[3], ...p[4])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const grey = 0x778082
  const shade = 0x60686b
  const white = 0xe4e8ea
  const darkRecess = 0x161a1e

  shell(b, parts, p, lo, eave, grey, shade)
  const L = front.len
  // Setback 3rd-story clerestory penthouse band above main front
  front.ledge(grey, L / 2, eave + 0.55, L + 0.12, 1.12, 0.24, 0.02)
  front.ledge(shade, L / 2, eave + 1.14, L + 0.14, 0.14, 0.28, 0.04)
  front.ledge(shade, L / 2, eave + 0.04, L + 0.14, 0.16, 0.28, 0.14)
  leftWing.ledge(shade, leftWing.len / 2, eave + 0.04, leftWing.len + 0.12, 0.16, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 1.24)
  if (!near) return

  // Clerestory horizontal window band along 3rd-story penthouse
  windowPane(front, L * 0.5, eave + 0.34, L * 0.82, 0.52, 3, 0.26, white)
  // Main projecting bay: wide horizontal white-trimmed upper window + dark recessed garage opening
  windowPane(front, L * 0.52, floor + 2.85, 2.48, 1.48, 1, 0.06, white)
  front.face('flat', darkRecess, L * 0.2, floor, 2.65, 2.18, 0.05)

  // Left recessed wing: tall narrow white-trimmed window + dark lower recess
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.85, 1.12, 1.48, 1, 0.06, white)
  leftWing.face('flat', darkRecess, leftWing.len * 0.2, floor, 1.25, 2.18, 0.05)
}

function buildBrownMansardRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e1 (p[1]->p[2], len 1.99) + projecting right bay e3 (p[3]->p[4], len 4.51)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[1], ...p[2])
  const front = new Wall(b, ...p[3], ...p[4])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const brown = 0x5c4c45
  const shade = 0x483b36
  const mansard = 0x252527
  const darkFrame = 0x1a1c1e
  const darkRecess = 0x141517

  shell(b, parts, p, lo, eave, brown, shade)
  const L = front.len
  // Steep dark charcoal shingle mansard roof cap across main right bay
  front.ledge(mansard, L / 2, eave + 0.34, L + 0.12, 0.72, 0.38, 0.19)
  front.ledge(mansard, L / 2, eave + 0.84, L * 0.72, 0.42, 0.34, 0.17)
  leftWing.ledge(mansard, leftWing.len / 2, eave + 0.16, leftWing.len + 0.12, 0.42, 0.3, 0.15)
  lot.top = Math.max(lot.top, eave + 1.1)
  if (!near) return

  // Horizontal lap siding lines across main brown bay
  for (let y = floor + 2.55; y < eave - 0.1; y += 0.34) {
    front.face('flat', shade, 0, y, L, 0.035, 0.025)
  }
  // Main projecting bay: single large square dark-framed window on right side + dark recessed carport below
  windowPane(front, L * 0.68, floor + 2.95, 1.48, 1.45, 1, 0.06, darkFrame)
  front.face('flat', darkRecess, L * 0.18, floor, 2.95, 2.18, 0.05)

  // Left recessed wing: wide square dark-framed upper window + stepped brown concrete stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.38, 1.48, 1, 0.06, darkFrame)
  leftWing.ledge(brown, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildWhiteVictorianRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e1 (p[1]->p[2], len 2.05) + projecting right bay e3 (p[3]->p[4], len 5.02)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[1], ...p[2])
  const front = new Wall(b, ...p[3], ...p[4])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const white = 0xdfdfd9
  const shade = 0xc5c5bf
  const trim = 0xf2f2ee
  const darkRecess = 0x222428

  shell(b, parts, p, lo, eave, white, shade)
  const L = front.len
  // Ornate projecting 2nd-floor cornice & roof coping
  front.ledge(trim, L / 2, eave + 0.08, L + 0.14, 0.24, 0.32, 0.16)
  front.ledge(trim, L / 2, floor + 4.86, L + 0.12, 0.26, 0.48, 0.24)
  front.ledge(white, L * 0.52, floor + 3.65, L * 0.86, 2.05, 0.38, 0.19)
  leftWing.ledge(trim, leftWing.len / 2, eave + 0.06, leftWing.len + 0.12, 0.2, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.22)
  if (!near) return

  // 3rd-story setback wide transom windows + 2nd-floor projecting 3-part bay window (out > 0.38)
  windowPane(front, L * 0.5, floor + 5.55, 2.95, 1.15, 3, 0.06, trim)
  windowPane(front, L * 0.52, floor + 2.95, 2.85, 1.55, 3, 0.4, trim)
  // Ground floor white horizontal-pane garage door
  front.face('flat', trim, L * 0.16, floor, 2.85, 2.18, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', shade, L * 0.16 + 0.14, gy, 2.57, 0.06, 0.062)
  }

  // Left recessed wing: dark recessed entry door + white porch rail + stepped concrete stair wall
  leftWing.face('flat', darkRecess, leftWing.len * 0.16, floor + 2.65, 1.38, 1.98, 0.05)
  leftWing.face('flat', trim, leftWing.len * 0.1, floor + 4.42, 1.62, 0.08, 0.22)
  leftWing.ledge(white, leftWing.len * 0.5, floor + 0.75, leftWing.len * 0.94, 1.5, 1.25, 0.62)
}

function buildSlateBlueTwinBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e0 (p[0]->p[1], len 1.89) + projecting main bay e2 (p[2]->p[3], len 4.22)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[0], ...p[1])
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x3d4858
  const shade = 0x2f3744
  const mansard = 0x202226
  const white = 0xdce0e4
  const darkGarage = 0x1c2026

  shell(b, parts, p, lo, eave, slate, shade)
  const L = front.len
  // Dark mansard cap across top of setback 3rd story
  front.ledge(mansard, L / 2, eave - 0.3, L + 0.14, 0.68, 0.34, 0.17)
  // Projecting 2nd-floor box bay
  front.ledge(slate, L / 2, floor + 3.85, L * 0.96, 2.35, 0.42, 0.21)
  front.ledge(shade, L / 2, floor + 5.05, L + 0.04, 0.14, 0.48, 0.24)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.12, leftWing.len + 0.12, 0.24, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.14)
  if (!near) return

  // 3rd-story wide clerestory horizontal windows
  windowPane(front, L * 0.5, floor + 5.65, L * 0.78, 1.35, 3, 0.06, white)
  // Projecting 2nd-floor twin tall white-trimmed square windows (out > 0.42)
  windowPane(front, L * 0.28, floor + 2.95, 1.38, 1.75, 1, 0.44, white)
  windowPane(front, L * 0.72, floor + 2.95, 1.38, 1.75, 1, 0.44, white)
  // Small white diamond plaque below between windows + dark horizontal garage door with white muntins
  front.face('flat', white, L * 0.5 - 0.18, floor + 2.1, 0.36, 0.36, 0.05)
  front.face('flat', darkGarage, L * 0.16, floor, 2.75, 2.15, 0.05)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5, floor + 1.98]) {
    front.face('flat', white, L * 0.16 + 0.08, gy, 2.59, 0.045, 0.062)
  }

  // Left recessed wing: upper window + stepped dark slate stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.15, 1.55, 1, 0.06, white)
  leftWing.ledge(slate, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildIceBlueCubeModern(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e7 (p[7]->p[8], len 1.82) + projecting main bay e9 (p[9]->p[10], len 4.55)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[7], ...p[8])
  const front = new Wall(b, ...p[9], ...p[10])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const ice = 0x9eb0b8
  const shade = 0x83949c
  const darkTrim = 0x252c32
  const white = 0xdadfe2

  shell(b, parts, p, lo, eave, ice, shade)
  const L = front.len
  // Bold projecting flat 2nd-floor box + crisp parapet coping at top
  front.ledge(ice, L * 0.46, floor + 3.8, L * 0.92, 2.7, 0.56, 0.28)
  front.ledge(shade, L / 2, eave + 0.08, L + 0.14, 0.2, 0.36, 0.18)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.1, leftWing.len + 0.12, 0.2, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.2)
  if (!near) return

  // 3rd-floor tall dark-framed 3-pane glass penthouse window
  windowPane(front, L * 0.48, floor + 5.65, L * 0.78, 2.15, 3, 0.06, darkTrim)
  // Projecting 2nd-floor wide 3-part window (out > 0.56)
  windowPane(front, L * 0.46, floor + 2.95, L * 0.72, 1.55, 3, 0.58, darkTrim)
  // Ground floor dark grey horizontal-pane garage door + narrow white side door
  front.face('flat', darkTrim, L * 0.12, floor, 2.65, 2.18, 0.05)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', shade, L * 0.12 + 0.14, gy, 2.37, 0.05, 0.062)
  }
  front.face('flat', white, L * 0.8, floor, 0.78, 2.12, 0.05)

  // Left recessed wing: 3rd-floor tall window + small lower window + solid pale privacy wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 5.65, 1.25, 1.75, 1, 0.06, darkTrim)
  windowPane(leftWing, leftWing.len * 0.5, floor + 3.1, 0.62, 0.85, 1, 0.06, darkTrim)
  leftWing.ledge(ice, leftWing.len * 0.5, floor + 0.9, leftWing.len * 0.94, 1.8, 1.25, 0.62)
}

function buildPeriwinklePorthole(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e6 (p[6]->p[7], len 2.22) + projecting main bay e8 (p[8]->p[9], len 4.25)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[6], ...p[7])
  const front = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const peri = 0x66748a
  const shade = 0x525e70
  const white = 0xe0e4e8
  const darkGarage = 0x1c2026

  shell(b, parts, p, lo, eave, peri, shade)
  const L = front.len
  front.ledge(shade, L / 2, eave + 0.06, L + 0.14, 0.18, 0.28, 0.14)
  leftWing.ledge(shade, leftWing.len / 2, eave + 0.04, leftWing.len + 0.12, 0.16, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.18)
  if (!near) return

  // Main projecting bay: large white-trimmed square window on right + distinctive small porthole on left shoulder
  windowPane(front, L * 0.64, floor + 2.95, 1.85, 1.55, 1, 0.06, white)
  front.face('flat', white, L * 0.2 - 0.28, floor + 3.45, 0.56, 0.56, 0.05)
  front.face('flat', darkGarage, L * 0.2 - 0.18, floor + 3.55, 0.36, 0.36, 0.064)
  // Dark charcoal garage door below
  front.face('flat', darkGarage, L * 0.22, floor, 2.55, 2.15, 0.05)

  // Left recessed wing: wide white-trimmed upper window + stepped concrete stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.85, 1.58, 1.65, 2, 0.06, white)
  leftWing.ledge(peri, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildIndigoMansardDeck(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e1 (p[1]->p[2], len 2.03) + projecting main bay e3 (p[3]->p[4], len 4.55)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[1], ...p[2])
  const front = new Wall(b, ...p[3], ...p[4])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const indigo = 0x3e4b64
  const shade = 0x2f3a4f
  const mansard = 0x1f2226
  const white = 0xdfe3e8
  const darkGarage = 0x2a2e34

  shell(b, parts, p, lo, eave, indigo, shade)
  const L = front.len
  // Heavy dark shingle mansard roof band across top
  front.ledge(mansard, L / 2, eave - 0.42, L + 0.14, 0.88, 0.38, 0.19)
  // Projecting 2nd-floor box bay
  front.ledge(indigo, L / 2, floor + 3.8, L * 0.94, 2.38, 0.42, 0.21)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.1, leftWing.len + 0.12, 0.2, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.12)
  if (!near) return

  // 3rd-story wide sliding windows behind slim dark railing
  windowPane(front, L * 0.5, floor + 5.45, L * 0.78, 1.48, 3, 0.06, white)
  front.face('flat', mansard, L * 0.12, floor + 5.98, L * 0.76, 0.055, 0.26)
  front.face('flat', mansard, L * 0.12, floor + 5.25, L * 0.76, 0.055, 0.26)
  // Projecting 2nd-floor wide white-trimmed square window (out > 0.42)
  windowPane(front, L * 0.54, floor + 2.85, 2.25, 1.65, 1, 0.44, white)
  // Ground floor dark horizontal-pane glass garage door
  front.face('flat', darkGarage, L * 0.16, floor, 2.85, 2.18, 0.05)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.92]) {
    front.face('flat', white, L * 0.16 + 0.08, gy, 2.69, 0.045, 0.062)
  }

  // Left recessed wing: stacked upper windows + stepped indigo concrete stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 5.45, 1.25, 1.45, 1, 0.06, white)
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.25, 1.45, 1, 0.06, white)
  leftWing.ledge(indigo, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildBlueHipGarage(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e6 (p[6]->p[7], len 1.99) + projecting main bay e8 (p[8]->p[9], len 4.47)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[6], ...p[7])
  const front = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x345978
  const shade = 0x27445e
  const white = 0xe0e6ea
  const roof = 0x322b29

  shell(b, parts, p, lo, eave, blue, shade)
  const L = front.len
  // Dark hipped roof cap over projecting main bay
  front.ledge(roof, L / 2, eave + 0.24, L + 0.12, 0.52, 0.36, 0.18)
  front.ledge(roof, L / 2, eave + 0.62, L * 0.62, 0.32, 0.32, 0.16)
  leftWing.ledge(roof, leftWing.len / 2, eave + 0.08, leftWing.len + 0.12, 0.24, 0.26, 0.13)
  // Crisp white horizontal belt trim between floors
  front.ledge(white, L / 2, floor + 2.45, L + 0.12, 0.18, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.85)
  if (!near) return

  // Main bay: wide white-trimmed 2-pane window on right + small vertical window on left shoulder
  windowPane(front, L * 0.68, floor + 2.95, 1.85, 1.55, 2, 0.06, white)
  windowPane(front, L * 0.28, floor + 3.15, 0.72, 1.08, 1, 0.06, white)
  // Ground floor blue garage door with crisp white muntin grid
  front.face('flat', shade, L * 0.16, floor, 2.75, 2.15, 0.045)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5, floor + 2.0]) {
    front.face('flat', white, L * 0.16 + 0.08, gy, 2.59, 0.055, 0.062)
  }
  for (const gx of [0.16, 1.02, 1.88, 2.74]) {
    front.face('flat', white, L * 0.16 + gx, floor + 0.04, 0.05, 2.04, 0.062)
  }

  // Left recessed wing: wide white-trimmed upper window + stepped blue concrete stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.85, 1.38, 1.55, 1, 0.06, white)
  leftWing.ledge(blue, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildNavyTwinGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e1 (p[1]->p[2], len 1.97) + projecting main bay e3 (p[3]->p[4], len 4.47)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[1], ...p[2])
  const front = new Wall(b, ...p[3], ...p[4])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const navy = 0x283e66
  const shade = 0x1e2f4f
  const white = 0xdce2e8
  const roof = 0x222528
  const garageWhite = 0xd6dce0

  shell(b, parts, p, lo, eave, navy, shade)
  const L = front.len
  // Low wide gable peak across top of 3rd story + projecting 2nd-floor box bay
  front.ledge(navy, L / 2, eave + 0.28, L * 0.94, 0.56, 0.3, 0.15)
  front.ledge(navy, L / 2, eave + 0.62, L * 0.58, 0.34, 0.3, 0.15)
  front.ledge(navy, L / 2, floor + 3.7, L * 0.94, 2.45, 0.42, 0.21)
  front.ledge(roof, L / 2, floor + 5.02, L + 0.04, 0.26, 0.48, 0.24)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.12, leftWing.len + 0.12, 0.24, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.85)
  if (!near) return

  // 3rd-story twin wide white-trimmed windows
  windowPane(front, L * 0.3, floor + 5.65, 1.52, 1.38, 1, 0.06, white)
  windowPane(front, L * 0.72, floor + 5.65, 1.52, 1.38, 1, 0.06, white)
  // Projecting 2nd-floor bay: wide centered window on right + small vertical window on left shoulder (out > 0.42)
  windowPane(front, L * 0.62, floor + 2.95, 2.15, 1.65, 1, 0.44, white)
  windowPane(front, L * 0.18, floor + 3.25, 0.56, 0.92, 1, 0.44, white)
  // Ground floor white horizontal-pane garage door
  front.face('flat', garageWhite, L * 0.18, floor, 2.75, 2.15, 0.045)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5]) {
    front.face('flat', shade, L * 0.18 + 0.12, gy, 2.51, 0.045, 0.06)
  }

  // Left recessed wing: white-trimmed upper window + stepped navy concrete stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.25, 1.55, 1, 0.06, white)
  leftWing.ledge(navy, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildPeriwinkleOctBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e2 (p[2]->p[3], len 1.91) + projecting main bay e4 (p[4]->p[5], len 4.59)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[2], ...p[3])
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const peri = 0x5c728c
  const shade = 0x495b70
  const white = 0xe0e4e8
  const roof = 0x26282b
  const garageWhite = 0xdadfe4

  shell(b, parts, p, lo, eave, peri, shade)
  const L = front.len
  // Tall 3rd-story dark hipped cap + projecting 2nd-floor bay with dark hip cap
  front.ledge(roof, L / 2, eave + 0.12, L + 0.12, 0.34, 0.32, 0.16)
  front.ledge(peri, L / 2, floor + 3.65, L * 0.94, 2.38, 0.42, 0.21)
  front.ledge(roof, L / 2, floor + 4.94, L + 0.02, 0.26, 0.48, 0.24)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.12, leftWing.len + 0.12, 0.24, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.35)
  if (!near) return

  // 3rd-story twin white-trimmed windows
  windowPane(front, L * 0.3, floor + 5.65, 1.38, 1.45, 1, 0.06, white)
  windowPane(front, L * 0.72, floor + 5.65, 1.55, 1.45, 2, 0.06, white)
  // Projecting 2nd-floor bay: wide window on right + small vertical window on left shoulder (out > 0.42)
  windowPane(front, L * 0.64, floor + 2.95, 2.05, 1.62, 1, 0.44, white)
  windowPane(front, L * 0.22, floor + 3.15, 0.68, 1.12, 1, 0.44, white)
  // Ground floor white horizontal-pane garage door with dark top glass slots
  front.face('flat', garageWhite, L * 0.18, floor, 2.75, 2.15, 0.045)
  for (let i = 0; i < 4; i++) {
    front.face('flat', roof, L * 0.18 + 0.18 + i * 0.62, floor + 1.58, 0.48, 0.32, 0.062)
  }

  // Left recessed wing: white-trimmed upper window + stepped blue-grey concrete stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.25, 1.55, 1, 0.06, white)
  leftWing.ledge(peri, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildCedarModernRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e0 (p[0]->p[1], len 2.06) + projecting main bay e2 (p[2]->p[3], len 4.67)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[0], ...p[1])
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cedar = 0x8d8982
  const shade = 0x75716b
  const warmWood = 0x9c8266
  const darkTrim = 0x1e2024
  const darkGarage = 0x18191b

  shell(b, parts, p, lo, eave, cedar, shade)
  const L = front.len
  // Projecting 2nd-floor cedar box + crisp dark parapet coping at top
  front.ledge(cedar, L / 2, floor + 3.7, L * 0.96, 2.5, 0.46, 0.23)
  front.ledge(shade, L / 2, eave + 0.06, L + 0.12, 0.16, 0.3, 0.15)
  leftWing.ledge(shade, leftWing.len / 2, eave + 0.04, leftWing.len + 0.12, 0.16, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.18)
  if (!near) return

  // 3rd-story recessed deck railing + tall vertical right window
  front.face('flat', darkTrim, L * 0.08, floor + 5.72, L * 0.84, 0.055, 0.28)
  front.face('flat', darkTrim, L * 0.08, floor + 5.05, L * 0.84, 0.055, 0.28)
  windowPane(front, L * 0.84, floor + 5.35, 0.72, 1.48, 1, 0.06, darkTrim)
  // Projecting 2nd-floor box: square dark-framed right window (out > 0.46)
  windowPane(front, L * 0.66, floor + 2.95, 1.48, 1.48, 1, 0.48, darkTrim)
  // Subtle vertical wood siding lines across projecting box
  for (let u = 0.35; u < L * 0.9; u += 0.42) {
    if (u > L * 0.66 - 0.82 && u < L * 0.66 + 0.82) continue
    front.face('flat', shade, u, floor + 2.52, 0.03, 2.36, 0.47)
  }
  // Ground floor dark garage framed in warm cedar wood
  front.face('flat', warmWood, L * 0.08, floor, 3.25, 2.38, 0.04)
  front.face('flat', darkGarage, L * 0.16, floor, 2.65, 2.15, 0.055)

  // Left recessed wing: tall 3rd-floor window, dark 2nd-floor entry alcove, solid weathered cedar stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 5.15, 1.15, 1.55, 1, 0.06, darkTrim)
  leftWing.face('flat', darkGarage, leftWing.len * 0.18, floor + 2.65, 1.32, 1.95, 0.05)
  leftWing.ledge(cedar, leftWing.len * 0.5, floor + 0.88, leftWing.len * 0.94, 1.76, 1.25, 0.62)
}

function buildCoralBoxModern(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e1 (p[1]->p[2], len 2.17) + projecting main bay e3 (p[3]->p[4], len 4.31)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[1], ...p[2])
  const front = new Wall(b, ...p[3], ...p[4])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const coral = 0xa04a4d
  const coralShade = 0x853b3e
  const slate = 0x5d646b
  const slateShade = 0x4a5056
  const tan = 0xbfb5a2
  const white = 0xe2e4e6
  const darkGarage = 0x181a1c

  shell(b, parts, p, lo, eave, slate, slateShade)
  const L = front.len
  // 3rd-story warm tan setback penthouse with thin overhanging eave
  const phH = Math.max(1.8, eave - (floor + 5.25))
  front.ledge(tan, L / 2, floor + 5.25 + phH / 2, L * 0.96, phH, 0.16, 0.02)
  front.ledge(slateShade, L / 2, eave + 0.08, L + 0.18, 0.18, 0.44, 0.18)
  // Bold coral-terracotta projecting 2nd-floor box
  front.ledge(coral, L / 2, floor + 3.8, L * 0.98, 2.7, 0.52, 0.26)
  front.ledge(coralShade, L / 2, floor + 5.18, L + 0.04, 0.12, 0.56, 0.28)
  leftWing.ledge(slateShade, leftWing.len / 2, eave + 0.04, leftWing.len + 0.12, 0.16, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.22)
  if (!near) return

  // 3rd-story wide horizontal window on warm tan penthouse
  windowPane(front, L * 0.5, floor + 5.85, L * 0.72, 1.38, 2, 0.12, white)
  // Coral projecting 2nd-floor box: wide centered white-trimmed square window (out > 0.52)
  windowPane(front, L * 0.58, floor + 2.95, 2.15, 1.62, 2, 0.54, white)
  // Dark garage below
  front.face('flat', darkGarage, L * 0.16, floor, 2.75, 2.18, 0.05)

  // Left recessed wing: slate-grey body with stacked square white-trimmed windows + dark lower stair recess
  windowPane(leftWing, leftWing.len * 0.5, floor + 5.65, 1.28, 1.48, 1, 0.06, white)
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.28, 1.48, 1, 0.06, white)
  leftWing.face('flat', darkGarage, leftWing.len * 0.18, floor, 1.38, 2.05, 0.05)
}

function buildCharcoalArchHip(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e2 (p[2]->p[3], len 1.98) + projecting main bay e4 (p[4]->p[5], len 4.63)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[2], ...p[3])
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const charcoal = 0x343436
  const shade = 0x262628
  const white = 0xdde0e2
  const roof = 0x201f21

  shell(b, parts, p, lo, eave, charcoal, shade)
  const L = front.len
  // Dark hipped roof cap over projecting main bay
  front.ledge(roof, L / 2, eave + 0.26, L + 0.14, 0.54, 0.38, 0.19)
  front.ledge(roof, L / 2, eave + 0.64, L * 0.64, 0.32, 0.34, 0.17)
  leftWing.ledge(roof, leftWing.len / 2, eave + 0.08, leftWing.len + 0.12, 0.24, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.88)
  if (!near) return

  // Crisp white-trimmed centered arched-top window (upper rounded band hints arch)
  windowPane(front, L * 0.52, floor + 2.95, 2.05, 1.55, 2, 0.06, white)
  front.face('flat', white, L * 0.52 - 0.82, floor + 4.46, 1.64, 0.24, 0.055)
  front.face('flat', shade, L * 0.52 - 0.68, floor + 4.46, 1.36, 0.16, 0.064)
  // Dark charcoal garage door below + small white diamond plaque to its left
  front.face('flat', shade, L * 0.28, floor, 2.75, 2.18, 0.045)
  front.face('flat', white, L * 0.18 - 0.16, floor + 1.45, 0.32, 0.32, 0.055)

  // Left recessed wing: white-trimmed upper window + dark lower stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.25, 1.55, 1, 0.06, white)
  leftWing.ledge(charcoal, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildSkyBlueHipDark(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e2 (p[2]->p[3], len 2.07) + projecting main bay e4 (p[4]->p[5], len 4.70)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[2], ...p[3])
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const skyBlue = 0x8eaac4
  const shade = 0x7690a8
  const darkChar = 0x2d2c30
  const white = 0xdce2e8
  const darkGarage = 0x1c1d20

  shell(b, parts, p, lo, eave, skyBlue, shade)
  const L = front.len
  // Dark charcoal 3rd-story setback/mansard band across top
  const topH = Math.max(1.4, eave - (floor + 5.05))
  front.ledge(darkChar, L / 2, floor + 5.05 + topH / 2, L + 0.06, topH, 0.24, 0.06)
  front.ledge(darkChar, L / 2, eave + 0.14, L + 0.14, 0.3, 0.34, 0.17)
  // Pale sky-blue projecting 2nd-floor box
  front.ledge(skyBlue, L / 2, floor + 3.7, L * 0.96, 2.5, 0.46, 0.23)
  front.ledge(shade, L / 2, floor + 4.98, L + 0.02, 0.14, 0.5, 0.25)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.1, leftWing.len + 0.12, 0.22, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.32)
  if (!near) return

  // 3rd-story wide white-trimmed horizontal window
  windowPane(front, L * 0.5, floor + 5.45, L * 0.72, 1.38, 3, 0.18, white)
  // Pale sky-blue projecting 2nd-floor box: wide centered white-trimmed square window (out > 0.46)
  windowPane(front, L * 0.58, floor + 2.95, 2.25, 1.62, 2, 0.48, white)
  // Dark charcoal garage door below
  front.face('flat', darkGarage, L * 0.18, floor, 2.85, 2.18, 0.05)

  // Left recessed wing: white-trimmed upper window + stepped blue-grey stair wall below
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.28, 1.55, 1, 0.06, white)
  leftWing.ledge(skyBlue, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildLimeHipRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e2 (p[2]->p[3], len 1.80) + projecting main bay e4 (p[4]->p[5], len 4.53)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[2], ...p[3])
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const lime = 0x8aa867
  const shade = 0x6f8952
  const roof = 0x4e392f
  const white = 0xe2e4e6
  const redDoor = 0x8b3a3a
  const darkGarage = 0x3b2a26

  shell(b, parts, p, lo, eave, lime, shade)
  const L = front.len
  // Lime 3rd-story setback penthouse band with thin eave
  front.ledge(lime, L / 2, eave - 0.65, L * 0.94, 1.3, 0.16, 0.02)
  front.ledge(shade, L / 2, eave + 0.04, L + 0.1, 0.14, 0.28, 0.1)
  // Projecting 2nd-floor bay + dark brown hipped roof cap
  front.ledge(lime, L / 2, floor + 3.7, L * 0.96, 2.5, 0.44, 0.22)
  front.ledge(roof, L / 2, floor + 5.02, L + 0.06, 0.28, 0.5, 0.25)
  front.ledge(roof, L / 2, floor + 5.26, L * 0.68, 0.24, 0.44, 0.22)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.12, leftWing.len + 0.12, 0.2, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.22)
  if (!near) return

  // 3rd-story wide horizontal white-trimmed window
  windowPane(front, L * 0.48, floor + 5.45, L * 0.72, 1.12, 3, 0.14, white)
  // Projecting 2nd-floor bay: wide white-trimmed square window on right + small plaque on left (out > 0.44)
  windowPane(front, L * 0.66, floor + 2.95, 1.95, 1.58, 2, 0.46, white)
  front.face('flat', shade, L * 0.24 - 0.18, floor + 3.65, 0.36, 0.42, 0.45)
  // Ground floor recessed reddish-brown horizontal-pane garage door + narrow red entry door on right
  front.face('flat', darkGarage, L * 0.14, floor, 2.65, 2.12, 0.05)
  for (const gy of [floor + 0.52, floor + 1.04, floor + 1.56]) {
    front.face('flat', shade, L * 0.14 + 0.12, gy, 2.41, 0.05, 0.062)
  }
  front.face('flat', redDoor, L * 0.78, floor, 0.76, 2.08, 0.05)

  // Left recessed wing: white-trimmed upper window + lime stepped stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.18, 1.52, 1, 0.06, white)
  leftWing.ledge(lime, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildTerracottaGableRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e2 (p[2]->p[3], len 2.13) + projecting main bay e4 (p[4]->p[5], len 4.40)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[2], ...p[3])
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const terra = 0x9e5e58
  const shade = 0x804945
  const white = 0xe0e2e4
  const roof = 0x28272a
  const darkGarage = 0x1c1d20

  shell(b, parts, p, lo, eave, terra, shade)
  const L = front.len
  // Pitched gable cap at 3rd-story top
  front.ledge(terra, L / 2, eave + 0.24, L * 0.92, 0.48, 0.28, 0.14)
  front.ledge(terra, L / 2, eave + 0.58, L * 0.58, 0.34, 0.28, 0.14)
  front.ledge(white, L / 2, eave + 0.8, L * 0.32, 0.16, 0.32, 0.16)
  // Projecting 2nd-floor bay + pitched gable trim
  front.ledge(terra, L / 2, floor + 3.7, L * 0.94, 2.45, 0.42, 0.21)
  front.ledge(roof, L / 2, floor + 5.0, L + 0.04, 0.24, 0.48, 0.24)
  front.ledge(terra, L / 2, floor + 5.24, L * 0.54, 0.28, 0.44, 0.22)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.12, leftWing.len + 0.12, 0.22, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.92)
  if (!near) return

  // 3rd-story arched-top right window + small left vertical window
  windowPane(front, L * 0.64, floor + 5.65, 1.52, 1.48, 1, 0.06, white)
  front.face('flat', white, L * 0.64 - 0.62, floor + 7.1, 1.24, 0.2, 0.055)
  windowPane(front, L * 0.22, floor + 5.75, 0.62, 1.15, 1, 0.06, white)
  // Projecting 2nd-floor bay: wide right window + small left vertical window (out > 0.42)
  windowPane(front, L * 0.62, floor + 2.95, 1.95, 1.58, 2, 0.44, white)
  windowPane(front, L * 0.2, floor + 3.15, 0.58, 1.05, 1, 0.44, white)
  // Ground floor dark shadowed garage/entry
  front.face('flat', darkGarage, L * 0.16, floor, 2.85, 2.18, 0.05)

  // Left recessed wing: white-trimmed upper windows + terracotta lower stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 5.55, 1.18, 1.42, 1, 0.06, white)
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.18, 1.42, 1, 0.06, white)
  leftWing.ledge(terra, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildSageBoxModern(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e0 (p[0]->p[1], len 1.50) + projecting main bay e2 (p[2]->p[3], len 4.50)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[0], ...p[1])
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0x7b8582
  const shade = 0x636c69
  const white = 0xe0e4e6
  const darkGarage = 0x1c1e20

  shell(b, parts, p, lo, eave, sage, shade)
  const L = front.len
  // Projecting 2nd-floor cube bay + crisp flat parapet coping at top
  front.ledge(sage, L / 2, floor + 3.7, L * 0.96, 2.5, 0.48, 0.24)
  front.ledge(shade, L / 2, floor + 4.98, L + 0.04, 0.14, 0.52, 0.26)
  front.ledge(shade, L / 2, eave + 0.06, L + 0.14, 0.18, 0.32, 0.16)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.12, leftWing.len + 0.12, 0.2, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.2)
  if (!near) return

  // 3rd-story wide white-trimmed horizontal clerestory window on right
  windowPane(front, L * 0.64, floor + 5.55, 2.15, 1.18, 2, 0.06, white)
  // Projecting 2nd-floor cube bay: square white-trimmed window (out > 0.48)
  windowPane(front, L * 0.42, floor + 3.05, 1.58, 1.48, 1, 0.5, white)
  // Ground floor dark recessed garage opening
  front.face('flat', darkGarage, L * 0.28, floor, 2.55, 2.18, 0.05)

  // Left recessed wing: narrow upper window + stepped sage stair wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 0.95, 1.45, 1, 0.06, white)
  leftWing.ledge(sage, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildIceGlassModern(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e2 (p[2]->p[3], len 2.05) + projecting main bay e4 (p[4]->p[5], len 4.44)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[2], ...p[3])
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const ice = 0xaab4ba
  const shade = 0x8c969c
  const slateBase = 0x2d323a
  const darkTrim = 0x24282c
  const garageLight = 0x8d959b

  shell(b, parts, p, lo, eave, ice, shade)
  const L = front.len
  // Thin overhanging 3rd-story penthouse eave
  front.ledge(ice, L / 2, eave + 0.06, L + 0.16, 0.16, 0.42, 0.18)
  // Projecting 2nd-floor flat modern box bay
  front.ledge(ice, L / 2, floor + 3.7, L * 0.96, 2.5, 0.48, 0.24)
  front.ledge(shade, L / 2, floor + 4.98, L + 0.04, 0.12, 0.52, 0.26)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.1, leftWing.len + 0.12, 0.18, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.2)
  if (!near) return

  // 3rd-story wide full-height 3-pane glazing behind slim dark deck railing
  windowPane(front, L * 0.5, floor + 5.25, L * 0.84, 2.15, 3, 0.06, darkTrim)
  front.face('flat', darkTrim, L * 0.08, floor + 5.95, L * 0.84, 0.055, 0.28)
  front.face('flat', darkTrim, L * 0.08, floor + 5.25, L * 0.84, 0.055, 0.28)
  // Projecting 2nd-floor box: wide 3-pane dark-framed window (out > 0.48)
  windowPane(front, L * 0.56, floor + 2.95, 2.65, 1.55, 3, 0.5, darkTrim)
  // Ground floor dark slate base + frosted glass-pane garage door + small pale entry door
  front.face('flat', slateBase, 0, floor, L, 2.42, 0.03)
  front.face('flat', garageLight, L * 0.22, floor, 2.15, 2.12, 0.05)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5, floor + 1.98]) {
    front.face('flat', darkTrim, L * 0.22 + 0.08, gy, 1.99, 0.045, 0.062)
  }
  front.face('flat', ice, L * 0.78, floor, 0.78, 2.08, 0.05)

  // Left recessed wing: 3rd-story window, small vertical lower window, solid light-grey patio privacy wall
  windowPane(leftWing, leftWing.len * 0.5, floor + 5.45, 1.32, 1.55, 1, 0.06, darkTrim)
  windowPane(leftWing, leftWing.len * 0.5, floor + 3.15, 0.58, 0.92, 1, 0.06, darkTrim)
  leftWing.ledge(ice, leftWing.len * 0.5, floor + 0.88, leftWing.len * 0.96, 1.76, 1.25, 0.62)
}

function buildSkyBlueGableRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e0 (p[0]->p[1], len 7.60)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const skyBlue = 0x6f9ed6
  const shade = 0x5580b5
  const white = 0xe8edf2
  const darkDoor = 0x162544
  const roof = 0x5a5856

  shell(b, parts, p, lo, eave, skyBlue, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.28, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(skyBlue, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  front.ledge(skyBlue, L * 0.74, eave + 0.24, L * 0.46, 0.48, 0.46, 0.23)
  front.ledge(skyBlue, L * 0.74, eave + 0.62, L * 0.3, 0.34, 0.46, 0.23)
  front.ledge(skyBlue, L * 0.74, eave + 0.9, L * 0.14, 0.22, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 1.05)
  if (!near) return

  for (let y = floor + 2.5; y < eave - 0.1; y += 0.32) {
    front.face('flat', shade, 0, y, L * 0.48, 0.03, 0.025)
  }
  windowPane(front, L * 0.24, floor + 2.95, 1.85, 1.55, 3, 0.06, white)
  front.face('flat', shade, L * 0.06, floor, 2.65, 2.15, 0.045)
  front.face('flat', white, L * 0.06, floor + 2.1, 2.65, 0.08, 0.062)
  for (const gy of [floor + 0.45, floor + 0.9, floor + 1.35, floor + 1.8]) {
    front.face('flat', skyBlue, L * 0.06 + 0.1, gy, 2.45, 0.06, 0.06)
  }

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, white)
  front.face('flat', shade, L * 0.74 - 1.04, floor + 2.95, 0.3, 1.52, 0.495)
  front.face('flat', shade, L * 0.74 + 0.74, floor + 2.95, 0.3, 1.52, 0.495)
  front.face('flat', darkDoor, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildMustardModernRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing Moraga St front: projecting left (west) bay e7 (p[7]->p[0], len 4.28) + recessed right (east) wing e1 (p[1]->p[2], len 2.03)
  // Looking north: u=0 is left (west), u=L is right (east)
  const front = new Wall(b, ...p[7], ...p[0])
  const rightWing = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const mustard = 0xc8a462
  const shade = 0xa6854a
  const panelGrey = 0xb8bcc0
  const darkTrim = 0x222528
  const garageGrey = 0x4d5052

  shell(b, parts, p, lo, eave, mustard, shade)
  const L = front.len
  front.ledge(panelGrey, L / 2, eave + 0.06, L + 0.16, 0.16, 0.42, 0.18)
  front.ledge(mustard, L / 2, floor + 4.05, L * 0.98, 3.2, 0.48, 0.24)
  rightWing.ledge(panelGrey, rightWing.len / 2, eave - 0.1, rightWing.len + 0.12, 0.18, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.2)
  if (!near) return

  windowPane(front, L * 0.5, floor + 5.85, L * 0.86, 1.38, 3, 0.06, darkTrim)
  windowPane(front, L * 0.42, floor + 3.05, 1.62, 1.52, 1, 0.5, darkTrim)
  front.face('flat', garageGrey, L * 0.16, floor, 2.55, 2.12, 0.05)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5]) {
    front.face('flat', darkTrim, L * 0.16 + 0.1, gy, 2.35, 0.04, 0.062)
  }

  rightWing.face('flat', panelGrey, 0, floor + 2.45, rightWing.len, eave - (floor + 2.45), 0.03)
  windowPane(rightWing, rightWing.len * 0.5, floor + 3.05, 1.25, 1.55, 1, 0.06, darkTrim)
  rightWing.face('flat', panelGrey, rightWing.len * 0.22, floor, 1.12, 2.08, 0.045)
  rightWing.face('flat', darkTrim, rightWing.len * 0.28, floor + 0.1, 0.88, 1.88, 0.06)
}

function buildCreamHipRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing Moraga St front: projecting left (west) bay e4 (p[4]->p[5], len 4.27) + recessed right (east) wing e6 (p[6]->p[7], len 2.02)
  // Looking north: u=0 is left (west), u=L is right (east)
  const front = new Wall(b, ...p[4], ...p[5])
  const rightWing = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xdccba8
  const shade = 0xbfa982
  const roof = 0x2a312e
  const white = 0xe6e8e8
  const garageGrey = 0x4e5252

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  front.ledge(roof, L / 2, eave + 0.24, L + 0.12, 0.5, 0.36, 0.18)
  front.ledge(roof, L / 2, eave + 0.58, L * 0.62, 0.3, 0.32, 0.16)
  rightWing.ledge(roof, rightWing.len / 2, eave + 0.08, rightWing.len + 0.12, 0.24, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.82)
  if (!near) return

  windowPane(front, L * 0.32, floor + 2.95, 1.58, 1.58, 2, 0.06, white)
  front.face('flat', shade, L * 0.78 - 0.18, floor + 3.35, 0.36, 0.78, 0.045)
  front.face('flat', garageGrey, L * 0.18, floor, 2.55, 2.12, 0.05)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', roof, L * 0.18 + 0.1, gy, 2.35, 0.04, 0.062)
  }

  windowPane(rightWing, rightWing.len * 0.5, floor + 2.85, 1.38, 1.65, 2, 0.06, white)
  rightWing.ledge(cream, rightWing.len * 0.5, floor + 0.9, rightWing.len * 0.94, 1.8, 1.25, 0.62)
}

function buildPowderBlueHipRow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing Moraga St front: projecting left (west) bay e4 (p[4]->p[5], len 4.36) + recessed right (east) wing e6 (p[6]->p[7], len 2.08)
  // Looking north: u=0 is left (west), u=L is right (east)
  const front = new Wall(b, ...p[4], ...p[5])
  const rightWing = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const powderBlue = 0x92a4b4
  const shade = 0x768796
  const roof = 0x6b5244
  const darkTrim = 0x2c3c4c
  const brightBlue = 0x2a88c0

  shell(b, parts, p, lo, eave, powderBlue, shade)
  const L = front.len
  front.ledge(roof, L / 2, eave + 0.24, L + 0.12, 0.5, 0.36, 0.18)
  front.ledge(roof, L / 2, eave + 0.58, L * 0.62, 0.3, 0.32, 0.16)
  rightWing.ledge(roof, rightWing.len / 2, eave + 0.08, rightWing.len + 0.12, 0.24, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.82)
  if (!near) return

  windowPane(front, L * 0.32, floor + 3.05, 1.72, 1.38, 1, 0.06, darkTrim)
  front.face('flat', brightBlue, L * 0.2, floor, 2.55, 2.08, 0.05)
  front.face('flat', darkTrim, L * 0.2 + 0.14, floor + 1.56, 2.27, 0.34, 0.062)

  windowPane(rightWing, rightWing.len * 0.5, floor + 3.05, 1.38, 1.48, 1, 0.06, darkTrim)
  rightWing.ledge(powderBlue, rightWing.len * 0.5, floor + 0.78, rightWing.len * 0.94, 1.56, 1.25, 0.62)
}

function buildGreigeShutter48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e6 (p[6]->p[7], len 7.47)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const greige = 0xb2aea5
  const shade = 0x949087
  const white = 0xe8e8e4
  const roof = 0x5e5b55
  const darkEntry = 0x222222

  shell(b, parts, p, lo, eave, greige, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(greige, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  front.ledge(roof, L * 0.74, eave + 0.2, L * 0.52, 0.4, 0.5, 0.25)
  front.ledge(roof, L * 0.74, eave + 0.5, L * 0.34, 0.24, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 0.65)
  if (!near) return

  for (let y = floor + 2.5; y < eave - 0.1; y += 0.32) {
    front.face('flat', shade, 0, y, L * 0.48, 0.03, 0.025)
  }
  windowPane(front, L * 0.24, floor + 2.95, 1.55, 1.52, 2, 0.06, white)
  front.face('flat', shade, L * 0.06, floor, 2.55, 2.12, 0.045)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5]) {
    front.face('flat', greige, L * 0.06 + 0.12, gy, 2.31, 0.05, 0.06)
  }

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, white)
  front.face('flat', shade, L * 0.74 - 1.04, floor + 2.95, 0.3, 1.52, 0.495)
  front.face('flat', shade, L * 0.74 + 0.74, floor + 2.95, 0.3, 1.52, 0.495)
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildOliveMaroon48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e0 (p[0]->p[1], len 7.35)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const olive = 0x465249
  const shade = 0x343d36
  const white = 0xe2e4e4
  const maroon = 0x6c4246
  const roof = 0x524640
  const darkEntry = 0x161816

  shell(b, parts, p, lo, eave, olive, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(olive, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  front.ledge(roof, L * 0.74, eave + 0.2, L * 0.52, 0.4, 0.5, 0.25)
  front.ledge(roof, L * 0.74, eave + 0.5, L * 0.34, 0.24, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 0.65)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.55, 1.52, 2, 0.06, white)
  front.face('flat', maroon, L * 0.06, floor, 2.55, 2.12, 0.05)
  front.face('flat', shade, L * 0.06 + 1.25, floor + 0.04, 0.05, 2.04, 0.062)

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, white)
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildLavenderShutter48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e6 (p[6]->p[7], len 7.47)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const lav = 0xb2bac8
  const shade = 0x9099a8
  const shutter = 0x6a7688
  const white = 0xe4e8ec
  const roof = 0x564e48
  const darkEntry = 0x1a1e24

  shell(b, parts, p, lo, eave, lav, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(lav, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  front.ledge(lav, L * 0.74, eave + 0.24, L * 0.46, 0.48, 0.46, 0.23)
  front.ledge(lav, L * 0.74, eave + 0.62, L * 0.3, 0.34, 0.46, 0.23)
  front.ledge(lav, L * 0.74, eave + 0.9, L * 0.14, 0.22, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 1.05)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.72, 1.52, 3, 0.06, white)
  front.face('flat', shutter, L * 0.24 - 1.18, floor + 2.95, 0.3, 1.52, 0.055)
  front.face('flat', shutter, L * 0.24 + 0.88, floor + 2.95, 0.3, 1.52, 0.055)
  front.face('flat', shutter, L * 0.06, floor, 2.55, 2.12, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', white, L * 0.06 + 0.1, gy, 2.35, 0.045, 0.062)
  }

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, white)
  front.face('flat', shutter, L * 0.74 - 1.04, floor + 2.95, 0.3, 1.52, 0.495)
  front.face('flat', shutter, L * 0.74 + 0.74, floor + 2.95, 0.3, 1.52, 0.495)
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildWarmTaupeHip48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e6 (p[6]->p[7], len 7.47)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0x9e9a92
  const shade = 0x827e76
  const white = 0xe6e6e2
  const roof = 0x554c46
  const darkGarage = 0x323438

  shell(b, parts, p, lo, eave, taupe, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(taupe, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  front.ledge(roof, L * 0.74, eave + 0.2, L * 0.52, 0.4, 0.5, 0.25)
  front.ledge(roof, L * 0.74, eave + 0.5, L * 0.34, 0.24, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 0.65)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.55, 1.52, 2, 0.06, white)
  front.face('flat', darkGarage, L * 0.06, floor, 2.55, 2.12, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', white, L * 0.06 + 0.1, gy, 2.35, 0.045, 0.062)
  }

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, white)
  front.face('flat', darkGarage, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildTealHipGreatHwy(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e0 (p[0]->p[1], len 2.02) + projecting main bay e2 (p[2]->p[3], len 4.28)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[0], ...p[1])
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const teal = 0x3e5676
  const shade = 0x2e415a
  const roof = 0x242224
  const white = 0xdce2e8
  const garageBlue = 0x526986

  shell(b, parts, p, lo, eave, teal, shade)
  const L = front.len
  front.ledge(roof, L / 2, eave + 0.24, L + 0.12, 0.5, 0.36, 0.18)
  front.ledge(roof, L / 2, eave + 0.58, L * 0.62, 0.3, 0.32, 0.16)
  leftWing.ledge(roof, leftWing.len / 2, eave + 0.08, leftWing.len + 0.12, 0.24, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.82)
  if (!near) return

  windowPane(front, L * 0.64, floor + 2.95, 1.85, 1.55, 1, 0.06, white)
  front.face('flat', garageBlue, L * 0.18, floor, 2.55, 2.12, 0.05)
  front.face('flat', roof, L * 0.18 + 0.14, floor + 1.56, 2.27, 0.3, 0.062)

  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.25, 1.52, 1, 0.06, white)
  leftWing.ledge(teal, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildButterGable48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e6 (p[6]->p[7], len 7.32)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const butter = 0xddd2ae
  const shade = 0xc2b58e
  const white = 0xecedec
  const roof = 0x55473f
  const darkEntry = 0x1e1d1c

  shell(b, parts, p, lo, eave, butter, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(butter, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  front.ledge(butter, L * 0.74, eave + 0.24, L * 0.46, 0.48, 0.46, 0.23)
  front.ledge(butter, L * 0.74, eave + 0.62, L * 0.3, 0.34, 0.46, 0.23)
  front.ledge(butter, L * 0.74, eave + 0.9, L * 0.14, 0.22, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 1.05)
  if (!near) return

  for (let y = floor + 2.5; y < eave - 0.1; y += 0.32) {
    front.face('flat', shade, 0, y, L * 0.48, 0.03, 0.025)
  }
  windowPane(front, L * 0.24, floor + 2.95, 1.72, 1.52, 3, 0.06, white)
  front.face('flat', white, L * 0.06, floor, 2.55, 2.12, 0.045)
  for (let i = 0; i < 4; i++) {
    front.face('flat', darkEntry, L * 0.06 + 0.16 + i * 0.58, floor + 1.48, 0.46, 0.26, 0.062)
  }

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, white)
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildAquaDecoPorthole(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e0 (p[0]->p[1], len 1.77) + projecting main bay e2 (p[2]->p[3], len 4.44)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[0], ...p[1])
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const aqua = 0x4b748a
  const shade = 0x3a5c6e
  const white = 0xe4eaec
  const darkGarage = 0x222c34

  shell(b, parts, p, lo, eave, aqua, shade)
  const L = front.len
  // Stepped Art Deco parapet cap
  front.ledge(aqua, L / 2, eave + 0.12, L + 0.1, 0.26, 0.3, 0.15)
  front.ledge(aqua, L / 2, eave + 0.32, L * 0.6, 0.22, 0.3, 0.15)
  leftWing.ledge(shade, leftWing.len / 2, eave + 0.04, leftWing.len + 0.12, 0.16, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.46)
  if (!near) return

  // Streamline Moderne white horizontal speed-line belt stripes
  for (const sy of [floor + 2.45, floor + 2.58, floor + 2.71]) {
    front.face('flat', white, 0, sy, L, 0.055, 0.05)
  }
  windowPane(front, L * 0.64, floor + 3.05, 1.85, 1.52, 1, 0.06, white)
  front.face('flat', white, L * 0.22 - 0.28, floor + 3.55, 0.56, 0.56, 0.05)
  front.face('flat', darkGarage, L * 0.22 - 0.18, floor + 3.65, 0.36, 0.36, 0.064)

  front.face('flat', darkGarage, L * 0.18, floor, 2.55, 2.12, 0.045)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5, floor + 1.98]) {
    front.face('flat', white, L * 0.18 + 0.08, gy, 2.39, 0.045, 0.062)
  }
  for (const gx of [0.18, 0.96, 1.74, 2.52]) {
    front.face('flat', white, L * 0.18 + gx, floor + 0.04, 0.045, 2.02, 0.062)
  }

  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.18, 1.52, 1, 0.06, white)
  leftWing.ledge(aqua, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildSlateBlueOctBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e2 (p[2]->p[3], len 2.04) + projecting main bay e4 (p[4]->p[5], len 4.36)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[2], ...p[3])
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x66788e
  const shade = 0x506074
  const roof = 0x282c32
  const white = 0xe0e4e8
  const garageWhite = 0xdce0e4

  shell(b, parts, p, lo, eave, slate, shade)
  const L = front.len
  // 3rd-story dark hipped octagonal turret cap
  front.ledge(roof, L / 2, eave + 0.16, L + 0.12, 0.34, 0.34, 0.17)
  front.ledge(roof, L / 2, eave + 0.44, L * 0.66, 0.24, 0.3, 0.15)
  // Projecting 2nd-floor box bay + dark hip cap
  front.ledge(slate, L / 2, floor + 3.7, L * 0.94, 2.45, 0.44, 0.22)
  front.ledge(roof, L / 2, floor + 4.98, L + 0.04, 0.26, 0.5, 0.25)
  leftWing.ledge(shade, leftWing.len / 2, eave - 0.12, leftWing.len + 0.12, 0.22, 0.24, 0.12)
  lot.top = Math.max(lot.top, eave + 0.62)
  if (!near) return

  windowPane(front, L * 0.32, floor + 5.65, 1.32, 1.48, 1, 0.06, white)
  windowPane(front, L * 0.68, floor + 5.65, 1.32, 1.48, 1, 0.06, white)
  windowPane(front, L * 0.64, floor + 2.95, 1.95, 1.55, 1, 0.46, white)
  windowPane(front, L * 0.2, floor + 3.15, 0.62, 1.05, 1, 0.46, white)

  front.face('flat', garageWhite, L * 0.18, floor, 2.55, 2.12, 0.045)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5]) {
    front.face('flat', shade, L * 0.18 + 0.12, gy, 2.31, 0.045, 0.06)
  }

  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.25, 1.52, 1, 0.06, white)
  leftWing.ledge(slate, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

function buildTangerine48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e3 (p[3]->p[4], len 7.05)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[3], ...p[4])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const orange = 0xc47e34
  const shade = 0xa06424
  const white = 0xecece8
  const darkTrim = 0x222020
  const roof = 0x52423a
  const darkEntry = 0x1c1a18

  shell(b, parts, p, lo, eave, orange, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  // Projecting flat-parapet right box bay
  const bayH = eave + 0.18 - (floor + 2.45)
  front.ledge(orange, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, eave + 0.22, L * 0.54, 0.1, 0.52, 0.26)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  lot.top = Math.max(lot.top, eave + 0.3)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.65, 1.52, 3, 0.06, darkTrim)
  front.face('flat', white, L * 0.05, floor, 2.5, 2.12, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', shade, L * 0.05 + 0.12, gy, 2.26, 0.045, 0.06)
  }

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, darkTrim)
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildSageCorner48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // NE corner of 48th Ave & Lawton St: east front e0 (p[0]->p[1], len 7.71), north side e1 (p[1]->p[2], len 10.68)
  const front = new Wall(b, ...p[0], ...p[1])
  const north = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0x5c685c
  const shade = 0x465246
  const shutter = 0x2d382e
  const white = 0xdde0de
  const roof = 0x26282a
  const garage = 0x4c5848

  shell(b, parts, p, lo, eave, sage, shade)
  const L = front.len
  const NL = north.len
  // Dark hipped roof cap on both east front and north side
  front.ledge(roof, L / 2, eave + 0.24, L + 0.16, 0.5, 0.36, 0.18)
  front.ledge(roof, L / 2, eave + 0.58, L * 0.66, 0.3, 0.32, 0.16)
  north.ledge(roof, NL / 2, eave + 0.24, NL + 0.16, 0.5, 0.36, 0.18)
  north.ledge(roof, NL / 2, eave + 0.58, NL * 0.72, 0.3, 0.32, 0.16)
  lot.top = Math.max(lot.top, eave + 0.82)
  if (!near) return

  // East 48th Ave front
  windowPane(front, L * 0.24, floor + 2.95, 1.52, 1.52, 2, 0.06, white)
  windowPane(front, L * 0.72, floor + 2.95, 1.48, 1.52, 2, 0.06, white)
  front.face('flat', garage, L * 0.06, floor, 2.55, 2.12, 0.05)
  front.face('flat', shutter, L * 0.64, floor, 1.25, 2.08, 0.05)

  // North Lawton St side wall: stacked white-trimmed shuttered windows
  windowPane(north, NL * 0.58, floor + 2.95, 1.38, 1.28, 2, 0.06, white)
  north.face('flat', shutter, NL * 0.58 - 1.0, floor + 2.95, 0.28, 1.28, 0.055)
  north.face('flat', shutter, NL * 0.58 + 0.72, floor + 2.95, 0.28, 1.28, 0.055)
  windowPane(north, NL * 0.58, floor + 0.75, 1.32, 1.2, 2, 0.06, white)
  north.face('flat', shutter, NL * 0.58 - 0.96, floor + 0.75, 0.28, 1.2, 0.055)
  north.face('flat', shutter, NL * 0.58 + 0.68, floor + 0.75, 0.28, 1.2, 0.055)
  // Upper bay window corner on north-east edge
  windowPane(north, NL * 0.14, floor + 2.95, 1.32, 1.42, 2, 0.06, white)
  north.face('flat', shutter, NL * 0.14 - 0.96, floor + 2.95, 0.28, 1.42, 0.055)
  north.face('flat', shutter, NL * 0.14 + 0.68, floor + 2.95, 0.28, 1.42, 0.055)
}

function buildPlumCornerGreatHwy(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // NW corner of Great Highway & Lawton St: west front e2 (p[2]->p[3], len 7.82)
  // Looking east: u=0 is left (north), u=L is right (south)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const plum = 0x3e3844
  const shade = 0x2e2933
  const roof = 0x222226
  const white = 0xd0d4da
  const maroon = 0x4a242a
  const darkEntry = 0x161418

  shell(b, parts, p, lo, eave, plum, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.16, L * 0.5, 0.34, 0.3, 0.15)
  const bayH = eave - (floor + 2.45)
  front.ledge(plum, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(plum, L * 0.74, eave + 0.22, L * 0.46, 0.44, 0.46, 0.23)
  front.ledge(plum, L * 0.74, eave + 0.58, L * 0.3, 0.32, 0.46, 0.23)
  front.ledge(plum, L * 0.74, eave + 0.86, L * 0.14, 0.2, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 1.0)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.65, 1.55, 1, 0.06, white)
  front.face('flat', maroon, L * 0.06, floor, 2.55, 2.12, 0.05)

  windowPane(front, L * 0.74, floor + 2.95, 1.28, 1.48, 1, 0.5, white)
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildPeriwinkleCorner48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // SE corner of 48th Ave & Moraga St: south side e1 (p[1]->p[2], len 10.49), east front e2 (p[2]->p[3], len 7.70)
  const south = new Wall(b, ...p[1], ...p[2])
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const peri = 0x9aa8bc
  const shade = 0x7c8a9e
  const roof = 0x6b4e38
  const white = 0xe8edf0
  const darkEntry = 0x22262c

  shell(b, parts, p, lo, eave, peri, shade)
  const SL = south.len
  const L = front.len
  south.ledge(roof, SL / 2, eave + 0.24, SL + 0.16, 0.5, 0.36, 0.18)
  south.ledge(roof, SL / 2, eave + 0.58, SL * 0.72, 0.3, 0.32, 0.16)
  front.ledge(roof, L / 2, eave + 0.24, L + 0.16, 0.5, 0.36, 0.18)
  front.ledge(roof, L / 2, eave + 0.58, L * 0.66, 0.3, 0.32, 0.16)
  lot.top = Math.max(lot.top, eave + 0.82)
  if (!near) return

  // South Moraga St side wall: crisp white-trimmed double window near east corner
  windowPane(south, SL * 0.86, floor + 2.95, 1.48, 1.52, 2, 0.06, white)

  // East 48th Ave front wall
  windowPane(front, L * 0.26, floor + 2.95, 1.52, 1.52, 2, 0.06, white)
  windowPane(front, L * 0.72, floor + 2.95, 1.42, 1.52, 2, 0.06, white)
  front.face('flat', white, L * 0.08, floor, 2.55, 2.12, 0.045)
  front.face('flat', darkEntry, L * 0.64, floor, 1.25, 2.08, 0.05)
}

function buildGreigeHip48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e2 (p[2]->p[3], len 7.47)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const greige = 0x908b82
  const shade = 0x747067
  const roof = 0x5c4c42
  const white = 0xe8e9e6
  const darkEntry = 0x1c1e1e

  shell(b, parts, p, lo, eave, greige, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.14, L * 0.5, 0.3, 0.28, 0.14)
  const bayH = eave - (floor + 2.45)
  front.ledge(greige, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  front.ledge(roof, L * 0.74, eave + 0.22, L * 0.52, 0.44, 0.52, 0.26)
  front.ledge(roof, L * 0.74, eave + 0.52, L * 0.34, 0.24, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 0.68)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.72, 1.55, 2, 0.06, white)
  front.face('flat', white, L * 0.06, floor, 2.55, 2.12, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', darkEntry, L * 0.06 + 0.12, gy, 2.31, 0.06, 0.06)
  }
  front.face('flat', darkEntry, L * 0.06 + 0.16, floor + 1.48, 2.23, 0.26, 0.062)

  // Projecting right bay with white-trimmed slider window & subtle dashed trim bars
  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, white)
  for (const qy of [floor + 3.05, floor + 3.45, floor + 3.85, floor + 4.25]) {
    front.face('flat', shade, L * 0.74 - 1.15, qy, 0.26, 0.16, 0.495)
    front.face('flat', shade, L * 0.74 + 0.89, qy, 0.26, 0.16, 0.495)
  }
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildWhiteBlueTrim48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e0 (p[0]->p[1], len 7.53)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const white = 0xdce2e6
  const shade = 0xc0c6ca
  const blueTrim = 0x5c8ab8
  const tanDoor = 0xa2967e
  const roof = 0x626668
  const darkEntry = 0x26201c

  shell(b, parts, p, lo, eave, white, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(white, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  // Crisp white gable peak on right bay
  front.ledge(white, L * 0.74, eave + 0.24, L * 0.46, 0.48, 0.46, 0.23)
  front.ledge(white, L * 0.74, eave + 0.62, L * 0.3, 0.34, 0.46, 0.23)
  front.ledge(white, L * 0.74, eave + 0.9, L * 0.14, 0.22, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 1.05)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.58, 1.52, 2, 0.06, blueTrim)
  front.face('flat', tanDoor, L * 0.06, floor, 2.55, 2.12, 0.045)
  for (const gy of [floor + 0.5, floor + 1.0, floor + 1.5]) {
    front.face('flat', shade, L * 0.06 + 0.12, gy, 2.31, 0.045, 0.06)
  }

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, blueTrim)
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildCreamGable48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e2 (p[2]->p[3], len 7.58)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xd2cab6
  const shade = 0xb5ac96
  const shutter = 0xa99e84
  const tanDoor = 0x9b8c6f
  const roof = 0x3b3d40
  const darkEntry = 0x1e1d1c

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(cream, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  front.ledge(cream, L * 0.74, eave + 0.24, L * 0.46, 0.48, 0.46, 0.23)
  front.ledge(cream, L * 0.74, eave + 0.62, L * 0.3, 0.34, 0.46, 0.23)
  front.ledge(cream, L * 0.74, eave + 0.9, L * 0.14, 0.22, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 1.05)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.65, 1.52, 2, 0.06, shade)
  front.face('flat', shutter, L * 0.24 - 1.15, floor + 2.95, 0.32, 1.52, 0.055)
  front.face('flat', shutter, L * 0.24 + 0.83, floor + 2.95, 0.32, 1.52, 0.055)
  front.face('flat', tanDoor, L * 0.06, floor, 2.55, 2.12, 0.045)
  front.face('flat', darkEntry, L * 0.06 + 0.18, floor + 1.48, 2.19, 0.26, 0.062)

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, shade)
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildCedarBay48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e2 (p[2]->p[3], len 7.59)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blueGrey = 0x9eb0be
  const shade = 0x7f919e
  const cedar = 0xb87638
  const cedarShade = 0x965e28
  const darkTrim = 0x262426
  const garageGlass = 0x626c76
  const roof = 0x5c5044

  shell(b, parts, p, lo, eave, blueGrey, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  // Warm cedar horizontal-slat projecting right bay
  const bayH = eave - (floor + 2.45)
  front.ledge(cedar, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.5, 0.25)
  front.ledge(roof, L * 0.74, eave + 0.22, L * 0.54, 0.42, 0.52, 0.26)
  front.ledge(roof, L * 0.74, eave + 0.52, L * 0.34, 0.22, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 0.68)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.58, 1.52, 2, 0.06, darkTrim)
  // Modern dark-framed glass garage door on left
  front.face('flat', darkTrim, L * 0.06, floor, 2.55, 2.12, 0.045)
  for (const gy of [floor + 0.2, floor + 0.68, floor + 1.16, floor + 1.64]) {
    front.face('flat', garageGlass, L * 0.06 + 0.14, gy, 2.27, 0.34, 0.06)
  }
  for (const gx of [0.68, 1.25, 1.82]) {
    front.face('flat', darkTrim, L * 0.06 + gx, floor + 0.12, 0.06, 1.9, 0.064)
  }

  // Horizontal wood slat lines on cedar projecting bay
  for (let y = floor + 2.65; y < eave - 0.05; y += 0.28) {
    front.face('flat', cedarShade, L * 0.48, y, L * 0.52, 0.03, 0.505)
  }
  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.52, darkTrim)
  front.face('flat', darkTrim, L * 0.63, floor, 1.32, 2.08, 0.05)
  // Twin matching cedar planter wing walls flanking the entry
  front.ledge(cedar, L * 0.54, floor + 0.48, 1.22, 0.96, 0.42, 0.21)
  front.ledge(cedar, L * 0.88, floor + 0.48, 1.22, 0.96, 0.42, 0.21)
}

function buildTaupeGable48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e0 (p[0]->p[1], len 7.59)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0x8e7c62
  const shade = 0x72624c
  const white = 0xe8eae6
  const roof = 0x3b3836
  const darkEntry = 0x1a1816

  shell(b, parts, p, lo, eave, taupe, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(taupe, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(shade, L * 0.74, floor + 2.34, L * 0.5, 0.18, 0.44, 0.22)
  // Crisp white cornice bar below gable peak
  front.ledge(white, L * 0.74, eave + 0.04, L * 0.54, 0.12, 0.54, 0.27)
  front.ledge(taupe, L * 0.74, eave + 0.28, L * 0.46, 0.48, 0.46, 0.23)
  front.ledge(taupe, L * 0.74, eave + 0.66, L * 0.3, 0.34, 0.46, 0.23)
  front.ledge(taupe, L * 0.74, eave + 0.94, L * 0.14, 0.22, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 1.08)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.65, 1.52, 2, 0.06, white)
  front.face('flat', taupe, L * 0.06, floor, 2.55, 2.12, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', white, L * 0.06 + 0.08, gy, 2.39, 0.055, 0.06)
  }
  front.face('flat', darkEntry, L * 0.06 + 0.16, floor + 1.48, 2.23, 0.26, 0.062)

  windowPane(front, L * 0.74, floor + 2.95, 1.38, 1.52, 2, 0.5, white)
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildSageQuoin48th(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing 48th Ave front: e3 (p[3]->p[4], len 6.97)
  // Looking west: u=0 is left (south), u=L is right (north)
  const front = new Wall(b, ...p[3], ...p[4])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0x898b78
  const shade = 0x6e705f
  const white = 0xe8eae6
  const roof = 0x565a56
  const darkEntry = 0x1a1c1a

  shell(b, parts, p, lo, eave, sage, shade)
  const L = front.len
  front.ledge(roof, L * 0.24, eave + 0.12, L * 0.5, 0.26, 0.26, 0.13)
  const bayH = eave - (floor + 2.45)
  front.ledge(sage, L * 0.74, floor + 2.45 + bayH / 2, L * 0.52, bayH, 0.48, 0.24)
  front.ledge(white, L * 0.74, floor + 2.34, L * 0.52, 0.16, 0.48, 0.24)
  front.ledge(roof, L * 0.74, eave + 0.2, L * 0.52, 0.4, 0.5, 0.25)
  front.ledge(roof, L * 0.74, eave + 0.5, L * 0.34, 0.22, 0.46, 0.23)
  lot.top = Math.max(lot.top, eave + 0.65)
  if (!near) return

  windowPane(front, L * 0.24, floor + 2.95, 1.58, 1.52, 2, 0.06, white)
  front.face('flat', sage, L * 0.05, floor, 2.45, 2.12, 0.045)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44, floor + 1.9]) {
    front.face('flat', white, L * 0.05 + 0.08, gy, 2.29, 0.05, 0.06)
  }
  front.face('flat', darkEntry, L * 0.05 + 0.16, floor + 1.48, 2.13, 0.26, 0.062)

  // Projecting right bay with bold white corner quoin blocks
  windowPane(front, L * 0.74, floor + 2.95, 1.32, 1.52, 2, 0.5, white)
  for (const qy of [floor + 2.65, floor + 3.25, floor + 3.85, floor + 4.45]) {
    front.face('flat', white, L * 0.74 - 1.12, qy, 0.34, 0.26, 0.495)
    front.face('flat', white, L * 0.74 + 0.78, qy, 0.34, 0.26, 0.495)
  }
  front.face('flat', darkEntry, L * 0.63, floor, 1.32, 2.08, 0.05)
}

function buildBlueBayGreatHwy(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing Great Highway front: recessed left wing e2 (p[2]->p[3], len 2.24) + projecting main bay e4 (p[4]->p[5], len 4.37)
  // Looking east: u=0 is left (north), u=L is right (south)
  const leftWing = new Wall(b, ...p[2], ...p[3])
  const front = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sky = 0x8eaac2
  const shade = 0x6f889e
  const brick = 0x4b2f2e
  const roof = 0x26262a
  const darkTrim = 0x202226

  shell(b, parts, p, lo, eave, sky, shade)
  const L = front.len
  // Dark mansard hip cap over projecting 2nd-floor pale-blue bay
  front.ledge(sky, L / 2, floor + 3.75, L * 0.96, 2.55, 0.48, 0.24)
  front.ledge(roof, L / 2, floor + 5.1, L + 0.06, 0.46, 0.54, 0.27)
  front.ledge(roof, L / 2, eave + 0.06, L + 0.12, 0.18, 0.3, 0.15)
  leftWing.ledge(brick, leftWing.len / 2, eave - 0.1, leftWing.len + 0.12, 0.22, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.2)
  if (!near) return

  // Setback 3rd-story wide windows + projecting 2nd-floor bay
  windowPane(front, L * 0.5, floor + 6.05, L * 0.78, 1.32, 2, 0.06, darkTrim)
  windowPane(front, L * 0.64, floor + 2.95, 1.95, 1.55, 1, 0.5, darkTrim)
  windowPane(front, L * 0.2, floor + 3.35, 0.48, 0.86, 1, 0.5, darkTrim)
  front.face('flat', darkTrim, L * 0.16, floor, 2.65, 2.15, 0.05)

  // Left recessed dark-brick wing
  leftWing.face('flat', brick, 0, floor, leftWing.len, floor + 5.3 - floor, 0.03)
  windowPane(leftWing, leftWing.len * 0.5, floor + 2.95, 1.32, 1.48, 1, 0.06, darkTrim)
  leftWing.ledge(brick, leftWing.len * 0.5, floor + 0.72, leftWing.len * 0.94, 1.45, 1.25, 0.62)
}

export function sunsetBatch03005(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === sageShutterBox) buildSageShutterBox(b, lot, parts, near)
  else if (lot.id === coolGreyModern) buildCoolGreyModern(b, lot, parts, near)
  else if (lot.id === brownMansardRow) buildBrownMansardRow(b, lot, parts, near)
  else if (lot.id === whiteVictorianRow) buildWhiteVictorianRow(b, lot, parts, near)
  else if (lot.id === slateBlueTwinBay) buildSlateBlueTwinBay(b, lot, parts, near)
  else if (lot.id === iceBlueCubeModern) buildIceBlueCubeModern(b, lot, parts, near)
  else if (lot.id === periwinklePorthole) buildPeriwinklePorthole(b, lot, parts, near)
  else if (lot.id === indigoMansardDeck) buildIndigoMansardDeck(b, lot, parts, near)
  else if (lot.id === blueHipGarage) buildBlueHipGarage(b, lot, parts, near)
  else if (lot.id === navyTwinGable) buildNavyTwinGable(b, lot, parts, near)
  else if (lot.id === periwinkleOctBay) buildPeriwinkleOctBay(b, lot, parts, near)
  else if (lot.id === cedarModernRow) buildCedarModernRow(b, lot, parts, near)
  else if (lot.id === coralBoxModern) buildCoralBoxModern(b, lot, parts, near)
  else if (lot.id === charcoalArchHip) buildCharcoalArchHip(b, lot, parts, near)
  else if (lot.id === skyBlueHipDark) buildSkyBlueHipDark(b, lot, parts, near)
  else if (lot.id === limeHipRow) buildLimeHipRow(b, lot, parts, near)
  else if (lot.id === terracottaGableRow) buildTerracottaGableRow(b, lot, parts, near)
  else if (lot.id === sageBoxModern) buildSageBoxModern(b, lot, parts, near)
  else if (lot.id === iceGlassModern) buildIceGlassModern(b, lot, parts, near)
  else if (lot.id === skyBlueGableRow) buildSkyBlueGableRow(b, lot, parts, near)
  else if (lot.id === mustardModernRow) buildMustardModernRow(b, lot, parts, near)
  else if (lot.id === creamHipRow) buildCreamHipRow(b, lot, parts, near)
  else if (lot.id === powderBlueHipRow) buildPowderBlueHipRow(b, lot, parts, near)
  else if (lot.id === greigeShutter48th) buildGreigeShutter48th(b, lot, parts, near)
  else if (lot.id === oliveMaroon48th) buildOliveMaroon48th(b, lot, parts, near)
  else if (lot.id === lavenderShutter48th) buildLavenderShutter48th(b, lot, parts, near)
  else if (lot.id === warmTaupeHip48th) buildWarmTaupeHip48th(b, lot, parts, near)
  else if (lot.id === tealHipGreatHwy) buildTealHipGreatHwy(b, lot, parts, near)
  else if (lot.id === butterGable48th) buildButterGable48th(b, lot, parts, near)
  else if (lot.id === aquaDecoPorthole) buildAquaDecoPorthole(b, lot, parts, near)
  else if (lot.id === slateBlueOctBay) buildSlateBlueOctBay(b, lot, parts, near)
  else if (lot.id === tangerine48th) buildTangerine48th(b, lot, parts, near)
  else if (lot.id === sageCorner48th) buildSageCorner48th(b, lot, parts, near)
  else if (lot.id === plumCornerGreatHwy) buildPlumCornerGreatHwy(b, lot, parts, near)
  else if (lot.id === periwinkleCorner48th) buildPeriwinkleCorner48th(b, lot, parts, near)
  else if (lot.id === greigeHip48th) buildGreigeHip48th(b, lot, parts, near)
  else if (lot.id === whiteBlueTrim48th) buildWhiteBlueTrim48th(b, lot, parts, near)
  else if (lot.id === creamGable48th) buildCreamGable48th(b, lot, parts, near)
  else if (lot.id === cedarBay48th) buildCedarBay48th(b, lot, parts, near)
  else if (lot.id === taupeGable48th) buildTaupeGable48th(b, lot, parts, near)
  else if (lot.id === sageQuoin48th) buildSageQuoin48th(b, lot, parts, near)
  else if (lot.id === blueBayGreatHwy) buildBlueBayGreatHwy(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
