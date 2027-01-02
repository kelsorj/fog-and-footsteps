import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const creamShutters = '0149779'
const grayBrownMansard = '0148125'
const whiteBrownRoof = '0149775'
const tanHipRoof = '0152284'
const slateGrayFlat = '0152906'

const lots = new Map<string, LotMeta>([
  [creamShutters, { anchor: -9304.06, count: 6, base: 8.29, top: 14.17 }],
  [grayBrownMansard, { anchor: -9294.28, count: 6, base: 7.97, top: 13.72 }],
  [whiteBrownRoof, { anchor: -9233.32, count: 8, base: 12.24, top: 18.05 }],
  [tanHipRoof, { anchor: -9274.44, count: 4, base: 8.74, top: 14.47 }],
  [slateGrayFlat, { anchor: -9227.33, count: 4, base: 11.71, top: 17.45 }],
])

export const taravalBatch03004iSite = (id: string) => lots.has(id)

function sidingLines(wall: Wall, color: number, u0: number, width: number, y0: number, y1: number, step: number, out: number) {
  for (let y = y0; y < y1; y += step) {
    wall.face('flat', color, u0, y, width, 0.025, out)
  }
}

function buildCreamShutters(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: left bay bumps out along p[0] -> p[1], right bay sits along p[0] -> p[3]
  const wall = new Wall(b, ...p[0], ...p[3])
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const siding = 0xcfcab8
  const darkSiding = 0xb2ad9c
  const groove = 0xa39e8d
  const shutterBlue = 0x6f7f8c
  const trim = 0xf0ede6

  shell(b, parts, p, lo, eave, siding, darkSiding)
  const L = wall.len
  const LL = leftWall.len
  const split = L * 0.56

  // Stepped flat parapet: left bay slightly taller than right bay (on actual bump-out wall)
  leftWall.face('flat', siding, 0, eave - 0.04, LL, 0.34, 0.02)
  leftWall.ledge(darkSiding, LL / 2, eave + 0.28, LL + 0.04, 0.11, 0.16, 0.04)
  wall.ledge(darkSiding, split + (L - split) / 2, eave - 0.02, L - split, 0.11, 0.16, 0.04)

  // Horizontal clapboard siding lines
  sidingLines(leftWall, groove, 0, LL, floor + 0.2, eave + 0.26, 0.22, 0.028)
  sidingLines(wall, groove, split, L - split, floor + 0.2, eave - 0.06, 0.22, 0.015)

  if (!near) return
  const leftU = LL * 0.5
  const rightU = L * 0.77

  // Upper left wide 3-pane window flanked by blue-gray louvered shutters (on leftWall)
  windowPane(leftWall, leftU, floor + 2.98, 1.88, 1.56, 3, 0.035, trim)
  leftWall.face('flat', shutterBlue, leftU - 1.32, floor + 2.94, 0.36, 1.62, 0.05)
  leftWall.face('flat', shutterBlue, leftU + 0.96, floor + 2.94, 0.36, 1.62, 0.05)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.28, 1.4, 2, 0.03, trim)

  // Lower left blue-gray horizontal-panel garage door (on leftWall)
  leftWall.face('flat', 0x5c6a76, leftU - 1.24, floor - 0.02, 2.48, 2.24, 0.03)
  leftWall.face('flat', 0x768592, leftU - 1.14, floor, 2.28, 2.14, 0.044)
  for (let i = 1; i <= 3; i++) {
    leftWall.face('flat', 0x5d6c78, leftU - 1.14, floor + i * 0.52, 2.28, 0.04, 0.056)
  }

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x1a1c1e, rightU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0xbac0c4, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildGrayBrownMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: left bay bumps out along p[2] -> p[3], right bay sits along p[2] -> p[5]
  const wall = new Wall(b, ...p[2], ...p[5])
  const leftWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x8e969b
  const darkPaint = 0x737b80
  const roofBrown = 0x5b4636
  const trim = 0xf0eee8

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const LL = leftWall.len
  const split = L * 0.58

  // Left bay sloped dark brown shingle roof strip (on leftWall)
  const lp = panel(leftWall, 0, LL, 0.025)
  const ll = lp.len
  b.quad('flat', roofBrown, lp.pt(0, eave - 0.03, 0.04), lp.pt(ll, eave - 0.03, 0.04), lp.pt(ll - 0.16, eave + 0.9, -0.48), lp.pt(0.24, eave + 0.9, -0.48))
  leftWall.ledge(0x423226, LL / 2, eave - 0.02, LL + 0.04, 0.09, 0.14, 0.03)

  // Right bay hipped dark brown shingle roof strip
  const rp = panel(wall, split, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl * 0.72, eave + 1.04, -0.52), rp.pt(rl * 0.28, eave + 1.04, -0.52))
  wall.ledge(0x423226, split + rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Slight cantilevered upper right bay
  wall.face('flat', paint, split, floor + 2.55, L - split, eave - (floor + 2.55), 0.14)
  wall.ledge(darkPaint, split + (L - split) / 2, floor + 2.56, L - split, 0.11, 0.18, 0.08)

  if (!near) return
  const leftU = LL * 0.5
  const rightU = L * 0.78

  // Upper left white-trimmed 2-pane window (on leftWall)
  windowPane(leftWall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.035, trim)

  // Upper right wide white-trimmed 2-pane window with white left shutter
  windowPane(wall, rightU, floor + 2.98, 1.68, 1.54, 2, 0.165, trim)
  wall.face('flat', trim, rightU - 1.24, floor + 2.94, 0.38, 1.6, 0.18)

  // Lower left dark recessed entry opening (on leftWall)
  leftWall.face('flat', 0x262422, leftU - 0.78, floor, 1.56, 2.22, 0.03)

  // Lower right gray-and-white horizontal-panel garage door
  wall.face('flat', trim, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x7e868c, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, rightU - 1.14, floor + i * 0.52, 2.28, 0.06, 0.046)
  }
}

