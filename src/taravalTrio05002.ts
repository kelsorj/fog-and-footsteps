import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const blueEyebrow = '0136969'
const slateGable = '0130702'
const whiteGable = '0153924'

const lots = new Map<string, LotMeta>([
  [blueEyebrow, { anchor: -9216.57, count: 4, base: 8.97, top: 14.47 }],
  [slateGable, { anchor: -9218.28, count: 6, base: 9.28, top: 15.14 }],
  [whiteGable, { anchor: -9184.27, count: 6, base: 12.1, top: 17.52 }],
])

export const taravalTrio05002Site = (id: string) => lots.has(id)

function buildBlueEyebrow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front: p[2] (-9228.14,4728.09) left -> p[3] (-9228.97,4735.62) right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x3b7fa3
  const darkPaint = 0x2c6380
  const trim = 0xd6d2c4

  shell(b, parts, p, lo, eave, paint, darkPaint)
  wall.ledge(0x285a75, wall.len / 2, eave + 0.03, wall.len + 0.04, 0.14, 0.2, 0.03)

  if (!near) return
  const leftU = wall.len * 0.27
  const rightU = wall.len * 0.72

  // Left wide 3-part window + dark projecting eyebrow cornice hood
  windowPane(wall, leftU, floor + 2.98, 2.24, 1.46, 3, 0.03, trim)
  wall.ledge(0x404c56, leftU, floor + 4.56, 2.52, 0.16, 0.26, 0.06)
  // Right narrow 2-part window + dark projecting eyebrow cornice hood
  windowPane(wall, rightU, floor + 2.98, 1.42, 1.46, 2, 0.03, trim)
  wall.ledge(0x404c56, rightU, floor + 4.56, 1.72, 0.16, 0.26, 0.06)

  // Deeply recessed dark lower garage (left) and entry (right)
  wall.face('flat', 0x1a384a, leftU - 1.15, floor, 2.3, 2.18, 0.025)
  wall.face('flat', 0x0e1820, rightU - 0.88, floor, 1.76, 2.22, 0.02)
}

function buildSlateGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing stepped front: recessed left p[0]->p[1], projecting right p[2]->p[3]
  const leftWall = new Wall(b, ...p[0], ...p[1])
  const rightWall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(rightWall, rightWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x4e6478
  const darkPaint = 0x3b4d5d
  const trim = 0xdce2e8

  shell(b, parts, p, lo, eave, paint, darkPaint)
  leftWall.ledge(0x3a4a58, leftWall.len / 2, eave + 0.02, leftWall.len + 0.04, 0.12, 0.16, 0.03)

  // Terracotta-trimmed triangular gable over projecting right bay
  const gp = panel(rightWall, 0, rightWall.len, 0.025)
  const gl = gp.len
  const peak = eave + 1.08
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0x8b4432, gp.pt(0, eave - 0.05, 0.03), gp.pt(gl / 2, peak - 0.05, 0.03), gp.pt(gl / 2, peak + 0.1, 0.03), gp.pt(0, eave + 0.1, 0.03))
  b.quad('flat', 0x8b4432, gp.pt(gl / 2, peak - 0.05, 0.03), gp.pt(gl, eave - 0.05, 0.03), gp.pt(gl, eave + 0.1, 0.03), gp.pt(gl / 2, peak + 0.1, 0.03))

  if (!near) return
  // Small upper window on recessed left bay
  windowPane(leftWall, leftWall.len / 2, floor + 3.04, 1.18, 1.18, 2, 0.03, 0x26323d)

  // Projecting right bay: wide multi-pane picture window with bottom transom over dark garage opening
  const rMid = rightWall.len / 2
  windowPane(rightWall, rMid, floor + 2.86, 2.38, 1.66, 3, 0.03, trim)
  rightWall.face('flat', trim, rMid - 1.19, floor + 3.28, 2.38, 0.06, 0.055)
  rightWall.face('flat', 0x101418, rMid - 1.24, floor, 2.48, 2.18, 0.025)
}

function buildWhiteGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing front: recessed left (east) p[2]->p[3], projecting right (west) p[4]->p[5]
  const leftWall = new Wall(b, ...p[2], ...p[3])
  const rightWall = new Wall(b, ...p[4], ...p[5])
  const floor = b.at(...point(rightWall, rightWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xd8d5cc
  const darkPaint = 0xbdb9af
  const trim = 0xe8e6df

  shell(b, parts, p, lo, eave, paint, darkPaint)
  leftWall.ledge(trim, leftWall.len / 2, eave + 0.02, leftWall.len + 0.04, 0.1, 0.16, 0.03)

  // Shallow triangular gable over projecting right bay
  const gp = panel(rightWall, 0, rightWall.len, 0.025)
  const gl = gp.len
  const peak = eave + 0.86
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  b.quad('flat', 0xc2bfb7, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03), gp.pt(0, eave + 0.08, 0.03))
  b.quad('flat', 0xc2bfb7, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.08, 0.03), gp.pt(gl / 2, peak + 0.08, 0.03))

  if (!near) return
  // Left recessed bay: upper window + short white stair/landing & door
  windowPane(leftWall, leftWall.len * 0.48, floor + 2.98, 1.15, 1.24, 2, 0.03, trim)
  leftWall.face('flat', 0xebe8e0, leftWall.len * 0.62, floor, 0.82, 2.08, 0.04)

  // Right projecting bay: 2-pane upper window with lower transom over white garage with dark glass row
  const rMid = rightWall.len / 2
  windowPane(rightWall, rMid, floor + 2.96, 1.56, 1.58, 2, 0.03, 0x8f9499)
  rightWall.face('flat', 0x8f9499, rMid - 0.78, floor + 3.36, 1.56, 0.06, 0.055)
  rightWall.face('flat', 0xbab7af, rMid - 1.28, floor - 0.02, 2.56, 2.24, 0.025)
  rightWall.face('flat', 0xdcdad2, rMid - 1.2, floor, 2.4, 2.16, 0.04)
  // Twin dark horizontal glass lites near top of garage door
  rightWall.face('flat', 0x262c33, rMid - 1.0, floor + 1.48, 0.88, 0.36, 0.052)
  rightWall.face('flat', 0x262c33, rMid + 0.12, floor + 1.48, 0.88, 0.36, 0.052)
}

export function taravalTrio05002(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === blueEyebrow) buildBlueEyebrow(b, lot, parts, near)
  else if (lot.id === slateGable) buildSlateGable(b, lot, parts, near)
  else if (lot.id === whiteGable) buildWhiteGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
