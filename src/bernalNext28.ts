// Ellsworth between Powhattan and Eugenia. October 2023 panoramas by
// marker_geo and USGS 2023 strips. Stations increase south on the east
// side, with the sign reversed on the west so each wall faces the street.
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { type Part, arch, bay, garage, ivory, panel, point, ridge, roundel, shell, volume } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const sites = {
  '0134245': [-1365.93, 5537.62, 9, -1],
  '0132498': [-1367.5, 5545.16, 11, -1],
  '0137654': [-1370.39, 5559.75, 8, -1],
  '0134834': [-1380.53, 5557.46, 8, -1],
  '0134047': [-1371.99, 5567.15, 8, -1],
  '0129074': [-1347.89, 5564.43, 6, 1],
  '0115059': [-1346.64, 5572.71, 4, 1],
  '0118333': [-1347.64, 5579.92, 4, 1],
  '0100240': [-1349.11, 5579.58, 10, 1],
} as const
type Job = { m: Wall; item: Building; parts: Part[]; near: boolean; access?: Access }
const face = (m: Wall, q: number) => panel(m, 0, m.len, -q)

function glass(m: Wall, x: number, y: number, w: number, h: number, panes: number, paint = ivory, sash = 0) {
  const [u, v, r] = cell(47)
  const a = x - w / 2
  m.face('flat', paint, a, y, w, h, 0.028)
  m.face('glass', 0xf0eeee, a + 0.069, y + 0.067, w - 0.138, h - 0.134, 0.039, [u + 0.016, v + 0.011, r - 0.016, v + 0.082])
  for (let k = 1; k < panes; k++) m.face('flat', paint, a + w * k / panes - 0.025, y, 0.05, h, 0.054)
  if (sash) m.face('flat', paint, a, y + h * sash, w, 0.046, 0.053)
  m.ledge(paint, x, y - 0.023, w + 0.087, 0.07, 0.143, 0.04)
}
function stair(j: Job, u: number, w: number, q: number, end: number, sill: number, c: number, rails = false) {
  const { m, access, near } = j
  const run = end - q - 0.74, mid = end - 0.37
  const entry = panel(m, u - w / 2, u + w / 2, 0.74 - end)
  const foot = m.b.at(...point(m, u, -q)) - 0.024
  portalSteps(entry, sill, run, near, access, rails ? [0, w] : [], c, foot)
  const h = sill - foot + 0.3
  m.ledge(c, u, sill - h / 2, w, h, 0.74, -mid)
  if (access) {
    const [x, z] = point(m, u, -mid)
    access.colliders.push(access.walker.box(x, sill - h / 2, z, w, h, 0.74, m.yaw))
  }
}
// Each inset is an actual cut in the collision ring. The eave and
// upper bay projections can therefore overhang the landings.
function house(j: Job, back: Point[], left: number, right: number, q: number, paint: number,
  deck: number, recesses: [number, number, number][], crest = deck, trim = ivory) {
  const { m, item, parts, near } = j
  const profile: Point[] = [[left, q]]
  for (const [x, w, d] of recesses) {
    const l = x - w / 2, r = x + w / 2
    profile.push([l, q], [l, d], [r, d], [r, q])
    const over = d - q < 1.3 ? m.b.at(...point(m, x, -d)) + (w < 1.5 ? 3.12 : 2.51) : deck - 0.57
    if (over < deck) {
      const cap = volume(m, x, -(q + d) / 2, w, d - q, over, deck)
      parts.push(cap)
      m.ledge(paint, x, (deck + over) / 2, w, deck - over, d - q, -(q + d) / 2)
    }
  }
  profile.push([right, q])
  shell(m.b, parts, [...profile.map(([x, d]) => point(m, x, -d)), ...back], item.base - 1.5, deck, paint)
  const f = face(m, q), center = (left + right) / 2, span = right - left
  if (deck < crest) {
    const depth = m.dx > 0 ? 10.2 : 9
    ridge(f, left, right, deck, crest, depth, 0x5b5e5e, paint, false, 0.84)
    for (let k = -6; k <= 6; k++) parts.push(volume(f, center + k * span / 13, 0.42 - depth / 2,
      span / 13, depth + 0.84, deck, crest - Math.abs(k) * (crest - deck) / 6.5))
    f.ledge(trim, center, deck - 0.048, span + 0.14, 0.14, 1.02, 0.39)
    if (near) for (let k = 0; k < 15; k++)
      f.ledge(trim, left + span * (k + 0.5) / 15, deck - 0.19, 0.104, 0.164, 0.29, 0.57)
  } else f.ledge(paint, center, deck - 0.054, span, 0.11, 0.21)
  return f
}

