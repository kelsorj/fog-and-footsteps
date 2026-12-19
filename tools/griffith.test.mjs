import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const { griffith, omit } = read('open-spaces')

test('Alice Griffith keeps the courts open and the panel banks on the three taller wings', () => {
  const { lots, courts } = griffith
  assert.equal(lots.length, 8)
  assert.equal(new Set(lots.map((b) => b.id)).size, lots.length)
  assert.equal(courts.length, 3)
  assert.equal(lots.filter((b) => b.panels).length, 3)
  assert.equal(lots.filter((b) => b.upper).length, 1)
  for (const { p, panels, top } of lots) {
    assert.ok(p.length >= 4 && top > 8)
    const area = p.reduce((sum, [x, z], i) => {
      const [u, v] = p[(i + 1) % p.length]
      return sum + x * v - z * u
    }, 0)
    assert.ok(area < 0, 'clockwise exterior walls')
    if (!panels) continue
    assert.ok(top > 22 && panels.length >= 10)
    for (const [x, z] of panels) {
      for (const u of [-4.77, 4.77]) for (const v of [-1.96, 1.96]) {
        const a = x + (u - v) * Math.SQRT1_2
        const b = z + (u + v) * Math.SQRT1_2
        let inside = false
        p.forEach(([sx, sz], i) => {
          const [tx, tz] = p[(i + 1) % p.length]
          if ((sz > b) !== (tz > b) && a < sx + (b - sz) * (tx - sx) / (tz - sz)) inside = !inside
        })
        assert.ok(inside)
      }
    }
  }
})

test('The cleared site has no old collision solids or skyline roofs', () => {
  const rows = JSON.parse(readFileSync('docs/aerial-checks.json')).entries
    .filter((e) => e.recheck?.revision === 'alice-griffith')
  const removed = new Set(rows.map((e) => e.id))
  assert.equal(removed.size, 129)
  assert.equal(griffith.pads.length, 77)
  for (const { id, model, recheck } of rows) {
    assert.ok(omit.includes(id))
    assert.notEqual(model, recheck.model)
  }
  const file = readFileSync('public/world/skyline.bin')
  const sky = new Uint16Array(file.buffer, file.byteOffset, file.length / 2)
  let offset = sky[1] + 2
  read('index').tiles.forEach((tile, i) => {
    const [x, z] = tile.split('_').map(Number)
    if (x >= 1 && x <= 3 && z >= 32 && z <= 33) {
      read(tile).b.forEach(({ id }, j) => {
        if (removed.delete(id)) assert.equal(sky[offset + 7 * j + 4], 0, id)
      })
    }
    offset += 7 * sky[i + 2]
  })
  assert.equal(removed.size, 0)
})
