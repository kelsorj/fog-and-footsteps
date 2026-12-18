import { marketFront } from './marketBuildings'
import * as T from 'three'
import {
  Batch,
  Wall,
  roof,
  white,
  choose,
  random,
  type Elevation,
  type Finish,
  type Point,
  type V,
} from './geometry'
import {
  entranceSteps,
  market,
  rectangle,
  salesforceRing,
  sites,
  skylinePlan,
  transform,
  type Tower,
} from './skylineSite'
import { urbanTrees } from './trees'

const silver = 0xdde4e4,
  quartz = 0xf5f2e7,
  shadow = 0x334354
const point = ([x, z]: Point, y: number): V => [x, y, z]
function circle(x: number, z: number, r: number, n = 48): Point[] {
  return Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((2 * Math.PI * i) / n),
    z - r * Math.sin((2 * Math.PI * i) / n),
  ])
}

// Clockwise section rings. Carry the panel texture continuously around a
// curved elevation, including through changes of radius and sloping edges.
function skin(
  b: Batch,
  lo: Point[],
  y: number,
  hi: Point[],
  top: number,
  col: number,
  key = 'flat',
  floors = 1,
  row = 0,
  shade = 1,
) {
  let u = 0
  for (let i = 0; i < lo.length; i++) {
    const j = (i + 1) % lo.length
    const w = Math.hypot(lo[i][0] - lo[j][0], lo[i][1] - lo[j][1])
    if (w < 0.01) continue
    const next = u + w / 48
    b.quad(
      key,
      col,
      point(lo[i], y),
      point(lo[j], y),
      point(hi[j], top),
      point(hi[i], top),
      [u, row / 16, next, (row + floors) / 16],
      shade,
    )
    u = next
  }
}
function block(
  b: Batch,
  p: Point[],
  bottom: number,
  top: number,
  col: number,
  key = 'flat',
  floors = 1,
  cap = 0xb9bfc1,
) {
  skin(b, p, bottom, p, top, col, key, floors, 0, 0.61)
  roof(b, p, top, cap)
}
function salesforce(b: Batch, lot: Tower) {
  const { x, z, height } = sites.salesforce
  const y = lot.street
  const ring = (h: number, out = 0) => salesforceRing(h / height, out)
  // Double-height lobby and the projected stainless steel eyebrow.
  block(b, ring(0, -1), lot.base, y + 9, 0xa3bfce, 'curtain', 2)
  for (const p of ring(0).filter((_, i) => !(i % 2))) b.post(silver, p[0], y - 1, p[1], 10, 0.39)
  const band = (h: number, w: number, d: number, col: number) => {
    const a = ring(h, d),
      c = ring(h + w, d)
    skin(b, a, y + h, c, y + h + w, col)
    skin(b, c, y + h + w, ring(h + w, -0.15), y + h + w, col)
    skin(b, ring(h, -0.15), y + h, a, y + h, 0x8796a2)
  }
  band(8.35, 0.72, 2.4, silver)
  const last = 282
  for (let j = 0; j < 60; j++) {
    const bottom = 9 + (j * (last - 9)) / 60,
      top = 9 + ((j + 1) * (last - 9)) / 60
    skin(
      b,
      ring(bottom),
      y + bottom,
      ring(top),
      y + top,
      j < 15 ? 0x99bcd0 : j < 34 ? 0xb2d4eb : 0xcee6f6,
      'curtain',
      1,
      j,
      0.94,
    )
    band(top - 0.34, 0.34, 0.65, j % 15 === 14 ? white : 0xe8eff2)
  }
  // Recessed roof and an open, ribbed enclosure for the light sculpture.
  roof(b, ring(last), y + last, 0x88969e)
  block(b, circle(x, z, 14), y + last, y + last + 12, 0x929fa7)
  for (let j = 0; j < 23; j++) band(last + ((height - last - 1) * j) / 22, 1, 0.18, 0xb1c8d6)
  const lower = ring(last, -0.26),
    upper = ring(height, -0.26)
  lower.forEach((p, i) => b.rod(0xc6d4dd, point(p, y + last), point(upper[i], lot.top), 0.28, 'matte', 'box'))
}

