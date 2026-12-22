import { type Batch, type Building, Wall } from './geometry'
import { arch, bow, iron, ivory, panel, point, railing, shell, shrub, tileEdge, volume, windowPane, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { block, gate, projection } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { meshFence, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'salon' | 'willow' | 'plain' | 'yard' | 'aqua' | 'rose' | 'red' | 'sage' |
    'mansard' | 'brick' | 'round' | 'scroll' | 'smoke' | 'jewel' | 'pink' | 'blue' |
    'white' | 'garden' | 'gold' | 'cross' | 'picket'
}

const homes = new Map<string, Home>([
  ['0009317', { anchor: -8756.59, count: 5, edge: 3, outline: 'plain', style: 'salon', trim: 0x463a35,
    paint: 0xae9575, roof: 'flat', eave: 28.94, peak: 29.16, door: 1.28, garage: 18.46, cut: 18.3, reach: 4.71,
    enamel: 0x807162, span: 2.74, width: 1.34, recess: 0 }],
  ['0122562', { anchor: -8763.56, count: 8, edge: 6, outline: 'plain', style: 'willow', trim: 0xf4f1eb,
    paint: 0x96967c, roof: 'flat', eave: 29.11, peak: 29.61, door: 1.31, garage: 5.23, cut: 5.2, reach: 4.47,
    enamel: 0x423931, span: 2.48, width: 1.34, recess: 0.33 }],
  ['0081976', { anchor: -8773.93, count: 4, edge: 0, outline: 'plain', style: 'plain', trim: 0xe5e2d9,
    paint: 0xaaa48e, roof: 'flat', eave: 29.14, peak: 29.39, door: 1.21, garage: 3.42, cut: 4.4, reach: 5.49,
    enamel: 0xa29d94, span: 2.61, width: 1.34, recess: 0.31 }],
  ['0109028', { anchor: -8738.85, count: 12, edge: 3, end: 8, outline: 'plain', style: 'yard', trim: 0x624f41,
    paint: 0xa88b68, roof: 'hip', eave: 29.54, peak: 30.07, door: 0, garage: 0, cut: 0, reach: 4.81,
    enamel: 0x554133, span: 0, width: 1.34, recess: 0 }],
  ['0080445', { anchor: -8763.66, count: 9, edge: 4, end: 8, outline: 'plain', style: 'aqua', trim: 0x94d4cc,
    paint: 0x63c1bd, roof: 'flat', eave: 29.18, peak: 29.57, door: 1.32, garage: 5.72, cut: 5.26, reach: 6.6,
    enamel: 0x58afa9, span: 2.48, width: 1.34, recess: 0.43 }],
  ['0090248', { anchor: -8755.55, count: 13, edge: 6, end: 12, outline: 'plain', style: 'rose', trim: 0xf4ebdf,
    paint: 0xe7d6d4, roof: 'flat', eave: 29.13, peak: 29.56, door: 6.33, garage: 2.02, cut: 2.3, reach: 7,
    enamel: 0xdcbdbc, span: 2.55, width: 1.34, recess: 0.56 }],
  ['0089528', { anchor: -8774.62, count: 17, edge: 0, end: 4, outline: 'plain', style: 'red', trim: 0xf7f1ec,
    paint: 0xe3deda, roof: 'flat', eave: 29.12, peak: 29.54, door: 1.26, garage: 5.79, cut: 5, reach: 7.7,
    enamel: 0x9c4143, span: 2.73, width: 1.34, recess: 0.59 }],
  ['0014202', { anchor: -8750.98, count: 21, edge: 7, end: 10, outline: 'plain', style: 'sage', trim: 0xa39a83,
    paint: 0x737d6d, roof: 'flat', eave: 29.23, peak: 29.55, door: 9.02, garage: 2.31, cut: 1.9, reach: 9.2,
    enamel: 0x69665b, span: 2.29, width: 1.34, recess: 3.13 }],
  ['0079699', { anchor: -8766.68, count: 16, edge: 14, outline: 'plain', style: 'mansard', trim: 0xf2e6db,
    paint: 0xada07f, roof: 'flat', eave: 29.12, peak: 29.54, door: -0.78, garage: 1.95, cut: 2.3, reach: 7.8,
    enamel: 0xb5a791, span: 2.53, width: 1.34, recess: 0 }],
  ['0061830', { anchor: -8758.97, count: 6, edge: 4, outline: 'plain', style: 'brick', trim: 0xf2f0e5,
    paint: 0xacb1c0, roof: 'flat', eave: 29.13, peak: 29.42, door: 6.45, garage: 3.1, cut: 3.1, reach: 8.1,
    enamel: 0xe5e1db, span: 2.51, width: 1.34, recess: 0.53 }],
  ['0059055', { anchor: -8760.81, count: 12, edge: 6, outline: 'plain', style: 'round', trim: 0xb6c8d0,
    paint: 0xe9e5d6, roof: 'slope', eave: 29.28, peak: 30.39, door: 5.81, garage: 2.42, cut: 2.9, reach: 7.8,
    enamel: 0xbdc0bc, span: 2.37, width: 1.34, recess: 0.83 }],
  ['0083848', { anchor: -8761.29, count: 6, edge: 2, outline: 'plain', style: 'scroll', trim: 0xfff2de,
    paint: 0xe7d0a6, roof: 'gable', eave: 29.12, peak: 30.78, door: 5.17, garage: 2.47, cut: 2.3, reach: 8.6,
    enamel: 0xb6aa98, span: 2.35, width: 1.34, recess: 0.71 }],
  ['0115589', { anchor: -8773.26, count: 11, edge: 8, end: 10, outline: 'plain', style: 'smoke', trim: 0x534941,
    paint: 0xcfc4b9, roof: 'flat', eave: 29.58, peak: 29.97, door: 0.88, garage: 4.43, cut: 4.1, reach: 8,
    enamel: 0xbab1a4, span: 2.26, width: 1.34, recess: 3.51 }],
  ['0113796', { anchor: -8766.42, count: 10, edge: 5, end: 7, outline: 'plain', style: 'jewel', trim: 0xf1ede1,
    paint: 0xb6bcad, roof: 'flat', eave: 29.46, peak: 29.99, door: 0.81, garage: 4.28, cut: 4.6, reach: 7.9,
    enamel: 0xb8b4aa, span: 2.51, width: 1.34, recess: 3.32 }],
  ['0105679', { anchor: -8767.16, count: 7, edge: 4, end: 6, outline: 'plain', style: 'pink', trim: 0xe8dacf,
    paint: 0xc98f88, roof: 'flat', eave: 29.59, peak: 30.03, door: 5.39, garage: 2.91, cut: 3.2, reach: 7.8,
    enamel: 0xab9486, span: 2.65, width: 1.34, recess: 3.49 }],
  ['0081639', { anchor: -8776.07, count: 11, edge: 8, end: 10, outline: 'plain', style: 'blue', trim: 0xaec6d8,
    paint: 0xcda788, roof: 'flat', eave: 29.68, peak: 30.13, door: 0.97, garage: 4.47, cut: 4.4, reach: 7.6,
    enamel: 0x8f8987, span: 2.61, width: 1.34, recess: 3.28 }],
  ['0105557', { anchor: -8768.71, count: 12, edge: 6, outline: 'plain', style: 'white', trim: 0xdbd9cf,
    paint: 0xe2dfd8, roof: 'slope', eave: 29.53, peak: 30.31, door: 6.76, garage: 3.79, cut: 2.6, reach: 7.4,
    enamel: 0xe0d9ce, span: 2.52, width: 1.34, recess: 0.28 }],
  ['0122284', { anchor: -8775.08, count: 8, edge: 6, outline: 'plain', style: 'garden', trim: 0x3e4336,
    paint: 0x8a9e71, roof: 'slope', eave: 29.37, peak: 30.22, door: 6.11, garage: 1.85, cut: 1, reach: 5.2,
    enamel: 0xc9bda5, span: 2.64, width: 1.34, recess: 0.3 }],
  ['0136532', { anchor: -8775.94, count: 7, edge: 2, end: 6, outline: 'plain', style: 'gold', trim: 0x825035,
    paint: 0xd3b16f, roof: 'flat', eave: 29.56, peak: 29.97, door: 6.02, garage: 1.49, cut: 1.3, reach: 4.9,
    enamel: 0x854931, span: 2.5, width: 1.34, recess: 0.28 }],
  ['0139389', { anchor: -8776.74, count: 4, edge: 2, outline: 'plain', style: 'cross', trim: 0x83504f,
    paint: 0xe1c5ba, roof: 'slope', eave: 29.29, peak: 30.59, door: 6.04, garage: 1.51, cut: 1, reach: 5,
    enamel: 0xab7b71, span: 2.49, width: 1.34, recess: 0.27 }],
  ['0128322', { anchor: -8788.78, count: 4, edge: 0, outline: 'plain', style: 'picket', trim: 0x7c8088,
    paint: 0xc6c9c6, roof: 'slope', eave: 32.37, peak: 33.47, door: 6.81, garage: 1.88, cut: 2.3, reach: 5.2,
    enamel: 0xc7c7c5, span: 2.58, width: 1.34, recess: 0.24 }],
])

const brick = 0x88473b
const gray = 0x615c56

// The second survey ring on this parcel is only 70 cm deep. Its upper
// projection belongs to the house above the drive and inset front door.
export function judah44Porch(lot: Building, parent?: Building) {
  return lot.id === '0175999' && lot.p.length === 4 && lot.p[0][0] === -8779.2 &&
    parent?.id === '0083848' && parent.p.length === 6 && parent.p[0][0] === -8761.29
}

function salon(w: Wall, lot: Building, h: Home) {
  const { p } = lot
  const corner = new Wall(w.b, ...p[2], ...p[3])
  const judah = new Wall(w.b, ...p[1], ...p[2])
  const y = w.b.at(...p[3])
  gate(corner, corner.len / 2, 1.33, iron, true)
  windowPane(corner, corner.len / 2, y + 0.21, 1.31, 1.76, 2, 0.12, iron)
  windowPane(w, 1.83, y + 0.89, 1.88, 2.13, 2, 0.059, h.trim)
  for (const u of [5.17, 9.34, 13.72, h.garage]) {
    windowPane(w, u, y + 2.11, 2.48, 1.24, 2, 0.041, h.trim)
    w.ledge(h.trim, u, y + 2.11, 2.51, 0.097, 0.26, 0.12)
  }
  for (const face of [w, corner, judah]) {
    face.ledge(h.paint, face.len / 2, h.eave - 1.39, face.len, 0.13, 0.23, 0.11)
    const count = Math.ceil(face.len / 5.2)
    for (let i = 0; i <= count; i++)
      face.ledge(h.paint, i * face.len / count, h.eave - 0.54, 0.23, 1.56, 0.11, 0.055)
  }
  const floor = w.b.at(...point(w, h.garage, 0))
  w.ledge(h.enamel, h.garage, floor + 1.03, h.span, 2.06, 0.11, 0.061)
  for (let i = 1; i < 17; i++)
    w.ledge(h.trim, h.garage, floor + 0.12 * i, h.span, 0.019, 0.047, 0.13)
  driveway(w, h.garage, h.cut, h.reach, 0xb1a597, h.span)
}

// The house occupies the back of its parcel. The frontage in the street
// photograph is the fence spanning the gap between the two adjacent homes.
function rearLot(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const p = lot.p
  shell(b, parts, p, lot.base - 1, h.eave, h.paint)
  const w = new Wall(b, ...p[3], ...p[8])
  roomRoof(w, parts, h, 'hip')
  if (near) {
    const front = new Wall(b, ...p[5], ...p[6])
    windowPane(front, front.len / 2, h.eave - 2.31, 2.14, 1.72, 2, 0.08, h.trim)
  }
  const fence = new Wall(b, -8775.11, 2190.91, -8775.9, 2198.51)
  const y = b.at(fence.x, fence.z)
  for (const [u, width] of [[1.66, 3.32], [6.67, 1.93]]) {
    block(fence, parts, u, width, 0.05, 0.12, y - 0.29, y + 2.01, 0xb79753)
    if (near) for (let j = 0; j < width / 0.23; j++)
      fence.ledge(0x957744, u - width / 2 + j * 0.23, y + 0.95, 0.022, 2.1, 0.026, 0.061)
  }
  meshFence(panel(fence, 3.32, 5.71, 0), parts, near, 0x8e8a7b)
}

function sideDoor(w: Wall, x: number, width: number, paint: number, reach: number) {
  const y = w.b.at(...point(w, x, 0))
  w.ledge(paint, x, y + 1.09, width, 2.18, 0.11, 0.068)
  windowPane(w, x, y + 1.36, width - 0.16, 0.59, 2, 0.13, paint)
  w.ledge(iron, x - width * 0.32, y + 1.09, 0.046, 0.17, 0.045, 0.16)
  driveway(w, x, x, reach, 0xb5a89b, width + 0.07)
}

function twins(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { eave, style, paint, trim } = h
  const plain = style === 'plain'
  for (const x of [w.len * 0.256, w.len * 0.744]) {
    if (plain) {
      if (near) windowPane(w, x, eave - 2.34, 3.21, 1.59, 3, 0.04, trim)
      continue
    }
    const faces = bow(w, parts, x, w.len * 0.379, eave - 3.12, eave, paint)
    if (!near) continue
    for (const face of faces) {
      const u = face.len / 2
      windowPane(face, u, eave - 2.54, face.len - 0.16, 1.7, 1, 0.04, trim)
      if (style === 'aqua') face.ledge(0x449892, u, eave - 0.52, face.len - 0.21, 0.23, 0.12, 0.06)
      if (style === 'red') arch(face, u, eave - 0.73, face.len / 2 - 0.06, 0.02, 0.37, 0.067, ivory, paint)
      if (style === 'rose' || style === 'red') {
        tileEdge(face, eave)
        w.b.triangle('flat', brick, face.pt(0, eave, 0.23), face.pt(face.len, eave, 0.23), w.pt(x, eave + 0.53, -0.29))
      }
    }
  }
  if (style === 'willow') {
    block(w, parts, w.len / 2, w.len - 1.68, 0.05, 0.73, eave + 0.36, eave + 0.84, paint)
    roomRoof(panel(w, 0, w.len, 1.01), parts, { paint, eave, peak: eave + 0.47 }, 'slope', brick, eave + 0.47, 1.58)
    if (near) tileEdge(panel(w, 0, w.len, 1.01), eave)
  }
  if (!near) return
  if (plain) pairDrive(w, { ...h, garage: 6.21, cut: 5.92 }, h.enamel, 0)
  if (['aqua', 'red', 'rose'].includes(style)) sideDoor(w, style === 'rose' ? 4.51 : 3.15, 0.89, h.enamel, h.reach)
  if (style === 'red') tileEdge(w, eave)
}

function flight(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, paint, door, eave } = h
  const separate = style === 'mansard'
  const depth = separate ? 2.41 : h.recess!
  const landing = panel(w, 0, w.len, -depth)
  const y = eave - 3.11
  if (separate) block(landing, parts, door, 1.51, 0, 2.29, y - 4.02, eave, paint)
  else block(w, parts, door, h.width + 0.14, 0, depth + 0.12, y + 2.43, eave, paint)
  const blue = style === 'blue'
  avenueSteps(landing, { ...h, paint: blue ? h.trim : paint }, y, 3.67, depth, near, access,
    door < w.len / 2 ? -1 : 1, blue ? 0x8497af : style === 'jewel' ? 0x6b4942 : 0xb4a093)
  if (!near) return
  arch(landing, door, y, 0.56, 1.88, 0.39, 0.09, paint, iron)
  if (style === 'smoke' || blue) {
    for (let i = -4; i <= 4; i++) landing.ledge(0x675f58, door + i * 0.12, y + 1.03, 0.022, 2.07, 0.037, 0.165)
  } else windowPane(landing, door, y + 0.84, 0.73, 1.17, 2, 0.16, paint)
}

