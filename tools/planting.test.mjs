import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { streetTrees, parkTrees } from '../src/planting.ts'
import { isVistaNorth, vistaDeck } from '../src/vistaPlan.ts'
import { StreetDetail } from '../src/streetDetail.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const info = read('index')
const plan = read('planting')
const sutro = JSON.parse(readFileSync('src/mountSutro.json'))
const measured = [
  ...sutro.trees,
  ...JSON.parse(readFileSync('src/bernalHill.json')).trees,
  ...JSON.parse(readFileSync('src/mclarenPark.json')).trees,
  ...JSON.parse(readFileSync('src/parkCanopy.json')),
]
const streets = read('street-detail')
const map = new StreetDetail(streets, {})

test('Mission at First clears the stacked trunks and preserves the sidewalk row', () => {
  const { t } = read('3_1')
  const inJunction = ([x, z]) => Math.hypot(x - 974.3, z - 407.6) < 1
  const result = streetTrees(plan, '3_1', t)
  assert.ok(!result.some(inJunction))
  assert.ok(result.filter(([x, z]) => x > 940 && x < 965 && z > 425 && z < 445).length >= 3)
  const [west, north, width, , res] = info.grid
  const ground = readFileSync('public/world/land.bin')
  const offset = Math.round((975 - west) / res) + width * Math.round((410 - north) / res)
  assert.equal(ground[offset], 4, 'the intersection remains asphalt in the aerial view')
})

// Independent of the Python bake. Match the round caps and joins of the canvas strokes.
function checkStroke([x, z], line, radius, label) {
  for (let k = 1; k < line.length; k++) {
    const [a, b] = line[k - 1]
    const dx = line[k][0] - a,
      dz = line[k][1] - b
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
    if ((x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < radius ** 2)
      assert.fail('Tree at ' + [x, z] + ' overlaps ' + label)
  }
}

test('streamed trees and park stands clear roads, service drives and crossing stripes citywide', () => {
  const land = read('landscapes')
  land.planting.push(...read('open-spaces').trees)
  const islands = read('islands')
  const keyAt = ([x, z]) => Math.floor(x / 250) + '_' + Math.floor(z / 250)
  const forest = Object.groupBy(measured, keyAt)
  for (const key of Object.keys(forest)) assert.ok(info.tiles.includes(key), 'Unloaded grove ' + key)
  const parks = Object.groupBy(parkTrees(plan, land.planting.concat(islands.trees)), keyAt)
  const paths = [
    ...read('open-spaces').works.map((p) => [[p], 8, 'worksite']),
    ...streets.paths.map(([name, w, path]) => [[path], w, name]),
    [land.features.drive, 6],
    [land.features.aisle, 5.5],
    [islands.ground.service, 4],
    [streets.summit.drives, 5.4],
  ]
  for (const { name, points } of streets.approach) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      paths.push([[[a, b]], 2 * Math.max(a[3], b[3]), name])
    }
  }
  const drives = new Map()
  for (const [lines, width, name = 'service drive'] of paths) {
    const pad = width / 2 + 1
    for (const line of lines) {
      const xs = line.map((p) => p[0]),
        zs = line.map((p) => p[1])
      for (let i = Math.floor((Math.min(...xs) - pad) / 250); i <= (Math.max(...xs) + pad) / 250; i++)
        for (let j = Math.floor((Math.min(...zs) - pad) / 250); j <= (Math.max(...zs) + pad) / 250; j++) {
          const key = i + '_' + j
          if (!drives.has(key)) drives.set(key, [])
          drives.get(key).push([name, width, line])
        }
    }
  }
  const seen = new Set()
  let parkCount = 0
  for (const key of info.tiles) {
    const tile = read(key)
    const { roads, details } = map.tile(key, tile.r)
    roads.push(...(drives.get(key) ?? []))
    const check = (p, margin) => {
      for (const [name, width, line] of roads) checkStroke(p, line, width / 2 + margin, name)
      for (const [x, z, u, v] of details?.marks ?? [])
        checkStroke(
          p,
          [
            [x, z],
            [u, v],
          ],
          1.5 + margin,
          'crosswalk',
        )
    }
    for (const p of streetTrees(plan, key, tile.t)) {
      assert.equal(keyAt(p), key)
      assert.ok(!seen.has(String(p)), 'coincident street trees at ' + p)
      seen.add(String(p))
      check(p, 0.64)
    }
    for (const p of forest[key] ?? []) check(p, 1)
    for (const p of parks[key] ?? []) {
      check(p, 0.84)
      parkCount++
    }
  }
  assert.ok(seen.size > 0.85 * info.counts.t, 'preserve curb planting')
  assert.equal(parkCount, land.planting.length + islands.trees.length - plan.park.length)
})

