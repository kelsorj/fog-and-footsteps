import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, roundel, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { balcony, roomRoof, streetShell } from './rowHouse'
import { meshFence, pairedRooms, pairDrive, pairEntry, quoins, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'ulloa' | 'peach' | 'cream' | 'red' | 'turquoise' | 'brass' | 'gambrel' | 'coral'
    | 'sage' | 'scroll' | 'sand' | 'stone' | 'terracotta' | 'pediment' | 'slate' | 'tile'
    | 'olive' | 'timber' | 'yellow' | 'vicente'
}

const homes = new Map<string, Home>([
  ['0132617', { anchor: -9006.75, count: 4, edge: 0, outline: 'plain', style: 'ulloa', trim: 0x86443a,
    paint: 0xcfcdb5, roof: 'hip', eave: 27.05, peak: 28.1, door: 0, garage: 0, cut: 0, reach: 0,
    enamel: 0xf0ead8, span: 0, width: 1.4, recess: 0 }],
  ['0140194', { anchor: -8996.41, count: 4, edge: 2, outline: 'plain', style: 'peach', trim: 0xecede7,
    paint: 0xeae0d0, roof: 'gable', eave: 26.15, peak: 27.7, door: 5.85, garage: 1.72, cut: 1.51, reach: 4.49,
    enamel: 0xf1dcc6, span: 2.56, width: 1.4, recess: 0.75 }],
  ['0085172', { anchor: -8993.01, count: 4, edge: 2, outline: 'plain', style: 'cream', trim: 0xe2e4da,
    paint: 0xdcddcd, roof: 'hip', eave: 25.86, peak: 26.82, door: 1.82, garage: 5.65, cut: 4.72, reach: 4.55,
    enamel: 0xdbdcd3, span: 2.64, width: 1.4, recess: 0.87 }],
  ['0143540', { anchor: -8997.3, count: 4, edge: 2, outline: 'plain', style: 'red', trim: 0x682329,
    paint: 0xe0cbbf, roof: 'flat', eave: 25.78, peak: 26.42, door: 2.09, garage: 5.81, cut: 4.76, reach: 5.49,
    enamel: 0x76232a, span: 2.58, width: 1.4, recess: 1.21 }],
  ['0142203', { anchor: -8997.23, count: 4, edge: 2, outline: 'plain', style: 'turquoise', trim: 0x722328,
    paint: 0x219f9b, roof: 'hip', eave: 25.62, peak: 26.63, door: 1.73, garage: 5.54, cut: 4.75, reach: 6.35,
    enamel: 0x711e26, span: 2.52, width: 1.4, recess: 0.86 }],
  ['0136527', { anchor: -8997.91, count: 4, edge: 2, outline: 'plain', style: 'brass', trim: 0x6c6965,
    paint: 0xd7cbcb, roof: 'flat', eave: 25.35, peak: 25.66, door: 1.91, garage: 5.98, cut: 5.6, reach: 6.49,
    enamel: 0xc1b6ac, span: 2.5, width: 1.4, recess: 0.69 }],
  ['0144491', { anchor: -8998.65, count: 4, edge: 2, outline: 'plain', style: 'gambrel', trim: 0x34302e,
    paint: 0xe5e2aa, roof: 'gable', eave: 25.18, peak: 26.39, door: 1.77, garage: 5.66, cut: 4.72, reach: 6.41,
    enamel: 0xe8e9e5, span: 2.54, width: 1.4, recess: 1.05 }],
  ['0134968', { anchor: -8999.47, count: 4, edge: 2, outline: 'plain', style: 'coral', trim: 0x905649,
    paint: 0xe1cfc9, roof: 'hip', eave: 24.63, peak: 25.9, door: 1.91, garage: 5.91, cut: 5.13, reach: 6.22,
    enamel: 0xb97762, span: 2.46, width: 1.4, recess: 0.85 }],
  ['0095123', { anchor: -8997.28, count: 6, edge: 4, outline: 'plain', style: 'sage', trim: 0xe5e2dc,
    paint: 0xaab3a4, roof: 'flat', eave: 24.66, peak: 25.2, door: 1.83, garage: 5.99, cut: 5.17, reach: 6.34,
    enamel: 0xf1f0eb, span: 2.53, width: 1.4, recess: 0.74 }],
  ['0144916', { anchor: -9001.02, count: 4, edge: 2, outline: 'plain', style: 'scroll', trim: 0xe5e6da,
    paint: 0xa1b6b3, roof: 'gable', eave: 24.61, peak: 26.0, door: 1.77, garage: 5.69, cut: 4.99, reach: 6.36,
    enamel: 0x98aaa5, span: 2.58, width: 1.4, recess: 0.96 }],
  ['0070282', { anchor: -9001.86, count: 8, edge: 6, outline: 'plain', style: 'sand', trim: 0xe6dfcf,
    paint: 0xc3ae86, roof: 'flat', eave: 24.27, peak: 25.0, door: 1.96, garage: 6.09, cut: 5.86, reach: 6.51,
    enamel: 0xc9b793, span: 2.58, width: 1.4, recess: 0.84 }],
  ['0114034', { anchor: -8999.58, count: 4, edge: 2, outline: 'plain', style: 'stone', trim: 0xe1dfd1,
    paint: 0xd7d6c1, roof: 'gable', eave: 24.15, peak: 25.4, door: 1.91, garage: 5.73, cut: 4.63, reach: 6.52,
    enamel: 0xa48a55, span: 2.51, width: 1.4, recess: 0.69 }],
  ['0142158', { anchor: -9003.42, count: 4, edge: 2, outline: 'plain', style: 'terracotta', trim: 0x4e3735,
    paint: 0xc48b6b, roof: 'gable', eave: 24.1, peak: 25.4, door: 1.81, garage: 5.77, cut: 5.0, reach: 6.43,
    enamel: 0xd5ae8f, span: 2.58, width: 1.4, recess: 0.72 }],
  ['0141439', { anchor: -9004.23, count: 4, edge: 2, outline: 'plain', style: 'pediment', trim: 0xecebe5,
    paint: 0xd0cbc0, roof: 'gable', eave: 23.86, peak: 24.7, door: 1.82, garage: 5.92, cut: 5.39, reach: 6.42,
    enamel: 0xe8e7dc, span: 2.53, width: 1.4, recess: 0.74 }],
  ['0140613', { anchor: -9005.06, count: 4, edge: 2, outline: 'plain', style: 'slate', trim: 0xf3f0eb,
    paint: 0x90949a, roof: 'slope', eave: 23.71, peak: 24.46, door: 1.7, garage: 5.64, cut: 4.89, reach: 6.31,
    enamel: 0x2d2c31, span: 2.56, width: 1.4, recess: 0.59 }],
  ['0139947', { anchor: -9005.74, count: 4, edge: 2, outline: 'plain', style: 'tile', trim: 0x403f41,
    paint: 0xefe9e2, roof: 'flat', eave: 23.44, peak: 24.02, door: 1.88, garage: 5.7, cut: 5.0, reach: 6.52,
    enamel: 0xdcd9d3, span: 2.55, width: 1.4, recess: 0.88 }],
  ['0140767', { anchor: -9007.48, count: 4, edge: 2, outline: 'plain', style: 'olive', trim: 0xe6dfcf,
    paint: 0xc4c59e, roof: 'flat', eave: 23.24, peak: 23.55, door: 1.86, garage: 5.83, cut: 4.42, reach: 5.55,
    enamel: 0xae8274, span: 2.58, width: 1.4, recess: 0.72 }],
  ['0131655', { anchor: -9020.47, count: 6, edge: 0, outline: 'plain', style: 'timber', trim: 0xeeeceb,
    paint: 0xe1e0d3, roof: 'hip', eave: 23.01, peak: 24.0, door: 1.95, garage: 5.78, cut: 4.7, reach: 4.47,
    enamel: 0xdbd6c5, span: 2.57, width: 1.4, recess: 0.67 }],
  ['0105994', { anchor: -9012.46, count: 4, edge: 1, outline: 'plain', style: 'yellow', trim: 0xf6f3e9,
    paint: 0xdec88c, roof: 'slope', eave: 22.74, peak: 23.34, door: 9.73, garage: 2.02, cut: 3.48, reach: 3.39,
    enamel: 0xf0ecde, span: 2.43, width: 2.35, recess: 1.05 }],
  ['0082974', { anchor: -9014.07, count: 4, edge: 1, outline: 'plain', style: 'vicente', trim: 0xe0dacf,
    paint: 0xae907c, roof: 'flat', eave: 22.39, peak: 22.7, door: 10.97, garage: 1.86, cut: 4.04, reach: 3.12,
    enamel: 0xe0dacf, span: 2.56, width: 2.35, recess: 0.84 }],
])

