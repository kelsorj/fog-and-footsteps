import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const tanGreenGarage = '0128048'
const mustardSideCorner = '0128569'
const slateBlueBalcony = '0129358'
const sandBeigeOchreGarage = '0130809'

const lots = new Map<string, LotMeta>([
  [tanGreenGarage, { anchor: -9261.52, count: 4, base: 8.82, top: 14.81 }],
  [mustardSideCorner, { anchor: -9291.77, count: 8, base: 8.02, top: 13.47 }],
  [slateBlueBalcony, { anchor: -9252.0, count: 4, base: 9.78, top: 15.77 }],
  [sandBeigeOchreGarage, { anchor: -9255.75, count: 6, base: 9.11, top: 14.94 }],
])

export const taravalBatch05003cSite = (id: string) => lots.has(id)

function buildTanGreenGarage(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const tan = 0xcab496
  const darkTan = 0x9e896d
  const green = 0x26593b
  const trim = 0xe8e4dc

  shell(b, parts, p, lo, eave, tan, darkTan)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.72

  // Flat parapet on left + projecting stepped bay on right
  wall.ledge(darkTan, lu, eave, L * 0.48 + 0.04, 0.12, 0.16, 0.04)
  wall.face('flat', tan, L * 0.46, floor + 2.48, L * 0.52, eave - (floor + 2.48) + 0.34, 0.14)
  wall.ledge(darkTan, ru, eave + 0.34, L * 0.54, 0.14, 0.2, 0.16)

  if (!near) return

  // Left upper 2-pane window
  windowPane(wall, lu, floor + 2.94, 1.48, 1.48, 2, 0.045, trim)

  // Right upper projecting 3-pane window with lower transom strip
  windowPane(wall, ru, floor + 2.8, 2.28, 1.72, 3, 0.17, trim)
  wall.face('flat', trim, ru - 1.14, floor + 3.24, 2.28, 0.06, 0.19)

  // Lower left dark ornate entry window
  wall.face('flat', darkTan, lu - 0.78, floor + 0.58, 1.56, 1.48, 0.025)
  wall.face('flat', 0x22201d, lu - 0.66, floor + 0.68, 1.32, 1.28, 0.038)

  // Lower right forest-green & tan horizontal-panel garage door
  wall.face('flat', darkTan, ru - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', green, ru - 1.12, floor, 2.24, 2.02, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xa6896c, ru - 1.12, floor + i * 0.48, 2.24, 0.05, 0.046)
  }
  wall.face('flat', 0xa6896c, ru - 0.03, floor, 0.06, 2.02, 0.048)
}

function buildMustardSideCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Wide south-facing side wall along cross-street: p[5]->p[6] (len 9.83)
  const wall = new Wall(b, ...p[5], ...p[6])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const mustard = 0xa38548
  const darkMustard = 0x7d6535
  const trim = 0xe4e6e2

  shell(b, parts, p, lo, eave, mustard, darkMustard)
  const L = wall.len

  // Slightly raised parapet step on right corner
  wall.ledge(darkMustard, L * 0.36, eave, L * 0.72, 0.12, 0.16, 0.04)
  wall.face('flat', mustard, L * 0.72, eave, L * 0.28, 0.28, 0.03)
  wall.ledge(darkMustard, L * 0.86, eave + 0.28, L * 0.28 + 0.04, 0.12, 0.16, 0.05)

  if (!near) return

  // Crisp white horizontal belt course between floors
  wall.ledge(trim, L * 0.5, floor + 2.48, L + 0.04, 0.08, 0.12, 0.04)

  // Upper left 2-pane window + upper right 3-pane corner window
  windowPane(wall, 1.05, floor + 3.04, 1.48, 1.48, 2, 0.045, trim)
  windowPane(wall, L - 1.38, floor + 2.86, 1.98, 1.72, 3, 0.045, trim)

  // Lower white-framed barred side door
  wall.face('flat', trim, 3.05, floor, 0.96, 2.18, 0.03)
  wall.face('flat', 0x3b3d42, 3.17, floor + 0.04, 0.72, 2.04, 0.042)
}