function highBays(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, paint, trim, eave, peak, garage } = h
  const blue = style === 'blue', smoke = style === 'smoke'
  const width = style === 'pink' ? 4.33 : style === 'jewel' ? 4.38 : 4.89
  const faces = bow(w, parts, garage, width, eave - 3.08, eave - 0.17, paint, 5)
  if (style === 'jewel') {
    // The two bows flank a narrow court. Its service door is set back
    // behind the front rooms, outside the run of the garage opening.
    const court = panel(w, w.len, w.len + 2.23, -4.25)
    block(court, parts, court.len / 2, court.len, 0, 1.5, eave - 7, eave, paint)
    if (near) {
      sideDoor(court, 0.64, 0.92, 0x998a7a, h.reach + 4.25)
      windowPane(court, 0.64, eave - 2.63, 0.98, 1.78, 1)
    }
  }
  if (blue || smoke) {
    const rear = panel(w, 0.18, w.len - 0.54, -2.82)
    block(rear, parts, rear.len / 2, rear.len, 0, 5.82, eave, peak + 2.63, blue ? 0x99b1c8 : paint)
    if (near) {
      windowPane(rear, 0.87, eave + 1.19, 0.99, 1.35, 1, 0.04, trim)
      windowPane(rear, 4.09, eave + 1.19, 2.78, 1.35, 4)
    }
  }
  if (!near) return
  for (const face of faces) {
    const u = face.len / 2
    windowPane(face, u, eave - 2.64, face.len - 0.12, 1.76, 1, 0.044, trim)
    if (style === 'jewel') {
      arch(face, u, eave - 0.76, face.len / 2 - 0.057, 0.07, 0.41, 0.071, trim, paint)
      for (const dx of [-0.068, 0.068]) face.ledge(iron, u + dx, eave - 0.53, 0.11, 0.13, 0.064, 0.14)
    } else {
      const tile = blue ? 0x477e74 : smoke ? 0x72564e : brick
      const ridge = w.pt(garage, eave + 0.41, -0.28)
      face.b.triangle('flat', tile, face.pt(0, eave - 0.16, 0.21), face.pt(face.len, eave - 0.16, 0.21), ridge)
      for (let j = 0; j < 5; j++) face.b.rod(tile, face.pt(face.len * (j + 0.5) / 5, eave - 0.12, 0.22), ridge, 0.072)
    }
  }
  if (style === 'pink') {
    for (const u of [0.39, 5.19]) w.ledge(trim, u, eave - 1.64, 0.17, 0.98, 0.11, 0.13)
    w.ledge(trim, garage, eave - 0.53, 0.73, 0.137, 0.11, 1.01)
  }
  if (style === 'jewel') for (const x of [0.31, w.len - 0.31])
    tileEdge(panel(w, x - 0.3, x + 0.3, 0), peak)
  if (smoke || blue) for (const s of [-1, 1]) {
    shrub(w, garage + s * 1.95, 1.18, s === 1 && blue ? 2.35 : 1.17)
    if (blue) shrub(w, garage + s * 2.08, 2.34, 0.8)
  }
}

