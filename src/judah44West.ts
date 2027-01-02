import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bow, iron, ivory, panel, point, railing, roundel, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { block, gate, projection } from './surveyDetails'
import { avenueSteps, roomRoof, streetShell } from './rowHouse'
import { gallery, meshFence, pairedRooms, pairDrive, pairEntry, sideDoor, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'lattice' | 'cedar' | 'mint' | 'red' | 'tan' | 'peach' | 'sea' | 'clay' | 'gold' |
    'stucco' | 'port' | 'silver' | 'cocoa' | 'gallery' | 'granite' | 'walnut' |
    'forest' | 'turn' | 'green' | 'loggia' | 'picket' | 'shop'
}

const homes = new Map<string, Home>([
  ['0108536', { anchor: -8794.92, count: 4, edge: 0, outline: 'plain', style: 'lattice', trim: 0xfffcf5,
    paint: 0xeee5d6, roof: 'gable', eave: 28.81, peak: 30.64, door: 5.96, garage: 2.19, cut: 3.9, reach: 8.27,
    enamel: 0xedeae3, span: 2.57, width: 1.34, recess: 0.42 }],
  ['0121223', { anchor: -8795.58, count: 6, edge: 0, outline: 'plain', style: 'cedar', trim: 0xe6decd,
    paint: 0xd8c7a9, roof: 'slope', eave: 28.89, peak: 30.6, door: 1.86, garage: 5.49, cut: 6.4, reach: 8.24,
    enamel: 0x9c896c, span: 2.49, width: 1.34, recess: 0.32 }],
  ['0121334', { anchor: -8810.03, count: 6, edge: 2, end: 5, outline: 'plain', style: 'mint', trim: 0xf4f2ec,
    paint: 0x8f998e, roof: 'hip', eave: 29.12, peak: 30.91, door: 5.71, garage: 2.18, cut: 3.2, reach: 8.15,
    enamel: 0xe3e5df, span: 2.33, width: 1.34, recess: 0.45 }],
  ['0060116', { anchor: -8802.36, count: 10, edge: 0, end: 3, outline: 'plain', style: 'red', trim: 0x412c27,
    paint: 0xc04d33, roof: 'flat', eave: 29.33, peak: 29.97, door: 6.33, garage: 2.08, cut: 2.2, reach: 13.4,
    enamel: 0xdbd3c7, span: 2.49, width: 1.34, recess: 0.54 }],
  ['0114773', { anchor: -8798.69, count: 8, edge: 0, end: 3, outline: 'plain', style: 'tan', trim: 0x953b2b,
    paint: 0xd7bda5, roof: 'flat', eave: 29.39, peak: 30.18, door: 1.09, garage: 5.43, cut: 5.7, reach: 13.2,
    enamel: 0x8f4734, span: 2.58, width: 1.34, recess: 0.63 }],
  ['0059315', { anchor: -8801.37, count: 6, edge: 0, outline: 'plain', style: 'peach', trim: 0xfff6e7,
    paint: 0xc99478, roof: 'slope', eave: 28.98, peak: 30.29, door: 2.46, garage: 5.61, cut: 3.4, reach: 10.9,
    enamel: 0xe7decf, span: 2.58, width: 1.34, recess: 1.2 }],
  ['0119446', { anchor: -8802.61, count: 4, edge: 0, outline: 'plain', style: 'sea', trim: 0xeef0ef,
    paint: 0x648e83, roof: 'gable', eave: 29.1, peak: 30.76, door: 5.62, garage: 2.35, cut: 2.4, reach: 11.3,
    enamel: 0xe8efe4, span: 2.7, width: 1.34, recess: 0.49 }],
  ['0076144', { anchor: -8803.43, count: 7, edge: 0, end: 2, outline: 'plain', style: 'clay', trim: 0x9d503f,
    paint: 0xe7decf, roof: 'flat', eave: 28.96, peak: 29.3, door: 7.04, garage: 3.7, cut: 3.8, reach: 11.31,
    enamel: 0x8f4f39, span: 2.62, width: 1.34, recess: 2.64 }],
  ['0104122', { anchor: -8819.31, count: 8, edge: 2, end: 5, outline: 'plain', style: 'gold', trim: 0xe6cfac,
    paint: 0xd5bc98, roof: 'flat', eave: 31.27, peak: 31.65, door: 0.98, garage: 4.63, cut: 5.9, reach: 11.13,
    enamel: 0xa78e75, span: 4.36, width: 1.34, recess: 0.68 }],
  ['0100291', { anchor: -8801.5, count: 8, edge: 0, end: 3, outline: 'plain', style: 'stucco', trim: 0xf9f8ef,
    paint: 0xede6d1, roof: 'flat', eave: 31.19, peak: 31.63, door: 1.13, garage: 5.06, cut: 5.67, reach: 11.3,
    enamel: 0xf1f2eb, span: 2.67, width: 1.34, recess: 0.52 }],
  ['0091922', { anchor: -8803.3, count: 12, edge: 0, end: 7, outline: 'plain', style: 'port', trim: 0x9d482f,
    paint: 0xc8c69a, roof: 'flat', eave: 28.9, peak: 29.7, door: 1.55, garage: 5.17, cut: 5.1, reach: 11.1,
    enamel: 0x625043, span: 2.7, width: 1.34, recess: 1.03 }],
  ['0110019', { anchor: -8810.42, count: 13, edge: 1, end: 6, outline: 'plain', style: 'silver', trim: 0xfafafa,
    paint: 0xd9dcdf, roof: 'flat', eave: 29.21, peak: 29.63, door: 0.93, garage: 4.26, cut: 3.8, reach: 11.9,
    enamel: 0x505355, span: 2.76, width: 1.34, recess: 3.27 }],
  ['0059754', { anchor: -8807.64, count: 8, edge: 0, outline: 'plain', style: 'cocoa', trim: 0xe8ded5,
    paint: 0xaf8372, roof: 'hip', eave: 29.39, peak: 30.95, door: 5.6, garage: 2.12, cut: 1.83, reach: 11.7,
    enamel: 0x8a6956, span: 2.53, width: 1.34, recess: 0.47 }],
  ['0094812', { anchor: -8808.33, count: 4, edge: 0, outline: 'plain', style: 'gallery', trim: 0xeae9e4,
    paint: 0x8f9397, roof: 'slope', eave: 29.49, peak: 30.5, door: 5.98, garage: 2.84, cut: 3.2, reach: 11.6,
    enamel: 0x6e6f72, span: 3.7, width: 1.34, recess: 0.62 }],
  ['0021285', { anchor: -8816.11, count: 10, edge: 8, outline: 'plain', style: 'granite', trim: 0xf6f3e9,
    paint: 0x97836c, roof: 'flat', eave: 29.73, peak: 30.33, door: 9.21, garage: 1.47, cut: 2.1, reach: 11.1,
    enamel: 0x8e7f6c, span: 2.31, width: 1.34, recess: 0.87 }],
  ['0026476', { anchor: -8830.73, count: 14, edge: 6, end: 13, outline: 'plain', style: 'walnut', trim: 0xfbf9ef,
    paint: 0x533a31, roof: 'gable', eave: 29.54, peak: 30.69, door: 3.76, garage: 8.02, cut: 7.9, reach: 12.78,
    enamel: 0xe4dfdb, span: 2.71, width: 1.34, recess: 1.73 }],
  ['0105704', { anchor: -8814.07, count: 11, edge: 8, end: 0, outline: 'plain', style: 'forest', trim: 0xd7caac,
    paint: 0xc7c1a4, roof: 'hip', eave: 31.03, peak: 33.31, door: 5.11, garage: 0, cut: 0, reach: 12.11,
    enamel: 0xdfd7bd, span: 0, width: 1.34, recess: 0 }],
  ['0126447', { anchor: -8813.49, count: 6, edge: 3, end: 0, outline: 'plain', style: 'turn', trim: 0xfff7eb,
    paint: 0xd7c1a4, roof: 'hip', eave: 29.76, peak: 30.76, door: 3.52, garage: 5.98, cut: 6.39, reach: 12.32,
    enamel: 0xf1e5d5, span: 2.58, width: 1.34, recess: 0 }],
  ['0095879', { anchor: -8814.14, count: 12, edge: 0, end: 5, outline: 'plain', style: 'green', trim: 0x78a674,
    paint: 0x438148, roof: 'hip', eave: 32.31, peak: 33.03, door: 5.38, garage: 2.04, cut: 2.1, reach: 11.94,
    enamel: 0x75aa74, span: 2.52, width: 1.34, recess: 1.44 }],
  ['0096389', { anchor: -8814.05, count: 4, edge: 0, outline: 'plain', style: 'loggia', trim: 0xf4e0ca,
    paint: 0xe9d2b9, roof: 'gable', eave: 29.51, peak: 31.24, door: 2.08, garage: 5.76, cut: 5.65, reach: 11.42,
    enamel: 0xebbda9, span: 2.59, width: 1.34, recess: 0.57 }],
  ['0101486', { anchor: -8829.85, count: 4, edge: 2, outline: 'plain', style: 'picket', trim: 0xf8f5eb,
    paint: 0xa3af97, roof: 'hip', eave: 29.53, peak: 30.68, door: 2.37, garage: 5.71, cut: 6.26, reach: 11.7,
    enamel: 0x2e2b2e, span: 2.55, width: 1.34, recess: 0 }],
  ['0040666', { anchor: -8794.15, count: 8, edge: 0, outline: 'plain', style: 'shop', trim: 0xa18059,
    paint: 0xd9be91, roof: 'hip', eave: 28.59, peak: 29.98, door: 0, garage: 2.35, cut: 2.81, reach: 8.2,
    enamel: 0x805d40, span: 2.56, width: 1.34, recess: 0 }],
])

