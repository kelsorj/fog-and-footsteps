import type { Point, Wall } from './geometry'

// Viewed from the street. The two corner houses at Ocean face Ocean.
// Signed distances south of Ocean put each driveway on the correct side
// of Clearfield even when its building belongs to an adjacent terrain tile.
type Front = {
  edge: number
  width: number
  drive: number
  paint: number
  door: number
  glass?: boolean
  balcony?: 'left' | 'right'
  single?: boolean
  rightGarage?: boolean
  vertical?: boolean
  rise?: number
  basement?: boolean
  peak?: 'left' | 'right'
  cap?: number
  split?: [edge: number, width: number]
  gables?: boolean
  hip?: boolean
  grass?: boolean
  siding?: boolean
  timber?: boolean
  photo?: boolean
}
const ivory = 0xf6f1e3,
  coal = 0x34343b,
  brick = 0x904f40
const fronts = new Map<string, Front>([
  [
    '0064473',
    { edge: 6, width: 8.1, drive: -26.6, paint: 0x526476, door: 0x938682, grass: true, photo: true },
  ],
  [
    '0056753',
    {
      edge: 4,
      width: 8.4,
      drive: -36.6,
      paint: 0x9f9184,
      door: 0x887766,
      balcony: 'left',
      hip: true,
      siding: true,
    },
  ],
  [
    '0051171',
    { edge: 6, width: 3.6, drive: -46.7, paint: 0x39363b, door: 0x302e33, split: [0, 5.8], grass: true },
  ],
  ['0036231', { edge: 4, width: 8.6, drive: -56.7, paint: 0xe7b883, door: 0xf0dfcc }],
  [
    '0051446',
    { edge: 3, width: 8.8, drive: -68.7, paint: 0xd7c2a1, door: 0x777168, single: true, hip: true },
  ],
  [
    '0041830',
    {
      edge: 4,
      width: 8.3,
      drive: -79,
      paint: 0x89afcb,
      door: 0x476175,
      single: true,
      gables: true,
      siding: true,
      glass: true,
    },
  ],
  [
    '0067270',
    {
      edge: 6,
      width: 8.2,
      drive: -86.9,
      paint: 0xbab6af,
      door: ivory,
      hip: true,
      grass: true,
      balcony: 'left',
    },
  ],
  [
    '0059126',
    {
      edge: 6,
      width: 7.8,
      drive: -96.9,
      paint: 0xefdbcc,
      door: brick,
      glass: true,
      balcony: 'left',
      hip: true,
    },
  ],
  ['0092259', { edge: 2, width: 8.4, drive: -107, paint: 0x97928c, door: ivory, siding: true, grass: true }],
  ['0084815', { edge: 2, width: 8.7, drive: -117.1, paint: 0xe3d4bb, door: ivory }],
  [
    '0041801',
    {
      edge: 6,
      width: 3.6,
      drive: -129.5,
      paint: 0xf4e7d7,
      door: 0x744132,
      split: [8, 4.3],
      single: true,
      glass: true,
      timber: true,
      gables: true,
    },
  ],
  [
    '0053691',
    {
      edge: 6,
      width: 3.5,
      drive: -139.7,
      paint: 0xe8e4dc,
      door: 0xa69f95,
      split: [8, 4.8],
      single: true,
      hip: true,
    },
  ],
  [
    '0049215',
    { edge: 4, width: 3.5, drive: -147.5, paint: 0xeeb65e, door: brick, split: [0, 5.8], glass: true },
  ],
  ['0065632', { edge: 6, width: 8.2, drive: 26.5, paint: 0x646c7e, door: 0xb2b3b8, peak: 'left', hip: true }],
  ['0056644', { edge: 6, width: 8, drive: 36.7, paint: 0xd6c3c1, door: ivory, glass: true, hip: true }],
  ['0069582', { edge: 6, width: 7.9, drive: 46.7, paint: 0x473f49, door: ivory, peak: 'left', glass: true }],
  ['0041434', { edge: 2, width: 8.9, drive: 56.2, paint: 0xcd9c8d, door: 0xb39f99, grass: true }],
  ['0061720', { edge: 2, width: 8.5, drive: 66.8, paint: 0x79b1d5, door: 0x8aa9c0, hip: true, glass: true }],
  [
    '0051777',
    {
      edge: 2,
      width: 5.8,
      drive: 77,
      paint: 0xf5ca73,
      door: ivory,
      split: [4, 3.5],
      glass: true,
      grass: true,
    },
  ],
  ['0086972', { edge: 1, width: 8.3, drive: 86.9, paint: 0x653c37, door: ivory, gables: true, photo: true }],
  ['0089919', { edge: 4, width: 8.2, drive: 96.9, paint: 0x56819f, door: ivory, glass: true, hip: true }],
  ['0056829', { edge: 2, width: 8.6, drive: 107, paint: 0xf3eee7, cap: coal, door: 0xbcaa97, glass: true }],
  [
    '0056317',
    {
      edge: 2,
      width: 8.3,
      drive: 117,
      paint: 0x7c9bc6,
      door: 0xa5c1db,
      cap: 0x874f3f,
      glass: true,
      hip: true,
      balcony: 'right',
      grass: true,
    },
  ],
  ['0021448', { edge: 3, width: 9.4, drive: 0, paint: 0xe1ad70, door: ivory, hip: true }],
  ['0025320', { edge: 1, width: 21, drive: 0, paint: 0xa39f94, door: 0x6a5749 }],
  ['0025572', { edge: 1, width: 20.7, drive: 0, paint: 0xf0e6d5, door: 0xd6c9b7 }],
])

