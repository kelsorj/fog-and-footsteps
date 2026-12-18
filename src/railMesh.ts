import type { Point } from './geometry'
import type { Segment } from './railNetwork'

// World position and two texture coordinates. Clip after offsetting both
// sides, so independently streamed neighbours interpolate the same edge.
type Vertex = [number, number, number, number]
type Polygon = Vertex[]
function axis(p: Vertex, i: number) {
  return i === 2 ? p[0] + p[1] : p[i]
}
function cut(poly: Polygon, i: number, at: number) {
  const before: Polygon = [],
    after: Polygon = []
  let a = poly.at(-1)!
  for (const b of poly) {
    const da = axis(a, i) - at,
      db = axis(b, i) - at
    if (da * db < 0) {
      const f = da / (da - db)
      const p = a.map((v, j) => v + (b[j] - v) * f) as Vertex
      if (i < 2) p[i] = at
      before.push(p)
      after.push(p)
    }
    if (db <= 0) before.push(b)
    if (db >= 0) after.push(b)
    a = b
  }
  return [before, after]
}

// Split at every terrain edge, including the diagonal x+z = constant.
// A single long quad (or bilinear height sampling) would cut through hills.
function subdivide(poly: Polygon, i: number, step: number, draw: (poly: Polygon) => void) {
  if (poly.length < 3) return
  if (i === 3) {
    draw(poly)
    return
  }
  const coords = poly.map((p) => axis(p, i))
  const lo = Math.min(...coords),
    hi = Math.max(...coords)
  const mid = step * Math.round((lo + hi) / (2 * step))
  if (mid > lo + 1e-6 && mid < hi - 1e-6) {
    for (const side of cut(poly, i, mid)) subdivide(side, i, step, draw)
  } else subdivide(poly, i + 1, step, draw)
}

export function ribbon(s: Segment, width: number, x: number, z: number, draw: (poly: Polygon) => void) {
  if (s.role === 'tunnel') return
  const corner = (p: Point, normal: Point, side: number, d: number): Vertex => [
    p[0] + (side * normal[0] * width) / 2,
    p[1] + (side * normal[1] * width) / 2,
    (side + 1) / 2,
    d / 3.3,
  ]
  let poly = [
    corner(s.a, s.normalA, -1, s.start),
    corner(s.a, s.normalA, 1, s.start),
    corner(s.b, s.normalB, 1, s.start + s.length),
    corner(s.b, s.normalB, -1, s.start + s.length),
  ]
  for (const [i, origin] of [
    [0, x],
    [1, z],
  ]) {
    poly = cut(poly, i, origin)[1]
    poly = cut(poly, i, origin + 250)[0]
    if (poly.length < 3) return
  }
  const core = poly.some(([u, v]) => u >= -405 && u <= 85 && v >= -165 && v <= 165)
  subdivide(poly, 0, core ? 1 : 5, draw)
}

export function railHeight(at: (x: number, z: number) => number, x: number, z: number) {
  if (x >= -400 && x <= 80 && z >= -160 && z <= 160) return at(x, z)
  const a = Math.floor(x / 5) * 5,
    b = Math.floor(z / 5) * 5
  const u = (x - a) / 5,
    v = (z - b) / 5
  const east = at(a + 5, b),
    south = at(a, b + 5)
  if (u + v <= 1) return at(a, b) * (1 - u - v) + east * u + south * v
  return at(a + 5, b + 5) * (u + v - 1) + east * (1 - v) + south * (1 - u)
}
