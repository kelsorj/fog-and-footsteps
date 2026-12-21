import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, railing, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { balcony, garageArch, roomRoof } from './rowHouse'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, pairedCap, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

// The Rivera corner is indexed to the cross street. Its garage faces 43rd.
const homes = new Map<string, PairHouse>([
  ['0143494', { anchor: -8835.36, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x363436,
    paint: 0x938e88, roof: 'hip', eave: 27.17, peak: 28.37, door: 5.72, garage: 1.91, cut: 1.91, reach: 4.32,
    enamel: 0x302f32, span: 2.72, width: 1.55, recess: 0.91 }],
  ['0142780', { anchor: -8836.11, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6f3ed,
    paint: 0xf0d28a, roof: 'flat', eave: 27.41, peak: 27.77, door: 5.67, garage: 1.81, cut: 1.76, reach: 4.32,
    enamel: 0xe5dfcc, span: 2.57, width: 1.39, recess: 0.26 }],
  ['0120611', { anchor: -8835.19, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf5f4f1,
    paint: 0x897d70, roof: 'hip', eave: 27.52, peak: 28.73, door: 5.68, garage: 1.82, cut: 1.91, reach: 4.28,
    enamel: 0x312d31, span: 2.61, width: 1.46, recess: 0.82 }],
  ['0153829', { anchor: -8839.32, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x897344,
    paint: 0xd8c57e, roof: 'flat', eave: 27.93, peak: 28.36, door: 1.93, garage: 5.75, cut: 5.44, reach: 4.43,
    enamel: 0x705435, span: 2.33, width: 1.51, recess: 0.18 }],
  ['0096531', { anchor: -8840.15, count: 12, edge: 10, outline: 'plain', project: 'right', trim: 0x94594f,
    paint: 0xeae1d4, roof: 'flat', eave: 28.06, peak: 28.53, door: 5.59, garage: 1.81, cut: 1.47, reach: 4.4,
    enamel: 0x854f44, span: 2.43, width: 1.51, recess: 0.15 }],
  ['0150667', { anchor: -8840.93, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeee2cc,
    paint: 0x93967d, roof: 'hip', eave: 28.31, peak: 29.46, door: 2.1, garage: 6.06, cut: 5.14, reach: 4.15,
    enamel: 0xb3aa97, span: 2.35, width: 1.67, recess: 0.23 }],
  ['0154379', { anchor: -8841.73, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x5b403f,
    paint: 0xa6b6cc, roof: 'flat', eave: 28.51, peak: 29.01, door: 5.46, garage: 1.79, cut: 1.13, reach: 4.37,
    enamel: 0x733e39, span: 2.31, width: 1.47, recess: 0.19 }],
  ['0152571', { anchor: -8842.55, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfffff6,
    paint: 0xf5eee6, roof: 'gable', eave: 28.84, peak: 30.14, door: 1.81, garage: 5.51, cut: 4.76, reach: 4.25,
    enamel: 0xf8f6ed, span: 2.33, width: 1.49, recess: 0.21 }],
  ['0140920', { anchor: -8841.61, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x43575d,
    paint: 0x948675, roof: 'hip', eave: 29.19, peak: 30.14, door: 2.07, garage: 5.88, cut: 5.21, reach: 4.19,
    enamel: 0x3b686c, span: 2.41, width: 1.35, recess: 0.21 }],
  ['0143338', { anchor: -8842.27, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf4f3eb,
    paint: 0xaec8d9, roof: 'hip', eave: 29.61, peak: 30.83, door: 2.01, garage: 5.88, cut: 5.54, reach: 4.24,
    enamel: 0xeedfcc, span: 2.54, width: 1.88, recess: 1.47 }],
  ['0152373', { anchor: -8844.9, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfffff8,
    paint: 0xf4f0e8, roof: 'flat', eave: 29.92, peak: 30.59, door: 5.39, garage: 1.79, cut: 0.63, reach: 3.91,
    enamel: 0xeeece1, span: 2.36, width: 1.63, recess: 0.16 }],
  ['0153731', { anchor: -8854.7, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf5ecdf,
    paint: 0xc8a682, roof: 'gable', eave: 30.24, peak: 31.61, door: 1.79, garage: 5.61, cut: 5.8, reach: 4.28,
    enamel: 0xd7c19e, span: 2.37, width: 1.54, recess: 0.17 }],
  ['0052335', { anchor: -8837.42, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe6dace,
    paint: 0xf3eee5, roof: 'flat', eave: 30.76, peak: 31.13, door: 5.66, garage: 1.8, cut: 1.67, reach: 4.26,
    enamel: 0xebeae8, span: 2.36, width: 1.55, recess: 0.24 }],
  ['0081510', { anchor: -8840.65, count: 6, edge: 4, outline: 'plain', trim: 0xf2e7d6,
    paint: 0xe3d1b7, roof: 'flat', eave: 31.21, peak: 31.82, door: 1.15, garage: 4.94, cut: 3.54, reach: 3.91,
    enamel: 0xe2d6bf, span: 2.3, width: 1.53, recess: 0.16 }],
  ['0154278', { anchor: -8848.02, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f0ea,
    paint: 0x8293af, roof: 'slope', eave: 31.96, peak: 33.25, door: 5.5, garage: 1.76, cut: 1.86, reach: 4.26,
    enamel: 0xf4f0e8, span: 2.36, width: 1.57, recess: 0.28 }],
  ['0101604', { anchor: -8848.78, count: 10, edge: 8, outline: 'plain', project: 'left', trim: 0x313434,
    paint: 0x80c9da, roof: 'flat', eave: 32.37, peak: 32.78, door: 2.02, garage: 5.77, cut: 5.67, reach: 4.15,
    enamel: 0x80c9da, span: 2.4, width: 1.62, recess: 0.33 }],
  ['0154243', { anchor: -8849.56, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xfff8ef,
    paint: 0xb19b85, roof: 'flat', eave: 32.79, peak: 33.47, door: 5.64, garage: 1.76, cut: 1.47, reach: 4.26,
    enamel: 0xe6e5de, span: 2.42, width: 1.28, recess: 0.79 }],
  ['0151638', { anchor: -8851.32, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfef7e9,
    paint: 0xeee8db, roof: 'hip', eave: 33.39, peak: 34.54, door: 2.13, garage: 5.8, cut: 5.25, reach: 3.07,
    enamel: 0x7a7169, span: 2.65, width: 1.7, recess: 0.78 }],
  ['0153629', { anchor: -8852.99, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6f6f4,
    paint: 0xc0bdba, roof: 'flat', eave: 33.78, peak: 34.27, door: 5.65, garage: 1.87, cut: 1.27, reach: 2.38,
    enamel: 0xf7f6f3, span: 2.42, width: 1.5, recess: 0.13 }],
  ['0151547', { anchor: -8854.63, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xa38972,
    paint: 0xe4d9c4, roof: 'gable', eave: 34.02, peak: 35.54, door: 2.04, garage: 5.8, cut: 5.49, reach: 1.42,
    enamel: 0x956f56, span: 2.39, width: 1.73, recess: 0.23 }],
  ['0154165', { anchor: -8864.52, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x805143,
    paint: 0xe4d6b9, roof: 'flat', eave: 34.63, peak: 35.26, door: 5.61, garage: 1.77, cut: 1.38, reach: 1.46,
    enamel: 0x795244, span: 2.37, width: 1.34, recess: 0.17 }],
  ['0151518', { anchor: -8856.26, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf0f2e6,
    paint: 0xa5bd87, roof: 'gable', eave: 35.19, peak: 36.56, door: 1.97, garage: 5.81, cut: 5.11, reach: 1.37,
    enamel: 0xacc395, span: 2.48, width: 1.44, recess: 0.18 }],
  ['0150468', { anchor: -8866.15, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf3ece5,
    paint: 0xdf8f89, roof: 'hip', eave: 35.72, peak: 36.97, door: 5.72, garage: 1.81, cut: 1.11, reach: 1.38,
    enamel: 0xf0ddd4, span: 2.56, width: 1.33, recess: 0.33 }],
  ['0140025', { anchor: -8834.71, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xfffff7,
    paint: 0xe4dcca, roof: 'flat', eave: 27.18, peak: 27.85, door: 5.9, garage: 2.08, cut: 2.26, reach: 4.39,
    enamel: 0xe6dece, span: 2.74, width: 1.38, recess: 0.15 }],
])

