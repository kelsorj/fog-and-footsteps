import * as T from 'three'
import { Batch, clamp, type Elevation, type Finish, type Point, type V } from './geometry'
import type { Walker } from './physics'
import { splitPortalCell } from './tollPlaza'
import { artwork, sign } from './waterfrontGeometry'
import type { ApproachRoad } from './westApproach'

// Local frame of the common, four-lane MacArthur bore. The origin is
// halfway between the two surveyed CA 1 centerlines at the north portal.
const x0 = -5177.72,
  z0 = -1288.165
const length = Math.hypot(-5245.995 - x0, -897.805 - z0)
const dx = (-5245.995 - x0) / length,
  dz = (-897.805 - z0) / length
const along = (x: number, z: number) => (x - x0) * dx + (z - z0) * dz
const across = (x: number, z: number) => (x - x0) * dz - (z - z0) * dx
const floor = (s: number) => 74.2 - (8.5 * s) / length
function point(s: number, w: number, h: number): V {
  return [x0 + dx * s + dz * w, floor(s) + h, z0 + dz * s - dx * w]
}
const unit = (v: number) => clamp(v, 0, 1)
export function portalGrade(x: number, z: number, base: number) {
  const s = along(x, z)
  const d = Math.min(s, length - s)
  if (d < -22 || d > 25) return base
  const weight = unit((18 - Math.abs(across(x, z))) / 8) * unit((21 - Math.abs(d)) / 11)
  const height = floor(s) + (d < 0 ? -0.43 : 10.8)
  return base + weight * (height - base)
}

export function macArthurCell(
  x: number,
  z: number,
  tx: number,
  tz: number,
  t: Elevation,
  xyz: number[],
  tex: number[],
  faces: number[],
) {
  const s = along(x + 2.5, z + 2.5)
  const edge = s < length / 2 ? 0 : length
  if (Math.abs(s - edge) > 3.55 || Math.abs(across(x + 2.5, z + 2.5)) > 22) return false
  return splitPortalCell(
    x,
    z,
    tx,
    tz,
    t,
    xyz,
    tex,
    faces,
    ([u, v]) => along(u, v) - edge,
    ([u, v], side) => [u + side * 0.001 * dx, v + side * 0.001 * dz],
  )
}

type Piece = { a: number[]; b: number[]; name: string; covered: boolean }
const key = (x: number, z: number) => Math.floor(x / 32) * 1024 + Math.floor(z / 32)

// Index the surveyed surfaces separately from the ground. Preserve the lower
// level when walking below a viaduct, even when there is a ramp in between.
export class PresidioHighway {
  private cells = new Map<number, Piece[]>()
  constructor(roads: ApproachRoad[], t: Elevation) {
    const [west, north, width, , step] = t.info
    for (const { points, covered, name } of roads) {
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i],
          b = points[i + 1]
        const under = !!covered && i >= covered[0] && i < covered[1]
        const piece = { a, b, name, covered: under }
        const radius = Math.max(a[3], b[3]) + 7
        const x0 = Math.min(a[0], b[0]) - radius,
          x1 = Math.max(a[0], b[0]) + radius
        const z0 = Math.min(a[1], b[1]) - radius,
          z1 = Math.max(a[1], b[1]) + radius
        for (let x = Math.floor(x0 / 32); x <= Math.floor(x1 / 32); x++) {
          for (let z = Math.floor(z0 / 32); z <= Math.floor(z1 / 32); z++) {
            const k = key(x * 32, z * 32)
            if (!this.cells.has(k)) this.cells.set(k, [])
            this.cells.get(k)!.push(piece)
          }
        }
        // Trim terrain that would protrude through the pavement. The low
        // returns underneath a bridge and the hill above CA 1 stay intact.
        if (under) continue
        for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) {
          for (let z = Math.ceil(z0 / step) * step; z <= z1; z += step) {
            const edge = project(piece, x, z)
            // Keep the adjacent Lincoln Boulevard and Park Boulevard
            // shoulders at their original elevations.
            const tight = (x > -4430 && x < -3970) || (x < -5440 && z > -710 && z < -290)
            const margin = tight ? 3.8 : 6.8
            if (edge.dist > edge.w + margin) continue
            const j = (x - west) / step + width * ((z - north) / step)
            t.values[j] = Math.min(
              t.values[j],
              edge.h - (tight ? 0.52 : 0.38) + Math.max(0, edge.dist - edge.w - 4.8) * 0.05,
            )
          }
        }
      }
    }
  }
  road(x: number, z: number, walker?: number) {
    const cell = this.cells.get(key(x, z))
    if (!cell) return
    let best
    for (const piece of cell) {
      const p = project(piece, x, z)
      if (p.dist > p.w || (piece.covered && walker === undefined)) continue
      if (walker !== undefined && (walker - p.h > 4 || walker - p.h < -1)) continue
      if (!best || p.h > best.h) best = p
    }
    return best
  }
}

