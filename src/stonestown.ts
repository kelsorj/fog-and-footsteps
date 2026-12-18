import * as T from 'three'
import { Batch, Wall, roof, random, type V, type Point, type Finish, type Elevation } from './geometry'
import { Boards } from './stationAccess'
import lots from './stonestown.json'

export const lotRoof = (id: string) => (id === '0000087' ? 67 : id === '0000004' ? 62.8 : 61)
export const retailLots = new Set(lots.map((lot) => lot.id))
const yaw = 0.1965,
  c = Math.cos(yaw),
  s = Math.sin(yaw)
function point(u: number, y: number, v: number): V {
  return [-6984 + u * c - v * s, y, 6126 + u * s + v * c]
}
const trim = 0xe4dfd0,
  glass = 0x305361,
  teal = 0x35606b
export function mall(scene: T.Scene, t: Elevation, finish: Finish, groundPlan: Point[][]) {
  const boards = new Boards(3),
    b = new Batch(t, { ...finish, wayfinding: boards.material })
  const box = (color: number, u: number, y: number, v: number, w: number, h: number, d: number) =>
    b.box(color, ...point(u, y, v), w, h, d, -yaw)
  // Keep the three surveyed shells and their different roof lines. Project
  // only the storefront band onto the entrance side of the large retail lots.
  for (const lot of lots) {
    const p = lot.p as Point[],
      center = lot.id === '0000004',
      north = lot.id === '0000087'
    const top = lotRoof(lot.id)
    roof(b, p, top, 0xd0cfc6)
    const color = north ? 0xc0b9a9 : center ? 0xdcc6ac : 0xe0dbca
    // The upper floors span both directions of Winston. Below the soffit
    // use the same split footprint as the walker's collision and landing.
    const soffit = 52.8
    if (center) {
      for (let i = 0; i < p.length; i++) {
        const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
        if (w.len < 0.08) continue
        w.face('flat', color, 0, soffit, w.len, top - soffit)
        w.ledge(trim, w.len / 2, top, w.len + 0.1, 0.64, 0.56)
        w.ledge(0x817c75, w.len / 2, top - 0.58, w.len + 0.08, 0.27, 0.26)
      }
      box(0x797873, -75, soffit, 69.45, 82, 0.4, 17.2)
      for (let u = -113; u < -34; u += 8) {
        box(0x777975, u, 52.38, 69.45, 0.64, 0.6, 17.14)
        for (const v of [63, 75.9]) box(0xffecc7, u + 2, 52.47, v, 3.5, 0.34, 0.34)
      }
      for (const u of [-115, -34]) {
        box(teal, u, 53.7, 69.45, 1.2, 1.9, 17.6)
        box(trim, u, 54.75, 69.45, 1.35, 0.23, 18)
      }
    }
    for (const ring of center ? groundPlan : [p])
      for (let i = 0; i < ring.length; i++) {
        const w = new Wall(b, ...ring[i], ...ring[(i + 1) % ring.length]),
          l = w.len
        if (l < 0.08) continue
        const wallTop = center ? soffit : top
        w.face('flat', color, 0, 39, l, wallTop - 39)
        if (!center) {
          w.ledge(trim, l / 2, top, l + 0.1, 0.64, 0.56)
          w.ledge(0x817c75, l / 2, top - 0.58, l + 0.08, 0.27, 0.26)
        }
        if (center && l > 70 && Math.abs(w.dx) > 0.95) {
          w.ledge(teal, l / 2, 48.6, l, 0.48, 0.12)
          continue
        }
        if (l < 4) continue
        const n = Math.ceil(l / 8)
        for (let j = 0; j < n; j++) {
          const u = ((j + 0.5) * l) / n,
            [x, , z] = w.pt(u, 0)
          const ground = t.at(x, z)
          w.ledge(0xc2ae95, (l * j) / n, (wallTop + 40) / 2, 0.48, wallTop - 40, 0.46)
          if (-w.dz > 0.45 || (w.dz > 0.75 && center)) {
            const width = l / n - 0.46
            w.ledge(glass, u, ground + 1.85, width, 5.54, 0.15, 0.08)
            w.ledge(0x404a50, u, ground + 5, width, 0.88, 0.27, 0.14)
            w.ledge(trim, u, ground + 4.55, width + 0.09, 0.17, 1.82, 0.83)
            for (let k = -2; k <= 2; k++)
              w.ledge(0x859b9b, u + (k * width) / 5, ground + 1.87, 0.084, 5.44, 0.16, 0.18)
          }
        }
      }
  }
  // Raised glazed spine, ribs, cross galleries and octagonal skylights.
  for (const [u, v, d] of [
    [-56, -38, 171],
    [-68, 66, 36],
  ]) {
    box(0xb1a996, u, 63.6, v, 15, 2.2, d)
    for (const side of [-1, 1]) {
      const rot = new T.Quaternion().setFromEuler(new T.Euler(0, -yaw, -side * 0.36, 'YXZ'))
      b.solid('box', 0x6b9daf, ...point(u + side * 3.64, 66.06, v), 7.9, 0.19, d, 0, 'matte', rot)
      for (let z = v - d / 2; z < v + d / 2; z += 3.4)
        b.solid('box', trim, ...point(u + side * 3.64, 66.22, z), 8, 0.21, 0.2, 0, 'matte', rot)
    }
    box(trim, u, 67.54, v, 0.62, 0.36, d)
  }
  for (const [u, v] of [
    [-56, -84],
    [-56, -8],
    [-68, 64],
  ]) {
    b.post(trim, ...point(u, 62.8, v), 3.2, 22.7)
    b.solid('cone', 0x598498, ...point(u, 67.65, v), 22, 4, 22)
    b.post(trim, ...point(u, 69.6, v), 0.44, 4.35)
    for (let j = 0; j < 12; j++) {
      const x = Math.cos((Math.PI * j) / 6),
        z = Math.sin((Math.PI * j) / 6)
      b.rod(trim, point(u + x * 11.2, 65.73, v + z * 11.2), point(u + x * 2, 69.8, v + z * 2), 0.25)
    }
  }
  // Twin portal pylons and recessed two-storey glass at the 20th Avenue entry.
  const v = -22
  box(0xc9946c, 2.6, 57.1, v, 6, 14.8, 41)
  box(glass, 5.7, 56.75, v, 0.4, 13.3, 34)
  for (let j = -8; j <= 8; j++) box(trim, 6, 56.8, v + 2 * j, 0.22, 13.28, 0.12)
  for (let j = 0; j < 5; j++) box(trim, 6, 52.45 + j * 2.44, v, 0.2, 0.12, 34)
  for (const side of [-1, 1]) {
    box(teal, 6, 58.8, v + side * 16, 4.6, 17, 3.5)
    box(trim, 6, 67.32, v + side * 16, 5.1, 0.48, 3.96)
    box(trim, 9.75, 53, v + side * 12, 0.65, 5.5, 0.65)
  }
  box(0x3a4547, 8.1, 55.85, v, 5, 0.44, 28)
  box(trim, 8.25, 56.18, v, 5.16, 0.22, 28.6)
  boards.sign(b, ...point(6.45, 61, v), 21.6, yaw, 'STONESTOWN', '#31545c', 'G A L L E R I A')
  for (const [u, y, z, text, color] of [
    [30.5, 60, -180, 'REGAL', '#393f48'],
    [2, 58, -69, 'ZARA', '#303536'],
    [33.4, 56.9, 112, 'Round1', '#ad2935'],
  ] as const) {
    box(0x829099, u - 0.46, y, z, 1, 4.5, 17)
    boards.sign(b, ...point(u + 0.11, y, z), 14.4, yaw, text, color)
  }
  // Roof plant, vent caps and service walkways.
  const r = random(51)
  for (const [u, z, w, d, y] of [
    [-28, -175, 79, 30, 67],
    [-57, -90, 62, 116, 62.8],
    [-85, 100, 34, 72, 62.8],
    [-12, 112, 43, 26, 61],
  ]) {
    for (let j = 0; j < d; j += 10) box(0xbcbab1, u, y + 0.036, z + j - d / 2, w, 0.055, 0.23)
    for (let j = 0; j < d / 4; j++) {
      const a = u + (r() - 0.5) * w,
        q = z + (r() - 0.5) * d
      if (Math.abs(a + 56) < 12 && y === 62.8) continue
      box(0xa6a9a8, a, y + 0.68, q, 3.7, 1.34, 2.25)
      for (const side of [-0.84, 0.84]) b.post(0x494f4e, ...point(a + side, y + 1.36, q), 0.1, 1.28)
    }
  }
  const root = new T.Group()
  root.name = 'Stonestown Galleria'
  b.build(root)
  scene.add(root)
}

