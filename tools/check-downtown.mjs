import assert from 'node:assert/strict'

export async function checkDowntown(page) {
  await checkGuerrero(page)
  await checkBalboa(page)
  await checkBridgeTheatre(page)
  await checkGeary(page)
  await checkAvenueSteps(page)
  await checkHouseSteps(page)
  await checkFulton(page)
  await checkRaisedEntrances(page)
  await checkStreetRoutes(page)
  await checkCrosstown(page)
  const results = await page.evaluate(async () => {
    const { city, walker, world } = demo
    const { surfaceAt } = await import('/tools/park-ray.ts')
    const hit = (name, x, z) => surfaceAt(city.getObjectByName(name), x, z)
    // Walk north along the mapped pedestrian path, between the beds and the court.
    await world.arrive(1055, 228, true)
    for (let i = 0; i < 230; i++) walker.tick(-0.587, -0.81, 6)
    const beale = Math.hypot(walker.position.x - 1055, walker.position.z - 228)
    const passages = []
    for (const [x, z] of [
      [1080, 376],
      [960, 409],
    ]) {
      await world.arrive(x, z, true)
      // These walks follow bus lanes. The synchronous physics loop freezes
      // any scheduled vehicle in place for the whole traverse. Isolate the
      // static clearance check, then restore traffic before the next frame.
      const { street, samples } = demo.traffic
      street.set([])
      let error = 0
      try {
        walker.spawn(x, z)
        for (let i = 0; i < 950; i++) {
          walker.tick(0.586, 0.81, 6)
          const p = walker.position
          error = Math.max(error, Math.abs(p.y - 0.88 - world.terrain.at(p.x, p.z)))
        }
        passages.push({ x, z, distance: Math.hypot(walker.position.x - x, walker.position.z - z), error })
      } finally {
        street.set(samples, true)
      }
    }
    const park = hit('Salesforce Park', 1114, 422)
    const square = hit('Union Square', 72, 473)[1] - world.terrain.at(72, 473)
    const wall = hit('Yerba Buena Gardens', 479, 916)[1]
    const hall = 'San Francisco City Hall'
    const steps = []
    for (const sign of [1, -1]) {
      const x = -1098 + sign * 59
      await world.arrive(x, 1260, true)
      const y = walker.position.y
      for (let i = 0; i < 260; i++) walker.tick(-sign, 0, 3)
      const p = walker.position
      steps.push([sign * (x - p.x), p.y - y, Math.abs(p.y - 0.88 - hit(hall, p.x, p.z)[1])])
    }
    const center = hit(hall, -1098, 1260)[1]
    const blocks = Array.from(world.loaded.values()).flatMap((b) => b.data.b.map((b) => b.id))
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 250
    const g = canvas.getContext('2d')
    const { spaces } = world.land
    const field = spaces.data.fields.find((f) => f.id === 409344753)
    const [x, z] = field.frame
    const u = Math.floor(x / 250) * 250,
      v = Math.floor(z / 250) * 250
    g.translate(-u, -v)
    spaces.paint(g, u, v)
    const alpha = g.getImageData(x - u, z - v, 1, 1).data[3]
    g.clearRect(u, v, 250, 250)
    spaces.paint(g, u, v, true)
    const inset = Array.from(g.getImageData(x - u, z - v, 1, 1).data)
    return {
      beale,
      passages,
      park,
      square,
      wall,
      steps,
      center,
      roof: world.roofAt(-1098, 1260),
      rebuilt: blocks.includes('central-hall') && !blocks.includes('0000041'),
      alpha,
      inset,
    }
  })
  assert.ok(results.beale > 21, JSON.stringify(results))
  for (const p of results.passages) assert.ok(p.distance > 92 && p.error < 0.35, JSON.stringify(p))
  assert.equal(results.park[0], 'park-loop')
  assert.ok(Math.abs(results.park[1] - 26.6) < 0.02)
  assert.ok(results.square > 30 && results.square < 31)
  assert.ok(results.wall > 18 && results.wall < 20)
  assert.ok(
    results.rebuilt &&
      Math.abs(results.center - 113.13) < 0.01 &&
      Math.abs(results.center - results.roof) < 0.01,
  )
  for (const [distance, rise, error] of results.steps)
    assert.ok(distance > 8 && distance < 9.5 && rise > 2.4 && error < 0.23, JSON.stringify(results.steps))
  assert.equal(results.alpha, 255)
  assert.deepEqual(results.inset, [52, 103, 88, 255])
  console.log(
    'First and Fremont under the roof garden, Dewey Monument, MLK Memorial, both City Hall stairways, dome, sports ground and inset passed.',
  )
}

