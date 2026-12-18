import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import { projectPhoto } from '../src/projection.ts'
import { imagery } from '../server/imagery.mjs'

const json = (path) => JSON.parse(readFileSync('public/' + path + '.json'))
test('reconstructed camera uses right, down and forward axes in preference to raw heading', () => {
  const pose = { x: 1, y: 1, z: 1, heading: 0, frame: [0, 0, 1, 0, -1, 0, 1, 0, 0] }
  assert.deepEqual(projectPhoto(pose, 2, 1, 1), [0.5, 0.5])
  assert.deepEqual(projectPhoto(pose, 2, 2, 1), [0.5, 0.75])
  assert.deepEqual(projectPhoto(pose, 2, 1, 2), [0.625, 0.5])
})
test('photo relay stays local and rejects unknown paths without requesting a photo', async () => {
  const request = async (path, overrides = {}, enabled = true) => {
    let code, data
    await imagery(enabled)(
      {
        method: 'GET',
        url: '/api/facades/' + path,
        headers: { 'x-photo-map': '1', 'sec-fetch-site': 'same-origin' },
        socket: { remoteAddress: '127.0.0.1' },
        ...overrides,
      },
      { writeHead: (c) => (code = c), end: (d) => (data = JSON.parse(d)) },
      () => assert.fail('unexpected route'),
    )
    return { code, data }
  }
  assert.deepEqual(await request('status', {}, false), { code: 200, data: { available: false } })
  assert.equal((await request('status', { headers: {} })).code, 403)
  assert.equal((await request('status', { method: 'POST' })).code, 403)
  assert.equal((await request('status', { socket: { remoteAddress: '192.0.2.4' } })).code, 403)
  assert.equal(
    (await request('status', { headers: { 'x-photo-map': '1', 'sec-fetch-site': 'cross-site' } })).code,
    403,
  )
  for (const input of ['../.env.local', '-12_13/123456789123456', '-12_13/0014810?url=other', '1_2/../3_4']) {
    assert.equal((await request(input)).code, 404)
  }
})
test('camera yaw, height, wrap and grade map to spherical coordinates', () => {
  const pose = { x: 0, y: 2, z: 0, heading: 80.96 }
  assert.deepEqual(projectPhoto(pose, 1, 2, 0), [0.5, 0.5])
  assert.deepEqual(projectPhoto(pose, 0, 2, 1), [0.75, 0.5])
  assert.equal(projectPhoto(pose, 1, 3, 0)[1], 0.75)
  assert.equal(projectPhoto({ ...pose, grade: [0.25, 0] }, 1, 2.25, 0)[1], 0.5)
  const left = projectPhoto(pose, -2, 2, -0.001)[0]
  const right = projectPhoto(pose, -2, 2, 0.001)[0]
  assert.ok(Math.abs(right - left - 1) < 0.001)
  assert.ok(Math.abs(projectPhoto({ ...pose, heading: 170.96 }, 0, 2, 1)[0] - 0.5) < 1e-9)
})
test('each packed texture fits its page, wall geometry and attributable source', async () => {
  for (const path of ['facades/', 'facades/tiles/-23_0/', 'facades/tiles/-12_13/']) {
    const manifest = json(path + 'manifest')
    const buildings =
      path === 'facades/'
        ? json('city/district').tiles.flatMap((t) => json('city/' + t.id).buildings)
        : manifest.buildings
    assert.ok(manifest.pages > 0)
    for (let page = 0; page < manifest.pages; page++) {
      const meta = await sharp('public/' + path + 'walls-' + page + '.jpg').metadata()
      assert.equal(meta.width, 2048)
      assert.equal(meta.height, 2048)
    }
    for (const [key, { page, a, b, uv, photo, pose, base, top }] of Object.entries(manifest.walls)) {
      const [id, edge] = key.split('-')
      const building = buildings.find((item) => item.id === id)
      assert.deepEqual(building.p[+edge], a)
      assert.deepEqual(building.p[(+edge + 1) % building.p.length], b)
      assert.equal(top, building.top)
      assert.ok(top > base && pose.heading >= 0 && pose.heading <= 360)
      assert.ok(page >= 0 && page < manifest.pages)
      assert.ok(uv.every((v) => v > 0 && v < 1) && uv[0] < uv[2] && uv[1] < uv[3])
      const source = manifest.photos[photo]
      assert.ok(source.by && source.source.includes(photo) && source.license === 'CC-BY-SA-4.0')
      if (source.profile) {
        assert.ok(source.profile.startsWith('https://www.mapillary.com/app/user/'))
        assert.equal(source.source, 'https://www.mapillary.com/app/?pKey=' + photo)
        if (pose.frame) assert.ok(pose.frame.length === 9 && pose.frame.every(Number.isFinite))
      }
    }
    assert.doesNotMatch(JSON.stringify(manifest), /access_token|api_key|fbcdn|\.cache/i)
  }
})
test('citywide candidate totals reconcile with tiles and the preview catalogue', () => {
  const { tiles, footprints, mapillaryBuildings, mapillaryWalls, panoramaxBuildings, panoramaxWalls } =
    json('facades/survey')
  const { buildings, photos } = json('facades/preview')
  const sum = (i) => tiles.reduce((n, t) => n + t[i], 0)
  assert.deepEqual(
    [sum(2), sum(3), sum(4), sum(5)],
    [footprints, mapillaryBuildings, mapillaryWalls, panoramaxBuildings],
  )
  assert.equal(buildings.length, panoramaxBuildings)
  const faces = buildings.flatMap((b) => Object.values(b.faces))
  assert.equal(faces.length, panoramaxWalls)
  assert.ok(faces.every((id) => photos[id].license === 'CC-BY-SA-4.0' && photos[id].by))
})

test('flat camera projections scale with image aspect and reject rays behind the camera', () => {
  const lens = { type: 'perspective', parameters: [0.5, 0, 0], aspect: 2 }
  const camera = { x: 0, y: 0, z: 0, heading: 0, frame: [0, 0, 1, 0, -1, 0, 1, 0, 0], lens }
  assert.deepEqual(projectPhoto(camera, 2, 0, 0), [0.5, 0.5])
  assert.deepEqual(projectPhoto(camera, 2, 0.5, 1), [0.75, 0.75])
  assert.ok(projectPhoto(camera, -2, 0, 0).every(Number.isNaN))
  lens.type = 'fisheye'
  assert.deepEqual(projectPhoto(camera, 2, 0, 2), [0.5 + Math.PI / 8, 0.5])
  lens.type = 'perspective'
  lens.parameters = [0.5, -1, 0]
  assert.ok(projectPhoto(camera, 2, 0, 2).every(Number.isNaN))
})
