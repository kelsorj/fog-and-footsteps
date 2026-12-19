import * as T from 'three'
import { Batch, clamp, type Building, type Elevation, type Finish, type Point } from './geometry'
import type { Walker } from './physics'
import { transform } from './skylineSite'
import { lettering, rim, sign, top } from './waterfrontGeometry'

export type TollPlaza = { patrol: Point[]; booths: Point[][]; islands: Point[][]; tunnel: Point[] }

// Transverse distance east along the canopy and distance down the roadway.
// The toll surface is nearly level. The lower road turns slightly under the
// patrol building and comes out on the Merchant Road side.
const yaw = Math.atan2(0.519, 0.855)
const at = (u: number, v: number) => transform(-5518, -2578, yaw, u, v)
const uv = (x: number, z: number) => transform(0, 0, -yaw, x + 5518, z + 2578)
const west = -35.5,
  east = 54.2,
  deck = 55,
  floor = 49.2
const center = (u: number) => 9.6 + (Math.max(0, -20.5 - u) * 4) / 15

export function lowerRoad(x: number, z: number, walker?: number) {
  if (walker === undefined || walker >= deck - 2 || x < -5560 || x > -5450 || z < -2620 || z > -2530) return
  const [u, v] = uv(x, z)
  if (u >= west && u <= east && Math.abs(v - center(u)) < 6) return floor
}

export function tollHeight(x: number, z: number, h: number) {
  if (x < -5610 || x > -5410 || z < -2680 || z > -2480) return h
  const [u, v] = uv(x, z)
  const level = clamp(Math.min(u - west + 15, east + 15 - u, v + 58, 47 - v) / 14, 0, 1)
  const grade = h + (deck - h) * level
  if (u >= west && u <= east) return grade
  // Blend the ramps into the existing terrain beyond the two portals.
  const edge = u < west ? west : east
  const approach =
    clamp((24 - Math.abs(u - edge)) / 16, 0, 1) * clamp((16 - Math.abs(v - center(edge))) / 8, 0, 1)
  const height = grade + (floor - grade) * approach
  // Merchant Road turns south just outside the west portal and climbs
  // back to the freeway over 65 m. A radial blend creates a steep bump.
  if (u >= west || v < 13) return height
  const weight = clamp((13 - Math.abs(u + 41.5)) / 7, 0, 1) * clamp((86 - v) / 7, 0, 1)
  const ramp = floor + clamp((v - 16) / 65, 0, 1) * 6.2
  return height + (ramp - height) * weight
}

// Split only the triangles straddling a tunnel mouth. The two sides share
// UVs, but the lower edge joins the tunnel floor and the upper joins its roof.
// The same triangles are used by the renderer and Rapier.
export function portalCell(
  x: number,
  z: number,
  tx: number,
  tz: number,
  t: Elevation,
  xyz: number[],
  tex: number[],
  faces: number[],
) {
  const [u, v] = uv(x + 2.5, z + 2.5)
  const edge = u < 0 ? west : east
  if (Math.abs(u - edge) > 3.55 || Math.abs(v - center(edge)) > 20) return false
  return splitPortalCell(x, z, tx, tz, t, xyz, tex, faces,
    ([a, b]) => uv(a, b)[0] - edge,
    (p, side) => at(edge + side * 0.001, uv(...p)[1]),
  )
}

// Sample each side independently so neither the terrain mesh nor its
// collision mesh interpolates a sloping plug across the tunnel opening.
export function splitPortalCell(
  x: number, z: number, tx: number, tz: number, t: Elevation,
  xyz: number[], tex: number[], faces: number[],
  signed: (p: Point) => number, offset: (p: Point, side: number) => Point,
) {
  const nw: Point = [x, z],
    ne: Point = [x + 5, z],
    sw: Point = [x, z + 5],
    se: Point = [x + 5, z + 5]
  for (const tri of [
    [nw, sw, ne],
    [ne, sw, se],
  ]) {
    for (const side of [-1, 1]) {
      const first = xyz.length / 3
      const add = ([a, b]: Point, h: number) => {
        xyz.push(a, h, b)
        tex.push((a - tx) / 250, 1 - (b - tz) / 250)
      }
      for (let i = 0; i < 3; i++) {
        const a = tri[i],
          b = tri[(i + 1) % 3],
          s = signed(a) * side,
          r = signed(b) * side
        const inside = s >= 0
        if (inside) add(a, t.at(...a))
        if (inside === (r >= 0)) continue
        const f = s / (s - r)
        const p: Point = [a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]
        const sample = offset(p, side)
        add(p, t.at(...sample))
      }
      for (let i = first + 2; i < xyz.length / 3; i++) faces.push(first, i - 1, i)
    }
  }
  return true
}

