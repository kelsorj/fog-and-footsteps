import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, paneled, point, roundel, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import { avenueSteps, balcony, crossGate, garageArch, roomRoof, streetShell, type AvenueHouse } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { driveway } from './forestView'
import type { Access } from './portalSteps'

type House = AvenueHouse & { end?: number; trim: number; width: number; roof: 'gable' | 'flat' | 'hip' | 'slope' }

const homes = new Map<string, House>([
  ['0129694', { anchor: -8670.59, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf6f2ed,
    paint: 0xe8e2da, roof: 'gable', eave: 32.01, peak: 33.44, door: 5.81, garage: 2.28, cut: 2.9, reach: 4.39,
    enamel: 0xeeeceb, span: 2.55, width: 1.41, recess: 0 }],
  ['0134205', { anchor: -8671.55, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf2ede4,
    paint: 0xe2d8c9, roof: 'flat', eave: 31.91, peak: 32.28, door: 5.78, garage: 2.16, cut: 2.67, reach: 4.47,
    enamel: 0xd5c6af, span: 2.42, width: 1.47, recess: 0 }],
  ['0141476', { anchor: -8684.09, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0xe7e6dd,
    paint: 0xb76659, roof: 'hip', eave: 31.75, peak: 33.27, door: 5.76, garage: 2.08, cut: 2.17, reach: 4.36,
    enamel: 0x918375, span: 2.51, width: 1.58, recess: 0.47 }],
  ['0131396', { anchor: -8674.18, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xeeeae5,
    paint: 0xb9a88c, roof: 'flat', eave: 31.57, peak: 32.09, door: 5.85, garage: 2.13, cut: 2.83, reach: 5.48,
    enamel: 0xeeeae1, span: 2.45, width: 1.42, recess: 0 }],
  ['0084409', { anchor: -8685.76, count: 10, edge: 6, outline: 'plain', project: 'left', trim: 0xf1eeea,
    paint: 0x899184, roof: 'gable', eave: 31.53, peak: 32.92, door: 0.61, garage: 3.35, cut: 3.99, reach: 6.49,
    enamel: 0xb8aca0, span: 2.55, width: 1.09, recess: 0 }],
  ['0082444', { anchor: -8693.43, count: 6, edge: 2, outline: 'plain', project: 'left', trim: 0xeeefea,
    paint: 0xb4b8bc, roof: 'hip', eave: 31.4, peak: 32.74, door: 0.55, garage: 2.34, cut: 1.2, reach: 6.82,
    enamel: 0x615f5c, span: 2.54, width: 1.02, recess: 0 }],
  ['0064917', { anchor: -8694.33, count: 8, edge: 4, outline: 'plain', project: 'left', trim: 0xf2f2ee,
    paint: 0x546f8e, roof: 'gable', eave: 31.45, peak: 33.13, door: 0.62, garage: 2.12, cut: 1.71, reach: 6.65,
    enamel: 0xc8cbcb, span: 2.53, width: 1.11, recess: 0 }],
  ['0072792', { anchor: -8695.02, count: 6, edge: 2, outline: 'plain', project: 'left', trim: 0xf4f1ed,
    paint: 0xdec9a5, roof: 'hip', eave: 31.54, peak: 32.96, door: 0.64, garage: 2.61, cut: 1.55, reach: 6.93,
    enamel: 0xc4b8a4, span: 2.51, width: 1.12, recess: 0 }],
  ['0133344', { anchor: -8691.87, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xede7e1,
    paint: 0x90857d, roof: 'hip', eave: 31.72, peak: 33.15, door: 5.64, garage: 2.16, cut: 2.59, reach: 7.18,
    enamel: 0x4c4850, span: 2.47, width: 1.71, recess: 0 }],
  ['0132266', { anchor: -8692.61, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f1ec,
    paint: 0xe7dfd4, roof: 'gable', eave: 31.93, peak: 33.8, door: 5.98, garage: 1.99, cut: 2.85, reach: 7.23,
    enamel: 0xeae7e1, span: 2.49, width: 1.39, recess: 0 }],
  ['0131704', { anchor: -8693.34, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f4ed,
    paint: 0xbbbda7, roof: 'hip', eave: 31.91, peak: 33.36, door: 5.63, garage: 2.04, cut: 2.46, reach: 7.16,
    enamel: 0xd8d7cf, span: 2.46, width: 1.79, recess: 0.45 }],
  ['0129055', { anchor: -8694.13, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x6e3834,
    paint: 0xece2d1, roof: 'gable', eave: 31.77, peak: 33.36, door: 5.65, garage: 2.01, cut: 3.17, reach: 7.19,
    enamel: 0xd1c5b4, span: 2.51, width: 1.35, recess: 0 }],
  ['0046854', { anchor: -8702.19, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeae2d7,
    paint: 0xd8cbb1, roof: 'hip', eave: 31.88, peak: 33.61, door: 5.74, garage: 2.15, cut: 2.8, reach: 7.24,
    enamel: 0x948573, span: 2.47, width: 1.56, recess: 0 }],
  ['0140180', { anchor: -8695.21, count: 8, edge: 2, end: 7, outline: 'plain', trim: 0xf5f4f2,
    paint: 0xe6e9ec, roof: 'gable', eave: 30.04, peak: 32.58, door: 4.22, garage: 1.83, cut: 2.22, reach: 7.35,
    enamel: 0xf2f0ed, span: 2.33, width: 1.24, recess: 0 }],
  ['0139643', { anchor: -8695.3, count: 8, edge: 2, end: 7, outline: 'plain', trim: 0xd8d1c0,
    paint: 0x99977f, roof: 'hip', eave: 29.98, peak: 31.93, door: 4.46, garage: 1.91, cut: 1.93, reach: 7.43,
    enamel: 0xc9c1ae, span: 2.44, width: 1.23, recess: 0 }],
  ['0059448', { anchor: -8702.47, count: 12, edge: 6, end: 11, outline: 'plain', trim: 0xe3bfbb,
    paint: 0xe8bdb7, roof: 'gable', eave: 30.03, peak: 34.4, door: 4.29, garage: 1.84, cut: 1.46, reach: 7.45,
    enamel: 0x785143, span: 2.38, width: 1.22, recess: 0 }],
  ['0141832', { anchor: -8696.84, count: 8, edge: 2, end: 7, outline: 'plain', trim: 0xf4f0e7,
    paint: 0xe9e1d3, roof: 'flat', eave: 29.87, peak: 31.16, door: 4.4, garage: 1.86, cut: 1.08, reach: 7.42,
    enamel: 0xece9e6, span: 2.38, width: 1.23, recess: 0 }],
  ['0140102', { anchor: -8697.67, count: 8, edge: 2, end: 7, outline: 'plain', trim: 0xf0efed,
    paint: 0x98a69e, roof: 'hip', eave: 29.79, peak: 31.24, door: 4.31, garage: 1.94, cut: 1.3, reach: 7.39,
    enamel: 0xa6a7a4, span: 2.39, width: 1.21, recess: 0 }],
  ['0143156', { anchor: -8698.46, count: 6, edge: 2, end: 5, outline: 'plain', trim: 0xe5dec9,
    paint: 0xdcd0ad, roof: 'gable', eave: 29.68, peak: 31.69, door: 4.44, garage: 1.94, cut: 1.37, reach: 7.41,
    enamel: 0xa4906e, span: 2.43, width: 1.23, recess: 0 }],
  ['0120088', { anchor: -8688.28, count: 6, edge: 3, end: 0, outline: 'plain', trim: 0x632e2c,
    paint: 0xe6d4b6, roof: 'hip', eave: 29.39, peak: 31.47, door: 4.47, garage: 2.04, cut: 1.56, reach: 7.28,
    enamel: 0xb49f88, span: 2.46, width: 1.24, recess: 0 }],
  ['0122470', { anchor: -8689.34, count: 6, edge: 3, end: 0, outline: 'plain', trim: 0xeceeea,
    paint: 0xa8b1b5, roof: 'gable', eave: 29.05, peak: 30.97, door: 4.64, garage: 1.96, cut: 1.46, reach: 7.36,
    enamel: 0xc4c9d1, span: 2.51, width: 1.21, recess: 0 }],
  ['0142878', { anchor: -8671.61, count: 10, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xf4ead5,
    paint: 0xad5745, roof: 'hip', eave: 32.2, peak: 33.42, door: 0.56, garage: 2.08, cut: 4.52, reach: 5.29,
    enamel: 0xe8e6e1, span: 2.33, width: 1.03, recess: 0 }],
  ['0076802', { anchor: -8689.87, count: 10, edge: 9, outline: 'plain', trim: 0xedede8,
    paint: 0xe6e5e0, roof: 'hip', eave: 28.76, peak: 30.42, door: 0.61, garage: 6.13, cut: 6.21, reach: 7.41,
    enamel: 0xe6e2de, span: 2.52, width: 1.08, recess: 0 }],
])

