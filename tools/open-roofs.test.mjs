import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Open roofs preserve pedestrian clearance, individual supports and the overhead profile', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { openRoof } = await server.ssrLoadModule('/src/openRoofs.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const tiles = {
    '-2_-7': ['0030789'],
    '4_5': ['0050940'],
    '3_5': ['0054356'],
    '-5_0': ['0011216'],
    '1_5': ['0072921'],
    '-2_8': ['0010603'],
    '-5_11': ['0017041', '0052410'],
    '-12_-6': ['0052988'],
    '-26_9': ['0136454', '0095195'],
    '0_6': ['0012583'],
    '-6_3': ['0037209'],
    '-8_11': ['0158521', '0094548'],
    '-14_6': ['0079502'],
    '-12_6': ['0026591', '0157816', '0009509', '0159458'],
    '-12_11': ['0158617', '0158847'],
    '-23_1': ['0120839'],
    '-6_18': ['0014364'],
    '-27_17': ['0026482'],
    '-27_0': ['0141792', '0144950'],
    '-3_26': ['0016512', '0028108'],
    '-3_27': ['0157833'],
    '-5_8': ['0029662'],
    '-11_11': ['0059932'],
    '-2_20': ['0085877'],
    '-4_26': ['0156723', '0077965'],
    '-3_30': ['0157429', '0157439'],
    '-21_33': ['0012326'],
    '-12_25': ['0035035'],
    '-17_30': ['0113198'],
    '-3_8': ['0063114'],
    '-17_31': ['0045341'],
    '-7_16': ['0145093'],
    '4_0': ['0003806'],
    '-7_-6': ['0022360'],
    '-18_2': ['0013714'],
    '-9_21': ['0013754'],
    '-16_2': ['0029782'],
    '-22_1': ['0103642'],
    '5_1': [
      '0157274',
      '0157345',
      '0158081',
      '0139446',
      '0158977',
      '0145157',
      '0158197',
      '0144499',
      '0158103',
      '0147272',
      '0144315',
      '0106004',
    ],
    '-29_27': ['0008210', '0152839', '0008669'],
    '-5_24': ['0003202', '0002891'],
    '-28_28': ['0011440'],
  }
  let total = 0
  for (const [tile, ids] of Object.entries(tiles)) {
    const lots = read(tile).b
    for (const id of ids) {
      total++
      const raw = lots.find((l) => l.id === id)
      assert.ok(raw, id)
      const { p } = raw
      const profiles = []
      for (const near of [true, false]) {
        const b = new Batch(terrain, {})
        const lot = { ...raw }
        assert.equal(openRoof(b, { ...raw, p: p.slice(1) }, near), undefined)
        assert.equal(openRoof(b, { ...raw, p: [[0, 0], ...p.slice(1)] }, near), undefined)
        const parts = openRoof(b, lot, near)
        assert.ok(parts?.length, id)
        profiles.push(parts)
        for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite), id)
        for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite), id)
        const blocked = (x, z) =>
          parts.some((part) => part.base < terrain.at(x, z) + 1.88 && contains(part.p, x, z))
        const cx = (vs) => vs.reduce((s, v) => s + v, 0) / vs.length
        // The loading platform continues beyond both ends of the blue
        // Alemany roof. Only its 20 uncovered spaces extend outside.
        const loading = id === '0002891' ? new Wall(b, ...p[1], ...p[2]) : undefined
        // The surveyed axis differs slightly from the rounded footprint edge.
        // Using that edge for depth introduces 5 cm of drift at the far end.
        const depthAt = ([x, z]) => x * Math.sin(2.617304) - z * Math.cos(2.617304)
        const front = loading && Math.min(...p.map(depthAt))
        let platforms = 0, shoulders = 0
        for (const part of parts) {
          assert.ok(part.top > part.base, id)
          const x = cx(part.p.map((v) => v[0])),
            z = cx(part.p.map((v) => v[1]))
          if (part.base < terrain.at(x, z) + 1.88) {
            if (loading && !contains(p, x, z)) {
              const { dx, dz } = loading
              const u = (x - loading.x) * dx + (z - loading.z) * dz
              const d = (x - loading.x) * dz - (z - loading.z) * dx
              assert.ok((u < 0 || u > loading.len) && u > -12.56 && u < 149.51, id)
              assert.ok(part.top >= 7.42 && part.top <= 9.06, id)
              // The recessed deck has a continuous rear slab and separate
              // shoulders facing the aisle. Check both edges of every piece.
              const depths = part.p.map((v) => depthAt(v) - front)
              const slab = d > 5.1
              assert.ok(Math.abs(Math.min(...depths) - (slab ? 5.1 : 4.04)) < 0.01, id)
              assert.ok(Math.abs(Math.max(...depths) - (slab ? 6.68 : 5.1)) < 0.01, id)
              if (slab) platforms++
              else shoulders++
            } else assert.ok(contains(p, x, z), id)
            assert.ok(blocked(x, z), id)
          }
        }
        const xs = p.map((v) => v[0]),
          zs = p.map((v) => v[1])
        let hits = 0,
          available = 0
        for (let x = Math.min(...xs) + 0.12; x < Math.max(...xs); x += 0.45)
          for (let z = Math.min(...zs) + 0.13; z < Math.max(...zs); z += 0.45)
            if (contains(p, x, z)) {
              hits++
              if (!blocked(x, z)) available++
            }
        assert.equal(platforms, loading ? 20 : 0, id)
        // The first Putnam recess abuts the pier, leaving just one shoulder.
        assert.equal(shoulders, loading ? 39 : 0, id)
        // Inside this roof the raised deck also occupies the loading side.
        assert.ok(available / hits > (loading ? 0.69 : 0.72), id)
        assert.equal(Math.max(...parts.map((v) => v.top)), lot.top)
        if (id === '0003806') {
          const w = new Wall(b, ...p[0], ...p[1])
          for (let u = 0; u <= w.len; u += 0.2)
            for (const v of [-4.6, -4.85, -5.1]) {
              const q = point(w, u, v)
              assert.equal(blocked(...q), false)
              if (u > 1 && u < w.len - 1) assert.equal(measuredRoof(lot, ...q), lot.top)
            }
        }
      }
      assert.deepEqual(profiles[0], profiles[1], id)
    }
  }
  assert.equal(total, 67)
})

test('Every inspected street view for the 67 open roofs has a fresh game image', () => {
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  const updated = entries.filter((row) => row.recheck?.revision === 'open-roofs')
  const ids = new Set(updated.map((row) => row.id))
  assert.equal(ids.size, 67)
  assert.ok(updated.length >= 132)
  for (const row of updated) {
    assert.notEqual(row.model, row.recheck.model, row.id)
    assert.match(row.recheck.model, /^[0-9a-f]{64}$/)
    assert.ok(row.recheck.note.length > 20, row.id)
  }
})