export function tollPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-5518, -2578)
  g.rotate(-yaw)
  // Fill the flared area between the mapped outside lanes.
  g.fillStyle = '#505357'
  g.beginPath()
  for (const [u, v] of [
    [-3.6, -82],
    [-15.6, -38],
    [-17.6, -21],
    [-17.4, 19],
    [-5, 39],
    [9.8, 39],
    [17.2, 24],
    [17.8, -28],
    [7.4, -82],
  ])
    g.lineTo(u, v)
  g.closePath()
  g.fill()
  g.lineWidth = 0.16
  g.strokeStyle = '#f1ebd5'
  for (const u of [-13.1, -8, -3.8, 0.5, 4.7, 9, 13.45]) {
    g.beginPath()
    g.moveTo(1.8 + (u - 1.8) * 0.36, -70)
    g.lineTo(u, -22)
    g.lineTo(u, 18)
    g.lineTo(1.8 + (u - 1.8) * 0.48, 35)
    g.stroke()
  }
  g.restore()
}

export function buildTollPlaza(
  scene: T.Scene,
  t: Elevation,
  finish: Finish,
  player: Walker,
  site: TollPlaza,
) {
  const parent = new T.Group()
  parent.name = 'Golden Gate Toll Plaza'
  const batch = new Batch(t, { ...finish })
  const lots: Building[] = []
  const orange = 0xb74125,
    trim = 0xe7dfca,
    ink = 0x25404a,
    glass = 0x486674
  const box = (
    color: number,
    u: number,
    h: number,
    v: number,
    w: number,
    height: number,
    d: number,
    angle = yaw,
  ) => {
    const [x, z] = at(u, v)
    batch.box(color, x, h, z, w, height, d, angle)
  }
  const solid = (ring: Point[], id: string, high: number) => {
    lots.push({ id: 'central-toll-' + id, p: ring, base: deck, top: high })
  }

  // Continuous low patrol wing, recessed glazing bands and stepped parapets.
  const p = site.patrol
  solid(p, 'patrol', 61.4)
  rim(batch, p, 53.95, 61.4, 0xd39b76)
  rim(batch, p, 55.1, 55.8, 0x8c4933)
  top(batch, p, 61.4, 0x98958c)
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length]
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = Math.hypot(dx, dz)
    const angle = Math.atan2(-dz, dx)
    const strip = (s: number, y: number, w: number, h: number, c: number, d: number) =>
      batch.box(c, a[0] + dx * s, y, a[1] + dz * s, w, h, d, angle)
    strip(0.5, 61.35, len + 0.12, 0.4, trim, 0.42)
    strip(0.5, 60.82, len + 0.06, 0.48, orange, 0.21)
    const count = Math.floor(len / 3)
    for (let j = 0; j < count; j++) {
      const s = (j + 0.5) / count
      strip(s, 58.24, 2.24, 2.48, trim, 0.22)
      strip(s, 58.26, 1.95, 2.15, glass, 0.26)
      strip(s, 58.26, 0.09, 2.17, ink, 0.29)
    }
  }
  box(orange, -26, 62, -55, 13, 1.2, 10)
  box(trim, -26, 62.65, -55, 13.3, 0.22, 10.3)
  for (const v of [-12, 21, 28]) box(0x696967, -28, 61.9, v, 4.3, 1, 2.8)
  for (const ring of site.islands) {
    rim(batch, ring, deck - 0.06, deck + 0.26, 0xe0b559)
    top(batch, ring, deck + 0.26, 0xb6b3a6)
  }
  for (const [i, ring] of site.booths.entries()) {
    solid(ring, String(i), 58.65)
    for (const [lo, hi, c] of [
      [55.21, 56.34, orange],
      [56.34, 56.48, trim],
      [56.48, 58.1, glass],
      [58.1, 58.3, trim],
      [58.3, 58.65, orange],
    ]) {
      rim(batch, ring, lo, hi, c)
    }
    top(batch, ring, 58.65, 0x948678)
    const offsets = ring.map((q) => uv(...q)[0])
    const u = (Math.min(...offsets) + Math.max(...offsets)) * 0.5
    for (const v of [-3.1, 3.1]) {
      const [x, z] = at(u, v)
      batch.post(orange, x, 55.2, z, 5.9, 0.34)
      batch.post(0xe4a53a, x, 55.23, z, 1.12, 0.64)
      batch.post(ink, x, 55.87, z, 0.18, 0.65)
      player.box(x, 58.1, z, 0.4, 5.9, 0.4, yaw)
    }
    for (const v of [-1.6, 0, 1.6]) box(orange, u, 57.3, v, 1.32, 1.75, 0.07)
  }
  // Ribbed canopy and separate steel fascia. Leave each toll lane open.
  box(orange, -0.4, 61.52, 0.05, 42, 0.96, 8.5)
  box(trim, -0.4, 62.01, 0.05, 42.24, 0.21, 8.78)
  for (let u = -20; u < 20.4; u += 1.45) box(0xc7b8a3, u, 62.15, 0.05, 0.19, 0.18, 8.48)
  for (const v of [-4.27, 4.37]) box(0x752f23, -0.4, 61.31, v, 42, 0.14, 0.1)
  for (const u of [-15.5, -10.7, -6, -1.8, 2.25, 6.55, 10.85, 15.65]) {
    box(ink, u, 60.57, -3.9, 1.18, 0.84, 0.35)
    for (const side of [-1, 1])
      batch.rod(
        0x76d3ad,
        [at(u, -4.1)[0], 60.32, at(u, -4.1)[1]],
        [at(u + side * 0.28, -4.1)[0], 60.65, at(u + side * 0.28, -4.1)[1]],
        0.1,
      )
    box(0xffe6af, u, 61, 0, 0.38, 0.12, 4)
  }
  lettering(batch, 'toll-title', 'GOLDEN GATE BRIDGE', '#ffefc9', '#9b3823')
  box(orange, -0.2, 62.91, 0, 20, 1.64, 0.42)
  for (const side of [-1, 1])
    sign(batch, 'toll-title', at(-9.8 * side, side * 0.23), at(9.4 * side, side * 0.23), 62.19, 1.47)
  player.box(-5518, 61.55, -2578, 42, 1, 8.5, yaw)

  // The road below has its own floor, shell and collisions. Its short
  // western bend is inside the patrol building, below the wall colliders.
  for (const [a, b] of [
    [west, -20.5],
    [-20.5, east],
  ]) {
    const u = (a + b) / 2,
      v = (center(a) + center(b)) / 2
    const slope = Math.atan2(center(b) - center(a), b - a)
    const length = Math.hypot(b - a, center(b) - center(a)) + 0.5
    const beam = (offset: number, h: number, height: number, width: number, c: number, solid = true) => {
      const [x, z] = at(u - Math.sin(slope) * offset, v + Math.cos(slope) * offset)
      batch.box(c, x, h, z, length, height, width, yaw - slope)
      if (solid) player.box(x, h, z, length, height, width, yaw - slope)
    }
    beam(0, floor - 0.18, 0.36, 10.6, 0x424349)
    beam(0, 54.38, 1.15, 10.6, 0x75736b)
    beam(0, floor + 0.018, 0.025, 0.15, 0xf6bf58, false)
    for (const side of [-1, 1]) {
      beam(4.66 * side, 51.58, 4.9, 0.58, 0xb2ab97)
      beam(4.33 * side, 50.55, 0.32, 0.12, orange, false)
      beam(3.96 * side, 49.28, 0.16, 0.84, 0xada595, false)
    }
  }
  for (let u = -32; u < 54; u += 8) box(0xffebbb, u, 53.72, center(u), 2, 0.14, 1.1)
  for (const u of [west, east]) {
    const v = center(u)
    box(trim, u, 54.45, v, 0.84, 1.1, 11)
    box(orange, u, 54.81, v, 0.92, 0.22, 11)
    for (const s of [-1, 1]) {
      box(0xb4ab99, u, 51.8, v + s * 10.6, 0.52, 6.35, 12.6)
      box(trim, u, 51.67, v + s * 4.95, 0.89, 5.41, 0.92)
    }
  }
  batch.build(parent)
  scene.add(parent)
  return lots
}
