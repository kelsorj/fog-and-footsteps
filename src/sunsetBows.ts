import { type Batch, type Building, type Point, Wall } from './geometry'
import {
  arch,
  bay,
  garage,
  hip,
  iron,
  ivory,
  panel,
  point,
  railing,
  ridge,
  shell,
  shrub,
  slate,
  volume,
  windowPane,
} from './houseDetails'
import { block, type Site } from './marquee'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// Six west-facing lots on 21st, between the brick house and the hall.
// The street camera often centers the next bay. Register the sequence
// from both end walls. The first vertex of the stair notch is the datum.
type House = {
  x: number
  count: number
  notch: number
  roof: number
  paint: number
  trim: number
  door: number
}
const wine = 0x521f2b,
  tile = 0xb56643
const houses = new Map<string, House>([
  [
    '0071313',
    { x: -6642.25, count: 17, notch: 7, roof: 98.74, paint: 0xf6f2ee, trim: ivory, door: 0xe8dfd5 },
  ],
  [
    '0053693',
    { x: -6642.92, count: 21, notch: 11, roof: 98.81, paint: 0xede4c7, trim: wine, door: 0x532c25 },
  ],
  [
    '0049463',
    { x: -6659.02, count: 20, notch: 0, roof: 99.04, paint: 0xbfc8b3, trim: ivory, door: 0xd3d1c7 },
  ],
  [
    '0051637',
    { x: -6659.9, count: 20, notch: 0, roof: 99.22, paint: 0x3b4b93, trim: 0x3a1b30, door: 0x351c2c },
  ],
  [
    '0049569',
    { x: -6660.63, count: 20, notch: 0, roof: 99.18, paint: 0xa94453, trim: ivory, door: 0x58232d },
  ],
  ['0051776', { x: -6662.4, count: 21, notch: 0, roof: 99.23, paint: 0xf2e1c8, trim: ivory, door: 0xe5ded5 }],
])

export function hasBowSteps(id: string) {
  return houses.has(id)
}
function matches(lot: Building, house: House) {
  return lot.p.length === house.count && lot.p[0][0] === house.x
}
function brickLot(lot: Building) {
  return lot.id === '0080298' && lot.p.length === 8 && lot.p[0][0] === -6646.35
}

// Project the same garage centers onto the east curb of 21st between
// Lawton and Moraga. Both paving and the walking surface use these cuts.
export function bowDrives(lots: Building[], visit: (door: Point, curb: Point, width: number) => void) {
  const len = Math.hypot(-21.24, 205.47)
  const dx = -21.24 / len,
    dz = 205.47 / len
  for (const lot of lots) {
    const h = houses.get(lot.id)
    if (h ? !matches(lot, h) : !brickLot(lot)) continue
    const [x, z] = lot.p[h?.notch ?? 1]
    const u = h ? 4.49 : 4.22
    const door: Point = [x + u * dx, z + u * dz]
    const depth = (door[0] + 6659.14) * dz - (door[1] - 2776.91) * dx - 4.5
    visit(door, [door[0] - depth * dz, door[1] + depth * dx], h ? 3.27 : 3.15)
  }
}

