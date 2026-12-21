import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, volume, railing, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, garageArch, roomRoof } from './rowHouse'
import { portalSteps, type Access } from './portalSteps'
import { driveway } from './forestView'
import { pairedCap, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0143454', { anchor: -8902.44, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0xf8f6ef,
    paint: 0xc4b698, roof: 'flat', eave: 33.48, peak: 34.39, door: 1.05, garage: 4.16, cut: 3.85, reach: 1.82,
    enamel: 0xf3f0e8, span: 2.56, width: 1.01, recess: 0 }],
  ['0140884', { anchor: -8903.16, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe3dfd7,
    paint: 0xcdc0a7, roof: 'flat', eave: 33.1, peak: 34.4, door: 5.71, garage: 1.86, cut: 1.52, reach: 2.47,
    enamel: 0x72574b, span: 2.7, width: 1.36, recess: 0.13 }],
  ['0062397', { anchor: -8896.14, count: 12, edge: 6, outline: 'plain', project: 'right', trim: 0x353637,
    paint: 0xeef0e7, roof: 'hip', eave: 33.17, peak: 34.46, door: 5.7, garage: 1.88, cut: 1.93, reach: 3.01,
    enamel: 0xb7c9ac, span: 2.61, width: 1.19, recess: 0.12 }],
  ['0039556', { anchor: -8891.83, count: 6, edge: 1, outline: 'plain', project: 'right', trim: 0x403a37,
    paint: 0xdccab1, roof: 'flat', eave: 33.25, peak: 34.27, door: 5.8, garage: 1.92, cut: 1.65, reach: 3.97,
    enamel: 0xbba182, span: 2.6, width: 1.25, recess: 0.18 }],
  ['0138565', { anchor: -8904.08, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f5ef,
    paint: 0xdad8ce, roof: 'gable', eave: 33.02, peak: 34.35, door: 5.91, garage: 1.78, cut: 1.96, reach: 3.86,
    enamel: 0xe4e0d9, span: 2.58, width: 1.22, recess: 0.14 }],
  ['0143250', { anchor: -8904.89, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f4ee,
    paint: 0xf5e293, roof: 'flat', eave: 32.96, peak: 33.54, door: 5.85, garage: 1.92, cut: 2.15, reach: 4.01,
    enamel: 0xfef9e9, span: 2.52, width: 1.24, recess: 0.19 }],
  ['0142079', { anchor: -8905.65, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf4f4ef,
    paint: 0xc5ad91, roof: 'hip', eave: 32.92, peak: 33.98, door: 5.69, garage: 1.8, cut: 1.63, reach: 3.91,
    enamel: 0x91413a, span: 2.61, width: 1.22, recess: 0.12 }],
  ['0115125', { anchor: -8906.42, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf6f5ef,
    paint: 0xb5c5b9, roof: 'flat', eave: 32.89, peak: 33.85, door: 5.63, garage: 1.73, cut: 1.35, reach: 4.1,
    enamel: 0xe8e4dd, span: 2.54, width: 1.26, recess: 0.2 }],
  ['0139005', { anchor: -8906.99, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf4f1ed,
    paint: 0x8d4437, roof: 'hip', eave: 32.79, peak: 33.84, door: 5.78, garage: 1.89, cut: 1.29, reach: 3.94,
    enamel: 0x47573d, span: 2.64, width: 1.23, recess: 0.68 }],
  ['0140815', { anchor: -8907.91, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xfffff6,
    paint: 0xebded3, roof: 'flat', eave: 32.69, peak: 33.41, door: 5.62, garage: 1.89, cut: 1.64, reach: 4.06,
    enamel: 0xd2c7bc, span: 2.54, width: 1.26, recess: 0.75 }],
  ['0141689', { anchor: -8908.71, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x504c46,
    paint: 0xd8cdb8, roof: 'gable', eave: 32.42, peak: 33.55, door: 5.76, garage: 1.89, cut: 1.09, reach: 3.92,
    enamel: 0xc1a680, span: 2.56, width: 1.31, recess: 0.83 }],
  ['0139587', { anchor: -8909.57, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x3c3c44,
    paint: 0xf4f5ec, roof: 'flat', eave: 32.04, peak: 32.88, door: 5.68, garage: 1.86, cut: 1.53, reach: 4.06,
    enamel: 0xf0efe9, span: 2.63, width: 1.38, recess: 0.77 }],
  ['0095125', { anchor: -8910.37, count: 11, edge: 9, outline: 'plain', project: 'right', trim: 0xfffdf7,
    paint: 0x96908a, roof: 'flat', eave: 31.31, peak: 32.09, door: 5.59, garage: 1.85, cut: 1.18, reach: 3.9,
    enamel: 0x364063, span: 2.58, width: 1.44, recess: 0.66 }],
  ['0143186', { anchor: -8911.0, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf9f5f1,
    paint: 0xdcae94, roof: 'flat', eave: 30.52, peak: 31.71, door: 5.68, garage: 1.88, cut: 1.29, reach: 4.15,
    enamel: 0xb18b72, span: 2.56, width: 1.31, recess: 0.63 }],
  ['0112365', { anchor: -8911.97, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xfffefb,
    paint: 0xbbcb99, roof: 'hip', eave: 29.96, peak: 31.22, door: 5.51, garage: 1.88, cut: 1.58, reach: 3.86,
    enamel: 0xecebe2, span: 2.54, width: 1.27, recess: 0.68 }],
  ['0110860', { anchor: -8913.58, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x3c383b,
    paint: 0xebe5d2, roof: 'flat', eave: 29.29, peak: 30.26, door: 5.79, garage: 1.76, cut: 2.07, reach: 3.06,
    enamel: 0x495547, span: 2.6, width: 1.29, recess: 0.86 }],
  ['0139994', { anchor: -8925.68, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x793c40,
    paint: 0x9396a1, roof: 'gable', eave: 28.45, peak: 29.73, door: 5.85, garage: 1.78, cut: 1.55, reach: 2.37,
    enamel: 0xf1eee6, span: 2.58, width: 1.35, recess: 0.13 }],
])

