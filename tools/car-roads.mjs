import { parkingOffset, stanford } from '../src/secondStreet.ts'
// Invoked by car_roads.py. Bake only streets surviving the same replacements
// as the game. A signed decimetre is distance from the start, right (+) or left (-).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { churchOriginals, fourthOriginals, StreetDetail, dividedPavement, narrowStreetPaths } from '../src/streetDetail.ts'
import surveyed from '../src/carriageways.json' with { type: 'json' }
import { openingTiles } from '../src/curbOpenings.ts'
import curbFits from '../src/curbFits.json' with { type: 'json' }
const world = 'public/world/'
const read = (name) => JSON.parse(readFileSync(world + name))
const detail = read('street-detail.json')
const streets = new StreetDetail(detail, {})
const metadata = new Map()
for (const [p, ...row] of JSON.parse(readFileSync(0))) {
  const key = p.join()
  if (!metadata.has(key)) metadata.set(key, [])
  metadata.get(key).push(row)
}
const originals = new Map([...churchOriginals, ...fourthOriginals])
const narrowed = narrowStreetPaths()
for (const [, , a, b] of surveyed) {
  for (const [, path, , mid] of [a, b]) {
    const key = [path[0], ...mid, path.at(-1)].join()
    originals.set(key, path)
  }
}
// Preserve the survey IDs on split boulevards and keep side streets
// connected to the same adjusted junction as the through traffic.
const divided = new Map()
const moved = new Map()
for (const [, , original, , fitted, side] of curbFits) {
  if (!side) continue
  divided.set(fitted.join(), { original, side })
  for (const i of [0, original.length - 1]) {
    if (original[i].join() !== fitted[i].join()) moved.set(original[i].join(), fitted[i])
  }
}
const obstacles = new Map()
const bin = (x, z) => Math.floor(x / 16) * 4096 + Math.floor(z / 16)
function exclude(x, z, along, across) {
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const key = bin(x, z) + i * 4096 + j
      if (!obstacles.has(key)) obstacles.set(key, [])
      obstacles.get(key).push([x, z, along, across])
    }
}
// Actual stripes can be farther from the junction node on an angled
// approach or wide boulevard. Clear the car length plus half the zebra.
for (const [x, z, u, v] of streets.marks) {
  const count = Math.max(1, Math.ceil(Math.hypot(u - x, v - z) / 1.5))
  for (let i = 0; i <= count; i++) exclude(x + ((u - x) * i) / count, z + ((v - z) * i) / count, 4.6, 1.9)
}
// Keep the Station 15 apron clear of residential parking.
for (let x = -5017; x < -4990; x += 2) exclude(x, 6926 + (x + 5017) * 0.32, 4, 8)
const bytes = readFileSync(world + 'curb-openings.bin')
for (const [tile, words] of openingTiles(new Uint32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4))) {
  const [x, z] = tile.split('_').map((n) => 250 * n)
  for (let i = 0; i < words.length; i += 2) {
    exclude(
      x + ((words[i] & 65535) - 1000) / 100,
      z + ((words[i] >>> 16) - 1000) / 100,
      2.38 + (words[i + 1] >>> 16) / 200,
      2.65,
    )
  }
}
for (const [, x, z] of Object.values(JSON.parse(readFileSync('public/transit/muni.json')).stops))
  exclude(x, z, 12, 5.5)

