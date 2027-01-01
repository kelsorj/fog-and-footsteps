import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as T from 'three'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const feet = 0.3048
// City footprint of the podium and tower together.
const footprint = '0000664'

// The facade and sign draw on canvases. Only the geometry matters here.
function canvas() {
  const ink = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true })
  return { createElement: () => ({ getContext: () => ink }) }
}
async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const previous = globalThis.document
  globalThis.document = canvas()
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const geometry = await server.ssrLoadModule('/src/geometry.ts')
  const towers = await server.ssrLoadModule('/src/downtownTowers.ts')
  const { surfaceAt } = await server.ssrLoadModule('/tools/park-ray.ts')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new geometry.Elevation(
    index.grid,
    Float32Array.from(new Int16Array(raw.buffer), (x) => x / 100),
  )
  // Rays only hit meshes that have a material.
  const materials = new Proxy(
    {},
    { get: (all, key) => (all[key] ??= new T.MeshBasicMaterial({ side: T.DoubleSide })) },
  )
  const batch = new geometry.Batch(terrain, materials)
  const lots = []
  towers.kearny(batch, lots)
  const group = new T.Group()
  batch.build(group)
  group.updateMatrixWorld(true)
  // Vertices are 32-bit floats.
  const top = (x, z) => Math.round(surfaceAt(group, x, z)[1] * 1e4) / 1e4
  return { ...geometry, ...towers, terrain, group, lots, top }
}
function triangles(group) {
  let count = 0
  group.traverse((mesh) => {
    if (!mesh.isMesh) return
    // The shrubs are icosahedra without an index.
    const g = mesh.geometry
    count += ((g.index ?? g.attributes.position).count / 3) * (mesh.isInstancedMesh ? mesh.count : 1)
  })
  return count
}

test('750 Kearny keeps the lidar tower: 19 m deep, roof at 95.3 and cores at 104.8', async (t) => {
  const { hotelRoof: roof, group, lots, top, contains } = await load(t)
  const [west, north, east, south] = roof.body
  const lot = read('1_-2').b.find((b) => b.id === footprint)
  const xs = lot.p.map((p) => p[0]),
    zs = lot.p.map((p) => p[1])

  // Six 7.47 m bays between two 5 m end blocks. The cores stand proud at each end.
  assert.ok(Math.abs(east - west - 55) < 0.05 && Math.abs(south - north - 19) < 0.05)
  assert.ok(Math.abs((roof.bays[1] - roof.bays[0]) / 6 - 7.47) < 0.01)
  assert.ok(Math.abs(roof.bays[0] - west - 5.1) < 0.05 && Math.abs(east - roof.bays[1] - 5.1) < 0.05)
  assert.deepEqual(roof.cores, [457, 517.5])
  // The city footprint has the same west wall, east core face and room to spare north and south.
  assert.ok(xs.some((x) => Math.abs(x - west) < 0.4))
  assert.ok(Math.abs(Math.max(...xs) - roof.cores[1]) < 0.2)
  assert.ok(Math.min(...zs) < north - 8 && Math.max(...zs) > south + 6)

  // Gravel, the parapet screens 1.45 m outside the walls, the end blocks, fins and cores.
  const axis = (north + south) / 2
  assert.equal(top(496, axis), roof.gravel)
  assert.equal(top(468.5, -265), roof.gravel)
  for (const z of [south + 1.45, north - 1.45]) assert.ok(Math.abs(top(500, z) - roof.parapet) < 0.01)
  for (const z of [south + 2.1, north - 2.1]) assert.ok(top(500, z) <= roof.podium + 0.01)
  for (const x of [464.6, 511.2]) assert.ok(Math.abs(top(x, -265) - roof.parapet) < 0.01)
  for (const x of [462, 513.8]) {
    assert.ok(Math.abs(top(x, south - 0.2) - 98.78) < 0.05)
    assert.ok(Math.abs(top(x, -268) - 100.59) < 0.05)
    assert.ok(Math.abs(top(x, north + 0.2) - 98.78) < 0.05)
  }
  assert.ok(Math.abs(top(463, axis) - roof.core) < 0.01 && Math.abs(top(511, -276) - roof.core) < 0.01)
  assert.ok(Math.abs(top(457.1, axis) - 103.16) < 0.05 && Math.abs(top(517.4, axis) - 102.67) < 0.05)
  // The 119 m roof and its 4 m box are gone. Only the east core's small box passes 104.8.
  const box = new T.Box3().setFromObject(group)
  assert.ok(Math.abs(box.max.y - (roof.core + 1.1)) < 0.01)
  assert.ok(roof.gravel - roof.podium > 70 && roof.gravel - roof.podium < 71)

  // The walker meets the podium, the tower between its screens and both cores.
  const solid = (id) => lots.find((b) => b.id === 'central-' + id)
  assert.equal(solid('hilton-base').top, roof.podium)
  assert.equal(solid('hilton').top, roof.parapet)
  assert.ok(contains(solid('hilton').p, 500, north - 1.8) && !contains(solid('hilton').p, 500, north - 2))
  for (const side of ['west', 'east']) assert.equal(solid('hilton-core-' + side).top, roof.core)
  assert.ok(
    contains(solid('hilton-core-west').p, 457.2, axis) && contains(solid('hilton-core-east').p, 517.3, axis),
  )
  for (const b of lots) assert.ok(b.top > b.base)
})

