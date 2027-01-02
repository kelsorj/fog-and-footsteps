import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const navySlateGable = '0051147'
const sageQuoinStucco = '0131509'
const slateBlueGarage = '0141533'
const taupeStairGable = '0149980'
const stoneWhiteGable = '0151928'

const lots = new Map<string, LotMeta>([
  [navySlateGable, { anchor: -9176.58, count: 8, base: 11.91, top: 17.6 }],
  [sageQuoinStucco, { anchor: -9170.65, count: 6, base: 12.2, top: 18.06 }],
  [slateBlueGarage, { anchor: -9194.21, count: 8, base: 11.37, top: 17.12 }],
  [taupeStairGable, { anchor: -9205.54, count: 6, base: 11.35, top: 17.06 }],
  [stoneWhiteGable, { anchor: -9187.09, count: 6, base: 11.64, top: 17.34 }],
])

export const taravalBatch04008Site = (id: string) => lots.has(id)

function sidingLines(wall: Wall, color: number, u0: number, width: number, y0: number, y1: number, step: number, out: number) {
  for (let y = y0; y < y1; y += step) {
    wall.face('flat', color, u0, y, width, 0.025, out)
  }
}

function buildNavySlateGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front: p[0] south/left -> p[1] north/right
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const navy = 0x263245
  const darkNavy = 0x1b2433
  const frame = 0x7c8694
  const trim = 0x3b485c

  shell(b, parts, p, lo, eave, navy, darkNavy)
  const L = wall.len
  const split = L * 0.48
  const peak = eave + 1.18

  // Left bay front gable peak (dark navy charcoal stucco)
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  const midL = ll * 0.5
  b.quad('flat', navy, lp.pt(0, eave - 0.02, 0.06), lp.pt(ll, eave - 0.02, 0.06), lp.pt(midL, peak, 0.06), lp.pt(midL, peak, 0.06))
  // Subtle dark gable fascia rakes
  b.quad('flat', darkNavy, lp.pt(-0.04, eave - 0.04, 0.085), lp.pt(midL, peak + 0.06, 0.085), lp.pt(midL, peak - 0.05, 0.085), lp.pt(0.08, eave - 0.04, 0.085))
  b.quad('flat', darkNavy, lp.pt(midL, peak + 0.06, 0.085), lp.pt(ll + 0.04, eave - 0.04, 0.085), lp.pt(ll - 0.08, eave - 0.04, 0.085), lp.pt(midL, peak - 0.05, 0.085))

  // Right bay subtle parapet cap
  wall.ledge(trim, split + (L - split) * 0.5, eave, L - split + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = split * 0.5
  const rightU = split + (L - split) * 0.5

  // Upper left wide picture window with lower transom bar
  windowPane(wall, leftU, floor + 2.86, 1.98, 1.72, 2, 0.05, frame)
  wall.face('flat', frame, leftU - 0.99, floor + 3.36, 1.98, 0.05, 0.07)

  // Upper right wide 2-pane window
  windowPane(wall, rightU, floor + 3.06, 1.78, 1.38, 2, 0.04, frame)

  // Lower left dark recessed entry opening
  wall.face('flat', 0x0e1218, leftU - 0.72, floor, 1.44, 2.24, 0.025)
  wall.face('flat', 0x1c2430, leftU - 0.44, floor + 0.04, 0.88, 2.08, 0.035)

  // Lower right dark navy garage door
  wall.face('flat', darkNavy, rightU - 1.24, floor - 0.02, 2.48, 2.18, 0.02)
  wall.face('flat', 0x1d2736, rightU - 1.14, floor, 2.28, 2.08, 0.034)
  wall.face('flat', 0x8d99a8, rightU - 0.18, floor + 1.1, 0.36, 0.06, 0.048)
}

