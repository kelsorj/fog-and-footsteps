// Coordinates in the original Nob Hill district, elevations in metres.
import { Batch, Wall, type Building, type V } from './geometry'
import { shell } from './houseDetails'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

export function parkHouse(b: Batch, world: Walker, lot: Building) {
  if (lot.id !== '0163816' || lot.p.length !== 8 || lot.p[0][0] !== -268.01) return false
  const p = lot.p,
    x = -270.43,
    z = -46.07
  const parts = recordProfile(lot, [])
  shell(b, parts, p, 88.15, 92.98, 0xb4be8e)
  world.wall(p, 88.15, 92.98)
  const rim: V[] = p.map(([a, c]) => [x + 1.11 * (a - x), 92.96, z + 1.14 * (c - z)])
  const ridge = (i: number): V => [x + (p[i][0] > x ? 1.33 : -1.33), 93.76, z]
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length
    const w = new Wall(b, ...p[i], ...p[j])
    w.ledge(0x35422e, 0, 91.67, 0.23, 2.81, 0.19, 0.06)
    w.ledge(0x344333, w.len / 2, 92.78, w.len, 0.28, 0.16, 0.04)
    if (w.len > 3) {
      for (const u of [w.len * 0.27, w.len * 0.73]) {
        w.face('flat', 0x34382d, u - 0.61, 92.04, 1.22, 0.48, 0.06)
        for (let k = 0; k < 4; k++) w.ledge(0x606850, u, 92.1 + k * 0.1, 1.23, 0.04, 0.09, 0.093)
      }
    }
    const a = rim[i],
      c = rim[j],
      e = ridge(i),
      f = ridge(j)
    b.rod(0x45362a, a, c, 0.17, 'matte', 'box')
    b.triangle('flat', 0x984d37, a, c, e)
    if (e[0] !== f[0]) b.triangle('flat', 0x984d37, e, c, f)
    const at = (v: V, u: V, t: number): V => [v[0] + (u[0] - v[0]) * t, v[1], v[2] + (u[2] - v[2]) * t]
    const n = Math.ceil(w.len / 0.26)
    for (let k = 0; k < n; k++)
      b.rod(k % 2 ? 0xbc6748 : 0xc27d57, at(a, c, k / n), at(e, f, k / n), k === 0 ? 0.132 : 0.078)
  }
  b.rod(0xb96547, ridge(0), ridge(4), 0.19)
  // Narrow timber divisions visible from Taylor. The hedge obscures the
  // lower wall and door, so do not add an inferred public entrance.
  parts[0].top = 93.76
  return true
}

function hedge(w: Wall, world: Walker) {
  const n = Math.ceil(w.len / 1.36)
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * w.len) / n
    const [x, , z] = w.pt(u, 0)
    const y = w.b.at(x, z)
    w.ledge(0x394624, u, y + 0.84, w.len / n + 0.01, 1.26, 1.05, 0.02)
    w.face('leaves', i % 2 ? 0x52672d : 0x526a37, u - 1, y + 0.12, 2, 1.47, 0.56)
    w.face('leaves', 0x4b602a, u - 1, y + 0.18, 2, 1.44, -0.52)
  }
  world.box(...w.pt(w.len / 2, 90.73), w.len, 1.7, 0.97, w.yaw)
}

export function parkEdges(b: Batch, world: Walker) {
  steps(new Wall(b, -285, -54, -279.6, -54), world, 89.01, 90.32, 11)
  steps(new Wall(b, -258, -13.46, -258, -19.2), world, 88.82, 90.36, 13)
  steps(new Wall(b, -258, -97.47, -258, -92.41), world, 89.17, 90.32, 10, true)
  for (const s of [-1, 1]) {
    lowWall(new Wall(b, -285, -54 + s * 2.38, -285, -54 + s * 26), world)
    lowWall(new Wall(b, -258 + s * 2.38, -13.46, -258 + s * 20, -13.46), world)
    lowWall(new Wall(b, -258 + s * 2.38, -97.47, -258 + s * 20, -97.47), world)
    hedge(new Wall(b, -258 + s * 2.68, -92, -258 + s * 19, -92), world)
  }
  hedge(new Wall(b, -278, -52, -278, -34), world)
  hedge(new Wall(b, -278, -72, -278, -57), world)
  hedge(new Wall(b, -277, -20, -261, -20), world)
  hedge(new Wall(b, -255, -20, -239, -20), world)
}

