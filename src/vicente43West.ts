import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, point, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { balcony, streetShell } from './rowHouse'
import { driveway } from './forestView'
import { meshFence, pairedCap, pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0088623', { anchor: -8959.4, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x49484a,
    paint: 0x9fc6d9, roof: 'hip', eave: 24.82, peak: 25.97, door: 1.91, garage: 5.76, cut: 5.87, reach: 5.49,
    enamel: 0x89b4be, span: 2.65, width: 1.35, recess: 0.12 }],
  ['0139001', { anchor: -8972.73, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x292932,
    paint: 0xc1b897, roof: 'gable', eave: 24.93, peak: 26.24, door: 1.93, garage: 5.73, cut: 5.9, reach: 6.38,
    enamel: 0xf5f3e7, span: 2.6, width: 1.32, recess: 0.12 }],
  ['0098314', { anchor: -8979.56, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x262831,
    paint: 0xbac099, roof: 'gable', eave: 25.12, peak: 26.01, door: 1.98, garage: 5.69, cut: 7.1, reach: 7.02,
    enamel: 0xb5b592, span: 2.55, width: 1.32, recess: 0.15 }],
  ['0142011', { anchor: -8974.94, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x342e2a,
    paint: 0xf7f4e9, roof: 'gable', eave: 25.13, peak: 26.57, door: 1.93, garage: 5.7, cut: 5.91, reach: 7.42,
    enamel: 0xb09587, span: 2.53, width: 1.23, recess: 0.15 }],
  ['0138768', { anchor: -8975.84, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf5eee6,
    paint: 0xc6b4a5, roof: 'flat', eave: 25.17, peak: 25.66, door: 1.88, garage: 5.76, cut: 5.47, reach: 7.41,
    enamel: 0x8b7971, span: 2.53, width: 1.41, recess: 0.14 }],
  ['0133935', { gambrel: true, anchor: -8976.8, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x363331,
    paint: 0xdad8b9, roof: 'gable', eave: 25.08, peak: 26.62, door: 1.94, garage: 5.93, cut: 6.14, reach: 7.18,
    enamel: 0xe3decf, span: 2.62, width: 1.39, recess: 0.84 }],
  ['0134503', { anchor: -8977.56, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x353535,
    paint: 0xb8aa93, roof: 'flat', eave: 25.22, peak: 26.06, door: 1.84, garage: 5.79, cut: 6.52, reach: 7.09,
    enamel: 0x2a292f, span: 2.67, width: 1.33, recess: 0.92 }],
  ['0102794', { anchor: -8978.21, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xfffefb,
    paint: 0xa19e94, roof: 'hip', eave: 25.4, peak: 26.57, door: 1.99, garage: 5.71, cut: 6.21, reach: 7.32,
    enamel: 0xa4a095, span: 2.54, width: 1.35, recess: 0.15 }],
  ['0137638', { anchor: -8978.94, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeef2f3,
    paint: 0xc8cfd1, roof: 'flat', eave: 25.46, peak: 26.16, door: 1.92, garage: 5.78, cut: 6.17, reach: 7.43,
    enamel: 0xecebea, span: 2.53, width: 1.33, recess: 0.7 }],
  ['0137078', { anchor: -8979.81, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x38343c,
    paint: 0xc48198, roof: 'hip', eave: 25.48, peak: 26.78, door: 1.88, garage: 5.93, cut: 5.92, reach: 7.4,
    enamel: 0xeae7df, span: 2.53, width: 1.56, recess: 0.16 }],
  ['0049750', { anchor: -8980.52, count: 10, edge: 8, outline: 'plain', project: 'left', trim: 0x3a3839,
    paint: 0xe8dcd4, roof: 'hip', eave: 25.68, peak: 26.63, door: 1.94, garage: 5.66, cut: 6.41, reach: 7.3,
    enamel: 0xe5d2c5, span: 2.54, width: 1.4, recess: 0.12 }],
  ['0142680', { anchor: -8981.25, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xb15640,
    paint: 0xf4e9d7, roof: 'gable', eave: 25.8, peak: 27.2, door: 1.91, garage: 5.67, cut: 6.08, reach: 7.6,
    enamel: 0xb15640, span: 2.54, width: 1.86, recess: 0.14 }],
  ['0139100', { anchor: -8982.09, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x373329,
    paint: 0x88896e, roof: 'gable', eave: 25.87, peak: 27.36, door: 1.88, garage: 5.67, cut: 6.07, reach: 7.4,
    enamel: 0x85755a, span: 2.48, width: 1.26, recess: 0.15 }],
  ['0070279', { anchor: -8982.94, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x272f2e,
    paint: 0xefd2b2, roof: 'hip', eave: 25.92, peak: 26.85, door: 1.88, garage: 5.93, cut: 5.93, reach: 7.44,
    enamel: 0x214444, span: 2.61, width: 1.46, recess: 0.17 }],
  ['0144362', { anchor: -8983.65, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x604235,
    paint: 0xebe9db, roof: 'gable', eave: 26.05, peak: 27.66, door: 1.91, garage: 5.55, cut: 5.28, reach: 7.41,
    enamel: 0x693e2e, span: 2.51, width: 1.37, recess: 0.13 }],
  ['0138401', { anchor: -8984.37, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x647689,
    paint: 0xe9e7db, roof: 'flat', eave: 26.18, peak: 26.98, door: 1.92, garage: 5.99, cut: 5.53, reach: 7.38,
    enamel: 0x426076, span: 2.54, width: 1.36, recess: 0.14 }],
  ['0136355', { anchor: -8985.27, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x373536,
    paint: 0xb2afa0, roof: 'hip', eave: 26.24, peak: 27.18, door: 1.84, garage: 5.95, cut: 5.8, reach: 7.32,
    enamel: 0xc9c4b5, span: 2.55, width: 1.23, recess: 0.14 }],
  ['0138251', { anchor: -8986.08, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x302a2b,
    paint: 0x856e61, roof: 'hip', eave: 26.26, peak: 27.34, door: 1.93, garage: 5.89, cut: 6.31, reach: 7.39,
    enamel: 0x302c2a, span: 2.59, width: 1.3, recess: 0.15 }],
  ['0143140', { gambrel: true, anchor: -8986.71, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf9f7ed,
    paint: 0xccb18f, roof: 'gable', eave: 26.34, peak: 27.7, door: 1.9, garage: 5.73, cut: 6.0, reach: 7.29,
    enamel: 0xf6f5eb, span: 2.51, width: 1.21, recess: 0.14 }],
  ['0134875', { anchor: -8987.57, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x96264c,
    paint: 0xf4f1ee, roof: 'flat', eave: 26.37, peak: 27.38, door: 1.91, garage: 5.9, cut: 5.92, reach: 7.25,
    enamel: 0x8c2347, span: 2.51, width: 1.46, recess: 0.17 }],
])

