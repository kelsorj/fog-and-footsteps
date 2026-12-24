// Upper Nevada at Powhattan. October 2023 panoramas by marker_geo
// and USGS 2023 returns. Distances run downhill, reversed on the west.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { type Part, garage, ivory, panel, point, ridge, shell, shrub, volume } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const sites = {
  '0120415': [-1041.22, 5537.91, 6, 1],
  '0127026': [-1076.1, 5535.04, 6, -1],
  '0141635': [-1046.15, 5544.8, 10, 1],
  '0147028': [-1090.09, 5531.69, 8, -1],
  '0079747': [-1078.42, 5542.42, 4, -1],
  '0147042': [-1049.88, 5543.93, 10, 1],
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
// Recesses are part of the ground ring. Keep the real rear corners.
function build(j: Job, back: Point[], low: Point[], high: Point[], band: number, deck: number, color: number) {
  const { m, parts } = j
  const plan = (p: Point[]) => [...p.map(([x, d]) => point(m, x, -d)), ...back]
  shell(m.b, parts, plan(low), j.item.base - 1.44, band, color)
  shell(m.b, parts, plan(high), band, deck, color)
  roof(m.b, plan(high), band - 0.016, color)
}
function clapboard(f: Wall, left: number, right: number, base: number, top: number, shade: number) {
  for (let y = base; y < top; y += 0.177)
    f.face('flat', shade, left, y, right - left, 0.012, 0.011)
}

function sectional(f: Wall, x: number, y: number, width: number, n: number, color: number, rim: number) {
  const left = x - width / 2
  f.face('flat', rim, left - 0.055, y - 0.275, width + 0.11, 2.591, 0.026)
  f.face('flat', color, left, y - 0.24, width, 2.5, 0.041)
  for (let i = 1; i < n; i++) f.face('flat', rim, left + i * width / n - 0.035, y, 0.07, 2.245, 0.053)
  for (let i = 0; i < 5; i++) f.face('flat', rim, left, y + 0.55 * i, width, 0.065, 0.055)
}

function entrance(f: Wall, x: number, y: number, c: number) {
  f.face('flat', ivory, x - 0.519, y - 0.05, 1.038, 2.293, 0.026)
  f.face('flat', c, x - 0.473, y - 0.039, 0.946, 2.195, 0.049)
  f.face('flat', 0x253033, x - 0.372, y + 0.312, 0.744, 1.715, 0.06)
  f.ledge(0xb59059, x + 0.399, y + 1.009, 0.062, 0.109, 0.06, 0.075)
}

// The red garage opens onto Powhattan. The measured west face on
// Nevada lies at q=8.2, leaving room for the actual curb ramp.
function red(j: Job) {
  const { m, near, parts } = j
  const c = 0xb34d43, trim = 0xe4ded4
  const f = new Wall(m.b, ...point(m, -2.33, -24), ...point(m, -2.33, -8.2))
  const west = face(m, 8.2)
  const plan = (rows: Point[]) => [...rows.map(([x, q]) => point(m, x, -q)), point(m, 3.75, -24)]
  const low = plan([[-2.33, 24], [-2.33, 17.61], [-1.39, 17.61], [-1.39, 15.76], [-2.33, 15.76],
    [-2.33, 13.62], [-2.12, 13.62], [-2.12, 8.95], [-2.33, 8.95], [-2.33, 8.2], [3.75, 8.2]])
  const high = plan([[-2.33, 24], [-2.33, 20.45], [-3.05, 20.45], [-3.05, 17.28],
    [-2.33, 17.28], [-2.33, 8.2], [3.75, 8.2]])
  shell(m.b, parts, low, 53, 59.78, 0xa9483e)
  shell(m.b, parts, high, 59.78, 62.99, c)
  roof(m.b, high, 59.77, c)
  f.ledge(trim, 7.9, 62.98, 15.8, 0.19, 0.2)
  west.ledge(trim, 0.71, 62.98, 6.08, 0.19, 0.2)
  f.ledge(trim, 5.135, 62.98, 3.25, 0.2, 0.84, 0.425)
  if (!near) return
  clapboard(west, -2.3, 3.75, 59.83, 62.86, 0x8e352c)
  clapboard(f, 0, 15.8, 59.83, 62.86, 0x8e352c)
  sectional(panel(f, 0, f.len, -0.21), 12.715, 57.04, 4.52, 3, c, 0xd7c7b3)
  const recess = panel(f, 0, f.len, -0.94)
  recess.face('flat', 0x392d2d, 6.43, 56.16, 1.76, 3.15, 0.038)
  for (let i = 0; i < 14; i++) recess.face('flat', 0x685758, 6.45 + i * 0.13, 56.34, 0.029, 2.96, 0.052)
  const jamb = new Wall(m.b, ...point(m, -2.33, -17.61), ...point(m, -1.39, -17.61))
  jamb.face('flat', 0x5f342f, 0, 56.58, 0.94, 2.87, 0.011)
  f.ledge(0x793a36, 7.33, 59.43, 1.96, 0.18, 0.91, -0.43)
  const bay = panel(f, 3.55, 6.72, 0.72)
  clapboard(bay, 0, bay.len, 59.88, 62.92, 0x8e352c)
  glass(bay, 1.58, 60.79, 1.98, 1.58, 2)
  const side = new Wall(m.b, ...point(m, -3.05, -17.28), ...point(m, -2.33, -17.28))
  glass(side, 0.37, 60.79, 0.61, 1.58, 1, trim, 0.51)
  glass(f, 2.38, 57.94, 1.51, 1.32, 2, 0x846864)
  glass(f, 8.77, 60.79, 1.97, 1.58, 2)
  glass(f, 10.79, 61.32, 1.13, 0.93, 2)
  glass(west, 0.96, 60.75, 1.87, 1.47, 2)
  glass(west, 1.06, 58.02, 1.77, 0.96, 1, 0xb9aea2)
  for (let i = 0; i < 11; i++) west.ledge(0xccc2b4, 0.23 + i * 0.166, 58.51, 0.026, 0.96, 0.031, 0.086)
  for (const x of [-2.28, 3.68]) west.ledge(trim, x, 61.35, 0.079, 3.15, 0.08)
  west.ledge(0x867f76, -1.31, 57.42, 0.45, 0.85, 0.12)
  for (const x of [-1.89, -1.65]) west.ledge(0x797473, x, 57.34, 0.06, 1.14, 0.091)
}

