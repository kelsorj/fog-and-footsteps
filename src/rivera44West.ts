import { type Batch, type Building, Wall } from './geometry'
import { archedLight, iron, ivory, panel, point, roundel, shell, shrub, tileEdge, volume, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell, transverseFlight } from './rowHouse'
import { fanlights, pairDrive, pairEntry, pairedRooms, sideDoor, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'
import { stone } from './vicenteWest'

type Home = PairHouse & {
  style: 'arches' | 'blue' | 'round' | 'high' | 'tile' | 'gold' | 'mint' | 'open' | 'ruby' | 'sage'
    | 'ivory' | 'steps' | 'planter' | 'shutters' | 'mustard' | 'twin' | 'teal'
  recess: number
  floor?: number
  run?: number
}

// West 44th, Rivera to Santiago, in street order. The low middle run
// alternates between raised cottages and grade-level covered entries.
const homes = new Map<string, Home>([
  ['0098784', { anchor: -8967.51, count: 9, edge: 8, end: 1, outline: 'plain', style: 'arches', floor: 22.18, run: 4.21, trim: 0xf9f6ef,
    paint: 0x999eac, roof: 'flat', eave: 25.44, peak: 25.87, door: 0.98, garage: 4.8, cut: 4.82, reach: 9.05,
    enamel: 0x444341, span: 2.41, width: 1.34, recess: 0.91 }],
  ['0097275', { anchor: -8968.53, count: 8, edge: 5, end: 0, outline: 'plain', style: 'blue', floor: 22.39, run: 4.21, trim: 0xf5f0e4,
    paint: 0x99a8bb, roof: 'flat', eave: 25.19, peak: 25.6, door: 6.85, garage: 3.08, cut: 3.15, reach: 8.91,
    enamel: 0xe8e0d3, span: 2.4, width: 1.34, recess: 0.87 }],
  ['0126069', { anchor: -8969.55, count: 8, edge: 0, outline: 'plain', style: 'round', floor: 23.16, run: 4.21, trim: 0xfaf6ed,
    paint: 0xede7d6, roof: 'flat', eave: 26, peak: 26.49, door: 0.96, garage: 4.8, cut: 4.88, reach: 8.3,
    enamel: 0xe3ddd2, span: 2.54, width: 1.34, recess: 1.11 }],
  ['0127738', { anchor: -8970.46, count: 14, edge: 7, end: 0, outline: 'plain', style: 'high', floor: 23.43, run: 4.21, trim: 0x672c2d,
    paint: 0xf4eee4, roof: 'flat', eave: 26.23, peak: 26.55, door: 0.91, garage: 4.74, cut: 4.78, reach: 8.23,
    enamel: 0xeee7db, span: 2.47, width: 1.34, recess: 1.04 }],
  ['0133489', { anchor: -8981.07, count: 10, edge: 6, end: 9, outline: 'plain', style: 'tile', floor: 21.13, run: 1.24, trim: 0x7f3a2f,
    paint: 0xd8d6d2, roof: 'flat', eave: 24.08, peak: 24.67, door: 0.99, garage: 5.98, cut: 6.12, reach: 8.42,
    enamel: 0xf9f5ee, span: 2.43, width: 1.34, recess: 0.73 }],
  ['0110479', { anchor: -8981.92, count: 10, edge: 6, end: 9, outline: 'plain', style: 'gold', floor: 21.46, run: 1.24, trim: 0x9ec2d4,
    paint: 0xc99f66, roof: 'flat', eave: 24.08, peak: 24.45, door: 1.32, garage: 6.04, cut: 6.13, reach: 8.6,
    enamel: 0x73452f, span: 2.48, width: 1.34, recess: 0.81 }],
  ['0113102', { anchor: -8987.59, count: 10, edge: 4, outline: 'plain', style: 'mint', floor: 21.36, run: 1.24, trim: 0xf9f6ec,
    paint: 0xbbd7a2, roof: 'gable', eave: 24.65, peak: 25.98, door: 6.24, garage: 1.72, cut: 1.76, reach: 8.8,
    enamel: 0xf6f6ee, span: 2.52, width: 1.34, recess: 0.49 }],
  ['0117432', { anchor: -8988.41, count: 10, edge: 4, end: 7, outline: 'plain', style: 'open', floor: 21.22, run: 1.24, trim: 0xf3ecde,
    paint: 0xc4b5a3, roof: 'slope', eave: 24.57, peak: 25.96, door: 5.43, garage: 1.67, cut: 1.7, reach: 9.02,
    enamel: 0x504941, span: 2.46, width: 1.34, recess: 0.41 }],
  ['0113292', { anchor: -8989.11, count: 8, edge: 4, outline: 'plain', style: 'ruby', floor: 21.27, run: 1.24, trim: 0xa5332d,
    paint: 0xf3dfab, roof: 'gable', eave: 24.65, peak: 26.16, door: 5.42, garage: 1.78, cut: 1.73, reach: 8.62,
    enamel: 0x9f2821, span: 2.43, width: 1.34, recess: 0.72 }],
  ['0095623', { anchor: -8987.83, count: 18, edge: 10, end: 13, outline: 'plain', style: 'sage', floor: 21.53, run: 1.24, trim: 0xe5dbca,
    paint: 0xa2a98a, roof: 'slope', eave: 24.88, peak: 26.03, door: 5.48, garage: 1.68, cut: 1.67, reach: 9.05,
    enamel: 0x678760, span: 2.39, width: 1.34, recess: 0.49 }],
  ['0086605', { anchor: -8975.36, count: 8, edge: 7, outline: 'plain', style: 'ivory', trim: 0xf4f2e7,
    paint: 0xedeadf, roof: 'flat', eave: 25.08, peak: 25.54, door: 1.04, garage: 5.88, cut: 5.89, reach: 8.79,
    enamel: 0xe4e1d7, span: 2.47, width: 1.34, recess: 0.51 }],
  ['0105056', { anchor: -8993.56, count: 10, edge: 4, outline: 'plain', style: 'steps', trim: 0x8a362c,
    paint: 0xeddeae, roof: 'flat', eave: 25.26, peak: 25.55, door: 1.01, garage: 5.92, cut: 5.92, reach: 8.88,
    enamel: 0xa04e43, span: 2.45, width: 1.34, recess: 0.48 }],
  ['0132230', { anchor: -8990.12, count: 12, edge: 6, outline: 'plain', style: 'planter', trim: 0xf6f1e9,
    paint: 0xaaa39c, roof: 'slope', eave: 25.66, peak: 26.93, door: 0.94, garage: 5.91, cut: 5.97, reach: 8.44,
    enamel: 0xece9e1, span: 2.41, width: 1.34, recess: 0.63 }],
  ['0103663', { anchor: -8990.91, count: 14, edge: 8, outline: 'plain', style: 'shutters', trim: 0xf9f6ee,
    paint: 0xebe9df, roof: 'slope', eave: 25.94, peak: 27.19, door: 1.01, garage: 5.98, cut: 6.03, reach: 8.47,
    enamel: 0xfaf8ed, span: 2.47, width: 1.34, recess: 0.51 }],
  ['0148517', { anchor: -8982.53, count: 4, edge: 0, outline: 'plain', style: 'mustard', trim: 0x9f4926,
    paint: 0xc89c3a, roof: 'gable', eave: 28.47, peak: 29.8, door: 5.68, garage: 1.83, cut: 1.85, reach: 8.6,
    enamel: 0xf0e5be, span: 2.43, width: 1.34, recess: 0.35 }],
  ['0133270', { anchor: -8992.35, count: 10, edge: 6, end: 9, outline: 'plain', style: 'twin', trim: 0x353337,
    paint: 0x999087, roof: 'hip', eave: 28.18, peak: 29.63, door: 5.19, garage: 2.03, cut: 2.03, reach: 8.8,
    enamel: 0xf3efea, span: 2.38, width: 1.34, recess: 0.48 }],
  ['0152662', { anchor: -8993.1, count: 6, edge: 4, outline: 'plain', style: 'teal', trim: 0xf4f0eb,
    paint: 0xf1ece2, roof: 'gable', eave: 28.0, peak: 29.13, door: 5.26, garage: 1.91, cut: 1.97, reach: 9.0,
    enamel: 0x225751, span: 2.43, width: 1.34, recess: 0.45 }],
])

const enclosure = '0007155'
export const rivera44WestSite = (id: string) => homes.has(id) || id === enclosure || id === rivera || id === santiago

function fencedSite(b: Batch, lot: Building, parts: Part[], near: boolean) {
  // The survey has a round footprint with a default nine-metre height.
  // All ten sampled roof bands are at 22.3 m. The street view only shows
  // the fence, so retain the outline and leave the use unspecified.
  shell(b, parts, lot.p, lot.base - 1, 22.29, 0x9a9286, 0xa39e91)
  const fence = new Wall(b, -8974.62, 3949.81, -8971.6, 3921.38)
  for (let k = 0; k < 10; k++) {
    const w = panel(fence, k * fence.len / 10, (k + 1) * fence.len / 10, 0)
    const y = b.at(...point(w, w.len / 2, 0))
    parts.push(volume(w, w.len / 2, 0, w.len, 0.13, y - 0.44, y + 2.24))
    if (!near) w.face('flat', 0x777373, 0, y - 0.2, w.len, 2.44)
    else {
      for (const h of [0.25, 2.08]) w.ledge(iron, w.len / 2, y + h, w.len, 0.09, 0.1, 0)
      for (let j = 0; j < 16; j++)
        w.ledge(j % 2 ? 0x766f6b : 0x8a8380, (j + 0.5) * w.len / 16, y + 1.06, 0.125, 2.36, 0.084, 0.041)
      w.ledge(0xaaa9a2, 0, y + 1.03, 0.09, 2.56, 0.14, 0.071)
      if (k === 3 || k === 6) {
        w.ledge(ivory, 1.91, y + 1.42, 0.43, 0.54, 0.041, 0.13)
        w.ledge(0x9b4132, 1.91, y + 1.57, 0.4, 0.15, 0.025, 0.16)
      }
    }
  }
}

function pickets(w: Wall, parts: Part[], near: boolean, color: number) {
  const mid = w.len / 2, base = w.b.at(...point(w, mid, 0))
  parts.push(volume(w, mid, 0, w.len, 0.094, base - 0.39, base + 0.93))
  if (!near) return
  for (const lift of [0.22, 0.71]) w.ledge(color, mid, base + lift, w.len, 0.072, 0.092, 0.012)
  const n = Math.ceil(w.len / 0.157)
  for (let i = 0; i < n; i++) {
    const x = w.len * (i + 0.5) / n
    w.ledge(color, x, base + 0.39, 0.119, 1.021, 0.054, 0.069)
    w.b.triangle('flat', color, w.pt(x - 0.061, base + 0.9, 0.096),
      w.pt(x + 0.061, base + 0.9, 0.096), w.pt(x, base + 0.987, 0.096))
  }
}

function paired(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, eave, trim } = h
  const twin = s !== 'mustard'
  const shell = twin ? { ...h, door: (h.door + 6.59) / 2, width: 6.59 - h.door + h.width } : h
  const { w, l, r } = pairedRooms(b, lot, parts, { ...shell, project: 'right' }, 0x73504a)
  if (s === 'mustard')
    pickets(new Wall(b, ...point(w, w.len - 0.09, h.reach - 1.38), ...point(w, w.len - 0.09, 0)), parts, near, 0xcbab54)
  if (!near) return
  const y = eave - 2.47, mid = r.len / 2
  const base = pairDrive(w, h, s === 'teal' ? 0xe1e4db : h.enamel, s === 'twin' ? 3 : 0)
  if (s === 'mustard') fanlights(w, h, base, 2)
  for (const door of twin ? [h.door, 6.59] : [h.door]) {
    pairEntry(w, { ...h, door }, s === 'teal' ? 'cross' : 'round')
    garageArch(w, door, h.width, base, twin ? h.paint : trim)
  }
  if (twin) {
    w.ledge(h.paint, (h.door + 6.59) / 2, base + 1.24, 0.19, 2.67, 0.21, 0.007)
    for (const x of [mid - 0.64, mid + 0.64]) windowPane(r, x, y + 0.15, 1.09, 1.76, 1, 0.062, ivory)
  } else {
    roundel(r, mid, eave + 0.66, 0.23, 14, 0.082)
    windowPane(r, mid, y + 0.02, 2.49, 1.97, 3, 0.062, trim)
    for (let i = 0; i < 7; i++)
      r.ledge(0xb08d38, mid, eave + i * 0.15, r.len - i * 0.47, 0.025, 0.032, 0.019)
    r.ledge(trim, mid, y - 0.36, r.len, 0.16, 0.21, 0.035)
    for (const x of [0.4, r.len - 0.4]) r.ledge(trim, x, y - 0.6, 0.48, 0.35, 0.56, -0.21)
    shrub(w, 3.62, 1.12, 1.39)
  }
  windowPane(l, mid, y + 0.11, 2.16, 1.87, 2, 0.065, twin ? ivory : trim)
  if (s === 'teal') l.ledge(ivory, mid, y + 0.52, 2.16, 0.075, 0.068, 0.137)
}

