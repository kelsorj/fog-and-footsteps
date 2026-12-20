import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { volume } from './houseDetails'
import { inclinedSlab } from './inclinedSlab'
import { block, sign, type Site } from './marquee'
import type { Access } from './portalSteps'
import { measuredHeight, recordProfile } from './surveyLevels'

// St Ignatius. The lidar surface rises north from Rivera by 31 cm.
// u runs along the street and v points south. The four center lines come
// from OSM 30588350 and 1092681779–81. Garage bay spacing is estimated.
const centers = [11.15, 25.16, 39.2, 53.25]
const width = 62.78, depth = 37.27, net = -18.23
const fence = 0x364641, trim = 0xe6d6b5, stone = 0xb7986c
const level = (v: number) => 47.33 - 0.0084 * v

const drives = [15.95, 34.85]
const origin: Point = [-8367.21, 3831.31]
const yaw = Math.atan2(6.72, 62.42), cos = Math.cos(yaw), sin = Math.sin(yaw)

export function courtDrives(cut: (a: Point, b: Point, radius: number) => void) {
  const at = (u: number, v: number): Point => [origin[0] + cos * u - sin * v, origin[1] + sin * u + cos * v]
  for (const u of drives) cut(at(u, 0), at(u, 12), 2.86)
}

export function courtGround(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...origin)
  g.rotate(yaw)
  // The strip between the deck and the school is turf in the 2022 ortho.
  g.fillStyle = '#587958'
  g.fillRect(0, -83, 61.5, 42)
  g.fillStyle = '#55704b'
  g.fillRect(1, 0, 59, 4.4)
  g.fillStyle = '#96928b'
  for (const u of drives) g.fillRect(u - 2.86, 0, 5.72, 10)
  g.restore()
}

export function tennisLanding(x: number, z: number) {
  if (x < -8368 || x > -8300 || z < 3794 || z > 3839) return
  const dx = x - origin[0], dz = z - origin[1]
  const u = dx * cos + dz * sin, v = dz * cos - dx * sin
  if (u < 0.65 || u > width - 0.65 || v > -0.65 || v < 0.65 - depth) return
  if (Math.abs(v - net) < 0.55 && centers.some(c => Math.abs(u - c) < 6.85)) return
  return level(v)
}

function court({ w, parts, near }: Site, u: number) {
  const y = level(net)
  // Draw on the same plane as the deck, including at the two baselines.
  function paint(a: number, c: number, wide: number, long: number, color = 0xf9f5e5, lift = 0.025) {
    const pt = (i: number, j: number) => w.pt(u + a + i * wide / 2, level(net + c + j * long / 2) + lift, net + c + j * long / 2)
    w.b.quad('flat', color, pt(-1, 1), pt(1, 1), pt(1, -1), pt(-1, -1))
  }
  paint(0, 0, 10.82, 23.64, 0x476f90, 0.012)
  for (const side of [-1, 1]) {
    for (const line of [4.06, 5.4]) paint(side * line, 0, 0.08, 23.64)
    paint(0, 11.81 * side, 10.87, 0.1)
    paint(0, 6.36 * side, 8.2, 0.08)
    w.b.post(fence, ...w.pt(u + side * 6.31, y, net), 1.1, 0.088)
  }
  paint(0, 0, 0.08, 12.72)
  for (const side of [-1, 1]) {
    const x = u + side * 6.31
    w.b.rod(0xf7f2e1, w.pt(x, y + 1.07, net), w.pt(u, y + 0.92, net), 0.053)
    if (near) w.b.quad('chainLink', 0xffffff, w.pt(x, y + 0.04, net), w.pt(u, y + 0.04, net),
      w.pt(u, y + 0.92, net), w.pt(x, y + 1.07, net), [0, 0, 122, 18])
  }
  parts.push(volume(w, u, net, 12.72, 0.09, y, y + 1.04))
}

