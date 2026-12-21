import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, garage, iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import { portalSteps, type Access } from './portalSteps'

const homes = new Map<string, House>([
  ['0122917', { anchor: -8491.3, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xede9df,
    paint: 0xdfd4c8, roof: 'gable', eave: 36.22, peak: 37.66, door: 1.67, garage: 5.98, cut: 6.07, reach: 8.11,
    enamel: 0xb8b3ac, span: 2.58, width: 1.88, recess: 0 }],
  ['0131940', { anchor: -8503.9, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x554439,
    paint: 0xe7bfa3, roof: 'hip', eave: 36.24, peak: 37.54, door: 1.68, garage: 5.63, cut: 6.88, reach: 8.07,
    enamel: 0xe1bfa9, span: 2.39, width: 1.76, recess: 0 }],
  ['0135305', { anchor: -8504.61, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe8e6d9,
    paint: 0xb0a798, roof: 'flat', eave: 36.28, peak: 37.14, door: 1.84, garage: 5.66, cut: 6.16, reach: 8.57,
    enamel: 0xeae7de, span: 2.46, width: 1.85, recess: 0 }],
  ['0093198', { anchor: -8510.57, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf2eee4,
    paint: 0xccdfd0, roof: 'hip', eave: 36.41, peak: 37.79, door: 1.82, garage: 5.47, cut: 5.34, reach: 9.79,
    enamel: 0xe4e4dc, span: 2.54, width: 1.68, recess: 0 }],
  ['0067940', { anchor: -8513.48, count: 8, edge: 2, outline: 'plain', trim: 0xf0ede1,
    paint: 0xe3d9d2, roof: 'flat', eave: 39.96, peak: 40.58, door: .99, garage: 4.92, cut: 3.89, reach: 10.54,
    enamel: 0xe1dcd5, span: 3.93, width: 1.44, recess: 0 }],
  ['0052474', { anchor: -8496.8, count: 8, edge: 7, outline: 'plain', trim: 0x745548,
    paint: 0xc6bc81, roof: 'flat', eave: 39.2, peak: 39.27, door: 1.01, garage: 4.67, cut: 5.14, reach: 10.72,
    enamel: 0xa78370, span: 4.93, width: 1.41, recess: 0 }],
  ['0097806', { anchor: -8508.77, count: 11, edge: 4, outline: 'plain', trim: 0xe9e7db,
    paint: 0xe4dfc3, roof: 'flat', eave: 36.86, peak: 36.99, door: 6.9, garage: 3.03, cut: 3.43, reach: 11.01,
    enamel: 0xe4decf, span: 2.37, width: 1.17, recess: 4.41 }],
  ['0117228', { anchor: -8513.34, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x36383a,
    paint: 0xedeae0, roof: 'hip', eave: 36.54, peak: 38.16, door: 1.75, garage: 5.51, cut: 5.95, reach: 10.6,
    enamel: 0xe5e3de, span: 2.48, width: 1.39, recess: 0 }],
  ['0094154', { anchor: -8503.67, count: 11, edge: 7, outline: 'plain', trim: 0x1d4169,
    paint: 0xe5e5dc, roof: 'flat', eave: 36.79, peak: 37.13, door: 6.93, garage: 3.17, cut: 3.84, reach: 10.94,
    enamel: 0x235283, span: 2.41, width: 1.2, recess: 3.87 }],
  ['0093964', { anchor: -8501.13, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x8f514c,
    paint: 0xd4a891, roof: 'hip', eave: 36.85, peak: 38.08, door: 1.84, garage: 5.21, cut: 5.4, reach: 11.18,
    enamel: 0xcbb097, span: 2.38, width: 1.67, recess: 0 }],
  ['0092334', { anchor: -8501.29, count: 8, edge: 7, outline: 'plain', project: 'left', trim: 0x686e5e,
    paint: 0xc4ceab, roof: 'flat', eave: 36.91, peak: 37.32, door: 1.94, garage: 5.69, cut: 6.37, reach: 11.24,
    enamel: 0xc3beb1, span: 2.62, width: 1.84, recess: 0 }],
  ['0117839', { anchor: -8518.22, count: 6, edge: 4, outline: 'plain', trim: 0xe8e4d8,
    paint: 0xc6ba84, roof: 'hip', eave: 36.88, peak: 38.4, door: 4.93, garage: 2.51, cut: 3.11, reach: 11.1,
    enamel: 0xd6c69d, span: 2.83, width: 1.01, recess: 0 }],
  ['0140529', { anchor: -8504.82, count: 6, edge: 0, outline: 'plain', trim: 0xeff0e9,
    paint: 0x96c4df, roof: 'hip', eave: 36.93, peak: 37.92, door: 6.79, garage: 1.83, cut: 2.49, reach: 12.42,
    enamel: 0xe1e2d9, span: 2.29, width: 1.35, recess: 0 }],
  ['0036020', { anchor: -8525.03, count: 7, edge: 3, outline: 'plain', trim: 0x585659,
    paint: 0xa7a7a6, roof: 'hip', eave: 36.58, peak: 37.55, door: 6.05, garage: 2.71, cut: 1.38, reach: 10.59,
    enamel: 0x79797b, span: 2.6, width: 1.18, recess: 2.78 }],
  ['0119802', { anchor: -8505.12, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x9b795c,
    paint: 0xc5a581, roof: 'gable', eave: 36.85, peak: 37.99, door: 1.66, garage: 5.82, cut: 5.24, reach: 11.59,
    enamel: 0xb69969, span: 2.39, width: 1.54, recess: 0 }],
  ['0070782', { anchor: -8505.95, count: 14, edge: 0, outline: 'plain', trim: 0xe0d9c9,
    paint: 0x9f8270, roof: 'gable', eave: 36.78, peak: 37.55, door: 6.96, garage: 3.21, cut: 3.98, reach: 11.12,
    enamel: 0x684935, span: 2.42, width: 1.16, recess: 2.64 }],
  ['0058118', { anchor: -8509.81, count: 10, edge: 2, outline: 'plain', trim: 0xeeeadd,
    paint: 0xe0dfcf, roof: 'hip', eave: 37.29, peak: 38.36, door: -.47, garage: 3.47, cut: 2.55, reach: 11.08,
    enamel: 0xd5c9ac, span: 2.58, width: 1.02, recess: 3.22 }],
  ['0078228', { anchor: -8523.7, count: 12, edge: 2, outline: 'plain', trim: 0xe3e0d2,
    paint: 0xd2aaa1, roof: 'flat', eave: 37.68, peak: 37.91, door: 6.56, garage: 2.45, cut: 3.91, reach: 11.13,
    enamel: 0xc4ad9c, span: 2.49, width: 1.39, recess: 0 }],
  ['0124053', { anchor: -8505.71, count: 10, edge: 0, outline: 'plain', trim: 0x375075,
    paint: 0xb4c1d5, roof: 'hip', eave: 37.19, peak: 37.78, door: 4.98, garage: 1.59, cut: 1.58, reach: 8.58,
    enamel: 0xe1e2de, span: 2.5, width: 1.11, recess: 0 }],
  ['0105776', { anchor: -8507.11, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0x192b48,
    paint: 0x809fe1, roof: 'gable', eave: 37.25, peak: 38.73, door: 4.24, garage: .84, cut: 2.39, reach: 8.46,
    enamel: 0x6c88c5, span: 2.42, width: 1.89, recess: 0 }],
  ['0100077', { anchor: -8507.5, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x3a5b9b,
    paint: 0xebe8de, roof: 'hip', eave: 37.42, peak: 39.02, door: 5.66, garage: 1.97, cut: 2.32, reach: 8.52,
    enamel: 0xe1dfdb, span: 2.36, width: 1.48, recess: 0 }],
  ['0109197', { anchor: -8508.37, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0x514933,
    paint: 0xdfc49f, roof: 'hip', eave: 37.41, peak: 38.29, door: 5.71, garage: 1.88, cut: 2.68, reach: 8.67,
    enamel: 0xb59970, span: 2.38, width: 1.42, recess: 0 }],
])