function buildSageQuoinStucco(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front on Vicente St: p[5] west/left -> p[0] east/right
  const wall = new Wall(b, ...p[5], ...p[0])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0x9ea69b
  const darkSage = 0x7c8479
  const quoin = 0xbec5ba
  const trim = 0xe4e6e0

  shell(b, parts, p, lo, eave, sage, darkSage)
  const L = wall.len

  // Parapet coping strip
  wall.ledge(darkSage, L * 0.5, eave, L + 0.04, 0.1, 0.14, 0.04)

  // Raised boxy chimney/vent stack on top-left corner with dark flue cap
  wall.face('flat', sage, 0.08, eave, 0.78, 0.92, 0.04)
  wall.ledge(darkSage, 0.47, eave + 0.92, 0.84, 0.09, 0.18, 0.05)
  wall.face('flat', 0x262a28, 0.28, eave + 0.98, 0.38, 0.2, 0.05)

  // Alternating corner quoins along both left & right edges
  for (let y = floor + 0.18; y < eave - 0.12; y += 0.38) {
    const wide = Math.floor((y - floor) / 0.38) % 2 === 0
    const qw = wide ? 0.32 : 0.2
    wall.face('flat', quoin, 0.02, y, qw, 0.24, 0.04)
    wall.face('flat', quoin, L - qw - 0.02, y, qw, 0.24, 0.04)
  }

  if (!near) return
  const midU = L * 0.5

  // Large centered 3-pane upper window with lower transom bar
  windowPane(wall, midU, floor + 2.9, 2.38, 1.88, 3, 0.05, trim)
  wall.face('flat', trim, midU - 1.19, floor + 3.44, 2.38, 0.06, 0.07)

  // Centered recessed olive-gray garage door
  wall.face('flat', 0x454a40, midU - 1.24, floor - 0.02, 2.48, 2.16, 0.02)
  wall.face('flat', 0x6f7465, midU - 1.14, floor, 2.28, 2.06, 0.034)

  // Two small dark diamond vents flanking the garage
  for (const vu of [0.76, L - 0.76]) {
    wall.face('flat', trim, vu - 0.11, floor + 1.16, 0.22, 0.22, 0.035)
    wall.face('flat', 0x262a28, vu - 0.07, floor + 1.2, 0.14, 0.14, 0.048)
    // Lower rectangular foundation vents
    wall.face('flat', 0x3b5944, vu - 0.18, floor + 0.36, 0.36, 0.16, 0.035)
  }
}

