import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, railing, shell, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, roomRoof } from './rowHouse'
import { driveway } from './forestView'
import { meshFence, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0134109', { anchor: -8855.24, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6f4ec,
    paint: 0xf3ede3, roof: 'hip', eave: 38.7, peak: 39.9, door: 5.93, garage: 2.04, cut: 2.26, reach: 7.25,
    enamel: 0xf8f6e9, span: 2.78, width: 1.18, recess: 0.54 }],
  ['0139129', { anchor: -8856.03, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe8e6da,
    paint: 0xede8df, roof: 'gable', eave: 38.63, peak: 40, door: 5.69, garage: 2.08, cut: 2.48, reach: 7.4,
    enamel: 0xefede4, span: 2.82, width: 1.23, recess: 0.3 }],
  ['0137600', { anchor: -8856.75, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1ebd3,
    paint: 0xece2b3, roof: 'flat', eave: 38.49, peak: 39.3, door: 5.73, garage: 2.26, cut: 3.42, reach: 7.44,
    enamel: 0xf2edd7, span: 2.84, width: 1.28, recess: 0.38 }],
  ['0068447', { anchor: -8857.57, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf0e9dc,
    paint: 0x817f67, roof: 'flat', eave: 38.45, peak: 38.69, door: 5.55, garage: 2.07, cut: 3.03, reach: 7.62,
    enamel: 0xe3dbc9, span: 2.79, width: 1.22, recess: 0.46 }],
  ['0133124', { anchor: -8858.75, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6f3ea,
    paint: 0x837d7d, roof: 'hip', eave: 38.48, peak: 39.8, door: 5.41, garage: 2.16, cut: 3.76, reach: 7.39,
    enamel: 0xf5f2ea, span: 2.73, width: 1.29, recess: 0.45 }],
  ['0073688', { anchor: -8865.31, count: 8, edge: 6, outline: 'plain', trim: 0xf6f3ea,
    paint: 0xd7c8b6, roof: 'slope', eave: 38.81, peak: 39.7, door: 1.03, garage: 6.17, cut: 5.76, reach: 7.31,
    enamel: 0x4c4648, span: 2.57, width: 1.16, recess: 0.23 }],
  ['0082655', { anchor: -8866.43, count: 8, edge: 5, outline: 'plain', trim: 0xe9dfcb,
    paint: 0xe4dcc7, roof: 'flat', eave: 38.43, peak: 39.03, door: 1.02, garage: 6.01, cut: 4.98, reach: 8.07,
    enamel: 0xf5ecdc, span: 2.53, width: 1.21, recess: 0.27 }],
  ['0145618', { anchor: -8859.65, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf3ead8,
    paint: 0xcab794, roof: 'flat', eave: 38.25, peak: 39.02, door: 1.55, garage: 5.84, cut: 5.61, reach: 7.82,
    enamel: 0xd7c7ad, span: 2.71, width: 1.36, recess: 0.23 }],
  ['0117684', { anchor: -8860.86, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf9f6f2,
    paint: 0xb19b94, roof: 'gable', eave: 37.83, peak: 38.92, door: 1.96, garage: 5.53, cut: 5.8, reach: 7.79,
    enamel: 0xf8f6f0, span: 2.79, width: 1.16, recess: 0.49 }],
  ['0142138', { anchor: -8861.67, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf4f0ea,
    paint: 0xe3bdb5, roof: 'flat', eave: 37.38, peak: 38.19, door: 1.95, garage: 5.96, cut: 6.22, reach: 8.01,
    enamel: 0x7a5148, span: 2.75, width: 1.24, recess: 0.47 }],
  ['0145451', { anchor: -8862.55, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf2efe7,
    paint: 0xf1f0e7, roof: 'hip', eave: 36.9, peak: 38.1, door: 1.82, garage: 5.52, cut: 5.72, reach: 8.01,
    enamel: 0x636362, span: 2.74, width: 1.22, recess: 0.24 }],
  ['0142801', { anchor: -8863.33, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf4eee4,
    paint: 0xe0b0a4, roof: 'flat', eave: 36.04, peak: 36.7, door: 1.88, garage: 5.82, cut: 6.38, reach: 8.09,
    enamel: 0xb68074, span: 2.72, width: 1.21, recess: 0.35 }],
  ['0144590', { anchor: -8864.08, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xece8de,
    paint: 0x98999d, roof: 'hip', eave: 35.41, peak: 36.6, door: 1.87, garage: 5.57, cut: 6.44, reach: 8.06,
    enamel: 0xf0e8db, span: 2.73, width: 1.21, recess: 0.27 }],
  ['0127694', { anchor: -8864.82, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xefede7,
    paint: 0xe8e2d7, roof: 'flat', eave: 34.52, peak: 35.1, door: 1.92, garage: 5.63, cut: 6.86, reach: 8.04,
    enamel: 0xeae3d8, span: 2.71, width: 1.25, recess: 0.33 }],
  ['0071465', { anchor: -8872.89, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0xf2ebdf,
    paint: 0xc9ae8c, roof: 'gable', eave: 33.88, peak: 34.98, door: 1.91, garage: 5.58, cut: 6.05, reach: 8.04,
    enamel: 0xf8f0e0, span: 2.69, width: 1.24, recess: 0.31 }],
  ['0094638', { anchor: -8866.35, count: 10, edge: 8, outline: 'plain', project: 'left', trim: 0xe9dfcc,
    paint: 0xc4a785, roof: 'flat', eave: 32.98, peak: 33.48, door: 1.97, garage: 5.96, cut: 6.48, reach: 8.1,
    enamel: 0x8a473a, span: 2.77, width: 1.19, recess: 0.33 }],
  ['0143787', { anchor: -8867.17, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf3eddf,
    paint: 0xa6a381, roof: 'flat', eave: 32.34, peak: 33.06, door: 1.82, garage: 5.46, cut: 5.94, reach: 7.99,
    enamel: 0x984e42, span: 2.7, width: 1.28, recess: 0.3 }],
  ['0113226', { anchor: -8867.04, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xedebe2,
    paint: 0xeaddc7, roof: 'flat', eave: 31.59, peak: 32.56, door: 1.95, garage: 5.84, cut: 6.03, reach: 7.27,
    enamel: 0xc78972, span: 2.72, width: 1.31, recess: 0.37 }],
  ['0105426', { anchor: -8866.88, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf1efea,
    paint: 0x9bb3d2, roof: 'hip', eave: 30.8, peak: 31.9, door: 1.83, garage: 5.57, cut: 6.47, reach: 6.3,
    enamel: 0x52759b, span: 2.76, width: 1.32, recess: 0.35 }],
  ['0141877', { anchor: -8867.4, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe8e8dc,
    paint: 0xeeeee0, roof: 'flat', eave: 29.84, peak: 30.7, door: 1.95, garage: 5.76, cut: 6.15, reach: 6.12,
    enamel: 0xe7e5dc, span: 2.78, width: 1.29, recess: 0.29 }],
  ['0144033', { anchor: -8868.23, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xefefed,
    paint: 0xc7a98b, roof: 'gable', eave: 29.05, peak: 30.14, door: 1.87, garage: 5.59, cut: 5.83, reach: 6.12,
    enamel: 0xf0ede9, span: 2.72, width: 1.25, recess: 0.28 }],
  ['0135901', { anchor: -8843.24, count: 4, edge: 0, end: 1, outline: 'plain', project: 'right', trim: 0xf8f7f2,
    paint: 0xedece7, roof: 'flat', eave: 38.5, peak: 39.1, door: 5.73, garage: 2.04, cut: 3.42, reach: 7.35,
    enamel: 0xf3f3eb, span: 2.79, width: 1.21, recess: 0.41 }],
])

