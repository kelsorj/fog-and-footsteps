import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, garage, iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, garageArch, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import { portalSteps, type Access } from './portalSteps'

const homes = new Map<string, House & { end?: number }>([
  ['0070773', { anchor: -8469.02, count: 16, edge: 7, end: 2, outline: 'plain', trim: 0xf4ede4,
    paint: 0xc6b087, roof: 'flat', eave: 38.62, peak: 38.89, door: 9.75, garage: 1.97, cut: 4.79, reach: 8.27,
    enamel: 0xc6ac85, span: 2.28, width: 2.31, recess: 0 }],
  ['0043981', { anchor: -8472.38, count: 19, edge: 0, end: 6, outline: 'plain', trim: 0x473933,
    paint: 0xad8844, roof: 'flat', eave: 38.71, peak: 39.10, door: 1.26, garage: 4.87, cut: 6.37, reach: 7.82,
    enamel: 0xf2e8d7, span: 4.61, width: 1.51, recess: 0 }],
  ['0093314', { anchor: -8472.78, count: 4, edge: 0, outline: 'plain', trim: 0xeeece9,
    paint: 0xb2afac, roof: 'steps', eave: 35.76, peak: 36.33, door: 1.09, garage: 4.66, cut: 4.75, reach: 8.26,
    enamel: 0x898687, span: 2.43, width: 1.41, recess: 0 }],
  ['0056530', { anchor: -8475.16, count: 12, edge: 0, end: 5, outline: 'plain', trim: 0x494846,
    paint: 0xd8c595, roof: 'hip', eave: 38.34, peak: 39.47, door: 6.71, garage: 2.97, cut: 3.42, reach: 9.59,
    enamel: 0xc4b390, span: 4.65, width: 1.39, recess: 0 }],
  ['0150074', { anchor: -8486.31, count: 8, edge: 6, outline: 'plain', trim: 0xf2ead6,
    paint: 0xe6dbaa, roof: 'hip', eave: 37.88, peak: 39.46, door: 5.49, garage: 0, cut: 0, reach: 10.31,
    enamel: 0x8b5f4a, span: 0, width: 1.79, recess: 0 }],
  ['0111187', { anchor: -8480.21, count: 11, edge: 7, end: 9, outline: 'plain', trim: 0xf2eee9,
    paint: 0x8d9ca4, roof: 'flat', eave: 35.79, peak: 36.14, door: 6.21, garage: 2.71, cut: 2.74, reach: 9.43,
    enamel: 0xa2abb4, span: 2.41, width: 1.37, recess: 3.36 }],
  ['0121616', { anchor: -8477.13, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xece8df,
    paint: 0xc6b8a5, roof: 'flat', eave: 38.68, peak: 38.91, door: 1.11, garage: 3.54, cut: 5.49, reach: 8.75,
    enamel: 0xd0bda1, span: 2.43, width: 1.39, recess: 0 }],
  ['0122408', { anchor: -8491.23, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0x50463b,
    paint: 0xafa99a, roof: 'hip', eave: 38.64, peak: 39.71, door: 1.05, garage: 3.42, cut: 5.4, reach: 8.53,
    enamel: 0xb29b87, span: 2.31, width: 1.27, recess: 0 }],
  ['0113440', { anchor: -8478.57, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x575654,
    paint: 0xeeeae1, roof: 'gable', eave: 38.54, peak: 39.61, door: 1.13, garage: 3.43, cut: 5.17, reach: 8.75,
    enamel: 0xe3dcd3, span: 2.36, width: 1.34, recess: 0 }],
  ['0054832', { anchor: -8497.94, count: 12, edge: 6, end: 11, outline: 'plain', trim: 0xfcdfcb,
    paint: 0xd0ae98, roof: 'flat', eave: 39.09, peak: 39.43, door: 6.83, garage: 3.05, cut: 3.32, reach: 9.67,
    enamel: 0xddccb9, span: 4.54, width: 1.37, recess: 0 }],
  ['0126901', { anchor: -8481.36, count: 8, edge: 0, outline: 'plain', trim: 0x584135,
    paint: 0xefede7, roof: 'gable', eave: 35.95, peak: 38.02, door: 6.53, garage: 2.27, cut: 2.02, reach: 10.3,
    enamel: 0x4b3830, span: 2.29, width: 1.43, recess: 0 }],
  ['0113199', { anchor: -8492.28, count: 10, edge: 6, end: 9, outline: 'plain', trim: 0xeceadb,
    paint: 0x969b75, roof: 'gable', eave: 36.16, peak: 39.21, door: 1.09, garage: 5.51, cut: 7.35, reach: 8.09,
    enamel: 0xe3e3d5, span: 2.57, width: 1.51, recess: 0 }],
  ['0114635', { anchor: -8481.26, count: 15, edge: 0, end: 2, outline: 'plain', trim: 0xf0eee8,
    paint: 0xaca89c, roof: 'flat', eave: 35.81, peak: 36.16, door: 7.03, garage: 3.08, cut: 3.19, reach: 8.66,
    enamel: 0x914926, span: 2.24, width: 1.17, recess: 2.59 }],
  ['0095511', { anchor: -8495.87, count: 14, edge: 10, outline: 'plain', trim: 0x493732,
    paint: 0xa68e73, roof: 'flat', eave: 37.19, peak: 37.47, door: .73, garage: 3.84, cut: 3.84, reach: 7.71,
    enamel: 0x68513a, span: 2.43, width: 1.04, recess: 0 }],
  ['0053010', { anchor: -8482.42, count: 12, edge: 0, end: 5, outline: 'plain', trim: 0x533533,
    paint: 0xeae6de, roof: 'flat', eave: 39.47, peak: 39.78, door: 6.64, garage: 2.82, cut: 2.53, reach: 8.24,
    enamel: 0xe3d9ca, span: 4.39, width: 1.42, recess: 0 }],
  ['0054820', { anchor: -8502.23, count: 13, edge: 6, end: 12, outline: 'plain', trim: 0x923b3d,
    paint: 0xede9e4, roof: 'flat', eave: 39.47, peak: 39.82, door: 6.58, garage: 2.91, cut: 3.45, reach: 8.25,
    enamel: 0x91353a, span: 4.68, width: 1.16, recess: 0 }],
  ['0054554', { anchor: -8483.95, count: 12, edge: 0, end: 5, outline: 'plain', trim: 0x696e51,
    paint: 0xd7d8aa, roof: 'flat', eave: 39.12, peak: 39.4, door: 6.55, garage: 2.89, cut: 3.23, reach: 8.21,
    enamel: 0x93946b, span: 4.67, width: 1.26, recess: 0 }],
  ['0005120', { anchor: -8511.3, count: 31, edge: 21, end: 30, outline: 'plain', trim: 0x566579,
    paint: 0xdedfdd, roof: 'flat', eave: 38.91, peak: 39.41, door: 12.9, garage: 20.71, cut: 20.37, reach: 7.14,
    enamel: 0xd2d0ca, span: 3.92, width: 2.15, recess: 0 }],
])