export const moraga42WestSite = (id: string) => homes.has(id)
const moraga = '0142878', white = '0129694', cream = '0134205', brick = '0141476', sand = '0131396'
const moss = '0084409', gray = '0082444', blue = '0064917', yellow = '0072792'
const taupe = '0133344', pearl = '0132266', stone = '0131704', red = '0129055', buff = '0046854'
const frost = '0140180', olive = '0139643', pink = '0059448', ivoryFlat = '0141832', sage = '0140102'
const straw = '0143156', tan = '0120088', slate = '0122470', noriega = '0076802'

// The two corner houses face the cross streets. Their gates sit inside
// recesses in the long side walls, well behind the garage line.
function corner(w: Wall, lot: Building, h: House, parts: Part[], near: boolean, access?: Access) {
  const south = lot.id === noriega
  const wall = (i: number) => new Wall(w.b, ...lot.p[i], ...lot.p[i + 1])
  const side = wall(south ? 6 : 5), front = wall(south ? 8 : 3), back = wall(south ? 4 : 7)
  if (south) {
    // Gate between the houses and a low iron fence along the lot line.
    const u = w.len + 0.69, y = w.b.at(...point(w, u, 0))
    block(w, parts, u, 1.43, 0.04, 0.11, y - 0.53, y + 1.82, iron)
    const post = u - 0.65
    parts.push(volume(w, post, 3.33, 0.064, 6.62, y - 0.53, y + 1.04))
    if (near) {
      arch(w, u, y, 0.68, 1.77, 0.49, 0.09, ivory, iron)
      for (let j = 0; j <= 33; j++) {
        const v = j * 0.2, base = w.b.at(...point(w, post, v))
        w.b.post(iron, ...w.pt(post, base, v), j % 11 ? 0.94 : 1.09, j % 11 ? 0.025 : 0.059)
        if (j) for (const lift of [0.17, 0.84]) {
          const prev = w.b.at(...point(w, post, v - 0.2))
          w.b.rod(iron, w.pt(post, prev + lift, v - 0.2), w.pt(post, base + lift, v), 0.043)
        }
      }
      for (const x of [7.55, 9.54]) shrub(w, x, 0.79, 1.04)
    }
    stoop(side, h.door, h.width, 25.53, 1.89, near, access, 0x903e2e)
    block(front, parts, 0.68, 0.85, 0.27, 0.56, 24.16, 30.68, h.paint)
    roomRoof(back, parts, { ...h, eave: h.eave - 0.59 }, 'hip', 0x504d4b, 29.78, 4.28)
  }
  if (!near) return
  if (south) {
    side.face('flat', iron, 0.08, 25.53, 1.08, 2.32, 0.049)
    arch(side, h.door, 25.53, 0.56, 2.06, 0.28, 0.08, h.paint, iron)
    for (const x of [0.15, 1.1]) side.b.rod(iron, side.pt(x, 26.48, 0.8), side.pt(x, 25.41, 3.01), 0.042)
    driveway(side, h.door, h.door, 5.14, 0xcabeb1, h.width)
    windowPane(front, 3.47, 25.54, 1.92, 2.14, 3, 0.07, iron)
    for (const x of [4.87, 7.08, 9.54]) windowPane(back, x, 25.62, 1.13, 1.91, 2, 0.071, iron)
    for (const x of [0.91, 1.87, 2.72, 3.53]) shrub(back, x, 0.8, 1.96)
  } else {
    gate(side, h.door, side.len - 0.05, iron, true)
    driveway(side, h.door, h.door, 5.82, 0xcabeb1, side.len)
    for (const a of [front, back]) a.ledge(h.trim, a.len / 2, 28.96, a.len, 0.12, 0.088, 0.052)
    windowPane(front, 4.24, 29.57, 1.51, 1.64, 2, 0.076)
    for (const x of [1.88, 3.56]) windowPane(back, x, 29.57, 0.99, 1.64, 1, 0.063)
    windowPane(back, 2.96, 27.11, 1.21, 1.12, 2, 0.061)
  }
}

