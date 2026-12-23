import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('Clay above Taylor keeps the graded garage recesses, central stairs and shared walk clear', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { taylorRest } = await server.ssrLoadModule('/src/taylorRest.ts')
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
  const profiles = []
  for (const [id, x, z, roof, steps, doors] of [
    ['0008343', -314, -218, 98.03, 2, [[-316.95, -213.36, -214.25]]],
    [
      '0019776',
      -333,
      -218,
      102.16,
      0,
      [
        [-336.16, -214.66, -215.49],
        [-327.42, -211.96, -212.76],
      ],
    ],
    ['0009489', -346, -218, 103.15, 0, [[-344.89, -212.56, -213.53]]],
    ['0004923', -364, -218, 105.57, 0, [[-361.27, -212.11, -212.84]]],
    ['0004770', -381, -218, 109.12, 0, [[-381.64, -211.97, -212.72]]],
    ['0164800', -372.62, -241.79, 96.64, 2, []],
  ]) {
    const lot = buildings.find((v) => v.id === id)
    const original = structuredClone(lot)
    let profile
    for (const near of [false, true]) {
      const b = new Batch(ground, {})
      assert.equal(taylorRest(b, { ...lot, p: lot.p.slice(1) }, near), undefined)
      assert.equal(taylorRest(b, { ...lot, id: 'different' }, near), undefined)
      assert.equal(b.surfaces.size, 0)
      const access = { walker: { box: (...args) => args }, colliders: [] }
      const parts = taylorRest(b, lot, near, access)
      assert.ok(parts?.length, id)
      assert.equal(access.colliders.length, near ? steps : 0, id)
      for (const box of access.colliders) {
        assert.ok(box.slice(0, 6).every(Number.isFinite))
        assert.ok(box.slice(3, 6).every((size) => size > 0))
      }
      if (profile) assert.deepEqual(parts, profile)
      profile = parts
      assert.deepEqual(lot, original)
      assert.equal(measuredRoof(lot, x, z), roof, id)
      assert.equal(measuredRoof(lot, x, -208.71), lot.base, id)
      const blocked = (x, z) =>
        parts.some(
          (part) => part.base < ground.at(x, z) + 1.84 && part.top > ground.at(x, z) + 0.24 && contains(part.p, x, z),
        )
      for (const [x, walk, back] of doors) {
        assert.equal(blocked(x, walk), false, id + ' approach at ' + x)
        assert.equal(blocked(x, back), true, id + ' wall at ' + x)
      }
      if (id === '0008343') {
        for (let i = 0; i < 6; i++) {
          const z = -212.8 - i * 3.49
          assert.equal(blocked(-303.48, z), false)
          assert.equal(blocked(-304.11, z), true)
        }
        assert.equal(measuredRoof(lot, -303.47, -216.25), 98.91)
      }
      // The back court sits well below both main roofs.
      if (id === '0004923') assert.equal(measuredRoof(lot, -363, -250), 96.64)
      if (id === '0004770') assert.equal(measuredRoof(lot, -385, -250), 100.42)
      if (id === '0164800') {
        assert.equal(measuredRoof(lot, -372.62, -230.4), 99.71)
        assert.equal(measuredRoof(lot, -372.62, -218.4), lot.base)
      }
      for (const part of parts) {
        assert.ok(part.top > part.base)
        assert.ok(part.p.length >= 3)
        for (const [px, pz] of part.p) {
          assert.ok(Number.isFinite(px + pz))
          if (part.base < ground.at(px, pz) + 1.84) assert.ok(px < -302.97 && pz < -209.9, id)
        }
      }
      for (const part of b.surfaces.values())
        assert.ok(part.xyz.every(Number.isFinite) && part.uv.every(Number.isFinite))
      for (const part of b.instances.values()) assert.ok(part.matrices.every(Number.isFinite))
      if (!near) assert.equal(b.instances.size, 0)
    }
    profiles.push(...profile)
  }
  const clear = (x, z) =>
    !profiles.some(
      (part) => part.base < ground.at(x, z) + 1.84 && part.top > ground.at(x, z) + 0.24 && contains(part.p, x, z),
    )
  for (let x = -392; x <= -302; x += 0.25) assert.ok(clear(x, -208.71))
  for (let z = -233; z <= -208; z += 0.25) assert.ok(clear(-301.44, z))
  for (let z = -248; z <= -208; z += 0.25) assert.ok(clear(-372.62, z), 'passage at ' + z)
})
