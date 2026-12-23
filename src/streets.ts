import type { Mark } from './streetDetail'
import { signalPhase } from './carFlow'
import { cover, panel } from './photos'
import { Batch, Wall, white, type Point, type V } from './geometry'
import { sign } from './materials'
import type { Walker } from './physics'

const iron = 0x3a4442,
  dark = 0x242728,
  gold = 0xe9a623,
  paint = 0xe1dfcf
export function stripe(
  b: Batch,
  vertical: boolean,
  start: number,
  end: number,
  offset: number,
  width: number,
  color: number,
  lift = 0.019,
  key = 'mark',
) {
  const at = (u: number, v: number): V => {
    const x = vertical ? v : u,
      z = vertical ? u : v
    return [x, b.at(x, z) + lift, z]
  }
  const point = (u: number, s: number) => at(u, offset + (s * width) / 2)
  for (let i = start; i < end; i += 1) {
    const j = Math.min(end, i + 1)
    b.quad(key, color, point(i, -1), point(i, 1), point(j, 1), point(j, -1))
  }
}
export function shadow(b: Batch, x: number, z: number, w: number, d: number, dy = 0.03) {
  const corners: V[] = (
    [
      [x - w / 2, z - d / 2],
      [x - w / 2, z + d / 2],
      [x + w / 2, z + d / 2],
      [x + w / 2, z - d / 2],
    ] as Point[]
  ).map(([a, c]) => [a, b.at(a, c) + dy, c])
  b.quad('shadow', white, corners[0], corners[1], corners[2], corners[3])
}

function lamp(b: Batch, x: number, z: number, y: number, side: number) {
  // A terrain-following warm pool uses no per-light shadows.
  const pool = (u: number, v: number): V => {
    const a = x + u,
      c = z + side * (2.62 + v)
    return [a, b.at(a, c) + 0.051, c]
  }
  b.quad('lampPool', white, pool(-5, -4), pool(-5, 4), pool(5, 4), pool(5, -4))
  b.post(iron, x, y, z, 7.3, 0.132, 'metal')
  b.solid('cone', iron, x, y + 0.6, z, 0.39, 1.2, 0.39)
  for (const dy of [0.05, 0.3, 1.05, 5.6, 6.95, 7.18]) b.post(iron, x, y + dy, z, 0.092, 0.245, 'metal')
  b.rod(iron, [x, y + 6.35, z], [x, y + 7.32, z + side * 1.1], 0.085)
  b.rod(iron, [x, y + 7.26, z], [x, y + 7.45, z + side * 2.12], 0.13)
  b.solid('ball', iron, x, y + 7.44, z + side * 2.12, 0.52, 0.35, 0.85)
  b.solid('ball', 0xffedc6, x, y + 7.33, z + side * 2.12, 0.49, 0.25, 0.8, 0, 'unlit')
}
function streetSign(b: Batch, x: number, y: number, z: number, axis: number, label: string) {
  const s = axis === 1 ? 1 : 0
  b.box(0x41423e, x, y, z, s ? 0.055 : 1.85, 0.46, s ? 1.85 : 0.055)
  const w = new Wall(b, x - (1 - s) * 0.92, z - s * 0.92, x + (1 - s) * 0.92, z + s * 0.92)
  const back = new Wall(b, x + (1 - s) * 0.92, z + s * 0.92, x - (1 - s) * 0.92, z - s * 0.92)
  for (const wall of [w, back])
    wall.face(
      'label',
      white,
      0,
      y - 0.22,
      1.84,
      0.44,
      0.035,
      sign(label, '#f9f7e9', '#18222a', 'bold 89px Arial'),
    )
}
export type SignalHead = { x: number; y: number; z: number; phase: number }

