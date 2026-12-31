import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { driveway } from './forestView'
import { gallery, meshFence, pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0138435', { anchor: -8767.85, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf5f4ee,
    paint: 0x948174, roof: 'hip', eave: 32.06, peak: 33.27, door: 1.9, garage: 5.51, cut: 6.1, reach: 4.67,
    enamel: 0xf1efe6, span: 2.35, width: 2.17, recess: .32 }],
  ['0124081', { anchor: -8768.65, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x323e49,
    paint: 0xabb4bb, roof: 'flat', eave: 32.2, peak: 32.55, door: 1.91, garage: 5.74, cut: 6.61, reach: 3.7,
    enamel: 0x898b90, span: 2.37, width: 2.72, recess: 2.15 }],
  ['0132582', { anchor: -8769.42, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfaf6ea,
    paint: 0xd6c5a3, roof: 'gable', eave: 32.41, peak: 33.87, door: 2.1, garage: 5.81, cut: 6.36, reach: 4.66,
    enamel: 0xf0e8dc, span: 2.43, width: 2.23, recess: .51 }],
  ['0106561', { anchor: -8773.06, count: 4, edge: 2, outline: 'plain', trim: 0x5c696b,
    paint: 0xdedccf, roof: 'hip', eave: 32.4, peak: 33.78, door: 5.71, garage: 2.36, cut: 2.46, reach: 5.13,
    enamel: 0x55666a, span: 2.45, width: 1.76, recess: 0 }],
  ['0114411', { anchor: -8774.43, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x624f45,
    paint: 0xeadfd0, roof: 'flat', eave: 32.46, peak: 32.98, door: 5.53, garage: 2.14, cut: 3.89, reach: 6.02,
    enamel: 0x816859, span: 2.28, width: 1.57, recess: 0 }],
  ['0112942', { anchor: -8775.75, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf8f6ef,
    paint: 0x76776e, roof: 'hip', eave: 32.55, peak: 33.89, door: 5.63, garage: 2.05, cut: 3.77, reach: 6.7,
    enamel: 0xe9ecea, span: 2.44, width: 1.56, recess: .39 }],
  ['0107826', { anchor: -8776.47, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x272e2f,
    paint: 0x87917b, roof: 'gable', eave: 32.71, peak: 34.12, door: 5.86, garage: 2.47, cut: 3.85, reach: 6.7,
    enamel: 0xe9e6d6, span: 2.35, width: 1.56, recess: .5 }],
  ['0104358', { anchor: -8776.0, count: 8, edge: 6, outline: 'plain', trim: 0xf4f1e9,
    paint: 0xdfb185, roof: 'slope', eave: 32.61, peak: 33.76, door: 2.41, garage: 5.73, cut: 6.43, reach: 6.84,
    enamel: 0xb58a6f, span: 2.28, width: 1.42, recess: 0 }],
  ['0119175', { anchor: -8778.34, count: 4, edge: 2, outline: 'plain', trim: 0xf6f5f1,
    paint: 0xe3e2e8, roof: 'flat', eave: 32.77, peak: 33.19, door: 6.61, garage: 3.07, cut: 3.35, reach: 7.36,
    enamel: 0xf1f2f0, span: 2.4, width: 1.28, recess: 5.11 }],
  ['0107283', { anchor: -8778.98, count: 4, edge: 2, outline: 'plain', trim: 0xf5f5ef,
    paint: 0x99a48a, roof: 'gable', eave: 32.84, peak: 35.18, door: 6.98, garage: 3.28, cut: 3.53, reach: 6.79,
    enamel: 0x768369, span: 2.48, width: 1.31, recess: 5.18 }],
  ['0113449', { anchor: -8779.84, count: 4, edge: 2, outline: 'plain', trim: 0xece7df,
    paint: 0x9a9087, roof: 'hip', eave: 32.95, peak: 34.41, door: 6.86, garage: 3.26, cut: 3.64, reach: 6.91,
    enamel: 0x84796c, span: 2.43, width: 1.32, recess: 5.17 }],
  ['0075989', { anchor: -8780.58, count: 8, edge: 6, outline: 'plain', trim: 0xad5449,
    paint: 0xc2c2a4, roof: 'flat', eave: 33.08, peak: 33.51, door: 6.57, garage: 3.28, cut: 3.12, reach: 6.94,
    enamel: 0xa44b45, span: 2.43, width: 1.29, recess: 5.16 }],
  ['0113109', { anchor: -8781.31, count: 4, edge: 2, outline: 'plain', trim: 0x3f4147,
    paint: 0xeeeee5, roof: 'hip', eave: 33.17, peak: 34.09, door: 6.84, garage: 3.38, cut: 3.38, reach: 6.92,
    enamel: 0xe6e4da, span: 2.35, width: 1.32, recess: 5.08 }],
  ['0111271', { anchor: -8782.15, count: 4, edge: 2, outline: 'plain', trim: 0xf4f4f1,
    paint: 0xa2a5a6, roof: 'flat', eave: 33.24, peak: 33.58, door: 6.71, garage: 3.21, cut: 3.17, reach: 6.92,
    enamel: 0xf3f2ec, span: 2.37, width: 1.28, recess: 5.2 }],
  ['0139738', { anchor: -8780.2, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x49282b,
    paint: 0xdacfc1, roof: 'hip', eave: 33.72, peak: 34.91, door: 2.04, garage: 5.91, cut: 6.49, reach: 6.58,
    enamel: 0x7e232a, span: 2.53, width: 1.45, recess: .25 }],
  ['0119258', { anchor: -8781.0, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0xf4e9dc,
    paint: 0xe69184, roof: 'gable', eave: 33.67, peak: 35.05, door: 1.94, garage: 5.62, cut: 6.4, reach: 6.8,
    enamel: 0x293934, span: 2.4, width: 1.42, recess: .26 }],
  ['0142466', { anchor: -8781.76, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x6c6a5e,
    paint: 0xe4e0d3, roof: 'gable', eave: 33.82, peak: 35.22, door: 2, garage: 5.77, cut: 6.39, reach: 6.82,
    enamel: 0xa4a494, span: 2.44, width: 1.48, recess: .39 }],
  ['0113192', { anchor: -8782.54, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe9f0e5,
    paint: 0xcce5b9, roof: 'gable', eave: 33.92, peak: 35.36, door: 1.93, garage: 5.76, cut: 6.19, reach: 6.76,
    enamel: 0x8baa6f, span: 2.47, width: 1.48, recess: .35 }],
  ['0139834', { anchor: -8783.29, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe6e7e3,
    paint: 0x78899d, roof: 'hip', eave: 33.83, peak: 34.84, door: 1.85, garage: 5.64, cut: 5.74, reach: 6.46,
    enamel: 0xd9dada, span: 2.44, width: 1.35, recess: .32 }],
  ['0142785', { anchor: -8784.1, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf9f5eb,
    paint: 0xab9687, roof: 'hip', eave: 33.82, peak: 35, door: 1.76, garage: 5.55, cut: 6.31, reach: 6.84,
    enamel: 0xe5e3d9, span: 2.44, width: 1.38, recess: .39 }],
  ['0138913', { anchor: -8784.92, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf8f7f0,
    paint: 0xedd2c0, roof: 'flat', eave: 33.8, peak: 34.26, door: 1.97, garage: 5.96, cut: 6.11, reach: 6.75,
    enamel: 0xf2efee, span: 2.52, width: 1.44, recess: .32 }],
  ['0141958', { anchor: -8785.68, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf1eee6,
    paint: 0xefeee9, roof: 'gable', eave: 33.76, peak: 35.3, door: 1.98, garage: 5.91, cut: 5.76, reach: 6.83,
    enamel: 0xefeeea, span: 2.52, width: 1.44, recess: .65 }],
  ['0103785', { anchor: -8754.6, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0xf1f1ed,
    paint: 0x657080, roof: 'flat', eave: 31.94, peak: 32.36, door: 2.24, garage: 6.38, cut: 6.27, reach: 3.51,
    enamel: 0x5a6373, span: 2.55, width: 2.2, recess: 1.84 }],
  ['0143887', { anchor: -8786.49, count: 4, edge: 2, end: 3, outline: 'plain', project: 'left', trim: 0xe3ca9c,
    paint: 0x714e4a, roof: 'flat', eave: 33.75, peak: 34.2, door: 1.79, garage: 5.56, cut: 5.95, reach: 6.69,
    enamel: 0x553329, span: 2.46, width: 1.44, recess: .45 }],
])

