import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const ids = ['0000100', '0000203', '0008506', '0010487', '0010017']
const lots = new Map([...read('-33_21').b, ...read('-32_21').b].map((lot) => [lot.id, lot]))

async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { lakeshorePlaza, plazaTop } = await server.ssrLoadModule('/src/lakeshorePlaza.ts')
  const T = await server.ssrLoadModule('three')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(raw.buffer), (x) => x / 100))
  const tint = (hex) => new T.Color().setHex(hex).toArray()
  // Every quad and triangle one footprint draws, with its colour and extent.
  const draw = (id) => {
    const batch = new Batch(terrain, {})
    assert.equal(lakeshorePlaza(batch, lots.get(id)), true, id)
    const { xyz, rgb, index } = batch.surface('flat')
    const faces = []
    for (let k = 0; k < index.length; k += 3) {
      const corners = [0, 1, 2].map((j) => index[k + j]).map((v) => [xyz[v * 3], xyz[v * 3 + 1], xyz[v * 3 + 2]])
      const v = index[k + 2]
      faces.push({ corners, color: rgb.slice(v * 3, v * 3 + 3) })
    }
    return { batch, faces, points: faces.flatMap((f) => f.corners) }
  }
  const is = (face, hex) => face.color.every((c, i) => Math.abs(c - tint(hex)[i]) < 1e-6)
  return { Batch, terrain, lakeshorePlaza, plazaTop, draw, is }
}

// Distance from a point to a footprint's outline, zero inside it.
function reach(p, x, z) {
  let inside = false
  let best = Infinity
  for (let i = 0; i < p.length; i++) {
    const [ax, az] = p[i], [bx, bz] = p[(i + 1) % p.length]
    if (az > z !== bz > z && x < ax + ((z - az) * (bx - ax)) / (bz - az)) inside = !inside
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2 || 1)))
    best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)))
  }
  return inside ? 0 : best
}

test('Lakeshore Plaza takes its five footprints and no other', async (t) => {
  const { Batch, terrain, lakeshorePlaza, plazaTop, draw } = await load(t)
  for (const id of ids) {
    const lot = lots.get(id)
    const { points, batch } = draw(id)
    // Canopies and awnings reach at most 1.6 m past the wall, clear of the streets.
    for (const [x, , z] of points) assert.ok(reach(lot.p, x, z) < 1.7, id)
    for (const { matrices } of batch.instances.values())
      for (let k = 0; k < matrices.length; k += 16) assert.ok(reach(lot.p, matrices[k + 12], matrices[k + 14]) < 1.2, id)
    // Nothing hangs above the roof but the pyramid and the hip, and every wall reaches the ground.
    const high = Math.max(...points.map((v) => v[1]))
    assert.ok(high >= plazaTop(id) && high < plazaTop(id) + 5, id)
    assert.ok(Math.min(...points.map((v) => v[1])) < Math.min(...lot.p.map(([x, z]) => terrain.at(x, z))), id)
    // A footprint with the same number but another outline is left to the ordinary builder.
    const batch2 = new Batch(terrain, {})
    assert.equal(lakeshorePlaza(batch2, { ...lot, p: lot.p.slice(1) }), false)
    assert.equal(lakeshorePlaza(batch2, { ...lot, p: lot.p.map(([x, z]) => [x + 1, z]) }), false)
    assert.equal(batch2.surfaces.size, 0)
  }
  const house = lots.get('0069975')
  assert.ok(house)
  assert.equal(lakeshorePlaza(new Batch(terrain, {}), house), false)
})