const ulloa = '0058350', sideStair = '0143454', lattice = '0140884', mint = '0062397'
const cream = '0039556', clapboard = '0138565', yellow = '0143250', russet = '0139005'
const redShutters = '0142079', seafoam = '0115125'
const stepped = '0140815', tan = '0141689', fluted = '0139587', gray = '0095125'
const peach = '0143186', green = '0112365', deco = '0110860', blue = '0139994', vicente = '0014993'

export const ulloa43EastSite = (id: string) => homes.has(id) || id === ulloa || id === vicente

function ulloaPorch(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot, w = new Wall(b, ...p[1], ...p[2])
  const sage = 0xbdbfa1, indigo = 0x475780
  const h = { edge: 1, outline: 'plain' as const, paint: sage, eave: 33.89, peak: 35.1, door: 1.62 }
  // The north corner is open on two sides beneath the upper room.
  shell(b, parts, [p[0], point(w, 0, -2.24), point(w, 3.4, -2.24), point(w, 3.4, 0), ...p.slice(2)],
    26.9, 30.86, sage)
  shell(b, parts, p, 30.86, h.eave, sage)
  b.post(sage, ...w.pt(0.38, 27.57, -0.37), 3.32, 0.18)
  parts.push(volume(w, 0.38, -0.37, 0.33, 0.33, 27.57, 30.87))
  roomRoof(panel(w, 0, 9.42, 0), parts, h, 'hip', 0x514e4c, 34.7, 8.4)
  const front = projection(w, parts, 13.02, 7.21, 30.93, h.eave, indigo)
  roomRoof(front, parts, { ...h, paint: indigo }, 'gable', 0x514e4c, h.peak, 7.08)
  front.ledge(0x86343c, 3.6, 30.96, 7.23, 0.29, 0.12, 0.045)
  block(w, parts, w.len + 1.96, 3.96, 0, 0.17, 27.33, 29.64, indigo)
  if (!near) return
  for (let j = 0; j < 9; j++) {
    const x = 2.67 + j * 0.081
    const rise = 0.73 - Math.sqrt(0.73 ** 2 - (x - 2.67) ** 2)
    w.ledge(sage, x, 30.93 - rise / 2, 0.083, rise + 0.17, 0.27, -0.126)
  }
  w.face('flat', 0x514b41, 1.12, 27.93, 1.04, 2.22, -2.19)
  driveway(panel(w, 0, 3.4, -2.24), 1.62, 1.62, 5.41, 0xc2b49e, 1.43)
  for (const [x, y, span, height, panes] of [[1.31, 31.86, 2.15, 1.68, 3], [5.49, 32.42, 2.24, 1.19, 3],
    [5.49, 29.86, 2.31, 0.78, 3], [10.72, 29.02, 1.41, 1.55, 2], [12.24, 29.02, 1.39, 1.55, 2],
    [14.79, 29.15, 3.18, 1.48, 3]]) windowPane(w, x, y, span, height, panes, 0.06, x > 13 ? indigo : ivory)
  for (let i = 0; i < 21; i++) front.ledge(0x364463, 0.13 + i * 0.34, 32.47, 0.037, 2.77, 0.045, 0.04)
  windowPane(front, 2.83, 31.29, 1.39, 1.93, 2, 0.096)
  windowPane(front, 5.96, 32.69, 1.13, 0.53, 2, 0.096)
  for (const x of [3.91, 5.86, 8.37, 9.42, 11.37, 13.5, 15.36]) shrub(w, x, 0.68, 0.92)
  for (let i = 0; i < 5; i++) w.ledge(0x67769a, w.len + i * 0.96, 29.16, 0.09, 0.98, 0.13, 0.07)
  const side = new Wall(b, ...p[0], ...p[1])
  for (const x of [2.16, 5.42, 8.05]) windowPane(side, x, 31.91, 1.51, 1.54, 2, 0.067)
}