// Keep each angled pane on the true face of the bay. The corner has
// a curved projection that returns around the Eugenia side.
function projection(j: Job, f: Wall, x: number, w: number, base: number, top: number, paint: number,
  trim: number, sash: number, ornament = false) {
  const half = w / 2
  const shape: Point[] = [[-half, 0], [-half * 0.48, 0.79], [half * 0.48, 0.79], [half, 0]]
  const walls = bay(f, shape.map(([a, v]) => [x + a, v - 0.026]), base, top, paint, j.parts)
  if (!j.near) return
  for (const m of walls) {
    const cx = m.len / 2
    m.ledge(trim, cx, top - 0.094, m.len + 0.04, 0.111, 0.146)
    const tall = top - base > 4.22, height = Math.min(tall ? 2.46 : 2, top - base - 1.31)
    if (sash !== trim) m.face('flat', trim, 0.018, base + 0.83, m.len - 0.036, height + 0.16, 0.017)
    glass(m, cx, base + 0.91, m.len - 0.156, height, 1, sash, 0.54)
    if (ornament) {
      m.face('flat', trim, 0.059, base + 0.117, m.len - 0.118, 0.632, 0.018)
      m.face('flat', paint, 0.115, base + 0.17, m.len - 0.23, 0.524, 0.044)
    }
  }
  return walls[Math.floor(walls.length / 2)]
}

function entry(f: Wall, x: number, y: number, c: number, trim = ivory) {
  f.face('flat', trim, x - 0.564, y - 0.17, 1.128, 2.456, 0.025)
  f.face('flat', c, x - 0.49, y - 0.13, 0.98, 2.317, 0.045)
  f.face('flat', 0x37424a, x - 0.385, y + 1.09, 0.77, 0.98, 0.059)
  for (const dx of [-0.13, 0.13]) f.face('flat', c, x + dx - 0.017, y + 1.08, 0.034, 1.01, 0.07)
  for (const dy of [1.42, 1.74]) f.face('flat', c, x - 0.39, y + dy, 0.78, 0.04, 0.071)
  f.ledge(0xb99a68, x + 0.396, y + 0.93, 0.079, 0.096, 0.062, 0.07)
}

