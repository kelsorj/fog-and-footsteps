import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = file => JSON.parse(readFileSync('public/world/' + file + '.json'))

async function setup(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), x => x / 100))
  return { server, Batch, contains, Wall, terrain, measuredRoof, point }
}

// [source edge, distance along it, offset toward the sidewalk, landing elevation]
const routes = new Map([
  ['0027381', [[3, 2.31], [3, 5.45, -1.48, 39.24], [3, 8.15, 5.14]]],
  ['0020967', [[3, 1.91]]],
  ['0016855', [[13, 1.91], [3, 1.02, 0, 38.59]]],
  ['0020481', [[9, 1.48], [1, -1.26, -1.93, 39.61]]],
  ['0030327', [[4, 1.61], [2, 1.14, 0, 39.01]]],
  ['0022175', [[13, 3.72], [13, -1.71, 0.83]]],
  ['0029843', [[7, 1.28], [5, 0.8, 0, 39.49]]],
])

async function check(t, routes, module, name, tile = '-33_20') {
  const { server, Batch, contains, Wall, terrain, measuredRoof, point } = await setup(t)
  const homes = await server.ssrLoadModule('/src/' + module + '.ts')
  const yorba = homes[name], yorbaSite = homes[name + 'Site']
  const lots = [tile].flat().flatMap(t => read(t).b).filter(lot => yorbaSite(lot.id))
  assert.deepEqual(new Set(lots.map(lot => lot.id)), new Set(routes.keys()))
  for (const raw of lots) {
    const { id, p } = raw
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {}), lot = { ...raw }
      const access = { walker: { box: (...args) => args }, colliders: [] }
      assert.equal(yorba(b, { ...raw, p: p.slice(1) }, near), undefined, id)
      const parts = yorba(b, lot, near, near ? access : undefined)
      profiles.push(parts)
      assert.equal(Math.max(...parts.map(part => part.top)), lot.top, id)
      const solid = (pt, h) => parts.some(part => part.base < h && part.top > h && contains(part.p, ...pt))
      for (const [e, u, d = 0, floor, end] of routes.get(id)) {
        const w = new Wall(b, ...p[e], ...p[end ?? (e + 1) % p.length])
        const y = floor ?? terrain.at(...point(w, u, d))
        const stop = point(w, u, d - 0.041)
        const key = id + ' at ' + u
        assert.ok(solid(stop, y + 0.65) && measuredRoof(lot, ...stop) > y + 0.65, key + ' stop')
        for (const dx of [-0.32, 0, 0.32]) {
          for (let v = 0.08; v <= 4.6; v += 0.16) {
            const at = point(w, u + dx, d + v)
            assert.ok(!solid(at, y + 0.65) && !solid(at, y + 1.76), key + ' blocked at ' + v)
          }
        }
        if (floor && near) {
          const [x, z] = point(w, u, d + 0.55)
          assert.ok(access.colliders.some(c => Math.hypot(c[0] - x, c[2] - z) < 0.1 &&
            Math.abs(c[1] + c[4] / 2 - floor) < 0.01), key + ' landing')
        }
      }
    }
    assert.deepEqual(profiles[0], profiles[1], id)
  }
}

test('Yorba garage setbacks, fence stops and covered entry flights at both distances', t =>
  check(t, routes, 'yorba', 'yorba'))

const corners = new Map([
  ['0040836', [[3, 1.57], [3, 4.68], [3, 8.2, -1.23, 40.67]]],
  ['0044780', [[1, 14.88], [1, 17.79], [1, 10.49, -1.23, 40.85]]],
  ['0063084', [[3, 1.48, 0, 40.19], [9, 2.51], [9, 7.04, 0.56]]],
  ['0094779', [[3, 1.92], [6, 0.63, 0, 40], [1, 9.17, 4.62]]],
  ['0037532', [[3, 0.72, 0, 39.45], [9, 2.43]]],
])

test('Separate Yorba and 35th Avenue entrances across the corner and easement sites', t =>
  check(t, corners, 'yorbaCorners', 'yorbaCorner'))

