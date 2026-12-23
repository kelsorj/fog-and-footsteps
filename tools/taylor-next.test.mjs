import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('The Taylor, Washington and Clay block keeps accurate roof steps and clear walks beneath its upper bays', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { taylorNext } = await server.ssrLoadModule('/src/taylorNext.ts')
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { grid } = JSON.parse(readFileSync('public/world/index.json'))
  const data = readFileSync('public/world/relief.bin')
  const ground = new Elevation(
    grid,
    Float32Array.from(new Int16Array(data.buffer, data.byteOffset, data.length / 2), (v) => v / 100),
  )
  const buildings = ['-2_-1', '-2_-2', '-3_-1', '-3_-2'].flatMap(
    (key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b,
  )
  for (const [id, x, z, roof, door] of [
    ['0016719', -312, -239, 96.46, -236.19],
    ['0009649', -312, -247, 98.97, -247.92],
    ['0021563', -312, -258, 96.41, -259.54],
    ['0023600', -312, -265, 94.23, -262.89],
    ['0021486', -312, -275, 95.39, -276.02],
    ['0009311', -310, -285, 95.64, -287.31],
    ['0014150', -338, -285, 104.13],
    ['0013377', -352, -286, 98.9],
    ['0012841', -364.5, -287, 105.51],
    ['0023413', -372, -287, 106.93],
    ['0011000', -385, -290, 109.67],
    ['0011122', -402, -286, 112.86],
  ]) {
    const lot = buildings.find((v) => v.id === id)
    const source = structuredClone(lot)
    let profile
    for (const near of [false, true]) {
      const b = new Batch(ground, {})
      assert.equal(taylorNext(b, { ...lot, p: lot.p.slice(1) }, near), undefined)
      assert.equal(taylorNext(b, { ...lot, id: 'different' }, near), undefined)
      assert.equal(b.surfaces.size, 0)
      const access = { walker: { box: (...args) => args }, colliders: [] }
      const parts = taylorNext(b, lot, near, [], access)
      // Most doors have a flight and a landing. The open gallery has two of each.
      const stepParts = { '0016719': 0, '0014150': 0, '0023413': 0, '0013377': 1, '0023600': 4 }[id] ?? 2
      assert.equal(access.colliders.length, near ? stepParts : 0, id)
      assert.ok(parts?.length)
      if (profile) assert.deepEqual(parts, profile)
      profile = parts
      assert.deepEqual(lot, source)
      assert.equal(measuredRoof(lot, x, z), roof, id)
      assert.equal(measuredRoof(lot, -299, z), lot.base, id)
      if (id === '0023600') {
        assert.equal(measuredRoof(lot, -302.99, -267.87), 94.37)
        assert.equal(measuredRoof(lot, -304.23, -268.75), 94.23)
      }
      if (id === '0021486') assert.equal(measuredRoof(lot, -305.46, -274), 98.19)
      if (id === '0009311') {
        // The inset Washington door is covered by the continuous upper floors.
        assert.equal(measuredRoof(lot, -317.77, -295.55), 95.64)
      }
      const washington = {
        '0009311': [-317.77, -296.03, -294.92],
        '0014150': [-335.22, -293.17, -291.93],
        '0013377': [-353.19, -294.72, -294.27],
        '0012841': [-366.1, -295.26, -294.19],
        '0023413': [-374.63, -296.95, -296.32],
        '0011000': [-385.23, -294.68, -293.44],
        '0011122': [-402.68, -295.11, -294.19],
      }[id]
      if (washington) {
        const [x, approach, inside] = washington
        const blocked = (z) => parts.some((part) => part.base < ground.at(x, z) + 1.84 && contains(part.p, x, z))
        assert.equal(blocked(approach), false, id + ' portal')
        assert.equal(blocked(inside), true, id + ' back')
      }
      for (const part of parts) {
        assert.ok(part.top > part.base)
        for (const [px, pz] of part.p) {
          assert.ok(Number.isFinite(px + pz))
          if (part.base < ground.at(px, pz) + 1.92) assert.ok(px < -302.15 && pz < -209.5 && pz > -298.7, id)
        }
      }
      if (door) {
        const open = (offset) =>
          !parts.some((part) => part.base < ground.at(offset, door) + 1.84 && contains(part.p, offset, door))
        assert.equal(open(id === '0021563' ? -303.51 : -304.22), true, id)
        assert.equal(open(-306.98), false, id)
      }
      for (const part of b.surfaces.values())
        assert.ok(part.xyz.every(Number.isFinite) && part.uv.every(Number.isFinite))
      for (const part of b.instances.values()) assert.ok(part.matrices.every(Number.isFinite))
      if (!near) assert.equal(b.instances.size, 0)
    }
  }
})
