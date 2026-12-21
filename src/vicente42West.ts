import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, projection, sign } from './surveyDetails'
import { balcony, streetShell, roomRoof } from './rowHouse'
import { driveway } from './forestView'
import { meshFence, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['9000031', { anchor: -8868.76, count: 10, edge: 9, end: 2, outline: 'plain', project: 'right', trim: 0xfaf8f5,
    paint: 0xd9d3c5, roof: 'gable', eave: 27.57, peak: 28.82, door: 5.68, garage: 1.99, cut: 3.1, reach: 7.56,
    enamel: 0xf5f0e6, span: 2.81, width: 1.31, recess: 0.63 }],
  ['0105495', { anchor: -8881.27, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf5f1e8,
    paint: 0xc7b190, roof: 'flat', eave: 27.65, peak: 28.53, door: 5.62, garage: 1.99, cut: 2.61, reach: 7.9,
    enamel: 0xf2f1ec, span: 2.82, width: 1.28, recess: 0.63 }],
  ['0105115', { anchor: -8882.06, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf0e7e0,
    paint: 0xd7b7ac, roof: 'hip', eave: 27.79, peak: 28.8, door: 5.78, garage: 1.98, cut: 3.34, reach: 7.92,
    enamel: 0xd1a89a, span: 2.81, width: 1.28, recess: 0.35 }],
  ['0106036', { anchor: -8882.78, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf7f2de,
    paint: 0x242b4a, roof: 'flat', eave: 27.94, peak: 28.99, door: 5.7, garage: 1.86, cut: 3.03, reach: 7.8,
    enamel: 0xf5eece, span: 2.76, width: 1.25, recess: 0.51 }],
  ['0109125', { anchor: -8883.58, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xefe8e0,
    paint: 0xdfd4c8, roof: 'hip', eave: 28.01, peak: 29.26, door: 5.74, garage: 1.99, cut: 3.91, reach: 7.92,
    enamel: 0xece4d7, span: 2.76, width: 1.64, recess: 0.74 }],
  ['0107234', { anchor: -8884.4, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xece6e2,
    paint: 0xf2ebe4, roof: 'flat', eave: 28.07, peak: 28.92, door: 5.69, garage: 2.03, cut: 3.91, reach: 7.68,
    enamel: 0x5a3735, span: 2.86, width: 1.35, recess: 0.34 }],
  ['0134155', { anchor: -8885.2, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xececeb,
    paint: 0xe3e5e7, roof: 'gable', eave: 28.11, peak: 29.3, door: 5.89, garage: 2.09, cut: 3.12, reach: 7.77,
    enamel: 0xc4c7ca, span: 2.8, width: 1.26, recess: 0.32 }],
  ['0136803', { anchor: -8886.02, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x84add2,
    paint: 0xeff3f7, roof: 'flat', eave: 27.96, peak: 28.77, door: 5.69, garage: 2.04, cut: 3.84, reach: 7.59,
    enamel: 0x6591c0, span: 2.8, width: 1.27, recess: 0.23 }],
  ['0070865', { anchor: -8892.83, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xefeae0,
    paint: 0x858993, roof: 'hip', eave: 28.02, peak: 29.24, door: 5.64, garage: 2.03, cut: 3.33, reach: 7.79,
    enamel: 0xe8e5da, span: 2.8, width: 1.21, recess: 0.29 }],
  ['0110749', { anchor: -8887.55, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x95b7cf,
    paint: 0xf3f3ec, roof: 'flat', eave: 27.94, peak: 28.89, door: 5.68, garage: 2.08, cut: 2.83, reach: 7.66,
    enamel: 0xf0efea, span: 2.76, width: 1.29, recess: 0.34 }],
  ['0138103', { anchor: -8888.33, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f5ef,
    paint: 0xe5b4a8, roof: 'flat', eave: 27.77, peak: 28.59, door: 5.69, garage: 2.01, cut: 3.51, reach: 7.59,
    enamel: 0xf2ece5, span: 2.78, width: 1.31, recess: 0.65 }],
  ['0113572', { anchor: -8889.11, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf5f3ef,
    paint: 0x7b8da8, roof: 'flat', eave: 27.7, peak: 28.65, door: 5.59, garage: 2.03, cut: 3.45, reach: 7.44,
    enamel: 0xf0f0ef, span: 2.8, width: 1.26, recess: 0.38 }],
  ['0135848', { anchor: -8889.92, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe8dec8,
    paint: 0xe9deba, roof: 'gable', eave: 27.62, peak: 28.91, door: 5.87, garage: 2.06, cut: 3.25, reach: 7.47,
    enamel: 0xe3d6b4, span: 2.77, width: 1.29, recess: 0.34 }],
  ['0135594', { anchor: -8890.66, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xdbdfed,
    paint: 0xb2c1df, roof: 'flat', eave: 27.54, peak: 28.4, door: 5.64, garage: 1.97, cut: 3.46, reach: 7.4,
    enamel: 0x99a9cb, span: 2.8, width: 1.3, recess: 0.71 }],
  ['0138558', { anchor: -8891.46, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xfbf9f1,
    paint: 0xb1c4ba, roof: 'hip', eave: 27.48, peak: 28.9, door: 5.68, garage: 1.96, cut: 3.21, reach: 7.52,
    enamel: 0xf0f1ed, span: 2.74, width: 1.23, recess: 0.28 }],
  ['0135351', { anchor: -8892.19, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f4eb,
    paint: 0xc7bdb5, roof: 'flat', eave: 27.28, peak: 28.23, door: 5.71, garage: 2.02, cut: 3.77, reach: 7.26,
    enamel: 0xf3f1eb, span: 2.79, width: 1.27, recess: 0.31 }],
  ['0136821', { anchor: -8892.99, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x594f48,
    paint: 0xc1b99f, roof: 'hip', eave: 27.07, peak: 28.53, door: 5.64, garage: 1.96, cut: 3.39, reach: 7.4,
    enamel: 0x6e704e, span: 2.72, width: 1.24, recess: 0.26 }],
  ['0135753', { anchor: -8893.79, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6f7f1,
    paint: 0xe8e3d6, roof: 'flat', eave: 26.96, peak: 27.75, door: 5.56, garage: 2.03, cut: 3.38, reach: 7.39,
    enamel: 0x708982, span: 2.77, width: 1.22, recess: 0.3 }],
])

