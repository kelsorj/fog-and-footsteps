import { Wall, type Batch, type Point, type V } from './geometry'
import { windowPane } from './houseDetails'
import { wallColumns } from './residentialEntry'
import { fitGarage, garagePlan, residentialGarage } from './residentialGarage'
import { storyRows } from './roofTones'

// tools/bay_survey.py records the opposite jamb, a packed driveway plan
// and both ends of the party walls. The points between them follow the
// upper floor. Never stretch the original party walls to fit the driveway.
export type BayRecord = [number, number, number, number, number, number]
export type BayCatalog = Record<string, BayRecord>

export function bayEntrance(
  batch: Batch,
  p: Point[],
  record: BayRecord,
  top: number,
  stories: number,
  occupied: (edge: number) => boolean,
  layout?: { edge: number; bay: number },
) {
  if (!Array.isArray(record) || record.length !== 6) return
  const [end, code, x, z, ex, ez] = record
  const start = (code & 63) - 1
  const n = p.length
  const count = (end - start + n) % n
  if (
    !Number.isInteger(end) ||
    !Number.isInteger(code) ||
    code < 0 ||
    code > 0xffffffff ||
    !record.every(Number.isFinite) ||
    count < 3 ||
    count > 9 ||
    p[start]?.[0] !== x ||
    p[start]?.[1] !== z ||
    p[end]?.[0] !== ex ||
    p[end]?.[1] !== ez
  )
    return
  const w = new Wall(batch, x, z, ex, ez)
  if (w.len < 5.25 || w.len > 12.75) return
  const plan = garagePlan(code, n, start, w.len)
  if (!plan?.access) return
  const edges = new Set<number>()
  let last = 0,
    reach = 0,
    outer = 0,
    previous = 0,
    area = 0
  for (let k = 0; k < count; k++) {
    const i = (start + k) % n
    if (occupied(i)) return
    const [a, b] = p[(i + 1) % n]
    const along = (a - x) * w.dx + (b - z) * w.dz
    const out = (b - z) * w.dx - (a - x) * w.dz
    if (along < last - 0.06 || out < -0.035 || out > 1.72) return
    area += ((previous + out) / 2) * (along - last)
    previous = out
    if (out > 0.55) outer++
    reach = Math.max(reach, out)
    last = along
    edges.add(i)
  }
  // Match the two projection checks in tools/bay_survey.py.
  if (!(outer >= 2 && reach >= 0.57 && reach <= 1.58) && (reach < 0.46 || area < 0.18 * w.len)) return
  const ground = batch.at((x + ex) / 2, (z + ez) / 2)
  const rows = storyRows(stories, top - ground)
  const level = (top - ground) / rows
  const ceiling = ground + level
  if (rows < 2 || level < 2.55 || level > 4.25) return
  // Parcel-derived entrances on a bay belong on the new ground wall.
  // Prefer their projected center where it clears the garage and grade.
  let preferred = w.len / 2
  if (layout) {
    if (!edges.has(layout.edge)) return
    const old = new Wall(batch, ...p[layout.edge], ...p[(layout.edge + 1) % n])
    const [u, , v] = old.pt(((layout.bay + 0.5) * old.len) / wallColumns(old.len), ground)
    preferred = (u - x) * w.dx + (v - z) * w.dz
  }
  const fit = fitGarage(w, plan, ceiling, preferred)
  if (!fit || fit.entry === undefined) return
  const lower = [p[start]]
  for (let j = end; j !== start; j = (j + 1) % n) lower.push(p[j])
  return { lower, w, edges, fit, ceiling, level, rows }
}

export function bayFacade(
  id: string,
  p: Point[],
  front: NonNullable<ReturnType<typeof bayEntrance>>,
  base: number,
  top: number,
  plaster: number | V,
  trim: number,
) {
  const { w, edges, ceiling, level, rows, fit } = front
  w.face('stucco', plaster, 0, base, w.len, ceiling - base, 0, [0, 0, w.len / 5, (ceiling - base) / 5], 0.6)
  residentialGarage(w, fit, ceiling, trim, id)
  // Close the underside one span at a time. The outline can meet the
  // ground plane's edge between the two oriels.
  const underside = ([x, z]: Point) => w.pt((x - w.x) * w.dx + (z - w.z) * w.dz, ceiling)
  for (const i of edges) {
    const a = p[i],
      end = p[(i + 1) % p.length]
    const f = new Wall(w.b, ...a, ...end)
    if (f.len < 0.01) continue
    w.b.quad('flat', trim, underside(a), underside(end), f.pt(f.len, ceiling), f.pt(0, ceiling))
    f.face(
      'stucco',
      plaster,
      0,
      ceiling,
      f.len,
      top - ceiling,
      0,
      [0, 0, f.len / 5, (top - ceiling) / 5],
      0.6,
    )
    f.ledge(trim, f.len / 2, top - 0.15, f.len + 0.05, 0.3, 0.23)
    f.ledge(trim, f.len / 2, ceiling + 0.08, f.len + 0.05, 0.16, 0.16, 0.04)
    if (f.len < 0.83 || f.dx * w.dx + f.dz * w.dz < 0.21) continue
    const count = Math.max(1, Math.round(f.len / 3.4)),
      pitch = f.len / count
    const span = Math.min(pitch - 0.22, 2.76, pitch * 0.79)
    for (let row = 1; row < rows; row++)
      for (let j = 0; j < count; j++)
        windowPane(
          f,
          (j + 0.5) * pitch,
          top - row * level + level * 0.25,
          span,
          level * 0.57,
          Math.ceil(span / 1.18),
          0.01,
          trim,
        )
  }
}
