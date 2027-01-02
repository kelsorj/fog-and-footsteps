import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, archedLight, bay, iron, ivory, panel, point, railing, shrub, tileEdge, volume, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, projection, stoop } from './surveyDetails'
import { avenueSteps, roomRoof, streetShell } from './rowHouse'
import { fanlights, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'turret' | 'tudor' | 'ochre' | 'blue' | 'white' | 'picture' | 'pearl' | 'taupe' |
    'sage' | 'sand' | 'red' | 'burgundy' | 'mansard' | 'dormer' | 'tile' | 'cream' |
    'yellow' | 'clay' | 'crest' | 'timber'
}

const homes = new Map<string, Home>([
  ['0072046', { anchor: -8683.77, count: 9, edge: 7, outline: 'plain', style: 'turret', trim: 0x504438,
    paint: 0xc8be9e, roof: 'gable', eave: 30.44, peak: 32.09, door: 5.31, garage: 2.11, cut: 2.6, reach: 11.91,
    enamel: 0xd8d1c9, span: 2.78, width: 1.34, recess: 0 }],
  ['0072528', { anchor: -8682.7, count: 5, edge: 4, outline: 'plain', style: 'tudor', trim: 0x2d3031,
    paint: 0xe6e1d4, roof: 'gable', eave: 30.61, peak: 32.52, door: 2.69, garage: 5.24, cut: 6.01, reach: 12.26,
    enamel: 0x392e2e, span: 2.22, width: 1.34, recess: 0 }],
  ['0072127', { anchor: -8700.97, count: 5, edge: 3, outline: 'plain', style: 'ochre', trim: 0x694436,
    paint: 0xcc8244, roof: 'gable', eave: 30.86, peak: 32.79, door: 1.16, garage: 5.04, cut: 6.06, reach: 12.32,
    enamel: 0x7c422d, span: 2.49, width: 1.34, recess: 0 }],
  ['0072078', { anchor: -8685.1, count: 5, edge: 0, outline: 'plain', style: 'blue', trim: 0x57729d,
    paint: 0xe0e4f0, roof: 'gable', eave: 31.54, peak: 33.02, door: 1.22, garage: 5.39, cut: 5.78, reach: 12.31,
    enamel: 0x375986, span: 2.54, width: 1.34, recess: 0 }],
  ['0117611', { anchor: -8698.9, count: 12, edge: 6, end: 9, outline: 'plain', style: 'white', trim: 0xcccac4,
    paint: 0xe1dfd8, roof: 'flat', eave: 31.58, peak: 32.11, door: 6.88, garage: 3.07, cut: 3.8, reach: 13.12,
    enamel: 0xd8d5cd, span: 2.36, width: 1.34, recess: 0 }],
  ['0118301', { anchor: -8689.57, count: 11, edge: 7, end: 9, outline: 'plain', style: 'picture', trim: 0x7e493c,
    paint: 0xd7cbbb, roof: 'flat', eave: 31.64, peak: 32.12, door: 6.88, garage: 3.1, cut: 4.8, reach: 12.88,
    enamel: 0x6e4538, span: 2.64, width: 1.34, recess: 0 }],
  ['0116823', { anchor: -8688.22, count: 12, edge: 0, end: 3, outline: 'plain', style: 'pearl', trim: 0xe7e3db,
    paint: 0xe2deda, roof: 'flat', eave: 31.62, peak: 32.17, door: 7, garage: 3.11, cut: 3.6, reach: 12.97,
    enamel: 0xd4d4cf, span: 2.39, width: 1.34, recess: 0 }],
  ['0114745', { anchor: -8689.07, count: 12, edge: 0, end: 3, outline: 'plain', style: 'taupe', trim: 0xeeeae3,
    paint: 0xb5a8a0, roof: 'flat', eave: 31.61, peak: 32.15, door: 6.95, garage: 3.21, cut: 3.7, reach: 13.1,
    enamel: 0x99918d, span: 2.29, width: 1.34, recess: 0 }],
  ['0101051', { anchor: -8689.71, count: 9, edge: 0, end: 2, outline: 'plain', style: 'sage', trim: 0xeae5de,
    paint: 0xc8ccaf, roof: 'flat', eave: 31.65, peak: 32.13, door: 6.91, garage: 3.11, cut: 3.2, reach: 12.95,
    enamel: 0x4a4a44, span: 2.29, width: 1.34, recess: 0 }],
  ['0065254', { anchor: -8702.65, count: 10, edge: 4, end: 7, outline: 'plain', style: 'sand', trim: 0x473b36,
    paint: 0xdec9ab, roof: 'flat', eave: 31.65, peak: 32.16, door: 6.72, garage: 3.17, cut: 3.5, reach: 13.05,
    enamel: 0xccc2b6, span: 2.44, width: 1.34, recess: 0 }],
  ['0043265', { anchor: -8690.36, count: 19, edge: 15, end: 0, outline: 'plain', style: 'red', trim: 0x6e342b,
    paint: 0xa94e40, roof: 'flat', eave: 35.23, peak: 35.54, door: 6.38, garage: 3.05, cut: 3.2, reach: 12.9,
    enamel: 0xc9c8c0, span: 2.6, width: 1.34, recess: 0.91 }],
  ['0093125', { anchor: -8691.64, count: 13, edge: 0, end: 2, outline: 'plain', style: 'burgundy', trim: 0x6e292b,
    paint: 0xddc7a6, roof: 'flat', eave: 31.66, peak: 32.09, door: 6.96, garage: 3.03, cut: 2.7, reach: 12.81,
    enamel: 0x692d2c, span: 2.59, width: 1.34, recess: 0 }],
  ['0071551', { anchor: -8714.52, count: 8, edge: 6, outline: 'plain', style: 'mansard', trim: 0xf3ede4,
    paint: 0xdecec2, roof: 'slope', eave: 30.69, peak: 33.86, door: -0.77, garage: 2.94, cut: 2.1, reach: 12.55,
    enamel: 0x995038, span: 2.46, width: 1.34, recess: 0 }],
  ['0137300', { anchor: -8700.22, count: 6, edge: 3, outline: 'plain', style: 'dormer', trim: 0xc8d4d2,
    paint: 0xb6c5c7, roof: 'hip', eave: 30.74, peak: 32.82, door: 5.61, garage: 0, cut: 0, reach: 15.7,
    enamel: 0x999485, span: 0, width: 1.34, recess: 0 }],
  ['0099744', { anchor: -8694.41, count: 15, edge: 0, end: 2, outline: 'plain', style: 'tile', trim: 0x5a342a,
    paint: 0xe4d3b6, roof: 'flat', eave: 31.72, peak: 32.12, door: 6.87, garage: 3.03, cut: 4.0, reach: 13.05,
    enamel: 0xba9079, span: 2.42, width: 1.34, recess: 0 }],
  ['0049755', { anchor: -8694.99, count: 9, edge: 0, end: 2, outline: 'plain', style: 'cream', trim: 0xe5e2db,
    paint: 0xe7e2d7, roof: 'flat', eave: 31.68, peak: 32.11, door: 6.88, garage: 3.02, cut: 3.5, reach: 12.78,
    enamel: 0xded8d2, span: 2.46, width: 1.34, recess: 0 }],
  ['0037647', { anchor: -8696.07, count: 12, edge: 0, end: 5, outline: 'plain', style: 'yellow', trim: 0xe8e6de,
    paint: 0xe8d59c, roof: 'flat', eave: 31.58, peak: 32.06, door: 6.83, garage: 3.79, cut: 3.9, reach: 13.04,
    enamel: 0xc6b394, span: 2.09, width: 1.34, recess: 0 }],
  ['0085584', { anchor: -8696.86, count: 7, edge: 0, end: 2, outline: 'plain', style: 'clay', trim: 0x373335,
    paint: 0xe6e6e2, roof: 'flat', eave: 31.72, peak: 32.14, door: 6.95, garage: 3.16, cut: 3.7, reach: 13.12,
    enamel: 0xbbb8ae, span: 2.31, width: 1.34, recess: 0 }],
  ['0103282', { anchor: -8697.72, count: 13, edge: 0, end: 4, outline: 'plain', style: 'crest', trim: 0xe8e6df,
    paint: 0xb9b9b5, roof: 'gable', eave: 31.64, peak: 32.88, door: 6.56, garage: 3.02, cut: 5.1, reach: 12.65,
    enamel: 0xb2ada4, span: 2.44, width: 1.34, recess: 0 }],
  ['0121537', { anchor: -8707.01, count: 6, edge: 4, outline: 'plain', style: 'timber', trim: 0x694139,
    paint: 0x86807a, roof: 'gable', eave: 34.11, peak: 36.52, door: 6.21, garage: 2.33, cut: 2.7, reach: 10.36,
    enamel: 0x334863, span: 2.69, width: 1.34, recess: 0 }],
])