test('750 Kearny has its 40 by 20 ft rooftop pool, 20 cm below a raised deck', async (t) => {
  const { hotelRoof: roof, group, top } = await load(t)
  const [west, north, east, south] = roof.pool,
    [left, back, right, front] = roof.box
  assert.ok(Math.abs(east - west - 40 * feet) < 0.01 && Math.abs(south - north - 20 * feet) < 0.01)
  assert.ok(Math.abs(roof.deck - roof.gravel - 2.4) < 0.01 && Math.abs(roof.deck - roof.water - 0.2) < 0.01)
  // Lidar still finds a basin here: x 474.6 to 486.4 and z -275.6 to -269.9.
  assert.ok(west < 474.6 && east > 486.4 && north < -275.6 && south >= -269.9)
  // Turf all round: about 1.5 m at the ends, 4 m to the north screen and 2 m to the south rail.
  assert.ok(west - left > 1.5 && right - east > 1.5 && west - left < 2.2 && right - east < 2.2)
  assert.ok(Math.abs(north - back - 3.95) < 0.01 && Math.abs(front - south - 2.05) < 0.01)
  // West of the middle of the roof, inside the third bay from the west core and part of the second.
  assert.ok(east < (roof.body[0] + roof.body[2]) / 2 && west > roof.bays[0] + 7.47)

  // Water everywhere inside the tile border, including where the old roof box stood.
  for (const [x, z] of [
    [(west + east) / 2, (north + south) / 2],
    [west + 0.1, north + 0.1],
    [east - 0.1, south - 0.1],
    [485, -273],
  ])
    assert.equal(top(x, z), roof.water)
  for (const [x, z] of [
    [west - 0.1, -273],
    [east + 0.1, -273],
    [480, north - 0.1],
    [480, south + 0.1],
    [487.6, -270],
    [480, -277],
  ])
    assert.ok(Math.abs(top(x, z) - roof.deck) < 0.001)
  // Battered sides reach the gravel 1.1 m out. The stair lands on the boardwalk by the west core.
  assert.equal(top(left - 1.3, -270), roof.gravel)
  assert.equal(top(right + 1.3, -273), roof.gravel)
  assert.ok(top(right + 0.55, -273) > roof.gravel + 1 && top(right + 0.55, -273) < roof.deck - 1)
  assert.ok(top(480, front + 0.6) > roof.gravel + 0.8 && top(480, front + 0.6) < roof.deck - 0.5)
  assert.ok(top(470, -274.3) > roof.gravel + 0.9 && top(470, -274.3) < roof.deck - 0.9)
  assert.ok(Math.abs(top(466.9, -274.3) - roof.gravel - 0.1) < 0.001)
  // Rails stand above the deck on every side, and the two umbrellas above those.
  const rails = new T.Box3()
  group.traverse((mesh) => {
    if (!mesh.isInstancedMesh) return
    const m = new T.Matrix4(),
      p = new T.Vector3()
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m)
      p.setFromMatrixPosition(m)
      if (p.x > left && p.x < right && p.z > back && p.z < front && p.y > roof.deck) rails.expandByPoint(p)
    }
  })
  assert.ok(
    rails.min.x < left + 0.4 &&
      rails.max.x > right - 0.4 &&
      rails.min.z < back + 0.2 &&
      rails.max.z > front - 0.2,
  )
  assert.ok(Math.abs(rails.max.y - roof.deck - 2.2) < 0.01)

  // One landmark batch. The square's fence takes about 2,500 of these triangles.
  const count = triangles(group)
  assert.ok(count > 5000 && count < 9000, 'triangles ' + count)
})

test('750 Kearny probe in the downtown check reads the pool', async (t) => {
  const { hotelRoof: roof, top } = await load(t)
  const source = readFileSync('tools/check-downtown.mjs', 'utf8')
  const probe = source.match(/hilton: hit\('Kearny at Portsmouth Square', \[(-?[\d.]+), (-?[\d.]+)\]\)/)
  assert.ok(probe)
  assert.equal(top(Number(probe[1]), Number(probe[2])), roof.water)
  assert.match(source, /Math\.abs\(hilton - 97\.5\) < 0\.01/)
  assert.equal(roof.water, 97.5)
})
