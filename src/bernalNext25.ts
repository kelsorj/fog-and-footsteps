// Nevada below Powhattan. Distances along the street start at the road
// vertex. Reverse both axes on the west so each facade runs left to right.
// Roof strips from USGS 2023, street details from marker_geo, October 2023.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { point, panel, bay, shell, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const sites = {
  '0148139': [-1090.42, 5547.46, 6, -1],
  '0090794': [-1082.0, 5564.95, 4, -1],
  '0120573': [-1094.59, 5564.64, 10, -1],
  '0148229': [-1085.46, 5579.65, 4, -1],
  '0051301': [-1065.21, 5563.87, 8, 1],
  '0106135': [-1057.85, 5585.82, 6, 1],
  '0129199': [-1057.85, 5585.82, 4, 1],
  '0081289': [-1058.86, 5603.07, 5, 1],
} as const
const milk = 0xf3efe6,
  iron = 0x373638
type Job = { m: Wall; item: Building; base: number; parts: Part[]; near: boolean; access?: Access }
function strip(m: Wall, q: number) {
  return panel(m, 0, m.len, -q)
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
  cornice = true,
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
  if (cornice) m.ledge(trim, (l + r) / 2, eave, r - l + 0.127, 0.155, 0.201, -q)
}
// The porch and garage returns belong to the ground ring. Only the
// upper floor can overhang the approach. Keep the old rear vertices.
function body(j: Job, back: Point[], low: Point[], high: Point[], band: number, top: number, base: number, color = base) {
  const ring = (front: Point[]) => [...front.map(([u, q]) => point(j.m, u, -q)), ...back]
  shell(j.m.b, j.parts, ring(low), j.base, band, base)
  shell(j.m.b, j.parts, ring(high), band, top, color)
  roof(j.m.b, ring(high), band - 0.014, color)
}
function gate(f: Wall, x: number, y: number, span: number, c: number, mesh = false) {
  f.face('flat', 0x25272b, x - span / 2, y - 0.24, span, 2.68, 0.034)
  const bars = mesh ? 24 : 8
  for (let i = 0; i <= bars; i++)
    f.ledge(c, x + span * (i / bars - 0.5), y + 1.14, 0.024, 2.55, 0.032, 0.056)
  for (const h of [0, 1.09, 2.35]) f.ledge(c, x, y + h, span, mesh && h === 1.09 ? 0.245 : 0.045, 0.045, 0.061)
  if (!mesh) {
    const petal = (a: number) => {
      const r = 0.44 + 0.21 * Math.cos(6 * a)
      return f.pt(x + r * Math.cos(a), y + 1.09 + 1.43 * r * Math.sin(a), 0.078)
    }
    for (let i = 0; i < 36; i++) f.b.rod(c, petal(i * Math.PI / 18), petal((i + 1) * Math.PI / 18), 0.029)
  }
}
function lights(f: Wall, x: number, y: number, w: number, diamonds = false) {
  for (const k of [-1, 1]) {
    const a = x + k * w * 0.238
    f.face('flat', 0x36434a, a - 0.199 * w, y + 1.77, 0.398 * w, 0.29, 0.074)
    f.face('flat', 0x96968c, a - 0.18, y + 0.12, 0.36, 0.095, 0.073)
    for (let i = 0; i < 4; i++) {
      const t = a + (i - 1.5) * 0.095 * w
      if (diamonds) {
        for (const sign of [-1, 1])
          f.b.rod(milk, f.pt(t - 0.135, y + 1.915 + 0.13 * sign, 0.086), f.pt(t + 0.135, y + 1.915 - 0.13 * sign, 0.086), 0.021)
      } else if (i < 3) f.face('flat', milk, t + 0.032 * w, y + 1.77, 0.032, 0.29, 0.085)
    }
  }
}

