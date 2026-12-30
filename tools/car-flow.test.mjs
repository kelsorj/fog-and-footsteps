import assert from 'node:assert/strict'
import test from 'node:test'
import rows from '../public/world/car-roads.json' with { type: 'json' }
import { deckCars, CarFlow, demand, occupancy, signalPhase } from '../src/carFlow.ts'
import { atMinute, forecast, observation, sanFrancisco, sunlight } from '../src/daylight.ts'

test('Pacific time picker crosses calendar boundaries and handles both DST transitions', () => {
  for (const [date, hour, result] of [
    ['2026-12-22T07:30Z', 0, '2026-12-21T08:00Z'],
    ['2026-06-20T18:30Z', 23, '2026-06-21T06:00Z'],
    ['2026-03-08T16:00Z', 2, '2026-03-08T10:00Z'],
    ['2026-11-01T15:00Z', 1, '2026-11-01T08:00Z'],
    ['2026-11-01T15:00Z', 3, '2026-11-01T11:00Z'],
  ])
    assert.equal(atMinute(Date.parse(date) / 1000, hour * 60), Date.parse(result) / 1000)
  const march = Date.parse('2026-03-21T20:00Z') / 1000
  const sun = (h) => sunlight(atMinute(march, h * 60), sanFrancisco(march).ordinal)
  assert.ok(sun(13).y > 0.75 && sun(0).y < 0)
  assert.ok(sun(8).x > 0 && sun(18).x < 0)
})

test('weather reports preserve zero values and reject missing or stale observations', () => {
  const now = Date.now() / 1000
  const c = {
    time: now,
    weather_code: 0,
    precipitation: 0,
    visibility: 17000,
    temperature_2m: 54,
    cloud_cover: 0,
  }
  assert.equal(forecast(c, now).sky, 'clear')
  assert.equal(forecast({ ...c, weather_code: 45 }, now).sky, 'fog')
  assert.equal(forecast({ ...c, precipitation: 0.22 }, now).sky, 'rain')
  assert.equal(forecast({ ...c, cloud_cover: 95 }, now).sky, 'clouds')
  assert.equal(forecast({ ...c, visibility: null }, now), undefined)
  assert.equal(forecast(c, now + 3700), undefined)
  const backup = {
    timestamp: new Date(now * 1000).toISOString(),
    temperature: { value: 10 },
    textDescription: 'Light Rain',
  }
  assert.equal(observation(backup, now).degrees, 50)
  assert.equal(observation(backup, now).sky, 'rain')
  assert.equal(observation(backup, now + 5500), undefined)
})

test('street data has unique blocks, plausible profiles and separated curb positions', () => {
  assert.equal(rows.length, new Set(rows.map(([id]) => id)).size)
  assert.ok(rows.length > 13000)
  let spaces = 0,
    measured = 0
  for (const [id, rank, width, path, slots, [am, pm, mph, source]] of rows) {
    assert.ok(rank >= 2 && rank <= 5 && am > 0 && pm > 0 && mph > 0)
    if (source === 2) measured++
    const length = path
      .slice(1)
      .reduce((sum, [x, z], i) => sum + Math.hypot(x - path[i][0], z - path[i][1]), 0)
    if (id === 12068000) {
      assert.equal(width, -6.8)
      assert.ok(slots.length > 0 && slots.every(s => s > 0))
    } else if (slots.length) assert.ok(Math.abs(width) >= 8.9)
    const sorted = slots.slice().sort((a, b) => a - b)
    for (const [i, d] of sorted.entries()) {
      assert.ok(Math.abs(d) >= 110 && Math.abs(d) <= 50000 && Math.abs(d) / 10 <= length - 10.94)
      if (i) assert.ok(d - sorted[i - 1] >= 58)
    }
    spaces += slots.length
  }
  assert.ok(spaces > 200000 && measured > 1000)
})

test('traffic scales with time and stays bounded as the local network replenishes', () => {
  assert.ok(demand(480, false) > demand(480, true))
  assert.ok(occupancy(180, 5) > occupancy(780, 5))
  assert.ok(occupancy(180, 3) < occupancy(780, 3))
  const f = new CarFlow(rows)
  const tick = (minutes, jump = false) => f.tick(0.1, 0, 0, minutes, false, false, [], jump)
  const late = tick(180, true),
    rush = tick(480, true)
  assert.ok(late.moving.length < rush.moving.length / 3 && rush.moving.length > 50)
  const fixed = rush.parked.map((a) => [a.id, a.x, a.z])
  const start = rush.moving.map((a) => [a.x, a.z])
  for (let i = 0; i < 100; i++) tick(480)
  assert.ok(rush.moving.some(({ x, z }, i) => Math.hypot(x - start[i][0], z - start[i][1]) > 20))
  const end = tick(480)
  assert.ok(end.moving.length < rush.moving.length * 1.3)
  assert.deepEqual(
    end.parked.map((a) => [a.id, a.x, a.z]),
    fixed,
  )
  const west = f.tick(0.02, -8250, 3230, 480, false, false, [])
  assert.ok(west.parked.length > 250 && west.moving.length > 15)
  assert.ok(west.parked.every((a) => a.x < -7700))
  assert.deepEqual(
    tick(480, true).parked.map((a) => [a.id, a.x, a.z]),
    fixed,
  )
})

