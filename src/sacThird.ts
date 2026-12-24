// Two street levels share the survey ring of the Powell apartment. The low
// wing facing Joice is visible separately in the 2023 laser returns.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, arch, archedLight, bay, panel, point, shell, volume } from './houseDetails'
import { cladding, door, escapeFlight, light } from './clayEast'
import { stoop } from './surveyDetails'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'
import type { Facades } from './facades'

const slate = 0x595858,
  trim = 0xaaa194,
  iron = 0x332e2e,
  pale = 0xe6e1d8,
  dark = 0x403c3e

function cap(
  w: Wall,
  parts: Part[],
  x: number,
  v: number,
  len: number,
  depth: number,
  base: number,
  top: number,
  color = slate,
) {
  const a = volume(w, x, v, len, depth, base, top)
  shell(w.b, parts, a.p, base, top, color)
}

// The canopy projects nearly two metres past the ground floor. Its curved
// frame is bracketed from the jambs, leaving the whole walk open underneath.
function canopy(w: Wall, x: number) {
  const b = w.b
  const end = (i: number, v: number) => w.pt(x + (2.66 * i) / 8, 72.89 + 0.56 * Math.exp((-i * i) / 11), v)
  for (let i = -8; i < 8; i++) {
    b.quad('flat', 0x403f3c, end(i, 2.02), end(i + 1, 2.02), end(i + 1, 0.01), end(i, 0.01))
    b.rod(iron, end(i, 2.02), end(i + 1, 2.02), 0.11)
    if (i % 2 === 0) b.rod(iron, end(i, 0), end(i, 2.02), 0.075)
  }
  for (const s of [-1, 1]) {
    const u = x + 1.42 * s
    w.ledge(iron, u, 71.93, 0.1, 2.1, 0.14, 0.12)
    b.rod(iron, w.pt(u, 71.6, 0.09), w.pt(u, 72.92, 1.83), 0.087)
    b.rod(iron, w.pt(u, 72.42, 0.13), w.pt(u, 72.93, 1.3), 0.078)
    b.rod(iron, w.pt(u, 74.59, 0.09), end(s * 7, 1.91), 0.044)
    b.rod(iron, end(s * 8, 0), end(s * 8, 2.02), 0.122)
  }
}