// Panorama Drive climbs to the east. An upper living floor can sit above a
// narrow garage on one side and a short basement window on the other.
// Positions are measured along the road from the eastern intersection.
const hill = new Map<string, Front>([
  ['0070701', { edge: 0, width: 5.1, split: [1, 3.6], drive: -88.9, paint: 0x956e79, door: coal, cap: coal }],
  ['0075884', { edge: 0, width: 8.3, drive: -68.7, paint: 0x9c99a2, door: coal, peak: 'left' }],
  [
    '0076922',
    { edge: 0, width: 8.5, drive: -109, paint: 0x6c5766, door: ivory, balcony: 'right', cap: coal },
  ],
  ['0078317', { edge: 0, width: 8.4, drive: -78.8, paint: 0x8cccbc, door: 0xa8b39d, hip: true }],
  ['0081070', { edge: 0, width: 8.2, drive: -98.9, paint: 0xece4d0, door: 0x685857, hip: true, glass: true }],
  ['0098559', { edge: 1, width: 9, drive: -15.5, paint: 0xe0deed, door: coal, single: true, basement: true }],
  [
    '0105597',
    {
      edge: 3,
      width: 8.5,
      drive: -5,
      paint: 0xe7c5bf,
      door: ivory,
      single: true,
      rightGarage: true,
      vertical: true,
      rise: 2.45,
      basement: true,
      peak: 'right',
      siding: true,
    },
  ],
  [
    '0107699',
    {
      edge: 3,
      width: 3.2,
      split: [5, 5.0],
      drive: 79.2,
      paint: 0xecc595,
      door: 0xdab589,
      single: true,
      basement: true,
      cap: 0x6e8b9d,
    },
  ],
  [
    '0108645',
    {
      edge: 0,
      width: 8.3,
      drive: -46.6,
      paint: 0xb49a93,
      door: 0xa8897d,
      single: true,
      basement: true,
      cap: coal,
    },
  ],
  [
    '0110739',
    {
      edge: 0,
      width: 8.1,
      drive: -56.6,
      paint: 0xf0e4d9,
      door: coal,
      single: true,
      basement: true,
      hip: true,
      cap: brick,
    },
  ],
  [
    '0111735',
    {
      edge: 3,
      width: 3.1,
      split: [5, 5.0],
      drive: 109.3,
      paint: 0xc7cbcc,
      door: 0x9c9ea2,
      single: true,
      basement: true,
    },
  ],
  [
    '0115374',
    {
      edge: 0,
      width: 4.8,
      split: [2, 3.5],
      drive: -34.4,
      paint: 0xddbaa6,
      door: 0xb7957b,
      single: true,
      basement: true,
      peak: 'left',
    },
  ],
  [
    '0116569',
    {
      edge: 2,
      width: 3.2,
      split: [4, 5.0],
      drive: 22.2,
      paint: 0xbad7e0,
      door: ivory,
      single: true,
      basement: true,
      cap: 0x748b9c,
    },
  ],
  [
    '0117286',
    {
      edge: 2,
      width: 3.2,
      split: [4, 4.7],
      drive: 119.2,
      paint: 0x9eb6ca,
      door: 0x93adbf,
      single: true,
      basement: true,
      peak: 'right',
    },
  ],
  [
    '0117330',
    {
      edge: 3,
      width: 3.1,
      split: [5, 4.6],
      drive: 29.7,
      paint: 0x869d97,
      door: 0x718984,
      single: true,
      basement: true,
      glass: true,
      cap: coal,
    },
  ],
  [
    '0117434',
    {
      edge: 2,
      width: 3.1,
      split: [4, 4.7],
      drive: 89,
      paint: 0xefcbbb,
      door: ivory,
      single: true,
      basement: true,
      glass: true,
    },
  ],
  [
    '0117847',
    {
      edge: 2,
      width: 3,
      split: [4, 4.9],
      drive: 129.3,
      paint: 0xf5eee1,
      door: ivory,
      single: true,
      basement: true,
      hip: true,
    },
  ],
  [
    '0118258',
    {
      edge: 2,
      width: 3.1,
      split: [4, 4.8],
      drive: 39.9,
      paint: 0xe9949e,
      door: ivory,
      single: true,
      basement: true,
      hip: true,
      cap: 0xaa725c,
    },
  ],
  [
    '0118668',
    {
      edge: 2,
      width: 3.3,
      split: [4, 4.6],
      drive: 58.9,
      paint: 0xbfc7cf,
      door: 0xc8cdd2,
      single: true,
      basement: true,
      peak: 'right',
    },
  ],
  [
    '0121643',
    {
      edge: 2,
      width: 3.2,
      split: [4, 4.8],
      drive: 99.2,
      paint: 0x80746b,
      door: ivory,
      single: true,
      basement: true,
      hip: true,
      siding: true,
    },
  ],
  [
    '0121687',
    {
      edge: 2,
      width: 3.1,
      split: [4, 4.8],
      drive: 69,
      paint: 0x739989,
      door: ivory,
      single: true,
      basement: true,
      siding: true,
      hip: true,
    },
  ],
])

