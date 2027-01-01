import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, paneled, point, volume, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, gate, projection, stoop } from './surveyDetails'
import { crossGate, gambrel, roomRoof, streetShell, type AvenueHouse } from './rowHouse'
import { driveway } from './forestView'

export type PairHouse = AvenueHouse & {
  end?: number
  width: number
  trim: number
  roof: 'hip' | 'flat' | 'gable' | 'slope'
  gambrel?: boolean
  upperEntry?: boolean
}

// Two upper rooms over a drive and a separate entrance. Front projections
// can sit above either opening. Keep the cutout below clear for the walker.
export function pairedRooms(b: Batch, lot: Building, parts: Part[], h: PairHouse,
  tile: number, accent = h.paint, otherRoof: 'hip' | 'slope' = 'slope', roofOverhang = 0) {
  const { eave, roof, peak, paint, recess, door, width, project } = h
  const w = streetShell(b, lot, parts, h), half = w.len / 2
  if (recess && !h.upperEntry) block(w, parts, door, width + 0.22, 0.038, recess + 0.11, eave - 2.93, eave, paint)
  const room = (x: number, overhang: boolean) => overhang
    ? projection(w, parts, x + half / 2, half, eave - 2.91, eave, accent)
    : panel(w, x, x + half, 0)
  const l = room(0, project === 'left'), r = room(half, project === 'right')
  const main = project === 'right' ? r : l, other = main === r ? l : r
  if (h.gambrel) {
    gambrel(main, parts, h, tile, 0.5, 4.17)
    roomRoof(other, parts, h, otherRoof, tile, peak - 0.92, 4.03)
  } else if (!project || roof === 'slope') {
    const front = roofOverhang ? panel(w, 0, w.len, roofOverhang) : w
    roomRoof(front, parts, h, roof, tile, peak, 4.95 + roofOverhang)
  } else {
    roomRoof(main, parts, { ...h, paint: accent }, roof, tile, peak, 4.17)
    const side = roof === 'flat' ? 'flat' : otherRoof
    roomRoof(other, parts, h, side, tile, Math.max(eave + 0.15, peak - (roof === 'gable' ? 0.62 : 0.28)), 4.03)
  }
  return { w, l, r, main, other }
}

// A low cross hip above the projecting room intersects the main roof.
// In the mixed version a taller flat parapet hides the right-hand slope.
export function pairedCap(b: Batch, lot: Building, parts: Part[], h: PairHouse, tile: number, leftHip = false) {
  if (h.roof === 'hip') {
    const { w, l, r } = pairedRooms(b, lot, parts, { ...h, project: undefined }, tile, h.paint, 'hip', 0.12)
    const room = projection(w, parts, w.len * (leftHip ? 0.25 : 0.75), w.len / 2, h.eave - 2.91, h.eave, h.paint)
    roomRoof(room, parts, h, 'hip', tile, h.peak - 0.14, 4.13)
    return leftHip ? { w, l: room, r } : { w, l, r: room }
  }
  const w = streetShell(b, lot, parts, h)
  const half = w.len / 2
  const l = panel(w, 0, half, 0)
  const r = projection(w, parts, half * 1.5, half, h.eave - 2.89, h.eave, h.paint)
  block(w, parts, h.door, h.width + 0.18, 0.04, (h.recess ?? 0) + 0.19, h.eave - 2.91, h.eave, h.paint)
  roomRoof(l, parts, h, 'hip', tile, h.peak + 0.18, 4.1)
  roomRoof(r, parts, h, 'flat')
  return { w, l, r }
}

// Extend the shallow street hip along the exposed return of a corner lot.
export function returnHip(side: Wall, parts: Part[], eave: number, tile: number) {
  const b = side.b
  const rise = 0.98, depth = 2.79, end = side.len
  const a = side.pt(0, eave, 0.12), c = side.pt(end, eave, 0.12)
  const d = side.pt(end - depth, eave + rise, -depth), e = side.pt(depth, eave + rise, -depth)
  b.quad('flat', tile, a, c, d, e)
  b.triangle('flat', tile, c, side.pt(end, eave, -depth), d)
  b.quad('flat', tile, e, d, side.pt(end - depth, eave, -5.3), side.pt(depth, eave, -5.3))
  side.ledge(tile, end / 2, eave, end, 0.13, 0.19, 0.061)
  parts.push(volume(side, end / 2, -depth, end - 2 * depth, 1.3, eave, eave + rise))
}