export const irvingAvenueWestSite = (id: string) => homes.has(id)

// Garage paint, panes and gate widths follow the individual openings.
function drive(w: Wall, h: House, id: string) {
  const { garage: u, span, enamel, trim = ivory } = h
  const y = w.b.at(...point(w, u, 0))
  driveway(w, u, h.cut, h.reach, id === '0094154' ? 0x996656 : 0xbab1a0, span + 0.28)
  if (['0131940', '0097806', '0094154', '0117228', '0036020', '0124053'].includes(id))
    garage(w, u, y, span, enamel, id !== '0097806' && id !== '0094154')
  else paneled(w, u, span, y, trim, enamel)
  if (['0122917', '0093198', '0092334', '0093964', '0119802', '0052474', '0109197'].includes(id))
    windowPane(w, u, y + 1.48, span - 0.151, 0.39, span > 3 ? 4 : 3, 0.13, trim)
  if (['0135305', '0067940', '0140529'].includes(id))
    for (let i = 0; i < 2; i++) arch(w, u + (i - 0.5) * span / 2, y + 1.77, span * 0.209, 0.11, 0.19, 0.14, enamel, iron)
}

function bars(w: Wall, h: House, rounded = false) {
  const { door, width = 1.4, paint } = h
  if (rounded) arch(w, door, w.b.at(...point(w, door, 0)), width / 2, 1.94, 0.76, 0.041, paint, iron)
  gate(w, door, width, 0x525051, true)
  const y = w.b.at(...point(w, door, 0))
  for (const i of [-1, 1]) for (const dy of [0.42, 1.32]) {
    const cx = door + i * width * 0.245
    for (const s of [-1, 1]) w.b.rod(0x999387, w.pt(cx + s * width * 0.2, y + dy, 0.165),
      w.pt(cx - s * width * 0.2, y + dy + 0.53, 0.165), 0.024)
  }
}

