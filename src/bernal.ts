import type * as T from 'three'
import { Batch, Wall, choose, random, type Elevation, type Finish, type Point, type V } from './geometry'
import { trace } from './parkWater'
import type { Walker } from './physics'
import hill from './bernalHill.json'

function lines(paths: number[][][]) {
  const group = new Path2D()
  for (const p of paths) group.addPath(trace(p as Point[]))
  return group
}

export const bernalFloor = lines(hill.floor)
export const bernalTrees = hill.trees as V[]
export const bernalFence = hill.fence as Point[]
const yard = trace(bernalFence)
const trails = lines(hill.trails),
  steps = lines(hill.steps)
const loop = trace(hill.loop as Point[]),
  drive = lines([hill.drive, hill.yard])

// Retire only the two strokes of the gated walk and the Esmeralda steps.
// Adjacent public stretches of Bernal Heights Boulevard stay in the road layer.
export function bernalWalk(name: string, p: Point[]) {
  if (!p.length) return false
  const [x, z] = p[0]
  if (name.startsWith('Esmeralda')) return Math.abs(x + 1569.09) < 0.1 && Math.abs(z - 5235.05) < 0.1
  if (!name.startsWith('Bernal Heights')) return false
  return (
    (Math.abs(x + 1502.59) < 0.1 && Math.abs(z - 5382.27) < 0.1) ||
    (Math.abs(x + 1453.21) < 0.1 && Math.abs(z - 5376.91) < 0.1)
  )
}

export function paintBernal(
  g: CanvasRenderingContext2D,
  x: number,
  z: number,
  w: number,
  d: number,
  inset = false,
) {
  if (x > -850 || x + w < -1610 || z > 5460 || z + d < 5050) return
  g.save()
  g.fillStyle = inset ? '#345c4e' : '#a49364'
  g.fill(bernalFloor, 'evenodd')
  if (!inset) {
    g.save()
    g.clip(bernalFloor, 'evenodd')
    // Run the same sequence in each tile, including its neighbors' margins.
    const r = random(16752188)
    for (let i = 0; i < 1900; i++) {
      const a = -1620 + 760 * r(),
        b = 5050 + 400 * r(),
        radius = 3 + r() * 18
      const color = choose(['#6f813749', '#d8ba783a', '#794e3940', '#ffe3a534'], r)
      const angle = r() * Math.PI
      if (a < x - 21 || a > x + w + 21 || b < z - 21 || b > z + d + 21) continue
      g.beginPath()
      const wash = g.createRadialGradient(a, b, 0, a, b, radius)
      wash.addColorStop(0, color)
      wash.addColorStop(1, color.slice(0, 7) + '00')
      g.fillStyle = wash
      g.ellipse(a, b, radius, radius * 0.48, angle, 0, Math.PI * 2)
      g.fill()
    }
    if (w === 250) {
      const grass = random(203)
      for (const [a, b] of hill.bunches) {
        if (a < x - 3 || a > x + w + 3 || b < z - 3 || b > z + d + 3) continue
        g.fillStyle = '#634a2442'
        g.beginPath()
        g.ellipse(a, b, 1.45, 0.78, 0.32, 0, Math.PI * 2)
        g.fill()
        for (let j = 0; j < 20; j++) {
          g.fillStyle = j % 2 ? '#ffeaa342' : '#614f2455'
          g.fillRect(a + grass() * 3 - 1.5, b + grass() * 2 - 1, 0.25, 0.14)
        }
      }
    }
    g.fillStyle = '#454e2899'
    for (const [a, b, h] of bernalTrees) {
      g.beginPath()
      g.arc(a, b, 3 + h * 0.22, 0, Math.PI * 2)
      g.fill()
    }
    g.restore()
  }
  g.fillStyle = inset ? '#293d48' : '#938574'
  g.fill(yard)
  g.lineJoin = g.lineCap = 'round'
  const stroke = (p: Path2D, width: number, color: string) => {
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke(p)
  }
  if (!inset) {
    stroke(trails, 2.1, '#886c46')
    stroke(loop, 9.3, '#c1a979')
    stroke(drive, 5.8, '#c1a979')
  }
  stroke(trails, inset ? 2 : 1.55, inset ? '#90ac87' : '#d2b687')
  stroke(steps, 2, inset ? '#90ac87' : '#b8a586')
  if (!inset && w === 250) {
    g.lineCap = 'butt'
    g.setLineDash([0.13, 0.38])
    stroke(steps, 2, '#766554')
    g.setLineDash([])
    g.lineCap = 'round'
  }
  stroke(loop, 8, inset ? '#729486' : '#807b73')
  stroke(drive, 4.8, inset ? '#729486' : '#8a8379')
  g.restore()
}

