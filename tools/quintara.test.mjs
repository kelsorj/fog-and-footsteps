import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))

test('All Quintara assignments have street or aerial evidence', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const blocks = segments.filter((s) => s[1] === 'QUINTARA ST' && s[10].length)
  const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const compared = new Set([...entries, ...roofs]
    .filter((e) => e.finding !== 'obscured' && e.photo && e.model && e.note?.trim())
    .map((e) => e.segment + '/' + e.id))
  const sites = blocks.flatMap((s) => s[10].map(([id]) => s[0] + '/' + id))
  assert.equal(blocks.length, 36)
  assert.equal(sites.length, 291)
  assert.deepEqual(sites.filter((site) => !compared.has(site)), [])
})

const houses = [
  ['-29_15', '0085745', 6.49],
  ['-29_15', '0072564', 7.02],
  ['-31_14', '0033671', 9.04],
  ['-31_15', '0062568', 9.14],
  ['-32_14', '0104351', 7.63],
  ['-37_14', '0089223', 6.14],
  ['-37_14', '0089866', 8.87],
]

test('Quintara geometry agrees across the walk, survey, distant skyline and roof profiles', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
    const { quintaraBuilding } = await server.ssrLoadModule('/src/quintara.ts')
    const { grid, tiles } = JSON.parse(readFileSync('public/world/index.json'))
    const data = new Uint8Array(readFileSync('public/world/relief.bin'))
    const b = new Batch(new Elevation(grid, Float32Array.from(new Int16Array(data.buffer), (x) => x / 100)), {})
    const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
    for (const [tile, id, height] of [['-27_15', '0160548', 2.98], ['-23_15', '0082557', 10.53], ...houses]) {
      const block = JSON.parse(readFileSync('public/world/' + tile + '.json')).b
      const lot = block.find((s) => s.id === id)
      const original = structuredClone(lot)
      const parts = quintaraBuilding(b, lot, true)
      assert.ok(parts?.length, id)
      assert.deepEqual(parts, quintaraBuilding(b, lot, false))
      assert.deepEqual(lot, original)
      assert.equal(measuredHeight(lot, 'Quintara'), height)
      assert.equal(measuredHeight(lot, 'Rivera'), undefined)
      assert.equal(quintaraBuilding(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
      assert.ok(parts.every((p) => p.top > p.base && p.p.flat().every(Number.isFinite)))
      const offset = skyline.slice(2, tiles.indexOf(tile) + 2).reduce((a, c) => a + c, 0)
      const start = 2 + skyline[1] + 7 * (block.indexOf(lot) + offset)
      const roof = skyline[start + 2] / 10 - 10 + skyline[start + 4] / 20
      assert.ok(Math.abs(roof - lot.base - height) < 0.08)
      const { p } = lot
      if (id === '0160548') {
        const w = new Wall(b, ...p[10], ...p[0])
        const blocked = (u, v) => {
          const [x, , z] = w.pt(u, 0, v)
          const ground = b.at(x, z)
          return parts.some((a) => a.top > ground + 0.24 && a.base < ground + 1.76 && contains(a.p, x, z))
        }
        for (const u of [3.56, 3.89, 4.22]) {
          for (let v = 4; v > -5; v -= 0.05) assert.equal(blocked(u, v), false)
          assert.equal(blocked(u, -6.69), true)
        }
        for (const u of [1.75, 6.5]) assert.equal(blocked(u, 1), true)
      } else if (id === '0033671') {
        const w = new Wall(b, ...p[0], ...p[1])
        for (const [u, level] of [[2, 9.04], [6, 7]]) {
          const [x, , z] = w.pt(u, 0, -2)
          assert.equal(+(measuredRoof(lot, x, z) - lot.base).toFixed(2), level)
        }
      } else if (id === '0082557') {
        const w = new Wall(b, ...p[2], ...p[3])
        const level = (v) => {
          const [x, , z] = w.pt(6, 0, v)
          return +(measuredRoof(lot, x, z) - lot.base).toFixed(2)
        }
        assert.equal(level(-0.5), 6.19)
        assert.equal(level(-4.9), 10.53)
      }
    }
    for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
  } finally {
    await server.close()
  }
})

test('The arches and flower stand have before and after views from four camera positions', () => {
  for (const id of ['0082557', '0160548']) {
    const views = entries.filter((e) => e.id === id && e.recheck?.revision === 'quintara-1')
    assert.deepEqual(views.map((e) => e.angle).sort(), [0, 1, 2, 3])
    assert.equal(new Set(views.map((e) => e.source)).size, 4)
    assert.ok(views.every((e) => e.recheck.note.trim() && e.recheck.model !== e.model))
  }
})

test('The school sidewalk stays clear in the world and the distant skyline', () => {
  const id = '0157302'
  const tile = '-29_15'
  const { tiles } = JSON.parse(readFileSync('public/world/index.json'))
  const { omit } = JSON.parse(readFileSync('public/world/open-spaces.json'))
  assert.ok(omit.includes(id))
  const lot = JSON.parse(readFileSync('public/world/' + tile + '.json')).b.findIndex((s) => s.id === id)
  assert.ok(lot >= 0)
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  const offset = skyline.slice(2, tiles.indexOf(tile) + 2).reduce((a, c) => a + c, 0)
  assert.equal(skyline[2 + skyline[1] + 7 * (lot + offset) + 4], 0)
  const view = JSON.parse(readFileSync('docs/aerial-checks.json')).entries.find((e) => e.id === id)
  assert.equal(view.recheck.revision, 'quintara-2')
  assert.notEqual(view.model, view.recheck.model)
})

test('Seven more Quintara houses and the cleared curb have individual follow-up renders', () => {
  for (const id of [...houses.map(([, id]) => id), '0157302']) {
    const views = entries.filter((e) => e.id === id && e.recheck?.revision === 'quintara-2')
    assert.ok(views.length, id)
    assert.ok(views.every((e) => e.recheck.note.trim() && e.model !== e.recheck.model), id)
  }
})