async function checkCrosstown(page) {
  const result = await page.evaluate(async () => {
    const { city, walker, world } = demo
    const { surfaceAt, elevations } = await import('/tools/park-ray.ts')
    const nave = city.getObjectByName('St. Mary’s Cathedral')
    const plaza = city.getObjectByName('Japantown Peace Plaza')
    const ids = () => Array.from(world.loaded.values()).flatMap((b) => b.data.b.map((b) => b.id))
    const walk = async (x, z, dx, dz, count) => {
      await world.arrive(x, z, true)
      const y = walker.position.y
      let drift = 0
      for (let i = 0; i < count; i++) {
        walker.tick(dx, dz, 4)
        const p = walker.position
        drift = Math.max(drift, Math.abs(p.y - 0.88 - walker.at(p.x, p.z)))
      }
      const p = walker.position
      return { distance: (p.x - x) * dx + (p.z - z) * dz, rise: p.y - y, drift }
    }
    const west = await walk(-1615, 631, 1, 0, 300)
    const east = await walk(-1473, 631, -1, 0, 270)
    const front = await walk(-1546, 532, 0, 1, 965)
    const roof = surfaceAt(nave, -1546.3, 631)[1]
    const church = ids()
    const peak = world.roofAt(-1546.3, 631)
    const terrace = surfaceAt(nave, -1546.3, 558)[1]
    const center = await walk(-1908, 437, 0, 1, 705)
    const plazaLots = ids()
    const aisle = await walk(-5501, 1571, -0.841, 0.541, 640)
    const venues = ids()
    const tower = surfaceAt(city.getObjectByName('de Young Museum'), -5491, 1370)[1]
    const arch = surfaceAt(city.getObjectByName('Music Concourse'), -5554, 1606)[1]
    const academy = city.getObjectByName('California Academy of Sciences')
    const domes = [-35, 35].map(
      (u) =>
        surfaceAt(
          academy,
          -5445.8 + Math.cos(0.572) * (31.4 + u) + Math.sin(0.572) * 150.4,
          1535.4 - Math.sin(0.572) * (31.4 + u) + Math.cos(0.572) * 150.4,
        )[1],
    )
    const top = surfaceAt(plaza, -1920.25, 477.6)[1]
    // Cast through the overhang outside the posts, count one top per roof.
    const tiers = elevations(plaza, -1915.6, 478).filter((h, i, all) => i === 0 || all[i - 1] - h > 1)
    return {
      west,
      east,
      front,
      center,
      roof,
      peak,
      aisle,
      tower,
      arch,
      domes,
      terrace,
      tiers,
      top: top - world.terrain.at(-1920.25, 477.6),
      rebuilt:
        church.includes('central-cathedral') &&
        !['0000147', '0000375', '0000942'].some((id) => church.includes(id)) &&
        venues.includes('central-de-young') &&
        venues.includes('central-academy') &&
        venues.includes('central-bandshell') &&
        !['0000063', '0000017', '0006337'].some((id) => venues.includes(id)) &&
        plazaLots.includes('central-pagoda') &&
        !plazaLots.includes('0052027'),
    }
  })
  assert.ok(result.rebuilt, JSON.stringify(result))
  assert.ok(
    Math.abs(result.tower - 119.85) < 0.02 && result.arch > 89 && result.arch < 91,
    JSON.stringify(result),
  )
  assert.ok(
    result.domes.every((y) => y > 95 && y < 97),
    JSON.stringify(result.domes),
  )
  assert.ok(result.aisle.distance > 40, JSON.stringify(result.aisle))
  assert.ok(Math.abs(result.roof - 144.17) < 0.02 && Math.abs(result.peak - result.roof) < 0.02)
  assert.ok(Math.abs(result.terrace - 66.45) < 0.06)
  assert.equal(result.tiers.length, 5, JSON.stringify(result.tiers))
  assert.ok(Math.abs(result.top - 30.48) < 0.02)
  for (const [route, minimum, rise] of [
    [result.front, 60, 0],
    [result.east, 16, 2.9],
    [result.west, 17, 1.8],
    [result.center, 45, -2],
  ]) {
    assert.ok(route.distance >= minimum && route.rise >= rise && route.drift < 0.32, JSON.stringify(route))
  }
  console.log(
    'Cathedral stairs, Geary terrace, Peace Plaza walk, five pagoda roofs, Hamon Tower, Academy domes and bandshell approach passed.',
  )
}

