import { checkDowntown } from './check-downtown.mjs'
import { checkWaterfront } from './check-waterfront.mjs'
import { checkAudit } from './check-audit.mjs'
import { checkWest } from './check-west.mjs'
import { checkPark } from './check-park.mjs'
import { checkSites } from './check-sites.mjs'
import { checkStations } from './check-stations.mjs'
import { checkCity } from './check-city.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { readFile, mkdir } from 'node:fs/promises'

async function checkAircraftRecovery(page) {
  const path = '**/api/traffic/air'
  let phase = 'live'
  await page.route(path, (route) => {
    const timestamp = Math.floor(Date.now() / 1000)
    if (phase === 'limited')
      return route.fulfill({ json: { status: 'unavailable', reason: 'rate limited', retryAt: timestamp + 60 } })
    const plane = {
      id: phase,
      lat: 37.78,
      lon: -122.42,
      altitude: 1200,
      heading: 180,
      speed: 90,
      climb: 0,
      at: timestamp,
    }
    return route.fulfill({
      json: {
        status: 'ok',
        timestamp,
        provider: phase === 'live' ? 'adsb.fi' : 'adsb.lol',
        aircraft: [plane],
      },
    })
  })
  const check = async (label, id, credit) => {
    await page.waitForFunction(
      ([label, id, credit]) =>
        document.querySelector('[data-mode=air] small').textContent.startsWith(label) &&
        document.querySelector('[data-mode=air] b').textContent === '1' &&
        demo.traffic.street.active.get('air-' + id)?.mesh.visible &&
        ['sky-credit', 'air-credit'].every((key) => document.getElementById(key).textContent.startsWith(credit)),
      [label, id, credit],
    )
  }
  const wake = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await wake()
  await check('ADS-B', 'live', 'adsb.fi')
  phase = 'limited'
  await wake()
  await check('Cached', 'live', 'adsb.fi')
  // Leave the page alone for this transition. The normal poll has to recover
  // both the 3D sky and the map, even when the original provider is cooling down.
  phase = 'backup'
  await check('ADS-B', 'backup', 'adsb.lol')
  assert.equal(await page.evaluate(() => demo.traffic.street.active.has('air-live')), false)
  await page.unroute(path)
}

