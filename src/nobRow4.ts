// Jackson north side between Taylor and Auburn, and the return along Pacific.
// The front vertices in the city outlines often follow the upper rooms.
// Use the lower wall lines and main roof planes in the 2023 USGS returns.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, archedLight, bay, ivory, panel, point, ridge, shell, type Part } from './houseDetails'
import { bars, cladding, door, entryArch, escapeFlight, light, overhead } from './clayEast'
import { stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const iron = 0x313033,
  sand = 0xe1d0af,
  slate = 0x505159,
  charcoal = 0x414146
const cocoa = 0x806352,
  timber = 0x643f32,
  corn = 0xe6dabb
type Front = {
  w: Wall
  ring: Point[]
  parts: Part[]
  base: number
  top: number
  near: boolean
  access?: Access
}
type Site = [
  count: number,
  firstX: number,
  start: number,
  end: number,
  top: number,
  left: Point,
  right: Point,
  draw: (s: Front) => void,
]

const sites: Record<string, Site> = {
  '0027084': [24, -277.55, 1, 18, 87.22, [-283.97, -432.33], [-283.97, -411.23], store],
  '0067475': [21, -270.28, 16, 17, 86.3, [-277.5, -409.96], [-270.33, -409.96], blue],
  '0042330': [23, -262.56, 12, 18, 85.34, [-270.33, -409.96], [-262.53, -409.96], cream],
  '0058134': [16, -255.41, 10, 11, 83.16, [-262.53, -409.99], [-255.41, -409.99], olive],
  '0061544': [17, -247.83, 6, 12, 81.81, [-255.41, -410.05], [-247.8, -410.05], ornate],
  '0069118': [15, -240.25, 7, 11, 80.52, [-247.8, -410.05], [-240.27, -410.05], peach],
  '0021090': [14, -228.05, 7, 8, 78.69, [-240.27, -410.08], [-232.27, -410.08], terrace],
  '0062419': [8, -228.01, 0, 1, 75.39, [-228.01, -409.91], [-221.35, -409.91], gable],

  '0012609': [27, -284.83, 0, 6, 85.37, [-283.96, -443.26], [-283.96, -434.75], longWing],
  '0027319': [15, -284.51, 0, 4, 83.35, [-283.96, -469.82], [-283.96, -460.62], pairedDoors],
  '0039663': [17, -262.97, 9, 10, 82.82, [-283.96, -477.31], [-283.96, -469.84], (s) => taylor(s, true)],
  '0037166': [16, -262.76, 10, 11, 82.14, [-283.96, -485.11], [-283.96, -477.31], (s) => taylor(s, false)],
  '0017696': [18, -259.77, 1, 13, 79.73, [-259.77, -493.85], [-283.96, -493.85], pacificCorner],

  '0059288': [15, -249.93, 0, 2, 77.88, [-249.87, -494.12], [-257.02, -494.12], brown],
  '0101361': [8, -249.64, 6, 7, 76.04, [-243.22, -493.92], [-249.87, -493.92], pale],
  '0108988': [17, -243.17, 6, 12, 73.64, [-236.48, -493.91], [-243.22, -493.91], (s) => twins(s, true)],
  '0098011': [19, -236.5, 8, 14, 72.93, [-229.58, -493.91], [-236.48, -493.91], (s) => twins(s, false)],
  '0029869': [15, -229.73, 4, 10, 73.81, [-221.55, -493.91], [-229.58, -493.91], eastCorner],
}

export function nobRow4Site(id: string) {
  return Object.hasOwn(sites, id)
}

export function nobRow4(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const { id, p } = item
  if (!nobRow4Site(id)) return
  const [count, x, start, end, top, a, c, draw] = sites[id]
  if (p.length !== count || p[0][0] !== x) return
  const ring = [a, c, ...p.slice(end + 1), ...p.slice(0, start)]
  const parts: Part[] = []
  draw({ w: new Wall(b, ...a, ...c), ring, parts, base: item.base - 3, top, near, access })
  return recordProfile(item, parts)
}

function belt(w: Wall, y: number, paint: number, h = 0.15, d = 0.21) {
  w.ledge(paint, w.len / 2, y, w.len + 0.02, h, d, d * 0.4)
}

function body(s: Front, paint: number, lower = paint, split = 0, trim = paint) {
  const { w, ring, parts, base, top } = s
  if (split) shell(w.b, parts, ring, base, split, lower)
  shell(w.b, parts, ring, split || base, top, paint)
  belt(w, top, trim, 0.23, 0.39)
}

function step(
  s: Front,
  paint: number,
  lower: number,
  l: number,
  r: number,
  floor: number,
  run: number,
  ceiling: number,
  leaves = 1,
  trim = ivory,
) {
  const { w, ring, parts, base, top, near, access } = s
  const depth = run + 1.1
  const cut = [ring[0], point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0), ...ring.slice(1)]
  shell(w.b, parts, cut, base, ceiling, lower)
  shell(w.b, parts, ring, ceiling, top, paint)
  belt(w, top, trim, 0.24, 0.4)
  const back = panel(w, l, r, -depth)
  stoop(back, back.len / 2, back.len, floor, run, near, access, 0x97887d)
  if (!near) return
  back.face('flat', 0x4c4037, 0, floor - 0.18, r - l, ceiling - floor + 0.18, 0.02)
  w.ledge(0x64544b, (l + r) / 2, ceiling, r - l, 0.12, depth, -depth / 2)
  for (let j = 0; j < leaves; j++)
    door(back, ((j + 0.5) * back.len) / leaves, floor, Math.min(1.34, back.len / leaves - 0.21), timber, trim)
  for (const u of [l, r]) w.ledge(trim, u, (floor + ceiling) / 2 - 0.52, 0.13, ceiling - floor + 1.04, 0.19, 0.06)
}

