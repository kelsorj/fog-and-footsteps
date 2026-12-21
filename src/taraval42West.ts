import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { turningSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { driveway } from './forestView'
import { pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0141985', { anchor: -8822.81, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf5f1e6,
    paint: 0x7992b6, roof: 'hip', eave: 35.76, peak: 36.54, door: 2.22, garage: 5.84, cut: 5.98, reach: 5.11,
    enamel: 0xbcc9d2, span: 2.39, width: 1.81, recess: .44 }],
  ['0143641', { anchor: -8824.67, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x545151,
    paint: 0xb9dcca, roof: 'flat', eave: 35.75, peak: 36.43, door: 5.57, garage: 1.77, cut: 2.89, reach: 6.14,
    enamel: 0xc7ac6b, span: 2.68, width: 1.94, recess: .58 }],
  ['0150805', { anchor: -8826.3, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0xeae8e1,
    paint: 0xeeeae4, roof: 'gable', eave: 36.2, peak: 38.07, door: 5.02, garage: 1.58, cut: 2.35, reach: 6.96,
    enamel: 0xedebe4, span: 2.53, width: 1.66, recess: .42 }],
  ['0144313', { anchor: -8837.22, count: 6, edge: 2, end: 5, outline: 'plain', project: 'right', trim: 0xe9ebed,
    paint: 0xe5e2de, roof: 'flat', eave: 36.28, peak: 36.94, door: 5.61, garage: 1.74, cut: 3.15, reach: 7.06,
    enamel: 0xf2f1eb, span: 2.65, width: 1.73, recess: .28 }],
  ['0057449', { anchor: -8827.78, count: 12, edge: 0, outline: 'plain', project: 'right', trim: 0xf5f2ed,
    paint: 0x8793a5, roof: 'gable', eave: 36.59, peak: 37.57, door: 5.53, garage: 1.76, cut: 2.32, reach: 7.01,
    enamel: 0xf0efee, span: 2.59, width: 1.86, recess: .42 }],
  ['0143949', { anchor: -8828.87, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf5f3ea,
    paint: 0xd8c3b8, roof: 'flat', eave: 36.51, peak: 37.24, door: 5.72, garage: 1.79, cut: 2.45, reach: 7.2,
    enamel: 0xc3a694, span: 2.55, width: 1.66, recess: .25 }],
  ['0142314', { anchor: -8840.2, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf3f4f3,
    paint: 0xd6cfc0, roof: 'hip', eave: 36.78, peak: 38.06, door: 5.58, garage: 1.85, cut: 2.51, reach: 7.09,
    enamel: 0xede9df, span: 2.5, width: 1.58, recess: .33 }],
  ['0143204', { anchor: -8841.5, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6f4ed,
    paint: 0xd7d5e9, roof: 'hip', eave: 36.71, peak: 37.63, door: 5.17, garage: 1.6, cut: 1.46, reach: 7.54,
    enamel: 0xf9f8f3, span: 2.59, width: 1.22, recess: .24 }],
  ['0143168', { anchor: -8831.05, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x4a352b,
    paint: 0xc2ad98, roof: 'gable', eave: 36.93, peak: 38.21, door: 1.94, garage: 5.36, cut: 5.56, reach: 7.11,
    enamel: 0x5f392e, span: 2.55, width: 1.36, recess: .36 }],
  ['0129884', { anchor: -8831.69, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0xfbf9ef,
    paint: 0xe7dfbd, roof: 'hip', eave: 36.88, peak: 38.04, door: 1.87, garage: 5.37, cut: 6.33, reach: 7.13,
    enamel: 0xf9f5ec, span: 2.52, width: 1.64, recess: .31 }],
  ['0153871', { anchor: -8832.59, count: 4, edge: 0, outline: 'plain', trim: 0x42444b,
    paint: 0xf1eee4, roof: 'flat', eave: 37.08, peak: 38.16, door: 5.67, garage: 1.91, cut: 2.66, reach: 7.09,
    enamel: 0xeae9e1, span: 2.44, width: 1.54, recess: .28 }],
  ['0089846', { anchor: -8843.65, count: 10, edge: 8, outline: 'plain', project: 'right', trim: 0xf8f6ef,
    paint: 0xa6bde3, roof: 'hip', eave: 37.34, peak: 38.65, door: 5.38, garage: 1.67, cut: 3.25, reach: 6.99,
    enamel: 0xf4f1ec, span: 2.53, width: 1.73, recess: .4 }],
  ['0134604', { anchor: -8834.32, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0xfffaf1,
    paint: 0xafb6bb, roof: 'gable', eave: 37.53, peak: 38.86, door: 5.71, garage: 1.91, cut: 3.33, reach: 7.02,
    enamel: 0xeeecea, span: 2.65, width: 1.42, recess: .73 }],
  ['0137738', { anchor: -8835.0, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xf5f4ee,
    paint: 0xccc4af, roof: 'slope', eave: 37.86, peak: 39.14, door: 5.37, garage: 1.68, cut: 2.91, reach: 7.14,
    enamel: 0xf1eee2, span: 2.47, width: 1.54, recess: .38 }],
  ['0143541', { anchor: -8835.91, count: 10, edge: 0, outline: 'plain', project: 'right', trim: 0xf6f3ea,
    paint: 0xd8bfba, roof: 'gable', eave: 37.99, peak: 39.27, door: 4.93, garage: 1.57, cut: 3.13, reach: 7.3,
    enamel: 0xd0c5bb, span: 2.52, width: 1.54, recess: .55 }],
  ['0094184', { anchor: -8836.35, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf1eee6,
    paint: 0xafa592, roof: 'hip', eave: 38.04, peak: 39.22, door: 1.87, garage: 5.87, cut: 6.11, reach: 7.16,
    enamel: 0xf3f0e5, span: 2.56, width: 1.51, recess: .38 }],
  ['0152431', { anchor: -8837.89, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0x3f4244,
    paint: 0xeed5c4, roof: 'flat', eave: 38.13, peak: 39.18, door: 4.02, garage: 6.04, cut: 6.85, reach: 6.56,
    enamel: 0xe5d6c8, span: 2.49, width: 1.34, recess: 0 }],
  ['0152686', { anchor: -8837.27, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xfbfaf4,
    paint: 0xd4dfeb, roof: 'flat', eave: 38.27, peak: 38.89, door: 4.05, garage: 1.84, cut: 1.33, reach: 6.69,
    enamel: 0x8c9db0, span: 2.48, width: 1.34, recess: 0 }],
  ['0155047', { anchor: -8839.54, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0x353c38,
    paint: 0xefe6cc, roof: 'flat', eave: 38.36, peak: 39.14, door: 3.65, garage: 5.72, cut: 6.34, reach: 6.31,
    enamel: 0x88a081, span: 2.44, width: 1.34, recess: 0 }],
  ['0149203', { anchor: -8848.47, count: 6, edge: 2, end: 5, outline: 'plain', project: 'left', trim: 0xf1ece2,
    paint: 0xbec5b7, roof: 'hip', eave: 38.39, peak: 39.54, door: 4.15, garage: 2.11, cut: 2.11, reach: 6.26,
    enamel: 0xf6f5e7, span: 2.54, width: 1.34, recess: 0 }],
])

