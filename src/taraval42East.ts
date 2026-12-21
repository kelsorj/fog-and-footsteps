import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { driveway } from './forestView'
import { pairedRooms, pairDrive, pairEntry, shutters, yardFence, type PairHouse } from './avenuePair'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0149050', { anchor: -8793.12, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0xf3f2ed,
    paint: 0xf2f0eb, roof: 'hip', eave: 35.43, peak: 36.88, door: 2.31, garage: 5.53, cut: 6.15, reach: 4.91,
    enamel: 0x9a9392, span: 2.53, width: 1.27, recess: 2.48 }],
  ['0136755', { anchor: -8795.18, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xfff9e8,
    paint: 0xd5bca3, roof: 'flat', eave: 35.43, peak: 36.04, door: 2.08, garage: 5.49, cut: 4.14, reach: 4.77,
    enamel: 0xe9e1d4, span: 2.54, width: 1.49, recess: .36 }],
  ['0128799', { anchor: -8795.99, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xece7df,
    paint: 0xd2bc9f, roof: 'hip', eave: 35.75, peak: 36.62, door: 1.97, garage: 5.39, cut: 4.37, reach: 4.69,
    enamel: 0xf5eee7, span: 2.48, width: 1.46, recess: .42 }],
  ['0149349', { anchor: -8784.44, count: 6, edge: 1, end: 4, outline: 'plain', project: 'right', trim: 0xf8f7ec,
    paint: 0xbcbec3, roof: 'hip', eave: 36.1, peak: 37.43, door: 2.76, garage: 5.71, cut: 6.48, reach: 5.73,
    enamel: 0x28292a, span: 2.52, width: 1.27, recess: 2.32 }],
  ['0053042', { anchor: -8794.98, count: 10, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0xfbf7ed,
    paint: 0xeccfca, roof: 'flat', eave: 36.32, peak: 36.73, door: .88, garage: 5.49, cut: 6.6, reach: 5.83,
    enamel: 0xf2e9e1, span: 2.62, width: 1.28, recess: 2.38 }],
  ['0109507', { anchor: -8795.75, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0xf5f4eb,
    paint: 0x938374, roof: 'gable', eave: 36.1, peak: 37.27, door: 0.92, garage: 5.27, cut: 5.86, reach: 6,
    enamel: 0x363435, span: 2.47, width: 1.28, recess: 2.47 }],
  ['0150222', { anchor: -8796.53, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0xf9efe0,
    paint: 0x509fbf, roof: 'flat', eave: 36.3, peak: 37.17, door: 2.85, garage: 5.7, cut: 6.45, reach: 5.9,
    enamel: 0x5398b4, span: 2.49, width: 1.26, recess: 2.4 }],
  ['0109459', { anchor: -8799.47, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf3f2ed,
    paint: 0xbda582, roof: 'slope', eave: 36.66, peak: 38.21, door: 1.99, garage: 5.42, cut: 4.37, reach: 5.11,
    enamel: 0xf4eee1, span: 2.43, width: 1.47, recess: .49 }],
  ['0152146', { anchor: -8799.52, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0x504f48,
    paint: 0xe2dfcf, roof: 'flat', eave: 36.81, peak: 37.6, door: 3.93, garage: 1.58, cut: 1.41, reach: 5.7,
    enamel: 0xe7e3db, span: 2.49, width: 1.34, recess: 0 }],
  ['0151897', { anchor: -8790.73, count: 6, edge: 2, end: 5, outline: 'plain', project: 'left', trim: 0xf3f2ee,
    paint: 0xa7ad99, roof: 'slope', eave: 36.94, peak: 37.81, door: 3.98, garage: 1.65, cut: 1.51, reach: 5.73,
    enamel: 0xb8b4aa, span: 2.47, width: 1.34, recess: 0 }],
  ['0152923', { anchor: -8801.21, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0x312c32,
    paint: 0x728b7c, roof: 'flat', eave: 37.08, peak: 37.56, door: 3.91, garage: 1.6, cut: 1.37, reach: 5.64,
    enamel: 0x2e3731, span: 2.48, width: 1.34, recess: 0 }],
  ['0151581', { anchor: -8801.93, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xfffcf6,
    paint: 0xe6d9d6, roof: 'flat', eave: 37.11, peak: 37.6, door: 4.01, garage: 1.59, cut: 1.36, reach: 5.66,
    enamel: 0xf6f4ef, span: 2.47, width: 1.34, recess: 0 }],
  ['0152102', { anchor: -8802.6, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf4f1e6,
    paint: 0xac8e74, roof: 'slope', eave: 37.32, peak: 38.05, door: 3.98, garage: 1.6, cut: 1.33, reach: 5.74,
    enamel: 0xa18a77, span: 2.47, width: 1.34, recess: 0 }],
  ['0151346', { anchor: -8803.5, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf8f6e8,
    paint: 0xdedaca, roof: 'flat', eave: 37.62, peak: 38.17, door: 3.91, garage: 1.57, cut: 1.34, reach: 5.72,
    enamel: 0xe6dfce, span: 2.45, width: 1.34, recess: 0 }],
  ['0126126', { anchor: -8805.05, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf5f2eb,
    paint: 0xd5b6a7, roof: 'slope', eave: 37.83, peak: 39.14, door: 2.31, garage: 5.86, cut: 5.05, reach: 4.7,
    enamel: 0xa8a7a3, span: 2.45, width: 1.29, recess: .32 }],
  ['0133446', { anchor: -8805.88, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf7f5ee,
    paint: 0xbebdac, roof: 'gable', eave: 38.12, peak: 40.15, door: 1.75, garage: 5.08, cut: 3.63, reach: 5,
    enamel: 0xfaf7ef, span: 2.49, width: 1.43, recess: .34 }],
  ['0153155', { anchor: -8805.74, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf8f7f3,
    paint: 0xa29a8b, roof: 'flat', eave: 37.96, peak: 38.38, door: 4.03, garage: 1.66, cut: 1.41, reach: 5.72,
    enamel: 0xe4dfd4, span: 2.49, width: 1.34, recess: 0 }],
  ['0151859', { anchor: -8806.78, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf0eee8,
    paint: 0xb69d7c, roof: 'slope', eave: 38.06, peak: 38.86, door: 4.02, garage: 1.64, cut: 1.33, reach: 5.47,
    enamel: 0xefece5, span: 2.48, width: 1.34, recess: 0 }],
  ['0082317', { anchor: -8807.33, count: 8, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xfbf9f1,
    paint: 0x922536, roof: 'flat', eave: 38.41, peak: 38.93, door: 3.94, garage: 1.66, cut: 1.34, reach: 5.65,
    enamel: 0xf6f4ec, span: 2.46, width: 1.34, recess: 0 }],
  ['0138004', { anchor: -8809.55, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf3f1e6,
    paint: 0xd1d3ba, roof: 'gable', eave: 38.57, peak: 39.82, door: 2.04, garage: 5.71, cut: 4.95, reach: 4.04,
    enamel: 0x636b66, span: 2.53, width: 1.99, recess: .47 }],
  ['0135194', { anchor: -8810.41, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf1ece3,
    paint: 0xdbb476, roof: 'hip', eave: 38.59, peak: 39.43, door: 1.98, garage: 5.51, cut: 5.49, reach: 3.96,
    enamel: 0xeae3db, span: 2.58, width: 1.97, recess: .46 }],
  ['0134886', { anchor: -8811.22, count: 10, edge: 0, outline: 'plain', project: 'left', trim: 0xf4f3ed,
    paint: 0x8cd5d8, roof: 'hip', eave: 38.49, peak: 39.34, door: 1.97, garage: 5.46, cut: 4.88, reach: 4.12,
    enamel: 0xf1ede5, span: 2.44, width: 1.84, recess: .31 }],
  ['0135958', { anchor: -8812.19, count: 10, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xfff7ec,
    paint: 0xeadeda, roof: 'hip', eave: 38.61, peak: 39.63, door: 6.53, garage: 2.11, cut: 1.55, reach: 4.07,
    enamel: 0xefe4d9, span: 2.63, width: 1.32, recess: 0 }],
  ['0130803', { anchor: -8781.76, count: 4, edge: 2, end: 3, outline: 'plain', project: 'right', trim: 0xfaf8f0,
    paint: 0xc9c3b4, roof: 'flat', eave: 35.58, peak: 35.96, door: 5.96, garage: 5.61, cut: 4.81, reach: 4.19,
    enamel: 0xefece0, span: 2.48, width: 1.52, recess: 0 }],
])