function signal(
  b: Batch,
  world: Walker,
  x: number,
  z: number,
  name: string,
  side: number,
  phase: number,
  heads: SignalHead[],
) {
  const y = b.at(x, z) + 0.15
  b.post(iron, x, y, z, 5.75, 0.145, 'metal')
  b.post(iron, x, y, z, 0.55, 0.29)
  world.box(x, y + 2.75, z, 0.24, 5.5, 0.24)
  streetSign(b, x, y + 5.55, z, 0, z < -50 ? 'Sacramento' : z > 50 ? 'Pine' : 'California')
  streetSign(b, x, y + 5.04, z, 1, name)
  for (const s of [-1, 1]) {
    b.box(0x252926, x + s * 0.21, y + 3.86, z, 0.39, 1.37, 0.52)
    heads.push({ x: x + s * 0.55, y: y + 3.85, z, phase })
    for (let j = 0; j < 3; j++) {
      const h = y + 4.29 - j * 0.44
      b.rod(dark, [x + s * 0.38, h, z], [x + s * 0.53, h, z], 0.384)
      b.rod(0x211d19, [x + s * 0.52, h, z], [x + s * 0.54, h, z], 0.296)
      b.box(dark, x + s * 0.56, h + 0.18, z, 0.32, 0.04, 0.38)
    }
  }
  b.box(dark, x, y + 2.46, z + side * 0.18, 0.46, 0.5, 0.48)
  b.box(0xf0c991, x, y + 2.46, z + side * 0.432, 0.25, 0.28, 0.025, 0, 'unlit')
}

// The district uses 3D paint instead of the streamed road texture. Use
// the same surveyed endpoints on Taylor, including the split north walk.
export function taylorMarkings(b: Batch, marks: readonly Mark[], z: number) {
  const bands = marks.filter(([x, a, u, v, style]) =>
    !style && Math.abs((x + u) / 2 + 293.2) < 15 && Math.abs((a + v) / 2 - z) < 15
  )
  if (bands.length < 4) return false
  for (const [x, a, u, v] of bands) {
    const length = Math.hypot(u - x, v - a)
    const dx = (u - x) / length, dz = (v - a) / length
    const at = (distance: number, offset: number): V => {
      const px = x + dx * distance - dz * offset
      const pz = a + dz * distance + dx * offset
      return [px, b.at(px, pz) + 0.056, pz]
    }
    const count = Math.max(2, Math.round(length / 1.32))
    for (let i = 0; i < count; i++) {
      const center = ((i + 0.5) * length) / count
      for (const d of [-1.5, -0.5, 0.5]) {
        b.quad('mark', z === 0 ? 0xeabb56 : paint,
          at(center - 0.265, d), at(center - 0.265, d + 1),
          at(center + 0.265, d + 1), at(center + 0.265, d))
      }
    }
  }
  return true
}

function crossing(
  b: Batch,
  world: Walker,
  x: number,
  z: number,
  name: string,
  width: number,
  dep: number,
  heads: SignalHead[],
  marks: readonly Mark[],
) {
  const mapped = name === 'Taylor' && (z === 0 || z === 107) && taylorMarkings(b, marks, z)
  for (const s of [-1, 1]) {
    const hx = x + s * (width + 3.9),
      hz = z + s * (dep + 3.9)
    if (!mapped) {
      for (const f of [-1, 1]) {
        stripe(b, false, hx + f * 1.52 - 0.08, hx + f * 1.52 + 0.08, z, dep * 2 + 0.3, paint, 0.052)
        stripe(b, true, hz + f * 1.52 - 0.08, hz + f * 1.52 + 0.08, x, width * 2 + 0.3, paint, 0.053)
      }
      for (let v = -width + 0.4; v <= width - 0.25; v += 1.12)
        stripe(b, true, hz - 1.35, hz + 1.35, x + v, 0.5, paint, 0.057)
      for (let v = -dep + 0.44; v <= dep - 0.15; v += 1.15)
        stripe(b, false, hx - 1.35, hx + 1.35, z + v, 0.51, paint, 0.057)
    }
    // Stop bars follow the outer edge of the actual walk. The west Taylor
    // crossing on California is offset several metres from the east one.
    const walk = mapped
      ? marks.find(([a, c, u, v]) => c * 0.5 + v * 0.5 > z - 1 && c * 0.5 + v * 0.5 < z + 1 &&
          (a - x) * s > 4 && (a - x) * s < 15 && Math.abs(v - c) > 7 && Math.abs(a - u) < 1)
      : undefined
    const bar = (walk ? (walk[0] + walk[2]) / 2 : hx) + s * 2.6
    stripe(b, false, bar - 0.2, bar + 0.2, z - (s * dep) / 2, dep - 0.4, paint, 0.063)
    for (const t of [-1, 1]) {
      const a = x + s * (width + 1.92),
        c = z + t * (dep + 1.94)
      if (z === 0 || s === t) signal(b, world, a, c, name, -t, signalPhase(x, z), heads)
      if (z === 0) stripe(b, false, x + s * width - 3, x + s * width + 3, z + t * (dep + 4), 0.12, paint)
    }
  }
}

