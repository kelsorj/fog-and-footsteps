// South Ripley Street, Alabama to Peralta. Use a common frame so that
// the ramps meet the right part of the steep sidewalk. t increases west
// from Peralta and q is positive into the lots. Heights are USGS metres.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { point, panel, shell, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const sites = {
  '0081358': [-902.82, 5223.45, 10],
  '0135624': [-884.16, 5229.98, 6],
  '0054158': [-885.57, 5247.39, 8],
  '0074479': [-867.29, 5229.18, 19],
  '0146445': [-858.75, 5230.14, 10],
  '0145223': [-855.11, 5242.61, 6],
  '0155897': [-832.2, 5243.19, 4],
  '0086482': [-820.46, 5236.38, 11],
} as const
const milk = 0xf3efe6,
  iron = 0x373638,
  linen = 0xe4ddc7,
  oxblood = 0x924339,
  blue = 0x3c5286,
  red = 0xa74a35,
  powder = 0x8096b7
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
function apron(j: Job, t: number, w: number, q: number, y: number, c = 0xb8aea1, start = 6.68) {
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
function plant(j: Job, t: number, q: number, h: number, w: number) {
  const m = j.m,
    y = m.b.at(...point(m, t, -q))
  m.b.post(0x6c533f, ...m.pt(t, y - 0.216, -q), h * 0.755, 0.225)
  j.parts.push(volume(m, t, -q, 0.266, 0.266, y - 0.25, y + h * 0.705))
  for (let i = 0; i < 4; i++)
    m.b.solid(
      'crown',
      [0x394c36, 0x4b5f37, 0x617444, 0x556335][i],
      ...m.pt(t + w * 0.219 * Math.cos(i * 1.76), y + h * (0.55 + 0.08 * i), -q + Math.sin(i * 2.11) * 0.46),
      w * 0.885,
      h * 0.467,
      w * 0.813,
    )
}

function creamStair(j: Job) {
  const { m, base, item } = j,
    l = 113.87,
    r = 122.29,
    wall = 10.17,
    x = 117.577
  const eave = 52.93,
    upper = 49.021
  house(
    j,
    0xe9e3d2,
    eave,
    [
      [l, wall],
      [116.859, wall],
      [116.859, 11.522],
      [118.288, 11.522],
      [118.288, wall],
      [r, wall],
    ],
    item.p.slice(2),
  )
  pitched(j, l, 117.773, r, 9.639, 20.94, eave, 55.35, linen, milk)
  const f = strip(m, wall)
  if (j.near) {
    siding(f, l, 116.858, 45.81, eave, 0xaca799, 0.208)
    siding(f, 118.285, r, 45.81, eave, 0xaca799, 0.208)
  }
  bay(j, 115.42, 2.658, wall, 49.067, 3.822, 0xc6c7bc, milk, 49.977, 2.285)
  garage(f, 115.412, 45.992, 2.31, 0xe2dfd8, milk, 1, 2)
  pane(strip(m, wall - 0.071), 115.412, 47.425, 1.258, 0.366, 0x99958e, 2)
  for (const t of [114.738, 116.086]) f.ledge(0xaba597, t, 46.071, 0.391, 0.095, 0.043, 0.081)
  apron(j, 115.412, 2.907, wall, 45.992)
  const inner = strip(m, 11.522)
  door(inner, x, 46.687, 0xc2bca8, milk)
  inner.face('flat', iron, x - 0.112, 48.144, 0.224, 0.221, 0.084)
  inner.face('flat', iron, x - 0.175, 46.968, 0.35, 0.088, 0.081)
  steps(j, x, 1.29, 10.486, 1.214, 46.687, 0x483f3e)
  landing(j, 116.859, 118.288, 10.486, 11.522, 46.687, 0x645144)
  block(j, linen, 116.859, 118.288, 10.166, 11.526, upper, eave)
  door(f, x, upper, 0xc1beb2, milk)
  for (const t of [116.913, 118.214]) {
    block(j, milk, t - 0.051, t + 0.051, 8.993, 9.102, base, upper)
    const arc = (n: number) =>
      m.pt(x + (t - x) * Math.cos((n * Math.PI) / 12), 48.524 + 0.414 * Math.sin((n * Math.PI) / 12), -9)
    for (let i = 0; i < 6; i++) m.b.rod(milk, arc(i), arc(i + 1), 0.059)
  }
  landing(j, 116.866, 118.292, 8.999, 10.17, upper, linen)
  rail(j, 116.888, 118.282, upper, 9.034, milk)
  // The upper stair runs across the facade, clear of the mapped tree.
  const across = new Wall(m.b, ...point(m, 118.292, -8.999), ...point(m, 118.292, -10.17))
  const run = 3.639,
    foot = 45.697
  portalSteps(across, upper, run, j.near, j.access, [], linen, foot)
  for (const t of [0, run / 2, run]) {
    across.ledge(milk, 0.022, upper + ((foot - upper) * t) / run + 0.496, 0.095, 1.07, 0.111, t)
  }
  for (const a of [0.14, 0.926]) m.b.rod(milk, across.pt(0, upper + a, 0), across.pt(0, foot + a, run), 0.12)
  m.b.quad(
    'flat',
    0xbfbda8,
    across.pt(0, upper + 0.898, 0),
    across.pt(0, foot + 0.898, run),
    across.pt(0, foot + 0.169, run),
    across.pt(0, upper + 0.169, 0),
  )
}
function cobaltArch(j: Job) {
  const { m, item, near, base } = j,
    l = 94.13,
    r = 101.259,
    w = 9.61
  const x = 94.992,
    y = 51.376,
    g = 98.413
  house(
    j,
    blue,
    54.14,
    [
      [l, 14.901],
      [95.686, 14.901],
      [95.686, w],
      [97.003, w],
      [97.003, 10.188],
      [99.823, 10.188],
      [99.823, w],
      [r, w],
    ],
    item.p.slice(4),
  )
  block(j, blue, 97.003, 99.823, w, 10.194, 50.523, 54.14)
  block(j, blue, 96.556, 100.235, 9.104, 9.632, 50.992, 54.244)
  block(j, blue, 95.686, r, 9.293, 9.84, 54.139, 54.296)
  const upper = strip(m, 9.104)
  upper.face('flat', red, 96.987, 51.684, 2.825, 2.253, 0.018)
  for (const [t, width] of [
    [97.397, 0.681],
    [98.39, 1.195],
    [99.4, 0.693],
  ])
    pane(upper, t, 51.781, width, 2.057, milk, 1, true, 44)
  upper.ledge(iron, 98.392, 51.684, 2.97, 0.091, 0.394, 0.219)
  grille(strip(m, 8.714), 98.392, 51.697, 2.925, iron, near)
  const f = strip(m, w)
  for (const t of [96.347, 100.537]) {
    f.face('flat', red, t - 0.374, 48.393, 0.748, 1.634, 0.016)
    pane(f, t, 48.467, 0.654, 1.509, linen, 1, true)
    f.ledge(red, t, 48.364, 0.843, 0.082, 0.128, 0.064)
  }
  garage(strip(m, 10.188), g, 48.055, 2.571, 0xb3412d, 0x4d3846, 5, 2, 2.312)
  for (const t of [97.844, 98.991]) strip(m, 10.188).face('flat', iron, t - 0.173, 48.23, 0.346, 0.162, 0.072)
  apron(j, g, 3.17, 10.188, 48.055)
  const arch = strip(m, 9.568)
  block(j, blue, l, 94.302, 9.568, 14.903, base, 50.977)
  block(j, blue, 95.678, 95.838, 9.568, 10.062, base, 51.56)
  const arc = (n: number, out: number) =>
    arch.pt(x - 0.69 * Math.cos((Math.PI * n) / 14), 50.347 + 0.716 * Math.sin((Math.PI * n) / 14), out)
  for (let i = 0; i < 14; i++) {
    const t = (n: number) => arch.pt(x - 0.69 * Math.cos((Math.PI * n) / 14), 51.414 + (0.179 * n) / 14)
    m.b.quad('flat', blue, arc(i, 0), arc(i + 1, 0), t(i + 1), t(i))
    m.b.quad('flat', blue, arc(i, 0), arc(i, -0.221), arc(i + 1, -0.221), arc(i + 1, 0))
  }
  j.parts.push(volume(m, x, -9.686, 1.39, 0.224, 50.934, 51.435))
  steps(j, x, 1.259, 13.784, 4.443, y, 0xb3a295)
  landing(j, l, 95.686, 13.784, 14.901, y, 0xc29673)
  const back = strip(m, 14.901)
  door(back, x, y, 0xb06d34, 0x643f33)
  block(j, blue, l, 95.692, 13.288, 15.001, 53.884, 54.137)
  m.b.rod(0xa15535, m.pt(95.567, 49.371, -9.59), m.pt(95.567, y + 0.944, -13.788), 0.041)
  if (near) {
    for (let t = 95.674; t < r; t += 0.182) m.b.rod(0x993f2d, m.pt(t, 54.31, -9.329), m.pt(t, 54.485, -9.717), 0.124)
    for (let t = l; t < 95.686; t += 0.186) m.b.rod(0x9a4d38, m.pt(t, 54.144, -13.276), m.pt(t, 54.261, -13.861), 0.128)
  }
}
function fireEscape(j: Job) {
  const { m, near, item } = j,
    l = 84.977,
    r = 94.115,
    q = 15.497,
    x = 89.619
  const f = strip(m, q),
    cream = 0xc8b9a8,
    railColor = 0x655850
  house(
    j,
    cream,
    53.334,
    [
      [l, q],
      [88.44, q],
      [88.44, q + 0.286],
      [90.809, q + 0.286],
      [90.809, q],
      [r, q],
    ],
    item.p.slice(4).concat(item.p.slice(0, 2)),
  )
  const upper = strip(m, 15.217)
  const rear = item.p.slice(4).concat(item.p.slice(0, 2))
  shell(m.b, j.parts, [point(upper, l, 0), point(upper, r, 0), ...rear], 53.334, 59.2, 0xb45b46)
  block(j, 0xb1523e, l, r, 15.128, 15.693, 59.2, 59.396)
  if (near) siding(upper, l, r, 53.391, 59.341, 0x813d33, 0.149)
  // The measured driveway flattens around 50.2 m. The existing
  // hillside crosses its high corner, so keep both thresholds on one
  // apron just above that corner to keep the left garage clear.
  const y = 51.094
  for (const t of [86.884, 92.36]) {
    garage(f, t, y, 2.588, 0xd5b9a7, 0x794439, 5, 2, 2.079)
    if (near)
      for (let row = 0; row < 5; row++)
        for (const sign of [-1, 1]) {
          const x = t + sign * 0.647,
            v = y + 0.128 + row * 0.416
          f.face('flat', 0x936759, x - 0.447, v, 0.894, 0.159, 0.074)
          f.face('flat', 0xd5b9a7, x - 0.414, v + 0.027, 0.828, 0.105, 0.078)
          if (row === 0) f.face('flat', 0x58433d, x - 0.154, v, 0.308, 0.159, 0.081)
        }
  }
  const entry = strip(m, q + 0.286)
  entry.face('flat', 0x75584a, 88.45, y - 0.174, 2.325, 2.474, 0.025)
  door(entry, x, y, 0xe6d6bc, 0x774334)
  for (let i = 0; i < 3; i++) {
    const v = y + 0.442 + i * 0.573
    entry.face('flat', 0x7b433b, x - 0.16, v - 0.15, 0.32, 0.313, 0.079)
    entry.face('flat', linen, x - 0.101, v - 0.096, 0.202, 0.198, 0.086)
    entry.face('flat', 0x734336, x - 0.051, v - 0.053, 0.102, 0.105, 0.09)
  }
  apron(j, 89.531, 9.009, q + 0.303, y, 0xb8afa2, 7.148)
  // The photo shows a long lower gallery and two shorter upper sections.
  for (const [h, a, b] of [
    [53.325, 85.61, 93.514],
    [56.22, 86.67, 92.385],
  ]) {
    const dz = h < 55 ? 14.135 : 14.385
    block(j, railColor, a, b, dz, 15.24, h - 0.103, h)
    rail(j, a, b, h, dz, 0x8b8680)
    for (const t of h < 55 ? [87.335, 91.629] : [88.06, 91.008]) {
      pane(upper, t, h + 0.046, 2.101, 2.07, iron, 2, false, h < 55 ? 46 : 44)
      if (h > 55) {
        upper.face('flat', 0xb5a99c, t - 1.0, h + 0.138, 2, 1.881, 0.046)
        if (near)
          for (let k = 0; k < 20; k++)
            upper.face('flat', 0xab9d8c, t - 0.955 + k * 0.099, h + 0.148, 0.015, 1.87, 0.049)
      }
      upper.face('flat', iron, t - 0.022, h + 0.061, 0.044, 2.064, 0.053)
    }
  }
  for (const t of [89.218, 89.931]) m.b.rod(0x9a8b81, m.pt(t, 56.19, -14.267), m.pt(t, 59.718, -14.267), 0.041)
  for (const t of [88.729, 89.437]) m.b.rod(0x99928d, m.pt(t, 56.254, -14.05), m.pt(t + 1.59, 53.42, -14.05), 0.051)
  if (near)
    for (let i = 0; i < 12; i++) {
      m.ledge(0x9b9491, 89.574, 56.259 + i * 0.303, 0.719, 0.037, 0.041, -14.267)
      m.ledge(0x96918b, 89.09 + (1.579 * i) / 12, 56.257 - (2.835 * i) / 12, 0.702, 0.032, 0.078, -14.05)
    }
  block(j, cream, 84.72, 84.966, 7.662, 15.516, 49, 51.979)
  const side = new Wall(m.b, ...point(m, 84.814, -7.681), ...point(m, 84.814, -15.594))
  grille(side, side.len / 2, 51.98, side.len, oxblood, false)
}
function shingleBays(j: Job) {
  const { m, item, near } = j,
    l = 76.635,
    r = 84.414,
    gray = 0xb4b6b0,
    q = 13.32
  const f = strip(m, q)
  const rear = item.p.slice(6, 18)
  house(
    j,
    gray,
    55.229,
    [
      [l, q],
      [82.28, q],
      [82.28, 14.361],
      [83.822, 14.361],
      [83.822, q],
      [r, q],
    ],
    rear,
  )
  shell(m.b, j.parts, [point(m, l, -12.736), point(m, r, -12.736), ...rear], 55.229, 59.56, gray)
  if (near) {
    siding(f, l, 82.28, 52.132, 55.229, 0x75766e)
    siding(f, 83.822, r, 52.132, 55.229, 0x777972)
  }
  const entry = 83.05,
    level = 52.721
  door(strip(m, 14.361), entry, level, 0x655a52, 0x565048)
  steps(j, entry, 1.41, 13.349, 0.932, level, 0x9e5742, iron, 51.85)
  landing(j, 82.28, 83.822, 13.349, 14.361, level, oxblood)
  apron(j, entry, 1.98, 12.417, 51.85)
  garage(f, 80.206, 52.568, 2.601, 0xe4e0d9, 0xc9c3b7, 4, 1)
  for (const t of [79.61, 80.734])
    for (let k = 0; k < 3; k++) f.face('flat', 0x797c77, t + k * 0.101 - 0.13, 54.023, 0.046, 0.065, 0.074)
  apron(j, 80.206, 3.29, q, 52.568)
  pane(f, 77.813, 53.412, 1.291, 1.126, 0xdfdcd4, 2)
  for (const t of [78.619, 82.403]) {
    bay(j, t, 3.711, 12.738, 55.196, 4.364, gray, milk, 56.374, 1.779, true)
    if (near)
      for (let i = 0; i < 3; i++) {
        const y = 58.49 + i * 0.189
        for (let k = 0; k < 13; k++) {
          const u = t - 0.835 + 0.14 * k
          m.b.triangle(
            'flat',
            0x919591,
            m.pt(u - 0.068, y, -12.137),
            m.pt(u + 0.068, y, -12.137),
            m.pt(u, y - 0.082, -12.137),
          )
        }
      }
  }
  block(j, milk, l, r, 12.517, 12.897, 59.56, 59.688)
  for (const t of [77.324, 78.474]) {
    block(j, 0x93523f, t - 0.178, t + 0.178, 12.34, 12.744, 52.54, 53.252)
    m.b.solid('crown', 0x556042, ...m.pt(t, 53.546, -12.54), 0.618, 0.844, 0.61)
  }
  plant(j, 77.824, 8.118, 5.995, 3.143)
}
function blueBay(j: Job) {
  const { m, item, base, near } = j,
    l = 68.161,
    r = 75.985,
    q = 13.516
  const f = strip(m, q),
    h = 60.784
  house(
    j,
    powder,
    h,
    [
      [l, q],
      [r, q],
    ],
    item.p.slice(2),
  )
  pitched(j, l, 71.478, r, 12.649, 21.714, h, 63.48, powder, milk)
  pane(strip(m, 12.65), 71.464, 60.989, 1.004, 1.675, milk, 1, true)
  if (near) siding(f, l, r, 53.933, h, 0x56677d, 0.216)
  const t = 70.66,
    y = 57.727
  door(f, t, y, 0x61748f, milk)
  pane(f, t, y + 0.934, 0.785, 1.129, milk, 2, true)
  // Door glass sits beyond the door slab.
  f.face('flat', 0x51606e, t - 0.353, y + 1.063, 0.706, 0.946, 0.078)
  f.ledge(milk, t, y + 1.469, 0.759, 0.032, 0.04, 0.083)
  if (near) for (let i = -4; i < 5; i++) f.face('flat', iron, t + i * 0.066 - 0.008, y + 1.064, 0.016, 0.932, 0.091)
  pane(f, 69.108, 58.25, 1.014, 1.741, milk, 1, true)
  bay(j, 73.708, 3.566, q, 57.234, 3.445, powder, milk, 58.075, 2.251)
  garage(f, 73.608, 54.475, 2.49, 0x93a6c2, milk, 1, 2)
  for (const x of [73.016, 74.186]) {
    f.face('flat', 0x485267, x - 0.475, 55.833, 0.951, 0.746, 0.077)
    for (const u of [-0.234, 0, 0.234]) f.face('flat', milk, x + u, 55.833, 0.026, 0.746, 0.088)
    f.face('flat', milk, x - 0.475, 56.218, 0.951, 0.029, 0.088)
    if (near) for (let k = -3; k <= 3; k++) f.face('flat', 0x687d9c, x + k * 0.137, 54.524, 0.014, 1.226, 0.077)
  }
  for (const x of [72.274, 74.942]) f.ledge(milk, x, 55.59, 0.139, 2.626, 0.123, 0.113)
  f.ledge(milk, 73.608, 56.825, 2.815, 0.146, 0.124, 0.117)
  apron(j, 73.608, 3.33, q, 54.475)
  steps(j, t, 1.249, 12.362, 3.699, y, 0x687587, milk)
  landing(j, l, 71.93, 12.362, q, y, powder)
  for (const [a, b] of [
    [l, t - 0.624],
    [t + 0.624, 71.93],
  ]) {
    rail(j, a, b, y, 12.362, milk)
    block(j, 0x6b8298, a, b, 12.388, q, base, y - 0.178)
  }
  for (const x of [t - 0.658, t + 0.658]) m.ledge(milk, x, y + 0.496, 0.125, 1.118, 0.126, -12.369)
  // Short pickets stop before the stairs.
  for (const t of [68.28, 69.583]) m.ledge(milk, t, 56.358, 0.105, 1.987, 0.086, -7.547)
  for (let i = 0; i < 8; i++) m.ledge(milk, 68.349 + 0.165 * i, 56.328, 0.107, 1.538, 0.057, -7.547)
  m.ledge(milk, 68.929, 56.743, 1.381, 0.101, 0.078, -7.541)
  j.parts.push(volume(m, 68.935, -7.547, 1.395, 0.119, 55.334, 57.291))
  plant(j, 68.89, 9.664, 5.272, 2.544)
}
function shadedPorch(j: Job) {
  const { m, item, base, near } = j,
    l = 58.61,
    r = 66.862,
    h = 64.235,
    c = 0x745947,
    trim = 0xdaceb6
  const q = 14.327
  house(
    j,
    c,
    h,
    [
      [l, q],
      [r, q],
    ],
    item.p.slice(4).concat(item.p.slice(0, 2)),
  )
  // Use the middle of the under-canopy roof band as a guide. The
  // overhanging tree masks the eave and the rear slope in street views.
  pitched(j, l, 62.688, r, 13.639, 23.908, h, 66.47, c, trim)
  const f = strip(m, q)
  if (near) {
    siding(f, l, r, 57.245, h, 0x433731, 0.14)
    for (let row = 0; row < 15; row++)
      for (let k = 0; k < 21; k++)
        f.face('flat', 0x503929, l + 0.096 + k * 0.385 + (row % 2) * 0.17, 61.036 + row * 0.14, 0.013, 0.138, 0.014)
  }
  const t = 62.587,
    y = 60.966
  door(f, t, y, 0x334047, milk)
  for (const x of [62.135, 63.059]) f.ledge(trim, x, 62.178, 0.036, 2.305, 0.045, 0.071)
  pane(f, 60.154, 61.299, 1.343, 1.894, trim, 2, true)
  pane(f, 65.098, 61.295, 1.586, 2.131, trim, 2, true)
  const drive = 65.137
  garage(f, drive, 57.874, 2.457, 0x3c4147, 0x343439, 1, 2)
  for (const t of [64.538, 65.736]) {
    f.face('flat', 0x696762, t - 0.439, 59.298, 0.878, 0.644, 0.076)
    f.face('flat', 0x393538, t - 0.019, 59.298, 0.038, 0.644, 0.085)
    f.face('flat', 0x393538, t - 0.439, 59.59, 0.878, 0.038, 0.086)
  }
  apron(j, drive, 3.146, q, 57.874)
  steps(j, t, 1.147, 13.136, 4.881, y, 0x85918f, milk)
  landing(j, 59.693, 63.671, 13.136, q, y, trim)
  block(j, c, 59.632, 61.956, 13.139, q, base, y)
  for (const x of [59.769, 63.512, 66.655]) block(j, trim, x - 0.064, x + 0.064, 13.057, 13.192, y, h - 0.5)
  block(j, c, 59.615, 66.818, 12.916, q, 63.491, 63.686)
  for (const x of [63.668, 66.696]) f.ledge(trim, x, 60.139, 0.104, 6.491, 0.135, 0.131)
  block(j, trim, 58.558, 61.352, 7.515, 8.246, 57.48, 59.146)
  plant(j, 59.714, 9.048, 10.721, 4.53)
  if (near)
    for (let k = 0; k < 4; k++)
      m.b.solid('crown', k % 2 ? 0x434d2a : 0x4c5c36, ...m.pt(58.989 + k * 0.794, 59.589, -8.29), 1.279, 1.658, 1.016)
}
function redGable(j: Job) {
  const { m, item, near } = j,
    l = 41.226,
    r = 48.392,
    q = 14.478,
    h = 71.985
  house(
    j,
    linen,
    h,
    [
      [l, q],
      [r, q],
    ],
    item.p.slice(3).concat([item.p[0]]),
  )
  pitched(j, l, 44.816, r, 13.286, 22.581, h, 74.78, linen, oxblood)
  const f = strip(m, q)
  if (near) siding(f, l, r, 65.578, h, 0xa09887, 0.154)
  pane(strip(m, 13.286), 44.815, 72.315, 1.121, 1.506, oxblood, 1, true)
  door(f, 44.973, 68.331, 0x392b29, oxblood)
  pane(f, 42.854, 68.614, 1.502, 1.967, oxblood, 1, true)
  door(f, 47.243, 65.763, 0xddd2c2, oxblood)
  f.face('flat', milk, 46.933, 66.821, 0.62, 0.931, 0.083)
  bay(j, 46.898, 2.777, q, 68.254, 3.496, linen, oxblood, 69.015, 2.19)
  const t = 43.097,
    y = 68.331
  // The reference shows only a short stair above a bare, cut bank.
  // Follow the measured terrace with a graded surface to that stair.
  apron(j, 44.951, 8.217, 14.51, 65.763, 0x997b61, 7.238)
  const foot = 64.979
  steps(j, t, 1.254, 13.352, 3.421, y, oxblood, oxblood, foot)
  landing(j, l, 45.813, 13.352, 14.478, y, linen)
  for (const [a, b] of [
    [l, t - 0.627],
    [t + 0.627, 45.813],
  ])
    rail(j, a, b, y, 13.339, oxblood)
  for (const x of [41.263, 42.394, 43.809, 45.72])
    block(j, oxblood, x - 0.046, x + 0.046, 13.416, 13.524, 64.983, y - 0.179)
}
function charcoal(j: Job) {
  const { m, item, near } = j,
    l = 29.649,
    r = 36.88,
    q = 15.367,
    h = 76.645,
    c = 0x454851
  house(
    j,
    c,
    h,
    [
      [l, q],
      [r, q],
    ],
    item.p.slice(2),
  )
  pitched(j, l, 33.573, r, 15.041, 31.705, h, 79.39, c, 0x444245)
  const f = strip(m, q)
  for (const x of [30.911, 32.796]) pane(f, x, 71.447, 1.347, 2.339, milk, 2, true)
  pane(f, 32.926, 74.484, 1.207, 1.674, milk, 1, true)
  bay(j, 35.315, 2.778, q, 71.203, 5.416, c, 0xd4d2ce, 71.629, 2.02)
  pane(strip(m, q - 0.573), 35.314, 74.243, 1.25, 1.593, milk, 1, true)
  garage(f, 34.936, 68.454, 2.777, 0x56565a, 0x686662, 4)
  apron(j, 35.251, 3.701, q, 68.454)
  // Separate block beneath the front terrace, confirmed by a low
  // plane at 70.2 m between depths 10 and 13 m.
  block(j, 0x575558, 29.774, 33.357, 9.434, 13.543, 65.578, 70.207)
  garage(strip(m, 9.434), 31.572, 68.281, 2.719, 0x737171, 0x626065, 1, 1, 1.903)
  apron(j, 31.572, 3.521, 9.434, 68.281)
  strip(m, 9.434).face('flat', 0x4b4847, 32.349, 68.845, 0.384, 0.076, 0.067)
  for (const x of [29.845, 31.544, 33.294]) m.ledge(0x555254, x, 70.698, 0.132, 1.017, 0.141, -9.479)
  for (let k = 0; k < 3; k++) m.ledge(0x524f51, 31.571, 70.395 + k * 0.362, 3.596, 0.164, 0.135, -9.467)
  j.parts.push(volume(m, 31.571, -9.467, 3.586, 0.141, 70.207, 71.186))
  plant(j, 37.934, 10.19, 4.716, 2.858)
  if (near)
    for (let k = 0; k < 4; k++)
      m.b.solid(
        'crown',
        k % 2 ? 0x9d3143 : 0x486138,
        ...m.pt(29.638 + k * 0.209, 70.856 + k * 0.107, -9.642),
        0.692,
        0.98,
        0.729,
      )
}

const models = {
  '0081358': creamStair,
  '0135624': cobaltArch,
  '0054158': fireEscape,
  '0074479': shingleBays,
  '0146445': blueBay,
  '0145223': shadedPorch,
  '0155897': redGable,
  '0086482': charcoal,
}
export function bernalNext20(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -788.38, 5223.97, -937.93, 5211.7),
    parts: Part[] = []
  models[id]({ m, item, base: item.base - 1.36, parts, near, access: near ? access : undefined })
  return recordProfile(item, parts)
}