function enclosure({ w, near, parts }: Site, u: number, v: number, endU: number, endV: number) {
  const du = endU - u, dv = endV - v
  const length = Math.hypot(du, dv), n = Math.ceil(length / 2.8)
  const at = (t: number, y: number) => w.pt(u + t * du, level(v + t * dv) + y, v + t * dv)
  for (let i = 0; i < n; i++) w.b.post(fence, ...at(i / n, 0), 3.68, 0.075)
  for (const h of [0.12, 2.14, 3.65]) w.b.rod(fence, at(0, h), at(1, h), 0.057)
  if (near) w.b.quad('chainLink', 0xffffff, at(0, 0.12), at(1, 0.12), at(1, 3.65), at(0, 3.65), [0, 0, length * 12, 42])
  parts.push(volume(w, u + du / 2, v + dv / 2, Math.abs(du) || 0.09, Math.abs(dv) || 0.09,
    level(0) - 0.1, level(-depth) + 3.68))
}

function garage(s: Site) {
  const { w, near, parts } = s
  block(s, 0, width, -depth, -7, 43, 47, 0x675a48)
  block(s, 23.6, 32.05, -39.48, -depth, 43, 47.64, stone)
  // Recess the closed gates behind the beam so the openings read from the street.
  parts.push(volume(w, width / 2, -3.58, width, 6.84, 43, 47.03))
  w.ledge(stone, width / 2, 47.01, width, 0.61, 0.54, -0.26)
  for (const h of [46.73, 47.28]) w.ledge(trim, width / 2, h, width, 0.09, 0.095, 0.022)
  for (const u of [0.29, 6.5, 12.8, 19.1, 25.4, 31.7, 38, 50.6, 56.9, width - 0.29]) {
    w.ledge(stone, u, 45, 0.57, 4.55, 0.68, -0.43)
    w.ledge(trim, u, 47, 0.13, 0.6, 0.18, 0.015)
  }
  for (const u of [0.22, width - 0.22]) w.ledge(stone, u, 45.05, 0.44, 4.38, 7, -3.55)
  w.ledge(0xa38662, 44.3, 45.15, 12.48, 3.3, 0.35, -0.24)
  for (const u of drives) {
    w.ledge(trim, u, 46.99, 1.36, 0.64, 0.08, 0.091)
    sign(s, w, 'gate-' + u, u, 46.72, 1.22, 0.53, 0.138, [u === drives[0] ? 'EXIT' : 'ENTRANCE', 'ONLY'], '#282824', '#eee5cf')
  }
  if (!near) return
  for (let h = 44.62; h < 46.7; h += 0.19)
    w.ledge(0x856d4f, 44.3, h, 12.16, 0.018, 0.018, -0.062)
  for (let u = 0.7; u < width - 0.4; u += 0.235) w.ledge(0x858883, u, 45.52, 0.026, 2.51, 0.032, -0.24)
  for (let h = 44.55; h < 46.78; h += 0.31) w.ledge(0x898c87, width / 2, h, width, 0.028, 0.032, -0.24)
  for (let u = 1.95; u < width; u += 1.575) w.ledge(0xa09f94, u, 45.5, 0.059, 2.55, 0.048, -0.22)
}

export function ignatius(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  if (lot.id !== '0000965' || measuredHeight(lot, 'Rivera') === undefined) return
  const w = new Wall(b, ...lot.p[4], ...lot.p[5])
  const s: Site = { w, near, parts: [], owned, lot }
  garage(s)
  const west = new Wall(b, ...lot.p[4], ...lot.p[3])
  inclinedSlab(west, 0xb8725b, 0, depth, level(0), level(-depth), width / 2, width, 0.43, access)
  for (const u of centers) court(s, u)
  const a = 0.14, c = width - a, d = a - depth
  enclosure(s, a, -a, c, -a)
  enclosure(s, c, -a, c, d)
  enclosure(s, c, d, a, d)
  enclosure(s, a, d, a, -a)
  // The slab already has an inclined collider. Only record its height for overhead flight.
  recordProfile(lot, [...s.parts, volume(w, width / 2, -depth / 2, width, depth, 47, 47.64)])
  return s.parts
}