const clearfield: Point[] = [
  [-8205.23, 5435.5],
  [-8220.22, 5579.91],
  [-8222.46, 5611.76],
]
const panorama: Point[] = [
  [-4313.03, 3594.53],
  [-4334.21, 3587.76],
  [-4355.67, 3591.36],
  [-4446.8, 3616.9],
]
function roadAt(path: Point[], distance: number) {
  let remaining = Math.abs(distance)
  for (let i = 1; ; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    const length = Math.hypot(u - x, v - z)
    if (remaining <= length || i === path.length - 1) {
      const dx = (u - x) / length,
        dz = (v - z) / length
      return { x: x + dx * remaining, z: z + dz * remaining, dx, dz }
    }
    remaining -= length
  }
}

// Both 9 m roads cross grid boundaries. Stamp both tiles so the top of
// the curb and the walking collider meet along the same edge.
export function houseCuts(x: number, z: number, cut: (a: Point, b: Point, r: number) => void) {
  const west = x === -8250 && (z === 5250 || z === 5500)
  if (!west && !(x === -4500 && z === 3500)) return
  for (const f of (west ? fronts : hill).values()) {
    if (!f.drive) continue
    const side = Math.sign(f.drive) * 4.5
    const line = roadAt(west ? clearfield : panorama, f.drive)
    const point = (s: number): Point => [
      line.x + s * line.dx - side * line.dz,
      line.z + s * line.dz + side * line.dx,
    ]
    const half = f.single ? 0.68 : 2.6
    cut(point(-half), point(half), 1.15)
  }
  if (west) {
    cut([-8214.8, 5439.1], [-8219.1, 5438.6], 1.3)
    cut([-8185, 5442.1], [-8181, 5442.5], 1.3)
  }
}

