// Export the same one-metre curb grid used for walking, before decorative
// cuts and driveway heights. Output pairs of (x,z) points per gutter edge.
import { readFileSync, writeFileSync, writeSync } from 'node:fs'
import { StreetDetail } from '../src/streetDetail.ts'
import { curbMesh } from '../src/curbs.ts'
import { arcTiles, cornerTiles } from '../src/curbOpenings.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const streets = new StreetDetail(read('street-detail'), {})
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(streets.marks))
const data = readFileSync(process.argv[3] || 'public/world/corner-curbs.bin')
const corners = cornerTiles(new Uint32Array(data.buffer, data.byteOffset, data.length / 4))
const offsets = readFileSync(process.argv[4] || 'public/world/curb-arcs.bin')
const arcs = arcTiles(new Uint32Array(offsets.buffer, offsets.byteOffset, offsets.length / 4))
for (const key of read('index').tiles) {
  const [x, z] = key.split('_').map((n) => 250 * n)
  const { roads, details } = streets.tile(key, read(key).r)
  const mesh = curbMesh(
    x,
    z,
    roads,
    details,
    () => {},
    () => 0,
    undefined,
    undefined,
    corners.get(key),
    arcs.get(key),
  )
  if (!mesh) continue
  const { gutter, positions } = mesh
  const points = new Float32Array(gutter.length * 2)
  for (let j = 0; j < gutter.length; j++) {
    points[2 * j] = positions[gutter[j] * 3]
    points[2 * j + 1] = positions[gutter[j] * 3 + 2]
  }
  writeSync(1, points)
}
