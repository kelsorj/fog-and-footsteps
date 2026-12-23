// North side of Pine between Taylor and Vine. The footprints include overhanging bays.
// Keep the surveyed backs and side wells. Set each door on the ground-floor line.
import { Batch, Wall, roof, type Building, type Point } from './geometry'
import { arch, bay, shell, ivory, iron, point, railing, type Part } from './houseDetails'
import { light, molding } from './hillDetails'
import { sign } from './materials'
import type { Walker } from './physics'
import { recordProfile } from './surveyLevels'

export function escapeStairs(w: Wall, u: number, y: number, rise: number, span: number, color: number, levels: number) {
  for (let i = 0; i < levels; i++) {
    const floor = y + rise * i
    w.ledge(color, u, floor, span, 0.085, 1.15, 0.55)
    railing(w, u, floor, span, 1.14, color)
    if (i === levels - 1) continue
    for (const d of [-0.29, 0.29])
      w.b.rod(color, w.pt(u - 0.62 + d, floor, 1.14), w.pt(u + 0.62 + d, floor + rise, 1.14), 0.054)
    for (let j = 1; j < 14; j++)
      w.ledge(color, u - 0.62 + (1.24 * j) / 14, floor + (rise * j) / 14, 0.61, 0.04, 0.07, 1.14)
  }
}

// Main roof elevations from the 2023 USGS returns. Values are local metres.
type Front = {
  count: number
  first: number
  last: number
  west: number
  east: number
  z: number
  top: number
  paint: number
  style: 'pearl' | 'pink' | 'turret' | 'blue' | 'stone' | 'market' | 'shingle'
}
const row: Record<string, Front> = {
  '0025344': {
    count: 17,
    first: 0,
    last: 4,
    west: -257.56,
    east: -249.08,
    z: 95.79,
    top: 82.95,
    paint: 0xf5eee4,
    style: 'turret',
  },
  '0029717': {
    count: 24,
    first: 0,
    last: 1,
    west: -266.16,
    east: -257.61,
    z: 95.98,
    top: 80.45,
    paint: 0xacccd4,
    style: 'blue',
  },
  '0036938': {
    count: 15,
    first: 9,
    last: 10,
    west: -275.23,
    east: -266.16,
    z: 95.94,
    top: 81.28,
    paint: 0xc4bcb2,
    style: 'stone',
  },
  '0017199': {
    count: 22,
    first: 13,
    last: 16,
    west: -284.39,
    east: -275.23,
    z: 96.77,
    top: 82.67,
    paint: 0xc6c5a8,
    style: 'market',
  },
  '0001845': {
    count: 30,
    first: 0,
    last: 1,
    west: -223.66,
    east: -185.26,
    z: 95.01,
    top: 82.24,
    paint: 0x916f61,
    style: 'shingle',
  },
  '0004832': {
    count: 23,
    first: 0,
    last: 10,
    west: -242.57,
    east: -223.66,
    z: 95.85,
    top: 83.6,
    paint: 0xe2e2e0,
    style: 'pearl',
  },
  '0017508': {
    count: 24,
    first: 22,
    last: 23,
    west: -249.06,
    east: -242.57,
    z: 95.79,
    top: 82.3,
    paint: 0xe5ad9e,
    style: 'pink',
  },
}

