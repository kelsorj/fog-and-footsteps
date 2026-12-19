import type { MeshLambertMaterial } from 'three'
import { Wall, roof, type Batch, type Building, type Point } from './geometry'
import { arch, bay, ivory, panel, point, shell, windowPane } from './houseDetails'
import { entry, shopWindow } from './judahShops'
import { block, sign, type Site } from './marquee'
import { recordProfile } from './surveyLevels'

const faces = new Map<string, [number, number]>([
  ['0006781', [-3842.17, 10]],
  ['0022827', [-3841.99, 20]],
  ['0112572', [-3866.12, 16]],
  ['0123620', [-3866.09, 8]],
  ['0023900', [-3886.43, 10]],
])
const graphite = 0x423e43,
  cement = 0xaaa4a5,
  cream = 0xf7eedc,
  silver = 0xd6cec8,
  rust = 0x983327

// The polygon in the inventory includes the projecting light box. Keep
// the pentagonal return over the doors clear down to the sidewalk.
function lightBox(s: Site) {
  const { w, parts, near } = s,
    b = w.b
  const shape: Point[] = [
    [5.58, 0.46],
    [5.58, 2.04],
    [7.22, 4.68],
    [12.83, 4.68],
    [14.53, 2.07],
    [14.53, 0.46],
  ]
  const ring = shape.map(([x, z]) => point(w, x, z))
  const base = 74.86,
    top = 76.25
  parts.push({ p: ring, base, top })
  roof(b, ring, top, graphite)
  roof(b, ring, base, 0x5d4537)
  for (const [i, p] of ring.entries()) {
    const f = new Wall(b, ...p, ...ring[(i + 1) % ring.length])
    f.face('flat', graphite, 0, base, f.len, top - base)
    if (i < 1 || i > 3) continue
    const mid = f.len / 2
    f.face('flat', cream, 0.03, base + 0.11, f.len - 0.06, 1.16, 0.02)
    for (const y of [base + 0.057, top - 0.057]) f.ledge(rust, mid, y, f.len + 0.08, 0.113, 0.14, 0.04)
    sign(
      s,
      f,
      'baseball-' + i,
      mid,
      base + 0.13,
      f.len - 0.11,
      1.12,
      0.04,
      ['SF BASEBALL ACADEMY', '3010 GEARY', 'SAN FRANCISCO'],
      '#302723',
      '#ffeac1',
    )
    if (near) {
      for (const y of [base + 0.51, base + 0.87]) f.ledge(0x836449, mid, y, f.len, 0.017, 0.018, 0.053)
      const n = Math.floor(f.len / 0.22)
      for (let j = 0; j < n; j++)
        f.face('unlit', 0xffdd99, ((j + 0.38) * f.len) / n, base + 0.026, 0.05, 0.05, 0.119)
    }
  }
  for (const x of [7.22, 12.83]) b.rod(graphite, w.pt(x, 78.66, 0.56), w.pt(x, 76.24, 4.59), 0.04)
}

function blade(s: Site) {
  const { w } = s,
    b = w.b
  // Tapered concrete returns. The highest laser returns on the tower
  // follow the diagonal from the two shoulders to the sign.
  for (const d of [-1, 1]) {
    const section = (x: number, y: number, z: number) => w.pt(10 + d * x, y, z)
    const steps = [0, 1.05, 2.04, 2.94]
    for (let j = 0; j < 3; j++) {
      const l = steps[j],
        r = steps[j + 1],
        out = 0.86 - j * 0.145
      const h = 85.25 - 1.14 * l,
        low = 85.25 - 1.14 * r
      const a = section(l, h, out),
        c = section(r, low, out),
        e = section(l, h, -2.43),
        f = section(r, low, -2.43)
      block(
        s,
        10 + Math.min(d * l, d * r),
        10 + Math.max(d * l, d * r),
        -2.43,
        out,
        78.8,
        low,
        j === 0 ? silver : cement,
      )
      b.triangle('flat', j === 0 ? silver : cement, a, c, section(l, low, out))
      b.triangle('flat', cement, e, f, section(l, low, -2.43))
      b.quad('flat', graphite, a, c, f, e)
      b.triangle('flat', cement, section(l, low, out), a, e)
      b.triangle('flat', cement, section(l, low, out), e, section(l, low, -2.43))
      if (j < 2) w.ledge(0x817878, 10 + d * r, (76.18 + low) / 2, 0.105, low - 76.18, 0.28, out - 0.08)
    }
    if (s.near)
      for (let k = 0; k < 6; k++) {
        const h = 77.92 + k * 1.03
        b.rod(0x716b6b, section(0.18, h, 0.884), section(1.01, h - 0.78, 0.884), 0.056)
      }
  }
  block(s, 9.74, 10.26, 0.71, 2.37, 76.92, 87.02, rust)
  for (const d of [-1, 1]) {
    const x = 10 + d * 0.26
    const f = new Wall(b, ...point(w, x, 1.54 + d * 0.83), ...point(w, x, 1.54 - d * 0.83))
    sign(s, f, 'bridge-' + d, 0.83, 77.13, 1.46, 9.42, 0.024, [...'BRIDGE'], '#f7eed9', '#a93d31')
    for (const u of [0.055, 1.605]) f.ledge(0xe5a36b, u, 81.95, 0.084, 10.12, 0.082, 0.036)
    for (const h of [77.02, 86.97]) f.ledge(rust, 0.83, h, 1.76, 0.139, 0.19, 0.025)
  }
}

