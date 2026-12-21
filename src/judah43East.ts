import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, iron, ivory, panel, point, railing, roundel, shell, shrub, slate, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell, transverseFlight } from './rowHouse'
import { fanlights, pairedRooms, pairDrive, pairEntry, shutters, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'judah' | 'peak' | 'charcoal' | 'pediment' | 'joined' | 'willow' | 'white' | 'screened' |
    'rosette' | 'rose' | 'frost' | 'tile' | 'violet' | 'crest' | 'mist' | 'terra' | 'teal' |
    'aqua' | 'slate' | 'cypress' | 'cross' | 'burgundy' | 'kirkham'
}

const homes = new Map<string, Home>([
  ['0145127', { anchor: -8665.95, count: 4, edge: 2, outline: 'plain', style: 'judah', trim: 0xe6ddd8,
    paint: 0xb3999d, roof: 'flat', eave: 31.86, peak: 32.31, door: 1.56, garage: 4.93, cut: 4.69, reach: 3.73,
    enamel: 0x8f8887, span: 2.58, width: 1.34, recess: 0.54 }],
  ['0127498', { anchor: -8666.72, count: 4, edge: 2, outline: 'plain', style: 'peak', trim: 0x573c36,
    paint: 0xdfd9cb, roof: 'gable', eave: 31.78, peak: 33.37, door: 1.83, garage: 5.69, cut: 5.5, reach: 3.69,
    enamel: 0xadaba4, span: 2.56, width: 1.34, recess: 0.61 }],
  ['0134030', { anchor: -8667.58, count: 4, edge: 2, outline: 'plain', style: 'charcoal', trim: 0xefece4,
    paint: 0xc5c3b6, roof: 'hip', eave: 31.83, peak: 33.25, door: 1.91, garage: 5.64, cut: 5.18, reach: 3.54,
    enamel: 0xe7e3dc, span: 2.54, width: 1.34, recess: 0.6 }],
  ['0127374', { anchor: -8668.41, count: 6, edge: 2, end: 5, outline: 'plain', style: 'pediment', trim: 0x232733,
    paint: 0xe3dbcb, roof: 'flat', eave: 31.9, peak: 32.32, door: 2.09, garage: 6.13, cut: 5.9, reach: 3.96,
    enamel: 0x222632, span: 2.58, width: 1.34, recess: 0.64 }],
  ['0012591', { anchor: -8679.46, count: 29, edge: 26, end: 3, outline: 'plain', style: 'joined', trim: 0xece6e1,
    paint: 0xb998a2, roof: 'flat', eave: 35.57, peak: 36.08, door: 12.94, garage: 7.63, cut: 7.6, reach: 7.68,
    enamel: 0xede5df, span: 2.52, width: 1.34, recess: 0.43 }],
  ['0100458', { anchor: -8667.17, count: 16, edge: 6, end: 11, outline: 'plain', style: 'willow', trim: 0xe7e4dd,
    paint: 0x9fa8ba, roof: 'flat', eave: 32.01, peak: 32.65, door: 0.84, garage: 4.57, cut: 4.21, reach: 6.08,
    enamel: 0xc4c3b9, span: 2.57, width: 1.34, recess: 3.86 }],
  ['0100981', { anchor: -8673.45, count: 12, edge: 6, end: 11, outline: 'plain', style: 'white', trim: 0xececec,
    paint: 0xeee9da, roof: 'flat', eave: 32.04, peak: 32.74, door: 0.86, garage: 4.71, cut: 4.45, reach: 6.06,
    enamel: 0xbdbdc0, span: 2.54, width: 1.34, recess: 3.84 }],
  ['0109277', { anchor: -8668.12, count: 14, edge: 3, end: 8, outline: 'plain', style: 'screened', trim: 0xe9ded6,
    paint: 0xd3c0ab, roof: 'flat', eave: 32.07, peak: 32.73, door: 0.86, garage: 4.37, cut: 3.58, reach: 6.02,
    enamel: 0x754432, span: 2.54, width: 1.34, recess: 3.75 }],
  ['0106308', { anchor: -8682.86, count: 10, edge: 0, end: 3, outline: 'plain', style: 'rosette', trim: 0xece7d9,
    paint: 0xbdb097, roof: 'flat', eave: 32.01, peak: 32.69, door: 0.84, garage: 4.68, cut: 2.7, reach: 6.01,
    enamel: 0xa29481, span: 2.44, width: 1.34, recess: 3.86 }],
  ['0093483', { anchor: -8670.38, count: 12, edge: 6, end: 11, outline: 'plain', style: 'rose', trim: 0x702c3c,
    paint: 0xd9a7ac, roof: 'flat', eave: 32.11, peak: 32.67, door: 0.89, garage: 4.64, cut: 2.3, reach: 6.25,
    enamel: 0x6e303f, span: 2.4, width: 1.34, recess: 3.92 }],
  ['0067099', { anchor: -8684.33, count: 9, edge: 0, end: 4, outline: 'plain', style: 'frost', trim: 0xece9df,
    paint: 0xdfdcd1, roof: 'flat', eave: 31.98, peak: 32.65, door: 0.86, garage: 4.55, cut: 2.6, reach: 6.09,
    enamel: 0x8897a4, span: 2.48, width: 1.34, recess: 3.83 }],
  ['0071955', { anchor: -8671.24, count: 13, edge: 1, end: 5, outline: 'plain', style: 'tile', trim: 0xeae5da,
    paint: 0xc8c2ad, roof: 'flat', eave: 31.96, peak: 32.55, door: 0.86, garage: 4.41, cut: 2.3, reach: 6.11,
    enamel: 0x87857c, span: 2.47, width: 1.34, recess: 3.63 }],
  ['0108867', { anchor: -8672.06, count: 12, edge: 1, end: 6, outline: 'plain', style: 'violet', trim: 0xf1eee6,
    paint: 0xcfd3e1, roof: 'flat', eave: 31.93, peak: 32.53, door: 0.86, garage: 4.54, cut: 2.3, reach: 6.12,
    enamel: 0x252432, span: 2.49, width: 1.34, recess: 3.88 }],
  ['0095637', { anchor: -8687.02, count: 12, edge: 0, end: 4, outline: 'plain', style: 'crest', trim: 0xece5db,
    paint: 0x9ea6a1, roof: 'flat', eave: 31.98, peak: 32.62, door: 0.86, garage: 4.55, cut: 2.4, reach: 5.97,
    enamel: 0x71776f, span: 2.6, width: 1.34, recess: 3.74 }],
  ['0106152', { anchor: -8687.5, count: 11, edge: 0, end: 4, outline: 'plain', style: 'mist', trim: 0xe6e3df,
    paint: 0xbecbd6, roof: 'flat', eave: 32.02, peak: 32.64, door: 0.86, garage: 4.2, cut: 2.3, reach: 6.18,
    enamel: 0x848d96, span: 2.5, width: 1.34, recess: 3.78 }],
  ['0052132', { anchor: -8688.27, count: 14, edge: 0, end: 5, outline: 'plain', style: 'terra', trim: 0xefe4db,
    paint: 0xc99686, roof: 'flat', eave: 32.01, peak: 32.66, door: 0.87, garage: 4.53, cut: 2.8, reach: 6.23,
    enamel: 0xb8947c, span: 2.41, width: 1.34, recess: 3.87 }],
  ['0098254', { anchor: -8689.04, count: 11, edge: 0, end: 4, outline: 'plain', style: 'teal', trim: 0x2e736e,
    paint: 0xd2dbe1, roof: 'flat', eave: 32.11, peak: 32.65, door: 0.84, garage: 4.71, cut: 5.6, reach: 6.36,
    enamel: 0x5b4033, span: 2.48, width: 1.34, recess: 3.83 }],
  ['0052552', { anchor: -8689.07, count: 8, edge: 0, end: 3, outline: 'plain', style: 'aqua', trim: 0xe8e8e4,
    paint: 0xe3e0d9, roof: 'gable', eave: 32.48, peak: 33.86, door: 6.31, garage: 2.51, cut: 2.82, reach: 5.93,
    enamel: 0x218594, span: 2.56, width: 1.34, recess: 2.38 }],
  ['0129877', { anchor: -8690.32, count: 6, edge: 0, end: 3, outline: 'plain', style: 'slate', trim: 0xebe5d7,
    paint: 0x616476, roof: 'hip', eave: 32.52, peak: 33.62, door: 5.98, garage: 2.75, cut: 2.89, reach: 5.89,
    enamel: 0x746c5e, span: 2.69, width: 1.34, recess: 2.36 }],
  ['0081891', { anchor: -8690.8, count: 6, edge: 0, end: 3, outline: 'plain', style: 'cypress', trim: 0xeee9db,
    paint: 0xe2d9c3, roof: 'hip', eave: 32.46, peak: 33.74, door: 0.94, garage: 4.73, cut: 4.8, reach: 5.24,
    enamel: 0x99a389, span: 2.62, width: 1.34, recess: 3.93 }],
  ['0090220', { anchor: -8693.81, count: 8, edge: 0, outline: 'plain', style: 'cross', trim: 0x975951,
    paint: 0xc5aa8e, roof: 'hip', eave: 32.72, peak: 33.39, door: 0.89, garage: 4.21, cut: 3.1, reach: 4.43,
    enamel: 0x7b4134, span: 2.51, width: 1.34, recess: 3.92 }],
  ['0086925', { anchor: -8694.75, count: 6, edge: 0, end: 3, outline: 'plain', style: 'burgundy', trim: 0x222833,
    paint: 0x989687, roof: 'hip', eave: 32.55, peak: 33.94, door: 0.88, garage: 4.49, cut: 2.4, reach: 4.55,
    enamel: 0x71312d, span: 2.56, width: 1.34, recess: 3.83 }],
  ['0068815', { anchor: -8695.23, count: 4, edge: 0, outline: 'plain', style: 'kirkham', trim: 0xefe8d7,
    paint: 0xd7c4b0, roof: 'hip', eave: 32.49, peak: 33.62, door: 0.88, garage: 4.17, cut: 3.7, reach: 4.61,
    enamel: 0x9c8573, span: 2.6, width: 1.34, recess: 3.87 }],
])