const north = '9000031', sand = '0105495', pink = '0105115', navy = '0106036', cream = '0109125'
const coral = '0107234', gable = '0134155', sky = '0136803', slate = '0070865', fan = '0110749'
const salmon = '0138103', steel = '0113572', butter = '0135848', blue = '0135594', mint = '0138558'
const flute = '0135351', khaki = '0136821', corner = '0135753', preschool = '0006386'

export const vicente42WestSite = (id: string) => homes.has(id) || id === preschool

// The blue storefront is on Vicente. Only the sign, low windows and planting
// wrap around onto 42nd. Keep the upper polygon's angled bays off the sidewalk.
function apartments(b: Batch, lot: Building, parts: Part[], near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p, street = new Wall(b, ...p[12], ...p[19]), side = new Wall(b, ...p[1], ...p[8])
  const ochre = 0xc4a38f, cream = 0xe3cfb6, rail = 0x864639, canvas = 0x365c80
  const deck = 24.46
  shell(b, parts, [p[0], p[1], p[8], p[12], p[19]], 19.28, deck, ochre)
  shell(b, parts, p, deck, 33.16, cream)
  const face = new Wall(b, ...p[8], ...p[12])
  for (const wall of [side, street, face]) {
    wall.ledge(rail, wall.len / 2, deck, wall.len, 0.16, 0.32, 0.11)
    wall.ledge(ochre, wall.len / 2, deck + 0.18, wall.len, 0.19, 0.42, 0.12)
  }
  for (let j = 1; j < 19; j++) {
    const wall = new Wall(b, ...p[j], ...p[j + 1])
    wall.ledge(rail, wall.len / 2, 33.12, wall.len + 0.09, 0.16, 0.32, 0.07)
    if ([2, 6, 9, 10, 11, 16].includes(j))
      wall.ledge(ochre, wall.len / 2, deck + 4.31, wall.len, 8.6, 0.048, 0.019)
    if (near && wall.len > 1.19 && j !== 15) {
      const n = Math.ceil(wall.len / 4.85)
      for (let k = 0; k < n; k++) for (let level = 0; level < 3; level++) {
        windowPane(wall, (k + 0.5) * wall.len / n, deck + 0.74 + level * 2.88,
          Math.min(wall.len / n - 0.18, 2.32), 1.59, wall.len / n > 2.4 ? 3 : 1, 0.066, 0xefe5da)
      }
    }
  }
  if (!near) return
  for (const x of [4.72, 8.91, 19.64, 23.17]) {
    windowPane(side, x, 21.68, 2.37, 1.57, 3, 0.06, 0xf5eadc)
    shrub(side, x - 1.1, 0.53, 1.03)
  }
  for (const x of [12.03, 12.95, 13.87, 15.68, 16.63]) windowPane(side, x, 22.47, 0.81, 0.82, 1, 0.061)
  side.ledge(ivory, 26.81, 22.91, 3.11, 0.74, 0.1, 0.08)
  sign(side, owned, 'Montessori Preschool', '#40332d', 26.81, 22.65, 2.92, 0.52, 0.15)
  const floor = b.at(...point(street, 2.47, 0))
  windowPane(face, face.len / 2, floor + 0.45, face.len - 0.28, 1.98, 3, 0.07, iron)
  windowPane(street, 2.19, floor, 1.64, 2.51, 2, 0.075, iron)
  windowPane(street, 4.63, floor + 0.38, 2.87, 2.16, 3, 0.07, iron)
  windowPane(street, 7.27, floor, 1.29, 2.49, 1, 0.075, iron)
  for (const x of [9.72, 13.35]) windowPane(street, x, floor + 0.55, 2.87, 1.98, 3, 0.07, iron)
  for (const wall of [face, panel(street, 0, 6.21, 0)]) {
    wall.ledge(canvas, wall.len / 2, floor + 2.97, wall.len, 0.65, 1.14, 0.49)
    wall.ledge(canvas, wall.len / 2, floor + 2.59, wall.len, 0.24, 0.09, 1.04)
  }
  sign(street, owned, 'Montessori Preschool', '#fff4db', 3.18, floor + 2.71, 5.58, 0.54, 1.09)
  for (const u of [2.19, 7.27]) driveway(street, u, u, 4.59, 0xc9bda9, 1.71)
}

