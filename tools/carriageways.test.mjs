import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { StreetDetail, crossingEdge } from '../src/streetDetail.ts'
import { CarFlow } from '../src/carFlow.ts'
import { curbMesh } from '../src/curbs.ts'
import { gutters as paintGutters } from '../src/curbSurface.ts'
import surveyed from '../src/carriageways.json' with { type: 'json' }
import { arcTiles, cornerTiles } from '../src/curbOpenings.ts'
import blocks from '../src/blockWidths.json' with { type: 'json' }
import fits from '../src/curbFits.json' with { type: 'json' }
import junctions from '../src/junctions.json' with { type: 'json' }

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))
const raw = readFileSync('public/world/corner-curbs.bin')
const corners = cornerTiles(new Uint32Array(raw.buffer, raw.byteOffset, raw.length / 4))
const offsets = readFileSync('public/world/curb-arcs.bin')
const arcs = arcTiles(new Uint32Array(offsets.buffer, offsets.byteOffset, offsets.length / 4))
const map = new StreetDetail(read('street-detail'), {})

test('Measured routes reach every neighboring stream tile and keep both graph nodes', () => {
  const runs = new Map()
  for (const [name, , a, b] of surveyed) {
    for (const [width, path, span, mid] of [a, b]) {
      runs.set(JSON.stringify([name, width, path]), [name, span, [path[0], ...mid, path[3]]])
    }
  }
  const found = new Set()
  for (const key of read('index').tiles) {
    const original = read(key).r
    const matches = original.map((r) => JSON.stringify(r)).filter((r) => runs.has(r))
    if (!matches.length) continue
    const rendered = map.routes(key, original).map((r) => JSON.stringify(r))
    for (const r of matches) {
      assert.ok(rendered.includes(JSON.stringify(runs.get(r))), key + ' ' + r)
      assert.ok(!rendered.includes(r))
      found.add(r)
    }
  }
  assert.equal(found.size, 2 * surveyed.length)
  assert.ok(surveyed.length >= 167)
})

test('A changed turn, name or width cannot inherit a stale curb fit', () => {
  const [name, , [width, path]] = surveyed.find(([name]) => name === 'Lombard')
  const altered = structuredClone(path)
  altered[2][1] += 0.1
  const original = [
    [name, width, altered],
    [name, width + 1, path],
    ['Other', width, path],
  ]
  assert.deepEqual(map.tile('sample', original).roads, original)
})

test('Single and split curb fits replace every tile copy, only on an exact source match', () => {
  const expected = new Map()
  for (const [name, w, p, span, q] of [...fits, ...blocks]) {
    const key = JSON.stringify([name, w, p])
    assert.ok(!expected.has(key))
    expected.set(key, JSON.stringify(q ? [name, span, q, 1] : [name, span, p]))
    const stale = [[name, w + 0.01, p]]
    assert.deepEqual(map.tile('sample', stale).roads, stale)
  }
  const found = new Set()
  for (const key of read('index').tiles) {
    const original = read(key).r
    const matches = original.map((r) => JSON.stringify(r)).filter((k) => expected.has(k))
    if (!matches.length) continue
    const rendered = new Set(map.routes(key, original).map((r) => JSON.stringify(r)))
    for (const source of matches) {
      assert.ok(rendered.has(expected.get(source)), key + ' ' + source)
      assert.ok(!rendered.has(source))
      found.add(source)
    }
  }
  assert.equal(found.size, fits.length + blocks.length)
})

test('Divided pavement follows the block tangent through every tile, without moving graph nodes', () => {
  const matches = new Map(junctions.map((r) => [r.slice(0, 3).join(), r]))
  const seen = new Set()
  for (const key of read('index').tiles) {
    const original = read(key).r
    const surfaces = new Set(map.tile(key, original).roads.map((r) => r.join()))
    for (const route of map.routes(key, original)) {
      const fit = matches.get(route.slice(0, 3).join())
      if (!fit) continue
      seen.add(fit)
      const [name, width, path, start, end, openings] = fit
      const line = [start ?? path[0], ...path.slice(1, -1), end ?? path.at(-1)]
      assert.ok(surfaces.has([name, width, line, 1].join()), key + ' ' + name)
      assert.ok(!surfaces.has(route.join()))
      for (const [w, p] of openings) assert.ok(surfaces.has([name, w, p, 1].join()))
      for (const [tip, p] of [
        [start, path],
        [end, [...path].reverse()],
      ]) {
        if (!tip) continue
        const dx = p[2][0] - p[1][0],
          dz = p[2][1] - p[1][1]
        const x = p[1][0] - tip[0],
          z = p[1][1] - tip[1]
        assert.ok(x * dx + z * dz > 0)
        assert.ok(Math.abs(x * dz - z * dx) / Math.hypot(dx, dz) < 0.01)
      }
    }
  }
  assert.equal(seen.size, junctions.length)
  assert.ok(seen.size > 1500)
})

