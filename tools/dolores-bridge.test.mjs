import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))
const dx = 1 / Math.hypot(1, 0.083)
const dz = dx * 0.083
const point = (u, v) => [-2214.2 + dx * u - dz * v, 3280.98 + dz * u + dx * v]

async function setup(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { doloresBridge, doloresDeck, gradeDolores } = await server.ssrLoadModule('/src/doloresBridge.ts')
  const bytes = new Int16Array(new Uint8Array(readFileSync('public/world/relief.bin')).buffer)
  const terrain = new Elevation(read('index').grid, Float32Array.from(bytes, (v) => v / 100))
  const outside = [terrain.at(-2225, 3280), terrain.at(-2200, 3300), terrain.at(-2180, 3270)]
  gradeDolores(terrain)
  assert.deepEqual([terrain.at(-2225, 3280), terrain.at(-2200, 3300), terrain.at(-2180, 3270)], outside)
  await R.init()
  const player = new Walker(terrain)
  t.after(() => player.world.free())
  const b = new Batch(terrain, {})
  const colliders = doloresBridge(b, player)
  player.at = (x, z, h) => doloresDeck(x, z, h, terrain) ?? terrain.at(x, z)
  player.world.step()
  return { terrain, player, b, colliders, doloresDeck, doloresBridge, Batch }
}

test('Dolores Park has one crowned span, a peaked safety screen and clearance over both J tracks', async (t) => {
  const { terrain, b, player, colliders, doloresDeck, doloresBridge, Batch } = await setup(t)
  assert.equal(doloresDeck(...point(-6, 0)), undefined)
  assert.equal(doloresDeck(...point(15, 2.5)), undefined)
  assert.equal(doloresDeck(...point(15, 0), 32.85), undefined)
  for (const [u, expected] of [[-4, 40.39], [1, 38.06], [7, 38.46], [15, 38.83], [24, 38.48], [31, 38]]) {
    const [x, z] = point(u, 0.65)
    assert.ok(Math.abs(doloresDeck(x, z) - expected) < 0.055)
    const hit = player.world.castRay(new R.Ray({ x, y: expected + 1, z }, { x: 0, y: -1, z: 0 }), 2, true)
    assert.ok(hit && Math.abs(hit.timeOfImpact - 1) < 0.055, 'deck at ' + u)
  }
  const mesh = b.surfaces.get('chainLink')
  assert.ok(Math.abs(Math.max(...mesh.xyz.filter((v, i) => i % 3 === 1)) - 43.33) < 0.04)
  for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
  const far = new Batch(terrain, {})
  assert.deepEqual(doloresBridge(far), [])
  assert.ok(!far.surfaces.has('chainLink'))
  const arch = new Mesh(b.surfaces.get('flat').geometry(), new MeshBasicMaterial({ side: DoubleSide }))
  let tracks = 0
  for (const [kind, , path, id] of read('railways').paths) {
    if (kind !== 'metro' || ![1160966640, 1160966641].includes(id)) continue
    tracks++
    for (const z of [3281, 3282, 3283]) {
      const j = path.findIndex(([, p], i) => i > 0 && (p - z) * (path[i - 1][1] - z) <= 0)
      assert.ok(j > 0)
      const [x0, z0] = path[j - 1], [x1, z1] = path[j]
      for (const edge of [-1.16, 0, 1.16]) {
        const x = x0 + (x1 - x0) * (z - z0) / (z1 - z0) + edge
        const y = terrain.at(x, z)
        const [soffit] = new Raycaster(new Vector3(x, y, z), new Vector3(0, 1, 0)).intersectObject(arch)
        assert.ok(soffit && soffit.distance > 5.3, 'track ' + id + ' at ' + [x, z, soffit?.distance])
      }
    }
  }
  assert.equal(tracks, 2)
  assert.equal(colliders.length, player.world.colliders.len() - 1)
  for (const collider of colliders) player.world.removeCollider(collider, true)
  assert.equal(player.world.colliders.len(), 1)
})

test('Both stair approaches lead across the bridge and both tracks remain open underneath', async (t) => {
  const { terrain, player } = await setup(t)
  const pts = [], faces = []
  for (let j = 0; j <= 8; j++) {
    for (let i = 0; i <= 12; i++) {
      const x = -2230 + 5 * i, z = 3260 + 5 * j
      const k = pts.length / 3
      pts.push(x, terrain.at(x, z), z)
      if (i && j) faces.push(k - 14, k - 1, k - 13, k - 13, k - 1, k)
    }
  }
  player.world.createCollider(R.ColliderDesc.trimesh(new Float32Array(pts), new Uint32Array(faces), R.TriMeshFlags.FIX_INTERNAL_EDGES))
  function walk(u, v, along, across, n) {
    player.spawn(...point(u, v))
    for (let i = 0; i < n; i++) player.tick(dx * along - dz * across, dz * along + dx * across, 3)
    const x = player.position.x + 2214.2, z = player.position.z - 3280.98
    return [x * dx + z * dz, z * dx - x * dz, player.position.y]
  }
  for (const s of [-1, 1]) {
    const east = walk(-8, s * 0.87, 1, 0, 930)
    const west = walk(37, s * 0.87, -1, 0, 935)
    assert.ok(east[0] > 36 && Math.abs(east[1] - s * 0.87) < 0.25, 'into park ' + east)
    assert.ok(west[0] < -7 && Math.abs(west[1] - s * 0.87) < 0.25, 'to Church ' + west)
    for (const u of [-5.25, -4.95, -4.65]) {
      const [x, z] = point(u, s * 14.9)
      assert.ok(player.at(x, z) >= terrain.at(x, z), 'spawn at sidewalk transition')
    }
    const sidewalk = walk(-4.95, -9 * s, 0, s, 375)
    assert.ok(s * sidewalk[1] > 8.8 && Math.abs(sidewalk[0] + 4.95) < 0.2, 'past stairs ' + sidewalk)
    const edge = walk(15, 0, 0, s, 70)
    assert.ok(Math.abs(edge[1] - s * 1.19) < 0.04, 'parapet ' + edge)
    for (const u of [12.67, 17.22]) {
      const under = walk(u, -7 * s, 0, s, 300)
      assert.ok(s * under[1] > 6.8 && under[2] < 34, 'under span ' + under)
    }
  }
})
