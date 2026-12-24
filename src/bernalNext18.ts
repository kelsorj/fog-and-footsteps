// East Franconia below Samoset. Survey depths are inward from the
// original ring. The five flat fronts have separate cap, glass, skirt
// and garage planes. Elevations are absolute USGS 2023 heights.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { ivory, point, panel, shell, volume, type Part } from './houseDetails'
import { type Access, portalSteps } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const lots = {
  '0126586': [-685.54, 5251.42, 6, 3],
  '0114118': [-694.21, 5260.66, 4, 2],
  '0144724': [-698.52, 5258.49, 6, 1],
  '0144508': [-701.65, 5264.98, 4, 1],
  '0151498': [-705.41, 5272.49, 4, 1],
  '0150570': [-708.75, 5279.15, 4, 1],
  '0148584': [-712.09, 5285.81, 4, 1],
} as const
const white = 0xf3f1e9,
  dark = 0x27282d,
  teal = 0x306348,
  orange = 0xb06642
const fronts = {
  '0144724': {
    top: 72.61,
    cap: 72.8,
    lip: 1.19,
    skirt: 1.68,
    glass: 1.83,
    ceiling: 69.21,
    wall: 2.18,
    paint: 0xd5dfc7,
    trim: 0xdce6d6,
    drive: [1.82, 66.63, 2.39],
    entry: [5.92, 66.67, 0.59],
    door: 0x8a4937,
  },
  '0144508': {
    top: 72.51,
    cap: 72.68,
    lip: 1.21,
    skirt: 1.67,
    glass: 1.81,
    ceiling: 69.33,
    wall: 2.1,
    paint: 0x747a82,
    trim: 0x85888c,
    drive: [2.09, 66.71, 2.65],
    entry: [7.38, 66.73, 0.74],
    door: 0x383b3d,
  },
  '0151498': {
    top: 72.61,
    cap: 72.73,
    lip: 1.16,
    skirt: 1.71,
    glass: 1.85,
    ceiling: 69.31,
    wall: 2.11,
    paint: 0xe1c7aa,
    trim: 0xf1dec8,
    drive: [1.79, 66.74, 2.21],
    entry: [6.31, 66.72, 0.55],
    door: 0x58483a,
  },
  '0150570': {
    top: 72.48,
    cap: 72.69,
    lip: 1.24,
    skirt: 1.66,
    glass: 1.8,
    ceiling: 69.27,
    wall: 2.13,
    paint: 0xf2e9ac,
    trim: white,
    drive: [1.87, 66.68, 2.4],
    entry: [6.58, 66.58, 0.58],
    door: 0x625847,
  },
  '0148584': {
    top: 72.4,
    cap: 72.5,
    lip: 1.23,
    skirt: 1.65,
    glass: 1.84,
    ceiling: 69.18,
    wall: 2.25,
    paint: 0x535156,
    trim: white,
    drive: [1.89, 66.46, 2.42],
    entry: [7.01, 66.51, 0.68],
    door: 0x202023,
  },
} as const
type Site = keyof typeof fronts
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

