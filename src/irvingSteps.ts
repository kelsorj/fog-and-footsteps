import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building } from './geometry'
import {
  arch,
  bay,
  garage,
  hip,
  iron,
  ivory,
  panel,
  point,
  railing,
  ridge,
  shell,
  shrub,
  slate,
  stair,
  volume,
  windowPane,
} from './houseDetails'
import { type Scene, shop, sign } from './irving'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

// Western Irving. The outlines include staircases, bay windows and fences.
// Split them vertically at the landings and eaves in the 2023 USGS returns.
const clay = 0x985039,
  pewter = 0x878888,
  cream = 0xeadbc8

function foundation(s: Scene) {
  const { b, p, w, near, base, parts } = s
  const blue = 0x718291,
    white = 0xe5e5e1
  // Round the corner into the low wing on the side street.
  const arc = [p[1]]
  for (let j = 1; j < 6; j++) {
    const t = (Math.PI * j) / 12
    arc.push(point(w, -1.27 * Math.cos(t), -1.31 * (1 - Math.sin(t))))
  }
  arc.push(p[2])
  const east = new Wall(b, ...p[0], ...p[1])
  shell(b, parts, [p[0], ...arc, p[3], p[4]], base, 62.92, white, 0xc5c6c5)
  for (const wall of [east, ...arc.slice(1).map((v, i) => new Wall(b, ...arc[i], ...v)), w]) {
    wall.face('flat', 0xa59583, 0, base, wall.len, 58.46 - base, 0.01)
    wall.ledge(blue, wall.len / 2, 62.93, wall.len + 0.03, 0.12, 0.15, 0.02)
    for (const y of [60.67, 60.81, 60.95]) {
      const start = wall === east ? east.len - 4.3 : 0
      wall.ledge(blue, (wall.len + start) / 2, y, wall.len - start + 0.09, 0.1, 0.28, 0.09)
    }
  }
  for (const x of [3.7, 10, 16.2, 22.2, 26.4]) windowPane(east, x, 58.76, 1.18, 1.63, 1, 0, pewter)
  for (const x of [0.41, 5.94, 7.32]) windowPane(w, x, 58.66, x === 0.41 ? 0.77 : 1.23, 1.74, 1, 0, iron)
  w.face('flat', iron, 1.25, 57.83, 1.95, 2.5, 0.02)
  for (const x of [1.33, 2.27]) w.face('flat', 0x22272c, x, 58.32, 0.84, 1.86, 0.06)
  for (const [width, bottom, top] of [
    [2.8, 60.43, 63.65],
    [2.41, 63.65, 64.55],
    [1.96, 64.55, 65.99],
  ]) {
    w.ledge(white, 2.22, (top + bottom) / 2, width, top - bottom, 2.25, -0.95)
    parts.push(volume(w, 2.22, -0.95, width, 2.25, bottom, top))
  }
  w.ledge(blue, 2.22, 65.71, 2, 0.56, 2.3, -0.95)
  w.ledge(blue, 2.22, 60.41, 2.9, 0.21, 0.46, 0.22)
  sign(s, 'BUDDHIST TZU CHI FOUNDATION', -0.47, 61.53, 5.87, 0.41, 0.21, '#233655')
  sign(s, '慈濟基金會', 1.02, 60.83, 2.43, 0.44, 0.21, '#69788a')
  if (near && typeof document !== 'undefined') {
    const key = artwork(b, 'irving-lotus', 256, 128, (g) => {
      g.strokeStyle = '#235963'
      g.lineWidth = 5
      for (let i = -3; i <= 3; i++) {
        g.save()
        g.translate(128, 120)
        g.rotate(i * 0.41)
        g.beginPath()
        g.moveTo(0, 0)
        g.bezierCurveTo(-25, -34, -18, -78, 0, -111)
        g.bezierCurveTo(18, -78, 25, -34, 0, 0)
        g.stroke()
        g.restore()
      }
    })
    s.owned.push(b.materials[key] as MeshLambertMaterial)
    w.face(key, 0xffffff, 1.12, 62.54, 2.2, 1.07, 0.21)
  }
}

