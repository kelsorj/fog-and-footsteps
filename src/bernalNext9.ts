// The four projecting fronts immediately uphill from the cream balcony on
// Bradford. The 2023 roof samples separate the main planes from the raised
// front edges and the thin high outline on the cedar house.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { type Batch, type Building, type V, Wall, cell, roof } from './geometry'
import { ivory, panel, point, shell, volume, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = {
  '0097653': {
    first: [-954.01, 5676.27],
    top: 29.62,
    crown: 29.81,
    edge: 1.41,
    paint: 0xa98871,
    base: 0xdddccf,
    entry: 6.48,
    sill: 24.44,
    drive: 2.96,
    slab: 24.01,
  },
  '0096985': {
    first: [-952.31, 5668.87],
    top: 31.37,
    crown: 31.57,
    edge: 1.33,
    paint: 0xbc5942,
    base: 0xd6d7cf,
    entry: 6.53,
    sill: 26.16,
    drive: 3.04,
    slab: 25.68,
  },
  '0095014': {
    first: [-950.53, 5661.32],
    top: 33.05,
    crown: 33.24,
    edge: 1.25,
    paint: 0xc9dec8,
    base: 0xe2dfc6,
    entry: 6.52,
    sill: 27.96,
    drive: 2.99,
    slab: 27.39,
  },
  '0096981': {
    first: [-948.83, 5653.88],
    top: 35.17,
    crown: 35.22,
    edge: 1.23,
    paint: 0xc69c6e,
    base: 0x423d3a,
    entry: 6.44,
    sill: 29.88,
    drive: 2.91,
    slab: 29.21,
  },
} as const
type Site = keyof typeof homes
const iron = 0x262729,
  ink = 0x202e38,
  concrete = 0xb8afa0

function windows(f: Wall, id: Site, near: boolean) {
  const { top } = homes[id],
    pine = id === '0097653',
    coral = id === '0096985',
    mint = id === '0095014'
  const width = pine ? 2.61 : mint ? 2.54 : 2.47,
    trim = pine ? 0xd2d6d2 : mint ? ivory : iron,
    y = top - 2.035
  if (near) {
    if (pine || coral) {
      for (let j = 1; j * 0.129 < f.len; j++) {
        const c = coral ? 0x893f36 : j % 3 ? 0x856c5e : 0xb49780
        f.face('flat', c, j * 0.129, top - 2.85, pine ? 0.041 : 0.013, 2.85, 0.013)
      }
    } else
      for (let h = top - 0.145; h > top - 2.85; h -= 0.142)
        f.face('flat', mint ? 0x8c9c89 : 0x916744, 0, h, f.len, 0.017, 0.012)
  }
  if (coral) {
    f.face('flat', ink, f.len / 2 - 0.69, y, 1.38, 1.51, 0.024)
    f.face('flat', 0x405e71, f.len / 2 - 0.658, y + 0.042, 1.316, 1.426, 0.03)
  }
  for (const j of [0, 1]) {
    const mid = j ? f.len - 1.88 : 1.88,
      l = mid - width / 2
    f.face('flat', trim, l, y, width, 1.51, 0.04)
    const [u, v, r] = cell((mint ? 56 : pine ? 49 : coral ? 51 : 53) + j)
    f.face('glass', pine ? 0xb8e0f6 : 0xbdd6e8, l + 0.062, y + 0.062, width - 0.124, 1.386, 0.053, [
      u + 0.014,
      v + 0.012,
      r - 0.014,
      v + 0.077,
    ])
    if (mint || pine) {
      const n = near ? 24 : 8,
        step = (width - 0.143) / n
      for (let k = 0; k < n; k++) {
        const fold = (k + 0.5) / n,
          side = fold < 0.23 || fold > 0.77
        f.face(
          'flat',
          side ? (mint ? 0x646873 : 0x8294a3) : k % 3 === 0 ? 0xbfc5ce : 0x9aa6b3,
          l + 0.072 + step * k,
          y + 0.078,
          step - 0.002,
          1.361,
          0.064,
          undefined,
          0.81,
        )
      }
    } else if (coral) f.face('flat', 0x9ba4ad, l + (j ? 0.068 : width - 0.407), y + 0.07, 0.339, 1.365, 0.066)
    else f.face('flat', 0x658593, l + 0.648, y + 0.068, width - 1.296, 1.373, 0.062, undefined, 0.68)
    for (const split of [0.23, 0.77]) f.face('flat', trim, l + width * split - 0.024, y, 0.048, 1.51, 0.077)
    if (mint) for (const x of [l, l + width]) f.ledge(ivory, x, top - 1.41, 0.091, 2.87, 0.122, 0.06)
    f.ledge(trim, mid, y, width + 0.053, 0.064, 0.136, 0.074)
  }
}

function garage(g: Wall, id: Site, near: boolean) {
  const { drive: x, slab: y } = homes[id],
    pine = id === '0097653',
    coral = id === '0096985',
    mint = id === '0095014'
  const body = mint ? 0xc7d0bc : coral ? 0xa2a399 : 0xe4e6e4
  const width = 4.84,
    l = x - width / 2
  g.face('flat', pine ? iron : mint ? ivory : 0x777873, l - 0.056, y - 0.35, width + 0.112, 2.578, 0.021)
  for (let i = 0; i < 4; i++) {
    const left = l + (i * width) / 4
    for (let j = 0; j < 5; j++) {
      const bottom = y + j * 0.434
      const band = j === 3 && (pine || mint)
      g.face(
        'flat',
        band ? ink : body,
        left + 0.03,
        bottom + 0.028,
        1.15,
        0.378,
        0.046,
        undefined,
        band ? 0.7 : 0.92,
      )
      if (coral && j === 3) g.face('flat', ink, left + 0.112, bottom + 0.148, 0.986, 0.146, 0.064)
      else if (!band && !pine && near)
        g.face(
          'flat',
          mint ? 0xbac8b2 : coral ? 0x979990 : 0xd6d7d4,
          left + 0.103,
          bottom + 0.104,
          1.004,
          0.226,
          0.057,
        )
    }
    if (near && (pine || mint) && (i === 0 || i === 3)) {
      for (const offset of [0.423, 0.6])
        g.face('flat', 0x646764, left + offset, y + 0.117, 0.159, 0.15, 0.061)
    }
  }
  if (!pine && !coral) g.face('flat', 0x686259, x + 1.77, y + 1.012, 0.286, 0.079, 0.072)
}

function gate(g: Wall, id: Site, parts: Part[], near: boolean) {
  const { entry: x, sill: y } = homes[id],
    mint = id === '0095014',
    coral = id === '0096985'
  const back = panel(g, 0, g.len, -0.69),
    c = mint ? 0x9d9d90 : iron
  back.face('flat', ink, x - 0.742, y - 0.236, 1.484, 2.451, 0.02)
  // The mint house's close views resolve a white paneled door. Keep
  // the other openings simple where foliage or shade hides the leaf.
  back.face('flat', mint ? 0xdedbcf : coral ? 0x69716e : 0x323236, x - 0.237, y, 0.948, 2.104, 0.035)
  if (mint)
    for (const j of [0, 1, 2])
      for (const i of [0, 1])
        back.face('flat', 0xc6c3ba, x - 0.157 + i * 0.43, y + 0.112 + j * 0.654, 0.352, 0.555, 0.05)
  for (const u of [-0.739, -0.272, 0.732]) g.ledge(c, x + u, y + 1.075, 0.033, 2.15, 0.041, 0.025)
  for (const h of [0.044, 1.031, 2.126]) g.ledge(c, x, y + h, 1.492, 0.032, 0.039, 0.025)
  if (!mint) {
    for (const u of [-0.49, 0.06, 0.404]) g.ledge(c, x + u, y + 1.075, 0.018, 2.15, 0.024, 0.026)
  } else
    for (const k of [0, 1]) {
      const cx = x + 0.222,
        cy = y + 0.54 + k * 1.03
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        const at = (d: number, shift: number) =>
          g.pt(cx + d * Math.cos(a + shift), cy + d * Math.sin(a + shift), 0.036)
        const end = at(i % 2 ? 0.62 : 0.469, 0)
        if (near) {
          const bend = at(0.275, 0.216)
          g.b.rod(c, at(0, 0), bend, 0.018)
          g.b.rod(c, bend, end, 0.019)
        } else g.b.rod(c, at(0, 0), end, 0.02)
      }
    }
  parts.push(volume(g, x, 0.025, 1.502, 0.04, y - 0.24, y + 2.145))
  g.ledge(iron, x - 0.918, y + 1.91, 0.173, 0.091, 0.036, 0.038)
}