function apartments(w: Wall, h: Front, parts: Part[]) {
  const pink = h.style === 'pink',
    mid = w.len / 2
  const ground = w.b.at(...point(w, mid, 0)) + 0.14
  const low = ground + 3.32,
    rise = (h.top - low - 0.34) / 3
  const trim = pink ? 0xf4d0be : ivory,
    accent = pink ? 0xb67368 : 0x898c91
  const centers = pink ? [1.44, w.len - 1.44] : [1.89, 5.66, w.len - 5.66, w.len - 1.89]
  const half = pink ? 1.37 : 1.58
  molding(w, h.top, trim, true)
  molding(w, low, trim)
  for (const u of centers) {
    const faces = bay(
      w,
      [
        [u - half, -0.025],
        [u - half * 0.51, 0.96],
        [u + half * 0.51, 0.96],
        [u + half, -0.025],
      ],
      low,
      h.top,
      h.paint,
      parts,
    )
    for (const [i, f] of faces.entries()) {
      molding(f, low, trim)
      molding(f, h.top, trim, pink)
      for (let level = 0; level < 3; level++) {
        const y = low + level * rise
        light(
          f,
          f.len / 2,
          y + 0.78,
          f.len - 0.27,
          rise - 1.39,
          pink ? ivory : 0x786763,
          pink && level === 2 && i === 1 ? 3 : 1,
        )
        if (pink) {
          f.ledge(trim, f.len / 2, y + 0.29, f.len, 0.11, 0.17, 0.08)
          if (level === 2) f.ledge(accent, f.len / 2, y + rise - 0.4, 0.27, 0.25, 0.12, 0.07)
        }
      }
    }
  }
  if (pink) {
    for (const [u, garage] of [
      [1.92, true],
      [4.71, false],
    ] as const) {
      arch(w, u, ground - 0.23, 1.23, 2.1, 1.12, 0.035, accent, garage ? 0xc3b3a4 : 0x201a19)
      if (garage) for (let j = 1; j <= 4; j++) w.ledge(0x968478, u, ground + 0.49 * j, 2.29, 0.033, 0.035, 0.06)
      else {
        arch(w, u, ground, 0.85, 1.9, 0.59, 0.075, trim, 0x37251f)
        for (let j = -1; j <= 1; j++)
          w.b.rod(
            0xe7cbb7,
            w.pt(u + j * 0.4, ground + 1.92, 0.12),
            w.pt(u + j * 0.8, ground + (j === 0 ? 2.84 : 2.66), 0.12),
            0.06,
          )
        w.ledge(0x896a54, u, ground + 0.13, 2.26, 0.26, 0.42, 0.18)
        w.ledge(0x896a54, u, ground + 0.28, 1.88, 0.2, 0.23, 0.1)
        for (const d of [-0.54, 0.54]) w.ledge(0x9b7861, u + d, ground + 1.05, 0.067, 2.1, 0.07, 0.11)
        for (const y of [0.3, 0.83, 1.81]) w.ledge(0x795544, u, ground + y, 1.12, 0.069, 0.07, 0.11)
      }
    }
    escapeStairs(w, mid, low + 0.39, rise, 4.95, 0xd88e82, 3)
  } else {
    w.face('flat', 0x969497, 0, ground - 1, w.len, 4.29, 0.016)
    for (const u of centers) {
      for (const d of [-1.45, 1.45]) {
        w.ledge(trim, u + d, ground + 1.45, 0.21, 3.64, 0.33, 0.15)
        w.ledge(trim, u + d, low - 0.24, 0.42, 0.28, 0.46, 0.17)
      }
      light(w, u, ground + 1.73, 1.71, 1.08, ivory, 3)
    }
    arch(w, mid, ground - 0.28, 1.49, 2.5, 0.57, 0.082, trim, 0x231f20)
    light(w, mid, ground - 0.14, 2.38, 2.33, iron, 2, 0.11)
    w.face('clubFence', 0x1e2324, mid - 1.24, ground - 0.15, 2.48, 2.44, 0.31, [0, 0, 4, 1])
    for (let j = 0; j < 3; j++)
      for (const d of [-0.64, 0.64]) light(w, mid + d, low + rise * j + 0.75, 0.91, 2.21, ivory)
    escapeStairs(w, mid, low + 0.45, rise, 3.9, ivory, 3)
  }
}

