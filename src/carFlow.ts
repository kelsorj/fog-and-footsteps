// @ts-expect-error Node runs the street survey and tests directly from TypeScript.
import { parkingOffset } from './secondStreet.ts'
import type { RoadEvent } from './cityFeeds'
import type { ApproachRoad } from './westApproach'

// DataSF CNN, functional class, signed width (negative = one way),
// centreline in the direction of traffic, parking stations in decimetres.
type Point = [number, number]
type Counts = [am: number, pm: number, mph: number, source: 0 | 1 | 2] // class, corridor or exact block
// Divided approaches have separate lane centers but share routing nodes.
type Ends = { nodes?: [Point, Point]; stop?: [number, number] }
export type StreetRow = [number, number, number, Point[], number[], Counts, Ends?]
export type Location = { x: number; z: number; dx: number; dz: number }
export type Auto = Location & {
  id: number
  parked: boolean
  braking: boolean
  height?: number
  slope?: number
}
type Lane = {
  road: Road
  reverse: boolean
  exit: Junction
  stop: number
  dx: number
  dz: number
}
type Junction = { out: Lane[]; cross: boolean; phase: number; radius: number }
export type Road = {
  id: number
  rank: number
  width: number
  oneWay: boolean
  path: Point[]
  distances: number[]
  length: number
  lanes: Lane[]
  spaces: number[]
  speed: number
  factor: number
  am: number
  pm: number
}
type Driver = Auto & {
  lane: Lane
  next?: Lane
  distance: number
  speed: number
  cruise: number
  waiting: number
}
export type Obstacle = { x: number; z: number; half: number }
const sq = (v: number) => v * v
const cell = (x: number, z: number, size: number) => Math.floor(x / size) * 100000 + Math.floor(z / size)
export function noise(n: number) {
  let h = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

// Match hand-built signal heads with surveyed junctions despite sub-metre
// differences in position. Only signal timing is quantized, never routing.
export function signalPhase(x: number, z: number) {
  return noise(Math.round(x / 5) * 167 + Math.round(z / 5)) * 32
}

// Relative traffic demand, not counts of observed vehicles. One is a
// weekday commute peak. Interpolate between hourly samples.
const weekday = [
  0.22, 0.15, 0.1, 0.09, 0.14, 0.28, 0.56, 0.88, 1, 0.88, 0.75, 0.76, 0.8, 0.79, 0.82, 0.9, 0.98, 1, 0.93,
  0.75, 0.61, 0.5, 0.39, 0.29,
]
const weekend = [
  0.32, 0.23, 0.15, 0.1, 0.1, 0.15, 0.22, 0.31, 0.46, 0.59, 0.73, 0.82, 0.88, 0.91, 0.88, 0.86, 0.84, 0.82,
  0.78, 0.71, 0.62, 0.54, 0.44, 0.38,
]
export function demand(minutes: number, holiday: boolean) {
  const curve = holiday ? weekend : weekday
  const h = Math.floor(minutes / 60)
  return curve[h] + ((curve[(h + 1) % 24] - curve[h]) * (minutes % 60)) / 60
}
export function peakMix(minutes: number) {
  return Math.min(1, Math.max(0, (minutes - 540) / 420))
}
export function occupancy(minutes: number, rank: number) {
  const hour = minutes / 60
  // At night more residents are home and fewer commercial spaces are busy.
  const work = Math.min(1, Math.max(0, (hour - 6) / 4), Math.max(0, (22 - hour) / 4))
  return rank === 5 ? 0.9 - 0.21 * work : 0.5 + 0.34 * work
}

function sample(road: Road, s: number, offset: number, reverse = false): Location {
  const { distances, path } = road
  let i = 1
  while (i < distances.length - 1 && distances[i] < s) i++
  const [x, z] = path[i - 1],
    [u, v] = path[i]
  const span = distances[i] - distances[i - 1] || 1
  const dx = (u - x) / span,
    dz = (v - z) / span,
    d = s - distances[i - 1]
  return {
    x: x + d * dx - offset * dz,
    z: z + d * dz + offset * dx,
    dx: reverse ? -dx : dx,
    dz: reverse ? -dz : dz,
  }
}

function along(lane: Lane, d: number) {
  const r = lane.road
  if (r.id === 146000 && !lane.reverse) return sample(r,d,2.24)
  // Keep northbound Second clear of the bike docks and boarding island.
  if ((r.id === 147000 || r.id === 148000) && lane.reverse) return sample(r, r.length - d, -2.64, true)
  const offset = r.oneWay
    ? r.width >= 10.5
      ? 1.48
      : 0
    : r.width >= 17
      ? 4.43
      : r.width >= 14
        ? 3.57
        : r.width >= 11
          ? 1.75
          : 1.29
  return lane.reverse ? sample(r, r.length - d, -offset, true) : sample(r, d, offset)
}

// Hold an approach at the stop line for pedestrians and transit in the
// crossing or just beyond it. Cars already in the junction still brake
// directly for the walker and for the vehicle ahead.
function exitBlocked(from: Lane, lane: Lane, queued: Set<Lane>, obstacles: Obstacle[]) {
  if (queued.has(lane)) return true
  if (!obstacles.length) return false
  const exit = along(lane, 0)
  const approach = along(from, from.road.length)
  for (const o of obstacles) {
    const u = o.x - exit.x,
      v = o.z - exit.z
    if (Math.abs(u) > 24 || Math.abs(v) > 24) continue
    const d = u * exit.dx + v * exit.dz
    const clearance = o.half > 1 ? 2.35 : 1.4
    if (d > -6 && d < Math.min(18, lane.road.length) && Math.abs(u * exit.dz - v * exit.dx) < clearance)
      return true
    // Even a turning vehicle must first clear its own crosswalk.
    const x = o.x - approach.x,
      z = o.z - approach.z
    const ahead = x * approach.dx + z * approach.dz
    if (ahead > -from.stop && ahead < 4 && Math.abs(x * approach.dz - z * approach.dx) < clearance)
      return true
  }
  return false
}

function route(lane: Lane, id: number, avoid?: (lane: Lane) => boolean) {
  const a = along(lane, lane.road.length)
  let next: Lane | undefined,
    best = -Infinity
  for (const option of lane.exit.out) {
    if (!option.road.factor || option.road === lane.road || avoid?.(option)) continue
    const straight = a.dx * option.dx + a.dz * option.dz
    if (straight < -0.65) continue
    const score =
      straight * 0.74 + noise(id ^ option.road.id) - 0.11 * Math.abs(option.road.rank - lane.road.rank)
    if (score > best) {
      best = score
      next = option
    }
  }
  return next
}

function turnRadius(lane: Lane, next: Lane) {
  return Math.min(lane.exit.radius, lane.road.length * 0.4, next.road.length * 0.4)
}

// Blend the approach and departure lane tangents through the intersection.
// Continue past the node on the same curve, so turning never teleports a car.
function position(driver: Driver) {
  const { lane, next, distance } = driver
  const left = lane.road.length - distance
  const radius = next ? turnRadius(lane, next) : 0
  if (!next || left >= radius) {
    Object.assign(driver, along(lane, distance))
    return
  }
  const a = along(lane, lane.road.length - radius),
    b = along(next, radius)
  const t = Math.min(1, (radius - left) / (2 * radius)),
    u = 1 - t
  // A right turn between offset lanes can be much tighter than a left.
  // Bound both handles by the intersection of the two tangents so the
  // curve cannot overshoot the receiving lane and double back.
  let qa = radius * 0.9,
    qb = qa
  const cross = a.dx * b.dz - a.dz * b.dx
  const x = b.x - a.x,
    z = b.z - a.z
  if (Math.abs(cross) > 0.7) {
    qa = Math.max(0.1, Math.min(qa, (0.65 * (x * b.dz - z * b.dx)) / cross))
    qb = Math.max(0.1, Math.min(qb, (0.65 * (z * a.dx - x * a.dz)) / cross))
  }
  const xx = x - qa * a.dx - qb * b.dx,
    zz = z - qa * a.dz - qb * b.dz
  const dx = u * u * qa * a.dx + t * t * qb * b.dx + 2 * u * t * xx,
    dz = u * u * qa * a.dz + t * t * qb * b.dz + 2 * u * t * zz
  const norm = Math.hypot(dx, dz) || 1
  driver.x = a.x + x * t * t * (3 - 2 * t) + 3 * u * t * (u * qa * a.dx - t * qb * b.dx)
  driver.z = a.z + z * t * t * (3 - 2 * t) + 3 * u * t * (u * qa * a.dz - t * qb * b.dz)
  driver.dx = dx / norm
  driver.dz = dz / norm
}

// The simulation follows the viewer. Index full streets once, then only
// populate the neighbourhood. Parking IDs don't depend on tile load order.
export class CarFlow {
  private roads = new Map<number, Road>()
  private affected = new Set<Road>()
  private cells = new Map<number, Road[]>()
  private active = new Set<Road>()
  private queue: Driver[] = []
  private parked: Auto[] = []
  private lastX = Infinity
  private lastZ = Infinity
  private refill = 0
  private serial = 0
  private elapsed = 0
  private hour = -1
  private volume = 0
  private capacity = 0
  private pmWeight = 0
  constructor(rows: StreetRow[]) {
    const nodes = new Map<string, Junction>()
    const junction = ([x, z]: Point, [u, v]: Point) => {
      const key = x + ',' + z
      if (!nodes.has(key)) nodes.set(key, { out: [], cross: false, phase: signalPhase(x, z), radius: 7 })
      const node = nodes.get(key)!
      node.radius = Math.max(node.radius, Math.min(13, 6 + Math.hypot(u - x, v - z)))
      return node
    }
    for (const [id, rank, w, path, spaces, [am, pm, mph, source], ends] of rows) {
      if (id === 15100000) continue // Fort Mason 21 is bollarded at Bay.
      const distances = [0]
      for (let i = 1; i < path.length; i++)
        distances.push(
          distances[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
        )
      const length = distances.at(-1)!
      if (length < 1) continue
      const width = id === 7358000 ? 6.1 : Math.abs(w)
      // Some full-width boulevards (including central California St) have
      // residential CNN codes. Use a collector-level floor only for estimates.
      const floor = !source && width >= 17 ? 520 : 0
      const speed = Math.min(13.4, Math.max(5.4, mph * 0.44704))
      const road: Road = {
        id,
        rank,
        width,
        oneWay: w < 0,
        path,
        distances,
        length,
        lanes: [],
        spaces,
        speed,
        factor: 1,
        am: Math.max(floor, am),
        pm: Math.max(floor, pm),
      }
      this.roads.set(id, road)
      const start = junction(ends?.nodes?.[0] ?? path[0], path[0]),
        end = junction(ends?.nodes?.[1] ?? path.at(-1)!, path.at(-1)!)
      for (const reverse of w < 0 ? [false] : [false, true]) {
        const { dx, dz } = sample(road, reverse ? length : 0, 0, reverse)
        const stop = Math.max(14, Math.min(length * 0.45, ends?.stop?.[reverse ? 0 : 1] ?? 14))
        const lane = { road, reverse, exit: reverse ? start : end, stop, dx, dz }
        road.lanes.push(lane)
        const from = reverse ? end : start
        from.out.push(lane)
      }
      const bins = new Set<number>()
      for (let i = 0; i <= Math.ceil(length / 80); i++) {
        const p = sample(road, Math.min(i * 80, length), 0)
        bins.add(cell(p.x, p.z, 200))
      }
      for (const key of bins) {
        if (!this.cells.has(key)) this.cells.set(key, [])
        this.cells.get(key)!.push(road)
      }
    }
    for (const node of nodes.values())
      node.cross = node.out.some((a) => node.out.some((b) => Math.abs(a.dx * b.dz - a.dz * b.dx) > 0.55))
  }

  // The city work-zone feed uses a street ID within its feature ID. Also
  // check both endpoints, allowing for reversed one-ways and projection error.
  get segments() {
    return this.roads.values()
  }
  get drivers() {
    return this.queue as readonly Driver[]
  }
  // Partial permits still need a surveyed segment and a line running
  // along it. Never infer a closure from a nearby point or crossing road.
  private permitSpan(road: Road, points: Point[]) {
    const positions = []
    for (const [x, z] of points) {
      let along = 0,
        gap = Infinity
      for (let i = 1; i < road.path.length; i++) {
        const [a, b] = road.path[i - 1],
          [u, v] = road.path[i]
        const dx = u - a,
          dz = v - b
        const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
        const distance = Math.hypot(a + t * dx - x, b + t * dz - z)
        if (distance < gap) {
          gap = distance
          along = road.distances[i - 1] + t * (road.distances[i] - road.distances[i - 1])
        }
      }
      if (gap > 4) return
      positions.push(along)
    }
    const start = Math.min(positions[0], positions.at(-1)!)
    const end = Math.max(positions[0], positions.at(-1)!)
    if (end - start >= 18) return { start, end }
  }
  readonly workSites: Location[] = []
  applyEvents(events: RoadEvent[]) {
    this.workSites.length = 0
    const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
    for (const r of this.affected) r.factor = 1
    this.affected.clear()
    for (const e of events) {
      const r = e.cnn && this.roads.get(e.cnn)
      if (!r || !e.active || !e.line || e.kind === 'Detour' || e.points.length < 2) continue
      const a = r.path[0],
        b = r.path.at(-1)!,
        u = e.points[0],
        v = e.points.at(-1)!
      const whole = Math.min(Math.max(dist(a, u), dist(b, v)), Math.max(dist(b, u), dist(a, v))) <= 15
      const span = whole ? { start: 0, end: r.length } : this.permitSpan(r, e.points)
      if (!span) continue
      if (e.kind === 'Roadwork' || e.kind === 'Lane closure') {
        const start = Math.max(14, span.start),
          end = Math.min(r.length - 14, span.end)
        for (let d = start; d <= end; d += 6)
          this.workSites.push(sample(r, d, Math.max(0, r.width * 0.5 - 0.32)))
      }
      r.factor = Math.min(r.factor, e.kind === 'Road closed' ? 0 : 0.55)
      this.affected.add(r)
    }
    this.queue = this.queue.filter((car) => {
      if (!car.lane.road.factor) return false
      if (car.next && !car.next.road.factor) {
        if (car.distance >= car.lane.road.length) return false
        car.next = route(car.lane, car.id)
      }
      return true
    })
    const barriers: Location[] = []
    for (const r of this.affected)
      if (!r.factor && r.length > 30) {
        barriers.push(sample(r, 13, 0), sample(r, r.length - 13, 0, true))
      }
    return barriers
  }

  // One cycle drives both the painted lenses and the stop lines. Drivers
  // already past the line can finish crossing on amber.
  signal(offset: number, eastWest: boolean) {
    const phase = (this.elapsed + offset + (eastWest ? 0 : 16)) % 32
    return phase < 14 ? 'green' : phase < 16 ? 'amber' : 'red'
  }

  private populate(x: number, z: number, minutes: number, reset: boolean) {
    const next = new Set<Road>(),
      key = cell(x, z, 200)
    for (let i = -3; i <= 3; i++)
      for (let j = -3; j <= 3; j++) for (const r of this.cells.get(key + i * 100000 + j) ?? []) next.add(r)
    if (reset) {
      this.queue = []
      this.active.clear()
    }
    this.parked = []
    this.capacity = 0
    for (const r of next) {
      const fraction = occupancy(minutes, r.rank)
      for (const station of r.spaces) {
        // Green at The Embarcadero: the first three pairs occupy the junction and crossing approach.
        if (r.id === 6438001 && Math.abs(station) <= 278) continue
        // Jefferson, Powell to Jones: F track on the north side.
        if ((r.id === 7457000 || r.id === 7456000 || r.id === 7455000) && station > 0) continue
        // F outbound track occupies the south curb of Beach and west curb of Jones.
        if (station < 0 && (r.id === 7602000 || r.id === 2842000 || r.id === 2841000 || r.id === 2840000)) continue
        // South crossing at Beach and Leavenworth.
        if (r.id === 8274000 && (station === -583 || station === 575)) continue
        // Columbus mouth and the painted island on Beach.
        if (r.id === 2844000 && Math.abs(station) > 400) continue
        // Beach at Polk: keep the museum cycle lane and crossings clear.
        if ((r.id === 2847000 && station >= 1175) ||
            (r.id === 2848000 && station > 0 && station <= 330) ||
            (r.id === 10587000 && station === -925)) continue
        // Exclude curb overlaps and two Francisco stalls inside Van Ness.
        if ((r.id === 13171101 && station === 126) || (r.id === 13171201 && station === 822) ||
            (r.id === 13172101 && (station === 825 || station === 885)) ||
            (r.id === 13172201 && (station === 155 || station === 214 || station === 274)) ||
            (r.id === 5770000 && (station === -1329 || station === 1328))) continue
        // The Lyon refuge occupies these two west-side spaces.
        if (r.id === 8583000 && (station === -308 || station === -368)) continue
        if (r.id === 7358000) continue
        if ((r.id === 145000 || r.id === 146000) && station > 0) continue
        // These spaces overlap surveyed curbs at the Richardson fork.
        if ((r.id === 11009101 && station === 935) || (r.id === 11009201 && station === 168) || (r.id === 8466000 && station === 369)) continue
        // Richardson narrows beside the surveyed Baker and Chestnut islands.
        if (r.id === 11009101 && station > 0 && station <= 367) continue
        if (r.id === 11009201 && station >= 740 && station <= 978) continue
        if (r.id === 11010201 || (r.id === 11010202 && station > 0 && station <= 502)) continue
        // Eastbound Brannan has a bike lane and turn pocket at Second.
        if (r.id === 3074000 && station < 0) continue
        // Keep car bodies clear of the two covered Brannan parklet bays.
        if (r.id === 3075000 && Math.abs(station + 380) < 65) continue
        // Reserve ±5 km of signed decimetres per block for stable collider IDs.
        const id = r.id * 100003 + station
        if (noise(id) >= fraction) continue
        const p = sample(
          r,
          Math.abs(station) / 10,
          parkingOffset(r.id, r.width, Math.sign(station), Math.abs(station) / 10),
          !r.oneWay && station < 0,
        )
        if (sq(x - p.x) + sq(z - p.z) < sq(470)) this.parked.push({ ...p, id, parked: true, braking: false })
      }
      const mid = sample(r, r.length / 2, 0)
      if (r.length >= 19 && sq(mid.x - x) + sq(mid.z - z) < sq(600))
        this.capacity += this.rate(r) * r.lanes.length
      if (!this.active.has(r)) this.seed(r, x, z, reset)
    }
    this.active = next
    this.lastX = x
    this.lastZ = z
    this.hour = Math.floor(minutes / 15)
  }

  private rate(r: Road) {
    // Vehicles present = hourly directional flow × time on this block.
    // Allow for junction delays and cap density for one simulated lane.
    if (!r.factor) return 0
    const volume = r.am + (r.pm - r.am) * this.pmWeight
    const effectiveSpeed = 0.72 * r.speed
    const spacing = (3600 * effectiveSpeed) / volume
    return r.length / Math.max(29, spacing)
  }
  private seed(r: Road, x: number, z: number, initial: boolean) {
    const target = this.volume * this.rate(r)
    if (r.length < 19) return
    for (const lane of r.lanes) {
      const seed = r.id ^ (lane.reverse ? 0x453a981b : 0) ^ this.serial
      const count = Math.floor(target + noise(seed))
      for (let i = 0; i < count; i++) {
        const id = Math.imul(seed, 379) + i
        const margin = Math.min(lane.stop, r.length * 0.45)
        const distance = margin + ((r.length - 2 * margin) * (i + 0.19 + 0.62 * noise(id))) / count
        const p = along(lane, distance)
        const d = sq(x - p.x) + sq(z - p.z)
        if (d > sq(600) || (!initial && d < sq(385))) continue
        if (!initial && this.queue.some((a) => sq(a.x - p.x) + sq(a.z - p.z) < sq(9))) continue
        const next = route(lane, id)
        if (!next) continue
        const cruise = 0.85 + 0.26 * noise(id + 172)
        this.queue.push({
          ...p,
          id,
          parked: false,
          braking: false,
          lane,
          next,
          distance,
          speed: 5,
          cruise,
          waiting: 0,
        })
      }
    }
  }

  tick(
    dt: number,
    x: number,
    z: number,
    minutes: number,
    holiday: boolean,
    wet: boolean,
    obstacles: Obstacle[],
    jump = false,
  ) {
    const moved = sq(this.lastX - x) + sq(this.lastZ - z)
    this.volume = demand(minutes, holiday)
    this.pmWeight = peakMix(minutes)
    this.elapsed += dt
    this.refill -= dt
    if (moved > sq(40) || jump || this.hour !== Math.floor(minutes / 15)) {
      if (jump) this.serial = Math.floor(minutes / 15)
      this.populate(x, z, minutes, jump || moved > sq(340))
    }
    if (this.refill <= 0) {
      this.serial++
      this.refill = 8
      // Replace departed traffic at the perimeter, well outside the draw radius.
      const occupied = new Set(this.queue.map((c) => c.lane.road))
      for (const r of this.active) {
        if (this.queue.length >= this.volume * this.capacity) break
        if (!occupied.has(r)) this.seed(r, x, z, false)
      }
    }

    const buckets = new Map<number, Driver[]>()
    // Check downstream space before committing to a turn. A queue at the
    // far signal of a very short connector must still be able to clear.
    const blocked = new Set<Lane>()
    for (const car of this.queue) {
      // Allow one car length plus the width of the crossing. A fixed
      // buffer can starve side streets on short one-way blocks.
      const clearance = 8 + car.lane.road.width / 2
      if (car.speed < 1 && car.distance < Math.min(clearance, car.lane.road.length - car.lane.stop))
        blocked.add(car.lane)
      const key = cell(car.x, car.z, 24)
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key)!.push(car)
    }
    const keep: Driver[] = []
    for (const car of this.queue) {
      if (sq(x - car.x) + sq(z - car.z) > sq(610)) continue
      const { lane } = car,
        r = lane.road
      let free = r.speed * r.factor * car.cruise * (wet ? 0.8 : 1)
      const remaining = r.length - car.distance
      let gap = Infinity
      const approaching = lane.exit.cross && remaining >= lane.stop - 1e-6 && remaining < lane.stop + 28
      if (approaching) {
        if (this.signal(lane.exit.phase, Math.abs(car.dx) > Math.abs(car.dz)) !== 'green')
          gap = remaining - lane.stop
        else if (car.next && exitBlocked(lane, car.next, blocked, obstacles)) {
          // Let a brief stop clear. If it persists, take an open turn
          // before entering the intersection, never through a closure.
          const alternative =
            car.waiting > 3 && route(lane, car.id, (option) => exitBlocked(lane, option, blocked, obstacles))
          if (alternative) car.next = alternative
          else gap = remaining - lane.stop
        }
      }
      const { next } = car
      if (next && remaining < 12 && next.dx * car.dx + next.dz * car.dz < 0.65) free = Math.min(free, 4.4)
      // Brake for queues, crossing traffic, the walker and nearby transit.
      const k = cell(car.x, car.z, 24)
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const nearby = buckets.get(k + i * 100000 + j)
          if (!nearby) continue
          for (const lead of nearby) {
            if (lead === car) continue
            const a = lead.x - car.x,
              b = lead.z - car.z
            const ahead = a * car.dx + b * car.dz
            if (ahead <= 0 || ahead > 22 || Math.abs(a * car.dz - b * car.dx) > 1.94) continue
            const dot = lead.dx * car.dx + lead.dz * car.dz
            if (dot < -0.6 || (dot < 0.6 && lead.id > car.id && lead.speed < 1)) continue
            gap = Math.min(gap, ahead - 5.65)
          }
        }
      for (const o of obstacles) {
        const a = o.x - car.x,
          b = o.z - car.z
        const ahead = a * car.dx + b * car.dz
        const clearance = o.half > 1 ? 2.35 : 1.4
        if (ahead > 0 && ahead < 30 && Math.abs(a * car.dz - b * car.dx) < clearance)
          gap = Math.min(gap, ahead - o.half - 3.1)
      }
      const target = Math.min(free, Math.sqrt(Math.max(0, 6 * gap)))
      car.braking = target < car.speed - 0.2 || target < 0.5
      car.speed = Math.min(
        Math.max(0, gap) / Math.max(0.001, dt),
        Math.max(car.speed - dt * 5, Math.min(target, car.speed + dt * 2.3)),
      )
      car.waiting = car.speed < 0.5 ? car.waiting + dt : 0
      car.distance += car.speed * dt
      if (car.distance >= r.length + (next ? turnRadius(lane, next) : 0)) {
        if (!next) continue
        car.distance -= r.length
        car.lane = next
        car.next = route(next, car.id)
      }
      position(car)
      keep.push(car)
    }
    this.queue = keep
    return { parked: this.parked, moving: this.queue }
  }
}

