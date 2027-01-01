import { type Batch, type Building, Wall } from './geometry'
import { iron, panel, paneled, point, railing, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, projection, stoop } from './surveyDetails'
import { driveway } from './forestView'
import { gambrel } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'

// All elevations are absolute. The terrace is the depth of a walkable
// gallery linking the stair to the entry above a projecting garage.
type House = {
  anchor: number; count: number; edge: number; end?: number
  roof: 'gable' | 'dormer' | 'gambrel' | 'hip' | 'crest' | 'mission'
  eave: number; peak: number
  paint: number; trim: number; enamel: number
  garage: number; span: number; cut: number; reach: number
  door: number; width: number; landing: number; run: number; terrace: number
}

// Leave the public sidewalk and curb clear of private paving on 42nd.
const sidewalk = 3.8
const homes = new Map<string, House>([
  ['0051953', { anchor: -8569.65, count: 13, edge: 12, roof: 'crest', eave: 33.21, peak: 34.49,
    paint: 0xd99882, trim: 0xf2e6d7, enamel: 0xe4d9c6, garage: 1.92, span: 2.38, cut: 2.36, reach: 12.06,
    door: 7.73, width: 1.62, landing: 27.05, run: 0, terrace: 0 }],
  ['0088242', { anchor: -8588.77, count: 8, edge: 4, end: 7, roof: 'gable', eave: 33.48, peak: 36.98,
    paint: 0xb8ae97, trim: 0xeee3d3, enamel: 0xe1dfd0, garage: 6.27, span: 2.88, cut: 5.84, reach: 12.43,
    door: 2.24, width: 1.55, landing: 30.27, run: 4.72, terrace: 1.44 }],
  ['0101572', { anchor: -8571.5, count: 6, edge: 5, roof: 'dormer', eave: 34.56, peak: 37.63,
    paint: 0x637f72, trim: 0xe7e2d6, enamel: 0xe6decf, garage: 6.28, span: 2.94, cut: 5.82, reach: 12.46,
    door: 2.13, width: 1.61, landing: 30.31, run: 4.26, terrace: 1.31 }],
  ['0141068', { anchor: -8572.57, count: 4, edge: 3, roof: 'hip', eave: 34.56, peak: 36.92,
    paint: 0xb0b7a2, trim: 0xf2eee4, enamel: 0x797872, garage: 2.79, span: 2.55, cut: 2.93, reach: 12.54,
    door: 6.48, width: 1.57, landing: 30.52, run: 4.68, terrace: 0 }],
  ['0144548', { anchor: -8574.37, count: 4, edge: 0, roof: 'gable', eave: 33.92, peak: 37.41,
    paint: 0xad886b, trim: 0xe9ddd1, enamel: 0x564c47, garage: 2.62, span: 2.57, cut: 3.01, reach: 12.64,
    door: 6.37, width: 1.64, landing: 30.47, run: 4.72, terrace: 0 }],
  ['0123935', { anchor: -8574.21, count: 8, edge: 7, roof: 'gable', eave: 33.72, peak: 37.14,
    paint: 0xe1dbd0, trim: 0x52463f, enamel: 0xd1c8bd, garage: 3.03, span: 2.51, cut: 3.55, reach: 12.34,
    door: 6.23, width: 1.65, landing: 30.38, run: 4.62, terrace: 0 }],
  ['0142767', { anchor: -8576.14, count: 4, edge: 0, roof: 'dormer', eave: 34.27, peak: 37.98,
    paint: 0xaaa99a, trim: 0xe9e0d2, enamel: 0x6a6157, garage: 2.61, span: 2.49, cut: 2.57, reach: 12.46,
    door: 6.11, width: 1.51, landing: 30.34, run: 4.77, terrace: 0 }],
  ['0123018', { anchor: -8576.14, count: 6, edge: 5, roof: 'gambrel', eave: 33.67, peak: 37.22,
    paint: 0x807971, trim: 0xe5ded0, enamel: 0x61574f, garage: 2.39, span: 2.57, cut: 2.07, reach: 12.26,
    door: 6.45, width: 1.56, landing: 30.49, run: 4.65, terrace: 0 }],
  ['0116155', { anchor: -8577.38, count: 6, edge: 5, roof: 'gable', eave: 33.71, peak: 37.61,
    paint: 0xede7dd, trim: 0x665951, enamel: 0x414345, garage: 6.19, span: 2.84, cut: 5.97, reach: 12.63,
    door: 1.66, width: 1.57, landing: 30.18, run: 4.06, terrace: 0 }],
  ['0105918', { anchor: -8578.19, count: 6, edge: 5, roof: 'gambrel', eave: 33.49, peak: 36.79,
    paint: 0x82aca6, trim: 0xe7e4d9, enamel: 0x444042, garage: 2.73, span: 2.82, cut: 3.26, reach: 12.44,
    door: 6.31, width: 1.68, landing: 30.44, run: 4.67, terrace: 0 }],
  ['0120823', { anchor: -8578.85, count: 6, edge: 5, roof: 'hip', eave: 34.19, peak: 36.98,
    paint: 0xebe8df, trim: 0x788186, enamel: 0xd1c6b4, garage: 0, span: 0, cut: 0, reach: 12.15,
    door: 6.64, width: 1.53, landing: 30.61, run: 4.54, terrace: 0 }],
  ['0132756', { anchor: -8579.93, count: 6, edge: 5, roof: 'dormer', eave: 34.52, peak: 37.78,
    paint: 0xeeeae3, trim: 0x6e7c8b, enamel: 0x898881, garage: 0, span: 0, cut: 0, reach: 12.26,
    door: 5.97, width: 1.48, landing: 30.64, run: 4.89, terrace: 0 }],
  ['0135391', { anchor: -8581.01, count: 6, edge: 5, roof: 'gambrel', eave: 33.57, peak: 37.32,
    paint: 0xe8dfc9, trim: 0x393836, enamel: 0x685a43, garage: 0, span: 0, cut: 0, reach: 12.34,
    door: 6.21, width: 1.49, landing: 30.53, run: 4.76, terrace: 0 }],
  ['0121989', { anchor: -8581.96, count: 6, edge: 0, roof: 'dormer', eave: 34.07, peak: 36.36,
    paint: 0x796c61, trim: 0xf0e6d8, enamel: 0xb2a289, garage: 5.63, span: 2.82, cut: 6.51, reach: 11.36,
    door: 1.23, width: 1.57, landing: 28.72, run: 1.53, terrace: 0 }],
  ['0053960', { anchor: -8599.43, count: 13, edge: 8, roof: 'gable', eave: 33.58, peak: 35.97,
    paint: 0xf2efe7, trim: 0xe4dfd6, enamel: 0xf1ece6, garage: 4.66, span: 2.58, cut: 5.35, reach: 7.91,
    door: 1.16, width: 1.92, landing: 28.48, run: 1.61, terrace: 0 }],
  ['0083720', { anchor: -8580.19, count: 8, edge: 0, roof: 'mission', eave: 34.62, peak: 36.17,
    paint: 0xac6049, trim: 0xd8c7ab, enamel: 0x99866d, garage: 4.81, span: 2.43, cut: 4.98, reach: 8.03,
    door: 1.13, width: 1.82, landing: 28.29, run: 1.34, terrace: 0 }],
])

