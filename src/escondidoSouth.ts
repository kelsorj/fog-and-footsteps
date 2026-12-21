import { type Batch, type Building, Wall } from './geometry'
import { hip, iron, ivory, palm, panel, point, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { approach, entrance, saddle } from './escondido'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// On this row the living room fronts the sidewalk and the garage is
// recessed. Consecutive pairs share a driveway apron. All heights are
// absolute so that the roof and the sill follow the falling street grade.
type Home = [
  x: number, paint: number, trim: number, garage: number, westDrive: boolean,
  cut: number, reach: number, room: number, eave: number, peak: number,
]
const row = new Map<string, Home>([
  ['0055829', [-8128.94, 0x828975, ivory, 0xa2aaa6, false, -0.27, 2.12, 43.47, 44.5, 44.72]],
  ['0058002', [-8115.57, 0xe7cb9f, ivory, 0xd5b896, true, 7.53, 2.2, 43.38, 44.46, 45.24]],
  ['0050183', [-8104.35, 0xe0b899, 0x863f35, 0xc79872, false, -1.55, 2, 43.41, 44.46, 45.54]],
  ['0057702', [-8091.34, 0xd8d4cf, 0x645754, ivory, true, 7.88, 2.03, 43.46, 44.49, 45.27]],
  ['0057395', [-8079.94, 0xc78988, ivory, 0x433d3f, false, -2.02, 2.07, 43.43, 44.46, 44.68]],
  ['0057249', [-8067.16, 0xbda987, ivory, ivory, true, 6.73, 2.02, 43.34, 44.51, 45.21]],
  ['0057258', [-8055.7, 0xc0a584, ivory, 0xd5d0c9, false, -0.16, 1.95, 43.32, 44.44, 45.31]],
  ['0056486', [-8042.86, 0xaaa18f, ivory, ivory, true, 7.63, 1.97, 43.36, 44.45, 45.16]],
  ['0042597', [-8031.34, 0xa26253, ivory, 0xede1d2, false, -0.68, 1.98, 43.22, 44.26, 46.32]],
  ['0056737', [-8018.68, 0xe7e8e3, 0x383d42, 0x4b5150, true, 7.4, 1.88, 43.22, 44.28, 45.43]],
  ['0039822', [-8007.12, 0xf2f1ec, 0x54565c, 0x292b38, false, -0.33, 2.03, 43.32, 44.38, 46.7]],
  ['0056295', [-7994.4, 0xe2d2b6, ivory, 0xd4ccbb, true, 7.28, 1.87, 43.27, 44.34, 45.45]],
  ['0039690', [-7982.82, 0x69786f, ivory, 0x7b867e, false, -0.88, 1.92, 43.09, 44.16, 46.14]],
  ['0050240', [-7969.92, 0xf3ede3, ivory, 0xe1d8ca, true, 7.22, 1.9, 42.89, 44.11, 45.83]],
  ['0055378', [-7958.6, 0x4b6080, ivory, 0x627589, false, -0.56, 1.9, 42.71, 44.01, 44.31]],
  ['0055271', [-7945.82, 0xe3d6b9, 0x474650, 0xcfba97, true, 7.11, 1.86, 42.72, 43.86, 45.19]],
])

export function southEscondidoSite(id: string) {
  return id === '0014849' || row.has(id)
}

function endHouse(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p } = lot
  if (p.length !== 13 || p[0][0] !== -7922.12) return
  const drive = new Wall(b, ...p[3], ...p[4]), wing = new Wall(b, ...p[1], ...p[2])
  const parts: Part[] = []
  const plaster = 0xe3d8c9, tile = 0x635850
  shell(b, parts, p, 36.69, 41.87, plaster)
  hip(drive, drive.len, 5.39, 41.87, 0.69, tile)
  const upper = panel(drive, 0.31, 6.21, -3.25)
  block(upper, parts, 2.95, 5.9, 0, 9.3, 41.87, 44.91, plaster)
  hip(upper, 5.9, 9.3, 44.91, 0.75, tile)
  saddle(panel(upper, 0.39, 4.71, 0.68), parts, 44.85, 45.93, 2.44, tile, plaster)
  parts.push(volume(upper, 2.95, -3.32, 1.3, 2.61, 44.91, 45.66))
  block(wing, parts, 10.78, 1.15, 0.54, 1.37, 36.69, 45.39, plaster)
  entrance(wing, 12.33, 38.98, 1.62, near, access)
  const fence = panel(drive, drive.len, drive.len + 2.37, -0.71)
  block(fence, parts, 1.18, 2.37, 0, 0.13, 37.53, 39.64, 0x825f48)
  if (near) {
    approach(drive, 3.26, 3.58, 1.95, 0xe2d9cd, 4.77)
    drive.ledge(plaster, 3.25, 41.19, 6.58, 0.12, 0.29, 0.12)
    drive.ledge(tile, 3.25, 41.88, 6.62, 0.19, 0.35, 0.16)
    for (const u of [0.58, 4.46]) upper.ledge(plaster, u, 43.72, 0.38, 2.31, 0.66, 0.32)
    for (const x of [0.52, 5.97]) {
      drive.ledge(iron, x, 40.65, 0.21, 0.49, 0.22, 0.14)
      drive.ledge(ivory, x, 40.68, 0.16, 0.23, 0.18, 0.18)
    }
    windowPane(upper, 2.49, 42.67, 2.44, 1.58, 3, 0, 0x817670)
    upper.ledge(plaster, 2.49, 42.58, 3.83, 0.37, 0.69, 0.31)
    const side = new Wall(b, ...point(upper, 5.9, 0), ...point(upper, 5.9, -9.3))
    for (const x of [1.51, 6.41]) windowPane(side, x, 42.48, 1.05, 1.76, 1)
    wing.ledge(iron, 10.78, 45.55, 0.54, 0.34, 0.51)
    for (let j = 0; j < 6; j++) shrub(wing, 2.48 + 1.31 * j, 1.2, 3.09 + Math.sin(j))
    for (let x = 0; x < fence.len; x += 0.18) fence.ledge(0x634431, x, 38.98, 0.016, 1.32, 0.03)
  }
  lot.top = 45.93
  return recordProfile(lot, parts)
}