const clay = 0x994737, gray = 0x5f5b56

// The front edge of these surveys includes the projecting side stair,
// a window or a porch. Keep the rear walls while setting the first floor
// on the siding line so the drive and the stair meet the same facade.
const siding: Partial<Record<Home['style'], [Point | null, Point?]>> = {
  mint: [null, [-8795.48, 2173.27]],
  tan: [[-8803.03, 2195.64]],
  gold: [[-8803.91, 2225.65]],
  stucco: [[-8804.65, 2233.29]],
  port: [[-8805.26, 2240.87]],
  silver: [[-8807.08, 2248.79], [-8806.32, 2241.13]],
  walnut: [[-8812.16, 2285.94]],
}

function baseRing(lot: Building, h: Home) {
  const line = siding[h.style]
  if (!line) return lot
  const p = lot.p.slice()
  if (line[0]) p[h.edge] = line[0]
  if (line[1]) p[h.end!] = line[1]
  return { ...lot, p }
}

function courses(w: Wall, y: number, rows: number, color: number, step = 0.2) {
  for (let i = 1; i <= rows; i++) w.ledge(color, w.len / 2, y - i * step, w.len, 0.016, 0.033, 0.017)
}

function upper(w: Wall, eave: number, width: number, trim: number, count = 2, tall = false) {
  windowPane(w, w.len / 2, eave - (tall ? 2.64 : 2.35), width, tall ? 2.18 : 1.66, count, 0.063, trim)
}

