import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, railing, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, garageArch } from './rowHouse'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, pairedCap, pairedRooms, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { stone as stoneCourses } from './vicenteWest'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0143287', { anchor: -8863.25, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xefede7,
    paint: 0xae9c87, roof: 'hip', eave: 29.17, peak: 30.31, door: 5.67, garage: 1.81, cut: 2.31, reach: 6.77,
    enamel: 0xe8e6df, span: 2.69, width: 1.45, recess: 0.24 }],
  ['0141944', { anchor: -8864.01, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f5f2,
    paint: 0xdcded9, roof: 'flat', eave: 29.06, peak: 29.58, door: 5.7, garage: 1.87, cut: 2.89, reach: 6.89,
    enamel: 0xecebe6, span: 2.65, width: 1.45, recess: 0.21 }],
  ['0138973', { anchor: -8864.88, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xefece5,
    paint: 0xd5bc8f, roof: 'slope', eave: 28.97, peak: 30.31, door: 5.62, garage: 1.9, cut: 1.34, reach: 6.87,
    enamel: 0xf1eee5, span: 2.64, width: 1.44, recess: 0.35 }],
  ['0136263', { anchor: -8864.55, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x534539,
    paint: 0xe7d49f, roof: 'flat', eave: 28.62, peak: 29.86, door: 1.9, garage: 5.6, cut: 5.92, reach: 6.92,
    enamel: 0xefe9db, span: 2.77, width: 1.56, recess: 0.8 }],
  ['0136963', { anchor: -8865.35, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf3ece0,
    paint: 0x9f9e89, roof: 'hip', eave: 28.4, peak: 29.5, door: 1.89, garage: 5.63, cut: 5.89, reach: 6.79,
    enamel: 0xe1ddd3, span: 2.73, width: 1.44, recess: 0.36 }],
  ['0138501', { anchor: -8866.12, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xb0a291,
    paint: 0xf3ebe1, roof: 'gable', eave: 28.32, peak: 29.55, door: 1.89, garage: 5.6, cut: 6.31, reach: 6.89,
    enamel: 0xeae3d9, span: 2.66, width: 1.56, recess: 0.26 }],
  ['0139626', { anchor: -8866.94, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf8f5eb,
    paint: 0xd3b18d, roof: 'gable', eave: 28.28, peak: 29.51, door: 1.84, garage: 5.58, cut: 6.43, reach: 6.89,
    enamel: 0xe3d3bf, span: 2.68, width: 1.53, recess: 0.29 }],
  ['0138027', { anchor: -8867.75, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xfffff8,
    paint: 0xb7b6a5, roof: 'flat', eave: 28.12, peak: 28.96, door: 1.92, garage: 5.7, cut: 6.37, reach: 6.99,
    enamel: 0xeae5dc, span: 2.75, width: 1.52, recess: 0.7 }],
  ['0141614', { anchor: -8868.36, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe3e2df,
    paint: 0xbdb2a6, roof: 'hip', eave: 28.07, peak: 29.28, door: 1.92, garage: 5.53, cut: 6.26, reach: 6.85,
    enamel: 0x565153, span: 2.73, width: 1.51, recess: 0.52 }],
  ['0129347', { anchor: -8872.35, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x453e37,
    paint: 0xf3eee1, roof: 'gable', eave: 27.98, peak: 29.31, door: 1.87, garage: 5.63, cut: 5.87, reach: 6.86,
    enamel: 0xece3bf, span: 2.7, width: 1.6, recess: 0.28 }],
  ['0124236', { anchor: -8874.91, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf5eee4,
    paint: 0xc6bb93, roof: 'gable', eave: 27.91, peak: 29.16, door: 1.91, garage: 5.59, cut: 6.11, reach: 6.78,
    enamel: 0xeae9e3, span: 2.68, width: 1.48, recess: 0.32 }],
  ['0137765', { anchor: -8870.86, count: 9, edge: 7, outline: 'plain', project: 'left', trim: 0x66594a,
    paint: 0xbabb98, roof: 'flat', eave: 27.7, peak: 28.74, door: 1.81, garage: 4.94, cut: 4.13, reach: 6.79,
    enamel: 0xefe9db, span: 2.59, width: 1.51, recess: 0.27 }],
  ['0142343', { anchor: -8861.79, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x473f36,
    paint: 0xa69571, roof: 'hip', eave: 27.64, peak: 28.91, door: 1.94, garage: 5.49, cut: 6.33, reach: 6.83,
    enamel: 0x9e8d6e, span: 2.64, width: 1.49, recess: 0.27 }],
  ['0138302', { anchor: -8872.45, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf0ebdd,
    paint: 0xdfbf82, roof: 'gable', eave: 27.44, peak: 28.74, door: 1.93, garage: 5.56, cut: 6.32, reach: 6.87,
    enamel: 0x9a805a, span: 2.66, width: 1.5, recess: 0.25 }],
  ['0062801', { anchor: -8873.22, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x493531,
    paint: 0xdfada1, roof: 'gable', eave: 27.36, peak: 28.61, door: 1.94, garage: 5.57, cut: 5.75, reach: 6.82,
    enamel: 0xf5f1eb, span: 2.68, width: 1.46, recess: 0.24 }],
  ['0039636', { anchor: -8881.81, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xefeee9,
    paint: 0xe5e4e1, roof: 'flat', eave: 27.12, peak: 27.94, door: 1.92, garage: 5.61, cut: 5.9, reach: 6.83,
    enamel: 0xc7d1b7, span: 2.62, width: 1.64, recess: 0.77 }],
  ['0141713', { anchor: -8864.97, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf4f0ee,
    paint: 0xe3b296, roof: 'hip', eave: 27.05, peak: 28.19, door: 1.82, garage: 5.49, cut: 5.88, reach: 6.87,
    enamel: 0xefe8dc, span: 2.68, width: 1.48, recess: 0.29 }],
  ['0138164', { anchor: -8875.5, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf3f1e9,
    paint: 0xaab9c0, roof: 'gable', eave: 26.93, peak: 28.14, door: 1.96, garage: 5.75, cut: 5.97, reach: 6.8,
    enamel: 0xeff0ed, span: 2.72, width: 1.52, recess: 0.26 }],
  ['0137693', { anchor: -8876.25, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf9f8f3,
    paint: 0xafb19a, roof: 'gable', eave: 26.89, peak: 28.1, door: 1.91, garage: 5.54, cut: 6.26, reach: 6.82,
    enamel: 0xf6f2eb, span: 2.68, width: 1.56, recess: 0.27 }],
  ['0136067', { anchor: -8877.13, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xeae9e6,
    paint: 0xc7ac87, roof: 'flat', eave: 26.8, peak: 27.74, door: 1.86, garage: 5.6, cut: 5.99, reach: 6.79,
    enamel: 0xe6ded4, span: 2.72, width: 1.44, recess: 0.27 }],
  ['0138934', { anchor: -8877.9, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x553c30,
    paint: 0xa68b6e, roof: 'hip', eave: 26.72, peak: 27.98, door: 1.89, garage: 5.59, cut: 5.99, reach: 6.76,
    enamel: 0x2b2626, span: 2.68, width: 1.43, recess: 0.64 }],
  ['0152409', { anchor: -8877.98, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf4f2ea,
    paint: 0xe6dbd2, roof: 'gable', eave: 26.66, peak: 27.84, door: 1.91, garage: 5.59, cut: 5.9, reach: 6.74,
    enamel: 0xece3dc, span: 2.63, width: 1.52, recess: 0.28 }],
  ['0153316', { anchor: -8878.72, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf6f4f1,
    paint: 0xd2b18b, roof: 'gable', eave: 26.59, peak: 27.78, door: 1.93, garage: 5.56, cut: 5.87, reach: 6.67,
    enamel: 0xece9df, span: 2.66, width: 1.49, recess: 0.27 }],
  ['0144653', { anchor: -8851.43, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xefede7,
    paint: 0x9cb4ac, roof: 'hip', eave: 29.21, peak: 30.34, door: 6.58, garage: 1.84, cut: 1.93, reach: 6.76,
    enamel: 0xe1e5dc, span: 2.69, width: 1.26, recess: 0.22 }],
])