function bridge(s: Site) {
  const { w, lot, near, parts } = s,
    b = w.b
  // Auditorium and stepped lobby. Maintain the rear corner and setback.
  shell(b, parts, [...lot.p.slice(0, 4), point(w, 1.34, -6), point(w, 16.48, -6)], 70.73, 79.76, cement)
  block(s, 2.24, 15.82, -30.16, -6, 79.76, 80.16, cement)
  block(s, 3.8, 14.04, -30.16, -6, 80.16, 80.63, cement)
  block(s, 8.46, 11.76, -13.78, -8.1, 80.63, 81.55, graphite)
  block(s, 2.64, 16.48, -6, -1.22, 70.72, 76.16, cement)
  block(s, 2.64, 5.76, -1.22, 0.37, 70.72, 76.16, cement)
  block(s, 14.21, 16.48, -1.22, 0.37, 70.72, 76.16, cement)
  block(s, 2.64, 16.48, -1.22, 0.37, 74.85, 77.64, cement)
  block(s, 6.02, 14.06, -5.99, 0.54, 76.16, 78.8, cement)
  for (const d of [-1, 1]) {
    const x = d === -1 ? 4.28 : 15.34,
      width = d === -1 ? 3.22 : 2.18
    for (const y of [74.56, 74.86, 75.95, 76.12, 77.61]) w.ledge(silver, x, y, width, 0.081, 0.14, 0.415)
    const l = 10 + 4.04 * d
    block(s, Math.min(l, l + d * 0.46), Math.max(l, l + d * 0.46), -0.14, 0.49, 77.64, 78.21, cement)
  }
  const doors = panel(w, 0, 16.48, -1.22)
  doors.face('flat', graphite, 5.76, 70.7, 8.45, 4.15, 0.02)
  if (near) {
    w.ledge(graphite, 10, 74.86, 8.46, 0.08, 1.61, -0.42)
    for (const x of [9.43, 10.57]) entry(doors, x, 1.12, 2.61, ivory)
    for (const x of [7.31, 12.67]) shopWindow(doors, x, 2.95, 71.74, 74.49, 3, graphite)
    shopWindow(doors, 10, 2.32, 74.28, 74.75, 2, silver)
    shopWindow(panel(w, 0, 6, 0.37), 4.14, 1.76, 72.64, 74.24, 2, graphite)
    w.ledge(graphite, 4.14, 74.41, 2.05, 0.34, 0.84, 0.74)
    for (const x of [5.76, 14.21]) w.ledge(graphite, x, 73.1, 0.12, 3.72, 1.64, -0.41)
  }
  lightBox(s)
  blade(s)
}

