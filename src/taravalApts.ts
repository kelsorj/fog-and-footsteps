import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type AptLot = {
  anchor: number
  count: number
  edge: number
  base: number
  top: number
}

const centerApt = '0106802'
const leftApt = '0140892'

const lots = new Map<string, AptLot>([
  [centerApt, { anchor: -9309.86, count: 10, edge: 8, base: 7.87, top: 13.65 }],
  [leftApt, { anchor: -9309.19, count: 8, edge: 6, base: 7.84, top: 13.62 }],
])

export const taravalAptsSite = (id: string) => lots.has(id)

function woodFence(wall: Wall, u0: number, u1: number, floor: number, h: number, out: number) {
  const tones = [0x5f5349, 0x574c43, 0x665a4f, 0x52483f, 0x61564c]
  wall.ledge(0x463c33, (u0 + u1) / 2, floor + h / 2, u1 - u0, h, 0.06, out)
  const plank = 0.145
  let i = 0
  for (let u = u0; u < u1 - 0.04; u += plank) {
    const w = Math.min(plank - 0.015, u1 - u)
    wall.face('flat', tones[i % tones.length], u, floor, w, h, out + 0.036)
    i++
  }
  wall.ledge(0x52463c, (u0 + u1) / 2, floor + h + 0.02, u1 - u0 + 0.02, 0.05, 0.08, out + 0.01)
}

function eyebrowHood(wall: Wall, u: number, y: number, width: number, out: number, color: number) {
  const half = width / 2
  const segs = 6
  for (let i = 0; i < segs; i++) {
    const t0 = -1 + (2 * i) / segs
    const t1 = -1 + (2 * (i + 1)) / segs
    const tm = (t0 + t1) / 2
    const archH = Math.sqrt(Math.max(0, 1 - tm * tm)) * 0.18
    const segW = width / segs + 0.02
    wall.ledge(color, u + tm * half, y + archH, segW, 0.075, 0.2, out + 0.08)
  }
  wall.ledge(0x2e2c2a, u, y - 0.025, width, 0.038, 0.18, out + 0.07)
}

function slidingDoor(wall: Wall, u: number, y: number, width: number, height: number, out: number, trim: number) {
  wall.face('flat', trim, u - width / 2 - 0.05, y, width + 0.1, height + 0.05, out)
  wall.face('flat', 0x3b4d5a, u - width / 2, y, width, height, out + 0.018)
  for (const dx of [-width / 6, width / 6])
    wall.ledge(trim, u + dx, y + height / 2, 0.045, height, 0.03, out + 0.025)
  wall.ledge(trim, u, y + height, width + 0.1, 0.05, 0.04, out + 0.025)
}

function picketBalcony(wall: Wall, u0: number, u1: number, deckY: number, out: number, color: number) {
  const w = u1 - u0
  const mid = (u0 + u1) / 2
  const railH = 0.88
  const depth = 0.62
  wall.ledge(0x363b40, mid, deckY, w, 0.11, depth, out + depth / 2 - 0.06)
  wall.ledge(color, mid, deckY + railH, w, 0.06, 0.06, out + depth - 0.08)
  wall.ledge(color, mid, deckY + 0.1, w, 0.045, 0.05, out + depth - 0.08)
  for (let u = u0 + 0.06; u <= u1 - 0.04; u += 0.12)
    wall.ledge(color, u, deckY + railH / 2, 0.024, railH, 0.03, out + depth - 0.08)
  for (const su of [u0 + 0.02, u1 - 0.02]) {
    wall.ledge(color, su, deckY + railH, 0.05, 0.06, depth, out + depth / 2 - 0.06)
    wall.ledge(color, su, deckY + railH / 2, 0.04, railH, 0.04, out + depth - 0.08)
  }
}

function solidBalcony(wall: Wall, u0: number, u1: number, deckY: number, out: number, color: number, cap: number) {
  const w = u1 - u0
  const mid = (u0 + u1) / 2
  const railH = 0.88
  const depth = 0.64
  wall.ledge(0x313a42, mid, deckY, w, 0.12, depth, out + depth / 2 - 0.06)
  wall.ledge(color, mid, deckY + railH / 2, w, railH - 0.04, 0.06, out + depth - 0.08)
  wall.ledge(cap, mid, deckY + railH, w + 0.02, 0.065, 0.09, out + depth - 0.08)
  for (const su of [u0 + 0.03, u1 - 0.03]) {
    wall.ledge(color, su, deckY + railH / 2, 0.06, railH - 0.04, depth, out + depth / 2 - 0.06)
    wall.ledge(cap, su, deckY + railH, 0.075, 0.065, depth + 0.02, out + depth / 2 - 0.06)
  }
}

