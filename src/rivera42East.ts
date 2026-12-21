import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { driveway } from './forestView'
import { pairedRooms, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0143397', { anchor: -8752.81, count: 4, edge: 0, outline: 'plain', trim: 0xf3f1eb,
    paint: 0xc8c2b9, roof: 'hip', eave: 34.71, peak: 35.71, door: 5.67, garage: 1.82, cut: 1.02, reach: 3.57,
    enamel: 0xe5e0d8, span: 2.44, width: 2.24, recess: .65 }],
  ['0145107', { anchor: -8753.55, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf7f4ed,
    paint: 0xa2af8e, roof: 'flat', eave: 34.86, peak: 35.15, door: 5.65, garage: 1.99, cut: .83, reach: 3.62,
    enamel: 0x9caa8a, span: 2.55, width: 2.26, recess: .5 }],
  ['0146518', { anchor: -8754.18, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x613d44,
    paint: 0xe7dcce, roof: 'gable', eave: 34.99, peak: 36.98, door: 6.08, garage: 2.48, cut: .82, reach: 3.82,
    enamel: 0xd4cab8, span: 2.57, width: 2.28, recess: .61 }],
  ['0117089', { anchor: -8754.42, count: 10, edge: 0, outline: 'plain', project: 'right', trim: 0xf5efe0,
    paint: 0xcbb29d, roof: 'gable', eave: 34.97, peak: 36.4, door: 5.38, garage: 2.12, cut: 2.95, reach: 4.01,
    enamel: 0xe0d5c4, span: 2.44, width: 1.95, recess: .7 }],
  ['0051995', { anchor: -8755.33, count: 15, edge: 0, outline: 'plain', project: 'right', trim: 0x404555,
    paint: 0xbdc6d0, roof: 'flat', eave: 35, peak: 35.68, door: 5.64, garage: 1.99, cut: 1.55, reach: 4.05,
    enamel: 0x373f56, span: 2.51, width: 1.21, recess: .45 }],
  ['0101767', { anchor: -8741.22, count: 4, edge: 1, outline: 'plain', trim: 0x7b4739,
    paint: 0xded4b7, roof: 'slope', eave: 35.32, peak: 36.08, door: 6.94, garage: 3.11, cut: 2.14, reach: 4.08,
    enamel: 0xe6dbc0, span: 2.53, width: 1.14, recess: 4.28 }],
  ['0118290', { anchor: -8756.83, count: 4, edge: 0, outline: 'plain', trim: 0xf2efe8,
    paint: 0x929ba9, roof: 'flat', eave: 35.46, peak: 35.73, door: 6.72, garage: 3.32, cut: 2.21, reach: 4.18,
    enamel: 0xe2ded7, span: 2.43, width: 1.27, recess: 3.91 }],
  ['0069591', { anchor: -8757.67, count: 12, edge: 0, end: 3, outline: 'plain', trim: 0xf6f1e4,
    paint: 0xd4ba93, roof: 'slope', eave: 35.59, peak: 36.41, door: .82, garage: 4.87, cut: 4.97, reach: 3.49,
    enamel: 0xbc9772, span: 2.71, width: 1.33, recess: 3.99 }],
  ['0036290', { anchor: -8758.45, count: 8, edge: 0, outline: 'plain', trim: 0xf4f1e7,
    paint: 0xa58880, roof: 'slope', eave: 35.74, peak: 36.55, door: .76, garage: 4.34, cut: 4.57, reach: 4.02,
    enamel: 0xeee9db, span: 2.51, width: 1.25, recess: 4.26 }],
  ['0080955', { anchor: -8760.16, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x473b31,
    paint: 0x89875f, roof: 'flat', eave: 36.15, peak: 36.66, door: 1.12, garage: 3.55, cut: 3.48, reach: 3.19,
    enamel: 0x6b4833, span: 2.46, width: 1.27, recess: .63 }],
  ['0047961', { anchor: -8760.93, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf7f5ec,
    paint: 0xded8cd, roof: 'flat', eave: 36.36, peak: 36.64, door: .97, garage: 3.17, cut: 3.13, reach: 3.19,
    enamel: 0xf7f3e6, span: 2.53, width: 1.31, recess: .44 }],
  ['0096301', { anchor: -8761.74, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf2efea,
    paint: 0xd6ba80, roof: 'flat', eave: 36.05, peak: 36.6, door: 5.82, garage: 2.14, cut: 1.52, reach: 3.15,
    enamel: 0x434952, span: 2.48, width: 1.89, recess: 0 }],
  ['0146447', { anchor: -8762.37, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf6f4ee,
    paint: 0xc6be9f, roof: 'flat', eave: 36.35, peak: 36.78, door: 5.68, garage: 2.09, cut: .81, reach: 3.4,
    enamel: 0xeae4db, span: 2.44, width: 2.02, recess: .78 }],
  ['0046016', { anchor: -8762.52, count: 9, edge: 0, end: 2, outline: 'plain', project: 'left', trim: 0x28272a,
    paint: 0xf1eee4, roof: 'hip', eave: 36.61, peak: 37.43, door: 5.67, garage: 2.25, cut: 2.28, reach: 4.05,
    enamel: 0xe2e0d9, span: 2.51, width: 2.11, recess: .84 }],
  ['0145298', { anchor: -8764.05, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0x29262d,
    paint: 0xe5d3c5, roof: 'flat', eave: 36.95, peak: 37.39, door: 5.96, garage: 2.15, cut: 1.83, reach: 3.15,
    enamel: 0xe4dcd2, span: 2.56, width: 2.02, recess: .72 }],
  ['0097880', { anchor: -8750.46, count: 8, edge: 6, outline: 'plain', trim: 0xeeebe1,
    paint: 0x69757a, roof: 'flat', eave: 39.53, peak: 39.97, door: 6.21, garage: 2.14, cut: 1.58, reach: 3.46,
    enamel: 0x6d7371, span: 2.64, width: 1.32, recess: .74 }],
  ['0147157', { anchor: -8765.33, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x343337,
    paint: 0xf5ece8, roof: 'flat', eave: 37.75, peak: 38.27, door: 5.95, garage: 2.12, cut: .76, reach: 3.53,
    enamel: 0xce8388, span: 2.51, width: 2.1, recess: .71 }],
  ['0142856', { anchor: -8766.76, count: 4, edge: 0, outline: 'plain', trim: 0xf9f3e7,
    paint: 0xe2ce97, roof: 'hip', eave: 37.97, peak: 39.08, door: 6.02, garage: 2.15, cut: 1.85, reach: 2.77,
    enamel: 0xc2ab87, span: 2.48, width: 2.11, recess: .61 }],
  ['0142506', { anchor: -8768.84, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x4b3831,
    paint: 0xbd9284, roof: 'flat', eave: 38.24, peak: 38.75, door: 5.68, garage: 2.07, cut: 1.31, reach: 1.54,
    enamel: 0xa77a6a, span: 2.41, width: 1.99, recess: .42 }],
  ['0110579', { anchor: -8769.22, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf5f4e9,
    paint: 0x4d5667, roof: 'hip', eave: 38.81, peak: 39.61, door: 5.82, garage: 1.93, cut: 1.72, reach: 1.76,
    enamel: 0xf0f0eb, span: 2.63, width: 2.02, recess: .65 }],
  ['0118482', { anchor: -8769.96, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf6f3ea,
    paint: 0x477d92, roof: 'flat', eave: 38.91, peak: 39.39, door: 5.67, garage: 1.82, cut: 1.91, reach: 1.8,
    enamel: 0xf0eee1, span: 2.37, width: 1.55, recess: .63 }],
  ['0114993', { anchor: -8770.81, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf5f5ec,
    paint: 0xc0d8db, roof: 'hip', eave: 39.03, peak: 40.23, door: 5.99, garage: 2.01, cut: 1.48, reach: 1.74,
    enamel: 0x8caead, span: 2.52, width: 1.64, recess: .49 }],
  ['0113567', { anchor: -8771.65, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf7f0df,
    paint: 0x81392c, roof: 'hip', eave: 39.3, peak: 40.16, door: 5.84, garage: 1.76, cut: 1.05, reach: 1.75,
    enamel: 0x743b32, span: 2.43, width: 1.46, recess: 0 }],
  ['0138252', { anchor: -8741.18, count: 4, edge: 2, end: 3, outline: 'plain', trim: 0xf4f1e6,
    paint: 0xdcc993, roof: 'hip', eave: 34.47, peak: 35.22, door: 5.99, garage: 2.14, cut: 2.1, reach: 3.6,
    enamel: 0xf4f0e7, span: 2.42, width: 1.95, recess: .44 }],
])

