import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, roomRoof, streetShell } from './rowHouse'
import { fanlights, meshFence, yardFence, pairedRooms, pairDrive, pairEntry, quoins, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { pickets } from './escondido'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'roundel' | 'mint' | 'sky' | 'scroll' | 'blush' | 'siding' | 'ivory' | 'slate' | 'gambrel'
    | 'grove' | 'pink' | 'salmon' | 'mocha' | 'lilac' | 'butter' | 'taupe' | 'green' | 'end'
    | 'garage' | 'vicente' | 'ulloa'
}

const homes = new Map<string, Home>([
  ['0148066', { anchor: -9031.77, count: 4, edge: 0, outline: 'plain', style: 'roundel', trim: 0xf4f3ea,
    paint: 0xd7d5ca, roof: 'gable', eave: 25.81, peak: 27.12, door: 5.84, garage: 1.91, cut: 3.82, reach: 7.62,
    enamel: 0xe4e1da, span: 2.6, width: 1.4, recess: 0.8 }],
  ['0141397', { anchor: -9032.56, count: 4, edge: 0, outline: 'plain', style: 'mint', trim: 0xf0f0eb,
    paint: 0xc5d7bf, roof: 'gable', eave: 25.79, peak: 27.1, door: 5.53, garage: 1.98, cut: 3.1, reach: 7.66,
    enamel: 0xebede6, span: 2.53, width: 1.4, recess: 0.37 }],
  ['0142901', { anchor: -9034.14, count: 4, edge: 0, outline: 'plain', style: 'sky', trim: 0xe0dbcf,
    paint: 0x74c3d8, roof: 'flat', eave: 25.68, peak: 26.01, door: 5.56, garage: 1.94, cut: 2.7, reach: 8.56,
    enamel: 0x6dbbca, span: 2.51, width: 1.4, recess: 1.09 }],
  ['0144751', { anchor: -9036.5, count: 4, edge: 0, outline: 'plain', style: 'scroll', trim: 0x65574e,
    paint: 0xcdc7b6, roof: 'gable', eave: 25.56, peak: 27.1, door: 5.73, garage: 1.69, cut: 4.1, reach: 9.65,
    enamel: 0x453e3a, span: 2.51, width: 1.4, recess: 0.65 }],
  ['0137082', { anchor: -9036.55, count: 4, edge: 0, outline: 'plain', style: 'blush', trim: 0x6e4841,
    paint: 0xdec4be, roof: 'hip', eave: 25.42, peak: 26.4, door: 5.72, garage: 1.96, cut: 2.84, reach: 9.31,
    enamel: 0x754a48, span: 2.51, width: 1.4, recess: 0.84 }],
  ['0143088', { anchor: -9037.41, count: 4, edge: 0, outline: 'plain', style: 'siding', trim: 0xe5e3d9,
    paint: 0xe6e4d9, roof: 'gable', eave: 25.2, peak: 26.24, door: 5.72, garage: 1.92, cut: 2.58, reach: 9.49,
    enamel: 0xdeded9, span: 2.49, width: 1.4, recess: 0.81 }],
  ['0146045', { anchor: -9038.31, count: 4, edge: 0, outline: 'plain', style: 'ivory', trim: 0xe1dbcf,
    paint: 0xe1d7c5, roof: 'gable', eave: 25.02, peak: 26.37, door: 5.59, garage: 1.86, cut: 2.86, reach: 9.44,
    enamel: 0xe2dad0, span: 2.47, width: 1.4, recess: 0.93 }],
  ['0137211', { anchor: -9039.08, count: 4, edge: 0, outline: 'plain', style: 'slate', trim: 0xe8e7e2,
    paint: 0x565970, roof: 'flat', eave: 24.73, peak: 25.35, door: 5.82, garage: 1.92, cut: 3.35, reach: 9.43,
    enamel: 0xc0c0be, span: 2.57, width: 1.4, recess: 0.92 }],
  ['0139343', { anchor: -9039.67, count: 4, edge: 0, outline: 'plain', style: 'gambrel', trim: 0x3c8290,
    paint: 0xe2e1d8, roof: 'gable', eave: 24.46, peak: 25.67, door: 5.74, garage: 1.85, cut: 2.76, reach: 9.38,
    enamel: 0x3d7e8f, span: 2.51, width: 1.4, recess: 0.83 }],
  ['0143889', { anchor: -9040.55, count: 4, edge: 0, outline: 'plain', style: 'grove', trim: 0x403933,
    paint: 0xbeb6a4, roof: 'flat', eave: 24.24, peak: 24.57, door: 5.64, garage: 1.93, cut: 2.25, reach: 9.51,
    enamel: 0xb89b90, span: 2.56, width: 1.4, recess: 0.87 }],
  ['0145235', { anchor: -9041.49, count: 4, edge: 0, outline: 'plain', style: 'pink', trim: 0xf0e1df,
    paint: 0xd694c0, roof: 'hip', eave: 24.09, peak: 25.17, door: 5.47, garage: 1.92, cut: 2.53, reach: 9.56,
    enamel: 0xd594bc, span: 2.54, width: 1.4, recess: 0.82 }],
  ['0137366', { anchor: -9041.66, count: 4, edge: 0, outline: 'plain', style: 'salmon', trim: 0x9e5a45,
    paint: 0xd39d8b, roof: 'flat', eave: 23.87, peak: 24.14, door: 5.91, garage: 1.94, cut: 2.18, reach: 9.14,
    enamel: 0x965d4c, span: 2.55, width: 1.4, recess: 1.08 }],
  ['0105298', { anchor: -9042.86, count: 4, edge: 0, outline: 'plain', style: 'mocha', trim: 0xf2ecdf,
    paint: 0xae977c, roof: 'slope', eave: 23.65, peak: 24.8, door: 5.18, garage: 1.65, cut: 3.1, reach: 9.32,
    enamel: 0xe6e8e1, span: 2.45, width: 1.4, recess: 0.88 }],
  ['0135226', { anchor: -9043.76, count: 4, edge: 0, outline: 'plain', style: 'lilac', trim: 0xf2eeeb,
    paint: 0xded8dc, roof: 'gable', eave: 23.48, peak: 24.68, door: 6.1, garage: 1.95, cut: 2.48, reach: 9.58,
    enamel: 0xe3dbc7, span: 2.56, width: 1.4, recess: 0.83 }],
  ['0111845', { anchor: -9044.57, count: 8, edge: 0, outline: 'plain', style: 'butter', trim: 0x433d32,
    paint: 0xdfd594, roof: 'gable', eave: 23.27, peak: 24.63, door: 5.64, garage: 1.94, cut: 2.04, reach: 9.68,
    enamel: 0xd8d2b3, span: 2.51, width: 1.4, recess: 0.89 }],
  ['0049804', { anchor: -9043.76, count: 8, edge: 7, outline: 'plain', style: 'taupe', trim: 0xf1efe9,
    paint: 0x998b89, roof: 'flat', eave: 23.04, peak: 23.41, door: 5.92, garage: 1.95, cut: 2.83, reach: 8.81,
    enamel: 0xe8e6dd, span: 2.54, width: 1.4, recess: 0.79 }],
  ['0087315', { anchor: -9044.49, count: 12, edge: 0, outline: 'plain', style: 'green', trim: 0xf3f3ef,
    paint: 0x9eb57c, roof: 'gable', eave: 22.83, peak: 24.29, door: 5.67, garage: 1.93, cut: 2.87, reach: 7.86,
    enamel: 0xa5be8b, span: 2.59, width: 1.4, recess: 0.86 }],
  ['0142381', { anchor: -9055.96, count: 4, edge: 2, outline: 'plain', style: 'end', trim: 0x645346,
    paint: 0xd5cabb, roof: 'gable', eave: 22.57, peak: 23.77, door: 5.69, garage: 1.96, cut: 2.66, reach: 7.61,
    enamel: 0xdfdbcf, span: 2.53, width: 1.4, recess: 0.83 }],
  ['0162593', { anchor: -9030.8, count: 4, edge: 0, outline: 'plain', style: 'garage', trim: 0x9a968f,
    paint: 0xa9a7a0, roof: 'flat', eave: 23.1, peak: 23.25, door: 0, garage: 2.13, cut: 3.21, reach: 7.53,
    enamel: 0x93908a, span: 3.11, width: 1.4, recess: 0 }],
  ['0150701', { anchor: -9056.34, count: 4, edge: 0, outline: 'plain', style: 'vicente', trim: 0x51483b,
    paint: 0xd9d1ad, roof: 'slope', eave: 21.44, peak: 22.51, door: 5.79, garage: 1.86, cut: 1.66, reach: 7.25,
    enamel: 0xddd6b9, span: 2.53, width: 1.4, recess: 0.73 }],
  ['0154067', { anchor: -9031.18, count: 4, edge: 1, outline: 'plain', style: 'ulloa', trim: 0xe3dfd5,
    paint: 0xaaa9a5, roof: 'flat', eave: 25.43, peak: 25.98, door: 1.82, garage: 5.5, cut: 5.54, reach: 8.24,
    enamel: 0xc5c0b8, span: 2.61, width: 1.4, recess: 0.78 }],
])