// Only the near tiles carry individual blades. Cluster them in small fans,
// leaving the open slopes visible between them.
export function bernalGrass(b: Batch, x: number, z: number) {
  if (x > -850 || x + 250 < -1610 || z > 5460 || z + 250 < 5050) return
  const ochre = [0x877442, 0xb1904b, 0xddb875, 0xc5a561, 0x82773b]
  for (const [a, c] of hill.bunches) {
    if (a < x || a >= x + 250 || c < z || c >= z + 250) continue
    const r = random(a * 1309 + c * 23)
    for (let i = 0; i < 10; i++) {
      const u = a + r() * 2.3 - 1.15,
        v = c + r() * 1.45 - 0.72
      const y = b.at(u, v),
        h = 0.13 + r() * 0.42
      for (let j = 0; j < 9; j++) {
        const t = j * 2.4 + r() * 0.32,
          dx = Math.cos(t),
          dz = Math.sin(t)
        const w = 0.035 + r() * 0.065,
          spread = h * r() * 0.9
        b.triangle(
          'matte',
          choose(ochre, r),
          [u - dx * w, y - 0.1, v - dz * w],
          [u + dx * w, y - 0.1, v + dz * w],
          [u - dz * spread + 0.1, y + h * (0.6 + r() * 0.5), v + dx * spread],
        )
      }
    }
    if (r() < 0.036) {
      for (let i = 0; i < 6; i++) {
        const u = a + r() * 1.6 - 0.8,
          v = c + r() - 0.5
        b.solid(
          'crown',
          choose([0x876351, 0x926954, 0xa8876c], r),
          u,
          b.at(u, v) - 0.04,
          v,
          0.45 + r(),
          0.35 + r() * 0.51,
          0.5 + r() * 0.45,
          0.5 + r() * 0.25,
        )
      }
    }
  }
}

const steel = 0x777b76,
  rail = 0xb4b4a9,
  dark = 0x444b4b

function microwave(b: Batch) {
  // The two landings and the four legs are rotated relative to the equipment hall.
  const w = new Wall(b, -1355.1, 5277.1, -1349, 5272.7)
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
  for (const [i, [u, v]] of corners.entries()) {
    const [a, c] = corners[(i + 1) % 4]
    const at = (k: number, y: number, span: number) =>
      w.pt((u + (a - u) * k) * span, y, (v + (c - v) * k) * span)
    b.rod(steel, at(0, 135, 3.36), at(0, 155, 3.36), 0.44)
    for (const y of [141.2, 145.9, 150.6]) {
      b.rod(dark, at(0, y, 3.36), at(1, y + 4.5, 3.36), 0.16)
      b.rod(dark, at(1, y, 3.36), at(0, y + 4.5, 3.36), 0.16)
    }
    for (const [y, span] of [
      [150.6, 4.4],
      [155.05, 3.8],
    ]) {
      if (!i) w.ledge(steel, 0, y - 0.12, span * 2, 0.24, span * 2)
      for (let j = 0; j < 6; j++) b.rod(rail, at(j / 6, y, span), at(j / 6, y + 1.12, span), 0.055)
      for (const h of [0.55, 1.12]) b.rod(rail, at(0, y + h, span), at(1, y + h, span), 0.062)
      b.rod(dark, at(0, y - 0.3, span), at(1, y - 0.3, span), 0.19)
      // Short cylindrical radomes mounted outside each deck.
      for (const f of i === 0 || i === 2 ? [0.27, 0.73] : [0.44]) {
        const h = y + (f === 0.27 ? 1.46 : 1.04),
          size = f === 0.27 ? 1.88 : 1.3
        b.rod(steel, at(f, y - 0.2, span), at(f, h, span), 0.16)
        b.rod(0x939590, at(f, h, span + 0.01), at(f, h, span + 0.59), size, 'matte', 'wheel')
        b.rod(0xe4e0ce, at(f, h, span + 0.59), at(f, h, span + 0.63), size * 0.94, 'matte', 'wheel')
      }
    }
    const top = i === 0 ? 159.74 : 157.8
    b.rod(dark, at(0, 154, 3.8), at(0, top, 3.8), 0.09)
    b.rod(rail, at(0, 155.4, 3.8), at(0, 157.4, 3.8), 0.26)
  }
}