function petShop(s: Scene) {
  const { b, p, w, base, parts } = s
  const orange = 0xc05430,
    navy = 0x14304c
  shell(b, parts, p, base, 56.28, cream, 0xbeb8b0)
  const high = panel(w, 0, w.len, -2.2)
  shell(b, parts, [point(high, 0, 0), point(high, w.len, 0), ...p.slice(2)], 56.28, 58.66, cream, 0xd5c9b7)
  for (const u of [1.87, 7.76]) windowPane(high, u, 56.56, 2, 1.39, 3)
  const [, bow] = bay(
    high,
    [
      [3.77, 0],
      [3.77, 0.69],
      [5.81, 0.69],
      [5.81, 0],
    ],
    56.28,
    58.86,
    cream,
    parts,
  )
  windowPane(bow, 1.02, 56.7, 1.58, 1.47, 3)
  high.ledge(ivory, w.len / 2, 58.59, w.len + 0.21, 0.19, 0.46, 0.14)
  for (const [i, j] of [
    [7, 8],
    [8, 9],
    [9, 10],
    [10, 11],
    [11, 12],
    [12, 13],
  ]) {
    const side = new Wall(b, ...p[i], ...p[j])
    if (side.len > 1.1)
      windowPane(side, side.len / 2, 56.48, Math.min(3, side.len - 0.33), 1.67, side.len > 2 ? 2 : 1)
  }
  w.face('flat', orange, 0, base, w.len, 56.28 - base, 0.01)
  shop(w, 0.76, 49.75, 8.09, iron, 0.54, 2.76)
  for (const u of [4.8, 5.47, 6.14]) w.ledge(ivory, u, 50.73, 0.07, 2.26, 0.09, 0.09)
  for (const h of [49.68, 51.87]) w.ledge(ivory, 5.47, h, 1.4, 0.088, 0.1, 0.09)
  for (const u of [2.76, 7.48]) w.ledge(orange, u, 49.89, u === 2.76 ? 4 : 2.66, 0.68, 0.12, 0.08)
  w.ledge(ivory, 4.84, 52.59, 9.29, 0.26, 0.83, 0.33)
  w.face('flat', slate, 0.8, 52.74, 8.01, 1.04, 0.03)
  for (let i = 0; i < 9; i++) w.ledge(pewter, 0.8 + i, 53.25, 0.041, 1.03, 0.07, 0.05)
  for (const [y, h] of [
    [53.92, 0.36],
    [54.79, 0.79],
    [55.92, 0.12],
  ])
    w.ledge(ivory, 4.82, y, 8.05, h, 0.1, 0.06)
  sign(s, 'THE ANIMAL CONNECTION', 0.99, 54.46, 7.66, 0.64, 0.14, '#103452')
  w.ledge(ivory, 9.29, 54.44, 0.3, 3.52, 0.12, 0.08)
  // Blade reads from both directions along Irving.
  w.ledge(navy, 0.19, 55.23, 0.28, 5.79, 1.1, 0.61)
  for (const dir of [-1, 1]) {
    const a = dir === 1 ? 1.2 : 0
    const side = new Wall(b, ...point(w, 0.19 + dir * 0.15, a), ...point(w, 0.19 + dir * 0.15, 1.2 - a))
    sign({ ...s, w: side }, 'PETS', 0.08, 54.64, 1.04, 0.63, 0.01)
    sign({ ...s, w: side }, '✤', 0.12, 52.74, 0.94, 0.94, 0.01)
  }
  parts.push(volume(w, 0.19, 0.61, 0.28, 1.1, 52.33, 58.13))
}