// These rooms have different parapets and roof shapes on each side of
// the chimney. A full-width cap would erase the step above the driveway.
function front(b: Batch, lot: Building, parts: Part[], h: PairHouse) {
  const { id } = lot
  const roof = [north, slate].includes(id) ? 0x754e43 : id === butter ? 0x977457 : 0x545453
  const pair = () => {
    if (h.roof === 'hip') {
      const { w, l } = pairedRooms(b, lot, parts, { ...h, project: undefined }, roof, h.paint, 'hip', 0.12)
      const r = projection(w, parts, w.len * 0.75, w.len / 2, h.eave - 2.91, h.eave, h.paint)
      // The smaller cross hip runs into the main roof behind the chimney.
      roomRoof(r, parts, h, 'hip', roof, h.peak - 0.14, 4.13)
      return { w, l, r }
    }
    if (id !== salmon) return pairedRooms(b, lot, parts, h, roof, h.paint, 'hip')
    const w = streetShell(b, lot, parts, h)
    const half = w.len / 2
    const l = panel(w, 0, half, 0)
    const r = projection(w, parts, half * 1.5, half, h.eave - 2.89, h.eave, h.paint)
    block(w, parts, h.door, h.width + 0.18, 0.04, 0.84, h.eave - 2.91, h.eave, h.paint)
    roomRoof(l, parts, h, 'hip', roof, h.peak + 0.18, 4.1)
    roomRoof(r, parts, h, 'flat')
    return { w, l, r }
  }
  const { w, l, r } = pair()
  const x = l.len + (id === sand ? 0.47 : id === gable ? -0.79 : 0)
  const top = h.peak + (h.roof === 'flat' ? 0.39 : 0.21)
  block(w, parts, x, 0.59, -0.23, 0.76, h.eave - 0.1, top, h.paint, iron)
  w.ledge(iron, x, top + 0.16, 0.19, 0.38, 0.21, -0.56)
  w.ledge(iron, x, top + 0.35, 0.38, 0.061, 0.39, -0.56)
  return { w, l, r }
}

