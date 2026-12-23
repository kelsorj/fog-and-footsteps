// Only return fields displayed or used in the game. In particular, the 511
// Events response includes a copy of the API key in its pagination links.
import { endpoint } from './feeds.mjs'
import { observations } from './observations.mjs'
import { freewaySpeeds } from './pems.mjs'

const seconds = (iso) => Date.parse(iso) / 1000
const now = () => Math.floor(Date.now() / 1000)
const text = (s) => (typeof s === 'string' ? s.trim().slice(0, 400) : '')
function validPoint(pair) {
  return Array.isArray(pair) && pair.every(Number.isFinite) && pair.length === 2
}
function local([lon, lat]) {
  return lon > -122.533 && lon < -122.343 && lat > 37.707 && lat < 37.835
}
function geometry(g) {
  const points = g?.type === 'Point' ? [g.coordinates] : g?.coordinates
  if (!Array.isArray(points) || !points.every(validPoint) || !points.some(local)) return
  // A MultiPoint often gives just the two ends of a highway disruption.
  // Never draw a straight line through intervening blocks.
  return g.type === 'LineString' ? points : points.filter(local)
}
function snapshot(items, timestamp = now()) {
  return { timestamp, items }
}

export function workZones(data) {
  const items = []
  const stamp = seconds(data.road_event_feed_info?.update_date)
  if (!Number.isFinite(stamp)) throw Error('missing update')
  for (const f of data.features) {
    const p = f?.properties,
      c = p?.core_details
    const points = geometry(f?.geometry)
    if (!points || !c || !f.id || !['active', 'pending', 'planned'].includes(p.event_status)) continue
    const start = seconds(p.start_date),
      end = seconds(p.end_date)
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue
    // SFMTA identifiers encode the permit, street segment (CNN), and date.
    const match = /^SF-\d+-(\d+)-\d{8}$/.exec(f.id)
    const kind =
      c.event_type === 'detour'
        ? 'Detour'
        : p.vehicle_impact === 'all-lanes-closed'
          ? 'Road closed'
          : p.vehicle_impact === 'some-lanes-closed'
            ? 'Lane closure'
            : 'Roadwork'
    items.push({
      id: String(f.id),
      points,
      cnn: match ? Number(match[1]) : undefined,
      line: f.geometry.type === 'LineString',
      kind,
      road: text(c.road_names?.[0]),
      direction: text(c.direction),
      detail:
        text(c.description) ||
        [p.beginning_cross_street, p.ending_cross_street].map(text).filter(Boolean).join(' – '),
      active: p.event_status === 'active',
      start,
      end,
    })
  }
  return snapshot(items, stamp)
}

export function incidents(data) {
  const items = []
  for (const e of data.events) {
    const points = geometry(e?.geography)
    if (!points || !e.id || !['ACTIVE', 'PLANNED'].includes(e.status)) continue
    const r = e.roads?.[0]
    const kind =
      r?.state === 'ALL_LANES_CLOSED'
        ? 'Road closed'
        : r?.state === 'SOME_LANES_CLOSED'
          ? 'Lane closure'
          : e.event_type === 'CONSTRUCTION'
            ? 'Roadwork'
            : e.event_type === 'ACCIDENT'
              ? 'Collision'
              : 'Incident'
    const intervals = (e.schedule?.intervals ?? []).map((s) => s.split('/').map(seconds))
    const period = intervals.find(([a, b]) => a <= now() && b > now()) ?? intervals.find(([a]) => a > now())
    if (intervals.length && !period) continue
    items.push({
      id: text(e['+source_id']) || String(e.id),
      kind,
      road: text(r?.name),
      detail: text(e.headline),
      points,
      line: e.geography.type === 'LineString',
      direction: text(r?.direction).toLowerCase(),
      active: e.status === 'ACTIVE',
      start: period?.[0],
      end: period?.[1],
    })
  }
  return snapshot(items)
}

