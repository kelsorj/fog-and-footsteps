import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const profiles = JSON.parse(readFileSync('src/ortegaGrade.json'))

test('Ortega has two independent retaining walls, a level crossing and clear stairs', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { onOrtega, ortegaHeight, ortegaSurface, ortegaWalls } = await server.ssrLoadModule('/src/ortega.ts')
    const { StreetDetail } = await server.ssrLoadModule('/src/streetDetail.ts')
    assert.deepEqual(profiles.map((p) => p.length), [25, 53])
    for (const rows of profiles) {
      for (const [i, [x, z, low, high]] of rows.entries()) {
        const [a, b] = rows[Math.max(0, i - 1)]
        const [c, d] = rows[Math.min(rows.length - 1, i + 1)]
        const scale = 2.7 / Math.hypot(d - b, c - a)
        for (const side of [-1, 1]) {
          const u = x + side * scale * (d - b), v = z - side * scale * (c - a)
          assert.ok(onOrtega(u, v))
          assert.ok(Math.abs(ortegaHeight(u, v, 190) - (side < 0 ? low : high)) < 0.12, String([x, z, side]))
        }
      }
    }
    assert.equal(ortegaHeight(-5838, 3353, 192.7), 192.7)
    const colliders = []
    for (const x of [-6250, -6000]) for (const z of [3000, 3250]) {
      colliders.push(...ortegaWalls({ quad() {}, rod() {} }, x, z, { box: (...args) => args }))
      const pos = [], uv = [], idx = []
      const cell = ortegaSurface({ at: (u, v) => ortegaHeight(u, v, 190) }, x, z, pos, uv, idx)
      let area = 0
      for (let u = x; u < x + 250; u += 5) for (let v = z; v < z + 250; v += 5)
        if (onOrtega(u, v) && cell(u, v)) area += 25
      assert.equal(uv.length * 3, pos.length * 2)
      for (let i = 0; i < idx.length; i += 3) {
        const a = 3 * idx[i], b = 3 * idx[i + 1], c = 3 * idx[i + 2]
        const tri = ((pos[b + 2] - pos[a + 2]) * (pos[c] - pos[a])
          - (pos[c + 2] - pos[a + 2]) * (pos[b] - pos[a])) / 2
        assert.ok(tri > 0)
        area -= tri
      }
      assert.ok(Math.abs(area) < 1e-6)
    }
    assert.equal(colliders.length, 76)
    assert.ok(colliders.every((c) => c.every(Number.isFinite) && c[4] > 1 && c[5] < 1))
    const data = JSON.parse(readFileSync('public/world/street-detail.json'))
    const streets = new StreetDetail(data, { streets: [] })
    const original = JSON.parse(readFileSync('public/world/-24_13.json')).r
    const { roads } = streets.tile('-24_13', original)
    assert.deepEqual(roads.filter(([name]) => name === 'Ortega').map((r) => r[1]), [9, 6.8, 6.8, 6.8, 6.8, 6.8])
    for (const [name, x, z] of [['Aerial Way', -5823.41, 3430.58], ['Cascade Walk', -5944.52, 3248.46]]) {
      const ends = data.paths.filter(([n, , , k]) => name === n && k === 'steps').map((p) => p[2].at(-1))
      const distance = Math.min(...ends.map(([u, v]) => Math.hypot(x - u, z - v)))
      assert.ok(distance > 4 && distance < 6, name)
    }
  } finally {
    await server.close()
  }
})

test('All 42 occupied segments of Ortega have a usable street view or aerial comparison for each building', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const blocks = segments.filter((s) => s[1] === 'ORTEGA ST' && s[10].length)
  assert.equal(blocks.length, 42)
  const sites = blocks.flatMap((s) => s[10].map(([id]) => s[0] + '/' + id))
  const seen = new Set(['visual-audit', 'aerial-checks']
    .flatMap((file) => JSON.parse(readFileSync('docs/' + file + '.json')).entries)
    .filter((e) => e.finding !== 'obscured' && e.photo && e.model && e.note?.trim())
    .map((e) => e.segment + '/' + e.id))
  assert.equal(sites.length, 392)
  assert.deepEqual(sites.filter((s) => !seen.has(s)), [])
})

test('19th and Ortega has four passable pump lanes and separate shop and pharmacy roofs', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { ortegaCorner } = await server.ssrLoadModule('/src/ortegaCorner.ts')
    const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
    const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
    const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
    const b = new Batch({ at: () => 118 }, {})
    const lots = ['-26_13', '-27_13'].flatMap((k) => JSON.parse(readFileSync('public/world/' + k + '.json')).b)
    for (const [id, views] of [['0097180', 4], ['0067970', 4], ['0161468', 2], ['0001668', 4]]) {
      const lot = lots.find((l) => l.id === id)
      const parts = ortegaCorner(b, lot, true, [])
      assert.ok(parts?.length)
      assert.deepEqual(parts, ortegaCorner(b, lot, false, []))
      assert.equal(ortegaCorner(b, { ...lot, p: lot.p.slice(1) }, true, []), undefined)
      assert.ok(parts.every((part) => part.top > part.base && part.p.flat().every(Number.isFinite)))
      assert.equal(entries.filter((e) => e.id === id && e.recheck?.revision === 'ortega-1').length, views)
      assert.equal(roofs.find((e) => e.id === id).recheck.revision, 'ortega-1')
      if (id === '0097180') {
        const w = new Wall(b, -6512.48, 3377.46, -6502.48, 3378.46)
        const blocked = (u, v) => {
          const [x, , z] = w.pt(u, 0, v)
          return parts.some((s) => s.base < 120 && s.top > 118 && contains(s.p, x, z))
        }
        for (let i = -4; i <= 16; i += 0.25) {
          assert.ok(!blocked(i, 5.1))
          assert.ok(!blocked(7.6, i))
        }
        for (const u of [4.42, 10.82]) for (const v of [1.92, 8.28]) assert.ok(blocked(u, v))
      }
      if (id === '0001668') {
        assert.ok(Math.abs(measuredRoof(lot, -6515.5, 3446) - 126.22) < 0.01)
        assert.ok(Math.abs(measuredRoof(lot, -6489, 3444) - 130.88) < 0.01)
        assert.equal(measuredRoof(lot, -6491, 3466), lot.base)
      }
    }
  } finally {
    await server.close()
  }
})

