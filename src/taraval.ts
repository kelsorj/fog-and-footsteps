import type { MeshLambertMaterial } from 'three'
import { roof, Wall, type Batch, type Building, type Point } from './geometry'
import { portalSteps, type Access } from './portalSteps'
import { arch, garage, iron, ivory, palm, panel, railing, ridge, shrub, slate, volume, windowPane, type Part } from './houseDetails'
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
    clay = 0x85776b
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
    for (const u of [6.21, 11.22, 16.23]) {
      const sill = ground(w, u, 0.23)
      for (const sign of [-1, 1]) {
        const pos = u + 0.48 * sign
        windowPane(w, pos, sill - 0.19, 0.96, 2.38, 1, 0.28, 0x543f35)
        w.ledge(0xb69866, pos - 0.35 * sign, sill + 1.07, 0.057, 0.27, 0.06, 0.38)
      }
    }
    for (const u of [24.4, 25.48, 26.56, 27.64]) shrub(w, u, 0.81, 2.06)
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

// The 2023 cross sections of the long wing have an almost constant
// ridge at 148 m. The ground falls over five metres toward the yard.
function classroomWing(b: Batch, { p, base }: Building, near: boolean) {
  const w = side(b, p, 7), east = side(b, p, 6)
  const eave = base + 14.81, peak = base + 18.21
  const plaster = 0xe8dfcd, trim = 0x6d5b50
  shell(b, p, base - 2, eave, plaster)
  ridge(w, -0.12, w.len, eave, peak, east.len, 0x69615b, plaster, false, 0.14)
  const mid = w.len / 2
  for (const u of [0, w.len])
    b.rod(trim, w.pt(u, eave - 0.71, 0.14), w.pt(mid, peak - 0.71, 0.14), 0.13)
  arch(w, mid, eave - 4.71, 1.56, 2.26, 0.52, 0.09, trim, slate)
  w.face('flat', trim, mid - 0.54, peak - 2.27, 1.08, 1.13, 0.16)
  if (near) {
    for (let j = 0; j < 6; j++)
      w.ledge(0x998e7c, mid, peak - 2.19 + j * 0.18, 1.03, 0.075, 0.12, 0.19)
    for (const dx of [-0.79, 0, 0.79])
      w.ledge(trim, mid + dx, eave - 3.36, 0.085, 2.68, 0.08, 0.16)
    for (const h of [2.46, 3.22, 4]) w.ledge(trim, mid, eave - h, 3.1, 0.085, 0.08, 0.17)
  }
  east.ledge(trim, east.len / 2, eave - 0.58, east.len, 0.17, 0.26, 0.13)
  for (let i = 0; i < 22; i++) {
    const u = 1.64 + 2.26 * i
    windowPane(east, u, eave - 4.33, 1.54, 2.69, 2, 0.03, 0xc2bcb2)
    if (near && i % 4 === 0) east.ledge(plaster, u - 1.14, eave - 2.49, 0.43, 4.64, 0.48, 0.17)
  }
  return peak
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
    '0118349',
    {
      garageColor: 0xf1f0ea, start: -6270.68, front: 4, wall: 0xf6f4ee,
      tile: 0x8c8982, cap: 9.95, crest: 'hipLeft',
    },
  ],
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
    { start: -6302.65, front: 3, wall: 0xe6e8e8, tile: 0x474a4b, cap: 9.76, crest: 'hipLeft' },
  ],
  [
    '0134847',
    {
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
      start: -6278.7,
      front: 4,
      wall: 0x969ca2,
      tile: 0x905242,
      cap: 9.72,
      crest: 'left',
    },
  ],
])