export const quintara42WestSite = (id: string) => homes.has(id)

const cedar = '0138435', mist = '0124081', sand = '0132582', porch = '0106561', cream = '0114411'
const smoke = '0112942', olive = '0107826', apricot = '0104358', lilac = '0119175', sage = '0107283'
const stone = '0113449', khaki = '0075989', chalk = '0113109', gray = '0111271', red = '0139738'
const coral = '0119258', white = '0142466', mint = '0113192', blue = '0139834', taupe = '0142785'
const peach = '0138913', pearl = '0141958', quintara = '0103785', rivera = '0143887'

const landings = new Map([
  [lilac, 29.89], [sage, 29.97], [stone, 30.02], [khaki, 30.15], [chalk, 30.23], [gray, 30.32],
])

// Stop the roof at the inner stair wall. The six flights have different
// landing levels even where two houses share a party wall.
function stairHouse(w: Wall, h: PairHouse, id: string, parts: Part[], y: number, near: boolean, access?: Access) {
  const { eave, trim, garage, paint, peak, recess = 0 } = h
  const front = panel(w, 0, h.door - h.width / 2 - 0.06, 0)
  roomRoof(front, parts, h, h.roof, id === stone ? 0x494846 : 0x676565)
  const cap = id === sage ? peak - 0.04 : peak + (id === khaki ? 1.21 : 0.92)
  block(w, parts, 0.42, 0.79, 0.22, 0.78, id === khaki ? y - 0.15 : eave - 0.31, cap, paint)
  avenueSteps(panel(w, 0, w.len, -recess), h, y, 3.94, recess, near, access, 1, id === gray ? 0xb8704d : 0x918577)
  if (!near) return
  w.ledge(id === khaki ? trim : ivory, 0.42, cap - 0.07, 0.92, 0.14, 0.87, -0.16)
  if (id === sage) {
    w.ledge(ivory, front.len / 2, y, front.len, 0.16, 0.21, 0.081)
    for (const x of [1.99, 4.47]) {
      windowPane(front, x, y + 0.46, 1.22, 1.91, 2, 0.08, trim)
      for (let j = 0; j < 11; j++) front.ledge(ivory, x - 0.88, y + 0.55 + j * 0.17, 0.46, 0.16, 0.09, 0.086)
    }
    for (const x of [garage - 1.55, garage + 1.55]) for (const s of [-1, 1]) for (let i = 0; i < 2; i++)
      w.b.rod(ivory, w.pt(x + 0.21 * s, y - 2.78 + 1.29 * i, 0.11), w.pt(x - 0.21 * s, y - 1.49 + 1.29 * i, 0.11), 0.068)
    for (let i = -12; i <= 12; i++) {
      const height = (peak - eave) * (1 - Math.abs(i) / 13)
      front.ledge(0x777f69, front.len * (0.5 + i / 26), eave + height / 2, 0.041, height, 0.06, 0.042)
    }
    return
  }
  const center = id === khaki ? 4.23 : garage
  const width = id === khaki ? 2.27 : id === stone ? 2.52 : 2.82
  windowPane(front, center, y + 0.47, width, 1.98, id === chalk ? 2 : 3, 0.086, id === stone ? ivory : trim)
  if (id === lilac || id === gray)
    balcony(panel(front, center - 1.65, center + 1.65, 0), 3.24, y + 0.18, ivory, false)
  if (id === stone || id === khaki) {
    const color = id === stone ? 0x383b4b : 0xaf5248
    for (const sign of id === stone ? [-1, 1] : [-1]) for (let i = 0; i < 12; i++)
      front.ledge(color, center + sign * (width / 2 + 0.27), y + 0.55 + i * 0.163, 0.48, 0.15, 0.079, 0.11)
  }
  if (id === khaki) w.ledge(trim, front.len / 2, peak - 0.06, front.len, 0.12, 0.2, 0.079)
}