function garage(w: Wall, h: House, id: string) {
  const { garage: x, span, enamel, paint, reach } = h
  const y = w.b.at(...point(w, x, 0))
  const color = [stone, red, sage, straw, tan].includes(id) ? 0xb36d5b : id === slate ? 0x959295 : 0xbdb2a2
  if (id === sage) driveway(w, 3.15, 3.15, reach, color, 5.49)
  else driveway(w, x, h.cut, reach, color, span + 0.41)
  const inset = id === sand ? 0x9f4337 : id === blue ? 0x34496b : id === gray ? 0x403d3c : enamel
  paneled(w, x, span, y, enamel, id === olive ? 0x978c75 : inset, id === olive ? 3 : 2)
  if (id === olive) {
    for (const dx of [-1.48, 1.48]) w.ledge(iron, x + dx, y + 1.78, 0.15, 0.27, 0.18, 0.12)
    for (let i = 0; i < 6; i++) shrub(w, 0.21, 1.04 + i * 0.85, 0.94)
  }
  if ([white, brick, taupe, stone, noriega].includes(id)) garageArch(w, x, span, y, id === brick ? 0x737975 : paint)
  if ([white, brick, frost, stone, sand, sage, straw].includes(id)) windowPane(w, x, y + 1.41, span - 0.16, 0.39, 3, 0.13, enamel)
  if (id === moraga || id === cream) w.ledge(iron, x + 0.61, y + 1.22, 0.47, 0.072, 0.058, 0.142)
  if (id === red || id === noriega) {
    w.face('flat', enamel, x - span / 2, y, span, 2.07, 0.136)
    w.ledge(0x837975, x, y + 1.04, 0.031, 2.08, 0.041, 0.15)
  }
}

