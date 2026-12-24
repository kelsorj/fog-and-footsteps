// Bradford at Cortland. The survey front runs along the blue house's
// garage, but along the upper rooms of the two white houses. Keep the
// ground walls back under the windows on Cortland.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { type Batch, type Building, type Point, type V, Wall, cell, roof } from './geometry'
import { ivory, panel, point, shell, volume, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = {
  '0092247': {
    first: [-973.85, 5702.78],
    side: 2,
    top: 26.79,
    edge: 1.2,
    entry: 1.17,
    sill: 21.05,
    drive: 4.79,
    slab: 20.95,
  },
  '0102769': {
    first: [-986.58, 5691.74],
    side: 2,
    top: 30.4,
    edge: 0.28,
    entry: 0.96,
    sill: 25.22,
    drive: 4.49,
    slab: 24.9,
  },
  '0056111': {
    first: [-990.4, 5707.01],
    side: 0,
    top: 29.82,
    edge: 0.3,
    entry: 1.01,
    sill: 24.52,
    drive: 4.56,
    slab: 24.14,
  },
} as const
type Site = keyof typeof homes
const black = 0x232528,
  chalk = 0xe4e8e7,
  whiteTrim = 0xf2f1ec,
  cement = 0xbcb4a7

function slider(w: Wall, id: Site, mid: number, span: number, index: number, near: boolean) {
  const { top } = homes[id],
    side = index >= 2,
    blue = id === '0092247',
    drapes = id === '0102769',
    trim = blue ? ivory : black,
    l = mid - span / 2,
    h = index === 4 ? 0.97 : 1.55,
    y = top - (blue ? 0.53 : 0.47) - h
  w.face('flat', trim, l, y, span, h, 0.034)
  const [u, v, r] = cell((blue ? 49 : drapes ? 58 : 60) + index)
  w.face('glass', 0xb6d8eb, l + 0.064, y + 0.064, span - 0.128, h - 0.128, 0.05, [
    u + 0.013,
    v + 0.012,
    r - 0.013,
    v + 0.077,
  ])
  if (drapes) {
    const n = near ? 25 : 6,
      step = (span - 0.16) / n
    for (let j = 0; j < n; j++)
      w.face(
        'flat',
        [0x9fa9af, 0xc0c4c6, 0x8f999f][j % 3],
        l + 0.08 + j * step,
        y + 0.09,
        step - 0.003,
        h - 0.159,
        0.065,
        undefined,
        0.85,
      )
    for (const x of [l, l + span]) w.ledge(whiteTrim, x, top - 1.32, 0.091, 2.63, 0.124, 0.063)
  } else if (!side || index < 4) {
    const drop = side ? h - 0.147 : index ? 0.937 : 0.81
    w.face(
      'flat',
      side ? 0x6c8b87 : blue ? 0x477588 : 0x456565,
      l + 0.064,
      y + h - 0.064 - drop,
      span - 0.128,
      drop,
      0.063,
      undefined,
      0.93,
    )
  }
  const splits = side ? [0.5] : id === '0056111' ? [index ? 0.26 : 0.74] : [0.235, 0.765]
  for (const fraction of splits) w.face('flat', trim, l + fraction * span - 0.021, y, 0.042, h, 0.079)
  w.ledge(blue ? ivory : chalk, mid, y, span + 0.062, 0.063, 0.151, 0.073)
}

function siding(w: Wall, top: number, blue: boolean) {
  if (blue) {
    for (let x = 0.143; x < w.len; x += 0.142) w.face('flat', 0x4e687e, x, top - 2.92, 0.013, 2.92, 0.012)
  } else {
    for (let y = top - 0.174; y > top - 2.65; y -= 0.143) w.face('flat', 0x9ba6ac, 0, y, w.len, 0.018, 0.012)
  }
}

function garage(g: Wall, id: Site, width: number, near: boolean) {
  const { drive: x, slab: y } = homes[id],
    blue = id === '0092247',
    l = x - width / 2
  g.face('flat', blue ? chalk : 0x8d8f8c, l - 0.095, y - 0.49, width + 0.19, 2.751, 0.022)
  g.face('flat', blue ? 0xcbd1d2 : 0xced0cc, l, y - 0.46, width, 2.65, 0.034)
  for (let i = 0; i < 4; i++) {
    const left = l + (i * width) / 4,
      span = width / 4
    for (let j = 0; j < 5; j++) {
      const bottom = y + j * 0.435
      g.face('flat', blue ? 0xe6e8e5 : whiteTrim, left + 0.021, bottom + 0.027, span - 0.042, 0.38, 0.043)
      if (!blue && j === 4) {
        g.face('flat', 0x35424b, left + 0.101, bottom + 0.113, span - 0.202, 0.209, 0.055)
        if (near) {
          g.face('flat', chalk, left + 0.09, bottom + 0.206, span - 0.18, 0.026, 0.067)
          for (const fraction of [1 / 3, 2 / 3])
            g.face('flat', chalk, left + 0.09 + (span - 0.18) * fraction, bottom + 0.101, 0.027, 0.24, 0.069)
        }
      } else if (near)
        g.face('flat', blue ? 0xdfe2e0 : 0xe5e6e1, left + 0.084, bottom + 0.081, span - 0.168, 0.272, 0.051)
    }
    if (near && !blue && (i === 0 || i === 3))
      for (let j = 0; j < 7; j++)
        g.face('flat', 0x666762, left + span / 2 - 0.129 + j * 0.041, y + 0.113, 0.026, 0.132, 0.064)
  }
}

function entrance(g: Wall, id: Site, near: boolean) {
  const { entry: x, sill: y } = homes[id],
    back = panel(g, 0, g.len, -0.42)
  back.face('flat', black, x - 0.765, y - 0.21, 1.53, 2.47, 0.019)
  if (id === '0092247') {
    back.face('flat', 0x743a27, x - 0.441, y, 0.882, 2.055, 0.036)
    back.face('flat', 0x253341, x - 0.19, y + 1.57, 0.38, 0.246, 0.049)
    back.face('flat', 0x152334, x - 0.739, y + 2.098, 1.478, 0.121, 0.058)
    for (const s of [-1, 1]) {
      back.face('flat', 0x233140, x + s * 0.594 - 0.112, y + 0.13, 0.224, 1.91, 0.043)
      back.face('flat', black, x + s * 0.082 - 0.015, y + 1.57, 0.03, 0.246, 0.062)
    }
    g.ledge(black, 2.13, y + 1.777, 0.198, 0.091, 0.073, 0.044)
    g.ledge(black, 2.13, y + 2.116, 0.155, 0.186, 0.17, 0.094)
    g.ledge(black, 2.13, y + 2.025, 0.216, 0.066, 0.213, 0.114)
  } else if (id === '0056111') {
    back.face('flat', 0x9a5943, x - 0.72, y, 1.44, 2.164, 0.042)
    if (near)
      for (let i = 1; i < 9; i++) back.face('flat', 0x794431, x - 0.72 + i * 0.16, y, 0.008, 2.163, 0.054)
  } else {
    // Only the dark opening and center division resolve behind the hedge.
    back.face('flat', 0x19242b, x - 0.71, y, 1.42, 2.192, 0.035)
    back.face('flat', black, x - 0.033, y, 0.066, 2.21, 0.041)
    return
  }
  back.ledge(0xb79a73, x + 0.346, y + 0.932, 0.068, 0.074, 0.052, 0.075)
}

function planter(g: Wall, x: number, parts: Part[], yucca: boolean, near: boolean) {
  const y = g.b.at(...point(g, x, 0.49))
  const h = yucca ? 0.39 : 0.27
  g.ledge(0x9d988c, x, y + h - 0.35, 0.612, 0.7, 0.924, 0.462)
  parts.push(volume(g, x, 0.462, 0.612, 0.924, y + h - 0.7, y + h))
  if (!yucca) {
    for (const s of [-1, 0, 1])
      g.b.solid(
        'crown',
        s ? 0x455136 : 0x3e5531,
        ...g.pt(x + s * 0.15, y + 0.647, 0.469 + s * 0.18),
        0.62,
        0.864,
        0.78,
      )
    return
  }
  for (const [d, z] of [
    [0.287, 1.93],
    [0.76, 0.971],
  ]) {
    g.b.post(0x685442, ...g.pt(x, y + h, d), z - h, 0.122)
    for (let i = 0; i < (near ? 29 : 13); i++) {
      const a = i * 2.4,
        sin = Math.sin(a),
        cos = Math.cos(a),
        r = 0.462 + 0.13 * Math.cos(i * 0.94)
      g.b.triangle(
        'flat',
        i % 3 ? 0x445629 : 0x7a893f,
        g.pt(x - 0.074 * sin, y + z, d + 0.074 * cos),
        g.pt(x + 0.074 * sin, y + z, d - 0.074 * cos),
        g.pt(x + r * cos, y + z + 0.224 + 0.447 * Math.sin(1.93 * i), d + r * sin),
      )
    }
  }
}

// The horizontal redwood screen steps down to the rear of the blue house.
function screen(f: Wall, parts: Part[], near: boolean) {
  const width = 1.9
  for (let i = 0; i < 3; i++) {
    const x = f.len + (i + 0.5) * width,
      top = 26.02 - i * 0.195
    f.ledge(0xb67857, x, top - 1.627, width, 2.636, 0.103, -0.182)
    if (near)
      for (let j = 0; j < 24; j++)
        f.face('flat', 0x874e35, x - width / 2, top - 0.322 - j * 0.111, width, 0.013, -0.121)
    for (let j = 0; j < 4; j++) f.ledge(0xa36c4a, x, top - 0.025 - j * 0.076, width, 0.048, 0.093, -0.182)
    for (const s of [-1, 1])
      f.ledge(0x744931, x + s * (width / 2 - 0.031), top - 1.476, 0.063, 2.952, 0.143, -0.182)
    parts.push(volume(f, x, -0.182, width, 0.13, top - 2.95, top))
  }
}

// Use the same triangles for the approach and player. On the downhill
// side of each wide Cortland door the sill is 0.4 m above the sidewalk.
function apron(g: Wall, x: number, y: number, span: number, inset: number, access?: Access) {
  const vertices: V[] = [],
    indices: number[] = []
  const cols = 4
  for (let i = 0; i <= 7; i++) {
    const t = Math.max(i - 1, 0) / 6,
      d = i === 0 ? -inset : 0.72 + t * 2.55
    for (let j = 0; j <= cols; j++) {
      const u = x + (j / cols - 0.5) * span
      const ground = g.b.at(...point(g, u, d)) + 0.028
      const p = g.pt(u, Math.max(ground, y + (ground - y) * t), d)
      vertices.push(p)
      const k = vertices.length - 1,
        a = k - cols - 2
      if (i && j) indices.push(a, k - 1, k, a, k, a + 1)
      if (i && (j === 0 || j === cols)) {
        const q = vertices[k - cols - 1]
        g.b.quad('flat', cement, q, p, [p[0], p[1] - 0.6, p[2]], [q[0], q[1] - 0.6, q[2]])
      }
      if ((i === 3 || i === 5) && j) g.b.rod(0x958e82, vertices[k - 1], p, 0.014)
    }
  }
  for (let i = 0; i < indices.length; i += 3)
    g.b.triangle('flat', cement, vertices[indices[i]], vertices[indices[i + 1]], vertices[indices[i + 2]])
  if (access) {
    const mesh = new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(vertices.flat(), 3))
      .setIndex(indices)
    access.colliders.push(access.walker.ground(new Mesh(mesh, [])))
    mesh.dispose()
  }
}

