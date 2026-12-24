// The last five east Franconia homes face a lower service lane.
// Along the common Wall, t increases downhill and depth is positive inland.
// Roof plates and lane levels are from 2023 USGS returns in that frame.
import { type Batch, type Building, Wall, cell } from './geometry'
import { point, panel, shell, volume, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const lots = {
  '0086711': [-713.81, 5302.32, 8, 7.93, 15.64],
  '0092230': [-713.81, 5302.32, 13, 15.64, 23.35],
  '0091955': [-717.16, 5309.02, 12, 23.35, 30.91],
  '0091700': [-720.47, 5315.79, 12, 30.91, 38.49],
  '0127472': [-725.18, 5322.04, 10, 38.49, 46.14],
} as const
const twins = {
  '0092230': {
    roof: 71.04,
    cap: 71.24,
    soffit: 68.04,
    paint: 0xad9187,
    trim: 0xad9187,
    door: 0x383936,
    floor: 65.61,
    rear: 68.41,
  },
  '0091955': {
    roof: 70.6,
    cap: 70.73,
    soffit: 67.67,
    paint: 0x345ca4,
    trim: 0xf2e3c8,
    door: 0xe5ded0,
    floor: 64.9,
    rear: 67.98,
  },
  '0091700': {
    roof: 69.64,
    cap: 69.81,
    soffit: 66.77,
    paint: 0x858f82,
    trim: 0x93998a,
    door: 0x26393a,
    floor: 64.15,
    rear: 69.59,
  },
} as const
const white = 0xeeeae2,
  dark = 0x25272a,
  sage = 0x87a088,
  indigo = 0x7779b5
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

// A few primary views clearly show drawn blinds inside the glass.
function curtains(g: Wall, x: number, y: number, w: number, h: number, color: number) {
  for (const side of [-1, 1]) {
    const l = x + (side === -1 ? -w / 2 : 0) + 0.072
    g.face('flat', color, l, y + 0.107, w / 2 - 0.141, h - 0.206, 0.053)
    for (let j = 1; j <= 6; j++)
      g.face('flat', 0xa4a294, l + ((w / 2 - 0.141) * j) / 7, y + 0.107, 0.012, h - 0.206, 0.056)
  }
}
function garage(g: Wall, x: number, y: number, w: number, color: number, trim: number, rows: number, near: boolean) {
  const l = x - w / 2
  g.face('flat', dark, l - 0.045, y - 0.175, w + 0.09, 2.43, 0.019)
  g.face('flat', trim, l, y - 0.14, w, 2.35, 0.033)
  for (let j = 0; j < rows; j++) {
    const v = y + (j * 2.21) / rows
    for (let k = 0; k < 2; k++) {
      const u = l + (k * w) / 2
      g.face('flat', color, u + 0.054, v + 0.048, w / 2 - 0.108, 2.21 / rows - 0.096, 0.044)
      if (rows === 5 && near && (j === 0 || j === 4))
        g.face('flat', dark, u + w / 4 - 0.168, v + 0.14, 0.336, 0.09, 0.052)
    }
  }
}
function green(g: Wall, item: Building, parts: Part[], near: boolean) {
  const base = item.base - 1,
    L = g.len
  const back = panel(g, 0, L, -2.89)
  shell(g.b, parts, [point(back, 0, 0), point(back, L, 0), ...item.p.slice(0, 6)], base, 72.05, sage)
  mass(g, parts, sage, 0, 5.81, -2.91, -1.83, base, 69.64 - base)
  mass(g, parts, sage, L - 0.153, L, -2.91, -1.8, base, 70.421 - base)
  mass(g, parts, 0x93a992, 0, L, -2.96, -2.45, 70.04, 2.01)
  mass(g, parts, 0xabc4bf, 0, L, -2.96, -2.24, 71.86, 0.33)
  const upper = panel(g, 0, L, -2.45)
  if (near)
    for (let j = 0; j < 11; j++) {
      const y = 70.08 + j * 0.158
      upper.face('flat', 0x576e5d, 0, y, L, 0.012, 0.012)
      for (let t = 0.09 + (j % 2) * 0.133; t < L; t += 0.266) upper.face('flat', 0x607563, t, y, 0.009, 0.158, 0.013)
    }
  for (const x of [2.785, 4.836]) {
    glass(upper, x, 69.98, 1.824, 1.364, 0x525656, [0.5])
    if (near) curtains(upper, x, 69.98, 1.824, 1.364, 0xd1cabb)
  }
  const f = panel(g, 0, L, -1.83)
  garage(f, 2.98, 66.18, 4.604, white, white, 1, near)
  if (near) for (const x of [1.48, 4.41]) f.ledge(0x928b7d, x, 68.24, 0.326, 0.119, 0.039, 0.067)
  // The coping slopes across the garage, then clears a tall semicircular opening.
  const x0 = 5.81,
    x1 = L - 0.153,
    m = (x0 + x1) / 2,
    rad = (x1 - x0) / 2
  const slope = (x: number) => 69.77 + 0.092 * x
  const strip = (l: number, r: number, a: number, b: number) => {
    for (const d of [-1.71, -1.87])
      g.b.quad('flat', sage, g.pt(l, a, d), g.pt(r, b, d), g.pt(r, slope(r), d), g.pt(l, slope(l), d))
    g.b.quad('flat', sage, g.pt(l, a, -1.71), g.pt(r, b, -1.71), g.pt(r, b, -1.87), g.pt(l, a, -1.87))
    g.b.quad(
      'flat',
      sage,
      g.pt(l, slope(l), -1.71),
      g.pt(r, slope(r), -1.71),
      g.pt(r, slope(r), -1.87),
      g.pt(l, slope(l), -1.87),
    )
  }
  strip(0, x0, 68.51, 68.51)
  strip(x1, L, 69.19, 69.19)
  const arch = (i: number) => [m - rad * Math.cos((i * Math.PI) / 16), 69.19 + rad * Math.sin((i * Math.PI) / 16)]
  for (let i = 0; i < 16; i++) {
    const [l, a] = arch(i),
      [r, b] = arch(i + 1)
    strip(l, r, a, b)
  }
  g.b.rod(0xc6d4ca, g.pt(0, slope(0), -1.72), g.pt(L, slope(L), -1.72), 0.056)
  parts.push(volume(g, L / 2, -1.79, L, 0.16, 69.19, slope(L)))
  back.face('flat', 0x242229, x0, 65.93, x1 - x0, 2.655, 0.026)
  const inner = new Wall(g.b, ...point(g, x0, -1.837), ...point(g, x0, -2.885))
  inner.face('flat', white, 0.051, 66.28, 0.947, 2.017, 0.018)
  inner.face('flat', 0x859e9e, 0.518, 66.28, 0.019, 2.017, 0.026)
  if (near) {
    for (let i = 0; i < 11; i++) back.ledge(0x4f4743, x0 + 0.042 + i * 0.162, 67.344, 0.024, 2.48, 0.027, 0.057)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 12
      back.b.rod(
        0x827369,
        back.pt(x1, 66.12, 0.078),
        back.pt(x1 - 1.54 * Math.sin(a / 2), 66.12 + 1.54 * Math.cos(a / 2), 0.078),
        0.016,
      )
    }
    for (const u of [0.156, 0.628])
      for (let j = 0; j < 6; j++) inner.face('flat', 0x829092, u, 66.57 + j * 0.031, 0.285, 0.019, 0.032)
  }
}

