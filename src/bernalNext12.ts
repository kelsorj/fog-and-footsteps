// Peralta between Powhattan and Mayflower. A row of wide garages with
// left entries gives way to narrower houses on the level part of the hill.
import { type Batch, type Building, type V, Wall, cell, roof } from './geometry'
import { ivory, point, panel, shell, volume, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const homes = {
  '0120890': {
    at: [-842.83, 5459.5],
    wall: 0,
    top: 66.82,
    cap: 66.98,
    edge: 0.83,
    paint: 0x6b91b2,
    base: 0x7393ab,
    trim: 0x213c59,
    door: 1.39,
    sill: 61.14,
    inset: 0.65,
    gate: true,
    drive: 5.66,
    width: 2.78,
    slab: 61.3,
  },
  '0146492': {
    at: [-842.83, 5459.5],
    wall: 3,
    top: 66.82,
    cap: 67,
    edge: 0.72,
    paint: 0xafa799,
    base: 0xaba89f,
    trim: 0x8c8374,
    door: 6.22,
    sill: 60.86,
    inset: 0.74,
    gate: true,
    drive: 1.96,
    width: 2.65,
    slab: 60.77,
  },
  '0139614': {
    at: [-844.44, 5466.87],
    wall: 3,
    top: 66.64,
    cap: 67.08,
    edge: 0.81,
    paint: 0x689476,
    base: 0xabcfc1,
    trim: ivory,
    door: 6.49,
    sill: 60.79,
    inset: 0.73,
    gate: true,
    drive: 1.99,
    width: 2.68,
    slab: 60.74,
  },
  '0143379': {
    at: [-846.07, 5474.51],
    wall: 3,
    top: 66.5,
    cap: 66.59,
    edge: 0.53,
    paint: 0xa56841,
    base: 0xebece5,
    trim: 0x22252b,
    door: 6.81,
    sill: 61.05,
    inset: 1.21,
    gate: false,
    drive: 4.24,
    width: 2.66,
    slab: 61.07,
  },
  '0154305': {
    at: [-853.44, 5503.96],
    wall: 0,
    top: 69.03,
    cap: 69.56,
    edge: 1.18,
    paint: 0xb3b7b6,
    base: 0xa5a7a5,
    trim: 0x282f35,
    door: 0.943,
    sill: 60.36,
    inset: 0.47,
    gate: false,
    drive: 5.815,
    width: 2.85,
    slab: 61.09,
  },
  '0135320': {
    at: [-863.68, 5501.63],
    wall: 2,
    top: 65.05,
    cap: 64.72,
    edge: 1.29,
    paint: 0x586875,
    base: 0x535f66,
    trim: ivory,
    door: 1.14,
    sill: 58.27,
    inset: 0.54,
    gate: true,
    drive: 4.57,
    width: 4.72,
    slab: 58.84,
  },
  '0139936': {
    at: [-865.89, 5509],
    wall: 2,
    top: 63.08,
    cap: 63.22,
    edge: 1.25,
    paint: 0xe4e7e1,
    base: 0xd9dfdb,
    trim: 0xd5dcde,
    door: 1.062,
    sill: 56.95,
    inset: 0.65,
    gate: false,
    drive: 4.56,
    width: 4.54,
    slab: 57.26,
  },
  '0147704': {
    at: [-856.12, 5519.14],
    wall: 3,
    top: 61.56,
    cap: 61.71,
    edge: 1.51,
    paint: 0x888e8e,
    base: 0x98988f,
    trim: ivory,
    door: 1.16,
    sill: 55.62,
    inset: 1.12,
    gate: false,
    drive: 4.63,
    width: 4.62,
    slab: 56.04,
  },
  '0135516': {
    at: [-868.74, 5523.94],
    wall: 2,
    top: 60.26,
    cap: 60.39,
    edge: 1.33,
    paint: 0xb9d49d,
    base: 0xbad3a5,
    trim: ivory,
    door: 1.183,
    sill: 54.19,
    inset: 0.68,
    gate: true,
    drive: 4.69,
    width: 4.77,
    slab: 54.69,
  },
  '0139567': {
    at: [-870.54, 5531.44],
    wall: 2,
    top: 59.18,
    cap: 59.32,
    edge: 1.5,
    paint: 0xb2b3af,
    base: 0xe0e0db,
    trim: ivory,
    door: 1.16,
    sill: 53,
    inset: 0.685,
    gate: true,
    drive: 4.58,
    width: 4.71,
    slab: 53.46,
  },
  '0105218': {
    at: [-875.54, 5538.1],
    wall: 2,
    top: 58.02,
    cap: 58.17,
    edge: 1.3,
    paint: 0xb8cccf,
    base: 0xc2d2d6,
    trim: ivory,
    door: 1.19,
    sill: 51.88,
    inset: 0.79,
    gate: true,
    drive: 4.63,
    width: 4.63,
    slab: 52.3,
  },
  '0142609': {
    at: [-862.68, 5548.89],
    wall: 3,
    top: 60.01,
    cap: 60.09,
    edge: 1.09,
    paint: 0xc58644,
    base: 0xb79566,
    trim: 0x925a33,
    door: 1.08,
    sill: 50.83,
    inset: 1.86,
    gate: false,
    drive: 4.56,
    width: 4.72,
    slab: 51.09,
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

function glass(
  g: Wall,
  x: number,
  y: number,
  w: number,
  h: number,
  trim: number,
  bars: number[],
  pattern = 51,
  grid = 0,
) {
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
  if (grid) {
    for (let i = 1; i < grid; i++) g.face('flat', ivory, l + (w * i) / grid, y, 0.012, h, 0.058)
    for (let i = 1; i < 5; i++) g.face('flat', ivory, l, y + (h * i) / 5, w, 0.012, 0.059)
  }
  g.ledge(trim, x, y, w + 0.018, 0.043, 0.097, 0.052)
}
function diamond(g: Wall, x: number, y: number, w: number, h: number, trim: number) {
  for (const i of [-1, 1])
    for (const j of [-1, 1]) g.b.rod(trim, g.pt(x + i * w, y, 0.074), g.pt(x, y + j * h, 0.074), 0.033)
}
function boards(g: Wall, y: number, h: number, tint: number, u = 0, r = g.len, vertical = false) {
  if (vertical) for (let x = u + 0.106; x < r - 0.014; x += 0.114) g.face('flat', tint, x, y, 0.013, h, 0.012)
  else for (let t = y + 0.166; t < y + h; t += 0.166) g.face('flat', tint, u, t, r - u, 0.014, 0.013)
}

function northern(g: Wall, id: Site, near: boolean) {
  const { top, trim } = homes[id],
    y = top - 2.183
  const blue = id === '0120890',
    taupe = id === '0146492',
    green = id === '0139614'
  if (near) {
    const shade = blue ? 0x4e6c8d : taupe ? 0x887e72 : green ? 0x4c775a : 0x815236
    boards(g, top - 2.92, 2.91, shade, 0, taupe ? g.len / 2 : g.len)
    if (taupe) boards(g, top - 2.92, 2.91, shade, g.len / 2, g.len, true)
  }
  for (const right of [false, true]) {
    const x = right ? g.len - 1.92 : 1.92
    const w = right ? (blue ? 1.72 : taupe ? 2.69 : green ? 2.44 : 2.37) : blue ? 2.49 : green ? 1.79 : 1.86
    const split = w > 2.2 ? [0.234, 0.766] : [0.5]
    glass(g, x, y, w, 1.528, blue || taupe ? ivory : trim, split, right ? 53 : 51)
    if (green || taupe) {
      for (let u = x - w / 2 + 0.083; u < x + w / 2 - 0.09; u += 0.067)
        g.face('flat', green ? 0xc7cdbe : 0xbab9b3, u, y + 0.066, 0.039, 1.383, 0.054)
    }
    if (blue || taupe) {
      for (const sign of [-1, 1]) {
        g.ledge(trim, x + sign * (w / 2 + 0.036), y + 0.763, 0.082, 1.686, 0.133, 0.054)
        g.ledge(trim, x, y + 0.763 + sign * 0.803, w + 0.142, 0.086, 0.133, 0.054)
      }
    }
    if (green && !right)
      for (const sign of [-1, 1]) {
        const a = x + sign * 1.094
        g.ledge(ivory, a, y + 0.764, 0.34, 1.51, 0.064, 0.026)
        for (const dy of [0.418, 0.765, 1.107]) diamond(g, a, y + dy, 0.056, 0.048, 0x50655b)
      }
  }
  if (blue || taupe || green)
    g.ledge(blue ? trim : 0x888c82, g.len / 2, top - 1.442, 0.05, 2.882, 0.101, 0.081)
}

// Three levels on each corner of the lower group, with a two-story white
// frame over the uphill garage and short clerestories on the ochre house.
function taller(f: Wall, id: Site, near: boolean) {
  const { top, trim } = homes[id]
  if (id === '0142609') {
    if (near) boards(f, top - 5.936, 5.92, 0xaf7337)
    for (const x of [1.265, f.len - 1.26]) {
      const left = x < 2
      for (const upper of [false, true]) {
        const y = top - (upper ? (left ? 1.548 : 2.03) : 4.77),
          w = left ? 2.145 : 1.971
        glass(
          f,
          x,
          y,
          w,
          upper ? (left ? 0.777 : 1.102) : 1.354,
          ivory,
          left ? [0.333, 0.667] : [0.5],
          upper ? 52 : 54,
          near && upper && left ? 7 : 0,
        )
        f.ledge(trim, x, y, w + 0.118, 0.069, 0.164, 0.056)
        if (!left && near)
          for (let j = 1; j < 15; j++)
            f.face('flat', 0xd2d7cf, x - w / 2 + 0.08, y + j * 0.071, w - 0.16, 0.017, 0.053)
      }
    }
    return
  }
  f.face('flat', 0x887f73, 0, top - 5.36, 2.13, 5.371, 0.006)
  if (near) boards(f, top - 5.36, 5.361, 0x655e57, 0, 2.13)
  for (const y of [top - 5.31, top - 2.547]) {
    glass(f, 0.783, y + 0.25, 1.207, 1.151, trim, [0.346], 55)
    glass(f, 3.368, y, 0.885, 2.239, trim, [], 54)
    f.face('flat', trim, 2.941, y + 0.539, 0.857, 0.049, 0.071)
  }
  const bay = panel(f, 3.875, f.len - 0.26, 0.428)
  bay.face('flat', ivory, 0, top - 5.993, bay.len, 5.988, 0.01)
  for (const y of [top - 5.24, top - 2.471]) {
    glass(bay, bay.len / 2 + 0.084, y, bay.len - 0.384, 2.343, trim, [0.28], 53)
    bay.face('flat', dark, 0.274, y + 0.611, y < top - 3 ? 0.91 : bay.len - 0.36, 0.053, 0.073)
  }
  for (const x of [3.882, f.len - 0.26]) f.ledge(ivory, x, top - 3, 0.1, 5.991, 0.46, 0.216)
  for (let i = 0; i < 5; i++) f.ledge(0x808482, 1.066, top - 0.316 + i * 0.145, 2.1, 0.02, 0.032, 0.033)
}

function southern(f: Wall, id: Site, near: boolean) {
  const { top, trim, paint } = homes[id]
  if (id === '0139936') {
    for (const x of [1.947, f.len - 1.947]) {
      glass(f, x, top - 2.116, 2.956, 1.606, trim, [], 53)
      f.ledge(trim, x, top - 1.713, 2.949, 0.051, 0.069, 0.068)
      f.face('flat', trim, x, top - 2.114, 0.053, 0.389, 0.059)
    }
    // The lower right awning pane is open in the street panorama.
    const a = f.pt(4.449, top - 1.71, 0.091),
      b = f.pt(5.826, top - 1.71, 0.091)
    const c = f.pt(5.826, top - 2.069, 0.292),
      d = f.pt(4.449, top - 2.069, 0.292)
    f.b.quad('flat', 0x849ca7, d, c, b, a)
    for (const [p, q] of [
      [a, d],
      [d, c],
      [c, b],
    ])
      f.b.rod(trim, p, q, 0.033)
    return
  }
  const five = id === '0139567',
    six = id === '0147704'
  if (five || six) {
    const n = five ? 5 : 6,
      step = (f.len - (five ? 1.032 : 0.68)) / n,
      left = five ? 0.176 : 0.34
    if (six) {
      f.face('flat', 0x737878, 0, top - 3.054, f.len, 0.887, 0.008)
      if (near) boards(f, top - 3.054, 0.887, 0x51565b)
    }
    for (let i = 0; i < n; i++) {
      const x = left + (i + 0.5) * step
      glass(f, x, top - 2.184, step - (five ? 0.026 : 0.147), 1.526, trim, [0.5], 51 + (i % 3))
      if (five) f.ledge(ivory, x - step / 2, top - 1.545, 0.072, 3.089, 0.092, 0.062)
    }
    if (five) {
      f.ledge(ivory, left + step * n, top - 1.545, 0.072, 3.089, 0.092, 0.062)
      if (near) boards(f, top - 3.04, 3.018, 0x8f9691, left + step * n, f.len, true)
    }
    return
  }
  const green = id === '0135516',
    grid = id === '0105218'
  if (near) {
    if (green) boards(f, top - 3.06, 3.05, 0x9ab387, 0, f.len, true)
    if (grid) boards(f, top - 2.078, 1.936, 0x95aab0, 3.313, 4.211, true)
  }
  for (const x of [1.941, f.len - 1.939])
    glass(f, x, top - 2.201, 2.842, 1.53, ivory, [0.248, 0.752], green ? 54 : 52, grid && near ? 10 : 0)
  if (grid) {
    for (let x = 0.356; x < f.len - 0.312; x += 0.392)
      f.ledge(ivory, x, top - 0.271, 0.055, 0.107, 0.619, 0.301)
    f.ledge(ivory, f.len / 2, top - 0.257, f.len - 0.554, 0.136, 0.074, 0.61)
  }
  if (green) f.ledge(paint, f.len / 2, top - 3.076, f.len, 0.049, 0.103, 0.061)
}

function garage(g: Wall, id: Site, near: boolean) {
  const { drive: x, width: w, slab: y, trim } = homes[id]
  const [cols, rows, body, frame, lights] = {
    '0120890': [1, 5, 0x6a89a8, trim, -1],
    '0146492': [2, 5, 0x786a5d, 0x685a4c, -1],
    '0139614': [2, 5, 0x546e64, ivory, -1],
    '0143379': [2, 4, 0x4a6875, dark, -1],
    '0154305': [1, 5, 0x817b75, 0x716e69, -1],
    '0135320': [4, 1, 0x534d4a, 0x413d39, 0],
    '0139936': [1, 4, 0xd2d9dc, 0xc6ced0, -1],
    '0147704': [3, 4, 0x847e74, 0x736e65, -1],
    '0135516': [4, 5, 0xe9e9e5, 0xbbbcb9, -1],
    '0139567': [4, 5, 0xbeb9b1, 0xaaa49c, -1],
    '0105218': [4, 5, 0xd7d9d9, 0xb8bdbf, -1],
    '0142609': [4, 5, 0xeaeae7, 0xbfc2c0, 4],
  }[id]
  const l = x - w / 2
  g.face('flat', frame, l - 0.076, y - 0.33, w + 0.152, 2.566, 0.016)
  const gap = id === '0139614' ? 0.049 : id === '0143379' ? 0.038 : 0.014
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const left = l + (i * w) / cols,
        bottom = y + (j * 2.149) / rows
      if (rows === 1) {
        if (!i) g.face('flat', body, l, y, w, 2.16, 0.03)
      } else
        g.face(
          'flat',
          j === lights ? dark : body,
          left + gap,
          bottom + gap,
          w / cols - 2 * gap,
          2.149 / rows - 2 * gap,
          0.041,
        )
      if (rows === 1) g.face('flat', dark, left + 0.066, y + 1.782, w / cols - 0.132, 0.317, 0.05)
      if (
        near &&
        j === 0 &&
        cols > 1 &&
        (i === 0 || i === cols - 1) &&
        id !== '0143379' &&
        id !== '0139614' &&
        id !== '0135516' &&
        rows > 1
      )
        g.face('flat', 0x676965, left + w / (2 * cols) - 0.145, y + 0.12, 0.29, 0.124, 0.053)
    }
  if (id === '0154305') g.face('flat', dark, l + 0.264, y + 0.73, 0.513, 0.061, 0.059)
}

function entry(g: Wall, id: Site, parts: Part[], near: boolean) {
  const { door: x, sill: y, inset, gate } = homes[id]
  const f = panel(g, 0, g.len, -inset)
  const leaf =
    id === '0147704'
      ? 0x8a543a
      : id === '0139936'
        ? ivory
        : id === '0154305'
          ? 0x573b32
          : id === '0105218'
            ? 0x6e332f
            : id === '0135320'
              ? 0xb1b6b3
              : 0x454748
  f.face('flat', dark, x - 0.741, y - 0.238, 1.482, 2.532, 0.019)
  f.face('flat', leaf, x - 0.475, y, 0.95, 2.112, 0.039)
  if (id === '0142609') diamond(f, x, y + 1.067, 0.393, 0.982, dark)
  if (id === '0135320')
    for (let j = 0; j < 6; j++) f.face('flat', dark, x - 0.338, y + 0.312 + 0.301 * j, 0.661, 0.036, 0.068)
  if (id === '0139936' || id === '0154305') f.face('flat', 0x51626a, x - 0.452, y + 1.92, 0.904, 0.187, 0.057)
  if (id === '0105218')
    for (let i = 0; i < 3; i++)
      f.face('flat', 0x94a4ae, x - 0.338 + 0.229 * i, y + 1.638, 0.206, 0.227, 0.066)
  f.ledge(id === '0139936' ? dark : ivory, x + 0.367, y + 1.052, 0.036, 0.201, 0.057, 0.076)
  if (!gate) return
  const color = id === '0120890' || id === '0135320' ? 0xadaeaf : dark
  const horizontal = id === '0120890'
  for (const sign of [-1, 1]) g.ledge(color, x + sign * 0.722, y + 1.104, 0.038, 2.208, 0.048, 0.021)
  for (const h of [0.036, 2.161]) g.ledge(color, x, y + h, 1.474, 0.04, 0.048, 0.021)
  if (horizontal) for (let j = 1; j < 23; j++) g.ledge(color, x, y + 0.093 * j, 1.449, 0.018, 0.023, 0.025)
  else if (id === '0146492' || id === '0139614') {
    for (let j = 0; j < 14; j++) g.ledge(color, x - 0.659 + j * 0.102, y + 1.103, 0.019, 2.159, 0.035, 0.03)
  } else {
    for (const sign of [-1, 1]) {
      const a = x + sign * 0.481
      g.ledge(color, a, y + 1.103, 0.024, 2.149, 0.028, 0.034)
      for (let h = 0.244; h < 2.04; h += 0.416) diamond(g, a + sign * 0.111, y + h, 0.099, 0.178, color)
    }
    if (id !== '0135320') {
      for (const sign of [-1, 1])
        for (const side of [-1, 1]) {
          const center = g.pt(x, y + 1.07, 0.04)
          const bend = g.pt(x + side * 0.393, y + 1.07 + sign * 0.574, 0.049)
          g.b.rod(color, center, bend, 0.027)
          g.b.rod(color, bend, g.pt(x, y + 1.07 + sign * 0.956, 0.049), 0.024)
          if (near)
            for (let j = 0; j < 11; j++) {
              const at = (i: number) =>
                g.pt(
                  x + side * (0.233 + 0.154 * Math.cos((i * Math.PI) / 6)),
                  y + 1.072 + sign * (0.795 + 0.146 * Math.sin((i * Math.PI) / 6)),
                  0.054,
                )
              g.b.rod(color, at(j), at(j + 1), 0.017)
            }
        }
    }
  }
  parts.push(volume(g, x, 0.021, 1.47, 0.048, y - 0.136, y + 2.19))
}

function solar(g: Wall, parts: Part[]) {
  // Across the array the raised returns climb from 63.8 to 64.1 m.
  const at = (u: number, d: number) => g.pt(u, 63.8 + 0.107 * (u - 0.4), -d)
  for (let j = 0; j < 6; j++) {
    const back = 0.239 + 1.287 * j
    g.b.quad('flat', 0x465867, at(0.4, back), at(3.238, back), at(3.238, back + 1.25), at(0.4, back + 1.25))
    for (const d of [back, back + 1.25]) g.b.rod(0x8b9693, at(0.4, d), at(3.238, d), 0.04)
    for (const x of [0.4, 1.82, 3.238]) {
      g.b.rod(0x8b9693, at(x, back), at(x, back + 1.25), 0.035)
      g.b.rod(0x777f7e, at(x, back + 0.48), g.pt(x, 63.08, -back - 0.48), 0.046)
    }
  }
  parts.push(volume(g, 1.819, -4.075, 2.838, 7.672, 63.08, 64.1))
}
function whiteBay(g: Wall, parts: Part[], base: number, near: boolean) {
  const { top, paint } = homes['0135320']
  const f = panel(g, 0, g.len, 0.113)
  if (near) boards(f, base, top - base, 0x435363)
  glass(f, 2.04, top - 2.31, 2.93, 1.421, ivory, [0.218, 0.782], 53)
  mass(g, parts, 0xd6e0e1, 4.003, g.len, 0.071, 1.183, base, 64.65 - base)
  const bay = panel(g, 4.003, g.len, 1.183)
  if (near) boards(bay, base, 64.65 - base, 0xb4c3c4)
  glass(bay, bay.len / 2, top - 2.31, 2.88, 1.421, ivory, [0.218, 0.782], 52)
  const side = new Wall(g.b, ...point(g, 4.003, 0.113), ...point(g, 4.003, 1.183))
  glass(side, 0.54, top - 2.31, 0.667, 1.421, ivory, [], 51)
  mass(g, parts, paint, 0.035, g.len - 0.16, -10.75, -6.42, top, 66.34 - top)
}
function sideWindows(g: Wall, near: boolean) {
  if (near) boards(g, 54.07, 5.911, 0xad6b34)
  for (const [x, y, width, height] of [
    [1.973, 57.94, 2.142, 0.868],
    [4.055, 56.421, 0.713, 1.495],
    [g.len - 1.27, 57.94, 2.13, 0.853],
    [g.len - 1.27, 55.051, 2.12, 1.22],
    [1.64, 53.838, 1.449, 1.068],
  ])
    glass(g, x, y, width, height, ivory, [0.5], 54)
}

// On the downhill side the road falls over half a meter across a drive.
// Blend both edges into the existing slope so there is no step across
// the sidewalk, including the tight approach under the white bay.
function approach(
  g: Wall,
  cx: number,
  sill: number,
  width: number,
  inset: number,
  run: number,
  access?: Access,
) {
  const points: V[] = [],
    indices: number[] = []
  const cols = 8
  for (let i = 0; i <= 9; i++) {
    const t = i === 0 ? 0 : (i - 1) / 8
    const d = i === 0 ? -inset : 0.354 + run * t
    for (let j = 0; j <= cols; j++) {
      const x = cx + width * (j / cols - 0.5)
      const edge = Math.min(1, (Math.min(j, cols - j) * width) / (cols * 0.49))
      const ground = g.b.at(...point(g, x, d)) + 0.026
      const y = ground + Math.max(0, sill - ground) * edge * (1 - t)
      const k = points.length
      points.push(g.pt(x, y, d))
      if (i && j) {
        const a = k - cols - 2
        indices.push(a, k - 1, k, a, k, a + 1)
        if (i === 4 || i === 7) g.b.rod(0x867f75, points[k - 1], points[k], 0.012)
      }
    }
  }
  for (let i = 0; i < indices.length; i += 3)
    g.b.triangle('flat', 0xb4aea6, points[indices[i]], points[indices[i + 1]], points[indices[i + 2]])
  if (access) {
    const mesh = new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(points.flat(), 3))
      .setIndex(indices)
    access.colliders.push(access.walker.ground(new Mesh(mesh, [])))
    mesh.dispose()
  }
}

// Keep the driveway slopes within the sidewalk edge. The upper row
// includes three trees sitting close to the line of the west curb.
export function bernalNext12(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { at, wall, top, cap, edge, paint, base, door, sill, drive, width, slab, inset } = homes[id]
  if (item.p.length !== (id === '0120890' ? 6 : 4) || item.p[0][0] !== at[0] || item.p[0][1] !== at[1]) return
  const p = [...item.p.slice(wall), ...item.p.slice(0, wall)]
  const g = new Wall(b, ...p[0], ...p[1]),
    parts: Part[] = []
  const north = id === '0120890' || id === '0146492' || id === '0139614' || id === '0143379'
  const tall = id === '0142609' || id === '0154305'
  const white = id === '0135320',
    modern = id === '0154305'
  const ceiling = top - (tall ? 5.936 : north ? 2.92 : white ? 3.536 : 3.094)
  const l = door - 0.739,
    r = door + 0.739
  shell(
    b,
    parts,
    [p[0], point(g, l, 0), point(g, l, -inset), point(g, r, -inset), point(g, r, 0), ...p.slice(1)],
    item.base - 1,
    ceiling,
    base,
  )
  const lip = id === '0135516' || id === '0139567' ? 0.498 : 0.086
  const out = white ? 0.113 : edge - lip
  const f = panel(g, 0, g.len, out)
  const footprint = [point(f, 0, 0), point(f, g.len, 0), ...p.slice(2)]
  shell(b, parts, footprint, ceiling, top, paint)
  roof(b, footprint, ceiling, base)
  const belt = white ? 64.57 : top - 0.107
  mass(g, parts, paint, 0, g.len, -0.48, edge, belt, cap - belt)
  g.ledge(north ? 0x666866 : 0xc1c5c0, g.len / 2, cap - 0.024, g.len, 0.053, 0.226, edge - 0.088)
  if (north) northern(f, id, near)
  else if (tall) {
    taller(f, id, near)
    if (modern) {
      parts.push(volume(f, (3.875 + f.len - 0.26) / 2, 0.214, f.len - 4.135, 0.428, ceiling, top))
      g.face('flat', dark, 2.496, 60.41, 0.586, 1.881, 0.041)
      for (const x of [2.271, 2.944, 3.617, 7.418]) {
        b.solid('crown', 0x405338, ...g.pt(x, 61.087, 0.459), 0.622, 1.18, 0.74)
      }
      mass(g, parts, 0x717753, 1.896, 3.935, 0.012, 0.721, 59.97, 0.778)
    } else {
      sideWindows(new Wall(b, ...footprint[3], ...footprint[0]), near)
      const side = new Wall(b, ...p[3], ...p[0])
      glass(side, side.len - 1.092, 51.604, 1.102, 0.917, ivory, [], 55, near ? 5 : 0)
    }
  } else if (white) whiteBay(g, parts, ceiling, near)
  else southern(f, id, near)
  if (id === '0139936') {
    solar(g, parts)
    for (const x of [1.924, g.len - 0.477]) {
      for (let i = 0; i < 6; i++)
        g.ledge(0xd7dedc, x + (i - 2.5) * 0.084, ceiling - 1.302, 0.044, 2.604, 0.098, 0.074)
      const start = x < 3 ? 56.59 : 57.452
      mass(g, parts, ivory, x - 0.316, x + 0.316, 0, 1.082, start - 0.442, 0.757)
      b.solid('crown', 0x777b45, ...g.pt(x, start + 0.46, 0.57), 0.624, 0.417, 0.888)
    }
    for (let j = 0; j < 2; j++)
      g.ledge(j ? 0xb98d73 : 0xa79c90, door, sill - 0.083 - j * 0.134, 1.424, 0.116, 0.27, 0.731 + j * 0.27)
  }
  if (!north && !modern && !white && id !== '0139936') {
    for (const x of [0.158, 1.963, g.len - 0.162])
      g.ledge(ivory, x, ceiling - 0.092, 0.135, 0.208, out, 0.5 * out)
  }
  if (id === '0135516' || id === '0139567')
    for (const x of [1.48, 3.778, 6.11])
      for (const dx of [-0.083, 0.083]) g.ledge(dark, x + dx, belt - 0.012, 0.112, 0.028, 0.18, edge - 0.224)
  if (id === '0143379' || id === '0139614' || id === '0120890') {
    for (const x of id === '0143379' ? [0.652, 2.019] : id === '0139614' ? [0.304, 3.722] : [3.81, 7.196])
      diamond(g, x, slab + 1.536, 0.142, 0.154, north && id === '0139614' ? ivory : dark)
  }
  const stacks: Partial<Record<Site, number[]>> = {
    '0147704': [0.496, 4.478, 62.87],
    '0135516': [0.786, 5.591, 61.67],
    '0139567': [0.655, 5.459, 60.64],
  }
  const stack = stacks[id]
  if (stack) {
    const [x, d, high] = stack
    mass(g, parts, base, x - 0.293, x + 0.293, -d - 0.32, -d + 0.32, top, high - top)
  }
  garage(g, id, near)
  entry(g, id, parts, near)
  const access = near ? route : undefined
  const run = white ? 0.929 : id === '0135516' || id === '0139567' ? 1.079 : modern ? 2.68 : 1.879
  approach(g, drive, slab, width, 0, run, access)
  approach(g, door, sill, 1.459, inset, run, access)
  return recordProfile(item, parts)
}