export const ulloa44WestSite = (id: string) => homes.has(id)

function corner(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { paint, eave, peak, trim } = h
  const w = streetShell(b, lot, parts, h)
  const south = h.style === 'vicente'
  const side = new Wall(b, ...lot.p[south ? 1 : 0], ...lot.p[south ? 2 : 1])
  const y = eave - 2.86
  block(w, parts, h.door, 1.61, 0.03, h.recess + 0.13, y, eave, paint)
  if (south) {
    roomRoof(w, parts, h, 'hip', 0x625d54, peak, 4.96)
    roomRoof(side, parts, { ...h, frontHip: true }, 'hip', 0x625d54, peak, 4.39)
    block(side, parts, 2.21, 4.43, 0.26, 0.44, y, eave, paint)
    roomRoof(panel(side, 0, 4.43, 0.27), parts, { ...h, frontHip: true }, 'hip', 0x625d54, peak + 0.15, 4.36)
  } else {
    roomRoof(w, parts, h, 'flat')
    block(side, parts, side.len / 2, side.len, 0, 0.34, eave, peak, paint)
  }

  // Both enclosed side yards turn onto the cross street. Stop the
  // returns before the door and keep the detached drive on 44th open.
  const end = south ? 6.67 : 4.17
  const a = south ? -0.36 : -5.81, c = side.len + (south ? 11.81 : 0.63)
  const front = panel(side, a, c, end)
  const height = south ? 1.85 : 1.54
  for (const fence of [front, new Wall(b, ...point(side, a, 0), ...point(side, a, end)),
    new Wall(b, ...point(side, c, end), ...point(side, c, 0))]) {
    const n = Math.ceil(fence.len / 1.7)
    for (let j = 0; j < n; j++) {
      const length = fence.len / n, x = length * (j + 0.5)
      const base = b.at(...point(fence, x, 0))
      block(fence, parts, x, length, 0.04, 0.14, base - 0.32, base + height, south ? 0xdbd8d0 : 0x493a32)
      if (near && south) {
        for (let k = 0; k < 8; k++)
          fence.ledge(ivory, x + length * (k - 3.5) / 8, base + 0.94, length * 0.106, 1.91, 0.046, 0.064)
      } else if (near) {
        for (let k = 0; k < 9; k++)
          fence.ledge(0x867568, x, base + 0.084 + k * 0.17, length, 0.144, 0.064, 0.069)
      }
    }
  }
  if (!near) return
  const paving = { ...h, reach: h.reach - 2.75 }
  pairDrive(w, paving, h.enamel, 0)
  pairEntry(w, paving, 'bars')
  for (const u of [1.88, 5.77]) windowPane(w, u, y + 0.59, 1.95, 1.71, 2, 0.063, trim)
  if (south) {
    roundel(w, 3.86, y + 1.75, 0.22, 12, 0.12)
    windowPane(side, 1.29, y + 0.57, 1.93, 1.86, 3, 0.31, trim)
    windowPane(side, 5.41, y + 0.57, 0.79, 1.34, 2, 0.062, trim)
    windowPane(side, 8.98, y + 0.83, 1.24, 1.47, 2, 0.062, trim)
  } else {
    for (const u of [0.83, 8.53]) {
      windowPane(side, u, y + 0.67, u < 1 ? 1.21 : 1.91, 1.56, 3, 0.054, 0x686964)
      windowPane(side, u, lot.base + 1.09, 1.19, 1.26, 2, 0.054, trim)
    }
    windowPane(side, 2.88, lot.base + 0.96, 0.91, 1.43, 1, 0.054, iron)
  }
}

