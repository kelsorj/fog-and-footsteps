import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, iron, ivory, panel, point, railing, shell, shrub, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, projection, stoop } from './surveyDetails'
import { avenueSteps, roomRoof, streetShell, turningSteps } from './rowHouse'
import { pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'gold' | 'lemon' | 'double' | 'lattice' | 'porch' | 'gray' | 'mission' |
    'diamond' | 'cypress' | 'dormer' | 'yellow' | 'mint' | 'olive' | 'sand' |
    'teal' | 'clay' | 'mustard' | 'rose' | 'bow' | 'gallery' | 'irving'
}

const homes = new Map<string, Home>([
  ['0154614', { anchor: -8660.39, count: 6, edge: 0, end: 3, outline: 'plain', style: 'gold', trim: 0xdbb676,
    paint: 0xf0e6d9, roof: 'flat', eave: 30.61, peak: 31.1, door: 4.48, garage: 2.21, cut: 2.2, reach: 10.5,
    enamel: 0xbc914e, span: 2.74, width: 1.34, recess: 0 }],
  ['0152153', { anchor: -8670.51, count: 6, edge: 2, end: 5, outline: 'plain', style: 'lemon', trim: 0xfbf7e7,
    paint: 0xe6df9f, roof: 'flat', eave: 30.64, peak: 31.13, door: 3.42, garage: 5.72, cut: 5.81, reach: 10.6,
    enamel: 0xede8d8, span: 2.74, width: 1.34, recess: 0 }],
  ['0122939', { anchor: -8659.27, count: 6, edge: 0, outline: 'plain', style: 'double', trim: 0xede8df,
    paint: 0xb4aca3, roof: 'flat', eave: 29.9, peak: 30.28, door: 6.57, garage: 1.48, cut: 1.48, reach: 7.74,
    enamel: 0xc2b6a3, span: 2.31, width: 1.34, recess: 0.84 }],
  ['0099978', { anchor: -8678.95, count: 4, edge: 2, outline: 'plain', style: 'lattice', trim: 0xf4e8da,
    paint: 0x817469, roof: 'gable', eave: 28.81, peak: 30.11, door: 3.66, garage: 0, cut: 0, reach: 12.4,
    enamel: 0x887a64, span: 0, width: 1.34, recess: 0 }],
  ['0144693', { anchor: -8660.1, count: 6, edge: 5, outline: 'plain', style: 'porch', trim: 0xebe7dd,
    paint: 0xa8acae, roof: 'gable', eave: 30.45, peak: 31.9, door: 1.16, garage: 2.98, cut: 3.0, reach: 12.12,
    enamel: 0xd8dad9, span: 2.43, width: 1.34, recess: 0 }],
  ['0154627', { anchor: -8666.53, count: 8, edge: 0, end: 3, outline: 'plain', style: 'gray', trim: 0xe4ded1,
    paint: 0xada797, roof: 'slope', eave: 31.04, peak: 32.34, door: 6.23, garage: 2.08, cut: 2.14, reach: 12.47,
    enamel: 0x607188, span: 2.55, width: 1.34, recess: 0.32 }],
  ['0135883', { anchor: -8675.95, count: 8, edge: 6, outline: 'plain', style: 'mission', trim: 0xeee4cc,
    paint: 0xdcbe7b, roof: 'flat', eave: 30.72, peak: 33.26, door: 6.39, garage: 2.18, cut: 2.22, reach: 12.74,
    enamel: 0xd0b574, span: 2.65, width: 1.34, recess: 0 }],
  ['0108461', { anchor: -8681.95, count: 8, edge: 4, end: 7, outline: 'plain', style: 'diamond', trim: 0xeee4dc,
    paint: 0xd3c4b8, roof: 'slope', eave: 30.94, peak: 32.54, door: 0, garage: 4.38, cut: 4.61, reach: 12.2,
    enamel: 0x74302b, span: 2.61, width: 1.34, recess: 0 }],
  ['0113361', { anchor: -8682.77, count: 8, edge: 4, end: 7, outline: 'plain', style: 'cypress', trim: 0x783531,
    paint: 0xd6d1bb, roof: 'slope', eave: 30.89, peak: 32.33, door: 0, garage: 3.68, cut: 3.89, reach: 12.3,
    enamel: 0x514b3e, span: 3.03, width: 1.34, recess: 0 }],
  ['0103534', { anchor: -8681.11, count: 6, edge: 4, outline: 'plain', style: 'dormer', trim: 0xe3e5e3,
    paint: 0x454959, roof: 'slope', eave: 30.43, peak: 31.94, door: 3.68, garage: 5.85, cut: 6.01, reach: 11.39,
    enamel: 0xe7e7df, span: 2.41, width: 1.34, recess: 0 }],
  ['0138231', { anchor: -8681.62, count: 4, edge: 2, outline: 'plain', style: 'yellow', trim: 0xebe2d4,
    paint: 0xdec183, roof: 'gable', eave: 31.14, peak: 31.84, door: 5.84, garage: 2.72, cut: 2.89, reach: 11.99,
    enamel: 0xeee6d6, span: 2.31, width: 1.34, recess: 0.94 }],
  ['0103562', { anchor: -8682.41, count: 8, edge: 6, outline: 'plain', style: 'mint', trim: 0xe0ded6,
    paint: 0x8fae93, roof: 'gable', eave: 31.03, peak: 31.73, door: 6.16, garage: 2.81, cut: 2.9, reach: 12.16,
    enamel: 0xf3eee8, span: 2.36, width: 1.34, recess: 0.81 }],
  ['0073749', { anchor: -8683.2, count: 9, edge: 6, outline: 'plain', style: 'olive', trim: 0xe1dbcc,
    paint: 0x8b8973, roof: 'flat', eave: 31.09, peak: 31.61, door: 5.74, garage: 2.42, cut: 2.59, reach: 11.92,
    enamel: 0xbeb09a, span: 2.28, width: 1.34, recess: 0.55 }],
  ['0086487', { anchor: -8684.0, count: 16, edge: 10, outline: 'plain', style: 'sand', trim: 0x4e433f,
    paint: 0xbda994, roof: 'gable', eave: 31.34, peak: 32.13, door: 5.72, garage: 2.53, cut: 2.74, reach: 11.95,
    enamel: 0xe2dfd7, span: 2.19, width: 1.34, recess: 0.48 }],
  ['0103758', { anchor: -8684.73, count: 12, edge: 6, outline: 'plain', style: 'teal', trim: 0xe6ebe7,
    paint: 0x599ca3, roof: 'flat', eave: 31.22, peak: 31.95, door: 5.68, garage: 2.71, cut: 2.9, reach: 11.92,
    enamel: 0xcfd9da, span: 2.39, width: 1.34, recess: 0.93 }],
  ['0053828', { anchor: -8685.52, count: 9, edge: 7, outline: 'plain', style: 'clay', trim: 0xb9a68e,
    paint: 0xe3dacb, roof: 'slope', eave: 31.22, peak: 32.39, door: 5.61, garage: 2.55, cut: 2.61, reach: 12.17,
    enamel: 0xd4c4a9, span: 2.45, width: 1.34, recess: 0.34 }],
  ['0101936', { anchor: -8674.07, count: 8, edge: 7, outline: 'plain', style: 'mustard', trim: 0x37526b,
    paint: 0xb68948, roof: 'hip', eave: 30.94, peak: 31.72, door: 1.79, garage: 5.57, cut: 5.31, reach: 12.4,
    enamel: 0x3d5b71, span: 2.49, width: 1.34, recess: 0.52 }],
  ['0081922', { anchor: -8691.29, count: 8, edge: 2, end: 7, outline: 'plain', style: 'rose', trim: 0x726358,
    paint: 0xddcdb8, roof: 'flat', eave: 31.52, peak: 32.28, door: 6.09, garage: 3.37, cut: 3.5, reach: 12.5,
    enamel: 0xd6cdbd, span: 2.77, width: 1.34, recess: 0.53 }],
  ['0098691', { anchor: -8692.07, count: 12, edge: 7, end: 11, outline: 'plain', style: 'bow', trim: 0xeceadd,
    paint: 0xe6e5db, roof: 'flat', eave: 31.64, peak: 32.23, door: 0, garage: 2.86, cut: 2.68, reach: 12.79,
    enamel: 0xe8e1d4, span: 2.48, width: 1.34, recess: 0 }],
  ['0085361', { anchor: -8673.68, count: 14, edge: 1, outline: 'plain', style: 'gallery', trim: 0x485156,
    paint: 0xdfd9c1, roof: 'flat', eave: 33.95, peak: 34.42, door: 0, garage: 5.49, cut: 5.49, reach: 7.69,
    enamel: 0xd1c4a8, span: 2.62, width: 1.34, recess: 0 }],
  ['0100769', { anchor: -8684.95, count: 8, edge: 1, end: 4, outline: 'plain', style: 'irving', trim: 0xefe9da,
    paint: 0xb2b095, roof: 'flat', eave: 34.09, peak: 34.55, door: 13.02, garage: 7.42, cut: 7.42, reach: 7.94,
    enamel: 0xd4c8b6, span: 2.46, width: 1.34, recess: 2.97 }],
])

