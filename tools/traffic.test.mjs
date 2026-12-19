import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import gtfs from 'gtfs-realtime-bindings'
import { flights, positions, predictions, sources } from '../server/feeds.mjs'
import { Network, advanceOnRoute, along, serviceDay, runs, project } from '../src/traffic/service.ts'
import { alignPresidioBuses } from '../src/traffic/presidio.ts'
import { details, headsign } from '../src/traffic/details.ts'

const { FeedMessage } = gtfs.transit_realtime
const when = Date.parse('2026-12-17T08:16:47-08:00') / 1000
const archive = Object.fromEntries(
  ['bart', 'caltrain', 'muni'].map((name) => [
    name,
    JSON.parse(readFileSync('public/transit/' + name + '.json')),
  ]),
)
const atlas = { streets: [], land: [], labels: [] }
const encode = (entity) =>
  FeedMessage.encode(
    FeedMessage.fromObject({ header: { gtfsRealtimeVersion: '2.0', timestamp: when }, entity }),
  ).finish()

test('Los Angeles service dates honor exceptions, overnight service and both DST transitions', () => {
  const day = serviceDay(when)
  assert.equal(day.date, '20261217')
  assert.equal(when - day.epoch, 29807)
  assert.ok(runs(['20261001', '20270101', '1111100', {}], day))
  assert.ok(!runs(['20261001', '20270101', '1111100', { 20261217: 2 }], day))
  assert.ok(runs(['20261001', '20270101', '0000011', { 20261217: 1 }], day))
  for (const t of ['2026-03-08T12:00:00-07:00', '2026-11-01T12:00:00-08:00']) {
    const noon = Date.parse(t) / 1000
    assert.equal(noon - serviceDay(noon).epoch, 12 * 3600)
  }
  const late = { ...archive.muni, trips: [['late', 0, 0, 24 * 3600, archive.muni.trips[0][4]]] }
  const n = new Network({ ...archive, muni: late }, atlas)
  assert.ok(n.sample(day.epoch + 86430).some((v) => v.id === 'muni-late'))
})
test('polyline interpolation and camera coordinates are in metres', () => {
  const path = [
    [2, 0, 0],
    [2, 12, 12],
    [10, 12, 20],
  ]
  assert.deepEqual(along(path, 14), { x: 4, z: 12, dx: 1, dz: 0 })
  assert.equal(along(path, -4).z, 0)
  assert.equal(along(path, 400).x, 10)
  assert.ok(Math.hypot(...project(37.792042515, -122.409171361)) < 0.01)
})
test('all operators animate and BART predictions are joined by stop ID with cancellation and expiry', () => {
  const n = new Network(archive, atlas)
  const samples = n.sample(when)
  assert.deepEqual([...new Set(samples.map((s) => s.kind))].sort(), [
    'bart',
    'bus',
    'cable',
    'caltrain',
    'tram',
  ])
  const v = samples.find((s) => s.kind === 'bart' && s.speed > 0)
  const id = v.id.slice(5)
  const trip = archive.bart.trips.find((t) => t[0] === id)
  const stopId = archive.bart.patterns[trip[2]][3].at(-1)
  const update = predictions(
    encode([
      { id, tripUpdate: { trip: { tripId: id }, stopTimeUpdate: [{ stopId, arrival: { delay: 5 } }] } },
    ]),
  )
  n.feeds.bart = update
  const observed = n.sample(when).find((o) => o.id === v.id)
  assert.equal(observed.source, 'Prediction')
  assert.ok(Math.hypot(observed.x - v.x, observed.z - v.z) > 1)
  update.trips[id].canceled = true
  assert.equal(
    n.sample(when).find((o) => o.id === v.id),
    undefined,
  )
  assert.equal(n.sample(when, true).find((o) => o.id === v.id).source, 'Schedule')
  update.timestamp = when - 180
  assert.equal(n.sample(when).find((o) => o.id === v.id).source, 'Schedule')
})
test('511 protobuf position replaces the scheduled trip and reverts when stale', () => {
  const n = new Network(archive, atlas)
  const before = n.sample(when)
  const cable = before.find((s) => s.route === 'CA' && Math.abs(s.x) < 50)
  const v = positions(
    encode([
      {
        id: '123',
        vehicle: {
          trip: { tripId: cable.id.slice(5), routeId: 'CA' },
          timestamp: when,
          position: { latitude: 37.79204, longitude: -122.40917, speed: 2 },
        },
      },
    ]),
  )
  n.feeds.muni = v
  const current = n.sample(when)
  assert.equal(current.length, before.length)
  const loc = current.find((o) => o.id === cable.id)
  assert.equal(loc.source, 'Position')
  assert.equal(loc.vehicleId, v.vehicles[0].id)
  assert.deepEqual(headsign(loc), headsign(cable))
  assert.ok(Math.abs(loc.x) < 1)
  assert.ok(n.sample(when + 5).find((o) => o.id === cable.id).x < loc.x - 8)
  v.vehicles[0].at = when - 180
  assert.equal(n.sample(when).find((o) => o.id === cable.id).source, 'Schedule')
})
test('unmatched Muni fixes show their line without borrowing a terminal or next stop', () => {
  const n = new Network(archive, atlas)
  const nearby = n.sample(when).find((v) => v.route === 'CA' && Math.abs(v.x) < 50)
  assert.ok(nearby.next && nearby.destination)
  n.feeds.muni = {
    timestamp: when,
    vehicles: [
      { id: 'cable', route: 'CA', lat: 37.79204, lon: -122.40917, at: when },
      { id: 'metro', route: 'N', trip: 'unknown', lat: 37.761, lon: -122.482, at: when },
    ],
  }
  const current = n.sample(when)
  const cable = current.find((s) => s.id === 'muni-gps-cable')
  const metro = current.find((s) => s.id === 'muni-gps-metro')
  assert.equal(headsign(cable).title, 'CALIFORNIA')
  assert.deepEqual(headsign(metro), { code: 'N', title: 'JUDAH', detail: '' })
  for (const s of [cable, metro]) {
    assert.equal(details(s, when).subtitle, '')
    assert.equal(details(s, when).stats, '')
  }
})
test('ADS-B decoding rejects grounded or stale flights and projects eastbound movement', () => {
  const n = new Network(archive, atlas)
  const plane = {
    hex: 'abc',
    flight: 'ABC123  ',
    t: 'A320',
    r: 'N123XX',
    lat: 37.79204,
    lon: -122.40917,
    alt_baro: 8000,
    track: 90,
    gs: 200,
    seen_pos: 2,
  }
  n.feeds.air = flights({
    now: when * 1000,
    ac: [plane, { ...plane, alt_baro: 'ground' }, { ...plane, seen_pos: 90 }],
  })
  const marks = n.sample(when).filter((o) => o.kind === 'air')
  assert.equal(marks.length, 1)
  assert.equal(marks[0].callsign, 'ABC123')
  assert.equal(marks[0].registration, 'N123XX')
  assert.equal(marks[0].aircraftType, 'A320')
  assert.equal(marks[0].heading, 90)
  assert.ok(Math.abs(marks[0].altitude - 2438.4) < 0.1 && marks[0].x > 200 && marks[0].z > 20)
  assert.ok(!n.sample(when, true).some((o) => o.kind === 'air'))
  assert.ok(!n.sample(when + 82).some((o) => o.kind === 'air'))
})
test('server shares quota, handles 429, and never exposes tokens to clients', async () => {
  let calls = 0
  const feeds = sources('example-test-token', async (u) => {
    calls++
    assert.equal(new URL(u).searchParams.get('agency'), 'RG')
    return new Response('example-test-token', { status: 429, headers: { 'Retry-After': '600' } })
  })
  const results = await Promise.all([feeds.muni(), feeds.caltrain(), feeds.muni()])
  assert.equal(calls, 1)
  assert.equal((await feeds.muni()).status, 'unavailable')
  assert.equal(calls, 1)
  assert.ok(!JSON.stringify(results).includes('example-test-token'))
  assert.equal((await sources().caltrain()).status, 'unconfigured')
})