const clay = 0x95513b

// The landing is behind the bay. Fit each walk to the short return in
// the footprint, including the narrower slanted one near the church.
function sideFlight(b: Batch, lot: Building, h: Home, near: boolean, access?: Access) {
  const e = h.style === 'mansard' ? 4 : h.end! + 1
  const entry = new Wall(b, ...lot.p[e], ...lot.p[(e + 1) % lot.p.length])
  const floor = h.eave - (h.style === 'mansard' ? 2.64 : 2.76)
  const pale = ['sand', 'yellow', 'clay', 'crest', 'mansard'].includes(h.style)
  const u = entry.len / 2, width = entry.len - 0.06
  const depth = Math.hypot(lot.p[e][0] - lot.p[e - 1][0], lot.p[e][1] - lot.p[e - 1][1])
  avenueSteps(entry, { ...h, door: u, width }, floor, 3.89, depth, near, access,
    h.style === 'mansard' ? -1 : 1, pale ? 0xb2a08b : 0x9d4034)
  if (!near) return
  windowPane(entry, u, floor + 0.83, 0.78, 1.24, 2, 0.058, h.trim)
  if (['cream', 'tile', 'sand', 'burgundy'].includes(h.style))
    for (let j = -4; j <= 4; j++) entry.ledge(iron, u + j * 0.12, floor + 1.16, 0.029, 2.32, 0.03, 0.18)
}