function pyramid(b: Batch, lot: Tower) {
  const { x, z, height } = sites.transamerica
  const y = lot.street
  block(b, rectangle(x, z, 36, 36), lot.base, y + 20, 0x879397, 'curtain', 4)
  const radius = (h: number) => (26.5 * (height - h)) / (height - 20)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    const v = (s: number, h: number, out = 0): V =>
      point(transform(x, z, a, s * (h >= 20 ? radius(h) : 26.5), (h >= 20 ? radius(h) : 26.5) + out), y + h)
    const at = (s: number, h: number, dist: number): V => point(transform(x, z, a, s, dist), y + h)
    const beam = (u: V, w: V, d = 1.4) => b.rod(quartz, u, w, d, 'matte', 'box')
    for (let j = 0; j < 4; j++) {
      const m = -19.5 + j * 13
      beam(at(m, lot.base - y, 23.5), at(m, 6, 23.5), 2.15)
      for (const sign of [-1, 1]) {
        beam(at(m, 5, 23.5), at(m + sign * 6.5, 19.7, 25.6), 1.75)
        beam(at(m, 5, 23.5), at(m + sign * 6.5, 19.7, 18.4), 1.28)
      }
    }
    beam(at(-26, 19.4, 25.4), at(26, 19.4, 25.4), 2.05)
    for (let j = 0; j < 44; j++) {
      const bottom = 20 + 4 * j,
        top = bottom + 4
      b.quad('flat', quartz, v(-1, bottom), v(1, bottom), v(1, top), v(-1, top), undefined, 0.83)
      const bays = Math.round((2 * radius(top) - 1) / 1.95)
      for (let k = 0; k < bays; k++) {
        const u = -1 + ((k + 0.5) * 2) / bays,
          w = 0.63 / bays
        b.quad(
          'flat',
          j % 6 === 0 ? 0x455769 : 0x354554,
          v(u - w, bottom + 0.66, 0.052),
          v(u + w, bottom + 0.66, 0.052),
          v(u + w, top - 0.44, 0.052),
          v(u - w, top - 0.44, 0.052),
          undefined,
          0.58,
        )
      }
    }
    // Aluminum-clad spire with closely spaced vertical seams.
    b.quad('flat', 0xfafbf9, v(-1, 196), v(1, 196), v(1, 259.6), v(-1, 259.6))
    for (let j = -4; j <= 4; j++) beam(v(j / 5, 196, 0.03), v(j / 5, 259.4, 0.03), 0.078)
    for (const h of [24, 116, 195.5]) beam(v(-1, h), v(1, h), 0.44)
  }
  // The lift and stair shafts break the slope on the east and west faces.
  for (const side of [-1, 1]) {
    b.box(quartz, x + side * 11.25, y + 156, z, 9.8, 80, 8.5)
    b.box(0xe7e4dd, x + side * 10.15, y + 197, z, 7.6, 2, 8.3)
    for (let j = 0; j < 16; j++) b.box(shadow, x + side * 16.2, y + 173 + j * 1.24, z, 0.15, 0.68, 6.1)
    for (const dz of [-3.8, 3.8]) b.box(white, x + side * 16.24, y + 156, z + dz, 0.36, 80, 0.66)
  }
  b.solid('ball', 0xff7056, x, lot.top - 0.22, z, 0.47, 0.44, 0.47, 0, 'unlit')
}

