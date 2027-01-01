import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, paneled, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { balcony } from './rowHouse'
import { driveway } from './forestView'
import { pairedCap, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0134068', { anchor: -8848.6, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xfffff3,
    paint: 0x8f9ea5, roof: 'flat', eave: 27.02, peak: 27.93, door: 5.74, garage: 1.99, cut: 1.89, reach: 1.86,
    enamel: 0x85a9a4, span: 2.77, width: 1.29, recess: 0.26 }],
  ['0136194', { anchor: -8849.54, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xfaf8f2,
    paint: 0xd4c5a5, roof: 'flat', eave: 27.04, peak: 27.95, door: 5.70, garage: 1.96, cut: 1.49, reach: 1.83,
    enamel: 0xf0eee7, span: 2.79, width: 1.28, recess: 0.33 }],
  ['0114910', { anchor: -8849.49, count: 8, edge: 1, outline: 'plain', project: 'right', trim: 0xf6efe6,
    paint: 0xe7d6d0, roof: 'flat', eave: 26.89, peak: 27.83, door: 5.66, garage: 1.95, cut: 0.87, reach: 1.92,
    enamel: 0xeeeae4, span: 2.82, width: 1.24, recess: 0.32 }],
  ['0130518', { anchor: -8850.21, count: 4, edge: 1, outline: 'plain', project: 'right', trim: 0xf4eee3,
    paint: 0xcabfaa, roof: 'gable', eave: 26.96, peak: 28.11, door: 5.75, garage: 2.11, cut: 1.3, reach: 1.85,
    enamel: 0xece5d9, span: 2.83, width: 1.31, recess: 0.28 }],
  ['0102970', { anchor: -8850.93, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0x904c43,
    paint: 0xdbd9d1, roof: 'flat', eave: 26.77, peak: 27.61, door: 5.79, garage: 1.94, cut: 1.56, reach: 2.13,
    enamel: 0xf2eee5, span: 2.77, width: 1.27, recess: 0.63 }],
  ['0137989', { anchor: -8851.46, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6f4ed,
    paint: 0xe0d8c1, roof: 'hip', eave: 26.72, peak: 27.83, door: 5.69, garage: 1.97, cut: 0.86, reach: 3.03,
    enamel: 0xeae8e1, span: 2.8, width: 1.27, recess: 0.28 }],
  ['0053265', { anchor: -8844.32, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f4e9,
    paint: 0xc4c5b7, roof: 'flat', eave: 26.84, peak: 27.66, door: 5.74, garage: 1.94, cut: 1.37, reach: 4.03,
    enamel: 0xf4f3ea, span: 2.8, width: 1.45, recess: 0.34 }],
  ['0106587', { anchor: -8851.55, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0xf8eddd,
    paint: 0xb1a282, roof: 'hip', eave: 26.73, peak: 27.85, door: 5.76, garage: 1.98, cut: 1.65, reach: 4.03,
    enamel: 0xab895d, span: 2.83, width: 1.31, recess: 0.31 }],
  ['0094862', { anchor: -8849.55, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f6f0,
    paint: 0xb0d1c1, roof: 'gable', eave: 26.68, peak: 27.96, door: 5.69, garage: 1.92, cut: 1.25, reach: 4.02,
    enamel: 0xa7d3c1, span: 2.76, width: 1.2, recess: 0.15 }],
  ['0111212', { anchor: -8853.07, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0xf0eee9,
    paint: 0xa39584, roof: 'flat', eave: 26.68, peak: 27.48, door: 5.72, garage: 2.15, cut: 1.64, reach: 4.06,
    enamel: 0x8d939c, span: 2.79, width: 1.28, recess: 0.56 }],
  ['0138113', { anchor: -8854.18, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x3f4140,
    paint: 0xd8d1bb, roof: 'gable', eave: 26.58, peak: 27.87, door: 5.65, garage: 2.04, cut: 2.08, reach: 4.29,
    enamel: 0xe3daca, span: 2.79, width: 1.4, recess: 0.81 }],
  ['0134418', { anchor: -8854.84, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x55463d,
    paint: 0xb28c58, roof: 'flat', eave: 26.57, peak: 27.42, door: 5.8, garage: 2.08, cut: 1.47, reach: 4.49,
    enamel: 0x46464a, span: 2.81, width: 1.28, recess: 0.38 }],
  ['0118160', { anchor: -8851.53, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0xedeae5,
    paint: 0x92a69b, roof: 'hip', eave: 26.54, peak: 27.68, door: 5.73, garage: 1.98, cut: 1.49, reach: 4.33,
    enamel: 0x6e9487, span: 2.74, width: 1.31, recess: 0.3 }],
  ['0099523', { anchor: -8855.96, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0x766a60,
    paint: 0xeeeae1, roof: 'flat', eave: 26.47, peak: 27.32, door: 5.93, garage: 1.93, cut: 1.31, reach: 4.41,
    enamel: 0xf2f1ee, span: 2.78, width: 1.23, recess: 0.34 }],
  ['0138990', { anchor: -8857.4, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f3ed,
    paint: 0xd9cfb6, roof: 'hip', eave: 26.36, peak: 27.54, door: 5.57, garage: 1.91, cut: 1.71, reach: 5.31,
    enamel: 0xf6f0e5, span: 2.74, width: 1.32, recess: 0.78 }],
  ['0137992', { anchor: -8859.27, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x604f3e,
    paint: 0xb7af88, roof: 'flat', eave: 26.37, peak: 27.16, door: 5.81, garage: 1.95, cut: 3.18, reach: 5.51,
    enamel: 0xd3c8a0, span: 2.77, width: 1.23, recess: 0.26 }],
  ['0136489', { anchor: -8861.84, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f2eb,
    paint: 0xb39c84, roof: 'flat', eave: 26.19, peak: 27.03, door: 5.71, garage: 1.94, cut: 1.93, reach: 5.95,
    enamel: 0xf3ebdf, span: 2.79, width: 1.33, recess: 0.72 }],
  ['0139019', { anchor: -8865.32, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x393b3e,
    paint: 0x81988c, roof: 'flat', eave: 26.13, peak: 26.98, door: 5.64, garage: 1.91, cut: 2.71, reach: 6.59,
    enamel: 0xe0ded5, span: 2.78, width: 1.21, recess: 0.38 }],
  ['0133794', { anchor: -8869.62, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf6f1e9,
    paint: 0xc49f8e, roof: 'gable', eave: 26.05, peak: 27.51, door: 1.92, garage: 5.82, cut: 5.77, reach: 5.36,
    enamel: 0xf2ece0, span: 2.81, width: 1.31, recess: 0.35 }],
])

