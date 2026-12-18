import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, readdirSync } from 'node:fs'
import { screen } from './quality.mjs'
import sharp from 'sharp'
const folder = 'public/world/'
const read = (name) => JSON.parse(readFileSync(folder + name + '.json'))
test('quality filter distinguishes crisp facade detail from sky, trees, flat surfaces and insufficient sampling', () => {
  const rgb = Buffer.alloc(120 * 100 * 3)
  const paint = (f) => {
    for (let y = 0; y < 100; y++) for (let x = 0; x < 120; x++) rgb.set(f(x, y), (y * 120 + x) * 3)
  }
  paint((x, y) => (x % 12 < 8 && y % 17 < 12 ? [50, 55, 62] : [178, 171, 160]))
  assert.equal(screen(rgb, 120, 100, 20).accepted, true)
  assert.ok(screen(rgb, 120, 100, 6).reasons.includes('resolution'))
  paint(() => [55, 92, 41])
  assert.ok(screen(rgb, 120, 100, 16).reasons.includes('occlusion'))
  paint(() => [110, 170, 235])
  assert.ok(screen(rgb, 120, 100, 16).reasons.includes('sky'))
  paint(() => [131, 131, 131])
  assert.ok(screen(rgb, 120, 100, 16).reasons.includes('low detail'))
  paint(() => [248, 251, 254])
  assert.ok(screen(rgb, 120, 100, 16).reasons.includes('exposure'))
})
test('leaning window frames in either direction fail even with crisp local edges', () => {
  for (const slope of [-0.14, -0.08, 0, 0.08, 0.14]) {
    const w = 120,
      h = 100,
      rgb = Buffer.alloc(w * h * 3)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = 3 * (y * w + x)
        rgb.fill((x + w + Math.round(y * slope)) % 12 < 8 && y % 17 < 12 ? 50 : 178, i, i + 3)
      }
    const check = screen(rgb, w, h, 20)
    assert.equal(check.reasons.includes('tilted facade'), slope !== 0)
  }
})
test('reviewed frontage matches the terrain block including both panels and a continuous garage', async () => {
  const pack = JSON.parse(readFileSync('public/facades/reviewed/reviewed.json'))
  const faces = pack.catalog['-21_4']
  const { p } = read('-21_4').b.find((b) => b.id === '0027417')
  for (const i of [2, 4]) {
    const key = '0027417-' + i,
      face = faces[key]
    assert.deepEqual(face.a, p[i])
    assert.deepEqual(face.b, p[i + 1])
    assert.equal(face.reviewed, true)
    assert.equal(face.license, 'CC-BY-SA-4.0')
    const { width, height } = await sharp('public/facades/reviewed/' + key + '.webp').metadata()
    assert.deepEqual([width, height], [face.w, face.h])
  }
  assert.equal(faces['0027417-2'].photo, faces['0027417-4'].photo)
  assert.equal(faces['0027417-2'].ground.endEdge, 4)
  const garage = await sharp('public/facades/reviewed/0027417-2-ground.webp').metadata()
  assert.ok(garage.width > garage.height * 2)
})
test('city relief, streamed blocks and facade credits agree', async () => {
  const info = read('index'),
    { catalog, summary } = read('photos')
  const names = new Set(readdirSync(folder))
  assert.equal(readFileSync(folder + 'relief.bin').byteLength, info.grid[2] * info.grid[3] * 2)
  assert.ok(info.tiles.length > 1900)
  assert.ok(info.tiles.every((k) => names.has(k + '.json')))
  const files = new Set(readdirSync(folder + 'photos'))
  let total = 0
  for (const [tile, faces] of Object.entries(catalog)) {
    assert.ok(info.tiles.includes(tile))
    const block = read(tile)
    for (const [key, face] of Object.entries(faces)) {
      const [id, i] = key.split('-')
      const lot = block.b.find((item) => item.id === id)
      assert.ok(lot)
      assert.deepEqual(lot.p[+i], face.a)
      assert.deepEqual(lot.p[(+i + 1) % lot.p.length], face.b)
      assert.ok(face.score >= 84 && face.roof > face.bottom)
      assert.equal(face.license, 'CC-BY-SA-4.0')
      assert.ok(face.by && face.profile.includes('mapillary.com/app/user/') && face.source.endsWith(face.photo))
      assert.ok(files.delete(key + '.webp'))
      const meta = await sharp(folder + 'photos/' + key + '.webp').metadata()
      assert.equal(meta.width, face.w)
      assert.equal(meta.height, face.h)
      total++
    }
  }
  assert.doesNotMatch(JSON.stringify(catalog), /access_token|api_key|fbcdn|\.cache/i)
  assert.equal(files.size, 0)
  assert.equal(total, summary.accepted)
  assert.ok(total > 0 && summary.total >= total)
})

test('every streamed footprint has a unique key for wall textures and walk links', () => {
  const ids = new Set()
  for (const tile of read('index').tiles) {
    for (const { id } of read(tile).b) {
      assert.match(id, /^\d{7}$/)
      assert.ok(!ids.has(id), 'Duplicate footprint ' + id + ' in ' + tile)
      ids.add(id)
    }
  }
})

test('overview instances and named map streets agree with the detail tiles', () => {
  const info = read('index')
  const data = new Uint16Array(new Uint8Array(readFileSync(folder + 'skyline.bin')).buffer)
  assert.equal(data[0], 1)
  assert.equal(data[1], info.tiles.length + 1)
  const first = 2 + data[1]
  let count = 0
  for (const [i, key] of info.tiles.entries()) {
    const length = read(key).b.length
    assert.equal(data[i + 2], length)
    count += length
  }
  assert.equal(count, info.counts.b)
  assert.equal(data.length, first + (count + data[first - 1]) * 7)
  assert.equal(readFileSync(folder + 'land.bin').length, info.grid[2] * info.grid[3])
  const atlas = JSON.parse(readFileSync('public/transit/map.json'))
  assert.equal(atlas.names.length, atlas.streets.length)
  for (const name of ['California St', 'Powell St', '3rd St', '3rd Ave']) assert.ok(atlas.names.includes(name))
})