// Keep the steps and their solid cheek walls separate from the enclosed space.
// The center of the landing need not coincide with the first riser.
function stoop(
  s: Scene,
  u: number,
  y: number,
  h: number,
  wall: number,
  tread: number,
  door: number,
  landing = 0,
) {
  const { w, b, parts, near } = s
  const run = 0.26 * Math.round(h / 0.18)
  stair(w, u, y, 1.62, h, tread, parts, near)
  for (const x of [u - 0.87, u + 0.87]) {
    const bar = panel(w, x - 0.098, x + 0.098, run)
    bar.ledge(wall, 0.098, y + 0.12, 0.196, 1.14, run, -run / 2)
    b.rod(wall, w.pt(x, y + 0.68, run), w.pt(x, y + h + 0.68), 0.21, 'matte', 'box')
    for (const side of [-1, 1]) {
      const t = x + side * 0.097
      b.triangle('flat', wall, w.pt(t, y + 0.67), w.pt(t, y + 0.67, run), w.pt(t, y + h + 0.67))
    }
    w.ledge(wall, x, y + 0.31, 0.21, 1.12, 0.22, run)
  }
  const entrance = panel(w, 0, w.len, -landing)
  arch(entrance, door, y + h, 0.69, 1.87, 0.34, 0.021, wall, 0x272321)
  entrance.face('flat', 0x513f32, door - 0.46, y + h, 0.92, 1.98, 0.036)
  if (near) windowPane(entrance, door, y + h + 0.78, 0.7, 1.09, 2, 0.046, iron)
}

function greenHouse(s: Scene) {
  const { b, p, w, base, parts } = s
  const leaf = 0x859459
  // The street edge in the old outline runs diagonally across the front.
  const front = new Wall(b, ...point(w, 1.08, -0.95), ...p[6])
  shell(b, parts, [p[0], point(front, 0, 0), p[6], p[7]], base, 62.66, leaf)
  ridge(front, 0, 7.58, 62.66, 64.16, 14.4, 0x776c5c, leaf, false)
  parts.push(volume(front, 3.8, -7, 6.3, 14, 62.66, 64.16))
  const [, right] = bay(
    front,
    [
      [4.52, 0],
      [4.96, 0.74],
      [6.96, 0.74],
      [7.32, 0],
    ],
    59.75,
    62.68,
    leaf,
    parts,
  )
  windowPane(front, 1.59, 60.42, 2.24, 1.59, 3)
  windowPane(right, 0.99, 60.45, 1.54, 1.52, 1)
  garage(front, 5.99, 57.47, 2.47, 0xbab4a3, true)
  for (const [x, l, h] of [
    [0.02, 4.62, 63.44],
    [4.52, 2.91, 63.17],
  ]) {
    const trim = panel(front, x, x + l, 0.82)
    ridge(trim, 0, l, 62.61, h, 1.37, cream, leaf, false)
  }
  stoop({ ...s, w: front }, 3.53, 57.33, 2.48, leaf, 0x9d3c31, 3.53)
  shrub(front, 1.21, 3.67, 2.31)
  const side = new Wall(b, ...p[0], ...point(front, 0, 0))
  for (const u of [7.4, 11.92, 13.54]) windowPane(side, u, 60.55, 1.06, 1.52, 1)
}