const brick = 0x963f38
const gray = 0x514d48

function service(w: Wall, x: number, color: number) {
  const y = w.b.at(...point(w, x, 0))
  w.ledge(gray, x, y + 1.1, 0.92, 2.27, 0.07, 0.04)
  w.ledge(color, x, y + 1.1, 0.85, 2.22, 0.07, 0.09)
  windowPane(w, x, y + 1.07, 0.71, 1.02, 2, 0.14, ivory)
}

// The two houses at the north end mirror one another. The upper sash
// sits behind the turn while the other room projects over the drive.
function twins(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, paint, trim, door, garage } = h
  const right = h.style === 'gold', y = 27.12
  roomRoof(w, parts, h, 'flat')
  const room = projection(w, parts, garage, 3.93, y - 0.2, h.peak, paint)
  turningSteps(w, h, parts, y, right, right ? 0x968e83 : brick, near, access, true, 1.1)
  if (!near) return
  pairDrive(w, h, right ? 0xf1ecdf : ivory, right ? 0 : 3)
  w.face('flat', right ? iron : ivory, door - 0.43, y, 0.86, 2.06, 0.035)
  w.ledge(trim, door, y + 2.19, 1.28, 0.09, 0.86, 0.42)
  windowPane(w, right ? 6.27 : 1.51, y + 0.44, 1.69, 1.61, 2, 0.03, trim)
  windowPane(room, 1.965, y + 0.53, 2.53, 1.68, 3, 0.04, trim)
  if (!right) railing(room, 1.965, y + 0.54, 2.63, 0.25)
  else for (const wall of [w, room]) wall.ledge(trim, wall.len / 2, eave - 0.33, wall.len, 0.088, 0.1, 0.06)
}