function powell(b: Batch, physics: Walker, parts: Part[], p: Point[]) {
  const ring: Point[] = [[9.8, -77.04], [9.8, -56.33], ...p.slice(13, 17), [51.44, -56.42], ...p.slice(0, 11)]
  const w = new Wall(b, ...ring[0], ...ring[1])
  const recess = (x: number, width: number, d: number) => {
    const l = x - width / 2,
      r = x + width / 2
    return [point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0)]
  }
  const x = 10.69
  shell(b, parts, [ring[0], ...recess(2.34, 3.16, 1.4), ...recess(x, 2.39, 2.46), ...ring.slice(1)], 51, 72.86, slate)
  shell(b, parts, ring, 72.86, 93.96, slate)
  const garage = panel(w, 0.76, 3.92, -1.4)
  garage.face('flat', 0x232127, 0, 67.52, garage.len, 3.61, 0.02)
  for (let j = 0; j < 11; j++) garage.ledge(iron, 1.58, 68.06 + 0.25 * j, 3.09, 0.022, 0.05, 0.03)
  cap(w, parts, 2.34, -0.7, 3.16, 1.4, 71.04, 72.86)
  for (let i = -7; i < 7; i++) {
    const spring = (j: number) => w.pt(2.34 + (1.58 * j) / 7, 71.04 - 0.44 * (j / 7) ** 2, 0.027)
    const crown = (j: number) => w.pt(2.34 + (1.58 * j) / 7, 71.16, 0.027)
    b.quad('flat', slate, spring(i), spring(i + 1), crown(i + 1), crown(i))
    b.rod(0x756e64, spring(i), spring(i + 1), 0.095)
  }
  const back = panel(w, x - 1.195, x + 1.195, -2.46)
  const floor = 70.17
  stoop(back, 1.195, 2.39, floor, 1.36, true, { walker: physics, colliders: [] }, trim)
  back.face('flat', iron, 0, floor, 2.39, 2.7, 0.018)
  for (const u of [0.66, 1.73]) door(back, u, floor, 1.02, 0x372f2b, iron)
  back.ledge(iron, 1.195, 72.88, 2.39, 0.1, 2.46, 1.23)
  arch(w, x, 72.86, 1.2, 0.08, 1.16, 0.036, trim, iron)
  for (const u of [2.34, 6.64, 14.74, 18.59]) archedLight(w, u, 71.5, 1.59, trim)
  for (const u of [6.64, 14.74]) light(w, u, 70.04, 0.88, 0.46, 1, iron, 0)
  for (const u of [4.84, 8.21, 13.17, 16.51]) {
    const y = b.at(...point(w, u, 0.27))
    w.ledge(0x776c61, u, y + 0.19, 0.76, 0.57, 0.58, 0.26)
    b.solid('crown', 0x455637, ...w.pt(u, y + 0.76, 0.27), 0.74, u > 8 && u < 14 ? 1.22 : 0.76, 0.63)
    physics.box(...w.pt(u, y + 0.25, 0.26), 0.58, 0.64, 0.76)
  }
  canopy(w, x)
  for (let y = 68.97; y < 74.67; y += 0.45) {
    for (const [l, r] of [
      [0, 0.73],
      [3.96, 9.42],
      [11.97, w.len],
    ])
      w.face('flat', 0x444244, l, y, r - l, 0.023, 0.013)
  }
  for (const u of [2.34, 18.59]) {
    const faces = bay(
      w,
      [
        [u - 2.06, 0],
        [u - 1.17, 0.78],
        [u + 1.17, 0.78],
        [u + 2.06, 0],
      ],
      74.74,
      93.97,
      0x77736e,
      parts,
    )
    for (const f of faces)
      for (let j = 0; j < 6; j++) {
        const y = 75.31 + j * 3.14
        light(f, f.len / 2, y, f.len - 0.34, 1.98, f.len > 2 ? 2 : 1, iron)
        f.ledge(trim, f.len / 2, y + 2.03, f.len - 0.13, 0.106, 0.17, 0.043)
      }
  }
  for (let j = 0; j < 6; j++) {
    const y = 75.31 + j * 3.14
    for (const u of [6.64, 9.43, 11.95, 14.74]) light(w, u, y, 1.42, 1.96, 1, iron)
    escapeFlight(w, x, 5.04, y - 0.39, j < 5 ? 3.14 : 0, 1, iron)
  }
  for (const y of [74.68, 93.87, 94.87]) w.ledge(trim, w.len / 2, y, w.len + 0.09, 0.2, 1.05, 0.42)
  cap(w, parts, w.len / 2, -0.15, w.len, 0.32, 93.96, 94.97)
  cap(w, parts, 11.02, -24.23, 5.34, 6.16, 93.96, 97.1)
  cap(w, parts, 10.89, -32.88, 2.26, 5.04, 93.96, 97.94)
  // The rear wing drops a full 24 metres at the east edge of the tower.
  const rear: Point[] = [p[17], p[18], p[0], ring[6]]
  shell(b, parts, rear, 51, 69.55, 0x928780)
  const east = new Wall(b, ...rear[0], ...rear[1])
  for (const u of [2.8, 13.66]) {
    const face = bay(
      east,
      [
        [u - 2, -0.02],
        [u - 1.27, 0.59],
        [u + 1.27, 0.59],
        [u + 2, -0.02],
      ],
      58.63,
      71.73,
      0x89827c,
      parts,
    )
    for (const f of face)
      for (const y of [59.08, 62.15, 65.22, 68.29]) light(f, f.len / 2, y, f.len - 0.19, 1.72, f.len > 2 ? 2 : 1, dark)
  }
  for (const u of [5.91, 8.22, 10.5])
    for (const y of [56.9, 59.97, 63.04, 66.11]) light(east, u, y, 1.22, 1.69, 1, dark)
  cap(east, parts, 8.15, -0.53, 4.16, 1.51, 69.55, 73.92)
  const wall = new Wall(b, ...ring[6], ...ring[7])
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 5; i++) light(wall, 1.59 + 3.27 * i, 70.38 + j * 3.29, 1.55, 1.83, 2, iron)
}

function joiceUpper(b: Batch, physics: Walker, parts: Part[], p: Point[]) {
  const ring: Point[] = [[69.15, -38.01], [69.15, -45.23], ...p.slice(0, 16)]
  const w = new Wall(b, ...ring[0], ...ring[1])
  // Ground-to-wire returns place the utility pole on the walk. Leave
  // the curb side open, including at the projecting sign above head level.
  const foot = b.at(69.9, -44.63)
  b.post(0x574940, 69.9, foot - 0.12, -44.63, 65.44 - foot, 0.246)
  physics.box(69.9, foot + 3.5, -44.63, 0.246, 7, 0.246)
  b.box(pale, 69.9, 60.69, -44.79, 0.31, 0.45, 0.045)
  for (const y of [60.56, 60.79]) b.box(0x804032, 69.9, y, -44.819, 0.246, 0.046, 0.019)
  for (const y of [63.36, 65.29]) b.box(dark, 70.38, y, -44.54, 1.39, 0.081, 0.104)
  shell(b, parts, ring, 54, 61.26, dark)
  shell(b, parts, ring, 61.26, 65.65, pale)
  cladding(w, 61.31, 67.76, 0xb4a99f)
  w.ledge(pale, w.len / 2, 61.29, w.len, 0.16, 0.12, 0.045)
  for (const x of [1.51, 4.74, 6.17]) {
    const y = x < 2 ? 58.54 : 59.02
    arch(w, x, y, 0.427, 60.31 - y, 0.35, 0.048, 0x383637, 0x1c1b20)
    if (x > 2) w.ledge(iron, x, y, 0.98, 0.09, 0.22, 0.103)
  }
  for (const x of [1.6, 4.48, 6.09]) {
    light(w, x, 61.86, 1.18, 1.69, 1, iron)
    light(w, x, 64.67, 1.18, 1.86, 1, iron)
  }
  cap(w, parts, w.len / 2, -0.16, w.len, 0.32, 65.65, 67.81, pale)
  w.ledge(iron, w.len / 2, 67.8, w.len + 0.1, 0.13, 0.42, 0.17)
  for (const x of [0.69, 3.31, 5.79]) w.ledge(dark, x, 67.19, 0.09, 0.89, 0.17, 0.06)
}

