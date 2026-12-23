// West side of Mason from Nob Hill Place down to Pine. The source rings trace
// projecting windows. Put the ground floor behind them and retain the back
// of each building, including the light wells. See docs/city-survey.md.
import { Batch, Wall, cell, roof, type Building, type Point } from './geometry'
import { arch, bay, ivory, iron, point, railing, shrub, type Part } from './houseDetails'
import { light, molding } from './hillDetails'
import type { Walker } from './physics'
import { recordProfile } from './surveyLevels'

type House = {
  vertices: number
  start: number
  end: number
  north: number
  south: number
  x: number
  roof: number
  paint: number
  style: 'garden' | 'black' | 'rose' | 'cream' | 'blue' | 'gold' | 'taupe' | 'shingle' | 'corner'
}

// Main roof returns from the 2023 USGS survey, excluding parapets and equipment.
const row: Record<string, House> = {
  '0058920': {
    vertices: 5,
    start: 0,
    end: 2,
    north: 34.52,
    south: 41.05,
    x: -157.76,
    roof: 94.24,
    paint: 0xc2af97,
    style: 'garden',
  },
  '0059157': {
    vertices: 8,
    start: 4,
    end: 7,
    north: 41.05,
    south: 47.81,
    x: -157.76,
    roof: 92.69,
    paint: 0xf2e9db,
    style: 'black',
  },
  '0097278': {
    vertices: 8,
    start: 4,
    end: 7,
    north: 47.81,
    south: 54.17,
    x: -157.76,
    roof: 91.19,
    paint: 0xae6265,
    style: 'rose',
  },
  '0085369': {
    vertices: 6,
    start: 2,
    end: 5,
    north: 54.17,
    south: 60.32,
    x: -157.76,
    roof: 89.74,
    paint: 0xebd4ae,
    style: 'cream',
  },
  '0068853': {
    vertices: 8,
    start: 6,
    end: 7,
    north: 60.32,
    south: 67.52,
    x: -157.63,
    roof: 87.13,
    paint: 0xc1cbd0,
    style: 'blue',
  },
  '0075274': {
    vertices: 14,
    start: 4,
    end: 9,
    north: 67.52,
    south: 74.4,
    x: -157.63,
    roof: 85.27,
    paint: 0xedbf73,
    style: 'gold',
  },
  '0108658': {
    vertices: 15,
    start: 6,
    end: 7,
    north: 74.4,
    south: 81.64,
    x: -157.53,
    roof: 83.53,
    paint: 0xab9383,
    style: 'taupe',
  },
  '0079037': {
    vertices: 17,
    start: 12,
    end: 16,
    north: 81.64,
    south: 88.34,
    x: -157.53,
    roof: 82.57,
    paint: 0xad9581,
    style: 'shingle',
  },
  '0040029': {
    vertices: 17,
    start: 14,
    end: 16,
    north: 88.34,
    south: 96.31,
    x: -157.53,
    roof: 80.69,
    paint: 0x798465,
    style: 'corner',
  },
}
const black = 0x262426,
  sand = 0xdac4a2
export function steps(w: Wall, world: Walker, u: number, span: number, n: number, paint: number) {
  const [x, z] = point(w, u, 0.23 * n)
  const start = w.b.at(x, z) + 0.16
  const rise = 0.155
  for (let i = 0; i < n; i++) {
    const y = start + (n - i) * rise
    const d = (i + 0.5) * 0.246
    w.ledge(paint, u, y - 0.62, span, 1.24, 0.25, d)
    w.ledge(0xc3b4a6, u, y - 0.017, span, 0.034, 0.044, d + 0.11)
    world.box(...w.pt(u, y - 0.62, d), span, 1.24, 0.246, w.yaw)
  }
  return start + n * rise
}

function door(w: Wall, u: number, y: number, width: number, h: number, color: number) {
  w.face('flat', color, u - width / 2, y - 0.1, width, h + 0.1, 0.081)
  w.face('glass', 0xabaaa5, u - width * 0.38, y + h * 0.4, width * 0.76, h * 0.49, 0.097, cell(53))
  w.ledge(0xc4ab76, u + width * 0.38, y + 0.97, 0.05, 0.22, 0.079, 0.132)
}

