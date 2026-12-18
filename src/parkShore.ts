import * as T from 'three'
import { Batch, Wall, random, type Elevation, type Finish, type Point, type V } from './geometry'
import type { Walker } from './physics'
import { Boards } from './stationAccess'
import type { basinShape } from './parkWater'

type Lake = ReturnType<typeof basinShape>

// Only emit the reeds, riprap and coping that belong to this walking tile.
export function shore(b: Batch, lake: Lake, x: number, z: number) {
  if (
    lake.north < 700 ||
    lake.name === 'Lake Merced' ||
    lake.east < x ||
    lake.west > x + 250 ||
    lake.south < z ||
    lake.north > z + 250
  )
    return
  const h = lake.level,
    stone = lake.name === 'Spreckels Lake' || lake.name === 'Fly Casting Pools'
  const rng = random(x * 49 + z)
  for (const ring of lake.rings)
    for (let i = 1; i < ring.length; i++) {
      const [u, v] = ring[i - 1]
      if (u < x || u >= x + 250 || v < z || v >= z + 250) continue
      const edge = new Wall(b, u, v, ...ring[i])
      if (stone) {
        b.box(0x998f7e, ...edge.pt(edge.len / 2, h - 0.14), edge.len + 0.12, 0.58, 0.39, edge.yaw)
        b.box(0xb6ac99, ...edge.pt(edge.len / 2, h + 0.153), edge.len + 0.06, 0.08, 0.47, edge.yaw)
        continue
      }
      if (v < 1430 && v > 1400 && u < -6240 && u > -6305) continue
      for (let k = 0; k < edge.len; k += 0.84 + rng() * 0.55) {
        const [a, , c] = edge.pt(k, 0, rng() * 0.44 - 0.22)
        if (rng() > 0.22)
          b.solid(
            'crown',
            rng() < 0.5 ? 0x757163 : 0x827d6b,
            a,
            h + 0.035,
            c,
            0.62 + rng() * 0.8,
            0.24 + 0.45 * rng(),
            0.61 + rng() * 0.55,
            rng() * 3,
          )
        if (Math.sin(a * 0.31 + c * 0.14) + Math.sin(c * 0.51) < 0.46) continue
        for (let n = 0; n < 13; n++) {
          const dx = rng() - 0.5,
            dz = rng() - 0.5,
            j = h + 0.38 + rng() * 0.84
          const tip: V = [a + dx * 1.7, j, c + dz * 1.7]
          b.quad(
            'flat',
            n % 3 === 0 ? 0xa69f4c : 0x738034,
            [a + dx - 0.084, h - 0.1, c + dz],
            [a + dx + 0.084, h - 0.1, c + dz + 0.06],
            tip,
            tip,
            undefined,
            0.57,
          )
        }
      }
    }
}

// The two DataSF footprints near the boat rental are a timber boathouse and
// a floating service pier. Neither is a multi-storey block.
export const boatLots = new Set(['0013855', '0014815'])
export const parkProxy = (x: number, z: number) =>
  (x === -6254.5 && z === 1473.25) || (x === -6283 && z === 1406)
const docks = [
  [-6271, 1421, 2.8, 7.6],
  [-6263, 1424, 18.6, 2.65],
]
export const onLanding = (x: number, z: number) =>
  Math.abs(x + 6263) < 15 &&
  Math.abs(z - 1422) < 6 &&
  docks.some(([a, c, w, d]) => Math.abs(x - a) < w / 2 - 0.1 && Math.abs(z - c) < d / 2 - 0.1)