function pair(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style, eave, trim, paint, garage } = h
  const mint = style === 'mint', sea = style === 'sea', loggia = style === 'loggia'
  const tile = style === 'lattice' || loggia ? clay : mint || style === 'picket' ? gray : style === 'cocoa' ? 0x998775 : 0x755c4f
  const project = mint || sea || style === 'cocoa' ? 'left' : 'right'
  const { w, l, r } = pairedRooms(b, lot, parts, { ...h, project }, tile, paint, 'slope', 0.21)
  if (sea) {
    const upperRoom = panel(w, 0.35, w.len - 0.17, -4.56)
    block(upperRoom, parts, upperRoom.len / 2, upperRoom.len, 0, 8.51, eave, h.peak + 1.35, paint)
    if (near) windowPane(upperRoom, 3.12, eave + 0.72, 3.21, 1.48, 3)
  }
  if (loggia) roomRoof(panel(l, 0, l.len, 0.94), parts, h, 'slope', clay, eave + 0.67, 3.78)
  if (!near) return w
  const floor = pairDrive(w, h, style === 'loggia' || mint ? 0x948e7e : h.enamel,
    mint || style === 'cedar' || style === 'picket' ? 0 : 2)
  if (style !== 'picket') pairEntry(w, h, style === 'lattice' || style === 'cedar' ? 'bars' : 'round')
  if (mint || sea || style === 'lattice') {
    const light = style === 'lattice'
    upper(l, eave, 2.5, trim, 3, true)
    upper(r, eave, light ? 1.55 : 1.37, trim, 2)
    railing(l, l.len / 2, eave - 2.67, 2.83, 0.35, light ? ivory : iron)
    railing(r, r.len / 2, eave - 2.52, 1.59, 0.21, iron)
    w.ledge(ivory, w.len / 2, eave - 2.92, w.len, 0.132, 0.28, 0.106)
    if (mint) {
      for (let j = 0; j <= 6; j++) {
        const x = l.len / 2 + 0.4 * (j - 3)
        for (let i = 0; i < 8; i++) {
          const ring = (k: number) => l.pt(x + 0.114 * Math.sin(k * Math.PI / 4),
            eave - 2.18 + 0.114 * Math.cos(k * Math.PI / 4), 0.37)
          w.b.rod(iron, ring(i), ring(i + 1), 0.022)
        }
      }
      w.ledge(0xece6d6, garage, floor + 2.19, h.span + 0.06, 0.137, 0.21, 0.13)
    }
    if (light) {
      for (const [x, width] of [[0.38, 0.76], [4.28, 1.52], [7.56, 0.8]])
        w.ledge(0x9c4537, x, floor + 0.34, width, 0.68, 0.083, 0.059)
      for (let j = 0; j < 15; j++)
        l.ledge(ivory, 0.41 + j * 0.213, eave - 2.78, 0.048, 0.098, 0.66, 0.31)
      tileEdge(l, eave)
    } else {
      for (const x of [h.door - 1.36, h.door + 1.36]) shrub(w, x, 0.73, 0.81)
      if (sea) roundel(l, l.len / 2, eave + 0.64, 0.18, 12, 0.17)
      for (let i = 0; i < 7; i++) l.ledge(paint, 0.15, eave - 0.21 - i * 0.39, 0.3, 0.35, 0.13, 0.1)
    }
  } else if (style === 'cedar') {
    upper(l, eave, 1.55, trim)
    upper(r, eave, 2.61, trim)
    courses(l, eave, 14, 0x937f68)
    courses(r, eave, 14, 0xb8a286)
    for (let j = 0; j < 20; j++) r.ledge(0x987f64, 0.12 + j * 0.18, eave - 1.36, 0.018, 2.83, 0.03, 0.02)
    courses(w, eave - 2.98, 22, 0x968269, 0.128)
  } else if (style === 'cocoa') {
    const grille = panel(w, 0, w.len, -h.recess!)
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 5; j++) {
        const x = h.door + (i - 1) * 0.41, y = floor + 0.25 + j * 0.412
        for (const sign of [-1, 1]) {
          grille.ledge(0xb4aaa1, x, y + sign * 0.129, 0.28, 0.026, 0.04, 0.184)
          grille.ledge(0xb4aaa1, x + sign * 0.14, y, 0.026, 0.26, 0.04, 0.184)
        }
      }
    }
    upper(l, eave, 2.22, 0x644a42)
    upper(r, eave, 1.56, trim)
    for (const sign of [-1, 1]) {
      const x = r.len / 2 + sign * 0.99
      r.ledge(trim, x, eave - 1.51, 0.43, 1.68, 0.11, 0.075)
      for (let j = 0; j < 9; j++) r.ledge(ivory, x, eave - 2.21 + j * 0.175, 0.38, 0.027, 0.046, 0.14)
    }
    shrub(w, 4.05, 1.86, 1.6)
  } else if (loggia) {
    const gateFace = panel(w, 0, w.len, 0.02)
    arch(gateFace, h.door, floor, 0.89, 1.62, 0.94, 0.08, 0x9c7355, iron)
    for (let j = -6; j <= 6; j++) {
      const height = 1.62 + 0.94 * Math.sqrt(1 - (j / 7) ** 2)
      gateFace.ledge(0x736154, h.door + j * 0.126, floor + height / 2, 0.027, height, 0.04, 0.16)
    }
    for (let i = 0; i < 7; i++) {
      const x = 0.49 + i * 0.49
      l.ledge(0xc89f88, x, eave - 2.23, 0.11, 0.95, 0.094, 0.89)
      l.ledge(0x87604d, x, eave - 2.22, 0.061, 0.16, 0.038, 0.95)
    }
    upper(l, eave, 1.91, trim, 2, true)
    upper(r, eave, 2.54, ivory, 3, true)
    railing(l, 1.97, eave - 2.77, 3.54, 0.85, 0xb28977)
    for (const u of [0.22, 3.72]) l.ledge(trim, u, eave - 1.38, 0.15, 2.85, 0.15, 0.75)
    tileEdge(panel(l, 0, l.len, 0.94), eave)
    for (const x of [0.53, 3.58]) shrub(w, x, 1.02, 1.16)
  } else {
    upper(l, eave, 1.55, trim)
    upper(r, eave, 2.09, trim, 3)
    for (let i = 0; i < 22; i++) {
      const q = (j: number) => r.pt(j * r.len / 22, eave + 0.74 * Math.sin(j * Math.PI / 22), 0.17)
      b.triangle('flat', paint, q(i), q(i + 1), r.pt(r.len / 2, eave - 0.09, 0.17))
      b.rod(iron, q(i), q(i + 1), 0.11)
    }
    w.ledge(iron, garage, floor + 1.19, 0.06, 2.22, 0.14, 0.11)
  }
  return w
}

