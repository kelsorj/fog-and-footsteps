// Upper Ellsworth. October 2023 marker_geo panoramas and USGS 2023
// roof strips. Positive station is downhill, negated on the west side.
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { type Part, arch, bay, garage, ivory, panel, point, railing, ridge, roundel, shell, volume } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const sites = {
  '0128857': [-1334.24, 5505.33, 13, 1],
  '0137120': [-1346.56, 5509.23, 11, 1],
  '0081436': [-1332.68, 5521.21, 11, 1],
  '0125101': [-1336.29, 5527.98, 4, 1],
  '0129426': [-1348.95, 5525.17, 8, 1],
  '0141109': [-1340.77, 5542.72, 4, 1],
  '0144701': [-1370.03, 5505.02, 6, -1],
  '0145612': [-1362.28, 5522.57, 8, -1],
  '0156124': [-1376.42, 5519.44, 4, -1],
  '0110220': [-1365.93, 5537.62, 8, -1],
} as const
type Job = { m: Wall; item: Building; parts: Part[]; near: boolean; access?: Access }
const face = (m: Wall, q: number) => panel(m, 0, m.len, -q)
const wood = 0x865141, ink = 0x343235
function glass(m: Wall, x: number, y: number, w: number, h: number, panes: number, paint = ivory, sash = 0) {
  const [u, v, r] = cell(47)
  const a = x - w / 2
  m.face('flat', paint, a, y, w, h, 0.028)
  m.face('glass', 0xf0eeee, a + 0.069, y + 0.067, w - 0.138, h - 0.134, 0.039, [u + 0.016, v + 0.011, r - 0.016, v + 0.082])
  for (let k = 1; k < panes; k++) m.face('flat', paint, a + w * k / panes - 0.025, y, 0.05, h, 0.054)
  if (sash) m.face('flat', paint, a, y + h * sash, w, 0.046, 0.053)
  m.ledge(paint, x, y - 0.023, w + 0.087, 0.07, 0.143, 0.04)
}
function landing(j: Job, l: number, r: number, q: number, d: number, y: number, c: number) {
  j.m.ledge(c, (l + r) / 2, y - 0.091, r - l, 0.182, d - q, -(q + d) / 2)
  if (j.access) {
    const [x, z] = point(j.m, (l + r) / 2, -(q + d) / 2)
    j.access.colliders.push(j.access.walker.box(x, y - 0.091, z, r - l, 0.182, d - q, j.m.yaw))
  }
}

// The stairs run across the wall. Use the same horizontal orientation
// for the treads, guard and ramp, with solid horizontal slabs at turns.
function flight(j: Job, start: number, end: number, q: number, width: number, top: number,
  paint: number, rail: number, lower?: number, timber = false) {
  const { m } = j
  const a = point(m, end, -q), b = point(m, end, -q - width)
  const f = end > start ? new Wall(m.b, ...b, ...a) : new Wall(m.b, ...a, ...b)
  const foot = lower ?? m.b.at(...point(m, start, -q - width / 2)) - 0.03
  const run = Math.abs(end - start)
  portalSteps(f, top, run, j.near, j.access, [], paint, foot, timber)
  const front = end > start ? width : 0
  if (timber) f.b.rod(paint, f.pt(front, top - 0.06), f.pt(front, foot + 0.06, run), 0.19)
  for (const h of [0.21, 0.54, 0.87])
    m.b.rod(rail, f.pt(front, top + h), f.pt(front, foot + h + 0.117, run), timber ? 0.063 : 0.085, 'matte', 'box')
  const steps = timber ? 17 : 4
  for (let k = 0; k <= steps; k++)
    f.ledge(rail, front, top + 0.425 - (top - foot - 0.11) * k / steps, 0.063, 1.02, 0.081, run * k / steps)
}

function body(j: Job, back: Point[], front: Point[], top: number, paint: number, base = j.item.base - 1.9) {
  shell(j.m.b, j.parts, [...front.map(([x, d]) => point(j.m, x, -d)), ...back], base, top, paint)
}