const rivera = '0140025', charcoal = '0143494', terrace = '0142780', ash = '0120611'
const ochre = '0153829', brick = '0096531', olive = '0150667', blue = '0154379'
const pointed = '0152571', teal = '0140920', sky = '0143338', ivoryHouse = '0152373'
const tan = '0153731', arch = '0052335', cream = '0081510', dutch = '0154278'
const aqua = '0101604', stone = '0154243', white = '0151638', gray = '0153629'
const sand = '0151547', court = '0154165', green = '0151518', santiago = '0150468'

export const rivera43EastSite = (id: string) => homes.has(id)

export function rivera43East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { paint, trim, door, eave, peak, recess = 0 } = h
  const tile = id === sky ? 0x75463b : id === teal ? 0x5f6465 : id === green ? 0x827264 : 0x454245
  const { w, l, r } = h.roof === 'hip'
    ? pairedCap(b, lot, parts, h, tile, h.project === 'left')
    : pairedRooms(b, lot, parts, id === dutch ? { ...h, gambrel: true } : h, tile, paint, 'hip')
  const mid = l.len / 2, y = eave - 2.44
  const main = h.project === 'left' ? l : r
  const raised = [ochre, aqua, blue, arch, gray].includes(id)
  const shuttered = id === ash || id === charcoal
  if (id === santiago) {
    const south = new Wall(b, ...p[1], ...p[2])
    roomRoof(south, parts, h, 'hip', tile, peak - 0.14, w.len)
  }
  if (raised) {
    const height = id === ochre || id === aqua ? 1.04 : 0.46
    roomRoof(main, parts, { paint, eave: peak, peak: peak + height }, 'gable', trim, peak + height, 0.37)
  }
  if (shuttered || id === rivera)
    block(w, parts, l.len - 0.24, 0.5, -0.49, 0.67, eave, peak + 0.68, paint)
  if (id === terrace) {
    const upper = panel(w, 0, w.len, -2.43)
    block(w, parts, l.len, w.len, -2.43, 7.22, peak, peak + 2.53, paint)
    roomRoof(panel(upper, l.len, w.len, 0.12), parts,
      { paint, eave: peak + 1.88, peak: peak + 2.76 }, 'slope', tile, peak + 2.76, 1.13)
    if (near) {
      railing(w, l.len, peak, w.len, 0.05, ivory)
      for (const x of [mid, mid * 3]) windowPane(upper, x, peak + 0.39, 2, 1.39, 2, 0.05, ivory)
    }
  }
  const bay = id === cream ? projection(w, parts, l.len, w.len * 0.68, eave - 2.92, eave, paint) : null
  if (near) {
    const red = [rivera, charcoal, ash, ochre].includes(id)
    const infill = id === teal || id === olive || id === brick || id === court ? 0xdacbb8
      : id === blue || id === charcoal || id === white || id === aqua ? 0x48474b
      : id === sand ? 0xe3d3b5 : id === terrace ? paint : h.enamel
    const base = pairDrive(w, h, infill, [rivera, sky, green, gray, tan].includes(id) ? 0 : id === brick ? 5 : 2,
      red && id !== ochre ? 0xac5e50 : 0xbcb1a3)
    if (id === gray) fanlights(w, h, base, 3)
    if (id === white || id === ochre || id === aqua || id === sand || id === dutch)
      garageArch(w, door, h.width, base, paint)
    if (shuttered || id === sky || id === white || id === stone) {
      const back = panel(w, 0, w.len, -recess)
      entry(back, door, 1.03, 2.13, id === stone ? 0x703d30 : 0x3f3634)
      driveway(back, door, door, h.reach + recess, red ? 0xaa5648 : 0xb9ae9d, h.width)
    } else pairEntry(w, h, [ochre, olive, pointed, teal, tan, arch, dutch, aqua, sand, green].includes(id) ? 'round' : 'bars',
      red ? 0xb05b50 : 0xbfb4a6)
    if (bay) windowPane(bay, bay.len / 2, y + 0.19, 3.08, 1.52, 4, 0.06, ivory)
    else for (const side of [l, r]) {
      const large = main === side && ![rivera, charcoal, ash, terrace].includes(id)
      const span = large ? 2.39 : id === rivera ? 1.33 : shuttered && side === r ? 1.37 : 1.87
      const frame = [brick, ochre, court, charcoal, teal, sand].includes(id) ? ivory : trim
      windowPane(side, mid, y + (large ? 0 : 0.18), span, large ? 1.93 : 1.64, large ? 3 : 2, 0.06, frame)
      if (large) side.ledge(frame, mid, y + 0.41, span, 0.056, 0.05, 0.15)
      if (id === ochre) balcony(side, span + 0.24, y + 0.05, iron, false)
      if ((side === r && shuttered) || (side === l && id === dutch))
        shutters(side, y + 0.05, span, trim, id !== charcoal)
      if (id === brick || id === court || id === dutch || id === tan || shuttered) {
        side.ledge(trim, mid, eave - 2.86, side.len, 0.142, 0.135, 0.071)
        if (id === brick || id === court) side.ledge(trim, mid, eave + 0.05, side.len, 0.14, 0.16, 0.08)
      }
      if (id === stone) for (let j = 0; j < 17; j++)
        side.ledge(0x907c6b, mid, eave - 2.88 + j * 0.18, side.len, 0.029, 0.039, 0.02)
    }
    if (id === ochre || id === aqua || id === dutch || id === tan) {
      const vent = raised ? peak + 0.31 : eave + 0.55
      main.ledge(iron, mid, vent, 0.31, 0.42, 0.068, 0.065)
      for (let i = -2; i <= 2; i++) main.ledge(paint, mid, vent + i * 0.083, 0.32, 0.032, 0.07, 0.127)
    }
    if (id === ochre) {
      for (const [x, span] of [[door, h.width], [h.garage, h.span]]) {
        for (const s of [-1, 1]) w.face('brick', 0x966d50, x + s * (span / 2 + 0.19) - 0.17, base, 0.34, 2.62, 0.03)
        w.face('brick', 0x966d50, x - span / 2, base + 2.38, span, 0.24, 0.035)
      }
    }
    if (id === rivera || id === charcoal || id === stone || id === ivoryHouse || id === sand || id === white)
      shrub(w, l.len, 1.48, id === stone ? 1.57 : 0.94)
    if (id === santiago || id === rivera) {
      const side = new Wall(b, ...p[1], ...p[2])
      for (const x of [1.48, 5.41, side.len - 1.43])
        windowPane(side, x, y + 0.23, x === 1.48 ? 2.04 : 1.22, 1.59, 2, 0.07, ivory)
      windowPane(side, 1.52, base + 0.69, 1.72, 1.36, 3, 0.068, ivory)
      if (id === santiago) {
        roundel(w, l.len + 0.28, y + 1.17, 0.23, 14, 0.1)
        windowPane(side, 7.07, base + 0.53, 1.35, 1.58, 2, 0.068, ivory)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
