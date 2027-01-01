import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, point, shrub, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { balcony, roomRoof } from './rowHouse'
import { pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0118866', { anchor: -8690.67, count: 8, edge: 0, end: 1, outline: 'plain', project: 'left', trim: 0xefe5d5,
    paint: 0xd7b88d, roof: 'hip', eave: 30.64, peak: 31.78, door: 1.83, garage: 5.58, cut: 5.47, reach: 5.43,
    enamel: 0xe3d7be, span: 2.66, width: 1.51, recess: 0 }],
  ['0128156', { anchor: -8693.67, count: 8, edge: 7, outline: 'plain', project: 'left', trim: 0x697783,
    paint: 0xcdc9bb, roof: 'gable', eave: 30.83, peak: 32.04, door: 2.08, garage: 5.88, cut: 5.99, reach: 5.56,
    enamel: 0x595e63, span: 2.58, width: 1.62, recess: 0 }],
  ['0104117', { anchor: -8695.36, count: 10, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0xe2e2d7,
    paint: 0xc4c8ad, roof: 'hip', eave: 31.08, peak: 32.31, door: 1.81, garage: 5.63, cut: 5.27, reach: 6.13,
    enamel: 0xe3e0ce, span: 2.41, width: 1.55, recess: 0 }],
  ['0100320', { anchor: -8708.3, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe0dcd2,
    paint: 0x989581, roof: 'gable', eave: 31.23, peak: 32.68, door: 1.95, garage: 5.91, cut: 4.88, reach: 6.12,
    enamel: 0x8a3931, span: 2.64, width: 1.21, recess: 0.32 }],
  ['0118918', { anchor: -8697.58, count: 8, edge: 7, outline: 'plain', trim: 0x6d3734,
    paint: 0xdec296, roof: 'hip', eave: 31.28, peak: 32.39, door: 1.89, garage: 5.64, cut: 6.31, reach: 7.15,
    enamel: 0xd8b686, span: 2.54, width: 1.55, recess: 0 }],
  ['0120180', { anchor: -8699.13, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf6f5ea,
    paint: 0xe2e2df, roof: 'flat', eave: 31.26, peak: 31.83, door: 1.96, garage: 5.47, cut: 5.58, reach: 7.35,
    enamel: 0xe1e1db, span: 2.48, width: 1.89, recess: 0 }],
  ['0110965', { anchor: -8711.53, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe3ded0,
    paint: 0xb38b67, roof: 'gable', eave: 31.31, peak: 32.65, door: 1.96, garage: 5.82, cut: 6.43, reach: 7.13,
    enamel: 0xe6dac1, span: 2.47, width: 2.25, recess: 0 }],
  ['0115508', { anchor: -8712.22, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xc5c7b2,
    paint: 0x9da18b, roof: 'hip', eave: 31.35, peak: 32.54, door: 1.86, garage: 5.79, cut: 6.26, reach: 7.09,
    enamel: 0xc9c8ae, span: 2.49, width: 1.38, recess: 0 }],
  ['0020858', { anchor: -8701.45, count: 12, edge: 7, end: 11, outline: 'plain', project: 'left', trim: 0xbf987d,
    paint: 0xe1d8bd, roof: 'gable', eave: 31.43, peak: 32.74, door: 1.91, garage: 5.86, cut: 6.03, reach: 7.29,
    enamel: 0xb6927d, span: 2.46, width: 1.16, recess: 0 }],
  ['0063601', { anchor: -8703.63, count: 10, edge: 0, outline: 'plain', project: 'left', trim: 0xebe6de,
    paint: 0xe3dfd5, roof: 'flat', eave: 31.54, peak: 32.1, door: 5.97, garage: 2.18, cut: 2.35, reach: 7.79,
    enamel: 0xe9e6dc, span: 2.42, width: 1.49, recess: 0 }],
  ['0153824', { anchor: -8713.56, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe5e3db,
    paint: 0xc6cd9d, roof: 'gable', eave: 31.53, peak: 32.93, door: 1.87, garage: 5.57, cut: 6.44, reach: 7.67,
    enamel: 0xdcd9d3, span: 2.4, width: 1.41, recess: 0.48 }],
  ['0153875', { anchor: -8714.34, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xfaf7ed,
    paint: 0xc3bdc4, roof: 'hip', eave: 31.58, peak: 32.67, door: 5.68, garage: 2.19, cut: 2.55, reach: 7.77,
    enamel: 0x727279, span: 2.45, width: 1.59, recess: 0 }],
  ['0152076', { anchor: -8715.05, count: 4, edge: 2, outline: 'plain', trim: 0xe8e6d7,
    paint: 0xbdbda0, roof: 'hip', eave: 31.65, peak: 32.65, door: 1.88, garage: 5.51, cut: 6.05, reach: 7.56,
    enamel: 0xc0bfa5, span: 2.47, width: 1.54, recess: 0 }],
  ['0053074', { anchor: -8723.25, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0xe6e0d6,
    paint: 0x756969, roof: 'hip', eave: 31.62, peak: 32.97, door: 5.67, garage: 1.95, cut: 2.4, reach: 7.67,
    enamel: 0x686568, span: 2.51, width: 1.51, recess: 0.38 }],
  ['0153596', { anchor: -8707.69, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf2f2e9,
    paint: 0xd7d1bf, roof: 'gable', eave: 31.68, peak: 32.87, door: 1.82, garage: 5.77, cut: 6.7, reach: 7.65,
    enamel: 0xdad5bf, span: 2.48, width: 1.46, recess: 0 }],
  ['0104312', { anchor: -8716.47, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0xf6f0ec,
    paint: 0xcfb7b2, roof: 'hip', eave: 31.63, peak: 32.97, door: 5.61, garage: 1.89, cut: 2.02, reach: 6.66,
    enamel: 0xe1e1da, span: 2.53, width: 1.46, recess: 0 }],
  ['0134186', { anchor: -8707.37, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xcac2ad,
    paint: 0xdedcd2, roof: 'flat', eave: 31.69, peak: 32.15, door: 2.04, garage: 5.81, cut: 5.81, reach: 5.87,
    enamel: 0xc8c2b2, span: 2.54, width: 1.53, recess: 0 }],
  ['0144711', { anchor: -8706.47, count: 6, edge: 5, outline: 'plain', project: 'left', trim: 0xf2eee4,
    paint: 0xc6bcb1, roof: 'hip', eave: 31.71, peak: 32.92, door: 5.62, garage: 2.05, cut: 2.32, reach: 4.95,
    enamel: 0xe4dfd7, span: 2.51, width: 1.44, recess: 0 }],
  ['0125421', { anchor: -8709.96, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0xe9e4d9,
    paint: 0xdbb7b3, roof: 'hip', eave: 31.68, peak: 32.51, door: 1.77, garage: 5.41, cut: 5.97, reach: 4.91,
    enamel: 0xece2d9, span: 2.28, width: 2.01, recess: 0 }],
  ['0154260', { anchor: -8717.8, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x564039,
    paint: 0xd6cbb8, roof: 'gable', eave: 31.72, peak: 33.21, door: 5.71, garage: 2.07, cut: 2.21, reach: 4.92,
    enamel: 0x73513e, span: 2.52, width: 1.61, recess: 0 }],
  ['0124805', { anchor: -8718.6, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0xc6a892,
    paint: 0xe5dfdc, roof: 'hip', eave: 31.6, peak: 32.83, door: 5.93, garage: 2.13, cut: 2.16, reach: 4.95,
    enamel: 0xe9e2d5, span: 2.47, width: 1.43, recess: 0 }],
])