const clay = 0x95523e

function judah(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { eave, style, trim } = h
  const { w, l, r } = pairedRooms(b, lot, parts, { ...h, project: 'right' }, style === 'peak' ? clay : 0x4b4644, h.paint, 'hip')
  if (!near) return
  pairDrive(w, h, style === 'pediment' ? ivory : h.enamel, style === 'charcoal' ? 4 : 0)
  pairEntry(w, h, style === 'peak' ? 'point' : 'round')
  windowPane(l, l.len / 2, eave - 2.21, 1.89, 1.63, 2, 0.084, ivory)
  windowPane(r, r.len / 2, eave - 2.34, 2.12, 1.76, 2, 0.064, trim)
  if (style === 'pediment' || style === 'peak') {
    for (const u of [0.51, r.len - 0.51]) b.rod(ivory, r.pt(u, eave - 0.37, 0.17), r.pt(r.len / 2, eave + 0.16, 0.17), 0.12)
    railing(r, r.len / 2, eave - 2.55, 2.38, 0.26, iron)
    railing(l, l.len / 2, eave - 2.45, 1.99, 0.21, iron)
  } else if (style === 'judah') {
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    for (const u of [1.76, 5.27, 8.19, 10.67]) windowPane(side, u, eave - 2.32, u === 10.67 ? 2.26 : 1.29, 1.54, 2, 0.062, trim)
    windowPane(side, 3.61, eave - 5.18, 2.36, 1.35, 2, 0.068, trim)
    arch(side, 9.65, eave - 5.24, 0.73, 1.26, 0.39, 0.067, trim, slate)
    w.ledge(ivory, l.len / 2, h.peak - 0.28, l.len, 0.11, 0.27, 0.06)
  }
}