export const taraval42EastSite = (id: string) => homes.has(id)

const vine = '0149050', beige = '0136755', wheat = '0128799', gray = '0149349', pink = '0053042'
const stone = '0109507', blue = '0150222', shuttersHouse = '0109459'
const cream = '0152146', sage = '0151897', green = '0152923', pearl = '0151581', tan = '0152102'
const white = '0151346', peach = '0126126', olive = '0133446', ash = '0153155', ochre = '0151859'
const red = '0082317', mint = '0138004', gold = '0135194', aqua = '0134886', ulloa = '0135958', taraval = '0130803'
const straight = new Map([[vine, 32.65], [gray, 33.15], [pink, 33.27], [stone, 33.34], [blue, 33.46]])
const turns = new Map([[cream, 33.82], [sage, 33.97], [green, 34.16], [pearl, 34.33], [tan, 34.55],
  [white, 34.71], [ash, 35.07], [ochre, 35.23], [red, 35.45]])

function masonry(w: Wall, top: number, rows: number) {
  const colors = [0x887b70, 0x9d9385, 0x877e72, 0xaba094, 0x766d65]
  for (let j = 0; j < rows; j++) {
    const count = j % 2 ? 7 : 6
    for (let k = 0; k < count; k++) w.ledge(colors[(j * 7 + k * 3 + k * j) % colors.length],
      (k + 0.5) * w.len / count, top - (j + 0.5) * 0.226, w.len / count - 0.015, 0.21, 0.03, 0.021)
  }
}

