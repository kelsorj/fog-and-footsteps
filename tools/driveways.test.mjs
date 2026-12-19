import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import { parkTrees, streetTrees } from '../src/planting.ts'

test('Surveyed driveways stay on their assigned walls and leave space for the entry', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { garagePlan, fitGarage, clearsGarage, residentialGarage } =
    await server.ssrLoadModule('/src/residentialGarage.ts')
  const { Batch, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { lookup } = await server.ssrLoadModule('/src/roofTones.ts')
  const { entryBay } = await server.ssrLoadModule('/src/residentialEntry.ts')
  const entries = new Uint32Array(new Uint8Array(readFileSync('public/world/residential-entries.bin')).buffer)
  const file = readFileSync('public/world/driveways.bin')
  const records = new Uint32Array(file.buffer, file.byteOffset, file.length / 4)
  const added = readFileSync('public/world/angled-drives.bin')
  const angled = new Uint32Array(added.buffer, added.byteOffset, added.byteLength / 4)
  const extra = JSON.parse(readFileSync('docs/angled-drives.json'))
  assert.equal(angled.length, 2 * extra.paved)
  let angledCount = 0
  const stats = JSON.parse(readFileSync('docs/driveway-survey.json'))
  assert.equal(records.length, 2 * stats.matches)
  assert.ok(stats.matches > 0 && stats.matches <= stats.residential && stats.matches <= stats.straight)
  for (let i = 2; i < records.length; i += 2) assert.ok(records[i] > records[i - 2])
  let found = 0,
    wide = 0,
    separate = 0
  const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
  const { tiles } = read('index')
  const planting = read('planting')
  const bays = read('bay-garages')
  let bayCount = 0
  const trees = parkTrees(planting, [
    ...read('landscapes').planting,
    ...read('open-spaces').trees,
    ...read('islands').trees,
  ])
  const paths = new Map()
  const cell = (x, z) => Math.floor(x / 25) * 10000 + Math.floor(z / 25)
  for (const tile of tiles) {
    const { b, t } = read(tile)
    trees.push(...streetTrees(planting, tile, t))
    for (const { id, p } of b) {
      const bay = bays[id]
      const original = lookup(records, id)
      const addition = lookup(angled, id)
      if (addition) {
        assert.ok(!original && !bay && addition >>> 30, id)
        const entry = entryBay(lookup(entries, id), p)
        assert.ok(!entry || entry.edge === (addition & 63) - 1, id)
        angledCount++
      }
      const code = bay?.[1] ?? (original || addition)
      if (!code) continue
      if (bay) bayCount++
      else if (!addition) found++
      const edge = (code & 63) - 1
      const [x, z] = p[edge],
        [a, c] = p[bay?.[0] ?? (edge + 1) % p.length]
      if (bay) assert.deepEqual([x, z, a, c], bay.slice(2))
      const length = Math.hypot(a - x, c - z)
      const result = garagePlan(code, p.length, edge, length)
      assert.ok(result, id)
      if (!result.access) {
        const entrance = entryBay(lookup(entries, id), p)
        assert.ok(entrance && entrance.edge !== edge, id)
        separate++
      }
      const depth = ((code >>> 6) & 3) * 4 + ((code >>> 21) & 7) / 2
      assert.ok(depth >= 2 && depth <= 14)
      const tx = (a - x) / length,
        tz = (c - z) / length
      const cx = x + tx * result.center,
        cz = z + tz * result.center
      const key = cell(cx, cz)
      if (!paths.has(key)) paths.set(key, [])
      paths.get(key).push({ id, cx, cz, tx, tz, depth, half: result.width / 2 })
      if (original && result.width > 4) wide++
      assert.equal(garagePlan(code, p.length + 1, edge, length), undefined)
      assert.equal(garagePlan(code, p.length, (edge + 1) % p.length, length), undefined)
      assert.equal(garagePlan(code, p.length, edge, result.right), undefined)
    }
  }
  assert.equal(bayCount, Object.keys(bays).length)
  assert.equal(angledCount, extra.paved)
  assert.equal(found, stats.matches)
  assert.equal(wide, stats.wide)
  assert.ok(separate > 0)
  assert.equal(separate, stats.separateEntries)
  for (const [x, z] of trees) {
    const key = cell(x, z)
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const { id, cx, cz, tx, tz, depth, half } of paths.get(key + 10000 * i + j) ?? []) {
          const side = Math.abs((x - cx) * tx + (z - cz) * tz)
          const out = (z - cz) * tx - (x - cx) * tz
          const gap = Math.hypot(Math.max(0, side - half), Math.max(0, -out, out - depth))
          if (gap < 0.419) assert.fail('Trunk at ' + [x, z] + ' blocks driveway of ' + id)
        }
  }
  // Centering the door in a 1.95 m strip would clip the garage trim.
  const narrow = new Wall(new Batch({ at: () => 20 }, {}), 0, 0, 5, 0)
  for (const [side, center] of [[1, 3.2], [2, 1.8]]) {
    const code = (side << 30) | (4 << 24) | ((center * 20) << 8) | 1
    const plan = garagePlan(code, 4, 0, narrow.len)
    const fit = fitGarage(narrow, plan, 23, 2.5)
    assert.ok(Math.abs(fit.entry - center) >= 1.25 + 1.02)
    assert.ok(fit.entry >= 0.87 && fit.entry <= 5 - 0.87)
    assert.equal(garagePlan((code & ~0xff00) | (50 << 8), 4, 0, narrow.len), undefined)
  }
  const code = (2 << 30) | (4 << 24) | (20 << 16) | (45 << 8) | 1
  const plan = garagePlan(code, 4, 0, 9)
  assert.deepEqual(plan, { center: 2.25, width: 3, left: 0.75, right: 3.75, access: 2 })
  assert.equal(garagePlan(code & 0x3fffffff, 4, 0, 9), undefined)
  const makeWall = (slope) => new Wall(new Batch({ at: (x) => 20 + x * slope }, {}), 0, 0, 9, 0)
  assert.equal(fitGarage(makeWall(0), plan, 22.2, 1.5), undefined)
  assert.equal(fitGarage(makeWall(0.18), plan, 24, 1.5), undefined)
  const wall = makeWall(-0.1)
  // A narrow projection has no pedestrian door beside the garage.
  const split = (6 << 24) | (1 << 6) | (36 << 8) | 6
  const projection = garagePlan(split, 6, 5, 3.6)
  assert.ok(projection && projection.access === 0)
  assert.equal(garagePlan(split & ~64, 6, 5, 3.6), undefined)
  assert.equal(garagePlan(split, 6, 5, 3.1), undefined)
  const short = new Wall(new Batch({ at: () => 20 }, {}), 0, 0, 3.6, 0)
  const compact = fitGarage(short, projection, 23, 0.9)
  assert.equal(compact.entry, undefined)
  assert.equal(fitGarage(short, projection, 21, 0.9), undefined)
  assert.equal(clearsGarage(compact, 1.8, 1), false)
  residentialGarage(short, compact, 23, 0xffffff, '27')
  const panel = short.b.surface('flat').xyz
  assert.ok(panel.length && panel.every(Number.isFinite))
  assert.ok(panel.every((v, i) => i % 3 !== 0 || (v >= 0 && v <= 3.6)))
  assert.equal(fitGarage(wall, { ...plan, access: 1 }, 23, 7.5), undefined)
  const fit = fitGarage(wall, plan, 23, 1.5)
  assert.ok(fit.entry > fit.right + 1)
  assert.ok(!clearsGarage(fit, fit.entry, 1.6))
  assert.ok(!clearsGarage(fit, 3.8, 1.6))
  assert.ok(clearsGarage(fit, 8.5, 0.8))
  assert.equal(fitGarage(wall, plan, 23, 7.5).entry, 7.5)
  for (let i = 1; i <= 24; i++) residentialGarage(wall, fit, 23, 0xffffff, String(i))
  const { xyz } = wall.b.surface('flat')
  assert.ok(xyz.length > 0 && xyz.every(Number.isFinite))
  assert.ok(xyz.every((v, i) => i % 3 !== 1 || (v > 18.9 && v < 23)))
})
