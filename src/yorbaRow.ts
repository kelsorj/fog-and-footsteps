import { type Batch, type Building, Wall } from './geometry'
import { arch, hip, iron, ivory, panel, point, railing, roundel, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { approach, pickets, saddle } from './escondido'
import { driveway } from './forestView'
import { block, gate, projection } from './surveyDetails'
import { recordProfile } from './surveyLevels'

// 38th to 39th. Both corners on 39th and the adjoining house on
// 38th are indexed on the avenues. Use the actual garage edge.
type Site = [anchor: number, count: number, edge: number, color: number, eave: number, peak: number]
const sites = new Map<string, Site>([
  ['0138350', [-8568.69, 4, 3, 0xb2a9a7, 32.28, 33.17]],
  ['0091733', [-8560.91, 10, 6, 0xe9e5ca, 32.68, 33.83]],
  ['0136485', [-8552.18, 4, 2, 0xb48b55, 32.96, 34.19]],
  ['0137268', [-8545.77, 6, 3, 0xe2dfdf, 33.29, 34.03]],
  ['0108047', [-8524.46, 8, 7, 0xded5bd, 33.85, 34.19]],
  ['0140141', [-8524.52, 6, 4, 0xe4d6af, 34.02, 35.12]],
  ['0135176', [-8584.55, 4, 2, 0xe7d5ad, 31.69, 32.14]],
  ['0112563', [-8595.59, 6, 1, 0xafa89c, 31.73, 32.87]],
  ['0095714', [-8587.87, 6, 1, 0x908f78, 31.97, 33.15]],
  ['0124767', [-8580.52, 10, 1, 0xccc4b4, 32.31, 33.28]],
  ['0102770', [-8573.22, 10, 1, 0xe1cfb0, 32.42, 33.14]],
  ['0107276', [-8565.84, 10, 1, 0xebe8df, 32.51, 33.78]],
  ['0111336', [-8558.35, 10, 1, 0xd6afa0, 32.78, 33.82]],
  ['0135862', [-8550.02, 6, 1, 0xbeb7a8, 33.24, 34.98]],
  ['0131894', [-8546.62, 4, 3, 0xd6cbb7, 33.53, 35.05]],
  ['0043873', [-8531.04, 8, 0, 0xadb49a, 33.47, 35.19]],
  ['0119767', [-8528.12, 10, 1, 0xebe5b4, 33.77, 35.06]],
  ['0106259', [-8520.69, 11, 0, 0xd3b4a8, 33.7, 34.44]],
])
export function yorbaRowSite(id: string) {
  return sites.has(id)
}

const slate = 0x504e50, burgundy = 0x723f3f
export function shutters(w: Wall, x: number, y: number, span: number, color: number, ornament = false) {
  windowPane(w, x, y, span, 1.74, 2)
  for (const side of [-1, 1]) {
    const u = x + side * (span / 2 + 0.26)
    w.ledge(color, u, y + 0.87, 0.47, 1.73, 0.105, 0.08)
    for (const h of [0.22, 1.49]) w.ledge(ornament ? ivory : color, u, y + h, 0.48, 0.055, 0.06, 0.136)
    if (ornament) for (const h of [0.47, 0.85, 1.23]) w.ledge(ivory, u, y + h, 0.14, 0.14, 0.05, 0.15)
  }
}

function arcade(w: Wall, x: number, width: number, color: number, rise = 0.51) {
  const y = w.b.at(...point(w, x, 0))
  arch(w, x, y - 0.26, width / 2, 2.69 - rise, rise, 0.08, color, iron)
  for (let i = -4; i <= 4; i++) {
    const h = 2.46 - rise + rise * Math.sqrt(1 - (i / 5) ** 2)
    w.ledge(0x77716c, x + width * i / 10, y + h / 2 - 0.09, 0.03, h, 0.07, 0.129)
  }
}

function hipped(w: Wall, parts: Part[], eave: number, peak: number, color = slate) {
  hip(w, w.len, 6.8, eave, peak - eave, color)
  parts.push(volume(w, w.len / 2, -2.47, w.len * 0.21, 1.8, eave, peak))
}

// The outlines on the south side trace the projecting upper rooms.
// Retreat the lower face to the seam behind the overhang. Keep the
// rear wings from the original footprint, including the end corner.
type Pair = [garage: number, door: number, cut: number, depth: number, paint: number, shutter?: number]
const south = new Map<string, Pair>([
  ['0112563', [2.24, -1.64, 1.99, 5.95, ivory, ivory]],
  ['0095714', [2.21, -1.71, 2.35, 5.62, 0x777860, 0xbeaf96]],
  ['0124767', [2.03, -1.74, 1.17, 5.51, ivory, ivory]],
  ['0102770', [-1.87, 1.88, -0.91, 5.73, burgundy]],
  ['0107276', [-2.03, 1.81, -1.03, 5.57, 0x999694, 0xb6b5af]],
  ['0111336', [-2.01, 1.66, -1.53, 5.49, 0x9d6954, 0xa7715b]],
  ['0135862', [2.25, -1.65, 2.78, 5.66, 0xb1a38c, 0x7f766a]],
  ['0119767', [-2.16, 1.57, -1.62, 5.44, 0xe7ddbd, ivory]],
  ['0106259', [-2.04, 1.62, -1.86, 5.39, 0xc2a697, ivory]],
])
function paired(w: Wall, lot: Building, parts: Part[], site: Site, spec: Pair, near: boolean) {
  const { id, p } = lot
  const [, , edge, paint, eave, peak] = site
  const [drive, door, cut, depth, garage, shutter] = spec
  const b = w.b, seam = p[edge === 1 ? 0 : 10]
  const setback = Math.hypot(seam[0] - p[edge][0], seam[1] - p[edge][1])
  const lower = panel(w, 0, w.len, -setback)
  const back = edge === 1 ? p.slice(3) : p.slice(2, 10)
  const soffit = eave - 3.02
  const recess = id === '0119767' ? 1.16 : id === '0102770' ? 0.84 : 0
  const front = [seam]
  if (recess) front.push(point(lower, door - 0.69, 0), point(lower, door - 0.69, -recess),
    point(lower, door + 0.69, -recess), point(lower, door + 0.69, 0))
  front.push(point(lower, w.len, 0), ...back)
  shell(b, parts, front, lot.base - 0.97, soffit, paint)
  shell(b, parts, p, soffit, eave, paint)
  const parapet = id === '0102770' || id === '0106259'
  const gable = id === '0135862' || id === '0107276' || id === '0119767'
  const end = back[back.length - 1]
  const left = panel(lower, -Math.hypot(seam[0] - end[0], seam[1] - end[1]), 0, 0)
  if (parapet) block(w, parts, w.len / 2, w.len, 0, 3.78, eave, peak, paint)
  else if (gable) saddle(w, parts, eave, peak, 6.81, slate, paint)
  else hipped(w, parts, eave, peak, id === '0095714' ? 0x948678 : slate)
  if (id === '0135862' || id === '0095714')
    saddle(left, parts, eave, eave + 0.8, 6.59, id === '0095714' ? 0x948678 : slate, paint, true)
  else if (id !== '0102770') hip(left, left.len, 6.27, eave, 0.68, slate)
  if (id === '0112563') {
    const side = new Wall(b, ...p[2], ...p[3])
    // The hipped street bay wraps around the corner and meets the
    // rear roof above the two pairs of windows on 39th.
    const rear = panel(side, 4.89, side.len, 0)
    hipped(rear, parts, eave, peak)
    side.ledge(paint, 5.42, eave + 0.71, 0.72, 1.45, 0.73, -1.64)
    side.ledge(iron, 5.42, eave + 1.47, 0.61, 0.14, 0.51, -1.64)
    const garden = panel(side, side.len, side.len + 2.14, -0.13)
    block(garden, parts, 1.07, 2.14, 0, 0.19, lot.base - 0.46, 28.32, paint)
    if (near) {
      arch(garden, 1.09, 25.53, 0.57, 1.84, 0.49, 0.088, paint, ivory)
      for (const [u, h, width] of [[1.04, 29.54, 1.92], [6.67, 30.39, 1.05], [13.37, 29.65, 1.58],
        [6.67, 27.12, 1.04], [12.59, 27.17, 1.19]]) windowPane(side, u, h, width, h < 29 ? 1.29 : 31.33 - h, u < 2 ? 3 : 2)
      for (let j = 0; j < 14; j++) shrub(side, 0.47 + j, 0.76, 1.02)
    }
  }
  if (!near) return
  approach(lower, drive, cut, depth + setback, garage, 2.57, !['0111336', '0119767'].includes(id))
  const floor = b.at(...point(lower, door, 0))
  driveway(lower, door, door, depth - 1.01, id === '0111336' ? 0x977661 : 0xb6ab9c, 1.28)
  const balcony = id === '0095714' || id === '0124767' || id === '0112563'
  if (balcony || id === '0135862' || id === '0107276')
    arcade(lower, door, balcony ? 1.86 : 1.5, balcony ? ivory : paint, id === '0095714' ? 0.39 : balcony ? 0.89 : 0.28)
  else if (id === '0111336' || id === '0106259') gate(lower, door, 1.46, iron, true)
  else {
    lower.face('flat', iron, door - 0.61, floor - 0.16, 1.22, 2.37, 0.04 - recess)
    lower.ledge(0x50392b, door, floor + 1.07, 0.95, 2.08, 0.051, 0.063 - recess)
  }
  if (shutter) shutters(drive < 0 ? w : lower, door, eave - 2.44, 1.41, shutter)
  else windowPane(w, door, eave - 2.44, 1.33, 1.75, 1)
  windowPane(drive < 0 ? lower : w, drive, eave - 2.57, id === '0112563' ? 2.91 : 2.24, 2.03, 3)
  if (balcony) {
    railing(lower, door, eave - 2.71, 2.61, 0.43, id === '0112563' ? ivory : iron)
    lower.ledge(paint, door, eave - 2.77, 2.73, 0.13, 0.67, 0.27)
  }
  if (id === '0102770') {
    for (let j = 0; j < 9; j++) w.ledge(paint, 0.31 + 0.41 * j, peak - 0.34, 0.36, 0.7 + 0.06 * Math.min(j, 8 - j), 0.12, 0.05)
    for (const u of [-2.72, -1.87, -1.02]) lower.ledge(0xe4ceba, u, floor + 0.86, 0.69, 1.67, 0.04, 0.109)
    shrub(lower, -3.39, 1.03, 2.35)
  }
  if (id === '0135862') windowPane(w, 2.08, eave + 0.13, 0.54, 0.56, 1, 0.12)
  if (id === '0111336') {
    for (const u of [-0.19, 3.02]) {
      driveway(lower, u, u, depth - 0.96, 0x9b5e4d, 0.81)
      for (const v of [1.15, 3.2]) b.solid('crown', 0x9b9483, ...lower.pt(u, floor + 0.13, v), 0.42, 0.33, 0.56)
    }
  }
  if (id === '0112563') {
    const y = b.at(...point(lower, drive, 0))
    for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++)
      lower.ledge(0xa19787, drive + i * 0.84, y + j * 0.55 + 0.25, 0.73, 0.39, 0.04, 0.111)
    for (let j = -3; j <= 3; j++) {
      const u = door + j * 0.21
      for (const dir of [-1, 1]) b.rod(ivory, lower.pt(u - dir * 0.09, floor + 0.22, 0.19),
        lower.pt(u + dir * 0.09, floor + 1.42, 0.19), 0.023)
    }
  }
  if (id === '0111336' || id === '0107276') w.ledge(garage, door, eave - 2.54, 1.96, 0.13, 0.45, 0.14)
  if (id !== '0095714') w.ledge(paint, 0.07, eave + 0.58, 0.63, 1.26, 0.74, -1.42)
  for (let j = 0; j < 4; j++) w.ledge(paint, (j + 0.5) * w.len / 4, soffit - 0.086, 0.21, 0.17, 0.54, -0.19)
}

