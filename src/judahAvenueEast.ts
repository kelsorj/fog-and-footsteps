import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, palm, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, garageArch, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'

const homes = new Map<string, House>([
  ['0113398', { anchor: -8479.96, count: 4, edge: 1, outline: 'plain', project: 'right', trim: 0xe9e6da,
    paint: 0xa7aa99, roof: 'flat', eave: 40.56, peak: 40.99, door: 6.57, garage: 2.18, cut: 1.83, reach: 4.57,
    enamel: 0xa9aa99, span: 2.51, width: 1.26, recess: 0 }],
  ['0106013', { anchor: -8481.39, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0x67615c,
    paint: 0xeae6dc, roof: 'flat', eave: 40.6, peak: 41.34, door: 5.42, garage: 2.85, cut: 1.43, reach: 4.2,
    enamel: 0xecebea, span: 2.51, width: 1.42, recess: 0 }],
  ['0112418', { anchor: -8478.71, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xb9ab83,
    paint: 0xf4f1e8, roof: 'flat', eave: 38.23, peak: 38.91, door: 5.45, garage: 2.25, cut: .67, reach: 4.56,
    enamel: 0xe9e4dd, span: 2.51, width: 2.19, recess: 0 }],
  ['0036284', { anchor: -8490.99, count: 8, edge: 0, outline: 'plain', trim: 0x854738,
    paint: 0xd6bca2, roof: 'hip', eave: 38.29, peak: 40.41, door: 6.68, garage: 3.16, cut: 1.99, reach: 6.65,
    enamel: 0x945541, span: 2.36, width: 1.24, recess: 5.32 }],
  ['0095807', { anchor: -8476.48, count: 4, edge: 2, outline: 'plain', trim: 0x822127,
    paint: 0xe9e7e4, roof: 'gable', eave: 38.32, peak: 39.87, door: 6.5, garage: 2.53, cut: 1.38, reach: 6.79,
    enamel: 0xefece5, span: 2.51, width: 1.28, recess: 5.32 }],
  ['0101601', { anchor: -8477.83, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x343a44,
    paint: 0x8b9296, roof: 'flat', eave: 38.27, peak: 38.77, door: 1.6, garage: 5.58, cut: 6.14, reach: 7.17,
    enamel: 0x858a91, span: 2.51, width: 1.43, recess: 0 }],
  ['0114063', { anchor: -8479.95, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x443437,
    paint: 0xe1a7b7, roof: 'flat', eave: 38.14, peak: 38.86, door: 5.99, garage: 2.16, cut: 1.41, reach: 7.04,
    enamel: 0xd19aac, span: 2.51, width: 1.86, recess: 0 }],
  ['0108762', { anchor: -8494.79, count: 6, edge: 0, outline: 'right', trim: 0x413836,
    paint: 0xb18462, roof: 'gable', eave: 37.99, peak: 38.69, door: 1.46, garage: -2.18, cut: -3.06, reach: 7.54,
    enamel: 0x76452e, span: 2.36, width: 1.49, recess: 0 }],
  ['0048092', { anchor: -8477.78, count: 8, edge: 6, outline: 'plain', trim: 0x3c4044,
    paint: 0xece8df, roof: 'gable', eave: 38.07, peak: 39.26, door: 6.08, garage: 2.76, cut: 1.4, reach: 6.67,
    enamel: 0x485061, span: 2.51, width: 1.31, recess: 5.32 }],
  ['0053659', { anchor: -8474.42, count: 10, edge: 4, outline: 'plain', trim: 0xebe7df,
    paint: 0xd6d6db, roof: 'gable', eave: 38.36, peak: 39.24, door: 1.73, garage: 4.73, cut: 3.79, reach: 6.62,
    enamel: 0x838590, span: 2.36, width: 1.35, recess: 5.32 }],
  ['0072463', { anchor: -8479.33, count: 6, edge: 2, outline: 'plain', project: 'left', trim: 0xe4e1db,
    paint: 0xd9cdbc, roof: 'gable', eave: 38.19, peak: 39.3, door: 6.41, garage: 2.94, cut: 2.66, reach: 6.75,
    enamel: 0xb9aca0, span: 2.36, width: 1.31, recess: 0 }],
  ['0085182', { anchor: -8481.8, count: 4, edge: 2, outline: 'plain', trim: 0xf1e9d9,
    paint: 0xd7c6a5, roof: 'gable', eave: 38.04, peak: 38.98, door: 1.08, garage: 4.51, cut: 1.89, reach: 6.91,
    enamel: 0xb5a590, span: 2.36, width: 1.38, recess: 3.52 }],
  ['0086810', { anchor: -8498.03, count: 4, edge: 0, outline: 'plain', trim: 0xefe9d9,
    paint: 0xaba18a, roof: 'hip', eave: 37.93, peak: 38.55, door: 6.98, garage: 3.38, cut: 1.21, reach: 6.8,
    enamel: 0x98938c, span: 2.36, width: 1.21, recess: 3.56 }],
  ['0106241', { anchor: -8498.52, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x2c3138,
    paint: 0xb1b5bc, roof: 'gable', eave: 38.41, peak: 39.66, door: 5.93, garage: 2.19, cut: .56, reach: 7.03,
    enamel: 0x545966, span: 2.36, width: 1.51, recess: 0 }],
  ['0080898', { anchor: -8499.25, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xf4e6d9,
    paint: 0xe3c4ad, roof: 'gable', eave: 38.51, peak: 39.48, door: 5.8, garage: 2.09, cut: .21, reach: 7.11,
    enamel: 0xc78e6e, span: 2.36, width: 1.47, recess: 0 }],
  ['0106484', { anchor: -8500.04, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x483438,
    paint: 0xd98e7d, roof: 'flat', eave: 38.4, peak: 39.59, door: 5.89, garage: 2.03, cut: .88, reach: 7.07,
    enamel: 0xbd7f6e, span: 2.36, width: 1.42, recess: 0 }],
  ['0098952', { anchor: -8487.48, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0x353535,
    paint: 0xcccdc1, roof: 'gable', eave: 38.38, peak: 39.53, door: 6.04, garage: 2.12, cut: .93, reach: 6.15,
    enamel: 0xc9c6ba, span: 2.36, width: 1.64, recess: 0 }],
  ['0101976', { anchor: -8489.68, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf3ebe2,
    paint: 0xe4d5c7, roof: 'gable', eave: 38.42, peak: 39.56, door: 5.84, garage: 2.06, cut: 1.46, reach: 5.14,
    enamel: 0xeceae5, span: 2.51, width: 1.47, recess: 0 }],
  ['0138283', { anchor: -8505.36, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe5dfcb,
    paint: 0xe1ded2, roof: 'gable', eave: 38.57, peak: 39.33, door: 1.76, garage: 6.69, cut: 6.61, reach: 4.14,
    enamel: 0xdad7cc, span: 2.36, width: 1.46, recess: 0 }],
  ['0131555', { anchor: -8497.58, count: 4, edge: 1, outline: 'plain', trim: 0xeeeeee,
    paint: 0xdfdeda, roof: 'gable', eave: 38.55, peak: 39.49, door: 3.91, garage: 2.01, cut: 2.54, reach: 4.37,
    enamel: 0xefede5, span: 2.36, width: 1.04, recess: 0 }],
])