function sideLanding(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const { p } = lot, w = new Wall(b, ...p[2], ...p[3])
  shell(b, parts, p, 26.82, h.eave, h.paint)
  roomRoof(w, parts, h, 'flat')
  const bay = projection(w, parts, 4.07, 4.67, 30.43, 34.21, h.paint)
  avenueSteps(new Wall(b, ...p[4], ...p[5]), { ...h, door: 0.59, width: 1.16 }, 30.35, 3.37, 3.8, near, access, 1, 0xaaa599)
  if (!near) return
  const y = pairDrive(w, h, 0xb4ab96, 2)
  garageArch(w, h.garage, h.span, y, h.paint)
  for (const x of [0.59, 1.53]) w.ledge(ivory, x, 28.84, 0.058, 2.29, 0.083, 0.075)
  w.face('flat', 0x948971, 0.61, 27.69, 0.91, 2.29, 0.05)
  w.ledge(ivory, h.door, 30.01, 1.09, 0.09, 0.29, 0.12)
  driveway(w, h.door, h.door, h.reach, 0xb9b3a8, 1.24)
  windowPane(bay, 0.96, 31.31, 0.92, 1.78, 1, 0.069)
  windowPane(bay, 3.56, 31.31, 1.68, 1.78, 2, 0.069)
  for (const x of [2.16, 5.97]) shrub(w, x, 0.58, 1.31)
}