function sashBay(
  s: Front,
  u: number,
  span: number,
  bottom: number,
  paint: number,
  trim: number,
  levels: number[],
  depth = 0.86,
  face = 0.43,
  panes = 1,
) {
  const { w, near, parts, top } = s
  const l = u - span / 2,
    r = u + span / 2
  const faces = bay(
    w,
    [
      [l, 0],
      [u - (span * face) / 2, depth],
      [u + (span * face) / 2, depth],
      [r, 0],
    ],
    bottom,
    top,
    paint,
    parts,
  )
  if (near)
    for (const f of faces) {
      belt(f, bottom, paint, 0.19, 0.26)
      belt(f, top, trim, 0.25, 0.37)
      for (const y of levels)
        light(f, f.len / 2, y, f.len - 0.23, Math.min(2.03, top - y - 0.42), f === faces[1] ? panes : 1, trim)
    }
  return faces
}

function triple(w: Wall, x: number, y: number, span: number, trim: number, h = 1.89) {
  for (const off of [-1, 0, 1]) light(w, x + off * span * 0.37, y, span * (off ? 0.26 : 0.45), h, 1, trim)
}

function gate(w: Wall, x: number, y: number, width: number, height: number, trim: number, rise = 0.4) {
  arch(w, x, y - 0.36, width / 2, height + 0.36 - rise, rise, 0.05, trim, 0x28272a)
  bars(w, x, y - 0.33, width - 0.09, height + 0.26 - rise, iron)
  w.ledge(iron, x, y + height / 2 - 0.17, 0.084, height + 0.24, 0.14, 0.16)
}

function braces(w: Wall, y: number, paint: number) {
  for (let u = 0.18; u < w.len; u += 0.38) w.ledge(paint, u, y - 0.19, 0.12, 0.25, 0.32, 0.13)
}