function blue(j: Job) {
  const { m, item, parts } = j
  const c = 0xa3b2cb, trim = 0x334466
  const f = face(m, 10.4)
  build(j, item.p.slice(2), [[-8.82, 10.4], [-8.55, 10.4], [-8.55, 10.72], [-5.38, 10.72],
    [-5.38, 10.4], [-0.04, 10.4]], [[-8.82, 10.4], [-0.04, 10.4]], 59.03, 61.6, c)
  ridge(f, -8.82, -0.04, 61.6, 62.59, 7.52, 0x464d55, c, true)
  // One front pediment over the garage. The second gable belongs
  // to a narrower upper room well behind the street parapet.
  ridge(f, -8.77, -5.83, 61.6, 62.59, 3.68, 0x404d58, c, false, 0.038)
  ridge(face(m, 18.64), -4.83, -0.72, 63.53, 64.75, 4.26, 0x404d58, c, false)
  const rear = [[-4.83, 18.64], [-0.72, 18.64], [-0.72, 22.9], [-4.83, 22.9]].map(([u, q]) => point(m, u, -q))
  shell(m.b, parts, rear, 61.6, 63.53, c)
  parts.push(volume(m, -2.775, -20.77, 1.1, 4.26, 63.53, 64.75))
  for (let k = 0; k < 12; k++) parts.push(volume(f, -4.43, -0.627 * (k + 0.5), 8.78, 0.627, 61.6,
    62.59 - Math.max(0, Math.abs(k - 5.5) - 0.5) * 0.165))
  f.ledge(trim, -4.43, 61.61, 8.87, 0.127, 0.24)
  if (!j.near) return
  clapboard(f, -8.82, -0.04, 59.06, 61.52, 0x717e99)
  f.ledge(trim, -4.43, 59.02, 8.79, 0.069, 0.07)
  sectional(face(m, 10.72), -6.97, 56.56, 3.06, 3, 0x8794ac, trim)
  glass(f, -7.22, 59.54, 1.98, 1.56, 3, trim)
  glass(f, -2.97, 59.54, 3.08, 1.6, 3, trim)
  glass(f, -4.52, 58.23, 0.99, 0.44, 2, trim)
  const side = new Wall(m.b, ...point(m, -0.04, -10.4), ...item.p[2])
  side.face('flat', 0x393946, 1.43, 57.72, 1.54, 2.64, 0.06)
  side.ledge(trim, 2.2, 60.37, 2.16, 0.14, 0.79, 0.28)
  for (let n = 0; n < 10; n++) {
    const x = -4.3 + n * 0.41
    m.b.solid('crown', n % 2 ? 0x3d5e28 : 0x425e2b, ...f.pt(x, 57.2 + n * 0.073, 1.14), 1.12, 1.11, 0.94)
  }
}