async function checkStreetRoutes(page) {
  const results = await page.evaluate(async () => {
    const { city, world, walker } = demo
    const { surfaceAt } = await import('/tools/park-ray.ts')
    const { transform } = await import('/src/skylineSite.ts')
    const at = (u, v) => transform(457, 1005, 0.627, u, v)
    const hit = (name, p) => surfaceAt(city.getObjectByName(name), ...p)[1]
    async function walk(points) {
      const [x, z] = points[0]
      await world.arrive(x, z, true)
      const { street, samples } = demo.traffic
      street.set([])
      const path = []
      try {
        walker.spawn(x, z)
        for (const [u, v] of points.slice(1)) {
          const p = walker.position
          const maxSteps = Math.ceil(Math.hypot(u - p.x, v - p.z) * 14) + 40
          let distance = Infinity
          for (let i = 0; i < maxSteps; i++) {
            distance = Math.hypot(u - p.x, v - p.z)
            if (distance < 0.19) break
            walker.tick((u - p.x) / distance, (v - p.z) / distance, 6)
          }
          path.push([distance, p.x, p.y - 0.88, p.z])
          if (distance > 0.3) break
        }
      } finally {
        street.set(samples, true)
      }
      return path
    }
    const paths = {
      howard: await walk([at(-16, 10), at(21.6, 10), at(99, 10), at(135, 10)]),
      garden: await walk([
        at(19, -54),
        at(16.4, -31.7),
        at(12.4, -4.4),
        at(17.3, 0.2),
        at(21.6, 9.6),
        at(23.9, 19.6),
        at(23, 43),
        at(23.6, 76),
      ]),
      minna: await walk([
        [109.72, 1111.18],
        [96.51, 1120.26],
        [49.61, 1154.92],
        [35, 1168],
      ]),
      emma: await walk([
        [150, 173.22],
        [184, 173.22],
      ]),
      ross: await walk([
        [217.35, -396.59],
        [216.58, -303.31],
      ]),
      hyde: await walk([
        [-734, -623],
        [-734, -596],
        [-734, -573],
      ]),
      broadway: await walk([
        [-762, -595],
        [-734, -595],
        [-694, -595],
      ]),
    }
    const route = [
      [775, -155.8],
      [801, -155.8],
      [944, -155.8],
      [1016, -148.5],
      [1046, -148.5],
      [1122, -155.2],
      [1215, -155.2],
      [1228, -166.5],
    ]
    const data = await (await fetch('/world/street-detail.json')).json()
    const findStreet = (name, table = 'paths', i = 0) => data[table].filter((r) => r[0] === name)[i][2]
    const lower = [[-5455.1, -2605.1], ...data.toll.tunnel, [-5545, -2542.8]]
    const pairs = {
      tollLower: lower,
      macalla: data.roads.find(([n, , p]) => n === 'Macalla Road' && Math.round(p[0][0]) === 3744)[2],
      healy: findStreet('Healy Avenue', 'roads').filter(([x, z]) => z < -1564),
      arkansas: findStreet('Arkansas St', 'roads'),
      eve: [
        [316, 4584],
        [359, 4588],
        [404, 4591.4],
      ],
      memory: [
        ...findStreet('Memory Ln', 'roads', 0),
        ...findStreet('Memory Ln', 'roads', 2),
        ...findStreet('Memory Ln', 'roads', 1),
      ],
      pierAccess: findStreet('Amador', 'roads').slice(1, 5),
      ucsf: [
        [-4636, 2601],
        [-4649, 2614],
        [-4659, 2623],
        [-4671, 2633],
        [-4684, 2642],
      ],
      connecticut: [
        [495, 3467],
        [490, 3531],
      ],
      kirkwood: [
        [268, 5711],
        [299, 5743],
      ],
      tollReturn: lower.slice().reverse(),
      ...Object.fromEntries(
        data.roads.filter(([n]) => n === 'Golden Gate Toll Plaza').map((r, i) => ['booth' + i, r[2]]),
      ),
      girardIn: [...findStreet('Girard Rd', 'roads', 5), ...findStreet('Girard Rd', 'roads', 6)],
      girardOut: [...findStreet('Girard Rd', 'roads', 2), ...findStreet('Girard Rd', 'roads', 3)].filter(
        ([x]) => x < -3420,
      ),
      cooper: [...findStreet('Cooper Aly', 'roads', 1), ...findStreet('Cooper Aly', 'roads')],
      zeno: findStreet('Zeno Pl', 'roads'),
      vulcan: findStreet('Vulcan Stwy'),
      lamson: findStreet('Lamson Ln'),
      moraga: data.paths.find((a) => a[0] === 'Moraga St' && a[2][0][0] > -5500)[2],
      catherine: findStreet('Catherine Ct'),
      ohlone: findStreet('Ohlone Way', 'roads'),
      ingleside: findStreet('Ingleside Path'),
      copper: findStreet('Copper Aly'),
      hamerton: findStreet('Hamerton Ave'),
      monument: findStreet('Monument Way'),
      cosgrove: findStreet('Cosgrove St', 'roads'),
      golf: findStreet('Golf Course Access', 'roads'),
      fort: findStreet('Fort Mason 20', 'roads'),
      gate70: findStreet('Unnamed 070', 'roads'),
      parkmerced: findStreet('Unnamed 084', 'roads'),
      upperFilbert: [
        [430, -1017.3],
        [476.8, -1017.1],
        [494.2, -1020.5],
        [513.1, -1027.6],
        [527.7, -1024.6],
        [554.1, -1024.7],
      ],
      lowerFilbert: [
        [681, -1016.5],
        [679.7, -1017.4],
        [672.9, -1017.3],
        [666.2, -1028.2],
        [648.7, -1027.5],
        [629.7, -1028.3],
        [602.3, -1028.3],
        [602.3, -1019.6],
        [570.3, -1019.1],
      ],
      greenwich: [
        [676.6, -1124.5],
        [673.6, -1126.2],
        [664.6, -1127.6],
        [663.4, -1130.6],
        [658.5, -1131],
        [655.1, -1122.1],
        [595.4, -1124.1],
        [576.9, -1124.2],
        [576.3, -1089.4],
      ],
      tiled: [
        [-6152.2, 3036.8],
        [-6234.7, 3028.3],
      ],
      birmingham: findStreet('Birmingham Rd', 'roads'),
      pier45: findStreet('Pier 45', 'roads'),
      locust: [
        [-3799.2, 5],
        [-3799.2, 21],
        [-3799.1, 47.3],
        [-3798.9, 78],
      ],
      pinar: findStreet('Pinar Ln'),
      goldberg: findStreet('Goldberg Ln'),
      redfield: [
        [-295.5, -975],
        [-304, -976.3],
        [-314, -976.3],
        [-323, -976],
        [-346.7, -974.8],
        [-346.7, -1020],
      ],
      houston: findStreet('Houston St'),
      vista: findStreet('Vista Ln'),
      broderick: findStreet('Broderick St', 'roads'),
      reno: findStreet('Reno Pl'),
      edgardo: findStreet('Edgardo Pl', 'roads'),
      attridge: findStreet('Attridge Aly', 'roads'),
      sanAntonio: findStreet('San Antonio Pl', 'roads'),
      wharf: [
        [-465.5, -1863],
        [-465.4, -1935.6],
        [-466.3, -1974.4],
        [-468.5, -1978.8],
        [-475.2, -1984.4],
        [-554.7, -1999.9],
        [-624.4, -2013.5],
      ],
      back: [
        [-554.7, -1999.9],
        [-556, -1993],
        [-556.8, -1989],
        [-557, -1985],
        [-556.6, -1981.6],
        [-597, -1989],
        [-640, -1996.6],
      ],
      gate: [
        [-738, -1864],
        [-737.6, -1873.6],
        [-734.4, -1882.6],
        [-734.5, -1892],
      ],
      west: findStreet('West Access Rd', 'roads'),
      santos: [
        [-2159, 8594],
        [-2210, 8687],
        [-2252, 8740],
        [-2282, 8790],
        [-2317, 8854],
      ],
      malosi: [
        [-1992, 8685],
        [-2034, 8763],
        [-2146, 8702],
        [-2214, 8827],
        [-2282, 8790],
      ],
      sunnydale: [
        [-2480, 8421],
        [-2446, 8440],
        [-2409, 8467],
        [-2240, 8550],
        [-2159, 8594],
        [-1992, 8685],
      ],
      thomas: findStreet('Thomas Ave', 'roads'),
      marineLoop: [
        [-5515.6, -2836.8],
        [-5532.4, -2905.1],
        [-5529.9, -2922.7],
        [-5535.1, -2958.4],
        [-5543.8, -2956.5],
        [-5550.3, -2952.2],
        [-5553.9, -2942.6],
        [-5550.3, -2930.7],
        [-5537.7, -2914.9],
        [-5532.4, -2905.1],
      ],
      parade: [
        [-5539, -2900.4],
        [-5546.7, -2915.6],
        [-5566.14, -2934.93],
        [-5572.87, -2949.29],
        [-5581.76, -2968.23],
        [-5567, -2976],
        [-5583, -2969],
        [-5568.42, -2939.81],
      ],
      underArch: [
        [-5624, -2941],
        [-5625, -2972],
        [-5628, -2983],
        [-5616, -3001],
      ],
      through22: [
        [1320, 4031],
        [1469, 4044],
        [1532, 4044],
        [1624, 4051],
        [1728, 4060],
      ],
      northMaryland: [
        [1656, 3790],
        [1650, 3878],
        [1635, 4042],
        [1632, 4081],
      ],
      shops21: [
        [1410, 3890],
        [1435, 3898],
        [1504, 3905],
        [1505, 3896],
        [1543, 3901],
      ],
      machineShop: [
        [1334, 3749],
        [1503, 3762],
        [1561, 3767],
        [1578, 3775],
        [1657, 3784],
      ],
      louisiana: [
        [1578, 3775],
        [1570, 3872],
        [1546, 3870],
        [1532, 4044],
      ],
      georgia: [
        [1479, 4178],
        [1466, 4329],
      ],
      housing: [
        [1612, 4341],
        [1624, 4193],
      ],
      slip: [
        [1402, 3595],
        [1460, 3500],
      ],
      cove: [
        [1407, 3426],
        [1436, 3426],
      ],
      deck: route,
      battery: [
        [821, -188],
        [821, -155],
        [821, -120],
      ],
      front: [
        [926, -183],
        [926, -156],
        [926, -120],
      ],
      davis: [
        [1031, -185],
        [1031, -148.5],
        [1031, -120],
      ],
      drumm: [
        [1138, -184],
        [1138, -155.2],
        [1138, -120],
      ],
      webster: [
        [-2052, 423],
        [-2052, 455],
        [-2052, 494],
      ],
      grove: [
        [-1295, 1364],
        [-1190, 1363],
      ],
      winston: [
        [-7115, 6174.4],
        [-7028, 6192],
      ],
      westbound: [
        [-7026, 6183.8],
        [-7114, 6166.1],
      ],
      kearny: [
        [423, -300],
        [423, -242],
      ],
      mabel: [
        [-703, 591.45],
        [-733, 591.45],
      ],
      ils: [
        [501.85, -359],
        [501.85, -343.3],
        [469, -343.3],
      ],
      george: [
        [394.3, 110],
        [394.2, 186],
        [396.4, 199],
        [396.5, 206],
      ],
      decker: [
        [-205, 1782.6],
        [-183.5, 1766.3],
      ],
      stlouis: [
        [248, -354],
        [248, -396],
      ],
      cottage: [
        [-2106, 313],
        [-2107, 215],
      ],
      park: [
        [1214.5, 378.2],
        [1254.3, 352],
      ],
    }
    for (const [name, points] of Object.entries(pairs)) paths[name] = await walk(points)
    const tide = await walk([
      [1410, 3426],
      [1458, 3426],
    ])
    const { elevations } = await import('/tools/park-ray.ts')
    const span = city.getObjectByName('Golden Gate Bridge')
    const roadAt = ([x, z]) => Math.max(...elevations(span, x, z))
    const bridge = {
      gate: [
        [-5611, -2959],
        [-5618, -2960],
        [-5616, -2965],
        [-5622.7, -2861],
        [-5547.1, -4001],
      ].map(roadAt),
      tower: hit('Golden Gate Bridge', [-5576.5, -3360.3]),
      fort: [
        [-5574, -2952],
        [-5583, -2969],
        [-5599.17, -2971.62],
        [-5611, -2959],
      ].map((p) => hit('Fort Point', p)),
      hill: hit('Marin Headlands', [-5460, -5330]),
      join: [
        [-5575.45, -2692.9],
        [-5579.9, -2690.1],
        [-5571, -2695.7],
      ].map((p) => roadAt(p) - world.terrain.at(...p)),
      ground: [
        [-5583, -2969],
        [-5574, -2952],
        [-5611, -2959],
      ].map((p) => world.roofAt(...p)),
      lanes: demo.traffic.net.atlas.streets
        .filter((p, i) => demo.traffic.net.atlas.names[i] === 'Golden Gate Bridge')
        .map((p) => [p[0], p.at(-1)]),
    }
    await world.arrive(-465, -1920, true)
    const probes = {
      closed: await walk([
        [-734.5, -1892],
        [-734.5, -1903],
      ]),
      open: walker.canEnter(-465.7, -1950),
      shed: hit('Pier 45 sheds', [-362, -2053]),
      apron: hit('Pier 45 sheds', [-472, -2185]),
      hull: hit('Hyde Street Harbor', [-316, -2063]),
      locust: hit('Locust Street passage', [-3799.15, 30]),
      deck: [
        [-465.7, -1950],
        [-495, -1987.9],
        [-550, -1999],
        [-620, -2013],
      ].map((p) => hit('Pier 47', p)),
      hyde: hit('Hyde Street Pier', [-802, -2091]),
      griffith: [
        [886, 8273], [831, 8331], [762, 8403], [826, 8240], [810, 8256],
        [776, 8298], [705, 8369], [693, 8430], [654, 8410],
      ].map((p) => [hit('Alice Griffith', p), world.roofAt(...p)]),
      yard: hit('Alice Griffith', [797, 8311]),
      hub: hit('Sunnydale Village', [-2030, 8625]),
      santos: hit('Sunnydale Village', [-2210, 8687]),
      sea: walker.canEnter(-520, -1951),
      roof: [-7, -20, -37, -54, -67].map((v) =>
        hit('Pier 70 Building 12', [1580.8 - 0.074 * v, 4031.96 + v]),
      ),
      base: hit('Pier 70 Building 12', [1581, 4020]),
      frame: hit('Building 15 frame', [1579.9, 4044.9]),
      stack: hit('Potrero Power Station', [1744.9, 4325.13]),
      crane: [hit('Crane Cove Park', [1444.35, 3480.95]), hit('Crane Cove Park', [1419.9, 3599.85])],
      maxwell: hit('Dogpatch workshops', [1604, 4216]),
      heights: [
        world.roofAt(1584, 3995),
        world.roofAt(1747.7, 4325.1),
        world.terrain.at(1424, 3426),
        world.terrain.at(1450, 3426),
      ],
    }
    return {
      tide,
      probes,
      bridge,
      paths,
      towers: [
        [873, -135],
        [978, -176],
        [1082, -176],
        [1184, -178],
        [821, -155.8],
        [926, -155.8],
        [1031, -148.5],
        [1138, -155.2],
      ].map((p) => hit('Embarcadero Center', p)),
      park: hit('Park Tower', [1265, 385]),
      // Middle of the rooftop pool at 750 Kearny. The lidar roof is at 95.3, not 119.
      hilton: hit('Kearny at Portsmouth Square', [480.5, -272.95]),
      heights: [
        hit('Moscone Center', at(-160, -41)),
        hit('Moscone Center', at(98.8, 10)),
        hit('Howard Street garden bridge', at(21.6, 9.6)),
        hit('SFMOMA', at(253, -81)),
        hit('Children’s Creativity Museum', at(-24, 40)),
        hit('Hyde Street bridge', [-734, -596]),
        hit('Broadway Tunnel portals', [-93, -597]),
      ],
    }
  })
  const { paths, heights, towers, park, hilton, tide, probes } = results
  const { gate, tower, fort, hill, join, ground, lanes } = results.bridge
  assert.ok(gate.slice(0, 3).every((h) => h > 60 && h < 61))
  assert.ok(gate[3] > 58 && gate[4] > 76 && tower > 227 && hill > 30)
  assert.ok(
    join.every((d) => Math.abs(d) < 0.12),
    'Golden Gate deck to approach',
  )
  assert.ok(fort[0] > 19 && fort[1] === null && fort[2] > 29 && gate[0] - fort[3] > 39)
  assert.ok(ground[0] < 6 && ground[1] < 6 && ground[2] > 19)
  assert.equal(lanes.length, 2)
  assert.deepEqual(lanes[0][1], [-5580, -2688.9])
  assert.deepEqual(lanes[1][0], [-5569.8, -2695.2])
  assert.equal(probes.yard, null)
  for (const [mesh, roof] of probes.griffith) assert.ok(Math.abs(roof - mesh) < 0.4, JSON.stringify(probes.griffith))
  assert.ok(probes.griffith[3][0] - probes.griffith[4][0] > 3)
  const [loft, stack, sand, water] = probes.heights
  assert.ok(probes.roof.every((h) => Math.abs(h - loft) < 0.1 && h - probes.base > 3))
  assert.ok(probes.frame - paths.through22[2][2] > 15)
  assert.ok(Math.abs(probes.stack - stack) < 0.1 && probes.stack > 95)
  assert.ok(probes.maxwell > 35 && probes.crane.every((h) => h > 19))
  // Walk over the former water spur. Only the seaward edge should stop us.
  assert.ok(sand > 1 && water < 0)
  assert.ok(tide[0][1] > 1438 && tide[0][1] < 1441 && Math.abs(tide[0][2]) < 0.25)

  for (const [i, street] of ['battery', 'front', 'davis', 'drumm'].entries()) {
    assert.ok(Math.abs(towers[i] - [176.6, 133.5, 133.5, 177.4][i]) < 0.2, street)
    assert.ok(Math.abs(towers[i + 4] - 11.66) < 0.1, street)
    assert.ok(towers[i + 4] - paths[street][0][2] > 6, street)
  }
  assert.equal(probes.open, true)
  assert.equal(probes.sea, false)
  assert.ok(Math.abs(probes.closed[0][3] + 1893.6) < 0.2)
  assert.ok(probes.shed > 13 && probes.hull > 4)
  assert.equal(probes.apron, null)
  assert.ok(Math.abs(probes.locust - 89.09) < 0.1)
  for (const y of [probes.hyde, ...probes.deck]) assert.ok(Math.abs(y - 3.52) < 0.02)
  assert.ok(probes.hub > 40)
  assert.equal(probes.santos, null)
  assert.equal(paths.deck.length, 7)
  for (const step of paths.deck.slice(0, -1)) assert.ok(Math.abs(step[2] - towers[4]) < 0.15)
  assert.ok(paths.deck.at(-1)[2] < 5)
  assert.ok(park > 180 && Math.abs(hilton - 97.5) < 0.01)
  console.log(
    'Embarcadero Center stairs, promenade, four underpasses, downtown passages and both directions of Winston passed.',
  )
  for (const [name, steps] of Object.entries(paths)) {
    for (const [remaining] of steps) assert.ok(remaining < 0.3, name + ' ' + JSON.stringify(steps))
  }
  console.log('Wharf decks and gate, narrow lanes, Locust passage and Sunnydale routes passed.')
  console.log('Golden Gate elevated span, south landing, Marine Drive, arch and sally port passed.')
  console.log(
    'Nine routes from Crane Cove through Pier 70 to Potrero Power Station and beach boundary passed.',
  )
  const [west, east, garden, skylight, carousel, deck, tunnel] = heights
  assert.ok(west > 43 && west < 47 && skylight > 44 && skylight < 47 && carousel > 22)
  assert.ok(east > 24 && east < 26 && garden > 17 && garden < 18)
  assert.ok(Math.abs(paths.garden[3][2] - garden) < 0.15)
  assert.ok(paths.tollLower.slice(0, -1).every((step) => Math.abs(step[2] - 49.2) < 0.25))
  assert.ok(paths.booth4.some((step) => Math.abs(step[2] - 55) < 0.15))
  assert.ok(paths.tollReturn.length === paths.tollLower.length)
  assert.ok(paths.howard[0][2] < garden - 6 && paths.howard[1][2] < east - 13)
  assert.ok(tunnel > 48 && deck > 61 && Math.abs(deck - paths.hyde[0][2]) < 0.1)
  assert.ok(paths.broadway[0][2] < deck - 6 && paths.broadway[0][2] > 54)
  console.log('Howard, the garden bridge, Broadway under Hyde and three downtown alleys passed.')
}