function north(w: Wall, lot: Building, parts: Part[], site: Site, near: boolean) {
  const { p, id } = lot, b = w.b
  const [, , , paint, eave, peak] = site
  const grey = id === '0138350', white = id === '0137268', cedar = id === '0136485'
  const cream = id === '0091733', raised = white || id === '0140141'
  const door = grey ? 5.48 : white ? 1.87 : cedar ? 1.82 : 1.94
  const drive = grey ? 2.13 : cream ? 5.98 : cedar ? 5.82 : 5.71
  const base = lot.base - 1.1, soffit = eave - 3.06
  let lower = w, upper = w
  if (raised) {
    const e = site[2]
    lower = panel(w, 0, 7.61, -0.79)
    const body = [point(lower, 0, 0), point(lower, lower.len, 0), ...p.slice(white ? 1 : 2, e)]
    shell(b, parts, body, base, soffit, paint)
    shell(b, parts, p, soffit, eave, paint)
  } else {
    const depth = grey ? 1.39 : cedar ? 0.92 : 0.74
    const face = panel(w, door - 0.69, door + 0.69, -depth)
    const ring = [p[site[2]], point(w, door - 0.69, 0), point(face, 0, 0), point(face, 1.38, 0),
      point(w, door + 0.69, 0), ...p.slice(site[2] + 1), ...p.slice(0, site[2])]
    shell(b, parts, ring, base, soffit, paint)
    shell(b, parts, p, soffit, eave, paint)
    upper = projection(w, parts, door, 3.59, soffit, eave, paint)
    if (cream) {
      for (const dir of [-1, 1]) {
        for (let j = 0; j < 6; j++) {
          const h = 0.25 * (1 - Math.sqrt(1 - ((j + 0.5) / 6) ** 2))
          w.ledge(paint, door + dir * (j + 0.5) * 0.115, soffit - h / 2, 0.116, h + 0.02, depth, -depth / 2)
        }
      }
    }
    if (near) {
      const floor = b.at(...point(face, 0.69, 0))
      face.face('flat', cream ? 0x827968 : 0x50443b, 0.16, floor - 0.24, 1.06, 2.42, 0.055)
      face.ledge(ivory, 1, floor + 1.04, 0.1, 0.12, 0.09, 0.096)
    }
  }
  const x = raised ? door : 1.795
  if (grey || white) {
    block(upper, parts, x, upper.len, 0, 4.25, eave, peak, paint)
    upper.ledge(paint, x, peak, upper.len, 0.14, 0.21)
  } else {
    const roof = cream ? 0x8c5747 : slate
    hipped(upper, parts, eave, peak, roof)
    hip(panel(lower, 3.67, 7.54, 0), 3.87, 6.53, eave, 0.95, roof)
    lower.ledge(paint, 3.78, eave + 0.71, 0.57, 1.48, 0.78, -1.65)
    lower.ledge(iron, 3.78, eave + 1.45, 0.43, 0.16, 0.46, -1.65)
  }
  if (!near) return
  if (raised) {
    if (white) gate(lower, door, 1.43, iron, true)
    else arcade(lower, door, 1.42, paint, 0.37)
  }
  const [cut, run] = grey ? [1.64, 7.49] : cream ? [4.45, 7.19] : cedar ? [4.64, 7.44]
    : white ? [5.66, 7.75] : [5.84, 8.2]
  approach(lower, drive, cut, run, grey ? 0x47526a : white ? 0xaaa8a4 : 0xe7dfd4, 2.6, !cream && !cedar)
  driveway(lower, door, door, run - 1.35, 0xb8ac9d, 1.21)
  if (white || grey) {
    const floor = b.at(...point(lower, drive, 0))
    for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++)
      lower.ledge(white ? 0xe4e1df : 0x354456, drive + j * 0.84, floor + 0.27 + i * 0.56, 0.73, 0.38, 0.04, 0.106)
    windowPane(upper, x, eave - 2.39, grey ? 1.24 : 1.48, 1.69, grey ? 1 : 2)
  } else {
    if (cedar) for (let j = 0; j < 17; j++) upper.ledge(0x96683f, x, soffit + 0.09 + j * 0.175, upper.len, 0.044, 0.047, 0.012)
    shutters(upper, x, eave - 2.4, 1.36, cedar ? burgundy : ivory)
    for (const u of [0.43, 3.21]) upper.ledge(paint, u, soffit - 0.12, 0.44, 0.24, 0.56, -0.2)
  }
  windowPane(lower, drive, eave - 2.49, grey || cedar ? 2.13 : 1.98, 1.86, grey || cedar ? 3 : 2)
  if (cream || cedar) {
    const y = b.at(...point(lower, drive, 0))
    lower.ledge(0xaba598, drive, y + 1.07, 0.032, 2.32, 0.037, 0.102)
    if (cedar) for (const u of [drive - 0.57, drive + 0.57])
      lower.ledge(0xe1d7c2, u, y + 1.09, 0.56, 1.08, 0.09, 0.104)
  }
  if (cedar || cream || white) for (const u of [0.42, 3.01, 3.62]) {
    const y = b.at(...point(lower, u, 1.84))
    if (cedar) lower.ledge(0x874234, u, y + 0.14, 0.78, 0.38, 3.49, 1.84)
    shrub(lower, u, 1.01, white ? 0.84 : 1.61)
    shrub(lower, u, 2.58, white ? 0.97 : 1.26)
  }
  if (cedar) shrub(lower, 7.37, 0.93, 2.91)
}