test('Street and park trunks clear building footprints across streaming tile boundaries', () => {
  // Bucket by tree coordinates, independently of which tile owns a building.
  const cell = (x, z) => Math.floor(x / 25) * 10000 + Math.floor(z / 25)
  const buckets = new Map()
  const add = (points, radius) => {
    for (const [x, z] of points) {
      const key = cell(x, z)
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push([x, z, radius])
    }
  }
  const spaces = read('open-spaces'), islands = read('islands'), waterfront = read('waterfront')
  const omit = new Set([...spaces.omit, ...islands.omit, ...waterfront.omit, '0015294', '0168809'])
  const ground = { ...streets.groundPlans, ...read('railways').clearance }
  const buildings = [...islands.lots, ...waterfront.lots]
  add(measured, 1)
  add(parkTrees(plan, [...read('landscapes').planting, ...spaces.trees, ...islands.trees]), 0.399)
  for (const key of info.tiles) {
    const { b, t } = read(key)
    add(streetTrees(plan, key, t), 0.199)
    buildings.push(...b)
  }
  assert.ok(plan.remove['-27_13'].some(([x, z]) => x === -6515.5 && z === 3446))
  for (const b of buildings) {
    if (omit.has(b.id) && !ground[b.id]) continue
    const footprint = isVistaNorth(b) ? vistaDeck() : spaces.yardRoofs[b.id]?.p ?? b.p
    for (const ring of ground[b.id] ?? [footprint]) {
      const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1])
      const left = Math.min(...xs) - 1, right = Math.max(...xs) + 1
      const top = Math.min(...zs) - 1, bottom = Math.max(...zs) + 1
      for (let i = Math.floor(left / 25); i <= right / 25; i++)
        for (let j = Math.floor(top / 25); j <= bottom / 25; j++)
          for (const [x, z, r] of buckets.get(i * 10000 + j) ?? []) {
            if (x < left || x > right || z < top || z > bottom) continue
            let inside = false
            const loop = [...ring, ring[0]]
            for (let k = 1; k < loop.length; k++) {
              const [a, y] = loop[k - 1], [c, w] = loop[k]
              if ((y > z) !== (w > z) && x < a + (c - a) * (z - y) / (w - y)) inside = !inside
            }
            assert.ok(!inside, 'Tree at ' + [x, z] + ' inside ' + b.id)
            checkStroke([x, z], loop, r, b.id)
          }
    }
  }
})

test('Mount Sutro has tall canopy above Parnassus with open trails and summit meadow', () => {
  const { trees, trail, road, meadow } = sutro
  assert.ok(trail.length > 30 && road.length > 0)
  const count = (west, north, east, south) =>
    trees.filter(([x, z, h]) => x > west && x < east && z > north && z < south && h >= 20).length
  assert.ok(count(-5000, 2650, -4600, 2950) > 400, 'behind the hospital')
  assert.ok(count(-5000, 2950, -4800, 3325) > 250, 'above Crestmont')
  assert.ok(count(-4600, 2750, -4300, 3050) > 250, 'east ridge')
  for (const p of trees) {
    const [x, z, h] = p
    assert.ok(Number.isFinite(x + z + h) && h >= 7 && h <= 58)
    let inside = false
    for (let i = 1; i < meadow.length; i++) {
      const [a, b] = meadow[i - 1], [c, d] = meadow[i]
      if ((b > z) !== (d > z) && x < a + (c - a) * (z - b) / (d - b)) inside = !inside
    }
    assert.ok(!inside, 'tree inside Rotary Meadow')
    for (const path of trail) checkStroke(p, path, 2.2, 'trail')
    for (const path of road) checkStroke(p, path, 4.8, 'forest road')
  }
})
