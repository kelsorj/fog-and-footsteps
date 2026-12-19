import { Wall, type Batch, type Building, type Point } from './geometry'
import {
  arch,
  bay,
  hip,
  ivory,
  panel,
  point,
  ridge,
  shell,
  slate,
  volume,
  windowPane,
  type Part,
} from './houseDetails'
import { recordProfile } from './surveyLevels'

// Rankin drops nearly seven metres across these eight lots. The 2023 laser
// returns give the level back roofs. The 2016 street views distinguish
// the alternating cantilevers, gates, colors and short front roof pitches.
const houses = [
  { id: '0137221', x: -54.91, top: 21.87, wall: 0xc2c7aa, garage: 0xd5d5c5, right: true, roof: 'gable' },
  { id: '0139658', x: -49.13, top: 20.96, wall: 0xa39bb5, garage: 0xaaa6b0, right: false, roof: 'flat' },
  { id: '0141372', x: -38.65, top: 20.02, wall: 0xca885c, garage: 0xdd9460, right: true, roof: 'hip' },
  { id: '0137406', x: -38.65, top: 19.1, wall: 0xcabc9d, garage: 0xb39989, right: false, roof: 'flat' },
  { id: '0142121', x: -33.6, top: 18.25, wall: 0x97785e, garage: 0xb7a78a, right: true, roof: 'gable' },
  { id: '0136192', x: -27.99, top: 17.2, wall: 0x96918a, garage: 0x27262b, right: false, roof: 'flat' },
  { id: '0140470', x: -22.79, top: 16.38, wall: 0xe9e2d8, garage: 0xdfdcd3, right: true, roof: 'flat' },
]
type House = (typeof houses)[number]

const corner = {
  id: '0068329',
  x: -67.91,
  top: 22.68,
  wall: 0xe6ded3,
  garage: 0xe8e2d7,
  right: false,
  roof: 'flat',
}
const sideDoor = 4,
  frontDoor = 5.84
function onQuesada(lot: Building) {
  return lot.id === corner.id && lot.p.length === 4 && lot.p[0][0] === corner.x
}

function house(lot: Building) {
  if (lot.p.length !== 8 || lot.id < '0136192' || lot.id > '0142121') return
  return houses.find((h) => h.id === lot.id && h.x === lot.p[0][0])
}

function front(h: House) {
  return h.id === '0141372' ? 7 : 0
}

// End each drive at the near curb of the 9 m street. The houses are
// skewed relative to the centerline, so project onto the road normal.
export function rankinDrives(lots: Building[], visit: (at: Point, curb: Point, width: number) => void) {
  function project(lot: Building, edge: number, side: boolean, distance?: number, fraction = 0.25) {
    const [x, z] = lot.p[edge],
      [a, c] = lot.p[(edge + 1) % lot.p.length]
    const f = distance === undefined ? fraction : distance / Math.hypot(a - x, c - z)
    const u = x + (a - x) * f,
      v = z + (c - z) * f
    const [dx, dz] = side ? [-141.98, 143.92] : [60.8, 59.96]
    const len = Math.hypot(dx, dz)
    const nx = dx / len,
      nz = dz / len
    const [cx, cz] = side ? [-59.35, 6108.25] : [0.61, 6047.45]
    const depth = (cx - u) * nx + (cz - v) * nz - 4.5
    visit([u, v], [u + nx * depth, v + nz * depth], 2.92)
  }
  for (const lot of lots) {
    if (onQuesada(lot)) {
      project(lot, 1, true, sideDoor)
      project(lot, 2, false, frontDoor)
      continue
    }
    const h = house(lot)
    if (h) project(lot, front(h), false, undefined, h.right ? 0.25 : 0.75)
  }
}