function store(s: Front) {
  const { w, ring, near, top, parts } = s
  ring.splice(2, 0, [-282.49, -409.87], [-277.5, -409.87])
  const a = new Wall(w.b, ...ring[1], ...ring[2]),
    j = new Wall(w.b, ...ring[2], ...ring[3])
  const paint = 0x525455,
    trim = 0xd1c6b4
  step(s, paint, paint, 7.04, 9.61, 75.19, 0.91, 78.24, 2, trim)
  for (const u of [1.92, 8.4, 14.15]) {
    const low = u < 3 ? 77.41 : 80.13
    const faces = sashBay(s, u, 3.57, low, paint, trim, u < 3 ? [77.82, 80.88, 84.01] : [80.88, 84.01])
    if (near) for (const f of faces) braces(f, low, trim)
  }
  const angle = bay(
    a,
    [
      [-0.58, 0],
      [-0.24, 0.87],
      [0.42, 1.36],
      [1.52, 1.36],
      [2.28, 0.86],
      [2.65, 0],
    ],
    80.13,
    top,
    paint,
    parts,
  )
  sashBay({ ...s, w: j }, 3.34, 3.12, 80.13, paint, trim, [80.88, 84.01], 0.81, 0.76, 2)
  if (!near) return
  for (const f of angle) {
    for (const y of [80.88, 84.01]) light(f, f.len / 2, y, f.len - 0.08, 2.07, 1, trim)
    for (const y of [80.13, 83.42, top]) belt(f, y, trim)
    braces(f, 80.13, trim)
  }
  for (const f of [w, j]) {
    // The Taylor stair is open below the three decorative arches.
    if (f === w) {
      for (const [l, r] of [
        [0, 7.04],
        [9.61, w.len],
      ])
        cladding(panel(w, l, r, 0), 74.11, 78.24, 0x454547)
      cladding(w, 78.24, top, 0x454547)
    } else cladding(j, 74.11, top, 0x454547)
    belt(f, 80.16, paint, 0.28, 0.52)
    belt(f, top, trim, 0.29, 0.48)
  }
  door(w, 3.09, 74.34, 1.12, timber, iron)
  for (const x of [1.35, 5.12]) light(w, x, 74.88, 2.22, 2.12, 2, iron, 0.8)
  for (const y of [77.98, 80.96, 84.1]) light(w, 4.81, y, 1.21, 1.93, 1, trim)
  for (const x of [7.48, 8.33, 9.18]) {
    arch(w, x, 78.59, 0.31, 0.72, 0.32, 0.059, trim, 0x7b7569)
    w.ledge(trim, x, 78.58, 0.74, 0.09, 0.14, 0.04)
  }
  for (const x of [4.75, 17.45]) {
    for (const y of [80.37, 83.51, 86.65]) escapeFlight(w, x, 2.67, y, y < 86 ? 3.14 : 0, y < 83 ? 1 : -1, iron)
    if (x > 10) for (const y of [80.76, 83.95]) light(w, x, y, 1.57, 1.78, 1, trim)
  }
  light(w, 11.47, 81.58, 1.28, 1.02, 1, trim)
  light(w, 11.47, 84.52, 1.28, 1.02, 1, trim)
  // The Jackson photograph shows a pale corner shop wall below the dark upper siding.
  for (const f of [panel(w, 18.15, w.len, 0.023), a, panel(j, 0, 2.73, 0.023)])
    f.face('flat', 0xe4e2dc, 0, 74.48, f.len, 5.58, 0.023)
  door(panel(a, 0, a.len, 0.043), a.len / 2, 75.66, 1.17, iron, iron)
  light(panel(j, 0, 2.73, 0.07), 1.37, 76.95, 1.94, 1.37, 1, trim, 0)
  light(panel(w, 18.15, w.len, 0.07), 1.49, 76.98, 2.28, 1.41, 1, trim, 0)
}

function blue(s: Front) {
  const { w, near } = s
  const paint = 0x939ca9
  body(s, paint, charcoal, 76.74, iron)
  for (const x of [1.81, 5.35]) sashBay(s, x, 3.37, 79.86, paint, iron, [80.35, 83.36])
  if (!near) return
  for (const x of [1.81, 5.35]) {
    light(w, x, 77.26, 2.82, 2.06, 2, iron)
    w.ledge(iron, x, 79.4, 3.09, 0.21, 0.25, 0.1)
  }
  door(w, 0.95, 74.46, 1.07, iron, 0x74706a)
  door(w, 2.66, 74.24, 1.33, iron, 0x74706a)
  overhead(w, 5.35, 2.95, 0x5b5a5c, iron, 4, true)
}

