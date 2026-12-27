import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { StreetDetail } from '../src/streetDetail.ts'
import { curbMesh } from '../src/curbs.ts'
import { parkingOffset } from '../src/secondStreet.ts'

const read = file => JSON.parse(readFileSync('public/' + file + '.json'))
const map = new StreetDetail(read('world/street-detail'), read('transit/map'))
const [x, z] = [1422.06, 1510.91]
const local = (a, b) => [0.809 * (a - x) - 0.588 * (b - z), 0.588 * (a - x) + 0.809 * (b - z)]

test('Second widens toward King without changing the traffic centreline', () => {
  for (const key of ['5_5', '5_6']) {
    const raw = read('world/' + key).r
    const routes = map.routes(key, raw).filter(([name, , p]) => name === '02Nd' && String(p[0]) === String([x, z]))
    assert.equal(routes.length, 1)
    assert.equal(routes[0][1], 18.42)
    const { roads, details } = map.tile(key, raw)
    assert.equal(roads.filter(([name, , path, , kind]) => name === '02Nd' && kind === 'apron' && path[0][1] > 1500).length, 2)
    if (key === '5_5') continue
    const { positions, gutter } = curbMesh(1250, 1500, roads, details, () => {}, () => 0)
    const points = gutter.map(i => local(positions[3 * i], positions[3 * i + 2]))
    for (const [distance, left, right] of [[20, -8.32, 7.89], [58, -8.8, 8.81], [90, -9.21, 9.58]]) {
      for (const u of [left, right]) {
        assert.ok(points.some(([a, b]) => Math.abs(distance - b) < 2 && Math.abs(a - u) < 0.32), [distance, u].join())
      }
    }
  }
})

test('four crossings reach both sidewalks and parking follows each separate curb', () => {
  const stripes = map.marks.filter(([a, b, c, d]) => Math.hypot((a + c) / 2 - x, (b + d) / 2 - z) < 20)
  assert.equal(stripes.length, 4)
  for (const [a, b, c, d] of stripes) {
    const [, v] = local((a + c) / 2, (b + d) / 2)
    assert.ok(Math.abs(Math.hypot(c - a, d - b) - (v > 10 ? 16 : 18.7)) < 0.8)
  }
  const [id, , width, , spaces, , ends] = read('world/car-roads').find(([n]) => n === 148000)
  assert.ok(ends.stop[0] > 18 && ends.stop[1] >= 26)
  assert.ok(spaces.length > 10)
  for (const slot of spaces) {
    const s = Math.abs(slot) / 10
    assert.ok(s > 18)
    // The straight survey curbs end at the King corner return.
    if (s > 95) {
      assert.ok(Math.abs(parkingOffset(id, width, Math.sign(slot), s)) < 8.7)
      continue
    }
    const u = -parkingOffset(id, width, Math.sign(slot), s) - 0.002 * s
    const survey = slot > 0 ? -8.06 - 0.0128 * s : 7.43 + 0.024 * s
    assert.ok(Math.abs(Math.abs(survey - u) - 1.21) < 0.2)
  }
  assert.equal(parkingOffset(147000, 19.04, 1, 20), 19.04 / 2 - 1.21)
})

test('Stanford retains both junctions, a single parking curb and space to stop before Brannan', () => {
  const [id, , width, path, spaces, , ends] = read('world/car-roads').find(([n]) => n === 12068000)
  assert.equal(width, -6.8)
  assert.deepEqual(path, [[1367.93, 1549.97], [1254.86, 1392.64]])
  assert.ok(ends.stop[1] > 17)
  assert.ok(spaces.length && spaces.every(d => d >= 180 && d < 1710))
  const offset = parkingOffset(id, Math.abs(width), 1, 40)
  assert.ok(offset > 2.6 && offset < 2.9)
  for (const key of ['5_5', '5_6']) {
    const { roads } = map.tile(key, read('world/' + key).r)
    const [, span, route, lanes] = roads.find(([name]) => name === 'Stanford')
    assert.equal(span, -width)
    assert.equal(lanes, 1)
    for (let i = 0; i < 2; i++) {
      const [a, b] = route[i], [x, z] = path[1 - i]
      const shift = (a - x) * 0.812 - (b - z) * 0.584
      assert.ok(Math.abs(shift - 0.6) < 0.01)
      assert.ok(shift + span / 2 - offset >= 1.2)
    }
  }
})