// The lower flight starts beside the drive. A full-depth landing
// turns the path back along the wall to the raised doorway.
function switchback(w: Wall, parts: Part[], h: Home, y: number, near: boolean, access?: Access) {
  const mid = y - 1.18
  const foot = w.b.at(...point(w, 4.11, 2.33))
  const landing = (x: number, width: number, depth: number, top: number) => {
    block(w, parts, x, width, depth, depth, foot - 0.38, top, h.paint)
    if (access) access.colliders.push(access.walker.box(...w.pt(x, top - 0.1, depth / 2), width, 0.2, depth, w.yaw))
  }
  landing(0.85, 1.48, 3.09, mid)
  landing(h.door, 1.32, 1.57, y)
  const lower = new Wall(w.b, ...point(w, 1.59, 3.09), ...point(w, 1.59, 1.57))
  const upper = new Wall(w.b, ...point(w, 2.86, 0), ...point(w, 2.86, 1.57))
  portalSteps(lower, mid, 2.52, near, access, [], 0xbca691)
  portalSteps(upper, y, 1.27, near, access, [], 0xbca691, mid)
  w.ledge(h.paint, 2.225, (foot + mid) / 2, 1.27, mid - foot + 0.19, 1.56, 0.78)
  w.ledge(h.paint, 0.85, mid + 0.36, 1.48, 0.81, 0.15, 3.09)
  w.ledge(h.paint, 0.11, mid + 0.36, 0.15, 0.81, 3.09, 1.55)
  w.ledge(h.paint, h.door, y + 0.36, 1.32, 0.81, 0.15, 1.57)
  for (const [flight, side, top, base, run] of [[lower, 0, mid, foot, 2.52], [upper, upper.len, y, mid, 1.27]] as const) {
    const a = flight.pt(side, top + 0.76, 0), b = flight.pt(side, base + 0.76, run)
    const c = flight.pt(side, base - 0.12, run), d = flight.pt(side, base - 0.12, 0)
    for (const [u, v] of [[a, c], [c, a]]) {
      w.b.triangle('flat', h.paint, u, b, v)
      w.b.triangle('flat', h.paint, v, d, u)
    }
    w.b.rod(h.paint, a, b, 0.15)
  }
}

