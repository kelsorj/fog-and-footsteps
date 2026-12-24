import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))
const rows = [
  { id: '0003202', wide: false, first: 2, stalls: 54, after: [16, 60], lane: 5, rise: 1.75 },
  { id: '0002891', wide: true, first: 9, stalls: 32, after: [43], lane: 1.4, rise: 1.05 },
]

async function scene(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  return server
}

test('Alemany pairs the numbered stalls from Tompkins and reserves the three pedestrian openings', async (t) => {
  const server = await scene(t)
  const { marketBays } = await server.ssrLoadModule('/src/alemanyMarket.ts')
  const lots = read('-5_24').b
  for (const { id, wide, first, stalls, after } of rows) {
    const { p } = lots.find((b) => b.id === id)
    const length = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1])
    const bays = marketBays(wide, length)
    const numbers = Array.from({ length: stalls }, (_, i) => first + 2 * i)
    assert.deepEqual(
      bays.flatMap((bay) => bay.stalls),
      numbers,
      id,
    )
    assert.equal(bays.length, stalls / 2 + after.length)
    const unit = (length - 0.56) / (stalls + after.length)
    const openings = []
    let edge = 0.28
    for (const [i, bay] of bays.entries()) {
      if (!bay.stalls.length) openings.push(bays[i - 1]?.stalls[1])
      else assert.equal(bay.stalls.length, 2, id + ' bay ' + i)
      assert.ok(Math.abs(bay.start - edge) < 1e-6, id + ' start ' + i)
      edge += (bay.stalls.length || 1) * unit
      assert.ok(Math.abs(bay.end - edge) < 1e-6, id + ' end ' + i)
    }
    assert.deepEqual(openings, after, id + ' pedestrian openings')
    assert.ok(Math.abs(length - bays.at(-1).end - 0.28) < 1e-6)
  }
})

test('Alemany canopies follow the hill and leave every counter and pedestrian passage accessible', async (t) => {
  const server = await scene(t)
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { marketBays } = await server.ssrLoadModule('/src/alemanyMarket.ts')
  const { openRoof } = await server.ssrLoadModule('/src/openRoofs.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = read('-5_24').b
  const roofs = rows.map(({ id, wide, ...row }) => {
    const lot = lots.find((b) => b.id === id)
    const b = new Batch(terrain, {})
    const parts = openRoof(b, lot, true)
    const w = new Wall(b, ...lot.p[1], ...lot.p[2])
    const depth = Math.hypot(lot.p[3][0] - lot.p[2][0], lot.p[3][1] - lot.p[2][1])
    return { ...row, id, wide, lot, parts, w, depth, bays: marketBays(wide, w.len) }
  })
  const parts = roofs.flatMap((roof) => roof.parts)
  const blocked = (w, u, d) => {
    const q = point(w, u, -d)
    const head = terrain.at(...q) + 1.9
    return parts.some((part) => part.base < head && contains(part.p, ...q))
  }
  function checkPath(w, u, from, to, halfWidth, label) {
    const steps = Math.ceil(Math.abs(to - from) / 0.15)
    const slices = Math.ceil(halfWidth / 0.16)
    for (let i = 0; i <= steps; i++) {
      const d = from + ((to - from) * i) / steps
      for (let j = -slices; j <= slices; j++) {
        const x = u + (halfWidth * j) / slices
        if (blocked(w, x, d)) assert.fail(label + ' blocked at ' + x.toFixed(2) + ', ' + d.toFixed(2))
      }
    }
  }
  const gaps = new Map()
  let approaches = 0
  for (const { id, wide, lane, rise, lot, w, depth, bays } of roofs) {
    const height = (u) => measuredRoof(lot, ...point(w, u, -lane))
    assert.ok(Math.abs(height(w.len - 1) - height(1) - rise) < 0.13)
    for (let u = 1; u < w.len - 1; u += 0.35) {
      assert.ok(!blocked(w, u, lane), id + ' covered walk')
      assert.ok(height(u) - terrain.at(...point(w, u, -lane)) > 2.5)
    }
    const divider = wide ? 5 : 2.3
    const counter = wide ? depth * 0.34 : depth - 0.98
    for (const [i, { start, end, stalls }] of bays.entries()) {
      assert.ok(blocked(w, start, divider), id + ' mural divider ' + i)
      const mid = (start + end) / 2
      if (!stalls.length) {
        const after = bays[i - 1].stalls[1]
        gaps.set(after, point(w, mid, -depth / 2))
        checkPath(w, mid, -1, depth + 1, 1.1, 'passage after ' + after)
        continue
      }
      checkPath(w, mid, -0.5, depth + 0.5, 0.31, 'opening between ' + stalls.join(' and '))
      // Each stall has its own counter facing the common aisle.
      for (const [j, number] of stalls.entries()) {
        const u = start + ((j + 0.5) * (end - start)) / 2
        assert.ok(blocked(w, u, counter), 'missing counter ' + number)
        checkPath(w, u, wide ? -1 : depth + 1, counter + (wide ? -0.7 : 0.7), 0.31, 'stall ' + number)
        approaches++
      }
    }
    assert.ok(blocked(w, bays.at(-1).end, divider), id + ' end divider')
  }
  assert.equal(approaches, 86)

  // Compare the two facing passages in one surveyed frame. Test the
  // continuous path across both buildings as well as each local opening.
  const [long, short] = roofs
  const { w } = long
  const along = ([x, z]) => (x - w.x) * w.dx + (z - w.z) * w.dz
  const across = ([x, z]) => (x - w.x) * w.dz - (z - w.z) * w.dx
  assert.ok(Math.abs(along(short.lot.p[1]) - 40.66) < 0.05)
  const a = along(gaps.get(60))
  const b = along(gaps.get(43))
  assert.ok(Math.abs(a - b) < 1, 'crossing between canopies')
  checkPath(w, (a + b) / 2, -1, across(short.lot.p[0]) + 1, 1, 'shared crossing')
})
