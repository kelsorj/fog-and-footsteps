import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, railing, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, garageArch, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'

const homes = new Map<string, House>([
  ['0112749', { anchor: -8512.92, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x59605e,
    paint: 0xa3a8ab, roof: 'gable', eave: 40.39, peak: 41.51, door: 2.37, garage: 6.04, cut: 6.1, reach: 7.95,
    enamel: 0xa6a9a4, span: 4.28, width: 1.45, recess: 0 }],
  ['0131477', { anchor: -8513.19, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xe0d2c3,
    paint: 0xe9d7c7, roof: 'hip', eave: 40.31, peak: 41.56, door: 2.11, garage: 5.36, cut: 5.66, reach: 8.09,
    enamel: 0xedebdf, span: 3.69, width: 1.25, recess: 0 }],
  ['0128487', { anchor: -8513.95, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0x343437,
    paint: 0xe5dfca, roof: 'hip', eave: 40.33, peak: 40.95, door: 1.97, garage: 5.43, cut: 6.63, reach: 8.14,
    enamel: 0x343740, span: 4.15, width: 1.29, recess: 0 }],
  ['0093785', { anchor: -8529.74, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xd3d2c2,
    paint: 0xd4d5cd, roof: 'hip', eave: 37.98, peak: 38.86, door: 5.99, garage: 2.17, cut: 2.73, reach: 9.03,
    enamel: 0xc1c5a7, span: 2.51, width: 1.45, recess: 0 }],
  ['0100485', { anchor: -8517.13, count: 5, edge: 0, outline: 'plain', project: 'left', trim: 0x544a43,
    paint: 0xddc9b7, roof: 'hip', eave: 37.93, peak: 38.85, door: 6.14, garage: 2.21, cut: 1.64, reach: 9.77,
    enamel: 0xd5c8ae, span: 2.55, width: 1.55, recess: 0 }],
  ['0073718', { anchor: -8519.09, count: 4, edge: 0, outline: 'plain', trim: 0xf3efdf,
    paint: 0xdfdcd3, roof: 'gable', eave: 37.81, peak: 39.26, door: .81, garage: 4.16, cut: 4.1, reach: 10.94,
    enamel: 0x5d4e46, span: 3.16, width: 1.26, recess: 0 }],
  ['0106758', { anchor: -8519.79, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0xb4845e,
    paint: 0x62947f, roof: 'gable', eave: 37.94, peak: 39.45, door: 5.92, garage: 2.09, cut: 3.63, reach: 10.49,
    enamel: 0x65977e, span: 2.35, width: 1.62, recess: 0 }],
  ['0061049', { anchor: -8520.25, count: 9, edge: 0, outline: 'plain', trim: 0x293141,
    paint: 0x6189c2, roof: 'flat', eave: 38.08, peak: 38.69, door: 6.84, garage: 3.37, cut: 2.6, reach: 10.72,
    enamel: 0x375176, span: 2.6, width: 1.29, recess: 3.9 }],
  ['0077190', { anchor: -8538.4, count: 15, edge: 5, outline: 'plain', trim: 0xf5eee0,
    paint: 0xccc9c6, roof: 'gable', eave: 37.94, peak: 38.61, door: 6.58, garage: 1.86, cut: 1.93, reach: 11.05,
    enamel: 0xb7b7b4, span: 2.44, width: 1.36, recess: 0 }],
  ['0041150', { anchor: -8522.17, count: 9, edge: 0, outline: 'plain', trim: 0x8e754f,
    paint: 0xb29b69, roof: 'hip', eave: 37.91, peak: 39.78, door: .91, garage: 4.61, cut: 4.54, reach: 10.7,
    enamel: 0xb29c86, span: 2.46, width: 1.33, recess: 0 }],
  ['0077615', { anchor: -8522.83, count: 10, edge: 0, outline: 'plain', trim: 0x3d3531,
    paint: 0xe1dac0, roof: 'hip', eave: 37.71, peak: 38.72, door: 5.3, garage: 2.91, cut: 2.73, reach: 10.47,
    enamel: 0x999589, span: 2.52, width: 1.31, recess: 0 }],
  ['0068098', { anchor: -8523.99, count: 9, edge: 0, outline: 'plain', trim: 0x473c37,
    paint: 0xe3dbc7, roof: 'hip', eave: 37.72, peak: 38.83, door: 2.23, garage: 4.92, cut: 5.97, reach: 11.33,
    enamel: 0xb4aa98, span: 2.5, width: 1.27, recess: 0 }],
  ['0098050', { anchor: -8524.93, count: 4, edge: 0, outline: 'plain', trim: 0x376451,
    paint: 0xe3e1d0, roof: 'hip', eave: 37.93, peak: 39.4, door: .76, garage: 4.42, cut: 2.87, reach: 11.22,
    enamel: 0x2e6255, span: 2.51, width: 1.29, recess: 3.71 }],
  ['0102426', { anchor: -8525.89, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf6efe0,
    paint: 0xcaba9f, roof: 'hip', eave: 37.99, peak: 38.96, door: 1.13, garage: 4.91, cut: 4.66, reach: 11.42,
    enamel: 0xa09179, span: 2.77, width: 1.49, recess: 0 }],
  ['0097251', { anchor: -8526.85, count: 4, edge: 0, outline: 'plain', trim: 0x957855,
    paint: 0xcaae83, roof: 'hip', eave: 38.14, peak: 39.91, door: .75, garage: 4.42, cut: 6.49, reach: 11.34,
    enamel: 0xb6a387, span: 2.64, width: 1.34, recess: 3.79 }],
  ['0095644', { anchor: -8527.53, count: 6, edge: 0, outline: 'plain', trim: 0x6b372e,
    paint: 0xba957a, roof: 'hip', eave: 38.23, peak: 39.11, door: .75, garage: 4.28, cut: 5.37, reach: 11.21,
    enamel: 0xd2b69e, span: 2.54, width: 1.34, recess: 3.75 }],
  ['0103104', { anchor: -8527.74, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0x843e32,
    paint: 0xdec6b5, roof: 'hip', eave: 38.32, peak: 39.47, door: 5.72, garage: 1.98, cut: 3.94, reach: 10.84,
    enamel: 0xc2b9aa, span: 2.49, width: 1.35, recess: 0 }],
  ['0128347', { anchor: -8527.25, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xefe8dc,
    paint: 0xece7da, roof: 'hip', eave: 38.29, peak: 39.21, door: 5.79, garage: 2.07, cut: 3.54, reach: 9.63,
    enamel: 0xdadbd6, span: 2.59, width: 1.75, recess: 0 }],
  ['0074812', { anchor: -8541.45, count: 10, edge: 8, outline: 'plain', project: 'right', trim: 0xf2eee3,
    paint: 0xe0dfcf, roof: 'gable', eave: 38.16, peak: 39.29, door: 5.78, garage: 2.03, cut: 3.98, reach: 11.48,
    enamel: 0x26282a, span: 2.57, width: 1.38, recess: 0 }],
  ['0142875', { anchor: -8527.38, count: 8, edge: 7, outline: 'plain', project: 'right', trim: 0xece6d6,
    paint: 0xc1a77e, roof: 'hip', eave: 38.24, peak: 39.48, door: -1.61, garage: 6.97, cut: 7.85, reach: 8.68,
    enamel: 0xb7a98f, span: 2.54, width: 1.27, recess: 0 }],
  ['0146505', { anchor: -8539.36, count: 8, edge: 1, outline: 'plain', project: 'left', trim: 0xe7ddca,
    paint: 0xa88477, roof: 'hip', eave: 38.37, peak: 39.53, door: 10.46, garage: 1.71, cut: 2.61, reach: 8.64,
    enamel: 0xa5796b, span: 2.41, width: 1.22, recess: 0 }],
  ['0134001', { anchor: -8511.6, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0xf8f0e2,
    paint: 0xe6d5ae, roof: 'hip', eave: 40.24, peak: 41.13, door: 1.64, garage: 4.72, cut: 4.8, reach: 7.91,
    enamel: 0xece9df, span: 3.96, width: 1.74, recess: 0 }],
])