export const lincolnAvenueWestSite = (id: string) => homes.has(id)

function drive(w: Wall, h: House, x = h.garage, lights = 0) {
  const { span, enamel } = h, y = w.b.at(...point(w, x, 0))
  driveway(w, x, h.cut, h.reach, 0xbab3a7, span + 0.23)
  paneled(w, x, span, y, enamel, enamel)
  if (lights) windowPane(w, x, y + 1.38, span - 0.16, 0.39, lights, 0.13, 0x726453)
  return y
}

function bars(w: Wall, h: House, rounded = false) {
  const { door, width = 1.41, paint } = h
  const y = w.b.at(...point(w, door, 0))
  if (rounded) arch(w, door, y, width * 0.53, 2.15, 0.4, 0.031, paint, iron)
  gate(w, door, width, 0x45413e, true)
  for (let j = -2; j <= 2; j++) for (const z of [0.35, 1.18]) {
    const u = door + j * width * 0.175
    for (const s of [-1, 1]) w.b.rod(0xb8b1a8, w.pt(u + s * 0.09, y + z, 0.18),
      w.pt(u - s * 0.09, y + z + 0.47, 0.18), 0.023)
  }
}

function paired(w: Wall, h: House, parts: Part[], id: string, near: boolean) {
  const { eave, paint, trim = ivory } = h
  const tan = id === '0070773', ochre = id === '0043981', hip = id === '0056530'
  const pink = id === '0054832', red = id === '0054820', green = id === '0054554'
  const brick = hip || pink || id === '0053010' || ochre
  const y = hip ? 32.95 : eave - 6.01
  const centers = tan ? [2.71, 11.9] : [w.len * 0.251, w.len * 0.749]
  const a = tan ? 1.9 : w.len * 0.224
  for (const x of centers) {
    const facets = bay(w, [[x - a, -0.04], [x - a, 0.05], [x - 0.79, 0.91], [x + 0.79, 0.91],
      [x + a, 0.05], [x + a, -0.04]], y, eave, paint, parts)
    if (hip || tan) shortHip(panel(w, x - a, x + a, 1.08), parts,
      { ...h, peak: hip ? h.peak : eave + 0.39 }, hip ? 0x65524a : 0x804538)
    for (const r of facets.slice(1, 4)) {
      const u = r.len / 2
      for (const z of [y + 0.09, eave - 0.03]) r.ledge(red ? trim : paint, u, z, r.len + 0.061, red ? 0.22 : 0.13, 0.14, 0.038)
      if (!near) continue
      if (red) r.ledge(trim, u, y + 3.07, r.len + 0.045, 0.19, 0.09, 0.039)
      for (const sill of [y + 0.58, y + 3.62]) {
        if (green) r.face('flat', trim, 0.13, sill - 0.42, r.len - 0.26, 0.31, 0.062)
        windowPane(r, u, sill, r.len - 0.23, tan ? 1.43 : 1.89, ochre || hip || green ? 1 : 2,
          0.069, red ? 0x564a49 : trim)
        if (pink || tan) r.ledge(ivory, u, sill + 0.72, r.len - 0.23, 0.061, 0.08, 0.1)
      }
    }
  }
  if (hip) shortHip(w, parts, h, 0x695248)
  else roomRoof(w, parts, h, 'flat')
  if (tan) {
    const top = projection(w, parts, 7.21, 2.62, y + 2.62, eave, paint)
    if (near) for (const s of [-1, 1]) {
      windowPane(top, 1.31 + s * 0.54, eave - 1.13, 0.74, 0.42, 1)
      windowPane(w, 7.21 + s * 0.91, y + 0.61, 1.06, 1.39, 1)
    }
  }
  if (!near) return
  if (brick) w.face('brick', ochre ? 0x735143 : 0x99533d, 0, y - 4.36, w.len, 4.36, 0.011)
  bars(w, h, ochre || red || green)
  if (red) {
    garage(w, h.garage, w.b.at(...point(w, h.garage, 0)), h.span, h.enamel, false)
    driveway(w, h.garage, h.cut, h.reach, 0xbab3a6, 4.95)
    shrub(w, 5.61, 0.48, 1.19)
  } else {
    const floor = drive(w, h, h.garage, tan ? 0 : green ? 4 : 5)
    if (tan) {
      drive(w, h, 5.21)
      for (const x of [h.garage, 5.21]) for (let j = 0; j < 6; j++)
        w.ledge(ivory, x, floor + j * 0.409, h.span, 0.054, 0.06, 0.129)
      shrub(w, 3.59, 0.54, 1.12)
    } else if (!hip && !green && !pink) garageArch(w, h.garage, h.span, floor, paint)
  }
}

