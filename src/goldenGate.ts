import * as T from 'three'
import type { ApproachRoad } from './westApproach'
import { rectangle } from './skylineSite'
import { Batch, clamp, type Elevation, type Building, type Point, type V } from './geometry'

// Distances north from Pylon S1. OSM 21407754, 1560010161, 1560010166,
// 537838948 and 595194543. Heights are fitted to the south landing and
// the bridge district's tower, side span and midchannel clearance figures.
const orange = 0xb9381b,
  sun = 0xdc512e,
  dark = 0x853421,
  stone = 0x938878
const side = 343,
  main = 1280,
  north = side + main,
  span = north + side
const start = -332,
  end = 2393
const east = 0.0653,
  forward = Math.sqrt(1 - east * east)

function center(s: number): Point {
  const curve = Math.max(0, (-s - 159) / 173)
  return [-5611.32 + east * s + 58.1 * curve * curve, -3020.15 - forward * s - 3.2 * curve * curve]
}
function point(s: number, r: number, y: number): V {
  const [x, z] = center(s)
  if (s >= -159) return [x + forward * r, y, z + east * r]
  const [a, b] = center(s + 0.01)
  const scale = r / Math.hypot(a - x, b - z)
  return [x + (z - b) * scale, y, z + (a - x) * scale]
}

function deck(s: number) {
  const rise = Math.min(s, span - s)
  return rise <= 0
    ? 61.8 + rise * (s < 0 ? 0.0214 : 0.0168)
    : 76.3 - 14.5 * ((rise - span / 2) / (span / 2)) ** 2
}

// Blend the last few survey samples onto the abutment plane across
// both carriageways. Leave the cliff below the viaduct untouched.
export function gradeLanding(t: Elevation) {
  const [west, north, cols, , step] = t.info
  const [x0, z0] = center(start)
  const height = deck(start)
  for (let z = -2715; z <= -2670; z += step)
    for (let x = -5600; x <= -5550; x += step) {
      const i = (x - west) / step + (cols * (z - north)) / step
      const along = -0.526 * (x - x0) - 0.85 * (z - z0)
      const across = 0.85 * (x - x0) - 0.526 * (z - z0)
      const blend = clamp(Math.min(14 - Math.abs(along), 23 - Math.abs(across)) / 8, 0, 1)
      t.values[i] += (height - 0.033 * along - t.values[i]) * blend
    }
}

// Sample the actual deck profile for moving traffic. The atlas below
// only needs endpoints along the straight section of the bridge.
export function gateTraffic() {
  return [-1, 1].map((sign) => {
    const points: ApproachRoad['points'] = []
    for (let i = 0; i <= Math.ceil((end - start) / 10); i++) {
      const s = Math.min(end, start + 10 * i)
      const [x, y, z] = point(s, sign * 5, deck(s))
      points.push([x, z, y, 4.68, 3, 3])
    }
    return { name: 'Golden Gate Bridge', points: sign < 0 ? points.reverse() : points }
  })
}

// The two approaches meet their individual road centerlines at the south
// abutment. Keep the elevated continuation out of the ground tile painter.
export function gateLanes(): Point[][] {
  return [-1, 1].map((sign) => {
    const path: Point[] = []
    for (let s = start; s < 0; s += 8) {
      const [x, , z] = point(s, sign * 5.2, 0)
      path.push([x, z])
    }
    path[0] = sign < 0 ? [-5580, -2688.9] : [-5569.8, -2695.2]
    const [x, , z] = point(end, sign * 5.2, 0)
    path.push([x, z])
    return sign < 0 ? path.reverse() : path
  })
}

