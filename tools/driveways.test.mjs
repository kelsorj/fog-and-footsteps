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
  const file = readFileSync('public/world/driveways.bin')
  const records = new Uint32Array(file.buffer, file.byteOffset, file.length / 4)
  const stats = JSON.parse(readFileSync('docs/driveway-survey.json'))
  assert.equal(records.length, 2 * stats.matches)
  assert.ok(stats.matches > 0 && stats.matches <= stats.residential && stats.matches <= stats.straight)
  for (let i = 2; i < records.length; i += 2) assert.ok(records[i] > records[i - 2])
  let found = 0,
    wide = 0
  const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
  const { tiles } = read('index')
  const planting = read('planting')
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
      const code = lookup(records, id)
      if (!code) continue
      found++
      const edge = (code & 63) - 1
      const [x, z] = p[edge],
        [a, c] = p[(edge + 1) % p.length]
      const length = Math.hypot(a - x, c - z)
      const result = garagePlan(code, p.length, edge, length)
      assert.ok(result, id)
      const depth = ((code >>> 6) & 3) * 4 + ((code >>> 21) & 7) / 2
      assert.ok(depth >= 2 && depth <= 14)
      const tx = (a - x) / length,
        tz = (c - z) / length
      const cx = x + tx * result.center,
        cz = z + tz * result.center
      const key = cell(cx, cz)
      if (!paths.has(key)) paths.set(key, [])
      paths.get(key).push({ id, cx, cz, tx, tz, depth, half: result.width / 2 })
      if (result.width > 4) wide++
      assert.equal(garagePlan(code, p.length + 1, edge, length), undefined)
      assert.equal(garagePlan(code, p.length, (edge + 1) % p.length, length), undefined)
      assert.equal(garagePlan(code, p.length, edge, result.right), undefined)
    }
  }
  assert.equal(found, stats.matches)
  assert.equal(wide, stats.wide)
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
  const code = (2 << 30) | (4 << 24) | (20 << 16) | (45 << 8) | 1
  const plan = garagePlan(code, 4, 0, 9)
  assert.deepEqual(plan, { center: 2.25, width: 3, left: 0.75, right: 3.75, access: 2 })
  assert.equal(garagePlan(code & 0x3fffffff, 4, 0, 9), undefined)
  const makeWall = (slope) => new Wall(new Batch({ at: (x) => 20 + x * slope }, {}), 0, 0, 9, 0)
  assert.equal(fitGarage(makeWall(0), plan, 22.2, 1.5), undefined)
  assert.equal(fitGarage(makeWall(0.18), plan, 24, 1.5), undefined)
  const wall = makeWall(-0.1)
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