function doubles(w: Wall, h: House, parts: Part[], id: string, near: boolean) {
  const { paint, eave, peak } = h, y = eave - 6.02
  const white = id === '0113440', sand = id === '0121616'
  const left = panel(w, 0, 4.07, 0)
  const right = projection(w, parts, (w.len + 4.07) / 2, w.len - 4.07, y, eave, paint)
  if (white) {
    roomRoof(right, parts, h, 'gable', 0x75716b)
    saddle(left, parts, eave, peak - 0.39, 4.87, 0x69665c, paint, true)
  } else if (sand) roomRoof(w, parts, h, 'flat')
  else shortHip(w, parts, h)
  if (!near) return
  for (const z of [y + 0.57, y + 3.62]) {
    windowPane(left, 2.03, z, sand ? 3.3 : 2.68, 1.83, 3, 0.051, white ? ivory : 0x514d45)
    windowPane(right, right.len / 2, z, 1.76, 1.71, 2, 0.049, white ? ivory : 0x504b40)
    if (white || (sand && z < y + 3)) balcony(left, 3.17, z - 0.38, white ? iron : ivory, false)
  }
  if (white) right.ledge(0x814437, 1.69, y + 3.49, 1.96, 0.16, 0.36, 0.18)
  bars(w, h, true)
  for (const x of [h.garage, h.garage + 2.66]) {
    if (white) {
      const floor = w.b.at(...point(w, x, 0))
      garage(w, x, floor, h.span, h.enamel, false)
      roundel(w, x, floor + 1.38, 0.31, 8, 0.125)
      driveway(w, x, h.cut, h.reach, 0xb8b4ae, 2.58)
    } else {
      const floor = drive(w, h, x)
      if (!sand) {
        for (let j = 0; j <= 4; j++) w.ledge(0x84624b, x, floor + 0.54 * j, 2.31, 0.082, 0.046, 0.13)
        for (const dx of [-1, 0, 1]) w.ledge(0x6b4832, x + dx * 1.14, floor + 1.06, 0.065, 2.16, 0.074, 0.128)
        windowPane(w, x, floor + 1.31, 0.56, 0.31, 1, 0.135, iron)
      }
    }
  }
}

