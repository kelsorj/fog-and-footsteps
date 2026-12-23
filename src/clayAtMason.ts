// Clay above Mason. The three angled projections on the yellow house
// begin above the gate. Following the cadastral outline down to grade
// erased the doors and blocked the footway in front of the adjacent house.
import { type Batch, type Building, type Point, Wall, cell, contains } from './geometry'
import { type Part, bow, arch, panel, volume, point, shell, railing, shrub, garage } from './houseDetails'
import type { MeshLambertMaterial } from 'three'
import { sign } from './surveyDetails'
import { recordProfile } from './surveyLevels'
const iron = 0x272729,
  brown = 0x47302a,
  ochre = 0xe3bc80,
  sage = 0xc5c1a1
function lights(w: Wall, x: number, y: number, width: number, h: number, c: number, n = 1) {
  const a = x - width / 2
  w.face('flat', c, a, y, width, h, 0.03)
  for (let j = 0; j < n; j++)
    w.face(
      'glass',
      0xc4cccf,
      a + 0.069 + (width * j) / n,
      y + 0.072,
      width / n - 0.138,
      h - 0.144,
      0.052,
      cell(16 + (Math.floor(x + y + j) % 8)),
    )
  w.ledge(c, x, y + h * 0.54, width, 0.047, 0.052, 0.071)
  w.ledge(c, x, y - 0.04, width + 0.12, 0.074, 0.21, 0.085)
}
function bars(w: Wall, x: number, y: number, width: number, h: number, c = iron) {
  const n = Math.ceil(width / 0.17)
  for (let j = 0; j <= n; j++) w.ledge(c, x - width / 2 + (width * j) / n, y + h / 2, 0.034, h, 0.055, 0.165)
  for (const k of [0.05, h * 0.63, h - 0.04]) w.ledge(c, x, y + k, width + 0.05, 0.045, 0.06, 0.18)
}
function projection(
  w: Wall,
  parts: Part[],
  x: number,
  width: number,
  y: number,
  top: number,
  paint: number,
  trim: number,
  rows: number,
  near: boolean,
) {
  for (const f of bow(w, parts, x, width, y, top, paint)) {
    if (!near) continue
    const pitch = (top - y) / rows
    for (let j = 0; j < rows; j++) {
      lights(f, f.len / 2, y + pitch * (j + 0.17), f.len - 0.19, Math.min(2.02, pitch * 0.61), trim)
      f.ledge(paint, f.len / 2, y + j * pitch + 0.17, f.len + 0.04, 0.08, 0.13, 0.05)
    }
    f.ledge(paint, f.len / 2, top - 0.06, f.len + 0.07, 0.18, 0.27, 0.066)
  }
}
function yellow(w: Wall, parts: Part[], near: boolean) {
  for (const x of [2, 5.12, 8.36]) {
    const center = x === 5.12
    const y = center ? 75.51 : 76.27
    const width = center ? 2.66 : 3.16
    projection(w, parts, x, width, y, 88.17, ochre, brown, 3, near)
    if (near)
      for (let i = 0; i < 4; i++)
        w.ledge(ochre, x, y - 0.085 - i * 0.143, width - 0.46 * i, 0.17, 1.06 - 0.232 * i, 0.36 - 0.071 * i)
  }
  if (!near) return
  const floor = w.b.at(w.x - 1.83, w.z - 0.25)
  w.face('flat', brown, 0.46, floor - 0.32, 2.77, 3.22, 0.06)
  w.face('flat', 0x221f21, 0.61, floor - 0.23, 2.47, 2.93, 0.09)
  const silver = 0xbfc1bf
  for (const u of [0.67, 1.26, 2.44, 3.03]) w.ledge(silver, u, floor + 1.27, 0.042, 2.74, 0.058, 0.163)
  for (const dy of [0.06, 0.72, 1.85, 2.49]) w.ledge(silver, 1.85, floor + dy, 2.4, 0.037, 0.06, 0.16)
  for (const x of [0.59, 1.85, 3.11]) {
    w.ledge(brown, x, floor + 2.82, 0.28, 0.48, 0.34, 0.128)
    w.b.solid('crown', brown, ...w.pt(x, floor + 3.03, 0.128), 0.31, 0.38, 0.35)
  }
  // Cast roundels on a central double leaf and two narrow side grilles.
  for (const x of [0.96, 1.85, 2.74]) {
    for (const y of [floor + 0.42, floor + 1.29, floor + 2.18]) {
      const r = x === 1.85 && y === floor + 1.29 ? 0.46 : 0.262
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5,
          pt = (t: number) => w.pt(x + r * Math.cos(t), y + r * Math.sin(t), 0.193)
        w.b.rod(silver, pt(a), pt(a + Math.PI / 5), 0.027, 'matte', 'box')
      }
      w.ledge(silver, x, y, 0.024, r * 1.84, 0.042, 0.184)
      w.ledge(silver, x, y, r * 1.45, 0.023, 0.041, 0.186)
    }
  }
  const base = w.b.at(w.x - 8.16, w.z - 0.12)
  garage(w, 8.16, base, 3.21, 0xc9a579, false)
  for (let j = 0; j < 5; j++) w.ledge(brown, 8.16, base + j * 0.56, 3.35, 0.085, 0.13, 0.11)
  for (const u of [6.52, 8.16, 9.8]) w.ledge(brown, u, base + 1.09, 0.083, 2.46, 0.18, 0.13)
  for (const u of [3.68, 4.41, 5.12, 5.79]) shrub(w, u, 0.34, u < 5 ? 1.77 : 1.11)
}
function green(w: Wall, parts: Part[], near: boolean) {
  for (const x of [1.73, 8.12]) projection(w, parts, x, 3.13, 77.37, 83.68, sage, 0x615d50, 2, near)
  if (!near) return
  const y = w.b.at(w.x - 5, w.z - 0.16)
  const trim = 0x797660
  w.face('flat', trim, 3.53, y - 0.34, 2.82, 3.48, 0.03)
  w.face('flat', 0x23201f, 3.72, y - 0.34, 2.42, 3.2, 0.069)
  bars(w, 4.93, y - 0.19, 2.39, 3, 0x57564e)
  w.ledge(trim, 4.93, y + 2.92, 2.89, 0.23, 0.25, 0.1)
  for (const x of [3.58, 6.28]) {
    w.ledge(trim, x, y + 2.36, 0.18, 1.19, 0.2, 0.12)
    w.ledge(trim, x, y + 1.79, 0.28, 0.15, 0.24, 0.12)
  }
  for (const x of [1.82, 8.06]) {
    lights(w, x, y + 0.62, 2.65, 1.94, trim, 3)
    bars(w, x, y + 0.55, 2.72, 2.09)
  }
  for (const floor of [77.65, 80.68]) {
    lights(w, 4.93, floor + 0.13, 1.43, 2.37, trim, 2)
    w.ledge(iron, 4.93, floor, 3.6, 0.092, 1.17, 0.51)
    railing(w, 4.93, floor, 3.59, 1.08, iron)
  }
  for (const x of [4.61, 5.14]) w.b.rod(iron, w.pt(x, 77.67, 1), w.pt(x + 0.57, 80.72, 0.19), 0.048)
  for (let j = 0; j < 11; j++) w.ledge(iron, 4.875 + j * 0.053, 77.84 + j * 0.272, 0.55, 0.038, 0.082, 0.96 - j * 0.073)
}
function brownstone(w: Wall, parts: Part[], near: boolean) {
  const c = 0x816e60
  for (const u of [1.52, 4.71]) projection(w, parts, u, 2.82, 78.83, 86, c, brown, 2, near)
  if (!near) return
  const y = w.b.at(w.x - 2.5, w.z - 0.21)
  w.face('flat', 0x201917, 0.17, y - 0.59, 0.84, 2.93, 0.034)
  lights(w, 0.59, y + 2.43, 0.91, 0.53, brown)
  w.ledge(0xb39761, 0.89, y + 0.94, 0.06, 0.18, 0.08, 0.11)
  arch(w, 2.47, y - 0.42, 1.18, 2.33, 0.34, 0.057, brown, 0x5e4f43)
  for (let i = 0; i < 5; i++) w.ledge(0x4b4037, 2.47, y + i * 0.42, 2.31, 0.026, 0.052, 0.077)
  // Stair treads climb inside the arch. Recess the wall at street level.
  const floor = w.b.at(w.x - 5.04, w.z - 0.24)
  const inner = panel(w, 3.94, 6.14, -1.7)
  arch(inner, 1.1, floor + 0.81, 0.94, 1.68, 0.31, 0.054, 0x63564c, 0x262320)
  lights(inner, 1.1, floor + 1.12, 1.08, 1.4, brown, 2)
  for (let i = 0; i < 6; i++) {
    const part = volume(w, 5.04, -0.15 - i * 0.273, 2.18, 0.283, floor - 0.56, floor + 0.153 * (i + 1))
    shell(w.b, parts, part.p, part.base, part.top, 0xbcb4a3, 0xc5beb3)
  }
  for (const u of [3.79, 6.25]) w.ledge(c, u, floor + 1.41, 0.25, 3.53, 0.24, 0.03)
}