function middle(w: Wall, h: Front, parts: Part[], world: Walker) {
  const round = h.style === 'turret',
    blue = h.style === 'blue'
  const mid = w.len / 2,
    ground = w.b.at(...point(w, mid, 0)) + 0.12
  const low = ground + (round ? 5.62 : 5.12),
    rise = (h.top - low - 0.25) / 2
  const trim = round ? 0xe0d7c5 : blue ? ivory : 0xeae1d3
  const left = round ? 0 : blue ? 0 : mid + 0.44,
    right = round ? mid - 0.4 : blue ? 0 : w.len
  const center = (left + right) / 2,
    span = right - left
  const base = ground - 2.5
  w.face('flat', h.paint, 0, low, w.len, h.top - low)
  molding(w, h.top, round ? trim : blue ? ivory : iron, blue)
  if (blue) {
    w.face('flat', h.paint, 0, base, w.len, low - base)
    arch(w, mid, ground - 0.3, 0.94, 2.48, 0.85, 0.05, ivory, 0x1b1816)
    w.face('clubFence', iron, mid - 0.83, ground, 1.66, 2.27, 0.14, [0, 0, 3, 1])
    for (const u of [0.51, w.len - 0.51]) w.ledge(0xa46949, u, ground + 0.86, 0.83, 2.14, 0.08, 0.07)
    for (let j = 0; j < 2; j++) light(w, mid, low + 0.54 + j * rise, 0.91, 1.99, ivory)
    escapeStairs(w, mid, low + 0.28, rise, 2.1, 0x98b7b1, 2)
    w.ledge(0xb9613b, mid, h.top + 0.19, w.len, 0.36, 1.43, 0.56)
    w.ledge(ivory, mid, h.top, w.len, 0.12, 1.53, 0.56)
    for (const d of [-1, 1]) w.ledge(ivory, mid + d * 0.88, ground + 1.16, 0.14, 2.47, 0.19, 0.13)
  } else {
    // Open the porch below the west bow, and gate the east stair two houses downhill.
    const depth = round ? 3.1 : 1.8
    w.face('flat', h.paint, round ? right : 0, base, round ? w.len - right : left, low - base)
    w.ledge(0x948a7f, center, low - 0.08, span, 0.16, depth, -depth / 2)
    for (const d of [left, right]) w.ledge(0x91897e, d, low - 3.6, 0.1, 7.2, depth, -depth / 2)
    w.face('flat', 0x544639, left, base, span, low - base, -depth)
    const count = round ? 9 : 1
    for (let i = 0; i < count; i++) {
      const tread = depth / count,
        y = ground + 0.157 * (i + 1)
      const v = -tread * (i + 0.5)
      w.ledge(round ? 0xb7b0a8 : 0x615b58, center, y - 1, span, 2, tread, v)
      world.box(...w.pt(center, y - 1, v), span, 2, tread, w.yaw)
    }
    if (round) {
      for (let i = 0; i < 3; i++)
        light(
          w,
          left + ((i + 0.5) * span) / 3,
          ground + count * 0.157,
          span / 3 - 0.15,
          2.5,
          0x652f3c,
          1,
          -depth + 0.02,
        )
    } else {
      // Only the outer gate and sill are visible. Do not infer steps behind it.
      w.face('flat', 0x282529, left, ground + 0.31, span, 1.17, 0.025)
      w.face('clubFence', 0x211e20, left, ground + 0.14, span, 2.16, 0.05, [0, 0, 6, 1])
      for (const y of [0.29, 1, 1.51, 2.2]) w.ledge(iron, center, ground + y, span, 0.06, 0.08, 0.07)
      w.ledge(iron, center, ground + 1.16, 0.09, 2.06, 0.12, 0.06)
      w.ledge(0x958b78, center, ground + 1.17, 0.18, 0.31, 0.09, 0.13)
      for (let i = 0; i < 22; i++) w.ledge(iron, left + ((i + 0.5) * span) / 22, ground + 3.54, 0.035, 2.71, 0.051)
      world.box(...w.pt(center, ground + 1.58, 0), span, 3.43, 0.1)
    }
  }
  for (const side of [-1, 1]) {
    const u = mid + side * w.len * 0.25
    const half = w.len * (round ? 0.242 : blue ? 0.168 : 0.194)
    const profile: Point[] = round
      ? Array.from({ length: 9 }, (_, i) => [u + (half * (i - 4)) / 4, 1.22 * Math.sin((i * Math.PI) / 8) - 0.015])
      : [
          [u - half, -0.02],
          [u - half * 0.52, 0.89],
          [u + half * 0.52, 0.89],
          [u + half, -0.02],
        ]
    const faces = bay(w, profile, low, h.top, h.paint, parts)
    for (const f of faces) {
      if (!round)
        for (let j = 0; j < 2; j++) light(f, f.len / 2, low + 0.65 + rise * j, f.len - 0.29, rise - 1.08, ivory)
      if (blue)
        for (let j = 0; j < 2; j++) f.ledge(ivory, f.len / 2, low + rise * j + 0.21, f.len - 0.15, 0.12, 0.11, 0.06)
      if (round || blue) {
        molding(f, h.top, trim)
        molding(f, low, trim)
      }
    }
    if (round) {
      for (let i = 0; i < 3; i++) {
        const f = new Wall(w.b, ...point(w, ...profile[1 + i * 2]), ...point(w, ...profile[3 + i * 2]))
        for (let j = 0; j < 2; j++) light(f, f.len / 2, low + 0.78 + j * rise, f.len - 0.13, 2.07, ivory, 1, 0.097)
      }
      if (side === 1) {
        w.b.solid('post', 0x435360, ...w.pt(u, h.top + 0.46, -0.63), 3.4, 1.02, 3.4)
        w.b.solid('cone', 0xa39282, ...w.pt(u, h.top + 1.93, -0.63), 3.84, 2.04, 3.84)
      } else {
        w.ledge(0x4b5962, u, h.top + 0.48, 2.14, 1, 1.82, -0.53)
        w.b.triangle(
          'flat',
          0x777f82,
          w.pt(u - 1.28, h.top + 0.97, 0.44),
          w.pt(u + 1.28, h.top + 0.97, 0.44),
          w.pt(u, h.top + 1.57, 0.44),
        )
        for (const d of [-1, 1])
          w.b.quad(
            'flat',
            0x535454,
            w.pt(u + 1.28 * d, h.top + 0.97, 0.44),
            w.pt(u, h.top + 1.57, 0.44),
            w.pt(u, h.top + 1.57, -1.52),
            w.pt(u + 1.28 * d, h.top + 0.97, -1.52),
          )
        for (const d of [-1, 1])
          w.b.rod(iron, w.pt(u + d * 1.28, h.top + 0.97, 0.44), w.pt(u, h.top + 1.57, 0.44), 0.14)
      }
    }
    if ((round && side < 0) || (!round && !blue && side > 0)) continue
    if (round) w.ledge(0x57564d, u, ground + 0.71, 4.44, 1.99, 0.15, 0.05)
    if (h.style === 'stone') {
      const dark = 0x29282a
      w.face('stucco', 0x968f91, 0, ground - 0.72, left, 2.72, 0.033, [0, 0, 2.4, 1.36])
      for (let j = 0; j < 9; j++) w.ledge(0x48474a, left / 2, ground + j * 0.235, left, 0.02, 0.025, 0.047)
      w.face('flat', dark, 0.46, ground - 0.29, 1.08, 2.1, 0.075)
      w.ledge(0x545156, 1, ground + 0.64, 1.04, 0.72, 0.04, 0.094)
      light(w, 2.91, ground + 0.36, 1.46, 1.37, dark, 2, 0.09)
      for (const [x, width] of [
        [0.46, 1.08],
        [2.1, 1.62],
      ]) {
        for (let j = 0; j <= 9; j++) w.ledge(dark, x + (width * j) / 9, ground + 0.86, 0.026, 1.84, 0.04, 0.246)
        w.ledge(dark, x + width / 2, ground + 0.97, width, 0.064, 0.05, 0.28)
      }
      for (const y of [0.48, 1.61]) w.ledge(0x883c32, 4.2, ground + y, 0.17, 0.16, 0.21, 0.16)
    } else if (blue) {
      light(w, u, ground + 0.43, 2.14, 1.19, iron, 2, 0.1)
      w.face('clubFence', iron, u - 1.12, ground + 0.39, 2.24, 1.36, 0.32, [0, 0, 5, 1])
    }
    light(w, u, ground + 2.32, 2.57, 1.98, trim, 3)
    if (round) for (let i = 0; i < 5; i++) w.ledge(0x78766c, u, ground + i * 0.36, 4.31, 0.035, 0.06, 0.14)
    if (blue)
      for (let j = 0; j < 2; j++)
        for (const d of [-0.23, 0, 0.23]) w.ledge(ivory, u + d, low + rise * j + 2.43, 0.037, 0.63, 0.06, 1.04)
  }
}

