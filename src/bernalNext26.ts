// Nevada Street below the twin bays, terrestrial imagery by marker_geo,
// October 2023. Roof elevations and projecting planes from 2023 USGS.
// Station is positive downhill on the east and reversed on the west.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { type Part, bow, garage, ivory, panel, point, railing, ridge, roundel, shell, volume } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const sites = {
  '0094196': [-1091.7, 5601.85, 10, -1],
  '0052775': [-1110.83, 5597.41, 4, -1],
  '0120979': [-1095.45, 5617.04, 6, -1],
  '0102896': [-1096.07, 5618.67, 8, -1],
  '0130556': [-1060.52, 5602.69, 10, 1],
  '0110083': [-1076.34, 5606.88, 7, 1],
  '0106310': [-1077.97, 5614.08, 6, 1],
  '0057374': [-1079.72, 5621.62, 7, 1],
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
function gate(m: Wall, x: number, y: number, span: number, bars: number, base: number, trim: number) {
  const l = x - span / 2
  m.face('flat', base, l, y - 0.17, span, 2.38, 0.03)
  for (let i = 0; i <= bars; i++)
    m.ledge(trim, l + (i * span) / bars, y + 1.045, i % (bars / 2) ? 0.026 : 0.062, 2.21, 0.044, 0.054)
  for (const h of [0.095, 0.96, 1.94, 2.149]) m.ledge(trim, x, y + h, span, 0.047, 0.051, 0.068)
  for (const side of [-1, 1]) {
    const c = x + side * span * 0.22
    for (const dir of [-1, 1])
      m.b.rod(trim, m.pt(c - span * 0.18, y + 1.48, 0.077), m.pt(c, y + 1.48 + dir * 0.414, 0.077), 0.029)
    for (const dir of [-1, 1])
      m.b.rod(trim, m.pt(c + span * 0.18, y + 1.48, 0.077), m.pt(c, y + 1.48 + dir * 0.414, 0.077), 0.029)
  }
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
// Recesses are part of the ground ring. Keep the real rear corners.
function build(j: Job, back: Point[], low: Point[], high: Point[], band: number, deck: number, color: number) {
  const { m, parts } = j
  const plan = (p: Point[]) => [...p.map(([x, d]) => point(m, x, -d)), ...back]
  shell(m.b, parts, plan(low), j.item.base - 1.44, band, color)
  shell(m.b, parts, plan(high), band, deck, color)
  roof(m.b, plan(high), band - 0.016, color)
}
// Fit longitudinal roof ridges and approximate the sloping collision
// envelope with strips, leaving the outside stair and sidewalk clear.
function gable(j: Job, l: number, r: number, q: number, d: number, eave: number, peak: number, color: number) {
  const f = face(j.m, q)
  ridge(f, l, r, eave, peak, d - q, 0x746c64, color, false, 0.045)
  const s = (r - l) / 16
  for (let k = 0; k < 16; k++) {
    const top = peak - Math.max(0, Math.abs(7.5 - k) - 0.5) * (peak - eave) / 8
    j.parts.push(volume(f, l + s * (k + 0.5), (q - d) / 2, s, d - q, eave, top))
  }
}
function spandrel(f: Wall, x: number, span: number, y: number, crown: number, c: number) {
  f.face('flat', c, x - span / 2, y, span, crown - y + 0.015, 0.003)
  for (const k of [-1, 1]) {
    const side = x + k * span / 2
    f.b.triangle('flat', c, f.pt(side, y - 0.181), f.pt(side, y + 0.01), f.pt(side - k * 0.54, y + 0.01))
  }
}

// Red gate, screened veranda and yellow boardwork. No garage is
// visible in either 692000949268890 or 870983261316133.
function porch(j: Job) {
  const { m, item, near } = j
  const c = 0xcb9e5d, green = 0x305c56
  const f = face(m, 8.56), door = face(m, 9.47)
  build(j, item.p.slice(4), [[-77.38, 9.47], [-75.7, 9.47], [-75.7, 8.56], [-69.55, 8.56]],
    [[-77.38, 12.2], [-69.55, 12.2]], 49.77, 52.08, c)
  gable(j, -77.38, -69.55, 12.2, 23.17, 52.08, 53.95, c)
  stair(j, -76.53, 1.44, 7.29, 9.47, 45.52, 0xaba08b)
  for (const v of [46.87, 48.84, 49.81]) f.ledge(green, -72.62, v, 6.25, 0.135, 0.16)
  if (!near) return
  gate(door, -76.53, 45.52, 1.34, 8, 0x9b4635, 0x59352b)
  door.ledge(green, -76.53, 47.85, 1.69, 0.23, 0.22)
  for (const x of [-77.28, -75.81]) door.ledge(green, x, 47.21, 0.135, 3.55, 0.2)
  for (let x = -75.67; x < -69.59; x += 0.17) {
    f.face('flat', 0xa5794a, x, 44.74, 0.014, 2.068, 0.015)
    f.face('flat', 0xa5794a, x, 48.9, 0.014, 0.85, 0.015)
  }
  for (const x of [-74.64, -72.62, -70.59]) glass(f, x, 46.95, 2.022, 1.46, 4, green)
  for (const y of [48.61, 50.06])
    for (let k = 0; k < 22; k++) {
      const u = -75.7 + k * 0.28
      for (const a of [-1, 1]) m.b.rod(ivory, f.pt(u, y - a * 0.158, 0.045), f.pt(u + 0.28, y + a * 0.158, 0.045), 0.026)
    }
  f.ledge(ivory, -72.62, 50.24, 6.2, 0.089, 0.09)
}

// Pale green garage under an upper floor projecting almost a meter.
// The patio gate is open at the left edge of the railing.
function veranda(j: Job) {
  const { m, item } = j
  const c = 0xe1e2cf, green = 0x95a274
  const f = face(m, 9.61)
  build(j, item.p.slice(0, 2), [[-85.04, 10.49], [-81.23, 10.49], [-81.23, 11.42], [-77.95, 11.42],
    [-77.95, 10.49], [-77.47, 10.49]], [[-85.04, 9.61], [-77.47, 9.61]], 47.65, 51.74, c)
  stair(j, -80.48, 1.36, 8.33, 11.42, 45.21, 0xb5aea0)
  f.ledge(green, -81.255, 51.74, 7.87, 0.227, 0.61, 0.15)
  const width = 1.81
  f.ledge(c, -78.89, 44.66, width, 1.1, 2.07, -0.78)
  j.parts.push(volume(m, -78.89, -10.39, width, 2.07, 43.44, 46.12))
  if (!j.near) return
  railing(f, -78.89, 45.21, width, 0.21, ivory)
  for (const k of [-1, 1]) {
    f.ledge(c, -78.89 + k * 0.851, 44.56, 0.109, 0.569, 0.81, 0.57)
    m.b.solid('crown', 0x4b663d, ...f.pt(-78.89 + k * 0.4, 44.88, 0.591), 0.94, 0.54, 0.83)
  }
  f.ledge(c, -78.89, 44.5, width, 0.49, 0.107, 0.94)
  const g = face(m, 11.42)
  g.face('flat', 0x332f2a, -81.15, 45.1, 1.35, 2.23, 0.032)
  glass(g, -78.86, 45.33, 1.51, 1.94, 2, ivory)
  garage(face(m, 10.49), -83.08, 44.285, 2.64, green, true)
  for (const x of [-82.99, -79.38]) glass(f, x, 48.64, 2.21, 1.71, 3)
}

// The two shallow pediments have opposite garage and stair positions.
// Returns near q=9.6 locate the wall behind the eave on both lots.
function diamond(j: Job, sand: boolean) {
  const { m, item } = j
  const [l, r, gx, ex, small, y, peak, floor, garageY, q, gq, eq] = sand
    ? [-93.08, -85.62, -91.51, -86.83, -89.32, 50.22, 51.09, 44.28, 43.72, 9.59, 11.45, 10.29]
    : [-102.18, -94.83, -96.77, -101.06, -99.03, 49.31, 50.24, 43.17, 43.29, 9.63, 11.49, 10.09]
  const c = sand ? 0xd2bb95 : 0x91a19b, trim = sand ? ivory : 0x586764
  const center = (l + r) / 2, band = y - 3.09, f = face(m, q)
  const low: Point[] = [[l, q]]
  for (const [u, d, half] of [[gx, gq, 1.38], [ex, eq, 0.936]].sort((a, b) => a[0] - b[0]))
    low.push([u - half, q], [u - half, d], [u + half, d], [u + half, q])
  low.push([r, q])
  build(j, sand ? item.p.slice(2) : item.p.slice(1, 5), low, [[l, q], [r, q]], band, y, c)
  gable(j, l, r, q, 24.18, y, peak, c)
  stair(j, ex, 1.76, 7.85, eq, floor, sand ? 0xc2ae8d : 0xa4a4a0, !sand)
  f.ledge(trim, center, y, r - l + 0.194, 0.168, 0.45, 0.16)
  // Stepped parapet stands just in front of the longer roof.
  const apex = y + 1.279
  m.b.triangle('flat', c, f.pt(l + 1.07, y, 0.14), f.pt(r - 1.07, y, 0.14), f.pt(center, apex, 0.14))
  for (const k of [-1, 1]) {
    const end = center + k * ((r - l) / 2 - 0.187)
    f.ledge(c, end, y + 0.239, 0.37, 0.55, 0.39)
    f.ledge(c, end - k * 0.599, y + 0.145, 0.888, 0.32, 0.328)
    m.b.rod(trim, f.pt(center, apex, 0.196), f.pt(end - k * 1.05, y + 0.287, 0.196), 0.135)
  }
  if (sand) {
    // Raised stone bed between the two openings, outside the approach lanes.
    f.ledge(0xb59d79, -88.95, 43.836, 2.17, 0.994, 1.649, 0.81)
    j.parts.push(volume(f, -88.95, 0.81, 2.17, 1.649, 43.33, 44.336))
    f.ledge(0x8f7d65, -88.95, 44.344, 1.866, 0.039, 1.32, 0.79)
    for (const side of [-1, 1]) f.ledge(c, -88.95 + side * 1.035, 44.37, 0.12, 0.15, 1.727, 0.835)
    if (j.near) for (let i = 0; i < 3; i++)
      for (let k = 0; k < 5; k++) {
        const x = -90.015 + k * 0.424, y = 43.602 + i * 0.233, color = [0xc9b28a, 0xc2ac86, 0xbda47d][(k + i) % 3]
        f.face('flat', color, x, y, 0.405, 0.214, 1.649)
      }
  }
  if (!j.near) return
  roundel(f, center, y + 0.564, 0.255, 4, 0.197)
  for (const x of [center - 1.84, center + 1.84]) {
    glass(f, x, y - 2.31, 2.5, 1.646, 3, ivory, sand ? 0 : 0.61)
    for (const k of [-1, 0, 1]) {
      const t = x + k * 0.944
      if (sand) roundel(f, t, y - 2.74, 0.074, 4, 0.065)
      else f.ledge(trim, t, y - 2.415, 0.118, 0.174, 0.315, 0.13)
    }
  }
  glass(f, small, y - 5.2, 0.91, 1.21, 1, ivory, 0.53)
  gate(face(m, eq), ex, floor, 1.84, 12, sand ? 0x776d5d : 0x201e1f, sand ? ivory : 0x413a37)
  const g = face(m, gq)
  if (sand) {
    g.face('flat', 0xd4d6d1, gx - 1.372, garageY - 0.32, 2.744, 2.674, 0.041)
    for (let k = 1; k < 5; k++) g.face('flat', 0xb2aea2, gx - 1.372, garageY + k * 0.474, 2.744, 0.018, 0.048)
  } else garage(g, gx, garageY, 2.71, 0x889890, true)
  spandrel(f, gx, 2.76, garageY + 2.474, band, c)
  spandrel(f, ex, 1.872, floor + 2.29, band, c)
}

// The stair rises past the garage and ends in tree shadow. Do not infer
// a visible door leaf or an extra window behind the branches.
function pale(j: Job) {
  const { m, item } = j
  const c = 0xe0d8b7, q = 9.88, f = face(m, q)
  build(j, [...item.p.slice(5), item.p[0]], [[71.21, q], [75.36, q], [75.36, 10.65],
    [77.25, 10.65], [77.25, q], [78.7, q]], [[71.21, q], [75.36, q], [75.36, 10.65],
    [77.25, 10.65], [77.25, q], [78.7, q]], 46.44, 49.65, c)
  const faces = bow(f, j.parts, 73.31, 3.99, 46.46, 50.46, c, 5)
  f.ledge(c, 76.96, 50.04, 3.476, 0.84, 0.27)
  stair(j, 76.33, 1.777, 6.998, 10.65, 46.37, 0x947867)
  for (const t of [75.42, 77.24]) {
    const side = (d: number, y: number) => m.pt(t, y, -d)
    m.b.quad('flat', c, side(7, 44.09), side(10.65, 43.62), side(10.65, 47.23), side(7, 45.01))
    m.b.rod(c, side(10.65, 47.23), side(7, 45.01), 0.138)
    j.parts.push(volume(m, t, -8.826, 0.085, 3.65, 43.61, 47.23))
  }
  if (!j.near) return
  for (const w of faces) glass(w, w.len / 2, 47.13, w.len - 0.111, 1.61, 1, ivory, 0.61)
  garage(f, 73.45, 44.254, 2.7, 0xcac7aa, true)
  f.face('flat', 0x4c5249, 71.51, 44.72, 0.4, 0.67, 0.041)
  face(m, 10.65).face('flat', 0x3f3027, 75.55, 46.32, 1.6, 2.349, 0.039)
}

const fronts = {
  // Left and right station, entrance and garage, their sills, upper floor, deck and paint.
  '0110083': [78.81, 86.19, 80.39, 84.18, 43.69, 43.27, 46.2, 49.88, 0xc4ac82],
  '0106310': [86.21, 93.94, 88.23, 91.88, 42.923, 42.552, 45.56, 49.25, 0xe0ae78],
  '0057374': [93.96, 101.93, 96.39, 99.83, 42.179, 41.85, 44.74, 48.31, 0xcda657],
} as const
// These three facades have different lights, grille widths and garage
// finishes. Keep the shallow left windows flat and bow only the right.
function tile(j: Job, id: keyof typeof fronts) {
  const { item, m, near, parts } = j
  const [l, r, ex, gx, ey, gy, band, top, c] = fronts[id]
  const yellow = id === '0057374', ochre = id === '0110083'
  const q = 7.33, eq = yellow ? 7.999 : 7.75, gq = ochre ? 8.77 : 8.64
  const w = yellow ? 1.23 : 1.109
  const f = face(m, q)
  build(j, item.p.slice(2), [[l, q], [ex - w, q], [ex - w, eq], [ex + w, eq], [ex + w, q],
    [gx - 1.445, q], [gx - 1.445, gq], [gx + 1.445, gq], [gx + 1.445, q], [r, q]], [[l, q], [r, q]], band, top, c)
  const windows = bow(f, parts, gx, 3.25, band + 0.207, top - (yellow ? 0.21 : 0.332), c, 4)
  // Cover the 0.91 m bow with the full tile hood and a short drip edge.
  const over = 1.055
  if (!yellow) {
    const bottom = top - 0.274, crest = top + (ochre ? 0.485 : 0.153)
    m.b.quad('flat', 0xa16443, f.pt(l, bottom, over), f.pt(r, bottom, over), f.pt(r, crest), f.pt(l, crest))
    f.ledge(0x805140, (l + r) / 2, bottom, r - l, 0.088, over, over / 2)
    for (const t of [l, r])
      m.b.triangle('flat', 0x926246, f.pt(t, bottom, over), f.pt(t, bottom), f.pt(t, crest))
    if (near) for (let u = l + 0.08; u <= r; u += 0.207)
      m.b.rod(0xb57151, f.pt(u, bottom, over), f.pt(u, crest), 0.12)
  }
  if (!near) return
  const paint = yellow ? 0xd2c3a4 : ivory
  for (const p of windows) {
    glass(p, p.len / 2, band + 0.576, p.len - 0.097, 1.831, 1, paint, 0.608)
    if (!yellow) p.face('flat', 0x925443, 0.078, band + 2.542, p.len - 0.156, 0.42, 0.023)
  }
  const center = (l + gx - 1.587) / 2
  glass(f, center, band + 0.594, 2.644, 1.817, 3, paint, 0.598)
  if (!yellow) for (const k of [-1, 0, 1])
    f.face('flat', 0x925443, center + k * 0.88 - 0.386, band + 2.542, 0.772, 0.42, 0.023)
  gate(face(m, eq), ex, ey, 2 * w - 0.028, 14, 0x342d29, yellow ? 0x625752 : 0x9a9689)
  spandrel(f, ex, w * 2, ey + 2.265, band, c)
  spandrel(f, gx, 2.89, gy + 2.452, band, c)
  const g = face(m, gq)
  if (ochre) g.face('flat', 0x583b2e, gx - 1.44, gy - 0.19, 2.88, 2.524, 0.046)
  else if (yellow) {
    g.face('flat', 0xe3dfce, gx - 1.414, gy - 0.18, 2.828, 2.477, 0.047)
    for (const a of [-1, 1]) g.face('flat', 0x2f393f, gx + a * 0.65 - 0.603, gy + 1.54, 1.206, 0.32, 0.06)
    for (let k = 1; k < 5; k++) g.face('flat', 0xbcb9a7, gx - 1.414, gy + k * 0.49, 2.828, 0.024, 0.063)
  } else {
    g.face('flat', ivory, gx - 1.437, gy - 0.19, 2.874, 2.54, 0.032)
    for (let i = 0; i < 6; i++) {
      const t = gx - 1.313 + i * 0.443
      g.face('flat', 0x62392c, t, gy + 0.19, 0.376, 1.073, 0.044)
      g.face('flat', 0x384448, t, gy + 1.39, 0.376, 0.81, 0.044)
    }
  }
}

export function bernalNext26(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n, sign] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -1063.81, 5528.86, -1063.81 - sign * 37.89, 5528.86 + sign * 161.64)
  const j: Job = { m, item, near, parts: [], access: near ? access : undefined }
  switch (id) {
    case '0094196': porch(j); break
    case '0052775': veranda(j); break
    case '0120979':
    case '0102896': diamond(j, id === '0120979'); break
    case '0130556': pale(j); break
    default: tile(j, id)
  }
  return recordProfile(item, j.parts)
}
