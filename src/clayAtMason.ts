// Clay above Mason. The three angled projections on the yellow house
// begin above the gate. Following the cadastral outline down to grade
// erased the doors and blocked the footway in front of the adjacent house.
import { type Batch, type Building, Wall, cell } from './geometry'
import { type Part, bow, arch, panel, volume, point, shell, railing, shrub, garage } from './houseDetails'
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

export function clayAtMason(b: Batch, lot: Building, near: boolean) {
  const { p, id } = lot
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
