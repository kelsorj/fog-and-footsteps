import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, iron, ivory, panel, point, railing, roundel, shrub, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, projection, stoop } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell, transverseFlight } from './rowHouse'
import { fanlights, meshFence, pairDrive, pairEntry, pairedRooms, quoins, shutters, yardFence, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { pickets } from './escondido'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'sand' | 'pearl' | 'ebony' | 'shutters' | 'porch' | 'twin' | 'twins' | 'dormer' | 'rear' |
    'cedar' | 'vent' | 'burgundy' | 'peach' | 'bungalow' | 'terrace' | 'attic' | 'crown' | 'clay' |
    'mint' | 'sage' | 'crest' | 'crenel' | 'shuttersGable' | 'hedge'
}

const homes = new Map<string, Home>([
  ['0120862', { anchor: -8699.65, count: 8, edge: 0, outline: 'plain', style: 'sand', trim: 0xe8decb,
    paint: 0xb6a48f, roof: 'hip', eave: 34.31, peak: 35.47, door: 1.84, garage: 5.07, cut: 4.7, reach: 8.29,
    enamel: 0xb7ab99, span: 4.22, width: 1.34, recess: 0.57 }],
  ['0122798', { anchor: -8712.65, count: 8, edge: 6, outline: 'plain', style: 'pearl', trim: 0xe4e3dd,
    paint: 0xd3d4ca, roof: 'flat', eave: 34.29, peak: 34.67, door: 5.79, garage: 2.57, cut: 1.9, reach: 8.31,
    enamel: 0xe5dfdb, span: 4.39, width: 1.34, recess: 0.48 }],
  ['0123825', { anchor: -8713.42, count: 8, edge: 6, outline: 'plain', style: 'ebony', trim: 0x212225,
    paint: 0xe0d6bc, roof: 'hip', eave: 34.28, peak: 35.02, door: 1.95, garage: 5.03, cut: 4.83, reach: 8.3,
    enamel: 0xbcb2a4, span: 4.21, width: 1.34, recess: 0.42 }],
  ['0120841', { anchor: -8714.12, count: 8, edge: 6, outline: 'plain', style: 'shutters', trim: 0xf0ece0,
    paint: 0xb1b3ac, roof: 'hip', eave: 34.3, peak: 35.33, door: 5.88, garage: 2.51, cut: 3.4, reach: 8.18,
    enamel: 0xd0cbbf, span: 4.25, width: 1.34, recess: 0.49 }],
  ['0112843', { anchor: -8720.26, count: 12, edge: 6, end: 11, outline: 'plain', style: 'porch', trim: 0x594736,
    paint: 0xc9bda0, roof: 'flat', eave: 30.87, peak: 31.21, door: 3.81, garage: 5.97, cut: 5.98, reach: 10.65,
    enamel: 0xdfdbd0, span: 2.19, width: 1.34, recess: 0 }],
  ['0079436', { anchor: -8722.87, count: 13, edge: 6, end: 12, outline: 'plain', style: 'twin', trim: 0x444648,
    paint: 0x9daeb2, roof: 'flat', eave: 31.31, peak: 32.12, door: 1.27, garage: 4.68, cut: 5.91, reach: 10.93,
    enamel: 0x819299, span: 4.63, width: 1.34, recess: 0.45 }],
  ['0069869', { anchor: -8705.93, count: 13, edge: 9, end: 2, outline: 'plain', style: 'twins', trim: 0xefead9,
    paint: 0xcab993, roof: 'flat', eave: 31.35, peak: 32.2, door: 6.43, garage: 2.88, cut: 2.32, reach: 10.93,
    enamel: 0xd2b882, span: 4.67, width: 1.34, recess: 0.42 }],
  ['0141085', { anchor: -8721.31, count: 10, edge: 6, end: 9, outline: 'plain', style: 'dormer', trim: 0xf6f0de,
    paint: 0x596677, roof: 'gable', eave: 30.98, peak: 33.93, door: 3.39, garage: 5.27, cut: 5.35, reach: 11.24,
    enamel: 0xe6dfd3, span: 2.18, width: 1.34, recess: 0 }],
  ['0156805', { anchor: -8727.28, count: 6, edge: 2, end: 3, outline: 'plain', style: 'rear', trim: 0xe8e1cc,
    paint: 0xc5bb99, roof: 'flat', eave: 30.71, peak: 31.07, door: 2.29, garage: 0, cut: 0, reach: 20.96,
    enamel: 0xe1ded4, span: 0, width: 1.34, recess: 0.32 }],
  ['0073857', { anchor: -8728.01, count: 8, edge: 4, end: 7, outline: 'plain', style: 'cedar', trim: 0xf3eedc,
    paint: 0x4b606d, roof: 'gable', eave: 31.11, peak: 32.84, door: 5.71, garage: 2.55, cut: 2.38, reach: 10.82,
    enamel: 0x547785, span: 3.07, width: 1.34, recess: 0 }],
  ['0110200', { anchor: -8710.68, count: 6, edge: 0, outline: 'plain', style: 'vent', trim: 0x716b60,
    paint: 0xddd6c7, roof: 'gable', eave: 31.48, peak: 33.41, door: 1.76, garage: 5.28, cut: 5.46, reach: 11.08,
    enamel: 0xc8bbaa, span: 2.57, width: 1.34, recess: 0.82 }],
  ['0134667', { anchor: -8722.88, count: 8, edge: 6, outline: 'plain', style: 'burgundy', trim: 0x651c24,
    paint: 0xe8e0d5, roof: 'hip', eave: 31.61, peak: 32.68, door: 1.8, garage: 5.63, cut: 5.61, reach: 10.97,
    enamel: 0x513535, span: 2.6, width: 1.34, recess: 0.85 }],
  ['0112948', { anchor: -8723.75, count: 8, edge: 6, outline: 'plain', style: 'peach', trim: 0xe5dcca,
    paint: 0xc9917a, roof: 'gable', eave: 31.56, peak: 33.06, door: 1.81, garage: 5.54, cut: 5.61, reach: 11.02,
    enamel: 0xe5ded2, span: 2.57, width: 1.34, recess: 0.84 }],
  ['0145879', { anchor: -8722.77, count: 8, edge: 6, outline: 'plain', style: 'bungalow', trim: 0xe5dfce,
    paint: 0x60564f, roof: 'hip', eave: 31.21, peak: 32.83, door: 4.54, garage: 1.6, cut: 1.92, reach: 10.11,
    enamel: 0x493930, span: 2.35, width: 1.34, recess: 0.41 }],
  ['0077245', { anchor: -8713.86, count: 10, edge: 0, end: 5, outline: 'plain', style: 'terrace', trim: 0xece8d9,
    paint: 0xb4a385, roof: 'hip', eave: 34.44, peak: 35.32, door: 6.08, garage: 2.66, cut: 3.47, reach: 9.31,
    enamel: 0xc8b494, span: 4.23, width: 1.34, recess: 0.74 }],
  ['0086512', { anchor: -8728.51, count: 13, edge: 9, end: 12, outline: 'plain', style: 'attic', trim: 0xb08668,
    paint: 0x4b566c, roof: 'gable', eave: 31.75, peak: 34.48, door: 6.3, garage: 4.18, cut: 4.28, reach: 10.03,
    enamel: 0xe8e2d4, span: 2.56, width: 1.34, recess: 1.15 }],
  ['0075893', { anchor: -8714.37, count: 12, edge: 10, end: 0, outline: 'plain', style: 'crown', trim: 0x484238,
    paint: 0xd5cbab, roof: 'flat', eave: 32.17, peak: 32.77, door: 6.57, garage: 3.12, cut: 2.71, reach: 11.26,
    enamel: 0x24332e, span: 2.6, width: 1.34, recess: 3.52 }],
  ['0100986', { anchor: -8730.97, count: 8, edge: 2, end: 7, outline: 'plain', style: 'clay', trim: 0xe9e6da,
    paint: 0xc1aa99, roof: 'flat', eave: 32.27, peak: 32.72, door: 0.86, garage: 4.19, cut: 4.1, reach: 10.87,
    enamel: 0x77373a, span: 2.56, width: 1.34, recess: 3.84 }],
  ['0078932', { anchor: -8732.81, count: 4, edge: 2, outline: 'plain', style: 'mint', trim: 0xe9e8df,
    paint: 0x91a4a2, roof: 'flat', eave: 32.29, peak: 32.74, door: 6.39, garage: 2.96, cut: 2.92, reach: 10.56,
    enamel: 0xbfcfc7, span: 4.42, width: 1.34, recess: 0.69 }],
  ['0069418', { anchor: -8733.59, count: 4, edge: 2, outline: 'plain', style: 'sage', trim: 0x212622,
    paint: 0x677654, roof: 'flat', eave: 32.24, peak: 32.69, door: 6.33, garage: 2.81, cut: 2.84, reach: 10.65,
    enamel: 0x727354, span: 4.28, width: 1.34, recess: 0.52 }],
  ['0102024', { anchor: -8728.2, count: 8, edge: 6, outline: 'plain', style: 'crest', trim: 0x22232a,
    paint: 0x68696d, roof: 'flat', eave: 32.44, peak: 32.86, door: 6.89, garage: 3.34, cut: 4.25, reach: 8.26,
    enamel: 0x282528, span: 2.51, width: 1.34, recess: 3.73 }],
  ['0108880', { anchor: -8722.69, count: 13, edge: 10, end: 12, outline: 'plain', style: 'crenel', trim: 0xe8e3d7,
    paint: 0xaaa8a6, roof: 'flat', eave: 32.46, peak: 33.04, door: 6.41, garage: 3.01, cut: 1.67, reach: 8.43,
    enamel: 0x5b5652, span: 2.59, width: 1.34, recess: 3.78 }],
  ['0071077', { anchor: -8734.42, count: 4, edge: 2, outline: 'plain', style: 'shuttersGable', trim: 0xe4dfd1,
    paint: 0xb4af98, roof: 'gable', eave: 32.28, peak: 33.85, door: 6.74, garage: 3.71, cut: 3.72, reach: 8.26,
    enamel: 0xd8d0ba, span: 2.54, width: 1.34, recess: 3.86 }],
  ['0091009', { anchor: -8732.96, count: 6, edge: 4, outline: 'plain', style: 'hedge', trim: 0xdfd4c4,
    paint: 0xc5b9a7, roof: 'gable', eave: 30.92, peak: 32.11, door: 0, garage: 0, cut: 0, reach: 7.64,
    enamel: 0xb7ac9d, span: 0, width: 1.34, recess: 0 }],
])