function market(w: Wall, h: Front, parts: Part[]) {
  const ground = w.b.at(...point(w, w.len / 2, 0)) + 0.1,
    low = ground + 3.63,
    mid = w.len / 2
  const rise = (h.top - low - 0.49) / 3
  w.face('flat', h.paint, 0, ground - 3, w.len, h.top - ground + 3)
  w.ledge(0x636331, mid, ground + 1.08, w.len, 4.9, 0.14, 0.05)
  for (const side of [-1, 1]) {
    const u = mid + side * 2.26
    const faces = bay(
      w,
      [
        [u - 1.92, -0.02],
        [u - 1.04, 1.03],
        [u + 1.04, 1.03],
        [u + 1.92, -0.02],
      ],
      low,
      h.top,
      h.paint,
      parts,
    )
    for (const [i, f] of faces.entries()) {
      molding(f, low, ivory)
      molding(f, h.top, ivory, true)
      f.ledge(0xb76253, f.len / 2, h.top - 0.31, f.len, 0.17, 0.39, 0.09)
      for (let j = 0; j < 3; j++) {
        const y = low + j * rise
        light(f, f.len / 2, y + 0.54, f.len - 0.47, 2.23, ivory)
        if (i === 1) {
          f.ledge(ivory, f.len / 2, y + 3.04, 1.26, 0.14, 0.26, 0.15)
          for (const d of [-0.26, 0, 0.26]) f.ledge(ivory, f.len / 2 + d, y + 3.13, 0.15, 0.19, 0.27, 0.15)
        }
      }
    }
  }
  escapeStairs(w, mid, low + 0.22, rise, 2.21, 0x988b78, 3)
  for (const [u, span, y] of [
    [1.86, 2.98, 0.46],
    [4.42, 1.86, -0.08],
    [7.02, 3.06, 0.46],
  ]) {
    light(w, u, ground + y, span, 2.82 - y, 0x26201e, 2, 0.16)
    if (u === 4.42) w.ledge(0xc9a261, u - 0.27, ground + 1.15, 0.05, 0.54, 0.08, 0.37)
    else {
      for (let i = -3; i <= 3; i++) w.ledge(iron, u + i * 0.4, ground + 1.53, 0.045, 2.19, 0.04, 0.37)
      for (let j = 0; j < 3; j++)
        w.ledge([0x7b2e26, 0x28545c, 0xa96022][j], u + j * 0.51 - 0.83, ground + 1.53, 0.44, 0.41, 0.058, 0.32)
    }
  }
  const red = 0x822334
  const y = ground + 2.81
  w.b.quad(
    'flat',
    red,
    w.pt(0.26, y, 1.4),
    w.pt(w.len - 0.26, y, 1.4),
    w.pt(w.len - 0.26, y + 0.73, 0.08),
    w.pt(0.26, y + 0.73, 0.08),
  )
  w.ledge(red, mid, y - 0.18, w.len - 0.52, 0.41, 0.08, 1.4)
  w.face(
    'label',
    0xffffff,
    mid - 2.33,
    y - 0.39,
    4.66,
    0.47,
    1.455,
    sign('PINE TAYLOR MARKET', '#862332', '#fff3dc', 'bold 63px Georgia'),
  )
  for (const u of [0.26, w.len - 0.26])
    w.b.triangle('flat', red, w.pt(u, y, 1.4), w.pt(u, y, 0.08), w.pt(u, y + 0.73, 0.08))
}