const blue = '0141985', mint = '0143641', white = '0150805', pearl = '0144313', slate = '0057449'
const pink = '0143949', stone = '0142314', lilac = '0143204', tan = '0143168', cream = '0129884'
const chalk = '0153871', sky = '0089846', gray = '0134604', sage = '0137738', rose = '0143541', wood = '0094184'
const peach = '0152431', ice = '0152686', lemon = '0155047', ulloa = '0149203'
const stairs = new Map([[peach, 35.21], [ice, 35.43], [lemon, 35.52], [ulloa, 35.37]])
const corner = '0028580', eastWing = '0030979', westWing = '0030400'
const apartments = new Map([[corner, [-8830.22, 8]], [eastWing, [-8828.18, 12]], [westWing, [-8842.6, 12]]])

export const taraval42WestSite = (id: string) => homes.has(id) || apartments.has(id)

function upper(w: Wall, parts: Part[], x: number, width: number, out: number, depth: number,
  y: number, color: number, access?: Access) {
  block(w, parts, x, width, out, depth, y - 0.18, y, color)
  if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.1, out - depth / 2), width, 0.2, depth, w.yaw))
}

// The gray Taraval end wall has four paired windows. The gallery, red
// apartment doors and stair run along 42nd, over the parking apron.
function cornerGallery(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot, color = 0xcac6b4, rail = 0xb5b3a3, y = 32.49, roof = 35.77
  const w = new Wall(b, ...p[1], ...p[6])
  const side = new Wall(b, ...p[6], ...p[7])
  shell(b, parts, [p[0], p[1], p[6], p[7]], lot.base - 1, roof, color)
  block(w, parts, w.len / 2, w.len + 0.41, 0.41, 9.21, roof, 35.99, color, 0x716a67)
  upper(w, parts, 7.67, 12.94, 2.14, 2.16, y, rail, access)
  upper(w, parts, 15.72, 3.16, 0.96, 0.98, y, rail, access)
  block(w, parts, 9.26, 16.78, 2.22, 2.23, roof - 0.18, roof + 0.05, rail, 0x736e68)
  for (const x of [1.28, 4.72, 7.72, 11.44, 14.02, 17.22]) {
    const base = b.at(...point(w, x, 2.04))
    block(w, parts, x, 0.114, 2.12, 0.12, base - 0.3, roof, rail)
  }
  const at = new Wall(b, ...point(w, 14.14, 2.13), ...point(w, 14.14, 0.96))
  portalSteps(at, y, 4.71, near, access, [0, at.len], 0x787367, undefined, true)
  if (!near) return
  for (const floor of [29.21, y]) {
    for (const x of [2.51, 5.97, 9.74, 12.85])
      windowPane(w, x, floor + 0.71, 2.18, 1.54, 2, 0.059, ivory)
    for (const x of [7.84, 15.39]) {
      const base = floor === y ? y : b.at(...point(w, x, 0))
      w.face('flat', ivory, x - 0.57, base, 1.14, 2.42, 0.059)
      w.face('flat', 0x8b282d, x - 0.49, base + 0.046, 0.98, 2.29, 0.072)
    }
    for (const x of [2.02, 6.19]) windowPane(side, x, floor + 0.78, 2.19, 1.48, 3, 0.055, 0xeee7d9)
  }
  for (const [x, length, v] of [[7.67, 12.94, 2.1], [15.72, 3.16, 0.93]]) {
    for (const h of [0.11, 0.96]) w.ledge(rail, x, y + h, length, 0.079, 0.078, v)
    const n = Math.floor(length / 0.185)
    for (let i = 1; i < n; i++) w.ledge(rail, x - length / 2 + length * i / n, y + 0.54, 0.028, 0.87, 0.03, v)
  }
}

