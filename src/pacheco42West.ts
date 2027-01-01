import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { meshFence, pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0140322', { anchor: -8748.1, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x672d32,
    paint: 0xe8c376, roof: 'gable', eave: 30.04, peak: 31.41, door: 1.85, garage: 5.81, cut: 5.54, reach: 7.12,
    enamel: 0x6c3030, span: 2.41, width: 1.46, recess: 0 }],
  ['0141285', { anchor: -8748.88, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeee8e2,
    paint: 0xd2bfb0, roof: 'flat', eave: 30.17, peak: 30.79, door: 2.03, garage: 5.78, cut: 5.49, reach: 7.23,
    enamel: 0x6b4539, span: 2.39, width: 1.52, recess: .27 }],
  ['0141348', { anchor: -8749.59, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf5f3ef,
    paint: 0xbcb8b0, roof: 'gable', eave: 30.37, peak: 31.94, door: 1.83, garage: 5.67, cut: 5.96, reach: 7.02,
    enamel: 0xe6e3da, span: 2.38, width: 1.57, recess: 0 }],
  ['0052690', { anchor: -8750.47, count: 16, edge: 14, outline: 'plain', project: 'left', trim: 0x703438,
    paint: 0xedeff0, roof: 'flat', eave: 30.33, peak: 30.89, door: 1.94, garage: 5.78, cut: 5.52, reach: 7.15,
    enamel: 0x743535, span: 2.49, width: 1.44, recess: 0 }],
  ['0143502', { anchor: -8751.12, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe8e9e6,
    paint: 0xa0aab0, roof: 'hip', eave: 30.54, peak: 31.34, door: 1.91, garage: 5.55, cut: 5.41, reach: 6.97,
    enamel: 0xf1edeb, span: 2.42, width: 1.67, recess: .36 }],
  ['0141894', { anchor: -8741.03, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf1efeb,
    paint: 0xeee2bd, roof: 'flat', eave: 30.55, peak: 30.98, door: 1.94, garage: 5.59, cut: 6.03, reach: 6.58,
    enamel: 0xe2d4ae, span: 2.42, width: 1.34, recess: 0 }],
  ['0142340', { anchor: -8752.76, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x554238,
    paint: 0xc1b8aa, roof: 'gable', gambrel: true, eave: 30.57, peak: 32.09, door: 2.13, garage: 5.62, cut: 5.63, reach: 6.98,
    enamel: 0x4c3530, span: 2.43, width: 1.43, recess: 0 }],
  ['0139985', { anchor: -8753.48, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xefefec,
    paint: 0xe6e5e1, roof: 'hip', eave: 30.75, peak: 31.87, door: 2.08, garage: 5.73, cut: 5.73, reach: 6.9,
    enamel: 0xe4dfda, span: 2.49, width: 1.41, recess: 0 }],
  ['0143343', { anchor: -8754.41, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf0e9dc,
    paint: 0xcec0b1, roof: 'gable', gambrel: true, eave: 30.74, peak: 32.21, door: 1.87, garage: 5.48, cut: 5.59, reach: 7.04,
    enamel: 0xb39a88, span: 2.35, width: 1.39, recess: 0 }],
  ['0108462', { anchor: -8743.83, count: 10, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0x734139,
    paint: 0xe5d5b7, roof: 'flat', eave: 30.88, peak: 31.43, door: 1.86, garage: 5.63, cut: 4.86, reach: 7.21,
    enamel: 0x783734, span: 2.42, width: 1.53, recess: 0 }],
  ['0139579', { anchor: -8755.91, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf5f1eb,
    paint: 0xc6baa7, roof: 'gable', eave: 31.05, peak: 32.87, door: 1.87, garage: 5.67, cut: 5.81, reach: 7.28,
    enamel: 0xbbb1a3, span: 2.46, width: 1.39, recess: 0 }],
  ['0092427', { anchor: -8760.68, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe7ded9,
    paint: 0xc6b39e, roof: 'hip', eave: 30.96, peak: 32.32, door: 1.76, garage: 5.64, cut: 5.64, reach: 6.95,
    enamel: 0xb08871, span: 2.46, width: 1.46, recess: .32 }],
  ['0094040', { anchor: -8761.44, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf3f3ef,
    paint: 0xbaddb2, roof: 'hip', eave: 31.07, peak: 32.43, door: 1.78, garage: 5.49, cut: 5.27, reach: 6.97,
    enamel: 0xe9e7e0, span: 2.48, width: 1.41, recess: 0 }],
  ['0093222', { anchor: -8762.26, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe8ede7,
    paint: 0xc2d0cc, roof: 'hip', eave: 31.21, peak: 32.68, door: 1.94, garage: 5.47, cut: 4.83, reach: 6.94,
    enamel: 0x946043, span: 2.47, width: 1.39, recess: 0 }],
  ['0091099', { anchor: -8763.05, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe9e5e1,
    paint: 0xf1efea, roof: 'hip', eave: 31.27, peak: 32.69, door: 1.94, garage: 5.63, cut: 5.65, reach: 7.03,
    enamel: 0xf0efec, span: 2.43, width: 1.56, recess: 0 }],
  ['0092282', { anchor: -8763.87, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe6d9c5,
    paint: 0xe1cfb1, roof: 'hip', eave: 31.38, peak: 32.58, door: 2.03, garage: 5.71, cut: 5.74, reach: 7.12,
    enamel: 0xc4a189, span: 2.43, width: 1.64, recess: 0 }],
  ['0102056', { anchor: -8764.61, count: 6, edge: 2, end: 5, outline: 'plain', project: 'left', trim: 0xf5f2ec,
    paint: 0xc4bab0, roof: 'flat', eave: 31.43, peak: 31.93, door: 1.92, garage: 5.52, cut: 4.7, reach: 7.18,
    enamel: 0xeae5db, span: 2.44, width: 1.62, recess: 0 }],
  ['0089007', { anchor: -8764.68, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe7e5e3,
    paint: 0xcdcbd9, roof: 'hip', eave: 31.55, peak: 33.09, door: 1.93, garage: 5.69, cut: 5.38, reach: 6.25,
    enamel: 0x7b6c79, span: 2.53, width: 1.56, recess: 0 }],
  ['0091848', { anchor: -8764.38, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf6f1ec,
    paint: 0xe0d7b8, roof: 'hip', eave: 31.69, peak: 32.93, door: 2.41, garage: 5.92, cut: 5.3, reach: 5.12,
    enamel: 0xe9e4d4, span: 2.53, width: 1.67, recess: 0 }],
  ['0088730', { anchor: -8749.49, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf1eee9,
    paint: 0xb5a381, roof: 'hip', eave: 31.78, peak: 33.21, door: 2.35, garage: 5.81, cut: 6.24, reach: 4.75,
    enamel: 0xf3ebde, span: 2.5, width: 1.91, recess: .33 }],
  ['0116139', { anchor: -8750.59, count: 4, edge: 0, outline: 'plain', trim: 0xecebdf,
    paint: 0xb3bfd4, roof: 'hip', eave: 31.78, peak: 32.91, door: 6.16, garage: 3.15, cut: 2.95, reach: 5.13,
    enamel: 0xe3e2e2, span: 2.48, width: 1.36, recess: 5.1 }],
  ['0112959', { anchor: -8751.57, count: 4, edge: 0, outline: 'plain', trim: 0xe9e4dc,
    paint: 0xe6c799, roof: 'flat', eave: 31.7, peak: 32.41, door: 6.91, garage: 3.37, cut: 3.51, reach: 5.08,
    enamel: 0xece3d9, span: 2.51, width: 1.37, recess: 5.15 }],
  ['0105468', { anchor: -8765.85, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x453f3f,
    paint: 0xbcaea9, roof: 'hip', eave: 31.54, peak: 32.77, door: 11.05, garage: 5.88, cut: 5.64, reach: 4.83,
    enamel: 0xe7e3cb, span: 2.49, width: 1.43, recess: 0 }],
  ['0143837', { anchor: -8736.59, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xeeece8,
    paint: 0xacb3a4, roof: 'flat', eave: 29.79, peak: 30.27, door: 5.71, garage: 2.11, cut: 3.22, reach: 7.12,
    enamel: 0xa0a59c, span: 2.38, width: 1.34, recess: 0 }],
])

