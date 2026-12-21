import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, hip, iron, ivory, panel, point, railing, roundel, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import { balcony, crossGate as bars, paneledDrive as drive, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { pickets, saddle } from './escondido'
import { portalSteps, type Access } from './portalSteps'

const homes = new Map<string, House & { end?: number }>([
  ['0041496', { anchor: -8534.96, count: 8, edge: 3, outline: 'plain', trim: 0xe4ded5,
    paint: 0xc6ba9f, roof: 'flat', eave: 36.44, peak: 36.8, door: 8.92, garage: 14.89, cut: 15.01, reach: 4.5,
    enamel: 0xc5c4be, span: 4.34, width: 3.76, recess: 0 }],
  ['0094082', { anchor: -8524.46, count: 4, edge: 2, outline: 'plain', trim: 0x57585c,
    paint: 0xa3a990, roof: 'flat', eave: 36.32, peak: 36.76, door: 6.66, garage: 1.54, cut: 2.93, reach: 7.88,
    enamel: 0x545a55, span: 2.65, width: 1.44, recess: 0 }],
  ['0045117', { anchor: -8521.21, count: 4, edge: 2, outline: 'plain', trim: 0x595960,
    paint: 0x74aac6, roof: 'flat', eave: 36.19, peak: 36.57, door: 1.39, garage: 4.96, cut: 4.77, reach: 7.29,
    enamel: 0x9ca0a4, span: 4.34, width: 1.73, recess: 0 }],
  ['0130473', { anchor: -8531.35, count: 8, edge: 6, outline: 'plain', trim: 0xf0ece3,
    paint: 0xd9c5ad, roof: 'hip', eave: 35.38, peak: 36.58, door: 0.79, garage: 5.91, cut: 6.11, reach: 7.81,
    enamel: 0xd7c7ad, span: 2.43, width: 1.52, recess: 0 }],
  ['0145600', { anchor: -8530.8, count: 4, edge: 2, outline: 'plain', trim: 0xf6f3e7,
    paint: 0xb0bcab, roof: 'flat', eave: 36.36, peak: 37.08, door: 1.59, garage: 5.04, cut: 4.53, reach: 7.84,
    enamel: 0xe2e2dd, span: 3.96, width: 1.94, recess: 0 }],
  ['0131486', { anchor: -8531.49, count: 4, edge: 2, outline: 'plain', trim: 0xfdf7ed,
    paint: 0xedeae3, roof: 'gable', eave: 36.19, peak: 37.21, door: 1.66, garage: 5.27, cut: 4.2, reach: 7.66,
    enamel: 0xbcb4a5, span: 4.31, width: 1.49, recess: 0 }],
  ['0110458', { anchor: -8532.27, count: 10, edge: 8, outline: 'plain', trim: 0xf4ebdb,
    paint: 0xacbfbd, roof: 'flat', eave: 36.44, peak: 37.1, door: 1.53, garage: 5.11, cut: 4.35, reach: 7.96,
    enamel: 0xe3e4dc, span: 4.29, width: 1.69, recess: 0 }],
  ['0085771', { anchor: -8544.1, count: 11, edge: 0, end: 4, outline: 'plain', trim: 0xf0eadd,
    paint: 0xc0a97e, roof: 'hip', eave: 36.92, peak: 37.71, door: 6.8, garage: 6.24, cut: 6.36, reach: 7.56,
    enamel: 0x756552, span: 2.52, width: 1.49, recess: 0 }],
  ['0081570', { anchor: -8529.07, count: 10, edge: 2, end: 5, outline: 'plain', trim: 0x453a38,
    paint: 0xaaa394, roof: 'flat', eave: 37.21, peak: 37.72, door: 1.32, garage: 1.82, cut: 1.44, reach: 7.17,
    enamel: 0x352634, span: 2.92, width: 2.12, recess: 0 }],
  ['0131834', { anchor: -8545.69, count: 8, edge: 0, outline: 'plain', trim: 0xf5f2e6,
    paint: 0xc58931, roof: 'hip', eave: 36.57, peak: 37.48, door: 6.23, garage: 5.81, cut: 4.98, reach: 8.19,
    enamel: 0xe0dbca, span: 2.48, width: 1.34, recess: 0 }],
  ['0128137', { anchor: -8538.26, count: 9, edge: 6, outline: 'plain', project: 'right', trim: 0x594d47,
    paint: 0xece9e7, roof: 'steps', eave: 34.17, peak: 35.01, door: 2.12, garage: 5.47, cut: 5.16, reach: 7.72,
    enamel: 0x41362f, span: 2.82, width: 1.64, recess: 0 }],
  ['0106738', { anchor: -8539.09, count: 9, edge: 7, outline: 'plain', trim: 0x56433c,
    paint: 0x948579, roof: 'gable', eave: 36.96, peak: 38.43, door: 2.04, garage: 5.55, cut: 4.85, reach: 7.93,
    enamel: 0xb7a697, span: 2.91, width: 2.13, recess: 0 }],
  ['0080328', { anchor: -8547.95, count: 11, edge: 0, outline: 'plain', project: 'right', trim: 0xe6e2d8,
    paint: 0xc9bcae, roof: 'steps', eave: 34.21, peak: 35.29, door: 1.79, garage: 5.75, cut: 6.24, reach: 7.66,
    enamel: 0xccc1b1, span: 2.87, width: 1.73, recess: 0 }],
  ['0091573', { anchor: -8531.62, count: 9, edge: 5, end: 7, outline: 'plain', trim: 0xa05a48,
    paint: 0xe7dfc7, roof: 'flat', eave: 37.13, peak: 37.8, door: 6.11, garage: 2.58, cut: 3.18, reach: 8.17,
    enamel: 0xcdcdbc, span: 4.34, width: 1.41, recess: 0 }],
  ['0101459', { anchor: -8535.71, count: 9, edge: 6, end: 8, outline: 'plain', trim: 0x493633,
    paint: 0xbf9f89, roof: 'steps', eave: 37.06, peak: 38.12, door: 6.44, garage: 2.74, cut: 2.42, reach: 8.65,
    enamel: 0x93938d, span: 3.11, width: 1.38, recess: 0 }],
  ['0106943', { anchor: -8550.69, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf6efda,
    paint: 0xcfc5ac, roof: 'hip', eave: 33.53, peak: 35.05, door: 1.77, garage: 5.84, cut: 4.18, reach: 8.33,
    enamel: 0xdbcdb5, span: 3.19, width: 1.35, recess: 0 }],
  ['0057871', { anchor: -8536.9, count: 6, edge: 4, outline: 'plain', trim: 0xe3e0db,
    paint: 0xeee9e2, roof: 'hip', eave: 31.73, peak: 33.49, door: 1.19, garage: 0, cut: 0, reach: 10.27,
    enamel: 0xd7d4d0, span: 0, width: 1.3, recess: 0 }],
  ['0135081', { anchor: -8539.55, count: 8, edge: 1, end: 4, outline: 'plain', trim: 0xeeece6,
    paint: 0x8a938e, roof: 'hip', eave: 32.48, peak: 34.34, door: 1.25, garage: 4.61, cut: 4.3, reach: 5.92,
    enamel: 0xb9bebb, span: 2.53, width: 1.38, recess: 0 }],
  ['0143474', { anchor: -8542.49, count: 5, edge: 3, outline: 'plain', project: 'left', trim: 0x8f2825,
    paint: 0xeee8e1, roof: 'gable', eave: 33.07, peak: 34.36, door: 1.57, garage: 4.97, cut: 4.79, reach: 7.73,
    enamel: 0xe2dbd8, span: 2.48, width: 1.53, recess: 0 }],
  ['0123776', { anchor: -8542.5, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf8f2ea,
    paint: 0xc1b9a6, roof: 'hip', eave: 33.23, peak: 33.98, door: 1.52, garage: 5.48, cut: 5.24, reach: 7.18,
    enamel: 0xc5bca8, span: 2.72, width: 1.42, recess: 0 }],
  ['0086760', { anchor: -8555.51, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xebd8ce,
    paint: 0xbd9f8f, roof: 'hip', eave: 33.17, peak: 33.88, door: 1.42, garage: 5.34, cut: 5.02, reach: 7.5,
    enamel: 0xc3b7a9, span: 2.83, width: 1.53, recess: 0 }],
])

export const lincoln42EastSite = (id: string) => homes.has(id)

function lincolnCorner(w: Wall, lot: Building, parts: Part[], h: House, near: boolean) {
  const { eave, paint } = h
  const north = new Wall(w.b, ...lot.p[2], ...lot.p[3])
  const left = projection(w, parts, 1.67, 3.34, 30.5, eave, paint)
  const right = projection(w, parts, w.len - 1.67, 3.34, 30.5, eave, paint)
  const south = new Wall(w.b, ...lot.p[4], ...lot.p[5])
  const side = projection(north, parts, 5.38, 3.43, 30.45, eave, paint)
  roomRoof(w, parts, h, 'flat')
  if (!near) return
  for (const y of [30.54, 33.52]) {
    for (const r of [left, right, side]) windowPane(r, r.len / 2, y + 0.61, 2.22, 1.78, 2)
    for (const x of [1.82, 8.41]) windowPane(north, x, y + 0.61, 2.05, 1.78, 2)
    for (const x of [2.09, 6.61]) windowPane(south, x, y + 0.61, 2.12, 1.76, 2)
    for (const x of [6.1, 11.05]) windowPane(w, x, y + 0.44, 3.06, 1.72, 3)
    w.ledge(0x979797, 8.55, y - 0.12, 10.49, 0.24, 1.38, 0.68)
    railing(w, 8.55, y, 10.44, 1.32, 0x575655)
  }
  for (const d of [0.38, 1.18]) {
    w.b.rod(iron, w.pt(7.76, 30.54, d), w.pt(9.54, 33.52, d), 0.061)
  }
  for (let i = 1; i <= 11; i++) w.ledge(iron, 7.76 + i * 0.15, 30.54 + 0.25 * i, 0.24, 0.07, 0.86, 0.78)
  windowPane(w, h.door, 27.38, h.width!, 2.82, 4, 0.02, 0x675d4f)
  w.ledge(paint, h.door, 30.07, 4.21, 0.16, 0.83, 0.39)
  drive(w, h)
  for (const x of [1.92, 4.45, 6.98]) {
    const base = drive(north, { ...h, cut: x, reach: 4.55, span: 2.37 }, x)
    for (let k = 0; k <= 4; k++) north.ledge(0x59595b, x, base + k * 0.552, 2.36, 0.08, 0.056, 0.13)
    for (const d of [-1.16, 0, 1.16]) north.ledge(0x59595b, x + d, base + 1.1, 0.078, 2.23, 0.052, 0.13)
  }
}

function stucco(w: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { paint, eave, peak, trim = ivory } = h
  const green = id === '0094082', blue = id === '0045117', ivoryGable = id === '0131486'
  const mint = id === '0110458', x = w.len / 2
  const y = eave - 5.94
  const left = green ? panel(w, 0, 3.42, 0) : projection(w, parts, x / 2, x, y, eave, paint)
  const right = projection(w, parts, x * 1.5, x, y, eave, green ? trim : paint)
  if (green) {
    // The fence joins the side wall of the apartments, with two driveways to its right.
    const fence = panel(w, -4.83, -0.08, 3.68)
    block(fence, parts, fence.len / 2, fence.len, 0, 0.12, 26.91, 29.11, 0x776459)
    if (near) for (let i = 0; i < 34; i++)
      fence.ledge(0x63544c, i * 0.141, 28.24, 0.021, 1.76, 0.04)
  }
  if (ivoryGable) {
    roomRoof(left, parts, h, 'gable')
    roomRoof(right, parts, h, 'slope', 0x5e5852, peak - 0.48)
  } else {
    roomRoof(green || id === '0145600' ? right : left, parts, h, 'flat')
    roomRoof(green || id === '0145600' ? left : right, parts, h, 'flat', undefined, blue ? peak : eave + 0.22)
  }
  if (!near) return
  if (green) drive(w, h, 4.36)
  drive(w, h, h.garage, id === '0145600' ? 6 : 0)
  bars(w, h, !green && !blue)
  if (ivoryGable) for (let i = 0; i < 3; i++)
    left.ledge(iron, x / 2, eave + 0.24 + i * 0.112, 0.38, 0.058, 0.07, 0.16)
  for (const r of [left, right]) {
    const l = r === left, mid = r.len / 2
    if (blue) {
      r.ledge(trim, mid, y + 2.03, r.len, 2.28, 0.04, 0.028)
      r.ledge(trim, mid, y + 4.94, r.len, 2.12, 0.04, 0.028)
      for (let i = 0; i < 9; i++) r.ledge(0x97cee0, l ? 0.19 : r.len - 0.19, y + 0.34 + i * 0.64, 0.38, 0.52, 0.11, 0.08)
    }
    if (mint && l) for (const f of [0.04, 0.18, 0.81, 0.95])
      r.ledge(0xa2b9b7, r.len * f, y + 3.11, 0.18, 6.08, 0.17, 0.08)
    for (const high of [0, 1]) {
      const bottom = y + high * 2.96
      const rail = !l && (green || (!high && !ivoryGable && !blue))
      const width = blue || green && !l ? 2.86 : ivoryGable ? 1.74 : l ? 1.59 : 2.35
      windowPane(r, mid, bottom + (rail ? 0.18 : 0.82), width, rail ? 2.16 : 1.73,
        blue ? 4 : width > 2.2 ? 3 : 2, 0.064, green || blue ? ivory : trim)
      if (rail) balcony(r, r.len - 0.19, bottom + 0.08, green ? iron : ivory, false)
      if (!rail && !green && !blue && !ivoryGable) r.ledge(0xe7e7db, mid, bottom + 0.77, width + 0.47, 0.15, 0.37, 0.15)
    }
  }
}

// The raised doors line up over the drives. The player turns from the
// sidewalk onto a transverse stair, then turns back toward the landing.
function flight(w: Wall, h: House, parts: Part[], y: number, start: number, end: number, offset: number, brick: boolean, near: boolean, access?: Access) {
  const sign = start > h.door ? 1 : -1, outside = h.door - sign * 0.74
  const center = (end + outside) / 2, width = Math.abs(end - outside)
  const run = Math.abs(end - start), depth = offset + 1.54
  const a = point(w, end, depth), b = point(w, end, offset + 0.02)
  const edge = sign > 0 ? new Wall(w.b, ...a, ...b) : new Wall(w.b, ...b, ...a)
  block(w, parts, center, width, depth, depth + 0.02, y - 0.21, y, h.paint)
  if (access) access.colliders.push(access.walker.box(...w.pt(center, y - 0.1, depth / 2), width, 0.2, depth, w.yaw))
  portalSteps(edge, y, run, near, access, [sign > 0 ? 0 : edge.len], brick ? 0x8b4c3d : 0x635953)
  const bottom = w.b.at(...point(w, start, depth))
  // Close the underside without placing wall colliders across the walking surface.
  for (let i = 0; i < 5; i++) {
    const x = end + (i + 0.5) * (start - end) / 5
    parts.push(volume(w, x, depth - 0.76, run / 5, 1.51, bottom - 0.53, bottom - 0.18 + (y - bottom) * (4 - i) / 5))
  }
  if (!near) return
  railing(w, center, y, width, depth, brick ? ivory : iron)
  for (let j = 0; j < 22; j++) {
    const x = end + (j + 0.5) * (start - end) / 22, height = (y - bottom) * (1 - (j + 0.5) / 22)
    w.ledge(brick ? 0x905140 : h.paint, x, bottom + height / 2 - 0.12, run / 22 + 0.01,
      height + 0.23, 0.1, depth)
    if (brick) w.face('brick', 0xb27666, x - run / 44, bottom - 0.28, run / 22 + 0.01, height + 0.28, depth + 0.06)
    w.ledge(brick ? ivory : iron, x, bottom + height + 0.52, 0.025, 0.91, 0.025, depth)
  }
  const count = h.width! > 2 ? 2 : 1
  for (let i = 0; i < count; i++) {
    const x = h.door + (i - 0.5 * (count - 1)) * 1.03
    w.face('flat', count === 1 ? ivory : 0x8d4f35, x - 0.49, y, 0.98, 2.28, 0.04)
    roundel(w, x, y + 1.52, 0.28, 10, 0.09)
  }
}

function stairs(w: Wall, h: House, parts: Part[], id: string, near: boolean, access?: Access) {
  const { eave, paint, door, trim = ivory } = h
  const gold = id === '0131834', red = id === '0130473', tan = id === '0085771'
  const y = red ? 31.31 : gold ? 30.71 : tan ? 31.01 : 31.1
  if (red) {
    // Two short flights share a landing at the turn, below the left door.
    const turn = 29.84, edge = 4.04
    stoop(w, edge, 1.44, turn, 3.21, near, access, 0xac4940)
    const upper = new Wall(w.b, ...point(w, 1.51, 1.1), ...point(w, 1.51, 0))
    portalSteps(upper, y, 1.81, near, access, [0], 0xb47968, turn)
    block(w, parts, door, 1.44, 1.1, 1.11, y - 4.61, y, paint)
    if (access) access.colliders.push(access.walker.box(...w.pt(door, y - 0.1, 0.55), 1.44, 0.2, 1.1, w.yaw))
    railing(w, door, y, 1.44, 1.1, ivory)
    block(w, parts, 1.84, 2.92, 2.86, 2.87, 27.18, 29.61, paint)
    const right = bay(w, [[4.59, -0.04], [5.09, 0.57], [6.88, 0.57], [7.53, -0.04]], y, eave, paint, parts)
    shortHip(w, parts, h, 0x764637)
    if (!near) return
    for (const r of right) windowPane(r, r.len / 2, y + 0.68, r.len - 0.14, 1.94, r.len > 1.8 ? 2 : 1)
    w.face('flat', 0x544643, door - 0.58, y, 1.16, 2.38, 0.04)
    windowPane(w, 2.94, y + 1.71, 1.16, 0.79, 1)
    w.face('flat', ivory, edge - 0.52, turn, 1.04, 2.24, 0.04)
    for (const s of [-1, 1]) w.b.rod(ivory, w.pt(edge + s * 0.72, turn + 0.93, 1.1),
      w.pt(edge + s * 0.72, 28.82, 4.31), 0.06)
    for (let i = 0; i < 5; i++)
      w.b.solid('crown', i % 2 ? 0x546037 : 0x48522d, ...w.pt(0.66 + i * 0.52, 29.82, 2.54 - i % 2 * 0.21), 1.24, 1.03, 1.33)
  } else {
    if (gold) flight(w, h, parts, y, 1.22, 4.45, 0, false, near, access)
    else if (tan) flight(w, h, parts, y, 1.32, 4.89, 1.13, true, near, access)
    else flight(w, h, parts, y, 6.51, 2.86, 1.13, false, near, access)
    if (gold) {
      const main = panel(w, 0, 5.73, 0)
      shortHip(main, parts, h, 0x814632)
      const porch = panel(w, 5.73, w.len, 0)
      saddle(panel(porch, 0, porch.len, 1.14), parts, 33.26, 33.76, 2.41, 0x8c4631, paint, true)
      if (near) {
        for (const bottom of [28.51, 31.29, 34.37]) for (const u of [1.48, 4.02])
          windowPane(w, u, bottom, u === 4.02 && bottom < 30 ? 1.76 : 1.26, 1.64, bottom < 30 ? 2 : 1)
        w.ledge(ivory, 1.22, 35.35, 0.16, 2.12, 0.19, 0.14)
        w.b.rod(ivory, w.pt(1.22, 34.32, 0.14), w.pt(0, 34.01, 0.14), 0.085)
      }
    } else {
      if (tan) shortHip(w, parts, h)
      else roomRoof(w, parts, h, 'flat')
      const x = tan ? 2.63 : 5.11
      const bow = bay(w, [[x - 2.36, -0.03], [x - 1.38, 0.88], [x + 1.38, 0.88], [x + 2.36, -0.03]], y, eave, paint, parts)
      if (near) {
        for (const bottom of [y + 0.73, y + 3.73]) {
          for (const r of bow) {
            if (tan && r.len > 2) {
              for (const d of [-0.65, 0.65]) windowPane(r, 1.38 + d, bottom, 0.92, 1.88, 1)
            } else windowPane(r, r.len / 2, bottom, r.len - 0.37, 1.83, r.len > 2 ? 2 : 1, 0.02, trim)
          }
        }
        windowPane(w, tan ? 6.24 : 1.32, y + 3.76, 1.11, 1.79, 1, 0.05, trim)
        w.face('flat', ivory, tan ? 0.12 : 6.61, y - 3.16, 1.01, 2.24, 0.02)
        if (tan) w.ledge(paint, door - 0.41, y + 2.52, 2.19, 0.25, 0.91, 0.4)
      }
    }
  }
  if (near) drive(w, h, h.garage, gold ? 2 : 0)
}

function peaked(w: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { eave, peak, paint, trim = ivory } = h, x = w.len / 2
  const shutters = id === '0143474', gable = id === '0106738', white = id === '0128137'
  if (gable) {
    const face = projection(w, parts, x, w.len - 0.07, eave - 6.06, eave, paint)
    roomRoof(face, parts, h, 'gable', trim)
    if (near) {
      for (const u of [x - 1.59, x + 1.59]) for (const bottom of [eave - 5.28, eave - 2.34])
        windowPane(face, u, bottom, 2.47, 1.82, 2, 0.02, trim)
      roundel(face, x, eave + 0.54, 0.26, 8, 0.18)
      for (const u of [0.19, w.len - 0.19]) face.ledge(trim, u, eave + 0.22, 0.38, 0.64, 0.36, 0.04)
      face.ledge(trim, x, eave, w.len, 0.17, 0.19, 0.06)
    }
  } else {
    const span = shutters ? 3.51 : 3.31
    const bay = projection(w, parts, shutters ? span / 2 : w.len - span / 2, span, eave - 2.94, eave, paint)
    const other = shutters ? panel(w, span, w.len, 0) : panel(w, 0, w.len - span, 0)
    roomRoof(bay, parts, h, 'gable', shutters ? 0x764638 : paint)
    if (shutters) roomRoof(other, parts, h, 'slope', 0x714533, peak - 0.37)
    else roomRoof(other, parts, h, 'flat', paint, eave + 0.34)
    if (near && shutters) {
      for (const r of [bay, other]) {
        const mid = r.len / 2
        windowPane(r, mid, eave - 2.44, 1.62, 1.94, 2, 0.05, trim)
        for (const s of [-1, 1]) {
          r.ledge(ivory, mid + s * 1.02, eave - 1.5, 0.38, 1.86, 0.13, 0.08)
          for (const b of [0.78, 1.49, 2.22]) r.ledge(trim, mid + s * 1.02, eave - b, 0.41, 0.05, 0.06, 0.18)
        }
      }
      for (let i = 0; i < 4; i++) bay.ledge(trim, span / 2, eave + 0.34 + i * 0.12, 0.36, 0.07, 0.1, 0.14)
    } else if (near) {
      windowPane(bay, span / 2, eave - 2.32, 2.46, 1.57, 3, 0.02, trim)
      for (const s of [-1, 1]) windowPane(other, other.len / 2 + s * 0.64, eave - 2.48, 1.08, 1.69, 1, 0.02, trim)
      if (!white) for (const x of [0, span])
        bay.b.rod(ivory, bay.pt(x, eave - 0.41, 0.16), bay.pt(span / 2, peak - 0.53, 0.16), 0.065)
    }
  }
  if (!near) return
  bars(w, h, shutters || white)
  drive(w, h, h.garage, gable ? 4 : 0)
  if (white || shutters) shrub(w, 0.46, 1.12, 1.12)
}

function curved(w: Wall, parts: Part[], h: House, near: boolean) {
  const { eave, peak, paint, trim = iron } = h
  const cream = h.roof === 'flat'
  const y = eave - 6.26, x = cream ? w.len - 2.25 : 2.66
  const arc: [number, number][] = Array.from({ length: 7 }, (_, i) => [
    x + (i - 3) * 0.69, 0.87 - Math.pow((i - 3) / 3, 2) * 0.91,
  ])
  const faces = bay(w, arc, y, eave, paint, parts)
  if (cream) roomRoof(w, parts, h, 'flat')
  else {
    // Shallow barrel-shaped parapet with a dark fascia.
    const crown = (i: number) => peak - 0.91 * ((i - 12) / 12) ** 2
    for (let i = 0; i < 24; i++) {
      const a = w.len * i / 24, b = w.len * (i + 1) / 24
      w.b.quad('flat', paint, w.pt(a, eave), w.pt(b, eave), w.pt(b, crown(i + 1)), w.pt(a, crown(i)))
      w.b.quad('matte', trim, w.pt(a, crown(i), 0.22), w.pt(b, crown(i + 1), 0.22),
        w.pt(b, crown(i + 1), -6.54), w.pt(a, crown(i), -6.54))
      w.b.rod(trim, w.pt(a, crown(i), 0.22), w.pt(b, crown(i + 1), 0.22), 0.15)
    }
    parts.push(volume(w, w.len / 2, -3.17, w.len * 0.43, 6.34, eave, peak))
  }
  if (!near) return
  for (const bottom of [y + 0.43, y + 3.41]) {
    for (const r of faces) windowPane(r, r.len / 2, bottom, r.len, cream ? 2.44 : 2.08, 1, 0.026, ivory)
    if (cream) windowPane(w, 1.6, bottom, 2.94, 2.42, 4)
    else windowPane(w, 6.49, bottom + 0.39, 0.93, 1.36, 1)
  }
  if (cream) {
    w.ledge(trim, 1.61, eave - 0.04, 3.22, 0.14, 0.11, 0.1)
    for (const r of faces) r.ledge(trim, r.len / 2, eave - 0.04, r.len + 0.03, 0.14, 0.11, 0.1)
    w.b.quad('flat', trim, w.pt(1.05, eave, 0.18), w.pt(1.6, eave - 0.29, 0.18),
      w.pt(2.15, eave, 0.18), w.pt(1.6, eave + 0.23, 0.18))
    bars(w, h)
  } else {
    for (let j = 0; j < 20; j++) w.ledge(0x996e5d, w.len / 2, y + j * 0.31, w.len, 0.023, 0.04, 0.015)
    windowPane(w, h.door, y - 3.01, 1.26, 2.24, 2)
  }
  drive(w, h, h.garage, cream ? 5 : 3)
}

function bungalow(w: Wall, parts: Part[], h: House, near: boolean, access?: Access) {
  const { eave, door } = h
  hip(w, w.len, 9.68, eave, h.peak - eave, 0x504d4d)
  parts.push(volume(w, w.len / 2, -4.67, 1.23, 1.65, eave, h.peak))
  stoop(w, door, 1.28, 28.71, 2.03, near, access, iron)
  if (!near) return
  for (let i = 0; i < 19; i++) w.ledge(0xc9c2bd, w.len / 2, eave - i * 0.218, w.len, 0.027, 0.05, 0.02)
  w.face('flat', 0x343637, door - 0.54, 28.71, 1.08, 2.18, 0.094)
  for (let i = 0; i < 4; i++) w.ledge(ivory, door, 29.33 + i * 0.38, 0.76, 0.13, 0.057, 0.16)
  for (const s of [-1, 1]) {
    const u = door + s * 0.65
    w.b.rod(ivory, w.pt(u, 29.58, 1.1), w.pt(u, 28.51, 3.18), 0.067)
    w.b.post(ivory, ...w.pt(u, 27.41, 3.12), 1.16, 0.05)
  }
  for (const u of [3.33, 4.34, 7.22]) windowPane(w, u, 29.23, 0.95, 1.91, 1, 0.04)
  w.ledge(ivory, w.len / 2, eave, w.len + 0.36, 0.18, 0.41, 0.16)
}

function southern(w: Wall, h: House, parts: Part[], id: string, near: boolean) {
  const { eave, paint } = h
  const gray = id === '0135081', cream = id === '0106943', beige = id === '0123776'
  const y = eave - (gray ? 2.36 : 2.86)
  if (gray) {
    shortHip(w, parts, h, 0x755340)
    const top = projection(w, parts, w.len / 2, w.len, y, eave, paint)
    const porch = projection(w, parts, 1.47, 2.94, 26.82, y, paint)
    pickets(panel(w, 0, 0.57, 4.17), parts, near)
    pickets(panel(w, 1.94, 2.82, 4.17), parts, near)
    if (!near) return
    windowPane(top, top.len / 2, y + 0.36, top.len - 0.31, 1.78, 5, 0.02, 0xdddacf)
    windowPane(porch, 1.46, y - 1.18, 2.8, 1.01, 5)
    gate(porch, h.door, 1.04, 0xcfc9c5, true)
    for (let i = 0; i <= 8; i++) porch.ledge(ivory, 0.11 + 0.33 * i, y - 0.54, 0.046, 1.16, 0.08, 0.14)
    const bottom = drive(w, h)
    for (const y of [0.43, 0.94, 1.45, 1.96]) windowPane(w, h.garage, bottom + y - 0.17, h.span - 0.09, 0.43, 2, 0.16)
    return
  }
  const mid = w.len / 2
  const upper = projection(w, parts, mid * (cream ? 0.5 : 1.5), mid, y, eave, paint)
  const other = cream ? panel(w, mid, w.len, 0) : panel(w, 0, mid, 0)
  if (cream) {
    shortHip(upper, parts, h, 0x84523b)
    roomRoof(other, parts, h, 'slope', 0x84523b, h.peak - 0.37)
    block(w, parts, mid, 0.71, -0.08, 1.08, eave - 0.32, h.peak + 0.53, 0xbaae99, 0x514a48)
  } else shortHip(w, parts, h)
  if (!near) return
  windowPane(upper, mid / 2, y + 0.88, beige ? 2.65 : 1.81, 1.64, beige ? 3 : 2)
  windowPane(other, mid / 2, y + (beige ? 0.12 : 0.81), cream ? 2.41 : 1.83, beige ? 2.15 : 1.61, 2)
  if (beige) {
    balcony(other, mid, y, ivory, true)
    other.ledge(ivory, mid / 2, eave - 0.11, mid, 0.16, 0.87, 0.42)
    for (const x of [0.07, mid / 2, mid - 0.07]) other.ledge(ivory, x, eave - 1.42, 0.07, 2.84, 0.07, 0.52)
  }
  if (cream) for (const x of [0.51, 3.17]) shrub(w, x, 0.91, 1.34)
  bars(w, h)
  drive(w, h, h.garage, beige ? 0 : 3)
}

export function lincoln42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const end = h.end ?? (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  const ring = [p[h.edge], ...p.slice(end, h.edge > end ? h.edge : p.length)]
  if (h.edge < end) ring.push(...p.slice(0, h.edge))
  if (id === '0131834') {
    // The tile hood is one floor below the main roof on the gold house.
    shell(b, parts, ring, lot.base - 0.93, 33.28, h.paint)
    const upper = [ring[0], point(w, 5.73, 0), point(w, 5.73, -4.14), point(w, 7.31, -4.14), ...ring.slice(2)]
    shell(b, parts, upper, 33.28, h.eave, h.paint)
  } else shell(b, parts, ring, lot.base - 0.93, h.eave, h.paint)
  if (id === '0041496') lincolnCorner(w, lot, parts, h, near)
  else if (['0094082', '0045117', '0145600', '0131486', '0110458'].includes(id))
    stucco(w, parts, h, id, near)
  else if (['0130473', '0085771', '0081570', '0131834'].includes(id))
    stairs(w, h, parts, id, near, access)
  else if (id === '0091573' || id === '0101459') curved(w, parts, h, near)
  else if (id === '0057871') bungalow(w, parts, h, near, access)
  else if (h.roof === 'hip') southern(w, h, parts, id, near)
  else peaked(w, parts, h, id, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