function twoStory(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { eave, peak, roof, paint, trim, door, width, recess = 0 } = h
  const half = w.len / 2, ground = w.b.at(...point(w, door, 0))
  if (recess) block(w, parts, door, width + 0.21, 0.07, recess + 0.18, eave - 2.99, eave, paint)
  const bay = (left: boolean) => {
    const x = left ? 0 : half
    return h.project === (left ? 'left' : 'right')
      ? projection(w, parts, x + half / 2, half, eave - 2.97, eave, paint) : panel(w, x, x + half, 0)
  }
  const l = bay(true), r = bay(false)
  const tile = id === white ? 0x77453d : id === red ? trim : 0x535152
  if (roof === 'gable') {
    roomRoof(r, parts, { ...h, paint: id === red ? 0xbc8678 : paint }, roof, tile, peak, 3.93)
    roomRoof(l, parts, h, 'slope', id === red ? 0x504949 : tile, peak - 0.5, 3.91)
  } else if (id === brick || id === moraga) {
    roomRoof(l, parts, h, roof, tile, peak - 0.23, 4.4)
    roomRoof(r, parts, h, roof, tile, peak, 4.4)
  } else roomRoof(w, parts, h, roof, tile, peak, 4.13)
  if (!near) return
  if (id === moraga) {
    windowPane(r, half / 2, eave - 2.43, 1.57, 1.72, 2, 0.061, trim)
    windowPane(r, half / 2, eave - 4.86, 0.93, 0.94, 2, 0.064, trim)
    for (const a of [l, r]) {
      a.ledge(trim, half / 2, eave - 0.09, half, 0.18, 0.14, 0.072)
      a.ledge(trim, half / 2, eave - 3.04, half, 0.13, 0.15, 0.056)
      for (let j = 1; j < 5; j++) roundel(a, j * half / 5, eave - 0.09, 0.078, 10, 0.16)
    }
  } else {
    const at = panel(w, 0, w.len, -recess)
    if (id === brick) {
      const left = door - width / 2 - 0.06, right = door + width / 2 + 0.06
      for (const [a, b] of [[0, left], [right, w.len]])
        w.face('flat', 0x737975, a, ground - 0.35, b - a, 3.13, 0.018)
      w.face('flat', 0x737975, left, ground + 2.56, right - left, 0.22, 0.018)
      shrub(w, 3.96, 1.09, 1.31)
    }
    if (id === pearl) {
      r.ledge(iron, half / 2, eave - 2.41, 1.51, 0.21, 0.24, 0.11)
      for (const x of [1.46, 1.86, 2.26]) r.b.solid('crown', 0x425236, ...r.pt(x, eave - 2.26, 0.17), 0.31, 0.34, 0.27)
    }
    if (id === stone || id === red) {
      for (const s of [-1, 1]) for (let j = 0; j < 9; j++)
        shrub(w, door + s * 1.36, 0.47 + j * 0.71, 0.89)
    }
    if (id === white || id === cream) for (const s of [-1, 1]) shrub(w, door + s * 1.12, 0.37, 0.58)
    driveway(at, door, door, h.reach + recess, id === stone ? 0xb76355 : 0xbcb09f, width)
    if ([red, sand, pearl, white].includes(id)) crossGate(at, h, id === red)
    else {
      gate(at, door, width, iron, true)
      if (recess || id === buff) arch(at, door, ground, width / 2, 2.11, 0.37, 0.069, id === brick ? 0x737975 : paint, iron)
    }
    const wide = [stone, buff, sand].includes(id)
    windowPane(r, half / 2, eave - 2.38, wide ? 2.45 : 1.58, wide ? 1.87 : 1.65, wide ? 3 : 2, 0.055, id === red ? trim : ivory)
    if (id === red || id === white) for (let j = -4; j <= 4; j++)
      r.ledge(trim, half / 2 + j * 0.23, eave + 0.44 - Math.abs(j) * 0.071, 0.037, 0.77 - Math.abs(j) * 0.133, 0.058, 0.09)
    if (id === pearl) roundel(r, half / 2, eave + 0.58, 0.25, 16, 0.14)
  }
  const wide = [cream, sand, moraga, red, pearl].includes(id)
  windowPane(l, half / 2, eave - 2.47, wide ? 2.48 : 1.89, wide ? 2.07 : 1.89, wide ? 3 : 2, 0.062)
  if ([white, pearl, stone, red, taupe, buff].includes(id)) balcony(l, 2.61, eave - 2.54, [stone, red, taupe].includes(id) ? iron : ivory, false)
  if (id === moraga || id === stone) {
    const a = id === stone ? r : l
    for (const x of [0.17, half - 0.17]) for (let j = 0; j < 8; j++)
      a.ledge(id === stone ? ivory : paint, x, eave - 0.26 - 0.35 * j, 0.31, 0.32, 0.13, 0.09)
  }
  if ([sand, cream].includes(id)) l.ledge(trim, half / 2, eave - 0.32, 2.89, 0.12, 0.41, 0.15)
}