export function parkLandmarks(
  scene: T.Scene,
  t: Elevation,
  finish: Finish,
  player: Walker,
  lakes: Lake[],
  creeks: Point[][],
) {
  const boards = new Boards(2)
  const b = new Batch(t, { ...finish, wayfinding: boards.material })
  const level = lakes.find((l) => l.name === 'Blue Heron Lake')!.level
  const trim = 0xe5ddc5
  const wall = new Wall(b, -6296, 1408, -6270, 1413.25)
  const box = (col: number, u: number, y: number, v: number, w: number, h: number, d: number) =>
    b.box(col, ...wall.pt(u, level + y, v), w, h, d, wall.yaw)
  box(0x72452f, 13, 0.9, -4.7, 26, 5.2, 9.4)
  player.box(...wall.pt(13, level + 0.9, -4.7), 26, 5.2, 9.4, wall.yaw)
  for (let j = 0; j < 13; j++) {
    box(0x38505a, 1 + 2 * j, 1.65, 0.035, 1.56, 1.81, 0.16)
    box(trim, 1 + 2 * j, 1.65, 0.16, 0.06, 1.92, 0.08)
    box(trim, 1 + 2 * j, 2.14, 0.16, 1.56, 0.082, 0.08)
    box(0x895c3e, j * 2, 1.65, 0.17, 0.19, 3.66, 0.21)
  }
  box(trim, 13, 2.68, 0.18, 26, 0.14, 0.16)
  box(trim, 13, 0.68, 0.18, 26, 0.14, 0.16)
  for (const side of [-1, 1]) {
    const a = wall.pt(-0.8, level + 3.49, -4.7 + side * 5.82),
      c = wall.pt(26.8, level + 3.49, -4.7 + side * 5.82)
    b.quad('flat', 0x474239, a, c, wall.pt(26.8, level + 5.79, -4.7), wall.pt(-0.8, level + 5.79, -4.7))
    box(trim, 13, 3.46, -4.7 + side * 5.82, 27.6, 0.2, 0.2)
    const u = 13 + side * 13
    const peak = wall.pt(u, level + 5.79, -4.7)
    b.quad('flat', 0x72452f, wall.pt(u, level + 3.45, -9.4), wall.pt(u, level + 3.45, 0), peak, peak)
  }
  boards.sign(
    b,
    ...wall.pt(13, level + 2.92, 1.28),
    6,
    Math.PI / 2 - wall.yaw,
    'BLUE HERON LAKE',
    '#315242',
    'B O A T H O U S E',
  )
  for (const [x, z, w, d] of docks) {
    b.box(0x715742, x, level - 0.06, z, w, 0.43, d)
    player.box(x, level - 0.04, z, w, 0.43, d)
    for (let j = 0.16; j < w; j += 0.32) b.box(0xb19773, x - w * 0.5 + j, level + 0.158, z, 0.3, 0.036, d)
  }
  b.box(0x655843, -6254, level - 0.02, 1473.5, 11.3, 0.65, 26.4, -0.19)
  for (let j = 0; j < 6; j++) {
    const x = -6269 + 2.72 * j
    b.box(0x594e40, x, level + 0.51, 1425, 0.14, 1.32, 0.14)
    b.solid('ball', j % 2 ? 0x43a4b4 : 0xf5c469, x, level + 0.18, 1427.5, 1.83, 0.74, 3.95)
    b.box(0x395963, x, level + 0.53, 1427.6, 1.36, 0.11, 1.88)
    for (const d of [-0.45, 0.45]) b.box(trim, x, level + 0.66, 1427.6 + d, 1.44, 0.19, 0.4)
  }
  b.build(scene, false)
  const hill = new T.Group()
  hill.name = 'Huntington Falls and Golden Gate Pavilion'
  hill.add(pavilion(b, player))
  const cascade = creeks.find(([[x, z]]) => Math.hypot(x + 6079, z - 1643.5) < 2)
  if (cascade) falls(b, cascade)
  b.build(hill)
  scene.add(hill)

  // Illustrative model yachts. The keel, sail and boom share a local frame.
  const water = lakes.find((l) => l.name === 'Spreckels Lake')!.level
  for (const [x, z, heading, color] of [
    [-7747, 1176, 0.47, 0x972e21],
    [-7730, 1167, -0.32, 0x1b4b64],
    [-7762, 1155, 0.05, 0xffbf47],
    [-7707, 1152, 1.33, 0x2f5969],
    [-7775, 1144, 0.93, 0x22547f],
  ]) {
    const point = (u: number, h: number): V => [x + Math.cos(heading) * u, water + h, z + Math.sin(heading) * u]
    b.solid('ball', color, x, water + 0.06, z, 1.6, 0.28, 0.34, -heading)
    b.post(0x574b39, x, water + 0.13, z, 1.83, 0.025)
    for (const side of [-1, 1]) {
      const peak = point(0.03 * side, side === 1 ? 1.9 : 1.63)
      b.quad(
        'flat',
        side === 1 ? 0xf5f0de : color,
        point(0.035 * side, 0.35),
        point(side * 0.66, 0.38),
        peak,
        peak,
      )
    }
  }
  b.build(scene, false)
}