const wawona = '0134068', sand = '0136194', pink = '0114910', pots = '0130518', coral = '0102970'
const ivoryHip = '0137989', gray = '0053265', gold = '0106587', mint = '0094862', stone = '0111212'
const cream = '0138113', ochre = '0134418', sage = '0118160', white = '0099523', tan = '0138990'
const olive = '0137992', taupe = '0136489', teal = '0139019', rose = '0133794', sloat = '0108618'

export const wawona42EastSite = (id: string) => id === sloat || homes.has(id)

function upper(l: Wall, r: Wall, h: PairHouse, id: string) {
  const { eave, trim, paint } = h
  const a = l.len / 2, y = eave - 2.51
  const left = id === wawona || id === rose ? 1.47 : id === olive ? 2.34 : 2.08
  const right = id === rose ? 2.16 : [sand, pots, coral, mint, sage].includes(id) ? 1.59 : 1.38
  windowPane(l, a, y, left, 1.91, left < 1.6 ? 2 : 3, 0.073, trim)
  windowPane(r, a, y + 0.17, right, 1.74, id === rose ? 3 : 2, 0.073, trim)
  if (id === ochre) {
    // 292444605681402 shows a low white guard across the garage-side window.
    for (const height of [0.06, 0.48])
      l.ledge(ivory, a, y + height, left, 0.043, 0.05, 0.19)
    for (let i = -5; i <= 5; i++)
      l.ledge(ivory, a + i * 0.2, y + 0.27, 0.024, 0.43, 0.03, 0.19)
  }
  if (id === tan || id === sand) {
    l.ledge(trim, a, y + 0.44, left, 0.064, 0.067, 0.13)
    if (id === tan) for (const s of [-1, 1]) r.ledge(trim, a + s * 0.21, y + 1.03, 0.052, 1.72, 0.066, 0.13)
  }
  if ([wawona, pink, pots, coral, ivoryHip, mint, stone, cream, white, taupe, teal].includes(id))
    l.ledge(trim, a, y + (id === pots ? 0.62 : 0.43), left, 0.072, 0.054, 0.13)
  if ([gray, gold, sage].includes(id)) balcony(l, 2.38, y - 0.14, id === gold ? 0x766452 : 0xd2ccbf, false)
  if (id === sage) balcony(r, 1.84, y - 0.09, 0xb0b4ab, false)
  if ([sand, coral, gold, mint, rose].includes(id)) {
    const side = id === rose ? l : r
    shutters(side, y + 0.11, id === rose ? left : right, id === coral ? 0xae6048 : id === gold ? paint : ivory, true)
  }
  if ([wawona, pink, gray, white, olive].includes(id)) {
    for (let j = -3; j <= 3; j++) {
      const u = a + j * 0.273
      const bottom = Math.abs(j) === 3 ? eave - 2.88 : eave - 0.51
      const top = h.peak + (3 - Math.abs(j)) * 0.06
      r.ledge(paint, u, (bottom + top) / 2, 0.12, top - bottom, 0.085, 0.075)
    }
  }
  if ([pots, coral, ivoryHip, gold, mint, cream, tan, taupe, teal].includes(id)) {
    const span = id === tan || id === taupe ? r.len : right + 0.52
    r.ledge(id === taupe || id === tan ? ivory : trim, a, y - 0.06, span, 0.12, 0.41, 0.18)
    for (const s of [-1, 1]) r.ledge(paint, a + span * 0.34 * s, y - 0.19, 0.11, 0.24, 0.26, 0.125)
  }
  if (id === teal) {
    for (const s of [-1, 1]) {
      const span = (l.len - left) / 2
      l.ledge(ivory, a + (left + span) / 2 * s, y + 0.97, span, 2.25, 0.071, 0.063)
    }
    l.ledge(trim, a, y + 2.13, l.len, 0.073, 0.12, 0.12)
    r.ledge(trim, a, y + 2.07, right + 0.32, 0.095, 0.4, 0.17)
  }
}