function gardenFront(w: Wall, world: Walker, h: House, parts: Part[]) {
  const { style, roof: top } = h
  const dark = style === 'black',
    end = style === 'garden',
    flowers = style === 'cream'
  const trim = dark ? black : sand
  const middle = w.len * 0.5
  const band = top - 9.35
  w.ledge(end ? 0x9b4b36 : ivory, middle, band - 2.7, w.len, 5.4, 0.093)
  const entry = 1.04
  if (!end) {
    const y = steps(w, world, entry, 1.51, 1, 0x928175)
    const spring = band - y - 0.85
    arch(w, entry, y - 0.13, 0.79, spring, 0.71, 0.075, ivory, 0x272222)
    door(w, entry, y, 1.24, Math.min(2.14, spring + 0.13), style === 'rose' ? 0x713b34 : black)
    w.ledge(0xc9ad7d, entry + 0.96, y + 1.36, 0.18, 0.33, 0.12, 0.09)
  }
  if (end) {
    w.face('brick', 0xe8b8a5, 0, band - 5.4, w.len, 5.39, 0.047, [0, 0, w.len / 1.95, 2.8])
    w.ledge(0xceaa61, w.len - 0.43, band - 1.03, 0.42, 0.56, 0.046, 0.087)
    w.ledge(iron, w.len - 0.09, band - 1.53, 0.16, 0.24, 0.09, 0.12)
  }
  const start = end ? 0.64 : 2.3,
    span = w.len - start - 0.5
  for (let i = 0; i < 3; i++)
    light(w, start + (span * (i + 0.5)) / 3, band - 2.23, span * 0.227, 1.87, end ? sand : ivory, 2, 0.06)
  if (end) {
    for (let i = 0; i < 3; i++) {
      const at = start + (span * (i + 0.5)) / 3
      for (let k = -3; k <= 3; k++) w.ledge(iron, at + k * 0.163, band - 1.32, 0.029, 1.89, 0.047, 0.27)
      for (const h of [0.55, 1.83, 2.08]) w.ledge(iron, at, band - h, 1.22, 0.04, 0.05, 0.28)
      if (i !== 2) {
        const u = at + span / 6
        w.b.post(ivory, ...w.pt(u, band - 2.37, 0.24), 2.11, 0.29)
        for (const h of [0.34, 2.31]) w.ledge(ivory, u, band - h, 0.39, 0.15, 0.44, 0.22)
      }
    }
  }
  const bed = span - 0.14
  const center = start + span / 2
  // Step the low wall with the street so the uphill half stays visible.
  const courses = 8
  for (let i = 0; i < courses; i++) {
    const width = bed / courses
    const u = center - bed / 2 + width * (i + 0.5)
    const [x, z] = point(w, u, 0.68)
    const y = w.b.at(x, z)
    const height = flowers && (i < 2 || i >= 6) ? 1.49 : 0.89
    w.ledge(end ? 0x9e4835 : 0x354527, u, y - 0.12, width + 0.01, 1.36, 1.15, 0.69)
    if (end) w.ledge(0xb16c53, u, y + 0.58, width + 0.03, 0.09, 1.22, 0.7)
    world.box(x, y - 0.06, z, width, 1.41, 1.15, w.yaw)
    for (let k = 0; k < 3; k++) {
      const v = 0.36 + k * 0.27
      w.b.solid(
        'crown',
        [0x354321, 0x4a5b2e, 0x3b4a26][k],
        ...w.pt(u, y + 0.44 + height * 0.36, v),
        width + 0.28,
        height,
        0.53,
        k * 2,
      )
      if (w.b.materials.leaves) w.face('leaves', 0x566739, u - 0.52, y + 0.24, 0.99, height + 0.26, v + 0.21)
    }
  }
  if (end) {
    // The side entrance is hidden. Model only the visible gate and garden.
    const gate = new Wall(w.b, -158.04, 34.58, -158.04, 31.28)
    const y = w.b.at(-158.04, 32.93) + 0.06
    const finish = 0x202a25
    const divide = 1.03
    for (const u of [0, divide, gate.len]) gate.ledge(finish, u, y + 1.32, 0.095, 2.71, 0.11)
    for (const [l, r, n] of [
      [0, divide, 8],
      [divide, gate.len, 15],
    ]) {
      const high = (u: number) => y + (l === 0 ? 2.51 : 2.19 + 0.29 * Math.sin((Math.PI * (u - l)) / (r - l)))
      const mid = (l + r) / 2
      for (const h of [0.11, 0.24]) gate.ledge(finish, mid, y + h, r - l, 0.049, 0.043)
      for (let i = 0; i < n; i++) {
        const u = l + ((i + 0.5) * (r - l)) / n,
          top = high(u)
        gate.ledge(finish, u, (y + top) / 2 + 0.12, 0.027, top - y + 0.03, 0.028)
        gate.ledge(finish, u, top + 0.083, 0.059, 0.062, 0.065)
        if (i % 2 === 0) gate.ledge(finish, u, top + 0.154, 0.038, 0.13, 0.037)
        for (const h of [0, -0.17]) {
          const a = l + (i * (r - l)) / n,
            b = l + ((i + 1) * (r - l)) / n
          w.b.rod(finish, gate.pt(a, high(a) + h, 0), gate.pt(b, high(b) + h, 0), 0.047, 'matte', 'box')
        }
      }
    }
    gate.ledge(0xa48256, divide - 0.14, y + 1.16, 0.135, 0.067, 0.1, 0.058)
    world.box(-158.04, y + 1.25, 32.93, 0.12, 2.7, gate.len)
    const trunk = gate.pt(0.47, y - 0.08, -1.24)
    w.b.post(0x62503c, ...trunk, 5.9, 0.25)
    for (let i = 0; i < 5; i++) {
      const x = trunk[0] + 0.6 * Math.cos(i * 2.4),
        z = trunk[2] + 0.69 * Math.sin(i * 2.4)
      w.b.rod(0x62503c, [trunk[0], y + 2.2 + i * 0.43, trunk[2]], [x, y + 3.61 + i * 0.67, z], 0.085)
      if (!w.b.materials.leaves)
        w.b.solid('crown', i % 2 ? 0x3b5328 : 0x496134, x, y + 4.16 + i * 0.7, z, 1.55, 2.35, 1.58)
      else {
        const branch = new Wall(w.b, x - 0.99, z - 0.83, x + 0.99, z + 0.83)
        branch.face('leaves', 0x6a7b46, 0, y + 2.61 + i * 0.69, 2.36, 2.67, 0)
      }
      if (w.b.materials.leaves) gate.face('leaves', 0x536634, -0.27 + i * 0.086, y + 2.75 + i * 0.66, 2.21, 2.58, -0.42)
    }
  }
  molding(w, band, trim)
  w.ledge(trim, middle, band + 1.55, w.len - 1.33, 3.09, 0.25, 0.076)
  for (let i = -1; i <= 1; i++) {
    const u = middle + (i * (w.len - 1.53)) / 3
    light(w, u, band + 0.41, (w.len - 1.53) * 0.269, 2.29, ivory, 3, 0.2)
    if (flowers) {
      w.ledge(iron, u, band + 0.57, 1.36, 0.42, 0.39, 0.41)
      w.ledge(0x374127, u, band + 0.83, 1.28, 0.17, 0.3, 0.4)
    }
  }
  const split = top - 6.06
  molding(w, split, trim, true)
  const centerBay = bay(
    w,
    [
      [middle - 1.68, -0.04],
      [middle - 0.78, 1.07],
      [middle + 0.78, 1.07],
      [middle + 1.68, -0.04],
    ],
    split,
    top + 0.27,
    sand,
    parts,
  )
  for (const face of centerBay) {
    molding(face, split, trim, true)
    molding(face, top - 3.03, sand)
    molding(face, top + 0.26, end ? black : sand)
    for (const y of [split + 0.47, top - 2.61])
      light(face, face.len / 2, y, face.len - 0.29, 2.08, ivory, dark || style === 'rose' ? 2 : 1)
  }
  if (!end) for (const y of [split + 0.47, top - 2.61]) light(w, w.len - 1.11, y, 0.92, 2.08, ivory, 2)
}

