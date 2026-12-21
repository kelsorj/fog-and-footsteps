import { type Batch, type Building, Wall } from './geometry'
import { bay, iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, projection, stoop } from './surveyDetails'
import { balcony, garageArch, roomRoof, streetShell, turningSteps } from './rowHouse'
import type { Access } from './portalSteps'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, meshFence, pairedCap, pairedRooms, pairDrive, pairEntry, quoins, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0149966', { anchor: -8891.74, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf9f7ed,
    paint: 0x9abbaf, roof: 'hip', eave: 35.08, peak: 36.29, door: 5.64, garage: 1.78, cut: 1.19, reach: 4.53,
    enamel: 0xe2efed, span: 2.41, width: 1.6, recess: 0.16 }],
  ['0153510', { anchor: -8901.72, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x84392d,
    paint: 0xe2cfb5, roof: 'flat', eave: 34.95, peak: 35.93, door: 1.83, garage: 5.55, cut: 5.93, reach: 4.5,
    enamel: 0xe0c09d, span: 2.36, width: 1.32, recess: 0.14 }],
  ['0124989', { anchor: -8906.15, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xfcfcfa,
    paint: 0xc58971, roof: 'gable', eave: 34.84, peak: 36.2, door: 5.67, garage: 1.76, cut: 1.04, reach: 5.03,
    enamel: 0xa07967, span: 2.51, width: 1.44, recess: 0.19 }],
  ['0140140', { anchor: -8907.35, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0xf8f3ef,
    paint: 0xeee1d1, roof: 'flat', eave: 34.78, peak: 35.84, door: 1.76, garage: 5.41, cut: 6.14, reach: 6.58,
    enamel: 0xf0debd, span: 2.44, width: 1.49, recess: 0.15 }],
  ['0152405', { anchor: -8906.41, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x564a3e,
    paint: 0xe5e2ce, roof: 'gable', eave: 34.67, peak: 36.12, door: 5.49, garage: 1.71, cut: 1.33, reach: 6.64,
    enamel: 0xeddfc3, span: 2.35, width: 1.43, recess: 0.17 }],
  ['0151476', { anchor: -8907.2, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x3a3738,
    paint: 0xb5b793, roof: 'flat', eave: 34.45, peak: 35.44, door: 1.97, garage: 5.95, cut: 6.42, reach: 6.96,
    enamel: 0xe3ddcd, span: 2.52, width: 1.54, recess: 0.2 }],
  ['0153423', { anchor: -8907.95, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xfbf7ef,
    paint: 0x538dd3, roof: 'gable', eave: 34.37, peak: 35.99, door: 5.58, garage: 1.92, cut: 2.44, reach: 6.89,
    enamel: 0xe4dfdc, span: 2.61, width: 1.52, recess: 0.13 }],
  ['0071049', { anchor: -8910.25, count: 12, edge: 10, outline: 'plain', project: 'right', trim: 0x352e30,
    paint: 0xe8db9d, roof: 'hip', eave: 34.1, peak: 35.32, door: 5.31, garage: 1.87, cut: 1.29, reach: 7.5,
    enamel: 0xf5ead9, span: 2.48, width: 1.51, recess: 0.14 }],
  ['0137790', { anchor: -8910.69, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe8ded6,
    paint: 0xa94735, roof: 'flat', eave: 33.86, peak: 34.59, door: 1.98, garage: 5.86, cut: 6.64, reach: 7.71,
    enamel: 0xa84f3a, span: 2.47, width: 1.46, recess: 0.24 }],
  ['0139249', { anchor: -8911.83, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xede7df,
    paint: 0xf4e9de, roof: 'gable', eave: 33.9, peak: 35.29, door: 5.55, garage: 1.76, cut: 1.16, reach: 7.52,
    enamel: 0xbd9083, span: 2.44, width: 1.42, recess: 0.13 }],
  ['0137016', { anchor: -8912.46, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe7e6da,
    paint: 0x9f9679, roof: 'flat', eave: 33.49, peak: 34.34, door: 1.94, garage: 5.74, cut: 6.36, reach: 7.68,
    enamel: 0xf5f0e3, span: 2.51, width: 1.52, recess: 0.31 }],
  ['0137134', { anchor: -8913.27, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x54362e,
    paint: 0xd5b16a, roof: 'hip', eave: 33.49, peak: 34.57, door: 5.31, garage: 1.98, cut: 2.71, reach: 7.47,
    enamel: 0xd9ba74, span: 2.36, width: 1.48, recess: 0.21 }],
  ['0125824', { anchor: -8917.16, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0x362e31,
    paint: 0xeee4df, roof: 'flat', eave: 33.29, peak: 34.15, door: 5.29, garage: 1.76, cut: 2.66, reach: 7.51,
    enamel: 0x88554a, span: 2.37, width: 1.43, recess: 0.19 }],
  ['0121663', { anchor: -8918.15, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xfbf9f3,
    paint: 0xe6d2b6, roof: 'flat', eave: 33.48, peak: 34.06, door: 5.51, garage: 1.99, cut: 2.83, reach: 7.42,
    enamel: 0x936e4e, span: 2.56, width: 1.11, recess: 0.41 }],
  ['0039989', { anchor: -8918.92, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xd2d9da,
    paint: 0x42618b, roof: 'hip', eave: 33.41, peak: 34.84, door: 5.72, garage: 1.95, cut: 2.87, reach: 7.36,
    enamel: 0xf4f3ef, span: 2.53, width: 1.56, recess: 0.41 }],
  ['0029430', { anchor: -8927.78, count: 8, edge: 6, outline: 'plain', trim: 0xfbf7ed,
    paint: 0xdfbd77, roof: 'slope', eave: 33.67, peak: 34.78, door: 6.53, garage: 2.81, cut: 3.36, reach: 6.71,
    enamel: 0xe6e1cb, span: 4.71, width: 1.16, recess: 0.6 }],
  ['0030608', { anchor: -8928.55, count: 12, edge: 6, end: 11, outline: 'plain', trim: 0xfbf6f0,
    paint: 0xd3cbc3, roof: 'slope', eave: 33.45, peak: 34.69, door: 6.59, garage: 2.95, cut: 3.26, reach: 7.02,
    enamel: 0xb5a58f, span: 4.56, width: 1.24, recess: 0.26 }],
  ['0133943', { anchor: -8918.8, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf3ede4,
    paint: 0xd9b6a4, roof: 'flat', eave: 32.26, peak: 33.53, door: 5.29, garage: 1.78, cut: 2.68, reach: 5.66,
    enamel: 0xedebe5, span: 2.38, width: 1.68, recess: 0.86 }],
  ['0095102', { anchor: -8919.55, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf1eee4,
    paint: 0x948273, roof: 'gable', eave: 32.03, peak: 33.84, door: 5.77, garage: 1.9, cut: 2.66, reach: 5.45,
    enamel: 0xf6f4f0, span: 2.48, width: 1.51, recess: 0.73 }],
])