export const judahAvenueWestSite = (id: string) => homes.has(id)

function shutters(w: Wall, x: number, bottom: number, span: number, height: number, color: number) {
  for (const s of [-1, 1]) {
    const u = x + s * (span / 2 + 0.28)
    w.ledge(color, u, bottom + height / 2, 0.51, height, 0.065, 0.07)
    for (let i = 1; i < 11; i++) w.ledge(color, u, bottom + height * i / 11, 0.49, 0.035, 0.046, 0.11)
  }
}

function drive(w: Wall, h: House, id: string) {
  const { garage: x, span, cut, reach, enamel } = h
  const y = w.b.at(...point(w, x, 0))
  driveway(w, x, cut, reach, ['0095644', '0128347', '0097251'].includes(id) ? 0x9e5947 : 0xb6aea2, span + 0.32)
  if (['0112749', '0106758', '0077190', '0041150', '0098050', '0103104', '0142875', '0146505'].includes(id))
    paneled(w, x, span, y, h.trim!, enamel)
  else garage(w, x, y, span, enamel, ['0128347', '0061049'].includes(id))
  if (['0073718', '0041150', '0077615', '0068098', '0098050', '0102426', '0097251', '0103104'].includes(id))
    garageArch(w, x, span, y, h.paint)
  if (id === '0077615' || id === '0068098') {
    for (let j = -1; j <= 1; j++) w.ledge(0x776b5f, x + j * 0.59, y + 1.08, 0.028, 2.12, 0.092, 0.08)
    for (const s of [-1, 1]) w.b.rod(0x73655b, w.pt(x, y + 2.04, 0.13), w.pt(x + s * 0.96, y + 0.91, 0.13), 0.046)
  }
  if (id === '0100485') windowPane(w, x, y + 1.56, 1.04, 0.36, 1, 0.094)
  if (id === '0142875' || id === '0077190') windowPane(w, x, y + 1.76, span - 0.26, 0.33, 2, 0.14)
}