function enclosure(b: Batch) {
  for (const [i, p] of bernalFence.entries()) {
    const side = new Wall(b, ...p, ...bernalFence[(i + 1) % bernalFence.length])
    const n = Math.ceil(side.len / 2.8)
    const point = (j: number, h: number): V => {
      const [x, , z] = side.pt((j * side.len) / n, 0)
      return [x, b.at(x, z) + h, z]
    }
    for (let j = 0; j < n; j++) {
      b.rod(steel, point(j, -0.25), point(j, 2.45), 0.085)
      b.rod(steel, point(j, 2.25), point(j + 1, 2.25), 0.068)
      b.rod(dark, point(j, 0.1), point(j + 1, 0.1), 0.06)
      b.quad(
        'chainLink',
        0xffffff,
        point(j, 0),
        point(j + 1, 0),
        point(j + 1, 2.25),
        point(j, 2.25),
        [0, 0, 19, 16],
      )
    }
  }
}

export function buildBernal(scene: T.Scene, t: Elevation, finish: Finish, player: Walker) {
  const b = new Batch(t, finish)
  const w = new Wall(b, -1393.87, 5263.29, -1359.93, 5266.07)
  w.ledge(0xb0a493, 17, 139.1, 34, 10.4, 26, 13)
  w.ledge(0x77736d, 17, 144.42, 34.4, 0.31, 26.4, 13)
  for (const v of [0, 26]) w.ledge(0xc5bbaa, 17, 144.69, 34.4, 0.28, 0.25, v)
  for (const u of [0, 34]) w.ledge(0xc5bbaa, u, 144.69, 0.25, 0.28, 26, 13)
  for (const u of [3.6, 11, 23, 27, 31]) {
    w.ledge(dark, u, 140.1, 2.85, 3.8, 0.15, 26.06)
    for (let j = 0; j < 11; j++) w.ledge(steel, u, 138.55 + j * 0.31, 2.6, 0.19, 0.12, 26.18)
  }
  w.ledge(0x999087, 8, 141, 10, 5.8, 2, 26.8)
  w.ledge(0x77736d, 8, 144, 10.3, 0.26, 2.4, 26.8)
  microwave(b)
  enclosure(b)
  player.wall(bernalFence, 120, 155)
  // Leave space on either shoulder for the pedestrian and bicycle bypass.
  for (const [x, z, a, c] of [
    [-1460, 5378.4, -1461, 5371],
    [-1129, 5273.3, -1133, 5266],
  ]) {
    const gate = new Wall(b, x, z, a, c)
    for (const u of [-2.6, 2.6]) {
      const [a, , c] = gate.pt(u, 0)
      b.post(0xf4c45b, a, t.at(a, c) - 0.2, c, 1.4, 0.17)
    }
    for (let i = 0; i < 11; i++) {
      const u = (i - 5) * 0.47
      const [a, , c] = gate.pt(u, 0)
      gate.ledge(i % 2 ? 0xe2d8b7 : 0xb45e35, u, t.at(a, c) + 1, 0.48, 0.14, 0.13)
    }
    player.box(x, t.at(x, z) + 0.6, z, 5.4, 1.3, 0.17, gate.yaw)
  }
  b.build(scene)
}