// The gray bungalow and its yellow neighbor have separate paths along the
// same property line. Keep the landing in the notch behind the front bay.
function sideSteps(w: Wall, parts: Part[], h: House, near: boolean, access?: Access) {
  const { door, width = 1.18, recess = 0, eave, paint } = h
  const blue = recess > 3, y = blue ? 32.57 : 32.53
  const back = panel(w, 0, w.len, -recess)
  block(back, parts, door, width, 0, 1.02, y - 3.36, eave - 0.13, paint)
  avenueSteps(back, h, y, 3.82, recess, near, access, 1, blue ? 0x905e49 : 0xaf9f8b)
  roomRoof(w, parts, h, 'flat')
  const x = w.len / 2, span = blue ? 4.49 : 5.34
  const faces = bay(w, [[x - span / 2, -0.05], [x - span / 2, 0.11], [x - span / 3, 0.53],
    [x + span / 3, 0.53], [x + span / 2, 0.11], [x + span / 2, -0.05]], y, eave, paint, parts)
  for (const r of faces.slice(1, 4)) {
    r.ledge(ivory, r.len / 2, eave, r.len + 0.12, 0.16, 0.34, 0.12)
    if (near) windowPane(r, r.len / 2, y + 0.67, r.len - 0.12, 1.86, r.len > 2 ? 3 : 1, 0.05)
  }
  if (blue) for (const u of [0.72, w.len - 0.71]) {
    const floor = w.b.at(...point(w, u, 1))
    block(w, parts, u, 1.33, 3.71, 3.64, floor - 0.36, floor + 0.31, 0xac5c47)
    if (near) for (const z of [0.96, 2.39]) shrub(w, u, z, 1.32)
  }
  if (!near) return
  const floor = drive(w, h, h.garage, blue ? 0 : 2)
  if (blue) for (let i = 0; i < 6; i++) w.ledge(ivory, x, floor + 0.44 * i, 2.4, 0.079, 0.06, 0.156)
  else {
    arch(back, door, y, 0.54, 1.91, 0.38, 0.077, paint, iron)
    for (let i = 0; i < 21; i++) w.ledge(ivory, 0.65 + i * 0.26, eave - 0.24, 0.09, 0.16, 0.19, 0.59)
  }
}

