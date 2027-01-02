import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { block, projection, sign } from './surveyDetails'
import { balcony, roomRoof, streetShell, turningSteps } from './rowHouse'
import { fanlights, meshFence, pairDrive, pairEntry, pairedRooms, quoins, returnHip, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'galleries' | 'cream' | 'blue' | 'veneer' | 'sage' | 'stair' | 'sunshine' | 'sand'
    | 'charcoal' | 'mint' | 'juliet' | 'brick' | 'cap' | 'frame' | 'stone' | 'brown' | 'tile'
    | 'rail' | 'olive' | 'white' | 'wawona'
}

// East side of 44th. The sequence of garage doors reverses at the
// recessed balcony immediately south of the pink tile parapet.
const homes = new Map<string, Home>([
  ['0015750', { anchor: -9017.61, count: 8, edge: 1, end: 4, outline: 'plain', style: 'galleries', trim: 0xe9e4da,
    paint: 0xc0bcb2, roof: 'flat', eave: 24.99, peak: 25.31, door: 12.57, garage: 2.05, cut: 2.12, reach: 3.62,
    enamel: 0xb5afa2, span: 2.96, width: 3.36, recess: 1.32 }],
  ['0143529', { anchor: -9016.95, count: 6, edge: 2, end: 5, outline: 'plain', style: 'cream', trim: 0xefece4,
    paint: 0xdfd0ac, roof: 'gable', eave: 22.69, peak: 23.87, door: 5.66, garage: 1.87, cut: 1.45, reach: 6.07,
    enamel: 0xece9e2, span: 2.57, width: 1.4, recess: 0.79 }],
  ['0139350', { anchor: -9017.77, count: 4, edge: 2, outline: 'plain', style: 'blue', trim: 0xe2e5e6,
    paint: 0x75839a, roof: 'hip', eave: 22.72, peak: 23.81, door: 5.88, garage: 1.89, cut: 1.69, reach: 6.42,
    enamel: 0x6b7d95, span: 2.58, width: 1.4, recess: 0.87 }],
  ['0142304', { anchor: -9018.57, count: 4, edge: 2, outline: 'plain', style: 'veneer', trim: 0xe9e2d7,
    paint: 0xae9c82, roof: 'gable', eave: 22.8, peak: 24.32, door: 5.59, garage: 1.78, cut: 1.09, reach: 6.31,
    enamel: 0xd8cdb7, span: 2.62, width: 1.4, recess: 0.83 }],
  ['0040486', { anchor: -9012.44, count: 8, edge: 6, outline: 'plain', style: 'sage', trim: 0xdfe3da,
    paint: 0x96a395, roof: 'hip', eave: 22.77, peak: 24.14, door: 5.83, garage: 1.94, cut: 1.2, reach: 6.38,
    enamel: 0xe1e5dd, span: 2.56, width: 1.4, recess: 0.88 }],
  ['0062007', { anchor: -9012.57, count: 4, edge: 2, outline: 'plain', style: 'stair', trim: 0xf0eee2,
    paint: 0xbe9e5d, roof: 'slope', eave: 22.63, peak: 24.13, door: 3.04, garage: 5.61, cut: 5.85, reach: 6.95,
    enamel: 0xb49b65, span: 2.54, width: 1.4, recess: 0 }],
  ['0043790', { anchor: -9012.45, count: 4, edge: 2, outline: 'plain', style: 'sunshine', trim: 0xedeff1,
    paint: 0x75bed9, roof: 'flat', eave: 22.68, peak: 23.18, door: 5.75, garage: 1.83, cut: 1.59, reach: 6.41,
    enamel: 0x558ab7, span: 2.58, width: 1.4, recess: 0.94 }],
  ['0113614', { anchor: -9021.67, count: 8, edge: 6, outline: 'plain', style: 'sand', trim: 0xebe6da,
    paint: 0xd3ccb1, roof: 'hip', eave: 22.68, peak: 23.51, door: 5.75, garage: 1.81, cut: 0.77, reach: 6.44,
    enamel: 0xe6e1cd, span: 2.54, width: 1.4, recess: 0.72 }],
  ['0141059', { anchor: -9022.56, count: 4, edge: 2, outline: 'plain', style: 'charcoal', trim: 0x25282e,
    paint: 0x777e89, roof: 'gable', eave: 22.69, peak: 24.15, door: 5.86, garage: 1.88, cut: 1.12, reach: 6.48,
    enamel: 0x555966, span: 2.58, width: 1.4, recess: 0.89 }],
  ['0145074', { anchor: -9033.95, count: 4, edge: 0, outline: 'plain', style: 'mint', trim: 0xf3f2ec,
    paint: 0xc7d2c4, roof: 'hip', eave: 22.73, peak: 23.77, door: 5.54, garage: 1.87, cut: 1.74, reach: 6.53,
    enamel: 0xebede6, span: 2.55, width: 1.4, recess: 0.67 }],
  ['0131340', { anchor: -9023.05, count: 4, edge: 2, outline: 'plain', style: 'juliet', trim: 0xe9e5df,
    paint: 0xd4c4a7, roof: 'slope', eave: 22.7, peak: 23.66, door: 5.82, garage: 1.84, cut: 0.94, reach: 6.55,
    enamel: 0xe6dfd4, span: 2.52, width: 1.4, recess: 0.91 }],
  ['0091911', { anchor: -9024.81, count: 8, edge: 6, outline: 'plain', style: 'brick', trim: 0x614c44,
    paint: 0xdfdddf, roof: 'gable', eave: 22.91, peak: 24.16, door: 5.88, garage: 1.97, cut: 1.16, reach: 6.29,
    enamel: 0xe1e0dc, span: 2.69, width: 1.4, recess: 0.84 }],
  ['0117965', { anchor: -9025.55, count: 8, edge: 6, outline: 'plain', style: 'cap', trim: 0x3b3733,
    paint: 0xd6d6c4, roof: 'gable', eave: 22.99, peak: 24.32, door: 5.79, garage: 1.94, cut: 1.34, reach: 6.32,
    enamel: 0xd8d6cb, span: 2.52, width: 1.4, recess: 0.89 }],
  ['0100939', { anchor: -9022.85, count: 4, edge: 2, outline: 'plain', style: 'frame', trim: 0xebece8,
    paint: 0x919a9f, roof: 'hip', eave: 23.08, peak: 24.25, door: 5.61, garage: 1.96, cut: 1.29, reach: 6.26,
    enamel: 0xe2e3e0, span: 2.61, width: 1.4, recess: 0.78 }],
  ['0106682', { anchor: -9027.15, count: 6, edge: 4, outline: 'plain', style: 'stone', trim: 0xc9c4b5,
    paint: 0xd6d1bc, roof: 'flat', eave: 23.11, peak: 23.71, door: 5.81, garage: 1.89, cut: 0.84, reach: 6.39,
    enamel: 0xd9d5c7, span: 2.62, width: 1.4, recess: 0.91 }],
  ['0098236', { anchor: -9038.88, count: 4, edge: 0, outline: 'plain', style: 'brown', trim: 0xe8e6e2,
    paint: 0x9e7060, roof: 'hip', eave: 23.19, peak: 24.31, door: 5.88, garage: 1.87, cut: 1.65, reach: 6.39,
    enamel: 0x85503b, span: 2.59, width: 1.4, recess: 0.73 }],
  ['0088709', { anchor: -9039.71, count: 4, edge: 0, outline: 'plain', style: 'tile', trim: 0xe9e3e5,
    paint: 0xdbacb6, roof: 'flat', eave: 23.26, peak: 23.94, door: 5.59, garage: 1.85, cut: 0.82, reach: 6.4,
    enamel: 0xd7aeb7, span: 2.48, width: 1.4, recess: 0.89 }],
  ['0128238', { anchor: -9029.19, count: 4, edge: 2, outline: 'plain', style: 'rail', trim: 0xeeeae2,
    paint: 0xdcd1a5, roof: 'slope', eave: 23.39, peak: 24.49, door: 1.78, garage: 5.79, cut: 4.91, reach: 5.39,
    enamel: 0xeee8d8, span: 2.56, width: 1.4, recess: 0.81 }],
  ['0135673', { anchor: -9029.93, count: 4, edge: 2, outline: 'plain', style: 'olive', trim: 0x4a483c,
    paint: 0x939982, roof: 'hip', eave: 23.48, peak: 24.86, door: 1.83, garage: 5.61, cut: 4.0, reach: 5.85,
    enamel: 0x848772, span: 2.49, width: 1.4, recess: 0.93 }],
  ['0124343', { anchor: -9030.67, count: 4, edge: 2, outline: 'plain', style: 'white', trim: 0x858793,
    paint: 0xdedde2, roof: 'slope', eave: 23.5, peak: 24.55, door: 1.81, garage: 5.79, cut: 4.78, reach: 5.48,
    enamel: 0x6f737d, span: 2.54, width: 1.4, recess: 0.78 }],
  ['0133200', { anchor: -9043.71, count: 4, edge: 0, outline: 'plain', style: 'wawona', trim: 0x4d4e4f,
    paint: 0xc9b685, roof: 'hip', eave: 23.41, peak: 24.67, door: 1.74, garage: 5.78, cut: 4.2, reach: 5.9,
    enamel: 0x41464a, span: 2.51, width: 1.4, recess: 0.86 }],
])