function details(l: Wall, r: Wall, h: PairHouse, id: string) {
  const { eave, trim, paint, peak } = h
  const y = eave - 2.43, x = r.len / 2
  const left = [corner, butter, khaki].includes(id) ? 1.81 : 2.08
  const right = [north, sand, fan, blue, flute].includes(id) ? 1.34 : 1.54
  windowPane(l, x, y - 0.11, left, 1.92, 3, 0.067, trim)
  windowPane(r, x, y + 0.06, right, 1.67, 2, 0.067, trim)
  if ([north, sand, navy, sky, fan, mint, flute].includes(id))
    l.ledge(trim, x, y + 0.34, left, 0.07, 0.049, 0.131)
  if ([north, sand, pink, cream, gable, blue, butter, mint, khaki].includes(id)) {
    r.ledge(trim, x, y - 0.13, right + 0.25, 0.089, 0.33, 0.126)
    for (const u of [x - 0.58, x, x + 0.58]) r.ledge(paint, u, y - 0.23, 0.084, 0.18, 0.21, 0.12)
  }
  if (id === coral) {
    balcony(l, 2.73, y - 0.28, 0xb5ac9f, false)
    for (const [room, elevation] of [[l, peak - 0.43], [r, peak - 0.13], [r, eave - 2.68]] as const)
      room.ledge(0xa75142, x, elevation, room.len, 0.084, 0.12, 0.074)
  }
  if ([sky, fan, corner].includes(id)) {
    for (const [room, height] of [[l, peak - 0.47], [r, peak - 0.16]] as const) {
      room.ledge(trim, x, height, room.len, 0.09, 0.087, 0.068)
      for (let j = 0; j < 5; j++) room.ledge(paint, x, y - 0.21 + j * 0.56, room.len, 0.021, 0.034, 0.022)
    }
    r.ledge(trim, x, y + 0.48, right, 0.074, 0.05, 0.14)
  }
  if ([mint, salmon, slate, butter, khaki, corner].includes(id)) {
    const panelPaint = id === corner ? 0x779896 : id === khaki ? 0x827d5b : id === butter ? 0xb2a38e : ivory
    shutters(r, y, right, panelPaint, id !== corner && id !== khaki)
    if (id === corner) {
      shutters(l, y, left, panelPaint, false)
      l.ledge(panelPaint, x, y + 2.03, 2.74, 0.097, 0.51, 0.23)
    }
  }
  if ([flute, navy, steel].includes(id)) {
    for (let j = -3; j <= 3; j++) {
      const span = peak - eave + 3.21 - Math.abs(j) * 0.059
      r.ledge(paint, x + j * 0.38, eave - 2.96 + span / 2, 0.115, span, 0.148, 0.029)
    }
  }
  if (id === slate) for (const u of [0.31, r.len - 0.31]) for (let i = 0; i < 8; i++)
    r.ledge(paint, u, eave - 2.69 + i * 0.39, 0.51, 0.36, 0.12, 0.083)
}

