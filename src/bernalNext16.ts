// West Peralta between Ripley and Esmeralda. The two halves of the upper
// room project different distances from the garage and recessed entrance.
import { type Batch, type Building, type V, Wall, cell, roof } from './geometry'
import { ivory, point, panel, shell, volume, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const homes = {
  '0140225': {
    at: [-797.65, 5239.44],
    vertices: 4,
    wall: 0,
    top: 80.07,
    left: 0.048,
    right: 1.18,
    ceiling: 74.071,
    cap: 80.25,
    paint: 0x9ca76c,
    base: 0x99a46d,
    gate: true,
    entries: [[6.86, 71.391, 1.254, 0.473, 'white']],
    drives: [
      [1.523, 71.544, 2.42],
      [4.391, 71.511, 2.519],
    ],
  },
  '0112931': {
    at: [-798.18, 5247.2],
    vertices: 6,
    wall: 0,
    top: 80.26,
    left: 0.054,
    right: 1.02,
    ceiling: 74.209,
    cap: 80.47,
    paint: 0xa1c6c7,
    base: 0x91b3b2,
    gate: true,
    entries: [[6.833, 71.591, 1.254, 0.501, 'iron']],
    drives: [
      [1.532, 71.73, 2.463],
      [4.342, 71.655, 2.514],
    ],
  },
  '0152696': {
    at: [-800.22, 5254.38],
    vertices: 4,
    wall: 0,
    top: 77.46,
    left: 0.074,
    right: 1.012,
    ceiling: 74.352,
    cap: 77.61,
    paint: 0xedede5,
    base: 0xe5e2d9,
    gate: true,
    entries: [[5.891, 71.927, 1.674, 0.727, 'trellis']],
    drives: [[1.823, 71.896, 2.809]],
  },
  '0110221': {
    at: [-800.99, 5261.68],
    vertices: 4,
    wall: 0,
    top: 77.46,
    left: 0.461,
    right: 1.39,
    ceiling: 74.423,
    cap: 78.078,
    paint: 0xe7c5a8,
    base: 0xd6ac8b,
    gate: true,
    entries: [[5.634, 72.048, 1.674, 0.728, 'arch']],
    drives: [[1.914, 71.996, 2.764]],
  },
  '0150914': {
    at: [-811.26, 5260.92],
    vertices: 4,
    wall: 2,
    top: 77.51,
    left: 0.977,
    right: 1.479,
    ceiling: 74.367,
    cap: 77.613,
    paint: 0xeeeadd,
    base: 0xe9e4d5,
    gate: true,
    entries: [[5.674, 72.083, 1.674, 0.816, 'white']],
    drives: [[1.941, 71.968, 2.811]],
  },
  '0151684': {
    at: [-811.73, 5268.58],
    vertices: 4,
    wall: 2,
    top: 77.47,
    left: 0.35,
    right: 1.364,
    ceiling: 74.223,
    cap: 78.015,
    paint: 0x7f9aae,
    base: 0x7b95ac,
    gate: false,
    entries: [[5.882, 71.954, 1.674, 0.721, 'red']],
    drives: [[1.889, 71.821, 2.745]],
  },
  '0151065': {
    at: [-812.32, 5276.15],
    vertices: 4,
    wall: 2,
    top: 77.18,
    left: 0.783,
    right: 1.527,
    ceiling: 74.063,
    cap: 77.345,
    paint: 0xcb574f,
    base: 0xc7584b,
    gate: false,
    entries: [[5.898, 71.788, 1.674, 0.773, 'black']],
    drives: [[1.89, 71.624, 2.74]],
  },
  '0137561': {
    at: [-814.86, 5283.64],
    vertices: 4,
    wall: 2,
    top: 76.72,
    left: 0.717,
    right: 1.437,
    ceiling: 73.787,
    cap: 76.868,
    paint: 0x283d6b,
    base: 0x27365f,
    gate: true,
    entries: [[5.91, 71.597, 1.674, 0.847, 'iron']],
    drives: [[1.838, 71.322, 2.665]],
  },
  '0132495': {
    at: [-813.74, 5291.53],
    vertices: 8,
    wall: 6,
    top: 76.6,
    left: 0.485,
    right: 1.229,
    ceiling: 73.41,
    cap: 77.263,
    paint: 0xe7e9e3,
    base: 0xe2dfd9,
    gate: false,
    entries: [[5.799, 71.316, 1.674, 1.027, 'wood']],
    drives: [[1.807, 71.008, 2.73]],
  },
  '0136809': {
    at: [-814.23, 5299.21],
    vertices: 8,
    wall: 6,
    top: 76.27,
    left: 0.651,
    right: 1.217,
    ceiling: 73.017,
    cap: 76.388,
    paint: 0xa7acae,
    base: 0xa0a6a8,
    gate: false,
    entries: [[5.674, 70.922, 1.674, 0.872, 'dark']],
    drives: [[1.803, 70.657, 2.784]],
  },
  '0149688': {
    at: [-814.85, 5306.41],
    vertices: 4,
    wall: 2,
    top: 75.99,
    left: 0.902,
    right: 1.329,
    ceiling: 72.738,
    cap: 76.295,
    paint: 0xb1c4d3,
    base: 0xa6baca,
    gate: false,
    entries: [[5.99, 70.654, 1.674, 0.89, 'glass']],
    drives: [[1.915, 70.361, 2.743]],
  },
  '0150967': {
    at: [-815.41, 5314.14],
    vertices: 4,
    wall: 2,
    top: 75.81,
    left: 0.383,
    right: 1.151,
    ceiling: 72.383,
    cap: 75.932,
    paint: 0x978b80,
    base: 0x897d74,
    gate: false,
    entries: [[5.907, 70.352, 1.674, 0.94, 'yellow']],
    drives: [[1.901, 70.088, 2.856]],
  },
  '0150149': {
    at: [-816.08, 5321.75],
    vertices: 4,
    wall: 2,
    top: 75.27,
    left: 0.381,
    right: 1.029,
    ceiling: 72.069,
    cap: 75.724,
    paint: 0x899cbc,
    base: 0x8598b5,
    gate: false,
    entries: [[5.874, 70.105, 1.674, 0.817, 'gray']],
    drives: [[1.909, 69.812, 2.809]],
  },
  '0131289': {
    at: [-807.37, 5330.4],
    vertices: 6,
    wall: 5,
    top: 75.57,
    left: 0.949,
    right: 0.212,
    ceiling: 72.063,
    cap: 75.627,
    paint: 0xe5ddb6,
    base: 0xe9e1bf,
    gate: true,
    entries: [[1.719, 69.771, 1.674, 0.682, 'iron']],
    drives: [[5.66, 69.785, 2.831]],
  },
} as const
type Site = keyof typeof homes
const dark = 0x272c31
function mass(
  g: Wall,
  parts: Part[],
  color: number,
  l: number,
  r: number,
  back: number,
  front: number,
  y: number,
  h: number,
) {
  const x = (l + r) / 2,
    d = (back + front) / 2
  g.ledge(color, x, y + h / 2, r - l, h, front - back, d)
  parts.push(volume(g, x, d, r - l, front - back, y, y + h))
}

function glass(g: Wall, x: number, y: number, w: number, h: number, trim: number, bars: number[], pattern = 51) {
  const l = x - w / 2
  const [u, v, r] = cell(pattern)
  g.face('flat', trim, l, y, w, h, 0.033)
  g.face('glass', 0xc6d9eb, l + 0.055, y + 0.056, w - 0.11, h - 0.112, 0.046, [
    u + 0.014,
    v + 0.012,
    r - 0.014,
    v + 0.077,
  ])
  for (const ratio of bars) g.face('flat', trim, l + w * ratio - 0.022, y, 0.044, h, 0.063)
  g.ledge(trim, x, y, w + 0.018, 0.043, 0.097, 0.052)
}
function boards(g: Wall, y: number, h: number, tint: number, u = 0, r = g.len, vertical = false) {
  if (vertical) for (let x = u + 0.106; x < r - 0.014; x += 0.114) g.face('flat', tint, x, y, 0.013, h, 0.012)
  else for (let t = y + 0.166; t < y + h; t += 0.166) g.face('flat', tint, u, t, r - u, 0.014, 0.013)
}

// Each pair is the width of the window over the garage and over the entry,
// in left to right order. The corner at Esmeralda reverses the usual plan.
const span: Record<Site, [number, number]> = {
  '0140225': [2.18, 2.23],
  '0112931': [2.37, 2.22],
  '0152696': [1.56, 1.415],
  '0110221': [2.114, 1.38],
  '0150914': [1.507, 1.403],
  '0151684': [1.993, 1.618],
  '0151065': [1.854, 1.464],
  '0137561': [1.526, 1.482],
  '0132495': [1.795, 1.521],
  '0136809': [2.292, 1.434],
  '0149688': [1.758, 1.612],
  '0150967': [1.707, 1.562],
  '0150149': [1.769, 1.51],
  '0131289': [1.603, 1.917],
}
function drive(g: Wall, id: Site, x: number, y: number, w: number, near: boolean) {
  const { base } = homes[id]
  const colors: Partial<Record<Site, [number, number]>> = {
    '0112931': [ivory, 0x889594],
    '0140225': [base, 0xaaba87],
    '0110221': [0x875444, 0x946551],
    '0151684': [0xc72438, 0xd02b3e],
    '0151065': [0x9b3945, 0xc95851],
    '0137561': [base, 0x283d6b],
    '0132495': [0x875137, 0xa96741],
    '0136809': [0x939d99, 0xa9b2b0],
    '0149688': [0x3b363b, 0x939ca9],
    '0150967': [0x928095, 0xa296ac],
    '0150149': [ivory, 0x768291],
  }
  const [frame, field] = colors[id] ?? [0xd0cec9, ivory],
    h = 2.188
  g.face('flat', frame, x - w / 2, y - 0.18, w, h + 0.18, 0.031)
  const timber = id === '0110221'
  const rows = timber ? 1 : id === '0149688' ? 4 : 5
  const cols = timber ? 1 : id === '0150914' ? 3 : 2
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const color = j === 3 && ['0151065', '0137561', '0131289'].includes(id) ? 0x4e515a : field
      const l = x - w / 2 + (i * w) / cols + 0.046,
        t = y + (h * j) / rows + 0.04
      if (id === '0137561') g.face('flat', ivory, l - 0.033, t - 0.026, w / cols - 0.026, h / rows - 0.025, 0.042)
      g.face('flat', color, l, t, w / cols - 0.092, h / rows - 0.077, 0.047)
      if (id === '0132495' && j === 4) {
        const cx = l + w / 4 - 0.046
        for (let k = 0; k < 8; k++) {
          const end = (a: number) => g.pt(cx + 0.516 * Math.cos(a), t + 0.02 + 0.285 * Math.sin(a), 0.053)
          const m = g.pt(cx, t + 0.02, 0.053),
            p = end((k * Math.PI) / 8),
            q = end(((k + 1) * Math.PI) / 8)
          g.b.triangle('flat', dark, m, p, q)
          if (near && k % 2 === 0) g.b.rod(frame, m, p, 0.025)
        }
      }
    }
  if (timber) {
    if (near) for (let u = x - w / 2 + 0.176; u < x + w / 2; u += 0.254) g.face('flat', frame, u, y, 0.014, h, 0.051)
    g.face('flat', 0xd2ac7f, x - 0.566, y + 1.489, 1.132, 0.451, 0.055)
    g.face('flat', dark, x - 0.534, y + 1.519, 1.068, 0.391, 0.061)
  }
  if (!near) return
  for (const side of [-1, 1]) {
    g.ledge(id === '0137561' ? ivory : frame, x + (side * w) / 2, y + h / 2, 0.052, h, 0.06, 0.053)
    if (['0112931', '0150149', '0131289', '0137561'].includes(id)) {
      g.face('flat', 0x73747a, x + (w * side) / 4 - 0.161, y + 0.125, 0.322, 0.155, 0.058)
      for (let j = 0; j < 4; j++)
        g.face('flat', 0x959598, x + (w * side) / 4 - 0.156, y + 0.13 + 0.04 * j, 0.312, 0.015, 0.066)
    }
    if (id === '0150149') {
      g.ledge(dark, x + side * (w / 2 + 0.191), y + 1.912, 0.165, 0.267, 0.151, 0.099)
      g.face('flat', 0xe7c49a, x + side * (w / 2 + 0.191) - 0.062, y + 1.845, 0.124, 0.15, 0.181)
    }
  }
}
function entrance(g: Wall, parts: Part[], id: Site, near: boolean) {
  const { entries, gate, ceiling } = homes[id]
  const [x, y, width, inset, style] = entries[0]
  const l = x - width / 2,
    r = x + width / 2
  const f = panel(g, l, r, -inset)
  const door =
    style === 'red'
      ? 0x982239
      : style === 'yellow'
        ? 0xb48b41
        : style === 'wood'
          ? 0x784e31
          : style === 'gray'
            ? 0x858e97
            : dark
  f.face('flat', 0x656765, 0, y - 0.172, width, ceiling - y + 0.172, 0.021)
  const w = width * (style === 'glass' ? 0.557 : 0.632),
    mid = width * (style === 'wood' ? 0.669 : style === 'glass' ? 0.611 : 0.5)
  f.face('flat', door, mid - w / 2, y, w, 2.064, 0.038)
  if (near) {
    if (style === 'glass') {
      f.face('flat', 0x26292c, mid - w / 2 - 0.182, y, 0.184, 2.073, 0.035)
      for (let j = 0; j < 5; j++) {
        for (const k of [0, 1])
          f.face(
            'flat',
            j === 4 ? 0x516379 : 0x939ca6,
            mid - w / 2 + 0.047 + (k * w) / 2,
            y + 0.084 + j * 0.389,
            w / 2 - 0.094,
            0.317,
            0.049,
          )
        f.face('flat', 0x778395, mid - w / 2 - 0.157, y + 0.084 + j * 0.389, 0.139, 0.317, 0.048)
      }
    }
    if (style === 'dark')
      for (let j = 0; j < 16; j++) f.face('flat', 0x383d40, mid - w / 2, y + 0.109 + j * 0.117, w, 0.018, 0.049)
    f.ledge(0xb59a74, mid - w * 0.399, y + 0.985, 0.062, 0.111, 0.07, 0.056)
    if (style === 'wood') {
      for (const side of [-1, 1])
        for (const j of [0, 1, 2])
          f.face('flat', 0x935937, mid + side * w * 0.234 - 0.203, y + 0.137 + j * 0.615, 0.406, 0.527, 0.049)
    }
    if (style !== 'glass') f.face('flat', 0x99948b, mid - 0.136, y + 1.315, 0.272, 0.063, 0.056)
  }
  if (id === '0152696') {
    g.ledge(ivory, x - 1.635, y + 1.027, 1.439, 2.094, 0.024, 0.075)
    if (near) {
      for (let j = 0; j < 10; j++) g.ledge(0xbcb8a9, x - 2.322 + 0.145 * j, y + 1.027, 0.028, 2.108, 0.036, 0.091)
      for (let j = 0; j < 15; j++) g.ledge(0xbcb8a9, x - 1.635, y + 0.138 * j, 1.449, 0.021, 0.031, 0.094)
      for (let j = 0; j < 9; j++)
        g.b.solid(
          'crown',
          j % 2 === 0 ? 0x434831 : 0x3d5134,
          ...g.pt(x - 2.322 + 0.411 * j, y + 2.132, 0.217),
          0.639,
          0.473,
          0.432,
        )
    }
  }
  if (!gate) return
  g.face('flat', homes[id].base, l, y + 2.223, width, ceiling - y - 2.223, 0.02)
  const steel = style === 'white' ? ivory : dark
  parts.push(volume(g, x, 0.021, width, 0.048, y - 0.172, y + 2.24))
  for (const offset of [-0.478, -0.243, 0.243, 0.478])
    g.ledge(steel, x + offset * width, y + 1.114, 0.029, 2.219, 0.036, 0.029)
  for (const rise of [0.094, 0.49, 1.65, 2.201]) g.ledge(steel, x, y + rise, width, 0.031, 0.032, 0.027)
  if (style === 'arch')
    for (const side of [l, r])
      g.b.triangle(
        'flat',
        homes[id].base,
        g.pt(side, y + 1.873, 0.054),
        g.pt(side, y + 2.315, 0.054),
        g.pt(side + (x - side) * 0.586, y + 2.315, 0.054),
      )
  if (!near) return
  for (let j = 0; j < 4; j++)
    for (const side of [-1, 1]) {
      const m = x + side * width * 0.235,
        t = y + 0.365 + j * 0.5
      for (let k = 0; k < 12; k++) {
        const p = (a: number) => g.pt(m + 0.222 * width * Math.cos(a), t + 0.256 * Math.sin(a), 0.037)
        g.b.rod(steel, p((k * Math.PI) / 6), p(((k + 1) * Math.PI) / 6), 0.016)
      }
    }
}
function upper(f: Wall, id: Site, right: boolean, near: boolean, parts: Part[]) {
  const { top, cap, paint, ceiling, drives } = homes[id]
  const w = span[id][right ? 1 : 0],
    x = f.len / 2
  const trim = id === '0140225' || id === '0151065' ? dark : ivory
  const pitched = ['0110221', '0151684', '0132495', '0150149'].includes(id)
  if (pitched) {
    const eave = top - 0.299
    if (right) {
      const peak = f.pt(x, cap, 0.097),
        back = f.pt(x, cap, -1.479),
        a = f.pt(0, eave, 0.097),
        b = f.pt(f.len, eave, 0.097)
      f.b.triangle('flat', id === '0110221' ? 0x826a58 : paint, a, b, peak)
      for (const side of [0, f.len]) {
        const end = side === 0 ? a : b
        f.b.quad('flat', 0x505153, end, peak, back, f.pt(side, eave, -1.479))
        f.b.rod(ivory, end, peak, 0.081)
      }
      for (let j = 0; j < 8; j++) {
        const run = f.len / 8
        parts.push(
          volume(f, run * (j + 0.5), -0.689, run, 1.578, top - 0.3, eave + ((cap - eave) * Math.min(j + 1, 8 - j)) / 4),
        )
      }
      if (near)
        for (let j = 1; j < 6; j++)
          f.face(
            'flat',
            id === '0110221' ? 0xc5b097 : ivory,
            (x * j) / 6 + 0.049,
            eave + ((cap - eave) * j) / 6,
            f.len * (1 - j / 6) - 0.098,
            0.022,
            0.104,
          )
    } else {
      const pt = (u: number, t: number) => f.pt(u, eave + (cap - eave) * t, 0.085 - 1.64 * t)
      f.b.quad('flat', 0x42464e, pt(0, 0), pt(f.len, 0), pt(f.len, 1), pt(0, 1))
      f.face('flat', id === '0132495' ? 0x653e34 : 0x454954, 0, eave, f.len, 0.307, 0.03)
      if (near) for (let j = 1; j < 4; j++) f.face('flat', 0x292d36, 0, eave + 0.071 * j, f.len, 0.012, 0.042)
      for (let j = 0; j < 7; j++)
        parts.push(
          volume(f, x, 0.085 - ((j + 0.5) * 1.64) / 7, f.len, 1.64 / 7, top - 0.3, eave + ((cap - eave) * (j + 1)) / 7),
        )
      if (near) for (let j = 1; j < 7; j++) f.b.rod(0x31353c, pt(0, j / 7), pt(f.len, j / 7), 0.024)
    }
    f.ledge(ivory, x, eave, f.len, 0.09, 0.155, 0.05)
  } else mass(f, parts, paint, 0, f.len, -0.253, 0.072, top - 0.097, cap - top + 0.097)
  if (near && ['0136809', '0152696'].includes(id)) boards(f, ceiling, top - ceiling, 0x979b99)
  if (right && id !== '0131289' && id !== '0140225' && id !== '0137561') {
    if (['0112931', '0149688'].includes(id))
      f.ledge(id === '0112931' ? 0x809e9f : 0x616b7b, x, ceiling + 0.133, f.len, 0.267, 0.043, 0.016)
    else
      for (const u of [0.376, 0.744, f.len - 0.744, f.len - 0.376])
        f.ledge(pitched ? 0x69635a : paint, u, ceiling - 0.087, 0.098, 0.195, 0.291, -0.205)
  }
  const tall = drives.length === 2
  const low = ceiling + (tall ? 1.002 : id === '0136809' ? 0.68 : id === '0152696' ? 0.865 : 0.751)
  const bars =
    id === '0140225' || (!right && ['0136809', '0110221'].includes(id))
      ? [0.233, 0.767]
      : id === '0112931'
        ? [right ? 0.697 : 0.303]
        : [0.5]
  const h = Math.min(1.882, top - low - (pitched ? 0.492 : 0.364))
  for (let j = 0; j < drives.length; j++)
    glass(
      f,
      x,
      low + j * 2.737,
      w,
      h,
      trim,
      bars,
      id === '0137561' || id === '0132495' || id === '0152696' ? 53 : right ? 57 : 49,
    )
  if ((!right && ['0132495', '0150967'].includes(id)) || (right && id === '0131289'))
    f.face('flat', trim, x - w / 2, low + h * 0.282, w, 0.059, 0.064)
  if (right && id === '0132495')
    for (const sign of [-1, 1])
      for (let j = 0; j < 7; j++)
        f.face('flat', 0x99aaa9, x + sign * (w / 2 + 0.203) - 0.179, low + (j * h) / 7, 0.358, h / 7 - 0.018, 0.028)
  if (id === '0137561')
    for (const center of [x * 0.304, x * 1.696]) {
      const end = (n: number) =>
        f.pt(center + 0.313 * Math.cos((n * Math.PI) / 2), low + h * 0.511 + 0.313 * Math.sin((n * Math.PI) / 2), 0.036)
      for (let j = 0; j < 4; j++) f.b.rod(ivory, end(j), end(j + 1), 0.05)
      f.face('flat', ivory, center - 0.047, low + h * 0.511 - 0.047, 0.093, 0.093, 0.039)
    }
  if (id === '0150149') {
    f.face('flat', ivory, x - w / 2, low + h / 2, w, 0.034, 0.064)
    if (near) for (const k of [1, 3]) f.face('flat', ivory, x - w / 2 + (w * k) / 4, low, 0.023, h, 0.063)
  }
  if (id === '0152696') {
    if (near)
      for (let j = -2; j <= 2; j++)
        f.b.solid(
          'crown',
          j % 2 === 0 ? 0x424933 : 0x4e603a,
          ...f.pt(x + j * w * 0.201, low + 0.098, 0.27),
          0.341,
          0.245,
          0.247,
        )

    const pt = (i: number, t: number) =>
      f.pt(x - w * 0.672 + (w * 1.344 * i) / 19, low + h + 0.099 - 0.321 * t, 0.054 + 0.536 * t)
    for (let j = 0; j < 19; j++) {
      const c = j % 2 === 0 ? 0x5d5d68 : ivory
      f.b.quad('flat', c, pt(j, 0), pt(j + 1, 0), pt(j + 1, 1), pt(j, 1))
      f.face('flat', c, x - w * 0.672 + (w * 1.344 * j) / 19, low + h - 0.31, (w * 1.344) / 19, 0.094, 0.59)
    }
  }
  if (id === '0152696' || id === '0110221' || (id === '0150914' && !right)) {
    const c = id === '0150914' ? ivory : dark
    f.ledge(c, x, low - 0.04, w + 0.415, 0.065, 0.414, 0.175)
    f.ledge(c, x, low + 0.431, w + 0.415, 0.042, 0.035, 0.386)
    if (near)
      for (let j = 0; j <= 13; j++)
        f.ledge(c, x + (w + 0.391) * (j / 13 - 0.5), low + 0.204, 0.021, 0.462, 0.021, 0.386)
  }
}
// Carry one concrete slope between neighboring sills. Each recess still
// has its own walkable strip behind the wall and a flat center at the door.
function apron(g: Wall, id: Site, access?: Access) {
  const home = homes[id]
  const openings = [...home.drives, ...home.entries].sort((a, b) => a[0] - b[0])
  const run = 1.324
  for (const [index, [cx, sill, width, inset = 0]] of openings.entries()) {
    const before = openings[index - 1],
      after = openings[index + 1]
    const start = before ? (before[0] + before[2] / 2 + cx - width / 2) / 2 : 0
    const end = after ? (after[0] - after[2] / 2 + cx + width / 2) / 2 : g.len
    const left = before ? (before[1] + sill) / 2 : sill
    const right = after ? (after[1] + sill) / 2 : sill
    const points: V[] = [],
      indices: number[] = []
    const cols = 8
    for (let i = 0; i <= 9; i++) {
      const t = i === 0 ? 0 : (i - 1) / 8
      const d = i === 0 ? -inset : 0.386 + run * t
      for (let j = 0; j <= cols; j++) {
        const fraction = (j * 2) / cols - 1
        const x = cx + fraction * (fraction < 0 ? cx - start : end - cx)
        const fall = Math.max(0, Math.abs(fraction) * 1.5 - 0.5)
        const level = sill + fall * ((fraction < 0 ? left : right) - sill)
        const edge = Math.min(1, x / 0.373, (g.len - x) / 0.373)
        const ground = g.b.at(...point(g, x, d)) + 0.026
        const y = ground + Math.max(0, level - ground) * edge * (1 - t)
        const k = points.length
        points.push(g.pt(x, y, d))
        if (i && j) {
          const a = k - cols - 2
          indices.push(a, k - 1, k, a, k, a + 1)
          if (i === 6) g.b.rod(0x817e78, points[k - 1], points[k], 0.011)
        }
      }
    }
    for (let i = 0; i < indices.length; i += 3)
      g.b.triangle('flat', 0xaca9a1, points[indices[i]], points[indices[i + 1]], points[indices[i + 2]])
    if (access) {
      const mesh = new BufferGeometry()
        .setAttribute('position', new Float32BufferAttribute(points.flat(), 3))
        .setIndex(indices)
      access.colliders.push(access.walker.ground(new Mesh(mesh, [])))
      mesh.dispose()
    }
  }
}
export function bernalNext16(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { at, vertices, wall, top, left, right, ceiling, paint, base, entries, drives } = homes[id]
  if (item.p.length !== vertices || item.p[0][0] !== at[0] || item.p[0][1] !== at[1]) return
  const p = [...item.p.slice(wall), ...item.p.slice(0, wall)]
  const g = new Wall(b, ...p[0], ...p[1]),
    L = g.len
  const parts: Part[] = []
  const [x, y, width, inset] = entries[0]
  const l = x - width / 2,
    r = x + width / 2
  const ring = [
    point(g, 0, 0),
    point(g, l, 0),
    point(g, l, -inset),
    point(g, r, -inset),
    point(g, r, 0),
    point(g, L, 0),
    ...p.slice(2),
  ]
  shell(b, parts, ring, item.base - 1, ceiling, base)
  entrance(g, parts, id, near)
  for (const [cx, sill, w] of drives) drive(g, id, cx, sill, w, near)
  if (near && id === '0136809') {
    boards(g, y, ceiling - y, 0x8d9294, 0, l)
    boards(g, y, ceiling - y, 0x8d9294, r, L)
  }
  const split = L * (id === '0131289' ? 0.46 : id === '0140225' ? 0.41 : 0.487)
  const footprint = [
    point(g, 0, left),
    point(g, split, left),
    point(g, split, right),
    point(g, L, right),
    ...p.slice(2),
  ]
  shell(b, parts, footprint, ceiling, top, paint)
  roof(b, footprint, ceiling, base)
  upper(panel(g, 0, split, left), id, false, near, parts)
  upper(panel(g, split, L, right), id, true, near, parts)
  if (['0150914', '0152696', '0149688', '0150967', '0132495', '0151065', '0151684'].includes(id)) {
    const pot = id === '0151684' || id === '0151065'
    for (const [u, v] of [
      [drives[0][0] + drives[0][2] / 2 + 0.124, l - 0.096],
      [r + 0.092, L - 0.066],
    ]) {
      const mid = (u + v) / 2,
        w = Math.min(v - u, pot ? 0.489 : 1.884)
      if (w < 0.223) continue
      const h = id === '0150967' ? 0.584 : pot ? 0.382 : 0.245
      mass(
        g,
        parts,
        id === '0132495' || pot ? 0x995640 : 0xa69e91,
        mid - w / 2,
        mid + w / 2,
        0.044,
        0.592,
        y - 0.359,
        h + 0.359,
      )
      if (id !== '0132495')
        for (const j of [-1, 0, 1])
          g.b.solid(
            'crown',
            j === 0 ? 0x3f4b37 : 0x51583b,
            ...g.pt(mid + j * w * 0.254, y + h + 0.302, 0.35),
            w * 0.613,
            pot ? 0.573 : 1.017,
            0.662,
          )
    }
  }
  apron(g, id, near ? route : undefined)
  return recordProfile(item, parts)
}
