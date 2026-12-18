import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { layout, height, walk, linkX, linkEnd, liftZ, liftX } from '../src/stationLayout.ts'
const sites = JSON.parse(readFileSync(new URL('../src/stations.json', import.meta.url)))
test('Underground San Francisco service and entrances', () => {
  assert.equal(sites.filter((s) => s.bart).length, 8)
  assert.equal(sites.filter((s) => s.muni).length, 11)
  assert.equal(sites.filter((s) => s.bart && s.muni).length, 4)
  assert.equal(sites.length, 15)
  const gtfs = sites.flatMap((s) => s.doors.filter((d) => d.gtfs).map((d) => d.gtfs))
  assert.equal(new Set(gtfs).size, 41)
  for (const s of sites) {
    assert.equal(s.doors[0].kind, 'stairs')
    assert.ok(s.doors.some((d) => d.kind === 'lift'))
    for (const d of s.doors) assert.ok(Number.isFinite(d.x + d.z + d.angle))
  }
})
for (const site of sites)
  test('Continuous stair walk at ' + site.name, () => {
    const plan = layout(site)
    const p = { x: -26.38, z: plan.flights[0].z, deck: 0, stairs: 0 }
    const last = plan.decks.length - 1
    while (p.x < plan.flights[last].end + 2) {
      const old = p.x,
        y = height(plan, p)
      assert.equal(walk(plan, p, 0.47, 0), false)
      assert.ok(p.x > old)
      assert.ok(height(plan, p) <= y + 0.001 && height(plan, p) > y - 0.26)
    }
    assert.equal(p.deck, last)
    assert.equal(p.stairs, undefined)
    assert.equal(walk(plan, p, -100, 0), true)
    const e = { x: liftX + 3, z: liftZ, deck: last }
    walk(plan, e, -8, 0)
    assert.ok(e.x > liftX + 1.15)
    walk(plan, e, 0, -9)
    assert.ok(e.z > -4.53)
  })
test('Transfer hall is bounded and connects only Powell and Union Square', () => {
  for (const site of sites) {
    const p = { x: linkX, z: 0, deck: 0 }
    const plan = layout(site)
    walk(plan, p, 0, 32)
    if (['union', 'powl'].includes(site.id)) {
      assert.ok(p.z > linkEnd - 1 && p.z < linkEnd)
      assert.equal(layout(sites.find((s) => s.id === plan.link)).link, site.id)
    } else assert.ok(p.z <= 5.4 && !plan.link)
  }
})
test('Side entry to a stair, gates and crossing the platform edge are blocked', () => {
  const plan = layout(sites[0])
  const p = { deck: 0, x: 6, z: 4 }
  walk(plan, p, 0, -10)
  assert.ok(p.z >= 1.48)
  const q = { deck: 0, x: -5, z: plan.gates[0] }
  walk(plan, q, 6, 0)
  assert.ok(q.x < -3)
  const r = { deck: 1, x: -15, z: 0 }
  walk(plan, r, 0, 9)
  assert.ok(r.z < 5)
})

test('The four Market Street stations have independent BART and Muni gates on B1', () => {
  for (const site of sites.filter((s) => s.muni && s.bart)) {
    const plan = layout(site)
    assert.deepEqual(plan.decks, ['Concourse', 'Muni Metro', 'BART'])
    const [entry, muni, bart] = plan.flights
    assert.equal(muni.top, entry.bottom)
    assert.equal(bart.top, entry.bottom)
    assert.ok(muni.bottom > bart.bottom && bart.z + bart.half < muni.z - muni.half)
    for (const deck of [1, 2]) {
      const f = plan.flights[deck]
      const p = { deck: 0, x: -6, z: f.z }
      walk(plan, p, 6.5, 0)
      assert.equal(p.stairs, deck)
      walk(plan, p, 1.5, 10)
      assert.ok(Math.abs(p.z - f.z) < f.half)
      walk(plan, p, 0, f.z - p.z)
      walk(plan, p, f.end, 0)
      assert.equal(p.deck, deck)
      assert.equal(p.stairs, undefined)
      assert.equal(height(plan, p), plan.levels[deck])
      walk(plan, p, -f.end - 8, 0)
      assert.equal(p.deck, 0)
      assert.equal(p.stairs, undefined)
      assert.ok(p.x < -4)
    }
    const middle = { deck: 1, x: bart.end + 1, z: bart.z }
    walk(plan, middle, -12, 0)
    assert.ok(middle.x > bart.end && middle.stairs === undefined)
    const halfway = { deck: 0, x: (bart.start + bart.end) / 2, z: bart.z, stairs: 2 }
    assert.ok(Math.abs(height(plan, halfway) - muni.bottom) < 1e-6)
    walk(plan, halfway, 0.8, 0)
    assert.ok(Math.abs(height(plan, halfway) - muni.bottom) < 1e-6)
  }
})