function facade(w: Wall, l: Wall, r: Wall, id: string, h: PairHouse) {
  const { trim, eave, paint, peak } = h
  const y = eave - 2.43
  if (id === cedar) for (const face of [l, r]) for (let j = 0; j < 15; j++)
    face.ledge(0x67544c, face.len / 2, eave - 0.11 - j * 0.19, face.len, 0.031, 0.04, 0.027)
  if (id === mist || id === sand || id === quintara) {
    const face = id === quintara ? r : l
    for (let j = 0; j < 18; j++) face.ledge(id === quintara ? 0xa9b0c1 : id === sand ? 0xcbbb99 : 0x959da6,
      face.len * (j + 0.5) / 18, eave - 1.43, 0.027, 2.86, 0.04, 0.022)
    if (id !== sand) w.ledge(0x434e5b, w.len / 2, peak - 0.04, w.len + 0.14, 0.19, 1.27, 0.54)
  }
  const a = id === apricot || id === porch ? 1.82 : id === rivera ? 1.96 : 2.57
  const c = id === quintara || id === porch || id === olive || id === cream || id === smoke ? 1.54 : 1.98
  const x = l.len / 2 - (id === rivera ? 0.48 : 0)
  const frame = id === olive || id === white ? ivory : trim
  windowPane(l, x, y, a, id === cedar || id === sand || id === taupe || id === rivera ? 2.18 : 1.95, a > 2 || id === rivera ? 3 : 2, 0.071, frame)
  windowPane(r, r.len / 2, y, c, 1.82, 2, 0.061, frame)
  if (id === apricot) {
    gallery(w, eave, trim)
    // Paired porch posts, shutter panels and diagonal rail inserts.
    for (const u of [0.58, w.len / 2 - 0.36, w.len / 2 + 0.36, w.len - 0.58])
      w.ledge(trim, u, eave - 1.41, 0.12, 2.82, 0.12, 0.81)
    for (const face of [l, r]) for (const sign of [-1, 1])
      face.ledge(trim, face.len / 2 + sign * 1.12, y + 0.95, 0.34, 1.96, 0.084, 0.09)
    for (const u of [w.len / 4, 3 * w.len / 4]) for (const sign of [-1, 1])
      w.b.rod(trim, w.pt(u - sign * 0.53, eave - 2.71, 0.86),
        w.pt(u + sign * 0.53, eave - 1.89, 0.86), 0.058)
    for (const u of [h.door - 0.61, h.door, h.door + 0.61])
      w.ledge(trim, u, eave - 4.58, 0.048, 2.02, 0.07, 0.15)
  }
  if (id === porch || id === olive) {
    balcony(l, id === porch ? l.len : 2.89, y - 0.34, id === porch ? trim : ivory, id === olive)
    if (id === porch) {
      for (const u of [0.19, l.len - 0.2]) w.ledge(trim, u, eave - 1.4, 0.094, 2.78, 0.11, 0.57)
      for (const s of [-1, 1]) l.ledge(trim, l.len / 2 + 1.14 * s, y + 0.95, 0.36, 1.95, 0.08, 0.066)
    }
  }
  if (id === sand || id === taupe || id === peach) {
    const x = h.door
    const y0 = w.b.at(...point(w, x, 0))
    for (let i = -2; i <= 2; i++) for (const sign of [-1, 1])
      w.b.rod(id === peach ? iron : ivory, w.pt(x + i * 0.22, y0 + 0.28, 0.19 - (h.recess ?? 0)),
        w.pt(x + i * 0.22 + sign * 0.18, y0 + 2.03, 0.19 - (h.recess ?? 0)), 0.034)
  }
  if (id === cream) for (const face of [l, r]) face.ledge(paint, face.len / 2, y + 2, 2.61, 0.14, 0.46, 0.21)
  if (id === coral || id === olive) {
    const face = id === olive ? r : l
    for (let j = 0; j < 7; j++) face.ledge(iron, face.len / 2, eave + 0.22 + j * 0.08, 0.32, 0.05, 0.09, 0.07)
    if (id === coral) face.ledge(paint, face.len / 2, peak - 0.41, 0.87, 0.88, 0.42, -0.1)
  }
  if (id === white || id === mint) {
    const color = id === mint ? 0x80986d : trim
    roundel(l, x, eave + 0.61, 0.19, 14, 0.121)
    balcony(r, 2.68, y - 0.2, color, true)
    for (let j = 0; j < 16; j++) {
      const height = (peak - eave) * (1 - Math.abs((j - 7.5) / 8))
      l.ledge(id === mint ? 0x99b775 : 0xd8d5c5, l.len * (j + 0.5) / 16, eave + height / 2, l.len / 16 - 0.012, height, 0.033, 0.031)
    }
  }
  if (id === rivera) for (const face of [l, r]) for (let j = 0; j < 3; j++)
    face.ledge(trim, face.len / 2, eave - j * 0.136, face.len, 0.079, 0.18, 0.091)
  if (id === red || id === blue) r.ledge(id === red ? 0x833931 : ivory, r.len / 2, y - 0.19, c + 0.14, 0.14, 0.42, 0.15)
}