const clay = 0x914b3c

// Two floors of windows above the garage. Reverse the projection over
// alternating gates and continue the corner windows down Judah.
function tall(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { door, garage, eave, paint, style } = h
  const u = door < garage ? 1.92 : w.len - 1.92, v = w.len - u
  const face = projection(w, parts, u, 3.76, eave - 5.87, eave, paint)
  const other = panel(w, v - 1.86, v + 1.86, 0)
  roomRoof(panel(w, 0, w.len, 0.57), parts, h, h.roof, style === 'ebony' ? 0x343437 : 0x624e41, h.peak, 4.62)
  if (!near) return
  pairEntry(w, h, style === 'shutters' ? 'round' : 'bars')
  const base = pairDrive(w, h, style === 'sand' ? ivory : h.enamel, 0)
  for (let i = 1; i <= 3; i++) w.ledge(ivory, garage + h.span * (i * 0.25 - 0.5), base + 1.11, 0.061, 2.23, 0.03, 0.14)
  if (style === 'ebony') quoins(face, eave - 5.87, 0xd6c9ae, 12)
  for (const row of [0, 1]) {
    const y = eave - 5.34 + row * 2.9
    windowPane(face, 1.88, y, 1.69, 1.72, 2, 0.04, h.trim)
    windowPane(other, 1.86, y, style === 'shutters' ? 1.68 : 2.29, 1.76, 3, 0.04, h.trim)
    if (style === 'shutters') {
      for (const f of [face, other]) {
        shutters(f, y, 1.68, ivory, true)
        if (!row) arch(f, f.len / 2, y + 1.71, 0.87, 0.03, 0.49, 0.13, paint, ivory)
      }
    } else if (!row) {
      const color = style === 'pearl' ? ivory : iron
      railing(other, 1.86, y - 0.14, 2.31, 0.38, color)
      other.ledge(color, 1.86, y - 0.18, 2.35, 0.11, 0.41, 0.19)
    }
  }
}

