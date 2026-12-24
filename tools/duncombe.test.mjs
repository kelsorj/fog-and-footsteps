import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'
import { StreetDetail } from '../src/streetDetail.ts'
import { curbMesh } from '../src/curbs.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const original = read('0_-2')
const detail = new StreetDetail(read('street-detail'), {})
const road = original.r.find(([name]) => name === 'Duncombe')
const rendered = detail.tile('0_-2', original.r)

test('Keep Duncombe on the source network and avoid cutting a vehicle road into the Jackson walk', () => {
  assert.deepEqual(road, [
    'Duncombe',
    6,
    [
      [207.22, -401.56],
      [206.89, -450.34],
    ],
  ])
  assert.deepEqual(detail.routes('0_-2', [road]), [road, ...detail.routes('0_-2', [])])
  assert.deepEqual(
    rendered.roads.filter(([name]) => name === 'Duncombe'),
    [],
  )
  assert.deepEqual(
    detail.tile(
      '0_-2',
      original.r.filter((r) => r !== road),
    ).roads,
    rendered.roads,
  )
  assert.ok(!read('car-roads').some(([cnn]) => Number(cnn) === 5014000))
  for (const other of [
    ['Jackson', 6, road[2]],
    ['Duncombe', 4, road[2]],
    [
      'Duncombe',
      6,
      [
        [207.22, -401.56],
        [206.89, -420],
      ],
    ],
  ])
    assert.deepEqual(detail.tile('0_-2', [other]).roads, [other, ...detail.tile('0_-2', []).roads])
  assert.deepEqual(detail.tile('1_-2', [road]).roads, [road, ...detail.tile('1_-2', []).roads])
})
test('The north curb of Jackson continues across the full alley mouth at street grade', () => {
  const mesh = curbMesh(
    0,
    -500,
    rendered.roads,
    rendered.details,
    () => {},
    () => 0,
  )
  const { positions, profile, gutter } = mesh
  for (let x = 204; x <= 211; x++) {
    const edge = gutter.find(
      (i) => Math.abs(positions[i * 3] - x) < 0.003 && Math.abs(positions[i * 3 + 2] + 406.06) < 0.03,
    )
    assert.ok(edge != null, 'continuous gutter at ' + x)
    assert.ok(Math.abs(profile[edge * 3 + 1] - 0.15) < 0.003)
    for (const z of [-407, -408]) {
      const i = positions.findIndex(
        (a, i) => i % 3 === 0 && Math.abs(a - x) < 0.003 && Math.abs(positions[i + 2] - z) < 0.003,
      )
      assert.ok(i >= 0 && Math.abs(positions[i + 1] - 0.15) < 0.003, [x, z].join(','))
    }
  }
})

test('The solid leaf blocks the west side and the right passage clears the same player in both directions', async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, contains } = await vite.ssrLoadModule('/src/geometry.ts')
  const { duncombe } = await vite.ssrLoadModule('/src/duncombe.ts')
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  const site = { at: () => 26.4 }
  const parts = [],
    far = []
  duncombe(new Batch(site, {}), parts, true)
  duncombe(new Batch(site, {}), far, false)
  assert.deepEqual(parts, far)
  const at = (x, z, h) => parts.some(({ p, base, top }) => h >= base && h < top && contains(p, x, z))
  assert.equal(at(206.72, -410.22, 27.5), true)
  assert.equal(at(207.79, -410.22, 27.5), false)
  assert.equal(at(207.79, -410.22, 28.79), true)
  const w = new Walker(site)
  t.after(() => w.world.free())
  w.box(207, 25.9, -410, 12, 1, 32)
  w.box(209.31, 29.4, -415, 2, 6, 11)
  w.box(204.7, 29.4, -415, 2, 6, 11)
  for (const { p, base, top } of parts) w.wall(p, base, top)
  for (const x of [206.48, 206.91, 207.08]) {
    w.spawn(x, -407.1)
    for (let i = 0; i < 167; i++) w.tick(0, -1, 3)
    assert.ok(Math.abs(w.position.z + 409.85) < 0.04)
    for (let i = 0; i < 89; i++) w.tick(0, 1, 3)
    assert.ok(w.position.z > -406.2)
  }
  for (const x of [207.68, 207.78, 207.87]) {
    w.spawn(x, -407.1)
    for (let i = 0; i < 220; i++) w.tick(0, -1, 3)
    assert.ok(w.position.z < -416.6, [x, ...w.position.toArray()].join())
    for (let i = 0; i < 258; i++) w.tick(0, 1, 3)
    assert.ok(w.position.z > -407.1)
    assert.ok(Math.abs(w.position.x - x) < 0.04)
  }
})