export const vicente44EastSite = (id: string) => homes.has(id)

function galleries(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const w = streetShell(b, lot, parts, h)
  const { eave, paint, trim, door, enamel } = h
  const north = new Wall(b, ...lot.p[0], ...lot.p[1])
  const south = new Wall(b, ...lot.p[4], ...lot.p[5])
  const levels = [19.18, 22.06]
  block(w, parts, door, 3.56, 0.032, 1.53, levels[0], eave, paint)
  block(w, parts, w.len / 2, w.len + 1.24, 1.3, 11.83, eave, h.peak, trim)
  const bays = [projection(w, parts, 3.07, 6.14, levels[0], eave, paint),
    projection(w, parts, w.len - 3.07, 6.14, levels[0], eave, paint)]
  // The side fence stops short of the next house. Its driveway has a separate curb cut.
  const fence = panel(w, w.len, w.len + 5.55, 0.04)
  block(fence, parts, fence.len / 2, fence.len, 0.09, 0.16, lot.base - 0.17, lot.base + 1.71, 0xaaa89c)
  if (!near) return
  for (let x = 0.06; x < fence.len; x += 0.16)
    fence.ledge(0x938f83, x, lot.base + 0.86, 0.018, 1.71, 0.029, 0.11)
  for (const x of [h.garage, 5.37, 8.68, 16.48, 19.81, 23.12]) {
    const y = b.at(...point(w, x, 0))
    driveway(w, x, x, h.reach, 0xb1a798, 3.26)
    w.ledge(0x776e64, x, y + 1.03, 3.02, 2.48, 0.07, 0.046)
    w.ledge(enamel, x, y + 1.06, h.span, 2.34, 0.06, 0.103)
    for (const dy of [0.6, 1.16, 1.72]) w.ledge(0x8c8178, x, y + dy, h.span, 0.021, 0.022, 0.141)
    for (const dx of [-1.16, 1.16]) w.ledge(0x7e4639, x + dx, y + 0.24, 0.36, 0.17, 0.06, 0.147)
  }
  const gate = pairEntry(w, h, 'bars')
  for (const s of [-1, 1]) {
    const u = door + s * 1.42
    w.ledge(0x825d50, u, gate + 0.14, 0.89, 0.34, 0.43, 0.24)
    shrub(w, u, 0.36, 1.17)
  }
  const rail = 0x302f32
  for (const y of levels) {
    for (const bay of bays) windowPane(bay, bay.len / 2, y + 0.86, 1.91, 1.51, 2, 0.067, trim)
    for (const x of [1.61, 4.31, 8.96]) windowPane(north, x, y + 0.79, 1.37, 1.48, 2, 0.066, trim)
    windowPane(south, 1.36, y + 0.83, 1.71, 1.51, 2, 0.064, trim)
    for (const x of [8.22, 13.24, 16.74]) windowPane(w, x, y + 0.12, x > 15 ? 2.74 : 1.94, 1.98, 2, 0.062, trim)
    windowPane(w, 10.7, y + 1.76, 1.28, 0.54, 2, 0.059, trim)
    w.ledge(rail, door, y, 13.04, 0.097, 1.12, 0.55)
    for (let i = 0; i <= 82; i++) w.ledge(rail, door - 6.48 + i * 12.96 / 82, y + 0.56, 0.032, 1.12, 0.039, 1.1)
    for (const dy of [0.1, 1.1]) w.ledge(rail, door, y + dy, 13.04, 0.053, 0.053, 1.1)
    for (let i = 0; i < 13; i++) {
      const x = door - 6 + i
      b.rod(rail, w.pt(x, y - 0.56, 0.06), w.pt(x, y, 1.06), 0.042)
    }
  }
  for (const [x, y, run] of [[9.96, levels[0], 1.44], [14.45, levels[1], 0]]) {
    const step = (t: number, dx = 0) => w.pt(x + t * run + dx, y + 2.9 * t, 1.19)
    for (const dx of [-0.34, 0.34]) b.rod(rail, step(0, dx), step(1.12, dx), 0.047)
    for (let j = 0; j <= 10; j++) b.box(rail, ...step(j / 10), 0.72, 0.045, 0.069, w.yaw)
  }
}

