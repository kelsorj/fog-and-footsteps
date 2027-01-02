import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const mintPeakFlat = '0151911'
const seafoamTealFlat = '0152296'
const steelBlueBayFlat = '0152478'

const lots = new Map<string, LotMeta>([
  [mintPeakFlat, { anchor: -9300.24, count: 4, base: 8.14, top: 13.72 }],
  [seafoamTealFlat, { anchor: -9303.52, count: 4, base: 8.34, top: 13.96 }],
  [steelBlueBayFlat, { anchor: -9309.09, count: 4, base: 8.39, top: 14.08 }],
])

export const taravalBatch05003hSite = (id: string) => lots.has(id)

function buildMintPeakFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.72). Facing east (+x), north p[2] is left, south p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const mint = 0xb9dcc7
  const darkMint = 0x86ab96
  const trim = 0xeef3f0

  shell(b, parts, p, lo, eave, mint, darkMint)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Subtle shallow peak on left parapet + flat right parapet
  const gp = panel(wall, 0.02, L * 0.52, 0.025)
  const gl = gp.len
  b.quad('flat', mint, gp.pt(0, eave - 0.02, 0.06), gp.pt(gl, eave - 0.02, 0.06), gp.pt(gl * 0.5, eave + 0.52, 0.06), gp.pt(gl * 0.5, eave + 0.52, 0.06))
  wall.ledge(darkMint, L * 0.75, eave, L * 0.52, 0.1, 0.16, 0.04)

  if (!near) return

  // Left upper wide 3-pane window + right upper 2-pane window
  windowPane(wall, lu, floor + 2.86, 2.28, 1.66, 3, 0.065, trim)
  windowPane(wall, ru, floor + 2.94, 1.66, 1.48, 2, 0.045, trim)

  // Lower left dark recessed entry gate
  wall.face('flat', darkMint, lu - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x383e3b, lu - 0.66, floor, 1.32, 2.08, 0.038)

  // Lower right white paneled garage door
  wall.face('flat', darkMint, ru - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', trim, ru - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xc2cac5, ru - 1.02, floor + i * 0.48, 2.04, 0.03, 0.046)
  }
}

function buildSeafoamTealFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.60). Facing east (+x), north p[2] is left, south p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const teal = 0x76a39e
  const darkTeal = 0x4d736f
  const capDark = 0x262b2d
  const trim = 0xe8efed

  shell(b, parts, p, lo, eave, teal, darkTeal)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left flat parapet + raised right bay parapet flanking dark roof cap
  wall.ledge(darkTeal, L * 0.24, eave, L * 0.48, 0.1, 0.16, 0.04)
  wall.face('flat', teal, L * 0.48, floor + 2.46, L * 0.52, eave - (floor + 2.46) + 0.16, 0.09)
  wall.face('flat', teal, L * 0.48, eave + 0.14, 0.36, 0.52, 0.09)
  wall.face('flat', teal, L - 0.38, eave + 0.14, 0.38, 0.52, 0.09)
  wall.face('flat', capDark, L * 0.48 + 0.34, eave + 0.14, L * 0.52 - 0.7, 0.46, 0.06)

  if (!near) return

  windowPane(wall, lu, floor + 2.94, 1.72, 1.48, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.86, 2.28, 1.66, 3, 0.12, trim)

  // Lower left cream-and-teal striped sectional garage door
  wall.face('flat', darkTeal, lu - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', trim, lu - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 0; i < 4; i++) {
    wall.face('flat', teal, lu - 0.94, floor + 0.16 + i * 0.45, 1.88, 0.16, 0.046)
  }

  // Lower right wide dark barred window/entry bay
  wall.face('flat', darkTeal, ru - 1.14, floor + 0.12, 2.28, 1.92, 0.025)
  wall.face('flat', 0x222729, ru - 1.02, floor + 0.2, 2.04, 1.76, 0.038)
}

function buildSteelBlueBayFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.60). Facing east (+x), north p[2] is left, south p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x6286a6
  const darkBlue = 0x3e5e7a
  const trim = 0xeaf0f5

  shell(b, parts, p, lo, eave, blue, darkBlue)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Projecting left upper bay + stepped flat parapet
  wall.face('flat', blue, 0.02, floor + 2.46, L * 0.52, eave - (floor + 2.46) + 0.18, 0.12)
  wall.ledge(darkBlue, L * 0.27, eave + 0.18, L * 0.54, 0.12, 0.18, 0.14)
  wall.ledge(darkBlue, L * 0.76, eave, L * 0.48, 0.1, 0.16, 0.04)

  if (!near) return

  // Left upper wide 3-pane window with crisp white header/sill bar
  windowPane(wall, lu, floor + 2.86, 2.28, 1.66, 3, 0.15, trim)
  wall.ledge(trim, lu, floor + 4.56, 2.38, 0.08, 0.12, 0.18)

  // Right upper 2-pane window
  windowPane(wall, ru, floor + 2.94, 1.66, 1.48, 2, 0.045, trim)

  // Lower left recessed dark entry door
  wall.face('flat', darkBlue, lu - 0.72, floor, 1.44, 2.12, 0.025)
  wall.face('flat', 0x1c252d, lu - 0.62, floor, 1.24, 2.02, 0.038)

  // Lower right white garage door
  wall.face('flat', darkBlue, ru - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', trim, ru - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xc8d0d6, ru - 1.02, floor + i * 0.48, 2.04, 0.03, 0.046)
  }
}

export function taravalBatch05003h(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === mintPeakFlat) buildMintPeakFlat(b, lot, parts, near)
  else if (lot.id === seafoamTealFlat) buildSeafoamTealFlat(b, lot, parts, near)
  else if (lot.id === steelBlueBayFlat) buildSteelBlueBayFlat(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