// Paired bays, basement openings and a succession of uphill entries.
function lowerFront(w: Wall, world: Walker, h: House, parts: Part[]) {
  const { style, paint, roof: top } = h
  const blue = style === 'blue',
    gold = style === 'gold',
    taupe = style === 'taupe'
  const shingle = style === 'shingle',
    corner = style === 'corner'
  const trim = gold ? sand : shingle ? 0x836e5c : ivory
  const level = blue ? 3.23 : 3.05
  const base = top - 2 * level - 0.41
  const mid = w.len / 2
  for (const side of [-1, 1]) {
    const center = mid + side * w.len * 0.247
    const half = w.len * 0.203
    const profile: Point[] = shingle
      ? [
          [center - half, -0.04],
          [center - half, 0.84],
          [center + half, 0.84],
          [center + half, -0.04],
        ]
      : [
          [center - half, -0.04],
          [center - half * 0.52, 0.89],
          [center + half * 0.52, 0.89],
          [center + half, -0.04],
        ]
    const faces = bay(w, profile, base, taupe ? base + level : top, paint, parts)
    for (const [i, f] of faces.entries()) {
      molding(f, base, trim)
      if (shingle && i !== 1) continue
      if (!blue) molding(f, base + level, trim)
      if (!taupe) molding(f, top, trim, gold)
      for (const j of taupe ? [0] : [0, 1]) {
        const y = base + level * j
        light(f, f.len / 2, y + 0.56, f.len - 0.32, 1.99, shingle ? iron : trim, shingle ? 2 : 1)
        if (gold) f.ledge(sand, f.len / 2, y + 2.68, f.len - 0.24, 0.18, 0.22, 0.07)
      }
      if (shingle)
        for (let i = 0; i < 4; i++) f.ledge(paint, 0.28 + (i * (f.len - 0.56)) / 3, top + 0.13, 0.31, 0.29, 0.31)
    }
    if (taupe) light(w, center, base + level + 0.6, 1.54, 1.88, ivory)
  }
  if (corner) {
    for (let j = 0; j < 2; j++) {
      const y = base + 0.12 + j * level
      w.ledge(iron, mid, y, 2.07, 0.12, 1.24, 0.52)
      railing(w, mid, y, 2.08, 1.12)
    }
    for (const d of [-0.31, 0.31])
      w.b.rod(iron, w.pt(mid - 0.36 + d, base + 0.24, 1.06), w.pt(mid + 0.36 + d, base + level, 1.06), 0.05)
    for (let j = 0; j < 12; j++) w.ledge(iron, mid - 0.36 + 0.06 * j, base + 0.24 + j * 0.234, 0.66, 0.041, 0.058, 1.06)
    shrub(w, w.len - 0.81, 0.52, 2.1)
    return
  }
  const u = mid + (taupe ? 0.96 : 1.59)
  const stepsCount = shingle ? 2 : taupe ? 4 : 5
  const width = blue ? 2.91 : gold ? 2.34 : 1.6
  const y = steps(w, world, u, width, stepsCount, taupe ? 0x915b4a : 0x93857a)
  const height = base - y - 0.2
  if (taupe) arch(w, u, y, 0.8, 1.88, 0.62, 0.068, ivory, black)
  else w.face('flat', black, u - width / 2, y, width, height, 0.067)
  const count = blue ? 3 : gold ? 2 : 1
  for (let j = 0; j < count; j++)
    door(
      w,
      u + ((j + 0.5 - count * 0.5) * width) / count,
      y,
      width / count - 0.08,
      Math.min(2.34, height - 0.07),
      gold ? 0x29313a : 0x432f2d,
    )
  if (taupe || shingle) light(w, w.len - 0.65, base - 1.77, 0.7, 1.21, ivory)
  light(w, mid * 0.53, base - 2.47, mid - 0.58, 1.98, blue ? iron : trim, blue ? 4 : 3)
  if (!shingle) {
    w.ledge(sand, mid * 0.52, base - 2.9, mid, 0.16, 0.28, 0.11)
    if (taupe) door(w, 0.78, base - 5.12, 0.96, 2.02, black)
    light(w, mid * 0.72, base - 4.19, 0.89, 0.88, ivory)
  } else shrub(w, w.len - 0.62, 0.7, 1.45)
  if (blue) {
    const [x, z] = point(w, mid * 0.5, 1.12)
    const y = w.b.at(x, z) + 0.15
    const low = w.b.at(...point(w, 0, 1.12)) + 0.15
    const high = w.b.at(...point(w, mid, 1.12)) + 0.15
    for (const h of [0.18, 0.5, 0.85])
      w.b.rod(iron, w.pt(0, low + h, 1.12), w.pt(mid, high + h, 1.12), 0.049, 'matte', 'box')
    for (let i = 0; i <= 4; i++)
      w.ledge(iron, (mid * i) / 4, low + 0.38 + ((high - low) * i) / 4, 0.055, 1, 0.055, 1.12)
    world.box(x, y + 0.17, z, mid, 1.39, 0.07, w.yaw)
    light(w, 0.81, base - 4.81, 1.14, 1.69, ivory, 2)
  }
}