function yard(w: Wall, h: PairHouse, id: string, parts: Part[], near: boolean) {
  if (id === quintara) {
    const color = 0x77736b
    for (const x of [w.len + 0.16, w.len + 2.71]) yardFence(w, parts, x, h.reach, near, color)
    meshFence(panel(w, w.len + 0.16, w.len + 2.71, h.reach), parts, near, color)
  }
  if (id === chalk) for (const u of [0.72, 5.18]) {
    const d = u < 1 ? 0.86 : 1.55
    const y = w.b.at(...point(w, u, d))
    block(w, parts, u, 0.19, d + 0.095, 0.19, y - 0.32, y + 2.84, 0x594334)
    if (near) for (let j = 0; j < 5; j++) w.b.solid('crown', 0x2f4326,
      ...w.pt(u + Math.sin(j * 2.38) * 0.48, y + 0.67 + j * 0.58, d), 0.86, 1.02, 0.92)
  }
  if (id === cedar || id === quintara) {
    const d = id === cedar ? 0.79 : 2.06
    for (const u of id === cedar ? [0.43, 3.65] : [0.51, 3.99]) {
      const y = w.b.at(...point(w, u, d))
      block(w, parts, u, 0.91, d, d, y - 0.26, y + (id === cedar ? 0.43 : 0.27), id === cedar ? 0x923833 : 0x955d47, 0x60473b)
    }
  }
  if (!near) return
  if ([gray, smoke, cream, sage, lilac, rivera].includes(id)) {
    const centers = id === rivera ? [0.39, 3.43] : landings.has(id) ? [0.63, 5.19] : [3.78]
    for (const x of centers) {
      shrub(w, x, 0.79, id === gray ? 1.57 : 0.85)
    }
  }
  if (id === gray) {
    for (const u of [0.81, 5.34]) driveway(w, u, u, h.reach, 0x689148, 1.37)
    for (let j = 0; j < 6; j++) w.b.solid('crown', j % 2 ? 0x8c3058 : 0x612453,
      ...w.pt(0.63 + 0.22 * Math.sin(j * 2.4), h.eave - 5.54 + j * 0.31, 0.82), 0.91, 0.91, 0.83)
  }
  if (id === peach) {
    w.ledge(ivory, 3.02, h.eave - 4.59, 0.41, 0.26, 0.18, 0.13)
    shrub(w, 3.75, 0.51, 1.05)
  }
  if (id === stone || id === khaki) for (const x of id === khaki ? [0.96] : [1.03, 5.21]) {
    const y = w.b.at(...point(w, x, 0.55))
    w.ledge(0x974836, x, y + 0.072, 1.41, 0.21, 1.12, 0.55)
    shrub(w, x, 0.68, id === stone ? 0.51 : 0.92)
  }
  if ([mint, white, coral, red, blue].includes(id)) {
    for (const x of [0.61, 3.23]) {
      const height = id === mint ? 2.73 : id === blue && x < 1 ? 1.86 : 0.96
      shrub(w, x, 0.94, height)
      if (id === red || id === white) for (let j = 1; j < 4; j++) shrub(w, x, 0.92 + j * 0.77, 0.83)
    }
  }
}