// Each flight begins at the rear of the narrow cutout beside the garage.
const flights = new Map([
  [moss, [28.48, 3.39]], [gray, [28.55, 3.47]], [blue, [28.49, 3.28]], [yellow, [28.58, 3.38]],
])

function sideStairs(w: Wall, h: House, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { eave, peak, paint, trim, edge } = h, { id, p } = lot
  const [floor, run] = flights.get(id)!
  const at = new Wall(w.b, ...p[edge + 2], ...p[edge + 3])
  const setback = Math.hypot(p[edge + 2][0] - p[edge + 1][0], p[edge + 2][1] - p[edge + 1][1])
  avenueSteps(at, h, floor, run, setback, near, access, 1, id === moss ? 0xb8816c : 0x988781)
  const tile = id === yellow || id === moss ? 0x824e3e : id === gray ? 0x62544c : 0x404551
  const face = projection(w, parts, w.len / 2, w.len, floor - 0.08, eave, paint)
  const large = id === moss || id === blue
  const cut = id === moss ? face.len : 4.51
  const left = panel(face, 0, cut, 0)
  roomRoof(left, parts, h, h.roof, tile, peak, 4.77)
  roomRoof(at, parts, { ...h, eave: floor + 2.44 }, 'slope', tile, eave, 1.61)
  if (cut < face.len) {
    const right = panel(face, cut, face.len, 0)
    roomRoof(right, parts, h, 'hip', tile, peak - 0.66, 3.9)
    if (near) {
      windowPane(right, right.len / 2, eave - 2.56, 1.12, 2.04, 2, 0.079)
      balcony(right, right.len - 0.12, floor + 0.04, id === yellow ? iron : ivory, false)
      if (id === blue) for (const x of [0.07, right.len - 0.07])
        right.ledge(ivory, x, eave - 1.41, 0.11, 2.81, 0.15, 0.55)
    }
  }
  if (!near) return
  const mid = cut / 2
  if (id === yellow) for (const x of [1.32, 3.16]) {
    windowPane(left, x, eave - 2.51, 1.13, 1.87, 2, 0.069)
    arch(left, x, eave - 2.5, 0.63, 1.92, 0.32, 0.079, ivory, 0x4a5364)
  } else {
    windowPane(left, mid, eave - 2.51, 2.68, 2.11, 3, 0.062)
    if (large) {
      if (id === moss) {
        roundel(left, mid, eave + 0.42, 0.36, 16, 0.11)
        left.ledge(trim, mid, eave + 0.29, 0.83, 0.16, 0.071, 0.166)
      } else {
        left.ledge(iron, mid, eave + 0.64, 0.25, 0.53, 0.06, 0.13)
        for (let j = 0; j < 7; j++) left.ledge(trim, mid, eave + 0.37 + j * 0.086, 0.33, 0.029, 0.053, 0.174)
        left.ledge(trim, mid, floor + 0.07, cut, 0.12, 0.14, 0.069)
      }
    }
    if (id === gray) {
      const a = left.pt(mid - 1.65, eave, 0.21), b = left.pt(mid + 1.65, eave, 0.21)
      const c = left.pt(mid, eave + 0.54, 0.21)
      w.b.triangle('flat', paint, a, b, c)
      for (const x of [a, b]) w.b.rod(trim, x, c, 0.081)
    }
    if (id === moss) {
      for (const u of [1.42, 1.69, 4.71, 4.98]) w.ledge(trim, u, floor - 1.41, 0.1, 2.81, 0.11, 0.44)
      windowPane(w, 5.73, 26.35, 0.56, 1.54, 1, 0.064)
      for (const u of [0.21, 0.89, 5.37, 5.99]) shrub(w, u, 1.16, 0.97)
    } else for (const x of [4.62, 5.59]) shrub(w, x, 0.91, id === blue ? 1.81 : 1.48)
  }
}

