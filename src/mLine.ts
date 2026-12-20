import * as R from '@dimforge/rapier3d-compat'
import type { Object3D } from 'three'
import { random, type Batch, type Elevation, type V } from './geometry'
import type { Walker } from './physics'
import type { RailData } from './railNetwork'

// 2023 USGS San Francisco lidar, single returns within 1.5 m of the
// two running tracks. Interpolate along westing, which is monotone here.
// The crossovers share this surface, including at their four turnouts.
const grade = [
  [4830, 78.2],
  [4860, 79.05],
  [4900, 80.12],
  [4960, 82.04],
  [5000, 83.64],
  [5100, 87.98],
  [5200, 92.23],
  [5280, 95.82],
  [5320, 97.44],
  [5360, 98.94],
  [5400, 100.23],
  [5440, 101.16],
  [5480, 101.81],
  [5520, 102.31],
  [5560, 102.68],
  [5600, 102.83],
  [5640, 102.79],
  [5680, 102.55],
  [5720, 102.14],
  [5760, 101.56],
  [5800, 100.78],
  [5840, 99.83],
  [5880, 98.78],
  [5940, 97.05],
  [6010, 95.14],
]

function interpolate(points: number[][], d: number) {
  let i = 1
  while (i < points.length - 1 && points[i][0] < d) i++
  const [l, a] = points[i - 1],
    [r, b] = points[i]
  return a + ((b - a) * (d - l)) / (r - l)
}

// Called for BART only. The approaches blend into the ground-level track
// on each end without lifting pedestrians, buses or the street below.
export function mLineHeight(x: number, z: number) {
  const d = -x
  if (d >= 4855 && d <= 5990 && z >= 7750 && z <= 8400) return interpolate(grade, d)
}

// Span roads and driveways. On Alemany the supports stand to the north
// of the running tracks. The offsets and column dimensions are estimates.
const piers = [
  4882, 4908, 4928, 4948, 4969, 4990, 5011, 5035, 5056, 5077, 5098, 5119, 5140, 5161, 5182, 5203, 5224, 5245,
  5267, 5289, 5311, 5334, 5357, 5381, 5405, 5434, 5459, 5485, 5511, 5537, 5552, 5610, 5650, 5680, 5708, 5740,
  5770, 5800, 5830, 5874, 5912, 5938, 5964,
]
const offsets = new Map([
  [5610, -7.5],
  [5650, -7.5],
  [5680, -4],
  [5708, -4],
  [5740, -4],
  [5770, -4],
  [5800, -3],
  [5830, -5],
  [5874, 6],
])

export function mLineRoute(data: RailData) {
  const ways = new Map(data.paths.filter(([kind]) => kind === 'bart').map(([, , p, id]) => [id, p]))
  const track = (ids: number[]) =>
    ids
      .flatMap((id) => ways.get(id) ?? [])
      .map(([x, z]) => [-x, z])
      .sort((a, b) => a[0] - b[0])
  const a = track([30636596, 30636597, 1335811915, 24204350])
  const b = track([689610977, 689614095, 1335811916, 1335811917, 101549588])
  if ([a, b].some((p) => p.length < 2 || p[0][0] > 4820 || p.at(-1)![0] < 6020)) return
  return (d: number) => (interpolate(a, d) + interpolate(b, d)) / 2
}

// The coarse relief blends the embankment up to I-280 and across Lawrence.
// Lower high points under the bridge and tie the ends into the embankment.
function underpass(t: Elevation, center: (d: number) => number) {
  const [west, north, width, , step] = t.info
  for (let d = 4830; d <= 6010; d += step) {
    const z = center(d),
      level = interpolate(grade, d)
    const cross = Math.hypot(1, (center(d + 3) - center(d - 3)) / 6)
    const depth = Math.max(0, Math.min(7.1, (d - 4855) / 10, (5990 - d) / 13))
    for (let j = Math.floor((z - north - 16) / step); north + j * step <= z + 16; j++) {
      const k = j * width + (-d - west) / step
      const distance = Math.abs(north + j * step - z) / cross
      const blend = Math.min(1, (d - 4830) / 25, (6010 - d) / 20, Math.max(0, (12 - distance) / 6))
      const ground = depth === 0 ? level : Math.min(t.values[k], level - depth)
      t.values[k] += (ground - t.values[k]) * blend
    }
  }
}

