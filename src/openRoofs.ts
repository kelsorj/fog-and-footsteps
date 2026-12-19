import { Wall, roof, type Batch, type Building, type Point } from './geometry'
import { ivory, point, shell, volume } from './houseDetails'
import type { Scene } from './irving'
import { pumpCanopy } from './pumpCanopy'

import { recordProfile } from './surveyLevels'

const trim = {
  orange: [0xf1ebe1, 0xe8572e],
  yellow: [0xf7ba21, 0xb73523],
  blue: [0x2475a6, 0x165379],
  navy: [0x27528b, 0x233867],
  gold: [0x35819e, 0xebbc36],
  white: [ivory, 0x807e77],
  red: [ivory, 0xb94138],
  amber: [0xe2a533, 0x9a5520],
}
type Use = keyof typeof trim | 'empty' | 'transit' | 'parking' | 'market' | 'wash' | 'arcade'

// Vertex count and first x guard the tile revision. Elevations are USGS 2023
// first-return medians inset 60 cm (90th percentile for the vaulted arcade).
// The long axis of the minimum-area rectangle works even on clipped corners
// and the paired hexagonal roofs where no eave runs along the pump rows.
const sites = new Map<string, [number, number, number, number, Use]>([
  ['0030789', [4, -265.96, 9.0, -1.574378, 'orange']],
  ['0050940', [10, 1063.5, 11.79, -0.630378, 'yellow']],
  ['0054356', [10, 767.19, 8.57, -2.180615, 'yellow']],
  ['0011216', [8, -1202.58, 64.04, 1.576647, 'white']],
  ['0072921', [4, 308.1, 9.31, 2.51102, 'empty']],
  ['0010603', [4, -247.9, 12.23, 0.943507, 'yellow']],
  ['0017041', [4, -1168.61, 12.01, -1.494123, 'blue']],
  ['0052988', [4, -2759.68, 14.04, 1.574695, 'orange']],
  ['0136454', [4, -6402.55, 85.85, 0.106636, 'gold']],
  ['0012583', [4, 152.99, 9.54, 2.51115, 'blue']],
  ['0037209', [10, -1350.28, 36.05, 1.565373, 'yellow']],
  ['0158521', [4, -1799.69, 24.07, 1.650678, 'yellow']],
  ['0079502', [4, -3493.65, 75.23, 1.581354, 'blue']],
  ['0026591', [4, -2802.22, 61.89, -0.001637, 'orange']],
  ['0158617', [4, -2786.32, 52.18, 1.660739, 'white']],
  ['0158847', [4, -2794.23, 51.5, -1.905698, 'white']],
  ['0120839', [4, -5615.24, 58.39, 1.666845, 'orange']],
  ['0014364', [9, -1369.47, 20.82, -3.008793, 'red']],
  ['0026482', [4, -6652.09, 110.79, 0.104358, 'yellow']],
  ['0141792', [4, -6720.11, 51.31, -1.469747, 'blue']],
  ['0144950', [4, -6720.11, 51.3, -1.470594, 'blue']],
  ['0095195', [4, -6450.0, 86.19, 0.085916, 'navy']],
  ['0016512', [5, -582.61, 27.18, 2.909533, 'amber']],
  ['0157833', [4, -507.57, 23.97, 0.785398, 'navy']],
  ['0157816', [4, -2766.12, 61.25, -1.587678, 'navy']],
  ['0052410', [4, -1177.51, 12.57, 1.657073, 'red']],
  ['0029662', [4, -1173.38, 15.39, -1.92222, 'blue']],
  ['0059932', [6, -2725.41, 49.65, 1.604805, 'blue']],
  ['0085877', [4, -282.34, 11.2, 0.29994, 'blue']],
  ['0094548', [4, -1790.92, 23.86, -3.061687, 'yellow']],
  ['0156723', [4, -748.46, 26.6, -1.82316, 'yellow']],
  ['0077965', [4, -754.84, 26.55, -1.777304, 'yellow']],
  ['0157429', [4, -555.54, 26.09, -0.181301, 'gold']],
  ['0157439', [4, -543.82, 26.33, 2.02875, 'gold']],
  ['0012326', [4, -5222.78, 102.32, 2.525322, 'white']],
  ['0035035', [4, -2850.73, 48.98, 0.829057, 'orange']],
  ['0113198', [4, -4213.51, 65.69, -2.199593, 'yellow']],
  ['0063114', [6, -531.32, 12.27, 2.501206, 'wash']],
  ['0045341', [4, -4069.57, 65.79, 0.702001, 'blue']],
  ['0145093', [6, -1709.02, 32.62, -3.060018, 'white']],
  ['0009509', [14, -2751.72, 62.0, -1.570796, 'empty']],
  ['0003806', [4, 1206.91, 15.12, -0.626266, 'arcade']],
  ['0022360', [4, -1738.28, 18.56, 1.57179, 'blue']],
  ['0013714', [4, -4477.01, 68.2, -3.037819, 'blue']],
  ['0013754', [4, -2153.01, 53.2, 0.514528, 'yellow']],
  ['0029782', [8, -3890.45, 74.79, -3.129617, 'yellow']],
  ['0103642', [4, -5283.2, 58.28, -1.460358, 'red']],
  ['0157274', [4, 1344.14, 8.22, -1.920591, 'transit']],
  ['0157345', [5, 1341.24, 9.01, 2.667912, 'transit']],
  ['0158081', [4, 1376.29, 9.23, -0.480856, 'transit']],
  ['0139446', [5, 1327.47, 8.59, 2.514865, 'transit']],
  ['0008210', [4, -7268.49, 46.61, -2.941819, 'parking']],
  ['0028108', [4, -742.87, 27.23, -1.733342, 'orange']],
  ['0159458', [4, -2753.49, 61.35, 3.069333, 'navy']],
  ['0158977', [7, 1346.97, 9.64, 2.661166, 'transit']],
  ['0145157', [4, 1335.74, 9.98, 1.265244, 'transit']],
  ['0158197', [7, 1311.01, 9.36, -2.094751, 'transit']],
  ['0144499', [9, 1290.93, 8.22, -0.638803, 'transit']],
  ['0158103', [5, 1309.99, 9.34, 2.544656, 'transit']],
  ['0147272', [8, 1325.21, 9.59, 1.169146, 'transit']],
  ['0144315', [7, 1304.01, 9.8, 0.936027, 'transit']],
  ['0106004', [9, 1288.05, 9.09, -2.185803, 'transit']],
  ['0003202', [4, -975.66, 10.52, 2.617628, 'market']],
  ['0002891', [4, -999.12, 11.13, 2.617304, 'market']],
  ['0011440', [4, -6825.92, 73.03, -0.370323, 'blue']],
  ['0152839', [4, -7192.38, 47.56, -1.393123, 'parking']],
  ['0008669', [4, -7269.78, 46.68, -2.94315, 'parking']],
])