export const lincoln42WestSite = (id: string) => homes.has(id)

// The bay over this porch was segmented separately from the brown house.
// Replace it with the covered entrance only while both outlines match.
export function attachedPorch(lot: Building, parent?: Building) {
  return lot.id === '0174954' && lot.p.length === 4 && lot.p[0][0] === -8578.94 &&
    parent?.id === '0121989' && parent.p.length === 6 && parent.p[0][0] === -8581.96
}

function canopy(w: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { trim, paint, eave, peak } = h
  const x = w.len / 2, dark = id === '0135391', brown = id === '0121989'
  const tile = dark ? 0x383639 : brown ? 0x595454 : 0x514c49
  if (h.roof === 'gambrel') {
    const inset = w.len * 0.164
    gambrel(w, parts, h, tile, inset, 10.77)
    if (!near) return
    const shoulder = eave + (peak - eave) * 0.72
    for (const s of [-1, 1]) {
      const outer = x * (s + 1), inner = outer - s * inset
      w.b.rod(trim, w.pt(outer, eave, 0.18), w.pt(inner, shoulder, 0.18), 0.134)
      w.b.rod(trim, w.pt(inner, shoulder, 0.18), w.pt(x, peak, 0.18), 0.134)
      w.b.rod(trim, w.pt(x, eave + 0.62, 0.08), w.pt(inner, shoulder, 0.08), 0.082)
      if (dark) {
        w.ledge(trim, inner, (eave + shoulder) / 2, 0.17, shoulder - eave, 0.1, 0.05)
        w.ledge(trim, x, shoulder - 0.03, w.len - inset * 2, 0.18, 0.12, 0.061)
      }
    }
    w.ledge(trim, x, (eave + peak) / 2, 0.14, peak - eave, 0.08, 0.061)
    w.ledge(trim, x, eave + 0.04, w.len, 0.17, 0.23, 0.07)
  } else if (h.roof === 'gable') {
    saddle(w, parts, eave, peak, 10.87, tile, paint)
    if (!near) return
    for (const s of [-1, 1]) {
      w.b.rod(trim, w.pt(x + s * (x + 0.24), eave - 0.12, 0.25), w.pt(x, peak, 0.25), 0.13)
      for (const u of [0.16, 0.49, 0.84]) w.ledge(trim, x * (1 + u * s), peak - (peak - eave) * u - 0.15, 0.14, 0.15, 0.47, 0.19)
    }
  } else {
    const loft = h.roof === 'hip', span = brown ? 3.04 : loft ? 4.81 : 4.38
    saddle(w, parts, eave, peak, 10.46, tile, paint, true)
    const top = eave + (peak - eave) * 0.68
    const face = panel(w, x - span / 2, x + span / 2, 0.23)
    block(w, parts, x, span, 0.23, 3.96, eave - 0.13, top, paint)
    if (loft) {
      const apex = face.pt(span / 2, peak, -1.81)
      for (let i = 0; i < 4; i++) {
        const v = (j: number) => face.pt([0, span, span, 0][j], top, j > 1 ? -3.94 : 0.14)
        w.b.triangle('flat', tile, v(i), v((i + 1) % 4), apex)
      }
      parts.push(volume(face, span / 2, -1.81, span / 2, 1.68, top, peak))
    } else saddle(face, parts, top, peak - 0.06, 4.92, tile, paint)
    if (near) face.ledge(trim, span / 2, top - 0.09, span + 0.24, 0.13, 0.38, 0.11)
    if (brown) {
      if (near) windowPane(face, span / 2, eave + 0.38, 1.66, 0.64, 4, 0.05, trim)
      return
    }
  }
  if (!near) return
  const span = id === '0101572' ? 2.12 : id === '0116155' ? 2.41 : 2.94
  const attic = panel(w, 0, w.len, 0.38)
  const y = h.roof === 'dormer' || h.roof === 'hip' ? eave + 0.08 : eave + 0.63
  const height = Math.min(1.72, peak - y - 0.76)
  w.ledge(paint, x, y + height / 2, span + 0.24, height + 0.22, 0.44, 0.19)
  windowPane(attic, x, y, span, height, id === '0088242' ? 4 : span < 2.2 || id === '0123018' ? 2 : 3, 0.078, trim)
  attic.ledge(trim, x, y - 0.07, span + 0.37, 0.12, 0.4, 0.06)
  for (const s of [-1, 0, 1]) w.b.rod(iron, w.pt(x + s * span * 0.42, y - 0.46, 0.04),
    w.pt(x + s * span * 0.42, y - 0.1, 0.5), 0.067)
  if (dark) railing(attic, x, y - 0.09, span + 0.3, 0.28)
}

