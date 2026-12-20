import { Quaternion, Vector3 } from 'three'
import { Wall, type Building, type Batch, type Elevation, type Point } from './geometry'
import { inclinedSlab } from './inclinedSlab'
import type { Walker } from './physics'

// Third Street near Underwood. Front edge of OSM platform way 485458392
// (OpenStreetMap contributors, ODbL). Positive u runs south, toward the crossing.
const start: Point = [372.99, 7049.25]
const end: Point = [352.98, 7093.03]
const length = Math.hypot(end[0] - start[0], end[1] - start[1])
const dx = (end[0] - start[0]) / length,
  dz = (end[1] - start[1]) / length
const front = -0.11,
  back = -2.13
const ramp = 8.7,
  landing = 41.7
const green = 0x285853,
  trim = 0x88a3a0
const up = new Vector3(0, 1, 0),
  localZ = new Vector3(0, 0, 1)

// Two ramp ends and an 86 cm boarding deck. Sample the grade at
// the same four breaks for the physics, entry height and the mesh.
function level(terrain: Elevation, u: number) {
  const base = (d: number) => terrain.at(start[0] + dx * d + dz, start[1] + dz * d - dx)
  const a = u < ramp ? 0 : u < landing ? ramp : landing
  const b = u < ramp ? ramp : u < landing ? landing : length
  const t = (u - a) / (b - a)
  return (1 - t) * (base(a) + (a === 0 ? 0.035 : 0.86)) + t * (base(b) + (b === length ? 0.035 : 0.86))
}

export function boardingHeight(terrain: Elevation, x: number, z: number) {
  if (x >= 574 && x <= 605 && z >= 6540 && z <= 6597) {
    const u = (x - oak[0]) * southX + (z - oak[1]) * southZ
    const v = (z - oak[1]) * southX - (x - oak[0]) * southZ
    if (oakDeck.some(([a, c, l, r]) => u >= a && u <= c && v >= l && v <= r)) return oakLevel(terrain, u)
  }
  if (x < 352 || x > 376 || z < 7048 || z > 7096) return
  x -= start[0]
  z -= start[1]
  const u = x * dx + z * dz,
    v = z * dx - x * dz
  if (u >= 0 && u <= length && v >= back && v <= front) return level(terrain, u)
}

export function thirdPlatform(b: Batch, lot: Building, player?: Walker) {
  if (lot.id === '0152521' && lot.p.length === 4 && lot.p[0][0] === 593.23) return oakdale(b, player)
  if (lot.id !== '0163788' || lot.p.length !== 4 || lot.p[0][0] !== 363.68) return
  const colliders: ReturnType<Walker['box']>[] = []
  const w = new Wall(b, ...start, ...end)
  const y = (u: number) => level(b.terrain, u)
  // The center of the tilted box lies half its thickness below the top plane.
  function plank(
    color: number,
    a: number,
    c: number,
    h0: number,
    h1: number,
    v: number,
    depth: number,
    thickness: number,
    solid = false,
  ) {
    inclinedSlab(w, color, a, c, h0, h1, v, depth, thickness, solid && player ? { walker: player, colliders } : undefined)
  }

  for (const [a, c] of [
    [0, ramp],
    [ramp, landing],
    [landing, length],
  ]) {
    plank(0x706e68, a, c, y(a), y(c), (front + back) / 2, front - back, 1.18, true)
    plank(0xd5c9b4, a, c, y(a) + 0.009, y(c) + 0.009, (front + back) / 2, front - back, 0.14)
    plank(0xf4c451, a, c, y(a) + 0.019, y(c) + 0.019, front - 0.17, 0.31, 0.024)
    for (const h of [0.47, 1.05]) plank(green, a, c, y(a) + h, y(c) + h, back + 0.05, 0.055, 0.06)
    if (player) {
      const rot = new Quaternion()
        .setFromAxisAngle(up, w.yaw)
        .multiply(new Quaternion().setFromAxisAngle(localZ, Math.atan2(y(c) - y(a), c - a)))
      colliders.push(
        player.box(
          ...w.pt((a + c) / 2, (y(c) + y(a)) / 2 + 0.53, back + 0.05),
          Math.hypot(c - a, y(c) - y(a)),
          1.06,
          0.09,
          rot,
        ),
      )
    }
  }
  for (let j = 0; j <= 24; j++) {
    const d = (j * length) / 24
    b.post(green, ...w.pt(d, y(d), back + 0.05), 1.07, 0.066)
  }

  // The survey roof is 14.8 m long. Four separate rising panels cantilever
  // from the back, leaving the platform edge and the aisle unobstructed.
  for (let j = 0; j <= 4; j++) {
    const a = 26.78 + j * 3.69,
      c = a + 3.69
    const h = y(a)
    const post = j === 0 ? 2.44 : 3.39
    w.ledge(green, a, h + post / 2, 0.17, post, 0.19, -1.86)
    w.ledge(green, a, h + post - 0.13, 0.11, 0.14, 2.06, -1.13)
    b.rod(green, w.pt(a, h + post - 0.65, -1.86), w.pt(a, h + post - 0.14, -0.38), 0.12)
    if (player) colliders.push(player.box(...w.pt(a, h + post / 2, -1.86), 0.2, post, 0.23, w.yaw))
    if (j === 4) break
    const low = h + 2.49,
      high = y(c) + 3.44
    plank(0xb8b9ab, a, c, low, high, -1.13, 2.12, 0.115)
    for (const v of [-0.08, -2.17]) plank(green, a, c, low + 0.055, high + 0.055, v, 0.114, 0.205)
    for (const v of [-0.58, -1.56]) plank(trim, a, c, low - 0.09, high - 0.09, v, 0.058, 0.1)
    // Two recessed poster cases along the back of the platform.
    if (j === 0 || j === 2) {
      const u = (a + c) / 2
      w.ledge(trim, u, y(u) + 1.24, 1.43, 1.94, 0.14, -1.96)
      w.ledge(0x304665, u, y(u) + 1.24, 1.29, 1.79, 0.16, -1.96)
      if (player) colliders.push(player.box(...w.pt(u, y(u) + 1.24, -1.96), 1.43, 1.94, 0.16, w.yaw))
    }
  }
  return colliders
}