export function docks(info, status) {
  const stations = new Map(info.data.stations.map((s) => [s.station_id, s]))
  const items = []
  for (const s of status.data.stations) {
    const i = stations.get(s.station_id)
    if (!i || !s.is_installed || !validPoint([i.lon, i.lat]) || !local([i.lon, i.lat])) continue
    if (
      ![s.num_bikes_available, s.num_docks_available, s.last_reported].every(
        (n) => Number.isInteger(n) && n >= 0,
      )
    )
      continue
    items.push({
      id: s.station_id,
      name: text(i.name),
      point: [i.lon, i.lat],
      at: s.last_reported,
      bikes: s.num_bikes_available,
      docks: s.num_docks_available,
      rent: !!s.is_renting,
      returns: !!s.is_returning,
      electric: Number.isInteger(s.num_ebikes_available) ? s.num_ebikes_available : undefined,
    })
  }
  if (!items.length) throw Error('empty station feed')
  return snapshot(items, status.last_updated)
}

export function warnings(data) {
  const items = []
  for (const f of data.features) {
    const p = f?.properties
    if (p?.status !== 'Actual' || p.messageType === 'Cancel' || !text(p.event)) continue
    const expires = seconds(p.expires)
    if (!Number.isFinite(expires)) continue
    items.push({
      name: text(p.event),
      onset: seconds(p.onset),
      ends: seconds(p.ends),
      expires,
      headline: text(p.headline),
    })
  }
  return snapshot(items)
}

export function water(data) {
  if (data.metadata?.id !== '9414290') throw Error('wrong station')
  const samples = data.data
    .filter((p) => String(p.v ?? '').trim() && Number.isFinite(+p.v) && Math.abs(+p.v) < 4)
    .map((p) => ({ at: seconds(p.t.replace(' ', 'T') + 'Z'), level: +p.v }))
    .filter((p) => Number.isFinite(p.at))
    .sort((a, b) => a.at - b.at)
  const last = samples.at(-1)
  if (!last) throw Error('missing water level')
  const prev = samples.find((p) => last.at - p.at <= 1800 && last.at - p.at >= 360)
  const change = prev ? last.level - prev.level : undefined
  return snapshot(
    [
      {
        level: last.level,
        trend:
          change === undefined ? '' : Math.abs(change) < 0.01 ? 'Steady' : change > 0 ? 'Rising' : 'Falling',
      },
    ],
    last.at,
  )
}

export function citySources(token, fetcher = fetch) {
  const json = (url, decode, interval) =>
    endpoint(
      url,
      (bytes) => decode(JSON.parse(new TextDecoder().decode(bytes))),
      interval,
      (address, options) =>
        fetcher(address, {
          ...options,
          headers: { 'User-Agent': 'SF-Walk/1.0 (https://github.com/kelsorj/fog-and-footsteps)' },
        }),
    )
  const regional = (path, decode, interval) =>
    json(
      token &&
        'https://api.511.org/traffic/' + path + '?api_key=' + encodeURIComponent(token) + '&format=json',
      decode,
      interval,
    )
  const gbfs = 'https://gbfs.lyft.com/gbfs/1.1/bay/en/station_'
  const stationList = json(gbfs + 'information.json', (d) => snapshot(d.data.stations), 3600)
  const counts = json(gbfs + 'status.json', (d) => snapshot(d.data.stations, d.last_updated), 60)
  return {
    ...observations(token, fetcher, json),
    speeds: endpoint(
      'https://pems.dot.ca.gov/feeds/D4/Data/5min/5minagg_latest.txt',
      freewaySpeeds,
      300,
      fetcher,
    ),
    incidents: regional('events', incidents, 120),
    closures: regional('wzdx', workZones, 300),
    stations: async () => {
      const [names, stock] = await Promise.all([stationList(), counts()])
      if (!names.items || !stock.items) return { status: 'unavailable' }
      const asFeed = (feed) => ({ data: { stations: feed.items }, last_updated: feed.timestamp })
      return { ...docks(asFeed(names), asFeed(stock)), status: stock.status }
    },
    alerts: json('https://api.weather.gov/alerts/active?zone=CAC075', warnings, 180),
    tide: json(
      'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?station=9414290&product=water_level&range=1&datum=MSL&time_zone=gmt&units=metric&format=json&application=SFwalk',
      water,
      300,
    ),
  }
}

export function cityMiddleware(token) {
  const feeds = citySources(token)
  return async (req, res, next) => {
    const name = req.url?.match(
      /^\/api\/city\/(stations|incidents|closures|alerts|tide|speeds|wind|waves|temperature|quality|quakes|disruptions|garages|vacancies)$/,
    )?.[1]
    if (!name || req.method !== 'GET') return next()
    const data = await feeds[name]().catch(() => ({ status: 'unavailable' }))
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(data))
  }
}
