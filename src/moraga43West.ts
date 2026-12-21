import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, paneled, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import type { Access } from './portalSteps'
import { balcony, garageArch, roomRoof } from './rowHouse'
import { driveway } from './forestView'
import { fanlights, pairedRooms, pairDrive, pairEntry, quoins, shutters, splitRooms, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0116081', { anchor: -8769.05, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x8b4352,
    paint: 0xe6e0df, roof: 'hip', eave: 29.79, peak: 31.29, door: 5.72, garage: 1.92, cut: 2.18, reach: 6.22,
    enamel: 0x934558, span: 2.52, width: 1.44, recess: 0.43 }],
  ['0139835', { anchor: -8771.34, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x514237,
    paint: 0x827467, roof: 'flat', eave: 29.7, peak: 30.43, door: 5.61, garage: 1.78, cut: 2.66, reach: 7.29,
    enamel: 0x948068, span: 2.59, width: 1.41, recess: 0.54 }],
  ['0132487', { anchor: -8772.03, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x343537,
    paint: 0xe5e1d6, roof: 'gable', eave: 29.65, peak: 30.97, door: 5.77, garage: 1.93, cut: 2.74, reach: 7.32,
    enamel: 0xece9eb, span: 2.53, width: 1.44, recess: 0.48 }],
  ['0142866', { anchor: -8773.6, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xeee5d9,
    paint: 0xd59177, roof: 'gable', eave: 29.2, peak: 30.53, door: 4.32, garage: 1.77, cut: 2.84, reach: 7.22,
    enamel: 0xd6c2af, span: 2.56, width: 1.34, recess: 1.22 }],
  ['0140533', { anchor: -8773.6, count: 8, edge: 3, end: 0, outline: 'plain', project: 'left', trim: 0xf0eee4,
    paint: 0xd6d5ce, roof: 'flat', eave: 29.05, peak: 29.91, door: 4.29, garage: 1.8, cut: 2.08, reach: 7.58,
    enamel: 0xdddcd3, span: 2.53, width: 1.34, recess: 1.28 }],
  ['0142270', { anchor: -8774.67, count: 7, edge: 0, end: 4, outline: 'plain', project: 'left', trim: 0xf2efe5,
    paint: 0xded4b6, roof: 'hip', eave: 29, peak: 30.44, door: 4.26, garage: 1.77, cut: 2.62, reach: 7.47,
    enamel: 0xdbd2c1, span: 2.48, width: 1.34, recess: 1.27 }],
  ['0143856', { anchor: -8775.43, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf5ece0,
    paint: 0xd5b991, roof: 'hip', eave: 28.82, peak: 29.88, door: 4.26, garage: 1.78, cut: 2.26, reach: 7.32,
    enamel: 0xece7dc, span: 2.49, width: 1.33, recess: 1.31 }],
  ['0143212', { anchor: -8776.23, count: 8, edge: 0, end: 5, outline: 'plain', project: 'left', trim: 0xe6e4df,
    paint: 0x8f9199, roof: 'gable', eave: 28.71, peak: 30.36, door: 4.38, garage: 1.84, cut: 2.62, reach: 7.51,
    enamel: 0xe7e2e0, span: 2.55, width: 1.34, recess: 1.27 }],
  ['0141296', { anchor: -8776.37, count: 7, edge: 0, end: 4, outline: 'plain', project: 'left', trim: 0xdddbd3,
    paint: 0xae9288, roof: 'hip', eave: 28.57, peak: 29.94, door: 4.38, garage: 1.87, cut: 2.08, reach: 7.32,
    enamel: 0xece9dd, span: 2.53, width: 1.34, recess: 1.25 }],
  ['0122565', { anchor: -8788.21, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xeee9e2,
    paint: 0x87ae9e, roof: 'flat', eave: 29.02, peak: 29.93, door: 5.18, garage: 1.76, cut: 2.08, reach: 7.12,
    enamel: 0xe7f0ec, span: 2.56, width: 1.55, recess: 0.43 }],
  ['0147341', { anchor: -8778.05, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe8e5dd,
    paint: 0xd9cda8, roof: 'hip', eave: 28.88, peak: 30.33, door: 1.97, garage: 5.44, cut: 6.19, reach: 7.13,
    enamel: 0xe2decc, span: 2.52, width: 1.51, recess: 0.41 }],
  ['0145014', { anchor: -8778.86, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x433636,
    paint: 0xd5b3a0, roof: 'flat', eave: 28.75, peak: 29.46, door: 5.38, garage: 1.81, cut: 1.39, reach: 7.22,
    enamel: 0xb98778, span: 2.49, width: 1.51, recess: 1.27 }],
  ['0145422', { anchor: -8779.39, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0x363a3e,
    paint: 0xdfcca4, roof: 'gable', eave: 28.63, peak: 29.86, door: 1.99, garage: 5.56, cut: 4.45, reach: 7.09,
    enamel: 0x6a7781, span: 2.54, width: 1.52, recess: 0.52 }],
  ['0127621', { anchor: -8780.55, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xeeefec,
    paint: 0xcaccae, roof: 'flat', eave: 28.57, peak: 29.16, door: 5.39, garage: 1.82, cut: 1.38, reach: 7.17,
    enamel: 0x939880, span: 2.5, width: 1.61, recess: 0.56 }],
  ['0143922', { anchor: -8781.04, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x452d2b,
    paint: 0xdfc091, roof: 'hip', eave: 28.32, peak: 29.39, door: 1.82, garage: 5.59, cut: 6.14, reach: 7.13,
    enamel: 0x758fbd, span: 2.57, width: 1.52, recess: 0.44 }],
  ['0146493', { anchor: -8781.91, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf1eee7,
    paint: 0x6d6465, roof: 'hip', eave: 28.23, peak: 29.26, door: 5.29, garage: 1.74, cut: 1.48, reach: 7.22,
    enamel: 0xebe5dc, span: 2.54, width: 1.51, recess: 0.48 }],
  ['0143441', { anchor: -8782.45, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x39312e,
    paint: 0xd0ba99, roof: 'hip', eave: 27.88, peak: 28.96, door: 1.92, garage: 5.56, cut: 6.11, reach: 7.01,
    enamel: 0xa07c62, span: 2.49, width: 1.51, recess: 0.48 }],
  ['0145645', { anchor: -8783.39, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0x53413a,
    paint: 0xdfd1ad, roof: 'gable', eave: 27.68, peak: 29.1, door: 5.47, garage: 1.84, cut: 1.41, reach: 7.29,
    enamel: 0xd3c6a6, span: 2.54, width: 1.61, recess: 0.61 }],
  ['0140710', { anchor: -8794.9, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x26252c,
    paint: 0x40504b, roof: 'hip', eave: 27.31, peak: 28.59, door: 1.82, garage: 5.76, cut: 6.14, reach: 6.97,
    enamel: 0xb6a777, span: 2.53, width: 1.45, recess: 0.47 }],
  ['0096898', { anchor: -8769.56, count: 14, edge: 11, outline: 'plain', project: 'right', trim: 0xf3ecdf,
    paint: 0xd6c587, roof: 'gable', eave: 29.94, peak: 31.18, door: 5.67, garage: 1.94, cut: 1.85, reach: 5.03,
    enamel: 0xb0a263, span: 2.59, width: 1.51, recess: 0.54 }],
])