const mint = '0149966', brick = '0153510', peach = '0124989', cream = '0140140'
const vent = '0152405', sage = '0151476', blue = '0153423', lemon = '0071049'
const rust = '0137790', white = '0139249', garden = '0137016', gold = '0137134'
const blush = '0125824', butter = '0121663', navy = '0039989', straw = '0029430'
const tile = '0030608', steps = '0039671', clapboard = '0133943', stone = '0095102'
const apartments = '0009468'
export const santiago43WestSite = (id: string) => homes.has(id) || id === steps || id === apartments

function house(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { door, eave, paint, trim, garage } = h
  const roof = id === peach || id === stone ? 0x765142 : id === lemon ? 0xada596 : 0x534f4b
  const cap = id === mint || id === navy || id === lemon
  const { w, l, r } = cap ? pairedCap(b, lot, parts, h, roof)
    : pairedRooms(b, lot, parts, id === peach ? { ...h, gambrel: true } : h, roof, paint,
      id === vent || id === white || id === blue ? 'hip' : 'slope')
  const mid = l.len / 2
  if (id === sage) {
    const crown = { ...h, eave: h.peak, peak: h.peak + 0.58 }
    roomRoof(l, parts, crown, 'gable', paint, crown.peak, 0.47)
  }
  if (id === stone) block(l, parts, l.len - 0.58, 0.68, 0.125, 0.92, eave - 1.01, h.peak + 0.08, paint)
  if (id === garden) meshFence(panel(w, 0, w.len, 7.68), parts, near, 0x988b74)
  if (id === clapboard) meshFence(panel(w, 3.35, w.len, 5.65), parts, near, 0x786751)
  if (!near) return
  const front = h.project === 'left' ? l : r
  const y = eave - 2.51
  const fill = id === brick ? 0x8a352e : id === cream ? 0xbaa285 : id === blush ? 0xcdbbb8 : id === mint ? 0x879b96 : h.enamel
  const lights = [lemon, garden, stone, blue, brick, cream, sage].includes(id) ? 0
    : id === navy || id === clapboard ? 5 : 2
  const base = pairDrive(w, h, fill, lights)
  if (id === stone || id === lemon || id === garden) fanlights(w, h, base, 2)
  if (id === clapboard || id === butter) {
    const back = panel(w, 0, w.len, -(h.recess ?? 0))
    entry(back, door, 1.02, 2.21, id === butter ? 0x967244 : 0x584633)
    driveway(back, door, door, h.reach + (h.recess ?? 0), 0xb0a58f, h.width)
  } else pairEntry(w, h, [mint, peach, vent, blue, lemon, rust, white, gold, blush, navy].includes(id) ? 'round' : 'bars')
  if (id === brick) {
    w.face('brick', 0xa75f4b, door - 0.73, base + 2.37, 1.46, 0.37, 0.012)
    w.face('brick', 0xa75f4b, 0, base - 0.24, door - 0.73, 2.98, 0.012)
    w.face('brick', 0xa75f4b, door + 0.73, base - 0.24, w.len - door - 0.74, 2.98, 0.012)
  }
  if (id === cream || id === brick || id === rust) {
    const top = id === rust ? eave + 0.44 : h.peak
    l.ledge(trim, mid, top - 0.12, l.len, 0.11, 0.14, 0.08)
    if (id !== rust) {
      l.ledge(trim, mid, eave + 0.09, l.len, 0.11, 0.13, 0.07)
      l.ledge(trim, mid, (top + eave) / 2, 0.25, top - eave, 0.13, 0.07)
      r.ledge(trim, mid, eave + 0.22, r.len, 0.082, 0.15, 0.081)
    }
  }
  for (const side of [l, r]) {
    const main = side === front
    const large = main && ![garden, gold, blush, butter, clapboard, lemon, white, rust].includes(id)
    const span = id === mint && main ? 1.98 : large ? 2.31 : side === l && (id === butter || id === navy) ? 2.41 : 1.69
    const tall = large || id === gold || id === lemon || id === white || id === brick
    const center = id === mint && main ? mid + 0.52 : mid
    windowPane(side, center, y + (tall ? 0 : 0.32), span, tall ? 1.98 : 1.56, span > 2 ? 3 : 2, 0.064, trim)
    if (tall) side.ledge(trim, center, y + 0.44, span, 0.057, 0.047, 0.148)
    if (id === cream || id === navy || (side === l && (id === butter || id === stone || id === rust)))
      balcony(side, span + 0.16, y + 0.18, id === cream || id === stone ? ivory : iron, false)
    if (id === clapboard || id === stone) {
      const low = id === stone && !main ? base : eave - 2.89
      for (let j = 0; j < 22 && low + j * 0.265 < eave; j++)
        side.ledge(id === stone ? 0x64534a : 0x976e59, mid, low + j * 0.265, side.len, 0.026, 0.041, 0.013)
    }
  }
  if (id === sage || id === navy || id === blue) quoins(front, eave - 2.89, paint)
  if (id === mint) {
    roundel(r, 0.79, y + 1.47, 0.21, 16, 0.098)
    l.ledge(ivory, mid, y - 0.055, 2.39, 0.11, 0.34, 0.16)
  }
  if (id === peach || id === vent || id === white || id === stone) {
    if (id === vent) roundel(r, mid, eave + 0.55, 0.14, 12, 0.082)
    else for (let j = 0; j < 5; j++)
      r.ledge(id === peach ? 0x773c31 : iron, mid, eave + 0.39 + j * 0.082, 0.31, 0.054, 0.07, 0.048)
  }
  if ([mint, peach, white, cream, stone, butter].includes(id)) {
    for (const dx of [-1.17, 1.19]) shrub(w, door + dx, 0.93, id === mint || id === peach ? 0.65 : 1.44)
  }
  if (id === lemon) shrub(w, door + 1.04, 1.09, 1.91)
  if (id === garden || id === gold) shrub(w, door - 1.16, 0.87, 0.98)
}