// Cut both recesses in the same wall. The back of the garage is the
// collision stop and the upper room spans the opening.
function openFront(b: Batch, lot: Building, parts: Part[], h: Home) {
  const { p } = lot, { door, edge, recess, eave, garage, span, paint } = h
  const end = h.end ?? edge + 1
  const w = new Wall(b, ...p[edge], ...p[end])
  const cuts = [[door, h.width, recess], [garage, span, 2.14]].sort(([a], [c]) => a - c)
  const ring = [p[edge]]
  for (const [u, width, depth] of cuts) {
    const l = u - width / 2 - 0.06, r = u + width / 2 + 0.06
    ring.push(point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0))
  }
  for (let i = end; i !== edge; i = (i + 1) % p.length) ring.push(p[i])
  shell(b, parts, ring, lot.base - 1, eave, paint)
  const base = b.at(...point(w, garage, 0))
  block(w, parts, garage, span + 0.16, 0.029, 2.23, base + 2.29, eave, paint)
  return w
}

function drive(w: Wall, h: Home) {
  const { style: s, garage, span, reach, cut } = h
  if (s === 'open' || s === 'arches') {
    const back = panel(w, 0, w.len, -2.14)
    const base = w.b.at(...point(back, garage, 0))
    back.face('flat', 0x272526, garage - span / 2, base - 0.36, span, 2.74, 0.04)
    driveway(back, garage, cut, reach + 2.14, 0xa8a09a, span)
    for (const sign of [-1, 1]) w.ledge(ivory, garage + sign * span / 2, base + 1.12, 0.09, 2.39, 0.08, 0.04)
    w.ledge(ivory, garage, base + 2.28, span + 0.19, 0.12, 0.091, 0.06)
    return base
  }
  const color = s === 'high' ? h.trim : s === 'ruby' ? 0x633931 : h.enamel
  const base = pairDrive(w, h, color, s === 'mint' ? 4 : s === 'round' ? 3 :
    ['high', 'shutters', 'ruby'].includes(s) ? 2 : 0)
  if (s === 'tile') fanlights(w, h, base, 2)
  return base
}