export const noriega42WestSite = (id: string) => homes.has(id)

const corner = '0118866', slate = '0128156', celery = '0104117', sage = '0100320'
const gold = '0118918', bright = '0120180', ocher = '0110965', moss = '0115508'
const twins = '0020858', chalk = '0063601', lime = '0153824', lilac = '0153875'
const primrose = '0152076', plum = '0053074', cream = '0153596', rose = '0104312'
const ivoryBay = '0134186', taupe = '0144711', pink = '0125421', wheat = '0154260', ortega = '0124805'

// The two houses share a city footprint. Use the break at vertex 11 and
// split the back wall too, leaving the extension on the northern house.
const northTwin: PairHouse = {
  anchor: -8701.45, count: 12, edge: 0, outline: 'plain', project: 'left', trim: 0xece8e5,
  paint: 0xe1d9d6, roof: 'hip', eave: 31.39, peak: 32.51, door: 2.04, garage: 5.79, cut: 5.05, reach: 7.63,
  enamel: 0xd9d9d4, span: 2.36, width: 1.81, recess: 0,
}

function yard(w: Wall, parts: Part[], h: PairHouse, id: string, near: boolean) {
  const { reach, eave, peak } = h
  if ([slate, sage, gold, bright, twins, chalk, lime, lilac].includes(id))
    yardFence(w, parts, w.len - 0.1, reach, near, 0x77736b, id === slate ? 1.68 : 1.04)
  // Fence returns either side of the open path. The right-hand drive
  // remains open all the way from the curb.
  if (id === gold || id === lime) {
    for (const [lo, hi] of [[0.28, h.door - 0.69], [h.door + 0.69, 4.05]]) {
      // The gold house returns behind the next lot's projecting end post.
      const v = id === gold ? reach - 0.21 : reach
      const rail = new Wall(w.b, ...point(w, lo, v), ...point(w, lo, v - 1))
      yardFence(rail, parts, 0, hi - lo, near, 0x807969, 0.97)
    }
  }
  if (id === slate) {
    const y = w.b.at(...point(w, w.len, 0))
    block(w, parts, w.len + 3.15, 6.32, 0, 0.14, y - 0.38, y + 1.69, 0x94433a)
  }
  if (id === corner || id === celery || id === sage || id === twins) {
    const x = id === celery ? w.len - 0.41 : id === sage ? 3.94 : id === corner ? 1.12 : 3.52
    const depth = id === corner ? 5.28 : 2.81
    if (id === twins) {
      block(w, parts, x, 0.74, -1.24, 0.73, eave - 0.12, peak + 0.63, h.paint)
      block(w, parts, x, 0.86, -1.24, 0.84, peak + 0.63, peak + 0.76, ivory)
      block(w, parts, x, 0.41, -1.24, 0.43, peak + 0.76, peak + 0.94, iron)
    } else block(w, parts, x, 0.58, -depth, 0.63, eave - 0.12, peak + 0.41, 0xd2c7ad)
  }
  if (!near) return
  if (id === slate) {
    for (let k = 0; k < 6; k++) shrub(w, w.len + 0.57 + k, reach * 0.64, 0.85 + k % 2 * 0.28)
  }
  if (id === sage || id === taupe || id === celery || id === rose) {
    for (const sign of [-1, 1]) {
      const x = h.door + sign * 1.28
      if (id === sage && sign < 0 || id === celery && sign > 0) continue
      shrub(w, x, 0.62, id === celery || id === rose ? 1.98 : 1.21)
    }
  }
  if (id === rose) {
    for (let j = 0; j < 7; j++) w.b.solid('crown', j % 2 ? 0x953d54 : 0xba445e,
      ...w.pt(4.44 + j * 0.29, eave - 3.79 + 0.2 * Math.sin(j / 2), 0.66), 0.79, 0.62, 0.74)
  }
  if (id === plum || id === ivoryBay || id === lilac || id === taupe) {
    const x = id === plum ? 0.18 : w.len - 0.2
    for (let j = 0; j < 7; j++) shrub(w, x, 0.44 + (reach - 0.78) * j / 6, id === taupe ? 0.46 : 0.74)
  }
  if (id === primrose) for (const x of [0.44, 3.58]) shrub(w, x, 0.48, 1.29)
}

