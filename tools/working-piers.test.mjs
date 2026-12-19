import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import * as T from 'three'
import * as R from '@dimforge/rapier3d-compat'

test('The Pier 33 deck supports walking down to the water and back without a wall at the entrance', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { Walker } = await server.ssrLoadModule('/src/physics.ts')
    const {
      workingHeight,
      workingOutlines,
      pierFittings,
      workingDecks,
      coveredPassage,
      pierPlan,
      pierBuilding,
    } = await server.ssrLoadModule('/src/workingPiers.ts')
    await R.init()
    const terrain = { at: () => -0.6 }
    const walker = new Walker(terrain)
    walker.at = (x, z) => workingHeight(x, z) ?? terrain.at()
    walker.canEnter = (x, z) => walker.at(x, z) > 0
    const geometry = new Batch(terrain, { flat: new T.MeshBasicMaterial() })
    workingDecks(geometry)
    const group = new T.Group()
    geometry.build(group)
    walker.ground(group.getObjectByName('flat'))
    pierFittings(geometry, walker)
    assert.ok(coveredPassage('0165299'))
    assert.ok(coveredPassage('0130700'))
    assert.equal(workingHeight(681, -1560), undefined)
    assert.equal(workingHeight(690, -1558), undefined)
    walker.spawn(672, -1544.85)
    for (const dir of [1, -1]) {
      for (let i = 0; i < 380; i++) {
        walker.tick(dir * 0.6828, -dir * 0.7306, 4.7)
        const { x, y, z } = walker.position
        assert.ok(workingOutlines.some((p) => contains(p, x, z)))
        assert.ok(Math.abs(y - walker.at(x, z) - 0.88) < 0.15)
      }
      assert.equal(walker.at(walker.position.x, walker.position.z), dir === 1 ? 1.8 : 3.82)
    }
    assert.ok(Math.abs(walker.position.x - 672) < 1)
    walker.world.free()

    const blocks = JSON.parse(readFileSync('public/world/7_14.json')).b
    const parts = (id) => pierPlan(blocks.find((b) => b.id === id))
    assert.deepEqual(parts('0163987'), [])
    assert.equal(workingHeight(1782, 3607), 3.48)
    assert.equal(workingHeight(1786, 3607), undefined)
    assert.equal(workingHeight(1754, 3659), undefined)
    assert.deepEqual(pierBuilding(geometry, parts('0014605')[0]), [])
    assert.equal(parts('0164141').length, 2)
    for (const id of [
      '0174029',
      '0174201',
      '0174265',
      '0174343',
      '0174419',
      '0164141',
      '0168720',
      '0052433',
      '0092841',
    ]) {
      for (const lot of parts(id)) {
        assert.equal(lot.base, 3.48)
        assert.ok(lot.top >= 6 && lot.top <= 8)
        assert.deepEqual(pierBuilding(geometry, lot), [lot])
      }
    }
  } finally {
    await server.close()
  }
})
