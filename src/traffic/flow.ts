import type { CarFlow, Road } from '../carFlow'
import type { CityFeeds, FreewaySpeed, RoadEvent } from '../cityFeeds'
import type { Point } from '../geometry'
import type { Atlas } from './service'
import type { ApproachRoad } from '../westApproach'

export const colors = ['#4ad993', '#ffb745', '#ff654e', '#ca3252', '#ec3950']
const levels = ['Free flowing', 'Moderate traffic', 'Slow traffic', 'Heavy traffic', 'Closed']
const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  hour: 'numeric',
  minute: '2-digit',
})
type Snapshot = CityFeeds['data']
type Highway = { route: string; dir: string; center: Point }
export type Segment = {
  elevations?: number[]
  path: Point[]
  name: string
  street?: Road
  highway?: Highway
  rank: number
  x: number
  z: number
  radius: number
  level: number
  source: string
  mph?: number
}

// SFMTA peak counts are directional. Estimate pressure per through lane,
// leaving room for curb parking. These bands are gameplay estimates.
export function streetLevel(r: Road, volume: number, pm: number, wet: boolean, waiting: number) {
  if (!r.factor) return 4
  const lanes = Math.max(1, Math.round((r.width - 4) / (r.oneWay ? 3.4 : 6.8)))
  const load = ((r.am + (r.pm - r.am) * pm) * volume) / (lanes * r.factor * (wet ? 0.8 : 1))
  const level = load >= 1050 ? 3 : load >= 735 ? 2 : load >= 455 ? 1 : 0
  return Math.max(level, r.factor < 1 ? 1 : 0, waiting >= 5 ? 3 : waiting >= 3 ? 2 : waiting >= 2 ? 1 : 0)
}

// A report on the other carriageway or a ramp must not change this line.
export function highwayReport(
  h: Highway,
  speeds: FreewaySpeed[],
  events: RoadEvent[],
  volume: number,
  wet: boolean,
) {
  const [x, z] = h.center
  let nearest = 800,
    mph: number | undefined
  for (const s of speeds) {
    if (s.route !== h.route || s.dir !== h.dir) continue
    const d = Math.hypot(x - s.point[0], z - s.point[1])
    if (d < nearest) {
      nearest = d
      mph = s.mph
    }
  }
  let disruption = false
  for (const e of events) {
    if (!e.active || e.cnn || e.kind === 'Detour' || e.direction?.toUpperCase()[0] !== h.dir) continue
    if (/ramp/i.test(e.road + ' ' + e.detail) || /^(?:I|US|CA|SR)[- ]?(\d+)\b/i.exec(e.road)?.[1] !== h.route)
      continue
    if (!e.points.some(([u, v]) => Math.hypot(x - u, z - v) < 100)) continue
    if (e.kind === 'Road closed') return { level: 4, source: '511 closure' }
    disruption = true
  }
  const load = volume * (wet ? 1.2 : 1)
  const level =
    mph === undefined
      ? load >= 0.98
        ? 2
        : load >= 0.76
          ? 1
          : 0
      : mph < 15
        ? 3
        : mph < 30
          ? 2
          : mph < 48
            ? 1
            : 0
  return {
    level: Math.max(level, disruption ? 1 : 0),
    mph,
    source: disruption ? '511 disruption' : mph === undefined ? 'Estimated traffic' : 'Caltrans',
  }
}

// Atlas names use metre-rounded endpoints, sometimes in reverse order.
function key(path: number[][]) {
  const end = (p: number[]) => Math.round(p[0]) * 100000 + Math.round(p[1])
  const a = end(path[0]),
    b = end(path.at(-1)!)
  return Math.min(a, b) + '/' + Math.max(a, b)
}

function visible(r: Segment, scale: number) {
  if (r.level === 4 || r.rank <= 3) return true
  if (r.rank === 4) return scale >= 0.04 || r.level >= 2 || Math.max(r.street!.am, r.street!.pm) >= 750
  return scale >= 0.19 || r.level >= 2
}