// The two pink wings share a covered pedestrian passage. Each stair
// climbs away from Taraval, leaving a clear route down the middle.
function courtyard(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const east = lot.id === eastWing, { p } = lot
  const w = new Wall(b, ...p[0], ...p[1])
  const paint = 0xd6a698, top = east ? 34.73 : 34.41, y = 31.74
  const end = east ? w.len : 0, direction = east ? 1 : -1
  const core = east ? [...p.slice(0, 3), ...p.slice(5)] : [...p.slice(0, 9), p[11]]
  shell(b, parts, core, lot.base - 1.11, top, paint)
  roomRoof(w, parts, { eave: top, peak: top + 0.62, paint, edge: 0, outline: 'plain', door: 0 }, 'gable', 0x796661, top + 0.62, 19.26)
  const center = end + direction * 1.03
  upper(w, parts, center, 2.06, -5.24, 9.08, y, paint, access)
  const at = panel(w, center - 0.8, center + 0.8, -5.24)
  portalSteps(at, y, 4.63, near, access, [0, at.len], 0x7b5e50, undefined, true)
  if (east) {
    block(w, parts, w.len + 3.12, 6.26, -0.3, 1.05, y - 0.26, top - 0.59, paint, 0x845f53)
    for (const x of [w.len + 0.25, w.len + 5.96])
      block(w, parts, x, 0.5, -0.3, 0.91, 27.26, y - 0.26, paint)
  }
  if (!near) return
  if (east) for (let j = 0; j < 25; j++)
    w.ledge(0xba8271, w.len + 0.12 + j * 0.25, (y + top - 0.85) / 2, 0.019, top - y - 0.33, 0.042, -0.286)
  for (let j = 1; j < 38; j++) w.ledge(0xc49488, w.len * j / 38, top - 3.26, 0.027, 6.38, 0.046, 0.025)
  for (const level of [lot.base, y]) for (const x of [2.01, w.len - 2.01])
    windowPane(w, x, level + 0.86, 2.03, 1.48, 3, 0.073, 0x775950)
  for (let j = 0; j < 4; j++) w.ledge(0x684941, w.len / 2, top - 0.15 - 0.083 * j, 0.34, 0.042, 0.08, 0.066)
  const side = new Wall(b, ...point(w, end, east ? 0 : -19), ...point(w, end, east ? -19 : 0))
  for (const x of [6.83, 12.4]) for (const level of [lot.base, y])
    side.face('flat', 0x843e3b, x - 0.51, level, 1.02, 2.28, 0.07)
}

