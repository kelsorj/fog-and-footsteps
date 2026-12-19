import { checkPresidio } from './check-presidio.mjs'
import assert from 'node:assert/strict'

export async function checkAudit(page) {
  await checkPresidio(page)
  const tunnelTops = await page.evaluate(async () => {
    const { world, walker, city } = demo
    await world.arrive(-3890, -1809, true)
    const start = walker.position.z
    for (let i = 0; i < 1520; i++) walker.tick(0, -1, 3)
    return {
      distance: start - walker.position.z,
      end: walker.position.z,
      mouths: city.getObjectByName('Presidio Parkway portals').children.length,
      blocked: Array.from(world.loaded.values()).some(({ data }) =>
        data.b.some((lot) => lot.id === '0002752'),
      ),
    }
  })
  assert.ok(
    tunnelTops.mouths && !tunnelTops.blocked && tunnelTops.end < -1870 && tunnelTops.distance > 70,
    JSON.stringify(tunnelTops),
  )
  const wet = await page.evaluate(async () => {
    const { city, world } = demo
    const { surfaceAt } = await import('/tools/park-ray.ts')
    const water = city.getObjectByName('San Francisco lakes and ponds')
    return [
      [-5458, -441],
      [-4048, 3376],
      [-2401, 7573],
      [-5325, 3557],
      [-7920, 5013],
      [-9066, 5046],
      [-8863, 5240],
      [-2041, 7409],
      [-1667, 7601],
    ].map(([x, z]) => world.land.submerged(x, z) && surfaceAt(water, x, z)[0])
  })
  assert.deepEqual(wet, [
    'Mountain Lake',
    'Twin Peaks Reservoir',
    'Upper Reservoir',
    'Laguna Honda',
    'Pine Lake',
    'Upper Lake',
    'Lower Lake',
    'Yosemite Marsh',
    'McNab Lake',
  ])
  await page.evaluate(() => (location.hash = 'twin-peaks'))
  await page.waitForFunction(
    () =>
      document.querySelector('#where').textContent === 'Christmas Tree Point' &&
      document.querySelector('#edge').hidden,
  )
  const hill = await page.evaluate(() => {
    const { world, city } = demo
    const tile = world.loaded.get('-16_14').data
    return {
      masts: city.getObjectByName('Christmas Tree Point').children.length,
      site: tile.b.map((b) => b.id),
      roads: tile.r.map((r) => r[0]),
    }
  })
  assert.ok(
    hill.masts > 0 && hill.site.includes('radio-yard') && hill.roads.includes('Christmas Tree Point Rd'),
  )
  assert.ok(!hill.site.some((id) => ['0006044', '0156289', '0166526', '0167407'].includes(id)))
  const boardPromise = page.context().waitForEvent('page')
  await page.keyboard.press('i')
  const board = await boardPromise
  try {
    await board.waitForSelector('article textarea', { state: 'visible', timeout: 10000 })
    assert.match(await board.locator('article small').innerText(), /TWIN PEAKS/)
    await board.fill('article textarea', 'Verify the parking bays')
    await board.locator('article select').selectOption('Issue')
    await board.reload()
    assert.equal(await board.locator('article textarea').inputValue(), 'Verify the parking bays')
    const download = board.waitForEvent('download')
    await board.click('#export')
    const file = await download
    const { readFile } = await import('node:fs/promises')
    const { findings } = JSON.parse(await readFile(await file.path(), 'utf8'))
    assert.ok(
      findings.some((n) => n.rating === 'Issue' && n.text === 'Verify the parking bays' && n.x === -3930),
    )
    await board.click('a[href="#west"]')
    await board.waitForFunction(() => document.querySelector('#filter').value === 'west')
    assert.equal(await board.locator('article').count(), 57)
    assert.equal(await board.locator('article .compare:visible').count(), 57)
    assert.match(await board.locator('article h2').first().innerText(), /Treasure Island and Yerba Buena/)
    assert.match(await board.locator('article h2').last().innerText(), /John Daly split/)
    assert.equal(
      await board.locator('article .play').last().getAttribute('href'),
      '../index.html#daly-border',
    )
    await board.locator('article .compare').first().click()
    assert.equal(await board.locator('.image').first().getAttribute('href'), 'previous/treasure-island.jpg')
    await board.reload()
    await board.waitForFunction(() => document.querySelectorAll('article').length === 57)
    await board.selectOption('#filter', 'waterfront')
    assert.equal(await board.locator('article .compare:visible').count(), 10)
    assert.equal(
      await board.locator('article .play').first().getAttribute('href'),
      '../index.html#ferry-building',
    )
    assert.equal(
      await board.locator('article .play').last().getAttribute('href'),
      '../index.html#chase-center',
    )
    await board.selectOption('#filter', 'freeways')
    assert.equal(await board.locator('article').count(), 20)
    assert.equal(
      await board.locator('article .play').first().getAttribute('href'),
      '../index.html#sixth-seventh',
    )
    await board.reload()
    await board.waitForFunction(() => document.querySelectorAll('article').length === 20)
    await board.click('a[href="#downtown"]')
    await board.waitForFunction(() => document.querySelector('#filter').value === 'downtown')
    assert.equal(await board.locator('article').count(), 10)
    assert.equal(await board.locator('.compare:visible').count(), 10)
    assert.equal(await board.locator('.play').last().getAttribute('href'), '../index.html#city-hall-steps')
    await board.locator('.compare').first().click()
    await board.waitForFunction(() => document.querySelector('article img').naturalWidth > 0)
    assert.equal(await board.locator('.image').first().getAttribute('href'), 'previous/beale-plaza.jpg')
    await board.click('a[href="#crosstown"]')
    await board.waitForFunction(() => document.querySelector('#filter').value === 'crosstown')
    assert.equal(await board.locator('article').count(), 11)
    assert.equal(await board.locator('.compare:visible').count(), 11)
    assert.equal(await board.locator('.play').last().getAttribute('href'), '../index.html#bandshell')
    await board.click('a[href="#howard"]')
    await board.waitForFunction(() => document.querySelector('#filter').value === 'howard')
    assert.equal(await board.locator('article .compare:visible').count(), 13)
    assert.equal(await board.locator('.play').last().getAttribute('href'), '../index.html#broadway-west')
    await board.click('a[href="#passages"]')
    await board.waitForFunction(() => document.querySelector('#filter').value === 'passages')
    assert.equal(await board.locator('article .compare:visible').count(), 16)
    assert.equal(await board.locator('.play').last().getAttribute('href'), '../index.html#winston-east')
    await board.locator('.compare').first().click()
    assert.equal(await board.locator('.image').first().getAttribute('href'), 'previous/four-blocks.jpg')
    await board.click('a[href="#shipyard"]')
    await board.waitForFunction(() => document.querySelector('#filter').value === 'shipyard')
    assert.equal(await board.locator('article .compare:visible').count(), 14)
    assert.equal(await board.locator('.play').last().getAttribute('href'), '../index.html#power-stack')
    await board.locator('.compare').first().click()
    assert.equal(await board.locator('.image').first().getAttribute('href'), 'previous/pier-70.jpg')
    await board.click('a[href="#gate"]')
    await board.waitForFunction(() => document.querySelector('#filter').value === 'gate')
    assert.equal(await board.locator('article .compare:visible').count(), 8)
    assert.equal(await board.locator('.play').last().getAttribute('href'), '../index.html#marine-drive')
    await board.locator('.compare').first().click()
    assert.equal(await board.locator('.image').first().getAttribute('href'), 'previous/golden-gate.jpg')
    for (const [group, total, start, last] of [
      ['wharf', 8, 'hyde-pier', 'hyde-harbor'],
      ['lanes', 14, 'edgardo', 'glen-walk'],
      ['village', 5, 'west-access', 'malosi'],
      ['hillwalks', 22, 'cooper-alley', 'park-golf'],
      ['parkway', 7, 'toll-plaza', 'girard-exit'],
      ['blocks', 11, 'macalla', 'kirkwood'],
    ]) {
      await board.click('a[href="#' + group + '"]')
      await board.waitForFunction((key) => document.querySelector('#filter').value === key, group)
      assert.equal(await board.locator('article .compare:visible').count(), total)
      assert.equal(await board.locator('.play').last().getAttribute('href'), '../index.html#' + last)
      await board.locator('.compare').first().click()
      assert.equal(await board.locator('.image').first().getAttribute('href'), 'previous/' + start + '.jpg')
    }
    // A pin inside a building makes arrival snap to a nearby street and
    // silently lose the selected stop's label. Check the newest stops.
    const blocked = await board.evaluate(async () => {
      const { contains } = await import('/src/geometry.ts')
      const tiles = new Map()
      const hits = []
      for (const { id, x, z } of sites.filter((row) =>
        [...hillwalks, ...parkway, ...blocks].includes(row.id),
      )) {
        const key = Math.floor(x / 250) + '_' + Math.floor(z / 250)
        if (!tiles.has(key)) tiles.set(key, await (await fetch('/world/' + key + '.json')).json())
        if (tiles.get(key).b.some(({ p }) => contains(p, x, z))) hits.push(id)
      }
      return hits
    })
    assert.deepEqual(blocked, [])
    await board.click('a[href="#roads"]')
    await board.waitForFunction(() => document.querySelector('#filter').value === 'roads')
    const count = await board.evaluate(() => coverage.roads.locations.length)
    if (!count) {
      assert.match(await board.locator('#cards').innerText(), /No overlaps of four meters/)
      await board.click('#cards a[href="#blocks"]')
      await board.waitForFunction(() => document.querySelectorAll('article').length === 11)
    } else {
      const plans = board.locator('article .photo svg')
      assert.ok((await plans.count()) > 0)
      assert.equal(await plans.count(), await board.locator('article').count())
      assert.equal(await board.locator('article img').count(), 0)
      assert.match(await board.locator('.play').first().getAttribute('href'), /#audit-(-?\d+)_(-?\d+)$/)
      const planHash = await board.locator('.pin').first().getAttribute('href')
      await board.locator('.pin').first().click()
      await board.waitForFunction(() => document.querySelectorAll('article').length === 1)
      assert.equal(await board.locator('.pin').getAttribute('href'), planHash)
      assert.match(await board.locator('.reason').innerText(), /centerline/)
    }
    await board.selectOption('#filter', 'surfaces')
    assert.equal(await board.locator('article').count(), 133)
    assert.equal(await board.locator('.compare:visible').count(), 133)
    const candlestick = board.locator('article').filter({ has: board.locator('a.pin[href="#way-40060675"]') })
    assert.match(await candlestick.locator('.reason').innerText(), /from 0% to [5-9]\d%/)
    // A second angle at the gardens shares its source but has a different pin.
    await board.evaluate(() => (location.hash = 'way-28842443'))
    await board.waitForFunction(() => document.querySelectorAll('article').length === 1)
    assert.equal(await board.locator('.pin').getAttribute('href'), '#35-open')
    await board.click('#clear')
    await board.fill('#search', 'Crane Cove Park')
    assert.equal(await board.locator('article').count(), 2)
    const cove = board.locator('article').filter({ has: board.locator('a.pin[href="#8-open"]') })
    assert.match(await cove.locator('.reason').innerText(), /matching ground layer/)
    await board.fill('#search', 'The Embarcadero')
    assert.equal(await board.locator('article').count(), 1)
    await board.click('.compare')
    assert.equal(await board.locator('.image').getAttribute('href'), 'previous/embarcadero.jpg')
    await board.click('.compare')
    assert.equal(await board.locator('.image').getAttribute('href'), 'views/embarcadero.jpg')
  } finally {
    await board.close()
  }
  await page.evaluate(() => (location.hash = 'walk-1001_387'))
  await page.waitForFunction(
    () => demo.world.loaded.get('3_1')?.near && document.querySelector('#edge').hidden,
  )
  const trees = await page.evaluate(() => demo.world.loaded.get('3_1').data.t)
  assert.ok(!trees.some(([x, z]) => Math.hypot(x - 974.3, z - 407.6) < 9))
  assert.ok(trees.some(([x, z]) => x > 940 && x < 965 && z > 425 && z < 445))
  await page.evaluate(() => (location.hash = 'treasure-island'))
  await page.waitForFunction(() => demo.zoom() === 1.32 && document.querySelector('#edge').hidden)
  const island = await page.evaluate(async () => {
    const { islandPiers } = await import('/tools/park-ray.ts')
    const { city, world, traffic } = demo
    const group = city.getObjectByName('Treasure Island and Yerba Buena Island')
    const extents = ['Bay Bridge', 'Bay Bridge East Span', 'Bay Bridge West Approach'].map((name) => {
      const g = city.getObjectByName(name).children.find((m) => m.name === 'flat').geometry
      g.computeBoundingBox()
      return [g.boundingBox.min.x, g.boundingBox.max.x]
    })
    const paint = (x, z, w, d, px, pz) => {
      const c = document.createElement('canvas')
      const g = c.getContext('2d')
      g.translate(-px + 2, -pz + 2)
      world.land.paint(g, x, z, w, d)
      const [r, green, b, alpha] = g.getImageData(2, 2, 1, 1).data
      return alpha > 0 && green > r && green > b
    }
    return {
      extents,
      piers: islandPiers(city.getObjectByName('Bay Bridge East Span'), world.land.islands.data),
      models: group.children.map((m) => m.name),
      street: traffic.net.atlas.names.includes('Seven Seas Avenue'),
      field: paint(4000, -3250, 250, 250, 4155, -3082),
      overview: paint(3100, -4200, 1850, 3250, 4155, -3082),
      tepper: paint(4250, -3000, 250, 250, 4435, -2877),
    }
  })
  assert.ok(island.piers.count > 0 && island.piers.clearance > 0.95, JSON.stringify(island.piers))
  assert.ok(island.extents[0][0] < 1522 && island.extents[0][1] > 4000)
  assert.ok(island.extents[1][0] < 4200 && island.extents[1][1] > 7500)
  assert.ok(island.extents[2][0] < 35 && island.extents[2][1] > 1520)
  // Probe the rendered slabs as well as the route data. The Harrison loop
  // doubles back under both carriageways before it reaches the surface.
  const decks = await page.evaluate(async () => {
    const { elevations } = await import('/tools/park-ray.ts')
    return [
      elevations(demo.city.getObjectByName('Bay Bridge'), 1643.075, 776.55),
      elevations(demo.city.getObjectByName('Bay Bridge West Approach'), 1430, 945),
      // Harrison under the 8th/9th exit, both freeway interchanges,
      // and the local overpasses above the I-280 cut.
      ...[
        [-82, 1921],
        [-95, 2706],
        [-198, 2561],
        [-791, 6249],
        [-4579, 7038],
        [-4616, 7223],
      ].map(([x, z]) => elevations(demo.city.getObjectByName('Bay Bridge West Approach'), x, z)),
    ]
  })
  for (const [i, expected] of [
    [0, [51.25, 42.25]],
    [1, [44.3, 35.6, 26.4]],
  ])
    for (const height of expected)
      assert.ok(
        decks[i].some((y) => Math.abs(y - height) < 0.35),
        'Deck at ' + height + ' missing from ' + decks[i],
      )
  for (const hits of decks.slice(2)) {
    const levels = hits.filter((h, i) => !i || hits[i - 1] - h > 3)
    assert.ok(levels.length >= 2 && levels[0] - levels[1] > 6.4, 'Overlapping decks ' + hits)
  }
  for (const name of ['Isle House', 'Building One', 'Building 2', 'Building 3', 'The Bristol'])
    assert.ok(island.models.includes(name))
  assert.ok(island.street && island.field && island.overview && island.tepper, JSON.stringify(island))
  await page.evaluate(() => (location.hash = 'cityside'))
  await page.waitForFunction(() => demo.zoom() === 0.8 && demo.world.loaded.get('14_-10')?.near)
  const ids = await page.evaluate(() => demo.world.loaded.get('14_-10').data.b.map((b) => b.id))
  assert.equal(ids.filter((id) => id === 'island-1249412094').length, 1)
  await page.evaluate(() => (location.hash = 'audit--5458_-441'))
  await page.waitForFunction(() => demo.zoom() === 0.85 && demo.world.loaded.get('-22_-2')?.near)
  await page.evaluate(() => (location.hash = 'embarcadero'))
  await page.waitForFunction(
    () =>
      demo.zoom() === 0.76 && document.querySelector('#edge').hidden && demo.world.loaded.get('3_-6')?.near,
  )
  console.log(
    'Both islands, Bay Bridge spans, stacked approach and Harrison loop, westbound review, Twin Peaks, waterfront, nine water features, aerial review links, notes and export passed.',
  )
}