// 1062993074729033 and 200192846365264. The upper stair turns
// into shadow, so leave its far end plain.
function olive(j: Job) {
  const { m, item, near, access } = j
  const color = 0x787f70, wall = strip(m, 10.42), upper = strip(m, 9.76)
  const path: Point[] = [[-31.18, 10.42], [-25.46, 10.42], [-25.46, 12.42], [-24, 12.42]]
  body(j, item.p.slice(0, 2), path, [[-31.18, 9.76], [-25.46, 9.76], [-25.46, 12.42], [-24, 12.42]],
    54.91, 58.16, 0x636753, color)
  const step = panel(m, -25.43, -24.05, -12.42)
  portalSteps(step, 55.07, 4.09, near, access, [], 0xaca696, 52.96)
  upper.ledge(milk, -28.32, 58.34, 5.81, 0.12, 0.21)
  upper.ledge(color, -28.32, 58.24, 5.74, 0.19, 0.16)
  if (!near) return
  for (const u of [-29.47, -26.86]) pane(upper, u, 55.98, 2.23, 1.48, milk, 3)
  door(wall, -26.27, 52.89, 0x4a5142)
  wall.face('flat', 0x6d858a, -26.63, 53.96, 0.72, 0.86, 0.071)
  garage(wall, -28.37, 52.476, 2.39, 0xe3dcc3, iron, 1, 1, 2.2)
  for (const d of [-1.17, 0, 1.17]) m.b.rod(0x524f42, wall.pt(-28.37 + d, 54.68, 0.084), wall.pt(-28.37, 52.97, 0.084), 0.045)
  wall.face('flat', 0x3f4037, -30.91, 52.09, 1.18, 2.53, 0.04)
  for (const sign of [-1, 1])
    for (let k = -5; k < 13; k++) {
      const a = Math.max(0, -k * 0.2), b = Math.min(1.14, 2.5 - k * 0.2)
      const p = (s: number) => wall.pt(-30.32 + sign * (s - 0.57), 52.09 + k * 0.2 + s, 0.065)
      m.b.rod(milk, p(a), p(b), 0.038)
    }
}

// 1299532197595160. Three light groups above a recessed white garage
// with a separate closed floral grille.
function mint(j: Job) {
  const { m, item } = j
  const upper = strip(m, 9.22), g = strip(m, 11.33)
  body(j, item.p.slice(2), [[-38.4, 9.52], [-37.68, 9.52], [-37.68, 11.33], [-34.22, 11.33],
    [-34.22, 9.52], [-33.39, 9.52], [-33.39, 9.92], [-31.6, 9.92], [-31.6, 9.52], [-31.26, 9.52]],
    [[-39.26, 9.22], [-31.26, 9.22]], 54.21, 57.73, milk, 0x6f937d)
  upper.ledge(0x608270, -35.26, 57.73, 8.23, 0.18, 0.56, 0.19)
  upper.ledge(milk, -35.26, 54.52, 8.02, 0.67, 0.14, 0.051)
  if (!j.near) return
  for (let x = -39.19; x < -31.26; x += 0.155) upper.face('flat', 0x537964, x, 54.89, 0.014, 2.74, 0.015)
  for (const u of [-37.49, -35.71, -33.93]) pane(upper, u, 54.9, 1.76, 1.78, 0xd4dcce, 1, false, 49)
  garage(g, -35.94, 51.09, 2.94, 0xeceae0, 0x8f9a91, 4, 2)
  lights(g, -35.94, 51.09, 2.94, true)
  gate(strip(m, 9.92), -32.49, 51.596, 1.74, 0xb7b7ab)
}

