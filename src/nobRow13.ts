// Washington, Hotaling and Sansome. The 2023 roof and frontage breaks
// differ from the parcel outlines, especially at the 500 Washington arcade.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x2e2826,
  bronze = 0x453937,
  brick = 0x954f40,
  stone = 0xd8c9b3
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
  '0117767': [
    689.38,
    4,
    14.35,
    blue,
    [
      [704.81, -352.82],
      [704.81, -359.96],
      [689.38, -359.96],
      [689.44, -352.82],
    ],
  ],
  '0015801': [
    704.29,
    4,
    14.13,
    schott,
    [
      [704.91, -359.96],
      [704.91, -374.47],
      [685.73, -374.97],
      [685.72, -359.96],
    ],
  ],
  '0002950': [
    663.8,
    7,
    13.39,
    arches,
    [
      [625.9, -310.55],
      [663.46, -310.55],
      [663.46, -316.96],
      [665.15, -318.25],
      [664.76, -336.5],
      [624.29, -336.21],
      [624.74, -311.91],
    ],
  ],
  '0001613': [
    704.71,
    14,
    36.56,
    tower,
    [
      [663.46, -310.55],
      [676.33, -310.55],
      [704.84, -339.78],
      [704.84, -352.82],
      [667.6, -353.12],
      [667.61, -351.53],
      [664.74, -351.53],
      [665.15, -318.25],
      [663.46, -316.96],
    ],
  ],
}
export function nobRow13Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow13(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow13Site(lot.id)) return

  const [first, count, top, detail, ring] = sites[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== first) return
  const parts: Part[] = []
  detail({ w: new Wall(b, ...ring[0], ...ring[1]), base: lot.base - 3, top, ring, parts, owned, near })
  return recordProfile(lot, parts)
}
type Passage = [left: number, right: number, setback: number]
function rooms(s: Front, split: number, upper: number, lower: number, front: Passage[]) {
  const { w, ring, parts, base, top } = s,
    outline: Point[] = []
  const openings: Wall[] = []
  ring.forEach((p, i) => {
    outline.push(p)
    if (i) return
    const face = w
    for (const [l, r, d] of front) {
      outline.push(point(face, l, 0), point(face, l, -d), point(face, r, -d), point(face, r, 0))
      openings.push(panel(face, l, r, -d))
      face.ledge(0x665446, (l + r) / 2, split, r - l, 0.05, d, -d / 2)
    }
  })
  shell(w.b, parts, outline, base, split, lower)
  shell(w.b, parts, ring, split, top, upper)
  cornice(w, top, upper)
  return openings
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
  const arc = (i: number) =>
    w.pt(x + span * 0.5 * Math.cos((i * Math.PI) / 10), y + rise * Math.sin((i * Math.PI) / 10), 0.052)
  for (let i = 0; i < 10; i++) {
    w.b.triangle('flat', fill, w.pt(x, y, 0.052), arc(i), arc(i + 1))
    w.b.rod(c, arc(i), arc(i + 1), 0.136, 'matte', 'box')
  }
}
function crown(s: Front, w: Wall, y: number, c: number, dentils = false) {
  w.ledge(c, w.len / 2, (s.top + y) / 2, w.len, y - s.top, 0.25, -0.11)
  cornice(w, y, c, 0.145, 0.35)
  if (dentils && s.near) for (let x = 0.16; x < w.len; x += 0.32) w.ledge(c, x, y - 0.2, 0.15, 0.2, 0.23, 0.125)
}
const lines = ['BONDS', 'FIANZA', 'Abogado de Inmigración', 'SCHOTT', '619', 'Branch', '500', 'WASHINGTON', '550']
function text(s: Front, index: number, u: number, yWorld: number, width: number, h: number, out: number, c = 0xffffff) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'sansome-washington-signs',
    b = s.w.b
  if (!b.materials[k]) {
    artwork(b, k, 1024, 512, (g) => {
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
  const x = (index % 2) / 2,
    y = 1 - Math.floor(index / 2) / 8
  s.w.face(k, c, u - width / 2, yWorld, width, h, out, [x, y - 1 / 8, x + 0.5, y])
}
function display(w: Wall, l: number, r: number, y: number, top: number, n = 2, c = iron) {
  light(w, (l + r) / 2, y, r - l, top - y, n, c, 0)
  w.ledge(c, (l + r) / 2, top - 1.03, r - l, 0.1, 0.12, 0.085)
}
function upper(w: Wall, u: number, y: number, width: number, h: number, c: number, arched = false) {
  light(w, u, y, width, h, 1, c, 0.52)
  w.ledge(c, u, y - 0.07, width + 0.19, 0.125, 0.245, 0.092)
  if (arched) fan(w, u, y + h, width + 0.17, 0.175, c)
  else w.ledge(c, u, y + h + 0.054, width + 0.16, 0.12, 0.17, 0.068)
}
// Paired rows of five sashes above a folding grille and a recessed entry.
function blue(s: Front) {
  const { w, near } = s,
    paint = 0x195078,
    plaster = 0xe1d4b9
  const [shop, side] = rooms(s, 7.43, plaster, paint, [
    [4.37, 5.41, 1.15],
    [5.55, 6.48, 0.23],
  ])
  crown(s, w, 15.4, plaster)
  w.face('flat', paint, 0, 7.42, w.len, 3.06, 0.022)
  cornice(w, 14.96, plaster)
  cornice(w, 10.52, paint, 0.09, 0.14)
  if (!near) return
  doors(shop, 7.18, paint)
  doors(side, 7.18, paint)
  display(w, 0.79, 4.29, 5, 7.2, 3, paint)
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 5; i++) {
      const x = 1.25 + 1.16 * i
      light(w, x, 7.53 + j * 3.02, 1.165, 2.19, 1, j ? 0x725b45 : ivory, j ? 0.62 : 0.51)
    }
  for (let i = 0; i <= 4; i++) w.ledge(paint, 0.76 + i * 1.17, 5.81, 0.095, 3, 0.17, 0.086)
  for (let i = 0; i < 10; i++) {
    const x = 0.84 + i * 0.34
    for (let j = 0; j < 3; j++)
      for (const d of [-1, 1]) {
        const y = 5.0 + j * 0.71
        w.b.rod(
          0x877963,
          w.pt(x + (d > 0 ? 0 : 0.32), y, 0.13),
          w.pt(x + (d > 0 ? 0.32 : 0), y + 0.7, 0.13),
          0.021,
          'matte',
          'box',
        )
      }
  }
  w.ledge(0xc3bcaa, w.len / 2, 10.12, 2.78, 0.58, 0.08, 0.11)
  text(s, 2, 3.57, 10.03, 2.43, 0.26, 0.167, 0x903822)
  for (let j = 0; j < 2; j++) text(s, j, 3.57, 8.15 - j * 0.33, 0.88, 0.29, 0.14, 0xff5f42)
}

function schott(s: Front) {
  const { w, near } = s,
    black = 0x272329,
    trim = 0xe6ddcb
  const [service, left, main, right] = rooms(s, 8.75, black, black, [
    [0.27, 2.11, 0.27],
    [2.42, 4.05, 0.39],
    [6.41, 8.08, 0.35],
    [12.31, 13.89, 0.6],
  ])
  crown(s, w, 15.21, black)
  cornice(w, 14.7, trim, 0.3, 0.39)
  cornice(w, 13.75, trim, 0.15, 0.21)
  cornice(w, 8.75, trim)
  if (!near) return
  opening(service, 8.65, black)
  service.face('flat', 0x19181a, 0, 4.35, service.len, 4.26, 0.07)
  doors(left, 8.66, trim, 2)
  doors(main, 8.66, black, 2)
  doors(right, 8.22, trim, 2)
  for (const [l, r] of [
    [4.32, 6.18],
    [8.28, 10.11],
    [10.32, 12.09],
  ])
    display(w, l, r, 5.18, 8.68, 1, trim)
  for (let i = 0; i < 7; i++) {
    const x = 1.25 + 2.0 * i
    upper(w, x, 9.74, 0.99, 2.77, trim, true)
    if (i === 0) for (let j = 0; j < 19; j++) w.ledge(black, x, 9.82 + j * 0.142, 0.89, 0.103, 0.09, 0.13)
    else for (let j = 0; j < 3; j++) w.face('flat', trim, x - 0.47, 10.41 + j * 0.66, 0.94, 0.046, 0.12)
    w.ledge(trim, x, 13.52, 0.17, 0.41, 0.21, 0.09)
    w.ledge(trim, x, 14.16, 0.19, 0.37, 0.24, 0.116)
    w.ledge(trim, x, 15.14, 0.11, 0.31, 0.1, 0.09)
    const u = 0.18 + 2.0 * i
    w.ledge(trim, u, 6.62, 0.16, 4.15, 0.21, 0.093)
    for (const y of [4.75, 6.7, 8.57]) w.ledge(trim, u, y, 0.27, 0.16, 0.26, 0.126)
  }
  text(s, 3, 7.24, 8.95, 2.38, 0.52, 0.077)
  text(s, 4, 7.24, 8.14, 0.54, 0.22, 0.072, stone)
  text({ ...s, w: new Wall(w.b, ...s.ring[1], ...s.ring[2]) }, 3, 3.3, 12.82, 4.3, 0.93, 0.06, ivory)
}

function arches(s: Front) {
  const { w, ring, parts, base } = s,
    cream = 0xe8dfc3,
    green = 0x28433b,
    red = 0x8c2423
  const chamfer = new Wall(w.b, ...ring[6], ...ring[0]),
    side = new Wall(w.b, ...ring[5], ...ring[6])
  const spans: Passage[] = [
    [8.84, 10.17, 0.38],
    [14.4, 15.75, 0.47],
    [25.76, 27.28, 0.39],
    [29.91, 31.24, 0.32],
  ]
  const lower: Point[] = [ring[0]]
  for (const [l, r, d] of spans) {
    lower.push(point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0))
    if (l < 20) w.face('flat', cream, l, 7.96, r - l, 0.57, 0.014)
    w.ledge(bronze, (l + r) / 2, 8.48, r - l, 0.06, d, -d / 2)
  }
  lower.push(
    ...ring.slice(1),
    point(chamfer, 0.24, 0),
    point(chamfer, 0.24, -0.2),
    point(chamfer, 1.54, -0.2),
    point(chamfer, 1.54, 0),
  )
  shell(w.b, parts, lower, base, 8.48, cream)
  shell(w.b, parts, ring, 8.48, 12.86, cream)
  shell(w.b, parts, [ring[0], [648.75, -310.55], [648.75, -336.38], ring[5], ring[6]], 12.86, 13.39, cream)
  for (const a of [w, chamfer, side]) {
    cornice(a, 9.14, cream, 0.18, 0.3)
    crown({ ...s, top: 12.86 }, a, 14.16, cream, a !== side)
  }
  if (!s.near) return
  const redDoor = (a: Wall) => {
    const y = grade(a)
    a.face('flat', red, 0, y - 0.36, a.len, 2.93, 0.05)
    light(a, a.len / 2, y + 0.81, a.len - 0.25, 1.44, 1, red, 0)
    a.ledge(stone, a.len - 0.19, y + 1.12, 0.055, 0.24, 0.066, 0.13)
    a.ledge(bronze, a.len / 2, y + 2.95, 0.19, 0.37, 0.28, 0.18)
    a.ledge(0xffcd79, a.len / 2, y + 2.92, 0.13, 0.22, 0.12, 0.3)
  }
  redDoor(panel(chamfer, 0.24, 1.54, -0.2))
  upper(chamfer, chamfer.len / 2, 9.72, 1.02, 2.75, green, true)
  text({ ...s, w: chamfer }, 8, 0.88, 7.61, 0.46, 0.17, 0.08, bronze)
  for (const [i, [l, r, d]] of spans.entries()) {
    const a = panel(w, l, r, -d)
    if (!i) redDoor(a)
    else doors(a, 8.41, green)
  }
  for (const [start, end, count] of [
    [0, 12.17, 7],
    [12.17, 21.85, 5],
    [21.85, 29.72, 3],
    [29.72, 37.56, 3],
  ]) {
    const pitch = (end - start) / count
    for (let j = 0; j < count; j++) {
      const u = start + (j + 0.5) * pitch
      upper(w, u, 9.72, 1.04, 2.72, green, true)
      if (count === 3) continue
      const trim = start ? green : 0x2e2d2c
      fan(w, u, 7.94, pitch - 0.06, 0.52, cream, trim)
      if (spans.every(([l, r]) => u < l || u > r))
        display(w, u - pitch / 2 + 0.055, u + pitch / 2 - 0.055, 5.23, 7.95, 1, trim)
      w.ledge(trim, u - pitch / 2 + 0.055, 6.25, 0.1, 3.62, 0.16, 0.07)
    }
  }
  for (const u of [12.17, 29.72]) w.ledge(cream, u, 9.43, 0.105, 9.06, 0.14, 0.124)
  for (const [l, r, n] of [
    [21.91, 25.68, 2],
    [27.38, 29.59, 1],
    [31.34, 37.46, 3],
  ])
    display(w, l, r, 5.06, 8.44, n, green)
  w.ledge(green, 25.7, 8.59, 7.92, 0.1, 1.07, 0.52)
  text(s, 5, 26.5, 7.8, 1.18, 0.28, 0.11, ivory)
  for (let i = 0; i < 8; i++) {
    const x = side.len - 1.35 - i * 2.45
    upper(side, x, 9.71, 1.03, 2.71, green, true)
    if (i !== 4) display(side, x - 0.75, x + 0.75, 5.38, 8.24, 2, 0x512e27)
  }
  side.ledge(red, side.len - 0.39, 6.32, 0.53, 0.73, 0.19, 0.1)
}
// Street photographs from both mouths show daylight through the diagonal
// passage. Retain two separate shells at grade and bridge them overhead.
function tower(s: Front) {
  const { w, parts, base, ring } = s,
    b = w.b
  const gap = new Wall(b, ...ring[1], ...ring[2]),
    garage = new Wall(b, ...ring[2], ...ring[3])
  const corner: Point[] = [
    [684.41, -310.34],
    [704.84, -310.34],
    [704.84, -330.77],
  ]
  const wing: Point[] = [
    ring[0],
    ring[1],
    ring[2],
    point(garage, 0.68, 0),
    point(garage, 0.68, -0.93),
    point(garage, 7.08, -0.93),
    point(garage, 7.08, 0),
    ...ring.slice(3),
  ]
  shell(b, parts, wing, base, 8.22, brick)
  shell(b, parts, ring, 8.22, 13.34, brick)
  shell(b, parts, corner, base, 13.34, brick)
  const middle: Point[] = [
    [664.85, -317.9],
    [675.39, -317.9],
    [681.38, -310.34],
    corner[1],
    [704.84, -332.1],
    [698.19, -338.94],
    [698.19, -350.91],
    [664.85, -350.91],
  ]
  const towerTop: Point[] = [
    [664.85, -330.76],
    [681.38, -310.34],
    corner[1],
    [704.84, -332.1],
    [685.65, -350.91],
    [664.85, -350.91],
  ]
  shell(b, parts, middle, 13.34, 25.85, brick)
  shell(b, parts, towerTop, 25.85, s.top, brick)
  shell(
    b,
    parts,
    [
      [669.65, -332.32],
      [685.9, -314.18],
      [700.23, -314.18],
      [700.23, -331.93],
      [684, -346.7],
      [669.65, -346.7],
    ],
    s.top,
    41.17,
    0x886257,
  )
  const roofSides = [new Wall(b, ...towerTop[1], ...towerTop[2]), new Wall(b, ...towerTop[2], ...towerTop[3])]
  for (const a of roofSides) crown(s, a, 37.52, brick)
  if (!s.near) return
  const glass = 0x45625c,
    deep = 0x5a322c
  for (const a of [w, garage]) {
    for (let i = 0; i < 4; i++) {
      const u = (a === w ? 2.91 : 1.48) + 2.37 * i
      light(a, u, 9.41, 1.45, 2.57, 1, deep, 0)
      if (a === w) light(a, u, 5.03, 1.49, 2.78, 1, deep, 0)
    }
  }
  // The open span under the glass block connects the two entrances.
  // Use the underside of the upper footprint for the ceiling.
  const overhead = (i: number) => [middle[i][0], 13.33, middle[i][1]] as [number, number, number]
  b.quad('flat', 0x52342e, overhead(1), overhead(5), overhead(4), overhead(2))
  const shutter = panel(garage, 0.68, 7.08, -0.93)
  opening(shutter, 8.22, deep)
  shutter.face('flat', 0x502d27, 0, 4.42, shutter.len, 3.8, 0.066)
  for (let j = 0; j < 7; j++) shutter.face('flat', 0x392625, 0, 4.92 + j * 0.47, shutter.len, 0.024, 0.073)
  garage.ledge(deep, 3.88, 8.19, 6.4, 0.06, 0.93, -0.46)
  const inner = new Wall(b, ...corner[2], ...corner[0])
  for (const a of [gap, inner]) {
    for (let i = 0; i < 5; i++) light(a, a.len / 2 + (i - 2) * 2.95, 5.04, 2.81, 3.43, 2, deep, 0)
    for (let u = 3.45; u < a.len - 2.1; u += 2.42) light(a, u, 9.35, 1.53, 2.67, 1, deep, 0)
  }
  for (const [j, a] of [new Wall(b, ...corner[0], ...corner[1]), new Wall(b, ...corner[1], ...corner[2])].entries()) {
    const stride = a.len / 4
    for (let n = 0; n < 4; n++) {
      const edge = stride * n,
        x = edge + stride * 0.5
      a.face('flat', 0x4a2721, edge + 0.24, 4.5, stride - 0.48, 8.02, 0.02)
      const l = j ? edge + 1.22 : edge + 0.4,
        r = j ? edge + stride - 0.4 : edge + stride - 1.22
      for (const y of [5.06, 9.39]) {
        a.face('glass', 0x9fcbb9, l, y, r - l, 3.02, 0.075, cell(16 + ((n + j * 3) % 9)))
        a.ledge(0x354944, x, y + 1.51, 0.038, 3.04, 0.09, 0.082)
        a.ledge(bronze, (l + r) / 2, y, r - l, 0.086, 0.147, 0.075)
      }
      a.face('flat', 0x775248, l, 8.12, r - l, 1.23, 0.07)
      a.ledge(brick, edge + 0.1, 8.9, 0.38, 8.91, 0.38, 0.17)
      a.ledge(deep, x, 4.77, stride - 0.36, 0.44, 0.46, 0.23)
      if (n === (j ? 0 : 3)) {
        text({ ...s, w: a }, 6, (l + r) / 2, 8.77, 0.82, 0.23, 0.12, stone)
        text({ ...s, w: a }, 7, (l + r) / 2, 8.47, 1.86, 0.22, 0.12, stone)
      }
    }
    a.ledge(brick, a.len - 0.11, 8.9, 0.4, 8.91, 0.38, 0.17)
  }
  for (const a of roofSides) {
    const count = Math.round(a.len / 2.54)
    for (let n = 0; n < count; n++) {
      const u = (a.len * (n + 0.5)) / count
      for (let i = 0; i < 6; i++) light(a, u, 13.8 + 3.79 * i, 1.6, 2.39, 1, deep, 0)
    }
  }
  for (const [k, l] of [
    [0, 1],
    [3, 4],
  ]) {
    // Only the short diagonal spans the lower glass wall. The roof
    // breaks again on the upper stories, farther behind the arcade.
    const a = k === 0 ? new Wall(b, ...middle[1], ...middle[2]) : new Wall(b, ...middle[4], ...middle[5])
    const upperFace = new Wall(b, ...towerTop[k], ...towerTop[l])
    a.face('flat', glass, 0.2, 13.45, a.len - 0.4, 10.39, 0.045)
    for (let x = 0.35; x < a.len; x += 0.61) a.face('flat', bronze, x, 13.45, 0.048, 10.39, 0.083)
    for (let y = 13.6; y < 23.8; y += 0.65) a.face('flat', bronze, 0.2, y, a.len - 0.4, 0.055, 0.084)
    for (let u = 1.47; u < upperFace.len - 1; u += 2.6)
      for (let i = 0; i < 3; i++) light(upperFace, u, 25.92 + 3.46 * i, 1.58, 2.36, 1, deep, 0)
  }
}