function corners(b: Batch, lot: Building, w: Wall, parts: Part[], h: Home, near: boolean) {
  if (h.style === 'sand') {
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    if (near) for (const y of [h.eave - 5.34, h.eave - 2.44]) {
      for (const u of [1.52, 5.24, 9.58]) windowPane(side, u, y, 2.12, 1.68, 2, 0.068, h.trim)
    }
    return
  }
  // The Kirkham side can be seen beyond the hedge. Only the fence
  // and evergreen screen are identifiable along the avenue.
  const side = new Wall(b, ...lot.p[3], ...lot.p[4])
  const cross = projection(side, parts, side.len - 4.53, 3.42, h.eave - 3.1, h.eave, h.paint)
  roomRoof(cross, parts, h, 'gable', 0x5b524c, h.peak, 2.98)
  yardFence(w, parts, 0.07, 3.41, near, ivory)
  pickets(panel(w, 0, w.len, 3.41), parts, near)
  if (!near) return
  windowPane(cross, cross.len / 2, h.eave - 2.52, 2.23, 2.07, 2, 0.061, iron)
  for (let i = 0; i < 8; i++) {
    const u = w.len * (i + 0.5) / 8
    const y = b.at(...point(w, u, 1.88))
    for (let j = 0; j < 3; j++)
      b.solid('crown', j === 2 ? 0x293c2b : 0x263729, ...w.pt(u, y + 1.51 + 1.21 * j + 0.27 * Math.sin(3.6 * i), 1.88),
        2.32 - j * 0.36, 3.33 + 0.84 * Math.sin(i * 1.62), 2.22 - j * 0.4)
  }
}