// Two very different timber porches. The first has an open centre
// between the screens. Next door only the narrow hood reaches the street.
function lattice(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { door, trim, paint, eave } = h, y = 26.43
  roomRoof(panel(w, -0.06, w.len + 0.06, 1.34), parts, h, 'gable')
  stoop(w, door, 2.07, y, 2.5, near, access, brick)
  for (const x of [1.32, w.len - 1.32]) {
    block(w, parts, x, 2.53, 1.14, 1.18, 23.72, y + 0.73, 0x723e34)
    if (!near) continue
    windowPane(w, x, y + 0.67, 1.84, 1.28, 2)
    for (const s of [-1, 1]) w.ledge(trim, x + s * 1.17, y + 1.57, 0.13, 1.74, 0.16, 1.08)
    for (let j = -10; j <= 10; j++) {
      const offset = j * 0.18
      const a = Math.max(0, -1.14 - offset), b = Math.min(1.29, 1.14 - offset)
      if (b <= a) continue
      for (const sign of [-1, 1]) w.b.rod(trim, w.pt(x + sign * (offset + a), y + 0.74 + a, 1.08),
        w.pt(x + sign * (offset + b), y + 0.74 + b, 1.08), 0.057, 'matte', 'box')
    }
    shrub(w, x, 3.45, 2.02)
  }
  if (!near) return
  w.ledge(trim, door, eave, w.len, 0.16, 0.17, 1.31)
  w.ledge(paint, door, eave + 0.41, 1.63, 0.51, 0.1, 1.36)
  for (let i = 0; i < 4; i++) w.ledge(gray, door, eave + 0.26 + i * 0.1, 1.36, 0.056, 0.09, 1.43)
  w.face('flat', 0x835438, door - 0.48, y, 0.96, 2.08, 0.05)
  driveway(w, door, door, h.reach, 0xb29c89, 2.08)
}

