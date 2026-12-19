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
