import type { MeshLambertMaterial } from 'three'
import { roof, Wall, type Batch, type Building, type Point } from './geometry'
import { arch, garage, iron, ivory, railing, ridge, slate, windowPane } from './houseDetails'
import { lettering } from './waterfrontGeometry'

function label(
  w: Wall,
  owned: MeshLambertMaterial[],
  key: string,
  text: string,
  ink: string,
  x: number,
  y: number,
  width: number,
  height: number,
  out: number,
) {
  if (typeof document === 'undefined') return
  lettering(w.b, key, text, ink)
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, x, y, width, height, out)
}

function side(b: Batch, p: Point[], index: number) {
  return new Wall(b, ...p[index], ...p[(index + 1) % p.length])
}

function shell(b: Batch, p: Point[], lo: number, hi: number, color: number) {
  for (let i = 0; i < p.length; i++) {
    const w = side(b, p, i)
    w.face('flat', color, 0, lo, w.len, hi - lo)
  }
  roof(b, p, hi, 0x898680)
}

function ground(w: Wall, u: number, out = 0) {
  const [x, , z] = w.pt(u, 0, out)
  return w.b.at(x, z)
}

// Roof samples along the Taraval elevation run from the lower east gable
// across the assembly hall to the low flat roof at the west end.
function school(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const { p, base } = lot
  const w = side(b, p, 5)
  const stucco = 0xeee4d1,
    trim = 0x77554a,
    clay = 0x994d37
  shell(b, p, base - 3, base + 5.67, stucco)
  for (const [left, right, eave, peak] of [
    [-0.64, 2.7, 7.76, 10.04],
    [19.75, 23.26, 7.76, 10.04],
    [2.7, 19.75, 9.81, 12.04],
  ]) {
    const width = right - left
    const x = left + width / 2
    w.ledge(stucco, x, base + (5.5 + eave) / 2, width, eave - 5.5, 13.08, -6.49)
    ridge(w, left, right, base + eave, base + peak, 13.1, clay, stucco, true)
    w.ledge(trim, x, base + eave - 0.86, width, 0.13, 0.2, 0.1)
    w.ledge(0xc3ad90, x, base + eave - 0.72, width, 0.12, 0.26, 0.1)
  }
  // The Lenox Way elevation has its own arched entrance and corbels.
  const [x1, , z1] = w.pt(-0.64, 0, -13.03)
  const [x2, , z2] = w.pt(-0.64, 0, 0.05)
  const end = new Wall(b, x1, z1, x2, z2)
  end.ledge(stucco, 6.54, base + 1.29, 13.08, 8.58, 0.77, -0.385)
  const step = ground(end, 6.54, 0.1)
  arch(end, 6.54, step - 0.33, 2.17, 3.36, 2.18, 0.042, 0xb9a98d, 0x526864)
  for (const u of [0, 13.08]) {
    for (const offset of [0, 0.78])
      b.rod(trim, end.pt(u, base + 7.76 - offset, 0.115), end.pt(6.54, base + 10.04 - offset, 0.115), 0.15)
  }
  if (near) {
    for (let j = -5; j <= 5; j++)
      end.ledge(trim, 6.54 + j * 0.9, base + 8.84 - Math.abs(j) * 0.31, 0.18, 0.43, 0.4, 0.17)
    for (const u of [5.62, 7.46]) windowPane(end, u, step - 0.19, 1.83, 3.13, 1, 0.06, 0x47605c)
  }
  w.ledge(trim, 27.27, base + 5.51, 8.02, 0.17, 0.18, 0.06)
  w.ledge(stucco, 26.33, base + 6.24, 2.38, 1.15, 5.1, -6.7)
  for (const u of [6.21, 11.22, 16.23]) {
    arch(w, u, base + 1.45, 2.14, 4.53, 2.13, 0.084, 0x86786b, 0x958574)
    arch(w, u, base + 1.45, 1.81, 4.47, 1.87, 0.14, 0x6e6057, 0x433a36)
    if (!near) continue
    windowPane(w, u, base + 1.72, 2.31, 4.9, 3, 0.2, 0x927b60)
    for (const y of [2.39, 3.32, 4.26, 5.24]) w.ledge(0x94765d, u, base + y, 2.2, 0.055, 0.06, 0.28)
    w.ledge(trim, u, base + 1.64, 3.55, 0.21, 0.28, 0.2)
  }
  if (near) {
    label(w, owned, 'west-portal-school', 'WEST PORTAL SCHOOL', '#4a3834', 6.2, base + 9.02, 10.1, 0.68, 0.16)
    for (const x of [24.66, 26.9, 29.14]) windowPane(w, x, base + 2.58, 1.18, 1.45, 2)
    for (const u of [4.53, 20.17, 22.4]) {
      const v = u < 8 ? 2.55 : 3.96
      const y = ground(w, u, v)
      const fork = w.pt(u, y + 8.5, v)
      b.rod(0x564334, w.pt(u, y - 0.25, v), fork, 0.43, 'matte', 'post')
      for (const dir of [-1, 1]) {
        const tip = w.pt(u + dir * 1.72, y + 11.5 + dir, v + dir * 0.5)
        b.rod(0x564334, w.pt(u, y + 5.8, v), tip, 0.23, 'matte', 'post')
        b.solid('crown', dir < 0 ? 0x35523a : 0x405b39, ...tip, 5.4, 4.36, 5.3, u)
      }
      b.solid('crown', 0x314d35, ...w.pt(u, y + 13.55, v), 6.7, 4.4, 5.8, v)
    }
  }
  return base + 12.04
}