function corner(s: Site) {
  const {
    w: { b },
    lot: { p },
    parts,
    near,
  } = s
  const f = new Wall(b, ...p[0], ...p[7])
  // The two bays above Geary and the returns on Blake start above the shops.
  shell(b, parts, [p[0], p[7], p[18], p[19]], 71.32, 75.26, graphite)
  shell(b, parts, p, 75.26, 84.15, cream)
  roof(b, p, 75.26, cream)
  shell(b, parts, p, 84.15, 84.35, silver)
  const dark = 0x242527
  f.face('flat', dark, 0, 71.42, f.len, 3.8, 0.02)
  const side = new Wall(b, ...p[7], ...p[18])
  for (const wall of [side, f]) wall.ledge(dark, wall.len / 2, 75.11, wall.len, 0.24, 0.21, 0.08)
  for (let i = 1; i < 18; i++) {
    const g = new Wall(b, ...p[i], ...p[i + 1]),
      u = g.len / 2
    g.ledge(ivory, u, 84.14, g.len + 0.12, 0.18, 0.26, 0.095)
    if (!near || g.len < 0.8) continue
    g.ledge(0xc8c0ba, u, 83.77, g.len + 0.06, 0.073, 0.13, 0.053)
    const inset = i === 10 || i === 14
    if (inset) g.face('flat', 0x918b8d, 0, 75.26, g.len, 8.48, 0.01)
    for (let j = 0; j < 3; j++) {
      if (i === 10) {
        g.face('flat', cream, 0.28, 75.26, 2.52, 8.48, 0.04)
        windowPane(g, 1.54, 76.26 + j * 2.92, 1.42, 1.32, 2, 0.04)
        windowPane(g, 4.31, 76.26 + j * 2.92, 0.78, 1.32, 1)
        continue
      }
      const wide = g.len > 1.83
      const span = wide ? Math.min(1.92, g.len - 0.52) : g.len - 0.26
      windowPane(g, u, 75.91 + j * 2.92, span, 1.8, wide ? 2 : 1, 0, ivory)
      g.ledge(silver, u, 75.91 + j * 2.92, span + 0.04, 0.075, 0.14, 0.083)
    }
  }
  if (!near) return
  for (const u of [2, 6.96]) shopWindow(f, u, 3.03, 72.48, 74.45, 3, dark)
  entry(f, 4.46, 1.37, 2.49, silver)
  f.ledge(cream, 4.44, 74.85, 4.25, 0.64, 0.83, 0.37)
  sign(s, f, 'office', 4.44, 74.59, 1.8, 0.51, 0.804, ['FedEx'], '#503767', '#fff9eb')
  shopWindow(side, 4.22, 4.89, 72.56, 74.65, 5, dark)
  entry(side, 1.12, 1.28, 2.33, dark)
  sign(s, side, 'shipping', 1.12, 74.39, 1.54, 0.5, 0.082, ['FedEx'], '#503767', '#fff9eb')
  for (const u of [14.25, 17.1]) entry(side, u, 1.52, 2.36, silver)
  for (const u of [19.35, 22.25]) {
    const base = b.at(...point(side, u, 0))
    side.face('flat', silver, u - 1.3, base - 0.29, 2.6, 2.57, 0.024)
    side.face('flat', dark, u - 1.23, base - 0.29, 2.46, 2.46, 0.035)
    for (let j = 1; j < 5; j++) side.ledge(graphite, u, base + j * 0.43, 2.45, 0.024, 0.032, 0.041)
    for (const x of [u - 0.58, u + 0.58]) side.face('flat', 0x41505a, x - 0.54, base + 1.4, 1.08, 0.23, 0.047)
  }
}