export function pairEntry(w: Wall, h: PairHouse, style: 'round' | 'point' | 'bars' | 'cross',
  path = 0xb9ae9e, rim = h.paint) {
  const { door, width, recess = 0 } = h
  const at = panel(w, 0, w.len, -recess)
  const y = w.b.at(...point(at, door, 0))
  if (style === 'cross') crossGate(at, h)
  else {
    if (style !== 'bars') arch(at, door, y, width / 2, 2.08, 0.4, 0.038, rim, iron, style === 'point')
    gate(at, door, width, iron, true)
  }
  driveway(at, door, door, h.reach + recess, path, width)
  return y
}

export function pairDrive(w: Wall, h: AvenueHouse, infill: number, lights: number, path = 0xb9af9e, columns: 2 | 3 = 2) {
  const { garage, span, enamel } = h
  const y = w.b.at(...point(w, garage, 0))
  driveway(w, garage, h.cut, h.reach, path, span + 0.27)
  paneled(w, garage, span, y, enamel, infill, columns)
  if (lights) windowPane(w, garage, y + 1.38, span - 0.19, 0.45, lights, 0.134, enamel)
  return y
}

export function sideDoor(w: Wall, x: number, width: number, paint: number, reach: number) {
  const y = w.b.at(...point(w, x, 0))
  w.ledge(paint, x, y + 1.09, width, 2.18, 0.11, 0.068)
  windowPane(w, x, y + 1.36, width - 0.16, 0.59, 2, 0.13, paint)
  w.ledge(iron, x - width * 0.32, y + 1.09, 0.046, 0.17, 0.045, 0.16)
  driveway(w, x, x, reach, 0xb5a89b, width + 0.07)
}

// The post line and the solid strip share a center and length. Keep the
// open grillwork out of the roof mesh while retaining a stop at a distance.
export function yardFence(w: Wall, parts: Part[], x: number, length: number, near: boolean,
  color = iron, height = 1.04, post = 0.15) {
  const base = (d: number) => w.b.at(...point(w, x, d))
  const y = base(0), foot = base(length)
  parts.push(volume(w, x, length / 2, 0.061, length, Math.min(y, foot) - 0.45, Math.max(y, foot) + height))
  // Give the end post its own square face at the sidewalk.
  block(w, parts, x, post, length, post, foot - 0.32, foot + height + 0.055, color)
  if (!near) return
  const count = Math.ceil(length / 0.21)
  for (let j = 0; j <= count; j++) {
    const d = length * j / count
    w.b.post(color, ...w.pt(x, base(d), d), height, j === 0 || j === count ? 0.059 : 0.025)
  }
  for (const lift of [0.14, height - 0.09])
    w.b.rod(color, w.pt(x, y + lift, 0), w.pt(x, foot + lift, length), 0.048)
}

export function gallery(w: Wall, eave: number, paint = ivory) {
  const y = eave - 2.83, half = w.len / 2
  w.ledge(paint, half, y, w.len, 0.14, 0.96, 0.43)
  w.ledge(paint, half, eave, w.len, 0.16, 0.94, 0.41)
  for (const u of [0.13, half, w.len - 0.13]) w.ledge(paint, u, y + 1.41, 0.1, 2.83, 0.1, 0.79)
  for (const lift of [0.12, 0.94]) w.ledge(paint, half, y + lift, w.len, 0.064, 0.065, 0.8)
  const n = Math.round(w.len / 0.23)
  for (let i = 1; i < n; i++) w.ledge(paint, w.len * i / n, y + 0.51, 0.041, 0.86, 0.047, 0.8)
}

// The cross fence closes a corner yard between the two returns without
// drawing an opaque wall over low windows viewed from across the street.
export function meshFence(fence: Wall, parts: Part[], near: boolean, color: number) {
  const b = fence.b, y = b.at(...point(fence, 0, 0))
  parts.push(volume(fence, fence.len / 2, 0, fence.len, 0.12, y - 0.31, y + 0.99))
  if (!near) return
  for (const lift of [0.08, 1]) fence.ledge(color, fence.len / 2, y + lift, fence.len, 0.056, 0.06, 0)
  for (let j = 0; j < 21; j++) for (const sign of [-1, 1])
    b.rod(0x948f84, fence.pt((j + 0.5) * fence.len / 21, y + 0.1, 0),
      fence.pt((j + 0.5) * fence.len / 21 + sign * 0.116, y + 1, 0), 0.025)
}