// Paired canted windows above the broad drives. The yellow house has
// brick and a square recess. Its neighbor has a red arch and fanlights.
function twinBays(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { eave, paint, garage, span, door, width } = h, red = lot.id === tile
  const w = streetShell(b, lot, parts, h)
  const deep = panel(w, 0, w.len, -(h.recess ?? 0))
  block(w, parts, door, width + 0.2, 0.02, (h.recess ?? 0) + 0.1, eave - 2.91, eave, paint)
  roomRoof(w, parts, h, 'slope', red ? 0x703431 : 0x584f4b, h.peak, red ? 2.14 : 4.51)
  for (const x of [w.len * 0.25, w.len * 0.75]) {
    const sides = bay(w, [[x - 1.31, -0.02], [x - 0.75, 0.61], [x + 0.75, 0.61], [x + 1.31, -0.02]],
      eave - 2.91, eave, paint, parts)
    if (near) for (const side of sides)
      windowPane(side, side.len / 2, eave - 2.17, side.len - 0.19, 1.68, side.len > 1 ? 2 : 1, 0.064, ivory)
  }
  if (!near) return
  const base = pairDrive(w, h, red ? 0xc8b79c : 0xcbb489, red ? 0 : 4)
  const d = door - width / 2 - 0.06
  w.face('brick', red ? 0x9e4138 : 0x865f50, 0, base - 0.32, d, 3.22, 0.01)
  w.face('brick', red ? 0x9e4138 : 0x865f50, door + width / 2 + 0.06,
    base - 0.32, w.len - door - width / 2 - 0.06, 3.22, 0.01)
  if (red) {
    garageArch(w, garage, span, base, ivory)
    fanlights(w, h, base, 4)
    pairEntry(w, h, 'bars')
  } else {
    entry(deep, door, width - 0.08, 2.25, iron)
    driveway(deep, door, door, h.reach + (h.recess ?? 0), 0xac9f8f, width)
  }
  shrub(w, garage + span / 2 + 0.19, 0.98, 0.74)
}