function gable(j: Job, f: Wall, l: number, r: number, deck: number, top: number, depth: number,
  c: number, trim = ivory, across = false) {
  const mid = (l + r) / 2, span = r - l
  ridge(f, l, r, deck, top, depth, 0x535259, c, across)
  for (let k = -6; k <= 6; k++) {
    const dim = across ? depth : span, u = k * dim / 13
    j.parts.push(volume(f, mid + (across ? 0 : u), -depth / 2 + (across ? u : 0),
      across ? span : span / 13, across ? depth / 13 : depth, deck, top - Math.abs(k) * (top - deck) / 6.5))
  }
  f.ledge(trim, mid, deck - 0.058, span + 0.16, 0.153, 0.32, 0.128)
}

function door(f: Wall, x: number, y: number, color: number, trim: number = ivory) {
  f.face('flat', trim, x - 0.57, y - 0.134, 1.14, 2.352, 0.024)
  f.face('flat', color, x - 0.49, y - 0.103, 0.98, 2.237, 0.043)
  f.face('flat', 0x51555b, x - 0.385, y + 1.34, 0.77, 0.68, 0.055)
  f.ledge(0xbca279, x + 0.39, y + 0.979, 0.07, 0.12, 0.06, 0.074)
}

function clap(f: Wall, l: number, r: number, bottom: number, top: number, c: number) {
  for (let y = bottom; y < top; y += 0.202) f.face('flat', c, l, y, r - l, 0.017, 0.013)
}

function alcove(f: Wall, x: number, y: number, width: number, trim: number, bars: boolean) {
  f.face('flat', trim, x - width / 2 - 0.04, y - 0.18, width + 0.08, 2.51, 0.025)
  f.face('flat', 0x302b2a, x - width / 2, y - 0.15, width, 2.42, 0.049)
  if (bars) for (let k = -6; k <= 6; k++) f.face('flat', 0x999593, x + width * k / 13, y, 0.025, 2.19, 0.066)
}

function facets(j: Job, f: Wall, x: number, width: number, base: number, top: number, c: number,
  tile = false, bar = 0.203, rim = ivory) {
  const h = width / 2, mid = width / 4
  const faces = bay(f, [[x - h, -0.02], [x - mid, 0.77], [x + mid, 0.77], [x + h, -0.02]], base, top, c, j.parts)
  if (!j.near) return
  for (const w of faces) {
    const u = w.len / 2
    glass(w, u, base + 0.863, w.len - 0.18, top - base - 1.36, w === faces[1] && !tile ? 2 : 1, rim, bar)
    w.ledge(c, u, top - 0.09, w.len + 0.046, 0.154, 0.142)
    if (tile) {
      const count = Math.ceil(w.len / 0.186)
      for (let k = 0; k < count; k++) {
        const ax = (k + 0.5) * w.len / count
        w.b.rod(k % 2 === 0 ? 0x865944 : 0xa7765c, w.pt(ax, top + 0.048, -0.139), w.pt(ax, top - 0.156, 0.188), 0.156)
      }
    }
  }
  if (tile) roundel(faces[1], faces[1].len / 2, base + 0.461, 0.15, 4, 0.047)
}

