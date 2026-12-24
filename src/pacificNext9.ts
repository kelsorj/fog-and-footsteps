// Pacific north side between Van Ness and Polk. Roof levels from 2023 USGS.
// Follow the city side walls and keep the upper projections above walking height.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, railing, ivory, iron, panel, point, shell, type Part } from './houseDetails'
import { sign } from './surveyDetails'
import { artwork } from './waterfrontGeometry'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type House = {
  w: Wall
  ring: Point[]
  parts: Part[]
  near: boolean
  base: number
  top: number
  access?: Access
  owned: MeshLambertMaterial[]
}
type Plan = [
  vertices: number,
  firstX: number,
  west: number,
  east: number,
  front: number,
  roof: number,
  build: (s: House) => void,
]
const plans: Record<string, Plan> = {
  '0003028': [35, -1123.02, 21, 34, -509.62, 61.7, harris],
  '0004269': [6, -1123.17, 0, 1, -509.66, 61.64, parapet],
  '0012393': [4, -1092.82, 2, 3, -509.64, 63.15, double],
  '0004212': [6, -1069.34, 4, 5, -509.56, 61.44, court],
  '0018637': [8, -1061.46, 6, 7, -509.33, 62.45, whiteHouse],
  '0025873': [13, -1053.97, 11, 12, -509.88, 60.48, star],
  '0015679': [19, -1053.9, 5, 17, -509.56, 59.67, cheese],
}
export function pacificNext9Site(id: string) {
  return Object.hasOwn(plans, id)
}
export function pacificNext9(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!pacificNext9Site(lot.id)) return
  const [n, x, west, east, z, top, build] = plans[lot.id],
    p = lot.p
  if (p.length !== n || p[0][0] !== x) return
  const left: Point = [p[west][0], z],
    right: Point = [p[east][0], z]
  // On the two corners the tile follows awnings over the sidewalk.
  // At Harris’s, ground returns cluster around x −1154.87 and the
  // diagonal cornice meets Pacific near x −1152.05. Keep the original
  // west datum for the surveyed locations of the Pacific openings.
  const ring: Point[] =
    lot.id === '0003028'
      ? [[-1152.05, z], right, p[0], [-1154.87, p[1][1]], [-1154.87, -512.44]]
      : [left, right, ...p.slice(east + 1), ...p.slice(0, west)]
  const parts: Part[] = []
  build({ w: new Wall(b, ...left, ...right), ring, parts, near, top, base: lot.base - 2, access, owned })
  return recordProfile(lot, parts)
}
const white = 0xf2eee5,
  dark = 0x272529,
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
function masonry(w: Wall, u: number, end: number, y: number, top: number, c: number) {
  w.face('flat', c, u, y, end - u, top - y, 0.012)
  // Fine horizontal joints on the light buff and russet facades.
  for (let j = Math.ceil(Math.max(y, grade(w, (u + end) / 2) - 0.48) / 0.093); j * 0.093 < top - 0.01; j++)
    w.face('flat', 0x745849, u, j * 0.093, end - u, 0.011, 0.021)
}
function grid(
  w: Wall,
  x: number,
  y: number,
  width: number,
  h: number,
  trim: number,
  c: number,
  cols = 1,
  rows = 1,
) {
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
function canopy(w: Wall, y: number, c: number, d: number, h: number) {
  const at = (u: number, i: number) =>
    w.pt(u, y + 0.18 + h * Math.sin((i * Math.PI) / 12), d * Math.cos((i * Math.PI) / 12))
  for (let i = 0; i < 6; i++) {
    const a = at(0, i),
      b = at(w.len, i),
      p = at(w.len, i + 1),
      q = at(0, i + 1)
    w.b.quad('flat', c, a, b, p, q)
    w.b.triangle('flat', c, w.pt(0, y + 0.18, 0), a, q)
    w.b.triangle('flat', c, w.pt(w.len, y + 0.18, 0), p, b)
  }
  band(w, y + 0.085, c, 0.19, d + 0.01)
}

function harris(s: House) {
  const { w, ring, near, owned } = s,
    brown = 0x49342e,
    cream = 0xd3b995,
    green = 0x103f31
  const [lobby, service, exit] = lower(s, 56.94, cream, [
    [9.61, 12.22, 0.4],
    [17.89, 20.05, 0.39],
    [28.3, 29.82, 0.32],
  ])
  upper(s, 56.94, cream)
  const side = new Wall(w.b, ...ring[3], ...ring[4]),
    bevel = new Wall(w.b, ...ring[4], ...ring[0])
  const cap = (f: Wall) => {
    band(f, 60.66, 0x796554, 0.29, 0.39)
    band(f, 60.94, cream, 0.16, 0.49)
    band(f, 61.63, brown, 0.09, 0.16)
  }
  const start = ring[0][0] - w.x
  for (const f of [panel(w, start, w.len, 0), side, bevel]) cap(f)
  const base = (f: Wall, l: number, r: number) => {
    f.face('flat', brown, l, s.base, r - l, 54.83 - s.base, 0.018)
    f.ledge(brown, (l + r) / 2, 54.89, r - l, 0.14, 0.11, 0.046)
  }
  for (const [l, r] of [
    [start, 9.61],
    [12.22, 17.89],
    [20.05, 28.3],
    [29.82, w.len],
  ])
    base(w, l, r)
  base(side, 0, side.len)
  base(bevel, 0, 2.03)
  const trim = (f: Wall, x: number, width: number) => {
    for (const a of [-1, 1]) f.ledge(brown, x + (a * width) / 2, 57.25, 0.095, 4.6, 0.08, 0.04)
    for (const y of [58.97, 59.54]) f.ledge(brown, x, y, width, 0.09, 0.12, 0.06)
    f.ledge(brown, x, 59.25, 0.28, 0.14, 0.12, 0.05)
  }
  const hood = (f: Wall, x: number, blind = false) => {
    trim(f, x, 3.18)
    if (!blind) {
      grid(f, x, 54.93, 3.06, 3.35, brown, 0x4a4038, 3, 3)
      if (near)
        for (let i = 0; i < 31; i++) f.face('flat', 0x9b8770, x - 1.46 + i * 0.095, 55.34, 0.067, 1.49, 0.08)
    }
    const l = x - 1.59,
      r = x + 1.59
    f.b.quad('flat', green, f.pt(l, 57.12, 1.3), f.pt(r, 57.12, 1.3), f.pt(r, 58.89), f.pt(l, 58.89))
    f.ledge(green, x, 57, 3.18, 0.26, 0.08, 1.3)
    for (const a of [l, r]) f.b.triangle('flat', green, f.pt(a, 58.89), f.pt(a, 57.08), f.pt(a, 57.08, 1.3))
  }
  hood(w, 4.83)
  hood(w, 15.1)
  for (const x of [6.38, 10.39, 14.16, 18.37, 22.41]) {
    hood(side, x, x < 11)
    if (near && x < 20) grid(side, x, 52.2 + 0.07 * x, 2.46, 1.04, brown, 0x241e1a, 4)
  }
  grid(side, 2.43, 55.08, 3.17, 3.68, brown, dark, 4, 2)
  grid(side, 2.43, 51.14, 3.09, 3.01, dark, 0x342a27, 3)
  trim(w, 7.97, 1.86)
  trim(w, 10.92, 3.2)
  trim(w, 18.97, 2.49)
  trim(w, 29.06, 3.26)
  for (const [f, x] of [
    [service, 18.97],
    [exit, 29.06],
  ] as const) {
    grid(f, f.len / 2, grade(f) - 0.25, f.len, 3.39, brown, 0x3e2b26, 2)
    grid(w, x, 57.08, x > 25 ? 3 : 2.2, 1.52, brown, 0x312929, 3)
  }
  entry(lobby, 0x9d603a, 0x362824, 2, 53.95, 2.94)
  for (const x of [0.23, 2.37]) lobby.ledge(brown, x, 55.42, 0.42, 2.98, 0.09, 0.11)
  // The entrance is on the Pacific half of the diagonal. The framed
  // menu occupies the Van Ness half in Mapillary 1455003768322701.
  const angled = panel(bevel, 2.03, 3.83, 0)
  entry(angled, brown, 0x37312c, 1, 54.07, 2.73)
  grid(angled, 0.9, 55.04, 1.49, 1.54, brown, glass)
  grid(bevel, 1.34, 55.02, 0.97, 1.43, brown, 0xc9c4ad)
  bevel.ledge(brown, bevel.len / 2, 57.46, bevel.len, 0.15, 0.67, 0.29)
  canopy(angled, 56.76, green, 1.18, 0.66)
  sign(bevel, owned, 'Harris’', '#ffdd90', bevel.len / 2, 58.11, 4.7, 0.99)
  // The long entrance tunnel is supported at its outer corners, clear of the through walk.
  const arc = (i: number, d: number) =>
    w.pt(10.92 + 1.48 * Math.cos((i * Math.PI) / 14), 56.57 + 1.27 * Math.sin((i * Math.PI) / 14), d)
  for (let i = 0; i < 14; i++) {
    w.b.quad('flat', green, arc(i, 0), arc(i, 3.74), arc(i + 1, 3.74), arc(i + 1, 0))
    w.b.triangle('flat', green, w.pt(10.92, 56.57, 3.74), arc(i, 3.74), arc(i + 1, 3.74))
  }
  for (const x of [9.48, 12.36]) {
    w.ledge(0xad874d, x, 55.19, 0.05, 2.9, 0.05, 3.69)
    w.ledge(green, x, 56.52, 0.07, 0.19, 3.75, 1.87)
  }
  sign(w, owned, 'Harris’', '#f4e2ac', 10.92, 56.64, 4.38, 0.75, 3.75)
  if (!near) return
  const carpet = (u: number, d: number) => w.pt(u, w.b.at(...point(w, u, d)) + 0.018, d)
  for (let i = 0; i < 8; i++) {
    const d = i * 0.52 - 0.32
    w.b.quad(
      'flat',
      0xa34b32,
      carpet(9.55, d),
      carpet(9.55, d + 0.52),
      carpet(12.29, d + 0.52),
      carpet(12.29, d),
    )
  }
  bevel.ledge(iron, 1.99, 63, 0.05, 3.67, 0.05, -0.31)
  for (let i = 0; i < 9; i++)
    bevel.face('flat', i % 2 ? ivory : 0xac3439, 1.99, 63.82 + i * 0.096, 1.38, 0.097, -0.31)
  bevel.face('flat', 0x24355e, 1.99, 64.2, 0.59, 0.49, -0.30)
}

function parapet(s: House) {
  const { w, near } = s,
    gray = 0x777977,
    shade = 0x535557
  const [garage] = lower(s, 56.08, gray, [[17.89, 21.03, 0.24]])
  upper(s, 56.08, gray)
  shell(
    w.b,
    s.parts,
    [
      [-1117, -516],
      [-1108, -516],
      [-1108, -530],
      [-1117, -530],
    ],
    s.top,
    64.18,
    shade,
  )
  grid(garage, garage.len / 2, 53.08, garage.len, 3.02, shade, 0x69696a, 1, 5)
  for (const x of [3.72, 10.68, 17.64]) {
    arch(w, x, 57.32, 3.22, 1.81, 0.49, 0.048, shade, 0x302e30)
    for (const d of [-1.06, 1.06]) w.ledge(gray, x + d, 58.49, 0.22, 2.35, 0.16, 0.09)
    if (near) for (const y of [58, 58.6, 59.18]) w.ledge(0x8e8884, x, y, 6.24, 0.037, 0.038, 0.09)
    w.ledge(0xaca69f, x, 57.34, 6.37, 0.14, 0.18, 0.09)
    w.ledge(gray, x, 61.78, 2.28, 0.41, 0.3, -0.12)
    w.ledge(shade, x, 62.01, 2.38, 0.07, 0.34, -0.12)
  }
  band(w, 60.23, shade, 0.23, 0.38)
  band(w, 61.61, shade, 0.095, 0.18)
  for (const x of [0.32, 7.2, 14.16, 21.27]) {
    w.ledge(gray, x, 56.77, 0.32, 7.32, 0.25, 0.105)
    for (const h of [59.9, 60.1, 60.3]) w.ledge(shade, x, h, 0.43, 0.095, 0.38, 0.19)
  }
  grid(w, 5.67, 54, 1.31, 1.92, shade, dark, 1, 3)
  grid(w, 10.66, 54, 6.12, 1.94, shade, 0x302828, 4, 4)
  grid(w, 15.12, 54, 1.27, 1.92, shade, dark, 1, 3)
  w.face('flat', 0x646465, 0.57, 53.39, 4.31, 2.98, 0.04)
  for (let i = 0; i < 24; i++) {
    const rim = (j: number) =>
      w.pt(10.68 + 0.77 * Math.cos((j * Math.PI) / 12), 61.15 + 0.55 * Math.sin((j * Math.PI) / 12), 0.31)
    w.b.triangle('flat', 0xf0d340, w.pt(10.68, 61.15, 0.31), rim(i), rim(i + 1))
  }
  if (!near) return
  w.ledge(0x999b98, 18.79, 57.15, 4.63, 0.1, 0.99, 0.51)
  railing(w, 18.79, 57.2, 4.61, 0.99, 0x999b98)
  for (const x of [20.32, 20.95]) w.ledge(0x999b98, x, 60.04, 0.049, 5.88, 0.054, 1.08)
  for (let i = 0; i < 20; i++) w.ledge(0x999b98, 20.64, 57.37 + 0.29 * i, 0.67, 0.04, 0.04, 1.08)
}

function double(s: House) {
  const { w, ring, near } = s,
    brick = 0xad785d,
    stone = 0xb68e78
  const doors = lower(s, 57.78, brick, [
    [0.68, 4.12, 0.36],
    [4.99, 8.43, 0.36],
  ])
  upper(s, 57.78, brick)
  shell(w.b, s.parts, [[-1101.85, -534], [-1092.79, -534], ring[2], ring[3]], s.top, 66.06, brick)
  if (near) masonry(w, 0, w.len, 58.65, 63.15, brick)
  for (const [j, f] of doors.entries()) {
    entry(f, 0x201f21, 0x292829, 2, 53.25, 3.39)
    grid(f, f.len / 2, 56.74, f.len, 0.93, 0x1f1a19, 0x242928)
    for (const u of [0.51, 1.24, 2.2, 2.93]) grid(f, u, 53.8, 0.6, 2.51, 0x28221e, 0x171617, 1, 3)
    grid(w, j ? 6.54 : 2.54, 59.47, 1.04, 1.72, 0x513531, 0x302e31, 1, 2)
  }
  for (const x of [0.36, 4.55, 8.78]) {
    w.ledge(stone, x, 55.42, 0.67, 4.83, 0.27, 0.125)
    for (const y of [53.64, 57.39, 57.65]) w.ledge(0xc6a187, x, y, 0.81, 0.16, 0.43, 0.22)
    w.ledge(0x473631, x, 55.42, 0.18, 0.56, 0.27, 0.35)
    w.ledge(ivory, x, 55.49, 0.125, 0.33, 0.15, 0.45)
    if (near) for (const d of [-0.22, 0, 0.22]) w.ledge(0x9c7966, x + d, 55.52, 0.058, 3.42, 0.07, 0.28)
  }
  grid(w, 4.55, 59.82, 0.34, 0.94, 0x774f41, 0x342a28)
  for (const y of [57.85, 58.07, 58.67, 58.83]) band(w, y, stone, 0.13, 0.23)
  w.b.quad(
    'flat',
    0x683c2b,
    w.pt(0, 62.47, 0.81),
    w.pt(w.len, 62.47, 0.81),
    w.pt(w.len, 63.21),
    w.pt(0, 63.21),
  )
  band(w, 62.45, 0x442e29, 0.12, 0.84)
  if (near)
    for (let i = 0.12; i < w.len; i += 0.27) w.b.rod(0x82412e, w.pt(i, 62.49, 0.83), w.pt(i, 63.23), 0.065)
}

// 1630. The floor remains visible in the 2023 returns for 17 m behind the
// bridge. Leave both the opening and the centre of the court clear.
function court(s: House) {
  const { w, parts, base, top, ring, near } = s,
    b = w.b
  const c = 0xe0d0b8,
    left = -1084.45,
    right = -1076.25,
    l = left - w.x,
    r = right - w.x
  shell(b, parts, [ring[0], [left, w.z], [left, -535], [-1092.79, -535]], base, top, c)
  shell(b, parts, [[right, w.z], ring[1], [-1069.33, -535], [right, -535]], base, top, c)
  shell(b, parts, [[-1092.79, -535], [-1069.33, -535], ...ring.slice(2)], base, top, c)
  const bridge: Point[] = [
    [left, w.z - 1.47],
    [right, w.z - 1.47],
    [right, -517],
    [left, -517],
  ]
  shell(b, parts, bridge, 55.71, top, c)
  w.ledge(c, (l + r) / 2, 55.78, r - l, 0.14, 7.44, -3.72)
  // Match asphalt in the court to the height of the surveyed drive.
  b.box(0x777574, -1080.35, 52.95, -524.5, 8.2, 0.22, 21)
  if (s.access) s.access.colliders.push(s.access.walker.box(-1080.35, 52.95, -524.5, 8.2, 0.22, 21))
  const back = panel(w, l, r, -1.47)
  for (const y of [55.74, 58.45]) {
    w.ledge(c, (l + r) / 2, y + 0.5, r - l, 1.01, 1.74, -0.61)
    w.ledge(ivory, (l + r) / 2, y + 1, r - l, 0.095, 0.32, 0.14)
    for (const x of [1.08, 3.1, 5.13, 7.14]) grid(back, x, y + 0.32, 1.82, 1.95, 0x8d7f69, dark, 3, 2)
  }
  for (const x of [l + 1.94, r - 1.94]) {
    b.rod(ivory, w.pt(x, 56.74, 0.02), w.pt(x, 61.21, 0.02), 0.41, 'matte', 'post')
    for (const y of [58.29, 61.06]) w.ledge(ivory, x, y, 0.54, 0.16, 0.54, 0.005)
  }
  w.ledge(c, (l + r) / 2, 61.21, r - l, 0.45, 1.63, -0.66)
  for (const [a, d, x] of [
    [0, l, 3.13],
    [r, w.len, 20.94],
  ]) {
    // The divided low strip ends before the number on the west pier.
    const edge = a === 0 ? l - 1.59 : r + 1.59
    const end = a === 0 ? a : d
    grid(w, (edge + end) / 2, 54.96, Math.abs(edge - end) - 0.13, 0.81, white, 0x403e3f, 6)
    if (near)
      for (let i = 0; i < 18; i++) {
        const y = 53.47 + i * 0.43
        if (y < 54.89 || y > 55.8) w.face('flat', 0x958879, a, y, d - a, 0.026, 0.024)
      }
    arch(w, x, 56.38, 1.03, 3.24, 0.99, 0.064, white, c)
    w.ledge(white, x, 56.33, 2.32, 0.145, 0.25, 0.12)
    const u = a === 0 ? l - 1.09 : r + 1.09
    for (const y of [56.86, 59.43]) {
      grid(w, u, y, 1.57, 1.61, white, 0x454041)
      w.ledge(white, u, y, 1.69, 0.13, 0.23, 0.12)
    }
  }
  sign(w, s.owned, '1630', '#4b3b35', l - 0.69, 55.35, 4.08, 0.47)
  const peak = w.pt((l + r) / 2, 62.78, 0.09)
  b.triangle('flat', c, w.pt(l, 61.41, 0.09), w.pt(r, 61.41, 0.09), peak)
  for (const x of [l, r]) b.rod(ivory, w.pt(x, 61.48, 0.14), peak, 0.17, 'matte', 'box')
  band(w, 61.43, ivory, 0.16, 0.37)
  if (!near) return
  for (const u of [l - 0.98, r + 0.98]) w.ledge(white, u, 56.16, 0.12, 0.62, 0.22, 0.19)
  for (const [a, d] of [
    [0, l],
    [r, w.len],
  ])
    for (let x = a + 0.34; x < d; x += 1.77) w.ledge(c, x, 61.14, 0.2, 0.51, 0.25, 0.11)
  const bladeX = r + 1.42
  w.ledge(0xe1decb, bladeX, 58.65, 0.21, 3.53, 1.28, 0.95)
  for (const y of [57.08, 60.26]) w.ledge(iron, bladeX, y, 0.09, 0.08, 0.47, 0.2)
  for (const d of [-1, 1]) {
    const f = new Wall(
      b,
      ...point(w, bladeX + 0.12 * d, 0.95 + 0.63 * d),
      ...point(w, bladeX + 0.12 * d, 0.95 - 0.63 * d),
    )
    sign(f, s.owned, 'INN', '#588370', 0.63, 57.38, 5.3, 0.56, 0.02)
    for (const u of [0.34, 0.63, 0.92]) f.face('flat', 0x78a28c, u - 0.081, 58.24, 0.162, 1.94, 0.02)
  }
  // The inner sides seen through the opening are in deep shadow.
  for (const f of [new Wall(b, left, w.z, left, -517), new Wall(b, right, -517, right, w.z)])
    f.face('flat', 0x837568, 0, 52.8, f.len, 2.91, 0.012)
}

function whiteHouse(s: House) {
  const { w, ring, top, parts } = s
  const [garage, door] = lower(s, 55.51, white, [
    [1.03, 5.52, 0.58],
    [6.14, 7.29, 0.56],
  ])
  upper(s, 55.51, white, ring, 59.15)
  shell(
    w.b,
    parts,
    [ring[0], ring[1], [-1061.52, -529], [-1069.21, -529], ...ring.slice(4)],
    59.15,
    top,
    white,
  )
  grid(garage, garage.len / 2, 52.36, garage.len, 2.91, dark, 0x6f7a78, 4, 5)
  entry(door, 0xaaa79e, glass, 1, 52.59, 2.29)
  grid(door, door.len / 2, 54.89, door.len, 0.56, white, glass, 2)
  for (const y of [55.98, 59.26])
    for (const x of [2.11, 5.5]) {
      grid(w, x, y, 2.74, 1.99, 0xafa89d, 0x302f33, 4)
      w.ledge(ivory, x, y, 2.92, 0.098, 0.29, 0.14)
    }
  band(w, 62.43, ivory, 0.17, 0.58)
  band(w, 58.83, ivory, 0.11, 0.2)
  w.ledge(white, 3.24, 55.46, 5.89, 0.21, 0.59, 0.29)
  w.ledge(0xcac4b7, 6.52, 55.52, 1.81, 0.21, 1.03, 0.49)
  railing(w, 6.52, 55.63, 1.78, 0.96)
  if (s.near) for (let x = 0.35; x < w.len; x += 1.09) w.ledge(ivory, x, 62.25, 0.155, 0.25, 0.46, 0.22)
}

function star(s: House) {
  const { w, ring, owned } = s
  // The city ring cuts diagonally through the narrow west recess. Carry the
  // jamb back past the door before returning to the original service wall.
  ring.push([-1061.63, -510.14])
  const [side, main] = lower(s, 55.16, white, [
    [0.13, 0.92, 0.19],
    [2.06, 4.55, 0.19],
  ])
  upper(s, 55.16, white, ring, 56.46)
  shell(
    w.b,
    s.parts,
    [ring[0], ring[1], ...ring.slice(2, 6), [-1054.07, -530], [-1060.75, -530], ring.at(-2)!, ring.at(-1)!],
    56.46,
    s.top,
    white,
  )
  entry(side, 0x8d8174, 0x655c54, 1, 52.51, 2.54)
  entry(main, 0x847975, dark, 2, 52.48, 2.62)
  grid(w, 5.78, 52.21, 2.47, 2.98, 0x908885, 0x363334, 2)
  grid(w, 4.54, 55.2, 4.96, 4.13, 0x848587, 0x303339, 4, 2)
  sign(w, owned, '1610', '#afa498', 5.77, 53.63, 7.44, 0.95)
  band(w, 60.48, ivory, 0.1, 0.18)
  const x = 1.68
  w.ledge(dark, x, 57.61, 0.13, 2.05, 1.83, 1.21)
  for (const y of [56.66, 58.58]) w.ledge(iron, x, y, 0.085, 0.08, 0.62, 0.29)
  for (const d of [-1, 1]) {
    const blade = new Wall(
      w.b,
      ...point(w, x + 0.07 * d, 1.21 + 0.91 * d),
      ...point(w, x + 0.07 * d, 1.21 - 0.91 * d),
    )
    sign(blade, owned, 'star', '#f4f4ed', 0.91, 57.93, 5.36, 0.67, 0.01)
    sign(blade, owned, 'glass', '#f4f4ed', 0.91, 57.26, 5.35, 0.67, 0.01)
    sign(blade, owned, 'co.', '#f4f4ed', 0.91, 56.69, 4.93, 0.59, 0.01)
  }
}

// Approximate the colorful floral band at the north end of the Polk wall.
// Keep the underlying window opening and the signs independent of the paint.
function flowers(s: House, side: Wall) {
  if (!s.near || typeof document === 'undefined') return
  const key = artwork(side.b, 'pacific-polk-flowers', 768, 288, (g) => {
    const oval = (c: string, x: number, y: number, u: number, v: number, a = 0) => {
      g.fillStyle = c
      g.beginPath()
      g.ellipse(x, y, u, v, a, 0, Math.PI * 2)
      g.fill()
    }
    for (let i = 0; i < 36; i++)
      oval(i % 2 ? '#548348' : '#90aa50', i * 22, 245 - 37 * Math.sin(i * 1.4), 51, 23, i * 0.74)
    for (const [x, y, r, c] of [
      [67, 184, 40, '#e6b935'],
      [122, 222, 53, '#fff8ed'],
      [174, 146, 29, '#af4131'],
      [239, 201, 42, '#aacd67'],
      [309, 208, 56, '#f4bf18'],
      [386, 173, 48, '#fcf6de'],
      [452, 143, 49, '#db482b'],
      [503, 204, 47, '#efac16'],
      [575, 104, 55, '#c53c27'],
      [671, 145, 70, '#e95c42'],
      [705, 88, 43, '#f3c435'],
    ] as const) {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        oval(c, x + 0.65 * r * Math.cos(a), y + 0.65 * r * Math.sin(a), r * 0.42, r * 0.18, a)
      }
      oval(c === '#fff8ed' ? '#f4c531' : '#613219', x, y, r * 0.33, r * 0.33)
    }
  })
  s.owned.push(side.b.materials[key] as MeshLambertMaterial)
  side.face(key, 0xffffff, 5.41, 51.36, 8.12, 3.21, 0.026)
}