function paving(w: Wall, u: number, v: number, depth: number, color: number, lift = 0) {
  const point = (a: number, b: number) => {
    const p = w.pt(a, 0, b)
    p[1] = w.b.at(p[0], p[2]) + 0.046 + lift
    return p
  }
  for (let j = 0; j < depth; j++) {
    const k = Math.min(j + 1, depth)
    w.b.quad('flat', color, point(u, j), point(u, k), point(v, k), point(v, j))
  }
}

function windows(
  w: Wall,
  center: number,
  y: number,
  width: number,
  height: number,
  out: number,
  dark = false,
) {
  const frame = dark ? coal : ivory,
    left = center - width / 2
  w.face('flat', frame, left, y, width, height, out)
  w.face(
    'flat',
    dark ? 0x203041 : 0x435762,
    left + 0.065,
    y + 0.065,
    width - 0.13,
    height - 0.13,
    out + 0.018,
  )
  w.face(
    'flat',
    dark ? 0x334b59 : 0x667987,
    left + 0.065,
    y + height * 0.7,
    width - 0.13,
    height * 0.3 - 0.065,
    out + 0.022,
  )
  for (const offset of [0.23, 0.77]) w.face('flat', frame, left + width * offset, y, 0.05, height, out + 0.03)
  w.ledge(frame, center, y - 0.04, width + 0.18, 0.1, 0.17, out + 0.04)
}

function garage(w: Wall, f: Front, mid: number, width: number, h: number) {
  const [x, , z] = w.pt(mid, 0)
  const y = w.b.at(x, z),
    height = Math.min(h - y - 0.24, 2.4)
  w.face('flat', 0x332f30, mid - width / 2 - 0.08, y - 0.12, width + 0.16, height + 0.2, 0.037)
  w.face('flat', f.door, mid - width / 2, y - 0.09, width, height + 0.09, 0.053)
  const count = f.glass ? 3 : 4
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < count; col++) {
      const pane = f.glass || row === 3
      w.face(
        'flat',
        pane ? (row === 3 ? 0x303639 : 0x57646a) : 0x635951,
        mid - width / 2 + (width * col) / count + 0.055,
        y + (height * row) / 4 + 0.064,
        width / count - 0.11,
        pane ? height / 4 - 0.13 : 0.025,
        0.068,
      )
    }
  w.ledge(f.paint, mid, y + height + 0.14, width + 0.27, 0.19, 0.19, 0.055)
}

function roofForm(w: Wall, f: Front, left: number, width: number, y: number, right: boolean) {
  const center = left + width / 2
  const deep = f.hip ? 1.38 : 0
  let rise = f.rise ?? (right ? 1.38 : 1.57)
  if (f.timber) rise = 2.2
  else if (f.hip) rise = Math.min(width * 0.3, 1.68)
  else if (f.single && right && f.gables) rise = 0.8
  const rafters = f.timber ? 0x562f25 : ivory
  const a = w.pt(left - 0.12, y, 0.28),
    b = w.pt(left + width + 0.12, y, 0.28)
  const ridge = w.pt(center, y + rise, 0.28 - deep),
    back = w.pt(center, y + rise, -5)
  const color = f.timber ? 0x884934 : (f.cap ?? (f.door === brick ? brick : 0x61584f))
  w.b.triangle('flat', f.hip ? color : f.paint, a, b, ridge)
  w.b.quad('flat', color, a, ridge, back, w.pt(left - 0.12, y, -5))
  w.b.quad('flat', color, b, ridge, back, w.pt(left + width + 0.12, y, -5))
  w.b.triangle('flat', color, w.pt(left - 0.12, y, -5), back, w.pt(left + width + 0.12, y, -5))
  if (!f.hip) {
    for (const end of [a, b]) w.b.rod(rafters, end, ridge, 0.16, 'matte', 'box')
    if (f.timber) {
      w.b.rod(rafters, w.pt(center, y, 0.3), ridge, 0.115, 'matte', 'box')
      for (const sign of [-1, 1])
        w.b.rod(
          rafters,
          w.pt(center + sign * width * 0.3, y + 0.8, 0.32),
          w.pt(center, y, 0.32),
          0.11,
          'matte',
          'box',
        )
    }
  }
}