function frontFlight(w: Wall, h: Home, floor: number, near: boolean, access?: Access) {
  const { door, width, paint, style } = h, brown = style === 'ochre'
  stoop(w, door, width, floor, 3.89, near, access, brown ? 0x92492d : 0xa29b90)
  if (!near) return
  driveway(w, door, door, h.reach, 0xb3a79b, width)
  w.ledge(style === 'blue' ? h.enamel : iron, door, floor + 1.08, 1.02, 2.16, 0.07, 0.069)
  windowPane(w, door, floor + 1, 0.69, 0.91, 2, 0.112, h.trim)
  for (const s of [-1, 1]) {
    const x = door + s * (width / 2 + 0.05)
    const low = w.b.at(...point(w, x, 4.99))
    for (let j = 0; j < 16; j++) {
      const t = (j + 0.5) / 16, dy = (floor - low) * (1 - t)
      const y = low + dy
      if (brown || style === 'turret') w.ledge(paint, x, low + dy / 2 + 0.28, 0.15, dy + 1.17, 0.25, 1.1 + t * 3.89)
      else w.ledge(iron, x, y + 0.46, 0.027, 0.96, 0.03, 1.1 + t * 3.89)
    }
    w.b.rod(iron, w.pt(x, floor + 0.92, 1.1), w.pt(x, low + 0.92, 4.99), 0.047)
  }
}

