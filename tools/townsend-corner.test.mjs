import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => server.close())
const { Batch, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
const { hotelPlan, thirdTownsend, townsendGarage, paintThirdTownsend } = await server.ssrLoadModule('/src/thirdTownsend.ts')
const { townsendCorner } = await server.ssrLoadModule('/src/townsendCorner.ts')
const { townsendArches } = await server.ssrLoadModule('/src/townsendArches.ts')
const { merkado } = await server.ssrLoadModule('/src/merkado.ts')
const { secondLofts } = await server.ssrLoadModule('/src/secondLofts.ts')
const { secondPlatform } = await server.ssrLoadModule('/src/secondPlatform.ts')
const { townsendTowers } = await server.ssrLoadModule('/src/townsendTowers.ts')
const { townsendSlot, townsendStation, townsendRack } = await server.ssrLoadModule('/src/townsendBikes.ts')
const { StreetActivity } = await server.ssrLoadModule('/src/streetActivity.ts')
const { kingPatio, secondApartments } = await server.ssrLoadModule('/src/kingCorner.ts')
const { townsendBuilding, garciaWarehouse } = await server.ssrLoadModule('/src/kingWarehouses.ts')
const { varneyFronts } = await server.ssrLoadModule("/src/varneyFronts.ts")
const { brannanRow } = await server.ssrLoadModule("/src/brannanRow.ts")
const { brannanReturn, thirdIndustrial } = await server.ssrLoadModule('/src/brannanCorner.ts')
const { townsendStore } = await server.ssrLoadModule('/src/townsendStore.ts')
const { clarenceWarehouse, clarenceSide, unstripedClarence } = await server.ssrLoadModule('/src/clarenceWarehouse.ts')
const { fourthBrannan, fourthWorkshops, buttercupWarehouse, townsend180, townsendOffices, townsendPhoto, townsendReturns, northTownsendPhoto, townsend164, townsendTowersPhoto } = await server.ssrLoadModule('/src/townsendOffices.ts')
const { king188, kingArcade, baseballCorner, thirdKingSignal, paintThirdKing } = await server.ssrLoadModule('/src/kingThird.ts')
const { hotelVia, kingGarage } = await server.ssrLoadModule('/src/kingHotel.ts')
const lot = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0002572')
const batch = () => new Batch({ at: () => 5.35 }, {})

test('101 Townsend keeps its surveyed footprint and gate at both distances', () => {
  assert.equal(townsendCorner(batch(), { ...lot, id: '0006227' }, true, []), undefined)
  assert.equal(townsendCorner(batch(), { ...lot, p: lot.p.slice(1) }, true, []), undefined)
  const counts = [true, false].map(near => {
    const b = batch()
    const [main, gate] = townsendCorner(b, lot, near, [])
    assert.deepEqual(main.p, lot.p)
    assert.equal(main.top, lot.top)
    assert.ok(gate.top - gate.base > 2)
    assert.ok(contains(gate.p, 1443.25, 1560))
    let triangles = 0
    for (const s of b.surfaces.values()) {
      assert.ok(s.xyz.every(Number.isFinite))
      triangles += s.index.length / 3
    }
    return triangles
  })
  assert.ok(counts[0] < 4500 && counts[1] < 500 && counts[1] < counts[0] / 3, String(counts))
})

test('Gray Townsend hall keeps its surveyed raised roof and alley gate at both distances', () => {
  const hall = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0002333')
  assert.equal(townsendArches(batch(), lot, true), undefined)
  assert.equal(townsendArches(batch(), { ...hall, p: hall.p.slice(1) }, true), undefined)
  const counts = [true, false].map(near => {
    const b = batch()
    const [main, roof, raised, gate] = townsendArches(b, hall, near)
    assert.deepEqual(main.p, hall.p)
    assert.ok(roof.p.every(([x,z]) => contains(main.p, x, z)))
    assert.ok(raised.p.every(([x,z]) => contains(roof.p, x, z)))
    assert.ok(roof.top > 18 && roof.top < 18.5 && raised.top > 20 && raised.top < 21)
    assert.ok(gate.p.every(([x,z]) => !contains(main.p, x, z)))
    let triangles = 0
    for (const surface of b.surfaces.values()) {
      assert.ok(surface.xyz.every(Number.isFinite))
      triangles += surface.index.length / 3
    }
    return triangles
  })
  assert.ok(counts[0] < 5000 && counts[1] < 1000 && counts[1] < counts[0] / 3, String(counts))
})

test('130 Townsend preserves the storefront source and three roof ridges without loading a distant photo', () => {
  const corner = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0003024')
  const visits = []
  const bind = (key, source) => {
    visits.push([key, source])
    return true
  }
  assert.equal(merkado(batch(), lot, true, [], bind), undefined)
  for (const near of [false, true]) {
    const b = batch()
    const parts = merkado(b, corner, near, [], bind)
    assert.equal(parts.length, 4)
    assert.deepEqual(parts[0].p, corner.p)
    assert.ok(parts.slice(1).every(r => r.top > 14.8 && r.top < 15.3 && r.base === parts[0].top))
    assert.equal(b.surfaces.has('0003024-2'), near)
    assert.equal(visits.length, near ? 1 : 0)
    for (const surface of b.surfaces.values()) assert.ok(surface.xyz.every(Number.isFinite))
  }
  assert.deepEqual(visits, [['0003024-2', '773820305152730']])
})

test('Second lofts preserve the surveyed courts and step back at the glazed corner', () => {
  const site = JSON.parse(readFileSync('public/world/5_5.json')).b.find(b => b.id === '0000830')
  assert.equal(secondLofts(batch(), lot, true), undefined)
  assert.equal(secondLofts(batch(), { ...site, p: site.p.slice(1) }, true), undefined)
  const counts = [true, false].map(near => {
    const b = batch()
    const [base, upper] = secondLofts(b, site, near)
    assert.deepEqual(base.p, site.p)
    assert.equal(base.top, upper.base)
    assert.ok(upper.top > 23 && upper.top < 23.5)
    assert.equal(contains(upper.p, ...site.p[12]), false)
    for (const v of [29, 60]) {
      for (const { p } of [base, upper]) {
        assert.equal(contains(p, 1425.36 + 0.811 * 30 - 0.585 * v, 1491.89 - 0.585 * 30 - 0.811 * v), false)
      }
    }
    let count = 0
    for (const surface of b.surfaces.values()) {
      assert.ok(surface.xyz.every(Number.isFinite))
      count += surface.index.length / 3
    }
    return count
  })
  assert.ok(counts[0] < 2700 && counts[1] < 1100 && counts[1] < counts[0] / 2, String(counts))
})

test('Second boarding island and shelter fit between traffic and the bicycle bypass', () => {
  const b = batch()
  const barriers = secondPlatform(b, { box: (...args) => args })
  assert.equal(barriers.length, 2)
  const xyz = b.surfaces.get('flat').xyz
  assert.ok(xyz.length && xyz.every(Number.isFinite))
  for (let i = 0; i < xyz.length; i += 3) {
    const u = 0.81 * (xyz[i] - 1422.06) - 0.586 * (xyz[i+2] - 1510.91)
    assert.ok(u > 4.5 && u < 6.84, String(u))
  }
})

test('east corner retains the court and both measured high wings at both distances', () => {
  const site = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0000294')
  assert.equal(townsendTowers(batch(), lot, true), undefined)
  assert.equal(townsendTowers(batch(), { ...site, p: site.p.slice(1) }, true), undefined)
  for (const near of [true, false]) {
    const b = batch()
    const parts = townsendTowers(b, site, near)
    assert.deepEqual(parts[0].p, site.p)
    const roofAt = (u, v) => Math.max(...parts.filter(({ p }) =>
      contains(p, 1441.52 + 0.81 * u + 0.586 * v, 1510.16 - 0.586 * u + 0.81 * v)
    ).map(r => r.top))
    assert.equal(roofAt(12, 13), 30.78)
    assert.equal(roofAt(40, 5), 45.32)
    assert.equal(roofAt(4, 50), 48.48)
    assert.equal(roofAt(47, 46), -Infinity)
    assert.equal(roofAt(20, 60), 55)
    let triangles = 0
    for (const surface of b.surfaces.values()) {
      assert.ok(surface.xyz.every(Number.isFinite))
      triangles += surface.index.length / 3
    }
    assert.ok(triangles < (near ? 9000 : 1900), String(triangles))
  }
})

test('the 39 fixed docks on Second get live bikes without a duplicate rack or kiosk', async () => {
  const { Scene } = await import('three')
  const b = batch()
  townsendRack(b)
  assert.equal(Array.from(b.instances.values()).reduce((n, group) => n + group.matrices.length / 16, 0), 39 * 4 + 3)
  const scene = new Scene()
  const activity = new StreetActivity(scene)
  const { x, z } = townsendSlot(19)
  for (const [bikes, rent, expected] of [[7, true, 7], [43, true, 39], [9, false, 0], [0, true, 0]]) {
    const station = { id: townsendStation, point: [x, z], name: '2nd St at Townsend St', bikes, rent }
    activity.tick({ bikes: [station] }, { workSites: [] }, x, z, { terrain: { at: () => 5 } }, true, true)
    assert.equal(scene.getObjectByName('dock').count, 0)
    assert.equal(scene.getObjectByName('kiosk').count, 0)
    assert.equal(scene.getObjectByName('bike').count, expected)
  }
})

const kingPoint = (u, v) => [1490.53 - 0.81 * u - 0.586 * v, 1605.54 + 0.586 * u - 0.81 * v]
function checkBudget(b, faces, instances) {
  let triangles = 0, count = 0
  for (const surface of b.surfaces.values()) {
    assert.ok(surface.xyz.every(Number.isFinite))
    triangles += surface.index.length / 3
  }
  for (const group of b.instances.values()) {
    assert.ok(group.matrices.every(Number.isFinite))
    count += group.matrices.length / 16
  }
  assert.ok(triangles > 0 && triangles <= faces, String(triangles))
  assert.ok(count <= instances, String(count))
}

function mockSigns(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document')
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'document', previous)
    else delete globalThis.document
  })
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {}, fillRect() {} }) }) }
}