function overhead(w: Wall, h: House, u: number, head: number, near: boolean) {
  const low = Math.min(w.b.at(...point(w, u - 1.3, 0)), w.b.at(...point(w, u + 1.3, 0))) - 0.14
  const frame =
    h === corner
      ? 0x927d70
      : h.id === '0140470'
        ? 0xc3bcb3
        : h.id === '0137406'
          ? 0x733e34
          : h.id === '0136192'
            ? 0x15161b
            : ivory
  const height = head - low
  w.face('flat', frame, u - 1.39, low, 2.78, height + 0.085, 0.052)
  if (!near) {
    w.face('flat', h.garage, u - 1.29, low, 2.58, height, 0.075)
    return
  }
  if (h === corner) {
    for (let i = 0; i < 5; i++)
      w.face('flat', h.garage, u - 1.31, low + (i * height) / 5, 2.62, height / 5 - 0.035, 0.083)
    w.ledge(0x524847, u + 0.74, head - 0.73, 0.28, 0.19, 0.035, 0.112)
    return
  }
  const step = (height - 0.06) / 5
  const cols = h.id === '0142121' || h.id === '0137406' ? 3 : 2
  const span = 2.62 / cols
  for (let j = 0; j < 5; j++) {
    for (let k = 0; k < cols; k++) {
      const bottom = low + j * step
      const l = u - 1.31 + k * span
      const glazed = j === 3
      w.face('flat', glazed ? slate : h.garage, l + 0.034, bottom + 0.025, span - 0.068, step - 0.05, 0.083)
    }
  }
  w.ledge(frame, u, head + 0.06, 2.82, 0.13, 0.16, 0.08)
}

function gate(w: Wall, h: House, u: number, head: number, near: boolean) {
  const y = w.b.at(...point(w, u, 0.2))
  if (h === corner || h.id === '0140470') {
    w.face('flat', 0x1d2026, u - 0.86, y - 0.18, 1.72, head - y + 0.18, 0.063)
    if (near)
      for (let j = -7; j <= 7; j++)
        w.ledge(0x46434a, u + j * 0.118, (y + head - 0.18) / 2, 0.034, head - y + 0.18, 0.046, 0.11)
    return
  }
  const spring = head - 0.25
  const bars = h.id === '0141372' ? 0xaaa9a2 : 0x49464b
  arch(w, u, y - 0.23, 0.72, spring - y + 0.23, 0.28, 0.063, h.wall, 0x1d2026)
  if (!near) return
  const rise = spring - y
  for (let k = -4; k <= 4; k++) {
    const high = spring + 0.26 * Math.sqrt(1 - (k / 5) ** 2)
    w.ledge(bars, u + k * 0.145, (high + y - 0.15) / 2, 0.028, high - y + 0.15, 0.036, 0.11)
  }
  for (const y0 of [y + 0.17, y + rise * 0.52, spring - 0.06]) w.ledge(bars, u, y0, 1.39, 0.039, 0.046, 0.122)
  for (const side of [-1, 1]) {
    const x = u + side * 0.34
    for (const base of [y + rise * 0.27, y + rise * 0.75]) {
      for (const dx of [-0.23, 0.23])
        for (const dy of [-0.29, 0.29]) {
          w.b.rod(bars, w.pt(x + dx, base, 0.129), w.pt(x, base + dy, 0.129), 0.035)
        }
    }
  }
}

function sash(w: Wall, h: House, u: number, bottom: number, large: boolean, near: boolean) {
  const height = large ? 1.79 : 1.53
  const width = large ? 1.78 : 1.59
  windowPane(w, u, bottom, width, height, 2, 0, h.id === '0137221' ? 0x676a5e : ivory)
  if (!near) return
  if (h.roof === 'flat' && h !== corner) {
    // Shallow metal awning with a folded lip.
    const l = u - width / 2 - 0.14,
      r = u + width / 2 + 0.14,
      y = bottom + height + 0.1
    const color = h.id === '0136192' ? 0x575454 : 0xe0d7c6
    w.b.quad(
      'flat',
      color,
      w.pt(l, y, 0.58),
      w.pt(r, y, 0.58),
      w.pt(r - 0.13, y + 0.26, 0),
      w.pt(l + 0.13, y + 0.26, 0),
    )
    w.ledge(color, u, y - 0.035, r - l, 0.09, 0.115, 0.56)
    for (const f of [-0.28, 0.28])
      w.b.rod(color, w.pt(u + width * f, y + 0.26, 0), w.pt(u + width * f, y, 0.58), 0.04)
  }
}