// Open masonry arcades. Construct the inner and outer faces as well as the
// reveals so the sky is visible through the lantern from above and below.
function arcade(
  b: Batch,
  x: number,
  z: number,
  base: number,
  top: number,
  r: number,
  count: number,
  width: number,
  spring: number,
) {
  const step = (2 * Math.PI) / count
  const sill = base + 0.95
  block(b, circle(x, z, r), base, sill, quartz, 'flat', 1, 0x85776b)
  for (let i = 0; i < count; i++) {
    const pt = (u: number, y: number, d = 0): V => {
      const a = step * i + u / r
      return [x + (r - d) * Math.sin(a), y, z + (r - d) * Math.cos(a)]
    }
    const panel = (a: number, h: number, c: number, k: number) => {
      for (const d of [0, 0.56])
        b.quad('flat', d ? 0xb8aa97 : quartz, pt(a, h, d), pt(c, k, d), pt(c, top, d), pt(a, top, d))
      b.quad('flat', quartz, pt(a, top), pt(c, top), pt(c, top, 0.56), pt(a, top, 0.56))
    }
    const span = (r * step) / 2
    for (const s of [-1, 1]) {
      const u = (s * width) / 2
      panel(u, sill, s * span, sill)
      b.quad('flat', 0xbeb5a5, pt(u, sill), pt(u, spring), pt(u, spring, 0.56), pt(u, sill, 0.56))
    }
    const arc = (j: number) =>
      [(Math.sin((j * Math.PI) / 14) * width) / 2, spring + (Math.cos((j * Math.PI) / 14) * width) / 2] as Point
    for (let j = -7; j < 7; j++) {
      const p = arc(j),
        q = arc(j + 1)
      panel(...p, ...q)
      b.quad('flat', 0xcfc5b9, pt(...p), pt(...q), pt(...q, 0.56), pt(...p, 0.56))
    }
  }
}

function coit(b: Batch, lot: Tower) {
  const { x, z } = sites.coit
  const y = lot.street
  // The square plinth has glazed galleries on three sides and a north portico.
  block(b, lot.p, lot.base, y + 9.75, 0xebe6db, 'flat', 1, 0xb0a394)
  for (let i = 0; i < 4; i++) {
    const w = new Wall(b, ...lot.p[i], ...lot.p[(i + 1) % 4])
    const width = i === 2 ? 7 : 13.4
    w.face('flat', 0x303942, 10 - width / 2, y + 0.24, width, 6.9, 0.035)
    for (let j = 0; j < 10; j++) {
      w.face(
        'flat',
        i === 2 ? 0x493f35 : 0x587282,
        10 - width / 2 + (j * width) / 10 + 0.04,
        y + 0.36,
        width / 10 - 0.08,
        6.66,
        0.065,
        undefined,
        0.3,
      )
    }
    for (const h of [1.1, 3.8, 5.8, 7.1]) w.ledge(0x394240, 10, y + h, width, 0.13, 0.14, 0.09)
    for (const u of i === 2 ? [-3, 3] : [-5.4, -1.8, 1.8, 5.4]) {
      b.post(quartz, ...w.pt(10 + u, y - 0.5, 0.36), 7.75, 1.04)
      w.ledge(quartz, 10 + u, y + 7.15, 1.25, 0.34, 1.3, 0.36)
    }
    w.ledge(quartz, 10, y + 7.62, width + 1, 0.76, 1.32, 0.44)
    w.ledge(0xd1ccbe, 10, y + 9.53, 20.4, 0.32, 0.5, 0.04)
    for (const u of [2, 18]) w.face('flat', shadow, u - 0.28, y + 3, 0.56, 3.3, 0.05)
  }
  for (const step of entranceSteps(y)) b.box(0xd3cfc4, ...step)
  for (const u of [-4, 0, 4]) {
    const pt = (v: number, h: number) => point(transform(x, z, 0.104, u, v), y + h)
    b.rod(0x59584f, pt(-10.9, 1.26), pt(-29.1, -2.72), 0.082)
    for (let j = 0; j <= 6; j++)
      b.rod(0x59584f, pt(-10.9 - 3.03 * j, 0.18 - 0.664 * j), pt(-10.9 - 3.03 * j, 1.26 - 0.664 * j), 0.085)
  }
  const shaft = (t: number) =>
    circle(x, z, 1, 192).map(([u, v], i): Point => {
      const f = (i % 8) / 4 - 1
      const r = 5.77 - 0.2 * t - 0.24 * (1 - f * f)
      return [x + r * (u - x), z + r * (v - z)]
    })
  skin(b, shaft(0), y + 9.74, shaft(1), y + 38.35, quartz, 'flat', 1, 0, 0.83)
  const collar = (h: number, d: number, r: number, c = quartz) =>
    block(b, circle(x, z, r), y + h, y + h + d, c, 'flat', 1, c)
  collar(38.2, 0.46, 5.67)
  arcade(b, x, z, y + 38.66, y + 45.6, 5.54, 8, 2.89, y + 43.08)
  collar(38.92, 0.32, 5.77)
  collar(39.9, 0.18, 5.88)
  for (let j = 0; j < 96; j++) {
    const a = (j * Math.PI) / 48
    b.post(quartz, x + 5.7 * Math.cos(a), y + 39.21, z + 5.7 * Math.sin(a), 0.73, 0.16)
  }
  b.post(0x817c75, x, y + 39, z, 6.6, 5.35)
  collar(45.52, 0.42, 5.63)
  arcade(b, x, z, y + 45.94, lot.top - 0.68, 5.22, 12, 1.59, y + 49.84)
  // The lantern is open to the sky; only cap the rim.
  const rim = circle(x, z, 5.34)
  skin(b, rim, lot.top - 0.68, rim, lot.top, quartz)
  skin(b, rim, lot.top, circle(x, z, 4.66), lot.top, quartz)
  skin(b, circle(x, z, 4.66), lot.top - 0.68, circle(x, z, 4.66), lot.top, quartz)
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4
    b.solid('ball', shadow, x + 5.17 * Math.sin(a), y + 52.98, z + 5.17 * Math.cos(a), 0.73, 0.73, 0.19, a)
  }
  const grove: Point[] = []
  const r = random(220)
  for (let j = 0; j < 78; j++) {
    const a = r() * Math.PI * 2,
      radius = 17 + 18 * r()
    const u = radius * Math.sin(a),
      v = radius * Math.cos(a)
    // The east edge of the grove follows the bend of Telegraph Hill Blvd.
    if (u > Math.min(23, 20 + 0.47 * v) || u < -27 || v < -27) continue
    if (v < 0 && Math.abs(u + 3) < 12) continue
    grove.push([x + u, z + v])
  }
  urbanTrees(b, grove, 2.1)
}

