import assert from 'node:assert/strict'

// Exercise cloning, headsign replacement, coach orientation and retirement on
// the game's own renderer, without relying on the availability of live buses.
export async function checkFleet(page) {
  const result = await page.evaluate(() => {
    const street = demo.traffic.street
    const sample = (id, kind, route, routeName, destination) => ({
      id,
      kind,
      route,
      routeName,
      destination,
      next: '',
      x: 17,
      z: 0,
      dx: 1,
      dz: 0,
      speed: 0,
      source: 'Schedule',
    })
    const outbound = sample('out', 'tram', 'N', 'JUDAH', 'Ocean Beach')
    const inbound = sample('in', 'tram', 'N', 'JUDAH', 'Caltrain/Ballpark')
    const samples = [
      outbound,
      inbound,
      sample('f', 'tram', 'F', 'Market & Wharves', 'Castro'),
      sample('1', 'bus', '1', 'California', 'Drumm + Clay'),
      sample('38', 'bus', '38R', 'Geary Rapid', 'Transit Center'),
      sample('ca', 'cable', 'CA', '', 'Van Ness & California'),
      sample('pm', 'cable', 'PM', '', 'Bay & Taylor'),
      sample('ph', 'cable', 'PH', '', 'Beach & Hyde'),
      sample('caltrain-M404', 'caltrain', 'Limited', '', 'San Jose Diridon'),
      sample('bart', 'bart', 'Red-N', '', 'SFO / SF / Richmond'),
    ]
    street.set(samples, true)
    const board = (id, role) => street.active.get(id).mesh.getObjectByName('destination-' + role)
    const read = (id, role) => board(id, role)?.material.name ?? null
    const labels = [...street.active.keys()].map((id) => [
      id,
      read(id, 'front'),
      read(id, 'side'),
      read(id, 'rear'),
      read(id, 'blade'),
      read(id, 'plaque'),
    ])
    const old = board('out', 'front').material
    const reused = old === board('out-coach-1', 'front').material
    const turned = Math.abs(board('out-coach-1', 'front').quaternion.y) > 0.999
    let releases = 0
    old.map.addEventListener('dispose', () => releases++)
    street.set([{ ...outbound, destination: 'Folsom' }, inbound])
    const change = [read('out', 'front'), read('out-coach-1', 'side'), read('in', 'front')]
    street.set([])
    return { labels, reused, turned, releases, change, remaining: street.displays.active.size }
  })
  const cars = Object.fromEntries(result.labels.map(([key, ...boards]) => [key, boards]))
  assert.ok(result.turned && result.reused, JSON.stringify(result))
  assert.equal(result.releases, 1)
  assert.equal(result.remaining, 0)
  assert.deepEqual(result.change, [
    'N · JUDAH · FOLSOM',
    'N · JUDAH · FOLSOM',
    'N · JUDAH · CALTRAIN/BALLPARK',
  ])
  assert.equal(cars.out[0], 'N · JUDAH · OCEAN BEACH')
  assert.equal(cars.f[0], 'F · CASTRO')
  assert.equal(cars['1'][0], '1 · CALIFORNIA · DRUMM & CLAY')
  assert.equal(cars['1'][1], cars['1'][0])
  assert.equal(cars['1'][2], '1')
  assert.equal(cars['38-coach-1'][2], '38R')
  assert.match(cars.ca[4], /VAN NESS/)
  assert.match(cars.pm[3], /MASON/)
  assert.match(cars.ph[3], /HYDE/)
  for (const [id, n, label] of [
    ['caltrain-M404', 7, '404 · SAN JOSE DIRIDON · LIMITED'],
    ['bart', 6, 'RICHMOND #ff3931'],
  ]) {
    for (let j = 0; j < n; j++) {
      const car = cars[j ? id + '-coach-' + j : id]
      assert.equal(car[1], label)
      assert.equal(car[0], j === 0 || j === n - 1 ? label : null)
    }
  }
}