export const pacheco42WestSite = (id: string) => homes.has(id)
const pacheco = '0143837', yellow = '0140322', clay = '0141285', pearl = '0141348', wine = '0052690'
const gray = '0143502', cream = '0141894', brown = '0142340', white = '0139985', almond = '0143343'
const arch = '0108462', truss = '0139579', coffee = '0092427', mint = '0094040', wood = '0093222'
const snow = '0091099', buff = '0092282', oyster = '0102056', lilac = '0089007', ivoryGate = '0091848'
const stone = '0088730', blue = '0116139', peach = '0112959', quintara = '0105468'

function windows(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { eave, trim } = h, y = eave - 2.4
  const broad = [yellow, clay, pearl, wine, gray, white, arch]
  const leftWidth = broad.includes(id) ? 2.59 : [pacheco, cream, brown, truss].includes(id) ? 2.25 : id === mint ? 1.17 : 1.58
  const rightWidth = id === stone || id === mint ? 2.22 : id === pacheco ? 1.48 : 1.94
  const x = l.len / 2, z = r.len / 2
  const hue = id === brown || id === arch ? ivory : trim
  windowPane(l, x, y, leftWidth, 2.03, leftWidth > 2 ? 3 : 2, 0.06, hue)
  windowPane(r, z, y, rightWidth, 1.81, id === gray ? 3 : 2, 0.06, hue)
  if (id === gray || id === pacheco || id === ivoryGate || id === oyster) balcony(l, leftWidth + 0.29, y, id === pacheco ? iron : ivory, false)
  if ([yellow, clay, cream, white, coffee, wood, snow, buff, oyster, lilac].includes(id)) {
    const width = id === lilac ? r.len - 0.15 : rightWidth + 0.27
    const color = id === yellow ? trim : id === coffee ? iron : ivory
    balcony(r, width, y - 0.16, color, [clay, white, snow, buff, lilac].includes(id))
    if (id === lilac) for (let j = 0; j < 22; j++)
      r.ledge(color, z - width / 2 + j * width / 21, y + 0.29, 0.043, 0.92, 0.045, 0.55)
  }
  if (id === quintara) for (const face of [l, r]) {
    const width = face === l ? leftWidth : rightWidth
    face.ledge(ivory, face.len / 2, y - 0.05, width + 0.25, 0.082, 0.22, 0.09)
    for (let i = 0; i < 6; i++) face.ledge(0x726d67, face.len / 2, y + 1.08 + i * 0.113, width - 0.21, 0.031, 0.036, 0.14)
  }
  if (id === cream) for (const s of [-1, 1]) for (let i = 0; i < 10; i++)
    l.ledge(iron, x + s * 0.91, y + 0.09 + i * 0.196, 0.47, 0.161, 0.063, 0.131)
  if (id === yellow || id === pearl) {
    const color = id === yellow ? 0x7e4141 : ivory
    w.b.triangle('flat', color, l.pt(0, eave, 0.148), l.pt(x, h.peak, 0.148), l.pt(l.len, eave, 0.148))
    roundel(l, x, eave + 0.61, 0.21, 16, 0.19)
    for (let j = 0; j < 21; j++) l.ledge(color, (j + 0.5) * l.len / 21, eave, 0.159, 0.18, 0.086, 0.166)
  }
  if (id === brown || id === almond) {
    const roof = 0x7f5d50, y1 = eave + (h.peak - eave) * 0.72
    w.b.quad('flat', roof, l.pt(0, eave, 0.13), l.pt(l.len, eave, 0.13),
      l.pt(l.len - 0.5, y1, 0.13), l.pt(0.5, y1, 0.13))
    w.b.triangle('flat', roof, l.pt(0.5, y1, 0.13), l.pt(l.len - 0.5, y1, 0.13), l.pt(x, h.peak, 0.13))
    for (let j = 0; j < 6; j++)
      l.ledge(0x63483d, x, eave + j * 0.177, l.len - j * 0.17, 0.029, 0.037, 0.166)
    for (const side of [-1, 1]) for (let j = 0; j < 6; j++)
      l.ledge(h.paint, x + side * (x - 0.22), eave - 0.26 - j * 0.45, 0.41, 0.42, 0.135, 0.078)
    r.ledge(0x774339, z, y - 0.073, rightWidth + 0.17, 0.113, 0.23, 0.125)
  }
  if (id === truss) {
    w.b.rod(ivory, l.pt(x, eave, 0.16), l.pt(x, h.peak, 0.16), 0.072)
    for (const s of [-1, 1])
      w.b.rod(ivory, l.pt(x, eave, 0.16), l.pt(x + s * 1.14, eave + 0.56, 0.16), 0.077)
  }
  if (id === wine || id === cream) {
    for (const face of [l, r]) face.ledge(0x8a4136, face.len / 2, h.peak - (face === l ? 0.05 : 0.33), face.len, 0.09, 0.14, 0.07)
    l.ledge(0x8a4136, x, eave + 0.21, 0.19, 0.45, 0.13, 0.074)
    if (id === wine) l.ledge(trim, x, eave - 2.86, l.len, 0.175, 0.19, 0.06)
  }
  if (id === clay) {
    r.face('flat', 0x967060, 0, eave - 2.91, r.len, 3.25, 0.018)
    l.ledge(0xeee8e2, x, eave - 2.92, l.len, 0.15, 0.19, 0.06)
    for (let j = 0; j < 10; j++) l.ledge(0xa55c49, 0.78 + 0.24 * j, eave + 0.18, 0.208, 0.23, 0.33, 0.16)
    for (const u of [0.38, l.len - 0.38]) l.ledge(0x967060, u, eave + 0.33, 0.74, 0.87, 0.37, 0.08)
  }
  if (id === arch) for (const s of [-1, 1])
    for (const offset of [0, 0.14]) w.b.rod(h.paint, l.pt(x, h.peak + 0.47 - offset, 0.055),
      l.pt(x + s * 1.58, h.peak - offset, 0.055), 0.106)
}

