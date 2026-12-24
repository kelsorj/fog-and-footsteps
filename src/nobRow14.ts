// East side of Sansome at Jackson and the return to Battery. Ground walls,
// setback floors and decks follow the 2023 returns, including the passage
// between 710 and 712 and the deep setback over the white escape.
import { type Access, portalSteps } from './portalSteps'
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { light, escapeFlight } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x2e2826,
  bronze = 0x453937,
  brick = 0x974f3c,
  stone = 0xd8c9b3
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

type Site = [first: number, count: number, top: number, detail: (s: Front) => void, ring: Point[]]

const sites: Record<string, Site> = {
  '0012380': [
    752.41,
    4,
    15.83,
    harvest,
    [
      [725.75, -465.65],
      [725.75, -452.88],
      [752.96, -452.88],
      [752.96, -466.01],
    ],
  ],
  '0010158': [
    762.58,
    8,
    19.17,
    portico,
    [
      [725.75, -449.78],
      [725.75, -437.03],
      [762.58, -437.03],
      [762.58, -448.96],
      [751.31, -448.96],
      [751.31, -450.58],
      [739.86, -450.58],
      [739.86, -449.78],
    ],
  ],
  '0013609': [
    766.77,
    4,
    17.25,
    black,
    [
      [725.75, -437.03],
      [725.75, -430.22],
      [766.77, -430.22],
      [766.77, -437.03],
    ],
  ],
  '0015068': [
    766.77,
    4,
    17.98,
    silver,
    [
      [725.75, -430.22],
      [725.75, -423.63],
      [737.59, -424.02],
      [746.24, -423.98],
      [766.77, -423.63],
      [766.77, -430.22],
    ],
  ],
  // Keep the original inside edges at the rooftop structure 0167132.
  '0008733': [
    725.72,
    13,
    22.03,
    jackson,
    [
      [725.75, -423.63],
      [725.75, -409.25],
      [758.78, -409.25],
      [758.78, -423.77],
      [746.24, -423.98],
      [746.15, -421.42],
      [737.62, -421.9],
      [737.59, -424.02],
    ],
  ],
  '0121401': [
    766.85,
    6,
    15.16,
    extension,
    [
      [758.78, -409.25],
      [767.28, -409.25],
      [766.81, -423.63],
      [758.78, -423.77],
    ],
  ],
  '0003307': [
    766.73,
    12,
    28,
    gray,
    [
      [767.28, -409.25],
      [809.55, -409.25],
      [809.55, -430.78],
      [793.52, -430.78],
      [793.56, -428.81],
      [788.67, -428.77],
      [788.69, -430.78],
      [767.7, -430.78],
      [767.73, -424.8],
      [766.81, -424.78],
      [766.81, -423.63],
    ],
  ],
  '0001754': [
    809.3,
    8,
    28.62,
    palms,
    [
      [809.55, -430.78],
      [809.55, -465.65],
      [752.96, -466.01],
      [752.96, -454.2],
      [778.06, -454.19],
      [778.04, -443.14],
      [767.55, -443.12],
      [767.7, -430.78],
    ],
  ],
}
export function nobRow14Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow14(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow14Site(lot.id)) return

  const [first, count, top, detail, ring] = sites[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== first) return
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
    const face = i ? new Wall(w.b, ...p, ...ring[(i + 1) % ring.length]) : w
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