// Stagger stone courses around the four openings. Leave the gate reveal clear.
function cladding(w: Wall, l: Wall, r: Wall, h: PairHouse) {
  const palette = [0x827564, 0xc5b6a3, 0xad9f91, 0x8d8679, 0xd1beaa, 0xbdb3a6, 0x9c9389]
  const rows = (wall: Wall, base: number, top: number, left: number, right: number, low: number, high: number) => {
    for (let j = 0; base + 0.16 * j < top; j++) {
      const y = base + 0.16 * j
      const course = (from: number, to: number) => {
        for (let i = 0, x = from; x < to - 0.03; i++) {
          const k = (i * 3 + j * 4 + i * j) % palette.length
          const span = Math.min(to - x, 0.31 + k * 0.087)
          wall.face('flat', palette[k], x, y, span - 0.014, Math.min(0.144, top - y), 0.063)
          x += span
        }
      }
      if (y < high && y + 0.16 > low) {
        course(0, left)
        course(right, wall.len)
      } else course(0, wall.len)
    }
  }
  const y = h.eave - 2.91
  rows(l, y, h.peak - 0.29, l.len / 2 - 1.04, l.len / 2 + 1.04, y + 0.4, y + 2.31)
  rows(r, y, h.peak, r.len / 2 - 0.69, r.len / 2 + 0.69, y + 0.57, y + 2.31)
  const a = panel(w, 0, l.len, 0), d = panel(w, l.len, w.len, 0)
  rows(a, y - 2.93, y, h.garage - h.span / 2, h.garage + h.span / 2, y - 3, y - 0.53)
  rows(d, y - 2.93, y, h.door - l.len - 0.72, h.door - l.len + 0.72, y - 3, y)
}