function corners(w: Wall, y: number, height: number) {
  for (const u of [0.26, w.len - 0.26]) for (let j = 0; j < 11; j++)
    w.ledge(ivory, u, y - (j + 0.5) * height / 11, 0.51, height / 11 - 0.047, 0.13, 0.06)
}

function flats(w: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { eave, peak, paint } = h, y = eave - 6.29
  const cream = id === '0067940'
  if (cream) {
    for (const x of [1.89, 5.72]) {
      const faces = bay(w, [[x - 1.57, -0.04], [x - 1.57, 0.11], [x - 0.68, 0.84], [x + 0.68, 0.84],
        [x + 1.57, 0.11], [x + 1.57, -0.04]], y, peak, paint, parts)
      for (const r of faces.slice(1, 4)) {
        r.ledge(ivory, r.len / 2, peak - 0.11, r.len + 0.092, 0.19, 0.15, 0.07)
        if (!near) continue
        const u = r.len / 2
        for (const sill of [y + 0.41, y + 3.55]) {
          if (sill > y + 3) arch(r, u, sill, u - 0.13, 1.78, 0.47, 0.046, ivory, 0x354350)
          windowPane(r, u, sill, r.len - 0.21, 1.85, 2, 0.067)
          r.ledge(ivory, u, sill + 0.74, r.len - 0.21, 0.054, 0.07, 0.097)
          r.ledge(ivory, u, sill - 0.04, r.len, 0.13, 0.23, 0.1)
        }
      }
    }
  } else {
    const face = projection(w, parts, w.len / 2, w.len, y, eave, paint)
    for (const x of [0.37, w.len / 2, w.len - 0.37]) face.ledge(0x736252, x, y + 3.15, 0.78, 6.32, 0.15, 0.053)
    if (near) {
      for (const x of [1.94, 5.84]) for (const sill of [y + 0.86, y + 3.55])
        windowPane(face, x, sill, 2.99, 1.62, 4, 0.068, iron)
      face.ledge(0x645746, face.len / 2, eave - 0.62, face.len, 0.14, 0.18, 0.09)
    }
  }
  if (!near) return
  w.face(cream ? 'flat' : 'brick', cream ? paint : 0x937c6e, 0, y - 3.91, w.len, 3.91, 0.011)
  drive(w, h, id)
  bars(w, h)
}