// Retain the narrow extension by the garage. The side stair rises
// toward the house first and then turns left to the barred landing.
function stairHouse(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot, wall = new Wall(b, ...p[2], ...p[3])
  const wing = new Wall(b, ...p[4], ...p[5])
  const paint = 0xe6d9bc, y = 29.51
  shell(b, parts, p, 25.93, 32.38, paint)
  block(wall, parts, 2.92, 5.9, 0.29, 0.61, 32.33, 32.64, ivory)
  block(wing, parts, -0.51, 1.08, -0.02, 2.42, 25.93, y, paint)
  const room = projection(wing, parts, 0.17, 3.01, y - 0.13, 32.82, paint)
  const door = 3.73
  turningSteps(wall, { anchor: p[0][0], count: p.length, edge: 2, outline: 'plain', door, paint,
    eave: 32.38, peak: 32.82, roof: 'flat', garage: 1.1, span: 2.33, enamel: 0xb09772, cut: 1.19, reach: 7.13 },
    parts, y, false, 0xb1a58d, near, access, true)
  if (!near) return
  wall.face('flat', 0x473d35, door - 0.48, y, 0.96, 2.18, 0.06)
  windowPane(wall, 1.27, y + 0.52, 2.12, 1.59, 3, 0.08, ivory)
  windowPane(room, room.len / 2, y + 0.58, 1.6, 1.78, 2, 0.06, ivory)
  const base = b.at(...point(wing, 0.24, 0))
  paneled(wing, 0.24, 2.41, base, 0xc3a584, 0xbda181)
  windowPane(wing, 0.24, base + 1.53, 2.22, 0.41, 3, 0.126, paint)
  driveway(wing, 0.24, 0.31, 5.03, 0xb1a597, 2.64)
}