const blue = '0088623', clipped = '0139001', olive = '0098314', white = '0142011', rail = '0138768'
const cream = '0133935', tile = '0134503', gray = '0102794', mist = '0137638', pink = '0137078'
const pearl = '0049750', coral = '0142680', green = '0139100', teal = '0070279', timber = '0144362'
const steel = '0138401', topiary = '0136355', coffee = '0138251', tan = '0143140', wine = '0134875'
const apartments = '0007850'
export const vicente43WestSite = (id: string) => id === apartments || homes.has(id)

// Steep, shingled front slopes with short hipped ends. Each spans the full
// window group and has a level ridge behind it, unlike a shallow pyramid.
function shingled(b: Batch, lot: Building, parts: Part[], h: PairHouse, color: number) {
  const { paint, eave, peak, door, width, recess } = h
  const w = streetShell(b, lot, parts, h), half = w.len / 2
  block(w, parts, door, width + 0.12, 0.02, (recess ?? 0) + 0.06, eave - 2.93, eave, paint)
  const l = projection(w, parts, half / 2, half, eave - 2.91, eave, paint)
  const r = panel(w, half, w.len, 0)
  for (const room of [l, r]) {
    const high = room === l ? peak : peak - 0.24
    const left = room === l ? 0.53 : 0, right = room.len - (room === l ? 0.48 : 0)
    const a = room.pt(0, eave, 0.13), d = room.pt(room.len, eave, 0.13)
    const c = room.pt(left, high, -1.16), e = room.pt(right, high, -1.16)
    b.quad('flat', color, a, d, e, c)
    b.triangle('flat', room === l ? color : paint, a, c, room.pt(0, eave, -1.16))
    b.triangle('flat', room === l ? color : paint, d, room.pt(room.len, eave, -1.16), e)
    block(room, parts, (left + right) / 2, right - left, -1.16, 3.47, eave, high, color)
    parts.push(volume(room, room.len / 2, -0.52, room.len, 1.29, eave, high))
    if (room === l) for (const x of [0.43, room.len - 0.43])
      room.ledge(paint, x, eave - 3.01, 0.43, 0.23, 0.48, -0.28)
    for (let j = 0; j < 6; j++) {
      const t = j / 6
      b.rod(0x3c3735, room.pt(t * left, eave + t * (high - eave), 0.14 - 1.29 * t),
        room.pt(room.len - (room.len - right) * t, eave + t * (high - eave), 0.14 - 1.29 * t), 0.018)
    }
  }
  return { w, l, r }
}