// 651287340463945. Blue front with a small pediment and recessed
// paneled garage. 1046354133220649 shows the stepped parapet next door.
function west(j: Job, blue: boolean) {
  const { item, m, near } = j
  const [l, div, r, base, y, top, deep, garageX, entry, sy, ey] = blue
    ? [-46.77, -42.62, -39.3, 9.51, 52.14, 55.35, 10.88, -41.06, -44.53, 50.079, 49.401]
    : [-54.34, -50.64, -46.8, 9.55, 51.17, 54.69, 11.12, -48.81, -52.19, 48.981, 48.392]
  const color = blue ? 0x89b6ce : 0x9ca699, trim = blue ? 0x385f75 : milk
  const back = blue ? [...item.p.slice(8), ...item.p.slice(0, 6)] : item.p.slice(2)
  const low: Point[] = [[l, base], [entry - 0.76, base], [entry - 0.76, base + 0.34], [entry + 0.76, base + 0.34],
    [entry + 0.76, base], [div, base], [div, deep], [r - 0.22, deep], [r - 0.22, base], [r, base]]
  body(j, back, low, [[l, 9.12], [div, 9.12], [div, base], [r, base]], y, top, color)
  const f = strip(m, 9.12), g = strip(m, base), h = strip(m, deep), center = (l + div) / 2
  if (blue) {
    pitched(j, l, center, div, 9.08, 10.38, top, 56.56, color, trim)
    m.b.quad('flat', 0x6d6c64, g.pt(div, top), g.pt(r, top), g.pt(r, 56.02, -1.48), g.pt(div, 56.02, -1.48))
    f.b.post(trim, ...f.pt(center, 55.86, 0.058), 0.1, 0.11)
    for (let i = 0; i < 16; i++) {
      const p = (a: number) => f.pt(center + 0.21 * Math.cos(a), 55.88 + 0.21 * Math.sin(a), 0.065)
      f.b.rod(trim, p(i * Math.PI / 8), p((i + 1) * Math.PI / 8), 0.048)
    }
  } else {
    f.ledge(color, center, top + 0.2, div - l, 0.42, 0.24)
    f.ledge(milk, center, top + 0.06, div - l, 0.115, 0.32)
  }
  g.ledge(trim, (r + div) / 2, top, r - div, 0.124, 0.25)
  if (!near) return
  pane(f, center, y + 0.93, blue ? 2 : 1.74, 1.61, trim, blue ? 3 : 2)
  pane(g, (div + r) / 2, y + 0.96, blue ? 1.54 : 1.75, 1.56, trim, 2)
  if (blue) {
    g.ledge(trim, (div + r) / 2, y + 0.83, 1.72, 0.13, 0.29, 0.133)
    gate(strip(m, base + 0.34), entry, ey, 1.5, 0x537285)
  } else strip(m, base + 0.34).face('flat', 0x252122, entry - 0.75, ey - 0.24, 1.5, 2.74, 0.039)
  garage(h, garageX, sy, blue ? 2.5 : 2.65, blue ? 0x507997 : 0xe6e5db, blue ? 0x1b354a : 0xb6b7b0, 5, 2, blue ? 1.82 : 2.03)
}

