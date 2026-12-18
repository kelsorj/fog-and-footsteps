import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

export async function checkStations(page) {
  await page.keyboard.press('g')
  await page.locator('#station-select').selectOption('station-powl')
  await page.click('#visit-lift')
  await page.waitForFunction(
    () => demo.subway.nearby?.site.id === 'powl' && demo.subway.nearby.door.kind === 'lift',
  )
  await page.keyboard.press('e')
  assert.equal(
    await page
      .locator('#floor-2')
      .innerText()
      .then((s) => s.includes('Muni Metro')),
    true,
  )
  await page.keyboard.press('3')
  await page.waitForFunction(() => demo.subway.active && !demo.subway.frozen && demo.subway.p.deck === 2)
  assert.equal(await page.locator('#where').textContent(), 'BART')
  await page.evaluate(async () => {
    const { checkClearance } = await import('/tools/stair-clearance.ts')
    checkClearance(demo.subway.model)
  })
  // Isolate the prediction at the station from the current timetable.
  await page.evaluate(() => {
    const { traffic, subway } = demo
    const { x, z, angle } = subway.model.site
    traffic.savedTick = traffic.tick
    traffic.savedSamples = traffic.samples
    traffic.tick = () => {}
    traffic.samples = [
      {
        id: 'train-test',
        kind: 'bart',
        route: 'Yellow',
        destination: 'Antioch',
        next: 'Montgomery',
        speed: 0,
        x,
        z,
        dx: Math.cos(angle),
        dz: Math.sin(angle),
        source: 'Prediction',
      },
    ]
  })
  const { width, height } = page.viewportSize()
  await page.mouse.move(0.14 * width, 0.51 * height)
  const tip = page.locator('#hud .vehicle-tip')
  await tip.waitFor({ state: 'visible', timeout: 4000 })
  assert.match(await tip.innerText(), /Antioch/)
  const signs = await page.evaluate(() => {
    const slot = demo.subway.model.trains.find((t) => t.id === 'train-test')
    return slot.group.children.map((car) => car.getObjectByName('destination-side').material.name)
  })
  assert.deepEqual(signs, Array(6).fill('ANTIOCH #ffdf19'))
  assert.match(await tip.innerText(), /Arrival estimate/)
  await page.evaluate(() => {
    demo.traffic.tick = demo.traffic.savedTick
    demo.traffic.samples = demo.traffic.savedSamples
  })
  await page.keyboard.press('e')
  await page.keyboard.press('1')
  await page.waitForFunction(() => demo.subway.p.deck === 0 && !demo.subway.frozen)
  const transfer = await page.evaluate(async () => {
    const { subway } = demo
    subway.p.x = -5.5
    subway.p.z = 25
    await new Promise(requestAnimationFrame)
    subway.use()
    return subway.model.site.id
  })
  assert.equal(transfer, 'union')
  await page.keyboard.press('m')
  await page.waitForFunction(
    () => !demo.subway.active && location.hash === '#station-union' && document.querySelector('#edge').hidden,
  )
  const sites = JSON.parse(await readFile('src/stations.json', 'utf8'))
  for (const s of sites) {
    const failures = await page.evaluate(async (site) => {
      const problems = []
      for (const [i, d] of site.doors.entries()) {
        const distance = (d.kind === 'lift' ? 1.15 : 2.7) + 4
        const x = d.x - distance * Math.cos(d.angle),
          z = d.z - distance * Math.sin(d.angle)
        const { world, walker, subway } = demo
        await world.arrive(x, z, true)
        subway.street(walker.position.x, walker.position.z, d.angle, true)
        if (subway.nearby?.site.id !== site.id || subway.nearby.door.x !== d.x) problems.push([i, 'wrong door'])
        if (Math.hypot(x - walker.position.x, z - walker.position.z) > 0.7) problems.push([i, 'blocked'])
        if (i === 0) {
          subway.use()
          if (!subway.active || subway.p.stairs !== 0) problems.push([i, 'no stairs'])
          subway.reset()
        }
      }
      return problems
    }, s)
    assert.deepEqual(failures, [], s.name)
  }
  console.log('Subway entrances, stairs, shared platforms, elevators and transfer passed.')
}