function flight(w: Wall, h: Home, near: boolean, access?: Access) {
  const { door, style, eave, width, recess = 0 } = h
  const y = eave - (style === 'terrace' ? 5.66 : 2.86)
  const entry = panel(w, 0, w.len, -recess)
  const dark = style === 'cedar' || style === 'terrace' || style === 'crest'
  if (recess > 2) {
    avenueSteps(entry, h, y, 3.89, recess, near, access, door < 2 ? -1 : 1, dark ? 0x944b43 : 0xafa393)
    if (near) windowPane(entry, door, y + 0.9, 0.73, 1.03, 2, 0.082, iron)
    return
  }
  stoop(entry, door, width, y, 3.89, near, access, dark ? 0x83443b : 0xaba394)
  if (!near) return
  entry.ledge(style === 'terrace' ? 0x83452f : 0x433532, door, y + 1.09, 1.03, 2.18, 0.075, 0.055)
  driveway(entry, door, door, h.reach + recess, 0xbcb3a6, width)
  const rail = style === 'bungalow' ? ivory : iron
  for (const s of [-1, 1]) {
    const x = door + s * width / 2
    const bottom = w.b.at(...point(entry, x, 4.99))
    const top = (d: number) => y + (bottom - y) * (d - 1.1) / 3.89
    for (let j = 0; j <= 16; j++) {
      const d = 1.1 + j * 3.89 / 16, height = top(d)
      entry.ledge(rail, x, height + 0.44, 0.041, 0.95, 0.046, d)
      if (dark || style === 'bungalow')
        entry.ledge(style === 'cedar' ? 0x793938 : h.paint, x, (height + bottom) / 2 - 0.06, 0.14, height - bottom + 0.26, 0.25, d)
    }
    w.b.rod(rail, entry.pt(x, y + 0.93, 1.1), entry.pt(x, bottom + 0.93, 4.99), 0.063)
  }
}

// The street gate is behind the brickwork. Leave the entire opening clear.
function brickBase(w: Wall, h: Home, color: number) {
  const a = h.door - h.width / 2 - 0.06, b = h.door + h.width / 2 + 0.06
  for (const [start, end] of [[0, a], [b, w.len]]) {
    if (end > start) w.face('brick', color, start, h.eave - 6.39, end - start, 3.49, 0.011)
  }
}