function steps(s: Site, floor: number, paint: number, access?: Access) {
  const w = s.w
  const landing = panel(w, 0.12, 1.38, 0.02)
  block(s, 0, 1.49, -1.17, 0.02, s.lot.base - 1, floor, paint)
  if (access)
    access.colliders.push(access.walker.box(...w.pt(0.75, floor - 0.09, -0.57), 1.48, 0.18, 1.18, w.yaw))
  portalSteps(landing, floor, 4.21, s.near, access, [0.04])
  for (const x of [0.06, 1.44]) {
    const foot = w.b.at(...point(w, x, 4.23))
    const a = w.pt(x, floor + 0.84, 0.02),
      b = w.pt(x, foot + 0.69, 4.23)
    for (const side of [-0.055, 0.055])
      w.b.quad(
        'flat',
        paint,
        w.pt(x + side, foot - 0.36, 0.02),
        w.pt(x + side, foot - 0.36, 4.23),
        w.pt(x + side, foot + 0.69, 4.23),
        w.pt(x + side, floor + 0.84, 0.02),
      )
    w.b.rod(paint, a, b, 0.14, 'matte', 'box')
    w.ledge(paint, x, foot + 0.28, 0.14, 0.86, 0.14, 4.23)
  }
  const entry = panel(w, 0, 1.49, -1.17)
  arch(entry, 0.75, floor, 0.55, 1.97, 0.32, 0.028, paint, iron)
  windowPane(entry, 0.75, floor + 0.19, 0.87, 1.76, 1, 0.044, 0x514339)
  if (s.near)
    for (let j = 0; j < 5; j++) entry.ledge(iron, 0.43 + 0.16 * j, floor + 1, 0.023, 1.57, 0.04, 0.14)
}

// The two middle houses have a shallow arched cap. The other four
// carry tile over five narrow panes. Keep the roof and projecting
// room above the garage opening clear of the stair.
function bow(s: Site, h: House, y: number) {
  const {
    w,
    parts,
    near,
    lot: { id },
  } = s
  const blue = id === '0051637',
    red = id === '0049569',
    cap = red || id === '0053693'
  const start = 1.53,
    end = w.len - 0.04
  const eave = h.roof - (cap ? 0.19 : 0.32)
  const top = y + 2.58
  const profile: Point[] = [
    [start, -0.19],
    [start, 0.78],
  ]
  for (let i = 0; i <= 5; i++) {
    const t = i / 5
    profile.push([start + 0.42 + (end - start - 0.84) * t, 1.09 + 0.63 * 4 * t * (1 - t)])
  }
  profile.push([end, 0.78], [end, -0.19])
  const faces = bay(w, profile, top, eave, h.paint, parts)
  for (const [j, f] of faces.entries()) {
    const u = f.len / 2
    f.ledge(red ? h.paint : h.trim, u, top + 0.05, f.len + 0.03, 0.105, 0.103, 0.029)
    if (j < 2 || j > 6) continue
    const height = Math.min(1.95, eave - top - 0.82)
    const base = top + 0.48
    windowPane(f, u, base, f.len - 0.18, height, 1, 0.02, h.trim)
    if (cap)
      arch(f, u, base + height + 0.015, u - 0.083, 0.05, 0.21, 0.012, h.paint, red ? 0x922535 : 0xd5ccae)
    if (near && blue && j >= 4) {
      const glass = f.len - 0.36
      for (let row = 0; row < 11; row++)
        f.face('flat', 0xbab9c3, u - glass / 2, base + 0.1 + row * 0.108, glass, 0.094, 0.069)
    }
    if (near && (blue || red || id === '0071313')) {
      const center = base + height * 0.82
      for (const side of [-1, 1]) {
        const p = f.pt(u, center + side * 0.16, 0.094)
        for (const sign of [-1, 1]) f.b.rod(h.trim, p, f.pt(u + sign * 0.17, center, 0.094), 0.018)
      }
    }
    if (near && !cap)
      for (const x of [0.15, 0.5, 0.85]) f.ledge(h.trim, f.len * x, eave - 0.132, 0.085, 0.19, 0.193, 0.087)
  }
  if (near && red) {
    // Small tile caps sit outside the raised center of the parapet.
    for (const edge of [start, end - 1.07]) {
      const ledge = panel(w, edge, edge + 1.07, 1.23)
      ledge.ledge(ivory, 0.535, eave + 0.46, 1.11, 0.085, 0.52, 0)
      hip(ledge, 1.07, 1.1, eave + 0.50, 0.26, 0x79655a)
      for (let j = 0; j < 7; j++)
        w.b.rod(0xb38c75, ledge.pt(0.055 + j * 0.16, eave + 0.51, 0.22),
          ledge.pt(0.50 + j * 0.012, eave + 0.77, -0.396), 0.055)
    }
  }
  if (cap) {
    for (const [n, f] of faces.entries()) {
      const t = 1 - Math.abs(n - 4) / 4
      const z = h.roof + 0.13 + t * 0.27
      f.ledge(h.paint, f.len / 2, (eave + z) / 2, f.len + 0.047, z - eave, 0.19, -0.077)
      f.ledge(ivory, f.len / 2, z, f.len + 0.08, 0.11, 0.32, 0.03)
      parts.push(volume(f, f.len / 2, -0.077, f.len, 0.19, eave, z))
    }
  } else {
    const hood = panel(w, start + 0.017, end - 0.017, 1.63)
    const crest = eave + 0.69
    hip(hood, hood.len, 2.02, eave, 0.69, tile)
    parts.push(volume(hood, hood.len / 2, -0.74, hood.len - 2.4, 0.47, eave, crest))
    if (near)
      for (let n = 0; n < 38; n++) {
        const x = ((n + 0.5) * hood.len) / 38
        hood.b.rod(
          [tile, 0xac5032, 0xc77a50][n % 3],
          hood.pt(x, eave, 0.22),
          hood.pt(1.21 + (x * (hood.len - 2.42)) / hood.len, crest, -0.727),
          0.083,
        )
      }
  }
  if (blue) {
    const left = 1.52,
      span = w.len - left
    for (let n = 0; n < 24; n++) {
      const t = (n + 0.5) / 24,
        x = left + t * span
      const z = h.roof + 0.15 + 1.06 * Math.sin(Math.PI * t) - 0.17 * Math.exp(-Math.pow((t - 0.5) * 13, 2))
      w.ledge(h.paint, x, (h.roof + z) / 2, span / 24 + 0.006, z - h.roof, 0.31, 0.54)
      w.ledge(0x2a3073, x, z, span / 24 + 0.017, 0.087, 0.37, 0.54)
      parts.push(volume(w, x, 0.54, span / 24, 0.31, h.roof, z))
    }
  }
}

