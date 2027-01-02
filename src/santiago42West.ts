import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, point, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony } from './rowHouse'
import { driveway } from './forestView'
import { pairedRooms, shutters, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0140338', { anchor: -8810.64, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1ece4,
    paint: 0x99bb83, roof: 'flat', eave: 39.03, peak: 39.98, door: 5.62, garage: 2.07, cut: 2.95, reach: 4.89,
    enamel: 0xebe7de, span: 2.51, width: 1.48, recess: .73 }],
  ['0138184', { anchor: -8798.6, count: 6, edge: 3, end: 0, outline: 'plain', project: 'right', trim: 0xf6f6f0,
    paint: 0x365eb1, roof: 'flat', eave: 39.22, peak: 40.38, door: 5.63, garage: 2.13, cut: 2.7, reach: 5.18,
    enamel: 0xeceae3, span: 2.58, width: 1.61, recess: .41 }],
  ['0138282', { anchor: -8800.91, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf1efe6,
    paint: 0xe0d9ce, roof: 'gable', eave: 39.48, peak: 40.81, door: 5.71, garage: 2.02, cut: 3.43, reach: 5.11,
    enamel: 0x844c3e, span: 2.56, width: 1.67, recess: .63 }],
  ['0104537', { anchor: -8815.06, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x615d56,
    paint: 0xbee2ce, roof: 'flat', eave: 39.73, peak: 40.36, door: 5.67, garage: 1.97, cut: 3.81, reach: 7.13,
    enamel: 0xbfe4d6, span: 2.49, width: 1.27, recess: .54 }],
  ['0133587', { anchor: -8815.78, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf9f6ef,
    paint: 0xe6e0cd, roof: 'hip', eave: 40.1, peak: 41.42, door: 5.67, garage: 2.02, cut: 2.97, reach: 7.05,
    enamel: 0xf4f4ec, span: 2.62, width: 1.31, recess: .52 }],
  ['0090199', { anchor: -8805.45, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0xf6f1e6,
    paint: 0xbfb8a5, roof: 'flat', eave: 40.42, peak: 41.22, door: 5.76, garage: 2.08, cut: 3.27, reach: 7.29,
    enamel: 0xb5aa91, span: 2.62, width: 1.37, recess: .61 }],
  ['0121286', { anchor: -8819.57, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf6efdf,
    paint: 0x656261, roof: 'hip', eave: 40.89, peak: 42.13, door: 5.61, garage: 2.03, cut: 3.47, reach: 7.07,
    enamel: 0x524e4c, span: 2.54, width: 1.65, recess: .74 }],
  ['0105392', { anchor: -8818.29, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xefe7dd,
    paint: 0xeae1cd, roof: 'flat', eave: 41.05, peak: 41.86, door: 5.58, garage: 2.01, cut: 3.76, reach: 7.35,
    enamel: 0xefebe1, span: 2.58, width: 1.42, recess: .48 }],
  ['0068382', { anchor: -8819.07, count: 10, edge: 6, end: 9, outline: 'plain', project: 'right', trim: 0xf2ede4,
    paint: 0xedece4, roof: 'gable', eave: 41.19, peak: 42.47, door: 5.59, garage: 1.98, cut: 3.46, reach: 7.01,
    enamel: 0xe9e5d9, span: 2.52, width: 1.52, recess: .51 }],
  ['0134669', { anchor: -8808.46, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0x403c3c,
    paint: 0xb1b19a, roof: 'flat', eave: 41.28, peak: 42.02, door: 5.61, garage: 2.11, cut: 3.77, reach: 7.11,
    enamel: 0x424649, span: 2.59, width: 1.41, recess: .68 }],
  ['0134398', { anchor: -8820.66, count: 6, edge: 2, end: 5, outline: 'plain', project: 'right', trim: 0x333439,
    paint: 0xb3bec6, roof: 'hip', eave: 41.21, peak: 42.42, door: 5.64, garage: 2.04, cut: 3.72, reach: 7.02,
    enamel: 0x834628, span: 2.54, width: 1.33, recess: .51 }],
  ['0067546', { anchor: -8827.63, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x3f3a39,
    paint: 0xf6f1eb, roof: 'flat', eave: 40.89, peak: 42.09, door: 1.91, garage: 5.7, cut: 5.54, reach: 7.57,
    enamel: 0xeeece3, span: 2.62, width: 1.38, recess: .46 }],
  ['0134705', { anchor: -8810.78, count: 7, edge: 0, end: 4, outline: 'plain', project: 'left', trim: 0xf1f0e7,
    paint: 0x8996b3, roof: 'gable', eave: 40.72, peak: 42.14, door: 1.89, garage: 5.72, cut: 6.5, reach: 7.59,
    enamel: 0xe3e1d7, span: 2.46, width: 1.52, recess: .73 }],
  ['0079327', { anchor: -8828.01, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x3f4244,
    paint: 0xa6b2ac, roof: 'flat', eave: 40.26, peak: 41.43, door: 1.9, garage: 5.76, cut: 5.68, reach: 7.29,
    enamel: 0xf0f0e8, span: 2.45, width: 1.32, recess: .57 }],
  ['0136330', { anchor: -8823.88, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeee9da,
    paint: 0xedddbc, roof: 'flat', eave: 39.83, peak: 40.54, door: 1.79, garage: 5.57, cut: 5.35, reach: 7.28,
    enamel: 0x644335, span: 2.55, width: 1.22, recess: .39 }],
  ['0139071', { anchor: -8812.77, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf9f6ee,
    paint: 0xccd5e3, roof: 'flat', eave: 39.33, peak: 40.03, door: 1.77, garage: 5.64, cut: 5.73, reach: 7.57,
    enamel: 0xe4e1df, span: 2.56, width: 1.45, recess: .77 }],
  ['0083338', { anchor: -8829.16, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x312c2c,
    paint: 0xd8d3c6, roof: 'hip', eave: 39.05, peak: 40.87, door: 1.75, garage: 5.67, cut: 5.79, reach: 6.96,
    enamel: 0xeae0cc, span: 2.49, width: 1.61, recess: .45 }],
  ['0077688', { anchor: -8828.9, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeadad3,
    paint: 0xe4a28c, roof: 'hip', eave: 38.29, peak: 39.61, door: 1.89, garage: 5.73, cut: 5.61, reach: 5.8,
    enamel: 0xe3c8b9, span: 2.51, width: 1.32, recess: .56 }],
  ['0141102', { anchor: -8824.99, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x565043,
    paint: 0xebd8b4, roof: 'hip', eave: 37.49, peak: 38.83, door: 1.73, garage: 5.52, cut: 5.34, reach: 5.6,
    enamel: 0xd7c8ab, span: 2.49, width: 1.45, recess: .52 }],
  ['0103666', { anchor: -8825.53, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x3c3733,
    paint: 0xc3c4ad, roof: 'hip', eave: 37.24, peak: 38.83, door: 1.93, garage: 5.79, cut: 5.76, reach: 4.6,
    enamel: 0xf6f5ec, span: 2.53, width: 1.87, recess: .51 }],
  ['0133518', { anchor: -8826.31, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x412c29,
    paint: 0xa38359, roof: 'gable', eave: 36.67, peak: 38.21, door: 1.92, garage: 5.65, cut: 5.76, reach: 4.86,
    enamel: 0x523026, span: 2.43, width: 1.92, recess: .52 }],
  ['0137870', { anchor: -8826.74, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x3b3532,
    paint: 0xede590, roof: 'hip', eave: 36.15, peak: 37.46, door: 1.82, garage: 5.66, cut: 7.04, reach: 4.37,
    enamel: 0xd6cc66, span: 2.43, width: 1.84, recess: .24 }],
  ['0127758', { anchor: -8828.42, count: 4, edge: 1, outline: 'plain', project: 'right', trim: 0xf6f2ed,
    paint: 0xc0a67f, roof: 'flat', eave: 35.52, peak: 36.18, door: 1.87, garage: 5.67, cut: 6.32, reach: 4.27,
    enamel: 0xf3f1eb, span: 2.53, width: 1.94, recess: .61 }],
  ['0136291', { anchor: -8797.76, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf9f7ef,
    paint: 0xe7deca, roof: 'flat', eave: 38.84, peak: 39.24, door: 1.88, garage: 5.76, cut: 4.85, reach: 5.27,
    enamel: 0xf3f1e8, span: 2.55, width: 1.45, recess: .49 }],
])