function twins(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { paint, trim, eave, peak, style } = h, blue = style === 'twin'
  const band = blue ? 0x414545 : 0x603e37
  const half = w.len / 2
  for (const start of [0, half]) {
    const faces = bay(w, [[start, -0.01], [start + 0.81, 0.93], [start + half - 0.81, 0.93],
      [start + half, -0.01]], eave - 2.91, eave, paint, parts)
    roomRoof(panel(w, start, start + half, 0), parts, h, 'flat', band, peak - 0.38)
    bay(w, [[start, -0.09],[start + 0.79, 0.98],[start + half - 0.79, 0.98],
      [start + half, -0.09]], eave, peak, band, parts)
    if (!near) continue
    for (const [index, f] of faces.entries())
      windowPane(f, f.len / 2, eave - 2.27, f.len - 0.38, 1.49, index === 1 ? 2 : 1, 0.05, trim)
  }
  if (!near) return
  brickBase(w, h, blue ? 0xe3d3b4 : 0xb57363)
  pairEntry(w, h, 'cross')
  const y = pairDrive(w, h, blue ? 0x84969a : 0x8e5737, 4)
  for (const s of [-1, 1]) w.ledge(blue ? 0x8597a0 : 0x865635, h.garage + s * h.span / 4, y + 1.08, 0.063, 2.17, 0.056, 0.15)
}

function porch(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, style, garage, paint, door } = h, low = style === 'porch'
  const floor = eave - 2.86
  flight(w, h, near, access)
  roomRoof(panel(w, 0, w.len, 1.23), parts, h, h.roof, 0x484849, h.peak, 5.17)
  const end = door - 0.75
  block(w, parts, end / 2, end, 1.11, 1.13, floor - 0.17, floor, paint)
  if (low) {
    yardFence(w, parts, 0.09, 6.17, near, ivory)
    pickets(panel(w, 0, 2.94, 6.17), parts, near)
  } else {
    const dormer = panel(w, 2.53, 4.02, 0.74)
    block(w, parts, 3.275, 1.49, 0.74, 1.92, eave, eave + 0.79, paint)
    roomRoof(dormer, parts, { ...h, eave: eave + 0.79 }, 'gable', 0x464447, eave + 1.11, 1.83)
    if (near) windowPane(dormer, 0.75, eave + 0.15, 0.92, 0.53, 2)
  }
  if (!near) return
  const rail = low ? paint : 0x4a3931
  if (!low) w.face('brick', 0x9b7763, 0, floor, end, 0.87, 1.11)
  w.ledge(ivory, w.len / 2, eave, w.len + 0.18, 0.14, 0.21, 1.19)
  w.ledge(rail, end / 2, floor + 0.45, end, 0.91, 0.13, 1.03)
  for (const x of [0.13, end, w.len - 0.15]) w.ledge(low ? paint : ivory, x, floor + 1.47, 0.16, 2.93, 0.16, 1.03)
  windowPane(w, 1.55, floor + 0.67, 2.2, 1.69, 3, 0.04, h.trim)
  if (low) {
    windowPane(w, 1.47, floor - 2.38, 1.41, 1.72, 2)
    windowPane(w, garage, floor + 0.73, 1.78, 1.65, 2)
  } else w.face('brick', 0x65483f, 0, floor - 2.94, w.len, 2.76, 0.012)
  pairDrive(w, h, h.enamel, low ? 3 : 0)
}

