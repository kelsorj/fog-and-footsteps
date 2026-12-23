import test from 'node:test'
import assert from 'node:assert/strict'
import { citySources, docks, incidents, water, workZones, warnings } from '../server/city.mjs'
import { snapshot } from '../src/cityFeeds.ts'
import { weatherAt, forecast } from '../src/daylight.ts'
import { CarFlow, deckCars } from '../src/carFlow.ts'

const now = Date.parse('2026-12-20T12:00Z') / 1000
const iso = (n = 0) => new Date((now + n) * 1000).toISOString()
const feed = (items) => ({ timestamp: now, items, status: 'ok' })
const project = (y, x) => [x, y]
const area = {
  type: 'LineString',
  coordinates: [
    [-122.45, 37.78],
    [-122.449, 37.78],
  ],
}
const zone = {
  id: 'SF-1234-425-20261220',
  geometry: area,
  properties: {
    core_details: { road_names: ['SAMPLE ST'], event_type: 'work-zone' },
    event_status: 'active',
    start_date: iso(-3600),
    end_date: iso(3600),
    vehicle_impact: 'all-lanes-closed',
  },
}
const work = workZones({
  road_event_feed_info: { update_date: iso() },
  features: [zone, { ...zone, id: 'outside', geometry: { type: 'Point', coordinates: [-120, 37] } }],
})

test('511 reports merge by source ID, keep work-zone geometry and expire independently', () => {
  const event = {
    id: '511.1',
    '+source_id': zone.id,
    geography: { type: 'Point', coordinates: area.coordinates[0] },
    status: 'ACTIVE',
    headline: 'Maintenance',
    roads: [{ name: 'Sample St' }],
  }
  const events = incidents({ events: [event], meta: { url: 'hidden' } })
  assert.equal(events.items.length, 1)
  assert.equal(work.items.length, 1)
  const feeds = { incidents: { ...events, timestamp: now }, closures: work }
  const view = (t) => snapshot(feeds, now + t, project)
  assert.equal(view(0).roads.length, 1)
  const [r] = view(0).roads
  assert.equal(r.kind, 'Road closed')
  assert.equal(r.cnn, 425)
  assert.equal(r.detail, 'Maintenance')
  assert.deepEqual(r.points, area.coordinates)
  assert.equal(view(550).partial, true)
  assert.equal(view(550).roads.length, 1)
  assert.equal(view(1900).roads, undefined)
  assert.equal(snapshot({ closures: feed([{ ...r, end: now }]) }, now, project).roads.length, 0)
  assert.equal(
    snapshot({ closures: feed([{ ...r, start: now + 300 }]) }, now, project).roads[0].active,
    false,
  )
})

test('fixed relay keeps 511 tokens off clients and shares requests even when rate limited', async () => {
  let calls = 0
  const feeds = citySources('example', async (url) => {
    calls++
    assert.ok(url.includes('api_key=example'))
    if (url.includes('wzdx')) return new Response('', { status: 429, headers: { 'retry-after': '900' } })
    return Response.json({ events: [], meta: { url } })
  })
  const [a, b] = await Promise.all([feeds.incidents(), feeds.incidents()])
  assert.equal(calls, 1)
  assert.equal(a.status, 'ok')
  assert.deepEqual(a, b)
  assert.ok(!JSON.stringify(a).includes('example'))
  assert.equal((await feeds.closures()).reason, 'rate limited')
  await feeds.closures()
  assert.equal(calls, 2)
  assert.equal((await citySources(undefined).closures()).status, 'unconfigured')
})

test('bike status joins by exact station ID, preserves zero and excludes stale stations', () => {
  const station = { station_id: '7', lat: 37.779, lon: -122.416, name: 'Station' }
  const stock = {
    station_id: '7',
    num_bikes_available: 0,
    num_docks_available: 15,
    is_renting: 1,
    is_returning: 0,
    is_installed: 1,
    last_reported: now,
  }
  const stations = docks(
    { data: { stations: [station] } },
    { last_updated: now, data: { stations: [{ ...stock, station_id: '8' }, stock] } },
  )
  const { bikes } = snapshot({ stations }, now, project)
  assert.equal(bikes.length, 1)
  assert.equal(bikes[0].bikes, 0)
  assert.equal(bikes[0].returns, false)
  assert.deepEqual(bikes[0].point, [-122.416, 37.779])
  assert.equal(
    snapshot({ stations: { ...stations, timestamp: now + 910 } }, now + 910, project).bikes.length,
    0,
  )
  assert.equal(snapshot({ stations }, now + 910, project).bikes, undefined)
})

