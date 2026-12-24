// Orizaba rises roughly 48 m between Grafton and Lakeview. Several lots
// span the block, with a fenced back yard on Orizaba and steps on Ashton.
// Keep both sides of the 2016 street survey and the 2023 USGS roof levels.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { type Batch, type Building, type Point, type V, Wall, cell } from './geometry'
import { bay, iron, ivory, panel, point, railing, ridge, shell, shrub, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type House = [x: number, z: number, vertices: number, first: number, eave: number, paint: number]
const row = new Map<string, House>([
  ['0040407', [-5889.71, 7162.6, 10, 3, 117.51, 0xece4d7]],
  ['0152256', [-5898.42, 7190.75, 7, 4, 123.08, 0xa5ac8c]],
  ['0094472', [-5902.85, 7208.86, 10, 6, 125.47, 0x799abb]],
  ['0095907', [-5915.41, 7207.15, 10, 0, 129.31, 0xb7aa99]],
  ['0132742', [-5910.18, 7220.03, 12, 1, 130.26, 0xe2dfd9]],
  ['0125108', [-5904.57, 7239.07, 12, 5, 135.92, 0x8d4e3b]],
  ['0139284', [-5913.21, 7281.3, 6, 4, 145.5, 0xdad2bd]],
  ['0097568', [-5922.92, 7279.75, 4, 0, 148.81, 0x9eb999]],
  ['0100700', [-5914.6, 7293.25, 6, 1, 152.37, 0xd9a798]],
  ['0065935', [-5914.8, 7309.52, 8, 3, 155.41, 0x75808e]],
  ['0016369', [-5916.29, 7319.19, 8, 1, 161.71, 0xd3cbbb]],
])
const stone = 0xb8afa1,
  dark = 0x4a413c,
  wood = 0x855540

function light(w: Wall, u: number, y: number, width: number, height: number, n = 2, trim = ivory, rail = 0, out = 0) {
  const l = u - width / 2
  w.face('flat', trim, l, y, width, height, out + 0.031)
  w.face(
    'glass',
    0xa6bfce,
    l + 0.074,
    y + 0.075,
    width - 0.148,
    height - 0.15,
    out + 0.046,
    cell(16 + (Math.abs(Math.floor(w.x + u + y)) % 16)),
  )
  for (let j = 1; j < n; j++) w.face('flat', trim, l + (width * j) / n - 0.026, y, 0.052, height, out + 0.06)
  if (rail) w.face('flat', trim, l, y + rail, width, 0.054, out + 0.063)
  w.ledge(trim, u, y, width + 0.05, 0.067, 0.115, out + 0.065)
}

function boards(w: Wall, base: number, top: number, vertical = false, paint = 0x47362c) {
  if (vertical) for (let x = 0.19; x < w.len; x += 0.19) w.face('flat', paint, x, base, 0.013, top - base, 0.016)
  else for (let y = top - 0.18; y > base; y -= 0.18) w.face('flat', paint, 0, y, w.len, 0.014, 0.016)
}

function cap(w: Wall, top: number, width = 0.35, paint = ivory) {
  w.ledge(paint, w.len / 2, top - 0.057, w.len + 0.14, 0.126, width, width / 2 - 0.047)
}

function grille(w: Wall, u: number, y: number, width: number, height: number, paint: number) {
  const n = Math.ceil(width / 0.12)
  for (let k = 0; k <= n; k++) w.ledge(paint, u + width * (k / n - 0.5), y + height / 2, 0.024, height, 0.03, 0.15)
  for (const t of [0.04, 0.38, 0.86, 0.99]) w.ledge(paint, u, y + height * t, width + 0.05, 0.042, 0.055, 0.15)
}

function fence(
  w: Wall,
  a: number,
  b: number,
  out: number,
  height: number,
  paint: number,
  parts: Part[],
  near: boolean,
  lattice = false,
) {
  const n = Math.max(1, Math.ceil((b - a) / 2.15))
  for (let k = 0; k < n; k++) {
    const width = (b - a) / n,
      u = a + width * (k + 0.5)
    const floor = w.b.at(...point(w, u, out))
    const top = floor + height
    const slat = top - (lattice ? 0.36 : 0)
    w.ledge(paint, u, (floor + slat - 0.6) / 2, width, slat - floor + 0.6, 0.077, out)
    w.ledge(dark, u, top, width, 0.079, 0.104, out)
    w.ledge(dark, u - width / 2, top - (height + 0.57) / 2, 0.088, height + 0.57, 0.11, out)
    if (near)
      for (let j = 0.14; j < width; j += 0.14)
        w.ledge(dark, u - width / 2 + j, (floor + slat - 0.56) / 2, 0.011, slat - floor + 0.56, 0.013, out + 0.045)
    if (lattice) {
      w.ledge(dark, u, slat, width, 0.075, 0.1, out)
      for (let j = 0.085; j < width - 0.26; j += 0.24)
        for (const d of [-1, 1]) {
          const x = u - width / 2 + j + 0.115
          w.b.rod(wood, w.pt(x - 0.115 * d, slat, out), w.pt(x + 0.115 * d, top, out), 0.041)
        }
    }
    parts.push(volume(w, u, out, width, 0.077, floor - 0.6, top))
  }
}

// Match the walking surface to a level sill at one end and the sloping
// pavement at the other. Some single drives span over a metre of crossfall.
function drive(w: Wall, u: number, width: number, floor: number, run: number, access?: Access) {
  const pts: V[] = [],
    indices: number[] = []
  const nx = 4,
    nz = Math.max(4, Math.ceil(run))
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = u + width * (i / nx - 0.5),
        d = (run * j) / nz
      const y = floor + ((w.b.at(...point(w, x, run)) - floor) * d) / run
      pts.push(w.pt(x, Math.max(y, w.b.at(...point(w, x, d))) + 0.024, d))
      if (i && j) {
        const hi = pts.length - 1,
          lo = hi - nx - 2
        indices.push(lo, hi - 1, hi, lo, hi, lo + 1)
      }
    }
  for (let i = 0; i < indices.length; i += 3)
    w.b.triangle('flat', stone, pts[indices[i]], pts[indices[i + 1]], pts[indices[i + 2]])
  for (const edge of [0, nx])
    for (let j = 0; j < nz; j++) {
      const a = pts[edge + j * (nx + 1)],
        b = pts[edge + (j + 1) * (nx + 1)]
      const low = (p: V): V => [p[0], p[1] - 2, p[2]]
      w.b.quad('flat', 0x897e70, a, b, low(b), low(a))
    }
  if (access) {
    const mesh = new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(pts.flat(), 3))
      .setIndex(indices)
    access.colliders.push(access.walker.ground(new Mesh(mesh, [])))
    mesh.dispose()
  }
}

