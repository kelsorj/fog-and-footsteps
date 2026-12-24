// Baker between Vallejo and Broadway. West has 95 steps then a sloping
// sidewalk (DougK, WME5AJ). East crosses the 2448 driveway after 52
// steps and climbs 150 more (Sam Whiting, 2012). The 2023 USGS returns
// locate the crossing at z=-674..-671 and the wider west walk at -654.
import { Quaternion } from 'three'
import * as R from '@dimforge/rapier3d-compat'
import { type Batch, type Elevation, type Point, type V, random } from './geometry'
import type { Walker } from './physics'

const west = -3092.84,
  east = -3078.23,
  half = 0.65
// x, z start, z end, foot, crest, risers, left edge, right edge
// Consecutive rows with steps are one flight. Fit the changes of
// gradient along the hillside without inserting extra landings.
const runs = [
  [west, -696.04, -688.06, 70.48, 72.54, 17, west - half, west + half],
  [west, -688.06, -660, 72.54, 82.56, 65, west - half, west + half],
  [west, -660, -654.48, 82.56, 84.66, 13, west - half, west + half],
  [west, -654.48, -614, 84.66, 99.03, 0, -3094.03, -3091.15],
  [west, -614, -613.12, 99.03, 99.22, 0, -3094.03, -3091.15],
  [west, -613.12, -610.15, 99.22, 99.235, 0, -3094.03, -3091.15],
  [east, -697.22, -689, 70.09, 72.33, 17, east - half, east + half],
  [east, -689, -674.1, 72.33, 77.5, 35, east - half, east + half],
  // Carry the landing around the vehicle turn so there is no collision
  // lip between the terrain and the concrete strip at the bend.
  [east, -674.1, -670.77, 77.5, 77.81, 0, -3083.46, -3075.46],
  [east, -670.77, -664, 77.81, 81.56, 22, east - half, east + half],
  [east, -664, -656.4, 81.56, 84.0, 18, east - half, east + half],
  [east, -656.4, -624, 84.0, 95.37, 85, east - half, east + half],
  [east, -624, -614.29, 95.37, 99.01, 25, east - half, east + half],
  [east, -614.29, -610.15, 99.01, 99.15, 0, -3079.29, -3077.17],
] as const

export function bakerHeight(x: number, z: number) {
  if (z < -697.22 || z > -610.15 || x < -3094.03 || x > -3075.46) return
  for (const [, a, c, foot, crest, , left, right] of runs) {
    if (z >= a && z <= c && x >= left && x <= right) return foot + ((crest - foot) * (z - a)) / (c - a)
  }
}

// Keep both sidewalks clear of the 5 m ground chords. The first few
// treads meet the existing Vallejo level, above the measured street.
// Leave the private approach and the center of the drive untouched.
export function gradeBaker(terrain: Elevation) {
  const [ox, oz, width, rows, step] = terrain.info
  if (step !== 5) return
  for (const x of [-3095, -3090, -3080, -3075]) {
    const col = (x - ox) / step
    if (col < 0 || col >= width || !Number.isInteger(col)) continue
    for (let z = -695; z <= -615; z += step) {
      if (x === -3095 && z === -695) continue
      const row = (z - oz) / step
      if (row < 0 || row >= rows || !Number.isInteger(row)) continue
      const h = bakerHeight(x < -3085 ? west : east, z)!
      // The east landing begins between grid lines. Cut the uphill
      // shoulder as well so the driveway stays nearly level.
      const level = x > -3085 && z === -670 ? 77.62 : h - 0.13
      const i = row * width + col
      terrain.values[i] = Math.min(terrain.values[i], level)
    }
  }
}

// Keep the city tree inventory. Shift only trunks landing on the two
// concrete walks, the driveway or their low borders into the planted bank.
export function bakerTree(p: Point): Point {
  const [x, z] = p
  if (z > -611 || z < -697) return p
  if (x === -3094.1 && z === -694) return [-3090.35, -688.65]
  if (x === -3080.7 && z === -674.5) return [-3081.42, -676.12]
  if (x === -3082.7 && z === -671.1) return [-3081.57, -666.77]
  if (x > -3094.64 && x < (z < -654.48 ? -3091.7 : -3090.64)) return [z < -654.48 ? -3091.16 : -3090.06, z]
  if (x > -3079.48 && x < -3077.08) return [-3080.02, z]
  return p
}

