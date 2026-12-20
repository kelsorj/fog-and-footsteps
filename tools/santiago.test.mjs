import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const canopies = new Map([
  ['0159212', 118.96],
  ['0160387', 119.66],
  ['0159453', 118.51],
])
const houses = ['0037965', '0046588']

test('Santiago and 19th use the surveyed roofs, separate pump islands and recessed garage', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { santiagoBuilding } = await server.ssrLoadModule('/src/santiago.ts')
    const { grid } = JSON.parse(readFileSync('public/world/index.json'))
    const data = new Uint8Array(readFileSync('public/world/relief.bin'))
    const terrain = new Elevation(grid, Float32Array.from(new Int16Array(data.buffer), (x) => x / 100))
    const lots = JSON.parse(readFileSync('public/world/-27_17.json')).b
    for (const near of [true, false]) {
      const batch = new Batch(terrain, {})
      const colliders = []
      for (const id of [...canopies.keys(), ...houses]) {
        const lot = lots.find((b) => b.id === id)
        const original = structuredClone(lot)
        const parts = santiagoBuilding(batch, lot, near)
        assert.ok(parts && parts.length >= 3, id)
        assert.deepEqual(lot, original)
        assert.equal(santiagoBuilding(batch, { ...lot, p: lot.p.slice(1) }, near), undefined)
        assert.equal(santiagoBuilding(batch, { ...lot, id: '0000000' }, near), undefined)
        if (canopies.has(id)) {
          assert.equal(parts[0].top, canopies.get(id))
          assert.ok(parts[0].base > lot.base + 3)
        } else {
          assert.equal(parts[0].top, lot.base + (id === '0037965' ? 6.74 : 6.63))
          assert.ok(parts[0].base > lot.base + 2)
        }
        for (const part of parts) {
          assert.ok(part.p.flat().every(Number.isFinite) && part.top > part.base)
          colliders.push(part)
        }
      }
      for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
      for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
      const blocked = ([x, , z]) => {
        const y = terrain.at(x, z) + 1.4
        return colliders.some((a) => a.base <= y && y <= a.top && contains(a.p, x, z))
      }
      const w = new Wall(batch, -6660, 4245, -6650, 4246.05)
      for (const u of [4.5, 10.5, 17.7, 24]) {
        for (let v = 4; v < 24; v += 0.1) assert.ok(!blocked(w.pt(u, 0, v)), 'lane at ' + u)
      }
      for (const [u, v] of [[7, 15.52], [14, 13.32], [21.5, 17.38], [25.46, 2.1]]) {
        assert.ok(blocked(w.pt(u, 0, v)), 'missing island or sign support')
      }
      const { p } = lots.find((b) => b.id === '0046588')
      const garage = new Wall(batch, ...p[0], ...p[3])
      assert.equal(blocked(garage.pt(garage.len / 2, 0, -1)), false)
      assert.equal(blocked(garage.pt(garage.len / 2, 0, -2)), true)
    }
  } finally {
    await server.close()
  }
})

test('The five Santiago tour stops have separate comparisons and post-change renders', () => {
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  for (const id of [...canopies.keys(), ...houses]) {
    const views = entries.filter((e) => e.id === id && e.recheck?.revision === 'santiago-1')
    assert.deepEqual(views.map((e) => e.angle).sort(), id === '0160387' ? [0, 2, 3] : [0, 1, 2, 3])
    assert.ok(views.every((e) => e.recheck.note.trim() && e.recheck.model !== e.model))
  }
})

test('Every Santiago assignment has street evidence or a roof comparison for the same site', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const blocks = segments.filter((s) => s[1] === 'SANTIAGO ST' && s[10].length)
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const compared = new Set([...entries, ...roofs]
    .filter((e) => e.finding !== 'obscured' && e.note?.trim() && e.photo && e.model)
    .map((e) => e.segment + '/' + e.id))
  const sites = blocks.flatMap((s) => s[10].map(([id]) => s[0] + '/' + id))
  assert.equal(blocks.length, 33)
  assert.equal(sites.length, 297)
  assert.deepEqual(sites.filter((site) => !compared.has(site)), [])
})

const sunset = [
  '0138069', '0135886', '0139852', '0127509', '0150314', '0150419',
  '0148012', '0148991', '0149325', '0146055', '0013892',
]