const ulloa = '0135901', white = '0134109', vent = '0139129', lemon = '0137600', olive = '0068447'
const grey = '0133124', brick = '0073688', teal = '0082655', sand = '0145618', mauve = '0117684'
const blush = '0142138', diamond = '0145451', rose = '0142801', slate = '0144590', ivoryBay = '0127694'
const tan = '0071465', deco = '0094638', moss = '0143787', peach = '0113226', blue = '0105426'
const pastel = '0141877', buff = '0144033', vicente = '0005178'
export const ulloa42WestSite = (id: string) => homes.has(id) || id === vicente

// The five light-colored bays start above the Vicente garage row. Keep
// the footprint below them flush all the way to the corner.
function apartments(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const p = lot.p, w = new Wall(b, ...p[6], ...p[27]), side = new Wall(b, ...p[27], ...p[28])
  const paint = 0xb19b95, trim = 0xebe6ce, plum = 0x483136, rail = 0x564e4e
  const deck = 23.86, level = 2.96, top = deck + 3 * level
  shell(b, parts, [...p.slice(0, 7), ...p.slice(27)], 18.32, deck, plum)
  shell(b, parts, p, deck, top, paint)
  const bays = [2.84, 12.28, 19.56, 24.89, 36.42]
  for (const x of bays) block(w, parts, x, 3.22, 1.075, 1.21, deck, top + 0.21, trim)
  // Open stair off 42nd. Each successive flight starts at the previous landing.
  const end = panel(side, 8.19, 10.55, -1.76)
  for (let j = 0; j < 3; j++) {
    const floor = deck + level * j
    const at = panel(end, j % 2 ? 1.21 : 0, j % 2 ? 2.36 : 1.15, 0)
    const run = 4.28
    const stair = j % 2 ? panel(at, at.len, 0, run) : at
    portalSteps(stair, floor, run, near, access, [0, stair.len], rail, j ? floor - level : undefined, true)
    const depth = j % 2 ? run + 0.59 : -0.59
    end.ledge(rail, end.len / 2, floor - 0.07, end.len, 0.14, 1.18, depth)
    if (access) access.colliders.push(access.walker.box(...end.pt(end.len / 2, floor - 0.07, depth), end.len, 0.14, 1.18,
      end.yaw))
    if (near) railing(end, end.len / 2, floor, end.len, depth + (j % 2 ? 0.58 : -0.58), rail)
  }
  for (const u of [0.04, end.len - 0.04])
    b.post(rail, ...end.pt(u, 21.1, 5.42), 6.7, 0.085)
  if (!near) return
  const bay = (wall: Wall, x: number, width: number, reach: number) => {
    const y = b.at(...point(wall, x, 0))
    paneled(wall, x, width, y, 0x38262b, plum)
    driveway(wall, x, x, reach, 0xafa390, width + 0.13)
    wall.ledge(ivory, x, y + 2.51, 0.14, 0.27, 0.09, 0.07)
  }
  for (const u of [2.44, 7.06, 11.68, 16.3, 20.92, 25.54, 30.16, 34.78, 37.98])
    bay(w, u, u > 37 ? 1.81 : u > 34 ? 4.16 : 4.29, 4.45)
  bay(side, 6.41, 2.78, 6.06)
  side.face('flat', paint, 0, 18.33, 4.83, deck - 18.33, 0.016)
  for (let j = 0; j < 3; j++) {
    const floor = deck + j * level
    for (const x of bays) windowPane(w, x, floor + 0.68, 2.48, 1.47, 3, 1.14, 0xccc5b9)
    for (const x of [5.97, 9.25, 15.79, 28.8, 32.19]) windowPane(w, x, floor + 0.7, 1.58, 1.38, 2, 0.05, 0xd2c6be)
    windowPane(side, 6.32, floor + 0.69, 1.74, 1.44, 2, 0.06, 0xd2c6be)
    for (let k = 0; k < 5; k++) side.face('flat', plum, 0.52 + k * 0.81, floor - 1.03 + (k % 2) * 0.95, 0.13, 2.13, 0.046)
    windowPane(end, 1.66, floor, 1.01, 2.16, 2, -1.14, rail)
    const back = new Wall(b, ...p[30], ...p[31])
    back.ledge(rail, 10.86, floor - 0.09, 21.72, 0.18, 1.11, 0.54)
    railing(back, 10.86, floor, 21.72, 1.08, rail)
    for (const u of [2, 7, 12, 17]) windowPane(back, u, floor + 0.45, 2.66, 1.69, 3, 0.06)
  }
}