const iron = 0x272e29,
  coping = 0xcac6b8
// Sequence of risers fitted to the public approach, with sloped cheeks.
// Each run starts at the sidewalk and ends on the garden level.
function steps(w: Wall, world: Walker, first: number, last: number, count: number, gated = false) {
  const run = w.len / count,
    half = 2.01,
    rise = (last - first) / (count - 1)
  const z = (s: number) => s * (half + 0.19)
  const b = w.b
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * run
    // Clear the crown of the underlying triangular pavement near mid-flight.
    const y = first + i * rise + 0.14 * Math.sin((i * Math.PI) / (count - 1))
    w.ledge(0xa29f95, u, y - 0.51, run, 1.02, half * 2)
    w.ledge(coping, u - run / 2 + 0.02, y - 0.028, 0.062, 0.06, half * 2)
    world.box(...w.pt(u, y - 0.51), run, 1.02, half * 2, w.yaw)
    for (const s of [-1, 1]) {
      w.ledge(0x86867e, u, y - 0.33, run, 1.33, 0.35, z(s))
      world.box(...w.pt(u, y - 0.28, z(s)), run, 1.49, 0.35, w.yaw)
      if (i > 0 && i < count - 1) {
        for (let j = 0; j < 2; j++) {
          const offset = s * (half + 0.75 + j * 0.67)
          b.solid('crown', 0x385526, ...w.pt(u, y + 0.07, offset), 0.95, 0.72, 0.86)
          if ((i + j) % 3 !== 0) w.face('leaves', j ? 0xf99791 : 0xe55b65, u - 0.32, y + 0.21, 0.59, 0.47, offset)
        }
      }
    }
    if (i === 0 || i === count - 1 || i % 4 === 0) b.post(iron, ...w.pt(u, y - 0.04), 0.94, 0.052)
  }
  for (const s of [-1, 1]) {
    b.rod(coping, w.pt(0, first + 0.33, z(s)), w.pt(w.len, last + 0.33, z(s)), 0.39, 'matte', 'box')
    if (gated) {
      const edge = w.len + 0.28,
        at = half * s
      b.post(iron, ...w.pt(edge, last - 0.18, at), 1.72, 0.097)
      for (const y of [0.21, 1.14]) b.rod(iron, w.pt(edge, last + y, at), w.pt(edge, last + y, at - s * 1.04), 0.064)
      for (let i = 1; i < 8; i++) b.post(iron, ...w.pt(edge, last + 0.18, at - i * s * 0.135), 1.09, 0.037)
      world.box(...w.pt(edge, last + 0.57, at - s * 0.52), 0.12, 1.32, 1.04, w.yaw)
    }
  }
  const middle = w.pt(w.len / 2, (first + last) / 2 + 1.03)
  b.rod(iron, w.pt(run / 2, first + 0.89), middle, 0.067)
  b.rod(iron, middle, w.pt(w.len - run / 2, last + 0.89), 0.067)
  world.box(...w.pt(w.len / 2, (first + last) / 2), w.len, 2.16, 0.06, w.yaw)
}

function lowWall(w: Wall, world: Walker) {
  const n = Math.ceil(w.len / 1.9)
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * w.len) / n
    const [x, , z] = w.pt(u, 0)
    const floor = w.b.at(x, z)
    w.ledge(0x777366, u, floor + 0.18, w.len / n, 0.87, 0.45)
    w.ledge(coping, u, floor + 0.62, w.len / n, 0.1, 0.55)
    world.box(...w.pt(u, floor + 0.21), w.len / n, 0.92, 0.51, w.yaw)
  }
}