function roadway(b: Batch, from: number, to: number, panels: number, depth: number) {
  for (let i = 0; i < panels; i++) {
    const s = from + ((to - from) * i) / panels,
      t = from + ((to - from) * (i + 1)) / panels
    const a = (r: number, h: number) => point(s, r, deck(s) + h)
    const c = (r: number, h: number) => point(t, r, deck(t) + h)
    const stripe = (r: number, w: number, h: number, color: number) => {
      b.quad('flat', color, a(r, h), a(r + w, h), c(r + w, h), c(r, h))
    }
    stripe(-10, 20, 0, 0x524e4b)
    b.quad('flat', 0x544a42, a(-13.5, -1), c(-13.5, -1), c(13.5, -1), a(13.5, -1))
    b.rod(0xb5aa96, a(0, 0.3), c(0, 0.3), 0.6, 'matte', 'box')
    for (const sign of [-1, 1]) {
      const x = sign * 13.45
      stripe(sign === 1 ? 10 : -13.5, 3.5, 0, 0xb7aa95)
      stripe(sign * 9.62 - 0.08, 0.16, 0.04, 0xe7e3ce)
      for (const line of [3.4, 6.55]) {
        const u = line * sign
        b.quad(
          'flat',
          0xe4dbcd,
          a(u, 0.05),
          a(u + 0.16, 0.05),
          point(s + 3, u + 0.16, deck(s + 3) + 0.05),
          point(s + 3, u, deck(s + 3) + 0.05),
        )
      }
      b.quad('flat', orange, a(x, -1), c(x, -1), c(x, 0.3), a(x, 0.3))
      const beam = (r: number, h: number, w: number, color = orange) =>
        b.rod(color, a(sign * r, h), c(sign * r, h), w, 'matte', 'box')
      beam(13.45, -0.48, 1.15)
      beam(13.45, 1.3, 0.17, sun)
      beam(13.45, 0.7, 0.12)
      beam(10, 0.46, 0.46)
      for (let j = 0; j < 4; j++) {
        const k = s + ((t - s) * j) / 4
        b.rod(orange, point(k, x, deck(k)), point(k, x, deck(k) + 1.31), 0.13, 'matte', 'box')
      }
      if (i % 4 === 0) {
        const lamp = a(sign * 10.4, 8)
        b.rod(orange, a(sign * 10.4, 0), lamp, 0.22)
        b.rod(orange, lamp, a(sign * 8.5, 8.7), 0.18)
        b.rod(0xe3ceaa, a(sign * 8.7, 8.67), a(sign * 7.5, 8.67), 0.34, 'matte', 'box')
      }
      if (depth > 0) {
        const r = sign * 12.65
        beam(12.65, -depth, 0.76)
        b.rod(orange, a(r, -depth), a(r, -0.6), 0.55, 'matte', 'box')
        b.rod(orange, a(r, i % 2 ? -depth : -0.8), c(r, i % 2 ? -0.8 : -depth), 0.55, 'matte', 'box')
        if (s >= 0 && s < span) {
          // Outline the net with its support arms and outer cable.
          beam(19.5, -6, 0.11, 0x9a9388)
          b.rod(sun, a(r, -6), a(sign * 19.5, -6), 0.16, 'matte', 'box')
          b.rod(orange, a(r, -8.3), a(sign * 18, -6), 0.15, 'matte', 'box')
        }
      }
    }
    if (depth > 0) b.rod(dark, a(-12.65, -depth), a(12.65, -depth), 0.48, 'matte', 'box')
  }
}

function towers(b: Batch, s: number) {
  const block = (color: number, r: number, y: number, w: number, h: number, d: number) =>
    b.box(color, ...point(s, r, y), w, h, d, -Math.asin(east))
  block(stone, 0, 1, 51, 8, 29)
  for (const sign of [-1, 1]) {
    const x = 13.5 * sign
    for (const [lo, hi, w, d] of [
      [4, 66, 8.5, 14],
      [66, 115, 7.2, 11],
      [115, 180, 6.8, 9],
      [180, 226, 6, 8],
    ]) {
      block(orange, x, (lo + hi) / 2, w, hi - lo, d)
      for (const edge of [-1, 1])
        for (const r of [-1, 0, 1]) {
          b.box(
            sun,
            ...point(s + (d / 2) * edge, x + r * w * 0.39, (lo + hi) / 2),
            0.46,
            hi - lo,
            0.48,
            -Math.asin(east),
          )
        }
    }
    block(dark, x, 226, 6.5, 2.4, 9)
    block(sun, x, 227.5, 5, 0.88, 7)
    b.post(0xf84b31, ...point(s, x, 228), 0.86, 0.9)
  }
  for (const y of [17, 39, 60, 92, 118, 144, 170, 196, 220]) {
    block(orange, 0, y, 26, 5.45, 6)
    block(sun, 0, y + 2.5, 25, 0.55, 6.55)
    block(dark, 0, y - 2.5, 25, 0.6, 6.46)
    if (y <= 39)
      for (const k of [-1, 1])
        b.rod(orange, point(s, k * 10, y + 2), point(s, -k * 10, y + 19), 1.75, 'matte', 'box')
  }
}