test('the restaurant terrace stays outside the crossing and below the canopy', t => {
  const site = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0003726')
  assert.equal(kingPatio(batch(), lot, false, []), undefined)
  assert.equal(kingPatio(batch(), { ...site, p: site.p.slice(1) }, false, []), undefined)
  mockSigns(t)
  for (const near of [false, true]) {
    const b = batch(), owned = []
    const [hall, entry, terrace, canopy] = kingPatio(b, site, near, owned)
    assert.deepEqual(hall.p, site.p)
    assert.ok(entry.top > hall.top && entry.base === hall.top)
    assert.ok(canopy.base - terrace.top > 2.5)
    assert.ok(contains(terrace.p, ...kingPoint(34, 23)))
    assert.ok(contains(canopy.p, ...kingPoint(34, 23)))
    for (const { p } of [terrace, canopy]) {
      for (const [x, z] of p) {
        assert.ok((1490.53 - x) * 0.586 + (1605.54 - z) * 0.81 > 21)
        assert.ok((1490.53 - x) * 0.81 + (z - 1605.54) * 0.586 > 11)
      }
    }
    assert.equal(owned.length, near ? 1 : 0)
    assert.equal(b.surfaces.has('king-patio'), near)
    checkBudget(b, near ? 950 : 140, near ? 210 : 6)
  }
})

