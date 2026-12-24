// 1580 Pacific. SF Planning 2018-008259CUA sheets on PDF pages 63–64 for the opening
// order, USGS 2023 roof returns and the finished Polk face in August 2025.
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { type Part, shell, point, panel, palm, bay } from './houseDetails'
import { recordProfile } from './surveyLevels'

const old: Point[] = [
  [-976.64, -533.44],
  [-976.69, -548.73],
  [-1018.3, -548.66],
  [-1018.82, -548.02],
  [-1018.16, -529.02],
  [-983.83, -528.99],
  [-984.06, -533.47],
]
const corner: Point = [-1017.8, -509.71],
  east: Point = [-976.32, -509.71],
  north: Point = [-1017.8, -548.63]
const westFace = 27.7,
  southFace = 13.5
const steel = 0x323236,
  tile = 0xdcd7cf,
  ash = 0x89827e,
  edge = 0x26262b
const podium = 57.66,
  terrace = 69.64,
  roof = 72.9

// Match only the demolished one-storey retail building. The new podium
// runs all the way to Pacific and shares the angled garage property line.
export function polkPacificPlan(lot: Building): Building {
  if (
    lot.id !== '0003838' ||
    lot.p.length !== old.length ||
    !old.every(([x, z], i) => lot.p[i][0] === x && lot.p[i][1] === z)
  )
    return lot
  return { ...lot, p: [corner, east, [-976.69, -548.63], north], base: 47.9, top: roof }
}

function panes(w: Wall, x: number, y: number, width: number, h: number, n: number, near: boolean) {
  const l = x - width / 2
  w.face('flat', edge, l, y, width, h, 0.038)
  w.face(
    'glass',
    0xc6d6de,
    l + 0.065,
    y + 0.065,
    width - 0.13,
    h - 0.13,
    0.059,
    cell(16 + (Math.floor(x * 3 + y) % 12)),
  )
  if (!near) return
  for (let i = 1; i < n; i++) w.face('flat', edge, l + (i * width) / n - 0.03, y, 0.06, h, 0.081)
  if (h > 1.8) w.face('flat', edge, l, y + (h > 3 ? h - 0.82 : 0.6), width, 0.054, 0.083)
}

function apartments(w: Wall, parts: Part[], west: boolean, near: boolean) {
  const end = west ? westFace : southFace
  const l = west ? end : 0,
    r = west ? w.len : end
  w.face('flat', tile, l, podium, r - l, roof - podium, 0.014)
  w.ledge(steel, (r + l) / 2, podium, r - l, 0.09, 0.13, 0.034)
  for (let j = 0; j < 5; j++) {
    const y = podium + 0.37 + j * 3
    for (let i = 0; i < 3; i++) {
      const x = l + 2.23 + i * 3.37
      if ((i + j) % 2) panes(w, x, y, 2.25, 2.32, 2, near)
      else for (const side of [-0.73, 0.73]) panes(w, x + side, y, 0.83, 2.32, 1, near)
    }
    if (!west) panes(w, 12.05, y, 0.78, 2.32, 1, near)
  }
  const bays = west ? [5.41, 13.31, 21.2] : [19.68, 27.25, 34.9]
  for (const u of bays) {
    const bottom = west && u === 21.2 ? 56.3 : podium
    const [a, front, b] = bay(
      w,
      [
        [u - 1.36, -0.02],
        [u - 1.36, 1.01],
        [u + 1.36, 1.01],
        [u + 1.36, -0.02],
      ],
      bottom,
      terrace + 0.12,
      steel,
      parts,
    )
    for (let j = 0; j < 4; j++) {
      const y = podium + 0.35 + 3 * j
      panes(front, 1.36, y, 2.31, 2.35, 2, near)
      if (near) for (const side of [a, b]) panes(side, 0.5, y, 0.71, 2.35, 1, near)
    }
  }
  const windows = west
    ? [1.53, 2.96, 7.96, 9.39, 10.82, 15.83, 17.26, 18.69, 23.65, 25.08, 26.51]
    : [14.6, 16, 17.4, 22.1, 23.5, 24.9, 29.75, 31.15, 32.55, 37.32, 38.72, 40.12]
  for (const x of windows) {
    for (let j = 0; j < 4; j++) panes(w, x, podium + 0.36 + 3 * j, 0.81, 2.29, 1, near)
    if (west && x < 12) panes(w, x, 55.02, 0.81, 2.09, 1, near)
  }
  const top = panel(w, west ? 0 : end, west ? end : w.len, -1.8)
  for (let i = 0; i < 8; i++) panes(top, ((i + 0.5) * top.len) / 8, terrace + 0.29, 2.62, 2.06, 3, near)
  w.ledge(steel, west ? end / 2 : (end + w.len) / 2, terrace, top.len, 0.15, 0.18, 0)
}