function parking(path, w, limit, cnn, outer) {
  let spaces = []
  const singleCurb = cnn === stanford.id && w === stanford.width
  if (limit <= 0 || (w < 8.9 && !singleCurb)) return spaces
  if (singleCurb) outer = 1
  let run = 0
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    const length = Math.hypot(u - x, v - z),
      dx = (u - x) / length,
      dz = (v - z) / length
    // Reserve both intersections. Stay back from sharp bends.
    for (const side of [-1, 1]) {
      if (outer && side !== outer) continue
      // Leave the Townsend ramp and the Brannan stop marking clear.
      const start = singleCurb ? 18 : 11, end = singleCurb ? 23 : 11
      for (let d = i === 1 ? start : 3; d <= length - (i === path.length - 1 ? end : 3);) {
        const offset = parkingOffset(cnn, w, side, run + d)
        const a = x + dx * d - dz * offset,
          b = z + dz * d + dx * offset
        const blocked = obstacles
          .get(bin(a, b))
          ?.some(
            ([ox, oz, along, across]) =>
              Math.abs((a - ox) * dx + (b - oz) * dz) < along &&
              Math.abs((a - ox) * dz - (b - oz) * dx) < across,
          )
        if (blocked) {
          // Probe to decimetre precision at driveway and crosswalk edges.
          d += 0.1
          continue
        }
        spaces.push(side * Math.round(10 * (run + d)))
        d += 5.95
      }
    }
    run += length
  }
  // The first or last polyline leg may be shorter than the junction buffer.
  spaces = spaces.filter((d) => Math.abs(d) >= 110 && Math.abs(d) <= run * 10 - 110)
  // Distribute the census cap before excluding the transit platform
  // and protected bike lane so existing spaces on the opposite curb stay put.
  const capped = spaces.length <= limit ? spaces : Array.from(
    { length: limit },
    (_, i) => spaces[Math.floor(((i + (cnn % 97) / 97) * spaces.length) / limit)],
  )
  // Allow for the length of a parked car at the south end of the bike rack.
  if (cnn === 148000) return capped.filter(d => d > 0 || d < -460)
  return cnn === 147000 ? capped.filter(d => d > 0 || Math.abs(d) / 10 < run - 92) : capped
}
const roads = new Map()
for (const file of readdirSync(world)
  .filter((f) => /^-?\d+_-?\d+\.json$/.test(f))
  .sort()) {
  for (const route of streets.routes(file.slice(0, -5), read(file).r)) {
    const [name, width, p] = route
    const key = p.join()
    const split = divided.get(key)
    const source = split?.original ?? originals.get(key) ?? p
    const matches = metadata.get([...source[0], ...source.at(-1)].join())
    const row = matches?.length === 1 ? matches[0] : matches?.find((m) => m[5].join() === source.join())
    if (!row || !name) continue
    const [id, rank, direction, capacity, profile] = row
    // Keep mapped one-way connections like Brosnan after correcting their
    // width. Two-way traffic needs room for both simulated lanes.
    if (width < 6 && (!narrowed.has(key) || width < (direction === 'B' ? 5.2 : 4))) continue
    if (roads.has(id)) continue
    const [x, z] = p[0]
    if (
      /^(Market|Bernal Heights|Great Highway|John F Kennedy|Jfk|Esmeralda|Stockton Tunnel|Twin Peaks|Robert C Levy)$/.test(
        name,
      ) ||
      (name === 'Powell' && z > 300) ||
      (name === 'Lombard' && x > -700 && x < 0 && z < 0)
    )
      continue
    const pavement = dividedPavement(route)
    const path = [...(pavement?.[0][2] ?? p)]
    const nodes = [p[0], p.at(-1)]
    if (!split) {
      for (const [j, i] of [0, path.length - 1].entries()) {
        nodes[j] = moved.get(nodes[j].join()) ?? nodes[j]
        if (path[i].join() === p[i].join()) path[i] = nodes[j]
      }
    }
    // East of Second the two King CNN directions put both through
    // movements across the Muni tracks. Keep the ballpark side eastbound.
    const kingPair = name === 'King' && pavement && (id === 7831101 || id === 7831201)
    const reverse = kingPair ? id === 7831101 : direction === 'T'
    if (reverse) {
      path.reverse()
      nodes.reverse()
    }
    const core = name === 'California' && Math.abs(z) < 10 && x > -390 && x < 150
    let outer = split ? split.side * (reverse ? -1 : 1) : 0
    if (pavement && !outer) {
      const start = path[0].join() !== nodes[0].join()
      const [a, b] = start ? path : path.slice(-2)
      const [x, z] = start ? nodes[0] : nodes[1]
      outer = Math.sign((b[0] - a[0]) * (a[1] - z) - (b[1] - a[1]) * (a[0] - x))
    }
    const spaces = parking(path, width, core ? 0 : capacity, id, outer)
    const entry = [id, rank, direction === 'B' ? width : -width, path, spaces, profile]
    // A divided approach can have a short tangent extension inside
    // the zebra. Search along the full tangent at the shifted end.
    const start = Math.max(streets.stopDistance(path[0], path[1]),
      pavement && path[0].join() !== nodes[0].join() ? streets.stopDistance(path[0], path[2]) : 0)
    const end = Math.max(streets.stopDistance(path.at(-1), path.at(-2)),
      pavement && path.at(-1).join() !== nodes[1].join() ? streets.stopDistance(path.at(-1), path.at(-3)) : 0)
    if (pavement || start > 14 || end > 14) {
      entry.push({
        nodes: pavement ? nodes : undefined,
        stop: start > 14 || end > 14 ? [start, end] : undefined,
      })
    }
    roads.set(id, entry)
  }
}
const rows = [...roads.values()]
console.log(
  'By class, corridor, block',
  [0, 1, 2].map((kind) => rows.filter((r) => r[5][3] === kind).length),
)
console.log(
  rows.length,
  'street segments,',
  rows.reduce((a, r) => a + r[4].length, 0),
  'curb positions',
)
writeFileSync(world + 'car-roads.json', '[\n' + rows.map((row) => JSON.stringify(row)).join(',\n') + '\n]\n')
