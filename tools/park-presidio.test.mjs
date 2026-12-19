import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import { parkPresidioLines } from '../src/streetDetail.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Lake to Fulton has three lanes each way and a double yellow between them', () => {
  const roads = new Map()
  for (const x of [-24, -23])
    for (let z = -1; z <= 4; z++) {
      for (const road of read(x + '_' + z).r)
        if (road[0] === 'Park Presidio' && road[1] === 15) roads.set(JSON.stringify(road[2]), road)
    }
  assert.equal(roads.size, 14)
  const raw = [...roads.values()]
  const before = structuredClone(raw)
  const lines = [],
    stack = []
  let path,
    dash = []
  const g = {
    save() {
      stack.push([this.strokeStyle, dash])
    },
    restore() {
      ;[this.strokeStyle, dash] = stack.pop()
    },
    beginPath() {
      path = []
    },
    setLineDash(pattern) {
      dash = pattern
    },
    lineTo(x, z) {
      path.push([x, z])
    },
    stroke() {
      lines.push({ path, dash, color: this.strokeStyle })
    },
  }
  parkPresidioLines(
    g,
    raw.concat([
      ['Other', 15, raw[0][2]],
      ['Park Presidio', 12, raw[0][2]],
    ]),
  )
  assert.deepEqual(raw, before)
  assert.equal(stack.length, 0)
  assert.equal(lines.length, 42)
  for (const z of new Set(raw.map((r) => r[2][0][1]))) {
    const pair = raw.filter((r) => r[2][0][1] === z)
    assert.equal(pair.length, 2)
    const end = pair[0][2].at(-1)[1]
    const block = lines.filter((l) => l.path[0][1] > z && l.path[0][1] < end)
    const white = block.filter((l) => l.color === '#dfdfd6')
    const yellow = block.filter((l) => l.color === '#eab443')
    assert.equal(white.length, 4)
    assert.equal(yellow.length, 2)
    for (const l of white) assert.deepEqual(l.dash, [3.4, 5])
    for (const l of yellow) assert.deepEqual(l.dash, [])
    for (const l of block)
      for (const [x, v] of l.path) assert.ok(Number.isFinite(x) && v > z + 10 && v < end - 10)
    for (let i = 0; i < yellow[0].path.length; i++) {
      const diff = yellow[1].path[i][0] - yellow[0].path[i][0]
      assert.ok(Math.abs(diff - 0.36) < 1e-6)
    }
  }
})

test('The Archive is centered on the Funston steps and leaves the Clement driveway open', async (t) => {
  const server = await createServer({
    configFile: false,
    // Skip the unrelated street sign textures, which need a browser canvas.
    plugins: [
      {
        name: 'omit-street-textures',
        load(id) {
          if (id.endsWith('/src/streets.ts')) return 'export function shadow() {}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { internetArchive } = await server.ssrLoadModule('/src/internetArchive.ts')
  const buf = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(buf.buffer), (x) => x / 100),
  )
  const lot = read('-23_0').b.find((row) => row.id === '0002068')
  const batch = () => new Batch(terrain, { leaves: {} })
  const b = batch()
  assert.equal(internetArchive(b, { ...lot, id: 'elsewhere' }, true), undefined)
  assert.equal(internetArchive(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
  assert.equal(internetArchive(b, { ...lot, p: [...lot.p.slice(1), lot.p[0]] }, true), undefined)
  assert.equal(b.instances.size, 0)
  let footprint
  for (const near of [false, true]) {
    const model = batch()
    const access = { walker: { box: (...args) => args }, colliders: [] }
    const parts = internetArchive(model, lot, near, near ? access : undefined)
    if (!near) footprint = parts
    else assert.deepEqual(parts, footprint)
    assert.equal(measuredRoof(lot, -5596.3, 200.4), 68.9)
    assert.equal(measuredRoof(lot, -5588.9, 219.8), 60.14)
    assert.equal(measuredRoof(lot, -5578, 182.5), lot.base)
    assert.equal(measuredRoof(lot, -5614.4, 198.555), 65.9)
    assert.equal(measuredRoof(lot, -5615, 176), lot.base)
    for (const { matrices } of model.instances.values()) assert.ok(matrices.every(Number.isFinite))
    for (const { xyz } of model.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
    const { xyz, index } = model.surface('flat')
    for (let i = 0; i < 240; i += 12) {
      const [a, c, d] = index.slice(i, i + 3).map((j) => xyz.slice(j * 3, j * 3 + 3))
      assert.ok((c[2] - a[2]) * (d[0] - a[0]) - (c[0] - a[0]) * (d[2] - a[2]) > 0)
    }
    if (near) {
      assert.equal(access.colliders.length, 2)
      const [landing, ramp] = access.colliders
      assert.ok(Math.abs(landing[0] + 5613.306) < 0.01 && Math.abs(landing[2] - 198.668) < 0.01)
      assert.equal(landing[3], 14)
      assert.ok(ramp[0] < landing[0] && ramp[1] < landing[1] && ramp[6].isQuaternion)
    }
  }
})

test('Highway 1 shares pavement and continuous yellow lines through both MacArthur portals', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { macArthurMedian, westApproach } = await server.ssrLoadModule('/src/westApproach.ts')
  const { golden } = read('street-detail')
  const both = golden.filter((r) => r.name.startsWith('CA 1 '))
  assert.equal(both.length, 2)
  const median = macArthurMedian(golden)
  assert.equal(macArthurMedian([both[0]]).size, 0)
  const [south, north] = both
  const sum = south.covered[0] + north.covered[1]
  const stations = south.points.map((p, i) => (median.has(p) ? i : -1)).filter((i) => i >= 0)
  assert.ok(stations[0] < south.covered[0] - 100 && stations.at(-1) > south.covered[1] + 80)
  assert.equal(stations.length, stations.at(-1) - stations[0] + 1)
  assert.equal(median.size, stations.length * 2)
  const edges = new Map(),
    lines = []
  const batch = {
    at: () => 0,
    build() {},
    rod() {},
    post() {},
    quad(_, color, a, b, c, d) {
      if (color === 0xe5b348) lines.push([a, b])
      if (color !== 0x373b40 && color !== 0x54575b) return
      for (const [p, q] of [
        [a, d],
        [b, c],
      ]) {
        const key = JSON.stringify([p, q].map((row) => row.map((x) => +x.toFixed(5))))
        edges.set(key, (edges.get(key) ?? 0) + 1)
      }
    },
  }
  westApproach(
    batch,
    { add() {} },
    both.map((r) => ({ ...r, barrierLinks: undefined })),
    [],
  )
  for (const i of stations) {
    const a = median.get(south.points[i])
    assert.equal(a, median.get(north.points[sum - i]))
    if (i === stations.at(-1)) break
    const b = median.get(south.points[i + 1])
    for (const pair of [
      [a, b],
      [b, a],
    ]) {
      assert.equal(
        edges.get(JSON.stringify(pair.map((row) => row.map((x) => +x.toFixed(5))))),
        1,
        'open road seam at ' + i,
      )
      const close = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.21
      assert.ok(
        lines.some(([p, q]) => close(p, pair[0]) && close(q, pair[1])),
        'center stripe at ' + i,
      )
    }
  }
})
