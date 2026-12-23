import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

async function district(t) {
  const server = await createServer({
    configFile: false,
    // Exercise the real district dispatch without initializing browser canvases.
    plugins: [
      {
        name: 'headless-materials',
        load(id) {
          if (id.endsWith('/src/materials.ts'))
            return `export { cell } from './geometry'
          export const sign = (label) => {
            if (!['1130', 'Eleven Hundred Sacramento Street', 'CROCKER  GARAGE', 'PINE TAYLOR MARKET', 'THE HUNTINGTON HOTEL', '1075', 'H', 'CLEANERS', 'One Thousand Pine', 'Gramercy Towers', 'P', 'EXIT', 'PARKING', '1040', '1170', '1190', 'F A I R M O N T    G A R A G E', 'EXIT                        ENTER', 'F'].includes(label))
              throw Error('Unexpected shop sign ' + label)
            return [0,0,1,1]
          }`
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { architecture } = await server.ssrLoadModule('/src/buildings.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const h = readFileSync('public/city/heights.bin')
  const ground = new Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.length / 4))
  return { architecture, measuredRoof, Batch, ground, server }
}

test('Nob Hill reserves display windows for matched street-facing retail walls', async (t) => {
  const { architecture, Batch } = await district(t)
  const lot = {
    id: '0123456',
    base: 0,
    top: 12,
    p: [
      [0, 0],
      [0, 10],
      [10, 10],
      [10, 0],
    ],
  }
  function build(code) {
    const b = new Batch({ at: () => 0 }, {})
    architecture(b, [lot], { wall() {} }, {}, new Uint32Array(), new Uint32Array([123456, code]))
    assert.ok(!b.surfaces.has('label'))
    return b.surfaces.get('flat').xyz
  }
  const plain = build(0)
  assert.deepEqual(build((5 << 24) | 1), plain)
  const matched = build((4 << 24) | 1)
  assert.notDeepEqual(matched, plain)
  // The shop's display surround must be on the west edge.
  const west = (xyz) => xyz.filter((x, i) => i % 3 === 0 && Math.abs(x + 0.07) < 0.0001)
  assert.ok(west(matched).length > 0)
  assert.equal(west(plain).length, 0)
})

test('1000 California has a stepped profile, gated stair and open sidewalks without storefronts', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lot = JSON.parse(readFileSync('public/city/block-1-0.json')).buildings.find((b) => b.id === '0001136')
  const batch = new Batch(ground, { leaves: {} })
  const boxes = [],
    walls = []
  architecture(batch, [lot], { box: (...args) => boxes.push(args), wall: (p) => walls.push(p) })
  assert.equal(measuredRoof(lot, -190, -50), 107.3)
  assert.equal(measuredRoof(lot, -190, -78), 98.66)
  for (const x of [-166, -218]) assert.equal(measuredRoof(lot, x, -48), 99.04)
  assert.ok(boxes.some(([x, , z, w]) => x === -192.52 && z === -14.67 && w === 5.72))
  assert.equal(boxes.filter(([x, , , width]) => x === -192.52 && width === 5.32).length, 22)
  for (const [x, z] of walls.flat()) assert.ok(x > -222.6 && x < -157 && z > -97 && z < -13)
  // Curb 62 on Cushman is at most x -223.8. A traversal farther west
  // can pass by walking in the street, so check the whole sidewalk strip.
  for (const [x, , z, width] of boxes) if (z > -96 && z < -14) assert.ok(x - width / 2 > -222.8)
  // The closed Sacramento gate has a clear drive behind it. Keep the two
  // California tree trunks behind the fence on either side of the stair.
  assert.equal(boxes.filter(([x, , z]) => z === -17.65 && Math.abs(x + 192.52) > 8.9).length, 2)
  for (const [x, , z, width, , depth] of boxes)
    assert.ok(x + width / 2 <= -221 || x - width / 2 >= -217.6 || z - depth / 2 >= -88 || z + depth / 2 <= -95.4)
  assert.ok(walls.some((p) => p.length === 2 && p.every(([x]) => x === -222.2)))
  assert.ok(batch.surfaces.has('clubFence'))
  assert.ok(!batch.surfaces.has('label'))
  for (const s of batch.surfaces.values()) assert.ok([...s.xyz, ...s.uv].every(Number.isFinite))
  for (const s of batch.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  assert.ok(batch.instances.size + batch.surfaces.size <= 15)
})

test('Mason row follows the grade, keeps the passage gated and rejects changed survey rings', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lots = JSON.parse(readFileSync('public/city/block-1-1.json')).buildings
  const expected = {
    '0058920': 94.24,
    '0059157': 92.69,
    '0097278': 91.19,
    '0085369': 89.74,
    '0068853': 87.13,
    '0075274': 85.27,
    '0108658': 83.53,
    '0079037': 82.57,
    '0040029': 80.69,
  }
  const batch = new Batch(ground, { leaves: {} })
  const walls = [],
    boxes = []
  const physics = { wall: (p) => walls.push(p), box: (...args) => boxes.push(args) }
  for (const [id, top] of Object.entries(expected)) {
    const lot = lots.find((q) => q.id === id)
    const source = structuredClone(lot)
    architecture(batch, [lot], physics)
    assert.deepEqual(lot, source)
    const wall = walls.at(-1)
    const east = wall.filter(([x]) => x > -158)
    assert.equal(east.length, 2)
    const z = (east[0][1] + east[1][1]) / 2
    assert.equal(measuredRoof(lot, -159, z), top)
    assert.equal(measuredRoof(lot, -155, z), lot.base)
  }
  assert.equal(walls.length, 9)
  assert.ok(boxes.find(([x, , z]) => x === -158.04 && z === 32.93))
  assert.ok(!batch.surfaces.has('clubFence'))
  assert.ok(batch.surfaces.has('brick'))
  assert.ok(!batch.surfaces.has('label'))
  assert.ok(batch.instances.size + batch.surfaces.size <= 12)
  for (const s of batch.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  for (const s of batch.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite))
  const changed = structuredClone(lots.find((b) => b.id === '0059157'))
  changed.p[4][0] += 8
  architecture(batch, [changed], physics)
  assert.deepEqual(walls.at(-1), changed.p)
})

test('Crocker Garage keeps the two drives open to the first bay and protects the planter', async (t) => {
  const { architecture, Batch, ground } = await district(t)
  const lot = JSON.parse(readFileSync('public/city/block-1-1.json')).buildings.find((l) => l.id === '0001900')
  const walls = [],
    boxes = []
  const scene = new Batch(ground, {})
  architecture(scene, [lot], { wall: (p) => walls.push(p), box: (...args) => boxes.push(args) })
  assert.equal(walls.length, 1)
  assert.ok(Math.min(...walls[0].map(([, z]) => z)) > 20)
  const blocked = (x, z) =>
    boxes.some(
      ([cx, cy, cz, w, h, d]) =>
        Math.abs(x - cx) < w / 2 + 0.32 && Math.abs(z - cz) < d / 2 + 0.32 && Math.abs(cy - 88.7) < h / 2,
    )
  assert.ok(blocked(-205, 12.2))
  for (const x of [-195.2, -211.4]) {
    for (let z = 11; z < 19.8; z += 0.25) assert.ok(!blocked(x, z))
  }
  assert.ok(scene.surfaces.has('label'))
  const changed = { ...lot, p: lot.p.slice().reverse() }
  const fallback = new Batch(ground, {})
  architecture(fallback, [changed], { wall: (p) => assert.deepEqual(p, changed.p) })
  assert.ok(!fallback.surfaces.has('label'))
})

test('Sacramento bays clear the doors and the stepped roofs and terrace match the street survey', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lots = JSON.parse(readFileSync('public/city/block-1-0.json')).buildings
  const scene = new Batch(ground, {})
  const walls = [],
    boxes = []
  const draw = (id) => {
    const lot = lots.find((l) => l.id === id)
    const snapshot = structuredClone(lot)
    architecture(scene, [lot], { wall: (p) => walls.push(p), box: (...args) => boxes.push(args) })
    assert.deepEqual(lot, snapshot)
    return lot
  }
  const twin = draw('0060287')
  assert.ok(walls[0].every(([, z]) => z < -112.7))
  assert.equal(measuredRoof(twin, -196, -115), 108.1)
  assert.equal(measuredRoof(twin, -196, -120), 110.9)
  assert.equal(measuredRoof(twin, -198, -112.1), 108.1)
  assert.equal(measuredRoof(twin, -195.8, -112.1), twin.base)
  assert.equal(measuredRoof(draw('0002932'), -213, -125), 111)
  assert.equal(measuredRoof(draw('0003003'), -173, -120), 127.7)
  draw('0002467')
  assert.ok(boxes.some(([x, , z, width]) => x < -121 && z === -112.5 && width > 32))
  assert.ok(scene.instances.size + scene.surfaces.size <= 14)
  for (const s of scene.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  for (const s of scene.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite))
})

test('Pine frontages share materials, keep the stairs walkable and use the Taylor roof step', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lots = [0, 1].flatMap((x) => JSON.parse(readFileSync('public/city/block-' + x + '-1.json')).buildings)
  const batch = new Batch(ground, { leaves: {} })
  const boxes = [],
    walls = []
  const physics = { box: (...args) => boxes.push(args), wall: (p) => walls.push(p) }
  const frontages = [
    ['0001845', -209, 82.24],
    ['0004832', -233, 83.6],
    ['0017508', -245, 82.3],
    ['0025344', -255, 82.95],
    ['0029717', -262, 80.45],
    ['0036938', -268, 81.28],
    ['0017199', -280, 82.67],
  ]
  for (const [id, x, top] of frontages) {
    const lot = lots.find((l) => l.id === id)
    const source = structuredClone(lot)
    architecture(batch, [lot], physics)
    assert.deepEqual(lot, source)
    assert.equal(measuredRoof(lot, x, 94), top)
    assert.equal(measuredRoof(lot, x, 99), lot.base)
    assert.equal(batch.surfaces.has('label'), id === '0017199')
    if (id === '0017199') assert.equal(measuredRoof(lot, x, 80), 85.52)
  }
  assert.equal(walls.length, 7)
  assert.ok(walls[3].some(([x, z]) => x < -256 && Math.abs(z - 92.69) < 0.001))
  assert.equal(boxes.filter(([x]) => Math.abs(x + 255.64) < 0.01).length, 9)
  assert.equal(boxes.filter(([x]) => Math.abs(x + 209.31) < 0.01).length, 5)
  assert.ok(boxes.every(([, , z, , , d]) => z + d / 2 < 98.3))
  assert.ok(batch.instances.size + batch.surfaces.size <= 15)
  for (const s of batch.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  for (const s of batch.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite) && s.uv.every(Number.isFinite))
  const changed = structuredClone(lots.find((l) => l.id === '0017199'))
  changed.p[13][0] -= 2
  const fallback = new Batch(ground, {})
  architecture(fallback, [changed], physics)
  assert.deepEqual(walls.at(-1), changed.p)
  assert.ok(!fallback.surfaces.has('label'))
})

test('Taylor follows the hill and keeps the stair clear below the upper bays', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lots = JSON.parse(readFileSync('public/city/block-0-1.json')).buildings
  const batch = new Batch(ground, { leaves: {} })
  const walls = [], boxes = []
  const pair = ['0019235', '0036438'].map((id) => lots.find((lot) => lot.id === id))
  const source = structuredClone(pair)
  architecture(batch, pair, { wall: (p) => walls.push(p), box: (...args) => boxes.push(args) })
  assert.deepEqual(source, pair)
  assert.equal(measuredRoof(pair[0], -283, 67), 87.82)
  assert.equal(measuredRoof(pair[1], -283, 56), 89.57)
  assert.ok(walls[0].every(([x]) => x >= -284.18))
  assert.ok(walls[1].some(([x,z]) => Math.abs(x + 282.04) < 0.001 && z < 56))
  const steps = boxes.filter(([, , z]) => Math.abs(z - 55.78) < 0.01)
  assert.equal(steps.length, 6)
  assert.ok(steps.every(([x,y],i) => !i || x > steps[i-1][0] && y > steps[i-1][1]))
  assert.ok(!batch.surfaces.has('label'))
  for (const s of batch.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite))
})