function boxes(g: Wall, item: Building, id: keyof typeof twins, parts: Part[], near: boolean) {
  const L = g.len,
    { roof, cap, soffit, paint, trim, door, floor, rear } = twins[id]
  const brown = id === '0092230',
    blue = id === '0091955'
  const base = item.base - 1,
    inset = 3.53,
    bend = 1.147
  const tail = [...item.p.slice(brown ? 8 : 7), item.p[0]]
  shell(
    g.b,
    parts,
    [
      point(g, 0, -inset),
      point(g, bend, -inset),
      point(g, bend, -2.18),
      point(g, L, -2.18),
      point(g, L, -12.78),
      point(g, 0, -12.78),
    ],
    base,
    roof,
    paint,
  )
  shell(g.b, parts, [point(g, 0, -12.78), point(g, L, -12.78), ...tail], base, rear, paint)
  const f = panel(g, 0, L, -2.18)
  const side = panel(g, 0, bend, -inset)
  side.face('flat', dark, 0.048, floor + 0.026, bend - 0.096, 2.31, 0.024)
  side.face('flat', door, 0.109, floor + 0.08, bend - 0.218, 2.208, 0.039)
  if (near) {
    side.ledge(0x968164, 0.213, floor + 1.063, 0.058, 0.103, 0.072, 0.078)
    if (!brown && !blue)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          side.face('flat', 0x53656b, 0.186 + i * 0.277, floor + 1.15 + j * 0.333, 0.209, 0.257, 0.057)
  }
  mass(g, parts, paint, 0, bend, -inset - 0.01, -2.19, soffit, roof - soffit)
  mass(g, parts, 0x3b3a39, 0, bend, -3.54, -1.88, soffit - 0.092, 0.092)
  if (near) g.b.rod(0x515150, g.pt(bend - 0.051, soffit, -1.89), g.pt(bend - 0.051, soffit + 0.681, -2.19), 0.022)
  const brow = blue ? white : brown ? 0xb8a397 : 0x675b53
  mass(g, parts, brow, bend, L, -2.46, -2.026, roof, cap - roof)
  const x = L - 1.802
  garage(
    f,
    x,
    floor,
    2.69,
    brown ? 0xa9b9bc : blue ? 0xc4b69a : 0xbfb9a6,
    brown ? dark : blue ? white : 0xb0aa97,
    brown ? 4 : blue ? 5 : 4,
    near,
  )
  glass(f, 2.631, floor + 0.798, 1.505, 1.258, dark, [0.5], blue ? 45 : 47)
  for (const u of [2.633, L - 1.952]) {
    mass(g, parts, trim, u - 1.148, u + 1.148, -2.192, -1.656, soffit, roof - soffit)
    mass(g, parts, brow, u - 1.185, u + 1.185, -2.23, -1.544, roof, cap - roof)
    const light = panel(g, 0, L, -1.656)
    const sill = roof - (brown ? 2.07 : 2.045)
    glass(light, u, sill, 1.662, 1.852, dark, [0.5], blue ? 44 : 47)
    if (near && brown) curtains(light, u, sill, 1.662, 1.852, 0x99aa9f)
    if (near && !brown) curtains(light, u, sill, 1.662, 1.852, blue ? 0xb2aca4 : 0xaba69d)
    if (!brown) for (const v of [0.309, 1.461]) light.face('flat', dark, u - 0.832, sill + v, 1.664, 0.041, 0.066)
  }
  if (brown) {
    // Panel edge follows the fall across this roof, above the two boxes.
    const end = (t: number, d: number) => g.pt(t, 72.01 - 0.212 * (t - 1.91), -d)
    g.b.quad('flat', 0x2e343d, end(1.91, 3.17), end(5.918, 3.17), end(5.918, 5.42), end(1.91, 5.42))
    for (const t of [1.91, 3.914, 5.918]) g.b.rod(dark, end(t, 3.183), g.pt(t, roof, -3.183), 0.042)
    for (const t of [1.91, 3.914, 5.918]) g.b.rod(0x44444b, end(t, 3.173), g.pt(t + 0.275, roof, -4.432), 0.05)
    for (const d of [3.17, 5.42]) g.b.rod(0x44444b, end(1.91, d), end(5.918, d), 0.087)
    for (let i = 0; i < 4; i++) parts.push(volume(g, 2.411 + i, -4.295, 1, 2.25, roof, 72.01 - 0.212 * i))
    for (const t of [1.635, 3.736]) {
      mass(g, parts, 0x484344, t - 0.216, t + 0.216, -2.14, -1.768, floor - 0.145, 0.532)
      if (near)
        for (const side of [-1, 1]) {
          const tip = g.pt(t + side * 0.139, floor + 1.09 + side * 0.107, -1.98)
          g.b.rod(0x665042, g.pt(t, floor + 0.367, -1.98), tip, 0.038)
          g.b.solid('crown', side === 1 ? 0x80504a : 0x5d6842, ...tip, 0.343, 0.497, 0.352)
        }
    }
  } else if (blue) {
    mass(g, parts, paint, 1.618, 3.512, -2.18, -1.724, floor - 0.164, 0.538)
    g.ledge(0x97765b, 2.565, floor + 0.387, 1.918, 0.061, 0.473, -1.949)
    if (near) for (const u of [3.94, 4.06, 4.18]) f.ledge(0x364e79, u, floor + 0.32, 0.058, 0.598, 0.065, 0.084)
  } else {
    mass(g, parts, 0x968375, 1.466, 3.715, -2.18, -1.486, floor - 0.184, 0.468)
    if (near)
      for (let i = 0; i < 13; i++) {
        const a = i * 2.399
        g.b.rod(
          i % 3 ? 0x593b31 : 0x7c6146,
          g.pt(2.59, floor + 0.224, -1.73),
          g.pt(2.59 + 0.948 * Math.cos(a), floor + 1.07 + 0.61 * Math.sin(i), -1.74 + 0.513 * Math.sin(a)),
          0.074,
        )
      }
  }
}