export const rivera42EastSite = (id: string) => homes.has(id)

const white = '0143397', sage = '0145107', tudor = '0146518', tan = '0117089', silver = '0051995'
const stone = '0101767', gray = '0118290', sand = '0069591', mauve = '0036290'
const olive = '0080955', pearl = '0047961', ochre = '0096301', khaki = '0146447', chalk = '0046016'
const cream = '0145298', slate = '0097880', pink = '0147157', butter = '0142856', rose = '0142506'
const navy = '0110579', teal = '0118482', ice = '0114993', santiago = '0113567', rivera = '0138252'

const flights = new Map([[stone, 32.18], [gray, 32.28], [sand, 32.42], [mauve, 32.56]])
const lowerDoors = new Map([[stone, 0.72], [gray, 1.05], [sand, 2.36], [mauve, 2.08]])
const secondDrives = new Map([[olive, 6.19], [pearl, 5.97]])

function battens(w: Wall, bottom: number, top: number, color: number) {
  const n = Math.round(w.len / 0.19)
  for (let i = 0; i < n; i++) w.ledge(color, (i + 0.5) * w.len / n, (bottom + top) / 2, 0.024, top - bottom, 0.04, 0.026)
}

// The middle pair climb either side of a shared boundary. Keep the
// secondary door at pavement level separate from the walk up the steps.
function stairs(w: Wall, h: PairHouse, id: string, parts: Part[], floor: number, near: boolean, access?: Access) {
  const { eave, door, width, recess = 0, paint, trim } = h
  const right = door > w.len / 2
  const face = panel(w, right ? 0 : door + width / 2 + 0.06, right ? door - width / 2 - 0.06 : w.len, 0)
  const top = id === sand ? projection(face, parts, face.len / 2, face.len, floor + 0.1, eave, paint) : face
  roomRoof(top, parts, h, h.roof, id === stone ? 0x594543 : 0x79665b)
  if (id === mauve) roomRoof(panel(top, 1.21, top.len - 1.21, 0.22), parts, h, 'gable', 0x655852, eave + 1.31, 2.12)
  if (id === stone || id === gray)
    block(w, parts, 0.48, 0.89, 0.16, 0.77, eave - 0.21, h.peak + 0.49, paint)
  const landing = panel(w, 0, w.len, -recess)
  avenueSteps(landing, h, floor, 3.94, recess, near, access, right ? 1 : -1, id === stone ? 0x9f3d30 : 0x948476)
  if (!near) return
  if (id === sand) {
    for (const x of [1.51, top.len - 1.65]) windowPane(top, x, floor + 0.82, 1.78, 1.72, 2, 0.059, trim)
  } else {
    const center = top.len / 2
    windowPane(top, center, floor + 0.68, id === mauve ? 2.13 : 2.87, 1.94, 3, 0.071, id === mauve ? iron : trim)
    if (id === gray) balcony(top, 2.96, floor + 0.56, ivory, false)
    if (id === mauve || id === stone) {
      const span = id === mauve ? 2.13 : 2.87
      for (let j = 1; j < 5; j++) top.ledge(id === stone ? ivory : iron, center, floor + 0.68 + j * 0.38, span, 0.041, 0.05, 0.16)
    }
  }
  const x = lowerDoors.get(id)!
  const y = w.b.at(...point(w, x, 0))
  if (id === stone) {
    battens(top, floor, eave, 0xc6bca1)
    for (let j = 0; j < 9; j++) for (let k = 0; k < 12; k++) {
      const shade = [0x827667, 0x867a6a, 0x796e60, 0x8f8778][(j * 5 + k * 3 + j * k) % 4]
      top.ledge(shade, (k + 0.5) * top.len / 12, floor - 0.17 - j * 0.34, top.len / 12 - 0.023, 0.32, 0.036, 0.023)
    }
  }
  w.face('flat', id === gray ? ivory : id === stone ? 0x487062 : 0x806356, x - 0.44, y, 0.88, 2.14, 0.11)
  if (id === stone || id === gray || id === sand) {
    const x = door + (right ? -0.51 : 0.51)
    w.b.rod(iron, landing.pt(x, floor + 0.89, 1.11), landing.pt(x, y + 0.92, 5.04), 0.048)
  }
  if (id === mauve) {
    for (let j = -2; j <= 2; j++) for (const s of [-1, 1]) {
      const a = door - 0.5 + 0.086 * j
      w.b.rod(ivory, w.pt(a, y + 0.1, 0.96), w.pt(a + s * 0.069, y + 2.38, 0.96), 0.027)
    }
  }
}