function porch(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const p = lot.p, front = new Wall(b, ...p[3], ...p[4]), entry = new Wall(b, ...p[5], ...p[0])
  const w = panel(entry, 0, entry.len, -4.38), y = 27.6
  shell(b, parts, [p[1], p[2], p[3], p[4], point(w, w.len, 0)], lot.base - 1, h.eave, h.paint)
  roomRoof(panel(front, -0.05, front.len + 2.34, 0.4), parts, h, 'gable')
  roomRoof(panel(entry, -0.18, entry.len + 0.12, -1.67), parts,
    { ...h, eave: 29.91 }, 'gable', gray, 30.57, 2.89)
  avenueSteps(w, h, y, 3.89, 4.38, near, access, 1, 0xaaa399)
  if (!near) return
  for (const x of [0.11, entry.len - 0.19]) w.ledge(ivory, x, y + 0.51, 0.15, 3.64, 0.15, 2.54)
  pairDrive(front, h, ivory, 3)
  service(front, 0.58, ivory)
  windowPane(front, 2.91, 27.91, 2.87, 1.91, 3, 0.07)
  w.face('flat', brick, h.door - 0.47, y, 0.94, 2.11, 0.12)
}

// The curved parapet stands forward of the roof. The landing turns over
// a brick cheek wall alongside the garage, leaving its opening clear.
function mission(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, peak, paint, door } = h, y = 27.63
  roomRoof(panel(w, 0.07, w.len - 0.07, -0.22), parts, h, 'gable', gray, peak - 0.4)
  const mid = w.len / 2
  const heights = [0, 0.51, 0.61, 0.76, 1.02, 1.08, 1.49, 1.76, 2.01, 2.23, 2.39, 2.49, peak - eave]
  for (const s of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const x = mid + s * mid * (1 - j / 12), end = x - s * mid / 12
      const a = w.pt(x, eave + heights[j], 0.09), c = w.pt(end, eave + heights[j + 1], 0.09)
      const b = w.pt(x, eave - 0.04, 0.09), d = w.pt(end, eave - 0.04, 0.09)
      w.b.triangle('flat', paint, a, b, c)
      w.b.triangle('flat', paint, b, d, c)
      w.b.rod(0xb09255, a, c, 0.11, 'matte', 'box')
    }
  }
  turningSteps(panel(w, 3.03, w.len, 0), { ...h, door: door - 3.03, paint: 0x863f35 },
    parts, y, false, 0x9a5b49, near, access, false, 1.1)
  if (!near) return
  pairDrive(w, h, h.enamel, 2)
  windowPane(w, 1.93, 27.88, 2.42, 1.53, 4)
  for (let i = 0; i < 6; i++) w.ledge(gray, mid, 31.34 + i * 0.15, 0.23, 0.063, 0.06, 0.17)
  arch(w, door, y, 0.72, 1.76, 0.73, 0.063, 0xd1b173, 0x392b25)
  shrub(w, 6.14, 2.99, 2.55)
}

