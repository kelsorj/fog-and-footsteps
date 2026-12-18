import { clamp, type Elevation, type Point, type V } from './geometry'

// Local x points down the straights toward the east parking lot. The frame
// fits OSM track 7001625 and pitch 30675231 in the city's rotated grid.
export const kezar = { x: -4512.3, z: 2109.6, yaw: 0.1492, floor: 78.43 }
const { x: cx, z: cz, yaw, floor } = kezar
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export function stadiumPoint(u: number, h: number, v: number): V {
  return [cx + c * u - s * v, floor + h, cz + s * u + c * v]
}
function local(x: number, z: number): Point {
  return [(x - cx) * c + (z - cz) * s, (z - cz) * c - (x - cx) * s]
}
export function atKezar(x: number, z: number) {
  if (Math.abs(x - cx) > 145 || Math.abs(z - cz) > 100) return false
  const [u, v] = local(x, z)
  return Math.hypot(Math.max(0, Math.abs(u) - 55), v) < 73
}

// Survey footprint ID and quarter-metre skyline centroid of the same object.
// Keep nearby Kezar Pavilion and the police station in both layers.
const replacements: [string, number, number][] = [
  ['0174042', -4550.5, 2173.25],
  ['0174050', -4497, 2181.25],
  ['0174209', -4530, 2036.5],
  ['0174214', -4476.5, 2044],
  ['0024950', -4524.25, 2180.75],
  ['0026189', -4502.5, 2036.75],
  ['0158446', -4638, 2090.25],
  ['0167870', -4648.75, 2097.5],
  ['0167872', -4646.25, 2079.75],
]
export const stadiumLots = new Set(replacements.map(([id]) => id))
export const stadiumProxy = (x: number, z: number) =>
  Math.abs(x - cx) < 145 && Math.abs(z - cz) < 95 && replacements.some(([, a, b]) => x === a && z === b)

export const rows = 20,
  rise = 0.3,
  tread = 0.8,
  front = 50
// Land at the walking height of the treads rather than inside the bank.
export function terraceHeight(x: number, z: number) {
  if (Math.abs(x - cx) > 86 || Math.abs(z - cz) > 82) return
  const [u, v] = local(x, z)
  const run = Math.abs(v) - front
  if (Math.abs(u) > 70 || run < 0 || run > rows * tread + 2) return
  return floor + (Math.min(2 * rows, 1 + Math.floor((2 * run) / tread)) * rise) / 2
}
export function gradeKezar(t: Elevation) {
  const [west, north, cols, , step] = t.info
  for (let x = -4640; x <= -4390; x += step)
    for (let z = 2010; z <= 2210; z += step) {
      const [u, v] = local(x, z)
      // The infield and extended sprint straight are level. Sink the ground
      // beneath the terracing, then meet the surveyed rim before the roads.
      const r = Math.hypot(Math.max(Math.abs(u) - 72, 0) * 2.36, v)
      if (r > 69) continue
      const i = (x - west) / step + ((z - north) / step) * cols
      const grade = clamp((r - 54) / 15, 0, 1)
      t.values[i] = floor + (t.values[i] - floor) * grade
    }
}

const run = 42.195,
  radius = 36.5,
  lane = 1.067