test('northbound Second leaves the platform and bike bypass clear', async () => {
  const { CarFlow } = await import('../src/carFlow.ts')
  const rows = read('world/car-roads')
  const [, , , path, spaces] = rows.find(([id]) => id === 147000)
  assert.deepEqual(path.at(-1), [x, z])
  const run = Math.hypot(path[0][0] - x, path[0][1] - z)
  assert.ok(spaces.some(s => s < 0) && spaces.some(s => s / 10 > run - 92))
  assert.ok(spaces.every(s => s > 0 || run + s / 10 >= 92))
  const flow = new CarFlow(rows)
  let seen = false
  for (let i = 0; i < 300; i++) {
    const { moving } = flow.tick(0.1, 1395, 1460, 480, false, false, [], i === 0)
    for (const car of moving) {
      const [u, v] = local(car.x, car.z)
      if (v > -38 || v < -71 || u < 0 || u > 9.5) continue
      assert.ok(u + 1.25 < 4.61, String(u))
      seen = true
    }
  }
  assert.ok(seen)
})

test('parking and through traffic on Second clear the entire Townsend bike station', async () => {
  const { CarFlow } = await import('../src/carFlow.ts')
  const rows = read('world/car-roads')
  const [, , , path, spaces] = rows.find(([id]) => id === 148000)
  assert.deepEqual(path[0], [x, z])
  assert.ok(spaces.every(s => s > 0 || s < -460))
  assert.ok(spaces.some(s => s > 0 && s < 460) && spaces.some(s => s < 0))
  const flow = new CarFlow(rows)
  let seen = false
  for (let i = 0; i < 300; i++) {
    const { moving } = flow.tick(0.1, 1446, 1532, 480, false, false, [], i === 0)
    for (const car of moving) {
      const [u, v] = local(car.x, car.z)
      if (v < 19 || v > 43 || u < 0 || u > 9.5) continue
      assert.ok(u + 1.25 < 5.5, [u, v].join())
      seen = true
    }
  }
  assert.ok(seen)
})

test('South Park west pavement matches across both tiles without adding a driving route', () => {
  const paths = ['4_5','5_5'].map(key => {
    const raw = read('world/' + key).r
    const bypass = ([name, , path, , kind]) => name === '02Nd' && kind === 'apron' && path[0][1] < 1300
    assert.equal(map.routes(key,raw).filter(bypass).length,0)
    const found = map.tile(key,raw).roads.filter(bypass)
    assert.equal(found.length,1)
    return found[0][2]
  })
  assert.deepEqual(paths[0],paths[1])
})

test('Berry shifts pavement and parked cars together, keeping the one-way junctions', () => {
  for (const key of ['5_7','4_7']) {
    const raw = read('world/'+key).r
    const {roads} = map.tile(key,raw)
    const berry = roads.find(([name,,p])=>name==='Berry' && p[0][0]>1317)
    assert.equal(berry[1],10.8)
    assert.equal(berry[3],1)
    assert.ok(Math.abs(berry[2][0][0]-1318.31)<0.01)
  }
  const [, , width, path] = read('world/car-roads').find(r=>r[0]===2953000)
  assert.equal(width,-10.8)
  assert.deepEqual(path,[[1092.17,1999.91],[1317.2,1837.28]])
  for (const side of [-1,1]) {
    const offset = parkingOffset(2953000,10.8,side,80)
    assert.ok(Math.abs(offset-1.9-side*4.19)<0.001)
  }
})

test('Fourth and Berry crossings span the four modeled approach widths', () => {
  const stripes = map.marks.filter(([a,b,c,d]) =>
    Math.hypot((a+c)/2-1092.17,(b+d)/2-1999.91)<18)
  const widths = stripes.map(([a,b,c,d]) => Math.round(Math.hypot(c-a,d-b)*10)).sort((a,b)=>a-b)
  assert.deepEqual(widths,[108,126,174,175])
})