function frame(b: Batch, p: Point[], angle: number) {
  const dx = Math.cos(angle),
    dz = Math.sin(angle)
  const along = p.map(([x, z]) => x * dx + z * dz)
  const across = p.map(([x, z]) => x * dz - z * dx)
  const u = Math.min(...along),
    d = Math.min(...across)
  const width = Math.max(...along) - u
  const depth = Math.max(...across) - d
  const x = u * dx + d * dz,
    z = u * dz - d * dx
  return { w: new Wall(b, x, z, x + width * dx, z + width * dz), depth }
}

function pillar({ w, b, parts }: Scene, u: number, v: number, top: number, size: number, color = ivory) {
  const [x, z] = point(w, u, v)
  const base = b.at(x, z) - 0.35
  b.post(color, x, base, z, top - base, size)
  parts.push(volume(w, u, v, size, size, base, top))
  return base + 0.35
}

function station(s: Scene, id: string, deck: number, depth: number, style: keyof typeof trim) {
  const [band, stripe] = trim[style]
  const width = s.w.len
  // These two adjacent Geary footprints split a single forecourt at its
  // centre. Give each half one row of dispensers running the long way.
  const along = id === '0141792' || id === '0144950'
  let bays = Math.round(width / 8)
  let mid = depth / 2
  if (id === '0011216') mid += 0.77
  if (id === '0014364') mid = 6.1
  if (id === '0029782') mid = 5.85
  if (id === '0059932') mid = 4.9
  if (id === '0011440') bays = 3
  if (along) bays = 1
  const inset = id === '0011440' ? 6 : 0
  const islands: Point[] = Array.from({ length: bays }, (_, j) => [
    inset + ((width - 2 * inset) * (j + 0.5)) / bays,
    mid,
  ])
  const spacing = along ? 3.7 : Math.min(2.56, (depth - 3.1) / 2)
  pumpCanopy(s, deck - 0.43, deck, deck + 0.36, band, stripe, islands, along, spacing)
}