// The lower steps point out to the sidewalk. At the right-hand landing
// the walk turns ninety degrees and climbs back across the house.
function stairTurn(w: Wall, h: PairHouse, id: string, parts: Part[], y: number, near: boolean, access?: Access) {
  const { paint, door, eave, trim } = h
  const right = w.len - 0.77, lower = y - 1.13
  const bottom = w.b.at(...point(w, right, 3.92))
  const color = id === ash ? 0x863d34 : id === ochre ? 0x778492 : 0x998d81
  const depth = 1.84, radius = 0.67, run = right - door - radius * 2
  for (const [x, level] of [[door, y], [right, lower]]) {
    block(w, parts, x, radius * 2, depth, depth, bottom - 0.6, level, paint)
    if (access) access.colliders.push(access.walker.box(...w.pt(x, level - 0.1, depth / 2), radius * 2, 0.2, depth, w.yaw))
  }
  const cross = new Wall(w.b, ...point(w, door + radius, depth), ...point(w, door + radius, 0))
  portalSteps(cross, y, run, near, access, [], color, lower)
  portalSteps(panel(w, right - radius, right + radius, depth), lower, 2.49, near, access, [radius * 2], color)
  // Close the underside without putting a second wall through the turn.
  block(w, parts, (door + right) / 2, run, depth, depth, bottom - 0.6, lower - 0.06, paint)
  const main = projection(w, parts, 2.28, 4.56, y + 0.04, eave, paint)
  roomRoof(main, parts, h, h.roof, 0x4c4742, h.peak, 3.11)
  const other = panel(w, 4.56, w.len, 0)
  const contrast = id === red ? 0xc5bda9 : paint
  roomRoof(other, parts, { ...h, paint: contrast }, h.roof, 0x4c4742, Math.max(eave + 0.1, h.peak - 0.26), 3.11)
  if (id === sage) block(w, parts, 2.96, 0.79, 0.66, 0.79, y, h.peak + 0.18, paint)
  if (id === cream || id === sage || id === tan || id === ochre || id === ash)
    block(w, parts, door, 1.43, 1.58, 1.58, eave - 0.25, eave - 0.09, paint)
  if (!near) return
  if (id === ash) {
    masonry(main, eave, 13)
    masonry(other, eave, 16)
    masonry(panel(w, 0, 3.2, 0), y, 13)
  }
  if (id === red) other.face('flat', contrast, 0, y - 0.14, other.len, eave - y + 0.14, 0.019)
  const barred = id === pearl || id === tan
  const border = id === cream || id === tan || id === ochre ? iron : trim
  const sill = y + 0.68
  windowPane(main, 1.72, sill, 2.17, 1.59, 2, 0.068, border)
  windowPane(other, other.len / 2, sill - 0.13, 2.11, 1.59, 2, 0.071, border)
  if (id === green || id === ash || id === red || id === white)
    for (const wall of [main, other]) wall.ledge(border, wall === main ? 1.72 : wall.len / 2, sill + 0.32, 2.14, 0.07, 0.055, 0.142)
  w.face('flat', id === white ? ivory : 0x392d2b, door - 0.53, y, 1.06, 2.22, 0.62)
  if ([cream, green, white, red].includes(id)) windowPane(main, door, y + 0.79, 0.87, 1.34, 1, 0.106, border)
  for (const sign of [-1, 1]) main.ledge(trim, door + sign * 0.54, y + 1.12, 0.07, 2.3, 0.18, 0.088)
  if (id === pearl || id === tan || id === red) {
    for (const x of [0.85, 2.56]) for (let k = 0; k < 5; k++)
      main.ledge(trim, x + 0.012, y - 0.056 - 0.068 * k, 0.16, 0.073, 0.62 - k * 0.068, -0.19)
  }
  const foot = right + radius
  for (let i = 0; i < 26; i++) {
    const x = door - radius + (i + 0.5) * (foot - door + radius) / 26
    const level = y - Math.min(1, Math.max(0, (x - door - radius) / run)) * (y - lower)
    w.ledge(paint, x, (bottom + level) / 2 + 0.29, 0.18, level - bottom + 1.17, 0.13, depth)
    if (barred) w.ledge(iron, x, (eave + level + 0.84) / 2, 0.029, eave - level - 0.84, 0.029, depth)
  }
  if (barred) w.ledge(iron, (door - radius + foot) / 2, eave - 0.05, foot - door + radius, 0.07, 0.08, depth)
  driveway(w, right, right, h.reach, 0xb4aea4, 1.42)
}