function upper(b: Batch, lot: Building, parts: Part[], w: Wall, h: Home, near: boolean) {
  const { style: s, paint, trim, eave, peak } = h
  const y = h.floor!
  const blue = s === 'blue', high = s === 'high'
  const mid = blue ? 3.02 : high ? 4.65 : 4.48
  const bay = projection(w, parts, mid, high ? 4.66 : 5.86, y - 0.09, eave, paint)
  roomRoof(w, parts, h, 'flat')
  if (blue || s === 'arches') {
    for (let i = -6; i <= 6; i++)
      block(bay, parts, bay.len / 2 + i * 0.32, 0.32, 0.035, 0.69, eave, peak + 0.23 - 0.009 * i * i, paint)
  }
  if (high) {
    block(w, parts, w.len / 2, w.len, -0.91, 10.48, eave, 29.7, paint)
    block(w, parts, mid, 5.12, 0.12, 4.64, eave, 30.21, paint)
    const hood = panel(bay, 0.14, bay.len - 0.14, 0.04)
    roomRoof(hood, parts, { paint, eave, peak: eave + 0.91 }, 'gable', trim, eave + 0.91, 0.78)
    if (near) {
      const third = panel(w, 0, w.len, 0.12)
      windowPane(third, mid, 27.67, 3.08, 1.26, 3, 0.077, trim)
      windowPane(panel(w, 0, w.len, -0.91), 1.04, 27.71, 0.78, 1.11, 1, 0.059, trim)
      third.ledge(trim, mid, 30.19, 5.15, 0.11, 0.12, 0.063)
      for (const sign of [-1, 1]) {
        b.rod(trim, hood.pt(hood.len / 2, eave + 0.91, 0.086), hood.pt(hood.len / 2 + sign * 2.33, eave, 0.086), 0.151)
        for (const d of [0.72, 1.54]) hood.ledge(trim, hood.len / 2 + sign * d, eave + 0.62 - d * 0.38, 0.11, 0.52, 0.111, 0.087)
      }
    }
  }
  if (!near) return
  const base = drive(w, h)
  if (high) sideDoor(w, 2.19, 0.86, trim, h.reach)
  if (s === 'round') {
    windowPane(bay, 3.79, y + 0.57, 3.35, 1.91, 4, 0.06, ivory)
    bay.ledge(ivory, 3.79, y + 1.19, 3.35, 0.07, 0.091, 0.14)
    roundel(bay, 1.05, y + 2.11, 0.23, 16, 0.09)
    balcony(panel(bay, 0.01, 1.95, 0), 1.88, y + 0.03, trim, false)
  } else if (high) {
    windowPane(bay, bay.len / 2, y + 0.46, 2.97, 1.84, 3, 0.067, trim)
    bay.ledge(trim, bay.len / 2, y + 0.16, 3.14, 0.123, 0.13, 0.071)
  } else {
    for (let j = -2; j <= 2; j++) {
      const x = bay.len / 2 + j * 0.796
      if (blue) {
        windowPane(bay, x, y + 0.73, 0.76, 1.55, 1, 0.061, ivory)
        bay.ledge(0xb09057, x, y + 2.04, 0.59, 0.24, 0.055, 0.123)
      } else archedLight(bay, x, y + 0.53, 0.735, trim)
    }
    if (blue) {
      const gate = panel(w, 0, w.len, -h.recess)
      for (let i = -4; i <= 4; i++) gate.ledge(iron, h.door + i * 0.125, y + 1.09, 0.041, 2.19, 0.05, 0.146)
      for (const x of [0.41, bay.len - 0.41]) tileEdge(panel(bay, x - 0.4, x + 0.4, 0), eave - 0.09)
      stone(w, 0, 1.77, base - 0.12, y - 0.12, false)
      stone(w, 4.38, 6.03, base - 0.12, y - 0.12, false)
    }
  }
}

