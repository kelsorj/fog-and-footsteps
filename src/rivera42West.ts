import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony } from './rowHouse'
import { driveway } from './forestView'
import { fanlights, pairedRooms, shutters, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0143158', { anchor: -8790.59, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x373634,
    paint: 0x9ba1a9, roof: 'hip', eave: 33.61, peak: 34.86, door: 1.71, garage: 5.72, cut: 5.68, reach: 6.97,
    enamel: 0xf3f2ec, span: 2.61, width: 2.03, recess: .47 }],
  ['0138031', { anchor: -8791.47, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf0ebe2,
    paint: 0x99b39b, roof: 'flat', eave: 33.8, peak: 34.92, door: 2.34, garage: 5.87, cut: 5.62, reach: 7.02,
    enamel: 0xeeece1, span: 2.46, width: 1.31, recess: .58 }],
  ['0124446', { anchor: -8792.15, count: 8, edge: 6, outline: 'plain', trim: 0x47383a,
    paint: 0xe4d4c5, roof: 'hip', eave: 34.12, peak: 35.14, door: 1.94, garage: 5.81, cut: 5.56, reach: 6.93,
    enamel: 0x994a3e, span: 2.48, width: 1.97, recess: .54 }],
  ['0143396', { anchor: -8793.01, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x443f38,
    paint: 0xeadfd1, roof: 'flat', eave: 34.22, peak: 34.94, door: 1.83, garage: 5.61, cut: 5.43, reach: 7.04,
    enamel: 0xdfcebf, span: 2.49, width: 1.81, recess: .72 }],
  ['0107859', { anchor: -8782.23, count: 8, edge: 7, outline: 'plain', project: 'left', trim: 0xf8f5e8,
    paint: 0xb2b78a, roof: 'gable', eave: 34.52, peak: 35.83, door: 1.92, garage: 5.65, cut: 5.16, reach: 6.94,
    enamel: 0xf2f1ec, span: 2.51, width: 1.28, recess: .68 }],
  ['0091897', { anchor: -8799.1, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f2e9,
    paint: 0xf0eee7, roof: 'hip', eave: 34.82, peak: 35.7, door: 5.93, garage: 2.14, cut: 4.01, reach: 6.92,
    enamel: 0xe1ded1, span: 2.49, width: 1.86, recess: .72 }],
  ['0088359', { anchor: -8799.77, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf3f0e8,
    paint: 0xdeceb2, roof: 'hip', eave: 35.07, peak: 36.33, door: 6.21, garage: 1.99, cut: 3.23, reach: 6.99,
    enamel: 0xe2ddd6, span: 2.58, width: 1.41, recess: .78 }],
  ['0096593', { anchor: -8800.12, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x302e31,
    paint: 0xe4d8c7, roof: 'flat', eave: 35.35, peak: 35.75, door: 5.57, garage: 1.82, cut: 3.2, reach: 6.97,
    enamel: 0x3d3330, span: 2.36, width: 1.55, recess: .56 }],
  ['0090948', { anchor: -8800.99, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x3b3b3f,
    paint: 0xeee7d9, roof: 'hip', eave: 36.03, peak: 37.22, door: 5.86, garage: 2.1, cut: 3.22, reach: 6.88,
    enamel: 0xeeece3, span: 2.44, width: 1.72, recess: .43 }],
  ['0088183', { anchor: -8802.05, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f2ea,
    paint: 0xe0cdab, roof: 'hip', eave: 36.31, peak: 37.45, door: 5.94, garage: 2.21, cut: 4.7, reach: 6.75,
    enamel: 0xf5f3ea, span: 2.46, width: 1.63, recess: .73 }],
  ['0072925', { anchor: -8804.16, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xefece3,
    paint: 0xa79777, roof: 'flat', eave: 36.45, peak: 37.13, door: 1.75, garage: 5.46, cut: 7.35, reach: 6.6,
    enamel: 0x9b896d, span: 2.52, width: 2.33, recess: .83 }],
  ['0148173', { anchor: -8798.67, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1eee7,
    paint: 0xe1debf, roof: 'flat', eave: 36.49, peak: 36.87, door: 2.18, garage: 5.54, cut: 6.84, reach: 6.75,
    enamel: 0xe1dac2, span: 2.38, width: 2.44, recess: 1.23 }],
  ['0055152', { anchor: -8803.75, count: 10, edge: 8, outline: 'plain', trim: 0x29494d,
    paint: 0xe7e5d8, roof: 'slope', eave: 36.21, peak: 37.48, door: 1.93, garage: 5.84, cut: 6.67, reach: 6.36,
    enamel: 0x245150, span: 2.37, width: 2.21, recess: .44 }],
  ['0065634', { anchor: -8808.07, count: 10, edge: 4, outline: 'plain', project: 'right', trim: 0xf2ece5,
    paint: 0xb8a36e, roof: 'hip', eave: 37.05, peak: 38.24, door: 1.98, garage: 5.62, cut: 6.34, reach: 6.32,
    enamel: 0xad9567, span: 2.47, width: 2.21, recess: .57 }],
  ['0115747', { anchor: -8800.77, count: 10, edge: 8, outline: 'plain', project: 'right', trim: 0xf1e9dc,
    paint: 0xb0a492, roof: 'flat', eave: 37, peak: 37.68, door: 1.89, garage: 5.37, cut: 6.31, reach: 6.27,
    enamel: 0xb7a998, span: 2.39, width: 1.98, recess: .38 }],
  ['0141283', { anchor: -8801.46, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xd9d2ba,
    paint: 0xe1cc99, roof: 'flat', eave: 37.15, peak: 37.58, door: 1.91, garage: 5.68, cut: 6.57, reach: 5.81,
    enamel: 0xd6c6bb, span: 2.39, width: 2.13, recess: .51 }],
  ['0097639', { anchor: -8792.32, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0xf3f1e9,
    paint: 0xf1efe9, roof: 'gable', eave: 37.29, peak: 39.12, door: .94, garage: 5.43, cut: 7.46, reach: 6.52,
    enamel: 0xe0dcd3, span: 2.54, width: 1.03, recess: .17 }],
  ['0142511', { anchor: -8803.19, count: 4, edge: 2, outline: 'plain', trim: 0x4f3b39,
    paint: 0xeed8cb, roof: 'slope', eave: 37.81, peak: 39.06, door: 2.07, garage: 5.6, cut: 6.07, reach: 6.56,
    enamel: 0xdfcbbf, span: 2.43, width: 2.52, recess: 1.89 }],
  ['0137503', { anchor: -8804.07, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf3f4ee,
    paint: 0xbfc8d2, roof: 'flat', eave: 37.99, peak: 38.79, door: 2.12, garage: 5.54, cut: 7.55, reach: 5.62,
    enamel: 0xb8bfc7, span: 2.57, width: 1.79, recess: .53 }],
  ['0148303', { anchor: -8804.73, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xb29775,
    paint: 0xe8dfce, roof: 'hip', eave: 38.18, peak: 39.65, door: 1.69, garage: 5.27, cut: 6.72, reach: 6.74,
    enamel: 0xc2ad8b, span: 2.17, width: 2.24, recess: .89 }],
  ['0113308', { anchor: -8810.57, count: 6, edge: 4, outline: 'plain', project: 'right', trim: 0xf5f3ec,
    paint: 0xded9ca, roof: 'gable', eave: 38.28, peak: 39.71, door: 1.82, garage: 5.51, cut: 6.88, reach: 6.83,
    enamel: 0xdbd5c5, span: 2.32, width: 2.32, recess: .67 }],
  ['0087546', { anchor: -8811.87, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf0f0ea,
    paint: 0xb0bdad, roof: 'hip', eave: 38.47, peak: 39.58, door: 1.96, garage: 5.43, cut: 6.57, reach: 6.69,
    enamel: 0x9ba696, span: 2.41, width: 2.26, recess: .88 }],
  ['0096592', { anchor: -8795.73, count: 8, edge: 7, outline: 'plain', project: 'left', trim: 0x373737,
    paint: 0xe3d5ad, roof: 'hip', eave: 38.56, peak: 39.36, door: 5.91, garage: 2.14, cut: 2.73, reach: 6.59,
    enamel: 0xd4c7ac, span: 2.45, width: 2.19, recess: .59 }],
  ['0140943', { anchor: -8778.53, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf7f5e9,
    paint: 0xd6cbb0, roof: 'flat', eave: 33.27, peak: 34.04, door: 1.93, garage: 5.58, cut: 4.92, reach: 6.96,
    enamel: 0xcfc3a3, span: 2.56, width: 1.25, recess: .34 }],
])

