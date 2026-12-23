import { routeNotice } from '../src/traffic/cityLayers.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import gtfs from 'gtfs-realtime-bindings'
import { sources } from '../server/feeds.mjs'
import {
  gauge,
  waves,
  quality,
  seismic,
  disruptions,
  facilities,
  vacancies,
} from '../server/observations.mjs'
import { snapshot } from '../src/cityFeeds.ts'
import { vessel } from '../src/bay.ts'
import { CarFlow } from '../src/carFlow.ts'
import { RenderBudget } from '../src/renderBudget.ts'

const now = Date.parse('2026-12-22T01:15Z') / 1000
const view = (feeds, t = now) => snapshot(feeds, t, (lat, lon) => [lon, lat])
const { FeedMessage } = gtfs.transit_realtime
const feed = (entity) =>
  FeedMessage.encode(
    FeedMessage.fromObject({ header: { gtfsRealtimeVersion: '2.0', timestamp: now }, entity }),
  ).finish()

test('NOAA water, wind and wave stations retain observation times and skip incomplete readings', () => {
  const data = [
    { t: '2026-12-22 01:15', s: '4.5', d: '180', g: '7.2', v: '11.6' },
    { t: '2026-12-22 01:21', s: '', v: '' },
  ]
  const wind = gauge({ metadata: { id: '9414290' }, data }, 'wind')
  const temperature = gauge({ metadata: { id: '9414750' }, data }, 'water_temperature')
  assert.throws(() => gauge({ metadata: { id: '9414290' }, data }, 'water_temperature'))
  const offshore = waves(
    Buffer.from(
      '#YY MM DD hh mm WDIR WSPD GST WVHT DPD\n2026 12 22 01 15 20 4 7 MM MM\n2026 12 22 00 55 20 4 7 1.8 12',
    ),
  )
  const readings = view({ wind, temperature, waves: offshore })
  assert.deepEqual(readings.wind, { speed: 4.5, direction: 180, gust: 7.2, at: now })
  assert.equal(readings.temperature.degrees, 11.6)
  assert.deepEqual(readings.waves, { at: now - 1200, meters: 1.8, period: 12 })
  assert.equal(view({ wind }, now + 1800).wind, undefined)
  assert.equal(view({ waves: offshore }, now + 1800).waves.meters, 1.8)
  assert.equal(view({ waves: offshore }, now + 10800).waves, undefined)
})
test('Missing AQI is distinct from zero. Quakes must be nearby, recent and seismic', () => {
  assert.throws(() => quality({ current: { time: now, us_aqi: null } }))
  const air = quality({ current: { time: now, us_aqi: 0, pm2_5: 0 } })
  assert.equal(view({ quality: air }).quality.aqi, 0)
  const quake = (lon, type = 'earthquake', age = 1800) => ({
    geometry: { coordinates: [lon, 37.8] },
    properties: { type, time: (now - age) * 1000, mag: 2.6, place: 'Bay Area' },
  })
  const quakes = seismic({
    metadata: { generated: now * 1000 },
    features: [quake(-122.4), quake(-119), quake(-122, 'quarry blast'), quake(-122, 'earthquake', 86400)],
  })
  assert.equal(view({ quakes }).quakes.length, 1)
  assert.equal(view({ quakes }, now + 901).quakes, undefined)
})
test('Regional ferry and Muni positions share one fetch and exclude Golden Gate buses', async () => {
  let calls = 0
  const message = feed(
    ['SB', 'GF', 'GG', 'SF', 'TF', 'AF'].map((agency, i) => ({
      id: String(i),
      vehicle: {
        timestamp: now,
        trip: { tripId: agency + ':3', routeId: agency + ':14' },
        position: { latitude: 37.8, longitude: -122.4, speed: 7, bearing: 90 },
      },
    })),
  )
  const s = sources('test', async () => {
    calls++
    return new Response(message)
  })
  const [ferries, muni] = await Promise.all([s.ferries(), s.muni()])
  assert.equal(calls, 1)
  assert.equal(muni.vehicles.length, 1)
  assert.deepEqual(
    view({ ferries }).ferries.map((v) => v.agency),
    ['SB', 'GF', 'TF', 'AF'],
  )
  const boat = { ...ferries.items[0], point: [0, 0] }
  assert.ok(vessel(boat, now + 5).x > 34)
  assert.deepEqual(vessel(boat, now + 20), vessel(boat, now + 63))
  assert.equal(vessel({ ...boat, heading: undefined }, now + 10).x, 0)
  assert.equal(view({ ferries }, now + 181).ferries, undefined)
  ferries.items[0].at -= 200
  assert.equal(view({ ferries }).ferries.length, 3)
})
test('Transit alerts retain affected routes and expire without waiting for another fetch', () => {
  const notice = (id, start, agencyId = 'SF') => ({
    id,
    alert: {
      activePeriod: [{ start, end: start + 100 }],
      informedEntity: [{ agencyId, routeId: agencyId + ':14' }],
      headerText: {
        translation: [
          { language: 'es', text: 'Aviso' },
          { language: 'en', text: 'Service change' },
        ],
      },
    },
  })
  const notices = disruptions(
    feed([notice('a', now - 50), notice('b', now + 20), notice('c', now - 200), notice('d', now - 50, 'ZZ')]),
  )
  assert.equal(notices.items.length, 1)
  assert.deepEqual(notices.items[0].routes, ['SF 14'])
  assert.equal(notices.items[0].title, 'Service change')
  assert.match(routeNotice(view({ disruptions: notices }), 'SF', '14'), /Service change/)
  assert.equal(routeNotice(view({ disruptions: notices }), 'SF', '14R'), '')
  assert.equal(routeNotice(view({ disruptions: notices }), 'BA', '14'), '')
  assert.equal(view({ disruptions: notices }, now + 52).disruptions.length, 0)
})
test('Garage capacity is never used as an open count. Reject untimed, stale and invalid occupancy', () => {
  const garages = {
    ...facilities([{ facility_type: 'G', osp_id: '1', capacity: '305', facility_name: 'Garage' }]),
    timestamp: now,
  }
  const a = { TYPE: 'OFF', OSPID: '1', OPER: '290', OCC: '285' }
  assert.throws(() => vacancies({ AVAIL: [a] }))
  const report = vacancies({
    AVAIL_TM: new Date(now * 1000).toISOString(),
    AVAIL: [a, { ...a, OCC: 305 }, { ...a, OCC: null }, { ...a, TYPE: 'ON' }],
  })
  assert.equal(report.items.length, 1)
  assert.equal(view({ garages, vacancies: report }).garages[0].stock.free, 5)
  assert.equal(view({ garages, vacancies: report }, now + 905).garages[0].stock, undefined)
  assert.equal(view({ garages }).garages[0].capacity, 305)
})
test('Work zones require an active matching line. Partial permits place cones and clear on expiry', () => {
  const flow = new CarFlow([
    [
      77,
      3,
      12,
      [
        [0, 0],
        [50, 0],
        [105, 0],
      ],
      [],
      [1200, 1200, 22, 2],
    ],
  ])
  const event = {
    cnn: 77,
    active: true,
    line: true,
    kind: 'Lane closure',
    points: [
      [70, 1],
      [30, 1],
    ],
  }
  assert.deepEqual(flow.applyEvents([event]), [])
  assert.equal(flow.workSites.length, 7)
  assert.ok(flow.workSites.every((p) => p.x >= 30 && p.x <= 70 && p.z < 6))
  for (const change of [
    { cnn: 99 },
    { line: false },
    { active: false },
    {
      points: [
        [60, 0],
        [60, 50],
      ],
    },
    { kind: 'Detour' },
  ]) {
    flow.applyEvents([{ ...event, ...change }])
    assert.equal(flow.workSites.length, 0)
  }
  assert.equal(flow.applyEvents([{ ...event, kind: 'Road closed' }]).length, 2)
  assert.deepEqual(flow.applyEvents([]), [])
})
test('Render budget resists single slow frames, bounds downscaling and recovers slowly', () => {
  const budget = new RenderBudget()
  for (let i = 0; i < 30; i++) budget.sample(1)
  assert.equal(budget.scale, 1)
  for (let i = 0; i < 340; i++) budget.sample(0.05)
  assert.equal(budget.scale, 0.76)
  for (let i = 0; i < 400; i++) budget.sample(1 / 60)
  assert.equal(budget.scale, 0.76)
  for (let i = 0; i < 2000; i++) budget.sample(1 / 60)
  assert.equal(budget.scale, 1)
  assert.equal(budget.ratio(1, 1280, 760), 1)
})