// The blue gables share siding, but the stair crosses the front on the
// narrow house. On the others it runs up the right side of the drive.
function gables(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { door, garage, eave, style, trim, paint } = h
  const narrow = style === 'dormer', red = style === 'cedar'
  const floor = eave - 2.86
  const face = panel(w, 0, narrow ? w.len : door - 0.81, 0.22)
  roomRoof(face, parts, h, 'gable', 0x514c48)
  if (narrow) transverseFlight(w, h, parts, floor, 0.07, 2.83, 0.08, false, near, access)
  else {
    flight(w, h, near, access)
    roomRoof(panel(w, face.len, w.len, 0), parts, h, 'hip', 0x514c48, eave + 0.87, 3.65)
  }
  if (near) {
    for (let j = 0; j < 15; j++) w.ledge(j % 2 ? paint : 0x526378, face.len / 2, floor + j * 0.19, face.len, 0.025, 0.03, 0.016)
    const y = pairDrive(w, h, red ? ivory : h.enamel, red ? 0 : 3)
    if (narrow) {
      fanlights(w, h, y, 2)
      w.ledge(0x363337, door, floor + 1.07, 1.06, 2.31, 0.036, 0.146)
    }
    if (!red) windowPane(face, face.len / 2, eave + 0.24, narrow ? 1.21 : 0.97, narrow ? 1.35 : 0.92, 2, 0.13, trim)
    if (!red) windowPane(w, 1.91, floor + 0.7, 2.46, 1.72, 3, 0.061, trim)
  }
  if (narrow || red) {
    const bay = projection(w, parts, garage, 2.68, floor, eave - 0.21, paint)
    roomRoof(bay, parts, { ...h, eave: eave - 0.21 }, red ? 'slope' : 'gable', 0x514c48, eave + (red ? 0.28 : 1.13), 2.39)
    if (!near) return
    windowPane(bay, 1.34, floor + 0.56, 2.2, 1.81, 3, 0.069, trim)
    if (red) {
      for (const u of [0.14, w.len - 0.14])
        w.ledge(ivory, u, floor + 1.36, 0.092, 2.75, 0.092, 0.056)
      w.face('brick', 0x823b39, 0, floor - 2.93, w.len, 2.92, 0.02)
      railing(w, door, floor, 1.32, 0.17)
      shrub(w, 0.43, 1.34, 1.29)
    }
  } else if (near) {
    shrub(w, 2.13, 2.66, 1.29)
    windowPane(w, 1.07, 26.43, 1.56, 1.77, 2)
  }
}

function terrace(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, paint, garage, style, door } = h
  const high = style === 'terrace', tiled = style === 'clay'
  const y = eave - (high ? 5.66 : 2.86)
  const span = high ? 5.17 : tiled ? 4.32 : 4.45
  const face = projection(w, parts, garage, span, y, y + 2.83, paint)
  flight(w, h, near, access)
  roomRoof(w, parts, h, h.roof, clay, h.peak, 3.99)
  if (high) {
    block(face, parts, span / 2, span, 0.14, 0.69, y + 2.83, y + 3.74, paint)
    roomRoof(panel(w, 5.32, w.len, 1.59), parts, { ...h, eave: y + 2.81 }, 'hip', clay, y + 3.59, 3.22)
  } else if (tiled) roomRoof(face, parts, h, 'hip', clay, eave + 0.79, 2.37)
  else {
    block(w, parts, 2.43, 4.85, -4, 6.67, eave, 34.92, paint, 0x564843)
    for (const u of [0.47, 5.36]) roomRoof(panel(w, u - 0.46, u + 0.46, 0.3), parts, h, 'hip', clay, eave + 0.66, 2.1)
  }
  if (!near) return
  const base = pairDrive(w, h, tiled ? ivory : h.enamel, 0)
  if (high) {
    fanlights(w, h, base, 4)
    for (let i = 0; i < 4; i++) {
      windowPane(face, 0.89 + i * 1.12, y + 0.53, 1.04, 1.71, 1)
      face.ledge(0x998869, 0.66 + i * 1.29, y + 3.27, 1.12, 0.73, 0.08, 0.18)
    }
    for (const u of [0.13, 1.34, 2.63, 3.92, 5.07])
      face.ledge(paint, u, y + 3.26, 0.14, 0.93, 0.17, 0.25)
    face.ledge(paint, span / 2, y + 3.74, span + 0.22, 0.12, 0.37, 0.17)
    windowPane(w, garage, y + 3.45, 3.22, 1.53, 3)
    arch(w, door, y + 2.13, 0.81, 0.17, 0.36, 0.045, paint, 0x4c3832)
    roundel(w, door + 0.17, y + 4.59, 0.36, 16, 0.08)
  } else if (tiled) {
    windowPane(face, span / 2, y + 0.61, 2.93, 1.92, 3, 0.045, 0x683334)
    windowPane(w, garage + 1.71, base + 0.29, 0.73, 1.86, 1)
  } else {
    for (let i = 0; i < 4; i++) {
      const x = 0.58 + i * 1.09
      windowPane(face, x, y + 0.56, 0.77, 1.6, 1, 0.059, h.trim)
      arch(face, x, y + 2.24, 0.4, 0.19, 0.27, 0.053, paint, ivory)
    }
    windowPane(panel(w, 0, 4.85, -4), 1.71, eave + 0.55, 1.95, 1.46, 2)
    shrub(w, 1.11, 1.67, 1.69)
  }
}

