import type { Elevation, Point } from './geometry'

// Local metres east and south of the rotunda, in the game's rotated street grid.
// The two small detached end pylons each have their own DataSF building ID.
export const cx = -3222,
  cz = -1736,
  floor = 3.04,
  water = 2.08
export const palaceView: Point = [cx + 106, cz]
export function atPalace(x: number, z: number) {
  return x < cx + 125 && Math.abs(z - cz) < 113 && Math.hypot(x - cx - 62, z - cz) < 156
}
export const hall = '0000031'
export const palaceLots = new Map<string, Point>([
  ['0000986', [-3220.75, -1735.75]],
  ['0006456', [-3217.5, -1672]],
  ['0006360', [-3217.75, -1799.75]],
  ['0157252', [-3208.5, -1631]],
  ['0156555', [-3208.5, -1840.5]],
  [hall, [-3266.5, -1736]],
])

// The binary distant layer stores quantized box centers instead of IDs.
export function palaceProxy(x: number, z: number) {
  if (Math.abs(x - cx) > 50 || Math.abs(z - cz) > 110) return false
  for (const [a, b] of palaceLots.values()) if (Math.abs(x - a) < 1 && Math.abs(z - b) < 1) return true
  return false
}

// Smooth the approximate shoreline traced from the low shelf in relief.bin.
function smooth(points: Point[]) {
  const result: Point[] = []
  points.forEach(([x, z], i) => {
    const [u, v] = points[(i + 1) % points.length]
    result.push([(3 * x + u) / 4, (3 * z + v) / 4], [(x + 3 * u) / 4, (z + 3 * v) / 4])
  })
  return result
}
export const shore = smooth(
  smooth([
    [37, 0],
    [32, -14],
    [22, -25],
    [23, -38],
    [5, -41],
    [-11, -36],
    [-19, -43],
    [-10, -57],
    [14, -71],
    [37, -68],
    [42, -79],
    [42, -103],
    [56, -119],
    [76, -121],
    [94, -104],
    [101, -75],
    [98, -53],
    [106, -33],
    [99, -13],
    [100, 11],
    [105, 29],
    [99, 45],
    [96, 65],
    [99, 86],
    [88, 107],
    [68, 113],
    [48, 107],
    [41, 91],
    [43, 74],
    [31, 66],
    [13, 70],
    [-6, 60],
    [-20, 45],
    [-12, 38],
    [7, 42],
    [22, 38],
    [21, 27],
    [32, 18],
  ]),
)

function bankDistance(x: number, z: number) {
  let inside = false,
    d = Infinity
  for (let i = 0, j = shore.length - 1; i < shore.length; j = i++) {
    const [a, b] = shore[i],
      [u, v] = shore[j]
    if (b > z !== v > z && x < a + ((z - b) * (u - a)) / (v - b)) inside = !inside
    const t = Math.max(0, Math.min(1, ((x - a) * (u - a) + (z - b) * (v - b)) / ((u - a) ** 2 + (v - b) ** 2)))
    d = Math.min(d, (x - a - t * (u - a)) ** 2 + (z - b - t * (v - b)) ** 2)
  }
  return (inside ? -1 : 1) * Math.sqrt(d)
}

// Shape the lake bed in the shared grid before the detail meshes, physics
// and distant terrain sample it. A shallow bank leads up to the walking path.
export function gradePalace(terrain: Elevation) {
  const [west, north, w, , step] = terrain.info
  for (let i = Math.floor((cx - 47 - west) / step); i <= (cx + 122 - west) / step; i++)
    for (let j = Math.floor((cz - 134 - north) / step); j <= (cz + 128 - north) / step; j++) {
      const x = west + step * i - cx,
        z = north + step * j - cz,
        k = i + j * w
      const d = bankDistance(x, z)
      const blend = Math.max(0, Math.min(1, (d - 6) / 10))
      const y = water + Math.max(-0.8, Math.min(floor - water, d * 0.185))
      if (Math.hypot(x, z) < 30 && d > 3) terrain.values[k] = floor
      else terrain.values[k] = y + blend * (terrain.values[k] - y)
    }
}

