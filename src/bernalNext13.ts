// The measured wall line is set back from the original east Peralta rings.
// Build the upper rooms out to the lidar eaves without moving the street.
import { type Batch, type Building, type V, Wall, cell, roof } from './geometry'
import { ivory, point, panel, shell, volume, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const homes = {
  '0068885': {
    at: [-822.25, 5479.76],
    wall: 1,
    top: 68.14,
    front: 1.47,
    edge: 0.98,
    cap: 68.37,
    paint: 0x96a9ac,
    base: 0xcdd4d1,
    door: 6.42,
    sill: 59.91,
    inset: 0.09,
    gate: false,
    drive: 2.345,
    slab: 59.91,
    width: 3.91,
  },
  '0107577': {
    at: [-823.92, 5492.25],
    wall: 3,
    top: 65.21,
    front: 2.12,
    edge: 1.01,
    cap: 65.26,
    paint: 0xd8d3bd,
    base: 0xded6c3,
    door: -0.947,
    sill: 59.71,
    inset: 0.44,
    gate: true,
    drive: 2.243,
    slab: 59.61,
    width: 3.023,
  },
  '0114981': {
    at: [-826.47, 5509.74],
    wall: 2,
    top: 64.77,
    front: 2.23,
    edge: 1.02,
    cap: 64.87,
    paint: 0xe0ded2,
    base: 0x9a907e,
    door: 1.839,
    sill: 59.11,
    inset: 0.79,
    gate: true,
    drive: 5.943,
    slab: 58.72,
    width: 2.701,
  },
  '0120384': {
    at: [-840.77, 5506.84],
    wall: 0,
    top: 63.88,
    front: 2.37,
    edge: 1.08,
    cap: 63.94,
    paint: 0xe6b948,
    base: 0xacbf97,
    door: 1.583,
    sill: 58.36,
    inset: 0.68,
    gate: true,
    drive: 5.604,
    slab: 57.78,
    width: 2.715,
  },
  '0140562': {
    at: [-830.55, 5516.72],
    wall: 1,
    top: 62.78,
    front: 2.36,
    edge: 1.16,
    cap: 62.85,
    paint: 0x7397ae,
    base: 0x769ab2,
    door: 6.293,
    sill: 56.56,
    inset: 0.826,
    gate: true,
    drive: 1.91,
    slab: 57.19,
    width: 2.767,
  },
  '0138876': {
    at: [-844.14, 5521.62],
    wall: 0,
    top: 61.51,
    front: 2.3,
    edge: 1.06,
    cap: 61.63,
    paint: 0xd5d1c2,
    base: 0xaea58d,
    door: 6.343,
    sill: 55.386,
    inset: 0.757,
    gate: true,
    drive: 1.873,
    slab: 55.971,
    width: 2.694,
  },
  '0136515': {
    at: [-833.92, 5531.73],
    wall: 1,
    top: 60.26,
    front: 2.11,
    edge: 1.08,
    cap: 60.29,
    paint: 0x234562,
    base: 0x28475f,
    door: 6.666,
    sill: 54.078,
    inset: 1.087,
    gate: false,
    drive: 1.893,
    slab: 54.727,
    width: 2.741,
  },
  '0107720': {
    at: [-847.2, 5536.95],
    wall: 0,
    top: 58.96,
    front: 2.16,
    edge: 0.78,
    cap: 59.11,
    paint: 0xdeded9,
    base: 0xe0e1dc,
    door: 6.063,
    sill: 52.778,
    inset: 0.648,
    gate: true,
    drive: 1.821,
    slab: 53.427,
    width: 2.672,
  },
  '0143359': {
    at: [-848.74, 5544.0],
    wall: 0,
    top: 57.68,
    front: 2.18,
    edge: 0.96,
    cap: 57.73,
    paint: 0x89a38d,
    base: 0x698069,
    door: 6.284,
    sill: 51.545,
    inset: 0.288,
    gate: false,
    drive: 1.826,
    slab: 52.169,
    width: 2.695,
  },
  '0145064': {
    at: [-838.98, 5554.09],
    wall: 1,
    top: 56.42,
    front: 2.04,
    edge: 0.84,
    cap: 56.54,
    paint: 0xaac7ce,
    base: 0x96b5bf,
    door: 6.212,
    sill: 50.368,
    inset: 0.72,
    gate: true,
    drive: 1.793,
    slab: 50.902,
    width: 2.718,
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
function diamond(g: Wall, x: number, y: number, w: number, h: number, trim: number) {
  for (const i of [-1, 1])
    for (const j of [-1, 1]) g.b.rod(trim, g.pt(x + i * w, y, 0.074), g.pt(x, y + j * h, 0.074), 0.033)
}
function boards(g: Wall, y: number, h: number, tint: number, u = 0, r = g.len, vertical = false) {
  if (vertical) for (let x = u + 0.106; x < r - 0.014; x += 0.114) g.face('flat', tint, x, y, 0.013, h, 0.012)
  else for (let t = y + 0.166; t < y + h; t += 0.166) g.face('flat', tint, u, t, r - u, 0.014, 0.013)
}

// The recessed center of the large gray house has one tall window
// between the two floors. The stair grille is next to the white entry.
function gray(g: Wall, parts: Part[], near: boolean) {
  const { top, paint } = homes['0068885']
  const a = 4.431,
    b = g.len - a
  for (const x of [a / 2, g.len - a / 2]) {
    const left = x < 4
    const f = panel(g, x - a / 2, x + a / 2, 0)
    if (near) boards(f, top - 6, 6, 0x708081)
    glass(g, x, top - 4.309, 2.104, 1.234, ivory, left ? [0.5] : [0.332, 0.668])
    glass(g, x, top - 1.518, 2.104, 0.988, ivory, [0.5], 52)
  }
  const center = panel(g, a, b, -0.914)
  if (near) boards(center, top - 5.19, 5.161, 0x607577)
  glass(center, center.len / 2, top - 2.747, 1.967, 1.525, ivory, [0.5], 53)
  center.ledge(ivory, center.len / 2, top - 1.84, 1.96, 0.059, 0.03, 0.074)
  for (const x of [a, b]) g.ledge(ivory, x, top - 2.635, 0.078, 5.269, 0.924, -0.427)
  for (const x of [0.068, g.len - 0.068]) mass(g, parts, ivory, x - 0.068, x + 0.068, -0.42, 0.407, 59.52, top - 59.52)
  mass(g, parts, paint, a, b, -0.944, 0, top - 6.011, 0.842)
}

function upper(f: Wall, id: Site, near: boolean) {
  const { top, paint } = homes[id]
  const cedar = id === '0114981',
    yellow = id === '0120384',
    blue = id === '0140562'
  const navy = id === '0136515',
    rust = id === '0107720',
    green = id === '0143359',
    ice = id === '0145064'
  const split = f.len * (rust || blue ? 0.42 : navy || green ? 0.442 : 0.48)
  const y = top - 2.13
  for (const right of [false, true]) {
    const l = right ? split : 0,
      r = right ? f.len : split
    const w = right ? (cedar || yellow ? 1.736 : green ? 2.684 : 2.616) : cedar ? 1.424 : green ? 1.752 : 1.69
    const x = (l + r) / 2
    if (cedar || rust) {
      const color = cedar ? 0x934b32 : 0xae6b53
      f.face('flat', color, l + 0.035, y - 0.038, r - l - 0.07, 1.608, 0.008)
      if (near) boards(f, y, 1.54, cedar ? 0x683523 : 0x91553f, l, r)
      for (const h of [y - 0.03, y + 1.537]) f.ledge(ivory, x, h, r - l, 0.03, 0.068, 0.017)
    } else if (green && !right) {
      f.face('flat', 0x553d34, l, top - 2.963, r - l, 2.942, 0.008)
      if (near) boards(f, top - 2.95, 2.907, 0x3f2e27, l, r, true)
      for (const u of [x - 1.119, x + 1.119]) {
        for (let j = 0; j < 4; j++) f.ledge(paint, u, y + 0.184 + j * 0.38, 0.294, 0.357, 0.047, 0.048)
      }
      for (let j = 0; j < 3; j++) f.ledge(paint, x, y - 0.124 - j * 0.067, 2.503, 0.053, 0.243, 0.123)
    } else if (ice || navy) {
      if (!right) f.face('flat', ice ? 0xb9d2d7 : 0x244859, l, top - 2.973, r - l, 2.93, 0.008)
      if (near && !right) boards(f, top - 2.954, 2.915, ice ? 0x93aeb3 : 0x173447, l, r)
    } else if (near)
      boards(
        f,
        blue ? y : top - 2.95,
        blue ? 1.593 : 2.914,
        green ? 0x697d66 : yellow ? 0xb48a30 : blue ? 0x517489 : 0xaeaa9f,
        l,
        r,
      )
    const trim = green ? 0x65846c : ivory
    glass(
      f,
      x,
      y,
      w,
      1.519,
      trim,
      right && !cedar && !yellow ? (green ? [0.333, 0.667] : [0.235, 0.765]) : [0.5],
      right ? 52 : 51,
    )
    if (green || ice || yellow || navy || blue) {
      const surround = yellow ? 0x92a373 : blue || navy || ice ? ivory : 0x67856e
      for (const s of [-1, 1]) {
        f.ledge(surround, x + (s * (w + 0.064)) / 2, y + 0.756, 0.075, 1.671, 0.098, 0.053)
        f.ledge(surround, x, y + 0.759 + s * 0.799, w + 0.119, 0.081, 0.118, 0.058)
      }
    }
    if (green || blue || (cedar && right)) {
      if (green) {
        f.face('flat', 0x879c91, x - w / 2 + 0.062, y + 0.051, w - 0.124, 1.409, 0.054)
        for (let i = 1; i < 4; i++) f.face('flat', trim, x - w / 2, y + i * 0.376, w, 0.022, 0.071)
      } else if (near) {
        for (let i = 1; i < 18; i++)
          f.face(
            'flat',
            blue ? 0xc4c4bf : 0x9b9a92,
            x - w / 2 + 0.057,
            y + i * 0.08,
            blue ? w - 0.112 : w / 2 - 0.064,
            0.024,
            0.053,
          )
      }
    }
  }
  if (cedar || blue || rust) {
    for (const x of [split, cedar ? f.len - 0.05 : 0.05])
      f.ledge(cedar ? 0x9e947d : paint, x, top - 1.425, 0.112, 3.009, 0.186, 0.068)
    const l = cedar ? split : 0,
      r = cedar ? f.len : split
    f.ledge(cedar ? 0x9e947d : paint, (l + r) / 2, top + 0.04, r - l, 0.074, 0.249, 0.089)
  } else f.ledge(yellow ? 0xc7a145 : paint, split, top - 1.48, 0.045, 2.961, 0.112, 0.052)
  if (rust)
    for (let j = 0; j < 4; j++) f.ledge(ivory, split / 2 + (j - 1.5) * 0.472, top - 2.555, 0.066, 0.105, 0.187, 0.091)
}

function garage(g: Wall, id: Site, x: number, y: number, w: number, near: boolean) {
  const [cols, rows, body, frame] = {
    '0068885': [4, 5, 0xe4e4de, 0xc4c9c5],
    '0107577': [3, 5, 0xd6d1be, 0x9d4135],
    '0114981': [2, 4, 0x50616a, 0x1b2026],
    '0120384': [2, 5, 0xc6cf9e, 0x95a078],
    '0140562': [1, 5, 0xe3e4de, 0xb5b8b5],
    '0138876': [1, 1, 0x454d4b, 0xf1eee2],
    '0136515': [3, 5, 0x244258, 0x20394b],
    '0107720': [2, 5, 0x865747, 0x775042],
    '0143359': [1, 1, 0x698063, 0x576e55],
    '0145064': [2, 1, 0xe0e1dc, 0xc5cbcc],
  }[id]
  const l = x - w / 2,
    gap = id === '0107577' ? 0.039 : id === '0114981' ? 0.037 : 0.012
  g.face('flat', frame, l - 0.054, y - 0.36, w + 0.108, 2.541, 0.025)
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const left = l + (i * w) / cols,
        bottom = y + (j * 2.124) / rows
      g.face(
        'flat',
        id === '0136515' && j === 3 ? 0x567482 : body,
        left + gap,
        bottom + gap,
        w / cols - 2 * gap,
        2.124 / rows - 2 * gap,
        0.044,
      )
    }
  if (near && id === '0145064') {
    boards(panel(g, l, l + w, 0.036), y, 2.114, 0xbfc6c6, 0, w, true)
    g.face('flat', dark, l + w - 0.357, y + 1.628, 0.292, 0.049, 0.051)
  }
  if (id === '0068885' || id === '0138876' || (id === '0107577' && x > 4))
    for (const s of [-1, 1]) g.face('flat', 0x675e53, x + s * (w / 2 - 0.431) - 0.132, y + 0.121, 0.264, 0.095, 0.054)
  if (id === '0114981' || id === '0136515' || id === '0145064')
    for (const s of [-1, 1]) g.ledge(ivory, x + s * (w / 2 + 0.034), y + 1.094, 0.062, 2.239, 0.071, 0.046)
}

function grate(g: Wall, parts: Part[], x: number, y: number, width: number, id: Site, near: boolean) {
  const tint = id === '0068885' || id === '0114981' || id === '0145064' ? dark : 0x777a75
  const count = id === '0068885' ? 11 : 13
  for (let j = 0; j <= count; j++)
    g.ledge(tint, x + width * (j / count - 0.5), y + 1.129, j === 0 || j === count ? 0.034 : 0.017, 2.256, 0.026, 0.032)
  for (const h of [0.046, 1.114, 2.244]) g.ledge(tint, x, y + h, width, 0.037, 0.03, 0.034)
  if (near && id !== '0068885' && id !== '0114981') {
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++)
        for (const d of [-1, 1]) {
          const p = x + s * width * 0.25,
            mid = y + 0.321 + j * 0.526
          for (let k = 0; k < 7; k++) {
            const arc = (n: number) =>
              g.pt(
                p + d * (0.137 + 0.114 * Math.sin((Math.PI * n) / 3.5)),
                mid + 0.109 * Math.cos((Math.PI * n) / 3.5),
                0.053,
              )
            g.b.rod(tint, arc(k), arc(k + 1), 0.016)
          }
        }
  }
  parts.push(volume(g, x, 0.021, width, 0.048, y - 0.123, y + 2.258))
}
function entry(g: Wall, id: Site, parts: Part[], near: boolean) {
  const { door: x, sill: y, inset, gate } = homes[id]
  const f = panel(g, 0, g.len, -inset),
    green = id === '0143359',
    gray = id === '0068885'
  const leaf = gray
    ? ivory
    : green
      ? 0x627965
      : id === '0136515'
        ? 0xc1a15c
        : id === '0138876'
          ? 0x843d31
          : id === '0120384'
            ? 0x805636
            : id === '0145064'
              ? 0x75402f
              : 0x454748
  f.face('flat', dark, x - 0.63, y - 0.223, 1.258, 2.476, 0.018)
  f.face('flat', leaf, x - 0.482, y, 0.964, 2.108, 0.04)
  f.ledge(gray ? dark : ivory, x - 0.364, y + 0.971, 0.041, 0.132, 0.032, 0.069)
  if (gray) {
    for (const u of [x - 0.214, x + 0.214])
      for (const [h, s] of [
        [0.111, 0.618],
        [1.793, 0.208],
      ])
        f.face('flat', 0xc4ccc6, u - 0.163, y + h, 0.326, s, 0.059)
    f.face('flat', 0x8d9893, x - 0.347, y + 0.962, 0.694, 0.531, 0.051)
    for (let j = 0; j < 4; j++) f.face('flat', ivory, x - 0.299 + 0.156 * j, y + 1.316, 0.111, 0.028, 0.068)
    g.face('flat', 0x1c1c21, 4.399, y - 0.162, 1.3, 2.392, 0.026)
    grate(g, parts, 5.049, y, 1.203, id, near)
  }
  if (green)
    for (const u of [x - 0.717, x, x + 0.717])
      for (let j = 0; j < 4; j++) {
        const w = u === x ? 0.789 : 0.341
        f.face('flat', 0x708682, u - w / 2, y + 0.129 + j * 0.483, w, 0.429, 0.055)
      }
  if (id === '0120384' || id === '0136515')
    for (let j = 0; j < 3; j++)
      f.face('flat', 0x67706d, x - (id === '0136515' ? 0.712 : 0.133), y + 0.948 + j * 0.274, 0.241, 0.219, 0.057)
  if (id === '0138876')
    for (const s of [-1, 1]) {
      f.face('flat', 0x60747a, x + s * 0.691 - 0.165, y, 0.33, 1.993, 0.059)
      g.b.triangle(
        'flat',
        homes[id].base,
        g.pt(x + s * 1.005, y + 1.97, 0.016),
        g.pt(x + s * 1.005, y + 2.481, 0.016),
        g.pt(x + s * 0.55, y + 2.481, 0.016),
      )
    }
  if (gate) grate(g, parts, x, y, id === '0114981' ? 1.286 : 1.859, id, near)
}
// On the downhill side the road falls over half a meter across a drive.
// Blend both edges into the existing slope so there is no step across
// the sidewalk, including the narrow frontage of the double garages.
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

// A locked street gate closes off the private side stair. Keep the risers
// behind the gate, leaving the west face of both garage doors accessible.
function coral(g: Wall, f: Wall, parts: Part[], near: boolean) {
  const { top, paint, door: x, sill: y } = homes['0107577']
  mass(g, parts, 0xb65548, 0, 4.576, -0.05, 1.035, top - 2.978, 2.974)
  glass(f, 2.367, top - 1.266, 2.411, 0.651, 0x816f66, [0.234, 0.766], 54)
  glass(g, 6.295, top - 1.266, 2.763, 0.651, 0x8d887b, [0.234, 0.766], 54)
  grate(g, parts, x, y, 1.857, '0107577', near)
  for (let j = 0; j < 15; j++) {
    const h = (j + 1) * 0.175
    g.ledge(0x968d79, x, y + h / 2, 1.215, h, 0.264, -0.609 - j * 0.262)
  }
  mass(g, parts, paint, x - 0.807, 0, -6.09, -4.394, 59.2, 5.774)
  const door = panel(g, x - 0.807, 0, -4.394)
  door.face('flat', dark, 0.269, 62.33, 1.084, 2.154, 0.043)
  g.ledge(paint, x, 64.972, 1.779, 0.145, 2.507, -3.233)
  parts.push(volume(g, x, -2.35, 1.34, 4.099, y - 0.13, 62.364))
}

function details(g: Wall, id: Site, parts: Part[], near: boolean) {
  const { drive, door, sill, base, top, slab } = homes[id]
  const right = door > drive
  if (id === '0114981') {
    glass(g, 0.544, 59.909, 0.368, 1.168, 0x38342d, [0.5], 53)
    for (const x of [0.46, 0.629]) g.ledge(dark, x, 60.445, 0.027, 1.162, 0.057, 0.086)
  }
  if (id === '0140562') g.b.solid('crown', 0x5b6139, ...g.pt(3.985, 57.227, 0.22), 0.846, 0.849, 0.768)
  if (id !== '0136515' && id !== '0143359')
    for (const x of [drive - 1.651, drive + 1.656]) {
      diamond(g, x, slab + 1.476, 0.119, 0.142, ivory)
      g.face('flat', dark, x - 0.064, slab + 1.413, 0.128, 0.128, 0.068)
    }
  if (id !== '0140562' && id !== '0107720' && id !== '0145064') {
    const l = right ? 3.353 : 2.579,
      r = right ? door - 1.133 : drive - 1.5
    const color = id === '0114981' ? 0x886143 : id === '0143359' ? dark : id === '0138876' ? 0xb4aca0 : base
    const bottom = right ? sill - 0.393 : slab - 0.238,
      h = id === '0143359' ? 0.475 : 0.661
    mass(g, parts, color, l, r, 0, 0.441, bottom, h)
    if (near)
      for (let x = l + 0.169; x < r - 0.073; x += 0.183)
        g.b.solid(
          'crown',
          x < l + 0.521 ? 0x636745 : 0x74794c,
          ...g.pt(x, bottom + h + 0.048, 0.24),
          0.281,
          0.276,
          0.268,
        )
  }
  if (right && id !== '0143359') {
    const x = door + 0.835
    for (const d of [0.076, 0.697]) g.ledge(ivory, x, sill + 0.326, 0.06, 0.833, 0.075, d)
    for (const h of [0.358, 0.718]) g.ledge(ivory, x, sill + h, 0.059, 0.059, 0.756, 0.396)
    parts.push(volume(g, x, 0.398, 0.062, 0.756, sill - 0.09, sill + 0.757))
  }
  if (id === '0143359') {
    const x = door - 1.398
    g.ledge(0x614733, x, sill + 1.061, 0.055, 2.325, 0.067, 0.46)
    parts.push(volume(g, x, 0.46, 0.055, 0.067, sill - 0.102, sill + 2.224))
  }
  if (id === '0145064') {
    const p = point(g, g.len + 0.025, 0.987),
      q = point(g, g.len + 0.025, -9.59)
    const side = new Wall(g.b, ...p, ...q)
    if (near) boards(side, top - 5.119, 5.108, 0x80a4a9)
    for (const x of [1.272, 8.266])
      for (const h of [1.578, 4.116]) glass(side, x, top - h, h > 4 && x < 2 ? 0.568 : 0.969, 0.758, ivory, [0.5], 52)
  }
}

export function bernalNext13(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { at, wall, top, front, edge, cap, paint, base, door, sill, drive, width, slab, inset } = homes[id]
  if (
    item.p.length !== (id === '0107577' || id === '0107720' ? 6 : 4) ||
    item.p[0][0] !== at[0] ||
    item.p[0][1] !== at[1]
  )
    return
  const p = [...item.p.slice(wall), ...item.p.slice(0, wall)]
  const map = new Wall(b, ...p[0], ...p[1]),
    parts: Part[] = []
  const g = panel(map, 0, map.len, -front)
  const wide = id === '0068885',
    red = id === '0107577'
  const ceiling = top - (wide ? 6.011 : 2.962)
  const half = wide ? 0.523 : id === '0114981' ? 0.667 : 1.003
  const l = door - half,
    r = door + half
  const recess = red ? [] : [point(g, l, 0), point(g, l, -inset), point(g, r, -inset), point(g, r, 0)]
  const end = red ? p.slice(2, 4) : p.slice(2)
  shell(b, parts, [point(g, 0, 0), ...recess, point(g, g.len, 0), ...end], item.base - 1, ceiling, base)
  const out = wide ? 0.037 : red ? 0 : front - edge - (id === '0120384' || id === '0138876' ? 0.401 : 0.197)
  const f = panel(g, 0, g.len, out)
  const center = wide
    ? [point(f, 4.431, 0), point(f, 4.431, -0.914), point(f, f.len - 4.431, -0.914), point(f, f.len - 4.431, 0)]
    : []
  const footprint = [point(f, 0, 0), ...center, point(f, f.len, 0), ...end]
  shell(b, parts, footprint, ceiling, top, paint)
  roof(b, footprint, ceiling, base)
  mass(
    g,
    parts,
    red ? paint : id === '0143359' ? 0x4d3a32 : wide ? ivory : paint,
    0,
    g.len,
    -0.96,
    front - edge,
    top - 0.104,
    cap - top + 0.104,
  )
  const access = near ? route : undefined
  if (wide) {
    gray(f, parts, near)
    garage(g, id, 9.259, 59.867, 3.91, near)
    approach(g, 9.259, 59.867, 3.91, 0, 0.736, access)
    approach(g, 5.049, sill, 1.231, 0, 0.748, access)
  } else if (red) {
    coral(g, panel(g, 0, g.len, 1.035), parts, near)
    garage(g, id, 5.963, 59.481, 3.065, near)
    approach(g, 5.963, 59.481, 3.065, 0, 1.341, access)
  } else {
    upper(f, id, near)
    details(g, id, parts, near)
    if (id === '0114981') mass(g, parts, base, 0.087, 0.682, -6.07, -5.378, top, 66.035 - top)
  }
  garage(g, id, drive, slab, width, near)
  if (!red) entry(g, id, parts, near)
  const run = wide ? 0.742 : 1.112
  approach(g, drive, slab, width, 0, run, access)
  approach(g, door, sill, half * 1.969, red ? 0 : inset, run, access)
  return recordProfile(item, parts)
}