const corner = '0096898', row = '0015113', archTop = '0116081', umber = '0139835', pearl = '0132487'
const coral = '0142866', chalk = '0140533', sand = '0142270', buff = '0143856', slate = '0143212', rose = '0141296'
const jade = '0122565', flax = '0147341', peach = '0145014', rail = '0145422', mint = '0127621'
const gold = '0143922', cocoa = '0146493', tan = '0143441', cream = '0145645', noriega = '0140710'

export const moraga43WestSite = (id: string) => homes.has(id) || id === row

// The survey joins three separate addresses on a single polygon. Use its
// original rear outline, then cut three entrances into the same frontage.
function joined(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, w = new Wall(b, ...p[7], ...p[0]), span = w.len / 3
  const doors = [1.86, 2.03, 5.61], garages = [5.49, 5.57, 1.91]
  const paints = [0xd6d1cb, 0xe0cd94, 0xebe2d9]
  const y = 29.82
  const outline = [p[7]]
  for (const [i, u] of doors.entries()) {
    const x = i * span + u, r = i ? 0.82 : 1.04, recess = i ? 0.51 : 1.32
    outline.push(point(w, x - r, 0), point(w, x - r, -recess), point(w, x + r, -recess), point(w, x + r, 0))
  }
  shell(b, parts, [...outline, ...p.slice(0, 7)], lot.base - 1, y, paints[0])
  for (const [i, door] of doors.entries()) {
    const at = panel(w, i * span, (i + 1) * span, 0)
    const paint = paints[i], garage = garages[i], reach = [4.81, 4.42, 4.12][i]
    const left = panel(at, 0, span / 2, 0.03)
    const right = panel(at, span / 2, span, 0.03)
    const room = i ? projection(at, parts, span * (i === 1 ? 0.25 : 0.75), span / 2, y - 2.88, y, paint) : right
    const tile = i === 0 ? 0x784937 : 0x453e3c
    const roof = { paint, eave: y, peak: i === 2 ? 30.47 : 31.11 }
    roomRoof(room, parts, roof, i === 1 ? 'gable' : i === 0 ? 'hip' : 'flat', tile, roof.peak, 4.1)
    roomRoof(i === 1 ? right : left, parts, roof, i === 2 ? 'flat' : 'slope', tile, roof.peak - 0.4, 3.7)
    block(at, parts, door, i ? 1.78 : 2.23, 0.04, i ? 0.64 : 1.43, y - 2.87, y, paint)
    if (!near) continue
    const width = i ? 1.63 : 2.07, inset = i ? 0.51 : 1.32
    for (const [start, stop] of [[0, door - width / 2], [door + width / 2, span]])
      at.face('flat', paint, start, y - 6.17, stop - start, 6.17, 0.016)
    const entry = panel(at, 0, span, -inset)
    const floor = b.at(...point(at, garage, 0))
    const enamel = i === 1 ? 0xbca273 : 0xe4e1dc
    paneled(at, garage, 2.55, floor, ivory, enamel)
    windowPane(at, garage, floor + 1.49, 2.37, 0.45, i === 1 ? 4 : i === 2 ? 3 : 2, 0.153, ivory)
    driveway(at, garage, garage, reach, 0xc0b6aa, 2.74)
    driveway(at, door, door, reach, 0xb5a699, width)
    entry.ledge(0x262427, door, floor + 1.16, width, 2.38, 0.09, 0.052)
    if (i === 2) {
      for (let j = -5; j <= 5; j++) entry.ledge(iron, door + j * 0.14, floor + 1.19, 0.044, 2.34, 0.044, 0.14)
      quoins(room, y - 2.93, paint)
    } else garageArch(at, door, width, floor, paint)
    const x = span / 4, other = i === 1 ? right : left
    for (const side of [room, other]) {
      const narrow = i === 2 && side === other
      windowPane(side, x, y - 2.43, narrow ? 1.44 : 2.13, 1.88, 2, 0.076)
      if (i === 2) side.ledge(paint, x, y - 0.32, narrow ? 1.76 : 2.76, 0.12, 0.42, 0.21)
    }
    if (i) {
      balcony(i === 1 ? right : room, 2.66, y - 2.41, ivory, true)
      for (const side of [-1, 1]) shrub(at, door + side * 1.43, 0.91, 1.21)
    }
    if (i === 1) for (let j = 0; j < 5; j++) room.ledge(iron, x, y + 0.24 + j * 0.083, 0.35, 0.036, 0.047, 0.096)
  }
  // The next house stands at the back of the lot. A low brick wall
  // follows the property line, leaving the opening in the row intact.
  const yard = new Wall(b, -8769.13, 2815.91, -8768.42, 2808.72)
  const floor = b.at(...point(yard, 3.5, 0))
  for (const [x, width] of [[1.22, 2.31], [5.59, 3.1]]) {
    block(yard, parts, x, width, 0.06, 0.28, floor - 0.31, floor + 0.91, 0x93554a)
    if (near) yard.face('brick', 0xb26950, x - width / 2, floor - 0.13, width, 1.03, 0.072)
  }
}