function stairs(w: Wall, h: House, id: string, near: boolean, access?: Access) {
  const { door, width, landing, run, reach, terrace } = h
  const red = id !== '0088242'
  const tread = id === '0120823' ? 0x78746e : red ? 0x9b4c43 : 0x86756b
  const start = panel(w, 0, w.len, terrace)
  stoop(start, door, width, landing, run, near, access, tread)
  if (terrace) {
    // A full-width platform connects the stair and the door over the garage.
    const span = w.len - door + width / 2, x = w.len - span / 2
    w.ledge(tread, x, landing - 0.09, span, 0.18, terrace, terrace / 2)
    if (access) access.colliders.push(access.walker.box(...w.pt(x, landing - 0.1, terrace / 2),
      span, 0.2, terrace, w.yaw))
    if (near) railing(w, door + width / 2 + (span - width) / 2, landing, span - width, terrace + 0.03)
  }
  if (!near) return
  const foot = w.b.at(...point(start, door, 1.1 + run))
  for (const s of [-1, 1]) {
    const u = door + s * width / 2
    w.b.rod(iron, start.pt(u, landing + 0.89, 1.1), start.pt(u, foot + 1, run + 1.1), 0.045)
    for (let i = 0; i < 7; i++)
      w.b.post(iron, ...start.pt(u, landing - (landing - foot) * i / 6, 1.1 + run * i / 6), 1, 0.032)
    w.ledge(tread, u, landing - 1.24, 0.12, 2.53, 1.1, terrace + 0.55)
    for (let j = 0; j < 14; j++) {
      const rise = (landing - foot) * (1 - j / 14)
      start.ledge(tread, u, foot + rise / 2 - 0.08, 0.13, rise + 0.37, run / 14 + 0.02, 1.1 + (j + 0.5) * run / 14)
    }
  }
  driveway(w, door, door, reach - sidewalk, red ? 0xa87564 : 0xb2a696, width)
}