function entrance(w: Wall, h: House, id: string) {
  const { door: u, width = 1.41, reach, paint } = h
  const y = w.b.at(...point(w, u, 0))
  driveway(w, u, u, reach, id === '0128347' ? 0x9c5143 : 0xbab1a3, width)
  if (['0112749', '0131477', '0128487', '0073718', '0041150'].includes(id))
    gate(w, u, width, id === '0112749' ? ivory : 0x504d47, true)
  else {
    const tall = id === '0128347' || id === '0077615' || id === '0068098'
    arch(w, u, y, width / 2, tall ? 1.49 : 2.02, tall ? 0.87 : 0.37, 0.073, paint, 0x3e3836)
    if (id === '0100485' || id === '0093785' || id === '0128347') {
      const color = id === '0128347' ? ivory : 0x726a65
      for (let j = -5; j <= 5; j++) {
        const dy = 2.34 - (tall ? 0.73 : 0.27) * (j / 5) ** 2
        w.ledge(color, u + j * width / 11, y + dy / 2, 0.031, dy, 0.043, 0.14)
      }
      for (const dy of [0.17, 1.08, 1.85]) w.ledge(color, u, y + dy, width * 0.91, 0.036, 0.04, 0.13)
    }
  }
}

// One of the four corner homes is indexed under Judah. Keep the upper
// floors together over the garage instead of placing a bay on the top one.
function apartments(b: Batch, lot: Building, parts: Part[], h: House, w: Wall, near: boolean) {
  const { id, p } = lot, { eave, paint, trim = ivory } = h
  const gray = id === '0112749', corner = id === '0134001', pink = id === '0131477'
  shell(b, parts, p, lot.base - 0.93, eave, paint)
  const l = projection(w, parts, w.len * 0.25, w.len / 2, eave - 6.14, eave, paint)
  const r = panel(w, w.len / 2, w.len, 0)
  if (gray) {
    roomRoof(l, parts, h, 'gable')
    saddle(r, parts, eave, h.peak - 0.57, 4.27, 0x544942, paint, true)
  } else shortHip(w, parts, h, pink ? 0x786155 : 0x555050)
  if (!near) return
  drive(w, h, id)
  entrance(w, h, id)
  for (const face of [l, r]) {
    face.ledge(paint, face.len / 2, eave - 0.16, face.len, 0.16, 0.25, 0.081)
    face.ledge(paint, face.len / 2, eave - 3.14, face.len, 0.08, 0.14, 0.059)
  }
  if (gray) roundel(l, l.len / 2, eave + 0.48, 0.21, 16, 0.17)
  for (const y of [eave - 5.47, eave - 2.41]) {
    windowPane(l, l.len / 2, y, 1.59, 1.63, 2, 0.057, pink || gray ? iron : ivory)
    windowPane(r, r.len / 2, y - 0.16, 2.31, 1.79, 3, 0.053, pink || gray ? iron : ivory)
    if (gray || pink) shutters(gray ? r : l, (gray ? r : l).len / 2, y, gray ? 2.31 : 1.59, 1.63, trim)
    if (corner) {
      const side = new Wall(b, ...p[1], ...p[2])
      for (const x of [0.93, 5.42, 10.27]) windowPane(side, x, y - 0.16, 1.66, 1.8, 2)
    }
  }
  if (gray || corner) balcony(r, 2.93, eave - 5.72, trim, true)
  else railing(r, r.len / 2, eave - 5.81, 2.64, 0.24, iron)
  if (pink || corner) {
    windowPane(w, 0.61, lot.base + 1.19, 0.91, 1.18, 2, 0.05, iron)
    for (let j = 0; j < 6; j++) w.ledge(iron, 0.21 + j * 0.15, lot.base + 1.78, 0.025, 1.18, 0.05, 0.14)
  }
}