function windows(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { trim, eave, peak, project } = h
  const main = project === 'right' ? r : l
  for (const a of [l, r]) {
    const mid = a.len / 2
    const wide = a === main && ![slate, corner, lilac, primrose, chalk, ivoryBay, wheat, twins].includes(id)
    const span = wide ? 2.55 : 1.57, bottom = eave - (wide ? 2.43 : 2.21)
    const color = id === gold || id === wheat ? trim : id === moss || id === lime ? iron : ivory
    if (id === ortega) a.face('flat', trim, mid - span / 2 - 0.085, bottom - 0.088, span + 0.17, (wide ? 2.09 : 1.73) + 0.176, 0.032)
    windowPane(a, mid, bottom, span, wide ? 2.09 : 1.73, wide ? 3 : 2, 0.055, color)
    if (wide && [sage, ortega, rose, taupe, pink, cream].includes(id))
      a.ledge(color, mid, bottom + 0.42, span, 0.064, 0.056, 0.136)
    if (id === slate && a === r || id === twins && a === l || id === taupe && a === r) {
      for (const s of [-1, 1]) {
        const x = mid + s * 1.08
        a.ledge(trim, x, bottom + 0.86, 0.49, 1.71, 0.082, 0.084)
        for (let j = 0; j < 5; j++) a.ledge(id === taupe ? 0x84796d : 0x6a5850,
          x, bottom + 0.23 + j * 0.32, 0.46, 0.04, 0.039, 0.134)
      }
    }
    if (id === bright || id === ivoryBay || id === chalk)
      a.ledge(trim, mid, eave - 0.22, span + 0.6, 0.13, 0.44, 0.16)
    if (id === twins || id === slate || id === corner || id === lilac)
      a.ledge(trim, mid, bottom - 0.06, span + 0.29, 0.115, 0.28, 0.088)
  }
  if (id === slate || id === twins && h !== northTwin || id === sage || id === cream) {
    for (let j = 1; j < 8; j++) main.ledge(0x948470, main.len / 2, eave + j * (peak - eave) / 8,
      main.len * (1 - j / 8), 0.034, 0.04, 0.086)
    if (id === slate || id === twins)
      for (let j = 0; j < 5; j++) main.ledge(iron, main.len / 2, eave + 0.26 + j * 0.084, 0.36, 0.062, 0.07, 0.135)
  }
  if (id === corner || id === slate || id === chalk || id === lilac || id === wheat)
    balcony(l, id === lilac ? 2.03 : 2.41, eave - 2.54, id === chalk ? iron : trim, id === corner)
  if (id === wheat) balcony(r, 1.76, eave - 2.49, trim, false)
  if (id === bright || id === ivoryBay) {
    balcony(r, r.len - 0.32, eave - 2.62, trim, false)
    for (const h of [1.74, 2.16]) r.ledge(trim, r.len / 2, eave - h, r.len - 0.26, 0.097, 0.096, 0.59)
  }
  if (id === gold || id === primrose) balcony(w, w.len - 1.24, eave - 2.63, id === gold ? 0x786452 : trim, false)
}