function greens(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { eave, style, trim, garage, paint, span } = h
  const sage = style === 'sage'
  const face = projection(w, parts, w.len / 2, w.len, eave - 2.88, eave, paint)
  roomRoof(face, parts, h, 'flat')
  if (sage) {
    meshFence(panel(w, 4.62, 5.55, 1.42), parts, near, ivory)
    yardFence(w, parts, 5.53, 1.42, near, ivory, 0.96, 0.11)
  }
  if (!near) return
  if (sage) brickBase(w, h, 0xce8768)
  const y = pairDrive(w, h, sage ? 0xd5b764 : 0xc6d1ce, 4)
  pairEntry(w, h, 'bars')
  for (const s of [-1, 1]) {
    windowPane(face, w.len / 2 + s * 1.87, eave - 2.29, 2.62, 1.53, 3, 0.051, trim)
    w.ledge(sage ? 0xd5b764 : ivory, garage + s * span / 4, y + 1.1, 0.069, 2.16, 0.04, 0.135)
  }
  shrub(w, sage ? 7.31 : 5.36, 1.63, sage ? 0.93 : 1.46)
}

function grayBays(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, style, trim, paint, garage, span } = h
  const crest = style === 'crest'
  const faces = bay(w, [[garage - 2.35, -0.05],[garage - 2.31, 0.39],[garage - 1.14, 0.89],
    [garage, 0.98],[garage + 1.14, 0.89],[garage + 2.31, 0.39],[garage + 2.35, -0.05]],
    eave - 2.93, eave, paint, parts).slice(1, -1)
  flight(w, h, near, access)
  const main = panel(w, 0, h.door - 0.72, 0.96)
  roomRoof(main, parts, h, 'flat')
  if (crest) {
    for (const x of [0.65, main.len - 0.65])
      roomRoof(panel(main, x - 0.65, x + 0.65, 0.11), parts, h, 'hip', clay, eave + 0.62, 2.28)
  } else {
    for (const x of [0.42, main.len - 0.42]) block(w, parts, x, 0.83, 0.98, 1.82, eave, eave + 0.86, paint)
    roomRoof(panel(w, garage - 2.46, garage + 2.46, 1.02), parts, h, 'hip', clay, eave + 0.91, 2.59)
    block(w, parts, 3.42, 5.91, -6.47, 5.55, eave, 35.27, paint)
  }
  if (crest) block(w, parts, h.door, 1.65, 0, 3.78, eave - 0.55, eave + 0.1, paint)
  if (!near) return
  const y = pairDrive(w, h, crest ? 0x272627 : 0x817975, 0)
  const left = garage - span / 2 - 0.53
  w.ledge(iron, left, y + 1.12, 0.87, 2.24, 0.11, 0.081)
  w.ledge(crest ? 0x474445 : 0x6a6460, left, y + 1.09, 0.76, 2.15, 0.038, 0.156)
  w.ledge(ivory, left + 0.27, y + 1.06, 0.047, 0.23, 0.039, 0.19)
  for (const s of [-1, 1]) w.ledge(trim, garage + s * span / 2, y + 1.14, 0.07, 2.25, 0.19, 0.127)
  for (const f of faces) {
    windowPane(f, f.len / 2, eave - 2.28, f.len - 0.22, 1.63, 1, 0.038, trim)
    if (crest) arch(f, f.len / 2, eave - 0.55, (f.len - 0.15) / 2, 0.12, 0.22, 0.055, paint, 0x66646a)
  }
  if (crest) {
    for (const [f, x, level] of [[main, garage, eave + 0.14], [w, h.door, eave - 0.22]] as const) {
      for (const s of [-1, 1]) {
        w.b.rod(iron, f.pt(x, level + 0.13, 0.09), f.pt(x + s * 0.52, level - 0.05, 0.09), 0.14)
        f.ledge(iron, x + s * 0.28, level - 0.065, 0.21, 0.12, 0.12, 0.081)
      }
      f.ledge(iron, x, level, 0.25, 0.31, 0.15, 0.078)
    }
    shrub(w, garage + 2.14, 1.05, 0.65)
  }
}