export function inLagoon(x: number, z: number) {
  return x > cx - 22 && x < cx + 110 && Math.abs(z - cz) < 126 && bankDistance(x - cx, z - cz) < 0.7
}

export const wings: Point[] = [
  [-30, 29],
  [-20.5, 50.3],
  [-6, 67.4],
  [14, 78],
  [30, 78],
  [30, 105],
]
export type Support = { x: number; z: number; w: number; d: number; yaw: number }
export const supports: Support[] = []
for (let i = 0; i < 8; i++) {
  const a = ((i + 0.5) * Math.PI) / 4
  supports.push({ x: 20.45 * Math.cos(a), z: 20.45 * Math.sin(a), w: 12.8, d: 6.5, yaw: -a })
}
for (const side of [-1, 1]) {
  const pts: Point[] = wings.map(([x, z]) => [x, side * z])
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i]
    const [a, b] = pts[Math.max(i - 1, 0)],
      [c, d] = pts[Math.min(i + 1, pts.length - 1)]
    const size = i < 3 ? 5.7 : 7.4
    supports.push({ x, z, w: size, d: size, yaw: i < 3 ? -Math.atan2(d - b, c - a) : 0 })
    if (i === 0) continue
    const count = i === 4 ? 3 : 5
    for (let n = 1; n < count; n++) {
      const t = n / count
      supports.push({ x: a + (x - a) * t, z: b + (z - b) * t, w: 1.65, d: 1.65, yaw: 0 })
    }
  }
  supports.push({ x: 14, z: side * 105, w: 7.4, d: 7.4, yaw: 0 })
}

export function onSupport(x: number, z: number) {
  if (Math.abs(x - cx) > 42 || Math.abs(z - cz) > 113) return false
  return supports.some((p) => {
    const u = x - cx - p.x,
      v = z - cz - p.z,
      c = Math.cos(p.yaw),
      s = Math.sin(p.yaw)
    return Math.abs(u * c - v * s) < p.w / 2 + 0.45 && Math.abs(u * s + v * c) < p.d / 2 + 0.45
  })
}

export function palaceGround(g: CanvasRenderingContext2D, x: number, z: number) {
  if (x > cx + 142 || x + 250 < cx - 100 || z > cz + 145 || z + 250 < cz - 145) return
  g.save()
  g.translate(cx, cz)
  function path(p: Point[], width: number, color: string, loop = false) {
    g.beginPath()
    for (const pt of p) g.lineTo(...pt)
    if (loop) g.closePath()
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke()
  }
  const sand = '#c7b396'
  g.lineCap = 'round'
  g.lineJoin = 'round'
  path(shore, 13, '#97a365', true)
  path(shore, 9, sand, true)
  path(shore, 4, '#77774c', true)
  for (const s of [-1, 1]) {
    path(
      wings.map(([a, b]) => [a, b * s]),
      11,
      sand,
    )
    path(
      [
        [-23, 0],
        [-43, 25 * s],
        [-34, 56 * s],
        [-14, 82 * s],
        [22, 106 * s],
        [59, 124 * s],
        [125, 65 * s],
      ],
      5,
      sand,
    )
    path(
      [
        [-30, 29 * s],
        [0, 0],
        [14, 33 * s],
      ],
      5,
      sand,
    )
    path(
      [
        [14, s * 78],
        [14, s * 105],
        [30, s * 105],
      ],
      6,
      sand,
    )
  }
  path(
    [
      [101, 0],
      [131, 0],
    ],
    4,
    sand,
  )
  path(
    [
      [-54, 0],
      [36, 0],
    ],
    7,
    sand,
  )
  g.fillStyle = '#d5c2a5'
  g.beginPath()
  g.arc(0, 0, 27, 0, Math.PI * 2)
  g.fill()
  for (const r of [6, 7.2, 14.1, 15.2, 25, 26]) {
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.lineWidth = 0.34
    g.strokeStyle = '#9e7859'
    g.stroke()
  }
  g.restore()
}