function pairedHouses(s: Scene, west: boolean) {
  const { w, b, parts, p, base } = s
  const color = west ? 0xebe4dc : 0xdabda1
  const trim = west ? ivory : 0x754533
  const roof = west ? 0x958b80 : clay
  const front = panel(w, west ? 0.64 : 1.39, west ? 8.41 : 8.53, 0)
  const h = west ? 62.4 : 62.5
  shell(
    b,
    parts,
    [
      point(front, 0, 0),
      point(front, front.len, 0),
      ...(west ? [p[11], p[12], p[13], p[14], p[0], p[1]] : [p[0], p[1]]),
    ],
    base,
    61.1,
    color,
  )
  ridge(front, 0, front.len, 61.1, h, 12.32, roof, color, false)
  parts.push(volume(front, front.len / 2, -6.15, front.len - 0.52, 12.3, 61.1, h))
  if (west) {
    garage(front, 1.65, 55.72, 2.54, 0xd9d2c5, false)
    windowPane(front, 1.58, 59.08, 1.68, 1.62, 3)
    windowPane(front, 3.43, 60.66, 0.72, 0.36, 2)
    for (const x of [0.52, 2.64]) front.ledge(iron, x, 59.88, 0.37, 1.53, 0.055, 0.06)
    const faces = bay(
      front,
      [
        [4.21, 0],
        [4.78, 0.87],
        [6.31, 0.87],
        [7.01, 0],
      ],
      58.37,
      60.93,
      color,
      parts,
    )
    for (const f of faces) windowPane(f, f.len / 2, 59.05, f.len - 0.1, 1.78, f === faces[1] ? 2 : 1)
    const cap = panel(front, 3.78, 7.12, 0.93)
    hip(cap, cap.len, 1.35, 60.93, 0.43, pewter)
    // The stair turns at an open landing below the bow window.
    const deck = volume(front, 4.7, 0.7, 3.4, 1.4, base, 58.33)
    shell(b, parts, deck.p, base, deck.top, color)
    stoop({ ...s, w: panel(front, 0, front.len, 1.4) }, 5.38, 55.77, 2.56, color, 0x9e3432, 3.52, 1.4)
    railing(front, 3.69, 58.33, 1.38, 1.43)
  } else {
    garage(front, 4.98, 55.87, 2.68, pewter, true)
    const [, bow] = bay(
      front,
      [
        [3.39, 0],
        [3.39, 1.41],
        [6.48, 1.41],
        [6.48, 0],
      ],
      58.34,
      61.08,
      color,
      parts,
    )
    windowPane(bow, 1.55, 59.18, 2.83, 1.72, 4, 0, trim)
    ridge(bow, 0, bow.len, 61.08, 61.67, 1.52, roof, color, false)
    windowPane(front, 1.27, 59.12, 2.02, 1.73, 3, 0, trim)
    const landing = volume(front, 1.91, 0.4, 2.96, 0.8, base, 58.36)
    shell(b, parts, landing.p, base, landing.top, color)
    stoop({ ...s, w: panel(front, 0, front.len, 0.8) }, 1.52, 55.8, 2.56, color, 0xa08e78, 2.87, 0.8)
    shrub(front, 2.99, 1.71, 1.56)
  }
}
function redFence({ w, base, b, parts, near }: Scene) {
  const shed = panel(w, 0.84, 2.67, 0)
  shell(b, parts, volume(shed, 0.915, -1.59, 1.83, 3.18, base, 59.67).p, base, 59.67, 0x977c66)
  ridge(shed, 0, shed.len, 59.67, 60, 3.19, 0xa19477, cream, false)
  parts.push(volume(shed, 0.91, -1.59, 1.67, 3.18, 59.67, 60))
  const fence = panel(w, 0.35, 8.1, 0.35)
  shell(b, parts, volume(fence, 3.875, 0, 7.75, 0.14, base, 59.83).p, base, 59.83, 0x913531, 0x652b24)
  if (near)
    for (let i = 0; i < 48; i++) {
      const x = i * 0.16
      fence.face('flat', i < 8 ? 0x6e4e3c : i % 2 ? 0x9e4340 : 0x8b3331, x, base, 0.148, 59.8 - base, 0.08)
    }
  shrub(w, 0.22, 0.86, 0.71)
}

function plantedYard({ w, b, p, base, parts, near }: Scene) {
  shell(b, parts, p, base, 57.34, 0x857769, 0xa9a092)
  for (let i = -2; i <= 5; i++) shrub(w, 0.34 + i * 0.83, i % 2 ? 0.25 : 0.59, 1.71 + (i % 3) * 0.23)
  w.ledge(cream, 0.45, 55.24, 8.35, 0.11, 0.09, 1.01)
  if (near) for (let j = 0; j <= 53; j++) w.ledge(ivory, -3.68 + j * 0.155, 55.22, 0.074, 1.01, 0.054, 1.08)
  parts.push(volume(w, 0.45, 1.01, 8.35, 0.13, base, 55.72))
}

