import assert from 'node:assert/strict'

export async function checkWest(page) {
  await page.evaluate(() => {
    location.hash = 'legion'
  })
  await page.waitForFunction(
    () =>
      document.querySelector('#where').textContent === 'Legion of Honor' &&
      document.querySelector('#edge').hidden,
  )
  const report = await page.evaluate(async () => {
    const { world, walker, city } = demo
    const { court } = await import('/src/legion.ts')
    const { surfaceAt } = await import('/tools/park-ray.ts')
    const water = city.getObjectByName('San Francisco lakes and ponds')
    const samples = [
      [-9315, -190],
      [-9315, -145],
      [-7982, -519],
    ]
    const hits = samples.map(([x, z]) => [world.land.submerged(x, z), ...surfaceAt(water, x, z)])
    // Walk from the approach through the gate up to the plinth.
    const [x, z] = court(35, 0),
      [a, d] = court(0, 0)
    await world.arrive(x, z, true)
    for (let i = 0; i < 650; i++) walker.tick((a - x) / 35, (d - z) / 35, 3)
    const stop = Math.hypot(walker.position.x - a, walker.position.z - d)
    const lots = () => [...world.loaded.values()].flatMap((t) => t.data.b.map((b) => b.id))
    await world.arrive(-8512, -371, true)
    const center = lots().filter((id) => world.land.va.has(id))
    await world.arrive(-9326, 17, true)
    const shore = [-9400, -9370].map((x) => world.terrain.at(x, 25))
    const coast = lots().filter((id) => id.startsWith('west-'))
    const sites = [
      'Legion of Honor',
      'Sutro Baths and Lands End',
      'Cliff House and Camera Obscura',
      'Fort Miley VA',
    ]
    const missing = sites.filter((name) => !city.getObjectByName(name)?.children.length)
    return { hits, stop, center, coast, shore, missing, holes: world.land.data.west.flags.length }
  })
  const info = JSON.stringify(report)
  assert.deepEqual(report.missing, [], info)
  assert.ok(report.shore[0] < 0 && report.shore[1] > 12, info)
  assert.equal(report.holes, 18)
  assert.ok(report.stop > 11.4 && report.stop < 13, info)
  assert.ok(report.center.includes('0000193') && report.center.length > 12, info)
  assert.deepEqual(report.coast.sort(), ['west-camera', 'west-cliff'], info)
  assert.deepEqual(
    report.hits.map(([wet, name]) => wet && name),
    ['Sutro Baths north pool', 'Sutro Baths main pool', 'Legion of Honor fountain'],
    info,
  )
  assert.ok(report.hits[0][2] < report.hits[1][2] && report.hits[2][2] > 100, info)
  console.log('Lincoln Park course, Court of Honor entry, VA campus, Sutro pools and Cliff House passed.')
}
