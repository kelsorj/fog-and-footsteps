import { type Batch, type Building, Wall } from './geometry'
import { arch, archedLight, iron, ivory, panel, point, railing, shell, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { approach, entrance } from './escondido'
import { driveway } from './forestView'
import { block } from './surveyDetails'
import { balcony, roomRoof } from './rowHouse'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = {
  anchor: number
  count: number
  edge: number
  style: 'gray' | 'sand' | 'chalk' | 'shutters' | 'arch' | 'lemon' | 'slate' | 'white' | 'rust' | 'ochre'
    | 'plain' | 'cream' | 'coral' | 'masonry' | 'butter' | 'box' | 'mint' | 'juliet' | 'linen' | 'stone'
    | 'cocoa' | 'caramel' | 'vicente' | 'wawona'
  paint: number
  trim: number
  eave: number
  peak: number
  garage: number
  cut: number
  reach: number
  door: number
  setback: number
  width: number
  floor: number
}

// Each flight follows the avenue even when the short wall at its head is skewed.
// Setbacks are measured from the front edge to the centre of the landing.
const homes = new Map<string, Home>([
  ['0151772', { anchor: -9146.94, count: 6, edge: 0, style: 'gray', paint: 0x97968e, trim: 0xf1eee6,
    eave: 18.81, peak: 19.52, garage: 2.43, cut: 2.89, reach: 10.02, door: 6.206, setback: 1.39, width: 1.43, floor: 15.95 }],
  ['0152878', { anchor: -9147.79, count: 6, edge: 0, style: 'sand', paint: 0xd8cdb5, trim: 0x776e5b,
    eave: 18.78, peak: 19.38, garage: 2.54, cut: 3.10, reach: 10.1, door: 6.089, setback: 1.302, width: 1.43, floor: 15.92 }],
  ['0124233', { anchor: -9158.29, count: 10, edge: 6, style: 'chalk', paint: 0xe9e7df, trim: 0x6a6864,
    eave: 18.83, peak: 19.34, garage: 2.39, cut: 2.56, reach: 10.08, door: 5.952, setback: 1.402, width: 1.43, floor: 15.94 }],
  ['0085272', { anchor: -9149.41, count: 7, edge: 0, style: 'shutters', paint: 0xecd991, trim: 0x655959,
    eave: 18.54, peak: 18.96, garage: 3.36, cut: 5.05, reach: 9.58, door: 6.441, setback: 3.583, width: 1.21, floor: 15.55 }],
  ['0138705', { anchor: -9150.45, count: 4, edge: 0, style: 'arch', paint: 0xc9ae84, trim: 0x755848,
    eave: 17.99, peak: 18.96, garage: 2.82, cut: 3.18, reach: 10.32, door: 6.08, setback: 0, width: 1.43, floor: 15.17 }],
  ['0134075', { anchor: -9151.35, count: 4, edge: 0, style: 'lemon', paint: 0xe3c45c, trim: 0x584537,
    eave: 17.93, peak: 18.91, garage: 2.68, cut: 3.24, reach: 10.49, door: 6.02, setback: 0, width: 1.43, floor: 15.11 }],
  ['0043927', { anchor: -9152.02, count: 6, edge: 0, style: 'slate', paint: 0x646366, trim: 0x453d3a,
    eave: 17.86, peak: 18.83, garage: 2.57, cut: 3.06, reach: 10.46, door: 6.07, setback: 0, width: 1.43, floor: 15.04 }],
  ['0136793', { anchor: -9152.92, count: 4, edge: 0, style: 'white', paint: 0xf3f1ea, trim: 0x5f5f5c,
    eave: 17.66, peak: 18.98, garage: 2.61, cut: 3.90, reach: 10.48, door: 5.97, setback: 0, width: 1.43, floor: 14.95 }],
  ['0134552', { anchor: -9153.6, count: 4, edge: 0, style: 'rust', paint: 0x9b5446, trim: 0x58352d,
    eave: 17.68, peak: 18.66, garage: 2.77, cut: 3.71, reach: 10.49, door: 6.11, setback: 0, width: 1.43, floor: 14.92 }],
  ['0138207', { anchor: -9154.19, count: 6, edge: 0, style: 'ochre', paint: 0xd6b966, trim: 0x835337,
    eave: 17.58, peak: 18.57, garage: 2.74, cut: 3.22, reach: 10.23, door: 6.626, setback: 1.647, width: 1.43, floor: 14.91 }],
  ['0143463', { anchor: -9155.36, count: 6, edge: 0, style: 'plain', paint: 0xd6cbbb, trim: 0xe8e6df,
    eave: 17.68, peak: 18.32, garage: 2.64, cut: 2.74, reach: 10.63, door: 6.583, setback: 1.269, width: 1.43, floor: 14.88 }],
  ['0093660', { anchor: -9156.25, count: 14, edge: 2, style: 'cream', paint: 0xe8dbbb, trim: 0xa7573d,
    eave: 18.26, peak: 18.98, garage: 2.53, cut: 2.94, reach: 9.97, door: 6.097, setback: 2.914, width: 1.08, floor: 15.26 }],
  ['0097330', { anchor: -9159.21, count: 10, edge: 2, style: 'coral', paint: 0xd28175, trim: 0x4b6753,
    eave: 18.28, peak: 19.18, garage: 2.73, cut: 2.62, reach: 10.35, door: -0.698, setback: 2.557, width: 1.24, floor: 15.33 }],
  ['0094613', { anchor: -9157.8, count: 14, edge: 2, style: 'masonry', paint: 0xc4bcb0, trim: 0x755547,
    eave: 18.31, peak: 18.96, garage: 2.16, cut: 3.55, reach: 10.05, door: 5.903, setback: 2.832, width: 1.3, floor: 15.31 }],
  ['0087967', { anchor: -9160.82, count: 11, edge: 3, style: 'butter', paint: 0xecd892, trim: 0x9e5845,
    eave: 18.42, peak: 19.01, garage: 1.75, cut: 1.44, reach: 10.19, door: -1.347, setback: 2.881, width: 1.43, floor: 15.41 }],
  ['0092508', { anchor: -9159.21, count: 11, edge: 0, style: 'box', paint: 0xaf9e90, trim: 0x6e5d51,
    eave: 18.44, peak: 19.05, garage: 3.18, cut: 4.75, reach: 10.04, door: 6.707, setback: 3.252, width: 0.91, floor: 15.44 }],
  ['0098393', { anchor: -9162.29, count: 10, edge: 2, style: 'mint', paint: 0x94be93, trim: 0xf0ede9,
    eave: 18.48, peak: 19.16, garage: 2.92, cut: 3.09, reach: 10.57, door: -0.717, setback: 2.282, width: 1.33, floor: 15.46 }],
  ['0097055', { anchor: -9160.39, count: 10, edge: 0, style: 'juliet', paint: 0xb58c5b, trim: 0x483b35,
    eave: 18.44, peak: 19.34, garage: 3.39, cut: 3.59, reach: 10.16, door: 6.898, setback: 2.682, width: 1.27, floor: 15.43 }],
  ['0082582', { anchor: -9163.09, count: 10, edge: 2, style: 'linen', paint: 0xdbcbc8, trim: 0x795d4f,
    eave: 18.28, peak: 19.21, garage: 3.48, cut: 3.5, reach: 9.83, door: -0.675, setback: 2.281, width: 1.2, floor: 15.32 }],
  ['0101184', { anchor: -9164.65, count: 6, edge: 2, style: 'stone', paint: 0xa18a71, trim: 0x665243,
    eave: 18.27, peak: 19.08, garage: 3.58, cut: 3.54, reach: 10.37, door: -0.563, setback: 2.483, width: 0.98, floor: 15.29 }],
  ['0100862', { anchor: -9162.97, count: 7, edge: 1, style: 'cocoa', paint: 0x8e624f, trim: 0x503b35,
    eave: 18.32, peak: 18.88, garage: 2.13, cut: 2.24, reach: 10.19, door: 4.55, setback: 0, width: 1.43, floor: 15.34 }],
  ['0091495', { anchor: -9162.7, count: 10, edge: 0, style: 'caramel', paint: 0xbb8a5f, trim: 0x6c4839,
    eave: 18.32, peak: 19.11, garage: 3.19, cut: 3.18, reach: 9.33, door: 6.953, setback: 2.507, width: 0.97, floor: 15.33 }],
  ['0152479', { anchor: -9146.44, count: 6, edge: 0, style: 'vicente', paint: 0xceb7a0, trim: 0x605446,
    eave: 18.86, peak: 19.57, garage: 2.93, cut: 3.14, reach: 10.33, door: 6.572, setback: 1.03, width: 1.43, floor: 15.93 }],
  ['0065448', { anchor: -9180.19, count: 6, edge: 4, style: 'wawona', paint: 0xece0ca, trim: 0x9d6847,
    eave: 18.34, peak: 18.91, garage: 3.49, cut: 4.38, reach: 8.29, door: -0.668, setback: 2.627, width: 1.12, floor: 15.26 }],
])

export const vicente45WestSite = (id: string) => homes.has(id)

function frontRoom(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style: s, floor, eave, trim, paint, garage, door } = h
  const bay = s === 'mint' || s === 'stone' || s === 'linen' || s === 'caramel' || s === 'wawona'
  const projecting = bay || s === 'box' || s === 'juliet'
  const wide = s === 'arch' || s === 'slate' || s === 'white' || s === 'rust' || s === 'lemon' || s === 'ochre'
  const span = projecting ? (s === 'wawona' ? 5.97 : 4.12) : wide ? 4.94 : w.len
  const center = projecting ? (s === 'wawona' ? 3.08 : Math.max(span / 2, Math.min(garage, w.len - span / 2)))
    : span / 2
  const out = s === 'wawona' ? 1.38 : projecting ? 0.53 : 0
  const room = panel(w, center - span / 2, center + span / 2, out)
  const clay = bay || s === 'juliet' || s === 'coral' || s === 'cocoa' || s === 'masonry'
  const gable = clay || s === 'gray' || s === 'arch' || s === 'slate' || s === 'white' || s === 'ochre'
  const tile = clay ? 0xac5b3d : s === 'arch' || s === 'white' ? 0x877769 : 0x565150
  if (projecting) block(w, parts, center, span, out, out + 0.07, floor - 0.32, eave, paint)
  if (gable || s === 'rust' || s === 'lemon')
    roomRoof(room, parts, h, gable ? 'gable' : 'slope', tile, h.peak, s === 'gray' || clay ? 2.05 : 5.35)
  else {
    block(w, parts, center, span, out, 0.34, eave, h.peak, paint)
    room.ledge(s === 'box' ? trim : paint, span / 2, h.peak - 0.08, span + 0.06, 0.14, 0.32, 0.07)
  }
  if (s === 'vicente') {
    const side = panel(w, w.len + 0.02, w.len + 2.34, -1.03)
    block(side, parts, side.len / 2, side.len, 0.16, 1.84, eave - 0.14, h.peak - 0.12, paint)
    block(side, parts, 1.69, 1.19, 0.17, 1.29, h.peak - 0.12, h.peak + 0.21, paint)
  }
  if (!near) return
  const x = span / 2
  if (wide) {
    const porch = panel(w, span, w.len, 0)
    porch.ledge(trim, porch.len / 2, eave - 0.07, porch.len, 0.16, 1.31, 0.58)
    for (const u of [span + 0.09, w.len - 0.14])
      w.ledge(paint, u, (floor + eave) / 2, 0.19, eave - floor, 0.18, 1.12)
    for (const [l, r] of [[span, door - h.width / 2], [door + h.width / 2, w.len]])
      if (r > l) railing(w, (l + r) / 2, floor, r - l, 1.12, ivory)
    if (s === 'lemon' || s === 'slate') w.ledge(paint, 0.39, eave - 0.41, 0.51, 2.93, 0.49, 0.025)
  }
  if (s === 'arch' || s === 'slate' || s === 'juliet' || s === 'coral') {
    archedLight(room, x, floor + 0.45, s === 'coral' ? 2.14 : 2.66, trim)
    if (s === 'juliet') balcony(room, 2.93, floor + 0.34, iron, false)
    if (s === 'coral') for (const sign of [-1, 1])
      room.ledge(trim, x + sign * 1.39, floor + 1.29, 0.46, 1.69, 0.1, 0.093)
  } else {
    const narrow = s === 'gray' || s === 'caramel' || s === 'vicente'
    const opening = narrow ? 1.82 : s === 'wawona' ? 3.85 : Math.min(span - 0.87, 2.81)
    windowPane(room, x, floor + (narrow ? 0.53 : 0.65), opening, narrow ? 1.94 : 1.73, narrow ? 2 : 3, 0.025,
      s === 'lemon' || s === 'rust' || s === 'caramel' || s === 'stone' ? trim : ivory)
    if (s === 'shutters' || s === 'vicente' || s === 'gray')
      for (const side of [-1, 1]) room.ledge(trim, x + side * (opening / 2 + 0.24), floor + 1.52, 0.41, 1.94, 0.12, 0.07)
    if (s === 'cream' || s === 'shutters' || s === 'butter' || s === 'plain') tileEdge(room, h.peak - 0.09)
    if (s === 'box' || s === 'stone' || s === 'masonry' || s === 'mint')
      room.ledge(trim, x, floor + 0.56, opening + 0.24, 0.13, 0.21, 0.11)
    if (s === 'masonry' || s === 'stone')
      for (let i = 0; i < 14; i++) room.ledge(0x8c7b66, x, floor - 0.22 + i * 0.213, span, 0.018, 0.03, 0.012)
  }
}