test('California keeps the townhouse and lobby separate and leaves a walkable strip outside both stairs', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lots = JSON.parse(readFileSync('public/city/block-1-1.json')).buildings
  const pair = ['0137942', '0006767'].map((id) => lots.find((lot) => lot.id === id))
  const source = structuredClone(pair)
  const batch = new Batch(ground, { leaves: {} })
  const boxes = []
  const physics = { wall() {}, box: (...args) => boxes.push(args) }
  architecture(batch, pair, physics)
  assert.deepEqual(pair, source)
  assert.equal(measuredRoof(pair[0], -185, 12.5), 96.93)
  assert.equal(measuredRoof(pair[0], -185, 22), 100.48)
  for (const [center, count] of [[-184.98, 3], [-169.635, 5]]) {
    const steps = boxes.filter(([x]) => Math.abs(x - center) < 0.024)
    assert.equal(steps.length, count)
    assert.ok(steps.every(([,y,z,,,depth], i) =>
      z - depth/2 > 9.15 && (i === 0 || y < steps[i-1][1] && z < steps[i-1][2])))
  }
  assert.ok(!batch.surfaces.has('label'))
  for (const s of batch.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite))
  const changed = structuredClone(pair[0])
  changed.p[1][0] -= 2
  architecture(new Batch(ground, {}), [changed], physics)
  assert.equal(measuredRoof(changed, -185, 12.5), changed.top)
})