export const judahAvenueEastSite = (id: string) => homes.has(id)

function siding(w: Wall, bottom: number, height: number, color: number) {
  for (let j = 0.27; j < height; j += 0.27)
    w.ledge(color, w.len / 2, bottom + j, w.len, 0.016, 0.02, 0.014)
}

// The three-storey pair near Judah reverses the projecting corner, round
// light and stair glass. Only the white building has the two iron balconies.
function apartments(b: Batch, lot: Building, parts: Part[], h: House, w: Wall, near: boolean) {
  const white = lot.id === '0106013', base = lot.base, a = white ? 0 : 6.3, end = white ? 6.21 : w.len
  shell(b, parts, lot.p, base - 0.89, h.peak, h.paint)
  const face = projection(w, parts, (a + end) / 2, end - a, base + 2.63, h.peak, h.paint)
  if (white) block(w, parts, w.len + 1.31, 2.62, 0, 0.12, base - 0.4, base + 1.8, 0x997867)
  if (!near) return
  for (const [u, cut] of [[h.garage, h.cut], white ? [10.17, 9.43] : [9.72, 8.61]]) {
    garage(w, u, b.at(...point(w, u, 0)), h.span, h.enamel, false)
    driveway(w, u, cut, h.reach, 0xbcb7a9, h.span + 0.31)
  }
  gate(w, h.door, h.width!, white ? 0x797578 : ivory, true)
  driveway(w, h.door, h.door, h.reach, 0xbeb5aa, h.width!)
  const grille = white ? 6.61 : 5.52
  windowPane(w, grille, base + 1.21, 0.87, 1.25, 1)
  for (let j = 0; j < 5; j++) w.ledge(ivory, grille, base + 1.21 + j * 0.25, 0.92, 0.043, 0.06, 0.12)
  windowPane(w, white ? 7.17 : 5.22, base + 3.43, 0.51, 5.16, 1)
  const x = white ? 1.28 : face.len - 1.28
  for (const y of [base + 3.38, base + 6.35]) {
    windowPane(face, x, y, 2.44, 1.57, 3)
    face.ledge(h.paint, x, y + 1.69, 2.65, 0.108, 0.34, 0.11)
    windowPane(w, white ? 10.78 : 0.98, y, 1.79, 1.62, 2, 0.048, h.trim)
    if (white) balcony(panel(w, 9.78, 11.78, 0), 2, y - 0.09, iron, false)
    roundel(face, white ? 4.92 : 1.09, y + 1.22, 0.31, 20, 0.092)
    const side = new Wall(b, ...lot.p[white ? 0 : 2], ...lot.p[white ? 1 : 3])
    windowPane(side, white ? side.len - 0.78 : 0.78, y, 1.53, 1.57, 2)
    windowPane(side, side.len / 2, y, 1.23, 1.57, 2)
  }
  for (let j = 0; j < 4; j++) face.ledge(h.paint, x - 1 + j * 0.65, base + 2.52, 0.17, 0.24, 0.53, -0.25)
  if (white) for (let j = 0; j < 21; j++) w.ledge(0x80695e, w.len + 0.08 + j * 0.123, base + 0.9, 0.012, 1.8, 0.04, 0.026)
}