export function vicente45West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id)
  if (!h || h.count !== lot.p.length || h.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  const { edge, style, paint, eave, floor, trim, door, reach, width, setback } = h
  const wall = (e: number) => new Wall(b, ...lot.p[e], ...lot.p[(e + 1) % lot.p.length])
  const w = wall(edge)
  shell(b, parts, lot.p, lot.base - 1, eave, paint)
  frontRoom(w, parts, h, near)
  const at = panel(w, 0, w.len, -setback)
  const stucco = style === 'gray' || style === 'chalk' || style === 'lemon' || style === 'slate'
    || style === 'arch' || style === 'sand' || style === 'vicente'
  const tread = stucco ? 0xbdab96 : style === 'wawona' || style === 'stone' || style === 'box'
    || style === 'white' || style === 'linen' ? 0xb8b2aa : 0x995b48
  const run = 4.35
  entrance(at, door, floor, run, near, access, tread, trim, width)
  // Steep lots drop below the standard two-metre landing skirt.
  at.ledge(paint, door, floor - 2.81, width - 0.018, 1.71, 1.09, 0.55)
  if (near) {
    const foot = b.at(...point(at, door, run + 1.1))
    for (const dir of [-1, 1]) {
      const u = door + dir * width / 2
      if (stucco) {
        const cap = (v: number, y: number) => at.pt(u, y + 0.97, v)
        at.ledge(paint, u, floor - 0.98, 0.135, 3.83, 1.13, 0.55)
        for (let i = 0; i < 12; i++) {
          const top = floor + 0.94 - (floor - foot) * i / 12
          at.ledge(paint, u, (top + foot - 0.42) / 2, 0.135, top - foot + 0.42, run / 12 + 0.002, 1.1 + (i + 0.5) * run / 12)
        }
        b.rod(ivory, cap(1.1, floor), cap(1.1 + run, foot), 0.161, 'matte', 'box')
        at.ledge(ivory, u, floor + 0.96, 0.17, 0.108, 1.16, 0.55)
      } else {
        at.ledge(iron, u, floor + 0.9, 0.049, 0.056, 1.1, 0.55)
        at.ledge(iron, u, floor + 0.45, 0.036, 0.91, 0.036, 0.51)
      }
    }
    const paving = reach - 2.85
    approach(w, h.garage, h.cut, paving, style === 'wawona' || style === 'mint' ? paint : ivory, 2.55, style === 'mint')
    driveway(at, door, door, paving + setback, 0xbeb5a4, width)
    if (style === 'vicente') {
      arch(at, door, floor, 0.62, 1.98, 0.38, 0.115, paint, trim)
      const side = wall(3)
      windowPane(side, 0.88, floor + 0.34, 1.42, 2.02, 2, 0.02, trim)
      windowPane(side, 4.83, floor + 0.94, 1.56, 1.41, 2, 0.02, trim)
      windowPane(side, 5.73, floor - 2.29, 0.85, 1.1, 1, 0.03, trim)
      for (const u of [4.29, 5.37]) side.ledge(trim, u, floor + 0.72, 0.14, 0.34, 0.32, 0.11)
      for (const u of [3.83, 5.83]) side.ledge(0x80756b, u, floor + 1.67, 0.39, 1.42, 0.09, 0.08)
      side.ledge(paint, side.len / 2, eave - 0.07, side.len, 0.19, 0.22, 0.08)
      for (const u of [0.55, 1.55, 2.5]) shrub(side, u, 0.77, 2.48)
    } else if (style === 'wawona') {
      const side = wall(1)
      for (const u of [3.31, 7.72, 12.76]) windowPane(side, u, floor + 0.79, 1.62, 1.52, 2)
    } else if (style === 'coral' || style === 'juliet' || style === 'arch' || style === 'shutters')
      shrub(w, style === 'coral' ? 5.39 : 0.86, 2.55, style === 'juliet' ? 2.79 : 1.23)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