function buildSlateBlueGarage(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: p[6] north/left -> p[7] south/right
  const wall = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x5c646e
  const darkSlate = 0x434a53
  const royalBlue = 0x1a386b
  const trim = 0xe8e6e0

  shell(b, parts, p, lo, eave, slate, darkSlate)
  const L = wall.len
  const split = L * 0.5
  const peak = eave + 1.15

  // Left bay cantilevered upper wall
  wall.face('flat', slate, 0, floor + 2.55, split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkSlate, split * 0.5, floor + 2.56, split, 0.11, 0.18, 0.08)

  // Left bay front gable triangle + crisp white fascia rakes + dark attic vent
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  const midL = ll * 0.5
  b.quad('flat', slate, lp.pt(0, eave - 0.02, 0.14), lp.pt(ll, eave - 0.02, 0.14), lp.pt(midL, peak, 0.14), lp.pt(midL, peak, 0.14))
  b.quad('flat', trim, lp.pt(-0.04, eave - 0.04, 0.17), lp.pt(midL, peak + 0.06, 0.17), lp.pt(midL, peak - 0.06, 0.17), lp.pt(0.08, eave - 0.04, 0.17))
  b.quad('flat', trim, lp.pt(midL, peak + 0.06, 0.17), lp.pt(ll + 0.04, eave - 0.04, 0.17), lp.pt(ll - 0.08, eave - 0.04, 0.17), lp.pt(midL, peak - 0.06, 0.17))
  b.quad('flat', 0x383e46, lp.pt(midL - 0.18, eave + 0.34, 0.165), lp.pt(midL + 0.18, eave + 0.34, 0.165), lp.pt(midL + 0.18, eave + 0.64, 0.165), lp.pt(midL - 0.18, eave + 0.64, 0.165))

  // Right bay subtle parapet cap
  wall.ledge(darkSlate, split + (L - split) * 0.5, eave, L - split + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = split * 0.5
  const rightU = split + (L - split) * 0.5

  // Upper left wide 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.94, 2.02, 1.72, 3, 0.165, trim)
  wall.face('flat', trim, leftU - 1.01, floor + 3.44, 2.02, 0.06, 0.185)

  // Upper right wide 3-pane window
  windowPane(wall, rightU, floor + 3.06, 1.92, 1.48, 3, 0.04, trim)

  // Lower left dark gray gated entry
  wall.face('flat', 0x1b1e22, leftU - 0.72, floor, 1.44, 2.22, 0.025)
  wall.face('flat', 0x3d4248, leftU - 0.52, floor + 0.04, 1.04, 2.04, 0.036)
  wall.face('flat', 0x262a2f, leftU - 0.04, floor + 0.04, 0.08, 2.04, 0.048)

  // Lower right deep royal-blue garage door with crisp white frame
  wall.face('flat', trim, rightU - 1.28, floor - 0.02, 2.56, 2.22, 0.02)
  wall.face('flat', royalBlue, rightU - 1.18, floor, 2.36, 2.12, 0.035)
  wall.face('flat', 0xd8dce4, rightU - 0.72, floor + 1.12, 0.34, 0.08, 0.048)
}

function buildTaupeStairGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: recessed left (north) bay p[0]->p[1] (len 2.38), protruding right (south) bay p[2]->p[3] (len 5.32)
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const rightWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(rightWall, rightWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0x9f9991
  const darkTaupe = 0x7d776f
  const trim = 0xebe8e2
  const stairDark = 0x3e4246

  shell(b, parts, p, lo, eave, taupe, darkTaupe)
  const L = rightWall.len
  const peak = eave + 1.28

  // Right bay front gable triangle
  const rp = panel(rightWall, 0, L, 0.025)
  const rl = rp.len
  const midR = rl * 0.5
  b.quad('flat', taupe, rp.pt(0, eave - 0.02, 0.04), rp.pt(rl, eave - 0.02, 0.04), rp.pt(midR, peak, 0.04), rp.pt(midR, peak, 0.04))
  b.quad('flat', darkTaupe, rp.pt(-0.04, eave - 0.04, 0.065), rp.pt(midR, peak + 0.06, 0.065), rp.pt(midR, peak - 0.05, 0.065), rp.pt(0.08, eave - 0.04, 0.065))
  b.quad('flat', darkTaupe, rp.pt(midR, peak + 0.06, 0.065), rp.pt(rl + 0.04, eave - 0.04, 0.065), rp.pt(rl - 0.08, eave - 0.04, 0.065), rp.pt(midR, peak - 0.05, 0.065))

  if (!near) return

  // Left bay small paired upper window + exterior entry stair rising from sidewalk to landing
  windowPane(leftWall, leftWall.len * 0.5, floor + 3.08, 1.38, 1.18, 2, 0.04, trim)
  leftWall.face('flat', stairDark, 0.06, floor, leftWall.len - 0.12, 0.24, 0.4)
  for (let i = 0; i < 6; i++) {
    const su = 0.06 + i * 0.32
    const sy = floor + i * 0.34
    leftWall.face('flat', stairDark, su, sy, 0.36, 0.38, 0.24 + (6 - i) * 0.03)
  }
  // Railing bar
  leftWall.ledge(0x282b2e, leftWall.len * 0.5, floor + 2.55, leftWall.len * 0.9, 0.07, 0.16, 0.34)
  // Dark recessed upper landing door near right corner of left bay
  leftWall.face('flat', 0x26292e, leftWall.len - 0.68, floor + 2.28, 0.62, 1.92, 0.03)

  // Right bay paired white-trimmed 6-over-6 style windows
  windowPane(rightWall, L * 0.36, floor + 3.02, 1.12, 1.38, 2, 0.05, trim)
  windowPane(rightWall, L * 0.64, floor + 3.02, 1.12, 1.38, 2, 0.05, trim)

  // Right bay white sectional garage door with glass-pane grid
  const gu = L * 0.5
  rightWall.face('flat', trim, gu - 1.24, floor - 0.02, 2.48, 2.16, 0.02)
  rightWall.face('flat', 0xe6e4de, gu - 1.14, floor, 2.28, 2.06, 0.034)
  for (let row = 0; row < 4; row++) {
    const py = floor + 0.18 + row * 0.46
    for (let col = 0; col < 4; col++) {
      const px = gu - 1.02 + col * 0.52
      rightWall.face('flat', 0x24282c, px, py, 0.42, 0.28, 0.048)
    }
  }
}

function buildStoneWhiteGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front on Vicente St: main bay p[5]->p[0] (len 4.97), recessed right bay p[1]->p[2] (len 2.65)
  const mainWall = new Wall(b, ...p[5], ...p[0])
  const sideWall = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(mainWall, mainWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const stone = 0x8e7962
  const darkStone = 0x6c5946
  const mortar = 0xa99680
  const whiteGable = 0xebeae4
  const gableGroove = 0xcfd0c8
  const garageBlueGray = 0x8a98a8
  const trim = 0xe8e6e0

  shell(b, parts, p, lo, eave, stone, darkStone)
  const L = mainWall.len
  const peak = eave + 1.24

  // Stacked-stone / Roman-brick horizontal course lines on main and recessed walls
  sidingLines(mainWall, mortar, 0, L, floor + 0.12, eave - 0.04, 0.16, 0.025)
  sidingLines(sideWall, mortar, 0, sideWall.len, floor + 0.12, eave - 0.04, 0.16, 0.025)

  // White horizontal-sided front gable triangle over main bay
  const mp = panel(mainWall, 0, L, 0.025)
  const ml = mp.len
  const midM = ml * 0.5
  b.quad('flat', whiteGable, mp.pt(0, eave - 0.02, 0.05), mp.pt(ml, eave - 0.02, 0.05), mp.pt(midM, peak, 0.05), mp.pt(midM, peak, 0.05))
  for (let y = eave + 0.18; y < peak - 0.12; y += 0.2) {
    const t = (y - eave) / (peak - eave)
    const u0 = midM * t
    const u1 = ml - midM * t
    b.quad('flat', gableGroove, mp.pt(u0, y, 0.062), mp.pt(u1, y, 0.062), mp.pt(u1, y + 0.025, 0.062), mp.pt(u0, y + 0.025, 0.062))
  }
  b.quad('flat', 0x5c5f63, mp.pt(-0.04, eave - 0.04, 0.075), mp.pt(midM, peak + 0.06, 0.075), mp.pt(midM, peak - 0.04, 0.075), mp.pt(0.08, eave - 0.04, 0.075))
  b.quad('flat', 0x5c5f63, mp.pt(midM, peak + 0.06, 0.075), mp.pt(ml + 0.04, eave - 0.04, 0.075), mp.pt(ml - 0.08, eave - 0.04, 0.075), mp.pt(midM, peak - 0.04, 0.075))

  if (!near) return
  const midU = L * 0.5

  // Upper main bay wide 2-pane window
  windowPane(mainWall, midU, floor + 2.98, 1.84, 1.66, 2, 0.045, trim)

  // Lower main bay light blue-gray horizontal-panel garage door
  mainWall.face('flat', 0x555c66, midU - 1.24, floor - 0.02, 2.48, 2.16, 0.02)
  mainWall.face('flat', garageBlueGray, midU - 1.14, floor, 2.28, 2.06, 0.035)
  for (let i = 1; i <= 3; i++) {
    mainWall.face('flat', 0x738090, midU - 1.14, floor + i * 0.5, 2.28, 0.035, 0.048)
  }

  // Two small diamond vents flanking the garage
  for (const vu of [0.58, L - 0.58]) {
    mainWall.face('flat', trim, vu - 0.13, floor + 1.12, 0.26, 0.26, 0.038)
    mainWall.face('flat', 0x262626, vu - 0.08, floor + 1.17, 0.16, 0.16, 0.05)
  }

  // Recessed right bay upper 2-pane window + small exterior stair at far right
  windowPane(sideWall, sideWall.len * 0.44, floor + 3.04, 1.18, 1.44, 2, 0.045, trim)
  sideWall.face('flat', darkStone, sideWall.len - 0.85, floor, 0.8, 0.96, 0.34)
}

export function taravalBatch04008(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === navySlateGable) buildNavySlateGable(b, lot, parts, near)
  else if (lot.id === sageQuoinStucco) buildSageQuoinStucco(b, lot, parts, near)
  else if (lot.id === slateBlueGarage) buildSlateBlueGarage(b, lot, parts, near)
  else if (lot.id === taupeStairGable) buildTaupeStairGable(b, lot, parts, near)
  else if (lot.id === stoneWhiteGable) buildStoneWhiteGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