export const santiago42WestSite = (id: string) => homes.has(id)

const lime = '0140338', cobalt = '0138184', blush = '0138282', mint = '0104537', butter = '0133587'
const grooves = '0090199', charcoal = '0121286', ivoryHouse = '0105392', vent = '0068382', olive = '0134669'
const lattice = '0134398', stone = '0067546', lavender = '0134705', sage = '0079327', cream = '0136330'
const powder = '0139071', ironRail = '0083338', peach = '0077688', buff = '0141102', green = '0103666'
const fan = '0133518', yellow = '0137870', taraval = '0127758', santiago = '0136291'

// A few bays have a different crown and window treatment from the
// adjoining room, even on the matching pairs either side of the drive.
function parapet(w: Wall, h: PairHouse, id: string) {
  const x = w.len / 2, top = h.peak
  if (id === grooves || id === cobalt) {
    const color = id === grooves ? 0xcfc6b0 : 0x305097
    for (let j = -3; j <= 3; j++) {
      const lift = (4 - Math.abs(j)) * 0.081
      w.ledge(h.paint, x + j * 0.45, top + lift / 2, 0.46, lift, 0.22, -0.06)
      w.ledge(color, x + j * 0.45, (h.eave + top + lift - 2.82) / 2, id === grooves ? 0.11 : 0.032,
        top + lift - h.eave + 2.82, 0.074, 0.035)
    }
  }
  if (id === taraval) {
    for (let j = 0; j < 11; j++)
      w.ledge(ivory, x, top - 0.91 + 0.087 * j, 0.15 + 0.065 * j, 0.094, 0.16, 0.046)
    w.ledge(ivory, x, h.eave - 0.32, 3.03, 0.146, 0.37, 0.21)
  }
  if (id === vent || id === fan) {
    const y = h.eave + 0.17
    if (id === vent) {
      for (let i = 0; i < 6; i++) w.ledge(iron, x, y + i * 0.098, 0.48, 0.066, 0.134, 0.059)
    } else {
      const pt = (j: number) => w.pt(x + 0.47 * Math.cos(j * Math.PI / 14), y + 0.47 * Math.sin(j * Math.PI / 14), 0.094)
      for (let j = 0; j < 14; j++) {
        w.b.triangle('flat', 0x412e26, w.pt(x, y, 0.094), pt(j), pt(j + 1))
        w.b.rod(0x673f2e, pt(j), pt(j + 1), 0.077)
        if (j % 2 === 0) w.b.rod(0x957b61, pt(j), w.pt(x, y, 0.108), 0.034)
      }
    }
  }
}