function cream(s: Front) {
  const { w, near } = s
  body(s, corn, 0x8192a5, 74.18, sand)
  shell(
    w.b,
    s.parts,
    [
      [-269.38, -419.45],
      [-269.38, -415.71],
      [-264.54, -415.71],
      [-264.54, -419.45],
    ],
    s.top,
    88.14,
    corn,
  )
  for (const x of [1.94, 5.82]) sashBay(s, x, 3.81, 77.61, corn, ivory, [78.29, 81.69], 0.88, 0.48, 2)
  if (!near) return
  cladding(w, 74.23, 77.61, 0xd1bf9d)
  gate(w, 1.95, 73.38, 2.79, 3.87, timber, 0.08)
  triple(w, 5.81, 74.92, 3.02, ivory, 2.06)
  light(w, 4.93, 73.05, 1.17, 0.77, 2, ivory, 0)
  light(w, 7.01, 72.86, 0.89, 1.04, 1, ivory)
  belt(panel(w, 3.42, w.len, 0), 74.18, sand)
}

function olive(s: Front) {
  const { w, near } = s
  const paint = 0xb3aa86
  body(s, paint, paint, 0, corn)
  for (const x of [1.78, 5.3]) {
    const faces = sashBay(s, x, 3.23, 75.86, paint, ivory, [76.59, 79.96], 0.76, 0.75, x < 3 ? 3 : 2)
    if (near)
      for (const f of faces) {
        belt(f, 76.14, corn)
        braces(f, 75.86, paint)
      }
  }
  if (!near) return
  braces(w, s.top, ivory)
  triple(w, 1.83, 73.09, 2.92, ivory, 2.06)
  entryArch(w, 5.46, 1.98, 71.69, 0x988865)
  for (let i = 1; i < 8; i++) {
    const a = (Math.PI * i) / 8
    const ray = (r: number) => w.pt(5.46 + r * Math.cos(a), 73.38 + r * Math.sin(a), 0.09)
    w.b.rod(0x9d9271, ray(1.02), ray(1.46), 0.04)
  }
}

function ornate(s: Front) {
  const { w, near, top } = s
  const paint = 0xa4a4a6
  step(s, paint, 0xa05844, 0.9, 3.12, 71.65, 1.17, 74.91, 1, ivory)
  for (const x of [1.94, 5.7]) {
    const faces = sashBay(s, x, 3.42, 74.92, paint, ivory, [75.5, 78.64], 0.94, 0.37)
    if (near)
      for (const f of faces) {
        for (const y of [75.18, 78.25, top]) {
          belt(f, y, ivory, 0.12, 0.29)
          braces(f, y, ivory)
        }
        for (const u of [0.05, f.len - 0.05]) f.ledge(ivory, u, 78.39, 0.1, 6.4, 0.17, 0.04)
        for (let i = 0; i < 2; i++) {
          const at = (a: number) =>
            f.pt((f.len * (i + 0.5)) / 2 + 0.17 * Math.cos(a), 81.19 + 0.21 * Math.sin(a), 0.089)
          for (let k = 0; k < 8; k++) w.b.rod(ivory, at((k * Math.PI) / 4), at(((k + 1) * Math.PI) / 4), 0.05)
        }
      }
  }
  if (!near) return
  triple(w, 5.55, 72.12, 2.99, ivory, 1.98)
  w.face('flat', 0x716962, 6.34, 69.81, 0.85, 1.52, 0.04)
  belt(w, 74.94, ivory)
}

function peach(s: Front) {
  const { w, near } = s
  const paint = 0xf0d6ba
  body(s, paint, 0x865144, 73.32)
  for (const x of [1.88, 5.66]) sashBay(s, x, 3.49, 73.32, paint, ivory, [74.12, 77.21], 0.86, 0.39)
  if (!near) return
  triple(w, 1.89, 70.91, 3.04, ivory, 1.94)
  gate(w, 5.64, 69.1, 3.08, 3.79, sand)
  for (const x of [0.12, 3.81, 7.39])
    for (let j = 0; j < 24; j++) w.ledge(sand, x, 69.05 + j * 0.18, j % 2 ? 0.25 : 0.44, 0.148, 0.11, 0.06)
}