function twinBays(s: Scene) {
  const { w, b, parts, base, p, near } = s
  const straw = 0xc7b883
  // Shared outline with two stairs set back between the separate houses.
  const left = 1.64
  const side = point(w, left, -5)
  const rear = [
    ...p.slice(0, 9),
    side,
    point(w, 7.9, -5),
    point(w, 7.9, -4.21),
    point(w, 10.52, -4.21),
    point(w, 10.52, -5),
    point(w, w.len, -5),
    ...p.slice(20),
  ]
  shell(b, parts, rear, base, 60.72, ivory, 0xb9b5aa)
  for (const [l, r, color] of [
    [left, 7.9, ivory],
    [10.52, w.len, straw],
  ]) {
    const center = (l + r) / 2
    const face = panel(w, l, r, 0)
    const shape = volume(w, center, -2.5, r - l, 5, base, 60.72)
    shell(b, parts, shape.p, base, 60.72, color, 0xb9b5aa)
    garage(w, center, 55.04, 2.64, 0xb2a697, true)
    if (l === left && near)
      for (let j = 0; j < 41; j++)
        face.ledge(0xcfc7bf, face.len / 2, 55.21 + j * 0.133, face.len, 0.021, 0.018, 0)
    b.triangle('flat', color, w.pt(l + 0.56, 60.7), w.pt(r - 0.56, 60.7), w.pt(center, 61.19))
    parts.push(volume(w, center, -0.096, r - l - 1.12, 0.19, 60.72, 61.19))
    const faces = bay(
      w,
      [
        [center - 1.78, 0],
        [center - 1, 0.89],
        [center + 1, 0.89],
        [center + 1.78, 0],
      ],
      57.29,
      60.12,
      color,
      parts,
    )
    for (const f of faces) windowPane(f, f.len / 2, 57.99, f.len - 0.16, 1.64, f === faces[1] ? 2 : 1)
    const roof = panel(w, center - 1.94, center + 1.94, 1.17)
    hip(roof, roof.len, 1.39, 60.12, 0.39, l === left ? 0xa46245 : clay)
    for (const x of [l + 0.27, r - 0.27]) face.ledge(color, x - l, 60.73, 0.54, 0.41, 0.2, 0.02)
    for (const u of [center - 1, center + 1]) w.ledge(ivory, u, 58.7, 0.074, 2.79, 0.07, 0.93)
    const sideWall =
      l === left ? new Wall(b, ...side, ...point(w, left, 0)) : new Wall(b, ...p[19], ...point(w, w.len, -5))
    windowPane(sideWall, 2.06, 58.13, 1.25, 1.54, 2)
  }
  const entry = panel(w, 0, w.len, -4.21)
  for (const u of [8.55, 9.87]) {
    stair(entry, u, 55, 1.26, 2.74, 0x775240, parts, near)
    arch(entry, u, 57.74, 0.57, 1.86, 0.18, 0.03, cream, iron)
  }
}

function courtyard(s: Scene) {
  const { w, b, base, parts, p } = s
  const taupe = 0x83716b
  shell(b, parts, p, base, 59.2, taupe, 0xc4bdaf)
  garage(w, 5.78, 53.03, 2.6, ivory, false)
  windowPane(w, 5.87, 56.46, 1.64, 1.83, 2)
  const entry = panel(w, 0.58, 2.45, -1.21)
  arch(entry, 0.94, 55.74, 0.66, 1.95, 0.26, 0.04, taupe, iron)
  stair(entry, 0.94, 53.28, 1.58, 2.46, taupe, parts, s.near)
  const gate = new Wall(b, -7785.19, 2046.34, -7793.04, 2045.51)
  shell(b, parts, volume(gate, gate.len / 2, 0, gate.len, 0.24, base, 55.17).p, base, 55.17, taupe, iron)
  gate.face('flat', ivory, gate.len - 1.19, 52.65, 0.94, 2.38, 0.15)
  const tree = point(w, 4.17, 4.98)
  const y = b.at(...tree)
  b.post(0x5b4839, tree[0], y - 0.13, tree[1], 5.86, 0.42)
  for (const [u, v, h, d] of [
    [4, 5, 6, 5.64],
    [2.42, 4.9, 5.75, 4.2],
    [6, 4.1, 5.9, 4.4],
    [4.2, 6.1, 6.9, 3.97],
  ]) {
    b.solid('crown', u < 4 ? 0x435330 : 0x38512b, ...w.pt(u, y + h, v), d, d * 0.82, d * 0.91)
  }
}

