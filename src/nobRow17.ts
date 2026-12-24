// West side of Sansome between Pacific and Broadway. The survey puts the
// parking garage about one metre south of its cadastral frontage.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { light, escapeFlight } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x2e2826,
  bronze = 0x453937,
  brick = 0x906151,
  glass = 0x272727
type Front = {
  w: Wall
  ring: Point[]
  base: number
  top: number
  near: boolean
  parts: Part[]
  owned: MeshLambertMaterial[]
}

type Site = [first: number, count: number, top: number, detail: (s: Front) => void, ring: Point[]]

const sites: Record<string, Site> = {
  '0027986': [
    689.59,
    8,
    19.44,
    corner,
    [
      [704.47, -507.94],
      [704.47, -518.64],
      [683.65, -518.64],
      [683.65, -507.94],
    ],
  ],
  '0018204': [
    704.2,
    4,
    17.97,
    escape,
    [
      [704.37, -518.64],
      [704.37, -528.93],
      [683.65, -528.93],
      [683.65, -518.64],
    ],
  ],
  '0002453': [
    704.16,
    4,
    20.71,
    garage,
    [
      [704.3, -528.93],
      [704.3, -556.92],
      [662.4, -556.92],
      [662.4, -530.13],
      [683.65, -530.13],
      [683.65, -528.93],
    ],
  ],
  '0009086': [
    676.57,
    10,
    28.65,
    office,
    [
      [704.23, -556.92],
      [704.23, -568.89],
      [676.64, -568.89],
      [676.64, -569.92],
      [667.73, -569.92],
      [667.73, -558.46],
      [668.5, -558.46],
      [668.5, -556.92],
    ],
  ],
  '0015693': [
    704,
    6,
    24.5,
    terraces,
    [
      [704.22, -568.89],
      [704.22, -577.65],
      [676.64, -577.65],
      [676.64, -568.89],
    ],
  ],
  '0009853': [
    703.88,
    5,
    20.5,
    fluted,
    [
      [704.23, -577.65],
      [704.23, -592.21],
      [676.91, -592.21],
      [676.91, -577.65],
    ],
  ],
}
export function nobRow17Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow17(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow17Site(lot.id)) return

  const [first, count, top, detail, ring] = sites[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== first) return
  const parts: Part[] = []
  detail({ w: new Wall(b, ...ring[0], ...ring[1]), base: lot.base - 3, top, ring, parts, owned, near })
  return recordProfile(lot, parts)
}
type Passage = [left: number, right: number, setback: number]
function rooms(s: Front, split: number, upper: number, lower: number, front: Passage[], side: Passage[] = []) {
  const { w, ring, parts, base, top } = s,
    outline: Point[] = []
  const openings: Wall[] = []
  ring.forEach((p, i) => {
    outline.push(p)
    if (i > 0 && i !== ring.length - 1) return
    const face = i ? new Wall(w.b, ...p, ...ring[(i + 1) % ring.length]) : w
    for (const [l, r, d] of i ? side : front) {
      outline.push(point(face, l, 0), point(face, l, -d), point(face, r, -d), point(face, r, 0))
      openings.push(panel(face, l, r, -d))
      face.ledge(0x665446, (l + r) / 2, split, r - l, 0.05, d, -d / 2)
    }
  })
  shell(w.b, parts, outline, base, split, lower)
  shell(w.b, parts, ring, split, top, upper)
  return openings
}
function wSide(s: Front) {
  return new Wall(s.w.b, ...s.ring[1], ...s.ring[2])
}
function cornice(w: Wall, y: number, c: number, h = 0.19, d = 0.27) {
  w.ledge(c, w.len / 2, y, w.len + 0.03, h, d, d * 0.4)
}
function grade(w: Wall, x = w.len / 2) {
  return w.b.at(...point(w, x, 0.02))
}
// Keep a deep reveal where a photo shows an open entrance.
// Set a dark back wall inside these openings, without inventing door leaves.
function opening(w: Wall, head: number, c = iron) {
  const foot = grade(w) - 0.54
  w.face('flat', 0x423634, 0, foot, w.len, head - foot, 0.025)
  for (const u of [0.046, w.len - 0.046]) w.ledge(c, u, (foot + head) / 2, 0.09, head - foot, 0.13, 0.064)
}
function doors(w: Wall, head: number, c = bronze, n = 1) {
  const y = grade(w)
  opening(w, head, c)
  for (let i = 0; i < n; i++) {
    const width = w.len / n,
      u = width * (i + 0.5)
    light(w, u, y + 0.17, width - 0.05, 2.12, 1, c, 0)
    w.ledge(ivory, u + 0.32 * width, y + 1.08, 0.034, 0.34, 0.07, 0.17)
  }
  if (head > y + 2.72) light(w, w.len / 2, y + 2.36, w.len - 0.1, head - y - 2.42, n, c, 0)
}
// Each fanlight is above the passage, leaving the straight part open.
function fan(w: Wall, x: number, y: number, span: number, rise: number, c: number, fill = iron) {
  const count = span > 8 ? 24 : 10
  const arc = (i: number) =>
    w.pt(x + span * 0.5 * Math.cos((i * Math.PI) / count), y + rise * Math.sin((i * Math.PI) / count), 0.052)
  for (let i = 0; i < count; i++) {
    w.b.triangle('flat', fill, w.pt(x, y, 0.052), arc(i), arc(i + 1))
    w.b.rod(c, arc(i), arc(i + 1), span > 8 ? 0.245 : 0.136, 'matte', 'box')
  }
}
function crown(s: Front, w: Wall, y: number, c: number, dentils = false) {
  w.ledge(c, w.len / 2, (s.top + y) / 2, w.len, y - s.top, 0.25, -0.11)
  cornice(w, y, c, 0.145, 0.35)
  if (dentils && s.near) for (let x = 0.16; x < w.len; x += 0.32) w.ledge(c, x, y - 0.2, 0.15, 0.2, 0.23, 0.125)
}
function grid(w: Wall, u: number, y: number, span: number, height: number, n: number, m: number, c: number) {
  light(w, u, y, span, height, n, c, 0)
  for (let i = 1; i < m; i++) w.face('flat', c, u - span / 2, y + (i * height) / m - 0.022, span, 0.044, 0.094)
}

