import type { Point } from '../geometry'

export const modes = ['bus', 'tram', 'cable', 'caltrain', 'bart', 'air'] as const
export type Mode = (typeof modes)[number]
export type Agency = 'muni' | 'caltrain' | 'bart'
type AircraftIdentity = { callsign?: string; aircraftType?: string; registration?: string }
export type Sample = AircraftIdentity & {
  vehicleId?: string
  heading?: number
  id: string
  kind: Mode
  route: string
  routeName?: string
  destination: string
  next: string
  x: number
  z: number
  dx: number
  dz: number
  speed: number
  path?: Path
  distance?: number
  reportedSpeed?: number
  source: 'Schedule' | 'Prediction' | 'Position' | 'ADS-B'
  road?: { height: number; slope: number; tunnel: boolean }
  altitude?: number
  climb?: number
  at?: number
}
// Bus paths on stacked highways carry the road elevation and cover flag.
export type Path = (
  | [x: number, z: number, metres: number]
  | [x: number, z: number, metres: number, height: number, tunnel: number]
)[]
type Pattern = [shape: string, route: string, destination: string, stops: string[], meters: number[]]
type Trip = [id: string, service: number, pattern: number, start: number, times: number]
type Calendar = [start: string, end: string, week: string, exceptions: Record<string, number>]
export type Schedule = {
  calendar: Calendar[]
  routes: Record<string, [Mode, string, string]>
  stops: Record<string, [string, number, number]>
  shapes: Record<string, Path>
  patterns: Pattern[]
  times: number[][]
  trips: Trip[]
}
export type Atlas = {
  land: Point[][]
  streets: Point[][]
  names?: string[]
  labels: [string, number, number][]
}
type Prediction = {
  canceled: boolean
  stops: Record<string, { arrive?: number; depart?: number; delay?: number; skipped: boolean }>
}
type Observation = { id: string; lat: number; lon: number; at: number; heading: number; speed: number }
type Fix = Observation & { trip?: string; route?: string }
type Flight = Observation & AircraftIdentity & { altitude: number; climb: number }
type Feed = {
  status: string
  provider?: 'adsb.fi' | 'adsb.lol'
  retryAt?: number
  reason?: string
  timestamp: number
  trips?: Record<string, Prediction>
  vehicles?: Fix[]
  aircraft?: Flight[]
}
export type Feeds = Partial<Record<Agency | 'air', Feed>>
export const agencies: Agency[] = ['muni', 'caltrain', 'bart']
const localDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})
// GTFS service days start 12 hours before local noon, even on a DST change.
// Keep yesterday's 24:xx and 25:xx trips alive across local midnight.
export function serviceDay(now: number) {
  const parts = Object.fromEntries(localDate.formatToParts(now * 1000).map((p) => [p.type, Number(p.value)]))
  const day = Date.UTC(parts.year, parts.month - 1, parts.day) / 1000
  const noon = day + 20 * 3600
  const localHour = Number(localDate.formatToParts(noon * 1000).find((p) => p.type === 'hour')!.value)
  return {
    day,
    epoch: noon - localHour * 3600,
    date: new Date(day * 1000).toISOString().slice(0, 10).replaceAll('-', ''),
    weekday: (new Date(day * 1000).getUTCDay() + 6) % 7,
  }
}
export function runs([start, end, week, exceptions]: Calendar, day: ReturnType<typeof serviceDay>) {
  const change = exceptions[day.date]
  return change ? change === 1 : start <= day.date && end >= day.date && week[day.weekday] === '1'
}