export const ulloa44EastSite = (id: string) => homes.has(id)

function ulloa(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { eave, paint, trim } = h, floor = eave - 2.91
  const w = streetShell(b, lot, parts, h)
  const end = new Wall(b, ...lot.p[3], ...lot.p[0])
  roomRoof(panel(w, 0, 5.13, 0), parts, h, 'slope', 0x555756, h.peak, 7.91)
  roomRoof(panel(w, 5.13, w.len, 0), parts, h, 'flat', paint, eave + 0.86)
  block(w, parts, 5.18, 0.81, 0.08, 0.96, floor, h.peak + 0.66, paint)
  block(w, parts, 5.18, 0.55, 0.03, 0.69, h.peak + 0.65, h.peak + 0.84, iron)
  if (!near) return
  w.ledge(trim, 2.57, eave, 5.22, 0.13, 0.22, 0.063)
  windowPane(w, 1.43, floor + 0.52, 1.96, 1.71, 3, 0.064, ivory)
  w.ledge(0xb9705b, 2.75, floor + 1.37, 0.59, 1.73, 0.066, 0.054)
  for (const u of [1.57, 3.97]) windowPane(w, u, lot.base + 1.19, u < 2 ? 1.39 : 0.84, 1.15, 2, 0.064, trim)
  for (const u of [6.61, 11.08]) windowPane(w, u, floor + 0.59, 1.41, 1.62, 2, 0.059, ivory)
  windowPane(end, end.len - 1.56, floor + 0.53, 2.09, 1.71, 3, 0.059, ivory)
  for (const x of [0.37, 1.63, 2.87, 8.51, 11.07]) shrub(w, x, 1.06, 2.41)
}