function booth(b: Batch, world: Walker) {
  // Wooden cable car signal tower at the Powell crossing.
  const x = -14.52,
    z = 8.06,
    y = b.at(x, z)
  const green = 0x234539,
    cream = 0xe7cd9d
  world.box(x, y + 1.9, z, 2.34, 3.8, 2.14)
  b.box(green, x, y + 1.2, z, 2.32, 2.4, 2.09)
  b.box(cream, x, y + 2.93, z, 2.23, 1.51, 2)
  for (const s of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      b.box(0x21323a, x + j * 0.69, y + 2.97, z + s * 1.019, 0.57, 1.07, 0.04, 0, 'paint')
      b.box(0x21323a, x + s * 1.129, y + 2.97, z + j * 0.63, 0.04, 1.07, 0.54, 0, 'paint')
    }
    for (const t of [-1, 1]) b.box(cream, x + s * 1.11, y + 1.85, z + t * 1.02, 0.14, 3.7, 0.14)
  }
  const front = new Wall(b, x + 1.11, z - 1.075, x - 1.11, z - 1.075)
  panel(front, 'tower', 0, y + 0.04, front.len, 3.6, [
    [113, 344],
    [241, 344],
    [238, 135],
    [113, 135],
  ])
  for (const dy of [0.18, 1.9, 3.62]) b.box(cream, x, y + dy, z, 2.51, 0.13, 2.28)
  b.box(green, x, y + 3.79, z, 2.92, 0.24, 2.65)
  b.solid('spire', 0x88857d, x, y + 4.64, z, 3.87, 1.76, 3.82, Math.PI / 8)
  b.post(0xaf9064, x, y + 5.51, z, 0.19, 0.12)
}

export function streets(b: Batch, world: Walker, marks: readonly Mark[]) {
  const heads: SignalHead[] = []
  const xs: [number, string, number][] = [
    [0, 'Powell', 6.45],
    [-146.77, 'Mason', 6.12],
    [-293.28, 'Taylor', 5.86],
  ]
  for (const [x, name, w] of xs) {
    for (const [lo, hi] of [
      [-160, -117],
      [-92, -15],
      [15, 95],
      [119, 160],
    ]) {
      for (const s of [-1, 1]) stripe(b, true, lo, hi, x + s * 0.12, 0.092, gold, 0.022)
    }
    for (const z of [-104, 0, 107])
      crossing(b, world, x, z, name, w, z === 0 ? 9.15 : z === 107 ? 6.2 : 4.65, heads, marks)
  }
  for (const z of [0, -104, 107]) {
    for (const [lo, hi] of [
      [-399, -306],
      [-280, -160],
      [-133, -13],
      [13, 79],
    ]) {
      for (const s of [-1, 1]) {
        stripe(b, false, lo, hi, z + s * 0.116, 0.115, gold, 0.022)
        if (z === 0)
          for (let v = lo; v < hi - 2; v += 8.9) stripe(b, false, v, v + 2.8, s * 3.58, 0.106, paint)
      }
    }
  }
  for (const s of [-1, 1]) {
    for (const x of [-368, -332, -271, -241, -203, -166, -125, -94, -62, -32, 20, 56]) {
      // The south curb here fronts the Masonic stair and public garage.
      if (s > 0 && (x === -368 || x === -332)) continue
      const z = s * (x > 0 && s < 0 ? 9.55 : 10.1)
      lamp(b, x, z, b.at(x, z) + 0.15, -s)
      world.box(x, b.at(x, z) + 3, z, 0.23, 6, 0.23)
      if (x % 2 === 0) {
        const base = b.at(x + 3, z) + 0.15
        b.post(iron, x + 3, base, z, 2.8, 0.062)
        const w = new Wall(b, x + 2.72, z, x + 3.28, z)
        w.face('label', white, 0, base + 2.25, 0.56, 0.47, 0.04, sign('P', '#f4f2e5', '#28613b'))
      }
    }
  }
  // Overhead utility wires on Powell.
  for (let z = -145; z < 130; z += 28) {
    const y = b.at(0, z) + 6.5
    b.rod(dark, [-8, y, z], [8, y, z], 0.025)
    for (const s of [-1, 1]) b.rod(dark, [s * 1.72, y, z], [s * 1.72, b.at(0, z + 28) + 6.5, z + 28], 0.028)
  }
  booth(b, world)
  for (const x of [5.7, -60, -140, -228, -287]) cover(b, 'cistern', x, 5.45)
  for (const x of [36, -7, -99, -153, -196, -305]) cover(b, 'bell', x, -4.93)
  return heads
}