test('one-way traffic stays on heading, yields to a walker and resumes', () => {
  const f = new CarFlow(
    Array.from({ length: 6 }, (_, i) => [
      i + 1,
      3,
      -9,
      [
        [i * 140 - 420, 0],
        [i * 140 - 280, 0],
      ],
      [-300, 400],
      [900, 900, 20, 2],
    ]),
  )
  const tick = (o = []) => f.tick(0.05, 0, 0, 480, false, false, o)
  const { parked, moving } = tick()
  assert.ok([...parked, ...moving].every((a) => a.dx > 0))
  const lead = moving.sort((a, b) => b.x - a.x)[0]
  const walker = { x: lead.x + 11, z: 0, half: 0.35 }
  for (let i = 0; i < 80; i++) tick([walker])
  assert.ok(lead.x <= walker.x - 3 && lead.speed < 0.1)
  for (let i = 0; i < 60; i++) tick()
  assert.ok(lead.x > walker.x)
})

test('a right turn between offset lanes neither cuts through the shared node nor doubles back', () => {
  const counts = [1200, 1200, 20, 2]
  const f = new CarFlow([
    [
      1,
      3,
      -8,
      [
        [-140, 5],
        [0, 5],
      ],
      [],
      counts,
      {
        nodes: [
          [-140, 0],
          [0, 0],
        ],
      },
    ],
    [
      2,
      3,
      -8,
      [
        [-5, 0],
        [-5, 140],
      ],
      [],
      counts,
      {
        nodes: [
          [0, 0],
          [0, 140],
        ],
      },
    ],
  ])
  const tick = () => f.tick(0.05, 0, 0, 480, false, false, []).moving
  const cars = tick().filter((c) => c.lane.road.id === 1)
  assert.ok(cars.length)
  for (let i = 0; i < 600; i++) {
    tick()
    for (const c of cars) {
      assert.ok(c.x <= -5 + 1e-6 && c.z >= 5 - 1e-6)
      assert.ok(c.dx >= -1e-6 && c.dz >= -1e-6)
    }
  }
  assert.ok(cars.every((c) => c.z > 20))
})

test('stacked traffic uses pavement elevation, not the terrain beneath it', () => {
  const routes = deckCars(
    [26, 35].map((y) => ({
      name: 'span',
      points: [
        [0, 0, y, 4, 2, 3],
        [300, 0, y + 3, 4, 2, 3],
      ],
    })),
  )
  const cars = []
  routes(1, 150, 0, 1, false, (a) => cars.push(a))
  assert.ok(cars.some((a) => a.height < 30) && cars.some((a) => a.height > 34))
  for (const a of cars) {
    assert.equal(a.slope, 0.01)
    assert.ok(Math.abs(a.z) <= 2)
    assert.ok(Math.abs(a.height - a.x * 0.01 - (a.height < 30 ? 26 : 35)) < 0.001)
  }
})

test('blocked intersection stays clear and a queue restarts after the walker leaves', () => {
  const street = (id, a, b) => [id, 3, -9, [a, b], [], [1000, 1000, 20, 2]]
  const f = new CarFlow([
    street(1, [-150, 0], [0, 0]),
    street(2, [0, 0], [150, 0]),
    street(3, [0, 0], [0, 140]),
  ])
  // The alternate turn is closed. Waiting drivers cannot turn down it.
  f.applyEvents([
    {
      cnn: 3,
      active: true,
      kind: 'Road closed',
      line: true,
      points: [
        [0, 0],
        [0, 140],
      ],
    },
  ])
  const walker = [{ x: 5, z: 0, half: 0.35 }]
  const tick = (obs) => f.tick(0.1, 0, 0, 480, false, false, obs).moving
  const cars = tick(walker)
  assert.ok(cars.length >= 2)
  for (let i = 0; i < 680; i++) tick(walker)
  assert.ok(cars.every((c) => c.x <= -14 && c.speed < 0.1 && c.z === 0))
  for (let i = 0; i < 350; i++) tick([])
  assert.ok(cars.every((c) => c.x > 5 && c.z === 0))
})

test('a blocked exit at a green light diverts cars onto an open side street', () => {
  const f = new CarFlow([
    [
      1,
      3,
      -9,
      [
        [-140, 0],
        [0, 0],
      ],
      [],
      [900, 900, 20, 2],
    ],
    [
      2,
      3,
      -9,
      [
        [0, 0],
        [140, 0],
      ],
      [],
      [900, 900, 20, 2],
    ],
    [
      3,
      5,
      -9,
      [
        [0, 0],
        [0, 150],
      ],
      [],
      [200, 200, 20, 2],
    ],
  ])
  const tick = () => f.tick(0.1, 0, 0, 480, false, false, [{ x: 10, z: 0, half: 1.25 }]).moving
  const cars = tick().filter((c) => c.next.road.id === 2)
  assert.ok(cars.length)
  for (let i = 0; i < 720; i++) tick()
  assert.ok(cars.every((c) => c.z > 20 && Math.abs(c.x) < 0.1))
})