// The shop turns a blank olive base toward Taylor. The building steps up a
// storey behind the first 5 m, above a garage with a short sloping apron.
function taylor(b: Batch, parts: Part[], p: Point[], h: Front, world: Walker) {
  const x = h.west,
    z = 71.56
  const w = new Wall(b, x, z, x, h.z)
  const high = 85.52,
    sill = 75.32
  const back: Point[] = [...p.slice(0, 7), [x, 91.49], [-275.04, 91.49], ...p.slice(9)]
  shell(b, parts, back, h.top - 0.1, high, h.paint)
  w.face('flat', h.paint, 0, 66, w.len, h.top - 66)
  w.face('flat', 0x87823f, 0, 66, w.len, sill - 66, 0.03)
  molding(w, sill, ivory)
  for (const u of [2.56, 10.16, 17.57]) {
    const faces = bay(
      w,
      [
        [u - 1.94, -0.025],
        [u - 1.08, 0.75],
        [u + 1.08, 0.75],
        [u + 1.94, -0.025],
      ],
      sill,
      high,
      h.paint,
      parts,
    )
    for (const f of faces) {
      molding(f, sill, ivory)
      molding(f, high, ivory, true)
      for (let j = 0; j < 3; j++) light(f, f.len / 2, sill + 0.58 + 3.31 * j, f.len - 0.38, 1.94, ivory)
    }
  }
  for (const u of [6.27, 13.83, 22.79]) {
    for (let y = sill + 0.67; y + 2 < (u > 20 ? h.top : high); y += 3.36)
      light(w, u, y + (u > 20 ? 0 : 0.56), 1.42, u > 20 ? 1.93 : 0.76, ivory, u > 20 ? 1 : 2, 0.07)
  }
  const u = 6.67,
    y = b.at(...point(w, u, 0))
  w.ledge(0x514524, u, y + 0.99, 3.42, 3.07, 0.08, 0.085)
  w.ledge(0x949055, u, y + 1, 3.11, 2.69, 0.085, 0.14)
  for (let j = 0; j < 5; j++) w.ledge(0x726b37, u, y + j * 0.49, 3.11, 0.04, 0.047, 0.2)
  for (const d of [-1, 1]) {
    w.ledge(0x827a45, u + d * 1.7, y + 0.28, 0.18, 1.55, 1.38, 0.66)
    world.box(...w.pt(u + d * 1.7, y + 0.28, 0.66), 0.18, 1.55, 1.38, w.yaw)
  }
  // Downhill solid base and a separate window level immediately above the shop.
  const end = w.len
  w.face('flat', h.paint, end - 5.14, 72, 5.14, sill - 72, 0.05)
  w.face('flat', 0x87823f, end - 5.14, 71.96, 5.14, 0.19, 0.09)
  light(w, end - 1.52, 72.61, 1.29, 1.96, ivory, 1, 0.1)
}