function drive(w: Wall, h: House, near: boolean, x = h.garage, lights = true) {
  if (!near) return
  const floor = w.b.at(...point(w, x, 0))
  paneled(w, x, h.span, floor, h.enamel, h.enamel)
  if (lights) windowPane(w, x, floor + 1.64, h.span - 0.18, 0.5, 4, 0.13, h.enamel)
  const depth = h.reach - sidewalk
  const cut = x + (h.cut - h.garage) * depth / h.reach
  driveway(w, x, cut, depth, 0xb3a99c, h.span + 0.06)
}

function garden(w: Wall, h: House, id: string) {
  const flowering = id === '0116155' || id === '0105918' || id === '0132756'
  const center = id === '0135391' ? 2.51 : h.door < 4 ? 3.68 : 4.62
  const wide = !h.span, width = wide ? 3.84 : 1.15
  const bottom = w.b.at(...point(w, center, 6.37))
  for (let i = 0; i < 3; i++) {
    const d = 3.92 + i * 2.17
    w.ledge(0x944f3d, center, bottom + 0.09, width, 0.39, 0.2, d + 0.99)
    w.ledge(0x746142, center, bottom + 0.13, width - 0.1, 0.17, 1.94, d)
    for (const s of [-1, 1]) w.ledge(0x975441, center + s * width / 2, bottom + 0.09, 0.12, 0.39, 2.13, d)
    shrub(w, center, d, i === 1 ? 1.67 : 1.05)
    if (wide) for (const s of [-1, 1]) shrub(w, center + s * 1.08, d, 0.72)
  }
  if (flowering) {
    w.b.post(0x624338, ...w.pt(center, bottom, 4.23), 3.65, 0.11)
    for (let i = 0; i < 14; i++) {
      const a = 2.4 * i, r = 0.24 + i / 14
      w.b.solid('crown', [0x8c2448, 0x6a2443, 0x31432c, 0xaf3653][i % 4],
        ...w.pt(center + Math.cos(a) * r, bottom + 4.38 - r * 0.86, 4.23 + Math.sin(a) * r), 1.53, 1.34, 1.49)
    }
  }
}