function courses(w: Wall, h: House, base: number, top: number) {
  const seam = h.id === '0141372' ? 0xa56743 : h.id === '0137406' ? 0x543931 : 0x745842
  const count = Math.floor((top - base) / 0.185)
  for (let i = 1; i < count; i++) {
    const y = base + (i * (top - base)) / count
    w.face('flat', seam, 0, y, w.len, 0.022, 0.012)
    for (let u = (i % 2) * 0.42 + 0.23; u < w.len - 0.1; u += 0.85)
      w.face('flat', seam, u, y, 0.018, (top - base) / count, 0.011)
  }
}

// The low garage opens onto Quesada. Only the projecting rear room
// extends over the garage roof, which is visible from the uphill street.
function quesada(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const [a, c, d, e] = lot.p
  const split = (u: Point, v: Point): Point => [u[0] + 0.41 * (v[0] - u[0]), u[1] + 0.41 * (v[1] - u[1])]
  const left = split(c, d),
    right = split(a, e)
  const base = lot.base - 0.4,
    low = 18.35
  const { wall, top } = corner
  shell(b, parts, [a, c, left, right], base, low, wall, 0x78989b)
  shell(b, parts, [right, left, d, e], base, top, wall, 0xaaa8a4)
  const drive = new Wall(b, ...c, ...left)
  overhead(drive, corner, sideDoor, low - 0.34, near)
  drive.ledge(ivory, drive.len / 2, low, drive.len, 0.14, 0.24, 0.06)
  const back = new Wall(b, ...right, ...left)
  const extension = bay(
    back,
    [
      [0.7, -0.02],
      [0.7, 2.42],
      [back.len - 1.38, 2.42],
      [back.len - 1.38, -0.02],
    ],
    19.42,
    22.3,
    0xd0d0c7,
    parts,
  )
  for (const end of [1, back.len - 1.67])
    back.ledge(0xaabcb4, end, (low + 19.42) / 2, 0.18, 19.42 - low, 0.18, 2.07)
  windowPane(extension[1], extension[1].len / 2, 19.98, 1.8, 1.5, 2)
  if (near)
    for (const w of extension)
      for (let y = 19.6; y < 22.3; y += 0.21) w.face('flat', 0xaaa89e, 0, y, w.len, 0.025, 0.009)
  const side = new Wall(b, ...left, ...d)
  side.face('flat', 0xb39d85, 0, base, side.len, 17.82 - base, 0.012)
  side.ledge(wall, side.len / 2, top + 0.05, side.len, 0.12, 0.18, 0.036)
  const grate = side.len - 1.63
  side.face('flat', 0x29272b, grate - 1, 18.02, 2, 1.16, 0.035)
  if (near) {
    for (let j = -6; j <= 6; j++) side.ledge(0x696163, grate + 0.16 * j, 18.6, 0.024, 1.16, 0.04, 0.06)
    for (let y = 15.84; y < 17.82; y += 0.14) side.face('flat', 0x9b8570, 0, y, side.len, 0.02, 0.018)
    side.ledge(0x646267, side.len * 0.54, 20.46, 0.098, 5.6, 0.125, 0.09)
  }
  for (const [u, width] of [
    [0.82, 1.1],
    [side.len * 0.46, 0.89],
    [side.len - 2.18, 1.28],
  ])
    windowPane(side, u, 20.22, width, 1.45, width > 1 ? 2 : 1)
  const w = new Wall(b, ...d, ...e)
  const upper = bay(
    w,
    [
      [0.035, -0.03],
      [0.035, 0.94],
      [3.98, 0.94],
      [3.98, -0.03],
    ],
    19.47,
    top + 0.06,
    wall,
    parts,
  )[1]
  sash(upper, corner, upper.len / 2, 19.92, true, near)
  sash(w, corner, frontDoor, 20.14, false, near)
  gate(w, corner, 2.1, 19.21, near)
  overhead(w, { ...corner, garage: 0xe2cabe }, frontDoor, 19.14, near)
  return recordProfile(lot, parts)
}