const bend = new Map([
  ['0029127', [[12, 1.94], [4, 1.19, 0, 39.19], [3, 5.1, 3.015], [3, 17.32, 3.015]]],
  ['0067118', [[2, 1.8], [4, 2.1]]],
  ['0063520', [[3, 5.79], [3, 1.93]]],
  ['0055932', [[2, 2.08], [2, 4.87, -1.3]]],
  ['0055178', [[4, 2.79], [9, 1.04, 0, 38.83]]],
  ['0053580', [[1, 10.67]]],
  ['0065227', [[3, 2.32], [3, 5.75]]],
  ['0067824', [[0, 5.7], [0, 1.75]]],
])

test('Yorba through 36th keeps the corner drives, gallery, gates and stepped entries accessible', t =>
  check(t, bend, 'yorbaBend', 'yorbaBend', '-34_20'))

const west = new Map([
  ['0102767', [[2, 5.61], [2, 1.97]]],
  ['0108697', [[3, 2.13], [3, 6.21]]],
  ['0051408', [[5, 2.24], [5, 5.76]]],
  ['0100321', [[2, 9.57], [3, 5.65], [2, -1.31, 1.565]]],
  ['0088483', [[1, 6.48], [1, 18.04, 3.446], [1, 25.41, 3.042], [0, 5.46], [0, 1.64]]],
  ['0107559', [[9, 1.92], [9, 5.67, -0.87]]],
  ['0086977', [[9, 2.04], [9, 5.84]]],
  ['0108012', [[9, 2.12], [9, 5.73, -0.87]]],
  ['0106616', [[9, 2.02], [9, 5.88, -0.87]]],
  ['0107126', [[9, 2.26], [9, 5.91]]],
  ['0103165', [[9, 2.25], [9, 5.71]]],
  ['0088028', [[9, 0.74, 0, 32.79], [1, 2.43]]],
])

test('Yorba at 37th keeps the side garages, brick stair, gates, cypress and recessed entries at both distances', t =>
  check(t, west, 'yorbaWest', 'yorbaWest', ['-34_20', '-35_20']))

const row = new Map([
  ['0138350', [[3, 2.13], [3, 5.48, -1.39]]],
  ['0091733', [[6, 5.98], [6, 1.94, -0.74]]],
  ['0136485', [[2, 5.82], [2, 1.82, -0.92]]],
  ['0137268', [[3, 5.71, -0.79], [3, 1.87, -0.79]]],
  ['0108047', [[7, 2.12], [7, 5.94], [6, -4.55, 0.15], [6, 7.69]]],
  ['0140141', [[4, 5.71, -0.79], [4, 1.94, -0.79]]],
  ['0135176', [[2, 5.53], [2, 1.64], [3, 7.31, 1.965]]],
  ['0131894', [[3, 5.48], [3, 1.68]]],
  ['0043873', [[0, 3.59], [0, 6.44], [0, 1.19]]],
  ['0112563', [[1, 2.24, -0.614], [1, -1.64, -0.614], [2, 15.61, -0.13]]],
  ['0095714', [[1, 2.21, -0.6041], [1, -1.71, -0.6041]]],
  ['0124767', [[1, 2.03, -0.9055], [1, -1.74, -0.9055]]],
  ['0102770', [[1, -1.87, -0.7344], [1, 1.88, -1.5744]]],
  ['0107276', [[1, -2.03, -0.6847], [1, 1.81, -0.6847]]],
  ['0111336', [[1, -2.01, -0.6339], [1, 1.66, -0.6339]]],
  ['0135862', [[1, 2.25, -0.7752], [1, -1.65, -0.7752]]],
  ['0119767', [[1, -2.16, -0.645], [1, 1.57, -1.805]]],
  ['0106259', [[0, -2.04, -0.5025], [0, 1.62, -0.5025]]],
])

test('Yorba between 38th and 39th has clear garage approaches, gates and covered entries', t =>
  check(t, row, 'yorbaRow', 'yorbaRow', '-35_20'))