function fenced(w: Wall, parts: Part[], h: House, near: boolean, access?: Access) {
  const { paint, eave, door, width = 1.79 } = h
  const y = 31.23
  stoop(w, door, width, y, 2.39, near, access, 0x777370)
  shortHip(w, parts, h, 0x765a49)
  const faces = bay(w, [[0.39, -0.06], [0.39, 0.14], [1.22, 0.83], [2.58, 0.83], [3.42, 0.14],
    [3.42, -0.06]], y, eave - 0.37, paint, parts)
  for (const r of faces.slice(1, 4)) if (near) for (const floor of [y + 0.85, y + 4.09])
    windowPane(r, r.len / 2, floor, r.len - 0.2, 1.81, 1)
  const red = panel(w, 0, 4.37, 5.29), fence = 0x833e38
  const ground = w.b.at(...point(red, 2.14, 0))
  block(red, parts, 2.14, 4.28, 0.09, 0.18, ground - 0.59, ground + 1.08, fence)
  roomRoof(panel(w, 4.19, 6.72, 1.12), parts, { ...h, eave: y + 2.87, peak: y + 3.36 }, 'gable')
  if (!near) return
  w.face('flat', 0x4d2723, door - 0.82, y, 1.64, 2.83, 0.055)
  w.ledge(ivory, door, y + 1.39, 0.063, 2.77, 0.087, 0.099)
  for (const s of [-1, 1]) w.ledge(ivory, door + s * 0.94, y + 1.42, 0.11, 2.87, 0.13, 1.01)
  windowPane(w, 4.72, y + 4.25, 1.17, 1.78, 1)
  for (let j = 0; j < 33; j++) red.ledge(fence, 0.067 + j * 0.13, ground + 0.79, 0.112, 1.19, 0.12, 0.104)
  for (const x of [1.18, 2.52]) shrub(w, x, 2.4, 2.93)
  driveway(w, door, door, h.reach, 0xb4aba3, 1.86)
}

function peaks(w: Wall, h: House, parts: Part[], id: string, near: boolean, access?: Access) {
  const { eave, peak, trim = ivory, paint, door } = h
  const gray = id === '0093314', green = id === '0113199'
  if (gray) {
    const upper = panel(w, 2.07, 6.83, 0.12)
    roomRoof(upper, parts, h, 'gable', 0x974635)
    // The red canopy covers the bottom of the stairs. The upper flight
    // continues in a recess behind the line of the garage.
    block(w, parts, door, 2.24, 0.33, 1.32, 33.02, 33.22, paint, 0x984731)
    for (const x of [0.14, 2.04]) block(w, parts, x, 0.25, 0.33, 1.32, 29.21, 33.02, paint)
    const back = panel(w, 0, w.len, -4.61)
    avenueSteps(back, h, 32.54, 3.91, 4.61, near, access, -1, 0x98513f)
    if (!near) return
    windowPane(w, 4.51, 33.18, 3.24, 2.28, 5, 0.05)
    w.ledge(ivory, 4.51, 34.95, 3.21, 0.081, 0.08, 0.144)
    for (const dx of [-1.27, -0.62, 0.62, 1.27])
      w.ledge(ivory, 4.51 + dx, 34.24, 0.067, 2.2, 0.08, 0.14)
    garageArch(panel(w, 0, 2.2, 0.19), door, 1.55, 30.63, paint)
    garageArch(w, h.garage, h.span, drive(w, h), paint)
    for (let j = 0; j < 14; j++) w.ledge(0x944a3b, 0.04 + j * 0.165, 33.21, 0.14, 0.12, 1.42, -0.33)
    return
  }
  roomRoof(w, parts, h, 'gable')
  const y = green ? 32.86 : 32.48
  if (!green) {
    const start = door - 0.67
    block(w, parts, door, 1.34, 1.49, 1.51, y - 3.63, y, paint)
    if (access) access.colliders.push(access.walker.box(...w.pt(door, y - 0.1, 0.745), 1.34, 0.2, 1.49, w.yaw))
    const flight = new Wall(w.b, ...point(w, start, 0.01), ...point(w, start, 1.49))
    portalSteps(flight, y, 3.19, near, access, [flight.len], 0xb09e94)
    if (near) {
      for (let j = 0; j < 14; j++) w.b.post(iron, ...w.pt(start - j * 3.19 / 14, y - j * 2.61 / 14, 1.48), 0.93, 0.024)
      w.ledge(iron, door, y + 0.92, 1.34, 0.048, 0.052, 1.48)
      windowPane(w, 5.17, 33.04, 0.81, 1.73, 1, 0.08, trim)
    }
  }
  if (green) {
    const porch = projection(w, parts, 3.39, 2.66, y, eave, paint)
    if (near) {
      windowPane(w, w.len / 2, eave + 0.26, 2.11, 1.92, 2, 0.13)
      for (const s of [-1, 1]) w.b.rod(ivory, w.pt(w.len / 2, peak - 0.64, 0.14), w.pt(w.len / 2 + s * 0.32, peak - 0.33, 0.14), 0.09)
      windowPane(porch, 1.33, y + 0.47, 2.13, 1.61, 2)
      w.face('flat', 0x632f39, 4.91, y, 2.01, 2.16, 0.063)
      w.ledge(paint, 5.91, y + 0.36, 2.19, 0.79, 0.17, 0.47)
      w.ledge(ivory, 5.91, y + 0.76, 2.21, 0.091, 0.21, 0.47)
      w.ledge(ivory, w.len / 2, eave - 0.14, w.len + 0.22, 0.19, 0.69, 0.29)
      for (const x of [0.19, w.len - 0.19])
        for (const dx of [-0.15, 0.15]) w.ledge(ivory, x + dx, eave + 0.01, 0.13, 0.42, 0.41, 0.16)
      w.ledge(ivory, 5.91, y + 1.14, 0.093, 2.27, 0.092, 0.104)
      for (const u of [5.42, 6.41]) roundel(w, u, y + 1.61, 0.16, 8, 0.093)
      shrub(w, 3.04, 1.71, 2.43)
    }
  }
  if (!near) return
  w.face('flat', green ? 0x74363c : iron, door - 0.52, green ? 29.85 : y, 1.04, 2.26, 0.046)
  if (!green) {
    windowPane(w, 2.01, 33.22, 2.32, 1.71, 2, 0.052, trim)
    windowPane(w, 4.13, 33.71, 0.86, 1.12, 1, 0.051, trim)
    w.face('flat', 0x48332b, 0.11, 29.81, 0.86, 2.36, 0.05)
  }
  drive(w, h, h.garage, green ? 2 : 0)
}

