import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const creamBrownHip = '0153017'
const tanArchedEntry = '0153205'
const peachDarkRoof = '0154026'
const barnRedClapboard = '0154155'

const lots = new Map<string, LotMeta>([
  [creamBrownHip, { anchor: -9234.82, count: 4, base: 11.89, top: 17.84 }],
  [tanArchedEntry, { anchor: -9238.67, count: 4, base: 11.32, top: 17.28 }],
  [peachDarkRoof, { anchor: -9281.09, count: 4, base: 8.44, top: 14.07 }],
  [barnRedClapboard, { anchor: -9221.97, count: 4, base: 12.3, top: 18.11 }],
])

export const taravalBatch03004jSite = (id: string) => lots.has(id)

function sidingLines(wall: Wall, color: number, u0: number, width: number, y0: number, y1: number, step: number, out: number) {
  for (let y = y0; y < y1; y += step) {
    wall.face('flat', color, u0, y, width, 0.025, out)
  }
}

function buildCreamBrownHip(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xe6ded2
  const darkPaint = 0xc9c0b4
  const roofBrown = 0x7c4a32
  const brownTrim = 0x5c3c2a

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len

  // Warm brown shingle hip roof strip across full frontage
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.36, eave + 0.96, -0.5), rp.pt(0.36, eave + 0.96, -0.5))
  wall.ledge(0x5e3623, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Story belt line
  wall.ledge(darkPaint, L / 2, floor + 2.54, L, 0.08, 0.1, 0.02)

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.74

  // Two tall brown-trimmed 2-pane upper windows with lower transom bar
  for (const u of [leftU, rightU]) {
    windowPane(wall, u, floor + 2.86, 1.48, 1.72, 2, 0.03, brownTrim)
    wall.face('flat', brownTrim, u - 0.74, floor + 3.34, 1.48, 0.055, 0.055)
  }

  // Lower left arched dark recessed entry with vertical security grille
  wall.face('flat', 0x262220, leftU - 0.74, floor, 1.48, 1.98, 0.024)
  b.quad('flat', 0x262220, wall.pt(leftU - 0.74, floor + 1.98, 0.024), wall.pt(leftU + 0.74, floor + 1.98, 0.024), wall.pt(leftU + 0.36, floor + 2.28, 0.024), wall.pt(leftU - 0.36, floor + 2.28, 0.024))
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 0.64 + i * 0.32
    wall.face('flat', 0x6f6962, u - 0.015, floor + 0.06, 0.03, 1.96, 0.04)
  }

  // Lower right brown-and-white horizontal-panel garage door
  wall.face('flat', brownTrim, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xece8e0, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', brownTrim, rightU - 1.14, floor + i * 0.52, 2.28, 0.07, 0.046)
  }
  wall.face('flat', brownTrim, rightU - 0.03, floor, 0.06, 2.14, 0.046)
}

function buildTanArchedEntry(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xd2be9e
  const darkPaint = 0xb49f80
  const roofBrown = 0x8e5c36
  const sageTrim = 0x5a6e66

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.52

  // Left bay hipped orange-brown shingle roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofBrown, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll * 0.68, eave + 1.04, -0.52), lp.pt(ll * 0.28, eave + 1.04, -0.52))
  // Right bay sloped orange-brown shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.22, eave + 0.88, -0.48), rp.pt(0.14, eave + 0.88, -0.48))
  wall.ledge(0x6e4628, L / 2, eave - 0.02, L + 0.04, 0.09, 0.14, 0.03)

  // Slight cantilevered left upper bay
  wall.face('flat', paint, 0, floor + 2.55, split, eave - (floor + 2.55), 0.12)
  wall.ledge(darkPaint, split / 2, floor + 2.56, split, 0.11, 0.16, 0.06)

  if (!near) return
  const leftU = L * 0.26
  const rightU = L * 0.76

  // Upper left wide 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.98, 1.94, 1.56, 3, 0.145, sageTrim)
  wall.face('flat', sageTrim, leftU - 0.97, floor + 3.36, 1.94, 0.055, 0.17)

  // Upper right 2-pane window with sage-gray trim
  windowPane(wall, rightU, floor + 3.04, 1.32, 1.44, 2, 0.03, sageTrim)

  // Lower left cream-tan horizontal-panel garage door
  wall.face('flat', sageTrim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xdfd8c8, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xbfb6a2, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }

  // Lower right arched dark recessed entry with vertical security grille
  wall.face('flat', 0x24211e, rightU - 0.74, floor, 1.48, 1.98, 0.024)
  b.quad('flat', 0x24211e, wall.pt(rightU - 0.74, floor + 1.98, 0.024), wall.pt(rightU + 0.74, floor + 1.98, 0.024), wall.pt(rightU + 0.36, floor + 2.28, 0.024), wall.pt(rightU - 0.36, floor + 2.28, 0.024))
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x7c7e80, u - 0.015, floor + 0.06, 0.03, 1.96, 0.04)
  }
}