// Two open loggias above the vine-covered garage. Build a U-shaped
// upper wall and separate floor plates so the openings have real depth.
function loggias(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { eave, peak, paint, trim } = h
  const base = eave - 5.45
  const w = streetShell(b, lot, parts, { ...h, eave: base })
  const [a, c] = [4.33, w.len - 0.17]
  const ring = [lot.p[6], point(w, a, 0), point(w, a, -0.96), point(w, c, -0.96), point(w, c, 0), lot.p[7], ...lot.p.slice(0, 6)]
  shell(b, parts, ring, base, eave, paint)
  roomRoof(w, parts, h, 'flat')
  const back = panel(w, a, c, -0.96)
  for (const y of [base, base + 2.78]) {
    block(w, parts, (a + c) / 2, c - a, 0.02, 1.07, y - 0.13, y + 0.96, paint)
    if (near) {
      windowPane(w, 2.04, y + 0.89, y === base ? 2.51 : 1.61, 1.53, y === base ? 3 : 2, 0.055, trim)
      windowPane(back, back.len / 2, y + 0.21, 1.78, 2.04, 2, 0.06, trim)
      w.ledge(iron, (a + c) / 2, y + 0.99, c - a, 0.053, 0.18, 0.028)
    }
  }
  if (near) {
    w.ledge(iron, w.len / 2, peak, w.len, 0.055, 0.19, 0.02)
    for (let j = 0; j < 21; j++) b.solid('crown', j % 3 ? 0x8b1e31 : 0x522537,
      ...w.pt(0.18 + j * 0.29, base - 0.36 + 0.13 * Math.sin(j * 2.49), 0.32), 0.69, 0.67, 0.72)
  }
  return w
}