export function rankinRow(b: Batch, lot: Building, near: boolean) {
  if (onQuesada(lot)) return quesada(b, lot, near)
  const h = house(lot)
  if (!h) return
  const edge = front(h)
  const p = lot.p
  const w = new Wall(b, ...p[edge], ...p[(edge + 1) % p.length])
  const parts: Part[] = []
  const base = Math.min(lot.base, ...p.map((v) => b.at(...v))) - 0.4
  const shingle = h.id === '0141372' || h.id === '0142121'
  const brick = h.id === '0137406'
  const top = h.top,
    band = top - 3.15
  const n = w.len
  const entry = n * (h.right ? 0.75 : 0.25)
  const garage = n - entry
  const left = h.right ? n * 0.49 : 0.025
  const right = h.right ? n - 0.025 : n * 0.51
  const depth = brick ? 1.03 : 0.84
  shell(b, parts, p, base, top, h.wall, 0xa9a7a2)
  const palou = h.id === '0140470'
  if (palou) {
    const side = new Wall(b, ...p[1], ...p[2])
    side.ledge(h.wall, side.len / 2, top + 0.25, side.len, 0.52, 0.2, 0.03)
    for (const u of [5.45, 8.95]) windowPane(side, u, band + 0.98, 0.81, 1.38, 1)
    if (near)
      for (const y of [band - 2.17, band - 1.41, band - 0.65, band + 0.22, top - 0.36])
        side.face('flat', 0xcec6bb, 0, y, side.len, 0.026, 0.016)
  }
  if (brick) w.face('flat', 0x855f51, 0, base, n, band - base, 0.005)
  if (near && (brick || shingle)) courses(w, h, band - 3.45, brick ? band : top)
  overhead(w, h, garage, band - 0.32, near)
  gate(w, h, entry, band - 0.39, near)
  // The projecting room is above the pedestrian entrance. Leave the
  // underside clear at walking height, even on the uphill side.
  const upper = bay(
    w,
    [
      [left, -0.03],
      [left, depth],
      [right, depth],
      [right, -0.03],
    ],
    band,
    top + (palou ? 0.56 : 0.035),
    h.wall,
    parts,
  )[1]
  if (near && shingle) courses(upper, h, band, top)
  sash(upper, h, upper.len / 2, band + 0.52, true, near)
  sash(w, h, garage, band + 0.7, false, near)
  const tile = shingle ? 0x786252 : 0x797773
  if (h.roof === 'gable') {
    const high = top + 1.32
    ridge(upper, 0.05, upper.len - 0.05, top + 0.04, high, 3.65, tile, h.wall, false, 0.12)
    parts.push(volume(upper, upper.len / 2, -1.75, upper.len, 3.65, top, high))
    upper.face('flat', 0x252832, upper.len / 2 - 0.18, top + 0.33, 0.36, 0.39, 0.16)
    if (near)
      for (let i = 0; i < 4; i++)
        upper.ledge(tile, upper.len / 2, top + 0.37 + i * 0.09, 0.38, 0.03, 0.06, 0.18)
    const side = panel(w, 0, left, 0)
    ridge(side, 0, side.len, top, top + 0.68, 3.25, tile, h.wall, true)
    parts.push(volume(side, side.len / 2, -1.55, side.len, 3.25, top, top + 0.68))
  } else if (h.roof === 'hip') {
    hip(upper, upper.len, 3.9, top + 0.04, 0.6, tile)
    const side = panel(w, 0, left, 0)
    hip(side, side.len, 3.5, top, 0.49, tile)
    parts.push(volume(upper, upper.len / 2, -1.87, upper.len, 3.9, top, top + 0.64))
    parts.push(volume(side, side.len / 2, -1.66, side.len, 3.5, top, top + 0.49))
  } else {
    upper.ledge(h.wall, upper.len / 2, top + (palou ? 0.59 : 0.085), upper.len + 0.07, 0.15, 0.21, 0.06)
    w.ledge(h.wall, garage, top + 0.14, n * 0.49, 0.29, 0.29, 0.02)
    if (brick)
      for (const y of [top - 0.38, top - 1]) {
        upper.face('flat', 0x925e50, 0, y, upper.len, 0.077, 0.018)
        w.face('flat', 0x925e50, right, y, n - right, 0.077, 0.015)
      }
  }
  if (near) {
    const back = (edge + 4) % p.length
    const rear = new Wall(b, ...p[back], ...p[back + 1])
    for (const bottom of [band - 2.39, band + 0.76]) windowPane(rear, rear.len / 2, bottom, 2.18, 1.46, 3)
  }
  return recordProfile(lot, parts)
}