function gray(j: Job) {
  const { m, item } = j
  const c = 0x9199a1, f = face(m, 9.24)
  build(j, item.p.slice(0, 4), [[3.86, 9.24], [6.87, 9.24], [6.87, 10.94], [8.36, 10.94],
    [8.36, 9.24], [8.59, 9.24], [8.59, 9.55], [11.14, 9.55], [11.14, 9.24], [11.36, 9.24]],
    [[3.86, 9.24], [6.87, 9.24], [6.87, 10.94], [8.36, 10.94], [8.36, 9.24], [11.36, 9.24]], 57.01, 60.4, c)
  stair(j, 7.62, 1.37, 7.29, 10.94, 57.21, 0xaeaaa5, true)
  f.ledge(c, 9.86, 60.56, 3, 0.33, 0.34)
  for (const y of [59.93, 60.16]) f.ledge(0x6e767c, 5.37, y, 3.02, 0.067, 0.109)
  if (!j.near) return
  garage(face(m, 9.55), 9.87, 54.74, 2.48, 0xd5d5c9, false)
  entrance(face(m, 10.94), 7.62, 57.21, 0x423a34)
  f.ledge(ivory, 7.62, 59.65, 1.79, 0.126, 2.19, -0.64)
  for (const x of [6.98, 8.27]) f.ledge(ivory, x, 58.45, 0.092, 2.41, 0.1)
  glass(f, 5.43, 57.29, 2.61, 1.71, 2)
  glass(f, 10, 57.41, 1.53, 1.53, 1)
  glass(f, 5.29, 56.13, 1.21, 0.51, 2)
  shrub(f, 5.71, 0.89, 1.39)
}

// Yellow house. The narrow source spur represents the projecting stair.
// Keep the entrance at its head, the right wing several metres back.
function yellow(j: Job) {
  const { m, item, near, parts } = j
  const c = 0xd3a561, f = face(m, 13.27)
  const low: Point[] = [[-16.46, 14.24], [-14.69, 14.24], [-14.69, 13.27], [-14.58, 13.27],
    [-14.58, 13.56], [-11.78, 13.56], [-11.78, 13.27], [-11.4, 13.27], [-11.4, 18.15], [-8.86, 18.15]]
  build(j, item.p.slice(0, 2), low, [low[0], low[1], low[2], ...low.slice(7)], 57.92, 60.61, c)
  const tile = 0x595a50, l = -16.49, r = -11.26, top = 62.41
  const a = f.pt(l, 60.61, 0.39), b = f.pt(r, 60.61, 0.39)
  const d = f.pt(l, 60.61, -9.41), e = f.pt(r, 60.61, -9.41)
  const crest = f.pt(-13.82, top, -1.65), back = f.pt(-13.82, top, -6.9)
  m.b.triangle('flat', tile, a, b, crest)
  m.b.quad('flat', tile, b, e, back, crest)
  m.b.quad('flat', tile, crest, back, d, a)
  m.b.triangle('flat', tile, back, e, d)
  parts.push(volume(f, -13.82, -4.58, 1.41, 5.1, 60.61, top))
  for (const side of [-1, 1]) parts.push(volume(f, -13.82 + side * 1.53, -4.58, 1.65, 6.7, 60.61, 61.89))
  f.ledge(0xac8549, -13.85, 60.58, 5.47, 0.155, 0.31, 0.259)
  stair(j, -15.58, 1.58, 8.17, 14.24, 58.1, 0xc8b393)
  for (const x of [-16.38, -14.78]) {
    const start = f.pt(x, 55.89, 5.1), end = f.pt(x, 58.95, -0.23)
    m.b.rod(ivory, start, end, 0.129, 'matte', 'box')
    const u = f.pt(x, 54.49, 5.1), v = f.pt(x, 54.49, -0.23)
    m.b.quad('flat', c, u, v, end, start)
    m.b.quad('flat', c, start, end, v, u)
  }
  if (!near) return
  clapboard(f, -14.66, -11.42, 57.93, 61.08, 0xb18b4b)
  entrance(face(m, 14.24), -15.58, 58.1, 0x47392f)
  for (const x of [-16.38, -14.78]) f.ledge(ivory, x, 59.745, 0.129, 1.47, 0.13)
  garage(face(m, 13.56), -13.18, 55.62, 2.744, 0xdfc089, true)
  glass(f, -12.99, 58.3, 2.51, 1.86, 3, ivory, 0.229)
  const wing = face(m, 18.15)
  glass(wing, -10.16, 58.23, 1.77, 1.61, 2, ivory, 0.26)
  glass(wing, -10.16, 56.98, 0.83, 0.56, 2)
}