function garage(
  w: Wall,
  u: number,
  width: number,
  floor: number,
  paint: number,
  columns: number,
  glazed: boolean,
  access?: Access,
  run = 3.4,
) {
  const l = u - width / 2
  w.face('flat', dark, l - 0.1, floor - 0.17, width + 0.2, 2.51, 0.062)
  w.face('flat', paint, l, floor - 0.09, width, 2.32, 0.078)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < columns; i++) {
      const x = l + (i * width) / columns + 0.044
      const y = floor + j * 0.54 + 0.054
      const glass = glazed && j === 3
      w.face(
        'flat',
        glass ? 0x374150 : paint,
        x,
        y,
        width / columns - 0.088,
        glass ? 0.285 : 0.447,
        0.094,
        undefined,
        glass ? 1 : 0.66,
      )
      if (glass)
        for (const offset of [0.25, 0.5, 0.75])
          w.face('flat', paint, x + offset * (width / columns - 0.088), y, 0.024, 0.285, 0.101)
    }
  for (const x of [l + 0.48, l + width - 0.48]) w.face('flat', 0x756e65, x - 0.15, floor + 0.21, 0.3, 0.13, 0.102)
  drive(w, u, width + 0.096, floor, run, access)
}

function entry(
  w: Wall,
  u: number,
  floor: number,
  paint: number,
  near: boolean,
  access?: Access,
  options: { porch?: boolean; bars?: boolean; ramp?: number; side?: boolean; path?: number } = {},
) {
  const { porch, bars, ramp, side, path } = options
  const width = bars ? 1.68 : 1.58,
    depth = porch ? 1.26 : 0.78
  w.face('flat', dark, u - width / 2, floor - 0.06, width, 2.46, 0.054)
  w.face('flat', paint, u - 0.52, floor + 0.02, 1.04, 2.23, 0.077)
  light(w, u, floor + 1.03, 0.7, 1.08, 1, paint, 0, 0.054)
  if (bars) grille(w, u, floor, width, 2.41, iron)
  if (ramp) return drive(w, u, width, floor, ramp, access)
  if (side) {
    // The yard fence leaves too little depth for a straight stair.
    // Turn the flight uphill and approach it beside the garage.
    w.ledge(stone, u, floor - 0.8, width, 1.6, 1.58, 0.79)
    railing(w, u, floor, width, 1.58)
    if (access)
      access.colliders.push(
        access.walker.box(...w.pt(u, floor - 0.1, 0.79), width, 0.2, 1.58, w.yaw),
        access.walker.box(...w.pt(u, floor + 0.44, 1.58), width, 0.88, 0.055, w.yaw),
      )
    const x = u + width / 2
    const stairs = new Wall(w.b, ...point(w, x, 1.58), ...point(w, x, 0))
    return portalSteps(stairs, floor, 1.1, near, access, undefined, stone)
  }
  if (porch) {
    const face = panel(w, u - 1.35, u + 1.35, depth + 0.12)
    ridge(face, 0, face.len, floor + 2.4, floor + 2.91, depth + 0.16, 0x665e54, ivory, false, 0.075)
    for (const x of [0.93, 1.77]) face.face('flat', dark, x - 0.19, floor + 2.447, 0.38, 0.127, 0.014)
    for (const x of [u - 1.04, u + 1.04]) w.b.post(ivory, ...w.pt(x, floor, depth), 2.46, 0.118)
    w.ledge(ivory, u, floor + 2.38, 2.78, 0.12, depth + 0.23, (depth + 0.16) / 2)
  }
  const h = floor - w.b.at(...point(w, u, depth))
  if (h < 0.16) return
  const run = Math.max(0.58, Math.min(3.6, h * 1.8 + 0.32))
  const stairs = panel(w, u - width / 2, u + width / 2, depth)
  w.ledge(stone, u, floor - (h + 0.47) / 2, width, h + 0.47, depth, depth / 2)
  if (access) access.colliders.push(access.walker.box(...w.pt(u, floor - 0.1, depth / 2), width, 0.2, depth, w.yaw))
  portalSteps(stairs, floor, run, near, access, porch || h < 0.36 ? [] : undefined, stone)
  if (path) {
    const apron = panel(w, u - width / 2, u + width / 2, depth + run)
    drive(apron, width / 2, width, w.b.at(...point(apron, width / 2, 0)), path - depth - run, access)
  }
  if (porch) {
    for (const x of [u - width / 2, u + width / 2]) {
      const low = w.b.at(...point(w, x, depth + run))
      w.b.rod(ivory, w.pt(x, floor + 0.95, depth), w.pt(x, low + 0.95, depth + run), 0.076)
      for (let k = 0; k <= 8; k++)
        w.b.post(ivory, ...w.pt(x, floor + ((low - floor) * k) / 8, depth + (k * run) / 8), 0.97, 0.051)
    }
  }
}