// Deck points are already ordered by direction of travel. Keep traffic on
// each surveyed level, even where the two decks share an XY centreline.
export function deckCars(decks: Pick<ApproachRoad, 'name' | 'points'>[]) {
  const routes = decks
    .map(({ points, name }, i) => {
      const stations = [0]
      let minX = Infinity,
        minZ = Infinity,
        maxX = -Infinity,
        maxZ = -Infinity,
        lanes = 5
      for (const [j, [x, z, , , n]] of points.entries()) {
        if (j) stations.push(stations[j - 1] + Math.hypot(x - points[j - 1][0], z - points[j - 1][1]))
        minX = Math.min(x, minX)
        minZ = Math.min(z, minZ)
        maxX = Math.max(x, maxX)
        maxZ = Math.max(z, maxZ)
        lanes = Math.min(lanes, n)
      }
      return {
        points,
        stations,
        lanes,
        minX,
        minZ,
        maxX,
        maxZ,
        name,
        elapsed: 0,
        factor: 1,
        id: i * 3931,
        length: stations.at(-1)!,
        speed: name === 'Golden Gate Bridge' ? 18 : lanes < 2 ? 13 : 23,
      }
    })
    .filter((r) => r.length > 120 && r.lanes > 0)
  let last: RoadEvent[] | undefined
  return (
    dt: number,
    x: number,
    z: number,
    demand: number,
    wet: boolean,
    draw: (car: Auto) => void,
    events?: RoadEvent[],
  ) => {
    // A single point on a freeway can be a ramp or another level. Only
    // apply disruptions on a matching named corridor and travel direction.
    if (last !== events) {
      last = events
      for (const r of routes) {
        r.factor = 1
        const first = r.points[0],
          end = r.points.at(-1)!
        const heading =
          r.name === 'Bay Bridge'
            ? end[0] > first[0]
              ? 'eastbound'
              : 'westbound'
            : r.name === 'Golden Gate Bridge'
              ? end[1] < first[1]
                ? 'northbound'
                : 'southbound'
              : r.name.toLowerCase()
        const highway =
          r.name === 'Bay Bridge' || r.name.startsWith('I-80 ')
            ? /^(I[- ]?80|Bay Bridge)\b/i
            : /Golden Gate Bridge|Presidio (Parkway|Viaduct)|Hwy 101/.test(r.name)
              ? /^US[- ]?101\b/i
              : r.name.startsWith('CA 1 ')
                ? /^CA[- ]?1\b/i
                : undefined
        if (!highway) continue
        for (const e of events ?? []) {
          if (
            !e.active ||
            e.cnn ||
            e.kind === 'Detour' ||
            !highway.test(e.road) ||
            !e.direction ||
            !heading.includes(e.direction) ||
            /ramp/i.test(e.detail)
          )
            continue
          if (!e.points.some(([x, z]) => r.points.some(([a, b]) => Math.hypot(x - a, z - b) < 100))) continue
          r.factor = Math.min(r.factor, e.kind === 'Road closed' ? 0 : 0.58)
        }
      }
    }
    for (const r of routes) {
      if (!r.factor) continue
      r.elapsed += dt * (wet ? 0.8 : 1) * r.factor
      if (x < r.minX - 400 || z < r.minZ - 400 || x > r.maxX + 400 || z > r.maxZ + 400) continue
      for (let lane = 0; lane < r.lanes; lane++) {
        const salt = r.id + lane * 491,
          speed = r.speed - lane * 1.25
        const spacing = r.length / Math.max(1, Math.floor(r.length / 44))
        const shift = (noise(salt + 1) * r.length + speed * r.elapsed) % r.length
        for (let s = 0; s < r.length - 0.1; s += spacing) {
          const id = salt + Math.round(s)
          if (noise(id + 717) > demand) continue
          const d = (s + shift + noise(id) * spacing * 0.42) % r.length
          let j = 1
          while (j < r.stations.length - 1 && r.stations[j] < d) j++
          const [a, b, y, w, n] = r.points[j - 1],
            [u, v, h, width, m] = r.points[j]
          const l = r.stations[j] - r.stations[j - 1]
          if (l < 0.01) continue
          const dx = (u - a) / l,
            dz = (v - b) / l,
            t = (d - r.stations[j - 1]) / l
          const offset = (lane - (r.lanes - 1) / 2) * Math.min(4.4, 2 * (((1 - t) * w) / n + (t * width) / m))
          const px = a + (u - a) * t - dz * offset,
            pz = b + (v - b) * t + dx * offset
          if (Math.abs(px - x) > 400 || Math.abs(pz - z) > 400) continue
          draw({
            id,
            dx,
            dz,
            x: px,
            z: pz,
            height: y + (h - y) * t,
            slope: (h - y) / l,
            parked: false,
            braking: false,
          })
        }
      }
    }
  }
}