export const judah43WestSite = (id: string) => homes.has(id)

export function judah43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  if (!site || site.anchor !== lot.p[0][0] || site.count !== lot.p.length) return
  // Stop private paving at the sidewalk along 43rd, preserving the driveway angle.
  const reach = site.reach - 3.8
  const cut = site.garage + (site.cut - site.garage) * reach / site.reach
  const h = { ...site, reach, cut }
  const parts: Part[] = []
  const { style, eave, trim, paint, garage } = h
  if (style === 'vent' || style === 'burgundy' || style === 'peach') {
    const { w, l, r } = pairedRooms(b, lot, parts, { ...h, project: 'right' }, 0x494443, paint, 'hip')
    if (near) {
      pairEntry(w, h, style === 'burgundy' ? 'round' : 'point', 0xbab1a5, trim)
      pairDrive(w, h, h.enamel, style === 'peach' ? 4 : 0)
      windowPane(l, l.len / 2, eave - 2.11, 1.5, 1.54, 2, 0.055, style === 'vent' ? ivory : trim)
      windowPane(r, r.len / 2, eave - 2.26, 2.24, 1.76, 3, 0.064, style === 'vent' ? ivory : trim)
      if (style === 'vent') shutters(l, eave - 2.18, 1.51, trim, true)
      if (h.roof === 'gable') roundel(r, r.len / 2, eave + 0.58, 0.25, 12, 0.15)
      if (style !== 'vent') r.ledge(style === 'peach' ? clay : trim, r.len / 2, eave - 2.89, r.len, 0.09, 0.17, 0.095)
    }
  } else {
    const w = streetShell(b, lot, parts, h)
    if (style === 'hedge' || style === 'sand') corners(b, lot, w, parts, h, near)
    if (style === 'sand' || style === 'pearl' || style === 'ebony' || style === 'shutters') tall(w, parts, h, near)
    else if (style === 'porch' || style === 'bungalow') porch(w, parts, h, near, access)
    else if (style === 'twin' || style === 'twins') twins(w, parts, h, near)
    else if (style === 'cedar' || style === 'dormer' || style === 'attic') gables(w, parts, h, near, access)
    else if (style === 'terrace' || style === 'crown' || style === 'clay') terrace(w, parts, h, near, access)
    else if (style === 'mint' || style === 'sage') greens(w, parts, h, near)
    else if (style === 'crest' || style === 'crenel') grayBays(w, parts, h, near, access)
    else if (style === 'shuttersGable') {
      const face = projection(w, parts, garage, 5.97, eave - 2.96, eave, paint)
      roomRoof(face, parts, h, 'gable', 0x584e49)
      flight(w, h, near, access)
      if (near) {
        pairDrive(w, h, 0x615848, 2)
        windowPane(face, face.len / 2, eave - 2.35, 2.81, 1.91, 4, 0.061, trim)
        shutters(face, eave - 2.35, 2.81, ivory, true)
        balcony(face, 4.65, eave - 2.51, iron, true)
      }
    } else if (style === 'rear') {
      roomRoof(w, parts, h, 'flat')
      if (near) {
        pairEntry(w, h, 'bars')
        for (const u of [1.23, 3.51, 5.82]) windowPane(w, u, eave - 2.23, u === 3.51 ? 1.47 : 0.93, 1.49, 2)
        shrub(w, 5.21, 1.12, 1.77)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}

// Align the trunks with the planting strips on either side of the driveways.
export function judah43WestTree([x, z]: Point): Point {
  if (x === -8705.5 && z === 2278.8) return [-8705.84, 2281.26]
  if (x === -8708.2 && z === 2293.9) return [-8707.04, 2294.58]
  if (x === -8710.5 && z === 2328.5) return [-8710.68, 2329.61]
  return [x, z]
}
