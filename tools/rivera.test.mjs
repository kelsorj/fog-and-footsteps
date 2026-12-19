import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const houses = ['0147552', '0085812', '0049324', '0051099']

test('Every assignment on Rivera Street has usable street or aerial evidence', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const blocks = segments.filter((s) => s[1] === 'RIVERA ST' && s[10].length)
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const compared = new Set([...entries, ...roofs]
    .filter((e) => e.finding !== 'obscured' && e.note?.trim() && e.photo && e.model)
    .map((e) => e.segment + '/' + e.id))
  const sites = blocks.flatMap((s) => s[10].map(([id]) => s[0] + '/' + id))
  assert.equal(blocks.length, 34)
  assert.equal(sites.length, 306)
  assert.deepEqual(sites.filter((site) => !compared.has(site)), [])
})

test('Rivera and 18th retain their setbacks, bay windows and open driveway approaches at both distances', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { riveraBuilding } = await server.ssrLoadModule('/src/rivera.ts')
    const lots = ['-26_16', '-27_16'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
    const { grid } = JSON.parse(readFileSync('public/world/index.json'))
    const data = new Uint8Array(readFileSync('public/world/relief.bin'))
    const terrain = new Elevation(grid, Float32Array.from(new Int16Array(data.buffer), (x) => x / 100))
    for (const id of houses) {
      const lot = lots.find((b) => b.id === id)
      const original = structuredClone(lot)
      const batch = new Batch(terrain, {})
      const parts = riveraBuilding(batch, lot, true)
      assert.deepEqual(parts, riveraBuilding(batch, lot, false))
      assert.deepEqual(lot, original)
      assert.equal(riveraBuilding(batch, { ...lot, p: lot.p.slice(1) }, true), undefined)
      const moved = structuredClone(lot)
      moved.p[0][0] += 1
      assert.equal(riveraBuilding(batch, moved, true), undefined)
      assert.ok(parts.some((a) => a.p.length >= 4 && a.base > lot.base && a.top >= lot.base + 3), id)
      const street = id === '0147552' || id === '0085812'
      const w = street ? new Wall(batch, ...lot.p[3], ...lot.p[id === '0147552' ? 4 : 0])
        : new Wall(batch, ...lot.p.at(-2), ...lot.p.at(-1))
      const [u, door] = {
        '0147552': [7.6, -1.72], '0085812': [3.64, -1.32],
        '0049324': [1.34, 0], '0051099': [1.95, 0],
      }[id]
      const blocked = (v) => {
        const [x, , z] = w.pt(u, 0, v)
        const y = terrain.at(x, z) + 1.4
        return parts.some((a) => y > a.base && y < a.top && contains(a.p, x, z))
      }
      assert.ok(blocked(door - 0.15), id + ' missing garage')
      for (let v = door + 0.15; v < 7; v += 0.1) assert.equal(blocked(v), false, id + ' blocked apron')
      for (const { p, base, top } of parts) {
        assert.ok(p.flat().every(Number.isFinite) && top > base, id)
        for (const [x, z] of p) {
          const distance = street ? 4061.99 + (x + 6317.49) * 9.75 / 94.26 - z
            : -6505.77 - (z - 4042.53) * 21.01 / 205.94 - x
          assert.ok(distance > 7, id + ' intrudes on sidewalk')
        }
      }
      for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
      for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
    }
  } finally {
    await server.close()
  }
})

test('Each Rivera tour house has a new render for every inspected street angle', () => {
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  for (const id of houses) {
    const views = entries.filter((e) => e.id === id && e.recheck?.revision === 'rivera-1')
    const angles = id === '0147552' ? [0, 1, 2] : id === '0085812' ? [0, 1, 3] : [0, 1, 2, 3]
    assert.deepEqual(views.map((e) => e.angle).sort(), angles, id)
    assert.ok(views.every((e) => e.recheck.note.trim() && e.recheck.model !== e.model))
  }
})

const crossings = [
  // footprint, facade endpoints, garage center, clear approach length
  ['0100798', 0, 1, 5.56, 6.3],
  ['0091906', 0, 1, 5.33, 7.2],
  ['0071640', 1, 2, 3.61, 6.3],
  ['0082971', 8, 11, 3.65, 5.9],
  ['0100596', 0, 1, 2.12, 8.3],
  ['0099364', 0, 2, 3.19, 8.8],
]