test('regional Muni trip numbers replace the correct suffixed calendar trip', () => {
  const n = new Network(archive, atlas)
  const prior = n.sample(when)
  const v = prior.find((s) => s.kind === 'bus')
  const bare = v.id.split('-')[1].split('_')[0]
  n.feeds.muni = {
    status: 'ok',
    timestamp: when,
    vehicles: [{ id: 'gps1', trip: bare, lat: 37.79, lon: -122.42, at: when, speed: 0, heading: 0 }],
  }
  const current = n.sample(when)
  assert.equal(current.length, prior.length)
  assert.equal(current.find((s) => s.id === v.id).source, 'Position')
  const alternate = bare + (v.id.endsWith('_M11') ? '_M21' : '_M11')
  assert.ok(archive.muni.trips.some((t) => t[0] === alternate))
  n.feeds.muni.vehicles[0].trip = alternate
  const joined = n.sample(when)
  assert.equal(joined.length, prior.length)
  assert.equal(joined.find((s) => s.id === v.id).source, 'Position')
  assert.ok(!joined.some((s) => s.id === 'muni-' + alternate))
})

test('regional feed splits agencies once, ignores unassigned vehicles, expires and handles auth errors', async () => {
  const data = encode([
    {
      id: 'pilot',
      vehicle: {
        timestamp: when,
        trip: { tripId: 'CT:507', routeId: 'CT:Express' },
        position: { latitude: 37.776, longitude: -122.3946, bearing: 174, speed: 6 },
      },
    },
    ...['SF:1', 'other:1', undefined].map((routeId, i) => ({
      id: String(i),
      vehicle: { trip: { routeId }, timestamp: when, position: { latitude: 37.776, longitude: -122.395 } },
    })),
  ])
  let calls = 0
  const feeds = sources('private-example', async (url) => {
    calls++
    assert.equal(new URL(url).searchParams.get('agency'), 'RG')
    return new Response(data)
  })
  const n = new Network(archive, atlas)
  n.feeds.caltrain = await feeds.caltrain()
  n.feeds.muni = await feeds.muni()
  assert.equal(calls, 1)
  assert.deepEqual(
    n.feeds.caltrain.vehicles.map((v) => v.trip),
    ['507'],
  )
  assert.deepEqual(
    n.feeds.muni.vehicles.map((v) => v.route),
    ['1'],
  )
  const train = (s) => s.kind === 'caltrain' && s.source === 'Position'
  assert.ok(n.sample(when).some(train))
  assert.ok(!n.sample(when + 171).some(train))
  const failure = await sources(
    'private-example',
    async () => new Response('private-example', { status: 403 }),
  ).muni()
  assert.deepEqual(failure, { status: 'unavailable', reason: 'key rejected' })
})