function violet(g: Wall, item: Building, parts: Part[], near: boolean) {
  const base = item.base - 1,
    w = 5.79
  // The end lot has a deep, low side return. Street views show the garage,
  // not the pedestrian door beyond the corner.
  shell(
    g.b,
    parts,
    [point(g, 0, -2.85), point(g, w, -2.85), point(g, w, -11.84), point(g, 0, -11.84)],
    base,
    69.68,
    indigo,
  )
  shell(
    g.b,
    parts,
    [
      point(g, 0, -11.84),
      point(g, w, -11.84),
      point(g, w, -5.97),
      point(g, 7.04, -5.97),
      ...item.p.slice(7),
      item.p[0],
    ],
    base,
    66.97,
    indigo,
  )
  const face = panel(g, 0, w, -2.85)
  garage(face, 2.864, 63.59, 4.42, 0x777bad, 0x8387b6, 4, near)
  for (let i = 0; i < 5; i++) face.face('flat', 0x303446, 0.719 + i * 0.865, 65.36, 0.811, 0.299, 0.059)
  mass(g, parts, white, 0, w, -2.876, -2.536, 66.014, 0.185)
  if (near) for (let y = 66.353; y < 69.61; y += 0.189) face.face('flat', 0x5d6093, 0, y, w, 0.013, 0.015)
  glass(face, 0.76, 66.968, 0.766, 1.97, white, [])
  face.face('flat', white, 0.384, 67.903, 0.755, 0.051, 0.064)
  const bay = panel(g, 1.56, 4.47, -1.946)
  mass(g, parts, indigo, 1.56, 4.47, -2.87, -1.946, 66.592, 3.088)
  mass(g, parts, 0x636778, 0, w, -3.136, -2.224, 69.476, 0.364)
  mass(g, parts, 0x636778, 1.42, 4.611, -2.432, -1.653, 69.476, 0.364)
  for (let j = 0; j < 3; j++) glass(bay, 0.634 + j * 0.819, 67.017, 0.811, 1.974, white, [], 47)
  bay.face('flat', white, 1.054, 67.975, 0.801, 0.052, 0.06)
  bay.ledge(white, 1.453, 66.987, 2.572, 0.083, 0.153, 0.076)
}

