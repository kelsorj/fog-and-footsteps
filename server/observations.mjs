import gtfs from 'gtfs-realtime-bindings'
import { endpoint } from './feeds.mjs'

const number = (value, min, max) =>
  (typeof value === 'number' || (typeof value === 'string' && value.trim())) &&
  Number.isFinite(+value) &&
  +value >= min &&
  +value <= max
    ? +value
    : undefined

function latest(rows) {
  const item = rows.filter((r) => Number.isFinite(r?.at)).sort((a, b) => b.at - a.at)[0]
  if (!item) throw Error('Missing observation')
  const { at: timestamp, ...reading } = item
  return { timestamp, items: [reading] }
}

export function gauge(data, product) {
  const wind = product === 'wind'
  if (data.metadata?.id !== (wind ? '9414290' : '9414750')) throw Error('Unexpected NOAA gauge')
  return latest(
    data.data.map((p) => {
      const at = Date.parse(p.t.replace(' ', 'T') + 'Z') / 1000
      if (!wind) {
        const degrees = number(p.v, -3, 40)
        if (degrees !== undefined) return { at, degrees }
      } else {
        const speed = number(p.s, 0, 90),
          direction = number(p.d, 0, 360)
        if (speed !== undefined && (speed === 0 || direction !== undefined))
          return { at, speed, direction: direction ?? 0, gust: number(p.g, speed, 110) }
      }
    }),
  )
}

// Station 46026 reports significant wave height in metres. Wind-only
// observations can arrive between wave reports. MM denotes missing fields.
export function waves(bytes) {
  return latest(
    new TextDecoder()
      .decode(bytes)
      .split('\n')
      .map((line) => {
        if (!/^\d{4}\s/.test(line)) return
        const [y, m, d, h, t, , , , height, period] = line.trim().split(/\s+/)
        const meters = number(height, 0, 30)
        if (meters !== undefined)
          return { at: Date.UTC(+y, +m - 1, +d, +h, +t) / 1000, meters, period: number(period, 1, 35) }
      }),
  )
}

export function quality(data) {
  const { time, us_aqi, pm2_5 } = data.current
  const aqi = number(us_aqi, 0, 1000)
  if (aqi === undefined || !Number.isFinite(time)) throw Error('Missing AQI')
  return { timestamp: time, items: [{ aqi: Math.round(aqi), pm: number(pm2_5, 0, 2000) }] }
}

export function seismic(data) {
  const timestamp = data.metadata.generated / 1000,
    items = []
  for (const f of data.features) {
    const [lon, lat] = f?.geometry?.coordinates ?? []
    const p = f?.properties
    if (
      p?.type !== 'earthquake' ||
      !Number.isFinite(p.mag) ||
      !Number.isFinite(p.time) ||
      !Number.isFinite(lon) ||
      !Number.isFinite(lat)
    )
      continue
    const km = Math.hypot((lon + 122.4194) * 88, (lat - 37.7749) * 111)
    if (km > 80 || p.time / 1000 > timestamp || p.time / 1000 <= timestamp - 86400) continue
    items.push({
      point: [lon, lat],
      mag: p.mag,
      place: String(p.place ?? 'Bay Area').slice(0, 120),
      at: p.time / 1000,
    })
  }
  return { timestamp, items: items.sort((a, b) => b.at - a.at) }
}

const english = (field) => {
  const list = field?.translation ?? []
  return (list.find((t) => /^en/i.test(t.language)) ?? list[0])?.text?.trim() ?? ''
}
export function disruptions(buffer) {
  const { header, entity } = gtfs.transit_realtime.FeedMessage.decode(buffer)
  const timestamp = Number(header.timestamp),
    items = []
  for (const { alert: a, isDeleted } of entity) {
    if (!a || isDeleted) continue
    const periods = a.activePeriod.filter(
      (p) => (!+p.start || +p.start <= timestamp) && (!+p.end || +p.end > timestamp),
    )
    if (a.activePeriod.length && !periods.length) continue
    const routes = new Set()
    for (const e of a.informedEntity) {
      const id = e.routeId || e.trip?.routeId || ''
      const agency = e.agencyId || (id.includes(':') && id.split(':')[0])
      if (!['SF', 'BA', 'CT', 'GF', 'SB', 'TF', 'AF'].includes(agency)) continue
      routes.add([agency, id.replace(/^[A-Z]+:/, '')].filter(Boolean).join(' '))
    }
    const title = english(a.headerText) || english(a.descriptionText)
    if (!routes.size || !title) continue
    const end = Math.max(...periods.map((p) => +p.end || Infinity))
    items.push({
      title: title.slice(0, 240),
      detail: english(a.descriptionText).slice(0, 800),
      routes: [...routes],
      end: Number.isFinite(end) ? end : undefined,
    })
  }
  return { timestamp, items }
}

// Only count garages with an explicit observation time and valid occupancy.
// SFpark responses and the separate DataSF facility inventory are independent.
export function vacancies(data) {
  const items = []
  for (const row of data.AVAIL) {
    if (row.TYPE !== 'OFF' || !row.OSPID) continue
    const total = number(row.OPER, 1, 20000),
      used = number(row.OCC, 0, total ?? 0)
    const stamp = row.UPDT || row.UPD || row.AVAIL_TM || data.AVAIL_TM
    if (!/(Z|[+-]\d\d:?\d\d)$/i.test(stamp)) continue
    const at = Date.parse(stamp) / 1000
    if (Number.isFinite(at) && Number.isInteger(total) && Number.isInteger(used))
      items.push({
        id: String(row.OSPID),
        name: String(row.NAME || row.DESC || row.OSPID).slice(0, 96),
        free: total - used,
        at,
      })
  }
  if (!items.length) throw Error('No timed occupancy reports')
  return { timestamp: Math.max(...items.map((p) => p.at)), items }
}
export function facilities(rows) {
  const items = rows
    .filter((p) => p.facility_type === 'G' && p.osp_id && p.facility_name && number(p.capacity, 1, 20000))
    .map((p) => ({
      id: p.osp_id,
      name: p.facility_name,
      address: p.street_address,
      capacity: +p.capacity,
      asOf: p.data_as_of?.slice(0, 10),
    }))
  if (!items.length) throw Error('Empty inventory')
  return { timestamp: Math.floor(Date.now() / 1000), items }
}

export function observations(token, fetcher, json) {
  const noaa = (station, product) =>
    json(
      'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?station=' +
        station +
        '&product=' +
        product +
        '&range=1&time_zone=gmt&units=metric&format=json&application=SFwalk',
      (d) => gauge(d, product),
      300,
    )
  return {
    wind: noaa('9414290', 'wind'),
    temperature: noaa('9414750', 'water_temperature'),
    waves: endpoint('https://www.ndbc.noaa.gov/data/realtime2/46026.txt', waves, 600, fetcher),
    quality: json(
      'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=37.7749&longitude=-122.4194&current=us_aqi,pm2_5&timeformat=unixtime',
      quality,
      1800,
    ),
    quakes: json('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson', seismic, 300),
    disruptions: endpoint(
      token && 'https://api.511.org/transit/servicealerts?agency=RG&api_key=' + encodeURIComponent(token),
      disruptions,
      300,
      fetcher,
    ),
    garages: json('https://data.sf.gov/resource/vqzx-t7c4.json?%24limit=200', facilities, 21600),
    vacancies: json(
      'https://api.sfpark.org/sfpark/rest/availabilityservice?lat=37.79&long=-122.41&radius=4&uom=mile&response=json',
      vacancies,
      300,
    ),
  }
}
