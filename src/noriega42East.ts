import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony } from './rowHouse'
import { gallery, pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0151545', { anchor: -8656.63, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe0dacc,
    paint: 0x98856a, roof: 'hip', eave: 31.05, peak: 32.24, door: 5.77, garage: 1.97, cut: 1.68, reach: 4.31,
    enamel: 0x917f69, span: 2.54, width: 1.46, recess: 0 }],
  ['0155121', { anchor: -8666.4, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x653637,
    paint: 0xa9998c, roof: 'gable', eave: 31.18, peak: 32.61, door: 1.73, garage: 5.34, cut: 4.75, reach: 4.51,
    enamel: 0x8d3435, span: 2.63, width: 1.51, recess: 0 }],
  ['0154166', { anchor: -8658.1, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x57463e,
    paint: 0x81776e, roof: 'flat', eave: 31.2, peak: 31.77, door: 6.16, garage: 2.03, cut: 1.53, reach: 4.43,
    enamel: 0x5a4b42, span: 2.51, width: 1.54, recess: 0.43 }],
  ['0153499', { anchor: -8667.78, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x898c95,
    paint: 0xe2e1e1, roof: 'gable', eave: 31.34, peak: 33.09, door: 1.99, garage: 5.47, cut: 5.54, reach: 4.51,
    enamel: 0x707e8e, span: 2.48, width: 1.64, recess: 0 }],
  ['0155164', { anchor: -8659.55, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xefede7,
    paint: 0xb7ad99, roof: 'hip', eave: 31.37, peak: 32.37, door: 5.34, garage: 1.86, cut: 1.6, reach: 4.44,
    enamel: 0x635951, span: 2.47, width: 1.48, recess: 0 }],
  ['0124315', { anchor: -8660.35, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf2ece4,
    paint: 0xc9b5a2, roof: 'flat', eave: 31.41, peak: 31.89, door: 1.94, garage: 5.31, cut: 4.76, reach: 4.22,
    enamel: 0xd9d6d2, span: 2.43, width: 1.39, recess: 0 }],
  ['0154210', { anchor: -8670.4, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf3eee5,
    paint: 0xd1b291, roof: 'hip', eave: 31.36, peak: 32.71, door: 5.44, garage: 2.1, cut: 1.24, reach: 4.43,
    enamel: 0xc1b49b, span: 2.53, width: 1.47, recess: 0 }],
  ['0154562', { anchor: -8661.8, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x383744,
    paint: 0xdedfea, roof: 'hip', eave: 31.5, peak: 32.83, door: 1.87, garage: 5.11, cut: 4.26, reach: 4.41,
    enamel: 0xe9e8e5, span: 2.41, width: 1.74, recess: 0 }],
  ['0153456', { anchor: -8671.89, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe5dfd9,
    paint: 0xc5beb8, roof: 'gable', eave: 31.64, peak: 33.36, door: 5.22, garage: 1.99, cut: 1.42, reach: 4.47,
    enamel: 0xc6beb3, span: 2.48, width: 1.49, recess: 0 }],
  ['0129210', { anchor: -8660.33, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x73393b,
    paint: 0xdbd0c3, roof: 'hip', eave: 31.6, peak: 32.48, door: 1.85, garage: 5.35, cut: 4.63, reach: 4.33,
    enamel: 0xc5bbac, span: 2.37, width: 1.36, recess: 0 }],
  ['0098993', { anchor: -8661.68, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xece8df,
    paint: 0xafcbbb, roof: 'slope', eave: 31.55, peak: 32.77, door: 1.77, garage: 5.72, cut: 4.82, reach: 3.65,
    enamel: 0xdbdcd4, span: 2.47, width: 1.56, recess: 0 }],
  ['0141295', { anchor: -8674.12, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0x4b4338,
    paint: 0x81815b, roof: 'gable', eave: 31.66, peak: 33.23, door: 5.72, garage: 1.91, cut: 2.4, reach: 4.29,
    enamel: 0xdcd5bd, span: 2.59, width: 1.79, recess: 0 }],
  ['0143883', { anchor: -8664.03, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0x3c5048,
    paint: 0xd0c6b1, roof: 'gable', eave: 31.39, peak: 32.87, door: 5.32, garage: 1.69, cut: 1.82, reach: 4.71,
    enamel: 0x394841, span: 2.46, width: 1.41, recess: 0 }],
  ['0043207', { anchor: -8664.84, count: 12, edge: 10, outline: 'plain', project: 'right', trim: 0x274638,
    paint: 0xebe8e0, roof: 'hip', eave: 31.52, peak: 32.63, door: 5.37, garage: 1.95, cut: 1.81, reach: 4.71,
    enamel: 0x214338, span: 2.42, width: 1.83, recess: 0 }],
  ['0101458', { anchor: -8676.52, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf3efe6,
    paint: 0xe0e1ae, roof: 'flat', eave: 31.47, peak: 32.01, door: 2.23, garage: 5.73, cut: 5.34, reach: 4.54,
    enamel: 0xe9e5d7, span: 2.49, width: 1.42, recess: 0 }],
  ['0079129', { anchor: -8664.53, count: 10, edge: 8, outline: 'plain', project: 'right', trim: 0x944f42,
    paint: 0xd89385, roof: 'hip', eave: 31.63, peak: 32.77, door: 1.88, garage: 5.59, cut: 5.52, reach: 4.26,
    enamel: 0x773738, span: 2.48, width: 1.44, recess: 0.36 }],
  ['0127286', { anchor: -8665.27, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x676263,
    paint: 0xbdb3a6, roof: 'gable', eave: 31.65, peak: 32.97, door: 1.8, garage: 5.28, cut: 4.94, reach: 4.27,
    enamel: 0x646873, span: 2.41, width: 1.46, recess: 0 }],
  ['0098957', { anchor: -8665.98, count: 12, edge: 10, outline: 'plain', trim: 0xedebe3,
    paint: 0x8c9186, roof: 'slope', eave: 31.74, peak: 32.69, door: 1.97, garage: 5.47, cut: 5.36, reach: 3.81,
    enamel: 0xe5e3de, span: 2.54, width: 1.43, recess: 0 }],
  ['0081273', { anchor: -8681.77, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x7797cd,
    paint: 0xcbb599, roof: 'hip', eave: 31.92, peak: 33.16, door: 1.94, garage: 5.57, cut: 3.66, reach: 2.73,
    enamel: 0xcbb9a3, span: 2.5, width: 1.48, recess: 0 }],
  ['0081489', { anchor: -8682.56, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xe4cbaa,
    paint: 0xb5a597, roof: 'flat', eave: 31.98, peak: 32.87, door: 1.84, garage: 5.47, cut: 4.32, reach: 2.96,
    enamel: 0x46292a, span: 2.49, width: 1.73, recess: 0 }],
  ['0152729', { anchor: -8674.83, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xbfcfda,
    paint: 0xe5e7ed, roof: 'hip', eave: 31.95, peak: 33.05, door: 1.91, garage: 5.65, cut: 5.91, reach: 1.91,
    enamel: 0xc8d6e4, span: 2.44, width: 1.47, recess: 0 }],
  ['0153620', { anchor: -8675.7, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf5efe6,
    paint: 0xe8e4e2, roof: 'flat', eave: 31.92, peak: 32.54, door: 6.21, garage: 2.03, cut: 1.99, reach: 1.92,
    enamel: 0xe6e0d8, span: 2.54, width: 1.45, recess: 0 }],
  ['0153833', { anchor: -8676.51, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe2dfd9,
    paint: 0xcbbfae, roof: 'gable', eave: 31.96, peak: 33.67, door: 1.74, garage: 5.51, cut: 4.27, reach: 1.79,
    enamel: 0xe6e2dc, span: 2.54, width: 1.29, recess: 0 }],
  ['0152792', { anchor: -8686.26, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xe5efe6,
    paint: 0x9ac8a9, roof: 'hip', eave: 31.9, peak: 33.32, door: 1.98, garage: 5.69, cut: 5.5, reach: 1.65,
    enamel: 0xc0d5c4, span: 2.52, width: 1.42, recess: 0 }],
])