function rooms(w: Wall, main: Wall, other: Wall, id: string, h: PairHouse) {
  const { eave, trim } = h
  const y = eave - 2.36
  const width = id === taraval || id === yellow ? 2.34 : [blush, butter, olive, powder, grooves].includes(id) ? 1.32 :
    [fan, lavender, vent, peach].includes(id) ? 1.96 : 1.56
  const span = [ironRail, fan, powder, peach].includes(id) ? 2.71 :
    [santiago, taraval, yellow].includes(id) ? 1.59 : 2.31
  const center = main.len / 2, x = other.len / 2
  parapet(main, h, id)
  if ([stone, lattice, olive, sage].includes(id)) {
    const color = id === stone ? 0xd8d4ce : id === lattice ? 0x879299 : 0x999a82
    for (const face of [main, other]) {
      const dense = id === stone || id === lattice
      for (let j = 0; j < (dense ? 19 : 6); j++)
        face.ledge(color, face.len / 2, eave - j * (dense ? 0.15 : 0.47), face.len, 0.029, 0.055, 0.024)
    }
  }
  if (id === sage) other.ledge(h.paint, x, y + 1.51, span, 0.056, 0.054, 0.163)
  if (id === yellow) for (const face of [main, other])
    for (let j = 0; j < 19; j++) face.ledge(0xd8cf80, face.len * (j + 0.5) / 19,
      eave - 1.41, 0.018, 2.84, 0.045, 0.023)
  windowPane(main, center, y, width, id === mint || id === sage ? 1.61 : 1.85, width > 1.8 ? 3 : 2, 0.111, trim)
  windowPane(other, x, y, span, id === yellow ? 1.65 : 1.93, span > 2.51 || id === powder ? 4 : 3, 0.083, trim)
  if (id === stone || id === sage) {
    const face = id === stone ? other : main
    const bars = id === stone ? 13 : 9
    const size = id === stone ? span : width
    const height = id === stone ? 1.93 : 1.61
    for (let i = 1; i <= bars; i++)
      face.ledge(trim, face.len / 2 + size * (i / (bars + 1) - 0.5), y + height / 2, 0.031, height, 0.045, 0.21)
  }
  if (id === blush || id === butter || id === ivoryHouse || id === green || id === lavender || id === yellow)
    shutters(main, y, width, id === blush ? 0xb8887d : id === butter ? 0xeee079 : ivory, id === blush || id === green)
  if (id === yellow || id === santiago) shutters(other, y, span, ivory, true)
  if (id === ironRail || id === peach || id === buff)
    balcony(other, span + 0.28, y - 0.08, iron, false)
  if ([powder, olive, taraval].includes(id)) {
    const face = id === taraval ? main : other, x = face.len / 2, span = id === taraval ? width : 2.31
    for (let j = 1; j < 6; j++) face.ledge(ivory, x, y + j * 0.31, span, 0.024, 0.04, 0.208)
    for (let j = 1; j < 8; j++) face.ledge(ivory, x + (j - 4) * span / 8, y + 0.92, 0.024, 1.82, 0.04, 0.21)
  }
  if ([lime, ivoryHouse, butter, mint, lavender, cream, blush, green, stone].includes(id)) {
    for (const sign of [-1, 1]) main.ledge(h.paint, center + sign * 1.23, eave - 3.01, 0.25, 0.27, 0.42, -0.14)
  }
  if ([lime, cobalt, powder, butter, ivoryHouse, green, blush, mint, fan, lattice, cream, lavender, stone].includes(id)) {
    const top = h.peak + 0.38
    const color = id === butter ? 0xeade84 : h.paint
    w.ledge(color, w.len / 2, top - 1.03, 0.71, 2.06, 0.86, -1.59)
    w.ledge(color, w.len / 2, top, 0.82, 0.096, 0.97, -1.59)
    w.b.post(iron, ...w.pt(w.len / 2, top, -1.59), 0.26, 0.13)
  }
}

