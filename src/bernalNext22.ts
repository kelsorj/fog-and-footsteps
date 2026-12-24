// East Bradford from Powhattan to the pale blue house. t increases
// downhill along Bradford and q increases into the lots. All roof
// elevations are in metres from the 2023 USGS survey.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { point, panel, shell, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const sites = {
  '0098876': [-894.61, 5566.14, 10],
  '0110300': [-900.82, 5600.47, 7],
  '0117283': [-912.73, 5589.96, 5],
  '0128404': [-902.04, 5581.58, 16],
  '0145270': [-901.1, 5581.79, 4],
} as const
const milk = 0xf3efe6,
  iron = 0x373638
type Job = { m: Wall; item: Building; base: number; parts: Part[]; near: boolean; access?: Access }
function strip(m: Wall, q: number) {
  return panel(m, 0, m.len, -q)
}
function block(j: Job, c: number, l: number, r: number, q: number, d: number, y: number, top: number) {
  const t = (l + r) / 2,
    v = -(q + d) / 2
  j.m.ledge(c, t, (y + top) / 2, r - l, top - y, d - q, v)
  j.parts.push(volume(j.m, t, v, r - l, d - q, y, top))
}
// Retain the city ring at the back. Only the street end is replaced.
function house(j: Job, c: number, h: number, front: Point[], tail: Point[]) {
  shell(j.m.b, j.parts, [...front.map(([t, q]) => point(j.m, t, -q)), ...tail], j.base, h, c)
}
function pane(f: Wall, t: number, y: number, w: number, h: number, c: number, n = 1, sash = false, pattern = 47) {
  const x = t - w / 2,
    [u, v, r] = cell(pattern)
  f.face('flat', c, x, y, w, h, 0.025)
  f.face('glass', 0xd9e2e9, x + 0.067, y + 0.066, w - 0.134, h - 0.132, 0.037, [
    u + 0.014,
    v + 0.012,
    r - 0.014,
    v + 0.084,
  ])
  for (let i = 1; i < n; i++) f.face('flat', c, x + (w * i) / n - 0.023, y, 0.046, h, 0.05)
  if (sash) f.face('flat', c, x, y + h * 0.5, w, 0.042, 0.051)
  f.ledge(c, t, y - 0.015, w + 0.091, 0.066, 0.118, 0.054)
}
function siding(f: Wall, l: number, r: number, y: number, h: number, c: number, step = 0.174) {
  for (let v = y + step; v < h; v += step) f.face('flat', c, l, v, r - l, 0.012, 0.012)
}
function door(f: Wall, t: number, y: number, c: number, edge: number = milk) {
  f.face('flat', edge, t - 0.597, y - 0.12, 1.194, 2.453, 0.023)
  f.face('flat', iron, t - 0.529, y - 0.092, 1.058, 2.339, 0.041)
  f.face('flat', c, t - 0.491, y - 0.084, 0.982, 2.284, 0.058)
  f.ledge(0x977447, t + 0.377, y + 0.996, 0.066, 0.119, 0.067, 0.083)
}
function garage(f: Wall, t: number, y: number, w: number, c: number, trim: number, rows = 1, cols = 1, high = 2.29) {
  const l = t - w / 2
  f.face('flat', iron, l - 0.102, y - 0.328, w + 0.204, high + 0.422, 0.021)
  f.face('flat', trim, l - 0.029, y - 0.282, w + 0.058, high + 0.334, 0.037)
  f.face('flat', c, l, y - 0.264, w, high + 0.264, 0.046)
  if (rows > 1 || cols > 1) {
    for (let a = 0; a < rows; a++)
      for (let b = 0; b < cols; b++) {
        const x = l + (b * w) / cols,
          v = y + (a * high) / rows
        f.face('flat', trim, x, v, w / cols, high / rows, 0.052)
        f.face('flat', c, x + 0.057, v + 0.061, w / cols - 0.114, high / rows - 0.122, 0.065)
      }
  }
}
function grille(f: Wall, t: number, y: number, w: number, c: number, near: boolean) {
  for (const v of [0.075, 0.936]) f.ledge(c, t, y + v, w, 0.045, 0.05, 0.052)
  const n = near ? Math.ceil(w / 0.158) : 4
  for (let i = 0; i <= n; i++) f.ledge(c, t - w / 2 + (w * i) / n, y + 0.487, 0.026, 0.943, 0.033, 0.052)
}
function landing(j: Job, l: number, r: number, q: number, d: number, y: number, c: number) {
  j.m.ledge(c, (l + r) / 2, y - 0.091, r - l, 0.182, d - q, -(q + d) / 2)
  if (j.access) {
    const [x, z] = point(j.m, (l + r) / 2, -(q + d) / 2)
    j.access.colliders.push(j.access.walker.box(x, y - 0.091, z, r - l, 0.182, d - q, j.m.yaw))
  }
}
function steps(
  j: Job,
  t: number,
  w: number,
  q: number,
  run: number,
  y: number,
  c: number,
  trim?: number,
  foot?: number,
) {
  const f = panel(j.m, t - w / 2, t + w / 2, -q)
  const floor = foot ?? Math.min(...[0, w].map((x) => f.b.at(...point(f, x, run)))) - 0.035
  portalSteps(f, y, run, j.near, j.access, [], c, floor)
  if (trim !== undefined)
    for (const x of [0, w]) {
      f.b.rod(trim, f.pt(x, y + 0.931), f.pt(x, floor + 1.007, run), 0.075)
      const n = j.near ? Math.ceil(run / 0.213) : 3
      for (let k = 0; k <= n; k++)
        f.b.post(trim, ...f.pt(x, y - ((y - floor) * k) / n, (run * k) / n), 1, k === 0 || k === n ? 0.092 : 0.04)
    }
}
// Raise local paving where the base terrain is below a driveway.
// Taper the side shoulders to grade, keeping the walking mesh continuous.
function apron(j: Job, t: number, w: number, q: number, y: number, c = 0xb8aea1, start = 5.413) {
  const { m, access } = j
  const xs = [t - w / 2, t - w * 0.31, t, t + w * 0.31, t + w / 2]
  const qs = [start, start + (q - start) * 0.36, start + (q - start) * 0.65, q - 0.52, q + 0.146]
  const verts = qs.flatMap((d, k) =>
    xs.map((x, i) => {
      const lo = m.b.at(...point(m, x, -d)) + 0.024
      const goal = lo + (y - lo) * [0, 0.35, 0.77, 1, 1][k]
      return m.pt(x, i === 0 || i === 4 ? lo : Math.max(lo, goal), -d)
    }),
  )
  const idx: number[] = []
  for (let i = 0; i < 4; i++)
    for (let a = 0; a < 4; a++) {
      const n = i * 5 + a
      for (const [l, r, v] of [
        [n, n + 1, n + 6],
        [n, n + 6, n + 5],
      ]) {
        idx.push(l, r, v)
        m.b.triangle('flat', c, verts[l], verts[r], verts[v])
      }
    }
  if (access) {
    const mesh = new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(verts.flat(), 3))
      .setIndex(idx)
    access.colliders.push(access.walker.ground(new Mesh(mesh, [])))
    mesh.dispose()
  }
}
// The three faces of a projecting window each have their own glass plane.
function bay(
  j: Job,
  t: number,
  w: number,
  q: number,
  y: number,
  h: number,
  c: number,
  trim: number,
  wy: number,
  wh: number,
  shingles = false,
) {
  const { m, parts } = j,
    l = t - w / 2,
    r = t + w / 2
  const p = [point(m, l, -q), point(m, l + w * 0.235, 0.573 - q), point(m, r - w * 0.235, 0.573 - q), point(m, r, -q)]
  shell(m.b, parts, p, y, y + h, c)
  roof(m.b, p, y, c)
  for (let k = 0; k < 3; k++) {
    const f = new Wall(m.b, ...p[k], ...p[k + 1])
    pane(f, f.len / 2, wy, f.len - 0.124, wh, trim, k === 1 && shingles ? 3 : 1, !shingles)
    for (const z of [y + 0.066, y + h - 0.072]) f.ledge(trim, f.len / 2, z, f.len + 0.083, 0.134, 0.136, 0.065)
    if (j.near && shingles) siding(f, 0, f.len, y + 0.075, y + h - 0.013, 0x777975, 0.154)
    else if (!shingles) {
      f.face('flat', trim, 0.058, y + 0.18, f.len - 0.116, wy - y - 0.22, 0.013)
      f.face('flat', c, 0.16, y + 0.28, f.len - 0.32, wy - y - 0.42, 0.024)
    }
  }
}
function planting(j: Job, t: number, q: number, h: number, w: number, d = 0.614) {
  const { m } = j,
    ground = m.b.at(...point(m, t, -q))
  block(j, 0x8f8170, t - w / 2, t + w / 2, q - d / 2, q + d / 2, ground - 0.416, ground + 0.398)
  for (const sign of [-1, 1])
    m.b.solid(
      'crown',
      sign < 0 ? 0x415530 : 0x526439,
      ...m.pt(t + sign * w * 0.147, ground + 0.318 + h * 0.421, -q),
      w * 0.853,
      h,
      d * 1.371,
    )
}
function pitched(
  j: Job,
  l: number,
  mid: number,
  r: number,
  q: number,
  d: number,
  eave: number,
  high: number,
  c: number,
  trim: number,
) {
  const m = j.m
  const peak = m.pt(mid, high, -q),
    far = m.pt(mid, high, -d)
  m.b.triangle('flat', c, m.pt(l, eave, -q), m.pt(r, eave, -q), peak)
  m.b.triangle('flat', c, m.pt(r, eave, -d), m.pt(l, eave, -d), far)
  for (const t of [l, r]) {
    m.b.quad('flat', 0x625b54, m.pt(t, eave, -q), peak, far, m.pt(t, eave, -d))
    m.b.rod(trim, m.pt(t, eave, -q), peak, 0.146)
    const span = (t - mid) / 7
    for (let i = 0; i < 7; i++)
      j.parts.push(
        volume(m, mid + span * (i + 0.5), -(d + q) / 2, Math.abs(span), d - q, eave, high - ((high - eave) * i) / 7),
      )
  }
  m.ledge(trim, (l + r) / 2, eave, r - l + 0.127, 0.155, 0.201, -q)
}
// Hip roofs taper by the same fraction on all four sides. The raised
// profile stays inside the eaves on each successive collision layer.
function hip(
  j: Job,
  l: number,
  r: number,
  q: number,
  d: number,
  lo: number,
  hi: number,
  c: number,
  x1: number,
  x2: number,
  z1: number,
  z2: number,
) {
  const m = j.m
  const edge = [m.pt(l, lo, -q), m.pt(r, lo, -q), m.pt(r, lo, -d), m.pt(l, lo, -d)]
  const top = [m.pt(x1, hi, -z1), m.pt(x2, hi, -z1), m.pt(x2, hi, -z2), m.pt(x1, hi, -z2)]
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4
    m.b.quad('flat', c, edge[i], edge[n], top[n], top[i])
    m.b.rod(c, edge[i], edge[n], 0.132)
  }
  m.b.quad('flat', c, top[0], top[1], top[2], top[3])
  for (let i = 0; i < 6; i++) {
    const f = i / 6,
      a = l + f * (x1 - l),
      b = r + f * (x2 - r),
      g = q + f * (z1 - q),
      h = d + f * (z2 - d)
    j.parts.push(volume(m, (a + b) / 2, -(g + h) / 2, b - a, h - g, lo, lo + ((hi - lo) * (i + 1)) / 6))
  }
}
function stair(j: Job, t: number, q: number, y: number, run: number, c: number, trim: number) {
  landing(j, t - 0.644, t + 0.644, q - 0.83, q + 0.04, y, c)
  steps(j, t, 1.288, q - 0.83, run, y, c, trim)
}
function corner(j: Job) {
  const { m, item, near } = j,
    ink = 0x353d46,
    edge = 0x202832,
    q = 6.686,
    f = strip(m, q)
  // The source plan includes part of the sidewalk. The projecting window
  // and pediment stop above it. Keep the ground-level garage further in.
  house(
    j,
    ink,
    56.38,
    [
      [9.035, 7.712],
      [12.659, 7.712],
      [12.659, q],
      [17.414, q],
    ],
    item.p.slice(7).concat(item.p.slice(0, 3)),
  )
  hip(j, 9.025, 17.401, 6.61, 16.036, 56.38, 58.19, 0x393b41, 12.9, 13.7, 10.52, 13.09)
  const g = strip(m, 7.712)
  if (near) {
    siding(f, 12.659, 17.414, 49.317, 56.376, edge)
    siding(g, 9.04, 12.659, 50.276, 56.376, edge)
  }
  garage(f, 14.938, 49.821, 2.955, ink, edge)
  f.face('flat', 0xa5bbc0, 13.831, 51.172, 2.214, 0.447, 0.073)
  apron(j, 14.938, 3.28, q, 49.821, 0xb6ad9f, 5.032)
  bay(j, 15.01, 3.405, q, 52.729, 3.62, ink, edge, 53.529, 2.321)
  pitched(j, 12.64, 15.007, 17.41, 5.535, 10.742, 56.358, 57.76, ink, edge)
  m.ledge(ink, 15.025, 56.274, 4.719, 0.234, 1.23, -6.082)
  pane(g, 10.681, 53.69, 1.471, 1.547, edge, 1, true)
  door(g, 10.245, 50.739, edge, ink)
  apron(j, 10.245, 1.466, 7.712, 50.739)
  const side = new Wall(m.b, ...item.p[2], ...item.p[3])
  for (const t of [2.14, 6.019]) pane(side, t, 53.365, 1.075, 1.844, edge, 1, true)
  for (const [t, h] of [
    [11.371, 0.84],
    [11.963, 0.631],
    [12.555, 0.419],
  ]) {
    const y = m.b.at(...point(m, t, -6.715))
    block(j, 0xb6b8b1, t - 0.297, t + 0.297, 6.593, 7.256, y - 0.241, y + h)
    m.b.solid('crown', 0x596731, ...m.pt(t, y + h + 0.157, -6.911), 0.285, 0.557, 0.318)
  }
}
function cedar(j: Job) {
  const { m, item } = j,
    wood = 0x60463b,
    sash = 0x292e30,
    q = 7.74,
    f = strip(m, q)
  house(
    j,
    wood,
    53.336,
    [
      [17.64, q],
      [24.432, q],
    ],
    item.p.slice(0, 2),
  )
  hip(j, 17.58, 24.49, 7.383, 18.03, 53.336, 55.41, 0x795738, 20.873, 22.09, 11.35, 14.86)
  if (j.near) siding(f, 17.64, 24.432, 47.651, 53.336, 0x523827, 0.126)
  f.ledge(sash, 21.042, 53.159, 6.882, 0.227, 0.266, 0.133)
  pane(f, 19.16, 51.444, 2.521, 1.372, sash, 3)
  pane(f, 22.583, 51.266, 3.294, 1.55, sash, 3)
  garage(f, 22.567, 47.987, 3.02, sash, iron)
  apron(j, 22.567, 3.47, q, 47.987)
  door(f, 18.659, 48.974, 0x402a23, sash)
  apron(j, 18.659, 1.31, q, 48.974)
  planting(j, 20.079, 6.737, 1.978, 1.15, 1)
  planting(j, 20.079, 6.061, 0.579, 1.359, 0.531)
}
function slate(j: Job) {
  const { m, near } = j,
    w = 0x576978,
    q = 8.71,
    f = strip(m, q),
    p = j.item.p
  house(
    j,
    w,
    50.613,
    [
      [26.219, q],
      [28.161, q],
      [28.161, 9.737],
      [29.724, 9.737],
      [29.724, q],
      [35.19, q],
    ],
    p.slice(9).concat(p.slice(0, 2)),
  )
  hip(j, 26.19, 35.231, 8.345, 15, 50.613, 52.18, 0x818387, 29.385, 32.83, 10.78, 11.343)
  if (near) {
    siding(f, 26.22, 28.16, 46.81, 50.613, 0x445663)
    siding(f, 29.73, 35.19, 45, 50.613, 0x445663)
  }
  const g = strip(m, 9.737)
  door(g, 28.95, 48.132, 0x3b3d39, milk)
  stair(j, 28.95, 9.737, 48.132, 3.105, 0x939797, milk)
  garage(f, 33.354, 45.412, 2.872, w, milk)
  for (let k = 1; k < 5; k++) f.face('flat', 0x3f4e5b, 31.926, 45.41 + k * 0.458, 2.856, 0.021, 0.062)
  apron(j, 33.354, 3.336, q, 45.412)
  block(j, w, 29.73, 31.633, 7.769, q, 47.64, 50.55)
  const h = strip(m, 7.769)
  pane(h, 30.677, 48.473, 1.412, 1.393, milk, 2, true)
  pane(f, 27.157, 48.315, 1.22, 1.68, milk, 1, true)
  if (near) for (let i = 0; i < 7; i++) f.ledge(milk, 26.614 + i * 0.18, 49.144, 0.024, 1.774, 0.045, 0.077)
  pane(f, 33.317, 48.191, 2.541, 1.86, milk, 2, true)
  grille(f, 33.317, 47.975, 2.55, milk, near)
  planting(j, 30.671, 6.886, 0.81, 1.621, 0.964)
}
function blue(j: Job) {
  const { m } = j,
    q = 10.57,
    f = strip(m, q),
    c = 0x385582,
    trim = 0x687682
  house(
    j,
    c,
    49.88,
    [
      [35.36, q],
      [40.888, q],
      [40.888, 11.493],
      [42.899, 11.493],
    ],
    j.item.p.slice(3),
  )
  pitched(j, 35.355, 39.086, 42.892, 9.621, 22.49, 49.88, 51.52, c, trim)
  garage(f, 38.106, 44.607, 3.825, 0x352d48, 0x292639, 5)
  apron(j, 38.106, 4.327, q, 44.607)
  bay(j, 39.017, 3.98, q, 47.367, 2.514, c, trim, 47.869, 1.837)
  f.ledge(trim, 38.117, 47.266, 5.512, 0.146, 0.176, 0.073)
  door(strip(m, 11.493), 41.823, 47.192, 0x25314a, trim)
  stair(j, 41.823, 11.493, 47.192, 4.625, 0x655955, iron)
  planting(j, 40.516, 7.397, 2.374, 0.973, 1.237)
}
function white(j: Job) {
  const { m } = j,
    q = 10.541,
    f = strip(m, q),
    trim = 0x222125,
    brick = 0x8f4436
  house(
    j,
    milk,
    48.603,
    [
      [43.04, q],
      [48.021, q],
      [48.021, 11.607],
      [50.499, 11.607],
    ],
    j.item.p.slice(6).concat(j.item.p.slice(0, 1)),
  )
  pitched(j, 43.032, 46.992, 50.509, 9.507, 22.376, 48.603, 50.04, milk, trim)
  bay(j, 46.447, 4.013, q, 45.667, 2.925, milk, trim, 46.22, 2.069)
  for (const t of [43.153, 47.914]) f.ledge(trim, t, 45.559, 0.136, 6.065, 0.125, 0.068)
  f.ledge(trim, 45.531, 45.604, 4.999, 0.167, 0.214, 0.077)
  f.ledge(trim, 45.531, 48.523, 4.999, 0.16, 0.193, 0.069)
  garage(f, 45.099, 43.14, 3.542, brick, trim)
  // Use simple color fields for the painted garage.
  if (j.near) {
    for (const [k, c] of [0xe27145, 0xf5bb45, 0x3da9b8, 0x417e64, 0x5f5589].entries()) {
      const x = 43.506 + 0.617 * k
      f.face('flat', c, x, 43.339, 0.611, 1.868, 0.063)
      f.face('flat', k % 2 === 0 ? 0x376352 : 0x283a4a, x, 43.339, 0.612, 0.285 + 0.11 * k, 0.068)
    }
    for (const [i, c] of [0x2c7599, 0xef874c, 0xffce57].entries()) {
      const r = 0.819 - 0.151 * i,
        z = 0.069 + 0.003 * i
      const at = (k: number) =>
        f.pt(45.099 + Math.cos((k * Math.PI) / 9) * r, 44.353 + Math.sin((k * Math.PI) / 9) * r, z)
      for (let a = 0; a < 18; a++) m.b.triangle('flat', c, f.pt(45.099, 44.353, z), at(a), at(a + 1))
    }
    const hills = [0.67, 0.33, 0.61, 0.28, 0.83, 0.44, 0.68]
    for (const [i, y] of hills.entries()) {
      if (!i) continue
      const x = 43.506 + (i - 1) * 0.513
      f.b.quad(
        'flat',
        i < 4 ? 0x316a50 : 0x274852,
        f.pt(x, 43.339, 0.083),
        f.pt(x + 0.513, 43.339, 0.083),
        f.pt(x + 0.513, 43.339 + y, 0.083),
        f.pt(x, 43.339 + hills[i - 1], 0.083),
      )
    }
  }
  apron(j, 45.099, 3.813, q, 43.14)
  pane(f, 47.421, 44.089, 0.878, 0.913, trim, 2)
  door(strip(m, 11.607), 49.127, 45.299, 0x45332a, trim)
  stair(j, 49.127, 11.607, 45.299, 4.74, brick, brick)
}
export function bernalNext22(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -913.11, 5553.65, -950.89, 5716.97),
    parts: Part[] = []
  const j = { m, item, near, parts, base: item.base - 1.52, access: near ? access : undefined }
  switch (id) {
    case '0098876':
      corner(j)
      break
    case '0145270':
      cedar(j)
      break
    case '0128404':
      slate(j)
      break
    case '0117283':
      blue(j)
      break
    case '0110300':
      white(j)
      break
  }
  return recordProfile(item, parts)
}
