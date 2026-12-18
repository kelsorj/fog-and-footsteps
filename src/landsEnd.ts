import * as T from 'three'
import {
  Batch,
  Wall,
  roof,
  random,
  type Building,
  type Point,
  type Finish,
  type Elevation,
  type V,
} from './geometry'
import { Boards } from './stationAccess'
import { legion } from './legion'
import type { Basin } from './parkWater'
export type WesternSites = {
  campus: string[]
  garage: Point[]
  cliff: Point[]
  flags: Point[]
  rocks: Point[][]
  breakwaters: Point[][]
  shore: Point[]
  bluff: Point[]
  terrace: Point[]
}
const limestone = 0xe9e0ca,
  trim = 0xfcf4df,
  glass = 0x344f5d,
  iron = 0x505b5d
// The winding order of the footprint determines which side faces the street.
function exterior(p: Point[]) {
  return p.reduce((a, [x, z], i) => a + x * p[(i + 1) % p.length][1] - z * p[(i + 1) % p.length][0], 0) > 0
    ? -1
    : 1
}

const footprintTest = document.createElement('canvas').getContext('2d')!
// Some low offshore DEM samples poke through the sea. Trim the grid on
// the ocean side of the mapped coast before building terrain and collision.
export function gradeCoast(t: Elevation, shore: Point[]) {
  const [west, north, width, , step] = t.info
  const offshore = new Path2D()
  offshore.moveTo(west, shore[0][1])
  for (const [x, z] of shore) offshore.lineTo(x, z)
  offshore.lineTo(west, shore[shore.length - 1][1])
  offshore.closePath()
  for (let z = -270; z <= 105; z += step)
    for (let x = -9450; x <= -9325; x += step) {
      if (!footprintTest.isPointInPath(offshore, x, z)) continue
      const i = (x - west) / step + (width * (z - north)) / step
      t.values[i] = Math.min(-1.4, t.values[i])
    }
}
export function hospital(b: Batch, item: Building) {
  const { p, id, top } = item
  const out = exterior(p),
    low = item.base - 6
  const parking = ['0000665', '0000820', 'west-garage'].includes(id)
  const main = ['0000193', '0000194', '0000826', '0001821'].includes(id)
  const floors = Math.max(1, Math.round((top - item.base) / (parking ? 3.14 : 3.64)))
  const rng = random(Number(id) * 1879)
  roof(b, p, top, parking ? 0x91928b : main ? 0xc9c7c0 : rng() < 0.5 ? 0xb1b3ad : 0xa39e97)
  for (let j = 0; j < p.length; j++) {
    const w = new Wall(b, ...p[j], ...p[(j + 1) % p.length]),
      l = w.len
    if (l < 0.05) continue
    w.face('flat', parking ? 0x505456 : main ? 0xe6e3d6 : 0xd1bd9e, 0, low, l, top - low)
    w.ledge(trim, l / 2, top, l + 0.12, 0.49, 0.34)
    if (l < 2.6) continue
    const spacing = parking ? 6.6 : main ? 3.06 : 3.8
    const bays = Math.max(1, Math.round(l / spacing)),
      dx = l / bays
    for (let i = 0; i < floors; i++) {
      const y = top - 0.97 - (i * (top - item.base)) / floors
      if (parking) w.ledge(0xc6c2b3, l / 2, y - 2, l + 0.1, 1.39, 0.31)
      else
        for (let k = 0; k < bays; k++) {
          const u = (k + 0.5) * dx,
            d = dx * (main ? 0.56 : 0.67)
          w.face('flat', glass, u - d / 2, y - 1.98, d, 1.93, 0.075 * out)
          w.ledge(trim, u, y - 1.99, d + 0.22, 0.14, 0.34)
          w.ledge(0xb1b4ae, u, y - 0.68, d, 0.086, 0.21)
        }
    }
    if (main || parking)
      for (let k = 0; k <= bays; k++)
        w.ledge(parking ? 0xaaa897 : trim, k * dx, (top + low) * 0.5, 0.41, top - low + 0.49, 0.48)
  }
  const box = new T.Box2().setFromPoints(p.map(([x, z]) => new T.Vector2(x, z)))
  const path = new Path2D()
  for (const [x, z] of p) path.lineTo(x, z)

  for (let x = box.min.x + 5; x < box.max.x; x += parking ? 3 : 14)
    for (let z = box.min.y + 6; z < box.max.y; z += 13) {
      if (![-3, 3].every((a) => [-3, 3].every((d) => footprintTest.isPointInPath(path, x + a, z + d)))) continue
      if (parking) b.box(0xe3dfca, x, top + 0.035, z, 0.105, 0.08, 5, 0.24)
      else if (rng() < (main ? 0.36 : 0.21)) {
        b.box(0x909a99, x, top + 0.57, z, 4.1, 1.16, 2.53, -0.23)
        b.box(0xced0c7, x, top + 1.17, z, 4.25, 0.15, 2.66, -0.23)
        for (const s of [-1, 1]) b.post(iron, x + s * 0.95, top + 1.25, z, 0.15, 1.27)
      }
    }
}