// The blue house has a flight across the facade to a landing on the
// right. Its lower neighbor has an independent gate behind that landing.
function crossFlight(w: Wall, parts: Part[], h: House, near: boolean, access?: Access) {
  const { eave, paint } = h, floor = eave - 3.22
  block(w, parts, 6.79, 1.28, 0, 1.29, floor - 3.77, eave - 0.28, paint)
  block(w, parts, 6.89, 1.08, 1.46, 1.47, floor - 3.56, floor, ivory)
  if (access) access.colliders.push(access.walker.box(...w.pt(6.89, floor - 0.1, 0.73), 1.08, 0.2, 1.46, w.yaw))
  const flight = new Wall(w.b, ...point(w, 6.35, 0.01), ...point(w, 6.35, 1.46))
  portalSteps(flight, floor, 3.21, near, access, [flight.len], ivory)
  const start = w.b.at(...point(w, 3.14, 1.46))
  for (let i = 0; i < 16; i++) {
    const height = (floor - start) * (i + 0.5) / 16 + 1.11
    w.ledge(ivory, 3.14 + (i + 0.5) * 3.21 / 16, start + height / 2 - 0.19, 0.22, height, 0.13, 1.46)
  }
  const left = panel(w, 0, 4.27, 0)
  shortHip(left, parts, h, 0x8a4c39)
  saddle(panel(w, 4.27, 6.15, 0), parts, eave, h.peak - 0.36, 4.08, 0x85432e, paint, true)
  if (!near) return
  drive(w, h, '0140529')
  corners(left, eave, 5.95)
  windowPane(w, 2.17, floor + 0.65, 2.04, 1.81, 2)
  windowPane(w, 5.32, floor + 0.83, 1.16, 1.56, 2)
  balcony(left, 2.23, floor + 0.42, ivory, false)
  w.face('flat', iron, 6.29, floor, 1.02, 2.17, 0.058)
  for (let j = 0; j < 9; j++) w.ledge(0xadabad, 6.21 + j * 0.142, floor + 0.56, 0.038, 1.12, 0.04, 1.42)
}

function sideFlight(w: Wall, parts: Part[], h: House, id: string, near: boolean, access?: Access) {
  const { door, eave, peak, paint, recess = 0, width = 1.2 } = h, y = eave - 3.04
  const back = panel(w, 0, w.len, -recess)
  block(back, parts, door, width, 0, 1.26, y - 3.76, eave - 0.42, paint)
  avenueSteps(back, h, y, 4.05, recess, near, access, door > 0 ? 1 : -1, id === '0036020' ? 0x737271 : 0x754942)
  const blue = id === '0094154', yellow = id === '0097806'
  const gray = id === '0036020', brown = id === '0070782'
  if (blue || yellow) {
    const x = w.len / 2
    const faces = bay(w, [[x - 1.95, -0.06], [x - 1.95, 0.13], [x - 1.19, 0.81], [x + 1.19, 0.81],
      [x + 1.95, 0.13], [x + 1.95, -0.06]], y, eave - 0.31, paint, parts)
    shortHip(panel(w, x - 2.42, x + 2.42, 0.97), parts, { ...h, eave: eave - 0.29, peak: eave + 0.25 })
    if (near) {
      for (const r of faces.slice(1, 4)) windowPane(r, r.len / 2, y + 0.78, r.len - 0.18, 1.59, r.len > 2 ? 3 : 1, 0.067, h.trim!)
      if (yellow) for (let i = 0; i < 28; i++) w.ledge(0xa39b84, x, eave - i * 0.207, w.len, 0.018, 0.032, 0.008)
      w.face('flat', h.trim!, 0.23, y - 3.43, 0.87, 2.61, 0.062)
      if (yellow) {
        for (const x of [0.19, 1.14]) w.ledge(0x98866c, x, y - 2.21, 0.052, 2.45, 0.074, 0.082)
        w.ledge(0x98866c, 0.66, y - 1.01, 1.01, 0.058, 0.086, 0.084)
        windowPane(w, 0.66, y - 1.65, 0.67, 0.31, 3, 0.11)
      }
      if (blue) {
        windowPane(w, 0.66, y - 1.78, 0.62, 0.81, 1, 0.089, iron)
        shrub(w, 5.13, 0.89, 2.99)
      }
    }
  } else if (gray) {
    saddle(panel(w, 0, w.len, 0.98), parts, eave, peak, 4.15, 0x635f5a, paint, true)
    if (near) {
      for (const x of [1.71, 3.79]) windowPane(w, x, y + 0.5, 1.26, 2.08, 2, 0.05, 0x797576)
      balcony(w, 3.63, y + 0.32, 0x939295, false)
    }
  } else {
    const front = projection(w, parts, w.len / 2, brown ? 3.21 : 4.05, y, eave, paint)
    if (brown) {
      roomRoof(front, parts, h, 'gable')
      saddle(w, parts, eave, peak - 0.24, 4.11, 0x453e3b, paint, true)
    } else {
      shortHip(w, parts, h, 0x676354)
      block(w, parts, w.len - 0.52, 0.86, 0.26, 1.21, eave - 1.92, peak + 0.91, paint)
    }
    if (near) {
      windowPane(front, front.len / 2, y + 0.37, brown ? 2.21 : 2.64, 2.24, 3)
      balcony(front, front.len - 0.15, y + 0.18, ivory, false)
      if (brown) roundel(front, front.len / 2, eave + 0.25, 0.15, 4, 0.16)
    }
  }
  if (near) drive(w, h, id)
}