function row(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { paint, trim, peak, eave, door, garage, style: s } = h
  const scroll = s === 'scroll' || s === 'green'
  const gray = s === 'slate' || s === 'taupe'
  const brown = s === 'scroll' || s === 'end' || s === 'lilac'
  const flat = s === 'sky' || s === 'grove'
  const tile = brown ? 0x705347 : s === 'pink' ? 0x866d5d : 0x525155
  const { w, l, r } = pairedRooms(b, lot, parts, { ...h, project: flat ? undefined : 'right',
    gambrel: s === 'gambrel' || s === 'end', frontHip: s === 'blush' }, tile, paint,
    brown || s === 'pink' || s === 'roundel' ? 'hip' : 'slope', flat ? 0.06 : 0.61)
  const y = eave - 2.91
  if (s === 'mocha') roomRoof(r, parts, h, 'hip', tile, peak + 0.11, 3.87)
  if (s === 'lilac' || s === 'mint')
    block(r, parts, r.len / 2, 0.71, 0.07, 0.63, peak - 0.33, peak + 0.09, paint)
  if (s === 'siding' || s === 'grove') {
    for (const u of [0.26, r.len - 0.26])
      block(r, parts, u, 0.48, 0.06, 0.5, y, peak - (s === 'siding' ? 0.41 : -0.16), paint)
  }
  if (s === 'mint' || s === 'pink') {
    const d = h.reach - 0.14
    pickets(panel(w, garage + 1.46, door - 0.84, d), parts, near)
    pickets(panel(w, door + 0.84, w.len - 0.09, d), parts, near)
    yardFence(w, parts, w.len - 0.09, d, near, ivory)
  }
  if (s === 'scroll') {
    for (const u of [0.07, w.len - 0.07]) yardFence(w, parts, u, 7.11, near, 0x969189)
    meshFence(panel(w, 0.07, garage - 1.34, 7.11), parts, near, 0x969189)
  }
  if (!near) return
  const arched = s === 'gambrel' || s === 'lilac' || s === 'blush' || s === 'pink' || s === 'mocha' || s === 'ivory' || s === 'green'
  // Stop the private surface at the sidewalk without moving lot fences.
  const paving = { ...h, reach: h.reach - 2.75 }
  const gate = pairEntry(w, paving, arched ? 'round' : s === 'sky' || s === 'salmon' ? 'bars' : 'cross')
  const glazed = s === 'pink' || s === 'blush' || s === 'grove' || s === 'gambrel' || s === 'end'
  const fan = s === 'mint' || s === 'sky' ? 3 : s === 'mocha' ? 2 : 0
  const grade = pairDrive(w, paving, glazed ? 0xdbcfc5 : s === 'sky' ? 0x9fd2df : h.enamel,
    glazed ? 2 : 0, 0xb6aa9a, fan === 3 || s === 'grove' ? 3 : 2)
  if (fan) fanlights(w, h, grade, fan)
  if (s === 'pink') {
    const x = r.len / 2
    for (const dy of [0.54, 0.89]) r.ledge(ivory, x, y + dy, 2.52, 0.048, 0.072, 0.27)
    for (let j = -5; j <= 5; j++) r.ledge(ivory, x + j * 0.24, y + 0.71, 0.028, 0.37, 0.033, 0.27)
  }
  if (s === 'green') {
    w.ledge(ivory, garage, grade + 2.24, h.span + 0.29, 0.24, 0.16, 0.092)
    for (const dx of [-1, 1]) w.ledge(ivory, garage + dx * 1.35, grade + 1.1, 0.15, 2.18, 0.16, 0.088)
  }
  if (s === 'siding' || s === 'grove') {
    const stripe = s === 'siding' ? 0xb2ad9e : 0x8f8474
    for (const f of [l, r]) for (let j = 1; j < 17; j++)
      f.ledge(stripe, f.len / 2, y + j * 0.17, f.len, 0.022, 0.049, 0.018)
    for (let j = 0; j < 16; j++) for (const [a, c] of [[0, garage - 1.31], [garage + 1.31, door - 0.81], [door + 0.81, w.len]])
      w.ledge(stripe, (a + c) / 2, y - j * 0.17, c - a, 0.021, 0.051, 0.016)
  }
  if (gray || s === 'sky') for (const f of [l, r]) {
    f.ledge(trim, f.len / 2, eave - 0.11, f.len, 0.11, 0.17, 0.078)
    f.ledge(trim, f.len / 2, y + 0.04, f.len, 0.12, 0.19, 0.078)
  }
  if (s === 'sky') r.ledge(trim, r.len / 2, peak + 0.06, r.len - 0.52, 0.21, 0.21, 0.046)
  if (s === 'mocha' || s === 'lilac' || s === 'gambrel' || s === 'blush') {
    const back = panel(w, 0, w.len, -h.recess)
    for (const dx of [-0.58, -0.42, 0, 0.42, 0.58])
      back.ledge(0x978f82, door + dx, gate + 1.09, 0.041, 2.17, 0.05, 0.19)
    for (const sign of [1, -1])
      b.rod(0x978f82, back.pt(door, gate + 1.53, 0.21), back.pt(door + sign * 0.61, gate + 2.11, 0.21), 0.027)
  }
  if (s === 'gambrel') {
    for (const sign of [-1, 1]) {
      const x = r.len / 2
      const shoulder = r.pt(x + sign * (x - 0.5), eave + 0.72 * (peak - eave), 0.1)
      b.rod(trim, r.pt(x, peak, 0.1), shoulder, 0.069)
      b.rod(trim, shoulder, r.pt(x + sign * x, eave, 0.1), 0.069)
    }
  }
  if (s === 'mint') {
    const back = panel(w, 0, w.len, -h.recess)
    back.ledge(ivory, door, gate + 1.11, 1.22, 2.21, 0.08, 0.19)
    roundel(back, door, gate + 1.76, 0.26, 12, 0.27)
  }
  if (scroll) {
    r.ledge(trim, r.len / 2, eave, r.len, 0.129, 0.31, 0.127)
    for (const sign of [-1, 1]) {
      const curve = (t: number) => r.pt(r.len / 2 + sign * (1 - Math.cos(t)) * 1.09, eave + Math.sin(t) * 0.83, 0.24)
      for (let j = 0; j < 9; j++) b.rod(trim, curve(j * 0.15), curve((j + 1) * 0.15), 0.082)
      b.rod(trim, r.pt(r.len / 2, peak, 0.26), r.pt(r.len / 2 * (1 + sign), eave, 0.26), 0.078)
    }
    r.ledge(trim, r.len / 2, eave + 0.84, 0.081, 0.44, 0.32, 0.113)
  }
  if (s === 'mocha' || s === 'lilac' || s === 'blush') quoins(r, y, s === 'mocha' ? 0x89725a : s === 'lilac' ? 0xb5a6bc : paint)
  if (s === 'ivory' || s === 'roundel') roundel(r, r.len / 2, eave + 0.44, 0.21, 12, 0.23)
  if (s === 'mint' || s === 'gambrel' || s === 'lilac' || s === 'end')
    for (let i = 0; i < 5; i++) r.ledge(iron, r.len / 2, eave + 0.31 + i * 0.072, 0.23, 0.041, 0.065, 0.25)
  for (const f of [l, r]) {
    const right = f === r
    const width = right ? s === 'roundel' ? 2.43 : s === 'sky' ? 2.69 : 2.32 : s === 'sky' ? 2.01 : 1.82
    const sill = y + (right ? 0.57 : 0.69)
    const rim = s === 'gambrel' || s === 'pink' || s === 'sky' ? ivory : trim
    const lights = right ? s === 'slate' || s === 'sky' ? 4 : 3 : 2
    windowPane(f, f.len / 2, sill, width, right ? 1.82 : 1.63, lights, 0.066, rim)
    if (s === 'roundel' || s === 'sky' || s === 'slate' || s === 'green' || s === 'butter' || s === 'mocha')
      f.ledge(rim, f.len / 2, sill + (s === 'roundel' || s === 'sky' ? 0.4 : 0.91), width, 0.062, 0.068, 0.127)
    if ((!right && (s === 'roundel' || s === 'gambrel' || s === 'blush')) ||
        (right && (s === 'sky' || s === 'pink' || s === 'taupe'))) {
      f.ledge(trim, f.len / 2, sill - 0.06, width + 0.23, 0.12, 0.38, 0.15)
      for (const sign of [-1, 1]) f.ledge(trim, f.len / 2 + sign * width * 0.34, sill - 0.19, 0.09, 0.24, 0.21, 0.09)
    }
  }
  if (s === 'salmon' || s === 'ivory' || s === 'butter') balcony(l, 2.32, y + 0.38, trim, s !== 'salmon')
  if (!flat && !gray && !scroll)
    for (const x of [0.32, r.len - 0.32]) r.ledge(paint, x, y - 0.16, 0.45, 0.32, 0.41, -0.15)
  if (s === 'scroll' || s === 'blush' || s === 'grove') {
    for (const u of s === 'blush' ? [3.86] : [3.63, w.len - 0.37])
      shrub(w, u, s === 'grove' ? 3.01 : 1.64, s === 'grove' ? 5.28 : 3.61)
  }
  if (s === 'taupe' || s === 'mint' || s === 'sky' || s === 'lilac') shrub(w, 3.73, 1.46, s === 'taupe' ? 1.44 : 0.75)
}

export function ulloa44West(b: Batch, lot: Building, near: boolean) {
  const h = homes.get(lot.id)
  if (!h || h.count !== lot.p.length || h.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  if (h.style === 'garage') {
    const w = streetShell(b, lot, parts, h)
    roomRoof(w, parts, h, 'flat')
    if (near) {
      const y = b.at(...point(w, h.garage, 0))
      driveway(w, h.garage, h.cut, h.reach - 2.75, 0xb7aa9c, h.span + 0.21)
      w.ledge(0x645d58, h.garage, y + 0.98, h.span + 0.11, 2.47, 0.068, 0.041)
      w.ledge(h.enamel, h.garage, y + 0.97, h.span, 2.34, 0.049, 0.093)
    }
  } else if (h.style === 'vicente' || h.style === 'ulloa') corner(b, lot, parts, h, near)
  else row(b, lot, parts, h, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