function rearShed({ b, w, p, parts, base }: Scene) {
  shell(b, parts, p, base, 50.37, 0x968a77, 0xb5b0a5)
  // The shrubs are on the street line between the two houses. Leave
  // the intervening yard open all the way back to the small shed.
  const hedge = new Wall(b, -7963.44, 2003.14, -7959.12, 2003.59)
  for (let j = 0; j < 5; j++) shrub(hedge, 0.4 + j * 0.87, 0.61, 1.77 + 0.42 * j)
  w.face('flat', 0x716354, 1.2, 47.35, 1.1, 2.22, 0.02)
}

function crossHouse({ w, p, b, parts, base }: Scene) {
  const stucco = 0xb19b80
  shell(b, parts, p, base, 53.53, stucco, 0xafaea8)
  hip(w, w.len, 3.29, 53.53, 1.29, 0xb07856)
  parts.push(volume(w, w.len / 2, -1.57, w.len - 0.3, 2.97, 53.53, 54.82))
  w.ledge(stucco, 6.04, 54.62, 0.78, 2.36, 0.72, -0.69)
  parts.push(volume(w, 6.04, -0.69, 0.78, 0.72, 53.53, 55.8))
  w.ledge(iron, 6.04, 55.79, 0.94, 0.11, 0.81, -0.69)
  for (const y of [50.32, 53.19, 53.37]) w.ledge(0x948068, w.len / 2, y, w.len, 0.12, 0.17, 0.02)
  garage(w, 4.98, 47.8, 2.64, cream, false)
  for (const u of [2, 8.88]) windowPane(w, u, 48.45, 1.08, 1.46, 1)
  windowPane(w, 1.97, 51.01, 3.19, 1.98, 3)
  windowPane(w, 8.78, 50.96, 1.67, 2.01, 2)
  windowPane(w, 11.43, 50.96, 1.15, 1.75, 2)
  w.face('flat', iron, 4.87, 52.06, 0.27, 0.82, 0.04)
  w.face('flat', iron, 4.67, 52.33, 0.67, 0.29, 0.06)
  for (const u of [0.41, 1.32, 2.22, 2.91, 7.31, 8.29, 9.25, 10.18, 11.08, 11.77]) shrub(w, u, 0.88, 0.62)
}

