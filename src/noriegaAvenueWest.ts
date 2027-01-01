import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, shrub, windowPane, type Part } from './houseDetails'
import { gate, stoop } from './surveyDetails'
import { driveway } from './forestView'
import { fanlights } from './avenuePair'
import { balcony, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'

// West side of 41st. The green corner at the north end belongs to the Noriega segment.
const homes = new Map<string, House>([
  ['0138784', { anchor: -8611.1, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x8d3a3c,
    paint: 0xe6e4db, roof: 'hip', eave: 34.16, peak: 35.19, door: 5.42, garage: 1.92, cut: 2.17, reach: 11.27,
    enamel: 0xe0d9ce, span: 2.46, width: 1.56, recess: 0 }],
  ['0143523', { anchor: -8600.96, count: 8, edge: 7, outline: 'plain', project: 'right', trim: 0x8c8377,
    paint: 0xd6d3c2, roof: 'hip', eave: 34.39, peak: 35.39, door: 1.79, garage: 5.41, cut: 6.33, reach: 11.19,
    enamel: 0xe3dfd5, span: 2.46, width: 1.42, recess: 0 }],
  ['0142668', { anchor: -8602.65, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xece9e3,
    paint: 0xeae0b7, roof: 'flat', eave: 34.39, peak: 35.14, door: 6.14, garage: 1.94, cut: 1.92, reach: 11.37,
    enamel: 0xe3d7b7, span: 2.46, width: 1.42, recess: 0 }],
  ['0138362', { anchor: -8613.22, count: 8, edge: 6, outline: 'plain', trim: 0x932733,
    paint: 0xd5c8cc, roof: 'hip', eave: 34.46, peak: 35.42, door: 1.88, garage: 5.49, cut: 6.18, reach: 10.82,
    enamel: 0xb6acae, span: 2.46, width: 1.29, recess: 0.83 }],
  ['0131554', { anchor: -8603.49, count: 8, edge: 7, outline: 'plain', project: 'left', trim: 0xccc7af,
    paint: 0xccbc9d, roof: 'hip', eave: 34.33, peak: 35.31, door: 5.49, garage: 1.95, cut: 2.04, reach: 11.22,
    enamel: 0xcfc4a6, span: 2.46, width: 1.38, recess: 0.34 }],
  ['0140642', { anchor: -8614.93, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x514f51,
    paint: 0xc4c2bf, roof: 'hip', eave: 34.42, peak: 35.32, door: 1.79, garage: 5.17, cut: 6.7, reach: 11.09,
    enamel: 0x625e5c, span: 2.46, width: 1.47, recess: 0 }],
  ['0051731', { anchor: -8615.52, count: 12, edge: 10, outline: 'plain', project: 'left', trim: 0xe8e4dc,
    paint: 0xe5dfd1, roof: 'gable', eave: 34.4, peak: 35.83, door: 5.64, garage: 1.94, cut: 2.65, reach: 11.34,
    enamel: 0xe1d7c6, span: 2.46, width: 1.42, recess: 0.15 }],
  ['0074012', { anchor: -8626.94, count: 10, edge: 4, outline: 'plain', project: 'right', trim: 0xedede9,
    paint: 0xdadbd9, roof: 'hip', eave: 34.29, peak: 35.47, door: 1.81, garage: 5.36, cut: 6.49, reach: 11.2,
    enamel: 0xe5e7e5, span: 2.46, width: 2.11, recess: 0 }],
  ['0138481', { anchor: -8607.45, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0x453736,
    paint: 0xac9d9f, roof: 'flat', eave: 34.49, peak: 35.08, door: 1.86, garage: 5.42, cut: 6.44, reach: 11.25,
    enamel: 0x915253, span: 2.46, width: 1.49, recess: 0 }],
  ['0070420', { anchor: -8624.24, count: 8, edge: 2, outline: 'plain', trim: 0xe7e7e2,
    paint: 0xdfd1ac, roof: 'hip', eave: 34.43, peak: 35.41, door: 6.33, garage: 3.01, cut: 4.43, reach: 10.34,
    enamel: 0x3c4c61, span: 4.17, width: 1.27, recess: 0 }],
  ['0110416', { anchor: -8620.3, count: 8, edge: 6, outline: 'plain', trim: 0x305171,
    paint: 0x828d47, roof: 'hip', eave: 34.37, peak: 35.24, door: 1.96, garage: 5.27, cut: 6.28, reach: 10.54,
    enamel: 0x7f944e, span: 2.46, width: 1.53, recess: 0.61 }],
  ['0133130', { anchor: -8619.6, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x807e79,
    paint: 0xdfdfd4, roof: 'gable', eave: 34.39, peak: 35.78, door: 5.93, garage: 1.94, cut: 2.07, reach: 11.19,
    enamel: 0xcec8bb, span: 2.46, width: 1.44, recess: 0 }],
  ['0138986', { anchor: -8620.15, count: 8, edge: 6, outline: 'plain', trim: 0xe4e2da,
    paint: 0xe5e2d2, roof: 'hip', eave: 34.39, peak: 35.33, door: 1.81, garage: 5.52, cut: 6.24, reach: 11.1,
    enamel: 0xe8e4dd, span: 2.46, width: 1.49, recess: 0 }],
  ['0134744', { anchor: -8611.07, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xa69e91,
    paint: 0xdbd9c7, roof: 'hip', eave: 34.3, peak: 35.26, door: 5.68, garage: 1.96, cut: 2.53, reach: 11.24,
    enamel: 0xe7e4de, span: 2.46, width: 1.49, recess: 0 }],
  ['0140665', { anchor: -8621.81, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xe3dfd7,
    paint: 0xcdc9c5, roof: 'flat', eave: 34.21, peak: 35.07, door: 1.52, garage: 5.51, cut: 7.01, reach: 11.19,
    enamel: 0xd9d4cc, span: 2.46, width: 1.42, recess: 0 }],
  ['0119667', { anchor: -8612.92, count: 14, edge: 0, outline: 'plain', project: 'left', trim: 0x8e4240,
    paint: 0xdab5b1, roof: 'gable', eave: 34.12, peak: 35.61, door: 0.63, garage: 3.18, cut: 3.8, reach: 11.36,
    enamel: 0x934c48, span: 2.89, width: 1.18, recess: 0 }],
  ['0043162', { anchor: -8625.64, count: 12, edge: 10, outline: 'plain', project: 'left', trim: 0xeae6d9,
    paint: 0xded2ae, roof: 'hip', eave: 34.13, peak: 35.29, door: 1.93, garage: 5.62, cut: 5.34, reach: 11.39,
    enamel: 0xd5c9ab, span: 2.46, width: 2.36, recess: 2.58 }],
  ['0077059', { anchor: -8628.67, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x7d3433,
    paint: 0xe9dfd0, roof: 'hip', eave: 34.06, peak: 35.19, door: 2.16, garage: 5.72, cut: 5.6, reach: 9.8,
    enamel: 0xe6ddcc, span: 2.46, width: 1.96, recess: 0 }],
  ['0105190', { anchor: -8612.99, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xc4c1bc,
    paint: 0xd4d8dc, roof: 'flat', eave: 34.02, peak: 34.83, door: 2.01, garage: 5.44, cut: 4.89, reach: 9.78,
    enamel: 0xe4e6e6, span: 2.46, width: 1.63, recess: 0.2 }],
  ['0154128', { anchor: -8622.29, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x744939,
    paint: 0xdfbf9f, roof: 'hip', eave: 33.82, peak: 34.85, door: 5.46, garage: 1.91, cut: 2.26, reach: 8.5,
    enamel: 0xe9e7e0, span: 2.46, width: 1.53, recess: 0 }],
  ['0153420', { anchor: -8614.48, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x393438,
    paint: 0x655e62, roof: 'flat', eave: 33.74, peak: 34.41, door: 1.39, garage: 5.38, cut: 6.51, reach: 8.57,
    enamel: 0x533730, span: 2.46, width: 1.21, recess: 0 }],
  ['0154187', { anchor: -8615.27, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xa04b45,
    paint: 0xe8e4dc, roof: 'hip', eave: 33.54, peak: 34.62, door: 5.53, garage: 1.9, cut: 2.89, reach: 8.95,
    enamel: 0xe6ddd0, span: 2.46, width: 1.44, recess: 0 }],
  ['0153252', { anchor: -8615.27, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0xeae8de,
    paint: 0x57758b, roof: 'hip', eave: 33.35, peak: 34.52, door: 5.37, garage: 1.86, cut: 2.04, reach: 8.66,
    enamel: 0x607d94, span: 2.46, width: 1.46, recess: 0 }],
  ['0139408', { anchor: -8600.64, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xe3e3dc,
    paint: 0xb6c4a1, roof: 'hip', eave: 34.05, peak: 35.34, door: 1.76, garage: 5.44, cut: 5.09, reach: 10.94,
    enamel: 0xbbb9a7, span: 2.46, width: 1.37, recess: 0 }],
])

export const noriegaAvenueWestSite = (id: string) => homes.has(id)

// This 1.35 m strip was extruded to the fallback nine metres. Of 479 interior
// laser returns, the 99th percentile is 29.1 m against ground at 28.8 m.
export function clearNoriegaYard(lot: Building) {
  return lot.id === '0172735' && lot.p.length === 4 && lot.p[0][0] === -8642.33
}

function roofs(w: Wall, left: Wall, right: Wall, parts: Part[], h: House, id: string) {
  const { eave, peak, paint, roof, trim = ivory } = h
  const [bay, other] = h.project === 'right' ? [right, left] : [left, right]
  const red = id === '0119667' || id === '0138784'
  const tile = red ? 0x854443 :
    ['0138362', '0131554', '0143523', '0140642', '0154128'].includes(id) ? 0x90715a : 0x494749
  if (roof === 'flat') {
    roomRoof(bay, parts, h, 'flat')
    roomRoof(other, parts, h, 'flat', paint, peak - 0.33)
    return
  }
  if (!h.project) {
    if (id === '0070420' || id === '0110416') {
      saddle(panel(w, 0, w.len, id === '0070420' ? 0.56 : 0.93), parts, eave, peak, 3.52,
        id === '0070420' ? 0x774237 : tile, paint, true)
    } else shortHip(w, parts, h, id === '0138986' ? 0x6e4739 : tile)
  } else {
    if (roof === 'gable') roomRoof(bay, parts, h, 'gable', tile)
    else shortHip(bay, parts, h, tile)
    saddle(other, parts, eave, peak - (roof === 'gable' ? 0.48 : 0.16), 3.49, tile, paint, true)
  }
  if (['0138784', '0077059', '0154187', '0138362'].includes(id))
    for (const r of [left, right]) r.ledge(trim, r.len / 2, eave - 0.046, r.len, 0.14, 0.23, 0.1)
}

const widths: Record<string, [number, number]> = {
  '0139408': [1.46, 2.47], '0138784': [1.61, 1.48], '0143523': [1.48, 2.29],
  '0138362': [1.51, 1.54], '0140642': [1.43, 1.98], '0051731': [1.63, 1.39],
  '0074012': [1.43, 2.05], '0138481': [1.49, 2.21], '0070420': [3.11, 2.58],
  '0110416': [1.86, 1.74], '0138986': [1.56, 1.68], '0140665': [1.26, 2.31],
  '0119667': [1.73, 1.43], '0043162': [1.54, 1.41], '0077059': [1.31, 2.51],
  '0105190': [1.29, 2.42], '0153420': [1.54, 2.16],
}

function upper(w: Wall, left: Wall, right: Wall, id: string, h: House) {
  const { trim = ivory, eave, paint } = h
  const [lw, rw] = widths[id] ?? [2.13, 1.5]
  const full = id === '0138362' || id === '0110416'
  const pair = id === '0138986'
  const shade = id === '0140665' || id === '0105190' || id === '0153420'
  for (const [r, span] of [[left, lw], [right, rw]] as const) {
    const x = r.len / 2
    const tall = full || pair || (id === '0051731' && r === left) || (r === right && ['0140642', '0119667', '0105190'].includes(id))
    const color = id === '0154128' || id === '0142668' || shade && id !== '0153420' ? ivory : trim
    windowPane(r, x, eave - (tall ? 2.67 : 2.32), span, tall ? 2.15 : 1.76, span > 2.05 ? 3 : 2, 0.034, color)
    if (shade) r.ledge(paint, x, eave - 0.39, span + 0.59, 0.14, 0.42, 0.19)
    if (pair || (r === right && ['0140642', '0140665', '0105190'].includes(id)))
      balcony(r, span + 0.35, eave - 2.81, pair ? ivory : iron, false)
    if (id === '0110416')
      for (const d of [-1, 1]) r.ledge(trim, x + d * 1.08, eave - 1.59, 0.4, 2.09, 0.091, 0.069)
    if (id === '0051731' && r === left) {
      r.ledge(trim, x, eave - 2.08, span, .085, .1, .14)
      r.ledge(trim, x, eave - 2.68, span + .17, .12, .27, .13)
    }
    if (id === '0051731' && r === left)
      for (let i = 1; i <= 5; i++) {
        const width = r.len * (1 - i / 6)
        r.ledge(0xbfbbae, x, eave + i * 0.201, width, 0.04, 0.074, 0.065)
      }
  }
  if (id === '0119667') balcony(right, right.len, eave - 2.98, trim, true)
  if (full) {
    balcony(w, w.len, eave - 2.98, id === '0138362' ? ivory : trim, true)
    for (const u of [0.09, w.len / 2, w.len - 0.09])
      w.ledge(trim, u, eave - (id === '0138362' ? 2.52 : 1.49), 0.083, id === '0138362' ? 0.96 : 3, 0.089, 0.56)
    w.ledge(trim, w.len / 2, eave - 3.05, w.len, 0.12, 0.15, 0.55)
  }
  if (id === '0077059' || id === '0105190')
    for (const x of [0.38, left.len - 0.38]) left.ledge(paint, x, eave - 3.21, 0.38, 0.41, 0.58, -0.23)
}

function streetLevel(w: Wall, id: string, h: House) {
  const { door: u, garage: g, span, cut, enamel, width = 1.43, trim = ivory, paint, recess = 0 } = h
  const floor = w.b.at(...point(w, g, 0))
  const red = id === '0153420'
  // Stop the private paving before the sidewalk on this block.
  const reach = h.reach - 2.6
  driveway(w, g, cut, reach, red ? 0xa46e61 : 0xbcb8b2, span + 0.36)
  const grid = ['0138784', '0143523', '0142668', '0138362', '0070420', '0119667', '0043162', '0077059', '0154187', '0153252']
  if (grid.includes(id)) paneled(w, g, span, floor, id === '0119667' ? 0xc58e86 : trim, enamel)
  else garage(w, g, floor, span, enamel, ['0074012', '0134744', '0154128', '0153420'].includes(id))
  if (id === '0070420') {
    for (const s of [-1, 1]) w.ledge(ivory, g + s * span / 4, floor + 1.07, 0.067, 2.21, 0.061, 0.113)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++)
        w.ledge(0x71819b, g + (i - 1.5) * span / 4, floor + j * 0.55 + 0.28, 0.72, 0.23, 0.025, 0.114)
    }
  }
  if (id === '0051731') {
    fanlights(w, h, floor, 2)
    w.ledge(trim, g, floor + 2.34, span + .22, .11, .28, .13)
    w.ledge(0x924c42, .31, floor + .14, .56, .32, .12, .07)
  }
  if (id === '0119667') {
    // Two timber planters run beside the stair path in view 1218069955277946.
    for (const depth of [3.38, 6.28]) {
      const center = 5.54 + depth * .045
      const y = w.b.at(...point(w, center, depth))
      w.ledge(0x644838, center, y + .17, 1.27, .46, 2.51, depth)
      w.ledge(0x45382c, center, y + .41, 1.17, .05, 2.4, depth)
      for (const side of [-1, 1]) {
        w.ledge(0x85614c, center + side * .6, y + .43, .1, .09, 2.51, depth)
        w.ledge(0x85614c, center, y + .43, 1.27, .09, .1, depth + side * 1.21)
      }
    }
    shrub(w, 5.66, 2.93, 1.76)
    shrub(w, 5.79, 4.06, .95)
    return
  }
  const at = panel(w, 0, w.len, -recess)
  const y = w.b.at(...point(at, u, 0))
  driveway(at, u, u, reach + recess, red ? 0xa46e61 : 0xafa89e, Math.min(1.42, width))
  if (id === '0070420' || id === '0051731' || id === '0153420') {
    const c = id === '0070420' ? 0x213761 : red ? 0x382e29 : 0x713933
    if (id === '0051731') arch(at, u, y, .66, 2.01, .32, .062, paint, c)
    else at.face('flat', c, u - 0.59, y - 0.25, 1.18, 2.57, 0.038)
    at.ledge(0xcbad73, u - 0.41, y + 1.01, 0.049, 0.16, 0.06, 0.084)
  } else if (id === '0077059' || id === '0154128') {
    const round = id === '0077059', half = width / 2
    const spring = round ? 1.39 : 1.91, rise = round ? 0.94 : 0.35
    arch(at, u, y, half, spring, rise, 0.053, paint, 0x29252a)
    const bar = round ? 0x96929b : trim
    for (let i = -6; i <= 6; i++) {
      const t = i / 7, height = spring + rise * Math.sqrt(1 - (round ? t * t : Math.abs(t)))
      at.ledge(bar, u + half * t, y + height / 2, 0.034, height, 0.053, 0.128)
    }
    for (const z of [0.22, 0.91, 1.41]) at.ledge(bar, u, y + z, width, 0.037, 0.054, 0.126)
    if (round) for (const d of [-1, 1]) for (const a of [-1, 1])
      at.b.rod(bar, at.pt(u, y + 1.07 + a, 0.16), at.pt(u + d * 0.84, y + 1.07, 0.16), 0.035)
  } else {
    gate(at, u, Math.min(width - 0.07, 1.98), id === '0074012' ? 0x929493 : ['0138481', '0134744', '0142668', '0154187'].includes(id) ? 0x716f73 : iron, true)
    if (['0139408', '0138784', '0143523', '0140642', '0110416', '0133130', '0138986', '0105190', '0153252'].includes(id)) {
      arch(at, u, y, width / 2, 1.98, 0.36, 0.061, paint, iron)
    }
  }
  if (id === '0134744' || id === '0043162')
    w.ledge(iron, g, floor + 1.76, span - 0.27, 0.21, 0.034, 0.13)
  if (id === '0138481' || id === '0051731') {
    const x = id === '0138481' ? g + 1.71 : g - 1.63
    driveway(w, x, x + cut - g, reach, 0xa06752, 0.46)
  }
  if (id === '0131554' || id === '0138362') {
    const positions = id === '0131554' ? [3.42, 4.68, 6.62] : [0.38, 3.44, 6.85]
    for (const x of positions) shrub(w, x, id === '0131554' ? 1.46 : 0.86, x === 3.44 ? 1.93 : 3.69)
  }
  if (id === '0138481' || id === '0142668' || id === '0074012' || id === '0043162' || id === '0051731') {
    const a = id === '0142668' ? 4.65 : id === '0051731' ? 4.07 : 3.56
    const tree = id === '0051731'
    w.ledge(0x8f4c39, a, floor + 0.13, 1.23, 0.57, 0.82, 0.48)
    if (tree) {
      w.b.post(0x57422e, ...w.pt(a, floor, 0.58), 1.79, 0.099)
      w.b.solid('crown', 0x34412a, ...w.pt(a, floor + 1.96, 0.58), 1.96, 1.85, 1.79)
    } else shrub(w, a, 0.53, id === '0043162' ? 1.75 : 0.73)
  }
  if (id === '0154187' || id === '0110416') {
    for (const x of id === '0154187' ? [3.68, 6.89] : [0.61, 3.44]) shrub(w, x, 0.68, 2.01)
  }
  if (id === '0105190' || id === '0077059')
    for (const x of [0.39, 3.26]) for (const z of [1.13, 2.31, 3.47, 4.55]) shrub(w, x, z, 1.03)
  if (id === '0043162') {
    for (const x of [0.12, w.len - 0.17]) for (let i = 0; i < 8; i++) {
      const v = i * 1.17 + 0.63
      w.ledge(0x994b3b, x, w.b.at(...point(w, x, v)) + 0.09, 0.2, 0.35, 1.18, v)
    }
  }
}