function corner(w: Wall, lot: Building, parts: Part[], site: Site, near: boolean) {
  const { p, id } = lot, b = w.b
  const [, , , paint, eave, peak] = site
  const base = lot.base - 1.19, west = id === '0135176'
  const side = west ? new Wall(b, ...p[3], ...p[0]) : new Wall(b, ...p[6], ...p[7])
  if (west) {
    shell(b, parts, p, base, peak, paint)
    pickets(panel(side, -1.56, 18.89, 1.91), parts, near)
    block(side, parts, 15.92, 7.84, -0.22, 0.12, base, 27.74, 0x6e3835)
    if (!near) return
    for (const u of [8.51, 9.04]) side.ledge(0x989690, u, 32.78, 0.23, 1.31, 0.25, -2.41)
    approach(w, 5.53, 3.56, 5.19, paint, 3.86, true)
    gate(w, 1.64, 1.47, 0x706969, true)
    windowPane(w, 1.74, 28.93, 1.38, 1.81, 2)
    w.ledge(ivory, 1.74, 28.87, 1.83, 0.16, 0.56, 0.21)
    w.face('flat', 0xd5cfc4, 3.44, 28.97, 4.32, 1.78, 0.022)
    windowPane(w, 6.39, 28.99, 1.43, 1.74, 2, 0.04)
    side.face('flat', 0xd9d5c9, 0, 28.97, side.len, 1.78, 0.024)
    for (const u of [0.88, 6.41]) windowPane(side, u, 29.02, 1.31, 1.65, 2, 0.05)
    windowPane(side, 6.41, 26.89, 1.04, 1.31, 2)
  } else {
    // The small rear wing is carried above the garden on posts.
    shell(b, parts, [p[0], p[1], p[6], p[7]], base, eave, paint)
    shell(b, parts, p.slice(2, 6), 30.96, eave, 0xcfc5b6)
    for (const u of [0.28, 3.21]) {
      parts.push(volume(side, -u, -2.21, 0.23, 0.23, base, 31))
      b.post(ivory, ...side.pt(-u, base, -2.21), 31 - base, 0.22)
    }
    block(w, parts, 5.87, 3.78, 0, 4.85, eave, peak, paint)
    const fence = panel(side, -7.88, 0, 0.15)
    block(fence, parts, fence.len / 2, fence.len, 0, 0.15, base, 29.43, burgundy)
    if (!near) return
    for (let j = 0; j < 34; j++) fence.ledge(0x772f35, 0.12 + j * 0.23, 28.82, 0.19, 1.41 + 0.11 * (j % 3), 0.12, 0.05)
    windowPane(new Wall(b, ...p[4], ...p[5]), 1.87, 31.72, 2.07, 1.43, 3)
    approach(w, 2.12, 2.08, 7.42, burgundy, 2.64)
    const floor = b.at(...point(w, 2.12, 0))
    for (let k = 0; k <= 5; k++) w.ledge(ivory, 2.12, floor + 0.45 * k, 2.66, 0.069, 0.064, 0.111)
    for (let k = -1; k < 3; k++) w.ledge(ivory, 1.68 + 0.88 * k, floor + 1.1, 0.065, 2.29, 0.064, 0.111)
    gate(w, 5.94, 1.44, iron, true)
    driveway(w, 5.94, 5.94, 5.9, 0xb6aa94, 1.38)
    w.ledge(0x737572, 5.94, 29.35, 0.93, 2.07, 0.044, 0.16)
    for (const u of [5.69, 6.18]) for (const y of [28.85, 29.87])
      w.ledge(iron, u, y, 0.28, 0.72, 0.05, 0.19)
    shutters(w, 5.91, 31.36, 1.42, burgundy, true)
    shutters(w, 0.98, 31.36, 1.35, burgundy, true)
    for (const y of [28.97, 31.44]) shutters(side, 4.86, y, 1.32, burgundy, true)
    shutters(side, 11.19, 31.44, 1.36, burgundy, true)
    side.ledge(burgundy, 11.17, 33.33, 2.39, 0.11, 0.55, 0.2)
    for (const u of [0.39, 4.43, 7.31]) shrub(w, u, 1.12, 3.71)
    for (const u of [0.46, 2.21, 3.47, 6.85, 10.54]) shrub(side, u, 1.06, 1.33)
  }
}