function oceanCorner(w: Wall, f: Front, y: number, top: number, east: boolean) {
  const garageSide = east ? 0 : w.len - 7
  const center = east ? 8.6 : w.len - 8.6
  const belt = y + (top - y) * 0.47
  for (const side of [1.85, 5.15]) garage(w, f, garageSide + side, 2.89, belt)
  w.face('flat', 0x3d3432, center - 0.86, y, 1.72, belt - y - 0.08, 0.066)
  for (let k = 0; k < 5; k++) w.ledge(0x974e39, center, y + k * 0.145, 1.84, 0.17, 0.31, 1.46 - k * 0.29)
  for (const u of east ? [1.85, 5.15, 11.3, 18] : [3, 9, 16.8]) {
    const width = east ? 2.16 : 3.6
    windows(w, u, top - 2, width, 1.2, 0.17, true)
    if (Math.abs(u - garageSide - 3.5) > 4.7) windows(w, u, belt - 1.7, width, 1.22, 0.17, true)
  }
  w.ledge(east ? coal : brick, w.len / 2, belt, w.len, 0.16, 0.31)
  if (east) {
    for (const u of [9.9, 12.7]) w.ledge(coal, u, belt, 0.17, top - y, 0.24, 0.13)
    w.ledge(f.paint, 18.8, top, 1.25, 2, 0.82, -0.67)
  }
  paving(w, garageSide, garageSide + 7, 3.7, 0xcfbca2)
}

