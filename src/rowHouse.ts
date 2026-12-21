import { type Batch, type Building, Wall } from './geometry'
import { hip, panel, point, railing, shell, volume, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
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

export function roomRoof(w: Wall, parts: Part[], front: Front, kind: 'hip' | 'flat' | 'slope' | 'gable',
  tile = 0x534e4c, height = front.peak) {
  const { paint, eave } = front
  if (kind === 'hip') {
    hip(w, w.len, 6.43, eave, height - eave, tile)
    parts.push(volume(w, w.len / 2, -2.38, w.len * 0.25, 1.76, eave, height))
  } else if (kind === 'flat') {
    block(w, parts, w.len / 2, w.len, 0, 4.63, eave, height, paint)
    w.ledge(paint, w.len / 2, height - 0.06, w.len + 0.08, 0.12, 0.18, 0.04)
  } else saddle(w, parts, eave, height, 6.47, tile, paint, kind === 'slope')
}

export type AvenueHouse = Front & {
  anchor: number
  count: number
  roof: 'gable' | 'hip' | 'flat' | 'steps'
  garage: number
  span: number
  cut: number
  reach: number
  enamel: number
  trim?: number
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
