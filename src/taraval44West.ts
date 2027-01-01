import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { bow, iron, ivory, panel, paneled, point, railing, roundel, shell, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { block, projection, sign } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { fanlights, pairDrive, pairEntry, pairedRooms, quoins, shutters, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { pickets } from './escondido'
import { entry } from './judahShops'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'porthole' | 'chimney' | 'bow' | 'arc' | 'veranda' | 'quoins' | 'shutter' | 'lattice'
    | 'gold' | 'mint' | 'fan' | 'vent' | 'balcony' | 'teal' | 'apricot' | 'iron' | 'brick' | 'pink'
}

const homes = new Map<string, Home>([
  ['0111640', { anchor: -9025.74, count: 8, edge: 4, end: 7, outline: 'plain', style: 'porthole', trim: 0xeae5d8,
    paint: 0xe6dfce, roof: 'flat', eave: 27.17, peak: 28.11, door: 2.95, garage: 4.96, cut: 3.94, reach: 7.51,
    enamel: 0xe6e0d6, span: 2.19, width: 1.34, recess: 0.56 }],
  ['0105688', { anchor: -9016.3, count: 6, edge: 2, outline: 'plain', style: 'chimney', trim: 0x3d3834,
    paint: 0xe2ccb4, roof: 'hip', eave: 27.18, peak: 28.45, door: 0.79, garage: 3.83, cut: 4.29, reach: 8.46,
    enamel: 0xe1d2bf, span: 2.42, width: 1.34, recess: 1.52 }],
  ['0062367', { anchor: -9031.78, count: 8, edge: 4, end: 7, outline: 'plain', style: 'bow', trim: 0xf2f4f0,
    paint: 0xadbedb, roof: 'hip', eave: 27.48, peak: 28.16, door: 6.59, garage: 3.98, cut: 4.89, reach: 8.22,
    enamel: 0x273853, span: 2.51, width: 1.34, recess: 1.16 }],
  ['0051308', { anchor: -9035.58, count: 10, edge: 6, end: 9, outline: 'plain', style: 'arc', trim: 0xf9f5ee,
    paint: 0xe6dec8, roof: 'hip', eave: 27.26, peak: 28.74, door: 0.79, garage: 3.38, cut: 3.9, reach: 8.61,
    enamel: 0xa59d89, span: 2.47, width: 1.34, recess: 1.32 }],
  ['0110228', { anchor: -9030.21, count: 6, edge: 4, outline: 'plain', style: 'veranda', trim: 0xc7d9eb,
    paint: 0xc5ae91, roof: 'hip', eave: 27.26, peak: 28.62, door: 0.79, garage: 3.46, cut: 4.03, reach: 9.06,
    enamel: 0x6f5745, span: 2.48, width: 1.34, recess: 1.29 }],
  ['0144105', { anchor: -9027.64, count: 4, edge: 2, outline: 'plain', style: 'quoins', trim: 0xe0ddc8,
    paint: 0xd7d2b5, roof: 'hip', eave: 27.45, peak: 28.96, door: 5.53, garage: 1.92, cut: 3.84, reach: 9.27,
    enamel: 0x413c35, span: 2.57, width: 1.34, recess: 0.87 }],
  ['0094486', { anchor: -9032.33, count: 4, edge: 2, outline: 'plain', style: 'shutter', trim: 0x939f97,
    paint: 0xd5d7bf, roof: 'hip', eave: 27.61, peak: 29.04, door: 5.76, garage: 1.88, cut: 3.55, reach: 9.38,
    enamel: 0x879383, span: 2.62, width: 1.34, recess: 0.89 }],
  ['0142682', { anchor: -9029.24, count: 4, edge: 2, outline: 'plain', style: 'lattice', trim: 0xf1e8de,
    paint: 0xe9dfcb, roof: 'gable', eave: 27.49, peak: 28.68, door: 5.45, garage: 1.88, cut: 3.1, reach: 9.39,
    enamel: 0xbbb1a0, span: 2.55, width: 1.34, recess: 0.92 }],
  ['0117117', { anchor: -9032.42, count: 4, edge: 2, outline: 'plain', style: 'gold', trim: 0x574838,
    paint: 0xcfad73, roof: 'hip', eave: 27.71, peak: 29.04, door: 1.62, garage: 5.52, cut: 7.05, reach: 9.28,
    enamel: 0x8a7359, span: 2.57, width: 1.34, recess: 0.8 }],
  ['0140195', { anchor: -9029.67, count: 8, edge: 6, outline: 'plain', style: 'mint', trim: 0xf5f4ed,
    paint: 0xb9cbb1, roof: 'hip', eave: 27.48, peak: 28.55, door: 1.89, garage: 5.74, cut: 6.46, reach: 9.21,
    enamel: 0xf1efdf, span: 2.63, width: 1.34, recess: 0.86 }],
  ['0138896', { anchor: -9020.65, count: 8, edge: 0, outline: 'plain', style: 'fan', trim: 0xf8f6f1,
    paint: 0xd4b79e, roof: 'gable', eave: 27.43, peak: 28.8, door: 1.95, garage: 5.91, cut: 6.64, reach: 9.21,
    enamel: 0xeeeae0, span: 2.58, width: 1.34, recess: 0.89 }],
  ['0141555', { anchor: -9031.11, count: 8, edge: 6, outline: 'plain', style: 'vent', trim: 0x43404a,
    paint: 0xc1c9d9, roof: 'gable', eave: 27.35, peak: 28.52, door: 1.94, garage: 5.88, cut: 6.51, reach: 9.22,
    enamel: 0x555861, span: 2.58, width: 1.34, recess: 1.25 }],
  ['0067244', { anchor: -9031.94, count: 6, edge: 4, outline: 'plain', style: 'balcony', trim: 0x482f2b,
    paint: 0xe7cfc0, roof: 'flat', eave: 27.51, peak: 28.36, door: 2.12, garage: 5.96, cut: 7.09, reach: 9.27,
    enamel: 0xe7d4c8, span: 2.56, width: 1.34, recess: 0.75 }],
  ['0085036', { anchor: -9032.72, count: 8, edge: 6, outline: 'plain', style: 'teal', trim: 0x225d5e,
    paint: 0xe9eeeb, roof: 'hip', eave: 27.11, peak: 28.34, door: 2.36, garage: 5.93, cut: 6.37, reach: 9.19,
    enamel: 0x195054, span: 2.53, width: 1.34, recess: 0.63 }],
  ['0076015', { anchor: -9029.68, count: 11, edge: 9, outline: 'plain', style: 'apricot', trim: 0x996b57,
    paint: 0xd4c0b4, roof: 'gable', eave: 26.73, peak: 28.03, door: 5.64, garage: 1.96, cut: 3.68, reach: 9.21,
    enamel: 0x724437, span: 2.55, width: 1.34, recess: 0.81 }],
  ['0113854', { anchor: -9023.74, count: 8, edge: 7, outline: 'plain', style: 'iron', trim: 0xf4f1eb,
    paint: 0x9bafc9, roof: 'gable', eave: 26.73, peak: 27.88, door: 5.86, garage: 1.76, cut: 3.13, reach: 9.29,
    enamel: 0x7086a4, span: 2.57, width: 1.34, recess: 0.87 }],
  ['0120622', { anchor: -9034.83, count: 4, edge: 2, outline: 'plain', style: 'brick', trim: 0xf7f6ef,
    paint: 0xe6e9ec, roof: 'flat', eave: 26.59, peak: 26.94, door: 6.48, garage: 2.11, cut: 2.29, reach: 6.44,
    enamel: 0xe0e5e8, span: 2.66, width: 1.34, recess: 0.78 }],
  ['0125646', { anchor: -9023.37, count: 4, edge: 3, outline: 'plain', style: 'pink', trim: 0xfaf6f0,
    paint: 0xe1ad9d, roof: 'flat', eave: 26.36, peak: 26.71, door: 0, garage: 10.37, cut: 11.43, reach: 6.62,
    enamel: 0xf6f4ef, span: 4.74, width: 1.34, recess: 0 }],
])

export const taraval44WestSite = (id: string) => id === '0006171' || homes.has(id)

// The clinic is indexed to Taraval. Its flats project over both sides of the
// corner, but the 44th garage ends at a much lower roof terrace.
function clinic(b: Batch, lot: Building, parts: Part[], near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p, stucco = 0xd4c9ac, dark = 0x343643, fascia = 0x364c74
  const avenue = new Wall(b, ...p[0], ...p[11])
  const taraval = new Wall(b, ...p[14], ...p[22])
  const openings = [[1.36, 1.16, 0.55], [4.82, 3.91, 0.34], [18.48, 2.8, 0.87]]
  const ground = [p[0]]
  for (const [x, span, depth] of openings) {
    for (const [u, v] of [[-span / 2, 0], [-span / 2, -depth], [span / 2, -depth], [span / 2, 0]])
      ground.push(point(avenue, x + u, v))
  }
  ground.push(p[11], p[14], point(taraval, 11.63, 0), point(taraval, 11.63, -1.14),
    point(taraval, 14.43, -1.14), point(taraval, 14.43, 0), p[22], p[23])
  shell(b, parts, ground, 19.08, 25.05, stucco)
  for (const [x, span, depth] of openings)
    block(avenue, parts, x, span + 0.12, 0.023, depth + 0.11, x > 10 ? 23.98 : 23.63, 25.05, stucco)
  block(taraval, parts, 13.03, 2.95, 0.04, 1.27, 23.94, 25.05, stucco)
  shell(b, parts, [...p.slice(1, 23), point(avenue, 8.7, -17.27)], 24.93, 32.06, stucco)
  for (const i of [2, 8, 12, 16, 20]) {
    const face = new Wall(b, ...p[i], ...p[i + 1])
    block(face, parts, face.len / 2, face.len, 0.028, 1.07, 32, 32.36, stucco)
  }
  if (!near) return
  railing(avenue, 4.32, 25.06, 8.55, 0.035, dark)
  const terrace = new Wall(b, ...p[23], ...p[0])
  railing(terrace, terrace.len / 2, 25.06, terrace.len, 0.04, dark)
  for (const i of [2, 3, 5, 7, 8, 9, 11, 12, 13, 15, 16, 17, 19, 20, 21]) {
    const face = new Wall(b, ...p[i], ...p[i + 1])
    for (const y of [25.64, 28.94])
      windowPane(face, face.len / 2, y, face.len - 0.31, 2.17, face.len > 2 ? 2 : 1, 0.056, dark)
  }
  const rail = new Wall(b, ...p[18], ...p[19])
  for (const y of [25.03, 28.34]) {
    windowPane(rail, rail.len / 2, y + 0.06, 2.41, 2.43, 2, 0.04, dark)
    balcony(rail, 3.71, y, 0xa9b5c1, false)
  }
  for (const y of [23.86, 24.48, 24.93]) avenue.ledge(ivory, 7, y, 14, 0.061, 0.07, 0.042)
  const drive = panel(avenue, 0, 9, -0.34)
  driveway(drive, 4.82, 4.82, 4.73, 0xb7ac9e, 4.12)
  paneled(drive, 4.82, 3.84, b.at(...point(drive, 4.82, 0)), 0xada58e, 0xe3dbbe, 3)
  for (const [x, width, inset, height] of [[1.36, 1.08, 0.55, 2.42], [18.48, 2.19, 0.87, 2.68]]) {
    const back = panel(avenue, 0, avenue.len, -inset)
    if (x > 2) entry(back, x, width, height, dark)
    else back.ledge(0xa49d88, x, 22.42, width, height, 0.071, 0.047)
    driveway(back, x, x, inset + 3.85, 0xbdb6ac, width)
  }
  for (const i of [6, 10]) {
    const face = new Wall(b, ...p[i], ...p[i + 1])
    for (const y of [26.86, 30.16]) roundel(face, face.len / 2, y, 0.29, 12, 0.05)
  }
  for (let j = 0; j < 7; j++) {
    for (let i = 0; i < 3; i++) avenue.ledge([0xb1a18c, 0xa59a86, 0x817d77][(i + j) % 3],
      20.35 + 0.72 * i, 21.18 + j * 0.48, 0.71, 0.47, 0.084, 0.065)
  }
  avenue.ledge(fascia, 18.98, 24.03, 4.24, 0.17, 1.02, 0.51)
  for (const x of [13.61, 16.19, 21.74]) shrub(avenue, x, 0.49, 1.36)
  windowPane(avenue, 11.19, 22.02, 1.81, 1.92, 2, 0.078, dark)
  for (const x of [2.38, 7.46, 16.72, 20.2])
    avenue.ledge(0xead1a5, x, 23.5, 0.19, 0.42, 0.14, 0.114)
  const glass = (f: Wall, x: number, width: number, title: boolean) => {
    const y = b.at(...point(f, x, 0))
    windowPane(f, x, y + 0.48, width, 2.34, 4, 0.084, dark)
    f.ledge(0x66727c, x, y + 1.06, width - 0.17, 0.97, 0.051, 0.154)
    for (const dx of [-1, 0, 1]) f.ledge(dark, x + dx * width / 4, y + 1.06, 0.063, 1.08, 0.05, 0.211)
    f.ledge(fascia, x, y + 3.14, width + 0.25, 0.32, 0.42, 0.21)
    if (title) sign(f, owned, 'Physical Therapy', '#f9f8ef', x, y + 3.02, width - 0.16, 0.25, 0.442)
    for (let i = 0; i < 7; i++) f.ledge(i % 2 ? 0x847965 : 0x9d9381,
      x - width / 2 + width * (i + 0.5) / 7, y + 0.14, width / 7, 0.75, 0.14, 0.075)
  }
  glass(avenue, avenue.len - 2.74, 4.82, true)
  glass(new Wall(b, ...p[11], ...p[14]), 1.78, 3.12, false)
  glass(taraval, 2.95, 5.15, false)
  glass(taraval, 8.63, 5.19, true)
  const back = panel(taraval, 0, taraval.len, -1.14)
  entry(back, 13.03, 2.44, 2.94, dark)
  driveway(back, 13.03, 13.03, 4.84, 0xbfb4a5, 2.7)
}

// The narrow stair slots at the Taraval end rise alongside the principal
// room. Leave them open all the way to the top landing.
// Keep the sidewalk clear without moving the fences or changing stair runs.
function privateApproach(h: PairHouse) {
  const reach = h.reach - 3.6
  return { ...h, reach, cut: h.garage + (h.cut - h.garage) * reach / h.reach }
}

function narrow(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, eave, paint, trim, door, garage, recess } = h
  const blue = style === 'bow', flat = style === 'porthole'
  const w = streetShell(b, lot, parts, h), y = eave - 2.91
  const back = panel(w, 0, w.len, -recess)
  if (blue || flat) {
    block(w, parts, door, 1.59, 0.027, recess + 0.12, y, eave, paint)
    roomRoof(w, parts, h, 'flat', trim, blue ? eave + 0.36 : h.peak)
    if (blue) {
      const faces = bow(w, parts, w.len / 2, w.len - 1.25, y, eave, paint)
      roomRoof(panel(w, 0.43, w.len - 0.43, 0.97), parts, h, 'hip', 0x914131)
      if (near) tileEdge(panel(w, 0.47, w.len - 0.47, 0.94), eave)
      if (near) for (const face of faces)
        windowPane(face, face.len / 2, y + 0.56, face.len - 0.15, 1.86, face.len > 2 ? 3 : 1, 0.071, trim)
    } else {
      const bay = projection(w, parts, 2.05, 3.64, y, eave + 0.57, paint)
      if (near) {
        windowPane(bay, 1.71, y + 0.48, 2.55, 1.89, 3, 0.048, ivory)
        roundel(w, 5.43, y + 1.74, 0.4, 16, 0.064)
        for (const x of [3.17, 3.35, 3.53]) bay.ledge(trim, x, y + 1.81, 0.079, 3.38, 0.09, 0.067)
      }
    }
    if (!near) return
    pairEntry(w, privateApproach(h), blue ? 'round' : 'bars')
    if (blue) shrub(w, 1.24, 1.46, 1.34)
  } else {
    const room = panel(w, 1.52, w.len, 0)
    const veranda = style === 'veranda', arc = style === 'arc'
    const tile = style === 'chimney' ? 0x786250 : 0x515057
    roomRoof(panel(room, 0, room.len, 0.61), parts, h, 'hip', tile, h.peak, 4.19)
    const chimney = w.len - 0.42
    block(w, parts, chimney, 0.78, 0.11, 0.97, lot.base, h.peak + 0.64, paint)
    block(w, parts, chimney, 0.84, 0.16, 1.06, h.peak + 0.58, h.peak + 0.69, tile)
    const front = projection(w, parts, 1.52 + (room.len - 0.79) / 2, room.len - 0.79, y, eave, paint)
    avenueSteps(back, privateApproach(h), y, 4.19, recess, near, access, -1, 0x998b81)
    if (!near) return
    front.ledge(ivory, front.len / 2, eave, front.len + 0.11, 0.13, 0.22, 0.06)
    windowPane(back, door, y + 0.89, 0.8, 1.08, 2, 0.075, ivory)
    const x = front.len - 0.67
    windowPane(front, 1.1, y + 0.51, 1.86, 1.85, 3, 0.064, trim)
    windowPane(front, x, y + (arc || veranda ? 0.24 : 1.38), 0.82, arc || veranda ? 2.12 : 1.02, 2, 0.06, trim)
    if (arc || veranda) {
      const porch = panel(front, x - 0.74, front.len + 0.69, 0)
      balcony(porch, porch.len, y, trim, veranda)
      if (veranda) {
        for (const u of [0.03, 0.27, porch.len - 0.27, porch.len - 0.03])
          porch.ledge(trim, u, y + 1.46, 0.078, 2.92, 0.074, 0.54)
        porch.ledge(trim, porch.len / 2, eave, porch.len + 0.24, 0.15, 0.71, 0.29)
        for (const u of [1.82, w.len - 0.62]) shrub(w, u, 1.18, 2.22)
        for (let i = -4; i <= 4; i++) back.ledge(iron, door + i * 0.14, y + 1.05, 0.037, 2.1, 0.04, 0.164)
      }
    } else {
      for (const u of [door - 0.63, door + 0.63])
        b.rod(iron, back.pt(u, y + 0.92, 1.06), back.pt(u, lot.base + 0.94, 5.29), 0.061)
    }
  }
  const ground = pairDrive(w, privateApproach(h), h.enamel, blue || style === 'veranda' ? 0 : 2)
  if (style === 'arc' || style === 'veranda') garageArch(w, garage, h.span, ground, paint)
}

