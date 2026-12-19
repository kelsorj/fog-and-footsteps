// The split follows the two OSM road centerlines. Each 4 m sample records
// the median ground return within 1.6 m of each lane (USGS, 2023).
import profile from './noriegaGrade.json'
import { splitGrade } from './splitGrade'
import { measuredHeight, recordProfile } from './surveyLevels'
import { Wall, type Batch, type Building, type Point } from './geometry'
import {
  garage,
  iron,
  ivory,
  panel,
  point,
  railing,
  ridge,
  shell,
  windowPane,
  type Part,
} from './houseDetails'

export const noriega = splitGrade([profile])
export const onNoriega = (x: number, z: number) => x > -6175 && x < -6020 && z > 2910 && z < 3195

// Heights of the garage roof and eaves are absolute elevations. The rear
// gardens are as much as nine metres below the garage thresholds.
const homes = {
  '0072597': {
    depth: 5.6,
    garage: 188.48,
    eave: 190.82,
    back: 0.23,
    run: 5.6,
    color: 0xb2a5a0,
    door: 0x5f5455,
    roof: 0x746967,
    drive: 6,
  },
  '0050235': {
    depth: 2.9,
    garage: 187.69,
    eave: 190.3,
    back: 1.55,
    run: 6.4,
    color: 0xc6b698,
    door: 0x978d7c,
    roof: 0x85827f,
    drive: 6.1,
  },
  '0048049': {
    depth: 1.1,
    garage: 186.45,
    eave: 189.02,
    back: 1.8,
    run: 14.5,
    color: 0xdec6ac,
    door: 0xb49580,
    roof: 0x595f62,
    drive: 5.13,
  },
  '0050300': {
    depth: 1.4,
    garage: 185.07,
    eave: 187.64,
    back: 1.12,
    run: 15.1,
    color: 0x783e34,
    door: ivory,
    roof: 0xe5e4df,
    drive: 5.23,
  },
  '0051898': {
    depth: 2.33,
    garage: 183.88,
    eave: 186.36,
    back: 1.9,
    run: 14.5,
    color: 0xc29076,
    door: ivory,
    roof: 0x905951,
    drive: 5.32,
  },
  '0055697': {
    depth: 3.13,
    garage: 182.4,
    eave: 185,
    back: 1.83,
    run: 14.4,
    color: 0xc9c7b8,
    door: ivory,
    roof: 0x707578,
    drive: 5.36,
  },
  '0046643': {
    depth: 3.68,
    garage: 180.72,
    eave: 183.35,
    back: 1.84,
    run: 14,
    color: 0x694137,
    door: 0x59423b,
    roof: 0x8e675c,
    drive: 5.35,
  },
}

export function noriegaDrives(lots: Building[], visit: (at: Point, curb: Point, width: number) => void) {
  for (const lot of lots) {
    const h = homes[lot.id as keyof typeof homes]
    if (!h || !measuredHeight(lot, 'Noriega')) continue
    const [a, b] = lot.p
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const f = h.depth / Math.hypot(a[0] - b[0], a[1] - b[1])
    visit([x, z], [x + (a[1] - b[1]) * f, z + (b[0] - a[0]) * f], h.drive + 0.25)
  }
}

// Front layout and colors follow the September 2016 bhousel Mapillary
// sequence. Roof breaks were sampled perpendicular to each front wall.
export function noriegaHome(b: Batch, lot: Building, near: boolean) {
  const { id, p, base } = lot
  const h = homes[id as keyof typeof homes]
  const rise = h && measuredHeight(lot, 'Noriega')
  if (!rise) return
  const parts: Part[] = []
  const w = new Wall(b, ...p[0], ...p[1])
  const mid = w.len / 2,
    peak = base + rise
  const floor = b.at(...point(w, mid, 0))
  const flat = id === '0050235',
    paired = flat || id === '0072597'
  const light = id === '0050300' || id === '0051898'
  const trim = light ? 0xfaf7ee : id === '0048049' || id === '0072597' ? 0x5b4a42 : ivory
  shell(b, parts, p, Math.min(base, ...p.map(([x, z]) => b.at(x, z))) - 0.5, h.garage, h.color)
  const upper = panel(w, 0, w.len, -h.back)
  const rear = flat ? 188.92 : id === '0072597' ? 189.89 : h.eave
  shell(
    b,
    parts,
    [point(upper, 0, 0), point(upper, upper.len, 0), ...p.slice(2)],
    h.garage,
    rear,
    h.color,
    h.roof,
  )
  if (paired) {
    const head = [
      point(upper, 0, 0),
      point(upper, w.len, 0),
      point(upper, w.len, -h.run),
      point(upper, 0, -h.run),
    ]
    shell(b, parts, head, rear, h.eave, h.color, h.roof)
  }
  if (!flat) {
    ridge(upper, 0, w.len, h.eave, peak, h.run, h.roof, h.color, id === '0072597')
    parts.push({
      p: [point(upper, 0, 0), point(upper, w.len, 0), point(upper, w.len, -h.run), point(upper, 0, -h.run)],
      base: h.eave,
      top: peak,
    })
    if (!paired) {
      const brow = h.garage - 0.04
      b.quad(
        'flat',
        id === '0050300' ? 0xa8aaa9 : 0x514347,
        w.pt(0, brow, 0.23),
        w.pt(w.len, brow, 0.23),
        upper.pt(w.len, brow + 0.54),
        upper.pt(0, brow + 0.54),
      )
    }
  }
  w.ledge(paired ? ivory : trim, mid, h.garage, w.len + 0.22, 0.17, 0.35, 0.11)
  upper.ledge(trim, mid, h.eave, upper.len + 0.28, 0.16, 0.28, 0.12)
  if (paired) {
    for (const s of [-1, 1]) garage(w, mid + s * h.drive * 0.25, floor, h.drive / 2 - 0.16, h.door, !flat)
  } else garage(w, mid, floor, h.drive, h.door, id === '0055697')
  if (flat) {
    railing(w, mid, h.garage + 0.09, w.len, 0.16)
    for (const u of [0, w.len])
      railing(
        new Wall(b, ...point(w, u, -h.back), ...point(w, u, 0.16)),
        (h.back + 0.16) / 2,
        h.garage + 0.09,
        h.back + 0.16,
        0,
      )
  }
  for (const s of [-1, 1]) {
    const bottom = h.garage + (flat ? 0.08 : 0.76)
    windowPane(
      upper,
      mid + s * w.len * 0.24,
      bottom,
      w.len * 0.34,
      flat ? 2.06 : 1.36,
      flat || light ? 3 : 2,
      0,
      trim,
    )
    if (near) w.ledge(0xf0d499, mid + s * (h.drive / 2 + 0.33), floor + 2, 0.15, 0.24, 0.21, 0.12)
  }
  if (id === '0072597' || id === '0048049') upper.ledge(iron, mid, h.garage + 1.32, 0.085, 2.64, 0.09, 0.04)
  if (near && id === '0050300') {
    for (let j = 0; j < 9; j++)
      upper.ledge(0x613327, mid, h.garage + 0.17 + j * 0.28, w.len, 0.025, 0.015, 0.01)
  }
  return recordProfile(lot, parts)
}