// The three eastern lots have related outlines but quite different
// upper profiles, lower cladding, door positions and vehicle openings.
function twins(j: Job, id: string) {
  const { item, m, near } = j
  const aqua = id === '0128857', gray = id === '0137120'
  const c = aqua ? 0xbad5d1 : gray ? 0x777e79 : 0xcdb180
  const [l, r, cap, band, gx, gy, width, x, y] = aqua
    ? [36.17, 43.97, 95.72, 92.52, 41.88, 89.24, 2.54, 37.21, 89.77]
    : gray ? [44.06, 51.16, 94.81, 91.39, 49.53, 88.22, 2.49, 45.44, 88.66]
      : [51.24, 59.18, 94.18, 90.57, 54.52, 87.53, 5.03, 58.37, 86.91]
  const back = aqua ? item.p.slice(0, 7) : gray ? item.p.slice(2, 8) : item.p.slice(0, 5)
  const gw = width / 2 + 0.082, ew = aqua ? 0.837 : gray ? 1.23 : 0.591, d = gray ? 7.68 : 7.23
  const cuts: Point[] = [[gx - gw, 6.38], [gx - gw, 6.67], [gx + gw, 6.67], [gx + gw, 6.38]]
  const recess: Point[] = [[x - ew, 6.38], [x - ew, d], [x + ew, d], [x + ew, 6.38]]
  body(j, back, [[l, 6.38], ...(aqua || gray ? [...recess, ...cuts] : [...cuts, ...recess]), [r, 6.38]],
    band, aqua || gray ? c : 0x954e44)
  body(j, back, [[l, 6.38], [r, 6.38]], cap, c, band)
  const f = face(m, 6.38)
  for (const center of [l + (r - l) * 0.251, r - (r - l) * 0.251])
    facets(j, f, center, (r - l) * 0.433, band, cap - (aqua || gray ? 0.249 : 0.018), c,
      aqua || gray, aqua || gray ? 0.523 : 0.2, aqua ? 0xb3a589 : ivory)
  if (aqua) {
    const center = (l + r) / 2
    for (let n = 0; n < 12; n++) {
      const p = (k: number) => f.pt(center + (k - 6) * 0.492, cap + 0.396 * Math.sin(k * Math.PI / 12), 0.038)
      m.b.triangle('flat', c, f.pt(center, cap - 0.03, 0.038), p(n + 1), p(n))
      m.b.rod(0x9db3ad, p(n), p(n + 1), 0.075)
    }
  }
  if (!near) return
  const g = face(m, 6.67), h = face(m, d)
  garage(g, gx, gy, width, aqua ? 0xd6d2c3 : gray ? 0x6c7575 : 0xe6dece, false)
  if (aqua) {
    arch(h, x, y - 0.21, 0.751, 2.06, 0.37, 0.029, c, ink)
    for (let i = -5; i <= 5; i++) h.face('flat', 0x929392, x + 0.134 * i, y - 0.037, 0.03, 2.065, 0.052)
    f.ledge(0xa7b9b6, 39.58, 90.48, 0.798, 0.88, 0.135, 0.077)
    for (let k = 0; k < 5; k++) g.ledge(0xb29c80, gx, gy + k * 0.53, width, 0.079, 0.056, 0.065)
    g.ledge(0xb29c80, gx, gy + 1.03, 0.092, 2.12, 0.059, 0.065)
  } else if (gray) {
    for (const dx of [-0.579, 0.579]) door(h, x + dx, dx < 0 ? 88.81 : y, 0xd09d34, 0x696b65)
    g.face('flat', ink, gx - 1.17, gy + 1.35, 2.34, 0.328, 0.061)
    g.ledge(c, gx, gy + 1.12, 0.077, 2.2, 0.059, 0.072)
  } else {
    alcove(h, x, y, 1.022, 0x794640, false)
    for (const [a, b] of [[l, gx - gw], [gx + gw, x - ew], [x + ew, r], [gx - gw, gx + gw], [x - ew, x + ew]]) {
      const foot = a === gx - gw ? gy + 2.37 : a === x - ew ? y + 2.49 : 86.78
      for (let k = 0; k < 30; k++) {
        const v = 86.74 + k * 0.13
        if (v < foot || v + 0.108 > band) continue
        for (let u = a - (k % 2) * 0.172; u < b; u += 0.344) {
          const start = Math.max(a, u)
          if (u + 0.327 <= start) continue
          f.face('flat', [0x9a6259, 0xc29d8d, 0x713f39][(k + Math.floor(7 * u)) % 3],
            start, v, Math.min(b, u + 0.327) - start, 0.107, 0.022)
        }
      }
    }
    for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++)
      g.face('flat', 0xcac2b7, gx - 2.33 + col * 1.257, gy + 0.19 + 0.357 * row, 0.924, 0.069, 0.059)
  }
}

function sage(j: Job) {
  const { item, m } = j
  const f = face(m, 6.34), c = 0x799476, trim = 0xe2d6af
  body(j, item.p.slice(0, 2), [[59.24, 6.34], [62.11, 6.34], [62.11, 7.35], [63.36, 7.35],
    [63.36, 6.34], [63.52, 6.34], [63.52, 6.62], [66.16, 6.62], [66.16, 6.34], [66.34, 6.34]], 92.01, c)
  gable(j, f, 59.24, 66.34, 92.01, 95.35, 8.26, c, trim)
  if (!j.near) return
  f.ledge(c, 64.84, 90.24, 2.64, 3.54, 0.28, -0.14)
  f.ledge(c, 62.735, 90.5, 1.25, 3.02, 1.01, -0.505)
  clap(f, 59.24, 66.34, 89, 91.88, 0x516854)
  for (const x of [60.79, 64.8]) glass(f, x, 89.05, 2.43, 2.34, 2, trim, 0.49)
  glass(f, 60.55, 87.08, 0.784, 0.91, 2, trim)
  alcove(face(m, 7.35), 62.735, 86.23, 1.12, trim, true)
  garage(face(m, 6.62), 64.84, 86.05, 2.48, 0x972e25, true)
}