function cables(b: Batch) {
  for (const sign of [-1, 1]) {
    const x = 13.45 * sign
    for (const [from, to, n] of [
      [0, side, 23],
      [side, north, 84],
      [north, span, 23],
    ]) {
      const height = (t: number) =>
        from === side ? 84.5 + 140.5 * (2 * t - 1) ** 2 : 79 + 146 * (from === 0 ? t : 1 - t) ** 1.42
      for (let i = 0; i < n; i++) {
        const s = from + ((to - from) * i) / n,
          t = from + ((to - from) * (i + 1)) / n
        const a = point(s, x, height(i / n))
        b.rod(sun, a, point(t, x, height((i + 1) / n)), 1.03)
        if (i > 0) b.rod(orange, a, point(s, x, deck(s) + 0.25), 0.27)
      }
    }
    for (const [s, step] of [
      [0, -1],
      [span, 1],
    ])
      b.rod(sun, point(s, x, 79), point(s + step * 134, x, 33), 1.03)
  }
}

function arch(b: Batch) {
  // Four steel ribs span 97 m between the inner faces of the pylons.
  const curve = (t: number) => 13 + 33.6 * 4 * t * (1 - t)
  for (let i = 0; i < 16; i++) {
    const u = i / 16,
      v = (i + 1) / 16,
      s = -104.5 + 97 * u,
      t = -104.5 + 97 * v
    for (const r of [-12, -4, 4, 12]) {
      const a = (h: number) => point(s, r, curve(u) + h)
      const c = (h: number) => point(t, r, curve(v) + h)
      for (const h of [0, 4.5]) b.rod(orange, a(h), c(h), 0.94, 'matte', 'box')
      b.rod(dark, a(0), a(4.5), 0.36, 'matte', 'box')
      b.rod(sun, a(i % 2 ? 0 : 4.5), c(i % 2 ? 4.5 : 0), 0.42, 'matte', 'box')
      b.rod(orange, a(4.5), point(s, r, deck(s) - 1), 0.78, 'matte', 'box')
    }
    b.rod(orange, point(s, -12, curve(u)), point(s, 12, curve(u)), 0.5, 'matte', 'box')
    b.rod(dark, point(s, -12, curve(u)), point(t, 12, curve(v)), 0.4, 'matte', 'box')
  }
}

// Like the Bay Bridge, the crossing beyond the city limits is scenery.
// Only land and the structures beside the south approach are walkable.
export function bridge(b: Batch, scene: T.Scene) {
  const group = new T.Group()
  roadway(b, start, -112, 22, 5.2)
  roadway(b, -112, 0, 18, 0)
  arch(b)
  b.build(group)
  roadway(b, 0, side, 46, 8)
  roadway(b, side, north, 168, 8)
  roadway(b, north, span, 46, 8)
  roadway(b, span, end, 32, 6)
  for (const s of [side, north]) towers(b, s)
  cables(b)
  for (const s of [-265, -226, -188, ...Array.from({ length: 8 }, (_, i) => span + 38 + i * 37)]) {
    for (const r of [-10, 10]) {
      const p = point(s, r, -2)
      b.box(orange, p[0], (deck(s) - 7) / 2, p[2], 2.6, deck(s) - 3, 3.8)
      b.rod(orange, point(s, r, 15), point(s, -r, deck(s) - 6), 1.15, 'matte', 'box')
    }
    b.rod(orange, point(s, -13, deck(s) - 6), point(s, 13, deck(s) - 6), 2, 'matte', 'box')
  }
  b.build(group, false)
  group.name = 'Golden Gate Bridge'
  scene.add(group)
}