// Pine carries the display windows. Keep them off the uphill return.
function pine(w: Wall, world: Walker, top: number, parts: Part[]) {
  const base = top - 6.51
  for (const [u, span] of [
    [2.51, 4.9],
    [7.42, 4.74],
    [15.42, 6.38],
  ]) {
    const y = w.b.at(...point(w, u, 0)) + 0.14
    w.ledge(iron, u, y + 1.27, span - 0.12, 2.71, 0.12, 0)
    for (const sign of [-1, 1]) light(w, u + sign * span * 0.295, y + 0.23, span * 0.35, base - y - 1.64, iron, 2, 0.1)
    door(w, u, y, 1.14, 2.39, iron)
    w.ledge(u < 4 ? 0x9e582b : u < 10 ? 0x6c2928 : 0x474247, u, base - 0.72, span, 1.08, 0.29, 0.13)
  }
  const y = steps(w, world, 11.02, 1.62, 1, 0xa49784)
  arch(w, 11.02, y, 0.89, 2.36, 0.87, 0.08, ivory, black)
  door(w, 11.02, y, 1.25, 2.33, ivory)
  for (const u of [2.41, 8.11, 13.52, 17.32]) {
    const faces = bay(
      w,
      [
        [u - 1.64, -0.04],
        [u - 0.91, 0.81],
        [u + 0.91, 0.81],
        [u + 1.64, -0.04],
      ],
      base,
      top,
      0x798465,
      parts,
    )
    for (const f of faces) {
      for (let j = 0; j < 2; j++) light(f, f.len * 0.5, base + 0.62 + j * 3.05, f.len - 0.31, 1.98, ivory)
      for (const y of [base, base + 3.05, top]) molding(f, y, ivory)
    }
  }
}

