import { Batch, Wall, contains, type Point, type V, type Building } from './geometry'
import { rim, top } from './waterfrontGeometry'
import type { Walker } from './physics'

// OSM ways 740486822 (floating dock), 314191288 (gangway), 1420095188
// (waiting shelter) and 258693343 (shipyard edge). Heights use 2023 USGS
// returns in the same vertical datum as the terrain.
const shore = 3.82,
  tide = 1.8,
  yard = 3.48
const apron: Point[] = [
  [642, -1566],
  [648, -1574],
  [676.5, -1548.95],
  [689, -1537],
  [681, -1526],
  [660, -1538],
]
const dock: Point[] = [
  [703.23, -1574.41],
  [686.88, -1556.19],
  [681.87, -1560.65],
  [698.22, -1578.87],
]
const wharf: Point[] = [
  [1743, 3595.05],
  [1758.73, 3596.03],
  [1759.3, 3598.77],
  [1775.85, 3600.27],
  [1776.15, 3597.55],
  [1784.99, 3598.33],
  [1782.92, 3618],
  [1782.5, 3625.5],
  [1743, 3625.5],
]
const start: Point = [675.48, -1548.57]
const end: Point = [687.07, -1560.97]
const dx = end[0] - start[0],
  dz = end[1] - start[1]
const length = Math.hypot(dx, dz)
const half = 1.14
function ramp(t: number, side: number, lift = 0): V {
  return [
    start[0] + t * dx - (side * dz) / length,
    shore + (tide - shore) * t + lift,
    start[1] + t * dz + (side * dx) / length,
  ]
}

function plan([x, , z]: V): Point {
  return [x, z]
}
export const workingOutlines = [
  apron,
  dock,
  wharf,
  [ramp(0, -half), ramp(0, half), ramp(1, half), ramp(1, -half)].map(plan),
]

export function workingHeight(x: number, z: number) {
  if (z >= 3595 && z <= 3626 && x >= 1743 && x <= 1785) return contains(wharf, x, z) ? yard : undefined
  if (z < -1579 || z > -1526 || x < 642 || x > 704) return
  if (contains(apron, x, z)) return shore
  const u = x - start[0],
    v = z - start[1]
  const t = (u * dx + v * dz) / (length * length)
  if (t >= 0 && t <= 1 && Math.abs(dx * v - dz * u) <= half * length) return ramp(t, 0)[1]
  if (contains(dock, x, z)) return tide
}

// Only these surfaces go in the physics ground mesh. The open water
// underneath is retained, including the gap on either side of the ramp.
export function workingDecks(b: Batch) {
  top(b, apron, shore, 0xbab2a4)
  top(b, dock, tide, 0x929190)
  top(b, wharf, yard, 0x9e978c)
  b.quad('flat', 0xa29d92, ramp(0, -half), ramp(0, half), ramp(1, half), ramp(1, -half))
}

function edge(b: Batch, p: Point[], y: number, depth: number) {
  rim(b, p, y - depth, y, 0x4a4640)
  for (let i = 0; i < p.length; i++) {
    const rail = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    if (b.at(...p[i]) > y - 0.3 && b.at(...p[(i + 1) % p.length]) > y - 0.3) continue
    const n = Math.ceil(rail.len / 5.5)
    for (let k = 0; k < n; k++) {
      const [x, , z] = rail.pt((k * rail.len) / n, 0)
      b.post(0x49403a, x, -1, z, y + 0.89, 0.45)
    }
  }
}

export function pierFittings(b: Batch, player: Walker) {
  edge(b, apron, shore, 0.58)
  edge(b, wharf, yard, 0.65)
  rim(b, dock, tide - 1.06, tide, 0x414847)
  const metal = 0x667277,
    white = 0xedece4
  const w = new Wall(b, ...start, ...end)
  for (const s of [-1, 1]) {
    const d = s * (half - 0.06)
    b.rod(metal, ramp(0, d, -0.14), ramp(1, d, -0.14), 0.28, 'matte', 'box')
    for (const h of [0.47, 0.99, 2.34]) b.rod(metal, ramp(0, d, h), ramp(1, d, h), 0.065)
    for (let j = 0; j <= 8; j++) {
      b.post(metal, ...ramp(j / 8, d), 2.36, 0.068)
      if (j < 8) b.rod(metal, ramp(j / 8, d, 0.1), ramp((j + 1) / 8, d, 0.94), 0.04)
    }
    player.box(...ramp(0.5, d, 0.46), w.len, shore - tide + 1, 0.07, w.yaw)
    b.quad('flat', white, ramp(0, s * 1.2, 2.34), ramp(0, 0, 2.55), ramp(1, 0, 2.55), ramp(1, s * 1.2, 2.34))
    const side = new Wall(b, ...dock[s === 1 ? 0 : 3], ...dock[s === 1 ? 1 : 2])
    for (let j = 0; j < 5; j++) {
      const [x, , z] = side.pt(1 + j * 5, 0)
      b.post(0x45494a, x, -1, z, 3.33, 0.38)
      b.post(white, x, 2.33, z, 0.12, 0.39)
    }
    side.ledge(0xe7c165, side.len / 2, tide + 0.012, side.len, 0.02, 0.16, s * 0.35)
  }
  const shade = new Wall(b, 644.77, -1568.27, 672.39, -1543.59)
  for (const s of [-1, 1]) {
    for (let j = 0; j <= 6; j++) {
      const u = (j * shade.len) / 6
      const [x, , z] = shade.pt(u, 0, s * 4.6)
      b.post(metal, x, shore - 0.15, z, 4.35, 0.2)
      player.box(x, 6, z, 0.2, 4.5, 0.2)
      b.rod(metal, shade.pt(u, 7.99, s * 4.95), shade.pt(u, 9.8), 0.16)
    }
    shade.ledge(white, shade.len / 2, 8.03, shade.len, 0.32, 0.18, s * 5)
    b.quad(
      'flat',
      0xd6d7d3,
      shade.pt(0, 8.14, s * 5),
      shade.pt(0, 9.94),
      shade.pt(shade.len, 9.94),
      shade.pt(shade.len, 8.14, s * 5),
    )
  }
}