function cottage(b: Batch, parts: Part[], w: Wall, h: Home, near: boolean) {
  const { style: s, door, garage, eave, peak, trim, paint } = h
  const tile = s === 'shutters' || s === 'planter'
  const roofColor = tile ? 0xaa5f41 : s === 'ruby' ? 0x8d3a32 : 0x454347
  const window = door < 4 ? 2.97 : s === 'ruby' ? 6.27 : 6.63
  const mid = s === 'open' || s === 'sage' || s === 'mint' || s === 'ruby'
  const cap = panel(w, garage - 1.64, garage + 1.64, 0.12)
  const room = panel(w, window - 1.39, Math.min(w.len, window + 1.39), 0.12)
  const y = b.at(...point(w, garage, 0))
  const lower = { eave: y + 2.51, peak: y + 3.17, paint }
  if (mid) {
    const start = garage + 1.64
    roomRoof(panel(w, start, w.len, 0.11), parts, h, 'slope', roofColor, peak - 0.24, 3.84)
    roomRoof(cap, parts, h, h.roof, roofColor, peak, 4.53)
    if (s === 'ruby') {
      const shoulder = panel(w, 4.13, w.len, 0.23)
      roomRoof(shoulder, parts, h, 'gable', paint, peak - 0.49, 0.55)
    }
  } else {
    roomRoof(w, parts, h, h.roof, roofColor, peak, 4.78)
    if (tile || s === 'ivory') {
      roomRoof(room, parts, { ...h, eave: eave - 0.17 }, 'gable', roofColor, peak + 0.17, 2.47)
      roomRoof(cap, parts, lower, s === 'ivory' ? 'slope' : 'gable', roofColor, lower.peak, 1.52)
    }
    if (s === 'steps' || s === 'gold' || s === 'tile') {
      block(w, parts, window, 2.38, 0.045, 0.34, peak - 0.04, peak + 0.17, paint)
      if (s === 'steps') block(w, parts, window, 1.36, 0.065, 0.27, peak + 0.15, peak + 0.39, paint)
    }
    if (s === 'tile' || tile || s === 'ivory') {
      block(w, parts, door, h.width + 0.19, 0.035, h.recess + 0.14, y + 2.72, eave, paint)
    }
  }
  if (s === 'steps') pickets(panel(w, 1.98, 4.6, 4.19), parts, near, trim)
  if (s === 'ivory' || s === 'planter' || s === 'shutters') {
    const front = panel(w, window - 1.27, window + 1.27, 0.25)
    const rise = s === 'ivory' ? 0.57 : 0.74
    roomRoof(front, parts, { paint, eave: y + 3.03, peak: y + 3.03 + rise }, 'gable', tile ? roofColor : trim,
      y + 3.03 + rise, 0.21)
  }
  if (!near) return
  drive(w, h)
  if (s === 'ruby') {
    for (let k = 0; k < 4; k++) w.ledge(trim, 6.49 + k * 0.259, y + 2.02, 0.059, 1.59, 0.15, 0.19)
    const top = h.floor!
    panel(w, 0, w.len, -h.recess).ledge(trim, door, top + 1.13, 1.14, 2.26, 0.093, 0.147)
  }
  if (s === 'open') for (const x of [3.44, 4.05]) {
    shrub(w, x, 1.03, 1.32)
    for (let j = 0; j < 5; j++) w.ledge(0x9b4240, x + 0.33 * Math.cos(j * 3), y + 1.17 + j * 0.088, 0.15, 0.13, 0.19, 1.16)
  }
  if (tile || s === 'tile') {
    tileEdge(cap, tile ? y + 2.46 : eave - 0.21)
    tileEdge(room, eave - 0.11)
    if (tile) tileEdge(w, eave + 0.04)
  }
  if (!h.floor) {
    pairEntry(w, h, s === 'planter' || s === 'shutters' ? 'round' : 'bars')
    if (s !== 'steps') garageArch(w, door, h.width, y + 0.23, paint, 0.48)
  }
  if (mid) {
    const small = s === 'ruby' || s === 'mint'
    windowPane(w, garage, y + 2.66, small ? 1.54 : 1.47, 1.48, 2, 0.161, trim)
    if (s === 'ruby' || s === 'mint') roundel(w, 4.14, y + 2.18, 0.36, 8, 0.119)
    if (s === 'mint') {
      for (let j = -7; j <= 7; j++) w.ledge(ivory, door + j * 0.132, y + 1.76, 0.025, 2.72, 0.06, 0.054)
      for (const lift of [0.42, 1.63, 3.1]) w.ledge(ivory, door, y + lift, 2.19, 0.048, 0.06, 0.06)
    } else {
      const right = panel(w, door + 0.83, w.len - 0.062, 0)
      windowPane(right, right.len / 2, y + 1.28, right.len - 0.06, 1.58, 2, 0.05, trim)
      if (s === 'open' || s === 'sage') windowPane(w, 4.14, y + 1.49, 0.67, 1.25, 1, 0.061, ivory)
    }
    if (s === 'ruby') {
      for (const sign of [-1, 1]) for (const dy of [-1, 1])
        b.rod(0xceba8d, w.pt(6.02, eave + dy * 0.31, 0.38), w.pt(6.02 + sign * 0.56, eave, 0.38), 0.063)
    }
    shrub(w, 3.77, 1.88, s === 'mint' ? 0.68 : 1.34)
  } else {
    if (s === 'tile') archedLight(w, window, y + 1.05, 1.85, ivory)
    else {
      const span = tile || s === 'ivory' ? 1.77 : 2.07
      windowPane(w, window, y + 1.08, span, 1.87, 2, 0.085, trim)
      if (s === 'planter') w.ledge(trim, window, y + 0.95, 2.23, 0.23, 0.46, 0.22)
      if (s === 'shutters') for (const sign of [-1, 1]) {
        w.ledge(0xc2bcaf, window + sign * 1.14, y + 2, 0.41, 1.88, 0.082, 0.045)
        for (let j = 0; j < 7; j++) w.ledge(ivory, window + sign * 1.14, y + 1.25 + j * 0.25, 0.42, 0.08, 0.09, 0.093)
      }
    }
    if (s === 'gold' || s === 'tile' || s === 'shutters') shrub(w, window, 1.87, 1.09)
  }
}

