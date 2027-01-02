import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const deepTealGable = '0154731'
const tanSidingGable = '0154808'
const goldGable = '0155478'

const lots = new Map<string, LotMeta>([
  [deepTealGable, { anchor: -9235.44, count: 4, base: 11.82, top: 17.66 }],
  [tanSidingGable, { anchor: -9217.55, count: 4, base: 12.56, top: 18.48 }],
  [goldGable, { anchor: -9228.18, count: 4, base: 12.35, top: 18.22 }],
])

export const taravalBatch03004lSite = (id: string) => lots.has(id)

function sidingLines(wall: Wall, color: number, u0: number, width: number, y0: number, y1: number, step: number, out: number) {
  for (let y = y0; y < y1; y += step) {
    wall.face('flat', color, u0, y, width, 0.025, out)
  }
}

function buildDeepTealGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const teal = 0x1e4058
  const darkTeal = 0x153044
  const roofDark = 0x4b483d
  const trim = 0xf0ede6

  shell(b, parts, p, lo, eave, teal, darkTeal)
  const L = wall.len
  const split = L * 0.48
  const peak = eave + 1.15

  // Left bay cantilevered upper wall
  wall.face('flat', teal, 0, floor + 2.55, split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkTeal, split / 2, floor + 2.56, split, 0.11, 0.18, 0.08)

  // Left bay front gable triangle + roof slope + white fascia rakes
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  const midL = ll * 0.5
  b.quad('flat', teal, lp.pt(0, eave - 0.02, 0.14), lp.pt(ll, eave - 0.02, 0.14), lp.pt(midL, peak, 0.14), lp.pt(midL, peak, 0.14))
  // White fascia rakes
  b.quad('flat', trim, lp.pt(-0.04, eave - 0.04, 0.17), lp.pt(midL, peak + 0.06, 0.17), lp.pt(midL, peak - 0.06, 0.17), lp.pt(0.08, eave - 0.04, 0.17))
  b.quad('flat', trim, lp.pt(midL, peak + 0.06, 0.17), lp.pt(ll + 0.04, eave - 0.04, 0.17), lp.pt(ll - 0.08, eave - 0.04, 0.17), lp.pt(midL, peak - 0.06, 0.17))
  // Gable attic vent
  b.quad('flat', 0x6c7d88, lp.pt(midL - 0.16, eave + 0.36, 0.165), lp.pt(midL + 0.16, eave + 0.36, 0.165), lp.pt(midL + 0.16, eave + 0.66, 0.165), lp.pt(midL - 0.16, eave + 0.66, 0.165))

  // Right bay sloped dark olive-brown shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofDark, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.18, eave + 0.92, -0.5), rp.pt(0.06, eave + 0.92, -0.5))
  wall.ledge(0x323029, split + rl / 2, eave - 0.02, rl + 0.04, 0.08, 0.14, 0.03)

  // Thin vertical white downspout along center seam
  wall.face('flat', trim, split - 0.03, floor, 0.06, eave - floor, 0.15)

  if (!near) return
  const leftU = split * 0.5
  const rightU = split + (L - split) * 0.5

  // Upper left tall white-trimmed 2-pane window with lower transom
  windowPane(wall, leftU, floor + 2.94, 1.48, 1.72, 2, 0.165, trim)
  wall.face('flat', trim, leftU - 0.74, floor + 3.42, 1.48, 0.05, 0.185)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.06, 1.38, 1.42, 2, 0.03, trim)

  // Lower left white sectional horizontal-panel garage door
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xeeece6, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xd0cec6, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.046)
  }

  // Lower right dark recessed entry with glass door frame
  wall.face('flat', 0x161c22, rightU - 0.72, floor, 1.44, 2.2, 0.024)
  wall.face('flat', 0x3b4248, rightU - 0.44, floor + 0.06, 0.88, 2.02, 0.034)
  wall.face('flat', 0x1c2228, rightU - 0.36, floor + 0.92, 0.72, 1.06, 0.042)
}

function buildTanSidingGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[0] south/left -> p[1] north/right
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const siding = 0xc9b49c
  const darkSiding = 0xa9947c
  const groove = 0xae9880
  const lowerStucco = 0xb68a6a
  const roofBrown = 0x8e6b4f
  const trim = 0x8f877d

  shell(b, parts, p, lo, eave, lowerStucco, darkSiding)
  const L = wall.len
  const split = L * 0.52
  const peak = eave + 1.2
  const midY = floor + 2.52

  // Upper horizontal clapboard siding across both bays
  wall.face('flat', siding, 0, midY, L, eave - midY, 0.08)
  wall.ledge(darkSiding, L / 2, midY + 0.01, L + 0.04, 0.1, 0.16, 0.06)
  sidingLines(wall, groove, 0, L, midY + 0.18, eave - 0.04, 0.21, 0.092)

  // Left bay front gable triangle with siding lines
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  const midL = ll * 0.5
  b.quad('flat', siding, lp.pt(0, eave - 0.02, 0.08), lp.pt(ll, eave - 0.02, 0.08), lp.pt(midL, peak, 0.08), lp.pt(midL, peak, 0.08))
  for (let y = eave + 0.18; y < peak - 0.12; y += 0.21) {
    const t = (y - eave) / (peak - eave)
    const u0 = midL * t
    const u1 = ll - midL * t
    b.quad('flat', groove, lp.pt(u0, y, 0.092), lp.pt(u1, y, 0.092), lp.pt(u1, y + 0.025, 0.092), lp.pt(u0, y + 0.025, 0.092))
  }
  // Dark gable fascia trim
  b.quad('flat', 0x4b3f35, lp.pt(-0.04, eave - 0.04, 0.11), lp.pt(midL, peak + 0.06, 0.11), lp.pt(midL, peak - 0.04, 0.11), lp.pt(0.06, eave - 0.04, 0.11))
  b.quad('flat', 0x4b3f35, lp.pt(midL, peak + 0.06, 0.11), lp.pt(ll + 0.04, eave - 0.04, 0.11), lp.pt(ll - 0.06, eave - 0.04, 0.11), lp.pt(midL, peak - 0.04, 0.11))

  // Right bay sloped warm brown shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.2, eave + 0.94, -0.5), rp.pt(0.08, eave + 0.94, -0.5))
  wall.ledge(0x634832, split + rl / 2, eave - 0.02, rl + 0.04, 0.08, 0.14, 0.03)

  if (!near) return
  const leftU = split * 0.5
  const rightU = split + (L - split) * 0.5

  // Upper left large square picture window
  windowPane(wall, leftU, floor + 2.98, 1.92, 1.66, 2, 0.105, trim)

  // Upper right smaller square window
  windowPane(wall, rightU, floor + 3.12, 1.18, 1.32, 2, 0.105, trim)

  // Lower left white sectional garage door with upper horizontal window strip
  wall.face('flat', 0xe8e4dc, leftU - 1.24, floor - 0.02, 2.48, 2.18, 0.02)
  wall.face('flat', 0xf0ede6, leftU - 1.14, floor, 2.28, 2.08, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xd6d2c8, leftU - 1.14, floor + i * 0.5, 2.28, 0.035, 0.046)
  }
  // Upper dark glass strip across garage door
  wall.face('flat', 0x26282a, leftU - 0.92, floor + 1.48, 1.84, 0.26, 0.05)

  // Lower right dark arched entry niche
  wall.face('flat', 0x1e1b18, rightU - 0.62, floor, 1.24, 1.72, 0.024)
  wall.face('flat', 0x1e1b18, rightU - 0.44, floor + 1.72, 0.88, 0.34, 0.024)
  wall.face('flat', 0x1e1b18, rightU - 0.28, floor + 2.06, 0.56, 0.14, 0.024)
}

function buildGoldGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const gold = 0xdca128
  const darkGold = 0xb8811a
  const roofBrown = 0x6e4a34
  const trim = 0x8a3a22
  const whiteTrim = 0xede8de

  shell(b, parts, p, lo, eave, gold, darkGold)
  const L = wall.len
  const split = L * 0.48
  const peak = eave + 1.18

  // Left bay cantilevered upper story
  wall.face('flat', gold, 0, floor + 2.55, split, eave - (floor + 2.55), 0.14)
  wall.ledge(trim, split / 2, floor + 2.56, split, 0.11, 0.18, 0.08)

  // Left bay front gable triangle + red-brown fascia rakes
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  const midL = ll * 0.5
  b.quad('flat', gold, lp.pt(0, eave - 0.02, 0.14), lp.pt(ll, eave - 0.02, 0.14), lp.pt(midL, peak, 0.14), lp.pt(midL, peak, 0.14))
  b.quad('flat', trim, lp.pt(-0.04, eave - 0.04, 0.17), lp.pt(midL, peak + 0.06, 0.17), lp.pt(midL, peak - 0.05, 0.17), lp.pt(0.08, eave - 0.04, 0.17))
  b.quad('flat', trim, lp.pt(midL, peak + 0.06, 0.17), lp.pt(ll + 0.04, eave - 0.04, 0.17), lp.pt(ll - 0.08, eave - 0.04, 0.17), lp.pt(midL, peak - 0.05, 0.17))

  // Right bay sloped brown shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.18, eave + 0.92, -0.5), rp.pt(0.06, eave + 0.92, -0.5))
  wall.ledge(trim, split + rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = split * 0.5
  const rightU = split + (L - split) * 0.5

  // Upper left tall 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.94, 1.72, 1.68, 3, 0.165, trim)
  wall.face('flat', trim, leftU - 0.86, floor + 3.4, 1.72, 0.05, 0.185)

  // Upper right 2-pane window
  windowPane(wall, rightU, floor + 3.06, 1.38, 1.42, 2, 0.03, trim)

  // Lower left golden-amber horizontal-panel garage door with red-brown trim
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xcf8f20, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, leftU - 1.14, floor + i * 0.52, 2.28, 0.055, 0.046)
  }

  // Lower right recessed dark/gated entry
  wall.face('flat', 0x2a241c, rightU - 0.72, floor, 1.44, 2.18, 0.024)
  wall.face('flat', whiteTrim, rightU - 0.42, floor + 0.06, 0.84, 2.02, 0.034)
  wall.face('flat', 0x6c6e70, rightU - 0.34, floor + 0.96, 0.68, 1.0, 0.042)
}

export function taravalBatch03004l(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === deepTealGable) buildDeepTealGable(b, lot, parts, near)
  else if (lot.id === tanSidingGable) buildTanSidingGable(b, lot, parts, near)
  else if (lot.id === goldGable) buildGoldGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
