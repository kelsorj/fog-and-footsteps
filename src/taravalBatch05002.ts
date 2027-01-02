import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const terracottaGable = '0049354'
const dustyPinkStair = '0096815'
const slateBlueBalcony = '0106686'
const creamHipGable = '0118733'

const lots = new Map<string, LotMeta>([
  [terracottaGable, { anchor: -9215.74, count: 6, base: 9.74, top: 15.39 }],
  [dustyPinkStair, { anchor: -9206.38, count: 11, base: 9.16, top: 14.42 }],
  [slateBlueBalcony, { anchor: -9221.57, count: 8, base: 9.14, top: 15.02 }],
  [creamHipGable, { anchor: -9212.46, count: 10, base: 9.2, top: 15.01 }],
])

export const taravalBatch05002Site = (id: string) => lots.has(id)

function buildTerracottaGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: recessed left wing p[0]->p[1] (len 1.80), step p[1]->p[2] (len 1.27), main bay p[2]->p[3] (len 5.79)
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const mainWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(mainWall, mainWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const terra = 0x8a3a26
  const darkTerra = 0x66291a
  const shingle = 0xa97262
  const darkShingle = 0x7c4f42
  const trim = 0xdce2e8

  shell(b, parts, p, lo, eave, terra, darkTerra)
  const L = mainWall.len
  const peak = eave + 1.92
  const midU = L * 0.52

  // Steep pitched shingle gable peak centered on main bay
  const gp = panel(mainWall, L * 0.14, L * 0.88, 0.025)
  const gl = gp.len
  const gMid = gl * 0.5
  b.quad('flat', shingle, gp.pt(0, eave - 0.02, 0.06), gp.pt(gl, eave - 0.02, 0.06), gp.pt(gMid, peak, 0.06), gp.pt(gMid, peak, 0.06))
  for (let y = eave + 0.24; y < peak - 0.12; y += 0.24) {
    const t = (y - eave) / (peak - eave)
    const u0 = gMid * t
    const u1 = gl - gMid * t
    b.quad('flat', darkShingle, gp.pt(u0, y, 0.072), gp.pt(u1, y, 0.072), gp.pt(u1, y + 0.03, 0.072), gp.pt(u0, y + 0.03, 0.072))
  }
  b.quad('flat', trim, gp.pt(-0.04, eave - 0.04, 0.088), gp.pt(gMid, peak + 0.06, 0.088), gp.pt(gMid, peak - 0.05, 0.088), gp.pt(0.08, eave - 0.04, 0.088))
  b.quad('flat', trim, gp.pt(gMid, peak + 0.06, 0.088), gp.pt(gl + 0.04, eave - 0.04, 0.088), gp.pt(gl - 0.08, eave - 0.04, 0.088), gp.pt(gMid, peak - 0.05, 0.088))

  // Low flat parapet cap over left wing
  leftWall.ledge(darkTerra, leftWall.len * 0.5, eave, leftWall.len + 0.04, 0.09, 0.14, 0.03)

  if (!near) return

  // Left recessed wing small upper landing window + dark stair wall below
  windowPane(leftWall, leftWall.len * 0.5, floor + 2.98, 1.12, 1.24, 1, 0.045, trim)
  leftWall.face('flat', darkTerra, 0.04, floor, leftWall.len - 0.08, 1.9, 0.24)

  // Main bay wide 3-pane upper window with lower transom bar
  windowPane(mainWall, midU, floor + 2.86, 2.22, 1.82, 3, 0.05, trim)
  mainWall.face('flat', trim, midU - 1.11, floor + 3.38, 2.22, 0.06, 0.07)

  // Main bay dark recessed garage door with flanking diamond vents
  mainWall.face('flat', trim, midU - 1.28, floor - 0.02, 2.56, 2.16, 0.02)
  mainWall.face('flat', 0x562317, midU - 1.18, floor, 2.36, 2.06, 0.034)
  for (const vu of [midU - 1.68, midU + 1.62]) {
    if (vu < 0.2 || vu > L - 0.2) continue
    mainWall.face('flat', trim, vu - 0.12, floor + 1.12, 0.24, 0.24, 0.038)
    mainWall.face('flat', 0x2a1410, vu - 0.07, floor + 1.17, 0.14, 0.14, 0.05)
  }

  // Stepped entry cheek wall on left side of main bay
  for (let i = 0; i < 4; i++) {
    mainWall.face('flat', terra, 0.04 + i * 0.28, floor, 0.34, 1.92 - i * 0.38, 0.42)
  }
}

