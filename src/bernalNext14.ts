// Peralta uphill of Mayflower. The west garages back up to a steep
// hillside. The extra story on the last house occupies the front only.
import { type Batch, type Building, type V, Wall, cell, roof } from './geometry'
import { ivory, point, panel, shell, volume, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const homes = {
  '0110244': {
    at: [-822.86, 5373.47],
    top: 74.97,
    soffit: 69.89,
    edge: 1.209,
    cap: 75.03,
    paint: 0xe4e1d5,
    base: 0xe4decb,
    door: 6.94,
    sill: 67.57,
    inset: 0.714,
    gate: true,
    drive: 1.784,
    slab: 66.922,
    width: 2.866,
  },
  '0145482': {
    at: [-824.95, 5380.91],
    top: 73.78,
    soffit: 68.912,
    edge: 1.614,
    cap: 73.9,
    paint: 0x767669,
    base: 0xe5e3dc,
    door: 5.941,
    sill: 66.563,
    inset: 0.682,
    gate: true,
    drive: 2.844,
    slab: 66.294,
    width: 4.841,
  },
  '0142940': {
    at: [-826.54, 5388.66],
    top: 71.04,
    soffit: 68.258,
    edge: 1.39,
    cap: 71.17,
    paint: 0xd4cbb8,
    base: 0x8d3a49,
    door: 0.592,
    sill: 65.757,
    inset: 0.892,
    gate: true,
    drive: 5.793,
    slab: 65.941,
    width: 3.136,
  },
  '0147800': {
    at: [-828.15, 5396.08],
    top: 73.04,
    soffit: 67.689,
    edge: 1.36,
    cap: 73.17,
    paint: 0xe1e6e5,
    base: 0xc7bfad,
    door: 1.03,
    sill: 65.058,
    inset: 0.756,
    gate: true,
    drive: 4.603,
    slab: 65.353,
    width: 4.711,
  },
  '0149993': {
    at: [-829.72, 5403.09],
    top: 72.48,
    soffit: 67.121,
    edge: 1.242,
    cap: 72.55,
    paint: 0xad9d90,
    base: 0xa59e88,
    door: 1.006,
    sill: 64.489,
    inset: 0.789,
    gate: true,
    drive: 4.443,
    slab: 64.758,
    width: 4.318,
  },
  '0148099': {
    at: [-831.35, 5410.77],
    top: 71.38,
    soffit: 66.686,
    edge: 1.515,
    cap: 71.46,
    paint: 0xe5eaea,
    base: 0xd9deda,
    door: 6.342,
    sill: 64.337,
    inset: 0.683,
    gate: false,
    drive: 3.07,
    slab: 63.777,
    width: 4.558,
  },
  '0151653': {
    at: [-832.87, 5417.92],
    top: 70.68,
    soffit: 65.638,
    edge: 1.154,
    cap: 70.78,
    paint: 0xaaa9a5,
    base: 0xb5aca5,
    door: 3.61,
    sill: 63.057,
    inset: 0.632,
    gate: true,
    drive: 1.291,
    slab: 62.725,
    width: 2.153,
  },
  '0135642': {
    at: [-834.1, 5425.67],
    top: 70.44,
    soffit: 64.871,
    edge: 1.108,
    cap: 70.57,
    paint: 0xb6a67f,
    base: 0xb7a67d,
    door: 6.746,
    sill: 62.547,
    inset: 0.729,
    gate: true,
    drive: 1.603,
    slab: 62.09,
    width: 2.723,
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

function windows(g: Wall, id: Site, near: boolean) {
  const { top, paint } = homes[id]
  const corner = id === '0110244',
    olive = id === '0145482',
    rose = id === '0142940',
    snow = id === '0147800',
    taupe = id === '0149993',
    white = id === '0148099',
    red = id === '0151653'
  if (olive) {
    const bay = panel(g, 0, 5.403, 0.752)
    bay.ledge(paint, bay.len / 2, top - 2.46, bay.len, 4.92, 0.753, -0.376)
    for (const y of [top - 4.121, top - 1.57]) {
      for (const x of [1.624, 3.758]) glass(bay, x, y, 2.066, 1.149, 0x34414a, [0.5])
      glass(g, 6.643, y + 0.251, 0.943, 0.578, 0x3a4247, [0.5], 52)
    }
    return
  }
  if (rose) {
    if (near) boards(g, top - 2.748, 2.729, 0xafa386)
    glass(g, 1.953, top - 2.059, 2.227, 1.345, ivory, [0.44, 0.702])
    glass(g, 5.812, top - 2.059, 2.655, 1.345, ivory, [0.5], 52)
    return
  }
  const band = top - homes[id].soffit
  if (near && (corner || snow || taupe))
    boards(g, top - band, band - 0.022, corner ? 0xb2afa3 : snow ? 0xbdc5c4 : 0x907e70)
  const trim = white || snow ? 0x2a333d : taupe ? ivory : red ? 0x9c9d96 : 0xc4c0b5
  for (const j of [0, 1])
    for (const right of [false, true]) {
      const x = right ? g.len - 1.931 : 1.864
      const w = corner && !right ? 1.856 : 2.587
      const offset = j ? 1.587 : white ? 3.94 : corner ? 4.021 : 4.116
      glass(
        g,
        x,
        top - offset,
        w,
        j ? 0.893 : 1.14,
        trim,
        corner && !right ? [0.5] : [0.244, 0.756],
        52 + (right ? 1 : 0),
      )
      if (corner || red)
        for (let i = 0; i < 15; i++)
          g.face(
            'flat',
            0xc2c1bd,
            x - w / 2 + 0.104 + (i * (w - 0.208)) / 14,
            top - offset + 0.069,
            0.047,
            j ? 0.708 : 0.99,
            0.057,
          )
    }
}
function garage(g: Wall, id: Site, x: number, y: number, w: number) {
  const corner = id === '0110244',
    tan = id === '0135642',
    red = id === '0151653',
    rose = id === '0142940',
    glazed = id === '0148099' || id === '0145482'
  const color = corner
    ? 0xdad7c7
    : tan
      ? 0x9d8969
      : glazed
        ? 0x617d86
        : red
          ? 0x844c4e
          : rose
            ? 0x74544c
            : id === '0147800'
              ? 0xecebe4
              : 0x504039
  const trim = glazed ? dark : corner || tan ? 0x503f34 : red ? 0x683335 : id === '0147800' ? 0xcccac5 : 0x3a302c
  const l = x - w / 2
  g.face('flat', trim, l - 0.063, y - 0.243, w + 0.126, 2.486, 0.021)
  const n = corner ? 1 : tan ? 2 : rose ? 3 : id === '0149993' ? 8 : 4
  const rows = corner || tan ? 1 : 4
  const gap = glazed ? 0.043 : tan ? 0.039 : 0.016
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const u = l + (w * i) / n,
        v = y + (j * 2.183) / rows
      g.face('flat', color, u + gap, v + gap, w / n - gap * 2, 2.183 / rows - gap * 2, 0.04)
      if ((red && j === 2) || (rose && j === 3)) g.face('flat', dark, u + 0.069, v + 0.081, w / n - 0.138, 0.343, 0.061)
      if (tan) {
        const a = u + w / (2 * n)
        for (const s of [-1, 1]) {
          g.ledge(trim, a + 0.542 * s, y + 1.101, 0.045, 1.807, 0.019, 0.062)
          g.ledge(trim, a, y + 1.101 + s * 0.904, 1.122, 0.045, 0.019, 0.062)
        }
        g.face('flat', 0x5a5048, a - 0.078, y + 0.925, 0.156, 0.323, 0.062)
      }
    }
  if (corner) {
    const ring = [
      [-0.823, -0.813],
      [0.823, -0.813],
      [1.128, -0.472],
      [1.128, 0.472],
      [0.823, 0.813],
      [-0.823, 0.813],
      [-1.128, 0.472],
      [-1.128, -0.472],
    ]
    const points = ring.map(([u, v]) => g.pt(x + u, y + 1.113 + v, 0.061))
    for (let j = 0; j < 8; j++) g.b.rod(trim, points[j], points[(j + 1) % 8], 0.042)
  }
}
function porch(g: Wall, id: Site, half: number, parts: Part[], near: boolean) {
  const { door: x, sill: y, inset, gate } = homes[id]
  const f = panel(g, x - half, x + half, -inset)
  f.face('flat', 0x24282c, 0, y - 0.177, f.len, 2.488, 0.017)
  f.face('flat', dark, half - 0.468, y, 0.936, 2.13, 0.039)
  if (!gate) {
    for (let i = 0; i < 4; i++) f.face('flat', 0x506e79, half - 0.362, y + 0.312 + i * 0.45, 0.724, 0.293, 0.053)
    for (const s of [-1, 1]) f.face('flat', 0x506e79, half + s * 0.662 - 0.102, y + 0.369, 0.204, 1.592, 0.053)
    f.ledge(ivory, half - 0.374, y + 0.953, 0.038, 0.148, 0.047, 0.056)
    return
  }
  const tint = id === '0151653' ? 0x8b9494 : 0x353637
  if (near && id === '0145482') {
    for (const s of [-1, 1])
      for (let i = 0; i < 8; i++) {
        const a = i * 0.19
        g.b.rod(
          0x696862,
          g.pt(x - 0.422, y + 1.09, 0.052),
          g.pt(x + 0.46 * Math.cos(a), y + 1.09 + s * 0.962 * Math.sin(a), 0.052),
          0.017,
        )
      }
  }
  if (near && id === '0110244')
    for (let j = 0; j < 3; j++)
      for (const s of [-1, 1])
        g.b.rod(
          tint,
          g.pt(x + 0.4 * s, y + 0.054 + 0.7 * j, 0.054),
          g.pt(x - 0.4 * s, y + 0.752 + 0.7 * j, 0.054),
          0.027,
        )

  const height = id === '0147800' ? 1.334 : 2.235
  for (const h of [0.09, height * 0.55, height]) g.ledge(tint, x, y + h, half * 2, 0.038, 0.037, 0.026)
  if (near && id === '0151653') {
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const arc = (k: number) =>
          g.pt(
            x + half * 0.5 * s + Math.cos((k * Math.PI) / 7) * 0.34,
            y + 0.438 + 0.699 * j + Math.sin((k * Math.PI) / 7) * 0.34,
            0.054,
          )
        for (let k = 0; k < 14; k++) g.b.rod(tint, arc(k), arc(k + 1), 0.019)
      }
  }
  const bars = id === '0151653' ? 4 : 11
  for (let j = 0; j <= bars; j++)
    g.ledge(tint, x - half + (j * 2 * half) / bars, y + height / 2, 0.019, height, 0.042, 0.023)
  parts.push(volume(g, x, 0.021, half * 2, 0.048, y - 0.121, y + height))
}
function approach(g: Wall, cx: number, sill: number, width: number, inset: number, run: number, access?: Access) {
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

// Upper Peralta. The sand-colored house has its extra floor toward
// the street. The main, lower roof continues behind the front rooms.
function sand(g: Wall, parts: Part[], ceiling: number) {
  const { top, paint } = homes['0135642']
  mass(g, parts, paint, 0, 4.768, -1.044, 0.492, ceiling, top - ceiling)
  const f = panel(g, 0, 4.768, 0.492)
  for (const x of [1.28, 3.488])
    for (const y of [top - 4.732, top - 2.053]) glass(f, x, y, 2.003, 1.153, 0xa39b81, [0.5])
  // The gallery is open above a solid guard wall.
  mass(g, parts, paint, 4.77, g.len, -1.047, 0, ceiling, top - 2.456 - ceiling)
  mass(g, parts, paint, 4.77, g.len, -1.047, 0, top - 1.625, 1.625)
  mass(g, parts, paint, g.len - 0.229, g.len, -1.047, 0, ceiling, top - ceiling)
  const gallery = panel(g, 4.773, g.len, -1.024)
  gallery.face('flat', dark, 0, top - 2.463, gallery.len, 0.864, 0.012)
  mass(g, parts, paint, 0.031, g.len - 0.181, -3.623, 0.294, top, 73.04 - top)
  const front = panel(g, 0, g.len, 0.294)
  glass(front, 2.156, 71.254, 3.201, 0.838, 0x948469, [0.25, 0.5, 0.75])
  glass(front, 6.179, 71.624, 1.092, 0.488, 0x948469, [0.5])
  g.ledge(0x453e31, g.len / 2, 70.486, g.len, 0.168, 1.34, 0.438)
  parts.push(volume(g, g.len / 2, 0.438, g.len, 1.34, 70.402, 70.57))
  for (let x = 0.246; x < g.len; x += 0.506) g.ledge(0x594735, x, 70.299, 0.084, 0.079, 1.094, 0.545)
  for (let j = 0; j < 10; j++) g.ledge(dark, 6.18 + j * 0.121, 65.554, 0.016, 1.864, 0.031, 0.026)
}

export function bernalNext14(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { at, top, edge, cap, paint, base, door, sill, drive, slab, width, inset } = homes[id]
  const p = item.p
  if (p.length !== (id === '0110244' || id === '0151653' ? 8 : 4) || p[0][0] !== at[0] || p[0][1] !== at[1]) return
  const g = new Wall(b, ...p[0], ...p[1]),
    parts: Part[] = []
  const rose = id === '0142940',
    olive = id === '0145482',
    corner = id === '0110244',
    tan = id === '0135642',
    red = id === '0151653'
  const taupe = id === '0149993',
    snow = id === '0147800',
    white = id === '0148099'
  const ceiling = homes[id].soffit
  const half = rose ? 0.523 : corner ? 0.534 : olive ? 0.553 : red ? 0.741 : tan ? 0.592 : white ? 0.939 : 0.681
  const l = door - half,
    r = door + half
  shell(
    b,
    parts,
    [p[0], point(g, l, 0), point(g, l, -inset), point(g, r, -inset), point(g, r, 0), ...p.slice(1)],
    item.base - 1,
    ceiling,
    base,
  )
  const out = tan ? -1.024 : edge - (olive ? 0.925 : corner ? 0.296 : 0.117)
  const f = panel(g, 0, g.len, out)
  const footprint = [point(f, 0, 0), point(f, f.len, 0), ...p.slice(2)]
  shell(b, parts, footprint, ceiling, top, olive ? base : paint)
  roof(b, footprint, ceiling, base)
  if (tan) sand(g, parts, ceiling)
  else {
    const color = corner || olive ? 0xe0dfd4 : paint
    mass(g, parts, color, 0, g.len, -0.735, edge, top - 0.137, cap - top + 0.137)
    if (olive) parts.push(volume(f, 2.7015, 0.376, 5.403, 0.752, top - 4.92, top))
    windows(f, id, near)
  }
  if (white || olive) {
    const x = white ? 0.29 : 5.331
    const c = white ? 0x855639 : base
    g.ledge(c, x, slab + 1.25, white ? 0.355 : 0.191, 2.633, 0.242, 0.086)
    if (white) {
      for (const u of [drive - width / 2 - 0.076, drive + width / 2 + 0.076])
        g.ledge(0x935e3e, u, slab + 1.115, 0.084, 2.23, 0.093, 0.048)
      g.ledge(0x935e3e, drive, slab + 2.231, width + 0.214, 0.08, 0.091, 0.047)
    }
    if (white)
      for (let j = 0; j < 7; j++) g.ledge(0x684531, x - 0.142 + j * 0.047, slab + 1.25, 0.009, 2.598, 0.039, 0.207)
  }
  if (rose) {
    glass(g, 2.484, 66.794, 1.871, 0.561, 0x685457, [0.688])
    for (const x of [1.291, 7.722]) {
      const start = 65.199
      mass(g, parts, 0x974d38, x - 0.147, x + 0.147, 0.016, 1.122, start, ceiling - start)
      for (let y = start + 0.095; y < ceiling; y += 0.102) g.ledge(0xb88666, x, y, 0.288, 0.013, 0.022, 1.122)
    }
  }
  if (taupe || snow || rose || white) {
    const planters = rose
      ? [[1.406, 4.036, 65.639]]
      : white
        ? [[0.095, 0.727, 63.876]]
        : taupe
          ? [
              [1.695, 2.256, 64.632],
              [6.621, 7.126, 64.91],
            ]
          : [
              [1.741, 2.29, 65.126],
              [6.984, 7.564, 65.586],
            ]
    for (const [a, c, y] of planters) {
      mass(g, parts, rose || taupe ? 0x99583a : snow ? 0x7e939c : ivory, a, c, 0, 0.592, y - 0.42, 0.644)
      if (near)
        for (let x = a + 0.23; x < c - 0.018; x += 0.42)
          b.solid('crown', 0x566142, ...g.pt(x, y + 0.433, 0.334), 0.512, 0.55, 0.443)
    }
  }
  if (taupe && near) {
    boards(g, 64.13, 2.95, 0x786c5e, 0, l)
    boards(g, 64.13, 2.95, 0x786c5e, r, g.len)
  }
  if (rose || tan) {
    for (let j = 0; j < 2; j++)
      g.ledge(0xb8997d, door, sill - 0.107 - 0.111 * j, half * 1.95, 0.085, 0.223, 0.226 + j * 0.221)
  }
  porch(g, id, half, parts, near)
  const route = near ? access : undefined
  const draw = (x: number, y: number, w: number) => {
    garage(g, id, x, y, w)
    approach(g, x, y, w, 0, 1.831, route)
  }
  draw(drive, slab, width)
  if (corner) draw(4.831, 67.225, 2.842)
  if (red) draw(5.972, 63.304, 2.137)
  if (tan) draw(4.501, 62.287, 2.649)
  approach(g, door, sill, half * 2, inset, 1.821, route)
  return recordProfile(item, parts)
}