export function southernRow(b: Batch, lot: Building, near: boolean, route?: Access) {
  const site = row.get(lot.id)
  if (!site || lot.p.length !== site[2] || lot.p[0][0] !== site[0] || lot.p[0][1] !== site[1]) return
  const [, , , first, top, paint] = site
  const p = [...lot.p.slice(first), ...lot.p.slice(0, first)]
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const w = wall(0),
    length = w.len,
    base = lot.base - 1.35
  const parts: Part[] = [],
    profiles: Part[] = []
  const access = near ? route : undefined
  const build = (ring: Point[], height = top, color = paint) => shell(b, parts, ring, base, height, color)
  function peak(face: Wall, left: number, right: number, y: number, high: number, depth: number, across = false) {
    ridge(face, left, right, y, high, depth, 0x6b655f, paint, across)
    // Sample the pitch for the overhead camera without adding vertical
    // collision surfaces through the occupied rooms.
    for (let k = 0; k < 7; k++) {
      const s = (7 - k) / 7
      profiles.push(
        volume(
          face,
          (left + right) / 2,
          -depth / 2,
          (right - left) * (across ? 1 : s),
          depth * (across ? s : 1),
          y,
          y + ((high - y) * (k + 1)) / 7,
        ),
      )
    }
  }
  const clad = (f: Wall, y: number, h: number, vertical = false) => {
    if (near) boards(f, y, h, vertical)
  }
  const over = (face: Wall, l: number, r: number, d: number, y: number, h: number, color: number) =>
    bay(
      face,
      [
        [l, -0.025],
        [l, d],
        [r, d],
        [r, -0.025],
      ],
      y,
      h,
      color,
      parts,
    )[1]

  if (lot.id === '0040407') {
    // The broad entrance faces Grafton, around the corner from the
    // barred side window. The two upstairs volumes step at the gate.
    build(p)
    const red = 0x853c42,
      cream = 0xcabc9f,
      left = wall(7),
      right = wall(9)
    w.face('flat', red, 0, 114.24, length, top - 114.24, 0.011)
    clad(w, 114.24, top)
    for (const x of [2.11, 5.82, 9.23]) light(w, x, 115.31, x === 5.82 ? 0.86 : 1.95, 1.12, 2, 0xd9d0c7)
    light(w, 1.25, 112.49, 1.43, 1.4)
    grille(w, 1.25, 112.48, 1.43, 1.4, iron)
    const front = over(right, 0, right.len, 0.45, 114.22, top, red)
    clad(front, 114.22, top)
    for (const x of [1.93, 6.23]) light(front, x, 115.15, 2.95, 1.49, 3)
    left.face('flat', cream, 0, 114.14, left.len, 3.08, 0.012)
    cap(left, 117.28)
    left.ledge(ivory, 0.15, 115.78, 0.3, 3.12, 0.33, 0.13)
    left.ledge(ivory, left.len / 2, 114.23, left.len, 0.27, 0.36, 0.12)
    light(left, 2.63, 114.69, 3.35, 1.9, 3)
    light(left, 5.97, 115.15, 1.16, 1.32, 4, dark, 0.64)
    for (const y of [115.47, 116.1]) left.face('flat', dark, 5.39, y, 1.16, 0.043, 0.068)
    for (const face of [left, right]) {
      face.face('flat', 0xb4927c, 0, base, face.len, 112.53 - base, 0.021)
      if (near) for (let y = 111.47; y < 112.55; y += 0.124) face.face('flat', 0x73584b, 0, y, face.len, 0.014, 0.032)
    }
    light(left, 2.14, 112.47, 1.56, 1.12, 4)
    grille(left, 2.14, 112.49, 1.56, 1.1, dark)
    entry(left, 5.96, 111.84, dark, near, access, { bars: true })
    garage(right, 4.08, 4.92, 111.71, ivory, 4, true, access, 1.32)
    for (const x of [0.31, 0.68, 1.05]) right.ledge(iron, x, 112.91, 0.22, 0.14, 0.075, 0.1)
    if (near) for (const x of [0.66, 3.9]) shrub(left, x, 0.91, 1.08)
  } else if (lot.id === '0152256') {
    build(p)
    peak(w, 0, length, top, 123.91, 9.78, true)
    clad(w, base, top)
    for (const x of [0.94, 2.67, 4.59]) light(w, x, 120.53, 0.94, 1.91, 1, ivory, 0.95)
    fence(w, -0.26, 8.79, 3.56, 2.2, 0x795944, parts, near, true)
    const porch = wall(2),
      driveway = wall(5)
    clad(porch, base, top)
    clad(driveway, base, top)
    entry(porch, 1.72, 120.22, ivory, near, access, { porch: true, path: 10 })
    light(porch, 3.19, 120.83, 1.01, 1.53, 1, ivory, 0.74)
    for (const x of [1.01, 2.43]) light(porch, x, 120.61, 0.3, 1.57, 1, ivory, 0.71, 0.08)
    for (const x of [0.94, 2.67]) light(w, x, 117.68, 0.87, 1.21, 1, ivory, 0.62)
    clad(wall(6), base, top)
    for (const x of [2.4, 5.31]) light(wall(6), x, 120.94, 1.02, 1.32, 1, ivory, 0.71)
    garage(driveway, 1.45, 2.78, 117.99, ivory, 3, true, access, 10.96)
    light(driveway, 1.43, 120.56, 2.45, 1.86, 1)
    for (const x of [0.78, 2.08]) driveway.face('flat', ivory, x - 0.053, 120.56, 0.106, 1.86, 0.065)
    for (const x of [0.21, 2.08])
      for (const y of [121.05, 121.84]) driveway.face('flat', ivory, x, y, 0.56, 0.071, 0.063)
    light(wall(4), 0.84, 120.57, 1.42, 1.74, 1, ivory, 0.62)
    clad(wall(4), base, top)
    fence(porch, -0.72, 0.33, 5.32, 1.29, wood, parts, near)
    if (near) shrub(porch, 0.33, 0.65, 0.93)
  } else if (lot.id === '0094472') {
    build(p)
    peak(w, 0, 12.13, top, 126.05, 11.74, true)
    const yard = wall(2),
      porch = wall(6),
      driveway = wall(8)
    clad(w, base, top)
    clad(yard, base, top)
    for (const x of [1.19, 3.92]) light(w, x, 123.34, 1.92, 1.09)
    for (const x of [1.65, 4.37]) light(yard, x, 122.89, 1.89, 1.44)
    fence(w, -0.07, 11.31, 1.9, 2.12, 0x765445, parts, near, true)
    for (const f of [wall(4), porch, driveway]) clad(f, base, top)
    entry(porch, 0.91, 122.56, ivory, near, access, { porch: true, path: 10 })
    light(porch, 2.61, 123.21, 1.74, 1.49)
    light(wall(4), 1.4, 123.05, 1.63, 1.4)
    garage(driveway, 3.47, 3.46, 120.65, 0x98b5d9, 3, false, access, 10.92)
    for (let j = 0; j <= 4; j++) driveway.ledge(ivory, 3.47, 120.68 + j * 0.54, 3.46, 0.077, 0.044, 0.11)
    for (let j = 0; j <= 3; j++) driveway.ledge(ivory, 1.74 + j * 1.15, 121.76, 0.073, 2.22, 0.044, 0.11)
    fence(wall(4), 0, 2.48, 5.29, 1.68, wood, parts, near)
    clad(wall(9), base, top)
    for (const x of [1.26, 3.04, 4.82]) light(wall(9), x, 123.64, 1.02, 1.1, 1, ivory, 0.61)
    light(driveway, 3.48, 123.41, 2.17, 1.53)
    driveway.ledge(ivory, 3.46, 122.97, 4.22, 0.15, 0.2, 0.076)
    if (near) shrub(driveway, 1.01, 0.63, 0.94)
  } else if (lot.id === '0095907') {
    // The first four metres are a deck over two open parking bays. The
    // posts, overhead slab and recessed back wall are separate colliders.
    const back = panel(w, 0, length, -4.11)
    build([point(w, 0, -4.11), point(w, length, -4.11), p[2], p[5], p[6], p[7], p[8], p[9]])
    build(p.slice(2, 6), 127.41)
    peak(back, 0, length, top, 131.67, 9.66)
    const deck = volume(w, length / 2, -2.59, length, 3.04, 124.94, 125.15)
    shell(b, parts, deck.p, deck.base, deck.top, 0x6e4a36)
    back.face('flat', 0x4f433b, 0, base, length, 124.94 - base, 0.022)
    const edge = panel(w, 0, length, -1.08)
    for (const x of [0.1, length / 2, length - 0.1]) {
      const foot = b.at(...point(edge, x, 0)) - 0.44
      edge.ledge(wood, x, (foot + 126.3) / 2, 0.15, 126.3 - foot, 0.15, -0.075)
      parts.push(volume(edge, x, -0.075, 0.15, 0.15, foot, 126.3))
    }
    for (let i = 0; i < 6; i++) edge.ledge(0x704d3d, length / 2, 125.23 + i * 0.194, length, 0.112, 0.084, 0.046)
    for (const x of [1.49, 4.96]) edge.ledge(wood, x, 125.7, 0.095, 1.15, 0.095, 0.09)
    for (const x of [0, length]) {
      const side = new Wall(b, ...point(edge, x, 0), ...point(back, x, 0))
      grille(side, side.len / 2, 122.07, side.len, 2.85, dark)
      parts.push(volume(side, side.len / 2, 0.15, side.len, 0.06, base, 124.94))
      for (let i = 0; i < 6; i++) side.ledge(wood, side.len / 2, 125.23 + i * 0.194, side.len, 0.112, 0.08, 0.014)
    }
    clad(back, 125.18, top)
    for (const x of [2.14, 4.92]) light(back, x, 128.46, 1.05, 1.45, 1, ivory, 0, 0.24)
    const sunroom = over(back, 0.14, 4.13, 1.33, 125.15, 127.99, 0xb1b5b2)
    for (const x of [1.01, 2.99]) light(sunroom, x, 125.98, 1.63, 1.52, 1, ivory, 0.88)
    const front = wall(8)
    entry(front, 1.34, 124.13, 0x714933, near, access, { porch: true, path: 10 })
    light(front, 1.57, 127.52, 2.43, 1.87, 2, ivory, 0.84)
    const returnBay = wall(6)
    clad(returnBay, base, top)
    light(returnBay, 1.17, 127.52, 2.13, 1.87, 2, ivory, 0.84)
    light(returnBay, 1.17, 124.39, 1.98, 1.56, 2, ivory, 0.76)
    fence(front, -1.86, 0.16, 6.3, 1.91, wood, parts, near)
    fence(front, 2.31, 3.61, 6.3, 1.91, wood, parts, near)
    light(wall(4), 2.11, 124.87, 1.66, 1.4, 2)
    clad(front, base, top)
    fence(w, 6.89, 11.3, -1.07, 1.9, 0x8e795f, parts, near)
  } else if (lot.id === '0132742') {
    build([p[0], p[1], p[2], ...p.slice(5)])
    build(p.slice(2, 6), 130.72)
    peak(wall(4), 0, 3.31, 130.72, 131.36, 4.75, true)
    peak(w, 0.88, 8.29, top, 132.88, 10.78)
    const trim = 0x584440,
      front = wall(6)
    clad(w, base, top)
    for (const x of [1.53, 4.25, 6.31]) light(w, x, 127.74, 1.14, 1.48, 1, trim, 0.74)
    light(w, 4.63, 130.61, 0.78, 0.88, 1, trim, 0, 0.26)
    fence(w, 0.2, 7.76, 2.09, 1.99, 0xa53a32, parts, near)
    garage(wall(4), 1.64, 2.86, 127.55, ivory, 3, false, access, 10.28)
    entry(wall(8), 0.82, 126.94, trim, near, access, { path: 10 })
    clad(front, base, top)
    light(front, 0.73, 127.43, 1.11, 1.57, 1, trim, 0.8)
    light(front, 3.13, 127.36, 2.65, 1.75, 3, trim, 0.86)
    front.ledge(trim, front.len / 2, 130.09, front.len, 0.136, 0.2, 0.087)
    const crest = w.pt(4.585, 132.88, -10.8)
    for (const x of [0.8, 8.37]) b.rod(trim, crest, w.pt(x, top, -10.8), 0.14)
    light(front, 2.71, 130.56, 1.04, 1.33, 1, trim, 0.63, 0.86)
    // The picket run stops short of the path to the right hand door.
    const rail = panel(front, 0.02, 4.84, 4.39)
    const y = b.at(...point(rail, rail.len / 2, 0))
    for (const h of [0.33, 0.97]) rail.ledge(ivory, rail.len / 2, y + h, rail.len, 0.084, 0.05, 0)
    for (let x = 0; x < rail.len; x += 0.17) rail.ledge(ivory, x, y + 0.31, 0.114, 1.93, 0.06, 0.045)
    parts.push(volume(rail, rail.len / 2, 0, rail.len, 0.06, y - 0.71, y + 1.28))
  } else if (lot.id === '0125108') {
    const corner = point(w, 6.06, 0)
    build([p[0], corner, ...p.slice(3)])
    build([corner, p[1], p[2], p[3]], 136.17)
    peak(w, 0.45, 6.06, top, 137.61, 10.94)
    clad(w, base, top)
    for (const x of [2.1, 3.54]) light(w, x, 133.21, 1.01, 1.41, 1, ivory, 0.7)
    light(w, 7.17, 133.19, 2.38, 1.45, 3, ivory, 0.7)
    for (const x of [3.73, 6.62]) light(w, x, 130.89, 1.01, 1.25, 1)
    for (const x of [0.81, 1.07]) {
      w.ledge(0x743626, x, 132.0, 0.091, 8.5, 0.116, 0.097)
      w.ledge(0x743626, x, 136.42, 0.091, 0.44, 0.116, 0.097)
    }
    // The paired pipes wrap onto the wall above the narrow side drive.
    const alley = wall(11)
    clad(alley, base, top)
    light(alley, 6.89, 130.44, 1.25, 1.48, 1, ivory, 0.72)
    light(alley, 6.45, 134.82, 1.87, 0.82, 2)
    light(alley, 1.17, 130.47, 1.78, 1.46, 1, ivory, 0.74)
    for (const x of [2.35, 3.49]) light(alley, x, 134.98, 0.88, 0.74, 1)
    light(w, 0.42, 130.48, 0.68, 1.49, 1, ivory, 0.72)
    fence(w, -0.25, 10.41, 0.1, 1.91, 0x887669, parts, near)
    entry(wall(6), 1.32, 131.13, dark, near, access)
    light(wall(6), 3.25, 131.87, 1.56, 1.47)
  } else if (lot.id === '0139284') {
    build(p)
    const west = over(w, 0.06, 4.46, 0.87, 142.38, 145.88, paint)
    light(west, 1.96, 143.03, 2.87, 1.81, 3)
    light(w, 7.24, 143.02, 2.38, 1.48, 3)
    light(w, 2.17, 139.86, 1.31, 1.53, 1)
    fence(w, -0.28, 10.17, 5.9, 2.21, 0x8a604a, parts, near, true)
    entry(wall(4), 2.42, 141.53, 0x574943, near, access)
    for (const x of [1.93, 5.89]) light(wall(4), x, 143.16, 2.03, 1.34)
  } else if (lot.id === '0097568') {
    build(p)
    const upstairs = over(w, 0.05, length - 0.05, 0.42, 145.28, top, paint)
    clad(upstairs, 145.28, top, true)
    for (const x of [2.32, 6.32]) light(upstairs, x, 145.97, 2.95, 1.43, 4)
    cap(upstairs, top, 1.06, 0x714736)
    if (near) for (let x = 0.09; x < length; x += 0.61) upstairs.ledge(wood, x, top - 0.15, 0.076, 0.155, 0.92, 0.42)
    garage(w, 2.01, 2.92, 141.65, 0xb5c6a1, 3, false, access, 2.23)
    garage(w, 6.08, 2.95, 142.57, 0xb5c6a1, 3, false, access, 2.23)
    // The grille and hedge follow the uphill edge of the second drive.
    const gate = panel(w, length, length + 2.96, 0.18)
    const grade = b.at(...point(gate, 1.48, 0))
    grille(gate, 1.48, grade - 0.55, 2.96, 2.55, iron)
    parts.push(volume(gate, 1.48, 0.15, 2.96, 0.05, grade - 0.55, grade + 2))
    if (near) for (const x of [9.42, 10.51, 11.6]) shrub(w, x, 1.07, 1.53)
    const side = wall(3)
    for (const x of [2.08, 6.55, 11.82]) light(side, x, 146.13, 2.21, 1.28)
    entry(wall(2), 2.13, 143.46, 0x6e5949, near, access)
    light(wall(2), 5.51, 146.23, 2.37, 1.34)
  } else if (lot.id === '0100700') {
    build(p)
    const pink = 0xc78f82,
      upper = over(w, 0.04, 8.44, 0.89, 149.02, top, paint)
    for (const x of [1.15, 3.19]) light(upper, x, 149.88, 1.7, 1.68)
    upper.ledge(ivory, 2.04, 149.37, 4.12, 0.118, 0.12, 0.086)
    light(w, 9.37, 149.88, 1.69, 1.65)
    light(w, 9.37, 146.92, 1.84, 1.77)
    grille(w, 9.37, 146.92, 1.84, 1.77, iron)
    const texture = (f: Wall, l: number, r: number, y: number, end: number) => {
      f.face('flat', pink, l, y, r - l, end - y, 0.021)
      if (near)
        for (let j = 0; y + j * 0.181 < end; j++) {
          const h = y + j * 0.181
          f.face('flat', 0x8b6157, l, h, r - l, 0.013, 0.043)
          for (let x = l + (j % 2) * 0.29; x < r; x += 0.58) f.face('flat', 0x8b6157, x, h, 0.012, 0.18, 0.043)
        }
    }
    texture(upper, 4.19, 8.27, 149.08, top)
    texture(w, 0.06, 6.16, 144.62, 148.16)
    garage(w, 3.05, 4.78, 145.21, 0xe5dfcc, 4, true, access, 2.43)
    entry(w, 7.22, 146.02, 0x583d38, near, access)
    grille(w, 7.21, 146.02, 1.96, 2.98, 0x693f3b)
    const gate = new Wall(b, ...p[1], -5927.39, 7303.93)
    const grade = b.at(...point(gate, gate.len / 2, 0))
    grille(gate, gate.len / 2, grade - 0.21, gate.len, 2.45, 0x693f3b)
    parts.push(volume(gate, gate.len / 2, 0.15, gate.len, 0.05, grade - 0.21, grade + 2.24))
    cap(upper, top)
    if (near) for (const x of [8.83, 10.47]) shrub(w, x, 1.52, 1.1)
  } else if (lot.id === '0065935') {
    build(p)
    const left = over(w, 0.13, 5.7, 0.69, 150.89, top, paint)
    const right = over(w, 7.96, 11.13, 0.85, 152.18, top, paint)
    clad(left, 150.89, top, true)
    clad(right, 152.18, top, true)
    clad(w, base, top, true)
    for (const x of [0.92, 2.17, 3.42, 4.67]) light(left, x, 152.1, 0.93, 2.44, 1)
    light(right, 1.62, 153.09, 2.12, 1.69, 2, ivory, 0.78)
    const side = wall(7)
    clad(side, base, top, true)
    for (const x of [side.len - 1.71, side.len - 2.96]) light(side, x, 152.23, 0.94, 2.23, 1)
    const reveal = new Wall(b, ...point(w, 7.96, 0), ...point(w, 7.96, 0.85))
    light(reveal, 0.42, 153.11, 0.61, 1.59, 1, ivory, 0.75)
    cap(w, top, 1.44)
    garage(w, 2.96, 5.32, 148.45, ivory, 4, true, access, 1.78)
    entry(w, 6.79, 149.14, 0x4a4b51, near, access, { bars: true, ramp: 1.38 })
    light(w, 8.44, 150.01, 1.14, 1.73, 1, ivory, 0.75)
    grille(w, 8.44, 150.01, 1.14, 1.73, iron)
    // Low concrete walls retain the uphill garden and the downhill lip of the drive.
    const planter = panel(w, 9.41, 11.29, 0.99)
    planter.ledge(stone, planter.len / 2, 149.64, planter.len, 1.68, 0.17, 0)
    parts.push(volume(planter, planter.len / 2, 0, planter.len, 0.17, 148.8, 150.48))
    const cheek = panel(w, 0.02, 0.19, 0.08)
    const low = b.at(...point(cheek, 0.08, 1.68))
    const edge = volume(cheek, 0.08, 0.84, 0.16, 1.68, low - 0.4, 148.54)
    shell(b, parts, edge.p, edge.base, edge.top, stone)
    const path = panel(w, 0.18, 5.74, 0)
    for (const x of [0, path.len]) {
      const y = b.at(...point(path, x, 1.78))
      b.rod(stone, path.pt(x, 148.54, 0), path.pt(x, y + 0.15, 1.78), 0.144)
    }
  } else {
    const mid = point(w, 10.22, 0),
      rear: Point = [p[7][0] + (p[6][0] - p[7][0]) * 0.54, p[7][1] + (p[6][1] - p[7][1]) * 0.54]
    build([p[0], mid, rear, p[7]])
    build([mid, p[1], p[5], p[6], rear], 162.62)
    const shed = panel(w, 18.38, 22.53, 2.48)
    build([p[1], point(shed, 0, 0), point(shed, shed.len, 0), p[4], p[5]], 158.81, 0x655b4d)
    const green = 0x5c6258
    const lower = over(w, 0, 10.22, 0.38, 158.17, 161.71, green)
    const upper = over(w, 10.22, length, 0.79, 159.08, 162.62, green)
    for (const [face, floor] of [
      [lower, 158.17],
      [upper, 159.08],
    ] as const) {
      clad(face, floor, floor + 3.54, true)
      cap(face, floor + 3.54, 0.94)
    }
    light(lower, 1.79, 159.03, 1.41, 1.74, 1)
    light(lower, 5.83, 159.56, 2.77, 1.22, 3)
    light(lower, 9.56, 159.49, 0.65, 1.25, 1)
    light(upper, 1.61, 159.79, 1.93, 1.84, 2)
    light(upper, 6.12, 159.82, 2.65, 1.81, 3)
    railing(upper, 3.97, 159.25, 7.79, 0.53)
    if (near) for (let x = 0.14; x < 7.78; x += 0.15) upper.ledge(0x837967, x, 159.74, 0.112, 1.03, 0.08, 0.58)
    upper.ledge(green, 3.97, 159.23, 7.81, 0.16, 0.63, 0.27)
    for (const x of [1.39, 3.91, 8.54, 11.27]) light(w, x, 155.72, x > 11 ? 1.96 : 1.53, x > 11 ? 0.79 : 1.53)
    entry(w, 6.32, 154.15, ivory, near, access, { side: true })
    garage(w, 15.14, 5.28, 155.89, ivory, 4, true, access, 2.8)
    fence(w, -0.1, 11.45, 2.49, 1.77, 0x94492f, parts, near)
    const shedSide = new Wall(b, ...p[1], ...point(shed, 0, 0))
    clad(shedSide, 155.89, 158.81, true)
    cap(shedSide, 158.81)
    cap(shed, 158.81)
    clad(shed, 155.89, 158.81, true)
    if (near) for (const x of [2.17, 4.51, 8.34]) shrub(w, x, 1.54, 1.9)
  }
  recordProfile(lot, [...parts, ...profiles])
  return parts
}
