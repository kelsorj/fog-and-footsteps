import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { gate, projection } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'
import { stone } from './vicenteWest'

const homes = new Map<string, House>([
  ['0112087', { anchor: -8517.68, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x394567,
    paint: 0x899ebf, roof: 'gable', eave: 40.16, peak: 41.28, door: 0.55, garage: 5.62, cut: 5.09, reach: 5.32,
    enamel: 0xafbfd8, span: 2.53, width: 0.97, recess: 0 }],
  ['0152095', { anchor: -8528.79, count: 7, edge: 3, outline: 'plain', trim: 0xfaf5f0,
    paint: 0xb4b4a4, roof: 'hip', eave: 40.15, peak: 41.55, door: 0.52, garage: 2.72, cut: 1.46, reach: 5.66,
    enamel: 0xede8df, span: 2.53, width: 1.01, recess: 0 }],
  ['0148217', { anchor: -8529.33, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0x686873,
    paint: 0xb6b9c4, roof: 'flat', eave: 40.08, peak: 40.69, door: 0.68, garage: 3.71, cut: 3.24, reach: 5.91,
    enamel: 0x574f51, span: 2.53, width: 1.31, recess: 0 }],
  ['0118417', { anchor: -8532.37, count: 4, edge: 0, outline: 'plain', trim: 0xa5a7a4,
    paint: 0xdfd3b8, roof: 'hip', eave: 39.91, peak: 40.9, door: 1.8, garage: 5.41, cut: 4.76, reach: 6.39,
    enamel: 0xe8e5dc, span: 2.53, width: 1.51, recess: 0 }],
  ['0115719', { anchor: -8532.67, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xe5e3dc,
    paint: 0xf1eee6, roof: 'gable', eave: 39.98, peak: 41.45, door: 1.79, garage: 5.57, cut: 4.35, reach: 6.84,
    enamel: 0xeae7dc, span: 2.53, width: 1.71, recess: 0 }],
  ['0116617', { anchor: -8533.6, count: 5, edge: 1, outline: 'plain', project: 'right', trim: 0x964853,
    paint: 0xcc979f, roof: 'hip', eave: 39.73, peak: 41.38, door: 1.68, garage: 5.32, cut: 4.83, reach: 7.05,
    enamel: 0xbe8a98, span: 2.53, width: 1.58, recess: 0 }],
  ['0121787', { anchor: -8533.76, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x534846,
    paint: 0xbbb19f, roof: 'gable', eave: 39.58, peak: 41.0, door: 1.77, garage: 5.55, cut: 4.76, reach: 7.37,
    enamel: 0x7999ad, span: 2.53, width: 1.39, recess: 0 }],
  ['0120329', { anchor: -8534.51, count: 12, edge: 0, outline: 'plain', project: 'right', trim: 0x68656a,
    paint: 0xc2beb9, roof: 'flat', eave: 39.4, peak: 40.26, door: 1.71, garage: 5.46, cut: 4.3, reach: 7.34,
    enamel: 0x724831, span: 2.53, width: 1.48, recess: 0 }],
  ['0123319', { anchor: -8535.31, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xeee9df,
    paint: 0x92994f, roof: 'gable', eave: 39.34, peak: 40.85, door: 1.75, garage: 5.4, cut: 4.49, reach: 7.4,
    enamel: 0x252426, span: 2.53, width: 1.46, recess: 0 }],
  ['0130076', { anchor: -8535.68, count: 12, edge: 0, outline: 'plain', project: 'right', trim: 0x4d413d,
    paint: 0xeeeae7, roof: 'gable', eave: 39.26, peak: 40.6, door: 1.85, garage: 5.38, cut: 5.27, reach: 7.54,
    enamel: 0xe3e0dc, span: 2.53, width: 1.51, recess: 0 }],
  ['0098670', { anchor: -8536.71, count: 16, edge: 0, outline: 'plain', trim: 0xf9f2eb,
    paint: 0xc99778, roof: 'hip', eave: 39.16, peak: 41.08, door: 1.78, garage: 5.46, cut: 5.39, reach: 7.52,
    enamel: 0xc7beb0, span: 2.53, width: 1.4, recess: 0 }],
  ['0117425', { anchor: -8524.13, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f1ed,
    paint: 0xb0aca2, roof: 'flat', eave: 38.99, peak: 39.34, door: 1.85, garage: 5.46, cut: 4.67, reach: 7.35,
    enamel: 0xf3f1ea, span: 2.53, width: 1.52, recess: 0 }],
  ['0044336', { anchor: -8538.52, count: 12, edge: 0, outline: 'plain', project: 'left', trim: 0x60574d,
    paint: 0xd5bca2, roof: 'gable', eave: 38.9, peak: 40.31, door: 1.81, garage: 5.41, cut: 4.73, reach: 7.29,
    enamel: 0xb59e84, span: 2.53, width: 1.5, recess: 0 }],
  ['0081424', { anchor: -8539.37, count: 8, edge: 0, outline: 'plain', trim: 0xe4d599,
    paint: 0xf3eee5, roof: 'hip', eave: 38.89, peak: 39.69, door: 5.98, garage: 2.22, cut: 1.96, reach: 7.16,
    enamel: 0xf6f3e6, span: 2.53, width: 1.62, recess: 0 }],
  ['0084843', { anchor: -8539.91, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xf4e8db,
    paint: 0xd1b898, roof: 'gable', eave: 38.86, peak: 40.57, door: 5.89, garage: 2.21, cut: 2.17, reach: 7.4,
    enamel: 0x98644e, span: 2.53, width: 1.53, recess: 0 }],
  ['0091150', { anchor: -8540.73, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf3ece7,
    paint: 0xc7bdbb, roof: 'hip', eave: 38.79, peak: 40.66, door: 5.48, garage: 1.96, cut: 1.58, reach: 7.45,
    enamel: 0xbbb7b7, span: 2.53, width: 1.4, recess: 0 }],
  ['0098119', { anchor: -8541.81, count: 12, edge: 0, outline: 'plain', project: 'left', trim: 0x21232b,
    paint: 0xcbb290, roof: 'gable', eave: 38.64, peak: 40.19, door: 5.88, garage: 2.01, cut: 1.46, reach: 7.19,
    enamel: 0xc2ae92, span: 2.53, width: 1.48, recess: 0 }],
  ['0048815', { anchor: -8542.44, count: 12, edge: 0, outline: 'plain', project: 'left', trim: 0xf1eae7,
    paint: 0xb35d46, roof: 'hip', eave: 38.47, peak: 39.1, door: 5.97, garage: 2.12, cut: 1.96, reach: 7.34,
    enamel: 0x698774, span: 2.53, width: 1.47, recess: 0 }],
  ['0124716', { anchor: -8543.8, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0xf5f2ed,
    paint: 0xdcd5c4, roof: 'gable', eave: 38.13, peak: 39.38, door: 5.61, garage: 1.98, cut: 0.66, reach: 6.81,
    enamel: 0xdfddd5, span: 2.53, width: 1.55, recess: 0 }],
  ['0136638', { anchor: -8545.16, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xfafafa,
    paint: 0xc6b7af, roof: 'hip', eave: 38, peak: 39.74, door: 5.89, garage: 2.15, cut: 0.84, reach: 6.22,
    enamel: 0xe4e1dc, span: 2.53, width: 1.55, recess: 0 }],
  ['0133555', { anchor: -8546.2, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe1e3e4,
    paint: 0x757e81, roof: 'flat', eave: 37.84, peak: 38.3, door: 5.87, garage: 2.12, cut: 1.24, reach: 5.97,
    enamel: 0xe6e5e1, span: 2.53, width: 1.66, recess: 0 }],
  ['0119679', { anchor: -8544.33, count: 11, edge: 3, outline: 'plain', trim: 0xe4cfb4,
    paint: 0x947f79, roof: 'gable', eave: 37.77, peak: 39.08, door: 0.58, garage: 2.69, cut: 1.81, reach: 5.5,
    enamel: 0x998076, span: 2.24, width: 1.13, recess: 0 }],
  ['0128825', { anchor: -8535.87, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0xf4f1ef,
    paint: 0xb0b3d2, roof: 'hip', eave: 37.57, peak: 38.62, door: 6.01, garage: 2.28, cut: 1.49, reach: 5.11,
    enamel: 0xb3b5ca, span: 2.53, width: 1.54, recess: 0 }],
  ['0114907', { anchor: -8549.86, count: 8, edge: 0, outline: 'plain', trim: 0xe2dace,
    paint: 0xe9e4d6, roof: 'hip', eave: 37.61, peak: 39.05, door: 6.62, garage: 2.34, cut: 1.34, reach: 4.6,
    enamel: 0xe7deca, span: 2.53, width: 1.42, recess: 0 }],
])

