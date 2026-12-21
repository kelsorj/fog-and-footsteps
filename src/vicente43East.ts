import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { roomRoof, streetShell } from './rowHouse'
import { driveway } from './forestView'
import { meshFence, pairedCap, pairedRooms, pairDrive, pairEntry, shutters, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'
import { entry } from './judahShops'

const homes = new Map<string, PairHouse>([
  ['0103007', { anchor: -8923.14, count: 8, edge: 1, outline: 'plain', project: 'left', trim: 0x383a3c,
    paint: 0xe0d5c3, roof: 'gable', eave: 25.13, peak: 26.29, door: 1.93, garage: 5.74, cut: 4.3, reach: 3.75,
    enamel: 0xc2b395, span: 2.49, width: 1.19, recess: 0.14 }],
  ['0107406', { anchor: -8924.67, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe7e9e4,
    paint: 0xb2bcb3, roof: 'flat', eave: 25.22, peak: 26.1, door: 1.84, garage: 5.72, cut: 4.57, reach: 3.88,
    enamel: 0xcdd3cf, span: 2.54, width: 1.18, recess: 0.1 }],
  ['0104466', { anchor: -8925.49, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf4ece1,
    paint: 0xeacbc9, roof: 'hip', eave: 25.34, peak: 26.4, door: 1.86, garage: 5.75, cut: 4.02, reach: 3.73,
    enamel: 0xf1efe7, span: 2.56, width: 1.23, recess: 0.13 }],
  ['0109649', { anchor: -8926.28, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf6f5ea,
    paint: 0xe5deca, roof: 'flat', eave: 25.34, peak: 26.58, door: 1.91, garage: 5.7, cut: 4.22, reach: 3.88,
    enamel: 0xeeece0, span: 2.51, width: 1.25, recess: 0.13 }],
  ['0095750', { anchor: -8926.99, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0xf6f4eb,
    paint: 0x97a18b, roof: 'hip', eave: 25.29, peak: 26.54, door: 1.91, garage: 5.6, cut: 4.72, reach: 3.92,
    enamel: 0xf6f5ed, span: 2.65, width: 1.33, recess: 0.15 }],
  ['0102514', { anchor: -8927.79, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xfbf9f0,
    paint: 0xf4ebc6, roof: 'flat', eave: 25.37, peak: 26.37, door: 1.9, garage: 5.84, cut: 5.03, reach: 3.95,
    enamel: 0xe6e4d6, span: 2.5, width: 1.25, recess: 0.12 }],
  ['0067440', { anchor: -8922.55, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfffefb,
    paint: 0xd9d9bf, roof: 'gable', eave: 25.37, peak: 26.66, door: 1.95, garage: 5.82, cut: 5.45, reach: 3.85,
    enamel: 0xf8f8f1, span: 2.66, width: 1.16, recess: 0.14 }],
  ['0136954', { anchor: -8929.41, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x5e6566,
    paint: 0xd1c8b5, roof: 'flat', eave: 25.57, peak: 26.67, door: 1.92, garage: 5.66, cut: 4.51, reach: 3.94,
    enamel: 0x545b58, span: 2.73, width: 1.21, recess: 0.09 }],
  ['0104001', { anchor: -8930.2, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf7f7ef,
    paint: 0x82aba4, roof: 'hip', eave: 25.55, peak: 26.62, door: 1.97, garage: 5.75, cut: 5.1, reach: 3.82,
    enamel: 0xeceee9, span: 2.6, width: 1.21, recess: 0.14 }],
  ['0138250', { anchor: -8930.99, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xc88983,
    paint: 0xeddbb2, roof: 'flat', eave: 25.68, peak: 26.68, door: 1.9, garage: 5.78, cut: 4.76, reach: 3.96,
    enamel: 0xc38480, span: 2.48, width: 1.54, recess: 0.1 }],
  ['0134424', { anchor: -8931.92, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfdfbf2,
    paint: 0x8bb7e1, roof: 'flat', eave: 25.8, peak: 27.1, door: 1.84, garage: 5.56, cut: 4.71, reach: 3.84,
    enamel: 0x8fb6de, span: 2.56, width: 1.16, recess: 0.12 }],
  ['0140466', { anchor: -8932.68, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfffdf6,
    paint: 0xbda481, roof: 'flat', eave: 25.87, peak: 26.84, door: 1.93, garage: 5.74, cut: 5.11, reach: 3.83,
    enamel: 0xf6f2e9, span: 2.57, width: 1.24, recess: 0.66 }],
  ['0132349', { anchor: -8933.56, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x373536,
    paint: 0xc0c3c6, roof: 'gable', eave: 25.92, peak: 27.11, door: 2.04, garage: 5.8, cut: 5.19, reach: 3.73,
    enamel: 0xf1f0eb, span: 2.52, width: 1.18, recess: 0.98 }],
  ['0140881', { anchor: -8934.32, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfffbf3,
    paint: 0xdfc3af, roof: 'flat', eave: 26, peak: 27.07, door: 1.88, garage: 5.68, cut: 4.83, reach: 3.75,
    enamel: 0xa67864, span: 2.6, width: 1.16, recess: 0.89 }],
  ['0133542', { anchor: -8935.05, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf8f6ef,
    paint: 0xa99b84, roof: 'hip', eave: 26.08, peak: 27.31, door: 1.88, garage: 5.77, cut: 5.21, reach: 3.75,
    enamel: 0xd3c9b7, span: 2.58, width: 1.29, recess: 0.84 }],
  ['0139895', { anchor: -8935.81, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe4e0d4,
    paint: 0xb5967b, roof: 'flat', eave: 26.26, peak: 27.49, door: 1.86, garage: 5.69, cut: 3.92, reach: 3.77,
    enamel: 0xd3d1b9, span: 2.57, width: 1.28, recess: 0.12 }],
  ['0134279', { anchor: -8936.55, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x292a2e,
    paint: 0xd8c6c6, roof: 'hip', eave: 26.29, peak: 27.52, door: 1.94, garage: 5.83, cut: 4.41, reach: 3.77,
    enamel: 0xece9df, span: 2.6, width: 1.51, recess: 0.11 }],
  ['0134143', { anchor: -8949.23, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xfffdf7,
    paint: 0xe4dfcd, roof: 'flat', eave: 26.33, peak: 27.63, door: 1.93, garage: 5.82, cut: 3.76, reach: 3.4,
    enamel: 0xd2cab8, span: 2.56, width: 1.19, recess: 0.16 }],
])

const shops = '0004429', screen = '0103007', mist = '0107406', rose = '0104466', bone = '0109649'
const sage = '0095750', straw = '0102514', gable = '0067440', slate = '0136954', aqua = '0104001'
const fenced = '0138250', blue = '0134424', sand = '0140466', silver = '0132349', peach = '0140881'
const mocha = '0133542', fluted = '0139895', blush = '0134279', corner = '0134143'
export const vicente43EastSite = (id: string) => id === shops || homes.has(id)

// The blue house has a parapet over the grille and a low hip over the garage.
function splitRoof(b: Batch, lot: Building, parts: Part[], h: PairHouse) {
  const w = streetShell(b, lot, parts, h)
  const l = panel(w, 0, w.len / 2, 0.65), r = panel(w, w.len / 2, w.len, 0)
  block(w, parts, w.len / 4, w.len / 2, 0.65, 0.91, h.eave - 2.91, h.eave, h.paint)
  roomRoof(l, parts, h, 'flat')
  roomRoof(r, parts, h, 'hip', 0x544e49, h.peak - 0.25, 4.1)
  return { w, l, r }
}

function house(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { eave, peak, paint, trim, garage, door, reach } = h
  const tile = id === gable || id === rose ? 0x845c4c : id === aqua || id === mocha ? 0x726e64 : 0x514e4d
  const { w, l, r } = id === blue ? splitRoof(b, lot, parts, h)
    : h.roof === 'hip' ? pairedCap(b, lot, parts, h, tile, true)
    : pairedRooms(b, lot, parts, h, tile, paint, 'hip')
  const a = w.len / 4, y = eave - 2.28
  const x = 2 * a + (id === screen || id === gable || id === silver || id === peach ? 0.44 : -0.43)
  const top = peak + (h.roof === 'gable' ? 0.06 : 0.31)
  block(w, parts, x, 0.72, -0.37, 0.78, eave - 0.07, top, paint)
  w.ledge(paint, x, top, 0.82, 0.12, 0.87, -0.76)
  w.ledge(iron, x, top + 0.15, 0.26, 0.24, 0.28, -0.76)
  w.ledge(iron, x, top + 0.29, 0.44, 0.073, 0.46, -0.76)
  if (id === screen) {
    const side = new Wall(b, ...point(w, 0.06, reach), ...point(w, 0.06, 0))
    const y = b.at(...point(w, 0, 0)), brick = 0xa35342
    meshFence(side, parts, near, 0xe1dbcf)
    for (const u of [0.12, reach - 0.12]) block(side, parts, u, 0.24, 0.13, 0.26, y - 0.28, y + 1, brick)
    for (const height of [0.09, 0.97]) side.ledge(brick, reach / 2, y + height, reach, 0.14, 0.24, 0)
  } else if (id === fenced) {
    for (const u of [0.08, w.len - 0.08]) yardFence(w, parts, u, reach, near, ivory)
    meshFence(panel(w, 0, w.len, reach), parts, near, ivory)
  }
  if (!near) return
  const left = id === slate ? 1.64 : 1.43, right = id === corner ? 1.51 : 2.08
  const ribs = [bone, sand, fluted, corner].includes(id)
  if (ribs) {
    const depth = id === fluted ? 0.24 : 0.059
    for (let j = -3; j <= 3; j++) {
      const high = peak + 0.2 - Math.abs(j) * 0.065, low = eave - 2.93
      l.ledge(paint, a + j * 0.29, (high + low) / 2, 0.263, high - low, depth, depth / 2)
    }
  }
  windowPane(l, a, y, left, 1.72, 2, id === fluted ? 0.26 : 0.083, trim)
  windowPane(r, id === corner ? 2.56 : a, y - 0.15, right, 1.89, id === corner || id === slate ? 2 : 3, 0.071, trim)
  if ([sage, gable, aqua, fenced, blue, silver, peach, blush].includes(id))
    r.ledge(trim, a, y + 0.29, right, 0.083, 0.071, 0.166)
  if ([screen, straw, gable, aqua, fenced, blue, silver, mocha].includes(id)) {
    const color = id === screen ? 0xbaaa95 : id === straw ? 0xbac184 : id === fenced ? trim : id === mocha ? 0xb3c9c8 : ivory
    shutters(l, y, left, color, id === aqua || id === blue)
  }
  if ([screen, rose, sage, gable, silver].includes(id)) {
    l.ledge(paint, a, y - 0.22, left + 0.44, 0.12, 0.39, 0.19)
    for (const u of [a - 0.68, a, a + 0.68]) l.ledge(paint, u, y - 0.33, 0.12, 0.23, 0.27, 0.13)
  }
  if (id === blue || id === fenced) {
    const band = id === blue ? ivory : 0xce918a
    for (const k of [peak - 0.28, eave - 2.79]) l.ledge(band, a, k, 2 * a, 0.12, 0.13, 0.07)
    if (id === fenced) r.ledge(band, a, peak - 0.42, 2 * a, 0.12, 0.13, 0.07)
  }
  const lights = [straw, blue, silver, corner, blush].includes(id) ? 0 : id === peach ? 6 : id === mocha ? 2 : 3
  const floor = pairDrive(w, h, id === slate || id === peach ? 0xd2bfa9 : [sage, mist, aqua].includes(id) ? paint : h.enamel,
    lights, id === fenced ? 0xb46751 : 0xb7aa98)
  if (id === blush) for (const u of [garage - 0.63, garage + 0.63]) {
    const center = w.pt(u, floor + 1.71, 0.151)
    const ray = (j: number) => w.pt(u + 0.49 * Math.cos(Math.PI * j / 12), floor + 1.71 + 0.35 * Math.sin(Math.PI * j / 12), 0.151)
    for (let j = 0; j < 12; j++) b.triangle('flat', iron, center, ray(j), ray(j + 1))
    for (const j of [3, 6, 9]) b.rod(ivory, center, ray(j), 0.025)
  }
  if (id === peach) windowPane(w, garage, floor + 1.84, h.span - 0.19, 0.4, 6, 0.134, h.enamel)
  if (id === silver || id === mocha || id === peach) {
    const back = panel(w, 0, w.len, -(h.recess ?? 0))
    arch(back, door, b.at(...point(back, door, 0)), h.width / 2, 2.03, 0.31, 0.039, paint, id === silver ? 0x51565d : 0x513d30)
    driveway(back, door, door, reach + (h.recess ?? 0), 0xb8aa95, h.width)
  } else {
    const style = [screen, aqua, gable].includes(id) ? 'round' : [straw, fluted, blue, blush].includes(id) ? 'cross' : 'bars'
    pairEntry(w, h, style, id === fenced ? 0xb36950 : 0xb7ad9f)
  }
  if ([screen, aqua, silver, gable].includes(id)) {
    for (const u of [0.52, 3.25]) {
      w.ledge(id === gable ? ivory : 0xa85b44, u, floor + 0.16, 1.01, 0.32, 0.63, 0.39)
      if (id !== screen) shrub(w, u, 0.53, id === gable ? 0.86 : 0.44)
    }
  }
  if ([sage, straw, fenced, sand, fluted, blush, peach].includes(id))
    for (const u of [0.6, 3.19]) shrub(w, u, 0.63, id === fluted || id === blush ? 1.43 : 0.86)
  if (id === aqua) for (const room of [l, r]) {
    const span = room === l ? left : right
    for (let j = 0; j < 12; j++) room.ledge(ivory, a, y + j * 0.136, span - 0.09, 0.032, 0.035, 0.163)
  }
  if (id === straw || id === gable) {
    for (let j = 0; j < 5; j++) {
      const v = (j + 0.5) * reach / 5
      w.ledge(0xd0c5b4, door, b.at(...point(w, door, v)) + 0.078, h.width, 0.034, reach / 5 - 0.055, v)
    }
  }
  if (id === corner) {
    const side = new Wall(b, ...lot.p[3], ...lot.p[4])
    for (const u of [1.9, 8.46]) windowPane(side, u, y - 0.12, 1.84, 1.8, 2, 0.05)
    windowPane(side, 8.46, floor + 0.97, 1.43, 1.04, 2, 0.05)
    side.ledge(paint, side.len / 2, floor + 2.36, side.len, 0.082, 0.13, 0.063)
  }
}

// Keep all three elevations of the corner building distinct. The low rear
// loading doors face the parking lot, not the retail windows along Vicente.
function shop(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const [a, c, d, e] = lot.p, front = new Wall(b, ...a, ...c), side = new Wall(b, ...c, ...d)
  const rear = new Wall(b, ...d, ...e)
  const left = point(front, front.len - 1.94, 0), right = point(side, 1.94, 0)
  const chamfer = new Wall(b, ...left, ...right)
  const beige = 0xdcc6ad, wine = 0x733945, crown = 26.74
  shell(b, parts, [a, left, right, d, e], 18, 24.67, beige)
  block(front, parts, front.len - 2.65, 5.3, 0.05, 5.47, 22.87, crown, beige)
  block(front, parts, 9.68, 19.36, 1.09, 1.29, 22.64, 24.36, 0xd4ada0)
  block(front, parts, front.len - 2.56, 6.66, 0.83, 6.44, 22.79, 22.98, wine)
  block(front, parts, front.len - 0.26, 0.32, -0.1, 0.32, 18.23, 22.87, beige)
  if (!near) return
  for (const [wall, center] of [[front, front.len - 2.65], [side, 2.65]] as const) {
    for (const u of [center - 1.37, center, center + 1.37])
      wall.ledge(wine, u, 24.87, u === center ? 0.082 : 0.22, 3.82, 0.17, 0.097)
    for (const h of [23.03, 24.23, 25.43, 26.63]) wall.ledge(wine, center, h, 2.83, 0.1, 0.16, 0.087)
  }
  front.ledge(wine, 9.68, 22.65, 19.36, 0.15, 1.14, 0.54)
  for (const u of [2.46, 7.02, 13.61, 17.98]) windowPane(front, u, 19.36, 4.06, 3.21, 3, 0.076, iron)
  windowPane(front, 21.18, 19.63, 1.89, 3.01, 2, 0.068)
  entry(front, 10.32, 1.72, 3.36, iron)
  const redDoor = (wall: Wall, u: number, width: number) => {
    const ground = b.at(...point(wall, u, 0))
    wall.face('flat', wine, u - width / 2, ground - 0.23, width, 2.58, 0.057)
    wall.ledge(ivory, u, ground + 2.35, width + 0.16, 0.14, 0.15, 0.061)
    wall.ledge(ivory, u + width * 0.33, ground + 1.09, 0.053, 0.31, 0.064, 0.11)
  }
  redDoor(chamfer, chamfer.len / 2, 1.42)
  windowPane(chamfer, chamfer.len / 2, 21.72, 0.68, 0.73, 1, 0.04)
  side.ledge(wine, 17.02, 22.68, 23.88, 0.23, 0.135, 0.08)
  windowPane(side, 3.68, 19.83, 2.8, 2.82, 3, 0.055)
  redDoor(side, 13.45, 1.24)
  for (const u of [6.68, 10.31, 15.57, 19.13]) {
    windowPane(side, u, 21.89, 1.68, 0.57, 1, 0.056)
    windowPane(side, u, 19.7, 0.94, 1.25, 1, 0.056)
  }
  windowPane(side, 24.08, 20.16, 1.91, 2.01, 2, 0.055)
  for (const u of [26.51, 27.76]) windowPane(side, u, 20.15, 0.74, 1.04, 1, 0.053)
  for (const u of [4.48, 9.72, 17.84]) {
    redDoor(rear, u, 1.53)
    windowPane(rear, u, 21.87, 1.43, 0.72, 2, 0.067)
    rear.ledge(iron, u, 21.52, 2.07, 0.13, 0.96, 0.48)
  }
}

export function vicente43East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, parts: Part[] = []
  if (id === shops) {
    if (p.length !== 4 || p[0][0] !== -8909.61) return
    shop(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    house(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