export function clayAtMason(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []) {
  const { p, id } = lot
  if (id === 'sproule-clay') return sproule(b, lot, near)
  if (id === '0014273' && p.length === 29 && p[0][0] === -173.66 && p[28][1] === -196.96)
    return clayCorner(b, lot, near, owned)
  const gold = id === '0030455' && p.length === 19 && p[0][0] === -173.67
  const pale = id === '0036784' && p.length === 15 && p[0][0] === -183.79
  const gray = id === '0098422' && p.length === 13 && p[0][0] === -193.9
  if (!gold && !pale && !gray) return
  const ring = [p[0], ...p.slice(gold ? 8 : gray ? 6 : 4)]
  const w = new Wall(b, ...ring[0], ...ring[1])
  const parts: Part[] = []
  if (gray) {
    const at = (u: number, v: number) => point(w, u, v)
    shell(
      b,
      parts,
      [p[0], at(3.94, 0), at(3.94, -1.7), at(6.14, -1.7), at(6.14, 0), ...ring.slice(1)],
      lot.base - 3,
      78.83,
      0x67574d,
    )
    shell(b, parts, ring, 78.83, 86, 0x816e60)
    brownstone(w, parts, near)
    if (near) {
      const back = new Wall(b, ...p[7], ...p[8])
      for (const u of [1.72, 4.85]) for (let j = 0; j < 3; j++) lights(back, u, 83.45 - j * 3, 1.61, 1.79, brown, 2)
    }
    return recordProfile(lot, parts)
  }
  const top = gold ? 88.17 : 83.68,
    paint = gold ? ochre : sage
  shell(b, parts, ring, lot.base - 3, top, paint)
  if (pale)
    shell(
      b,
      parts,
      [
        [-183.8, -186.7],
        [-192.2, -186.7],
        [-192.2, -179.2],
        [-183.8, -179.2],
      ],
      83.68,
      86.22,
      sage,
    )
  if (gold) yellow(w, parts, near)
  else green(w, parts, near)
  if (near) {
    const back = new Wall(b, ...p[gold ? 13 : 9], ...p[gold ? 14 : 10])
    for (const x of [1.55, 4.92, 8.27])
      for (let j = 0; j < 3; j++) lights(back, x, top - 2.54 - 3.01 * j, 1.62, 1.73, iron, 2)
  }
  return recordProfile(lot, parts)
}
// At Clay and Mason the corner door cuts diagonally across the lower
// storefront. The window bays and fire escapes only begin above it.
function clayCorner(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const { p } = lot
  const parts: Part[] = []
  const skirt = 0x393f4b,
    wall = 0x829593,
    trim = 0x5f6e80,
    light = 0xe4e4d9
  const clay = new Wall(b, -159.44, -196.96, -173.67, -196.96)
  const mason = new Wall(b, -158.51, -179.6, -158.51, -196.03)
  // Recess the two landings so the treads never occupy the sidewalk.
  const footprint = [
    p[0],
    ...p.slice(1, 7),
    [-158.51, -179.56],
    point(mason, 7.1, 0),
    point(mason, 7.1, -1.23),
    point(mason, 9.14, -1.23),
    point(mason, 9.14, 0),
    point(mason, mason.len, 0),
    point(clay, 0, 0),
    point(clay, 9, 0),
    point(clay, 9.58, -0.74),
    point(clay, 11.48, -0.74),
    point(clay, 12.06, 0),
    p[28],
  ] as Point[]
  shell(b, parts, footprint, lot.base - 3, 75.79, skirt)
  shell(b, parts, p, 75.79, 82.4, wall)
  shell(
    b,
    parts,
    [[-173.63, -179.45], [-161.2, -179.43], [-161.24, -187.22], [-171.8, -187.22], [-171.87, -187.98], p[5]],
    82.4,
    85.2,
    wall,
  )
  if (!near) return recordProfile(lot, parts)
  // Shallow raised parapet over the middle Clay bay.
  const crown = new Wall(b, ...p[22], ...p[23])
  const peak = (x: number) => 82.45 + 0.86 * (1 - ((x / crown.len) * 2 - 1) ** 2)
  for (let k = 0; k < 16; k++) {
    const a = (crown.len * k) / 16,
      d = (crown.len * (k + 1)) / 16
    b.quad('flat', wall, crown.pt(a, 82.37), crown.pt(d, 82.37), crown.pt(d, peak(d)), crown.pt(a, peak(a)))
    crown.ledge(trim, (a + d) / 2, (peak(a) + peak(d)) / 2, d - a + 0.02, 0.125, 0.24, 0.03)
  }
  const door = new Wall(b, ...point(mason, mason.len, 0), ...point(clay, 0, 0))
  const red = 0xc45439
  const base = b.at(...point(door, door.len / 2, 0))
  door.face('flat', red, 0.04, base - 0.3, door.len - 0.08, 2.69, 0.046)
  for (const u of [0.3, 0.7]) {
    door.ledge(0x272326, u * door.len, base + 1.03, 0.16, 0.06, 0.08, 0.102)
    door.ledge(0xb24c35, u * door.len, base + 0.4, 0.4, 0.45, 0.047, 0.067)
  }
  door.ledge(iron, door.len / 2, base + 1.19, 0.021, 2.4, 0.04, 0.085)
  lights(door, door.len / 2, base + 2.35, door.len - 0.13, 75.5 - base - 2.35, skirt, 2)
  // The tops of the transoms are level as the sidewalk rises uphill.
  for (const [u, l] of [
    [1.15, 2.19],
    [3.5, 2.32],
    [5.92, 2.37],
    [8.04, 1.77],
    [13.09, 2.02],
  ]) {
    const y = b.at(...point(clay, u, 0)) + 0.21
    lights(clay, u, y, l, 74.29 - y, skirt)
    lights(clay, u, 74.32, l, 1.23, skirt, 3)
  }
  sign(clay, owned, 'AMY WEAVER DESIGN', '#eeeade', 3.5, 73.27, 1.68, 0.19)
  const shop = panel(clay, 9.58, 11.48, -0.74)
  lights(shop, 0.95, 74.32, 1.9, 1.23, skirt, 3)
  shop.face('flat', 0x657471, 0, 72.12, 1.9, 2.18, 0.03)
  shop.ledge(skirt, 0.95, 73.33, 0.052, 2.06, 0.06, 0.085)
  for (const u of [0.47, 1.43]) shop.ledge(0x556668, u, 73.04, 0.72, 0.48, 0.03, 0.065)
  for (const u of [0.47, 1.43]) {
    lights(shop, u, 73.41, 0.79, 0.84, skirt)
    shop.ledge(iron, u < 1 ? 0.85 : 1.05, 73.37, 0.04, 0.34, 0.09, 0.11)
  }
  // The separate apartment entry faces Mason.
  const y = b.at(...point(mason, 8.12, 0))
  const vestibule = panel(mason, 7.1, 9.14, -1.23)
  vestibule.face('flat', 0x382f2b, 0.29, y + 0.38, 1.45, 2.05, 0.03)
  lights(vestibule, 1.01, y + 1.3, 1.01, 0.9, iron)
  for (let i = 0; i < 3; i++) {
    const step = volume(mason, 8.12, -0.208 - i * 0.41, 2.04, 0.419, y - 0.46, y + 0.147 * (i + 1))
    shell(b, parts, step.p, step.base, step.top, 0x94918b)
  }
  for (const x of [1.72, 5.96, 10.21, 13.57, 15.52]) {
    const floor = b.at(...point(mason, x, 0))
    lights(mason, x, floor + 0.32, 1.14, 1.37, trim)
    bars(mason, x, floor + 0.32, 1.12, 1.37)
  }
  // Keep the angled faces of the surveyed upper outline, including the
  // three sets of corner windows shaded by the overhanging cornice.
  for (let i = 6; i < p.length; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    const peak = i < 9 ? 85.2 : 82.4
    if (w.len < 0.68) continue
    const count = Math.max(1, Math.round(w.len / 2.18))
    for (let j = 0; j < count; j++)
      for (let k = 0; k < 2; k++) {
        const span = w.len / count,
          x = span * (j + 0.5),
          y = 76.2 + k * 3.18
        lights(w, x, y, Math.min(1.72, span - 0.19), 2.15, trim, span > 2.2 ? 2 : 1)
        w.ledge(light, x, y + 1.31, Math.min(1.62, span - 0.24), 0.046, 0.051, 0.1)
      }
    w.ledge(trim, w.len / 2, peak - 0.12, w.len + 0.07, 0.25, 0.34, 0.087)
    w.ledge(trim, w.len / 2, 75.89, w.len + 0.05, 0.18, 0.31, 0.07)
    for (let j = 0; j < 2; j++) w.ledge(wall, w.len / 2, 75.67 - j * 0.11, w.len + 0.04, 0.12, 0.16, 0.05)
  }
  for (const u of [3.6, 8.93]) {
    for (const h of [76.13, 79.25]) {
      clay.ledge(trim, u, h, 2.58, 0.105, 0.95, 0.51)
      railing(clay, u, h, 2.55, 0.95, 0x70767a)
      for (const side of [-1, 1]) clay.ledge(trim, u + side * 1.27, h + 0.82, 0.04, 0.04, 0.95, 0.5)
    }
    for (const off of [-0.28, 0.28]) clay.ledge(trim, u + off, 77.73, 0.052, 3.12, 0.058, 0.97)
    for (let j = 0; j < 10; j++) clay.ledge(trim, u, 76.36 + j * 0.31, 0.56, 0.04, 0.04, 0.97)
  }
  return recordProfile(lot, parts)
}