function pairedArches(w: Wall, parts: Part[], h: House, near: boolean, id: string) {
  const { eave, paint } = h, south = id === '0068098'
  const center = south ? 3.75 : 3.46
  const face = projection(w, parts, center, 4.81, eave - 2.74, eave, paint)
  const stack = south ? w.len - 0.69 : 0.67
  block(w, parts, stack, 0.91, 0.42, 1.18, eave - 4.04, h.peak + 0.78, paint)
  shortHip(face, parts, h, 0x903f31)
  if (!near) return
  for (let j = -1; j <= 1; j++) {
    const x = face.len / 2 + j * 1.63
    if (south && j) windowPane(face, x, eave - 2.32, 0.94, 1.79, 2, 0.05, iron)
    else {
      arch(face, x, eave - 2.34, j ? 0.43 : 0.9, 1.51, j ? 0.43 : 0.71, 0.075, paint, 0x354452)
      face.ledge(iron, x, eave - 1.27, 0.031, 2.02, 0.041, 0.13)
    }
  }
  w.ledge(ivory, stack, h.peak + 0.7, 1.07, 0.12, 1.28, -0.12)
  const post = (h.garage + h.door) / 2 + (south ? -0.25 : 0.25)
  w.ledge(paint, post, eave - 4.34, 0.26, 3.04, 0.36, 0.17)
  w.ledge(ivory, post, eave - 3.79, 0.39, 0.14, 0.46, 0.17)
  drive(w, h, id)
  entrance(w, h, id)
}

// The corner pair faces 41st with its red stairs facing the common court.
// The narrow side walls take the landings outside the mapped roof outline.
function court(w: Wall, parts: Part[], h: House, id: string, near: boolean, access?: Access) {
  const brown = id === '0146505', { eave, paint, door } = h
  const y = eave - 3.06, x = brown ? w.len - 1.32 : 1.25
  const back = panel(w, 0, w.len, -4.13)
  block(back, parts, door, h.width!, 0, 1.67, y - 3.67, y + 2.83, paint)
  stoop(back, door, h.width!, y, 3.93, near, access, 0x943e32)
  shortHip(w, parts, h)
  const front = projection(w, parts, brown ? w.len - 2.82 : 2.83, 5.57, y, eave, paint)
  if (!brown) block(w, parts, -4.08, 2.54, -0.23, 0.11, y - 3.63, y - 1.32, 0x926442)
  if (!near) return
  back.face('flat', 0x49342b, door - 0.48, y, 0.96, 2.18, 0.062)
  for (const s of [-1, 1]) {
    const u = door + s * h.width! / 2
    const low = w.b.at(...point(back, u, 5.03))
    w.b.rod(ivory, back.pt(u, y + 0.97, 1.1), back.pt(u, low + 0.99, 5.03), 0.078)
    for (let j = 0; j < 8; j++) {
      const ht = (y - low) * (1 - j / 8) + 0.87
      back.ledge(paint, u, low + ht / 2 - 0.11, 0.098, ht, 0.5, 1.34 + j * 0.49)
    }
  }
  drive(w, h, id)
  roundel(front, brown ? 0.68 : front.len - 0.74, eave - 0.72, 0.33, 18, 0.08)
  windowPane(front, brown ? front.len - 1.32 : 1.25, y + 0.66, 2, 1.87, 3)
  windowPane(w, x, y - 2.32, 1.92, 1.76, 2)
  windowPane(w, h.garage, y + 0.71, 1.47, 1.74, 2)
  if (!brown) shutters(w, h.garage, y + 0.71, 1.47, 1.74, ivory)
  for (let j = 0; j < 4; j++) front.ledge(paint, 0.49 + j * 1.42, y - 0.086, 0.24, 0.21, 0.43, -0.21)
}