export const lawtonAvenueEastSite = (id: string) => homes.has(id)

const stairs: Record<string, [number, number, number]> = {
  '0152095': [36.84, 4.13, 3.08], '0148217': [36.69, 4.16, 2.7], '0119679': [34.43, 4.07, 3.27],
}

// Widths of the two window groups, looking south along the row from Lawton.
const windows: Record<string, [number, number]> = {
  '0112087': [1.34, 2.49], '0152095': [0, 2.28], '0148217': [0, 2.45],
  '0118417': [1.52, 1.55], '0115719': [1.31, 1.57], '0116617': [1.27, 2.34],
  '0121787': [1.13, 2.1], '0120329': [1.51, 1.99], '0123319': [1.34, 1.62],
  '0130076': [1.3, 2.23], '0098670': [1.51, 1.43], '0117425': [1.55, 2.11],
  '0044336': [1.47, 1.52], '0081424': [1.71, 1.71], '0084843': [2.49, 1.35],
  '0091150': [2.31, 1.19], '0098119': [1.91, 1.13], '0048815': [2.81, 1.27],
  '0124716': [2.49, 1.31], '0136638': [2.28, 1.41], '0133555': [2.45, 2.27],
  '0119679': [0, 2.03], '0128825': [1.94, 1.36], '0114907': [1.79, 1.75],
}

