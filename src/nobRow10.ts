// Jackson Square between Montgomery and Balance. USGS 2023 wall returns
// place the south face at -409.25 and the Gold face near -427.85. The
// parcel rings alone put the shops a metre behind the doors in street views.
import { type Access, portalSteps } from './portalSteps'
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x2e2826,
  bronze = 0x453937,
  brick = 0xa45841,
  stone = 0xd9c5ae
type Front = {
  w: Wall
  ring: Point[]
  base: number
  top: number
  access?: Access
  near: boolean
  parts: Part[]
  owned: MeshLambertMaterial[]
}

type Site = [first: number, left: number, right: number, top: number, detail: (s: Front) => void]
const sites: Record<string, Site> = {
  '0012020': [597.02, 578.95, 597.02, 15.27, montgomery],
  '0091416': [603.89, 597.02, 603.88, 15.47, outfitter],
  '0058578': [611.83, 603.88, 611.46, 13.67, number472],
  '0043550': [620.57, 611.46, 620.62, 16.97, twinDoors],
  '0015678': [635.08, 620.62, 635.06, 10.7, zimmermann],
  '0016793': [648.71, 635.06, 648.88, 10.69, goldwin],
  '0015667': [648.71, 648.88, 663, 14.63, balance],
}
export function nobRow10Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow10(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow10Site(lot.id)) return
  const [first, l, r, top, detail] = sites[lot.id]
  if (lot.p.length !== 4 || lot.p[0][0] !== first) return
  const ring: Point[] = [
    [l, -409.25],
    [r, -409.25],
    [r, -427.85],
    [l, -427.85],
  ]
  if (detail === montgomery) ring.unshift(ring.pop()!)
  const parts: Part[] = []
  detail({ w: new Wall(b, ...ring[0], ...ring[1]), base: lot.base - 3, top, ring, parts, owned, near, access })
  return recordProfile(lot, parts)
}
type Passage = [left: number, right: number, setback: number]
function rooms(s: Front, split: number, upper: number, lower: number, front: Passage[], side: Passage[] = []) {
  const { w, ring, parts, base, top } = s,
    outline: Point[] = []
  const openings: Wall[] = []
  ring.forEach((p, i) => {
    outline.push(p)
    if (i > 1) return
    const face = i ? wSide(s) : w
    for (const [l, r, d] of i ? side : front) {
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
function glass(w: Wall, l: number, r: number, head: number, c = bronze, n = 2, knee = 0.55) {
  const x = (l + r) / 2,
    y = grade(w, x) + knee
  light(w, x, y, r - l, head - y, n, c, 0)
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
function grid(w: Wall, u: number, y: number, span: number, height: number, n: number, m: number, c: number) {
  light(w, u, y, span, height, n, c, 0)
  for (let i = 1; i < m; i++) w.face('flat', c, u - span / 2, y + (i * height) / m - 0.022, span, 0.044, 0.094)
}
const lines = ['ZIMMERMANN', 'Goldwin', '472', 'DENTAL']
function text(s: Front, index: number, u: number, yWorld: number, width: number, h: number, out: number, c = 0xffffff) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'jackson-square-signs',
    b = s.w.b
  if (!b.materials[k]) {
    artwork(b, k, 1024, 128, (g) => {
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
    y = 1 - Math.floor(index / 2) / 2
  s.w.face(k, c, u - width / 2, yWorld, width, h, out, [x, y - 1 / 2, x + 0.5, y])
}
function montgomery(s: Front) {
  const { w, near } = s,
    j = wSide(s)
  const [north, main, corner, gate, end] = rooms(
    s,
    9.67,
    0x955642,
    brick,
    [
      [3.28, 4.86, 0.34],
      [8.32, 10.16, 0.77],
      [16.05, 17.65, 0.43],
    ],
    [
      [0.62, 2.08, 0.42],
      [16.29, 17.59, 0.38],
    ],
  )
  const centers = [1.69, 4.07, 6.45, 9.24, 12.03, 14.43, 16.85]
  // Coursed stone stops just around the corner. Keep the Jackson arches brick.
  for (const [l, r] of [
    [0, 3.28],
    [4.86, 8.32],
    [10.16, 16.05],
    [17.65, w.len],
  ]) {
    w.face('flat', stone, l, 5.1, r - l, 4.57, 0.012)
    if (near) for (let y = 5.43; y < 9.64; y += 0.35) w.face('flat', 0x948370, l, y, r - l, 0.021, 0.019)
  }
  w.face('flat', stone, 0, 9.67, w.len, 0.83, 0.012)
  j.face('flat', stone, 0, 5.19, 0.62, 5.3, 0.012)
  cornice(w, 10.49, stone, 0.25, 0.49)
  cornice(w, 11.38, stone, 0.16, 0.32)
  crown(s, w, 16.25, brick, true)
  crown(s, j, 16.25, brick)
  cornice(j, 10.49, 0x8b493a)
  if (!s.near) return
  for (const x of centers) {
    fan(w, x, 9.67, x === 9.24 ? 1.84 : 1.6, 0.245, stone)
    if (x !== 9.24 && x !== 4.07 && x !== 16.85) grid(w, x, 6.72, 1.58, 2.95, 2, 3, iron)
    light(w, x, 11.53, 1.07, 2.46, 1, iron, 0.53)
    for (const d of [-0.78, 0.78]) w.ledge(0x96503f, x + d, 13.15, 0.14, 3.62, 0.17, 0.08)
  }
  doors(north, 9.68, iron)
  doors(main, 9.68, iron, 2)
  portalSteps(main, grade(main) + 0.22, 0.8, near, s.access, [], stone)
  for (const x of [8.03, 10.45]) {
    w.ledge(stone, x, 8.05, 0.54, 4.68, 0.38, 0.18)
    w.ledge(stone, x, 10.21, 0.72, 0.24, 0.53, 0.25)
    w.face('flat', iron, x - 0.22, 7.29, 0.44, 0.169, 0.38)
  }
  for (const u of [7.24, 11.24]) w.b.rod(stone, w.pt(u, 10.59, 0.32), w.pt(9.24, 11.27, 0.32), 0.21, 'matte', 'box')
  w.b.triangle('flat', 0xb49f86, w.pt(7.24, 10.59, 0.28), w.pt(11.24, 10.59, 0.28), w.pt(9.24, 11.27, 0.28))
  for (const at of [corner, gate]) {
    opening(at, 9.67)
    bars(at, at.len / 2, 5.44, at.len - 0.16, 4.2, iron)
  }
  doors(end, 9.67, iron)
  for (const x of [1.35, 3.23, 5.34, 7.91, 10.55, 12.89, 15.01, 16.94]) {
    const blind = x === 3.23 || x === 7.91 || x === 12.89
    fan(j, x, 9.67, 1.57, 0.27, 0x914b36, blind ? brick : iron)
    if (x !== 1.35 && x !== 16.94) {
      if (!blind) grid(j, x, 6.33, 1.59, 3.34, 2, 3, iron)
      j.ledge(stone, x, 6.21, 1.74, 0.16, 0.19, 0.065)
    }
  }
  j.face('flat', 0x443733, 9.76, 5.03, 1.58, 1.28, 0.047)
  for (const x of [1.35, 5.34, 10.55, 15.01, 16.94]) light(j, x, 11.53, 1.09, 2.46, 1, iron, 0.52)
  for (const blade of [panel(j, -1.03, -0.08, 0.03), panel(w, w.len + 0.08, w.len + 1.03, 0.03)]) {
    blade.ledge(0x355565, 0.475, 9.09, 0.95, 1.42, 0.07, 0)
    for (const y of [8.34, 9.84]) blade.ledge(iron, 0.475, y, 1.12, 0.049, 0.066, 0.01)
    text({ ...s, w: blade }, 3, 0.475, 8.51, 0.76, 0.17, 0.05)
  }
}
function outfitter(s: Front) {
  const { w } = s,
    c = 0xe0d8b6
  const [shop, side] = rooms(s, 9.09, c, 0x8f8c81, [
    [3.6, 4.77, 0.17],
    [5.44, 6.47, 0.4],
  ])

  crown(s, w, 16.2, ivory, true)
  cornice(w, 9.15, ivory)
  if (!s.near) return
  for (let y = 9.28; y < s.top; y += 0.215) w.face('flat', 0xbaa987, 0, y, w.len, 0.014, 0.018)
  for (const x of [1.49, 5.38]) for (const y of [9.75, 12.74]) grid(w, x, y, 2.01, 1.97, 2, 2, ivory)
  doors(shop, 8.46, ivory)
  doors(side, 8.54, iron)
  grid(w, 1.95, 5.56, 3.18, 2.94, 3, 2, ivory)
  glass(w, 4.81, 5.21, 8.5, ivory, 1, 0.28)
  w.ledge(ivory, 2.76, 8.48, 4.94, 0.31, 0.39, 0.153)
  w.ledge(0xad3226, 2.76, 8.88, 1.95, 0.28, 0.12, 0.08)
}
function number472(s: Front) {
  const { w } = s
  const [door] = rooms(s, 9.01, 0xb56246, 0xb56246, [[0.79, 2.21, 0.4]])

  crown(s, w, 14.08, brick)
  cornice(w, 9.58, brick)
  if (!s.near) return
  for (const u of [1.5, 3.81, 6.21]) {
    light(w, u, 10.28, 1.09, 2.5, 2, ivory, 0.57)
    w.ledge(0x76402e, u, 12.82, 1.32, 0.15, 0.2, 0.084)
  }
  for (const u of [3.81, 6.21]) {
    grid(w, u, 5.97, 1.59, 3.05, 4, 6, iron)
    for (let i = 0; i < 4; i++) w.ledge(0x706663, u, 5.47 + i * 0.107, 1.59, 0.068, 0.16, 0.076)
  }
  const y = grade(door) + 0.16
  portalSteps(door, y, 0.43, s.near, s.access, [], brick)
  opening(door, 9.02)
  door.face('flat', iron, 0, y, 1.42, 2.31, 0.031)
  for (const x of [0.19, 0.8])
    for (let i = 0; i < 3; i++) door.face('flat', 0xb1916a, x, y + 0.13 + i * 0.74, 0.41, 0.565, 0.056)
  grid(door, 0.71, y + 2.35, 1.34, 9 - y - 2.35, 2, 1, iron)
  door.face('flat', ivory, 0.86, y + 1.73, 0.31, 0.143, 0.064)
  text({ ...s, w: door }, 2, 1.02, y + 1.745, 0.19, 0.103, 0.071, iron)
}
function twinDoors(s: Front) {
  const { w } = s,
    c = 0xae6045
  const entries = rooms(s, 9.19, c, c, [
    [0.85, 2.06, 0.62],
    [7.06, 8.36, 0.72],
  ])

  crown(s, w, 17.82, c, true)
  if (!s.near) return
  for (const y of [10.38, 13.75]) {
    cornice(w, y - 0.19, brick, 0.115, 0.19)
    for (const x of [1.53, 3.39, 5.77, 7.65]) {
      light(w, x, y, 1.07, 2.18, 2, ivory, 0.56)
      fan(w, x, y + 2.18, 1.14, 0.15, brick, stone)
    }
  }
  for (const x of [3.39, 5.77]) {
    grid(w, x, 5.94, 1.75, 3.12, 3, 5, ivory)
    bars(w, x, 5.4, 1.38, 0.32, brick)
  }
  for (const [i, entry] of entries.entries()) {
    const y = grade(entry) + (i ? 0.32 : 0.22)
    portalSteps(entry, y, i ? 0.83 : 0.68, s.near, s.access, [], 0xa2563f)
    opening(entry, 9.19, ivory)
    entry.face('flat', ivory, 0.04, y, entry.len - 0.08, 2.64, 0.053)
    grid(entry, entry.len / 2, y + 2.64, entry.len - 0.1, 9.19 - y - 2.64, 4, 2, ivory)
    for (const v of [y + 0.28, y + 1.38]) entry.face('flat', 0xd7c9ae, 0.2, v, entry.len - 0.4, 0.96, 0.068)
    entry.face('flat', iron, 0.36, y + 0.21, 0.49, 0.11, 0.08)
    entry.ledge(bronze, 0.17, y + 1.12, 0.045, 0.22, 0.1, 0.13)
  }
  for (const x of [1.46, 3.39, 5.77, 7.71]) {
    const width = x > 2 && x < 7 ? 2.09 : 1.69
    w.ledge(ivory, x, 9.19, width, 0.22, 0.23, 0.11)
    w.ledge(ivory, x, 9.33, width + 0.18, 0.11, 0.3, 0.14)
    for (const d of [-1, 1]) w.ledge(ivory, x + d * (width / 2 - 0.16), 7.34, 0.097, 3.62, 0.16, 0.06)
  }
}
function zimmermann(s: Front) {
  const { w } = s
  const [door] = rooms(s, 9.13, ivory, ivory, [[7.7, 9.1, 0.26]])

  crown(s, w, 11.11, ivory)
  cornice(w, 9.6, 0xe0d8ca, 0.122, 0.23)
  if (!s.near) return
  for (const x of [1.5, 3.81, 6.14]) glass(w, x - 0.74, x + 0.74, 9.09, iron, 1, 0.23)
  glass(w, 9.91, 13.51, 9.09, iron, 3, 0.44)
  doors(door, 9.09, iron)
  for (const [x, span] of [
    [1.5, 1.5],
    [3.81, 1.5],
    [6.14, 1.5],
    [8.4, 1.44],
    [11.71, 3.64],
  ]) {
    w.ledge(ivory, x, 8.96, span, 0.32, 0.085, 0.47)
    w.ledge(ivory, x, 9.14, span, 0.04, 0.52, 0.24)
    for (const d of [-1, 1])
      w.b.rod(iron, w.pt(x + (d * span) / 2, 8.73, 0), w.pt(x + (d * span) / 2, 9.12, 0.48), 0.026)
  }
  for (const x of [7.29, 9.51]) {
    w.ledge(iron, x, 8.52, 0.1, 0.53, 0.31, 0.16)
    w.ledge(iron, x, 8.08, 0.286, 0.78, 0.22, 0.23)
    w.face('flat', 0xffdda2, x - 0.101, 7.765, 0.202, 0.63, 0.348)
  }
  text(s, 0, 11.72, 9.72, 2.04, 0.28, 0.043, iron)
}
function goldwin(s: Front) {
  const { w } = s,
    c = 0xe3d7c0
  const [a, b] = rooms(s, 7.27, c, c, [
    [4.81, 5.97, 0.13],
    [8.15, 9.32, 0.13],
  ])

  crown(s, w, 11.31, c)
  cornice(w, 10.85, c, 0.096, 0.21)
  if (!s.near) return
  for (const door of [a, b]) doors(door, 7.27, iron)
  for (const x of [3.49, 10.46]) {
    const width = x < 7 ? 4.96 : 4.62
    grid(w, x, 7.28, width, 2.53, 4, 2, iron)
    w.ledge(iron, x, 7.27, width, 0.09, 0.13, 0.065)
  }
  glass(w, 1.02, 4.81, 7.27, iron, 3, 0.2)
  glass(w, 9.32, 12.78, 7.27, iron, 3, 0.2)
  text(s, 1, 4.73, 10.02, 1.54, 0.32, 0.041, iron)
  w.ledge(iron, 6.46, 7.75, 0.54, 0.78, 0.082, 0.062)
  w.ledge(iron, 8.06, 8.98, 0.094, 1.29, 0.85, 0.415)
}
function balance(s: Front) {
  const { w } = s,
    j = wSide(s),
    c = 0xa3734d
  // The unboarded 2024 view shows an inset second arch. Its back is
  // obscured. Keep the recess dark without adding an unconfirmed door.
  const [inset, middle, shop, side] = rooms(
    s,
    7.92,
    c,
    c,
    [
      [3.33, 5.22, 0.81],
      [6.12, 8.01, 0.24],
      [11.68, 13.57, 0.46],
    ],
    [[4.12, 5.54, 0.37]],
  )

  crown(s, w, 15.33, c, true)
  cornice(w, 9.9, 0x8d603e, 0.14, 0.24)
  crown(s, j, 15.33, c)
  if (!s.near) return
  for (const x of [1.52, 4.275, 7.065, 9.84, 12.625]) {
    fan(w, x, 7.92, 1.94, 0.99, 0x80553c)
    light(w, x, 10.82, 1.17, 2.39, 1, iron, 0.51)
    fan(w, x, 13.21, 1.24, 0.165, 0x845839)
    w.ledge(0x885c3f, x, 10.73, 1.35, 0.154, 0.235, 0.106)
    for (const d of [-1, 1]) w.ledge(c, x + d * 1.112, 7.94, 0.35, 0.144, 0.32, 0.104)
    if (s.near)
      for (let i = 0; i <= 14; i++) {
        const t = (Math.PI * i) / 14
        w.ledge(0xb07b51, x + 1.17 * Math.cos(t), 7.92 + 1.19 * Math.sin(t), 0.234, 0.204, 0.12, 0.034)
      }
  }
  glass(w, 0.555, 2.48, 7.91, iron, 2, 0.14)
  glass(w, 8.89, 10.79, 7.91, iron, 2, 0.14)
  for (let y = 5.24; y < 7.88; y += 0.08) w.face('flat', 0xc3bdb1, 8.97, y, 1.74, 0.052, 0.103)
  opening(inset, 7.92)
  doors(middle, 7.92, iron, 2)
  doors(shop, 7.92, iron, 2)
  for (let i = 0.17; i < w.len; i += 0.31) w.ledge(c, i, 9.71, 0.15, 0.23, 0.176, 0.088)
  for (const x of [2.1, 8.86, 16.25]) {
    for (const y of [6.41, 10.82]) {
      light(j, x, y, 1.02, 2.14, 1, iron, 0.51)
      fan(j, x, y + 2.14, 1.04, 0.14, 0x825337)
      if (y < 8) bars(j, x, y, 1, 2.14)
    }
  }
  doors(side, 7.92, iron)
  fan(j, 4.83, 7.92, 1.48, 0.64, 0x835336)
  j.ledge(iron, 4.83, 8.76, 0.23, 0.37, 0.27, 0.19)
}
