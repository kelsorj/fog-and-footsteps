import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { StreetDetail } from '../src/streetDetail.ts'
import { curbMesh } from '../src/curbs.ts'

const read = file => JSON.parse(readFileSync('public/' + file + '.json'))
const atlas = read('transit/map')
const map = new StreetDetail(read('world/street-detail'), atlas)
const center = [1490.53, 1605.54]
const local = ([x, z]) => {
  const dx = x - center[0], dz = z - center[1]
  return [0.809 * dx - 0.588 * dz, 0.588 * dx + 0.809 * dz]
}
const rows = new Map(read('world/car-roads').map(row => [row[0], row]))

test('King through traffic stays on its side of the tracks and stops before the stripes', () => {
  for (const [incoming, outgoing, side] of [[7832101, 7831101, 1], [7831201, 7832201, -1]]) {
    const a = rows.get(incoming), b = rows.get(outgoing)
    assert.ok(a[2] < 0 && b[2] < 0)
    assert.deepEqual(a[6].nodes[1], center)
    assert.deepEqual(b[6].nodes[0], center)
    assert.ok(a[6].stop[1] >= 17.7)
    const lane = [...a[3].slice(-2), ...b[3].slice(0, 2)].map(local)
    for (const [, v] of lane) assert.ok(side * v > 9)
    assert.ok(Math.abs(lane[1][1] - lane[2][1]) < 2)
    assert.ok(side * (lane[3][0] - lane[0][0]) > 20)
    for (const tip of [a[3].at(-1), b[3][0]]) {
      assert.ok(atlas.streets.some((p, i) => atlas.names[i] === 'King St' &&
        [p[0], p.at(-1)].some(pt => String(pt) === String(tip))))
    }
  }
})

test('King curbs remain continuous across the tile boundary with room for the rail bed', () => {
  for (const key of ['5_6', '6_6']) {
    const { roads, details } = map.tile(key, read('world/' + key).r)
    for (const [name, , p] of roads) {
      if (name === 'King') assert.ok(!p.some(pt => String(pt) === String(center)))
    }
    const [x,z] = key.split('_').map(n => 250 * n)
    const { positions, gutter } = curbMesh(x,z,roads,details,()=>{},()=>0)
    const points = gutter.map(i => local([positions[i*3],positions[i*3+2]]))
    const outer = points.filter(([u,v]) => Math.abs(u) < 20 && v > 17 && v < 26)
    assert.ok(outer.length > 0)
    assert.ok(outer.every(([,v]) => v > 20.6 && v < 22.3))
    if (key === '6_6') {
      assert.ok(points.some(([u,v]) => u > 15.8 && u < 16.8 && v > 2 && v < 5))
    }
  }
  const crossings = map.marks.filter(([x,z,u,v]) =>
    Math.hypot((x+u)/2-center[0],(z+v)/2-center[1]) < 24)
  assert.equal(crossings.length, 5)
  assert.equal(crossings.filter(([x,z,u,v]) => Math.abs(local([x,z])[0]-local([u,v])[0]) < 0.04).length, 4)
})

test('all divided approaches reserve the full crossing beyond a short tangent extension', () => {
  let extended = 0
  for (const [id, , , path, , , meta] of rows.values()) {
    if (!meta?.nodes || path.length < 3 || String(meta.nodes[1]) === String(path.at(-1))) continue
    const [x, z] = path.at(-1)
    const [u, v] = path.at(-2)
    const [a, b] = path.at(-3)
    const deviation = Math.abs((a - x) * (v - z) - (b - z) * (u - x)) / Math.hypot(a - x, b - z)
    if (deviation > 0.01) continue
    const near = map.stopDistance([x, z], [u, v])
    const full = map.stopDistance([x, z], [a, b])
    if (full > near) extended++
    assert.ok((meta.stop?.[1] ?? 14) >= Math.max(near, full), 'stop clearance on ' + id)
  }
  assert.ok(extended > 200)
})

test('Fourth keeps both King approaches straight on their own side of the rail bed', () => {
  const center = [1042.54, 1930.72]
  const offsets = []
  for (const id of [7833101, 7833201, 7834101, 7834201]) {
    const [, , width, path, , , { nodes }] = rows.get(id)
    assert.equal(width, -10.2)
    const end = nodes.findIndex(p => String(p) === String(center))
    assert.ok(end >= 0)
    const [x,z] = end ? path.at(-1) : path[0]
    offsets.push((x-center[0])*0.585 + (z-center[1])*0.811)
  }
  assert.equal(offsets.filter(x=>x>12 && x<14).length, 2)
  assert.equal(offsets.filter(x=>x< -12 && x> -14).length, 2)
  const marks = map.marks.filter(([x,z])=>Math.hypot(x-center[0],z-center[1])<30)
  assert.equal(marks.length,7)
  assert.ok(marks.every(m=>m[4]===0))
})

test('King through lanes stay on their own side of the tracks at Third', () => {
  const center = [1264.63, 1764.62]
  for (const [id, side] of [[7832101,1],[7832201,-1],[7833101,1],[7833201,-1]]) {
    const [, , , path, , , {nodes}] = rows.get(id)
    const end = nodes.findIndex(p => String(p) === String(center))
    assert.ok(end >= 0)
    for (const [x,z] of end ? path.slice(-2) : path.slice(0,2)) {
      assert.ok(side*((x-center[0])*0.585 + (z-center[1])*0.811)>5)
    }
  }
  const crossings=map.marks.filter(([x,z])=>Math.hypot(x-center[0],z-center[1])<33)
  assert.equal(crossings.length,6)
  assert.ok(crossings.every(([x,z,u,v])=>Math.hypot(u-x,v-z)>9))
})