// City parcel DAGid_161266_20261208 has its own roof in the 2023 returns,
// independent of both Sproule parcels behind it. The source tile omits it.
// Protect the entrance to the next house and retire this fill if a future
// source supplies the corner. It has no building ID in the audit inventory.
export function addSprouleCorner(lots: Building[]) {
  if (!lots.some((l) => l.id === '0089342' && l.p[5]?.[0] === -212.49)) return
  if (lots.some((l) => contains(l.p, -219, -190))) return
  lots.push({
    id: 'sproule-clay',
    p: [
      [-212.49, -196.69],
      [-225.75, -196.82],
      [-225.75, -182.87],
      [-214.49, -182.87],
      [-214.49, -186.61],
      [-212.49, -186.61],
    ],
    base: 77.86,
    top: 91.53,
    absoluteRoof: true,
  })
}

function glassBox(w: Wall, parts: Part[], x: number, width: number, near: boolean) {
  const frame = 0x332f32,
    top = 91.56
  const p = volume(w, x, 0.385, width, 0.87, 84.47, top)
  shell(w.b, parts, p.p, p.base, p.top, frame)
  const face = panel(w, x - width / 2, x + width / 2, 0.82)
  face.ledge(frame, width / 2, top, width + 0.57, 0.18, 1.37, -0.17)
  if (!near) return
  for (const y of [84.79, 88.14]) {
    face.face('glass', 0xadc5d5, 0.095, y, width - 0.19, 2.88, 0.036, cell(19))
    face.ledge(iron, width / 2, y + 2.27, width, 0.058, 0.07, 0.075)
    for (let j = 1; j < 4; j++) face.ledge(iron, (j * width) / 4, y + 1.44, 0.054, 2.89, 0.08, 0.085)
    for (const side of [0, 1]) {
      const sideWall = side ? new Wall(w.b, ...p.p[2], ...p.p[3]) : new Wall(w.b, ...p.p[0], ...p.p[1])
      sideWall.face('glass', 0xa5bbd1, 0.046, y, 0.71, 2.86, 0.023, cell(19))
    }
  }
}

