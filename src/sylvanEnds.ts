import { Wall, type Batch, type Building, type Point } from './geometry'
import { bay, garage, hip, iron, ivory, panel, point, ridge, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { paving } from './houseFronts'
import type { Access } from './portalSteps'
import { block, stoop } from './surveyDetails'
import { measuredHeight, recordProfile } from './surveyLevels'

// The north corner opens on Ocean, across the terrain seam. The south corner
// opens on Eucalyptus. Only the three single drives face Sylvan itself.
const drives: [string, Point, Point, number][] = [
  ['0030944', [-7649.76, 5505.25], [-7648.93, 5497.6], 6.38],
  ['0023808', [-7662.56, 5629.18], [-7663.16, 5634.68], 6.42],
  ['0072248', [-7700.72, 5587.88], [-7689.6, 5589.04], 3.15],
  ['0032244', [-7701.22, 5597.73], [-7690.59, 5598.65], 3.12],
  ['0080561', [-7702.77, 5607.88], [-7691.67, 5609.02], 3.14],
]
const sites = new Set(drives.map(([id]) => id))
export function sylvanDrives(x: number, z: number, visit: (a: Point, b: Point, width: number) => void) {
  if (x !== -7750 || (z !== 5250 && z !== 5500)) return
  for (const [id, at, curb, width] of drives)
    if (z === 5500 || id === '0030944') visit(at, curb, width)
}

function glazed(w: Wall, u: number, frame: number, inset: number) {
  const y = w.b.at(...point(w, u, 0))
  w.face('flat', iron, u - 1.55, y - 0.36, 3.1, 2.72, 0.03)
  w.face('flat', frame, u - 1.49, y - 0.33, 2.98, 2.64, 0.05)
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++)
    w.face('flat', inset, u - 1.41 + 0.965 * c, y + 0.57 * r + 0.04, 0.89, 0.48, 0.075)
}

function chimney(w: Wall, x: number, z: number, y: number, color: number) {
  w.ledge(color, x, y - 1.51, 0.84, 3.02, 0.82, z)
  w.ledge(iron, x, y, 0.97, 0.11, 0.94, z)
  w.ledge(iron, x, y + 0.14, 0.33, 0.26, 0.31, z)
}