export class TrafficFlow {
  private segments: Segment[] = []
  get routes(): readonly Segment[] {
    return this.segments
  }
  private readonly decks = new Map<string, number[]>()
  private next = 0
  private mode = -1
  private data?: Snapshot
  private wet = false
  private atlas: Atlas
  private indexed = false
  revision = 0
  closureRevision = 0
  speedTime = ''
  constructor(atlas: Atlas) {
    this.atlas = atlas
  }
  // The 3D approaches are sampled every few metres. Group those samples,
  // and subdivide long atlas legs, to match reports along a curved road.
  private freeway(
    path: Point[],
    name: string,
    route: string,
    dir: string,
    heights = this.decks.get(name + key(path)),
  ) {
    let elevations = heights && heights.length === path.length ? [heights[0]] : undefined
    let points = [path[0]],
      length = 0
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1],
        [u, v] = path[j]
      const distance = Math.hypot(u - x, v - z)
      const n = Math.max(1, Math.ceil(distance / 100))
      for (let k = 1; k <= n; k++) {
        const end: Point = [x + ((u - x) * k) / n, z + ((v - z) * k) / n]
        points.push(end)
        if (heights && elevations) {
          elevations.push(heights[j - 1] + ((heights[j] - heights[j - 1]) * k) / n)
        }
        length += distance / n
        if (length < 60 && (j < path.length - 1 || k < n)) continue
        const [a, b] = points[0]
        const center: Point = [(a + end[0]) / 2, (b + end[1]) / 2]
        const highway = { route, dir, center }
        this.segments.push({
          path: points,
          elevations,
          name,
          highway,
          rank: 1,
          x: center[0],
          z: center[1],
          radius: length,
          level: 0,
          source: '',
        })
        points = [end]
        if (elevations) elevations = [elevations.at(-1)!]
        length = 0
      }
    }
  }
  // The Bay Bridge's two levels share a centerline on the western span.
  // Separate their map strokes so each direction can be inspected.
  addBridges(decks: Pick<ApproachRoad, 'name' | 'points'>[]) {
    for (const { name, points } of decks) {
      const bay = name === 'Bay Bridge'
      const heights = points.map((p) => p[2])
      if (!bay && name !== 'Golden Gate Bridge') {
        this.decks.set(name + key(points), heights)
        continue
      }
      const [x, z] = points[0],
        [u, v] = points.at(-1)!
      const direction = bay ? (u > x ? 'Eastbound' : 'Westbound') : v < z ? 'Northbound' : 'Southbound'
      const path = points.map(([a, b], i): Point => {
        if (!bay) return [a, b]
        const prev = points[Math.max(0, i - 1)],
          next = points[Math.min(points.length - 1, i + 1)]
        const dx = next[0] - prev[0],
          dz = next[1] - prev[1]
        const offset = 4 / (Math.hypot(dx, dz) || 1)
        return [a - dz * offset, b + dx * offset]
      })
      this.freeway(path, name + ' ' + direction, bay ? '80' : '101', direction[0], heights)
    }
  }
  private index(flow: CarFlow) {
    this.indexed = true
    const names = new Map<string, string>()
    this.atlas.streets.forEach((path, i) => {
      const name = this.atlas.names?.[i]
      if (!name || path.length < 2) return
      names.set(key(path), name)
      const match =
        /^(?:(?:I-|Hwy |US |CA )(80|280|1|101)|Central Freeway|Presidio (?:Viaduct|Parkway)|(?:Battery|Main Post) Tunnel) (East|West|North|South)bound(?: · .*)?$/.exec(
          name,
        )
      if (match) this.freeway(path, name, match[1] ?? '101', match[2][0])
    })
    for (const street of flow.segments) {
      const { path, rank, length } = street
      const [x, z] = path[0]
      this.segments.push({
        path,
        street,
        name: names.get(key(path)) || 'Local street',
        rank,
        x,
        z,
        radius: length,
        level: 0,
        source: '',
      })
    }
  }
  update(
    flow: CarFlow,
    volume: number,
    pm: number,
    wet: boolean,
    mode: number,
    city: Snapshot,
    nearby: boolean,
  ) {
    const now = performance.now()
    const live = mode ? undefined : city
    if (now < this.next && mode === this.mode && this.data === live && wet === this.wet) return
    this.next = now + 3000
    if (!this.indexed) this.index(flow)
    const queue = new Map<Road, number>()
    if (nearby && this.mode === mode)
      for (const car of flow.drivers) {
        if (car.waiting < 4) continue
        const r = car.lane.road
        queue.set(r, (queue.get(r) ?? 0) + 1)
      }
    this.mode = mode
    this.data = live
    this.wet = wet
    const events = live?.roads?.filter((e) => e.active && !e.cnn) ?? []
    const speeds = live?.speeds ?? []
    let changed = false,
      matched = false
    for (const segment of this.segments) {
      const r = segment.street
      const before = segment.level,
        source = segment.source,
        mph = segment.mph
      if (r) {
        const waiting = queue.get(r) ?? 0
        segment.level = streetLevel(r, volume, pm, wet, waiting)
        segment.source = !r.factor
          ? '511 closure'
          : r.factor < 1
            ? '511 work zone · Estimated'
            : waiting >= 2
              ? 'Simulated queue'
              : 'Estimated traffic'
      } else {
        const report = highwayReport(segment.highway!, speeds, events, volume, wet)
        segment.level = report.level
        segment.source = report.source
        segment.mph = report.mph
        if (report.mph !== undefined) matched = true
      }
      if ((before === 4) !== (segment.level === 4)) this.closureRevision++
      changed ||= before !== segment.level || source !== segment.source || mph !== segment.mph
    }
    const speedTime = matched && live?.speedAt ? clock.format(live.speedAt * 1000) + ' PT' : ''
    if (changed || speedTime !== this.speedTime || !this.revision) this.revision++
    this.speedTime = speedTime
  }
  draw(g: CanvasRenderingContext2D, scale: number, x: number, z: number, radius: number) {
    // Batch by weight and congestion. Draw freeways over local streets,
    // and dashed closures last, even at city scale.
    const batches: Path2D[] = []
    for (const r of this.segments) {
      if (
        Math.abs(x - r.x) > radius + r.radius ||
        Math.abs(z - r.z) > radius + r.radius ||
        !visible(r, scale)
      )
        continue
      const weight =
        r.level === 4 ? 3 : r.highway ? 2 : r.rank === 5 || (r.rank === 4 && scale < 0.12) ? 0 : 1
      const path = (batches[weight * 5 + r.level] ??= new Path2D())
      path.moveTo(...r.path[0])
      for (let i = 1; i < r.path.length; i++) path.lineTo(...r.path[i])
    }
    g.save()
    g.lineJoin = g.lineCap = 'round'
    const base = Math.max(1.1, Math.min(3.8, 0.95 + scale * 12))
    for (let w = 0; w < 4; w++) {
      const width = base * [0.57, 1, 1.65, 1.45][w]
      for (const outline of [true, false])
        for (let i = 0; i < 5; i++) {
          const path = batches[w * 5 + i]
          if (!path) continue
          g.strokeStyle = outline ? '#0e2330' : colors[i]
          g.globalAlpha = w === 0 && i === 0 ? 0.68 : 1
          g.lineWidth = (width + (outline ? 1.25 : 0)) / scale
          g.stroke(path)
          if (i === 4 && !outline) {
            g.lineCap = 'butt'
            g.setLineDash([3 / scale, 4 / scale])
            g.strokeStyle = '#fff5e6'
            g.stroke(path)
          }
        }
    }
    g.restore()
  }
  *streetNames(x: number, z: number, radius: number) {
    for (const { name, street, rank, path } of this.segments) {
      if (
        !street ||
        name === 'Local street' ||
        Math.abs(x - path[0][0]) > radius + street.length ||
        Math.abs(z - path[0][1]) > radius + street.length
      )
        continue
      for (let i = 1; i < path.length; i++) yield { a: path[i - 1], b: path[i], name, major: rank < 5 }
    }
  }
  at(x: number, z: number, scale: number) {
    let closest = (5 / scale) ** 2,
      hit: Segment | undefined
    for (const r of this.segments) {
      if (
        Math.abs(x - r.x) > r.radius + 5 / scale ||
        Math.abs(z - r.z) > r.radius + 5 / scale ||
        !visible(r, scale)
      )
        continue
      for (let i = 1; i < r.path.length; i++) {
        const [a, b] = r.path[i - 1],
          [u, v] = r.path[i]
        const dx = u - a,
          dz = v - b
        const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
        const d = (x - a - dx * t) ** 2 + (z - b - dz * t) ** 2
        if (d < closest) {
          closest = d
          hit = r
        }
      }
    }
    if (!hit) return
    const speed = hit.mph === undefined ? '' : Math.round(hit.mph) + ' mph · Caltrans ' + this.speedTime
    return {
      color: colors[hit.level],
      badge: '',
      title: hit.name,
      subtitle: levels[hit.level],
      stats: speed,
      source: hit.source === 'Caltrans' ? '' : hit.source,
    }
  }
}
