import { type Batch, type Building, Wall } from './geometry'
import { arch, hip, roundel, paneled, windowPane, iron, ivory, panel, point, railing, shell, volume, type Part } from './houseDetails'
import { driveway } from './forestView'
import { portalSteps, type Access } from './portalSteps'
import { block, gate, projection, stoop } from './surveyDetails'
import { saddle } from './escondido'

// Edges in the footprint are *upper* walls. A stepped outline includes
// the projecting half of the house, often above a recessed entry.
// Keep the rear polygon and level the ground floor at the deeper face.
export type Front = {
  edge: number
  outline: 'left' | 'right' | 'plain'
  paint: number
  eave: number
  peak: number
  door: number
  recess?: number
  width?: number
  frontHip?: boolean
  project?: 'left' | 'right'
}

export function rowHouse(b: Batch, lot: Building, parts: Part[], front: Front) {
  const { edge, outline, paint, eave, door, recess = 0, width = 1.36 } = front
  const p = lot.p, n = p.length
  const w = new Wall(b, ...p[edge], ...p[(edge + 1) % n])
  const right = outline === 'right', stepped = outline !== 'plain'
  const first = (edge - (right ? 2 : 0) + n) % n
  const ring = [...p.slice(first), ...p.slice(0, first)]
  const d = stepped ? Math.hypot(ring[1][0] - ring[2][0], ring[1][1] - ring[2][1]) : 0
  const lo = right ? -Math.hypot(ring[0][0] - ring[1][0], ring[0][1] - ring[1][1]) : 0
  const hi = outline === 'left' ? w.len + Math.hypot(ring[2][0] - ring[3][0], ring[2][1] - ring[3][1]) : w.len
  const wall = panel(w, 0, w.len, -d)
  const base = [point(wall, lo, 0)]
  if (recess) {
    const l = door - width / 2, r = door + width / 2
    base.push(point(wall, l, 0), point(wall, l, -recess), point(wall, r, -recess), point(wall, r, 0))
  }
  base.push(point(wall, hi, 0), ...ring.slice(stepped ? 4 : 2))
  const soffit = eave - 3.01
  shell(b, parts, base, lot.base - 0.93, soffit, paint)
  shell(b, parts, p, soffit, eave, paint)
  const split = stepped ? right ? 0 : w.len : w.len / 2
  function room(a: number, end: number, side: 'left' | 'right') {
    // The two halves can have different bearings. Use the actual
    // upstairs walls or the glass on a skewed bay can sit inside it.
    if (stepped) {
      const i = side === 'left' ? 0 : 2
      return new Wall(b, ...ring[i], ...ring[i + 1])
    }
    return front.project === side
      ? projection(w, parts, (a + end) / 2, end - a, soffit, eave, paint)
      : panel(w, a, end, 0)
  }
  return { wall, left: room(lo, split, 'left'), right: room(split, hi, 'right'), setback: d, split }
}

export function roomRoof(w: Wall, parts: Part[], front: Pick<Front, 'paint' | 'eave' | 'peak' | 'frontHip'>, kind: 'hip' | 'flat' | 'slope' | 'gable',
  tile = 0x534e4c, height = front.peak, depth?: number) {
  const { paint, eave } = front
  if (kind === 'hip') {
    hip(w, w.len, depth ?? 6.43, eave, height - eave, tile, front.frontHip)
    parts.push(front.frontHip ? volume(w, w.len / 2, -0.71, w.len - 1.68, 0.62, eave, height)
      : volume(w, w.len / 2, depth ? -depth * 0.37 : -2.38, w.len * 0.25, depth ? depth * 0.274 : 1.76, eave, height))
  } else if (kind === 'flat') {
    block(w, parts, w.len / 2, w.len, 0, 4.63, eave, height, paint)
    w.ledge(paint, w.len / 2, height - 0.06, w.len + 0.08, 0.12, 0.18, 0.04)
  } else saddle(w, parts, eave, height, depth ?? 6.47, tile, paint, kind === 'slope')
}

