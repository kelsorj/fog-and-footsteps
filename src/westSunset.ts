import { type Batch, type Building, type Point, Wall } from './geometry'
import { point, shell, type Part, volume } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { inclinedSlab } from './inclinedSlab'
import { block } from './surveyDetails'
import { recordProfile } from './surveyLevels'

// West Sunset Playground, lower diamond. The 41st Avenue photos were taken
// during construction. Preserve the permanent retaining wall, not the temporary
// sidewalk fence. Heights and the fall toward the infield are from 2023 lidar.
const concrete = 0xcebfae, coping = 0xe1d5c6, steel = 0x534e4d, red = 0x883637

export function westSunsetSite(id: string) {
  return id === '0006051' || id === '0057163'
}

function mesh(w: Wall, base: number, height: number, near: boolean) {
  const count = Math.ceil(w.len / 3.25)
  for (let i = 0; i <= count; i++)
    w.ledge(steel, w.len * i / count, base + height / 2, 0.055, height, 0.055)
  w.ledge(steel, w.len / 2, base + height, w.len, 0.056, 0.066)
  if (near) w.face('chainLink', 0xffffff, 0, base, w.len, height, 0, [0, 0, w.len * 12, height * 12])
}

// Three runs share their mitered corners all the way down to the field.
function seats(b: Batch, parts: Part[], p: Point[], near: boolean) {
  const outside = p.slice(2, 6), inside = [p[1], p[0], p[7], p[6]]
  const across = (j: number, t: number): Point => [
    outside[j][0] * (1 - t) + inside[j][0] * t,
    outside[j][1] * (1 - t) + inside[j][1] * t,
  ]
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 10; i++) {
      const s = i / 10, t = (i + 1) / 10, top = 37.75 - i * 0.4
      const ring = [across(j, s), across(j + 1, s), across(j + 1, t), across(j, t)]
      shell(b, parts, ring, 33.34, top, concrete, 0xaaa29a)
      const row = new Wall(b, ...across(j, t - 0.017), ...across(j + 1, t - 0.017))
      const n = j === 1 ? 1 : 3
      const span = row.len / n
      for (let a = 0; a < n; a++)
        row.ledge(0x986648, span * (a + 0.5), top + 0.05, span - 1.2, 0.09, 0.31)
    }
    const back = new Wall(b, ...outside[j], ...outside[j + 1])
    back.ledge(concrete, back.len / 2, 37.98, back.len, 0.5, 0.24)
    mesh(back, 38.22, 0.95, near)
  }
}

function service(w: Wall, left: number, right: number, doors: number[]) {
  w.ledge(0x3d3738, (left + right) / 2, 32.96, right - left, 0.94, 0.1, 0.06)
  const n = Math.ceil((right - left) / 1.25)
  for (let i = 0; i <= n; i++)
    w.ledge(red, left + i * (right - left) / n, 32.96, 0.063, 0.94, 0.09, 0.13)
  for (const u of doors) {
    w.ledge(red, u, 31.79, 0.96, 1.53, 0.08, 0.05)
    w.ledge(steel, u + 0.31, 31.93, 0.15, 0.055, 0.085, 0.12)
  }
}

function vent(w: Wall, u: number, y = 35.23, width = 0.77) {
  w.ledge(0x51565a, u, y, width, 0.65, 0.09, 0.05)
  for (let i = -3; i <= 3; i++) w.ledge(0x95999c, u, y + i * 0.09, width, 0.036, 0.06, 0.12)
}

