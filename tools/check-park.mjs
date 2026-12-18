import assert from 'node:assert/strict'

// Exercise the same park data at city, walking and inset scales. The test for
// the island must also catch an opaque cap drawn across an otherwise dry hole.
export async function checkPark(page) {
  await page.evaluate(() => {
    location.hash = 'golden-gate-park'
  })
  await page.waitForFunction(
    () =>
      demo.zoom() > 1.5 &&
      document.querySelector('#where').textContent === 'Golden Gate Park' &&
      document.querySelector('#edge').hidden,
  )
  const report = await page.evaluate(async () => {
    const { walker, world, city } = demo
    const { land } = world
    const water = city.getObjectByName('San Francisco lakes and ponds')
    const near = land.lakes.filter((s) => s.north > 700 && s.north < 2200)
    const { surfaceAt } = await import('/tools/park-ray.ts')
    const samples = [
      [-6170, 1590],
      [-6120, 1630],
      [-6000, 1650],
      [-7740, 1140],
      [-6703, 1340],
    ]
    const hits = samples.map(([x, z]) => {
      return [land.submerged(x, z), ...surfaceAt(water, x, z)]
    })
    const c = document.createElement('canvas')
    c.width = 600
    c.height = 450
    const g = c.getContext('2d')
    g.translate(6400, -1390)
    land.waterMap(g, -6400, 1390, 600, 450, true)
    const inset = samples.slice(0, 3).map(([x, z]) => g.getImageData(x + 6400, z - 1390, 1, 1).data[3] > 0)
    const failures = []
    for (const b of land.bridges) {
      const { x, z, len, dx, dz } = b.edge
      const margin = b.stone ? 6 : 2.5
      for (const dir of [1, -1]) {
        const start = dir === 1 ? -margin : len + margin
        await world.arrive(x + dx * start, z + dz * start, true)
        const along = () => dx * (walker.position.x - x) + dz * (walker.position.z - z)
        const target = len / 2 + margin - 0.45
        for (let j = 0; j < 1100 && dir * (along() - len / 2) < target; j++) walker.tick(dx * dir, dz * dir, 3)
        if (dir * (along() - len / 2) < target) failures.push({ x, z, dir, at: along() })
      }
    }
    let blocked = false
    try {
      await world.arrive(-7740, 1140, true)
    } catch (e) {
      blocked = e.message === 'Choose a spot on land'
    }
    await world.arrive(-7740, 1200, true)
    for (let i = 0; i < 425; i++) walker.tick(0, -1, 4)
    const shore = walker.position.z
    return {
      count: near.length,
      empty: water.children.filter((m) => !m.geometry.index?.count).length,
      hits,
      inset,
      failures,
      blocked,
      shore,
      bridges: land.bridges.length,
    }
  })
  assert.equal(report.count, 34)
  assert.equal(report.empty, 0)
  assert.deepEqual(
    report.hits.map(([wet]) => wet),
    [false, true, true, true, true],
  )
  assert.deepEqual(
    report.hits.map(([, name]) => name),
    [null, 'Golden Gate Park pond', 'Blue Heron Lake', 'Spreckels Lake', 'Lloyd Lake'],
  )
  assert.ok(report.hits[1][2] > report.hits[2][2] + 20)
  assert.deepEqual(report.inset, [false, true, true])
  assert.equal(report.bridges, 6)
  assert.deepEqual(report.failures, [])
  assert.ok(report.blocked && report.shore > 1180 && report.shore < 1200, JSON.stringify(report))
  console.log('Golden Gate Park lakes, island, shoreline, inset and all six footbridges passed.')

  await page.evaluate(() => {
    location.hash = 'kezar'
  })
  await page.waitForFunction(
    () =>
      demo.zoom() < 1 &&
      document.querySelector('#where').textContent === 'Kezar Stadium' &&
      document.querySelector('#edge').hidden,
  )
  const stadium = await page.evaluate(async () => {
    const { walker, world, city } = demo
    const { kezar, stadiumPoint, stadiumLots } = await import('/src/kezarSite.ts')
    const group = city.getObjectByName('Kezar Stadium')
    const panel = group.getObjectByName('Kezar nine-lane track and pitch')
    const g = panel.material.map.image.getContext('2d')
    const lanes = []
    for (const sign of [-1, 1]) {
      let n = 0,
        prev = false
      for (let j = 36 * 16; j < 47 * 16; j++) {
        const white = g.getImageData(1536, 800 + sign * j, 1, 1).data[1] > 149
        if (!prev && white) n++
        prev = white
      }
      lanes.push(n - 1)
    }
    const go = async (u, v) => {
      const [x, , z] = stadiumPoint(u, 0, v)
      await world.arrive(x, z, true)
    }
    const walk = (angle, distance) => {
      for (let i = 0; i < distance * 20; i++) walker.tick(Math.cos(angle), Math.sin(angle), 3)
      for (let i = 0; i < 22; i++) walker.tick(0, 0, 0)
      const { x, y, z } = walker.position
      const dx = x - kezar.x,
        dz = z - kezar.z,
        c = Math.cos(kezar.yaw),
        s = Math.sin(kezar.yaw)
      return { u: c * dx + s * dz, v: c * dz - s * dx, y: y - kezar.floor - 0.88 }
    }
    await go(-133, 0)
    const gate = walk(kezar.yaw, 21)
    // Follow lane four through the two bends and both tile boundaries.
    // Chase waypoints so contact friction and acceleration cannot shorten the lap.
    await go(-42.195, 40.23)
    let worst = 0
    const waypoint = (u, v) => {
      const [x, , z] = stadiumPoint(u, 0, v)
      for (let j = 0; j < 1250; j++) {
        const dx = x - walker.position.x,
          dz = z - walker.position.z,
          d = Math.hypot(dx, dz)
        worst = Math.max(worst, Math.abs(walker.position.y - kezar.floor - 0.88))
        if (d < 0.18) return
        walker.tick(dx / d, dz / d, 6)
      }
      throw Error('Obstruction on track approaching ' + [u, v])
    }
    for (const side of [1, -1]) {
      for (let j = 0; j <= 40; j++) {
        const a = (Math.PI * j) / 40
        waypoint(side * (42.195 + 40.23 * Math.sin(a)), side * 40.23 * Math.cos(a))
      }
    }
    await go(0, 60)
    const landing = walker.position.y - kezar.floor - 0.88
    const climbs = []
    for (const side of [-1, 1]) {
      await go(0, side * 46)
      const out = kezar.yaw + (Math.PI / 2) * side
      const high = walk(out, 22)
      const low = walk(out + Math.PI, 24)
      climbs.push({ high, low })
    }
    const duplicates = [...world.loaded.values()].flatMap((t) => t.data.b.filter((b) => stadiumLots.has(b.id)))
    return { lanes, gate, worst, landing, climbs, duplicates }
  })
  const details = JSON.stringify(stadium)
  assert.deepEqual(stadium.lanes, [9, 9], details)
  assert.equal(stadium.duplicates.length, 0, details)
  assert.ok(stadium.gate.u > -115 && stadium.worst < 0.12 && stadium.landing > 3.5, details)
  for (const { high, low } of stadium.climbs) {
    assert.ok(high.y > 5.5 && Math.abs(high.v) > 65 && Math.abs(low.v) < 48 && Math.abs(low.y) < 0.1, details)
  }
  console.log('Kezar Stadium track markings, west arch, running surface and both grandstand aisles passed.')
}