function house(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { paint, trim, garage, eave, peak, door, reach } = h
  const roof = id === blue || id === clipped ? 0x694439 : id === tan ? 0x967051 : id === teal ? 0x35443e : 0x5b5956
  const { w, l, r } = [blue, pink, pearl, teal, topiary].includes(id) ? shingled(b, lot, parts, h, roof)
    : h.roof === 'hip' ? pairedCap(b, lot, parts, h, roof, true)
    : pairedRooms(b, lot, parts, h, roof, paint, id === white || id === timber ? 'hip' : 'slope')
  const a = w.len / 4, y = eave - 2.38
  if (id === wine) {
    meshFence(panel(w, 0, w.len, reach), parts, near, ivory)
    for (const x of [0.08, w.len - 0.08]) yardFence(w, parts, x, reach, near, ivory)
    block(w, parts, door, 2.54, 2.41, 2.46, eave - 3.29, eave - 3.14, ivory)
    for (const u of [door - 1.11, door + 1.11])
      block(w, parts, u, 0.1, 2.35, 0.1, lot.base - 0.44, eave - 3.24, ivory)
  }
  if (id === tile || id === olive) {
    for (const x of [0.33, l.len - 0.33])
      block(l, parts, x, 0.66, 0.08, 0.86, eave - 2.91, peak + 0.41, paint)
  }
  if (!near) return
  const left = id === wine ? 1.99 : id === gray || id === steel ? 2.59 : 2.39
  const right = id === tile ? 1.94 : 1.86
  const lx = id === wine ? 1.18 : a
  windowPane(l, lx, y, left, id === steel ? 1.58 : 1.9, id === tan || id === gray || id === steel ? 3 : 2, 0.08, trim)
  windowPane(r, a, y + 0.09, right, id === steel ? 1.51 : 1.76, id === tan || id === steel ? 3 : 2, 0.073, trim)
  if ([blue, clipped, white, cream, gray, pearl, coral, teal, topiary].includes(id))
    l.ledge(trim, lx, y + 0.42, left, 0.077, 0.084, 0.156)
  if (id === gray || id === tile) r.ledge(trim, a, y + 0.52, right, 0.088, 0.084, 0.156)
  if (id === blue) {
    for (let j = 0; j < 10; j++) {
      const lift = eave - 2.8 + j * 0.289
      for (const room of [l, r]) room.ledge(0x84b0c3, a, lift, room.len, 0.039, 0.038, 0.026)
      w.ledge(ivory, 2 * a, lift - 2.96, w.len, 0.274, 0.044, 0.027)
    }
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    for (let j = 0; j < 18; j++) side.ledge(ivory, side.len / 2, eave - 0.21 - j * 0.31, side.len, 0.299, 0.047, 0.035)
  }
  if ([clipped, white, green, coral, tan, cream].includes(id)) {
    const tint = id === coral ? trim : iron
    l.ledge(tint, a, eave + 0.47, 0.37, 0.48, 0.069, 0.04)
    for (let j = 0; j < 4; j++) l.ledge(paint, a, eave + 0.28 + j * 0.096, 0.36, 0.042, 0.064, 0.1)
  }
  if (id === olive || id === rail) balcony(r, 2.62, y - 0.11, id === olive ? ivory : 0x775d4d, false)
  if ([tile, coral, timber, clipped, green, teal, topiary].includes(id)) {
    const white = id === tile || id === coral || id === timber || id === green
    for (const room of [l, r]) {
      const span = room === l ? left : right
      const rail = white ? ivory : 0x86929b
      room.ledge(rail, a, y + 0.49, span - 0.14, 0.052, 0.06, 0.171)
      if (white) for (let j = -2; j <= 2; j++)
        room.ledge(rail, a + span * j / 6, y + 0.94, 0.042, 1.68, 0.056, 0.171)
    }
  }
  if (id === tile) {
    for (let k = 0; k < 13; k++) {
      const u = 0.64 + (k + 0.5) * (l.len - 1.28) / 13
      b.rod(k % 3 ? 0xb65839 : 0xce7148, l.pt(u, peak + 0.067, 0.04), l.pt(u, peak - 0.36, 0.38), 0.118)
    }
    for (const u of [0.69, a, r.len - 0.69]) r.ledge(iron, u, peak - 0.48, 0.17, 0.23, 0.29, 0.14)
  }
  if (id === wine) {
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    for (const room of [side, l, r]) {
      const top = room === r ? peak - 0.28 : peak
      for (const offset of [0, 0.24, 0.43, 0.62])
        room.ledge(trim, room.len / 2, top - offset, room.len, 0.095, 0.17, 0.084)
      room.ledge(trim, room.len / 2, eave - 2.84, room.len, 0.12, 0.18, 0.09)
    }
    windowPane(side, side.len - 1.3, y, 1.97, 1.89, 2, 0.086, trim)
    windowPane(side, 1.33, y, 1.29, 1.89, 2, 0.086, trim)
    windowPane(side, side.len - 4.21, y - 3.02, 0.92, 1.6, 2, 0.086, trim)
  }
  if (id === pink) {
    for (const x of [0.19, l.len - 0.19]) for (let j = 0; j < 3; j++)
      l.ledge(ivory, x, y + 0.12 + j * 0.84, 0.37, 0.41, 0.08, 0.05)
    for (const s of [-1, 1]) b.rod(ivory, w.pt(door + s * 0.47, eave - 3.12, 0.067),
      w.pt(door + s * 0.76, eave - 2.87, 0.067), 0.14)
  }
  if (id === teal) for (const face of [l, r])
    face.ledge(h.enamel, a, eave - 2.82, face.len, 0.18, 0.18, 0.085)
  if (id === coffee) l.ledge(trim, a, eave - 0.06, l.len, 0.19, 0.18, 0.08)
  if ([green, coral, pink, tan, wine, tile].includes(id)) {
    r.ledge(trim, a, y - 0.17, right + 0.47, 0.11, 0.29, 0.14)
    for (const u of [a - 0.82, a, a + 0.82]) r.ledge(trim, u, y - 0.31, 0.12, 0.24, 0.28, 0.14)
  }
  const lights = [tan, gray, topiary].includes(id) ? 5 : [blue, olive, clipped, pearl].includes(id) ? 3
    : id === pink ? 2 : id === teal ? 1 : 0
  const infill = id === blue || id === white || id === wine || id === coral || id === teal || id === steel ? ivory
    : id === clipped || id === green ? 0xb6b193 : id === timber ? 0x866043 : h.enamel
  const floor = pairDrive(w, id === coral || id === steel || id === wine ? { ...h, enamel: ivory } : h, infill, lights, id === timber ? 0xb27360 : 0xb9b09e)
  if (id === coral || id === steel || id === wine) {
    w.ledge(h.enamel, garage, floor + 2.34, h.span + 0.24, 0.11, 0.15, 0.075)
    for (const s of [-1, 1]) w.ledge(h.enamel, garage + s * (h.span / 2 + 0.08), floor + 1.1, 0.12, 2.51, 0.15, 0.075)
  }
  if (id === tile) for (const s of [-1, 1]) {
    const at = garage + s * 0.63
    for (const k of [-1, 1]) for (const j of [-1, 1])
      b.rod(0x414043, w.pt(at + k * 0.32, floor + 1.35, 0.16), w.pt(at, floor + 1.35 + j * 0.26, 0.16), 0.034)
  }
  if (id === tile || id === cream || id === mist) {
    const back = panel(w, 0, w.len, -(h.recess ?? 0))
    const y = b.at(...point(back, door, 0))
    arch(back, door, y, h.width / 2, id === tile ? 1.67 : 2.02, id === tile ? 0.69 : 0.36, 0.04, paint, 0x312924)
    driveway(back, door, door, reach + (h.recess ?? 0), 0xb7ab98, h.width)
  } else {
    const style = [rail, gray, timber, tan].includes(id) ? 'cross'
      : [coral, pearl, steel, mist, topiary, wine].includes(id) ? 'bars' : 'round'
    pairEntry(w, h, style)
  }
  if (id === clipped || id === pink || id === tile) for (const u of [0.52, 3.32]) {
    w.ledge(0x914f42, u, floor + 0.11, 0.97, 0.22, 0.47, 0.29)
    shrub(w, u, 0.53, id === clipped ? 0.89 : 0.48)
  }
  if (id === rail || id === olive || id === wine || id === topiary || id === steel || id === white || id === mist) {
    const tall = id === rail || id === olive
    const v = id === rail ? 3.94 : id === steel ? 5.68 : id === wine ? 2.93 : 0.82
    shrub(w, 0.77, v, tall ? 2.51 : 0.98)
    if (tall) {
      b.post(0x574538, ...w.pt(0.88, floor, v), 3.45, 0.16)
      for (let j = 0; j < 3; j++) b.solid('crown', j === 0 ? 0x303f29 : 0x38492c,
        ...w.pt(0.78 + j * 0.55, floor + 3.12 + (id === rail ? 0.52 : 0), v), 1.87, 2.51 - j * 0.33, 1.84)
    }
    if (id === wine || id === mist || id === olive) shrub(w, 3.24, v, id === olive ? 2.26 : 1.03)
  }
}