function garden(j: Job) {
  const { item, m, parts } = j
  const c = 0xe2e4e0, trim = 0x6b9ca9
  const front = face(m, 7.7), rear = face(m, 11.14)
  body(j, item.p.slice(4), [[66.5, 7.7], [66.68, 7.7], [66.68, 8.23], [67.91, 8.23], [67.91, 7.7],
    [73.49, 7.7]], 88.38, c)
  body(j, item.p.slice(4), [[66.61, 11.14], [73.47, 11.14]], 91.21, c, 88.38)
  gable(j, rear, 66.61, 73.47, 91.21, 92.96, 6.77, c, trim)
  gable(j, front, 66.51, 71.69, 88.38, 89.84, 3.44, c, trim)
  front.ledge(trim, 72.58, 88.34, 1.83, 0.16, 0.24, 0.09)
  const fence = face(m, 6.042)
  fence.ledge(c, 70.747, 85.61, 5.425, 1.11, 0.197)
  parts.push(volume(fence, 70.747, 0, 5.425, 0.197, 85.04, 86.165))
  if (!j.near) return
  clap(front, 67.93, 73.48, 85.27, 88.33, 0xabbac0)
  door(face(m, 8.23), 67.29, 85.54, 0x965b33, trim)
  for (const x of [69.03, 72.33]) {
    front.face('flat', trim, x - 0.857, 86.31, 1.714, 1.37, 0.026)
    glass(front, x, 86.37, 1.48, 1.25, 2, ivory, 0.53)
  }
  for (const x of [69.03, 72.33]) {
    for (const s of [-1, 1]) front.face('flat', ivory, x + s * 0.357 - 0.016, 87.04, 0.032, 0.515, 0.06)
    front.face('flat', ivory, x - 0.69, 87.287, 1.38, 0.031, 0.065)
  }
  glass(face(m, 10.95), 70.04, 91.24, 1.42, 1.03, 2)
  rear.face('flat', c, 69.04, 90.73, 1.94, 0.53, 0.02)
  for (let y = 85.09; y < 86.07; y += 0.168) fence.face('flat', 0xadb6b5, 68.03, y, 5.42, 0.017, 0.104)
  for (let n = 0; n <= 3; n++) fence.ledge(trim, 68.08 + n * 1.76, 85.63, 0.092, 1.24, 0.238)
  for (let n = 0; n < 12; n++) m.b.solid('crown', [0x46723c, 0xc66e27, 0x7a853e][n % 3],
    ...fence.pt(68.3 + n * 0.432, 86.179, -0.18), 0.49, 0.34, 0.46)
  railing(rear, 72.56, 88.4, 1.73, 2.39, 0xa0704f)
}

function navy(j: Job) {
  const { m, item } = j
  const c = 0x354a64, f = face(m, 6.06)
  const back = item.p.slice(0, 2)
  body(j, back, [[74.1, 6.44], [74.62, 6.44], [74.62, 6.79], [79.43, 6.79], [79.43, 6.44],
    [79.89, 6.44], [79.89, 7.99], [81.31, 7.99], [81.31, 6.44], [81.48, 6.44]], 87.18, c)
  body(j, back, [[74.1, 6.06], [81.48, 6.06]], 90.44, c, 87.18)
  if (!j.near) return
  for (const x of [76.15, 79.81]) glass(f, x, 88.23, 2.49, 1.31, 3, ink)
  garage(face(m, 6.79), 77.02, 84.54, 4.62, 0x656361, true)
  alcove(face(m, 7.99), 80.6, 84.01, 1.31, c, false)
}