function splitGarage(w: Wall, parts: Part[], h: House, near: boolean) {
  const { eave, paint } = h
  const wing = panel(w, 4.58, 7.68, -2.51)
  saddle(w, parts, eave, h.peak, 3.54, 0x4e4946, paint, true)
  if (!near) return
  drive(w, h, '0124053')
  windowPane(w, 2.05, eave - 2.25, 1.59, 1.74, 2)
  windowPane(wing, 1.82, eave - 2.21, 1.66, 1.72, 2)
  wing.ledge(0x5c6879, 1.84, eave - 0.44, 2.23, 0.147, 0.55, 0.24)
  const y = w.b.at(...point(wing, 1.6, 0))
  garage(wing, 1.62, y, 2.33, 0xdeddd9, false)
  for (const u of [0.96, 2.21]) roundel(wing, u, y + 1.22, 0.36, 4, 0.13)
  driveway(wing, 1.62, 1.46, 11.08, 0xada398, 2.6)
  const side = new Wall(w.b, ...point(w, 4.52, 0), ...point(w, 4.58, -2.51))
  arch(side, 1.19, y, 0.44, 1.88, 0.29, 0.045, ivory, iron)
}

function pink(w: Wall, parts: Part[], h: House, near: boolean) {
  const { eave, paint } = h
  const faces = bay(w, [[1.9, -0.02], [2.83, 1.06], [5.48, 1.08], [6.49, -0.02]], eave - 3.16, eave - 0.58, paint, parts)
  shortHip(panel(w, 1.66, 6.75, 1.21), parts, { ...h, eave: eave - 0.58, peak: eave - 0.16 }, 0x9e5943)
  if (!near) return
  drive(w, h, '0078228')
  bars(w, h)
  windowPane(w, 1.28, eave - 2.64, 0.87, 1.64, 1)
  for (const r of faces) windowPane(r, r.len / 2, eave - 2.61, r.len - 0.33, 1.71, r.len > 2 ? 3 : 1)
  roundel(w, 3.76, eave - 0.15, 0.133, 8, 0.072)
  shrub(w, 5.25, 1.8, 2.4)
}

