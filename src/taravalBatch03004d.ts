import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const ochreGable = '0108586'
const ivoryMint = '0127932'
const slateBlueBrick = '0130416'
const sageGreen = '0132304'

const lots = new Map<string, LotMeta>([
  [ochreGable, { anchor: -9247.44, count: 6, base: 11.02, top: 16.77 }],
  [ivoryMint, { anchor: -9241.72, count: 4, base: 11.5, top: 17.28 }],
  [slateBlueBrick, { anchor: -9288.41, count: 4, base: 8.66, top: 14.54 }],
  [sageGreen, { anchor: -9242.2, count: 6, base: 10.75, top: 16.54 }],
])

export const taravalBatch03004dSite = (id: string) => lots.has(id)

function buildOchreGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[4] south/left -> p[5] north/right
  const wall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const ochre = 0xb5955c
  const creamTan = 0xd2bd96
  const trim = 0xf0ece0
  const roofBrown = 0x7e4c34

  shell(b, parts, p, lo, eave, creamTan, 0xa8926d)
  const L = wall.len
  const split = L * 0.54

  // Left bay ochre stucco plane
  wall.face('flat', ochre, 0, floor - 0.4, split, eave - (floor - 0.4), 0.015)

  // Left bay peaked triangular ochre gable with twin small white-trimmed vents
  const gp = panel(wall, 0, split, 0.025)
  const gl = gp.len
  const peak = eave + 1.24
  b.quad('flat', ochre, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0xdfd8c8, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03), gp.pt(0, eave + 0.09, 0.03))
  b.quad('flat', 0xdfd8c8, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.09, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03))
  wall.face('flat', trim, gl * 0.44 - 0.14, eave + 0.44, 0.2, 0.2, 0.045)
  wall.face('flat', trim, gl * 0.56 - 0.06, eave + 0.44, 0.2, 0.2, 0.045)

  // Right bay warm orange-brown shingle/tile roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.2, eave + 0.92, -0.5), rp.pt(0.2, eave + 0.92, -0.5))
  wall.ledge(0x633a27, split + rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = L * 0.27
  const rightU = L * 0.77

  // Upper left wide 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.94, 1.94, 1.56, 3, 0.035, trim)
  wall.face('flat', trim, leftU - 0.97, floor + 3.34, 1.94, 0.06, 0.06)

  // Upper right 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.24, 1.4, 2, 0.03, trim)

  // Lower left recessed warm wood-tan paneled garage door
  wall.face('flat', 0x7a573a, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.022)
  wall.face('flat', 0xc99c74, leftU - 1.14, floor, 2.28, 2.14, 0.036)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xa67c56, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.048)
  }

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x3b261b, rightU - 0.72, floor, 1.44, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.62 + i * 0.31
    wall.face('flat', 0x262628, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildIvoryMint(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xeeece4
  const darkPaint = 0xd3cfc3
  const mint = 0x7eb8a2
  const roofBrown = 0x865d42
  const trim = 0xf5f4f0

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.46

  // Left bay brown shingle roof strip
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  b.quad('flat', roofBrown, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll - 0.2, eave + 0.92, -0.5), lp.pt(0.2, eave + 0.92, -0.5))
  wall.ledge(0x6b4933, ll / 2, eave - 0.02, ll + 0.04, 0.09, 0.14, 0.03)

  // Right bay peaked triangular ivory gable
  const gp = panel(wall, split, L, 0.025)
  const gl = gp.len
  const peak = eave + 1.28
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0.01), gp.pt(gl, eave - 0.03, 0.01), gp.pt(gl / 2, peak, 0.01), gp.pt(gl / 2, peak, 0.01))
  b.quad('flat', 0xd5d1c5, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03), gp.pt(0, eave + 0.09, 0.03))
  b.quad('flat', 0xd5d1c5, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.09, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03))

  if (!near) return
  const leftU = L * 0.23
  const rightU = L * 0.72

  // Upper left dark-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.48, 1.4, 2, 0.03, 0x6d6a62)

  // Upper right wide 2-pane window with projecting mint-green balustrade balcony railing
  windowPane(wall, rightU, floor + 2.98, 1.72, 1.56, 2, 0.03, trim)
  wall.ledge(mint, rightU, floor + 2.74, 2.48, 0.14, 0.28, 0.08)
  wall.ledge(mint, rightU, floor + 3.5, 2.48, 0.09, 0.12, 0.14)
  for (let i = 0; i <= 6; i++) {
    const u = rightU - 1.14 + i * 0.38
    wall.face('flat', mint, u - 0.03, floor + 2.78, 0.06, 0.72, 0.14)
  }

  // Lower left arched dark recessed entry with vertical security grille
  wall.face('flat', 0x1b1d20, leftU - 0.74, floor, 1.48, 2.02, 0.024)
  b.quad('flat', 0x1b1d20, wall.pt(leftU - 0.74, floor + 2.02, 0.024), wall.pt(leftU + 0.74, floor + 2.02, 0.024), wall.pt(leftU + 0.36, floor + 2.34, 0.024), wall.pt(leftU - 0.36, floor + 2.34, 0.024))
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 0.64 + i * 0.32
    wall.face('flat', 0x707478, u - 0.015, floor + 0.06, 0.03, 2.0, 0.04)
  }

  // Lower right white-and-mint horizontal-panel garage door
  wall.face('flat', mint, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xf3f2ee, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', mint, rightU - 1.14, floor + i * 0.52, 2.28, 0.09, 0.046)
  }
}

