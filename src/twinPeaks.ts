import * as T from 'three'
import { Batch, random, roof, Wall, type Elevation, type Finish, type Point, type V } from './geometry'
import { trace } from './parkWater'

export type Summit = Record<'wall' | 'yard' | 'station' | 'north' | 'inner' | 'west' | 'east', Point[]> &
  Record<'trails' | 'drives' | 'benches' | 'clearance', Point[][]>
export const radioLots = new Set(['0006044', '0156289', '0166526', '0167407'])
export const masts: Point[] = [
  [-3944.4, 3570.4],
  [-3907.1, 3596.1],
]
const bays: [Point, Point, number, number][] = [
  [[-3975, 3523], [-3957, 3526], 6, 5],
  [[-3953, 3529], [-3921, 3548], 3, 3.7],
  [[-3898, 3561], [-3890, 3576], 6, 5],
  [[-3890, 3577], [-3889.5, 3590], 5, 5],
  [[-3890, 3591], [-3899, 3605], 6, 5],
  [[-3959, 3545], [-3944, 3555], 6, 4.8],
  [[-3959, 3565], [-3949, 3561], 4, 4.7],
]
// The retaining wall encloses two projecting lookouts above a steep hillside.
// Ease the coarse elevation samples up to the parking apron and down at its exit.
export function gradeSummit(t: Elevation, site: Summit) {
  const ctx = document.createElement('canvas').getContext('2d')!
  const apron = trace([...site.wall, [-3964, 3627]])
  apron.closePath()
  const [west, north, width, , step] = t.info
  ctx.lineJoin = 'round'
  for (let x = -4000; x <= -3860; x += step)
    for (let z = 3500; z <= 3640; z += step) {
      const i = (x - west) / step + ((z - north) / step) * width
      const h = 260.94 - 0.046 * Math.max(z - 3565, 0)
      ctx.lineWidth = 11
      if (ctx.isPointInPath(apron, x, z) || ctx.isPointInStroke(apron, x, z)) t.values[i] = h
      else {
        ctx.lineWidth = 21
        if (ctx.isPointInStroke(apron, x, z)) t.values[i] = (t.values[i] + h) * 0.5
      }
    }
}

export function summitGround(
  g: CanvasRenderingContext2D,
  site: Summit,
  x: number,
  z: number,
  w = 250,
  d = 250,
) {
  if (x > -3660 || x + w < -4350 || z > 4300 || z + d < 3300) return
  g.save()
  g.fillStyle = '#818149'
  for (const p of [site.east, site.west]) g.fill(trace(p))
  g.strokeStyle = '#bea980'
  g.lineWidth = 1.7
  for (const p of site.trails) g.stroke(trace(p))
  g.fillStyle = '#b8afa0'
  g.fill(trace([...site.wall, ...site.north.slice(2, 36)]))
  g.fillStyle = '#787774'
  g.fill(trace(site.yard))
  g.fillStyle = g.strokeStyle = '#57595c'
  g.lineWidth = 5.4
  for (const p of site.drives) g.stroke(trace(p))
  for (const p of [site.north, site.inner]) g.fill(trace(p))
  for (const [[a, b], [u, v], count, depth] of bays) {
    g.save()
    g.translate(a, b)
    g.rotate(Math.atan2(v - b, u - a))
    const pitch = Math.hypot(u - a, v - b) / count
    g.strokeStyle = '#e7e4d3'
    g.lineWidth = 0.16
    for (let j = 0; j <= count; j++) {
      g.beginPath()
      g.moveTo(j * pitch, -depth / 2)
      g.lineTo(j * pitch - 1.5, depth / 2)
      g.stroke()
    }
    if (count === 3) {
      g.fillStyle = '#edcd7e'
      g.font = 'bold 1.5px sans-serif'
      for (let j = 0; j < count; j++) g.fillText('BUS', j * pitch + 3, 0.6)
    }
    g.restore()
  }
  g.restore()
}

function tower(b: Batch, x: number, z: number) {
  const steel = 0x818789,
    base = b.at(x, z)
  const corner = (i: number, h: number): V => {
    const r = 4.95 - h * 0.061,
      a = (i * Math.PI * 2) / 3 + 0.34
    return [x + r * Math.cos(a), base + h, z + r * Math.sin(a)]
  }
  for (let j = 0; j < 11; j++) {
    const lo = j * 4.99,
      hi = lo + 4.99
    for (let i = 0; i < 3; i++) {
      const a = corner(i, lo),
        u = corner(i, hi),
        v = corner(i + 1, hi)
      b.rod(steel, a, u, 0.31 - j * 0.014)
      b.rod(steel, u, v, 0.155)
      b.rod(steel, a, v, 0.115)
      b.rod(steel, corner(i + 1, lo), u, 0.115)
      if (j === 0) b.post(0x998f80, a[0], a[1] - 0.7, a[2], 1.7, 1.6)
      if ([4, 7, 9, 10].includes(j)) {
        b.post(0xedeae1, u[0], u[1] - 0.6, u[2], 3.7, 0.12)
        b.box(0xd9d6c8, u[0], u[1] - 1.1, u[2], 0.46, 1.7, 0.32)
      }
    }
    if (j === 5 || j === 8) b.solid('ball', 0xd1d4cd, x + 2.9, base + hi - 2, z, 1, 2, 2)
  }
  b.post(steel, x, base, z, 55, 0.45)
}