export function shutters(w: Wall, y: number, span: number, color: number, slats: boolean) {
  for (const s of [-1, 1]) {
    const x = w.len / 2 + s * (span / 2 + 0.31)
    w.ledge(color, x, y + 0.89, 0.49, 1.89, 0.09, 0.07)
    if (slats) for (let j = 0; j < 11; j++)
      w.ledge(color, x, y + 0.048 + j * 0.164, 0.49, 0.072, 0.06, 0.129)
    else for (const a of [-1, 1]) for (const b of [-1, 1])
      w.b.rod(iron, w.pt(x + a * 0.08, y + 0.93, 0.16), w.pt(x, y + 0.93 + b * 0.16, 0.16), 0.035)
  }
}

export function quoins(w: Wall, y: number, paint: number, levels = 6) {
  for (const x of [0.21, w.len - 0.21]) for (let i = 0; i < levels; i++)
    w.ledge(paint, x, y + 0.24 + 0.49 * i, 0.41, 0.46, 0.094, 0.04)
}

export function fanlights(w: Wall, h: Pick<PairHouse, 'garage' | 'span' | 'enamel'>, y: number, count: number) {
  const step = (h.span - 0.24) / count
  for (let i = 0; i < count; i++) {
    const x = h.garage + step * (i + 0.5 - count / 2)
    arch(w, x, y + 1.8, step * 0.46, 0.043, 0.21, 0.17, h.enamel, iron)
    for (const s of [-1, 1])
      w.b.rod(h.enamel, w.pt(x, y + 1.8, 0.2), w.pt(x + 0.22 * s, y + 2.04, 0.2), 0.033)
  }
}

// Paired sweeps in the stucco below a gable.
export function gableSweeps(room: Wall, eave: number, color: number) {
  const mid = room.len / 2
  for (const s of [-1, 1]) {
    const at = (t: number) => room.pt(mid + s * 1.57 * (1 - Math.cos(t)), eave + 0.83 * Math.sin(t), 0.111)
    for (let i = 0; i < 7; i++) room.b.rod(color, at(i * 0.157), at((i + 1) * 0.157), 0.095)
  }
}

// A row can reverse its garage and low living room while retaining the
// half-story offset, roof over the landing and central stair cutout.
export function splitRooms(b: Batch, lot: Building, parts: Part[], h: PairHouse,
  tile: number, step: number, near: boolean, access?: Access, run = 1.92) {
  const { door, eave, paint, width, recess = 0 } = h
  const mirrored = h.project === 'right', dir = mirrored ? -1 : 1
  const floor = eave - 4.07, lower = eave - 1.17
  const w = streetShell(b, lot, parts, { ...h, eave: lower })
  const a = door - width / 2 - 0.08, z = door + width / 2 + 0.08
  const high = mirrored ? panel(w, z, w.len, 0) : panel(w, 0, a, 0)
  const low = mirrored ? panel(w, 0, a, 0) : panel(w, z, w.len, 0)
  const entry = panel(w, 0, w.len, -recess)
  const x = high.len / 2, u = low.len / 2
  const cap = panel(w, a - 0.09, z + 0.09, 0.72)
  block(high, parts, x, high.len, 0, 7.38, lower - 0.03, eave, paint)
  block(w, parts, door, z - a, 0.67, recess + 0.74, floor + 2.44, lower, paint)
  roomRoof(high, parts, h, h.roof, tile, h.peak, 4.32)
  const wing = mirrored ? panel(w, 0, z, 0) : panel(w, a, w.len, 0)
  roomRoof(wing, parts, { ...h, eave: lower }, h.roof === 'flat' ? 'flat' : 'slope', tile, eave - 0.19, 3.89)
  if (h.roof !== 'flat') roomRoof(cap, parts, { ...h, eave: lower }, 'hip', tile, lower + 0.51, 1.65)
  stoop(entry, door, width, floor, run, near, access, step)
  return { w, high, low, entry, a, z, x, u, dir, floor, run, lower }
}