function openings(w: Wall, h: PairHouse, id: string) {
  const { door, garage, enamel, span } = h
  const fill = id === corner || id === ocher ? h.paint : id === pink ? 0xd5b3aa :
    [slate, wheat].includes(id) ? 0xdad2bd : enamel
  const lights = [slate, bright, chalk, moss, ivoryBay, taupe, rose].includes(id) ? 2 : 0
  const y = pairDrive(w, h, fill, lights, id === pink || id === wheat ? 0xa46a5d : 0xbfb5a4)
  if (id === twins && h !== northTwin) {
    for (const x of [garage - 0.62, garage + 0.62])
      w.b.quad('flat', iron, w.pt(x - 0.21, y + 1.7, 0.16), w.pt(x, y + 1.51, 0.16),
        w.pt(x + 0.21, y + 1.7, 0.16), w.pt(x, y + 1.89, 0.16))
  }
  const style = [gold, rose, ocher, ivoryBay, pink, ortega, taupe].includes(id) ? 'cross' :
    [corner, slate, bright, moss, wheat].includes(id) || h === northTwin ? 'round' :
      [plum, sage, lime, twins, primrose, cream].includes(id) ? 'point' : 'bars'
  const floor = pairEntry(w, h, style, id === ortega ? 0xa54f48 : id === cream ? 0x758c68 : 0xbdb2a2,
    id === corner ? ivory : h.paint)
  if (id === ortega || id === taupe) {
    for (const sign of [-1, 1]) {
      const x = door + sign * (h.width / 2 + 0.02)
      const outer = w.pt(x, floor + 2.43, 0.212)
      const lower = w.pt(x, floor + 1.98, 0.212)
      const upper = w.pt(x - sign * 0.4, floor + 2.43, 0.212)
      if (sign < 0) w.b.triangle('flat', h.paint, outer, lower, upper)
      else w.b.triangle('flat', h.paint, outer, upper, lower)
    }
    for (let j = -4; j <= 4; j++) w.ledge(0x9b9692, door + j * 0.138, floor + 1.11, 0.027, 2.18, 0.04, 0.181)
  }
  if (id === twins && h !== northTwin || id === sage) {
    const x = door - 1.14
    windowPane(w, x, floor + 0.81, 0.61, 1.16, 1, 0.083, iron)
    for (const s of [-1, 1])
      w.b.rod(0x766c66, w.pt(x + s * 0.29, floor + 0.86, 0.16), w.pt(x - s * 0.29, floor + 1.91, 0.16), 0.036)
  }
  if (id === wheat) for (const x of [garage - 0.59, garage + 0.59]) {
    for (let j = 0; j <= 6; j++) {
      const a = j * Math.PI / 6
      w.b.rod(iron, w.pt(x, y + 1.76, 0.15), w.pt(x + Math.cos(a) * 0.49, y + 1.76 + Math.sin(a) * 0.35, 0.15), 0.08)
    }
  }
  if (id === ortega) {
    w.face('flat', h.trim, garage - span / 2 - 0.047, y, span + 0.094, 2.26, 0.122)
    w.face('flat', enamel, garage - span / 2 + 0.06, y + 0.09, span - 0.12, 2.08, 0.14)
    w.ledge(iron, garage - 0.74, y + 1.12, 0.34, 0.059, 0.04, 0.166)
  }
}