function fremont(b: Batch, lot: Tower) {
  const { x, z } = sites.fremont
  const y = lot.street
  const levels = [0, 51, 102, 156, 204]
  const shape = (j: number) => rectangle(x + j * 0.62, z - j * 0.45, 29 - j * 0.9, 29 - j * 0.7, market)
  block(b, lot.p, lot.base, y + 0.02, shadow)
  for (let j = 0; j < 4; j++) {
    const lo = shape(j),
      hi = shape(j + 1),
      base = y + levels[j],
      top = y + levels[j + 1]
    skin(b, lo, base, hi, top, 0x86bad1, 'curtain', 13, 0, 0.75)
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4
      const a = point(lo[i], base),
        c = point(hi[k], top)
      b.rod(silver, a, point(hi[i], top), 1.15, 'matte', 'box')
      b.rod(silver, a, c, 0.78, 'matte', 'box')
      b.rod(silver, point(lo[k], base), point(hi[i], top), 0.78, 'matte', 'box')
      b.rod(0xb3d1df, point(hi[i], top), c, 1.1, 'matte', 'box')
    }
  }
  const p = shape(4)
  const tip = p.map((v, i) => point(v, y + [211, 218, 234, 219][i]))
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    b.quad('curtain', 0xb3cfe4, point(p[i], y + 204), point(p[j], y + 204), tip[j], tip[i], [0, 0, 0.55, 0.3])
    b.rod(silver, point(p[i], y + 204), tip[i], 1)
    b.rod(silver, tip[i], tip[j], 0.64)
  }
  b.quad('flat', 0x9bafb3, tip[0], tip[1], tip[2], tip[3])
  b.post(white, tip[2][0], tip[2][1], tip[2][2], lot.top - tip[2][1], 0.64)
}
function california(b: Batch, lot: Tower) {
  const { x, z } = sites.california
  const y = lot.street
  // Keep the surveyed sawtooth granite bays rather than fitting a rectangle.
  block(b, lot.p, lot.base, y + 8, 0x775646)
  block(b, lot.p, y + 8, lot.top - 8, 0xedc4af, 'bronze', 50, 0x673e31)
  lot.p.forEach(([a, c], i) => {
    if (i % 2 === 0) b.box(0xa27058, a, (y + lot.top) / 2, c, 0.71, lot.top - y - 12, 0.71)
  })
  block(b, rectangle(x, z, 65, 33), lot.top - 8, lot.top, 0x744b3b, 'flat', 1, 0x998c83)
  for (let i = -2; i <= 2; i++) b.box(0x895341, x + i * 12, lot.top - 4, z, 10, 7.94, 36)
}