function sideSteps(w: Wall, parts: Part[], h: House, id: string, near: boolean, access?: Access) {
  const { door: u, eave, paint, trim = ivory } = h, span = h.width!, d = h.recess!, y = eave - 3.01
  const blue = id === '0061049', green = id === '0098050', porch = id === '0095644'
  const main = panel(w, blue ? 0 : u + span / 2, blue ? u - span / 2 : w.len, 0)
  const back = panel(w, 0, w.len, -d)
  avenueSteps(back, h, y, 3.97, d, near, access, blue ? 1 : -1)
  if (blue) {
    const face = projection(main, parts, main.len / 2, 4.72, y, eave, paint)
    saddle(face, parts, eave, h.peak, 3.6, 0x964535, paint, true)
    if (near) for (let j = 0; j < 5; j++) windowPane(face, 0.52 + j * 0.92, y + 0.59, 0.75, 1.78, 1, 0.046, trim)
  } else if (green || porch) {
    saddle(panel(main, 0, main.len, porch ? 0.66 : 0), parts, eave, h.peak, 4.48, green ? 0x806449 : 0x5a5048, paint, true)
    if (near) {
      for (const x of [main.len * 0.25, main.len * 0.75]) {
        windowPane(main, x, y + 0.29, 1.31, 2.18, 2, 0.06, iron)
        if (porch) shutters(main, x, y + 0.29, 1.32, 2.18, trim)
        else railing(main, x, y + 0.18, 1.46, 0.26, trim)
      }
      if (porch) {
        balcony(main, main.len, y, trim, false)
        for (const x of [0.08, main.len / 2, main.len - 0.08]) main.ledge(trim, x, y + 1.51, 0.082, 3.04, 0.083, 0.54)
        for (const x of [1.97, 6.44]) shrub(w, x, 0.71, 1.93)
      } else main.ledge(trim, main.len / 2, eave - 0.12, main.len, 0.23, 0.27, 0.14)
    }
  } else {
    shortHip(main, parts, h, 0x73594a)
    block(w, parts, w.len - 0.36, 0.62, 0.1, 0.86, eave - 2.81, h.peak + 0.86, paint)
    if (near) {
      windowPane(main, main.len / 2, y + 0.37, 2.78, 2.21, 3)
      balcony(main, 3.18, y + 0.11, 0x715b4e, false)
    }
  }
  if (near) drive(w, h, id)
}

function frontSteps(w: Wall, parts: Part[], h: House, near: boolean, access?: Access) {
  const { eave, paint } = h
  // The angled frontage brings the stair foot to the sidewalk.
  avenueSteps(w, { ...h, reach: 5.11 }, eave - 3.06, 4.01, 0, near, access)
  const left = projection(w, parts, 1.93, 3.34, eave - 2.93, eave, paint)
  roomRoof(left, parts, h, 'gable', 0x91442e)
  block(w, parts, 4.21, 0.86, 0.12, 1.32, eave - 2.53, h.peak + 0.75, paint)
  if (near) {
    windowPane(left, 1.68, eave - 2.49, 2.67, 2.09, 3)
    windowPane(w, 4.81, eave - 2.28, 0.81, 1.69, 1)
    drive(w, h, '0077190')
  }
}

const spans: Record<string, [number, number]> = {
  '0093785': [2.49, 1.86], '0100485': [2.56, 1.28], '0106758': [2.42, 1.37],
  '0102426': [2.82, 1.16], '0103104': [1.65, 1.35], '0128347': [1.58, 1.46], '0074812': [1.76, 1.52],
}