function duplex(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { eave, door, paint, trim, garage, span } = h, floor = eave - 2.91
  const w = streetShell(b, lot, parts, h)
  const corner = h.style === 'vicente'
  const side = new Wall(b, ...lot.p[2], ...lot.p[3])
  block(w, parts, door, h.width + 0.18, 0.045, h.recess + 0.12, floor, eave, paint)
  const room = projection(w, parts, door, corner ? 2.59 : 3.06, floor, eave, paint)
  if (corner) {
    block(w, parts, w.len / 2, w.len + 1.58, 0.99, side.len + 1.37, eave, h.peak, trim)
  } else {
    roomRoof(panel(w, 0, w.len, 0.59), parts, h, 'slope', 0x595559, h.peak, 3.31)
    const wall = panel(w, w.len, w.len + 3.35, 0.26)
    block(wall, parts, wall.len / 2, wall.len, 0, 0.22, lot.base - 0.31, lot.base + 1.08, paint)
    block(wall, parts, wall.len / 2, wall.len, -0.03, 0.16, lot.base + 1.08, lot.base + 2.18, 0x726962)
    if (near) for (let j = 0; j < 17; j++) for (const d of [-1, 1])
      b.rod(0xb7ac9c, wall.pt(wall.len * (j + 0.5 - 0.5 * d) / 17, lot.base + 1.09, -0.01),
        wall.pt(wall.len * (j + 0.5 + 0.5 * d) / 17, lot.base + 2.18, -0.01), 0.03)
  }
  if (!near) return
  const other = corner ? 5.25 : 5.39
  const d = h.reach
  driveway(w, (garage + other) / 2, h.cut, d, 0xb9ada1, other - garage + span + 0.2)
  for (const u of [garage, other]) {
    const y = b.at(...point(w, u, 0))
    if (corner) paneled(w, u, span, y, 0xaea598, trim)
    else {
      w.ledge(trim, u, y + 1.02, span, 2.43, 0.094, 0.056)
      w.ledge(paint, u, y + 1.19, span - 0.46, 1.58, 0.067, 0.116)
      for (const dx of [-0.79, 0.79]) w.ledge(0x988e7a, u + dx, y + 0.14, 0.34, 0.13, 0.09, 0.119)
    }
  }
  const gate = pairEntry(w, h, 'bars')
  const back = panel(w, 0, w.len, -h.recess)
  for (let j = -8; j <= 8; j++) back.ledge(corner ? 0x777576 : ivory, door + j * 0.139, gate + 1.18, 0.036, 2.36, 0.036, 0.18)
  for (const lift of [0.39, 1.67, 2.17]) back.ledge(trim, door, gate + lift, h.width, 0.048, 0.034, 0.18)
  for (const f of [panel(w, 0, 3.45, 0), room]) {
    const x = f.len / 2
    windowPane(f, x, floor + 0.54, 2.06, 1.78, 3, 0.063, ivory)
    if (!corner) {
      for (let j = 1; j < 14; j++) f.ledge(trim, x, floor + 0.54 + j * 0.12, 2.05, 0.037, 0.035, 0.173)
      for (let j = -2; j <= 2; j++) f.ledge(trim, x + j * 0.36, floor + 1.42, 0.047, 1.78, 0.042, 0.179)
    }
  }
  if (!corner) {
    w.ledge(trim, w.len / 2, eave, w.len, 0.16, 0.29, 0.12)
    w.ledge(0x594631, 3.69, lot.base + 0.52, 0.083, 1.19, 0.086, 0.52)
    b.solid('crown', 0x344331, ...w.pt(3.69, lot.base + 1.24, 0.52), 0.87, 0.83, 0.84)
    windowPane(side, 1.51, floor + 0.5, 1.49, 1.75, 2, 0.058, ivory)
    return
  }
  for (const face of [w, side]) for (let j = 1; j < 13; j++)
    face.ledge(0x907c6d, face.len / 2, floor + j * 0.216, face.len, 0.024, 0.034, 0.019)
  for (const u of [1.49, 6.82, 9.63]) {
    const width = u < 2 ? 2.41 : 1
    windowPane(side, u, floor + 0.54, width, 1.78, u < 2 ? 3 : 2, 0.06, trim)
  }
  for (const [u, width] of [[1.11, 1.91], [5.82, 1.59], [8.58, 2.34]]) {
    windowPane(side, u, lot.base + 1.61, width, 0.79, 3, 0.06, trim)
    for (let j = -4; j <= 4; j++) side.ledge(iron, u + j * width / 9, lot.base + 2.01, 0.029, 0.82, 0.036, 0.147)
  }
}