export function yorbaRow(b: Batch, lot: Building, near: boolean) {
  const { p, id } = lot, site = sites.get(id)
  if (!site || site[0] !== p[0][0] || site[1] !== p.length) return
  const [, , e, paint, eave, peak] = site
  const w = new Wall(b, ...p[e], ...p[(e + 1) % p.length])
  const parts: Part[] = [], pair = south.get(id)
  if (pair) paired(w, lot, parts, site, pair, near)
  else if (id === '0108047' || id === '0135176') corner(w, lot, parts, site, near)
  else if (id === '0043873') {
    shell(b, parts, p, lot.base - 0.86, eave - 3.04, 0x814735)
    shell(b, parts, p, eave - 3.04, eave, paint)
    hipped(w, parts, eave, peak, 0x62554c)
    if (near) {
      arcade(w, 1.19, 1.38, 0xdec5b6, 0.26)
      for (const u of [3.59, 6.44]) approach(w, u, u - 0.14, 5.44, ivory)
      for (const u of [0.16, 2.07, 5.01, 7.96]) for (let i = 0; i < 17; i++)
        w.ledge(0xd7aca0, u, 27.78 + i * 0.154, 0.29, 0.021, 0.037, 0.016)
      shutters(w, 2.07, 31.13, 1.63, ivory)
      windowPane(w, 5.91, 30.71, 2.18, 2.32, 2)
      railing(w, 5.91, 30.6, 3.41, 0.41, ivory)
      w.ledge(paint, 5.91, 30.53, 3.64, 0.13, 0.63, 0.25)
    }
  } else if (id === '0131894') {
    shell(b, parts, p, lot.base - 0.97, eave, paint)
    const wing = projection(w, parts, 5.44, 3.97, eave - 3.11, eave, paint)
    saddle(wing, parts, eave, peak, 6.31, slate, paint)
    saddle(panel(w, 0, 3.46, 0), parts, eave, 34.31, 6.61, slate, paint, true)
    if (near) {
      const floor = b.at(...point(w, 1.68, 0))
      arch(w, 1.68, floor - 0.26, 0.86, 2.32, 0.31, 0.08, 0x906953, 0x362926)
      w.ledge(paint, 2.25, floor + 0.29, 0.54, 1.09, 0.24, 0.129)
      for (const u of [1.15, 1.63]) for (const y of [0.45, 1.51])
        w.ledge(0x463639, u, floor + y, 0.41, 0.89, 0.06, 0.14)
      approach(w, 5.48, 6.08, 5.57, 0xd3c4aa)
      driveway(w, 1.68, 1.68, 5.97, 0xcbb499, 1.45)
      roundel(wing, 1.99, eave + 0.34, 0.19, 10, 0.13)
      windowPane(wing, 1.99, eave - 2.51, 2.3, 1.94, 3)
      windowPane(w, 1.73, eave - 2.42, 1.21, 1.78, 2)
      for (const u of [0.36, 3.61]) wing.ledge(0x8b6d53, u, eave - 3.27, 0.38, 0.37, 0.56, -0.21)
    }
  } else north(w, lot, parts, site, near)
  lot.top = peak
  return recordProfile(lot, parts)
}