function terrace(s: Front) {
  const { w, ring, near, parts, top } = s
  const paint = 0xe1d7cc
  body(s, paint)
  const g = new Wall(w.b, ...ring[2], ...ring[3])
  shell(
    w.b,
    parts,
    [
      [-239.58, -420.04],
      [-239.58, -415.12],
      [-232.91, -415.12],
      [-232.91, -420.04],
    ],
    top,
    81.72,
    paint,
  )
  if (!near) return
  for (const f of [w, g]) {
    belt(f, top - 0.24, 0xbfaf9f, 0.18, 0.25)
    belt(f, top + 0.76, paint)
    for (let i = 0; i < Math.floor(f.len / 0.2); i++) f.ledge(paint, 0.1 + i * 0.2, top + 0.36, 0.09, 0.76, 0.14)
    for (const y of [71.71, 74.93]) belt(f, y, 0xc8b9a9)
  }
  for (const x of [2.23, 6.14]) {
    archedLight(w, x, 75.64, 1.61, 0xb8a998)
    light(w, x, 72.4, 1.87, 1.97, 2, 0xb8a998)
  }
  for (const x of [0.69, 3.87, 6.93]) light(w, x, 69.07, 0.53, 1.89, 1, 0xb8a998)
  entryArch(w, 2.29, 1.74, 68.72, 0xb8a998)
  w.ledge(0xbaac98, 2.24, 71.9, 2.83, 0.19, 1.01, 0.43)
  bars(panel(w, 0, w.len, 0.69), 2.24, 71.96, 2.61, 0.81)
  archedLight(g, 2.0, 75.59, 1.47, 0xb8a998)
  light(g, 2.0, 72.34, 1.39, 1.87, 2, 0xb8a998)
  light(g, 2.0, 69.69, 1.61, 1.14, 2, 0xb8a998)
  overhead(g, 1.65, 2.62, 0xab9889, 0x947e6e, 3)
  g.face('flat', 0x96816e, 3.13, 66.19, 0.77, 2.63, 0.061)
}

function gable(s: Front) {
  const { w, ring, near, top } = s
  const paint = 0xefe0bf
  ring[2] = [-221.35, -428.69]
  step(s, paint, paint, 0.38, 2.84, 67.15, 0.97, 69.87, 2)
  ridge(w, 0, w.len, top - 0.12, 77.51, 18.68, 0x8e8377, paint, false, 0.57)
  const faces = sashBay(s, 3.36, 3.11, 70.63, paint, ivory, [71.17, 74.02], 0.74, 0.46)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  if (!near) return
  cladding(side, 64.62, 75.32, 0xd3c2a0)
  for (const x of [2.47, 7.54, 10.82, 12.4, 16.67]) {
    for (const y of [67.63, 71.15]) light(side, x, y, 1.03, 1.62, 1, paint)
    if (x > 5) light(side, x, 65.12, 0.87, 0.51, 1, paint, 0)
  }
  triple(w, 4.97, 67.59, 2.41, ivory)
  for (const x of [2.67, 4.05]) w.b.rod(0xb29776, w.pt(x, 69.96), w.pt(x, 70.63, 0.61), 0.14)
  const face = faces[1]
  for (const y of [72.63, 74.49]) {
    for (let i = 0; i < 4; i++) {
      const step = face.len / 4
      for (const d of [-1, 1]) {
        const mid = face.pt((i + 0.5 + d * 0.5) * step, y + 0.19, 0.12)
        for (const height of [y, y + 0.38]) w.b.rod(ivory, face.pt((i + 0.5) * step, height, 0.12), mid, 0.028)
      }
    }
  }
}