function raised(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, trim, paint, eave, garage } = h
  const gallery = style === 'gallery', white = style === 'bow', diamond = style === 'diamond'
  const edge = gallery ? 13 : white ? 5 : 2
  const side = new Wall(w.b, ...lot.p[edge], ...lot.p[(edge + 1) % lot.p.length])
  if (white) {
    block(side, parts, side.len / 2, side.len, 0.85, 1.47, 30.04, 30.21, h.paint)
    if (near) for (const x of [0.076, side.len - 0.076])
      side.ledge(h.paint, x, 28.37, 0.16, 3.45, 0.15, 0.74)
  }
  const y = gallery ? 27.71 : white ? 27.86 : 27.59
  avenueSteps(side, { ...h, door: side.len / 2, width: Math.min(1.56, side.len - 0.09) },
    y, 3.89, 4.23, near, access)
  roomRoof(w, parts, h, h.roof)
  if (gallery) {
    const room = projection(w, parts, 1.52, 3.08, 30.24, h.peak, paint)
    const deck = projection(side, parts, side.len / 2, side.len, 30.16, 30.39, paint)
    block(side, parts, side.len / 2, side.len, 0.61, 1.51, 33.34, 33.61, paint)
    if (!near) return
    for (const x of [0.083, side.len - 0.083])
      side.ledge(paint, x, 29.36, 0.15, 7.96, 0.16, 0.46)
    railing(deck, side.len / 2, 30.39, side.len, 0.06, ivory)
    const flank = new Wall(w.b, ...lot.p[2], ...lot.p[3])
    for (const y of [28.11, 30.91]) windowPane(flank, 2.13, y, 1.67, 1.58, 2, 0.043, trim)
    windowPane(room, 1.54, 30.77, 2.62, 2.02, 3, 0.04, trim)
    windowPane(w, 1.18, 27.96, 1.08, 1.67, 2, 0.04, trim)
    for (const bottom of [27.84, 30.75]) {
      windowPane(w, 5.89, bottom, 4.75, 1.96, 4, 0.04, trim)
      windowPane(w, 10.42, bottom + 0.18, 1.72, 1.57, 2, 0.04, trim)
    }
    for (const x of [2.08, garage, 8.73]) pairDrive(w, { ...h, garage: x, cut: x }, 0xe3ddca, 0)
    return
  }
  if (white) {
    const corners: Point[] = [[0.42, -0.08]]
    for (let i = 0; i <= 5; i++) corners.push([0.42 + i * 0.92, 0.69 + 0.144 * i * (5 - i)])
    corners.push([5.02, -0.08])
    const walls = bay(w, corners, 27.18, h.peak, paint, parts)
    if (!near) return
    for (const face of walls.slice(1, 6)) {
      windowPane(face, face.len / 2, 28.14, face.len - 0.19, 1.83, 1)
      face.ledge(ivory, face.len / 2, 30.93, 0.17, 0.17, 0.05, 0.074)
      for (const y of [27.54, 31.92]) face.ledge(ivory, face.len / 2, y, face.len, 0.072, 0.1, 0.075)
    }
    pairDrive(w, h, ivory, 6)
    for (const x of [0.51, 4.84]) shrub(w, x, 1.29, 0.72)
    return
  }
  const x = w.len - 0.54
  block(w, parts, x, 0.84, 0.13, 0.94, eave - 1.05, h.peak + 0.34, paint)
  const face = projection(w, parts, garage, 3.31, 27.47, eave, paint)
  if (!near) return
  w.ledge(trim, x, h.peak + 0.35, 1.01, 0.13, 1.06, -0.31)
  for (const sign of [-1, 1]) w.b.triangle('flat', brick, w.pt(x, eave + 0.61 + sign * 0.39, 0.16),
    w.pt(x - 0.21, eave + 0.61, 0.16), w.pt(x + 0.21, eave + 0.61, 0.16))
  windowPane(face, face.len / 2, 28.16, 2.53, 1.89, 3, 0.05, 0x88493a)
  if (diamond) {
    railing(face, face.len / 2, 27.84, 3.06, 0.28, trim)
    service(w, 1.32, paint)
  } else for (const u of [1.46, 5.86]) shrub(w, u, 3.62, 5.34)
  pairDrive(w, h, diamond ? 0xe9dfd4 : 0x372e27, 0)
}