function row(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, paint, trim, eave, peak, garage, door } = h
  const turquoise = s === 'turquoise', red = s === 'red', green = s === 'scroll'
  const flat = s === 'sand' || s === 'olive'
  const gambrel = s === 'gambrel', siding = s === 'sage' || s === 'stone'
  const tile = s === 'peach' || s === 'timber' || s === 'terracotta' || s === 'coral' ? 0x77574a
    : gambrel ? 0x6e3c3c : s === 'slate' ? 0x302f38 : 0x514d4a
  const project = flat ? undefined : s === 'peach' ? 'right' : 'left'
  const { w, l, r, main } = pairedRooms(b, lot, parts, { ...h, project, gambrel }, tile, paint,
    gambrel || s === 'stone' ? 'slope' : 'hip', flat ? 0 : 0.62)
  const y = eave - 2.91
  if (s === 'sand') block(w, parts, 2.07, 4.14, 0.034, 1.55, peak, peak + 0.19, paint)
  if (gambrel) roomRoof(r, parts, h, 'slope', tile, peak - 0.05, 3.9)
  if (s === 'slate') roomRoof(l, parts, { ...h, frontHip: true }, 'hip', tile, peak + 0.29, 3.89)
  if (s === 'coral') {
    block(w, parts, 3.59, 0.84, 0.17, 1.08, eave, peak + 0.49, paint)
    block(w, parts, 3.59, 0.48, 0.03, 0.63, peak + 0.49, peak + 0.62, iron)
  }
  if (red || s === 'pediment' || s === 'tile') {
    for (const x of [0.29, l.len - 0.29])
      block(l, parts, x, 0.52, s === 'pediment' ? 0.28 : 0.049, 0.56, y, peak + (s === 'pediment' ? -0.16 : 0.14), paint)
  }
  if (s === 'stone' || s === 'terracotta') {
    const end = h.reach - 0.18
    meshFence(new Wall(b, ...point(w, w.len - 0.03, end), ...point(w, w.len - 0.03, 0.17)), parts, near, 0x92918b)
    if (s === 'terracotta') meshFence(panel(w, door + 0.88, garage - 1.52, end), parts, near, 0x92918b)
  }
  if (!near) return
  const band = s === 'stone' || s === 'olive'
  if (band) {
    const half = h.width / 2 + 0.06, start = lot.base - 0.47
    // Split the veneer at the opening. A full-width face would mask the gate.
    const courses = (a: number, c: number, base: number, rows: number) => {
      const step = (y - base) / rows
      for (let i = 0; i < rows; i++) {
        const span = 0.73
        for (let j = 0; j < Math.ceil((c - a) / span) + 1; j++) {
          const at = a + (j - (i % 2) * 0.5) * span
          const left = Math.max(a, at), right = Math.min(c, at + span)
          if (right - left > 0.02) w.face('flat', [0x968574, 0xb9a48c, 0xaa9782, 0xb0a28f][(j + 3 * i) % 4],
            left, base + i * step, right - left - 0.011, step - 0.01, 0.009)
        }
      }
    }
    courses(0, door - half, start, 12)
    courses(door + half, w.len, start, 12)
    courses(door - half, door + half, y - 0.42, 2)
  }
  if (siding || s === 'olive') {
    for (const f of [l, r]) {
      const count = s === 'olive' ? 28 : 16
      for (let j = 1; j < count; j++) {
        const u = f.len * j / count
        if (s === 'olive') f.ledge(0xabaa8e, u, y + 1.42, 0.017, 2.84, 0.036, 0.013)
        else f.ledge(0x938e81, f.len / 2, y + j * 0.178, f.len, 0.019, 0.051, 0.022)
      }
    }
    if (s === 'sage') for (let j = 0; j < 14; j++) {
      for (const [a, c] of [[0, 0.89], [door + 0.79, garage - 1.37], [garage + 1.37, w.len]])
        w.ledge(0x807e70, (a + c) / 2, y - 0.19 * j, c - a, 0.022, 0.04, 0.016)
    }
  }
  const grille = s === 'sand' || s === 'brass' || s === 'peach' || s === 'tile' || s === 'terracotta' || turquoise
  const arch = red || s === 'cream' || gambrel || s === 'coral' || green || s === 'stone'
  // End private paving at the sidewalk, keeping each driveway on its original axis.
  const reach = h.reach - 3
  const paving = { ...h, reach, cut: garage + (h.cut - garage) * reach / h.reach }
  const ground = pairEntry(w, paving, grille ? 'cross' : arch ? 'round' : 'bars',
    s === 'slate' || s === 'peach' ? 0xa55245 : 0xb8af9f)
  if (s === 'timber' || s === 'slate') {
    const face = panel(w, 0, w.len, -h.recess)
    const color = s === 'timber' ? 0x855131 : 0x39373c
    face.ledge(color, door, ground + 1.12, 1.29, 2.24, 0.08, 0.22)
    windowPane(face, door, ground + 0.76, 0.78, 1.22, 2, 0.282, color)
    if (s === 'slate') {
      for (const u of [door - 0.79, door + 0.79]) w.ledge(ivory, u, ground + 1.14, 0.13, 2.28, 0.15, 0.071)
      w.ledge(ivory, door, ground + 2.27, 1.71, 0.14, 0.15, 0.082)
    } else w.ledge(iron, door + 1.19, ground + 1.46, 0.39, 0.28, 0.21, 0.104)
  }
  const lights = s === 'timber' || s === 'sage' ? 4 : s === 'terracotta' ? 3 : green || s === 'sand' || s === 'stone' ? 2 : 0
  pairDrive(w, paving, turquoise ? paint : red ? 0xe0d1c4 : green ? 0xdbd9cf : h.enamel, lights,
    s === 'peach' || s === 'cream' || s === 'slate' || turquoise ? 0xa75548 : 0xb7ac9e, lights === 3 ? 3 : 2)
  if (s === 'sand') {
    for (const lift of [0.01, 0.29, 0.61]) w.ledge(0xa99069, w.len / 2, eave - lift, w.len, 0.04, 0.069, 0.031)
    w.ledge(0xa79068, w.len / 2, y + 0.041, w.len, 0.069, 0.085, 0.032)
  }
  if (green) {
    r.ledge(ivory, r.len / 2, y + 0.38, 2.21, 0.097, 0.39, 0.167)
    shrub(w, 3.34, 1.17, 0.83)
  }
  if (s === 'brass') w.ledge(0xaa8863, garage, ground + 0.2, h.span - 0.13, 0.31, 0.05, 0.139)
  if (red || s === 'tile') tileEdge(l, peak - 0.079)
  if (s === 'cream' || s === 'peach' || s === 'coral') quoins(main, y, paint)
  if (gambrel || s === 'stone')
    for (let j = 0; j < 5; j++) l.ledge(iron, l.len / 2, eave + 0.39 + j * 0.067, 0.28, 0.04, 0.08, 0.26)
  if (green) {
    for (const d of [0, l.len])
      b.rod(ivory, l.pt(d, eave, 0.25), l.pt(l.len / 2, peak, 0.25), 0.086)
    for (const sign of [1, -1]) for (let j = 0; j < 9; j++) {
      const curve = (t: number) => l.pt(l.len / 2 + sign * (1 - Math.cos(t)) * 1.12, eave + Math.sin(t) * 0.84, 0.25)
      b.rod(ivory, curve(j * 0.15), curve((j + 1) * 0.15), 0.089)
    }
    l.ledge(ivory, l.len / 2, eave, l.len, 0.13, 0.34, 0.131)
    for (const u of [door - 0.91, door + 0.91]) for (let i = 0; i < 4; i++)
      w.ledge(ivory, u, ground + 0.36 + i * 0.53, 0.28, 0.49, 0.19, 0.084)
    r.ledge(paint, r.len / 2, y + 0.57, 2.06, 0.44, 0.29, 0.159)
  }
  if (s === 'terracotta' || s === 'peach') roundel(main, main.len / 2, eave + 0.47, 0.127, 8, 0.29)
  for (const face of [l, r]) {
    const left = face === l
    const width = left ? red || turquoise || s === 'sand' || gambrel ? 2.54 : s === 'coral' ? 1.63 : 2.18
      : s === 'sage' ? 1.18 : 1.92
    const divisions = left && (turquoise || red || s === 'brass' || s === 'slate') ? 4 : left && width > 2 ? 3 : 2
    const sill = y + (left ? 0.52 : green ? 0.9 : 0.69)
    const frame = s === 'olive' || s === 'coral' ? 0x958777 : trim
    windowPane(face, face.len / 2, sill, width, left ? 1.84 : 1.56, divisions, 0.067, frame)
    if (left && (gambrel || red || s === 'peach' || s === 'sage' || green))
      face.ledge(frame, face.len / 2, sill + 0.47, width, 0.069, 0.061, 0.134)
    if (turquoise) for (const lift of [0.43, 0.86, 1.29])
      face.ledge(trim, face.len / 2, sill + lift, width, 0.061, 0.063, 0.136)
  }
  if (s === 'cream' || red || turquoise || s === 'terracotta' || gambrel) {
    for (let i = 0; i < 10; i++) {
      const dx = (j: number) => door - 0.78 * Math.cos(j * Math.PI / 10)
      const dy = (j: number) => ground + 2.12 + (red ? 0.56 : 0.32) * Math.sin(j * Math.PI / 10)
      b.rod(turquoise ? trim : paint, w.pt(dx(i), dy(i), 0.047), w.pt(dx(i + 1), dy(i + 1), 0.047), 0.12)
    }
  }
  if (turquoise) {
    balcony(r, 2.66, y + 0.47, paint, true)
    l.ledge(trim, l.len / 2, y, l.len, 0.15, 0.23, 0.046)
  }
  if (s === 'coral') {
    shrub(w, 0.59, 0.96, 1.11)
  }
  if (s === 'coral') l.ledge(trim, l.len / 2, y + 0.48, 1.88, 0.083, 0.24, 0.136)
  if (s === 'slate') r.ledge(ivory, r.len / 2, y + 0.47, 2.09, 0.097, 0.31, 0.146)
  if (project && !siding && !green && s !== 'cream' && s !== 'coral')
    for (const x of [0.48, main.len - 0.48]) main.ledge(turquoise ? trim : paint, x, y - 0.16, 0.39, 0.34, 0.47, -0.16)
  if (s === 'brass' || s === 'slate' || s === 'tile') {
    for (const u of [0.62, door + 1.28]) shrub(w, u, 1.07, s === 'tile' ? 1.54 : 0.75)
  }
  if (s === 'olive') for (const u of [0.49, w.len - 0.56]) shrub(w, u, 0.94, 4.73)
  if (s === 'timber' || s === 'coral' || s === 'pediment') shrub(w, 3.73, 1.32, 0.91)
}

export function ulloa44East(b: Batch, lot: Building, near: boolean) {
  const h = homes.get(lot.id)
  if (!h || h.count !== lot.p.length || h.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  if (h.style === 'ulloa') ulloa(b, lot, parts, h, near)
  else if (h.style === 'yellow' || h.style === 'vicente') duplex(b, lot, parts, h, near)
  else row(b, lot, parts, h, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