async function checkRaisedEntrances(page) {
  const climbs = await page.evaluate(async () => {
    const { walker, world } = demo
    const samples = []
    // Door center, outward direction, projection and landing elevation.
    // 0020328 has a sloping approach. 0087852 faces across the other axis.
    for (const [x, z, dx, dz, run, landing] of [
      [-2363.428, 1220.58, 0.99998, 0.00676, 4.15, 51.232],
      [-4647.177, 6230.039, -0.17778, 0.98407, 2.85, 102.05],
    ]) {
      const px = x + dx * (run + 0.89)
      const pz = z + dz * (run + 0.89)
      await world.arrive(px, pz, true)
      walker.spawn(px, pz)
      const distance = () => (walker.position.x - x) * dx + (walker.position.z - z) * dz
      for (let j = 0; j < 215; j++) walker.tick(-dx, -dz, 3.4)
      const door = distance()
      const height = walker.position.y - 0.88 - landing
      for (let j = 0; j < 160; j++) walker.tick(dx, dz, 3.4)
      samples.push({ x, door, height, exit: distance() - run, drop: landing + 0.88 - walker.position.y })
    }
    return samples
  })
  for (const r of climbs) {
    assert.ok(r.door > 0.27 && r.door < 0.63 && Math.abs(r.height) < 0.12, JSON.stringify(r))
    assert.ok(r.exit > 0.4 && r.drop > 0.65, JSON.stringify(r))
  }
  console.log('Raised garage entrances reached from the street and descended successfully.')
}