function mint(j: Job) {
  const { m, item, near } = j
  const c = 0xc7d4cf, navy = 0x284958, f = face(m, 10.37)
  build(j, item.p.slice(1, 3), [[-23.99, 11.28], [-23.78, 11.28], [-23.78, 11.69], [-20.85, 11.69],
    [-20.85, 11.28], [-20.74, 11.28], [-20.74, 12.14], [-19.48, 12.14], [-19.48, 11.28], [-16.6, 11.28]],
    [[-23.99, 11.28], [-20.66, 11.28], [-20.66, 10.37], [-16.6, 10.37]], 57.86, 61.77, c)
  const g = face(m, 11.28)
  const end = new Wall(m.b, ...point(m, -16.6, -10.37), ...point(m, -16.6, -14.82))
  end.face('flat', 0x345668, 0, 57.86, 4.45, 3.91, 0.012)
  f.face('flat', 0x376070, -20.66, 57.86, 4.06, 3.91, 0.006)
  f.ledge(navy, -18.63, 60.93, 4.18, 0.161, 0.31)
  g.ledge(navy, -22.32, 60.88, 3.47, 0.127, 0.31)
  stair(j, -20.11, 1.14, 8.82, 12.14, 55.55, 0xa6a399, true)
  g.ledge(0xb7b9ae, -18.23, 54.41, 2.39, 0.71, 1.71, 0.91)
  j.parts.push(volume(g, -18.23, 0.91, 2.39, 1.71, 53.71, 54.765))
  if (!near) return
  clapboard(f, -20.66, -16.6, 57.87, 61.76, 0x234257)
  glass(g, -22.21, 58.72, 2.33, 1.45, 3, navy)
  glass(f, -18.64, 58.72, 2.2, 1.48, 3, navy)
  glass(g, -18.05, 55.84, 2.09, 1.49, 3, navy)
  garage(face(m, 11.69), -22.32, 53.8, 2.912, 0x1c384a, false)
  g.ledge(navy, -22.32, 56.35, 3.3, 0.14, 0.26)
  entrance(face(m, 12.14), -20.11, 55.55, 0x612f27)
  for (const x of [-19.03, -18.04]) shrub(g, x, 1.09, 1.33)
}

function shutter(j: Job) {
  const { m, item } = j
  const c = 0xdddccc, navy = 0x384963, f = face(m, 9.44)
  build(j, item.p.slice(5).concat(item.p.slice(0, 1)), [[11.47, 10.04], [13.65, 10.04], [13.65, 11.18],
    [15.11, 11.18], [15.11, 9.44], [15.65, 9.44], [15.65, 9.84], [18.45, 9.84], [18.45, 9.44], [19, 9.44]],
    [[11.47, 10.04], [13.65, 10.04], [13.65, 11.18], [15.11, 11.18], [15.11, 9.44], [19, 9.44]], 55.83, 58.96, c)
  stair(j, 14.38, 1.31, 7.47, 11.18, 56.41, 0xb5a692, true)
  for (const [l, r, q] of [[11.47, 15.11, 10.04], [15.11, 19, 9.44]]) {
    const wall = face(m, q)
    m.b.quad('flat', 0x58595b, wall.pt(l, 58.49, 0.224), wall.pt(r, 58.49, 0.224),
      wall.pt(r, 59.33, -1.21), wall.pt(l, 59.33, -1.21))
    wall.ledge(ivory, (l + r) / 2, 58.46, r - l + 0.036, 0.126, 0.44)
  }
  if (!j.near) return
  clapboard(f, 15.11, 19, 55.94, 58.46, 0xbab8a7)
  glass(f, 17, 56.26, 1.58, 1.83, 1, ivory, 0.72)
  for (const x of [15.99, 18.01]) f.ledge(navy, x, 57.16, 0.381, 1.891, 0.113)
  glass(face(m, 10.04), 12.65, 56.28, 1.78, 1.68, 2, ivory, 0.72)
  entrance(face(m, 11.18), 14.38, 56.41, 0x354050)
  sectional(face(m, 9.84), 17.05, 53.31, 2.71, 2, 0xa2a6a2, 0x2d3945)
}

export function bernalNext27(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n, sign] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -1063.81, 5528.86, -1063.81 - sign * 37.89, 5528.86 + sign * 161.64)
  const j: Job = { m, item, near, parts: [], access: near ? access : undefined }
  switch (id) {
    case '0120415': red(j); break
    case '0127026': blue(j); break
    case '0141635': gray(j); break
    case '0147028': yellow(j); break
    case '0079747': mint(j); break
    case '0147042': shutter(j)
  }
  return recordProfile(item, j.parts)
}
