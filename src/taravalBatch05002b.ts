import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const mintStreamline = '0121852'
const slateTerracottaGable = '0133550'
const blackStreamline = '0139848'
const redOrangeMediterranean = '0142021'
const seafoamChimneyGable = '0144550'

const lots = new Map<string, LotMeta>([
  [mintStreamline, { anchor: -9217.48, count: 6, base: 9.42, top: 15.31 }],
  [slateTerracottaGable, { anchor: -9219.01, count: 6, base: 9.2, top: 15.17 }],
  [blackStreamline, { anchor: -9217.29, count: 6, base: 9.41, top: 15.23 }],
  [redOrangeMediterranean, { anchor: -9216.52, count: 6, base: 9.61, top: 15.44 }],
  [seafoamChimneyGable, { anchor: -9220.45, count: 10, base: 9.18, top: 14.95 }],
])

export const taravalBatch05002bSite = (id: string) => lots.has(id)

function buildMintStreamline(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Recessed left bay p[0]->p[1] (len 2.34), return p[1]->p[2], main bay p[2]->p[3] (len 5.63)
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const mainWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(mainWall, mainWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const aqua = 0x6ea8ad
  const darkAqua = 0x4c8085
  const trim = 0xdbe6e8

  shell(b, parts, p, lo, eave, aqua, darkAqua)
  const L = mainWall.len
  const midU = L * 0.54

  // Stepped flat parapet with horizontal Streamline cornice strip
  mainWall.ledge(darkAqua, L * 0.5, eave, L + 0.08, 0.14, 0.18, 0.05)
  mainWall.ledge(trim, L * 0.5, eave - 0.28, L + 0.06, 0.06, 0.12, 0.05)
  leftWall.ledge(darkAqua, leftWall.len * 0.5, eave - 0.36, leftWall.len + 0.04, 0.1, 0.14, 0.03)

  if (!near) return

  // Left recessed bay upper 2-pane window + sloped stair wall
  windowPane(leftWall, leftWall.len * 0.48, floor + 2.86, 1.48, 1.28, 2, 0.045, trim)
  leftWall.face('flat', darkAqua, 0.1, floor, leftWall.len - 0.18, 1.35, 0.28)
  leftWall.face('flat', aqua, 0.85, floor + 1.35, leftWall.len - 0.92, 0.82, 0.28)

  // Main bay wide 3-pane upper window with lower transom bar
  windowPane(mainWall, midU, floor + 2.84, 2.38, 1.78, 3, 0.05, trim)
  mainWall.face('flat', trim, midU - 1.19, floor + 3.3, 2.38, 0.06, 0.07)

  // Subtle horizontal belt course below upper window
  mainWall.ledge(trim, L * 0.5, floor + 2.42, L + 0.04, 0.08, 0.12, 0.04)

  // Main bay pale-aqua vertical-panel garage door
  mainWall.face('flat', darkAqua, midU - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  mainWall.face('flat', 0x61999e, midU - 1.12, floor, 2.24, 2.02, 0.034)
  for (let i = 1; i <= 3; i++) {
    mainWall.face('flat', darkAqua, midU - 1.12 + i * 0.56, floor, 0.03, 2.02, 0.046)
  }
}

function buildSlateTerracottaGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Recessed left bay p[0]->p[1] (len 2.30), return p[1]->p[2], main bay p[2]->p[3] (len 5.10)
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const mainWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(mainWall, mainWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x5c6f89
  const darkSlate = 0x415066
  const tile = 0x8b4232
  const darkTile = 0x632e22
  const trim = 0xe8ecf0

  shell(b, parts, p, lo, eave, slate, darkSlate)
  const L = mainWall.len
  const midU = L * 0.52
  const peak = eave + 1.48

  // Terracotta-tile pitched front gable peak over main bay
  const gp = panel(mainWall, 0.08, L - 0.08, 0.025)
  const gl = gp.len
  const gMid = gl * 0.5
  b.quad('flat', slate, gp.pt(0, eave - 0.02, 0.05), gp.pt(gl, eave - 0.02, 0.05), gp.pt(gMid, peak, 0.05), gp.pt(gMid, peak, 0.05))
  // Sloped tile fascia cap
  b.quad('flat', tile, gp.pt(-0.08, eave - 0.04, 0.09), gp.pt(gMid, peak + 0.14, 0.09), gp.pt(gMid, peak - 0.12, 0.09), gp.pt(0.14, eave - 0.04, 0.09))
  b.quad('flat', tile, gp.pt(gMid, peak + 0.14, 0.09), gp.pt(gl + 0.08, eave - 0.04, 0.09), gp.pt(gl - 0.14, eave - 0.04, 0.09), gp.pt(gMid, peak - 0.12, 0.09))
  b.quad('flat', darkTile, gp.pt(-0.08, eave - 0.06, 0.11), gp.pt(gMid, peak + 0.14, 0.11), gp.pt(gMid, peak + 0.02, 0.11), gp.pt(0.04, eave - 0.06, 0.11))
  b.quad('flat', darkTile, gp.pt(gMid, peak + 0.14, 0.11), gp.pt(gl + 0.08, eave - 0.06, 0.11), gp.pt(gl - 0.04, eave - 0.06, 0.11), gp.pt(gMid, peak + 0.02, 0.11))

  // Low flat parapet cap on left bay
  leftWall.ledge(darkSlate, leftWall.len * 0.5, eave - 0.24, leftWall.len + 0.04, 0.1, 0.14, 0.03)

  if (!near) return

  // Left recessed dark entry + sloped exterior stair wall
  leftWall.face('flat', 0x1a1e24, leftWall.len * 0.3, floor + 2.1, 0.96, 1.92, 0.04)
  leftWall.face('flat', darkSlate, 0.1, floor, leftWall.len - 0.14, 1.48, 0.32)
  leftWall.face('flat', slate, 0.78, floor + 1.48, leftWall.len - 0.82, 0.62, 0.32)

  // Main bay tall 3-pane white-framed gridded window
  windowPane(mainWall, midU, floor + 2.74, 2.08, 1.96, 3, 0.05, trim)
  mainWall.face('flat', trim, midU - 1.04, floor + 3.24, 2.08, 0.05, 0.07)
  mainWall.face('flat', trim, midU - 1.04, floor + 3.96, 2.08, 0.05, 0.07)

  // Main bay recessed dark garage opening
  mainWall.face('flat', darkSlate, midU - 1.18, floor - 0.02, 2.36, 2.08, 0.02)
  mainWall.face('flat', 0x1a1e24, midU - 1.08, floor, 2.16, 1.98, 0.034)
}

function buildBlackStreamline(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Recessed left bay p[0]->p[1] (len 1.97), return p[1]->p[2], main bay p[2]->p[3] (len 5.64)
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const mainWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(mainWall, mainWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const black = 0x181c22
  const darkTrim = 0x0e1116
  const white = 0xeaecef

  shell(b, parts, p, lo, eave, black, darkTrim)
  const L = mainWall.len
  const midU = L * 0.56

  // Crisp white coping along stepped flat parapet
  mainWall.ledge(white, L * 0.5, eave, L + 0.06, 0.09, 0.14, 0.05)
  leftWall.ledge(white, leftWall.len * 0.5, eave - 0.34, leftWall.len + 0.04, 0.08, 0.12, 0.04)

  if (!near) return

  // Crisp white horizontal Streamline speedline above ground floor
  mainWall.ledge(white, L * 0.5, floor + 2.36, L + 0.06, 0.11, 0.14, 0.05)

  // Left recessed bay upper 2-pane window
  windowPane(leftWall, leftWall.len * 0.5, floor + 2.86, 1.32, 1.24, 2, 0.045, white)

  // Sloped black stair wall on left with crisp white coping
  leftWall.face('flat', black, 0.04, floor, leftWall.len - 0.08, 1.4, 0.36)
  leftWall.ledge(white, leftWall.len * 0.5, floor + 1.4, leftWall.len - 0.04, 0.07, 0.38, 0.04)
  mainWall.face('flat', black, 0, floor, 1.25, 2.32, 0.36)
  mainWall.face('flat', white, 0, floor + 2.32, 1.25, 0.07, 0.38)

  // Signature round white-framed porthole window on upper left of main bay
  const portU = 1.05
  const portY = floor + 3.92
  mainWall.face('flat', white, portU - 0.3, portY - 0.3, 0.6, 0.6, 0.042)
  mainWall.face('flat', 0x222a34, portU - 0.2, portY - 0.2, 0.4, 0.4, 0.056)
  mainWall.face('flat', white, portU - 0.025, portY - 0.2, 0.05, 0.4, 0.068)
  mainWall.face('flat', white, portU - 0.2, portY - 0.025, 0.4, 0.05, 0.068)

  // Main bay white-framed 3-pane upper window
  windowPane(mainWall, midU, floor + 2.9, 2.28, 1.72, 3, 0.05, white)

  // Main bay recessed dark garage with white trim surround + flanking diamond vent
  mainWall.face('flat', white, midU - 1.22, floor - 0.02, 2.44, 2.12, 0.024)
  mainWall.face('flat', 0x0c0e12, midU - 1.12, floor, 2.24, 2.02, 0.038)
  mainWall.face('flat', white, midU + 1.54, floor + 1.14, 0.2, 0.2, 0.04)
  mainWall.face('flat', 0x1a1e24, midU + 1.58, floor + 1.18, 0.12, 0.12, 0.052)
}

function buildRedOrangeMediterranean(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Recessed left bay p[0]->p[1] (len 1.82), return p[1]->p[2], main bay p[2]->p[3] (len 5.63)
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const mainWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(mainWall, mainWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const orange = 0xc4482a
  const darkOrange = 0x96321b
  const roofTile = 0x8b3e28
  const trim = 0xeae6e2
  const garageWhite = 0xeceae6

  shell(b, parts, p, lo, eave, orange, darkOrange)
  const L = mainWall.len
  const midU = L * 0.56

  // Hipped terracotta tile roof cap over main bay
  const rp = panel(mainWall, 0, L, 0.025)
  const rl = rp.len
  b.quad('flat', roofTile, rp.pt(-0.1, eave - 0.04, 0.1), rp.pt(rl + 0.1, eave - 0.04, 0.1), rp.pt(rl * 0.78, eave + 1.14, 0.1), rp.pt(rl * 0.22, eave + 1.14, 0.1))
  mainWall.ledge(darkOrange, L * 0.5, eave, L + 0.14, 0.1, 0.16, 0.06)

  if (!near) return

  // Left raised stair bay + small landing door
  leftWall.face('flat', orange, 0, floor, leftWall.len, 2.38, 0.34)
  leftWall.face('flat', 0x3b221b, leftWall.len * 0.28, floor + 2.38, 0.86, 1.92, 0.04)

  // Small white-framed upper left window on main bay
  windowPane(mainWall, 0.92, floor + 3.4, 0.56, 0.72, 1, 0.045, trim)

  // Main upper 2-pane window with white flanking shutters and scalloped top trim
  windowPane(mainWall, midU, floor + 2.86, 1.66, 1.56, 2, 0.045, trim)
  mainWall.face('flat', trim, midU - 1.38, floor + 2.86, 0.5, 1.56, 0.04)
  mainWall.face('flat', trim, midU + 0.88, floor + 2.86, 0.5, 1.56, 0.04)
  mainWall.face('flat', orange, midU - 1.18, floor + 3.84, 0.1, 0.14, 0.055)
  mainWall.face('flat', orange, midU + 1.08, floor + 3.84, 0.1, 0.14, 0.055)
  mainWall.ledge(trim, midU, floor + 4.46, 2.02, 0.1, 0.14, 0.055)

  // White sectional garage door with upper glass strip
  mainWall.face('flat', darkOrange, midU - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  mainWall.face('flat', garageWhite, midU - 1.12, floor, 2.24, 2.02, 0.034)
  for (let i = 1; i <= 3; i++) {
    mainWall.face('flat', 0xc9c2bc, midU - 1.12, floor + i * 0.48, 2.24, 0.03, 0.046)
  }
  mainWall.face('flat', 0x202428, midU - 1.0, floor + 1.4, 2.0, 0.26, 0.048)
  mainWall.face('flat', garageWhite, midU - 0.04, floor + 1.4, 0.08, 0.26, 0.056)
}

function buildSeafoamChimneyGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Recessed left entry p[0]->p[1] (len 1.23), main bay p[2]->p[3] (len 6.32)
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const mainWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(mainWall, mainWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const seafoam = 0x8cc0b6
  const darkSeafoam = 0x629188
  const trim = 0xe8efed

  shell(b, parts, p, lo, eave, seafoam, darkSeafoam)
  const L = mainWall.len
  const midU = L * 0.44
  const peak = eave + 1.08

  // Shallow pitched front gable peak across left/center of main bay
  const gp = panel(mainWall, 0, L * 0.84, 0.025)
  const gl = gp.len
  const gMid = gl * 0.5
  b.quad('flat', seafoam, gp.pt(0, eave - 0.02, 0.05), gp.pt(gl, eave - 0.02, 0.05), gp.pt(gMid, peak, 0.05), gp.pt(gMid, peak, 0.05))
  b.quad('flat', darkSeafoam, gp.pt(-0.04, eave - 0.02, 0.08), gp.pt(gMid, peak + 0.08, 0.08), gp.pt(gMid, peak - 0.04, 0.08), gp.pt(0.06, eave - 0.02, 0.08))
  b.quad('flat', darkSeafoam, gp.pt(gMid, peak + 0.08, 0.08), gp.pt(gl + 0.04, eave - 0.02, 0.08), gp.pt(gl - 0.06, eave - 0.02, 0.08), gp.pt(gMid, peak - 0.04, 0.08))

  // Tall prominent exterior chimney stack on right edge of facade
  mainWall.face('flat', seafoam, L - 1.02, floor, 1.02, eave - floor + 1.18, 0.24)
  mainWall.ledge(darkSeafoam, L - 0.51, eave + 1.18, 1.08, 0.14, 0.3, 0.06)

  if (!near) return

  // Left recessed dark entry bay
  leftWall.face('flat', 0x1e2826, 0.1, floor, leftWall.len - 0.2, 2.38, 0.04)

  // Large centered white-framed 3-pane multi-lite upper window
  windowPane(mainWall, midU, floor + 2.86, 2.28, 1.88, 3, 0.05, trim)
  mainWall.face('flat', trim, midU - 1.14, floor + 3.44, 2.28, 0.05, 0.07)
  mainWall.face('flat', trim, midU - 1.14, floor + 4.18, 2.28, 0.05, 0.07)

  // Recessed dark ground garage opening
  mainWall.face('flat', darkSeafoam, midU - 1.18, floor - 0.02, 2.36, 2.08, 0.02)
  mainWall.face('flat', 0x161d1c, midU - 1.08, floor, 2.16, 1.98, 0.034)
}

export function taravalBatch05002b(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === mintStreamline) buildMintStreamline(b, lot, parts, near)
  else if (lot.id === slateTerracottaGable) buildSlateTerracottaGable(b, lot, parts, near)
  else if (lot.id === blackStreamline) buildBlackStreamline(b, lot, parts, near)
  else if (lot.id === redOrangeMediterranean) buildRedOrangeMediterranean(b, lot, parts, near)
  else if (lot.id === seafoamChimneyGable) buildSeafoamChimneyGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