function longWing(s: Front) {
  const { w, parts, top, near } = s
  const paint = 0xc2b9a3
  step(s, paint, paint, 3.17, 5.28, 74.49, 1.46, 78.22, 1, corn)
  // Only the western wing has the higher roof. Retain the side courts.
  shell(
    w.b,
    parts,
    [...s.ring.slice(0, 8), [-262.73, -434.8], [-262.73, -443.26], ...s.ring.slice(-4)],
    top,
    86.15,
    paint,
  )
  for (const u of [2.15, 6.43]) {
    const faces = sashBay({ ...s, top: 86.15 }, u, 4.04, 78.21, paint, corn, [78.91, 82.4], 0.91)
    if (!near) continue
    for (const f of faces) {
      belt(f, 81.96, corn)
      belt(f, 78.61, paint)
      braces(f, 78.2, corn)
    }
    triple(w, u < 4 ? 1.53 : 7.01, 75.14, 2.51, corn, 2.11)
  }
  if (!near) return
  for (const x of [1.53, 7.01]) w.face('flat', slate, x - 1.49, 72.53, 2.97, 1.82, 0.031)
  for (const x of [2.91, 5.52]) w.ledge(corn, x, 76.12, 0.26, 4.24, 0.28, 0.11)
}

function pairedDoors(s: Front) {
  const { w, near, top } = s
  const paint = 0xa4a59c
  step(s, paint, paint, 5.48, 8.67, 72.85, 1.84, 76.21, 2, 0xe2dace)
  const faces = sashBay(s, 2.36, 4.38, 72.9, paint, ivory, [73.5, 76.88, 80.2], 0.77, 0.47)
  if (!near) return
  for (const f of faces) {
    belt(f, 76.21, paint)
    belt(f, 79.48, paint)
    braces(f, top, ivory)
  }
  for (const y of [76.91, 80.22]) triple(w, 7.08, y, 3.13, ivory, 1.97)
  w.face('flat', 0x7c8289, 0, 69.7, 5.37, 3.21, 0.022)
  for (const x of [1.05, 3.53]) light(w, x, 71.59, 1.23, 0.85, 2, slate)
  w.ledge(ivory, 7.09, 76.18, 3.97, 0.24, 0.74, 0.29)
  bars(panel(w, 5.33, 8.81, 0.42), 1.74, 76.31, 3.4, 0.38, ivory)
}

function taylor(s: Front, bluePaint: boolean) {
  const { w, near, top } = s
  const paint = bluePaint ? 0x7994b3 : 0xb4a68d
  const trim = bluePaint ? 0xe7e8e6 : 0xdacbb8
  const split = bluePaint ? 76.91 : 76.01
  body(s, paint, bluePaint ? paint : 0x676365, split, trim)
  for (const u of [w.len * 0.25, w.len * 0.75]) {
    sashBay(s, u, w.len / 2 - 0.12, split, paint, trim, [split + 0.56, split + 3.5], 0.86, 0.41)
    if (near) triple(w, u, split - 2.53, 2.92, bluePaint ? trim : iron, 1.93)
  }
  if (!near) return
  belt(w, split, trim)
  braces(w, top, trim)
  const y = bluePaint ? 70.39 : 69.83
  gate(w, 1.91, y, 2.14, 2.96, bluePaint ? trim : iron, bluePaint ? 0.58 : 0.96)
  light(w, 4.85, y + 0.64, 1.07, 1.42, 1, bluePaint ? trim : iron)
  bars(w, 4.85, y + 0.62, 1.09, 1.47)
  w.face('flat', bluePaint ? 0x7d7a78 : iron, w.len - 1.19, y - 0.17, 0.91, 2.68, 0.041)
  if (bluePaint) {
    belt(w, 73.87, trim, 0.16)
    for (const u of [0.13, w.len - 0.13])
      for (let i = 0; i < 10; i++) w.ledge(trim, u, 71.27 + 0.54 * i, i % 2 ? 0.27 : 0.43, 0.37, 0.08, 0.04)
    w.face('flat', trim, 0, 69.79, w.len, 1.26, 0.02)
  }
}