// A shallow transverse ridge lies back from the blue cornice. The
// landing half-way up the white stair serves the separate lower door.
function cornice(j: Job) {
  const { m, item } = j
  const f = face(m, 8.51), blue = 0x425779, rail = 0xa2a8a7, c = 0xe4e5e4
  body(j, item.p.slice(0, 4), [[-59.03, 8.51], [-51.36, 8.51]], 95.84, c)
  gable(j, f, -59.03, -51.36, 95.84, 97.92, 7.13, c, blue, true)
  flight(j, -58.36, -56.62, 6.48, 1.42, 89.68, 0x918d84, rail)
  landing(j, -56.62, -55.56, 6.48, 8.51, 89.68, rail)
  flight(j, -55.56, -52.76, 6.48, 1.42, 92.16, 0x918d84, rail, 89.68)
  landing(j, -52.76, -51.37, 6.48, 8.51, 92.16, rail)
  landing(j, -55.38, -52.76, 7.91, 8.51, 92.16, rail)
  // The painted stair enclosure continues below the two landings.
  for (const [l, r, y] of [[-56.62, -55.56, 89.68], [-52.76, -51.37, 92.16]]) {
    const span = r - l, x = (l + r) / 2, low = 87.93
    m.ledge(0x918d84, x, (low + y - 0.18) / 2, span, y - low - 0.18, 2.03, -7.495)
    j.parts.push(volume(m, x, -7.495, span, 2.03, low, y - 0.21))
  }
  if (!j.near) return
  for (const h of [0.21, 0.54, 0.87]) m.ledge(rail, -54.07, 92.16 + h, 2.62, 0.094, 0.104, -7.91)
  for (const x of [-55.33, -54.12, -52.81]) m.ledge(rail, x, 92.62, 0.071, 1.01, 0.109, -7.91)
  for (const [l, r, y] of [[-56.62, -55.56, 89.68], [-52.76, -51.37, 92.16]]) {
    for (const h of [0.21, 0.54, 0.87]) m.ledge(rail, (l + r) / 2, y + h, r - l, 0.094, 0.101, -6.48)
  }
  clap(f, -59.01, -51.4, 88.52, 95.69, 0xb5b7b5)
  glass(f, -57.69, 89.93, 0.806, 1.52, 1, ivory, 0.451)
  door(f, -56.09, 89.68, 0x76858e)
  glass(f, -57.35, 92.99, 2.22, 2.11, 3, ivory, 0.807)
  for (const x of [-54.84, -53.55]) glass(f, x, 92.71, 0.91, 1.78, 1, ivory, 0.76)
  door(f, -52.07, 92.16, 0xd3d3ce)
  f.ledge(blue, -55.2, 95.67, 7.84, 0.219, 0.652)
  for (let k = 0; k < 13; k++) f.ledge(blue, -58.81 + k * 0.59, 95.461, 0.139, 0.16, 0.36, 0.114)
}

function white(j: Job) {
  const { m, item } = j
  const c = 0xeaece8, f = face(m, 8.54)
  body(j, item.p.slice(2), [[-66.76, 8.54], [-66.49, 8.54], [-66.49, 8.81], [-63.8, 8.81],
    [-63.8, 8.54], [-59.2, 8.54]], 94.05, c)
  gable(j, f, -66.76, -59.2, 94.05, 97.32, 8.96, c)
  facets(j, f, -65.12, 3.08, 89.88, 93.84, c, false, 0)
  flight(j, -59.75, -62.47, 6.69, 1.32, 89.97, 0xb9afa2, ink)
  landing(j, -63.74, -62.47, 6.69, 8.54, 89.97, c)
  m.ledge(c, -63.105, 88.39, 1.27, 2.79, 1.85, -7.615)
  j.parts.push(volume(m, -63.105, -7.615, 1.27, 1.85, 86.995, 89.75))
  if (!j.near) return
  clap(f, -63.79, -59.21, 87.76, 93.97, 0xbabdbc)
  garage(face(m, 8.81), -65.145, 87.37, 2.5, 0xededeb, true)
  door(f, -63.1, 89.97, 0xa74a43, 0x315264)
  glass(f, -60.73, 90.93, 1.44, 1.83, 1, ivory, 0.251)
  glass(f, -60.64, 89, 0.639, 0.592, 1)
  glass(face(m, 8.35), -62.98, 94.44, 1.49, 1.28, 2)
  railing(f, -63.106, 89.97, 1.267, 1.85, ink)
  m.ledge(0x3a7b83, -61.27, 88.121, 0.673, 0.451, 0.108, -6.604)
}