function windows(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { eave, trim, peak } = h
  const y = eave - 2.39
  if (id === silver || id === rivera) for (const room of [l, r])
    battens(room, eave - 2.87, eave, id === silver ? 0x929bad : 0xc7b077)
  if (id === santiago) for (const room of [w, r]) for (let j = 0; j < (room === w ? 28 : 13); j++)
    room.ledge(0x612e23, room.len / 2, eave - 0.11 - j * 0.214, room.len, 0.029, 0.037, 0.023)
  const narrow = [rivera, olive, pearl, teal].includes(id)
  const wide = [rivera, olive, pearl, sage, white, teal, cream].includes(id)
  const a = narrow ? 1.59 : id === chalk ? 2.87 : id === silver ? 2.1 : 2.48
  const c = wide ? 2.48 : id === santiago || id === silver || id === tan ? 1.59 : 2.04
  const left = l.len / 2 + (id === chalk ? 0.34 : 0), right = r.len / 2
  windowPane(l, left, y, a, id === navy || id === teal || id === cream ? 2.13 : 1.84, narrow ? 2 : 3, 0.071, trim)
  windowPane(r, right, y + (id === teal ? 0.56 : 0), c, id === teal ? 1.32 : 1.78, c > 2.4 ? 3 : 2, 0.073, trim)
  if (id === rivera || id === white) {
    const base = w.b.at(...point(w, 0, 0))
    const leftEdge = h.door - h.width / 2 - 0.07
    const color = id === rivera ? 0xb79583 : 0xc9c1b5
    w.face('flat', color, 0, base - 0.53, leftEdge, eave - 2.85 - base + 0.53, 0.013)
    w.face('flat', color, h.door + h.width / 2 + 0.07, base - 0.53, w.len - h.door - h.width / 2 - 0.07, eave - 2.85 - base + 0.53, 0.013)
  }
  if (id === white) balcony(r, r.len, y - 0.38, ivory, true)
  if (id === navy) balcony(l, 2.58, y - 0.04, iron, false)
  if ([chalk, cream, pink].includes(id)) {
    for (const [face, x, width] of [[l, left, a], [r, right, c]] as const) {
      for (let i = -3; i <= 3; i++) face.ledge(iron, x + width * i / 8, y + 0.91, 0.031, 1.89, 0.039, 0.163)
      for (const dy of [0.37, 1.45]) face.ledge(iron, x, y + dy, width, 0.04, 0.04, 0.16)
    }
    if (id === pink) {
      for (const s of [-1, 1]) l.ledge(0xcf8185, left + s * (a / 2 + 0.19), y + 0.89, 0.26, 2.49, 0.18, 0.101)
      for (const offset of [-0.21, 2.03]) l.ledge(0xcf8185, left, y + offset, a + 0.62, 0.26, 0.18, 0.101)
    }
  }
  if (id === tudor) {
    for (const face of [l, r]) {
      for (const offset of [-2.79, -2.16, -0.07]) face.ledge(trim, face.len / 2, eave + offset, face.len, 0.12, 0.13, 0.074)
      for (const s of [-1, 1]) w.b.rod(trim, face.pt(face.len / 2 + s * 1.33, eave, 0.113),
        face.pt(face.len / 2 + s * 1.81, eave - 2.78, 0.113), 0.11)
    }
    for (const s of [-1, 1]) w.b.rod(trim, l.pt(left, peak, 0.253), l.pt(left + s * 1.99, eave, 0.253), 0.119)
    for (const s of [-1, 0, 1]) {
      const rise = (peak - eave) * (1 - Math.abs(s) * 0.5)
      l.ledge(trim, left + s * l.len / 4, eave + rise / 2, 0.13, rise, 0.12, 0.23)
    }
  }
  if (id === ice || id === teal || id === pink || id === navy || id === santiago) {
    for (const x of [0.32, 3.63]) for (const s of [-1, 1]) for (const t of [-1, 1])
      w.b.rod(id === ice || id === pink ? iron : ivory, w.pt(x + 0.15 * s, eave - 3.67, 0.13), w.pt(x, eave - 3.67 + t * 0.15, 0.13), 0.04)
  }
  if (id === ice) for (const u of [0.29, r.len - 0.29]) r.ledge(0x8eafae, u, eave - 1.41, 0.51, 2.86, 0.08, 0.07)
  if (id === olive) {
    r.face('flat', 0xd5cdbd, 0, eave - 2.87, r.len, 2.87, 0.009)
    battens(r, eave - 2.8, eave, 0xaea18b)
  }
  if (id === sage || id === khaki || id === ochre) r.ledge(trim, right, y - 0.12, c + 0.21, 0.11, 0.36, 0.16)
  if (id === ochre) {
    for (let i = 0; i < 28; i++) {
      const height = (i + 1) / 28 * 0.61
      l.ledge(h.paint, l.len * (i + 0.5) / 28, peak + height / 2, l.len / 28, height, 1.49, -0.65)
    }
    w.b.rod(ivory, l.pt(0, peak, 0.18), l.pt(l.len, peak + 0.61, 0.18), 0.18)
  }
}