function oval(g: CanvasRenderingContext2D, r: number) {
  g.beginPath()
  g.arc(run, 0, r, -Math.PI / 2, Math.PI / 2)
  g.arc(-run, 0, r, Math.PI / 2, Math.PI * 1.5)
  g.closePath()
}
function turf(g: CanvasRenderingContext2D) {
  g.save()
  oval(g, radius)
  g.clip()
  g.fillStyle = '#52813e'
  g.fillRect(-58, -37, 116, 74)
  for (let i = -5; i < 5; i++) {
    g.fillStyle = i % 2 ? '#5e903c' : '#699947'
    g.fillRect(10.06 * i, -34.4, 10.06, 68.8)
  }
  g.strokeStyle = g.fillStyle = '#f8f6e6'
  g.lineWidth = 0.16
  g.lineJoin = 'miter'
  g.strokeRect(-50.3, -32.9, 100.6, 65.8)
  g.fillRect(-0.08, -32.9, 0.16, 65.8)
  g.beginPath()
  g.arc(0, 0, 9.15, 0, Math.PI * 2)
  g.stroke()
  g.fillRect(-0.2, -0.2, 0.4, 0.4)
  for (const sign of [1, -1]) {
    g.save()
    g.scale(sign, 1)
    g.strokeRect(-50.3, -20.16, 16.5, 40.32)
    g.strokeRect(-50.3, -9.16, 5.5, 18.32)
    g.fillRect(-39.5, -0.2, 0.4, 0.4)
    g.beginPath()
    const a = Math.acos(5.5 / 9.15)
    g.arc(-39.3, 0, 9.15, -a, a)
    g.stroke()
    for (const j of [-1, 1]) {
      g.beginPath()
      g.arc(-50.3, j * 32.9, 1, j < 0 ? 0 : -Math.PI / 2, j < 0 ? Math.PI / 2 : 0)
      g.stroke()
    }
    g.restore()
  }
  g.restore()
}

// The 2015 resurfacing added the ninth lane. Draw the straight extensions
// first so the lane lines remain continuous through both bends.
export function trackSurface(g: CanvasRenderingContext2D, detail: boolean) {
  const outer = radius + 9 * lane
  oval(g, outer + 1.8)
  g.fillStyle = '#b5ae9d'
  g.fill()
  g.fillRect(-74, 35, 140, 13)
  oval(g, outer)
  g.fillStyle = '#a24538'
  g.fill()
  g.fillRect(-72, radius, 136, outer - radius)
  g.fillStyle = '#52813e'
  g.fillRect(-58, -32.7, 116, 65.4)
  if (!detail) return
  g.fillStyle = '#bc5542'
  for (const sign of [-1, 1]) {
    g.fillRect(66 * sign - 1.9, -22, 3.8, 44)
    g.fillStyle = '#ddbc89'
    g.fillRect(66 * sign - 2.4, -25, 4.8, 6)
    g.fillStyle = '#bc5542'
  }
  turf(g)
  g.strokeStyle = g.fillStyle = '#fff6e1'
  g.lineWidth = 0.088
  g.lineCap = 'butt'
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.font = 'bold 0.96px Arial'
  for (let i = 0; i <= 9; i++) {
    const r = radius + lane * i
    oval(g, r)
    g.stroke()
    g.fillRect(-72, r - 0.043, 136, 0.086)
    if (!i) continue
    const mid = r - lane / 2
    g.fillText(String(i), -57.5, mid)
    g.fillText(String(i), 45.3, mid)
    const a = Math.PI / 2 - (2 * Math.PI * (i - 1) * lane) / mid
    g.beginPath()
    g.moveTo(run + (r - lane) * Math.cos(a), (r - lane) * Math.sin(a))
    g.lineTo(run + r * Math.cos(a), r * Math.sin(a))
    g.stroke()
  }
  for (const x of [-70, -56, 44]) g.fillRect(x, radius, 0.13, 9 * lane)
}

export function paintKezar(
  g: CanvasRenderingContext2D,
  x: number,
  z: number,
  w: number,
  h: number,
  inset = false,
) {
  if (x > cx + 138 || z > cz + 99 || x + w < cx - 138 || z + h < cz - 99) return
  g.save()
  g.translate(cx, cz)
  g.rotate(yaw)
  g.fillStyle = inset ? '#416753' : '#7d974c'
  oval(g, 54)
  g.fill()
  for (const side of [-1, 1]) {
    g.fillStyle = inset ? '#888b82' : '#c1bbaa'
    g.fillRect(-75, side * 47.7, 150, side * 21)
    g.fillStyle = inset ? '#853c39' : '#963f32'
    g.fillRect(-52, side * front, 104, side * rows * tread)
  }
  // The detailed version sits on a single, seam-free surface over the tiles.
  trackSurface(g, false)
  g.restore()
}