function kirkhamCorner(b: Batch, lot: Building, parts: Part[], h: House, w: Wall, near: boolean) {
  const side = new Wall(b, ...lot.p[2], ...lot.p[3])
  shell(b, parts, lot.p, lot.base - 0.85, h.eave, h.paint)
  saddle(w, parts, h.eave, h.peak - 0.19, 4.3, 0x47484b, h.paint, true)
  roomRoof(panel(w, 2.31, 5.66, 0.03), parts, h, 'gable')
  const base = lot.base
  block(w, parts, w.len / 2, w.len, 0.66, 0.12, base - 0.37, base + 0.92, ivory)
  if (!near) return
  siding(w, base, h.eave - base, 0xbebcb4)
  for (let j = 0; j < 72; j++) w.ledge(ivory, (j + 0.5) * w.len / 72, base + 0.48, 0.087, 1.07, 0.046, 0.68)
  for (const [x, span] of [[0.77, 0.94], [3.91, 1.46], [8.65, 2.19]]) windowPane(w, x, base + 3.87, span, 1.41, 2)
  for (const x of [2.61, 6.03]) windowPane(w, x, base + 1.45, 0.86, 0.98, 2)
  windowPane(side, 1.52, base + 3.87, 1.97, 1.41, 2)
  windowPane(side, 7.89, base + 3.87, 1.43, 1.41, 2)
  garage(side, h.garage, b.at(...point(side, h.garage, 0)), 2.56, h.enamel, false)
  driveway(side, h.garage, h.cut, h.reach, 0xb8ada1, 2.89)
}

