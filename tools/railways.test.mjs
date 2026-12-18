import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { RailNetwork, profiles } from '../src/railNetwork.ts'
import { railHeight, ribbon } from '../src/railMesh.ts'
import { carAlong } from '../src/traffic/service.ts'

const read = (file) => JSON.parse(readFileSync('public/' + file + '.json'))
const network = new RailNetwork(read('world/railways'))
const tiles = new Set(read('world/index').tiles)

test('running rails keep their gauge and position across all four Nob Hill edges', () => {
  assert.equal(profiles.cable.gauge, 1.067)
  for (const dir of [-1, 1]) {
    for (const x of [-401, -400, -399, 0, 65, 79, 80, 81]) {
      const p = network.snap('cable', 'CA', x, 0, dir, 0)
      assert.ok(Math.abs(p.z - 1.75 * dir) < 0.2 && Math.abs(p.x - x) < 0.1, JSON.stringify(p))
    }
    for (const z of [-161, -160, -159, 0, 159, 160, 161, 745, 751]) {
      const p = network.snap('cable', 'PH', 0, z, 0, dir)
      assert.ok(Math.abs(p.x + 1.75 * dir) < 0.1 && Math.abs(p.z - z) < 0.1, JSON.stringify(p))
    }
  }
  assert.equal(network.snap('cable', 'PM', 0, 824.5, 0, 1).x, 0)
  assert.ok(network.near(80, 1.75))
  assert.ok(!network.near(80, 9))
})

test('adjacent ways join exactly on a bend, including reversed digitization', () => {
  const tracks = new RailNetwork({
    paths: [
      [
        'tram',
        'main',
        [
          [0, 0],
          [10, 0],
        ],
        1,
      ],
      [
        'metro',
        'main',
        [
          [17, 4],
          [10, 0],
        ],
        2,
      ],
    ],
  })
  const [a, b] = tracks.segments
  assert.deepEqual(
    a.normalB,
    b.normalB.map((n) => -n),
  )
  assert.ok(Math.abs(a.normalB[1] - 1) < 1e-10)
  assert.ok(a.normalB[0] < 0)
})

test('every surface segment has continuous mesh coverage through tile and terrain cuts', () => {
  const covered = new Map()
  for (const key of tiles) {
    const [x, z] = key.split('_').map((i) => 250 * Number(i))
    for (const s of network.at(x, z)) {
      ribbon(s, profiles[s.kind].width, x, z, (poly) => {
        assert.notEqual(s.role, 'tunnel')
        // Integrate the area in texture space. One continuous bed has
        // exactly its full length regardless of mitres or the local slope.
        let twice = 0
        for (let j = 0; j < poly.length; j++) {
          const [px, pz, u, v] = poly[j],
            [, , , next] = poly[(j + 1) % poly.length]
          assert.ok(px >= x - 1e-6 && px <= x + 250 + 1e-6 && pz >= z - 1e-6 && pz <= z + 250 + 1e-6)
          twice += u * next - v * poly[(j + 1) % poly.length][2]
        }
        covered.set(s, (covered.get(s) ?? 0) + Math.abs(twice) * 1.65)
      })
    }
  }
  let km = 0
  for (const s of network.segments) {
    if (s.role === 'tunnel') {
      assert.ok(!covered.has(s))
      continue
    }
    km += s.length / 1000
    assert.ok(Math.abs((covered.get(s) ?? 0) - s.length) < 1e-5, JSON.stringify(s))
  }
  assert.ok(km > 168)
})

test('rail heights interpolate the terrain triangles on both sides of a ridge', () => {
  const ground = (x, z) => (x === 500 && z === 500 ? 10 : 0)
  assert.ok(Math.abs(railHeight(ground, 501, 501) - 6) < 1e-10)
  assert.equal(railHeight(ground, 503, 503), 0)
  assert.equal(railHeight(ground, 502, 503), 0)
})

test('Caltrain stays on a mapped track through the offset at Potrero and enters the real tunnel', () => {
  const schedule = read('transit/caltrain')
  const trip = schedule.trips.find(([id]) => id === '102')
  const path = schedule.shapes[schedule.patterns[trip[2]][0]]
  const sample = (d) => {
    const { x, z, dx, dz } = carAlong(path, d, 24.5, 0, 7, true)
    return network.snap('caltrain', 'Local Weekday', x, z, dx, dz)
  }
  for (let d = 0; d < 7990; d += 5) assert.ok(sample(d), 'unmatched at ' + d)
  const rear = carAlong(path, 0, 24.5, 6, 7, true)
  const front = carAlong(path, 0, 24.5, 0, 7, true)
  assert.ok(rear.x < path[0][0] && rear.z > path[0][1])
  assert.ok(Math.hypot(front.x - rear.x, front.z - rear.z) > 148)
  assert.equal(sample(1500).tunnel, false)
  assert.equal(sample(2000).tunnel, true)
  assert.equal(sample(2500).tunnel, false)
  assert.equal(sample(2000).dx < 0, true)
  assert.equal(network.snap('bus', '1', 0, 0, 1, 0), undefined)
})
