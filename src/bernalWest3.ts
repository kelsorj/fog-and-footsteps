// East side of Bradford, immediately north of Mayflower. The original survey
// connects each stepped facade with a diagonal. Align the walls to Bradford
// and keep the rear points, including the extension behind the blue house.
import { type Batch, type Building, Wall, cell } from './geometry'
import { bay, garage, ivory, panel, point, ridge, shell, shrub, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Site = {
  start: [number, number, number, number]
  top: number
  paint: number
  // Distances from the left survey corner to the garage, bay and recess.
  depth: number
  overhang: number
  recess: number
  door: [number, number, number]
  drive: [number, number, number, number]
}
const sites = new Map<string, Site>([
  [
    '0153147',
    {
      start: [-858.41, 5396.73, 4, 1],
      top: 81.81,
      paint: 0xd1b2a2,
      depth: 1.55,
      overhang: 0.95,
      recess: 0.7,
      door: [5.72, 76.4, 0x613634],
      drive: [1.97, 76.31, 2.99, 0x854631],
    },
  ],
  [
    '0148198',
    {
      start: [-869.49, 5402.13, 6, 0],
      top: 81.69,
      paint: 0x335775,
      depth: 1.44,
      overhang: 0.95,
      recess: 0.42,
      door: [5.67, 76.08, 0x233746],
      drive: [2.1, 76.15, 3.02, 0x395875],
    },
  ],
  [
    '0149473',
    {
      start: [-861.7, 5411.54, 4, 1],
      top: 81.23,
      paint: 0x544438,
      depth: 2.08,
      overhang: 0.97,
      recess: 0.62,
      door: [5.9, 75.76, 0x522722],
      drive: [2.14, 75.83, 3.04, 0x413a38],
    },
  ],
  [
    '0073740',
    {
      start: [-873.73, 5416.77, 4, 0],
      top: 80.84,
      paint: 0x7893a4,
      depth: 2.25,
      overhang: 1.11,
      recess: 0.82,
      door: [6.33, 75.16, 0xd19c27],
      drive: [1.98, 75.21, 3.03, 0x475766],
    },
  ],
])
const ink = 0x202632,
  concrete = 0xbbb4a7
function windowGroup(
  w: Wall,
  x: number,
  y: number,
  width: number,
  height: number,
  panes: number,
  rail = 0,
  trim = ivory,
) {
  const left = x - width / 2
  w.face('flat', trim, left, y, width, height, 0.03)
  w.face(
    'glass',
    0x91aaba,
    left + 0.065,
    y + 0.065,
    width - 0.13,
    height - 0.13,
    0.046,
    cell(16 + (Math.floor(x + y) % 16)),
  )
  for (let i = 1; i < panes; i++) {
    const inset = panes === 3 ? (i === 1 ? 0.22 : 0.78) : i / panes
    w.face('flat', trim, left + width * inset - 0.025, y, 0.05, height, 0.063)
  }
  if (rail) w.face('flat', trim, left, y + rail, width, 0.056, 0.066)
  w.ledge(trim, x, y, width + 0.057, 0.058, 0.118, 0.052)
}
function shutters(w: Wall, x: number, y: number, width: number, height: number, blue: number) {
  for (const s of [-1, 1]) {
    const mid = x + s * (width / 2 + 0.272)
    w.ledge(ivory, mid, y + height / 2, 0.5, height, 0.063, 0.05)
    for (const offset of [0.18, height - 0.18]) w.ledge(0xe8e5df, mid, y + offset, 0.515, 0.079, 0.046, 0.096)
    for (const offset of [-0.18, 0, 0.18]) {
      const at = (u: number, v: number) => w.pt(mid + u, y + height / 2 + offset + v, 0.09)
      w.b.quad('flat', blue, at(-0.072, 0), at(0, -0.097), at(0.072, 0), at(0, 0.097))
    }
  }
}
function approach(
  w: Wall,
  x: number,
  width: number,
  y: number,
  length: number,
  paint: number,
  near: boolean,
  access?: Access,
  run = 0,
) {
  const landing = 0.76,
    left = x - width / 2,
    right = x + width / 2
  w.ledge(paint, x, y - 0.13, width, 0.26, landing, landing / 2)
  if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.1, landing / 2), width, 0.2, landing, w.yaw))
  if (run) portalSteps(panel(w, left, right, landing), y, run, near, access, [], paint)
  const start = landing + run
  const pt = (u: number, d: number) => w.pt(u, w.b.at(...point(w, u, d)) + 0.029, d)
  for (let i = 0; i < 8; i++) {
    const a = start + ((length - start) * i) / 8,
      b = start + ((length - start) * (i + 1)) / 8
    w.b.quad('flat', concrete, pt(left, a), pt(left, b), pt(right, b), pt(right, a))
    if (near && i && i % 3 === 0) w.b.rod(0x938e83, pt(left, a), pt(right, a), 0.018)
  }
}