function buildCenterApt(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const trim = 0xf2f2ee
  const sidingLow = 0x7d8a94
  const sidingHigh = 0x9fa3a5
  const recessWall = 0xc4b9ab

  shell(b, parts, p, lo, eave, sidingLow, 0x6f767c)

  const yFence = floor + 1.88
  const y3 = floor + 3.74
  const h3 = Math.max(1.2, eave - y3)

  const bayL = 2.75
  const bayR = 5.65
  const bayOut = 0.22

  wall.face('flat', recessWall, bayL, yFence, bayR - bayL, eave - yFence, 0.03)
  wall.face('flat', 0x7d878f, bayL, lo, bayR - bayL, yFence - lo, 0.03)

  for (const [u0, u1] of [[0, bayL], [bayR, wall.len]] as const) {
    wall.face('flat', sidingLow, u0, lo, u1 - u0, y3 - lo, bayOut)
    wall.face('flat', sidingHigh, u0, y3, u1 - u0, h3, bayOut)
  }
  for (const u of [bayL, bayR]) {
    const side = new Wall(b, ...point(wall, u, 0), ...point(wall, u, bayOut))
    side.face('flat', 0x6d747a, 0, lo, side.len, eave - lo)
  }

  wall.ledge(0x3e3934, bayL / 2, y3, bayL + 0.04, 0.16, 0.12, bayOut + 0.04)
  wall.ledge(0x7c8186, wall.len / 2, eave + 0.04, wall.len + 0.08, 0.14, 0.24, bayOut + 0.04)

  if (!near) return
  const y2Win = floor + 2.38
  const y3Win = floor + 4.18

  for (const [u0, u1] of [[0, bayL], [bayR, wall.len]] as const) {
    for (let y = yFence + 0.22; y < y3 - 0.1; y += 0.22)
      wall.ledge(0x727f89, (u0 + u1) / 2, y, u1 - u0, 0.018, 0.015, bayOut + 0.008)
    for (let y = y3 + 0.22; y < eave - 0.1; y += 0.22)
      wall.ledge(0x909497, (u0 + u1) / 2, y, u1 - u0, 0.018, 0.015, bayOut + 0.008)
  }

  const leftU = bayL / 2
  windowPane(wall, leftU, y2Win, 1.88, 1.18, 3, bayOut + 0.02, trim)
  windowPane(wall, leftU, y3Win, 1.88, 1.14, 3, bayOut + 0.02, trim)
  eyebrowHood(wall, leftU, y3Win + 1.18, 1.98, bayOut + 0.02, 0x464a4f)

  const rightU = (bayR + wall.len) / 2
  windowPane(wall, rightU, y2Win, 1.38, 1.18, 2, bayOut + 0.02, trim)
  windowPane(wall, rightU, y3Win, 1.38, 1.14, 2, bayOut + 0.02, trim)
  eyebrowHood(wall, rightU, y3Win + 1.18, 1.48, bayOut + 0.02, 0x826557)

  const bayMid = (bayL + bayR) / 2
  slidingDoor(wall, bayMid, floor + 2.02, 2.15, 1.56, 0.05, trim)
  slidingDoor(wall, bayMid, floor + 3.92, 2.15, 1.48, 0.05, trim)
  picketBalcony(wall, bayL + 0.14, bayR - 0.14, floor + 1.98, 0.06, 0x3e454c)
  picketBalcony(wall, bayL + 0.14, bayR - 0.14, floor + 3.88, 0.06, 0x3e454c)

  windowPane(wall, leftU, floor + 1.52, 0.92, 0.68, 2, bayOut + 0.02, trim)
  slidingDoor(wall, bayMid, floor + 0.96, 1.7, 1.24, 0.05, trim)

  woodFence(wall, 0, wall.len, floor, 1.88, 0.72)
}

function buildLeftApt(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const trim = 0xf0f0ec
  const paint = 0x95a1ac
  const recessWall = 0x7c8994

  shell(b, parts, p, lo, eave, paint, 0x767f87)

  const bayL = 1.98
  const bayR = 4.34
  const bayOut = 0.22

  wall.face('flat', recessWall, bayL, lo, bayR - bayL, eave - lo, 0.03)
  for (const [u0, u1] of [[0, bayL], [bayR, wall.len]] as const)
    wall.face('flat', paint, u0, lo, u1 - u0, eave - lo, bayOut)
  for (const u of [bayL, bayR]) {
    const side = new Wall(b, ...point(wall, u, 0), ...point(wall, u, bayOut))
    side.face('flat', 0x6f7a84, 0, lo, side.len, eave - lo)
  }

  wall.ledge(0x444240, wall.len / 2, eave + 0.05, wall.len + 0.1, 0.16, 0.34, bayOut + 0.08)

  if (!near) return
  const y2Win = floor + 2.38
  const y3Win = floor + 4.18

  const leftU = bayL / 2
  windowPane(wall, leftU, y2Win, 1.46, 1.18, 3, bayOut + 0.02, trim)
  windowPane(wall, leftU, y3Win, 1.46, 1.16, 3, bayOut + 0.02, trim)

  const rightU = (bayR + wall.len) / 2
  windowPane(wall, rightU, y2Win, 1.34, 1.18, 2, bayOut + 0.02, trim)
  windowPane(wall, rightU, y3Win, 1.34, 1.16, 2, bayOut + 0.02, trim)

  const bayMid = (bayL + bayR) / 2
  slidingDoor(wall, bayMid, floor + 2.02, 1.88, 1.54, 0.05, trim)
  slidingDoor(wall, bayMid, floor + 3.92, 1.88, 1.48, 0.05, trim)
  solidBalcony(wall, bayL + 0.1, bayR - 0.1, floor + 1.98, 0.06, 0x3f4c56, 0x4d5b66)
  solidBalcony(wall, bayL + 0.1, bayR - 0.1, floor + 3.88, 0.06, 0x3f4c56, 0x4d5b66)

  const split = 4.25
  wall.ledge(0x545d60, split / 2, floor + 0.94, split, 1.88, 0.08, 0.72)
  wall.ledge(0x636c70, split / 2, floor + 1.9, split + 0.02, 0.06, 0.1, 0.72)
  woodFence(wall, split, wall.len, floor, 1.88, 0.72)
}

export function taravalApts(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === centerApt) buildCenterApt(b, lot, parts, near)
  else if (lot.id === leftApt) buildLeftApt(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