// The uphill end of each lot stands 1.5–1.9 m above the downhill end.
// Match the transition to the actual sidewalk and use the same triangles
// in physics. Preserve the tree strip outside the end of the apron.
export function apron(g: Wall, x: number, y: number, span: number, inset: number, access?: Access, run = 4.46) {
  const vertices: V[] = [],
    indices: number[] = []
  const cols = 4
  for (let i = 0; i <= 10; i++) {
    const t = Math.max(i - 1, 0) / 9,
      d = i === 0 ? -inset : 0.77 + t * run
    for (let j = 0; j <= cols; j++) {
      const u = x + (j / cols - 0.5) * span,
        ground = g.b.at(...point(g, u, d)) + 0.03,
        p = g.pt(u, Math.max(ground, y + (ground - y) * t), d)
      vertices.push(p)
      const k = vertices.length - 1,
        a = k - cols - 2
      if (i && j) indices.push(a, k - 1, k, a, k, a + 1)
      if (i && (j === 0 || j === cols)) {
        const q = vertices[k - cols - 1]
        g.b.quad('flat', 0x9d978e, q, p, [p[0], p[1] - 1.21, p[2]], [q[0], q[1] - 1.21, q[2]])
      }
      if ((i === 4 || i === 7) && j) g.b.rod(0x8b8379, vertices[k - 1], p, 0.014)
    }
  }
  for (let i = 0; i < indices.length; i += 3)
    g.b.triangle('flat', concrete, vertices[indices[i]], vertices[indices[i + 1]], vertices[indices[i + 2]])
  if (access) {
    const mesh = new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(vertices.flat(), 3))
      .setIndex(indices)
    access.colliders.push(access.walker.ground(new Mesh(mesh, [])))
    mesh.dispose()
  }
}