test('The upper roof west of Crocker only covers the service core and the lamps leave the sidewalk open', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lot = JSON.parse(readFileSync('public/city/block-1-1.json')).buildings.find((l) => l.id === '0004653')
  const source = structuredClone(lot)
  const boxes = []
  const batch = new Batch(ground, {})
  architecture(batch, [lot], { wall() {}, box: (...args) => boxes.push(args) })
  assert.deepEqual(lot, source)
  assert.equal(measuredRoof(lot, -230, 14), 113.18)
  assert.equal(measuredRoof(lot, -228, 25), 116.44)
  assert.equal(measuredRoof(lot, -230, 40), 113.18)
  assert.equal(boxes.length, 2)
  assert.ok(boxes.every(([, , z, , , d]) => z + d / 2 < 8.65))
  for (const s of batch.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite) && s.uv.every(Number.isFinite))
})

test('Huntington has a four-step California entrance, clear walk and a stepped service roof', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lot = ['0-1', '1-1'].flatMap((name) =>
    JSON.parse(readFileSync('public/city/block-' + name + '.json')).buildings
  ).find((item) => item.id === '0001838')
  const original = structuredClone(lot)
  const boxes = []
  const batch = new Batch(ground, {})
  architecture(batch, [lot], { wall() {}, box: (...args) => boxes.push(args) })
  assert.deepEqual(lot, original)
  assert.ok(batch.surfaces.has('label'))
  const stairs = boxes.filter(([, , , w]) => w === 4.5)
  assert.equal(stairs.length, 4)
  assert.ok(stairs.every(([, y, z], i) => !i || (y < stairs[i-1][1] && z < stairs[i-1][2])))
  assert.ok(boxes.every(([, , z, , , depth]) => z - depth / 2 > 9.18))
  assert.equal(measuredRoof(lot, -271, 25), 139.21)
  assert.equal(measuredRoof(lot, -265, 14), lot.top)
  for (const s of batch.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite) && s.uv.every(Number.isFinite))
  for (const s of batch.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  const changed = structuredClone(lot)
  changed.p[0][0] -= 2
  const replacement = new Batch(ground, {})
  architecture(replacement, [changed], { wall() {} })
  assert.ok(!replacement.surfaces.has('label'))
})