test('position estimates progress after 35s, honor dwell and stop at the terminal', () => {
  const seconds = [0, 0, 60, 70, 130, 130]
  const predict = (age, speed) => advanceOnRoute([0, 600, 1200], seconds, 0, age, speed)
  assert.deepEqual(predict(5, 2), { distance: 10, speed: 2, next: 1 })
  assert.deepEqual(predict(45), { distance: 450, speed: 10, next: 1 })
  assert.equal(predict(50, 2).distance, 420)
  assert.deepEqual(predict(65), { distance: 600, speed: 0, next: 2 })
  assert.equal(predict(80).distance, 700)
  assert.deepEqual(predict(150), { distance: 1200, speed: 0, next: 2 })
})

test('511 equipment at 4th and King cannot start future Caltrain trips at 04:58 PST', () => {
  const n = new Network(archive, atlas)
  const morning = Date.parse('2026-12-18T04:58:10-08:00') / 1000
  const trains = (now) => n.sample(now).filter((v) => v.kind === 'caltrain')
  const report = (trip, at) => ({ id: trip, trip, lat: 37.7757, lon: -122.3955, at })
  const fix = { ...report('102', morning - 64), lat: 37.769, lon: -122.396 }
  n.feeds.caltrain = {
    status: 'ok',
    timestamp: morning - 56,
    vehicles: [
      fix,
      ...['104', '106', '502', '404', 'M102', 'unknown', '102'].map((id) => report(id, morning - 75)),
    ],
  }
  const current = trains(morning)
  assert.deepEqual(
    current.map((v) => v.id),
    ['caltrain-102'],
  )
  assert.equal(current[0].source, 'Position')
  assert.equal(current[0].at, fix.at)
  assert.match(details(current[0], morning).source, /#102/)
  assert.match(current[0].next, /22nd Street/)
  assert.equal(n.sample(morning, true).find((v) => v.kind === 'caltrain').source, 'Schedule')

  const departure = serviceDay(morning).epoch + 5 * 3600 + 30 * 60
  n.feeds.caltrain = { status: 'ok', timestamp: departure - 65, vehicles: [report('104', departure - 70)] }
  assert.deepEqual(trains(departure - 1), [])
  const [start] = trains(departure)
  assert.equal(start.id, 'caltrain-104')
  assert.equal(start.source, 'Schedule')
  assert.match(details(start, departure).source, /#104/)
  assert.equal(start.distance, 0)
  n.feeds.caltrain.vehicles = [{ ...report('104', departure), speed: 0 }]
  assert.equal(trains(departure + 60)[0].source, 'Position')
  assert.equal(trains(departure + 60)[0].speed, 0)
  assert.equal(trains(departure + 60)[0].distance, trains(departure)[0].distance)
})

test('Caltrain matches the service calendar, local trip window and report age', () => {
  const n = new Network(archive, atlas)
  function sample(time, age = 0) {
    const now = Date.parse('2026-12-' + time + '-08:00') / 1000
    n.feeds.caltrain = {
      status: 'ok',
      timestamp: now,
      vehicles: ['102', 'M102', '404'].map((trip) => ({
        id: 'equipment',
        trip,
        lat: 37.7757,
        lon: -122.3955,
        at: now - age,
      })),
    }
    return n.sample(now).filter((v) => v.kind === 'caltrain')
  }
  assert.deepEqual(sample('19T04:58:10'), []) // Saturday
  const [modified] = sample('24T04:58:10')
  assert.equal(modified.id, 'caltrain-M102')
  assert.equal(modified.source, 'Position')
  assert.match(details(modified, modified.at).source, /#102/)
  assert.equal(sample('18T04:58:10', 170)[0].source, 'Schedule')
  assert.deepEqual(sample('18T05:10:01'), [])
  assert.ok(!sample('18T06:47:59').some((v) => v.id === 'caltrain-404'))
  assert.ok(sample('18T06:48:00').some((v) => v.id === 'caltrain-404' && v.source === 'Position'))
})

test('every scheduled pattern has a readable headsign and keeps its own route or line color', () => {
  for (const schedule of Object.values(archive)) {
    for (const [, key, destination] of schedule.patterns) {
      const [kind, route, routeName] = schedule.routes[key]
      const board = headsign({ kind, route, routeName, destination, id: '' })
      assert.ok(board.title || board.code, route)
      if (kind === 'bart') assert.ok(board.color, route)
      if (kind === 'tram' || kind === 'bus') assert.equal(board.code, route)
    }
  }
  const n = new Network(archive, atlas)
  const train = n.sample(when).find((s) => s.route === 'N')
  assert.equal(headsign(train).title, 'JUDAH')
  assert.equal(headsign(train).detail, train.destination.toUpperCase())
})

test('terminals, short turns, and train numbers are formatted without losing station names', () => {
  assert.equal(
    headsign({ kind: 'bart', route: 'Blue-N', destination: 'SF / OAK Airport / Dublin/Pleasanton' }).title,
    'DUBLIN/PLEASANTON',
  )
  assert.equal(
    headsign({ kind: 'bart', route: 'Yellow-S', destination: 'San Francisco International Airport' }).title,
    'SFO',
  )
  assert.equal(
    headsign({ kind: 'tram', route: 'F', destination: 'Fisherman`s Wharf' }).title,
    "FISHERMAN'S WHARF",
  )
  assert.equal(
    headsign({ kind: 'caltrain', route: 'Limited', destination: 'San Francisco', id: 'caltrain-M404' }).code,
    '404',
  )
  assert.equal(
    headsign({ kind: 'bus', route: '38R', routeName: 'GEARY RAPID', destination: 'GEARY RAPID' }).detail,
    '',
  )
})

test('Presidio buses use the tunnels without moving stops or rerouting short turns', () => {
  const muni = structuredClone(archive.muni)
  const roads = JSON.parse(readFileSync('public/world/street-detail.json'))
  alignPresidioBuses(muni, roads, () => 2.6)
  for (const [id, route, , stops, meters] of muni.patterns) {
    if (!['28', '91'].includes(route)) continue
    const path = muni.shapes[id],
      original = archive.muni.shapes[id]
    if (!['2808', '2802', '2856', '9101', '9150'].includes(id)) {
      assert.deepEqual(path, original)
      continue
    }
    for (let i = 1; i < path.length; i++) {
      if (path[i][3] === undefined) continue
      assert.ok(path[i][2] > path[i - 1][2])
      assert.ok(Number.isFinite(path[i][3]))
    }
    for (let j = 0; j < stops.length; j++) {
      const a = along(original, meters[j]),
        b = along(path, meters[j])
      assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 2, JSON.stringify([id, muni.stops[stops[j]], a, b]))
    }
    const mid = path.find(([, z, , h, t]) => t && h > 60 && Math.abs(z + 1093) < 4)
    assert.ok(mid && mid[3] > 69 && mid[3] < 71, id)
  }
})

test('the 28 uses the correct deck for both 511 bearings at the same coordinates', () => {
  const muni = structuredClone(archive.muni)
  alignPresidioBuses(muni, JSON.parse(readFileSync('public/world/street-detail.json')), () => 2.6)
  const n = new Network({ ...archive, muni }, atlas)
  const [trip] = muni.trips.find((t) => muni.patterns[t[2]][0] === '2856')
  const fix = { trip, id: 'test28', route: '28', lat: 37.80294823, lon: -122.46937758, speed: 11, at: when }
  const atHeading = (heading) => {
    n.feeds.muni = { timestamp: when, vehicles: [{ ...fix, heading }] }
    return n.sample(when).find((s) => s.vehicleId === 'test28')
  }
  const lower = atHeading(0),
    upper = atHeading(110)
  assert.ok(lower.dz < -0.9 && Math.abs(lower.road.height - 36.3) < 0.25)
  assert.ok(upper.dx > 0.78 && Math.abs(upper.road.height - 44.4) < 0.25)
  assert.ok(upper.distance - lower.distance > 1000)
})
