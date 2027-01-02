import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, iron, ivory, panel, point, railing, shell, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, gate, projection, sign } from './surveyDetails'
import { avenueSteps, roomRoof, streetShell } from './rowHouse'
import { pairDrive, pairEntry, quoins, shutters, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Front = PairHouse & {
  style: 'shingles' | 'white' | 'sand' | 'pine' | 'side' | 'brick' |
    'glass' | 'rail' | 'transom' | 'stone' | 'gray' | 'short'
}

const fronts = new Map<string, Front>([
  ['0007311', { anchor: -8799.08, count: 4, edge: 2, outline: 'plain', style: 'shingles', trim: 0xefe6d3,
    paint: 0xd7c6ae, roof: 'flat', eave: 29.72, peak: 30.13, door: 0.81, garage: 9.03, cut: 9.03, reach: 9.0,
    enamel: 0x855a40, span: 3.13, width: 1.34, recess: 0 }],
  ['0139675', { anchor: -8792.89, count: 4, edge: 2, outline: 'plain', style: 'white', trim: 0x574c42,
    paint: 0xeee9e2, roof: 'hip', eave: 29.61, peak: 30.58, door: 6.05, garage: 1.47, cut: 2.11, reach: 9.3,
    enamel: 0xe8ded1, span: 2.38, width: 1.34, recess: 0.41 }],
  ['0131438', { anchor: -8785.11, count: 5, edge: 3, outline: 'plain', style: 'sand', trim: 0x7b6250,
    paint: 0xd1b692, roof: 'slope', eave: 30.05, peak: 31.22, door: 6.15, garage: 1.49, cut: 2.91, reach: 9.2,
    enamel: 0xb4946a, span: 2.45, width: 1.34, recess: 0.49 }],
  ['0134092', { anchor: -8777.61, count: 4, edge: 2, outline: 'plain', style: 'pine', trim: 0xece4d1,
    paint: 0x6f8b65, roof: 'hip', eave: 30.21, peak: 31.31, door: 6.51, garage: 1.48, cut: 2.83, reach: 9.2,
    enamel: 0x738467, span: 2.48, width: 1.34, recess: 0.78 }],
  ['0019336', { anchor: -8768.75, count: 4, edge: 3, end: 0, outline: 'plain', style: 'side', trim: 0xf4f0e4,
    paint: 0xd4c4ae, roof: 'slope', eave: 27.64, peak: 28.97, door: 0, garage: 2.39, cut: 2.13, reach: 9.6,
    enamel: 0xeae2d1, span: 4.51, width: 1.34, recess: 0 }],
  ['0020786', { anchor: -8745.63, count: 14, edge: 5, end: 12, outline: 'plain', style: 'brick', trim: 0xe8d7cf,
    paint: 0xc58c6d, roof: 'flat', eave: 31.14, peak: 31.62, door: 0, garage: 0, cut: 0, reach: 8.54,
    enamel: 0xaf866b, span: 0, width: 1.34, recess: 0 }],
  ['0018134', { anchor: -8782.84, count: 10, edge: 8, outline: 'plain', style: 'glass', trim: 0x963735,
    paint: 0xb8a380, roof: 'slope', eave: 28.37, peak: 29.51, door: 0.94, garage: 0, cut: 0, reach: 8.72,
    enamel: 0x983939, span: 0, width: 1.34, recess: 0 }],
  ['0073029', { anchor: -8782.59, count: 4, edge: 1, outline: 'plain', style: 'rail', trim: 0xf3efe0,
    paint: 0xb5b3c5, roof: 'slope', eave: 30.31, peak: 30.8, door: 6.23, garage: 0, cut: 0, reach: 8.72,
    enamel: 0x3f3b38, span: 0, width: 1.34, recess: 0.38 }],
  ['0078640', { anchor: -8788.3, count: 8, edge: 0, outline: 'plain', style: 'transom', trim: 0x80443c,
    paint: 0xc3b6aa, roof: 'flat', eave: 30.28, peak: 30.66, door: 6.36, garage: 0, cut: 0, reach: 8.29,
    enamel: 0x7a715a, span: 0, width: 1.34, recess: 0.26 }],
  ['0076043', { anchor: -8802.06, count: 12, edge: 2, outline: 'plain', style: 'stone', trim: 0xe4dbd1,
    paint: 0x415f4d, roof: 'flat', eave: 29.86, peak: 30.33, door: 6.32, garage: 0, cut: 0, reach: 8.28,
    enamel: 0x454644, span: 0, width: 1.34, recess: 0.39 }],
  ['0078411', { anchor: -8815.97, count: 12, edge: 10, outline: 'plain', style: 'gray', trim: 0xf3ecdd,
    paint: 0xb4bba9, roof: 'flat', eave: 29.57, peak: 30.01, door: 6.32, garage: 0, cut: 0, reach: 8.18,
    enamel: 0x383330, span: 0, width: 1.34, recess: 0.53 }],
  ['0073498', { anchor: -8813.91, count: 10, edge: 0, end: 3, outline: 'plain', style: 'short', trim: 0xe3e0de,
    paint: 0xc1bfbd, roof: 'hip', eave: 26.39, peak: 27.28, door: 1.04, garage: 5.22, cut: 4.72, reach: 7.69,
    enamel: 0x492626, span: 2.87, width: 1.34, recess: 1.25 }],
])

const dark = 0x433e3a
const brick = 0x844435

function service(w: Wall, x: number, shade: number, glass = false) {
  const y = w.b.at(...point(w, x, 0))
  w.ledge(dark, x, y + 1.15, 1.08, 2.38, 0.069, 0.045)
  w.ledge(shade, x, y + 1.1, 0.96, 2.26, 0.071, 0.096)
  if (glass) windowPane(w, x, y + 0.39, 0.87, 1.77, 2, 0.14, shade)
  w.ledge(ivory, x + 0.31, y + 1.03, 0.061, 0.08, 0.064, 0.15)
}

function shingles(w: Wall, parts: Part[], h: Front, near: boolean) {
  const floor = 23.36
  roomRoof(w, parts, h, 'flat')
  const bays = [1.91, 6.78, 11.81, 16.78].map(x => projection(w, parts, x, 3.29, floor, h.peak, 0xb68c62))
  if (!near) return
  w.face('flat', brick, 0, 19.63, w.len, floor - 19.63, 0.02)
  for (const face of bays) {
    const cedar = [0xcfab7a, 0xb49061, 0xc59e6f, 0xd0ae81, 0xbd9665]
    for (let j = 0; j < 29; j++) {
      const base = floor + j * 0.23
      const besideGlass = (base + 0.23 > 24.02 && base < 25.83) || (base + 0.23 > 27.17 && base < 28.98)
      const count = besideGlass ? 2 : 10 + j % 2
      const width = besideGlass ? 0.255 : 3.29 / count
      for (let i = 0; i < count; i++) {
        const x = besideGlass ? i * (3.29 - width) : i * width
        face.face('flat', cedar[(i * 3 + j * 2 + i * j % 7) % cedar.length], x, base, width - 0.012, 0.21, 0.023)
      }
    }
    for (const y of [24.02, 27.17]) {
      windowPane(face, 1.645, y, 2.78, 1.81, 3, 0.05, h.trim)
      face.face('flat', 0xbcc3be, 0.345, y + 0.09, 2.6, 1.12, 0.093)
    }
  }
  for (const x of [5.49, 9.03, 12.56]) pairDrive(w, { ...h, garage: x, cut: x }, 0xcab499, 0)
  for (const x of [0.81, 17.59]) service(w, x, dark)
  for (const x of [2.62, 15.41]) windowPane(w, x, 20.91, 1.31, 2.07, 1, 0.049, 0x582e23)
  for (const x of [1.65, 3.74, 7.23, 10.83, 14.32, 16.65])
    w.ledge(h.paint, x, 21.7, 0.26, 3.36, 0.27, 0.14)
}

// Three adjoining pairs of flats. Each upper projection shelters the
// pedestrian entrance. The two garage doors below remain independent.
function flats(w: Wall, parts: Part[], h: Front, near: boolean) {
  const { paint, eave, peak, style } = h
  const white = style === 'white', green = style === 'pine'
  const room = projection(w, parts, w.len * 0.735, w.len * 0.52, eave - 5.92, eave, paint)
  const roof = panel(w, 0, w.len, 0.65)
  roomRoof(roof, parts, h, h.roof, green ? 0x4e544c : 0x756860, peak, 3.07)
  if (green) roomRoof(room, parts, h, 'hip', 0x50534d, peak + 0.16, 2.44)
  if (!near) return
  pairEntry(w, h, green ? 'bars' : 'round')
  for (const offset of [0, 2.79])
    pairDrive(w, { ...h, garage: h.garage + offset, cut: h.cut + offset }, green ? 0xe1dbcc : white ? ivory : 0xd6b998, green || white ? 3 : 0)
  for (const [i, face] of [panel(w, 0, w.len * 0.46, 0), room].entries()) {
    const x = face.len / 2, span = white && !i ? 2.32 : 1.88
    for (const y of [eave - 4.97, eave - 2.11]) {
      if (style === 'sand' && y < eave - 3) arch(face, x, y, span / 2, 1.74, 0.39, 0.045, 0xb19470, paint)
      windowPane(face, x, y, span, 1.62, 2, 0.114)
    }
    if (white && !i) railing(face, x, eave - 5.13, span + 0.46, 0.36)
    if (green && i) quoins(face, eave - 5.9, 0x60825c, 12)
  }
}

// The paired broad garage doors face Irving. The pedestrian opening
// is on the much longer 44th Avenue wall.
function westCorner(w: Wall, lot: Building, parts: Part[], h: Front, near: boolean) {
  const side = new Wall(w.b, ...lot.p[0], ...lot.p[1])
  roomRoof(w, parts, h, 'slope', dark, h.peak, 4.56)
  if (!near) return
  for (const x of [2.39, 7.33]) {
    pairDrive(w, { ...h, garage: x, cut: x }, 0xcab18a, 0)
    for (const dx of [-1.095, 1.095]) w.ledge(ivory, x + dx, 22.96, 0.084, 2.19, 0.05, 0.107)
    windowPane(w, x, 25.18, 2.29, 1.64, 2, 0.045)
    shutters(panel(w, x - 1.87, x + 1.87, 0), 25.18, 2.29, ivory, true)
  }
  windowPane(w, w.len / 2, 25.48, 1.01, 1.39, 1, 0.04)
  for (const x of [3.4, 7.84, 12.04, 17.02, 21.12])
    windowPane(side, x, 25.26, 1.73, 1.52, 2, 0.046)
  for (const x of [4.35, 11.07, 17.3]) windowPane(side, x, 22.68, 1.09, 1.24, 2, 0.04)
  service(side, 7.68, 0x74674f, true)
  driveway(side, 7.68, 7.68, 2.89, 0xb5ad9f, 1.23)
}

// The footprint follows the upper bay windows. Use unbroken wall lines
// under the overhangs, with the recessed brick story as a separate shell.
function eastCorner(b: Batch, lot: Building, parts: Part[], h: Front, near: boolean) {
  const p = lot.p, y = 25.12
  const side = new Wall(b, ...p[0], ...p[5]), face = new Wall(b, ...p[8], ...p[12])
  shell(b, parts, [p[0], p[5], p[8], p[12], p[13]], lot.base - 1, y, 0x723b31)
  shell(b, parts, p, y, h.peak, h.paint)
  if (!near) return
  pairDrive(side, { ...h, garage: 2.37, cut: 2.37, span: 3.79 }, 0x805746, 3)
  service(face, 5.63, dark, true)
  windowPane(face, 1.83, 23.09, 2.15, 1.23, 2, 0.046)
  for (const x of [8.86, 14.34, 17.21]) windowPane(side, x, 23.04, 1.18, 1.21, 2, 0.04)
  for (let j = 0; j < 12; j++) {
    const wall = new Wall(b, ...p[j], ...p[j + 1])
    wall.ledge(0x984d35, wall.len / 2, h.peak - 0.14, wall.len, 0.26, 0.24, 0.09)
    if (j === 4 || j === 0) {
      for (const x of [2.14, wall.len - 2.28])
        for (const level of [27.15, 30.18]) windowPane(wall, x, level, 0.76, 0.46, 1, 0.063)
    } else if (wall.len > 1.26) {
      const width = Math.min(wall.len - 0.34, 1.93)
      for (const bottom of [25.91, 28.94])
        windowPane(wall, wall.len / 2, bottom, width, 1.68, width > 1.4 ? 2 : 1, 0.062)
    }
  }
}

function glassShop(w: Wall, parts: Part[], h: Front, near: boolean, owned: MeshLambertMaterial[]) {
  const { paint, trim, eave } = h
  const cut = 5.21, bottom = 25.11
  const back = panel(w, cut, w.len, 0)
  block(w, parts, cut / 2, cut, 0.65, 0.69, 20.81, eave, paint)
  const shop = panel(w, 0, cut, 0.65)
  const room = projection(w, parts, (cut + w.len) / 2, w.len - cut, bottom, eave - 0.15, paint)
  roomRoof(shop, parts, h, 'slope', 0x8d543c, h.peak, 2.63)
  roomRoof(room, parts, { ...h, eave: eave - 0.15 }, 'slope', 0x8d543c, h.peak - 0.21, 2.64)
  // Stepped stucco chimney just behind the lower tile ridge.
  block(room, parts, 0.81, 1.04, -0.81, 0.76, eave, h.peak + 0.23, paint)
  block(room, parts, 0.64, 0.7, -0.81, 0.76, h.peak + 0.23, h.peak + 0.75, paint)
  if (!near) return
  for (const tile of [shop, room]) {
    const height = tile === shop ? eave : eave - 0.15
    for (let x = 0.04; x < tile.len; x += 0.21)
      w.b.rod(0xac7359, tile.pt(x, height + 0.055, 0.11), tile.pt(x, height + 1.17, -1.27), 0.087)
  }
  const y = w.b.at(...point(shop, h.door, 0))
  service(shop, h.door, trim, true)
  shop.ledge(trim, h.door, y + 0.037, 1.53, 0.11, 0.47, 0.23)
  windowPane(shop, 3.19, y + 0.38, 3.16, 2.02, 5, 0.061, trim)
  shop.ledge(trim, 3.19, y + 1.05, 3.14, 0.058, 0.058, 0.138)
  shop.ledge(dark, 1.59, 25.09, 2.55, 0.97, 0.088, 0.072)
  shop.ledge(0xf1ebe0, 1.59, 25.09, 2.45, 0.88, 0.076, 0.124)
  sign(shop, owned, 'Sunset Glass', '#282620', 1.59, 24.83, 2.26, 0.51, 0.18)
  for (const x of [1.55, 3.56]) windowPane(shop, x, 25.92, 1.36, 1.74, 3, 0.061, dark)
  for (const x of [0.49, 2.56, 4.62]) {
    shop.ledge(trim, x, 26.79, 0.61, 1.76, 0.12, 0.08)
    for (let j = 0; j < 14; j++) shop.ledge(0x702e2c, x, 26 + j * 0.12, 0.57, 0.035, 0.04, 0.15)
  }
  back.face('flat', brick, 0, 21.16, back.len, bottom - 21.16, 0.022)
  for (let j = 0; j < 22; j++) back.ledge(0x9e5c50, back.len / 2, 21.61 + j * 0.16,
    back.len, 0.014, 0.012, 0.036)
  windowPane(back, 1.22, 22.57, 1.06, 1.63, 1, 0.053, dark)
  service(back, 3.06, trim)
  for (let j = 0; j < 3; j++) windowPane(room, (j + 0.5) * room.len / 3, 26.18, 1.27, 1.87, 2, 0.04, dark)
  for (let j = 0; j <= 6; j++) room.ledge(paint, j * (room.len - 0.12) / 6 + 0.06, bottom - 0.08, 0.11, 0.16, 0.61, -0.24)
}

function south(w: Wall, parts: Part[], h: Front, near: boolean, access?: Access) {
  const { door, eave, trim, paint, style } = h
  const stone = style === 'stone', rail = style === 'rail'
  if (style === 'short') {
    roomRoof(panel(w, 0, 2.09, -0.27), parts, h, 'slope', 0x6a5046, h.peak - 0.21, 3.46)
    roomRoof(panel(w, 2.06, w.len, 0.66), parts, h, 'hip', 0x6a5046, h.peak, 2.74)
    const room = projection(w, parts, 5.09, 5.93, 23.39, eave, paint)
    avenueSteps(panel(w, 0, w.len, -1.25), h, 23.02, 3.49, 1.25, near, access, -1, 0xcab6a1)
    if (!near) return
    pairDrive(w, h, 0x503633, 0)
    for (const x of [3.17, 7.39]) windowPane(w, x, 21.58, 0.44, 0.92, 1, 0.04, dark)
    for (let j = 0; j < 6; j++) room.ledge(0xa6a5a1, 1.91, 23.93 + j * 0.34, 3.82, 0.04, 0.045, 0.024)
    windowPane(room, 4.81, 23.97, 2.14, 1.84, 2, 0.091, dark)
    return
  }
  const first = eave - 5.97
  block(w, parts, door, 1.59, 0.04, (h.recess ?? 0) + 0.11, first, eave, paint)
  if (rail) roomRoof(w, parts, h, 'slope', 0x884335, h.peak, 2.65)
  else roomRoof(w, parts, h, 'flat')
  const over = projection(w, parts, w.len * 0.252, w.len / 2, first, eave, paint)
  if (rail) roomRoof(over, parts, h, 'slope', 0x884335, h.peak + 0.38, 2.65)
  if (style === 'transom') {
    const faces = bay(w, [[4.1, -0.07], [4.1, 0.51], [6.49, 0.51], [7.31, -0.17]], first, eave, paint, parts)
    if (near) for (const wall of faces.slice(1)) for (const y of [first + 1.14, first + 4.04])
      windowPane(wall, wall.len / 2, y, wall.len - 0.23, 1.76, 2, 0.04, trim)
  }
  if (!near) return
  const base = w.b.at(...point(w, door, 0))
  pairEntry(w, h, rail || stone ? 'round' : 'bars')
  if (stone) {
    w.face('flat', 0x988574, 0, 20.11, 5.48, first - 20.11, 0.026)
    for (let j = 0; j < 9; j++) for (let k = 0; k < 9; k++) {
      const u = 0.28 + k * 0.58 + (j % 2) * 0.19
      w.ledge([0xb99d82, 0xd0b39a, 0xa08976][(j * 7 + k * 5) % 3], u, 20.56 + j * 0.37, 0.55, 0.34, 0.036, 0.048)
    }
  }
  for (const y of [first + 0.89, first + 3.89]) {
    windowPane(over, over.len / 2, y, 1.72, 1.69, 2, 0.048, trim)
    if (style !== 'transom') windowPane(w, w.len * 0.755, y, 1.97, 1.82, 2, 0.05, trim)
    if (rail) {
      over.ledge(trim, over.len / 2, y - 0.04, 1.92, 0.11, 0.26, 0.12)
      w.ledge(trim, w.len * 0.755, y - 0.14, 2.4, 0.12, 0.44, 0.21)
    }
    if (rail || (stone && y < first + 2)) railing(w, w.len * 0.755, y - 0.13, 2.25, 0.31, rail ? ivory : 0x8b684d)
  }
  if (style === 'gray') {
    w.face('flat', 0x554f49, 0.42, base, 4.71, 2.41, 0.05)
    gate(w, 2.77, 4.68, iron, true)
    driveway(w, 2.77, 2.77, h.reach, 0xb3a698, 4.84)
  } else for (const x of [1.38, 3.99]) {
    const high = style === 'transom'
    windowPane(w, x, base + (high ? 1.91 : 0.82), high ? 1.91 : 1.59, high ? 0.52 : 1.22, 2, 0.079, trim)
    if (high) w.ledge(iron, x, base + 0.16, 2.04, 0.41, 0.06, 0.061)
  }
}

export const irving44Site = (id: string) => fronts.has(id)

export function irving44(b: Batch, lot: Building, near: boolean, access?: Access, owned: MeshLambertMaterial[] = []) {
  const front = fronts.get(lot.id)
  if (!front || lot.p[0][0] !== front.anchor || lot.p.length !== front.count) return
  const h = { ...front, reach: front.reach - 2.32 }
  const parts: Part[] = []
  if (h.style === 'brick') eastCorner(b, lot, parts, h, near)
  else {
    const w = streetShell(b, lot, parts, h)
    const { style } = h
    if (style === 'glass') glassShop(w, parts, h, near, owned)
    else if (style === 'shingles') shingles(w, parts, h, near)
    else if (style === 'side') westCorner(w, lot, parts, h, near)
    else if (style === 'white' || style === 'sand' || style === 'pine') flats(w, parts, h, near)
    else south(w, parts, h, near, access)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
