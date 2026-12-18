import * as T from 'three'
import { Batch, Wall, type Elevation, type Finish } from './geometry'
import { template, carSize } from './traffic/fleet'
import { Displays, signChanged } from './traffic/displays'
import type { Sample } from './traffic/service'
import { Boards, type Station, accent, agency, stations } from './stationAccess'
import {
  type Layout,
  type Flight,
  tread,
  rise,
  stairHeight,
  extent,
  hallEnd,
  liftX,
  liftZ,
  linkX,
  linkEnd,
} from './stationLayout'

const steel = 0x9baab1,
  dark = 0x1b303a,
  cream = 0xfff8cb,
  warning = 0xffc52b
const colors: Record<string, number> = {
  embr: 0x138999,
  mont: 0x91522f,
  powl: 0x398d96,
  civc: 0xac5034,
  vann: 0xbe5729,
  church: 0xbd8d51,
  castro: 0xab4d40,
  forest: 0x526854,
  rose: 0xb02b24,
  union: 0x3f6e97,
  yerba: 0xb46a26,
  '16th': 0xe08339,
  '24th': 0x3f877f,
  glen: 0xad7540,
  balb: 0x207c9b,
}
function tileMaterial() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#969b99'
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const k = 229 + ((7 * i + 3 * j) % 13)
      g.fillStyle = 'rgb(' + k + ',' + k + ',' + k + ')'
      g.fillRect(i * 64 + 1, j * 64 + 1, 62.5, 62.5)
    }
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshStandardMaterial({ map, roughness: 0.48, vertexColors: true, side: T.DoubleSide })
}

function slab(b: Batch, y: number, x0: number, x1: number, z0: number, z1: number, tint = 0xb2aaa1) {
  b.box(0x606160, (x0 + x1) / 2, y - 0.16, (z0 + z1) / 2, x1 - x0, 0.3, z1 - z0)
  b.quad(
    'ceramic',
    tint,
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
    [x0 / 2, -z1 / 2, x1 / 2, -z0 / 2],
  )
}
// The platform, rail bed and ceiling must all have the same holes. A solid
// subfloor here would let the controller walk straight through an opaque plane.
function section(
  start: number,
  end: number,
  half: number,
  holes: Flight[],
  draw: (x0: number, x1: number, z0: number, z1: number) => void,
) {
  const sorted = [...holes].sort((a, b) => a.z - b.z)
  let edge = -half
  for (const f of sorted) {
    const left = f.z - f.half,
      right = f.z + f.half
    if (left > edge) draw(start, end, edge, left)
    if (f.start > start) draw(start, f.start, left, right)
    if (f.end < end) draw(f.end, end, left, right)
    edge = right
  }
  if (half > edge) draw(start, end, edge, half)
}

