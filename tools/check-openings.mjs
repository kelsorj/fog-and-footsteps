import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

// Compare the actual walking meshes against the same tiles with the
// inventory disabled. Interpolate the lip height on the nearest gutter
// segment. Ground slope itself is excluded from the measurement.
const stats = JSON.parse(fs.readFileSync('docs/curb-openings.json'))
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false },
  logLevel: 'error',
})
await server.listen()
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage({ viewport: { width: 960, height: 600 } })
  p.on('pageerror', (e) => console.log('error', e.message))
  await p.route('**/api/traffic/*', (r) => r.fulfill({ json: { status: 'unavailable' } }))
  await p.goto(server.resolvedUrls.local[0] + '?inspect')
  await p.waitForFunction(() => window.demo && document.querySelector('#loading').hidden, null, {
    timeout: 75000,
  })
  const tiles = await p.evaluate(() => Array.from(demo.world.openings.keys()))
  assert.equal(tiles.length, stats.tiles)
  const total = []
  for (let i = 0; i < tiles.length; i += 12) {
    const rows = await p.evaluate(
      async (keys) => {
        const w = demo.world,
          all = []
        const baseline = Object.create(w)
        baseline.openings = new Map()
        const { curbMesh } = await import('/src/curbs.ts')
        for (const key of keys) {
          const data = await w.fetch(key)
          const [x, z] = key.split('_').map((n) => 250 * Number(n))
          const words = w.openings.get(key)
          const after = w.curbs(data, x, z)
          const before = baseline.curbs(data, x, z)
          let plain
          const sample = (mesh, u, v) => {
            let dist = Infinity,
              value = null
            if (!mesh) return [null, null]
            const { positions: pos, profile: p, gutter: g } = mesh
            for (let t = 0; t < g.length; t += 2) {
              const a = g[t] * 3,
                b = g[t + 1] * 3
              const dx = u - pos[a],
                dz = v - pos[a + 2]
              if (Math.abs(dx) > 3 || Math.abs(dz) > 3) continue
              const rx = pos[b] - pos[a],
                rz = pos[b + 2] - pos[a + 2]
              const f = Math.max(0, Math.min(1, (dx * rx + dz * rz) / (rx * rx + rz * rz || 1)))
              const d = (dx - f * rx) ** 2 + (dz - f * rz) ** 2
              if (d < dist) {
                dist = d
                value = p[a + 1] * (1 - f) + p[b + 1] * f
              }
            }
            return [Math.sqrt(dist), value]
          }
          for (let j = 0; j < words.length; j += 2) {
            const u = ((words[j] & 65535) - 1000) / 100,
              v = ((words[j] >>> 16) - 1000) / 100
            if (u < 0 || v < 0 || u >= 250 || v >= 250) continue
            const [distance, old] = sample(before, u + x, v + z)
            const [to, height] = sample(after, u + x, v + z)
            if (distance == null || distance > 0.15 || to == null || to > 0.15) {
              // Special surfaces, rail corridors and paths may already omit the
              // curb. Compare with a plain stroke before reporting an offset.
              plain ??= curbMesh(
                x,
                z,
                data.r,
                undefined,
                () => {},
                () => 0,
              )
              const [at] = sample(plain, u + x, v + z)
              all.push(at != null && at <= 0.15 ? 'excluded' : 'offset')
            } else if (height > old + 1e-5 || height > 0.01) {
              throw Error('High curb at ' + [u + x, v + z, old, height])
            } else if (old <= 0.001) all.push('alreadyOpen')
            else all.push(height <= 0.001 ? 'lowered' : 'underOneCm')
          }
        }
        return all
      },
      tiles.slice(i, i + 12),
    )
    total.push(...rows)
    if (i % 120 === 0) console.log(i, total.length)
  }
  assert.equal(total.length, stats.matched)
  const result = {}
  for (const status of total) result[status] = (result[status] || 0) + 1
  console.log(result)
  assert.ok(result.lowered > 0.98 * total.length)
} finally {
  await b.close()
  await server.close()
}
