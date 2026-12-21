import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { gallery, pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0140360', { anchor: -8698.67, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf5f4ec,
    paint: 0xaebed4, roof: 'hip', eave: 30.32, peak: 31.04, door: 5.99, garage: 2.36, cut: 1.94, reach: 3.34,
    enamel: 0xe1e1db, span: 2.44, width: 2.41, recess: 0 }],
  ['0147516', { anchor: -8699.38, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x383838,
    paint: 0xb6b791, roof: 'flat', eave: 30.4, peak: 30.76, door: 5.71, garage: 2.06, cut: .86, reach: 3.57,
    enamel: 0xc4c1ac, span: 2.42, width: 2.28, recess: 0 }],
  ['0143680', { anchor: -8700.17, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf8f2e7,
    paint: 0xdfd3c3, roof: 'slope', eave: 30.36, peak: 31.05, door: 5.61, garage: 2.05, cut: 2.1, reach: 3.46,
    enamel: 0xdcdad2, span: 2.51, width: 2.43, recess: 0 }],
  ['0143628', { anchor: -8701.0, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x353133,
    paint: 0xe5e4dd, roof: 'hip', eave: 30.47, peak: 31.58, door: 5.79, garage: 2.06, cut: 1.33, reach: 3.4,
    enamel: 0x554b43, span: 2.47, width: 2.34, recess: .38 }],
  ['0147437', { anchor: -8712.51, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xbba894,
    paint: 0xeeeef0, roof: 'flat', eave: 30.51, peak: 30.96, door: 5.59, garage: 1.98, cut: 1.62, reach: 3.41,
    enamel: 0xa28a75, span: 2.38, width: 2.21, recess: 0 }],
  ['0079815', { anchor: -8696.84, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x2c292a,
    paint: 0x82746b, roof: 'flat', eave: 30.66, peak: 31.01, door: 5.67, garage: 2.07, cut: 1.44, reach: 2.85,
    enamel: 0x453d3d, span: 2.44, width: 2.09, recess: 0 }],
  ['0146888', { anchor: -8703.41, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf6f2ea,
    paint: 0xeddfd6, roof: 'gable', eave: 30.59, peak: 32.34, door: 5.71, garage: 2.04, cut: .83, reach: 3.52,
    enamel: 0xd9c7b8, span: 2.43, width: 2.24, recess: 0 }],
  ['0110146', { anchor: -8700.63, count: 4, edge: 2, outline: 'plain', trim: 0x403638,
    paint: 0xb99387, roof: 'flat', eave: 30.62, peak: 31.06, door: 1.72, garage: 5.51, cut: 5.17, reach: 3.85,
    enamel: 0xa88976, span: 2.46, width: 1.44, recess: .44 }],
  ['0109252', { anchor: -8701.31, count: 4, edge: 2, outline: 'plain', trim: 0x25344d,
    paint: 0xa5bfdc, roof: 'slope', eave: 30.78, peak: 31.41, door: 1.62, garage: 5.36, cut: 5.47, reach: 3.96,
    enamel: 0x232e48, span: 2.47, width: 1.36, recess: 0 }],
  ['0131502', { anchor: -8715.05, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x3d473d,
    paint: 0x849f80, roof: 'hip', eave: 30.74, peak: 31.95, door: 1.63, garage: 5.15, cut: 5.19, reach: 4.56,
    enamel: 0x61765e, span: 2.42, width: 1.32, recess: 0 }],
  ['0120933', { anchor: -8702.94, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe4e2df,
    paint: 0x837975, roof: 'gable', eave: 30.81, peak: 32.58, door: 1.84, garage: 5.53, cut: 5.09, reach: 4.62,
    enamel: 0x918780, span: 2.52, width: 1.32, recess: 0 }],
  ['0075783', { anchor: -8703.73, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x3c393c,
    paint: 0xa4cfd1, roof: 'gable', eave: 31.03, peak: 32.43, door: 1.89, garage: 5.68, cut: 5.29, reach: 4.56,
    enamel: 0xebebe6, span: 2.58, width: 1.45, recess: 0 }],
  ['0117693', { anchor: -8704.57, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf3eee8,
    paint: 0x612f79, roof: 'hip', eave: 31.04, peak: 31.96, door: 1.86, garage: 5.54, cut: 4.76, reach: 4.51,
    enamel: 0xf0eee9, span: 2.5, width: 1.44, recess: 0 }],
  ['0081455', { anchor: -8705.31, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf2efea,
    paint: 0xb5ded2, roof: 'hip', eave: 31.12, peak: 32.29, door: 1.88, garage: 5.53, cut: 5.19, reach: 4.46,
    enamel: 0xe7e8e3, span: 2.55, width: 1.5, recess: 0 }],
  ['0118616', { anchor: -8706.08, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf8f3e8,
    paint: 0xe0bb8f, roof: 'gable', eave: 31.18, peak: 32.39, door: 1.75, garage: 5.49, cut: 5.05, reach: 4.45,
    enamel: 0xeeeadd, span: 2.54, width: 1.51, recess: 0 }],
  ['0065777', { anchor: -8701.4, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf4eeee,
    paint: 0xc8b99d, roof: 'hip', eave: 31.26, peak: 32.48, door: 1.71, garage: 5.33, cut: 5.77, reach: 4.53,
    enamel: 0x5a4237, span: 2.48, width: 1.38, recess: 0 }],
  ['0067078', { anchor: -8707.64, count: 8, edge: 6, outline: 'plain', trim: 0xeae6e1,
    paint: 0x97968e, roof: 'slope', eave: 31.31, peak: 31.84, door: 1.78, garage: 5.53, cut: 5.49, reach: 3.78,
    enamel: 0xe2dfd5, span: 2.48, width: 1.42, recess: 0 }],
  ['0047001', { anchor: -8708.4, count: 8, edge: 6, outline: 'plain', trim: 0xefe9e7,
    paint: 0xe9e3da, roof: 'flat', eave: 31.43, peak: 31.77, door: 1.71, garage: 5.32, cut: 5.17, reach: 4.22,
    enamel: 0x712531, span: 2.44, width: 1.36, recess: 0 }],
  ['0118082', { anchor: -8710.15, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xeaece8,
    paint: 0xb6cfb4, roof: 'gable', eave: 31.49, peak: 32.7, door: 1.82, garage: 5.52, cut: 5.64, reach: 3.62,
    enamel: 0xe7e6e3, span: 2.55, width: 1.42, recess: 0 }],
  ['0122265', { anchor: -8711.85, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f4eb,
    paint: 0xe4d5ad, roof: 'hip', eave: 31.59, peak: 32.61, door: 1.96, garage: 5.43, cut: 5.24, reach: 2.66,
    enamel: 0x8f3231, span: 2.53, width: 1.44, recess: 0 }],
  ['0085164', { anchor: -8711.94, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xeee8e1,
    paint: 0xac927b, roof: 'hip', eave: 31.7, peak: 32.94, door: 5.79, garage: 2.18, cut: 1.76, reach: 1.5,
    enamel: 0xf0e9df, span: 2.51, width: 1.72, recess: .41 }],
  ['0117517', { anchor: -8713.83, count: 4, edge: 2, outline: 'plain', trim: 0xeeece6,
    paint: 0x78877f, roof: 'flat', eave: 31.64, peak: 31.89, door: 6.62, garage: 3.17, cut: 1.93, reach: 1.75,
    enamel: 0xd8dcd5, span: 2.47, width: 1.36, recess: 5.12 }],
  ['0111751', { anchor: -8714.92, count: 4, edge: 2, outline: 'plain', trim: 0xeeeeeb,
    paint: 0xbda581, roof: 'hip', eave: 31.67, peak: 32.52, door: 6.79, garage: 3.44, cut: 2.51, reach: 1.68,
    enamel: 0xe3dcd1, span: 2.5, width: 1.31, recess: 5.12 }],
  ['0106673', { anchor: -8729.12, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf8f7f1,
    paint: 0xdedcd5, roof: 'hip', eave: 31.87, peak: 32.98, door: 4.19, garage: 1.89, cut: 2.31, reach: 1.51,
    enamel: 0xe1ddd7, span: 2.4, width: 1.21, recess: 0 }],
])