function openings(w: Wall, h: PairHouse, id: string) {
  const { garage, enamel, door, trim } = h
  const grid = [yellow, clay, wine, brown, coffee, ivoryGate, stone, peach].includes(id)
  const fill = id === clay ? 0xdacdbc : grid ? h.paint : enamel
  const y = pairDrive(w, h, fill, [pacheco, cream, almond, buff, arch, wood, quintara].includes(id) ? 0 : 3,
    id === pacheco || id === gray ? 0x79897e : id === wine || id === white ? 0xb77368 : 0xb6aa99, id === gray || id === clay ? 3 : 2)
  if (id === quintara) {
    roundel(w, 2.39, y + 1.46, 0.51, 18, 0.09)
    for (const s of [-1, 1]) w.ledge(ivory, 2.39, y + 1.46 + s * 0.15, 1.03, 0.044, 0.036, 0.15)
  } else if (id !== peach && id !== blue) {
    const style = [pearl, white, mint, buff, oyster, stone].includes(id) ? 'cross' :
      [pacheco, brown, lilac, ivoryGate].includes(id) ? 'round' : 'bars'
    pairEntry(w, h, style, id === pacheco || id === gray ? 0x829184 : 0xb3a796)
    if (id === wine || id === gray) for (const s of [-1, 1])
      w.ledge(id === wine ? trim : h.paint, door + s * (h.width / 2 + 0.049), y + 1.16, 0.118, 2.35, 0.157, 0.069)
  }
  if ([pearl, oyster].includes(id)) for (const sign of [-1, 1]) {
    const x = garage + 0.59 * sign
    for (let j = -4; j <= 4; j++) w.b.rod(iron, w.pt(x, y + 1.81, 0.16),
      w.pt(x + j * 0.128, y + 2.07 - j * j * 0.013, 0.16), 0.044)
  }
  if ([gray, white, ivoryGate, stone, oyster, buff].includes(id)) for (const sign of [-1, 1]) {
    const u = garage + sign * 1.54
    for (const [color, d, z] of [[ivory, 0.141, 0.12], [iron, 0.091, 0.14]])
      w.b.quad('flat', color, w.pt(u - d, y + 1.57, z), w.pt(u, y + 1.57 - d, z),
        w.pt(u + d, y + 1.57, z), w.pt(u, y + 1.57 + d, z))
  }
}