export function noriegaAvenueWest(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { wall, left, right } = rowHouse(b, lot, parts, h)
  roofs(wall, left, right, parts, h, id)
  if (id === '0119667') {
    // The pink house has a raised right entrance in a 1.28 m side notch.
    const landing = new Wall(b, ...p[2], ...p[3])
    const y = h.eave - 2.94
    stoop(landing, h.door, 1.21, y, 3.68, near, access, 0x94837a)
    if (near) {
      landing.face('flat', 0x633933, 0.11, y, 1.04, 2.21, 0.039)
      landing.ledge(0xccab73, 0.91, y + 1.01, 0.051, 0.18, 0.075, 0.094)
      landing.ledge(h.paint, 0.63, y + 2.56, 1.28, 0.69, 1.21, 0.58)
      const foot = b.at(...point(landing, 1.19, 4.78))
      b.rod(iron, landing.pt(1.19, y + 0.89, 1.1), landing.pt(1.19, foot + 0.89, 4.78), 0.049)
      for (let j = 0; j <= 5; j++)
        b.post(iron, ...landing.pt(1.19, y + (foot - y) * j / 5, 1.1 + 3.68 * j / 5), 0.9, 0.029)
      driveway(landing, h.door, h.door, 14.16 - 2.6, 0xa59b8d, 1.13)
    }
  }
  if (near) {
    upper(wall, left, right, id, h)
    streetLevel(wall, id, h)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