// Cut the actual reveals into the podium footprint so the walk and
// collision model follow the storefronts and the paired walk-ups.
function entries(w: Wall, west: boolean, near: boolean) {
  const cut: Point[] = []
  const openings = west
    ? [
        [7.5, 11.63, 0.61],
        [12.16, 13.56, 1.05],
        [19.76, 21.06, 1.19],
        [28.76, 31.07, 1.04],
      ]
    : [
        [18.58, 20.88, 0.5],
        [26.04, 28.44, 0.86],
        [29.66, 32.71, 0.35],
        [33.78, 36.04, 0.86],
      ]
  for (const [l, r, d] of openings) {
    const frame = panel(w, l, r, -d),
      u = (r + l) / 2
    const y = w.b.at(...point(w, u, 0)),
      h = west && u < 12 ? 53.77 : 56.63
    cut.push(point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0))
    const garage = !west && u > 29 && u < 33
    const top = garage ? y + 2.35 : Math.max(h, y + 2.38)
    w.ledge(west && l > westFace ? tile : ash, u, (top + podium) / 2, r - l, podium - top, d, -d / 2)
    if (garage) {
      frame.face('flat', steel, 0, y - 0.45, r - l, 2.8, 0.02)
      if (near) for (let j = 0; j < 14; j++) frame.face('flat', 0x625f59, 0, y - 0.2 + 0.18 * j, r - l, 0.04, 0.05)
    } else {
      const mid = (r - l) / 2
      panes(frame, mid, y - 0.34, r - l, top - y + 0.34, r - l > 3 ? 4 : r - l > 2 ? 2 : 1, near)
      if (near) {
        frame.ledge(edge, mid, y + 2.21, r - l, 0.084, 0.08, 0.1)
        for (const side of r - l > 2 ? [-0.11, 0.11] : [mid - 0.14])
          frame.ledge(0xbbb5a8, mid + side, y + 1.05, 0.042, 0.65, 0.058, 0.13)
      }
    }
  }
  return cut
}

function retail(w: Wall, west: boolean, near: boolean) {
  const displays = west
    ? [
        [1.08, 3.34, 53.61],
        [4.04, 6.71, 53.76],
        [13.89, 18.86, 55.55],
        [21.39, 22.73, 55.55],
        [23.15, 27.07, 55.55],
        [32.2, 38.41, 56.32],
      ]
    : [
        [0.48, 6.77, 56.32],
        [7.69, 12.3, 56.32],
        [14.28, 17.74, 56.77],
        [21.89, 25.04, 56.84],
        [37.03, 40.38, 57.01],
      ]
  for (const [l, r, h] of displays) {
    const u = (r + l) / 2,
      y = w.b.at(...point(w, u, 0.05))
    const sill = !west && l > 20 ? 0.69 : u > 31 || !west ? 0.43 : -0.22
    panes(w, u, y + sill, r - l, h - y - sill, Math.ceil((r - l) / 1.48), near)
    if (near && west && l < 28) {
      const header = h + 0.82
      w.face('flat', 0x595454, l, h, r - l, 0.82, 0.024)
      for (let j = 0; j < 8; j++) w.face('flat', 0x736e6b, l, h + 0.1 * j, r - l, 0.023, 0.048)
      w.face('flat', steel, l, y - 0.36, r - l, 0.96, 0.092)
      if (l > 10 && r - l > 2) w.face('flat', edge, u - 0.41, header + 0.59, 0.82, 0.22, 0.035)
    }
    if (near && l > 10) w.ledge(steel, l - 0.28, y + 2.4, 0.14, 0.19, 0.18, 0.08)
  }
  if (west) panes(w, 5.38, 55, 2.14, 2.09, 2, near)
}