function corner(w: Wall, lot: Building, h: PairHouse, id: string, parts: Part[], near: boolean) {
  if (id === rivera) {
    // The overhead timber bridges the two posts, leaving the path open.
    const y = w.b.at(...point(w, 5.53, 2.78)), red = 0x8d3529
    for (const u of [5.22, 6.92]) block(w, parts, u, 0.16, 2.88, 0.17, y - 0.35, y + 2.59, red)
    block(w, parts, 6.07, 2.12, 2.93, 0.27, y + 2.46, y + 2.68, red)
    block(w, parts, 7.68, 0.13, 3.49, 3.53, y - 0.35, y + 1.02, red)
    if (near) {
      shrub(w, 7.26, 1.27, 1.41)
      shrub(w, 4.04, 2.84, 0.61)
      w.b.post(0x85654b, ...w.pt(0.52, y, 1.35), 2.54, 0.27)
      for (let j = 0; j < 11; j++) w.b.solid('crown', j % 2 ? 0x526638 : 0x324a29,
        ...w.pt(0.54 + Math.cos(j * 2.37) * 0.62, y + 2.39 + 0.25 * Math.sin(0.89 * j), 1.38 + Math.sin(j * 2.37) * 0.62), 1.22, 0.63, 1.23)
    }
  }
  if (id === santiago) block(w, parts, w.len - 0.38, 0.79, -3.91, 0.89, h.eave - 0.15, h.peak + 0.76, ivory)
  if (!near) return
  const { p } = lot, side = new Wall(w.b, ...p[1], ...p[2])
  if (id === rivera) {
    battens(side, h.eave - 2.88, h.eave, 0xc7b077)
    side.face('flat', 0xb79583, 0, h.eave - 7, side.len, 4.12, 0.022)
    windowPane(side, 3.85, h.eave - 5.11, 1.08, 1.31, 2, 0.057)
    side.ledge(ivory, 4.25, h.eave - 2.53, 2.19, 0.18, 0.49, 0.22)
    for (const x of [1.42, 4.25, 9.43]) windowPane(side, x, h.eave - 2.41, x === 4.25 ? 2.02 : 1.38, 1.84, 2, 0.06, h.trim)
    // Small silhouette perched on the timber at the Rivera corner.
    const brown = 0x563424, y = w.b.at(...point(w, 5.53, 2.78)) + 2.68
    for (const x of [5.79, 6.05]) w.b.post(brown, ...w.pt(x, y, 2.77), 0.42, 0.066)
    w.b.rod(brown, w.pt(6.12, y + 0.3, 2.77), w.pt(5.67, y + 0.76, 2.77), 0.151)
    w.b.rod(brown, w.pt(5.67, y + 0.76, 2.77), w.pt(5.36, y + 0.78, 2.77), 0.097)
    w.b.rod(brown, w.pt(6.05, y + 0.34, 2.77), w.pt(6.68, y + 0.09, 2.77), 0.063)
  }
  if (id === santiago) {
    for (let j = 0; j < 28; j++) side.ledge(0x612e23, side.len / 2, h.eave - 0.11 - j * 0.214, side.len, 0.029, 0.037, 0.023)
    for (const x of [1.78, 6.88, 10.27]) windowPane(side, x, h.eave - 2.41, x === 10.27 ? 1.23 : 1.52, x === 6.88 ? 1.51 : 1.99, 2, 0.076, h.trim)
    windowPane(side, 3.19, h.eave - 5.04, 1.32, 1.53, 2, 0.065)
    shrub(w, 4.21, 0.7, 0.81)
    shrub(w, 0.29, 0.59, 0.84)
  }
}