function project({ a, b, name, covered }: Piece, x: number, z: number) {
  const u = b[0] - a[0],
    v = b[1] - a[1]
  const f = unit(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))
  const px = a[0] + u * f,
    pz = a[1] + v * f
  return {
    dist: Math.hypot(x - px, z - pz),
    h: a[2] + f * (b[2] - a[2]),
    w: a[3] + f * (b[3] - a[3]),
    name: covered && name.startsWith('CA 1 ') ? 'MacArthur Tunnel' : name,
    yaw: Math.atan2(v, u),
  }
}

export function macArthur(scene: T.Scene, t: Elevation, finish: Finish, player: Walker) {
  const group = new T.Group()
  group.name = 'MacArthur Tunnel'
  const b = new Batch(t, finish)
  const span = 7.87
  const ceiling = (w: number) => 4.35 + 4.2 * Math.sqrt(Math.max(0, 1 - (w / span) ** 2))
  const arc = Array.from({ length: 33 }, (_, i) => -span * Math.cos((i * Math.PI) / 32))
  for (let i = 0; i < 40; i++) {
    const s = (length * i) / 40,
      e = (length * (i + 1)) / 40
    for (const side of [-1, 1]) {
      const w = side * span
      for (const [lo, hi, color] of [
        [-0.5, 0.68, 0x626563],
        [0.68, 1, 0x948264],
        [1, 4.35, 0xa9a99f],
      ]) {
        b.quad('flat', color, point(s, w, lo), point(s, w, hi), point(e, w, hi), point(e, w, lo))
      }
      const u = side * 7.26
      b.quad('flat', 0x878782, point(s, u, 0.17), point(e, u, 0.17), point(e, w, 0.17), point(s, w, 0.17))
      b.quad('flat', 0x656660, point(s, u, -0.1), point(s, u, 0.17), point(e, u, 0.17), point(e, u, -0.1))
      const lamp = side * 6.4
      const y = ceiling(lamp) - 0.31
      b.rod(0xffe7ba, point(s + 1, lamp, y), point(s + 6, lamp, y), 0.21, 'unlit', 'box')
      b.rod(0x6e7378, point(s, w * 0.99, 3.9), point(s, w * 0.99, 1.15), 0.065, 'matte', 'box')
    }
    for (let j = 1; j < arc.length; j++) {
      const u = arc[j - 1],
        v = arc[j]
      b.quad(
        'flat',
        0x747877,
        point(s, u, ceiling(u)),
        point(s, v, ceiling(v)),
        point(e, v, ceiling(v)),
        point(e, u, ceiling(u)),
      )
    }
  }
  // Each portal has a recessed arch, cast surround, parapet and wing walls.
  for (const side of [-1, 1]) {
    const end = side < 0 ? 0 : length
    const face = (w: number, y: number, d = 0) => point(end + side * d, w, y)
    for (let j = 1; j < arc.length; j++) {
      const a = arc[j - 1],
        c = arc[j],
        h = ceiling(a),
        k = ceiling(c)
      b.quad('flat', 0xb9b2a3, face(a, h), face(c, k), face(c, 11.05), face(a, 11.05))
      b.quad(
        'flat',
        0xdad4c5,
        face(a, h, 0.07),
        face(c, k, 0.07),
        face(c * 1.085, k + 0.53, 0.07),
        face(a * 1.085, h + 0.53, 0.07),
      )
    }
    for (const dir of [-1, 1]) {
      const left = span * dir,
        right = 18.4 * dir
      b.quad('flat', 0xbcb5a7, face(left, -0.8), face(right, -0.8), face(right, 11.05), face(left, 11.05))
      b.quad(
        'flat',
        0xaca99f,
        face(left, -1),
        face(left, 9.6),
        face(11 * dir, 1.3, 18),
        face(11 * dir, -1, 18),
      )
      b.rod(0xe2dacb, face(left, 9.6), face(11 * dir, 1.3, 18), 0.46, 'matte', 'box')
    }
    b.rod(0xd8d1c3, face(-18.5, 11.04), face(18.5, 11.04), 0.52, 'matte', 'box')
  }
  for (const side of [-1, 1]) {
    const [x, , z] = point(length / 2, side * span, 0)
    player.box(x, floor(length / 2) + 2, z, 0.45, 16, length, Math.atan2(dx, dz))
  }
  b.build(group)
  scene.add(group)
}