test('Pine above Taylor keeps upper bays off the sidewalk and signs on the cleaners and inn', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lots = JSON.parse(readFileSync('public/city/block-0-1.json')).buildings
  for (const [id, x, top, z = 95.35] of [
    ['0047445', -325.4, 81.34],
    ['0022791', -330.3, 85.95],
    ['0026817', -310.25, 83.47],
    ['0052447', -317.85, 81.35],
    ['0039787', -344.4, 84.08, 94.56],
    ['0037907', -356.0, 82.72, 96.23],
    ['0018298', -367.6, 83.28, 96.46],
    ['0023134', -371.1, 84.47, 96.24],
    ['0014959', -386.2, 84.08, 97.08],
  ]) {
    const lot = lots.find((item) => item.id === id)
    const original = structuredClone(lot)
    const walls = []
    const batch = new Batch(ground, { leaves: {} })
    architecture(batch, [lot], { wall: (p) => walls.push(p), box() {} })
    assert.deepEqual(lot, original)
    assert.equal(measuredRoof(lot, x, z), top)
    assert.equal(measuredRoof(lot, x, 98), lot.base)
    assert.equal(batch.surfaces.has('label'), ['0047445', '0026817'].includes(id))
    if (id === '0026817') assert.equal(measuredRoof(lot, -303.3, 89.15), top)
    assert.equal(walls.length, 1)
    assert.ok(walls[0].every(([, groundZ]) => groundZ < z))
    assert.ok(batch.instances.size + batch.surfaces.size <= 15)
    for (const s of batch.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite) && s.uv.every(Number.isFinite))
    for (const s of batch.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  }
})

