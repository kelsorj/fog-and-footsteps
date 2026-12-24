import type { Batch, Elevation, Point, V } from './geometry'
import type { Street, StreetData } from './streetDetail'

// The 5 m terrain grid blends the uphill walls into these narrow stairs.
// Level the cross slope at the two upper flights and spread the cliff at
// Sansome over the full lower flight. The ground mesh remains walkable.
export function gradeTelegraphHill(t: Elevation) {
  const [west, north, width, , step] = t.info
  const set = (x: number, z: number, h: number) => {
    t.values[((z - north) / step) * width + (x - west) / step] = h
  }
  for (let x = 430; x <= 475; x += 5) {
    const h = t.at(x, -1017.3)
    set(x, -1020, h)
    set(x, -1015, h)
  }
  for (let z = -1125; z <= -1090; z += 5) {
    const h = t.at(576.7, z)
    set(575, z, h)
    set(580, z, h)
  }
  for (let x = 575; x <= 650; x += 5) {
    const h = t.at(x, -1123)
    set(x, -1125, h)
    set(x, -1120, h)
  }
  for (let x = 600; x <= 645; x += 5) {
    const h = t.at(x, -1028)
    set(x, -1030, h)
    set(x, -1025, h)
  }
  for (let x = 650; x <= 680; x += 5) {
    for (let z = -1030; z <= -1015; z += 5) set(x, z, 8 + (680 - x) * 0.7)
  }
}

// Paper streets often extend to the center of a cross street. Keep the
// navigation line intact, but build ground-level treads and rails only on
// the dry side of the curb. Use the same round-ended road strokes as the
// terrain. This runs once per flight segment when a near tile loads.
function clearRuns(roads: Street[], width: number, a: Point, b: Point, count: number) {
  const dx = b[0] - a[0], dz = b[1] - a[1]
  const runs: [number, number][] = []
  // Enclose each tread, including its two outside corners, and reserve
  // one metre for pedestrians to pass the bottom post.
  const margin = Math.hypot(width, Math.hypot(dx, dz) / count) / 2 + 1
  const blocked = new Uint8Array(count)
  for (const [, w, line] of roads) {
    const radius = w / 2 + margin
    for (let k = 1; k < line.length; k++) {
      const [x, z] = line[k - 1], [u, v] = line[k]
      if (Math.max(x, u) + radius < Math.min(a[0], b[0]) ||
          Math.min(x, u) - radius > Math.max(a[0], b[0]) ||
          Math.max(z, v) + radius < Math.min(a[1], b[1]) ||
          Math.min(z, v) - radius > Math.max(a[1], b[1])) continue
      const rx = u - x, rz = v - z
      const length2 = rx * rx + rz * rz || 1
      for (let i = 0; i < count; i++) {
        const f = (i + 0.5) / count
        const px = a[0] + f * dx - x, pz = a[1] + f * dz - z
        const t = Math.min(1, Math.max(0, (px * rx + pz * rz) / length2))
        if ((px - t * rx) ** 2 + (pz - t * rz) ** 2 < radius ** 2) blocked[i] = 1
      }
    }
  }
  for (let i = 0; i < count;) {
    if (blocked[i]) {
      i++
      continue
    }
    const start = i
    while (i < count && !blocked[i]) i++
    runs.push([start, i])
  }
  return runs
}

// The twelve mapped flights have distinct landings. Keep all 163 risers
// between them. The colored bands are an original interpretation in the
// map palette, using the project description at 16thavenuetiledsteps.com.
const glaze = [0x243862, 0x345895, 0x3d96ae, 0x5fb9ae, 0x86b773, 0xd4a64f, 0xe37144, 0x485581, 0x29396e]

