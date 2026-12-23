import test from 'node:test'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { freewaySpeeds } from '../server/pems.mjs'
import { citySources } from '../server/city.mjs'
import { snapshot } from '../src/cityFeeds.ts'
import { CarFlow } from '../src/carFlow.ts'
import { highwayReport, streetLevel, TrafficFlow } from '../src/traffic/flow.ts'

const row = '416144,193,.0883,53,639.216,12.1,53,,2.23,20,100'
const winter = '12/22/2026 12:55:00'
const stamp = Date.parse('2026-12-22T12:55:00-08:00') / 1000
const raw = (header, ...rows) => new TextEncoder().encode([header, ...rows].join('\r\n'))

test('PeMS relay keeps only observed SF mainlines and never exposes a 511 key', async () => {
  const feeds = citySources('private', async (url) => {
    assert.equal(url, 'https://pems.dot.ca.gov/feeds/D4/Data/5min/5minagg_latest.txt')
    return new Response(
      raw(
        '01/01/2020 01:05:00',
        row,
        row.replace('416144', '999999'),
        row.replace(',53,', ',,'),
        row.replace(',53,', ',999,'),
        row.replace(',53,', ',NaN,'),
        row.replace(',100', ',0'),
      ),
    )
  })
  const { items, status } = await feeds.speeds()
  assert.equal(status, 'ok')
  assert.deepEqual(items, [{ route: '1', dir: 'N', point: [-122.469662, 37.791909], mph: 53 }])
  assert.equal(freewaySpeeds(raw(winter, row.replace(',53,', ',0,')), stamp).items[0].mph, 0)
  assert.throws(() => freewaySpeeds(raw('invalid', row), stamp))
  assert.throws(() => freewaySpeeds(raw(winter, row), stamp - 3600))
  assert.throws(() => freewaySpeeds(raw(winter, '416144,1,1,60'), stamp))
})

test('PeMS uses the Pacific interval even across DST and expires by observation time', () => {
  const summer = Date.parse('2026-07-04T12:55:00-07:00') / 1000
  assert.equal(freewaySpeeds(raw('07/04/2026 12:55:00', row), summer).timestamp, summer)
  for (const offset of ['-07:00', '-08:00']) {
    const autumn = Date.parse('2026-11-01T01:10:00' + offset) / 1000
    assert.equal(freewaySpeeds(raw('11/01/2026 01:10:00', row), autumn + 600).timestamp, autumn)
  }
  const speeds = freewaySpeeds(raw(winter, row), stamp)
  const view = (age) => snapshot({ speeds }, stamp + age, (lat, lon) => [lat, lon])
  assert.equal(view(1200).speedAt, stamp)
  assert.deepEqual(view(1200).speeds[0].point, [37.791909, -122.469662])
  assert.equal(view(1800).speeds, undefined)
})

test('use the nearest speed for the same route and direction, with active closures taking precedence', () => {
  const h = { route: '80', dir: 'E', center: [0, 0] }
  const speed = { route: '80', dir: 'E', point: [150, 0], mph: 24 }
  const closed = {
    active: true,
    kind: 'Road closed',
    direction: 'eastbound',
    road: 'I-80',
    detail: 'Crash',
    points: [[10, 0]],
  }
  const report = (speeds, events = []) => highwayReport(h, speeds, events, 0.2, false)
  const ignore = [
    { ...speed, route: '280' },
    { ...speed, dir: 'W' },
    { ...speed, point: [850, 0] },
  ]
  assert.equal(report(ignore).mph, undefined)
  assert.equal(report([...ignore, speed, { ...speed, point: [400, 0], mph: 60 }]).level, 2)
  assert.equal(report([speed], [closed]).level, 4)
  for (const extra of [
    { direction: 'westbound' },
    { active: false },
    { road: 'I-280' },
    { detail: 'Exit ramp' },
    { points: [[250, 0]] },
  ])
    assert.equal(report([speed], [{ ...closed, ...extra }]).level, 2)
})