export const rivera42WestSite = (id: string) => homes.has(id)

const rivera = '0140943', gray = '0143158', mint = '0138031', russet = '0124446', blue = '0143396', sage = '0107859'
const chalk = '0091897', cream = '0088359', stripe = '0096593', ivoryHouse = '0090948', sand = '0088183'
const khaki = '0072925', porch = '0148173', green = '0055152', olive = '0065634', grayBoard = '0115747'
const red = '0141283', white = '0097639', blush = '0142511', spruce = '0137503', moss = '0148303'
const clay = '0113308', aqua = '0087546', santiago = '0096592'

function highRooms(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { eave, peak, trim } = h
  const y = eave - 2.39
  const left = [rivera, gray, mint, sage, stripe, sand].includes(id) ? 1.42 :
    [ivoryHouse, chalk, green, santiago].includes(id) ? 2.58 : 2.06
  const right = [rivera, gray, chalk, cream, stripe, ivoryHouse, sand].includes(id) ? 1.57 :
    [khaki, porch, green, red, olive, blush, clay, white, aqua].includes(id) ? 2.94 : 2.26
  const center = l.len / 2, x = r.len / 2
  if ([rivera, mint, green, red, moss, santiago].includes(id)) {
    const color = id === red ? 0x793036 : id === mint ? 0x6e897a : 0xb4aa95
    for (const face of id === mint || id === rivera ? [l] : [l, r]) {
      const n = id === mint || id === rivera ? 11 : 15
      for (let j = 0; j < n; j++) face.ledge(color, face.len * (j + 0.5) / n, eave - 1.42, 0.028, 2.91, 0.035, 0.021)
    }
  }
  if (id === rivera || id === mint) {
    for (let j = -3; j <= 3; j++) {
      const height = 0.14 + (3 - Math.abs(j)) * 0.05
      l.ledge(h.paint, center + j * 0.47, peak + height / 2, 0.47, height, 0.26, -0.083)
    }
  }
  if (id === spruce || id === clay || id === aqua) {
    for (const face of [l, r]) for (let j = 0; j < 14; j++)
      face.ledge(id === spruce ? 0x919fa9 : 0x9a9b8e, face.len / 2, eave - j * 0.218, face.len, 0.034, 0.047, 0.013)
  }
  windowPane(l, center, y, left, id === green || id === blush ? 1.52 : 1.86, left > 2.28 || id === white ? 3 : 2, 0.08, trim)
  windowPane(r, x, y, right, id === mint || id === moss ? 2.06 : 1.9, right > 2.21 ? 3 : 2, 0.08, trim)
  if (id === gray || id === ivoryHouse) {
    shutters(l, y, left, ivory, id === ivoryHouse)
    shutters(r, y, right, ivory, id === ivoryHouse)
  }
  if (id === blue) shutters(l, y, left, 0x788ba2, true)
  if (id === sage) shutters(l, y, left, 0xbcb894, true)
  if (id === cream) shutters(r, y, right, 0xc3a77f, true)
  if (id === gray || id === blue || id === sage || id === sand)
    balcony(l, left + 0.19, y - 0.09, id === sage ? ivory : iron, false)
  if (id === chalk || id === sand) balcony(r, right + 0.19, y - 0.13, iron, false)
  if (id === aqua || id === olive) balcony(l, l.len, y - 0.39, ivory, true)
  if (id === spruce || id === red) w.ledge(id === red ? 0x853738 : 0xa2a9af, w.len / 2, peak - 0.1, w.len, 0.22, 1.39, 0.59)
  if (id === stripe || id === green) {
    const color = id === green ? h.enamel : trim
    for (const face of [l, r]) face.ledge(color, face.len / 2, id === green ? eave - 2.78 : peak - 0.15,
      face.len, 0.15, 0.22, 0.086)
    if (id === stripe) for (const face of [l, r])
      face.ledge(trim, face.len / 2, eave - 0.34, face.len * 0.63, 0.09, 0.49, 0.21)
    else {
      for (const u of [0.34, center, l.len - 0.34]) l.ledge(color, u, y - 0.11, 0.059, 0.97, 0.081, 0.29)
      l.ledge(color, center, y + 0.32, 3.18, 0.077, 0.065, 0.29)
    }
  }
  if (id === blush) for (const j of [-1, 0, 1]) {
    const x = center + j * 0.96
    for (let k = -3; k <= 3; k++) {
      const pt = (a: number) => l.pt(x + a * 0.136, y - 0.36 + 0.026 * a * a, 0.125)
      w.b.rod(iron, pt(k - 0.5), pt(k + 0.5), 0.025)
    }
  }
  if (id === clay) for (let j = 1; j <= 5; j++) r.ledge(iron, x, eave + 0.2 + j * 0.09, 0.23, 0.043, 0.06, 0.12)
  if (id === moss || id === gray) for (const face of [l, r]) {
    const n = id === moss ? 3 : 14
    for (let i = 1; i < n; i++) face.ledge(id === moss ? trim : 0xcfc7b9, face.len / 2,
      y + 1.83 * i / n, face === l ? left : right, 0.046, 0.055, 0.146)
  }
  if ([spruce, red, grayBoard].includes(id)) {
    l.ledge(h.paint, center, y - 0.18, left + 0.38, 0.16, 0.41, 0.18)
  }
}