// 43rd faces a planted bed and one flight. The paired drives are on Irving.
function corner(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { paint, trim, eave } = h
  const side = new Wall(w.b, ...lot.p[0], ...lot.p[1])
  const sideBay = projection(side, parts, 1.99, 3.47, eave - 3.04, eave, paint)
  const endBay = projection(panel(side, 11.73, 17.95, 0.42), parts, 3.27, 3.03, eave - 3.04, eave, paint)
  for (const face of [sideBay, endBay]) roomRoof(face, parts, h, 'hip', clay, eave + 1.12, 3.14)
  roomRoof(panel(w, 0, 5.56, 0.16), parts, h, 'gable', clay, h.peak - 0.39, 5.48)
  const turret = new Wall(w.b, ...lot.p[8], ...lot.p[0])
  const facets = bay(turret, [[0, -0.23], [0.03, 0.54], [0.74, 0.99], [1.61, 0.99], [2.38, 0.55], [2.42, -0.21]],
    eave - 3.45, eave + 0.67, paint, parts)
  const apex = turret.pt(1.21, h.peak, -0.17)
  for (const face of facets) w.b.triangle('flat', clay, apex, face.pt(0, eave + 0.67), face.pt(face.len, eave + 0.67))
  parts.push(volume(turret, 1.21, -0.12, 0.34, 0.33, eave, h.peak))
  frontFlight(w, h, eave - 2.89, near, access)
  if (!near) return
  for (const f of [facets[1], facets[2]]) {
    windowPane(f, f.len / 2, eave - 2.57, 0.52, 1.57, 1, 0.068, trim)
    f.ledge(paint, f.len / 2, eave - 0.95, f.len + 0.07, 0.12, 0.28, 0.11)
  }
  for (const [garage, cut] of [[2.04, 1.91], [5.44, 5.59]]) {
    const base = pairDrive(side, { ...h, garage, cut, reach: 7.17 }, 0xaaa59e, 3)
    for (const d of [-0.5, -0.17, 0.17, 0.5]) side.ledge(0xece4d4, garage + d * h.span, base + 1.08, 0.048, 2.18, 0.05, 0.121)
  }
  for (const f of [sideBay, endBay]) archedLight(f, f.len / 2, eave - 2.53, 2.27, trim, true)
  for (const x of [5.14, 7.81]) windowPane(side, x, eave - 2.33, x > 7 ? 1.68 : 1.14, 1.61, 2, 0.06, trim)
  archedLight(w, 2.01, eave - 2.47, 2.54, trim, true)
  railing(w, 2.01, eave - 2.68, 2.91, 0.46, iron)
  w.ledge(paint, 2.01, eave - 2.76, 3.15, 0.16, 0.57, 0.22)
  windowPane(w, 2.02, eave - 4.87, 1.27, 1.46, 2, 0.06, trim)
  windowPane(w, 4.09, eave - 2.43, 0.43, 1.71, 1, 0.061, trim)
  for (let i = 0; i < 6; i++) shrub(w, 0.48 + i * 0.65, 2.16, 1.13)
}

function gables(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, garage, paint, trim, eave, peak, door } = h, blue = style === 'blue', dark = style === 'tudor'
  const floor = eave - 2.73
  frontFlight(w, h, floor, near, access)
  const face = projection(w, parts, garage, 3.76, floor - 0.11, eave, paint)
  roomRoof(face, parts, h, 'gable', dark ? 0x67554a : clay, peak, 4.78)
  roomRoof(panel(w, 0, 3.15, 0.47), parts, h, 'hip', clay, eave + 0.72, 3.14)
  if (dark) roomRoof(panel(w, 0, 2.17, 0.48), parts, h, 'gable', iron, eave + 0.91, 2.44)
  if (!near) return
  const y = pairDrive(w, h, blue ? 0x51618c : dark ? 0xb4a99b : h.enamel, blue ? 2 : 0)
  if (blue) {
    for (const u of [1.16, 2.57]) archedLight(face, u, floor + 0.42, 1.19, trim)
    arch(w, door, floor, 0.66, 1.89, 0.65, 0.21, trim, 0x414258, true)
    w.ledge(trim, garage, floor + 0.06, 3.81, 0.095, 0.24, 0.59)
    windowPane(w, 2.83, floor + 0.49, 0.47, 1.59, 1, 0.041, trim)
  } else {
    archedLight(face, 1.88, floor + 0.34, 2.45, trim, dark)
    if (dark) {
      railing(face, 1.88, floor + 0.08, 2.89, 0.36, trim)
      face.ledge(trim, 1.88, floor, 3.18, 0.16, 0.47, 0.22)
      for (let j = 0; j < 7; j++) {
        const x = 0.19 + 0.4 * j
        w.b.rod(trim, w.pt(x, floor + 1.36, 0.15), w.pt(x + (j % 2 ? -0.23 : 0.23), floor + 2.11, 0.15), 0.073)
      }
      for (const s of [-1, 1]) {
        w.b.rod(trim, w.pt(1.09, eave + 0.86, 0.6), w.pt(1.09 + s * 0.63, eave, 0.6), 0.064)
        face.ledge(trim, 1.88 + s * 1.46, floor + 1.13, 0.34, 1.37, 0.1, 0.11)
      }
      for (const level of [1.36, 2.11]) w.ledge(trim, 1.44, floor + level, 2.92, 0.083, 0.09, 0.15)
      windowPane(w, 0.99, floor - 1.76, 0.81, 1.19, 2, 0.062, trim)
      w.ledge(trim, garage, y + 1.08, 0.067, 2.16, 0.04, 0.13)
    } else {
      windowPane(w, 2.63, floor + 0.52, 1.03, 1.59, 2, 0.056, trim)
      for (const x of [2.94, 6.49]) shrub(w, x, 0.85, 1.05)
    }
  }
}

