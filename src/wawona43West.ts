import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony } from './rowHouse'
import { driveway } from './forestView'
import { meshFence, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0140546', { anchor: -8979.32, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x58453d,
    paint: 0xe0dcc7, roof: 'hip', eave: 26.22, peak: 27.42, door: 1.87, garage: 5.92, cut: 5.97, reach: 6.77,
    enamel: 0x56453d, span: 2.87, width: 1.61, recess: 0.47 }],
  ['0143835', { anchor: -8979.32, count: 4, edge: 3, outline: 'plain', project: 'right', trim: 0x3f3930,
    paint: 0xb3a997, roof: 'flat', eave: 26.11, peak: 26.71, door: 1.95, garage: 5.76, cut: 6.39, reach: 6.79,
    enamel: 0x624433, span: 2.78, width: 2.56, recess: 0.33 }],
  ['0146590', { anchor: -8980.99, count: 4, edge: 0, outline: 'plain', trim: 0x473a2d,
    paint: 0xccac6e, roof: 'hip', eave: 25.97, peak: 27.58, door: 1.87, garage: 5.67, cut: 6.6, reach: 6.73,
    enamel: 0x503b2c, span: 2.78, width: 2.28, recess: 1.02 }],
  ['0144959', { anchor: -8981.88, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf8f7ee,
    paint: 0xe6bcac, roof: 'flat', eave: 25.83, peak: 26.67, door: 1.93, garage: 5.74, cut: 6.83, reach: 6.71,
    enamel: 0xe5c7b5, span: 2.77, width: 2.28, recess: 0.75 }],
  ['0128570', { anchor: -8983.07, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x33445b,
    paint: 0xe1dfce, roof: 'hip', eave: 25.72, peak: 26.93, door: 1.97, garage: 5.74, cut: 6.25, reach: 7.19,
    enamel: 0x385574, span: 2.81, width: 1.29, recess: 0.64 }],
  ['0129061', { anchor: -8983.69, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0xfffcf3,
    paint: 0xa3a8aa, roof: 'gable', eave: 25.58, peak: 26.99, door: 1.93, garage: 5.89, cut: 5.57, reach: 7.62,
    enamel: 0xb3b3b1, span: 2.84, width: 1.48, recess: 0.52 }],
  ['0131992', { anchor: -8984.69, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x524739,
    paint: 0xd4c5ae, roof: 'gable', eave: 25.44, peak: 26.86, door: 1.86, garage: 5.61, cut: 6.19, reach: 7.04,
    enamel: 0xb0a086, span: 2.8, width: 1.76, recess: 0.54 }],
  ['0134800', { anchor: -8985.73, count: 6, edge: 4, end: 1, outline: 'plain', project: 'left', trim: 0xf9f7ee,
    paint: 0xada697, roof: 'flat', eave: 25.12, peak: 26.14, door: 1.91, garage: 5.76, cut: 6.68, reach: 7.05,
    enamel: 0xe7e4d8, span: 2.76, width: 1.54, recess: 0.59 }],
  ['0137801', { anchor: -8986.59, count: 6, edge: 4, end: 1, outline: 'plain', project: 'left', trim: 0xf6f4e9,
    paint: 0xe1c6c4, roof: 'flat', eave: 24.94, peak: 25.92, door: 1.92, garage: 5.71, cut: 6.96, reach: 6.81,
    enamel: 0xe9e5dc, span: 2.74, width: 1.56, recess: 0.76 }],
  ['0133807', { anchor: -8986.93, count: 6, edge: 4, end: 1, outline: 'plain', project: 'right', trim: 0xeae5db,
    paint: 0xb4b2a9, roof: 'flat', eave: 24.77, peak: 25.69, door: 5.76, garage: 2.02, cut: 3.5, reach: 7.12,
    enamel: 0xcfc9bd, span: 2.76, width: 1.61, recess: 0.65 }],
])

const corner = '0140546', framed = '0143835', yellow = '0146590', peach = '0144959', navy = '0128570'
const gray = '0129061', beige = '0131992', stone = '0134800', pink = '0137801', south = '0133807'

export const wawona43WestSite = (id: string) => homes.has(id)

