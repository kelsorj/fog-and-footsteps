import type { Point } from './geometry'

type Station = {
  id: string
  name: string
  point: Point
  bikes: number
  electric?: number
  docks: number
  rent: boolean
  returns: boolean
  at: number
}
export type RoadEvent = {
  id: string
  road: string
  detail: string
  direction: string
  active: boolean
  points: Point[]
  line: boolean
  cnn?: number
  start?: number
  end?: number
  kind: string
}
type Warning = { name: string; headline: string; onset?: number; ends?: number; expires: number }
type Tide = { level: number; trend: string }
export type FreewaySpeed = { route: string; dir: string; point: Point; mph: number }
type Items = {
  speeds: FreewaySpeed
  stations: Station
  closures: RoadEvent
  incidents: RoadEvent
  tide: Tide
  alerts: Warning
}
type Feed = keyof Items
type Report<T> = { timestamp: number; status: string; items: T[] }
type Reports = { [K in Feed]?: Report<Items[K]> }
type Project = (lat: number, lon: number) => Point

// Poll cadence and maximum age, in seconds. Use wall time even when the user
// moves the simulation clock. Never carry a closure or a full rack into replay.
const limits = {
  speeds: [300, 1800],
  stations: [60, 300],
  closures: [300, 1800],
  incidents: [120, 480],
  tide: [300, 1800],
  alerts: [180, 600],
}
function usable<K extends Feed>(feeds: Reports, name: K, now: number): Report<Items[K]> | undefined {
  const f = feeds[name]
  if (f && f.timestamp > now - limits[name][1] && f.timestamp <= now + 90 && Array.isArray(f.items))
    return f as Report<Items[K]>
}
export function snapshot(feeds: Reports, now: number, project: Project) {
  const speeds = usable(feeds, 'speeds', now),
    stations = usable(feeds, 'stations', now),
    closures = usable(feeds, 'closures', now),
    incidents = usable(feeds, 'incidents', now)
  const tide = usable(feeds, 'tide', now),
    alerts = usable(feeds, 'alerts', now)
  const pos = ([lon, lat]: Point) => project(lat, lon)
  const bikes = stations?.items
    .filter((s) => s.at > now - 900 && s.at <= now + 90)
    .map((s) => ({ ...s, id: 'bike:' + s.id, point: pos(s.point) }))
  const index = new Map<string, RoadEvent>()
  for (const e of [...(incidents?.items ?? []), ...(closures?.items ?? [])]) {
    if (e.end && e.end <= now) continue
    const existing = index.get(e.id)
    index.set(e.id, {
      ...e,
      id: 'road:' + e.id,
      points: e.points.map(pos),
      kind: e.kind === 'Roadwork' && existing ? existing.kind : e.kind,
      detail: e.detail || existing?.detail || '',
      active: e.active && (!e.start || e.start <= now),
    })
  }
  const roads = incidents || closures ? [...index.values()] : undefined
  return {
    speeds: speeds?.items.map((s) => ({ ...s, point: pos(s.point) })),
    speedAt: speeds?.timestamp,
    bikes,
    roads,
    partial: !closures || !incidents,
    needKey: feeds.incidents?.status === 'unconfigured',
    bikeAt: stations?.timestamp,
    roadAt: Math.min(incidents?.timestamp ?? Infinity, closures?.timestamp ?? Infinity),
    tide: tide?.items[0] && { ...tide.items[0], at: tide.timestamp },
    alerts: alerts?.items.filter((a) => a.expires > now && (!a.ends || a.ends > now)),
  }
}

export class CityFeeds {
  private feeds: Reports = {}
  private next = 0
  private project: Project
  data: ReturnType<typeof snapshot>
  constructor(project: Project) {
    this.project = project
    this.data = snapshot({}, Date.now() / 1000, project)
    for (const name of Object.keys(limits) as Feed[]) void this.poll(name)
  }
  private async poll(name: Feed) {
    try {
      const response = await fetch('./api/city/' + name, {
        cache: 'no-store',
        signal: AbortSignal.timeout(9000),
      })
      if (response.ok) {
        const feed = await response.json()
        if (feed.status === 'unconfigured' || Array.isArray(feed.items)) {
          this.feeds[name] = feed
          this.next = 0
        }
      }
    } catch {
      /* Each provider has its own expiry and retry timer. */
    }
    window.setTimeout(() => void this.poll(name), limits[name][0] * 1000)
  }
  tick() {
    const now = Date.now() / 1000
    if (now < this.next) return
    this.next = now + 15
    this.data = snapshot(this.feeds, now, this.project)
  }
}