function corner(w: Wall, lot: Building, parts: Part[], top: number, near: boolean, access?: Access) {
  const ocean = lot.id === '0030944'
  const finish = ocean ? 0x92705e : 0xd3cabb
  const tile = ocean ? 0x5c4a42 : 0x797064
  const door = ocean ? 10.08 : 10.69
  const landing = w.b.at(...point(w, door, 0)) + (ocean ? 0.94 : 1.15)
  const lo = ocean ? 9.04 : 0, hi = ocean ? w.len : 11.83
  const tall = ocean ? 0 : hi, end = ocean ? lo : w.len
  const depth = ocean ? 8.86 : 9.61
  const eave = ocean ? 45.2 : 42.1, low = ocean ? 43.55 : 40.46
  const wing = panel(w, tall, end, 0)
  block(wing, parts, wing.len / 2, wing.len, 0, depth, lot.base - 1.1, eave, finish)
  hip(wing, wing.len, depth, eave, top - eave, tile)
  parts.push(volume(wing, wing.len / 2, -depth / 2, wing.len, depth, eave, top))

  // A real recess on the low wing leaves the stair landing free of wall colliders.
  const l = door - 0.96, r = door + 0.96
  const lowPlan = [point(w, lo, -depth), point(w, lo, 0), point(w, l, 0), point(w, l, -1),
    point(w, r, -1), point(w, r, 0), point(w, hi, 0), point(w, hi, -depth)]
  shell(w.b, parts, lowPlan, lot.base - 1.1, low, finish)
  const lower = panel(w, lo, hi, 0)
  const rise = ocean ? 1.64 : 1.07
  hip(lower, lower.len, depth, low, rise, tile)
  parts.push(volume(lower, lower.len / 2, -depth / 2, lower.len, depth, low, low + rise))
  const entry = panel(w, l, r, -1)
  entry.face('flat', 0x42342b, 0, landing, entry.len, 2.31, 0.04)
  entry.face('flat', ocean ? 0x783c2d : 0x372e27, 0.33, landing, 1.26, 2.19, 0.066)
  entry.ledge(0xc39a58, 1.39, landing + 0.97, 0.08, 0.09, 0.09, 0.11)
  stoop(entry, entry.len / 2, 1.85, landing, 1.92, near, access, 0x974c3d)
  for (const u of ocean ? [1.88, 5.08] : [16, 19.2])
    glazed(w, u, ocean ? 0xd5bfa6 : ivory, ocean ? 0x794d3c : 0xbfbeb7)
  // The Sylvan side of the low wing as it is drawn, north to south. The wall of the survey lies a little inside it.
  // At each corner a boarded part has a window that turns in from the front, beside a wide one in the plain part.
  const edge = ocean ? w.len : 0
  const side = new Wall(w.b, ...point(w, edge, ocean ? 0 : -depth), ...point(w, edge, ocean ? -depth : 0))
  const boards = ocean ? 0 : 5, run = ocean ? 4.4 : depth - 5
  for (let y = ocean ? 39.6 : 37.9; y < low - 0.1; y += 0.24)
    side.face('flat', ocean ? 0x6f5547 : 0xa9a192, boards, y, run, 0.035, 0.012)
  windowPane(side, ocean ? 6.1 : 3.35, ocean ? 41.1 : 38.25, ocean ? 3.1 : 2.6, ocean ? 2.1 : 1.85, 3)
  windowPane(side, ocean ? 1.0 : depth - 1.15, ocean ? 41.03 : 38.4, 1.7, ocean ? 1.91 : 1.72, 2)
  if (ocean) {
    for (const x of [1.52, 7.32]) windowPane(w, x, 42.98, 1.98, 1.68, 2)
    w.ledge(0xb89880, 4.5, 42.53, 8.95, 0.13, 0.21, 0.08)
    ridge(w, 11.17, 16.52, low, low + 1.06, 3.96, tile, finish, false)
    windowPane(w, 13.84, 41.91, 3.21, 1.08, 3)
    windowPane(w, 18.77, 41.03, 2.83, 1.91, 3)
    chimney(w, 4.73, -3.95, 47.89, finish)
    chimney(w, 14.75, -3.36, 46.09, finish)
    w.ledge(finish, w.len - 1.6, 41.3, 0.95, 5, 0.7, -depth - 0.3)
    chimney(w, w.len - 1.6, -depth - 0.3, 44.6, finish)
    for (const [x, h] of [[3.3, 1.3], [5, 1.7], [6.6, 1.9], [8, 1.2]]) shrub(side, x, 1.1, h)
    paving(w, 6.77, 9.12, 5.6, 0x695644)
    paving(w, 11.13, 20.46, 5.6, 0x6b5538)
    paving(w, 9.12, 11.13, 5.6, 0xab7759)
    for (const x of [8.27, 11.91]) for (let k = 0; k < 5; k++) shrub(w, x, 1.85 + k * 0.71, 0.57)
    for (const x of [8.01, 12.32, 16.9, 19.6]) shrub(w, x, 1.42, x === 16.9 ? 2.8 : 1.04)
    w.b.post(0x624634, ...w.pt(7.91, 39.27, 1.16), 2.73, 0.19)
    w.b.solid('crown', 0x344125, ...w.pt(7.91, 42.06, 1.16), 2.69, 1.76, 2.34)
  } else {
    w.ledge(0xaca598, 16.49, 39.39, 9.42, 1.05, 0.41, 0.18)
    for (let j = 0; j < 11; j++) w.ledge(0xb6ae9f, 16.49, 39.94 + j * 0.19, 9.3, 0.036, 0.09, 0.04)
    for (const x of [13.49, 19.48]) windowPane(w, x, 39.99, 1.58, 1.64, 2, 0.105)
    w.face('flat', 0xbe967e, 0.1, lot.base - 0.68, 9.56, 1.98, 0.014)
    side.face('flat', 0xbe967e, 5, lot.base - 0.68, depth - 5, 1.98, 0.014)
    windowPane(w, 1.35, 38.4, 2.2, 1.72, 2)
    windowPane(w, 7.65, 38.55, 2.64, 0.94, 3)
    w.ledge(finish, 2, 38.6, 1.25, 5, 0.7, -depth - 0.3)
    chimney(w, 2, -depth - 0.3, 41.85, finish)
    for (const x of [2.7, 4.4, 7.2]) shrub(side, x, 1.1, x === 7.2 ? 1.5 : 1.05)
    paving(w, 0, 9.6, 3.65, 0x859556)
    paving(w, 11.7, 14.15, 3.6, 0x879359)
    for (const x of [2.5, 4.6, 6.5, 8.63, 12.47]) shrub(w, x, 1.03, x === 12.47 ? 1.38 : 0.76)
  }
}