function facing(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { trim, paint, eave } = h, a = l.len / 2, y = eave - 2.53
  const left = [corner, framed, yellow, peach, navy].includes(id) ? 2.41 : 1.43
  const right = id === south ? 1.38 : id === beige ? 1.74 : id === corner || id === peach ? 2.83 : 2.31
  if (id === corner || id === framed || id === navy) {
    for (const side of id === framed || id === navy ? [l] : [l, r])
      for (let j = 1; j < 15; j++) side.ledge(paint, side.len * j / 15, eave - 1.46, 0.042, 2.89, 0.037, 0.026)
  }
  if (id === stone) {
    // Vary course lengths and stagger the short joints on each room.
    const veneer = [0xafa18c, 0x756e62, 0xd9d1bd, 0x91897a, 0xccc5b3]
    for (const face of [l, r]) {
      const top = face === l ? h.peak : h.peak - 0.28
      for (let j = 0; j < 19; j++) {
        const n = 5 + j % 3, height = (top - eave + 2.89) / 19
        for (let i = 0; i < n; i++) face.face('flat', veneer[(i * 3 + j * 2) % 5],
          face.len * i / n, top - (j + 1) * height, face.len / n - 0.018, height - 0.022, 0.061)
      }
    }
  }
  windowPane(l, a, y + 0.14, left, 1.72, left > 2.4 ? 3 : 2, 0.091, trim)
  windowPane(r, a, y, right, 1.95, right > 2 ? 3 : 2, 0.095, trim)
  if (id === yellow || id === framed) l.ledge(trim, a, y + 1.34, left, 0.064, 0.073, 0.19)
  if (id === peach || id === pink || id === stone) r.ledge(trim, a, y + 0.45, right, 0.098, 0.081, 0.19)
  if (id === gray) r.ledge(trim, a, y + 1.45, right, 0.091, 0.061, 0.19)
  if (id === framed) {
    for (const s of [-1, 1]) r.ledge(0xd3ccbc, a + s * (a - 0.15), eave - 1.11, 0.3, 3.51, 0.34, 0.14)
    for (const z of [h.peak - 0.11, eave - 2.72]) r.ledge(0xd3ccbc, a, z, r.len, 0.31, 0.34, 0.14)
    l.ledge(iron, a, y + 0.04, 2.94, 0.14, 0.39, 0.18)
  }
  if (id === peach) for (const [face, top] of [[l, h.peak - 0.28], [r, h.peak]] as const)
    for (const k of [0.08, 0.31]) face.ledge(0xf8ddcc, a, top - k, face.len, 0.093, 0.32, 0.14)
  if (id === navy || id === beige || id === yellow) {
    const room = id === yellow ? l : r
    const color = id === navy ? 0x425978 : 0x574237
    balcony(room, room.len - 0.27, y - 0.24, color, true)
    if (id !== yellow) for (const s of [-1, 1]) room.ledge(paint, a + s * (a - 0.11), y + 0.96, 0.13, 2.8, 0.127, 0.55)
    if (id === navy) shutters(l, y + 0.13, left, 0x56697e, true)
  }
  if (id === gray) {
    for (let j = 0; j <= 6; j++) w.ledge(paint, w.len - 0.46, eave - 1.16 - j * 0.57, 0.91, 0.55, 0.088, 0.021)
    for (const s of [-1, 1]) for (let j = 1; j < 4; j++)
      l.ledge(0xb7b6b5, a + s * j * 0.29, eave + 0.25, 0.033, 0.48, 0.084, 0.21)
  }
}