test('the main building is white to Sloat and dark grey round the supermarket corner', async (t) => {
  const { draw, is, plazaTop } = await load(t)
  const { faces } = draw('0000100')
  const middle = (f) => [0, 1, 2].map((k) => (f.corners[0][k] + f.corners[1][k] + f.corners[2][k]) / 3)
  const height = (f) => Math.max(...f.corners.map((v) => v[1])) - Math.min(...f.corners.map((v) => v[1]))
  const dark = faces.filter((f) => is(f, 0x636a72))
  const pale = faces.filter((f) => is(f, 0xdedcd5))
  assert.ok(dark.length && pale.length)
  // Dark grey only south of 5350 on Clearfield and west of the loading dock on Ocean.
  for (const f of dark) {
    const [x, , z] = middle(f)
    assert.ok(z > 5349 && (x < -8172 || (z > 5400 && x < -8136)))
  }
  assert.ok(dark.some((f) => middle(f)[0] < -8180 && middle(f)[2] < 5400))
  assert.ok(dark.some((f) => middle(f)[2] > 5410 && middle(f)[0] > -8170))
  assert.ok(pale.some((f) => middle(f)[2] > 5410 && middle(f)[0] > -8130))
  assert.ok(pale.some((f) => middle(f)[0] < -8172 && middle(f)[2] < 5340 && height(f) > 5))
  // The raised end stands only north of 5262 and west of the Sloat shop, three metres above the arms.
  const raised = faces.filter((f) => Math.min(...f.corners.map((v) => v[1])) >= 41.59 && height(f) > 2.9)
  assert.ok(raised.length > 20)
  for (const f of raised) {
    const [x, , z] = middle(f)
    assert.ok(z < 5262 && x < -8153 && Math.max(...f.corners.map((v) => v[1])) === plazaTop('0000100'))
  }
  // That shop is one storey: its wall stops at the height of the arms.
  const shop = faces.filter((f) => middle(f)[2] < 5242 && middle(f)[0] > -8153)
  assert.ok(shop.length > 6 && Math.max(...shop.flatMap((f) => f.corners.map((v) => v[1]))) < 42.3)
  // Tall shop glazing faces Sloat and the car park. Clearfield keeps only the corner window under its awning.
  const glazing = faces.filter((f) => is(f, 0x2c393f) && height(f) > 2.1)
  assert.ok(glazing.length > 60)
  for (const f of glazing) {
    const [x, , z] = middle(f)
    assert.ok(z < 5250 || (x > -8160 && z < 5396), [x, z].join())
  }
  assert.ok(glazing.some((f) => middle(f)[2] > 5385) && glazing.some((f) => middle(f)[0] > -8150 && middle(f)[2] < 5300))
})

test('the east building and the pads keep their colours, roofs and shop sides', async (t) => {
  const { draw, is, plazaTop } = await load(t)
  const middle = (f) => [0, 1, 2].map((k) => (f.corners[0][k] + f.corners[1][k] + f.corners[2][k]) / 3)
  const height = (f) => Math.max(...f.corners.map((v) => v[1])) - Math.min(...f.corners.map((v) => v[1]))
  // East building: shop glazing to Sloat and the car park, none to Everglade or Ocean.
  const east = draw('0000203').faces.filter((f) => is(f, 0x2c393f) && height(f) > 2.1)
  assert.ok(east.length > 40)
  for (const f of east) assert.ok(middle(f)[2] < 5292 || middle(f)[0] < -8027)
  // Bank: the blue pyramid stands over the east half, and the white portal faces Sloat.
  const bank = draw('0010487')
  const pyramid = bank.faces.filter((f) => is(f, 0x5b86b8))
  assert.equal(pyramid.length, 4)
  const apex = Math.max(...pyramid.flatMap((f) => f.corners.map((v) => v[1])))
  assert.ok(apex > plazaTop('0010487') + 4 && pyramid.every((f) => middle(f)[0] > -8116))
  const portal = bank.batch.instances.get('box:matte')
  assert.ok(portal.matrices.some((_, k) => k % 16 === 14 && portal.matrices[k] < 5267 && portal.matrices[k - 1] < 39))
  // Dark pad: a brown hip over the main room, glazing to Sloat.
  const dark = draw('0008506')
  const slopes = dark.faces.filter((f) => is(f, 0x6a4e3e))
  assert.equal(slopes.length, 6)
  assert.ok(Math.max(...slopes.flatMap((f) => f.corners.map((v) => v[1]))) > plazaTop('0008506') + 2)
  assert.ok(dark.faces.some((f) => is(f, 0x1b2328) && middle(f)[2] < 5250))
  // Corner pad: shop windows on the Sloat side only.
  const corner = draw('0010017').faces.filter((f) => is(f, 0x2c393f) && height(f) > 2.1)
  assert.ok(corner.length >= 6 && corner.every((f) => middle(f)[2] < 5257))
})
