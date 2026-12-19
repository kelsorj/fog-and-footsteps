// npm run survey:render -- run-name [tile ...]
// Sample the actual game, with the ordinary detail meshes on both sides of tile seams.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const [, , name, ...only] = process.argv
if (!name || !/^[a-z0-9][a-z0-9_-]*$/i.test(name)) throw Error('Supply a render run name')
const root = join('.cache/building-audit/renders', name)
const { tiles } = JSON.parse(readFileSync('public/world/index.json'))
const known = new Set(tiles)
for (const key of only) if (!known.has(key)) throw Error('Unknown tile ' + key)
// Alternate directions each row to keep most of the neighbourhood loaded.
const order = only.length
  ? only
  : tiles
      .map((k) => k.split('_').map(Number))
      .sort(([x, z], [a, c]) => z - c || (z % 2 ? x - a : a - x))
      .map((p) => p.join('_'))
mkdirSync(root, { recursive: true })
const remaining = order.filter((k) => !existsSync(join(root, k + '.png')))
if (!remaining.length) {
  console.log('Already captured this run. Use a new name after game or data changes.')
  process.exit(0)
}

const server = await createServer({
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false },
  logLevel: 'error',
})
let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
  const page = await browser.newPage({ viewport: { width: 640, height: 480 } })
  let failure
  page.on('pageerror', (e) => {
    failure = e
  })
  await page.goto(server.resolvedUrls.local[0] + 'survey.html#city')
  await page.waitForSelector('main:not([hidden])')
  await page.evaluate(() => {
    const frame = document.createElement('iframe')
    frame.name = 'tiles'
    frame.src = './?survey-frame#tiles'
    document.body.append(frame)
  })
  const frame = await (await page.locator('iframe[name=tiles]').elementHandle()).contentFrame()
  await frame.waitForFunction(() => window.surveyTile, null, { timeout: 60000 })
  let n = 0
  for (const key of remaining) {
    const url = await frame.evaluate((key) => window.surveyTile(key), key)
    if (failure) throw failure
    if (!url.startsWith('data:image/png;base64,')) throw Error('No image for ' + key)
    const file = join(root, key + '.png')
    writeFileSync(file + '.tmp', Buffer.from(url.split(',')[1], 'base64'))
    renameSync(file + '.tmp', file)
    if (++n % 50 === 0 || n === remaining.length) console.log(n, '/', remaining.length, root)
  }
} finally {
  await browser?.close()
  await server.close()
}