// Lawrence ends at De Wolf. The wall and fence below the tracks follow
// the back of the sidewalk, where the survey steps up at about 7.5 m.
function deWolf(b: Batch, player: Walker) {
  const rnd = random(168938)
  const point = (u: number, v: number, y: number): V => [
    -5267.23 - 0.812 * u - 0.584 * v,
    y,
    8203.34 + 0.584 * u - 0.812 * v,
  ]
  const top = (u: number) => 87.23 + 0.026 * u
  // Keep the coarse slope behind the wall, clear of the curb and walk.
  const {
    values,
    info: [west, north, width, , step],
  } = b.terrain
  for (let x = -5310; x <= -5240; x += step) {
    for (let z = 8165; z <= 8230; z += step) {
      const u = -0.812 * (x + 5267.23) + 0.584 * (z - 8203.34)
      const v = -0.584 * (x + 5267.23) - 0.812 * (z - 8203.34)
      const weight = Math.min(1, (u + 27) / 6, (39 - u) / 6, v / 4, (15 - v) / 5)
      if (weight <= 0) continue
      const k = ((z - north) * width + x - west) / step
      values[k] -= Math.max(0, values[k] - top(u) + 2.28) * weight
    }
  }
  for (let u = -21; u < 33; u += 3) {
    const a = top(u),
      c = top(u + 3)
    const wall = point(u + 1.5, 7.7, a - 1.32)
    b.box(0x999990, ...wall, 3.02, 2.72, 0.26, 0.623)
    player.box(...wall, 3.02, 3.84, 0.26, 0.623)
    b.rod(0x757872, point(u, 7.53, a - 2.5), point(u, 7.53, a + 0.65), 0.067)
    b.rod(0x686b64, point(u, 7.53, a + 0.64), point(u + 3, 7.53, c + 0.64), 0.041)
    b.quad(
      'chainLink',
      0xffffff,
      point(u, 7.53, a),
      point(u + 3, 7.53, c),
      point(u + 3, 7.53, c + 0.64),
      point(u, 7.53, a + 0.64),
      [0, 0, 29, 6],
    )
    for (let j = 0; j < 4; j++) {
      const [x, , z] = point(u + rnd() * 3, 10.6 + rnd() * 4.3, 0)
      const height = 1.6 + 2.4 * rnd()
      b.solid(
        'crown',
        rnd() > 0.5 ? 0x4b5b35 : 0x364727,
        x,
        Math.max(top(u) - 0.3, b.at(x, z)) + height * 0.12,
        z,
        2.4 + rnd(),
        height,
        2.5,
      )
    }
  }
  const pole = point(-4.6, 6.95, 89.6)
  b.box(0x62534a, ...pole, 0.24, 11, 0.24)
  player.box(...pole, 0.24, 11, 0.24)
  b.rod(0x5b5d5d, point(-4.6, 6.95, 93.2), point(-4.6, 4.1, 93.76), 0.08)
  b.rod(0x5b5d5d, point(-4.6, 4.1, 93.76), point(-4.6, 3.4, 93.76), 0.08)
  b.box(0xbabcb9, ...point(-4.6, 3.45, 93.65), 0.39, 0.18, 0.81, 0.623)
}

export function mLineBridge(b: Batch, scene: Object3D, data: RailData, player: Walker) {
  const center = mLineRoute(data)
  if (!center) return
  underpass(b.terrain, center)
  const concrete = 0xb0aba1,
    edge = 0x88877e,
    soffit = 0x73706a,
    steel = 0x565c57
  // A section at constant x cuts diagonally across each bend. Widen it
  // by the obliquity so the outside edge always clears the track bed.
  const section = (d: number) => {
    const h = interpolate(grade, d),
      z = center(d)
    const scale = Math.hypot(1, (center(d + 6) - center(d - 6)) / 12)
    return (v: number, y: number): V => [-d, h + y, z + v * scale]
  }
  for (const d of [4855, 5990]) {
    const f = section(d),
      side = d === 4855 ? 1 : -1
    b.quad(
      'flat',
      concrete,
      f(-5.12 * side, 0),
      f(5.12 * side, 0),
      f(5.12 * side, -1.49),
      f(-5.12 * side, -1.49),
    )
  }
  const points: number[] = [],
    faces: number[] = []
  for (let d = 4855; d <= 5990; d += 5) {
    const r = section(d)
    const i = points.length / 3
    points.push(...r(-5.12, 0), ...r(5.12, 0))
    if (!i) continue
    const l = section(d - 5)
    faces.push(i - 2, i, i - 1, i, i + 1, i - 1)
    b.quad('flat', edge, l(-5.12, 0), r(-5.12, 0), r(5.12, 0), l(5.12, 0))
    b.quad('flat', soffit, l(4.47, -1.49), r(4.47, -1.49), r(-4.47, -1.49), l(-4.47, -1.49))
    for (const side of [-1, 1]) {
      const [a, c] = side > 0 ? [l, r] : [r, l]
      const band = (v: number, top: number, out: number, bottom: number, color: number) =>
        b.quad(
          'flat',
          color,
          a(side * v, top),
          c(side * v, top),
          c(side * out, bottom),
          a(side * out, bottom),
        )
      band(5.12, 0.22, 5.12, -0.56, concrete)
      band(5.12, -0.56, 4.47, -0.86, soffit)
      band(4.47, -0.86, 4.47, -1.49, edge)
      band(4.85, 0.22, 5.12, 0.22, concrete)
      band(4.85, 0, 4.85, 0.22, edge)
      for (const y of [0.64, 1.19]) b.rod(steel, l(side * 4.99, y), r(side * 4.99, y), 0.079)
      b.rod(steel, r(side * 4.99, 0.22), r(side * 4.99, 1.19), 0.082)
    }
  }
  player.world.createCollider(R.ColliderDesc.trimesh(new Float32Array(points), new Uint32Array(faces)))
  for (const d of piers) {
    const z = center(d),
      offset = offsets.get(d) ?? 0
    const h = interpolate(grade, d),
      base = b.at(-d, z + offset) - 0.65
    const depth = Math.max(0.5, h - base - 1.8)
    const column: V = [-d, base + depth / 2, z + offset]
    b.box(concrete, ...column, 1.64, depth, 1.84)
    player.box(...column, 1.64, depth, 1.84)
    const run = Math.max(4.4, Math.abs(offset) + 1)
    const inner = (Math.sign(offset) * (run - 4.4)) / 2
    b.box(edge, -d, h - 1.91, z + inner, 2.35, 0.94, run + 4.4)
  }
  deWolf(b, player)
  b.build(scene)
}