function cottage(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const { id } = lot
  const { garage, door, paint, trim, width, eave } = h
  const tile = [rose, buff].includes(id) ? 0x724a3d : id === slate ? 0x785539 : 0x464241
  const step = id === sand ? 0x635244 : 0x983d36
  const { w, low, high, entry, x, u, floor, run } = splitRooms(b, lot, parts, h, tile, step, near, access)
  if (!near) return
  const base = pairDrive(w, h, [slate, rose, buff].includes(id) ? paint : h.enamel, id === sand ? 2 : 0)
  driveway(w, door, door, h.reach, 0xb4a796, width + 0.12)
  const color = id === slate ? iron : id === sand ? 0x78553f : id === rose ? 0x64483c : 0xc1b8ad
  entry.ledge(iron, door, floor + 1.11, 1.13, 2.27, 0.059, 0.034)
  entry.ledge(color, door, floor + 1.11, 1.03, 2.19, 0.055, 0.086)
  windowPane(entry, door, floor + 0.91, 0.77, 1.09, id === sand ? 1 : 2, 0.103, color)
  if (![slate, chalk].includes(id)) garageArch(panel(w, 0, w.len, 0.55), door, width, floor, paint)
  if (id === slate) for (let k = -4; k <= 4; k++) entry.ledge(0x685e55, door + k * 0.12, floor + 1.14, 0.036, 2.28, 0.047, 0.22)
  for (const side of [-1, 1]) {
    const pos = door + side * (width / 2 + 0.062)
    w.ledge(paint, pos, floor + 0.65, 0.146, 3.58, 0.69, 0.34)
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7
      entry.ledge(paint, pos, floor - 0.21 - (floor - base) * t, 0.15, 1.92, run / 7 + 0.009, 1.1 + t * run)
    }
  }
  const span = id === sand ? 1.29 : id === chalk ? 1.94 : 1.56
  windowPane(high, x, eave - 2.28, span, 1.76, 2, 0.084, trim)
  windowPane(low, u, floor + 0.28, low.len - 0.46, 1.92, id === chalk || id === rose ? 2 : 3, 0.072, trim)
  if (id === buff || id === coral) shutters(high, eave - 2.28, span, ivory, false)
  if (id === slate || id === sand || id === rose) high.ledge(trim, x, eave - 1.81, span, 0.074, 0.065, 0.154)
  if (id === chalk) high.ledge(trim, x, eave - 0.47, 2.27, 0.16, 0.51, 0.26)
  if (id === coral || id === slate) for (let i = 0; i < 4; i++)
    high.ledge(trim, x, eave + 0.39 + i * 0.09, i % 2 ? 0.24 : 0.31, 0.048, 0.054, 0.12)
  if (id === sand) {
    for (const pos of [garage - 1.42, garage + 1.42]) w.face('brick', 0x98593d, pos - 0.14, base - 0.08, 0.28, 0.98, 0.049)
    low.face('brick', 0x97563d, 0, base - 0.06, low.len, 1.04, 0.045)
    for (let j = -4; j <= 4; j++) low.ledge(ivory, u + 0.22 * j, floor + 1.24, 0.026, 1.9, 0.052, 0.184)
  }
  if ([buff, slate, sand].includes(id)) for (const dx of [-0.51, 0.47]) shrub(low, u + dx, 1.56, id === buff ? 1.78 : 0.87)
  if (id === coral) {
    shrub(w, door - 1.03, 1.44, 2.52)
    for (let k = 0; k < 11; k++) b.solid('crown', k % 2 ? 0x903640 : 0x802534,
      ...w.pt(door - 1.09 + Math.sin(k) * 0.43, base + 1.17 + k * 0.18, 1.48), 0.46, 0.57, 0.47)
  }
}