function porch(w: Wall, h: House, parts: Part[], id: string, near: boolean, access?: Access) {
  const { paint, eave, trim, terrace, landing, span } = h
  const blue = id === '0105918', white = id === '0116155', brown = id === '0121989'
  canopy(w, parts, h, id, near)
  stairs(w, h, id, near, access)
  if (brown) {
    // Retain the upper room from the attached footprint above the open approach.
    block(w, parts, 1.49, 2.93, 2.76, 2.78, 31.31, eave, paint)
    const left = panel(w, 0.025, 2.955, 2.76)
    if (near) {
      for (const face of [left, panel(w, 4.27, w.len, 0)]) {
        windowPane(face, face.len / 2, 31.75, 2.15, 1.99, 2, 0.05, trim)
        for (const x of [0.51, face.len - 0.51]) face.ledge(iron, x, 31.21, 0.14, 0.36, 0.53, 0.19)
      }
      w.ledge(0x493832, 1.48, 31.22, 3.03, 0.15, 2.87, 1.41)
      w.ledge(paint, 0.14, 29.4, 0.24, 3.78, 0.28, 2.72)
      w.face('flat', 0x713837, h.door - 0.53, landing, 1.06, 2.18, 0.06)
      windowPane(w, h.door, landing + 1.24, 0.73, 0.78, 2, 0.09)
      shrub(w, 3.51, 3.83, 1.91)
    }
    if (near) {
      for (let i = 0; i < 21; i++) {
        const y = 27.9 + i * 0.29
        w.ledge(0x5b5048, w.len / 2, y, w.len, 0.022, 0.036, 0.018)
        if (y > 31.31) left.ledge(0x5b5048, 1.46, y, 2.93, 0.022, 0.036, 0.018)
      }
      windowPane(w, 5.61, 29.25, 0.75, 0.62, 1, 0.13, h.enamel)
    }
    drive(w, h, near, h.garage, false)
    return
  }
  const door = terrace ? 6.17 : h.door
  const x = white ? 5.74 : 2.48, size = white ? 3.65 : 3.86
  const bay = projection(w, parts, x, size, landing + 0.34, landing + 2.82, paint)
  if (terrace) {
    const width = span + 0.39
    block(w, parts, h.garage, width, terrace, terrace + 0.02, landing - 4.15, landing - 0.18, paint)
    drive(panel(w, 0, w.len, terrace), { ...h, reach: h.reach - terrace }, near, h.garage, id !== '0101572')
  } else if (span) drive(w, h, near, h.garage, !['0123018', '0123935'].includes(id))
  if (!near) return
  if (white) windowPane(w, 3.39, landing - 1.48, 1.28, 0.71, 2)
  if (!span || terrace) windowPane(w, terrace ? 2.61 : 2.02, landing - 1.51, 1.88, 0.89, 2, 0.043, trim)
  if (id === '0101572') for (const dx of [-0.97, 0.97]) {
    for (const y of [0.44, 1.84]) w.ledge(iron, h.garage + dx, landing - 2.77 + y, 0.45, 0.07, 0.06, terrace + 0.14)
    w.ledge(iron, h.garage + dx * 0.11, landing - 1.58, 0.05, 0.31, 0.06, terrace + 0.14)
  }
  garden(w, h, id)
  const boards = id !== '0123018' && id !== '0135391'
  if (boards) for (let i = 0; i < 17; i++) w.ledge(0x908574, w.len / 2, landing + i * 0.18, w.len, 0.018, 0.023, 0.014)
  windowPane(bay, size / 2, landing + 0.79, size - 0.41, 1.87, blue || terrace ? 4 : 3, 0.04, trim)
  bay.ledge(trim, size / 2, landing + 0.64, size + 0.12, 0.16, 0.42, 0.13)
  for (const j of [-1, 0, 1]) bay.ledge(trim, size / 2 + j * 1.29, landing + 0.39, 0.12, 0.44, 0.25, 0.12)
  w.face('flat', id === '0132756' || terrace ? 0x71332b : 0x4a3b33, door - 0.55, landing, 1.1, 2.29, 0.07)
  windowPane(w, door, landing + 1.15, 0.86, 0.91, 3, 0.12, trim)
  const post = door + (white ? 0.97 : -0.95)
  w.ledge(trim, post, landing + 1.42, 0.15, 2.84, 0.16, terrace || 0.97)
  w.ledge(0x56483c, w.len / 2, landing + 2.89, w.len + 0.04, 0.14, terrace + 1.21, terrace / 2 + 0.55)
  for (let i = 0; i < 12; i++) w.ledge(trim, (i + 0.5) * w.len / 12, landing + 2.77, 0.089, 0.15, terrace + 1.32, terrace / 2 + 0.57)
}

function crest(w: Wall, h: House, parts: Part[], near: boolean) {
  const { paint, eave, peak, door, width } = h
  const x = w.len / 2
  const high = (i: number) => eave + 0.22 + (peak - eave - 0.22) * (1 - ((i - 12) / 12) ** 2)
  for (let i = 0; i < 24; i++) {
    const a = w.len * i / 24, b = w.len * (i + 1) / 24
    w.ledge(paint, (a + b) / 2, (high(i) + eave) / 2, b - a + 0.01, high(i) - eave, 0.32, -0.09)
    w.b.rod(h.trim, w.pt(a, high(i), 0.07), w.pt(b, high(i + 1), 0.07), 0.065)
  }
  parts.push(volume(w, x, 0, 4.54, 0.38, eave, peak))
  for (const u of [2.2, 6.31]) {
    const bay = projection(w, parts, u, 3.39, eave - 3.18, eave, paint)
    if (near) windowPane(bay, 1.695, eave - 2.39, 2.79, 1.75, 3, 0.05, h.trim)
  }
  const back = panel(w, 0, w.len, -1.81)
  const y = w.b.at(...point(back, door, 0))
  block(w, parts, door, width, 0, 1.82, y + 2.59, eave, paint)
  if (!near) return
  w.ledge(h.trim, x, eave - 0.11, w.len + 0.13, 0.16, 0.97, 0.41)
  for (const u of [0.57, w.len - 0.57]) w.ledge(paint, u, eave + 0.44, 1.11, 0.88, 0.34, -0.09)
  for (const u of [h.garage, 4.93]) drive(w, h, true, u, false)
  back.face('flat', 0x5c3b30, door - 0.52, y, 1.04, 2.24, 0.04)
}