test('the apartment podium retains the original footprint with a lower rear notch', () => {
  const site = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0005658')
  assert.equal(secondApartments(batch(), lot, true), undefined)
  assert.equal(secondApartments(batch(), { ...site, p: site.p.slice(1) }, true), undefined)
  for (const near of [true, false]) {
    const b = batch()
    const [base, upper] = secondApartments(b, site, near)
    assert.deepEqual(base.p, site.p)
    assert.equal(upper.base, base.top)
    assert.ok(upper.top > 34 && upper.top < 35.5)
    assert.ok(contains(base.p, ...kingPoint(40, 48)))
    assert.equal(contains(upper.p, ...kingPoint(40, 48)), false)
    assert.ok(contains(upper.p, ...kingPoint(40, 54)))
    checkBudget(b, near ? 1500 : 340, near ? 85 : 3)
  }
})

test('the Townsend Building keeps the original walls and roof structures at both distances', t => {
  mockSigns(t)
  const site = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0001103')
  assert.equal(townsendBuilding(batch(), lot, false, []), undefined)
  assert.equal(townsendBuilding(batch(), { ...site, p: site.p.slice(1) }, false, []), undefined)
  for (const near of [false, true]) {
    const b = new Batch({ at: (x, z) => z > 1600 ? 4.71 : 7.22 }, {}), owned = []
    const [main, ...roofs] = townsendBuilding(b, site, near, owned)
    assert.deepEqual(main.p, site.p)
    assert.equal(roofs.length, 4)
    for (const roof of roofs) {
      assert.equal(roof.base, main.top)
      assert.ok(roof.p.every(([x,z]) => contains(site.p, x, z)))
    }
    assert.equal(owned.length, near ? 1 : 0)
    if (near) {
      // The rear doors use the local grade independently of King Street.
      const coords = b.surfaces.get('flat').xyz
      for (const floor of [4.84, 7.35]) assert.ok(coords.some((y, i) => i % 3 === 1 && Math.abs(y - floor) < 0.001))
    }
    checkBudget(b, near ? 2300 : 530, near ? 280 : 8)
  }
})

test('the recessed Garcia and Maggini entrance stays open below the sign', t => {
  mockSigns(t)
  const site = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0001817')
  assert.equal(garciaWarehouse(batch(), lot, false, []), undefined)
  assert.equal(garciaWarehouse(batch(), { ...site, p: site.p.slice(1) }, false, []), undefined)
  for (const near of [false, true]) {
    const b = batch(), owned = []
    const [base, upper] = garciaWarehouse(b, site, near, owned)
    assert.deepEqual(upper.p, site.p)
    assert.equal(base.top, upper.base)
    assert.ok(contains(upper.p, ...kingPoint(110, 24)))
    assert.ok(!contains(base.p, ...kingPoint(110, 24)))
    assert.ok(contains(base.p, ...kingPoint(110, 28)))
    assert.equal(owned.length, near ? 2 : 0)
    if (near) {
      const uv = b.surfaces.get('king-boards').uv
      assert.deepEqual([uv[0], uv[2], uv[8], uv[10]], [0, 0.5, 0.5, 1])
    }
    checkBudget(b, near ? 900 : 280, near ? 65 : 6)
  }
})

test('VIA replaces the old low roof, steps down at the rear and keeps the alley clear', t => {
  mockSigns(t)
  const site = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0004743')
  assert.equal(hotelVia(batch(), lot, true, []), undefined)
  assert.equal(hotelVia(batch(), { ...site, p: site.p.slice(1) }, false, []), undefined)
  for (const near of [false, true]) {
    const b = batch(), owned = []
    const [base, tower, plant] = hotelVia(b, site, near, owned)
    assert.deepEqual(base.p, site.p)
    assert.equal(base.top, tower.base)
    assert.equal(tower.top, plant.base)
    assert.ok(tower.top > 41 && tower.top < 42)
    assert.ok(plant.p.every(([x,z]) => contains(tower.p, x, z)))
    assert.ok(contains(tower.p, ...kingPoint(129, 33)))
    assert.ok(contains(base.p, ...kingPoint(129, 57)))
    assert.equal(contains(tower.p, ...kingPoint(129, 57)), false)
    assert.equal(contains(base.p, ...kingPoint(138, 34)), false)
    assert.equal(owned.length, near ? 2 : 0)
    checkBudget(b, near ? 1650 : 360, near ? 80 : 5)
  }
})

