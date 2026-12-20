import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, garage, hip, iron, ivory, panel, point, railing, ridge, shell, shrub, slate, volume, windowPane, type Part } from './houseDetails'
import { driveway } from './forestView'
import { paving } from './houseFronts'
import type { Access } from './portalSteps'
import { block, gate, stoop } from './surveyDetails'
import { recordProfile } from './surveyLevels'

// North side of Escolta Way, west to east. The lot fronts turn more slowly
// than the street. Measure from each rear wall, retaining the stepped backs.
// Garage and curb coordinates run along the frontage, looking from the road.
type House = [
  anchor: number, count: number, rear: number, last: number, eave: number, crest: number,
  u: number, recess: number, cut: number, yard: number,
  paint: number, tile: number, door: number, shape: 'hip' | 'gable' | 'saddle',
]
const houses = new Map<string, House>([
  ['0055166', [-7962.93, 6, 0, 1, 38.14, 40.17, 3.34, 2.27, 3.38, 4.67, 0xe3e4df, 0x49505c, 0x76412c, 'hip']],
  ['0096698', [-7955.78, 6, 0, 1, 38.64, 39.86, 4.79, 1.14, 4.91, 4.48, 0xe4d5b9, 0xb35c42, 0xc3b195, 'gable']],
  ['0092945', [-7948.25, 6, 0, 1, 38.86, 40.33, 5.61, 0.87, 6.81, 3.62, 0xa3957d, 0x625c52, 0x704738, 'saddle']],
  ['0087085', [-7949.74, 6, 4, 5, 39.39, 41.74, 4.42, 1.18, 4.86, 3.71, 0xede8d6, 0x605c51, 0x526657, 'saddle']],
  ['0094671', [-7933, 6, 0, 1, 39.54, 42.21, 4.76, 0.96, 5.44, 4.65, 0xc7b39c, 0x4a4845, 0x847461, 'gable']],
  ['0084309', [-7925.27, 4, 0, 1, 39.57, 40.54, 4.74, 1.16, 4.34, 4.37, 0xf1efe7, 0xa14735, 0xd8ceb6, 'gable']],
  ['0093626', [-7926.77, 6, 4, 5, 39.88, 42.12, 4.47, 1.16, 4.63, 4.30, 0xe29d98, 0x845c54, 0xc29082, 'hip']],
  ['0094606', [-7910.25, 6, 0, 1, 40.15, 40.96, 4.26, 0.57, 4.37, 4.32, 0xefe5cd, 0x994934, 0x999282, 'gable']],
  ['0035787', [-7899.72, 4, 0, 1, 40.87, 41.74, 2.47, 0.48, 2.46, 4.12, 0xc6aa90, 0x844539, 0xe8ddd1, 'saddle']],
  ['0093805', [-7892.58, 8, 0, 1, 40.98, 42.44, 4.29, 0.86, 3.12, 5.34, 0xf1e9d2, 0x9b5441, 0xa89b87, 'gable']],
  ['0066978', [-7888.77, 10, 2, 5, 41.44, 43.27, 4.82, 1.13, 3.74, 5.43, 0xc39a76, 0x49474c, 0x825540, 'hip']],
  ['0078744', [-7878.13, 8, 0, 3, 41.69, 42.68, 4.91, 1.38, 4.04, 5.54, 0xeee8d9, 0xb35332, 0xe2d6c1, 'gable']],
  ['0076301', [-7871.28, 10, 0, 3, 42.47, 43.19, 5.56, 0.9, 5.61, 7.87, 0xb9b6a6, 0x635e51, 0x908a7a, 'saddle']],
  ['0094647', [-7864.91, 8, 0, 3, 42.6, 44.34, 4.48, 1.18, 4.85, 8.08, 0xe1ded0, 0x524f49, 0xb5ad9a, 'hip']],
])

export function escoltaSite(id: string) {
  return houses.has(id) || id === '0053175'
}

// Gaps in the citywide curb layer at three drives and at the yellow corner.
export function escoltaCuts(cut: (a: Point, b: Point, radius: number) => void) {
  cut([-7969.65, 4797], [-7970.25, 4801.6], 1.46)
  cut([-7960.4, 4797], [-7960.94, 4801.7], 1.46)
  cut([-7909.68, 4802.3], [-7910.3, 4807.1], 1.45)
  cut([-7860.38, 4840.48], [-7861.07, 4844.9], 1.46)
}

