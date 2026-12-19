import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const json = (path) => JSON.parse(readFileSync(path))

test('Street masks belong to this exact set of wall projections', () => {
  const repairs = json('src/foreground.json')
  assert.equal(json('public/world/revision.json').audit, repairs.audit)
  const audit = json('public/facades/audit/' + repairs.audit + '.json')
  const catalog = json('public/world/photos.json').catalog
  let seen = 0
  for (const faces of Object.values(catalog)) {
    for (const [key, f] of Object.entries(faces)) {
      if (repairs.hidden[key]) {
        assert.equal(f.photo, repairs.hidden[key])
        assert.ok(!repairs.masks[key] && !audit.hidden[key])
        seen++
      }
      const entry = repairs.masks[key]
      if (!entry) continue
      seen++
      assert.ok(!audit.hidden[key])
      assert.equal(entry[0], f.photo)
      assert.ok(entry[1].length)
      for (const poly of entry[1]) {
        assert.ok([8, 16].includes(poly.length))
        assert.ok(poly.every((x) => Number.isInteger(x) && x >= 0 && x <= 1000))
      }
    }
  }
  assert.ok(repairs.checked >= 22060)
  assert.equal(seen, Object.keys(repairs.masks).length + Object.keys(repairs.hidden).length)
})

test('Clement stop sign is repaired while large foreground patches use geometry', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { loadWalls } = await server.ssrLoadModule('/src/wallPhotos.ts')
  t.mock.method(globalThis, 'fetch', async (path) => new Response(readFileSync('public/' + path)))
  const { catalog, held } = await loadWalls()
  const repairs = json('src/foreground.json')
  const audit = json('public/facades/audit/' + repairs.audit + '.json')
  const key = '0017719-8'
  const face = Object.values(catalog).find((tile) => tile[key])[key]
  assert.equal(face.photo, repairs.masks[key][0])
  assert.deepEqual(face.mask, [...(audit.masks[key]?.[1] ?? []), ...repairs.masks[key][1]])
  assert.ok(held.get('0000109')?.reasons.includes('foreground'))
  assert.ok(held.get('0059560')?.reasons.includes('manual'))
})