async function checkGuerrero(page) {
  const walks = await page.evaluate(async () => {
    const { walker, world } = demo
    await world.arrive(-1738, 2428, true)
    // Walk away from 14th on each sidewalk, including the tile boundary
    // south of the crossing and the side streets north of it.
    return [
      [-1736.67, 2438.56, -0.082, 0.99663, 145],
      [-1756.97, 2436.9, -0.082, 0.99663, 145],
      [-1734.52, 2408.77, 0.08025, -0.99677, 163],
      [-1754.42, 2407.18, 0.08025, -0.99677, 163],
    ].map(([x, z, dx, dz, length]) => {
      walker.spawn(x, z)
      let distance = 0, raised = 0, drift = 0, steps = 0
      while (steps < length * 15 && distance < length) {
        walker.tick(dx, dz, 4.7)
        const p = walker.position
        distance = (p.x - x) * dx + (p.z - z) * dz
        drift = Math.max(drift, Math.abs((p.z - z) * dx - (p.x - x) * dz))
        if (p.y - 0.882 - walker.at(p.x, p.z) > 0.09) raised++
        steps++
      }
      return { x, z, length, distance, drift, sidewalk: raised / steps }
    })
  })
  for (const w of walks) {
    assert.ok(w.distance >= w.length && w.drift < 1.1 && w.sidewalk > 0.75, JSON.stringify(w))
  }
  console.log('Both Guerrero sidewalks north and south of 14th passed.')
}