export const pacheco42EastSite = (id: string) => homes.has(id)

const blue = '0140360', olive = '0147516', cream = '0143680', white = '0143628', chalk = '0147437'
const shingle = '0079815', rose = '0146888', cedar = '0110146', navy = '0109252', sage = '0131502'
const gray = '0120933', ice = '0075783', violet = '0117693', mint = '0081455', gold = '0118616'
const tan = '0065777', stone = '0067078', diamond = '0047001', pistachio = '0118082', scarlet = '0122265'
const cocoa = '0085164', fern = '0117517', sand = '0111751', quintara = '0106673'

function upper(w: Wall, l: Wall, r: Wall, id: string, h: PairHouse) {
  const { eave, trim } = h, half = w.len / 2
  const y = eave - 2.38
  if (id === diamond || id === cedar) {
    const red = id === diamond
    if (red) w.ledge(0x772734, half, eave - 1.39, w.len, 2.86, 0.43, 0.18)
    const band = panel(w, 0, w.len, red ? 0.42 : 0.06)
    windowPane(band, half, y, red ? 6.23 : 5.44, 1.84, 6, 0.03, trim)
    const span = red ? 1.35 : 2.15
    band.ledge(ivory, half, y + 0.91, span, 1.76, 0.04, 0.14)
    if (red) {
      const pt = (x: number, t: number) => band.pt(half + x, y + 0.91 + t, 0.18)
      w.b.quad('flat', 0x782a36, pt(-0.63, 0), pt(0, -0.75), pt(0.63, 0), pt(0, 0.75))
      for (let j = 0; j < 9; j++) for (const s of [-1, 1])
        band.ledge(0x92918a, half + s * 1.89, y + 0.17 + j * 0.187, 2.34, 0.047, 0.04, 0.145)
    } else for (let i = -4; i <= 4; i++) band.ledge(0xcfcac0, half + i * 0.21, y + 0.9, 0.045, 1.71, 0.052, 0.17)
    return
  }
  const porch = id === navy || id === stone
  const wide = [blue, olive, cream, white, chalk, shingle, rose].includes(id)
  const a = porch ? 2.09 : wide ? 3.02 : id === gold ? 2.14 : id === quintara ? 1.76 : 1.47
  const c = [ice, violet, white, cream, stone].includes(id) ? 2.18 : id === cocoa ? 1.28 : 1.97
  windowPane(l, l.len / 2, y, a, a > 2.5 ? 2.06 : 1.82, a > 2.5 ? 3 : 2, 0.056, trim)
  windowPane(r, r.len / 2, y, c, id === quintara ? 2.01 : 1.87, 2, 0.056, trim)
  if (porch) {
    gallery(w, eave, trim)
    for (let i = 0; i < 4; i++) for (const s of [0, 1])
      w.b.rod(trim, w.pt(i * half / 2, eave - 2.7 + s * 0.8, 0.81),
        w.pt((i + 1) * half / 2, eave - 1.9 - s * 0.8, 0.81), 0.072)
  }
  if ([olive, tan].includes(id)) balcony(l, a + 0.12, y, iron, false)
  if ([cream, white, gray, sage, mint, gold, tan, scarlet].includes(id))
    balcony(r, c + 0.32, y - 0.1, [gray, sage, tan].includes(id) ? iron : trim, [white, gold, scarlet].includes(id))
  if (id === gold || id === scarlet) for (const s of [-1, 1])
    for (let j = 0; j < 9; j++) l.ledge(ivory, l.len / 2 + s * 1.21, y + 0.09 + j * 0.2, 0.53, 0.174, 0.12, 0.099)
  if (id === gray || id === pistachio) {
    const face = id === gray ? l : r
    for (let j = 0; j < 6; j++) face.ledge(iron, face.len / 2, eave + 0.22 + j * 0.075, 0.31, 0.05, 0.06, 0.08)
  }
  if (id === rose) {
    for (const u of [0.28, 1.89, 3.49]) l.ledge(0xdabbb2, u, eave - 1.42, 0.13, 2.86, 0.056, 0.04)
    l.ledge(0xdabbb2, l.len / 2, eave - 2.57, l.len, 0.11, 0.062, 0.045)
  }
  if (id === tan) {
    const pt = (i: number) => r.pt(r.len / 2 + Math.cos(i * Math.PI / 14) * 1.41,
      eave + Math.sin(i * Math.PI / 14) * 0.51, 0.072)
    for (let j = 0; j < 14; j++)
      w.b.triangle('flat', h.paint, r.pt(r.len / 2, eave - 0.014, 0.072), pt(j), pt(j + 1))
  }
  if (id === cream || id === shingle || id === quintara) for (const face of [l, r])
    for (let j = 0; j < 14; j++) face.ledge(id === shingle ? 0x685e58 : 0xcac4b9,
      face.len / 2, eave - 0.13 - j * 0.2, face.len, 0.036, 0.05, 0.025)
}