function pair(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { eave, peak, trim, paint, garage, span, enamel, door } = h
  const tile = id === mint ? 0x694f44 : 0x54504f
  const { w, l, r } = id === lattice || id === gray || h.roof === 'hip'
    ? pairedCap(b, lot, parts, h, tile)
    : pairedRooms(b, lot, parts, h, tile, paint, 'hip')
  const x = w.len / 4, y = eave - 2.41
  if ([lattice, mint, cream, peach, green, blue].includes(id)) {
    const u = l.len - 0.32
    block(l, parts, u, 0.74, -0.46, 0.83, eave - 0.09, peak + 0.39, paint)
    l.ledge(iron, u, peak + 0.58, 0.29, 0.38, 0.28, -0.79)
    l.ledge(iron, u, peak + 0.76, 0.46, 0.069, 0.43, -0.79)
  }
  if (id === stepped) for (const u of [0.32, l.len - 0.31])
    block(l, parts, u, 0.65, 0.08, 0.39, peak - 0.36, peak + 0.11, paint)
  if (!near) return
  if (id === blue) {
    b.triangle('flat', ivory, r.pt(0.1, eave, 0.052), r.pt(r.len - 0.1, eave, 0.052), r.pt(x, peak - 0.07, 0.052))
    w.ledge(ivory, w.len / 2, eave - 2.87, w.len, 0.12, 0.16, 0.097)
  }
  if (id === redShutters) shutters(r, y + 0.18, 1.42, 0x8d4440, true)
  if (id === seafoam) for (const s of [-1, 1])
    r.ledge(paint, x + s * 0.95, y + 0.92, 0.22, 3.29, 0.19, 0.09)
  const border = id === blue ? 0xfaeee2 : enamel
  const light = [lattice, gray, russet, green, yellow, fluted, stepped, redShutters, seafoam].includes(id) ? 0 : 3
  const floor = pairDrive(w, { ...h, enamel: border },
    id === blue ? 0x8c303b : [lattice, gray, stepped].includes(id) ? 0xbfb4a6
      : id === redShutters ? 0xc2ae9b : id === seafoam ? 0x605c54 : id === yellow || id === green ? paint : id === russet ? 0x6a302d : enamel, light)
  if (id === green || id === stepped) for (const s of [-1, 1]) {
    const u = garage + s * 0.69
    windowPane(w, u, floor + 1.73, id === green ? 0.93 : 0.53, 0.33, 1, 0.146)
    if (id === green) for (const d of [-1, 1])
      b.rod(ivory, w.pt(u, floor + 1.79, 0.23), w.pt(u + d * 0.39, floor + 2.02, 0.23), 0.035)
  }
  if ([lattice, mint, yellow, blue, clapboard, cream].includes(id))
    pairEntry(w, h, id === lattice || id === yellow ? 'cross' : id === cream ? 'bars' : 'round')
  else {
    const entry = panel(w, 0, w.len, -(h.recess ?? 0))
    if (id === tan || id === green || id === stepped) garageArch(w, door, h.width, eave - 5.24, paint)
    const foot = b.at(...point(entry, door, 0))
    entry.face('flat', 0x403b37, door - h.width / 2, foot, h.width, 2.38, 0.04)
    entry.ledge(id === green ? 0x79826c : 0x574440, door, foot + 1.05, 0.88, 2.1, 0.04, 0.08)
    driveway(entry, door, door, h.reach + (h.recess ?? 0), 0xb1a697, h.width)
  }
  if (id === clapboard) {
    for (let j = 0; j < 31; j++) w.ledge(0xbfbdb4, x, eave - 0.13 - j * 0.173, l.len, 0.025, 0.04, 0.034)
    for (let j = 0; j < 16; j++) r.ledge(0xbfbdb4, x, eave - 0.13 - j * 0.173, r.len, 0.025, 0.04, 0.034)
  }
  if (id === fluted || id === cream || id === deco) {
    for (const s of [-1, 1]) {
      const n = id === fluted ? 5 : 1
      for (let i = 0; i < n; i++) r.ledge(paint, x + s * (0.84 + 0.212 * i), (peak + y - 0.49) / 2,
        0.123, peak - y + 0.49, 0.13, 0.079)
      if (id !== fluted) for (let j = 0; j < 6; j++)
        r.ledge(0xb6ab98, x + s * 1.38, eave - 2.51 + 0.56 * j, 0.92, 0.031, 0.035, 0.039)
    }
  }
  if (id === gray || id === peach || id === stepped) for (const lift of [-0.11, -0.34])
    r.ledge(id === gray ? 0x414668 : id === peach ? 0xbfbdba : ivory, x, peak + lift, r.len, 0.093, 0.104, 0.066)
  const frame = [lattice, peach, green, gray, fluted].includes(id) ? ivory : trim
  windowPane(l, x, y, 2.02, 1.92, [cream, gray, blue, yellow, green].includes(id) ? 3 : 2, 0.072, frame)
  windowPane(r, x, y + 0.26, 1.42, 1.66, 2, 0.072, frame)
  if (id === mint || id === yellow) {
    shutters(r, y + 0.18, 1.42, trim, true)
    shutters(l, y, 2.02, trim, true)
  }
  if (id === gray || id === mint || id === green || id === blue || id === redShutters)
    l.ledge(frame, x, y + 0.49, 2.04, 0.086, 0.066, 0.15)
  if (id === lattice || id === mint || id === clapboard || id === blue)
    for (const u of [3.98, w.len - 0.55]) shrub(w, u, 0.91, id === lattice ? 1.37 : 0.85)
  if (id === stepped || id === tan || id === gray || id === peach)
    for (const u of [3.94, w.len - 0.58]) {
      w.ledge(0x99584a, u, b.at(...point(w, u, 1.03)) + 0.12, 1.15, 0.34, 0.92, 1.03)
      shrub(w, u, 1.03, id === peach ? 1.04 : 0.59)
    }
}