test('Western Santiago houses retain the original lots and keep steps and fences in the yards', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch } = await server.ssrLoadModule('/src/geometry.ts')
    const { santiagoBuilding } = await server.ssrLoadModule('/src/santiago.ts')
    const { santiagoTree } = await server.ssrLoadModule('/src/santiagoHouses.ts')
    const lots = ['-38_15', '-30_16'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
    for (const id of sunset) {
      const lot = lots.find((b) => b.id === id)
      const orig = structuredClone(lot)
      const batch = new Batch({ at: () => lot.base }, {})
      const far = santiagoBuilding(batch, lot, false)
      const parts = santiagoBuilding(batch, lot, true)
      assert.deepEqual(parts, far, id)
      assert.deepEqual(lot, orig)
      assert.ok(parts?.length, id)
      assert.equal(santiagoBuilding(batch, { ...lot, p: lot.p.slice(1) }, true), undefined)
      const moved = structuredClone(lot)
      moved.p[0][0] += 1
      assert.equal(santiagoBuilding(batch, moved, true), undefined)
      for (const { p, top, base } of parts) {
        assert.ok(p.flat().every(Number.isFinite) && top > base, id)
        for (const [x, z] of p) {
          const road = 3965.84 + (x + 9253.76) * 9.76 / 94.17
          const avenue = -7466.99 - (z - 4151.07) * 21.22 / 205.75
          if (id === '0013892') assert.ok(x < avenue - 5.5, id)
          else assert.ok(Math.abs(z - road) > 4.5, id)
        }
      }
      for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
      for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
      if (id === '0013892') assert.equal(Math.max(...parts.map((a) => a.top)), 93.4)
      if (id === '0150419') assert.equal(parts[1].top, lot.base + 5.91 + 2.93)
      if (id === '0127509') assert.ok(parts.some((a) => a.top < lot.base + 1))
    }
    assert.equal(santiagoTree('-30_16', -7471.9, 4131.8), false)
    assert.equal(santiagoTree('-38_15', -9309.3, 3951.8), false)
    assert.equal(santiagoTree('-38_15', -9309.3, 3951.7), true)
  } finally {
    await server.close()
  }
})

test('All eleven houses have four recorded follow-up comparisons including obstructed angles', () => {
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  for (const id of sunset) {
    const views = entries.filter((e) => e.id === id && (e.recheck?.previous ?? e.recheck)?.revision === 'santiago-2')
    assert.deepEqual(views.map((e) => e.angle).sort(), [0, 1, 2, 3], id)
    assert.ok(views.every((e) => e.recheck.note.trim() && e.recheck.model !== e.model))
    assert.ok(views.some((e) => e.finding !== 'obscured' && e.recheck.revision === 'santiago-3' && e.recheck.model !== e.recheck.previous.model))
  }
})

test('Santiago garage cuts meet the curb and all five stair routes work in both directions', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { santiagoBuilding } = await server.ssrLoadModule('/src/santiago.ts')
  const { santiagoDrives, santiagoStairs } = await server.ssrLoadModule('/src/santiagoHouses.ts')
  const read = (key) => JSON.parse(readFileSync('public/world/' + key + '.json'))
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(raw.buffer), x => x / 100))
  const batch = new Batch(terrain, {})
  await R.init()
  const walker = new Walker(terrain), colliders = []
  t.after(() => walker.world.free())
  const lots = [...read('-38_15').b, ...read('-30_16').b].filter(b => sunset.includes(b.id))
  for (const [x, z] of [[-9300, 3960], [-7475, 4135]]) {
    const g = new PlaneGeometry(120, 120, 24, 24).rotateX(-Math.PI / 2).translate(x, 0, z)
    const p = g.attributes.position
    for (let j = 0; j < p.count; j++) p.setY(j, terrain.at(p.getX(j), p.getZ(j)))
    walker.ground(new Mesh(g))
  }
  for (const lot of lots) {
    const cuts = []
    santiagoDrives([lot], undefined, (a, b, r) => cuts.push([a, b, r]))
    assert.equal(cuts.length, lot.id === '0127509' ? 0 : 1, lot.id)
    for (const [start, end, r] of cuts) {
      const curb = ([x, z]) => lot.id === '0013892'
        ? Math.abs(x + 7466.99 + (z - 4151.07) * 21.22 / 205.75) - 5.5
        : Math.abs(z - 3965.84 - (x + 9253.76) * 9.76 / 94.17) - 4.5
      assert.ok(curb(start) > 0 && curb(end) < 0 && r >= 1.36, lot.id)
    }
    const access = santiagoStairs(lot.id) ? { walker, colliders } : undefined
    for (const part of santiagoBuilding(batch, lot, true, access)) walker.wall(part.p, part.base, part.top)
  }
  // Walk to the door via the bend on each of the mirrored stairways.
  for (const [id, edge, offset, turn, door] of [
    ['0148012', 3, 6.93, 0, 0.55], ['0148991', 2, 6.65, 0, 2.09],
    ['0149325', 3, 7.01, -2.88, 0.57], ['0146055', 6, -0.44, 2.88, 0.57],
    ['0013892', 8, 1.16, 0, -1.79],
  ]) {
    const { p } = lots.find(b => b.id === id)
    const w = new Wall(batch, ...p[edge], ...p[(edge + 1) % p.length])
    const path = [[offset, 7]]
    if (turn) path.push([offset, 1.86], [offset + turn, 1.86])
    path.push([offset + turn, door])
    const [x, , z] = w.pt(offset, 0, 7)
    walker.spawn(x, z)
    const initial = walker.position.y
    function reach([u, v]) {
      const [x, , z] = w.pt(u, 0, v)
      for (let j = 0; j < 360; j++) {
        const a = x - walker.position.x, b = z - walker.position.z, d = Math.hypot(a, b)
        if (d < 0.03) break
        walker.tick(a / d, b / d, Math.min(3, 8 * d))
      }
      for (let j = 0; j < 20; j++) walker.tick(0, 0, 0)
      assert.ok(Math.hypot(x - walker.position.x, z - walker.position.z) < 0.1, [id, u, v])
    }
    path.slice(1).forEach(reach)
    assert.ok(walker.position.y - initial > 2.3, id)
    path.reverse().slice(1).forEach(reach)
    assert.ok(Math.abs(walker.position.y - initial) < 0.05, id)
  }
})