function flight(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, door, recess = 0, style, paint } = h
  const y = eave - 2.94
  const color = ['screened', 'tile', 'crest', 'violet', 'terra'].includes(style) ? 0x99584a : 0xb0a397
  avenueSteps(panel(w, 0, w.len, -recess), h, y, 3.84, recess, near, access, -1, color)
  block(w, parts, door, h.width + 0.18, -0.89, recess - 0.77, y + 2.39, eave, paint)
  if (near && (style === 'frost' || style === 'rose' || style === 'mist' || style === 'burgundy')) {
    const entry = panel(w, 0, w.len, -recess)
    arch(entry, door, y, 0.61, 1.89, 0.38, 0.11, paint, iron)
    for (let j = -4; j <= 4; j++) entry.ledge(0x7b7575, door + 0.13 * j, y + 1, 0.028, 2, 0.04, 0.174)
  }
}

// One survey polygon covers a low olive house and the pink three-story
// neighbor. Keep the old rear return and split the two street elevations.
function joined(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const p = lot.p, w = new Wall(b, ...p[26], ...p[3])
  const west = { ...h, paint: 0xafa48d, door: 0.82, garage: 4.31, cut: 4.05, span: 2.57,
    recess: 3.87, enamel: 0x63302c, eave: 31.67, peak: 32.19 }
  const pt = (u: number, v: number) => point(w, u, v)
  shell(b, parts, [pt(0, 0), pt(0.09, 0), pt(0.09, -3.87), pt(1.55, -3.87), pt(1.55, 0),
    pt(6.26, 0), pt(6.26, -13.5), ...p.slice(14, 26)], lot.base - 1, west.eave, west.paint)
  flight(w, parts, west, near, access)
  const panels = bay(w, [[2.04, -0.02],[2.04, 0.5],[2.85, 0.82],[3.66, 0.97],[4.47, 0.97],[5.28, 0.82],
    [6.09, 0.5],[6.09, -0.02]], 28.62, west.eave, west.paint, parts).slice(1, -1)
  roomRoof(panel(w, 1.55, 6.27, 1.01), parts, west, 'hip', clay, west.peak, 2.9)
  shell(b, parts, [pt(6.26, 0),pt(12.21, 0),pt(12.21, -0.43),pt(13.67, -0.43),pt(13.67, 0),...p.slice(3, 14),
    pt(6.26, -13.5)], lot.base - 1, h.eave, h.paint)
  const top = projection(w, parts, 9.96, 7.34, 32.22, h.eave, h.paint)
  roomRoof(top, parts, h, 'flat')
  transverseFlight(w, { ...h, door: 7.97, width: 2.04 }, parts, 29.07, 12.38, 9.12, 0.12, false, near, access)
  if (!near) return
  pairDrive(w, west, 0x989088, 4, 0x935a4e)
  for (const f of panels) windowPane(f, f.len / 2, 29.23, f.len - 0.046, 1.88, 1, 0.041, 0x762e31)
  pairEntry(w, h, 'bars')
  pairDrive(w, h, h.enamel, 0)
  windowPane(w, 11.73, 29.65, 2.52, 1.66, 3, 0.056)
  for (const u of [1.89, 5.58]) windowPane(top, u, 32.87, 2.68, 1.94, 3, 0.034)
}