function upper(w: Wall, left: Wall, right: Wall, id: string, h: House) {
  const { eave: y, trim = ivory } = h
  for (const [i, r] of [left, right].entries()) {
    const x = r.len / 2, span = windows[id][i]
    if (!span) continue
    const high = span > 1.7 || id === '0114907'
    const dark = id === '0098119' || id === '0120329'
    windowPane(r, x, y - (high ? 2.57 : 2.19), span, high ? 2.04 : 1.54,
      span > 2.1 ? 3 : span < 1.4 ? 1 : 2, 0.047, dark ? iron : ivory)
    if (['0115719', '0081424', '0098670'].includes(id) || (!i && (id === '0123319' || id === '0130076')) ||
        (i && id === '0084843')) {
      const color = id === '0084843' ? 0xb37162 : trim
      for (const s of [-1, 1]) {
        const a = x + s * (span / 2 + 0.29)
        r.ledge(color, a, y - 1.39, 0.46, 1.67, 0.076, 0.09)
        for (let j = 0; j < 7; j++) r.ledge(color, a, y - 0.68 - j * 0.23, 0.46, 0.053, 0.06, 0.135)
      }
    }
    if ((i && ['0112087', '0152095', '0115719', '0116617', '0123319', '0130076', '0119679'].includes(id)) ||
        (!i && ['0084843', '0091150', '0048815', '0124716', '0133555'].includes(id)) ||
        id === '0128825' || id === '0114907') {
      const color = id === '0084843' ? 0x754535 : ['0130076', '0091150', '0124716', '0133555', '0114907'].includes(id) ? iron : ivory
      balcony(r, span + (id === '0119679' ? 1.49 : 0.48), y - 2.75, color, id === '0115719')
    }
    if (['0120329', '0148217', '0133555'].includes(id)) {
      r.ledge(h.paint, x, y - 0.35, span + 0.71, 0.14, 0.38, 0.18)
      if (id === '0120329' && i) for (let k = 0; k < 3; k++)
        r.ledge(trim, x, y - 2.53 + k * 0.23, r.len, 0.09, 0.09, 0.39)
    }
    if (['0152095', '0116617', '0124716', '0136638', '0114907'].includes(id) && (i ? id !== '0136638' : id === '0124716' || id === '0136638'))
      for (const a of [0.14, r.len - 0.14]) for (let j = 0; j < 9; j++)
        r.ledge(trim, a, y - 0.17 - j * 0.33, j % 2 ? 0.32 : 0.4, 0.31, 0.093, 0.046)
  }
  if (id === '0081424') {
    balcony(w, w.len, y - 2.93, ivory, true)
    for (const x of [0.22, w.len / 2, w.len - 0.22]) {
      for (const s of [-1, 1]) w.ledge(ivory, x + s * 0.18, y - 1.48, 0.073, 2.97, 0.08, 0.55)
      for (let k = 0; k < 3; k++) for (const s of [-1, 1])
        w.b.rod(ivory, w.pt(x - s * 0.18, y - k * 0.71, 0.55), w.pt(x + s * 0.18, y - (k + 1) * 0.71, 0.55), 0.048)
    }
  }
  if (id === '0148217') roundel(left, 0.62, y - 0.96, 0.31, 16, 0.14)
  if (id === '0121787' || id === '0124716') roundel(left, left.len / 2, y + 0.56, 0.26, 16, 0.084)
  if (id === '0119679' || id === '0098119') {
    const room = id === '0119679' ? right : left
    for (let j = 0; j < 7; j++) room.ledge(iron, room.len / 2, y + 0.21 + j * 0.083, 0.36, 0.055, 0.08, 0.026)
  }
}