function grate(g: Wall, l: number, r: number, y: number, h: number, tint: number, ornate = false) {
  const n = Math.ceil((r - l) / 0.196)
  for (let i = 0; i <= n; i++) g.ledge(tint, l + ((r - l) * i) / n, y + h / 2, 0.026, h, 0.028, 0.082)
  for (const t of [0, h * 0.48, h]) g.ledge(tint, (l + r) / 2, y + t, r - l, 0.03, 0.03, 0.082)
  if (ornate)
    for (let i = 1; i < n; i += 2)
      for (const t of [0.24, 0.75]) {
        const x = l + ((r - l) * i) / n,
          mid = y + h * t
        for (const sign of [-1, 1])
          for (const k of [-1, 1])
            g.b.rod(tint, g.pt(x, mid + h * 0.154 * sign, 0.082), g.pt(x + k * 0.151, mid, 0.082), 0.017)
      }
}
function drive(g: Wall, id: Site | '0114118', near: boolean) {
  const [x, y, w] = id === '0114118' ? [5.56, 66.61, 2.32] : fronts[id].drive
  const [frame, color, cols, rows] = {
    '0114118': [0xdadbd6, white, 4, 4],
    '0144724': [0xad5748, 0xd78d76, 2, 1],
    '0144508': [0x743a2e, 0x9e5239, 1, 10],
    '0151498': [0xb69678, ivory, 2, 5],
    '0150570': [0xcfbd78, 0xf3e5a7, 3, 5],
    '0148584': [0x424342, 0x555654, 1, 1],
  }[id]
  const l = x - w / 2,
    h = 2.226
  g.face('flat', dark, l - 0.05, y - 0.138, w + 0.1, h + 0.197, 0.026)
  g.face('flat', frame, l, y - 0.121, w, h + 0.121, 0.041)
  const gap = rows < 2 || rows === 10 ? 0.008 : 0.032
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const u = l + (w * i) / cols + gap,
        t = y + (j * h) / rows + gap,
        W = w / cols - gap * 2,
        H = h / rows - gap * 2
      g.face('flat', color, u, t, W, H, 0.055)
      if (!near) continue
      if (id === '0114118' && j === 3)
        for (let a = 0; a < 2; a++)
          for (let k = 0; k < 2; k++)
            g.face('flat', dark, u + 0.039 + a * W * 0.47, t + 0.043 + k * H * 0.47, W * 0.394, H * 0.36, 0.068)
      else if (id === '0151498' && j === 4) {
        const center = g.pt(u + W / 2, t + 0.087, 0.067)
        const arc = (a: number) => g.pt(u + W * (0.5 + 0.44 * Math.cos(a)), t + 0.087 + 0.211 * Math.sin(a), 0.067)
        for (let k = 0; k < 5; k++)
          g.b.triangle('flat', dark, center, arc((k * Math.PI) / 5 + 0.046), arc(((k + 1) * Math.PI) / 5 - 0.046))
      } else if (id === '0150570' || id === '0114118') {
        g.face('flat', frame, u + 0.033, t + 0.033, W - 0.066, H - 0.066, 0.064)
        g.face('flat', color, u + 0.056, t + 0.056, W - 0.112, H - 0.112, 0.068)
      }
    }
  if (near && (id === '0144724' || id === '0148584'))
    for (const sign of [-1, 1]) {
      const a = x + sign * (w / 2 - 0.371)
      g.ledge(0x898371, a, y + 0.205, 0.366, 0.115, 0.036, 0.073)
      for (let j = 0; j < 4; j++) g.face('flat', dark, a - 0.17, y + 0.166 + j * 0.027, 0.34, 0.012, 0.095)
    }
}
function porch(g: Wall, id: Site, parts: Part[], near: boolean) {
  const {
      entry: [x, y, inset],
      door,
    } = fronts[id],
    f = panel(g, 0, g.len, -inset)
  const stone = id === '0144724' || id === '0151498',
    screen = id === '0151498' || id === '0150570'
  const l = x - 1.552,
    r = x + 0.696
  f.face('flat', id === '0148584' ? 0xbdbeaf : 0x644b3f, l, y - 0.135, r - l, 2.493, 0.01)
  glass(f, x - 1.033, y + 0.699, 0.759, 1.493, id === '0148584' ? dark : white, [0.5])
  f.face('flat', dark, x - 0.554, y - 0.098, 1.103, 2.328, 0.019)
  f.face('flat', door, x - 0.507, y - 0.088, 1.014, 2.243, 0.047)
  if (near) {
    f.ledge(0xa89166, x - 0.39, y + 0.977, 0.06, 0.103, 0.048, 0.068)
    if (id === '0144724')
      for (let j = 0; j < 4; j++) f.face('flat', dark, x - 0.429 + j * 0.222, y + 1.736, 0.18, 0.226, 0.061)
    if (id === '0148584')
      for (let j = 1; j < 6; j++) f.face('flat', 0x39393e, x - 0.486, y + j * 0.35, 0.972, 0.017, 0.063)
  }
  if (stone || screen) grate(g, l, x - 0.846, y + 0.7, 1.57, screen ? 0x9d9388 : ivory, near)
  if (screen) {
    grate(g, x - 0.846, r, y, 2.27, id === '0150570' ? white : 0x524942, near)
    parts.push(volume(g, x - 0.075, 0.082, r - x + 0.846, 0.028, y - 0.23, y + 2.27))
  }
  mass(g, parts, stone ? 0xd6ad8c : white, l, x - 0.846, -inset, 0.008, y - 0.43, 1.128)
  if (id === '0148584') {
    mass(g, parts, dark, 3.719, 4.642, 0.012, 0.758, y - 0.25, 1.019)
    for (let j = -2; j <= 2; j++) {
      const tip = g.pt(4.166 + j * 0.201, y + 1.38 - Math.abs(j) * 0.1, 0.344)
      g.b.rod(0x665438, g.pt(4.191, y + 0.74, 0.342), tip, 0.034)
      g.b.solid('crown', 0x60643c, ...tip, 0.159, 0.216, 0.174)
    }
  }
}
// On the last lot the city terrain drops below the entry. Returns rise
// from 66.31 m on the apron to 66.48–66.54 m near the door.
function apron(g: Wall, y: number, access?: Access) {
  const xs = [5.28, 5.99, 7.54, 7.844],
    depths = [-0.68, 0.395, 1.87, 2.827]
  const vertices = depths.flatMap((d, i) =>
    xs.map((x, j) => {
      const ground = g.b.at(...point(g, x, d)) + 0.018
      const blend = j === 0 || j === 3 ? 0 : [1, 1, 0.42, 0][i]
      return g.pt(x, ground + (y - ground) * blend, d)
    }),
  )
  const index: number[] = []
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const a = i * 4 + j
      index.push(a, a + 4, a + 5, a, a + 5, a + 1)
    }
  for (let i = 0; i < index.length; i += 3)
    g.b.triangle('flat', 0xb4aba0, vertices[index[i]], vertices[index[i + 1]], vertices[index[i + 2]])
  if (access) {
    const mesh = new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(vertices.flat(), 3))
      .setIndex(index)
    access.colliders.push(access.walker.ground(new Mesh(mesh, [])))
    mesh.dispose()
  }
}
function flat(map: Wall, tail: Point[], id: Site, parts: Part[], base: number, near: boolean, access?: Access) {
  const L = map.len,
    s = fronts[id],
    {
      top,
      cap,
      lip,
      ceiling,
      paint,
      trim,
      entry: [x, y, inset],
    } = s
  const g = panel(map, 0, L, -s.wall),
    l = x - 1.552,
    r = x + 0.696
  const stone = id === '0144724' || id === '0151498'
  const lower = stone ? 0xc9a785 : id === '0144508' ? 0x858a8e : white
  shell(
    g.b,
    parts,
    [point(g, 0, 0), point(g, l, 0), point(g, l, -inset), point(g, r, -inset), point(g, r, 0), point(g, L, 0), ...tail],
    base,
    ceiling,
    lower,
  )
  drive(g, id, near)
  porch(g, id, parts, near)
  if (id === '0148584') apron(g, y, access)
  if (near) {
    if (stone)
      for (let i = 0; i < 16; i++) {
        const t = y + i * 0.169
        for (const [a, b] of [
          [0, s.drive[0] - s.drive[2] / 2 - 0.06],
          [s.drive[0] + s.drive[2] / 2 + 0.06, l],
          [r, L],
        ]) {
          if (t >= ceiling) continue
          for (let u = a; u < b - 0.04;) {
            const w = Math.min(b - u, 0.372 + 0.133 * ((i + Math.floor((u - a) * 5)) % 4))
            g.face(
              'flat',
              [0xb28a71, 0xdeb791, 0xd4ad86, 0xd4bf9d][(i + Math.floor(u * 9)) % 4],
              u,
              t,
              w - 0.015,
              0.154,
              0.014,
            )
            u += w
          }
        }
      }
    if (id === '0148584') g.ledge(dark, 4.21, y + 2.226, 0.18, 0.16, 0.157, 0.065)
    if (id === '0144508') for (const u of [0.415, 3.871]) g.ledge(ivory, u, y + 2.158, 0.227, 0.149, 0.217, 0.094)
    for (const u of id === '0148584' ? [0.314] : [0.314, Math.min(l - 0.324, s.drive[0] + 2.526)]) {
      const v = y + 1.557
      g.b.quad(
        'flat',
        dark,
        g.pt(u - 0.123, v, 0.041),
        g.pt(u, v - 0.16, 0.041),
        g.pt(u + 0.123, v, 0.041),
        g.pt(u, v + 0.16, 0.041),
      )
    }
  }
  const f = panel(map, 0, L, -s.glass)
  const ring = [point(f, 0, 0), point(f, L, 0), ...tail]
  shell(f.b, parts, ring, ceiling, top, paint)
  roof(f.b, ring, ceiling, trim)
  const sill = ceiling + 1.247
  const skirt = id === '0150570' || id === '0148584' ? white : paint
  mass(map, parts, skirt, 0, L, -s.glass - 0.021, -s.skirt, ceiling, sill - ceiling)
  mass(map, parts, trim, 0, L, -s.glass - 0.24, -lip, cap - 0.187, 0.187)
  for (const u of [0, L - 0.148]) mass(map, parts, trim, u, u + 0.148, -s.glass - 0.051, -lip, ceiling, cap - ceiling)
  const black = id === '0148584' || id === '0151498'
  for (const k of [-1, 1]) {
    const w = L * 0.336,
      c = L * (0.5 + k * 0.184)
    glass(
      f,
      c,
      sill + 0.019,
      w,
      1.025,
      black ? dark : white,
      id === '0148584' ? [k < 0 ? 0.347 : 0.653] : id === '0150570' ? [0.33, 0.67] : [0.236, 0.764],
      k < 0 ? 53 : 57,
    )
    if (near && !['0148584', '0144724'].includes(id)) {
      const edge = c - w / 2 + 0.066
      if (id === '0150570') {
        const n = k < 0 ? 12 : 17
        for (let j = 0; j < n; j++) {
          const span = (w - 0.132) / 17
          f.face(
            'flat',
            [0xb6b6b1, 0xd0cfc4, 0xe6e1db, 0xc8c6c1][j % 4],
            edge + j * span,
            sill + 0.085,
            span - 0.009,
            0.799,
            0.053,
          )
        }
      } else {
        const slats = id === '0144508'
        for (let j = 0; j < 10; j++)
          f.face(
            'flat',
            slats ? 0x9ca7aa : 0x878884,
            edge,
            sill + 0.086 + j * 0.081,
            w - 0.132,
            slats ? 0.064 : 0.052,
            0.052,
          )
      }
    }
    if (id === '0144724') f.face('flat', white, c + (k < 0 ? -0.5 : 0.264) * w, sill + 0.51, 0.236 * w, 0.04, 0.071)
  }
  if (!near) return
  if (stone) boards(panel(map, 0, L, -s.skirt), ceiling, sill - ceiling, 0xa39787)
  if (id === '0151498') boards(f, sill, cap - sill - 0.2, 0xb39b7b)
  else if (id === '0148584') {
    for (let j = 0; j < 12; j++)
      for (let u = 0.14 + 0.086 * (j % 2); u < L - 0.301; u += 0.183)
        f.face(
          'flat',
          [0x656367, 0x626063, 0x59595c][(j + Math.floor(u * 7)) % 3],
          u,
          sill + 0.133 * j,
          0.171,
          0.126,
          0.014,
        )
  } else boards(f, sill, cap - sill - 0.186, id === '0144508' ? 0x555e69 : 0xbeb9a6, 0.157, L - 0.159, true)
}
// Cross sections through the two pitched roofs give different ridge
// offsets. Keep the measured eaves, with a stepped collision profile.
function gable(map: Wall, parts: Part[], green: boolean, near: boolean) {
  const L = map.len,
    eave = green ? 70.81 : 72.59,
    peak = green ? 72.54 : 74.42,
    apex = green ? 3.92 : 4.22
  const depth = green ? 1.23 : 2.79,
    run = green ? 10.45 : 11.77
  const f = panel(map, 0, L, -depth),
    trim = green ? teal : white
  const top = (u: number) => eave + (peak - eave) * (u < apex ? u / apex : (L - u) / (L - apex))
  const corner = (u: number, d = 0) => f.pt(u, top(u), d)
  f.b.triangle('flat', green ? 0x397484 : orange, corner(0), corner(L), corner(apex))
  f.b.triangle('flat', green ? 0x397484 : orange, corner(L, -run), corner(0, -run), corner(apex, -run))
  for (const edge of [0, L]) {
    f.b.quad('flat', dark, corner(edge), corner(apex), corner(apex, -run), corner(edge, -run))
    f.b.rod(trim, corner(edge, 0.024), corner(apex, 0.024), 0.15)
    for (let i = 0; i < 8; i++) {
      const step = (edge - apex) / 8
      parts.push(volume(f, apex + step * (i + 0.5), -run / 2, Math.abs(step), run, eave, top(apex + step * i)))
    }
  }
  if (near)
    for (let t = 0.117; t < peak - eave - 0.086; t += green ? 0.124 : 0.236) {
      const ratio = t / (peak - eave),
        l = apex * ratio
      f.face('flat', green ? 0x1b525f : 0x854e34, l, t + eave, L * (1 - ratio), 0.014, 0.016)
      if (green)
        for (let u = l + 0.11; u < l + L * (1 - ratio); u += 0.229)
          f.face('flat', 0x295760, u, t + eave - 0.113, 0.009, 0.11, 0.014)
    }
}
function landing(g: Wall, access: Access | undefined, l: number, r: number, d: number, back: number, y: number) {
  g.ledge(0xb69d89, (l + r) / 2, y - 0.083, r - l, 0.166, back - d, -(back + d) / 2)
  if (access) {
    const [x, z] = point(g, (l + r) / 2, -(back + d) / 2)
    access.colliders.push(access.walker.box(x, y - 0.083, z, r - l, 0.166, back - d, g.yaw))
  }
}
function cottage(map: Wall, tail: Point[], parts: Part[], base: number, near: boolean, access?: Access) {
  const L = map.len,
    x = 4.38,
    level = 67.93
  const f = panel(map, 0, L, -3.74)
  shell(map.b, parts, [point(f, 0, 0), point(f, L, 0), ...tail], base, 70.81, 0x40747e)
  mass(map, parts, teal, 0, L, -3.75, -1.238, 70.57, 0.24)
  for (const [u, w] of [
    [0.776, 0.66],
    [1.962, 1.244],
    [3.21, 0.731],
    [5.746, 1.367],
  ]) {
    glass(f, u, 68.348, w, 1.851, teal, [0.5])
    f.face('flat', teal, u - w / 2, 69.19, w, 0.048, 0.072)
  }
  f.face('flat', dark, x - 0.51, level - 0.074, 1.02, 2.227, 0.041)
  for (const [l, r] of [
    [0, x - 0.589],
    [x + 0.589, L],
  ]) {
    mass(map, parts, 0x2e7483, l, r, -3.75, -0.776, base, level - base)
    for (let u = l + 0.069; u < r; u += 0.177) map.ledge(0x58483f, u, 68.419, 0.131, 0.985, 0.089, -0.836)
    for (const y of [68.013, 68.876]) map.ledge(0x4e4239, (l + r) / 2, y, r - l, 0.077, 0.064, -0.92)
    for (const u of [l + 0.155, r - 0.155])
      mass(map, parts, teal, u - 0.069, u + 0.069, -1.662, -1.514, level, 70.57 - level)
  }
  if (near)
    for (const u of [3.24, 5.418, 5.919, 6.11]) {
      map.b.solid('crown', 0x52613b, ...map.pt(u, 68.649, -1.193), 0.521, 0.91, 0.552)
    }
  if (near) for (let i = 0; i < 17; i++) map.ledge(ivory, 0.244 + i * 0.414, 70.544, 0.061, 0.065, 0.126, -1.221)
  portalSteps(panel(map, x - 0.589, x + 0.589, -2.694), level, 1.947, near, access, [], 0x806859)
  landing(map, access, x - 0.589, x + 0.589, 2.694, 3.74, level)
  gable(map, parts, true, near)
}
function stairHouse(map: Wall, tail: Point[], parts: Part[], base: number, near: boolean, access?: Access) {
  const L = map.len,
    f = panel(map, 0, L, -3.1),
    x = 3.878,
    level = 70.171
  shell(map.b, parts, [point(f, 0, 0), point(f, L, 0), ...tail], base, 72.59, orange)
  if (near) boards(f, 66.63, 5.96, 0x83452c)
  for (const u of [1.314, 5.369]) {
    glass(f, u, 69.996, 0.864, 1.656, dark, [0.5])
    grate(f, u - 0.45, u + 0.45, 69.972, 1.688, dark)
  }
  glass(f, 0.74, 68.26, 1.04, 0.632, ivory, [0.5])
  f.face('flat', 0x342d30, x - 0.454, level - 0.11, 0.908, 2.247, 0.043)
  grate(f, x - 0.442, x + 0.442, level, 2.115, dark)
  mass(map, parts, orange, 4.041, L, -3.114, -1.479, base, 69.52 - base)
  const face = panel(map, 4.041, L, -1.479)
  face.ledge(white, face.len / 2, 69.481, face.len + 0.128, 0.102, 0.198, 0.044)
  drive(panel(map, 0, L, -1.479), '0114118', near)
  // The outer wall conceals the first landing in the street photograph.
  // Turn the lower run onto the uphill flight leading right to the door.
  const middle = 68.174
  portalSteps(panel(map, 0.062, 1.16, -1.897), middle, 1.937, near, access, [0], 0x99694f)
  landing(map, access, 0.062, 1.16, 1.897, 3.1, middle)
  const across = new Wall(map.b, ...point(map, 3.39, -3.1), ...point(map, 3.39, -1.897))
  portalSteps(across, level, 2.23, near, access, [], 0xa66545, middle)
  landing(map, access, 3.39, 4.343, 1.897, 3.1, level)
  mass(map, parts, orange, 1.16, 4.041, -1.768, -0.731, base, 67.58 - base)
  // The visible coping follows a continuous slope above the treads.
  for (const d of [-1.897, -1.748]) {
    map.b.quad(
      'flat',
      orange,
      map.pt(1.16, base, d),
      map.pt(3.39, base, d),
      map.pt(3.39, level + 0.273, d),
      map.pt(1.16, middle + 0.273, d),
    )
  }
  map.b.quad(
    'flat',
    orange,
    map.pt(1.16, middle + 0.273, -1.897),
    map.pt(3.39, level + 0.273, -1.897),
    map.pt(3.39, level + 0.273, -1.748),
    map.pt(1.16, middle + 0.273, -1.748),
  )
  map.ledge(orange, 1.16, (base + middle + 0.273) / 2, 0.026, middle + 0.273 - base, 0.149, -1.8225)
  parts.push(volume(map, 2.275, -1.8225, 2.23, 0.149, base, level + 0.273))
  map.b.rod(ivory, map.pt(1.16, middle + 0.293, -1.816), map.pt(3.39, level + 0.293, -1.816), 0.034)
  mass(map, parts, orange, 3.39, 4.07, -1.897, -1.748, base, level + 0.273 - base)
  for (let i = 0; i < 5; i++)
    map.b.solid('crown', i === 3 ? 0x994746 : 0x535e38, ...map.pt(1.493 + i * 0.505, 67.72, -1.109), 0.667, 0.529, 0.48)
  gable(map, parts, false, near)
}
export function bernalNext18(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const id = item.id as keyof typeof lots
  if (!Object.hasOwn(lots, id)) return
  const [x, z, n, i] = lots[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const [a, c, ...tail] = [...item.p.slice(i), ...item.p.slice(0, i)]
  const map = new Wall(b, ...a, ...c),
    base = item.base - 1
  const parts: Part[] = []
  if (id === '0126586') cottage(map, tail, parts, base, near, near ? route : undefined)
  else if (id === '0114118') stairHouse(map, tail, parts, base, near, near ? route : undefined)
  else flat(map, tail, id, parts, base, near, near ? route : undefined)
  return recordProfile(item, parts)
}
