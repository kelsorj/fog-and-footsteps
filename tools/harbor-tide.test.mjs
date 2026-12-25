import assert from 'node:assert/strict'
import { test, after } from 'node:test'
import { createServer } from 'vite'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => server.close())
const { HarborTide, renderedTide } = await server.ssrLoadModule('/src/harborTide.ts')
const { Batch } = await server.ssrLoadModule('/src/geometry.ts')
const { harborDeck, harborPier } = await server.ssrLoadModule('/src/missionHarbor.ts')
const close = (x, y) => assert.ok(Math.abs(x - y) < 0.001, x + ' vs ' + y)
const heights = [0, 1.24, -0.45, 3.9, -3.9, 0.25, 0]

test('the visual range clears fixed landings and the seabed, with finite fallback', () => {
  for (const n of [NaN, Infinity, -Infinity, undefined]) assert.equal(renderedTide(n), 0)
  for (const n of heights) {
    const level = renderedTide(n)
    assert.ok(level > -0.6 && level < 1.64)
    if (n >= -0.5 && n <= 1.4) assert.equal(n, level)
  }
})

test('new and removed floating groups follow the current tide without accumulating drift', () => {
  const t = new HarborTide()
  t.set(1.24)
  const home = new T.Group()
  home.position.y = 1.05
  const release = t.float(home)
  close(home.position.y, 2.29)
  for (const h of heights) close(t.set(h) + 1.05, home.position.y)
  release()
  t.set(1)
  close(home.position.y, 1.05)
})

test('all three Mission Creek gangways meet both the fixed bank and the moving collider', async () => {
  await R.init()
  const world = new R.World({ x: 0, y: -9.81, z: 0 })
  const floors = []
  const player = {
    box(x, y, z, w, h, d, q) {
      const shape = R.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, y, z)
      if (typeof q !== 'number') shape.setRotation(q)
      const collider = world.createCollider(shape)
      floors.push(collider)
      return collider
    },
  }
  const tide = new HarborTide()
  const ground = { at: () => 3.05 }
  const scene = new T.Scene()
  const batch = new Batch(ground, { matte: new T.MeshBasicMaterial() })
  harborPier(batch, player, tide, scene)
  const point = (u, v) => [800 + 0.81730041 * u + 0.5762118 * v, 2379 - 0.5762118 * u + 0.81730041 * v]
  for (const h of heights) {
    const y = tide.set(h)
    close(floors[0].translation().y + 0.12, 1.05 + y)
    for (const [i, [u, end]] of [
      [-84, 14],
      [25, 19],
      [119, 25],
    ].entries()) {
      const collider = floors[i + 1]
      const normal = new T.Vector3(0, 1, 0).applyQuaternion(collider.rotation())
      for (const v of [2.4, (2.4 + end) / 2, end]) {
        const [x, z] = point(u, v)
        const base = harborDeck(x, z, ground)
        const expected = harborDeck(x, z, ground, y)
        const visual = new T.Vector3(x, base, z).applyMatrix4(scene.children[i].matrix)
        close(visual.y, expected)
        close(new T.Vector3(x, expected, z).sub(collider.translation()).dot(normal), 0.1)
      }
    }
  }
  world.free()
})

test('the sea retains the horizon but uses short triangles over all playable harbor tiles', async () => {
  const { waterGeometry } = await server.ssrLoadModule('/src/bay.ts')
  const sea = waterGeometry()
  const positions = sea.getAttribute('position')
  for (const axis of ['getX', 'getY']) {
    const values = Array.from({ length: positions.count }, (_, i) => positions[axis](i))
    const coords = [...new Set(values)].sort((x, y) => x - y)
    assert.equal(coords[0], -60000)
    assert.equal(coords.at(-1), 60000)
    for (let i = 1; i < coords.length; i++) {
      if (coords[i] >= -10000 && coords[i - 1] <= 10000)
        assert.ok(coords[i] - coords[i - 1] <= 600)
    }
  }
  assert.ok(sea.index.count <= 3200 * 3)
  sea.dispose()
})
