// Between Washington and Jackson, west of Taylor. Locations along each
// frontage run left to right as seen from the opposite sidewalk.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, arch, bay, ivory, panel, point, railing, shell, volume } from './houseDetails'
import { bars, courses, entry, escapeStair, light } from './clayAtTaylor'
import { type Access, portalSteps } from './portalSteps'
import { recordProfile } from './surveyLevels'

type House = { b: Batch; lot: Building; parts: Part[]; near: boolean; access?: Access }
type Recess = [center: number, width: number, depth: number]
const iron = 0x393336,
  brass = 0xbf9c62,
  cream = 0xe2d7bd

function grade(w: Wall, u: number, offset = 0) {
  return w.b.at(...point(w, u, offset))
}
function strip(w: Wall, u: number, y: number, width: number, c: number, depth = 0.21) {
  w.ledge(c, u, y, width, 0.104, depth, depth * 0.43)
  w.ledge(c, u, y + 0.112, width + 0.06, 0.079, depth + 0.08, depth * 0.43 + 0.036)
}

function footprint(h: House, start: number, end: number) {
  const p = h.lot.p
  return start < end ? [p[start], ...p.slice(end), ...p.slice(0, start)] : [p[start], ...p.slice(end, start)]
}
function shellAt(h: House, ring: Point[], base: number, top: number, c: number) {
  shell(h.b, h.parts, ring, base, top, c)
}
// Recesses occupy only the lower part of the building. Retain the
// projecting upper rooms without putting a wall across their approaches.
function front(
  h: House,
  ring: Point[],
  ceiling: number,
  top: number,
  paint: number,
  base: number,
  recesses: Recess[] = [],
) {
  const w = new Wall(h.b, ...ring[0], ...ring[1])
  const lower = [ring[0]]
  for (const [u, width, d] of recesses) {
    const a = u - width / 2,
      b = u + width / 2
    lower.push(point(w, a, 0), point(w, a, -d), point(w, b, -d), point(w, b, 0))
  }
  shellAt(h, [...lower, ...ring.slice(1)], h.lot.base - 2.2, ceiling, base)
  shellAt(h, ring, ceiling, top, paint)
  return w
}

function rear(w: Wall, [u, s, d]: Recess) {
  return panel(w, u - s / 2, u + s / 2, -d)
}
function brick(w: Wall, x: number, width: number, y: number, top: number) {
  w.face('brick', 0xf7c7ae, x, y, width, top - y, 0.014, [0, 0, width / 1.44, (top - y) / 1.44])
}
function lamp(w: Wall, u: number, y: number) {
  w.ledge(iron, u, y, 0.21, 0.39, 0.18, 0.14)
  w.ledge(0xf6ddaa, u, y, 0.154, 0.282, 0.164, 0.176)
  w.ledge(iron, u, y + 0.214, 0.29, 0.072, 0.25, 0.16)
  w.b.solid('ball', brass, ...w.pt(u, y + 0.32, 0.15), 0.088, 0.148, 0.088)
}