function shops(s: Site) {
  const {
    lot: { id, p, base },
    parts,
    near,
    w,
  } = s
  const b = w.b
  if (id === '0112572') {
    const yellow = 0xedd075,
      trim = 0xf1debf
    shell(b, parts, p, base - 0.58, 78.96, yellow)
    for (const x of [1.89, 5.65]) {
      const faces = bay(
        w,
        [
          [x - 1.68, 0],
          [x - 0.93, 0.59],
          [x + 0.93, 0.59],
          [x + 1.68, 0],
        ],
        74.45,
        77.98,
        yellow,
        parts,
      )
      for (const g of faces) {
        g.ledge(trim, g.len / 2, 77.91, g.len + 0.13, 0.17, 0.22, 0.07)
        if (near) windowPane(g, g.len / 2, 75.05, g.len - 0.17, 1.91, g.len > 1.6 ? 2 : 1, 0, trim)
      }
    }
    w.ledge(trim, w.len / 2, 78.83, w.len, 0.095, 0.23, 0.07)
    w.ledge(0xc89c54, w.len / 2, 74.47, w.len, 0.108, 0.19, 0.07)
    if (!near) return
    shopWindow(w, 2.27, 3.95, 71.4, 73.64, 4, graphite)
    entry(w, 1.05, 0.97, 2.36, trim, 0.047)
    arch(w, 6.02, 71, 0.95, 2.13, 0.76, 0.045, 0xc79658, 0x372627)
    entry(w, 6.02, 1.05, 2.15, graphite, 0.06)
    const at = (u: number, t: number) => w.pt(u, 73.46 + 0.61 * Math.cos(t), 0.78 * Math.sin(t))
    for (let i = 0; i < 8; i++) {
      const l = (i * Math.PI) / 16,
        r = l + Math.PI / 16
      b.quad('flat', 0x51383e, at(0.08, l), at(4.57, l), at(4.57, r), at(0.08, r))
      for (const u of [0.08, 4.57]) b.triangle('flat', graphite, w.pt(u, 73.46), at(u, l), at(u, r))
    }
    w.ledge(0x51383e, 2.325, 73.34, 4.49, 0.24, 0.06, 0.78)
  } else if (id === '0123620') {
    shell(b, parts, p, base - 0.62, 79, cream)
    const front = panel(w, 1.67, 5.97, 0)
    block(s, 1.67, 5.97, -0.25, 0, 79, 79.48, cream)
    for (const d of [-1, 1]) {
      const edge = (z: number) => front.pt(2.15 + d * 2.15, 79.48, z)
      const ridge = (z: number) => front.pt(2.15, 79.75, z)
      for (const z of [0, -0.25]) b.triangle('flat', cream, edge(z), ridge(z), front.pt(2.15, 79.48, z))
      b.quad('flat', ivory, edge(0), ridge(0), ridge(-0.25), edge(-0.25))
    }
    w.ledge(ivory, 3.82, 78.41, w.len + 0.13, 0.22, 0.52, 0.196)
    w.ledge(cement, 3.82, 74.89, w.len, 0.16, 0.22, 0.08)
    w.ledge(silver, 3.82, 74.23, w.len, 1.15, 0.18, 0.08)
    sign(s, w, 'dentist', 3.82, 73.86, 6.3, 0.71, 0.185, ['DENTAL OFFICE'], '#313344', '#e4ded8')
    if (!near) return
    entry(w, 6.58, 1.49, 2.64, cement)
    entry(w, 2.74, 1.09, 2.47, ivory)
    for (const x of [1.42, 4.05]) shopWindow(w, x, 1.44, 71.54, 73.36, 1, cement)
    w.ledge(graphite, 2.74, 73.52, 4.34, 0.22, 0.82, 0.35)
    windowPane(w, 1.88, 75.28, 2.87, 2.22, 3)
  } else {
    shell(b, parts, p, base - 0.76, 77.62, 0x86392c)
    w.ledge(0x682622, w.len / 2, 77.51, w.len, 0.22, 0.31, 0.11)
    if (!near) return
    for (const u of [2.82, 9.86]) {
      shopWindow(w, u, 3.8, 71.03, 73.63, 3, 0x613129)
      w.ledge(silver, u, 71.02, 3.93, 0.061, 0.16, 0.085)
    }
    w.ledge(silver, 6.35, 73.16, 2.12, 0.19, 0.16, 0.08)
    entry(w, 6.35, 1.41, 2.74, graphite)
    w.ledge(0x632527, w.len / 2, 73.8, w.len, 0.21, 0.52, 0.21)
  }
}

export function bridgeTheatre(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const match = faces.get(lot.id)
  if (!match || lot.p[0]?.[0] !== match[0] || lot.p.length !== match[1]) return
  const i = lot.id === '0123620' ? 6 : 0
  const w =
    lot.id === '0006781'
      ? new Wall(b, -3858.5, 500.5, -3842, 500.5)
      : new Wall(b, ...lot.p[i], ...lot.p[i + 1])
  const s: Site = { w, lot, near, owned, parts: [] }
  if (lot.id === '0006781') bridge(s)
  else if (lot.id === '0022827') corner(s)
  else shops(s)
  lot.top = Math.max(...s.parts.map((part) => part.top))
  return recordProfile(lot, s.parts)
}
