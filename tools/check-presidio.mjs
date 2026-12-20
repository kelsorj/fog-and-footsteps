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
      const { staticRoad } = await import('/tools/static-road.ts')
      const decks = city.getObjectByName('Golden Gate approaches')
      // Follow the concrete cap along the outside of each fork. The two
      // individual road masks used to leave a 7–20 m opening between rails.
      const cap = (road, i) => {
        const [x, z, h, w] = road.points[i]
        const [u, v] = road.points[i - 1]
        const [a, b] = road.points[i + 1]
        const scale = (w - 0.14) / Math.hypot(a - u, b - v)
        return [x - scale * (b - v), z + scale * (a - u), h + 0.86]
      }
      const railChecks = []
      for (const road of routes) {
        for (const [i, parent, j] of road.barrierLinks ?? []) {
          const a = cap(road, i), b = cap(routes[parent], j)
          for (const t of [0.1, 0.5, 0.9]) {
            const [x, z, h] = a.map((v, k) => v + t * (b[k] - v))
            const hits = elevations(decks, x, z)
            railChecks.push({ x, z, h, hits })
          }
        }
      }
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
        staticRoad(demo.traffic, () => {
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
        staticRoad(demo.traffic, () => {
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
        })
      }
      const [x, z, h] = routes[0].points.find(([x]) => x > -4910)
      const levels = elevations(decks, x, z)
      return { checks, crossings, railChecks, levels, h, rise: h - world.terrain.at(x, z) }
    },
    { routes, tubes },
  )
  assert.equal(result.railChecks.length, 18)
  for (const r of result.railChecks)
    assert.ok(r.hits.some((y) => Math.abs(y - r.h) < 0.03), JSON.stringify(r))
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
  await checkBuses(page)
  console.log(
    'Presidio Viaduct, park surface, MacArthur Tunnel, Battery, Main Post and Girard exit walks passed.',
  )
}

async function checkBuses(page) {
  const { runs, traces } = await page.evaluate(async () => {
    const { along } = await import('/src/traffic/service.ts')
    const { traffic, city } = demo
    const street = traffic.street
    const { shapes } = traffic.net.tables.muni
    const { elevations } = await import('/tools/park-ray.ts')
    const runs = []
    for (const shape of [2802, 2808, 2856, 9101, 9150]) {
      const path = shapes[shape]
      let maxGrade = 0,
        entries = 0,
        covered = false
      for (let j = 1; j < path.length; j++) {
        const loc = along(path, (path[j - 1][2] + path[j][2]) / 2)
        if (loc.road?.tunnel && !covered) entries++
        covered = !!loc.road?.tunnel
        if (loc.road) maxGrade = Math.max(maxGrade, Math.abs(loc.road.slope))
      }
      runs.push({ shape, maxGrade, entries })
    }
    const traces = []
    const previous = street.focus
    try {
      // Exercise the rendered actor, including its physical collider.
      for (const [shape, x, z, under, tube] of [
        [2808, -5217, -1093, false, true],
        [2856, -5208, -1093, false, true],
        [2856, -5045, -2028, true, false],
        [2856, -5045, -2028, false, false],
        [9150, -5163, -2107, true, false],
        [9101, -4501, -1792, false, true],
        [9150, -3870, -1859, false, true],
      ]) {
        const path = shapes[shape]
        // The 28 crosses this location twice, on different levels
        // before and after its stop at the bridge parking lot.
        const lot = path.findIndex(([x, z]) => z < -2550 && x < -5300)
        const leg = x === -5045 ? (under ? path.slice(0, lot) : path.slice(lot)) : path
        const nearest = leg.reduce((a, b) =>
          Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a,
        )
        const loc = along(path, nearest[2] + 0.25)
        const id = 'presidio-test'
        street.focus = id
        street.set(
          [
            {
              id,
              kind: 'bus',
              route: String(shape).slice(0, 2),
              source: 'Schedule',
              speed: 0,
              destination: '',
              next: '',
              ...loc,
            },
          ],
          true,
        )
        street.tick(0)
        const actor = street.active.get(id)
        const pos = actor.mesh.position
        const group = city.getObjectByName(x > -4650 ? 'Presidio Parkway portals' : 'Golden Gate approaches')
        const heights = elevations(group, pos.x, pos.z)
        traces.push({
          shape,
          under,
          tube,
          tunnel: !!actor.mesh.userData.road?.tunnel,
          shell: street.tunnelMesh.visible,
          height: pos.y,
          heights,
          distance: Math.hypot(x - pos.x, z - pos.z),
          body: actor.collider.translation().y,
        })
      }
    } finally {
      street.focus = previous
      street.set(traffic.samples, true)
    }
    return { runs, traces }
  })
  for (const run of runs) {
    assert.equal(run.entries, run.shape < 3000 ? 4 : 3, JSON.stringify(run))
    assert.ok(run.maxGrade < 0.115, JSON.stringify(run))
  }
  for (const p of traces) {
    assert.ok(p.distance < 9 && p.tube === p.tunnel && !p.shell, JSON.stringify(p))
    assert.ok(Math.abs(p.body - p.height - 1.57) < 0.01, JSON.stringify(p))
    assert.ok(
      p.heights.some((h) => Math.abs(h - p.height) < 0.15),
      JSON.stringify(p),
    )
    if (p.under) assert.ok(Math.max(...p.heights) - p.height > 5, JSON.stringify(p))
    if (!p.under && !p.tube) assert.ok(p.height - Math.min(...p.heights) > 5, JSON.stringify(p))
  }
  console.log('28 and 91 buses follow the lower ramps, viaducts and physical tunnel floors.')
}
