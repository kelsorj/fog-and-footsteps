import { type Batch, type Point, random, contains } from './geometry'
import { urbanTrees } from './trees'

// Garden contours are cut around both building footprints and paths in
// the bake. Keep the same random sequence in neighboring tiles and only
// emit plants on the tile that owns their base.
export function stairGardens(b: Batch, beds: Point[][][], west: number, north: number) {
  const trees: Point[] = []
  for (const rings of beds) {
    const outer = rings[0],
      xs = outer.map((p) => p[0]),
      zs = outer.map((p) => p[1])
    const minX = Math.min(...xs),
      minZ = Math.min(...zs),
      maxX = Math.max(...xs),
      maxZ = Math.max(...zs)
    const rng = random(Math.round(minX * 37 + minZ * 67))
    const holes = rings.slice(1)
    // The Mayflower stair entrance is flanked by large shrubs. Keep the
    // view downhill over the lower garden on the east side of Bradford.
    const mayflower = minX >= -918 && maxX <= -866 && minZ >= 5423 && maxZ <= 5446
    const inside = (x: number, z: number) =>
      contains(outer, x, z) && !holes.some((hole) => contains(hole, x, z))
    const leaves = [0x415832, 0x567346, 0x819950, 0x526f40, 0x708247, 0x759378, 0x91a65b]
    const blooms = [0xf9ba47, 0xe7dae6, 0xe46f61, 0xa18bbb, 0xef997e]
    for (let u = minX; u < maxX; u += 1.13)
      for (let v = minZ; v < maxZ; v += 1.13) {
        const x = u + rng() * 1.13,
          z = v + rng() * 1.13,
          seed = Math.floor(rng() * 65536)
        if (x < west || z < north || x >= west + 250 || z >= north + 250 || !inside(x, z)) continue
        const r = random(seed)
        const tiled = x < -6000
        if (
          !tiled && !mayflower &&
          r() < 0.046 &&
          inside(x - 2, z) &&
          inside(x + 2, z) &&
          inside(x, z - 2) &&
          inside(x, z + 2)
        ) {
          trees.push([x, z])
          continue
        }
        // Only low ground cover at the boundary so foliage clears the handrails.
        const edge =
          !inside(x - 0.88, z) || !inside(x + 0.88, z) || !inside(x, z - 0.88) || !inside(x, z + 0.88)
        const y = b.at(x, z),
          size = (edge ? 0.3 : tiled ? 0.57 : mayflower && x < -890 ? 1.18 : 0.77) * (0.64 + r() * 0.73)
        const tint = leaves[Math.floor(r() * leaves.length)]
        b.solid('crown', tint, x, y + size * 0.31, z, size * 1.7, size * 1.53, size * 1.7, r() * 3)
        if (r() < (tiled ? 0.58 : 0.27)) {
          const color = blooms[Math.floor(r() * blooms.length)]
          for (let k = 0; k < 4; k++) {
            const a = k * 2.4 + r(),
              d = size * (0.08 + r() * 0.38)
            b.solid(
              'crown',
              color,
              x + d * Math.cos(a),
              y + size * (0.91 + r() * 0.17),
              z + d * Math.sin(a),
              0.2,
              0.15,
              0.21,
              a,
            )
          }
        }
      }
  }
  if (trees.length) urbanTrees(b, trees, 0.9)
}