test('Fourth traffic stays connected between the two Muni tracks over Mission Creek', () => {
  const roads = read('world/car-roads')
  const [north, south] = [270002, 271000].map(id => roads.find(r => r[0] === id)[3])
  assert.deepEqual(north.at(-1), south[0])
  assert.deepEqual(north[0], [1092.17, 1999.91])
  assert.deepEqual(south.at(-1), [1198.45, 2141.16])
  const tracks = read('world/railways').paths
  const [a, b] = [52432935, 160313261].map(id => tracks.find(r => r[3] === id)[2])
  const mid = (p, q) => p.map((n, i) => (n + q[i]) / 2)
  const start = mid(a[0], b[1]), end = mid(a[1], b[0])
  const dx = end[0] - start[0], dz = end[1] - start[1]
  for (const [x, z] of [north.at(-2), south[0], south[1]]) {
    assert.ok(Math.abs((x - start[0]) * dz - (z - start[1]) * dx) / Math.hypot(dx, dz) < 0.15)
  }
})

test('Fourth widens south of the bridge without losing the Channel stop line', () => {
  const { roads } = map.tile('4_8', read('world/4_8').r)
  const arms = roads.filter(([name, , path]) => name === '04Th' &&
    path.some(([x, z]) => Math.hypot(x - 1194.8,z - 2143.46) < 0.2))
  assert.deepEqual(arms.map(r => r[1]).sort((a,b)=>a-b), [14.4, 15])
  const approach = read('world/car-roads').find(r => r[0] === 19980000)
  assert.ok(approach[6].stop[1] >= 21)
})

test('Channel rail bend stays clear of sidewalk on both sides of the tile boundary', () => {
  const tracks = read('world/railways').paths.filter(r => [145486768,685523690].includes(r[3]))
  assert.equal(tracks.length, 2)
  for (const key of ['4_8', '5_8']) {
    const raw = read('world/' + key).r
    const { roads, details } = map.tile(key, raw)
    const x0 = key === '4_8' ? 1000 : 1250
    const { positions, gutter } = curbMesh(x0, 2000, roads, details, () => {}, () => 0)
    const edges = gutter.map(i => [positions[3*i], positions[3*i+2]])
    for (const [, , path] of tracks) {
      let checked = 0
      for (let i = 1; i < path.length; i++) {
        const [x,z] = path[i-1], [u,v] = path[i]
        if (Math.min(x,u) > 1345 || Math.max(x,u) < 1210) continue
        const steps = Math.ceil(Math.hypot(u-x,v-z))
        for (let j = 0; j < steps; j++) {
          const a = x+(u-x)*j/steps, b = z+(v-z)*j/steps
          if (a < Math.max(1210,x0) || a >= Math.min(1345,x0+250) || b < 2154 || b > 2185) continue
          assert.ok(!edges.some(([p,q]) => (p-a)**2+(q-b)**2 < 1.5**2), [key,a,b].join())
          checked++
        }
      }
      assert.ok(checked > 30)
    }
  }
})

test('Channel traffic stays on separate sides of the rail turn and meets the south gutter', () => {
  const roads = read('world/car-roads')
  const [east, west] = [19991101, 19991201].map(id => roads.find(r => r[0] === id))
  assert.deepEqual(east[6].nodes[0], west[6].nodes[1])
  assert.ok(east[3][0][1] - west[3].at(-1)[1] > 12)
  assert.ok(east[6].stop[0] >= 16 && west[6].stop[1] >= 17)
  const tile = map.tile('4_8', read('world/4_8').r)
  const { positions, gutter } = curbMesh(1000, 2000, tile.roads, tile.details, () => {}, () => 0)
  for (const z of [2161, 2182]) {
    assert.ok(gutter.some(i => Math.abs(positions[3*i]-1235) < 1 && Math.abs(positions[3*i+2]-z) < 1))
  }
})
