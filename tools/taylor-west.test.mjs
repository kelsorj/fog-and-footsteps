import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('Jackson, Taylor and Washington retain their stepped roofs, recessed entrances and sidewalk clearance', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { taylorWest } = await server.ssrLoadModule('/src/taylorWest.ts')
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { grid } = JSON.parse(readFileSync('public/world/index.json'))
  const data = readFileSync('public/world/relief.bin')
  const ground = new Elevation(
    grid,
    Float32Array.from(new Int16Array(data.buffer, data.byteOffset, data.length / 2), (v) => v / 100),
  )
  const lots = JSON.parse(readFileSync('public/world/-2_-2.json')).b
  const block = []
  // Heights in the real tile include distinct wings and roof terraces.
  for (const [id, steps, heights] of [
    [
      '0030575',
      0,
      [
        [-387, -392, 96.91],
        [-382, -391, 99.82],
        [-384, -381, 104.09],
      ],
    ],
    ['0098195', 2, [[-374, -388, 95.43]]],
    ['0022118', 2, [[-367, -384, 97.52]]],
    [
      '0091713',
      0,
      [
        [-359, -390, 92.84],
        [-359, -381, 90.22],
      ],
    ],
    ['0099032', 0, [[-351, -391, 92.1]]],
    ['0070035', 2, [[-343, -391, 94.03]]],
    ['0064974', 2, [[-336, -391, 92.76]]],
    ['0017720', 0, [[-319, -391, 91.8]]],
    ['0029671', 0, [[-311, -378, 91.87]]],
    ['0019034', 0, [[-309, -362, 87.16]]],
    [
      '0012443',
      2,
      [
        [-308, -348, 93.78],
        [-317, -347, 96.11],
        [-325, -348, 100.51],
      ],
    ],
    [
      '0010909',
      0,
      [
        [-306, -335, 85.91],
        [-310, -335, 89.32],
        [-320, -336, 95.56],
        [-335, -337, 99.03],
      ],
    ],
    [
      '0007309',
      2,
      [
        [-309, -317, 95.02],
        [-323, -315, 98.51],
        [-324, -325, 100.98],
      ],
    ],
    [
      '0036293',
      2,
      [
        [-341, -314, 100.49],
        [-343, -321, 103.56],
      ],
    ],
    [
      '0008485',
      2,
      [
        [-355, -315, 106.59],
        [-356, -327, 109.21],
        [-372, -321, 112.13],
      ],
    ],
    [
      '0038663',
      0,
      [
        [-375, -344, 107.55],
        [-386, -349, 115.29],
      ],
    ],
  ]) {
    const lot = lots.find((v) => v.id === id)
    const source = structuredClone(lot)
    let previous
    for (const near of [false, true]) {
      const b = new Batch(ground, {})
      const access = { walker: { box: (...args) => args }, colliders: [] }
      assert.equal(taylorWest(b, { ...lot, id: '0' }, near, access), undefined)
      assert.equal(taylorWest(b, { ...lot, p: lot.p.slice(1) }, near, access), undefined)
      assert.equal(taylorWest(b, { ...lot, p: [[-313, -385], ...lot.p.slice(1)] }, near, access), undefined)
      assert.equal(b.surfaces.size, 0)
      const parts = taylorWest(b, lot, near, access)
      assert.ok(parts?.length, id)
      assert.deepEqual(lot, source)
      assert.equal(access.colliders.length, near ? steps : 0, id)
      if (previous) assert.deepEqual(parts, previous, id)
      previous = parts
      for (const [x, z, y] of heights) assert.equal(measuredRoof(lot, x, z), y, id + ' roof at ' + x + ', ' + z)
      for (const part of parts) {
        assert.ok(part.top > part.base, id)
        assert.ok(part.p.length >= 3, id)
        for (const [x, z] of part.p) assert.ok(Number.isFinite(x + z), id)
      }
      for (const col of access.colliders)
        assert.ok(col.slice(0, 6).every(Number.isFinite) && col.slice(3, 6).every((v) => v > 0), id)
      for (const surface of b.surfaces.values())
        assert.ok(surface.xyz.every(Number.isFinite) && surface.uv.every(Number.isFinite), id)
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite), id)
      if (!near) assert.equal(b.instances.size, 0, id)
    }
    block.push(...previous)
  }
  const blocked = (x, z) =>
    block.some((p) => p.base < ground.at(x, z) + 1.84 && p.top > ground.at(x, z) + 0.24 && contains(p.p, x, z))
  for (let x = -391; x <= -302; x += 0.25) {
    assert.ok(!blocked(x, -398.89), 'Jackson sidewalk at ' + x)
    assert.ok(!blocked(x, -309.97), 'Washington sidewalk at ' + x)
  }
  for (let z = -398; z <= -309; z += 0.25) assert.ok(!blocked(-302.27, z), 'Taylor sidewalk at ' + z)
  // Entrances and garage doors stop the walk at the back of each opening.
  for (const [x, approach, stop] of [
    [-371.94, -394.58, -393.33],
    [-369.19, -394.47, -393.52],
    [-361.48, -394.91, -393.47],
    [-353.89, -395.51, -394.98],
    [-341.57, -394.37, -393.49],
    [-337.23, -395.46, -394.85],
    [-317.8, -311.92, -312.88],
    [-336.01, -312.15, -313.32],
    [-341.93, -311.71, -312.65],
    [-372.18, -313, -314.09],
  ]) {
    assert.equal(blocked(x, approach), false, 'approach at ' + x)
    assert.equal(blocked(x, stop), true, 'door at ' + x)
  }
  for (const [z, x1, x2] of [
    [-385.13, -304.25, -305.03],
    [-364.67, -304.79, -305.83],
    [-347.94, -306.16, -307.32],
    [-337.31, -305.36, -306.69],
  ]) {
    assert.equal(blocked(x1, z), false, 'approach at ' + z)
    assert.equal(blocked(x2, z), true, 'door at ' + z)
  }
})