function ground(w: Wall, id: string, h: PairHouse) {
  const { door, garage, enamel, span } = h
  const twoTone = [white, navy, violet, tan, diamond, ice, gold, pistachio, cocoa].includes(id)
  const fill = twoTone ? (enamel === 0x232e48 ? 0xcbd1d5 : id === violet || id === cocoa || id === gold ? h.paint : 0xe0dcd4) : enamel
  const floor = pairDrive(w, h, fill, [shingle, chalk, quintara, rose, mint].includes(id) ? 0 : 3)
  if ([mint, rose, quintara].includes(id)) {
    for (const s of [-1, 1]) {
      const u = garage + s * span * 0.24
      for (let j = -4; j <= 4; j++) w.b.rod(iron, w.pt(u, floor + 1.81, 0.14),
        w.pt(u + j * 0.12, floor + 2.06 - 0.013 * j * j, 0.14), 0.043)
    }
  }
  if ([violet, pistachio, scarlet, cocoa, sand].includes(id)) for (const s of [-1, 1]) {
    const x = garage + s * (span / 2 + 0.29)
    for (const [color, extent, z] of [[ivory, 0.139, 0.128], [iron, 0.084, 0.135]])
      w.b.quad('flat', color, w.pt(x - extent, floor + 1.51, z), w.pt(x, floor + 1.51 - extent, z),
        w.pt(x + extent, floor + 1.51, z), w.pt(x, floor + 1.51 + extent, z))
  }
  if (id === quintara) {
    roundel(w, 5.42, floor + 1.46, 0.58, 8, 0.09)
    for (const s of [-1, 1]) w.ledge(ivory, 5.42 + s * 0.17, floor + 1.46, 0.048, 0.9, 0.05, 0.15)
  } else if (id !== fern && id !== sand) {
    const bars = [blue, olive, white, shingle, cocoa, cedar].includes(id)
    pairEntry(w, h, bars ? 'bars' : id === chalk || id === diamond ? 'cross' : 'round')
    if ([blue, olive, shingle].includes(id)) for (let j = -4; j <= 4; j++) {
      const x = door + j * 0.23
      w.ledge(id === blue ? 0x959aa1 : ivory, x, floor + 1.09, 0.041, 2.16, 0.05, 0.16)
      if (id === blue) w.ledge(0x959aa1, door, floor + 1.12 + j * 0.238, 2.28, 0.035, 0.05, 0.16)
    }
  }
  if ([blue, white, tan, diamond].includes(id))
    for (const x of [0.49, w.len / 2, w.len - 0.37]) w.ledge(0x893f35, x, floor + 0.18, 0.81, 0.45, 0.29, 0.11)
  if ([olive, cream, white, mint, tan, diamond, pistachio, scarlet].includes(id)) shrub(w, w.len / 2, 0.67, id === olive ? 1.53 : 0.86)
}