function lower(w: Wall, h: PairHouse, id: string) {
  const { door, width, recess = 0, garage, enamel, span } = h
  if ([coral, mint, stone, cream, tan, taupe].includes(id)) {
    const at = panel(w, 0, w.len, -recess), y = w.b.at(...point(at, door, 0))
    const color = id === mint ? ivory : id === coral ? 0x613634 : 0x423a33
    if (id === stone || id === coral) arch(at, door, y, width / 2, 2.16, 0.27, 0.045, h.paint, color)
    else at.face('flat', color, door - width / 2, y, width, 2.34, 0.055)
    if (id === stone) gate(at, door, width, iron, true)
    if (id === mint) windowPane(at, door, y + 0.22, 0.98, 1.94, 1, 0.086)
    if (id === cream) at.ledge(0xe1d9ca, door, y + 0.56, width, 1.12, 0.08, 0.097)
    at.ledge(ivory, door - 0.39, y + 1.1, 0.07, 0.21, 0.083, 0.129)
    driveway(at, door, door, h.reach + recess, 0xb3aa9e, width)
  } else {
    const y = pairEntry(w, h, [sand, pink, gray, ochre, white, olive].includes(id) ? 'cross' :
      [pots, sage].includes(id) ? 'round' : 'bars')
    if (id === gray || id === sand || id === rose) {
      for (const s of [-1, 0, 1]) w.ledge(ivory, door + s * 0.44, y + 1.1, 0.056, 2.2, 0.09, 0.14 - recess)
      w.ledge(ivory, door, y + 1.12, width, 0.083, 0.09, 0.14 - recess)
    }
  }
  const fill = [wawona, stone, gray].includes(id) ? 0xe2dccf : [tan, taupe, teal, sage].includes(id) ? h.paint : enamel
  const lights = [wawona, pink, ivoryHip, gray, gold, mint, sage, white].includes(id) ? 3 : id === coral ? 2 : 0
  const floor = pairDrive(w, h, fill, lights)
  if (id === rose || id === stone) for (const s of [-1, 0, 1]) {
    const u = garage + s * span / 3
    windowPane(w, u, floor + 1.71, span / 3 - 0.051, 0.41, 1, 0.143, enamel)
    for (const sign of [-1, 1])
      w.b.rod(enamel, w.pt(u, floor + 1.76, 0.215), w.pt(u + sign * 0.28, floor + 2.04, 0.215), 0.052)
  }
  if (id === olive) {
    w.ledge(enamel, garage, floor + 1.11, span - 0.19, 2.06, 0.04, 0.152)
    w.ledge(0xa19976, garage, floor + 1.1, 0.036, 2.04, 0.03, 0.181)
  }
  if (id === coral) for (const s of [-1, 1]) w.ledge(h.trim, garage + s * span / 2, floor + 1.15, 0.09, 2.32, 0.18, 0.086)
  if (id === sand) shrub(w, 7.03, 0.92, 2.21)
  if (id === pink) for (const x of [4.37, 6.94]) shrub(w, x, 0.76, x < door ? 1.79 : 2.47)
  if (id === pots || id === cream) for (const x of [4.21, 7.03]) {
    if (id === pots) w.ledge(0x99614c, x, floor + 0.28, 1.23, 0.53, 0.74, 0.81)
    shrub(w, x, 0.8, 1.17)
  }
  if ([ivoryHip, gray, stone, tan, taupe, teal, rose].includes(id))
    shrub(w, id === rose ? 3.67 : id === ivoryHip ? 4.41 : 4.03, h.reach * 0.47, id === stone ? 1.47 : 0.77)
  if (id === gray || id === gold) shrub(w, 7.09, 1.32, id === gray ? 1.91 : 3.76)
  if (id === sage) for (const x of [0.23, 4.21, 7.27]) shrub(w, x, 0.74, 1.46)
  if (id === olive) {
    for (const x of [0.19, 3.78, 4.58, 7.03]) {
      for (let k = 0; k < 3; k++) w.b.solid('crown', [0x2b3421, 0x35412b, 0x404b34][k],
        ...w.pt(x, floor + 0.41 + k * 0.66, 0.77), x < 1 ? 0.63 : 0.96, 1.1, 0.94)
    }
  }
}

function gardens(w: Wall, parts: Part[], h: PairHouse, id: string, near: boolean) {
  const { reach } = h
  if (id === ochre) {
    const x = w.len - 0.54, y = w.b.at(...point(w, x, reach))
    block(w, parts, x, 1.04, reach - 0.09, 2.63, y - 0.17, y + 1.12, 0x30442a, 0x49603a)
  }
  if (id === wawona || id === gold) {
    const x = w.len - 0.12, y = w.b.at(...point(w, x, reach))
    const color = id === wawona ? 0x814e37 : 0xae915d
    block(w, parts, x, 0.19, reach, reach, y - 0.28, y + 0.79, color)
    if (near) w.ledge(color, x, y + 0.88, 0.22, 0.18, reach, reach / 2)
  }
  if (id === tan || id === cream || id === sage || id === taupe) {
    const x = w.len - 0.17, y = w.b.at(...point(w, x, reach))
    block(w, parts, x, 0.19, reach, reach, y - 0.39, y + 0.19, 0x994c39)
    if (near && id === sage) {
      for (const u of [4.28, 6.99]) driveway(w, u, u, reach, 0x934e41, 0.93)
      shrub(w, 4.38, 3.48, 1.51)
    }
  }
  if (id === stone) {
    const x = w.len - 0.29, y = w.b.at(...point(w, x, reach))
    block(w, parts, x, 0.78, reach - 0.03, 1.67, y - 0.28, y + 1.07, 0x325b44, 0x4e7454)
    if (near) w.ledge(0x1c3d2e, x, y + 0.52, 0.046, 1.07, 0.046, reach - 0.01)
  }
  if (near && id === tan) for (const x of [3.64, 4.19, 4.74]) {
    const y = w.b.at(...point(w, x, 0.61))
    w.ledge(ivory, x, y + 0.54, 0.51, 1.08, 0.68, 0.61)
    w.ledge(0x999697, x, y + 1.08, 0.54, 0.063, 0.7, 0.61)
  }
}