// Southbound, the paired garages give way to a projecting living room and
// one recessed vehicle bay. The last two houses add another floor behind it.
function single(b: Batch, lot: Building, parts: Part[], top: number, near: boolean) {
  const { id, p, base } = lot
  const small = id === '0072248', green = id === '0032244'
  const paint = small ? 0xe1cbab : green ? 0x93936a : 0xc59e80
  const tile = small ? 0x807365 : 0x555358
  const right = new Wall(b, ...p[0], ...p[1])
  const left = new Wall(b, ...p.at(-2)!, ...p.at(-1)!)
  const n = left.len, center = n / 2, u = right.len / 2
  const floor = b.at(...point(right, u, 0))
  const sill = small ? 41.23 : green ? 41.48 : 41.04
  const rear = point(right, -n, 0)
  const main = [...p.slice(0, -2), rear]
  const eave = small ? 42.13 : green ? 42.65 : 42.4
  shell(b, parts, main, base - 0.88, eave, paint)
  shell(b, parts, [rear, p.at(-2)!, p.at(-1)!, p[0]], base - 0.88, sill, paint)
  hip(left, n, 3.45, sill, small ? 0.61 : 0.72, tile)
  parts.push(volume(left, center, -1.44, n, 2.88, sill, sill + 0.71))
  if (small) garage(right, u, floor, 2.94, 0xb69371, false)
  else glazed(right, u, ivory, green ? 0x94856b : 0x847c72)
  const width = green ? 2.4 : 1.57
  windowPane(right, u, floor + 2.85, width, green ? 1.58 : 2.16, 2)
  if (green) {
    const a = right.pt(-n - 0.24, 44.06, 0.52), peak = right.pt(-n + 1.67, top, 0.52)
    const c = right.pt(right.len + 0.19, eave, 0.52)
    const back = ([x, y, z]: typeof a) => [x + right.dz * 16, y, z - right.dx * 16] as typeof a
    const end = right.pt(-n - 0.24, eave, 0.52)
    b.triangle('flat', paint, a, peak, c)
    b.triangle('flat', paint, a, c, end)
    for (const v of [a, c]) {
      b.quad('flat', tile, v, peak, back(peak), back(v))
      b.rod(ivory, v, peak, 0.16)
    }
    b.quad('flat', paint, a, back(a), back(end), end)
    b.triangle('flat', paint, back(a), back(peak), back(c))
    b.triangle('flat', paint, back(a), back(c), back(end))
    parts.push(volume(right, -n / 2, -7.5, n, 15, eave, top))
    const panes = bay(right, [[-4.36, 0], [-3.86, 1.03], [-1.53, 1.03], [-1.03, 0]], 41.92, 43.87, paint, parts)
    for (const pane of panes) windowPane(pane, pane.len / 2, 42.05, pane.len - 0.13, 1.54, pane.len > 2 ? 2 : 1)
    chimney(right, -4.37, -1.52, 46.33, paint)
  } else {
    ridge(right, 0, right.len, eave, small ? top : 43.69, 12, tile, paint, false)
    right.ledge(ivory, u, eave + 0.24, 0.48, 0.43, 0.16, 0.25)
    for (let k = 0; k < 3; k++) right.ledge(iron, u, eave + 0.11 + k * 0.115, 0.32, 0.04, 0.06, 0.34)
    parts.push(volume(right, u, -6, right.len, 12, eave, small ? top : 43.69))
    if (!small) {
      block(right, parts, -n / 2, n, 0, 12.4, eave, 43.64, paint)
      ridge(right, -n, 0, 43.64, top, 12.4, tile, paint, false)
      parts.push(volume(right, -n / 2, -6, n, 12, 43.64, top))
      windowPane(right, -n / 2, 41.89, 2.71, 1.52, 3)
      chimney(right, -n + 0.4, -0.83, 45.2, paint)
      left.ledge(ivory, center, 39.7, n, 2.61, 0.18, 0.09)
      for (let j = 0; j < 27; j++)
        left.ledge(0xc0bcb6, n * j / 27, 39.7, 0.03, 2.6, 0.06, 0.19)
    } else chimney(left, 0.38, -2.8, 43.25, paint)
  }
  windowPane(left, center, sill - 2.35, 3.08, 2.02, 3, id === '0080561' ? 0.24 : 0.055)
  paving(left, 0, n, 6.28, small ? 0xd5cbb9 : green ? 0x71884a : 0x86965a)
  if (small) {
    for (const x of [0.93, 2.02]) left.ledge(0x9d4737, x, floor + 0.21, 0.47, 0.51, 0.47, 3.45)
  } else {
    paving(left, -1.02, -0.06, 6.35, 0xccbea8)
    if (!green) for (let k = 0; k < 8; k++) shrub(left, 0.48 + k * 0.54, 3.7, 0.86 + 0.23 * Math.sin(k))
  }
  if (!near) return
  if (green || small) {
    for (let j = 0; j < 11; j++)
      left.ledge(0xb7b7aa, center, sill - 2.21 + 0.17 * j, 2.86, 0.028, 0.04, 0.14)
  }
  for (const x of [0.72, n - 0.84]) {
    if (small) {
      const ground = b.at(...point(left, x, 1.7))
      b.post(0x664939, ...left.pt(x, ground - 0.2, 1.7), 2.51, 0.2)
      for (let j = 0; j < 6; j++)
        b.solid('crown', 0x364a24, ...left.pt(x + 0.63 * Math.cos(j * 2.4), ground + 1.25 + j * 0.33,
          1.7 + Math.sin(j * 2.4) * 0.52), 1.46, 1.52, 1.38, j)
    } else shrub(left, x, 1.26, green ? 2.32 : 1.18)
  }
  if (green) for (let k = 0; k < 6; k++) shrub(left, 0.48 + k * 0.81, 2.6, 0.79)
}

export function sylvanEnd(b: Batch, lot: Building, near: boolean, access?: Access) {
  if (!sites.has(lot.id)) return
  const height = measuredHeight(lot)
  if (height === undefined) return
  const top = lot.base + height
  const parts: Part[] = []
  if (lot.id === '0030944' || lot.id === '0023808') {
    const i = lot.id === '0030944' ? 1 : 3
    corner(new Wall(b, ...lot.p[i], ...lot.p[(i + 1) % 4]), lot, parts, top, near, access)
  } else single(b, lot, parts, top, near)
  return recordProfile(lot, parts)
}
