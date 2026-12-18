import * as T from 'three'
import type { Collider } from '@dimforge/rapier3d-compat'
import { Batch, Wall, random, type Point, type V } from './geometry'
import type { Walker } from './physics'
import { Boards } from './stationAccess'
import { urbanTrees } from './trees'
import { angle, street, floor, pt, rim, span, run } from './hallidieSite'

let page: Boards | undefined
const metal = 0x8d999d,
  stone = 0xb7afa3,
  cap = 0xe3d9c6,
  iron = 0x26373a
const pos = (u: number, y: number, v: number): V => {
  const [x, z] = pt(u, v)
  return [x, y, z]
}

export function buildPlaza(b: Batch, player: Walker, near: boolean) {
  const colliders: Collider[] = []
  const box = (
    color: number,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    solid = false,
  ) => {
    b.box(color, ...pos(u, y, v), w, h, d, -angle)
    if (near && solid) colliders.push(player.box(...pos(u, y, v), w, h, d, -angle))
  }
  const h = street - floor
  function parapet(a: Point, d: Point) {
    const w = new Wall(b, ...pt(...a), ...pt(...d)),
      l = w.len
    w.ledge(stone, l / 2, floor + h / 2, l + 0.06, h + 0.02, 0.26)
    w.ledge(cap, l / 2, street + 0.09, l + 0.08, 0.18, 0.46)
    if (!near) return
    colliders.push(player.box(...w.pt(l / 2, floor + h / 2 + 0.5), l, h + 1, 0.28, w.yaw))
    for (const y of [0.3, 0.97, 1.16]) w.ledge(metal, l / 2, street + y, l, 0.072, 0.072, 0, 'metal')
    const n = Math.ceil(l / 0.21)
    for (let i = 0; i <= n; i++) w.ledge(iron, (i * l) / n, street + 0.67, i % 8 ? 0.03 : 0.09, 0.97, 0.057)
  }
  for (const [i, a] of rim.entries()) {
    const d = rim[(i + 1) % rim.length]
    if (d[0] !== a[0]) parapet(a, d)
    else {
      parapet([a[0], -8], [a[0], -3.5])
      parapet([a[0], 3.5], [a[0], Math.max(a[1], d[1])])
    }
  }
  for (const u of [0, span]) {
    const sign = u === 0 ? 1 : -1
    for (let j = 0; j < 27; j++) {
      const x = u + sign * (j + 0.5) * 0.36,
        y = street - 0.16 * (j + 1)
      box(stone, x, y - 0.12, 0, 0.36, 0.24, 7)
      if (near) {
        box(cap, x - sign * 0.15, y + 0.003, 0, 0.058, 0.01, 7)
        if (!u) box(0x5a656a, x, y + 0.018, -2.62, 0.35, 0.032, 1.42)
      }
    }
    if (!near) continue
    // Continuous slope under the visible treads, for smooth travel in both directions.
    const slope = new T.Quaternion().setFromEuler(new T.Euler(0, -angle, -sign * Math.atan2(h, run), 'YXZ'))
    colliders.push(
      player.box(
        ...pos(u + (sign * run) / 2, street - h / 2 - 0.14, 0),
        Math.hypot(h, run) + 0.15,
        0.24,
        7,
        slope,
      ),
    )
    for (const v of [-3.45, 3.45, ...(u ? [0] : [-1.78])]) {
      const escalator = !u && v < 0
      b.rod(
        escalator ? iron : metal,
        pos(u, street + 0.94, v),
        pos(u + sign * run, floor + 0.94, v),
        0.093,
        'metal',
      )
      for (let j = 0; j <= 9; j++) {
        const x = u + (sign * j * run) / 9,
          y = street - (j * h) / 9
        box(metal, x, y + 0.4, v, 0.066, 1.06, 0.07)
      }
      if (escalator)
        b.solid(
          'box',
          metal,
          ...pos(run / 2, street - h / 2 + 0.38, v),
          Math.hypot(h, run),
          1.05,
          0.14,
          0,
          'metal',
          slope,
        )
      colliders.push(
        player.box(
          ...pos(u + (sign * run) / 2, street - h / 2 + 0.44, v),
          Math.hypot(h, run),
          1.12,
          0.11,
          slope,
        ),
      )
    }
  }
  if (!near) return colliders
  const boards = (page ??= new Boards(2))
  b.materials.wayfinding = boards.material
  // Glazed concourse entrance in the south retaining wall.
  box(0x142734, 19, floor + 1.92, -7.73, 17, 3.85, 0.23)
  for (let j = 11; j < 28; j++) {
    box(0x325267, j, floor + 1.45, -7.57, 0.94, 2.82, 0.11)
    box(metal, j - 0.5, floor + 1.45, -7.51, 0.046, 2.86, 0.16)
    box(metal, j, floor + 1.03, -7.45, 0.8, 0.05, 0.06)
  }
  box(cap, 19, street - 0.43, -7.2, 18, 0.35, 1.6)
  for (const u of [11, 15, 23, 27]) box(stone, u, floor + 1.87, -6.87, 0.4, 3.74, 0.4, true)
  boards.sign(
    b,
    ...pos(19, floor + 3.12, -6.33),
    4,
    angle + Math.PI / 2,
    'Powell Street',
    '#006ba0',
    'BART   •   Muni Metro',
  )
  for (const v of [-4.55, 4.55]) box(iron, -0.14, street + 1.22, v, 0.14, 2.44, 0.14)
  boards.sign(
    b,
    ...pos(-0.23, street + 2.16, -4.55),
    2.85,
    angle + Math.PI,
    '↓  Powell Street',
    '#00649b',
    'BART   •   Muni Metro',
  )
  boards.sign(b, ...pos(-0.23, street + 2.16, 4.55), 2.82, angle + Math.PI, 'Hallidie Plaza', '#295045')
  const rng = random(790)
  // Stepped planting beds along the diagonal, clear of the stairs.
  for (let j = 0; j < 7; j++) {
    const u = 12 + 4.38 * j
    for (let k = 0; k < 3; k++) {
      const v = 4 + u * 0.5 - 2.14 - 1.24 * k,
        y = floor + 3.42 - 1.13 * k
      box(stone, u, (y + floor) / 2, v, 4.4, y - floor, 1.25, true)
      box(cap, u, y, v, 4.46, 0.18, 1.31)
      for (let q = 0; q < 7; q++)
        b.solid(
          'ball',
          q % 2 ? 0x56722e : 0x738443,
          ...pos(u - 1.93 + q * 0.64, y + 0.25, v),
          0.99,
          0.58 + rng() * 0.8,
          1.08,
        )
    }
  }
  for (const u of [17, 23, 29, 35, 41])
    for (const v of [3.2, 7.5]) {
      b.post(iron, ...pos(u, floor, v), 0.74, 0.08)
      b.post(0x2289ac, ...pos(u, floor + 0.74, v), 0.07, 1.13)
      for (const d of [-0.87, 0.87]) {
        box(0x217396, u + d, floor + 0.46, v, 0.44, 0.08, 0.45)
        box(0x217396, u + d * 1.23, floor + 0.7, v, 0.06, 0.5, 0.45)
        box(iron, u + d, floor + 0.2, v, 0.08, 0.42, 0.08)
      }
    }
  const trees: Point[] = []
  for (let u = -10; u < 55; u += 8) trees.push(pt(u, -14.7))
  for (let x = -58; x < -12; x += 9) trees.push([x, 833])
  for (let z = 759; z < 816; z += 10) trees.push([-6.45, z], [6.45, z])
  urbanTrees(b, trees)
  // Ticket kiosk beside the cable car turnaround.
  const kiosk = new Wall(b, -8.8, 821, -5.8, 821)
  for (const [y, w, t, d, color] of [
    [0.48, 3, 0.98, 2.45, 0x375748],
    [1.66, 2.93, 1.41, 2.4, 0x244050],
    [2.46, 3.48, 0.23, 2.9, 0xc1bca8],
    [2.7, 3.3, 0.26, 2.8, 0x375748],
  ]) {
    kiosk.ledge(color, 1.5, street + y, w, t, d)
  }
  colliders.push(player.box(-7.3, street + 1.3, 821, 3, 2.6, 2.45))
  for (const x of [-8.72, -7.3, -5.88]) b.box(metal, x, street + 1.63, 822.22, 0.084, 1.52, 0.13)
  boards.sign(b, -7.3, street + 2.53, 822.49, 2.64, Math.PI / 2, 'MUNI  •  TICKETS', '#a62026')
  // F-line contact wire, cross spans and lamps.
  for (let u = -17; u <= 73; u += 22.5) {
    const at = (a: number, v: number, dy: number): V => {
      const [x, z] = pt(a, v)
      return [x, b.at(x, z) + dy, z]
    }
    for (const v of [-17, -39]) {
      b.post(iron, ...at(u, v, 0), 8.35, 0.18)
      b.post(iron, ...at(u, v, 0), 1.3, 0.37)
      b.post(0xece9cd, ...at(u, v, 8.35), 0.81, 0.44, 'unlit')
      b.post(iron, ...at(u, v, 9.16), 0.11, 0.52)
    }
    b.rod(iron, at(u, -17, 7.5), at(u, -39, 7.5), 0.037)
    for (const v of [-26.25, -29.75]) {
      b.rod(iron, at(u, v, 7.5), at(u, v, 6), 0.041)
      if (u < 73) b.rod(iron, at(u, v, 6), at(u + 22.5, v, 6), 0.046)
    }
  }
  return colliders
}