function stair(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const w = streetShell(b, lot, parts, h)
  const { paint, door, eave, trim } = h, y = eave - 2.91
  turningSteps(w, h, parts, y, false, 0x94796d, near, access, false, 1.76, 0.94, 0.56)
  const room = projection(w, parts, (w.len + 3.59) / 2, w.len - 3.59, y, eave, paint)
  roomRoof(panel(w, 0, w.len, 0.68), parts, { ...h, frontHip: true }, 'hip', 0x765546, h.peak, 5.11)
  block(w, parts, 0.096, 0.17, 1.81, 1.91, y - 1.15, eave, paint)
  if (!near) return
  pairDrive(w, h, h.enamel, 0)
  w.ledge(trim, door, y + 1.11, 1.09, 2.23, 0.13, 0.074)
  windowPane(w, door, y + 0.91, 0.84, 1.24, 2, 0.151, trim)
  roundel(room, 0.72, y + 1.81, 0.29, 6, 0.159)
  windowPane(room, 2.68, y + 0.68, 2.08, 1.61, 3, 0.062, trim)
  for (const x of [3.94, 6.97]) shrub(w, x, 1.51, 0.91)
}

function row(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, owned: MeshLambertMaterial[]) {
  const { style: s, paint, trim, eave, peak, door, garage } = h
  const y = eave - 2.91
  const reverse = s === 'rail' || s === 'olive' || s === 'white' || s === 'wawona'
  const hip = s === 'frame' || s === 'mint' || s === 'olive' || s === 'wawona'
  const tile = s === 'veneer' || s === 'cap' || s === 'rail' || s === 'cream' ? 0x775748
    : s === 'charcoal' || s === 'mint' || s === 'sage' ? 0x373741 : 0x62605f
  const { w, l, r, main } = pairedRooms(b, lot, parts, {
    ...h, project: reverse ? 'left' : 'right', frontHip: hip, gambrel: s === 'cream' || s === 'brick',
  }, tile, paint, s === 'charcoal' || s === 'veneer' || s === 'cap' || s === 'blue' || s === 'olive' || s === 'wawona' ? 'hip' : 'slope', 0.63)
  const side = s === 'wawona' ? new Wall(b, ...lot.p[1], ...lot.p[2]) : null
  if (side) returnHip(side, parts, eave, tile)
  if (reverse) {
    block(w, parts, 3.91, 0.81, -0.29, 0.87, eave, peak + 0.59, paint)
    block(w, parts, 3.91, 0.91, -0.23, 0.97, peak + 0.55, peak + 0.69, trim)
  }
  if (s === 'cap') block(r, parts, r.len / 2, 0.83, 0.089, 0.43, peak - 0.38, peak + 0.21, paint)
  if (s === 'tile') for (const u of [0.31, r.len - 0.31])
    block(r, parts, u, 0.62, 0.09, 0.61, y, peak + 0.41, paint)
  if (s === 'blue' || s === 'cream') {
    const d = h.reach - 0.09
    meshFence(panel(w, garage + 1.43, door - 0.79, d), parts, near, iron)
    meshFence(panel(w, door + 0.79, w.len - 0.05, d), parts, near, iron)
    if (s === 'blue') block(w, parts, w.len - 0.08, 0.13, d, d, lot.base - 0.33, lot.base + 0.95, 0x8d3833)
  }
  if (!near) return
  const round = s === 'cream' || s === 'sage' || s === 'blue' || s === 'charcoal' || s === 'olive' || s === 'veneer' || s === 'brick' || s === 'frame'
  const gate = pairEntry(w, h, round ? 'round' : s === 'tile' || s === 'sand' || s === 'juliet' ? 'bars' : 'cross')
  const fan = s === 'sunshine' || s === 'sand'
  const glazed = s === 'cream' || s === 'sage' || s === 'charcoal' || s === 'tile' || reverse
  const grade = pairDrive(w, h, s === 'wawona' ? paint : s === 'white' ? 0xb6b4b7
    : s === 'sunshine' ? 0x93c6d4 : h.enamel, glazed ? 3 : 0, 0xb7ad9f, reverse || s === 'sage' ? 3 : 2)
  if (fan) fanlights(w, h, grade, 2)
  // Light coursed stone and painted brick retain their own color in daylight.
  // The red clay material is reserved for the unpainted brick base.
  const masonry = s === 'veneer' || s === 'stone' || s === 'sunshine' || s === 'brown' || s === 'brick' || s === 'cap' || side || s === 'white'
  const brick = s === 'brick' || s === 'cap' ? 0xc18568 : s === 'brown' ? 0xbe9587 : side ? 0xf5dfb1
    : s === 'white' ? 0x7a7071 : s === 'sunshine' ? 0x947a66 : 0xdbcab3
  const base = Math.min(grade, gate) - 0.24
  if (masonry) {
    const a = door - h.width / 2, c = door + h.width / 2
    function courses(f: Wall, x: number, end: number, bottom: number, top: number) {
      const span = end - x
      const clay = s === 'brick'
      f.face(clay ? 'brick' : 'flat', clay ? 0xffffff : brick, x, bottom, span, top - bottom, 0.014)
      if (clay) return
      const seam = s === 'white' ? 0x554e50 : side ? 0xb39f77 : s === 'brown' || s === 'cap' ? 0x8d695b : 0xa8977e
      const step = side || s === 'brown' || s === 'white' ? 0.12 : 0.23
      for (let j = 1; bottom + j * step < top; j++) {
        const v = bottom + j * step
        f.ledge(seam, x + span / 2, v, span, 0.012, 0.019, 0.021)
        if (s === 'sunshine') {
          const count = Math.ceil(span / 0.49) + j % 2
          const width = span / count
          for (let i = 0; i < count; i++)
            f.face('flat', [0xbd9d80, 0xa78c77, 0xd1b99d][(i + j * 2) % 3], x + i * width, v - step, width - 0.014, step - 0.014, 0.027)
        } else if (step > 0.2) for (let u = x + 0.29 + (j % 3) * 0.21; u < end; u += 0.76)
          f.ledge(seam, u, v - step / 2, 0.014, step, 0.019, 0.021)
      }
    }
    courses(w, 0, a, base, y)
    courses(w, c, w.len, base, y)
    courses(w, a, c, gate + 2.22, y)
    if (s === 'veneer') for (const f of [l, r]) courses(f, 0, f.len, y, eave)
    if (side) {
      courses(side, 0, side.len, base, y)
      for (const x of [side.len * 0.58, side.len * 0.78]) {
        windowPane(side, x, y + 0.68, 1.17, 1.42, 2, 0.064, trim)
        windowPane(side, x, grade + 1.61, 1.32, 0.55, 2, 0.064, trim)
      }
    }
  }
  if (s === 'sunshine') {
    r.ledge(0x152d65, r.len / 2, y + 0.41, 3.07, 0.83, 0.24, 0.133)
    const sun = r.len / 2 - 1.16
    for (let j = 0; j < 8; j++) {
      const angle = j * Math.PI / 4
      b.rod(0xffd851, r.pt(sun, y + 0.44, 0.28),
        r.pt(sun + 0.22 * Math.cos(angle), y + 0.44 + 0.22 * Math.sin(angle), 0.28), 0.052)
    }
    sign(r, owned, 'LITTLE SUNSHINE', '#ffdf69', r.len / 2 + 0.26, y + 0.33, 2.29, 0.32, 0.263)
    for (const u of [3.47, 4.01]) w.ledge(0xb23840, u, gate + 1.34, 0.51, 0.61, 0.29, 0.18)
  }
  if (s === 'tile') tileEdge(panel(r, 0.61, r.len - 0.61, 0.05), peak - 0.08)
  if (s === 'frame' || s === 'olive') quoins(main, y, s === 'frame' ? trim : paint)
  if (s === 'sage') for (const u of [0.06, l.len / 3, l.len * 2 / 3, l.len - 0.06])
    l.ledge(trim, u, y + 1.46, 0.078, 2.92, 0.092, 0.55)
  const stripes = s === 'tile' || s === 'stone' || s === 'sand' || s === 'charcoal' || s === 'rail' ||
    s === 'cap' || s === 'brick' || s === 'brown' || side
  if (stripes) {
    const seam = s === 'tile' ? 0xb3838b : s === 'brown' ? 0x68473c : s === 'charcoal' ? 0x555962 : 0xb3a594
    const faces = side ? [r, side] : s === 'rail' ? [l] : [l, r]
    for (const f of faces) for (let j = 1; j <= 15; j++)
      f.ledge(seam, f.len / 2, y + j * 0.18, f.len, 0.019, 0.046, 0.021)
    if (s === 'tile' || s === 'charcoal') for (const [a, c] of [[0, door - 0.74], [door + 0.74, w.len]])
      for (let j = 1; j <= 16; j++) w.ledge(seam, (a + c) / 2, y - j * 0.18, c - a, 0.022, 0.041, 0.017)
  }
  if (s === 'white' || s === 'sand') for (const f of s === 'white' ? [l, r] : [w])
    for (let u = 0.1; u < f.len; u += 0.34) {
      if (s === 'sand' && Math.abs(u - door) < 0.73) continue
      f.ledge(0xb2aea6, u, s === 'white' ? y + 1.43 : y - 1.43, 0.027, 2.86, 0.041, 0.016)
    }
  if (s === 'juliet' || s === 'rail' || s === 'white')
    balcony(r, s === 'juliet' ? 2.91 : r.len - 0.14, y + 0.21, s === 'white' ? 0x939397 : ivory, false)
  if (s === 'charcoal') balcony(l, 2.93, y + 0.32, iron, true)
  for (const f of [l, r]) {
    const right = f === r
    const width = right ? s === 'rail' || s === 'white' ? 2.03 : 2.37 : s === 'sage' ? 3.15 : 1.86
    const sill = y + (right && s === 'sunshine' ? 0.97 : right && (s === 'rail' || s === 'white' || s === 'juliet') ? 0.24 : right ? 0.57 : 0.69)
    const grid = s === 'sand' || s === 'blue' || s === 'sunshine' || s === 'sage' || s === 'cream'
    const lights = right ? s === 'charcoal' || s === 'cream' ? 4 : 3 : s === 'sage' ? 4 : 2
    const rim = s === 'brick' || s === 'cap' || s === 'olive' || s === 'charcoal' ? ivory : trim
    windowPane(f, f.len / 2, sill, width, y + 2.38 - sill, lights, 0.066, rim)
    if (grid || (right && (s === 'mint' || s === 'tile' || s === 'brown' || s === 'frame' || s === 'charcoal')))
      f.ledge(rim, f.len / 2, sill + (grid ? 0.83 : 0.48), width, 0.052, 0.062, 0.14)
    if (s === 'sunshine') {
      const height = y + 2.38 - sill
      for (let j = -4; j <= 4; j++)
        f.ledge(trim, f.len / 2 + j * width / 9, sill + height / 2, 0.027, height, 0.038, 0.19)
    }
    if (s === 'blue') for (let j = -3; j <= 3; j++)
      f.ledge(iron, f.len / 2 + j * width / 6, sill + 0.88, 0.032, 1.71, 0.05, 0.18)
    if (s === 'brick' || s === 'cap' || s === 'cream') for (const sign of [-1, 1])
      f.ledge(trim, f.len / 2 + sign * (width / 2 - 0.17), sill + 0.85, 0.34, 1.71, 0.083, 0.15)
    if (!right && (s === 'mint' || s === 'tile' || s === 'blue'))
      f.ledge(trim, f.len / 2, sill - 0.09, width + 0.21, 0.15, 0.32, 0.14)
  }
  if (s === 'cream' || s === 'tile') {
    const x = s === 'tile' ? 7.09 : 4.16
    shrub(w, x, 2.68, 1.86)
    shrub(w, x + 0.08, 2.59, 2.31)
  }
  if (s === 'juliet' || s === 'sage' || s === 'blue' || s === 'rail' || s === 'olive' || side)
    for (const u of [3.61, reverse ? 0.44 : w.len - 0.46])
      shrub(w, u, s === 'juliet' ? 2.21 : 0.94, s === 'juliet' || s === 'sage' ? 1.29 : 0.93)
}

export function vicente44East(b: Batch, lot: Building, near: boolean, access?: Access, owned: MeshLambertMaterial[] = []) {
  const h = homes.get(lot.id)
  if (!h || h.count !== lot.p.length || h.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  if (h.style === 'galleries') galleries(b, lot, parts, h, near)
  else if (h.style === 'stair') stair(b, lot, parts, h, near, access)
  else row(b, lot, parts, h, near, owned)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
