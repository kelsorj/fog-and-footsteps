import type * as T from 'three'
import { Batch, Wall, random, type Elevation, type Finish, type Point, type V } from './geometry'
import type { Walker } from './physics'
import { trace } from './parkWater'
import park from './mclarenPark.json'

function paths(lines: number[][][]) {
  const p = new Path2D()
  for (const line of lines) p.addPath(trace(line as Point[]))
  return p
}
export const mclarenFloor = paths(park.floor)
export const mclarenTrees = park.trees as V[]
const fields: [Path2D, string, boolean?][] = [
  [paths(park.wood), '#51643a'],
  [paths(park.fairway), '#83a04e'],
  [paths(park.tee), '#a2b968'],
  [paths(park.green), '#a5c460'],
  [paths(park.bunker), '#dfce96'],
  [paths(park.parking), '#817e73'],
  [paths(park.play), '#c68d60'],
  [paths(park.bike), '#bb915a'],
  [paths(park.stage), '#b0a890'],
  [paths(park.seating), '#9c976e'],
  [paths(park.baseball), '#759856'],
  [paths(park.field), '#7b9663'],
  [paths(park.soccer), '#63974e', true],
  [paths(park.basketball), '#627878', true],
  [paths(park.tennis), '#497f83', true],
  [paths(park.pickleball), '#628c9b', true],
]
const service = paths(park.service), walks = paths(park.walk)
const trails = paths(park.trail), stairs = paths(park.steps)