function flight(w: Wall, u: number, floor: number, near: boolean, access: Access | undefined, red: boolean) {
  const door = panel(w, u - 0.59, u + 0.59, -5.16)
  door.face('flat', red ? 0x684331 : 0xc6bca4, 0.06, floor, 1.06, 2.18, 0.045)
  windowPane(door, 0.59, floor + 1.09, 0.78, 0.81, 2, 0.08)
  stoop(door, 0.59, 1.18, floor, 4.06, near, access, red ? 0xad503d : 0xb7a390)
  const foot = w.b.at(...point(w, u, 0))
  const side = u - 0.58
  w.b.rod(iron, w.pt(side, foot + 0.93, 0), w.pt(side, floor + 0.93, -4.06), 0.052)
  for (let j = 0; j < 6; j++) w.b.post(iron,
    ...w.pt(side, foot + j * (floor - foot) / 5, -j * 4.06 / 5), 0.95, 0.046)
}

function crossRail(w: Wall, u: number, y: number, width: number, color: number, out: number) {
  for (const h of [0, 0.91]) w.ledge(color, u, y + h, width, 0.085, 0.07, out)
  for (let i = 0; i < 3; i++) {
    const a = u + (i / 3 - 0.5) * width, d = a + width / 3
    for (const sign of [-1, 1]) w.b.rod(color, w.pt(a, y + 0.46 + sign * 0.42, out),
      w.pt(d, y + 0.46 - sign * 0.42, out), 0.069)
  }
}

// Fill just the spandrels of a recessed opening. The back of the bay stays visible.
function opening(w: Wall, center: number, radius: number, top: number, rise: number, color: number) {
  const edge = (i: number) => {
    const a = i * Math.PI / 16
    return w.pt(center + radius * Math.cos(a), top - rise + rise * Math.sin(a), 0.022)
  }
  for (let i = 0; i < 16; i++) {
    const a = edge(i), b = edge(i + 1)
    w.b.quad('flat', color, a, b, [b[0], top + 0.03, b[2]], [a[0], top + 0.03, a[2]])
    const backA = w.pt(center + radius * Math.cos(i * Math.PI / 16), a[1], -0.27)
    const backB = w.pt(center + radius * Math.cos((i + 1) * Math.PI / 16), b[1], -0.27)
    w.b.quad('flat', color, a, backA, backB, b)
    w.b.rod(color, a, b, 0.092)
  }
}