test('the surveyed intersections and modeled signal heads share a cycle', () => {
  const f = new CarFlow([])
  const corners = rows.flatMap((row) => [row[3][0], row[3].at(-1)])
  for (const x of [0, -146.77, -293.28])
    for (const z of [-104, 0, 107]) {
      const match = corners.find(([a, b]) => Math.hypot(a - x, b - z) < 1)
      assert.ok(match)
      assert.equal(signalPhase(x, z), signalPhase(...match))
    }
  const cycle = []
  for (let i = 0; i < 32; i++) {
    cycle.push([f.signal(0, true), f.signal(0, false)])
    f.tick(1, 0, 0, 480, false, false, [])
  }
  assert.deepEqual(cycle[0], ['green', 'red'])
  assert.deepEqual(cycle[14], ['amber', 'red'])
  assert.deepEqual(cycle[16], ['red', 'green'])
  assert.deepEqual(cycle[30], ['red', 'amber'])
  assert.ok(cycle.every((pair) => pair.includes('red')))
  assert.equal(f.signal(0, true), 'green')
})

test('California and Powell clears traffic in both directions with the walker at the starting corner', () => {
  const f = new CarFlow(rows)
  const passed = new Set()
  const queued = new Map()
  const corner = { x: 7.8, z: 10.4, half: 0.35 }
  for (let i = 0; i < 1200; i++) {
    const { moving } = f.tick(0.1, corner.x, corner.z, 480, false, false, [corner])
    for (const car of moving) {
      if (Math.hypot(car.x, car.z) > 50) continue
      if (car.speed < 0.5) {
        if (!queued.has(car)) queued.set(car, i)
        assert.ok(i - queued.get(car) < 320, 'no driver waits through a full cycle')
      } else {
        queued.delete(car)
        if (Math.abs(car.x) < 2 && Math.abs(car.dz) < 0.1) passed.add(Math.sign(car.dx))
      }
    }
  }
  assert.deepEqual(passed, new Set([-1, 1]))
})

test('Brannan parklet keeps both spaces clear while nearby parking remains available', () => {
  const road = rows.find(([id]) => id === 3075000)
  const flow = new CarFlow([road])
  const stations = new Set()
  for (const minute of [0,480,720,1020,1320]) {
    for (const car of flow.tick(0.1,1224,1415,minute,false,false,[],true).parked)
      stations.add(car.id - road[0]*100003)
  }
  assert.ok(stations.size > 0)
  for (const station of [-348,-408]) {
    assert.ok(road[4].includes(station))
    assert.ok(!stations.has(station))
  }
})

test('the Brannan turn pocket and bicycle crossing stay clear of parking', () => {
  const road = rows.find(([id]) => id === 3074000)
  const flow = new CarFlow([road])
  const { parked } = flow.tick(0.1,1282,1373,480,false,false,[],true)
  assert.ok(parked.length > 0)
  assert.ok(parked.every(car => car.id - road[0]*100003 > 0))
})

test('Green at The Embarcadero keeps the crossing clear and retains the next two stalls', () => {
  const road = rows.find(([id]) => id === 6438001)
  const [x, z] = road[3][0]
  // At midnight all six excluded stalls and the next pair would be occupied.
  const { parked } = new CarFlow([road]).tick(0.1, x, z, 0, false, false, [], true)
  const stations = parked.map(car => car.id - road[0] * 100003)
  for (const station of [-110, 110, -170, 170, -276, 278]) {
    assert.ok(road[4].includes(station))
    assert.ok(!stations.includes(station))
  }
  assert.ok(stations.includes(-336) && stations.includes(338))
})

test('Beach and Jones parking stays on the side opposite the F tracks', () => {
  for (const id of [7602000,2842000,2841000,2840000]) {
    const road = rows.find(([key]) => key === id)
    const flow = new CarFlow([road])
    const [x,z] = road[3][0]
    const { parked } = flow.tick(0.1,x,z,480,false,false,[],true)
    assert.ok(parked.length > 0)
    assert.ok(parked.every(car => car.id - id*100003 > 0))
  }
})

for (const roadId of [7457000,7456000,7455000]) test(`Jefferson parking stays south of the F tracks on ${roadId}`, () => {
  const road = rows.find(([id]) => id === roadId)
  const flow = new CarFlow([road])
  const { parked } = flow.tick(0.1,road[3][0][0],-1864,480,false,false,[],true)
  assert.ok(parked.length > 0)
  assert.ok(parked.every(car => car.id - road[0]*100003 < 0))
})
