import { checkFleet } from './check-fleet.mjs'
import assert from 'node:assert/strict'

// Run in the same browser context so the reload also tests persisted docking.
export async function checkCity(page, base, reload = (url) => page.goto(url)) {
  await page.setViewportSize({ width: 1280, height: 800 })
  let review = { excluded: {} }
  let catalog = {}
  await page.route('**/facades/reviewed/reviewed.json', (route) => route.fulfill({ json: review }))
  await page.route('**/world/photos.json', (route) => route.fulfill({ json: { catalog } }))
  await page.route('**/facades/manifest.json', (route) =>
    route.fulfill({ json: { pages: 0, walls: {}, photos: {} } }),
  )
  await page.route('**/api/traffic/air', (route) => {
    const now = Date.now() / 1000
    return route.fulfill({
      json: {
        status: 'ok',
        timestamp: now,
        aircraft: [
          {
            id: 'test',
            lat: 37.794,
            lon: -122.401,
            callsign: 'TEST901',
            registration: 'N123XX',
            aircraftType: 'B738',
            at: now,
            altitude: 2600,
            speed: 36,
            climb: 1,
            heading: 90,
          },
        ],
      },
    })
  })
  await reload(base + '?inspect&city-test')
  await page.waitForFunction(() => window.demo?.world.overview && demo.world.loaded.size > 20)
  // The delivery marker never changes during this test. A review alone must
  // remove the offending image while allowing a different shot on that wall.
  const refresh = () => page.evaluate(() => demo.world.refreshPhotos())
  const currentPhoto = () => page.evaluate(() => demo.world.photos.test?.['0019263-0']?.photo)
  catalog = { test: { '0019263-0': { photo: '889345762220679', a: [0, 0], b: [1, 0] } } }
  review = { excluded: { '0019263-0': ['another'] } }
  await refresh()
  assert.equal(await currentPhoto(), '889345762220679')
  review = { excluded: { '0019263-0': ['889345762220679'] } }
  await refresh()
  assert.equal(await currentPhoto(), undefined)
  review = {}
  await assert.rejects(refresh, /Incomplete wall delivery or review/)
  assert.equal(await currentPhoto(), undefined)
  review = { excluded: {} }
  catalog = {}
  await refresh()
  assert.equal(await refresh(), false)
  const map = page.locator('#inset-map')
  await page.waitForFunction(() => document.querySelector('#inset-map').dataset.streets?.includes('Powell St'))
  assert.match(await map.getAttribute('data-streets'), /California St/)
  const yaw = await page.evaluate(() => demo.heading())
  for (const [x, y, corner] of [
    [70, 80, 'tl'],
    [1150, 60, 'tr'],
    [1120, 740, 'br'],
    [100, 700, 'bl'],
  ]) {
    const r = await map.boundingBox()
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2)
    await page.mouse.down()
    await page.mouse.move(x, y, { steps: 4 })
    await page.mouse.up()
    const b = await map.boundingBox()
    assert.equal(await page.locator('#hud').getAttribute('data-inset'), corner)
    assert.ok(corner[0] === 't' ? b.y < 40 : b.y + b.height > 760)
    assert.ok(corner[1] === 'l' ? b.x < 40 : b.x + b.width > 1240)
  }
  await page.click('#inset-in')
  assert.equal(await page.evaluate(() => demo.zoom()), 0)
  assert.equal(await page.evaluate(() => demo.heading()), yaw)
  await page.waitForFunction(() => demo.traffic.street.active.has('air-test'))
  await page.keyboard.press('f')
  assert.equal(await page.locator('#flights').count(), 0)
  assert.ok(await page.evaluate(() => !demo.traffic.street.focus && demo.camera.fov === 63))
  const tip = page.locator('#hud .vehicle-tip')
  const pointAt = async (id, height = 0, offset = 0) => {
    const { x, y } = await page.evaluate(
      async ([id, height]) => {
        const center = () => {
          const p = demo.traffic.street.active.get(id).mesh.position.clone()
          p.y += height
          return p
        }
        const v = center().sub(demo.walker.position)
        demo.view(1.5, 4.7, Math.atan2(v.z, v.x), Math.atan2(v.y - 0.795, Math.hypot(v.x, v.z)))
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const p = center().project(demo.camera)
        return { x: ((1 + p.x) * innerWidth) / 2, y: ((1 - p.y) * innerHeight) / 2 }
      },
      [id, height],
    )
    await page.mouse.move(x + offset, y)
    await tip.waitFor({ state: 'visible', timeout: 4000 })
    return tip.innerText()
  }
  const flight = await pointAt('air-test', 0, 6)
  for (const text of ['TEST901', 'N123XX', 'B738', 'ft', '70 kt', '090°', 'ADS-B'])
    assert.ok(flight.includes(text), text)
  assert.ok(await page.evaluate(() => !demo.traffic.street.focus && demo.camera.fov === 63))
  await page.screenshot({ path: '.cache/air-hover.jpg' })
  await page.mouse.move(100, 320)
  await tip.waitFor({ state: 'hidden' })
  await page.keyboard.press('t')
  await page.click('[data-mode="air"]')
  await page.waitForFunction(() => document.querySelector('#vehicle').textContent.includes('TEST901'))
  assert.ok(await page.locator('#follow').isHidden())
  const [mx, my] = await page.evaluate(() => {
    const [x, y] = demo.traffic.map.hits.find((h) => h[2] === 'air-test')
    const r = document.querySelector('#network').getBoundingClientRect()
    return [x + r.left, y + r.top]
  })
  await page.mouse.move(mx, my)
  const mapTip = page.locator('#city-map .vehicle-tip')
  await mapTip.waitFor({ state: 'visible', timeout: 4000 })
  assert.match(await mapTip.innerText(), /TEST901/)
  await page.keyboard.press('Escape')
  await page.locator('#tracker').waitFor({ state: 'hidden' })
  // Deterministic motion samples let us test mesh picking without a live 511 token.
  const place = async (train) =>
    page.evaluate((train) => {
      const s = {
        id: 'vehicle-test',
        kind: train ? 'caltrain' : 'bus',
        route: train ? 'Local' : '1',
        destination: 'San Francisco',
        next: 'Test stop',
        x: train ? 43 : 17,
        z: 0,
        dx: 1,
        dz: 0,
        speed: 0,
        vehicleId: '5300',
        source: train ? 'Schedule' : 'Position',
        reportedSpeed: 0,
        at: train ? undefined : Date.now() / 1000,
      }
      demo.traffic.net.sample = () => [s]
      demo.traffic.street.set([s], true)
    }, train)
  await place(false)
  const bus = await pointAt('vehicle-test', 1.6)
  for (const text of ['Muni trolleybus', 'San Francisco', 'Next · Test stop', '511 position', '#5300', '0 mph'])
    assert.ok(bus.includes(text), text)
  await page.screenshot({ path: '.cache/bus-hover.jpg' })
  await page.evaluate(() => {
    const { walker } = demo
    window.obstruction = walker.box(6, walker.position.y, 4, 0.2, 12, 8)
    walker.world.step()
  })
  await tip.waitFor({ state: 'hidden', timeout: 3000 })
  await page.evaluate(() => {
    demo.walker.world.removeCollider(window.obstruction, true)
    demo.walker.world.step()
  })
  await tip.waitFor({ state: 'visible', timeout: 3000 })
  await page.mouse.click(640, 400)
  await page.waitForFunction(
    () => document.pointerLockElement?.id === 'view' && !document.querySelector('#reticle').hidden,
  )
  await tip.waitFor({ state: 'visible', timeout: 3000 })
  assert.match(await tip.innerText(), /Muni trolleybus/)
  await page.evaluate(() => document.exitPointerLock())
  await page.waitForFunction(() => !document.pointerLockElement && document.querySelector('#reticle').hidden)
  // The inset is docked bottom-left, one zoom step in. The bus is about
  // 16 metres east of the walker. Moving onto its dot should not drag the map.
  const inset = await map.boundingBox()
  await page.mouse.move(100, 320)
  await tip.waitFor({ state: 'hidden' })
  await page.mouse.move(inset.x + inset.width / 2 + 14, inset.y + inset.height / 2 - 6)
  await tip.waitFor({ state: 'visible', timeout: 3000 })
  assert.match(await tip.innerText(), /Muni trolleybus/)
  assert.equal(await page.locator('#hud').getAttribute('data-inset'), 'bl')
  await page.mouse.move(100, 320)
  await tip.waitFor({ state: 'hidden', timeout: 3000 })
  await place(true)
  const train = await pointAt('vehicle-test-coach-1', 1.7)
  assert.match(train, /Caltrain/)
  assert.match(train, /Timetable/)
  await page.screenshot({ path: '.cache/train-hover.jpg' })
  await checkFleet(page)
  await page.evaluate(() => {
    demo.traffic.net.sample = () => []
  })
  await tip.waitFor({ state: 'hidden', timeout: 3000 })
  await reload(base + '?inspect#city')
  await page.waitForFunction(() => window.demo?.zoom() > 1.975)
  await page.click('#show-layers')
  await page.locator('#map-layers').waitFor({ state: 'visible' })
  await page.keyboard.press('Escape')
  await page.locator('#map-layers').waitFor({ state: 'hidden' })
  await page.waitForFunction(() => demo.zoom() === 2, null, {timeout: 6000})
  assert.equal(await page.locator('#hud').getAttribute('data-inset'), 'bl')
  assert.ok((await page.locator('#city-labels span:visible').count()) > 5)
  assert.equal(await page.evaluate(() => Object.keys(demo.world.photos).length), 0)
  await page.mouse.click(510, 457)
  await page.waitForFunction(() => demo.zoom() === 0 && location.hash.startsWith('#walk-'))
  assert.ok(await page.evaluate(() => demo.walker.position.x < -3000))
  const names = await page.evaluate(() => demo.traffic.net.atlas.labels)
  for (const [name, x, z] of names) {
    if (
      !process.env.ALL_NEIGHBORHOODS &&
      !['Treasure Island', 'Mission', 'Outer Richmond', 'Visitacion Valley'].includes(name)
    )
      continue
    const motion = await page.evaluate(
      async ([x, z]) => {
        const { walker, world } = demo
        await world.arrive(x, z)
        const p = walker.position.clone()
        const dy = p.y - world.terrain.at(p.x, p.z)
        let distance = 0
        for (const [a, b] of [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ]) {
          walker.spawn(p.x, p.z)
          for (let i = 0; i < 22; i++) walker.tick(a, b, 2.6)
          distance = Math.max(distance, Math.hypot(p.x - walker.position.x, p.z - walker.position.z))
          if (distance > 0.5) break
        }
        return { distance, dy }
      },
      [x, z],
    )
    assert.ok(Math.abs(motion.dy - 0.88) < 0.25 && motion.distance > 0.3, name + ' walk on generated terrain')
  }
  // Cross California Street at the join between two independently
  // streamed tiles, then check the lowered landing at Stockton Street.
  const curb = await page.evaluate(async () => {
    const { world, walker } = demo
    await world.arrive(250, 7, true)
    const walk = (z, direction) => {
      walker.spawn(250, z)
      const gap = () => {
        const p = walker.position
        return p.y - world.terrain.at(p.x, p.z)
      }
      const start = gap()
      for (let i = 0; i < 82; i++) walker.tick(0, direction, 2.6)
      return [direction * (walker.position.z - z), direction * (gap() - start), walker.grounded]
    }
    const { surfaceAt } = await import('/tools/park-ray.ts')
    const surface = world.loaded.get('0_0').root.getObjectByName('Sidewalks and curbs')
    const rise = (x, z) => surfaceAt(surface, x, z)[1] - world.terrain.at(x, z)
    // The surveyed return runs through (153.11, 10.22). Sample the
    // lowered walk just behind it, not the open roadway at z = 10.
    return { up: walk(7, 1), down: walk(10.8, -1), edge: rise(120, 9.1), ramp: rise(153, 10.8) }
  })
  for (const [distance, step, grounded] of [curb.up, curb.down]) {
    assert.ok(distance > 2.8 && Math.abs(step - 0.15) < 0.03 && grounded, JSON.stringify(curb))
  }
  assert.ok(Math.abs(curb.edge - 0.15) < 0.01 && Math.abs(curb.ramp) < 0.05, JSON.stringify(curb))
  await page.keyboard.press('g')
  await page.getByRole('button', { name: 'Palace of Fine Arts' }).click()
  await page.waitForFunction(
    () =>
      location.hash === '#palace' &&
      demo.city.getObjectByName('Palace lagoon')?.visible &&
      document.getElementById('where').textContent === 'Palace of Fine Arts',
  )
  const palace = await page.evaluate(async () => {
    const { world, walker, city } = demo
    const detail = city.getObjectByName('Palace of Fine Arts').visible
    const view = walker.position.x
    const bearing = demo.heading()
    let blocked = false
    try {
      await world.arrive(-3150, -1736, true)
    } catch {
      blocked = true
    }
    await world.arrive(-3222, -1736, true)
    const start = walker.position.x
    for (let i = 0; i < 440; i++) walker.tick(1, 0, 4.7)
    const through = walker.position.x - start
    walker.spawn(-3222, -1736)
    for (let i = 0; i < 240; i++) walker.tick(Math.cos(Math.PI / 8), Math.sin(Math.PI / 8), 4.7)
    return {
      view,
      bearing,
      blocked,
      detail,
      start,
      through,
      pier: Math.hypot(walker.position.x + 3222, walker.position.z + 1736),
    }
  })
  assert.ok(
    palace.detail && Math.abs(palace.view + 3116) < 0.2 && palace.bearing === Math.PI,
    'face the Palace from the east bank',
  )
  assert.ok(
    palace.blocked && Math.abs(palace.start + 3222) < 0.2,
    'allow landing under the dome and block the lagoon',
  )
  assert.ok(palace.through > 28 && palace.through < 38, 'walk through the arch and stop at the shoreline')
  assert.ok(palace.pier > 12 && palace.pier < 15, 'collide with a rotunda pier')
  await page.keyboard.press('v')
  await page.waitForFunction(() => demo.zoom() > 1.6)
  assert.ok(
    await page.evaluate(
      () =>
        demo.city.getObjectByName('Palace skyline').visible &&
        !demo.city.getObjectByName('Palace of Fine Arts').visible,
    ),
    'switch to the distant Palace during flight',
  )
  await page.keyboard.press('g')
  await page.getByRole('button', { name: 'Downtown skyline' }).click()
  await page.waitForFunction(
    () =>
      location.hash === '#downtown' &&
      demo.zoom() > 1 &&
      demo.camera.position.x < 60 &&
      demo.camera.position.y < 450,
  )
  const skyline = await page.evaluate(() => {
    const { world, city, camera } = demo
    const projected = {}
    for (const lot of world.skyline.lots.values()) {
      if (!lot.site) continue
      const { x, z, height, name } = lot.site
      const group = city.getObjectByName(name)
      if (!group?.visible || !group.parent.visible) throw Error('Missing ' + name)
      const y = world.roofAt(x, z)
      if (Math.abs(y - world.terrain.at(x, z) - height) > 0.02) throw Error('Bad height for ' + name)
      let highest = -Infinity
      group.traverse((m) => {
        if (!m.isMesh || m.isInstancedMesh) return
        m.geometry.computeBoundingBox()
        highest = Math.max(highest, m.geometry.boundingBox.max.y)
      })
      if (!Number.isFinite(highest) || highest > y + 1 || highest < y - 25)
        throw Error('Bad geometry for ' + name)
      projected[name] = camera.position.clone().set(x, y, z).project(camera).toArray()
    }
    return projected
  })
  assert.equal(Object.keys(skyline).length, 7)
  for (const name of ['Salesforce Tower', 'Transamerica Pyramid']) {
    const [u, v, d] = skyline[name]
    assert.ok(Math.abs(u) < 0.96 && Math.abs(v) < 0.94 && d < 1, name + ' is framed in flight')
  }
  await page.keyboard.press('v')
  await page.waitForFunction(() => demo.zoom() > 1.5)
  assert.ok(
    await page.evaluate(
      () => demo.world.skyline.group.visible && demo.city.getObjectByName('Coit Tower').visible,
    ),
    'preserve landmarks at city scale',
  )
  for (const [slug, x, z] of [
    ['salesforce', 1094, 319],
    ['transamerica', 569, -315],
    ['coit', 464, -1137],
  ]) {
    await page.evaluate((slug) => {
      location.hash = slug
    }, slug)
    await page.waitForFunction(
      ([x, z]) =>
        demo.zoom() === 0 && Math.hypot(demo.walker.position.x - x, demo.walker.position.z - z) < 0.25,
      [x, z],
    )
  }
  const climb = await page.evaluate(() => {
    const { walker, world } = demo
    const before = walker.position.y
    for (let i = 0; i < 600; i++) walker.tick(Math.cos(1.433), Math.sin(1.433), 4.7)
    return { rise: walker.position.y - before, z: walker.position.z, top: world.roofAt(471, -1087) }
  })
  assert.ok(climb.rise > 3.4 && climb.z > -1100 && climb.z < -1096 && climb.top > 140, JSON.stringify(climb))
  console.log(
    'Landmarks, city overview, landing, street map docking, 3D vehicle and flight hover, map hover, occlusion and photo-free walks passed.',
  )
}
