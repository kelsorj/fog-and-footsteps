import { chromium } from 'playwright'
import fs from 'node:fs'
import { createServer } from 'vite'
// Game renders only. Curated locations are stable across data refreshes.
const root = 'public/audit/'
const out = root + 'views/'
const read = (key) =>
  JSON.parse(
    fs
      .readFileSync(root + key + '.js', 'utf8')
      .split(' = ')
      .slice(1)
      .join(' = '),
  )
const samples = read('sites')
const sampleIds = new Set(samples.map((r) => r.id))
const { leads, rechecks } = read('coverage')
const list = [...samples, ...[...leads, ...rechecks].filter((r) => !sampleIds.has(r.id))]
const args = process.argv.slice(2)
for (const arg of args) if (!list.some((r) => r.id === arg)) throw Error('Unknown review site ' + arg)
fs.mkdirSync(out, { recursive: true })
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false },
  logLevel: 'error',
})
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 540 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/traffic/*', (r) => r.fulfill({ json: { status: 'unavailable' } }))
  await page.goto(server.resolvedUrls.local[0] + '?inspect')
  await page.waitForFunction(() => window.demo?.world.overview && document.querySelector('#loading').hidden)
  for (const row of list) {
    if (args.length && !args.includes(row.id)) continue
    const result = await page.evaluate(async (row) => {
      const { world, renderer, city, camera, walker } = demo
      const { x, z, area, kind } = row
      const ground = walker.at(x, z)
      let shifted
      for (const offset of [0, 18, 38, 65, 95, 130, 180, 230]) {
        for (let i = 0; i < (offset ? 12 : 1); i++) {
          const a = x + offset * Math.cos((i * Math.PI) / 6),
            b = z + offset * Math.sin((i * Math.PI) / 6)
          if (walker.at(a, b) < 0.15 || world.land.submerged(a, b)) continue
          try {
            await world.arrive(a, b, true)
            shifted = Math.hypot(x - walker.position.x, z - walker.position.z)
            break
          } catch (e) {
            if (!/Choose a spot on land|Pick a nearby street/.test(e.message)) throw e
          }
        }
        if (shifted !== undefined) break
      }
      if (shifted === undefined) return { error: 'No land' }
      // A street-level sightline extends beyond the initial nine detail tiles.
      // Allow the surrounding blocks and facade textures to replace their proxies.
      const frames = kind === 'junction' ? 24 : 3
      for (let i = 0; i < frames; i++) await new Promise(requestAnimationFrame)
      const aim = world.roofAt(x, z)
      const cam = camera.clone()
      const h = Math.max(96, Math.min(350, Math.sqrt(area || 0) * 1.12), aim - ground + 83)
      const y = Math.max(ground, 0)
      if (row.pose) {
        cam.position.set(row.pose[0], ground + row.pose[2], row.pose[1])
        cam.lookAt(...(row.aim ?? [x, ground, z]))
        if (kind === 'site' && row.pose[2] >= 400) {
          // Request the same overview sectors and fog as an aerial flight.
          const sun = city.children.find((o) => o.isDirectionalLight)
          world.tick(x, z, sun, 1.45)
          cam.far = 25000
        }
        cam.near = row.pose[2] >= 400 ? 15 : row.pose[2] > 120 ? 3 : 0.9
        cam.updateProjectionMatrix()
      } else if (kind === 'junction') {
        const a = Math.atan2(row.az - z, row.ax - x)
        const { x: px, z: pz } = walker.position
        cam.position.set(px, walker.at(px, pz) + 1.73, pz)
        cam.lookAt(px + Math.cos(a) * 40, cam.position.y + 2.35, pz + Math.sin(a) * 40)
      } else {
        const center = [x, y + Math.max(3, 0.37 * (aim - y)), z]
        // An adjacent high-rise can hide a whole plaza in an oblique view.
        // Match the flight camera's wall test and move over the feature.
        let u = x + h * 0.215,
          v = z + h * 0.52
        if (kind !== 'landmark' && walker.blocksView(center, [u, y + h, v])) {
          u = x + 1
          v = z + 2
        }
        cam.position.set(u, Math.max(y + h, world.roofAt(u, v) + 35), v)
        cam.lookAt(...center)
        cam.near = 0.9
        cam.updateProjectionMatrix()
      }
      renderer.render(city, cam)
      const image = renderer.domElement.toDataURL('image/jpeg', 0.86).split(',')[1]
      return {
        ground,
        aim,
        wet: world.land.submerged(x, z),
        shifted: Math.round(shifted),
        camera: cam.position.toArray(),
        image,
      }
    }, row)
    const { image, ...info } = result
    console.log(row.id, row.label, info.error || info.shifted)
    if (errors.length || !image) throw Error(row.label + ' ' + (info.error || errors.join(' ')))
    fs.writeFileSync(out + row.id + '.jpg', Buffer.from(image, 'base64'))
  }
} finally {
  await browser.close()
  await server.close()
}