function stairs(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, paint, door, width, eave, recess = 0 } = h
  const y = eave - (style === 'gold' || style === 'stucco' || style === 'green' ? 6.09 : 3.04)
  const at = panel(w, 0, w.len, -recess)
  if (style === 'turn') {
    switchback(w, parts, h, y, near, access)
  } else {
    if (recess >= 2.5) block(w, parts, door, width + 0.29, 0, recess + 0.04, y + 2.46, eave, paint)
    const tread = style === 'tan' ? 0x905445 : style === 'gold' || style === 'green' ? 0x736865 : 0xbeb09e
    avenueSteps(at, h, y, 3.78, recess, near, access, door < w.len / 2 ? -1 : 1, tread)
  }
  if (!near) return
  if (style === 'green') {
    const foot = w.b.at(...point(at, door, 4.88)) - 0.08
    const count = Math.ceil((y - foot) / 0.178)
    for (let n = 1; n <= 4; n++) {
      const level = foot + (y - foot) * n / count
      const out = 4.88 - 3.78 * (n - 1) / count
      at.ledge(0x8d4134, door, level - 0.078, width, 0.16, 0.057, out + 0.01)
      at.ledge(0xa75449, door, level + 0.009, width, 0.021, 3.78 / count, out - 1.89 / count)
    }
    for (const side of [-1, 1]) {
      const x = door + side * 0.76
      at.ledge(paint, x, foot + 0.54, 0.27, 1.38, 0.29, 4.82)
      at.ledge(h.trim, x, foot + 1.27, 0.33, 0.09, 0.36, 4.82)
    }
  }
  if (style === 'red' || style === 'tan' || style === 'stucco') {
    for (const side of [-1, 1]) {
      const x = door + side * 0.69
      at.ledge(h.paint, x, y + 1.16, 0.18, 2.42, 0.16, 0.185)
      at.b.rod(h.paint, at.pt(x, y + 2.36, 0.21), at.pt(door, y + 2.7, 0.21), 0.17)
    }
  }
  const grille = ['red', 'silver', 'tan'].includes(style)
  if (grille) {
    arch(at, door, y, 0.55, 1.89, 0.44, 0.08, paint, iron)
    for (let j = -4; j <= 4; j++) at.ledge(0x756761, door + j * 0.112, y + 1.05, 0.019, 2.16, 0.041, 0.146)
  } else {
    at.ledge(style === 'green' ? paint : 0x805e4d, door, y + 1.06, 1, 2.12, 0.084, 0.106)
    at.ledge(ivory, door + 0.36, y + 1.07, 0.063, 0.16, 0.052, 0.168)
  }
}