export function polkPacific(b: Batch, lot: Building, near: boolean) {
  if (
    lot.id !== '0003838' ||
    lot.p.length !== 4 ||
    lot.p[0][0] !== corner[0] ||
    lot.p[0][1] !== corner[1] ||
    lot.top !== roof
  )
    return
  const west = new Wall(b, ...north, ...corner),
    south = new Wall(b, ...corner, ...east)
  const parts: Part[] = []
  const front = entries(south, false, near),
    side = entries(west, true, near)
  shell(b, parts, [corner, ...front, east, lot.p[2], north, ...side], lot.base, podium, ash, 0xa69b8b)
  for (const [l, r] of [
    [westFace, 28.76],
    [31.07, west.len],
  ])
    west.face('flat', tile, l, lot.base, r - l, podium - lot.base, 0.014)
  west.face('flat', tile, 28.76, 56.63, 2.31, podium - 56.63, 0.014)
  south.face('flat', tile, 0, lot.base, southFace, podium - lot.base, 0.014)
  if (near) {
    for (let y = 49.44; y < terrace; y += 0.093) {
      // Thin dark brick runs between the deeply recessed windows.
      if (y >= podium) west.face('flat', 0x736c68, 0, y, westFace, 0.012, 0.008)
      else
        for (const [l, r] of [
          [0, 7.5],
          [11.63, 12.16],
          [13.56, 19.76],
          [21.06, westFace],
        ])
          west.face('flat', 0x736c68, l, y, r - l, 0.012, 0.008)
    }
    for (const x of [27.7, 31.7, 35.09]) west.face('flat', 0x827b78, x, podium, 0.039, roof - podium, 0.024)
  }
  const yard: Point[] = [
    [-976.51, -529.7],
    [-997.6, -529.7],
    [-997.6, -548.63],
  ]
  shell(b, parts, [corner, east, ...yard, north], podium, terrace, ash)
  shell(
    b,
    parts,
    [
      corner,
      [-1004.3, -509.71],
      [-1004.3, -511.51],
      [-976.35, -511.51],
      ...yard,
      [-1016, -548.63],
      [-1016, -520.93],
      [-1017.8, -520.93],
    ],
    terrace,
    roof,
    0xaaa6a0,
    0xa39f98,
  )
  shell(
    b,
    parts,
    [
      [-1006.5, -523.5],
      [-1000.8, -523.5],
      [-1000.8, -534.6],
      [-1006.5, -534.6],
    ],
    roof,
    75.91,
    ash,
  )
  shell(
    b,
    parts,
    [
      [-1005, -526],
      [-1002, -526],
      [-1002, -529],
      [-1005, -529],
    ],
    75.91,
    77.3,
    steel,
  )
  for (const wall of [west, south]) {
    apartments(wall, parts, wall === west, near)
    retail(wall, wall === west, near)
  }
  if (near) {
    palm(west, 14.91, 2.92, 4.94, 0.86)
    palm(west, 19.05, 2.89, 4.07, 0.75)
    for (const w of [new Wall(b, ...yard[0], ...yard[1]), new Wall(b, ...yard[1], ...yard[2])])
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 5; i++) panes(w, ((i + 0.5) * w.len) / 5, podium + 0.49 + j * 3, 2.13, 2.08, 2, true)
  }
  return recordProfile(lot, parts)
}
