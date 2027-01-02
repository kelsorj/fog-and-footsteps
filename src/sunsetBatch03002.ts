import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const yellowPorthole = '0032951'
const skyOchreBay = '0035135'
const pinkBrick = '0041253'

const lots = new Map<string, LotMeta>([
  [yellowPorthole, { anchor: -9341.45, count: 12, base: 7.34, top: 17.6 }],
  [skyOchreBay, { anchor: -9354.77, count: 14, base: 7.36, top: 15.46 }],
  [pinkBrick, { anchor: -9325.45, count: 4, base: 7.81, top: 14.09 }],
])

export const sunsetBatch03002Site = (id: string) => lots.has(id)

function buildYellowPorthole(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing facade: e8 (p[8]->p[9], len 11.22)
  // Looking south: u=0 is east/left, u=L is west/right
  const front = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const yellow = 0xe0be12
  const yellowShade = 0xc4a50e
  const steel = 0x46525e
  const bandCream = 0xd6d2b4
  const white = 0xf2f2ef
  const glass = 0x263442

  shell(b, parts, p, lo, eave, yellow, yellowShade)
  const L = front.len
  // Upper steel-grey nautical band & pale top parapet
  const bandBottom = eave - 2.65
  front.ledge(steel, L / 2, bandBottom + 0.55, L + 0.12, 1.1, 0.22, 0.11)
  front.ledge(bandCream, L / 2, bandBottom + 1.65, L + 0.12, 1.1, 0.22, 0.11)
  front.ledge(steel, L / 2, eave - 0.15, L + 0.16, 0.42, 0.26, 0.13)
  lot.top = Math.max(lot.top, eave + 0.08)
  if (!near) return

  // Row of round-ish porthole windows + tall narrow window on the upper cream band (clear of bandCream ledge front at 0.22)
  const py = bandBottom + 1.65
  for (const frac of [0.12, 0.24, 0.48, 0.6, 0.72, 0.84]) {
    const px = L * frac
    front.face('flat', white, px - 0.36, py - 0.36, 0.72, 0.72, 0.23)
    front.face('flat', glass, px - 0.26, py - 0.26, 0.52, 0.52, 0.245)
  }
  windowPane(front, L * 0.36, py - 0.55, 0.68, 1.1, 1, 0.23, white)

  // Middle yellow story: two white-trimmed square windows
  windowPane(front, L * 0.34, floor + 2.85, 1.48, 1.45, 2, 0.06, white)
  windowPane(front, L * 0.64, floor + 2.85, 1.48, 1.45, 2, 0.06, white)

  // Lower yellow story: white horizontal-glass garage door (left) & small square window (right)
  front.face('flat', white, L * 0.12, floor, 2.85, 2.22, 0.05)
  for (let i = 0; i < 4; i++) {
    front.face('flat', glass, L * 0.12 + 0.22 + i * 0.64, floor + 1.62, 0.52, 0.42, 0.065)
  }
  windowPane(front, L * 0.49, floor + 0.92, 1.15, 1.05, 2, 0.06, white)
}

function buildSkyOchreBay(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing facade chord spanning the stepped front e1..e11: p[1] -> p[12]
  // Looking east: u=0 is north/left, u=L is south/right
  const front = new Wall(b, ...p[1], ...p[12])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sky = 0x669cc2
  const skyShade = 0x4f80a3
  const ochre = 0xd4b278
  const sage = 0x8ea69a
  const white = 0xf2f4f5
  const darkGarage = 0x1f282e

  shell(b, parts, p, lo, eave, sky, skyShade)
  const L = front.len
  // Projecting golden-ochre box bay centered-left on upper floor
  const bayH = eave - (floor + 2.45)
  front.ledge(ochre, L * 0.46, floor + 2.45 + bayH / 2, L * 0.38, bayH, 1.6, 0.8)
  front.ledge(skyShade, L / 2, eave + 0.08, L + 0.14, 0.18, 0.3, 0.15)
  lot.top = Math.max(lot.top, eave + 0.18)
  if (!near) return

  // Wide white-trimmed 3-pane upper window on the projecting golden-ochre bay
  windowPane(front, L * 0.46, floor + 2.95, L * 0.3, 1.95, 3, 1.62, white)
  // Pair of white-trimmed lower windows beneath the left half of the bay
  windowPane(front, L * 0.39, floor + 0.65, 1.85, 1.5, 2, 0.72, white)
  // Pale sage entry door with narrow vertical glass slit
  front.face('flat', sage, L * 0.52, floor, 0.96, 2.22, 0.7)
  front.face('flat', 0x35474f, L * 0.54, floor + 0.35, 0.22, 1.6, 0.72)
  // Recessed dark garage opening with 3 horizontal transom windows to the right
  front.face('flat', darkGarage, L * 0.66, floor, 2.95, 2.15, 0.55)
  for (let i = 0; i < 3; i++) {
    front.face('flat', 0x5c7382, L * 0.68 + i * 0.85, floor + 1.65, 0.68, 0.34, 0.57)
  }
}

function buildPinkBrick(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front (48th Ave): e2 (p[2]->p[3], len 6.24)
  // Looking west: u=0 is south/left, u=L is north/right
  const front = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const pink = 0xe3cfd4
  const pinkShade = 0xcbb5bb
  const oxblood = 0x8c3035
  const brick = 0x7c4541
  const brickDark = 0x61322e
  const white = 0xf2f0ee
  const darkRecess = 0x1b1817

  shell(b, parts, p, lo, eave, pink, pinkShade)
  const L = front.len
  // Rustic red-brick lower story + oxblood cornice trim capping upper blush-pink story
  const split = floor + 2.65
  front.face('flat', brick, 0, lo, L, split - lo, 0.03)
  front.ledge(oxblood, L / 2, split + 0.09, L + 0.1, 0.18, 0.22, 0.11)
  front.ledge(oxblood, L / 2, eave - 0.06, L + 0.12, 0.2, 0.24, 0.12)
  // Vertical oxblood side trims flanking upper blush-pink wall
  front.face('flat', oxblood, 0, split, 0.18, eave - split, 0.05)
  front.face('flat', oxblood, L - 0.18, split, 0.18, eave - split, 0.05)
  lot.top = Math.max(lot.top, eave + 0.06)
  if (!near) return

  // Subtle vertical paneling on upper blush-pink facade
  for (let u = 0.55; u < L - 0.35; u += 0.5) {
    front.face('flat', pinkShade, u, split + 0.18, 0.03, eave - split - 0.3, 0.025)
  }
  // Single wide oxblood-and-white trimmed sliding window centered on upper level
  front.face('flat', oxblood, L * 0.22 - 0.14, split + 0.48, L * 0.56 + 0.28, 1.98, 0.04)
  windowPane(front, L * 0.5, split + 0.62, L * 0.52, 1.7, 2, 0.06, white)

  // Brick mortar horizontal coursing lines on lower story
  for (let y = floor + 0.35; y < split - 0.08; y += 0.36) {
    front.face('flat', brickDark, 0, y, L, 0.035, 0.038)
  }
  // Lower arched wrought-iron window centered + dark side entry gate on the left (south)
  windowPane(front, L * 0.52, floor + 0.42, 1.55, 1.65, 3, 0.06, 0x2a2423)
  front.face('flat', darkRecess, L * 0.08, floor, 0.88, 2.02, 0.05)
}

export function sunsetBatch03002(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === yellowPorthole) buildYellowPorthole(b, lot, parts, near)
  else if (lot.id === skyOchreBay) buildSkyOchreBay(b, lot, parts, near)
  else if (lot.id === pinkBrick) buildPinkBrick(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