function buildSlateBlueBalcony(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x627387
  const darkSlate = 0x445263
  const terra = 0x9e5848
  const trim = 0xe8ecf0

  shell(b, parts, p, lo, eave, slate, darkSlate)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.72

  // Crisp cream eave overhang
  wall.ledge(trim, L * 0.5, eave, L + 0.12, 0.14, 0.24, 0.06)

  if (!near) return

  // Left upper 2-pane window + crisp white projecting balcony railing
  windowPane(wall, lu, floor + 2.94, 1.72, 1.56, 2, 0.045, trim)
  wall.ledge(trim, lu, floor + 2.86, 2.08, 0.08, 0.26, 0.14)
  wall.ledge(trim, lu, floor + 3.46, 2.08, 0.05, 0.06, 0.26)
  for (let u = lu - 0.95; u <= lu + 0.95; u += 0.38) {
    wall.face('flat', trim, u, floor + 2.88, 0.035, 0.6, 0.26)
  }

  // Right upper projecting 3-pane bay window
  wall.face('flat', slate, L * 0.48, floor + 2.48, L * 0.5, eave - (floor + 2.48) - 0.08, 0.12)
  windowPane(wall, ru, floor + 2.78, 2.28, 1.82, 3, 0.15, trim)

  // Lower left white sectional glass-strip garage door
  wall.face('flat', darkSlate, lu - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', trim, lu - 1.12, floor, 2.24, 2.02, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x7c8694, lu - 1.12, floor + i * 0.48, 2.24, 0.03, 0.046)
  }
  wall.face('flat', 0x202830, lu - 1.0, floor + 1.4, 2.0, 0.26, 0.048)

  // Lower right dark recessed entry alcove with narrow terracotta right column
  wall.face('flat', darkSlate, ru - 0.96, floor, 1.92, 2.18, 0.025)
  wall.face('flat', 0x161c22, ru - 0.84, floor, 1.68, 2.08, 0.038)
  wall.face('flat', terra, L - 0.62, floor, 0.54, 2.48, 0.04)
}

function buildSandBeigeOchreGarage(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Recessed left bay p[2]->p[3] (len 2.14), projecting right bay p[4]->p[5] (len 5.49)
  const leftWall = new Wall(b, ...p[2], ...p[3])
  const mainWall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(mainWall, mainWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const beige = 0xd2ba9e
  const darkBeige = 0xa68e72
  const cheek = 0xba9666
  const ochre = 0xcbb260
  const trim = 0xe8e4dc

  shell(b, parts, p, lo, eave, beige, darkBeige)
  const L = mainWall.len
  const midU = L * 0.54

  mainWall.ledge(darkBeige, L * 0.5, eave, L + 0.08, 0.14, 0.18, 0.05)
  leftWall.ledge(darkBeige, leftWall.len * 0.5, eave - 0.24, leftWall.len + 0.04, 0.1, 0.14, 0.03)

  if (!near) return

  // Left recessed stair cheek wall
  leftWall.face('flat', cheek, 0.08, floor, leftWall.len - 0.16, 2.18, 0.34)

  // Main upper 3-pane window with lower transom strip and white balcony railing
  windowPane(mainWall, midU, floor + 2.86, 2.28, 1.72, 3, 0.045, trim)
  mainWall.face('flat', trim, midU - 1.14, floor + 3.24, 2.28, 0.06, 0.068)
  mainWall.ledge(trim, midU, floor + 2.78, 2.48, 0.08, 0.22, 0.12)

  // Lower yellow-ochre sectional garage door
  mainWall.face('flat', darkBeige, midU - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  mainWall.face('flat', ochre, midU - 1.12, floor, 2.24, 2.02, 0.034)
  mainWall.face('flat', 0x262018, midU - 1.0, floor + 1.48, 2.0, 0.26, 0.046)
}

export function taravalBatch05003c(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === tanGreenGarage) buildTanGreenGarage(b, lot, parts, near)
  else if (lot.id === mustardSideCorner) buildMustardSideCorner(b, lot, parts, near)
  else if (lot.id === slateBlueBalcony) buildSlateBlueBalcony(b, lot, parts, near)
  else if (lot.id === sandBeigeOchreGarage) buildSandBeigeOchreGarage(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