function buildWhiteBrownRoof(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[6] south/left -> p[7] north/right
  const wall = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xe4e3de
  const darkPaint = 0xc9c8c2
  const roofBrown = 0x8e5d3e
  const trim = 0xf2f1ec

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len
  const split = L * 0.5

  // Warm brown shingle hip roof strip across full frontage
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.4, eave + 0.96, -0.5), rp.pt(0.4, eave + 0.96, -0.5))
  wall.ledge(0x6b452d, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  // Slight cantilevered upper right bay
  wall.face('flat', paint, split, floor + 2.55, L - split, eave - (floor + 2.55), 0.12)
  wall.ledge(darkPaint, split + (L - split) / 2, floor + 2.56, L - split, 0.11, 0.16, 0.06)

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.75

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)

  // Upper right wide 3-pane window with lower transom bar
  windowPane(wall, rightU, floor + 2.98, 1.88, 1.56, 3, 0.145, trim)
  wall.face('flat', trim, rightU - 0.94, floor + 3.36, 1.88, 0.055, 0.17)

  // Lower left recessed dark entry with dark brown trim
  wall.face('flat', 0x5e412f, leftU - 0.78, floor, 1.56, 2.22, 0.02)
  wall.face('flat', 0x1e1d1c, leftU - 0.68, floor, 1.36, 2.12, 0.03)

  // Lower right recessed dark garage opening with warm brown frame
  wall.face('flat', 0x5e412f, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x2a2725, rightU - 1.14, floor, 2.28, 2.14, 0.032)
}