test('Pine at Jones uses the full street rings and drops projecting detail in the distance', async (t) => {
  const { server, Batch, ground } = await district(t)
  const { pineJones } = await server.ssrLoadModule('/src/pineJones.ts')
  const lots = JSON.parse(readFileSync('public/world/-2_0.json')).b
  for (const [id, top] of [['0013133', 93.75], ['0049288', 85.37]]) {
    const lot = lots.find((row) => row.id === id)
    const b = new Batch(ground, { leaves: {} })
    const near = pineJones(b, lot, true)
    assert.equal(near[0].top, top)
    assert.ok(near.length > 2)
    assert.equal(pineJones(b, lot, false).length, 1)
    assert.equal(pineJones(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
    for (const s of b.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite))
    for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  }
})

test('The Masonic and Gramercy separate their public entrances, roof levels and garages', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lots = ['0-0', '0-1'].flatMap((name) =>
    JSON.parse(readFileSync('public/city/block-' + name + '.json')).buildings
  )
  for (const id of ['0000391', '0001003']) {
    const lot = lots.find((row) => row.id === id)
    const original = structuredClone(lot)
    const batch = new Batch(ground, {})
    const boxes = []
    architecture(batch, [lot], { wall() {}, box: (...args) => boxes.push(args) })
    assert.deepEqual(lot, original)
    assert.ok(batch.surfaces.has('label'))
    assert.ok(batch.instances.size + batch.surfaces.size <= 12)
    for (const s of batch.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite) && s.uv.every(Number.isFinite))
    for (const s of batch.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
    if (id === '0000391') {
      assert.equal(measuredRoof(lot, -369, 44), 117.67)
      assert.equal(measuredRoof(lot, -327, 44), 112.72)
      assert.equal(measuredRoof(lot, -327, 22), 107.86)
      const stairs = boxes.filter(([, , , width]) => width === 21.9)
      assert.equal(stairs.length, 13)
      for (const [i, [, y, z]] of stairs.entries()) {
        if (!i) continue
        const rise = y - stairs[i - 1][1]
        assert.ok(rise > 0 && rise < 0.24 && z > stairs[i - 1][2])
      }
      assert.ok(boxes.every(([, , z, , , depth]) => z - depth / 2 > 9.9))
    } else {
      assert.equal(measuredRoof(lot, -398, 85), 95.73)
      assert.equal(measuredRoof(lot, -398, 26), lot.base)
      assert.equal(measuredRoof(lot, -418, 46), 147.46)
      assert.ok(batch.surfaces.has('clubFence'))
      assert.ok(boxes.every(([x, , , w]) => Math.abs(x + 398) > w / 2))
    }
  }
})

test('Taylor follows the sidewalk grade and mapped crossings at California and Pine', async (t) => {
  const { server, Batch, ground } = await district(t)
  const { taylorMarkings } = await server.ssrLoadModule('/src/streets.ts')
  const { marks } = JSON.parse(readFileSync('public/world/street-detail.json'))
  for (const x of [-304, -302]) {
    for (let z = 14; z <= 36; z += 2) {
      const fall = ground.at(x, z - 2) - ground.at(x, z)
      assert.ok(fall > 0 && fall < 0.8)
    }
  }
  for (const [z, color, left, right] of [[0, 0xeabb56, -305, -286.7], [107, 0xe1dfcf, -303.1, -287.1]]) {
    const b = new Batch(ground, {})
    assert.equal(taylorMarkings(b, [], z), false)
    assert.equal(taylorMarkings(b, marks, z), true)
    const paint = b.surfaces.get('mark')
    const sample = new Batch(ground, {})
    sample.quad('mark', color, [0,0,0], [0,0,1], [1,0,1], [1,0,0])
    const rgb = sample.surfaces.get('mark').rgb
    assert.ok(paint.rgb.every((n, i) => n === rgb[i % 3]))
    const xs = paint.xyz.filter((_, i) => i % 3 === 0)
    assert.ok(Math.abs(Math.min(...xs) - left + 1.5) < 0.1)
    assert.ok(Math.abs(Math.max(...xs) - right - 1.5) < 0.1)
  }
})

