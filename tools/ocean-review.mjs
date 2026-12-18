// Bake the two sides of the comparison using the same rectilinear camera.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import { oceanPoint } from '../src/unityLayout.ts'
import { projectPhoto } from '../src/projection.ts'

const dir = 'public/ocean/'
const width = 1000,
  height = 550
// Mapillary key, target X/Z, horizontal FOV, rise per metre.
const ocean = (id, u, v, fov, rise) => [id, ...oceanPoint([u, v]), fov, rise]
const cameras = {
  station: ['1800639054147048', -5006, 6917, 78, 0.104],
  apron: ['1518402246771750', -5007, 6917, 87, 0.115],
  west: ['953174847731504', -5011, 6906, 83, 0.12],
  pumps: ['29327876683572128', -5012, 6959, 63, 0.017],
  hospital: ['2247130322891643', -5043, 6934, 71, 0.09],
  harold: ['1518402246771750', -5038, 6941, 60, 0.112],
  market: ['1887722645734076', -5054, 6928, 64, 0.11],
  tower: ['1887722645734076', -5061, 6925, 69, 0.172],
  bays: ['1438481474668844', -5068, 6921, 58, 0.094],
  cafe: ['1438481474668844', -5075, 6919, 58, 0.087],
  tea: ['1543717074261882', -5083, 6916, 65, 0.116],
  burgers: ['1040156565766778', -5090, 6918, 64, 0.035],
  counter: ['786326387601036', -5093, 6920, 54, 0.04],
  shops: ['826881696946072', -5077, 6889, 104, 0.321],
  lee: ['786326387601036', -5094, 6873, 83, 0.246],
  plaza: ['1887722645734076', -5049, 6892, 106, 0.06],
  loop: ['2247130322891643', -5039, 6892, 98, 0.08],
  randys: ocean('1148998241046171', -10.7, 11.6, 101, 0.21),
  dimsum: ocean('1129667553017104', -23.5, 12.3, 52, 0.055),
  balconies: ocean('1129667553017104', -39, 11.8, 90, 0.29),
  bank: ocean('1120644317454910', -71, 9.5, 94, 0.25),
  diamond: ocean('3011044399253118', -68.5, 9.5, 102, 0.29),
  grocery: ocean('1594879949339381', -81, -12.3, 105, 0.32),
  siding: ocean('1450830196680683', -52, -12.3, 105, 0.48),
  grocerlee: ocean('1148998241046171', -18, -12.3, 101, 0.32),
  restaurant: ocean('1388778096524232', -118, 15, 82, 0.055),
  parking: ocean('3822936714538979', -145, 21, 99, 0.09),
  avalon: ocean('1683338979738073', -128, -12.6, 101, 0.3),
  cornice: ocean('1613320870040445', -156, -12.8, 100, 0.35),
  library: ocean('1316401020131226', -197, -12, 108, 0.11),
  entrance: ocean('1151157011114320', -200, -12, 101, 0.13),
  yard: ocean('1151157011114320', -202, 25, 75, 0.04),
  garage: ocean('1861444888316945', -219, 12.7, 77, 0.105),
}
const cache = '.cache/building-plan/'
async function photos() {
  const sources = JSON.parse(
    execFileSync('.venv/bin/python', [
      'tools/ocean_photos.py',
      cache,
      ...new Set(Object.values(cameras).map((c) => c[0])),
    ]),
  )
  const views = {}
  for (const [key, [id, tx, tz, fov, rise]] of Object.entries(cameras)) {
    const { frame, heading, ...record } = sources[id]
    const { x, z } = record
    const yaw = Math.atan2(tz - z, tx - x),
      pitch = Math.atan(rise)
    views[key] = { ...record, yaw, pitch, fov }
    const pose = { ...sources[id], y: 0 }
    const {
      data,
      info: { width: w, height: h },
    } = await sharp(cache + 'mly-' + id + '.jpg')
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const pixels = Buffer.alloc(width * height * 12)
    const focal = width / Math.tan((fov * Math.PI) / 360)
    for (let i = 0; i < 2 * height; i++) {
      const up = (height - i - 0.5) / focal,
        forward = Math.cos(pitch) - up * Math.sin(pitch)
      for (let j = 0; j < 2 * width; j++) {
        const side = (j + 0.5 - width) / focal
        const [u, v] = projectPhoto(
          pose,
          x + forward * Math.cos(yaw) - side * Math.sin(yaw),
          Math.sin(pitch) + up * Math.cos(pitch),
          z + forward * Math.sin(yaw) + side * Math.cos(yaw),
        )
        const offset = (Math.floor((1 - v) * h) * w + Math.floor(((u + 2) % 1) * w)) * 3
        pixels.writeUIntBE(data.readUIntBE(offset, 3), (i * 2 * width + j) * 3, 3)
      }
    }
    await sharp(pixels, { raw: { width: 2 * width, height: 2 * height, channels: 3 } })
      .resize(width)
      .webp({ quality: 90 })
      .toFile(dir + key + '.webp')
  }
  await writeFile(dir + 'views.json', JSON.stringify(views, null, 2) + '\n')
}

async function render() {
  const allViews = JSON.parse(await readFile(dir + 'views.json'))
  const keys = process.argv.slice(2)
  const views = keys.length
    ? Object.fromEntries(
        keys.map((key) => {
          if (!Object.hasOwn(allViews, key)) throw Error('Unknown view ' + key)
          return [key, allViews[key]]
        }),
      )
    : allViews
  const server = await createServer({ server: { host: '127.0.0.1', port: 0, watch: null, hmr: false } })
  await server.listen()
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-gpu', '--ignore-gpu-blocklist'],
  })
  try {
    const p = await browser.newPage({ viewport: { width, height } })
    p.on('pageerror', (e) => console.log('error', e.message))
    await p.route('**/api/traffic/*', (r) => r.fulfill({ json: { status: 'unavailable' } }))
    await p.goto(server.resolvedUrls.local[0] + '?inspect')
    await p.waitForFunction(
      () => window.demo && document.querySelector('#loading').hidden && demo.world.overview,
      null,
      { timeout: 90000 },
    )
    const frames = await p.evaluate(async (views) => {
      const { world, traffic, city, camera, walker, renderer } = demo
      traffic.net.sample = () => []
      await world.arrive(-5044, 6920, true)
      walker.spawn(-5044, 6920)
      for (let k = 0; k < 40; k++) await new Promise(requestAnimationFrame)
      const frames = {}
      for (const [key, { x, z, yaw, pitch, fov }] of Object.entries(views)) {
        const c = camera.clone()
        c.near = 0.1
        c.fov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / c.aspect) * 180) / Math.PI
        c.updateProjectionMatrix()
        c.position.set(x, walker.at(x, z) + 2.45, z)
        c.lookAt(x + Math.cos(yaw), c.position.y + Math.tan(pitch), z + Math.sin(yaw))
        renderer.render(city, c)
        frames[key] = renderer.domElement.toDataURL('image/png').split(',')[1]
      }
      return frames
    }, views)
    for (let [key, f] of Object.entries(frames))
      await sharp(Buffer.from(f, 'base64'))
        .webp({ quality: 91 })
        .toFile(dir + key + '-model.webp')
    console.log('Rendered', Object.keys(frames).length, 'views')
  } finally {
    await browser.close()
    await server.close()
  }
}
if (process.argv.includes('--photos')) await photos()
else await render()
