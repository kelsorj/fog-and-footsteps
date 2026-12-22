import assert from 'node:assert/strict'

// Step the same character controller used for WASD. Check arrivals and
// physical surfaces, not just the presence of the landmark in the scene.
export async function checkSites(page) {
  const results = await page.evaluate(async () => {
    const { walker, world, subway, city } = demo
    const site = await import('/src/hallidieSite.ts')
    const { boatView, boatHeading } = await import('/src/rowing.ts')
    const move = (heading, n) => {
      for (let j = 0; j < n; j++) walker.tick(Math.cos(heading), Math.sin(heading), 3)
      for (let j = 0; j < 26; j++) walker.tick(0, 0, 0)
    }
    const at = () => [...site.local(walker.position.x, walker.position.z), walker.position.y - 0.88]
    const start = site.pt(-3, 0)
    await world.arrive(...start, true)
    const top = at()
    move(site.angle, 430)
    const floor = at()
    move(site.angle - Math.PI / 2, 108)
    const entrance = at()
    subway.street(walker.position.x, walker.position.z, site.angle - Math.PI / 2, true)
    subway.use()
    const concourse = subway.model?.site.id === 'powl' && subway.p.stairs === undefined && subway.p.deck === 0
    subway.reset()
    await world.arrive(...site.pt(19, 0), true)
    move(site.angle + Math.PI, 480)
    const back = at()
    await world.arrive(boatView[0], boatView[2], true)
    const dock = walker.position.y
    const ashore = boatHeading - 0.32
    const here = () => walker.position.clone()
    const walkTo = (heading, distance) => {
      const start = here()
      for (let i = 0; i < distance * 30 && here().distanceTo(start) < distance; i++)
        walker.tick(Math.cos(heading), Math.sin(heading), 3)
      move(heading, 0)
      return here().distanceTo(start)
    }
    // Follow the finger, turn along the crosswalk and take the gangway to shore.
    const along = walkTo(ashore, 24.65)
    const across = walkTo(ashore + Math.PI / 2, 9.45)
    const shore = walkTo(ashore, 18)
    const dry = walker.position.y
    await world.arrive(boatView[0], boatView[2], true)
    const blocked = walkTo(ashore + Math.PI / 2, 4)
    const wet = [
      [-8709, 6771],
      [-8886, 5835],
      [-8194, 7838],
    ].map(([x, z]) => world.land.submerged(x, z))
    const mast = city.getObjectByName('Sutro Tower')
    const { topHeight } = await import('/tools/stair-clearance.ts')
    const antenna = topHeight(mast)
    return {
      top,
      floor,
      entrance,
      concourse,
      back,
      dock,
      along,
      across,
      shore,
      dry,
      blocked,
      wet,
      antenna,
      mall: !!city.getObjectByName('Stonestown Galleria'),
    }
  })
  const {
    top,
    floor,
    entrance,
    concourse,
    back,
    dock,
    along,
    across,
    shore,
    dry,
    blocked,
    wet,
    antenna,
    mall,
  } = results
  const debug = JSON.stringify(results)
  assert.ok(Math.abs(top[2] - 11.4) < 0.1 && Math.abs(floor[2] - 7.08) < 0.1 && floor[0] > 17, debug)
  assert.ok(entrance[1] < -4 && concourse && back[0] < -2 && Math.abs(back[2] - top[2]) < 0.12, debug)
  assert.ok(
    Math.abs(dock - 7.12) < 0.1 &&
      along > 24 &&
      across > 9 &&
      shore > 17 &&
      Math.abs(dry - dock) < 0.2 &&
      blocked > 1 &&
      blocked < 1.7,
    debug,
  )
  assert.ok(wet.every(Boolean) && mall && Math.abs(antenna - 552.1) < 1, debug)
  const forest = await page.evaluate(async () => {
    const { walker, world } = demo
    // A click on the trunk should move a few metres into the trees, never
    // drop the walker inside it or snap all the way to Crestmont Drive.
    await world.arrive(-4937, 3237)
    const offset = () => Math.hypot(walker.position.x + 4937, walker.position.z - 3237)
    const landing = offset()
    let closest = landing
    for (let i = 0; i < 65; i++) {
      const d = offset()
      walker.tick((-4937 - walker.position.x) / d, (3237 - walker.position.z) / d, 3)
      closest = Math.min(closest, offset())
    }
    await world.arrive(-4945, 3236)
    const start = walker.position.clone()
    for (let i = 0; i < 360; i++) walker.tick(-0.105, -0.994, 6)
    const walk = start.distanceTo(walker.position)
    return { landing, closest, walk, start: start.toArray() }
  })
  const info = JSON.stringify(forest)
  assert.ok(forest.landing > 1.5 && forest.landing < 4, info)
  assert.ok(forest.closest > 0.45 && forest.closest < 1.4, info)
  assert.ok(Math.hypot(forest.start[0] + 4945, forest.start[2] - 3236) < 0.2 && forest.walk > 33, info)
  console.log('Mount Sutro forest landing, trunk collision and Historic Trail walk passed.')
  const davidson = await page.evaluate(async () => {
    const { walker, world, city } = demo
    const { davidsonPoint, davidsonProxy } = await import('/src/mountDavidson.ts')
    const { topHeight } = await import('/tools/stair-clearance.ts')
    const center = davidsonPoint(0, 0)
    const height = topHeight(city.getObjectByName('Mount Davidson Cross'))
    await world.arrive(...center)
    const distance = () => Math.hypot(walker.position.x - center[0], walker.position.z - center[1])
    const landing = distance()
    const floor = walker.position.y - 0.882
    const shaft = world.loaded.get('-20_21').data.b.find(lot => lot.id === '0163795')
    const radius = Math.max(...shaft.p.map(([x, z]) => Math.hypot(x - center[0], z - center[1])))
    const walks = []
    for (const u of [0, -4, 4]) {
      // The old rectangular building blocked both of these paths at ground level.
      await world.arrive(...davidsonPoint(u, 14), true)
      const depth = () => 0.952 * (walker.position.x - center[0]) + 0.305 * (walker.position.z - center[1])
      for (let i = 0; i < 380; i++) walker.tick(-0.952, -0.305, 3)
      const end = depth(), platform = walker.position.y - 0.882
      for (let i = 0; i < 340; i++) walker.tick(0.952, 0.305, 3)
      walks.push({ end, platform, back: depth() })
    }
    return { height, landing, floor, radius, walks, proxy: davidsonProxy(-4903.5, 5252.25) }
  })
  const summit = JSON.stringify(davidson)
  assert.ok(davidson.proxy && davidson.radius < 2.2 && davidson.landing > 1.8 && davidson.landing < 4, summit)
  assert.ok(Math.abs(davidson.height - davidson.floor - 103 * 0.3048) < 0.06, summit)
  assert.ok(davidson.walks.every(w => w.back > 11 && Math.abs(w.platform - davidson.floor) < 0.04), summit)
  assert.ok(davidson.walks[0].end > 1.8 && davidson.walks[0].end < 1.95, summit)
  assert.ok(davidson.walks.slice(1).every(w => w.end < -2), summit)
  console.log('Mount Davidson cross height, landing, stairs and passage beneath both arms passed.')
  const hill = await page.evaluate(async () => {
    const { walker, world } = demo
    await world.arrive(-1376, 5306)
    const landing = Math.hypot(walker.position.x + 1376, walker.position.z - 5306)
    for (let i = 0; i < 250; i++) walker.tick(0, -1, 4)
    const fence = walker.position.z
    await world.arrive(-1357, 5303, true)
    const start = walker.position.clone()
    for (let i = 0; i < 570; i++) walker.tick(-0.999, -0.038, 4)
    const trail = start.distanceTo(walker.position)
    const roads = world.loaded.get('-6_21').data.r.filter(([name]) => name.startsWith('Bernal Heights'))
    return { landing, fence, trail, streets: roads.length, loop: roads.some(([, , p]) => p.length === 19) }
  })
  assert.ok(hill.landing < 0.2 && hill.fence > 5299 && hill.fence < 5301, JSON.stringify(hill))
  assert.ok(hill.trail > 35 && hill.streets > 0 && !hill.loop, JSON.stringify(hill))
  console.log('Bernal Heights trail landing, summit fence and gated walk passed.')
  const mclaren = await page.evaluate(async () => {
    const { walker, world } = demo
    async function walk(x, z, dx, dz, count) {
      await world.arrive(x, z)
      const start = walker.position.clone()
      for (let i = 0; i < count; i++) walker.tick(dx, dz, 4)
      return [Math.hypot(start.x - x, start.z - z), start.distanceTo(walker.position)]
    }
    const tower = await walk(-2539, 7338, 0.985, 0.174, 500)
    const lots = world.loaded.get('-11_29').data.b.filter(b => ['9000072', '0123879'].includes(b.id))
    const clearing = await walk(-2021.5, 7441, 0, 1, 110)
    const phantom = world.loaded.get('-9_29').data.b.some(b => b.id === '0162981')
    const aisle = await walk(-1976, 7713, 0.925, 0.381, 320)
    const trail = await walk(-1588.6, 7806.4, -0.974, -0.226, 700)
    return { tower, aisle, trail, clearing, phantom, ids: lots.map(b => b.id) }
  })
  assert.deepEqual(mclaren.ids, ['0123879'])
  assert.ok(!mclaren.phantom && mclaren.clearing[1] > 6, JSON.stringify(mclaren))
  for (const [start] of [mclaren.tower, mclaren.aisle, mclaren.trail, mclaren.clearing])
    assert.ok(start < 0.2, JSON.stringify(mclaren))
  assert.ok(mclaren.tower[1] > 24 && mclaren.tower[1] < 26, JSON.stringify(mclaren))
  assert.ok(mclaren.aisle[1] > 20 && mclaren.trail[1] > 44, JSON.stringify(mclaren))
  console.log('McLaren trail, Oxford clearing, amphitheater aisle and La Grande tank collision passed.')
  const parks = await page.evaluate(async () => {
    const { world, walker } = demo
    const { hillStands } = await import('/src/landscapes.ts')
    // Older park trees north of z=2200 share the measured canopy's 250 m
    // sectors. Both sets must survive when streaming walking geometry.
    const mixed = [...hillStands.keys()].filter(k => world.land.stands.get(k)?.points.length)
    await world.arrive(-3235, 2081)
    const trail = Math.hypot(walker.position.x + 3235, walker.position.z - 2081)
    const trees = hillStands.get('-13_8') ?? []
    return { mixed: mixed.length, trail, trees: trees.length }
  })
  assert.ok(parks.mixed > 0 && parks.trail < 0.2 && parks.trees > 30, JSON.stringify(parks))
  console.log('Buena Vista trail and overlapping city park tree layers passed.')
  // Test the actual link. A camera target in the water fails arrival even in flight mode.
  await page.evaluate(() => {
    location.hash = 'merced'
  })
  await page.waitForFunction(
    () => document.querySelector('#where').textContent.includes('TPC Harding Park') && demo.zoom() > 1.23,
  )
  console.log(
    'Hallidie Plaza stairs, Powell entrance, three lake basins, rowing dock, Stonestown and Sutro Tower passed.',
  )
}