export function masonRow(b: Batch, world: Walker, lot: Building) {
  const h = row[lot.id]
  if (
    !h ||
    lot.p.length !== h.vertices ||
    Math.abs(lot.p[h.start][0] - h.x) > 1.5 ||
    Math.abs(lot.p[h.start][1] - h.south) > 0.05 ||
    Math.abs(lot.p[h.end][1] - h.north) > 0.05
  )
    return false
  const { x, north, south, roof: top, paint, style } = h
  const corner = style === 'corner'
  const p: Point[] = corner
    ? [lot.p[0], [-176.94, south], [x, south], [x, north]]
    : [...lot.p.slice(0, h.start), [x, south], [x, north], ...lot.p.slice(h.end + 1)]
  const base = lot.base - 3
  const parts: Part[] = [{ p, base, top }]
  world.wall(p, base, top)
  roof(b, p, top, 0xb5afa6, 'roof')
  for (const [i, a] of p.entries()) {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    if (i !== (corner ? 2 : h.start))
      w.face('stucco', paint, 0, base, w.len, top - base, 0, [0, 0, w.len / 6, (top - base) / 6], 0.8)
    if (i === (corner ? 2 : h.start)) {
      w.face('flat', paint, 0, base, w.len, top - base, 0)
      if (style === 'shingle') {
        for (let y = base + 0.17; y < top; y += 0.16) w.face('flat', 0x755946, 0, y, w.len, 0.016, 0.028)
      }
      molding(w, top, style === 'garden' ? black : ivory, true)
      if (north < 60) gardenFront(w, world, h, parts)
      else lowerFront(w, world, h, parts)
    } else if (corner && i === 1) {
      pine(w, world, top, parts)
    } else if ((w.dz > 0.85 || (style === 'garden' && w.dx < -0.96)) && w.len > 3) {
      const cols = Math.floor(w.len / 2.58)
      for (let j = 0; j < cols; j++) {
        const u = ((j + 0.5) * w.len) / cols
        const floor = b.at(...point(w, u, 0))
        for (let y = top - 2.66; y > floor + 0.32; y -= 3.08) light(w, u, y, 1.29, 1.85, ivory, 2)
      }
    }
  }
  recordProfile(lot, parts)
  return true
}