// Green highway guide boards at the split and the Marina connector.
export function exitSigns(scene: T.Scene, t: Elevation, finish: Finish, roads: ApproachRoad[]) {
  const b = new Batch(t, finish)
  const guide = (name: string, branch: string, before: number, labels: string[]) => {
    const pts = roads.find((r) => r.name === name)!.points
    const [u, v] = roads.find((r) => r.name === branch)!.points[0]
    let i = pts.findIndex(([x, z]) => x === u && z === v)
    if (i < 1) throw new Error('Missing Presidio junction for ' + branch)
    while (i > 0 && before > 0) {
      before -= Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
      i--
    }
    const [x, z, y, w] = pts[i],
      next = pts[i + 1]
    const angle = Math.atan2(next[1] - z, next[0] - x)
    const at = (across: number, h: number): V => [
      x - Math.sin(angle) * across,
      y + h,
      z + Math.cos(angle) * across,
    ]
    for (const s of [-1, 1]) b.rod(0x898e89, at(s * w, 0), at(s * w, 7.5), 0.26, 'matte', 'box')
    b.rod(0x747e7a, at(-w, 7.2), at(w, 7.2), 0.31, 'matte', 'box')
    for (const [j, label] of labels.entries()) {
      const key = 'presidio-guide-' + label
      const [route, line1, line2] = label.split('|')
      artwork(b, key, 768, 288, (g) => {
        g.fillStyle = '#126247'
        g.fillRect(0, 0, 768, 288)
        g.strokeStyle = g.fillStyle = '#fffff3'
        g.lineWidth = 6
        g.strokeRect(8, 8, 752, 272)
        g.textAlign = 'center'
        g.font = 'bold 49px Arial'
        g.fillText(route, 384, 64)
        g.font = 'bold 66px Arial'
        g.fillText(line1, 384, 143, 710)
        g.font = 'bold 55px Arial'
        g.fillText(line2, 384, 220, 714)
        g.font = 'bold 56px Arial'
        g.fillText(j ? '↗' : '↓', 384, 268)
      })
      const start = (2 * w * j) / labels.length - w,
        end = (2 * w * (j + 1)) / labels.length - w
      const [a, , v] = at(start + 0.23, 0),
        [c, , u] = at(end - 0.23, 0)
      sign(
        b,
        key,
        [a - 0.32 * Math.cos(angle), v - 0.32 * Math.sin(angle)],
        [c - 0.32 * Math.cos(angle), u - 0.32 * Math.sin(angle)],
        y + 5.6,
        2.87,
      )
    }
  }
  guide('Presidio Viaduct Southbound', 'CA 1 Southbound · 19th Avenue', 78, [
    '101   SOUTH|San Francisco|Marina Blvd',
    '1   SOUTH|19th Avenue|Golden Gate Park',
  ])
  guide('Presidio Viaduct Northbound', 'US 101 to 19th Avenue', 135, [
    '101   NORTH|Golden Gate|Bridge',
    '1   SOUTH|19th Avenue|Golden Gate Park',
  ])
  guide('CA 1 Northbound · Golden Gate Bridge', 'Marina Boulevard exit', 132, [
    '1   NORTH|Golden Gate|Bridge',
    '101   SOUTH|Marina Blvd|San Francisco',
  ])
  b.build(scene)
}