function garden(w: Wall, h: PairHouse, parts: Part[], near: boolean, id: string) {
  const { reach, garage, door } = h
  const fenced = id === gray || id === stone || id === pink
  if (fenced) {
    meshFence(panel(w, 0.07, 3.86, reach - 0.04), parts, near, 0x797567)
    if (id !== gray) meshFence(panel(w, 3.86, w.len - 0.07, reach - 0.04), parts, near, 0x797567)
  }
  if (id === corner || id === peach || id === navy || id === beige) {
    const x = id === corner ? w.len - 0.13 : 0.14, y = w.b.at(...point(w, x, reach))
    const height = id === corner ? 1.48 : 0.61
    block(w, parts, x, 0.21, reach - 0.06, reach - 0.12, y - 0.32, y + height, id === corner ? 0x845b42 : 0x9c5547)
  }
  if (!near) return
  const drive = id === yellow ? 0xb07968 : 0xbab1a1
  const fill = id === navy ? 0xd4d4cf : id === yellow ? 0xba9e6d : id === stone ? 0xc6ae6e
    : id === corner ? 0xdcd8ca : id === framed ? 0x664a38 : h.enamel
  const y = pairDrive(w, h, fill, id === gray || id === peach || id === stone ? 2 : 0)
  const arch = id === navy || id === beige
  pairEntry(w, h, arch ? 'round' : id === framed ? 'cross' : 'bars', drive)
  if (id === gray) for (const s of [-1, 1]) windowPane(w, door + s * 0.93, y + 0.12, 0.46, 2.07, 1, 0.078)
  if (id === south) {
    w.face('flat', 0x484745, garage - 1.36, y - 0.11, 2.72, 2.33, 0.14)
    for (let j = 1; j < 5; j++) w.ledge(iron, garage, y + j * 0.46, 2.72, 0.048, 0.04, 0.18)
  }
  if (id === yellow) {
    for (const x of [0.58, 3.17]) driveway(w, x, x, reach, 0xa74838, 0.84)
    // Tall branching cactus between the two drives.
    const base = w.b.at(...point(w, w.len - 0.4, 4.16))
    for (let i = -2; i <= 2; i++) {
      const x = w.len - 0.67, dx = i * 0.4, up = 1.32 + Math.abs(i) * 0.61
      w.b.rod(0x3f5531, w.pt(x, base, 4.16), w.pt(x + dx, base + up, 4.16), 0.147)
      w.b.post(0x445735, ...w.pt(x + dx, base + up, 4.16), 2.98 - Math.abs(i) * 0.91, 0.107)
    }
  }
  if (id === framed || id === corner || id === peach || id === pink || id === stone) {
    shrub(w, 3.73, 1.23, id === framed ? 1.17 : 1.53)
    if (id !== framed) shrub(w, 0.58, 1.07, 1.41)
  }
  if (id === corner) w.ledge(0xe8e5d9, garage, y + 2.31, h.span + 0.11, 0.14, 0.36, 0.16)
}

export function wawona43West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const tile = id === corner ? 0x6a4738 : id === yellow ? 0x69695a : 0x565652
  const { w, l, r } = pairedRooms(b, lot, parts, h, tile, h.paint, 'slope')
  if ([navy, gray, beige, stone, pink].includes(id)) {
    const x = id === gray ? w.len - 0.49 : id === beige ? 6.88 : w.len / 2
    block(w, parts, x, 0.8, -0.22, 0.81, h.eave - 0.13, h.peak + 0.5, h.paint)
    w.ledge(iron, x, h.peak + 0.61, 0.34, 0.28, 0.36, -0.61)
    w.ledge(iron, x, h.peak + 0.79, 0.56, 0.065, 0.54, -0.61)
  }
  garden(w, h, parts, near, id)
  if (near) {
    facing(w, l, r, h, id)
    if (id === corner || id === south) {
      const side = id === corner ? new Wall(b, ...p[1], ...p[2]) : new Wall(b, ...p[3], ...p[4])
      if (id === corner) {
        windowPane(side, 2.39, 23.77, 3.34, 1.91, 3, 0.065, h.trim)
        for (const x of [6.32, 8.64]) windowPane(side, x, 24.11, 1.46, 1.42, 2, 0.066, h.trim)
        windowPane(side, 4.53, 21.42, 1.38, 1.27, 4, 0.068, h.trim)
      } else {
        windowPane(side, 10.51, 22.53, 1.73, 1.83, 2, 0.068)
        for (const y of [20.15, 23.36]) windowPane(side, 3.61, y, 1.47, 0.74, 2, 0.065)
        for (let j = 0; j < 7; j++) shrub(side, 1.29 + 1.29 * j, 1.91, 1.34)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
