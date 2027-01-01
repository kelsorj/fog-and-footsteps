import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, hip, iron, ivory, panel, point, railing, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { saddle } from './escondido'
import { rowHouse, roomRoof, type Front } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { shutters } from './yorbaRow'

// Ulloa to Vicente, looking west across 41st. The first and last
// entrances face the avenue even though they belong to cross-street segments.
type House = Front & {
  anchor: number
  count: number
  roof: 'gable' | 'hip' | 'porch' | 'balcony' | 'rib' | 'half' | 'double'
  garage: number
  cut: number
  reach: number
  enamel: number
  shutter?: number
  trim?: number
}

const homes = new Map<string, House>([
  ['0078360', { anchor: -8746.8, count: 8, edge: 0, outline: 'left',
    paint: 0xdcd4bc, roof: 'rib', eave: 39.66, peak: 40.36, door: 2.02, garage: 5.91, cut: 5.97, reach: 8.97,
    enamel: 0xeee8d4, width: 1.4, recess: 0 }],
  ['0140552', { anchor: -8758.82, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xd4bf82, roof: 'hip', eave: 39.59, peak: 40.88, door: 2.08, garage: 5.85, cut: 5.98, reach: 8.78,
    enamel: 0xe7e2de, width: 1.62, recess: 0.91 }],
  ['0147302', { anchor: -8759.63, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0x9a9989, roof: 'rib', eave: 39.64, peak: 40.15, door: 1.93, garage: 5.41, cut: 4.6, reach: 8.72,
    enamel: 0x433a32, width: 1.56, recess: 0 }],
  ['0107694', { anchor: -8760.25, count: 8, edge: 6, outline: 'plain', project: 'left',
    paint: 0xb8aa95, roof: 'hip', eave: 39.61, peak: 40.87, door: 1.91, garage: 5.84, cut: 5.55, reach: 8.65,
    enamel: 0xf4efe3, width: 1.66, recess: 0 }],
  ['0131325', { anchor: -8763.51, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xbe8985, roof: 'porch', eave: 39.13, peak: 40.11, door: 1.89, garage: 5.69, cut: 6.3, reach: 9.73,
    enamel: 0xce9b97, width: 1.91, recess: 0 }],
  ['0136323', { anchor: -8764.27, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xe3c9b1, roof: 'hip', eave: 39.17, peak: 39.93, door: 1.97, garage: 5.7, cut: 4.92, reach: 10.25,
    enamel: 0xe5e2dd, width: 1.86, recess: 0 }],
  ['0043775', { anchor: -8766.9, count: 12, edge: 10, outline: 'plain', project: 'left', trim: 0x31554f,
    paint: 0xcccbb1, roof: 'half', eave: 39.49, peak: 40.62, door: 1.87, garage: 5.73, cut: 5.21, reach: 10.2,
    enamel: 0xd0d3b9, width: 1.56, recess: 0 }],
  ['0109083', { anchor: -8765.99, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x312f31,
    paint: 0xe2c9c7, roof: 'half', eave: 38.92, peak: 40.13, door: 5.78, garage: 1.95, cut: 2.98, reach: 10.1,
    enamel: 0x302f36, width: 2.04, recess: 1.21 }],
  ['0096522', { anchor: -8766.84, count: 8, edge: 6, outline: 'plain', project: 'right', shutter: 0xefeadf,
    paint: 0xc7c79c, roof: 'gable', eave: 38.19, peak: 39.45, door: 5.83, garage: 1.99, cut: 3.03, reach: 10.31,
    enamel: 0xe5e5df, width: 2.22, recess: 1.12 }],
  ['0071936', { anchor: -8772.12, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x525558,
    paint: 0xb7b5ad, roof: 'hip', eave: 37.51, peak: 38.49, door: 5.67, garage: 1.98, cut: 3.01, reach: 10.19,
    enamel: 0xa7aaa2, width: 1.97, recess: 0.84 }],
  ['0132838', { anchor: -8768.35, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xa38d7f, roof: 'hip', eave: 37, peak: 37.93, door: 5.79, garage: 1.85, cut: 3.38, reach: 10.24,
    enamel: 0xd2afa1, width: 1.78, recess: 1.04 }],
  ['0087434', { anchor: -8769.17, count: 8, edge: 6, outline: 'plain', project: 'right', shutter: 0xa4ae98,
    paint: 0xe5dcc9, roof: 'balcony', eave: 36.35, peak: 37.38, door: 5.88, garage: 1.79, cut: 2.47, reach: 10.29,
    enamel: 0xcec3a0, width: 1.71, recess: 0.67 }],
  ['0139268', { anchor: -8770.34, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0x94813a, roof: 'gable', eave: 35.68, peak: 36.93, door: 5.59, garage: 1.94, cut: 3.18, reach: 10.8,
    enamel: 0xa1884a, width: 1.6, recess: 0 }],
  ['0090774', { anchor: -8771.1, count: 10, edge: 8, outline: 'plain', project: 'right', shutter: 0x9e614f,
    paint: 0xc49872, roof: 'hip', eave: 35.06, peak: 35.98, door: 5.69, garage: 1.98, cut: 3.28, reach: 10.72,
    enamel: 0xa75841, width: 2.03, recess: 0 }],
  ['0128727', { anchor: -8771.93, count: 4, edge: 2, outline: 'plain', project: 'right', shutter: 0x485774,
    paint: 0x8892ad, roof: 'balcony', eave: 34.41, peak: 35.45, door: 5.89, garage: 1.91, cut: 2.18, reach: 10.3,
    enamel: 0x676f83, width: 1.94, recess: 0.89 }],
  ['0060179', { anchor: -8778.87, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0x87bbaa, roof: 'hip', eave: 33.81, peak: 34.64, door: 5.49, garage: 2.19, cut: 3.78, reach: 10.76,
    enamel: 0xaad2c1, width: 2.21, recess: 0 }],
  ['0099778', { anchor: -8773.35, count: 8, edge: 6, outline: 'plain', project: 'right',
    paint: 0xc9a17e, roof: 'gable', eave: 33.26, peak: 34.31, door: 5.6, garage: 1.97, cut: 3.13, reach: 10.72,
    enamel: 0xa87b57, width: 1.97, recess: 0 }],
  ['0129856', { anchor: -8774.18, count: 4, edge: 2, outline: 'plain', project: 'right', shutter: 0xefe9e0,
    paint: 0x5385a1, roof: 'hip', eave: 32.61, peak: 33.49, door: 5.94, garage: 1.93, cut: 3.28, reach: 10.66,
    enamel: 0x4a7896, width: 1.85, recess: 0 }],
  ['0048821', { anchor: -8782.36, count: 4, edge: 2, outline: 'plain',
    paint: 0xe1d9c4, roof: 'double', eave: 31.94, peak: 32.13, door: 0.87, garage: 3.06, cut: 4.5, reach: 10.14,
    enamel: 0xdbd9c6, width: 1.1, recess: 0.58 }],
  ['0042916', { anchor: -8783.11, count: 4, edge: 2, outline: 'plain', trim: 0x46596e,
    paint: 0xc7c5b6, roof: 'double', eave: 30.92, peak: 31.29, door: 0.86, garage: 3.08, cut: 4.74, reach: 10.16,
    enamel: 0xcacac5, width: 1.06, recess: 0.52 }],
  ['0060282', { anchor: -8780.04, count: 4, edge: 2, outline: 'plain', project: 'left', shutter: 0xe4dac9, trim: 0x393837,
    paint: 0xded5c2, roof: 'gable', eave: 30.57, peak: 31.75, door: 1.86, garage: 5.75, cut: 5.35, reach: 8.4,
    enamel: 0xded8cc, width: 2.08, recess: 1.19 }],
  ['0131048', { anchor: -8775.2, count: 4, edge: 2, outline: 'plain', project: 'left', shutter: 0xd0d1ba,
    paint: 0x647864, roof: 'porch', eave: 29.98, peak: 31.07, door: 1.88, garage: 5.73, cut: 5.77, reach: 7.92,
    enamel: 0x7b877e, width: 1.28, recess: 0 }],
  ['0123535', { anchor: -8776.04, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xbfaaa9, roof: 'porch', eave: 29.48, peak: 30.77, door: 1.99, garage: 5.84, cut: 6.48, reach: 7.96,
    enamel: 0xcfb6ad, width: 1.72, recess: 0 }],
  ['0133854', { anchor: -8776.87, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xddd3a3, roof: 'hip', eave: 28.68, peak: 29.74, door: 5.58, garage: 1.96, cut: 3.81, reach: 8.33,
    enamel: 0xd1caa5, width: 1.77, recess: 0 }],
])