function buildTanHipRoof(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing street front viewed from south looking north: p[3] west/left -> p[0] east/right
  const wall = new Wall(b, ...p[3], ...p[0])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xc6a98b
  const darkPaint = 0xa98c6f
  const roofSlate = 0x5e6664
  const trim = 0xf0ede6

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len

  // Slate-gray shingle hip roof strip across full frontage
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofSlate, rp.pt(0, eave - 0.03, 0.04), rp.pt(rl, eave - 0.03, 0.04), rp.pt(rl - 0.4, eave + 0.96, -0.5), rp.pt(0.4, eave + 0.96, -0.5))
  wall.ledge(0x454c4a, rl / 2, eave - 0.02, rl + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.74

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)

  // Upper right taller white-trimmed 2-pane window with lower transom bar
  windowPane(wall, rightU, floor + 2.88, 1.48, 1.66, 2, 0.03, trim)
  wall.face('flat', trim, rightU - 0.74, floor + 3.34, 1.48, 0.06, 0.055)

  // Lower left recessed dark entry with vertical security grille
  wall.face('flat', 0x1c1e20, leftU - 0.74, floor, 1.48, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 0.64 + i * 0.32
    wall.face('flat', 0x767a7e, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }

  // Lower right tan-and-white horizontal-panel garage door with 2 dark upper glass panes
  wall.face('flat', trim, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xc09f7d, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, rightU - 1.14, floor + i * 0.52, 2.28, 0.06, 0.046)
  }
  wall.face('flat', 0x202224, rightU - 0.92, floor + 1.54, 0.84, 0.24, 0.05)
  wall.face('flat', 0x202224, rightU + 0.08, floor + 1.54, 0.84, 0.24, 0.05)
}

function buildSlateGrayFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[0] south/left -> p[1] north/right
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xbac0c8
  const darkPaint = 0x9ea5ae
  const coping = 0xd9cebc
  const trim = 0xf0ede6

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len

  // Flat parapet with warm cream coping trim
  wall.ledge(coping, L / 2, eave - 0.04, L + 0.04, 0.16, 0.18, 0.04)

  if (!near) return
  const leftU = L * 0.25
  const rightU = L * 0.74

  // Upper left recessed white-trimmed 2-pane window with eyebrow hood
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.44, 2, 0.03, trim)
  wall.ledge(coping, leftU, floor + 4.54, 1.62, 0.12, 0.22, 0.06)

  // Upper right wider 3-pane window with eyebrow hood and wrought-iron balcony railing
  windowPane(wall, rightU, floor + 2.98, 1.88, 1.56, 3, 0.03, trim)
  wall.ledge(coping, rightU, floor + 4.6, 2.12, 0.12, 0.22, 0.06)
  wall.ledge(0x3a3d40, rightU, floor + 2.74, 2.1, 0.1, 0.26, 0.1)
  wall.ledge(0x2a2c2e, rightU, floor + 3.44, 2.1, 0.06, 0.1, 0.18)
  for (let i = 0; i <= 6; i++) {
    const u = rightU - 0.96 + i * 0.32
    wall.face('flat', 0x2a2c2e, u - 0.015, floor + 2.78, 0.03, 0.66, 0.18)
  }

  // Lower left dark recessed entry alcove
  wall.face('flat', 0x1b1a18, leftU - 0.74, floor, 1.48, 2.22, 0.022)

  // Lower right cream-and-tan horizontal-panel garage door with 2 dark upper glass panes
  wall.face('flat', trim, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0xc9b89c, rightU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', trim, rightU - 1.14, floor + i * 0.52, 2.28, 0.06, 0.046)
  }
  wall.face('flat', 0x202224, rightU - 0.92, floor + 1.54, 0.84, 0.24, 0.05)
  wall.face('flat', 0x202224, rightU + 0.08, floor + 1.54, 0.84, 0.24, 0.05)
}

export function taravalBatch03004i(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === creamShutters) buildCreamShutters(b, lot, parts, near)
  else if (lot.id === grayBrownMansard) buildGrayBrownMansard(b, lot, parts, near)
  else if (lot.id === whiteBrownRoof) buildWhiteBrownRoof(b, lot, parts, near)
  else if (lot.id === tanHipRoof) buildTanHipRoof(b, lot, parts, near)
  else if (lot.id === slateGrayFlat) buildSlateGrayFlat(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