// Local Jacobian of the district's NAD83 / UTM 10N projection at Powell.
// Exact projected shapes are baked by Python. This approximation is for
// matching GPS observations and aircraft within the city.
export function project(lat: number, lon: number): Point {
  const e = (lon + 122.409171361) * 1000,
    n = (lat - 37.792042515) * 1000
  return [86.95368 * e + 17.43605 * n, 13.8362 * e - 109.57326 * n]
}
export function along(path: Path, d: number) {
  let lo = 0,
    hi = path.length - 1
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1
    if (path[m][2] <= d) lo = m
    else hi = m
  }
  const [x, z, a] = path[lo],
    [u, v, b] = path[hi]
  const f = Math.min(1, Math.max(0, (d - a) / Math.max(0.001, b - a)))
  const len = Math.hypot(u - x, v - z) || 1
  const position = { x: x + (u - x) * f, z: z + (v - z) * f, dx: (u - x) / len, dz: (v - z) / len }
  const y = path[lo][3],
    h = path[hi][3]
  if (y === undefined || h === undefined) return position
  const road = { height: y + f * (h - y), slope: (h - y) / len, tunnel: !!(path[lo][4] && path[hi][4]) }
  return { ...position, road }
}
// Orient the coach over its wheelbase. The short lateral jog to a station
// coordinate (notably at Bayshore) is not a change of running direction.
export function carAlong(
  path: Path,
  distance: number,
  size: number,
  index: number,
  count: number,
  terminal: boolean,
) {
  const spacing = size + 0.28
  let lead = distance
  if (terminal) {
    // Caltrain's San Francisco stop is at the buffer end of the platform.
    // Fit the entire consist inside the stub and ease back to the reported
    // distance by the end of the station approach.
    const rear = (count - 1) * spacing + size / 2
    lead += rear * Math.max(0, 1 - distance / (3 * rear))
    lead = Math.min(lead, path.at(-1)![2] - size / 2)
  }
  const d = lead - index * spacing
  const mid = along(path, d)
  const start = along(path, d - size * 0.45),
    end = along(path, Math.max(0, d) + size * 0.45)
  const span = Math.hypot(end.x - start.x, end.z - start.z)
  if (span > 0.01) {
    mid.dx = (end.x - start.x) / span
    mid.dz = (end.z - start.z) / span
  }
  mid.x += Math.min(0, d) * mid.dx
  mid.z += Math.min(0, d) * mid.dz
  return mid
}

function onShape(path: Path, x: number, z: number, dir?: { dx: number; dz: number }) {
  let best = Infinity,
    d = 0
  for (let i = 1; i < path.length; i++) {
    const [px, pz, pd] = path[i - 1],
      [qx, qz, qd] = path[i],
      vx = qx - px,
      vz = qz - pz
    const f = Math.max(0, Math.min(1, ((x - px) * vx + (z - pz) * vz) / (vx * vx + vz * vz || 1)))
    let error = (px + vx * f - x) ** 2 + (pz + vz * f - z) ** 2
    // The 28 traverses the same point on two decks. A northbound GPS
    // fix must favor the underpass over the return leg from the plaza.
    if (dir && path[i][3] !== undefined && error < 25 ** 2) {
      const cosine = (vx * dir.dx + vz * dir.dz) / (Math.hypot(vx, vz) || 1)
      error += 100 * (1 - Math.min(1, cosine))
    }
    if (error < best) {
      best = error
      d = pd + (qd - pd) * f
    }
  }
  return { d, best }
}
function heading(degrees: number) {
  const a = ((degrees + 9.04) * Math.PI) / 180
  return { dx: Math.sin(a), dz: -Math.cos(a) }
}

// Anchor interpolation to the last observed point on the route. A measured
// speed is useful briefly, then stop-to-stop running times give a better
// estimate. Caltrain supplies no speed in many vehicle reports.
export function advanceOnRoute(
  meters: number[],
  times: number[],
  start: number,
  age: number,
  measured?: number,
) {
  const reported = measured === undefined ? undefined : Math.min(45, Math.max(0, measured))
  const initial = reported === undefined ? 0 : Math.min(age, 10)
  let remaining = age - initial
  let distance = start + initial * (reported ?? 0)
  for (let i = 1; i < meters.length; i++) {
    if (distance >= meters[i]) continue
    const seconds = times[2 * i] - times[2 * i - 1]
    const speed = Math.min(45, (meters[i] - meters[i - 1]) / Math.max(1, seconds))
    if (speed <= 0) continue
    const travel = (meters[i] - distance) / speed
    if (remaining < travel) {
      return {
        distance: distance + remaining * speed,
        speed: age < 10 && reported !== undefined ? reported : speed,
        next: i,
      }
    }
    distance = meters[i]
    remaining -= travel + Math.max(0, times[2 * i + 1] - times[2 * i])
    if (remaining < 0) return { distance, speed: 0, next: Math.min(i + 1, meters.length - 1) }
  }
  return { distance: Math.max(start, meters[meters.length - 1]), speed: 0, next: meters.length - 1 }
}