function cheese(s: House) {
  const { w, ring, owned } = s,
    blue = 0x164492,
    ink = '#fff9e6',
    gold = 0xe2bc72
  const a: Point = [-1040.55, w.z],
    d: Point = [-1038.5, -511.61]
  const corner = new Wall(w.b, ...a, ...d),
    side = new Wall(w.b, ...d, ...ring[2]),
    front = panel(w, 0, 13.42, 0)
  const west = cuts(w, 55.25, gold, [[0.32, 1.48, 0.43]])
  const main = cuts(corner, 55.25, gold, [[0.31, corner.len - 0.31, 0.59]])
  const outline = [ring[0], a, d, ...ring.slice(2)]
  shell(w.b, s.parts, [ring[0], ...west.path, a, ...main.path, d, ...ring.slice(2)], s.base, 55.25, gold)
  upper(s, 55.25, gold, outline)
  const gate = west.walls[0]
  grid(gate, gate.len / 2, 52.13, gate.len, 2.57, 0x9f7a4d, 0x503d29, 7, 2)
  entry(main.walls[0], 0x552e20, 0x352d25, 2, 52.21, 2.73)
  for (const f of [front, corner, side]) {
    band(f, 58.77, ivory, 0.13, 0.086)
    band(f, 59.65, white, 0.09, 0.12)
  }
  for (const [f, centers] of [
    [front, [3.43, 7.6, 11.8]],
    [side, [1.94, 5.12, 8.44, 11.89]],
  ] as const) {
    for (const x of centers) {
      grid(f, x, 56.32, 1.78, 1.78, 0xdbcaaf, 0x3b3736, 3)
      f.ledge(ivory, x, 56.34, 1.81, 0.086, 0.19, 0.09)
    }
    const l = f === front ? 1.59 : 0.27,
      r = f === front ? 12.71 : 5.41
    f.face('flat', 0x9d503a, l, 51.73, r - l, 1.69, 0.02)
    grid(f, (l + r) / 2, 53.04, r - l, 1.89, 0x938777, 0x3b3431, f === front ? 9 : 4, 2)
    f.ledge(blue, (l + r) / 2, 53.05, r - l, 0.32, 0.1, 0.06)
    canopy(panel(f, l, r, 0), 54.68, blue, 1.15, 0.66)
  }
  grid(side, 8.48, 53.24, 1.74, 1.44, gold, dark)
  flowers(s, side)
  for (const x of [3, 7, 11]) sign(front, owned, 'CHEESE PLUS', ink, x, 54.69, 2.45, 0.142, 1.17)
  // The round sign and the upright blade sit above the diagonal entrance.
  const c = corner.len / 2
  for (let i = 0; i < 16; i++) {
    const p = (j: number, y: number) =>
      corner.pt(c + 2.16 * Math.sin(((j - 8) * Math.PI) / 12), y, 1.98 * Math.cos(((j - 8) * Math.PI) / 12))
    w.b.quad('flat', blue, p(i, 55.04), p(i + 1, 55.04), p(i + 1, 55.94), p(i, 55.94))
    w.b.triangle('flat', ivory, p(i, 55.04), p(i + 1, 55.04), corner.pt(c, 55.04, -0.23))
    w.b.triangle('flat', blue, p(i, 55.94), p(i + 1, 55.94), corner.pt(c, 55.94, -0.23))
  }
  sign(corner, owned, 'CHEESE PLUS', ink, c, 55.21, 4.29, 0.51, 2)
  corner.ledge(0x1f3965, c, 57.56, 0.18, 3.72, 1.47, 0.97)
  for (const d of [-1, 1]) {
    const blade = new Wall(
      w.b,
      ...point(corner, c + 0.1 * d, 0.97 + 0.72 * d),
      ...point(corner, c + 0.1 * d, 0.97 - 0.72 * d),
    )
    sign(blade, owned, 'PLUS', ink, 0.72, 56.11, 3.99, 0.4, 0.01)
    if (!s.near || typeof document === 'undefined') continue
    const key = artwork(w.b, 'pacific-cheese-' + d, 128, 512, (g) => {
      g.fillStyle = ink
      g.textAlign = 'center'
      g.font = 'bold 76px Arial'
      for (let i = 0; i < 6; i++) g.fillText('CHEESE'[i], 64, 76 + i * 84)
    })
    owned.push(w.b.materials[key] as MeshLambertMaterial)
    blade.face(key, 0xffffff, 0.36, 56.52, 0.72, 2.75, 0.012)
  }
}
