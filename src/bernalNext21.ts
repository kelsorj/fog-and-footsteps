// South Ripley Street, Alabama to Harrison. Use a common frame so that
// the ramps meet the right part of the steep sidewalk. t increases west
// from Alabama and q is positive into the lots. Heights are USGS metres.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { point, panel, shell, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const sites = {
  '0094482': [-959.68, 5232.4, 4],
  '0092441': [-968.08, 5231.72, 4],
  '0111421': [-968.08, 5231.72, 4],
  '0121990': [-976.47, 5217.83, 11],
  '0125177': [-993.83, 5228.54, 8],
  '0058875': [-996.47, 5214.78, 6],
  '0162783': [-1006.13, 5221.12, 4],
  '0025144': [-1021.39, 5223.55, 11],
  '0135908': [-1021.39, 5223.55, 4],
} as const
const milk = 0xf3efe6,
  iron = 0x373638,
  linen = 0xe4ddc7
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
function rail(j: Job, l: number, r: number, y: number, q: number, c: number) {
  const f = strip(j.m, q)
  grille(f, (l + r) / 2, y, r - l, c, j.near)
  j.parts.push(volume(f, (l + r) / 2, 0.052, r - l, 0.058, y - 0.06, y + 0.96))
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
function apron(j: Job, t: number, w: number, q: number, y: number, c = 0xb8aea1, start = 6.137) {
  const { m, access } = j
  const xs = [t - w / 2, t - w * 0.31, t, t + w * 0.31, t + w / 2]
  const qs = [start, start + (q - start) * 0.36, start + (q - start) * 0.72, q - 0.52, q + 0.146]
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
function diamond(f: Wall, t: number, y: number, w: number, h: number, c: number, out: number) {
  f.b.quad(
    'flat',
    c,
    f.pt(t - w / 2, y, out),
    f.pt(t, y - h / 2, out),
    f.pt(t + w / 2, y, out),
    f.pt(t, y + h / 2, out),
  )
}
function windowStrip(f: Wall, t: number, y: number, w: number, split: boolean) {
  pane(f, t, y, w, 1.642, milk, 1, false, 44)
  if (split)
    for (const sign of [-1, 1]) {
      f.face('flat', milk, t + sign * w * 0.316 - 0.041, y, 0.082, 1.642, 0.063)
      f.face('flat', milk, t + (sign < 0 ? -w * 0.5 : w * 0.316), y + 0.642, w * 0.184, 0.048, 0.059)
    }
  else f.ledge(milk, t - 0.128, y + 0.821, 0.071, 1.642, 0.064, 0.058)
}
const bracketed = {
  '0094482': {
    l: 11.129,
    r: 19.253,
    wall: 9.588,
    top: 52.1,
    ceiling: 48.79,
    paint: 0xe5e5de,
    lower: milk,
    gate: 13.148,
    y: 46.219,
    drive: 16.754,
    level: 46.384,
  },
  '0092441': {
    l: 19.253,
    r: 27.512,
    wall: 9.477,
    top: 53.33,
    ceiling: 49.879,
    paint: 0x606978,
    lower: 0xb2afad,
    gate: 21.136,
    y: 47.433,
    drive: 25.126,
    level: 47.579,
  },
  '0111421': {
    l: 27.527,
    r: 35.55,
    wall: 9.548,
    top: 54.9,
    ceiling: 51.117,
    paint: 0xb4a394,
    lower: 0xbdaa99,
    gate: 29.417,
    y: 48.676,
    drive: 33.208,
    level: 49.078,
  },
} as const
function low(j: Job, id: keyof typeof bracketed) {
  const { m, item, near } = j,
    blue = id === '0094482',
    taupe = id === '0111421'
  const { l, r, wall, top, ceiling, paint, lower, gate: x, y, drive, level } = bracketed[id]
  const f = strip(m, wall),
    q = wall - 0.647,
    g = strip(m, q)
  const rear = taupe ? item.p.slice(3).concat([item.p[0]]) : item.p.slice(0, 2)
  house(
    j,
    lower,
    ceiling,
    [
      [l, wall],
      [r, wall],
    ],
    rear,
  )
  shell(m.b, j.parts, [point(g, l, 0), point(g, r, 0), ...rear], ceiling, top, paint)
  roof(m.b, [point(g, l, 0), point(g, r, 0), point(f, r, 0), point(f, l, 0)], ceiling, lower)
  block(j, 0xdbd8cf, l, r, q - 0.082, q + 0.353, top, top + 0.111)
  if (blue) {
    g.face('flat', 0x7494ac, l, top - 0.762, r - l, 0.743, 0.018)
    if (near) for (let t = l + 0.1; t < r; t += 0.116) g.face('flat', 0x5e7a92, t, top - 0.755, 0.011, 0.74, 0.022)
    pane(g, l + 2.553, 49.492, 2.903, 1.768, 0x697989, 3)
    g.face('flat', milk, l + 1.11, 49.997, 2.886, 0.063, 0.056)
    pane(g, r - 1.698, 49.507, 1.646, 1.718, 0x78858e, 2)
    door(f, x, y, 0x8797a1, milk)
    pane(strip(m, wall - 0.071), x, y + 1.057, 0.771, 1.023, milk, 1)
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 10; b++)
        f.face(
          'flat',
          (a + b) % 2 ? 0x87999f : 0x9eaaab,
          x - 1.48 + a * 0.209,
          y + 0.039 + b * 0.21,
          0.186,
          0.181,
          0.063,
        )
    for (let b = 0; b < 10; b++) f.face('flat', 0x607686, x + 0.693, y + 0.037 + b * 0.21, 0.151, 0.181, 0.063)
    apron(j, x, 1.829, wall, y)
  } else {
    if (taupe) {
      g.face('flat', milk, l, ceiling + 0.952, r - l, 1.849, 0.013)
      if (near) siding(g, l, r, ceiling + 0.944, ceiling + 2.799, 0xbab8b1, 0.284)
    } else if (near) siding(g, l, r, ceiling, top, 0x414651, 0.211)
    windowStrip(g, l + 2.267, ceiling + 0.856, 2.647, true)
    windowStrip(g, r - 2.212, ceiling + 0.871, 1.836, false)
    for (let t = l + 0.458; t < r; t += 1.399) g.ledge(0xdcd7cb, t, ceiling - 0.086, 0.164, 0.172, 0.429, -0.233)
    f.face('flat', 0x433938, x - 1.033, y - 0.096, 2.066, 2.353, 0.027)
    grille(f, x, y, 2.012, iron, near)
    grille(f, x, y + 1.003, 2.012, iron, near)
    for (const sign of [-1, 1]) {
      if (near)
        for (let k = 0; k < 9; k++) {
          const v = (k * Math.PI) / 9
          m.b.rod(
            0x897c70,
            f.pt(x + sign * 0.514, y + 1.034, 0.081),
            f.pt(x + sign * (0.504 + 0.451 * Math.cos(v)), y + 1.025 + 0.889 * Math.sin(v), 0.081),
            0.021,
          )
        }
      f.ledge(iron, x + sign * 0.019, y + 1.107, 0.045, 2.241, 0.056, 0.072)
    }
    if (taupe)
      for (let i = 0; i < 18; i++) {
        const v = (n: number) =>
          f.pt(x - 1.053 * Math.cos((n * Math.PI) / 18), y + 1.911 + 0.383 * Math.sin((n * Math.PI) / 18), 0.074)
        m.b.rod(0x645859, v(i), v(i + 1), 0.055)
      }
    steps(j, x, 1.717, wall - 1.001, 1.079, y, taupe ? 0x985946 : 0x5a504e, iron)
    landing(j, x - 0.866, x + 0.866, wall - 1.001, wall, y, 0x8e7662)
  }
  if (taupe) {
    garage(f, drive, level, 2.698, milk, milk)
    diamond(f, drive, level + 1.141, 1.061, 1.456, 0x5e2f29, 0.071)
  } else garage(f, drive, level, 2.742, blue ? 0x638bac : 0x929eab, blue ? 0x526f8b : 0x525e69, 5, blue ? 1 : 2)
  for (const sign of [-1, 1]) {
    f.ledge(iron, drive + sign * 0.761, level + 0.224, 0.348, 0.123, 0.026, 0.086)
    const t = drive + sign * 1.781
    diamond(f, t, level + 1.736, 0.355, 0.355, milk, 0.047)
    diamond(f, t, level + 1.736, 0.228, 0.228, 0x554443, 0.055)
  }
  apron(j, drive, 3.306, wall, level)
  planting(j, l + 0.441, 7.47, blue ? 1.267 : 0.735, 0.73)
  planting(j, r - 0.429, 7.594, 0.817, 0.728)
  if (blue) {
    planting(j, 14.657, 7.532, 1.622, 0.863)
    m.b.solid('crown', 0x37482a, ...m.pt(14.582, 48.092, -7.565), 0.663, 0.467, 0.581)
  }
}
function twins(j: Job, green: boolean) {
  const { m, item, near } = j
  const l = green ? 35.63 : 45.613,
    r = green ? 42.937 : 53.462,
    q = 10.27
  const c = green ? 0x898e79 : 0x768ca2,
    doorT = green ? 41.387 : 46.972,
    level = green ? 50.698 : 51.354
  const x = green ? 38.017 : 50.691,
    y = green ? 49.997 : 51.569
  const h = green ? 56.336 : 57.746,
    high = green ? 58.97 : 59.93
  const rear = green ? item.p.slice(4, 10) : item.p.slice(0, 5)
  house(
    j,
    c,
    h,
    [
      [l, q],
      [r, q],
    ],
    rear,
  )
  // The raised portions start behind the white open roof guards.
  block(j, c, l + 0.688, r - 0.711, 11.913, 19.769, h, high)
  const f = strip(m, q)
  if (near) siding(f, l, r, y, h, green ? 0x656b59 : 0x586d81, 0.171)
  block(j, milk, l, r, q - 0.239, q + 0.358, h - 0.087, h + 0.082)
  rail(j, l, r, h + 0.082, q - 0.114, milk)
  const bx = green ? 38.338 : 49.883
  bay(j, bx, 4.639, q, h - 3.154, 3.159, c, milk, h - 2.573, 2.131)
  const front = strip(m, q - 0.573)
  front.ledge(milk, bx, h - 0.031, 2.504, 0.132, 0.164, 0.056)
  grille(front, bx, h + 0.077, 2.466, milk, near)
  garage(f, x, y, 2.834, green ? 0x86816d : 0x5e7083, green ? 0x726e5d : 0x536276, 5, 4)
  apron(j, x, 3.361, q, y)
  door(f, doorT, level, 0x753c32, milk)
  for (const sign of [-1, 1]) {
    pane(f, doorT + sign * 0.788, level + 0.067, 0.364, 2.163, milk, 1)
    if (near)
      for (let j = 0; j < 4; j++)
        f.face('flat', 0x56372d, doorT + sign * 0.214 - 0.169, level + 0.154 + j * 0.483, 0.338, 0.374, 0.072)
  }
  steps(j, doorT, 1.527, 9.199, 0.942, level, 0x6f6157)
  landing(j, doorT - 0.789, doorT + 0.789, 9.199, q, level, 0x7e6d5b)
  if (green) {
    for (const t of [36.168, 39.837, 42.71]) block(j, milk, t - 0.063, t + 0.063, 8.196, 8.308, 48.914, 52.592)
    block(j, milk, l, r, 8.145, 8.316, 52.57, 52.731)
    for (let t = l + 0.123; t < r; t += 0.454) m.ledge(milk, t, 52.783, 0.074, 0.114, 2.591, -9.032)
    const far = strip(m, 10.776)
    far.face('flat', milk, r, 50.341, 2.682, 4.549, 0.037)
    if (near)
      for (let i = 0; i < 20; i++) far.face('flat', 0x86776b, r + 0.029 + i * 0.132, 50.356, 0.069, 4.462, 0.059)
    j.parts.push(volume(far, r + 1.341, 0, 2.682, 0.092, 49.682, 54.89))
  }
  planting(j, green ? 39.999 : 48.634, 7.912, green ? 0.94 : 1.989, 0.855, 1.133)
  planting(j, green ? 36.011 : 52.863, 8.098, 1.119, 0.651, 1.547)
}
function brick(j: Job) {
  const { item, m, near } = j,
    l = 57.168,
    r = 65.848,
    q = 8.721
  const f = strip(m, q),
    x = 60.748,
    y = 52.65,
    t = 64.691
  const c = 0x665f64,
    h = 59.65
  house(
    j,
    c,
    h,
    [
      [l, q],
      [x - 0.683, q],
      [x - 0.683, 9.769],
      [x + 0.683, 9.769],
      [x + 0.683, q],
      [t - 0.741, q],
      [t - 0.741, 9.331],
      [t + 0.741, 9.331],
      [t + 0.741, q],
      [r, q],
    ],
    item.p.slice(2),
  )
  // The 2016 curb view is cropped above the balconies. A separate
  // high return cluster sits behind this wall in the 2023 cloud.
  block(j, c, 58.09, 64.643, 10.201, 18.374, h, 62.488)
  block(j, c, 60.59, 63.341, 10.884, 17.773, 62.488, 63.68)
  block(j, 0x514c51, l, r, q - 0.124, q + 0.472, h, h + 0.127)
  for (const a of [58.863, 62.637]) {
    pane(f, a, 53.152, 2.317, 2.038, 0x574539, 1)
    f.face('flat', 0xa97c52, a - 1.159, 52.039, 2.318, 1.109, 0.024)
    if (near)
      for (let row = 0; row < 5; row++)
        for (let k = 0; k < 7; k++) {
          f.face('flat', 0x885651, a - 1.154 + k * 0.312 + (row % 2) * 0.156, 52.45 + row * 0.131, 0.151, 0.126, 0.044)
        }
    pane(f, a, 55.982, 2.165, 2.465, iron, 4, true)
    f.face('flat', iron, a - 1.088, 57.941, 2.176, 0.079, 0.061)
    block(j, 0x484144, a - 1.174, a + 1.174, 7.928, q, 55.738, 55.869)
    rail(j, a - 1.17, a + 1.17, 55.869, 7.941, iron)
  }
  const back = strip(m, 9.769)
  door(back, x, y, 0x723f33, 0x573931)
  pane(strip(m, 9.693), x, y + 0.321, 0.713, 1.714, 0x5f413d, 1)
  apron(j, x, 1.837, 9.769, y)
  door(strip(m, 9.331), t, 53.114, 0x613c31, 0x4a3530)
  if (near)
    for (const s of [-1, 1]) strip(m, 9.331).face('flat', 0x442f2b, t + s * 0.231 - 0.152, 54.185, 0.304, 0.823, 0.076)
  apron(j, t, 1.657, 9.331, 53.114)
  const mid = strip(m, 9.314)
  block(j, c, x - 0.688, x + 0.688, 8.72, 9.77, 55.293, 59.65)
  block(j, c, t - 0.743, t + 0.743, 8.72, 9.34, 55.486, 59.65)
  mid.ledge(0x423835, t, 55.426, 1.412, 0.182, 0.679, 0.297)
  diamond(f, x, 58.175, 0.43, 0.45, 0x4b4144, 0.052)
}
function doubleGarage(j: Job) {
  const { m, item, near } = j,
    h = 55.42
  const q = 8.128,
    f = strip(m, q)
  house(
    j,
    0x686468,
    h,
    [
      [65.86, q],
      [71.796, q],
    ],
    item.p.slice(3).concat([item.p[0]]),
  )
  block(j, 0x55545a, 65.856, 71.798, q - 0.099, q + 0.191, h - 0.067, h + 0.086)
  m.b.quad(
    'flat',
    0x4c4950,
    m.pt(65.856, h + 0.032, -q),
    m.pt(71.793, h + 0.032, -q),
    m.pt(71.793, 56.217, -11.647),
    m.pt(65.856, 56.217, -11.647),
  )
  for (const [t, y] of [
    [67.366, 53.18],
    [70.259, 53.456],
  ]) {
    const gh = 55.341 - y
    garage(f, t, y, 2.589, 0x807a78, 0x655d59, 4, 1, gh)
    for (let k = 0; k < 3; k++) f.face('flat', 0x3f4041, t - 1.166 + k * 0.794, y + gh - 0.591, 0.755, 0.324, 0.076)
    if (near && t < 69) for (const s of [-1, 1]) f.ledge(iron, t + 0.717 * s, y + 0.27, 0.336, 0.079, 0.021, 0.088)
    apron(j, t, 2.786, q, y)
  }
}
function dormers(j: Job) {
  const { item, m, near } = j,
    q = 8.647,
    f = strip(m, q),
    l = 71.828,
    r = 80.775,
    h = 58.71
  const c = 0x91a084
  house(
    j,
    c,
    h,
    [
      [l, q],
      [r, q],
    ],
    item.p.slice(0, 9),
  )
  if (near) siding(f, l, r, 53.484, 56.641, 0x697358, 0.226)
  const x = 72.925
  door(f, x, 54.072, 0x362c2c, milk)
  apron(j, x, 1.767, q, 54.072)
  m.b.triangle('flat', milk, f.pt(x - 1.001, 56.415, 0.114), f.pt(x + 1.001, 56.415, 0.114), f.pt(x, 56.852, 0.114))
  m.b.triangle('flat', c, f.pt(x - 0.729, 56.468, 0.119), f.pt(x + 0.729, 56.468, 0.119), f.pt(x, 56.732, 0.119))
  f.ledge(milk, x, 56.434, 1.947, 0.123, 0.202, 0.086)
  block(j, 0x52586c, l, r, q - 0.231, q + 0.037, 56.72, h)
  block(j, milk, l, r, q - 0.364, q + 0.116, 56.574, 56.772)
  block(j, milk, l, r, q - 0.321, q + 0.11, h, h + 0.102)
  rail(j, l, r, h + 0.102, q - 0.269, milk)
  for (const [t, y] of [
    [75.373, 54.369],
    [78.955, 54.65],
  ]) {
    const H = 56.543 - y
    garage(f, t, y, 2.689, 0x302f33, 0x222127, 4, 2, H)
    for (const s of [-1, 1]) f.ledge(milk, t + s * 1.421, y + H / 2, 0.123, H + 0.064, 0.101, 0.088)
    f.ledge(milk, t, y + H, 2.956, 0.132, 0.211, 0.086)
    apron(j, t, 3.056, q, y)
    block(j, c, t - 1.027, t + 1.027, q - 0.561, q - 0.224, 56.709, 58.467)
    const g = strip(m, q - 0.561)
    pane(g, t, 56.829, 1.775, 1.477, milk, 2, true)
    m.b.triangle('flat', c, g.pt(t - 1.071, 58.371), g.pt(t + 1.071, 58.371), g.pt(t, 58.82))
    for (const s of [-1, 1]) m.b.rod(milk, g.pt(t + s * 1.106, 58.356, 0.037), g.pt(t, 58.846, 0.037), 0.082)
  }
  for (const t of [73.802, 77.163]) planting(j, t, 7.704, 0.988, 0.557)
}
function hedge(j: Job) {
  const { m, item } = j,
    q = 8.69,
    f = strip(m, q)
  house(
    j,
    0xecebe5,
    64.25,
    [
      [80.815, q],
      [89.609, q],
    ],
    item.p.slice(3).concat([item.p[0]]),
  )
  for (const [t, y] of [
    [82.664, 55.196],
    [86.606, 55.559],
  ]) {
    garage(f, t, y, 2.929, 0xe2dfd3, 0xd7d2c6, 4, 3)
    for (const s of [-1, 1]) f.face('flat', 0x595857, t + s * 0.678 - 0.634, y + 1.58, 1.268, 0.36, 0.078)
    apron(j, t, 3.394, q, y)
    pane(f, t, 59.563, 1.921, 1.774, 0x703f34, 2, true)
  }
  pane(f, 84.518, 59.563, 0.945, 1.774, 0x703f34, 1, true)
  door(f, 88.797, 55.76, 0x957663, milk)
  apron(j, 88.797, 1.306, q, 55.76)
  for (const t of [81.064, 84.692, 88.147]) planting(j, t, 7.611, 3.897, 0.924, 0.976)
}
export function bernalNext21(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -937.93, 5211.7, -1023.29, 5204.7),
    parts: Part[] = []
  const j = { m, item, near, parts, base: item.base - 1.52, access: near ? access : undefined }
  switch (id) {
    case '0094482':
    case '0092441':
    case '0111421':
      low(j, id)
      break
    case '0121990':
    case '0125177':
      twins(j, id === '0121990')
      break
    case '0058875':
      brick(j)
      break
    case '0162783':
      doubleGarage(j)
      break
    case '0025144':
      dormers(j)
      break
    case '0135908':
      hedge(j)
      break
  }
  return recordProfile(item, parts)
}