function buildDustyPinkStair(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: recessed left bay p[7]->p[8] (len 3.45), step p[8]->p[9] (len 1.17), protruding right bay p[9]->p[10] (len 4.09)
  const leftWall = new Wall(b, ...p[7], ...p[8])
  const rightWall = new Wall(b, ...p[9], ...p[10])
  const floor = b.at(...point(rightWall, rightWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const pink = 0xc5a2a4
  const darkPink = 0x9e7e80
  const trim = 0xeae6e6
  const garageWhite = 0xebe6e2

  shell(b, parts, p, lo, eave, pink, darkPink)
  const L = rightWall.len

  // Stepped parapet cornice over right bay + small raised right finial block
  rightWall.ledge(darkPink, L * 0.5, eave, L + 0.04, 0.14, 0.18, 0.04)
  rightWall.face('flat', pink, L - 0.92, eave, 0.92, 0.42, 0.04)
  rightWall.ledge(darkPink, L - 0.46, eave + 0.42, 0.96, 0.09, 0.14, 0.05)

  // Left bay flat parapet cap
  leftWall.ledge(darkPink, leftWall.len * 0.5, eave - 0.28, leftWall.len + 0.04, 0.1, 0.14, 0.03)

  if (!near) return

  // Left recessed bay upper 2-pane window
  windowPane(leftWall, leftWall.len * 0.48, floor + 2.74, 1.48, 1.38, 2, 0.045, trim)

  // Sloped pink stair wall rising toward right landing + small dark landing door
  leftWall.face('flat', pink, 0.96, floor, leftWall.len - 1.0, 1.25, 0.36)
  leftWall.face('flat', pink, 1.68, floor + 1.25, leftWall.len - 1.72, 1.05, 0.36)
  leftWall.face('flat', 0x3b2c2e, leftWall.len - 0.72, floor + 2.28, 0.68, 1.88, 0.04)

  // Right bay upper 2-pane window with lower transom bar
  const midU = L * 0.5
  windowPane(rightWall, midU, floor + 2.7, 1.56, 1.56, 2, 0.045, trim)
  rightWall.face('flat', trim, midU - 0.78, floor + 3.16, 1.56, 0.06, 0.065)

  // Right bay white sectional garage door with glass strip
  rightWall.face('flat', darkPink, midU - 1.18, floor - 0.02, 2.36, 2.08, 0.02)
  rightWall.face('flat', garageWhite, midU - 1.08, floor, 2.16, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    rightWall.face('flat', 0xc9bebe, midU - 1.08, floor + i * 0.48, 2.16, 0.03, 0.046)
  }
  rightWall.face('flat', 0x202428, midU - 0.96, floor + 1.34, 1.92, 0.26, 0.048)
  rightWall.face('flat', trim, midU - 0.04, floor + 1.34, 0.08, 0.26, 0.056)
}

function buildSlateBlueBalcony(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: p[0] north/left -> p[1] south/right (len 7.76)
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x5c6f89
  const darkBlue = 0x415066
  const roofBrown = 0x4b2e28
  const trim = 0xe8ecf0
  const garageWhite = 0xebedf0

  shell(b, parts, p, lo, eave, blue, darkBlue)
  const L = wall.len
  const entryW = L * 0.22
  const mainStart = entryW
  const mainW = L - entryW
  const mainMid = mainStart + mainW * 0.5

  // Subtle horizontal siding lines across main facade
  for (let y = floor + 0.2; y < eave - 0.08; y += 0.24) {
    wall.face('flat', darkBlue, mainStart, y, mainW, 0.02, 0.022)
  }

  // Dark brown hipped roof cap over main portion
  const rp = panel(wall, mainStart, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofBrown, rp.pt(-0.08, eave - 0.02, 0.1), rp.pt(rl + 0.08, eave - 0.02, 0.1), rp.pt(rl * 0.78, eave + 1.18, 0.1), rp.pt(rl * 0.22, eave + 1.18, 0.1))
  wall.ledge(darkBlue, mainMid, eave, mainW + 0.12, 0.1, 0.16, 0.06)

  if (!near) return

  // Left narrow recessed dark entry bay
  wall.face('flat', darkBlue, 0, floor + 2.7, entryW, eave - (floor + 2.7), 0.02)
  wall.face('flat', 0x1a1e24, entryW * 0.16, floor, entryW * 0.68, 2.28, 0.03)

  // Tall paired upper French-style windows
  const w1 = mainStart + mainW * 0.3
  const w2 = mainStart + mainW * 0.7
  windowPane(wall, w1, floor + 2.76, 1.06, 2.02, 2, 0.045, trim)
  windowPane(wall, w2, floor + 2.76, 1.06, 2.02, 2, 0.045, trim)

  // Thin wrought-iron balcony railing across upper windows
  wall.ledge(0xd0d4da, mainMid, floor + 2.72, mainW * 0.64, 0.07, 0.3, 0.18)
  wall.ledge(0x282c32, mainMid, floor + 3.68, mainW * 0.64, 0.05, 0.06, 0.28)
  for (let u = mainMid - mainW * 0.3; u <= mainMid + mainW * 0.3; u += 0.28) {
    wall.face('flat', 0x282c32, u, floor + 2.74, 0.03, 0.94, 0.29)
  }

  // Lower left white entry door with white surround
  wall.face('flat', trim, mainStart + 0.22, floor, 1.04, 2.26, 0.025)
  wall.face('flat', 0xe2e6ec, mainStart + 0.3, floor + 0.02, 0.88, 2.16, 0.038)

  // Lower right white grid-glass garage door
  const gu = mainStart + mainW * 0.62
  wall.face('flat', trim, gu - 1.24, floor - 0.02, 2.48, 2.18, 0.02)
  wall.face('flat', garageWhite, gu - 1.14, floor, 2.28, 2.08, 0.034)
  for (let row = 0; row < 4; row++) {
    const py = floor + 0.18 + row * 0.46
    for (let col = 0; col < 3; col++) {
      const px = gu - 1.0 + col * 0.68
      wall.face('flat', 0x252c36, px, py, 0.56, 0.28, 0.048)
    }
  }
}

function buildCreamHipGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: recessed left entry p[6]->p[7] (len 1.23), main bay p[8]->p[9] (len 6.37)
  const leftWall = new Wall(b, ...p[6], ...p[7])
  const wall = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xd9cda6
  const darkCream = 0xb5a882
  const roofTerra = 0x6b3f2e
  const trim = 0x2a2f36
  const garageWhite = 0xe8e2d2

  shell(b, parts, p, lo, eave, cream, darkCream)
  const L = wall.len
  const midU = L * 0.5

  // Hipped terracotta roof cap + small centered cream gable peak
  const rp = panel(wall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofTerra, rp.pt(-0.08, eave - 0.02, 0.08), rp.pt(rl + 0.08, eave - 0.02, 0.08), rp.pt(rl * 0.78, eave + 1.18, 0.08), rp.pt(rl * 0.22, eave + 1.18, 0.08))
  b.quad('flat', cream, rp.pt(rl * 0.26, eave - 0.02, 0.1), rp.pt(rl * 0.74, eave - 0.02, 0.1), rp.pt(rl * 0.5, eave + 0.96, 0.1), rp.pt(rl * 0.5, eave + 0.96, 0.1))

  if (!near) return

  // Left recessed dark entry stair bay
  leftWall.face('flat', 0x2b241d, 0.12, floor, leftWall.len - 0.24, 2.38, 0.04)

  // Large centered dark-framed 3-pane upper window with lower transom bar
  windowPane(wall, midU, floor + 2.86, 2.36, 1.88, 3, 0.05, trim)
  wall.face('flat', trim, midU - 1.18, floor + 3.38, 2.36, 0.06, 0.07)

  // Centered white sectional garage door with glass strip
  wall.face('flat', darkCream, midU - 1.24, floor - 0.02, 2.48, 2.16, 0.02)
  wall.face('flat', garageWhite, midU - 1.14, floor, 2.28, 2.06, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xc9be9f, midU - 1.14, floor + i * 0.5, 2.28, 0.03, 0.046)
  }
  wall.face('flat', 0x22252a, midU - 1.02, floor + 1.4, 2.04, 0.26, 0.048)
  wall.face('flat', garageWhite, midU - 0.04, floor + 1.4, 0.08, 0.26, 0.056)

  // Two small dark diamond vents to the right of the garage
  for (const vu of [midU + 1.62, midU + 2.16]) {
    if (vu > L - 0.2) continue
    wall.face('flat', trim, vu - 0.1, floor + 1.12, 0.2, 0.2, 0.038)
    wall.face('flat', 0x1a1c20, vu - 0.06, floor + 1.16, 0.12, 0.12, 0.05)
  }
}

export function taravalBatch05002(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === terracottaGable) buildTerracottaGable(b, lot, parts, near)
  else if (lot.id === dustyPinkStair) buildDustyPinkStair(b, lot, parts, near)
  else if (lot.id === slateBlueBalcony) buildSlateBlueBalcony(b, lot, parts, near)
  else if (lot.id === creamHipGable) buildCreamHipGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
