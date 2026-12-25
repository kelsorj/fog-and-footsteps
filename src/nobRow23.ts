// Battery, Front, Green and Vallejo. Heights are city elevations from
// 2023 USGS returns, with the doors and bay groups taken from street views.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, ivory, panel, railing, point, shell, type Part } from './houseDetails'
import { light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

type Site = { b: Batch; near: boolean; parts: Part[]; owned: MeshLambertMaterial[] }
const sites: Record<string, [number, number, (s: Site) => void]> = {
  '0005250': [871.49, 4, green],
  '0005563': [871.36, 4, roastery],
  '0004911': [829.53, 4, office],
  '0001539': [829.61, 4, busvan],
  '0012604': [883.86, 4, arches],
  '0002445': [913.02, 4, solar],
  '0002974': [873.06, 4, warehouse],
  '0003825': [913.19, 6, corner],
}
export function nobRow23(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!Object.hasOwn(sites, lot.id)) return
  const [x, count, draw] = sites[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== x) return
  const parts: Part[] = []
  draw({ b, near, owned, parts })
  return recordProfile(lot, parts)
}
const iron = 0x292a2c,
  red = 0xa65941,
  coping = 0xb4a592
type Entry = [side: number, u: number, span: number, depth: number, panes?: number, trim?: number]
function block(
  s: Site,
  x: number,
  z: number,
  r: number,
  t: number,
  top: number,
  c: number,
  lintel: number,
  entries: Entry[],
  slope = 0,
) {
  const p: Point[] = [
    [x, z],
    [x, t + slope],
    [r, t],
    [r, z],
  ]
  const walls = p.map(([a, b], i) => new Wall(s.b, a, b, ...p[(i + 1) % 4]))
  const cut: Point[] = []
  for (const [i, w] of walls.entries()) {
    cut.push(p[i])
    for (const [side, u, span, d, n = 2, paint = iron] of entries) {
      if (side !== i) continue
      const a = u - span / 2,
        b = u + span / 2
      cut.push(point(w, a, 0), point(w, a, -d), point(w, b, -d), point(w, b, 0))
      w.ledge(c, u, lintel - 0.03, span, 0.07, d, -d / 2)
      if (!s.near) continue
      const face = panel(w, a, b, -d),
        y = w.b.at(...point(w, u, 0.1)) - 0.21
      if (n > 0) {
        light(face, span / 2, y, span, lintel - y - 0.08, n, paint, 2.53 / (lintel - y))
        for (const u of n > 1 ? [span / 2 - 0.08, span / 2 + 0.08] : [span * 0.78])
          face.ledge(coping, u, y + 1.25, 0.04, 0.4, 0.08, 0.139)
      } else {
        face.face('flat', paint, 0, y, span, lintel - y, 0.04)
        if (n === 0)
          for (let h = y + 0.2; h < lintel; h += 0.22) face.face('flat', iron, 0, h, span, 0.015, 0.06)
      }
    }
  }
  shell(s.b, s.parts, cut, 1.82, lintel, c)
  shell(s.b, s.parts, p, lintel, top, c)
  return walls
}
function cap(s: Site, x: number, z: number, r: number, t: number, low: number, high: number, c = 0x9b948b) {
  shell(
    s.b,
    s.parts,
    [
      [x, z],
      [x, t],
      [r, t],
      [r, z],
    ],
    low,
    high,
    c,
  )
}
function band(w: Wall, y: number, h: number, tint: number) {
  w.ledge(tint, w.len / 2, y + h / 2, w.len, h, 0.28, -0.07)
}
function balcony(w: Wall, x: number, y: number, span: number, c = iron) {
  w.ledge(c, x, y - 0.06, span, 0.13, 0.76, 0.36)
  railing(w, x, y, span, 0.73, c)
  for (const d of [-1, 1]) w.ledge(c, x + d * span * 0.5, y + 0.82, 0.05, 0.05, 0.74, 0.36)
}
function divided(w: Wall, x: number, y: number, span: number, h: number, paint: number) {
  light(w, x, y, span, h, 5, paint, 0)
  for (let k = 1; k < 5; k++) w.face('flat', paint, x - span * 0.5, y + (k * h) / 5, span, 0.035, 0.104)
}
function text(s: Site, w: Wall, u: number, y: number, width: number, h: number, i: number, out = 0.17) {
  if (!s.near || typeof document === 'undefined') return
  const key = 'green-vallejo-signs'
  if (!s.b.materials[key]) {
    artwork(s.b, key, 512, 256, (g) => {
      const lines = ['BUSVAN', 'for Bargains', 'FURNITURE', 'COFFEE ROASTERY', '940', '69', '79']
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (const [i, line] of lines.entries()) {
        g.fillStyle = i < 3 ? '#1c1718' : '#f8f4de'
        g.font = i < 3 ? 'bold 32px Arial' : 'bold 28px Georgia'
        g.fillText(line, 256, i * 32 + 16, 480)
      }
    })
    const mat = s.b.materials[key] as MeshLambertMaterial
    mat.vertexColors = true
    s.owned.push(mat)
  }
  const a = [0.34, 0.28, 0.29, 0.17, 0.43, 0.45, 0.45][i]
  w.face(key, ivory, u - width / 2, y, width, h, out, [a, 1 - (i + 1) / 8, 1 - a, 1 - i / 8])
}
function green(s: Site) {
  const gray = 0xa5a6a7
  const [w, , , n] = block(s, 830, -805.75, 871.76, -791.86, 19.65, gray, 9.51, [
    [0, 11.92, 1.55, 0.38, 1],
    [3, 6.04, 2.24, 0.58, 2, ivory],
  ])
  cap(s, 868.44, -803.8, 871.36, -798.8, 19.65, 22.26)
  for (const f of [w, n]) {
    band(f, 19.65, 1.11, gray)
    band(f, 9.56, 1.24, 0xbabbbc)
    if (!s.near) continue
    for (let j = 0; j < 8; j++) f.face('flat', 0x676a70, 0, 6.05 + j * 0.44, f.len, 0.05, 0.03)
    const bays = f === w ? 3 : 10
    for (let i = 0; i < bays; i++) {
      const x = f === w ? [2.42, 6.94, 11.92][i] : 2.1 + 4.17 * i
      if (!(f === w ? i === 2 : i === 1)) light(f, x, 6.13, 2.37, 3.22, 1, iron, 0.83)
      for (const y of [11.46, 15.5]) light(f, x, y, 2.23, 2.5, 3, iron, 0.78)
    }
  }
  text(s, n, 6.04, 9.68, 0.87, 0.45, 6)
}
function roastery(s: Site) {
  const [w] = block(s, 830, -791.86, 871.76, -777.84, 21.51, 0xbe9d7c, 9.29, [
    [0, 2.51, 2.85, 0.45],
    [0, 11.28, 3.1, 0.79],
  ])
  cap(s, 843.38, -787.66, 861.44, -777.84, 21.51, 27.12)
  cap(s, 852.52, -790.82, 858.54, -787.66, 21.51, 24.54)
  band(w, 21.51, 0.54, 0xd4bd98)
  if (!s.near) return
  light(w, 6.93, 6.36, 4.22, 2.83, 2, 0x806351, 0.76)
  for (const y of [10.87, 14.8, 18.15]) {
    for (const x of [2.51, 6.98, 11.28]) light(w, x, y, 2.1, 2.1, 2, 0x7a6653)
    balcony(w, 11.28, y, 3.4, 0xc3a885)
  }
  const c = 0x663326
  w.ledge(c, 11.28, 9.71, 3.05, 0.78, 0.21, 0.095)
  text(s, w, 11.28, 9.51, 2.95, 0.41, 3, 0.23)
  w.ledge(0xa93d32, 2.19, 11.87, 0.83, 1.24, 0.2, 0.095)
}
function office(s: Site) {
  const [w] = block(s, 830, -777.84, 871.76, -761.7, 20.95, 0xb8af9f, 9.03, [[0, 10.15, 3.28, 0.88, 3]])
  cap(s, 833.84, -764.76, 842.66, -761.8, 20.95, 23.44)
  cap(s, 843.38, -777.84, 861.44, -776.69, 20.95, 24.53)
  band(w, 20.95, 0.32, ivory)
  if (!s.near) return
  band(w, 9.73, 0.16, ivory)
  for (const x of [2.07, 6.14, 10.15, 14.15]) {
    if (x !== 10.15) light(w, x, 7, 1.32, 1.78, 1, iron, 0.75)
    light(w, x, 10.92, 1.39, 1.81, 1, iron, 0.68)
  }
  for (const x of [2.52, 8.11, 13.62]) light(w, x, 15.37, 3.27, 2.37, 4, iron, 0.68)
  w.ledge(iron, 10.15, 9.34, 0.96, 0.35, 0.11, 0.05)
  text(s, w, 10.15, 9.21, 0.88, 0.27, 4)
}
function busvan(s: Site) {
  const rose = 0xba7b69,
    paint = 0xeee4d9,
    gray = 0xabaead
  const [w, v] = block(s, 830, -761.7, 871.71, -721.78, 19.46, paint, 9.65, [
    [0, 2.08, 2.37, 0.32, 3, gray],
    [0, 18.42, 3.75, 0.35, -1, 0xa76b5b],
    [0, 34.87, 1.51, 0.26, 1],
    [1, 6.29, 2.68, 0.54, -1, gray],
    [1, 10.45, 2.61, 0.34, 0, gray],
    [1, 14.63, 3.25, 0.42, 0, gray],
    [1, 22.81, 2.36, 0.42, 0, gray],
    [1, 27.23, 2.87, 0.51, -1, gray],
    [1, 35.43, 2.41, 0.38, -1, gray],
  ])
  cap(s, 850.14, -726.1, 854.91, -722.01, 19.46, 22.41)
  for (const f of [w, v]) {
    band(f, 19.46, 0.42, paint)
    if (!s.near) continue
    // The rose belt separates the gray service floor from the upper stucco.
    for (let k = 0; k <= 10; k++) {
      const x = Math.min(f.len - 0.23, 0.23 + ((f.len - 0.46) * k) / 10)
      f.face('flat', gray, x - 0.22, 5.28, 0.44, 4.37, 0.024)
      f.face('flat', ivory, x - 0.22, 9.97, 0.44, 3.75, 0.024)
    }
    band(f, 9.65, 0.32, rose)
    band(f, 13.73, 0.25, rose)
    for (let j = 0; j < 10; j++) {
      const x = 2.06 + j * (f === w ? 4.07 : 4.17)
      divided(f, x, 10.54, 1.58, 2.43, 0x7b6457)
      if (f === v ? [0, 4, 7, 9].includes(j) : ![0, 4, 8].includes(j)) divided(f, x, 6.68, 2.51, 2.35, 0x7a6960)
    }
    for (const u of [5.1, 15.12, 25.16, 35.2]) divided(f, u, 15.16, 4.38, 2.4, iron)
    const u = f === w ? 22.41 : 18.74
    balcony(f, u, 10.14, 3.48, 0x92877d)
    balcony(f, u, 14.45, 3.48, 0x92877d)
    for (const d of [0.15, 0.75]) f.b.rod(0x92877d, f.pt(u - 1.64, 14.45, d), f.pt(u + 1.64, 10.15, d), 0.07)
    for (let i = 1; i <= 16; i++)
      f.ledge(0x92877d, u - 1.64 + i * 0.205, 14.45 - i * 0.26875, 0.205, 0.042, 0.64, 0.45)
  }
  if (!s.near) return
  // The blade at the loading doors projects over Battery. The second sign faces Vallejo.
  w.ledge(iron, 16.31, 10.37, 0.16, 3.31, 2.05, 0.96)
  const blade = new Wall(s.b, 830, -745.48, 828.05, -745.48)
  const back = new Wall(s.b, 828.05, -745.32, 830, -745.32)
  for (const f of [blade, back, v]) {
    const x = f === v ? 1.77 : 0.975,
      width = f === v ? 2.78 : 1.89
    f.face('flat', 0xe6bd46, x - width / 2, 8.81, width, 3.14, 0.04)
    for (const i of [0, 1, 2]) text(s, f, x, 11.02 - i * 0.86, width * 0.95, 0.73, i, 0.074)
  }
}
function arches(s: Site) {
  const [, , , n] = block(s, 871.76, -805.57, 883.89, -778.08, 14.06, red, 7.48, [
    [3, 3.17, 4.09, 0.38, 3],
    [3, 9.04, 4.11, 0.51, 3],
  ])
  cap(s, 871.76, -803.28, 883.89, -789.41, 14.06, 17.59, 0xd2c5b1)
  cap(s, 881.33, -798.45, 883.76, -790.82, 17.59, 20.26)
  band(n, 14.06, 0.38, red)
  if (!s.near) return
  for (const u of [3.17, 9.04]) {
    arch(n, u, 7.49, 2.02, 0.06, 1.98, 0.065, iron, 0x655747)
    for (let j = 1; j < 6; j++)
      n.b.rod(
        iron,
        n.pt(u, 7.54, 0.11),
        n.pt(u + 2 * Math.cos((j * Math.PI) / 6), 7.54 + 1.97 * Math.sin((j * Math.PI) / 6), 0.11),
        0.05,
      )
    light(n, u, 10.18, 2.76, 2.27, 3, iron)
  }
  text(s, n, 9.04, 7.68, 1, 0.49, 5, 0.15)
}
function corner(s: Site) {
  const [, , e, n] = block(s, 883.89, -805.55, 913.73, -777.66, 22.62, red, 7.89, [
    [2, 2.23, 3.41, 0.53, 0, 0x968d81],
    [2, 5.26, 1.25, 0.66, 1],
    [3, 23.15, 5.45, 0.92, 4],
  ])
  cap(s, 885.14, -803.26, 889.42, -790.02, 22.62, 25.56)
  cap(s, 889.55, -783.94, 896.11, -780.35, 22.62, 25.3)
  cap(s, 899.18, -783.94, 911.6, -780.35, 22.62, 24.88)
  for (const f of [e, n]) {
    band(f, 22.62, 0.26, ivory)
    if (!s.near) continue
    const bays = f === e ? [9.68, 16.67, 23.88] : [3.41, 9.91, 16.49]
    for (const x of bays) light(f, x, 4.44, 5.93, 3.55, 5, iron, 0)
    for (const y of [9.25, 12.85, 16.34, 19.49]) {
      for (const x of [...bays, f === e ? 3.47 : 23.15]) light(f, x, y, 5.78, 2.13, 5, iron, 0)
    }
  }
}
function solar(s: Site) {
  const [, , e] = block(s, 871.76, -777.66, 913.85, -749.83, 10.67, 0xd7cfb9, 7.18, [
    [2, 1.58, 1.32, 0.33, 1],
    [2, 12.86, 1.08, 0.36, 1],
    [2, 17.36, 5.95, 0.52, 4],
  ])
  cap(s, 875.23, -772.25, 911.22, -750.76, 10.67, 12.87, 0x948a7d)
  cap(s, 881.7, -766.79, 908.25, -761.02, 12.87, 14.56, 0x827d73)
  if (!s.near) return
  for (const x of [4.49, 10.64, 24.18]) {
    light(e, x, 4.46, 4.21, 2.51, 3, 0x64534b, 0)
    light(e, x, 8.41, 5.14, 1.37, 4, 0x64534b, 0)
    e.face('flat', 0x8f6456, x - 2.11, 3.45, 4.22, 1.02, 0.071)
  }
  light(e, 17.36, 7.19, 5.99, 2.71, 3, 0x584d47)
  e.face('flat', 0x709191, 14.46, 7.25, 5.8, 1.15, 0.113)
  for (const x of [16.36, 18.36]) e.face('flat', iron, x, 7.22, 0.08, 1.19, 0.135)

  // Three rows of roof panels above the low front wall.
  for (const z of [-771.8, -765.8, -759.8]) {
    const low = z === -765.8 ? 14.65 : 12.97
    for (let i = 0; i < 13; i++) {
      const x = 883.15 + i * 2
      s.b.quad(
        'flat',
        0x3c516a,
        [x, low, z + 3.8],
        [x + 1.96, low, z + 3.8],
        [x + 1.96, low + 1.31, z],
        [x, low + 1.31, z],
      )
    }
  }
}
function warehouse(s: Site) {
  const [, v, e] = block(
    s,
    873.68,
    -749.83,
    913.4,
    -725.72,
    14.1,
    red,
    8.18,
    [
      [1, 6.28, 1.65, 0.24, -1, 0x6b665f],
      [1, 21.87, 2.02, 0.78],
      [1, 33.14, 1.47, 0.26, 1],
      [2, 7.33, 2.2, 0.68],
      [2, 19.54, 2.11, 0.53],
    ],
    0.96,
  )
  for (const w of [v, e]) {
    band(w, 14.1, 1.08, 0x975842)
    if (!s.near) continue
    const bays = w === e ? [3.04, 7.33, 11.37, 16.05, 19.54, 22.94] : [6.28, 13.36, 21.87, 28.47, 33.14, 37.19]
    for (const [i, x] of bays.entries()) {
      const opens = w === e ? i === 1 || i === 4 : i === 0 || i === 2 || i === 4
      if (!opens) divided(w, x, 5.76, 1.93, 2.63, iron)
      arch(w, x, 8.44, 1.04, 0.03, 0.28, 0.049, 0x824533, 0x995440)
      if (w === e && i >= 3 && i !== 4) continue
      light(w, x, 10.47, 1.36, 2.64, 2, iron, 0.71)
      balcony(w, x, 10.39, 2.23)
      if (opens && w === e)
        for (const d of [-1.64, 1.64]) {
          w.ledge(iron, x + d, 6.19, 0.1, 0.7, 0.28, 0.13)
          w.ledge(coping, x + d, 6.72, 0.22, 0.35, 0.25, 0.24)
          w.ledge(iron, x + d, 6.92, 0.29, 0.11, 0.27, 0.24)
        }
    }
  }
}