function plate(b: Batch, color: number, y: number, thickness: number, length: number, holes: Flight[]) {
  section(-length, length, 10, holes, (x0, x1, z0, z1) =>
    b.box(color, (x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, thickness, z1 - z0),
  )
}
function light(b: Batch, x: number, y: number, z: number, l: number) {
  b.box(dark, x, y, z, l + 0.14, 0.16, 0.42)
  b.box(0xfff6e1, x, y - 0.09, z, l, 0.038, 0.31, 0, 'unlit')
}
function stairs(b: Batch, f: Flight, color: number, entry: boolean, ramp: boolean) {
  const { start, end, top, bottom, steps, half: w, z: axis, landing } = f,
    mid = (start + end) / 2,
    len = end - start
  const half = mid - landing / 2
  const runs = landing ? [start, half, half + landing, end] : [start, end]
  if (ramp)
    b.quad(
      'flat',
      0x777e80,
      [start, top, axis + w],
      [end, bottom, axis + w],
      [end, bottom, axis - w],
      [start, top, axis - w],
    )
  else {
    if (landing) slab(b, (top + bottom) / 2, half, half + landing, axis - w, axis + w)
    for (let i = 0; i < steps; i++) {
      const x = start + (i + 0.5) * tread + (i >= steps / 2 ? landing : 0),
        y = top - (i + 1) * rise
      b.box(0x939c9c, x, y - 0.118, axis, tread + 0.004, 0.23, w * 2)
      const boundary = i === 0 || i === steps - 1 || (landing && (i === steps / 2 || i === steps / 2 - 1))
      b.box(
        boundary ? warning : dark,
        x + 0.113,
        y + 0.003,
        axis,
        0.061,
        0.017,
        w * 2,
        0,
        boundary ? 'unlit' : 'matte',
      )
    }
  }
  for (const s of [-1, 1]) {
    const z = axis + w * s,
      rail = z - s * 0.15
    b.box(0xc0b8a7, mid, (top + bottom) / 2 + 0.39, z, len, top - bottom + 0.78, 0.12)
    b.box(color, mid, top + 0.66, z, len, 0.14, 0.14)
    for (let i = 1; i < runs.length; i++) {
      const a = runs[i - 1],
        d = runs[i],
        ya = stairHeight(f, a),
        yd = stairHeight(f, d)
      b.rod(steel, [a, ya + 0.97, rail], [d, yd + 0.97, rail], 0.07, 'metal')
      if (!entry && ya < top)
        b.rod(color, [a, ya + 1.42, z - s * 0.048], [d, yd + 1.42, z - s * 0.048], 0.11, 'matte', 'box')
    }
    b.rod(steel, [start, top + 1, z], [end, top + 1, z], 0.072, 'metal')
    for (let x = start; x <= end; x += 1.2) {
      b.post(steel, x, top + 0.72, z, 0.28, 0.05, 'metal')
      const y = stairHeight(f, x)
      b.box(steel, x, y + 0.94, z - s * 0.09, 0.04, 0.05, 0.13, 0, 'metal')
      b.box(0xffeda8, x, y + 0.26, z - s * 0.06, 0.16, 0.07, 0.11, 0, 'unlit')
    }
    if (entry) {
      b.box(0xa69f94, mid, top + 1.6, z, len, 3.4, 0.13)
      b.box(color, mid, top + 1.2, z - s * 0.06, len, 0.26, 0.03)
    }
  }
  if (entry) {
    b.box(0x515760, mid, top + 3.1, axis, len, 0.18, w * 2)
    b.box(0x48545c, end + 0.015, top + 0.63, axis, 0.17, 5.04, 2 * w + 0.18)
    b.box(0xddecf5, start - 0.08, top + 1.5, axis, 0.12, 3.2, w * 2, 0, 'unlit')
    for (let x = start + 1.5; x < end; x += 3) light(b, x, top + 2.92, axis, 2.8)
  } else {
    // Close the back under the steps and guard the far end on the concourse.
    b.box(0x62676b, start, (bottom + top) / 2, axis, 0.16, top - bottom, 2 * w)
    b.box(color, start - 0.1, bottom + 1.8, axis, 0.05, 0.75, w * 2)
    b.box(dark, start - 0.12, bottom + 0.16, axis, 0.06, 0.32, w * 2)
    const lintel = bottom + 5.1
    b.box(0xada797, end, (top + 0.78 + lintel) / 2, axis, 0.12, top + 0.78 - lintel, w * 2)
    b.box(color, end, top + 0.66, axis, 0.14, 0.14, w * 2)
    b.box(steel, end, top + 1, axis, 0.07, 0.07, w * 2, 0, 'metal')
    if (landing) {
      // Sloping ceiling with continuous lighting over the enclosed flight.
      const profile = [
        [8, top - 0.32],
        [half, stairHeight(f, half) + 3.65],
        [half + landing, stairHeight(f, half) + 3.65],
        [end, lintel],
      ]
      b.box(0x666768, (end + 8) / 2, top - 0.16, axis, end - 8, 0.32, w * 2)
      for (let k = 1; k < profile.length; k++) {
        const [a, ya] = profile[k - 1],
          [d, yd] = profile[k]
        b.quad('flat', 0x475563, [a, ya, axis - w], [d, yd, axis - w], [d, yd, axis + w], [a, ya, axis + w])
        for (const side of [-1, 1]) {
          const z = axis + side * 0.83
          b.rod(0xfff4de, [a, ya - 0.06, z], [d, yd - 0.06, z], 0.085, 'unlit', 'box')
        }
      }
    }
  }
}
function elevator(b: Batch, boards: Boards, y: number) {
  b.box(dark, liftX, y + 1.95, liftZ, 2.34, 4.3, 2.34)
  for (const s of [-1, 1]) {
    b.box(steel, liftX + 1.2, y + 1.17, liftZ + s * 0.435, 0.1, 2.34, 0.84, 0, 'metal')
    b.box(0x3e515e, liftX + 1.26, y + 1.6, liftZ + s * 0.435, 0.02, 0.62, 0.49)
    boards.sign(b, liftX, y + 2.7, liftZ + 1.22 * s, 2.23, (s * Math.PI) / 2, '↕  Elevator', '#125974')
  }
  boards.sign(b, liftX + 1.24, y + 2.7, liftZ, 2.23, 0, '↕  Elevator', '#125974')
  b.box(0x5cf4e8, liftX + 1.22, y + 1.1, liftZ + 1, 0.14, 0.14, 0.14, 0, 'unlit')
}
function concourse(b: Batch, boards: Boards, plan: Layout, site: Station) {
  const y = plan.levels[0],
    end = hallEnd(plan),
    endX = (end - 16) / 2,
    l = end + 16,
    band = colors[site.id]
  const entry = plan.flights[0]
  section(-16, end, 5.8, plan.flights.slice(1), (x0, x1, z0, z1) => slab(b, y, x0, x1, z0, z1))
  b.box(0x404954, endX, y + 4.2, 0, l, 0.22, 11.6)
  for (let x = -15; x < end; x += 2) b.box(steel, x, y + 4, 0, 0.09, 0.1, 11.6)
  for (const s of [-1, 1]) {
    for (let x = -13; x < end - 2; x += 6) light(b, x, y + 3.87, s * 2.1, 5.76)
    const wall = (x0: number, x1: number) => {
      const wall = new Wall(b, x0, s * 5.8, x1, s * 5.8)
      wall.face('ceramic', 0xe2d8c6, 0, y, wall.len, 4.2, 0, [0, 0, wall.len / 1.24, 3], 0.55)
      wall.ledge(band, wall.len / 2, y + 1.65, wall.len, 0.59, 0.06)
      wall.ledge(dark, wall.len / 2, y + 0.18, wall.len, 0.33, 0.08)
    }
    if (plan.link && s === 1) {
      wall(-16, linkX - 1.8)
      wall(linkX + 1.8, end)
      const dest = stations.find((a) => a.id === plan.link)!
      slab(b, y, linkX - 1.8, linkX + 1.8, 5.8, linkEnd)
      b.box(dark, linkX, y + 3.26, (linkEnd + 5.8) / 2, 3.6, 0.25, linkEnd - 5.8)
      for (const k of [-1, 1]) {
        b.box(0xbac5c6, linkX + k * 1.84, y + 1.64, (linkEnd + 5.8) / 2, 0.1, 3.28, linkEnd - 5.8)
        b.box(band, linkX + k * 1.78, y + 1.26, (linkEnd + 5.8) / 2, 0.04, 0.44, linkEnd - 5.8)
      }
      for (let z = 7; z < linkEnd; z += 3) light(b, linkX, y + 3, z, 2.3)
      b.box(dark, linkX, y + 1.58, linkEnd, 3.6, 3.2, 0.1)
      for (const z of [5.7, linkEnd - 0.1])
        boards.sign(
          b,
          linkX,
          y + (z < 6 ? 2.7 : 1.8),
          z,
          3.35,
          -Math.PI / 2,
          dest.name,
          accent(dest),
          '↑  Transfer to ' + agency(dest),
        )
    } else wall(-16, end)
    for (const z of plan.gates) {
      b.box(steel, -2.1, y + 0.49, z * s, 1.41, 0.98, 0.38)
      b.box(dark, -2.1, y + 1, z * s, 1.43, 0.13, 0.42)
      b.box(0x33edc8, -2.835, y + 0.84, z * s, 0.05, 0.09, 0.23, 0, 'unlit')
      b.box(0xe4be46, -2.53, y + 1.08, z * s, 0.27, 0.05, 0.24)
    }
    const jamb = entry.z + s * entry.half
    b.box(0xbab8ac, -16.11, y + 2.1, (s * 5.8 + jamb) / 2, 0.19, 4.3, 5.8 - s * jamb)
  }
  b.box(0xb3a995, end, y + 2.1, 0, 0.12, 4.4, 11.6)
  boards.sign(b, end - 0.12, y + 2, 0, 6, Math.PI, site.name, accent(site), agency(site))
  if (plan.shared) {
    for (const i of [1, 2]) {
      const f = plan.flights[i],
        bart = i === 2
      const brand = bart ? '#0069a5' : '#b12432'
      const color = bart ? 0x007aba : 0xc23041
      const gate = f.z
      boards.sign(
        b,
        -2.16,
        y + 3,
        gate,
        2.8,
        Math.PI,
        '↓  ' + plan.decks[i],
        brand,
        bart ? 'B3   •   Lower platform' : 'B2   •   Upper platform',
      )
      for (const side of [-1, 1]) {
        b.post(steel, -2.16, y + 3.33, gate + side, 0.8, 0.035, 'metal')
        b.box(color, -2.1, y + 0.69, gate + side * 0.98, 1.42, 0.11, 0.4)
        b.box(color, -4.6, y + 0.008, gate + side * 0.56, 8.8, 0.012, 0.074)
      }
      for (const x of [-7.9, -5.9, -4.1, -0.9]) {
        for (const side of [-1, 1])
          b.rod(
            color,
            [x - 0.15, y + 0.018, gate + side * 0.28],
            [x + 0.09, y + 0.018, gate],
            0.061,
            'matte',
            'box',
          )
      }
    }
    b.box(dark, -1.1, y + 0.48, 0, 2.2, 0.96, 0.35)
    b.box(steel, -1.1, y + 0.98, 0, 2.22, 0.08, 0.38, 0, 'metal')
  } else {
    boards.sign(
      b,
      -2.1,
      y + 3.21,
      0,
      5.04,
      Math.PI,
      '↓  ' + agency(site),
      accent(site),
      plan.link ? 'Transfer passage  →' : 'Trains  •  Platform',
    )
  }
  boards.sign(b, -2, y + 3.15, 0, 4.33, 0, '↑  Way out', '#145c50', 'Street   •   Elevator  →')
  boards.sign(b, -16.12, y + 2.87, entry.z, 2.15, Math.PI, 'B1   Concourse', accent(site), '↓  ' + agency(site))
  boards.sign(
    b,
    -16.13,
    y + 5.35,
    entry.z,
    2.15,
    Math.PI,
    site.name,
    accent(site),
    site.muni.split('').join('  ') + (site.bart ? '   BART' : ''),
  )
  boards.sign(b, -15.89, y + 2.87, entry.z, 3.25, 0, '↑  Street', '#145c50', site.name)
  if (plan.link)
    boards.sign(
      b,
      -5.4,
      y + 3.04,
      3.47,
      3.21,
      Math.PI,
      'Transfer  →',
      '#145c50',
      plan.link === 'powl' ? 'Powell Street' : 'Union Square',
    )
  for (let i = 0; i < 3; i++) {
    const z = -5.24,
      x = 3 + i * 1.24
    b.box(0x266084, x, y + 1.02, z, 1.14, 2.04, 0.93)
    b.box(dark, x, y + 1.39, z + 0.49, 0.91, 0.76, 0.09)
    b.box(0x9adadf, x, y + 1.37, z + 0.55, 0.69, 0.43, 0.04, 0, 'unlit')
    b.box(warning, x, y + 0.8, z + 0.51, 0.45, 0.085, 0.06)
  }
  boards.sign(b, 4.24, y + 2.57, -5.6, 3.55, Math.PI / 2, 'Tickets  •  Clipper')
  elevator(b, boards, y)
}

function platform(b: Batch, boards: Boards, plan: Layout, i: number, site: Station) {
  const deck = plan.decks[i],
    bart = deck === 'BART',
    y = plan.levels[i],
    n = extent(deck)
  const color = colors[site.id],
    cap = site.id === 'balb',
    vault = site.id === 'glen',
    brand = bart ? '#006aaa' : '#b12432'
  const shafts = plan.flights.slice(i + 1)
  section(-n, n, 5, shafts, (x0, x1, z0, z1) => slab(b, y, x0, x1, z0, z1))
  plate(b, 0x30353a, y - 1.28, 0.38, n + 22, shafts)
  const openings = plan.flights.slice(i)
  if (!cap) plate(b, vault ? 0xa2a4a4 : 0x414750, y + 5.22, 0.28, n + 2, openings)
  const endOfHall = hallEnd(plan)
  for (const s of [-1, 1]) {
    b.box(dark, s * (n + 19), y + 1.9, 0, 0.6, 7, 20)
    b.box(0x263845, s * n, y + 0.54, 0, 0.2, 1.08, 10)
    b.box(0x272d31, 0, y - 0.57, s * 4.92, n * 2, 1.12, 0.18)
    b.box(warning, 0, y + 0.022, s * 4.61, n * 2, 0.044, 0.75)
    b.box(0x312b26, 0, y + 0.025, s * 4.19, n * 2, 0.036, 0.06)
    b.box(cream, 0, y + 0.034, s * 4.92, n * 2, 0.05, 0.075)
    const w = new Wall(b, -n - 17, s * 9.17, n + 17, s * 9.17)
    w.face('ceramic', vault ? 0xadada4 : 0xc8c6ba, 0, y - 1.31, w.len, 6.6, 0, [0, 0, w.len, 6], 0.4)
    w.ledge(color, w.len / 2, y + 1.86, w.len, 0.97, 0.1)
    w.ledge(dark, w.len / 2, y - 0.06, w.len, 0.45, 0.17)
    w.ledge(steel, w.len / 2, y + 1.2, w.len, 0.08, 0.1)
    const track = s * (bart ? 6.76 : 6.51)
    for (let x = -n - 17; x < n + 17; x += 0.78) {
      b.box(0x403d3a, x, y - 1.02, track, 0.22, 0.15, 2.7)
      b.box(0xcda239, x, y + 0.046, s * 4.62, 0.048, 0.009, 0.45)
    }
    for (const t of [-1, 1])
      b.box(steel, 0, y - 0.89, track + t * (bart ? 0.84 : 0.72), 2 * n + 36, 0.15, 0.11, 0, 'metal')
    if (!bart) b.box(0x594839, 0, y + 4.02, track, 2 * n + 36, 0.04, 0.04)
    for (let x = -n + 4; x < n; x += 6) {
      if (!cap || (x > -16 && x < endOfHall)) {
        const edge = openings.some((f) => f.z * s > 0 && x >= f.start && x <= f.end) ? 2.8 : 1.64
        b.box(0x66717b, x, y + 4.74, (s * (edge + 9.76)) / 2, 0.22, 0.44, 9.76 - edge)
        light(b, x, y + 4.43, s * 4.03, 5.72)
      }
      if (vault) b.rod(0xb9beb9, [x, y + 2, s * 9], [x, y + 5, s * 6], 0.56, 'matte', 'box')
    }
    for (let x = -n + 8; x < n; x += 18) {
      boards.sign(
        b,
        x,
        y + 1.93,
        s * 9.04,
        5.1,
        (-s * Math.PI) / 2,
        site.name,
        brand,
        bart ? 'B A R T' : 'Muni   ' + site.muni.split('').join('  '),
      )
      // Station-specific mosaic along the track wall.
      for (let k = 0; k < 15; k++) {
        const h = 0.6 + 0.44 * Math.cos(k * 0.66 + x + color)
        b.box(
          k % 3 === 0 ? cream : k % 3 === 1 ? color : 0x475b67,
          x + 3.8 + k * 0.59,
          y + 2.44 + h / 2,
          s * 9.08,
          0.56,
          h,
          0.08,
        )
      }
    }
  }
  for (const o of plan.furniture[i]) {
    const { x, z } = o,
      side = Math.sign(z)
    if (o.bench) {
      for (const k of [-1, 1]) b.box(dark, x + k * 1.27, y + 0.23, z, 0.13, 0.46, 0.51)
      for (let j = 0; j < 5; j++) b.box(0xb18051, x, y + 0.47, z + (j - 2) * 0.12, o.w, 0.095, 0.106)
      b.box(0x945e39, x, y + 0.81, z - side * 0.27, o.w, 0.47, 0.097)
    } else {
      b.box(0xc3c0b6, x, y + 2.39, z, 0.52, 4.78, 0.52)
      b.box(color, x, y + 1.56, z, 0.56, 0.86, 0.56)
      b.box(dark, x, y + 0.22, z, 0.56, 0.44, 0.56)
      b.box(0x899497, x, y + 4.32, z, 0.77, 0.39, 0.76)
      if (cap) b.box(0x8c9a9f, x, y + 4.96, z, 8.6, 0.36, 4.24)
      if ((x >= -20 && x < 0) || (x > 25 && x < 39)) continue
      for (const k of [-1, 1]) {
        const text = bart
          ? side < 0
            ? 'East Bay'
            : 'Daly City'
          : site.muni === 'T'
            ? side < 0
              ? 'Chinatown'
              : 'Sunnydale'
            : side < 0
              ? 'Inbound'
              : 'Outbound'
        boards.sign(
          b,
          x + k * 0.35,
          y + 3.34,
          z + side * 0.64,
          3.28,
          k > 0 ? 0 : Math.PI,
          text,
          brand,
          bart ? 'BART' : site.muni.split('').join('  •  '),
        )
      }
    }
  }
  const f = plan.flights[i]
  const name = 'B' + (i + 1) + '   ' + deck
  boards.sign(b, f.start - 0.19, y + 1.8, f.z, 2 * f.half - 0.08, Math.PI, site.name, brand, name)
  boards.sign(
    b,
    f.end + 0.19,
    y + 3.54,
    f.z,
    3.45,
    0,
    '↑  Concourse',
    '#156254',
    plan.shared ? (bart ? 'Exit   •   Transfer to Muni' : 'Exit   •   Transfer to BART') : 'Way out',
  )
  boards.sign(b, f.end + 0.09, y + 3.55, f.z, 3.38, Math.PI, name, brand, site.name)
  if (f.landing) {
    const x = (f.start + f.end) / 2
    boards.sign(b, x, stairHeight(f, x) + 2.72, f.z, 2.25, Math.PI, '↓  BART', '#0069a5', 'B3   •   Trains')
    boards.sign(
      b,
      x + 0.12,
      stairHeight(f, x) + 2.72,
      f.z,
      2.25,
      0,
      '↑  Concourse',
      '#156254',
      'B1   •   Exit and Muni',
    )
  }
  // The closed shaft on the Muni platform is a useful landmark for transfers.
  for (const shaft of shafts) {
    const mid = (shaft.start + shaft.end) / 2
    const far = shaft.end + 0.12
    b.box(color, far, y + 1.8, shaft.z, 0.08, 0.88, shaft.half * 2)
    boards.sign(b, far + 0.08, y + 1.8, shaft.z, shaft.half * 2 - 0.06, 0, site.name, brand, name)
    for (const side of [-1, 1]) {
      const face = shaft.z + side * (shaft.half + 0.07)
      b.box(color, mid, y + 1.8, face, shaft.end - shaft.start, 0.89, 0.036)
      boards.sign(b, mid + 5, y + 1.8, face + side * 0.04, 3.41, (side * Math.PI) / 2, site.name, brand, name)
    }
  }
  elevator(b, boards, y)
}

type TrainSlot = {
  group: T.Group
  deck: number
  side: number
  id?: string
  sample?: Sample
  detach?: (() => void)[]
}
export class StationModel {
  scene = new T.Scene()
  private boards = new Boards(8)
  private ceramic = tileMaterial()
  private lamp = new T.PointLight(0xffefdc, 19, 10, 1.65)
  private trains: TrainSlot[] = []
  private displays = new Displays()
  constructor(
    public site: Station,
    public plan: Layout,
    terrain: Elevation,
    finish: Finish,
    ramp: boolean,
  ) {
    const materials = { ...finish, ceramic: this.ceramic, wayfinding: this.boards.material }
    const b = new Batch(terrain, materials)
    const open = site.id === 'balb'
    this.scene.background = new T.Color(open ? 0xb2d3ea : 0x101c24)
    this.scene.fog = new T.Fog(0x293847, 28, 125)
    const fill = new T.DirectionalLight(0xe1f5ff, 1.39)
    fill.position.set(-2, 6, 3)
    this.scene.add(new T.HemisphereLight(0xf1f8ff, 0xd6c1a9, 1.66), fill, this.lamp)
    concourse(b, this.boards, plan, site)
    plan.flights.forEach((f, i) => {
      stairs(b, f, plan.shared && i ? (i === 2 ? 0x0069a5 : 0xb12432) : colors[site.id], !i, !i && ramp)
      if (!i) return
      platform(b, this.boards, plan, i, site)
      const bart = plan.decks[i] === 'BART',
        style = bart ? 'BART' : 'Metro'
      for (const side of [-1, 1]) {
        const group = new T.Group()
        const cars = bart ? 6 : 2
        for (let j = 0; j < cars; j++) {
          const part = template(finish, style, carSize[style], j, cars).clone()
          part.position.x = ((cars - 1) / 2 - j) * (carSize[style] + 0.28)
          group.add(part)
        }
        group.rotation.y = side === 1 ? Math.PI : 0
        group.position.set(0, plan.levels[i] - 0.84, side * (bart ? 6.76 : 6.51))
        group.visible = false
        this.scene.add(group)
        this.trains.push({ group, deck: i, side })
      }
    })
    b.build(this.scene, false)
  }
  tick(dt: number, samples: Sample[], camera: T.Camera) {
    this.lamp.position.copy(camera.position)
    this.lamp.position.y += 1
    const { x, z, angle, muni } = this.site,
      u = Math.cos(angle),
      v = Math.sin(angle)
    for (const slot of this.trains) {
      const bart = this.plan.decks[slot.deck] === 'BART'
      let best = bart ? 196 : 94
      let match: Sample | undefined
      let along = 0
      for (const s of samples) {
        if (bart ? s.kind !== 'bart' : s.kind !== 'tram' || s.route.length !== 1 || !muni.includes(s.route))
          continue
        const d = (s.x - x) * u + (s.z - z) * v
        if (Math.abs(d) >= best || Math.abs((s.z - z) * u - (s.x - x) * v) > 38) continue
        if ((s.dx * u + s.dz * v >= 0 ? -1 : 1) !== slot.side) continue
        best = Math.abs(d)
        match = s
        along = d
      }
      if (signChanged(slot.sample, match)) {
        slot.detach?.forEach((release) => release())
        const train = match
        slot.detach = train ? slot.group.children.map((car) => this.displays.connect(car, train)) : undefined
      }
      slot.sample = match
      slot.group.visible = !!match
      if (match) {
        slot.group.position.x =
          slot.id === match.id ? T.MathUtils.damp(slot.group.position.x, along, 6, dt) : along
      }
      slot.id = match?.id
    }
  }
  pick = (ray: T.Raycaster) => {
    // Only test scenery for occlusion if a visible train is in the ray.
    const live = this.trains.filter(
      (slot) => slot.sample && Math.abs(ray.ray.origin.y - slot.group.position.y) < 4,
    )
    if (!live.length) return
    ray.far = 95
    const [hit] = ray.intersectObjects(
      live.map((slot) => slot.group),
      true,
    )
    if (!hit) return
    ray.far = hit.distance
    if (
      ray.intersectObjects(
        this.scene.children.filter((o) => o instanceof T.Mesh),
        false,
      ).length
    )
      return
    let part = hit.object
    while (part.parent && part.parent !== this.scene) part = part.parent
    return live.find((t) => t.group === part)?.sample
  }
  trainAt(deck: number) {
    return this.trains
      .filter(
        (t) =>
          t.deck === deck && t.sample && Math.abs(t.group.position.x) < (t.sample.kind === 'bart' ? 86 : 34),
      )
      .map((t) => t.sample!)[0]
  }
  dispose() {
    // Leave shared fleet geometry intact when this station is unloaded.
    for (const slot of this.trains) {
      slot.detach?.forEach((release) => release())
      slot.group.removeFromParent()
      slot.group.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
      })
    }
    this.scene.traverse((o) => {
      if (o instanceof T.InstancedMesh) o.dispose()
      else if (o instanceof T.Mesh) o.geometry.dispose()
    })
    this.ceramic.map?.dispose()
    this.ceramic.dispose()
    this.boards.dispose()
  }
}