// Three single garages, a wider gated opening and a double garage on
// 43rd, with two double doors and a closed arch around the corner.
function corner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const [a, c, d, e] = lot.p, front = new Wall(b, ...c, ...d), side = new Wall(b, ...d, ...e)
  const brick = 0x8e5346, olive = 0x8f9178, stucco = 0xe1dacc
  const belt = 21.54, top = 27.91
  shell(b, parts, [a, c, d, e], 17.41, belt, brick)
  shell(b, parts, [a, c, d, e], belt, top, stucco)
  for (const face of [front, side]) {
    face.ledge(stucco, face.len / 2, top, face.len + 0.3, 0.23, 0.45, 0.17)
    for (const s of [-1, 1]) {
      const width = face === front ? 4.21 : 4.09
      const x = s === -1 ? width / 2 : face.len - width / 2
      const bay = projection(face, parts, x, width, belt, top - 0.12, olive)
      if (!near) continue
      for (let i = 0; i < 30; i++) bay.ledge(0x787b66, width / 2, belt + i * 0.203, width, 0.026, 0.041, 0.027)
      for (const y of [22.34, 25.22]) windowPane(bay, width / 2, y, 2.54, 1.96, 3, 0.09)
    }
    const width = face === front ? 3.53 : 4.13
    const xs = face === front ? [7.18, 16.62] : [side.len / 2]
    for (const x of xs) {
      const bay = projection(face, parts, x, width, belt, top - 0.12, olive)
      if (near) for (const y of [22.34, 25.22]) windowPane(bay, width / 2, y, 1.81, 1.96, 2, 0.088)
    }
    if (!near) continue
    for (let j = 0; j < 21; j++) face.ledge(0xad8070, face.len / 2, belt - 0.11 - j * 0.161, face.len, 0.023, 0.029, 0.02)
  }
  if (!near) return
  for (const y of [22.34, 25.22]) {
    for (const u of [10.47, 13.4]) windowPane(front, u, y - 0.28, 1.56, 2.21, 2, 0.067)
    for (const u of [5.87, 13.26]) windowPane(side, u, y, 1.71, 1.91, 2, 0.06)
    const deck = y - 0.62
    front.ledge(iron, 11.92, deck, 6.21, 0.088, 1.08, 0.52)
    front.ledge(iron, 11.92, deck + 0.96, 6.21, 0.057, 0.05, 1.04)
    for (let i = 0; i < 33; i++) front.ledge(iron, 8.86 + i * 0.191, deck + 0.48, 0.027, 0.96, 0.042, 1.04)
  }
  const step = (j: number, dx: number) => front.pt(12.91 - j * 0.171 + dx, 21.72 + j * 0.288, 1.19)
  for (const dx of [-0.32, 0.32]) b.rod(iron, step(0, dx), step(10, dx), 0.039)
  for (let j = 1; j < 10; j++) b.rod(iron, step(j, -0.32), step(j, 0.32), 0.03)
  const opening = (w: Wall, x: number, span: number, barred = false) => {
    const y = b.at(...point(w, x, 0))
    arch(w, x, y - 0.08, span / 2, 2.41, 0.39, 0.084, brick, barred ? 0x26242a : ivory)
    if (barred) {
      for (let j = -12; j <= 12; j++) w.ledge(iron, x + j * 0.16, y + 1.12, 0.046, 2.41, 0.038, 0.16)
    } else {
      for (let j = 0; j <= 5; j++) w.ledge(0x998f81, x, y + j * 0.463, span, 0.09, 0.053, 0.16)
      const n = span < 3 ? 2 : 4
      for (let j = 1; j < n; j++) w.ledge(0x998f81, x + (j / n - 0.5) * span, y + 1.13, 0.07, 2.31, 0.062, 0.16)
    }
    driveway(w, x, x, w === front ? 3.82 : 3.43, 0xb8ad9d, span + 0.21)
  }
  for (const x of [2.08, 5.16, 8.24]) opening(front, x, 2.34)
  opening(front, 12.31, 4.38, true)
  opening(front, 19.85, 5.44)
  for (const x of [9.47, 15.76]) opening(side, x, 5.36)
  arch(side, 3.18, 18.02, 2.57, 2.61, 0.38, 0.076, brick, stucco)
}

export function vicente43West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, parts: Part[] = []
  if (id === apartments) {
    if (p.length !== 4 || p[0][0] !== -8975.59) return
    corner(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    house(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