test('the brick garage keeps the King and Townsend thresholds on their own grades', t => {
  mockSigns(t)
  const site = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0000645')
  assert.equal(kingGarage(batch(), lot, true, []), undefined)
  assert.equal(kingGarage(batch(), { ...site, p: site.p.slice(1) }, true, []), undefined)
  for (const near of [false, true]) {
    const b = new Batch({ at: (x, z) => z > 1640 ? 4.71 : 6.12 }, {}), owned = []
    const [main, ...roofs] = kingGarage(b, site, near, owned)
    assert.deepEqual(main.p, site.p)
    assert.equal(contains(main.p, ...kingPoint(138, 34)), false)
    assert.ok(roofs.length === 2 && roofs.every(r => r.base === main.top && r.p.every(([x,z]) => contains(main.p, x, z))))
    assert.equal(owned.length, near ? 7 : 0)
    assert.equal(b.surfaces.has('king-leasing'), near)
    const coords = b.surfaces.get('flat').xyz
    for (const y of [4.51, 5.92]) assert.ok(coords.some((v, i) => i % 3 === 1 && Math.abs(v - y) < 0.001))
    checkBudget(b, near ? 3250 : 780, near ? 140 : 9)
  }
})

test('135 and 139 Townsend retain separate footprints, street grades and roof heights', t => {
  mockSigns(t)
  const sites = JSON.parse(readFileSync('public/world/5_6.json')).b
  assert.equal(townsendOffices(batch(), lot, false, []), undefined)
  for (const [id, key, roof] of [['0002604','townsend-139',31.92],['0002920','townsend-sap',28.69]]) {
    const site = sites.find(b => b.id === id)
    assert.equal(townsendOffices(batch(), {...site, p: site.p.slice(1)}, true, []), undefined)
    for (const near of [false, true]) {
      const b = new Batch({at: () => 6.18}, {}), owned = []
      const [main, ...plant] = townsendOffices(b, site, near, owned)
      assert.deepEqual(main.p, site.p)
      assert.equal(main.top, roof)
      assert.equal(plant.length, id === '0002604' ? 3 : 0)
      for (const r of plant) assert.ok(r.base === roof && r.p.every(([x,z]) => contains(main.p, x, z)))
      assert.equal(b.surfaces.has(key), near)
      assert.equal(owned.length, near ? 1 : 0)
      checkBudget(b, near ? 1500 : 330, near ? 135 : 4)
    }
  }
})

test('the narrow Townsend frontage excludes the neighboring wall from its source photo', () => {
  const b = batch(), key = '0006227-2'
  const w = new Wall(b, 1396.1, 1543.15, 1384.43, 1551.77)
  assert.equal(townsendPhoto(w, key, 'replacement', 5.28, 6.15, 19.24), false)
  assert.equal(b.surfaces.size, 0)
  assert.equal(townsendPhoto(w, key, '1370409137838304', 5.28, 6.15, 19.24), true)
  const uv = b.surfaces.get(key).uv.filter((_, i) => i % 2 === 0)
  assert.ok(Math.min(...uv) > 0 && Math.max(...uv) < 0.75)
  checkBudget(b, 110, 2)
})

test('King frontages preserve the two recesses and restrict photo crops to close views', t => {
  mockSigns(t)
  const sites = JSON.parse(readFileSync('public/world/5_6.json')).b
  for (const [id, make, faces, instances, textures, source] of [
    ['0002549', king188, [340,1080], [66,160], 2],
    ['0003007', kingArcade, [500,2640], [15,84], 1, '25073152618948531'],
    ['0007874', baseballCorner, [72,405], [4,25], 1, '713704638367978'],
  ]) {
    const site = sites.find(b => b.id === id)
    assert.equal(make(batch(), lot, false, []), undefined)
    assert.equal(make(batch(), {...site, p: site.p.slice(1)}, false, []), undefined)
    for (const near of [false, true]) {
      const b = batch(), owned = [], requests = []
      const parts = make(b, site, near, owned, (key, photo) => {
        requests.push(photo)
        return true
      })
      assert.equal(owned.length, near ? textures : 0)
      assert.deepEqual(requests, near && source ? [source] : [])
      checkBudget(b, faces[+near], instances[+near])
      if (id !== '0007874') {
        const [ground, upper] = parts
        assert.deepEqual(upper.p, site.p)
        assert.equal(ground.top, upper.base)
        const pt = kingPoint(id === '0002549' ? 224 : 195, 22.7)
        assert.ok(contains(upper.p, ...pt))
        assert.equal(contains(ground.p, ...pt), false)
      }
    }
  }
})

