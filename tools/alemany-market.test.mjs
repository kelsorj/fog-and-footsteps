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
      const putnam = !wide && stalls[0] >= 62
      if (!wide) {
        // The numbered block is in front of the partition. Both side
        // openings are accessible, including those beside short 2 and 108.
        const quarter = (end - start) / 4
        const opening = stalls[0] === 2 ? 1.69 : stalls[0] === 18 ? 1.605 : quarter
        checkPath(w, start + opening, -0.5, depth + 0.5, 0.34, 'before ' + stalls[1])
        checkPath(w, end - (stalls[1] === 108 ? 1.675 : quarter), -0.5, depth + 0.5, 0.34, 'after ' + stalls[1])
      } else {
        // The rear deck spans each pair. The public approach stops at
        // the platform edge, with a single through-passage after 43.
        checkPath(w, mid, -0.5, 3.74, 0.31, 'pair ' + stalls[0])
        for (const d of [4.1, 5.36, 6.6]) assert.ok(blocked(w, mid, d))
        checkPath(w, mid, 7.1, depth + 1, 1.1, 'parking aisle ' + stalls[0])
      }
      // Each stall has its own counter facing the common aisle.
      const offset = stalls[0] === 2 ? 0.71 : stalls[0] === 18 ? 0.41 : 0
      const centers = wide
        ? [(start + mid) / 2, (mid + end) / 2]
        : putnam
          ? [mid, end - (stalls[1] === 108 ? 0.585 : 0)]
          : [start + offset, mid]
      if (!wide && !putnam && stalls[0] !== 2)
        assert.ok(blocked(w, start, counter), 'counter at downhill partition ' + stalls[0])
      if (putnam) {
        assert.ok(blocked(w, end, counter), 'counter at uphill partition ' + stalls[1])
        if (stalls[1] === 108) {
          assert.ok(blocked(w, end - 1.25, counter))
          assert.ok(!blocked(w, end - 1.3, counter))
          assert.ok(!blocked(w, end + 0.14, counter))
        }
      }
      for (const [j, number] of stalls.entries()) {
        const u = centers[j]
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
  // The public side has a short recess at every uncovered stall.
  // A walker can reach the back of the recess, not pass through it.
  for (const [first, n, center] of [
    [1, 4, -11.09],
    [73, 16, 101.86],
  ]) {
    for (let i = 0; i < n; i++) {
      const label = 'recess at ' + (first + 2 * i)
      const u = center + i * 3.048
      checkPath(short.w, u, 0, 5.03, 0.34, label)
      assert.ok(blocked(short.w, u, 5.17), label)
      for (const edge of [u - 0.5, u + 0.5]) {
        assert.ok(blocked(short.w, edge, 4.15), label + ' shoulder')
        assert.ok(blocked(short.w, edge, 4.95), label + ' shoulder')
      }
    }
  }
  for (const i of [1, 2, 15, 16, 17]) {
    const u = short.bays[i]?.start ?? short.bays.at(-1).end - 0.155
    assert.ok(blocked(short.w, u + 0.22, 3.22), 'public pier ' + i)
    assert.ok(!blocked(short.w, u + 0.29, 3.22), 'beside pier ' + i)
  }
  // The elevated slab carries vendor parking labels 1, 3, 5, 7.
  // Keep both sides and the end approach clear of its collider.
  for (const [i, u] of [-11, -7.8, -4.6, -1.4].entries()) {
    assert.equal(measuredRoof(short.lot, ...point(short.w, u, -5.35)), 7.42 + 0.03 * i)
    assert.ok(blocked(short.w, u, 5.35))
    assert.ok(!blocked(short.w, u, 3.7))
    assert.ok(!blocked(short.w, u, 7.05))
  }
  checkPath(short.w, -13.2, 0, 9, 0.37, 'around vendor platform')
  for (const [u, top] of [
    [102.7, 8.54],
    [123.7, 8.64],
    [148.5, 9.05],
  ]) {
    assert.equal(measuredRoof(short.lot, ...point(short.w, u, -5.35)), top)
    assert.ok(blocked(short.w, u, 5.35))
    assert.ok(!blocked(short.w, u, 3.7))
    assert.ok(!blocked(short.w, u, 7.05))
  }
  checkPath(short.w, 150.2, 0, 9, 0.37, 'around Putnam end')
  for (let u = -13.2; u <= 150.2; u += 0.2) {
    assert.ok(!blocked(short.w, u, 7.7), 'loading side ' + u)
    assert.ok(!blocked(short.w, u, 1.4), 'market side ' + u)
  }
  const { w } = long
  const along = ([x, z]) => (x - w.x) * w.dx + (z - w.z) * w.dz
  const across = ([x, z]) => (x - w.x) * w.dz - (z - w.z) * w.dx
  assert.ok(Math.abs(along(short.lot.p[1]) - 40.66) < 0.05)
  const a = along(gaps.get(60))
  const b = along(gaps.get(43))
  assert.ok(Math.abs(a - b) < 1, 'crossing between canopies')
  checkPath(w, (a + b) / 2, -1, across(short.lot.p[0]) + 1, 1, 'shared crossing')
})