export const vicenteWestSite = (id: string) => homes.has(id)

function roofline(w: Wall, left: Wall, right: Wall, parts: Part[], h: House, id: string) {
  const { eave, peak, paint, roof } = h
  const porch = roof === 'porch', balcony = roof === 'balcony'
  const tile = id === '0099778' ? 0x985132 : id === '0139268' || id === '0133854' || id === '0090774'
    ? 0x714834 : id === '0131325' || id === '0136323' || id === '0123535' ? 0x774c42 : 0x5e5b59
  if (roof === 'double') {
    block(w, parts, w.len / 2, w.len, 0.99, 2.55, eave - 0.11, peak, paint)
    w.ledge(id === '0042916' ? 0x5b7182 : paint, w.len / 2, peak - 0.08, w.len + 0.15, 0.16, 0.19, 1.02)
    return
  }
  for (const room of [left, right]) {
    const projects = h.project === 'right' ? room === right : room === left
    if (roof === 'rib') {
      roomRoof(room, parts, h, 'flat', tile, projects ? peak : peak - 0.32)
      if (projects) for (let j = -3; j <= 3; j++) {
        const top = peak + 0.16 - Math.abs(j) * 0.05
        const low = Math.abs(j) <= 1 ? eave - 0.47 : eave - 3.01
        room.ledge(paint, room.len / 2 + j * 0.319, (low + top) / 2, 0.18, top - low, 0.17, 0.08)
      }
    } else if (projects && (roof === 'gable' || id === '0123535')) {
      roomRoof(room, parts, h, 'gable', tile)
    } else if ((roof === 'half' && !projects) || (balcony && !projects) || (porch && id !== '0131048')) {
      saddle(room, parts, eave, peak - 0.21, 3.74, tile, paint, true)
    } else {
      hip(room, room.len, 4.2, eave, peak - eave - (projects ? 0 : 0.19), tile)
      parts.push(volume(room, room.len / 2, -1.44, 1.27, 1.37, eave, peak - (projects ? 0 : 0.19)))
    }
    const out = (porch || balcony) && !projects ? 0.95 : 0.16
    room.ledge(h.trim ?? paint, room.len / 2, eave - 0.05, room.len + 0.08, 0.115, out, out / 2)
  }
  const outer = id === '0060179' || id === '0132838' || id === '0136323'
  const x = outer ? 0.61 : left.len
  const top = peak + (id === '0060179' ? 1.06 : 0.53)
  const low = outer ? eave - 2.43 : eave - 0.12
  block(w, parts, x, outer ? 1.19 : 0.81, outer ? 0.32 : -0.62, 1.14, low, top, paint)
  w.ledge(paint, x, top, outer ? 1.24 : 0.99, 0.16, 1.22, outer ? -0.23 : -1.2)
  const flue = id === '0107694' ? 0.93 : 0.34
  w.b.post(iron, ...w.pt(x, top, outer ? -0.23 : -1.2), flue, 0.19)
  w.ledge(iron, x, top + flue, 0.36, 0.09, 0.31, outer ? -0.23 : -1.2)
}