function center(b: Batch, lot: Tower) {
  const { x, z } = sites.center
  const y = lot.street
  const chamfer = (u: number, v: number, w: number, d: number, c: number): Point[] => [
    [u - w + c, v + d],
    [u + w - c, v + d],
    [u + w, v + d - c],
    [u + w, v - d + c],
    [u + w - c, v - d],
    [u - w + c, v - d],
    [u - w, v - d + c],
    [u - w, v + d - c],
  ]
  block(b, lot.p, lot.base, y + 15, 0xf4ece0, 'precast', 3)
  block(b, chamfer(x, z, 39, 21, 10), y + 15, y + 128, 0xfff9e8, 'precast', 26)
  block(b, chamfer(x, z, 32, 20, 10), y + 128, y + 149, 0xfff9e8, 'precast', 5)
  block(b, chamfer(x, z, 18, 12, 7), y + 149, y + 183, 0xb7c8cb, 'ribbon', 8)
  for (const sign of [-1, 1]) {
    const u = x + sign * 17,
      v = z + sign * 6
    block(b, chamfer(u, v, 11.8, 11.8, 7), y + 130, y + 185, 0xc2d3dc, 'curtain', 13)
    block(b, chamfer(u, v, 9, 9, 5.2), y + 185, y + 189, quartz)
    b.post(silver, u, y + 189, v, 7, 4.7)
    b.post(white, u, y + 196, v, lot.top - y - 196, 0.94)
  }
}

function rincon(b: Batch, lot: Tower) {
  const { x, z } = sites.rincon
  const y = lot.street
  block(b, lot.p, lot.base, y + 15.8, 0xe4e8dc, 'ribbon', 4)
  const p = circle(x, z, 1).map(([u, v]) => transform(x, z, market, (u - x) * 16, (v - z) * 18))
  block(b, p, y + 15.8, lot.top - 12, 0xadd1dd, 'curtain', 48)
  const spine = transform(x, z, market, 0, -8)
  block(b, rectangle(...spine, 28, 16, market), y + 15.8, lot.top - 8, white, 'ribbon', 49)
  block(b, p, lot.top - 12, lot.top, 0xc3d1cf, 'flat', 1, 0xd8dad8)
  for (let j = 1; j <= 5; j++) skin(b, p, lot.top - j * 1.8, p, lot.top - j * 1.8 + 0.65, 0x657780)
}

function transitCenter(b: Batch) {
  // Span Fremont St above traffic. Local u follows the Transbay right of way.
  const axis = (u: number, v: number) => transform(1069, 454, market, u, v)
  const span = rectangle(1069, 454, 326, 39, market)
  const middle = rectangle(1069, 454, 326, 32, market)
  const bottom = rectangle(1069, 454, 326, 28, market)
  skin(b, bottom, 13, middle, 19, 0xb1bbc0, 'curtain', 2)
  skin(b, middle, 19, span, 25, silver)
  roof(b, bottom, 13, 0x82837e)
  roof(b, span, 25, 0x788c50)
  b.box(0xd9c7a5, 1069, 25, 454, 325, 0.18, 4, market)
  const r = random(195)
  for (const s of [-1, 1]) {
    for (let i = -160; i <= 160; i += 4) {
      for (const a of [-1, 1])
        b.rod(white, point(axis(i, 14 * s), 13), point(axis(i + 3 * a, 19.5 * s), 25), 0.29, 'matte', 'box')
    }
    for (let j = -150; j <= 150; j += 9) {
      const [x, z] = axis(j, s * (6 + r() * 9))
      const d = 3 + r() * 4
      b.post(0x6c503a, x, 25, z, 3, 0.35)
      b.solid('ball', choose([0x547837, 0x859b4b, 0x5e8749], r), x, 29, z, d, 3.1 + r() * 4, d)
    }
    for (const j of [-146, -78, -45, -12, 19, 69, 102, 136]) {
      const [x, z] = axis(j, s * 9)
      b.post(0xbdbab5, x, b.at(x, z) - 1, z, 14 - b.at(x, z), 1.45)
    }
  }
}