function pair(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, trim, paint, eave, garage, door } = h, y = eave - 2.91
  const teal = s === 'teal', ironwork = s === 'iron', brick = s === 'brick', fan = s === 'fan'
  const gable = h.roof === 'gable', tile = teal ? 0x694239 : s === 'gold' ? 0x8c7559 : 0x504c4b
  const project = s === 'quoins' || s === 'lattice' || s === 'shutter' || s === 'gold' ? 'right' : 'left'
  const { w, l, r, main } = pairedRooms(b, lot, parts, { ...h, project }, tile, paint, 'hip')
  if (s === 'quoins' || s === 'shutter')
    block(w, parts, w.len / 2, 0.63, 0.07, 1.02, y, h.peak + 0.63, paint)
  if (s === 'vent' || s === 'lattice' || brick) {
    const x = brick ? -1.16 : s === 'lattice' ? garage + 1.62 : door + 1.08
    pickets(panel(w, x, x + (brick ? 1.09 : 1.55), brick ? 0.89 : h.reach - 0.94), parts, near, s === 'lattice' ? 0x766257 : ivory)
  }
  if (!near) return
  const arch = s === 'vent' || s === 'apricot' || s === 'gold' || fan
  pairEntry(w, privateApproach(h), arch ? 'round' : s === 'balcony' || ironwork || s === 'lattice' ? 'bars' : 'cross')
  if (brick) {
    w.face('brick', 0xb17c66, 0, lot.base - 0.53, w.len, y - lot.base + 0.53, 0.018)
    shrub(w, door - 1.44, 1.58, 2.56)
  }
  if (fan || s === 'apricot') {
    const back = panel(w, 0, w.len, -h.recess)
    for (const z of [0.31, 1.05, 1.79]) for (const dx of [-0.31, 0.31]) for (const sign of [-1, 1])
      b.rod(0xa9a4a0, back.pt(door + dx - 0.27, lot.base + z - sign * 0.31, 0.19),
        back.pt(door + dx + 0.27, lot.base + z + sign * 0.31, 0.19), 0.025)
  }
  const floor = pairDrive(w, privateApproach(h), teal || s === 'apricot' || s === 'quoins' ? ivory : h.enamel,
    fan || ironwork || s === 'balcony' ? 0 : 2)
  if (fan) fanlights(w, h, floor, 2)
  if (ironwork) for (const dx of [-0.61, 0.61])
    windowPane(w, garage + dx, floor + 1.38, 0.36, 0.32, 1, 0.147, ivory)
  if (s === 'apricot') garageArch(w, garage, h.span, floor, paint)
  if (s === 'quoins' || teal) quoins(main, y, paint)
  for (const f of [l, r]) {
    const left = f === l, x = f.len / 2
    const wide = left && (ironwork || s === 'apricot') || !left && brick
    const small = !left && (s === 'apricot' || ironwork)
    const width = wide ? 2.56 : small ? 1.43 : 1.78
    const rim = s === 'mint' || brick || fan || ironwork ? ivory : teal ? trim : 0x534942
    const tall = left && (fan || teal || s === 'mint' || s === 'vent')
    const sill = y + (tall ? 0.45 : small ? 0.71 : 0.59)
    if (ironwork || brick) for (let j = 1; j < 18; j++)
      f.ledge(0x909eaa, x, y + j * 0.16, f.len, 0.016, 0.034, 0.016)
    windowPane(f, x, sill, width, small ? 1.42 : tall || wide ? 1.94 : 1.64, wide ? 3 : 2, 0.061, rim)
    if (fan && left || s === 'mint' && left) f.ledge(ivory, x, sill + (fan ? 0.58 : 1.51), width, 0.092, 0.062, 0.131)
    if (s === 'shutter' || s === 'apricot' || ironwork && !left) shutters(f, sill, width, trim, true)
    if (s === 'vent' && !left || s === 'quoins' && left || s === 'gold' && left || teal && !left)
      f.ledge(trim, x, sill - 0.096, width + 0.29, 0.11, 0.31, 0.16)
    if (s === 'gold' && !left || (ironwork || s === 'mint') && left)
      balcony(f, width + 0.55, y + 0.13, ironwork || s === 'gold' ? iron : ivory, s === 'gold')
  }
  if (s === 'balcony') {
    const front = panel(w, 0.97, w.len - 0.89, 0.59)
    balcony(front, front.len, y + 0.32, trim, false)
    for (let j = 0; j < 6; j++) for (const d of [0, 1])
      b.rod(trim, front.pt(front.len * j / 6, y + 0.37 + d * 0.72, 0.56),
        front.pt(front.len * (j + 1) / 6, y + 1.09 - d * 0.72, 0.56), 0.026)
    for (const u of [0.14, front.len - 0.14])
      b.rod(trim, front.pt(u, y - 0.05, -0.59), front.pt(u, y + 0.26, 0.52), 0.062)
    for (const x of [0.59, door + 1.07]) shrub(w, x, 0.73, 1.19)
  }
  if (teal) {
    for (const dx of [-0.59, 0, 0.59])
      r.ledge(0x924e39, r.len / 2 + dx, y + 0.63, 0.44, 0.18, 0.17, 0.19)
    for (const x of [door - 0.91, door + 0.91]) w.ledge(trim, x, floor + 1.21, 0.078, 2.42, 0.08, 0.38)
    w.ledge(trim, door, floor + 2.39, 2.21, 0.13, 0.54, 0.23)
    shrub(w, 0.47, 3.94, 2.13)
  }
  if (gable) {
    if (fan) {
      b.triangle('flat', ivory, l.pt(0, eave, 0.25), l.pt(l.len, eave, 0.25), l.pt(l.len / 2, h.peak, 0.25))
      l.ledge(ivory, l.len / 2, eave, l.len, 0.099, 0.32, 0.139)
    }
    if (s === 'apricot') roundel(l, l.len / 2, eave + 0.41, 0.13, 8, 0.29)
    else for (let j = 0; j < 5; j++)
      main.ledge(fan ? iron : trim, main.len / 2, eave + 0.19 + j * 0.079, 0.39, 0.054, 0.077, 0.302)
  }
  if (fan) {
    for (const d of [-1.16, -0.61, 0, 0.61, 1.16])
      l.ledge(ivory, l.len / 2 + d, y + 0.21, 0.13, Math.abs(d) > 1 ? 0.81 : 0.27, 0.062, 0.06)
    for (const d of [-1.09, 1.09]) shrub(w, door + d, 1.16, 0.96)
  }
  if (s === 'shutter' || s === 'lattice') {
    shrub(w, door - 0.88, 1.88, 2.33)
    shrub(w, door + 1.31, 2.94, 2.63)
  }
}