function attic(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { paint, eave, door, trim } = h
  roomRoof(w, parts, h, 'slope')
  const face = projection(w, parts, door, 3.29, eave - 0.14, 31.39, paint)
  roomRoof(panel(face, -0.23, face.len + 0.23, 0.2), parts, { ...h, eave: 31.39 }, 'gable', gray, 32.32, 3.15)
  avenueSteps(w, { ...h, width: 1.62 }, 27.41, 4.16, 0, near, access, 1, 0xb5afa2)
  if (!near) return
  pairDrive(w, h, ivory, 2)
  windowPane(face, face.len / 2, 30.52, 2.53, 0.74, 3)
  for (const x of [1.57, 5.89]) windowPane(w, x, 28.03, 2.67, 1.58, 3, 0.03)
  w.ledge(trim, door, 28.42, 1.32, 2.1, 0.08, 0.21)
  windowPane(w, door, 28.23, 0.81, 1.12, 1, 0.27)
}

// The two upper bays project successively over the diagonal shop door.
// Keep the main stair on 43rd and the service entrance around on Irving.
function irving(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { paint, door, eave, trim } = h
  const p = lot.p, w = new Wall(b, ...p[1], ...p[4]), side = new Wall(b, ...p[0], ...p[1])
  const left = point(side, side.len - 1.83, 0), right = point(w, 1.83, 0)
  const cut = new Wall(b, ...left, ...right)
  const returns = [point(w, door - 0.73, 0), point(w, door - 0.73, -2.97),
    point(w, door + 0.73, -2.97), point(w, door + 0.73, 0), ...p.slice(4)]
  shell(b, parts, [p[0], left, right, ...returns], lot.base - 1, eave, paint)
  roomRoof(w, parts, h, 'flat')
  block(w, parts, door, 1.53, 0.03, 3.11, 30.36, eave, paint)
  const bays = [0.37, 0.97].map((out, i) => {
    const a = point(side, side.len - 3.87, out), c = point(w, 3.47, out)
    const corners = [a, point(side, side.len - 1.63, out), point(w, 1.63, out), c]
    shell(b, parts, [...corners, point(w, 3.47, -1.04), point(side, side.len - 3.87, -1.04)],
      27.41 + i * 3, i ? h.peak : 30.41, paint)
    return corners.slice(1).map((end, j) => new Wall(b, ...corners[j], ...end))
  })
  avenueSteps(panel(w, 0, w.len, -2.97), h, 27.65, 3.89, 2.97, near, access, 1)
  if (!near) return
  for (const x of [h.garage, 10.29]) pairDrive(w, { ...h, garage: x, cut: x }, trim, 4)
  const floor = b.at(...point(cut, cut.len / 2, 0))
  cut.ledge(trim, cut.len / 2, floor + 1.19, 1.89, 2.52, 0.07, 0.05)
  cut.ledge(gray, cut.len / 2, floor + 1.13, 0.05, 2.28, 0.07, 0.11)
  for (const x of [-0.44, 0.44]) windowPane(cut, cut.len / 2 + x, floor + 0.88, 0.79, 1.01, 1, 0.094, trim)
  windowPane(cut, cut.len / 2, floor + 2.02, 1.75, 0.46, 2, 0.11, trim)
  service(side, 0.81, trim)
  windowPane(side, 6.95, 25.17, 2.46, 1.92, 2, 0.059, trim)
  for (const [i, walls] of bays.entries()) {
    const y = 27.99 + 3 * i
    for (const wall of walls) windowPane(wall, wall.len / 2, y - 0.27, wall.len - 0.22, 1.97, 2, 0.06, trim)
    for (const x of [1.41, 4.82]) windowPane(side, x, y, 1.65, 1.57, 2, 0.06, trim)
    for (const x of [5.91, 10.06]) windowPane(w, x, y, 2.01, 1.55, 2, 0.06, trim)
  }
  w.ledge(paint, door, 29.91, 1.49, 0.92, 0.18, 0.09)
  windowPane(w, 13.01, 30.99, 0.91, 1.61, 1, 0.06, trim)
  windowPane(w, 3.81, 25.28, 2.56, 1.83, 2, 0.06, trim)
}