// The shortest edge in the survey is the outer side of the entry stair,
// not the setback of the gabled house. 349454784250743 looks squarely
// at the yellow balusters and sideways climb to the turquoise door.
function gable(j: Job) {
  const { m, item, near, access } = j
  const f = strip(m, 8.24), trim = 0xcebe83, floor = 52.04
  const front = [point(f, 34.41, 0), point(f, 43.74, 0)]
  shell(m.b, j.parts, [...front, ...item.p.slice(6)], j.base, 55.89, milk)
  pitched(j, 34.29, 39.2, 43.84, 8.24, 22.33, 55.89, 58.08, milk, trim, false)
  const stair = new Wall(m.b, ...point(m, 38.44, -7.72), ...point(m, 38.44, -6.28))
  landing(j, 38.44, 40.11, 6.28, 8.24, floor, milk)
  portalSteps(stair, floor, 2.45, near, access, [], milk, 50.09)
  // The stair skirt is solid. The landing edge blocks a direct climb from the sidewalk.
  const side = strip(m, 6.28)
  side.face('flat', milk, 38.44, 48.78, 1.67, floor - 48.78, 0.004)
  m.b.quad('flat', milk, side.pt(35.99, 49.56), side.pt(38.44, 48.78), side.pt(38.44, floor), side.pt(35.99, 50.21))
  if (access) {
    const add = (l: number, r: number, q: number, d: number, h: number) => {
      const [x, z] = point(m, (l + r) / 2, -(q + d) / 2)
      access.colliders.push(access.walker.box(x, (48 + h) / 2, z, r - l, h - 48, d - q, m.yaw))
    }
    add(38.47, 40.11, 6.31, 8.21, floor - 0.1)
    add(35.99, 40.11, 6.21, 6.32, floor + 0.9)
    add(40.04, 40.14, 6.31, 8.18, floor + 0.9)
  }
  for (const x of [35.99, 38.44, 40.11]) {
    const h = x === 35.99 ? 50.21 : floor
    m.b.post(trim, ...side.pt(x, h), 1.05, 0.115)
    m.b.solid('ball', trim, ...side.pt(x, h + 1.09), 0.164, 0.164, 0.164)
  }
  for (const [a, c, h] of [[35.99, 38.44, 50.21], [38.44, 40.11, floor]]) {
    for (const v of [0.035, 0.91]) m.b.rod(trim, side.pt(a, h + v), side.pt(c, floor + v), 0.076)
    if (near) for (let i = 1; i < 10; i++) m.b.post(trim, ...side.pt(a + (c - a) * i / 10, h + (floor - h) * i / 10), 0.93, 0.052)
  }
  const gy = 48.98
  apron(j, 42.02, 3.36, 8.24, gy)
  if (!near) return
  siding(f, 34.41, 43.74, 49.01, 55.89, 0xbcbcb3, 0.225)
  for (const x of [36.37, 41.94]) pane(f, x, 52.93, 1.93, 2.22, trim, 2, true)
  for (let y = 55.985; y < 57.97; y += 0.225) {
    const width = 9.55 * (58.08 - y) / 2.19
    f.face('flat', 0xbcbcb3, 39.2 - width / 2, y, width, 0.012, 0.012)
  }
  pane(f, 39.2, 55.77, 0.96, 1.41, trim, 1, true)
  door(f, 39.24, floor, 0x407880, trim)
  f.face('flat', 0x283b3e, 38.75, floor + 1.96, 0.98, 0.29, 0.076)
  f.ledge(trim, 39.24, floor + 2.37, 1.58, 0.145, 0.329, 0.117)
  garage(f, 42.02, gy, 2.63, 0xe6e4d8, trim, 3, 2, 2.48)
  for (let i = 0; i < 6; i++) f.face('flat', 0x3d4541, 40.86 + 0.4 * i, gy + 1.78, 0.341, 0.49, 0.081)
}

// Upper projections measured separately from the garage and grille.
// 363286052705269 is partly behind a tree. The next frontage is clear
// in 975402293562526 and 1574049073330234.
function east(j: Job, gray: boolean) {
  const { m, item } = j
  const [l, mid, r, q, band, top, x, gx, fy, gy] = gray
    ? [54.13, 58.23, 61.76, 7.43, 49.93, 53.31, 56.34, 60.06, 46.82, 46.31]
    : [46.38, 50.47, 54.13, 7.22, 50.85, 54.27, 49.24, 52.27, 47.96, 47.51]
  const wall = gray ? 0x82898a : 0xd6a65b, color = gray ? wall : 0xe0a573
  const f = strip(m, q), g = strip(m, q - 0.49), recess = strip(m, q + 0.24)
  const rear = gray ? [item.p[3], item.p[0]] : item.p.slice(0, 4)
  body(j, rear, [[l, q], [x - 0.69, q], [x - 0.69, q + 0.24], [x + 0.69, q + 0.24], [x + 0.69, q], [r, q]],
    [[l, q], [mid, q], [mid, q - 0.49], [r, q - 0.49]], band, top, wall, color)
  for (const u of [mid + 0.31, r - 0.36]) g.ledge(color, u, band - 0.19, 0.54, 0.42, 0.42, -0.22)
  apron(j, gx, 3.12, q, gy)
  apron(j, x, 1.92, q + 0.24, fy)
  if (!j.near) return
  const trim = gray ? milk : 0x4c724f
  pane(g, (r + mid) / 2, band + 1.01, gray ? 1.31 : 1.66, 1.49, trim, 2)
  if (gray) {
    pane(f, 56.32, 50.96, 1.8, 1.59, milk, 2)
    f.ledge(0x525b5c, mid - 0.07, 51.62, 0.105, 3.34, 0.161, 0.092)
    gate(recess, x, fy, 1.357, 0x999f97, true)
  } else {
    f.face('flat', 0x674f39, 50.34, 49.59, 0.5, 0.4, 0.027)
    g.ledge(trim, (mid + r) / 2, top, r - mid, 0.137, 0.22)
    recess.face('flat', 0x322726, x - 0.68, fy - 0.25, 1.36, 2.61, 0.036)
  }
  garage(f, gx, gy, 2.46, 0xe2e2dc, gray ? 0xc2c4c0 : trim, 4, 2)
  lights(f, gx, gy, 2.46)
}