function forecourt(w: Wall, id: string, parts: Part[], near: boolean) {
  if (id === grooves || id === butter || id === sage || id === cream || id === powder) {
    const right = id === grooves, u = right ? 7.31 : 0.31
    const depth = right || id === butter ? 4.67 : 1.36
    const y = w.b.at(...point(w, u, depth))
    block(w, parts, u, 0.34, depth, depth + 0.02, y - 0.51, y + 0.41, 0x934f3c, 0x864f3f)
    if (near) {
      for (let j = 0; j < 4; j++) w.ledge(0xb88c76, u, y + 0.115 * j, 0.37, 0.016, depth + 0.036, depth / 2)
      if (right) for (const d of [1, 2.4, 3.59]) shrub(w, u - 0.38, d, 0.89)
    }
  }
  if (id === lime || id === cobalt || id === butter || id === blush || id === ironRail || id === buff || id === fan) {
    const tall = id === buff || id === blush
    const xs = id === ironRail || id === buff ? [0.56] : id === fan ? [3.42] : id === blush ? [6.89] : [4.05, 6.96]
    for (const u of xs) {
      const d = id === blush ? 1.89 : 1.18, y = w.b.at(...point(w, u, d))
      block(w, parts, u, 0.13, d, 0.13, y - 0.26, y + (tall ? 2.86 : 1.52), 0x634c39)
      if (near) for (let j = 0; j < 9; j++) {
        const a = j * 2.61, x = u + 0.49 * Math.sin(a), z = d + 0.46 * Math.cos(a)
        const h = tall ? 2.23 + 0.14 * j : id === cobalt ? 0.42 + 0.19 * j : 0.85 + 0.1 * j
        if (id === cobalt) w.b.rod(0x524433, w.pt(u, y + 0.68 * h, d - 0.06), w.pt(x, y + h, z), 0.049)
        const s = tall ? 1.23 : id === fan ? 1.07 : id === cobalt || id === butter ? 0.67 : 0.86
        w.b.solid('crown', j % 2 ? 0x28452c : 0x364d31, ...w.pt(x, y + h, z), s, s * 0.87, s)
      }
    }
  }
  if (id === santiago) for (const d of [0.23, 3.58]) {
    const u = w.len - 0.07, y = w.b.at(...point(w, u, d))
    block(w, parts, u, 0.135, d + 0.07, 0.14, y - 0.36, 34.93, 0x654a34)
  }
  if (!near) return
  if (id === sage || id === lattice || id === santiago || id === yellow || id === green || id === cream || id === stone) {
    for (const x of plantPositions(id)) shrub(w, x, 0.95, id === stone || id === yellow ? 0.79 : 1.36)
  }
  if (id === santiago) {
    w.ledge(0x654a34, w.len - 0.07, 34.91, 0.16, 0.16, 3.81, 1.82)
    for (let j = 0; j < 9; j++)
      w.b.solid('crown', j % 2 ? 0x973741 : 0x823440, ...w.pt(w.len - 0.21, 35 + 0.14 * Math.sin(j), 0.46 * j), 0.73, 0.52, 0.65)
  }
}