// The dark shingle building west of Vine has a double-height lobby, not a
// continuous residential ground floor. Use the existing siding and glass atlases.
function shingle(w: Wall, h: Front, world: Walker) {
  const ground = w.b.at(...point(w, 14, 0)) + 0.12,
    mid = 14.35
  const lobby = ground + 6.36,
    base = ground + 2.47
  const timber = 0xbda29b,
    dark = 0x292829
  const wood = (u: number, y: number, span: number, height: number, v: number) => {
    w.face('cladding', timber, u, y, span, height, v, [0, -height / 5, span / 5, 0], 1.16)
  }
  w.face('flat', 0x3c322c, 0, ground - 3, w.len, h.top - ground + 3)
  // A dark glazed entry sits back behind a pair of low planters.
  light(w, mid, ground - 0.17, 4.42, 6.28, iron, 5)
  for (const y of [2.63, 3.47, 4.53]) w.ledge(dark, mid, ground + y, 4.45, 0.09, 0.11, 0.19)
  for (const d of [-0.16, 0.16]) w.ledge(0xc7a873, mid + d, ground + 1.18, 0.052, 0.69, 0.077, 0.23)
  for (const [a, end] of [
    [0.11, 11.29],
    [17.35, w.len - 0.11],
  ]) {
    const u = (a + end) / 2
    w.ledge(0x623f31, u, ground - 0.6, end - a, 2.25, 0.98, 1.62)
    world.box(...w.pt(u, ground - 0.6, 1.62), end - a, 2.25, 0.98)
    for (let i = a + 0.46; i < end - 0.18; i += 0.46) {
      const size = 0.87 + 0.18 * Math.sin(i * 11)
      w.b.solid('crown', i % 1 < 0.45 ? 0x36552b : 0x4f712f, ...w.pt(i, ground + 0.68, 1.56), 1.04, size, 0.82, i * 0.7)
      w.face(
        'leaves',
        i % 1 < 0.45 ? 0x648739 : 0x507531,
        i - 0.53,
        ground + 0.41,
        1.06,
        size,
        1.98 + 0.06 * Math.cos(i * 7),
      )
    }
  }
  for (let i = 0; i < 5; i++) {
    const d = i === 0 ? 2.04 : 0.28,
      v = i === 0 ? 1.02 : 2.04 + (i - 0.5) * d
    const y = ground - i * 0.153
    w.ledge(0x7e5746, mid, y - 0.51, 5.5, 1.02, d, v)
    world.box(...w.pt(mid, y - 0.51, v), 5.5, 1.02, d)
  }
  // Thin arched canopy on brass uprights.
  for (let i = 0; i < 12; i++) {
    const at = (n: number, v: number) =>
      w.pt(mid + 1.37 * Math.cos((n * Math.PI) / 12), ground + 2.53 + 0.91 * Math.sin((n * Math.PI) / 12), v)
    w.b.quad('flat', 0x343332, at(i, 0.16), at(i, 2.99), at(i + 1, 2.99), at(i + 1, 0.16))
    w.b.triangle('flat', 0x343332, w.pt(mid, ground + 2.53, 2.99), at(i, 2.99), at(i + 1, 2.99))
  }
  for (const d of [-1.31, 1.31]) {
    const pos = w.pt(mid + d, ground - 0.49, 2.9)
    w.b.post(0xab9464, ...pos, 3.05, 0.066)
    world.box(...w.pt(mid + d, ground + 1.28, 2.9), 0.066, 2.56, 0.066)
  }
  for (const [a, end] of [
    [0, 11.64],
    [17.08, w.len],
  ]) {
    const u = (a + end) / 2,
      span = end - a
    w.ledge(0x685142, u, base, span, 0.16, 2.33, 1.09)
    wood(a, base, span, 0.95, 2.24)
    light(w, u, base + 1.02, span - 0.23, 2.62, iron, Math.ceil(span / 1.25))
    railing(w, u, base + 0.93, span, 2.18, dark)
    for (const j of [a, end - 0.26]) w.ledge(0x715549, j + 0.13, base + 1.94, 0.26, 3.88, 2.24, 1.12)
  }
  // Irregular window widths and tall flues break up the roof line.
  w.ledge(0x836a5d, w.len / 2, h.top - 0.069, w.len, 0.14, 2.36, 1.12)
  for (const u of [0.06, w.len - 0.06]) w.ledge(0x866a5e, u, (h.top + lobby) / 2, 0.12, h.top - lobby, 2.23, 1.11)
  w.ledge(0x4c3932, w.len / 2, lobby + 0.05, w.len, 0.27, 2.38, 1.11)
  wood(0, lobby, w.len, h.top - lobby, 2.23)
  const cuts = [0, 3.31, 5.27, 9.26, 11.64, 15.16, 17.08, 20.64, 23.22, 26.93, 30.36, 33.2, 35.06, w.len]
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i],
      end = cuts[i + 1],
      u = (a + end) / 2
    const span = (end - a) * 0.64
    const tower = [1, 5, 9, 11].includes(i)
    if (!tower) {
      for (let j = 0; j < 2; j++) {
        const y = lobby + 0.38 + j * 3.54
        light(w, u, y, span, 2.86, dark, Math.max(2, Math.round(span / 0.55)), 2.23)
        w.ledge(dark, u, y + 0.88, span, 0.067, 0.13, 2.41)
      }
    }
    if (tower || [2, 3, 7, 8, 10].includes(i)) {
      const l = tower ? a : a + 0.14,
        r = tower ? end : a + 0.73
      const start = l < 17.08 && r > 11.64 ? lobby : base
      const height = h.top - start + (tower ? 1.36 : 0.29)
      w.ledge(0x8e7263, (l + r) / 2, start + height / 2, r - l, height, 2.41, 1.15)
      wood(l, start, r - l, height, 2.37)
      for (let k = 0; tower && k < 3; k++)
        w.b.post(iron, ...w.pt(l + ((k + 0.5) * (r - l)) / 3, start + height, 1.23), 0.37, 0.23)
    }
  }
}