function pacificCorner(s: Front) {
  const { ring, w, near, top } = s
  ring.splice(2, 0, [-283.96, -485.11])
  const t = new Wall(w.b, ...ring[1], ...ring[2])
  const paint = 0xd0ae90,
    accent = 0x815142
  const side = { ...s, w: t, ring: [...ring.slice(1), ring[0]] }
  step(side, paint, cocoa, 5.67, 7.66, 70.17, 1.13, 73.19, 1, accent)
  for (const f of [w, t]) {
    belt(f, 73.19, accent, 0.19, 0.34)
    for (const u of [2.29, f.len - 2.29])
      sashBay({ ...s, w: f }, u, 3.94, 73.19, paint, ivory, [73.81, 76.8], 0.79, 0.34)
    if (near)
      for (const y of [73.86, 76.85]) {
        if (f === t) light(f, f.len / 2, y + 0.61, 0.65, 1.01, 1, ivory)
        else {
          for (const u of [9.84, 18.11]) light(f, u, y, 2.36, 1.88, 2, ivory)
          for (const u of [12.76, 15.05]) light(f, u, y, 1.07, 1.81, 1, ivory)
          for (const u of [5.29, 6.72]) light(f, u, y + 0.5, 0.8, 1.07, 1, ivory)
        }
      }
  }
  if (!near) return
  belt(w, top, accent, 0.23, 0.4)
  light(t, 2.43, 70.44, 2.58, 1.82, 2, ivory)
  t.ledge(accent, 6.66, 72.89, 2.16, 0.19, 0.39, 0.16)
  for (const u of [1.78, 5.15]) overhead(w, u, 2.45, 0xb09378, timber, 3)
  door(w, 13.84, 67.94, 1.06, 0x7d3d30, timber)
  for (const [u, width, y, h] of [
    [9.9, 2.69, 68.72, 1.24],
    [12.4, 0.87, 68.6, 1.19],
    [15.61, 1.37, 68.73, 1.11],
    [18.4, 1.57, 69.01, 0.77],
    [21.91, 1.36, 69.38, 0.57],
  ])
    light(w, u, y, width, h, width < 1 ? 1 : 2, ivory, 0)
  for (const u of [2.07, 9.84, 18.11, 21.99]) light(w, u, 70.53, 2.36, 1.84, 2, ivory)
  for (const u of [12.76, 15.05]) light(w, u, 70.51, 1.07, 1.82, 1, ivory)
  for (const u of [5.33, 6.74]) light(w, u, 71.19, 0.82, 1.05, 1, ivory)
  for (const y of [73.46, 76.57, 79.68]) escapeFlight(w, 13.87, 3.51, y, y < 79 ? 3.11 : 0, y < 76 ? 1 : -1, 0x988577)
}

function brown(s: Front) {
  const { w, near } = s
  const paint = 0xc7a46f
  body(s, paint, 0x845344, 69.19, timber)
  for (const u of [1.86, 5.28]) {
    const faces = sashBay(s, u, 3.35, 69.18, paint, timber, [69.79, 72.69, 75.36], 0.72, 0.52, 2)
    if (!near) continue
    for (const f of faces) {
      bars(f, f.len / 2, 69.48, f.len - 0.09, 1.07, ivory)
      belt(f, 69.32, ivory)
    }
  }
  if (!near) return
  gate(w, 3.48, 65.47, 1.97, 3.13, timber)
  light(w, 1.28, 66.34, 1.54, 1.34, 1, sand)
  light(w, 5.24, 66.55, 0.63, 1.29, 1, sand, 0)
  gate(w, 6.31, 65.74, 0.79, 2.46, sand, 0.03)
  belt(w, 69.17, ivory)
  w.ledge(sand, 3.48, 68.88, 0.27, 0.36, 0.1, 0.05)
}

function pale(s: Front) {
  const { w, near } = s
  const paint = 0xb8c9d2
  body(s, paint)
  for (const u of [1.66, 4.99]) sashBay(s, u, 3.26, 69.96, paint, iron, [70.46, 73.25], 0.79)
  if (!near) return
  overhead(w, 1.76, 2.64, 0x9b9890, ivory, 2, true)
  light(w, 1.71, 67.16, 2.13, 1.96, 2, iron)
  gate(w, 5.06, 64.67, 2.05, 4.48, paint)
}