function joiceLower(b: Batch, parts: Part[], p: Point[]) {
  const ring: Point[] = [[68.82, -45.23], [68.82, -56.62], ...p.slice(7)]
  const w = new Wall(b, ...ring[0], ...ring[1])
  const left = 7.65,
    right = 9.89
  const base = [
    ring[0],
    point(w, left, 0),
    point(w, left, -0.88),
    point(w, right, -0.88),
    point(w, right, 0),
    ...ring.slice(1),
  ]
  shell(b, parts, base, 53, 60.24, 0x4a4544)
  shell(b, parts, ring, 60.24, 65.57, pale)
  const back = panel(w, left, right, -0.88)
  back.face('flat', 0x292425, 0, 56.2, back.len, 4.07, 0.02)
  door(back, 1.12, 56.93, 1.07, 0x655c58, iron)
  back.ledge(iron, 1.12, 60.23, back.len, 0.09, 0.87, 0.435)
  // Tie the two pitches back to the recess and its outer jambs.
  for (const d of [-1, 1]) {
    const eave = 8.77 + d * 1.14
    const front = w.pt(eave, 59.35, 0.41)
    const peak = w.pt(8.77, 60.08, 0.41)
    b.quad('flat', dark, front, peak, w.pt(8.77, 60.08, -0.88), w.pt(eave, 59.35, -0.88))
    b.rod(iron, peak, front, 0.165, 'matte', 'box')
    w.ledge(iron, eave, 59.35, 0.16, 0.16, 1.29, -0.235)
    b.rod(iron, w.pt(eave, 58.92, 0.01), front, 0.085, 'matte', 'box')
  }
  const y = b.at(...point(w, 6, 0))
  w.face('flat', iron, 4.66, 56.37, 2.84, 3.96, 0.017)
  w.face('flat', pale, 5.51, y - 0.22, 0.98, 2.42, 0.038)
  for (let i = 0; i < 4; i++) w.face('flat', 0xaea49b, 5.61, y + 1.47 + i * 0.14, 0.78, 0.035, 0.05)
  w.ledge(0xc7b377, 6.36, y + 1, 0.08, 0.12, 0.094, 0.11)
  w.face('flat', pale, 0, 58.18, 4.64, 2.06, 0.012)
  cladding(panel(w, 0, 4.64, 0.005), 58.21, 65.5, 0xb6aba4)
  for (const x of [1.36, 3.72]) light(w, x, 58.92, 1.18, 1.23, 1, iron)
  w.ledge(pale, 0.34, 61.43, 0.11, 8.86, 0.108, 0.102)
  for (const x of [2.08, 8.77]) {
    const faces = bay(
      w,
      [
        [x - 1.13, 0],
        [x - 1.13, 0.87],
        [x + 1.13, 0.87],
        [x + 1.13, 0],
      ],
      60.24,
      65.9,
      pale,
      parts,
    )
    for (const f of faces) {
      for (const y of [60.9, 63.47]) light(f, f.len / 2, y, f.len - 0.17, 1.65, f.len > 1 ? 2 : 1, iron)
      f.ledge(pale, f.len / 2, 60.42, f.len + 0.05, 0.21, 0.15, 0.03)
    }
  }
  for (const x of [4.01, 6.42]) for (const y of [60.91, 63.6]) light(w, x, y, 1.38, 1.55, 1, iron)
  w.ledge(dark, 5.03, 62.52, 4.29, 0.09, 1.31, 0.65)
  for (let i = 0; i <= 20; i++) w.ledge(iron, 2.94 + i * 0.209, 63.02, 0.025, 1.02, 0.024, 1.28)
  w.ledge(iron, 5.03, 63.52, 4.29, 0.064, 0.05, 1.28)
  cap(w, parts, 5.6, -10.01, 1.46, 1.56, 65.57, 67.76)
}

export function sacThird(b: Batch, physics: Walker, item: Building, _facades: Facades = {}): boolean {
  const { id, p } = item
  const parts: Part[] = []
  if (id === '0002936' && p.length === 20 && p[0][0] === 51.44 && p[11][1] === -77.04) powell(b, physics, parts, p)
  else if (id === '0118140' && p.length === 18 && p[0][0] === 61.66 && p[17][1] === -45.23)
    joiceUpper(b, physics, parts, p)
  else if (id === '0044794' && p.length === 13 && p[0][0] === 68.99 && p[6][1] === -56.62) joiceLower(b, parts, p)
  else return false
  for (const part of parts) physics.wall(part.p, part.base, part.top)
  recordProfile(item, parts)
  return true
}