test('Skew turns at Java and Lawton have asphalt between the road strokes and the surveyed gutter', () => {
  for (const [key, u, v] of [
    ['-15_9', -3519.2, 2310.89],
    ['-25_11', -6208.76, 2817.45],
  ]) {
    const [x, z] = key.split('_').map((n) => 250 * n)
    const { roads, details } = map.tile(key, read(key).r)
    const mesh = curbMesh(
      x, z, roads, details, () => {}, () => 0, undefined, undefined, corners.get(key), arcs.get(key),
    )
    let covered = false
    const canvas = {
      beginPath() {},
      moveTo() {},
      lineTo() {},
      rect(a, b, w, h) {
        if (a <= u && u <= a + w && b <= v && v <= b + h) covered = true
      },
      fill() { assert.equal(this.fillStyle, '#46474b') },
      stroke() { assert.ok(covered, key) },
    }
    paintGutters(canvas, mesh)
    assert.ok(covered, key)
  }
})

test('The Guerrero curb stays straight all the way to both crosswalks at 14th', () => {
  const gutters = []
  for (const key of ['-7_9', '-8_9']) {
    const [x, z] = key.split('_').map((n) => 250 * n)
    const { roads, details } = map.tile(key, read(key).r)
    const { positions, gutter } = curbMesh(
      x,
      z,
      roads,
      details,
      () => {},
      () => 0,
      undefined,
      undefined,
      corners.get(key),
      arcs.get(key),
    )
    for (const i of gutter) {
      const dx = positions[i * 3] + 1744.71,
        dz = positions[i * 3 + 2] - 2422.65
      gutters.push([0.9966 * dx + 0.082 * dz, 0.9966 * dz - 0.082 * dx])
    }
  }
  for (const side of [-1, 1])
    for (const direction of [-1, 1]) {
      const offset = (station) =>
        gutters
          .filter(([x, z]) => side * x > 4 && side * x < 12 && Math.abs(z * direction - station) < 0.9)
          .map(([x]) => x * side)
      const mid = offset(25)
      assert.ok(mid.length && Math.min(...mid) > 7.6)
      for (let s = 8; s <= 17; s++) {
        const curb = offset(s)
        assert.ok(curb.length && Math.min(...curb) >= mid[0] - 0.12, [side, direction, s, curb])
      }
    }
  assert.ok(!gutters.some(([x, z]) => Math.abs(x) < 3 && Math.abs(z) < 12))
  for (const direction of [-1, 1])
    assert.ok(gutters.some(([x, z]) => Math.abs(x) < 2 && z * direction > 16 && z * direction < 20))
})

test('Guerrero has raised walks on both sides of 14th and across the southern tile seam', () => {
  for (const key of ['-7_9', '-8_9', '-8_10']) {
    const [x, z] = key.split('_').map((n) => 250 * n)
    const { roads, details } = map.tile(key, read(key).r)
    const { positions } = curbMesh(
      x,
      z,
      roads,
      details,
      () => {},
      () => 0,
      undefined,
      undefined,
      corners.get(key),
      arcs.get(key),
    )
    const raised = new Set()
    for (let i = 0; i < positions.length; i += 3) {
      if (positions[i + 1] > 0.12) raised.add([positions[i], positions[i + 2]].join())
    }
    const points =
      key === '-7_9'
        ? [
            [-1732, 2380],
            [-1738, 2460],
          ]
        : key === '-8_9'
          ? [
              [-1752, 2380],
              [-1759, 2460],
              [-1762, 2500],
            ]
          : [[-1762, 2500]]
    for (const p of points) assert.ok(raised.has(p.join()), key + ' missing sidewalk at ' + p)
  }
})