const split = new Map([
  [frost, [26.71, 1.41]], [olive, [26.83, 1.65]], [pink, [26.87, 1.82]],
  [ivoryFlat, [26.36, 1.43]], [sage, [26.46, 1.54]], [straw, [26.37, 1.61]],
  [tan, [25.62, 1.12]], [slate, [0, 0]], [noriega, [0, 0]],
])

function splitLevel(w: Wall, h: House, id: string, parts: Part[], near: boolean, access?: Access) {
  const { door, width, paint, roof, eave, peak, trim } = h
  const [floor, run] = split.get(id)!
  const reverse = id === noriega
  const joint = reverse ? 4.37 : door - width / 2 - 0.04
  const high = reverse ? panel(w, joint, w.len, 0) : panel(w, 0, joint, 0)
  const low = reverse ? panel(w, 0, joint, 0) : panel(w, door + width / 2, w.len, 0)
  const tile = id === pink ? 0x695852 : id === straw ? 0x978974 : id === slate ? 0x84807c : 0x474444
  const upper = eave + 0.52, lower = eave - 0.77
  block(high, parts, high.len / 2, high.len, 0.04, 7.18, lower - 0.02, upper, paint)
  roomRoof(high, parts, { ...h, eave: upper }, roof, tile, id === pink ? 31.68 : peak, 4.66)
  roomRoof(low, parts, { ...h, eave: lower }, id === ivoryFlat ? 'flat' : reverse || id === tan ? 'hip' : 'slope',
    tile, id === ivoryFlat ? eave - 0.47 : eave + 0.36, 3.86)
  if (id === pink) {
    const back = panel(w, 2.95, w.len, -5.61)
    block(back, parts, back.len / 2, back.len, 0.04, 6.13, lower, 33.02, paint)
    roomRoof(back, parts, { ...h, eave: 33.02 }, 'gable', tile, peak, 6.09)
    if (near) windowPane(back, 2.17, 30.89, 1.88, 1.77, 2, 0.09, 0x6a4d44)
  }
  if (id === straw) {
    const y = w.b.at(...point(w, 0.29, 5.57))
    block(w, parts, 0.29, 0.17, 5.66, 0.18, y - 0.29, y + 2.07, 0x675141)
    if (near) for (const x of [-0.17, 0.29, 0.77])
      w.b.solid('crown', 0x3a532e, ...w.pt(x, y + 2.48, 5.57), 1.79, 2.37, 2.23)
  }
  if (id === sage) {
    const y = w.b.at(...point(w, 6.19, 5.92))
    parts.push(volume(w, 6.19, 5.92, 2.69, 0.11, y - 0.44, y + 0.72))
    if (near) {
      for (let j = 0; j < 19; j++)
        w.ledge(0x765b46, 4.89 + j * 0.145, y + 0.16, 0.091, 1.11, 0.088, 5.92)
      for (const z of [0.13, 0.55]) w.ledge(0x6d4e39, 6.19, y + z, 2.69, 0.067, 0.09, 5.86)
    }
  }
  if (!reverse) {
    if (floor) stoop(w, door, width, floor, run, near, access, id === tan ? 0xc2a895 : 0x973f34)
    const top = floor ? floor + 2.56 : lower + 0.27
    block(w, parts, door, width + 0.24, 1.07, 1.21, top - 0.21, top, paint)
    if (near) {
      const y = floor || w.b.at(...point(w, door, 0))
      const rounded = [sage, straw, olive, tan, slate].includes(id)
      const color = id === straw ? 0x632a24 : [olive, pink].includes(id) ? 0x543122 : iron
      w.face('flat', color, door - width / 2, y, width, 2.36, 0.062)
      if ([frost, ivoryFlat, sage, slate].includes(id)) {
        for (let i = -4; i <= 4; i++) {
          const x = door + 0.124 * i
          w.ledge(id === slate ? ivory : 0x736a63, x, y + 1.12, 0.033, 2.24, 0.04, 0.131)
          if (id === slate) w.b.rod(ivory, w.pt(x, y + 0.19, 0.16), w.pt(door - 0.46, y + 1.75 + 0.11 * i, 0.16), 0.031)
        }
      }
      if (id === olive) windowPane(w, door, y + 0.93, 0.81, 1.14, 2, 0.11, trim)
      if (rounded) arch(w, door, y, width / 2, 2.01, 0.32, 0.148, paint, color)
      const base = w.b.at(...point(w, door, 1.1))
      for (const s of [-1, 1]) {
        const u = door + s * (width / 2 + 0.069)
        w.ledge(paint, u, (top + base) / 2 - 0.08, 0.14, top - base + 0.16, 1.08, 0.54)
        if (floor) for (let j = 0; j < 9; j++) {
          const rise = 0.52 + (floor - base) * (1 - j / 9)
          w.ledge(paint, u, base + rise / 2 - 0.12, 0.14, rise + 0.24, run / 9 + 0.01, 1.1 + run * (j + 0.5) / 9)
        }
      }
      if (id !== sage) driveway(w, door, door, h.reach, id === straw ? 0xab5c49 : 0xb6aa9e, width)
    }
  }
  if (!near) return
  if (id === pink) high.ledge(trim, high.len / 2, upper - 2.42, 2.12, 0.13, 0.43, 0.21)
  const grille = reverse || id === tan
  const mid = high.len / 2
  windowPane(high, mid, upper - 2.31, grille ? 1.54 : 1.85, grille ? 1.98 : 1.69,
    grille ? 3 : 2, 0.089, grille ? iron : trim)
  windowPane(low, low.len / 2, lower - 2.79, reverse ? 2.04 : low.len - 0.35, 2.13, 3, 0.061, reverse ? iron : trim)
  if (reverse) {
    for (const a of [low, high]) {
      const y = a === low ? lower - 2.79 : upper - 2.31
      for (let j = 0; j < 5; j++) a.ledge(0xb3aba2, a.len / 2, y + 0.33 * j, 1.57, 0.039, 0.038, 0.137)
    }
    balcony(low, 2.06, lower - 2.81, iron, false)
  }
  if (grille || id === slate) balcony(high, 2.81, upper - 2.39, id === slate ? ivory : iron, id === slate)
  if (id === slate) {
    roundel(high, mid, upper + 0.55, 0.34, 18, 0.13)
    high.ledge(trim, mid, upper + 0.41, 0.87, 0.25, 0.08, 0.18)
    for (let j = 0; j < 15; j++) high.ledge(trim, mid, upper - j * 0.22, high.len, 0.021, 0.04, 0.055)
  }
  if (id === pink || id === straw || id === frost) for (let j = 0; j < 6; j++)
    high.ledge(iron, mid, upper + 0.33 + j * 0.08, 0.22, 0.049, 0.06, 0.13)
  if (id === sage || id === frost) for (const x of [0.17, high.len - 0.17]) for (let j = 0; j < 8; j++)
    high.ledge(paint, x, upper - 0.28 - j * 0.34, 0.31, 0.32, 0.14, 0.081)
  if (id === olive || id === pink || id === straw || id === sage) {
    for (const x of [0.52, 1.22, 2.02]) shrub(low, x, id === sage ? 3.54 : 1.21, id === pink ? 1.9 : 0.83)
  }
}

export function moraga42West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const w = streetShell(b, lot, parts, split.has(id) ? { ...h, eave: h.eave - 0.77 } : h)
  if (near) garage(w, h, id)
  if (id === moraga || id === noriega) corner(w, lot, h, parts, near, access)
  if (flights.has(id)) sideStairs(w, h, lot, parts, near, access)
  else if (split.has(id)) splitLevel(w, h, id, parts, near, access)
  else twoStory(w, h, id, parts, near)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