export function houseFront(w: Wall, id: string, edge: number, base: number, top: number, mapped: boolean) {
  const f = fronts.get(id) ?? hill.get(id)
  if ((id === '0025320' && (edge === 2 || edge === 4)) || (id === '0025572' && (edge === 0 || edge === 9))) {
    const east = id === '0025320'
    const finish = east ? 0x948981 : 0xe7dfd3
    w.face('flat', finish, 0, base, w.len, top - base)
    const count = w.len > 5 ? 2 : 1
    for (let k = 0; k < count; k++) {
      const u = ((k + 0.5) * w.len) / count
      windows(w, u, top - 4.93, 2.16, 1.54, 0.12)
      if (east && (edge === 4 || k === 1)) {
        w.ledge(finish, u, top - 2.7, 3.2, 0.6, 0.66)
        for (const y of [top - 2.4, top - 1.37]) w.ledge(ivory, u, y, 3.2, 0.1, 0.12, 0.34)
        for (const off of [-1.51, 0, 1.51]) w.ledge(ivory, u + off, top - 1.9, 0.09, 1.08, 0.12, 0.34)
      } else windows(w, u, top - 2.2, 1.81, 1.56, 0.17)
      const [x, , z] = w.pt(u, 0, 0.99)
      w.ledge(0x435525, u, w.b.at(x, z) + 0.48, 2.4, 1.12, 0.96, 0.99)
    }
    return true
  }
  if (!f || (f.edge !== edge && f.split?.[0] !== edge)) return false
  const split = f.split !== undefined
  const right = f.split?.[0] === edge
  const width = w.len
  const expectedWidth = right && f.split ? f.split[1] : f.width
  if (Math.abs(width - expectedWidth) > 0.18) return false
  const [x, , z] = w.pt(width / 2, 0)
  const floor = w.b.at(x, z),
    belt = floor + 2.68,
    trim = f.timber ? 0x572f24 : ivory
  const facingOcean = !f.drive && width > 18
  // A driveway ends at the back of the public walk, never in the road.
  if (f.drive) {
    const line = roadAt(hill.has(id) ? panorama : clearfield, f.drive)
    const setback = Math.abs((x - line.x) * line.dz - (z - line.z) * line.dx)
    const depth = Math.max(0, setback - 7.5)
    const singleRight = f.single && right !== !!f.rightGarage
    const grass = singleRight || (f.single && !split)
    paving(w, 0, width, depth, grass ? 0x809451 : 0xc4b4a3)
    if (f.single && !split) {
      const u = f.rightGarage ? width * 0.51 : 0.24
      paving(w, u, u + width * 0.46, depth, 0xd2beaa, 0.018)
    }
    if (!f.single && !split && !f.grass)
      paving(w, width / 2 - 0.018, width / 2 + 0.018, depth, 0x95897d, 0.025)
    if (f.grass && !singleRight) {
      const positions = split ? [right ? width - 0.36 : 0.36] : [0.35, width / 2, width - 0.35]
      if (id === '0064473') {
        for (const [a, b] of [
          [0, 1.16],
          [3.7, 4.46],
          [7.42, width],
        ])
          paving(w, a, b, depth, 0x798846, 0.019)
      } else for (const mid of positions) paving(w, mid - 0.31, mid + 0.31, depth, 0x7d924d, 0.019)
    }
  }
  const keep = f.photo && mapped
  if (!keep) w.face('flat', f.paint, 0, base, width, top - base)
  if (facingOcean) {
    oceanCorner(w, f, floor, top, id === '0025320')
    w.ledge(trim, width / 2, top, width + 0.32, 0.17, 0.61)
    return true
  }
  if (!f.drive) {
    for (const pos of [0.26, 0.77]) windows(w, width * pos, floor + 1.68, 3.08, 1.81, 0.15)
    roofForm(w, f, 0, width, top, false)
    for (let k = 0; k < 35; k++) {
      const u = (k * width) / 35
      w.ledge(ivory, u, floor + 0.43, 0.12, 0.92, 0.08, 2.45)
    }
    for (const h of [0.18, 0.65]) w.ledge(ivory, width / 2, floor + h, width, 0.1, 0.08, 2.4)
    return true
  }
  if (f.hip) roofForm(w, f, 0, width, top, right)
  if (keep) {
    if (f.gables) for (const n of [0, 1]) roofForm(w, f, (n * width) / 2, width / 2, top, n > 0)
    if (id === '0064473') {
      w.ledge(f.paint, 0.74 * width, top + 0.14, width * 0.52, 0.29, 0.36)
      w.ledge(0xd4d5d2, 0.74 * width, top + 0.31, width * 0.52 + 0.12, 0.084, 0.46)
      w.ledge(f.paint, width * 0.25, top - 0.12, width * 0.5, 0.26, 0.32, 0.107)
      w.ledge(0xd4d5d2, width * 0.25, top + 0.028, width * 0.51, 0.085, 0.43, 0.102)
    }
    return false // Keep the aligned wall texture on this elevation.
  }
  const count = split ? 1 : 2
  const half = width / count
  for (let i = 0; i < count; i++) {
    const second = split ? right : i === 1
    const singleBay = second !== !!f.rightGarage && f.single
    const center = split
      ? right
        ? Math.min(half / 2, 2.1)
        : Math.max(half / 2, half - 2.1)
      : half * (i + 0.5)
    const ledge = second ? f.balcony === 'right' : f.balcony === 'left'
    const projectingBay = f.drive < 0 ? second : !second
    const outset = ledge ? 0.08 : projectingBay ? 0.33 : 0.14
    const bottom = singleBay && !f.basement ? floor + 1.98 : belt
    if (singleBay && f.basement) windows(w, center, floor + 1.24, 1.68, 0.84, 0.1)
    if (f.basement && !singleBay && f.paint !== coal)
      w.face('flat', 0xe8dcc7, half * i, base, half, belt - base, 0.014)
    if (id === '0111735' && second) {
      const entry = center - 1.44
      w.ledge(ivory, entry, floor + 1.09, 1, 2.24, 0.1, 0.064)
      w.ledge(0x766d6a, entry, floor + 1.05, 0.84, 2.11, 0.08, 0.102)
      w.ledge(0xe1d299, entry + 0.31, floor + 0.94, 0.07, 0.08, 0.11, 0.13)
      paving(w, entry - 0.59, entry + 0.59, 2.65, 0xd2beaa, 0.021)
    }
    if (!singleBay) garage(w, f, center, Math.min(2.98, half - 0.68), belt)
    w.ledge(f.paint, half * (i + 0.5), (bottom + top) / 2, half, top - bottom, outset, 0.5 * outset)
    if (f.siding && f.vertical) {
      for (let u = half * i + 0.09; u < half * (i + 1); u += 0.19)
        w.face('flat', 0xa9867e, u, bottom, 0.018, top - bottom, outset + 0.012)
    } else if (f.siding)
      for (let y = bottom + 0.07; y < top - 0.1; y += 0.2)
        w.face('flat', 0x656463, half * i, y, half, 0.019, outset + 0.013)
    const windowHeight = singleBay ? 1.96 : Math.min(1.67, (top - bottom) * 0.61)
    windows(
      w,
      center,
      bottom + 0.68,
      Math.min(2.9, half * 0.73),
      windowHeight,
      outset + 0.034,
      f.paint === 0x39363b || id === '0056829' || f.timber,
    )
    const eave = top + (second && !f.hip && !f.gables && f.drive < 0 ? 0.21 : 0)
    w.ledge(f.cap ?? trim, half * (i + 0.5), eave, half + 0.11, 0.16, 0.8 + outset, outset * 0.6)
    if (eave > top) w.face('flat', f.paint, i * half, top, half, eave - top, outset)
    if (f.gables || f.peak === (second ? 'right' : 'left'))
      roofForm(w, { ...f, hip: false }, i * half, half, eave, second)
    if (id === '0036231' || id === '0084815') {
      if (second)
        for (let k = 0; k < 3; k++)
          w.ledge(ivory, center, belt + 0.16 * k, half + 0.07, 0.085, 0.18, outset + 0.05)
      for (const sign of [-1, 1])
        w.b.rod(
          ivory,
          w.pt(center + sign * 1.6, floor + 1.74, 0.08),
          w.pt(center + sign * 1.6, belt, outset + 0.09),
          0.095,
        )
    }
    if (id === '0061720') w.ledge(ivory, half * (i + 0.5), belt + 0.27, half, 0.55, 0.12, outset + 0.012)
    if (f.timber && second) {
      w.face('flat', 0xa26a4c, 0, floor - 0.12, half, 0.92, 0.063)
      for (const k of [0.17, 0.5, 0.83]) w.ledge(trim, half * k, floor + 1.29, 0.15, 1.28, 0.17, 0.15)
    }
    if (ledge) {
      w.ledge(trim, center, belt, 3.24, 0.16, 0.9, 0.45)
      for (const u of [-1.54, 0, 1.54]) w.ledge(trim, center + u, belt + 0.47, 0.058, 0.92, 0.06, 0.81)
      for (const h of [0.24, 0.76, 0.94]) w.ledge(trim, center, belt + h, 3.13, 0.046, 0.055, 0.82)
    }
    if (f.timber) {
      for (const u of [0.15, half - 0.15])
        w.ledge(trim, u, (bottom + top) / 2, 0.15, top - bottom, 0.14, outset)
      for (const h of [bottom, top - 0.22]) w.ledge(trim, half / 2, h, half, 0.15, 0.11, outset)
    }
  }
  return true
}