function ulloa(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { garage, span, paint, eave } = h, y = eave - 2.91
  const w = streetShell(b, lot, parts, { ...h, door: garage, width: span, recess: 2.14 })
  block(w, parts, garage, span + 0.24, 0.021, 2.24, lot.base + 2.48, eave, paint)
  roomRoof(w, parts, h, 'flat')
  const side = new Wall(b, ...lot.p[2], ...lot.p[3])
  const room = projection(side, parts, 3.81, 3.99, y, eave, paint)
  pickets(panel(w, 0, 7.66, 5.83), parts, near)
  pickets(new Wall(b, ...point(w, 0, 5.83), ...point(w, 0, 0.14)), parts, near)
  if (!near) return
  const back = panel(w, 0, w.len, -2.14)
  back.ledge(0x302d2e, garage, lot.base + 1.12, span + 0.11, 2.89, 0.074, 0.049)
  driveway(back, garage, h.cut, h.reach + 2.14, 0xb8ab9e, span)
  for (const f of [side, w]) {
    for (const z of [y - 0.08, y + 0.014, y + 0.11, h.peak - 0.29, h.peak - 0.19, h.peak - 0.09])
      f.ledge(ivory, f.len / 2, z, f.len + 0.08, 0.084, 0.091, 0.049)
  }
  for (const [u, span, height] of [[0.97, 1.33, 1.78], [4.92, 2.04, 1.26], [7.72, 0.77, 1.17], [12.44, 1.09, 1.69]])
    windowPane(w, u, eave - 0.65 - height, span, height, span > 2 ? 3 : 2, 0.06, ivory)
  for (const u of [1.29, 5.46]) {
    windowPane(w, u, lot.base + 1.13, 1.07, 1.24, 2, 0.068, ivory)
    for (let j = -3; j <= 3; j++) w.ledge(ivory, u + j * 0.13, lot.base + 1.75, 0.026, 1.32, 0.04, 0.139)
  }
  windowPane(room, room.len / 2, y + 0.52, 2.19, 1.86, 3, 0.06, ivory)
  balcony(room, room.len, y, ivory, true)
  windowPane(side, side.len - 0.92, y + 0.52, 1.41, 1.86, 2, 0.062, ivory)
  for (const x of [0.54, 2.12, 4.31]) shrub(w, x, 2.51, 1.71)
}

export function taraval44West(b: Batch, lot: Building, near: boolean, access?: Access, owned: MeshLambertMaterial[] = []) {
  const parts: Part[] = []
  if (lot.id === '0006171') {
    if (lot.p.length !== 24 || lot.p[0][0] !== -9009.17) return
    clinic(b, lot, parts, near, owned)
  } else {
    const h = homes.get(lot.id)
    if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
    if (h.style === 'pink') ulloa(b, lot, parts, h, near)
    else if (['porthole', 'chimney', 'bow', 'arc', 'veranda'].includes(h.style))
      narrow(b, lot, parts, h, near, access)
    else pair(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
