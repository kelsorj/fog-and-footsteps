import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const butterYellowArch = '0152675'
const peachScallopGable = '0152861'
const periwinkleBlueGable = '0153241'
const mustardGoldBay = '0154087'

const lots = new Map<string, LotMeta>([
  [butterYellowArch, { anchor: -9187.36, count: 4, base: 12.29, top: 18.05 }],
  [peachScallopGable, { anchor: -9180.05, count: 6, base: 11.99, top: 17.83 }],
  [periwinkleBlueGable, { anchor: -9193.42, count: 4, base: 11.49, top: 17.21 }],
  [mustardGoldBay, { anchor: -9195.69, count: 4, base: 11.37, top: 17.1 }],
])

export const taravalBatch04008bSite = (id: string) => lots.has(id)

function buildButterYellowArch(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const yellow = 0xd9c996
  const darkYellow = 0xb5a474
  const trim = 0xf0eee8
  const garageWhite = 0xe6e4dc

  shell(b, parts, p, lo, eave, yellow, darkYellow)
  const L = wall.len
  const split = L * 0.48
  const rightW = L - split
  const midR = split + rightW * 0.5
  const peak = eave + 1.08

  // Left bay flat parapet cap
  wall.ledge(darkYellow, split * 0.5, eave, split + 0.04, 0.09, 0.14, 0.03)

  // Right bay slightly projecting gabled/arched upper bay
  wall.face('flat', yellow, split, floor + 2.52, rightW, eave - (floor + 2.52), 0.12)
  wall.ledge(darkYellow, midR, floor + 2.54, rightW, 0.1, 0.18, 0.08)
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  const rMid = rl * 0.5
  b.quad('flat', yellow, rp.pt(0, eave - 0.02, 0.12), rp.pt(rl, eave - 0.02, 0.12), rp.pt(rMid, peak, 0.12), rp.pt(rMid, peak, 0.12))
  // Decorative gable coping rakes
  b.quad('flat', darkYellow, rp.pt(-0.04, eave - 0.04, 0.145), rp.pt(rMid, peak + 0.06, 0.145), rp.pt(rMid, peak - 0.05, 0.145), rp.pt(0.08, eave - 0.04, 0.145))
  b.quad('flat', darkYellow, rp.pt(rMid, peak + 0.06, 0.145), rp.pt(rl + 0.04, eave - 0.04, 0.145), rp.pt(rl - 0.08, eave - 0.04, 0.145), rp.pt(rMid, peak - 0.05, 0.145))
  // Small vertical plaque below peak
  b.quad('flat', darkYellow, rp.pt(rMid - 0.14, eave + 0.28, 0.14), rp.pt(rMid + 0.14, eave + 0.28, 0.14), rp.pt(rMid + 0.14, eave + 0.62, 0.14), rp.pt(rMid - 0.14, eave + 0.62, 0.14))

  if (!near) return
  const leftU = split * 0.5

  // Upper left 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.72, 1.48, 2, 0.045, trim)

  // Upper right wide 3-pane window with lower transom bar
  windowPane(wall, midR, floor + 2.86, 2.04, 1.76, 3, 0.145, trim)
  wall.face('flat', trim, midR - 1.02, floor + 3.36, 2.04, 0.06, 0.165)

  // Lower left white sectional garage door with dark glass strip
  wall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.16, 0.02)
  wall.face('flat', garageWhite, leftU - 1.14, floor, 2.28, 2.06, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xc9c6bc, leftU - 1.14, floor + i * 0.5, 2.28, 0.03, 0.046)
  }
  wall.face('flat', 0x202429, leftU - 1.02, floor + 1.42, 2.04, 0.28, 0.048)
  wall.face('flat', trim, leftU - 0.04, floor + 1.42, 0.08, 0.28, 0.056)

  // Lower right dark gated entry with light arch surround
  wall.face('flat', trim, midR - 0.78, floor, 1.56, 2.26, 0.025)
  wall.face('flat', 0x1e2228, midR - 0.68, floor, 1.36, 2.14, 0.035)
  wall.face('flat', 0x4b5158, midR - 0.52, floor + 0.04, 1.04, 2.0, 0.045)
  wall.face('flat', 0x262b30, midR - 0.04, floor + 0.04, 0.08, 2.0, 0.054)
}

function buildPeachScallopGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front on Vicente St:
  // protruding left bay p[4]->p[5] (len 4.13), step wall p[5]->p[0] (len 1.30), recessed right bay p[0]->p[1] (len 3.25)
  const leftWall = new Wall(b, ...p[4], ...p[5])
  const stepWall = new Wall(b, ...p[5], ...p[0])
  const rightWall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(leftWall, leftWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const peach = 0xd6b898
  const darkPeach = 0xb39476
  const trim = 0xf2f0ea
  const garageWhite = 0xebe8e0

  shell(b, parts, p, lo, eave, peach, darkPeach)
  const L = leftWall.len
  const peak = eave + 1.18

  // Left bay white scalloped gable triangle with dark roof edge rakes
  const lp = panel(leftWall, 0, L, 0.025)
  const ll = lp.len
  const midL = ll * 0.5
  b.quad('flat', trim, lp.pt(0, eave - 0.02, 0.05), lp.pt(ll, eave - 0.02, 0.05), lp.pt(midL, peak, 0.05), lp.pt(midL, peak, 0.05))
  // Scallop dots along gable base
  for (let u = 0.24; u < ll - 0.2; u += 0.34) {
    b.quad('flat', darkPeach, lp.pt(u - 0.08, eave - 0.04, 0.062), lp.pt(u + 0.08, eave - 0.04, 0.062), lp.pt(u + 0.08, eave + 0.08, 0.062), lp.pt(u - 0.08, eave + 0.08, 0.062))
  }
  b.quad('flat', 0x5c5044, lp.pt(-0.04, eave - 0.04, 0.075), lp.pt(midL, peak + 0.06, 0.075), lp.pt(midL, peak - 0.04, 0.075), lp.pt(0.08, eave - 0.04, 0.075))
  b.quad('flat', 0x5c5044, lp.pt(midL, peak + 0.06, 0.075), lp.pt(ll + 0.04, eave - 0.04, 0.075), lp.pt(ll - 0.08, eave - 0.04, 0.075), lp.pt(midL, peak - 0.04, 0.075))

  // Right bay subtle parapet cap
  rightWall.ledge(darkPeach, rightWall.len * 0.5, eave, rightWall.len + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = L * 0.5

  // Left bay upper 2-pane window
  windowPane(leftWall, leftU, floor + 2.98, 1.72, 1.56, 2, 0.045, trim)

  // Left bay white sectional garage door with glass strip
  leftWall.face('flat', trim, leftU - 1.24, floor - 0.02, 2.48, 2.16, 0.02)
  leftWall.face('flat', garageWhite, leftU - 1.14, floor, 2.28, 2.06, 0.034)
  for (let i = 1; i <= 3; i++) {
    leftWall.face('flat', 0xc9c6bc, leftU - 1.14, floor + i * 0.5, 2.28, 0.03, 0.046)
  }
  leftWall.face('flat', 0x202429, leftU - 1.02, floor + 1.4, 2.04, 0.28, 0.048)
  leftWall.face('flat', trim, leftU - 0.04, floor + 1.4, 0.08, 0.28, 0.056)

  // Small dark diamond vent left of garage
  leftWall.face('flat', trim, 0.42 - 0.12, floor + 1.2, 0.24, 0.24, 0.038)
  leftWall.face('flat', 0x262626, 0.42 - 0.07, floor + 1.25, 0.14, 0.14, 0.05)

  // Step wall tall narrow landing window
  windowPane(stepWall, stepWall.len * 0.5, floor + 2.86, 0.58, 1.44, 1, 0.045, trim)

  // Right bay paired upper window + exterior entry stairs on right
  windowPane(rightWall, rightWall.len * 0.54, floor + 3.04, 1.42, 1.46, 2, 0.045, trim)
  for (let i = 0; i < 6; i++) {
    const su = rightWall.len - 0.18 - i * 0.26
    const sy = floor + i * 0.34
    rightWall.face('flat', darkPeach, su - 0.34, sy, 0.38, 0.38, 0.26 + (6 - i) * 0.03)
  }
  rightWall.ledge(0x7c6854, rightWall.len * 0.62, floor + 2.48, rightWall.len * 0.66, 0.07, 0.14, 0.32)
}

function buildPeriwinkleBlueGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x5c7394
  const darkBlue = 0x415470
  const trim = 0xe8ecf0
  const garageWhite = 0xe6e9ed

  shell(b, parts, p, lo, eave, blue, darkBlue)
  const L = wall.len
  const split = L * 0.5
  const peak = eave + 1.15

  // Left bay solid blue front gable peak
  const lp = panel(wall, 0, split, 0.025)
  const ll = lp.len
  const midL = ll * 0.5
  b.quad('flat', blue, lp.pt(0, eave - 0.02, 0.05), lp.pt(ll, eave - 0.02, 0.05), lp.pt(midL, peak, 0.05), lp.pt(midL, peak, 0.05))
  b.quad('flat', darkBlue, lp.pt(-0.04, eave - 0.04, 0.07), lp.pt(midL, peak + 0.06, 0.07), lp.pt(midL, peak - 0.04, 0.07), lp.pt(0.08, eave - 0.04, 0.07))
  b.quad('flat', darkBlue, lp.pt(midL, peak + 0.06, 0.07), lp.pt(ll + 0.04, eave - 0.04, 0.07), lp.pt(ll - 0.08, eave - 0.04, 0.07), lp.pt(midL, peak - 0.04, 0.07))

  // Right bay subtle parapet cap
  wall.ledge(darkBlue, split + (L - split) * 0.5, eave, L - split + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = split * 0.5
  const rightU = split + (L - split) * 0.5

  // Upper left wide 3-pane window with lower transom bar
  windowPane(wall, leftU, floor + 2.86, 2.12, 1.76, 3, 0.05, trim)
  wall.face('flat', trim, leftU - 1.06, floor + 3.36, 2.12, 0.06, 0.07)

  // Upper right wide 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.84, 1.48, 2, 0.045, trim)

  // Lower left dark arched recessed entry
  wall.face('flat', 0x1b2028, leftU - 0.72, floor, 1.44, 2.22, 0.025)
  wall.face('flat', 0x2f3742, leftU - 0.48, floor + 0.04, 0.96, 2.04, 0.036)

  // Lower right white horizontal-panel glass garage door + small diamond vent on far right
  wall.face('flat', trim, rightU - 1.24, floor - 0.02, 2.48, 2.16, 0.02)
  wall.face('flat', garageWhite, rightU - 1.14, floor, 2.28, 2.06, 0.034)
  for (let row = 0; row < 4; row++) {
    const py = floor + 0.18 + row * 0.46
    for (let col = 0; col < 3; col++) {
      const px = rightU - 1.0 + col * 0.68
      wall.face('flat', 0x252b34, px, py, 0.56, 0.28, 0.048)
    }
  }
  wall.face('flat', trim, L - 0.36 - 0.12, floor + 1.14, 0.24, 0.24, 0.038)
  wall.face('flat', 0x262c34, L - 0.36 - 0.07, floor + 1.19, 0.14, 0.14, 0.05)
}

function buildMustardGoldBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const mustard = 0x8f6f2a
  const darkMustard = 0x6b511c
  const brownTrim = 0x4b2416
  const woodGarage = 0x6c421c

  shell(b, parts, p, lo, eave, mustard, darkMustard)
  const L = wall.len
  const split = L * 0.48
  const rightW = L - split
  const midR = split + rightW * 0.5
  const peak = eave + 0.96

  // Left bay flat parapet cap
  wall.ledge(darkMustard, split * 0.5, eave, split + 0.04, 0.1, 0.16, 0.03)

  // Right bay slightly projecting upper bay with peaked cornice
  wall.face('flat', mustard, split, floor + 2.52, rightW, eave - (floor + 2.52), 0.12)
  wall.ledge(darkMustard, midR, floor + 2.54, rightW, 0.1, 0.18, 0.08)
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  const rMid = rl * 0.5
  b.quad('flat', mustard, rp.pt(0, eave - 0.02, 0.12), rp.pt(rl, eave - 0.02, 0.12), rp.pt(rMid, peak, 0.12), rp.pt(rMid, peak, 0.12))
  b.quad('flat', darkMustard, rp.pt(-0.04, eave - 0.04, 0.145), rp.pt(rMid, peak + 0.06, 0.145), rp.pt(rMid, peak - 0.05, 0.145), rp.pt(0.08, eave - 0.04, 0.145))
  b.quad('flat', darkMustard, rp.pt(rMid, peak + 0.06, 0.145), rp.pt(rl + 0.04, eave - 0.04, 0.145), rp.pt(rl - 0.08, eave - 0.04, 0.145), rp.pt(rMid, peak - 0.05, 0.145))

  if (!near) return
  const leftU = split * 0.5

  // Upper left paired 2-pane window with dark red-brown trim
  windowPane(wall, leftU, floor + 3.04, 1.66, 1.48, 2, 0.045, brownTrim)

  // Upper right wide 3-pane window with lower transom bar & dark red-brown trim
  windowPane(wall, midR, floor + 2.86, 2.08, 1.76, 3, 0.145, brownTrim)
  wall.face('flat', brownTrim, midR - 1.04, floor + 3.36, 2.08, 0.06, 0.165)

  // Lower left warm wood-slat horizontal garage door
  wall.face('flat', brownTrim, leftU - 1.24, floor - 0.02, 2.48, 2.16, 0.02)
  wall.face('flat', woodGarage, leftU - 1.14, floor, 2.28, 2.06, 0.034)
  for (let i = 1; i <= 4; i++) {
    wall.face('flat', 0x45280f, leftU - 1.14, floor + i * 0.4, 2.28, 0.04, 0.048)
  }

  // Lower right dark recessed entry
  wall.face('flat', 0x1e1812, midR - 0.72, floor, 1.44, 2.2, 0.025)
  wall.face('flat', 0x3b2c1d, midR - 0.44, floor + 0.04, 0.88, 2.04, 0.036)
}

export function taravalBatch04008b(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === butterYellowArch) buildButterYellowArch(b, lot, parts, near)
  else if (lot.id === peachScallopGable) buildPeachScallopGable(b, lot, parts, near)
  else if (lot.id === periwinkleBlueGable) buildPeriwinkleBlueGable(b, lot, parts, near)
  else if (lot.id === mustardGoldBay) buildMustardGoldBay(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
