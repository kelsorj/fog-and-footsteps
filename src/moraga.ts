import { Wall, type Batch, type Building, type Point } from './geometry'
import { bay, point, panel, railing, shell, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { moragaFronts, moragaRow } from './moragaRow'
import plans from './moragaPlans.json'

const sites = new Map(Object.entries(plans))
const charcoal = 0x42454a,
  zinc = 0x726f6d,
  silver = 0xd6d3c9,
  frame = 0x24292e

// Three stepped roofs on two source records. The western section fills the
// missing part of the second parcel. Keep the survey keys and validate every
// original point before replacing either ring.
export function moragaPlan(lot: Building) {
  const site = sites.get(lot.id)
  if (
    !site ||
    site.source.length !== lot.p.length ||
    !site.source.every(([x, z], i) => lot.p[i][0] === x && lot.p[i][1] === z)
  )
    return
  return { ...lot, p: site.p as Point[], top: Math.max(...site.sections.map((s) => s[2])) }
}

function garageAt(i: number, width: number) {
  return i === 0 ? width * 0.43 : i === 1 ? width * 0.71 : width * 0.32
}

export function moragaDrives(lots: Building[], visit: (at: Point, curb: Point, width: number) => void) {
  // The south curb follows the segment from 9th to 10th. Both rows
  // must meet it even where the face of a garage is slightly skewed.
  const dxRoad = -94.13 / Math.hypot(94.13, 9.65)
  const dzRoad = -9.65 / Math.hypot(94.13, 9.65)
  const drive = (u: number, v: number, width: number) => {
    const distance = (u + 5543.58) * dzRoad - (v - 3100.22) * dxRoad - 4.35
    visit([u, v], [u - dzRoad * distance, v + dxRoad * distance], width)
  }
  for (const lot of lots) {
    const spans = moragaFronts(lot)
    if (spans) {
      for (const { edge, doors } of spans) {
        const [x, z] = lot.p[edge],
          [a, c] = lot.p[(edge + 1) % lot.p.length]
        const length = Math.hypot(a - x, c - z)
        for (const u of doors) drive(x + ((a - x) * u) / length, z + ((c - z) * u) / length, 2.83)
      }
      continue
    }
    const site = sites.get(lot.id)
    if (!site || site.p !== lot.p) continue
    const [, [x, z], [a, c]] = lot.p
    const length = Math.hypot(a - x, c - z),
      dx = (a - x) / length,
      dz = (c - z) / length
    for (const [k, [from]] of site.sections.entries()) {
      const width = (site.sections[k + 1]?.[0] ?? length) - from
      const t = from + garageAt(site.sections.length === 1 ? 0 : k + 1, width)
      const u = x + dx * t,
        v = z + dz * t
      drive(u, v, 3.83)
    }
  }
}

function glass(w: Wall, u: number, width: number, y: number, h: number, count: number) {
  const left = u - width / 2
  w.ledge(frame, u, y + h / 2, width, h, 0.086, 0.05)
  for (let j = 0; j < count; j++) {
    const x = left + (j * width) / count
    w.face('flat', 0x34526b, x + 0.045, y + 0.07, width / count - 0.09, h - 0.14, 0.099)
    w.face('flat', 0x567991, x + 0.045, y + h * 0.55, width / count - 0.09, h * 0.45 - 0.07, 0.102)
  }
}

// Each projecting frame has its own side glazing and a solid soffit.
function projection(
  parts: Part[],
  w: Wall,
  u: number,
  width: number,
  top: number,
  color: number,
  near: boolean,
) {
  const l = u - width / 2,
    r = u + width / 2
  const [left, front, right] = bay(
    w,
    [
      [l, 0],
      [l, 0.86],
      [r, 0.86],
      [r, 0],
    ],
    top - 6.48,
    top - 0.12,
    color,
    parts,
  )
  for (const y of [top - 5.94, top - 3.02]) {
    glass(front, width / 2, width - 0.52, y, 2.34, 2)
    if (near) for (const side of [left, right]) glass(side, 0.44, 0.63, y, 2.29, 1)
  }
}

function front(w: Wall, index: number, top: number, parts: Part[], near: boolean) {
  const n = w.len,
    corner = index === 0,
    center = index === 1
  const garage = garageAt(index, n)
  const entry = center ? 2.28 : n - 1.91
  const grade = (u: number) => w.b.at(...point(w, u, 0.12))
  const floor = grade(garage),
    door = grade(entry)
  const band = top - 6.55
  w.face('flat', corner ? zinc : charcoal, 0, band - 5, n, 5, 0.014)
  const lintel = Math.min(floor + 2.5, band - 0.18)
  w.face('flat', frame, garage - 1.84, floor - 0.36, 3.68, lintel - floor + 0.42, 0.033)
  if (near) {
    const h = (lintel - floor + 0.18) / 5
    for (let j = 0; j < 5; j++) {
      const y = floor - 0.24 + j * h
      w.face('flat', 0x63554e, garage - 1.74, y, 3.48, h - 0.026, 0.055)
      if (j === 0)
        for (const offset of [-1.26, 1.26])
          w.face('flat', 0xb4b4ab, garage + offset - 0.12, y + 0.31, 0.24, 0.11, 0.066)
    }
    w.ledge(frame, entry, (band + door) / 2 - 0.1, 2.84, band - door + 0.2, 0.15, 0.11)
    const face = panel(w, entry - 1.28, entry + 1.28, 0.2)
    glass(face, 1.28, 2.52, door, 2.37, 3)
    face.ledge(0xcac7b9, 1.57, door + 1.06, 0.04, 0.55, 0.05, 0.14)
    w.ledge(0xbdb9af, entry, door - 0.09, 2.82, 0.3, 0.61, 0.29)
    w.ledge(frame, entry, band - 0.1, 3.1, 0.16, 0.82, 0.39)
  }
  projection(parts, w, garage, 3.94, top, center ? silver : charcoal, near)
  if (index === 2) projection(parts, w, entry - 0.35, 3.61, top, charcoal, near)
  else {
    w.ledge(center ? charcoal : zinc, entry, top - 3.22, 3.34, 6.38, 0.16, 0.1)
    const wall = panel(w, entry - 1.52, entry + 1.52, 0.19)
    for (const y of [top - 6.18, top - 3.24]) {
      glass(wall, 1.52, 2.86, y, 2.57, 3)
      if (near) railing(wall, 1.52, y, 1.85, 0.32)
    }
  }
  if (corner) for (const y of [top - 5.9, top - 3]) glass(w, 1.03, 1.5, y, 2.27, 1)
  w.ledge(frame, n / 2, top, n, 0.11, 0.29, 0.04)
}

// USGS 2023 first returns give the absolute terrace and penthouse levels.
// Bay arrangement follows the February 2024 and October 2026 street images.
export function moragaCorner(b: Batch, lot: Building, near: boolean) {
  const site = sites.get(lot.id)
  if (!site || site.p !== lot.p) return moragaRow(b, lot, near)
  const { p } = lot,
    parts: Part[] = []
  const w = new Wall(b, ...p[1], ...p[2])
  const base = Math.min(lot.base, ...p.map((v) => b.at(...v))) - 1
  for (const [k, [from, top, peak]] of site.sections.entries()) {
    const to = site.sections[k + 1]?.[0] ?? w.len
    const index = site.sections.length === 1 ? 0 : k + 1
    const a = from === 0 ? p[1] : point(w, from, 0),
      d = to === w.len ? p[2] : point(w, to, 0)
    const l = from === 0 ? p[0] : point(w, from, -13.42),
      r = to === w.len ? p[3] : point(w, to, -13.42)
    const section = new Wall(b, ...a, ...d)
    shell(b, parts, [l, a, d, r], base, top, silver, 0xc4c0b8)
    const back = point(w, from, -11.53),
      edge = point(w, from, -3.03)
    shell(b, parts, [back, edge, point(w, to, -3.03), point(w, to, -11.53)], top, peak, 0xaca9a4, 0xe2dfd8)
    front(section, index, top, parts, near)
    if (!index) {
      const end = new Wall(b, ...l, ...a)
      projection(parts, end, 2.68, 3.49, top, 0x969490, near)
      projection(parts, end, 11.15, 3.46, top, 0x969490, near)
      for (const y of [top - 8.95, top - 5.93, top - 2.97]) glass(end, 8.18, 1.19, y, 2.2, 1)
      glass(end, 10.76, 1.25, top - 8.95, 2.2, 1)
    }
    if (near) {
      const penthouse = new Wall(b, ...edge, ...point(w, to, -3.03))
      for (const frac of [0.23, 0.73]) glass(penthouse, penthouse.len * frac, 2.3, top + 0.47, 2.07, 2)
      const rear = new Wall(b, ...r, ...l)
      for (const y of [top - 5.74, top - 2.74])
        for (const frac of [0.26, 0.74]) glass(rear, rear.len * frac, 2.5, y, 1.94, 2)
    }
  }
  return recordProfile(lot, parts)
}