test('Grace Cathedral keeps the crossing west of the nave bays and opens the Chapter House passage', async (t) => {
  const { architecture, Batch, ground, measuredRoof, server } = await district(t)
  const { contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { buildings } = JSON.parse(readFileSync('public/city/block-0-0.json'))
  for (const id of ['0000550', '0000706']) {
    const lot = buildings.find((row) => row.id === id)
    const original = structuredClone(lot)
    const b = new Batch(ground, {})
    const walls = []
    const boxes = []
    architecture(b, [lot], {
      wall: (p, base, top) => walls.push({ p, base, top }),
      box: (...args) => boxes.push(args),
    })
    assert.deepEqual(lot, original)
    assert.ok(b.instances.size + b.surfaces.size <= 14)
    for (const s of b.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite) && s.uv.every(Number.isFinite))
    for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
    const blocked = (x, y, z) => walls.some((p) => p.base <= y && y <= p.top && contains(p.p, x, z))
    if (id === '0000550') {
      assert.equal(measuredRoof(lot, -393.7, -39), 158)
      assert.equal(measuredRoof(lot, -370, -39), 132.04)
      assert.equal(measuredRoof(lot, -370, -27), 114.08)
      assert.equal(blocked(-393.7, 95, -19), true)
      assert.equal(blocked(-377, 95, -19), false)
      assert.ok(boxes.every(([, , z, , , depth]) => z + depth / 2 < -11.7))
    } else {
      assert.equal(measuredRoof(lot, -345, -88), 109.25)
      assert.equal(measuredRoof(lot, -310, -62), 94.06)
      assert.equal(blocked(-345, 100, -88), true)
      for (let z = -95; z <= -80; z++) {
        for (const x of [-347, -345, -343]) assert.equal(blocked(x, 95.5, z), false)
        assert.ok(boxes.every(([x, , a, w, , d]) => Math.abs(x + 345) > 2 + w / 2 || Math.abs(z - a) > d / 2))
      }
    }
  }
})

test('Huntington Park has a low hip roof and three clear split stairways', async (t) => {
  const { server, architecture, Batch, ground, measuredRoof } = await district(t)
  const { parkEdges } = await server.ssrLoadModule('/src/huntingtonPark.ts')
  const { buildings } = JSON.parse(readFileSync('public/city/block-0-0.json'))
  const house = buildings.find((row) => row.id === '0163816')
  const b = new Batch(ground, {})
  const boxes = []
  const world = { wall() {}, box: (...args) => boxes.push(args) }
  architecture(b, [house], world)
  assert.equal(measuredRoof(house, -270, -46), 93.76)
  assert.equal(b.surfaces.has('glass'), false)
  parkEdges(b, world)
  const treads = boxes.filter(([, , , , h, d]) => h === 1.02 && d === 4.02)
  for (const [axis, value, count] of [[2, -54, 11], [0, -258, 23]]) {
    assert.equal(treads.filter((box) => box[axis] === value).length, count)
  }
  assert.equal(treads.length, 34)
  for (const [from, to] of [[0, 11], [11, 24], [24, 34]]) {
    for (let i = from + 1; i < to; i++) {
      const rise = treads[i][1] - treads[i - 1][1]
      assert.ok(rise > 0 && rise < 0.24)
    }
  }
  for (const s of b.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite))
  for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
})

test('1040 Mason has a raised roof and separate entrance and planter barriers', async (t) => {
  const { architecture, Batch, ground, measuredRoof } = await district(t)
  const lot = JSON.parse(readFileSync('public/city/block-1-0.json')).buildings.find((row) => row.id === '0005574')
  const b = new Batch(ground, {})
  const boxes = []
  architecture(b, [lot], { wall() {}, box: (...args) => boxes.push(args) })
  assert.equal(measuredRoof(lot, -170, -164), 100.12)
  assert.equal(measuredRoof(lot, -180, -164), 97.23)
  assert.equal(boxes.length, 3)
  for (const s of b.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite))
  for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
})