test('Paired houses at 27th and 31st have separate upper rooms and clear driveways', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { riveraCrossStreet, riveraTree } = await server.ssrLoadModule('/src/riveraCrossings.ts')
    const lots = ['-30_15', '-31_15', '-32_15'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
    const { grid } = JSON.parse(readFileSync('public/world/index.json'))
    const samples = readFileSync('public/world/relief.bin')
    const terrain = new Elevation(grid, Float32Array.from(new Int16Array(samples.buffer, samples.byteOffset, samples.length / 2), (x) => x / 100))
    const b = new Batch(terrain, {})
    const parts = []
    for (const [id] of crossings) {
      const lot = lots.find((v) => v.id === id)
      const before = structuredClone(lot)
      const near = riveraCrossStreet(b, lot, true)
      assert.deepEqual(near, riveraCrossStreet(b, lot, false))
      assert.deepEqual(lot, before)
      assert.equal(riveraCrossStreet(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
      before.p[0][0] += 1
      assert.equal(riveraCrossStreet(b, before, true), undefined)
      assert.ok(near.some((v) => v.base > lot.base + 2 && v.top > lot.base + 5), id)
      for (const v of near) assert.ok(v.p.flat().every(Number.isFinite) && v.top > v.base, id)
      parts.push(...near)
    }
    assert.equal(riveraTree(-7359.5, 3972.5), false)
    assert.equal(riveraTree(-7736.2, 3931.9), false)
    assert.equal(riveraTree(-7736, 3936), true)
    for (const [id, i, j, center, depth] of [...crossings, ['0100798', 1, 2, 8.56, 6.24]]) {
      const { p } = lots.find((v) => v.id === id)
      const w = new Wall(b, ...p[i], ...p[j])
      for (const u of [center - 1, center, center + 1]) {
        for (let d = -0.1; d < depth; d += 0.2) {
          const [x, , z] = w.pt(u, 0, d)
          const h = terrain.at(x, z) + 1.45
          const solid = parts.some((v) => v.base < h && h < v.top && contains(v.p, x, z))
          assert.equal(solid, d < 0, id + ' at ' + u + ', ' + d)
        }
      }
    }
    for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
  } finally {
    await server.close()
  }
})

test('The six houses at 27th and 31st have a follow-up render for each original angle', () => {
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  for (const [id] of crossings) {
    const views = entries.filter((e) => e.id === id && e.recheck?.revision === 'rivera-2')
    assert.deepEqual(views.map((e) => e.angle).sort(), [0, 1, 2, 3], id)
    assert.ok(views.every((e) => e.recheck.note.trim() && e.recheck.model !== e.model))
  }
})

test('Rivera track, low structures and four neighboring fronts retain their measured profiles', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
    const { riveraField } = await server.ssrLoadModule('/src/riveraField.ts')
    const { riveraRow } = await server.ssrLoadModule('/src/riveraWest.ts')
    const { grid, tiles } = JSON.parse(readFileSync('public/world/index.json'))
    const data = new Uint8Array(readFileSync('public/world/relief.bin'))
    const b = new Batch(new Elevation(grid, Float32Array.from(new Int16Array(data.buffer), (x) => x / 100)), {})
    const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
    const elevation = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
    const { entries: aerial } = JSON.parse(readFileSync('docs/aerial-checks.json'))
    const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
    const lots = (tile) => JSON.parse(readFileSync('public/world/' + tile + '.json')).b
    for (const [tile, id, height] of [
      ['-34_14', '0004970', 9.16],
      ['-34_14', '0011788', 2.06],
      ['-34_15', '0163747', 2.3],
      ['-34_15', '0169630', 2.46],
      ['-36_15', '0162489', 1.98],
    ]) {
      const block = lots(tile)
      const lot = block.find((l) => l.id === id)
      const before = structuredClone(lot)
      const parts = riveraField(b, lot, true)
      assert.deepEqual(parts, riveraField(b, lot, false))
      assert.deepEqual(lot, before)
      assert.equal(riveraField(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
      assert.equal(measuredHeight(lot), height)
      assert.ok(parts.every((v) => v.top > v.base && v.p.flat().every(Number.isFinite)))
      const offset = skyline.slice(2, tiles.indexOf(tile) + 2).reduce((a, c) => a + c, 0)
      const start = 2 + skyline[1] + 7 * (block.indexOf(lot) + offset)
      const roof = skyline[start + 2] / 10 - 10 + skyline[start + 4] / 20
      assert.ok(Math.abs(roof - lot.base - (id === '0004970' ? 3.83 : height)) < 0.08, id)
      const [, median, , delta] = elevation[id]
      assert.ok(Math.abs(delta - (lot.base + height - median)) < 0.011, id)
      const check = aerial.find((e) => e.id === id)
      assert.equal(check.recheck.revision, 'rivera-3')
      assert.notEqual(check.recheck.model, check.model)
      if (id === '0004970') {
        const w = new Wall(b, ...lot.p[1], ...lot.p[2])
        const level = (u, d) => {
          const [x, , z] = w.pt(u, 0, -d)
          return +(measuredRoof(lot, x, z) - lot.base).toFixed(2)
        }
        assert.equal(level(8, 0.4), 0.53)
        for (let i = 0; i < 10; i++) assert.equal(level(8, 1.8 + i * 0.665), +(0.86 + i * 0.33).toFixed(2))
        assert.equal(level(33, 8), 9.16)
        assert.equal(level(46, 8), 3.83)
      }
      if (id === '0169630') {
        const [x, , z] = new Wall(b, ...lot.p[0], ...lot.p[1]).pt(1.3, 0, -2.55)
        assert.ok(!parts.some((v) => contains(v.p, x, z) && v.base < lot.base + 1.6))
      }
    }
    for (const [id, edge, drive, views] of [
      ['0161000', 2, 2.4, 2], ['0131876', 2, 1.94, 3],
      ['0073698', 8, 2.03, 2], ['0142369', 3, 5.42, 3],
    ]) {
      const lot = lots('-35_15').find((l) => l.id === id)
      const before = structuredClone(lot)
      const parts = riveraRow(b, lot, true)
      assert.deepEqual(parts, riveraRow(b, lot, false))
      assert.deepEqual(lot, before)
      assert.equal(riveraRow(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
      const w = new Wall(b, ...lot.p[edge], ...lot.p[(edge + 1) % lot.p.length])
      for (const d of [-0.1, 1, 2, 3.32, 4]) {
        const [x, , z] = w.pt(drive, 0, d)
        const solid = parts.some((v) => contains(v.p, x, z) && v.base < lot.base + 1)
        assert.equal(solid, d < 0 || (id === '0131876' && d === 3.32), id)
      }
      const seen = entries.filter((e) => e.id === id && e.recheck?.revision === 'rivera-3')
      assert.equal(seen.length, views)
      assert.ok(seen.every((e) => e.recheck.note.trim() && e.recheck.model !== e.model))
    }
    for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
  } finally {
    await server.close()
  }
})