function rooms(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { trim, eave, garage, door, recess = 0 } = h
  const y = eave - 2.42, x = l.len / 2
  const left = [sand, buff, peach, moss, white, pastel, blue, rose].includes(id) ? 1.34 :
    id === brick ? 1.59 : id === vent || id === grey ? 1.72 : 1.55
  const right = id === sand ? 1.24 : id === buff || id === blue ? 1.98 : id === mauve ? 2.03 : 1.73
  const grid = [brick, vent, mauve, grey, sand].includes(id)
  if (id === brick) {
    const base = eave - 6.96
    // Leave a real opening in the brick veneer for the recessed gate.
    const start = door - h.width / 2 - 0.06, end = door + h.width / 2 + 0.06
    const course = (u: number, to: number, lift: number) =>
      w.face('brick', 0xffffff, u, base + lift, to - u, 4.04 - lift, 0.014,
        [u / 1.5, lift / 1.5, to / 1.5, 4.04 / 1.5])
    course(0, start, 0)
    course(start, end, 3.22)
    course(end, w.len, 0)
    balcony(w, w.len - 0.12, y - 0.34, ivory, true)
    w.ledge(ivory, w.len / 2, eave - 0.08, w.len, 0.12, 0.91, 0.41)
    for (let j = 0; j <= 4; j++) w.ledge(ivory, 0.1 + (w.len - 0.2) * j / 4, y + 1, 0.09, 2.81, 0.08, 0.59)
    shutters(r, y, right, ivory, true)
  }
  if (id === teal) {
    for (let j = 0; j < 31; j++) w.face('flat', j % 2 ? 0x526569 : 0x59696d, 0.02 + j * w.len / 31, y - 0.38, w.len / 31 - 0.019, 2.75, 0.019)
    w.ledge(0x526569, w.len / 2, eave, w.len, 0.21, 0.46, 0.21)
    for (const room of [l, r]) {
      room.ledge(iron, x, y - 0.07, 1.95, 0.09, 0.33, 0.12)
      for (let i = 0; i < 12; i++) room.ledge(iron, x - 0.88 + i * 0.16, y + 0.13, 0.03, 0.28, 0.03, 0.28)
      room.ledge(iron, x, y + 0.26, 1.95, 0.035, 0.03, 0.28)
    }
  }
  if ([olive, grey, brick, mauve, diamond, tan].includes(id))
    shutters(l, y, left, id === diamond ? 0x3a5249 : id === olive ? 0xd5cbb5 : ivory, id !== olive && id !== diamond)
  if (id === blue) shutters(r, y, right, ivory, true)
  windowPane(l, x, y, left, 1.74, grid || id === pastel ? 3 : 2, 0.066, trim)
  const center = id === sand ? x + 0.42 : x
  windowPane(r, center, y, right, 1.77, grid || [blue, peach, buff, pastel].includes(id) ? 3 : 2, 0.066, trim)
  for (const room of [l, r]) {
    if ([peach, blue, buff, pastel, ulloa].includes(id) && room === r)
      room.ledge(trim, x, y + 0.43, right, 0.066, 0.054, 0.14)
    if ([ulloa, lemon, olive].includes(id)) {
      const cap = id === ulloa ? 0x53786f : 0xdad0b8
      room.ledge(cap, x, y + 2.02, 2.65, 0.13, 0.62, 0.27)
      if (room === l) room.ledge(cap, x, y - 0.19, 2.45, 0.1, 0.28, 0.12)
    }
    if (id === brick) for (let j = 1; j < 4; j++)
      room.ledge(iron, x, y + j * 0.44, 1.64, 0.042, 0.04, 0.14)
  }
  if (id === buff || id === vent || id === mauve || id === tan) {
    const gable = id === vent ? r : l
    for (let j = 1; j < 14; j++) {
      const rise = (h.peak - eave) * (1 - Math.abs(1 - j / 7))
      gable.ledge(id === buff ? 0xb89878 : trim, gable.len * j / 14, eave + rise / 2, 0.031, rise, 0.031, 0.112)
    }
  }
  if (id === vent) for (let k = 0; k < 4; k++) r.ledge(iron, x, eave + 0.4 + k * 0.089, 0.22, 0.055, 0.04, 0.154)
  if (id === sand) {
    windowPane(r, 0.61, y + 0.59, 0.54, 1.12, 2, 0.067, trim)
    windowPane(w, 3.39, w.b.at(...point(w, 3.39, 0)), 1.03, 2.23, 2, 0.062, ivory)
    driveway(w, 3.39, 3.39, h.reach, 0xb7afa5, 1.06)
  }
  if ([lemon, olive, sand, diamond, slate].includes(id))
    balcony(r, id === slate ? 3.49 : 2.46, y - 0.19, id === slate ? ivory : id === lemon ? 0xbda579 : iron, id === lemon)
  if (id === rose || id === deco) {
    for (let k = -4; k <= 4; k++) {
      const height = 3.94 - Math.abs(k) * 0.082
      l.ledge(h.paint, x + k * 0.395, eave - 2.93 + height / 2, 0.26, height, 0.075, 0.018)
    }
  }
  if (id === peach || id === white || id === moss) {
    const entry = panel(w, 0, w.len, -recess)
    const base = w.b.at(...point(entry, door, 0))
    const oak = id === peach ? 0x83563a : 0x40342c
    windowPane(entry, door, base, h.width, 2.28, 3, 0.065, oak)
    for (let j = 1; j < 3; j++) entry.ledge(oak, door, base + j * 0.76, h.width, 0.08, 0.06, 0.13)
    driveway(entry, door, door, h.reach + recess, 0xb5ab9b, h.width)
  } else {
    const style = [vent, blue, buff].includes(id) ? 'round' : id === teal ? 'point' :
      [brick, sand, mauve, ulloa].includes(id) ? 'cross' : 'bars'
    const base = pairEntry(w, h, style)
    if (id === grey) for (let i = -4; i <= 4; i++) w.ledge(0x94662d, door + i * 0.141, base + 1.15, 0.047, 2.3, 0.06, 0.035 - recess)
  }
  const lights = [vent, white, olive, blush, diamond, peach, pastel, sand].includes(id) ? 3 : id === teal ? 4 : 0
  const fill = id === buff ? 0xbfa589 : id === mauve ? 0xc4b2a6 : [blush, diamond, rose, tan, deco, moss, peach, blue].includes(id) ? h.paint : h.enamel
  const floor = pairDrive(w, h, fill, lights)
  if (id === brick || id === teal) {
    const other = id === brick ? 3.27 : 3.12
    const leftFloor = pairDrive(w, { ...h, garage: other, cut: other }, fill, lights)
    for (const [u, base] of [[garage, floor], [other, leftFloor]]) {
      if (id === brick) windowPane(w, u, base + 1.43, 1.12, 0.39, 1, 0.143, ivory)
      else for (let j = -1.5; j < 2; j++) for (const s of [-1, 1]) {
        const a = u + j * 0.58
        w.b.rod(trim, w.pt(a - 0.19, base + 1.61 - s * 0.16, 0.23), w.pt(a + 0.19, base + 1.61 + s * 0.16, 0.23), 0.035)
      }
    }
  }
  if (id === blue) for (const rise of [0.48, 1.45]) windowPane(w, garage, floor + rise, h.span - 0.14, 0.39, 3, 0.134, ivory)
  if (id === mauve) for (const a of [-0.83, 0, 0.83]) {
    windowPane(w, garage + a, floor + 1.71, 0.78, 0.36, 1, 0.14, ivory)
    for (const s of [-1, 1]) w.b.rod(ivory, w.pt(garage + a, floor + 1.73, 0.216), w.pt(garage + a + s * 0.31, floor + 2.03, 0.216), 0.042)
  }
  if ([lemon, tan, deco].includes(id)) for (const u of [0.68, w.len - 0.65]) shrub(w, u, 1.31, id === lemon ? 2.97 : 2.06)
  if ([diamond, rose, peach, blue, pastel].includes(id)) {
    for (let j = 1; j < 5; j++) shrub(w, 3.23, j * 1.35, id === diamond ? 1.32 : 0.71)
    if (id !== peach) w.ledge(0x914638, 3.22, floor + 0.11, 1.19, 0.34, 0.2, 6.27)
  }
}

export function ulloa42West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  const parts: Part[] = []
  if (id === vicente) {
    if (p.length !== 32 || p[0][0] !== -8880.46) return
    apartments(b, lot, parts, near, access)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    const tile = [white, grey, brick, moss].includes(id) ? 0x815649 : 0x555352
    const { w, l, r } = pairedRooms(b, lot, parts, h, tile, h.paint, 'hip', id === brick ? 0.94 : 0)
    if (id === moss) roomRoof(r, parts, { ...h, eave: h.peak - 0.21 }, 'hip', tile, h.peak + 0.27, 4.05)
    if (id === mauve) for (const u of [0.07, w.len - 0.07]) {
      const fence = new Wall(b, ...point(w, u, 0), ...point(w, u, 5.13))
      meshFence(fence, parts, near, 0x958f82)
    }
    if (near) {
      rooms(w, l, r, h, id)
      if (id === ulloa) {
        const end = new Wall(b, ...p[1], ...p[2])
        for (const u of [2.32, 6.51, 10.19]) windowPane(end, u, h.eave - 2.37, 1.61, 1.69, 2, 0.072)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