export function paintBaker(g: CanvasRenderingContext2D) {
  g.save()
  g.fillStyle = '#65583f'
  g.fillRect(-3094.48, -697.2, 18.9, 83.2)
  for (const x of [-3094.72, -3079.98]) g.fillRect(x, -696.1, 3.96, 22.6)
  g.fillStyle = '#ada392'
  for (const [, a, c, , , , left, right] of runs) g.fillRect(left, a, right - left, c - a)
  // The narrow paved continuation bends toward the east garage.
  g.lineWidth = 3.34
  g.strokeStyle = '#ab9f89'
  g.lineCap = 'butt'
  g.beginPath()
  g.moveTo(-3086.5, -701)
  g.lineTo(-3086.5, -695)
  g.lineTo(-3085, -683)
  g.lineTo(-3084.8, -678.8)
  g.quadraticCurveTo(-3084.7, -672.43, -3080.53, -672.43)
  g.lineTo(-3075.46, -672.43)
  g.stroke()
  g.restore()
}

export function bakerStair(b: Batch, walker?: Walker) {
  const colliders: R.Collider[] = [],
    vertices: number[] = [],
    indices: number[] = []
  const rand = random(2628)
  const lip = 0xb7ae9d,
    edge = 0x938a7b
  const slab = (l: number, r: number, a: number, c: number, h: number, y: number, color: number) =>
    b.quad('flat', color, [l, h, a], [l, y, c], [r, y, c], [r, h, a])
  for (const [axis, a, c, foot, crest, steps, l, r] of runs) {
    const height = (z: number) => foot + ((crest - foot) * (z - a)) / (c - a)
    // Continuous walk planes share the nosing grade. Keep both sides
    // open at the driveway and at the point where the walk widens.
    const k = vertices.length / 3
    vertices.push(l, foot, a, l, crest, c, r, crest, c, r, foot, a)
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
    if (steps) {
      const depth = (c - a) / steps
      for (let j = 0; j < steps; j++) {
        const z = a + j * depth,
          end = z + depth,
          y = height(end)
        const shade = [0x81796d, 0x766f66, 0x706a5e, 0x7e766d][j % 4]
        b.quad('flat', shade, [r, height(z), z], [l, height(z), z], [l, y - 0.027, z], [r, y - 0.027, z])
        b.quad('flat', lip, [r, y - 0.027, z], [l, y - 0.027, z], [l, y, z], [r, y, z])
        slab(l, r, z, z + 0.035, y, y, lip)
        slab(l, r, z + 0.035, end, y, y, j % 3 ? 0xa59e91 : 0xaba294)
      }
    } else {
      const n = Math.ceil((c - a) / 1.52)
      for (let j = 0; j < n; j++) {
        const z = a + (j * (c - a)) / n,
          end = a + ((j + 1) * (c - a)) / n
        slab(l, r, z, z + 0.016, height(z), height(z + 0.016), 0x796f62)
        slab(l, r, z + 0.016, end, height(z + 0.016), height(end), j % 3 ? 0xb0a798 : 0xb4ab9f)
      }
    }
    for (const side of [-1, 1]) {
      const x = side < 0 ? l : r
      const outer = x + side * 0.14
      const up = steps ? 0.203 : 0
      const A: V = [x, foot + up, a],
        C: V = [x, crest + up, c]
      b.quad('flat', edge, [x, foot - 0.84, a], [x, crest - 0.84, c], C, A)
      if (!steps) continue
      slab(Math.min(x, outer), Math.max(x, outer), a, c, foot + up, crest + up, lip)
      b.quad(
        'flat',
        edge,
        [outer, foot - 0.84, a],
        [outer, crest - 0.84, c],
        [outer, crest + up, c],
        [outer, foot + up, a],
      )
      for (const [z, y] of [
        [a, foot],
        [c, crest],
      ])
        if (!runs.some(([u, start, end, , , n]) => u === axis && n && (z === a ? end === z : start === z)))
          b.quad('flat', edge, [x, y - 0.16, z], [outer, y - 0.16, z], [outer, y + up, z], [x, y + up, z])
      if (walker) {
        const coords = []
        for (const u of [x, outer]) for (const h of [-0.84, up]) coords.push(u, foot + h, a, u, crest + h, c)
        const shape = R.ColliderDesc.convexHull(new Float32Array(coords))
        if (shape) colliders.push(walker.world.createCollider(shape))
      }
      // Small clumps of ivy at the concrete margins, open along the
      // garage cut. The lower east wall lies tight against its house.
      for (let z = a + 0.45; z < c - 0.46; z += 0.74 + rand() * 0.41) {
        if (axis === east && side > 0 && z < -677.6) continue
        const h = 0.29 + rand() * 0.55
        b.solid(
          'crown',
          rand() < 0.5 ? 0x475731 : 0x57683d,
          outer + 0.42 * side,
          height(z) + h * 0.42,
          z,
          0.89,
          h * 1.4,
          1.31,
          rand(),
        )
      }
    }
  }
  if (walker)
    colliders.push(
      walker.world.createCollider(
        R.ColliderDesc.trimesh(new Float32Array(vertices), new Uint32Array(indices), R.TriMeshFlags.FIX_INTERNAL_EDGES),
      ),
    )
  // Low planting on either side of the driveway, with taller foliage
  // uphill of its bend. The upper west sidewalk is broad and clear.
  for (let z = -669.2; z < -614.1; z += 1.64) {
    for (let x = -3089.7; x < -3079.6; x += 1.96) {
      const u = x + rand() * 0.38,
        v = z + rand() * 0.46
      const h = 0.64 + rand() * 1.54
      b.solid('crown', rand() < 0.51 ? 0x3a4a2e : 0x506236, u, b.at(u, v) + 0.36 * h, v, 2.53, h * 1.34, 2.44, rand())
    }
  }
  for (const x of [-3090.66, -3080.44]) {
    for (let z = -695.5; z < -675; z += 1.36) {
      const h = 0.4 + rand() * 0.87
      b.solid('crown', 0x586737, x, b.at(x, z) + 0.4 * h, z, 1.45, h * 1.2, 1.88, rand())
    }
  }
  // Grey mast beside the western stairs and the small red alarm box.
  const pole: V = [-3091.12, b.at(-3091.12, -696.59), -696.59]
  b.post(0x7e7d76, ...pole, 8.36, 0.16)
  b.post(0x686762, ...pole, 0.29, 0.31)
  b.rod(0x888983, [pole[0], pole[1] + 8.22, pole[2]], [-3089.42, pole[1] + 8.63, -697.54], 0.079)
  b.solid('ball', 0x989996, -3089.42, pole[1] + 8.56, -697.54, 0.59, 0.2, 0.4)
  // Two warning diamonds at the end of the short parking bay.
  const sx = -3084.05, sz = -697.09, sy = b.at(sx, sz)
  b.post(0x77736d, sx, sy, sz, 2.24, 0.07)
  const angle = new Quaternion(0, 0, Math.sin(Math.PI / 8), Math.cos(Math.PI / 8))
  for (const [h, w] of [[2.04, 0.59], [1.29, 0.39]]) {
    b.solid('box', 0x624e2c, sx, sy + h, sz, w, w, 0.064, 0, 'matte', angle)
    b.solid('box', 0xdfa334, sx, sy + h, sz - 0.037, w - 0.039, w - 0.039, 0.023, 0, 'matte', angle)
  }
  const box: V = [-3091.58, b.at(-3091.58, -697.45), -697.45]
  b.post(0x878780, ...box, 1.13, 0.078)
  b.box(0x8f3830, box[0], box[1] + 1.16, box[2], 0.26, 0.4, 0.25)
  b.box(0x54534d, box[0], box[1] + 1.15, box[2] - 0.134, 0.2, 0.24, 0.024)
  if (walker)
    colliders.push(
      walker.box(pole[0], pole[1] + 4, pole[2], 0.2, 8, 0.2),
      walker.box(box[0], box[1] + 0.67, box[2], 0.25, 1.34, 0.25),
    )
  return colliders
}