async function checkFulton(page) {
  const routes = await page.evaluate(async () => {
    const { walker, world } = demo
    const samples = []
    for (const x of [-1533, -2876, -2867]) {
      await world.arrive(x, 1273, true)
      const landing = walker.position.z
      walker.spawn(x, 1267)
      for (let j = 0; j < 380; j++) walker.tick(0, 1, 6)
      const inside = walker.position.z
      for (let j = 0; j < 380; j++) walker.tick(0, -1, 6)
      const outside = walker.position.z
      walker.spawn(x === -1533 ? -1541 : -2871.52, 1269)
      for (let j = 0; j < 85; j++) walker.tick(0, 1, 6)
      samples.push({ x, landing, inside, outside, blocked: walker.position.z })
    }
    return samples
  })
  for (const r of routes) {
    assert.ok(Math.abs(r.landing - 1273) < 0.2 && r.inside > 1302 && r.outside < 1269, JSON.stringify(r))
    assert.ok(r.blocked > 1269.5 && r.blocked < 1271, JSON.stringify(r))
  }
  console.log('Fulton courtyard, both parking entrances, side wall and center support passed.')
}

async function checkBalboa(page) {
  const routes = await page.evaluate(async () => {
    const { walker, world } = demo
    const length = Math.hypot(17.65, 1.7)
    const dx = 17.65 / length, dz = 1.7 / length
    const at = (u, v) => [-8015.83 + u * dx - v * dz, 545.7 + u * dz + v * dx]
    const depth = () => -(walker.position.x + 8015.83) * dz + (walker.position.z - 545.7) * dx
    await world.arrive(...at(10.85, 6), true)
    const samples = []
    for (const u of [5.26, 10.85, 16.37, 7.6, 14.09]) {
      walker.spawn(...at(u, 5.8))
      for (let j = 0; j < 145; j++) walker.tick(dz, -dx, 6)
      const inside = depth()
      for (let j = 0; j < 145; j++) walker.tick(-dz, dx, 6)
      samples.push({u, inside, outside: depth()})
    }
    walker.spawn(...at(-7, 2.7))
    for (let j = 0; j < 535; j++) walker.tick(dx, dz, 6)
    return {samples, end: walker.position.x}
  })
  for (const r of routes.samples) {
    const pier = r.u === 7.6 || r.u === 14.09
    assert.ok(Math.abs(r.inside - (pier ? 0.69 : -2.54)) < 0.16 && r.outside > 5, JSON.stringify(r))
  }
  assert.ok(routes.end > -7971, JSON.stringify(routes))
  console.log('Balboa Theatre sidewalk, three recessed entrances and both marquee piers passed.')
}

