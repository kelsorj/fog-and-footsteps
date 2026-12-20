import assert from 'node:assert/strict'

export async function checkWaterfront(page) {
  const clock = await page.evaluate(() => {
    const dial = demo.city.getObjectByName('Ferry Building').getObjectByName('dial')
    const { material } = dial
    const { map } = material
    const g = map.image.getContext('2d')
    const handAt = (turn, radius) => {
      const angle = turn * 2 * Math.PI
      const x = 256 + radius * Math.sin(angle)
      const y = 256 - radius * Math.cos(angle)
      return g.getImageData(x, y, 1, 1).data[0] < 100
    }
    const realNow = Date.now
    const show = (iso, h, m) => {
      Date.now = () => Date.parse(iso)
      material.onBeforeRender()
      return handAt((h + m / 60) / 12, 86) && handAt(m / 60, 137)
    }
    try {
      const winter = show('2026-01-01T08:30:00Z', 0, 30)
      const version = map.version
      show('2026-01-01T08:30:59Z', 0, 30)
      const reused = map.version === version
      const spring = show('2026-03-08T09:59:00Z', 1, 59) && show('2026-03-08T10:00:00Z', 3, 0)
      const fall = show('2026-11-01T08:59:00Z', 1, 59) && show('2026-11-01T09:00:00Z', 1, 0)
      return {
        faces: dial.geometry.index.count / 6,
        winter,
        reused,
        spring,
        fall,
        cleared: !handAt(0.5, 137),
      }
    } finally {
      Date.now = realNow
      material.onBeforeRender()
    }
  })
  assert.deepEqual(clock, { faces: 4, winter: true, reused: true, spring: true, fall: true, cleared: true })
  const results = await page.evaluate(async () => {
    const { walker, world, city } = demo
    const { surfaceAt } = await import('/tools/park-ray.ts')
    const { terminal } = await import('/src/ferryBuilding.ts')
    const hit = (name, x, z) => surfaceAt(city.getObjectByName(name), x, z)
    const { staticRoad } = await import('/tools/static-road.ts')
    const measure = (p, dx, dz, steps) => {
      const { x, z } = walker.position
      const shift = Math.hypot(x - p[0], z - p[1])
      let maxError = 0
      for (let i = 0; i < steps; i++) {
        walker.tick(dx, dz, 6)
        const a = walker.position
        maxError = Math.max(maxError, Math.abs(a.y - walker.at(a.x, a.z) - 0.88))
      }
      return { shift, distance: Math.hypot(walker.position.x - x, walker.position.z - z), maxError }
    }
    const walk = async (p, dx, dz, steps) => {
      await world.arrive(...p, true)
      return measure(p, dx, dz, steps)
    }
    const along = (p, q, n) => {
      const dx = q[0] - p[0],
        dz = q[1] - p[1],
        d = Math.hypot(dx, dz)
      return walk(p, dx / d, dz / d, n)
    }
    const passage = await along(terminal(0, 36), terminal(0, -27), 625)
    const diamond = await walk([1430, 1765], 1, 0, 550)
    const bridges = []
    for (const [x, z, a] of [
      [1380, 1941, Math.atan2(82, 35)],
      [1167, 2097, Math.atan2(47, 33)],
    ]) {
      const dx = Math.cos(a),
        dz = Math.sin(a)
      const start = [x - 40 * dx, z - 40 * dz]
      await world.arrive(...start, true)
      bridges.push(staticRoad(demo.traffic, () => measure(start, dx, dz, 865)))
    }
    const gangways = []
    for (const [u, end] of [[-84, 14], [25, 19], [119, 25]]) {
      const dx = 0.81730041, dz = -0.5762118
      const point = (v) => [800 + u * dx - v * dz, 2379 + u * dz + v * dx]
      const dock = point(1.2), bank = point(end + 1.2)
      for (const [start, finish] of [[dock, bank], [bank, dock]]) {
        gangways.push({ length: end, ...(await along(start, finish, end * 10 + 4)) })
      }
    }
    const wet = [
      [1280, 2020],
      [1030, 2200],
      [740, 2400],
    ].map(([x, z]) => world.terrain.at(x, z))
    await world.arrive(1557, 2949, true)
    return {
      passage,
      diamond,
      bridges,
      gangways,
      wet,
      roof: world.roofAt(1470, 2948),
      tower: hit('Ferry Building', ...terminal(0, 24)),
      field: hit('Oracle Park', 1470, 1768),
      stands: hit('Oracle Park', 1390, 1770),
      chase: hit('Mission Bay waterfront', 1470, 2948),
      lake: world.terrain.at(1500, 1905),
    }
  })
  for (const walk of [results.passage, results.diamond, ...results.bridges]) {
    assert.ok(walk.shift < 0.1 && walk.maxError < 0.35, JSON.stringify(results))
  }
  assert.ok(results.passage.distance > 59 && results.diamond.distance > 52, JSON.stringify(results))
  assert.ok(
    results.bridges.every((v) => v.distance > 80),
    JSON.stringify(results),
  )
  assert.ok(results.wet.every((y) => y < 0) && results.lake < 0, JSON.stringify(results))
  for (const { shift, distance, maxError, length } of results.gangways) {
    assert.ok(shift < 0.1 && distance > length - 1 && maxError < 0.2, JSON.stringify(results.gangways))
  }
  assert.ok(results.tower[1] > 74 && results.tower[1] < 76, JSON.stringify(results))
  assert.equal(results.field[0], 'diamond')
  assert.ok(results.field[1] < 4 && results.stands[1] > 20)
  assert.ok(results.chase[1] > 40 && results.roof > 38)
  console.log(
    'San Francisco clock, ferry passage, open ballpark, Mission Creek water, both bridge walks and Chase Center passed.',
  )
}