// Nine repeated spans along Market. Keep the central walk and all the
// openings between the columns passable at either detail level.
function arcade(s: Scene, top: number, depth: number) {
  const { b, w, parts, near } = s
  const mid = -depth / 2
  const concrete = 0xdad3c7,
    plinth = 0x918980,
    bronze = 0x49403a
  const step = (w.len - 1.26) / 9,
    shoulder = top - 4.14
  for (let i = 0; i < 10; i++) {
    const u = 0.63 + step * i
    for (const side of [-1, 1]) {
      const v = mid + side * (depth / 2 - 0.8)
      const base = pillar(s, u, v, shoulder + 0.4, 1.25, concrete)
      b.post(plinth, ...w.pt(u, base - 0.25, v), 1.56, 1.34)
      b.post(plinth, ...w.pt(u, shoulder - 0.42, v), 0.09, 1.29)
      b.rod(concrete, w.pt(u, shoulder, v), w.pt(u, top - 1.62, mid + side * 1.55), 1.18, 'matte', 'box')
    }
    // Circular coffers between the diagonal braces.
    const count = near ? 28 : 12
    const hub = top - 2.55
    const edge = (j: number, r: number, du = 0) =>
      w.pt(
        u + du,
        hub + Math.sin((j * 2 * Math.PI) / count) * r,
        mid + Math.cos((j * 2 * Math.PI) / count) * r,
      )
    for (let j = 0; j < count; j++) {
      b.quad(
        'flat',
        bronze,
        edge(j, 1.79, 0.52),
        edge(j + 1, 1.79, 0.52),
        edge(j + 1, 1.79, -0.52),
        edge(j, 1.79, -0.52),
      )
      for (const side of [-0.52, 0.52]) {
        b.quad(
          'flat',
          bronze,
          edge(j, 1.79, side),
          edge(j + 1, 1.79, side),
          edge(j + 1, 1.34, side),
          edge(j, 1.34, side),
        )
        if (near) b.rod(0xb5a482, edge(j, 1.63, side), edge(j + 1, 1.63, side), 0.042)
      }
    }
    parts.push(volume(w, u, mid, 1.2, depth, hub - 1.79, top))
  }
  for (const side of [-1, 1]) {
    const v = mid + side * (depth / 2 - 0.8)
    w.ledge(concrete, w.len / 2, shoulder, w.len, 0.74, 1.3, v)
    parts.push(volume(w, w.len / 2, v, w.len, 1.3, shoulder - 0.37, shoulder + 0.37))
    b.quad(
      'flat',
      0xa9bfc0,
      w.pt(0, shoulder + 0.37, v),
      w.pt(w.len, shoulder + 0.37, v),
      w.pt(w.len, top, mid + side * 1.32),
      w.pt(0, top, mid + side * 1.32),
    )
    for (let i = 0; i <= 36; i++) {
      const u = (w.len * i) / 36
      b.rod(
        bronze,
        w.pt(u, shoulder + 0.37, v),
        w.pt(u, top, mid + side * 1.32),
        i % 4 === 0 ? 0.18 : 0.07,
        'matte',
        'box',
      )
    }
  }
  w.ledge(concrete, w.len / 2, top - 0.16, w.len, 0.32, 2.65, mid)
  parts.push(volume(w, w.len / 2, mid, w.len, depth - 1.5, shoulder + 0.37, top))
  for (const u of [0.24, w.len - 0.24]) {
    for (const k of [-3, -1, 1, 3])
      pillar(s, u, mid + k * 1.12, b.at(...point(w, u, mid + k * 1.12)) + 0.83, 0.32, plinth)
  }
}