async function checkBridgeTheatre(page) {
  const samples = await page.evaluate(async () => {
    const { walker, world } = demo
    await world.arrive(-3848.5, 507, true)
    return [-3854, -3848.5, -3843].map(x => {
      walker.spawn(x, 506.5)
      for (let j = 0; j < 117; j++) walker.tick(0, -1, 6)
      const inside = walker.position.z
      for (let j = 0; j < 117; j++) walker.tick(0, 1, 6)
      return { x, inside, outside: walker.position.z }
    })
  })
  for (const r of samples) {
    const stop = r.x === -3848.5 ? 499.61 : 501.2
    assert.ok(Math.abs(r.inside - stop) < 0.16 && r.outside > 506, JSON.stringify(r))
  }
  console.log('Bridge Theatre recessed entrance and both side walls passed.')
}

async function checkGeary(page) {
  const samples = await page.evaluate(async () => {
    const { walker, world } = demo
    await world.arrive(-5194, 407, true)
    const east = [
      [-5201.76,399.13,13.62,1.34,2.45,55.39],
      [-5201.76,399.13,13.62,1.34,8.04,55.39],
      [-5201.76,399.13,13.62,1.34,13.63,55.39],
      [-5230.23,398.5,14.62,1.44,11.94,55.59],
      [-5116.6,449.41,-8.01,-0.86,6.33,55.97],
    ]
    const west = [
      [-6918.03,224.83,18.26,1.75,9.16,51.64],
      [-6623.26,252.12,21.91,3.74,12.39,46],
      // Across the landing at the top of the longer flight on 23rd.
      [-6601.44406,235.33891,.994595,.103831,.89,47.16,true],
    ]
    const walk=([x,z,ax,az,u,floor,landing=false]) => {
      const dx=ax/Math.hypot(ax,az), dz=az/Math.hypot(ax,az)
      const depth=()=>-(walker.position.x-x)*dz+(walker.position.z-z)*dx
      const start = landing ? 7.12 : 5.5
      walker.spawn(x+dx*u-dz*start,z+dz*u+dx*start)
      for(let j=0;j<(landing?195:90);j++) walker.tick(dz,-dx,4.6)
      const stop=depth(), y=walker.position.y-.87
      for(let j=0;j<(landing?126:90);j++) walker.tick(-dz,dx,4.6)
      return {u,floor,landing,stop,y,out:depth(),down:walker.position.y-.87}
    }
    const climbed=east.map(walk)
    await world.arrive(-6760,247,true)
    return [...climbed,...west.map(walk)]
  })
  for (const r of samples) {
    const reached = r.landing ? r.stop > -2.3 && r.stop < -1.4 : Math.abs(r.stop) < 1
    assert.ok(reached && Math.abs(r.y - r.floor) < .25 && r.out > 5 && r.down < r.y - .75, JSON.stringify(r))
  }
  console.log('Geary front steps and 23rd Avenue landing passed both directions.')
}

async function checkAvenueSteps(page) {
  const routes = await page.evaluate(async () => {
    const { walker, world } = demo
    const routes = []
    for (const [x, z, vx, vz, u, run, rise] of [
      [-6425.76, 615.43, -0.84, 7.50, 1.615, 3.68, 2.74],
      [-6478.25, 1118.63, 21.63, 1.76, 11.055, 3.38, 2.55],
    ]) {
      await world.arrive(x, z, true)
      const dx = vx / Math.hypot(vx, vz), dz = vz / Math.hypot(vx, vz)
      const depth = () => (walker.position.z - z) * dx - (walker.position.x - x) * dz
      walker.spawn(x + dx * u - dz * 2, z + dz * u + dx * 2)
      const start = walker.position.y
      for (let i = 0; i < 160; i++) walker.tick(dz, -dx, 4)
      const stop = depth(), climb = walker.position.y - start
      for (let i = 0; i < 130; i++) walker.tick(-dz, dx, 4)
      routes.push({ x, run, rise, stop, climb, out: depth(), drop: walker.position.y - start })
    }
    return routes
  })
  for (const r of routes) {
    assert.ok(Math.abs(r.stop + r.run + 0.69) < 0.15 && Math.abs(r.climb - r.rise) < 0.35, JSON.stringify(r))
    assert.ok(r.out > 1.5 && Math.abs(r.drop) < 0.4, JSON.stringify(r))
  }
  console.log('21st Avenue entrance stairs reached both landings and returned to the sidewalk.')
}

