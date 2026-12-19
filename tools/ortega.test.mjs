import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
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
