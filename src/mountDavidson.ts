import * as T from 'three'
import { Batch, random, type Building, type Elevation, type Finish, type Point, type V } from './geometry'
import type { Walker } from './physics'

// The long axis of survey outline 0163795 follows the arms, not the base.
// Local u runs along it toward the north, v faces the summit path.
const x = -4903.555, z = 5252.1925
const yaw = Math.atan2(11.465, 3.67)
const c = Math.cos(yaw), s = Math.sin(yaw)
const foot = 0.3048
const level = 284.36, height = 103 * foot, arm = 39 * foot / 2
const radius = 31 * foot, halfSteps = 17.5 * foot, edge = Math.sqrt(radius ** 2 - halfSteps ** 2)
const rise = 0.17, tread = 0.39, count = 7
const half = (h: number) => (10 - h / height) * foot / 2

export function davidsonPoint(u: number, v: number): Point {
  return [x + c * u + s * v, z - s * u + c * v]
}

export const davidsonCross: Building = {
  id: '0163795',
  p: [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => davidsonPoint(u * half(0), v * half(0))),
  base: level, top: level + height,
}

export function davidsonProxy(a: number, b: number) {
  return Math.abs(a - x) < 1 && Math.abs(b - z) < 1
}

export function davidsonFloor(a: number, b: number) {
  if (Math.abs(a - x) > 13 || Math.abs(b - z) > 13) return
  const u = (a - x) * c - (b - z) * s
  const v = (a - x) * s + (b - z) * c
  if (v <= edge && u * u + v * v <= radius ** 2) return level
  if (Math.abs(u) <= halfSteps && v > edge && v < edge + count * tread)
    return level - Math.floor((v - edge) / tread) * rise
}

function pt(u: number, h: number, v: number): V {
  const [a, b] = davidsonPoint(u, v)
  return [a, level + h, b]
}

// The flight meets a chord of the round platform. Use the actual slab as
// the collision mesh so that the curved drop at the forest edge stays solid.
function platform(b: Batch, player: Walker) {
  const start = Math.acos(halfSteps / radius)
  const rim: V[] = []
  for (let i = 0; i <= 56; i++) {
    const angle = start - i * (Math.PI + 2 * start) / 56
    rim.push(pt(Math.cos(angle) * radius, 0, Math.sin(angle) * radius))
  }
  const bottom = ([a, , d]: V): V => [a, level - 4, d]
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i], d = rim[(i + 1) % rim.length]
    b.triangle('flat', 0xafa998, pt(0, 0, 0), a, d)
    b.quad('flat', 0x908c81, a, bottom(a), bottom(d), d)
  }
  const collider = new T.Mesh(b.surface('flat').geometry())
  player.ground(collider)
  collider.geometry.dispose()
  for (let i = 0; i < count; i++) {
    const middle = pt(0, -i * rise - 0.91, edge + (i + 0.5) * tread)
    b.box(0xb9b2a3, ...middle, 2 * halfSteps, 1.82, tread, yaw)
    player.box(...middle, 2 * halfSteps, 1.82, tread, yaw)
    b.box(0x847f70, ...pt(0, -i * rise - 0.062, edge + (i + 1) * tread), 2 * halfSteps, 0.1, 0.018, yaw)
  }
}

// Fine aggregate and streaks from the vertical formwork, in linear light.
// Share the same surface across the shaft and both cantilevered arms.
function castStone() {
  const n = 256, pixels = new Uint8Array(4 * n * n)
  const r = random(1934)
  for (let i = 0; i < n; i++) {
    const stripe = r() * 10 + (i % 21 < 1 ? 8 : 0)
    let stain = 0
    for (let j = 0; j < n; j++) {
      stain = stain * 0.95 + (r() - 0.5) * 8
      const tone = Math.min(255, 228 - stripe + stain + (r() - 0.5) * 40)
      const k = 4 * (i + n * j)
      pixels[k] = pixels[k + 1] = pixels[k + 2] = tone
      pixels[k + 3] = 255
    }
  }
  const map = new T.DataTexture(pixels, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipMapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshLambertMaterial({ map, vertexColors: true, side: T.DoubleSide })
}

export function buildDavidson(scene: T.Scene, terrain: Elevation, finish: Finish, player: Walker) {
  const b = new Batch(terrain, { ...finish, castStone: castStone() })
  platform(b, player)
  const stone = 0xbdbcb2
  // Tapered square shaft. Break the shuttered concrete into lifts, with a
  // small dark seam and a much darker foot where it meets the platform.
  const shoulder = 24.48, size = half(shoulder)
  const ring = (h: number) => {
    const r = half(h)
    return [pt(-r, h, r), pt(r, h, r), pt(r, h, -r), pt(-r, h, -r)]
  }
  const lifts = [0, 0.26, 3.6, 7.15, 10.7, 14.25, 17.8, 21.35, shoulder - size, shoulder + size, 29.2, height]
  for (let i = 1; i < lifts.length; i++) {
    const lo = lifts[i - 1], hi = lifts[i]
    const start = ring(lo), end = ring(hi - 0.023), joint = ring(hi)
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4
      b.quad('castStone', i === 1 ? 0x888477 : stone, start[j], start[k], end[k], end[j], [0, 0, 1, (hi - lo) / 3], 0.95)
      b.quad('flat', 0x87847b, end[j], end[k], joint[k], joint[j])
    }
  }
  const [a, d, e, f] = ring(height)
  b.quad('castStone', stone, a, d, e, f)
  player.box(x, level + height / 2, z, 2 * half(0), height, 2 * half(0), yaw)
  for (const sign of [-1, 1]) {
    const section = (u: number, r: number) => [
      pt(sign * u, shoulder - r, -r), pt(sign * u, shoulder - r, r),
      pt(sign * u, shoulder + r, r), pt(sign * u, shoulder + r, -r),
    ]
    const inner = section(size - 0.04, size - 0.012), outer = section(arm, half(height))
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4
      const left = sign > 0 ? inner : outer, right = sign > 0 ? outer : inner
      b.quad('castStone', stone, left[j], right[j], right[k], left[k], [0, 0, 1.52, 1])
    }
    if (sign > 0) outer.reverse()
    b.quad('castStone', stone, outer[0], outer[1], outer[2], outer[3])
    player.box(...pt(sign * (arm + size) / 2, shoulder, 0), arm - size, 2 * size, 2 * size, yaw)
  }
  const group = new T.Group()
  group.name = 'Mount Davidson Cross'
  b.build(group)
  scene.add(group)
}