function bow(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, eave, paint, trim, garage: x, peak } = h
  const picture = ['white','rose','tile','crest','terra'].includes(style)
  const crown = ['rosette','frost','violet','teal'].includes(style)
  const cap = ['white','tile','terra','mist'].includes(style)
  const span = style === 'rose' ? 4.51 : 4.67
  const edges = picture ? [0, 0.19, 0.81, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1]
  const profile: Point[] = [[x - span / 2, -0.06]]
  for (const t of edges) profile.push([x + span * (t - 0.5), 0.47 + 0.61 * Math.sin(Math.PI * t)])
  profile.push([x + span / 2, -0.06])
  const faces = bay(w, profile, eave - 3.17, eave, paint, parts).slice(1, -1)
  const rim = panel(w, x - span / 2, x + span / 2, 1.12)
  roomRoof(panel(w, 1.58, w.len, 0), parts, h, 'flat', paint, peak - 0.16)
  roomRoof(rim, parts, h, cap ? 'hip' : 'flat', cap ? clay : paint, peak, 3.54)
  if (style === 'violet' || style === 'teal' || style === 'willow') {
    for (const u of [1.99, w.len - 0.5]) roomRoof(panel(w,u-0.48,u+0.48, 0.37), parts, h, 'hip', clay, peak - 0.15, 1.76)
  }
  if (style === 'willow') {
    for (const x of [2.85, 6.16]) yardFence(w, parts, x, 5.42, near, 0x755e48, 0.96)
  }
  if (!near) return
  const floor = eave - 2.66
  for (const [i, f] of faces.entries()) {
    const mid = f.len / 2, central = picture && i === 1
    windowPane(f, mid, floor + 0.36, f.len - (central ? 0.19 : 0.12), 1.65,
      central ? style === 'crest' ? 3 : style === 'rose' ? 1 : 2 : 1, 0.043, trim)
    if (crown) {
      arch(f, mid, floor + 2.02, mid - 0.09, 0.28, 0.28, 0.075, paint, style === 'frost' ? 0x9caec1 : paint)
      if (style === 'teal') f.ledge(trim, mid, floor + 2.27, 0.21, 0.21, 0.07, 0.159)
      else if (style !== 'violet') roundel(f, mid, floor + 2.27, 0.101, 9, 0.137)
    }
    f.ledge(style === 'frost' ? 0x92a6b5 : paint, mid, eave, f.len + 0.04, 0.114, 0.16, 0.07)
  }
  if (style === 'rose' || style === 'crest') {
    roundel(rim, span / 2, eave - 0.22, 0.19, 12, 0.12)
    if (style === 'rose') for (const u of [1.31, 3.36]) rim.ledge(trim, u, eave - 0.21, 0.11, 0.42, 0.12, 0.094)
  }
  if (style === 'violet') for (const u of [1.06, 2.34, 3.62]) roundel(rim, u, eave + 0.14, 0.19, 6, 0.14)
  if (style === 'rose') {
    for (const s of [-1, 1]) roundel(rim, span / 2 + s * 0.35, eave - 0.22, 0.14, 9, 0.11)
  }
  if (style === 'terra') railing(rim, span / 2, floor + 0.13, 3.58, 0.31, iron)
}