function stands(b: Batch, parts: Part[], p: Point[], near: boolean) {
  const front = new Wall(b, ...p[2], ...p[3]), corner = new Wall(b, ...p[3], ...p[4])
  // The solid base carries the rooms under the stands. End below the lowest tier.
  shell(b, parts, p, 28.7, 33.34, concrete)
  seats(b, parts, p, near)
  const ring = [point(front, -2.1, 2.32), point(front, front.len + 0.93, 2.32),
    point(corner, corner.len + 0.92, 2.32), point(corner, corner.len, -0.15),
    p[3], point(front, -2.1, -0.15)]
  shell(b, parts, ring, 28.32, 31.14, concrete, coping)
  for (let j = 0; j < 2; j++) {
    const w = new Wall(b, ...ring[j], ...ring[j + 1])
    mesh(w, 31.14, 1.89, near)
    parts.push(volume(w, w.len / 2, 0, w.len, 0.09, 31.14, 33.03))
    w.ledge(coping, w.len / 2, 31.08, w.len, 0.16, 0.13)
  }
  if (!near) return
  for (const x of [7.8, 12.64, 21.96, 29.9]) vent(front, x)
  vent(front, 29.9, 34.46, 1.52)
  vent(corner, 3.87, 35.23)
  vent(corner, 3.87, 34.46, 1.52)
  for (const x of [10.59, 18.25, 29.51]) {
    front.ledge(steel, x, 33.73, 0.37, 0.18, 0.32, 0.21)
    front.ledge(coping, x, 33.75, 0.32, 0.14, 0.06, 0.4)
  }
  front.ledge(0x252324, 14.14, 31.88, 2.61, 1.78, 0.1, 0.06)
  front.ledge(steel, 14.14, 32.73, 2.86, 0.15, 0.16, 0.13)
  front.ledge(red, 17.12, 31.88, 1.27, 1.78, 0.11, 0.06)
  service(front, 18.42, 20.68, [18.92])
  front.ledge(0x211f20, 22.12, 32.28, 1.76, 2.5, 0.1, 0.06)
  for (let j = 0; j < 5; j++) front.ledge(steel, 22.12, 31.16 + j * 0.12, 1.66 - j * 0.12, 0.036, 0.09, 0.11)
  service(front, 23.63, 31.67, [26.86, 30.53])
  service(corner, 1.24, corner.len - 1.47, [5.84, 7.86])
}

// Diagonal path from the 41st Avenue sidewalk up to the field. The top
// of the stairs is above the smoothed terrain. Taper the landing back to it.
function fieldSteps(b: Batch, parts: Part[], w: Wall, near: boolean, access?: Access) {
  const flight = new Wall(b, ...point(w, 7.21, -7.29), ...point(w, 9.49, -5.51))
  const run = 10.45, top = 33.02, foot = 30.03
  portalSteps(flight, top, run, near, access, [0.13, flight.len - 0.13], 0x9b8474, foot)
  const half = flight.len / 2
  const center = new Wall(b, ...point(flight, half, 0), ...point(flight, half, -6.3))
  // The sidewalk is on a cross slope. Carry the bottom tread over its
  // higher side, then feather the approach below grade across the full width.
  inclinedSlab(center, 0xbfb4a6, -run - 3.1, -run, 29.25, foot, 0, flight.len, 0.23, access)
  inclinedSlab(center, 0xbfb4a6, 0, center.len, top, b.at(...point(center, center.len, 0)) - 0.17,
    0, flight.len, 0.34, access)
  for (const x of [-0.1, flight.len + 0.1]) {
    for (let i = 0; i < 12; i++)
      block(flight, parts, x, 0.2, (i + 1) * run / 12, run / 12,
        28.97, top + 0.62 - i * (top - foot) / 12, concrete, coping)
  }
  // Low return beside the entrance, below the bank north of the steps.
  block(w, parts, -3.45, 6.2, 0.22, 0.24, 28.92, 30.93, concrete, coping)
  block(w, parts, -0.47, 0.24, 0, 3.5, 28.92, 31.52, concrete, coping)
  // Stepped planter on the south side of the lower approach.
  for (let i = 0; i < 3; i++) {
    const u = 5.8 + 1.94 * i, y = 30.36 + i * 0.39
    block(w, parts, u, 1.94, 0.38, 2.24, 28.92, y, concrete, 0x79624c)
    w.ledge(coping, u, y, 1.94, 0.09, 0.24, 0.27)
    if (near) for (let j = 0; j < 12; j++) {
      const a = j * Math.PI / 6
      b.rod(0x5e6139, w.pt(u, y, -0.53), w.pt(u + Math.cos(a) * 0.5, y + (j % 2 ? 0.46 : 0.77), -0.53 + Math.sin(a) * 0.5), 0.08)
    }
  }
}

export function westSunset(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, parts: Part[] = []
  if (id === '0006051' && p.length === 8 && p[0][0] === -8621.79) stands(b, parts, p, near)
  else if (id === '0057163' && p.length === 6 && p[0][0] === -8617.2)
    fieldSteps(b, parts, new Wall(b, ...p[4], ...p[5]), near, access)
  else return
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
