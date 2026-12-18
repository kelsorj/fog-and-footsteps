import assert from 'node:assert/strict'

export async function checkAudit(page) {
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
    assert.equal(await board.locator('article').count(), 21)
    assert.equal(await board.locator('article .compare:visible').count(), 21)
    assert.match(await board.locator('article h2').first().innerText(), /Treasure Island and Yerba Buena/)
    assert.match(await board.locator('article h2').last().innerText(), /Mission St & 1st St/)
    assert.equal(
      await board.locator('article .play').last().getAttribute('href'),
      '../index.html#walk-1001_387',
    )
    await board.locator('article .compare').first().click()
    assert.equal(await board.locator('.image').first().getAttribute('href'), 'previous/treasure-island.jpg')
    await board.reload()
    await board.waitForFunction(() => document.querySelectorAll('article').length === 21)
    await board.click('#clear')
    await board.fill('#search', 'Crane Cove Park')
    assert.equal(await board.locator('article').count(), 1)
    assert.match(await board.locator('.reason').innerText(), /matching ground layer/)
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
  const island = await page.evaluate(() => {
    const { city, world, traffic } = demo
    const group = city.getObjectByName('Treasure Island and Yerba Buena Island')
    const extents = ['Bay Bridge', 'Bay Bridge East Span'].map((name) => {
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
      models: group.children.map((m) => m.name),
      street: traffic.net.atlas.names.includes('Seven Seas Avenue'),
      field: paint(4000, -3250, 250, 250, 4155, -3082),
      overview: paint(3100, -4200, 1850, 3250, 4155, -3082),
      tepper: paint(4250, -3000, 250, 250, 4435, -2877),
    }
  })
  assert.ok(island.extents[0][0] < 1300 && island.extents[0][1] > 4000)
  assert.ok(island.extents[1][0] < 4200 && island.extents[1][1] > 7500)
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
    'Both islands, Bay Bridge spans, westbound review, Twin Peaks, waterfront, nine water features, aerial review links, notes and export passed.',
  )
}
