// Pacific north side between Webster and Buchanan. Roof levels from 2023 USGS.
// Follow the city side walls and keep the upper projections above walking height.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, bow, hip, shrub, volume, railing, iron, panel, point, shell, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type House = {
  w: Wall
  ring: Point[]
  parts: Part[]
  near: boolean
  base: number
  top: number
  access?: Access
}
type Plan = [
  vertices: number,
  firstX: number,
  west: number,
  east: number,
  x1: number,
  x2: number,
  z: number,
  roof: number,
  build: (s: House) => void,
]
const plans: Record<string, Plan> = {
  '0006165': [8, -2044.92, 1, 4, -2043.5, -2030.79, -510.7, 111.29, webster],
  '0007814': [21, -2029.7, 4, 14, -2028.42, -2013.12, -510.71, 104.67, ivory],
  '0019545': [17, -2009.77, 7, 12, -2011.19, -2000.99, -515.32, 95.86, terrace],
  '0045384': [7, -1994.22, 3, 6, -2000.9, -1992.79, -511.13, 90.21, westHouse],
  '0044439': [5, -1994.22, 0, 2, -1992.79, -1984.62, -511.3, 90.26, midHouse],
  '0027356': [7, -1986.2, 0, 2, -1984.62, -1976.48, -510.86, 90.27, eastHouse],
  '0010928': [14, -1967.59, 8, 11, -1976.48, -1964.48, -510.02, 92.08, green],
  '0010663': [14, -1955.38, 8, 11, -1964.48, -1952.18, -510.04, 92.06, tan],
  '0003148': [12, -1918.99, 6, 11, -1952.14, -1917.85, -510.38, 112.14, buchanan],
}
export function pacificNext15Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext15(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  if (!pacificNext15Site(lot.id)) return
  const [size, x, first, last, x1, x2, z, top, build] = plans[lot.id],
    p = lot.p
  if (p.length !== size || p[0][0] !== x) return

  // Surveyed wall lines replace only the street end of the ring. The
  // long rear notches belong to light wells and the low northern decks.
  const rear: Point[] = [...p.slice(last + 1), ...p.slice(0, first)]

  if (build === webster) rear.splice(0, rear.length, [x2, -539.7], [x1, -539.7])
  if (build === buchanan) {
    rear.unshift([x2, -539.4])
    rear.push([x1, -538.9])
  }
  if (build === terrace) {
    // Return beyond both recessed garage jambs before joining the narrower rear.
    rear.unshift([x2, -521.4])
    rear.push([x1, -521.4])
  }
  if (build === westHouse) rear.splice(0, 1, [x2, -520.1])
  if (build === midHouse || build === westHouse || build === eastHouse) rear.push([x1, -520.1])
  if (build === midHouse || build === eastHouse) rear.unshift([x2, -520.1])
  if (build === eastHouse) rear.splice(2, 2)
  const ring: Point[] = [[x1, z], [x2, z], ...rear],
    parts: Part[] = []
  build({ w: new Wall(b, x1, z, x2, z), ring, parts, base: lot.base - 3, top, near, access })
  return recordProfile(lot, parts)
}
const white = 0xf2eee5,
  glass = 0x4d5055
