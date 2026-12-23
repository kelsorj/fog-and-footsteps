// Appleton and Highland between Patton and the park. The long rows step
// uphill in opposite directions. The main roofs, lower courtyard returns
// and two additional east wings follow the 2023 USGS local elevations.
// Windows and entrances turn with the footprint, including the two ends
// assigned to Patton. Inner court windows and obscured steps are approximate.
import { cell, Wall, type Batch, type Building, type Point } from './geometry'
import { iron, ivory, panel, point, railing, shell, shrub, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const yellow = 0xeada9d
const gray = 0x898380
const concrete = 0xaeaaa0
const edge = 0x545354

type Row = [
  x: number, z: number, n: number, first: number, street: 'Appleton' | 'Highland',
  color: number, top: number, court: number, middle?: number, end?: number,
]

const rows = new Map<string, Row>([
  ['0007887', [-2121.09, 5709.13, 12, 11, 'Appleton', yellow, 76.96, 76.96]],
  ['0009524', [-2098.19, 5726.07, 8, 7, 'Appleton', gray, 79.70, 78.58]],
  ['0011515', [-2075.17, 5742.74, 8, 7, 'Appleton', yellow, 82.14, 81.06]],
  ['0013103', [-2052.19, 5759.57, 8, 7, 'Appleton', gray, 84.28, 83.16]],
  ['0007149', [-2029.15, 5776.37, 20, 19, 'Appleton', yellow, 86.50, 85.39, 87.71, 88.48]],
  ['0007870', [-2136.86, 5795.39, 12, 11, 'Highland', gray, 79.23, 78.18]],
  ['0009316', [-2109.08, 5801.72, 8, 7, 'Highland', yellow, 80.60, 79.57]],
  ['0011340', [-2081.29, 5807.91, 8, 7, 'Highland', gray, 82.12, 81.07]],
  ['0012958', [-2050.22, 5806.79, 8, 6, 'Highland', yellow, 84.26, 83.19]],
  ['0007141', [-2037.90, 5805.96, 20, 5, 'Highland', gray, 86.18, 85.39, 87.27, 88.46]],
])

function masonry(w: Wall, top: number, paint: number, near: boolean) {
  w.ledge(edge, w.len / 2, top - 0.05, w.len + 0.035, 0.1, 0.13, 0.01)
  if (!near) return
  for (let y = top - 0.22; y > top - 7.7; y -= 0.207)
    w.face('flat', paint, 0, y, w.len, 0.01, 0.007, undefined, 0.70)
}

function windows(w: Wall, top: number, u: number, narrow: boolean, near: boolean, upperOnly = false) {
  const width = narrow ? 0.94 : 1.57
  const left = u - width / 2
  for (const y of upperOnly ? [top - 2.76] : [top - 5.50, top - 2.76]) {
    w.face('flat', ivory, left, y, width, 1.52, 0.025)
    w.face('glass', 0xb4c6ce, left + 0.065, y + 0.066, width - 0.13, 1.39, 0.041,
      cell(16 + Math.abs(Math.floor(w.x + u + y)) % 16))
    w.face('flat', ivory, left, y + 0.74, width, 0.045, 0.051)
    if (!narrow) w.face('flat', ivory, u - 0.025, y, 0.05, 1.52, 0.053)
    if (near) w.ledge(edge, u, y - 0.035, width + 0.055, 0.096, 0.15, 0.05)
  }
}

function stoop(w: Wall, u: number, width: number, floor: number, near: boolean,
  access: Access | undefined, fromRight: boolean) {
  const depth = fromRight ? 1.43 : 0.93
  const l = u - width / 2, r = u + width / 2
  const stairs = fromRight ? new Wall(w.b, ...point(w, r, depth), ...point(w, r, 0)) : panel(w, l, r, depth)
  const run = Math.max(0.51, (floor - w.b.at(...point(stairs, stairs.len / 2, 0.85))) * 1.86 + 0.31)
  const bottom = Math.min(...[0, stairs.len].map(x => w.b.at(...point(stairs, x, run)))) - 0.06
  if (bottom >= floor) return
  const rails = floor - bottom < 0.33 ? [] : !fromRight && width > 2 ? [0, width / 2, width] : [0, stairs.len]
  const h = floor - bottom + 0.32
  w.ledge(concrete, u, floor - h / 2, width, h, depth, depth / 2)
  if (access) {
    access.colliders.push(access.walker.box(...w.pt(u, floor - 0.1, depth / 2), width, 0.2, depth, w.yaw))
  }
  portalSteps(stairs, floor, run, near, access, rails, concrete, bottom)
  if (fromRight) {
    railing(w, u, floor, width, depth)
    if (access) access.colliders.push(access.walker.box(...w.pt(u, floor + 0.42, depth), width, 0.86, 0.06, w.yaw))
  }
  if (near && rails.length) {
    for (const x of fromRight ? [l] : rails.map(x => l + x)) {
      w.ledge(iron, x, floor + 0.93, 0.046, 0.05, depth, depth / 2)
      w.b.post(iron, ...w.pt(x, floor, 0.13), 0.93, 0.046)
    }
  }
}

type Face = { w: Wall; id: string; paint: number; top: number; near: boolean; access?: Access }
function entrance(f: Face, u: number, paired: boolean, fromRight = false) {
  const { w, id, top, paint, near, access } = f
  const trim = paint === yellow ? 0x55504c : 0xe6d395
  const dark = id === '0007887' || id === '0007870' || id === '0009316' || id === '0009524'
  const span = paired ? 2.98 : 1.58
  // The upper windows follow a common datum. Keep uphill door sills above
  // the local walk when the five-metre ground grid crosses that datum.
  const floor = Math.max(top - 6.09, w.b.at(...point(w, u, 0)) + 0.075)
  w.face('flat', trim, u - span / 2, floor - 0.11, span, 2.63, 0.029)
  w.ledge(edge, u, floor + 2.53, span + 0.18, 0.095, 0.83, 0.38)
  for (const du of paired ? [-0.65, 0.65] : [0]) {
    const x = u + du
    w.face('flat', 0x39332d, x - 0.50, floor, 1, 2.21, 0.048)
    w.face('flat', dark ? 0x524a43 : 0xb2aba0, x - 0.44, floor + 0.045, 0.88, 2.10, 0.061)
    if (near) {
      w.ledge(ivory, x - 0.34, floor + 1.05, 0.043, 0.15, 0.055, 0.091)
      w.ledge(iron, x, floor + 2.36, 0.29, 0.2, 0.12, 0.088)
      w.face('flat', 0xece2c0, x - 0.093, floor + 2.30, 0.186, 0.12, 0.16)
      if (dark) w.face('flat', 0xa7a39b, x - 0.124, floor + 0.76, 0.248, 0.053, 0.072)
      if (id === '0012958' && u > 14 && du < 0)
        for (let j = -4; j <= 4; j++) w.ledge(iron, x + 0.097 * j, floor + 1.06, 0.022, 2.10, 0.036, 0.092)
    }
  }
  stoop(w, u, span, floor, near, access, fromRight)
}

function pairedRow(f: Face, reverse: boolean) {
  const { w, top, near, id } = f
  const at = (x: number) => reverse ? w.len - x : x
  for (const x of [1.18, 5.58, 9.81, 13.13, 18.98]) {
    const u = at(x)
    windows(w, top, u, x < 2, near)
    if (near) w.b.rod(iron, w.pt(u, top - 0.61, 0.018), w.pt(u, top - 0.61, 0.061), 0.154)
  }
  entrance(f, at(3.56), true)
  entrance(f, at(7.81), false)
  entrance(f, at(16.15), true)
  if (!near) return
  if (id === '0007141' || id === '0007870' || id === '0012958') {
    const dishes = id === '0007141' ? [2.89, 4.21, 7.70] : id === '0007870' ? [15.45, 16.80] : [4.12]
    for (const x of dishes) {
      w.b.post(iron, ...w.pt(x, top - 3.54, 0.45), 0.42, 0.036)
      w.b.rod(0xaaaaa8, w.pt(x, top - 3.21, 0.42), w.pt(x, top - 3.17, 0.49), 0.48)
    }
  }
  for (const x of id === '0007149' ? [1.34, 5.61, 11.77] : id === '0013103' ? [18.84] : [5.54, 11.56])
    shrub(w, at(x), 0.73, id === '0007149' ? 1.34 : 0.76)
}

function patton(f: Face, short: boolean, highland: boolean) {
  const { w, top, near } = f
  const at = (x: number) => highland === short ? w.len - x : x
  if (short) {
    for (const x of [1.4, 5.98, 8.20, 10.59]) windows(w, top, at(x), false, near, x === 8.20)
    entrance(f, at(3.60), true)
    entrance(f, at(13.40), false)
  } else {
    for (const x of [3.04, 5.29, 7.50, 12.10, 15.02, 20.66]) windows(w, top, at(x), x > 20, near, x === 5.29)
    entrance(f, at(1.08), false)
    entrance(f, at(9.79), true)
    entrance(f, at(17.68), true)
  }
  if (!near) return
  const meter = short ? 8.20 : 5.29
  shrub(w, at(meter - 1.43), 0.77, short ? 1.11 : 0.68)
  for (const x of [meter - 0.60, meter + 0.60])
    w.ledge(0x847e74, at(x), top - 5.25, 0.35, 0.42, 0.16, 0.08)
  for (const x of short ? [1.4, 5.98, 10.59] : [3.04, 7.50, 12.1, 20.66])
    w.b.rod(iron, w.pt(at(x), top - 0.61, 0.018), w.pt(at(x), top - 0.61, 0.061), 0.154)
  for (const x of short ? [0.37, 4.77, 9.48, 11.90] : [1.94, 4.16, 8.67, 13.20, 16.96, 21.76])
    w.b.rod(ivory, w.pt(at(x), top - 2.99, 0.028), w.pt(at(x), top - 2.99, 0.16), 0.29)
}

// Visible iron gates span the passage to a corner of the next building.
// Keep the other gaps open where construction obscures the passage.
const gates = new Map<string, [corner: number, next: Point]>([
  ['0007887', [6, [-2146.83, 5745.51]]],
  ['0009524', [3, [-2104.93, 5725.35]]],
  ['0011515', [3, [-2081.90, 5742.06]]],
  ['0007149', [3, [-2036.18, 5775.82]]],
  ['0012958', [2, [-2047.06, 5806.51]]],
  ['0009316', [2, [-2102.64, 5793.99]]],
  ['0007870', [2, [-2130.39, 5787.73]]],
])

function passageGate(w: Wall, access?: Access) {
  const u = w.len / 2
  const floor = w.b.at(...point(w, u, -0.39))
  for (const y of [0.12, 1.86, 2.02]) w.ledge(iron, u, floor + y, w.len, 0.05, 0.045, -0.39)
  for (let i = 0; i <= 18; i++) w.ledge(iron, w.len * i / 18, floor + 0.95, 0.031, 2.37, 0.031, -0.39)
  if (access) access.colliders.push(access.walker.box(...w.pt(u, floor + 0.95, -0.39), w.len, 2.37, 0.05, w.yaw))
}

function east(f: Face, long: boolean, reverse: boolean, side: boolean) {
  const { w, top, near } = f
  const at = (x: number) => reverse ? w.len - x : x
  if (long) {
    for (const x of [1.52, 5.82, 9.00, 13.19]) windows(w, top, at(x), false, near)
    entrance(f, at(3.63), true)
    entrance(f, at(11.12), false)
  } else {
    windows(w, top, at(1.39), false, near)
    windows(w, top, at(6.59), true, near)
    entrance(f, w.len / 2, true, side)
  }
}

export function southernMore(b: Batch, lot: Building, near: boolean, access?: Access) {
  const row = rows.get(lot.id)
  if (!row || lot.p.length !== row[2] || lot.p[0][0] !== row[0] || lot.p[0][1] !== row[1]) return
  const [, , n, first, street, paint, top, court, middle, end] = row
  const appleton = street === 'Appleton'
  const p = [...lot.p.slice(first), ...lot.p.slice(0, first)]
  const gate = gates.get(lot.id)
  if (near && gate) passageGate(new Wall(b, ...p[gate[0]], ...gate[1]), access)
  const parts: Part[] = []
  const heights = Array<number>(n).fill(top)
  const build = (ring: Point[], high: number, start: number, stop: number) => {
    shell(b, parts, ring, lot.base - 1.2, high, paint, 0x8c8b88)
    heights.fill(high, start, stop)
  }

  // Slice each L at the notch. Retain the entire survey outline so
  // neither a roof nor a collision wall bridges an open courtyard.
  if (middle && end) {
    if (appleton) {
      build([p[0], p[1], p[2], p[6], p[7], p[19]], top, 0, 2)
      build(p.slice(2, 7), court, 2, 6)
      build([p[7], p[8], p[9], p[18], p[19]], middle, 7, 19)
      build(p.slice(9, 19), end, 9, 18)
    } else {
      build([p[0], p[1], p[2], p[14], p[15], p[19]], top, 0, 2)
      build(p.slice(15), court, 15, 19)
      build([p[2], p[3], p[12], p[13], p[14]], middle, 2, 14)
      build(p.slice(3, 13), end, 3, 12)
    }
  } else if (appleton) {
    if (n === 12) build(p, top, 0, n)
    else {
      build([p[0], p[1], p[2], p[6], p[7]], top, 0, 2)
      build(p.slice(2, 7), court, 2, 6)
    }
  } else {
    build([p[0], p[1], p[2], p[3], p[n - 1]], top, 0, 3)
    if (n === 12) {
      build([p[3], p[4], p[5], p[9], p[10], p[11]], court, 3, 11)
      build(p.slice(5, 10), 76.96, 5, 9)
    } else build(p.slice(3), court, 3, 7)
  }
  for (let i = 0; i < n; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % n])
    const f: Face = { w, top: heights[i], paint, id: lot.id, near, access: near ? access : undefined }
    const streetWall = i === 0 || (n === 12 && (appleton ? i === 3 || i === 5 : i === 7 || i === 9))
      || (n === 20 && (appleton ? i === 13 || i === 16 || i === 18 : i === 2 || i === 4))
    masonry(w, f.top, paint, near && streetWall)
    if (i === 0) pairedRow(f, appleton)
    else if (streetWall && n === 12) patton(f, w.len < 17, !appleton)
    else if (streetWall && n === 20) east(f, w.len > 10, appleton && i !== 13, !appleton && i === 4)
    else if (w.len > 3.42 && (near || w.len > 7)) {
      const count = Math.max(1, Math.floor(w.len / 3.7))
      for (let j = 0; j < count; j++) windows(w, f.top, w.len * (j + 0.5) / count, w.len < 5, false)
    }
  }
  return recordProfile(lot, parts)
}
