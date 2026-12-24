import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
import { StreetDetail } from '../src/streetDetail.ts'

const read = file => JSON.parse(readFileSync('public/world/' + file + '.json'))
const streets = new StreetDetail(read('street-detail'), {})
const traffic = read('car-roads')

test('Custom House Place has two driveway returns and no car or parking route through the gates', () => {
  const routes = streets.tile('3_-2', read('3_-2').r).roads
  assert.deepEqual(routes.filter(r => r[0] === 'Custom House'), [
    ['Custom House', 5.34, [[766.33, -299.49], [766.3, -309.63]], 1, 'apron'],
    ['Custom House', 5.34, [[766.07, -401.17], [766.09, -394.11]], 1, 'apron'],
  ])
  assert.ok(!traffic.some(r => r[0] === 4561000))
  const [, , width, path] = traffic.find(r => r[0] === 13406000)
  assert.equal(width, -15.92)
  assert.ok(routes.some(([name, w, p]) => name === 'Washington' && w === 15.92 && p.join() === path.join()))
})

test('The gate collisions span both entrances and leave the two public sidewalks open', async t => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { customHouseGate } = await vite.ssrLoadModule('/src/customHouse.ts')
  const mesh = { box() {}, post() {}, at: () => 4, quad() {} }
  assert.deepEqual(customHouseGate(mesh), [])
  const blocks = customHouseGate(mesh, { box: (...args) => args })
  assert.equal(blocks.length, 9)
  for (const z of [-388.61, -313.86]) {
    const [x, , , span] = blocks.find(r => r[2] === z)
    assert.ok(x - span / 2 < 764 && x + span / 2 > 772.3)
  }
  for (const [, , z, , , depth] of blocks) {
    assert.ok(z - depth / 2 > -395.5 && z + depth / 2 < -309.4)
  }
})
