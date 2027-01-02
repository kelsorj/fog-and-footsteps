import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const creamBalcony = '0138599'
const yellowGable = '0138716'
const whiteChimney = '0140073'

const lots = new Map<string, LotMeta>([
  [creamBalcony, { anchor: -9281.82, count: 4, base: 9.34, top: 15.15 }],
  [yellowGable, { anchor: -9278.48, count: 4, base: 8.63, top: 14.56 }],
  [whiteChimney, { anchor: -9283.38, count: 4, base: 9.34, top: 15.28 }],
])

export const taravalBatch03004fSite = (id: string) => lots.has(id)

function sidingLines(wall: Wall, color: number, u0: number, width: number, y0: number, y1: number, step: number, out: number) {
  for (let y = y0; y < y1; y += step) {
    wall.face('flat', color, u0, y, width, 0.025, out)
  }
}

function buildCreamBalcony(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xc9c2b2
  const darkPaint = 0xafa796
  const brownWood = 0x5c4636
  const roofBrown = 0x4f4136
  const trim = 0xe9e6dd

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len

  // Full-width dark brown shingle mansard roof strip
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.05), rp.pt(rl, eave - 0.03, 0.05), rp.pt(rl - 0.14, eave + 0.92, -0.45), rp.pt(0.14, eave + 0.92, -0.45))
  wall.ledge(0x3a2f27, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.16, 0.04)

  // Full-width projecting balcony deck & top rail supported by slender brown posts
  const railBottom = floor + 2.68
  const railTop = floor + 3.42
  wall.ledge(0x8e7c6a, L / 2, railBottom, L - 0.06, 0.12, 0.34, 0.12)
  wall.ledge(brownWood, L / 2, railTop, L - 0.06, 0.08, 0.12, 0.24)
  for (let i = 0; i <= 3; i++) {
    const u = 0.22 + i * ((L - 0.44) / 3)
    wall.face('flat', brownWood, u - 0.04, railBottom + 0.06, 0.08, eave - (railBottom + 0.06), 0.25)
  }
  for (let i = 0; i < 6; i++) {
    const x0 = 0.18 + i * ((L - 0.36) / 6)
    const x1 = x0 + (L - 0.36) / 6
    b.quad('flat', brownWood, wall.pt(x0, railBottom + 0.06, 0.22), wall.pt(x0 + 0.05, railBottom + 0.06, 0.22), wall.pt(x1, railTop - 0.04, 0.22), wall.pt(x1 - 0.05, railTop - 0.04, 0.22))
    b.quad('flat', brownWood, wall.pt(x1 - 0.05, railBottom + 0.06, 0.22), wall.pt(x1, railBottom + 0.06, 0.22), wall.pt(x0 + 0.05, railTop - 0.04, 0.22), wall.pt(x0, railTop - 0.04, 0.22))
  }

  // Low red-brick planter strip in front between garage and entry
  const leftU = L * 0.25
  const rightU = L * 0.74
  wall.face('flat', 0x8f3e33, leftU + 1.24, floor - 0.04, Math.max(0.2, rightU - 0.74 - (leftU + 1.24)), 0.38, 0.05)

  if (!near) return

  // Two upper windows flanked by brown louvered wood shutters
  for (const u of [leftU, rightU]) {
    windowPane(wall, u, floor + 2.94, 1.38, 1.56, 2, 0.03, trim)
    wall.face('flat', 0x705846, u - 1.12, floor + 2.92, 0.42, 1.6, 0.045)
    wall.face('flat', 0x705846, u + 0.7, floor + 2.92, 0.42, 1.6, 0.045)
  }

  // Lower left cream horizontal-panel garage door
  wall.face('flat', 0xa89f8e, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xd6d1c6, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xbab4a6, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }

  // Lower right dark ornate security-grille entry
  wall.face('flat', 0x1a1816, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x5c5750, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildYellowGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const yellow = 0xd4c682
  const darkYellow = 0xb9aa66
  const siding = 0xdcdad2
  const groove = 0xbab8b0
  const trim = 0xf2f1ec
  const roofDark = 0x2f3234

  shell(b, parts, p, lo, eave, yellow, darkYellow)
  const L = wall.len
  const split = L * 0.52

  // Right bay dark charcoal shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofDark, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.2, eave + 0.9, -0.48), rp.pt(0.2, eave + 0.9, -0.48))
  wall.ledge(0x222426, split + rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Left bay cantilevered white-cream horizontal clapboard upper wall & peaked gable
  wall.face('flat', siding, 0, floor + 2.55, split, eave - (floor + 2.55), 0.14)
  wall.ledge(0xc4c2b8, split / 2, floor + 2.56, split, 0.11, 0.18, 0.08)

  const gp = panel(wall, 0, split, 0.14)
  const gl = gp.len
  const peak = eave + 1.22
  b.quad('flat', siding, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', trim, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03), gp.pt(0, eave + 0.08, 0.03))
  b.quad('flat', trim, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.08, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03))
  wall.face('flat', 0x3b3c3d, gl * 0.5 - 0.1, eave + 0.52, 0.2, 0.2, 0.165)

  // Horizontal clapboard lines on left upper bay
  sidingLines(wall, groove, 0, split, floor + 2.66, eave - 0.05, 0.23, 0.152)

  // Low red-brick planter strip flanking entry
  const leftU = L * 0.26
  const rightU = L * 0.76
  wall.face('flat', 0xb63e36, rightU + 0.78, floor - 0.04, Math.max(0.2, L - (rightU + 0.78)), 0.36, 0.05)

  if (!near) return

  // Upper left wide 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.98, 2.02, 1.56, 3, 0.165, trim)
  wall.face('flat', trim, leftU - 1.01, floor + 3.38, 2.02, 0.06, 0.19)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.28, 1.4, 2, 0.03, trim)

  // Lower left yellow-and-white horizontal-panel garage door
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xd1c27c, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, leftU - 1.14, floor + i * 0.52, 2.28, 0.06, 0.046)
  }

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x201f1d, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x8d8f92, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildWhiteChimney(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xe4e0d8
  const darkPaint = 0xc9c4ba
  const trim = 0xf2f0ea
  const roofDark = 0x2f3338

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len

  // Dark charcoal shingle roof strip across full frontage
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofDark, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.2, eave + 0.96, -0.5), rp.pt(0.2, eave + 0.96, -0.5))
  wall.ledge(0x222529, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Centered white chimney rising above the roof slope
  const cx = L * 0.48
  wall.face('flat', paint, cx - 0.44, eave + 0.06, 0.88, 1.48, -0.06)
  wall.ledge(trim, cx, eave + 1.54, 0.96, 0.12, 0.22, -0.04)

  // Full-width white balcony railing spanning upper story
  const railBottom = floor + 2.68
  const railTop = floor + 3.42
  wall.ledge(darkPaint, L / 2, railBottom, L - 0.06, 0.12, 0.34, 0.12)
  wall.ledge(trim, L / 2, railTop, L - 0.06, 0.08, 0.12, 0.24)
  for (let i = 0; i <= 3; i++) {
    const u = 0.22 + i * ((L - 0.44) / 3)
    wall.face('flat', trim, u - 0.04, railBottom + 0.06, 0.08, eave - (railBottom + 0.06), 0.25)
  }
  for (let i = 0; i <= 10; i++) {
    const u = 0.25 + i * ((L - 0.5) / 10)
    wall.face('flat', trim, u - 0.02, railBottom + 0.06, 0.04, railTop - (railBottom + 0.06), 0.22)
  }

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.74

  // Upper left wide 2-pane window
  windowPane(wall, leftU, floor + 2.98, 1.62, 1.52, 2, 0.03, trim)

  // Upper right 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.32, 1.44, 2, 0.03, trim)

  // Lower left white paneled garage door
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xe5e3de, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xcac8c0, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }

  // Lower right recessed entry doorway
  wall.face('flat', 0x5c4f44, rightU - 0.72, floor, 1.44, 2.18, 0.024)
  wall.face('flat', 0x9b8e80, rightU - 0.42, floor + 0.02, 0.84, 2.02, 0.034)
}

export function taravalBatch03004f(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === creamBalcony) buildCreamBalcony(b, lot, parts, near)
  else if (lot.id === yellowGable) buildYellowGable(b, lot, parts, near)
  else if (lot.id === whiteChimney) buildWhiteChimney(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