test('street colors follow directional counts, weather, queues and full closures', () => {
  const r = { am: 400, pm: 800, width: 10, oneWay: false, factor: 1 }
  assert.equal(streetLevel(r, 1, 0, false, 0), 0)
  assert.equal(streetLevel(r, 1, 0, true, 0), 1)
  assert.equal(streetLevel(r, 1, 1, false, 0), 2)
  assert.equal(streetLevel(r, 0.2, 1, false, 0), 0)
  assert.equal(streetLevel(r, 0.2, 1, false, 5), 3)
  assert.equal(streetLevel({ ...r, factor: 0 }, 1, 0, true, 5), 4)
})

test('renderable street, custom approach and bridge details update on replay and recovery', () => {
  const street = [
    [0, 0],
    [100, 0],
  ]
  const flow = new CarFlow([[123, 5, 9, street, [], [75, 75, 20, 1]]])
  const map = new TrafficFlow({
    streets: [
      street,
      [
        [0, 200],
        [300, 200],
      ],
    ],
    names: ['Sample St', 'CA 1 Northbound · Golden Gate Bridge'],
  })
  map.addBridges([
    {
      name: 'CA 1 Northbound · Golden Gate Bridge',
      points: [
        [0, 200, 18],
        [300, 200, 30],
      ],
    },
    {
      name: 'Bay Bridge',
      points: [
        [120, 100, 60],
        [0, 100, 50],
      ],
    },
  ])
  const city = {
    speedAt: stamp,
    speeds: [
      { route: '1', dir: 'N', point: [50, 200], mph: 12 },
      { route: '80', dir: 'W', point: [20, 100], mph: 36 },
    ],
  }
  const update = (mode) => map.update(flow, 0.3, 0, false, mode, city, false)
  flow.applyEvents([{ cnn: 123, line: true, active: true, kind: 'Road closed', points: street }])
  update(0)
  assert.deepEqual(
    map.routes.filter((r) => r.name.startsWith('Bay Bridge')).map((r) => r.elevations),
    [
      [60, 55],
      [55, 50],
    ],
  )
  assert.deepEqual(
    map.routes.filter((r) => r.name.startsWith('CA 1')).map((r) => r.elevations),
    [
      [18, 22],
      [22, 26],
      [26, 30],
    ],
  )
  assert.equal(map.at(50, 0, 0.1).subtitle, 'Closed')
  assert.equal(map.at(50, 200, 1).subtitle, 'Heavy traffic')
  assert.match(map.at(50, 96, 1).stats, /36 mph/)
  assert.equal(map.at(50, 96, 1).title, 'Bay Bridge Westbound')
  const previous = map.revision
  const closures = map.closureRevision
  flow.applyEvents([])
  update(1)
  assert.ok(map.revision > previous)
  assert.ok(map.closureRevision > closures)
  assert.equal(map.speedTime, '')
  assert.equal(map.at(50, 0, 0.1), undefined)
  assert.equal(map.at(50, 0, 1).title, 'Sample St')
  assert.equal(map.at(50, 200, 1).stats, '')
  update(0)
  assert.match(map.at(50, 200, 1).stats, /12 mph/)
})

test('bikeway pack contains dedicated lanes and trails in world metres, with both sides of Polk distinct', () => {
  const rows = JSON.parse(readFileSync(new URL('../public/world/bikeways.json', import.meta.url), 'utf8'))
  assert.deepEqual(new Set(rows.map(([kind]) => kind)), new Set([1, 2, 4]))
  for (const [, path] of rows) {
    assert.ok(path.length > 1)
    assert.ok(path.every(([x, z]) => Number.isFinite(x) && Number.isFinite(z)))
  }
  const polk = rows.filter(([, path]) =>
    path.some(([x, z]) => Math.abs(x + 1026) < 9 && Math.abs(z - 372) < 2),
  )
  assert.ok(polk.some(([kind, path]) => kind === 4 && path[0][0] > -1026))
  assert.ok(polk.some(([kind, path]) => kind === 2 && path[0][0] < -1026))
})