function tiledBay({ b, p, parts, base }: Scene) {
  const w = new Wall(b, ...p[4], p[4][0] + 10, p[4][1] + 1.05)
  const sand = 0xcbb295,
    tile = 0x884932
  shell(
    b,
    parts,
    [...p.slice(0, 5), point(w, 5.82, 0), point(w, 5.82, -2.51), point(w, 7.62, -2.51), ...p.slice(9)],
    base,
    53.82,
    sand,
    0xbfbbb3,
  )
  garage(w, 3.11, 48.46, 2.58, 0xab9b86, true)
  const faces = bay(
    w,
    [
      [1.1, 0],
      [1.98, 0.87],
      [5.01, 0.87],
      [5.8, 0],
    ],
    50.96,
    53.83,
    sand,
    parts,
  )
  for (const f of faces) {
    windowPane(f, f.len / 2, 51.62, f.len - 0.07, 2.11, f === faces[1] ? 3 : 1)
    f.ledge(ivory, f.len / 2, 51.03, f.len, 0.14, 0.2, 0.021)
  }
  // Shared corners keep the three planes of the shingle cap joined.
  const edge = [
    [1, 0.06, 1.3, -0.62],
    [1.94, 0.95, 2.28, 0.41],
    [5.05, 0.95, 4.71, 0.41],
    [5.84, 0.06, 5.53, -0.62],
  ]
  for (let i = 1; i < edge.length; i++) {
    const [x, z, a, d] = edge[i - 1],
      [x2, z2, a2, d2] = edge[i]
    b.quad('flat', tile, w.pt(x, 53.82, z), w.pt(x2, 53.82, z2), w.pt(a2, 55.1, d2), w.pt(a, 55.1, d))
  }
  w.ledge(tile, 3.5, 55.05, 2.44, 0.12, 1.92, -0.52)
  w.ledge(sand, 6.72, 53.68, 1.86, 0.28, 2.88, -1.09)
  w.ledge(sand, 6.72, 50.93, 1.8, 0.32, 0.28, 0.22)
  parts.push(volume(w, 6.72, -1.09, 1.86, 2.88, 53.54, 53.82))
  for (const x of [5.91, 7.52]) parts.push(volume(w, x, 0.23, 0.18, 0.18, 48.4, 51.08))
  const roof = panel(w, 0, 7.63, 0.04)
  ridge(roof, 0, roof.len, 53.81, 55.1, 2.76, tile, sand, true)
  parts.push(volume(w, 3.8, -1.21, 7.6, 3.25, 53.81, 55.1))
  const balcony = volume(w, 6.72, -1.07, 1.83, 2.86, 51.04, 51.28)
  shell(b, parts, balcony.p, 51.04, 51.28, sand)
  const entry = panel(w, 5.82, 7.58, -2.51)
  arch(entry, 0.88, 48.58, 0.69, 1.66, 0.49, 0.04, cream, iron)
  arch(entry, 0.88, 51.28, 0.69, 1.73, 0.33, 0.04, cream, iron)
  for (const x of [5.91, 7.52]) w.ledge(cream, x, 49.74, 0.18, 2.68, 0.18, 0.23)
  railing(w, 6.72, 51.28, 1.81, 0.34)
  const rail = new Wall(b, ...point(w, 7.59, 0.34), ...point(w, 7.59, -2.51))
  railing(rail, rail.len / 2, 51.28, rail.len, 0)
  shrub(w, 5.47, 0.71, 1.22)
}

const sites = new Map<string, [number, number, number, number, (s: Scene) => void]>([
  ['0172931', [4, -7477.27, 3, 0, redFence]],
  ['0075060', [8, -7486.17, 1, 6, greenHouse]],
  ['0101649', [14, -7572.64, 4, 13, (s) => pairedHouses(s, false)]],
  ['0078911', [15, -7585.39, 2, 10, (s) => pairedHouses(s, true)]],
  ['0012750', [5, -7458.34, 2, 3, foundation]],
  ['0165207', [4, -7685.76, 2, 3, plantedYard]],
  ['0013114', [29, -7677.67, 10, 19, twinBays]],
  ['0128908', [16, -7777.35, 0, 5, courtyard]],
  ['0166988', [4, -7961.32, 3, 0, rearShed]],
  ['0073049', [11, -7951.31, 4, 8, tiledBay]],
  ['0074595', [6, -7962.54, 4, 5, crossHouse]],
  ['0017848', [14, -7925.25, 0, 1, petShop]],
])
export function irvingSteps(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []) {
  const site = sites.get(lot.id)
  const { p } = lot
  if (!site || p.length !== site[0] || p[0][0] !== site[1]) return
  const base = Math.min(lot.base, ...p.map((v) => b.at(...v))) - 0.46
  const w = new Wall(b, ...p[site[2]], ...p[site[3]])
  const s: Scene = { b, p, base, near, owned, w, parts: [] }
  site[4](s)
  lot.top = Math.max(...s.parts.map((part) => part.top))
  return recordProfile(lot, s.parts)
}