const lines = ['712', 'HARMLESS HARVEST', '710', 'SANSOME', '350', '330', '615', 'N']
function text(s: Front, index: number, u: number, yWorld: number, width: number, h: number, out: number, c = 0xffffff) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'sansome-jackson-signs',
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
// Upper volumes are set back, leaving the lower deck usable for the
// height query. Keep the original rear edge of each volume.
function setback(s: Front, x: number, y: number, c: number) {
  const ring: Point[] = [[x, s.ring[0][1]], [x, s.ring[1][1]], ...s.ring.slice(2)]
  shell(s.w.b, s.parts, ring, y, s.top, c)
  return new Wall(s.w.b, ...ring[0], ...ring[1])
}
function arch(w: Wall, u: number, y: number, span: number, c: number) {
  fan(w, u, y, span, span / 2, c, 0x243139)
  w.ledge(iron, u, y + span / 4, 0.085, span / 2, 0.065, 0.102)
  w.ledge(iron, u, y, span, 0.135, 0.16, 0.085)
}
function harvest(s: Front) {
  const { w, near } = s,
    cream = 0xe6d7b9,
    trim = 0x9f8a74
  const [entry, service] = rooms(s, 9.22, cream, cream, [
    [1.35, 3.85, 0.35],
    [10.36, 11.88, 0.25],
  ])
  crown(s, w, 17.36, cream, true)
  cornice(w, 16.87, bronze, 0.16, 0.44)
  if (!near) return
  doors(entry, 9.22, iron, 2)
  opening(service, 9.22)
  service.face('flat', iron, 0, 5.52, service.len, 3.54, 0.045)
  service.ledge(stone, 0.23, 6.98, 0.165, 0.04, 0.09, 0.14)
  for (const [x, width] of [
    [2.54, 2.98],
    [6.37, 3.09],
    [10.26, 3.14],
  ]) {
    arch(w, x, 9.22, width, trim)
    for (let j = 0; j < 9; j++) {
      const a = ((j + 0.05) * Math.PI) / 9,
        b = ((j + 0.95) * Math.PI) / 9
      const at = (angle: number, d: number) =>
        w.pt(x + (width / 2 + d) * Math.cos(angle), 9.22 + (width / 2 + d) * Math.sin(angle), 0.086)
      w.b.quad('flat', trim, at(a, 0.06), at(a, 0.49), at(b, 0.49), at(b, 0.06))
    }
    for (const dx of [-0.72, 0.72]) upper(w, x + dx, 12.16, 1.23, 2.12, bronze)
  }
  for (const u of [0.67, 4.39, 8.36, 12.1]) {
    w.ledge(trim, u, 7.43, 0.61, 3.68, 0.16, 0.075)
    w.ledge(trim, u, 9.22, 0.81, 0.18, 0.32, 0.14)
  }
  display(w, 4.88, 7.88, 6.78, 9.24, 2)
  display(w, 8.76, 10.31, 6.68, 9.24, 1)
  w.ledge(0xc5b295, 6.39, 11.71, 12.21, 0.73, 0.18, 0.085)
  text(s, 1, 6.39, 11.44, 5.13, 0.61, 0.181, iron)
  text({ ...s, w: entry }, 0, entry.len / 2, 8.53, 0.59, 0.42, 0.168)
}
function portico(s: Front) {
  const { w, near } = s,
    ochre = 0xd69959,
    trim = 0xab6835
  const [entry] = rooms({ ...s, top: 15.18 }, 8.71, ochre, ochre, [[5.08, 7.78, 0.55]])
  const high = setback(s, 727.15, 15.18, ochre)
  crown(s, high, 20.31, ochre)
  cornice(w, 15.21, iron, 0.35, 0.48)
  // The light canopy extends over the sidewalk but leaves the passage open.
  w.ledge(iron, -1.55, 8.72, 3.09, 0.21, 4.64, 0.43)
  if (!near) return
  for (const x of [-2.97, -0.12]) w.ledge(bronze, x, 7.12, 0.069, 3.12, 0.069, 2.71)
  doors(entry, 8.71, iron, 2)
  for (const x of [2.85, 6.43, 10.09]) {
    if (x !== 6.43) grid(w, x, grade(w, x) + 0.12, 2.66, 8.57 - grade(w, x), 3, 4, iron)
    arch(w, x, 8.71, 2.63, trim)
    for (const dx of [-1.37, 1.37]) w.ledge(trim, x + dx, 7.12, 0.09, 3.22, 0.12, 0.061)
    grid(w, x, 11.39, 2.09, 3.05, 3, 4, iron)
    grid(high, x, 15.9, 2, 2.3, 3, 3, iron)
  }
  for (const y of [10.69, 10.9, 14.73]) cornice(w, y, trim, 0.095, 0.19)
  text(s, 2, 4.63, 8.03, 0.55, 0.33, 0.12, bronze)
  text(s, 3, 4.63, 7.75, 0.78, 0.29, 0.12, bronze)
  for (const sign of [-1, 1]) {
    const u = 6.43 + sign * 0.24
    w.b.rod(stone, w.pt(u, 10.51, 0.15), w.pt(u + sign * 0.63, 12.34, 1.3), 0.045)
    for (let i = 0; i < 3; i++)
      w.b.quad(
        'flat',
        sign > 0 ? 0x244a9a : [0x27468a, ivory, 0xaf3d38][i],
        w.pt(u + sign * 0.63, 12.34 - i * 0.38, 1.3),
        w.pt(u + sign * 0.63, 11.96 - i * 0.38, 1.3),
        w.pt(u + sign * 1.1, 11.79 - i * 0.38, 1.62),
        w.pt(u + sign * 1.1, 12.17 - i * 0.38, 1.62),
      )
  }
}
function masonry(w: Wall, base: number, top: number, c: number, l = 0, r = w.len) {
  w.face('brick', c, l, base, r - l, top - base, 0.014, [0, 0, (r - l) / 1.43, (top - base) / 1.43])
}
function black(s: Front) {
  const { w } = s
  const [entry] = rooms(s, 9.11, brick, brick, [[3.47, 5.56, 0.35]])
  crown(s, w, 18.15, brick)
  if (!s.near) return
  masonry(w, 9.11, 18.1, 0xffd8c5)
  masonry(w, 4.7, 9.11, 0xffd8c5, 0, 3.47)
  masonry(w, 4.7, 9.11, 0xffd8c5, 5.56)
  doors(entry, 9.1, iron, 2)
  display(w, 0.89, 3.09, 5.33, 9.11, 2)
  w.ledge(iron, 3.24, 9.22, 5.93, 0.16, 0.51, 0.23)
  for (const y of [10.42, 14.21])
    for (const u of [1.35, 3.38, 5.39]) {
      upper(w, u, y, 1.11, 2.17, iron, true)
      w.ledge(iron, u, y + 1.1, 0.04, 2.17, 0.06, 0.12)
    }
  escapeFlight(w, 3.39, 3.05, 10.2, 3.79, 1, iron)
  escapeFlight(w, 3.39, 3.05, 13.99, 0, -1, iron)
}
function silver(s: Front) {
  const { w, near } = s
  const [entry] = rooms({ ...s, top: 14.38 }, 9.04, brick, brick, [[2.48, 3.83, 1.17]])
  const high = setback(s, 728.18, 14.38, brick)
  crown(s, high, 18.68, brick)
  const y = grade(w, 3.15) + 0.37
  portalSteps(entry, y, 1.17, near, s.access, [], 0xbbae9e)
  if (!near) return
  masonry(w, 9.04, 14.32, 0xffd8c1)
  masonry(w, 4.26, 9.04, 0xffd8c1, 0, 2.48)
  masonry(w, 4.26, 9.04, 0xffd8c1, 3.83)
  opening(entry, 9.02)
  light(entry, 0.68, y + 0.12, 1.18, 2.42, 1, bronze, 0)
  for (let x = 0.08; x < 1.3; x += 0.13) entry.ledge(bronze, x, 8.52, 0.039, 0.96, 0.058, 0.13)
  for (const u of [1.18, 5.24]) {
    light(w, u, 5.89, 1.39, 3.02, 3, stone, 0.63)
    w.ledge(stone, u, 8.64, 1.39, 0.042, 0.08, 0.1)
    w.ledge(0xbe873d, u, 6.04, 1.21, 0.18, 0.06, 0.12)
  }
  for (const u of [1.32, 3.28, 5.24]) {
    grid(w, u, 10.64, 1.37, 2.41, 3, 4, ivory)
    grid(high, u, 15, 1.37, 2.4, 3, 4, ivory)
  }
  escapeFlight(w, 3.34, 5.44, 10.15, 4.23, 1, ivory)
  escapeFlight(w, 3.34, 5.44, 14.38, 0, 1, ivory)
}
const tan = 0xcb875e
function storefront(w: Wall, x: number, width: number, shade = true) {
  const sill = grade(w, x) + 0.06
  light(w, x, sill, width, 7.91 - sill, 1, iron, 0.76)
  w.face('flat', 0xadb8b6, x - width / 2 + 0.074, sill + 0.07, width - 0.148, (7.91 - sill) * 0.76 - 0.11, 0.079)
  if (!shade) return
  const a = x - width / 2,
    b = x + width / 2
  w.b.quad('flat', iron, w.pt(a, 7.72, 0.79), w.pt(b, 7.72, 0.79), w.pt(b, 8.69, 0.06), w.pt(a, 8.69, 0.06))
  for (const u of [a, b]) w.b.triangle('flat', iron, w.pt(u, 7.72, 0.79), w.pt(u, 8.69, 0.06), w.pt(u, 7.72, 0.06))
  w.ledge(iron, x, 7.67, width, 0.11, 0.08, 0.77)
}
function jackson(s: Front) {
  const { w, ring, near, parts } = s,
    j = wSide(s)
  // The two pairs of balconies are cut into the upper shell above the
  // storefront. Only their slim rails project beyond the Jackson wall.
  const balconies = [11.48, 15.29, 21.41, 25.22]
  const [side, entry, shutter] = rooms(
    { ...s, top: 9.15 },
    8.21,
    tan,
    tan,
    [[0.72, 2.51, 0.51]],
    [
      [20.53, 23.33, 1.04],
      [28.82, 31.8, 0.42],
    ],
  )
  const upperRing = ring.slice(0, 2)
  for (const u of balconies)
    upperRing.push(point(j, u - 1.61, 0), point(j, u - 1.61, -1.43), point(j, u + 1.61, -1.43), point(j, u + 1.61, 0))
  upperRing.push(...ring.slice(2))
  shell(w.b, parts, upperRing, 9.15, 21.29, tan)
  shell(w.b, parts, ring, 21.29, s.top, tan)
  crown(s, w, 22.72, tan)
  cornice(j, s.top, tan)
  // Glazed corner projects only above the shop.
  w.ledge(iron, 12.6, 14.88, 4.94, 12.22, 0.82, 0.34)
  j.ledge(iron, 2.14, 14.88, 5.78, 12.22, 0.79, 0.32)
  if (!near) return
  opening(side, 8.14)
  side.face('flat', 0x8a765a, 0.08, 4.39, side.len - 0.16, 3.43, 0.05)
  for (let i = 0; i < 6; i++) side.ledge(bronze, 0.91, 7.6 + i * 0.07, 0.83, 0.04, 0.056, 0.102)
  for (const u of [4.81, 7.14]) storefront(w, u, 1.61)
  storefront(w, 12.47, 2.98, false)
  for (const u of [6.87, 10.82, 14.77]) storefront(j, u, 3.5)
  j.ledge(iron, 23.04, 8.35, 7.61, 0.53, 1.24, 0.58)
  text({ ...s, w: j }, 4, 23.04, 8.14, 1.21, 0.47, 1.224)
  for (const [l, r] of [
    [19.64, 20.53],
    [23.33, 27.22],
  ])
    j.face('flat', stone, l, 3.51, r - l, 4.59, 0.026)
  opening(entry, 8.12)
  light(entry, 0.48, 4.42, 0.81, 3.49, 1, 0x966544, 0)
  for (let i = 0; i < 16; i++) entry.ledge(bronze, 1.02 + i * 0.106, 6.17, 0.041, 3.62, 0.042, 0.117)
  opening(shutter, 8.18)
  for (let i = 0; i < 24; i++) shutter.face('flat', 0x272324, 0, 4.01 + i * 0.172, shutter.len, 0.163, 0.051)
  for (const u of balconies) {
    const rail = panel(j, u - 1.6, u + 1.6, -1.43)
    for (const [base, height] of [
      [9.15, 1.48],
      [10.63, 3.77],
      [15.05, 2.02],
      [17.07, 3.97],
    ]) {
      light(rail, 1.6, base + 0.16, 2.88, height - 0.23, 2, iron, 0)
      j.ledge(bronze, u, base, 3.24, 0.14, 1.61, -0.66)
    }
    for (const y of [10.63, 17.07]) {
      for (let i = 0; i < 7; i++) j.ledge(iron, u, y + 0.16 + i * 0.148, 3.19, 0.044, 0.044, 0.172)
      for (const dx of [-1.52, 0, 1.52]) j.ledge(iron, u + dx, y + 0.52, 0.048, 1.15, 0.066, 0.175)
    }
  }
  for (const y of [9.35, 15.71]) {
    grid(w, 3.25, y + 1.01, 2.61, 1.76, 2, 1, iron)
    grid(w, 6.72, y, 0.88, 5.15, 1, 2, iron)
    if (y < 10) grid(j, 29.36, y + 1.11, 2.94, 1.61, 2, 1, iron)
    for (const [f, u] of [
      [w, 12.59],
      [j, 2.12],
    ] as const) {
      const bay = panel(f, u - 2.46, u + 2.46, f === w ? 0.753 : 0.718)
      grid(bay, 2.46, y, 4.92, 5.18, 3, 2, iron)
    }
    for (const u of [7.56, 28.94]) if (u === 7.56 || y > 10) grid(j, u, y, 3.18, 5.22, 2, 2, iron)
  }
}
// One low door at the change of roof height. Its parcel attribution is
// unclear. Leave the remainder of the wall blank below the high light.
function extension(s: Front) {
  const { w } = s
  const [entry] = rooms(s, 7.45, tan, tan, [[0.05, 1.11, 0.32]])
  if (!s.near) return
  opening(entry, 7.44)
  light(w, 5.82, 10.03, 2.67, 1.49, 3, iron, 0)
  w.face('flat', stone, 1.13, 3.66, 7.37, 1.48, 0.03)
  for (let i = 0; i < 4; i++) w.ledge(bronze, 5.13, 5.65 + i * 0.073, 0.43, 0.054, 0.06, 0.052)
}
function canopy(s: Front, u: number, index: number) {
  const w = s.w
  w.ledge(bronze, u, 7.14, 4.13, 0.19, 2.26, 1.09)
  w.ledge(0xe4dfd4, u, 7.05, 4.17, 0.4, 0.12, 2.2)
  for (const dx of [-1.93, 1.93]) w.ledge(stone, u + dx, 5.49, 0.089, 3.23, 0.09, 2.18)
  text(s, index, u, 6.88, 0.8, 0.35, 2.269, iron)
}
function gray(s: Front) {
  const { w } = s,
    b = wSide(s),
    paint = 0xb9b9b6,
    pier = 0xa7a7a7
  const [main, store, side, shop, hall] = rooms(
    s,
    9.26,
    paint,
    pier,
    [
      [0.63, 4.12, 0.39],
      [7.44, 8.88, 0.28],
      [14, 15.1, 0.23],
    ],
    [
      [12.59, 14.48, 0.24],
      [16.73, 20.48, 0.42],
    ],
  )
  for (const f of [w, b]) {
    crown(s, f, 29.03, paint)
    cornice(f, 28.87, paint, 0.24, 0.69)
    for (const y of [9.28, 9.61, 12.73, 12.94]) cornice(f, y, pier, 0.17, 0.39)
  }
  if (!s.near) return
  doors(main, 9.26, iron, 2)
  doors(store, 9.26, iron)
  doors(side, 9.26, ivory)
  doors(shop, 9.26, iron, 2)
  doors(hall, 9.26, iron, 2)
  canopy(s, 2.34, 5)
  canopy({ ...s, w: b }, 18.62, 6)
  for (const f of [w, b]) {
    const across = f === w ? 8 : 4
    for (let i = 0; i < across; i++) {
      const u = ((i + 0.5) * f.len) / across,
        span = f.len / across - 1.17
      for (let k = 0; k < 5; k++) {
        const y = 9.88 + 3.55 * k,
          projected =
            f === w ? (i === 7 && k === 1) || (i === 6 && k === 4) : (i === 0 && k === 4) || (i === 1 && k === 2)
        const wall = projected ? panel(f, u - span / 2, u + span / 2, 0.84) : f
        if (projected) {
          f.ledge(paint, u, y + 1.05, span + 0.24, 3.16, 0.86, 0.42)
          f.ledge(iron, u, y + 2.69, span + 0.44, 0.1, 1.04, 0.48)
        }
        light(wall, projected ? span / 2 : u, y, span, 2.58, 4, 0xd1c8b8, 0.36)
      }
      const x = (i * f.len) / across
      for (let h = 4.3; h < 12.76; h += 0.42)
        f.face('flat', 0x585653, i ? x - 0.47 : 0, h, i ? 0.94 : 0.47, 0.029, 0.018)
      if (i) f.ledge(iron, x, 6.65, 0.34, 0.74, 0.145, 0.094)
      if ((f === b && i > 1) || (f === w && i < 3)) continue
      light(f, u, 4.32, span, 4.84, 3, ivory, 0.63)
      if (f === w && i >= 4) f.face('flat', 0xc0c5b9, u - span / 2 + 0.08, 4.4, span - 0.16, 2.88, 0.076)
    }
  }
  display(b, 11.02, 12.53, 4.36, 9.14, 1, ivory)
  for (const [l, r] of [
    [5.87, 7.4],
    [9.02, 9.97],
    [11.16, 13.95],
  ])
    display(w, l, r, 4.36, 9.13, l > 10 ? 3 : 1, ivory)
  for (const x of [5.84, 7.41, 9.99]) w.ledge(0xffcd35, x, 6.82, 0.095, 4.63, 0.13, 0.083)
  const sign = panel(w, 9.95, 10.04, 0)
  sign.ledge(0xfbd330, 0.045, 8.05, 0.11, 1.43, 1.11, 0.61)
  for (const blade of [
    new Wall(w.b, ...point(w, 9.95, 0.07), ...point(w, 9.95, 1.14)),
    new Wall(w.b, ...point(w, 10.04, 1.14), ...point(w, 10.04, 0.07)),
  ])
    text({ ...s, w: blade }, 7, 0.54, 7.5, 0.85, 1.1, 0.027, iron)
  for (const u of [13.19, 18.48]) {
    w.ledge(pier, u, 7.37, 4.14, 0.18, 0.52, 0.24)
    for (let k = 0; k < 13; k++) w.ledge(0xc2bdb3, u - 1.92 + 0.32 * k, 8.31, 0.071, 1.7, 0.3, 0.22)
  }
}
// The Battery entrance is obscured. Keep the glazed units and the dark
// central reveal without inserting a conjectural door or palm collision.
function palms(s: Front) {
  const { w, near, parts } = s,
    c = 0x67443e
  const [reveal] = rooms(s, 9.21, c, c, [[15.41, 19.31, 0.53]])
  shell(
    w.b,
    parts,
    [
      [800.79, -462.84],
      [800.79, -457.41],
      [808.29, -457.41],
      [808.29, -462.84],
    ],
    s.top,
    33.34,
    c,
  )
  crown(s, w, 29.52, c)
  if (!near) return
  opening(reveal, 9.19)
  masonry(w, 9.21, s.top, 0xaa9591)
  for (const [u, n] of [
    [2.72, 2],
    [8.45, 3],
    [14.35, 3],
    [20.43, 3],
    [26.36, 3],
    [32.08, 2],
  ]) {
    for (let i = 0; i < n; i++) {
      const x = u + (i - (n - 1) * 0.5) * 1.44
      for (let j = 0; j < 5; j++) {
        const y = 10.11 + j * 3.73
        light(w, x, y, 1.13, 2.11, 1, iron, 0.62)
        if (j === 0 || j === 4) fan(w, x, y + 2.11, 1.06, 0.49, iron, 0x304354)
      }
    }
    const l = u - 2.16,
      r = u + 2.16
    if (r < 15.41 || l > 19.31) grid(w, u, 4.61, 4.36, 4.57, 4, 3, iron)
    else if (u < 17) grid(w, 13.66, 4.61, 3.21, 4.57, 3, 3, iron)
    else grid(w, 20.96, 4.61, 3.06, 4.57, 3, 3, iron)
  }
  for (let k = 0; k < 5; k++) escapeFlight(w, 17.39, 4.98, 9.76 + k * 3.73, k === 4 ? 0 : 3.73, k % 2 ? 1 : -1, iron)
}
