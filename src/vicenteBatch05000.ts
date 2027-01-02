import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const tanThreeStoryApt = '0015421'
const blueGreyBrickApt = '0015574'
const taupeMotelWest = '0035875'
const taupeMotelEast = '0036031'

const lots = new Map<string, LotMeta>([
  [tanThreeStoryApt, { anchor: -8997.48, count: 4, base: 17.23, top: 26.45 }],
  [blueGreyBrickApt, { anchor: -8975.59, count: 4, base: 17.74, top: 26.59 }],
  [taupeMotelWest, { anchor: -9018.37, count: 10, base: 16.9, top: 22.66 }],
  [taupeMotelEast, { anchor: -8995.74, count: 10, base: 16.99, top: 22.61 }],
])

export const vicenteBatch05000Site = (id: string) => lots.has(id)

function buildTanThreeStoryApt(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing front: p[2]->p[3] (len 11.10). Facing south (+z), east p[2] is left, west p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const tan = 0xb59c7d
  const darkTan = 0x8a7357
  const brick = 0x6f4334
  const trim = 0xe8e4dc

  shell(b, parts, p, lo, eave, tan, darkTan)
  const L = wall.len
  const u1 = L * 0.21
  const u2 = L * 0.52
  const u3 = L * 0.83

  // Projecting left & right bays + flat fascia band
  wall.face('flat', tan, 0.1, floor + 2.52, L * 0.36, eave - (floor + 2.52), 0.16)
  wall.face('flat', tan, L * 0.66, floor + 2.52, L * 0.33, eave - (floor + 2.52), 0.16)
  wall.ledge(darkTan, L * 0.5, eave, L + 0.04, 0.16, 0.22, 0.18)

  if (!near) return

  // Two upper residential stories (floors 2 and 3)
  for (const h of [floor + 3.06, floor + 5.88]) {
    windowPane(wall, u1, h, 2.38, 1.78, 3, 0.19, trim)
    windowPane(wall, u2, h + 0.08, 1.72, 1.62, 2, 0.05, trim)
    windowPane(wall, u3, h, 2.28, 1.78, 3, 0.19, trim)
  }

  // Ground level: dark left entry, wide middle white garage, right white garage with red-brown piers
  wall.face('flat', brick, 0, floor - 0.02, L, 2.54, 0.025)
  wall.face('flat', 0x1a1715, u1 - 1.12, floor, 1.48, 2.26, 0.045)
  wall.face('flat', trim, u2 - 2.1, floor, 3.8, 2.02, 0.045)
  wall.face('flat', 0x2a2622, u2 - 1.98, floor + 1.46, 3.56, 0.24, 0.058)
  wall.face('flat', trim, u3 - 0.96, floor, 2.18, 2.02, 0.045)
  wall.face('flat', 0x2a2622, u3 - 0.84, floor + 1.46, 1.94, 0.24, 0.058)
}

function buildBlueGreyBrickApt(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing front: p[1]->p[2] (len 10.91). Facing south (+z), east p[1] is left, west p[2] is right.
  const wall = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x8ea0b2
  const darkBlue = 0x5d6e80
  const brick = 0x6b4b45
  const roof = 0x46525c
  const trim = 0xe8edf2

  shell(b, parts, p, lo, eave, blue, darkBlue)
  const L = wall.len
  const u1 = L * 0.21
  const u2 = L * 0.52
  const u3 = L * 0.82

  // Projecting left & right bays + slate mansard caps
  wall.face('flat', blue, 0.1, floor + 2.52, L * 0.36, eave - (floor + 2.52), 0.16)
  wall.face('flat', blue, L * 0.64, floor + 2.52, L * 0.35, eave - (floor + 2.52), 0.16)

  const lp = panel(wall, 0.06, L * 0.46, 0.025)
  b.quad('flat', roof, lp.pt(0, eave - 0.02, 0.16), lp.pt(lp.len, eave - 0.02, 0.16), lp.pt(lp.len * 0.86, eave + 0.94, 0.16), lp.pt(lp.len * 0.14, eave + 0.94, 0.16))
  const rp = panel(wall, L * 0.62, L, 0.025)
  b.quad('flat', roof, rp.pt(0, eave - 0.02, 0.16), rp.pt(rp.len, eave - 0.02, 0.16), rp.pt(rp.len * 0.86, eave + 0.94, 0.16), rp.pt(rp.len * 0.14, eave + 0.94, 0.16))

  if (!near) return

  for (const h of [floor + 3.06, floor + 5.88]) {
    windowPane(wall, u1, h, 2.38, 1.78, 3, 0.19, trim)
    windowPane(wall, u2, h + 0.08, 1.72, 1.62, 2, 0.05, trim)
    windowPane(wall, u3, h, 2.38, 1.78, 3, 0.19, trim)
  }

  // Ground floor brick base + left dark entry + wide grey sectional garage door
  wall.face('flat', brick, 0, floor - 0.02, L, 2.54, 0.025)
  wall.face('flat', 0x1a1d20, u1 - 1.24, floor, 1.38, 2.26, 0.045)
  wall.face('flat', 0xbcc2c8, u2 - 1.48, floor, 4.48, 2.02, 0.045)
  wall.face('flat', 0x26292c, u2 - 1.32, floor + 1.46, 4.16, 0.24, 0.058)
}

function buildTaupeMotel(b: Batch, lot: Building, parts: Part[], near: boolean, p0: [number, number], p1: [number, number]) {
  const wall = new Wall(b, p0[0], p0[1], p1[0], p1[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0x9c988f
  const darkTaupe = 0x68655e
  const trim = 0xd8d5ce

  shell(b, parts, lot.p, lo, eave, taupe, darkTaupe)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.72

  // Low-pitched wide gable/eave overhang + horizontal mid-floor belt course
  const gp = panel(wall, -0.06, L + 0.06, 0.025)
  const gl = gp.len
  b.quad('flat', darkTaupe, gp.pt(0, eave - 0.04, 0.14), gp.pt(gl, eave - 0.04, 0.14), gp.pt(gl * 0.5, eave + 0.72, 0.14), gp.pt(gl * 0.5, eave + 0.72, 0.14))
  wall.ledge(darkTaupe, L * 0.5, floor + 2.66, L + 0.06, 0.14, 0.16, 0.08)

  if (!near) return

  // Two stacked pairs of 2-pane windows
  windowPane(wall, lu, floor + 0.96, 1.88, 1.34, 2, 0.045, trim)
  windowPane(wall, ru, floor + 0.96, 1.88, 1.34, 2, 0.045, trim)
  windowPane(wall, lu, floor + 3.24, 1.88, 1.34, 2, 0.045, trim)
  windowPane(wall, ru, floor + 3.24, 1.88, 1.34, 2, 0.045, trim)
}

export function vicenteBatch05000(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === tanThreeStoryApt) buildTanThreeStoryApt(b, lot, parts, near)
  else if (lot.id === blueGreyBrickApt) buildBlueGreyBrickApt(b, lot, parts, near)
  else if (lot.id === taupeMotelWest) buildTaupeMotel(b, lot, parts, near, lot.p[8], lot.p[9])
  else if (lot.id === taupeMotelEast) buildTaupeMotel(b, lot, parts, near, lot.p[1], lot.p[2])
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
