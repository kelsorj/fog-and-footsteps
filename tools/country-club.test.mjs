import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

// Footprints around Country Club Drive.
function lots() {
  const found = new Map()
  for (let x = -36; x <= -34; x++) for (let z = 20; z <= 23; z++) {
    const path = `public/world/${x}_${z}.json`
    if (!existsSync(path)) continue
    for (const lot of JSON.parse(readFileSync(path)).b) if (!found.has(lot.id)) found.set(lot.id, lot.p)
  }
  return found
}

async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  return server.ssrLoadModule('/src/countryClub.ts')
}

test('every Country Club front names a street wall of its own footprint', async (t) => {
  const { pairedFronts, rowFronts } = await load(t)
  const found = lots()
  const entries = [...Object.entries(pairedFronts), ...Object.entries(rowFronts)]
  assert.equal(new Set(entries.map(([id]) => id)).size, entries.length, 'one front per footprint')
  for (const [id, [corner]] of entries) {
    const p = found.get(id)
    assert.ok(p, 'missing footprint ' + id)
    const i = p.findIndex((v) => v[0] === corner)
    assert.ok(i >= 0, id + ' has no wall starting at ' + corner)
    const [x, z] = p[(i + 1) % p.length]
    const length = Math.hypot(x - p[i][0], z - p[i][1])
    assert.ok(length > 7.5 && length < 9.5, id + ' front is ' + length.toFixed(1) + ' m')
  }
})

test('the fronts photographed looking south stand south of the street', async (t) => {
  const { pairedFronts, rowFronts } = await load(t)
  const found = lots()
  // 1145074729252501 shows the peach house east of the blue gable.
  const [peach, gable] = ['0087392', '0069979'].map((id) => found.get(id))
  assert.equal(pairedFronts['0087392'][1], 'peach')
  assert.equal(pairedFronts['0069979'][1], 'gable')
  const north = (p) => Math.min(...p.map((v) => v[1]))
  const west = (p) => Math.min(...p.map((v) => v[0]))
  assert.ok(north(peach) > 5605 && north(gable) > 5605)
  assert.ok(west(peach) > west(gable))
  // The houses opposite keep their own fronts.
  for (const id of ['0057721', '0055282']) {
    assert.ok(rowFronts[id] && !pairedFronts[id])
    assert.ok(Math.max(...found.get(id).map((v) => v[1])) < 5595)
  }
})

test('a row front draws one or two garage doors as specified', async (t) => {
  const { rowFront, rowFronts } = await load(t)
  const count = (id) => {
    const faces = []
    const batch = {
      at: () => 0,
      quad() {},
      triangle() {},
      rod() {},
      box() {},
      solid() {},
    }
    const wall = {
      b: batch,
      len: 8.4,
      pt: (u, y, out = 0) => [u, y, out],
      face: (key, colour, u, y, w, h) => faces.push({ colour, u, y, w, h }),
      ledge() {},
    }
    const spec = rowFronts[id][1]
    rowFront(wall, 0, 5.8, false, spec)
    return faces.filter((f) => f.colour === spec.door && f.y === 0 && Math.abs(f.w - 2.9) < 1e-9).length
  }
  assert.equal(count('0057223'), 2)
  assert.equal(count('0055282'), 2)
  assert.equal(count('0050410'), 1)
})