export function pineRow(b: Batch, world: Walker, lot: Building) {
  const h = row[lot.id]
  if (!h || lot.p.length !== h.count) return false
  const { first, last, west, east, z, top, paint } = h
  if (
    Math.abs(lot.p[first][0] - west) > 0.04 ||
    Math.abs(lot.p[last][0] - east) > 0.04 ||
    Math.abs(lot.p[first][1] - (h.style === 'shingle' ? 97.32 : z)) > 1.4 ||
    Math.abs(lot.p[last][1] - (h.style === 'shingle' ? 97.27 : z)) > 1.4
  )
    return false
  const p: Point[] = [...lot.p.slice(0, first), [west, z], [east, z], ...lot.p.slice(last + 1)]
  // The extra west vertices on Taylor are upper bays, above the garage.
  if (h.style === 'market') p.splice(7, 6)
  const front = h.style === 'market' ? 7 : first
  const base = lot.base - 2
  const parts: Part[] = [{ p, base, top }]
  if (h.style === 'turret') {
    const back = z - 3.1,
      edge = west + (east - west) / 2 - 0.4
    world.wall([[west, z], [west, back], [edge, back], [edge, z], ...p.slice(1)], base, top)
  } else world.wall(p, base, top)
  roof(b, p, top, 0xb4b1aa, 'roof')
  if (h.style === 'market') taylor(b, parts, p, h, world)
  for (const [i, a] of p.entries()) {
    if (h.style === 'market' && i === 6) continue
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    if (i === front && h.style !== 'pink' && h.style !== 'pearl') {
      if (h.style === 'market') market(w, h, parts)
      else if (h.style === 'shingle') shingle(w, h, world)
      else middle(w, h, parts, world)
      continue
    }
    if (h.style === 'shingle' && i === 1) {
      w.face('flat', 0x352a27, 0, base, w.len, top - base)
      w.face('cladding', 0xb89e94, 0, 71.23, w.len, top - 71.23, 0.05, [0, -2.2, w.len / 5, 0])
      light(w, 1.3, 72.14, 2.02, 2.43, iron, 3, 0.09)
      railing(w, 1.3, 72.07, 2.35, 0.31)
      for (const y of [75.41, 78.89]) light(w, 1.3, y, 1.79, 2.72, iron, 3, 0.09)
      w.face('clubFence', 0x241f20, 0, 68.34, w.len, 2.87, 0.14, [0, 0, 5, 1])
      continue
    }
    w.face(
      i === front ? 'flat' : 'stucco',
      paint,
      0,
      base,
      w.len,
      top - base,
      0,
      [0, 0, w.len / 6, (top - base) / 6],
      i === front ? 0.98 : 0.79,
    )
    if (i === front) apartments(w, h, parts)
  }
  recordProfile(lot, parts)
  return true
}