function center(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, trim, paint, eave, peak, garage } = h
  const y = eave - 2.54
  if (style === 'sage') {
    for (const [u, span, z] of [[3.62, 7.26, 0.6], [8.14, 1.78, 0.22]]) {
      block(w, parts, u, span, z, z + 0.96, peak - 0.21, peak, paint)
    }
    block(w, parts, -1.04, 2.12, -1.76, 0.27, eave - 6.68, eave - 3.08, paint)
    if (!near) return
    gate(panel(w, 0, w.len, -1.76), -1.04, 1.04, 0x675b48, false)
    sideDoor(w, 4.8, 0.97, ivory, h.reach)
    for (const u of [1.99, 5.11]) {
      windowPane(w, u, y, 1.29, 1.54, 2, 0.057, trim)
      w.ledge(trim, u, y + 1.61, 1.5, 0.17, 0.23, 0.13)
    }
    windowPane(w, 6.12, y - 2.94, 1.13, 1.24, 1)
    for (const u of [6.26, 7.13, 8.01]) shrub(w, u, 1.27, 1.32)
  } else if (style === 'mansard') {
    const hood = panel(w, 0, 4.26, 0.42)
    const rim = (x: number) => hood.pt(x, eave - 0.09, 0)
    const cap = (x: number) => hood.pt(x, peak + 0.66, -0.69)
    w.b.quad('flat', gray, rim(0), rim(hood.len), cap(3.66), cap(0.6))
    for (const [x, u] of [[0, 0.6], [hood.len, 3.66]])
      w.b.triangle('flat', gray, rim(x), cap(u), hood.pt(x, eave, -1.94))
    block(hood, parts, 2.13, 3.06, -0.66, 1.29, eave, peak + 0.66, gray)
    hood.ledge(trim, 2.13, eave - 0.12, 4.29, 0.135, 0.55, -0.22)
    if (!near) return
    for (let i = 0; i < 16; i++) {
      const edge = (j: number) => hood.pt(2.13 - 1.51 * Math.cos(j * Math.PI / 16),
        eave - 0.17 + 0.74 * Math.sin(j * Math.PI / 16), 0.04)
      w.b.triangle('flat', paint, edge(i), edge(i + 1), hood.pt(2.13, eave - 0.19, 0.04))
      w.b.rod(paint, edge(i), edge(i + 1), 0.068)
    }
    hood.ledge(trim, 2.13, eave + 0.13, 0.16, 0.38, 0.08, 0.08)
    windowPane(w, 2.05, y, 2.47, 1.94, 3)
    windowPane(w, 5.22, y, 1.43, 1.67, 2)
    pairDrive(w, { ...h, garage: 4.79, cut: 4.47 }, h.enamel, 3)
    for (const u of [0.32, 3.36, 6.21]) w.ledge(0xac6141, u, eave - 4.67, 0.41, 3.04, 0.117, 0.074)
    w.ledge(0xac6141, w.len / 2, eave - 3.16, w.len, 0.44, 0.19, 0.09)
  } else if (style === 'brick') {
    roomRoof(panel(w, 1.1, w.len - 1.28, 0.22), parts, h, 'gable', trim, peak + 1.05, 3.65)
    if (!near) return
    for (const u of [1.95, 5.88]) windowPane(w, u, y, 2.69, 1.89, 3)
    for (const [x, width] of [[0.19, 0.36], [1.54, 0.29], [5.01, 1.16], [7.53, 0.66]]) {
      w.ledge(0x783e34, x, eave - 4.64, width, 2.99, 0.084, 0.05)
      for (let j = 0; j < 21; j++) w.ledge(0xa77865, x, eave - 5.97 + 0.132 * j, width, 0.012, 0.058, 0.095)
    }
    w.ledge(brick, w.len / 2, eave - 3.19, w.len, 0.48, 0.139, 0.083)
    sideDoor(w, 0.87, 0.96, 0x847875, h.reach)
  } else {
    const scroll = style === 'scroll'
    const room = projection(w, parts, garage, scroll ? 3.07 : 2.68, eave - 3.04, eave, paint)
    if (scroll) block(w, parts, h.door, 2.32, 0.55, 0.78, eave - 3.01, eave, paint)
    block(w, parts, 0.52, 0.91, 0.14, 0.98, eave - 3.21, peak + 0.42, paint)
    if (!near) return
    w.ledge(paint, 0.52, peak + 0.43, 1.11, 0.14, 1.13, -0.28)
    const u = room.len / 2
    if (scroll) {
      for (const x of [h.door - 0.9, h.door + 0.9])
        w.ledge(paint, x, eave - 4.49, 0.24, 3.05, 0.69, 0.33)
      for (const side of [-1, 1]) {
        const top = (i: number) => room.pt(u + side * i / 10, y + 1.72 + 1.08 / (1 + (i / 5) ** 3), 0.082)
        for (let i = 0; i < 12; i++) {
          room.b.triangle('flat', iron, top(i), top(i + 1), room.pt(u, y + 1.59, 0.078))
          room.b.rod(0xc8ad83, top(i), top(i + 1), 0.12)
        }
        for (let j = 0; j <= 6; j++)
          room.ledge(0xc8ad83, u + 1.23 * side, y + j * 0.31, 0.28, 0.28, 0.164, 0.11)
        room.b.rod(ivory, room.pt(u + side * 0.38, y + 1.61, 0.105), top(4), 0.068)
      }
      windowPane(room, u, y - 0.11, 2.25, 1.79, 4, 0.103, trim)
      railing(room, u, y - 0.14, 2.41, 0.39, ivory)
      const floor = w.b.at(...point(w, garage, 0))
      for (const dx of [-0.75, -0.25, 0.25, 0.75]) {
        const x = garage + dx
        w.b.quad('flat', 0x694c37, w.pt(x - 0.2, floor + 1.59, 0.25), w.pt(x, floor + 1.35, 0.25),
          w.pt(x + 0.2, floor + 1.59, 0.25), w.pt(x, floor + 1.83, 0.25))
      }
    } else {
      const tiles = (l: number, r: number, base: number, high: number, z: number, back: number) => {
        const foot = (x: number) => w.pt(x, base, z)
        const head = (x: number) => w.pt(x, high, back)
        w.b.quad('flat', brick, foot(l), foot(r), head(r), head(l))
        for (let x = l + 0.085; x < r; x += 0.201) w.b.rod(0xa7523d, foot(x), head(x), 0.145)
      }
      tiles(0.96, 3.92, eave + 0.1, peak, 0.71, -3.235)
      tiles(3.92, w.len - 1.26, eave - 0.07, peak, 0.37, -3.235)
      tiles(w.len - 1.26, w.len, eave - 1.81, eave - 1.01, 0.42, 0)
      w.ledge(paint, w.len - 0.63, eave - 1.86, 1.26, 0.14, 0.39, 0.18)
      for (const dx of [-0.58, 0.58])
        windowPane(w, garage + dx, eave - 4.32, 0.68, 0.46, 1, 0.18, trim)
      windowPane(room, u, y - 0.06, 2.24, 2.21, 3, 0.07, trim)
      windowPane(w, 5.38, y + 0.65, 1.26, 1.15, 1, 0.07, 0x554e47)
      for (const s of [-1, 1]) shrub(w, h.door + s * 1.37, 1.02, 1.38)
    }
  }
}