function yard(w: Wall, id: string, parts: Part[], near: boolean) {
  if (id === olive || id === clay || id === blush) {
    const [u, reach, width, height] = id === olive ? [7.26, 4.14, 0.19, 0.84] :
      id === clay ? [3.51, 0.86, 1.07, 0.46] : [0.31, 0.64, 0.51, 0.32]
    const y = w.b.at(...point(w, u, reach))
    block(w, parts, u, width, reach, reach + 0.01, y - 0.41, y + height, 0x92533d, 0xab755b)
    if (near) for (let j = 1; j < height * 9; j++)
      w.ledge(0xc39880, u, y + j * 0.11, width + 0.015, 0.019, reach + 0.024, reach / 2)
  }
  if (id === spruce || id === green || id === cream) {
    const [u, end, height] = id === green ? [0.29, 2.26, 3.48] : id === spruce ? [3.62, 2.56, 5.84] : [3.94, 1.96, 3.18]
    const y = w.b.at(...point(w, u, end))
    block(w, parts, u, 0.21, end, 0.21, y - 0.41, y + height * 0.82, 0x614935)
    if (near) for (let j = 0; j < 11; j++) {
      const span = id === spruce ? 1.95 - j * 0.11 : 1.34
      w.b.solid('crown', j % 2 ? 0x2b4127 : 0x344c29, ...w.pt(u + Math.sin(j * 2.38) * span / 3,
        y + height * (0.25 + j * 0.064), end - 0.14 + Math.cos(j * 2.38) * span / 3), span, height * 0.32, span)
    }
  }
  if (!near) return
  if (id === gray || id === mint || id === cream || id === ivoryHouse || id === blue || id === aqua) {
    for (const x of id === ivoryHouse || id === cream ? [0.52, 3.84, 7.13] : [0.49, 3.29]) {
      if (id === gray) {
        for (let i = 0; i < 6; i++) w.b.solid('crown', 0x354428, ...w.pt(x + 0.39 * Math.sin(i * 3.75), w.b.at(...point(w, x, 0.92)) + 0.4 + i * 0.23, 0.92), 0.71, 0.67, 0.69)
      } else shrub(w, x, 0.87, id === aqua || id === mint || id === blue ? 1.92 : 1.19)
    }
  }
}

