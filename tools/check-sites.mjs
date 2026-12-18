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