function stairsAndBays(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, paint, trim, eave, peak, garage } = h
  const y = eave - 2.55
  if (style === 'clay' || style === 'silver') {
    const silver = style === 'silver'
    const faces = bow(w, parts, garage, silver ? 5.29 : 5.48, eave - 3.04, eave, paint, 5)
    if (!near) return
    if (!silver) sideDoor(w, 0.81, 0.87, ivory, h.reach)
    const apex = w.pt(garage, peak + 0.25, -0.42)
    for (const face of faces) {
      const u = face.len / 2
      windowPane(face, u, y, face.len - 0.154, 1.86, 1, 0.057, trim)
      if (silver) {
        roundel(face, u, eave - 0.36, 0.087, 8, 0.074)
        for (const s of [-1, 1]) {
          face.ledge(ivory, u + s * 0.131, eave - 0.36, 0.114, 0.115, 0.13, 0.101)
          face.ledge(ivory, u, eave - 0.36 + s * 0.131, 0.114, 0.115, 0.13, 0.101)
        }
      }
      else face.ledge(trim, u, eave - 0.31, 0.16, 0.22, 0.12, 0.083)
      w.b.triangle('flat', clay, face.pt(0, eave, 0.15), face.pt(face.len, eave, 0.15), apex)
      tileEdge(face, eave)
    }
    if (silver) {
      for (const x of [1.94, w.len - 0.22]) w.ledge(paint, x, peak, 0.32, 0.92, 0.76, -0.09)
    } else {
      for (const x of [2, 5.67]) shrub(w, x, 1.48, 1.36)
    }
  } else if (style === 'gold' || style === 'stucco') {
    const white = style === 'stucco'
    const up = projection(w, parts, w.len / 2, w.len - 0.21, eave - 2.99, eave, paint)
    const mid = projection(w, parts, garage - 0.22, 4.79, eave - 6.05, eave - 2.99, paint)
    if (!white) roomRoof(panel(up, 1.36, up.len - 1.36, 0.13), parts, h, 'gable', trim, peak + 0.48, 3.11)
    if (!near) return
    upper(mid, eave - 3.09, 3.57, white ? ivory : trim, 3)
    upper(up, eave, 3.21, white ? ivory : trim, 3)
    if (white) {
      sideDoor(w, 7.07, 0.91, ivory, h.reach)
      for (const x of [0.77, up.len - 0.77]) windowPane(up, x, y + 0.4, 0.42, 1.03, 1)
      for (let i = 0; i < 22; i++) {
        const q = (j: number) => up.pt(1.41 + (up.len - 2.82) * j / 22, peak + 0.71 * Math.sin(j * Math.PI / 22), 0.08)
        w.b.triangle('flat', paint, q(i), q(i + 1), up.pt(up.len / 2, eave, 0.08))
        w.b.rod(ivory, q(i), q(i + 1), 0.16)
      }
      arch(mid, mid.len / 2, eave - 3.86, 0.54, 0.04, 0.43, 0.07, trim, 0xc3b49d)
    } else {
      for (let j = 0; j < 31; j++) mid.ledge(trim, 0.07 + j * 0.154, eave - 4.48, 0.016, 2.96, 0.034, 0.027)
      shrub(w, 2.23, 1.26, 2.35)
    }
  } else if (style === 'red' || style === 'tan') {
    const red = style === 'red'
    const u = red ? 4.45 : 5.05, width = red ? 1.93 : 4.42
    const bay = projection(w, parts, u, width, eave - 3.19, eave, paint)
    if (red) roomRoof(bay, parts, h, 'hip', 0x683f31, peak + 0.53, 1.54)
    if (!near) return
    upper(bay, eave, red ? 0.82 : 2.86, trim, red ? 1 : 3)
    if (red) {
      windowPane(w, garage, y + 0.26, 2.08, 1.53, 2, 0.065, trim)
      for (const x of [0.4, w.len - 0.4]) w.ledge(paint, x, peak + 0.1, 0.81, 0.36, 0.4, -0.143)
    }
    w.ledge(red ? trim : clay, w.len / 2, eave, w.len + 0.17, 0.19, 0.92, 0.32)
    for (const x of red ? [3.62, 4.65] : [2.16, 3.27]) shrub(w, x, 2.41, 1.71)
  } else if (style === 'green') {
    for (const x of [1.44, w.len - 1.39]) {
      const upperBox = projection(w, parts, x, 2.49, eave - 2.74, eave, paint)
      if (near) {
        upper(upperBox, eave, 1.69, ivory)
        courses(upperBox, eave, 14, 0x255a35, 0.186)
      }
    }
    roomRoof(panel(w, -0.23, w.len + 0.23, 0.78), parts, h, 'hip', gray, peak + 0.34, 5.37)
    const box = projection(w, parts, garage, 3.34, eave - 5.98, eave - 3.57, paint)
    if (near) {
      windowPane(box, box.len / 2, eave - 5.44, 2.71, 1.49, 3, 0.052, ivory)
      courses(box, eave - 3.57, 11, 0x255a35)
      courses(w, eave, 23, 0x235a34, 0.13)
      w.ledge(trim, w.len / 2, eave, w.len + 0.31, 0.13, 0.81, 0.37)
    }
  } else if (style === 'turn') {
    const room = projection(w, parts, garage, 2.66, eave - 2.78, eave, paint)
    roomRoof(room, parts, h, 'hip', 0x765043, peak + 0.42, 2.96)
    if (near) {
      upper(room, eave, 1.94, trim)
      for (const x of [0.23, 2.43]) room.ledge(trim, x, eave - 1.36, 0.32, 1.83, 0.09, 0.09)
      windowPane(w, 4.27, y + 0.54, 0.41, 0.73, 1, 0.04, trim)
      windowPane(w, 1.49, y, 2.18, 1.61, 2)
    }
  } else if (style === 'walnut') {
    const gable = projection(w, parts, garage, 3.47, eave - 3.01, eave, paint)
    roomRoof(gable, parts, h, 'gable', gray, peak + 0.18, 3.68)
    if (!near) return
    for (const edge of [-0.14, gable.len + 0.14])
      w.b.rod(trim, gable.pt(edge, eave - 0.08, 0.12), gable.pt(gable.len / 2, peak + 0.21, 0.12), 0.17)
    for (const edge of [0.04, gable.len - 0.04])
      gable.ledge(trim, edge, eave - 1.5, 0.08, 3, 0.09, 0.07)
    upper(gable, eave, 2.61, trim, 3)
    for (const x of [1.72, 5.11]) windowPane(w, x, y, 2.19, 1.68, 2)
    for (const [x, span] of [[1.47, 2.94], [5.42, 2.78], [9.77, 0.89]])
      for (let row = 0; row < 12; row++) {
        const count = Math.ceil(span / 0.55) + row % 2
        const width = span / count
        for (let i = 0; i < count; i++)
          w.face('flat', (row + i) % 3 ? 0xe6e5df : 0xcecfcd, x - span / 2 + i * width, eave - 6.17 + row * 0.26, width - 0.014, 0.25, 0.116)
      }
    courses(w, eave, 16, 0x3a2926, 0.17)
  } else if (near) {
    for (let i = 0; i < 12; i++) {
      const x = 0.36 + i * 0.624
      for (const sign of [-1, 1])
        w.b.rod(ivory, w.pt(x - 0.28, y + 0.19 + sign * 0.36, 0.56),
          w.pt(x + 0.28, y + 0.19 - sign * 0.36, 0.56), 0.045)
    }
    for (const x of [1.29, 3.77, 6.25]) windowPane(w, x, y, 1.71, 1.88, 2)
    railing(w, 3.86, y - 0.18, 7.26, 0.51, ivory)
    for (const x of [0.49, 2.51, 4.84, 7.21]) shrub(w, x, 1.73, 1.09)
  }
}