function ground(w: Wall, id: string, h: PairHouse) {
  const { garage, enamel, door, eave, reach, recess = 0 } = h
  const path = id === white ? 0xa75f57 : id === ivoryHouse ? 0x998f82 : 0xbfb5a6
  if (id === blush || id === porch) {
    const back = panel(w, 0, w.len, -recess)
    const y = w.b.at(...point(back, door, 0))
    driveway(back, door, door, reach + recess, path, 2.13)
    back.face('flat', id === blush ? 0x827168 : 0x93846a, door - h.width / 2 - 0.05, y - 0.18, h.width + 0.1, 2.93, 0.017)
    back.face('flat', 0x463f38, door - 0.043, y, 1.11, 2.34, 0.035)
    back.face('flat', id === blush ? 0xc2a79c : 0xd0c7ab, door + 0.02, y, 0.98, 2.23, 0.06)
    back.ledge(iron, door + 0.19, y + 1.02, 0.089, 0.16, 0.07, 0.097)
    windowPane(back, door - 0.61, y + 0.63, 1.04, 1.49, 2, 0.07, 0x806f62)
    if (id === blush) {
      const x = h.width / 2
      for (const s of [-1, 1]) for (let j = 0; j < 9; j++) {
        const d = (j + 0.5) * x / 9
        const height = 0.55 * (1 - Math.sqrt(1 - (d / x) ** 2))
        w.ledge(h.paint, door + s * d, eave - 2.92 - height / 2, x / 9, height + 0.04, 0.28, -0.122)
      }
    }
  } else {
    const style = [sage, chalk, khaki, green, white].includes(id) ? 'round' :
      [gray, mint, ivoryHouse, olive, moss, clay, aqua, santiago].includes(id) ? 'cross' : 'bars'
    pairEntry(w, h, style, path)
  }
  if (id === green) {
    const at = panel(w, 0, w.len, -recess)
    const y = w.b.at(...point(at, door, 0)) + 1.22
    for (let i = 0; i < 16; i++) {
      const pt = (a: number, r: number) => at.pt(door + r * Math.cos(Math.PI * a / 8), y + r * Math.sin(Math.PI * a / 8), 0.205)
      w.b.rod(ivory, pt(i, 0.37), pt(i + 1, 0.37), 0.044)
      w.b.rod(0xa09789, pt(i, 0.38), pt(i + 1, 1.03), 0.028)
    }
    // The unobstructed angle 943096296492588 shows four fanlights over
    // four rows of solid panels. The closer camera is behind a container.
    const base = w.b.at(...point(w, garage, 0))
    driveway(w, garage, h.cut, reach, path, h.span + 0.27)
    w.face('flat', enamel, garage - h.span / 2, base - 0.22, h.span, 2.51, 0.06)
    const step = h.span / 4
    for (let col = 0; col < 4; col++) {
      const x = garage + (col - 1.5) * step
      for (let row = 0; row < 5; row++)
        w.face('flat', 0xe7e3d8, x - step / 2 + 0.04, base + row * 0.44 + 0.03, step - 0.08, 0.37, 0.082)
      if (col === 0 || col === 3)
        w.ledge(enamel, x, base + 0.22, 0.078, 0.078, 0.05, 0.12)
    }
    fanlights(w, h, base, 4)
    for (const sign of [-1, 1])
      w.ledge(iron, garage + sign * 1.48, base + 1.67, 0.17, 0.24, 0.11, 0.09)
    return
  }
  const panelColor = id === stripe || id === russet ? 0xe7e3d8 : id === mint ? 0x8da793 :
    [cream, spruce, moss, aqua].includes(id) ? 0xcebea8 : enamel
  const lights = [rivera, mint, chalk, cream, ivoryHouse, sand, olive, red, blush, spruce, clay, aqua, santiago].includes(id)
  const y = pairDrive(w, h, panelColor, lights ? id === blush ? 6 : 3 : 0, path)
  if (id === white) windowPane(w, 2.44, y + 1.04, 1.25, 1.08, 3, 0.074, ivory)
  if (id === stripe || id === chalk || id === ivoryHouse) for (const x of [garage + 1.69, garage + 2.19]) {
    for (const sign of [-1, 1]) for (const k of [-1, 1])
      w.b.rod(iron, w.pt(x + k * 0.124, y + 1.61, 0.08), w.pt(x, y + 1.61 + sign * 0.124, 0.08), 0.049)
  }
  if (id === blue) for (let j = 0; j < 7; j++)
    w.b.solid('crown', j % 2 ? 0x923445 : 0xb33450, ...w.pt(0.63 + 0.42 * Math.sin(j * 2.39), y + 1.31 + j * 0.13, 1.02), 0.88, 0.89, 0.78)
  if (id === grayBoard) {
    for (let j = 0; j < 7; j++) w.ledge(j % 2 ? 0xb08361 : 0xa87750, door + (j - 3) * 0.26,
      y + 1.12, 0.251, 2.2, 0.08, -recess + 0.24)
  }
}