function straightStair(w: Wall, h: PairHouse, id: string, parts: Part[], y: number, near: boolean, access?: Access) {
  const { eave, trim, garage, door, paint, width, recess = 0 } = h
  const room = panel(w, door + width / 2 + 0.06, w.len, 0)
  const face = projection(room, parts, room.len / 2, room.len, y + 0.04, eave, paint)
  const roof = id === vine ? 0x3f4046 : id === stone ? 0x51473e : 0x6a625d
  if (id === stone) {
    roomRoof(panel(face, 0, 1.75, 0), parts, h, 'flat', roof, eave + 0.21)
    roomRoof(panel(face, 1.75, face.len, 0), parts, h, 'gable', roof, h.peak, 4.4)
  } else roomRoof(face, parts, h, h.roof, roof, h.peak, 4.4)
  const landing = panel(w, 0, w.len, -recess)
  avenueSteps(landing, h, y, 3.94, recess, near, access, -1, id === vine || id === gray ? 0x9d3832 : 0xa9a19a)
  if (!near) return
  if (id === stone) {
    masonry(face, eave, 13)
    masonry(room, y, 13)
    masonry(panel(w, 0, 0.21, 0), eave, 26)
  }
  const x = garage - door - width / 2 - 0.06
  const span = id === vine ? 1.52 : 2.32
  const frame = id === stone || id === gray ? iron : trim
  windowPane(face, x, y + 0.49, span, 1.93, id === pink || id === blue ? 3 : 2, 0.064, frame)
  if (id === vine) for (const s of [-1, 1]) windowPane(face, x + s * 1.13, y + 0.49, 0.48, 1.93, 1, 0.058, ivory)
  if (id === gray || id === stone) balcony(panel(face, x - 1.32, x + 1.32, 0), 2.68, y + 0.41, iron, id === stone)
  if (id === pink || id === stone) {
    for (let j = 1; j < 5; j++) face.ledge(trim, x, y + 0.49 + 0.386 * j, span, 0.043, 0.042, 0.16)
    windowPane(face, 1, y + 1.04, id === stone ? 1.13 : 0.99, 1.29, 2, 0.07, trim)
    const u = door + width / 2 + 1.03, base = w.b.at(...point(w, u, 0))
    w.face('flat', trim, u - 0.46, base, 0.92, 2.26, 0.11)
    if (id === stone) windowPane(w, u, base + 1.23, 0.74, 0.85, 2, 0.145, ivory)
  }
  if (id !== pink && id !== stone) windowPane(w, (door - 0.69) / 2, y + 0.68, 1.26, 1.7, 2, 0.061, trim)
  if (id === blue || id === gray) face.ledge(trim, x, y + 0.91, span, 0.055, 0.043, 0.154)
  if (id === vine || id === gray) {
    for (let j = 0; j < 14; j++) {
      const v = (j + 0.5) * 3.94 / 14, base = w.b.at(...point(landing, door, 5.04))
      const height = (y - base) * (1 - v / 3.94) + 0.96
      landing.ledge(paint, door + width / 2, base + height / 2 - 0.08, 0.11, height, 0.286, 1.1 + v)
    }
    shrub(w, 3.7, 1.04, id === vine ? 2.52 : 1.45)
    if (id === vine) {
      shrub(w, 7.31, 0.77, 2.78)
      for (let j = 0; j < 18; j++) w.b.solid('crown', [0x6d2135, 0x32462b, 0x583e32][j % 3],
        ...w.pt(3.66 + j * 0.221, y + 0.24 * Math.sin(j * 2.61), 0.79), 0.66, 0.88, 0.78)
    } else for (let j = 1; j <= 3; j++) shrub(w, 3.38, 1.31 + j, 0.68)
  }
  if (id === pink) {
    driveway(w, door, door, h.reach, 0x92433b, 1.53)
    for (const s of [-1, 1]) driveway(w, 4.31 + s * 0.91, 4.31 + s * 0.91, h.reach, 0x94342c, 0.11)
  }
}