function ground(w: Wall, h: PairHouse, id: string) {
  const { door, width, recess = 0, garage, span, trim, enamel } = h
  if ([north, sand, navy, cream, salmon, blue].includes(id)) {
    const at = panel(w, 0, w.len, -recess), base = w.b.at(...point(at, door, 0))
    const shade = id === salmon ? 0x87554e : id === sand ? 0x594035 : 0x343236
    if (id === north || id === sand) arch(at, door, base, width / 2, 2.16, 0.22, 0.05, h.paint, shade)
    else at.face('flat', shade, door - width / 2, base, width, 2.31, 0.045)
    at.ledge(ivory, door - 0.37, base + 1.03, 0.059, 0.21, 0.065, 0.114)
    driveway(at, door, door, h.reach + recess, 0xbfb5a7, width)
  } else pairEntry(w, h, [slate, mint, gable, butter, flute].includes(id) ? 'round' :
    [pink, coral, steel, corner].includes(id) ? 'cross' : 'bars')
  const fill = id === navy ? h.paint : id === corner ? 0xd6ceb9 : id === khaki || id === coral ? 0xcebfa3 :
    id === salmon ? 0xdbada3 : id === sky ? ivory : enamel
  const lights = [north, butter, mint, flute, khaki, corner, gable, navy, coral].includes(id) ? 3 :
    id === sand ? 4 : id === steel ? 2 : 0
  const floor = pairDrive(w, h, fill, lights)
  if (id === fan) for (const u of [garage - 0.59, garage + 0.59]) {
    windowPane(w, u, floor + 1.65, 1.09, 0.35, 1, 0.136, trim)
    for (const s of [-1, 1]) w.b.rod(ivory, w.pt(u, floor + 1.96, 0.21), w.pt(u + s * 0.46, floor + 1.66, 0.21), 0.058)
  }
  if (id === butter) {
    for (let j = -3; j < 4; j++)
      w.b.rod(ivory, w.pt(door + j * 0.156 - 0.14, floor + 0.09, 0.18 - recess),
        w.pt(door + j * 0.156 + 0.14, floor + 2.21, 0.18 - recess), 0.046)
  }
  if (id === navy) windowPane(w, garage, floor + 0.69, span - 0.14, 0.47, 3, 0.143, enamel)
  if (id === slate) for (const s of [-1, 1]) windowPane(w, garage + 0.89 * s, floor + 1.42, 0.81, 0.42, 1, 0.145, enamel)
  if (id === pink) {
    for (const u of [garage - 0.83, garage + 0.83]) windowPane(w, u, floor + 1.76, 0.47, 0.26, 2, 0.135, enamel)
    shrub(w, w.len - 0.52, 2.59, 4.33)
  }
  if ([sky, fan, blue, mint].includes(id)) for (const u of [3.86, 6.93]) shrub(w, u, 1.09, id === mint ? 1.54 : 0.94)
}

export function vicente42West(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []) {
  const { id, p } = lot
  const parts: Part[] = []
  if (id === preschool) {
    if (p.length !== 20 || p[0][0] !== -8881.51) return
    apartments(b, lot, parts, near, owned)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    const { w, l, r } = front(b, lot, parts, h)
    if (near) {
      details(l, r, h, id)
      ground(w, h, id)
      if (id === corner) {
        const side = new Wall(b, ...p[1], ...p[2])
        for (const u of [2.07, 6.29, 10.71]) windowPane(side, u, h.eave - 2.35, 1.53, 1.58, 2, 0.063)
      }
    }
    if (id === north || id === corner) {
      const u = id === north ? w.len : 0, direction = id === north ? 1 : -1
      const width = id === north ? 5.16 : 2.44, middle = u + direction * width / 2
      block(w, parts, middle, width, 0.15, 0.16, h.eave - 6.93, h.eave - 4.19, 0x614535)
      if (near) {
        for (let x = 0.12; x < width; x += 0.19)
          w.ledge(0x76543d, u + x * direction, h.eave - 5.33, 0.17, 2.26, 0.045, 0.176)
        w.ledge(0x47322a, middle, h.eave - 4.19, width, 0.086, 0.28, 0.11)
      }
    }
    if (id === mint || id === blue) {
      const fence = (a: number, d: number, c: number, e: number) =>
        meshFence(new Wall(b, ...point(w, a, d), ...point(w, c, e)), parts, near, 0x78726a)
      const reach = h.reach - 0.56
      if (id === mint) {
        fence(0.14, 0, 0.14, reach)
        fence(0.14, reach, 3.53, reach)
        fence(3.53, reach, w.len - 0.09, reach)
        fence(w.len - 0.09, reach, w.len - 0.09, 0)
      } else {
        fence(3.66, 0.3, 3.66, reach)
        fence(3.66, reach, 5.02, reach)
        fence(6.44, reach, w.len - 0.11, reach)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