function pairedRooms(w: Wall, left: Wall, right: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { eave, paint, peak } = h
  const buff = id === '0122917', peach = id === '0131940', stone = id === '0135305', mint = id === '0093198'
  const white = id === '0117228', pink = id === '0093964', green = id === '0092334', tan = id === '0119802'
  const blue = id === '0105776', ivoryBlue = id === '0100077'
  const tile = mint || peach ? 0x903e32 : id === '0109197' ? 0x9a6e4d : 0x524e48
  if (h.roof === 'gable') {
    const front = tan ? left : right
    roomRoof(front, parts, h, 'gable', blue ? 0x313950 : tile, blue ? peak - 0.27 : peak)
    const slope = tan ? right : left
    if (blue) {
      roomRoof(panel(w, -1.12, 4.71, 0), parts, h, 'gable', 0x313950, peak + 0.27)
      block(w, parts, 0.12, 0.65, 0.11, 1.18, eave - 0.63, peak + 0.53, paint)
    } else saddle(slope, parts, eave, peak - 0.68, 4.43, tile, paint, true)
  } else if (h.roof === 'flat') roomRoof(stone ? right : w, parts, h, 'flat')
  else if (mint || pink || ivoryBlue) shortHip(panel(w, 0, w.len, 0.54), parts, h, tile)
  else {
    shortHip(right, parts, h, tile)
    saddle(left, parts, eave, peak - 0.47, 3.98, tile, paint, true)
  }
  if (!near) return
  drive(w, h, id)
  bars(w, h, blue || id === '0109197')
  if (buff || blue) {
    const r = blue ? panel(w, -1.12, 4.71, 0) : right
    for (let j = -3; j <= 3; j++) r.ledge(iron, r.len / 2, eave + 0.57 + j * 0.073, 0.43, 0.044, 0.056, 0.174)
  }
  if (peach || white) for (const u of [0.36, 3.07]) shrub(w, u, 0.95, peach ? 1.27 : 1.8)
  if (white) {
    w.face('brick', 0xbb674d, 0, eave - 6.37, w.len, 1.04, 0.016)
    shrub(w, 7.16, 0.91, 1.73)
  }
  for (const [i, r] of [left, right].entries()) {
    const x = r.len / 2
    const rail = i ? pink || tan : white || blue || ivoryBlue || id === '0109197'
    const width = i ? (blue ? 1.62 : id === '0109197' ? 1.48 : 2.48) : (mint || pink || green ? 1.85 : rail ? 2.27 : 1.33)
    const height = rail ? 2.11 : i ? 1.94 : 1.55
    const y = eave - 0.48 - height
    const trim = blue ? 0x203051 : ivoryBlue ? 0x5575b1 : ivory
    windowPane(r, x, y, width, height, width > 2.2 ? 3 : 2, 0.054, trim)
    if (pink && i) r.ledge(0x8f514c, x, eave - 2.59, r.len - 0.32, 0.13, 0.12, 0.58)
    if (id === '0109197' && i) for (const sign of [-1, 1])
      r.ledge(0xac9067, x + sign * 1.11, y + 0.64, 0.39, 1.28, 0.08, 0.07)
    if (i && !blue) r.ledge(trim, x, y + 0.37, width, 0.052, 0.09, 0.077)
    if (rail) balcony(r, r.len - 0.42, eave - 2.82, pink ? 0x854338 : blue ? iron : ivoryBlue ? trim : white ? iron : 0xc3aa88, blue)
    if ((i && blue) || (!i && (pink || mint || green))) {
      const c = blue ? 0x233961 : pink ? 0x9b5248 : mint ? ivory : 0x65735e
      for (const s of [-1, 1]) r.ledge(c, x + s * (width / 2 + 0.31), y + height / 2, 0.53, height, 0.092, 0.083)
    }
    if (stone) {
      if (i) for (const u of [0.11, r.len - 0.11]) r.ledge(ivory, u, eave - 1.14, 0.23, 3.89, 0.21, 0.09)
      else r.b.triangle('flat', ivory, r.pt(x - 0.41, eave + 0.05, 0.19), r.pt(x, eave - 0.38, 0.19), r.pt(x + 0.41, eave + 0.05, 0.19))
    }
  }
}

export function irvingAvenueWest(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const end = ({ '0067940': 7, '0097806': 6, '0094154': 9, '0078228': 7 } as Record<string, number>)[id] ?? (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  const ring = [p[h.edge], ...p.slice(end), ...p.slice(0, h.edge)].slice(0, p.length)
  if (h.recess || h.eave > 39 || ['0140529', '0117839', '0124053', '0078228'].includes(id)) {
    shell(b, parts, ring, lot.base - 0.94, h.eave, h.paint)
    if (h.eave > 39) flats(w, parts, h, id, near)
    else if (h.recess) sideFlight(w, parts, h, id, near, access)
    else if (id === '0140529') crossFlight(w, parts, h, near, access)
    else if (id === '0124053') splitGarage(w, parts, h, near)
    else if (id === '0078228') pink(w, parts, h, near)
    else {
      shortHip(w, parts, h)
      block(w, parts, -0.67, 1.3, -1.38, 1.63, lot.base - 0.91, h.eave - 1.31, h.paint)
      if (near) {
        drive(w, h, id)
        corners(w, h.eave, 5.79)
        windowPane(w, 3.09, h.eave - 2.31, 2.59, 1.93, 3)
        balcony(w, 2.91, h.eave - 2.59, ivory, false)
        w.face('flat', ivory, 4.43, h.eave - 6.34, 1.03, 2.91, 0.047)
        gate(panel(w, -1.32, 0, -1.38), 0.65, 1.03, iron, true)
      }
    }
  } else {
    if (id === '0105776') ring[0] = point(w, -1.12, 0)
    const { left, right } = rowHouse(b, { ...lot, p: ring }, parts, { ...h, edge: 0 })
    pairedRooms(w, left, right, parts, h, id, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