function endStairs(w: Wall, parts: Part[], lot: Building, h: PairHouse, floor: number, near: boolean, access?: Access) {
  const { id } = lot, { paint, trim, eave, door } = h
  const right = id === ice || id === ulloa
  turningSteps(w, h, parts, floor, right, 0x973e35, near, access)
  const split = door + (right ? 0.61 : -0.61)
  const room = projection(w, parts, right ? split / 2 : (w.len + split) / 2,
    right ? split : w.len - split, floor, eave, paint)
  const other = right ? panel(w, split, w.len, 0) : panel(w, 0, split, 0)
  const tile = 0x625f58
  roomRoof(room, parts, h, h.roof, tile, h.peak, 4.91)
  roomRoof(other, parts, h, id === ulloa ? 'slope' : 'flat', tile, eave + (id === ulloa ? 0.81 : 0.22), 4.11)
  if (id === peach || id === lemon) block(w, parts, door, 1.37, 1.41, 1.42, eave - 0.21, h.peak, paint)
  if (id === ice) {
    const base = w.b.at(...point(w, 4.54, 2.26))
    block(w, parts, 4.51, 3.14, 2.45, 0.62, base - 0.38, base + 0.32, 0x90564a)
  }
  if (!near) return
  w.face('flat', id === lemon ? 0x334b73 : ivory, door - 0.49, floor, 0.98, 2.24, 0.631)
  windowPane(w, door, floor + 0.83, 0.82, 1.18, 1, 0.649, id === lemon ? 0x263857 : ivory)
  w.b.rod(id === lemon ? h.enamel : ivory, w.pt(door, floor + 1, 1.91), w.pt(right ? w.len - 1.44 : 1.44, floor - 0.12, 1.91), 0.058)
  const x = right ? 1.76 : room.len - 1.69
  windowPane(room, x, floor + 0.74, id === ulloa ? 1.67 : 2.43, 1.69, id === ice ? 3 : 2, 0.068, trim)
  windowPane(other, other.len / 2, floor + 0.63, 1.67, 1.54, id === ulloa ? 3 : 2, 0.071, trim)
  if (id === ice) shrub(w, 4.62, 2.47, 3.11)
  if (id === lemon) {
    for (const y of [eave + 0.07, h.peak - 0.15]) room.ledge(h.enamel, room.len / 2, y, room.len, 0.09, 0.091, 0.031)
    room.ledge(h.enamel, 0.03, floor + 2.13, 0.12, 0.11, 1.91, 0.26)
  }
  if (id === ulloa) {
    const base = w.b.at(...point(w, 2.06, 0))
    w.face('flat', ivory, 1.56, base, 1.03, 2.29, 0.079)
    for (const u of [1.06, 3.12, 7.25]) windowPane(w, u, base + 0.89, 0.76, 1.37, 2, 0.09, ivory)
    for (const u of [1.82, 2.32]) for (let j = 0; j < 3; j++) windowPane(w, u, base + 0.34 + j * 0.65, 0.46, 0.54, 1, 0.1, ivory)
    driveway(w, 2.07, 2.07, h.reach, 0xc4baab, 1.35)
    shrub(w, 4.69, 2.1, 2.49)
    const flank = new Wall(w.b, ...lot.p[1], ...lot.p[2])
    for (const u of [2.31, 7.71]) windowPane(flank, u, floor + 0.77, 1.46, 1.41, 2, 0.07, ivory)
  }
}