function plantPositions(id: string) {
  if (id === lattice) return [7.17]
  if (id === yellow || id === green) return [3.31, 7.14]
  return [0.48, 3.23]
}

function lower(w: Wall, h: PairHouse, id: string) {
  const { garage, door, enamel, span } = h
  const path = id === grooves ? 0xb49475 : id === sage ? 0xb4aba0 : 0xbfb3a3
  const style = id === blush || id === vent || id === fan || id === ironRail ? 'round' :
    id === green ? 'point' : [cobalt, stone, lattice, yellow, butter, grooves, sage].includes(id) ? 'cross' : 'bars'
  const y = pairEntry(w, h, style, path)
  if (id === grooves) {
    const y = w.b.at(...point(w, garage, 0))
    driveway(w, garage, h.cut, h.reach, path, span + 0.22)
    w.face('flat', 0x857d70, garage - span / 2, y, span, 2.29, 0.046)
    for (const s of [-1, 1]) {
      w.face('flat', 0xcfc5ac, garage + s * span / 4 - span / 4 + 0.045, y, span / 2 - 0.09, 2.21, 0.066)
      w.ledge(iron, garage + s * 0.136, y + 1.21, 0.045, 0.16, 0.066, 0.107)
    }
  } else {
    const color = [cobalt, lime, lavender, sage, powder, peach].includes(id) ? h.paint :
      id === cream ? 0xce9575 : id === fan ? 0xa78356 : id === yellow ? ivory : id === blush ? 0xd7b9a6 : enamel
    const lights = [lattice, stone, lavender, charcoal].includes(id) ? 0 : [ironRail, taraval, green].includes(id) ? 2 : 3
    const floor = pairDrive(w, h, color, id === ivoryHouse ? 0 : lights, path)
    if (id === ivoryHouse) for (const sign of [-1, 1])
      windowPane(w, garage + 0.78 * sign, floor + 1.36, 0.73, 0.45, 1, 0.168, enamel)
    if (id === sage) driveway(w, door + 1.24, door + 1.24, h.reach, 0x994e3b, 0.25)
  }
  if (id === lattice) for (const a of [-1, 1]) for (let j = -4; j <= 4; j++) {
    const x = door - 1.19, left = Math.max(-0.57, -1.09 + j * 0.27), right = Math.min(0.57, 1.09 + j * 0.27)
    const pt = (u: number) => w.pt(x + u, y + 1.12 + a * (u - j * 0.27), 0.086)
    w.b.rod(ivory, pt(left), pt(right), 0.038)
  }
  if (id === cobalt || id === powder) {
    w.ledge(ivory, door + 1.06, y + 2.21, 0.28, 0.13, 0.11, 0.083)
    w.ledge(iron, door + 1.06, y + 1.77, 0.14, 0.25, 0.13, 0.079)
  }
}

export function santiago42West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const tile = id === blush ? 0x846454 : id === fan || id === yellow ? 0x433b3b : 0x676766
  const { w, main, other } = pairedRooms(b, lot, parts, h, tile, h.paint,
    [peach, buff, ironRail, fan, yellow].includes(id) ? 'slope' : 'hip')
  forecourt(w, id, parts, near)
  if (near) {
    if (id === yellow) {
      const base = h.eave - 6.33
      const left = h.door - h.width / 2 - 0.059, right = h.door + h.width / 2 + 0.059
      w.face('flat', ivory, 0, base, left, 3.46, 0.015)
      w.face('flat', ivory, right, base, w.len - right, 3.46, 0.015)
      w.face('flat', ivory, left, base + 2.82, right - left, 0.64, 0.075)
      w.ledge(ivory, w.len / 2, h.eave - 2.89, w.len, 0.24, 0.17, 0.04)
    }
    rooms(w, main, other, id, h)
    lower(w, h, id)
    if (id === santiago) {
      const side = new Wall(b, ...p[3], ...p[4])
      for (const x of [0.98, 4.92, 7.91]) windowPane(side, x, h.eave - 2.41, 1.48, 1.92, 2, 0.063)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