export const noriega42EastSite = (id: string) => homes.has(id)
const noriega = '0151545', stone = '0155121', chestnut = '0154166', white = '0153499', buff = '0155164'
const sand = '0124315', apricot = '0154210', ice = '0154562', cream = '0153456', brick = '0129210'
const mint = '0098993', olive = '0141295', tan = '0143883', green = '0043207', lime = '0101458'
const pink = '0079129', gray = '0127286', veranda = '0098957', blue = '0081273', brown = '0081489'
const snow = '0152729', silver = '0153620', beige = '0153833', ortega = '0152792'

function yard(w: Wall, parts: Part[], h: PairHouse, id: string, near: boolean) {
  const { reach } = h
  if (id === noriega) {
    for (const x of [0.12, w.len - 0.1]) {
      const y = w.b.at(...point(w, x, 0))
      block(w, parts, x, 0.19, reach, reach, y - 0.48, y + 1.03, 0xb29a75)
    }
  }
  if (id === blue || id === snow || id === ortega) yardFence(w, parts, w.len - 0.077, reach, near, 0x7e7a73)
  if (id === mint) block(w, parts, 4.16, 0.57, -2.61, 0.61, h.eave - 0.18, h.peak + 0.71, 0xcac1b3)
  if (id === white || id === buff) {
    const tall = id === white, x = tall ? 0.83 : 6.41, v = tall ? 1.29 : 5.49
    const y = w.b.at(...point(w, x, v))
    block(w, parts, x, 0.22, v + 0.11, 0.22, y - 0.37, y + 2.53, 0x624734)
    if (near) {
      for (let j = 0; j < 4; j++) {
        const span = tall ? 1.68 - 0.32 * j : 0.64 + 0.13 * Math.sin(j)
        w.b.solid('crown', tall ? 0x304336 : 0x698252, ...w.pt(x + j * 0.04, y + (tall ? 1.46 : 2.34) + j * 0.58, v), span, 1.39, span)
      }
      if (!tall) w.ledge(0x815c48, x, y + 0.09, 0.84, 0.17, 0.98, v)
    }
  }
  if (id === veranda) {
    const y = w.b.at(...point(w, 3.59, 1.57))
    block(w, parts, 3.59, 0.26, 1.7, 0.26, y - 0.34, y + 2.47, 0x644837)
    if (near) for (let j = 0; j < 5; j++)
      w.b.solid('crown', j % 2 ? 0x324b2a : 0x415530, ...w.pt(2.65 + j * 0.47, y + 2.27 + Math.cos(j) * 0.23, 1.58), 1.31, 1.65, 1.34)
  }
  if (!near) return
  if (id === brick) {
    w.ledge(0x954e41, 3.44, h.eave - 5.79, 1.39, 0.38, 0.93, 0.52)
    shrub(w, 3.45, 0.51, 0.82)
  }
  if ([stone, chestnut, white, sand, cream, mint, silver, beige, pink].includes(id)) {
    const tall = [stone, white, sand, cream, beige, pink].includes(id)
    for (const x of [h.door - 1.28, h.door + 1.28]) {
      if ((id === beige || id === pink) && x < h.door || id === white && x > h.door) continue
      shrub(w, x, 0.61, tall ? 2.14 : 1.06)
    }
  }
  if (id === ice || id === snow || id === olive) shrub(w, 3.48, 0.84, 0.96)
  if (id === chestnut || id === beige) {
    for (let j = 0; j < 5; j++)
      shrub(w, w.len - 0.29, 0.25 + j * (reach - 0.56) / 4, id === chestnut ? 0.42 : 0.78)
  }
}