function gallery(w: Wall, y: number, color: number, cross: boolean) {
  const length = w.len
  w.ledge(color, length / 2, y, length, 0.16, 0.88, 0.41)
  if (cross) {
    for (const h of [0.19, 0.95]) w.ledge(ivory, length / 2, y + h, length, 0.085, 0.079, 0.82)
    for (let j = 0; j < 4; j++) {
      const x = j * length / 3
      w.ledge(ivory, x, y + 0.55, 0.081, 0.96, 0.085, 0.82)
      if (j === 3) break
      for (const h of [0.19, 0.95])
        w.b.rod(ivory, w.pt(x, y + h, 0.82), w.pt(x + length / 3, y + 1.14 - h, 0.82), 0.084)
    }
  } else railing(w, length / 2, y + 0.066, length, 0.82, color)
}

function upstairs(left: Wall, right: Wall, h: House, id: string) {
  const { eave, paint, trim = ivory, shutter, roof } = h
  for (const room of [left, right]) {
    const l = room === left, x = room.len / 2
    const porch = roof === 'porch' && !l, balcony = roof === 'balcony' && l
    const projected = h.project === 'right' ? !l : l
    const wide = !projected && roof !== 'rib'
    const narrow = id === '0078360' || id === '0133854'
    const span = narrow ? 1.35 : wide ? 2.17 : 1.59
    if (porch || balcony) {
      const color = id === '0128727' ? iron : id === '0123535' ? 0xc6b4b7 : ivory
      gallery(room, eave - 2.98, color, id === '0131048' || id === '0131325')
      windowPane(room, x, eave - 2.89, 2.13, 2.38, 2, 0, color)
      if (id === '0131048' || id === '0123535')
        room.ledge(color, x - 0.86, eave - 1.49, 0.094, 2.96, 0.092, 0.8)
    } else if (shutter && (id === '0060282' ? !l : projected)) {
      shutters(room, x, eave - 2.45, 1.63, shutter, id === '0087434' || id === '0129856')
    } else {
      const u = id === '0060179' && l ? x + 0.46 : id === '0132838' && l ? x + 0.53 : narrow && !projected ? (l ? 1.07 : x + 0.84) : x
      const sill = eave - (wide ? 2.51 : 2.38)
      windowPane(room, u, sill, span, wide ? 1.94 : 1.72, wide && !narrow ? 3 : 2, 0, trim)
      if (wide && !narrow) room.ledge(trim, x, sill + 0.51, span, 0.067, 0.05, 0.093)
      if (id === '0043775' && !l) railing(room, x, sill, 2.17, 0.33, iron)
      if (id === '0060282' && l) railing(room, x, sill, span, 0.19, iron)
      if (id === '0078360' && !l) room.ledge(paint, u - 0.35, eave - 0.38, 2.44, 0.15, 0.69, 0.32)
    }
    if ((id === '0133854' && l) || (id === '0123535' && !l)) {
      for (let j = 1; j <= 15; j++) room.ledge(0xb4aa8c, x, eave - j * 0.19, room.len, 0.018, 0.024, 0.011)
    }
    if ((id === '0131048' && l) || (id === '0090774' && !l)) {
      for (let j = 0; j < 16; j++)
        room.ledge(paint, (j + 0.5) * room.len / 16, eave - 1.5, 0.028, 2.91, 0.035, 0.015)
    }
  }
}