// Cut the side passage out of both floors so the landing is open from
// above. The arched lintels belong at the street end, below the roof.
function flight(b: Batch, lot: Building, parts: Part[], w: Wall, h: House, near: boolean, access?: Access) {
  const { p, id } = lot, { paint, edge, door: u, eave, peak } = h
  const l = u - h.width! / 2, r = u + h.width! / 2, d = h.recess!
  const left = u < w.len / 2, a = left ? r : 0, end = left ? w.len : l
  const back = panel(w, 0, w.len, -d), upper = panel(w, a, end, 0)
  const ring = [...p.slice(edge), ...p.slice(0, edge)]
  shell(b, parts, [ring[0], point(w, l, 0), point(back, l, 0), point(back, r, 0), point(w, r, 0),
    ...ring.slice(1)], lot.base - 0.86, eave, paint)
  const y = eave - 3.02, red = id === '0095807' || id === '0048092'
  avenueSteps(back, h, y, 3.94, d, near, access, left ? -1 : 1)
  const peach = id === '0036284', gray = id === '0053659', porch = id === '0086810'
  const tile = red || gray ? 0x893e33 : porch ? 0x705b50 : 0x514b4a
  if (peach) shortHip(upper, parts, h)
  else if (gray) roomRoof(upper, parts, h, 'gable', tile)
  else saddle(panel(upper, 0, upper.len, porch ? 0.7 : 0), parts, eave, peak, 3.72, tile, paint, true)
  if (peach || gray || red) {
    const top = y + (peach ? 1.11 : 0.46)
    block(w, parts, u, h.width!, 0.02, 0.23, y - 0.5, top, paint)
    if (id === '0095807') saddle(panel(w, l - 0.29, r + 0.29, 0.02), parts, top, top + 0.62, 0.62, tile, paint)
  }
  if (id === '0048092' || gray) {
    const x = gray ? w.len - 0.39 : 0.51
    block(w, parts, x, 0.76, 0.27, 1.12, lot.base - 0.38, peak + 0.8, paint)
  }
  if (id === '0085182') {
    palm(w, 0.5, 2.87, 11.7)
    palm(w, 6.98, 4.25, 12.39)
  }
  if (!near) return
  if (peach || gray || red) {
    if (peach) garageArch(w, u, h.width! - 0.14, y - 2.84, paint)
    else {
      // The arch trims the opening, leaving the stair visible through it.
      for (let j = 0; j < 16; j++) {
        const pt = (i: number, top: boolean) =>
          w.pt(u + h.width! * 0.5 * Math.cos(i * Math.PI / 16), y - (top ? 0.46 : 1.13 - 0.65 * Math.sin(i * Math.PI / 16)), 0.17)
        b.quad('flat', paint, pt(j, false), pt(j, true), pt(j + 1, true), pt(j + 1, false))
      }
    }
    if (gray) roundel(w, 0.54, y - 0.43, 0.26, 16, 0.13)
  }
  const center = (a + end) / 2
  if (peach) {
    for (let j = -1; j <= 1; j++)
      windowPane(w, center + j * 1.52, y + 0.29, 1.22, 2.39, 2, 0.063, h.trim)
    for (let j = 1; j < 13; j++) for (const x of [0.29, end - 0.25])
      w.ledge(0xb9a18a, x, eave - j * 0.47, 0.43, 0.034, 0.12, 0.065)
    for (const x of [0.47, 1.11, end - 1.42, end - 0.74]) shrub(w, x, 0.57, 0.98)
  } else if (porch || id === '0085182') {
    for (const x of [a + 1.6, end - 1.6]) windowPane(w, x, y + 0.43, 1.66, 1.93, 2)
    for (const x of [a + 0.15, center, end - 0.15]) w.ledge(ivory, x, y + 1.51, 0.079, 3.05, 0.08, 0.56)
  } else windowPane(w, center, y + 0.38, red ? 2.55 : 3.06, 2.24, 3, 0.05, h.trim)
  balcony(upper, peach || porch || id === '0085182' ? upper.len - 0.15 : 2.95,
    y + 0.2, peach || red ? iron : ivory, porch)
  if (id === '0095807') w.face('flat', h.trim!, 0.14, lot.base, 0.96, 2.21, 0.056)
}

const windows: Record<string, [number, number]> = {
  '0112418': [2.48, 1.49], '0101601': [1.68, 3.06], '0114063': [2.13, 1.32],
  '0108762': [2.28, 2.57], '0072463': [1.79, 1.42], '0106241': [2.71, 1.27],
  '0080898': [2.73, 1.19], '0106484': [2.64, 1.21], '0098952': [2.88, 1.21],
  '0101976': [2.51, 1.22], '0138283': [1.54, 2.64],
}

