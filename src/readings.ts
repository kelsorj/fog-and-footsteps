import type { CityFeeds } from './cityFeeds'

const agencies: Record<string, string> = {
  SF: 'Muni',
  BA: 'BART',
  CT: 'Caltrain',
  SB: 'SF Bay Ferry',
  GF: 'Golden Gate Ferry',
  AF: 'Angel Island Ferry',
  TF: 'Treasure Island Ferry',
}
const time = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  hour: 'numeric',
  minute: '2-digit',
})
const stamp = (t: number) => time.format(t * 1000) + ' PT'
const elapsed = (at: number) => Math.max(0, Math.floor((Date.now() / 1000 - at) / 60))
const age = (at: number) =>
  elapsed(at) < 1 ? 'Just now' : elapsed(at) < 60 ? elapsed(at) + ' min ago' : stamp(at)
const mph = (x: number) => Math.round(x * 2.23694) + ' mph'
const unavailable = 'No recent report'
function link(source: string, href: string) {
  const a = document.createElement('a')
  a.href = href
  a.rel = 'noopener'
  a.target = '_blank'
  a.textContent = source + ' ↗'
  return a
}
function entry(title: string, note: string) {
  const row = document.createElement('p')
  const label = document.createElement('strong')
  label.textContent = title
  row.append(label, note)
  return row
}
function section(id: string, title: string, status: string, source: HTMLAnchorElement) {
  const box = document.getElementById(id)!
  box.querySelector('summary')!.textContent = title
  const rows = box.querySelector('section')!
  rows.replaceChildren(source, ' · ' + status)
  return rows
}

export function readings(data: CityFeeds['data']) {
  const { wind, temperature, waves, quality, ferries, disruptions, quakes, garages, vacancies } = data
  const group = document.getElementById('readings')!
  const station = 'https://tidesandcurrents.noaa.gov/stationhome.html?id='
  const transit = 'https://511.org/open-data/transit'
  group.replaceChildren()
  function row(name: string, value: string, at: number | undefined, source: string, url: string) {
    const p = entry(value, name + (at ? ' · ' + age(at) : ''))
    p.prepend(link(source, url))
    group.append(p)
  }
  const compass = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  row(
    'SF waterfront',
    wind
      ? mph(wind.speed) +
          ' ' +
          compass[Math.round(wind.direction / 45) % 8] +
          (wind.gust !== undefined ? ' · gusts ' + mph(wind.gust) : '')
      : unavailable,
    wind?.at,
    'NOAA',
    station + '9414290',
  )
  row(
    'Offshore waves',
    waves
      ? (waves.meters * 3.28084).toFixed(1) + ' ft' + (waves.period ? ' · ' + waves.period + ' s period' : '')
      : unavailable,
    waves?.at,
    'Buoy 46026',
    'https://www.ndbc.noaa.gov/station_page.php?station=46026',
  )
  row(
    'Alameda water',
    temperature ? (temperature.degrees * 1.8 + 32).toFixed(1) + '°F' : unavailable,
    temperature?.at,
    'NOAA',
    station + '9414750',
  )
  row(
    'CAMS model',
    quality
      ? 'US AQI ' + quality.aqi + (quality.pm !== undefined ? ' · PM₂.₅ ' + quality.pm + ' µg/m³' : '')
      : unavailable,
    quality?.at,
    'Open-Meteo',
    'https://open-meteo.com/en/docs/air-quality-api',
  )
  row(
    'Bay ferry positions',
    ferries ? ferries.length + ' reported' : unavailable,
    data.ferryAt,
    '511',
    transit,
  )
  const service = section(
    'service',
    'Transit alerts' + (disruptions ? ' · ' + disruptions.length : ''),
    data.disruptionAt ? age(data.disruptionAt) : unavailable,
    link('511', transit),
  )
  for (const d of disruptions ?? []) {
    const routes = d.routes.map((r) => r.replace(/^\w+/, (n) => agencies[n] ?? n))
    service.append(
      entry(routes.join(', '), d.title + (d.detail && d.detail !== d.title ? ' — ' + d.detail : '')),
    )
  }
  const counts = (garages ?? []).filter((g) => g.stock).length + (vacancies?.length ?? 0)
  const parking = section(
    'parking',
    'Public garages' + (counts ? ' · ' + counts + ' reporting' : ''),
    counts ? 'SFpark space counts' : 'Open spaces unavailable',
    link('SFMTA', 'https://data.sf.gov/d/vqzx-t7c4'),
  )
  const stock = (s: { free: number; at: number }) => s.free + ' open · ' + age(s.at)
  for (const v of vacancies ?? []) parking.append(entry(v.name, stock(v)))
  for (const g of [...(garages ?? [])].sort(
    (a, b) => Number(!!b.stock) - Number(!!a.stock) || a.name.localeCompare(b.name),
  ))
    parking.append(
      entry(
        g.name,
        (g.stock ? stock(g.stock) : g.capacity + ' total spaces') + (g.address ? ' · ' + g.address : ''),
      ),
    )
  const events = section(
    'seismic',
    'Earthquakes' + (quakes ? ' · ' + quakes.length : ''),
    data.quakeAt ? 'Within 50 mi · 24h · ' + age(data.quakeAt) : unavailable,
    link('USGS', 'https://earthquake.usgs.gov/earthquakes/map/'),
  )
  for (const q of quakes ?? []) events.append(entry('M' + q.mag.toFixed(1) + ' · ' + stamp(q.at), q.place))
}