function bookends(w: Wall, h: House, parts: Part[], near: boolean) {
  const y = 32.74
  for (const x of [1.69, w.len - 1.69]) {
    const face = projection(w, parts, x, 3.18, y, h.eave, h.paint)
    if (near) windowPane(face, 1.59, 34.21, 2.13, 1.86, 2, 0.062, h.trim!)
  }
  roomRoof(w, parts, h, 'flat')
  if (!near) return
  w.ledge(h.paint, w.len / 2, 36.59, 1.49, 1.77, 0.57, 0.24)
  drive(w, h)
  for (const u of [h.door, w.len - h.door]) {
    const y = w.b.at(...point(w, u, 0))
    w.face('flat', 0x402e26, u - 0.53, y, 1.06, 2.21, 0.054)
    w.ledge(0x534337, u, y + 1.13, 0.82, 1.96, 0.042, 0.081)
    const x = u < 2 ? u + 1.29 : u - 1.29
    w.b.post(0x59452e, ...w.pt(x, y, 0.82), 1.97, 0.056)
    for (let j = 0; j < 5; j++) {
      const span = 0.86 - j * 0.116
      w.b.solid('crown', 0x385034, ...w.pt(x + Math.sin(j * 2) * 0.093, y + 0.29 + j * 0.41, 0.83), span, 0.5, span)
    }
  }
}