function irving(w: Wall, h: House, parts: Part[], near: boolean, access?: Access) {
  const { door, eave, peak, paint, trim, landing } = h
  const mission = h.roof === 'mission'
  const x = w.len / 2
  if (mission) {
    // Symmetric stepped parapet with a rounded center and a vent.
    for (const s of [-1, 1]) for (const [start, stop, top] of [
      [0, 0.81, peak - 0.48], [0.81, 1.44, peak - 0.74], [1.44, 2.48, peak - 1.02], [2.48, x, peak - 1.39],
    ]) {
      const u = x + s * (start + stop) / 2
      block(w, parts, u, stop - start, 0.13, 0.35, eave, top, paint)
      w.ledge(trim, u, top, stop - start, 0.14, 0.38, 0.01)
    }
    for (let i = 0; i < 16; i++) {
      const pt = (j: number) => w.pt(x + 0.81 * Math.cos(j * Math.PI / 16), peak - 0.48 + 0.48 * Math.sin(j * Math.PI / 16), 0.17)
      w.b.triangle('flat', paint, w.pt(x, peak - 0.48, 0.13), pt(i), pt(i + 1))
      w.b.rod(trim, pt(i), pt(i + 1), 0.094)
    }
    parts.push(volume(w, x, 0, 0.96, 0.29, eave, peak))
  } else saddle(w, parts, eave, peak, 10.12, 0x524f4e, paint)
  stairs(w, h, mission ? '0083720' : '0053960', near, access)
  if (!near) return
  if (mission) {
    windowPane(w, x, eave - 0.06, 0.92, 1.14, 2, 0.24, trim)
    w.ledge(0x894631, x, eave - 0.91, w.len - 1.12, 0.16, 0.94, 0.39)
    for (const u of [0.73, x, w.len - 0.73])
      w.b.rod(trim, w.pt(u, eave - 1.45, 0.02), w.pt(u, eave - 1.02, 0.82), 0.097)
  } else {
    for (let i = 0; i < 26; i++) w.ledge(0xcac3b9, x, eave - i * 0.213, w.len, 0.019, 0.052, 0.02)
    for (let j = 0; j < 6; j++) w.ledge(0x706963, x, eave + 0.61 + j * 0.084, 1.15, 0.04, 0.058, 0.19)
  }
  for (const u of [x - 1.36, x + 1.36]) windowPane(w, u, eave - (mission ? 2.94 : 2.29), 1.69, 1.73, 2, 0.057, trim)
  w.ledge(trim, door, landing + 2.55, 2.22, 0.15, 2.88, 1.41)
  for (const s of [-1, 1]) w.ledge(trim, door + s * 1.03, landing + 1.24, 0.13, 2.56, 0.16, 2.73)
  w.face('flat', mission ? 0x694134 : 0xdddbcf, door - 0.54, landing, 1.08, 2.32, 0.08)
  windowPane(w, door, landing + 1.39, 0.76, 0.59, 2, 0.11, trim)
  if (!mission) {
    const y = w.b.at(...point(w, 2.79, 0))
    w.face('flat', 0xd0c9bf, 2.29, y, 0.99, 2.35, 0.059)
    windowPane(w, 2.79, y + 1.39, 0.58, 0.32, 2, 0.081)
  }
  drive(w, h, near, h.garage, !mission)
}

export function lincoln42West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const end = h.end ?? (h.edge + 1) % p.length
  let w = new Wall(b, ...p[h.edge], ...p[end])
  const corner = id === '0053960' || id === '0083720'
  const ring = [p[h.edge], ...p.slice(end, h.edge > end ? h.edge : p.length)]
  if (h.edge < end) ring.push(...p.slice(0, h.edge))
  if (corner) {
    // The first two metres of the outline are the porch, forward of the garage.
    w = panel(w, 0, id === '0053960' ? 6.58 : 6.94, id === '0053960' ? -2.81 : -2.47)
    ring.splice(0, 4, point(w, 0, 0), point(w, w.len, 0))
  }
  if (h.roof === 'crest') ring.splice(1, 0, point(w, 6.92, 0), point(w, 6.92, -1.81),
    point(w, 8.54, -1.81), point(w, 8.54, 0))
  shell(b, parts, ring, lot.base - 0.93, h.eave, h.paint)
  if (h.roof === 'crest') crest(w, h, parts, near)
  else if (corner) irving(w, h, parts, near, access)
  else porch(w, h, parts, id, near, access)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