function sproule(b: Batch, lot: Building, near: boolean) {
  const { p } = lot,
    parts: Part[] = []
  const pale = 0xb9ab99,
    frame = 0x38332f
  shell(b, parts, p, 75, 91.53, pale)
  shell(
    b,
    parts,
    [
      [-224, -191.8],
      [-224, -186.8],
      [-220.6, -186.8],
      [-220.6, -191.8],
    ],
    91.53,
    93.77,
    pale,
  )
  const front = new Wall(b, ...p[0], ...p[1]),
    side = new Wall(b, ...p[1], ...p[2])
  glassBox(front, parts, 10.03, 4.27, near)
  glassBox(side, parts, 3.42, 4.57, near)
  if (!near) return recordProfile(lot, parts)
  for (const w of [front, side]) {
    for (let j = 0; j < 20; j++) w.ledge(0xa99e8c, w.len / 2, 78.11 + j * 0.68, w.len, 0.017, 0.023, 0.014)
    w.ledge(pale, w.len / 2, 91.46, w.len, 0.15, 0.21, 0.04)
  }
  for (const [x, span] of [
    [1.52, 1.03],
    [3.95, 3.37],
    [10.57, 4.17],
  ]) {
    const floor = b.at(...point(front, x, 0))
    front.face('flat', frame, x - span / 2, floor - 0.56, span, 2.83, 0.046)
    front.face('flat', 0x2f2929, x - span / 2 + 0.07, floor - 0.43, span - 0.14, 2.56, 0.062)
    if (span > 2) for (let j = 1; j <= 4; j++) front.ledge(frame, x, floor + j * 0.41, span, 0.036, 0.049, 0.076)
    else front.ledge(0x927654, x + 0.32, floor + 1, 0.05, 0.36, 0.04, 0.114)
  }
  for (const u of [2.13, 4.4, 7.58, 10.65]) {
    lights(front, u, u < 5 ? 80.95 : 81.77, 1.55, u < 5 ? 2.95 : 1.98, iron)
    if (u < 5) lights(front, u, 84.68, 1.55, 2.97, iron)
  }
  lights(front, 4.32, 88.09, 6.02, 2.91, iron, 3)
  for (const u of [2.98, 7.4, 11.8]) lights(side, u, 81.89, 1.42, 1.89, iron)
  for (const u of [7.4, 11.8]) for (const y of [85.13, 88.55]) lights(side, u, y, 1.51, 2, iron)
  const y = b.at(...point(side, 9.27, 0))
  side.face('flat', 0x362c29, 8.56, y - 0.38, 1.45, 2.9, 0.038)
  lights(side, 9.27, y + 0.93, 0.92, 1.43, iron)
  return recordProfile(lot, parts)
}

// North-facing photos in shade were darkened again by scene lighting.
// Keep these two particular images and their real casement patterns.
// Their rail edges stand just proud of the texture.
export function clayPhoto(w: Wall, id: string, edge: number, image: string): number | [number, number, number] {
  if (id === '0089342' && edge === 2 && image === '397069501818179' && w.x === -201.37) {
    for (const [u, span] of [
      [1.24, 2.14],
      [5.81, 3.82],
    ]) {
      w.ledge(iron, u, 79.55, span, 0.055, 0.25, 0.14)
      w.ledge(iron, u, 80.18, span, 0.052, 0.056, 0.24)
      const n = Math.ceil(span / 0.23)
      for (let j = 0; j <= n; j++) w.ledge(iron, u + span * (j / n - 0.5), 79.86, 0.026, 0.63, 0.036, 0.24)
    }
    return [2.66, 2.52, 2.45]
  }
  if (id === '0089342' && edge === 4 && image === '2698669350267162' && w.x === -209.77) {
    railing(w, 1.72, 83.24, 1.83, 0.18, iron)
    return [1.85, 1.78, 1.75]
  }
  return 0xffffff
}