// Two full flights connect a shared balcony above the parking court.
// Keep the floor collider thin so all four ground doors stay accessible.
function court(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot
  const w = new Wall(b, ...p[6], ...p[7]), end = new Wall(b, ...p[2], ...p[3])
  const wall = 0xf1ece0, siding = 0xd1c6aa, floor = 28.61, eave = 31.43
  shell(b, parts, p, 24.61, floor, wall)
  shell(b, parts, p, floor, eave, siding)
  const depth = 1.37, half = w.len / 2
  block(w, parts, half, w.len, depth, depth, floor - 0.17, floor, wall)
  block(w, parts, half, w.len, 1.64, 1.69, eave, eave + 0.18, siding)
  if (access) access.colliders.push(access.walker.box(...w.pt(half, floor - 0.1, depth / 2), w.len, 0.2, depth, w.yaw))
  for (const x of [0.84, w.len - 0.84]) {
    const landing = panel(w, 0, w.len, depth - 1.1)
    stoop(landing, x, 1.49, floor, 4.49, near, access, 0x877b72)
    if (!near) continue
    const foot = b.at(...point(w, x, depth + 4.49))
    const inside = x < half ? x + 0.73 : x - 0.73
    for (let i = 0; i < 20; i++) {
      const t = (i + 0.5) / 20, h = (floor - foot) * (1 - t)
      w.ledge(wall, inside, foot + h + 0.46, 0.13, 1.19, 0.235, depth + 4.49 * t)
    }
    b.rod(iron, w.pt(inside, floor + 1.06, depth), w.pt(inside, foot + 1.06, depth + 4.49), 0.058)
    driveway(w, x, x, 9.86, 0xa45145, 1.42)
  }
  if (!near) return
  w.ledge(wall, half, floor + 0.42, w.len - 3.08, 1.02, 0.13, depth - 0.06)
  w.ledge(iron, half, floor + 1, w.len - 3.08, 0.057, 0.146, depth - 0.06)
  for (const x of [1.61, 6.37, 12.93, w.len - 1.61])
    b.post(wall, ...w.pt(x, 25.26, depth - 0.08), 6.24, 0.088)
  for (const x of [3.42, 7.26, 12.1, 15.91]) {
    entry(w, x, 0.96, 2.14, 0xa57958)
    w.face('flat', 0x976b49, x - 0.47, floor, 0.94, 2.13, 0.062)
    const u = x + (x < half ? 1.66 : -1.66)
    for (const base of [b.at(...point(w, u, 0)), floor])
      windowPane(w, u, base + 0.78, 1.61, 1.29, 2, 0.053, ivory)
    shrub(w, u, 1.82, 1.51)
  }
  const edge = new Wall(b, ...p[1], ...p[2])
  for (const side of [edge, end]) {
    side.ledge(wall, side.len / 2, eave, side.len + 1.25, 0.18, 1.12, 0.51)
    for (const x of [side.len * 0.17, side.len * 0.79]) {
      windowPane(side, x, floor + 0.61, 2.42, 1.41, 3, 0.067, ivory)
      windowPane(side, x, floor - 2.32, 2.13, 1.18, 3, 0.067, ivory)
    }
  }
  for (const x of [half / 2 + 0.63, half * 1.5 - 0.63])
    driveway(w, x, x, 10.9, 0xa49e92, half - 2.39)
  driveway(w, half, half, 10.9, 0xa75348, 1.12)
  for (const i of [5, 7]) {
    const wing = new Wall(b, ...p[i], ...p[i + 1])
    for (const y of [floor - 2.41, floor + 0.64])
      windowPane(wing, wing.len * 0.49, y, 2.61, 1.49, 3, 0.059, ivory)
  }
}

export function santiago43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, parts: Part[] = []
  if (id === apartments) {
    if (p.length !== 10 || p[0][0] !== -8923.1) return
    court(b, lot, parts, near, access)
  } else if (id === steps) {
    if (p.length !== 6 || p[0][0] !== -8927.4) return
    stairHouse(b, lot, parts, near, access)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    if (id === straw || id === tile) twinBays(b, lot, parts, h, near)
    else house(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