test('Alemany places 54 white numbers on low counter faces and marks vendor parking separately', async (t) => {
  const server = await scene(t)
  const { Batch, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { openRoof } = await server.ssrLoadModule('/src/openRoofs.ts')
  const lots = read('-5_24').b
  const original = globalThis.document
  try {
    // Supply an existing atlas to exercise near geometry without a browser.
    globalThis.document = {}
    for (const { id, stalls, wide } of rows) {
      const b = new Batch({ at: () => 7 }, { 'alemany-art': {} })
      const lot = lots.find((l) => l.id === id)
      const parts = openRoof(b, lot, true)
      const distant = new Batch({ at: () => 7 }, {})
      assert.deepEqual(openRoof(distant, lot, false), parts)
      assert.ok(!distant.surfaces.has('alemany-art'))
      const { xyz, uv } = b.surfaces.get('alemany-art')
      const heights = []
      const signs = []
      let fluted = 0,
        parking = 0
      for (let i = 0; i < uv.length; i += 8) {
        const span = uv[i + 2] - uv[i]
        // The second illustration in the upper strip is the floral market sign.
        if (uv[i] === 0.254 && uv[i + 1] === 0.756) signs.push(xyz.slice((i / 8) * 12, (i / 8) * 12 + 3))
        if (Math.abs(span - 46 / 1024) < 1e-6) heights.push(xyz[(i / 8) * 12 + 1] - 7)
        if (Math.abs(span - 446 / 1024) < 1e-6) fluted++
        if (Math.abs(span - 60 / 1024) < 1e-6) parking++
      }
      assert.equal(heights.length, wide ? 52 + 32 : stalls)
      assert.equal(fluted, wide ? 0 : 29)
      assert.equal(parking, wide ? 52 : 0)
      if (wide) {
        assert.equal(signs.length, 0, 'no floral market sign on the green end of the blue canopy')
        assert.equal(heights.filter((y) => y < 2).length, 52)
        assert.equal(heights.filter((y) => y > 2).length, 32)
        continue
      }
      assert.equal(signs.length, 1)
      const w = new Wall(b, ...lot.p[1], ...lot.p[2])
      const [[x, , z]] = signs
      const at = (x - w.x) * w.dx + (z - w.z) * w.dz
      assert.ok(at > w.len - 0.28 && at < w.len, 'outer face of the last partition')
      for (const height of heights) assert.ok(height > 0.25 && height < 0.29)
    }
  } finally {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  }
})

test('Alemany office keeps the eaves open and both restroom doors accessible beside the masonry return', async (t) => {
  const server = await scene(t)
  const { Batch, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const { alemanyOffice } = await server.ssrLoadModule('/src/alemanyOffice.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const lot = read('-5_24').b.find((l) => l.id === '0036667')
  const b = new Batch({ at: () => 7.3 }, {})
  const w = new Wall(b, ...lot.p[1], ...lot.p[2])
  assert.equal(alemanyOffice(b, { ...lot, id: 'other' }, true), undefined)
  assert.equal(alemanyOffice(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
  const parts = alemanyOffice(b, lot, true)
  assert.deepEqual(parts, alemanyOffice(new Batch({ at: () => 7.3 }, {}), lot, false))
  for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
  for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
  const blocked = (u, d) => parts.some((part) => part.base < 9.2 && contains(part.p, ...point(w, u, -d)))
  for (const door of [2.07, 6.97]) {
    for (let u = -2; u < 1; u += 0.1) for (const dx of [-0.35, 0, 0.35]) assert.ok(!blocked(u, door + dx))
    assert.ok(blocked(1.09, door))
  }
  assert.ok(blocked(0, 8.04))
  assert.ok(blocked(0.7, 3.59))
  assert.ok(!blocked(0, 3.59))
  assert.ok(!blocked(w.len - 0.55, 4))
  assert.equal(measuredRoof(lot, ...point(w, 3, -0.4)), 10.68)
  assert.equal(measuredRoof(lot, ...point(w, 3, -8.66)), 10.53)
})

test('Alemany paving reaches the exposed end of 103 and keeps both office clear zones on pavement', async (t) => {
  const server = await scene(t)
  const { alemanyPaving } = await server.ssrLoadModule('/src/alemanyMarket.ts')
  const { contains } = await server.ssrLoadModule('/src/geometry.ts')
  const outline = [],
    words = []
  const noop = () => {}
  let scale = [1, 1]
  alemanyPaving({
    save: noop,
    restore: noop,
    translate: noop,
    transform: noop,
    beginPath: noop,
    closePath: noop,
    clip: noop,
    fill: noop,
    fillRect: noop,
    lineTo: (x, y) => outline.push([x, y]),
    scale: (x, y) => {
      scale = [x, y]
    },
    fillText: (word, x, y) => words.push([word, x * scale[0], y * scale[1]]),
  })
  for (const u of [143, 164, 190.2, 191]) {
    for (const d of [20.5, 24.3, 30]) assert.ok(contains(outline, u, d), 'outside the paved apron ' + u + ', ' + d)
  }
  assert.deepEqual(
    words.map(([word]) => word),
    ['KEEP', 'CLEAR', 'KEEP', 'CLEAR'],
  )
  for (const [, u, d] of words) {
    assert.ok(contains(outline, u, d))
    assert.ok(d > 36 && d < 45)
    assert.ok(u < 89 || u > 108.3)
  }
  assert.ok(words[0][1] < 89 && words[2][1] > 108.3)
})