function fence(w: Wall, parts: Part[], near: boolean, color: number) {
  const y = w.b.at(...point(w, w.len / 2, 0))
  block(w, parts, w.len / 2, w.len, 0.053, 0.11, y - 0.19, y + 0.79, color)
  if (!near) return
  for (let x = 0.09; x < w.len; x += 0.188)
    w.ledge(color, x, y + 0.47, 0.113, 1.11, 0.12, 0.037)
}

function corner(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { p } = lot
  const { paint, trim, eave, reach } = h
  const side = new Wall(w.b, ...p[1], ...p[2])
  if (h.style === 'shop') {
    const inset = new Wall(w.b, ...p[3], ...p[4])
    const far = new Wall(w.b, ...p[5], ...p[6])
    const left = panel(w, 0, 3.86, 0)
    const right = projection(w, parts, 5.72, 3.69, eave - 2.79, eave, paint)
    roomRoof(far, parts, h, 'slope', gray, h.peak, 3.7)
    if (!near) return
    const floor = pairDrive(w, h, 0xb8a385, 2)
    arch(w, h.garage, floor + 2.11, 1.37, 0.1, 0.28, 0.115, trim, 0x75533f)
    upper(left, eave, 1.91, trim, 2, true)
    upper(right, eave, 1.53, ivory)
    railing(left, 1.93, eave - 2.69, 2.08, 0.22, trim)
    for (const x of [0.16, 3.46, 7.35]) for (let j = 0; j < 7; j++)
      w.ledge(trim, x, eave - 0.23 - j * 0.39, 0.35, 0.35, 0.19, x === 0.16 ? 0.06 : 0.56)
    windowPane(w, 5.76, eave - 4.84, 1.38, 1.03, 2)
    windowPane(side, 2.63, eave - 2.29, 1.49, 1.42, 2)
    windowPane(side, 2.63, eave - 4.91, 1.26, 1.05, 2)
    gate(inset, inset.len / 2, 1.17, iron, true)
    roundel(side, 6.84, eave - 1.42, 0.45, 16, 0.11)
    for (const x of [2.05, 9.81]) windowPane(far, x, eave - 2.39, 1.63, 1.73, 2)
    windowPane(far, 8.65, eave - 5.35, 5.18, 2.23, 4, 0.076, trim)
    far.ledge(trim, 8.65, eave - 3.04, 5.34, 0.18, 0.39, 0.17)
  } else {
    fence(panel(w, -0.96, 4.01, reach), parts, near, 0x95362c)
    fence(panel(w, 7.28, 7.61, reach), parts, near, 0x95362c)
    const end = new Wall(w.b, ...point(w, -0.96, 0.15), ...point(w, -0.96, reach))
    fence(end, parts, near, 0x95362c)
    roomRoof(panel(side, 0, side.len - 4.93, 0.08), parts, h, 'slope', gray, h.peak, 4.46)
    if (!near) return
    gate(side, 6.14, 1.37, 0x654334, true)
    for (const x of [1.8, 7.42, 11.78, 14.1]) windowPane(side, x, eave - 2.42, 1.1, 1.71, 2)
    for (const x of [0.31, 1.47, 2.43, 3.32]) shrub(w, x, 3.22, 1.35)
  }
}