async function checkHouseSteps(page) {
  const forecourt = await page.evaluate(async () => {
    const { walker, world } = demo
    const dx = 10.47 / Math.hypot(10.47, 10.04), dz = 10.04 / Math.hypot(10.47, 10.04)
    const x = 341.74 + dx * 5.2 - dz * 1.5, z = 6236.08 + dz * 5.2 + dx * 1.5
    await world.arrive(x, z, true)
    walker.spawn(x, z)
    const distance = () => (walker.position.x - x) * dz - (walker.position.z - z) * dx
    for (let j = 0; j < 150; j++) walker.tick(dz, -dx, 4)
    const recess = distance()
    for (let j = 0; j < 150 && distance() > 0.05; j++) walker.tick(-dz, dx, 4)
    return { recess, out: distance() }
  })
  assert.ok(forecourt.recess > 7.25 && forecourt.recess < 8 && Math.abs(forecourt.out) < 0.2, JSON.stringify(forecourt))
  const routes = await page.evaluate(async () => {
    const { walker, world } = demo
    const routes = []
    for (const [x, z, vx, vz, u, v, ux, uz, travel, floor] of [
      [-3253.4, 4344.96, 6.09, 0.48, 4.3, 3.9, 0, -1, 3.2, 109.2],
      // The church, both adjoining wings and two raised porches west of Twin Peaks.
      [-6533.25, 4852.8, 19.81, 2.05, 9.96, 6.42, 0, -1, 5.71, 103.29],
      [-6501.92, 4782.85, 3.03, -30.15, 7.22, 2.98, 0, -1, 2.32, 103.4],
      [-6564.22, 4723.89, -3.18, 29.44, 14.81, 3.33, 0, -1, 2.69, 98.38],
      [-5998.13, 6933.49, 15.04, 3.21, 9.29, 5.51, 0, -1, 4.87, 87.11],
      [-5739.31, 4804.4, 1.32, -1.57, 1.02, 4.84, 0, -1, 4.18, 115.43],
      // The Bayview church steps run along the recessed right side of the facade.
      [355.01, 6299.17, -4.73, -4.52, 6.25, 1.43, -1, 0, 5.25, 21.68],
      // Cesar Chavez church and three separate workshop entrances on Potrero.
      [-1991.49, 4628.28, 11.94, 0.9, 5.99, 2.98, 0, -1, 2.36, 29.61],
      ...[1.61, 9.06, 15.24].map(u => [-327.17, 3271.49, -1.41, 16.18, u, 4, 0, -1, 3.38, 22.86]),
      // Enter between the two raised garden beds on Jersey Street.
      [-2975.26, 4213.5, -19.84, -1.61, 9.95, 4.32, 0, -1, 3.56, 69.94],
      // Short flight on the east side of University, below the yellow corner.
      [-1471.14, 7669.22, 1.44, 7.43, 1.91, 3.4, 0, -1, 2.97, 69.22],
      // The high entrance on Burrows and the short flight beside the Harvard planter.
      [-2095.08, 7237.71, -1.34, 0.25, 0.68, 5.24, 0, -1, 4.81, 104.60],
      [-2090.8, 7273.85, 1.22, 7.51, 6.54, 3.36, 0, -1, 2.93, 96.07],
      // Milton runs straight out to the sidewalk. Bosworth rises across the facade.
      [-2773.15, 6090.61, -0.24, 7.57, 3.15, 5.55, 0, -1, 4.82, 57.14],
      [-2774.11, 6098.16, -0.24, 7.54, 2.56, 5.55, 0, -1, 4.82, 57.46],
      [-2774.35, 6105.7, -0.32, 7.23, 4.65, 5.55, 0, -1, 4.82, 57.03],
      [-2929.91, 6130.64, 7.12, -1.58, -0.88, 0.77, 1, 0, 4.39, 57.07],
      [-6657.49, 2895.24, -0.77, 7.46, 0.75, 5, 0, -1, 5.51],
      [-6658.3, 2902.92, -0.77, 7.46, 0.75, 5, 0, -1, 5.51],
      [-6659.02, 2910.47, -0.77, 7.46, 0.75, 5, 0, -1, 5.51],
      [-6659.9, 2918.09, -0.77, 7.46, 0.75, 5, 0, -1, 5.51],
      [-6660.63, 2925.56, -0.77, 7.46, 0.75, 5, 0, -1, 5.51],
      [-6662.4, 2933.22, -0.77, 7.46, 0.75, 5, 0, -1, 5.51],
      [-6600.88, 2088.95, 0.14, -5.06, -0.52, 1.2, 0, -1, 5.05],
      [-6602.16, 2075.18, 0.85, -7.46, 5.25, 5.6, 0, -1, 5.1],
      [-6604.24, 2120.87, 1.54, -14.9, 0.13, 0.62, 1, 0, 5.9],
      [-6604.24, 2120.87, 1.54, -14.9, 14.89, 0.62, -1, 0, 5.9],
      [-6602.7, 2105.97, 0.66, -7.82, 0.13, 0.62, 1, 0, 5.9],
    ]) {
      await world.arrive(x, z, true)
      const dx = vx / Math.hypot(vx, vz),
        dz = vz / Math.hypot(vx, vz)
      const x0 = x + dx * u - dz * v,
        z0 = z + dz * u + dx * v
      walker.spawn(x0, z0)
      const start = walker.position.y
      const a = dx * ux - dz * uz,
        b = dz * ux + dx * uz
      const depth = () => (walker.position.x - x0) * a + (walker.position.z - z0) * b
      for (let j = 0; j < 135 && depth() < travel; j++) walker.tick(a, b, 4)
      for (let j = 0; j < 24; j++) walker.tick(0, 0, 0)
      const stop = depth(),
        climb = walker.position.y - start
      for (let j = 0; j < 145 && depth() > 0.08; j++) walker.tick(-a, -b, 4)
      routes.push({ x, z, travel, stop, climb, floor, reached: start + climb - 0.87, out: depth(), drop: walker.position.y - start })
    }
    return routes
  })
  for (const r of routes) {
    assert.ok(Math.abs(r.stop - r.travel) < 0.3, JSON.stringify(r))
    if (r.floor) assert.ok(Math.abs(r.reached - r.floor) < 0.12, JSON.stringify(r))
    else assert.ok(r.climb > 2.25 && r.climb < 2.95, JSON.stringify(r))
    assert.ok(Math.abs(r.out) < 0.2 && Math.abs(r.drop) < 0.18, JSON.stringify(r))
  }
  console.log(`Both directions of ${routes.length} surveyed stair flights passed.`)
}