function covered(s: Scene, id: string, style: Use, top: number, depth: number) {
  const { b, w, parts, p, near } = s
  const len = w.len
  const steel = 0xc7c7c0,
    aqua = 0x479891
  const y = top - (style === 'empty' ? 0.6 : style === 'transit' ? 0.18 : 0.31)
  shell(b, parts, p, y, top, ivory, style === 'market' ? 0x998f79 : 0xbcbab4)
  roof(b, p, y, ivory)
  if (style === 'empty') {
    const n = id === '0009509' ? 3 : 2
    for (let i = 0; i < n; i++) pillar(s, ((i + 0.5) * len) / n, -depth / 2, y, 0.48)
    if (id === '0072921')
      for (const [i, a] of p.entries()) {
        const edge = new Wall(b, ...a, ...p[(i + 1) % p.length])
        edge.ledge(0xf5b82b, edge.len / 2, y + 0.37, edge.len, 0.32, 0.09, 0)
        edge.ledge(0xc5341b, edge.len / 2, y + 0.14, edge.len, 0.12, 0.09, 0)
      }
    return
  }
  if (style === 'transit') {
    const n = Math.max(2, Math.round(len / 6))
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * len) / n,
        v = -depth / 2
      const base = pillar(s, u, v, y, 0.29)
      for (const side of [-1, 1]) {
        const tip = v + side * depth * 0.38
        b.rod(ivory, w.pt(u, y - 1.2, v), w.pt(u, y, tip), 0.16)
        if (near) b.rod(steel, w.pt(u, y - 0.75, v), w.pt(u, y, tip), 0.065)
      }
      if (near) b.post(0x858988, ...w.pt(u, base - 0.22, v), 0.54, 0.4)
    }
    return
  }
  if (style === 'wash') {
    // Teal rear wall along the side away from 10th, four open front stalls.
    const start = 1.15,
      end = len - 0.54
    for (let j = 0; j <= 4; j++) {
      const x = start + ((end - start) * j) / 4
      pillar(s, x, -depth + 1.27, y, 0.37, aqua)
      w.ledge(0x696863, x, y - 0.12, 0.22, 0.26, depth - 1.2, -depth / 2)
    }
    const back = volume(w, (start + end) / 2, -1.14, end - start, 0.28, s.base, y)
    shell(b, parts, back.p, s.base, y, aqua)
    return
  }
  if (style === 'parking' || style === 'market') {
    const market = style === 'market'
    const outer = id === '0008669' ? -depth + 0.18 : -0.18
    if (!market) {
      const back = volume(w, len / 2, outer, len - 0.12, 0.22, s.base, y)
      shell(b, parts, back.p, s.base, y, ivory)
    }
    const rows = market ? [-0.46, 0.46 - depth] : [-depth - outer + 0.24 * Math.sign(outer + depth * 0.5)]
    const count = Math.round(len / (market ? 4.55 : 5.6))
    for (const d of rows) {
      w.ledge(market ? 0x746749 : steel, len / 2, y - 0.13, len, 0.26, 0.24, d)
      for (let i = 0; i <= count; i++)
        pillar(s, 0.28 + ((len - 0.56) * i) / count, d, y, 0.22, market ? 0x944f3d : ivory)
    }
    if (market)
      for (const u of [0.16, len - 0.16]) {
        const end = volume(w, u, -depth / 2, 0.25, depth - 0.33, s.base, y)
        shell(b, parts, end.p, s.base, y, 0x6d837c)
      }
  }
}

export function openRoof(b: Batch, lot: Building, near: boolean) {
  const site = sites.get(lot.id)
  const { p, id } = lot
  if (!site || p.length !== site[0] || p[0][0] !== site[1]) return
  const [, , deck, angle, style] = site
  const { w, depth } = frame(b, p, angle)
  const base = Math.min(lot.base, ...p.map((v) => b.at(...v))) - 0.42
  const s: Scene = { b, w, p, base, near, parts: [], owned: [] }
  if (style === 'arcade') arcade(s, deck, depth)
  else if (
    style === 'transit' ||
    style === 'parking' ||
    style === 'market' ||
    style === 'wash' ||
    style === 'empty'
  )
    covered(s, id, style, deck, depth)
  else station(s, id, deck, depth, style)
  lot.top = Math.max(...s.parts.map((v) => v.top))
  return recordProfile(lot, s.parts)
}

// Brick field behind the Market sidewalk, with lighter transverse joints
// under each pair of columns. The street pass trims the ends at the curb.
export function arcadePaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1145.21, 71.48)
  g.rotate(-0.626266)
  g.fillStyle = '#925349'
  g.fillRect(-1.1, -9.55, 85.27, 9.55)
  g.fillStyle = '#ad7363'
  for (let i = 0; i < 32; i++) g.fillRect(-1.1, -9.54 + i * 0.296, 85.27, 0.038)
  g.fillStyle = '#cab5a3'
  for (let i = 0; i <= 9; i++) g.fillRect(0.49 + 9.09 * i, -9.55, 0.29, 9.55)
  for (const v of [-0.9, -8.81]) g.fillRect(-1.1, v, 85.27, 0.18)
  g.restore()
}