function frontGarden(w: Wall, h: PairHouse, id: string, parts: Part[], near: boolean) {
  if (id === white) for (const u of [0.09, w.len - 0.09]) yardFence(w, parts, u, h.reach, near, 0x786c60)
  if (id === shingle || id === cedar) {
    const x = id === shingle ? 4.12 : 3.31, d = id === shingle ? 1.57 : 2.51
    const floor = w.b.at(...point(w, x, d))
    block(w, parts, x, 0.24, d + 0.12, 0.24, floor - 0.31, floor + 2.36, 0x634b39)
    if (near) for (let i = -2; i <= 2; i++) w.b.solid('crown', 0x39472c,
      ...w.pt(x + i * 0.53, floor + 2.38 + i * i * 0.061, d), 1.54, 1.47, 1.62)
  }
  if (id === fern && near) for (const x of [0.69, 5.28]) {
    const y = w.b.at(...point(w, x, 0))
    w.b.post(0x695343, ...w.pt(x, y, 0.71), 2.64, 0.081)
    for (let i = 0; i < 6; i++) w.b.solid('crown', 0x3b552c,
      ...w.pt(x + 0.34 * Math.sin(i * 2.42), y + 0.36 + i * 0.47, 0.71), 0.94, 0.89, 0.96)
  }
  if (id === chalk && near) for (const x of [3.73, 5.54]) for (let j = 0; j < 2; j++)
    w.ledge(0x3c3531, x, w.b.at(...point(w, x, 0.7 + 1.6 * j)) + 0.012, 1.14, 0.03, 1.19, 0.7 + 1.6 * j)
}