function corner(w: Wall, lot: Building, h: House, floor: number) {
  const { id, p } = lot
  const blue = id === '0112087'
  const side = new Wall(w.b, ...p[blue ? 5 : 1], ...p[blue ? 6 : 2])
  const inset = blue ? new Wall(w.b, ...p[3], ...p[4]) : side
  const u = h.door
  gate(inset, u, h.width!, iron, true)
  driveway(inset, u, u, blue ? 3.61 : 4.62, 0xa59787, h.width!)
  const x = blue ? 1.98 : 5.61
  windowPane(w, x, floor + 0.99, 1.14, 1.17, 2, 0.038, ivory)
  for (let j = -3; j <= 3; j++) w.ledge(blue ? ivory : iron, x + j * 0.16, floor + 1.57, 0.036, 1.26, 0.05, 0.14)
  if (blue) {
    w.ledge(ivory, w.len / 2, h.eave - 3.08, w.len, 0.15, 0.13, 0.057)
    for (const a of [2.22, 5.47]) windowPane(side, a, h.eave - 2.25, 1.36, 1.58, 2, 0.041, ivory)
    shrub(w, 3.56, 0.96, 1.05)
  } else {
    for (const a of [1.15, 4.58]) {
      w.b.post(0x544033, ...w.pt(a, floor, 1.23), 2.17, 0.12)
      for (let j = 0; j < 7; j++)
        w.b.solid('crown', 0x34472e, ...w.pt(a + Math.cos(j * 2.54) * 0.29, floor + 1.41 + j * 0.23, 1.23), 1.23, 1.13, 1.11)
    }
    windowPane(side, 2.91, h.eave - 2.26, 1.68, 1.61, 2, 0.04, ivory)
    roundel(side, 5.54, h.eave - 1.31, 0.37, 16, 0.1)
    const back = new Wall(w.b, ...p[4], ...p[5])
    for (const a of [1.3, 4.15]) windowPane(back, a, h.eave - 2.21, 1.33, 1.65, 2, 0.04, ivory)
  }
}

function lower(w: Wall, lot: Building, h: House) {
  const { id } = lot
  const { door: u, garage: g, enamel, span, trim = ivory, reach, cut, width = 1.4 } = h
  const floor = w.b.at(...point(w, g, 0))
  const red = ['0112087', '0152095', '0116617', '0117425', '0136638'].includes(id)
  const concrete = red ? 0xa34940 : id === '0123319' || id === '0119679' ? 0xd4d2ce : 0xb7afa5
  driveway(w, g, cut, reach, concrete, id === '0152095' ? 5.13 : span + 0.46)
  if (['0112087', '0116617', '0130076', '0081424', '0084843', '0091150', '0098119', '0119679', '0128825'].includes(id))
    paneled(w, g, span, floor, trim, enamel)
  else garage(w, g, floor, span, enamel, id === '0118417' || id === '0136638')
  if (['0084843', '0091150', '0098119', '0119679', '0128825'].includes(id))
    w.ledge(iron, g, floor + 1.93, span - 0.24, 0.28, 0.04, 0.13)
  if (['0115719', '0130076', '0081424', '0091150', '0114907'].includes(id)) {
    // Cover just the spandrels so the door panels continue under the arch.
    const spring = floor + 2.03
    for (let j = 0; j < 16; j++) {
      const pt = (i: number, top: boolean) => {
        const t = i * Math.PI / 16
        return w.pt(g + (span / 2 + 0.1) * Math.cos(t), spring + (top ? 0.41 : 0.34 * Math.sin(t)), 0.16)
      }
      w.b.quad('flat', h.paint, pt(j, false), pt(j, true), pt(j + 1, true), pt(j + 1, false))
      w.b.rod(h.paint, pt(j, false), pt(j + 1, false), 0.083)
    }
  }
  if (id === '0152095') for (const dx of [-1.81, -1.44, 1.44, 1.81])
    w.b.rod(h.paint, w.pt(g + dx, floor + 2.43, 0), w.pt(g + dx, h.eave - 3.08, 0.47), 0.16)
  if (id === '0112087' || id === '0114907') return corner(w, lot, h, floor)
  if (id === '0119679') gate(w, 4.63, 0.81, ivory, true)
  if (stairs[id]) return
  driveway(w, u, u, reach, id === '0116617' ? concrete : 0xb9b3a8, width)
  gate(w, u, width - 0.06, id === '0048815' ? 0x7e766d : iron, true)
  if (['0115719', '0116617', '0130076', '0081424', '0091150', '0098119', '0124716'].includes(id))
    arch(w, u, w.b.at(...point(w, u, 0)), width / 2, 1.97, 0.37, 0.08, h.paint, iron)
  if (['0115719', '0116617', '0121787', '0133555', '0081424'].includes(id)) {
    for (const x of [u - 1.46, u + 1.46]) {
      shrub(w, x, 1.07, 1.21)
      if (id === '0081424') for (let j = 0; j < 3; j++)
        w.b.solid('crown', 0x33422c, ...w.pt(x, floor + 1.03 + j * 0.49, 1.07),
          0.79 - j * 0.12, 0.25, 0.69 - j * 0.12)
    }
    if (id === '0115719') shrub(w, 7.38, 1.11, 1.24)
  }
}