// These two wider garage fronts both have an independent walk at the left edge.
function pairedGarages(w: Wall, h: House, near: boolean) {
  const { door, garage: x, eave, reach, cut, trim = 0xb4a685, enamel, recess = 0 } = h
  const deck = eave - 3
  w.ledge(h.paint, w.len / 2, deck, w.len, 0.19, 0.87, 0.43)
  if (!near) return
  const back = panel(w, 0, w.len, -recess)
  gate(back, door, 0.94, 0x56483c, true)
  driveway(back, door, door, reach + recess, 0xae9f92, 1.08)
  railing(w, w.len / 2, deck + 0.1, w.len, 0.84, trim)
  windowPane(w, 2.19, deck + 0.56, 2.33, 1.79, 3, 0, trim)
  windowPane(w, 5.59, deck + 0.11, 1.94, 2.28, 2, 0, trim)
  for (const g of [x, x + 2.92]) {
    const y = w.b.at(...point(w, g, 0))
    garage(w, g, y, 2.54, enamel, false)
    driveway(w, g, cut + g - x - 1.46, reach, 0xbaafa4, 2.87)
    for (const u of [g - 1.22, g, g + 1.22]) w.ledge(trim, u, y + 1.1, 0.095, 2.28, 0.064, 0.12)
    for (const v of h.trim ? [0, 0.54, 1.08, 1.62, 2.16] : [0, 0.65, 2.22])
      w.ledge(trim, g, y + v, 2.54, 0.12, 0.067, 0.12)
    if (h.trim) w.face('flat', iron, g - 1.2, y + 1.65, 2.41, 0.45, 0.095)
  }
  if (!h.trim) for (const u of [0.22, 1.59, x + 1.46, w.len - 0.13])
    for (let k = 0; k < 19; k++) w.ledge(k % 3 ? 0x994f3e : 0xb27056, u, deck - 0.18 * k, 0.29, 0.16, 0.13, 0.071)
}