function frontRooms(w: Wall, left: Wall, right: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { eave, peak, paint, trim = ivory } = h
  const green = id === '0106758', white = id === '0128347', sided = id === '0093785'
  const one = id === '0073718', ochre = id === '0041150'
  if (one) {
    roomRoof(w, parts, h, 'gable', 0x8a4039)
    block(w, parts, w.len - 0.41, 0.72, 0.22, 1.26, eave - 4.39, peak + 0.37, paint)
  } else if (ochre) {
    const front = projection(w, parts, 4.69, 5.78, eave - 3, eave, paint)
    shortHip(front, parts, h)
    block(w, parts, w.len - 0.64, 0.69, 0.26, 1.1, eave - 1.92, peak + 0.64, paint)
    if (near) {
      for (let j = 0; j < 7; j++) for (const x of [0.36, front.len - 0.36])
        front.ledge(trim, x, eave - 0.23 - j * 0.41, 0.52, 0.38, 0.083, 0.072)
      windowPane(front, 2.89, eave - 2.59, 2.79, 2.17, 3)
      balcony(front, 3.04, eave - 2.76, iron, false)
    }
  } else if (h.roof === 'gable') {
    roomRoof(right, parts, h, 'gable')
    saddle(left, parts, eave, peak - 0.56, 3.93, green ? 0x83654b : 0x4d4845, paint, true)
  } else if (sided) {
    shortHip(left, parts, h)
    saddle(right, parts, eave, peak - 0.24, 4.35, 0x56514d, paint, true)
  } else if (white) saddle(panel(w, 0, w.len, 0.54), parts, eave, peak, 4.26, 0x56504a, paint, true)
  else shortHip(w, parts, h, id === '0102426' ? 0x803f35 : 0x5b544e)
  if (!near) return
  drive(w, h, id)
  entrance(w, h, id)
  if (ochre) return
  if (one) {
    windowPane(w, 4.14, eave - 2.51, 2.94, 2.17, 3)
    balcony(panel(w, 2.4, 5.88, 0), 3.42, eave - 2.69, iron, false)
    return
  }
  const tan = id === '0102426'
  for (const [i, r] of [left, right].entries()) {
    const x = r.len / 2, span = spans[id][i]
    const tall = tan ? i === 1 : i === 0
    windowPane(r, x, eave - (tall ? 2.59 : 2.17), span, tall ? 2.11 : 1.74, span > 2.29 ? 3 : 2, 0.053, white ? iron : ivory)
    if (tall) balcony(r, white || id === '0074812' ? r.len : span + 0.46, eave - 2.73, green || white ? ivory : trim, tan)
    if (id === '0103104') {
      for (const s of [-1, 1]) r.b.rod(trim, r.pt(x + s * 0.86, eave - 0.21, 0.16), r.pt(x, eave - 0.06, 0.16), 0.064)
    }
    if (white && !i) for (const u of [0.16, r.len - 0.16]) r.ledge(ivory, u, eave - 1.5, 0.092, 3, 0.08, 0.52)
    if (sided) for (let j = 0; j < 13; j++) r.ledge(0x908f86, x, eave - 0.25 * j, r.len, 0.022, 0.04, 0.022)
    if (id === '0074812') shutters(r, x, eave - (tall ? 2.59 : 2.17), span, tall ? 2.11 : 1.74, ivory)
  }
}

export function judahAvenueWest(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, site = homes.get(id)
  // Leave the sidewalk clear of private paving between Judah and Kirkham.
  const h = site && { ...site, reach: site.reach - 2.6 }
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  // Use the chord across a staggered frontage as the reference for
  // door spacing while retaining all rear notches and extensions.
  const end = ({ '0061049': 2, '0077190': 8, '0041150': 2, '0077615': 3, '0068098': 2,
    '0095644': 3 } as Record<string, number>)[id] ?? (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  const ring = [p[h.edge], ...p.slice(end), ...p.slice(0, h.edge)].slice(0, p.length)
  if (id === '0100485') ring.splice(2, 1)
  if (h.eave > 40) apartments(b, lot, parts, h, w, near)
  else if (h.recess) {
    const a = h.door - h.width! / 2, b0 = h.door + h.width! / 2
    const outline = [ring[0], point(w, a, 0), point(w, a, -h.recess), point(w, b0, -h.recess), point(w, b0, 0), ...ring.slice(1)]
    shell(b, parts, outline, lot.base - 0.86, h.eave, h.paint)
    sideSteps(w, parts, h, id, near, access)
  } else if (id === '0142875' || id === '0146505' || id === '0077615' || id === '0068098' || id === '0077190') {
    shell(b, parts, ring, lot.base - 0.93, h.eave, h.paint)
    if (id === '0077190') frontSteps(w, parts, h, near, access)
    else if (id === '0142875' || id === '0146505') court(w, parts, h, id, near, access)
    else pairedArches(w, parts, h, near, id)
  } else {
    const { left, right } = rowHouse(b, { ...lot, p: ring }, parts, { ...h, edge: 0 })
    frontRooms(w, left, right, parts, h, id, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