export function lawtonAvenueEast(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { paint, eave, peak, roof } = h
  const rooms = rowHouse(b, lot, parts, stairs[id] ? { ...h, project: undefined } : h)
  const { wall: w } = rooms
  let { left, right } = rooms
  if (stairs[id]) {
    const [y, run, setback] = stairs[id]
    const landing = new Wall(b, ...p[0], ...p[1])
    avenueSteps(landing, h, y, run, setback, near, access)
    if (near && id === '0119679') {
      arch(landing, h.door, y, 0.52, 1.96, 0.39, 0.08, paint, iron)
      for (let j = -4; j <= 4; j++) landing.ledge(ivory, h.door + j * 0.109, y + 1.02, 0.029, 2.04, 0.045, 0.15)
    }
    const x = id === '0148217' ? 3.78 : w.len / 2, span = id === '0148217' ? 4.78 : 4.07
    right = projection(w, parts, x, span, eave - 3.01, eave, paint)
    left = panel(w, 0, x - span / 2, 0)
  }
  const [bay, other] = h.project === 'left' ? [left, right] : [right, left]
  const tile = id === '0123319' || id === '0118417' ? 0x9e4c37 :
    ['0115719', '0130076', '0098670', '0044336'].includes(id) ? 0x62463e : 0x504d50
  if (roof === 'flat') {
    roomRoof(bay, parts, h, 'flat')
    roomRoof(id === '0148217' ? w : other, parts, h, 'flat', paint, peak - 0.21)
  } else if (id === '0114907') {
    roomRoof(new Wall(b, ...p[1], ...p[2]), parts, h, 'gable', tile)
    saddle(w, parts, eave, peak - 0.27, 4.14, tile, paint, true)
  } else if (!h.project && !stairs[id]) saddle(w, parts, eave, peak, 4.15, tile, paint, true)
  else {
    if (roof === 'gable') roomRoof(bay, parts, h, 'gable', tile)
    else shortHip(bay, parts, h, tile)
    saddle(stairs[id] ? w : other, parts, eave, peak - 0.29, 3.64, tile, paint, true)
  }
  if (near) {
    if (id === '0148217') {
      w.ledge(0x797883, w.len / 2, eave - 3.13, w.len, 0.14, 0.16, 0.06)
      right.ledge(0x797883, right.len / 2, peak - 0.18, right.len, 0.11, 0.12, 0.06)
    }
    const floor = b.at(...point(w, h.garage, 0))
    if (id === '0121787') {
      stone(w, 0, w.len, floor, eave - 0.16, false)
      stone(left, 0, left.len, eave - 3.03, eave - 0.16, false)
    }
    if (id === '0048815') for (const r of [w, left])
      r.face('brick', 0xffd3bd, 0, r === w ? floor - 0.13 : eave - 3.01, r.len,
        r === w ? eave - floor + 0.13 : 3.01, 0.008, [0, 0, r.len * 0.43, r === w ? 2.65 : 1.31])
    upper(w, left, right, id, h)
    lower(w, lot, h)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