// Absolute predictions take precedence. For BART, propagate the first
// upcoming delay backwards to the preceding stop for interpolation.
function adjusted(base: number[], stops: string[], start: number, pred: Prediction) {
  let delay = 0
  for (let j = 0; j < stops.length; j++) {
    const p = pred.stops[stops[j]]
    if (p && !p.skipped) {
      delay = p.delay ?? (p.arrive !== undefined ? p.arrive - start - base[2 * j] : 0)
      break
    }
  }
  const t = []
  let last = -Infinity
  for (let j = 0; j < stops.length; j++) {
    const p = pred.stops[stops[j]]
    delay = p?.delay ?? delay
    const a = Math.max(last, p?.arrive !== undefined ? p.arrive - start : base[j * 2] + delay)
    last = Math.max(a, p?.depart !== undefined ? p.depart - start : base[j * 2 + 1] + delay)
    t.push(a, p?.skipped ? a : last)
    delay = last - base[j * 2 + 1]
  }
  return t
}
function scheduled(
  agency: Agency,
  s: Schedule,
  trip: Trip,
  epoch: number,
  now: number,
  feed?: Feed,
): Sample | undefined {
  const [id, , pi, start, ti] = trip
  const [sid, r, dest, stops, meters] = s.patterns[pi]
  const pred = feed?.trips?.[id]
  if (pred?.canceled) return
  const t = now - epoch - start
  const offsets = pred ? adjusted(s.times[ti], stops, epoch + start, pred) : s.times[ti]
  if (t < offsets[0] || t > offsets[offsets.length - 1]) return
  let j = 0
  while (j + 1 < stops.length && offsets[j * 2 + 2] <= t) j++
  const k = Math.min(j + 1, stops.length - 1),
    span = offsets[k * 2] - offsets[j * 2 + 1]
  const speed = span > 0 && t >= offsets[j * 2 + 1] ? (meters[k] - meters[j]) / span : 0
  const d = meters[j] + speed * Math.max(0, t - offsets[j * 2 + 1])
  const [kind, route, routeName] = s.routes[r]
  const loc = along(s.shapes[sid], d)
  return {
    id: agency + '-' + id,
    kind,
    route,
    routeName,
    destination: dest,
    next: s.stops[stops[k]][0],
    ...loc,
    path: s.shapes[sid],
    distance: d,
    speed,
    source: pred ? 'Prediction' : 'Schedule',
    at: pred ? feed?.timestamp : undefined,
  }
}