function bows(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { eave, peak, paint, trim, style } = h
  const wide = ['picture', 'sand', 'tile'].includes(style), yellow = style === 'yellow'
  const span = wide ? 4.88 : 4.45, u = w.len / 2
  const t = wide ? [0, 0.21, 0.79, 1] : yellow ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.19, 0.36, 0.64, 0.81, 1]
  const profile: Point[] = [[u - span / 2, -0.04]]
  for (const x of t) profile.push([u + span * (x - 0.5), yellow ? 0.81 : 0.45 + 0.58 * Math.sin(x * Math.PI)])
  profile.push([u + span / 2, -0.04])
  const faces = bay(w, profile, eave - 2.91, eave, paint, parts).slice(1, -1)
  const paper = ['white', 'picture', 'sage', 'pearl', 'taupe', 'sand'].includes(style)
  roomRoof(w, parts, h, 'flat')
  const rim = panel(w, u - span / 2, u + span / 2, 1.08)
  if (yellow) {
    block(w, parts, u, span + 0.12, 0.91, 0.94, eave, eave + 0.19, paint)
    if (near) tileEdge(panel(w, u - span / 2, u + span / 2, 0.88), eave + 0.16)
  } else if (style !== 'cream') roomRoof(rim, parts, h, 'hip', paper ? 0x635343 : clay, peak + 0.13, 1.88)
  if (['cream', 'tile', 'burgundy'].includes(style)) {
    for (const [du, width, lift] of [[1.07, 4.16, 0.14], [2.39, 1.57, 0.29], [2.84, 0.74, 0.37]])
      block(w, parts, du + width / 2, width, 0.07, 0.28, peak, peak + lift, paint)
  }
  if (!near) return
  for (const [i, face] of faces.entries()) {
    const center = face.len / 2
    if (yellow) {
      archedLight(face, center, eave - 2.31, 0.96, trim)
      for (const y of [eave - 1.64, eave - 1.03])
        face.ledge(trim, center, y, 0.96, 0.039, 0.044, 0.14)
    } else {
      const panes = wide && i === 1 ? style === 'picture' ? 3 : 2 : 1
      windowPane(face, center, eave - 2.26, face.len - 0.14, 1.74, panes, 0.055, trim)
      if (style === 'tile') for (let k = 1; k < 4; k++)
        face.ledge(trim, center, eave - 2.26 + k * 0.43, face.len - 0.14, 0.022, 0.028, 0.135)
    }
    face.ledge(paper ? trim : ivory, center, eave - 2.27, face.len - 0.06, 0.066, 0.19, 0.09)
  }
  const dark = ['white', 'clay', 'sage'].includes(style)
  const floor = pairDrive(w, h, style === 'burgundy' || style === 'picture' ? 0xbdb0a2 : h.enamel, dark ? 2 : 0)
  if (style === 'tile' || style === 'sage' || style === 'white') {
    const u = h.garage - 0.84
    const base = w.b.at(...point(w, u, 0))
    w.ledge(h.enamel, u, base + 1.1, 0.76, 2.2, 0.052, 0.214)
    windowPane(w, u, base + 1.11, 0.57, 0.91, 1, 0.25, h.enamel)
  }
  if (yellow) {
    fanlights(w, h, floor, 2)
    w.ledge(h.enamel, 1.94, floor + 1.08, 0.93, 2.16, 0.08, 0.07)
    windowPane(w, 1.94, floor + 0.91, 0.74, 1.12, 2, 0.12, trim)
  }
  if (style === 'white' || style === 'taupe' || style === 'pearl' || style === 'cream') {
    for (const x of [0.83, w.len - 0.82]) shrub(w, x, 1.34, style === 'pearl' ? 2.36 : 1.91)
  } else if (style === 'burgundy' || style === 'sand') shrub(w, 0.89, 1.55, 2.23)
}

// The top windows project through the shingle slope. The narrow
// entrance is set back to their left beside the small green hip.
function mansard(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { garage, eave, peak, paint } = h
  roomRoof(panel(w, 0, w.len, 0.39), parts, h, 'slope', 0x774d3e, peak, 2.31)
  const dormer = projection(w, parts, garage, 2.61, eave, peak - 0.17, paint)
  if (!near) return
  const y = pairDrive(w, h, 0xa46846, 0)
  fanlights(w, h, y, 2)
  for (const [f, x, bottom] of [[w, garage, eave - 2.31], [dormer, 1.305, eave + 0.34]] as const) {
    windowPane(f, x, bottom, 2.51, 1.73, 4, 0.048, ivory)
    for (let k = 1; k < 5; k++) f.ledge(ivory, x, bottom + k * 0.34, 2.49, 0.032, 0.031, 0.13)
  }
  railing(dormer, 1.305, eave + 0.08, 2.57, 0.19, ivory)
}