export type AvenueHouse = Front & {
  anchor: number
  count: number
  roof: 'gable' | 'hip' | 'flat' | 'steps' | 'slope'
  garage: number
  span: number
  cut: number
  reach: number
  enamel: number
  trim?: number
}

// Span the surveyed front corners, skipping footprint vertices belonging to
// upper projections. Keep the rear polygon and cut recessed entries to grade.
export function streetShell(b: Batch, lot: Building, parts: Part[], h: Pick<Front, 'edge' | 'paint' | 'eave' | 'door' | 'recess'> & { end?: number; width: number },
  inset = h.recess) {
  const p = lot.p
  const end = h.end ?? (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  const ring = [p[h.edge], ...p.slice(end, h.edge > end ? h.edge : p.length)]
  if (h.edge < end) ring.push(...p.slice(0, h.edge))
  if (inset) {
    const l = h.door - h.width / 2 - 0.06, r = h.door + h.width / 2 + 0.06
    ring.splice(1, 0, point(w, l, 0), point(w, l, -inset), point(w, r, -inset), point(w, r, 0))
  }
  shell(b, parts, ring, lot.base - 1, h.eave, h.paint)
  return w
}

export function shortHip(w: Wall, parts: Part[], h: AvenueHouse, tile = 0x524c49) {
  hip(w, w.len, 3.6, h.eave, h.peak - h.eave, tile)
  parts.push(volume(w, w.len / 2, -1.44, w.len * 0.26, 1.49, h.eave, h.peak))
}

export function balcony(w: Wall, span: number, y: number, color: number, cross: boolean) {
  const x = w.len / 2
  w.ledge(color, x, y - 0.066, span, 0.13, 0.61, 0.27)
  if (!cross) railing(w, x, y, span, 0.55, color)
  else {
    w.ledge(color, x, y + 0.86, span, 0.076, 0.074, 0.55)
    const n = Math.round(span / 1.14), step = span / n
    for (let i = 0; i < n; i++) {
      const u = x - span / 2 + step * i
      for (const sign of [0, 1])
        w.b.rod(color, w.pt(u, y + sign * 0.85, 0.55), w.pt(u + step, y + (1 - sign) * 0.85, 0.55), 0.064)
    }
  }
  for (const s of [-1, 1]) w.ledge(color, x + s * span / 2, y + 0.82, 0.062, 0.059, 0.55, 0.275)
}

// Distance from the door back to the garage plane is zero on a front
// stoop. The recessed side flights have a cheek only on the outer edge.
export function avenueSteps(w: Wall, h: Pick<AvenueHouse, 'door' | 'paint' | 'width' | 'reach'>, y: number, run: number, setback: number, near: boolean, access?: Access, outer = -1, tread?: number, walk = 0xb6aba2) {
  const u = h.door, span = h.width ?? 1.36
  const front = setback === 0
  stoop(w, u, span, y, run, near, access, tread ?? (front ? 0xb5897f : 0x923c37))
  if (!near) return
  w.face('flat', 0x403735, u - 0.51, y, 1.02, 2.23, 0.06)
  if (front) {
    w.ledge(h.paint, u, y + 2.66, 2.88, 0.34, 1.17, 0.56)
    for (let i = -4; i <= 4; i++) w.ledge(iron, u + i * 0.13, y + 1.11, 0.027, 2.26, 0.026, 0.16)
  }
  for (const s of front ? [-1, 1] : [outer]) {
    const x = u + s * span / 2, end = w.b.at(...point(w, x, 1.1 + run))
    w.ledge(h.paint, x, y - 1.43, 0.13, 4.38, 1.12, 0.55)
    for (let j = 0; j < 8; j++) {
      const height = (y - end) * (1 - j / 8) + 0.91
      w.ledge(h.paint, x, end + height / 2 - 0.11, 0.13, height, run / 8, 1.1 + run * (j + 0.5) / 8)
    }
    w.b.rod(ivory, w.pt(x, y + 1, 1.1), w.pt(x, end + 1, 1.1 + run), 0.064)
  }
  driveway(w, u, u, h.reach + setback, walk, span)
}

export function garageArch(w: Wall, g: number, span: number, floor: number, paint: number, rise = 0.34) {
  // Cover just the spandrels so the door panels continue under the arch.
  const spring = floor + 2.37 - rise
  for (let j = 0; j < 16; j++) {
    const pt = (i: number, top: boolean) => {
      const t = i * Math.PI / 16
      return w.pt(g + (span / 2 + 0.1) * Math.cos(t), top ? floor + 2.44 : spring + rise * Math.sin(t), 0.16)
    }
    w.b.quad('flat', paint, pt(j, false), pt(j, true), pt(j + 1, true), pt(j + 1, false))
    w.b.rod(paint, pt(j, false), pt(j + 1, false), 0.083)
  }
}

export function paneledDrive(w: Wall, h: AvenueHouse, x = h.garage, lights = 0) {
  const { span, enamel } = h, y = w.b.at(...point(w, x, 0))
  driveway(w, x, h.cut, h.reach, 0xbab3a7, span + 0.23)
  paneled(w, x, span, y, enamel, enamel)
  if (lights) windowPane(w, x, y + 1.38, span - 0.16, 0.39, lights, 0.13, 0x726453)
  return y
}

export function crossGate(w: Wall, h: AvenueHouse, rounded = false) {
  const { door, width = 1.41, paint } = h
  const y = w.b.at(...point(w, door, 0))
  if (rounded) arch(w, door, y, width * 0.53, 2.15, 0.4, 0.031, paint, iron)
  gate(w, door, width, 0x45413e, true)
  for (let j = -2; j <= 2; j++) for (const z of [0.35, 1.18]) {
    const u = door + j * width * 0.175
    for (const s of [-1, 1]) w.b.rod(0xb8b1a8, w.pt(u + s * 0.09, y + z, 0.18),
      w.pt(u - s * 0.09, y + z + 0.47, 0.18), 0.023)
  }
}

export function gambrel(w: Wall, parts: Part[], h: Pick<Front, 'eave' | 'peak' | 'paint'>, tile: number, inset = 0.48, depth = 6.4) {
  const { eave, peak, paint } = h
  const shoulder = eave + (peak - eave) * 0.72
  const span = w.len, mid = span / 2
  const outline = [[0, eave], [inset, shoulder], [mid, peak], [span - inset, shoulder], [span, eave]]
  for (let i = 1; i < outline.length; i++) {
    const [a, u] = outline[i - 1], [b, v] = outline[i]
    w.b.quad('flat', tile, w.pt(a, u, 0.1), w.pt(b, v, 0.1), w.pt(b, v, -depth), w.pt(a, u, -depth))
    w.b.triangle('flat', paint, w.pt(mid, eave, 0), w.pt(b, v, 0), w.pt(a, u, 0))
    w.b.triangle('flat', paint, w.pt(mid, eave, -depth), w.pt(a, u, -depth), w.pt(b, v, -depth))
  }
  parts.push(volume(w, mid, -depth / 2, span - 2 * inset, depth, eave, shoulder),
    volume(w, mid, -depth / 2, span * 0.29, depth, shoulder, peak))
}

// The raised doors line up over the drives. The player turns from the
// sidewalk onto a transverse stair, then turns back toward the landing.
export function transverseFlight(w: Wall, h: Pick<Front, 'door' | 'paint' | 'width' | 'recess'>, parts: Part[], y: number, start: number, end: number, offset: number, brick: boolean, near: boolean, access?: Access, upperFloor?: number) {
  const sign = start > h.door ? 1 : -1, outside = h.door - sign * 0.74
  const center = (end + outside) / 2, width = Math.abs(end - outside)
  const run = Math.abs(end - start), depth = offset + 1.54
  const a = point(w, end, depth), b = point(w, end, offset + 0.02)
  const edge = sign > 0 ? new Wall(w.b, ...a, ...b) : new Wall(w.b, ...b, ...a)
  const base = upperFloor === undefined ? y - 0.21 : w.b.at(...point(w, center, depth)) - 0.41
  block(w, parts, center, width, depth, depth + 0.02, base, y, h.paint)
  if (access) {
    const landingDepth = upperFloor === undefined ? depth : depth - offset
    access.colliders.push(access.walker.box(...w.pt(center, y - 0.1, depth - landingDepth / 2), width, 0.2, landingDepth, w.yaw))
  }
  portalSteps(edge, y, run, near, access, [sign > 0 ? 0 : edge.len], brick ? 0x8b4c3d : 0x635953)
  // A short lower run can turn into a recessed second flight beside the
  // garage. Both ramps meet the same intermediate landing elevation.
  if (upperFloor !== undefined) {
    const u = h.door, inset = h.recess ?? 1.1, width = h.width ?? 1.36
    const top = panel(w, 0, w.len, -inset)
    const flight = panel(top, u - width / 2, u + width / 2, 1.1)
    portalSteps(flight, upperFloor, inset + offset - 1.1, near, access, [0], brick ? 0x954032 : 0xbfb8ab, y)
    if (access) access.colliders.push(access.walker.box(...top.pt(u, upperFloor - 0.1, 0.55), width, 0.2, 1.1, w.yaw))
    top.ledge(h.paint, u, upperFloor - 1.4, width, 2.8, 1.1, 0.55)
    if (near) top.face('flat', 0x4c332b, u - 0.51, upperFloor, 1.02, 2.19, 0.048)
  }
  const bottom = w.b.at(...point(w, start, depth))
  // Close the underside without placing wall colliders across the walking surface.
  for (let i = 0; i < 5; i++) {
    const x = end + (i + 0.5) * (start - end) / 5
    parts.push(volume(w, x, depth - 0.76, run / 5, 1.51, bottom - 0.53, bottom - 0.18 + (y - bottom) * (4 - i) / 5))
  }
  if (!near) return
  railing(w, center, y, width, depth, brick ? ivory : iron)
  for (let j = 0; j < 22; j++) {
    const x = end + (j + 0.5) * (start - end) / 22, height = (y - bottom) * (1 - (j + 0.5) / 22)
    w.ledge(brick ? 0x905140 : h.paint, x, bottom + height / 2 - 0.12, run / 22 + 0.01,
      height + 0.23, 0.1, depth)
    if (brick) w.face('brick', 0xb27666, x - run / 44, bottom - 0.28, run / 22 + 0.01, height + 0.28, depth + 0.06)
    w.ledge(brick ? ivory : iron, x, bottom + height + 0.52, 0.025, 0.91, 0.025, depth)
  }
  if (upperFloor !== undefined) return
  const count = h.width! > 2 ? 2 : 1
  for (let i = 0; i < count; i++) {
    const x = h.door + (i - 0.5 * (count - 1)) * 1.03
    w.face('flat', count === 1 ? ivory : 0x8d4f35, x - 0.49, y, 0.98, 2.28, 0.04)
    roundel(w, x, y + 1.52, 0.28, 10, 0.09)
  }
}


// The first flight climbs away from the sidewalk. The second runs
// parallel to the facade. Reverse its normal for a left-hand approach.
export function turningSteps(w: Wall, h: AvenueHouse, parts: Part[], y: number, fromRight: boolean,
  color: number, near: boolean, access?: Access, barred = false, depth = 1.84, upperRise = 1.13, radius = 0.67, smooth = false) {
  const { door, paint, eave } = h
  const sign = fromRight ? 1 : -1
  const turn = fromRight ? w.len - 0.77 : 0.77, lower = y - upperRise
  const bottom = w.b.at(...point(w, turn, depth + 2.08))
  const run = Math.abs(turn - door) - radius * 2
  for (const [x, level] of [[door, y], [turn, lower]]) {
    block(w, parts, x, radius * 2, depth, depth, bottom - 0.6, level, paint)
    if (access) access.colliders.push(access.walker.box(...w.pt(x, level - 0.1, depth / 2), radius * 2, 0.2, depth, w.yaw))
  }
  const base = door + sign * radius
  const cross = new Wall(w.b, ...point(w, base, fromRight ? depth : 0), ...point(w, base, fromRight ? 0 : depth))
  portalSteps(cross, y, run, near, access, [], color, lower)
  portalSteps(panel(w, turn - radius, turn + radius, depth), lower, 2.49, near, access, [fromRight ? radius * 2 : 0], color)
  // Close the underside without putting a second wall through the turn.
  block(w, parts, (door + turn) / 2, run, depth, depth, bottom - 0.6, lower - 0.06, paint)
  if (!near) return
  const span = Math.abs(turn - door) + 2 * radius
  if (smooth) {
    const startU = door - sign * radius
    const endU = turn + sign * radius
    const parapet = 0.88
    const wallAt = (u: number) => {
      const t = Math.min(1, Math.max(0, sign * (u - base) / run))
      return y - t * (y - lower) + parapet
    }
    const segs = 16
    const capH = 0.06
    const zOut = depth + 0.065
    const zIn = depth - 0.065
    for (let i = 0; i < segs; i++) {
      const u0 = startU + (endU - startU) * (i / segs)
      const u1 = startU + (endU - startU) * ((i + 1) / segs)
      const y0 = wallAt(u0)
      const y1 = wallAt(u1)
      // Outer and inner continuous faces
      w.b.quad('flat', paint, w.pt(u0, bottom, zOut), w.pt(u1, bottom, zOut), w.pt(u1, y1, zOut), w.pt(u0, y0, zOut))
      w.b.quad('flat', paint, w.pt(u1, bottom, zIn), w.pt(u0, bottom, zIn), w.pt(u0, y0, zIn), w.pt(u1, y1, zIn))
      // Smooth top cap
      w.b.quad('flat', ivory, w.pt(u0, y0 + capH, zOut + 0.02), w.pt(u1, y1 + capH, zOut + 0.02), w.pt(u1, y1 + capH, zIn - 0.02), w.pt(u0, y0 + capH, zIn - 0.02))
      w.b.quad('flat', ivory, w.pt(u0, y0, zOut + 0.02), w.pt(u1, y1, zOut + 0.02), w.pt(u1, y1 + capH, zOut + 0.02), w.pt(u0, y0 + capH, zOut + 0.02))
    }
    // Close vertical end cheeks
    const yStart = wallAt(startU), yEnd = wallAt(endU)
    w.b.quad('flat', paint, w.pt(startU, bottom, zIn), w.pt(startU, bottom, zOut), w.pt(startU, yStart, zOut), w.pt(startU, yStart, zIn))
    w.b.quad('flat', paint, w.pt(endU, bottom, zOut), w.pt(endU, bottom, zIn), w.pt(endU, yEnd, zIn), w.pt(endU, yEnd, zOut))
  } else {
    for (let i = 0; i < 26; i++) {
      const x = door + sign * ((i + 0.5) * span / 26 - radius)
      const level = y - Math.min(1, Math.max(0, sign * (x - base) / run)) * (y - lower)
      w.ledge(paint, x, (bottom + level) / 2 + 0.29, 0.18, level - bottom + 1.17, 0.13, depth)
      if (barred) w.ledge(iron, x, (eave + level + 0.84) / 2, 0.029, eave - level - 0.84, 0.029, depth)
    }
  }
  if (barred) w.ledge(iron, (door + turn) / 2, eave - 0.05, span, 0.07, 0.08, depth)
  driveway(w, turn, turn, h.reach, 0xb4aea4, 1.42)
}