function south(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style, paint, trim, eave } = h
  const y = eave - 2.49
  const picket = style === 'picket'
  if (picket) {
    const fence = panel(w, 3.61, w.len + 1.45, 2.39)
    const side = new Wall(w.b, ...lot.p[1], ...lot.p[2])
    const end = new Wall(w.b, ...point(fence, fence.len, 0), ...point(side, side.len, 1.28))
    for (const rail of [fence, end]) {
      const at = rail.b.at(...point(rail, 0, 0))
      parts.push(volume(rail, rail.len / 2, 0, rail.len, 0.12, at - 0.39, at + 1.09))
      if (!near) continue
      for (let x = 0; x < rail.len; x += 0.17) rail.ledge(ivory, x, at + 0.49, 0.102, 1.2, 0.068, 0)
      for (const y of [0.23, 0.89]) rail.ledge(ivory, rail.len / 2, at + y, rail.len, 0.093, 0.11, -0.06)
    }
    if (!near) return
    for (const face of [w, side]) {
      for (let j = 0; j < 36; j++) face.ledge(0x969699, face.len / 2, eave - 0.14 - 0.24 * j,
        face.len, 0.013, 0.019, 0.011)
      for (const u of [1.88, 6.19]) {
        windowPane(face, u, y, 2.23, 1.71, 2, 0.05, ivory)
        windowPane(face, u, y - 3.01, 2.21, 1.76, 2, 0.05, ivory)
        balcony(panel(face, u - 1.2, u + 1.2, 0.1), 2.38, y - 3.11, trim, false)
      }
    }
    windowPane(side, 1.61, y - 6.13, 1.31, 1.63, 2)
    return
  }
  if (style === 'gold' || style === 'cross') {
    const room = projection(w, parts, 5.47, 4.13, eave - 3.06, eave, paint)
    if (style === 'cross') roomRoof(room, parts, h, 'gable', trim, h.peak, 4.26)
    else block(room, parts, room.len / 2, room.len, 0, 0.73, eave, h.peak + 0.09, paint)
    if (!near) return
    const u = room.len / 2
    windowPane(room, u, y, 1.89, 1.73, 2, 0.066, trim)
    balcony(room, 2.12, y - 0.06, trim, true)
    windowPane(w, 1.69, y, 1.83, 1.69, 2, 0.061, trim)
    w.ledge(trim, 1.69, y - 0.13, 2.42, 0.12, 0.36, 0.19)
    if (style === 'cross') for (let j = 0; j < 6; j++)
      room.ledge(trim, u, eave + 0.13 + j * 0.103, 0.49, 0.066, 0.09, 0.079)
    shrub(w, 3.68, 0.84, 1.28)
    shrub(w, 4.47, 0.88, 1.07)
  } else if (near) {
    const green = style === 'garden'
    for (const u of [1.83, 5.46]) {
      windowPane(w, u, y, 2.16, 1.59, 2, 0.063, trim)
      if (green) w.ledge(trim, u, y - 0.04, 2.32, 0.18, 0.41, 0.17)
    }
    for (let j = 1; j < (green ? 24 : 12); j++)
      w.ledge(green ? 0x657151 : 0xb2aba4, w.len / 2, eave - 0.26 * j, w.len, 0.019, 0.034, 0.025)
    if (!green) sideDoor(w, 0.86, 0.84, paint, h.reach)
  }
}