// Oakdale/Palou. OSM platform 485458393 has staggered ramps at opposite
// corners. Set the western edge in slightly to clear the curved southbound track.
const oak: Point = [595.29, 6548.73], oakEnd: Point = [574.45, 6594.82]
const oakLength = Math.hypot(oakEnd[0] - oak[0], oakEnd[1] - oak[1])
const southX = (oakEnd[0] - oak[0]) / oakLength, southZ = (oakEnd[1] - oak[1]) / oakLength
const oakDeck = [
  [-10.39, 0, -4.87, -3.34],
  [0, 8.18, -4.87, -3.34],
  [0, 8.18, -1.52, -0.33],
  [8.18, 42.31, -4.87, -0.33],
  [42.31, oakLength, -2.15, -0.33],
]

function oakLevel(terrain: Elevation, u: number) {
  const a = u < 0 ? -10.39 : u < 8.18 ? 0 : u < 42.31 ? 8.18 : 42.31
  const c = a < 0 ? 0 : a === 0 ? 8.18 : a === 8.18 ? 42.31 : oakLength
  const height = (d: number) => {
    const v = d < 0 ? -4.1 : d === oakLength ? -1.24 : -2.6
    return terrain.at(oak[0] + southX * d - southZ * v, oak[1] + southZ * d + southX * v)
      + (d < 0 || d === oakLength ? 0.035 : 0.86)
  }
  return height(a) + (height(c) - height(a)) * (u - a) / (c - a)
}

function oakdale(b: Batch, player?: Walker) {
  const w = new Wall(b, ...oak, ...oakEnd)
  const colliders: ReturnType<Walker['box']>[] = []
  const access = player ? { walker: player, colliders } : undefined
  const y = (u: number) => oakLevel(b.terrain, u)
  for (const [a, c, l, r] of oakDeck) {
    inclinedSlab(w, 0x868177, a, c, y(a), y(c), (l + r) / 2, r - l, 1.28, access)
    inclinedSlab(w, 0xd5c9b4, a, c, y(a) + 0.009, y(c) + 0.009, (l + r) / 2, r - l, 0.14)
    for (const v of [l + 0.17, r - 0.17]) {
      if (v < -4 || v > -1) inclinedSlab(w, 0xf4c451, a, c, y(a) + 0.02, y(c) + 0.02, v, 0.31, 0.024)
      else {
        for (let u = a; u < c; u += 1.84) b.post(green, ...w.pt(u, y(u), v), 1.07, 0.066)
        for (const h of [0.53, 1.05]) inclinedSlab(w, green, a, c, y(a) + h, y(c) + h, v, 0.066, 0.072)
        if (player) colliders.push(player.wall([w.pt(a, 0, v), w.pt(c, 0, v)].map(([x, , z]) => [x, z]),
          Math.min(y(a), y(c)), Math.max(y(a), y(c)) + 1.05))
      }
    }
  }
  // The survey polygon follows the shelter roof, spanning both boarding aisles.
  for (let i = 0; i <= 4; i++) {
    const a = 15.28 + i * 3.75, c = a + 3.75
    w.ledge(green, a, y(a) + 1.6, 0.2, 3.2, 0.24, -2.6)
    w.ledge(green, a, y(a) + 2.97, 0.15, 0.16, 4.37, -2.6)
    if (player) colliders.push(player.box(...w.pt(a, y(a) + 1.6, -2.6), 0.2, 3.2, 0.24, w.yaw))
    for (const side of [-1, 1])
      b.rod(green, w.pt(a, y(a) + 2.3, -2.6), w.pt(a, y(a) + 2.96, -2.6 + side * 1.92), 0.11)
    if (i === 4) break
    inclinedSlab(w, 0xabb3a8, a, c, y(a) + 3.09, y(c) + 3.36, -2.6, 4.53, 0.15)
    for (const v of [-4.77, -0.43]) inclinedSlab(w, green, a, c, y(a) + 3.14, y(c) + 3.41, v, 0.14, 0.22)
  }
  return colliders
}