function corner(b: Batch, lot: Building, w: Wall, parts: Part[], h: PairHouse, near: boolean) {
  const { p } = lot
  const side = new Wall(b, ...p[1], ...p[2])
  if (lot.id === pacheco) {
    if (near) for (const u of [2.27, 5.69, 9.87]) windowPane(side, u, h.eave - 2.35, 1.29, 1.77, 2, 0.06)
    return
  }
  const fence = panel(w, 0, 4.6, h.reach)
  const color = 0x8c8984
  for (const x of [0.08, 4.6]) yardFence(w, parts, x, h.reach, near, color)
  meshFence(fence, parts, near, color)
  block(side, parts, 6.79, 0.79, 0.037, 0.73, h.eave - 0.46, h.peak + 0.53, h.paint)
  if (!near) return
  gate(side, h.door, h.width, iron, true)
  for (const u of [2.31, 5.56, 8.73, 13.62])
    windowPane(side, u, h.eave - 2.36, u === 8.73 ? 0.77 : 1.21, 1.86, 2, 0.06, h.trim)
  for (const u of [0.77, 3.87]) {
    const y = b.at(...point(w, u, 0))
    for (let j = 0; j < 6; j++) b.solid('crown', 0x303f27,
      ...w.pt(u, y + 0.32 + j * 0.46, 0.85), 0.82 + 0.13 * j, 1.19, 1.32)
  }
}