// On these two 25th Avenue walls, car masking stops partway down the
// garages. Continue the jambs to grade under the crop, without stretching
// the photograph. The fractions belong to these specific source frames.
export function entryBelowCrop(w: Wall, key: string, photo: string, base: number, start: number) {
  const brick = key === '0007692-21' && photo === '340171657850009'
  const stone = key === '0017789-0' && photo === '1526743535271228'
  if (!brick && !stone) return false
  const panel = (from: number, to: number, color: number) =>
    w.face('flat', color, w.len * from, base, w.len * (to - from), start - base, 0.044)
  const door = (from: number, to: number, color: number) => {
    panel(from, to, color)
    const [x, , z] = w.pt((w.len * (from + to)) / 2, 0)
    for (let y = w.b.at(x, z) + 0.32; y < start - 0.02; y += 0.38)
      w.face('flat', 0x53483d, w.len * from, y, w.len * (to - from), 0.024, 0.05)
  }
  w.face('flat', brick ? 0x624236 : 0x9c8c78, 0, base, w.len, start - base, 0.026)
  if (brick) {
    door(0.081, 0.257, 0x928a7f)
    panel(0.431, 0.585, 0x181514)
    door(0.642, 0.856, 0x968c7b)
    panel(0.906, 0.96, 0x28211d)
  } else {
    panel(0.16, 0.316, 0x30231f)
    door(0.471, 0.727, 0x7b6656)
    panel(0.799, 0.879, 0x4d3529)
  }
  return true
}