// Both corners are indexed under the cross street in the survey.
const rivera = '0096932', santiago = '0118641'

function riveraCorner(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot
  const paint = 0x51545c, trim = 0xc7c6c1, eave = 24.79
  const w = new Wall(b, ...p[5], ...p[0]), side = new Wall(b, ...p[0], ...p[1])
  shell(b, parts, p, lot.base - 1, eave, paint)
  const bay = projection(w, parts, w.len / 2, 5.46, 21.96, eave, trim)
  block(w, parts, w.len / 2, w.len, 0.019, 5.42, eave, 25.17, paint)
  block(w, parts, w.len / 2, 5.48, 0.58, 0.67, eave, 25.21, trim)
  const g = 4.02, floor = 21.98, door = 5.22
  const h = { door, paint, width: 1.34 }
  transverseFlight(side, h, parts, floor, 0.86, 4.41, 0, false, near, access)
  if (!near) return
  const base = b.at(...point(w, g, 0))
  driveway(w, g, g, 9.12, 0xb1a89c, 3.16)
  w.ledge(0x683a32, g, base + 1.11, 3.06, 2.33, 0.072, 0.042)
  for (let k = 1; k <= 4; k++) w.ledge(0x4d312b, g, base + 0.46 * k, 3.04, 0.026, 0.029, 0.081)
  for (let j = 0; j < 5; j++) windowPane(bay, 0.62 + j * 1.06, 22.69, 0.97, 1.72, 1, 0.06, 0x292834)
  const south = new Wall(b, ...p[4], ...p[5])
  for (const x of [3.45, 7.68, 9.19]) windowPane(south, x, 22.79, 0.95, 1.45, 1, 0.06, trim)
  side.ledge(0x27272b, door, floor + 1.14, 1.13, 2.28, 0.12, 0.086)
  windowPane(side, 2.33, 22.66, 1.46, 1.69, 2, 0.056, 0x30303a)
  const rear = new Wall(b, ...p[2], ...p[3])
  windowPane(rear, 2.25, 22.61, 2.59, 1.74, 2, 0.061, ivory)
}

