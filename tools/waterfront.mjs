import { chromium } from 'playwright'
import fs from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import crypto from 'node:crypto'
const folder = '.cache/secondTown/'
const spark = process.env.WATERFRONT_SPARK === '1'
const batch = process.argv[2]
if (!['pilotBefore', 'pilotAfter'].includes(batch))
  throw Error('Expected pilotBefore or pilotAfter')
const src = fs.readFileSync('src/survey.ts', 'utf8')
const proof = stripTypeScriptTypes(
  src.slice(
    src.indexOf('function towardBuilding'),
    src.indexOf('// Load a single, idle'),
  ),
)
const specs = JSON.parse(fs.readFileSync('tools/waterfront.json'))
const browser = await chromium.launch({
  ...(spark ? {} : { channel: 'chrome' }),
  args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(spark ? [
    '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface',
  ] : [])],
})
try {
  const holder = await browser.newPage({
    viewport: { width: 900, height: 600 },
  })
  holder.on('pageerror', (e) => console.error(e.message))
  if (spark) {
    const gpu = await holder.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    })
    if (!gpu?.includes('GB10')) throw Error('Expected GB10, got ' + gpu)
    console.log(gpu)
  }
  await holder.goto(`http://127.0.0.1:${spark ? 15175 : 5175}/credits.html`, {
    waitUntil: 'domcontentloaded',
    timeout: 360000,
  })
  await holder.evaluate(() => {
    const frame = document.createElement('iframe')
    frame.src = './?survey-frame'
    document.body.append(frame)
  })
  const p = holder.frames()[1]
  await p.waitForFunction(() => window.surveySnapshot, null, {
    timeout: 360000,
  })
  await p.evaluate(async (code) => {
    Object.assign(
      window,
      await import('/src/projection.ts'),
      await import('/src/surveyCamera.ts'),
    )
    window.photoView = Function(code + ';return towardBuilding')()
  }, proof)
  for (const [id, shot] of Object.entries(specs)) {
    if (process.argv.length > 3 && !process.argv.slice(3).includes(id)) continue
    if (batch === 'pilotBefore' && fs.existsSync(folder + batch + id + '.json'))
      continue
    const d = JSON.parse(fs.readFileSync(folder + (spark && batch === 'pilotAfter' ? 'pilotBefore' + id : shot.src) + '.json'))
    if (d.photo.id !== shot.id) throw Error('Unexpected source ' + id)
    const pair = await p.evaluate(
      async ({ d, shot }) => {
        const i = new Image()
        if (!d.image) {
          const r = await window.surveySnapshot(shot)
          return [null, r.image, r.centerBuilding]
        }
        i.src = d.image
        await i.decode()
        const img = photoView(
          i,
          d.photo,
          shot.photoYaw,
          !!shot.lowRise,
          streetFocal(shot.zoom),
        )
        let r
        for (let i = 0; i < 3; i++) {
          try {
            r = await window.surveySnapshot(shot)
            break
          } catch (e) {
            if (!String(e).includes('Wall photos still loading') || i === 2)
              throw e
          }
        }
        return [img?.toDataURL(), r.image, r.centerBuilding]
      },
      { d, shot },
    )
    const center = pair.pop() ?? ''
    if (spark && batch === 'pilotAfter') {
      const photo = fs.readFileSync(folder + 'pilotBefore' + id + '0.png')
      if (center !== d.center || crypto.createHash('sha256').update(photo).digest('hex') !== d.hashes[0])
        throw Error('Changed reference or target ' + id)
      pair[0] = 'data:image/png;base64,' + photo.toString('base64')
    }
    const hashes = pair.map((url, index) => {
      if (!url) return null
      const raw = Buffer.from(url.split(',')[1], 'base64')
      fs.writeFileSync(folder + batch + id + index + '.png', raw)
      return crypto.createHash('sha256').update(raw).digest('hex')
    })
    fs.writeFileSync(
      folder + batch + id + '.json',
      JSON.stringify({ center, photo: d.photo, ...shot, hashes }),
    )
    console.log(id, center, shot.x, shot.z, hashes[0] != null)
  }
} finally {
  await browser.close()
}