function paired(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { paint, eave, style, trim, door, recess } = h
  const double = style === 'double', yellow = style === 'yellow', mint = style === 'mint'
  const rose = style === 'rose', blue = style === 'teal', gold = style === 'mustard'
  const trimRoof = yellow || mint || style === 'sand'
  const plain = double || style === 'clay' || trimRoof
  const half = w.len / 2
  block(w, parts, door, h.width + 0.22, 0.039, (recess ?? 0) + 0.09, eave - 3, eave, paint)
  if (trimRoof) {
    roomRoof(w, parts, h, 'gable', trim, h.peak, 2.88)
    block(w, parts, half, 0.93, 0.04, 0.44, eave, h.peak + 0.06, paint)
  } else if (rose || style === 'clay' || style === 'gray') {
    roomRoof(w, parts, h, 'slope', style === 'gray' ? 0x59433b : style === 'clay' ? 0x87534a : brick, h.peak, 4.6)
    if (style === 'gray') block(w, parts, w.len - 0.39, 0.77, 0.14, 0.85, eave - 2.03, h.peak + 0.43, paint)
  } else roomRoof(w, parts, h, h.roof, 0x94684d)
  // Mapillary 289111029485935 shows a stepped parapet with a pale cap.
  if (blue) {
    w.ledge(trim, half, h.peak, w.len, 0.085, 0.23, 0.12)
    for (const x of [0.16, half, w.len - 0.16])
      w.ledge(trim, x, eave - 0.13, 0.13, 0.25, 0.64, 0.31)
  }
  const centers = [half * 0.53, half * 1.47]
  const rooms = plain ? [] : centers.map(x => projection(w, parts, x, half - 0.67, eave - 2.75, eave, paint))
  if (blue || style === 'olive') for (const x of centers)
    block(w, parts, x, half - 0.68, 0.23, 0.43, h.peak - 0.17, h.peak + 0.18, paint)
  if (blue) for (const x of centers)
    w.ledge(trim, x, h.peak + 0.18, half - 0.64, 0.08, 0.32, 0.14)
  if (!near) return
  pairDrive(w, h, blue ? paint : gold ? 0xbd985f : style === 'gray' ? h.enamel : 0xe4e0d7, rose ? 0 : 2)
  if (double) {
    pairDrive(w, { ...h, garage: 4.14, cut: 4.13 }, 0xe6ddd1, 3)
    for (const x of [1.05, 3.04, 4.91, 6.58]) windowPane(w, x, 27.58, x > 4 ? 1.31 : 1.62, 1.56, 2, 0.03)
  }
  if (yellow || blue) {
    const at = panel(w, 0, w.len, -(recess ?? 0))
    const y = w.b.at(...point(at, door, 0))
    at.face('flat', gray, door - 0.54, y, 1.08, 2.24, 0.05)
    windowPane(at, door, y + 0.41, 0.77, 1.65, 2, 0.076, blue ? ivory : gray)
    driveway(at, door, door, h.reach + (recess ?? 0), 0xb3a597, 1.57)
  } else pairEntry(w, h, rose || mint ? 'round' : double || gold ? 'bars' : 'cross')
  if (double) return
  if (!gold && !rose && style !== 'gray') service(w, 0.64, h.enamel)
  if (style === 'olive') for (const x of [3.99, 4.83, 6.81]) shrub(w, x, 2.75, 1.04)
  if (rose) for (const x of [1, 4.89]) shrub(w, x, 1.83, 2.3)
  w.ledge(trim, half, eave + 0.03, w.len, 0.14, plain ? 0.27 : 0.76, plain ? 0.12 : 0.25)
  for (const [i, center] of centers.entries()) {
    const wall = rooms[i] ?? w, x = rooms[i] ? wall.len / 2 : center
    const y = eave - 2.14, span = gold && i ? 2.89 : gold ? 1.47 : rose ? 1.97 : yellow ? 2.3 : 2.04
    if (blue || style === 'clay') {
      wall.face('flat', ivory, x - span / 2, y, span, 1.61, 0.104)
      wall.ledge(ivory, x, y, span + 0.12, 0.105, 0.2, 0.15)
    } else windowPane(wall, x, y, span, 1.61, mint || yellow ? 4 : gold && i ? 3 : 2, 0.08, gold ? h.trim : ivory)
    if (rose) {
      shutters(wall, y, span, trim, true)
      railing(wall, x, y - 0.23, 2.54, 0.21)
      for (let j = 0; j < 9; j++) wall.ledge(trim, x - 1.13 + j * 0.28, y + 1.86 - 0.013 * (j - 4) ** 2,
        0.29, 0.13, 0.15, 0.074)
    }
    if (style === 'gray') for (let j = 0; j < 9; j++) wall.ledge(0x918d85, x, eave - j * 0.31,
      wall.len, 0.025, 0.044, 0.021)
    if (style === 'sand') railing(wall, x, y, span, 0.22)
    if (blue || style === 'clay') {
      // Narrow sidelights flank the wider center pane on each bay.
      const left = x - span / 2
      wall.face('flat', blue ? 0x829197 : 0x91999b, left + 0.09, y + 0.09, span - 0.18, 1.43, 0.14)
      for (const side of [-1, 1])
        wall.face('flat', ivory, x + side * 0.58 - 0.025, y + 0.06, 0.05, 1.49, 0.15)
      wall.face('flat', ivory, left, y + 1.29, span, 0.04, 0.15)
    }
    if (plain || gold) wall.ledge(trim, x, y - 0.18, span + 0.18, 0.32, 0.15, 0.083)
  }
  if (mint || yellow) for (let i = 0; i < 8; i++) w.ledge(trim, 0.33 + i * (w.len - 0.66) / 7,
    eave - 0.12, 0.13, 0.22, 0.39, 0.17)
}

export const lincoln43WestSite = (id: string) => homes.has(id)

export function lincoln43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const home = homes.get(lot.id)
  if (!home || lot.p[0][0] !== home.anchor || lot.p.length !== home.count) return
  const h = { ...home, reach: home.reach - 2.32 }
  const parts: Part[] = []
  const { style } = h
  if (style === 'porch') porch(b, lot, parts, h, near, access)
  else if (style === 'irving') irving(b, lot, parts, h, near, access)
  else {
    const w = streetShell(b, lot, parts, h)
    if (style === 'gold' || style === 'lemon') twins(w, parts, h, near, access)
    else if (style === 'lattice') lattice(w, parts, h, near, access)
    else if (style === 'mission') mission(w, parts, h, near, access)
    else if (style === 'dormer') attic(w, parts, h, near, access)
    else if (['diamond', 'cypress', 'bow', 'gallery'].includes(style)) raised(w, lot, parts, h, near, access)
    else paired(w, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