export function stone(w: Wall, a: number, end: number, y: number, top: number, warm: boolean) {
  const tones = warm ? [0x877064, 0xb6927b, 0x9c8672, 0xc5ab99] : [0x9f9684, 0xbfb4a3, 0xb0a493, 0xd0c5b2]
  for (let k = 0; y + k * 0.19 < top; k++) {
    const n = Math.ceil((end - a) / 1.09) + k % 2
    const span = (end - a) / n
    for (let j = 0; j < n; j++)
      w.ledge(tones[(j + k * 3) % 4], a + (j + 0.5) * span, y + k * 0.19, span - 0.014, 0.174, 0.033, 0.012)
  }
}

function lower(w: Wall, h: House, id: string) {
  const { garage: g, cut, reach, enamel, door, recess = 0, width = 1.56, eave } = h
  const back = panel(w, 0, w.len, -recess)
  const y = w.b.at(...point(w, g, 0)), base = w.b.at(...point(w, door, -recess))
  const bronze = id === '0090774' || id === '0139268'
  const color = bronze ? 0x582e25 : iron
  const archway = id === '0129856' || id === '0147302' || id === '0099778'
  if (archway) arch(back, door, base - 0.15, width * 0.55, 1.77, 0.82, 0.058, h.paint, 0x302d30)
  if (recess || id === '0131048') {
    back.ledge(0x413632, door, base + 1.13, 1.13, 2.31, 0.091, 0.05)
    back.ledge(iron, door, base + 1.62, 0.76, 0.79, 0.058, 0.117)
    back.ledge(0xcaa567, door + 0.42, base + 0.92, 0.082, 0.14, 0.066, 0.13)
    if (id === '0128727') for (const s of [-1, 1]) for (let j = 0; j < 3; j++)
      w.ledge(h.paint, door + s * (0.94 - 0.11 * j), eave - 3.45 + j * 0.16, 0.22, 0.2, 0.64, -0.27)
  } else gate(back, door, width - 0.06, color, true)
  if (id === '0060282') {
    for (const dx of [-1.19, 1.19]) {
      for (const s of [-1, 1]) {
        w.b.rod(ivory, w.pt(door + dx + 0.26 * s, base + 0.34, 0.06),
          w.pt(door + dx - 0.26 * s, base + 2.34, 0.06), 0.05)
      }
    }
  }
  if (id === '0131048') windowPane(w, 0.61, base + 1.12, 0.58, 1.06, 1, 0, iron)
  driveway(back, door, door, reach + recess, id === '0043775' ? 0x729896 : 0xaa9b87, 1.21)
  driveway(w, g, cut, reach, 0xb9ae9d)
  const grid = ['0078360', '0131325', '0043775', '0071936', '0132838', '0087434', '0139268',
    '0128727', '0060179', '0129856', '0131048', '0133854'].includes(id)
  const lights = ['0140552', '0107694', '0136323', '0096522', '0060282'].includes(id)
  if (id === '0147302' || id === '0109083') {
    w.ledge(0x26242a, g, y + 1.07, 2.66, 2.59, 0.095, 0.055)
    w.ledge(ivory, g, y + 2.39, 2.79, 0.11, 0.16, 0.082)
  } else garage(w, g, y, 2.54, enamel, lights)
  if (lights && id === '0096522') {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x = g + (i * 0.25 + 0.22) * s
      w.face('flat', 0x33373e, x - 0.1, y + 1.61, 0.2, 0.55 - i * 0.042, 0.113)
    }
  }
  if (grid) {
    const frame = bronze ? color : id === '0132838' ? 0x865049 : h.trim ?? ivory
    for (let i = 0; i <= 5; i++) w.ledge(frame, g, y + 0.445 * i, 2.51, 0.085, 0.066, 0.12)
    if (id !== '0132838') w.ledge(frame, g, y + 1.13, 0.074, 2.26, 0.067, 0.12)
    if (['0078360', '0071936', '0087434', '0131048'].includes(id))
      w.face('flat', 0x353740, g - 1.19, y + 1.39, 2.38, 0.31, 0.091)
  }
  if (id === '0129856') w.ledge(0xe6dfd8, w.len / 2, (base + eave - 3.2) / 2, w.len, eave - base - 2.84, 0.025)
  if (id === '0043775' || id === '0131325' || id === '0136323' || id === '0140552') {
    for (const s of [-1, 1]) shrub(w, door + 1.32 * s, 1.14, id === '0140552' ? 2.61 : 1.37)
  }
  if (id === '0107694' || id === '0109083') {
    shrub(w, door - 1.29, 1.72, 2.23)
    shrub(w, door + 1.28, 2.24, 1.39)
  }
  if (id === '0087434' || id === '0129856' || id === '0060282') {
    const x = w.len / 2 - 0.18, high = id === '0060282'
    shrub(w, x, 1.69, high ? 2.49 : 1.81)
    if (high) for (let j = 0; j < 14; j++)
      w.b.solid('crown', 0xa83c5a, ...w.pt(x + 0.56 * Math.cos(j * 2.3), y + 1.4 + j * 0.1, 1.69 + 0.49 * Math.sin(j * 2.3)), 0.32, 0.31, 0.31)
  }
}

