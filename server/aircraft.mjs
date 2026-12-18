// Fixed regional sources. Never persist positions or mix the two providers' data.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const providers = {
  'adsb.lol': { url: 'https://api.adsb.lol/v2/point/37.77/-122.43/25', seconds: 45 },
  'adsb.fi': { url: 'https://opendata.adsb.fi/api/v3/lat/37.77/lon/-122.43/dist/25', seconds: 20 },
}

const text = (value) => (typeof value === 'string' ? value.trim() || undefined : undefined)
export function flights(data) {
  const rows = data?.ac ?? data?.aircraft
  const time = Number(data?.now)
  if (!Number.isFinite(time) || time <= 0 || !Array.isArray(rows)) throw Error('Invalid ADS-B snapshot')
  const timestamp = Math.floor(time > 1e11 ? time / 1000 : time)
  const aircraft = []
  for (const v of rows) {
    if (!v || !text(v.hex)) continue
    const altitude = v.alt_geom ?? v.alt_baro
    const age = v.seen_pos ?? v.seen ?? 0
    if (
      !Number.isFinite(v.lat) ||
      !Number.isFinite(v.lon) ||
      v.lat <= 37.62 ||
      v.lat >= 37.91 ||
      v.lon <= -122.59 ||
      v.lon >= -122.25 ||
      v.alt_baro === 'ground' ||
      !Number.isFinite(altitude) ||
      altitude < 100 ||
      !Number.isFinite(v.track) ||
      !Number.isFinite(v.gs) ||
      v.gs < 35 ||
      !Number.isFinite(age) ||
      age < 0 ||
      age > 30
    )
      continue
    const rate = v.geom_rate ?? v.baro_rate
    aircraft.push({
      id: v.hex,
      callsign: text(v.flight),
      aircraftType: text(v.t),
      registration: text(v.r),
      lat: v.lat,
      lon: v.lon,
      heading: v.track,
      speed: v.gs * 0.514444,
      altitude: altitude * 0.3048,
      climb: Number.isFinite(rate) ? rate * 0.00508 : 0,
      at: timestamp - age,
    })
  }
  return { timestamp, aircraft }
}

function retryTime(value, now) {
  const retry = /^\d+$/.test(value) ? now + Number(value) * 1000 : Date.parse(value)
  return Number.isFinite(retry) && retry > now ? retry : now + 3600000
}

// Vite can restart or reload the config during development. Preserve provider
// cooldowns across restarts. A read-only host can still use the in-memory relay.
function cooldowns(file) {
  const state = {}
  if (file) {
    try {
      const saved = JSON.parse(readFileSync(file, 'utf8'))
      for (const name of [...Object.keys(providers), 'refillAt']) {
        if (Number.isFinite(saved[name])) state[name] = saved[name]
      }
    } catch {
      /* first run */
    }
  }
  return {
    get: (name) => state[name] ?? 0,
    reserve(name, now, seconds) {
      let next = now + seconds * 1000
      if (name === 'adsb.lol') {
        // Bank up to 96 requests while idle. One more becomes available every
        // 225 seconds, so even a full bank allows at most 96 + 384 per day.
        // refillAt is when *all* spent requests will have been replenished.
        const interval = 225000
        state.refillAt = Math.max(now, state.refillAt ?? 0) + interval
        next = Math.max(next, state.refillAt - 95 * interval)
      }
      this.set(name, next)
    },
    set(name, next) {
      state[name] = next
      if (!file) return
      try {
        mkdirSync(dirname(file), { recursive: true })
        const tmp = file + '.' + process.pid + '.tmp'
        writeFileSync(tmp, JSON.stringify(state))
        renameSync(tmp, file)
      } catch {
        /* read-only installation */
      }
    },
  }
}

export function aircraftSource(fetcher = fetch, { clock = Date.now, file } = {}) {
  const next = cooldowns(file)
  function source(name) {
    const { url, seconds } = providers[name]
    let last,
      pending,
      failures = 0,
      reason
    const snapshot = () => ({
      ...(last && clock() / 1000 - last.timestamp < 75 ? last : {}),
      provider: name,
      status: !reason && last && clock() / 1000 - last.timestamp < 75 ? 'ok' : 'unavailable',
      reason,
      retryAt: Math.ceil(next.get(name) / 1000),
    })
    async function refresh() {
      next.reserve(name, clock(), seconds)
      try {
        const response = await fetcher(url, { signal: AbortSignal.timeout(5200), redirect: 'error' })
        if (!response.ok) {
          if (response.status === 429) {
            next.set(name, Math.max(next.get(name), retryTime(response.headers.get('retry-after'), clock())))
            reason = 'rate limited'
          } else {
            reason = 'provider offline'
            if ([401, 403, 404].includes(response.status)) next.set(name, clock() + 3600000)
          }
          return
        }
        const feed = flights(await response.json())
        const age = clock() / 1000 - feed.timestamp
        if (age > 45 || age < -15 || (last && feed.timestamp < last.timestamp)) {
          reason = 'old report'
          return
        }
        last = feed
        reason = undefined
        failures = 0
      } catch {
        reason = 'provider offline'
      } finally {
        if (reason) {
          const delay = Math.min(300, seconds * 2 ** Math.min(failures++, 4))
          next.set(name, Math.max(next.get(name), clock() + delay * 1000))
        }
      }
    }
    return async () => {
      if (!pending && clock() >= next.get(name))
        pending = refresh().finally(() => {
          pending = undefined
        })
      if (pending) await pending
      return snapshot()
    }
  }
  const personal = source('adsb.fi'),
    standard = source('adsb.lol')
  return async (localPersonal = false) => {
    if (!localPersonal) return standard()
    const first = await personal()
    if (first.status === 'ok' || (!first.reason && first.retryAt - clock() / 1000 <= 20)) return first
    const second = await standard()
    const retryAt = Math.min(first.retryAt, second.retryAt)
    // Keep just one complete feed. Never duplicate an aircraft across sources.
    if (second.status === 'ok' && (!first.timestamp || second.timestamp >= first.timestamp))
      return { ...second, retryAt }
    const recent = (second.timestamp ?? 0) > (first.timestamp ?? 0) ? second : first
    return { ...recent, retryAt }
  }
}

export function localAircraftRequest(req) {
  return (
    ['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) &&
    /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host) &&
    !req.headers.forwarded &&
    !req.headers['x-forwarded-for'] &&
    (!req.headers['sec-fetch-site'] || req.headers['sec-fetch-site'] === 'same-origin')
  )
}