export function quintara42West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const level = landings.get(id)
  let w: Wall
  if (level !== undefined) {
    w = streetShell(b, lot, parts, h)
    stairHouse(w, h, id, parts, level, near, access)
  } else {
    const tile = [olive, apricot, coral, taupe, pearl].includes(id) ? 0x825546 :
      id === blue || id === smoke ? 0x454950 : id === porch ? 0x576968 : 0x837b71
    const pair = pairedRooms(b, lot, parts, h, tile, id === quintara ? 0xb4bccc : h.paint,
      id === sand || id === mint || id === taupe ? 'hip' : 'slope', id === apricot ? 0.92 : 0)
    w = pair.w
    if (near) {
      facade(w, pair.l, pair.r, id, h)
      const style = [mist, quintara, cedar, sand, peach, rivera, taupe, white].includes(id)
        ? 'bars' : id === porch || id === mint ? 'cross' : 'round'
      pairEntry(w, h, style)
      if (id === rivera || id === quintara) {
        const edge = id === rivera ? 1 : 3
        const side = new Wall(b, ...p[edge], ...p[edge + 1])
        for (const x of [1.55, 5.23, 10.25]) windowPane(side, x, h.eave - 2.43, 1.35, 1.92, 2, 0.06, h.trim)
        windowPane(side, 6.4, h.eave - 4.81, 1.17, 1.36, 2, 0.07, h.trim)
      }
    }
  }
  yard(w, h, id, parts, near)
  if (near) {
    const fill = id === gray ? 0xe8cb4a : id === olive ? 0x6d3f34 : id === smoke ? 0x655f59 : id === mint ? 0xc7dcaf :
      id === apricot || id === khaki || id === taupe || id === coral ? h.paint :
      [mist, porch, cream, blue, white].includes(id) ? 0xdad7cf : h.enamel
    const solid = [cream, taupe, olive, apricot, quintara, mist, stone, rivera, white].includes(id)
    const lights = solid ? 0 : id === sage || id === lilac || id === smoke ? 4 : 3
    pairDrive(w, h, fill, lights, id === red ? 0xa27462 : 0xbdb4a7)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