// These two source footprints cover passages, so retain them as camera
// targets without applying apartment walls or rejecting pedestrian landings.
export function coveredPassage(id: string) {
  return id === '0165299' || id === '0130700'
}

const equipment = new Set(['0174029', '0174201', '0174265', '0174343', '0174419'])
const sheds = new Map([
  ['0052433', 7.95],
  ['0092841', 7.35],
  ['0168720', 6.02],
])
export function pierPlan(item: Building): Building[] | undefined {
  const { id } = item
  if (id === '0163987' || id === '0138827') return [] // level open apron in the scan
  if (id === '0164141') {
    // Two high returns with open ground between them, offset from the old strip.
    return [1768, 1778].map((x, i) => {
      const z = 3604.4 + i * 0.85
      return {
        ...item,
        p: [
          [x - 1.85, z - 2.2],
          [x + 1.85, z - 1.9],
          [x + 1.65, z + 2.2],
          [x - 2.05, z + 1.9],
        ],
        base: yard,
        top: i ? 7.25 : 7.5,
      }
    })
  }
  const height = sheds.get(id) ?? (equipment.has(id) ? 7 : undefined)
  if (height) return [{ ...item, base: yard, top: height }]
  if (id === '0014605') return [{ ...item, base: 2.35, top: 6.1 }]
}

export function pierBuilding(b: Batch, item: Building): Building[] | undefined {
  const { id, p, base, top: y } = item
  if (coveredPassage(id)) return []
  if (equipment.has(id)) {
    const x = (p[0][0] + p[2][0]) / 2,
      z = (p[0][1] + p[2][1]) / 2
    b.post(0xa1aaad, x, base, z, y - base, 2.17)
    for (const level of [base, base + 1.2, y - 0.2]) b.post(0x657377, x, level, z, 0.11, 2.25)
    b.post(0xd6dbd8, x, y - 0.09, z, 0.14, 2.2)
    b.post(0x626d6e, x, y + 0.05, z, 0.09, 0.57)
  } else if (id === '0014605') {
    // Two measured slopes. No land or solid building under the roof.
    const axis = new Wall(b, 1745.29, 3663.835, 1762.315, 3655.135)
    for (const d of [-7.15, 7.15]) {
      b.quad(
        'flat',
        0x918681,
        axis.pt(0, base, d),
        axis.pt(0, y),
        axis.pt(axis.len, y),
        axis.pt(axis.len, base, d),
      )
      for (let j = 0; j <= 6; j++) {
        const u = (axis.len * j) / 6
        b.post(0x4a403c, ...axis.pt(u, -1, d), base + 1, 0.24)
        b.rod(0x776961, axis.pt(u, base, d), axis.pt(u, y), 0.1)
      }
      axis.ledge(0x67574e, axis.len / 2, base, axis.len, 0.35, 0.25, d)
    }
    return []
  } else if (sheds.has(id) || id === '0164141') {
    rim(b, p, base - 0.22, y, 0xa0a19b)
    top(b, p, y, 0xd2d1c7)
    for (let j = 0; j < p.length; j++) {
      const wall = new Wall(b, ...p[j], ...p[(j + 1) % p.length])
      wall.ledge(0x636960, wall.len / 2, y, wall.len + 0.08, 0.17, 0.13)
      for (let u = 0; u < wall.len; u += 1.2) wall.ledge(0x858c86, u, (base + y) / 2, 0.062, y - base, 0.1)
      if (wall.len > 5.5) {
        const h = Math.min(3, y - base - 0.35)
        wall.ledge(0x505e64, wall.len / 2, base + h / 2, 3.4, h, 0.16)
        for (let k = 0.3; k < h; k += 0.3) wall.ledge(0x849091, wall.len / 2, base + k, 3.3, 0.04, 0.19)
      }
    }
  } else return
  return [item]
}