function highRise(b: Batch, lot: Tower) {
  if (lot.id === '0000866') return marketFront(b, lot)
  const {
    p,
    base,
    top,
    street,
    peak,
    id,
    plant: [x, z, radius, yaw],
  } = lot
  const r = random(Math.imul(+id, 321421))
  const h = top - peak
  const kind = choose(['precast', 'curtain', 'precast', 'ribbon', 'curtain', 'bronze', 'ribbon'], r)
  const tint =
    kind === 'curtain'
      ? choose([0x9bdadb, 0xdbf6ff, 0xabbac5, 0xa4b7ce], r)
      : choose([0xfff5eb, 0xefdccf, 0xd7d6d2, 0xf7f6ef], r)
  // Narrow podium, floor-aligned windows and a continuous coping. Vary
  // service cores within the largest circle that fits inside the real roof.
  const level = street + 5.6
  const floors = Math.max(1, Math.round((h - level) / (kind === 'ribbon' ? 3.35 : 3.91)))
  skin(b, p, base, p, level, 0x93a2ac, 'curtain', 2, 0, 0.46)
  skin(b, p, level, p, h - 0.85, tint, kind, floors, 0, 0.47)
  skin(b, p, h - 0.85, p, h, kind === 'bronze' ? 0x855c4c : 0xd9d9d3)
  roof(b, p, h, choose([0x9b9486, 0x888786, 0x6b747a, 0x89857d, 0xb1afad], r))
  if (peak < 0.6 || radius < 3) return
  const w = radius * (1.14 + 0.47 * r()),
    d = radius * 0.98
  if (r() < 0.4) {
    const cap = rectangle(x, z, w, d, yaw)
    block(b, cap, h, top, 0x969996, peak > 10 ? kind : 'flat', Math.max(1, Math.round(peak / 4)), 0xacada9)
    for (let i = -1; i <= 1; i++) {
      const [a, c] = transform(x, z, yaw, w * 0.257 * i, 0)
      b.box(0x677076, a, top - 0.13, c, w * 0.212, 0.32, d * 0.65, yaw)
    }
    return
  }
  const size = peak > floors / 4 ? 0.85 : 0.55
  block(
    b,
    rectangle(x, z, w, d, yaw),
    h,
    h + peak * size,
    0xbcc3c2,
    peak > 9 ? kind : 'flat',
    Math.max(1, Math.round((peak * size) / 4)),
  )
  const [u, v] = transform(x, z, yaw, w * 0.12, 0)
  block(b, rectangle(u, v, w * 0.52, d * 0.78, yaw), h + peak * size, top, 0xa4abad, 'flat', 1, 0xc5c8c4)
  for (const j of [-1, 1]) {
    const [a, c] = transform(x, z, yaw, -w * 0.32, d * 0.2 * j)
    b.post(0x687278, a, h + peak * size, c, Math.min(peak * (1 - size), 0.94), Math.min(w * 0.21, d * 0.31))
  }
}

export class Skyline {
  readonly lots: Map<string, Tower>
  readonly group = new T.Group()
  constructor(scene: T.Scene, terrain: Elevation, finish: Finish) {
    this.lots = skylinePlan(terrain)
    this.group.name = 'Downtown and Telegraph Hill'
    const b = new Batch(terrain, finish)
    const models = new Map([
      [sites.salesforce, salesforce],
      [sites.transamerica, pyramid],
      [sites.coit, coit],
      [sites.fremont, fremont],
      [sites.california, california],
      [sites.center, center],
      [sites.rincon, rincon],
    ])
    for (const lot of this.lots.values()) {
      if (!lot.site) {
        highRise(b, lot)
        continue
      }
      const part = new Batch(terrain, finish)
      models.get(lot.site)!(part, lot)
      const group = new T.Group()
      group.name = lot.site.name
      part.build(group)
      this.group.add(group)
    }
    transitCenter(b)
    b.build(this.group)
    scene.add(this.group)
  }
}
