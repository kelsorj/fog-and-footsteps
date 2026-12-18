import type { Point } from './geometry'
import type { Mode } from './traffic/service'

export type Kind = 'cable' | 'tram' | 'metro' | 'rail' | 'bart' | 'miniature'
type End = [Kind, Point, Point]
export type RailData = {
  paths: [Kind, string, Point[], number][]
  forward: number[]
  stops: End[]
  portals: End[]
  clearance: Record<string, Point[][]>
}
export const profiles = {
  cable: { gauge: 1.067, width: 2.13 },
  tram: { gauge: 1.435, width: 2.32 },
  metro: { gauge: 1.435, width: 2.32 },
  rail: { gauge: 1.435, width: 3.24 },
  bart: { gauge: 1.676, width: 3.36 },
  miniature: { gauge: 0.559, width: 1.08 },
}
export type Segment = {
  kind: Kind
  role: string
  a: Point
  b: Point
  dx: number
  dz: number
  forward: boolean
  length: number
  start: number
  normalA: Point
  normalB: Point
}

function project(s: Segment, x: number, z: number) {
  const d = Math.max(0, Math.min(s.length, (x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz))
  return { x: s.a[0] + s.dx * d, z: s.a[1] + s.dz * d }
}

const node = (kind: Kind, p: Point) => (kind === 'tram' ? 'metro' : kind) + ':' + p
const tile = (n: number) => Math.floor(n / 250)

// Both segments need the very same cut across a bend, even when the source
// way, travel direction or streaming tile changes. At a diamond crossing
// use the continuation along this track, not the transverse rail.
function joint(out: Point[], dx: number, dz: number): Point {
  let best = -0.5,
    x = -dx,
    z = -dz
  for (const [a, b] of out) {
    const dot = dx * a + dz * b
    if (dot < best) {
      best = dot
      x = a
      z = b
    }
  }
  const scale = 1 / (1 - dx * x - dz * z)
  return [(z - dz) * scale, (dx - x) * scale]
}

export class RailNetwork {
  private tiles = new Map<string, Segment[]>()
  readonly segments: Segment[] = []
  readonly data: RailData
  constructor(data: RailData) {
    this.data = data
    const directed = new Set(data.forward)
    const links = new Map<string, Point[]>()
    const connect = (key: string, tangent: Point) => {
      if (!links.has(key)) links.set(key, [])
      links.get(key)!.push(tangent)
    }
    for (const [kind, role, points, id] of data.paths) {
      const forward = directed.has(id)
      let start = 0
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i]
        const length = Math.hypot(b[0] - a[0], b[1] - a[1])
        if (!length) continue
        const dx = (b[0] - a[0]) / length,
          dz = (b[1] - a[1]) / length
        const s: Segment = {
          kind,
          role,
          a,
          b,
          dx,
          dz,
          length,
          start,
          forward,
          normalA: [0, 0],
          normalB: [0, 0],
        }
        this.segments.push(s)
        start += length
        connect(node(kind, a), [dx, dz])
        connect(node(kind, b), [-dx, -dz])
        // Include adjacent tiles in nearest-track queries and the whole bed
        // for rails whose centerlines lie just beyond the tile boundary.
        const pad = kind === 'rail' ? 46 : 16
        for (let u = tile(Math.min(a[0], b[0]) - pad); u <= tile(Math.max(a[0], b[0]) + pad); u++)
          for (let v = tile(Math.min(a[1], b[1]) - pad); v <= tile(Math.max(a[1], b[1]) + pad); v++) {
            const key = u + '_' + v
            if (!this.tiles.has(key)) this.tiles.set(key, [])
            this.tiles.get(key)!.push(s)
          }
      }
    }
    for (const s of this.segments) {
      s.normalA = joint(links.get(node(s.kind, s.a))!, s.dx, s.dz)
      const [x, z] = joint(links.get(node(s.kind, s.b))!, -s.dx, -s.dz)
      s.normalB = [-x, -z]
    }
  }
  at(x: number, z: number) {
    return this.tiles.get(tile(x) + '_' + tile(z)) ?? []
  }
  near(x: number, z: number) {
    return this.at(x, z).some((s) => {
      if (s.role === 'tunnel') return false
      const p = project(s, x, z)
      return (x - p.x) ** 2 + (z - p.z) ** 2 < (profiles[s.kind].width / 2 + 1.65) ** 2
    })
  }
  snap(mode: Mode, route: string, x: number, z: number, dx: number, dz: number) {
    const kind = mode === 'caltrain' ? 'rail' : mode === 'tram' ? (route === 'F' ? 'tram' : 'metro') : mode
    if (kind === 'bus' || kind === 'air') return
    // GTFS often uses the same street centerline for both directions.
    // Prefer the right-hand running track and penalize crossing branches.
    const offset = kind === 'rail' || kind === 'bart' ? 2.25 : 1.75
    if (kind === 'cable' && route === 'CA' && x >= -400 && x <= 80) z = 0
    if (kind === 'cable' && route !== 'CA' && Math.abs(x) < 8 && Math.abs(z) < 160) x = 0
    const u = x - dz * offset,
      v = z + dx * offset
    let best = Infinity,
      result
    for (const s of this.at(x, z)) {
      if (s.kind !== kind && !(kind === 'tram' && s.kind === 'metro' && s.role !== 'tunnel')) continue
      const dot = s.dx * dx + s.dz * dz
      if (Math.abs(dot) < 0.55) continue
      const p = project(s, u, v)
      const range = kind === 'rail' ? 45 : 14
      if ((p.x - x) ** 2 + (p.z - z) ** 2 > range ** 2) continue
      const service = s.role !== 'main' && s.role !== 'tunnel' && s.role !== 'table'
      // The Caltrain shape is offset through the Potrero tunnels. Both
      // running tracks there are digitized in the direction of travel.
      const reverse = s.forward && dot < 0
      const score =
        (p.x - u) ** 2 +
        (p.z - v) ** 2 +
        32 * (1 - Math.abs(dot)) +
        (service ? 20 : 0) +
        (reverse ? (kind === 'rail' ? 420 : 25) : 0)
      if (score >= best) continue
      best = score
      result = { ...p, dx: s.dx * Math.sign(dot), dz: s.dz * Math.sign(dot), tunnel: s.role === 'tunnel' }
    }
    return result
  }
}