// A short lower stoop turns behind the screen at the right of the garage.
// Keep a separate, straight approach in front of the garage itself.
function shortTurn(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { garage, eave, peak, style, paint } = h, aqua = style === 'aqua'
  const tile = aqua ? 0x337987 : 0x555152
  const front = projection(w, parts, garage, 4.14, eave - 3.24, eave, paint)
  roomRoof(w, parts, h, 'hip', 0x534f4b, peak - 0.17)
  roomRoof(front, parts, { ...h, paint: tile }, h.roof, tile, peak, 3.84)
  block(w, parts, h.door, 1.76, 0.04, 2.57, eave - 0.67, eave, paint)
  const lower = aqua ? 27.35 : 27.17
  transverseFlight(w, h, parts, lower, aqua ? 4.09 : 4.13, h.door - 0.78, 1.62, false, near, access, eave - 3.04)
  if (!near) return
  const mid = h.door - 0.02
  w.ledge(paint, mid, lower - 0.01, 1.59, 1.61, 0.12, 3.19)
  for (let j = 0; j < 9; j++) {
    const y = 1.81 + (8 - j) * 0.21
    w.ledge(paint, mid - 0.66, lower + y / 2 - 1.08, 0.13, y, 0.19, 0.1 + j * 0.182)
  }
  const y = pairDrive(w, h, aqua ? h.enamel : 0x59514e, 0)
  windowPane(front, 2.07, eave - 2.73, aqua ? 1.76 : 2.48, 2.04, 3, 0.072)
  if (aqua) {
    shutters(front, eave - 2.63, 1.76, 0x29929c, true)
    for (const s of [-1, 1]) {
      roundel(w, garage + s * 0.59, y + 1.71, 0.19, 4, 0.18)
      for (let i = 0; i < 3; i++)
        w.ledge(ivory, garage + s * (0.22 + 0.34 * i), y + 0.89, 0.026, 1.21, 0.051, 0.18)
    }
    shrub(w, w.len - 0.45, 1.12, 1.46)
  } else balcony(front, 2.68, eave - 2.77, iron, true)
}

function southern(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { door, garage, style, eave, trim, paint } = h, end = style === 'kirkham'
  const cap = panel(w, door + 0.68, w.len, 0.42)
  roomRoof(cap, parts, h, 'hip', end ? 0x4a4343 : style === 'burgundy' ? 0x654940 : 0x665853, h.peak, end ? 2.46 : 3.9)
  if (style === 'cross' || style === 'cypress')
    block(w, parts, 3.87, 5.72, -4.47, 5.49, eave, 34.74, paint, 0x585450)
  if (!near) return
  if (style === 'cross' || end) {
    for (const u of [2.96, 5.26]) windowPane(w, u, eave - 2.75, 1.52, 2.19, 2, 0.061, end ? ivory : 0xdecdbf)
    balcony(panel(w, 1.56, 6.67, 0), 5.26, eave - 2.79, trim, true)
  } else {
    windowPane(w, garage, eave - 2.51, 3.22, 2.12, 3, 0.065, trim)
    if (style === 'cypress') {
      for (const u of [2.44, 6.91]) {
        w.ledge(0x75614a, u, eave - 5.62, 1.36, 0.86, 1.42, 1.21)
        for (let j = 0; j < 3; j++) w.b.solid('crown', 0x334329, ...w.pt(u, eave - 4.52 + j * 1.22, 1.19), 1.73 - j * 0.32, 2.64, 1.38)
      }
    }
  }
  if (end) for (const side of [-1, 1]) shrub(w, garage + 2.18 * side, 1.51, 1.72)
  if (style === 'burgundy') shrub(w, garage + 2.28, 1.51, 0.72)
}

