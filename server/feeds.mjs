// Fixed upstreams only. Never forward a client-supplied URL or expose a 511 key.
import gtfs from 'gtfs-realtime-bindings'
import { aircraftSource, localAircraftRequest } from './aircraft.mjs'
export { flights } from './aircraft.mjs'
const { FeedMessage } = gtfs.transit_realtime
const city = (lat, lon) =>
  Number.isFinite(lat) && Number.isFinite(lon) && lat > 37.62 && lat < 37.91 && lon > -122.59 && lon < -122.25

export function predictions(buffer) {
  const message = FeedMessage.decode(buffer)
  const trips = {}
  for (const { tripUpdate: u } of message.entity) {
    if (!u?.trip?.tripId) continue
    const stops = {}
    for (const stop of u.stopTimeUpdate) {
      const a = stop.arrival,
        d = stop.departure
      if (!stop.stopId || stop.scheduleRelationship === 2) continue
      stops[stop.stopId] = {
        arrive: Number(a?.time) || undefined,
        depart: Number(d?.time) || undefined,
        delay:
          a && Object.hasOwn(a, 'delay') ? a.delay : d && Object.hasOwn(d, 'delay') ? d.delay : undefined,
        skipped: stop.scheduleRelationship === 1,
      }
    }
    trips[u.trip.tripId] = { canceled: u.trip.scheduleRelationship === 3, stops }
  }
  return { timestamp: Number(message.header.timestamp), trips }
}
export function positions(buffer) {
  const message = FeedMessage.decode(buffer)
  const timestamp = Number(message.header.timestamp)
  const vehicles = []
  for (const { id, vehicle: v } of message.entity) {
    const p = v?.position
    if (!p || !city(p.latitude, p.longitude)) continue
    vehicles.push({
      id: v.vehicle?.id || id,
      trip: v.trip?.tripId,
      route: v.trip?.routeId,
      lat: p.latitude,
      lon: p.longitude,
      heading: Object.hasOwn(p, 'bearing') ? p.bearing : undefined,
      speed: Object.hasOwn(p, 'speed') ? p.speed : undefined,
      at: Number(v.timestamp) || timestamp,
    })
  }
  return { timestamp, vehicles }
}
// Concurrent tabs share the same request and quota. Keep the last observation
// through a brief outage. Clients enforce per-source expiry by observation time.
export function endpoint(url, decode, seconds, fetcher) {
  let next = 0,
    inflight,
    last
  return async () => {
    if (!url) return { status: 'unconfigured' }
    if (inflight) return inflight
    if (Date.now() < next) return last
    next = Date.now() + seconds * 1000
    inflight = (async () => {
      let reason = 'feed unavailable'
      try {
        const response = await fetcher(url, { signal: AbortSignal.timeout(6500), redirect: 'error' })
        if (!response.ok) {
          if ([401, 403].includes(response.status)) reason = 'key rejected'
          if (response.status === 429) {
            reason = 'rate limited'
            const retry = response.headers.get('retry-after')
            const until = Number(retry) > 0 ? Date.now() + Number(retry) * 1000 : Date.parse(retry)
            next = Math.max(next, until || Date.now() + 3600000)
          }
          throw new Error('feed unavailable')
        }
        const feed = decode(new Uint8Array(await response.arrayBuffer()))
        if (!feed.timestamp) throw new Error('missing timestamp')
        last = { ...feed, status: 'ok' }
      } catch {
        last = { ...last, status: 'unavailable', reason }
      }
      return last
    })()
    try {
      return await inflight
    } finally {
      inflight = undefined
    }
  }
}

export function sources(token, fetcher = fetch, airOptions) {
  // One regional snapshot carries multiple agencies, sharing quota and timestamps.
  // Unassigned vehicles have no agency prefix and must not be attributed to any operator.
  const regional = endpoint(
    token && 'https://api.511.org/transit/vehiclepositions?agency=RG&api_key=' + encodeURIComponent(token),
    positions,
    70,
    fetcher,
  )
  const transit = (agency) => async () => {
    const feed = await regional()
    if (!feed.vehicles) return feed
    const prefix = agency + ':'
    const vehicles = []
    const local = (id) => (id?.startsWith(prefix) ? id.slice(prefix.length) : undefined)
    for (const v of feed.vehicles) {
      if (!(v.trip || v.route)?.startsWith(prefix)) continue
      vehicles.push({ ...v, trip: local(v.trip), route: local(v.route) })
    }
    return { ...feed, vehicles }
  }
  return {
    bart: endpoint('https://api.bart.gov/gtfsrt/tripupdate.aspx', predictions, 30, fetcher),
    air: aircraftSource(fetcher, airOptions),
    ferries: async () => {
      const { vehicles, ...report } = await regional()
      if (!vehicles) return report
      const items = []
      for (const v of vehicles) {
        const agency = (v.trip || v.route || '').split(':')[0]
        if (!['SB', 'GF', 'AF', 'TF'].includes(agency)) continue
        items.push({
          id: agency + ':' + v.id,
          route: v.route?.replace(/^[A-Z]+:/, '') || agency,
          agency,
          point: [v.lon, v.lat],
          heading: v.heading,
          speed: v.speed,
          at: v.at,
        })
      }
      return { ...report, items }
    },
    muni: transit('SF'),
    caltrain: transit('CT'),
  }
}

export function middleware(token, { personalAir = false, cooldownFile } = {}) {
  const feeds = sources(token, fetch, { file: cooldownFile })
  return async (req, res, next) => {
    const name = req.url?.match(/^\/api\/traffic\/(air|bart|muni|caltrain|ferries)$/)?.[1]
    if (!name || req.method !== 'GET') return next()
    const data =
      name === 'air' ? await feeds.air(personalAir && localAircraftRequest(req)) : await feeds[name]()
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(data))
  }
}