function santiagoCorner(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const paint = 0xaaa486, trim = 0x4a4642, floor = 24.96
  const { p } = lot, wall = new Wall(b, ...p[3], ...p[4])
  const h = { width: 1.34, edge: 4, door: 6.34, recess: 1.41, reach: 8.25, eave: 30.64, paint }
  const w = streetShell(b, lot, parts, h)
  const front = panel(w, 0, 5.51, 0)
  block(w, parts, 6.34, 1.52, 0.051, 1.56, 27.41, h.eave, paint)
  block(w, parts, 2.74, 5.48, 0.39, 0.44, floor - 0.17, h.eave, paint)
  const back = panel(w, 0, w.len, -h.recess)
  avenueSteps(back, h, floor, 3.91, h.recess, near, access, 1, 0x8f5149)
  if (!near) return
  const glass = panel(front, 0, front.len, 0.39)
  for (const face of [wall, glass]) {
    for (const level of [floor, 27.68]) face.ledge(trim, face.len / 2, level, face.len + 0.89, 0.134, 0.77, 0.31)
    for (const lift of [0.18, 2.91]) {
      const y = floor + lift
      windowPane(face, face === wall ? face.len - 0.66 : 0.72, y, 1.12, 1.61, 1, 0.055, trim)
      if (face === wall) {
        for (const x of [1.22, 4.97]) windowPane(wall, x, y, 1.66, 1.61, 2, 0.065, trim)
      } else {
        windowPane(face, 4.49, y, 1.11, 1.61, 1, 0.06, trim)
        if (lift < 1) windowPane(face, 1.83, y, 1.08, 1.61, 1, 0.055, trim)
      }
    }
  }
  const base = b.at(...point(wall, 1.81, 0))
  driveway(wall, 1.81, 1.87, 7.19, 0xafa797, 2.79)
  wall.ledge(0x827762, 1.81, base + 1.13, 2.52, 2.31, 0.11, 0.066)
  for (let j = 0; j < 6; j++) wall.ledge(trim, 1.81, base + 0.22 + j * 0.37, 2.51, 0.029, 0.047, 0.112)
  shrub(w, 4.41, 2.51, 1.36)
}

