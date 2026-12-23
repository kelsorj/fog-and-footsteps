const sfDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function sanFrancisco(epoch: number) {
  const parts = Object.fromEntries(sfDate.formatToParts(epoch * 1000).map((p) => [p.type, +p.value]))
  const day = Date.UTC(parts.year, parts.month - 1, parts.day) / 1000
  return {
    day,
    minutes: parts.hour * 60 + parts.minute,
    ordinal: 1 + (day - Date.UTC(parts.year, 0, 1) / 1000) / 86400,
    weekend: [0, 6].includes(new Date(day * 1000).getUTCDay()),
  }
}

// Use the earlier occurrence of a repeated fall hour. During spring's gap
// advance to the corresponding minute after the clocks change.
export function atMinute(epoch: number, minutes: number) {
  const { day } = sanFrancisco(epoch)
  const summer = day + (7 * 60 + minutes) * 60
  const local = sanFrancisco(summer)
  return local.day === day && local.minutes === minutes ? summer : summer + 3600
}

// Approximate solar declination and equation of time, then rotate true east
// into the California Street grid. UTC keeps the sun continuous across DST.
export function sunlight(epoch: number, ordinal: number) {
  const rad = Math.PI / 180
  const b = ((ordinal - 81) * 2 * Math.PI) / 364
  const correction = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)
  const hourAngle = ((epoch % 86400) / 240 - 180 - 122.42 + correction / 4) * rad
  const decl = 23.44 * rad * Math.sin(((ordinal - 81) * 2 * Math.PI) / 365)
  const lat = 37.775 * rad,
    grid = 9.04 * rad
  const h = Math.cos(hourAngle) * Math.cos(decl)
  const east = -Math.sin(hourAngle) * Math.cos(decl)
  const north = Math.cos(lat) * Math.sin(decl) - Math.sin(lat) * h
  return {
    x: east * Math.cos(grid) + north * Math.sin(grid),
    y: Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * h,
    z: east * Math.sin(grid) - north * Math.cos(grid),
  }
}

export const presets = {
  clear: { label: 'Clear', cover: 0.04, rain: 0, visibility: 25000 },
  clouds: { label: 'Cloudy', cover: 0.92, rain: 0, visibility: 11000 },
  fog: { label: 'Fog', cover: 1, rain: 0, visibility: 230 },
  rain: { label: 'Rain', cover: 1, rain: 2.5, visibility: 1800 },
}
export type Sky = keyof typeof presets
export type Report = (typeof presets)[Sky] & {
  at: number
  source: 'Open-Meteo' | 'NWS · SFO'
  degrees: number
  wind: number
  sky: Sky
}
function valid(at: number, now: number, age: number) {
  return Number.isFinite(at) && at > now - age && at <= now + 300
}
export function forecast(c: Record<string, number>, now: number): Report | undefined {
  if (
    !c ||
    !valid(c.time, now, 3600) ||
    ![c.temperature_2m, c.weather_code, c.cloud_cover, c.visibility, c.precipitation].every(Number.isFinite)
  )
    return
  const sky =
    c.precipitation > 0 || c.weather_code >= 51
      ? 'rain'
      : c.visibility < 1000 || [45, 48].includes(c.weather_code)
        ? 'fog'
        : c.cloud_cover >= 45
          ? 'clouds'
          : 'clear'
  return {
    ...presets[sky],
    sky,
    source: 'Open-Meteo',
    at: c.time,
    degrees: Math.round(c.temperature_2m),
    wind: c.wind_speed_10m || 0,
    rain: sky === 'rain' ? Math.max(0.3, c.precipitation * 4) : 0,
    cover: sky === 'fog' ? 1 : c.cloud_cover / 100,
    visibility: sky === 'fog' ? Math.min(650, c.visibility) : c.visibility,
  }
}
type Observation = {
  timestamp: string
  textDescription: string
  temperature?: { value: number }
  visibility?: { value: number }
  windSpeed?: { value: number }
}
export function observation(p: Observation, now: number): Report | undefined {
  const at = Date.parse(p?.timestamp) / 1000,
    desc = p?.textDescription
  if (!desc || !valid(at, now, 5400) || !Number.isFinite(p.temperature?.value)) return
  const sky = /rain|shower|drizzle|thunder/i.test(desc)
    ? 'rain'
    : /fog|mist/i.test(desc)
      ? 'fog'
      : /cloud|overcast/i.test(desc)
        ? 'clouds'
        : 'clear'
  return {
    ...presets[sky],
    sky,
    source: 'NWS · SFO',
    at,
    degrees: Math.round(p.temperature!.value * 1.8 + 32),
    wind: p.windSpeed?.value ?? 0,
    visibility: Math.min(presets[sky].visibility, p.visibility?.value ?? Infinity),
  }
}