function stucco(j: Job, blue: boolean) {
  const { m, item, near } = j
  const c = blue ? 0x698aa1 : 0xe1d8c6, trim = blue ? 0x405875 : ivory
  const top = blue ? 89.44 : 90.53, base = blue ? 85.83 : 86.97
  const left = blue ? -97.17 : -89.42, right = blue ? -89.82 : -82.31
  const door = blue ? -91.04 : -83.09, gy = blue ? 83.03 : 84.1
  const gx = blue ? -94.66 : -86.2, width = blue ? 2.84 : 4.49
  const f = house(j, item.p.slice(1, blue ? 7 : 5), left, right, 7.96, c, top,
    [[gx, width + 0.23, 8.32], [door, 1.29, 8.64]])
  for (const x of blue ? [-95.21, -91.69] : [-87.48, -84.11]) {
    const center = projection(j, f, x, 2.88, base, top, c, c, trim)
    if (center && blue) roundel(center, center.len / 2, top - 0.438, 0.155, 12, 0.084)
  }
  if (!near) return
  garage(face(m, 8.32), gx, gy, width, blue ? 0x292730 : 0xede8d8, !blue)
  if (blue) {
    // The garage opening rounds into the header at both ends.
    for (const sign of [-1, 1]) {
      const h = gy + 2.49, u = gx + sign * (width + 0.23) / 2
      const pt = (k: number, d: number) => f.pt(u - sign * 0.32 * (1 - Math.cos(k)),
        h - 0.32 * (1 - Math.sin(k)), d)
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 12, b = a + Math.PI / 12
        const l = sign > 0 ? b : a, r = sign > 0 ? a : b
        m.b.triangle('flat', c, f.pt(u, h, 0.008), pt(l, 0.008), pt(r, 0.008))
        m.b.quad('flat', c, pt(l, 0.008), pt(l, -0.328), pt(r, -0.328), pt(r, 0.008))
      }
    }
  }
  const d = face(m, 8.64), y = blue ? 83.5 : 84.57
  arch(d, door, y - 0.14, 0.596, 2.24, 0.245, 0.029, c, 0x3e3835)
  if (blue) {
    d.face('flat', 0xba7937, door - 0.486, y - 0.09, 0.972, 2.16, 0.051)
    for (let k = 1; k <= 4; k++) d.face('flat', 0x423324, door - 0.36, y + k * 0.394, 0.72, 0.047, 0.068)
  } else {
    for (let k = -4; k <= 4; k++) d.face('flat', ivory, door + k * 0.124, y, 0.027, 2.1, 0.052)
    for (const h of [0.52, 1.58]) for (const sign of [-1, 1])
      m.b.rod(ivory, d.pt(door, y + 1.06, 0.063), d.pt(door + sign * 0.51, y + h, 0.063), 0.031)
  }
}

function cottage(j: Job, id: '0137654' | '0134834' | '0134047') {
  const { m, near, item } = j
  const mint = id === '0137654', cream = id === '0134834'
  const c = mint ? 0x9fbaa0 : cream ? 0xedd9aa : 0x967362
  const trim = mint || cream ? ivory : 0x64816f
  const [l, r, deck, top, gx, gy, x, y, side, sy] = mint
    ? [-104.83, -97.33, 88.61, 91.56, -103, 81.94, -100.33, 84.62, -98.33, 82.63]
    : cream
      ? [-112.39, -104.86, 87.86, 90.83, -110.74, 81, -108.2, 83.69, -105.67, 82.23]
      : [-119.82, -112.43, 86.81, 89.75, -118.16, 80.06, -115.55, 82.71, -113.22, 81.21]
  const back = mint ? item.p.slice(2) : cream ? item.p.slice(0, 6) : item.p.slice(1, 7)
  const cuts: [number, number, number][] = [[gx, 2.83, 8.21], [x, 1.56, 10.74]]
  if (!mint) cuts.push([side, 1.25, 8.25])
  const f = house(j, back, l, r, 7.96, c, deck, cuts, top, trim)
  projection(j, f, l + 1.68, 3.19, y - 0.02, deck - 0.12, c, trim, trim, true)
  stair(j, x, 1.47, 6.54, 10.74, y, mint ? 0x94a296 : cream ? 0xc2b89e : 0x938673, true)
  if (!mint) stair(j, side, 1.19, 6.59, 8.25, sy, 0xa2a39f)
  if (!near) return
  const g = face(m, 8.21)
  garage(g, gx, gy, 2.64, mint ? 0x71917a : cream ? 0xe2d1aa : 0x825d46, mint)
  if (cream) for (let i = 0; i <= 4; i++) g.ledge(0x665240, gx, gy + i * 0.55, 2.61, 0.05, 0.037, 0.069)
  entry(face(m, 10.74), x, y, cream ? 0xa66336 : 0x7c3030, trim)
  if (mint) glass(f, side, sy, 0.92, 1.3, 1, trim, 0.5)
  else {
    const d = face(m, 8.25), shade = cream ? 0xe0d2b8 : 0x865f4c
    entry(d, side, sy, shade, trim)
    d.face('flat', shade, side - 0.407, sy + 1.07, 0.814, 1.03, 0.077)
    for (const u of [-0.19, 0.19]) d.ledge(shade, side + u, sy + 1.22, 0.31, 1.53, 0.052, 0.096)
  }
  glass(f, r - 1.44, y + 0.87, 1.48, 1.86, 1, trim, mint ? 0.29 : 0.55)
  glass(face(m, 7.12), (l + r) / 2, deck + 0.42, cream ? 1 : 1.55, 1.24, cream ? 1 : 2, trim, cream ? 0.5 : 0)
}