export function bernalNext8(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const { p } = item,
    id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { first, side, top, edge, entry, sill, drive, slab } = homes[id]
  if (p.length !== 4 || p[0][0] !== first[0] || p[0][1] !== first[1]) return
  // The USGS roof break lies 1.4 m downhill of the shared map edge.
  // Apply the same displacement to both lots and retain the source rings.
  const ring = [...p.slice(side), ...p.slice(0, side)].map(([x, z]): Point =>
    id === '0092247' ? [x, z] : [x + 1.37, z + 0.335],
  )
  const blue = id === '0092247',
    parts: Part[] = [],
    w = new Wall(b, ...ring[0], ...ring[1]),
    g = panel(w, 0, w.len, blue ? 0 : -0.52),
    f = panel(w, 0, w.len, blue ? 0.82 : 0),
    l = entry - 0.77,
    r = entry + 0.77,
    ceiling = top - (blue ? 2.92 : 2.65)
  shell(
    b,
    parts,
    [
      point(g, 0, 0),
      point(g, l, 0),
      point(g, l, -0.42),
      point(g, r, -0.42),
      point(g, r, 0),
      point(g, g.len, 0),
      ...ring.slice(2),
    ],
    item.base - 1,
    ceiling,
    blue ? 0x51758a : 0xd3d8d8,
  )
  const upper = [point(f, 0, 0), point(f, f.len, 0), ...ring.slice(2)]
  shell(b, parts, upper, ceiling, top, blue ? 0x7397ad : chalk)
  roof(b, upper, ceiling, blue ? 0x466887 : 0xc2c5c3)
  const lip = blue ? 0.38 : edge,
    crown = top + (blue ? 0.19 : 0.16)
  f.ledge(
    blue ? 0x8ca6c0 : whiteTrim,
    f.len / 2,
    crown - 0.121,
    f.len + 0.048,
    0.242,
    lip + 0.06,
    lip / 2 - 0.03,
  )
  f.ledge(0x768185, f.len / 2, crown - 0.013, f.len + 0.058, 0.037, lip + 0.08, lip / 2 - 0.028)
  parts.push(volume(w, w.len / 2, edge - lip / 2, w.len, lip, crown - 0.24, crown))
  if (near) siding(f, top, blue)
  for (const j of [0, 1]) slider(f, id, (j ? 0.74 : 0.26) * f.len, blue ? 2.63 : 2.43, j, near)
  if (blue) {
    const end = new Wall(b, ...upper[3], ...upper[0])
    if (near) siding(end, top, true)
    for (const [i, x] of [1.19, 6.53, 11.14, 15.82].entries()) slider(end, id, x, 1.59, i + 2, near)
  }
  if (id === '0056111') {
    screen(f, parts, near)
    planter(g, 7.48, parts, true, near)
  }
  if (id === '0102769') for (const u of [1.87, 7.03]) planter(g, u, parts, false, near)
  const width = blue ? 4.82 : 4.69
  garage(g, id, width, near)
  entrance(g, id, near)
  apron(g, entry, sill, 1.52, 0.42, near ? route : undefined)
  apron(g, drive, slab, width, 0, near ? route : undefined)
  return recordProfile(item, parts)
}