const lines = ['825 SANSOME', 'MONTHLY PARKING']
function text(
  s: Front,
  index: number,
  u: number,
  yWorld: number,
  width: number,
  h: number,
  out: number,
  c = 0xffffff,
) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'sansome-parking-signs',
    b = s.w.b
  if (!b.materials[k]) {
    artwork(b, k, 1024, 64, (g) => {
      g.font = 'bold 50px Arial'
      g.fillStyle = 'white'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      lines.forEach((label, i) => {
        const x = 256 + 512 * (i % 2),
          y = 32 + Math.floor(i / 2) * 64
        g.save()
        g.translate(x, y)
        g.scale(485 / g.measureText(label).width, 1)
        g.fillText(label, 0, 0)
        g.restore()
      })
    })
    const sheet = b.materials[k] as MeshLambertMaterial
    sheet.vertexColors = true
    s.owned.push(sheet)
  }
  const x = index / 2,
    y = 1
  s.w.face(k, c, u - width / 2, yWorld, width, h, out, [x, y - 1, x + 0.5, y])
}

function roof(s: Front, x: number, z: number, x2: number, z2: number, top: number, c: number) {
  shell(
    s.w.b,
    s.parts,
    [
      [x, z],
      [x, z2],
      [x2, z2],
      [x2, z],
    ],
    s.top,
    top,
    c,
  )
}