// One continuous apron follows the slope. At the upper edge keep the
// existing walk clear behind the rail. The lane is widest at the dead end.
function lane(g: Wall, parts: Part[], near: boolean, access?: Access) {
  const profile = [
    [7.93, 66.32],
    [11, 66.18],
    [14.45, 66.09],
    [17, 65.89],
    [21.548, 65.61],
    [24, 65.31],
    [29.108, 64.9],
    [31.5, 64.68],
    [36.688, 64.15],
    [39.21, 63.812],
    [41.354, 63.59],
    [44.63, 63.399],
  ]
  const edge = (t: number) => 0.86 + 0.1665 * t
  const wall = (t: number) => Math.min(5.56, edge(t))
  const vertices = profile.flatMap(([t, y]) =>
    [3.61, 2.04, 0.19, -0.96, -1.228, -2.102, -wall(t)].map((d) => {
      const h = g.b.at(...point(g, t, -d)) + 0.031
      return g.pt(t, Math.max(h, y - Math.max(0, -d) * 0.022), -d)
    }),
  )
  const indices: number[] = []
  for (let i = 0; i < profile.length - 1; i++)
    for (let j = 0; j < 6; j++) {
      const u = 7 * i + j
      const color = j < 3 ? 0xb9b0a3 : j === 3 ? 0x897e72 : i < 4 ? 0x706f68 : 0xaaa59a
      for (const [a, b, c] of [
        [u, u + 1, u + 7],
        [u + 1, u + 8, u + 7],
      ]) {
        indices.push(a, b, c)
        g.b.triangle('flat', color, vertices[a], vertices[b], vertices[c])
      }
    }
  if (access) {
    const mesh = new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(vertices.flat(), 3))
      .setIndex(indices)
    access.colliders.push(access.walker.ground(new Mesh(mesh, [])))
    mesh.dispose()
  }
  const metal = 0x9d9991
  const station = (t: number) => g.b.at(...point(g, t, edge(t)))
  for (let i = 0; i < 18; i++) {
    const l = 8.72 + i * 2,
      r = l + 2,
      a = station(l),
      b = station(r)
    const f = new Wall(g.b, ...point(g, l, edge(l)), ...point(g, r, edge(r)))
    const high = Math.max(a, b) + 0.189
    mass(f, parts, 0x8e8578, 0, f.len, -0.112, 0.105, high - 1.25, 1.25)
    for (const up of [0.437, 0.766, 1.11]) g.b.rod(metal, g.pt(l, a + up, edge(l)), g.pt(r, b + up, edge(r)), 0.05)
    g.b.rod(metal, g.pt(l, a + 0.1, edge(l)), g.pt(l, a + 1.12, edge(l)), 0.057)
    parts.push(volume(f, f.len / 2, 0, f.len, 0.063, high - 0.12, high + 0.94))
    if (i === 17) g.b.rod(metal, g.pt(r, b + 0.1, edge(r)), g.pt(r, b + 1.12, edge(r)), 0.057)
    if (i >= 10) {
      const h = g.b.at(...point(g, l, wall(l))) + 0.497
      mass(g, parts, 0x938779, l, r, 5.348, 5.56, h - 1.4, 1.4)
      if (near)
        g.b.solid('crown', i % 3 ? 0x61653e : 0x874b43, ...g.pt(l + 0.94, h + 0.154, 5.861), 1.163, 0.712, 0.789)
    }
  }
  mass(g, parts, 0x877665, 44.505, 44.682, -5.97, 5.512, 59.1, 4.956)
  for (let j = 0; j < 5; j++)
    g.b.solid('crown', j % 2 ? 0x50603e : 0x3c5239, ...g.pt(45.06, 64.05 + j * 0.199, 4.54 - j * 2.01), 1.7, 1.85, 2.24)
}
export function bernalNext19(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const id = item.id as keyof typeof lots
  if (!Object.hasOwn(lots, id)) return
  const [x, z, n, l, r] = lots[id]
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const base = new Wall(b, -721.52, 5280.92, -725.05, 5287.97)
  const g = panel(base, l, r, 0),
    parts: Part[] = []
  if (id === '0086711') {
    green(g, item, parts, near)
    lane(base, parts, near, near ? route : undefined)
  } else if (id === '0127472') violet(g, item, parts, near)
  else boxes(g, item, id, parts, near)
  return recordProfile(item, parts)
}