const quintara = '0144653', stone = '0143287', white = '0141944', steep = '0138973'
const yellow = '0136263', olive = '0136963', ivoryHouse = '0138501', buff = '0139626'
const ash = '0138027', gray = '0141614', terrace = '0129347', sand = '0124236'
const sage = '0137765', taupe = '0142343', straw = '0138302', red = '0062801'
const court = '0039636', peach = '0141713', blue = '0138164', green = '0137693'
const flat = '0136067', brown = '0138934', rose = '0152409', rivera = '0153316'

export const quintara43WestSite = (id: string) => homes.has(id)

export function quintara43West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { door, trim, paint, eave, width, recess = 0 } = h
  const brownRoof = [stone, quintara, terrace, taupe, red, green, brown].includes(id)
  const tile = id === quintara || id === stone ? 0x62574e : brownRoof ? id === brown ? 0x633b31 : 0x735442
    : [steep, olive, rose, rivera].includes(id) ? 0x49464c : 0x676967
  const { w, l, r } = h.roof === 'hip'
    ? pairedCap(b, lot, parts, h, tile, h.project === 'left')
    : pairedRooms(b, lot, parts, h, tile, paint, 'slope')
  const mid = l.len / 2, y = eave - 2.49
  if (id === rose) {
    for (const x of [0.16, 3.61]) {
      const floor = b.at(...point(w, x, 2))
      block(w, parts, x, 0.24, 3.16, 3.17, floor - 0.32, floor + 0.43, 0x8c392f)
      block(w, parts, x + (x < 1 ? 0.36 : -0.36), 0.86, 3.16, 0.22, floor - 0.32, floor + 0.43, 0x8c392f)
    }
  }
  if (near) {
    const lights = [olive, ash, terrace, sage, taupe, straw, red, court, blue, green, flat].includes(id)
    const infill = id === quintara ? paint : id === red ? 0x993a2b
      : id === court ? 0x758062 : id === terrace ? 0xd1be92
      : [sage, peach, blue, green, flat, rivera].includes(id) ? paint : h.enamel
    const base = pairDrive(w, h, infill, lights ? id === ash ? 5 : 2 : 0)
    if (id === yellow || id === rose || id === sand) fanlights(w, h, base, id === yellow ? 4 : 2)
    if (id === court || id === yellow || id === ash || id === brown) {
      const back = panel(w, 0, w.len, -recess)
      entry(back, door, 1.15, 2.22, id === brown ? 0x68422f : 0x302c29)
      driveway(back, door, door, h.reach + recess, 0xb7ac9f, 1.45)
    } else {
      const arch = [quintara, stone, steep, ivoryHouse, buff, terrace, sand, straw, red, blue, green, rose].includes(id)
      if (arch) garageArch(w, door, width, base, paint)
      pairEntry(w, h, arch ? 'round' : 'bars', id === rose ? 0xa54e43 : 0xb8ae9e)
    }
    if (id === stone || id === red || id === court) {
      const left = door - width / 2, right = door + width / 2
      const a = h.garage - h.span / 2, end = a + h.span
      const stripe = (x: number, n: number) => {
        if (id === stone) stoneCourses(w, x, x + n, base - 0.11, base + 2.28, false)
        else {
          const color = id === red ? 0x9a3b30 : 0xb8bba2
          w.face('flat', color, x, base - 0.14, n, 2.61, 0.025)
          for (let k = 1; k < 10; k++) w.ledge(color, x + n / 2, base + k * 0.24, n, 0.044, 0.05, 0.047)
        }
      }
      if (id === stone) {
        stripe(0, a)
        stripe(end, left - end)
        stripe(right, w.len - right)
        stoneCourses(w, 0, w.len, base + 2.36, eave - 2.91, false)
      } else if (id === court) {
        // Only the recessed entry side has pale green siding.
        stripe(0, left)
        stripe(right, l.len - right)
        w.face('flat', 0xb8bba2, 0, base + 2.31, l.len, 0.32, 0.025)
      } else {
        stripe(0, left)
        stripe(right, a - right)
        stripe(end, w.len - end)
        w.face('flat', id === red ? 0x9a3b30 : 0xb8bba2, 0, base + 2.31, w.len, 0.32, 0.025)
      }
    }
    for (const side of [l, r]) {
      const early = h.project === 'right'
      const height = early ? 1.63 : side === l ? 2.02 : 1.52
      const span = early && side === r ? 2.13 : 1.64
      const bottom = y + (early ? 0.18 : side === l ? 0 : 0.42)
      if (id === stone || id === red || id === ash || id === court || id === flat || id === sage) {
        if (id === stone) stoneCourses(side, 0, side.len, eave - 2.89, eave, false)
        if (id === red) {
          for (let k = 1; k < 16; k++) side.ledge(paint, side.len * k / 16, eave - 1.45, 0.04, 2.89, 0.06, 0.016)
        } else if (id !== stone) for (let k = 0; k < 11; k++)
          side.ledge(paint, mid, eave - 2.84 + k * 0.26, side.len, 0.035, 0.045, 0.043)
      }
      if (id === court && side === l)
        windowPane(side, 0.62, base + 1.05, 0.68, 1.06, 1, 0.074, 0x929179)
      if (side === l && (id === court || id === peach))
        railing(side, mid, bottom - 0.09, span + 0.06, 0.24, trim)
      windowPane(side, mid, bottom, span, height, early && side === r || id === flat || id === sand ? 3 : 2, 0.082, trim)
      const lower = side === l && ![gray, sage, red, terrace, brown].includes(id) || side === r && id === stone
      if (lower) side.ledge(trim, mid, bottom + 0.43, span, 0.062, 0.061, 0.177)
      if (id === quintara) side.ledge(ivory, mid, eave - 2.82, side.len, 0.12, 0.09, 0.045)
      if (id === red && side === l) side.face('flat', 0x9a382b, 0, eave - 0.11, side.len, 0.15, 0.073)
      if (side === r && [white, olive, gray, sand, sage, brown].includes(id)) {
        const color = id === gray ? 0x425966 : id === brown ? 0x704632 : trim
        side.ledge(color, mid, bottom - 0.19, span + 0.29, 0.14, 0.36, 0.17)
        for (const s of [-1, 1]) side.ledge(color, mid + s * 0.48, bottom - 0.31, 0.09, 0.21, 0.26, 0.12)
      }
    }
    if (id === gray) for (const x of [0.54, r.len - 0.54]) {
      r.ledge(0x59606b, x, y + 1.24, 0.043, 1.62, 0.078, 0.051)
      r.ledge(0x59606b, x, y + 1.43, 0.24, 0.048, 0.079, 0.054)
    }
    if (id === peach) for (const x of [0.23, l.len - 0.23])
      for (let k = 0; k < 9; k++) l.ledge(k % 2 ? ivory : 0xaa463e, x, eave - 2.91 + k * 0.34, 0.45, 0.34, 0.11, 0.061)
    if (id === sage || id === yellow) l.ledge(paint, mid, y - 0.03, 2.53, 0.57, 0.63, 0.27)
    if (id === terrace || id === red || id === blue || id === rose) balcony(l, 1.91, y - 0.12, id === blue || id === rose ? ivory : iron, false)
    if (h.roof === 'gable' && id !== rivera) {
      if (id === red || id === green || id === blue || id === rose || id === sand) {
        const color = id === red ? 0x95382d : paint
        // The saddle has a 95 mm overhang, so the siding sits outside its gable.
        if (id === red)
          b.triangle('flat', color, l.pt(0, eave, 0.104), l.pt(l.len, eave, 0.104), l.pt(mid, h.peak, 0.104))
        for (let j = 0; j < 6; j++) {
          const span = l.len * (6 - j) / 6
          l.ledge(color, mid, eave + (h.peak - eave) * j / 6, span, 0.047, 0.028, 0.108)
        }
        for (const x of [0, l.len]) b.rod(ivory, l.pt(x, eave, 0.126), l.pt(mid, h.peak, 0.126), 0.063)
      }
      l.ledge(iron, mid, eave + 0.51, 0.34, 0.46, 0.07, 0.162)
      for (let j = -2; j <= 2; j++) l.ledge(trim, mid, eave + 0.51 + j * 0.086, 0.38, 0.043, 0.06, 0.217)
    }
    if (id === rose || id === rivera || id === stone || id === gray || id === quintara)
      shrub(w, l.len - 0.06, 1.65, id === rose ? 1.72 : 1.24)
    if (id === stone || id === rose) shrub(w, id === rose ? 0.68 : w.len - 0.76, 1.4, 1.12)
    if (id === ash || id === gray || id === terrace || id === sand || id === rivera)
      shrub(w, 0.59, 1.41, id === gray ? 2.28 : 0.96)
    if (id === quintara || id === rivera) {
      const flank = new Wall(b, ...p[1], ...p[2])
      for (const x of [1.18, 5.11, flank.len - 1.35]) windowPane(flank, x, y + 0.16, 1.26, 1.58, 2, 0.08, trim)
      if (id === quintara) {
        roundel(r, 0.45, y + 1.42, 0.29, 14, 0.11)
        flank.ledge(ivory, flank.len / 2, eave - 2.82, flank.len, 0.11, 0.1, 0.052)
        windowPane(flank, 1.33, base + 0.89, 1.12, 1.22, 2, 0.062, trim)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