test('Third and King lamp sits on its housing and the bicycle crossing follows the curb shift', () => {
  const site = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0007874')
  const w = new Wall(batch(), ...site.p[9], ...site.p[0])
  const h = thirdKingSignal(() => 5.35)
  const [x,y,z] = w.pt(3.2, 5.35 + 0.12 + 4.61, 4.31)
  assert.ok(Math.hypot(h.x - x, h.y - y, h.z - z) < 0.001)
  assert.ok(Math.abs(Math.cos(h.angle) + w.dz) < 1e-5)
  const rectangles = []
  paintThirdKing({save(){},restore(){},rotate(){},translate(){},fillRect(...r){rectangles.push(r)}})
  const dashes = rectangles.filter(r => r[2] === 1.94)
  assert.equal(dashes.length, 8)
  assert.ok(dashes[0][0] > 7 && dashes.at(-1)[0] < 5.3)
  assert.ok(dashes.every(([u,v,width]) => u > 5 && v >= -13 && v < 18 && u + width < 9.74))
})


test('Third and Townsend hotel replaces the obsolete footprint at both distances', t => {
  mockSigns(t)
  const original = JSON.parse(readFileSync('public/world/4_6.json')).b.find(v => v.id === '0016436')
  assert.equal(hotelPlan({...original,id:'0001773'}), undefined)
  assert.equal(thirdTownsend(batch(),original,false,[]), undefined)
  const hotel = hotelPlan(original)
  assert.equal(hotel.top,44.6)
  for (const near of [true,false]) {
    const b = batch()
    const parts = thirdTownsend(b,hotel,near,[])
    assert.deepEqual(parts.map(part => part.top),[31.25,39.4,44.6,42.25])
    assert.deepEqual(parts[0].p,hotel.p)
    assert.ok(contains(hotel.p,1243,1700))
    assert.ok(!contains(original.p,1243,1700))
    checkBudget(b,near ? 3050 : 430,20)
  }
})

test('Townsend garage has a four metre recess below the upper floors', t => {
  mockSigns(t)
  const site = JSON.parse(readFileSync('public/world/5_6.json')).b.find(v => v.id === '0001773')
  for (const near of [true,false]) {
    const b = batch()
    const [ground,upper] = townsendGarage(b,site,near,[])
    const w = new Wall(b,...site.p[4],...site.p[5])
    const [x,,z] = w.pt(5,6,-4)
    assert.ok(!contains(ground.p,x,z))
    assert.ok(contains(upper.p,x,z))
    checkBudget(b,near ? 1900 : 400,26)
  }
})

test('Third bicycle crossing connects to the lane before the corner', () => {
  const paint = []
  paintThirdTownsend({save(){},restore(){},translate(){},rotate(){},fillRect(...r){ paint.push(r) }})
  assert.equal(paint.filter(r => r[3] === 1.88 && r[2] > 3).length,5)
  assert.ok(paint.some(([x,y,w,h]) => x < 7.25 && x+w >= 9.23 && y < 9.6 && y+h > 9.6))
})

test('north Townsend garage images omit neighbouring walls and reach grade', () => {
  for (const [key,source,left,x,z,endX,endZ] of [
    ['0002044-2','1713157012739154',0.23,1305.81,1578.15,1318.5,1569],
    ['0003021-0','3648978492073464',0.11,1320.23,1568.8,1336.91,1555.82],
  ]) {
    const b = batch(), w = new Wall(b,x,z,endX,endZ)
    assert.equal(northTownsendPhoto(w,key,'new photo',7,17),false)
    assert.equal(b.surfaces.size,0)
    assert.ok(northTownsendPhoto(w,key,source,7,17))
    const { uv, xyz } = b.surfaces.get(key)
    assert.ok(uv.every((v,i) => v >= (i%2 ? 0.12 : left) && v <= 1))
    assert.ok(Math.min(...xyz.filter((_,i) => i%3 === 1)) < 7)
    checkBudget(b,32,3)
  }
})

test('164 Townsend uses its own entrance and three full garage panels', () => {
  const b = batch(), w = new Wall(b,1269.52,1604.82,1283.23,1594.86)
  assert.equal(townsend164(w,'new',7,16),false)
  assert.ok(townsend164(w,'752310547611055',7,16))
  const s = b.surfaces.get('0002005-0')
  assert.equal(s.index.length,24)
  assert.ok(s.uv.every((v,i) => i%2 || v >= 0.19))
  checkBudget(b,8,1)
})

test('the east tower requires both original photos and uses only the adjacent margin', () => {
  const b = batch(), w = new Wall(b,1283.23,1594.86,1305.81,1578.15)
  assert.equal(townsendTowersPhoto(w,'1264286958507753',undefined,7,16),false)
  assert.equal(b.surfaces.size,0)
  assert.ok(townsendTowersPhoto(w,'1264286958507753','1713157012739154',7,16))
  assert.ok(b.surfaces.get('0002044-2').uv.every((v,i) => i%2 || v < 0.23))
  assert.ok(b.surfaces.has('0001102-1'))
  checkBudget(b,4,3)
})