export function buildSummit(scene: T.Scene, t: Elevation, finish: Finish, site: Summit) {
  const group = new T.Group(),
    b = new Batch(t, finish)
  group.name = 'Christmas Tree Point'
  const walk = (p: Point[], fn: (edge: Wall) => void) => {
    for (let i = 1; i < p.length; i++) fn(new Wall(b, ...p[i - 1], ...p[i]))
  }
  const top = 265.45
  roof(b, site.station.slice(0, -1), top, 0xd6d5ce)
  walk(site.station, (w) => {
    w.face('flat', 0xa99986, 0, 253, w.len, top - 253)
    w.ledge(0xaba9a4, w.len / 2, top, w.len + 0.1, 0.45, 0.48)
    if (w.len > 10) for (let i = 2; i < w.len - 1; i += 3) w.ledge(0x626766, i, top - 1.28, 1.45, 0.91, 0.29)
  })
  for (let i = 0; i < 4; i++) {
    const x = -3931 + 4 * i,
      z = 3592 - 4 * i
    b.box(0x9b9fa1, x, top + 0.6, z, 2.6, 1.2, 2.1, 0.8)
    b.post(0xa4a7a6, x, top, z, 5 + i, 0.13)
  }
  for (const p of masts) tower(b, ...p)
  walk(site.wall, (w) => {
    const h = t.at(w.x, w.z)
    w.ledge(0x948473, w.len / 2, h - 1.36, w.len + 0.14, 4.4, 0.52)
    w.ledge(0xd0bfaa, w.len / 2, h + 0.86, w.len + 0.12, 0.15, 0.62)
  })
  for (const path of site.benches)
    walk(path, (w) => {
      const y = t.at(w.x, w.z)
      w.ledge(0x958673, w.len / 2, y + 0.2, w.len, 0.46, 0.63)
      w.ledge(0xc5b7a3, w.len / 2, y + 0.48, w.len, 0.12, 0.73)
    })
  walk(site.yard, (w) => {
    const h = t.at(w.x, w.z)
    for (let i = 0; i < w.len; i += 2.6) b.post(0x474f4e, ...w.pt(i, h - 0.5), 2.6, 0.09)
    for (const dy of [0.4, 1.45, 1.97]) w.ledge(0x555c56, w.len / 2, h + dy, w.len, 0.062, 0.065)
  })
  const r = random(7283)
  for (const [[x, z], [u, v], count] of bays) {
    if (count === 3) continue
    for (let i = 0; i < count; i++) {
      if (r() < 0.46) continue
      const a = x + ((u - x) * (i + 0.5)) / count - 0.75,
        c = z + ((v - z) * (i + 0.5)) / count
      const y = t.at(a, c),
        angle = -Math.atan2(v - z, u - x) - 0.29
      const color = [0x555d65, 0x753c37, 0x204662, 0xcbcac5, 0xe5e6e2][Math.floor(r() * 5)]
      b.box(0x25282a, a, y + 0.25, c, 1.66, 0.38, 3.63, angle)
      b.box(color, a, y + 0.68, c, 1.83, 0.68, 4.29, angle)
      b.box(0x31404b, a, y + 1.19, c, 1.68, 0.52, 2.55, angle)
      b.box(color, a, y + 1.47, c, 1.61, 0.11, 2.21, angle)
    }
  }
  // Wind-exposed coastal scrub, kept clear of the asphalt and viewing terrace.
  const ctx = document.createElement('canvas').getContext('2d')!
  const paths = [site.east, site.west].map(trace)
  const avoid = [...site.trails, site.wall, ...site.drives].map(trace)
  const pavement = new Path2D()
  for (const p of site.clearance) pavement.addPath(trace(p))
  for (const [x, z] of [
    [-3965, 3568],
    [-3955, 3583],
    [-3954, 3606],
    [-3928, 3607],
    [-3907, 3573],
    [-3970, 3541],
    [-3924, 3561],
  ]) {
    const h = t.at(x, z)
    b.post(0x574a3c, x, h, z, 3.5, 0.48)
    for (let j = 0; j < 6; j++)
      b.solid('ball', j % 2 ? 0x414f27 : 0x4d602e, x + r() * 4 - 2, h + 3.4 + r() * 2, z + r() * 4 - 2, 4, 4, 4)
  }
  ctx.lineWidth = 6
  for (let i = 0; i < 3200; i++) {
    const x = -4090 + r() * 335,
      z = 3390 + r() * 315
    if (
      (x > -3998 && x < -3872 && z > 3513 && z < 3638) ||
      !paths.some((p) => ctx.isPointInPath(p, x, z)) ||
      avoid.some((p) => ctx.isPointInStroke(p, x, z))
    )
      continue
    ctx.lineWidth = 16
    const inRoad = ctx.isPointInStroke(pavement, x, z)
    ctx.lineWidth = 6
    if (inRoad) continue
    const d = 1 + r() * 3.6
    b.solid('ball', r() < 0.6 ? 0x606531 : 0x75763d, x, t.at(x, z), z, d, d * 0.69, d * 0.92)
  }
  b.build(group)
  scene.add(group)
}