function modern(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, eave, paint, trim, door, garage, reach } = h
  if (style === 'forest') {
    // Only the upper shingle wall, hip and front garden are legible.
    const gateAt = panel(w, 0, w.len, reach)
    fence(gateAt, parts, near, iron)
    for (const [x, z, height] of [[3.26, 6.51, 7.12], [8.17, 4.46, 6.54]]) {
      const foot = w.b.at(...point(w, x, z))
      w.b.post(0x554333, ...w.pt(x, foot, z), height, 0.38)
      for (let i = 0; i < 6; i++)
        w.b.solid('crown', i % 2 ? 0x394832 : 0x4c5b32,
          ...w.pt(x + 1.26 * Math.cos(i), foot + height + i % 3, z + 1.29 * Math.sin(i)), 3.7, 4.1, 3.8)
    }
    if (near) {
      courses(w, eave, 26, 0x998e74, 0.23)
      for (const x of [1.32, 6.98, 9.22]) windowPane(w, x, eave - 2.46, 1.17, 1.76, 2, 0.053, trim)
      for (let i = 0; i < 11; i++) {
        if (i === 5) continue
        shrub(w, i * 0.91 + 0.62, reach - 1.1 - (i % 3) * 0.69, 1.51 + (i % 4) * 0.29)
      }
      railing(gateAt, door, w.b.at(...point(gateAt, door, 0)), 1.48, 0.1)
    }
    return
  }
  if (style === 'port') {
    const room = projection(w, parts, garage, 3.26, eave - 3.19, eave, trim)
    block(w, parts, 0.61, 1.14, 1.32, 1.47, eave - 6.7, eave + 0.28, 0x974832)
    if (!near) return
    upper(room, eave, 2.72, ivory, 2, true)
    for (const y of [eave - 1.21, eave - 2.48]) roundel(w, 2.93, y, 0.319, 16, 0.082)
    courses(w, eave, 24, 0x938d73, 0.224)
    courses(panel(w, 0.04, 1.18, 1.32), eave - 1.29, 21, 0x763a2b, 0.19)
    w.ledge(ivory, w.len / 2, eave, w.len, 0.22, 1.49, 0.71)
  } else if (style === 'granite') {
    const room = projection(w, parts, 5.97, 8.31, eave - 3.36, eave, paint)
    if (!near) return
    for (const [u, width] of [[2.23, 2.9], [4.21, 1.03], [6.22, 2.91]])
      windowPane(room, u, eave - 2.74, width, 1.94, width > 2 ? 3 : 2, 0.054, trim)
    room.ledge(trim, room.len / 2, eave, room.len + 0.42, 0.17, 0.51, 0.24)
    for (let j = 0; j < 25; j++) room.ledge(0x705d49, j * 0.34, eave - 1.61, 0.022, 3.24, 0.04, 0.021)
    for (const x of [0.1, 2.78, 5.35, 8.29, 10.08]) {
      for (let i = 0; i < 17; i++)
        w.ledge(i % 3 === 1 ? 0xa59680 : 0x726455, x, eave - 3.45 - i * 0.17, 0.182, 0.161, 0.16, 0.1)
    }
    for (let i = 0; i < 26; i++)
      w.face('flat', [0x827466, 0x62594e, 0x948679][i % 3], i * 0.32, eave - 3.78, 0.31, 0.42, 0.13)
    windowPane(w, 6.88, eave - 5.29, 2.26, 1.54, 2)
    pairDrive(w, { ...h, garage: 4.04, cut: 4.04 }, h.enamel, 0)
  } else if (near) {
    for (const x of [1.93, 5.73]) windowPane(w, x, eave - 2.63, 2.84, 2.21, 3)
    gallery(w, eave, iron)
  }
  if (near) {
    pairDrive(w, h, h.enamel, style === 'granite' ? 0 : 2)
    pairEntry(w, h, 'bars')
  }
}

export const judah44WestSite = (id: string) => homes.has(id)

export function judah44West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id)
  if (!site || lot.p.length !== site.count || lot.p[0][0] !== site.anchor) return
  const h = { ...site, reach: site.reach - 2.31 }
  const { style, paint, eave, door, width, reach } = h
  const parts: Part[] = []
  const base = baseRing(lot, h)
  if (['lattice', 'cedar', 'mint', 'sea', 'cocoa', 'loggia', 'picket'].includes(style)) {
    const w = pair(b, base, parts, h, near)
    if (style === 'picket') corner(w, lot, parts, h, near)
    if (style === 'loggia') meshFence(new Wall(b, ...point(w, w.len, 0.47), ...point(w, w.len, reach)), parts, near, iron)
  } else {
    const w = streetShell(b, base, parts, h)
    if (style !== 'green') roomRoof(w, parts, h, style === 'walnut' ? 'slope' : h.roof, style === 'turn' ? 0x78574b : gray)
    if (style === 'shop') corner(w, lot, parts, h, near)
    else if (['port', 'granite', 'gallery', 'forest'].includes(style)) {
      if (h.recess) block(w, parts, door, width + 0.18, 0, h.recess + 0.04, eave - 2.96, eave, paint)
      modern(w, parts, h, near)
    } else {
      stairs(w, parts, h, near, access)
      stairsAndBays(w, parts, h, near)
      if (near) pairDrive(w, h, ['green', 'turn', 'clay'].includes(style) ? 0xb29d83 : h.enamel,
        style === 'tan' || style === 'gold' || style === 'stucco' ? 0 : 2)
      if (style === 'turn' || style === 'walnut') yardFence(w, parts, w.len - 0.04, reach, near)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