function house(b: Batch, lot: Building, near: boolean, style: House, access?: Access) {
  const { base, p, id } = lot
  const { front, wall, tile, cap, crest, rails, arched } = style
  const w = side(b, p, front),
    width = w.len
  const eave = base + 8.94
  const left = crest === 'left' || crest === 'hipLeft'
  const hip = crest === 'hipLeft' || crest === 'hipRight'
  const end = left ? 0 : width / 2
  const color = id === '0121069' ? 0xbec5cb : id === '0117014' ? 0xedc6a4 : wall
  const offset = id === '0136933' ? 0.53 : 0.33
  shell(b, p, base - 2.5, eave, wall)
  w.ledge(color, width * 0.25, base + 5.98, width / 2, 5.92, offset, offset / 2 - 0.01)
  w.ledge(wall, width * 0.75, base + 5.98, width / 2 - 0.07, 5.92, offset * 0.7, offset * 0.35 - 0.01)
  if (crest) {
    const x = end + width * 0.25,
      y = base + (hip ? 10.68 : 10.09)
    const span = width / 2
    ridge(w, left ? span : 0, left ? width : span, eave, base + cap, 2.34, tile, wall, true, offset + 0.15)
    if (hip) {
      const a = w.pt(end, eave, offset),
        d = w.pt(end + span, eave, offset)
      const p0 = w.pt(x - 0.61, y, -0.63),
        p1 = w.pt(x + 0.61, y, -0.63)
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
    ridge(w, 0, width, eave, base + cap, 2.38, tile, wall, true, offset + 0.16)
  }
  const shop = id === '0136933'
  const corner = id === '0118349'
  const dark = id === '0134847'
  const pale = id === '0121069'
  const fascia = 0x373942
  if (corner) w.face('flat', fascia, 0, base - 1.2, width, 4.4, 0.012)
  for (const j of [0, 1]) {
    const out = offset * (j ? 0.7 : 1)
    const u = width * (0.25 + j / 2)
    const trim = dark || corner ? fascia : ivory
    w.ledge(trim, u, eave - 0.05, width / 2, 0.1, 0.2, out)
    w.ledge(dark ? fascia : wall, u, base + 3.04, width / 2, 0.14, 0.2, out)
    for (const floor of [0, 1]) {
      const y = base + 3.74 + floor * 2.86
      const tall = corner && j === 1 && floor === 0
      const low = y - (tall ? 0.49 : 0)
      const fill = shop && !floor ? 0x865957 : pale && j && floor ? 0xb37e78 :
        dark ? 0x5b727b : shop || corner || rails === 'both' ? 0xa0aba9 : 0x70888b
      w.face('flat', trim, u - 0.92, low, 1.84, y + 1.68 - low, out + 0.025)
      w.face('flat', fill, u - 0.84, low + 0.08, 1.68, y + 1.52 - low, out + 0.04)
      w.ledge(ivory, u, (y + 1.68 + low) / 2, 0.067, y + 1.68 - low, 0.04, out + 0.059)
      if (!near) continue
      if (tall || corner || (pale && !j) || rails === 'both' || (j === 0 && !floor && rails === 'left'))
        w.ledge(trim, u, y + 0.82, 1.78, 0.046, 0.05, out + 0.063)
      if (tall) {
        for (const h of [0.08, 0.42, 1.19]) w.ledge(ivory, u, y + h, 1.65, 0.038, 0.04, out + 0.071)
        for (const dx of [-0.46, 0.46]) w.ledge(ivory, u + dx, low + 1.08, 0.036, 2.08, 0.04, out + 0.071)
      }
      if (rails === 'both' || (floor === 0 && rails === (j ? 'right' : 'left'))) {
        railing(w, u, y - 0.15, 2.02, out + 0.29)
        w.ledge(iron, u, y - 0.11, 2.02, 0.073, 0.32, out + 0.15)
      }
    }
  }
  const door = width * (corner || shop || pale || id === '0135481' ? 0.20 : 0.143)
  const step = ground(w, door, 0.1) + (corner ? 0.49 : shop ? 0.25 : 0)
  if (corner || shop)
    portalSteps(panel(w, door - 0.65, door + 0.65, 0), step, corner ? 1.05 : 0.69, near, access, [],
      corner ? 0x77726e : 0xa45c4d)
  if (arched) arch(w, door, step - 0.24, 0.8, 2.21, 0.46, 0.06, wall, 0x342e2e)
  else w.face('flat', 0x332e2b, door - 0.73, step - 0.32, 1.46, 2.78, 0.06)
  const center = width * (corner ? 0.67 : 0.643)
  const y = ground(w, center, 0.1)
  const span = width * (corner ? 0.54 : 0.609)
  if (shop) {
    windowPane(w, center, y + 0.28, span, 2.12, 3, 0.05, iron)
    windowPane(w, center - 1.7, y - 0.25, 1.03, 2.55, 1, 0.103, ivory)
    w.ledge(0x65686b, center, y + 2.65, width * 0.66, 0.59, 1.09, 0.48)
    w.ledge(0x999d99, center, y + 2.46, width * 0.66, 0.09, 0.12, 1.02)
    if (near) {
      w.ledge(0xc4b5a2, center + 0.71, y + 0.32, 2.21, 0.62, 0.43, 0.36)
      shrub(w, center + 0.68, 0.38, 1.04)
    }
  } else if (dark || pale) {
    w.face('flat', dark ? 0x343746 : ivory, center - span / 2, y - 0.26, span, 2.59, 0.04)
    for (let j = 0; j < 5; j++) {
      for (let k = 0; k < 4; k++)
        w.face('flat', dark ? 0x7b8190 : j === 3 ? 0xe7b48c : 0x949290,
          center + span * (k / 4 - 0.5) + 0.044, y - 0.15 + 0.49 * j, span / 4 - 0.088, 0.39, 0.07)
    }
  } else garage(w, center, y, span, style.garageColor ?? wall, !!style.lights)
  if (near) {
    w.face('flat', iron, door - 0.47, step, 0.94, 1.99, 0.078)
    w.ledge(0xc6a970, door + 0.32, step + 0.98, 0.06, 0.24, 0.06, 0.11)
    if (arched) {
      for (let i = -3; i <= 3; i++) w.ledge(0x251e1c, door + i * 0.184, step + 0.97, 0.033, 2.1, 0.04, 0.108)
      w.ledge(iron, door, step + 1.3, 1.35, 0.05, 0.054, 0.11)
    }
    if (!shop) {
      w.ledge(corner || dark ? fascia : wall, center, y + 2.48, span + 0.2, 0.17, 0.31, 0.12)
      if (arched) w.ledge(0x98846c, width * 0.745, y + 2.79, width * 0.5, 0.115, 0.39, 0.15)
    }
    if (shop || pale || corner || id === '0135481') shrub(w, 0.22, 0.32, corner ? 1.02 : 2.16)
    if (corner || dark) shrub(w, door + 0.81, 0.38, 0.78)
    if (id === '0124192' || id === '0117014') shrub(w, width - 0.08, 0.42, 0.68)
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
  w.face('flat', ivory, 6.61, base - 0.04, 1.38, 2.62, 0.06)
  windowPane(w, 7.3, base + 0.21, 1.2, 2.24, 1, 0.09, 0x925e4b)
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
    for (const u of [1.03, 4.07]) {
      w.ledge(ivory, u, base + 0.41, 2, 0.98, 0.15, 0.129)
      for (const dx of [-0.62, 0, 0.62])
        b.triangle('flat', ivory, w.pt(u + dx - 0.25, base + 0.89, 0.181),
          w.pt(u + dx + 0.25, base + 0.89, 0.181), w.pt(u + dx, base + 1.36, 0.181))
    }
    w.ledge(0x445661, 2.55, base + 1.63, 0.86, 1.61, 0.08, 0.152)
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
  ridge(upper, 0, upper.len, base + 8.91, base + 10.12, 2.9, plaster, plaster, false)
  for (const floor of [4.11, 6.77]) {
    windowPane(left, 1.31, base + floor, 1.67, 1.65, 3)
    for (const u of [0.71, 2.43, 4.14])
      windowPane(upper, u, base + floor, u === 2.43 ? 1.84 : 0.83, 1.65, u === 2.43 ? 2 : 1)
  }
  const sill = ground(left, 1.32)
  windowPane(left, 1.32, sill - 0.14, 2.1, 2.47, 3, 0.03, 0x696761)
  left.ledge(0x995e48, 1.32, sill + 0.03, 2.12, 0.16, 0.32, 0.16)
  w.face('flat', iron, 0.08, base - 0.31, 1.05, 2.84, 0.035)
  w.face('flat', 0x92a2a3, 0.17, base + 0.09, 0.87, 1.95, 0.093)
  w.ledge(ivory, 3, base + 0.58, 3.81, 0.13, 0.24, 0.12)
  windowPane(w, 2.99, base + 0.61, 3.72, 1.91, 4, 0.032, 0xada396)
  w.ledge(ivory, w.len / 2, base + 2.98, w.len + 0.26, 0.68, 0.91, 0.4)
  for (let j = 1; j < 5; j++) w.ledge(0xc3bdb0, j * w.len / 5, base + 2.98, 0.025, 0.65, 0.05, 0.86)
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
    front.ledge(0xaaa393, 3.61, base + 2.32, 0.32, 0.14, 0.063, 0.09)
    for (const u of [0.25, 1.17, 3.55, 4.33, 6.71, 7.63]) front.ledge(trim, u, top - 0.3, 0.12, 0.26, 0.43, 0.18)
    for (const u of [3.42, 6.04]) {
      front.ledge(trim, u, base + 2.85, 0.22, 0.28, 0.22, 0.13)
      front.ledge(0xc2bda6, u, base + 2.74, 0.12, 0.07, 0.13, 0.19)
    }
  }
  return top
}

// The two pale garage fronts west of the black house share a plan. Their
// thresholds follow the grade independently. Both gates are on the right.
function pairedGarages(b: Batch, { id, p, base }: Building, near: boolean) {
  const blue = id === '0026537'
  const w = side(b, p, blue ? 0 : 2)
  const top = base + (blue ? 5.96 : 6.03)
  const trim = blue ? 0x454854 : 0x393e44
  shell(b, p, base - 2, top, blue ? 0x67748c : 0xd6cdb9)
  w.ledge(trim, w.len / 2, top - 0.06, w.len + 0.1, 0.19, 0.65, 0.25)
  const bay = (w.len - 1.76) / 2
  for (let j = 0; j < 2; j++) {
    const u = 0.22 + bay * (0.5 + j)
    const y = ground(w, u)
    const width = bay - 0.25
    windowPane(w, w.len * (0.235 + j * 0.48), base + 3.25, bay - 0.32, 1.81, 3, 0, trim)
    w.face('flat', blue ? 0x36323d : trim, u - width / 2, y - 0.19, width, 2.54, 0.04)
    if (near) {
      if (!blue) {
        for (let k = 0; k < 5; k++)
          for (const sign of [-1, 1])
            w.face('flat', 0x928b83, u + sign * width / 4 - width * 0.214, y + k * 0.45, width * 0.428, 0.34, 0.07)
      }
      w.ledge(ivory, u, y + 1.31, 0.24, 0.33, 0.025, 0.096)
      w.ledge(0x9e443a, u, y + 1.41, 0.22, 0.06, 0.025, 0.115)
    }
  }
  const door = w.len - 0.89
  const y = ground(w, door)
  w.face('flat', iron, door - 0.59, y - 0.2, 1.18, 2.47, 0.05)
  if (near) {
    for (let i = -3; i <= 3; i++) w.ledge(trim, door + 0.155 * i, y + 1.11, 0.026, 2.24, 0.05, 0.095)
    for (const h of [0.07, 1.01, 2.12]) w.ledge(trim, door, y + h, 1.17, 0.045, 0.05, 0.105)
  }
  return top
}

function westCorner(b: Batch, { p, base }: Building, near: boolean) {
  const w = side(b, p, 4)
  const paint = 0xd5ab82, clay = 0x804e42
  shell(b, p, base - 2, base + 5.91, paint)
  ridge(w, 0, w.len, base + 5.91, base + 6.74, 2.22, clay, paint, true)
  w.ledge(ivory, w.len / 2, base + 5.91, w.len + 0.2, 0.12, 0.28, 0.19)
  w.face('flat', clay, 0, base - 1, w.len, 2.01, 0.02)
  for (const u of [1.05, 6.92]) windowPane(w, u + (u < 2 ? 0.18 : 0), base + 3.69, u < 2 ? 1.89 : 2.78, 1.74, 3)
  for (const u of [3.28, 6.68]) {
    windowPane(w, u, base + 1.06, 1.77, 1.31, 4)
    if (near) w.ledge(ivory, u, base + 1.43, 1.77, 0.04, 0.06, 0.08)
  }
  const door = ground(w, 0.95)
  windowPane(w, 0.95, door - 0.18, 1.52, 2.48, 2, 0.05, iron)
  if (near) w.ledge(ivory, 0.87, door + 1.03, 0.04, 0.4, 0.04, 0.14)
  return base + 6.74
}

// Keep the seven existing uphill garage cuts. Each pair of narrow doors
// at the west end shares a single opening in the curb.
export function taravalDrives(lots: Building[], visit: (at: Point, curb: Point, width: number) => void) {
  for (const { id, p } of lots) {
    if (id === '0026537' && p[0][0] === -9219.12) visit([-9221.95, 4188.69], [-9221.53, 4184.6], 5.72)
    if (id === '0034715' && p[0][0] === -9221.49) visit([-9214.73, 4189.42], [-9214.32, 4185.34], 5.28)
  }
}

// Positions are estimates from the intersection of sight lines in the
// October panoramas. The street trees sit between the gates and drives.
const saplings = new Map<string, [number, number, number]>([
  ['0114427', [0.02, 2.58, 3.69]],
  ['0117014', [1.87, 3.63, 3.34]],
  ['0134847', [0.1, 3.04, 3.63]],
  ['0135481', [1.18, 3.52, 3.95]],
  ['0121069', [1.09, 3.57, 4.25]],
])

function plantings(b: Batch, { id, p }: Building, parts: Part[]) {
  const tree = saplings.get(id)
  if (tree) {
    const [u, d, h] = tree
    const w = side(b, p, row.get(id)!.front)
    const y = ground(w, u, d)
    b.rod(0x614d3b, w.pt(u, y - 0.21, d), w.pt(u, y + h - 0.45, d), 0.115, 'matte', 'post')
    for (const du of [-0.27, 0.27])
      b.rod(0x86644a, w.pt(u + du, y - 0.23, d), w.pt(u + du, y + 1.39, d), 0.05, 'matte', 'post')
    for (let j = 0; j < 6; j++) {
      const x = u + 0.58 * Math.sin(j * 2.4), z = d + 0.49 * Math.cos(j * 2.4)
      const tip = w.pt(x, y + h - j * 0.26, z)
      b.rod(0x665542, w.pt(u, y + 1.66, d), tip, 0.056, 'matte', 'post')
      b.solid('crown', [0x657038, 0x505b32, 0x838245][j % 3], ...tip, 0.9, 1.02, 1.08, j)
    }
    parts.push(volume(w, u, d, 0.61, 0.15, y - 0.2, y + 1.54))
  }
  if (id === '0090482' || id === '0034715') {
    const corner = id === '0090482'
    const w = side(b, p, corner ? 4 : 2)
    const u = corner ? 7.15 : 6.99
    const y = ground(w, u, 2.9)
    palm(w, u, 2.9, corner ? 6.22 : 4.36, 0.82)
    parts.push(volume(w, u, 2.9, 0.32, 0.32, y - 0.23, y + 4))
    if (corner) {
      for (const x of [3.26, 4.48, 5.7, 6.92, 8.14]) shrub(w, x, 3.21, 0.56)
      palm(w, 4.58, 3.12, 3.47, 0.49)
      palm(w, 5.43, 3.28, 2.21, 0.36)
      parts.push(volume(w, 5.7, 3.3, 5.78, 0.91, y - 0.33, y + 0.56))
    }
  }
}

export function taravalBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const { p, id, base } = lot
  const style = row.get(id)
  const matches = (x: number, n: number) => p.length === n && p[0][0] === x
  let top: number
  if (style && matches(style.start, id === '0121069' || id === '0118349' ? 6 : 4)) top = house(b, lot, near, style, access)
  else if (id === '0036175' && matches(-6340.76, 9)) top = studio(b, lot, near, owned)
  else if (id === '0111627' && matches(-6331.6, 6)) top = storefront(b, lot)
  else if (id === '0047137' && matches(-9203.92, 4)) top = westHouse(b, lot, near)
  else if (id === '0026537' && matches(-9219.12, 4) || id === '0034715' && matches(-9221.49, 4))
    top = pairedGarages(b, lot, near)
  else if (id === '0090482' && matches(-9205.34, 6)) top = westCorner(b, lot, near)
  else if (id === '0002570' && matches(-5675.87, 8)) top = classroomWing(b, lot, near)
  else if (id === '0008903' && matches(-5660.82, 6)) top = school(b, lot, near, owned)
  else if (id === '0118579' && matches(-5633.51, 4)) {
    top = base + 5.71
    shell(b, p, base - 3, top, 0xeee4d1)
    for (const i of [2, 3]) {
      const w = side(b, p, i)
      w.ledge(0x897667, w.len / 2, top - 1.97, w.len, 0.14, 0.34, 0.16)
      if (i === 3) {
        for (const u of [0.12, w.len - 0.12])
          w.ledge(0xe6dcca, u, top - 2.71, 0.33, 5.27, 0.43, 0.13)
      }
      w.ledge(0x57473d, w.len / 2, top - 0.06, w.len + 0.52, 0.25, 1.23, 0.36)
      if (near) windowPane(w, w.len / 2, top - 1.72, w.len - 0.36, 1.41, Math.ceil(w.len / 1.75), 0.02, 0x614e46)
    }
  } else return
  const parts = [{ p, base: base - 3, top }]
  if (near) plantings(b, lot, parts)
  return parts
}
