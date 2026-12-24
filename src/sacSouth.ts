// The narrow Powell house and the corner of Joice and Sacramento.
// The aerial outlines include projecting upper windows above both walks.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, bay, point, shell, volume } from './houseDetails'
import { bars, light, stairwell } from './clayEast'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const trim = 0xe3caa7,
  buff = 0xefd6b3,
  relief = 0xb49471,
  iron = 0x544639

function powellBay(w: Wall, parts: Part[], u: number) {
  const faces = bay(
    w,
    [
      [u - 1.28, -0.02],
      [u - 0.62, 0.78],
      [u + 0.62, 0.78],
      [u + 1.28, -0.02],
    ],
    74.76,
    82.42,
    buff,
    parts,
  )
  for (const f of faces) {
    const x = f.len / 2
    for (const y of [75.38, 78.86]) {
      light(f, x, y, f.len - 0.16, 1.75, 1, trim, 0.56)
      light(f, x, y + 1.87, f.len - 0.16, 0.54, 3, trim, 0)
      f.ledge(trim, x, y - 0.19, f.len + 0.07, 0.18, 0.23, 0.09)
      f.ledge(trim, x, y + 2.55, f.len + 0.06, 0.11, 0.14, 0.064)
    }
    for (const y of [74.83, 75, 78.4, 81.98, 82.25]) f.ledge(trim, x, y, f.len + 0.16, 0.13, 0.33, 0.12)
    for (const t of [0.16, 0.5, 0.84]) {
      const s = f.len * t
      f.ledge(relief, s, 81.78, 0.15, 0.37, 0.22, 0.093)
      f.ledge(trim, s, 81.87, 0.17, 0.13, 0.36, 0.16)
    }
  }
  for (const y of [75.27, 78.75]) bars(faces[1], 0.62, y, 1.28, 0.52, iron)
  const crown = faces[1]
  for (const x of [-0.16, 1.4]) crown.ledge(trim, x, 82.76, 0.33, 0.76, 0.31)
  for (let i = 0; i < 6; i++) crown.ledge(trim, 0.08 + 0.216 * i, 82.7, 0.075, 0.59, 0.12)
  crown.ledge(trim, 0.62, 83.04, 1.84, 0.22, 0.34)
}

function powell(b: Batch, physics: Walker, parts: Part[], p: Point[]) {
  // Keep the rear bay outline. The paired front bows start above the
  // arched openings, over a street wall set back from the roof edge.
  const ring: Point[] = [[9.75, -56.29], [9.75, -49.77], ...p.slice(0, 6)]
  const w = stairwell(b, parts, ring, 5.05, 1.8, 3.16, 63, 74.27, 72.03, buff, true, {
    walker: physics,
    colliders: [],
  })
  shell(b, parts, ring, 74.27, 82.4, buff)
  for (let i = 0; i < 10; i++) {
    const y = 71.77 + i * 0.29
    for (const [l, r] of [
      [0, 0.62],
      [2.73, 4.06],
      [6.04, w.len],
    ])
      w.face('flat', relief, l, y, r - l, 0.025, 0.015)
  }
  for (const x of [1.67, 5.05]) {
    const arc = (i: number, out: number) => w.pt(x + i / 6, 74.24 - 0.27 * (i / 6) ** 2, out)
    const lintel = (i: number) => w.pt(x + i / 6, 74.29, 0.019)
    for (let i = -6; i < 6; i++) {
      b.quad('flat', buff, arc(i, 0.019), arc(i + 1, 0.019), lintel(i + 1), lintel(i))
      b.rod(relief, arc(i, 0.086), arc(i + 1, 0.086), 0.118, 'matte', 'box')
    }
    for (const s of [-1, 1]) {
      w.ledge(trim, x + s, 72.92, 0.14, 2.1, 0.14, 0.06)
      b.rod(relief, w.pt(x, 74.26, 0.068), w.pt(x + s * 0.78, 74.59, 0.068), 0.074)
      w.ledge(trim, x + s * 0.84, 74.56, 0.17, 0.38, 0.29, 0.14)
    }
    powellBay(w, parts, x)
  }
  for (const x of [1.2, 2.14]) light(w, x, 72.39, 0.94, 1.54, 1, trim, 0.56)
  bars(w, 1.67, 71.81, 2.04, 0.52, iron)
  w.ledge(0x9d3d33, 3.69, 74.03, 0.137, 0.14, 0.14, 0.09)
  for (const [u, width, v, depth, top] of [
    [3.26, 6.52, -0.19, 0.42, 83.39],
    [3.26, 6.44, -17.15, 0.27, 83.58],
    [3.25, 2.31, -10.4, 2.48, 84.23],
  ]) {
    const part = volume(w, u, v, width, depth, 82.4, top)
    shell(b, parts, part.p, part.base, part.top, trim)
  }
}

const pale = 0xf1e8df,
  pink = 0xeacabe,
  brown = 0x6b5247,
  dark = 0x463831,
  red = 0x903739

function pane(w: Wall, x: number, y: number, width: number, split = true) {
  light(w, x, y, width, 1.29, split ? 2 : 1, dark, 0)
}