// Lay the stone courses to either side of each opening. The garage and
// gate remain unobstructed at ground level.
function courses(w: Wall, x: number, span: number, y: number, bottom: number, height: number, red: boolean) {
  const step = red ? 0.115 : 0.25, unit = red ? 0.33 : 0.74
  for (let i = 0; i < Math.floor(height / step); i++) {
    const z = y + step * i
    for (let u = i % 2 ? -unit / 2 : 0; u < w.len; u += unit) {
      const a = Math.max(0, u), b = Math.min(w.len, u + unit)
      if (z > y + bottom - step && z < y + height - 0.28 && a < x + span / 2 && b > x - span / 2) continue
      const accent = (i + Math.floor(u * 4)) % 3
      const color = red ? [0x843a35, 0x9e5148, 0x74332d] : [0x8e7d71, 0xbcb0a1, 0xb0a295]
      w.face('flat', color[Math.abs(accent)], a + 0.007, z, b - a - 0.013, step - 0.015, 0.019)
    }
  }
}

function openings(w: Wall, id: string, h: PairHouse) {
  const { garage, enamel, width, door, span, eave } = h
  const infill = [green, tan, white].includes(id) ? 0xe2dfd9 : id === olive ? 0x634638 :
    id === gray ? 0x948881 : id === veranda ? 0x989b99 : id === ortega ? 0x8aa190 : enamel
  const lights = [noriega, apricot, sand, ice, pink, snow, silver, blue].includes(id)
  const path = id === stone ? 0xb9615b : 0xc1b7a6
  const y = pairDrive(w, h, infill, lights ? 2 : 0, path)
  const style = [noriega, apricot, ortega].includes(id) ? 'point' :
    [white, sand, mint, brown].includes(id) ? 'cross' :
    [chestnut, ice, green, lime, pink, veranda, silver].includes(id) ? 'bars' : 'round'
  const floor = pairEntry(w, h, style, id === beige ? 0xa55b4b : path, id === apricot ? ivory : h.paint)
  if (id === stone || id === brick || id === buff) {
    const left = panel(w, 0, w.len / 2, 0), right = panel(w, w.len / 2, w.len, 0)
    const garageLeft = garage < door
    const side = garageLeft ? left : right
    const gate = garageLeft ? right : left
    if (id === brick) w.face('flat', 0xe7daca, 0, y - 0.24, w.len, eave - 2.71 - y, 0.012)
    courses(side, garage - (garageLeft ? 0 : left.len), span + 0.08, y - 0.13, 0, 2.95, id === brick)
    courses(gate, door - (garageLeft ? left.len : 0), width, floor - 0.13, 0, 2.95, id === brick)
  }
  if (id === apricot || id === ortega) for (let j = -4; j <= 4; j++)
    w.ledge(id === apricot ? ivory : 0x736e71, door + j * 0.14, floor + 1.08, 0.03, 2.14, 0.04, 0.173)
  if (id === blue) {
    roundel(w, door + 0.29, floor + 1.17, 0.34, 24, 0.185)
    for (let j = 0; j < 16; j++) {
      const t = j * Math.PI / 8
      w.b.rod(0x746f6b, w.pt(door + 0.29, floor + 1.17, 0.182), w.pt(door + 0.29 + 0.47 * Math.cos(t), floor + 1.17 + 0.46 * Math.sin(t), 0.18), 0.028)
    }
  }
  if (id === ortega || id === beige) for (let j = 0; j < 8; j++)
    w.ledge(0xa8a59e, door, floor + 0.18 + j * 0.25, width - 0.21, 0.035, 0.05, 0.17)
  if (id === stone || id === brown) w.ledge(ivory, garage + 0.62, y + 1.07, 0.42, 0.047, 0.064, 0.134)
  if (id === beige || id === stone) {
    const x = id === beige ? 3.33 : 3.45
    shrub(w, x, 0.79, 2.18)
  }
  if (id === mint) for (const u of [0.29, 1.92, 3.54]) w.ledge(0x914e3b, u, floor + 0.062, 0.085, 0.03, h.reach, h.reach / 2)
  if (id === stone) w.ledge(0xb15f58, 3.63, y + 0.048, 1.82, 0.024, h.reach, h.reach / 2)
}

