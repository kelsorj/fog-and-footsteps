import { type Batch, type Building, Wall } from './geometry'
import { archedLight, iron, ivory, palm, panel, point, railing, shell, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { fanlights, gableSweeps, pairDrive, pairEntry, pairedRooms, quoins, returnHip, shutters, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'
import { stone } from './vicenteWest'

type Home = PairHouse & {
  recess: number
  style: 'ochre' | 'gray' | 'french' | 'pink' | 'mint' | 'yellow' | 'rose' | 'arch' | 'green' | 'almond'
    | 'box' | 'cream' | 'blue' | 'black' | 'stone' | 'gold' | 'white' | 'iron' | 'scroll' | 'slate' | 'corner'
}

// West of 44th. At the Taraval end, the two shallow staggered footprints
// and the clipped corner need a single wall plane for the garage and flight.
const homes = new Map<string, Home>([
  ['0156100', { anchor: -8987.97, count: 6, edge: 0, outline: 'plain', style: 'ochre', trim: 0xfbf6df,
    paint: 0xcdad60, roof: 'hip', eave: 28.61, peak: 30.22, door: 1.01, garage: 5.45, cut: 5.58, reach: 6.51,
    enamel: 0x744937, span: 2.97, width: 1.26, recess: 0.29 }],
  ['0091064', { anchor: -8996.64, count: 12, edge: 10, outline: 'plain', style: 'gray', trim: 0xf2f4f4,
    paint: 0x898f91, roof: 'gable', eave: 28.38, peak: 29.98, door: 6.04, garage: 2.45, cut: 2.1, reach: 10.0,
    enamel: 0xd1d6da, span: 2.51, width: 1.69, recess: 1.38 }],
  ['0064477', { anchor: -8991.98, count: 4, edge: 0, outline: 'plain', style: 'french', trim: 0x4c3834,
    paint: 0xaa8e73, roof: 'slope', eave: 28.37, peak: 29.79, door: 5.61, garage: 2.18, cut: 1.56, reach: 9.13,
    enamel: 0x8d4042, span: 2.22, width: 1.69, recess: 1.08 }],
  ['0081366', { anchor: -9007.97, count: 6, edge: 4, outline: 'plain', style: 'pink', trim: 0x9ed5d9,
    paint: 0xefd8d2, roof: 'flat', eave: 28.32, peak: 28.86, door: 5.53, garage: 1.99, cut: 1.23, reach: 8.78,
    enamel: 0xd5b5bd, span: 2.34, width: 1.69, recess: 0.39 }],
  ['0091002', { anchor: -9009.61, count: 6, edge: 4, outline: 'plain', style: 'mint', trim: 0xf4f5ed,
    paint: 0xbee3d3, roof: 'hip', eave: 28.08, peak: 29.47, door: 5.84, garage: 2.59, cut: 1.87, reach: 9.31,
    enamel: 0xcededd, span: 2.41, width: 1.69, recess: 0.35 }],
  ['0099258', { anchor: -9009.74, count: 4, edge: 2, outline: 'plain', style: 'yellow', trim: 0xf7f7f3,
    paint: 0xe8e4e0, roof: 'gable', eave: 28.11, peak: 29.36, door: 5.78, garage: 2.24, cut: 2.53, reach: 9.49,
    enamel: 0xead368, span: 2.24, width: 1.69, recess: 0.33 }],
  ['0089636', { anchor: -9013.85, count: 12, edge: 6, end: 11, outline: 'plain', style: 'rose', trim: 0x743f40,
    paint: 0xa67e70, roof: 'gable', eave: 27.89, peak: 29.39, door: 5.5, garage: 1.99, cut: 1.77, reach: 9.55,
    enamel: 0x794e44, span: 2.44, width: 1.69, recess: 0.44 }],
  ['0092256', { anchor: -9014.14, count: 8, edge: 6, outline: 'plain', style: 'arch', trim: 0x917966,
    paint: 0xe7dac3, roof: 'gable', eave: 27.83, peak: 29.17, door: 5.68, garage: 2.05, cut: 1.74, reach: 9.18,
    enamel: 0x796155, span: 2.4, width: 1.69, recess: 0.38 }],
  ['0111063', { anchor: -9010.62, count: 4, edge: 2, outline: 'plain', style: 'green', trim: 0xf1eee7,
    paint: 0x99b498, roof: 'hip', eave: 27.79, peak: 29.09, door: 6.21, garage: 2.31, cut: 1.48, reach: 9.22,
    enamel: 0x95aa88, span: 2.26, width: 1.69, recess: 0.32 }],
  ['0135583', { anchor: -9009.74, count: 4, edge: 2, outline: 'plain', style: 'almond', trim: 0xf6eee2,
    paint: 0xd1b7a3, roof: 'gable', eave: 27.54, peak: 28.82, door: 5.57, garage: 2.01, cut: 3.1, reach: 9.7,
    enamel: 0xe9e4d8, span: 2.53, width: 1.69, recess: 0.38 }],
  ['0137877', { anchor: -9010.5, count: 4, edge: 2, outline: 'plain', style: 'box', trim: 0x555661,
    paint: 0x858791, roof: 'hip', eave: 27.54, peak: 28.67, door: 5.76, garage: 2.13, cut: 3.06, reach: 9.85,
    enamel: 0xe3ded1, span: 2.46, width: 1.69, recess: 0.81 }],
  ['0105650', { anchor: -9013.12, count: 4, edge: 2, outline: 'plain', style: 'cream', trim: 0xf8f1e5,
    paint: 0xddceb5, roof: 'gable', eave: 27.45, peak: 28.89, door: 5.74, garage: 2.29, cut: 1.03, reach: 9.24,
    enamel: 0xf2efdf, span: 2.24, width: 1.69, recess: 0.41 }],
  ['0045124', { anchor: -9014.03, count: 6, edge: 4, outline: 'plain', style: 'blue', trim: 0xf1ebdf,
    paint: 0x536c91, roof: 'gable', eave: 27.42, peak: 28.73, door: 5.61, garage: 2.14, cut: 3.07, reach: 9.11,
    enamel: 0xece6d9, span: 2.31, width: 1.69, recess: 0.38 }],
  ['0097168', { anchor: -9015.76, count: 4, edge: 2, outline: 'plain', style: 'black', trim: 0x383037,
    paint: 0xeeeae7, roof: 'gable', eave: 27.28, peak: 28.57, door: 5.85, garage: 2.01, cut: 3.27, reach: 8.97,
    enamel: 0x4b4644, span: 2.51, width: 2.17, recess: 0.42 }],
  ['0041657', { anchor: -9015.68, count: 8, edge: 6, outline: 'plain', style: 'stone', trim: 0x323036,
    paint: 0xc0b29e, roof: 'hip', eave: 27.24, peak: 28.68, door: 5.87, garage: 2.15, cut: 1.67, reach: 9.39,
    enamel: 0x29272c, span: 2.33, width: 1.69, recess: 0.41 }],
  ['0116816', { anchor: -9015.29, count: 5, edge: 3, outline: 'plain', style: 'gold', trim: 0xf8f3e8,
    paint: 0xb29984, roof: 'flat', eave: 27.14, peak: 27.94, door: 2.11, garage: 5.49, cut: 5.8, reach: 8.9,
    enamel: 0xe4c775, span: 2.29, width: 1.69, recess: 0.34 }],
  ['0105160', { anchor: -9015.97, count: 4, edge: 2, outline: 'plain', style: 'white', trim: 0xb9d3d1,
    paint: 0xf7f5ed, roof: 'gable', eave: 27.18, peak: 28.53, door: 5.65, garage: 2.34, cut: 1.85, reach: 7.65,
    enamel: 0xe4e0dc, span: 2.47, width: 1.69, recess: 0.41 }],
  ['0134206', { anchor: -9013.36, count: 6, edge: 2, end: 5, outline: 'plain', style: 'iron', trim: 0xd7d6d1,
    paint: 0xf3f0ec, roof: 'hip', eave: 27.03, peak: 28.53, door: 6.6, garage: 2.59, cut: 2.24, reach: 7.2,
    enamel: 0xf5eddd, span: 2.47, width: 1.26, recess: 0.91 }],
  ['0136040', { anchor: -9013.96, count: 6, edge: 2, end: 5, outline: 'plain', style: 'scroll', trim: 0xf3f4f7,
    paint: 0xd4b762, roof: 'gable', eave: 26.97, peak: 28.64, door: 6.46, garage: 2.82, cut: 2.7, reach: 7.37,
    enamel: 0xeeece7, span: 2.45, width: 1.26, recess: 0.89 }],
  ['0135714', { anchor: -9014.95, count: 4, edge: 2, outline: 'plain', style: 'slate', trim: 0xb3b1ae,
    paint: 0x90919e, roof: 'hip', eave: 26.91, peak: 28.41, door: 6.6, garage: 2.55, cut: 3.08, reach: 6.99,
    enamel: 0x54576b, span: 2.43, width: 1.26, recess: 1.05 }],
  ['0141592', { anchor: -9015.27, count: 8, edge: 4, end: 7, outline: 'plain', style: 'corner', trim: 0xf1eee8,
    paint: 0xa7a6a4, roof: 'hip', eave: 26.94, peak: 28.2, door: 6.91, garage: 2.52, cut: 2.76, reach: 7.34,
    enamel: 0xd8662a, span: 2.67, width: 1.26, recess: 1.18 }],
])

export const santiago44WestSite = (id: string) => homes.has(id) || id === '0060018'

function bands(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, white = 0xf6f4ed, blue = 0x374670, red = 0x833544
  const front = new Wall(b, ...p[9], ...p[10]), side = new Wall(b, ...p[10], ...p[0])
  const back = new Wall(b, ...p[5], ...p[6])
  const y = lot.base
  shell(b, parts, p, y - 1.2, 31.23, white)
  // Fenced garden between the striped house and the gold house.
  const enclosure = panel(front, -9.73, 5.45, 3.16)
  const gradeAtFence = b.at(...point(enclosure, 7.59, 0))
  block(enclosure, parts, 7.59, 15.18, 0.04, 0.092, gradeAtFence - 0.53, gradeAtFence + 1.55, 0x58433c)
  for (const x of [-9.66, 5.4])
    block(front, parts, x, 0.12, 3.17, 3.21, gradeAtFence - 0.56, gradeAtFence + 1.57, 0x674337)
  if (!near) return
  for (let i = 0; i < 74; i++)
    enclosure.ledge(i % 12 === 0 ? red : 0x80675b, 0.08 + i * 0.205, gradeAtFence + 0.67, 0.045, 1.74, 0.042, 0.063)
  for (const x of [-2.98, 0.69, 3.18]) palm(front, x, 1.43, x < 0 ? 3.63 : 5.08, 0.48)
  for (const w of [front, side]) {
    for (const lift of [2.36, 2.91, 5.65, 6.01, 8.45])
      w.ledge(blue, w.len / 2, y + lift, w.len, lift === 5.65 ? 0.26 : 0.12, 0.085, 0.04)
    for (const x of (w === front ? [2.61, 6.27, 9.84] : [1.45, 4.61, 6.79]))
      windowPane(w, x, y + 6.31, x > 6.6 && w === side ? 0.98 : 2.36, 1.92, 3, 0.069, red)
  }
  windowPane(front, 5.74, y + 3.43, 2.37, 1.66, 3, 0.064, red)
  windowPane(front, 10.33, y + 3.43, 1.19, 1.66, 2, 0.064, red)
  for (const x of [0.91, 3.73, 6.94]) windowPane(side, x, y + 3.43, 1.06, 1.66, 1, 0.064, red)
  windowPane(back, 3.53, y + 6.33, 4.24, 1.36, 5, 0.052, ivory)
  const g = 7.96, grade = b.at(...point(front, g, 0))
  front.ledge(red, g, grade + 1.18, 3.36, 2.49, 0.13, 0.063)
  front.ledge(white, g, grade + 1.14, 3.11, 2.24, 0.057, 0.151)
  for (let i = 0; i < 4; i++) front.ledge(blue, g, grade + i * 0.47, 3.12, 0.076, 0.055, 0.21)
  for (const i of [-1, 0, 1]) windowPane(front, g + i * 0.97, grade + (i ? 1.84 : 1.39), 0.57, 0.44, 1, 0.22, red)
  driveway(front, g, g, 5.67, 0xb3a592, 3.18)
}

// The four upper doors are on the right. Their landings sit behind the
// garage plane, with the upper windows projected over the drives.
function raised(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style: s, door, garage, trim, paint, recess, eave, peak } = h
  const w = streetShell(b, lot, parts, h), y = eave - 2.82
  const back = panel(w, 0, w.len, -recess)
  const corner = s === 'corner', slate = s === 'slate'
  const width = corner ? 5.98 : 5.23
  const bay = projection(w, parts, width / 2, width, y, eave, paint)
  const tile = slate ? 0x64453d : s === 'iron' ? 0x616452 : 0x625c54
  roomRoof(bay, parts, h, h.roof, tile, peak, 5.36)
  roomRoof(panel(w, width, w.len, 0.04), parts, h, 'flat', tile, eave + 0.18)
  const side = corner ? new Wall(b, ...lot.p[3], ...lot.p[4]) : undefined
  if (side) {
    returnHip(side, parts, eave, tile)
    const front = panel(bay, 2.18, 5.9, 0.14)
    roomRoof(front, parts, h, 'gable', tile, peak, 2.64)
    block(w, parts, 5.69, 0.91, -0.34, 0.8, eave, peak + 0.97, paint)
  }
  avenueSteps(back, h, y, 4.21, recess, near, access, 1, s === 'scroll' ? 0xad795d : 0xb0a699)
  if (!near) return
  const floor = pairDrive(w, h, slate ? 0x9594a8 : h.enamel, corner ? 2 : 0, 0xb4a99b, slate ? 3 : 2)
  const mid = corner ? 4.04 : 2.52
  const span = slate || corner ? 2.68 : 2.93
  windowPane(bay, mid, y + 0.29, span, 2.17, 3, 0.088, ivory)
  if (!corner) balcony(bay, span + 0.39, y + 0.18, trim, false)
  else if (side) {
    back.ledge(0x9e4c2b, door, y + 1.11, 0.97, 2.22, 0.046, 0.091)
    windowPane(bay, 1.04, y + 0.53, 1.65, 1.62, 2, 0.069, trim)
    windowPane(side, side.len - 1.82, y + 0.56, 2.73, 1.64, 3, 0.073, trim)
    windowPane(side, 1.31, y + 0.61, 1.51, 1.59, 2, 0.073, trim)
    for (const lift of [0, 0.71, 1.41, 2.26]) {
      side.ledge(trim, side.len / 2, y - lift, side.len, lift ? 0.059 : 0.16, 0.082, 0.04)
      const left = garage - h.span / 2, right = garage + h.span / 2
      w.ledge(trim, left / 2, y - lift, left, 0.065, 0.08, 0.043)
      w.ledge(trim, (right + width) / 2, y - lift, width - right, 0.065, 0.08, 0.043)
    }
    for (const sign of [-1, 1]) {
      const x = mid + sign * 1.52
      bay.ledge(iron, x, y + 1.41, 0.31, 2.42, 0.075, 0.05)
      for (let j = 0; j < 6; j++) for (const d of [-1, 1])
        b.rod(ivory, bay.pt(x + d * 0.15, y + 0.2 + j * 0.4, 0.13),
          bay.pt(x - d * 0.15, y + 0.6 + j * 0.4, 0.13), 0.03)
      b.rod(trim, bay.pt(mid, peak, 0.16), bay.pt(mid + sign * 1.86, eave, 0.16), 0.089)
    }
  }
  if (slate) {
    windowPane(w, 4.69, floor + 0.81, 0.59, 0.92, 2, 0.062, trim)
    quoins(bay, y, 0x838498)
    const post = panel(back, door + 0.53, door + 0.82, 5.35)
    stone(post, 0, post.len, floor - 0.3, floor + 1.15, true)
    for (let i = 0; i < 8; i++) {
      const start = 1.1 + i * 4.21 / 8
      const face = new Wall(b, ...point(back, door + 0.73, start + 4.21 / 8), ...point(back, door + 0.73, start))
      stone(face, 0, face.len, floor - 0.31, y + 0.87 - i * 0.38, true)
      const inside = new Wall(b, ...point(back, door + 0.55, start), ...point(back, door + 0.55, start + 4.21 / 8))
      stone(inside, 0, inside.len, y - 0.45 - i * 0.38, y + 0.87 - i * 0.38, true)
    }
  }
  if (s === 'scroll') {
    gableSweeps(bay, eave, ivory)
    for (const sign of [-1, 1]) {
      const at = (t: number) => bay.pt(mid + sign * (0.48 + 0.34 * Math.cos(t)), eave + 0.46 + 0.31 * Math.sin(t), 0.128)
      for (let i = 0; i < 9; i++) b.rod(ivory, at(0.32 + i * 0.44), at(0.76 + i * 0.44), 0.114)
    }
    bay.ledge(ivory, mid, eave - 0.12, 3.21, 0.18, 0.12, 0.16)
    for (const sign of [-1, 1]) {
      const x = mid + sign * 1.53
      bay.ledge(ivory, x, y + 1.38, 0.14, 2.29, 0.14, 0.14)
      bay.ledge(paint, x, y - 0.19, 0.31, 0.44, 0.54, -0.22)
    }
  }
}

function paired(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, eave, trim, door, garage, paint } = h
  const left = ['arch', 'green', 'blue', 'black', 'stone', 'white'].includes(s)
  const level = ['ochre', 'french', 'mint', 'pink'].includes(s)
  const tile = ['arch', 'white', 'cream', 'french'].includes(s)
  const roof = tile ? 0x994836 : s === 'stone' || s === 'rose' || s === 'black' ? 0x69443a : 0x53565a
  const { w, l, r } = pairedRooms(b, lot, parts,
    { ...h, project: level ? undefined : left ? 'left' : 'right' }, roof, paint, s === 'box' ? 'hip' : 'slope')
  const y = eave - 2.9
  if (s === 'box' || s === 'almond' || s === 'mint') {
    const x = s === 'mint' ? 1.01 : 3.49
    block(w, parts, x, 0.81, -0.41, 0.87, eave - 0.31, h.peak + 0.58, paint)
    block(w, parts, x, 0.97, -0.34, 1.01, h.peak + 0.53, h.peak + 0.71, trim)
  }
  if (!near) return
  const wideArch = s === 'black' || s === 'arch'
  const cross = s === 'gold' || s === 'pink' || s === 'mint'
  const round = wideArch || ['gray', 'rose', 'yellow', 'box', 'green', 'stone', 'almond'].includes(s)
  const gate = pairEntry(w, h, cross ? 'cross' : round ? 'round' : 'bars')
  if (round) garageArch(w, door, h.width, gate, paint, wideArch ? 0.82 : 0.38)
  const drive = pairDrive(w, h, s === 'arch' ? 0xe6dbcf : s === 'almond' ? 0xb79c87 : h.enamel,
    s === 'gray' || s === 'blue' || s === 'almond' ? 3 : ['mint', 'cream', 'gold', 'arch', 'rose'].includes(s) ? 2 : 0,
    s === 'stone' ? 0xd1aaa1 : 0xbcb09f, s === 'gray' || s === 'almond' ? 3 : 2)
  if (s === 'ochre' || s === 'french') fanlights(w, h, drive, s === 'ochre' ? 3 : 2)
  if (s === 'green') windowPane(w, garage, drive + 1.71, 1.16, 0.38, 1, 0.144, h.enamel)
  if (s === 'gray' || s === 'white') garageArch(w, garage, h.span, drive, paint)
  if (s === 'white') for (const x of [-0.68, 0.68]) for (const v of [0.27, 1.91])
    for (const a of [-1, 1]) for (const c of [-1, 1])
      b.rod(0x567775, w.pt(garage + x + a * 0.102, drive + v, 0.15), w.pt(garage + x, drive + v + c * 0.102, 0.15), 0.032)
  const masonry = s === 'stone' || s === 'gold'
  if (masonry) {
    const a = door - h.width / 2 - 0.06, end = door + h.width / 2 + 0.06
    stone(w, 0, a, lot.base - 0.36, y, s === 'gold')
    stone(w, end, w.len, lot.base - 0.36, y, s === 'gold')
    stone(w, a, end, gate + 2.44, y, s === 'gold')
  }
  if (s === 'ochre') {
    for (let k = 0; k < 8; k++) w.ledge(trim, w.len / 2, y + 0.36 * k, w.len, 0.067, 0.051, 0.04)
    for (const x of [1.57, 4.38, 7.2]) {
      windowPane(w, x, y + 0.5, 1.5, 1.87, 2, 0.091, trim)
      for (let j = 0; j < 12; j++) w.ledge(ivory, x, y + 0.57 + j * 0.15, 1.4, 0.051, 0.049, 0.182)
    }
    shrub(w, 2.41, 0.86, 1.81)
    return
  }
  for (const face of [l, r]) {
    const right = face === r, x = face.len / 2
    const tall = s === 'french' || s === 'mint' || right && (s === 'black' || s === 'blue') || !right && s === 'white'
    const broad = right ? s === 'gold' || s === 'green' :
      ['gray', 'yellow', 'arch', 'almond', 'box', 'cream', 'blue', 'black', 'stone', 'green'].includes(s)
    const span = broad ? 2.58 : s === 'pink' ? 1.46 : 1.71
    const bottom = y + (tall ? 0.23 : broad ? 0.48 : 0.69)
    const frame = s === 'pink' || s === 'stone' || s === 'french' || s === 'rose' ? trim : ivory
    if (s === 'french') {
      face.ledge(0x493630, x, y + 1.42, face.len - 0.23, 2.81, 0.061, 0.051)
      for (const sign of [-1, 1])
        face.ledge(0x725347, x + sign * 1.28, y + 1.43, 0.64, 2.34, 0.036, 0.113)
    }
    if (s === 'yellow' || s === 'green') for (let i = 0; i < 13; i++)
      face.ledge(s === 'yellow' ? 0xb3aca2 : 0x6e8476, x, y + i * 0.226, face.len, 0.021, 0.048, 0.021)
    if (masonry) stone(face, 0, face.len, y, eave, s === 'gold')
    if (s === 'black' && !right) face.ledge(trim, x, y + 1.49, span + 0.31, 2.48, 0.087, 0.047)
    if (s === 'arch' && !right) archedLight(face, x, y + 0.42, span, trim)
    else {
      windowPane(face, x, bottom, span, eave - bottom - 0.36, broad ? 3 : 2, 0.117, frame)
      if (s === 'stone') {
        const bars = right ? 2 : 3
        for (let i = 0; i <= bars; i++) face.ledge(ivory, x - span / 2 + span * i / bars, bottom + (eave - bottom - 0.36) / 2, 0.06, eave - bottom - 0.36, 0.033, 0.2)
      }
      if (broad) face.ledge(s === 'stone' ? ivory : frame, x, bottom + 0.46, span, 0.056, 0.03, 0.192)
    }
    if (s === 'pink') shutters(face, bottom, span, trim, true)
    if (s === 'french' || (right ? s === 'black' || s === 'blue' : s === 'white' || s === 'rose' || s === 'gray'))
      balcony(face, s === 'french' ? face.len : span + 0.62, bottom, trim, s === 'black' || s === 'blue' || s === 'rose')
    if (tile && h.roof !== 'gable') tileEdge(face, eave)
    if (right) {
      if (s === 'rose' || s === 'box') quoins(face, y, s === 'rose' ? trim : paint)
      if (s === 'box') {
        face.ledge(0x63322d, x, bottom - 0.12, 1.92, 0.24, 0.31, 0.22)
        for (const d of [-0.62, 0, 0.62]) b.solid('crown', 0x475036, ...face.pt(x + d, bottom, 0.26), 0.66, 0.35, 0.35)
      }
      if (s === 'cream') face.ledge(0x806856, x, eave - 0.17, span + 0.46, 0.14, 0.31, 0.126)
    }
  }
  if (tile && h.roof === 'gable') tileEdge(left ? r : l, eave)
  // Mapillary 276708507512005 shows a stepped cap and a canopy above the garage.
  if (s === 'pink') {
    w.ledge(paint, w.len * 0.27, h.peak + 0.1, w.len * 0.54, 0.22, 0.28, 0.04)
    w.ledge(trim, w.len * 0.27, h.peak + 0.21, w.len * 0.54, 0.08, 0.3, 0.05)
    w.ledge(trim, w.len * 0.77, h.peak - 0.09, w.len * 0.46, 0.115, 0.26, 0.06)
    w.ledge(0x73544a, w.len * 0.27, y + 0.42, w.len * 0.54, 0.13, 0.87, 0.43)
  }
  if (s === 'mint') {
    w.ledge(paint, w.len / 2, y - 0.09, w.len, 0.18, 0.65, 0.3)
    railing(w, w.len / 2, y, w.len, 0.59, ivory)
  }
  if (s === 'french') {
    const behind = panel(w, 0, w.len, -h.recess)
    behind.ledge(0x49352b, door, gate + 1.13, h.width + 0.1, 2.28, 0.058, 0.11)
    w.ledge(paint, w.len - 0.59, gate + 0.39, 1.15, 0.84, 0.11, 0.089)
    w.ledge(0xdec2a5, w.len - 0.59, gate + 0.84, 1.18, 0.081, 0.16, 0.096)
    shrub(w, 4.22, 0.51, 0.88)
  }
  if (s === 'pink') for (const v of [eave, h.peak - 0.08]) w.ledge(trim, w.len / 2, v, w.len, 0.093, 0.11, 0.062)
  if (s === 'green') {
    const mid = l.len / 2
    b.triangle('flat', paint, l.pt(0.46, eave, 0.17), l.pt(l.len - 0.46, eave, 0.17), l.pt(mid, eave + 0.67, 0.17))
    for (const x of [0.46, l.len - 0.46]) b.rod(trim, l.pt(x, eave, 0.2), l.pt(mid, eave + 0.67, 0.2), 0.092)
    const start = door - h.width / 2 - 0.07
    w.face('flat', ivory, 0, lot.base - 0.32, start, y - lot.base + 0.32, 0.023)
    w.face('flat', ivory, door + h.width / 2 + 0.07, lot.base - 0.32, w.len - door - h.width / 2 - 0.07, y - lot.base + 0.32, 0.023)
    for (const x of [4.03, 4.91]) w.ledge(0xbbb6a9, x, gate + 0.99, 0.027, 1.97, 0.029, 0.036)
  }
  if (s === 'stone') {
    const top = (t: number) => l.pt(l.len / 2 + t * 1.49, eave + 0.13 + 0.46 * (1 - t * t), 0.19)
    for (let i = -7; i < 7; i++) {
      b.triangle('flat', paint, l.pt(l.len / 2, eave - 0.06, 0.189), top(i / 7), top((i + 1) / 7))
      b.rod(0xe3d6bc, top(i / 7), top((i + 1) / 7), 0.11)
    }
    for (let j = 0; j < 8; j++) shrub(w, 0.18, 0.51 + j * 0.81, 0.42)
  }
  if (s === 'yellow' || s === 'white' || s === 'gold') {
    const x = s === 'gold' ? 3.39 : 4.01
    w.ledge(0x86443c, x, drive + 0.12, 1.22, 0.29, 0.48, 0.25)
    shrub(w, x, 0.31, 0.43)
  }
  if (s === 'gray' || s === 'rose' || s === 'blue') {
    const bay = s === 'blue' ? l : r
    const span = s === 'blue' ? 0.81 : 0.39
    bay.ledge(iron, bay.len / 2, eave + 0.45, span, 0.53, 0.079, 0.047)
    for (let j = -2; j <= 2; j++) bay.ledge(trim, bay.len / 2, eave + 0.45 + j * 0.091, span, 0.039, 0.045, 0.115)
  }
  if (s === 'arch' || s === 'rose' || s === 'mint') for (const x of [0.54, 3.91]) {
    const v = 1.29, base = b.at(...point(w, x, v))
    b.post(0x695441, ...w.pt(x, base, v), 1.25, 0.085)
    b.solid('crown', 0x475b33, ...w.pt(x, base + 1.46, v), 1.57, 1.04, 1.42)
  }
  if (s === 'pink' || s === 'stone' || s === 'cream' || s === 'white') shrub(w, 3.82, 0.93, s === 'stone' ? 2.49 : 1.23)
}

export function santiago44West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const site = homes.get(lot.id), parts: Part[] = []
  // Leave the sidewalk between the curb and the private paving.
  const h = site && { ...site, reach: site.reach - 2.75 }
  if (lot.id === '0060018') {
    if (lot.p.length !== 11 || lot.p[0][0] !== -8992.63) return
    bands(b, lot, parts, near)
  } else {
    if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
    if (['iron', 'scroll', 'slate', 'corner'].includes(h.style)) raised(b, lot, parts, h, near, access)
    else paired(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