export function rivera44West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const parts: Part[] = []
  const h = homes.get(lot.id)
  if (lot.id === rivera && lot.p.length === 6 && lot.p[0][0] === -8966.37)
    riveraCorner(b, lot, parts, near, access)
  else if (lot.id === santiago && lot.p.length === 6 && lot.p[0][0] === -8996.9)
    santiagoCorner(b, lot, parts, near, access)
  else if (lot.id === enclosure && lot.p.length === 20 && lot.p[0][0] === -8999.06)
    fencedSite(b, lot, parts, near)
  else if (!h || lot.p[0][0] !== h.anchor || lot.p.length !== h.count) return
  else if (h.style === 'mustard' || h.style === 'teal' || h.style === 'twin') paired(b, lot, parts, h, near)
  else {
    const w = h.style === 'arches' || h.style === 'open'
      ? openFront(b, lot, parts, h) : streetShell(b, lot, parts, h)
    if (h.floor && h.run) {
      const back = panel(w, 0, w.len, -h.recess)
      avenueSteps(back, h, h.floor, h.run, h.recess, near, access, h.door < 4 ? -1 : 1,
        h.style === 'ruby' || h.style === 'high' ? 0x9e433a : 0xb2a89d)
    }
    if (h.run === 4.21) upper(b, lot, parts, w, h, near)
    else cottage(b, parts, w, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