test('Eight Ortega houses keep measured roofs, driveway clearances and the same walls at both distances', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch } = await server.ssrLoadModule('/src/geometry.ts')
    const { ortegaCorner } = await server.ssrLoadModule('/src/ortegaCorner.ts')
    const { driveways } = await server.ssrLoadModule('/src/ortegaRow.ts')
    const { curbMesh } = await server.ssrLoadModule('/src/curbs.ts')
    const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
    const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
    const expected = new Map([
      ['0078419', 7.17], ['0082465', 7.44], ['0097107', 7.86], ['0099917', 6.92],
      ['0080794', 8.55], ['0092275', 7.94], ['0043321', 9.6], ['0150726', 6.8],
    ])
    for (const tile of [-29, -30]) {
      const data = JSON.parse(readFileSync('public/world/' + tile + '_13.json'))
      const aprons = []
      const curbs = curbMesh(250 * tile, 3250, data.r, undefined, (cut) => {
        driveways(data.b, (start, end, width) => {
          aprons.push(end)
          cut(start, end, width / 2)
        })
      }, () => 0)
      assert.equal(aprons.length, tile === -29 ? 6 : 2)
      for (const [x, z] of aprons) {
        const heights = []
        for (let i = 0; i < curbs.positions.length; i += 3) {
          const [u, y, v] = curbs.positions.slice(i, i + 3)
          if (Math.hypot(x - u, z - v) < 0.87) heights.push(y)
        }
        assert.ok(heights.every((y) => y < 0.01), 'driveway crosses a raised curb at ' + [x, z])
        assert.ok(Math.abs(z - (3355.94 + (x + 7099.22) * 0.10347 - 4.524)) < 0.05)
      }
      for (const lot of data.b.filter((b) => expected.has(b.id))) {
        const b = new Batch({ at: () => lot.base + 0.5 }, {})
        const parts = ortegaCorner(b, lot, true, [])
        assert.ok(parts.length > 1)
        assert.deepEqual(parts, ortegaCorner(b, lot, false, []))
        assert.ok(parts.every((s) => s.top > s.base && s.p.flat().every(Number.isFinite)))
        assert.ok(Math.abs(Math.max(...parts.map((s) => s.top)) - lot.base - expected.get(lot.id)) < 0.001)
        const changed = { ...lot, p: lot.p.slice(1) }
        assert.equal(ortegaCorner(b, changed, true, []), undefined)
        driveways([changed], () => assert.fail('driveway on changed footprint'))
        const views = entries.filter((e) => e.id === lot.id)
        assert.ok(views.length >= 2 && views.every((e) => e.recheck?.revision === 'ortega-2'))
        assert.equal(roofs.find((e) => e.id === lot.id).recheck.revision, 'ortega-2')
        expected.delete(lot.id)
      }
    }
    assert.equal(expected.size, 0)
  } finally {
    await server.close()
  }
})

test('The library keeps its level terrace above the sloping sidewalk and two distinct roof slopes', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Wall } = await server.ssrLoadModule('/src/geometry.ts')
    const { ortegaCorner } = await server.ssrLoadModule('/src/ortegaCorner.ts')
    const { libraryGrade } = await server.ssrLoadModule('/src/ortegaLibrary.ts')
    const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
    const lot = JSON.parse(readFileSync('public/world/-34_12.json')).b.find((l) => l.id === '0003008')
    const batch = new Batch({ at: () => 36 }, {})
    const w = new Wall(batch, ...lot.p[2], ...lot.p[3])
    const at = (u, v, f) => {
      const [x, , z] = w.pt(u, 0, v)
      return f(x, z)
    }
    const grade = (x, z) => libraryGrade(x, z, 36)
    const roof = (x, z) => measuredRoof(lot, x, z)
    const near = ortegaCorner(batch, lot, true, [])
    assert.deepEqual(near, ortegaCorner(batch, lot, false, []))
    assert.equal(ortegaCorner(batch, { ...lot, p: lot.p.slice(1) }, true, []), undefined)
    assert.ok(near.every((p) => p.top > p.base && p.p.flat().every(Number.isFinite)))
    for (let u = 0; u < 35; u++) {
      assert.ok(Math.abs(at(u, 3, grade) - (37.21 - u * 0.0585)) < 0.001)
      assert.equal(at(u, 13, grade), 36)
      assert.equal(at(u, 1, roof), 38.02)
      assert.ok(Math.abs(at(u, -4, roof) - (44 - u * 0.069)) < 0.22)
    }
    assert.equal(at(20, -14, roof), 44.2)
    assert.ok(Math.abs(at(20, -27, roof) - 42.47) < 0.23)
    assert.equal(at(6, -14, roof), 42.08)
    for (const [file, count] of [['visual-audit', 4], ['aerial-checks', 1]]) {
      const { entries } = JSON.parse(readFileSync('docs/' + file + '.json'))
      assert.equal(entries.filter((e) => e.id === lot.id && e.recheck?.revision === 'ortega-3').length, count)
    }
  } finally {
    await server.close()
  }
})