function windows(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { trim, eave, peak, roof, project } = h
  const main = project === 'right' ? r : l
  const frame = [stone, ice, olive, gray, tan, green, brick].includes(id) ? trim : id === blue ? 0x445570 : ivory
  for (const a of [l, r]) {
    const wide = id === veranda || id === blue && a === r || (a === main && ![blue, pink, chestnut, lime, brown, olive, tan].includes(id)) ||
      (id === olive && a === l)
    const span = wide ? 2.53 : 1.53, mid = a.len / 2, base = eave - (wide ? 2.41 : 2.18)
    if (id === stone) courses(a, mid, span, eave - 2.86, base - eave + 2.86, 2.86, false)
    windowPane(a, mid, base, span, wide ? 2.08 : 1.73, wide ? 3 : 2, 0.066, frame)
    if (a === main && [olive, blue, brown].includes(id)) {
      const paint = id === olive ? 0xbda784 : trim
      for (const s of [-1, 1]) {
        const x = mid + s * (span / 2 + 0.34)
        a.ledge(paint, x, base + 0.85, 0.54, 1.8, 0.073, 0.078)
        for (let k = 0; k < 4; k++) a.ledge(id === blue ? 0x43598b : 0x94765e, x, base + 0.21 + k * 0.41, 0.52, 0.05, 0.05, 0.13)
      }
    }
    if ([chestnut, silver, sand, lime, gray, brown, pink].includes(id))
      a.ledge(trim, mid, id === gray || id === pink ? base - 0.06 : eave - 0.24, span + 0.57, 0.13, 0.33, 0.12)
    if (id === beige && a === l) {
      for (const side of [-1, 1]) a.face('flat', 0x714464, mid + side * 0.36 - 0.31, base + 0.13, 0.62, 1.47, 0.147)
      a.ledge(ivory, mid, base + 0.79, 1.44, 0.088, 0.054, 0.19)
    }
    if ((id === green && a === l) || (id === buff && a === l)) for (let k = 1; k <= 4; k++)
      a.ledge(frame, mid, base + k * 0.33, span, 0.032, 0.041, 0.137)
  }
  if (roof === 'gable') {
    if (id === tan) roundel(main, main.len / 2, eave + 0.56, 0.25, 14, 0.124)
    if (id === olive) for (let k = 0; k < 8; k++)
      main.ledge(iron, main.len / 2, eave + 0.41 + k * 0.09, 0.39, 0.062, 0.07, 0.142)
    if ([stone, gray, beige].includes(id)) for (let k = 1; k < 8; k++) {
      const d = main.len * (1 - k / 8)
      main.ledge(id === stone ? 0x725448 : 0x988b7a, main.len / 2, eave + k * (peak - eave) / 8, d, 0.037, 0.05, 0.125)
    }
  }
  if ([noriega, ortega, blue, snow, silver].includes(id))
    w.ledge(trim, w.len / 2, eave - 0.02, w.len, 0.15, 0.2, 0.09)
  if ([green, tan, pink, lime, silver, chestnut].includes(id))
    balcony(main, id === chestnut ? main.len : id === lime ? 1.82 : 2.49, eave - 2.51,
      [green, tan].includes(id) ? trim : id === pink ? 0x7a5341 : id === lime ? ivory : iron, false)
  if (id === mint) for (const a of [l, r])
    a.ledge(ivory, a.len / 2, eave - 0.087, a.len, 0.11, 0.45, 0.14)
  if (id === sand) balcony(r, 2.57, eave - 2.44, ivory, false)
  if (id === brown) balcony(r, 2.51, eave - 2.51, trim, false)
  if (id === veranda || id === mint) gallery(id === mint ? r : w, eave)
  if (id === blue || id === brown) for (const x of [0.54, main.len - 0.54])
    main.ledge(h.paint, x, eave - 3.05, 0.36, 0.41, 0.43, -0.17)
}

export function noriega42East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const tile = [olive, brick, stone].includes(id) ? 0x785345 : [ortega, apricot].includes(id) ? 0x415449 :
    id === noriega ? 0x927858 : [ice, snow, gray].includes(id) ? 0x716f70 : 0x494646
  const { w, l, r } = pairedRooms(b, lot, parts, h, tile, id === chestnut ? 0x785744 : h.paint,
    id === noriega || id === buff || id === apricot ? 'hip' : 'slope')
  yard(w, parts, h, id, near)
  if (near) {
    windows(w, l, r, h, id)
    openings(w, id, h)
    if (id === noriega || id === ortega) {
      const north = id === noriega
      const side = new Wall(b, ...p[1], ...p[2])
      const x = north ? side.len - 1.43 : 1.43
      windowPane(side, x, h.eave - 2.42, 2.69, 2.04, 3, 0.058)
      windowPane(side, north ? 3.31 : 7.04, h.eave - 2.29, 1.56, 1.8, 2, 0.06)
      for (const u of [2.24, 7.44]) windowPane(side, u, h.eave - 4.94, 0.92, 1.04, 2, 0.068)
      side.ledge(h.trim, side.len / 2, h.eave - 0.06, side.len, 0.16, 0.17, 0.071)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