function corner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, w = new Wall(b, ...p[1], ...p[2]), side = new Wall(b, ...p[2], ...p[3])
  const paint = 0xe7e1d5, cap = 0xbdb4a9
  shell(b, parts, p, 19.02, 26.63, paint, cap)
  const room = projection(w, parts, 5.95, 4.06, 23.11, 26.77, paint)
  for (const j of [1, 2, 4]) {
    const wall = new Wall(b, ...p[j], ...p[j + 1])
    wall.ledge(cap, wall.len / 2, 26.61, wall.len + 0.16, 0.17, 0.48, 0.19)
  }
  block(side, parts, 1.57, 0.97, 0.46, 0.92, 19.33, 27.42, paint, cap)
  side.ledge(iron, 1.57, 27.53, 0.52, 0.22, 0.51, 0)
  room.ledge(cap, room.len / 2, 26.73, room.len + 0.11, 0.18, 0.49, 0.19)
  if (!near) return
  windowPane(w, 2.09, 23.86, 1.72, 1.74, 2, 0.07)
  windowPane(room, 2.83, 23.77, 1.68, 1.81, 2, 0.07)
  windowPane(w, 2.07, 20.91, 1.93, 1.53, 3, 0.06)
  gate(w, 5.26, 1.41, 0x484746, true)
  windowPane(w, 6.76, 20.91, 1.33, 1.53, 2, 0.061)
  driveway(w, 5.26, 5.26, 5.19, 0xb1a99b, 1.35)
  for (const x of [4.96, 8.96]) windowPane(side, x, 23.72, x < 7 ? 1.79 : 1.11, 1.77, 2, 0.06)
  const back = new Wall(b, ...p[4], ...p[5])
  windowPane(back, 2.11, 23.64, 1.66, 1.81, 2, 0.05)
  for (const [wall, x, cut, reach] of [[side, 8.69, 5.09, 6.55], [back, 1.89, -2.24, 9.36]] as const) {
    paneled(wall, x, 2.92, b.at(...point(wall, x, 0)), 0xd6c9b0, 0xded2b8)
    driveway(wall, x, cut, reach, 0xb5a99e, 3.14)
  }
  for (const x of [0.85, 2.18, 3.55, 6.93]) shrub(w, x, 2.37, x === 2.18 ? 2.46 : 1.04)
  for (let i = 0; i < 5; i++) shrub(side, 0.37 + i * 1.16, 2.06, 1.04)
}

export function wawona42East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot
  const parts: Part[] = []
  if (id === sloat) {
    if (p.length !== 6 || p[0][0] !== -8868.5) return
    corner(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    const tile = [tan, cream, taupe, gold, rose].includes(id) ? 0x624c43 : 0x545653
    const { w, l, r } = h.roof === 'hip' || id === sand || id === taupe
      ? pairedCap(b, lot, parts, h, tile)
      : pairedRooms(b, lot, parts, h, tile, h.paint, 'hip')
    const x = w.len / 2 + (id === stone ? -0.39 : 0)
    const top = h.peak + (h.roof === 'flat' ? 0.35 : 0.23)
    block(w, parts, x, 0.62, -0.29, 0.73, h.eave - 0.24, top, h.paint, iron)
    w.ledge(iron, x, top + 0.1, 0.16, 0.29, 0.22, -0.51)
    w.ledge(iron, x, top + 0.26, 0.39, 0.058, 0.39, -0.51)
    gardens(w, parts, h, id, near)
    if (near) {
      upper(l, r, h, id)
      lower(w, h, id)
      if (id === stone) cladding(w, l, r, h)
      if (id === wawona) {
        const side = new Wall(b, ...p[1], ...p[2])
        for (const x of [5.2, 11.06]) windowPane(side, x, 24.61, 1.48, 1.74, 2, 0.078)
        for (let j = 0; j <= 9; j++) {
          if (j > 1 && j < 8) continue
          side.ledge(h.paint, 4.02 + j * 0.258, 25.05, 0.117, 4.66, 0.126, 0.089)
        }
        windowPane(side, 5.54, 22.82, 0.97, 0.43, 2, 0.072)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