export function fresh(f: Feed | undefined, now: number, ttl: number) {
  return f && f.timestamp > 0 && now - f.timestamp < ttl && now - f.timestamp >= -30 ? f : undefined
}
export class Network {
  feeds: Feeds = {}
  private today = -1
  private active: { agency: Agency; trip: Trip; epoch: number }[] = []
  private lookup = new Map<string, Trip>()
  expired: Agency[] = []
  readonly tables: Record<Agency, Schedule>
  readonly atlas: Atlas
  constructor(tables: Record<Agency, Schedule>, atlas: Atlas) {
    this.tables = tables
    this.atlas = atlas
    for (const a of agencies) for (const trip of tables[a].trips) this.lookup.set(a + '-' + trip[0], trip)
  }
  private select(now: number) {
    const current = serviceDay(now)
    if (current.day === this.today) return
    this.today = current.day
    this.active = []
    this.expired = []
    for (const a of agencies) {
      const schedule = this.tables[a]
      if (!schedule.calendar.some(([start, end]) => start <= current.date && current.date <= end))
        this.expired.push(a)
      for (const day of [current, serviceDay(current.epoch - 6 * 3600)]) {
        const enabled = schedule.calendar.map((c) => runs(c, day))
        for (const trip of schedule.trips)
          if (enabled[trip[1]]) this.active.push({ agency: a, trip, epoch: day.epoch })
      }
    }
  }
  private observe(
    a: Agency,
    v: Fix,
    now: number,
    vehicles: Map<string, Sample>,
    muniIds: Map<string, string>,
  ) {
    if (now - v.at > 165 || v.at > now + 30) return
    const s = this.tables[a]
    let id = a + '-' + v.trip
    // The live regional feed can use _M21 while the same trip is active
    // in the local _M11 calendar. Replace only a matching route and trip.
    if (a === 'muni' && v.trip && !vehicles.has(id)) {
      const activeId = muniIds.get(v.trip.replace(/_M\d+$/, ''))
      const activeTrip = activeId && this.lookup.get(activeId)
      if (activeId && activeTrip && (!v.route || s.patterns[activeTrip[2]][1] === v.route)) id = activeId
    }
    const trip = this.lookup.get(id)
    const pattern = trip && s.patterns[trip[2]]
    const routeId = pattern?.[1] ?? v.route
    if (!routeId) return
    const route = s.routes[routeId]
    if (!route) return
    const [kind, label] = route
    const [x, z] = project(v.lat, v.lon)
    let match = vehicles.get(id)
    if (!match && !trip) {
      // A regional identifier can differ from the local timetable ID.
      let best = 450
      for (const sample of vehicles.values()) {
        if (sample.kind !== kind || sample.route !== label || sample.source !== 'Schedule') continue
        const d = Math.hypot(sample.x - x, sample.z - z)
        if (d < best) {
          match = sample
          best = d
        }
      }
    }
    const age = Math.max(0, now - v.at)
    const speed = Math.min(45, Math.max(0, v.speed ?? match?.speed ?? 0))
    const dist = speed * Math.min(age, 35)
    const dir = Number.isFinite(v.heading) ? heading(v.heading) : { dx: match?.dx ?? 1, dz: match?.dz ?? 0 }
    let loc = { x: x + dir.dx * dist, z: z + dir.dz * dist, ...dir }
    let distance: number | undefined
    // A nearby vehicle on the same line may be going the other way.
    // Only a trip match can supply passenger-facing stop information.
    let next = trip ? (match?.next ?? '') : ''
    let velocity = age > 35 ? 0 : speed
    if (pattern && trip) {
      const path = s.shapes[pattern[0]],
        offset = onShape(path, x, z, Number.isFinite(v.heading) ? dir : match)
      if (offset.best < 100 ** 2) {
        // Do not turn an explicit stop into motion as the report ages.
        const staged =
          (a === 'caltrain' && v.speed === 0) ||
          (offset.d <= pattern[4][0] + 25 && (v.speed ?? 0) === 0 && !match)
        const estimate = advanceOnRoute(
          pattern[4],
          s.times[trip[4]],
          offset.d,
          staged ? 0 : age,
          staged ? 0 : v.speed,
        )
        distance = estimate.distance
        loc = along(path, estimate.distance)
        velocity = estimate.speed
        next = s.stops[pattern[3][estimate.next]][0]
      }
    }
    if (match) vehicles.delete(match.id)
    const key = trip ? id : a + '-gps-' + v.id
    vehicles.set(key, {
      id: key,
      kind,
      route: label,
      routeName: route[2],
      destination: pattern?.[2] ?? '',
      next,
      ...loc,
      speed: velocity,
      path: pattern && distance !== undefined ? s.shapes[pattern[0]] : undefined,
      distance,
      vehicleId: v.id,
      reportedSpeed: v.speed,
      source: 'Position',
      at: v.at,
    })
  }
  sample(now: number, replay = false) {
    this.select(now)
    const data: Feeds = replay ? {} : this.feeds
    const bart = fresh(data.bart, now, 150)
    const vehicles = new Map<string, Sample>()
    const muniIds = new Map<string, string>()
    const departures = new Map<string, number>()
    for (const { agency, trip, epoch } of this.active) {
      const elapsed = now - epoch - trip[3]
      const times = this.tables[agency].times[trip[4]]
      if (
        (elapsed < 0 || elapsed > times[times.length - 1]) &&
        !(agency === 'bart' && bart?.trips?.[trip[0]])
      )
        continue
      const v = scheduled(agency, this.tables[agency], trip, epoch, now, agency === 'bart' ? bart : undefined)
      if (v) {
        vehicles.set(v.id, v)
        if (agency === 'muni') muniIds.set(trip[0].replace(/_M\d+$/, ''), v.id)
        if (agency === 'caltrain') departures.set(trip[0], epoch + trip[3] + times[1])
      }
    }
    for (const v of fresh(data.muni, now, 165)?.vehicles ?? [])
      this.observe('muni', v, now, vehicles, muniIds)
    // 511 assigns train numbers to equipment in the terminal well before
    // departure. A fix may refine an active trip, never start a new one.
    // Also reject pre-departure fixes still cached when a trip starts.
    for (const v of fresh(data.caltrain, now, 165)?.vehicles ?? []) {
      if (!v.trip) continue
      const departure = departures.get(v.trip)
      if (departure === undefined || now < departure || v.at < departure) continue
      const previous = vehicles.get('caltrain-' + v.trip)
      if (previous?.at !== undefined && previous.at >= v.at) continue
      this.observe('caltrain', v, now, vehicles, muniIds)
    }
    for (const v of fresh(data.air, now, 75)?.aircraft ?? []) {
      const age = now - v.at
      if (age > 75 || age < -15) continue
      const [u, w] = project(v.lat, v.lon),
        { dx, dz } = heading(v.heading),
        d = v.speed * age
      const altitude = v.altitude + v.climb * age
      if (altitude < 50) continue
      const id = 'air-' + v.id
      vehicles.set(id, {
        id,
        kind: 'air',
        callsign: v.callsign,
        aircraftType: v.aircraftType,
        registration: v.registration,
        heading: v.heading,
        route: 'Aircraft',
        destination: '',
        next: '',
        x: u + dx * d,
        z: w + dz * d,
        dx,
        dz,
        altitude,
        climb: v.climb,
        speed: v.speed,
        at: v.at,
        source: 'ADS-B',
      })
    }
    return [...vehicles.values()]
  }
}