const grade = (w: Wall, x = w.len / 2) => w.b.at(...point(w, x, 0.2))
function band(w: Wall, y: number, c: number, h = 0.125, d = 0.19) {
  w.ledge(c, w.len / 2, y, w.len, h, d, d / 2 - 0.01)
}
// Recesses change the actual wall. Keep their returns in the same collider
// as the ground floor and close each opening at the lintel.
type Cut = [start: number, end: number, depth: number]
function cuts(w: Wall, height: number, wall: number, openings: Cut[]) {
  const path: Point[] = []
  const walls = openings.map(([a, b, d]) => {
    path.push(point(w, a, 0), point(w, a, -d), point(w, b, -d), point(w, b, 0))
    w.ledge(wall, (a + b) / 2, height, b - a, 0.055, d, -d / 2)
    return panel(w, a, b, -d)
  })
  return { path, walls }
}
function lower(s: House, y: number, c: number, openings: Cut[]) {
  const { path, walls } = cuts(s.w, y, c, openings)
  shell(s.w.b, s.parts, [s.ring[0], ...path, ...s.ring.slice(1)], s.base, y, c)
  return walls
}
function upper(s: House, y: number, c: number, ring = s.ring, top = s.top) {
  shell(s.w.b, s.parts, ring, y, top, c)
}
function grid(w: Wall, x: number, y: number, width: number, h: number, trim: number, c: number, cols = 1, rows = 1) {
  const u = x - width / 2
  w.face('flat', trim, u, y, width, h, 0.032)
  w.face('flat', c, u + 0.065, y + 0.065, width - 0.13, h - 0.13, 0.056)
  for (let i = 1; i < cols; i++) w.face('flat', trim, u + (i * width) / cols - 0.023, y, 0.046, h, 0.068)
  for (let j = 1; j < rows; j++) w.face('flat', trim, u, y + (j * h) / rows - 0.022, width, 0.044, 0.076)
}
function entry(w: Wall, trim: number, c: number, leaves = 1, y = grade(w), h = 2.43) {
  const x = w.len / 2
  grid(w, x, y - 0.24, w.len, h + 0.24, trim, c, leaves)
  w.ledge(trim, x, y + 0.18, w.len, 0.28, 0.048, 0.084)
  w.ledge(0x948982, leaves === 2 ? x - 0.09 : w.len - 0.16, y + 1.08, 0.04, 0.39, 0.055, 0.124)
}
function block(
  s: House,
  f: Wall,
  u: number,
  d: number,
  width: number,
  depth: number,
  y: number,
  top: number,
  c: number,
) {
  const v = volume(f, u, d, width, depth, y, top)
  shell(f.b, s.parts, v.p, y, top, c, c)
}
function pane(w: Wall, u: number, y: number, width: number, height: number, trim: number, count = 1) {
  grid(w, u, y, width, height, trim, glass, count, 2)
  w.ledge(trim, u, y, width + 0.15, 0.105, 0.15, 0.065)
}
function motor(w: Wall, trim: number, c: number, height = 2.43) {
  grid(w, w.len / 2, grade(w) - 0.25, w.len, height + 0.25, trim, c, 4, 5)
}
function escape(f: Wall, u: number, y: number, h: number, n: number, c: number, depth = 1.35, width = 2.84) {
  for (let i = 0; i < n; i++) {
    const floor = y + i * h
    f.ledge(c, u, floor, width, 0.09, depth, depth / 2)
    railing(f, u, floor, width, depth, c)
    if (i === n - 1) continue
    const offset = Math.min(0.93, width * 0.36)
    for (const d of [depth - 0.39, depth]) f.b.rod(c, f.pt(u - offset, floor, d), f.pt(u + offset, floor + h, d), 0.05)
    for (let j = 0; j < 14; j++)
      f.ledge(c, u + offset * (j / 7 - 1), floor + (j * h) / 14, 0.15, 0.039, 0.42, depth - 0.195)
  }
}
function planter(s: House, l: number, r: number, d: number, h: number, paint: number, inset = 0.44) {
  const { w } = s,
    mid = (l + r) / 2,
    y = grade(w, mid) + h
  block(s, w, mid, d / 2, r - l, d, s.base, y, paint)
  if (s.near) for (let u = l + inset; u < r - inset; u += 1.06) shrub(w, u, d * 0.6, h + 0.92)
}
function pier(w: Wall, u: number, d: number, y: number, h: number, width: number, color: number) {
  w.ledge(color, u, y + h / 2, width, h, width, d)
  for (const v of [y + 0.15, y + h - 0.12]) w.ledge(color, u, v, width + 0.18, 0.22, width + 0.18, d)
}
// An arch over a real opening. The transom follows the curve, and the back
// wall and door stay behind the walking surface all the way up the stair.
function archway(w: Wall, x: number, y: number, r: number, c: number) {
  const v = (i: number) => w.pt(x + r * Math.cos((i * Math.PI) / 16), y + r * Math.sin((i * Math.PI) / 16), 0.1)
  for (let i = 0; i < 16; i++) {
    w.b.rod(c, v(i), v(i + 1), 0.145, 'matte', 'box')
    w.b.triangle('flat', 0x7c756a, v(i), v(i + 1), w.pt(x + (i < 8 ? r : -r), y + r, 0.09))
  }
  for (const u of [x - r, x + r]) pier(w, u, 0.09, grade(w, u) - 0.14, y - grade(w, u) + 0.14, 0.136, c)
}
function webster(s: House) {
  const { w, ring, base, parts } = s,
    brick = 0x9d5744,
    t = 0xdccab4
  const side = new Wall(w.b, ...ring[3], ...ring[0])
  const front = cuts(w, 86.85, brick, [[0.98, 3.49, 1.24]])
  const gar = cuts(side, 83.52, brick, [[4.1, 7.4, 0.52]])
  shell(w.b, parts, [ring[0], ...front.path, ring[1], ring[2], ring[3], ...gar.path], base, 83.52, brick)
  shell(w.b, parts, [ring[0], ...front.path, ...ring.slice(1)], 83.52, 86.85, brick)
  upper(s, 86.85, brick)
  const door = front.walls[0]
  portalSteps(door, 83.19, 4.18, s.near, s.access, [], 0xd6c5ae)
  entry(door, iron, 0x282629, 2, 83.19, 3.19)
  archway(w, 2.235, 85.59, 1.255, t)
  for (const u of [0.76, 3.7]) block(s, w, u, 1.49, 0.33, 3.01, base, 82.13, brick)
  planter(s, 3.88, 12.64, 1.94, 0.52, brick)
  if (s.near)
    for (let x = 4.26; x < 12.5; x += 0.85) w.b.solid('crown', 0x556331, ...w.pt(x, 83.28, 0.74), 1.26, 1.91, 1.18)
  // The low rear platform has its own vehicle door on the downhill side.
  const apron = new Wall(w.b, -2043.5, -549, -2043.5, -539.7)
  const deck = cuts(apron, 83.23, brick, [[5.36, 9.14, 0.55]])
  shell(
    w.b,
    parts,
    [[-2043.5, -549], ...deck.path, ring[3], ring[2], [-2029.72, -539.7], [-2029.75, -549]],
    base,
    83.74,
    brick,
  )
  for (const f of [gar.walls[0], deck.walls[0]]) motor(f, t, 0xdbc9ad, 2.33)
  block(s, w, 8.21, -15.21, 5.65, 6.12, s.top, 115, 0x8f786c)
  for (const f of [w, side]) {
    for (const y of [83.19, 89.63, 90.01, 108.56, 111.1, 111.55]) band(f, y, t, 0.22, y > 110 ? 0.77 : 0.39)
    if (!s.near) continue
    // Continue the masonry down both street faces, leaving the arch and
    // downhill garage recesses open. Use a common course height across cuts.
    const [a, b, lintel] = f === w ? [0.98, 3.49, 86.85] : [4.1, 7.4, 83.52]
    for (const [l, r, bottom] of [
      [0, a, base],
      [a, b, lintel],
      [b, f.len, base],
    ]) {
      f.face('brick', 0xffece0, l, bottom, r - l, s.top - bottom, 0.016, [
        l / 1.8,
        (bottom - base) / 1.8,
        r / 1.8,
        (s.top - base) / 1.8,
      ])
    }
    for (let j = 0; j < 8; j++) {
      const y = 87.11 + 3.03 * j
      if (f === w)
        for (const x of [2.24, 6.58, 10.72]) pane(f, x, y, x === 6.58 ? 1.09 : 2.04, 1.62, t, x === 6.58 ? 1 : 2)
      else for (let i = 0; i < 8; i++) pane(f, 2.78 + i * 3.46, y, 1.23, 1.64, t)
    }
  }
  if (!s.near) return
  for (const x of [6.58, 10.72]) archedPane(w, x, 83.65)
  for (const x of [2.78, 6.24, 9.7, 13.16, 16.62, 20.08]) pane(side, x, 83.78, 1.36, 1.89, t)
  for (const x of [23.54, 27]) archedPane(side, x, 83.65)
  for (const x of [10.91, 14.23, 16.45, 18.68]) pane(side, x, 81.71, 1.19, 1.08, t, 2)
  side.ledge(brick, 5.31, 100.62, 1.68, 21.3, 0.64, 0.26)
}
function archedPane(w: Wall, u: number, y: number) {
  arch(w, u, y, 0.99, 1.78, 0.88, 0.061, white, glass)
  const f = panel(w, u - 0.98, u + 0.98, 0.069)
  grid(f, 0.98, y, 1.96, 1.78, white, glass, 3, 2)
  for (const t of [-0.64, 0, 0.64])
    w.b.rod(white, w.pt(u, y + 1.8, 0.13), w.pt(u + t, y + 2.61 - Math.abs(t) * 0.33, 0.13), 0.04)
}
function ivory(s: House) {
  const { w } = s,
    c = 0xe7dbc9
  const [a, door, b] = lower(s, 85.27, c, [
    [0.85, 3.99, 0.57],
    [6.39, 8.91, 1.54],
    [11.31, 14.45, 0.57],
  ])
  upper(s, 85.27, c)
  for (const f of [a, b]) motor(f, white, 0xe3dbcb, 2.44)
  entry(door, 0x6c6050, 0x312d2c, 2, grade(door), 2.88)
  archway(w, 7.65, 84.02, 1.26, white)
  for (const u of [4.5, 5.62, 9.68, 10.8]) pier(w, u, 0.08, 81.59, 3.71, 0.21, white)
  for (const u of [5.11, 10.19]) planter(s, u - 1.06, u + 1.06, 1.55, 0.45, 0x85815f)
  if (s.near) for (const x of [0.43, 14.87]) shrub(w, x, 0.61, 2.18)
  for (const y of [85.37, 88.48, 103.88, 104.72, 105.41]) band(w, y, white, 0.21, y > 104 ? 0.94 : 0.31)
  for (const x of [2.39, 12.91]) {
    const faces = bay(
      w,
      [
        [x - 2.23, 0],
        [x - 1.21, 0.57],
        [x + 1.21, 0.57],
        [x + 2.23, 0],
      ],
      85.36,
      104.5,
      c,
      s.parts,
    )
    for (const f of faces) {
      for (const y of [85.4, 88.48, 104.38]) band(f, y, white, 0.21, 0.23)
      if (s.near)
        for (let j = 0; j < 6; j++)
          grid(f, f.len / 2, 85.78 + 3.09 * j, f.len * 0.78, 1.86, white, glass, f.len > 2 ? 3 : 2, 3)
    }
  }
  if (!s.near) return
  for (let j = 0; j < 6; j++) for (const u of [6.08, 9.22]) grid(w, u, 85.78 + 3.09 * j, 2.49, 1.83, white, glass, 5, 3)
  escape(w, 7.65, 85.43, 3.09, 6, 0xab9985, 1.24, 5.36)
}
function terrace(s: House) {
  const { w } = s,
    c = 0x979585
  const [garage] = lower(s, 84.71, c, [[7.27, 10.11, 1.51]])
  motor(garage, 0x453b31, 0x2f2b29, 2.68)
  const recess = cuts(w, 88.13, c, [[7.33, 10.12, 1.22]])
  shell(w.b, s.parts, [s.ring[0], ...recess.path, ...s.ring.slice(1)], 84.71, 88.13, c)
  upper(s, 88.13, c)
  entry(recess.walls[0], 0x775340, 0x45291e, 2, 84.76, 2.73)
  // The driveway remains below the raised porch. The separate west
  // stair disappears behind the planted terrace in the street views.
  const stairs = panel(w, -1.41, 0.07, 0.01)
  portalSteps(stairs, 83.33, 6.15, s.near, s.access, [0.09, 1.39])
  block(s, w, -0.68, -0.11, 1.49, 0.22, s.base, 84.41, 0x45482c)
  planter(s, 0.08, 7.23, 6.19, 1.09, 0x9b9688)
  if (s.near) {
    for (let j = 0; j < 6; j++) w.b.solid('crown', 0x899137, ...w.pt(0.72 + j * 1.13, 83.22, 5.37), 1.41, 1.17, 1.6)
    w.ledge(0x5e4a3c, 6.56, 83.76, 0.85, 0.09, 2.23, 1.21)
    w.b.rod(iron, w.pt(6.56, 84.19, 3.43), w.pt(6.56, 85.65, 0.14), 0.06)
  }
  for (let j = 0; j < 10; j++) w.ledge(0x836554, 6.66, 84.67 - j * 0.145, 0.99, 0.18, 0.36, j * 0.319 + 0.15)
  for (const x of [7.32, 10.08]) pier(w, x, 0.09, 84.67, 3.55, 0.19, white)
  railing(w, 8.68, 84.75, 2.7, 0.1)
  grid(w, 8.65, 88.7, 2.32, 2.73, white, glass, 3, 2)
  for (const f of bow(w, s.parts, 4.02, 4.92, 84.14, 92.84, c, 5)) {
    for (const y of [84.17, 88.17, 92.25, 92.63]) band(f, y, white, 0.2, 0.22)
    for (const y of [84.77, 88.72]) pane(f, f.len / 2, y, f.len * 0.82, 2.67, white)
  }
  for (const y of [92.41, 92.72, 93.26]) band(w, y, white, 0.19, 0.55)
  grid(w, 4.04, 82.9, 1.14, 1.13, 0x7e776e, 0x746e66, 3, 3)
  hip(w, w.len, 18.4, s.top, 1.9, 0x58555a)
}
function westHouse(s: House) {
  small(s, 0xddd2b9, 0)
}
function midHouse(s: House) {
  small(s, 0xf0e7d7, 1)
}
function eastHouse(s: House) {
  small(s, 0xecd6b8, 2)
}
function small(s: House, c: number, style: number) {
  const { w } = s,
    west = style === 0,
    east = style === 2,
    trim = west ? white : style === 1 ? 0xa39c91 : 0xfff7e1
  const y = west ? 84.13 : east ? 83.74 : 83.94
  const [a, b] = lower(
    s,
    y,
    c,
    west
      ? [
          [0.75, 3.05, 1.25],
          [3.28, 6.54, 1.16],
        ]
      : [
          [0.32, 4.66, 0.58],
          [5.66, 7.51, 1.39],
        ],
  )
  const [door, g] = west ? [a, b] : [b, a]
  motor(g, west ? 0x352a25 : 0xb09b82, west ? 0x211f1e : east ? 0xcfb08b : 0xc2b2a0, 2.31)
  entry(door, 0x54483d, 0x282420, 1, grade(door), 2.36)
  if (east)
    for (let i = 0; i < 4; i++) arch(g, 0.68 + i * 0.99, grade(g) + 1.73, 0.36, 0.077, 0.21, 0.089, 0xb79879, 0x493b32)
  upper(s, y, c)
  for (const x of west ? [0.32, 3.17, 7.55] : [5.07, 7.83]) {
    block(s, w, x, 0.72, 0.62, 1.37, s.base, grade(w, x) + 0.43, 0x685747)
    if (s.near) {
      shrub(w, x, 0.75, 2.29)
      w.b.solid('crown', 0x35422c, ...w.pt(x, grade(w, x) + 1.32, 0.75), 0.98, 1.97, 1.5)
      if (west && x > 6)
        for (let j = 0; j < 12; j++)
          w.b.solid(
            'crown',
            0xe9dbc6,
            ...w.pt(x + 0.55 * Math.sin(j), grade(w, x) + 1.53 + 0.57 * Math.cos(j), 1.23),
            0.34,
            0.36,
            0.34,
          )
    }
  }
  const m = style === 1 ? 6 : 2.05
  const faces = bay(
    w,
    [
      [m - 1.99, 0],
      [m - 1.1, 0.74],
      [m + 1.1, 0.74],
      [m + 1.99, 0],
    ],
    y,
    s.top,
    c,
    s.parts,
  )
  for (const f of faces) {
    for (const z of [y, y + 2.99, s.top]) band(f, z, c, 0.16, 0.17)
    if (style === 1) band(f, s.top + 0.11, 0x403c39, 0.19, 0.27)
    for (const z of [y + 0.44, y + 3.44]) {
      const n = f.len > 1.7 ? 2 : 1
      for (let j = 0; j < n; j++)
        grid(
          f,
          ((j + 0.5) * f.len) / n,
          z,
          f.len / n - 0.093,
          2.22,
          trim,
          glass,
          east || style === 1 ? 3 : 1,
          east ? 6 : style === 1 ? 4 : 2,
        )
    }
  }
  const x = style === 1 ? 2 : 5.89
  for (const z of [y + 0.44, y + 3.44]) {
    if (east) for (const dx of [-1.1, 0, 1.1]) grid(w, x + dx, z, 0.96, 2.24, white, glass, 3, 6)
    else grid(w, x, z, 2.82, 2.19, trim, glass, west ? 3 : 2, 2)
  }
  if (!east) {
    railing(w, x, y + 0.28, 2.94, 0.23)
    hip(w, w.len, 3.23, s.top, west ? 1.45 : 1.02, 0x505052, true)
  } else band(w, s.top + 0.17, c, 0.66, 0.25)
  band(w, y, c, 0.21, 0.27)
  band(w, s.top, trim, 0.14, 0.27)
}
function green(s: House) {
  paired(s, 0x82928d, true)
}
function tan(s: House) {
  paired(s, 0x8c7f71, false)
}
function paired(s: House, c: number, green: boolean) {
  const { w } = s,
    mid = w.len / 2,
    t = green ? 0x626c68 : 0x685c52
  const y = green ? 83.44 : 83.29
  const [a, door, b] = lower(s, y, t, [
    [0.65, 4.38, 0.57],
    [mid - 1.45, mid + 1.45, 1.28],
    [w.len - 4.38, w.len - 0.65, 0.57],
  ])
  // A narrow service door shares the western recess with the green shutter.
  if (green) {
    entry(panel(a, 0, 0.87, 0), 0x85908c, 0x616d68)
    motor(panel(a, 0.87, a.len, 0), 0x54605c, 0x717d76, 2.42)
    motor(b, 0x54605c, 0x717d76, 2.42)
  } else {
    for (const f of [a, b]) motor(f, t, 0x63574f, 2.42)
  }
  entry(door, 0xa49e94, 0x362f2e, 2, grade(door), 2.54)
  if (s.near && green) {
    for (const u of [0.24, 1.53]) {
      door.face('flat', 0xbcbab2, u, grade(door) + 0.38, 1.13, 1.98, 0.083)
      door.face('flat', 0x617579, u + 0.07, grade(door) + 0.45, 0.99, 1.84, 0.091)
    }
  }
  upper(s, y, c)
  for (const u of [mid - 1.84, mid + 1.84]) {
    block(s, w, u, 1.12, 1.14, 1.07, s.base, grade(w, u) + 0.5, 0x978069)
    if (s.near)
      for (let j = 0; j < 6; j++)
        w.b.solid(
          'crown',
          green ? 0xa34934 : 0x3a472c,
          ...w.pt(u + 0.41 * Math.cos(j), grade(w, u) + 1.32, 0.98 + 0.41 * Math.sin(j)),
          0.58,
          1.74,
          0.51,
        )
  }
  for (const x of [2.32, w.len - 2.32]) {
    const faces = bay(
      w,
      [
        [x - 2.28, 0],
        [x - 0.91, 0.49],
        [x + 0.91, 0.49],
        [x + 2.28, 0],
      ],
      y,
      s.top,
      c,
      s.parts,
    )
    for (const [i, f] of faces.entries()) {
      for (let j = 0; j < 3; j++) grid(f, f.len / 2, y + 0.35 + 2.86 * j, f.len - 0.055, 1.98, white, glass, 2, 2)
      for (const z of [y, y + 2.8, y + 5.68, s.top]) band(f, z, c, 0.18, 0.18)
      f.ledge(c, f.len / 2, s.top + 0.43, f.len, i === 1 ? 1.44 : 1.09, 0.15, 0.02)
      band(f, s.top + (i === 1 ? 1.1 : 0.94), t, 0.12, 0.22)
    }
  }
  if (s.near) {
    for (let j = 0; j < 3; j++) grid(w, mid, y + 0.43 + 2.86 * j, 2.41, 1.87, t, glass, 3, 2)
    escape(w, mid, y + 0.17, 2.86, 3, green ? 0x475452 : 0x716259, 1.23, 2.66)
  }
}
function buchanan(s: House) {
  const { w, ring } = s,
    t = 0xf1e7d5,
    d = 0x54463e
  const [garage, lobby] = lower(s, 83.42, d, [
    [0.37, 6.09, 4.16],
    [12.17, 22.12, 7.48],
  ])
  const front: Point[] = [
    ring[0],
    point(w, 12.17, 0),
    point(w, 12.17, -6.57),
    point(w, 22.12, -6.57),
    point(w, 22.12, 0),
    ...ring.slice(1),
  ]
  upper(s, 83.42, t, front)
  block(s, w, 9.99, -17.09, 5.07, 5.86, s.top, 119.43, 0xb0a99c)
  grid(garage, garage.len / 2, grade(garage) - 0.21, garage.len, 3.12, iron, 0x202023)
  grid(lobby, 4.97, grade(lobby) - 0.22, 9.94, 3.29, d, glass, 8)
  entry(panel(lobby, 1.12, 3.83, 0.12), 0xc6bfb1, 0x303136, 2, grade(lobby), 2.78)
  for (const [u, r] of [
    [6.43, 11.95],
    [22.34, 33.91],
  ]) {
    planter(s, u, r, 2.45, 0.41, iron)
    if (s.near)
      for (let x = u + 0.41; x < r; x += 1.09)
        w.b.solid('crown', 0x475533, ...w.pt(x, grade(w, x) + 1.31, 0.64), 1.65, 1.31, 1.21)
  }
  // A short covered walk crosses the setback to the lobby. Keep the
  // vehicle bay and the paving to the east out from under the canopy.
  w.ledge(0x252827, 14.49, 82.79, 3.92, 0.54, 9.82, -2.72)
  for (const x of [12.7, 16.27]) {
    block(s, w, x, 1.42, 0.21, 0.21, s.base, 82.74, 0x252827)
    w.ledge(t, x, 80.48, 0.44, 0.84, 0.55, 1.42)
  }
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  const street = new Wall(w.b, ...ring[1], -1917.85, -541.2)
  motor(panel(street, 21.78, 26.4, 0.038), 0x443a35, 0x5b5049)
  for (const f of [w, side]) band(f, s.top, t, 0.42, 0.36)
  if (!s.near) return
  for (const [a, b, distance] of [
    [0, 6.03, 0],
    [12.17, 22.12, -6.57],
    [28.37, 34.28, 0],
  ]) {
    const f = panel(w, a, b, distance)
    for (let i = 0; i < 10; i++) {
      const y = 83.52 + i * 2.84
      grid(f, f.len / 2, y + 0.07, f.len - 0.04, 2.59, 0xbdb6aa, 0x5e6060, 6)
      f.ledge(t, f.len / 2, y, f.len, 0.19, 1.54, 0.72)
      for (const rise of [0.17, 0.99]) f.ledge(white, f.len / 2, y + rise, f.len, 0.052, 0.051, 1.41)
      for (let u = 0.06; u < f.len; u += 0.68) f.ledge(white, u, y + 0.56, 0.042, 0.88, 0.041, 1.41)
    }
  }
  for (const a of [6.1, 22.14]) {
    for (let x = 0; x <= 6; x += 1.5) w.ledge(0xdfd5c1, a + x, 97.72, 0.09, 28.77, 0.16, 0.041)
    for (let j = 0; j < 10; j++) grid(w, a + 3.06, 83.91 + j * 2.84, 2.3, 2.12, t, glass, 2, 2)
  }
  for (let j = 0; j < 10; j++) {
    const y = 83.86 + j * 2.84
    band(side, y, t, 0.072, 0.083)
    for (const u of [8.09, 9.58, 11.18, 18.2, 20.04, 21.56]) pane(side, u, y + 0.27, 1.13, 2, t, 2)
  }
  for (let x = 0; x < side.len; x += 1.47) side.ledge(0xe4daca, x, 97.72, 0.095, 28.74, 0.16, 0.052)
}