// The corner shop windows, stair grille and service door face Taraval.
// The wall on 42nd is a separate return with its own balcony and drive.
function taravalCorner(w: Wall, lot: Building, h: PairHouse, parts: Part[], near: boolean) {
  const side = new Wall(w.b, ...lot.p[1], ...lot.p[2])
  const y = h.eave - 5.67
  block(side, parts, 6.29, 3.68, 0.013, 1.13, y + 2.48, h.eave, h.paint)
  block(side, parts, 5.01, 1.11, 0.01, 1.07, y - 0.49, y + 0.87, h.paint)
  if (!near) return
  for (const wall of [panel(side, 0, 5.56, 0), panel(side, 8.13, side.len, 0), w]) for (let j = 0; j < 3; j++)
    wall.ledge(0x853c33, wall.len / 2, y + 0.066 + j * 0.112, wall.len, 0.1, 0.046, 0.038)
  for (const x of [1.43, 11.51]) {
    gate(side, x, 1.03, 0xafa79e, true)
    driveway(side, x, x, 1.28, 0xb6ada1, 1.07)
  }
  const inset = panel(side, 0, side.len, -1.09)
  gate(inset, 6.86, 2.51, iron, true)
  driveway(inset, 6.86, 6.86, 2.29, 0x9e483d, 1.68)
  windowPane(side, 3.01, y + 1.3, 1.42, 0.78, 1, 0.062, ivory)
  windowPane(side, 9.51, y + 0.59, 2.1, 1.78, 1, 0.065, ivory)
  for (const x of [8.94, 11.61]) windowPane(side, x, y + 3.53, 1.56, 1.6, 2, 0.071, ivory)
  for (let j = 0; j < 4; j++) side.ledge(ivory, 9.24, y + 3.54 + j * 0.53, 8.14, 0.071, 0.082, 0.064)
  windowPane(w, 1.91, y + 0.66, 1.38, 1.67, 1, 0.065, ivory)
  windowPane(w, 3.61, y + 1.22, 0.61, 1.02, 1, 0.065, ivory)
}

