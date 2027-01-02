import { ulloaGreat } from './ulloaGreat'
import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, point, railing, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { driveway } from './forestView'
import { rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { shutters } from './yorbaRow'
import { stone } from './vicenteWest'

// Taraval to Ulloa, facing east. The white house with brick below and
// the blue one beside it each use one side of the same six-metre cut.
const homes = new Map<string, House>([
  ['0131462', { anchor: -8690.7, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xb1afa6, roof: 'hip', eave: 39.91, peak: 41.09, door: 5.88, garage: 2.53, cut: 3.12, reach: 4.85,
    enamel: 0xb5b1aa, span: 4.57, width: 1.23, recess: 0 }],
  ['0130845', { anchor: -8703.73, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xdfb395, roof: 'gable', eave: 39.88, peak: 40.84, door: 1.81, garage: 5.05, cut: 3.34, reach: 4.79,
    enamel: 0xdfdbd4, span: 4.37, width: 1.14, recess: 0 }],
  ['0137029', { anchor: -8703.91, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xcabb84, roof: 'hip', eave: 39.82, peak: 40.68, door: 5.49, garage: 2.58, cut: 2.04, reach: 4.97,
    enamel: 0xefede5, span: 4.47, width: 1.22, recess: 0 }],
  ['0131893', { anchor: -8705.33, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xafad81, roof: 'hip', eave: 39.94, peak: 40.79, door: 1.95, garage: 5.06, cut: 4.13, reach: 4.82,
    enamel: 0xb1a87a, span: 4.45, width: 1.34, recess: 0 }],
  ['0080812', { anchor: -8704.66, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x79352f,
    paint: 0xece9dc, roof: 'flat', eave: 37.32, peak: 38.09, door: 5.57, garage: 1.86, cut: 1.11, reach: 6.01,
    enamel: 0xd7d4cd, span: 2.58, width: 1.69, recess: 0 }],
  ['0115425', { anchor: -8705.1, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xdfc4af, roof: 'flat', eave: 37.43, peak: 38.14, door: 5.83, garage: 1.92, cut: 0.71, reach: 6.29,
    enamel: 0xb1a18a, span: 2.58, width: 1.65, recess: 0 }],
  ['0114819', { anchor: -8704.8, count: 8, edge: 0, outline: 'plain', project: 'right',
    paint: 0xb7a696, roof: 'gable', eave: 37.65, peak: 38.74, door: 5.65, garage: 1.81, cut: 0.95, reach: 7.34,
    enamel: 0xd9cdc1, span: 2.58, width: 1.78, recess: 0 }],
  ['0139736', { anchor: -8705.9, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xdad2a7, roof: 'flat', eave: 37.82, peak: 38.34, door: 2.04, garage: 5.83, cut: 4.23, reach: 7.2,
    enamel: 0xe8dfcb, span: 2.58, width: 1.68, recess: 0.87 }],
  ['0140346', { anchor: -8706.43, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x673535,
    paint: 0xd6cec0, roof: 'hip', eave: 37.91, peak: 38.74, door: 5.64, garage: 1.83, cut: 1.83, reach: 7.23,
    enamel: 0x704940, span: 2.58, width: 1.78, recess: 0.81 }],
  ['0088882', { anchor: -8707.6, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x394940,
    paint: 0xd8d1c5, roof: 'hip', eave: 38.03, peak: 38.83, door: 1.88, garage: 5.79, cut: 4.76, reach: 7.12,
    enamel: 0x385450, span: 2.58, width: 1.78, recess: 0.84 }],
  ['0141571', { anchor: -8708.08, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x763c32,
    paint: 0xc3b9a5, roof: 'hip', eave: 38.16, peak: 38.94, door: 5.61, garage: 1.96, cut: 1.49, reach: 7.22,
    enamel: 0xc7bfaf, span: 2.58, width: 1.55, recess: 0 }],
  ['0143721', { anchor: -8708.98, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xbeb9af, roof: 'flat', eave: 38.21, peak: 38.82, door: 2.24, garage: 5.85, cut: 5.1, reach: 7.3,
    enamel: 0xdedcd1, span: 2.58, width: 1.84, recess: 0.77 }],
  ['0140482', { anchor: -8709.48, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x304364,
    paint: 0xb1b3b7, roof: 'gable', eave: 38.34, peak: 39.45, door: 5.52, garage: 1.89, cut: 2.1, reach: 7.32,
    enamel: 0xa6acb4, span: 2.58, width: 1.52, recess: 0.67 }],
  ['0100249', { anchor: -8710.61, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x40555a,
    paint: 0xd8dace, roof: 'steps', eave: 38.49, peak: 39.05, door: 1.97, garage: 5.88, cut: 4.35, reach: 7.2,
    enamel: 0xb3bdbd, span: 2.58, width: 1.53, recess: 0 }],
  ['0145986', { anchor: -8711.14, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x3b3b3e,
    paint: 0xd6c9ae, roof: 'flat', eave: 38.65, peak: 39.4, door: 5.33, garage: 1.73, cut: 1.42, reach: 7.29,
    enamel: 0xe8dfce, span: 2.58, width: 1.43, recess: 0 }],
  ['0138102', { anchor: -8712.16, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xe3dccc, roof: 'flat', eave: 38.84, peak: 39.51, door: 2.15, garage: 5.97, cut: 5.38, reach: 7.32,
    enamel: 0xdcc9b4, span: 2.58, width: 1.48, recess: 0 }],
  ['0140281', { anchor: -8712.67, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xd8dfe4, roof: 'hip', eave: 38.95, peak: 39.68, door: 5.66, garage: 1.78, cut: 1.33, reach: 7.38,
    enamel: 0x889fb5, span: 2.58, width: 1.47, recess: 0.45 }],
  ['0140280', { anchor: -8713.76, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xd2b275, roof: 'hip', eave: 38.93, peak: 39.63, door: 1.9, garage: 5.68, cut: 4.76, reach: 7.19,
    enamel: 0xc9b079, span: 2.58, width: 1.61, recess: 0 }],
  ['0072810', { anchor: -8714.32, count: 6, edge: 0, outline: 'plain', project: 'right',
    paint: 0x918679, roof: 'flat', eave: 39.02, peak: 39.51, door: 5.55, garage: 1.79, cut: 2.16, reach: 7.19,
    enamel: 0xdcdad7, span: 2.58, width: 1.73, recess: 0 }],
  ['0071838', { anchor: -8714.96, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xc1c8b7, roof: 'gable', eave: 39.06, peak: 40.04, door: 1.92, garage: 5.93, cut: 4.69, reach: 7.39,
    enamel: 0xe3e5df, span: 2.58, width: 1.39, recess: 0 }],
  ['0120520', { anchor: -8715.55, count: 7, edge: 0, outline: 'plain', project: 'right', trim: 0x86382e,
    paint: 0x9a7a5b, roof: 'flat', eave: 39.32, peak: 40.13, door: 5.83, garage: 1.92, cut: 1.53, reach: 7.54,
    enamel: 0xa8362c, span: 2.58, width: 1.25, recess: 0 }],
  ['0142888', { anchor: -8716.22, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xcbcdd0, roof: 'flat', eave: 39.41, peak: 40, door: 5.62, garage: 1.87, cut: 1.5, reach: 7.65,
    enamel: 0xb4b5b3, span: 2.58, width: 1.67, recess: 0 }],
  ['0142201', { anchor: -8717.1, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xacae97, roof: 'hip', eave: 39.44, peak: 40.4, door: 5.45, garage: 1.77, cut: 1.72, reach: 7.54,
    enamel: 0x6b7273, span: 2.58, width: 1.58, recess: 0.49 }],
  ['0140588', { anchor: -8717.84, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xe2c38a, roof: 'hip', eave: 39.5, peak: 40.38, door: 5.54, garage: 1.81, cut: 1.67, reach: 7.57,
    enamel: 0xd7d2c2, span: 2.58, width: 1.34, recess: 0 }],
])

export const ulloaEastSite = (id: string) => homes.has(id)

function grid(w: Wall, x: number, y: number, width: number, height: number,
  across: number, down: number, color: number, out = 0.11) {
  for (let i = 0; i <= across; i++) w.ledge(color, x + width * (i / across - 0.5), y + height / 2,
    0.054, height, 0.043, out)
  for (let i = 0; i <= down; i++) w.ledge(color, x, y + height * i / down, width, 0.063, 0.043, out)
}

function ironwork(w: Wall, x: number, span: number, diagonal: boolean) {
  const y = w.b.at(...point(w, x, 0))
  const color = diagonal ? 0xa8acb2 : 0x63616a
  gate(w, x, span, 0x39393d, true)
  if (diagonal) {
    for (let k = -1; k <= 1; k++) {
      const u = x + k * span * 0.26
      w.b.rod(color, w.pt(u + 0.19, y + 0.07, 0.175), w.pt(u - 0.19, y + 2.02, 0.175), 0.076)
    }
  } else {
    for (const v of [0.56, 1.53]) for (const k of [-1, 1]) for (const j of [-1, 1])
      w.b.rod(color, w.pt(x + k * span * 0.33, y + v, 0.177), w.pt(x, y + v + j * 0.46, 0.177), 0.032)
  }
}

function apron(w: Wall, h: House, id: string) {
  const { door, garage: g, span, width = 1.42, enamel, reach, cut, recess = 0, eave } = h
  const y = w.b.at(...point(w, g, 0)), back = panel(w, 0, w.len, -recess)
  const floor = w.b.at(...point(back, door, 0))
  driveway(w, g, cut, reach, 0xb1a597, span + 0.09)
  driveway(back, door, door, reach + recess, id === '0131462' ? 0xdcd9cf : 0xa89989, 1.17)
  const lit = ['0114819', '0080812', '0115425', '0140482', '0143721', '0140588', '0072810', '0071838', '0120520'].includes(id)
  garage(w, g, y, span, enamel, lit)
  if (['0080812', '0115425', '0114819', '0139736', '0140346', '0088882', '0141571', '0143721',
    '0140482', '0140280', '0071838', '0142201', '0140588'].includes(id))
    grid(w, g, y, span, 2.22, id === '0142201' || id === '0140588' ? 3 : 2, 5, h.trim ?? ivory)
  if (id === '0140346' || id === '0088882') grid(w, g, y, span, 2.22, 2, 4, 0xdddacf)
  if (id === '0140281') w.ledge(0xb4c4d1, g, y + 1.03, span, 0.38, 0.057, 0.109)
  if (id === '0145986' || id === '0072810') {
    for (let i = -1; i <= 1; i++) {
      const u = g + i * 0.8
      w.face('flat', iron, u - 0.36, y + 1.84, 0.72, 0.33, 0.109)
      grid(w, u, y + 1.84, 0.72, 0.33, 3, 3, enamel, 0.137)
    }
  }
  if (recess) {
    if (id === '0142201') ironwork(back, door, width, false)
    else {
      back.ledge(0x363335, door, floor + 1.13, width - 0.07, 2.45, 0.076, 0.04)
      back.ledge(0x6e7980, door + 0.39, floor + 1.29, 0.27, 1.71, 0.04, 0.09)
      if (id === '0139736') for (const s of [-1, 1]) windowPane(w, door + s * 1.07, floor + 0.87, 0.43, 1.38, 1)
    }
  } else {
    if (id === '0140588' || id === '0131462' || id === '0137029')
      arch(w, door, floor, width / 2 + 0.05, 2.22, 0.26, 0.047, h.paint, 0x28272b)
    if (id === '0137029') gate(w, door, width, iron, true)
    else ironwork(w, door, width, id === '0131462' || id === '0130845')
  }
  if (['0140346', '0088882', '0141571', '0138102'].includes(id)) {
    const bounds = [[door - width / 2, door + width / 2], [g - span / 2 - 0.08, g + span / 2 + 0.08]]
      .sort((a, b) => a[0] - b[0])
    const brick = id === '0138102'
    for (const [a, b] of [[0, bounds[0][0]], [bounds[0][1], bounds[1][0]], [bounds[1][1], w.len]])
      if (b > a) stone(w, a, b, floor - 0.24, eave - 3.14, brick)
    for (const [a, b] of bounds)
      stone(w, a, b, floor + 2.49, eave - 3.14, brick)
  }
  if (['0080812', '0140482', '0100249', '0140281', '0140280'].includes(id)) {
    for (const s of [-1, 1]) {
      const u = door + s * 1.22
      const tall = id === '0140482' || id === '0140281'
      shrub(w, u, 1.41, tall ? 1.94 : 1.07)
      if (tall) driveway(w, u, u, reach - 0.04, id === '0140482' ? 0xc1b294 : 0x875646, 1.04)
    }
  }
}

// The four wider garages have two floors above them. Alternate the
// projecting half and balcony station at the two yellow houses.
function tall(b: Batch, lot: Building, parts: Part[], h: House, near: boolean) {
  const { id, p } = lot, { eave, edge, paint } = h
  shell(b, parts, p, lot.base - 1.06, eave, paint)
  const w = new Wall(b, ...p[edge], ...p[(edge + 1) % p.length])
  const mid = w.len / 2, l = h.project === 'left'
  const bay = projection(w, parts, l ? mid / 2 : mid * 1.5, mid, eave - 5.99, eave, paint)
  const flat = panel(w, l ? mid : 0, l ? w.len : mid, 0)
  if (h.roof === 'gable') roomRoof(bay, parts, h, 'gable', 0x655b52)
  else shortHip(bay, parts, h, 0x655b52)
  shortHip(flat, parts, { ...h, peak: h.peak - 0.24 }, 0x655b52)
  if (id === '0131462') block(w, parts, 0.71, 0.69, -5.93, 0.96, eave, h.peak + 0.48, paint)
  if (!near) return
  apron(w, h, id)
  for (const room of [flat, bay]) {
    const x = room.len / 2
    for (const y of [eave - 5.54, eave - 2.59]) {
      const wide = room === flat && id !== '0130845'
      windowPane(room, x, y, wide ? 2.29 : 1.77, wide ? 2.19 : 1.94, id === '0131462' && wide ? 3 : 2)
      if (id === '0131462' && wide) grid(room, x, y, 2.29, 2.19, 3, 6, ivory)
      if (id === '0130845' || id === '0137029')
        room.ledge(0x705e4d, x, y - 0.069, 2.12, 0.126, 0.47, 0.17)
    }
    if (id === '0137029' && room === bay)
      for (const u of [0.21, room.len - 0.21]) for (let i = 0; i < 13; i++)
        room.ledge(paint, u, eave - 0.22 - i * 0.46, 0.41, 0.435, 0.105, 0.063)
    if (room === flat && (id === '0137029' || id === '0131893')) {
      const y = eave - 5.79, color = id === '0137029' ? ivory : 0x878781
      flat.ledge(paint, x, y - 0.06, 2.49, 0.14, 0.69, 0.34)
      railing(flat, x, y, 2.39, 0.63, color)
      if (id === '0137029') for (const s of [-1, 1])
        b.rod(color, flat.pt(x - s * 1.14, y + 0.09, 0.64), flat.pt(x + s * 1.14, y + 0.75, 0.64), 0.083)
    }
  }
  if (id === '0131462') {
    const side = new Wall(b, ...p[1], ...p[2])
    for (const u of [4.63, 9.91]) {
      windowPane(side, u, eave - 7.91, 0.98, 1.01, 1)
      for (const y of [eave - 5.56, eave - 2.61]) shutters(side, u, y, 1.84, ivory)
    }
  }
}

function rooms(left: Wall, right: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const bay = h.project === 'left' ? left : right, flat = bay === left ? right : left
  const { paint, eave, peak, roof, trim = ivory } = h
  const tile = ['0140280', '0114819', '0071838', '0145986'].includes(id) ? 0x795449 : 0x544f49
  if (roof === 'hip') shortHip(bay, parts, h, tile)
  else roomRoof(bay, parts, h, roof === 'gable' ? 'gable' : 'flat', tile)
  if (roof === 'steps') {
    for (const r of [bay, flat]) for (const u of [0.29, r.len - 0.29])
      block(r, parts, u, 0.58, 0, 0.51, eave, peak + 0.19, paint)
  }
  if (roof === 'hip' || roof === 'gable' || id === '0145986' || id === '0120520')
    shortHip(flat, parts, { ...h, peak: peak - (roof === 'gable' ? 0.39 : 0.08) }, tile)
  else roomRoof(flat, parts, h, 'flat', tile, peak - (id === '0072810' ? 0.13 : 0.29))
  if (!near) return
  for (const room of [left, right]) {
    const x = room.len / 2, projected = room === bay
    const stonePair = id === '0140346' || id === '0088882'
    const clapboard = stonePair || ['0138102', '0120520', '0142888'].includes(id)
    if (clapboard)
      for (let y = eave - 2.98; y < (roof === 'flat' && projected ? peak : eave); y += 0.173)
        room.ledge(id === '0120520' ? 0x755441 : 0xaaa399, x, y, room.len, 0.019, 0.018, 0.011)
    if (stonePair) {
      shutters(room, x, eave - 2.44, 1.69, trim)
      continue
    }
    const broad = id === '0145986' && projected
    const span = broad ? 3.02 : projected ? 2.32 : 1.61
    const y = eave - (projected ? 2.57 : 2.42)
    const height = broad ? 1.48 : projected ? 1.99 : 1.72
    const bars = id === '0139736' || id === '0140482' || id === '0100249' || id === '0145986'
    windowPane(room, x, y, span, height, projected ? 3 : 2, 0, bars ? trim : ivory)
    if (projected || id === '0072810' || id === '0140588')
      room.ledge(bars ? trim : ivory, x, y + 0.51, span, 0.063, 0.054, 0.094)
    if (id === '0120520' || id === '0142888') grid(room, x, y, span, height, projected ? 6 : 4, 6, ivory)
    if (h.trim && !bars) grid(room, x, y, span, height, 1, 1, trim)
    if (id === '0139736' || id === '0145986' || id === '0100249') {
      const color = id === '0139736' ? iron : ivory
      grid(room, x, y + 0.07, span - 0.16, height - 0.14, projected ? 3 : 2, 1, color)
      if (broad) room.ledge(0xb2b1aa, x, y + height / 2, span * 0.44, height - 0.21, 0.025, 0.144)
    }
    if (id === '0140281' || id === '0115425') {
      for (let i = 1; i <= 7; i++)
        room.ledge(ivory, x, y + i * height / 8, span - 0.11, 0.044, 0.032, 0.068)
    }
    if (id === '0139736' && projected)
      for (let i = 1; i < 14; i++) room.ledge(0x343538, x + span * (i / 14 - 0.5), y + height / 2, 0.02, height, 0.034, 0.148)
    if (projected && (id === '0140482' || id === '0140588')) {
      for (const u of [0.2, room.len - 0.2]) for (let i = 0; i < 9; i++)
        room.ledge(trim, u, eave - 0.16 - i * 0.333, 0.39, 0.294, 0.132, 0.067)
      if (id === '0140482') {
        room.ledge(trim, x, eave + 0.012, room.len, 0.12, 0.21, 0.084)
        arch(room, x, eave + 0.23, 0.23, 0.04, 0.21, 0.146, trim, trim)
      }
    }
    if (id === '0072810' || (id === '0140281' && !projected) || id === '0145986')
      room.ledge(id === '0140281' ? 0xc3c4c4 : 0x655748, x, y - 0.052, span + 0.27, 0.1, 0.32, 0.14)
  }
}

// At Ulloa the low mesh returns along the edge of the drive. The
// pedestrian gate is closed in both views. Keep the drive itself open.
function fence(w: Wall, parts: Part[], near: boolean, gate: boolean) {
  const x = w.len / 2, y = w.b.at(...point(w, x, 0))
  const color = 0xd8d3c7
  parts.push(volume(w, x, 0, w.len, 0.082, y - 0.31, y + 0.99))
  for (const dy of [0.11, 0.94]) w.ledge(color, x, y + dy, w.len, 0.042, 0.046)
  for (const u of gate ? [0, 1.56, 2.88, w.len] : [0, x, w.len])
    w.ledge(color, u, y + 0.47, 0.071, 1.11, 0.075)
  if (!near) return
  for (const sign of [-1, 1]) for (let i = -0.8; i < w.len; i += 0.226) {
    const l = Math.max(0, i), r = Math.min(w.len, i + 0.8)
    const at = (u: number) => w.pt(u, y + 0.52 + sign * (u - i - 0.4), 0)
    w.b.rod(color, at(l), at(r), 0.013)
  }
}

export function ulloaEast(b: Batch, lot: Building, near: boolean) {
  const beachfront = ulloaGreat(b, lot, near)
  if (beachfront) return beachfront
  const { id, p } = lot, h = homes.get(id), parts: Part[] = []
  if (!h || h.count !== p.length || h.anchor !== p[0][0]) return
  if (h.span > 4) tall(b, lot, parts, h, near)
  else {
    const { wall, left, right } = rowHouse(b, lot, parts, h)
    rooms(left, right, parts, h, id, near)
    if (near) apron(wall, h, id)
    if (id === '0140588' || id === '0071838') {
      const corner = id === '0140588'
      const a = corner ? 3.32 : 0.14, reach = corner ? 4.93 : 5.13
      const divider = new Wall(b, ...point(wall, a, 0), ...point(wall, a, reach))
      fence(divider, parts, near, false)
      if (corner) {
        fence(panel(wall, a, 9.14, reach), parts, near, true)
        if (near) {
          const side = new Wall(b, ...p[1], ...p[2])
          for (const u of [2.48, 7.44]) windowPane(side, u, h.eave - 2.35, 1.18, 1.72, 1)
          for (let i = 0; i < 55; i++) side.ledge(i % 2 ? 0x806e5d : 0x8c7969, 0.12 + i * 0.216,
            b.at(...point(side, i * 0.216, 1.58)) + 0.86, 0.211, 1.94, 0.12, 1.58)
        }
        const side = new Wall(b, ...p[1], ...p[2])
        parts.push(volume(side, 5.94, 1.58, 11.88, 0.12, lot.base - 0.47, lot.base + 1.81))
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
