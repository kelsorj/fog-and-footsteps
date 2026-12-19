import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { paintDriveways, pavingTiles } from '../src/curbOpenings.ts'

const pair = (x, z) => ((z + 2500) << 16) | (x + 2500)
const entry = [0x53465031, 65536, pair(0, 0), pair(500, 0), pair(510, 600), pair(-10, 600)]
function render(words, near = true) {
  const trace = []
  const g = Object.fromEntries(
    ['save', 'restore', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'fill', 'stroke'].map((method) => [
      method,
      (...args) => trace.push([method, ...args]),
    ]),
  )
  paintDriveways(g, 0, 0, words, near)
  return trace
}

test('aprons retain the outline at distance and add slab joints up close', () => {
  const words = pavingTiles(new Uint32Array(entry)).get('0_0')
  const outline = [
    ['save'],
    ['beginPath'],
    ['moveTo', 0, 0],
    ['lineTo', 5, 0],
    ['lineTo', 5.1, 6],
    ['lineTo', -0.1, 6],
    ['closePath'],
    ['fill'],
  ]
  assert.deepEqual(render(words, false), [...outline, ['restore']])
  const close = render(words)
  assert.deepEqual(close.slice(0, 8), outline)
  assert.deepEqual(
    close.slice(8, 12).map((p) => p[2]),
    [2, 2, 4, 4],
  )
  assert.deepEqual(close.slice(-4), [['moveTo', 2.5, 0], ['lineTo', 2.5, 6], ['stroke'], ['restore']])
})

test('damaged or absent paving leaves the regular ground surface alone', () => {
  for (const raw of [[], entry.slice(0, -1), [0x53464331, ...entry.slice(1)], [...entry, ...entry]]) {
    const tiles = pavingTiles(new Uint32Array(raw))
    assert.equal(tiles.size, 0)
    assert.deepEqual(render(tiles.get('0_0')), [])
  }
  assert.deepEqual(render(new Uint32Array([0xffffffff, ...entry.slice(3)])), [['save'], ['restore']])
})

function verifyPaving(layer, report, minimum) {
  const buf = readFileSync('public/world/' + layer + '.bin')
  const tiles = pavingTiles(new Uint32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4))
  const stats = JSON.parse(readFileSync('docs/' + report + '.json'))
  const known = new Set(JSON.parse(readFileSync('public/world/index.json')).tiles)
  const paths = new Map()
  assert.equal(tiles.size, stats.tiles)
  for (const [key, words] of tiles) {
    assert.ok(known.has(key))
    const [x, z] = key.split('_').map(Number)
    for (let i = 0; i < words.length; i += 4) {
      const poly = Array.from(words.subarray(i, i + 4), (w) => [
        (w & 65535) - 2500 + x * 25000,
        (w >>> 16) - 2500 + z * 25000,
      ])
      const id = poly.flat().join(',')
      if (!paths.has(id)) paths.set(id, new Set())
      assert.ok(!paths.get(id).has(key))
      paths.get(id).add(key)
    }
  }
  assert.equal(paths.size, stats.paved)
  assert.ok(stats.paved > minimum && stats.paved <= stats.projected && stats.projected <= (stats.plans ?? stats.matches))
  for (const [id, cells] of paths) {
    const vs = id.split(',').map(Number)
    const xs = vs.filter((_, j) => j % 2 === 0),
      zs = vs.filter((_, j) => j % 2)
    const expected = new Set()
    for (let x = Math.floor((Math.min(...xs) - 10) / 25000); x * 25000 <= Math.max(...xs) + 10; x++)
      for (let z = Math.floor((Math.min(...zs) - 10) / 25000); z * 25000 <= Math.max(...zs) + 10; z++) {
        const key = x + '_' + z
        if (known.has(key)) expected.add(key)
      }
    assert.deepEqual(cells, expected)
  }
}

test('published paving repeats exactly across every intersected tile', () => {
  verifyPaving('driveway-paving', 'driveway-paving', 17000)
})

test('setback garage paving repeats exactly across every intersected tile', () => {
  verifyPaving('bay-paving', 'bay-survey', 1000)
})

test('angled garage paving repeats exactly across every intersected tile', () => {
  verifyPaving('angled-paving', 'angled-drives', 500)
})