export const judah44EastSite = (id: string) => homes.has(id)

export function judah44East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const spec = homes.get(lot.id)
  if (!spec || lot.p.length !== spec.count || lot.p[0][0] !== spec.anchor) return
  const h = { ...spec, reach: spec.reach - 2.31 }
  const { style, paint, eave, door } = h
  const parts: Part[] = []
  if (style === 'yard') rearLot(b, lot, parts, h, near)
  else {
    if (style === 'round') h.width = 1.93
    const w = streetShell(b, lot, parts, h)
    if (style === 'round')
      roomRoof(panel(w, 0.96, w.len - 1.26, 0), parts, h, h.roof, brick)
    else roomRoof(w, parts, h, h.roof, style === 'scroll' ? brick : gray)
    if (style === 'salon') {
      if (near) salon(w, lot, h)
    } else {
      const raised = ['smoke', 'jewel', 'pink', 'blue'].includes(style)
      if (raised || style === 'mansard' || style === 'sage') flight(w, parts, h, near, access)
      else {
        const bottom = style === 'picket' ? eave - 6.25 : eave - 3.1
        block(w, parts, door, h.width + 0.16, 0, (h.recess ?? 0) + 0.04, bottom, eave, paint)
        if (near) {
          if (style === 'scroll')
            sideDoor(panel(w, 0, w.len, -h.recess!), door, 1.18, 0xa18a76, h.reach + h.recess!)
          else pairEntry(w, h, style === 'white' ? 'bars' : 'round')
          if (style === 'scroll') {
            const floor = b.at(...point(w, door, 0))
            for (const x of [door - 0.77, door + 0.77])
              for (let j = 0; j < 7; j++)
                w.ledge(0xc8ad83, x, floor + 0.2 + j * 0.33, 0.294, 0.31, 0.067, 0.7)
          }
          if (style === 'round') {
            const y = b.at(...point(w, door, 0))
            for (let j = 0; j < 20; j++) {
              const at = (i: number) => w.pt(door - Math.cos(i * Math.PI / 20) * 1.08,
                y + 1.63 + Math.sin(i * Math.PI / 20) * 0.94, 0.13)
              b.rod(paint, at(j), at(j + 1), 0.19)
            }
          }
        }
      }
      if (near) {
        const light = ['plain', 'willow', 'round', 'scroll', 'garden', 'picket'].includes(style) ? 0 : 3
        pairDrive(w, h, style === 'cross' ? 0xe8d6c8 : h.enamel, light)
      }
      if (raised) highBays(w, parts, h, near)
      else if (['willow', 'plain', 'aqua', 'rose', 'red'].includes(style)) twins(w, parts, h, near)
      else if (['sage', 'mansard', 'brick', 'round', 'scroll'].includes(style)) center(w, parts, h, near)
      else south(w, lot, parts, h, near)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