// Home plate and direction down the first foul line for the larger diamonds.
// The two smaller dirt infields at Louis Sutter are mapped separately.
const infields = new Path2D()
for (const [x, z, start, radius] of [
  [-3234, 8377, 3.57, 36], [-3112, 8194, -1.15, 39], [-3167, 8007, 2, 26],
  [-2029, 8435, 0.92, 28], [-3317, 8129, 0.43, 36], [-3397, 8304, -1.14, 30],
]) {
  infields.moveTo(x, z)
  infields.arc(x, z, radius, start, start + Math.PI / 2)
  infields.closePath()
}
for (const p of park.baseball) {
  if (p[0][0] > -1700) infields.addPath(trace(p as Point[]))
}
const markings = new Path2D()
for (const [a, b, c, d] of park.soccer) {
  const side = (p: number[], q: number[]) => Math.hypot(q[0] - p[0], q[1] - p[1])
  const [u, v] = side(a, b) > side(a, d) ? [b, d] : [d, b]
  const r = Math.min(9.15, side(a, v) * 0.18)
  markings.moveTo((a[0] + u[0]) / 2, (a[1] + u[1]) / 2)
  markings.lineTo((c[0] + v[0]) / 2, (c[1] + v[1]) / 2)
  markings.moveTo((a[0] + c[0]) / 2 + r, (a[1] + c[1]) / 2)
  markings.arc((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, r, 0, Math.PI * 2)
}

export function paintMcLaren(
  g: CanvasRenderingContext2D, x: number, z: number, w: number, d: number, inset = false,
) {
  if (x > -1140 || x + w < -3520 || z > 8740 || z + d < 7220) return
  g.save()
  g.fillStyle = inset ? '#305847' : '#9d9e56'
  g.fill(mclarenFloor, 'evenodd')
  g.save()
  g.clip(mclarenFloor, 'evenodd')
  for (const [path, color, marked] of fields) {
    g.fillStyle = inset ? (marked ? '#437875' : '#26513d') : color
    g.fill(path)
    if (marked && !inset) {
      g.lineWidth = 0.23
      g.strokeStyle = '#eae6cf'
      g.stroke(path)
    }
  }
  if (!inset) {
    g.fillStyle = '#c19361'
    g.fill(infields)
    g.strokeStyle = '#eae6cf'
    g.lineWidth = 0.23
    g.stroke(markings)
    // Cast small pools of shade under each measured stand, even in city view.
    for (const [a, b, h] of mclarenTrees) {
      if (a < x - 13 || a > x + w + 13 || b < z - 13 || b > z + d + 13) continue
      const r = random(59 * a + b)
      const size = Math.min(12, 2.9 + 0.24 * h)
      g.fillStyle = '#233d2180'
      g.beginPath()
      g.ellipse(a, b, size, size * 0.78, r() * Math.PI, 0, 2 * Math.PI)
      g.fill()
      if (w !== 250) continue
      for (let i = 0; i < 19; i++) {
        g.fillStyle = i % 2 ? '#c898583d' : '#1b31134d'
        g.beginPath()
        g.ellipse(a + 10 * r() - 5, b + 10 * r() - 5, r() * 1.7, r() * 0.83, r() * 3, 0, 2 * Math.PI)
        g.fill()
      }
    }
  }
  g.restore()
  g.lineCap = g.lineJoin = 'round'
  function stroke(path: Path2D, width: number, color: string) {
    g.lineWidth = width
    g.strokeStyle = inset ? '#749887' : color
    g.stroke(path)
  }
  if (!inset) stroke(trails, 2.25, '#876b46')
  stroke(trails, inset ? 2 : 1.55, '#d1af7b')
  stroke(stairs, 2.1, '#b6a994')
  stroke(walks, 2.9, '#b9b39e')
  stroke(service, 4.4, '#858074')
  g.restore()
}

// Circular fits to the side walls in the 2023 USGS point cloud.
// The La Grande tank has two survey outlines, one for the projecting top.
const tanks = [
  { id: '0123879', x: -2509.52, z: 7343.26, radius: 4.32, top: 180.55, base: 153.45 },
  { id: '0002216', x: -2168.73, z: 7984.83, radius: 20.1, top: 142.4, base: 128.68 },
  { id: '0002217', x: -2138.75, z: 7947.91, radius: 20.1, top: 142.4, base: 128.68 },
].map(t => ({
  ...t,
  p: Array.from({ length: 24 }, (_, i): Point => [
    t.x + t.radius * Math.cos(i * Math.PI / 12),
    t.z + t.radius * Math.sin(i * Math.PI / 12),
  ]),
}))
export const tankPlans = new Map(tanks.map(t => [t.id, t]))
export function tankProxy(x: number, z: number) {
  return z > 7330 && z < 8000 && tanks.some(t => Math.abs(x - t.x) < 6 && Math.abs(z - t.z) < 6)
}

// The two Oxford Street half courts share a post. The 2023 returns put
// their backboards 2.6 m apart and the top edges at about 83.5 m.
function oxfordCourt(b: Batch, player: Walker) {
  const post = new Wall(b, -2020.94, 7456.69, -2021.05, 7455.7)
  const y = b.at(post.x, post.z)
  const steel = 0x5c6263
  post.ledge(steel, 0, y + 1.65, 0.16, 3.6, 0.16)
  player.box(post.x, y + 1.65, post.z, 0.16, 3.6, 0.16, post.yaw)
  for (const side of [-1, 1]) {
    const out = side * 1.3
    b.rod(steel, post.pt(0, y + 2.53), post.pt(0, y + 3.35, out), 0.12)
    post.ledge(steel, 0, y + 3.35, 0.12, 0.12, 1.3, out / 2)
    post.ledge(0xe6e7e3, 0, y + 3.49, 1.82, 1.15, 0.08, out)
    for (const s of [-1, 1]) {
      post.ledge(steel, s * 0.29, y + 3.27, 0.035, 0.44, 0.02, out + side * 0.045)
      post.ledge(steel, 0, y + 3.27 + s * 0.21, 0.61, 0.035, 0.02, out + side * 0.045)
    }
    const ring = (angle: number) =>
      post.pt(0.23 * Math.cos(angle), y + 3.05, out + side * (0.37 + 0.23 * Math.sin(angle)))
    post.ledge(0xb34b27, 0, y + 3.05, 0.13, 0.04, 0.17, out + side * 0.1)
    for (let i = 0; i < 16; i++) b.rod(0xb34b27, ring(i * Math.PI / 8), ring((i + 1) * Math.PI / 8), 0.032)
  }
}

export function buildMcLaren(scene: T.Scene, t: Elevation, finish: Finish, player: Walker) {
  const b = new Batch(t, finish)
  oxfordCourt(b, player)
  for (const { x, z, radius, base, top, p } of tanks) {
    const blue = radius < 5
    const wall = blue ? 0x39a6c7 : 0x91a498
    const roof = blue ? 0x61bdda : 0xa1afa6
    const rim = blue ? 0x276d87 : 0x68766a
    const y = blue ? 174.4 : 141.1
    const cylinder = (c: number, r: number, lo: number, hi: number) =>
      b.solid('wheel', c, x, (hi + lo) / 2, z, 2 * r, hi - lo, 2 * r)
    cylinder(wall, radius, base - 1.5, y)
    cylinder(0xaaa89d, radius + 0.32, base - 1.6, base + 0.36)
    for (let h = base + 2.5; h < y - 1; h += 2.6) cylinder(rim, radius + 0.025, h, h + 0.066)
    const edge = blue ? 5.55 : 20.35
    cylinder(rim, edge, y - 0.23, y)
    cylinder(roof, edge, y, y + 0.2)
    b.solid('ball', roof, x, y + 0.12, z, 2 * radius, blue ? 6.9 : 2.24, 2 * radius)
    if (blue) cylinder(rim, 0.86, 177.7, 178.9)
    for (let i = 0; i < 36; i++) {
      const a = i * Math.PI / 18
      const point = (theta: number, h: number): V =>
        [x + (edge - 0.18) * Math.cos(theta), h, z + (edge - 0.18) * Math.sin(theta)]
      if (blue) {
        b.rod(0xc1d9dc, point(a, y + 1.32), point(a + Math.PI / 18, y + 1.32), 0.065)
        if (!(i % 2)) b.rod(0xc1d9dc, point(a, y + 0.15), point(a, y + 1.32), 0.064)
      } else b.rod(0x849488, point(a, y + 0.2), [x, y + 1.3, z], 0.09)
    }
    player.wall(p, base - 2, top)
  }
  // Split the seating arc at the center aisle. Follow the hillside at each
  // bench so the stage, aisle and gaps between rows remain reachable.
  for (let i = 0; i < 9; i++) {
    const r = 10 + i * 1.85
    for (let j = -7; j < 7; j++) {
      if (j === -1 || j === 0) continue
      const a = 3.53 + (j + 0.5) * 0.107
      const x = -1950 + Math.cos(a) * r, z = 7723 + Math.sin(a) * r
      const y = t.at(x, z), len = r * 0.104
      b.box(0x91734d, x, y + 0.44, z, 0.5, 0.14, len, -a)
      b.box(0x999384, x, y + 0.08, z, 0.34, 0.59, len * 0.74, -a)
      player.box(x, y + 0.23, z, 0.5, 0.53, len, -a)
    }
  }
  b.build(scene)
}