// The apartments face 41st. On Irving the upper bays continue around
// the corner over an arched entrance and two glazed storefronts.
function corner(b: Batch, lot: Building, parts: Part[], h: House, near: boolean) {
  const { p } = lot, { eave, paint, trim = ivory } = h, y = 32.98
  const front = new Wall(b, ...p[21], ...p[30])
  const side = new Wall(b, ...p[13], ...p[21])
  shell(b, parts, [...p.slice(0, 14), p[21], p[30]], lot.base - 0.93, eave, paint)
  roomRoof(front, parts, h, 'flat')
  for (const w of [front, side]) {
    const groups = w === front ? 4 : 3, length = w.len / groups
    for (let k = 0; k < groups; k++) {
      const u = length * (k + 0.5)
      const faces = bay(w, [[u - 2.65, -0.06], [u - 2.65, 0.21], [u - 1.41, 1.15], [u + 1.41, 1.15],
        [u + 2.65, 0.21], [u + 2.65, -0.06]], y, eave, paint, parts)
      if (w === side) {
        block(w, parts, u, 3.09, 1.17, 1.68, eave, eave + 0.57, paint)
        block(w, parts, u, 2.05, 1.17, 1.68, eave + 0.57, eave + 0.89, paint)
      }
      if (!near) continue
      for (const sill of [y + 0.64, y + 3.53]) {
        for (const r of faces.slice(1, 4)) {
          windowPane(r, r.len / 2, sill, r.len - 0.44, 1.64, r.len > 2 ? 2 : 1, 0.061, 0xc0c3c0)
          r.ledge(iron, r.len / 2, sill + 0.66, r.len - 0.47, 0.052, 0.048, 0.129)
        }
        if (k) windowPane(w, k * length, sill + 0.41, 0.87, 0.94, 1)
      }
    }
    if (near) for (let j = 0; j < 8; j++) {
      const x = w === side ? w.len - 0.29 : 0.29
      w.ledge(trim, x, y - 0.23 - j * 0.38, j % 2 ? 0.63 : 0.45, 0.34, 0.09, 0.04)
    }
  }
  if (!near) return
  const floor = wFloor(front, h.garage)
  drive(front, h)
  for (let j = 0; j < 8; j++) for (let k = 0; k < 5; k++)
    front.ledge(trim, h.garage + (j - 3.5) * 0.48, floor + (k + 0.5) * 0.43, 0.34, 0.31, 0.04, 0.16)
  for (const u of [1.68, 6.42, 10.29, 15.59, 16.96])
    windowPane(front, u, wFloor(front, u) + 1.21, 1.14, 1.02, 1, 0.045)
  for (const [w, u] of [[front, h.door], [side, 16.91]] as const) {
    const y = wFloor(w, u)
    arch(w, u, y, 1.16, 1.96, 0.57, 0.049, trim, 0x253138)
    windowPane(w, u, y + 0.11, 1.88, 2.08, 2, 0.096, iron)
  }
  front.face('flat', 0x77818a, 24.9, wFloor(front, 25.46), 1.12, 2.26, 0.067)
  for (const u of [3.64, 11.12]) {
    const y = wFloor(side, u)
    windowPane(side, u - 1.37, y + 0.72, 3.43, 1.69, 3, 0.064, 0x4a4740)
    windowPane(side, u + 1.25, y, 1.45, 2.41, 1, 0.068, iron)
    windowPane(side, u + 2.7, y + 0.83, 1.12, 1.58, 1, 0.071, iron)
    side.ledge(iron, u, y + 2.61, 6.68, 0.38, 0.29, 0.13)
  }
}

function wFloor(w: Wall, u: number) {
  return w.b.at(...point(w, u, 0))
}

export function lincolnAvenueWest(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const end = h.end ?? (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  if (id === '0005120') corner(b, lot, parts, h, near)
  else {
    const ring = [p[h.edge], ...p.slice(end, h.edge > end ? h.edge : p.length)]
    if (h.edge < end) ring.push(...p.slice(0, h.edge))
    if (id === '0093314') ring.splice(1, 0, point(w, 0.27, 0), point(w, 0.27, -4.61),
      point(w, 1.92, -4.61), point(w, 1.92, 0))
    shell(b, parts, ring, lot.base - 0.93, h.eave, h.paint)
    if (id === '0150074') fenced(w, parts, h, near, access)
    else if (h.recess) sideSteps(w, parts, h, near, access)
    else if (id === '0095511') bookends(w, h, parts, near)
    else if (h.project) doubles(w, h, parts, id, near)
    else if (h.roof === 'gable' || h.roof === 'steps') peaks(w, h, parts, id, near, access)
    else paired(w, h, parts, id, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
