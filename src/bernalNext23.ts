// North Esmeralda, across from the Bradford and Peralta junction.
// t runs east along the apartment fronts. q increases into the lots.
// Elevations are metres from the 2023 USGS survey.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { point, panel, shell, volume, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const sites = {
  '0044420': [-854.26, 5316.39, 12],
  '0046441': [-854.26, 5316.39, 10],
  '0047312': [-846.2, 5332.99, 8],
  '0049212': [-837.4, 5334.02, 8],
  '0099662': [-872.47, 5332.83, 4],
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
// Raise local paving where the base terrain is below a driveway.
// Taper the side shoulders to grade, keeping the walking mesh continuous.
function apron(j: Job, t: number, w: number, q: number, y: number, c = 0xb8aea1, start = 6.194) {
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
function planter(j: Job, t: number, q: number, w: number, d: number, h: number, leaf: number) {
  const { m } = j
  const y = m.b.at(...point(m, t, -q))
  block(j, 0xa35940, t - w / 2, t + w / 2, q - d / 2, q + d / 2, y - 0.4, y + 0.253)
  for (const sign of [-1, 1]) {
    m.b.solid(
      'crown',
      leaf,
      ...m.pt(t + sign * w * 0.052, y + 0.161 + h * 0.423, -q + sign * d * 0.226),
      w * 1.127,
      h,
      d * 0.665,
    )
  }
}
function salmon(j: Job) {
  const { m, item } = j,
    c = 0x75acd8,
    pink = 0xd78272,
    blue = 0x3f6295,
    q = 9.521
  const rear = item.p.slice(2)
  const f = strip(m, q)
  house(
    j,
    c,
    76.009,
    [
      [-6.205, q],
      [-5.802, q],
      [-5.802, 10.594],
      [-3.293, 10.594],
      [-3.293, q],
      [1.337, q],
    ],
    rear,
  )
  const g = strip(m, 8.878)
  shell(m.b, j.parts, [point(g, -6.205, 0), point(g, 1.337, 0), ...rear], 76.009, 79.35, c)
  roof(m.b, [point(g, -6.205, 0), point(g, 1.337, 0), point(f, 1.337, 0), point(f, -6.205, 0)], 76.009, c)
  if (j.near) siding(g, -6.205, 1.337, 76.028, 79.35, 0x598fbe)
  for (const y of [76.573, 78.757]) g.ledge(pink, -2.433, y, 5.804, 0.297, 0.244, 0.115)
  for (const t of [-5.196, 0.327]) g.ledge(pink, t, 77.665, 0.299, 2.22, 0.245, 0.115)
  for (const t of [-3.989, -0.977]) {
    g.face('flat', blue, t - 0.894, 76.876, 1.788, 1.596, 0.021)
    pane(g, t, 76.998, 1.554, 1.365, pink, 2)
  }
  garage(f, -0.592, 73.527, 2.593, 0x6084a0, blue, 5, 3)
  for (const t of [-1.933, 0.749]) f.ledge(pink, t, 74.659, 0.084, 2.481, 0.092, 0.039)
  apron(j, -0.592, 2.835, q, 73.527)
  door(strip(m, 10.594), -4.812, 73.569, blue)
  apron(j, -4.812, 1.552, 10.594, 73.569)
  for (const x of [-5.947, -3.089]) m.ledge(blue, x, 74.787, 0.093, 2.573, 0.097, -7.867)
  for (let i = 0; i < 7; i++) m.ledge(blue, -5.947 + i * 0.478, 75.977, 0.077, 0.109, 1.833, -8.686)
  planter(j, -2.905, 7.948, 1.368, 1.967, 0.713, 0x505e39)
  if (j.near)
    for (let i = 0; i < 12; i++) {
      const t = -3.374 + 0.384 * Math.sin(i * 2.13),
        h = 74.255 + i * 0.141
      m.b.solid('crown', i % 3 ? 0x5a713c : 0xad3e61, ...m.pt(t, h, -8.527), 0.476, 0.473, 0.489)
    }
}
const row = {
  '0046441': {
    l: 1.405,
    r: 10.629,
    q: 11.109,
    base: 73.585,
    top: 81.35,
    body: 0xd5c6ae,
    trim: 0xe6e0ce,
    frame: 0x483c32,
    paint: 0xdbc6a4,
    garage1: 3.027,
    garage2: 8.992,
    door: 5.648,
  },
  '0044420': {
    l: 10.629,
    r: 19.885,
    q: 11.195,
    base: 73.38,
    top: 81.37,
    body: 0xe6e8e2,
    trim: 0x4e4242,
    frame: 0x202b2b,
    paint: 0xebeae4,
    garage1: 12.367,
    garage2: 18.127,
    door: 14.735,
  },
  '0047312': {
    l: 19.885,
    r: 28.766,
    q: 11.119,
    base: 72.999,
    top: 81.4,
    body: 0xacafb0,
    trim: 0x8e443e,
    frame: 0xe5e5de,
    paint: 0xa1544e,
    garage1: 21.558,
    garage2: 27.129,
    door: 23.955,
  },
} as const

// Paired steel platforms. Keep the stringers, ladder and roof returns
// separate from the glazing so the windows remain visible at an angle.
function escape(j: Job, t: number, q: number, y: number, top: number) {
  const { m, near } = j,
    c = 0x656866,
    l = t - 1.777,
    r = t + 1.777,
    h = y + 2.565
  for (const v of [y, h]) {
    block(j, c, l, r, q - 0.897, q, v - 0.078, v)
    grille(strip(m, q - 0.897), t, v, r - l, c, near)
    for (const x of [l, r]) {
      m.b.rod(c, m.pt(x, v + 0.92, 0.889 - q), m.pt(x, v + 0.92, -q), 0.038)
      m.b.rod(c, m.pt(x, v - 0.695, 0.045 - q), m.pt(x, v - 0.048, 0.861 - q), 0.063)
      if (near) for (let k = 1; k < 6; k++) m.b.post(c, ...m.pt(x, v, 0.147 * k - q), 0.936, 0.024)
    }
  }
  const dx = 0.685,
    lower = t - 0.482,
    upper = t + 0.472
  for (const x of [lower, lower + dx]) m.b.rod(c, m.pt(x, y, 0.712 - q), m.pt(x + upper - lower, h, 0.712 - q), 0.061)
  if (near)
    for (let i = 0; i <= 10; i++) {
      const x = lower + ((upper - lower) * i) / 10
      m.b.rod(c, m.pt(x, y + ((h - y) * i) / 10, 0.714 - q), m.pt(x + dx, y + ((h - y) * i) / 10, 0.714 - q), 0.05)
    }
  const ladder = t - 0.577
  for (const x of [ladder, ladder + 0.523]) {
    m.b.rod(c, m.pt(x, h, 0.482 - q), m.pt(x, top + 0.356, 0.482 - q), 0.043)
    if (near) {
      const cap = (a: number) => m.pt(x, top + 0.36 + 0.279 * Math.sin(a), 0.219 - q + 0.271 * Math.cos(a))
      for (let i = 0; i < 6; i++) m.b.rod(c, cap((i * Math.PI) / 6), cap(((i + 1) * Math.PI) / 6), 0.046)
      m.b.rod(c, cap(Math.PI), m.pt(x, top, -q - 0.056), 0.044)
    }
  }
  if (near)
    for (let i = 0; i < 9; i++)
      m.b.rod(
        c,
        m.pt(ladder, h + 0.158 + i * 0.31, 0.484 - q),
        m.pt(ladder + 0.523, h + 0.158 + i * 0.31, 0.484 - q),
        0.038,
      )
}
function apartment(j: Job, id: keyof typeof row) {
  const { m, item, near } = j
  const { l, r, q, base, top, body, trim, frame, paint, garage1, garage2, door: entry } = row[id]
  const cream = id === '0046441',
    white = id === '0044420'
  const t = (l + r) / 2,
    w = r - l,
    deep = q + 1.171,
    ceiling = base + 2.427
  const rear = cream ? item.p.slice(0, 8) : white ? item.p.slice(7).concat(item.p.slice(0, 5)) : item.p.slice(2)
  const f = strip(m, q),
    g = strip(m, deep)
  house(
    j,
    body,
    ceiling,
    [
      [l, q],
      [t - 1.335, q],
      [t - 1.335, deep],
      [t + 1.335, deep],
      [t + 1.335, q],
      [r, q],
    ],
    rear,
  )
  const upper = [point(f, l, 0), point(f, r, 0), ...rear]
  shell(m.b, j.parts, upper, ceiling, top, body)
  roof(
    m.b,
    [point(f, t - 1.335, 0), point(f, t + 1.335, 0), point(g, t + 1.335, 0), point(g, t - 1.335, 0)],
    ceiling,
    body,
  )
  if (cream && near) siding(f, l, r, ceiling, top, 0xb1a186, 0.133)
  if (white && near) {
    for (let x = l + 1.513; x < r - 0.2; x += 1.513) f.face('flat', 0xc5c6c5, x, ceiling, 0.017, top - ceiling, 0.016)
    for (const y of [76.437, 77.965, 79.234, 80.625]) f.face('flat', 0xc5c6c5, l, y, w, 0.017, 0.016)
  }
  f.ledge(trim, t, top - 0.072, w + 0.12, 0.173, 0.245, 0.099)
  if (white)
    for (const x of [l + 0.097, r - 0.097]) f.ledge(trim, x, (top + ceiling) / 2, 0.191, top - ceiling, 0.122, 0.037)
  for (const x of [garage1, garage2]) {
    const y = x === garage1 ? base : base - (cream ? 0.021 : white ? 0.167 : 0.322)
    garage(f, x, y, cream ? 2.573 : 2.476, paint, body)
    for (let i = 1; i < 5; i++)
      f.face('flat', cream ? 0xc2aa87 : white ? 0xd7d7d1 : 0x894440, x - 1.22, y + i * 0.441, 2.44, 0.015, 0.061)
    if (cream) f.face('flat', 0x3e4141, x - 0.382, y + 1.391, 0.764, 0.266, 0.074)
    else if (!white)
      for (let i = -1; i <= 1; i++) f.face('flat', 0x423033, x + i * 0.772 - 0.336, y + 1.443, 0.672, 0.351, 0.074)
    apron(j, x, 2.78, q, y)
  }
  door(g, entry, base + 0.032, white ? 0x43352e : 0x7d332a, white ? milk : body)
  if (!white) g.face('flat', 0x532f2c, entry - 0.366, base + 0.876, 0.732, 1.184, 0.074)
  if (white) {
    door(g, 15.959, base + 0.032, milk)
    for (const y of [base + 0.436, base + 1.914]) g.face('flat', iron, 15.754, y, 0.41, 0.071, 0.079)
  } else {
    // Both side panels are narrower than the main entrance. Keep access
    // clear even where the planters obscure the panel base in the photos.
    const side = cream ? 6.78 : 25.108
    g.face('flat', cream ? 0xc1ab8d : 0x673a34, side - 0.441, base + 0.029, 0.882, 2.215, 0.036)
    g.face('flat', cream ? 0xd8c5a3 : 0x8f4038, side - 0.394, base + 0.05, 0.788, 2.109, 0.047)
  }
  // The vestibule shares one continuous apron.
  apron(j, t, 2.636, deep, base + 0.032, white ? 0xbab4a9 : 0xb2866e)
  const deck = top - 5.124
  for (const y of [deck + 0.266, deck + 2.831]) {
    for (const x of [t - 1.944, t + 1.944]) {
      pane(f, x, y, white ? 2.52 : 2.334, 1.484, frame, 1, false, white ? 44 : 47)
      for (const sign of [-1, 1]) f.face('flat', frame, x + sign * (white ? 0.654 : 0.481), y, 0.047, 1.484, 0.054)
    }
  }
  escape(j, t, q, deck, top)
  for (const s of [-1, 1])
    planter(
      j,
      t + s * 1.412,
      8.236,
      0.47,
      2.602,
      cream ? 0.816 : white ? 0.707 : 0.431,
      cream ? 0x725642 : white ? 0xab8b58 : 0x78824b,
    )
}
function cottage(j: Job) {
  const { m, near, item } = j,
    green = 0xc1ddae,
    q = 11.22,
    eave = 77.01,
    f = strip(m, q),
    pink = 0xb491b4
  house(
    j,
    green,
    eave,
    [
      [29.585, q],
      [36.495, q],
    ],
    item.p.slice(4),
  )
  pitched(j, 29.567, 33.606, 36.527, q - 0.122, 26.42, eave, 78.22, green, milk)
  garage(f, 31.192, 72.413, 2.438, pink, green, 4)
  for (const x of [30.637, 31.75]) f.face('flat', 0x4d3d53, x - 0.51, 73.646, 1.021, 0.371, 0.083)
  apron(j, 31.192, 2.798, q, 72.413)
  door(f, 33.344, 72.36, 0x868180, milk)
  apron(j, 33.344, 1.184, q, 72.36)
  for (const [x, w] of [
    [30.515, 0.599],
    [31.637, 1.054],
    [32.738, 0.587],
  ])
    pane(f, x, 75.031, w, 1.558, milk, 1, true)
  f.face('flat', 0x62675b, 33.358, 77.211, 0.498, 0.24, 0.154)
  block(j, green, 34.04, 36.47, 9.468, q, j.base, 75.478)
  const h = strip(m, 9.468)
  pane(h, 35.264, 73.431, 1.019, 1.038, milk)
  pitched(j, 34.025, 35.258, 36.481, 9.392, q, 75.478, 76.043, green, milk)
  f.ledge(green, 33.462, 74.671, 1.298, 0.15, 1.101, 0.618)
  for (const x of [32.913, 33.948]) m.b.rod(milk, f.pt(x, 74.061, 0.038), f.pt(x, 74.625, 1.094), 0.067)
  block(j, 0x765d45, 34.243, 39.188, 7.533, 7.657, 71.105, 73.426)
  if (near) for (let x = 34.29; x < 39.18; x += 0.174) m.ledge(0x5d4939, x, 72.406, 0.017, 2.079, 0.058, -7.536)
  planter(j, 35.494, 8.656, 1.515, 0.96, 1.109, 0x5e7635)
}
export function bernalNext23(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -867.05, 5342.3, -839.76, 5344.86),
    parts: Part[] = []
  const j = { m, item, near, parts, base: item.base - 1.52, access: near ? access : undefined }
  switch (id) {
    case '0099662':
      salmon(j)
      break
    case '0046441':
    case '0044420':
    case '0047312':
      apartment(j, id)
      break
    case '0049212':
      cottage(j)
      break
  }
  return recordProfile(item, parts)
}