// The main roof is almost flat behind the first three meters. The short
// cap over the two bays changes direction and pitch from lot to lot.
type House = {
  start: number
  front: number
  wall: number
  tile: number
  cap: number
  crest?: 'left' | 'right' | 'hipLeft' | 'hipRight'
  rails?: 'both' | 'left' | 'right'
  arched?: boolean
  garageColor?: number
  lights?: boolean
}
const row = new Map<string, House>([
  [
    '0114427',
    {
      start: -6323.94,
      front: 2,
      wall: 0xeddccc,
      tile: 0x57585a,
      cap: 9.65,
      crest: 'hipRight',
      rails: 'both',
      arched: true,
    },
  ],
  ['0124192', { start: -6317.94, front: 3, wall: 0xa3a17c, tile: 0x595853, cap: 9.64, crest: 'right', arched: true }],
  ['0117014', { start: -6308.68, front: 2, wall: 0xeed5b7, tile: 0x915a46, cap: 9.57, rails: 'left', arched: true }],
  [
    '0136933',
    { garageColor: 0x494a4c, start: -6302.65, front: 3, wall: 0xe6e8e8, tile: 0x474a4b, cap: 9.76, crest: 'hipLeft' },
  ],
  [
    '0134847',
    {
      garageColor: 0x969aa8,
      lights: true,
      start: -6295.04,
      front: 3,
      wall: 0x565b62,
      tile: 0x41464d,
      cap: 9.62,
      rails: 'right',
    },
  ],
  [
    '0135481',
    { garageColor: 0x948e83, lights: true, start: -6287.43, front: 3, wall: 0xe1d1ba, tile: 0x876151, cap: 9.98 },
  ],
  [
    '0121069',
    {
      garageColor: 0xe3ded5,
      lights: true,
      start: -6278.7,
      front: 4,
      wall: 0x969ca2,
      tile: 0x905242,
      cap: 9.72,
      crest: 'left',
    },
  ],
])

function house(b: Batch, lot: Building, near: boolean, style: House) {
  const { base, p, id } = lot
  const { front, wall, tile, cap, crest, rails, arched } = style
  const w = side(b, p, front),
    width = w.len
  const eave = base + 8.94
  const left = crest === 'left' || crest === 'hipLeft'
  const hip = crest === 'hipLeft' || crest === 'hipRight'
  const end = left ? 0 : width / 2
  const color = id === '0121069' ? 0xbec5cb : wall
  const offset = id === '0136933' ? 0.53 : 0.33
  shell(b, p, base - 2.5, eave, wall)
  w.ledge(color, width * 0.25, base + 5.98, width / 2, 5.92, offset, offset / 2 - 0.01)
  w.ledge(wall, width * 0.75, base + 5.98, width / 2 - 0.07, 5.92, offset * 0.7, offset * 0.35 - 0.01)
  if (crest) {
    const x = end + width * 0.25,
      y = base + (hip ? 10.68 : 10.09)
    const span = width / 2
    ridge(w, left ? span : 0, left ? width : span, eave, base + cap, 3.18, tile, wall, true)
    if (hip) {
      const a = w.pt(end, eave, offset),
        d = w.pt(end + span, eave, offset)
      const p0 = w.pt(x - 0.42, y, -1.06),
        p1 = w.pt(x + 0.42, y, -1.06)
      const q0 = w.pt(end, eave, -3.3),
        q1 = w.pt(end + span, eave, -3.3)
      b.quad('flat', tile, a, d, p1, p0)
      b.triangle('flat', tile, q0, a, p0)
      b.triangle('flat', tile, d, q1, p1)
      b.quad('flat', tile, p0, p1, q1, q0)
    } else {
      w.ledge(color, x, eave - 0.12, span, 0.31, offset, offset / 2)
      ridge(w, end, end + span, eave, y, 3.12, tile, color, false, offset + 0.035)
      if (near) windowPane(w, x, eave + 0.12, 0.42, 0.61, 2, offset + 0.04)
    }
  } else {
    ridge(w, 0, width, eave, base + cap, 3.24, tile, wall, true)
  }
  for (const j of [0, 1]) {
    const out = offset * (j ? 0.7 : 1)
    const u = width * (0.25 + j / 2)
    w.ledge(ivory, u, eave - 0.05, width / 2, 0.1, 0.2, out)
    for (const floor of [0, 1]) {
      const y = base + 3.74 + floor * 2.86
      windowPane(w, u, y, 1.88, 1.7, 2, out)
      if (near && (rails === 'both' || (floor === 0 && rails === (j ? 'right' : 'left'))))
        railing(w, u, y - 0.15, 2.02, out + 0.23)
    }
  }
  const door = width * 0.143
  const step = ground(w, door, 0.1)
  if (arched) arch(w, door, step - 0.24, 0.8, 2.21, 0.46, 0.06, wall, 0x342e2e)
  else w.face('flat', 0x332e2b, door - 0.73, step - 0.32, 1.46, 2.78, 0.06)
  const center = width * 0.643
  const y = ground(w, center, 0.1)
  garage(w, center, y, width * 0.609, style.garageColor ?? wall, !!style.lights)
  if (id === '0136933') w.ledge(0x777d7d, center, y + 2.65, width * 0.65, 0.34, 0.95, 0.45)
  if (near) {
    w.face('flat', iron, door - 0.47, step, 0.94, 1.99, 0.078)
    w.ledge(0xc6a970, door + 0.32, step + 0.98, 0.06, 0.24, 0.06, 0.11)
    w.ledge(wall, center, y + 2.48, width * 0.64, 0.17, 0.31, 0.12)
  }
  return base + (hip ? 10.68 : crest ? 10.09 : cap)
}