function loop(w: Wall, x: number, y: number, span: number) {
  const at = (a: number) => w.pt(x + 0.16 * Math.cos(a), y + 0.21 * Math.sin(a), 0.106)
  for (let j = 0; j < 10; j++) w.b.rod(ivory, at((j * Math.PI) / 5), at(((j + 1) * Math.PI) / 5), 0.067)
  for (const k of [-1, 1]) {
    w.b.rod(ivory, at(k === 1 ? 0 : Math.PI), w.pt(x + k * span * 0.36, y - 0.19, 0.09), 0.078)
    w.b.rod(ivory, w.pt(x + k * span * 0.36, y - 0.19, 0.09), w.pt(x + (k * span) / 2, y - 0.08, 0.09), 0.078)
  }
}

// The paired fronts share trim and bay spacing. The narrow service
// doors and gated stair openings are on opposite ends of each house.
function twins(s: Front, dark: boolean) {
  const { w, near } = s
  const paint = dark ? 0x8d7d71 : 0xddd4c3
  const trim = dark ? 0x4a423d : ivory
  const y = dark ? 63.64 : 62.74
  const at = (u: number) => (dark ? u : w.len - u)
  body(s, paint, dark ? 0x645b54 : 0xae7a50, y + 2.4, trim)
  const faces = sashBay(s, at(1.7), 3.29, y + 2.67, paint, trim, [y + 3.09, y + 6.47], 0.85)
  sashBay(s, at(5.06), 3.23, y + 5.79, paint, trim, [y + 6.47], 0.85)
  if (!near) return
  overhead(w, at(2.32), 2.37, dark ? 0x776a5f : 0xad9b88, trim, 3)
  w.face('flat', dark ? 0x766756 : ivory, at(0.62) - 0.37, y - 0.61, 0.74, 2.66, 0.043)
  if (!dark) light(w, at(0.62), y + 1.32, 0.65, 0.67, 2, ivory)
  gate(w, at(5.24), y + (dark ? 0.18 : -0.26), 1.77, dark ? 4.88 : 5.24, paint, 0.28)
  loop(w, at(5.24), y + 5.34, 1.56)
  loop(faces[1], faces[1].len / 2, y + 5.66, 1.05)
}

function eastCorner(s: Front) {
  const { w, ring, near } = s
  ring[ring.length - 1] = [-221.55, -473.04]
  const paint = 0xe2dcd0,
    brick = 0xad7568
  body(s, paint, brick, 63.82, ivory)
  for (const u of [2.03, 6.02]) {
    const faces = sashBay(s, u, 3.89, 67.09, paint, ivory, [67.72, 70.81], 0.87)
    if (near)
      for (const f of faces) {
        belt(f, 67.49, ivory)
        braces(f, 67.1, ivory)
      }
  }
  if (!near) return
  overhead(w, 2.04, 2.49, 0xc8b9a2, ivory, 3)
  triple(w, 2.04, 64.66, 2.97, ivory, 1.86)
  gate(w, 5.54, 62.01, 2.06, 4.65, ivory, 0.04)
  light(w, 7.31, 65.36, 0.75, 1.11, 1, ivory)
  for (const [l, r] of [
    [0, 4.42],
    [6.65, w.len],
  ])
    belt(panel(w, l, r, 0), 63.8, ivory)
  const a = new Wall(w.b, ...ring[ring.length - 1], ...ring[0])
  cladding(a, 63.93, 73.63, 0xcabfaf)
  belt(a, 63.81, ivory)
  belt(a, s.top, ivory, 0.25, 0.52)
  for (const x of [1.91, 6.31, 9.15, 11.67, 15.32, 17.49])
    for (const y of [64.49, 67.59, 70.71]) light(a, x, y, x === 6.31 ? 1.26 : 1.67, 1.86, 2, ivory)
  for (const x of [5.26, 9.44, 12.01, 17.05]) light(a, x, 62.28, 1.03, 1.09, 1, ivory)
  a.face('flat', 0xb8a698, 14.66, 60.46, 0.85, 2.96, 0.043)
}
