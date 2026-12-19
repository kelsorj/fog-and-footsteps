import type { Point } from '../geometry'
import type { StreetData } from '../streetDetail'
import type { Path, Schedule } from './service'

// The timetable includes straight chords through the hills and sections of
// the former Doyle Drive. Follow the same stations as the physical pavement.
// Each adjustment is bounded by existing shape vertices, with the original
// distance scale preserved for stop times, live positions and replay.
type Station = [x: number, z: number, y: number, tunnel: number, lane: number]
type Profile = Station[]
const gap = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])
function nearest(p: number[][], q: number[]) {
  return p.reduce((best, v, i) => (gap(v, q) < gap(p[best], q) ? i : best), 0)
}

function replace(path: Path, start: Point, end: Point, stations: Profile, stops: Path = []) {
  const a = nearest(path, start),
    b = nearest(path, end)
  // A short-turn pattern or a future diversion may not visit both ends.
  if (a >= b || gap(path[a], start) > 8 || gap(path[b], end) > 8) return
  // A surface stroke ending on the portal plane can sample the roof.
  // Keep the tunnel's floor station at the join.
  const points: Profile = []
  for (const p of stations) {
    const last = points.at(-1)
    if (!last || gap(p, last) > 1) points.push(p)
    else if (p[3]) points[points.length - 1] = p
  }
  const dist = [0]
  for (let i = 1; i < points.length; i++) dist.push(dist[i - 1] + gap(points[i], points[i - 1]))
  // Lock each intermediate stop to its closest point on the new line.
  // This matters on Merchant Road, where the old shape cut the corner.
  const anchors = [[0, path[a][2]]]
  for (const [x, z, meters] of stops) {
    if (meters <= path[a][2] || meters >= path[b][2]) continue
    const i = nearest(points, [x, z])
    const at = dist[i]
    if (gap(points[i], [x, z]) > 15 || at <= anchors[anchors.length - 1][0] || i === points.length - 1) return
    anchors.push([at, meters])
  }
  anchors.push([dist[dist.length - 1], path[b][2]])
  let anchor = 1
  const segment: Path = points.map(([x, z, y, tunnel], i) => {
    // Ease lateral offsets over a few stations at changes in lane count.
    const prev = points[Math.max(0, i - 1)],
      next = points[Math.min(points.length - 1, i + 1)]
    const neighbors = points.slice(Math.max(i - 3, 0), i + 4)
    const offset = neighbors.reduce((sum, p) => sum + p[4], 0) / neighbors.length / (gap(prev, next) || 1)
    while (dist[i] > anchors[anchor][0]) anchor++
    const [u, from] = anchors[anchor - 1],
      [v, to] = anchors[anchor]
    return [
      x - (next[1] - prev[1]) * offset,
      z + (next[0] - prev[0]) * offset,
      from + ((to - from) * (dist[i] - u)) / (v - u),
      y,
      tunnel,
    ]
  })
  path.splice(a, b - a + 1, ...segment)
}

export function alignPresidioBuses(
  muni: Schedule,
  data: StreetData,
  ground: (x: number, z: number) => number,
) {
  const deck = (name: string): Profile => {
    const road = [...data.golden, ...data.parkwayTunnels, ...data.parkway].find(
      (r) => r.name === name || r.name.startsWith(name + ' ·'),
    )!
    return road.points.map(([x, z, h, w, lanes], i) => {
      const inside = road.covered && i >= road.covered[0] && i <= road.covered[1]
      const y = name.startsWith('Presidio Parkway') ? Math.max(h, ground(x, z) + 0.105) : h
      return [x, z, y, inside ? 1 : 0, lanes % 2 === 0 ? Math.min(w / lanes, 1.78) : 0]
    })
  }
  const surface = (name: string): Profile => {
    const p = data.roads.find(([n, , p]) => n === name && (!name.startsWith('Hwy') || p[0][0] > -3750))![2]
    const profile: Profile = []
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i]
      const count = Math.ceil(gap(p[i - 1], p[i]) / 5)
      for (let j = i === 1 ? 0 : 1; j <= count; j++) {
        const a = x + ((u - x) * j) / count,
          b = z + ((v - z) * j) / count
        profile.push([a, b, ground(a, b), 0, 0])
      }
    }
    return profile
  }
  const south = deck('Presidio Viaduct Southbound'),
    north = deck('Presidio Viaduct Northbound')
  const toPark = deck('CA 1 Southbound'),
    toBridge = deck('CA 1 Northbound')
  const loop = deck('US 101 to 19th Avenue'),
    marina = deck('Marina Boulevard exit')
  const fromCity = [
    ...surface('Presidio Parkway Northbound'),
    ...deck('Presidio Parkway Northbound'),
    ...surface('Hwy 101 Northbound'),
    ...deck('Main Post Tunnel Northbound'),
    ...deck('Hwy 101 Northbound'),
    ...deck('Battery Tunnel Northbound'),
  ]
  const toCity = [
    ...deck('Battery Tunnel Southbound'),
    ...deck('Hwy 101 Southbound'),
    ...deck('Main Post Tunnel Southbound'),
    ...surface('Hwy 101 Southbound'),
    ...deck('Presidio Parkway Southbound'),
    ...surface('Presidio Parkway Southbound'),
  ]
  const before = (p: Profile, q: Profile) => p.slice(0, nearest(p, q[0]))
  const after = (p: Profile, q: Profile) => p.slice(nearest(p, q[q.length - 1]) + 1)
  const toLot = north.slice(0, nearest(north, [-5438, -2495]) + 1)
  const fromLot = south.slice(nearest(south, [-5454, -2479]))
  const park: Point = [-5619, -253],
    richardson: Point = [-3313, -1634]
  const downtown: Point = [-3320, -1629]
  const enter: Point = [-5433, -2496],
    leave: Point = [-5441, -2467]
  const throughPlaza: Profile = [
    [-5433.8, -2615.8, 49.5, 0, 0],
    [-5441, -2616, 49.4, 0, 0],
    [-5450, -2608, 49.3, 0, 0],
    ...data.toll.tunnel.map(([x, z]): Station => [x, z, 49.2, 1, 0]),
    ...surface('Merchant Rd'),
  ]
  const done = new Set<string>()
  for (const [shape, route, , ids, meters] of muni.patterns) {
    if ((route !== '28' && route !== '91') || done.has(shape)) continue
    done.add(shape)
    const path = muni.shapes[shape]
    if (route === '28') {
      // The bridge parking lot stop lies between these two trips through
      // the interchange. Leave its position and scheduled distance alone.
      replace(path, richardson, enter, [...fromCity, ...toLot])
      replace(path, park, enter, [...toBridge, ...after(toLot, toBridge)])
      replace(path, leave, park, [...before(fromLot, toPark), ...toPark])
      replace(path, leave, downtown, [...fromLot, ...toCity])
      const stops: Path = ids.map((id, i) => [muni.stops[id][1], muni.stops[id][2], meters[i]])
      replace(path, [-5434, -2616], [-5508, -2485], throughPlaza, stops)
    } else {
      // The 91 bypasses the parking lot via the loop or Marina exit.
      replace(path, richardson, park, [...fromCity, ...before(north, loop), ...loop, ...after(toPark, loop)])
      replace(path, park, downtown, [
        ...before(toBridge, marina),
        ...marina,
        ...after(south, marina),
        ...toCity,
      ])
    }
  }
}