function home(s: Site, h: House, access?: Access) {
  const { w, parts, lot } = s
  const { p } = lot
  const start = h.notch,
    end = start + (p.length === 21 ? 6 : 5)
  const y = w.b.at(...point(w, 4.49, 0.2))
  const inset = -1.17
  // Replace only the mapped forward bulge. Keep both light wells and
  // the small rooms on the back wall in the footprint.
  const rear = p.slice(end).concat(p.slice(0, start))
  shell(w.b, parts, [point(w, 0, inset), point(w, w.len, inset), ...rear], lot.base - 1.3, h.roof, h.paint)
  block(s, 1.5, w.len, inset, 0, lot.base - 1.3, h.roof, h.paint)
  block(s, 1.5, 2.75, 0, 0.81, lot.base - 1.3, h.roof, h.paint)
  block(s, 6.24, w.len, 0, 0.81, lot.base - 1.3, h.roof, h.paint)
  block(s, 2.75, 6.24, 0, 0.81, y + 2.52, h.roof, h.paint)
  const dark = lot.id === '0051637' || lot.id === '0049569'
  if (lot.id === '0051776') {
    garage(w, 4.03, y, 2.29, h.door, true)
    w.face('flat', h.door, 5.27, y - 0.16, 0.86, 2.42, 0.037)
    windowPane(w, 5.7, y + 1, 0.74, 1.13, 2, 0.063, ivory)
  } else garage(w, 4.49, y, 3.11, h.door, true)
  if (dark) {
    for (const u of [3.75, 5.23]) {
      windowPane(w, u, y + 0.24, 1.27, 0.95, 2, 0.071, h.door)
      windowPane(w, u, y + 1.25, 1.27, 0.88, 2, 0.071, h.door)
    }
  }
  steps(s, y + 2.38, h.paint, access)
  bow(s, h, y)
  if (lot.id === '0049463') for (const x of [2.19, 6.69]) shrub(w, x, 2, 2.81)
  if (dark) for (const x of [2.04, 6.85]) shrub(w, x, 2.57, 0.87)
}

