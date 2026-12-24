import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { StreetDetail } from '../src/streetDetail.ts'
import { curbMesh, sidewalkStreet } from '../src/curbs.ts'

const read = (key) => JSON.parse(readFileSync('public/world/' + key + '.json'))
const streets = new StreetDetail(read('street-detail'), {})
const traffic = new Set(read('car-roads').map(([id]) => id))

for (const [name, id, span, x, z] of [
  ['Auburn', 2545000, 3.66, -218.15, -450],
  ['Salmon', 11324000, 3.2, -221.43, -550],
  ['Himmelmann', 6932000, 2.29, -244.31, -550],
]) {
  test(name + ' keeps both curbs and excludes simulated through traffic', () => {
    const key = '-1_' + Math.floor(z / 250)
    const original = read(key).r.filter(([street]) => street === name)
    const [lane] = streets.routes(key, original)
    assert.equal(lane[1], span)
    assert.deepEqual(lane[2].map(p => p[1]), original[0][2].map(p => p[1]))
    assert.ok(sidewalkStreet(name, span))
    assert.ok(!traffic.has(id))
    const mesh = curbMesh(-250, Math.floor(z / 250) * 250, [lane], undefined, () => {}, () => 0)
    const edge = [...mesh.gutter].filter(i => mesh.positions[i * 3 + 2] === z).map(i => mesh.positions[i * 3])
    assert.ok(Math.abs(Math.min(...edge) - (x - span / 2)) < 0.03)
    assert.ok(Math.abs(Math.max(...edge) - (x + span / 2)) < 0.03)
    const unrelated = [name, 9, [[0, 0], [0, 100]]]
    assert.deepEqual(streets.routes('x', [unrelated]), [unrelated])
  })
}