function row(b: Batch, lot: Building, h: House, near: boolean, access?: Access) {
  const { id, p } = lot
  const [anchor, count, last, first, eave, crest, u, recess, cut, yard, paint, tile, door, shape] = h
  if (p.length !== count || p[0][0] !== anchor) return
  const rear = p.slice(last, first + 1)
  const [x, z] = p[first]
  const origin = first > 1 && last !== 4
    ? new Wall(b, x, z, x + 1, z + 0.184)
    : new Wall(b, x, z, ...p[last])
  const depth = Math.max(...p.map(([a, c]) => (c - z) * origin.dx - (a - x) * origin.dz))
  const width = id === '0035787' ? 9.06 : (p[last][0] - x) * origin.dx + (p[last][1] - z) * origin.dz
  if (depth < 14 || depth > 21 || width < 7 || width > 9.1) return
  const w = panel(origin, 0, width, depth)
  const parts: Part[] = []
  const at = (u: number, d: number) => point(w, u, -d)
  const ground = b.at(...at(u, recess)), base = Math.min(ground, lot.base) - 1
  const belt = ground + 2.76
  const right = id === '0055166' || id === '0035787'
  const stairs = id !== '0035787' && id !== '0066978'
  const hall = right ? width - (stairs ? 0.73 : 1.96) : 0.85
  const exposed = id === '0094647' ? 2.56 : id === '0076301' ? 1.63 : 0
  const hallDepth = stairs ? 5.16 - exposed : id === '0035787' ? 1.12 : 0.44
  const span = stairs ? 0.65 : right ? 1.08 : 0.69
  const l = right ? 0 : hall + span, r = right ? hall - span : width
  const face = panel(w, l, r, 0)
  const garageCut = [at(u - 1.41, 0), at(u - 1.41, recess), at(u + 1.41, recess), at(u + 1.41, 0)]
  const pedestrian = [at(hall - span, 0), at(hall - span, hallDepth),
    at(hall + span, hallDepth), at(hall + span, 0)]
  const lower = right ? [...garageCut, ...pedestrian] : [...pedestrian, ...garageCut]
  shell(b, parts, [at(0, 0), ...lower, at(width, 0), ...rear], base, belt, paint)
  const bayDepth = id === '0087085' ? 1.03 : id === '0094671' ? 0.55 : 0.045
  const upper = right ? [at(0, bayDepth), at(r, bayDepth), at(r, 5.16), at(width, 5.16)]
    : [at(0, 5.16 - exposed), at(l, 5.16 - exposed), at(l, bayDepth), at(width, bayDepth)]
  shell(b, parts, [...upper, ...rear], belt, eave, paint)
  const windows = panel(w, 0, width, -bayDepth)
  if (shape === 'hip') hip(face, face.len, 5.5, eave, crest - eave, tile)
  else ridge(w, l, r, eave, crest, 5.13, tile, paint, shape === 'saddle')
  parts.push(volume(w, (l + r) / 2, -2.04, face.len * 0.49, 2.5, eave, crest))
  if (stairs) flight(panel(w, 0, width, exposed), hall, belt - 0.15, near, access, id !== '0094647' && id !== '0076301')
  else if (near) gate(panel(w, 0, width, -hallDepth), hall, 2 * span - 0.12, iron, true)

  if (['0084309', '0094606', '0093805', '0094647'].includes(id)) {
    const top = id === '0094647' ? eave - 0.83 : belt + 0.86
    const head = id === '0094647' ? eave : eave - 0.44
    const depth = id === '0094647' ? 1.31 : 0.86
    for (const x of [0.1, l - 0.05])
      block(w, parts, x, 0.19, 0.014, depth, belt - 0.02, head, paint)
    block(w, parts, hall, 2 * span + 0.29, 0.01, depth, top, head, paint)
    if (id !== '0094647') opening(w, hall, span, top, 0.69, paint)
    w.ledge(id === '0094647' ? paint : tile, hall, head + 0.04, 1.75, 0.16, depth + 0.22, -depth / 2)
  } else if (!stairs) {
    const top = right ? eave : belt + 0.58
    block(w, parts, (l + r) / 2 + (right ? width / 2 : -width / 2), width - face.len, 0, 5.16, belt, top, paint)
    if (right) opening(w, hall, span, belt, 0.47, paint)
    else {
      w.ledge(paint, hall, belt - 0.15, 1.54, 0.36, 0.51, -0.16)
      w.ledge(0xbc946f, hall, top, 1.66, 0.11, 0.37, 0.05)
    }
  }
  if (['0055166', '0096698', '0093626', '0066978', '0094647'].includes(id))
    opening(w, u, 1.41, belt, id === '0096698' ? 1.31 : 0.58, paint)
  if (id === '0087085' || id === '0094671') {
    // Close the soffit above the inset upper floor and the sides of the porch.
    w.ledge(paint, (l + r) / 2, eave - 0.05, face.len, 0.12, bayDepth + 0.26, -bayDepth / 2 + 0.09)
    for (const x of [l + 0.04, r - 0.04])
      block(w, parts, x, 0.08, 0, bayDepth + 0.01, belt, eave, paint)
  }
  if (id === '0055166' || id === '0092945')
    ridge(w, l + 0.29, r - 0.74, eave, crest - 0.25, 2.11, tile, paint, false)
  if (id === '0078744' || id === '0096698' || id === '0093626' || id === '0094671') {
    const edge = id === '0078744' ? 1.52 : 0.83
    const top = belt + edge
    block(w, parts, 0.092, 0.18, 0, 1.08, belt - 0.01, top, paint)
    w.ledge(ivory, 0.092, top, 0.23, 0.09, 1.19, -0.49)
    if (id === '0078744') {
      block(w, parts, hall, 1.64, -1.88, 0.55, belt + 1.83, belt + 2.34, paint)
      opening(panel(w, 0, width, -1.88), hall, span, belt + 1.83, 0.43, paint)
    }
  }
  if (id === '0078744') {
    // The porch projects over a colonnade, leaving the side of the flight open.
    block(w, parts, hall, 1.64, -1.89, 0.54, belt + 2.34, eave - 0.09, paint)
    block(w, parts, 0.08, 0.16, -1.88, 0.55, belt, belt + 1.83, paint)
  }
  if (id === '0035787') {
    const left = width - 3.75
    block(w, parts, left + 1.86, 3.72, 0.39, 0.56, belt, eave, paint)
    ridge(w, left, width, eave, crest + 0.32, 3.97, tile, 0x86463a, false, 0.54)
  }
  if (id === '0076301') {
    block(w, parts, 3, 2.74, 0.39, 0.46, belt, eave, 0xacb398)
    ridge(w, 1.63, 4.37, eave, crest + 0.38, 3.11, tile, 0xacb398, false, 0.49)
  }
  if (id === '0094606' || id === '0093805' || id === '0066978' || id === '0078744') {
    block(w, parts, width - 0.42, 0.75, -1.57, 0.94, eave - 0.1, crest + 0.37, paint)
    w.ledge(ivory, width - 0.42, crest + 0.4, 0.93, 0.14, 1.07, -2.02)
    b.post(iron, ...w.pt(width - 0.42, crest + 0.48, -2.02), 0.23, 0.14)
  }
  const c = (l + r) / 2
  if (id === '0094671') {
    const bow: Point[] = [[c - 1.64, -0.56], [c - 0.55, -0.13], [c + 0.55, -0.13], [c + 1.64, -0.56]]
    shell(b, parts, bow.map(([a, d]) => point(w, a, d)), belt, eave - 0.28, paint)
    if (near) for (let i = 0; i < 3; i++) {
      const pane = new Wall(b, ...point(w, ...bow[i]), ...point(w, ...bow[i + 1]))
      windowPane(pane, pane.len / 2, belt + 0.24, pane.len - 0.09, 2.34, 1, 0.02, iron)
    }
    w.ledge(iron, c, crest - 0.77, 0.19, 0.69, 0.1, 0.27)
    w.ledge(paint, c, belt + 0.08, 3.48, 0.21, 0.51, -0.11)
    w.ledge(0xe3d6bc, c, eave - 0.26, 3.54, 0.16, 0.64, -0.18)
  }
  if (near) {
    if (id === '0055166') {
      for (const x of [l + 0.17, r - 0.17]) for (let k = 0; k < 10; k++)
        w.ledge(0xb3bfce, x, belt + 0.16 + 0.31 * k, 0.44, 0.28, 0.17, 0.04)
      for (let i = 0; i < 3; i++) windowPane(new Wall(b, ...point(w, 0, -depth), ...point(w, 0, 0)),
        depth - 2.4 - 4.52 * i, belt + 0.64, 1.46, 1.74, 2)
    }
    if (id === '0078744') {
      const side = new Wall(b, ...at(l, 4.96), ...at(l, 0))
      windowPane(side, 3.44, belt + 0.78, 1.27, 1.69, 2, 0.034)
      shrub(w, 2.16, 1.69, 1.73)
    }
    if (id === '0084309') {
      const column = width - 0.26
      const cap = crest + 0.59
      w.ledge(paint, column, (cap + belt) / 2, 0.69, cap - belt, 0.83, -0.32)
      w.ledge(ivory, column, cap, 0.87, 0.138, 0.98, -0.32)
    }
    if (id === '0084309' || id === '0094606' || id === '0093805') {
      // A short return under the arch follows the first few red treads.
      for (let j = 0; j < 5; j++) {
        const y = ground + 0.85 + j * 0.26
        w.ledge(paint, l - 0.04, y - 0.53, 0.18, 1.08, 0.42, -j * 0.4)
        w.ledge(ivory, l - 0.04, y, 0.21, 0.07, 0.43, -j * 0.4)
      }
    }
    if (id === '0094647') {
      for (const x of [0.05, l - 0.05]) {
        b.rod(paint, w.pt(x, ground + 0.89, exposed), w.pt(x, belt + 0.74, exposed - 4.06), 0.13)
        for (let j = 0; j < 13; j++) w.ledge(paint, x,
          ground + 0.31 + j * 0.2, 0.16, 1.19, 0.34, exposed - j * 0.33)
      }
      for (const x of [l + 0.19, r - 0.19]) for (let j = 0; j < 8; j++)
        w.ledge(paint, x, belt + 0.2 + j * 0.37, 0.38, 0.35, 0.12, 0.036)
      shrub(w, 2.18, 1.61, 1.36)
    }
    const path = id === '0092945' || id === '0035787' ? 0xb05240 : 0xb7ada2
    const slope = id === '0076301' || id === '0094647' || id === '0078744' ? 0.72 : 0
    paving(w, 0, width, yard - (cut - width / 2) * slope, 0xa3967d, 0, slope)
    paving(w, hall - span, hall + span, yard - (cut - width / 2) * slope, path, 0.012, slope)
    driveway(panel(w, 0, width, -recess), u, cut, yard + recess, path)
    const inset = panel(w, 0, width, -recess)
    garage(inset, u, ground, 2.69, door, !['0055166', '0084309', '0035787', '0078744'].includes(id))
    if (id === '0087085' || id === '0092945') {
      for (let i = 0; i < 5; i++) inset.ledge(ivory, u, ground + 0.56 * i, 2.72, 0.065, 0.064, 0.08)
      inset.ledge(ivory, u, ground + 1.1, 0.052, 2.29, 0.07, 0.08)
    }
    const trim = id === '0066978' || id === '0084309' ? iron : ivory
    const light = (x: number, half: number, rise: number, sill: number) => {
      const y = belt + sill
      arch(windows, x, y, half, 2.21 - rise, rise, 0.074, trim, slate)
      windows.ledge(trim, x, y + 1.04, 0.055, 2.12, 0.051, 0.12)
      windows.ledge(trim, x, y + 2.21 - rise, half * 2, 0.057, 0.048, 0.12)
      windows.ledge(trim, x, y, half * 2 + 0.22, 0.095, 0.24, 0.099)
    }
    if (id === '0084309' || id === '0066978') {
      for (const d of [-1, 1]) {
        const x = c + d * 1.39
        const balcony = id === '0066978'
        light(x, balcony ? 0.72 : 0.98, balcony ? 0.27 : 0.94, balcony ? 0.17 : 0.49)
        if (balcony) {
          w.ledge(paint, x, belt + 0.09, 1.71, 0.14, 0.68, 0.27)
          railing(w, x, belt + 0.16, 1.66, 0.58)
        }
      }
      if (id === '0066978') for (let j = 0; j < 7; j++)
        for (const [a, d] of [[l, u - 1.42], [u + 1.42, width]])
          w.ledge(0x9e795f, (a + d) / 2, ground + 0.31 + j * 0.36, d - a, 0.025, 0.053, 0.023)
    } else if (id === '0094606' || id === '0093805') {
      light(c, 1.28, 1.18, 0.53)
      if (id === '0094606') {
        w.ledge(0x9a9384, width - 0.81, ground + 0.65, 1.46, 1.49, 0.79, 0.37)
        for (let i = 0; i < 6; i++) w.ledge(0x766957, width - 0.81, ground + i * 0.24, 1.44, 0.034, 0.04, 0.78)
      } else {
        shrub(w, 2.26, 1.7, 3.83)
        for (let i = 0; i < 15; i++) b.solid('crown', i % 3 ? 0x98375a : 0x72203c,
          ...w.pt(2.49 + Math.sin(i * 5) * 0.58, ground + 1.45 + i * 0.17, 1.64), 0.81, 0.71, 0.81)
      }
    } else if (id === '0096698') {
      light(c + 0.89, 1.17, 0.79, 0.48)
      light(c - 1.64, 0.63, 0.55, 0.36)
      railing(w, c - 1.64, belt + 0.36, 1.49, 0.25)
    } else if (id === '0087085') {
      const mint = 0x799688
      w.ledge(0xe8dfd2, c, belt, face.len, 0.16, 1.27, -0.49)
      for (const d of [-1, 0, 1]) windowPane(windows, c + d * 2.05, belt + 0.16, d ? 1.1 : 1.87, 2.21, 2)
      for (let j = 0; j < 4; j++) w.ledge(mint, c + 1.96 * (j - 1.5), belt + (eave - belt) / 2, 0.11, eave - belt, 0.13)
      crossRail(w, c, belt + 0.14, 5.9, mint, 0.081)
      for (const [a, d] of [[l, u - 1.41], [u + 1.41, width]]) {
        w.face('flat', 0x824736, a, base, d - a, belt - base, 0.024)
        for (let j = 0; j < 16; j++) w.ledge(0xb79677, (a + d) / 2, ground + j * 0.17, d - a, 0.019, 0.02, 0.048)
      }
      for (const x of [2.06, 6.77]) {
        b.post(0x776045, ...w.pt(x, ground - 0.27, 1.65), 2.28, 0.13)
        for (let j = 0; j < 4; j++) b.solid('crown', 0x39512e,
          ...w.pt(x + 0.6 * Math.cos(j * 4), ground + 1.48 + j * 0.43, 1.65), 1.28, 0.92, 1.19)
      }
    } else if (id === '0035787') {
      windowPane(windows, 2.66, belt + 0.2, 3.06, 2.02, 2)
      w.ledge(0x89634f, 2.66, belt + 0.06, 4.43, 0.18, 0.81, 0.34)
      crossRail(w, 2.66, belt + 0.17, 4.36, ivory, 0.71)
      windowPane(w, width - 1.87, belt + 0.61, 1.89, 1.69, 2, 0.45)
      for (let j = 0; j < 5; j++)
        w.ledge(0x724238, width - 1.87, eave + 0.14 + j * 0.2, 3.18 - j * 0.59, 0.037, 0.034, 0.58)
      for (const x of [1.02, 4.28]) w.ledge(0x846149, x, belt - 0.17, 0.16, 0.47, 0.65, 0.17)
    } else if (id === '0055166' || id === '0078744') {
      windowPane(windows, c, belt + 0.3, 2.82, 2.18, id === '0055166' ? 2 : 3)
      railing(w, c, belt + 0.32, 2.92, 0.37)
      if (id === '0078744') {
        b.post(ivory, ...w.pt(2.71, ground - 0.34, 0.29), 3.13, 0.18)
        w.ledge(ivory, 2.71, belt - 0.17, 0.52, 0.32, 0.54, 0.27)
        opening(w, 2.19, 0.62, belt, 0.49, paint)
      }
    } else if (id !== '0094671') {
      const pink = id === '0093626', white = id === '0094647'
      for (const d of [-1, 1]) {
        const x = c + d * 1.5
        windowPane(w, x, belt + (white ? 0.22 : 0.52), pink ? 1.51 : 1.93, white ? 2.27 : 1.91, pink ? 1 : 2, id === '0076301' && d < 0 ? 0.42 : 0)
        if (pink) {
          w.ledge(paint, x, eave + 0.21, 2.19, 0.52, 0.58, -0.19)
          w.ledge(ivory, x, eave + 0.5, 2.36, 0.1, 0.64, -0.16)
        }
        if (white || id === '0092945') for (const sign of [-1, 1])
          w.ledge(ivory, x + sign * 1.16, belt + 1.38, 0.37, 1.96, 0.11, 0.09)
      }
      if (white) {
        w.ledge(paint, c, belt + 0.11, face.len, 0.21, 0.63, 0.18)
        railing(w, c, belt + 0.17, face.len - 0.09, 0.44)
        for (const x of [l + 0.49, r - 0.49]) w.ledge(paint, x, belt - 0.21, 0.31, 0.48, 0.48, 0.17)
      }
      if (id === '0076301') railing(w, 3, belt + 0.25, 2.52, 0.73, ivory)
      if (id === '0092945') {
        windowPane(w, 2.63, ground + 1, 1.32, 1.01, 2)
        w.ledge(ivory, u, belt - 0.08, 3.32, 0.12, 0.64, 0.27)
      }
    }
    if (['0055166', '0096698', '0094671', '0084309', '0093805'].includes(id))
      for (const x of [u - 2.02, u + 1.96]) if (x > l + 0.3 && x < r - 0.35) shrub(w, x, 1.14, 1.26)
  }
  lot.top = crest + (id === '0035787' ? 0.32 : id === '0076301' ? 0.38 : 0)
  return recordProfile(lot, parts)
}