function shingle(j: Job) {
  const { m, item } = j
  const c = 0x654337, blue = 0x374864
  const f = face(m, 9.48)
  body(j, item.p.slice(0, 2), [[-71.82, 9.48], [-66.86, 9.48]], 92.19, c)
  gable(j, f, -71.82, -66.86, 92.19, 94.46, 9.9, c, ink)
  flight(j, -72.77, -69.44, 6.75, 1.35, 89.41, 0x7d736d, blue)
  landing(j, -69.44, -66.86, 6.75, 9.48, 89.41, blue)
  m.ledge(blue, -68.15, 89.65, 2.58, 1.05, 0.172, -6.75)
  m.ledge(0x747276, -71.055, 86.26, 3.23, 1.16, 0.22, -6.705)
  const corner = (x: number, y: number) => m.pt(x, y, -6.74)
  m.b.quad('flat', blue, corner(-72.77, 85.84), corner(-69.44, 85.84), corner(-69.44, 90.18), corner(-72.77, 86.81))
  if (!j.near) return
  clap(f, -71.81, -66.88, 89.55, 92.09, 0x492e2a)
  glass(f, -70.35, 89.95, 1.8, 1.78, 2, 0x935f52, 0.52)
  door(f, -67.96, 89.41, 0x9e4b4c, blue)
  garage(f, -68.16, 86.95, 2.39, 0x222932, false)
  m.ledge(blue, -69.46, 87.86, 0.167, 2.79, 2.73, -8.115)
  m.ledge(blue, -66.93, 87.86, 0.167, 2.79, 1.02, -8.97)
  m.ledge(ivory, -66.93, 86.93, 0.164, 0.81, 1.71, -7.605)
}

// Open timber treads run back towards the projecting six-light box.
// The top deck returns across the wall to the right-hand entrance.
function timber(j: Job) {
  const { m, item } = j
  const c = 0x674a40
  body(j, item.p.slice(4), [[-82.25, 8.58], [-78.76, 8.58], [-78.76, 9.62], [-74.33, 9.62]],
    90.66, c)
  const f = face(m, 8.58), h = face(m, 9.62)
  const upper = volume(m, -80.505, -11.61, 3.49, 6.06, 90.66, 92.25)
  shell(m.b, j.parts, upper.p, upper.base, upper.top, c)
  gable(j, h, -78.76, -74.33, 90.66, 92.05, 10.93, c, ink)
  flight(j, -74.53, -77.61, 6.64, 1.22, 88.03, wood, wood, undefined, true)
  landing(j, -78.74, -77.61, 6.64, 7.86, 88.03, wood)
  landing(j, -78.74, -74.33, 7.86, 9.62, 88.03, wood)
  if (!j.near) return
  railing(m, -78.175, 88.03, 1.13, -6.64, wood)
  railing(m, -75.97, 88.03, 3.28, -7.86, wood)
  for (const [x, q] of [[-78.61, 6.74], [-74.45, 7.91]])
    m.ledge(wood, x, 86.31, 0.129, 3.52, 0.129, -q)
  clap(f, -82.22, -78.78, 87.42, 92.18, 0x452f2b)
  clap(h, -78.74, -74.36, 88.08, 90.61, 0x452f2b)
  garage(f, -80.51, 85.01, 2.94, 0x48604c, true)
  glass(f, -80.5, 88.49, 2.69, 2.71, 3, 0xc0b7a6, 0.492)
  door(h, -75.14, 88.03, 0x986e51)
  alcove(h, -78.06, 85.55, 1.05, wood, false)
}

export function bernalNext29(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n, sign] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -1339.37, 5459.28, -1339.37 - sign * 29.65, 5459.28 + sign * 130.72)
  const j: Job = { m, item, near, parts: [], access: near ? access : undefined }
  switch (id) {
    case '0128857': case '0137120': case '0081436': twins(j, id); break
    case '0125101': sage(j); break
    case '0129426': garden(j); break
    case '0141109': navy(j); break
    case '0144701': cornice(j); break
    case '0145612': white(j); break
    case '0156124': shingle(j); break
    case '0110220': timber(j)
  }
  return recordProfile(item, j.parts)
}
