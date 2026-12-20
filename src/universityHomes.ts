import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import { arch, garage, hip, iron, ivory, panel, point, ridge, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, projection, sign, stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { southDrives } from './universitySouth'
import { terraceDrives } from './universityTerrace'
import { measuredHeight, recordProfile } from './surveyLevels'

// East side, looking uphill from Mansell. Eaves and peaks are absolute
// elevations. The grade changes by almost two metres across some garages.
type Front = {
  edge: number
  eave: number
  roof: 'gable' | 'hip' | 'flat'
  paint: number
  trim: number
  door: number
  curb: Point
  windows: [number, number]
  balcony?: 'diamond' | 'square' | 'iron' | 'green'
  boards?: 'horizontal' | 'vertical'
  panes?: boolean
  stepped?: boolean
  bars?: boolean
}
const green = 0x1d5853, wine = 0x682d30, cream = 0xece1c7
const row = new Map<string, Front>([
  ['0129768', { edge: 2, eave: 57.58, roof: 'hip', paint: 0xece8cd, trim: ivory, door: cream, curb: [-1489.03, 7576.75], windows: [1.63, 2.2], balcony: 'diamond' }],
  ['0131160', { edge: 2, eave: 57.61, roof: 'gable', paint: 0xbcc8bc, trim: 0x877365, door: 0xb2bfb4, curb: [-1487.61, 7585.58], windows: [2.21, 2.43] }],
  ['0127847', { edge: 2, eave: 57.62, roof: 'gable', paint: 0xeee0bd, trim: ivory, door: 0xd7c8a5, curb: [-1486.67, 7591.46], windows: [1.97, 2.19], balcony: 'square' }],
  ['0078539', { edge: 2, eave: 57.68, roof: 'hip', paint: 0xf1e5cb, trim: ivory, door: ivory, curb: [-1485.48, 7598.91], windows: [1.96, 2.14], panes: true }],
  ['0128385', { edge: 2, eave: 58.39, roof: 'hip', paint: 0x818991, trim: ivory, door: 0xabaeac, curb: [-1484.22, 7606.75], windows: [1.94, 2.27], balcony: 'diamond', boards: 'vertical', panes: true }],
  ['0060568', { edge: 6, eave: 59.46, roof: 'gable', paint: 0xe6decd, trim: 0xb8a286, door: 0xe7dcc4, curb: [-1483.12, 7613.67], windows: [1.81, 2.33], balcony: 'iron' }],
  ['0128308', { edge: 2, eave: 61.18, roof: 'gable', paint: 0xeae9df, trim: green, door: ivory, curb: [-1481.79, 7621.98], windows: [1.58, 2.36], balcony: 'green', panes: true }],
  ['0081364', { edge: 8, eave: 62.75, roof: 'gable', paint: 0xe3b3ac, trim: wine, door: 0xdfb5ae, curb: [-1480.53, 7629.83], windows: [1.44, 2.37], boards: 'horizontal', panes: true, bars: true }],
  ['0131973', { edge: 1, eave: 64.91, roof: 'hip', paint: 0xe6e5dc, trim: iron, door: ivory, curb: [-1479.42, 7636.76], windows: [1.36, 1.75], boards: 'horizontal', stepped: true, panes: true }],
  ['0112732', { edge: 0, eave: 66.68, roof: 'gable', paint: 0xe9dba0, trim: ivory, door: cream, curb: [-1478.24, 7644.14], windows: [1.36, 2.06], boards: 'horizontal', stepped: true, bars: true }],
  ['0125331', { edge: 4, eave: 69.19, roof: 'flat', paint: 0xc47b64, trim: 0x693e32, door: 0xad6854, curb: [-1477.06, 7651.52], windows: [1.79, 2.24], boards: 'vertical' }],
  ['0153547', { edge: 2, eave: 70.96, roof: 'gable', paint: 0xefe9dc, trim: 0xded8c3, door: cream, curb: [-1475.71, 7659.94], windows: [2, 1.91], boards: 'horizontal', panes: true }],
  ['0132124', { edge: 4, eave: 73.13, roof: 'hip', paint: 0xece9da, trim: 0x90745a, door: ivory, curb: [-1474.53, 7667.33], windows: [2.41, 1.87], boards: 'horizontal', panes: true }],
  ['0152408', { edge: 2, eave: 75.16, roof: 'hip', paint: 0xa39e77, trim: ivory, door: 0xf6f5f0, curb: [-1473.34, 7674.71], windows: [1.54, 2.29] }],
  ['0115758', { edge: 0, eave: 77.23, roof: 'flat', paint: 0xf1d28b, trim: 0x9a5138, door: 0xeccf8b, curb: [-1472.24, 7681.58], windows: [1.71, 1.98], boards: 'horizontal', panes: true }],
])

// Two lot outlines already include a projecting left bay.
function edges(lot: Building, h: Front) {
  const k = h.edge
  return { left: k, right: h.stepped ? k + 2 : k, offset: h.stepped ? 0 : 3.82 }
}

export function universityDrives(lots: Building[], visit: (at: Point, curb: Point, width: number, cut: boolean) => void) {
  terraceDrives(lots, visit)
  southDrives(lots, visit)
  for (const lot of lots) {
    if (lot.id === '0129138' && lot.p.length === 4 && lot.p[0][0] === -1473.89) {
      visit([-1487.19, 7569.0], [-1490.24, 7569.18], 3.1, true)
      continue
    }
    const h = row.get(lot.id)
    if (!h || measuredHeight(lot) === undefined) continue
    const { right, offset } = edges(lot, h)
    const [x, z] = lot.p[right], [a, b] = lot.p[right + 1]
    const f = 0.5 + offset / (2 * Math.hypot(a - x, b - z))
    visit([x + f * (a - x), z + f * (b - z)], h.curb, 2.94, false)
  }
}

function rail(w: Wall, mode: NonNullable<Front['balcony']>, y: number, color: number) {
  const x = w.len / 2
  const span = mode === 'iron' ? 2.53 : w.len - 0.1
  const out = mode === 'iron' ? 0.42 : 0.72
  w.ledge(color, x, y - 0.07, span + 0.09, 0.14, out, out / 2)
  for (const dy of [0.06, 0.89]) w.ledge(color, x, y + dy, span, 0.065, 0.074, out)
  const count = mode === 'diamond' ? 3 : mode === 'square' ? 9 : 15
  for (let i = 0; i <= count; i++) {
    const u = x + span * (i / count - 0.5)
    const high = mode !== 'iron' && (i === 0 || i === count || i === Math.floor(count / 2)) ? 2.78 : 0.88
    w.ledge(color, u, y + high / 2, 0.066, high, 0.068, out)
    if (i && count === 3) for (const h of [0.07, 0.88])
      w.b.rod(color, w.pt(u - span / 3, y + h, out), w.pt(u, y + 0.95 - h, out), 0.041)
  }
}

function lower(w: Wall, parts: Part[], id: string, h: Front, floor: number, near: boolean, access?: Access) {
  const u = w.len / 2
  const grade = w.b.at(...point(w, u, 0))
  const bars = id === '0081364' ? wine : id === '0129768' ? ivory :
    ['0131160', '0128385', '0128308', '0153547'].includes(id) ? 0xb6b6ae : 0x786f67
  const width = ['0131160', '0132124', '0125331', '0129768', '0060568'].includes(id) ? 2.97 : 1.82
  if (id === '0152408') {
    const level = grade + 0.59
    w.face('flat', 0x342a24, u - 0.85, level, 1.7, floor - level, 0.03)
    w.face('flat', 0x684934, u - 0.63, level, 1.22, 2.17, 0.044)
    stoop(w, u, 1.68, level, 1, near, access, 0xbeb6a4)
  } else {
    const curved = id === '0078539'
    const half = curved ? 1.55 : width / 2
    const top = floor - 0.2
    if (curved) arch(w, u, grade - 0.3, half, top - grade - 1.05, 1.35, 0.044, h.paint, 0x413937)
    else w.face('flat', 0x372f2d, u - half, grade - 0.3, width, top - grade + 0.3, 0.039)
    const count = Math.ceil(half * (near ? 13 : 6))
    for (let i = 0; i <= count; i++) {
      const t = i * 2 / count - 1
      const height = top - grade + 0.14 - (curved ? 1.35 * (1 - Math.sqrt(1 - t * t)) : 0)
      w.ledge(bars, u + half * t, grade + height / 2 - 0.14, 0.033, height, 0.039, 0.11)
    }
    for (const y of [grade + 0.16, grade + 1.06, top - 0.21]) {
      const span = curved && y > top - 1.35 ? half : half * 2
      w.ledge(bars, u, y, span, 0.045, 0.04, 0.11)
    }
    if (near) for (const side of [-1, 1]) for (const v of [0.34, 0.99])
      w.b.rod(bars, w.pt(u, grade + v, 0.13), w.pt(u + half * side, grade + v + 0.66, 0.13), 0.027)
  }
  const garden = ['0128385', '0125331', '0132124', '0152408', '0115758'].includes(id)
  if (garden || ['0131160', '0060568', '0128308', '0081364', '0131973', '0153547'].includes(id)) {
    for (const x of [0.44, w.len - 0.46]) {
      const y = w.b.at(...point(w, x, 0.65))
      block(w, parts, x, 0.78, 1.06, 1, y - 0.35, y + 0.37, id === '0152408' ? 0xb4ad9e : 0x9c5140)
      if (garden) shrub(w, x, 0.72, id === '0132124' ? 2.31 : 1.22)
      if (near && (id === '0132124' || id === '0128308' || id === '0115758')) {
        for (let i = 0; i < 5; i++)
          w.b.solid('crown', id === '0128308' ? 0xefba44 : 0xb33931,
            ...w.pt(x + Math.sin(i * 4) * 0.26, y + (id === '0132124' ? 1.87 : 0.61) + i * 0.082, 0.98), 0.14, 0.13, 0.17)
      }
    }
  }
}

function upper(w: Wall, h: Front, first: boolean, near: boolean, id: string) {
  const x = w.len / 2
  const width = h.windows[first ? 0 : 1]
  const height = !first && h.balcony ? 2.16 : 1.64
  const top = h.eave - 0.54
  if (near && h.boards) {
    const shade = id === '0125331' ? 0xa35d48 : id === '0081364' ? 0xc89388 : id === '0128385' ? 0x616770 : 0xbda78c
    if (first && h.boards === 'vertical') {
      for (let i = 0.16; i < w.len; i += 0.17) w.ledge(shade, i, h.eave - 1.42, 0.016, 2.75, 0.012, 0.011)
    } else for (let i = 1; i < 13; i++) w.ledge(shade, x, h.eave - i * 0.22, w.len, 0.019, 0.013, 0.01)
  }
  windowPane(w, x, top - height, width, height, width > 2.25 ? 3 : 2, 0, h.trim)
  if (near && h.bars) {
    for (let i = 1; i < 9; i++)
      w.ledge(ivory, x + width * (i / 9 - 0.5), top - height / 2, 0.018, height, 0.025, 0.1)
    for (let i = 1; i <= 3; i++) w.ledge(ivory, x, top - i * 0.4, width, 0.025, 0.025, 0.11)
  }
  if (id === '0081364' && !first) {
    for (const side of [-1, 1]) w.ledge(wine, x + side * (width / 2 + 0.12), top - height / 2, 0.21, height, 0.05, 0.055)
  }
  if (first && h.trim === green) {
    for (const u of [0.06, x - width / 2, x + width / 2, w.len - 0.06])
      w.ledge(green, u, h.eave - 1.44, 0.105, 2.89, 0.037, 0.035)
    w.ledge(green, x, h.eave - 2.85, w.len, 0.11, 0.12, 0.05)
  }
}

export function universityHome(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = [], access?: Access) {
  const id = lot.id
  const h = row.get(id)
  if (!h) return
  const measured = measuredHeight(lot)
  if (measured === undefined) return
  const parts: Part[] = []
  const top = lot.base + measured, floor = h.eave - 2.89
  const { left, right, offset } = edges(lot, h)
  const wall = (k: number) => new Wall(b, ...lot.p[k], ...lot.p[k + 1])
  const street = wall(left)
  const a = h.stepped ? street : panel(street, 0, offset, 0)
  const d = h.stepped ? wall(right) : panel(street, offset, street.len, 0)
  const corner = id === '0115758'
  const tile = h.trim === green ? green : id === '0131160' ? 0x91685b : id === '0112732' ? 0x957152 : 0x5a5552
  const base = lot.base - 0.87
  const brick = id === '0129768'
  const body = corner ? 0xbdbca1 : brick ? 0xa16f5d : h.paint
  shell(b, parts, lot.p, base, floor, body)
  shell(b, parts, lot.p, floor, h.eave, h.paint)
  if (brick && near) {
    for (let i = 0.1; i < floor - base; i += 0.136)
      street.face('flat', cream, 0, base + i, street.len, 0.017, 0.012)
  }
  const face = h.stepped ? a : projection(a, parts, a.len / 2, a.len, floor, h.eave, id === '0152408' ? 0xd4caaa : h.paint)
  const far = id === '0078539' ? projection(d, parts, d.len / 2, d.len, floor, h.eave, h.paint) : d
  const length = h.stepped ? a.len + d.len : street.len
  if (h.roof === 'flat') {
    block(street, parts, length / 2, length, 0.69, 1.05, h.eave, top, h.trim)
  } else {
    const roof = panel(street, 0, length, h.stepped ? 0 : 0.52)
    const rise = (top - h.eave) * (h.roof === 'gable' ? 0.71 : 1)
    hip(roof, length, 5.32, h.eave, rise, tile)
    parts.push(volume(roof, length / 2, -2.6, length, 5.33, h.eave, h.eave + rise))
    if (h.roof === 'gable') {
      ridge(face, 0.04, face.len - 0.04, h.eave, top, 2.77, h.trim, h.paint, false, 0.12)
      parts.push(volume(face, face.len / 2, -1.3, face.len, 2.84, h.eave, top))
    }
    if (id === '0131160' || id === '0127847' || id === '0128308')
      street.ledge(h.paint, id === '0127847' ? 7.03 : 4.38, top - 0.22, 0.62, 1.27, 0.67, -1.34)
  }
  lower(a, parts, id, h, floor, near, access)
  upper(face, h, true, near, id)
  upper(far, h, false, near, id)
  if (h.balcony) {
    const color = h.balcony === 'green' ? green : h.balcony === 'iron' ? iron : h.paint
    rail(d, h.balcony, floor + 0.07, color)
  }
  // The photo shows a child care banner on a residential balcony. Keep
  // the use visible without reproducing personal names or contact details.
  if (id === '0127847') {
    d.ledge(ivory, d.len / 2, floor + 0.45, 1.92, 0.73, 0.04, 0.79)
    if (near) sign(d, owned, 'DAY CARE', '#8b3638', d.len / 2, floor + 0.32, 2.47, 0.28, 0.82)
  }
  if (id === '0128385') {
    windowPane(a, 0.46, floor - 1.97, 0.58, 1.42, 1, 0, iron)
    shrub(d, d.len - 0.28, 0.58, 1.29)
  }
  if (id === '0132124') {
    for (let i = 0; i < 6; i++) {
      const u = 0.43 + 0.58 * i
      a.b.solid('crown', i % 2 ? 0x3e542b : 0x4e6337, ...a.pt(u, floor - 0.44, 0.46), 0.95, 0.73, 0.84)
      if (near) a.b.solid('crown', 0xb63931, ...a.pt(u, floor - 0.58, 0.83), 0.18, 0.17, 0.2)
    }
  }
  const x = d.len / 2, y = b.at(...point(d, x, 0))
  const width = Math.min(2.86, d.len - 0.26)
  garage(d, x, y, width, h.door, !!h.panes)
  if (id === '0152408' && near) {
    d.face('flat', h.door, x - width / 2, y - 0.35, width, 2.62, 0.06)
    for (let j = 1; j < 7; j++) d.ledge(0xb3aea5, x, y + j * 0.33, width, 0.022, 0.012, 0.072)
  }
  if (h.trim === green || h.trim === wine || corner) {
    for (let i = 0; i <= 3; i++) d.ledge(h.trim, x + (i / 3 - 0.5) * width, y + 1, 0.079, 2.65, 0.041, 0.08)
    for (let i = 0; i <= 4; i++) d.ledge(h.trim, x, y + i * 0.55, width, 0.097, 0.041, 0.08)
  }
  if (id === '0125331' || id === '0153547' || id === '0081364') {
    d.ledge(h.trim, x, y + 2.48, width + 0.18, 0.1, 0.37, 0.18)
    for (let i = -3; i <= 3; i++) d.ledge(h.trim, x + i * 0.4, y + 2.4, 0.09, 0.14, 0.33, 0.16)
  }
  if (corner) {
    const side = wall(1)
    side.ledge(h.trim, side.len / 2, top - 0.09, side.len, 0.18, 0.43, 0.14)
    side.ledge(h.trim, side.len / 2, floor, side.len, 0.12, 0.14)
    for (const u of [3.57, 7.9, 11.2]) {
      windowPane(side, u, h.eave - 2.25, 1.15, 1.63, 2, 0, h.trim)
      windowPane(side, u, floor - 2.26, 1.05, 1.31, 2, 0, h.trim)
    }
    for (let i = 1; i < 24; i++) side.ledge(0xb7986c, side.len / 2, h.eave - i * 0.23, side.len, 0.017, 0.02, 0.014)
  }
  return recordProfile(lot, parts)
}
