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
export type Ferry = {
  id: string
  agency: string
  route: string
  point: Point
  heading?: number
  speed?: number
  at: number
}
type Items = {
  wind: { speed: number; direction: number; gust?: number }
  waves: { meters: number; period?: number }
  temperature: { degrees: number }
  quality: { aqi: number; pm?: number }
  quakes: { mag: number; place: string; at: number; point: Point }
  ferries: Ferry
  disruptions: { title: string; detail: string; routes: string[]; end?: number }
  garages: { id: string; name: string; capacity: number; address: string; asOf?: string }
  vacancies: { id: string; name: string; free: number; at: number }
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
  wind: [300, 1800],
  temperature: [300, 1800],
  waves: [600, 10800],
  quality: [1800, 7200],
  quakes: [300, 900],
  ferries: [70, 180],
  disruptions: [300, 900],
  garages: [21600, 86400],
  vacancies: [300, 900],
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
  const one = <K extends 'wind' | 'temperature' | 'quality' | 'waves'>(key: K) => {
    const feed = usable(feeds, key, now)
    if (feed?.items[0]) return { ...feed.items[0], at: feed.timestamp }
  }
  const ferries = usable(feeds, 'ferries', now)
  const disruptions = usable(feeds, 'disruptions', now)
  const quakes = usable(feeds, 'quakes', now)
  const garages = usable(feeds, 'garages', now)
  const vacancies = usable(feeds, 'vacancies', now)?.items.filter((g) => g.at > now - 900 && g.at <= now + 90)
  const stock = new Map(vacancies?.map((g) => [g.id, g]))
  return {
    wind: one('wind'),
    waves: one('waves'),
    temperature: one('temperature'),
    quality: one('quality'),
    quakes: quakes?.items
      .filter((q) => q.at > now - 86400 && q.at <= now)
      .map((q) => ({ ...q, point: pos(q.point) })),
    quakeAt: quakes?.timestamp,
    disruptions: disruptions?.items.filter((a) => !a.end || a.end > now),
    disruptionAt: disruptions?.timestamp,
    garages: garages?.items.map((g) => ({ ...g, stock: stock.get(g.id) })),
    vacancies: vacancies?.filter((v) => !garages?.items.some((g) => g.id === v.id)),
    ferries: ferries?.items
      .filter((f) => f.at > now - 180 && f.at <= now + 30)
      .map((f) => ({ ...f, id: 'ferry:' + f.id, point: pos(f.point) })),
    ferryAt: ferries?.timestamp,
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
      const response = await fetch((name === 'ferries' ? './api/traffic/' : './api/city/') + name, {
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