export function rivera42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const floor = flights.get(id)
  let w: Wall
  if (floor !== undefined) {
    w = streetShell(b, lot, parts, h)
    stairs(w, h, id, parts, floor, near, access)
  } else if (id === slate) {
    w = loggias(b, lot, parts, h, near)
  } else {
    const tile = [ice, chalk, butter, tan].includes(id) ? 0x896354 : id === santiago ? 0x533a36 : 0x605d5a
    const pair = pairedRooms(b, lot, parts, h, tile, h.paint, id === tudor ? 'slope' : 'hip')
    w = pair.w
    if (near) windows(w, pair.l, pair.r, h, id)
    if ([olive, pearl, ochre, chalk, tan, cream, butter, pink, rose].includes(id)) {
      const x = id === olive ? 2.85 : id === tan ? 3.62 : 0.46
      const top = h.peak + (id === chalk ? 1.16 : id === pearl || id === butter || id === cream ? 0.74 : 0.49)
      block(w, parts, x, 0.91, 0.24, 0.93, h.eave - 0.19, top, h.paint)
      if (near) w.ledge(h.paint, x, top - 0.062, 1.04, 0.124, 1.12, -0.22)
    }
    if (id === rivera || id === santiago) corner(w, lot, h, id, parts, near)
  }
  if (near) {
    const path = id === santiago ? 0xd77b69 : 0xbeb5a7
    if (!floor) {
      if (id === santiago || id === ochre) {
        const y = b.at(...point(w, h.door, 0)), color = id === santiago ? 0x72332a : ivory
        driveway(w, h.door, h.door, h.reach, path, h.width)
        w.face('flat', color, h.door - h.width / 2, y, h.width, 2.25, 0.071)
        windowPane(w, h.door, y + 1.38, h.width - 0.21, 0.68, 3, 0.096, color)
        if (id === santiago) {
          for (const sign of [-1, 1]) {
            w.ledge(ivory, h.door + sign * 0.91, y + 1.13, 0.085, 2.36, 0.12, 0.15)
            windowPane(w, h.door + sign * 0.59, y + 0.14, 0.31, 1.93, 1, 0.119, color)
          }
          w.ledge(ivory, h.door, y + 2.31, 1.92, 0.12, 0.16, 0.15)
          w.ledge(color, h.door, y + 0.64, 0.84, 1.23, 0.075, 0.099)
        }
        if (id === ochre) w.ledge(0xbcbbb6, h.door, y + 1.09, 0.044, 2.18, 0.091, 0.12)
      } else pairEntry(w, h, id === tudor || id === ice ? 'round' : [white, khaki, chalk, cream, pink].includes(id) ? 'cross' : 'bars', path)
    }
    const fill = id === silver ? 0x868fa5 : id === olive ? 0xb8a075 : id === navy ? 0x505765 : id === teal ? 0x607e89 :
      id === ice ? 0xc8d9dd : [pearl, gray, pink, mauve].includes(id) ? 0xc7bfba : h.enamel
    const lights = [rivera, white, sage, tan, silver, gray, stone, mauve, chalk, khaki, santiago].includes(id) ? 3 : 0
    pairDrive(w, h, fill, lights, path)
    const second = secondDrives.get(id)
    if (second) pairDrive(w, { ...h, garage: second, cut: second }, fill, lights)
    if (id === santiago) {
      const y = b.at(...point(w, h.garage, 0))
      for (const s of [-1, 1]) w.ledge(ivory, h.garage + s * 1.27, y + 1.12, 0.079, 2.37, 0.094, 0.151)
      w.ledge(ivory, h.garage, y + 2.31, 2.59, 0.08, 0.1, 0.15)
    }
    if (id === olive && second) for (const x of [h.garage, second])
      windowPane(w, x, b.at(...point(w, x, 0)) + 1.8, h.span - 0.25, 0.33, 3, 0.12, h.enamel)
    if (id === rose) for (let j = 0; j < 9; j++) w.ledge(j % 2 ? 0x956f5f : 0xa8826f, h.garage, h.eave - 4.94 + 0.216 * j, 2.38, 0.21, 0.12, 0.19)
    if ([white, sage, tan, butter, navy, cream, slate, pink].includes(id)) {
      const x = id === tan ? 3.82 : id === cream || id === butter || id === slate ? 0.38 : 3.68
      shrub(w, x, 0.86, id === cream ? 3.47 : id === tan ? 2.37 : id === white ? 1.79 : 0.91)
      if (id === tan || id === white || id === navy) shrub(w, 7.05, 0.87, id === tan ? 2.36 : 1.19)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