function windows(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { trim, eave } = h
  const y = eave - 2.39
  const a = id === blue || id === slate ? 2.43 : id === mint || id === stone || id === gray ? 1.49 : 1.93
  const b = [lilac, white, slate, sage, rose, sky, mint, pearl].includes(id) ? 2.41 : 1.91
  const main = h.project === 'right' ? r : l
  if (id === wood || id === slate) {
    // Stop siding and brick courses at the recess and garage jambs.
    for (const wall of [w, main]) for (let j = 0; j < 15; j++)
      wall.ledge(id === wood ? 0x887967 : 0x677580, wall.len / 2, eave - j * 0.194 - 0.06, wall.len, 0.028, 0.058, 0.032)
    const openings = [h.door - h.width / 2 - 0.066, h.door + h.width / 2 + 0.066,
      h.garage - h.span / 2 - 0.048, h.garage + h.span / 2 + 0.048].sort((a, b) => a - b)
    const edges = [0, ...openings, w.len]
    for (let j = 0; j < 3; j++) {
      const start = edges[2 * j], length = edges[2 * j + 1] - start
      if (id === wood) {
        for (let k = 0; k < 16; k++) w.ledge(0x887967, start + length / 2, eave - 3.01 - k * 0.194, length, 0.028, 0.046, 0.031)
      } else {
        const count = Math.ceil(length / 0.41)
        for (let row = 0; row < 18; row++) for (let k = 0; k < count; k++)
          w.ledge([0xa68779, 0x824a3e, 0xbca692, 0x9d5f46][(row * row + k * 3 + j) % 4],
            start + (k + 0.5) * length / count, eave - 2.99 - row * 0.17, length / count - 0.018, 0.15, 0.04, 0.023)
      }
    }
  }
  for (const [room, span] of [[l, a], [r, b]] as const) {
    const center = room.len / 2
    windowPane(room, center, y, span, room === main ? 1.91 : 1.61, span > 2.2 || id === chalk ? 3 : 2,
      0.081, id === tan && room === l ? 0x553d32 : trim)
    if ([stone, cream, sage, blue, rose, lilac, sky].includes(id))
      room.ledge(trim, center, y + 0.41, span, 0.053, 0.049, 0.163)
    if (id === mint || id === white && room === r) for (let j = 0; j < 13; j++)
      room.ledge(iron, center + (j - 6) * span / 13, y + 0.82, 0.022, 1.68, 0.035, 0.175)
    if (id === slate) for (const sign of [-1, 1]) for (let j = 0; j < 5; j++) {
      const u = center - sign * span * 0.45 + sign * j * span * 0.131
      w.b.rod(ivory, room.pt(u, y + 0.03, 0.16), room.pt(u + sign * span * 0.37, y + 1.54, 0.16), 0.036)
    }
  }
  if (id === mint) for (const room of [l, r]) {
    const span = room === l ? a : b
    room.ledge(h.paint, room.len / 2, y + (room === l ? 1.84 : 2.09), span + 0.42, 0.13, 0.32, 0.14)
    room.ledge(iron, room.len / 2, y + 0.36, span, 0.057, 0.071, 0.216)
  }
  if (id === slate || id === white || id === pearl) balcony(id === pearl ? l : r, 2.51, y, id === pearl ? ivory : iron, false)
  if (id === gray) for (const s of [-1, 1]) {
    r.ledge(ivory, r.len / 2 + 1.26 * s, y + 0.87, 0.55, 1.76, 0.119, 0.07)
    r.ledge(ivory, r.len / 2 + 1.26 * s, y + 0.37, 0.55, 0.041, 0.16, 0.14)
  }
  if (id === slate || id === rose || id === tan)
    for (let j = 0; j < 4; j++) main.ledge(iron, main.len / 2, eave + 0.14 + j * 0.077, 0.31, 0.04, 0.13, 0.069)
  if (id === sage || id === wood || id === blue)
    main.ledge(trim, main.len / 2, y + 1.49, id === sage ? b : a, 0.08, 0.06, 0.169)
}