test('Clarence warehouse separates the low gable from the taller rear wing', () => {
  const site = JSON.parse(readFileSync('public/world/4_6.json')).b.find(v => v.id === '0001245')
  assert.equal(clarenceWarehouse(batch(),{...site,id:'0003782'},true),undefined)
  for (const near of [true,false]) {
    const b = batch()
    const parts = clarenceWarehouse(b,site,near)
    assert.equal(parts[0].top,13.94)
    assert.equal(parts.at(-2).top,22.86)
    assert.equal(parts.at(-1).top,26.47)
    assert.ok(contains(parts[0].p,1259,1609))
    assert.ok(!contains(parts.at(-2).p,1259,1609))
    checkBudget(b,near ? 1100 : 310,100)
  }
})

test('Clarence Place retains an unstriped approach and arched side windows at 180', () => {
  assert.ok(unstripedClarence(1196.91,1556.24,1252.5,1633.3))
  assert.ok(!unstripedClarence(1196.91,1556.24,1252.5,1634))
  const b = batch()
  assert.ok(clarenceSide(new Wall(b,1240.01,1625.21,1217.78,1594.89),6,21.35,true))
  const front = new Wall(b,1222.24,1637.82,1240.01,1625.21)
  assert.equal(townsend180(front,'other',7,21.35),false)
  assert.ok(townsend180(front,'1723161938333092',7,21.35))
  assert.ok(b.surfaces.get('0003782-3').uv.every((v,i) => i%2 === 0 || v >= 0.15))
  checkBudget(b,750,45)
})

test('Third and Townsend store keeps the surveyed shell and uses a single close-range lettering sheet', t => {
  mockSigns(t)
  const site = JSON.parse(readFileSync('public/world/4_6.json')).b.find(v => v.id === '0005523')
  assert.equal(townsendStore(batch(),{...site,id:'0009133'},true,[]),undefined)
  for (const near of [true,false]) {
    const b = batch(), owned = []
    const [shell] = townsendStore(b,site,near,owned)
    assert.deepEqual(shell.p,site.p)
    assert.equal(shell.top,site.top)
    assert.equal(owned.length,Number(near))
    assert.equal(b.surfaces.has('third-townsend-store'),near)
    checkBudget(b,near ? 175 : 70,55)
    for (const material of owned) material.dispose()
  }
})

test('Third and Brannan keeps both faces aligned and guards replacement photos', () => {
  const site = JSON.parse(readFileSync('public/world/4_6.json')).b.find(v => v.id === '0004051')
  for (const near of [true,false]) {
    const b = batch()
    const walls = site.p.slice(0,3).map((p,i)=>new Wall(b,...p,...site.p[i+1]))
    for (const i of [0,1]) assert.ok(brannanReturn(walls[i],i,6,site.top,near))
    assert.equal(brannanReturn(walls[2],1,6,site.top,near),false)
    assert.equal(thirdIndustrial(walls[2],'new',7,site.top),false)
    assert.ok(thirdIndustrial(walls[2],'1462094381499666',7,site.top))
    checkBudget(b,near ? 280 : 60,12)
  }
})

test('Brannan industrial row keeps surveyed roofs and footprints at both distances', t => {
  mockSigns(t)
  const sites = ['4_5','5_5'].flatMap(tile => JSON.parse(readFileSync(`public/world/${tile}.json`)).b)
  for (const [id,top] of Object.entries({'0006271':22.68,'0007711':23.75,'0002174':29.5,'0008516':19.77,'0002471':32.48,'0002332':34.2,'0000517':31.4,'0001461':14.35,'0001907':19.1,'0002014':19.3,'0001639':31.15})) {
    const site = sites.find(v => v.id === id)
    assert.equal(brannanRow(batch(), {...site,p:site.p.slice(1)}, true, []), undefined)
    for (const near of [true,false]) {
      const b = batch(), owned = []
      const [main] = brannanRow(b,site,near,owned)
      assert.deepEqual(main.p,site.p)
      assert.equal(main.top,top)
      const [close,far,instances] = {
        '0006271':[1100,200,100],
        '0002471':[3500,740,150],
        '0002332':[2700,740,120],
        '0002174':[2500,520,100],
        '0008516':[160,130,10],
      }[id] ?? [950,360,120]
      checkBudget(b,near ? close : far,instances)
      for (const m of owned) m.dispose()
    }
  }
})

test('South Park shelter sits on the west island clear of the cycle bypass', () => {
  const b = batch()
  const posts = secondPlatform(b, {box: (...args) => args},true)
  assert.equal(posts.length,2)
  const xyz = b.surfaces.get('flat').xyz
  for (let i=0;i<xyz.length;i+=3) {
    const u = -.812*(xyz[i]-1269.73)+.584*(xyz[i+2]-1299.38)
    assert.ok(u>4 && u<6.62,String(u))
  }
})

test('Brannan gate leaves an open court before the rear roof', t => {
  mockSigns(t)
  const site = JSON.parse(readFileSync('public/world/4_5.json')).b.find(v=>v.id==='0135574')
  for (const near of [true,false]) {
    const b=batch(), owned=[]
    const [rear,gate] = brannanRow(b,site,near,owned)
    const w = new Wall(b,...site.p[1],...site.p[2])
    const [x,,z] = w.pt(w.len/2,0,-4)
    assert.equal(rear.top,17.48)
    assert.equal(gate.top,14.18)
    for (const part of [rear,gate]) assert.ok(!contains(part.p,x,z))
    checkBudget(b,60,10)
    for (const m of owned) m.dispose()
  }
})