function retaining(g: Wall, id: Site, parts: Part[], near: boolean) {
  const { slab } = homes[id],
    mint = id === '0095014',
    color = mint ? 0xb1aca1 : 0x975e4b
  for (let i = 0; i < 3; i++) {
    const d = i * 1.23 + 0.615,
      y = slab + 0.187 - i * 0.339
    g.ledge(color, 0.226, y - 0.704, 0.441, 1.408, 1.23, d)
    g.ledge(mint ? ivory : 0xb07559, 0.226, y, 0.476, 0.069, 1.232, d)
    parts.push(volume(g, 0.226, d, 0.441, 1.23, y - 1.408, y + 0.034))
    if (!mint) {
      g.b.solid('crown', 0x556339, ...g.pt(0.23, y + 0.297, d), 0.74, 0.734, 1.087)
      if (near) g.b.solid('crown', 0x7e8352, ...g.pt(0.16, y + 0.406, d + 0.19), 0.512, 0.586, 0.694)
    }
  }
}

// Narrow returns 1.15 m above the cedar house form a perimeter, with
// the central roof plane remaining visible underneath.
function outline(g: Wall, parts: Part[], near: boolean) {
  const h = homes['0096981'].top
  const ring = [
    [1.57, 1.31],
    [5.83, 1.31],
    [5.83, 5.46],
    [2.77, 5.46],
    [2.77, 7.26],
    [1.57, 7.26],
  ]
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length]
    const w = new Wall(g.b, ...point(g, a[0], -a[1]), ...point(g, b[0], -b[1]))
    w.ledge(iron, w.len / 2, h + 1.12, w.len, 0.059, 0.055)
    const n = Math.ceil(w.len / (near ? 0.24 : 0.91))
    for (let j = 0; j < n; j++) w.ledge(iron, (j * w.len) / n, h + 0.552, 0.033, 1.104, 0.033)
    parts.push(volume(w, w.len / 2, 0, w.len, 0.065, h, h + 1.15))
  }
}