function charcoal(j: Job) {
  const { m, item } = j
  const c = 0x29323a
  const f = house(j, item.p.slice(0, 4), 96.98, 104.32, 6.65, c, 86.88,
    [[100.14, 1.56, 9.2], [102.8, 2.84, 6.94]])
  projection(j, f, 98.27, 2.54, 83.31, 86.77, c, ivory, ivory, true)
  stair(j, 100.14, 1.45, 5.78, 9.2, 83.49, 0x44444a, true)
  if (!j.near) return
  entry(face(m, 9.2), 100.14, 83.49, 0xb3b6a6)
  glass(f, 98.42, 82.05, 1.86, 0.65, 2)
  glass(f, 102.42, 84.38, 2.06, 1.72, 3)
  const g = face(m, 6.94)
  g.face('flat', ivory, 101.46, 80.76, 2.68, 2.53, 0.028)
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++)
    g.face('flat', 0x283330, 101.59 + col * 0.64, 81.13 + 0.675 * row, 0.486, 0.54, 0.054)
}

function portico(j: Job, blue: boolean) {
  const { m, item, near } = j
  const c = blue ? 0x49627c : 0xa4ab62, trim = blue ? 0xe2dcc6 : 0xede1ba
  const left = blue ? 104.36 : 112.23, right = blue ? 112.17 : 119.53
  const deck = blue ? 87.05 : 85.66, top = blue ? 90.17 : 87.91
  const x = blue ? 108.28 : 115.99, y = blue ? 80.79 : 79.87
  const gx = blue ? 110.54 : 118.12, gy = blue ? 80.13 : 79.22
  const f = house(j, item.p.slice(0, 2), left, right, 6.29, c, deck,
    [[x, 1.45, 7.46], [gx, 2.76, 6.52]], top, trim)
  for (const center of [left + 1.62, right - 1.62])
    projection(j, f, center, 3.09, gy + 2.44, deck - 0.1, c, trim, 0x8b4537, blue)
  stair(j, x, 1.36, 5.79, 7.46, y, 0xbba08c)
  if (!near) return
  const red = blue ? 0x972e27 : 0x963724
  garage(face(m, 6.52), gx, gy, 2.6, blue ? red : 0xe2ce9e, true)
  entry(face(m, 7.46), x, y, red, trim)
  if (blue) face(m, 7.46).face('flat', 0xe9e6dc, x - 0.38, y + 0.53, 0.76, 1.48, 0.084)
  for (const side of [-1, 1]) {
    f.ledge(trim, x + side * 0.696, y + 0.95, 0.127, 2.85, 0.164, 0.061)
    f.ledge(blue ? 0x55677a : 0x758250, x + side * 0.72, y, 0.319, 1.246, 0.484, 0.219)
  }
  f.ledge(trim, x, y + 2.32, 1.78, 0.127, 1.63, -0.36)
  ridge(f, x - 0.786, x + 0.786, y + 2.38, y + 2.71, 1.11, 0x675a4e, trim, false, 0.46)
  roundel(f, x, y + 3.05, 0.243, 4, 0.055)
  if (blue) {
    // Dark scroll on the frosted door panel.
    const a = face(m, 7.46)
    for (let k = 0; k < 14; k++) {
      const pt = (j: number) => a.pt(x + 0.011 * j * Math.cos(j * 0.56), y + 1.03 + 0.016 * j * Math.sin(j * 0.56), 0.107)
      m.b.rod(0x393534, pt(k), pt(k + 1), 0.031)
    }
    m.b.rod(0x393534, a.pt(x + 0.05, y + 0.79, 0.107), a.pt(x - 0.04, y + 1.67, 0.107), 0.037)
  }
  const attic = face(m, 5.45)
  if (blue) {
    for (let k = -1; k <= 1; k++) glass(attic, x + k * 0.883, deck + 0.17, 0.788, 1.39, 1, trim, 0.51)
  } else {
    glass(attic, x, deck + 0.327, 0.913, 1.33, 1, 0xb06352, 0.55)
    glass(f, left + 1.6, 79.79, 0.837, 1.12, 1, trim)
  }
}

