// Powhattan from Bradford to Peralta. The north row runs east in
// this frame. Reverse both axes on the south sidewalk so q always runs
// into the lot. Heights in metres from 2023 USGS returns.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { point, panel, shell, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const sites = {
  '0095641': [-890.03, 5535.97, 4],
  '0090386': [-893.45, 5550.07, 4],
  '0036997': [-880.16, 5589.63, 4],
  '0105100': [-879.71, 5589.67, 13],
  '0127772': [-859.39, 5579.2, 8],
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
function shrub(j: Job, t: number, q: number, w: number, h: number, c: number) {
  const { m } = j
  const y = m.b.at(...point(m, t, -q))
  for (let i = 0; i < 3; i++) {
    m.b.solid(
      'crown',
      c,
      ...m.pt(t + 0.127 * Math.cos(i * 2.4), y + h * (0.21 + i * 0.29), -q + 0.121 * Math.sin(i * 2.4)),
      w,
      h * 0.554,
      0.887,
    )
  }
}
// The pair have a low overhanging street roof and a taller floor set
// back behind it. Separate the two roof elevations in the walking model.
function north(j: Job, olive: boolean) {
  const { m, item, near } = j
  const [l, r, q, eave, step, top, base, entry, garageX] = olive
    ? [9.916, 18.38, 7.788, 57.61, 13.419, 60.17, 52.108, 11.29, 15.012]
    : [18.38, 26.91, 7.8, 57.226, 12.915, 59.87, 51.613, 19.613, 23.422]
  const color = olive ? 0x888974 : 0xeae4d5,
    skirt = olive ? 0x606653 : 0x9d5744
  const rear = olive ? item.p.slice(0, 2) : item.p.slice(2)
  const lower = olive ? 8.04 : 8.162,
    deep = olive ? 8.682 : 8.8,
    ceiling = olive ? 54.818 : 54.433
  const f = strip(m, q),
    g = strip(m, lower),
    h = strip(m, deep)
  house(
    j,
    skirt,
    ceiling,
    [
      [l, lower],
      [entry - 0.907, lower],
      [entry - 0.907, deep],
      [entry + 0.893, deep],
      [entry + 0.893, lower],
      [r, lower],
    ],
    rear,
  )
  shell(m.b, j.parts, [point(f, l, 0), point(f, r, 0), ...rear], ceiling, eave, color)
  roof(m.b, [point(f, l, 0), point(f, r, 0), point(g, r, 0), point(g, l, 0)], ceiling, color)
  roof(
    m.b,
    [point(g, entry - 0.907, 0), point(g, entry + 0.893, 0), point(h, entry + 0.893, 0), point(h, entry - 0.907, 0)],
    ceiling,
    color,
  )
  const edge = olive ? 11.943 : l + 0.135
  shell(
    m.b,
    j.parts,
    [point(m, edge, -step), point(m, r - 0.121, -step), point(m, r - 0.121, -21.812), point(m, edge, -21.812)],
    eave,
    top,
    color,
  )
  const slope = olive ? 58.67 : 58.662
  m.b.quad('flat', 0x7d7972, m.pt(l, eave, -q), m.pt(r, eave, -q), m.pt(r, slope, -step), m.pt(l, slope, -step))
  for (const x of [l, r]) m.b.triangle('flat', color, m.pt(x, eave, -q), m.pt(x, eave, -step), m.pt(x, slope, -step))
  for (let i = 0; i < 5; i++) {
    const d = (step - q) / 5
    j.parts.push(volume(m, (l + r) / 2, -q - d * (i + 0.5), r - l, d, eave, eave + ((slope - eave) * (i + 1)) / 5))
  }
  f.ledge(color, (l + r) / 2, eave - 0.101, r - l + 0.154, 0.197, 0.476, 0.18)
  f.ledge(olive ? 0x535543 : 0xa89f8b, (l + r) / 2, eave - 0.246, r - l + 0.154, 0.069, 0.443, 0.201)
  if (near) {
    if (olive)
      for (let x = l + 0.134; x < r; x += 0.144) f.face('flat', 0x77796a, x, ceiling, 0.011, eave - ceiling, 0.012)
    else siding(f, l, r, ceiling, eave, 0xaaa797, 0.124)
  }
  if (olive) {
    for (const x of [11.473, 13.282, 15.086, 16.873]) pane(f, x, 55.327, 1.604, 1.671, milk)
    garage(g, garageX, base, 4.918, 0xb6bcba, 0x98a19b)
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 4; k++)
        g.face('flat', 0x425456, garageX - 2.383 + k * 1.209, base + 0.594 + i * 0.548, 1.136, 0.47, 0.066)
    door(h, entry, 52.591, milk)
    h.face('flat', 0x263537, entry - 0.403, 53.047, 0.806, 1.619, 0.073)
    for (const x of [10.056, 12.273, 17.986]) shrub(j, x, 7.06, 0.915, 2.51, 0x546239)
    shrub(j, 9.164, 9.37, 1.82, 4.34, 0x3e5534)
    apron(j, entry, 1.631, deep, 52.591)
  } else {
    for (const x of [19.935, 22.599, 25.328]) {
      pane(f, x, 54.988, 2.177, 1.613, milk)
      for (const offset of [-0.644, 0.644]) f.face('flat', milk, x + offset, 54.988, 0.05, 1.613, 0.055)
    }
    for (const x of [18.692, 21.271, 23.943, 26.641]) f.ledge(0xd6d1c3, x, 55.759, 0.105, 2.589, 0.075, 0.056)
    garage(g, garageX, base, 4.828, 0xc9bea6, 0xb1a78e, 5, 4)
    for (const x of [garageX - 1.613, garageX + 1.613])
      g.face('flat', 0x776c58, x - 0.159, base + 0.19, 0.318, 0.093, 0.078)
    g.face('flat', 0xc7b59a, 20.908, 53.928, 5.017, 0.49, 0.076)
    if (near) {
      for (let i = 0; i < 12; i++) {
        const x = 20.918 + i * 0.414
        g.b.rod(0x948267, g.pt(x, 53.933, 0.083), g.pt(x + 0.226 * Math.sin(2.37 * i), 54.407, 0.084), 0.028)
      }
      for (let x = l + 0.014; x < r - 0.2; x += 0.224)
        for (let k = 0; k < 29; k++) {
          const t = x + 0.112 * (k % 2)
          if (t + 0.204 < r && (t < 18.51 || (t > 20.536 && t < 20.69) || t > 25.982))
            g.face('flat', 0x824b40, t, 51.434 + k * 0.099, 0.204, 0.016, 0.019)
        }
    }
    door(h, entry, 51.867, 0xd5ccbd)
    // The scrolled outer gate stays at the mouth of the recess.
    j.parts.push(volume(m, entry, -lower - 0.036, 1.694, 0.072, 51.731, 54.276))
    g.face('flat', 0x515753, entry - 0.026, 51.843, 0.052, 2.473, 0.032)
    for (let i = 0; i <= 12; i++) {
      const x = entry - 0.837 + i * 0.139
      g.b.rod(0x656961, g.pt(x, 51.779, 0.036), g.pt(x, 54.275, 0.036), 0.031)
      if (near && i < 12) {
        const mid = x + 0.0695,
          y = 53.874
        g.b.rod(0x656961, g.pt(x, y, 0.037), g.pt(mid, y + 0.166, 0.037), 0.023)
        g.b.rod(0x656961, g.pt(mid, y + 0.166, 0.037), g.pt(x + 0.139, y, 0.037), 0.023)
      }
    }
    for (const y of [51.84, 52.42, 53.731]) g.ledge(0x68665c, entry, y, 1.684, 0.043, 0.063, 0.056)
    apron(j, entry, 1.698, lower, 51.867)
  }
  apron(j, garageX, 5.022, lower, base)
}
function dark(j: Job) {
  const { m, item, near } = j
  const tan = 0xa69d85,
    brown = 0x3b2c29,
    q = 7.273,
    l = -39.956,
    r = -31.934,
    deep = 8.037
  const f = strip(m, q),
    upper = strip(m, 6.986)
  const rear = [item.p[3], item.p[0]]
  house(
    j,
    tan,
    53.546,
    [
      [l, q],
      [-34.23, q],
      [-34.23, deep],
      [-32.296, deep],
      [-32.296, q],
      [r, q],
    ],
    rear,
  )
  shell(m.b, j.parts, [point(upper, l, 0), point(upper, r, 0), ...rear], 53.546, 56.35, tan)
  roof(m.b, [point(upper, l, 0), point(upper, r, 0), point(f, r, 0), point(f, l, 0)], 53.546, tan)
  garage(f, -36.961, 50.764, 4.967, 0x392925, brown, 4, 5, 2.302)
  for (let i = 0; i < 5; i++) f.face('flat', 0x4a4342, -39.351 + i * 0.988, 52.539, 0.832, 0.312, 0.078)
  apron(j, -36.961, 5.12, q, 50.764, 0xbcb4a5, 6.014)
  const h = strip(m, deep)
  door(h, -33.19, 50.921, 0x415052, 0x373632)
  h.face('flat', 0x25393b, -33.587, 51.19, 0.792, 1.79, 0.073)
  h.face('flat', 0x283137, -34.141, 51.003, 0.311, 2.077, 0.054)
  apron(j, -33.19, 1.83, deep, 50.921, 0xbeb3a6, 6.014)
  upper.face('flat', 0x3f302c, l + 0.386, 54.237, r - l - 0.772, 1.898, 0.016)
  for (const x of [-37.634, -34.254]) pane(upper, x, 54.858, 2.684, 0.823, 0x423e32, 3)
  if (near)
    for (let x = l + 0.45; x < r - 0.41; x += 0.128) upper.face('flat', 0x332a22, x, 54.276, 0.012, 1.813, 0.019)
  upper.ledge(0x484231, -35.946, 56.247, 8.231, 0.142, 0.321, 0.137)
}
function fence(j: Job, l: number, r: number, q: number, y: number) {
  block(j, 0x363332, l, r, q, q + 0.135, y - 2.39, y)
  if (j.near)
    for (let x = l + 0.056; x < r; x += 0.15) j.m.ledge(0x211f1f, x, y - 0.947, 0.022, 1.886, 0.05, -q + 0.021)
}
function gray(j: Job) {
  const { m, item, near } = j,
    c = 0xa5a8ad,
    edge = 0x343736,
    f = strip(m, 11.037)
  house(
    j,
    c,
    53.268,
    [
      [-47.718, 11.037],
      [-40.699, 11.037],
    ],
    item.p.slice(0, 11),
  )
  if (near) for (let x = -47.63; x < -40.71; x += 0.147) f.face('flat', 0x898d90, x, 50.45, 0.015, 2.792, 0.011)
  for (const x of [-46.207, -42.299]) pane(f, x, 51.131, 2.035, 1.494, edge, 2)
  door(f, -44.25, 50.505, 0xb1b1ac, edge)
  f.face('flat', 0x212827, -44.444, 51.312, 0.388, 0.733, 0.076)
  f.ledge(edge, -44.25, 53.01, 0.245, 0.285, 0.142, 0.096)
  apron(j, -44.25, 1.438, 11.037, 50.505, 0xac9c88, 6.616)
  const g = strip(m, 13.239)
  block(j, c, -48.112, -41.833, 13.239, 20.837, 53.26, 54.717)
  pitched(j, -48.132, -45.366, -41.795, 13.21, 20.846, 54.717, 56.69, c, edge)
  pane(g, -45.341, 54.036, 0.657, 1.431, edge, 1, true)
  g.face('flat', 0x292e34, -43.717, 54.211, 0.242, 0.242, 0.071)
  m.b.quad(
    'flat',
    0x544f4e,
    m.pt(-47.812, 53.267, -10.913),
    m.pt(-40.658, 53.267, -10.913),
    m.pt(-40.658, 54.115, -13.266),
    m.pt(-47.812, 54.115, -13.266),
  )
  for (let i = 0; i < 5; i++)
    j.parts.push(volume(m, -44.236, -11.15 - i * 0.461, 7.114, 0.47, 53.265, 53.435 + 0.17 * i))
  f.ledge(edge, -44.232, 53.216, 7.147, 0.092, 0.178, 0.088)
  // The photographs only resolve the upper half of the door beyond
  // the fence. Leave a passage to the estimated threshold.
  fence(j, -48.176, -39.91, 7.369, 52.198)
  // A low timber gate opens towards the side passage by the blue house.
  block(j, 0x78614c, -48.292, -48.18, 7.411, 8.524, 49.842, 51.021)
  shrub(j, -50.03, 11.339, 0.94, 1.619, 0x556635)
}
function blue(j: Job) {
  const { m, item, near } = j,
    c = 0x4886aa,
    l = -58.86,
    r = -51.91,
    q = 13.06,
    mid = -55.405
  const f = strip(m, q),
    navy = 0x262f4a
  house(
    j,
    c,
    55.768,
    [
      [l, q],
      [r, q],
    ],
    item.p.slice(2),
  )
  pitched(j, l - 0.054, mid, r + 0.061, q - 0.085, 22.15, 55.768, 57.92, c, milk)
  if (near) siding(f, l, r, 49.46, 55.762, 0x326f95, 0.146)
  for (const x of [l + 0.073, r - 0.078]) f.ledge(milk, x, 52.8, 0.123, 5.926, 0.11, 0.058)
  for (const [x, w] of [
    [-57.184, 1.655],
    [-53.543, 1.01],
  ]) {
    for (const y of [50.094, 53.07]) {
      const h = y < 51 ? 1.349 : 1.973
      pane(f, x, y, w, h, milk, x < mid ? 2 : 1, true)
      f.ledge(milk, x, y + h + 0.049, w + 0.23, 0.121, 0.147, 0.072)
    }
  }
  pane(strip(m, q - 0.091), mid, 56.24, 0.692, 0.931, milk, 1, true)
  const wing = new Wall(m.b, ...item.p[2], ...item.p[3])
  pane(wing, wing.len / 2, 52.944, 0.847, 1.374, milk)
  wing.ledge(milk, wing.len / 2, 54.411, 1.022, 0.085, 0.121, 0.063)
  const entry = -55.196,
    y = 52.449
  door(f, entry, y, navy)
  f.ledge(milk, entry, 54.894, 1.352, 0.129, 0.166, 0.084)
  for (let k = 0; k < 4; k++) f.face('flat', 0x747d89, entry - 0.351 + k * 0.187, 54.237, 0.088, 0.184, 0.073)
  landing(j, entry - 0.738, entry + 0.738, 11.946, q + 0.054, y, navy)
  steps(j, entry, 1.47, 11.946, 4.293, y, navy, milk)
  for (const x of [entry - 0.74, entry + 0.74]) m.ledge(milk, x, y + 0.475, 0.065, 0.95, 0.065, -11.952)
  shrub(j, -57.65, 9.43, 1.186, 1.649, 0x608144)
  shrub(j, -53.287, 9.614, 1.382, 1.414, 0x596d3f)
  fence(j, -52.081, -50.229, 7.948, 51.924)
}
export function bernalNext24(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const sign = id === '0095641' || id === '0090386' ? 1 : -1
  const m = new Wall(b, -913.11, 5553.65, -913.11 + sign * 64.69, 5553.65 + sign * 14.67),
    parts: Part[] = []
  const j = { m, item, near, parts, base: item.base - 1.46, access: near ? access : undefined }
  switch (id) {
    case '0095641':
    case '0090386':
      north(j, id === '0095641')
      break
    case '0036997':
      dark(j)
      break
    case '0105100':
      gray(j)
      break
    case '0127772':
      blue(j)
      break
  }
  return recordProfile(item, parts)
}
