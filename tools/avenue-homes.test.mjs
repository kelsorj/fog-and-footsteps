import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('21st Avenue bays clear garage doors, stair flights and landings at both detail levels', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { avenueHome } = await server.ssrLoadModule('/src/avenueHomes.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-26_-1', '-26_0', '-26_2', '-26_4', '-33_-1'].flatMap((tile) => read(tile).b)
  const sites = new Map([
    ['0028589', [6, 12, 53.82, 1.77]],
    ['0031698', [6, 11, 51.87, 1.77]],
    ['0044247', [0, 5, 52.35, 1.77]],
    ['0139216', [6, 11, 61.81, 1.98, 1.615, 3.68]],
    ['0020277', [6, 18, 81.15, 2.31, 11.055, 3.38]],
    ['0059560', [0, 1, 109.21, 1.59]],
  ])
  for (const source of lots) {
    const id = source.id
    const b = new Batch(terrain, {})
    if (!sites.has(id)) {
      assert.equal(avenueHome(b, source, true), undefined)
      continue
    }
    const [left, right, height, u, stairs, run] = sites.get(id)
    const w = new Wall(b, ...source.p[left], ...source.p[right])
    const at = (x, z) => point(w, x, z)
    assert.equal(avenueHome(b, { ...source, p: source.p.slice(1) }, true), undefined)
    assert.equal(avenueHome(b, { ...source, p: [...source.p.slice(1), source.p[0]] }, true), undefined)
    const profiles = []
    for (const near of [false, true]) {
      const lot = { ...source }
      const parts = avenueHome(b, lot, near)
      assert.equal(lot.top, height, id)
      profiles.push(parts)
      const interior = (x, z) => parts.filter((p) => contains(p.p, ...at(x, z)))
      const projected = interior(u, id === '0059560' ? -0.45 : 0.48)
      assert.equal(projected.length, 1, id)
      assert.ok(projected[0].base > terrain.at(...at(u, 0.15)) + 2.45, id)
      assert.ok(interior(u, -6).length, id)
      if (stairs !== undefined) {
        for (const d of [0.1, run / 2, run + 0.5]) {
          const cover = interior(stairs, -d)
          assert.equal(cover.length, 1, id)
          assert.ok(cover[0].base > terrain.at(...at(stairs, 0.15)) + 4.8, id)
        }
        assert.ok(interior(stairs, -run - 1.22).some((part) => part.base < lot.base))
      }
      if (id === '0028589' || id === '0059560') {
        const lower = measuredRoof(lot, ...at(u, -1.42))
        const upper = measuredRoof(lot, ...at(u, -6))
        assert.ok(upper - lower > 2.8 && Math.abs(upper - height) < 0.001, id)
      }
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
    }
    assert.deepEqual(profiles[0], profiles[1])
    sites.delete(id)
  }
  assert.equal(sites.size, 0)
})

test('Updated street views keep the first comparison and earlier corrections for the same camera', () => {
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  const tally = {}
  for (const e of entries) {
    const checks = [e.recheck, ...(e.subsequent ?? [])].filter(Boolean)
    const hit = checks.findIndex((c) => c.revision === 'avenue-homes')
    if (hit === -1) continue
    assert.match(checks[hit].model, /^[a-f0-9]{64}$/)
    assert.notEqual(checks[hit].model, e.model)
    if (['0059560', '0139216'].includes(e.id)) {
      assert.ok(hit > 0)
      assert.notEqual(checks[hit].model, checks[hit - 1].model)
    }
    tally[e.id] = (tally[e.id] ?? 0) + 1
  }
  assert.deepEqual(tally, {
    '0028589': 4,
    '0031698': 4,
    '0044247': 4,
    '0059560': 4,
    '0139216': 1,
    '0020277': 4,
  })
})