export function airStatus(feed: Feed | undefined, now: number, count: number, replay: boolean) {
  if (replay) return 'Off in replay'
  if (!feed) return 'Checking aircraft…'
  if (count && fresh(feed, now, 75)) {
    const ago = Math.max(0, Math.round(now - feed.timestamp))
    return (feed.status === 'ok' ? 'ADS-B' : 'Cached') + ' · ' + ago + 's ago'
  }
  if (feed.status === 'ok' && fresh(feed, now, 75)) return 'No nearby flights'
  const wait = Math.ceil((feed.retryAt ?? 0) - now)
  const message =
    feed.reason === 'rate limited'
      ? 'Rate limited'
      : feed.status === 'offline'
        ? 'Relay offline'
        : feed.status === 'ok'
          ? 'Refreshing'
          : 'Retrying'
  return wait > 0 ? message + ' · ' + (wait >= 120 ? Math.ceil(wait / 60) + 'm' : wait + 's') : message
}

export function airUpdate(previous: Feed | undefined, incoming: Feed | undefined, now: number): Feed {
  if (
    incoming?.status === 'ok' &&
    fresh(incoming, now, 75) &&
    Array.isArray(incoming.aircraft) &&
    (!fresh(previous, now, 75) || incoming.timestamp >= (previous?.timestamp ?? 0))
  )
    return incoming
  // A network error must not immediately clear the sky. Never move the
  // timestamp forward or hold flights past their observation expiry.
  const cached = fresh(previous, now, 75)
  const latest = fresh(incoming, now, 75)
  const chosen = !latest?.aircraft || (cached && cached.timestamp > latest.timestamp) ? cached : latest
  return {
    status: incoming ? 'unavailable' : 'offline',
    provider: chosen?.provider ?? incoming?.provider,
    retryAt: incoming?.retryAt,
    reason: incoming?.reason,
    timestamp: chosen?.timestamp ?? 0,
    aircraft: chosen?.aircraft,
  }
}

async function json(path: string, signal?: AbortSignal) {
  const r = await fetch(path, { signal })
  if (!r.ok || !r.headers.get('content-type')?.includes('application/json')) throw Error(path)
  return r.json()
}
export async function network() {
  const [muni, bart, caltrain, atlas] = await Promise.all(
    ['muni', 'bart', 'caltrain', 'map'].map((k) => json('./transit/' + k + '.json')),
  )
  const n = new Network({ muni, bart, caltrain }, atlas)
  for (const name of [...agencies, 'air'] as const) {
    let timer: ReturnType<typeof setTimeout>,
      polling = false
    const poll = async () => {
      if (polling) return
      polling = true
      clearTimeout(timer)
      if (!document.hidden) {
        try {
          const response = await json(
            './api/traffic/' + name,
            name === 'air' ? AbortSignal.timeout(13000) : undefined,
          )
          n.feeds[name] = name === 'air' ? airUpdate(n.feeds.air, response, Date.now() / 1000) : response
        } catch {
          n.feeds[name] =
            name === 'air'
              ? airUpdate(n.feeds.air, undefined, Date.now() / 1000)
              : { status: 'offline', timestamp: 0 }
        }
      }
      polling = false
      timer = setTimeout(poll, name === 'air' ? 10500 : name === 'bart' ? 16000 : 14000)
    }
    if (name === 'air')
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) void poll()
      })
    void poll()
  }
  return n
}