function brickHouse(s: Site) {
  const { w, lot, parts, near } = s
  const y = w.b.at(...point(w, 4, 0.1))
  const brick = 0x9e5740
  shell(w.b, parts, lot.p, lot.base - 1, 101.48, brick)
  if (near)
    for (let k = 0; k < 66; k++) {
      w.face('flat', 0x6e4033, 0, y + k * 0.145, w.len, 0.012, 0.005)
      for (let m = 0; m < 22; m++) {
        if ((k * 7 + m * 3) % 5 > 1) continue
        w.face(
          'flat',
          k % 3 ? 0xa8664b : 0x8c4834,
          m * 0.37 + (k % 2) * 0.185,
          y + k * 0.145 + 0.013,
          0.355,
          0.126,
          0.007,
        )
      }
    }
  garage(w, 4.22, y, 2.99, 0x765546, false)
  for (const x of [1.11, 7.23]) windowPane(w, x, y + 0.67, 0.91, 1.08, 1)
  for (const x of [2.33, 6.04]) {
    arch(w, x, 95.12, 1.13, 1.22, 1.04, 0.04, ivory, slate)
    arch(w, x, 95.12, 0.82, 1.22, 0.81, 0.085, ivory, slate)
    for (const d of [-0.5, 0.5]) w.ledge(ivory, x + d, 95.86, 0.063, 1.43, 0.14, 0.15)
    w.ledge(ivory, x, 95.09, 2.48, 0.14, 0.25, 0.09)
  }
  for (const x of [1.51, 4.18, 6.85]) {
    windowPane(w, x, 98.2, 1.36, 2.12, 2, 0.018, ivory)
    w.ledge(iron, x, 98.17, 1.67, 0.11, 0.62, 0.31)
    railing(w, x, 98.17, 1.61, 0.59)
    for (const d of [-0.79, 0.79]) w.ledge(iron, x + d, 98.99, 0.05, 0.05, 0.58, 0.3)
  }
  w.ledge(ivory, w.len / 2, 101.43, w.len + 0.2, 0.25, 0.55, 0.21)
}