test('340 Brannan has a walkable recessed entrance with a solid pillar and planter', t => {
  mockSigns(t)
  const site = JSON.parse(readFileSync('public/world/4_5.json')).b.find(v=>v.id==='0003676')
  for (const near of [true,false]) {
    const b=batch(), owned=[]
    const [base,upper,cap,column,planter] = brannanRow(b,site,near,owned)
    const w=new Wall(b,...site.p[2],...site.p[3])
    const inside=(part,u,d)=>{
      const [x,,z]=w.pt(w.len/2+u,0,-d)
      return contains(part.p,x,z)
    }
    assert.equal(upper.top,26.05)
    assert.equal(cap.top,28.6)
    assert.ok(inside(column,0,0.24) && inside(planter,2.7,1))
    assert.ok(inside(base,-2,2.5) && !inside(base,-2,1))
    checkBudget(b,near ? 350 : 180,30)
    for (const m of owned) m.dispose()
  }
})

test('Brannan mural belongs only to the narrow red frontage', () => {
  const lots=JSON.parse(readFileSync('public/world/4_5.json')).b
  for (const id of ['0037428','0007166']) {
    const site=lots.find(v=>v.id===id)
    for (const near of [true,false]) {
      const b=batch()
      const [main,...raised]=brannanRow(b,site,near,[],()=>true)
      const red=id==='0037428'
      assert.equal(main.top,red ? 18.16 : 14.82)
      assert.equal(b.surfaces.has('0007166-3'),near && red)
      if (!red) assert.equal(raised[0].top,16.64)
      checkBudget(b,near ? 250 : 140,10)
    }
  }
})

test('Varney Place lots have separate Brannan frontages and surveyed roof levels', t => {
  mockSigns(t)
  const lots=JSON.parse(readFileSync('public/world/4_5.json')).b
  const hallCount={'0007304':2,'0046862':1}
  for(const [id,top] of Object.entries({'0007304':19.54,'0046862':16.72,'0033316':16.51,'0003446':22.79})) {
    const site=lots.find(v=>v.id===id)
    assert.equal(varneyFronts(batch(),{...site,p:site.p.slice(1)},true,[]),undefined)
    for(const near of [true,false]) {
      const b=batch(), owned=[]
      const [roof]=varneyFronts(b,site,near,owned)
      assert.equal(roof.top,top)
      assert.deepEqual(roof.p,site.p)
      assert.equal(owned.length,near ? (hallCount[id] ?? 0) : 0)
      checkBudget(b,near ? 680 : 100,32)
      for(const m of owned) m.dispose()
    }
  }
})

test('Third and Brannan shops share one near atlas and no far textures', t => {
  mockSigns(t)
  const site=JSON.parse(readFileSync('public/world/4_6.json')).b.find(v=>v.id==='0007274')
  for(const near of [true,false]) {
    const b=batch(), owned=[]
    const [roof]=varneyFronts(b,site,near,owned)
    assert.equal(roof.top,site.top)
    assert.deepEqual(roof.p,site.p)
    assert.equal(owned.length,near ? 1 : 0)
    checkBudget(b,near ? 280 : 140,14)
    for(const m of owned) m.dispose()
  }
})

test('Ritch corner preserves the higher middle roof without per-building textures',()=>{
  const lots=JSON.parse(readFileSync('public/world/4_6.json')).b
  for(const id of ['0027442','0030230','0032909']){
    const site=lots.find(v=>v.id===id)
    for(const near of [true,false]){
      const b=batch(), owned=[]
      const [roof]=varneyFronts(b,site,near,owned)
      assert.equal(roof.top,id==='0030230' ? 19.72 : 16.81)
      assert.equal(owned.length,0)
      checkBudget(b,near ? 150 : 70,12)
    }
  }
})

test('Third Street row separates brick lofts from two lower shop roofs',()=>{
  const lots=JSON.parse(readFileSync('public/world/4_5.json')).b
  for(const [id,top] of Object.entries({'0001274':18.4,'0016827':13.2,'0002778':13.4})){
    const site=lots.find(v=>v.id===id)
    for(const near of [true,false]){
      const b=batch(), owned=[]
      const [roof]=varneyFronts(b,site,near,owned)
      assert.equal(roof.top,top)
      assert.deepEqual(roof.p,site.p)
      assert.equal(owned.length,0)
      checkBudget(b,near ? 360 : 150,64)
    }
  }
})

test('South Brannan industrial fronts retain their roof step and low detail budgets',()=>{
  const lots=JSON.parse(readFileSync('public/world/4_6.json')).b
  for(const [id,top] of Object.entries({'0003387':16.08,'0000949':14.4})){
    const site=lots.find(v=>v.id===id)
    for(const near of [true,false]){
      const b=batch(), owned=[]
      const [roof]=varneyFronts(b,site,near,owned)
      assert.equal(roof.top,top)
      assert.deepEqual(roof.p,site.p)
      assert.equal(owned.length,0)
      checkBudget(b,near ? 180 : 74,3)
    }
  }
})