// Shallow three-sided bays above the garage and iron gate. The low
// tiled hood runs across both bays, as seen in 2347881388747247.
function bays(j: Job) {
  const { m, item, near } = j
  const wine = 0x773a35, front = strip(m, 7.35)
  body(j, item.p.slice(0, 3), [[63.39, 7.35], [65.46, 7.35], [65.46, 8.54], [68.27, 8.54], [68.27, 7.35],
    [69, 7.35], [69, 7.72], [70.92, 7.72], [70.92, 7.35], [71.16, 7.35]], [[63.39, 7.35], [71.16, 7.35]],
    47.72, 51.18, 0xe5e1da)
  for (const t of [65.47, 69.12]) {
    const faces = bay(front, [[t - 1.77, -0.025], [t - 0.61, 0.66], [t + 0.61, 0.66], [t + 1.77, -0.025]], 47.79, 51.18, milk, j.parts)
    for (const face of faces) {
      face.ledge(wine, face.len / 2, 48.31, face.len + 0.035, 0.097, 0.161, 0.069)
      if (near) pane(face, face.len / 2, 48.36, face.len - 0.154, 1.99, wine)
    }
  }
  m.b.quad('flat', 0xa56750, front.pt(63.26, 51.07, 0.96), front.pt(71.29, 51.07, 0.96),
    front.pt(71.29, 51.82, -0.03), front.pt(63.26, 51.82, -0.03))
  // Solid fascia and underside connect the low edge of the tiled canopy
  // to each bay, including the recessed space between them.
  front.ledge(0x785141, 67.275, 51.075, 8.03, 0.121, 1.006, 0.46)
  for (const t of [63.26, 71.29])
    m.b.triangle('flat', 0x97634b, front.pt(t, 51.07, 0.96), front.pt(t, 51.82, -0.03), front.pt(t, 51.07, -0.03))
  apron(j, 66.86, 3.07, 8.54, 45.34)
  apron(j, 69.96, 2, 7.72, 44.98)
  if (!near) return
  for (let k = 0; k < 36; k++) {
    const t = 63.38 + k * 0.221
    m.b.rod([0xab6c51, 0x915842, 0xb98162][k % 3], front.pt(t, 51.07, 0.96), front.pt(t, 51.82, -0.03), 0.124)
  }
  garage(strip(m, 8.54), 66.86, 45.34, 2.75, 0x74422a, 0x452a20, 4, 2)
  for (const [l, r, y] of [[65.46, 68.27, 47.71], [69, 70.92, 47.58]]) {
    front.face('flat', 0xe5e1da, l, y, r - l, 47.74 - y, 0.006)
    for (const s of [-1, 1]) {
      const x = s === 1 ? l : r
      m.b.triangle('flat', 0xe5e1da, front.pt(x, y - 0.23), front.pt(x, y + 0.014), front.pt(x + s * 0.17, y))
    }
  }
  gate(strip(m, 7.72), 69.96, 44.98, 1.879, 0x938d83)
}

export function bernalNext25(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n, sign] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -1063.81, 5528.86, -1063.81 - sign * 37.89, 5528.86 + sign * 161.64)
  const j: Job = { m, item, near, parts: [], base: item.base - 1.6, access: near ? access : undefined }
  switch (id) {
    case '0148139': olive(j); break
    case '0090794': mint(j); break
    case '0120573':
    case '0148229': west(j, id === '0120573'); break
    case '0051301': gable(j); break
    case '0106135':
    case '0129199': east(j, id === '0129199'); break
    case '0081289': bays(j); break
  }
  return recordProfile(item, j.parts)
}