// The glazed screen turns up 16th Avenue. A thin fin rises above the
// brick panel at the party wall, separate from the broad 9 m roof.
function studio(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const { p, base } = lot
  const w = side(b, p, 8)
  const brick = 0xa3604b,
    blue = 0x35678e
  shell(b, p, base - 2, base + 8.97, ivory)
  w.ledge(ivory, 4.44, base + 8.93, 9.12, 0.19, 1.34, 0.46)
  w.ledge(0xe2d9c8, 8.77, base + 6.16, 0.29, 13, 3.4, -1.18)
  w.face('flat', brick, 6.03, base - 0.2, 2.57, 8.43, 0.04)
  w.face('flat', iron, 6.61, base + 0.22, 1.38, 2.82, 0.06)
  w.ledge(ivory, 4.35, base + 8.24, 8.72, 0.12, 0.59, 0.23)
  const center = w.pt(7.3, base + 6.88, 0.076)
  const rim = (n: number) =>
    w.pt(7.3 + 0.55 * Math.cos((n * Math.PI) / 12), base + 6.88 + 0.55 * Math.sin((n * Math.PI) / 12), 0.076)
  for (let i = 0; i < 24; i++) {
    b.triangle('flat', slate, center, rim(i), rim(i + 1))
    b.rod(ivory, rim(i), rim(i + 1), 0.085, 'matte', 'post')
  }
  for (const index of [5, 6, 7, 8]) {
    const pane = side(b, p, index)
    const width = index === 8 ? 5.1 : pane.len
    if (index === 5 || index === 6) {
      pane.face('flat', brick, 0, base - 1, width, 6.27, 0.023)
      windowPane(pane, width / 2, base + 5.62, width, 2.47, Math.ceil(width), 0.06)
      pane.ledge(ivory, width / 2, base + 5.32, width, 0.56, 0.86, 0.37)
      if (near) windowPane(pane, width / 2, base + 1.75, width - 0.32, 3.22, Math.ceil(width / 1.3), 0.03, iron)
      continue
    }
    pane.face('flat', index === 8 ? ivory : brick, 0, base - 1, width, 4.32, 0.023)
    windowPane(pane, width / 2, base + 3.29, width, 4.84, Math.round(width / 1.06), 0.08)
    if (near) {
      for (const y of [4.41, 5.65, 7.01]) pane.ledge(ivory, width / 2, base + y, width, 0.086, 0.14, 0.19)
      pane.ledge(ivory, width / 2, base + 3.26, width, 0.21, 0.53, 0.23)
      if (index !== 8) windowPane(pane, width / 2, base + 1.23, width - 0.31, 1.85, Math.ceil(width / 1.4), 0.035, iron)
    }
  }
  windowPane(w, 2.55, base + 0.47, 5.08, 2.76, 5, 0.054, iron)
  w.face('flat', 0x20272c, 2.04, base - 0.4, 1.02, 3.04, 0.14)
  w.ledge(blue, 2.54, base + 3.31, 5.24, 1, 0.98, 0.49)
  if (near) {
    label(w, owned, 'taraval-karate', 'OYAMA KARATE', '#ffcf57', 0.22, base + 2.95, 4.65, 0.71, 1)
    for (let j = 0; j <= 5; j++) w.ledge(ivory, 0.04 + j, base + 5.72, 0.093, 5, 0.27, 0.23)
    w.ledge(ivory, 2.91, base + 1.05, 0.055, 0.36, 0.06, 0.19)
  }
  return base + 12.66
}