function upperPair(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { trim, eave } = h
  const y = eave - 2.25
  const narrow = id === taraval || id === beige || id === wheat || id === mint || id === peach
  if (id === aqua) {
    for (const wall of [w, l]) for (let j = 0; j < (wall === l ? 14 : 28); j++)
      wall.ledge(0x619ca4, wall.len / 2, eave - 0.09 - j * 0.208, wall.len, 0.029, 0.039, 0.029)
  }
  const a = id === ulloa ? 2.06 : narrow ? 1.58 : 1.86
  const b = id === taraval || id === wheat || id === beige ? 2.47 : id === ulloa ? 0.69 : 1.96
  windowPane(l, l.len / 2, y, a, id === mint || id === aqua || id === gold || id === ulloa ? 1.98 : 1.66, 2, 0.068, trim)
  windowPane(r, r.len / 2, id === ulloa ? y + 0.62 : y, b, id === ulloa ? 0.96 : 1.71, b > 2 ? 3 : 2, 0.068, trim)
  if (id === shuttersHouse) shutters(l, y - 0.11, a, ivory, true)
  if (id === beige || id === taraval || id === wheat || id === peach) {
    balcony(r, b + 0.27, y - 0.09, id === beige ? ivory : id === peach ? 0x72523e : iron, id === peach)
    r.ledge(trim, r.len / 2, y + 1.32, b, 0.06, 0.055, 0.151)
    if (id === beige) r.ledge(ivory, r.len / 2, y + 1.88, b + 0.43, 0.17, 0.42, 0.19)
    if (id === peach) for (const s of [-1, 1])
      r.ledge(0x7a5842, r.len / 2 + s * 1.12, y + 1.11, 0.064, 2.38, 0.065, 0.54)
  }
  if (id === ulloa) balcony(l, 2.83, y - 0.11, iron, true)
  if (id === mint || id === gold || id === aqua) l.ledge(trim, l.len / 2, y + 0.51, a, 0.061, 0.052, 0.151)
  if (id === mint) for (let j = 0; j < 4; j++)
    l.ledge(0x646859, l.len / 2, eave + 0.17 + j * 0.11, 0.37, 0.069, 0.12, 0.08)
}