function sacBay(w: Wall, parts: Part[], u: number, width: number, double: boolean) {
  const l = u - width / 2,
    r = u + width / 2
  const faces = bay(
    w,
    [
      [l, -0.02],
      [l + 0.96, 0.94],
      [r - 0.96, 0.94],
      [r, -0.02],
    ],
    60.36,
    66.16,
    pale,
    parts,
  )
  for (const f of faces) {
    for (const y of [61.09, 63.86]) {
      if (double && f === faces[1]) {
        for (const t of [0.26, 0.74]) pane(f, f.len * t, y, f.len * 0.45, false)
      } else pane(f, f.len / 2, y, f.len - 0.23)
    }
    f.ledge(pale, f.len / 2, 66.12, f.len + 0.06, 0.12, 0.17)
  }
}

function service(w: Wall, x: number, transom: boolean) {
  const y = w.b.at(...point(w, x, 0))
  w.face('flat', dark, x - 0.51, y - 0.19, 1.02, transom ? 2.92 : 2.4, 0.027)
  w.face('flat', red, x - 0.454, y - 0.15, 0.908, 2.3, 0.048)
  w.ledge(red, x, y + 2.14, 0.98, 0.09, 0.12, 0.06)
  if (!transom) w.face('flat', pale, x - 0.25, y + 0.98, 0.52, 0.71, 0.065)
  else for (const dy of [1.33, 1.44, 1.55]) w.face('flat', pink, x - 0.17, y + dy, 0.34, 0.039, 0.066)
  w.ledge(iron, x - 0.37, y + 1.01, 0.056, 0.13, 0.1, 0.107)
}

function joice(b: Batch, physics: Walker, parts: Part[], p: Point[]) {
  // The gap between the two upper wings has a continuous low roof.
  // Set the garage shutter behind the wall shared by the service doors.
  const corner: Point = [69.98, -97.46],
    west: Point = [59.17, -97.46]
  const bottom: Point[] = [
    [69.98, -73.07],
    [69.98, -86.45],
    [69.33, -86.45],
    [69.33, -92.17],
    [69.98, -92.17],
    corner,
    west,
    ...p.slice(15),
  ]
  const top: Point[] = [bottom[0], ...p.slice(1, 9), [69.98, -88.33], corner, west, ...p.slice(15)]
  shell(b, parts, bottom, 51, 57.8, pink)
  shell(b, parts, top, 57.8, 66.1, pale)
  const roofHouse = volume(new Wall(b, ...p[3], ...p[4]), 1.1, -3.45, 2.64, 4.3, 66.1, 68.8)
  shell(b, parts, roofHouse.p, roofHouse.base, roofHouse.top, pale)
  const sac = new Wall(b, ...corner, ...west)
  sac.face('flat', brown, 0, 51, sac.len, 6.8, 0.015)
  for (const x of [1.87, 3.49, 5.78, 7.7]) pane(sac, x, 58.47, 1.31, false)
  sacBay(sac, parts, 2.22, 4.14, false)
  sacBay(sac, parts, 7.45, 5.18, true)
  const w = new Wall(b, ...bottom[0], ...corner)
  const garage = new Wall(b, ...bottom[2], ...bottom[3])
  const floor = 54.34
  garage.face('flat', dark, 0, floor - 0.3, garage.len, 3.75, 0.035)
  for (let i = 0; i < 19; i++) garage.face('flat', 0x302b29, 0.05, floor + i * 0.14, garage.len - 0.1, 0.114, 0.05)
  w.ledge(brown, 16.24, 57.4, 6.78, 0.8, 0.72, -0.29)
  for (const u of [13.14, 19.34]) w.ledge(brown, u, 55.59, 0.47, 3.49, 0.71, -0.291)
  service(w, 22.38, true)
  service(w, 20.84, false)
  w.ledge(brown, 21.9, 57.8, 5, 0.2, 0.29, 0.12)
  for (const x of [20, 23.4]) {
    const y = b.at(...point(w, x, 0.45)) - 0.07
    b.post(0xb24f42, ...w.pt(x, y, 0.45), 1.12, 0.092)
    physics.box(...w.pt(x, y + 0.56, 0.45), 0.092, 1.12, 0.092)
  }
  const projection = bay(
    w,
    [
      [18.45, -0.02],
      [18.45, 0.31],
      [21.5, 0.31],
      [21.5, -0.02],
    ],
    57.83,
    66.12,
    pale,
    parts,
  )[1]
  const south = new Wall(b, ...top[0], ...top[1])
  for (const y of [58.46, 61.18, 63.93]) {
    pane(projection, projection.len / 2, y, 2.67)
    for (const u of [15.79, 17.23]) pane(w, u, y, 0.74, false)
    for (const u of [1.55, 4.65]) pane(south, u, y, 1.52)
  }
  for (const y of [61.18, 63.93]) pane(w, 23.18, y, 1.86)
}

export function sacSouth(b: Batch, physics: Walker, item: Building): boolean {
  const { id, p } = item
  const parts: Part[] = []
  if (id === '0102456' && p.length === 11 && p[0][0] === 27.59 && p[6][1] === -56.29) powell(b, physics, parts, p)
  else if (id === '0017320' && p.length === 20 && p[0][0] === 69.82 && p[10][1] === -99.09) joice(b, physics, parts, p)
  else return false
  for (const part of parts) physics.wall(part.p, part.base, part.top)
  recordProfile(item, parts)
  return true
}