function garden(w: Wall, h: PairHouse, id: string, parts: Part[], near: boolean) {
  const { reach } = h
  if (id === clay || id === wine) {
    const x = id === clay ? w.len - 0.14 : 0.13
    const y = w.b.at(...point(w, x, 0))
    w.ledge(0x9c5647, x, y + 0.078, 0.26, 0.29, reach, reach * 0.5)
    if (near) for (let i = 0; i < 6; i++) shrub(w, x + (id === clay ? -0.46 : 0.52), 0.74 + i, 0.97)
  }
  if (near) {
    if (id === pacheco || id === stone || id === ivoryGate || id === lilac)
      shrub(w, w.len / 2, 0.76, id === lilac ? 2.07 : 1.24)
    if (id === cream || id === gray) for (let i = 0; i < 5; i++) shrub(w, 0.44, 0.72 + i, i === 1 ? 2.14 : 0.91)
    if (id === yellow) for (const x of [0.23, 3.65]) shrub(w, x, 0.67, 1.5)
    if (id === arch || id === almond) shrub(w, 3.66, 0.88, 1.54)
  }
  if (id === peach || id === blue) {
    const x = 0.79, d = 0.94
    const y = w.b.at(...point(w, x, d))
    block(w, parts, x, 0.184, d + 0.092, 0.184, y - 0.3, y + 2.36, 0x624938)
    if (near) for (let j = 0; j < 6; j++) w.b.solid('crown', id === blue ? 0x693c39 : 0x385132,
      ...w.pt(x + Math.cos(2.5 * j) * 0.49, y + 0.55 + j * 0.37, d), 1.07, 0.99, 1.06)
  }
}

function recessed(w: Wall, parts: Part[], h: PairHouse, lightBlue: boolean, near: boolean, access?: Access) {
  const width = h.door - h.width / 2 - 0.06, inset = h.recess ?? 0
  const front = panel(w, 0, width, 0)
  roomRoof(front, parts, h, h.roof, 0x65584f)
  block(w, parts, 0.44, 0.83, 0.18, 0.73, h.eave - 0.29, h.peak + 0.87, h.paint)
  avenueSteps(panel(w, 0, w.len, -inset), h, lightBlue ? 28.83 : 28.76, 3.94, inset, near, access, 1, 0x746456)
  if (near) {
    windowPane(front, h.garage, h.eave - 2.53, 2.99, 2.13, 3, 0.07)
    balcony(panel(front, h.garage - 1.66, h.garage + 1.66, 0), 3.18, h.eave - 2.75, ivory, lightBlue)
    w.ledge(h.paint, 0.44, h.peak + 0.81, 0.92, 0.14, 0.91, -0.19)
  }
}

export function pacheco42West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  let wall: Wall
  if (id === peach || id === blue) {
    wall = streetShell(b, lot, parts, h)
    recessed(wall, parts, h, id === blue, near, access)
  } else {
    const tile = [yellow, stone, ivoryGate, buff, brown, almond].includes(id) ? 0x8a5c49 :
      [lilac, quintara, white, wood, gray].includes(id) ? 0x46444a : 0x776e63
    const { w, l, r } = pairedRooms(b, lot, parts, h, tile, id === clay ? 0x967060 : h.paint, h.roof === 'hip' ? 'hip' : 'slope')
    wall = w
    if (near) windows(w, l, r, h, id)
    if (id === quintara || id === pacheco) corner(b, lot, w, parts, h, near)
  }
  garden(wall, h, id, parts, near)
  if (near) openings(wall, h, id)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