function cliffHouse(b: Batch, boards: Boards, lots: Building[], outline: Point[]) {
  const p = outline.slice(0, -1)
  const sign = exterior(p)
  lots.push({ id: 'west-cliff', base: 9, top: 32.4, p })
  roof(b, p, 30.95, 0xa8a69b)
  // The 1909 masonry building sits south of the glazed contemporary wing.
  for (let i = 0; i < p.length; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length]),
      l = w.len
    const north = (p[i][1] + p[(i + 1) % p.length][1]) / 2 < 18
    w.face('flat', north ? 0x7a8888 : limestone, 0, 9, l, 21.96)
    for (const y of [17.4, 21.74, 26.15, 30.6, 31.1])
      w.ledge(north ? iron : trim, l / 2, y, l + 0.16, 0.27, y > 30 ? 0.82 : 0.36)
    const n = Math.max(1, Math.round(l / (north ? 2.12 : 3.41)))
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * l) / n,
        d = (l / n) * (north ? 0.94 : 0.74)
      for (const y of [18.1, 22.2, 26.63]) {
        w.face('flat', north ? 0x405862 : 0x3b4e52, u - d / 2, y, d, 3.37, 0.076 * sign)
        w.ledge(north ? 0x95a09d : trim, u, y + 2.42, d, 0.117, 0.21)
        w.ledge(north ? 0x95a09d : trim, u, y + 1.65, 0.094, 3.39, 0.22)
        if (!north) w.ledge(trim, u, y - 0.054, d + 0.26, 0.16, 0.48)
      }
    }
  }
  const yaw = 0.26
  b.box(0xbeb9a9, -9352, 31.52, 35, 20, 1.15, 19, yaw)
  for (let i = -1; i <= 1; i++) b.box(0x8c9593, -9352 + i * 4, 32.37, 35 - i, 2.87, 0.61, 4.3, yaw)
  b.box(0x718995, -9357, 31.43, 10, 11, 0.92, 10, yaw)
  // The small Camera Obscura sits separately at the western edge of the terrace.
  const x = -9376.2,
    z = 50.6,
    h = 16.99
  const a = 3.36
  const ring: Point[] = [
    [x - a, z - a],
    [x + a, z - a],
    [x + a, z + a],
    [x - a, z + a],
  ]
  lots.push({ id: 'west-camera', base: 10, top: h + 6, p: ring })
  b.box(0xd8c8b1, x, h + 1, z, a * 2, 6, a * 2)
  b.box(iron, x, h + 4, z, 7.16, 0.34, 7.16)
  b.post(iron, x, h + 4.13, z, 1.15, 2.34)
  b.solid('ball', 0xd2d1be, x, h + 5.28, z, 2.4, 1.55, 2.4)
  b.rod(iron, [x, h + 2, z + 3.3], [x, h + 2, z + 4.6], 2.52)
  b.rod(0x172f40, [x, h + 2, z + 4.6], [x, h + 2, z + 4.7], 1.97)
  boards.sign(b, x + 3.46, h + 3.05, z, 5.58, 0, 'CAMERA OBSCURA', '#403e35')
}