// Sample several parts of the city in one request. These are model grid
// estimates, not observations at individual buildings.
export const sites = [
  ['Downtown', 37.792, -122.402],
  ['Marina', 37.802, -122.439],
  ['Presidio', 37.798, -122.474],
  ['Outer Richmond', 37.78, -122.501],
  ['Inner Richmond', 37.781, -122.465],
  ['Ocean Beach', 37.755, -122.505],
  ['Inner Sunset', 37.758, -122.474],
  ['Twin Peaks', 37.751, -122.447],
  ['Western Addition', 37.778, -122.434],
  ['Mission', 37.756, -122.416],
  ['Mission Bay', 37.771, -122.39],
  ['Bayview', 37.731, -122.385],
  ['Lake Merced', 37.724, -122.493],
  ['Ingleside', 37.723, -122.456],
  ['Excelsior', 37.722, -122.424],
  ['Treasure Island', 37.823, -122.37],
] as const
type LocalReport = Report & { site?: string; x: number; z: number }
export function weatherAt(values: LocalReport[], x: number, z: number, now: number) {
  const close = values
    .filter((w) => valid(w.at, now, w.source === 'Open-Meteo' ? 3600 : 5400))
    .map((w) => ({ w, d: (x - w.x) ** 2 + (z - w.z) ** 2 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
  if (!close.length) return
  const nearest = close[0].w
  if (close.length === 1 || close[0].d === 0) return nearest
  const sum = close.reduce((s, c) => s + 1 / c.d, 0)
  const blend = (f: (r: Report) => number) => close.reduce((s, c) => s + f(c.w) / c.d, 0) / sum
  const cover = blend((r) => r.cover)
  // Atmospheric extinction (reciprocal visibility) blends more naturally
  // than distance at the boundary between a fog bank and a clear district.
  const visibility = 1 / blend((r) => 1 / Math.max(1, r.visibility))
  const rain = blend((r) => r.rain)
  const sky = rain > 0.15 ? 'rain' : visibility < 1000 ? 'fog' : cover >= 0.45 ? 'clouds' : 'clear'
  return {
    ...nearest,
    sky,
    label: presets[sky].label,
    visibility,
    cover,
    rain: sky === 'rain' ? rain : 0,
    wind: blend((r) => r.wind),
    degrees: Math.round(blend((r) => r.degrees)),
  } as LocalReport
}

export async function currentWeather(project: (lat: number, lon: number) => [number, number]) {
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=' +
    sites.map((s) => s[1]).join(',') +
    '&longitude=' +
    sites.map((s) => s[2]).join(',') +
    '&current=temperature_2m,weather_code,cloud_cover,visibility,wind_speed_10m,precipitation&temperature_unit=fahrenheit&timeformat=unixtime'
  for (const endpoint of [url, 'https://api.weather.gov/stations/KSFO/observations/latest']) {
    try {
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(7000), credentials: 'omit' })
      if (!response.ok) continue
      const data = await response.json(),
        now = Date.now() / 1000
      if (endpoint === url) {
        const reports: LocalReport[] = []
        for (const [i, item] of (Array.isArray(data) ? data : [data]).entries()) {
          const r = forecast(item?.current, now)
          if (!r || !sites[i]) continue
          const [site, lat, lon] = sites[i]
          const [x, z] = project(lat, lon)
          reports.push({ ...r, x, z, site })
        }
        if (reports.length) return reports
      } else {
        const backup = observation(data.properties, now)
        if (backup) return [{ ...backup, x: 0, z: 0 }]
      }
    } catch {
      /* Try the other provider, then retry later without blocking the walk. */
    }
  }
  return []
}