export const judah43EastSite = (id: string) => homes.has(id)

export function judah43East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id)
  if (!h || h.anchor !== lot.p[0][0] || h.count !== lot.p.length) return
  const parts: Part[] = []
  const { style, paint, enamel, garage, span, eave } = h
  if (['judah', 'peak', 'charcoal', 'pediment'].includes(style)) judah(b, lot, parts, h, near)
  else if (style === 'joined') joined(b, lot, parts, h, near, access)
  else {
    const w = streetShell(b, lot, parts, h)
    if (style === 'aqua' || style === 'slate') shortTurn(w, parts, h, near, access)
    else {
      flight(w, parts, h, near, access)
      if (h.roof === 'hip') southern(w, parts, h, near)
      else bow(w, parts, h, near)
      if (near) {
        const y = pairDrive(w, h, ['cross','screened','violet'].includes(style) ? 0xaea398 : enamel, style === 'white' ? 3 : 0)
        if (style === 'rose') fanlights(w, h, y, 2)
        if (style === 'burgundy') garageArch(w, garage, span, y, paint)
        if (style === 'willow' || style === 'mist') {
          for (const s of [-1, 1]) windowPane(w, garage + s * 0.57, y + 0.36, 0.96, 1.64, 2, 0.14, enamel)
        }
        if (style === 'crest') {
          w.ledge(enamel, garage, y + 1.13, span, 2.18, 0.04, 0.147)
          w.ledge(iron, garage, y + 1.76, 1.41, 0.34, 0.044, 0.19)
          w.ledge(iron, garage, y + 1.11, 0.027, 2.23, 0.03, 0.18)
        }
        if (['frost', 'cypress', 'kirkham'].includes(style)) {
          for (let j = 0; j <= 4; j++) w.ledge(ivory, garage, y + j * 0.55, span, 0.08, 0.048, 0.148)
          const columns = style === 'frost' ? 3 : 2
          for (let j = 1; j < columns; j++)
            w.ledge(ivory, garage + span * (j / columns - 0.5), y + 1.1, 0.072, 2.21, 0.054, 0.148)
        }
        if (['violet','crest','tile'].includes(style))
          for (const s of [-1, 1]) shrub(w, garage + s * 2.03, 1.19, 0.58)
        if (['rosette', 'frost', 'mist', 'terra'].includes(style)) {
          const u = garage + span / 2 + 0.55
          w.ledge(iron, u, y + 1.11, 0.93, 2.22, 0.066, 0.058)
          w.ledge(enamel, u, y + 1.09, 0.82, 2.18, 0.064, 0.12)
          if (style === 'frost') arch(w, u, y + 1.48, 0.29, 0.16, 0.26, 0.17, enamel, slate)
        }
        if (style === 'white') w.ledge(0x932524, garage, eave - 3.45, 0.26, 0.18, 0.051, 0.06)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}

// Pull displaced trees off the garage doors, stairs and driveway cuts.
export function judah43Tree([x, z]: Point): Point {
  if (x === -8684.8 && z === 2209.2) return [-8684.8, 2210.35]
  if (x === -8686.4 && z === 2223.6) return [-8686.4, 2224.99]
  if (x === -8686.7 && z === 2228.7) return [-8686.7, 2229.96]
  if (x === -8683.2 && z === 2234.5) return [-8684.18, 2233.02]
  if (x === -8687.5 && z === 2272.4) return [-8689.15, 2275.68]
  if (x === -8697.1 && z === 2330.1) return [-8696.18, 2331.39]
  return [x, z]
}