function white(j: Job) {
  const { m, item } = j
  const f = house(j, [item.p[9], item.p[0]], 119.58, 127.91, 6.17, ivory, 86.47, [[121.14, 2.35, 6.97]])
  projection(j, f, 121.49, 3.66, 82.03, 86.45, ivory, ivory, ivory)
  // The round bay and cornice continue around the corner onto Eugenia.
  const arc: Point[] = []
  for (let k = -2; k <= 4; k++) {
    const a = (k - 0.5) * Math.PI / 5
    arc.push([126.89 + 1.56 * Math.sin(a), -0.61 + 1.56 * Math.cos(a)])
  }
  const corner = bay(f, arc, 82.03, 86.45, ivory, j.parts)
  for (const [k, w] of corner.entries()) {
    w.ledge(ivory, w.len / 2, 86.34, w.len + 0.1, 0.174, 0.39)
    if (j.near && k > 0 && k < 5) glass(w, w.len / 2, 82.94, w.len - 0.116, 2.46, 1, ivory, 0.51)
  }
  if (!j.near) return
  const side = new Wall(m.b, ...point(m, 127.91, 0), ...point(m, 127.91, -18))
  for (let y = 79.74; y < 86.36; y += 0.192) {
    side.face('flat', 0xb2b3a7, 6.17, y, 10.98, 0.016, 0.012)
    f.face('flat', 0xb2b3a7, 122.34, y, 5.56, 0.016, 0.011)
  }
  side.face('flat', 0x979c9c, 6.17, 76.23, 10.98, 3.51, 0.017)
  side.ledge(ivory, 11.66, 86.37, 10.98, 0.138, 0.36)
  glass(side, 12.45, 82.94, 1.61, 1.96, 2, ivory, 0.52)
  glass(side, 15.53, 82.94, 2.32, 1.96, 3)
  glass(side, 12.1, 80.1, 0.83, 1.58, 1)
  // Parked cars mask the two lower openings. Retain their visible
  // outlines only, without assigning an entrance type or panel design.
  for (const x of [12.48, 15.48]) side.face('flat', 0x313839, x - 1.02, 76.78, 2.04, 2.76, 0.037)
  const d = face(m, 6.97)
  d.face('flat', 0x25272a, 119.99, 78.69, 2.28, 2.52, 0.038)
  for (const k of [-1, 0, 1]) d.face('flat', ivory, 121.11 + k * 1.069, 78.72, 0.056, 2.45, 0.063)
  glass(f, 123.59, 80.35, 0.98, 0.95, 2)
  glass(f, 126.01, 79.96, 1.68, 1.82, 3)
}

export function bernalNext28(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n, sign] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -1339.37, 5459.28, -1339.37 - sign * 29.65, 5459.28 + sign * 130.72)
  const j: Job = { m, item, near, parts: [], access: near ? access : undefined }
  switch (id) {
    case '0134245': stucco(j, false); break
    case '0132498': stucco(j, true); break
    case '0137654': case '0134834': case '0134047': cottage(j, id); break
    case '0129074': charcoal(j); break
    case '0115059': portico(j, true); break
    case '0118333': portico(j, false); break
    case '0100240': white(j)
  }
  return recordProfile(item, j.parts)
}