function roller(w: Wall, u: number, width: number, c: number, head: number, panels = 3, glass = true) {
  const floor = grade(w, u) - 0.27
  const pitch = (head - floor) / 4
  const l = u - width * 0.5
  w.face('flat', iron, l - 0.068, floor - 0.1, width + 0.136, head - floor + 0.19, 0.025)
  w.face('flat', c, l, floor, width, head - floor, 0.044)
  for (let i = 0; i < 4; i++) {
    const light = glass && i === 3
    for (let j = 0; j < panels; j++) {
      const x = l + (j * width) / panels
      w.face(
        'flat',
        light ? 0x343638 : c,
        x + 0.057,
        floor + pitch * (i + 0.105),
        width / panels - 0.114,
        pitch * 0.756,
        0.063,
        undefined,
        light ? 1 : 0.81,
      )
      if (light && panels === 4)
        w.ledge(c, x + (0.5 * width) / panels, floor + pitch * 3.48, width / panels - 0.103, 0.043, 0.033, 0.084)
    }
  }
  w.ledge(iron, u, floor + 1, 0.21, 0.048, 0.046, 0.097)
}
function landing(h: House, w: Wall, spec: Recess, rise: number, c: number, apron = 0) {
  const [u, span, depth] = spec
  const y = grade(w, u, 0.07) + rise
  if (!h.near) return y
  const run = Math.min(depth - 0.42, rise * 1.91)
  const platform = depth - run
  const p = w.pt(u, y - 0.1, -depth + platform * 0.5)
  h.b.box(c, ...p, span, 0.2, platform, w.yaw)
  if (h.access) h.access.colliders.push(h.access.walker.box(...p, span, 0.2, platform, w.yaw))
  portalSteps(
    panel(w, u - span / 2, u + span / 2, -run),
    y,
    run + apron,
    true,
    h.access,
    span > 1.8 ? [0.068, span - 0.068] : [],
    c,
    y - rise - 0.053,
  )
  return y
}
function glazed(w: Wall, x: number, y: number, s: number, c: number, panes = 1) {
  light(w, x, y + 0.035, s, 2.24, c, panes, 0.79)
  w.ledge(brass, x + (panes === 1 ? 0.35 : 0.048) * s, y + 0.94, 0.057, 0.29, 0.06, 0.109)
}
function grille(w: Wall, u: number, y: number, width: number, height: number, c = iron) {
  w.face('flat', 0x242226, u - width / 2, y - 0.38, width, height + 0.38, 0.032)
  bars(w, u, y - 0.13, width, height + 0.09, c)
  for (const x of [u - width / 2, u, u + width / 2]) w.ledge(c, x, y + height * 0.5, 0.072, height + 0.08, 0.08, 0.175)
  w.ledge(brass, u + 0.14, y + 1, 0.053, 0.23, 0.049, 0.234)
}
// Span above a real cut in the lower wall. The visible arch ends on a
// horizontal lintel and leaves the stair or gate behind it visible.
function portal(
  w: Wall,
  u: number,
  width: number,
  spring: number,
  rise: number,
  top: number,
  paint: number,
  trim: number,
) {
  const arc = (k: number) =>
    w.pt(u + width * 0.5 * Math.cos((k * Math.PI) / 16), spring + rise * Math.sin((k * Math.PI) / 16), 0.035)
  for (let j = 0; j < 16; j++) {
    const a = arc(j),
      b = arc(j + 1)
    w.b.quad('flat', paint, b, a, [a[0], top, a[2]], [b[0], top, b[2]])
    w.b.rod(trim, a, b, 0.124)
  }
  for (const x of [u - width / 2, u + width / 2]) {
    const foot = grade(w, x) - 0.22
    w.ledge(trim, x, (spring + foot) / 2, 0.113, spring - foot, 0.125, 0.079)
  }
}
function pots(w: Wall, x: number, c: number) {
  const y = grade(w, x, 0.28)
  w.ledge(c, x, y + 0.18, 0.55, 0.63, 0.55, 0.24)
  w.ledge(c, x, y + 0.49, 0.61, 0.08, 0.61, 0.24)
  for (const k of [-1, 0, 1])
    w.b.solid(
      'crown',
      k ? 0x475d32 : 0x647538,
      ...w.pt(x + 0.16 * k, y + 0.86 - 0.14 * Math.abs(k), 0.27),
      0.58,
      0.85,
      0.61,
      k,
    )
}
function escape(w: Wall, u: number, y: number, pitch: number, width: number, count: number, c: number) {
  for (let j = 0; j < count; j++) {
    const floor = y + pitch * j
    w.ledge(c, u, floor, width, 0.09, 1.04, 0.51)
    railing(w, u, floor, width, 1.01, c)
    for (const dx of [-0.45, 0.45])
      w.b.rod(c, w.pt(u + dx * width, floor - 0.59, 0.02), w.pt(u + dx * width, floor, 0.98), 0.059)
    if (j === 0) continue
    for (const o of [0.28, 0.89]) {
      w.b.rod(c, w.pt(u - 0.69, floor - pitch, o), w.pt(u + 0.69, floor, o), 0.078)
      w.b.rod(c, w.pt(u - 0.69, floor - pitch + 0.72, o), w.pt(u + 0.69, floor + 0.72, o), 0.045)
    }
    for (let k = 1; k < 13; k++)
      w.ledge(c, u + 0.69 - (k * 1.38) / 13, floor - (pitch * k) / 13, 0.165, 0.042, 0.66, 0.57)
  }
}
// Jackson Street rises to the west. Three small apartment buildings have
// paired garage doors but different setbacks, stair locations and trim.
function flatPairs(h: House, style: 'sand' | 'blue' | 'tan') {
  const sand = style === 'sand',
    blue = style === 'blue'
  let ring = sand ? footprint(h, 6, 7) : h.lot.p
  const top = sand ? 92.1 : blue ? 92.84 : 95.43
  const paint = sand ? 0xc8b7a7 : blue ? 0xafb7bd : 0xc8a479
  const trim = sand ? ivory : blue ? 0x6d7c89 : 0x743d2e
  const low = sand ? 86.11 : blue ? 86.99 : 89.44
  const porch: Recess = sand ? [6.66, 1.39, 0.4] : blue ? [6.51, 1.14, 2.18] : [1.03, 1.38, 2.21]
  const car: Recess = sand ? [2.91, 5.43, 0.94] : blue ? [2.99, 5.68, 0.76] : [4.53, 5.37, 1.12]
  if (blue) {
    const p = h.lot.p
    // The downhill rear roof drops below the main roof.
    const ledge: Point[] = [[-362.75, -381.87], p[2], p[3], [-355.15, -381.87]]
    const main = [ring[0], ring[1], ledge[0], ledge[3], ...ring.slice(4)]
    shellAt(h, ledge, h.lot.base - 2, 90.22, paint)
    ring = main
  }
  const w = front(h, ring, low, top, paint, paint, style === 'tan' ? [porch, car] : [car, porch])
  if (!h.near) return
  const back = rear(w, car)
  for (let j = 0; j < 2; j++) {
    const u = car[1] * (0.25 + 0.5 * j)
    roller(back, u, car[1] * 0.5 - 0.24, sand ? 0xd2bea2 : blue ? 0x606677 : 0xb99671, low - 0.19, 2, style !== 'tan')
  }
  const door = rear(w, porch)
  if (sand) {
    grille(door, door.len / 2, grade(door, 0.68), 1.29, 2.57, 0x63534d)
    for (let i = 0; i < 3; i++) {
      const arc = (k: number) =>
        door.pt(
          0.285 + i * 0.408 + 0.182 * Math.cos((k * Math.PI) / 12),
          86.006 + 0.21 * Math.sin((k * Math.PI) / 12),
          0.233,
        )
      for (let j = 0; j < 12; j++) h.b.rod(0x8c8072, arc(j), arc(j + 1), 0.029)
    }
    lamp(w, 7.54, 85.31)
    pots(w, 5.79, 0x783528)
  } else if (blue) {
    glazed(door, 0.57, grade(door, 0.57), 1, 0x443e36)
    w.ledge(trim, w.len / 2, top - 0.13, w.len + 0.08, 0.26, 0.61, 0.22)
  } else {
    const y = landing(h, w, porch, 0.52, 0x967861)
    glazed(door, 0.69, y, 1.04, 0x503932)
    for (const u of [0.29, 7.21]) pots(w, u, 0x823f29)
    w.ledge(trim, w.len / 2, top - 0.074, w.len + 0.12, 0.148, 0.28, 0.12)
  }
  for (const x of [w.len * 0.247, w.len * 0.748]) {
    for (let i = 0; i < 2; i++) {
      const y = low + 0.91 + i * (top - low) * 0.5
      const wide = blue ? 2.66 : 2.46,
        height = sand ? 1.34 : 1.68
      if (!sand) w.face('flat', trim, x - wide / 2 - 0.17, y - 0.17, wide + 0.34, height + 0.36, 0.019)
      light(w, x, y, wide, height, ivory, 1, 0.995)
      for (const sign of [-1, 1]) w.ledge(ivory, x + sign * 0.254 * wide, y + height / 2, 0.059, height, 0.064, 0.073)
      if (blue && i === 0 && x < w.len / 2) w.ledge(ivory, x, y + 0.84, wide, 0.047, 0.063, 0.065)
    }
  }
}
function roofDeck(h: House) {
  const p = h.lot.p,
    paint = 0x555359,
    trim = 0xd7d4cb
  const ring = footprint(h, 6, 7)
  const cars: Recess = [6.11, 5.38, 0.89]
  const w = front(h, ring, 90.84, 96.91, paint, 0x654340, [cars])
  // A narrow barred opening leads into the side gap on Jackson.
  const alley = panel(w, -1.27, 0, -1.85)
  const foot = grade(alley, 0.63)
  h.parts.push(volume(alley, 0.64, 0, 1.28, 0.11, foot - 0.15, foot + 1.51))
  const q = point(w, 3.25, 0)
  shellAt(h, [p[6], q, [-383.05, -389.23], [-380.89, -389.2], p[4], p[5]], 96.91, 99.82, paint)
  shellAt(h, [[-380.9, -389.21], [-388.98, -389.32], p[0], p[1], p[2], p[3]], 96.91, 102.92, paint)
  shellAt(h, [[-378.51, -384.06], [-389, -384.03], p[0], p[1]], 102.92, 104.09, paint)
  if (!h.near) return
  bars(alley, 0.64, foot, 1.23, 1.49, 0x62574f)
  const left = panel(w, 0.02, 3.31, 0.043)
  roller(left, 1.72, 2.54, paint, 90.14, 1, false)
  const garage = rear(w, cars)
  roller(garage, garage.len * 0.5, garage.len - 0.17, 0x51484a, 90.39, 1, false)
  for (const u of [3.38, 8.84]) w.ledge(trim, u, 89.03, 0.136, 3.61, 0.145, 0.081)
  for (const y of [90.47, 90.82]) w.ledge(trim, 6.12, y, 5.64, 0.119, 0.18, 0.078)
  for (let i = 0; i < 3; i++) light(w, 1.65, 91.44 + 3.09 * i, 2.67, 1.45, trim, 3, 0.95)
  for (let i = 0; i < 2; i++) light(w, 6.6, 91.79 + i * 2.93, 2.69, i ? 1.44 : 0.99, trim, 3, 0.95)
  w.ledge(trim, 6.17, 96.85, 5.91, 0.28, 0.48, 0.18)
  railing(w, 6.17, 96.98, 5.89, 0.165, iron)
  const side = new Wall(h.b, ...p[5], ...p[6])
  escape(side, 1.73, 91.07, 3.03, 2.68, 3, iron)
}
function cedar(h: House) {
  const p = h.lot.p
  const ring: Point[] = [[-363.39, -395.7], p[12], ...p.slice(0, 6)]
  const base = 88.47,
    top = 97.52,
    wood = 0x865840
  const porch: Recess = [5.78, 2.17, 1.83]
  const w = front(h, ring, base, top, 0x998574, 0x974e38, [porch])
  for (const u of [1.55, 5.58]) {
    const fs = bay(
      w,
      [
        [u - 1.44, -0.025],
        [u - 1.44, 0.96],
        [u + 1.44, 0.96],
        [u + 1.44, -0.025],
      ],
      base,
      97.6,
      wood,
      h.parts,
    )
    if (!h.near) continue
    const f = fs[1],
      x = f.len / 2
    for (let i = 0; i < 47; i++) f.ledge(0x744b37, x, base + 0.08 + i * 0.192, f.len, 0.023, 0.028, 0.016)
    for (let j = 0; j < 3; j++) {
      const y = base + 0.39 + 3.05 * j
      light(f, x, y, 1.97, 2.03, iron, 2, 0.93)
      for (const d of [-1.11, 1.11]) f.ledge(iron, x + d, y + 1.14, 0.092, 3.01, 0.116, 0.071)
      if (!j) railing(f, x, y + 0.06, 2.14, 0.21, iron)
    }
    f.ledge(iron, x, 97.51, 2.94, 0.15, 0.23, 0.091)
  }
  if (!h.near) return
  brick(w, 0, 4.65, 84.41, base)
  brick(w, 6.91, 0.61, 84.41, base)
  roller(w, 2.32, 4.04, 0xe3d4bc, 87.93, 3)
  const y = landing(h, w, porch, 0.34, 0xa27966)
  const back = rear(w, porch)
  brick(back, 0, back.len, y - 0.55, base)
  const returnLeft = new Wall(h.b, ...point(w, 4.695, 0), ...point(w, 4.695, -1.83))
  brick(returnLeft, 0, returnLeft.len, y - 0.55, base)
  glazed(back, 1.51, y, 1.01, 0x4b3830)
  for (let i = 0; i < 6; i++) back.ledge(0x61534b, 1.51, y + 0.16 + i * 0.262, 1.02, 0.041, 0.046, 0.119)
  lamp(w, 4.57, 87.36)
}
function twinArches(h: House, tile: boolean) {
  const ring = tile ? footprint(h, 13, 5) : footprint(h, 0, 4)
  const wall = tile ? 0xd0b993 : 0xdfcbb1,
    trim = tile ? 0xe7d7bc : 0x77382e
  const paint = tile ? 0xa3402f : 0x6c4135
  const gate: Recess = tile ? [2.07, 2.15, 1.92] : [5.47, 2.31, 0.57]
  const ceiling = tile ? 87.49 : 86.04
  const w = front(h, ring, ceiling, tile ? 94.03 : 92.76, wall, paint, [gate])
  const middle = tile ? 87.49 : 86.39
  for (const u of [1.97, 5.72]) {
    const bottom = tile && u > 4 ? 84.83 : middle
    const count = tile && u > 4 ? 3 : 2
    const top = tile ? 93.38 : 93.18
    const span = tile ? 3.47 : 3.53
    const profile: Point[] = tile
      ? [
          [u - span * 0.5, -0.03],
          [u - 1.02, 1.09],
          [u + 1.02, 1.09],
          [u + span * 0.5, -0.03],
        ]
      : [
          [u - span * 0.5, -0.03],
          [u, 1.02],
          [u + span * 0.5, -0.03],
        ]
    const faces = bay(w, profile, bottom, top, wall, h.parts)
    if (!h.near) continue
    for (const f of faces) {
      for (let i = 0; i < count; i++) {
        const step = (top - bottom) / count,
          y = bottom + step * i
        light(f, f.len / 2, y + 0.38, f.len - 0.34, step - 0.73, trim, 1, tile ? 0.76 : 0.54)
        if (tile) {
          strip(f, f.len / 2, y + 0.06, f.len, wall)
          strip(f, f.len / 2, y + step - 0.16, f.len, trim)
        }
      }
      if (tile) {
        const a = f.pt(0, top + 0.1, 0.16),
          b = f.pt(f.len, top + 0.1, 0.16)
        f.b.triangle('flat', 0x984636, a, b, w.pt(u, 94.28, 0.06))
        for (let k = 0; k < 10; k++)
          f.b.rod(0x9d4930, f.pt((f.len * k) / 10, top + 0.09, 0.16), w.pt(u, 94.28, 0.06), 0.091)
      } else strip(f, f.len / 2, bottom + 0.02, f.len, wall)
    }
    if (tile) for (let i = -2; i <= 2; i++) w.ledge(cream, u + i * 0.61, bottom - 0.11, 0.133, 0.22, 1.04, 0.51)
  }
  const small = tile
    ? []
    : bay(
        w,
        [
          [0.39, -0.02],
          [1.12, 0.69],
          [2.73, 0.69],
          [3.48, -0.02],
        ],
        82.58,
        86.31,
        wall,
        h.parts,
      )
  if (!h.near) return
  const y = landing(h, w, gate, tile ? 0.91 : 0.23, 0x78524a)
  const back = rear(w, gate)
  const spring = tile ? 85.67 : 84.43
  portal(w, gate[0], gate[1], spring, 0.99, ceiling, paint, paint)
  grille(back, back.len / 2, y, back.len - 0.13, spring - y + 0.81, 0x615a59)
  for (const dx of [-0.36, 0.36])
    for (const dh of [1.16, 1.71]) {
      const arc = (k: number) =>
        back.pt(
          back.len / 2 + dx + 0.23 * Math.cos((Math.PI * k) / 7),
          y + dh + 0.23 * Math.sin((Math.PI * k) / 7),
          0.223,
        )
      for (let i = 0; i < 14; i++) h.b.rod(0x776e61, arc(i), arc(i + 1), 0.023)
    }
  back.ledge(brass, back.len / 2 - 0.33, y + 1.1, 0.18, 0.125, 0.056, 0.24)
  if (tile) {
    roller(w, 5.66, 2.99, 0xcbb999, 84.53, 4)
    light(w, 0.62, 85.31, 0.59, 1.51, cream)
  } else {
    brick(w, 0, 4.26, 79.75, ceiling)
    brick(w, 6.68, 0.93, 79.75, ceiling)
    for (const f of small) light(f, f.len * 0.5, 83.39, f.len - 0.16, 2.03, trim, 1, 0.74)
    roller(w, 2.38, 2.38, ivory, 82.51, 4)
    entry(w, 0.56, 80.31, 0.78, ivory, true)
    light(w, 7.15, 83.51, 0.7, 1.76, trim)
  }
}
// Jackson corner and the companion building across the gated staircase.
// Their window groups share corbels and a sloping eave with small brackets.
function cornice(w: Wall, top: number, trim: number) {
  strip(w, w.len / 2, top - 0.29, w.len + 0.12, trim, 0.56)
  w.ledge(trim, w.len / 2, top - 0.052, w.len + 0.29, 0.115, 0.85, 0.31)
  const count = Math.floor(w.len / 0.32)
  for (let i = 0; i < count; i++) w.ledge(trim, ((i + 0.5) * w.len) / count, top - 0.29, 0.096, 0.15, 0.48, 0.22)
}
function insetBay(h: House, w: Wall, u: number, low: number, top: number, count: number, paint: number, trim: number) {
  const faces = bay(
    w,
    [
      [u - 1.34, -0.024],
      [u - 0.77, 0.71],
      [u + 0.77, 0.71],
      [u + 1.34, -0.024],
    ],
    low,
    top,
    paint,
    h.parts,
  )
  if (!h.near) return
  const pitch = (top - low) / count
  for (const f of faces) {
    const wide = f.len > 1
    for (let i = 0; i < count; i++) {
      const y = low + i * pitch
      light(f, f.len / 2, y + 0.34, f.len - 0.175, pitch - 0.68, trim, 1, 0.742)
      if (wide)
        for (let j = -1; j <= 1; j++)
          f.ledge(trim, f.len / 2 + 0.34 * j, y + 0.84 * pitch, 0.043, pitch * 0.21, 0.063, 0.075)
      strip(f, f.len / 2, y + 0.01, f.len, paint)
    }
    strip(f, f.len / 2, top - 0.116, f.len, trim)
  }
  for (let i = -1; i <= 1; i++) {
    w.ledge(trim, u + i * 0.81, low - 0.15, 0.202, 0.36, 0.79, 0.34)
    h.b.rod(trim, w.pt(u + i * 0.81, low - 0.64, 0.021), w.pt(u + i * 0.81, low - 0.195, 0.63), 0.141)
  }
}
function gateStair(h: House, w: Wall) {
  // The red gate crosses the shared approach between separate footprints.
  const x = w.len + 2.32
  const g = panel(w, x - 2.28, x + 2.28, 0)
  const floor = grade(g, 2.28)
  const gate = volume(g, 2.28, 0.015, 4.58, 0.126, floor - 0.36, floor + 1.67)
  h.parts.push(gate)
  for (const end of [0.55, 4.01]) {
    const cheek = volume(g, end, -2.56, 1.07, 5.36, floor - 1, floor + 1.72)
    shellAt(h, cheek.p, cheek.base, cheek.top, 0xb99c7c)
  }
  if (!h.near) return
  const red = 0xa8383d
  bars(g, 2.28, floor + 0.056, 2.38, 1.58, red)
  for (const r of [0.36, 0.67, 1.02])
    for (let k = 0; k < 26; k++) {
      const p = (i: number) =>
        g.pt(2.28 + r * Math.cos((i * Math.PI) / 13), floor + 0.96 + r * Math.sin((i * Math.PI) / 13), 0.22)
      h.b.rod(red, p(k), p(k + 1), 0.041)
    }
  for (const end of [0.55, 4.01]) {
    g.ledge(0x857364, end, floor + 1.75, 1.09, 0.133, 5.44, -2.56)
    g.ledge(0xb76851, end, floor + 2.05, 0.71, 0.46, 0.61, -0.39)
    h.b.solid('crown', 0x526737, ...g.pt(end, floor + 2.58, -0.41), 0.92, 0.86, 0.93)
  }
  portalSteps(panel(g, 1.11, 3.45, -3.64), floor + 1.63, 3.34, true, undefined, [0.065, 2.28], 0x9e6c59, floor - 0.09)
}
function jacksonCorner(h: House, annex: boolean) {
  const p = h.lot.p,
    paint = 0xc5ad93,
    trim = 0x837061
  const ring = annex ? p : [p[5], p[12], p[18], ...p.slice(0, 5)]
  const side = new Wall(h.b, ...ring[0], ...ring[1])
  const base = annex ? 80.32 : 80.23
  shellAt(h, ring, h.lot.base - 1.5, annex ? 91.87 : 91.8, paint)
  for (const u of [2.03, side.len - 2.09]) {
    insetBay(h, side, u, 83.77, 90.9, 2, paint, trim)
    if (!h.near) continue
    light(side, u, 80.73, 2.32, 1.97, trim, 3, 0.73)
  }
  if (annex) gateStair(h, side)
  else {
    const j = new Wall(h.b, ...ring[1], ...ring[2])
    for (const [u, low, count] of [
      [2.06, 80.51, 3],
      [5.55, 83.77, 2],
      [21.34, 84.97, 2],
      [24.8, 82.18, 3],
    ])
      insetBay(h, j, u, low, 90.98, count, paint, trim)
    if (h.near) {
      cornice(j, 91.8, trim)
      for (const u of [8.41, 10.98, 13.48, 16.05, 18.6]) {
        for (let i = 0; i < 3; i++) light(j, u, 80.86 + i * 3.49, 1.25, 1.91, trim)
        if (u < 9 || u > 18) for (let i = 0; i < 3; i++) bars(j, u, 80.04 + i * 3.49, 0.41, 0.59, 0x6e6459)
      }
      for (const u of [5.49, 9.04, 15.14]) {
        light(j, u, 78.02, 1.05, 1.72, trim)
        bars(j, u, 78.04, 1.01, 1.7)
      }
      entry(j, 12.08, grade(j, 12.08), 1.17, 0x4c4039, true)
      for (const u of [21.48, 24.63]) {
        roller(j, u, 2.78, 0xaa9887, 81.83, 2, false)
        j.ledge(trim, u, 81.95, 3.05, 0.14, 0.23, 0.124)
        for (const dx of [-1.44, 1.44]) j.ledge(trim, u + dx, 80.55, 0.135, 2.94, 0.151, 0.078)
      }
      escape(j, 23.09, 83.56, 3.53, 3.04, 2, 0x96908a)
      light(j, 5.45, 81.14, 1.48, 1.94, trim)
      light(j, 21.35, 82.34, 1.93, 1.96, trim)
    }
  }
  if (!h.near) return
  cornice(side, annex ? 91.87 : 91.8, trim)
  escape(side, side.len / 2, 83.68, 3.52, 2.83, 2, 0x8a7c69)
  const garage = annex ? 4.19 : 1.92
  roller(side, garage, 2.61, annex ? 0xb7aea4 : 0xd3d0c7, base - 0.24, 1, false)
  if (annex) entry(side, 2.02, grade(side, 2.02), 0.91, 0x3a312b, true)
  // Alley windows rise above the gated stair on the Jackson side.
  const court = annex ? new Wall(h.b, ...p[1], ...p[2]) : new Wall(h.b, ...p[4], ...p[5])
  for (const u of [2.16, 5.15, 8.13]) for (let i = 0; i < 3; i++) light(court, u, 80.94 + i * 3.33, 1.05, 1.71, trim)
  const garden = annex ? 6.6 : 6.15
  side.ledge(0x7d6858, garden, grade(side, garden) + 0.19, 2.01, 0.65, 0.61, 0.27)
  for (const sign of [-1, 0, 1])
    h.b.solid('crown', 0x3b5425, ...side.pt(garden + 0.61 * sign, grade(side, garden) + 0.73, 0.33), 1, 0.78, 0.84)
}
// A pair of curved bays rise over the wood vestibule. The center band
// of windows is carried on a shallow beam at the top floor only.
function terracotta(h: House) {
  const porch: Recess = [10.18, 3.62, 0.94]
  const paint = 0xcb926a,
    trim = 0x944c39
  const w = front(h, footprint(h, 0, 7), 80.44, 87.16, paint, paint, [porch])
  const pane = (f: Wall, u: number, y: number, width: number, n: number) => {
    f.face('flat', trim, u - width / 2 - 0.068, y - 0.072, width + 0.137, 2.13, 0.024)
    light(f, u, y, width, 1.99, ivory, n, 0.69)
    for (const r of [0.56, 1.04]) f.ledge(ivory, u, y + r, width, 0.029, 0.036, 0.068)
  }
  for (const u of [5.08, 15.46]) {
    const profile: Point[] = []
    for (let i = 0; i <= 5; i++)
      profile.push([u - 1.7 * Math.cos((Math.PI * i) / 5), 0.98 * Math.sin((Math.PI * i) / 5) - 0.035])
    const fs = bay(w, profile, 80.54, 87.34, paint, h.parts)
    if (!h.near) continue
    for (const f of fs) {
      for (let j = 0; j < 2; j++) pane(f, f.len / 2, 80.87 + j * 3.47, f.len - 0.124, 1)
      strip(f, f.len / 2, 87.16, f.len, trim, 0.3)
      strip(f, f.len / 2, 80.52, f.len, cream)
    }
  }
  const middle = bay(
    w,
    [
      [7.28, -0.02],
      [7.28, 0.5],
      [13.08, 0.5],
      [13.08, -0.02],
    ],
    84.07,
    87.29,
    paint,
    h.parts,
  )[1]
  if (!h.near) return
  for (const [u, r] of [
    [0, 8.34],
    [12.01, w.len],
  ])
    courses(panel(w, u, r, 0), 77.14, 3.32, 0xe3b998, 0.242)
  courses(w, 80.46, 6.64, 0xe3b998, 0.242)
  for (const x of [7.76, 9.39, 10.96, 12.57]) {
    pane(w, x, 80.97, 1.05, 2)
    pane(middle, x - 7.26, 84.69, 1.34, 2)
  }
  strip(middle, middle.len * 0.5, 84.14, middle.len, trim)
  for (const x of [1.74, 2.96, 17.72, 19.06]) for (const y of [80.97, 84.52]) pane(w, x, y, 1.08, 2)
  for (const x of [1.99, 18.7]) escapeStair(w, x, 80.48, 3.64, 0x97664c)
  roller(w, 1.73, 2.4, 0x9c7058, 80.41, 2)
  for (const x of [4.36, 6.77, 13.72, 16.33]) {
    light(w, x, 78.76, 1.34, 1.36, ivory, 2, 0.61)
    w.ledge(trim, x, 78.72, 1.55, 0.087, 0.195, 0.089)
  }
  entry(w, 18.97, grade(w, 18.97), 1.09, 0x77513d)
  const back = rear(w, porch),
    floor = grade(back, 1.81)
  courses(back, floor - 0.46, 80.9 - floor, 0xca8158, 0.19)
  for (const x of [1.09, 2.53]) light(back, x, floor + 0.77, 0.39, 1.21, 0x853d22)
  glazed(back, 1.81, floor, 0.97, 0x70432c)
  for (const x of [0.21, 3.41]) lamp(back, x, 80.11)
}
function radialPanels(w: Wall, x: number, y: number, r: number, paint: number) {
  for (const q of [0.33, 0.67, 0.98]) {
    const p = (i: number) =>
      w.pt(x + r * q * Math.cos((Math.PI * i) / 18), y + r * q * Math.sin((Math.PI * i) / 18), 0.188)
    for (let i = 0; i < 18; i++) w.b.rod(paint, p(i), p(i + 1), 0.032)
  }
  for (let j = 1; j < 8; j++)
    w.b.rod(
      paint,
      w.pt(x, y, 0.186),
      w.pt(x + r * Math.cos((j * Math.PI) / 8), y + r * Math.sin((j * Math.PI) / 8), 0.186),
      0.035,
    )
}
function ochre(h: House) {
  const p = h.lot.p
  const ring = footprint(h, 0, 5)
  const stairs: Recess = [6.49, 3.54, 2.38]
  const paint = 0xe1ae59,
    stone = 0xb89264,
    trim = 0xe8d4ad
  const w = front(h, ring, 83.04, 93.78, paint, stone, [stairs])
  // The rear wings climb the hill independently of the Taylor cornice.
  shellAt(h, [[-311.5, -341.63], [-311.5, -354.5], ...p.slice(6)], 93.78, 96.11, paint)
  shellAt(h, [[-320.3, -344.43], [-320.3, -352.95], ...p.slice(8, 19)], 96.11, 99.38, paint)
  shellAt(
    h,
    [
      [-323.2, -344.41],
      [-323.2, -352.94],
      ...p.slice(8, 10),
      [-333.73, -354.79],
      [-333.74, -350.75],
      ...p.slice(12, 19),
    ],
    99.38,
    100.51,
    paint,
  )
  for (const u of [2.27, 10.81]) {
    const fs = bay(
      w,
      [
        [u - 1.66, -0.033],
        [u - 1.01, 1.19],
        [u + 1.01, 1.19],
        [u + 1.66, -0.033],
      ],
      83.01,
      93.51,
      trim,
      h.parts,
    )
    if (!h.near) continue
    for (const f of fs) {
      for (let i = 0; i < 3; i++) {
        const y = 83.53 + i * 3.42
        light(f, f.len / 2, y, f.len - 0.23, 2.31, 0x866a46, 1, 0.85)
        strip(f, f.len / 2, y - 0.16, f.len, cream)
        if (i > 0) {
          f.face('flat', stone, 0.14, y - 0.92, f.len - 0.28, 0.55, 0.014)
          f.b.solid('ball', cream, ...f.pt(f.len / 2, y - 0.65, 0.093), 0.332, 0.357, 0.134)
          for (const sign of [-1, 1])
            f.b.rod(
              cream,
              f.pt(f.len / 2, y - 0.77, 0.117),
              f.pt(f.len / 2 + sign * (f.len / 2 - 0.23), y - 0.54, 0.117),
              0.059,
            )
        }
      }
      strip(f, f.len / 2, 83.05, f.len, 0x544c4f, 0.29)
      cornice(f, 93.55, cream)
    }
  }
  if (!h.near) return
  for (const [x, s] of [
    [0, 4.69],
    [8.3, w.len - 8.3],
  ])
    courses(panel(w, x, x + s, 0), 77.86, 5.03, 0xe2b475, 0.427)
  for (const u of [2.03, 11.14]) {
    arch(w, u, 78.24, 1.33, 2.39, 1.31, 0.029, stone, stone)
    roller(w, u, 2.51, 0xbd9d70, 80.59, 3, false)
    radialPanels(w, u, 80.63, 1.29, 0x806341)
    lamp(w, u, 82.27)
  }
  const y = landing(h, w, stairs, 0.77, 0xd1c3ae)
  const door = rear(w, stairs)
  glazed(door, door.len / 2, y, 2.64, 0x6a432b, 2)
  light(door, door.len / 2, y + 2.33, 2.66, 0.59, 0x65482b, 3, 0.83)
  portal(w, stairs[0], stairs[1], 80.92, 1.33, 83.04, stone, stone)
  for (const x of [0.45, 4.07, 8.94, 12.72]) pots(w, x, 0x8d634b)
  for (const x of [5.38, 7.62]) for (let i = 0; i < 3; i++) light(w, x, 83.44 + i * 3.4, 1.85, 2.32, 0xa98147, 2, 0.79)
  escape(w, 6.51, 83.27, 3.4, 6.15, 3, stone)
  strip(w, w.len / 2, 82.83, w.len, 0x5f5350, 0.35)
  cornice(w, 93.82, trim)
}
// Two shallow gated arches flank a pair of garage openings. A balcony is
// cut back from the right tower rather than painted over the stucco wall.
function whiteCourt(h: House) {
  const p = h.lot.p
  const paint = 0xe7ddc7
  const openings: Recess[] = [
    [1.23, 1.57, 0.56],
    [3.91, 2.65, 0.51],
    [6.81, 2.66, 1.37],
    [9.59, 1.65, 0.5],
  ]
  const w = front(h, p, 83.7, 84.21, paint, paint, openings)
  shellAt(
    h,
    [p[0], [-304.7, -330.93], [-305.86, -330.93], [-305.87, -338.03], [-304.72, -338.03], ...p.slice(1)],
    84.21,
    85.91,
    paint,
  )
  shellAt(h, [[-307.11, -330.5], [-307.12, -341.54], ...p.slice(2)], 85.91, 89.32, paint)
  shellAt(h, p.slice(3, 21), 89.32, 95.56, paint)
  shellAt(h, [p[6], ...p.slice(7, 18), [-323.38, -332.13]], 95.56, 99.03, paint)
  const tower = volume(w, 9.27, -1.44, 3.29, 2.94, 85.91, 89.32)
  shellAt(h, tower.p, tower.base, tower.top, paint)
  if (!h.near) return
  for (const [i, s] of openings.entries()) {
    const [x, span] = s
    const f = rear(w, s),
      u = f.len / 2,
      y = grade(f, u)
    const outer = i === 0 || i === 3
    const spring = outer ? 81.54 : 81.56
    portal(w, x, span, spring, outer ? 0.88 : 1.03, 83.7, paint, paint)
    if (outer) {
      grille(f, u, y, span - 0.08, 2.42)
      for (const j of [0.31, 1.71]) f.ledge(0x827465, u, y + j, span - 0.13, 0.054, 0.057, 0.211)
    } else {
      arch(f, u, y - 0.22, span / 2 - 0.06, spring - y + 0.22, 0.94, 0.011, paint, 0x585551)
      if (i === 1) roller(f, u, span - 0.12, 0xd0b997, spring - 0.07, 3, false)
      else f.face('flat', 0x312f30, 0, y - 0.39, span, spring - y + 0.39, 0.04)
      f.ledge(cream, u, spring + 0.36, 0.176, 0.78, 0.12, 0.08)
    }
  }
  for (const x of [2.24, 8.42]) lamp(w, x, 81.86)
  // Two covered galleries step back from the front parapet.
  for (let i = 0; i < 2; i++) {
    const y = 83.67 + 2.55 * i
    const f = i ? panel(w, 0.04, 7.62, -2.4) : panel(w, 0.4, 7.53, -1.16)
    f.face('flat', 0x594c40, 0, y, f.len, 1.85, 0.019)
    for (const x of [1.43, 5.66]) light(f, x, y + 0.26, 1.51, 1.4, 0x917e68, 2)
    f.ledge(paint, f.len / 2, y + 0.18, f.len, 0.78, 0.18, i ? 0.14 : 1.25)
    f.ledge(paint, f.len / 2, y + 1.91, f.len, 0.22, i ? 1.17 : 1.89, i ? 0.54 : 0.93)
    strip(f, f.len / 2, y + 2.02, f.len, cream, i ? 0.95 : 1.82)
  }
  for (const y of [83.72, 86.41]) light(w, 9.2, y, 1.54, 1.46, ivory, 2, 0.946)
  arch(w, 9.2, 87.99, 0.83, 0.035, 0.68, 0.034, paint, 0xccbda4)
}
// The two elevations of the peach corner share arcaded balconies. Above
// the Washington entrance the roof climbs another storey up the slope.
function loggia(h: House, w: Wall, u: number, width: number, bottom: number, pitch: number, count: number) {
  const paint = 0xedca9f,
    trim = 0xf3daae
  const l = u - width / 2,
    r = u + width / 2
  const face = panel(w, l, r, 0.97)
  const piece = volume(w, u, 0.44, width, 0.99, bottom - 0.11, bottom + 0.04)
  shellAt(h, piece.p, piece.base, piece.top, trim)
  if (!h.near) return
  for (let i = 0; i <= 2; i++) {
    const floor = bottom + pitch * i
    const bays = i === 2 ? 1 : count
    const span = width / bays
    for (let j = 0; j < bays; j++) {
      const x = (j + 0.5) * span
      light(w, l + x, floor + 0.27, span * 0.77, i === 2 ? 1.16 : 2.16, 0x735644, i === 2 ? count : 1)
      const height = i === 2 ? 1.46 : 2.16
      const rise = i === 2 ? 0.14 : 0.43
      const spring = floor + height
      const f = panel(face, x - span / 2, x + span / 2, 0)
      // Each arch starts above the balcony floor.
      for (let k = 0; k < 10; k++) {
        const v = (n: number) =>
          f.pt(
            span * 0.5 + (span * 0.5 - 0.085) * Math.cos((n * Math.PI) / 10),
            spring + rise * Math.sin((n * Math.PI) / 10),
            0,
          )
        const a = v(k),
          b = v(k + 1)
        f.b.quad('flat', paint, b, a, [a[0], spring + rise + 0.09, a[2]], [b[0], spring + rise + 0.09, b[2]])
        f.b.rod(trim, a, b, 0.066)
      }
      for (const x of [0.043, f.len - 0.043]) f.ledge(paint, x, spring - 0.5 * height, 0.111, height + 0.17, 0.23, 0)
    }
    face.ledge(trim, width / 2, floor, width + 0.17, 0.15, 1.09, -0.426)
    face.ledge(paint, width / 2, floor + 0.38, width, 0.76, 0.175, 0)
    for (let j = 0; j < count; j++) {
      const x = (width * (j + 0.5)) / count
      face.ledge(0xc39670, x, floor + 0.43, width / count - 0.16, 0.42, 0.079, 0.081)
      face.ledge(trim, x, floor + 0.43, width / count - 0.27, 0.307, 0.08, 0.13)
      face.b.solid('ball', paint, ...face.pt(x, floor + 0.43, 0.192), 0.26, 0.26, 0.12)
    }
    strip(face, width / 2, floor + 0.72, width + 0.23, trim, 0.24)
  }
  for (let i = 0; i <= count; i++) {
    const x = l + (width * i) / count
    h.b.rod(trim, w.pt(x, bottom - 0.71, 0.027), w.pt(x, bottom - 0.08, 0.89), 0.166)
  }
}
function blackGarage(w: Wall, x: number, y: number, width: number, header: number) {
  roller(w, x, width, 0x37373b, y, 1, false)
  light(w, x, y + 0.08, width, header, iron, 4, 0.89)
  for (let i = 1; i < 4; i++) w.ledge(iron, x, y - 0.53 * i, width - 0.04, 0.045, 0.077, 0.091)
  w.ledge(0xb9b0a1, x, y - 1.14, 0.27, 0.059, 0.04, 0.134)
}
function peachCorner(h: House) {
  const p = h.lot.p,
    peach = 0xe8b98e,
    base = 0x915942
  const porch: Recess = [13.47, 2.37, 1.84]
  const west: Point[] = [p[15], p[16], ...p.slice(5, 15)]
  const w = front(h, west, 89.38, 98.51, peach, base, [porch])
  const east: Point[] = [p[17], p[18], p[25], ...p.slice(0, 5)]
  // Close the short seam between the two roof levels above the stair.
  east.push(p[5])
  const t = front(h, [p[18], ...east.slice(2), p[17]], 85.18, 95.02, peach, base)
  const e = new Wall(h.b, ...p[17], ...p[18])
  shellAt(h, [[-329.64, -319.89], [-320.11, -319.9], [-320.09, -329.94], p[10]], 98.51, 100.98, peach)
  const canopy = volume(w, -1.82, -1.73, 3.69, 3.23, 89.49, 89.84)
  shellAt(h, canopy.p, canopy.base, canopy.top, cream)
  loggia(h, w, 7.14, 4.36, 89.56, 3.16, 3)
  loggia(h, t, 6.29, 4.1, 85.46, 3.38, 3)
  loggia(h, t, 16.91, 3.36, 85.46, 3.38, 2)
  if (!h.near) return
  brick(t, 0, t.len, 79.05, 85.17)
  brick(e, 0, e.len, 79.14, 85.17)
  brick(w, 0, 12.24, 81.96, 89.37)
  brick(w, 14.69, w.len - 14.69, 81.96, 89.37)
  for (const u of [2.15, 5.39, 8.63, 13.41, 16.94]) blackGarage(t, u, 83.28, 2.53, u > 12 ? 1.38 : 0.92)
  arch(t, 11.05, 79.78, 0.47, 2.37, 0.52, 0.045, 0x633b2c, iron)
  entry(t, 11.05, grade(t, 11.05), 0.82, iron)
  for (const f of [t, e, w]) {
    cornice(f, f === w ? 98.54 : 95.09, cream)
    strip(f, f.len / 2, f === w ? 89.37 : 85.11, f.len, cream, 0.37)
  }
  for (let j = 0; j < 3; j++) {
    const y = 85.87 + j * 3.27
    for (const u of [2.02, 9.81, 12.89]) light(t, u, y, u === 9.81 ? 0.98 : 1.83, 1.73, cream, u === 9.81 ? 1 : 2)
    for (const [u, width] of [
      [1.51, 1.73],
      [4.23, 0.95],
      [6.6, 0.95],
      [9.01, 1.72],
    ])
      light(e, u, y, width, 1.74, cream, width < 1 ? 1 : 2)
    for (const [u, width] of [
      [3.21, 1.72],
      [11.29, 1.95],
      [14.51, 0.79],
    ])
      light(w, u, 89.94 + j * 3.04, width, 1.77, cream, width < 1 ? 1 : 2)
  }
  escape(t, 11.54, 85.44, 3.29, 5.49, 3, 0xc99368)
  for (const u of [3.34, 7.86]) blackGarage(w, u, 88.5, 2.99, 0.43)
  blackGarage(e, 1.93, 84.33, 2.53, 0.39)
  for (const u of [10.18, 15.82]) {
    light(w, u, 87.17, 0.64, 1.71, iron)
    bars(w, u, 87.18, 0.59, 1.6)
  }
  const y = landing(h, w, porch, 0.29, 0xa46c56)
  const back = rear(w, porch)
  back.face('flat', 0x563034, 0, y - 0.63, back.len, 4.93, 0.021)
  glazed(back, 1.18, y, 1.83, 0x583628, 2)
  portal(w, porch[0], porch[1], 86.22, 1.09, 89.38, base, base)
  light(back, 1.18, y + 2.39, 1.84, 0.74, 0x583628, 2, 0.89)
  const over = panel(w, 12.22, 14.68, 0.051)
  brick(over, 0, over.len, 87.38, 89.38)
  for (const u of [11.53, 15.37]) lamp(w, u, 87.59)
}
function coral(h: House) {
  const p = h.lot.p,
    paint = 0xa3a0a0,
    red = 0xa84536
  const openings: Recess[] = [
    [6.05, 2.91, 0.52],
    [9.45, 2.86, 0.89],
    [11.99, 1.49, 1.02],
  ]
  const w = front(h, footprint(h, 6, 8), 91.91, 100.49, paint, paint, openings)
  shellAt(h, [[-348.02, -315.1], [-335.79, -315.23], ...p.slice(10), ...p.slice(0, 6)], 100.49, 103.56, paint)
  shellAt(
    h,
    [
      [-347.87, -312.51],
      [-346.27, -312.51],
      [-346.27, -315.24],
      [-347.87, -315.24],
    ],
    100.49,
    103.48,
    paint,
  )
  for (let i = 0; i < 3; i++) {
    const low = 92.11 + i * 3.09
    const base = volume(w, 10.81, 0.61, 2.71, 1.28, low - 0.14, low + 0.03)
    shellAt(h, base.p, base.base, base.top, paint)
    if (!h.near) continue
    const c = i ? 0xbf624f : paint
    light(w, 10.81, low + 0.02, 2.04, 2.12, cream, 3, 0.72)
    w.ledge(c, 10.81, low + 0.34, 2.68, 0.72, 0.14, 1.14)
    railing(w, 10.81, low + 0.1, 2.76, 1.22, c)
    strip(w, 10.81, low + 0.89, 2.8, c, 0.31)
    for (const x of [9.99, 11.72]) h.b.rod(cream, w.pt(x, low - 0.84, 0), w.pt(x, low - 0.05, 1.2), 0.126)
  }
  if (!h.near) return
  w.ledge(red, 10.81, 100.84, 3.01, 0.21, 1.62, 0.72)
  for (const x of [1.58, 4.65, 7.88]) {
    for (let j = 0; j < 3; j++) light(w, x, 92.62 + j * 3.12, x === 4.65 ? 0.71 : 1.41, 1.52, cream, x === 4.65 ? 1 : 2)
  }
  escape(w, 6.66, 92.21, 3.07, 4.94, 3, 0x676769)
  entry(w, 1.62, grade(w, 1.62), 0.86, red)
  light(w, 3.16, 89.91, 0.93, 1.37, red)
  bars(w, 3.16, 89.91, 0.94, 1.35, red)
  for (const [i, r] of openings.entries()) {
    const f = rear(w, r),
      x = f.len / 2
    const y = grade(f, x)
    const spring = i === 0 ? 91 : i === 1 ? 90.5 : 90.17
    portal(w, r[0], r[1], spring, i === 2 ? 0.68 : 0.42, 91.91, paint, paint)
    if (i === 0) roller(f, x, f.len - 0.09, red, 90.93, 3)
    else if (i === 1) {
      f.face('flat', red, 0, y - 0.4, f.len, 90.82 - y, 0.04)
      for (let k = 0; k < 4; k++) f.ledge(0x453332, 0.41 + k * 0.654, y + 1.24, 0.126, 1.42, 0.045, 0.081)
      for (let k = 1; k < 4; k++) f.ledge(0x743d33, f.len * k * 0.25, y + 1.14, 0.039, 2.61, 0.042, 0.076)
    } else {
      const floor = landing(h, w, r, 0.34, 0x974a3a)
      grille(f, x, floor, f.len - 0.101, 2.59, 0x5d5553)
    }
  }
}
// A roofed arch sits between a pair of cream wings over the continuous
// brick base. Three roof levels remain distinct above the courtyard.
function courtyard(h: House) {
  const p = h.lot.p,
    paint = 0xddcfb8,
    trim = 0x725f54,
    base = 0x835442
  const port: Recess = [4.46, 3.21, 2.06]
  const west = front(
    h,
    [p[12], p[13], p[14], [-366.2, -321.77], [-366.13, -329.57], ...p.slice(1, 12)],
    101.53,
    112.13,
    paint,
    paint,
    [port],
  )
  const east = front(h, [p[16], p[17], [-348.28, -319.25], [-360.91, -319.35]], 96.64, 106.59, paint, base)
  const high: Point[] = [
    [-366.13, -329.57],
    [-366.2, -321.77],
    p[15],
    [-360.91, -319.35],
    [-348.28, -319.25],
    ...p.slice(18),
    p[0],
  ]
  shellAt(h, high, h.lot.base - 1, 109.21, paint)
  // The terrain rises across and behind these steps. Bring the landing
  // above the uphill edge and start the flight at the outer sill.
  const y = grade(west, port[0]) + 1.57
  const archway = panel(west, port[0] - 1.6, port[0] + 1.6, 0)
  for (const [f, low, top, centers] of [
    [west, 102.55, 112.13, [2.35, 6.31]],
    [east, 96.64, 106.59, [1.88, 10.04]],
  ] as const) {
    for (const x of centers) {
      insetBay(h, f, x, low + 3.58, low + 6.33, 1, paint, trim)
      if (!h.near) continue
      for (const z of [low + 0.68, low + 6.94]) {
        light(f, x, z, 2.61, 2.15, trim, 3, 0.86)
        for (const dx of [-1.07, 1.07])
          for (let k = 1; k < 5; k++) f.ledge(cream, x + dx, z + k * 0.41, 0.45, 0.031, 0.036, 0.079)
      }
    }
    if (!h.near) continue
    cornice(f, top, trim)
    strip(f, f.len / 2, low, f.len, cream)
  }
  const garden = new Wall(h.b, ...p[13], ...p[16])
  const boundary = volume(garden, garden.len / 2, -0.14, garden.len, 0.32, 91.3, 97.18)
  shellAt(h, boundary.p, boundary.base, boundary.top, base)
  if (!h.near) return
  for (const [x, width] of [
    [0, 2.85],
    [6.07, west.len - 6.07],
  ])
    brick(west, x, width, 94.51, 98.14)
  const f = panel(west, 0, west.len, 0.02)
  const floor = landing(h, f, port, 1.57, 0xa8755d, 0.27)
  const door = rear(f, port)
  door.face('flat', 0x633f34, 0, floor - 0.46, door.len, 3.59, 0.023)
  for (let j = 1; j <= 14; j++) door.ledge(0x784f3d, door.len / 2, floor + 0.151 * j, door.len, 0.029, 0.034, 0.037)
  door.ledge(brass, 1.6, floor + 1.31, 0.61, 0.133, 0.051, 0.083)
  portal(f, port[0], port[1], y + 1.96, 1.36, 101.53, paint, base)
  for (const x of [2.87, 6.06]) f.ledge(base, x, y + 0.66, 0.29, 2.69, 0.31, 0.16)
  for (let i = 0; i < 13; i++) {
    const t = (i * Math.PI) / 12
    f.ledge(base, 4.46 + 1.79 * Math.cos(t), y + 1.96 + 1.54 * Math.sin(t), 0.46, 0.391, 0.29, 0.139)
  }
  const a = archway.pt(-2.48, 100.42, 1.04),
    m = archway.pt(1.6, 102.4, 1.04),
    r = archway.pt(5.7, 100.42, 1.04)
  const b = archway.pt(1.6, 102.4, -0.06)
  // Leave the rakes open so the projecting roof frames the full brick arch.
  for (const [v, x] of [
    [a, -2.48],
    [r, 5.7],
  ] as const) {
    h.b.quad('flat', 0x9a523c, v, m, b, archway.pt(x, 100.42, -0.06))
    h.b.rod(0x99513c, v, m, 0.188)
    for (let j = 0; j < 9; j++)
      h.b.rod(
        0xad6141,
        archway.pt(x + ((1.6 - x) * j) / 9, 100.44 + (1.98 * j) / 9, 1.08),
        archway.pt(x + ((1.6 - x) * j) / 9, 100.44 + (1.98 * j) / 9, -0.03),
        0.156,
      )
  }
  for (const x of [2.57, 6.39]) arch(west, x, 100.55, 0.19, 1.09, 0.23, 0.034, cream, iron)
  brick(east, 0, east.len, 89.17, 96.56)
  for (let j = 0; j < 3; j++) {
    light(east, 5.69, 97.35 + 3.19 * j, 1.53, 1.92, trim, 2)
    light(east, 7.77, 97.49 + 3.19 * j, 0.58, 1.16, trim)
  }
  for (const start of [0.91, 9.14])
    for (let j = 0; j < 3; j++) arch(east, start + j * 0.97, 94.81, 0.32, 0.86, 0.36, 0.034, cream, iron)
  const center = 6.26
  east.b.solid('ball', cream, ...east.pt(center, 95.47, 0.066), 0.98, 0.98, 0.089, east.yaw)
  east.b.solid('ball', iron, ...east.pt(center, 95.47, 0.13), 0.82, 0.82, 0.067, east.yaw)
  const y2 = grade(east, center)
  grille(east, center, y2, 1.08, 2.13, cream)
  brick(garden, 0, garden.len, 91.3, 97.18)
  garden.face('flat', paint, 0, 97.14, garden.len, 1.68, 0.051)
  strip(garden, garden.len / 2, 98.84, garden.len, 0x8b5141, 0.34)
  for (const start of [0.78, garden.len - 1.71]) arch(garden, start, 97.19, 0.27, 0.57, 0.28, 0.089, cream, iron)
}
// Only the garden retaining wall and foliage can be seen from Washington.
// Roof steps behind the trees follow the independent 2023 returns.
function wooded(h: House) {
  const p = h.lot.p
  shellAt(h, p, h.lot.base - 2, 107.55, 0xb8a189)
  shellAt(h, [p[0], p[1], p[2], p[3], p[4], p[7], p[8]], 107.55, 109.66, 0xc4b59b)
  shellAt(h, [[-379.62, -352.99], p[1], p[2], p[3], p[4]], 109.66, 112.47, 0xc4b59b)
  shellAt(h, [[-382.08, -352.96], p[1], p[2], p[3], [-382.06, -345.07]], 112.47, 115.29, 0xc4b59b)
  const wall = new Wall(h.b, -390.88, -311.52, -376.65, -311.67)
  for (const [x, width, height] of [
    [2.37, 4.74, 106.2],
    [6.16, 2.84, 104.9],
    [10.89, 6.62, 102.94],
  ]) {
    const f = volume(wall, x, -0.23, width, 0.58, 95.03, height)
    shellAt(h, f.p, f.base, f.top, 0x8e8a77)
    if (!h.near) continue
    const w = panel(wall, x - width / 2, x + width / 2, 0.063)
    courses(w, 95.03, height - 95.03, 0xbaafa0, 0.369)
    for (let j = 0; j < 18; j++) {
      const start = 0.12 + 0.46 * (j % 2)
      for (let u = start; u < width; u += 0.919) w.ledge(0x796e5f, u, 99.18 + j * 0.369, 0.017, 0.367, 0.037, 0.02)
    }
  }
  if (!h.near) return
  for (const [x, z] of [
    [-383.58, -314.38],
    [-377.32, -315.54],
    [-389.51, -317.34],
  ]) {
    const y = h.b.at(x, z)
    h.b.post(0x766049, x, y - 0.29, z, 6.74, 0.37)
    for (let j = -2; j <= 2; j++)
      h.b.solid(
        'crown',
        j % 2 ? 0x536737 : 0x637748,
        x + j * 0.96,
        y + 7.53 - 0.36 * Math.abs(j),
        z + 0.82 * Math.sin(j),
        4.09,
        5.23,
        3.99,
        j,
      )
  }
  for (let j = 0; j < 8; j++) {
    const x = 6.02 + j * 1.03
    const y = grade(wall, x)
    h.b.solid('crown', j % 2 ? 0x3c562d : 0x466836, ...wall.pt(x, y + 2.86, -0.19), 2.61, 6.39, 1.46, j)
  }
}
type Site = [vertices: number, firstX: number, draw: (h: House) => void]
const sites = new Map<string, Site>([
  ['0030575', [8, -389.06, roofDeck]],
  ['0098195', [4, -370.9, (h) => flatPairs(h, 'tan')]],
  ['0022118', [13, -370.79, cedar]],
  ['0091713', [8, -354.97, (h) => flatPairs(h, 'blue')]],
  ['0099032', [8, -355.14, (h) => flatPairs(h, 'sand')]],
  ['0070035', [14, -340.29, (h) => twinArches(h, true)]],
  ['0064974', [11, -331.76, (h) => twinArches(h, false)]],
  ['0017720', [19, -331.55, (h) => jacksonCorner(h, false)]],
  ['0029671', [6, -304.92, (h) => jacksonCorner(h, true)]],
  ['0019034', [10, -304.19, terracotta]],
  ['0012443', [21, -304.72, ochre]],
  ['0010909', [23, -304.7, whiteCourt]],
  ['0007309', [26, -316.08, peachCorner]],
  ['0036293', [15, -340.91, coral]],
  ['0008485', [22, -348.3, courtyard]],
  ['0038663', [9, -372.7, wooded]],
])
export function taylorWest(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  const site = sites.get(lot.id)
  if (!site || lot.p.length !== site[0] || lot.p[0][0] !== site[1]) return
  const h: House = { b, lot, parts: [], near, access: near ? access : undefined }
  site[2](h)
  return recordProfile(lot, h.parts)
}