function rooms(b: Batch, lot: Building, h: House, parts: Part[], near: boolean) {
  const { id } = lot, { eave, peak, paint, trim = ivory } = h
  const { wall: w, left, right } = rowHouse(b, lot, parts, h)
  const bayLeft = h.project === 'left' || h.outline === 'right'
  const bay = bayLeft ? left : right, other = bayLeft ? right : left
  const pink = id === '0114063', gray = id === '0101601', glass = id === '0108762'
  if (h.roof === 'flat' && id !== '0106484') {
    roomRoof(bay, parts, h, 'flat')
    roomRoof(other, parts, h, 'flat', paint, peak - (gray ? 0.06 : 0.57))
  } else {
    if (id === '0106484') roomRoof(bay, parts, h, 'flat', paint, peak - 0.36)
    else roomRoof(bay, parts, h, 'gable')
    saddle(other, parts, eave, peak - 0.18, 4.12, 0x484342, paint, true)
  }
  if (glass) {
    for (const u of [-0.35, 2.51]) block(w, parts, u, 0.46, 3.17, 3.16, lot.base - 0.36, lot.base + 0.38, 0xa65d45)
    block(w, parts, 0.05, 1.08, 0.86, 0.85, lot.base - 0.29, lot.base + 0.41, 0xa65d45)
  }
  if (!near) return w
  for (const [i, face] of [left, right].entries()) {
    const x = face.len / 2, span = windows[id][i]
    const tall = span >= 2.1 && !glass
    windowPane(face, x, eave - (tall ? 2.53 : 2.21), span, tall ? 2.04 : 1.64,
      span >= 2 ? 3 : 2, 0.053, pink || glass || id === '0106241' ? iron : ivory)
    if ((id === '0112418' && i) || (gray && !i)) {
      for (const s of [-1, 1]) face.ledge(trim, x + s * (span / 2 + 0.29), eave - 1.4, 0.49, 1.66, 0.062, 0.064)
    }
    if (pink || gray && i || (tall && id !== '0112418')) {
      const color = id === '0080898' || id === '0101976' || id === '0138283' ? ivory : iron
      balcony(face, span + 0.23, eave - (tall ? 2.65 : 2.27), color, false)
    }
    if (gray || id === '0098952' && i || id === '0138283') siding(face, eave - 3, 3, gray ? 0x6e7479 : 0xbdb6a7)
  }
  if (glass) {
    left.ledge(trim, left.len / 2, eave - 0.61, 2.77, 0.53, 0.59, 0.29)
    // A curved glazed hood returns into the wall over the right window.
    for (let i = 0; i < 8; i++) {
      const pt = (u: number, j: number) => right.pt(u, eave - 1.06 + 0.59 * Math.sin(j * Math.PI / 16), 0.59 * Math.cos(j * Math.PI / 16))
      b.quad('flat', 0x65777c, pt(0.09, i), pt(right.len - 0.09, i), pt(right.len - 0.09, i + 1), pt(0.09, i + 1))
      for (const u of [0.1, 1, 1.92, right.len - 0.1]) b.rod(iron, pt(u, i), pt(u, i + 1), 0.035)
    }
    windowPane(right, right.len / 2, eave - 2.26, 2.6, 1.21, 3, 0.59, iron)
    for (const u of [-0.37, 0.38, 2.51]) shrub(w, u, 0.5, 1.44)
  }
  if (id === '0098952' || id === '0101976' || id === '0080898')
    roundel(bay, bay.len / 2, eave + 0.27, 0.13, 14, 0.17)
  if (id === '0106241' || id === '0106484') {
    const x = bay.len / 2
    for (const s of [-1, 1]) b.rod(ivory, bay.pt(x + s * 0.79, eave + 0.16, 0.16), bay.pt(x, eave + 0.44, 0.16), 0.081)
  }
  return w
}

function street(w: Wall, h: House, id: string) {
  const { door: u, garage: g, span, enamel, trim, width = 1.4, reach } = h
  const floor = w.b.at(...point(w, g, 0))
  driveway(w, g, h.cut, reach, 0xbcb2a5, span + 0.32)
  const grid = ['0112418', '0036284', '0095807', '0101601', '0114063', '0048092', '0106484'].includes(id)
  if (grid) paneled(w, g, span, floor, id === '0112418' || id === '0095807' || id === '0101601' ? trim! : ivory, enamel)
  else garage(w, g, floor, span, enamel, id === '0101976')
  if ((!grid && id !== '0108762') || id === '0036284' || id === '0106484') garageArch(w, g, span, floor, h.paint)
  if (id === '0080898') for (const s of [-1, 1]) roundel(w, g + s * 0.54, floor + 1.56, 0.138, 16, 0.16)
  if (id === '0098952') for (let j = -1; j <= 1; j++) w.ledge(ivory, g + j * 0.57, floor + 1.14, 0.093, 2.25, 0.09, 0.09)
  if (h.recess) return
  driveway(w, u, u, reach, 0xb6ab9c, width)
  if (id === '0101601' || id === '0108762') gate(w, u, width, iron, true)
  else {
    const y = w.b.at(...point(w, u, 0))
    arch(w, u, y, width / 2, 2.03, 0.34, 0.08, h.paint, iron)
    const color = id === '0138283' || id === '0112418' ? ivory : 0x625c58
    for (let i = -5; i <= 5; i++) w.ledge(color, u + i * width / 11, y + 1.09, 0.027, 2.18, 0.046, 0.15)
    for (const a of [0.17, 1.06, 1.92]) w.ledge(color, u, y + a, width, 0.036, 0.046, 0.143)
  }
}

export function judahAvenueEast(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = [], w = new Wall(b, ...p[h.edge], ...p[(h.edge + 1) % p.length])
  if (id === '0113398' || id === '0106013') apartments(b, lot, parts, h, w, near)
  else if (id === '0131555') kirkhamCorner(b, lot, parts, h, w, near)
  else if (h.recess) {
    flight(b, lot, parts, w, h, near, access)
    if (near) street(w, h, id)
  } else {
    const lower = rooms(b, lot, h, parts, near)
    if (near) street(lower, h, id)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