// The deck bears on stepped concrete pylons on both sides of the arch.
// Only their bases and the southern cable anchorage block pedestrians.
export function foundations(b: Batch, lots: Building[]) {
  const yaw = -Math.asin(east)
  const block = (c: number, s: number, r: number, y: number, w: number, h: number, d: number) =>
    b.box(c, ...point(s, r, y), w, h, d, yaw)
  function footing(id: string, s: number, r: number, w: number, d: number, top: number) {
    const [x, , z] = point(s, r, 0)
    lots.push({ id: 'central-gate-' + id, p: rectangle(x, z, w, d, yaw), base: -2, top })
  }
  for (const s of [0, -112, span]) {
    const h = deck(s)
    const crown = s === -112 ? h + 6 : 79.5
    block(stone, s, 0, 5, 38, 15, 14)
    block(0xb2a99b, s, 0, 13.2, 39, 1.5, 15)
    if (s !== span) footing(String(s), s, 0, 38, 14, 14)
    for (const sign of [-1, 1]) {
      for (const [bottom, top, width] of [
        [13, h - 5, 8.4],
        [h - 5, h, 6.2],
        [h, crown, 4.4],
      ]) {
        const r = sign * (17.75 - width / 2)
        block(0xada492, s, r, (bottom + top) / 2, width, top - bottom, 10)
        for (const end of [-1, 1]) {
          for (const u of [-1, 1])
            block(0xc4beb1, s + end * 5, r + width * 0.32 * u, (bottom + top) / 2, 0.8, top - bottom, 0.65)
        }
      }
      block(0xc8c0b3, s, sign * 15.5, crown, 4.8, 1, 10.6)
      block(orange, s, sign * 13.5, crown - 0.3, 1.65, 2.7, 3.5)
    }
    block(stone, s, 0, h - 4.25, 26, 6.5, 10)
  }
  for (const [s, dir] of [
    [-156, -1],
    [span + 70, 1],
  ]) {
    block(stone, s, 0, 21, 33, 46, 75)
    block(0xc8bdac, s, 0, 44, 34, 1.5, 76)
    for (const sign of [-1, 1]) {
      block(0xbdb09b, s, sign * 13.6, 49, 5, 12, 72)
      for (let i = -3; i <= 3; i++) block(0xbfb7a8, s + i * 11, sign * 16.7, 24, 1, 40, 1.5)
    }
    if (dir === 1) block(stone, span + 116, 0, 16, 33, 36, 28)
    else footing('anchor', s, 0, 33, 75, 44)
  }
}

export type Headlands = [number, number, number, number, number[]]

// Distant USGS relief gives the north approach a landing. It is outside
// the city tile grid, with no colliders, road routing or landing targets.
export function headlands(scene: T.Scene, [west, north, step, cols, h]: Headlands) {
  const xyz: number[] = [],
    rgb: number[] = [],
    indices: number[] = []
  const grass = new T.Color(0x687b4b),
    rock = new T.Color(0x786b55),
    haze = new T.Color(0x93b0b5)
  const color = new T.Color()
  for (let i = 0; i < h.length; i++) {
    const x = i % cols,
      z = Math.floor(i / cols)
    xyz.push(west + x * step, h[i], north + z * step)
    const grade = Math.hypot((h[i + 1] ?? h[i]) - h[i], (h[i + cols] ?? h[i]) - h[i]) / step
    color.copy(grass).lerp(rock, Math.min(1, grade * 1.2))
    color.lerp(haze, Math.min(0.76, Math.hypot(west + x * step + 5483, north + z * step + 4980) / 7800))
    rgb.push(color.r, color.g, color.b)
    if (x === cols - 1 || i + cols >= h.length || Math.max(h[i], h[i + 1], h[i + cols], h[i + cols + 1]) <= 0)
      continue
    indices.push(i, i + cols, i + 1, i + 1, i + cols, i + cols + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const backdrop = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true }))
  backdrop.name = 'Marin Headlands'
  scene.add(backdrop)
}