function corner(b: Batch, lot: Building, w: Wall, h: PairHouse, parts: Part[], near: boolean) {
  const { p } = lot
  const side = new Wall(b, ...p[1], ...p[2]), color = 0x797773
  const fence = panel(w, 3.29, w.len, h.reach)
  const y = b.at(...point(fence, 0, 0))
  for (const u of [3.29, w.len - 0.08]) yardFence(w, parts, u, h.reach, near, color)
  parts.push(volume(fence, fence.len / 2, 0, fence.len, 0.12, y - 0.31, y + 0.99))
  block(side, parts, 6.48, 0.67, 0.025, 0.71, h.eave - 0.37, h.peak + 0.83, h.paint)
  if (!near) return
  gate(side, h.door, h.width, iron, true)
  windowPane(side, 1.27, h.eave - 2.35, 1.7, 1.89, 2, 0.08)
  for (const x of [5.79, 10.17, 12.61]) {
    windowPane(side, x, h.eave - 2.38, 0.98, 1.6, 2, 0.07)
    windowPane(side, x, h.eave - 5.12, 1.03, 1.11, 2, 0.07)
  }
  for (const lift of [0.08, 1]) fence.ledge(color, fence.len / 2, y + lift, fence.len, 0.056, 0.06, 0)
  for (let j = 0; j < 21; j++) for (const sign of [-1, 1])
    b.rod(0x948f84, fence.pt((j + 0.5) * fence.len / 21, y + 0.1, 0),
      fence.pt((j + 0.5) * fence.len / 21 + sign * 0.116, y + 1, 0), 0.025)
}

// The last two stairwells are open to the sky. End the roof at the
// cheek instead of bridging the stair as on the ground-floor recesses.
function stairs(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const w = streetShell(b, lot, parts, h)
  const green = lot.id === fern
  const width = h.door - h.width / 2 - 0.06
  roomRoof(panel(w, 0, width, 0), parts, h, h.roof, 0x923e39)
  block(w, parts, 0.47, 0.85, 0.26, 0.66, h.eave - 0.03, h.peak + 0.94, h.paint)
  const top = green ? 28.8 : 28.93, inset = h.recess ?? 0
  avenueSteps(panel(w, 0, w.len, -inset), h, top, 3.94, inset, near, access, 1, 0x706b65)
  if (near) {
    const x = green ? 4.16 : 3.37
    windowPane(w, x, h.eave - 2.59, green ? 2.12 : 2.94, 2.13, 3, 0.061, h.trim)
    if (green) {
      roundel(w, 2.03, h.eave - 0.88, 0.31, 18, 0.07)
      balcony(panel(w, x - 1.44, x + 1.44, 0), 2.91, h.eave - 2.84, iron, true)
    }
  }
  return w
}

export function pacheco42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const tile = id === scarlet ? 0x994638 : id === cream || id === stone ? 0x876957 :
    [white, mint, gold, pistachio, cocoa].includes(id) ? 0x404046 : 0x716c66
  let wall: Wall
  if (id === fern || id === sand) wall = stairs(b, lot, parts, h, near, access)
  else {
    const { w, l, r } = pairedRooms(b, lot, parts, h, tile, h.paint, [quintara, white, blue].includes(id) ? 'hip' : 'slope', id === navy || id === stone ? 0.95 : 0)
    wall = w
    if (id === shingle || id === cedar) w.ledge(id === shingle ? iron : ivory, w.len / 2, h.peak - 0.06, w.len, 0.12, 1.08, 0.48)
    if (id === diamond) w.ledge(0x772734, w.len / 2, h.peak - 0.18, w.len, 0.39, 0.47, 0.18)
    if (id === quintara) corner(b, lot, w, h, parts, near)
    if (near) upper(w, l, r, id, h)
  }
  frontGarden(wall, h, id, parts, near)
  if (near) ground(wall, id, h)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