function ruins(b: Batch, basins: Basin[], west: WesternSites) {
  const rng = random(1896)
  const stone = 0x9c9789
  for (let i = 1; i < west.shore.length; i++) {
    const edge = new Wall(b, ...west.shore[i - 1], ...west.shore[i])
    for (let u = 0; u < edge.len; u += 1.35) {
      const [x, , z] = edge.pt(u, 0, rng() * 6 - 3)
      if (z < -94 && z > -195) continue
      const y = Math.max(0, b.at(x, z))
      b.solid(
        'crown',
        rng() < 0.5 ? 0x736b5f : 0x59544d,
        x,
        y,
        z,
        2.5 + rng() * 5,
        1.8 + rng() * 4,
        3 + rng() * 5,
        rng() * 3,
      )
    }
  }
  // The bluff and terrace run north to south, with open ocean to the right
  // of a person following the path. Keep the rocks outside the walkway.
  for (let i = 1; i < west.bluff.length; i++) {
    const edge = new Wall(b, ...west.bluff[i - 1], ...west.bluff[i])
    for (let u = 0; u < edge.len; u += 1.8) {
      const [x, , z] = edge.pt(u, 0)
      const top = b.at(x, z) + rng() * 1.2
      for (const out of [2.1, 6, 11]) {
        const h = Math.max(1, top * (1 - (out - 2) / 13)) * (0.82 + 0.23 * rng())
        b.solid(
          'crown',
          rng() < 0.5 ? 0x635d56 : 0x817467,
          ...edge.pt(u, h * 0.42, out + rng()),
          4 + 4 * rng(),
          h * 1.09,
          5 + 2 * rng(),
          rng() * 3,
        )
      }
    }
  }
  for (let i = 1; i < west.terrace.length; i++) {
    const edge = new Wall(b, ...west.terrace[i - 1], ...west.terrace[i])
    const n = Math.ceil(edge.len / 2)
    const pt = (k: number, offset: number): V => {
      const [x, , z] = edge.pt((k * edge.len) / n, 0)
      return [x, b.at(x, z) + offset, z]
    }
    for (let j = 0; j < n; j++) {
      b.quad('flat', stone, pt(j, -3), pt(j + 1, -3), pt(j + 1, 0.42), pt(j, 0.42))
      b.rod(limestone, pt(j, 0.38), pt(j + 1, 0.38), 0.48, 'matte', 'box')
      b.rod(iron, pt(j, 0.5), pt(j, 1.25), 0.094)
      for (const h of [0.85, 1.26]) b.rod(iron, pt(j, h), pt(j + 1, h), 0.1)
    }
  }
  // Preserve the irregular wet edges. Only the surviving pool edges on
  // the ocean side get a concrete curb.
  for (const pool of basins) {
    const fountain = pool.name === 'Legion of Honor fountain'
    if (!pool.name.startsWith('Sutro Baths') && !fountain) continue
    const p = pool.rings[0]
    for (let j = 1; j < p.length; j++) {
      const wall = new Wall(b, ...p[j - 1], ...p[j])
      if (!fountain && p[j][0] > -9302) continue
      wall.ledge(
        fountain ? limestone : stone,
        wall.len / 2,
        pool.level - 0.14,
        wall.len + 0.22,
        fountain ? 1 : 1.15,
        fountain ? 0.83 : 0.59,
      )
    }
    if (fountain) {
      b.post(0xc5c4af, -7982.1, pool.level - 0.4, -518.7, 0.94, 2)
      for (let j = 0; j < 22; j++) {
        const a = (2 * Math.PI * j) / 22
        const pt = (u: number): V => [
          -7982.1 + Math.cos(a) * u * 4,
          pool.level + 0.5 * (1 - u) + 8 * u * (1 - u),
          -518.7 + Math.sin(a) * u * 4,
        ]
        for (let i = 0; i < 8; i++) b.rod(0xc4f1f1, pt(i / 8), pt((i + 1) / 8), 0.055)
      }
    }
  }
  for (const ring of west.breakwaters)
    for (let i = 1; i < ring.length; i++) {
      const edge = new Wall(b, ...ring[i - 1], ...ring[i])
      for (let u = 0; u < edge.len; u += 1.72) {
        const [x, , z] = edge.pt(u, 0, rng() * 1.5 - 0.75)
        b.solid(
          'crown',
          rng() < 0.5 ? 0x635c52 : 0x837c70,
          x,
          Math.max(0.27, b.at(x, z)),
          z,
          2.72 + rng(),
          1.48 + rng() * 1.9,
          2.71 + rng(),
          rng() * 3,
        )
      }
    }
  for (const ring of west.rocks) {
    const box = new T.Box2().setFromPoints(ring.map((p) => new T.Vector2(...p)))
    const { x, y: z } = box.getCenter(new T.Vector2()),
      d = box.getSize(new T.Vector2())
    for (let j = 0; j < 16; j++) {
      const a = (rng() - 0.5) * 0.7,
        c = (rng() - 0.5) * 0.7
      b.solid(
        'crown',
        j % 2 ? 0x554e46 : 0x776e5c,
        x + a * d.x,
        0,
        z + c * d.y,
        d.x * 0.54,
        5 + 12 * rng(),
        d.y * 0.6,
        rng() * 0.4,
      )
    }
  }
  // Fragments of the concrete perimeter and former tank partitions.
  for (const [x, z, u, v] of [
    [-9325, -176, -9335, -104],
    [-9335, -104, -9289, -97],
    [-9289, -97, -9286, -121],
    [-9314, -101, -9316, -84],
    [-9320, -102, -9323, -78],
    [-9323, -78, -9292, -74],
    [-9322, -89, -9289, -85],
    [-9328, -168, -9320, -210],
    [-9320, -210, -9298, -203],
  ]) {
    const edge = new Wall(b, x, z, u, v)
    for (let k = 0; k < edge.len; k += 2.25) {
      const [a, , c] = edge.pt(k, 0)
      const h = b.at(a, c)
      if (h < 0.3 || rng() < 0.065) continue
      edge.ledge(rng() > 0.3 ? stone : 0x857e70, k, h - 0.54, 2.26, 2.4 + rng() * 0.62, 0.73)
      if (k % 9 === 0) edge.ledge(0x8d877b, k, h, 1.06, 2.94, 1.23)
    }
  }
}

export function buildWest(scene: T.Scene, t: Elevation, finish: Finish, west: WesternSites, basins: Basin[]) {
  const lots: Building[] = []
  legion(scene, t, finish, lots)
  const boards = new Boards(1)
  const b = new Batch(t, { ...finish, wayfinding: boards.material })
  cliffHouse(b, boards, lots, west.cliff)
  const cliff = new T.Group()
  cliff.name = 'Cliff House and Camera Obscura'
  scene.add(cliff)
  b.build(cliff)
  ruins(b, basins, west)
  const coast = new T.Group()
  coast.name = 'Sutro Baths and Lands End'
  b.build(coast)
  scene.add(coast)
  const garage = { id: 'west-garage', p: west.garage.slice(0, -1), base: 103, top: 109.6 }
  lots.push(garage)
  hospital(b, garage)
  const campus = new T.Group()
  campus.name = 'Fort Miley VA'
  b.build(campus)
  scene.add(campus)
  return lots
}