export function southEscondido(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  if (id === '0014849') return endHouse(b, lot, near, access)
  const home = row.get(id)
  if (!home || p[0][0] !== home[0] || p.length !== (id === '0039690' ? 10 : 8)) return
  const [, paint, trim, color, west, cut, reach, deck, eave, top] = home
  const parts: Part[] = []
  const face = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const room = face(1), drive = face(west ? 3 : p.length - 1)
  const base = lot.base - 1.04
  const red = id === '0050183', rust = id === '0042597', blue = id === '0055378', white = id === '0039822'
  const end = id === '0055829', green = id === '0039690'
  const cap = red ? 0x893f30 : 0x5e5956
  const roomGable = id === '0058002' || rust || white
  const driveGable = red || ['0057258', '0056737', '0056295', '0055271'].includes(id)
  const cutPosition = point(room, cut, reach)
  const dx = cutPosition[0] - drive.x, dz = cutPosition[1] - drive.z
  shell(b, parts, p, base, deck, paint)
  block(drive, parts, drive.len / 2, drive.len, 0, 8.13, deck, eave, paint)
  if (roomGable) saddle(room, parts, deck, deck + (white ? 1.36 : 1.03), 5.15, cap, paint)
  else hip(room, room.len, 5.32, deck, 0.42, cap)
  if (driveGable) saddle(drive, parts, eave, top, 5.76, cap, paint)
  else hip(drive, drive.len, 6.61, eave, Math.min(0.61, top - eave), cap)
  // The short living-room roof leaves the high rear return visible
  // on the later additions. Keep its front edge behind the bay.
  const high = top - eave > 1.4
  const inset = high ? 3.88 : red ? 6.38 : 8.54
  const rear = panel(room, west ? -1.83 : -3.27, west ? 8.04 : 6.8, -inset)
  const upper = driveGable ? eave : top
  block(rear, parts, rear.len / 2, rear.len, 0, 15.68 - inset, deck, upper, paint)
  if (red) saddle(panel(rear, 0, 5.87, 0), parts, upper, top, 5.18, cap, paint)
  if (high && near) {
    windowPane(rear, west ? 4.26 : 5.31, upper - 1.87, 3.23, 1.33, 3)
    const side = new Wall(b, ...point(rear, rear.len, 0), ...point(rear, rear.len, -9.17))
    for (const x of [1.75, 5.85]) windowPane(side, x, upper - 1.94, 1.46, 1.36, 2)
    rear.ledge(trim, rear.len / 2, upper - 0.08, rear.len + 0.14, 0.13, 0.21, 0.08)
  }
  const side = face(west ? p.length - 1 : 3)
  const entry = side.len / 2
  const stairs = end || red || id === '0057258' || rust
  if (stairs) {
    entrance(side, entry, deck - 3.07, 1.94, near, access)
    block(side, parts, entry, side.len, 1.22, 1.22, deck - 0.42, deck, paint)
    if (near) {
      windowPane(side, entry, deck - 0.29, 1.31, 1.13, 2)
      side.ledge(cap, entry, deck - 0.37, side.len, 0.08, 1.46, 0.73)
    }
  }
  if (white) for (const pos of [-0.26, 4.27]) {
    const y = b.at(...point(room, pos, 1.26))
    parts.push(volume(room, pos, 1.26, 0.27, 0.27, y - 0.23, y + 5.7))
    if (near) palm(room, pos, 1.26, 5.89, 0.62)
  }
  if (near) {
    approach(drive, drive.len / 2, dx * drive.dx + dz * drive.dz, -dx * drive.dz + dz * drive.dx,
      color, 2.68, id === '0055271')
    if (['0055829', '0058002', '0057702', '0056737', '0056295', '0039690', '0055378'].includes(id) || rust) {
      for (let j = 0; j <= 4; j++)
        drive.ledge(rust ? cap : trim, drive.len / 2, eave - 5.41 + 0.54 * j, 2.66, 0.061, 0.058, 0.079)
      for (let j = 1; j < 3; j++)
        drive.ledge(rust ? cap : trim, drive.len / 2 - 1.32 + 0.88 * j, eave - 4.3, 0.072, 2.19, 0.058, 0.079)
    }
    const shutter = blue || id === '0055271' || id === '0056295' || id === '0057258'
    const u = drive.len / 2
    windowPane(drive, u, eave - 2.48, shutter ? 1.76 : 2.24, 1.94, 2, 0, ivory)
    if (shutter) for (const s of [-1, 1]) {
      drive.ledge(trim, u + s * 1.19, eave - 1.54, 0.45, 1.98, 0.08, 0.05)
      for (let j = 0; j < 14; j++) drive.ledge(iron, u + s * 1.19, eave - 2.39 + j * 0.132, 0.44, 0.027, 0.023, 0.098)
    }
    if (id === '0057249') shrub(drive, drive.len + 0.38, 0.97, 3.11)
    if (id === '0058002' || blue || rust || end) for (const u of [0.64, 4.22]) {
      room.ledge(ivory, u, deck - 1.56, 0.42, 2.16, 0.078, 0.08)
      for (let j = 0; j < 13; j++) room.ledge(0xaba397, u, deck - 2.57 + j * 0.16, 0.42, 0.034, 0.038, 0.13)
    }
    const bay = red || id === '0057258' || id === '0056486' || id === '0050240'
    const x = bay ? west ? 1.48 : 3.43 : 2.44
    windowPane(room, x, deck - 2.63, bay ? 2.68 : 3.02, 2.12, bay ? 2 : 3, 0, trim)
    if (bay || green || end) {
      const flank = face(west ? 0 : 2)
      windowPane(flank, west ? flank.len - 0.78 : 0.78, deck - (green ? 1.91 : 2.63), 1.37, green ? 1.08 : 2.12, 1, 0, trim)
    }
    room.ledge(trim, x, deck - 2.72, bay ? 2.97 : 3.36, 0.16, 0.38, 0.17)
    for (const wall of [room, drive])
      wall.ledge(red ? cap : trim, wall.len / 2, (wall === room ? deck : eave) - 0.07, wall.len, 0.11, 0.14, 0.07)
    if (red) for (const s of [-1, 0, 1]) room.ledge(trim, 0.74 + 0.17 * s, 42.08, 0.061, s ? 0.88 : 1.41, 0.11, 0.08)
    if (end || blue || red || rust || id === '0057258') {
      const flank = face(2)
      const y = rust ? 46.23 : Math.min(top, eave + 0.4)
      const at = Math.min(3.74, flank.len - 0.57)
      flank.ledge(paint, at, (base + y) / 2, 0.79, y - base, 0.74, 0.35)
      flank.ledge(iron, at, y, 0.94, 0.11, 0.93, 0.35)
    }
    if (id === '0057702') {
      room.face('flat', 0x945e4c, 0, base, room.len, deck - 2.75 - base, 0.021)
      for (let y = deck - 2.78; y > base; y -= 0.12) room.ledge(0xc19e83, 2.43, y, room.len, 0.02, 0.029, 0.034)
    }
    if (id === '0057395' || white || id === '0055271' || id === '0058002') {
      for (let y = deck - 0.32; y > base; y -= 0.38) {
        for (const pos of [0.39, 4.48]) room.ledge(0xa39689, pos, y, 0.77, 0.015, 0.016, 0.011)
      }
    }
    if (!white) {
      const h = end || green ? 2.41 : rust || blue ? 1.39 : 0.92
      for (const pos of [0.68, 3.92]) shrub(room, pos, 0.63, h)
      if (blue || end) for (let i = 0; i < 5; i++) shrub(room, 0.48 + i * 0.91, 0.92, 0.94)
    }
    if (!stairs && side.len > 1.34) side.face('flat', 0x564236, entry - 0.52, deck - 3.96, 1.04, 2.17, 0.045)
    if (end) {
      const corner = face(4)
      for (const pos of [1.36, 5.39]) {
        windowPane(corner, pos, 41.99, 1.38, 1.91, 1)
        windowPane(corner, pos, 39.49, 1.38, 1.49, 1)
      }
    }
  }
  lot.top = top
  return recordProfile(lot, parts)
}