export function escoltaHome(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = houses.get(lot.id)
  if (site) return row(b, lot, site, near, access)
  const { p } = lot
  if (lot.id !== '0053175' || p.length !== 12 || p[0][0] !== -7848.97) return
  const parts: Part[] = []
  const w = new Wall(b, ...p[4], ...p[5]), porch = new Wall(b, ...p[6], ...p[7])
  const wing = new Wall(b, ...p[8], ...p[9]), side = new Wall(b, ...p[11], ...p[0])
  const gold = 0xe5c16b, tile = 0x944e36
  const base = lot.base - 1, deck = 43.74
  shell(b, parts, p, base, deck, gold)
  hip(panel(w, 0, 12.8, -0.02), 12.8, 7.31, deck, 1.06, tile)
  ridge(wing, 0, wing.len, deck, 44.93, 4.82, tile, gold, false)
  ridge(porch, -0.85, porch.len + 0.91, deck, 44.67, 3.04, tile, gold, false)
  parts.push(volume(wing, wing.len / 2, -2.1, 2.58, 3.8, deck, 44.93))
  parts.push(volume(w, 5.75, -3.2, 7.1, 3.71, deck, 44.8))
  const floor = b.at(...p[4])
  if (near) {
    garage(w, 2.39, floor, 2.84, 0xd8b462, false)
    driveway(w, 2.39, 2.13, 4.1, 0xb4a593)
    windowPane(w, 1.31, 41.49, 1.61, 1.79, 2)
    for (const y of [38.89, 41.7]) windowPane(wing, wing.len / 2, y, 1.18, 1.53, 2)
    for (let u = 0.16; u < wing.len; u += 0.32) wing.ledge(0xcba459, u, 42.37, 0.028, 2.73, 0.026, 0.01)
    porch.face('flat', 0x704c33, 1.46, 41.04, 1.01, 2.17, 0.04)
    const right = new Wall(b, ...p[10], ...p[11])
    windowPane(right, right.len / 2, 41.47, right.len * 0.75, 1.79, 2)
    windowPane(porch, 0.88, 41.69, 1.02, 1.54, 1)
    porch.ledge(0xbf9e5d, porch.len / 2, 41, porch.len, 0.18, 0.97, 0.39)
    crossRail(porch, porch.len / 2, 41.1, porch.len, ivory, 0.81)
    for (const u of [0.08, porch.len - 0.08]) porch.ledge(ivory, u, 42.35, 0.11, 2.71, 0.12, 0.81)
    for (const u of [1.4, 4.28]) windowPane(side, u, 41.4, 1.65, 1.89, 2)
    for (let j = 0; j < 5; j++) shrub(wing, 0.42 + j * 0.86, 1.11, 1.48 + 0.21 * j)
    shrub(w, 0.12, 0.98, 2.86)
  }
  const line = [point(w, 4.16, 5.26), point(w, 8.8, 6.94), point(w, 12.01, 7.27),
    point(w, 13.78, 6.5), point(w, 14.42, 4.52), point(w, 14.42, -2.64)]
  for (let j = 1; j < line.length; j++) {
    const fence = new Wall(b, ...line[j - 1], ...line[j])
    const y = b.at(...point(fence, fence.len / 2, 0))
    parts.push(volume(fence, fence.len / 2, 0, fence.len, 0.11, y - 0.43, y + 1.19))
    if (!near) continue
    for (const h of [0.27, 0.91]) fence.ledge(ivory, fence.len / 2, y + h, fence.len, 0.11, 0.088)
    for (let x = 0.09; x < fence.len; x += 0.24)
      fence.ledge(ivory, x, b.at(...point(fence, x, 0)) + 0.51, 0.114, 1.37, 0.061, 0.07)
  }
  lot.top = 44.93
  return recordProfile(lot, parts)
}