function buildSlateBlueBrick(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x8d9fb5
  const darkPaint = 0x71839a
  const trim = 0xeae8e3
  const brick = 0xb58d60

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.52

  // Brownish shingle hip roof strip across full frontage
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', 0x6f5b4a, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.35, eave + 0.94, -0.5), rp.pt(0.35, eave + 0.94, -0.5))
  wall.ledge(0x5b4a3c, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Slight cantilevered upper left bay
  wall.face('flat', paint, 0, floor + 2.55, split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkPaint, split / 2, floor + 2.56, split, 0.12, 0.18, 0.08)

  // Tan brick wainscot piers along ground floor flanking garage and entry
  const leftU = L * 0.25
  const rightU = L * 0.76
  wall.face('flat', brick, 0, floor - 0.05, leftU - 1.24, 0.72, 0.04)
  wall.face('flat', brick, leftU + 1.24, floor - 0.05, rightU - 0.74 - (leftU + 1.24), 0.72, 0.04)
  wall.face('flat', brick, rightU + 0.74, floor - 0.05, L - (rightU + 0.74), 0.72, 0.04)

  if (!near) return

  // Upper left wide 3-pane window with lower transom bar (on cantilevered bay)
  windowPane(wall, leftU, floor + 2.98, 2.02, 1.56, 3, 0.16, trim)
  wall.face('flat', trim, leftU - 1.01, floor + 3.38, 2.02, 0.06, 0.185)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.32, 1.4, 2, 0.03, trim)

  // Lower left slate-blue horizontal-panel garage door with white frame
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x7d8a9c, leftU - 1.14, floor, 2.28, 2.14, 0.035)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x9aa6b5, leftU - 1.14, floor + i * 0.52, 2.28, 0.045, 0.046)
  }

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x1a1e22, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x3b3f44, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildSageGreen(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[4] south/left -> p[5] north/right
  const wall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x9cad9a
  const darkPaint = 0x819180
  const trim = 0xeeece4

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len

  // Dark gray-brown shingle hip roof strip across full frontage
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', 0x45433e, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.35, eave + 0.96, -0.5), rp.pt(0.35, eave + 0.96, -0.5))
  wall.ledge(0x363430, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.74

  // Upper left 2-pane window with lower transom
  windowPane(wall, leftU, floor + 2.98, 1.38, 1.48, 2, 0.03, trim)
  wall.face('flat', trim, leftU - 0.69, floor + 3.36, 1.38, 0.055, 0.055)

  // Upper right wider 2-pane window with lower transom
  windowPane(wall, rightU, floor + 2.94, 1.72, 1.56, 2, 0.03, trim)
  wall.face('flat', trim, rightU - 0.86, floor + 3.34, 1.72, 0.06, 0.055)

  // Lower left arched dark recessed entry with vertical security grille
  wall.face('flat', 0x26292c, leftU - 0.74, floor, 1.48, 2.02, 0.024)
  b.quad('flat', 0x26292c, wall.pt(leftU - 0.74, floor + 2.02, 0.024), wall.pt(leftU + 0.74, floor + 2.02, 0.024), wall.pt(leftU + 0.36, floor + 2.34, 0.024), wall.pt(leftU - 0.36, floor + 2.34, 0.024))
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 0.64 + i * 0.32
    wall.face('flat', 0x8d9194, u - 0.015, floor + 0.06, 0.03, 2.0, 0.04)
  }

  // Lower right cream-white paneled garage door with sage-green horizontal accents
  wall.face('flat', 0x829482, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe8e5db, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x90a38e, rightU - 1.14, floor + i * 0.52, 2.28, 0.09, 0.046)
  }
}

export function taravalBatch03004d(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === ochreGable) buildOchreGable(b, lot, parts, near)
  else if (lot.id === ivoryMint) buildIvoryMint(b, lot, parts, near)
  else if (lot.id === slateBlueBrick) buildSlateBlueBrick(b, lot, parts, near)
  else if (lot.id === sageGreen) buildSageGreen(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
