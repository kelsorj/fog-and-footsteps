// The measured wall line is set back from the original east Peralta rings.
// Build the upper rooms out to the lidar eaves without moving the street.
import { type Batch, type Building, type V, Wall, cell, roof } from './geometry'
import { ivory, point, panel, shell, volume, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const homes = {
  '0025145': {
    at: [-797.35, 5368.0],
    vertices: 12,
    wall: 8,
    top: 75.22,
    front: 2.514,
    face: 1.304,
    edge: 0.694,
    ceiling: 69.914,
    cap: 75.3,
    paint: 0xe5e1cf,
    base: 0xdcdac9,
    entries: [
      [7.04, 67.102, 1.15, 0.65, 'grille'],
      [8.226, 67.049, 1.15, 0.65, 'grille'],
    ],
    drives: [
      [1.812, 67.522, 2.803],
      [4.864, 67.256, 2.836],
      [10.387, 66.982, 2.792],
      [13.532, 66.914, 2.796],
    ],
  },
  '0030026': {
    at: [-799.44, 5370.82],
    vertices: 8,
    wall: 1,
    top: 74.86,
    front: 2.524,
    face: 1.231,
    edge: 1.128,
    ceiling: 69.165,
    cap: 74.97,
    paint: 0x46606a,
    base: 0x374b53,
    entries: [
      [6.892, 66.209, 1.112, 0.723, 'slats'],
      [8.039, 66.099, 1.112, 0.723, 'slats'],
    ],
    drives: [
      [1.779, 66.709, 2.694],
      [4.737, 66.391, 2.751],
      [10.163, 65.916, 2.753],
      [13.163, 65.619, 2.655],
    ],
  },
  '0136408': {
    at: [-813.2, 5383.2],
    vertices: 4,
    wall: 0,
    top: 73.09,
    front: 2.578,
    face: 1.289,
    edge: 1.01,
    ceiling: 67.852,
    cap: 73.14,
    paint: 0xa09db5,
    base: 0xc9c3af,
    entries: [[1.112, 65.331, 1.148, 0.431, 'brown']],
    drives: [
      [3.234, 65.079, 2.672],
      [6.098, 64.839, 2.671],
    ],
  },
  '0024364': {
    at: [-815.02, 5390.68],
    vertices: 8,
    wall: 0,
    top: 72.82,
    front: 2.803,
    face: 1.608,
    edge: 0.838,
    ceiling: 66.898,
    cap: 72.95,
    paint: 0x526972,
    base: 0x394f55,
    entries: [
      [7.092, 63.988, 1.133, 0.91, 'passage'],
      [8.277, 63.897, 1.135, 0.781, 'screen'],
    ],
    drives: [
      [1.869, 64.391, 2.785],
      [4.883, 64.112, 2.826],
      [10.419, 63.644, 2.849],
      [13.519, 63.352, 2.719],
    ],
  },
  '0141709': {
    at: [-806.73, 5408.25],
    vertices: 4,
    wall: 1,
    top: 68.63,
    front: 2.126,
    face: 1.293,
    edge: 0.918,
    ceiling: 65.414,
    cap: 69.13,
    paint: 0xccb68f,
    base: 0xc4aa85,
    entries: [[6.476, 62.706, 1.171, 0.652, 'iron']],
    drives: [[1.918, 63.057, 2.849]],
  },
  '0099851': {
    at: [-806.01, 5431.99],
    vertices: 6,
    wall: 2,
    top: 65.02,
    front: 0.39,
    face: 1.432,
    edge: 1.061,
    ceiling: 64.514,
    cap: 65.765,
    paint: 0x52778b,
    base: 0x384b54,
    entries: [[4.213, 61.761, 1.844, 0.08, 'blue']],
    drives: [],
  },
  '0116222': {
    at: [-822.06, 5428.37],
    vertices: 6,
    wall: 0,
    top: 68.02,
    front: 1.478,
    face: 0.684,
    edge: 0.257,
    ceiling: 64.515,
    cap: 68.06,
    paint: 0x889185,
    base: 0x594f3e,
    entries: [
      [1.103, 61.454, 1.273, 0.882, 'black'],
      [6.911, 60.976, 1.221, 0.893, 'black'],
    ],
    drives: [[3.907, 61.171, 3.18]],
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

function upper(f: Wall, id: Site, near: boolean) {
  const { top, ceiling, paint } = homes[id]
  const cream = id === '0025145',
    red = id === '0030026',
    lavender = id === '0136408',
    vertical = id === '0024364',
    olive = id === '0116222'
  const count = lavender || olive ? 2 : 4
  const trim = olive ? dark : lavender ? 0x433d4d : ivory
  if (vertical) {
    for (let i = 1; i < 16; i++)
      f.ledge(0x42535b, (f.len * i) / 16, (ceiling + top) / 2, 0.046, top - ceiling, 0.025, 0.016)
    for (const h of [ceiling + 0.348, top - 2.426, top - 2.584])
      f.ledge(0x3f555f, f.len / 2, h, f.len, 0.029, 0.036, 0.018)
    if (near) boards(f, ceiling, top - ceiling, 0x42555b, f.len * 0.443, f.len * 0.557, true)
  } else if (near) boards(f, ceiling, top - ceiling, cream ? 0xbebaa8 : red ? 0x324650 : olive ? 0x697165 : 0x817a91)
  for (let j = 0; j < count; j++) {
    const x = ((j + 0.5) * f.len) / count
    const w = olive ? 2.31 : lavender ? 1.861 : red ? 2.031 : 1.878
    for (const offset of olive ? [1.98] : [1.562, 4.121]) {
      const h = olive ? 1.514 : lavender ? 1.071 : 0.982
      const y = top - offset
      if (lavender) f.face('flat', 0x746a83, x - w / 2 - 0.12, y - 0.115, w + 0.24, h + 0.23, 0.026)
      glass(f, x, y, w, h, trim, [0.5], 51 + (j % 3))
      if (near && (cream || lavender) && j % 2 === 0)
        for (let k = 1; k < 15; k++)
          f.face('flat', 0x9da6a3, x - w / 2 + 0.062, y + 0.046 + (k * (h - 0.096)) / 15, w / 2 - 0.095, 0.019, 0.053)
    }
  }
  if (cream || red || vertical)
    for (const x of [3.263, 6.371, f.len - 6.371, f.len - 3.263])
      f.ledge(cream ? paint : ivory, x, ceiling - 0.098, 0.192, 0.196, 0.651, -0.462)
  if (lavender || vertical) {
    const edge = lavender ? 0xd4cbb1 : ivory
    for (const x of [0.066, f.len - 0.066]) f.ledge(edge, x, (ceiling + top) / 2, 0.132, top - ceiling, 0.337, 0.103)
    if (lavender) for (const x of [1.805, 5.889]) f.ledge(edge, x, top - 0.145, 0.104, 0.254, 0.306, 0.144)
  }
}

function drive(g: Wall, id: Site, x: number, y: number, width: number, near: boolean) {
  const olive = id === '0116222',
    white = id === '0141709',
    lavender = id === '0136408',
    blue = id === '0024364',
    red = id === '0030026'
  const enamel = olive ? 0x49636c : lavender ? 0x746d84 : blue ? 0x384954 : red ? 0x9a2828 : 0xdfddd4
  const gap = olive ? 0.036 : 0.012
  const cols = white ? 2 : 3,
    rows = olive ? 5 : 4
  const left = x - width / 2
  const trim = olive ? 0x181a1b : lavender ? 0x5a5267 : red ? 0x772629 : blue ? 0x283942 : 0xbcb9b2
  g.face('flat', trim, left - 0.018, y - 0.276, width + 0.036, 2.456, 0.025)
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const light = (white && j === 2) || ((lavender || blue) && j === rows - 1)
      const l = left + (i * width) / cols + gap,
        bottom = y + (j * 2.154) / rows + gap
      const w = width / cols - 2 * gap,
        h = 2.154 / rows - 2 * gap
      g.face('flat', enamel, l, bottom, w, h, 0.041)
      if (light) {
        g.face('flat', white ? 0x252c2c : 0x232831, l + 0.043, bottom + 0.117, w - 0.086, h - 0.185, 0.052)
        if (!white && near) {
          for (const k of [1, 2]) g.face('flat', enamel, l + (k * w) / 3, bottom + 0.119, 0.023, h - 0.182, 0.059)
          g.face('flat', enamel, l + 0.031, bottom + 0.278, w - 0.06, 0.029, 0.059)
        }
      }
    }
  const surround = olive ? dark : lavender ? 0xbeb399 : ivory
  for (const s of [-1, 1]) g.ledge(surround, x + s * (width / 2 + 0.044), y + 1.034, 0.08, 2.349, 0.074, 0.03)
  g.ledge(surround, x, y + 2.182, width + 0.162, 0.074, 0.074, 0.03)
  if (red || white || blue)
    for (const s of [-1, 1]) g.face('flat', trim, x + s * (width / 2 - 0.395) - 0.147, y + 0.108, 0.294, 0.086, 0.056)
  if (olive) g.ledge(0xb7b6ae, x, y + 2.332, width + 0.477, 0.098, 0.521, 0.217)
}

function entrance(
  g: Wall,
  parts: Part[],
  x: number,
  y: number,
  width: number,
  inset: number,
  kind: string,
  near: boolean,
) {
  const brown = kind === 'brown',
    olive = kind === 'black',
    passage = kind === 'passage'
  const f = panel(g, 0, g.len, -inset)
  const w = width / 2
  f.face('flat', 0x181b1c, x - w, y - 0.231, width, 2.47, 0.023)
  if (!passage) {
    f.face(
      'flat',
      brown ? 0x472e25 : olive ? 0x221d1b : kind === 'iron' ? 0x81735f : 0x242726,
      x - 0.476,
      y,
      0.952,
      2.132,
      0.044,
    )
    f.ledge(0xb2a790, x + 0.385, y + 1.012, 0.032, 0.204, 0.046, 0.067)
  }
  if (olive) {
    g.ledge(0xaaa9a0, x, y + 2.397, width + 0.36, 0.075, 0.441, 0.219)
    for (const s of [-1, 1])
      g.b.rod(0x494d4e, g.pt(x + s * 0.459, y + 2.414, 0.413), g.pt(x + s * 0.459, y + 2.682, 0.015), 0.017)
    f.face('flat', 0x715d47, x - 0.108, y + 1.609, 0.216, 0.049, 0.056)
  } else if (brown) {
    for (const u of [x - 0.194, x + 0.194]) f.face('flat', 0x3b2722, u - 0.157, y + 0.143, 0.314, 0.582, 0.057)
    f.face('flat', 0x2f2929, x - 0.349, y + 1.065, 0.698, 0.837, 0.062)
    if (near)
      for (let j = 0; j < 10; j++) {
        const a = (j * Math.PI) / 5
        f.b.solid(
          'crown',
          0x385936,
          ...f.pt(x + Math.sin(a) * 0.099, y + 1.579 + Math.cos(a) * 0.099, 0.084),
          0.065,
          0.061,
          0.05,
        )
      }
  } else if (passage) {
    g.b.rod(0x888376, g.pt(x - w + 0.034, y + 0.891, -0.12), g.pt(x - w + 0.034, y + 0.891, -inset + 0.08), 0.052)
  } else {
    const horizontal = kind === 'slats',
      paint = horizontal || kind === 'screen' ? 0xcacbc8 : 0x242422
    for (const s of [-1, 1]) g.ledge(paint, x + s * (w - 0.016), y + 1.117, 0.039, 2.241, 0.04, 0.025)
    for (const h of [0.025, 2.21]) g.ledge(paint, x, y + h, width, 0.044, 0.048, 0.023)
    if (horizontal) {
      for (let j = 1; j < 26; j++) g.ledge(paint, x, y + 0.086 * j, width, 0.019, 0.036, 0.028)
    } else {
      for (let j = 1; j < 12; j++) g.ledge(paint, x + width * (j / 12 - 0.5), y + 1.117, 0.017, 2.202, 0.026, 0.032)
      g.ledge(paint, x, y + 1.037, width, 0.029, 0.042, 0.024)
      if (kind === 'screen')
        for (const sign of [-1, 1])
          g.b.rod(paint, g.pt(x + sign * w, y + 0.031, 0.059), g.pt(x - sign * w, y + 2.195, 0.059), 0.022)
      if (kind === 'iron')
        for (const s of [-1, 1])
          for (const t of [0.58, 1.53]) g.ledge(paint, x + s * 0.322, y + t, 0.382, 0.047, 0.03, 0.026)
    }
    parts.push(volume(g, x, 0.021, width, 0.048, y - 0.14, y + 2.237))
  }
}

// The tiled cap and small vented gable cover the front rooms only.
// Keep the lower, nearly level roof behind the ridge.
function sand(g: Wall, f: Wall, parts: Part[], near: boolean) {
  const { top, ceiling, paint, cap } = homes['0141709']
  const roofColor = 0x695246
  const r = panel(f, 3.586, f.len, 0.285)
  mass(f, parts, paint, 3.586, f.len, -0.144, 0.285, ceiling, 68.173 - ceiling)
  glass(f, 1.844, 66.069, 1.835, 1.626, ivory, [0.5])
  glass(r, 2.092, 66.129, 1.734, 1.627, ivory, [0.5])
  glass(g, 4.648, 63.859, 1.003, 1.052, dark, [0.5])
  for (const x of [0.897, 3.248]) r.ledge(ivory, x, 65.965, 0.067, 0.594, 0.074, 0.042)
  r.ledge(ivory, 2.073, 65.691, 2.424, 0.069, 0.138, 0.062)
  const y = 68.18
  const a = f.pt(0, y, 0.378),
    b = f.pt(f.len, y, 0.378),
    c = f.pt(f.len, cap, -1.055),
    d = f.pt(0, cap, -1.055)
  f.b.quad('flat', roofColor, a, b, c, d)
  f.b.quad('flat', roofColor, d, c, f.pt(f.len, top, -1.908), f.pt(0, top, -1.908))
  f.b.rod(ivory, a, b, 0.104)
  f.b.rod(roofColor, c, d, 0.105)
  if (near)
    for (let i = 1; i < 5; i++) {
      const u = i / 5
      f.b.rod(
        0x584739,
        f.pt(0, y + (cap - y) * u, 0.39 - 1.432 * u),
        f.pt(f.len, y + (cap - y) * u, 0.39 - 1.432 * u),
        0.024,
      )
    }
  const peak = r.pt(2.08, 69.317, 0.139)
  r.b.triangle('flat', paint, r.pt(0.952, y, 0.135), r.pt(3.208, y, 0.135), peak)
  for (const x of [0.952, 3.208]) r.b.rod(ivory, r.pt(x, y, 0.138), peak, 0.076)
  r.face('flat', ivory, 1.857, 68.299, 0.446, 0.417, 0.157)
  for (let j = 0; j < 5; j++) r.face('flat', dark, 1.918, 68.368 + 0.059 * j, 0.324, 0.027, 0.164)
  parts.push(volume(f, f.len / 2, -1.044, f.len, 0.338, top, cap))
  parts.push(volume(r, 2.08, 0.012, 0.256, 0.275, top, 69.317))
}
// Carry one concrete slope between neighboring sills. Each recess still
// has its own walkable strip behind the wall and a flat center at the door.
function apron(g: Wall, id: Site, access?: Access) {
  const home = homes[id]
  const openings = [...home.drives, ...home.entries].sort((a, b) => a[0] - b[0])
  const run = id === '0099851' ? 0.677 : id === '0141709' ? 1.017 : 1.273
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
// A glazed fence and a solid blue gate stand in front of a stepped wall.
// The right roof starts farther back but shares a high seam with the left.
function cottage(map: Wall, item: Building, parts: Part[], near: boolean, access?: Access) {
  const { top, front, face, ceiling, cap, paint, base, entries } = homes['0099851']
  const w = 7.408,
    L = map.len
  const g = panel(map, 0, w, -front)
  const p = [
    point(map, 0, -face),
    point(map, L, -face),
    point(map, L, -2.586),
    point(map, w, -2.586),
    item.p[0],
    item.p[1],
  ]
  shell(map.b, parts, p, item.base - 1, ceiling, paint)
  const rear = [point(map, 0, -3.256), point(map, w, -3.256), item.p[0], item.p[1]]
  shell(map.b, parts, rear, ceiling, top, paint)
  const [x, y, width] = entries[0]
  for (const [l, r, depth] of [
    [0, L, face],
    [L, w, 2.586],
  ]) {
    const f = panel(map, l, r, -depth)
    glass(f, (r - l) * 0.439, 62.08, r === L ? 1.612 : 1.379, 1.625, ivory, [0.5])
    const eave = depth - 0.378,
      high = 3.592
    const low = 64.381 + (eave - 1.054) * 0.47
    const a = map.pt(l, low, -eave),
      b = map.pt(r, low, -eave)
    const c = map.pt(r, cap, -high),
      d = map.pt(l, cap, -high)
    map.b.quad('flat', 0x7192a9, a, b, c, d)
    map.b.triangle('flat', paint, a, d, map.pt(l, ceiling, -high))
    map.b.triangle('flat', paint, c, b, map.pt(r, ceiling, -high))
    map.b.rod(ivory, a, b, 0.133)
    if (near)
      for (let j = l + 0.042; j < r; j += 0.347)
        map.b.rod(0x3c5062, map.pt(j, low + 0.016, -eave), map.pt(j, cap + 0.016, -high), 0.031)
    for (let j = 0; j < 6; j++) {
      const run = (high - eave) / 6,
        t = (j + 1) / 6
      parts.push(volume(map, (l + r) / 2, -eave - run * (j + 0.5), r - l, run, low - 0.085, low + (cap - low) * t))
    }
  }
  map.b.quad(
    'flat',
    0x607786,
    map.pt(0, cap, -3.592),
    map.pt(w, cap, -3.592),
    map.pt(w, top, -4.072),
    map.pt(0, top, -4.072),
  )
  for (const [l, r] of [
    [0, x - width / 2],
    [x + width / 2, w],
  ]) {
    mass(g, parts, base, l, r, -0.163, 0, 60.463, 1.424)
    g.face('flat', 0x61767c, l, 61.884, r - l, 1.684, 0.015)
    const count = Math.ceil((r - l) / 1.02)
    for (let j = 0; j <= count; j++) g.ledge(dark, l + ((r - l) * j) / count, 62.746, 0.053, 1.792, 0.069, 0.026)
    parts.push(volume(g, (l + r) / 2, -0.024, r - l, 0.087, 61.866, 63.621))
  }
  g.face('flat', 0x234774, x - width / 2, y - 0.224, width, 2.246, 0.044)
  g.ledge(0x9fa8a9, x + 0.69, y + 0.967, 0.091, 0.041, 0.037, 0.078)
  parts.push(volume(g, x, -0.037, width, 0.164, y - 0.308, y + 2.03))
  apron(g, '0099851', access)
}

function olive(g: Wall, f: Wall, parts: Part[]) {
  const { top } = homes['0116222']
  // The roof deck is visible above the eaves in the uphill view.
  const deck = panel(f, 1.037, 6.659, -2.436)
  mass(deck, parts, 0x969388, 0, deck.len, -7.128, 0, top, 0.108)
  for (const d of [0, -7.111]) {
    for (let i = 0; i < 9; i++) deck.ledge(dark, (deck.len * i) / 8, top + 0.522, 0.042, 0.949, 0.042, d)
    for (const y of [0.196, 0.555, 0.998]) deck.ledge(dark, deck.len / 2, top + y, deck.len, 0.04, 0.038, d)
    parts.push(volume(deck, deck.len / 2, d, deck.len, 0.048, top, top + 1.021))
  }
  for (const x of [0, deck.len]) {
    for (let j = 0; j < 10; j++) deck.ledge(dark, x, top + 0.522, 0.04, 0.949, 0.042, (-7.111 * j) / 9)
    for (const y of [0.196, 0.555, 0.998]) deck.ledge(dark, x, top + y, 0.041, 0.04, 7.111, -3.555)
    parts.push(volume(deck, x, -3.555, 0.043, 7.111, top, top + 1.021))
  }
  // Meter cabinet between the right recess and garage.
  g.ledge(0x767a76, 5.871, 61.664, 0.503, 0.365, 0.22, 0.156)
  for (const x of [5.627, 6.093]) g.ledge(0x5d615f, x, 61.372, 0.039, 0.803, 0.054, 0.176)
  parts.push(volume(g, 5.867, 0.142, 0.536, 0.297, 60.77, 61.856))
}

export function bernalNext15(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { at, vertices, wall, top, front, face, edge, ceiling, cap, paint, base, entries, drives } = homes[id]
  if (item.p.length !== vertices || item.p[0][0] !== at[0] || item.p[0][1] !== at[1]) return
  const p = [...item.p.slice(wall), ...item.p.slice(0, wall)]
  const map = new Wall(b, ...p[0], ...p[1])
  const parts: Part[] = []
  const access = near ? route : undefined
  if (id === '0099851') {
    cottage(map, item, parts, near, access)
    return recordProfile(item, parts)
  }
  const g = panel(map, 0, map.len, -front),
    f = panel(map, 0, map.len, -face)
  const ring = [point(g, 0, 0)]
  for (const [x, y, width, inset, kind] of entries) {
    const l = x - width / 2,
      r = x + width / 2
    ring.push(point(g, l, 0), point(g, l, -inset), point(g, r, -inset), point(g, r, 0))
    entrance(g, parts, x, y, width, inset, kind, near)
  }
  shell(b, parts, [...ring, point(g, g.len, 0), ...p.slice(2)], item.base - 1, ceiling, base)
  const footprint = [point(f, 0, 0), point(f, f.len, 0), ...p.slice(2)]
  if (id === '0141709') {
    shell(b, parts, footprint, ceiling, 68.173, paint)
    shell(b, parts, [point(f, 0, -0.46), point(f, f.len, -0.46), ...p.slice(2)], 68.173, top, paint)
  } else shell(b, parts, footprint, ceiling, top, paint)
  roof(b, footprint, ceiling, base)
  for (const [x, y, width] of drives) {
    drive(g, id, x, y, width, near)
  }
  apron(g, id, access)
  if (id === '0141709') sand(g, f, parts, near)
  else {
    upper(f, id, near)
    const trim = id === '0024364' ? ivory : id === '0136408' ? base : paint
    mass(f, parts, trim, 0, f.len, -0.516, face - edge, top - 0.097, cap - top + 0.097)
    if (id === '0116222') olive(g, f, parts)
  }
  return recordProfile(item, parts)
}