// Two galleries connect the units behind a pair of exterior stair flights.
// The short flight reaches the first gallery from the uphill end of the walk.
function vicenteCorner(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot
  const limestone = 0xe2dfcc, sage = 0xaaa994, tread = 0x9f5249
  const north = new Wall(b, ...p[1], ...p[2]), porch = new Wall(b, ...p[3], ...p[4])
  const south = new Wall(b, ...p[5], ...p[6]), side = new Wall(b, ...p[7], ...p[8])
  shell(b, parts, p, 17.89, 20.98, 0xa7a28d)
  shell(b, parts, p, 20.98, 26.72, limestone)
  const bay = projection(south, parts, 6.87, 2.79, 23.76, 26.68, sage)
  block(porch, parts, 2.88, 5.79, 3.07, 3.12, 26.46, 26.76, limestone)
  const stair = new Wall(b, ...point(porch, 4.36, 1.54), ...point(porch, 4.36, 2.86))
  for (const [y, run] of [[21.13, 1.56], [23.87, 3.31]]) {
    const low = y < 22
    const deck = (u: number, d: number, width: number, depth: number) => {
      porch.ledge(limestone, u, y - 0.11, width, 0.17, depth, d)
      porch.ledge(tread, u, y - 0.019, width, 0.047, depth, d)
      if (access) access.colliders.push(access.walker.box(...porch.pt(u, y - 0.1, d), width, 0.2, depth, porch.yaw))
    }
    deck(2.87, 0.77, 5.75, 1.54)
    deck(5.05, 2.2, 1.39, 1.32)
    if (low) deck(0.53, 2.2, 1.06, 1.32)
    portalSteps(stair, y, run, near, access, [0, stair.len], tread, low ? undefined : 21.13, true)
    if (near) {
      railing(porch, 5.05, y, 1.39, 2.83)
      railing(porch, low ? 0.53 : 2.16, y, low ? 1.06 : 4.32, low ? 2.83 : 1.5)
      for (const u of [0.68, 5.16]) porch.face('flat', 0x665849, u - 0.47, y, 0.94, 2.14, 0.057)
      windowPane(porch, 2.88, y + 0.41, 2.71, 1.66, 3, 0.06)
    }
  }
  if (!near) return
  for (const u of [4.43, 5.56]) b.post(limestone, ...porch.pt(u, 19.47, 2.74), 6.99, 0.073)
  for (const u of [0.11, 0.98]) b.post(limestone, ...porch.pt(u, 19.57, 2.74), 1.53, 0.072)
  driveway(porch, 3.51, 2.82, 5.47, tread, 3.91)
  south.face('flat', sage, 0, 23.76, 5.51, 2.91, 0.034)
  for (const pane of [south, bay]) {
    const width = pane === bay ? bay.len : 5.49
    for (let i = 0.1; i < width; i += 0.139)
      pane.ledge(0x928e7e, i, 25.19, 0.026, 2.86, 0.048, 0.056)
  }
  for (const u of [2.26, 6.35]) {
    paneled(side, u, 3.56, b.at(...point(side, u, 0)), 0xb0aa96, 0xc2bda7)
    driveway(side, u, u, 5.04, 0xb8b09f, 3.81)
  }
  for (const y of [21.87, 24.62]) {
    for (const x of [1.65, 5.32, 8.42]) windowPane(north, x, y, 2.58, 1.54, 3, 0.067)
    windowPane(south, 2.71, y, 2.42, 1.55, 3, 0.106)
    if (y < 23) windowPane(south, 6.83, y, 2.53, 1.52, 2, 0.064)
    for (const x of [1.64, 4.58, 7.64]) windowPane(side, x, y + 0.08, 1.92, 1.32, 2, 0.074)
  }
  for (const x of [2.44, 3.78, 5.11, 6.47, 7.08]) shrub(south, x, 1.11, 2.02)
  for (const x of [7.25, 8.39, 9.17]) {
    b.post(0x574532, ...north.pt(x, 20.17, 1.69), 2.41, 0.18)
    b.solid('crown', 0x3d5236, ...north.pt(x, 22.83, 1.69), 2.49, x === 8.39 ? 5.52 : 4.24, 2.66)
  }
}

export function ulloa43East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, parts: Part[] = []
  if (id === ulloa) {
    if (p.length !== 6 || p[0][0] !== -8903.16) return
    ulloaPorch(b, lot, parts, near)
  } else if (id === vicente) {
    if (p.length !== 13 || p[0][0] !== -8918.39) return
    vicenteCorner(b, lot, parts, near, access)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    if (id === sideStair) sideLanding(b, lot, parts, h, near, access)
    else pair(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