export function bernalWest3(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const site = sites.get(item.id)
  if (!site) return
  const [x, z, n, j] = site.start
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const p = [...item.p.slice(j), ...item.p.slice(0, j)]
  const w = new Wall(b, ...p[0], p[0][0] - 7.49, p[0][1] + 35.64)
  const width = (p[1][0] - p[0][0]) * w.dx + (p[1][1] - p[0][1]) * w.dz
  const {
    depth,
    overhang,
    recess,
    top,
    paint,
    door: [entry, step, lacquer],
    drive: [drive, sill, span, metal],
  } = site
  const pink = item.id === '0153147',
    blue = item.id === '0148198',
    gable = item.id === '0149473',
    yellow = item.id === '0073740'
  const f = panel(w, 0, width, -depth),
    door = panel(f, 0, width, -recess)
  const parts: Part[] = [],
    caps: Part[] = [],
    access = near ? route : undefined
  const left = yellow ? 0 : width - 3.36,
    low = top - (yellow ? 3.15 : 3.1)
  const l = entry - (yellow ? 1.4 : 1),
    r = entry + 0.95
  shell(
    b,
    parts,
    [
      point(f, 0, 0),
      point(f, l, 0),
      point(door, l, 0),
      point(door, r, 0),
      point(f, r, 0),
      point(f, width, 0),
      ...p.slice(2),
    ],
    item.base - 1,
    top,
    paint,
  )
  bay(
    f,
    [
      [l, -recess],
      [l, 0],
      [r, 0],
      [r, -recess],
    ],
    low,
    top,
    paint,
    parts,
  )
  const upper = bay(
    f,
    [
      [left, 0],
      [left, overhang],
      [width, overhang],
      [width, 0],
    ],
    low,
    top,
    paint,
    parts,
  )[1]
  const center = upper.len / 2
  if (yellow) {
    // A single long projection carries the two high, dark window strips.
    if (near) for (let y = low + 0.12; y < top; y += 0.16) upper.face('flat', 0x5f7685, 0, y, width, 0.014, 0.015)
    for (const u of [2.48, 5.18]) windowGroup(upper, u, top - 1.71, 2.51, 1.02, 4, 0, ink)
    for (const u of [0.12, width - 0.12]) upper.ledge(ivory, u, (low + top) / 2, 0.21, top - low + 0.06, 0.32, 0.11)
    upper.ledge(ivory, center, top, width + 0.03, 0.21, 0.36, 0.12)
    f.ledge(ink, 3.98, step + 1.06, 0.12, 0.12, 0.075, 0.07)
    windowGroup(door, entry - 0.98, step + 0.67, 0.47, 1.45, 1, 0, ink)
  } else {
    const rightWidth = blue ? 1.48 : 1.39,
      rightBottom = top - 2.43
    windowGroup(upper, center, rightBottom, rightWidth, 1.69, 2)
    windowGroup(f, 2.07, top - 2.52, gable ? 2.55 : 2.12, 1.91, gable ? 3 : 2, gable ? 0 : 0.46)
    if (pink || blue) {
      const trim = pink ? 0xb69687 : ivory
      for (const [face, len] of [
        [f, left],
        [upper, upper.len],
      ] as const) {
        face.ledge(trim, len / 2, top - 0.159, len, 0.081, 0.097, 0.037)
        face.ledge(paint, len / 2, top + 0.023, len, 0.1, 0.13, 0.044)
      }
      for (const u of [0.31, upper.len - 0.31]) upper.ledge(paint, u, low - 0.115, 0.19, 0.27, overhang, -overhang / 2)
    }
    if (blue) {
      shutters(f, 2.07, top - 2.52, 2.12, 1.91, paint)
      shutters(upper, center, rightBottom, rightWidth, 1.69, paint)
      for (const [a, end] of [
        [0, drive - span / 2],
        [drive + span / 2, l],
        [r, width],
      ])
        f.face('flat', ivory, a, sill + 0.84, end - a, 0.036, 0.067)
      for (let k = 0; k < 7; k++) door.ledge(ink, entry - 0.58 + k * 0.193, step + 1.05, 0.032, 2.1, 0.041, 0.136)
      for (const y of [0.32, 1.45]) door.ledge(ink, entry, step + y, 1.23, 0.034, 0.04, 0.138)
    }
    if (pink) {
      upper.ledge(ivory, center, low + 0.06, upper.len, 0.091, 0.14, 0.032)
      for (const [a, end] of [
        [0, 0.46],
        [3.48, l],
        [r, width],
      ]) {
        const count = Math.ceil((end - a) / 0.32)
        for (let h = 0; h < 8; h++)
          for (let k = 0; k < count; k++)
            f.face(
              'flat',
              (h + k) % 3 ? 0xa4563c : 0xb45d43,
              a + (k * (end - a)) / count,
              step - 0.42 + h * 0.149,
              (end - a) / count - 0.015,
              0.136,
              0.04,
            )
      }
      windowGroup(door, entry - 0.79, step + 0.92, 0.31, 0.99, 1, 0, ink)
    }
    if (gable) {
      const tile = 0x383738
      ridge(upper, 0, upper.len, top, 82.05, 2.41, tile, paint, false, 0.1)
      ridge(panel(f, 0, left, 0), 0, left, top, 81.73, 2.16, tile, paint, true)
      caps.push(volume(upper, center, -1.1, 1.32, 2.2, top, 82.05), volume(f, 2, -1.08, 3.91, 0.99, top, 81.73))
      for (const sign of [-1, 1])
        b.rod(ivory, upper.pt(center, 82.05, 0.13), upper.pt(center + sign * (center + 0.045), top, 0.13), 0.082)
      upper.ledge(ivory, center, low + 0.056, upper.len, 0.108, 0.093, 0.055)
      upper.ledge(ivory, center, top, upper.len + 0.02, 0.095, 0.116, 0.061)
      f.ledge(ivory, left / 2, top, left, 0.115, 0.12, 0.07)
    }
  }
  garage(f, drive, sill, span, metal, blue || gable)
  if (blue) {
    f.ledge(ivory, drive, sill + 2.25, span + 0.15, 0.073, 0.117, 0.076)
    for (const sign of [-1, 1]) f.ledge(ivory, drive + sign * (span / 2 + 0.04), sill + 1.09, 0.078, 2.32, 0.1, 0.066)
  }
  door.face('flat', ink, entry - 0.615, step - 0.04, 1.23, 2.25, 0.034)
  door.face('flat', lacquer, entry - 0.539, step, 1.078, 2.1, 0.055)
  door.ledge(yellow ? ink : 0xb2a78f, entry - 0.39, step + 1.04, 0.078, 0.153, 0.063, 0.084)
  const apron = yellow ? 0x924433 : 0xafa799
  // Stop both aprons at the east curb of the nine-metre road. The last
  // surveyed frontage is over a metre closer to Bradford than the first.
  const apronEnd = (p[0][0] + 874.76) * w.dz - (p[0][1] - 5394.59) * w.dx - 4.61
  approach(f, drive, span, sill, depth + apronEnd, concrete, near, access)
  approach(door, entry, 1.46, step, depth + recess + apronEnd, apron, near, access, yellow ? 0.71 : 0.55)
  if (!blue) {
    const u = yellow ? 5.07 : pink ? 4.08 : 4.19,
      h = step + (yellow ? 0.31 : pink ? 0.62 : 0.29),
      size = yellow ? 0.66 : 0.97
    const wood = pink ? 0xb37f51 : 0x914932
    f.ledge(wood, u, h - 0.48, size, 0.96, 1.12, 0.55)
    parts.push(volume(f, u, 0.55, size, 1.12, h - 0.96, h))
    if (near) {
      for (let k = 0; k < 5; k++) f.ledge(0x70402d, u, h - 0.061 - 0.124 * k, size, 0.021, 0.044, 1.11)
      if (gable) {
        shrub(f, 0.44, 0.57, 1.57)
        // The vine grows out of the bed, climbs the right jamb and hangs
        // across the lintel. Keep the garage opening clear underneath.
        let stem = f.pt(u, h, 0.49)
        for (let k = 0; k < 23; k++) {
          const t = k / 22
          const x = u - 2.92 * Math.pow(t, 1.94) + 0.11 * Math.sin(k * 1.4)
          const y = h + 2.49 * Math.sin(t * 2.01) + 0.13 * Math.cos(k * 1.6)
          const bud = f.pt(x, y, 0.48 + 0.13 * Math.sin(k * 2.6))
          b.rod(0x533528, stem, bud, 0.058)
          stem = bud
          b.solid('crown', k % 2 ? 0x39472c : 0x4f573b, ...bud, 0.67, 0.59, 0.62)
          if (k > 2)
            b.solid(
              'crown',
              k % 3 ? 0x972857 : 0x772749,
              ...f.pt(x - 0.05, y + 0.03, 0.77 + 0.11 * Math.cos(k)),
              0.41,
              0.34,
              0.31,
            )
        }
      }
      if (yellow) shrub(f, width - 0.35, 0.7, 1.75)
    }
  }
  recordProfile(item, [...parts, ...caps])
  return parts
}