test('Traffic follows the fitted Guerrero arms and still connects to Brosnan and Clinton Park', () => {
  const rows = new Map(read('car-roads').map((r) => [r[0], r]))
  const sections = fits.filter(([name]) => name === 'Guerrero')
  for (const id of [6575101, 6575102, 6575103, 6575201, 6575202, 6576102, 6576103, 6576201]) {
    const [, , w, p, spaces, , ends] = rows.get(id)
    const route = p.slice()
    if (ends?.nodes) {
      route[0] = ends.nodes[0]
      route[route.length - 1] = ends.nodes[1]
    }
    const section = sections.find(
      ([, , , , q]) => q.join() === route.join() || q.join() === [...route].reverse().join(),
    )
    assert.equal(w, -section[3])
    assert.ok(
      spaces.every((station) => station > 0),
      'no parking against the median',
    )
  }
  for (const [incoming, outgoing, sideStreet] of [
    [6575103, 6575102, 3238000],
    [6575102, 6575101, 4209000],
    [6575201, 6575202, 4210000],
  ]) {
    const junction = rows.get(incoming)[3].at(-1)
    assert.deepEqual(rows.get(outgoing)[3][0], junction)
    assert.ok(rows.get(sideStreet)[3].some((point) => point.join() === junction.join()))
  }
})

test('Vehicles respect a stop line across a tile seam, ignoring parallel and distant stripes', () => {
  const streets = new StreetDetail(
    {
      ...read('street-detail'),
      marks: [
        [269, 90, 269, 110, 1],
        [271, 100, 300, 100, 1],
        [285, 90, 285, 110, 1],
      ],
      trims: {},
    },
    {},
  )
  assert.equal(streets.stopDistance([249, 100], [330, 100]), 24.5)
  assert.equal(streets.stopDistance([249, 100], [180, 100]), 14)
})

test('Both directions stay in lane, can turn at 14th, and stop clear of the zebra', () => {
  const roads = new Map([...new CarFlow(read('car-roads')).segments].map((r) => [r.id, r]))
  for (const [from, to] of [
    [6575202, 6576201],
    [6576102, 6575103],
    [6577101, 6576103],
    [6576201, 6577201],
  ]) {
    const r = roads.get(from),
      s = roads.get(to)
    const exit = r.lanes[0].exit
    assert.ok(exit.out.includes(s.lanes[0]))
    const a = r.path.at(-1),
      b = s.path[0]
    assert.ok(Math.hypot(b[0] - a[0], b[1] - a[1]) < 1)
    if (to === 6576201 || to === 6575103) {
      assert.ok(exit.out.some((lane) => lane.road.id === 589000))
      assert.ok(Math.abs(a[0] + 1744.71) > 4)
    }
  }
  const west = roads.get(590000)
  const { details } = map.tile('-7_9', read('-7_9').r)
  const stripe = crossingEdge(west.path.at(-1), west.path[0], details.marks)
  assert.ok(stripe > 15)
  assert.ok(west.lanes[0].stop >= stripe + 3)
})

test('Van Ness keeps the two surveyed sidewalks and median between Pacific and Broadway', () => {
  const traffic = read('car-roads')
  const { roads } = map.tile('-5_-3', read('-5_-3').r)
  for (const [cnn, width, left, right] of [[13163101, 11.88, -1187.99, -1176.11], [13163201, 11.85, -1171.51, -1159.66]]) {
    const [, , span, path] = traffic.find(r => r[0] === cnn)
    assert.equal(span, -width)
    assert.ok(roads.some(([name, w, p]) => name === 'Van Ness' && w === width &&
      (p.join() === path.join() || p.join() === path.slice().reverse().join())))
    const x = (path[1][0] + path[2][0]) / 2
    assert.ok(Math.abs(x - width / 2 - left) < 0.04)
    assert.ok(Math.abs(x + width / 2 - right) < 0.04)
  }
})

test('Vallejo bus lanes connect through the tile seam but carry no general traffic or parking', () => {
  const traffic = read('car-roads')
  for (const cnn of [13164101, 13164201, 13165101, 13165201]) {
    const [, , width, path, stalls, , link] = traffic.find(r => r[0] === cnn)
    assert.ok(width < 0 && Math.abs(width) < 11)
    assert.deepEqual(stalls, [])
    assert.ok(link.nodes.some(p => p.join() === '-1173.59,-709.1'))
    for (const [x] of path) assert.ok(x < -1182 || x > -1164)
  }
  for (const key of ['-5_-3', '-5_-4']) {
    const { roads } = map.tile(key, read(key).r)
    const lanes = roads.filter(([name, w, path]) => name === 'Van Ness' && w === 7.4 && path[0][0] === -1173.3)
    assert.equal(lanes.length, 1)
    assert.equal(lanes[0][2][0][1], -709.1)
    assert.equal(lanes[0][2].at(-1)[1], -813.17)
  }
})