const gables = new Map([
  ['0104924', [[5, 2.16, 0], [5, 5.71, 0]]],
  ['0104160', [[5, 5.76, 0], [5, 1.75, 0]]],
  ['0104946', [[5, 5.91, 0], [5, 1.83, -1.04]]],
  ['0073595', [[4, 5.68, -0.7145], [4, 1.94, -0.7145]]],
  ['0135328', [[1, -1.83, -0.5632], [1, 1.88, -0.5632]]],
  ['0138409', [[1, -1.78, -0.5644], [1, 1.92, -0.5644]]],
  ['0108998', [[1, -1.69, -0.6847], [1, 1.88, -0.6847]]],
  ['0084199', [[1, -1.71, -0.6438], [1, 1.96, -1.5538]]],
  ['0103639', [[1, -1.88, -0.6748], [1, 1.94, -1.5448]]],
  ['0129783', [[1, 1.91, 0], [1, 5.74, -0.98]]],
  ['0130553', [[1, -1.82, -0.6736], [1, 1.89, -0.6736]]],
  ['0131053', [[4, 5.75, -0.6549], [4, 1.93, -1.5649]]],
  ['0136964', [[4, 5.54, -0.7852], [4, 1.73, -2.1252]]],
  ['0136011', [[0, -1.86, -0.6438], [0, 1.78, -0.6438]]],
  ['0135852', [[4, 5.78, -0.7951], [4, 1.71, -1.9851]]],
  ['0132933', [[1, 5.87, 0], [1, 1.97, -1.15]]],
])

test('Yorba between 39th and 40th has clear garage approaches, gates and covered entries', t =>
  check(t, gables, 'yorbaGables', 'yorbaGables', '-35_20'))

const endHomes = new Map([
  ['0124787', [[2, 4.94, 0, null, 6], [2, 0.98, -0.91, null, 6]]],
  ['0123471', [[2, 4.55, 0, null, 4], [2, 0.91, 0, null, 4]]],
  ['0123558', [[3, 4.94, 0, null, 0], [3, 0.91, 0, null, 0]]],
  ['0053687', [[3, 3.06], [3, 6.61]]],
  ['0056264', [[3, 3.06], [3, 6.61]]],
  ['0051754', [[3, 2.81, -0.76], [3, 5.45, -0.76], [3, 7.92, -5.33, 25.31]]],
  ['0147245', [[0, 6.22, 1.43]]],
  ['0077387', [[0, 2.17], [0, 5.06], [0, 7.41], [0, 8.81, -1.42]]],
  ['0131200', [[1, 2.08, 0], [1, 5.72, -0.62]]],
  ['0136104', [[1, -1.86, -0.6847], [1, 1.97, -1.7847]]],
  ['0136934', [[1, -1.84, -0.6748], [1, 1.97, -0.6748]]],
  ['0135288', [[1, -1.86, -0.6041], [1, 1.93, -0.6041]]],
  ['0134991', [[7, 1.81, 0], [7, 5.66, 0]]],
  ['0135293', [[1, 5.65, 0], [1, 1.88, 0]]],
])

test('Yorba west of 40th preserves the entrances on both sides of the tile boundary', t =>
  check(t, endHomes, 'yorbaEnd', 'yorbaEnd', ['-35_20', '-36_20']))

const avenue = new Map([
  ['0082841', [[1, 1.98], [1, 5.81, -0.82]]],
  ['0113128', [[2, 1.95], [2, 5.61, 0]]],
  ['0082290', [[2, 5.71], [2, 2.02, 0]]],
  ['0088133', [[3, 5.7], [3, 1.95, 0]]],
  ['0052368', [[2, 5.6], [2, 1.98, -0.85]]],
  ['0053965', [[0, 1.91], [0, 5.68, 0]]],
  ['0107190', [[2, 2.01], [2, 5.8, -1.04]]],
  ['0100655', [[2, 1.99], [2, 5.79, 0]]],
  ['0112794', [[2, 2.13], [2, 5.66, 0]]],
  ['0102001', [[2, 2.16], [2, 5.86, -0.75]]],
  ['0111011', [[2, 2.09], [2, 5.91, 0]]],
  ['0108311', [[2, 1.83], [2, 5.41, 0]]],
  ['0101344', [[2, 2.01], [2, 5.86, 0]]],
  ['0027412', [[1, 2.51], [4, 2.96], [3, 3.71, 4.28]]],
  ['0144669', [[1, 2.08], [1, 5.72, -1.16]]],
  ['0138450', [[2, 2.03], [2, 5.76, 0]]],
  ['0145335', [[2, 2.25], [2, 5.82, 0]]],
  ['0141549', [[2, 2.12], [2, 5.89, 0]]],
  ['0116060', [[2, 2.14], [2, 5.81, 0]]],
  ['0082488', [[2, 2.07], [2, 5.88, 0]]],
  ['0092344', [[2, 2.14], [2, 5.73, 0]]],
  ['0133041', [[1, 2.01], [1, 5.61, -1.03]]],
  ['0107487', [[1, 2.05], [1, 5.66, 0]]],
  ['0107260', [[2, 2.08], [2, 5.87, -1.18]]],
  ['0107921', [[2, 2.13], [2, 5.91, 0]]],
  ['0102801', [[2, 2.09], [2, 5.75, -0.97]]],
  ['0108300', [[2, 2.14], [2, 5.83, 0]]],
  ['0107714', [[2, 2.11], [2, 5.83, 0]]],
  ['0088119', [[4, 2.45, -0.66], [6, 1.19]]],
])