function individual(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, paint, trim, eave, peak, garage } = h
  if (style === 'red') {
    const faces = bay(w, [[0.03, -0.02], [1.39, 0.71], [4.76, 0.71], [5.49, -0.02]],
      eave - 6.37, eave, paint, parts)
    roomRoof(panel(w, 0, w.len, 0.72), parts, h, 'flat')
    if (!near) return
    for (const y of [eave - 5.39, eave - 2.42]) {
      for (const f of faces) windowPane(f, f.len / 2, y, f.len - 0.46, 1.54, f === faces[1] ? 2 : 1, 0.057, trim)
      windowPane(w, 6.52, y, 1.29, 1.58, 2, 0.08, trim)
    }
    pairEntry(w, h, 'bars')
  } else if (style === 'dormer') {
    roomRoof(w, parts, h, 'hip', 0x485146, peak, 8.27)
    const front = projection(w, parts, 2.87, 2.29, eave, eave + 1.04, paint)
    roomRoof(front, parts, { ...h, eave: eave + 1.04 }, 'hip', 0x445247, peak - 0.43, 2.69)
    if (!near) return
    windowPane(front, 1.145, eave + 0.13, 1.84, 0.71, 3, 0.064, ivory)
    for (const x of [0.87, 2.42, 3.88]) windowPane(w, x, eave - 2.42, 1.24, 1.86, 2, 0.041, ivory)
    for (let i = 0; i < 7; i++) shrub(w, i * 0.67, 3.09 + i * 0.41, 1.89)
    return
  } else if (style === 'crest') {
    const room = projection(w, parts, 3.29, 4.28, eave - 2.91, eave, paint)
    roomRoof(room, parts, h, 'gable', clay, peak, 3.29)
    if (!near) return
    for (const u of [1.26, 2.91]) archedLight(room, u, eave - 2.25, 1.06, trim)
    for (let k = -2; k <= 2; k++) room.ledge(ivory, 2.14 + 0.24 * k, eave + 0.22 - Math.abs(k) * 0.1, 0.22, 0.15, 0.16, 0.07)
    windowPane(w, 5.11, eave - 4.97, 0.81, 1.45, 2, 0.06, ivory)
  } else {
    const y = eave - 5.78
    const faces = bay(w, [[0.03, -0.04], [0.91, 0.81], [3.72, 0.81], [4.67, -0.04]], y, eave - 2.81, trim, parts)
    roomRoof(w, parts, h, 'gable', 0x434040)
    frontFlight(w, h, y + 0.09, near, access)
    if (!near) return
    for (const f of faces) windowPane(f, f.len / 2, y + 0.71, f.len - 0.29, 1.79, 1, 0.04, 0x51392f)
    for (const x of [1.96, 3.19, 4.42]) windowPane(w, x, eave - 2.29, 1.21, 1.78, 1, 0.054, trim)
    for (let j = 0; j < 31; j++) w.ledge(0x716d64, 0.1 + j * 0.23, eave - 2.84, 0.019, 5.68, 0.02, 0.012)
  }
  pairDrive(w, h, h.enamel, 0)
}

export const irving43WestSite = (id: string) => homes.has(id)

export function irving43West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id)
  if (!h || lot.p[0][0] !== h.anchor || lot.p.length !== h.count) return
  const parts: Part[] = []
  const w = streetShell(b, lot, parts, h)
  const { style } = h
  if (style === 'turret') corner(w, lot, parts, h, near, access)
  else if (style === 'tudor' || style === 'ochre' || style === 'blue') gables(w, parts, h, near, access)
  else {
    if (style === 'mansard' || (h.end !== undefined && style !== 'red')) sideFlight(b, lot, h, near, access)
    if (style === 'mansard') mansard(w, parts, h, near)
    else if (style === 'red' || style === 'dormer' || style === 'crest' || style === 'timber')
      individual(w, parts, h, near, access)
    else bows(w, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
