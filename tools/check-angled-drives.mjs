// Replay only candidate houses in the same walking renderer the city uses.
// With no arguments, verify that all published supplemental doors still fit.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const [, , input = 'public/world/angled-drives.bin', output] = process.argv
const raw = fs.readFileSync(input)
assert.equal(raw.length % 8, 0)
const wanted = new Set()
for (let offset = 0; offset < raw.length; offset += 8)
  wanted.add(String(raw.readUInt32LE(offset)).padStart(7, '0'))
assert.equal(wanted.size, raw.length / 8)
const keys = JSON.parse(fs.readFileSync('public/world/index.json')).tiles.filter((key) =>
  JSON.parse(fs.readFileSync('public/world/' + key + '.json')).b.some((b) => wanted.has(b.id)),
)
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false },
  logLevel: 'error',
})
await server.listen()
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/api/traffic/*', (r) => r.fulfill({ json: { status: 'unavailable' } }))
  await page.goto(server.resolvedUrls.local[0] + '?inspect')
  await page.waitForFunction(() => window.demo && document.querySelector('#loading').hidden, null, {
    timeout: 75000,
  })
  const built = await page.evaluate(
    async ({ keys, words }) => {
      const { Batch } = await import('/src/geometry.ts')
      const { lookup } = await import('/src/roofTones.ts')
      const w = Object.create(window.demo.world)
      w.angledDrives = new Uint32Array(words)
      // Keep colliders and materials out of the active scene.
      const Group = w.scene.constructor
      w.player = { at: w.player.at.bind(w.player), wall: () => {}, box: () => {} }
      const results = new Set()
      for (let i = 0; i < keys.length; i += 12) {
        await Promise.all(
          keys.slice(i, i + 12).map(async (key) => {
            const data = await w.fetch(key)
            const b = new Batch(w.terrain, { ...w.finish })
            const block = { owned: [], colliders: [], root: new Group() }
            const sites = data.b.filter((item) => lookup(w.angledDrives, item.id))
            w.buildings(key, { ...data, b: sites }, true, b, block, results)
            for (const material of block.owned) material.dispose()
          }),
        )
      }
      return [...results].sort()
    },
    { keys, words: [...new Uint32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4)] },
  )
  assert.deepEqual(errors, [])
  assert.ok(built.length && built.every((id) => wanted.has(id)))
  if (output) fs.writeFileSync(output, JSON.stringify(built))
  else assert.deepEqual(built, [...wanted].sort())
  console.log(built.length, 'of', wanted.size, 'garage and entry pairs rendered')
} finally {
  await browser?.close()
  await server.close()
}