test('NOAA tide follows mean sea level, ignores missing values, expires, and supports negative levels', () => {
  const response = {
    metadata: { id: '9414290' },
    data: [
      { t: '2026-12-20 12:06', v: '' },
      { t: '2026-12-20 12:00', v: '-0.3' },
      { t: '2026-12-20 11:48', v: '0' },
    ],
  }
  const tide = water(response)
  assert.equal(tide.timestamp, now)
  assert.deepEqual(snapshot({ tide }, now, project).tide, { at: now, level: -0.3, trend: 'Falling' })
  assert.equal(snapshot({ tide }, now + 1801, project).tide, undefined)
  assert.throws(() => water({ ...response, data: [] }))
})

test('NWS keeps issued warnings with future onset while excluding tests, cancellations and expired entries', () => {
  const p = { event: 'Coastal Flood Warning', status: 'Actual', expires: iso(600), onset: iso(3600) }
  const reports = warnings({
    features: [p, { ...p, status: 'Test' }, { ...p, messageType: 'Cancel' }, { ...p, expires: iso(-1) }].map(
      (properties) => ({ properties }),
    ),
  })
  const data = snapshot({ alerts: feed(reports.items) }, now, project)
  assert.equal(data.alerts.length, 1)
  assert.equal(data.alerts[0].onset, now + 3600)
  assert.equal(snapshot({ alerts: feed([]) }, now, project).alerts.length, 0)
})

test('weather blends between neighborhoods and ignores expired points', () => {
  const report = {
    time: now,
    temperature_2m: 60,
    weather_code: 0,
    visibility: 15000,
    precipitation: 0,
    cloud_cover: 0,
  }
  const east = { ...forecast(report, now), x: 0, z: 0 }
  const west = {
    ...forecast({ ...report, visibility: 250, weather_code: 45, temperature_2m: 50 }, now),
    x: -3000,
    z: 0,
  }
  const at = (x) => weatherAt([west, east], x, 0, now)
  assert.equal(at(0).sky, 'clear')
  assert.equal(at(-2900).sky, 'fog')
  assert.equal(at(-1500).degrees, 55)
  assert.ok(at(-1500).visibility > 250 && at(-1500).visibility < 15000)
  assert.equal(weatherAt([west, east], 0, 0, now + 3601), undefined)
})

test('traffic avoids matching closures, keeps mismatched segments and reopens when data expires', () => {
  const rows = [0, 1, 2, 3].map((i) => [
    i + 1,
    3,
    12,
    [
      [100 * i, 0],
      [100 * i + 100, 0],
    ],
    [],
    [1200, 1200, 22, 2],
  ])
  const flow = new CarFlow(rows)
  const tick = () => flow.tick(0.1, 140, 0, 480, false, false, [], true).moving
  const used = () => tick().some((c) => c.lane.road.id === 2 || c.next?.road.id === 2)
  const block = {
    cnn: 2,
    active: true,
    line: true,
    kind: 'Road closed',
    points: [
      [200, 1],
      [100, 1],
    ],
  }
  assert.ok(used())
  assert.equal(flow.applyEvents([{ ...block, cnn: 4 }]).length, 0)
  assert.equal(flow.applyEvents([{ ...block, active: false }]).length, 0)
  assert.equal(flow.applyEvents([block]).length, 2)
  assert.ok(!used())
  flow.applyEvents([])
  assert.ok(used())
  flow.applyEvents([{ ...block, kind: 'Lane closure' }])
  assert.equal(tick().find((c) => c.lane.road.id === 2).lane.road.factor, 0.55)
})

test('a full highway closure affects only the correct deck, direction and corridor', () => {
  const decks = deckCars([
    {
      name: 'Bay Bridge',
      points: [
        [0, 0, 40, 5, 2, 3],
        [300, 0, 41, 5, 2, 3],
      ],
    },
    {
      name: 'Bay Bridge',
      points: [
        [300, 0, 50, 5, 2, 3],
        [0, 0, 49, 5, 2, 3],
      ],
    },
  ])
  const e = {
    active: true,
    road: 'I-80 E',
    kind: 'Road closed',
    detail: '',
    direction: 'eastbound',
    points: [[10, 0]],
  }
  const cars = []
  decks(0.1, 0, 0, 1, false, (c) => cars.push(c), [e])
  assert.ok(cars.length > 0 && cars.every((c) => c.dx < 0))
  decks(0.1, 0, 0, 1, false, (c) => cars.push(c), [{ ...e, detail: 'Off ramp closed' }])
  assert.ok(cars.some((c) => c.dx > 0))
})