// The long roof stops at the low entrance and the square tower.
// Split the lower wing and the side facing the cross street as well.
function hall(s: Site) {
  const { w, parts, lot } = s
  const wall = 0xeedabb,
    band = 0xb2997e,
    base = lot.base - 1
  const tower = w.len - 4.61
  block(s, 0, 8.04, -9.9, 0, base, 96.83, band)
  block(s, 0, 8.04, -1.31, 0, 96.83, 97.76, band)
  for (let k = 0; k < 3; k++) windowPane(w, 2.94 + 1.77 * k, 94.14, 1.6, 1.34, 2)
  w.ledge(ivory, 4.02, 97.76, 8.15, 0.12, 0.39, 0.11)
  w.ledge(ivory, 4.02, 96.79, 8.12, 0.12, 0.35, 0.09)
  w.face('flat', 0x713233, 0.39, 92.6, 1.39, 3.27, 0.043)
  windowPane(w, 1.08, 93.37, 1.04, 2.14, 2, 0.061, 0x77292c)
  block(s, 8.04, tower, -9.92, -1.02, base, 102.63, wall)
  const long = panel(w, 8.04, tower, -1.02)
  ridge(long, 0, long.len, 102.63, 105.41, 8.9, tile, wall, true)
  parts.push(volume(long, long.len / 2, -4.45, long.len, 0.56, 102.63, 105.41))
  for (let j = 0; j < 8; j++) {
    const u = ((j + 0.5) * long.len) / 8
    arch(long, u, 98.06, 0.61, 2.93, 0.56, 0.052, ivory, slate)
    long.ledge(ivory, u, 99.75, 0.074, 3.38, 0.11, 0.14)
    for (const y of [99.19, 100.37]) long.ledge(ivory, u, y, 1.2, 0.075, 0.11, 0.14)
  }
  long.ledge(ivory, long.len / 2, 97.86, long.len, 0.24, 0.32, 0.1)
  // A recessed entrance opens onto Moraga under the short face of
  // the tower. The arch stays above head height all the way to the door.
  const cream = 0xf1e7d4
  block(s, tower, w.len - 0.86, -6, 0, base, 106.27, cream)
  block(s, w.len - 0.86, w.len, -6, -4.35, base, 106.27, cream)
  block(s, w.len - 0.86, w.len, -1.65, 0, base, 106.27, cream)
  block(s, w.len - 0.86, w.len, -4.35, -1.65, 96.39, 106.27, cream)
  block(s, tower, w.len, -9.92, -6, base, 100.47, wall)
  const front = panel(w, tower, w.len, 0)
  const side = new Wall(w.b, ...point(w, w.len, 0), ...point(w, w.len, -6))
  const doorway = panel(side, 1.65, 4.35, -0.86)
  for (const u of [0.69, 2.01]) {
    doorway.face('flat', wine, u - 0.65, 93, 1.3, 3.39, 0.035)
    windowPane(doorway, u, 94.42, 1.08, 1.74, 2, 0.04, 0x673735)
  }
  for (let i = 0; i < 16; i++) {
    const archPoint = (j: number) =>
      side.pt(3 - 1.35 * Math.cos((j * Math.PI) / 16), 96.39 + 1.01 * Math.sin((j * Math.PI) / 16), 0.058)
    const a = archPoint(i),
      b = archPoint(i + 1)
    side.b.quad('flat', 0x57423a, [a[0], 96.38, a[2]], [b[0], 96.38, b[2]], b, a)
    side.b.rod(band, a, b, 0.2)
  }
  for (const u of [1.65, 4.35]) side.ledge(band, u, 94.79, 0.23, 3.23, 0.21, 0.06)
  for (let k = 0; k < 4; k++) windowPane(front, 0.63 + 1.09 * k, 94.03, 0.81, 1.38, 1, 0.033)
  front.ledge(band, front.len / 2, 96.61, front.len + 0.19, 0.34, 0.31, 0.08)
  for (const u of [0.78, 2.6, 4.36]) shrub(front, u, 1.01, 0.74)
  hip(front, front.len, 6, 106.27, 0.86, 0x7f513b)
  parts.push(volume(front, front.len / 2, -2.36, 0.81, 0.83, 106.27, 107.13))
  for (const f of [front, side]) {
    const mid = f.len / 2
    for (const x of [mid - 1.27, mid, mid + 1.27]) windowPane(f, x, 104.44, 0.77, 0.82, 1, 0.03, band)
    for (const z of [103.64, 106.21]) f.ledge(band, mid, z, f.len + 0.38, 0.23, 0.44, 0.14)
    for (const d of [-0.34, 0.34]) arch(f, mid + d, 99.2, 0.26, 2.52, 0.28, 0.035, ivory, slate)
  }
}

export function sunsetBows(b: Batch, lot: Building, near: boolean, access?: Access) {
  const house = houses.get(lot.id)
  const brick = brickLot(lot)
  const tower = lot.id === '0012786' && lot.p.length === 4 && lot.p[0][0] === -6667.39
  if (!brick && !tower && (!house || !matches(lot, house))) return
  const [x, z] = lot.p[house?.notch ?? (brick ? 1 : 0)]
  const end: Point = house ? [x - 0.77, z + 7.46] : lot.p[brick ? 2 : 1]
  const s: Site = { w: new Wall(b, x, z, ...end), lot, parts: [], near, owned: [] }
  if (house) home(s, house, near ? access : undefined)
  else if (brick) brickHouse(s)
  else hall(s)
  lot.top = Math.max(...s.parts.map((p) => p.top))
  return recordProfile(lot, s.parts)
}
