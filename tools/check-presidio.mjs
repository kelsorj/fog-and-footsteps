import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

export async function checkPresidio(page) {
  const { golden: routes, parkwayTunnels: tubes } = JSON.parse(
    readFileSync('public/world/street-detail.json'),
  )
  const result = await page.evaluate(
    async ({ routes, tubes }) => {
      const { walker, world, city } = demo
      const { elevations } = await import('/tools/park-ray.ts')
      const decks = city.getObjectByName('Golden Gate approaches')
      const checks = []
      for (const road of routes.filter((r) => r.covered)) {
        const {
          points,
          covered: [a, b],
        } = road
        const mid = points[(a + b) / 2]
        await world.arrive(mid[0], mid[1], true)
        const hill = walker.position.y
        const start = points[a - 10],
          end = points[b + 10]
        walker.spawn(start[0], start[1])
        const yaw = Math.atan2(end[1] - start[1], end[0] - start[0])
        const span = Math.hypot(end[0] - start[0], end[1] - start[1])
        let worst = 0
        for (let j = 0; j < Math.ceil(span * 10); j++) {
          walker.tick(Math.cos(yaw), Math.sin(yaw), 6)
          const { x, y, z } = walker.position
          const d = Math.hypot(x - start[0], z - start[1])
          if (d > 38 && d < span - 38)
            worst = Math.max(worst, Math.abs(y - 0.88 - world.highway.road(x, z, y)?.h))
        }
        const { x, y, z } = walker.position
        checks.push({
          hill: hill - mid[2],
          worst,
          miss: Math.hypot(x - end[0], z - end[1]),
          level: y - end[2],
        })
      }
      const crossings = []
      for (const road of tubes) {
        let path = road.points
        if (road.fork) {
          const parent = tubes.find((r) => !r.fork && r.points.some((p) => p[0] === path[0][0]))
          path = parent.points.filter((p) => p[0] < path[0][0]).concat(path)
        }
        const mid = path[path.length >> 1]
        await world.arrive(mid[0], mid[1], true)
        const hill = walker.position.y - mid[2]
        // Start on the open road. Follow the curve through both mouths.
        const extend = ([x, z], [a, b]) => [x + 16 * Math.sign(x - a), z + (16 * (z - b)) / Math.abs(x - a)]
        const start =
          routes.find((r) => r.points.at(-1)[0] === path[0][0])?.points.at(-6) ?? extend(path[0], path[1])
        const end =
          routes.find((r) => r.points[0][0] === path.at(-1)[0])?.points[5] ?? extend(path.at(-1), path.at(-2))
        for (const fraction of [0, -0.74, 0.74]) {
          walker.spawn(start[0], start[1] + fraction * path[0][3])
          let error = 0,
            failed
          const pos = walker.position
          for (const [x, z, h, w] of [...path, [end[0], end[1], null, path.at(-1)[3]]]) {
            const v = z + fraction * w
            let count = 0
            while (Math.hypot(pos.x - x, pos.z - v) > 0.22) {
              if (++count > 140) {
                failed = { x, v, pos: pos.toArray() }
                break
              }
              const d = Math.hypot(pos.x - x, pos.z - v)
              walker.tick((x - pos.x) / d, (v - pos.z) / d, 10)
            }
            if (failed) break
            if (h !== null) error = Math.max(error, Math.abs(pos.y - h - 0.88))
          }
          crossings.push({ name: road.name, fraction, hill, error, failed })
        }
      }
      const [x, z, h] = routes[0].points.find(([x]) => x > -4910)
      const levels = elevations(decks, x, z)
      return { checks, crossings, levels, h, rise: h - world.terrain.at(x, z) }
    },
    { routes, tubes },
  )
  assert.equal(result.crossings.length, 15)
  for (const c of result.crossings) {
    assert.ok(c.hill > 6 && c.error < 0.25 && !c.failed, JSON.stringify(c))
  }
  assert.equal(result.checks.length, 2)
  for (const c of result.checks) {
    assert.ok(c.hill > 10 && c.worst < 0.2 && c.miss < 2 && Math.abs(c.level - 0.88) < 0.2, JSON.stringify(c))
  }
  assert.ok(
    result.rise > 17 && result.levels.some((y) => Math.abs(y - result.h) < 0.1),
    JSON.stringify(result),
  )
  console.log(
    'Presidio Viaduct, park surface, MacArthur Tunnel, Battery, Main Post and Girard exit walks passed.',
  )
}