function cornerSide(b: Batch, lot: Building, h: PairHouse) {
  const north = lot.id === corner
  const { p } = lot, w = north ? new Wall(b, ...p[7], ...p[0]) : new Wall(b, ...p[3], ...p[4])
  const { eave, trim } = h
  const y = b.at(...point(w, 10.2, 0))
  w.ledge(trim, w.len / 2, eave - 0.06, w.len, 0.15, 0.17, 0.057)
  if (north) {
    w.ledge(trim, w.len / 2, eave - 2.93, w.len, 0.094, 0.12, 0.05)
    windowPane(w, 2.24, eave - 2.21, 1.15, 1.73, 2, 0.052)
    windowPane(w, 5.94, eave - 2.21, 0.67, 1.73, 1, 0.052)
    windowPane(w, 9.15, eave - 2.21, 1.36, 1.73, 2, 0.052)
    windowPane(w, 2.24, y + 0.89, 1.16, 1.26, 2, 0.061)
    arch(w, 10.2, y, 0.71, 2.1, 0.32, 0.042, ivory, iron)
    gate(w, 10.2, 1.32, iron, true)
    for (let k = 0; k < 7; k++) shrub(w, 0.63 + k * 1.22, 1.21, 0.69 + k % 2 * 0.35)
  } else {
    windowPane(w, w.len - 1.47, eave - 2.43, 2.79, 2.08, 3, 0.06)
    windowPane(w, 3.36, eave - 2.23, 1.66, 1.79, 2, 0.06)
    for (const x of [3.51, 6.68]) windowPane(w, x, y + 0.86, 0.79, 1.19, 1, 0.056)
  }
}

export function noriega42West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  if (id === corner) {
    const side = new Wall(b, ...p[7], ...p[0])
    roomRoof(side, parts, h, 'hip', 0x865f50, 31.78, 4.2)
  }
  if (id === ortega) {
    const side = new Wall(b, ...p[3], ...p[4])
    roomRoof(side, parts, h, 'hip', 0x635f5e, 32.83, 4.67)
  }
  function build(site: Building, profile: PairHouse) {
    const tile = id === rose ? 0x48584a : id === taupe || id === lime ? 0x44484e :
      [corner, slate, lilac, plum, moss, twins, wheat].includes(id) ? 0x876456 : 0x696762
    const { w, l, r } = pairedRooms(b, site, parts, profile, tile)
    yard(w, parts, profile, id, near)
    if (near) {
      windows(w, l, r, profile, id)
      openings(w, profile, id)
      if (id === corner || id === ortega) cornerSide(b, lot, profile)
    }
  }
  if (id === twins) {
    build({ ...lot, p: [p[7], p[11], p[5], p[6]] }, { ...h, edge: 0, end: 1 })
    build({ ...lot, p: [p[11], ...p.slice(0, 6)] }, northTwin)
  } else build(lot, h)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