// Draw spaces only along mapped aisles and within the parking boundaries.
export function parking(
  data: Record<string, Point[][]>,
  paths: Path2D[],
  scene: T.Scene,
  t: Elevation,
  finish: Finish,
) {
  const b = new Batch(t, finish),
    r = random(1353)
  const ctx = document.createElement('canvas').getContext('2d')!
  const road = new Path2D(),
    occupied = new Path2D()
  ctx.lineWidth = 9
  for (const p of [...data.aisle, ...data.drive]) {
    road.moveTo(...p[0])
    for (const a of p.slice(1)) road.lineTo(...a)
  }
  const cars = [0xdcdedf, 0xa4b2b9, 0x43515d, 0x8a2521, 0x222328, 0xebe8e0, 0x343a49, 0x7d8284]
  for (const p of data.aisle)
    for (let i = 1; i < p.length; i++) {
      const wall = new Wall(b, ...p[i - 1], ...p[i])
      if (wall.len < 16) continue
      for (let j = 3; j < wall.len - 2; j += 2.92)
        for (const side of [-1, 1]) {
          const [x, , z] = wall.pt(j, 0, side * 5.59)
          if (
            !paths.some((a) => ctx.isPointInPath(a, x, z)) ||
            ctx.isPointInStroke(road, x, z) ||
            ctx.isPointInPath(occupied, x, z)
          )
            continue
          occupied.moveTo(x + 2.67, z)
          occupied.arc(x, z, 2.67, 0, 2 * Math.PI)
          const y = t.at(x, z),
            [u, , v] = wall.pt(j - 1.37, 0, side * 5.59)
          b.box(0xe3e0cd, u, t.at(u, v) + 0.065, v, 0.11, 0.042, 4.75, wall.yaw)
          if (j < 6 || r() > 0.59) continue
          const color = cars[Math.floor(r() * cars.length)]
          b.box(0x292a2d, x, y + 0.21, z, 1.7, 0.37, 3.76, wall.yaw)
          b.box(color, x, y + 0.63, z, 1.88, 0.7, 4.45, wall.yaw)
          b.box(0x263b49, x, y + 1.16, z, 1.72, 0.52, 2.64, wall.yaw)
          b.box(color, x, y + 1.46, z, 1.63, 0.14, 2.31, wall.yaw)
        }
    }
  b.build(scene, false)
}