export function taraval42West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  const parts: Part[] = []
  const apartment = apartments.get(id)
  if (apartment) {
    if (p.length !== apartment[1] || p[0][0] !== apartment[0]) return
    if (id === corner) cornerGallery(b, lot, parts, near, access)
    else courtyard(b, lot, parts, near, access)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    let w: Wall
    const floor = stairs.get(id)
    if (floor) {
      w = streetShell(b, lot, parts, h)
      endStairs(w, parts, lot, h, floor, near, access)
    } else {
      const tile = id === blue ? 0x863b2b : id === sage || id === rose || id === tan ? 0x6e4b3e :
        id === wood || id === cream ? 0x826859 : 0x625f5b
      const pair = pairedRooms(b, lot, parts, id === cream ? { ...h, project: undefined } : h,
        tile, h.paint, h.roof === 'hip' || id === slate ? 'hip' : 'slope', id === sage || id === cream ? 0.62 : 0)
      w = pair.w
      if (id === cream) pair.l = projection(w, parts, w.len / 4, w.len / 2, h.eave - 2.91, h.eave, h.paint)
      if (id === gray) block(w, parts, 3.51, 0.68, 0.13, 0.84, h.eave - 0.23, h.peak + 0.36, 0xeee9de, iron)
      if (id === rose) block(w, parts, pair.r.len / 2 + pair.l.len, 0.61, 0.58, 0.79, h.peak - 0.28, h.peak + 0.28, h.paint)
      if (id === slate) for (const x of [0.14, w.len - 0.15]) yardFence(w, parts, x, h.reach - 0.1, near, iron, 1.29)
      if (id === mint) for (const x of [4.46, 6.74]) block(w, parts, x, 0.54, 1.07, 1.11, lot.base - 0.67, lot.base + 1.08, h.paint)
      if (near) {
        windows(w, pair.l, pair.r, h, id)
        const round = [white, slate, tan, sky, gray, sage, rose, wood].includes(id)
        const entry = id === stone || id === tan ? 0xbb7662 : 0xc2b8a7
        pairEntry(w, h, round ? 'round' : id === mint || id === lilac ? 'bars' : 'cross', entry)
        if (id === sage || id === pearl || id === cream) {
          shrub(w, 3.63, 0.87, 1.19)
          shrub(w, 6.97, 0.87, 0.97)
        }
        if (id === slate || id === rose) shrub(w, 3.69, 2.19, id === slate ? 1.86 : 0.98)
        if (id === tan) shrub(w, 3.37, 1.59, 3.56)
      }
    }
    if (near && id !== ulloa) {
      const lights = [slate, pearl, pink, stone, lilac, sky, wood, ice].includes(id) ? 3 : 0
      const fill = [mint, tan, ice, lemon].includes(id) ? 0xe6decf : id === slate ? 0x5b6265 : id === sage ? 0xd0c4ae : h.enamel
      const y = pairDrive(w, h, fill, lights)
      if (id === cream || id === chalk) for (const s of [-1, 1]) {
        windowPane(w, h.garage + s * 0.57, y + 1.61, id === chalk ? 0.47 : 0.93, 0.33, 1, 0.136, h.enamel)
        if (id === cream) for (let k = 0; k < 3; k++)
          w.b.rod(ivory, w.pt(h.garage + s * 0.14, y + 1.64, 0.221),
            w.pt(h.garage + s * (0.26 + 0.37 * k), y + 1.94, 0.221), 0.034)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