function corner(s: Front) {
  const { w } = s
  const [entry, side, returnDoor] = rooms(
    s,
    11.86,
    brick,
    0x814433,
    [
      [0.34, 1.87, 0.43],
      [8.23, 9.42, 0.22],
    ],
    [[18.2, 20.03, 0.45]],
  )
  const back = new Wall(w.b, 683.65, -507.94, 704.47, -507.94)
  roof(s, 686.85, -514.52, 700.9, -513.68, 20.68, bronze)
  crown(s, w, 19.79, bronze)
  cornice(back, 19.66, bronze)
  if (!s.near) return
  doors(entry, 11.27, glass)
  entry.face('flat', 0xd0cec8, 0, 9.63, entry.len, 1.51, 0.134)
  w.ledge(glass, 1.1, 11.49, 2.1, 0.24, 0.45, 0.18)
  doors(side, 10.67, glass)
  for (const i of [3.64, 6.33]) {
    light(w, i, 9.05, 1.06, 1.57, 1, glass, 0)
    w.ledge(bronze, i, 8.99, 1.3, 0.13, 0.21, 0.08)
  }
  for (const y of [12.12, 16.04]) {
    for (const u of [1.78, 4.13, 6.49, 8.87]) {
      light(w, u, y, 1.08, 2.25, 2, glass, 0)
      fan(w, u, y + 2.24, 1.07, 0.12, bronze)
      w.ledge(bronze, u, y - 0.055, 1.32, 0.125, 0.22, 0.095)
    }
    for (let j = 0; j < 7; j++) light(back, 1.78 + 2.84 * j, y, 1.23, 2.31, 2, glass, 0)
  }
  // Broad dark glazing and recessed side entrance on Pacific.
  const south = new Wall(w.b, 683.65, -507.94, 704.47, -507.94)
  doors(returnDoor, 11.67, glass, 2)
  for (const u of [3.05, 8.93, 14.81]) {
    const y = grade(south, u)
    grid(south, u, y + 0.13, 5.45, 11.65 - y, 3, 2, glass)
  }
}
function escape(s: Front) {
  const { w } = s
  const [pair, side] = rooms(s, 13.07, 0xb5a393, 0xdbc7aa, [
    [4.06, 5.89, 0.17],
    [8.84, 10.02, 0.33],
  ])
  crown(s, w, 18.36, 0xcbbca8)
  if (!s.near) return
  const dark = 0x403934
  for (const i of [2.25, 7.09]) grid(w, i, 8.76, 3.11, 4.23, 2, 2, dark)
  opening(pair, 12.89)
  pair.face('flat', 0xbabab3, 0, 8.24, pair.len, 2.68, 0.045)
  pair.ledge(dark, pair.len / 2, 9.55, 0.04, 2.7, 0.056, 0.076)
  light(pair, 0.92, 10.97, 1.82, 1.96, 1, dark, 0)
  opening(side, 11.36)
  for (let u = 0.085; u < side.len; u += 0.115) side.ledge(glass, u, 10.03, 0.034, 2.62, 0.075, 0.08)
  for (const u of [1.7, 8.8]) light(w, u, 14.64, 1.26, 1.27, 1, dark, 0.49)
  light(w, 4.94, 13.69, 2.21, 2.58, 2, dark, 0)
  escapeFlight(w, 6.34, 5.74, 13.55, 0, 1, 0x5c5551)
  for (const x of [8.95, 9.44]) w.ledge(dark, x, 16.26, 0.047, 5.58, 0.065, 0.49)
  for (let y = 13.58; y < 19; y += 0.32) w.ledge(dark, 9.19, y, 0.51, 0.038, 0.06, 0.49)
}
function garage(s: Front) {
  const { w } = s
  const teal = 0x2f6867,
    rose = 0x995d54,
    cream = 0xf0dfb9
  const [ramp, lane, gate, shutter] = rooms(s, 14.14, cream, 0xeaddc6, [
    [0.71, 5.22, 1.58],
    [7.78, 14.28, 2.26],
    [14.43, 20.41, 0.58],
    [22.71, 27.06, 0.33],
  ])
  crown(s, w, 21.85, cream)
  // Raised curved parapet and broad arched transom between two smaller pairs.
  const crest = (i: number) => w.pt(5.36 + (17.22 * i) / 14, 21.85 + 1.09 * Math.sin((i * Math.PI) / 14), 0.138)
  for (let i = 0; i < 14; i++) {
    const a = crest(i),
      b = crest(i + 1)
    w.b.quad('flat', cream, [a[0], 21.63, a[2]], [b[0], 21.63, b[2]], b, a)
    w.b.rod(rose, a, b, 0.167, 'matte', 'box')
  }
  if (!s.near) return
  for (const u of [1.94, 4.15, 23.91, 25.94]) {
    grid(w, u, 16.31, 1.26, 2.54, 2, 3, iron)
    fan(w, u, 18.84, 1.26, 0.65, rose)
    w.ledge(rose, u, 16.26, 1.39, 0.13, 0.19, 0.081)
  }
  for (const [x, bay] of [
    [2.965, ramp],
    [11.03, lane],
    [17.42, gate],
    [24.885, shutter],
  ] as const) {
    opening(bay, 14.11, teal)
    if (bay === lane || bay === ramp) {
      bay.face('flat', 0x141318, 0, grade(bay) - 0.5, bay.len, 14.55 - grade(bay), 0.072)
      for (let j = 0; j < 4; j++) bay.ledge(0x7c7671, bay.len / 2, 13.39 + 0.16 * j, bay.len, 0.155, 0.14, 0.52)
    }
    for (const k of [-1, 1]) w.ledge(teal, x + (k * bay.len) / 2, 11.99, 0.091, 4.24, 0.16, 0.056)
  }
  for (let u = 0.11; u < gate.len; u += 0.24) gate.ledge(iron, u, 12.01, 0.04, 4.09, 0.067, 0.082)
  for (let y = 10.04; y < 14.1; y += 0.21) gate.ledge(iron, gate.len / 2, y, gate.len, 0.042, 0.058, 0.093)
  shutter.face('flat', 0x848281, 0, 10.51, shutter.len, 3.55, 0.036)
  for (let y = 10.7; y < 14.08; y += 0.134)
    shutter.ledge(0x635f59, shutter.len / 2, y, shutter.len, 0.026, 0.047, 0.079)
  w.ledge(teal, 3.08, 14.06, 2.85, 0.96, 0.53, 0.41)
  const mid = 14.03
  fan(w, mid, 16.01, 13.02, 5.07, teal, 0x454950)
  for (let i = -10; i <= 10; i++) {
    const top = 5.02 * Math.sqrt(1 - ((i * 0.604) / 6.5) ** 2)
    w.ledge(
      Math.abs(i) === 3 ? cream : iron,
      mid + i * 0.604,
      16.02 + top / 2,
      Math.abs(i) === 3 ? 0.52 : 0.05,
      top,
      0.049,
      0.106,
    )
  }
  for (let i = 1; i <= 8; i++)
    w.ledge(iron, mid, 16.03 + i * 0.555, 12.88 * Math.sqrt(1 - ((i * 0.555) / 5.04) ** 2), 0.056, 0.052, 0.106)
  w.ledge(cream, mid, 15.05, 12.68, 1.89, 0.208, 0.137)
  for (const [i, x] of [9.97, 14.03, 18.1].entries()) {
    w.ledge(rose, x, 15.04, 3.57, 1.23, 0.15, 0.274)
    if (i !== 1) text(s, i === 0 ? 1 : 0, x, 14.81, 3.13, 0.43, 0.363)
  }
  for (const u of [7.53, 20.53]) w.ledge(teal, u, 14.83, 0.216, 2.38, 0.18, 0.14)
  w.ledge(0x242642, 14.05, 15.91, 0.22, 2.07, 1.64, 0.854)
}
function office(s: Front) {
  const { w } = s
  const wall = 0x83443b
  const [door, bay] = rooms(s, 15.76, wall, 0x672f25, [
    [0.86, 2.18, 0.33],
    [8.34, 11.35, 0.92],
  ])
  roof(s, 680, -568.37, 687.67, -565.19, 31.46, bronze)
  crown(s, w, 29.11, wall)
  if (!s.near) return
  doors(door, 15.47, glass)
  opening(bay, 15.73, glass)
  light(bay, 0.84, 12.42, 1.44, 2.72, 1, glass, 0)
  for (const x of [3.96, 6.58]) {
    light(w, x, 12.36, 1.64, 3.08, 1, glass, 0)
    w.ledge(bronze, x, 12.33, 1.55, 0.21, 0.17, 0.1)
  }
  w.ledge(0x34413c, 9.85, 16.49, 3.12, 1.46, 0.99, 0.43)
  for (const y of [16.98, 21.02, 25.07]) {
    for (const u of [1.53, 3.98, 6.56]) light(w, u, y, 1.71, 2.78, 1, bronze, 0)
    w.face('flat', 0x271c1e, 8.37, y, 2.97, 2.8, 0.031)
    w.ledge(bronze, 9.86, y + 0.99, 3.04, 0.065, 0.05, 0.13)
    for (let u = 8.46; u < 11.33; u += 0.19) w.ledge(wall, u, y + 0.51, 0.046, 1.04, 0.038, 0.12)
  }
}
function terraces(s: Front) {
  const { w } = s
  const [gate] = rooms(s, 16.48, 0xbb6b50, 0x9c4933, [[4.56, 8.1, 0.62]])
  roof(s, 698.63, -577.29, 701.77, -574.75, 26.77, bronze)
  crown(s, w, 25.14, 0xaa533d)
  if (!s.near) return
  grid(w, 2.49, 13.27, 3.52, 2.9, 4, 2, glass)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) w.face('flat', 0xbebdaf, 0.81 + i * 0.87, 13.36 + j * 1.43, 0.76, 1.32, 0.107)
  opening(gate, 16.45)
  for (let x = 0.04; x < 1.87; x += 0.12) gate.ledge(iron, x, 14.07, 0.043, 2.44, 0.062, 0.149)
  gate.ledge(iron, 0.93, 14.03, 1.86, 0.054, 0.086, 0.15)
  for (const y of [16.74, 20.66]) {
    for (const x of [2.49, 6.33]) grid(w, x, y, 3.51, 3.04, 4, 2, glass)
    w.ledge(0x9d6149, 4.38, y - 0.11, 8.04, 0.17, 1.03, 0.49)
    w.ledge(0x3e4647, 4.38, y + 0.16, 8.04, 0.76, 0.11, 1.03)
  }
  w.b.rod(iron, w.pt(2.71, 17.12, 0.94), w.pt(1.67, 20.53, 0.94), 0.3, 'matte', 'box')
  for (const x of [4.21, 4.58]) w.ledge(iron, x, 23.41, 0.044, 4.89, 0.07, 0.31)
  for (let y = 21.1; y < 25.88; y += 0.32) w.ledge(iron, 4.39, y, 0.42, 0.041, 0.055, 0.31)
}
function fluted(s: Front) {
  const { w } = s
  const plaster = 0xe3dfcf
  const [door] = rooms(s, 16.97, plaster, 0x918b7e, [[1.16, 3.49, 0.22]])
  roof(s, 678.12, -592.08, 683.61, -586.93, 22.73, plaster)
  crown(s, w, 21.53, plaster)
  const broadway = wSide(s)
  crown(s, broadway, 21.48, plaster)
  if (!s.near) return
  opening(door, 16.52)
  for (let u = 0.03; u < door.len; u += 0.108) door.ledge(glass, u, 14.94, 0.034, 3.24, 0.055, 0.053)
  door.ledge(glass, door.len / 2, 15.64, door.len, 0.091, 0.069, 0.081)
  function row(face: Wall, n: number, step: number) {
    for (let i = 0; i < n; i++) {
      const x = face.len / 2 + (i - (n - 1) / 2) * step
      light(face, x, 17.05, 2.14, 2.92, 1, iron, 0.24)
      if (i)
        for (const dx of [-0.41, -0.2, 0, 0.2, 0.41])
          face.ledge(0xc9c2b0, x - step / 2 + dx, 18.5, 0.085, 2.97, 0.11, 0.058)
    }
  }
  row(w, 4, 3.24)
  row(broadway, 8, 3.27)
  for (const u of [5.65, 8.89, 12.13]) light(w, u, 14.61, 2.14, 1.77, 1, glass, 0.66)
}