export function stairways(b: Batch, paths: StreetData['paths'], west: number, north: number, roads: Street[] = []) {
  for (const [name, width, path, kind] of paths) {
    if (kind !== 'steps') continue
    const [x, z] = path[0]
    // These mapped steps belong to the bridge, above the J Church tracks.
    if (name === '19Th St' && x === -2214.2 && z === 3280.9) continue
    if (name === 'Lyon St' && x > -3230 && x < -3220 && z < -610 && z > -760) continue
    const mosaic = name === 'Moraga St' && x >= -6225 && x < -6157 && z > 3028 && z < 3037
    const mandalay = name === 'Mandalay Ln'
    const mayflower = name === 'Mayflower St' && x === -928.6 && z === 5427.5
    const wood = mayflower || (name === 'Filbert Steps' && x >= 570 && x <= 653) || name === 'Harry St'
    const tread = wood ? 0x967354 : name === 'Greenwich Steps' ? 0xaa7358 : mandalay ? 0x857e73 : 0xb9ae9e
    const rail = wood ? 0x624b38 : 0x384c49
    const within = (u: number, v: number) => u >= west && u < west + 250 && v >= north && v < north + 250
    const points: Point[] = mosaic ? [path[0], path[path.length - 1]] : path
    for (let i = 1; i < points.length; i++) {
      const [a, c] = points[i - 1],
        [d, f] = points[i]
      const length = Math.hypot(d - a, f - c)
      if (length < 0.2) continue
      const ux = (d - a) / length,
        uz = (f - c) / length,
        yaw = -Math.atan2(uz, ux)
      const count = mosaic ? (length > 5 ? 22 : length > 3 ? 12 : 9) : Math.max(1, Math.round(length / 0.32))
      const run = length / count
      // A tile owns only the centers inside it. Both neighbors evaluate
      // the complete flight so spacing never resets at a tile boundary.
      for (const [start, stop] of clearRuns(roads, width, points[i - 1], points[i], count)) {
        for (let j = start; j < stop; j++) {
          const u = a + (j + 0.5) * run * ux,
            v = c + (j + 0.5) * run * uz
          if (!within(u, v)) continue
          const bottom = b.at(u - (run * ux) / 2, v - (run * uz) / 2),
            top = b.at(u + (run * ux) / 2, v + (run * uz) / 2)
          const rise = Math.abs(top - bottom)
          const h = Math.max(bottom, top) + 0.065
          b.box(tread, u, h - (rise + 0.38) / 2, v, run + 0.004, rise + 0.38, width, yaw)
          if (wood || name === 'Greenwich Steps' || mandalay) {
            const lip = Math.sign(top - bottom) * (run / 2 - 0.017)
            b.box(
              wood ? 0xb9946d : mandalay ? 0xddd7c3 : 0xd8a57a,
              u - ux * lip,
              h - 0.011,
              v - uz * lip,
              0.039,
              mandalay ? 0.055 : 0.031,
              width + 0.01,
              yaw,
            )
          }
          if (mosaic) {
            const band = Math.floor((u + 6225) / 7.7)
            for (let k = -3; k <= 3; k++) {
              const col = band + Math.round(Math.sin(k * 0.86 + u * 0.4) * 0.61)
              const color = glaze[Math.min(glaze.length - 1, Math.max(0, col))]
              const side = (k * width) / 7
              b.box(
                color,
                u - (ux * run) / 2 - uz * side,
                h - rise * 0.5 - 0.042,
                v - (uz * run) / 2 + ux * side,
                0.021,
                rise + 0.045,
                width / 7 - 0.009,
                yaw,
              )
            }
          }
        }
        // No metal railing across the opening at Bradford.
        if (mayflower) continue
        const spans = Math.ceil(((stop - start) * run) / 1.65)
        for (const side of [-1, 1]) {
          const offset = side * (width / 2 - 0.08)
          let prev: V | undefined
          for (let j = 0; j <= spans; j++) {
            const dist = (start + ((stop - start) * j) / spans) * run,
              u = a + dist * ux - uz * offset,
              v = c + dist * uz + ux * offset
            const h = b.at(u + uz * offset, v - ux * offset)
            const cap: V = [u, h + 1.02, v]
            if (within(u, v)) {
              b.post(rail, u, h - 0.46, v, 1.48, wood ? 0.094 : 0.049)
              if (prev) {
                b.rod(rail, prev, cap, wood ? 0.095 : 0.059)
                if (mandalay) {
                  const edge = ([x, y, z]: V): V => [x - uz * side * 0.17, y - 0.89, z + ux * side * 0.17]
                  b.rod(0xb5afa2, edge(prev), edge(cap), 0.23, 'matte', 'box')
                }
              }
            }
            prev = cap
          }
        }
      }
    }
  }
}