function buildPeachDarkRoof(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front viewed from south looking north: p[2] west/left -> p[3] east/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xdcc8b6
  const darkPaint = 0xbfaa98
  const roofDark = 0x3b3e40
  const trim = 0xf0ede6

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.5

  // Dark charcoal-gray shingle hip roof strip across full frontage
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofDark, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.38, eave + 0.96, -0.5), rp.pt(0.38, eave + 0.96, -0.5))
  wall.ledge(0x2b2d2f, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Cantilevered left upper bay
  wall.face('flat', paint, 0, floor + 2.55, split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkPaint, split / 2, floor + 2.56, split, 0.11, 0.18, 0.08)

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.75

  // Upper left tall white-trimmed 2-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.88, 1.56, 1.66, 2, 0.165, trim)
  wall.face('flat', trim, leftU - 0.78, floor + 3.34, 1.56, 0.055, 0.19)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)

  // Lower left white horizontal-panel garage door with dark brown frame
  wall.face('flat', 0x5c3e2e, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe8e5de, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xcac8c0, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x1e2022, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x767a7e, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildBarnRedClapboard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[3] south/left -> p[0] north/right
  const wall = new Wall(b, ...p[3], ...p[0])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const red = 0xa82e2b
  const darkRed = 0x862220
  const groove = 0x7a1e1c
  const roofDark = 0x3a3735
  const trim = 0xf0eee8

  shell(b, parts, p, lo, eave, red, darkRed)
  const L = wall.len
  const split = L * 0.52

  // Left bay hipped dark charcoal-brown shingle roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofDark, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll * 0.66, eave + 1.04, -0.52), lp.pt(ll * 0.28, eave + 1.04, -0.52))
  // Right bay sloped dark charcoal-brown shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofDark, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.22, eave + 0.88, -0.48), rp.pt(0.14, eave + 0.88, -0.48))
  wall.ledge(0x282624, L / 2, eave - 0.02, L + 0.04, 0.09, 0.14, 0.03)

  // Cantilevered left upper bay
  wall.face('flat', red, 0, floor + 2.55, split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkRed, split / 2, floor + 2.56, split, 0.11, 0.18, 0.08)

  // Horizontal barn-red clapboard siding lines
  sidingLines(wall, groove, 0, split, floor + 2.66, eave - 0.05, 0.22, 0.152)
  sidingLines(wall, groove, split, L - split, floor + 0.2, eave - 0.05, 0.22, 0.015)

  if (!near) return
  const leftU = L * 0.26
  const rightU = L * 0.76

  // Upper left tall white-trimmed 2-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.86, 1.56, 1.66, 2, 0.165, trim)
  wall.face('flat', trim, leftU - 0.78, floor + 3.34, 1.56, 0.055, 0.19)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)

  // Lower left barn-red & white horizontal-panel garage door
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x992623, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, leftU - 1.14, floor + i * 0.52, 2.28, 0.06, 0.046)
  }
  wall.face('flat', trim, leftU - 0.03, floor, 0.06, 2.14, 0.046)

  // Lower right small white-trimmed window & white paneled entry door with arched fanlight
  windowPane(wall, split + 0.72, floor + 1.18, 0.68, 0.88, 1, 0.03, trim)
  wall.face('flat', trim, rightU + 0.06 - 0.52, floor, 1.04, 2.18, 0.024)
  wall.face('flat', 0xe8e6e0, rightU + 0.06 - 0.42, floor, 0.84, 2.08, 0.034)
  wall.face('flat', 0x4b5156, rightU + 0.06 - 0.28, floor + 1.54, 0.56, 0.3, 0.046)
}

export function taravalBatch03004j(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === creamBrownHip) buildCreamBrownHip(b, lot, parts, near)
  else if (lot.id === tanArchedEntry) buildTanArchedEntry(b, lot, parts, near)
  else if (lot.id === peachDarkRoof) buildPeachDarkRoof(b, lot, parts, near)
  else if (lot.id === barnRedClapboard) buildBarnRedClapboard(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