export function bernalNext9(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const { p } = item,
    id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { first, top, crown, edge, paint, base, entry, sill, drive, slab } = homes[id]
  if (p.length !== 4 || p[0][0] !== first[0] || p[0][1] !== first[1]) return
  const g = new Wall(b, ...p[0], ...p[1]),
    lip = 0.35,
    f = panel(g, 0, g.len, edge - lip),
    l = entry - 0.756,
    r = entry + 0.756,
    ceiling = top - 2.85,
    parts: Part[] = []
  shell(
    b,
    parts,
    [p[0], point(g, l, 0), point(g, l, -0.69), point(g, r, -0.69), point(g, r, 0), ...p.slice(1)],
    item.base - 1,
    ceiling,
    base,
  )
  const upper = [point(f, 0, 0), point(f, f.len, 0), ...p.slice(2)]
  shell(b, parts, upper, ceiling, top, paint)
  roof(b, upper, ceiling, base)
  const cap = id === '0096981' ? 0x46443c : id === '0096985' ? 0x334657 : ivory
  const height = crown - top + 0.12
  f.ledge(cap, f.len / 2, crown - height / 2, f.len + 0.047, height, lip + 0.06, lip / 2 - 0.03)
  f.ledge(0x757c7d, f.len / 2, crown - 0.014, f.len + 0.053, 0.034, lip + 0.073, lip / 2 - 0.032)
  parts.push(volume(g, g.len / 2, edge - lip / 2, g.len, lip, crown - height, crown))
  windows(f, id, near)
  garage(g, id, near)
  gate(g, id, parts, near)
  apron(g, drive, slab, 4.84, 0, near ? route : undefined)
  apron(g, entry, sill, 1.5, 0.69, near ? route : undefined)
  // The stepped white divider at the downhill end belongs to the
  // cream balcony next door and is already drawn with that house.
  if (id !== '0097653') retaining(g, id, parts, near)
  if (id === '0096981') outline(g, parts, near)
  if (id === '0095014' || id === '0096981') {
    const cedar = id === '0096981',
      x = entry - 0.962
    g.ledge(cedar ? 0x96563d : 0xaaa498, x, sill - 0.103, 0.322, 0.631, 0.665, 0.342)
    parts.push(volume(g, x, 0.342, 0.322, 0.665, sill - 0.418, sill + 0.212))
    g.b.post(0x66563c, ...g.pt(x, sill + 0.2, 0.36), 1.587, 0.061)
    for (let j = 0; j < 7; j++) {
      const side = Math.sin(j * 2.34)
      g.b.solid(
        'crown',
        cedar ? 0x57643e : 0x69764f,
        ...g.pt(x + 0.266 * side, sill + 1.53 + j * 0.125, 0.44 + Math.cos(j * 1.43) * 0.235),
        0.47,
        0.516,
        0.486,
      )
    }
    if (cedar && near)
      for (let j = 0; j < 18; j++) {
        const u = 6.86 - j * 0.15,
          y = ceiling + 0.285 + 0.183 * Math.cos(j * 1.05)
        g.b.solid('crown', j % 4 === 1 ? 0x904351 : 0x64573b, ...f.pt(u, y, 0.106), 0.211, 0.192, 0.233)
      }
  }
  return recordProfile(item, parts)
}