export function vicenteWest(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, parts: Part[] = [], site = homes.get(id)
  if (!site || site.count !== p.length || site.anchor !== p[0][0]) return
  // End the private paving at the sidewalk. Paired drives share a centerline
  // halfway between their two doors, which are 2.92 m apart.
  const reach = site.reach - 3.8
  const center = site.garage + (site.roof === 'double' ? 1.46 : 0)
  const h = { ...site, reach, cut: center + (site.cut - center) * reach / site.reach }
  const { wall, left, right } = rowHouse(b, lot, parts, h)
  roofline(wall, left, right, parts, h, id)
  // The third level on the pink house is behind the gabled street wall.
  if (id === '0123535') {
    block(wall, parts, 3.82, 6.79, -5.71, 6.17, h.eave, 32.67, 0xc8c2bf)
    if (near) windowPane(panel(wall, 0, wall.len, -5.71), 1.71, 30.28, 1.24, 1.81, 2)
  }
  if (h.roof === 'double') pairedGarages(wall, h, near)
  else if (near) {
    upstairs(left, right, h, id)
    lower(wall, h, id)
    if (id === '0107694' || id === '0132838') {
      const warm = id === '0132838'
      for (const room of [left, right]) stone(room, 0, room.len, h.eave - 2.92, h.eave - 0.1, warm)
      const half = (h.width ?? 1.56) / 2
      stone(wall, 0, h.door - half, lot.base - 0.39, h.eave - 3.07, warm)
      stone(wall, h.door + half, wall.len, lot.base - 0.39, h.eave - 3.07, warm)
    }
    if (['0043775', '0109083', '0071936', '0132838', '0087434', '0139268', '0090774'].includes(id)) {
      const walk = id === '0043775' ? 0x637947 : 0x8c814e
      // Keep the two paved strips clear of the narrow planting beds.
      for (const s of [-1, 1]) driveway(wall, h.door + s * 1.02, h.door + s * 1.02, h.reach - 0.23, walk, 0.76)
    }
    if (id === '0133854') {
      const side = new Wall(b, ...p[1], ...p[2])
      windowPane(side, side.len - 1.12, h.eave - 2.45, 1.39, 1.72, 2)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
