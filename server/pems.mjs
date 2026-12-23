// Generated from the Caltrans station inventory by tools/pems-stations.py.
// Keep the statewide XML off the game server's request path.
import stations from './pems-stations.json' with { type: 'json' }

const pacific = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function intervalStart(header, now) {
  const match = /^(\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d):00$/.exec(header)
  if (!match) throw Error('Missing PeMS interval')
  const [, month, day, year, hour, minute] = match
  // Resolve Pacific wall time without assuming the host's time zone. During
  // the repeated fall hour take the most recent interval that has begun.
  for (const offset of [8, 7]) {
    const ms = Date.UTC(+year, +month - 1, +day, +hour + offset, +minute)
    if (ms / 1000 <= now && pacific.format(ms).replace(',', '') === header) return ms / 1000
  }
  throw Error('Invalid PeMS interval')
}

export function freewaySpeeds(bytes, now = Date.now() / 1000) {
  // District 4's compact latest file has one timestamp above the station
  // records. Skip imputed-only intervals and fail closed on format changes.
  const [header, ...rows] = new TextDecoder().decode(bytes).trim().split(/\r?\n/)
  const timestamp = intervalStart(header, now)
  const items = []
  for (const row of rows) {
    const fields = row.split(',')
    const station = stations[fields[0]]
    if (!Array.isArray(station) || fields.length !== 11 || !fields[3].trim()) continue
    const mph = Number(fields[3]),
      observed = Number(fields[10])
    if (!(mph >= 0 && mph <= 100 && observed > 0 && observed <= 100)) continue
    const [route, dir, lon, lat] = station
    items.push({ route, dir, point: [lon, lat], mph })
  }
  if (!items.length) throw Error('No observed SF freeway speeds')
  return { timestamp, items }
}