const district = JSON.parse(await readFile('public/city/district.json', 'utf8'))
const heights = new Float32Array((await readFile('public/city/heights.bin')).buffer)
assert.equal(heights.length, district.grid[2] * district.grid[3])
assert.ok(heights.every(Number.isFinite))
// A live reload during a walk aborts in-flight terrain and skyline requests.
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false },
  logLevel: 'error',
})
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
const errors = []
try {
  await mkdir('.cache', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('requestfailed', (r) => {
    const reason = r.failure()?.errorText
    // A checkCity reload can cancel a pending mocked service poll. Report
    // all other failures, including cancellations outside those navigations.
    if (reloading && reason === 'net::ERR_ABORTED' && /^\/api\/(traffic|city)\//.test(new URL(r.url()).pathname))
      return
    errors.push(`Failed ${r.url()} (${reason})`)
  })
  let reloading = false
  const reloadCity = async (url) => {
    reloading = true
    try {
      await page.goto(url)
    } finally {
      reloading = false
    }
  }
  // Reproducible route checks use published service, even if live feeds
  // are temporarily down or a 511 token is configured on this machine.
  await page.route('**/api/traffic/*', (route) => route.fulfill({ json: { status: 'unavailable' } }))
  await page.route('**/api/traffic/ferries', (route) => {
    const timestamp = Math.floor(Date.now() / 1000)
    const ferry = {
      id: 'SB:Test',
      agency: 'SB',
      route: 'OA',
      at: timestamp,
      point: [-122.386, 37.797],
      heading: 17,
      speed: 1,
    }
    return route.fulfill({ json: { timestamp, status: 'ok', items: [ferry] } })
  })
  await page.route('**/api/city/*', (route) => {
    const timestamp = Math.floor(Date.now() / 1000)
    const key = route.request().url().split('/').at(-1)
    const items = {
      speeds: [{ route: '1', dir: 'N', point: [-122.469662, 37.791909], mph: 18 }],
      tide: [{ level: 0.77, trend: 'Rising' }],
      wind: [{ direction: 315, speed: 6, gust: 9 }],
      temperature: [{ degrees: 12 }],
      waves: [{ meters: 2.1, period: 10 }],
      quality: [{ aqi: 34, pm: 7.2 }],
      disruptions: [{ title: 'Detour', routes: ['SF 14'], detail: 'Test reroute' }],
      garages: [{ id: '14', name: 'Test garage', capacity: 255, address: 'Sample street' }],
      vacancies: [{ id: '14', free: 6, at: timestamp }],
      quakes: [{ mag: 2.4, place: 'Bay Area', at: timestamp - 500, point: [-122.4, 37.8] }],
      alerts: [{ name: 'Test advisory', headline: 'Weather test', expires: timestamp + 600 }],
      stations: [
        {
          id: 'sf',
          name: 'Powell',
          point: [-122.409, 37.792],
          bikes: 4,
          docks: 8,
          electric: 3,
          rent: true,
          returns: true,
          at: timestamp,
        },
      ],
      closures: [
        {
          id: 'work',
          kind: 'Road closed',
          active: true,
          road: 'Sample street',
          points: [[-122.409, 37.792]],
          detail: 'Work on road',
        },
      ],
      incidents: [],
    }
    return route.fulfill({ json: { timestamp, status: 'ok', items: items[key] } })
  })
  await page.route('https://api.open-meteo.com/**', (route) =>
    route.fulfill({
      json: {
        current: {
          time: Math.floor(Date.now() / 1000),
          temperature_2m: 57,
          weather_code: 3,
          cloud_cover: 93,
          visibility: 12000,
          precipitation: 0,
          wind_speed_10m: 14,
        },
      },
    }),
  )
  // A slow optional photo catalog used to keep the entire city on the
  // loading screen. Hold the real request until a playable frame is drawn.
  const catalogGate = Promise.withResolvers()
  const holdCatalog = async (route) => {
    await catalogGate.promise
    await route.continue()
  }
  const reports = []
  page.on('request', (r) => {
    if (new URL(r.url()).pathname.endsWith('/visual-audit.json')) reports.push(r.url())
  })
  await page.route('**/world/photos.json', holdCatalog)
  try {
    const catalogRequest = page.waitForRequest('**/world/photos.json', { timeout: 60000 })
    await page.goto(server.resolvedUrls.local[0] + '?inspect', { waitUntil: 'domcontentloaded' })
    await Promise.all([
      catalogRequest,
      page.waitForFunction(() => window.demo && document.querySelector('#loading').hidden, null, {
        timeout: 60000,
      }),
    ])
    assert.deepEqual(reports, [], 'survey notes should stay out of startup')
    assert.equal(await page.evaluate(() => Object.keys(demo.world.photos).length), 0)
    const first = await page.evaluate(() => demo.renderer.info.render.frame)
    await page.waitForFunction((n) => demo.renderer.info.render.frame > n + 1, first)
  } finally {
    catalogGate.resolve()
    await page.unroute('**/world/photos.json', holdCatalog)
  }
  await page.waitForFunction(() => demo.traffic.map.shots.length > 0, null, { timeout: 60000 })
  assert.deepEqual(
    await page.locator('#tools button').evaluateAll((buttons) => buttons.map((b) => b.id)),
    ['explore', 'open-traffic'],
  )
  const state = () =>
    page.evaluate(() => ({
      x: demo.walker.position.x,
      y: demo.walker.position.y,
      z: demo.walker.position.z,
      yaw: demo.heading(),
      zoom: demo.zoom(),
    }))
  await page.waitForFunction(
    () => demo.cars.counts.parked > 0 && document.querySelector('#sf-weather').textContent.includes('57°F'),
  )
  // Each 3D layer is opt-in, batched and independent of the map traffic switch.
  await page.click('#show-layers')
  const layerState = (name, state) => page.waitForFunction(([name, state]) => {
    const mesh = demo.city.getObjectByName(name)
    return mesh.visible === state && Boolean(mesh.geometry.index?.count) === state
  }, [name, state])
  await layerState('Road traffic', false)
  await layerState('Bike lanes', false)
  const fleetVisible = (expected) =>
    page.waitForFunction((on) => demo.city.getObjectByName('511 Bay ferries').visible === on, expected)
  await fleetVisible(true)
  await page.click('#live-ferries')
  await fleetVisible(false)
  await page.click('#live-ferries')
  await fleetVisible(true)
  await page.click('#traffic-3d')
  await layerState('Road traffic', true)
  await page.click('#bike-lanes')
  await layerState('Bike lanes', true)
  assert.ok(await page.evaluate(() => demo.traffic.map.overlays.routes.length > 2000))
  await page.click('#map-flow')
  assert.equal(await page.locator('#toggle-flow').getAttribute('aria-pressed'), 'false')
  await layerState('Road traffic', true)
  await page.click('#traffic-3d')
  await layerState('Road traffic', false)
  await layerState('Bike lanes', true)
  await page.click('#bike-lanes')
  await layerState('Bike lanes', false)
  await page.click('#map-flow')
  await page.keyboard.press('Escape')
  await page.click('#help')
  await page.locator('#keys').waitFor({ state: 'visible' })
  await page.keyboard.press('Escape')
  await page.click('#clock-mode')
  await page.waitForFunction(
    () =>
      demo.world.sea.position.y > 0.65 &&
      document.querySelector('#warnings').textContent.includes('Test advisory'),
  )
  assert.match(await page.locator('#water-level').textContent(), /Rising/)
  assert.match(await page.locator('#readings').textContent(), /US AQI 34/)
  assert.match(await page.locator('#parking').textContent(), /6 open/)
  assert.match(await page.locator('#service').textContent(), /Muni 14/)
  assert.match(await page.locator('#seismic').textContent(), /M2.4/)
  await page.fill('#set-time', '12:30')
  await fleetVisible(false)
  await page.selectOption('#weather', 'rain')
  await page.waitForFunction(
    () => demo.conditions.wet && !demo.conditions.dark && demo.cars.counts.moving > 0,
  )
  assert.ok(
    await page.evaluate(
      () => demo.traffic.map.simulation && demo.traffic.samples.every((s) => s.source === 'Schedule'),
    ),
  )
  await page.selectOption('#weather', 'fog')
  await page.locator('#hour').press('Home')
  await page.waitForFunction(() => demo.conditions.dark && demo.city.fog.far === 230)
  await page.selectOption('#weather', 'auto')
  await page.click('#real-time')
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !demo.traffic.map.simulation && demo.city.fog.far > 230)
  await page.keyboard.press('t')
  await page.locator('#tracker').waitFor({ state: 'visible' })
  await page.waitForFunction(
    () =>
      document.querySelector('#muni-status').textContent.includes('unavailable') ||
      document.querySelector('#muni-status').textContent.includes('stale'),
  )
  await page.click('[data-mode=bikes]')
  await page.waitForFunction(() =>
    document.querySelector('#vehicle').textContent.includes('4 bikes available'),
  )
  await page.click('[data-mode=roads]')
  await page.waitForFunction(() => document.querySelector('#vehicle').textContent.includes('Work on road'))
  await page.waitForFunction(() => document.querySelector('#flow-source').textContent.includes('Caltrans'))
  assert.ok(await page.locator('#road-key #flow-key').isVisible())
  await page.click('[data-mode=roads]')
  await checkAircraftRecovery(page)
  await page.click('#replay')
  await page.waitForFunction(() => demo.traffic.samples.some((v) => v.route === 'CA' && Math.abs(v.x) < 50))
  assert.ok(await page.locator('[data-mode=bikes]').isDisabled())
  assert.ok(await page.locator('[data-mode=roads]').isDisabled())
  for (const mode of ['bus', 'tram', 'cable', 'caltrain', 'bart']) {
    const row = page.locator('[data-mode="' + mode + '"]')
    assert.ok(Number(await row.locator('b').textContent()) > 0, 'running ' + mode)
  }
  await page.click('[data-mode="bart"]')
  await page.click('#in')
  assert.equal(await page.locator('[data-mode="bart"]').getAttribute('aria-pressed'), 'true')
  await page.keyboard.press('Escape')
  await page.locator('#tracker').waitFor({ state: 'hidden' })
  const carX = () =>
    page.evaluate(
      () =>
        demo.city
          .getObjectByName('Moving traffic')
          .children.filter((m) => m.name === 'CA')
          .sort((a, b) => Math.abs(a.position.x) - Math.abs(b.position.x))[0].position.x,
    )
  const before = await carX()
  await page.waitForTimeout(630)
  assert.ok((await carX()) < before - 1, 'cable car moves along California Street')
  await page.keyboard.press('p')
  await page.waitForFunction(() => demo.photos.open)
  assert.match(await page.locator('#photo-note').textContent(), /LowestPotential/)
  await page.keyboard.press('p')
  assert.equal(await page.evaluate(() => demo.photos.open), false)
  const start = await state()
  assert.ok(start.x > 6.45 && start.z > 9.15, 'start clear of both travel lanes at California and Powell')
  const report = await page.evaluate((checkpoints) => {
    const w = demo.walker,
      g = demo.renderer.getContext()
    let maxError = 0,
      maxStep = 0,
      drift = 0,
      stuck = 0
    w.spawn(0, 0)
    const samples = []
    for (let i = 0; i < 4500; i++) {
      const at = w.position
      const last = at.x,
        y = at.y
      w.tick(-1, 0, 4.7)
      if (at.x > last - 0.001) stuck++
      maxError = Math.max(maxError, Math.abs(at.y - 0.882 - w.terrain.at(at.x, at.z)))
      maxStep = Math.max(maxStep, Math.abs(at.y - y))
      drift = Math.max(drift, Math.abs(at.z))
      for (const [x, , expected] of checkpoints)
        if (at.x <= x && last >= x) samples.push([x, at.y - 0.882, expected])
      if (at.x < -294) break
    }
    const route = w.position.x
    w.spawn(-40, 0)
    for (let i = 0; i < 360; i++) w.tick(0, -1, 4.7)
    const wall = w.position.z
    w.spawn(-258, 0)
    for (let i = 0; i < 345; i++) w.tick(0, -1, 4.7)
    const park = w.position.z
    // Freeze the clock just as the westbound car approaches Powell.
    const replay = Date.parse('2026-12-17T08:16:47-08:00') / 1000
    const traffic = demo.traffic
    const at = (seconds) => traffic.net.sample(seconds, true)
    traffic.street.set(at(replay), true)
    traffic.street.tick(0)
    const carCenter = demo.city
      .getObjectByName('Moving traffic')
      .children.filter((m) => m.name === 'CA')
      .sort((a, b) => Math.abs(a.position.x) - Math.abs(b.position.x))[0].position.x
    w.spawn(4, -1.75)
    for (let i = 0; i < 280; i++) w.tick(1, 0, 4.7)
    const car = w.position.x
    traffic.street.set(at(replay + 24), true)
    traffic.street.tick(0)
    w.spawn(4, -1.75)
    for (let i = 0; i < 200; i++) w.tick(1, 0, 4.7)
    const cleared = w.position.x
    traffic.street.set(at(Date.parse('2026-12-17T08:14:05-08:00') / 1000), true)
    // The expanded scene contains more than one route 1 bus. Check the one nearest Powell.
    const bus = demo.city
      .getObjectByName('Moving traffic')
      .children.filter((v) => v.name === '1')
      .sort((a, b) => a.position.lengthSq() - b.position.lengthSq())[0]?.position.z
    traffic.street.set([], true)
    traffic.street.tick(0)
    w.spawn(15.5, 4.5)
    for (let i = 0; i < 120; i++) w.tick(0, 1, 4.7)
    const ferrari = w.position.z
    w.spawn(-298, -39)
    for (let i = 0; i < 720; i++) w.tick(-1, 0, 4.7)
    const entrance = w.position.x
    const cars = demo.city.children.filter((o) => o.isLOD)
    const models = [...new Set(cars.map((o) => o.name))].sort()
    const photos = new Set()
    demo.city.traverse((o) => {
      if (o.name.startsWith('photo-') && o.material.map?.image?.naturalWidth > 0) photos.add(o.name)
    })
    const lod = cars.every(
      (car) => car.levels.length === 2 && car.levels.every((l) => l.object.children.length === 3),
    )
    w.spawn()
    return {
      facades: demo.city
        .getObjectByName('Nob Hill district')
        .children.filter((o) => o.name.startsWith('facade-'))
        .reduce((sum, o) => sum + o.geometry.index.count / 6, 0),
      gpu: g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
      samples,
      maxError,
      maxStep,
      drift,
      stuck,
      route,
      wall,
      park,
      car,
      carCenter,
      cleared,
      bus,
      ferrari,
      entrance,
      models,
      lod,
      photos: [...photos].sort(),
      brickReflection: demo.world.finish['photo-brick'].map.image.naturalWidth > 0,
    }
  }, district.checkpoints)
  console.log(report)
  assert.deepEqual(report.models, ['civic', 'cybertruck', 'italia', 'miata', 'model3'])
  assert.ok(report.lod, 'all parked cars have two complete detail levels')
  const manifest = JSON.parse(await readFile('public/facades/manifest.json', 'utf8'))
  assert.equal(report.facades, Object.keys(manifest.walls).length)
  // The brick apartment photo supplies reflections in the shared window
  // atlas. It must not reappear as another building's facade.
  assert.ok(report.brickReflection)
  assert.deepEqual(report.photos, [
    'photo-bell', 'photo-california', 'photo-cathedral', 'photo-cistern', 'photo-club', 'photo-fairmont', 'photo-tower',
  ])
  assert.ok(report.ferrari > 6.1 && report.ferrari < 6.9, 'parked Ferrari collision')
  assert.ok(report.entrance < -329 && report.entrance > -330.5, 'climb cathedral steps to the door')
  for (const [key, x] of [
    ['2', 11.1],
    ['3', -158],
    ['4', -290],
    ['5', -288],
    ['6', 1.8],
    ['1', 7.8],
  ]) {
    await page.keyboard.press(key)
    assert.ok(Math.abs((await state()).x - x) < 0.1, 'landmark ' + key)
  }
  const credits = await page.request.get(
    new URL(await page.locator('#credits').getAttribute('href'), page.url()).href,
  )
  assert.equal(credits.status(), 200)
  const creditText = await credits.text()
  for (const author of [
    'Dale Cruse',
    'Dietmar Rabich',
    'Evan0512',
    'Daderot',
    'Michael Fraley',
    'Pi.1415926535',
    'vicent091036',
    'Lexyc16',
    'wintrez',
    'Alpaq',
    'rifdanzz',
  ])
    assert.ok(creditText.includes(author), author)
  // Wait for simulation progress, even if the first frame stalls during loading.
  await page.keyboard.down('w')
  try {
    await page.waitForFunction((x) => demo.walker.position.x > x + 0.25, start.x, { timeout: 10000 })
  } finally {
    await page.keyboard.up('w')
  }
  await page.waitForFunction(
    () => {
      const { x, z } = demo.walker.velocity
      return Math.hypot(x, z) < 0.02
    },
    null,
    { timeout: 10000 },
  )
  const moved = await state()
  assert.ok(moved.x > start.x + 0.25, 'keyboard movement')
  await page.mouse.move(950, 545)
  for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 200)
  await page.waitForFunction(() => demo.zoom() > 0.67)
  await page.mouse.down()
  await page.mouse.move(1220, 580, { steps: 5 })
  await page.mouse.up()
  await page.screenshot({ path: '.cache/overhead.jpg', quality: 90 })
  await page.keyboard.press('m')
  await page.waitForFunction(() => demo.zoom() === 0)
  const after = await state()
  assert.ok(
    Math.hypot(after.x - moved.x, after.z - moved.z) < 0.06 && after.yaw === moved.yaw,
    'overhead preserves position and heading',
  )
  await page.keyboard.press('m')
  await page.waitForFunction(() => demo.zoom() > 0.76)
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.waitForFunction(
    ({ x, z }) => {
      const p = demo.flight()
      return p && Math.hypot(p[0] - x, p[2] - z) > 125
    },
    { x: after.x, z: after.z },
  )
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  const [flyX, , flyZ] = await page.evaluate(() => demo.flight())
  await page.keyboard.press('m')
  await page.waitForFunction(() => demo.zoom() === 0 && !demo.flight())
  const landed = await state()
  assert.ok(Math.hypot(landed.x - flyX, landed.z - flyZ) < 100, 'lands near the flight destination')
  await page.locator('#home').click()
  assert.ok(Math.abs((await state()).x - start.x) < 0.05)
  await page.screenshot({ path: '.cache/start.jpg', quality: 90 })
  await page.mouse.click(920, 520)
  await page.waitForFunction(() => document.pointerLockElement?.id === 'view', null, { timeout: 5000 })
  await page.mouse.move(1020, 525, { steps: 4 })
  assert.notEqual((await state()).yaw, start.yaw, 'captured mouse look')
  await page.keyboard.press('m')
  await page.waitForFunction(() => !document.pointerLockElement && demo.zoom() > 0.6)
  await page.locator('#toggle').click()
  await page.waitForFunction(() => demo.zoom() === 0)
  await page.keyboard.press('r')
  assert.equal((await state()).yaw, start.yaw, 'reset heading')
  if (process.env.ROUTE) {
    await page.evaluate(() => {
      demo.view(1.5, 4.7, Math.PI, 0.03)
      window.samples = []
      const measure = (stamp) => {
        window.samples.push([stamp, demo.walker.position.x])
        if (demo.walker.position.x > -294) requestAnimationFrame(measure)
      }
      requestAnimationFrame(measure)
    })
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await page.waitForFunction(() => demo.walker.position.x <= -294, null, { timeout: 115000 })
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    const route = await page.evaluate(() => {
      const samples = window.samples
      const ms = samples
        .slice(1)
        .map(([time], i) => time - samples[i][0])
        .sort((a, b) => a - b)
      const elapsed = samples.at(-1)[0] - samples[0][0]
      return {
        seconds: elapsed / 1000,
        fps: (ms.length * 1000) / elapsed,
        p95ms: ms[Math.floor(ms.length * 0.95)],
        maxms: ms.at(-1),
        end: demo.walker.position,
      }
    })
    console.log('Continuous run', route)
    assert.ok(route.end.x < -293)
  }
  if (process.env.BENCH) {
    const statistics = await page.evaluate(async () => {
      const results = []
      const wait = () => new Promise((resolve) => requestAnimationFrame(resolve))
      for (const [label, x, z, h] of [
        ['Powell', 1.5, 4.7, -0.16],
        ['California', -75, 1, Math.PI],
        ['Mason', -145, 0, -0.81],
        ['Park', -271, -4, 3.68],
      ]) {
        demo.view(x, z, h, -0.04)
        for (let i = 0; i < 14; i++) await wait()
        const frames = []
        let last = await wait()
        for (let i = 0; i < 90; i++) {
          const t = await wait()
          frames.push(t - last)
          last = t
        }
        results.push({
          label,
          fps: Math.round(90000 / frames.reduce((s, x) => s + x)),
          p95ms: Math.round(frames.sort((a, b) => a - b)[85]),
          ...demo.renderer.info.render,
        })
      }
      return results
    })
    console.table(statistics)
  }
  // Cross the former west boundary with its real neighboring surface loaded.
  await page.evaluate(() => {
    location.hash = 'walk--372_0'
  })
  await page.waitForFunction(() => demo.walker.position.x < -350 && demo.world.loaded.get('-2_0')?.near)
  const west = await page.evaluate(() => {
    const w = demo.walker
    w.spawn(-365, 0.5)
    for (let i = 0; i < 930; i++) w.tick(-1, 0, 4.7)
    return [w.position.x, w.position.y - w.at(w.position.x, w.position.z)]
  })
  assert.ok(west[0] < -430 && Math.abs(west[1] - 0.882) < 0.15, 'walk beyond the original west border')
  await page.click('#explore')
  await page.locator('#traffic-settings #flow-key').waitFor({ state: 'visible' })
  await page.click('#toggle-flow')
  await page.locator('#flow-key').waitFor({ state: 'hidden' })
  assert.equal(await page.evaluate(() => demo.traffic.map.showTraffic), false)
  await page.click('#toggle-flow')
  await page.locator('#flow-key').waitFor({ state: 'visible' })
  await page.click('#discover')
  await page.waitForFunction(
    () => !document.querySelector('#tracker').open && location.hash.startsWith('#wall-'),
  )
  await page.waitForFunction(
    () => demo.city.getObjectByName(location.hash.slice(6))?.material.map?.image?.width > 0,
  )
  const arrival = await page.evaluate(() => [demo.walker.position.x, demo.walker.position.z])
  await page.keyboard.down('w')
  await page.waitForTimeout(520)
  await page.keyboard.up('w')
  const walking = await state()
  assert.ok(Math.hypot(walking.x - arrival[0], walking.z - arrival[1]) > 0.15, 'walk on streamed terrain')
  await page.click('#open-traffic')
  await page.click('[data-mode="bart"]')
  await page.click('#follow')
  await page.waitForFunction(() => demo.traffic.street.followed?.userData.type === 'BART')
  await page.waitForFunction(() => !document.querySelector('#tracking').hidden)
  assert.match(await page.locator('#tracking').innerText(), /Schedule/)
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !demo.traffic.street.focus)
  assert.ok(await page.evaluate(() => demo.world.loaded.size <= 37))
  console.log('Streamed terrain, photo walk, station follow and return passed.')
  const atlas = await browser.newPage({ viewport: { width: 1280, height: 820 } })
  atlas.on('pageerror', (e) => errors.push(e.message))
  await atlas.route('https://**/*', (route) => route.abort())
  await atlas.route('**/api/facades/status', (route) => route.fulfill({ json: { available: false } }))
  if (manifest.photos[manifest.walls['0009401-3']?.photo]?.profile) {
    assert.ok(await page.locator('#mly-credit').isVisible())
    await atlas.goto(new URL('facades.html#0009401', server.resolvedUrls.local[0]).href)
    await atlas.waitForFunction(() => document.querySelector('#message').textContent === '')
    assert.match(await atlas.locator('#credit').innerText(), /Mapillary/)
    assert.ok((await atlas.locator('#credit a[href*="mapillary.com/app/user/"]').count()) > 0)
  }
  await atlas.goto(new URL('facades.html?reviewed#0027417', server.resolvedUrls.local[0]).href)
  await atlas.waitForFunction(() => document.querySelector('#message').textContent === '')
  assert.match(await atlas.locator('#credit').innerText(), /marker_geo/)
  assert.equal(await atlas.locator('#walk-here').getAttribute('href'), './#wall-0027417-2')
  const repaired = ['0027417-2', '0027417-4', '0027417-2-ground']
  const resources = await atlas.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name))
  for (const key of repaired) assert.ok(resources.some((name) => name.includes('/reviewed/' + key + '.webp')))
  const patch = await atlas.evaluate(async () => {
    const { finishWallTexture } = await import('/src/vehicleMasks.ts')
    const image = document.createElement('canvas')
    image.width = 80
    image.height = 64
    const context = image.getContext('2d')
    context.fillStyle = '#406080'
    context.fillRect(0, 0, 80, 64)
    context.fillStyle = '#ff0000'
    context.fillRect(26, 42, 28, 22)
    const texture = { image }
    finishWallTexture(texture, [])
    const unchanged = texture.image === image
    // A vehicle cut off at the bottom of a wall must also disappear at the last pixel.
    finishWallTexture(texture, [[300, 600, 700, 600, 700, 1000, 300, 1000]])
    const result = texture.image.getContext('2d')
    const pixel = (x, y) => Array.from(result.getImageData(x, y, 1, 1).data)
    // A recovered panel can contain both missing pixels and additional vehicle masks.
    context.clearRect(0, 52, 80, 12)
    const recovered = { image }
    finishWallTexture(recovered, [[300, 600, 700, 600, 700, 1000, 300, 1000]], 7)
    const bottom = recovered.image.getContext('2d')
    return {
      unchanged,
      facade: pixel(40, 10),
      vehicle: pixel(40, 51),
      edge: pixel(40, 63),
      base: Array.from(bottom.getImageData(40, 62, 1, 1).data),
      clear: Array.from(bottom.getImageData(10, 63, 1, 1).data),
      sourceAlpha: context.getImageData(40, 62, 1, 1).data[3],
    }
  })
  assert.ok(patch.unchanged)
  assert.deepEqual(patch.facade, [64, 96, 128, 255])
  assert.equal(patch.sourceAlpha, 0)
  for (const pixel of [patch.vehicle, patch.edge, patch.base, patch.clear]) {
    assert.equal(pixel[3], 255)
    assert.ok(
      pixel.every((channel, i) => Math.abs(channel - patch.facade[i]) < 10),
      JSON.stringify(pixel),
    )
  }
  const catalog = JSON.parse(await readFile('public/world/photos.json', 'utf8')).catalog
  const { excluded } = JSON.parse(await readFile('public/facades/reviewed/reviewed.json', 'utf8'))
  const hidden = await page.evaluate(
    (excluded) =>
      Object.values(demo.world.photos)
        .flatMap((row) => Object.entries(row))
        .filter(([key, face]) => excluded[key]?.includes(face.photo)).length,
    excluded,
  )
  assert.equal(hidden, 0)
  const pins = JSON.parse(await readFile('public/facades/preview.json', 'utf8')).buildings
  const existing = new Set([...manifest.buildings, ...pins].map((b) => b.id))
  const active = await page.evaluate(() => Object.values(demo.world.photos).flatMap(Object.keys))
  const { audit } = JSON.parse(await readFile('public/world/revision.json', 'utf8'))
  if (audit) {
    const { hidden } = JSON.parse(await readFile('public/facades/audit/' + audit + '.json', 'utf8'))
    if (hidden['0002842-4'] && !active.some((k) => k.startsWith('0002842-'))) {
      await atlas.goto(new URL('facades.html#0002842', server.resolvedUrls.local[0]).href)
      await atlas.waitForFunction(() => document.querySelector('#message').textContent.includes('withheld'))
      assert.match(await atlas.locator('#district').textContent(), /Photo withheld/)
      assert.equal(await atlas.locator('#building').textContent(), 'Building 0002842')
      if (hidden['0002842-4'].includes('fragment'))
        assert.match(await atlas.locator('#credit').innerText(), /Partial frontage/)
      assert.equal(
        await atlas.evaluate(() =>
          performance.getEntriesByType('resource').some((r) => r.name.includes('0002842-4.webp')),
        ),
        false,
      )
      await atlas.click('#audit')
      assert.equal(await atlas.locator('#audit').textContent(), 'Show withheld')
    }
  }
  const installed = new Set(Object.values(catalog).flatMap(Object.keys))
  const wall = active
    .filter((key) => installed.has(key))
    .find((key) => !excluded[key] && !existing.has(key.split('-')[0]))
  if (wall) {
    const id = wall.split('-')[0]
    await atlas.goto(new URL('facades.html?city#' + id, server.resolvedUrls.local[0]).href)
    await atlas.waitForFunction(() => document.querySelector('#message').textContent === '')
    assert.equal(await atlas.locator('#building').textContent(), 'Building ' + id)
    assert.match(
      await atlas.locator('#district').textContent(),
      /Screened facade|AI-checked wall|Recovered facade/,
    )
    const [tile, faces] = Object.entries(catalog).find(([, row]) => row[wall])
    const donor = { ...faces[wall], photo: '12345', by: 'Second photographer' }
    const recovery = { method: 'upernet-v1', coverage: 0.82, certainty: 0.92, drift: 0.01, donors: [donor] }
    await atlas.route('**/world/photos.json', (route) =>
      route.fulfill({ json: { catalog: { [tile]: { [wall]: { ...faces[wall], recovery } } } } }),
    )
    await atlas.goto(new URL('facades.html?recovery#' + id, server.resolvedUrls.local[0]).href)
    await atlas.waitForFunction(() => document.querySelector('#message').textContent === '')
    assert.match(await atlas.locator('#district').textContent(), /Recovered facade/)
    assert.match(await atlas.locator('#credit').innerText(), /Second photographer/)
    assert.ok((await atlas.locator('#credit').innerText()).includes(faces[wall].by))
    await atlas.unroute('**/world/photos.json')
  }
  await atlas.goto(new URL('facades.html?tile=-12_13#0020673', server.resolvedUrls.local[0]).href)
  await atlas.waitForFunction(() => document.querySelector('#message').textContent === '')
  assert.match(await atlas.locator('#credit').innerText(), /Mapillary/)
  await atlas.goto(new URL('facades.html?tile=-23_0', server.resolvedUrls.local[0]).href)
  await atlas.waitForFunction(() => document.querySelector('#message').textContent === '')
  const label = await atlas.locator('#building').textContent()
  await atlas.click('#next')
  await atlas.waitForFunction(() => document.querySelector('#message').textContent === '')
  assert.notEqual(await atlas.locator('#building').textContent(), label)
  await atlas.keyboard.press('ArrowLeft')
  assert.equal(await atlas.locator('#building').textContent(), label)
  await atlas.close()
  await checkCity(page, server.resolvedUrls.local[0], reloadCity)
  await checkStations(page)
  await checkSites(page)
  await checkPark(page)
  await checkWest(page)
  await checkWaterfront(page)
  await checkDowntown(page)
  await checkAudit(page)
  assert.deepEqual(errors, [])
  assert.ok(report.route < -293 && report.samples.length === 4, 'complete route')
  assert.ok(report.maxStep < 0.1 && report.maxError < 0.18 && report.drift < 0.5, 'walk on the surface')
  assert.ok(
    report.samples.every(([, y, expected]) => Math.abs(y - expected) < 1),
    'benchmark elevations',
  )
  assert.ok(report.wall < -10 && report.wall > -15.5, 'curb and facade')
  assert.ok(report.park < -23, 'park access')
  assert.ok(Math.abs(report.carCenter - report.car - 5.12) < 0.3, 'cable car collision')
  assert.ok(report.cleared > 17, 'no invisible collision after departure')
  assert.ok(report.bus < -103 && report.bus > -108, 'bus on Sacramento Street')
  console.log('All route, collision and control checks passed.')
} finally {
  await browser.close()
  await server.close()
}