// The Golden Gate Pavilion on the east side of Strawberry Hill. The eaves
// lift at each of the eight ridges and meet a steeper upper roof.
function pavilion(b: Batch, player: Walker) {
  const x = -6017.3,
    z = 1699,
    y = b.at(x, z) + 0.18
  const red = 0xb72d1d,
    jade = 0x166247,
    gold = 0xe5ad44
  const at = (i: number, r: number, h: number): V => [
    x + r * Math.cos((i * Math.PI) / 4 + 0.12),
    y + h,
    z + r * Math.sin((i * Math.PI) / 4 + 0.12),
  ]
  const slab = new T.CylinderGeometry(4.53, 4.62, 1.5, 8)
  const platform = new T.Mesh(slab, new T.MeshLambertMaterial({ color: 0xc7bdac }))
  platform.rotation.y = Math.PI / 2 - 0.12
  platform.position.set(x, y - 0.75, z)
  platform.receiveShadow = true
  player.box(x, y - 0.74, z, 7.73, 1.48, 7.73, -0.12)
  for (let k = 0; k < 8; k++) {
    const [u, , v] = at(k, 3.75, 0)
    b.post(red, u, y, v, 3.84, 0.35)
    b.post(0xaba398, u, y, v, 0.36, 0.55)
    player.box(u, y + 1.87, v, 0.36, 3.74, 0.36)
    if (k !== 1 && k !== 5) {
      for (const h of [0.24, 0.83]) b.rod(0xbeb4a2, at(k, 4.2, h), at(k + 1, 4.2, h), 0.15, 'matte', 'box')
      for (let i = 0; i < 5; i++)
        b.post(0xbeb4a2, ...at(k + i / 5, 4 - 0.18 * Math.sin((Math.PI * i) / 5), 0), 0.91, 0.13)
    }
    for (const [h, col] of [
      [3, red],
      [3.24, gold],
      [3.46, jade],
    ])
      b.rod(col, at(k, 3.75, h), at(k + 1, 3.75, h), 0.24, 'matte', 'box')
    for (const [r, h, d, top] of [
      [5.16, 3.58, 2.48, 4.56],
      [2.89, 4.73, 0.1, 6.52],
    ]) {
      const eave = (i: number) =>
        at(i, r - 0.34 * Math.abs(Math.sin(i * Math.PI)), h + 0.52 * Math.cos(i * Math.PI) ** 4)
      for (let j = 0; j < 8; j++) {
        const a = k + j / 8
        b.quad('flat', j % 2 ? 0x287954 : jade, eave(a), eave(a + 0.125), at(a + 0.125, d, top), at(a, d, top))
        b.rod(gold, eave(a), eave(a + 0.125), 0.094)
      }
      b.rod(0x419e72, eave(k), at(k, d, top), 0.178)
    }
    b.quad('flat', red, at(k, 2.46, 4.53), at(k + 1, 2.46, 4.53), at(k + 1, 2.46, 5.18), at(k, 2.46, 5.18))
  }
  b.post(gold, x, y + 6.43, z, 0.69, 0.16)
  b.solid('ball', gold, x, y + 6.76, z, 0.48, 0.49, 0.48)
  return platform
}

// Follow the mapped stream down the surveyed slope. Skip projecting rocks
// through the two footpaths which cross the cascade.
function falls(b: Batch, path: Point[]) {
  const rng = random(52)
  const spans: [Point, Point][] = [
    [
      [-6069.47, 1644.28],
      [-6070.87, 1639.8],
    ],
    [
      [-6040.33, 1636.36],
      [-6042.56, 1646.1],
    ],
  ]
  for (let i = 1; i < path.length; i++) {
    const w = new Wall(b, ...path[i - 1], ...path[i])
    const p = (u: number, v: number): V => {
      const [x, , z] = w.pt(u, 0, v)
      return [x, b.at(x, z) + 0.19, z]
    }
    for (let u = 0; u < w.len; u += 0.65) {
      const next = Math.min(w.len, u + 0.65)
      const [x, y, z] = p(u, 0)
      if (spans.some(([a, c]) => Math.abs(x - (a[0] + c[0]) / 2) < 1.45)) continue
      for (const side of [-1, 1]) {
        b.solid(
          'crown',
          rng() > 0.45 ? 0x827a69 : 0x595a4e,
          ...p(u, side * (1.39 + rng() * 0.51)),
          1.35 + rng(),
          1.18 + rng(),
          1.47,
          rng() * 3,
        )
        b.quad(
          'flat',
          rng() > 0.63 ? 0xc6e5e1 : 0x81bdc1,
          p(u, 0),
          p(u, 1.4 * side),
          p(next, 1.4 * side),
          p(next, 0),
        )
      }
      b.solid('crown', 0xe6f3ec, x, y, z + rng() - 0.5, 0.84, 0.26, 0.64, rng() * 3)
    }
  }
  for (const [a, c] of spans) {
    const w = new Wall(b, ...a, ...c)
    const at = (u: number, v: number, h: number): V => {
      const [x, , z] = w.pt(u, 0, v)
      return [x, b.at(x, z) + h, z]
    }
    for (let u = 0; u < w.len; u += 0.23) b.box(0x966e49, ...at(u, 0, 0.04), 0.218, 0.1, 2.1, w.yaw)
    for (const side of [-1, 1])
      for (let u = 0; u < w.len; u += 1.2) {
        b.post(0x5c4632, ...at(u, side, 0), 1.04, 0.12)
        for (const h of [0.42, 1])
          b.rod(0x7d583e, at(u, side, h), at(Math.min(w.len, u + 1.2), side, h), 0.098, 'matte', 'box')
      }
  }
}