function storefront(b: Batch, lot: Building) {
  const { base, p } = lot
  const w = side(b, p, 4),
    left = side(b, p, 2)
  const plaster = 0xf1deca
  const [x, , z] = w.pt(w.len - 0.03, 0, -1.53)
  // The projecting footprint is only one storey high.
  shell(b, p, base - 2, base + 3.27, plaster)
  shell(b, [...p.slice(0, 4), [x, z]], base + 3.26, base + 8.91, plaster)
  const upper = new Wall(b, ...p[3], x, z)
  ridge(upper, 0, upper.len, base + 8.91, base + 10.12, 2.9, 0x696461, plaster, false)
  for (const floor of [4.11, 6.77]) {
    windowPane(left, 1.31, base + floor, 1.67, 1.65, 3)
    for (const u of [0.71, 2.43, 4.14])
      windowPane(upper, u, base + floor, u === 2.43 ? 1.84 : 0.83, 1.65, u === 2.43 ? 2 : 1)
  }
  garage(left, 1.32, ground(left, 1.32), 2.17, 0x555358, false)
  w.face('flat', iron, 0.08, base - 0.31, 1.05, 2.84, 0.035)
  windowPane(w, 2.99, base + 0.61, 3.72, 1.91, 4, 0.032, 0xada396)
  w.ledge(ivory, w.len / 2, base + 2.98, w.len + 0.26, 0.68, 0.91, 0.4)
  return base + 10.12
}

// Three clear views show the paired upper lights. The lower opening is
// in deep shade, so keep its interior plain.
function westHouse(b: Batch, { p, base }: Building, near: boolean) {
  const top = base + 7.11
  const front = side(b, p, 0)
  const wall = 0x282830,
    trim = 0x17191e
  shell(b, p, base - 3, top, wall)
  front.ledge(trim, front.len / 2, top - 0.08, front.len + 0.34, 0.18, 0.72, 0.28)
  for (const u of [2.13, 5.75]) {
    windowPane(front, u, base + 3.98, 2.31, 1.79, 3, 0, trim)
  }
  front.face('flat', 0x14151a, 2.04, base - 0.48, 5.38, 3.45, 0.02)
  front.ledge(wall, 4.73, base + 3.04, 5.64, 0.18, 0.28, 0.13)
  if (near) {
    for (const u of [0.25, 1.17, 3.55, 4.33, 6.71, 7.63]) front.ledge(trim, u, top - 0.3, 0.12, 0.26, 0.43, 0.18)
    for (const u of [3.42, 6.04]) {
      front.ledge(trim, u, base + 2.85, 0.22, 0.28, 0.22, 0.13)
      front.ledge(0xc2bda6, u, base + 2.74, 0.12, 0.07, 0.13, 0.19)
    }
  }
  return top
}

export function taravalBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const { p, id, base } = lot
  const style = row.get(id)
  const matches = (x: number, n: number) => p.length === n && p[0][0] === x
  let top: number
  if (style && matches(style.start, id === '0121069' ? 6 : 4)) top = house(b, lot, near, style)
  else if (id === '0036175' && matches(-6340.76, 9)) top = studio(b, lot, near, owned)
  else if (id === '0111627' && matches(-6331.6, 6)) top = storefront(b, lot)
  else if (id === '0047137' && matches(-9203.92, 4)) top = westHouse(b, lot, near)
  else if (id === '0008903' && matches(-5660.82, 6)) top = school(b, lot, near, owned)
  else if (id === '0118579' && matches(-5633.51, 4)) {
    top = base + 5.71
    shell(b, p, base - 3, top, 0xeee4d1)
    for (const i of [2, 3]) {
      const w = side(b, p, i)
      w.ledge(0x57473d, w.len / 2, top - 0.06, w.len + 0.52, 0.25, 1.23, 0.36)
      if (near) windowPane(w, w.len / 2, top - 1.72, w.len - 0.36, 1.41, Math.ceil(w.len / 1.75), 0.02, 0x614e46)
    }
  } else return
  return [{ p, base: base - 3, top }]
}