test('The 41st Avenue and Sloat approaches clear the bays and the corner garden gate', t =>
  check(t, avenue, 'fortyFirst', 'fortyFirst', ['-36_19', '-36_20']))

const westAvenue = new Map([
  ['0135771', [[4, 5.75, -0.5831], [4, 1.97, -0.5831]]],
  ['0138378', [[4, 5.57, -0.6603], [4, 1.96, -0.6603]]],
  ['0135246', [[4, 5.89, -0.5731], [4, 1.93, -1.7531]]],
  ['0137181', [[4, 5.64, -0.5523], [4, 1.88, -1.5623]]],
  ['0136378', [[4, 5.76, -0.6627], [4, 2.02, -0.6627]]],
  ['0117578', [[8, 5.59, -0.6538], [8, 1.87, -0.6538]]],
  ['0139875', [[3, 5.8, 0], [3, 1.91, 0]]],
  ['0133902', [[3, 5.49, -0.7134], [3, 1.82, -1.6834]]],
  ['0134941', [[2, 5.72, 0], [2, 1.87, -0.78]]],
  ['0135406', [[4, 5.61, -0.7134], [4, 1.89, -0.7134]]],
  ['0135709', [[2, 5.69, 0], [2, 1.94, 0]]],
  ['0105824', [[9, 5.65, -0.8402], [9, 1.95, -0.8402]]],
  ['0135808', [[4, 5.61, -0.6727], [4, 1.8, -0.6727]]],
  ['0134390', [[4, 5.77, -0.6736], [4, 1.93, -0.6736]]],
  ['0139978', [[4, 5.62, -0.6129], [4, 1.92, -0.6129]]],
  ['0132002', [[2, 5.81, 0], [2, 1.84, 0]]],
  ['0099507', [[8, 5.52, -0.6528], [8, 1.89, -0.6528]]],
  ['0140649', [[0, -1.64, -0.9144], [0, 1.81, -0.9144]]],
  ['0123100', [[0, -2.12, -1.6985], [0, 1.78, -1.6985]]],
  ['0135811', [[2, 5.68, 0], [2, 1.86, 0]]],
  ['0123748', [[6, 5.68, 0], [6, 1.93, 0]]],
  ['0134421', [[3, 5.83, 0], [3, 1.98, 0]]],
  ['0053517', [[0, 5.67], [0, 1.69]]],
  ['0081715', [[2, 5.68], [1, 10.43]]],
])

test('West side of 41st preserves the projecting rooms, angled bays and Sloat entrance at both distances', t =>
  check(t, westAvenue, 'fortyFirstWest', 'fortyFirstWest', ['-36_19', '-36_20']))

const vicenteFronts = new Map([
  ['0003879', [[10, 3.02, 0, 33.51]]],
  ['0002274', [[7, 5.27, 0, 33.06], [1, 2.09]]],
  ['0133190', [[6, 5.93], [6, 2.0]]],
  ['0135556', [[6, 1.95], [6, 5.77, -0.95]]],
  ['0153798', [[2, 5.59], [2, 1.86, -0.83]]],
  ['0152214', [[2, 1.91], [2, 5.56]]],
  ['0142490', [[6, 5.89], [6, 2.02]]],
  ['0152787', [[2, 1.89], [2, 5.83]]],
  ['0151744', [[2, 5.62], [2, 1.89]]],
  ['0152930', [[0, 1.87], [0, 5.72]]],
  ['0082953', [[4, 3.04], [4, 0.87]]],
])

test('41st near Vicente preserves the school landing and the nine pairs of house approaches at both distances', t =>
  check(t, vicenteFronts, 'vicenteEast', 'vicenteEast', ['-35_17', '-35_18']))