export function rivera42West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || h.anchor !== p[0][0]) return
  const parts: Part[] = []
  const tile = id === moss || id === sage ? 0x435647 : id === cream || id === gray || id === green ? 0x825b4b :
    id === stripe ? iron : id === blush ? 0xa38a71 : 0x696b69
  const { w, l, r } = pairedRooms(b, lot, parts, h, tile, id === grayBoard ? 0xdad3c4 : h.paint,
    id === white || id === moss ? 'slope' : 'hip')
  if (id === moss) {
    // The right cap has a broad clipped ridge and sloping green front.
    const { eave, peak } = h
    const a = r.pt(-0.06, eave, 0.23), b = r.pt(r.len + 0.06, eave, 0.23)
    const c = r.pt(r.len - 0.61, peak, -1.76), d = r.pt(0.61, peak, -1.76)
    w.b.quad('flat', 0x435647, a, b, c, d)
    w.b.quad('flat', 0x3b4f3e, d, c, r.pt(r.len + 0.06, eave, -4.19), r.pt(-0.06, eave, -4.19))
    w.b.triangle('flat', 0x394b3c, a, d, r.pt(0, eave, -3.58))
    w.b.triangle('flat', 0x394b3c, b, r.pt(r.len, eave, -3.58), c)
  }
  if ([rivera, gray, mint, russet, sage, white].includes(id)) {
    const u = id === white || id === russet ? w.len - 0.39 : 3.74
    const top = h.peak + (id === gray ? 0.86 : id === rivera ? 0.4 : 0.38)
    block(w, parts, u, 0.68, -0.62, 0.75, h.eave - 0.17, top, h.paint)
    if (near) w.ledge(iron, u, top, 0.69, 0.14, 0.78, -0.98)
  }
  if (id === red || id === green || id === spruce) {
    const color = id === red ? 0x983c3c : h.paint
    block(w, parts, w.len / 2, w.len, 0.012, 0.19, h.eave - 2.89, h.eave, color)
    if (id === red && near) r.face('flat', color, 0, h.eave - 2.91, r.len, 2.91, 0.01)
  }
  yard(w, id, parts, near)
  if (near) {
    highRooms(w, l, r, h, id)
    ground(w, id, h)
    if (id === rivera || id === santiago) {
      const edge = id === rivera ? 3 : 6
      const side = new Wall(b, ...p[edge], ...p[(edge + 1) % p.length])
      for (const u of id === rivera ? [1.31, 7.08] : [1.89, 5.77, 9.43])
        windowPane(side, u, h.eave - 2.43, 1.49, 1.84, 2, 0.073, h.trim)
      if (id === rivera) windowPane(side, 7.08, h.eave - 5.18, 1.19, 1.15, 2, 0.071, h.trim)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
