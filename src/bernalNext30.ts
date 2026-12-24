// Ellsworth just below Powhattan. October 2023 marker_geo panoramas and USGS 2023
// roof strips. Positive station is downhill, negated on the west side.
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { type Part, bay, hip, ivory, panel, point, railing, ridge, shell, shrub, volume } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const sites = {
  '0124083': [-1337.79, 5473.29, 4, 1],
  '0123790': [-1326.99, 5486.98, 6, 1],
  '0146478': [-1328.96, 5498.62, 10, 1],
  '0147244': [-1352.69, 5477.53, 8, -1],
  '0087112': [-1363.21, 5475.29, 16, -1],
  '0138627': [-1355.32, 5488.61, 6, -1],
} as const
type Job = { m: Wall; item: Building; parts: Part[]; near: boolean; access?: Access }
const face = (m: Wall, q: number) => panel(m, 0, m.len, -q)
const ink = 0x2c2a30
function glass(m: Wall, x: number, y: number, w: number, h: number, panes: number, paint = ivory, sash = 0) {
  const [u, v, r] = cell(47)
  const a = x - w / 2
  m.face('flat', paint, a, y, w, h, 0.028)
  const slider = panes === 2 && !sash && paint === ink
  m.face('glass', slider ? 0xadced3 : 0xf0eeee, a + 0.069, y + 0.067, w - 0.138, h - 0.134, 0.039,
    [u + 0.016, v + 0.011, r - 0.016, v + (slider ? 0.033 : 0.082)])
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

function projection(j: Job, f: Wall, x: number, width: number, base: number, top: number, c: number, rim: number) {
  const h = width / 2, mid = width / 4
  const faces = bay(f, [[x - h, -0.02], [x - mid, 0.636], [x + mid, 0.636], [x + h, -0.02]], base, top, c, j.parts)
  if (!j.near) return
  for (const w of faces) {
    glass(w, w.len / 2, base + 0.696, w.len - 0.144, top - base - 0.98, 1, rim, 0.689)
    w.ledge(rim, w.len / 2, base + 0.62, w.len + 0.02, 0.114, 0.157)
    w.ledge(c, w.len / 2, top - 0.081, w.len + 0.094, 0.164, 0.24)
  }
}

// A short flat landing separates the top riser and the threshold.
function porch(j: Job, x: number, front: number, top: number, width: number, start: number, paint: number) {
  const l = x - width / 2, r = x + width / 2, end = front - 0.734
  const tread = panel(j.m, l, r, -end)
  portalSteps(tread, top, end - start, j.near, j.access, [0, width], paint, j.m.b.at(...point(j.m, x, -start)) - 0.026)
  landing(j, l, r, end, front, top, paint)
}

function vehicle(f: Wall, x: number, floor: number, width: number, paint: number, panes: number) {
  f.face('flat', ivory, x - width / 2 - 0.082, floor - 0.32, width + 0.164, 2.586, 0.024)
  f.face('flat', paint, x - width / 2, floor - 0.29, width, 2.458, 0.044)
  for (let n = 0; n < panes; n++) {
    const w = width / panes, u = x - width / 2 + n * w
    f.face('flat', 0x36424d, u + 0.046, floor + 1.72, w - 0.092, 0.354, 0.056)
    for (let k = 0; k < 3; k++)
      f.face('flat', paint, u + 0.045, floor + 0.11 + 0.52 * k, w - 0.09, 0.41, 0.061, undefined, 0.83)
  }
}

function plum(j: Job) {
  const { m, item } = j
  const c = 0x879b8b, trim = 0x604257, f = face(m, 7.03)
  body(j, item.p.slice(2), [[13.38, 7.03], [16.42, 7.03], [16.42, 8.54], [17.84, 8.54],
    [17.84, 7.03], [20.78, 7.03]], 97.06, c)
  gable(j, f, 13.38, 20.78, 97.06, 100.1, 10.58, c)
  // The ridge steps up one metre and shifts left beyond the street-facing gable.
  gable(j, face(m, 10.19), 13.38, 18.82, 97.06, 101.09, 6.97, c)
  projection(j, f, 14.91, 2.93, 93.58, 96.82, c, trim)
  porch(j, 17.13, 8.54, 93.69, 1.28, 5.7, 0x90a292)
  if (!j.near) return
  f.face('flat', 0x3b4043, 13.62, 91.93, 2.58, 1.47, 0.025)
  for (let k = 1; k < 8; k++) f.face('flat', 0x626957, 13.6 + k * 0.32, 91.94, 0.043, 1.46, 0.042)
  clap(f, 17.86, 20.76, 94.04, 96.88, 0x5f7166)
  f.ledge(trim, 17.08, 96.91, 7.5, 0.248, 0.53, 0.138)
  door(face(m, 8.54), 17.13, 93.69, 0x42263a, trim)
  vehicle(f, 19.26, 91.69, 2.46, 0x788f80, 6)
  glass(f, 19.25, 94.26, 2.05, 1.85, 2, trim, 0.524)
  glass(face(m, 6.84), 17.06, 97.69, 2.06, 1.072, 3, trim)
}

// The hip peaks behind the facade. Step the horizontal survey slices
// inward on both axes so the front and side eaves stay at their own level.
function powder(j: Job) {
  const { m, item } = j
  const c = 0xb4c8d0, l = 22.05, r = 29.87, y = 95.38, depth = 10.58
  const f = face(m, 7.62), h = panel(m, l, r, -7.62)
  body(j, [...item.p.slice(5), ...item.p.slice(0, 3)], [[l, 7.62], [r, 7.62]], y, c)
  const gate = volume(m, 21.45, -7.89, 1.2, 0.66, 90.55, 94.61)
  shell(m.b, j.parts, gate.p, gate.base, gate.top, c)
  hip(h, r - l, depth, y, 97.53 - y, 0x546368)
  for (let k = 1; k <= 12; k++) {
    const t = k / 12
    j.parts.push(volume(h, h.len / 2, -depth * (0.5 - 0.14 * t), h.len * (1 - 0.92 * t),
      Math.max(0.44, depth * (1 - t)), y, y + (97.53 - y) * t))
  }
  flight(j, 23.68, 25.42, 6.14, 1.48, 92.37, 0x485054, ivory)
  landing(j, 25.42, 27.24, 6.14, 7.62, 92.37, c)
  const solid = volume(m, 26.33, -6.88, 1.82, 1.48, 90.15, 92.18)
  shell(m.b, j.parts, solid.p, solid.base, solid.top, c)
  if (!j.near) return
  clap(f, l, r, 92.84, 95.24, 0x829ca8)
  f.ledge(ivory, 25.96, 95.22, 8.04, 0.22, 0.455, 0.104)
  const service = face(m, 7.56)
  service.face('flat', ivory, 20.92, 91.02, 1.068, 3.58, 0.021)
  service.face('flat', 0x9fb7c4, 21, 91.04, 0.908, 2.43, 0.043)
  service.ledge(ink, 21.82, 92.21, 0.064, 0.104, 0.092, 0.074)
  for (let k = 0; k < 8; k++) service.face('flat', 0x90a9b4, 21, 93.6 + 0.11 * k, 0.908, 0.081, 0.043)
  glass(f, 23.48, 92.76, 1.91, 2.014, 2, ivory, 0.485)
  glass(f, 28.43, 92.94, 0.98, 1.837, 1, ivory, 0.468)
  vehicle(f, 28.55, 90.61, 2.29, 0x82979a, 0)
  door(f, 26.28, 92.37, 0x2d3641)
  f.ledge(ivory, 26.28, 94.69, 1.49, 0.196, 0.388, 0.156)
  railing(m, 26.33, 92.37, 1.82, -6.14, ivory)
  for (const x of [25.42, 27.24]) m.ledge(ivory, x, 92.82, 0.116, 1.05, 0.116, -6.14)
}

function cedar(j: Job) {
  const { m, item } = j
  const c = 0xeeeef0, black = ink, timber = 0xb05c32
  const rear = [...item.p.slice(6), ...item.p.slice(0, 4)]
  body(j, rear, [[29.99, 6.95], [36.13, 6.95]], 92.73, timber)
  body(j, rear, [[29.99, 6.19], [36.13, 6.19]], 96.5, c, 92.73)
  if (!j.near) return
  const f = face(m, 6.19), base = face(m, 6.95)
  f.ledge(black, 33.06, 96.417, 6.31, 0.16, 0.52, 0.123)
  for (const x of [30.03, 36.09]) f.ledge(black, x, 94.6, 0.076, 3.74, 0.095, 0.039)
  for (const x of [31.48, 34.62]) glass(f, x, 93.523, 2.32, 1.82, 2, black)
  clap(base, 30, 36.1, 90.39, 92.69, 0x81432d)
  base.face('flat', black, 30.45, 90.22, 1.08, 2.5, 0.027)
  for (let n = 0; n < 9; n++) base.face('flat', 0x506773, 30.58, 90.74 + n * 0.213, 0.817, 0.083, 0.044)
  base.face('flat', black, 32.46, 89.9, 2.64, 2.71, 0.03)
  for (let k = 0; k < 4; k++) for (const x of [32.574, 33.833])
    base.face('flat', 0x516d7a, x, 90.27 + k * 0.56, 1.15, 0.463, 0.048)
  base.ledge(black, 31.98, 91.55, 0.262, 0.414, 0.112, 0.088)
  for (const x of [31.936, 35.61]) {
    const y = x < 33 ? 90.3 : 89.99
    base.ledge(0x9b9fa5, x, y + 0.261, 0.593, 0.589, 0.45, 0.238)
    for (let k = -1; k <= 1; k++)
      base.b.solid('crown', 0x546947, ...base.pt(x + k * 0.155, y + 0.66, 0.245), 0.285, 0.44, 0.23)
  }
}

function balcony(j: Job) {
  const { m, item } = j
  const f = face(m, 9.54), c = 0xedeae4, floor = 96.34
  body(j, item.p.slice(4), [[-20.73, 9.54], [-13.42, 9.54]], 99.55, c)
  gable(j, f, -20.73, -13.42, 99.55, 102.48, 9.76, c)
  flight(j, -13.91, -16.64, 6.7, 1.31, floor, c, ivory, undefined, true)
  landing(j, -20.69, -16.64, 6.7, 9.54, floor, c)
  if (!j.near) return
  clap(f, -20.69, -13.44, 96.41, 99.42, 0xc7c7c0)
  clap(f, -17.86, -13.47, 94.22, 96.25, 0xc7c7c0)
  vehicle(f, -19.2, 93.69, 2.6, 0xdeddd8, 2)
  glass(f, -19.1, 96.96, 1.13, 1.88, 1, ink)
  glass(f, -14.83, 96.98, 1.31, 1.83, 1, ink)
  glass(face(m, 9.35), -17.1, 99.86, 1.66, 1.47, 2, ink, 0.49)
  door(f, -17.36, floor, 0xe7e7dc, ink)
  f.face('flat', ink, -17.85, 98.7, 0.98, 0.246, 0.035)
  railing(m, -18.665, floor, 4.05, -6.7, c)
  for (const x of [-20.62, -17.78, -16.72]) m.ledge(c, x, 95.18, 0.104, 4.13, 0.104, -6.757)
  f.ledge(c, -17.07, 99.437, 7.48, 0.223, 0.79, 0.313)
}

// The offset green bays have different roof lines. The long rear ridge
// rises above both the smaller front pediment and the flat left cap.
function olive(j: Job) {
  const { m, item } = j
  const c = 0x9caf83, f = face(m, 10.36), h = face(m, 11.59)
  const rear = item.p.slice(0, 10)
  body(j, rear, [[-30.36, 11.59], [-26.47, 11.59], [-26.47, 10.36], [-20.96, 10.36]], 98.67, c)
  gable(j, face(m, 13.6), -28.37, -21.12, 98.67, 100.98, 5.94, c)
  gable(j, face(m, 9.62), -26.53, -20.95, 98.67, 100.48, 4.22, c)
  projection(j, h, -28.41, 3.32, 95.14, 98.613, c, ivory)
  projection(j, f, -22.7, 3.13, 95.77, 98.65, c, ivory)
  porch(j, -25.02, 10.36, 95.54, 1.35, 6.37, 0xb05640)
  if (!j.near) return
  clap(f, -26.44, -20.98, 95.91, 98.56, 0x7d8e6a)
  clap(h, -30.34, -26.51, 93.35, 95.12, 0x7d8e6a)
  vehicle(f, -22.42, 93.48, 2.47, 0xe9e8e4, 0)
  door(f, -25.02, 95.54, 0x398dd6)
  for (let k = 0; k < 6; k++) {
    const width = 4.38 - k * 0.692
    m.face('flat', 0xb6c39a, -23.74 - width / 2, 98.94 + k * 0.208, width, 0.109, -9.4)
  }
  glass(h, -27.16, 93.72, 0.95, 1.15, 1, 0x415980)
  for (const x of [-29.6, -28.55, -27.44, -26.45]) shrub(m, x, -7.89, 1.58)
  for (let k = 0; k < 12; k++) m.ledge(ivory, -28.02 + k * 0.168, 93.14, 0.083, 1.24, 0.083, -6.82)
  for (const y of [92.81, 93.5]) m.ledge(ivory, -27.08, y, 1.97, 0.055, 0.086, -6.82)
}

// The blue rail doubles back above the white retaining wall.
function switchback(j: Job) {
  const { m, item } = j
  const c = 0xe0e3e0, blue = 0x425593, f = face(m, 9.26)
  body(j, item.p.slice(1, 5), [[-40.09, 9.26], [-32.19, 9.26]], 98.08, c)
  gable(j, f, -40.09, -32.19, 98.08, 100.94, 9.52, c, blue)
  projection(j, f, -38.28, 3.28, 94.47, 97.93, c, blue)
  flight(j, -36.04, -33.42, 6.41, 1.37, 93.33, c, ivory)
  landing(j, -33.42, -32.51, 6.41, 9.26, 93.33, c)
  flight(j, -33.42, -35.3, 7.88, 1.38, 94.92, c, blue, 93.33)
  landing(j, -36.54, -35.3, 7.88, 9.26, 94.92, c)
  const turn = volume(m, -32.965, -7.835, 0.91, 2.85, 90.77, 93.145)
  shell(m.b, j.parts, turn.p, turn.base, turn.top, c)
  if (!j.near) return
  clap(f, -36.55, -32.23, 95.14, 97.97, 0xadb1b3)
  vehicle(f, -38.35, 91.55, 2.63, blue, 2)
  for (let k = 0; k < 6; k++) f.face('flat', ivory, -39.52 + k * 0.406, 91.71, 0.304, 1.383, 0.07)
  door(f, -35.92, 94.92, blue)
  glass(f, -33.98, 95.44, 1.23, 1.765, 1, blue, 0.51)
  railing(m, -35.92, 94.92, 1.24, -7.88, blue)
  m.ledge(blue, -36.43, 93.46, 0.267, 0.306, 0.084, -9.2)
}

export function bernalNext30(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as keyof typeof sites
  if (!Object.hasOwn(sites, id)) return
  const [x, z, n, sign] = sites[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const m = new Wall(b, -1339.37, 5459.28, -1339.37 - sign * 29.65, 5459.28 + sign * 130.72)
  const j: Job = { m, item, near, parts: [], access: near ? access : undefined }
  switch (id) {
    case '0124083': plum(j); break
    case '0123790': powder(j); break
    case '0146478': cedar(j); break
    case '0147244': balcony(j); break
    case '0087112': olive(j); break
    case '0138627': switchback(j)
  }
  return recordProfile(item, j.parts)
}