test('Local Tap and narrow Brannan neighbor use only one close-up sign', t=>{
  mockSigns(t)
  const lots=JSON.parse(readFileSync('public/world/4_6.json')).b
  for(const [id,top] of Object.entries({'0035580':15.6,'0022641':13.4})){
    const site=lots.find(v=>v.id===id)
    for(const near of [true,false]){
      const b=batch(), owned=[]
      const [roof]=varneyFronts(b,site,near,owned)
      assert.equal(roof.top,top)
      assert.equal(owned.length,near && id==='0035580' ? 1 : 0)
      checkBudget(b,near ? 180 : 72,2)
      for(const m of owned) m.dispose()
    }
  }
})

test('Third Street industrial pair keeps the roof step and drops fire escapes at distance',()=>{
  const lots=JSON.parse(readFileSync('public/world/4_6.json')).b
  for(const [id,top] of Object.entries({'0001270':16.4,'0001081':22.56})){
    const site=lots.find(v=>v.id===id)
    for(const near of [true,false]){
      const b=batch(), owned=[]
      const [roof]=varneyFronts(b,site,near,owned)
      assert.equal(roof.top,top)
      assert.deepEqual(roof.p,site.p)
      assert.equal(owned.length,0)
      checkBudget(b,near ? 860 : 220,near ? 130 : 2)
    }
  }
})

test('Townsend corners keep their photo frontage separate from side walls',()=>{
  const lots=JSON.parse(readFileSync('public/world/4_6.json')).b
  for(const id of ['0002210','0006267']){
    const lot=lots.find(v=>v.id===id)
    for(const near of [true,false]){
      const b=batch(), w=new Wall(b,...lot.p[1],...lot.p[2])
      assert.equal(townsendReturns(w,id,0,lot.base,lot.top,near),false)
      assert.equal(townsendReturns(w,id,1,lot.base,lot.top,near),true)
      checkBudget(b,near ? 300 : 84,near ? 64 : 1)
    }
  }
  const lot=lots.find(v=>v.id==='0002210')
  const b=batch(), w=new Wall(b,...lot.p[0],...lot.p[1])
  assert.equal(northTownsendPhoto(w,'0002210-0','changed',7,27),false)
  assert.equal(northTownsendPhoto(w,'0002210-0','4211364599108605',7,27),true)
  assert.ok(Math.min(...b.surfaces.get('0002210-0').uv)>-0.01)
  checkBudget(b,60,1)
})

test('Townsend at Lusk steps back above the parapet and Clyde excludes the next building',()=>{
  const lots=JSON.parse(readFileSync('public/world/4_6.json')).b
  const tower=lots.find(v=>v.id==='0003464')
  for(const near of [true,false]){
    const b=batch(), parts=townsendOffices(b,tower,near,[])
    assert.deepEqual(parts.map(v=>v.top),[27.18,31.25,35.76,8.64,8.64,14.1])
    checkBudget(b,near ? 710 : 310,near ? 55 : 1)
  }
  const p=lots.find(v=>v.id==='0002834').p
  const b=batch(), w=new Wall(b,...p[3],...p[0])
  assert.equal(northTownsendPhoto(w,'0002834-3','different',6,14),false)
  assert.ok(northTownsendPhoto(w,'0002834-3','1108405397926479',6,14))
  assert.ok(b.surfaces.get('0002834-3').uv.every((v,i)=>i%2 || v>=0.28))
  checkBudget(b,40,14)
})

test('Townsend warehouse shares glass blocks and draws furniture panels only nearby',t=>{
  mockSigns(t)
  const site=JSON.parse(readFileSync('public/world/4_7.json')).b.find(v=>v.id==='0003204')
  for(const near of [true,false]){
    const b=batch(), owned=[]
    const [roof]=buttercupWarehouse(b,site,near,owned)
    assert.equal(roof.top,12.65)
    assert.equal(owned.length,2*Number(near))
    assert.equal(b.surfaces.has('townsend-furniture'),near)
    checkBudget(b,near ? 560 : 130,0)
    for(const m of owned) m.dispose()
  }
})

test('Fourth workshops step down toward Townsend with one nearby sign', t => {
  mockSigns(t)
  const lot = JSON.parse(readFileSync('public/world/3_7.json')).b.find(v=>v.id==='0001787')
  for (const near of [true,false]) {
    const b=batch(), owned=[]
    const parts=fourthWorkshops(b,lot,near,owned)
    assert.deepEqual(parts.map(p=>p.top),[13.5,9.55,7.65])
    assert.equal(owned.length,Number(near))
    checkBudget(b,near ? 360 : 80,0)
    for (const m of owned) m.dispose()
  }
})

test('Fourth and Brannan retains the footprint and drops railings at distance', () => {
  const lot = JSON.parse(readFileSync('public/world/3_6.json')).b.find(v=>v.id==='0000596')
  for (const near of [true,false]) {
    const b=batch()
    const [shell,room]=fourthBrannan(b,lot,near)
    assert.deepEqual(shell.p,lot.p)
    assert.equal(room.base,shell.top)
    assert.ok(room.p.every(p=>contains(lot.p,...p)))
    checkBudget(b,near ? 2400 : 420,near ? 30 : 6)
  }
})