export function taraval42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const stair = straight.get(id), turn = turns.get(id)
  let w: Wall
  if (stair || turn) {
    w = streetShell(b, lot, parts, h)
    if (stair) straightStair(w, h, id, parts, stair, near, access)
    if (turn) stairTurn(w, h, id, parts, turn, near, access)
  } else {
    const tile = id === gold || id === olive ? 0x71463a : id === mint || id === shuttersHouse ? 0x403e42 : 0x776e62
    let footprint = lot, front = h
    if (id === taraval) {
      // The opening is in the long side wall. Preserve the garage edge
      // when adding the four vertices around the recessed gate.
      const side = new Wall(b, ...p[1], ...p[2])
      footprint = { ...lot, p: [p[0], p[1], point(side, 4.45, 0), point(side, 4.45, -1.09),
        point(side, 8.13, -1.09), point(side, 8.13, 0), p[2], p[3]] }
      front = { ...h, edge: 6, end: 7 }
    }
    const rooms = pairedRooms(b, footprint, parts, front, tile, h.paint, h.roof === 'hip' ? 'hip' : 'slope')
    w = rooms.w
    if ([olive, peach, shuttersHouse].includes(id)) {
      const top = h.peak + (id === olive ? 0.16 : 0.57)
      const u = id === peach ? 4.83 : w.len / 2
      block(w, parts, u, 0.66, 0.05, 0.79, h.eave - 0.04, top, h.paint)
      if (near) w.ledge(iron, u, top, 0.72, 0.1, 0.86, -0.34)
    }
    if (id === taraval) taravalCorner(w, lot, h, parts, near)
    if (near) {
      upperPair(w, rooms.l, rooms.r, h, id)
      if (id !== taraval) {
        const round = [mint, gold, olive, shuttersHouse, peach].includes(id)
        const base = pairEntry(w, h, round ? 'round' : 'cross', id === wheat ? 0xb7675b : 0xc0b7a8)
        if (id === peach) windowPane(w, 1.03, base + 0.76, 0.65, 1.32, 1, 0.09, iron)
        if (id === gold || id === mint) {
          const stripe = id === gold ? 0x9c725d : 0x849184
          for (const [a, c] of [[0, h.door - 1.06], [h.door + 1.06, h.garage - 1.34], [h.garage + 1.34, w.len]])
            w.ledge(stripe, (a + c) / 2, base + 0.76, c - a, 0.17, 0.08, 0.052)
        }
      }
      if (id === aqua || id === shuttersHouse) shrub(w, 3.74, 0.81, 1.53)
      if (id === ulloa) {
        for (const v of [1.29, 2.31, 3.46]) shrub(w, 4.62, v, 1.86)
        for (let j = 0; j < 4; j++) b.solid('crown', 0x324131, ...w.pt(5.03, h.eave - 4.08 + 1.12 * j, 0.88),
          2.21 - j * 0.41, 2.36, 1.97 - j * 0.31)
      }
    }
  }
  if (id === vine) {
    const base = b.at(...point(w, 0.16, 4.48))
    block(w, parts, 0.16, 0.17, 4.48, 4.49, base - 0.31, base + 1.12, 0x997c5f, 0xbaa689)
    if (near) for (let j = 0; j < 3; j++)
      w.ledge(0x82684d, 0.16, base + 0.21 + 0.28 * j, 0.18, 0.021, 4.5, 2.24)
  }
  if (id === ochre) for (const u of [0.15, w.len - 0.11]) yardFence(w, parts, u, h.reach - 0.15, near, ivory, 0.88)
  if (near) {
    const lights = [aqua, cream, blue, ash, ochre, gold, ulloa, peach, taraval, beige, wheat, vine].includes(id) ? 0 : 3
    const fill = id === vine ? 0x726763 : id === aqua ? h.paint : id === mint ? 0xcac5b4 : id === red ? 0xeee5de : id === taraval ||
      id === wheat || id === beige || id === shuttersHouse ? 0xbcb1a0 : id === gray ? 0x8c8988 : h.enamel
    const y = pairDrive(w, h, fill, lights)
    if (id === blue) for (const s of [-1, 1]) windowPane(w, h.garage + s * 0.58, y + 1.47, 0.67, 0.42, 1, 0.139, h.enamel)
    if (id === green || id === tan || id === white || id === ochre) shrub(w, 3.98, 2.17, id === tan ? 2.63 : 1.12)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