function pair(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id, p } = lot
  const { door, garage, paint, trim, eave } = h
  const tile = [corner, cream, tan, rail, flax].includes(id) ? 0x7d5140 : 0x514c4a
  const { main, other, w } = pairedRooms(b, lot, parts, h, tile)
  const x = w.len / 4, bottom = eave - 2.46
  if (id === corner) {
    // The taller rear mass fronts Moraga, behind the low 43rd Avenue gable.
    block(w, parts, 3.81, 7.25, -5.61, 8.43, eave - 0.13, 32.69, paint)
    if (near) {
      const side = new Wall(b, ...p[12], ...p[13])
      for (const u of [1.26, 4.17]) windowPane(side, u, bottom, 1.52, 1.69, 2, 0.068)
      const upper = panel(w, 0, w.len, -5.61)
      for (const u of [1.78, 5.66]) windowPane(upper, u, eave + 0.33, 1.38, 1.75, 2, 0.072, trim)
    }
  }
  if (id === jade) {
    for (const pos of [door - 1.58, door + 1.49]) {
      const extent = pos < door ? 1.81 : 0.91
      const y = b.at(...point(w, pos, 5.64))
      block(w, parts, pos, extent, 6.41, 1.65, y - 0.19, y + 0.51, 0x944b38)
      if (near) {
        w.face('brick', 0xba6c55, pos - extent / 2, y - 0.08, extent, 0.59, 6.43)
        shrub(w, pos, 5.66, 1.17)
      }
    }
  }
  if (!near) return
  const colored = [archTop, rail, cocoa, noriega, jade].includes(id)
  const apron = id === tan || id === gold ? 0x91463b : id === noriega || id === cream ? 0x809378 : 0xb6a897
  const lights = id === archTop || id === umber || id === tan || id === gold ? 3 : 0
  const y = pairDrive(w, h, colored ? id === archTop ? 0xdad5d8 : paint : h.enamel, lights, apron)
  if (id === corner) fanlights(w, h, y, 3)
  const style = [corner, jade, flax, cocoa, noriega, tan].includes(id) ? 'cross' : [mint, umber, archTop, pearl].includes(id) ? 'round' : 'bars'
  pairEntry(w, h, style, apron)
  if (id === mint || id === jade || id === peach) {
    for (const room of [main, other]) room.ledge(paint, x, eave - 0.27, room === main ? 2.68 : 1.89, 0.14, 0.42, 0.21)
  }
  if (id === archTop) arch(main, x, eave, 1.47, 0.067, 0.63, 0.14, paint, paint)
  if (id === pearl || id === rail || id === cream || id === corner)
    for (let i = 0; i < 5; i++) main.ledge(paint, x, eave + 0.31 + i * 0.074, 0.46 - i * 0.048, 0.039, 0.088, 0.115)
  const balconyRoom = id === cream || id === rail
  const broad = [mint, peach, tan, noriega, archTop].includes(id)
  for (const room of [main, other]) {
    const major = room === main
    const span = major ? broad ? 2.34 : 1.86 : id === cocoa ? 1.63 : 1.36
    const color = major || id === archTop ? trim : id === noriega || id === tan ? iron : ivory
    windowPane(room, x, bottom, span, 1.91, major && (broad || balconyRoom) ? (id === tan ? 4 : 3) : 2, 0.079, color)
    if (id === corner || id === umber || id === archTop || id === jade)
      room.ledge(color, x, bottom + 0.47, span, 0.059, 0.054, 0.164)
    if (id === tan || id === peach || id === gold || id === umber)
      room.ledge(major ? paint : trim, x, bottom - 0.093, span + 0.25, 0.13, 0.34, 0.159)
  }
  if (balconyRoom) balcony(main, 2.17, bottom, 0xe0d6b6, true)
  if (id === rail || id === cream) quoins(main, bottom - 0.48, paint)
  if (id === noriega) {
    const side = new Wall(b, ...p[1], ...p[2])
    for (const u of [1.36, 5.73, 9.91]) windowPane(side, u, bottom, 1.26, 1.66, 2, 0.075, iron)
    for (const [x, width] of [[0.45, 0.89], [3.18, 1.1], [7.38, 0.54]]) w.face('brick', 0xa95843, x - width / 2, y - 0.28, width, 1.03, 0.063)
  }
  if (id === corner || id === pearl || id === umber || id === flax || id === cream || id === mint) {
    const pos = id === mint ? door + 1.43 : door < garage ? door + 1.42 : door - 1.47
    shrub(w, pos, 1.06, id === pearl || id === flax ? 1.22 : 0.85)
    if (id === flax || id === mint) {
      for (let j = 0; j < 5; j++) {
        const depth = 2.31 + 0.78 * j
        shrub(w, pos, depth, 1.05)
        if (id === flax) shrub(w, 0.55, depth, 1.05)
      }
    }
    if (id === corner) shrub(w, door + 1.36, 1.01, 0.93)
  }
  if (id === cream) {
    driveway(w, 3.88, 3.76, h.reach, 0x884337, 1.38)
    driveway(w, 6.83, 6.83, h.reach, 0x884337, 1.06)
  }
  if (id === gold) shrub(w, 3.62, 1.07, 3.29)
}

export function moraga43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, parts: Part[] = []
  if (id === row) {
    if (p.length !== 11 || p[0][0] !== -8764.36) return
    joined(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || h.anchor !== p[0][0] || h.count !== p.length) return
    if ([coral, chalk, sand, buff, slate, rose].includes(id)) cottage(b, lot, parts, h, near, access)
    else pair(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
