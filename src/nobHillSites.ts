// Mixed elevations on the block above Pine. Profile heights are local metres
// from the 2023 USGS returns. The garage does not share the tower's roof.
import { Batch, Wall, cell, type Building, type Point } from './geometry'
import { bay, shell, ivory, iron, point, railing, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'
import { sign } from './materials'

const sand = 0xddd1b9,
  pale = 0xeee7dd,
  frame = 0x444142
function pineDeck(w: Wall, top: number) {
  const c = w.len / 2,
    y = w.b.at(...point(w, c, 0.55))
  const sill = y + 4.67
  for (const d of [-1, 1]) {
    const x = c + d * 6.85
    w.ledge(sand, x, (sill + top) / 2, 4.74, top - sill, 1.68, -0.29)
    for (let i = 0; i < 10; i++)
      w.ledge(0xc4b8a2, x - 2.08 + i * 0.46, (sill + top) / 2, 0.054, top - sill, 0.093, 0.59)
    w.ledge(sand, x, y + 1.94, 4.39, 5.25, 0.19, 0.03)
    for (let j = 0; j < 4; j++) w.ledge(0xb5a688, x, y + 0.59 + j, 4.17, 0.037, 0.044, 0.15)
    for (const k of [-2.22, 2.22]) w.ledge(sand, x + k, y + 1.79, 0.35, 5.64, 0.99, 0.18)
  }
  w.face('flat', 0x645e55, c - 4.11, y - 0.53, 8.22, 4.74, 0.075)
  w.ledge(0xb9aa92, c, y + 1.61, 7.62, 4.18, 0.12, 0.18)
  for (let i = 0; i < 45; i++) w.face('flat', 0xa99b88, c - 3.76, y + 0.083 * i, 7.52, 0.016, 0.252)
  for (const d of [-4.28, 4.28]) w.ledge(pale, c + d, y + 1.71, 0.59, 5.97, 1.08, 0.22)
  for (let i = 0; i < 6; i++) {
    const h = (top - sill) / 6
    w.face('flat', 0x4b4950, c - 3.79, sill + h * i, 7.58, h, 0.89)
    w.ledge(ivory, c, sill + h * i, 7.83, 0.68, 0.34, 0.99)
    for (let k = 0; k < 32; k++) w.face('flat', 0x59585c, c - 3.74 + k * 0.24, sill + h * i, 0.034, h, 0.915)
  }
  for (const d of [-3.97, 3.97]) w.ledge(pale, c + d, (sill + top) / 2, 0.53, top - sill, 0.82, 0.67)
  w.ledge(ivory, c, sill - 0.34, 8.21, 0.27, 1.18, 0.56)
}

function tower(w: Wall, start: number, top: number) {
  if (w.len < 2.15) return
  const n = Math.ceil(w.len / 5.1)
  const pitch = w.len / n
  for (let i = 0; i < n; i++) {
    const m = (i + 0.5) * pitch
    const width = pitch - 0.42
    for (let y = start; y + 2.1 < top; y += 2.86) {
      w.face('flat', frame, m - width / 2, y, width, 2.07, 0.056)
      w.face(
        'glass',
        0xd5e1e7,
        m - width / 2 + 0.092,
        y + 0.11,
        width - 0.184,
        1.81,
        0.08,
        cell(16 + ((i + Math.floor(y)) % 16)),
      )
      w.face('flat', frame, m - 0.029, y, 0.058, 2, 0.09)
      w.face('flat', frame, m - width / 2, y + 0.42, width, 0.065, 0.09)
    }
    w.ledge(sand, m - pitch / 2 + 0.09, (start + top) / 2, 0.21, top - start, 0.19, 0.065)
  }
}

function gramercy(b: Batch, world: Walker, lot: Building) {
  const p = lot.p,
    parts: Part[] = []
  const garage: Point[] = [
    [-407.94, 68.6],
    [-407.98, 95.7],
    [-388.54, 95.64],
    [-388.54, 68.6],
  ]
  const lower: Point[] = [...p.slice(0, 35), [-407.94, 70.38], [-388.54, 70.28]]
  shell(b, parts, garage, 69, 95.73, sand)
  shell(b, parts, lower, 69, 134.45, sand)
  shell(b, parts, [...p.slice(12, 35), [-408, 70.38], [-408, 38]], 134.45, 140.71, sand)
  shell(
    b,
    parts,
    [
      [-420, 36],
      [-420, 57],
      [-412, 57],
      [-412, 36],
    ],
    140.71,
    147.46,
    0xa29481,
  )
  for (const part of parts) world.wall(part.p, part.base, part.top)
  pineDeck(new Wall(b, ...garage[1], ...garage[2]), 95.73)
  for (const [i, a] of lower.entries()) {
    if (i === 35) continue
    const w = new Wall(b, ...a, ...lower[(i + 1) % lower.length])
    const high = i >= 12 && i < 35 ? 140.71 : 134.45
    tower(w, i === 34 ? 87.4 : i >= 30 && i <= 33 ? 88.55 : i >= 16 && i <= 21 ? 96.32 : i < 6 ? 96.57 : 94.27, high)
  }
  // On the steep Jones side the driveway enters below the main residential floors.
  const jones = new Wall(b, -430.76, 23.67, -430.76, 32.45)
  // The street surface lies below the district height grid at its western edge.
  const y = 90.54
  jones.face('flat', 0x282728, 0.74, y - 0.42, 7.24, 3.68, 0.08)
  jones.face('chainLink', 0xdfdbd3, 0.77, y - 0.4, 7.21, 3.67, 0.15, [0, 0, 73, 36])
  jones.ledge(sand, 4.38, y + 3.51, 8.29, 0.61, 0.24, 0.11)
  jones.face(
    'label',
    0xffffff,
    2.8,
    y + 3.29,
    3.17,
    0.38,
    0.243,
    sign('Gramercy Towers', '#d7c9ae', '#5c5349', 'bold 60px Georgia'),
  )
  railing(jones, 4.37, y + 3.85, 8.16, 0.25)
  for (let i = 0; i < 12; i++) {
    const z = 34.3 + 2.94 * i,
      x = z > 43 && z < 52 ? -431.14 : -430.31
    const h = 90.54 - (z - 29) * 0.243
    b.box(sand, x, h - 0.46, z, 0.84, 2.18, 2.9, 0)
    b.solid('crown', i % 3 ? 0x586732 : 0x384627, x, h + 0.93, z, 0.76, 1.08, 2.63)
    world.box(x, h - 0.17, z, 0.71, 1.48, 2.78, 0)
  }
  // Leave the central drive open, including the route between both gate leaves.
  const court = new Wall(b, -388.49, 11.4, -410.42, 11.4)
  const c = court.len / 2
  for (const d of [-1, 1]) {
    const x = c + d * 7.76
    const floor = b.at(...point(court, x, 0))
    court.face('clubFence', iron, x - 3.12, floor - 0.3, 6.24, 2.99, 0.02, [0, 0, 8, 1])
    world.box(...court.pt(x, floor + 0.99, 0), 6.24, 3.4, 0.13, court.yaw)
    for (const i of [-3.07, 3.07]) court.ledge(iron, x + i, floor + 1.23, 0.13, 3.23, 0.14)
    const gate = new Wall(b, ...point(court, c + d * 4.67, 0), ...point(court, c + d * 4.35, -3.28))
    gate.face('clubFence', iron, 0, floor - 0.12, gate.len, 2.9, 0.015, [0, 0, 4, 1])
    world.box(...gate.pt(gate.len / 2, floor + 1.08, 0), gate.len, 3.3, 0.12, gate.yaw)
  }
  // Paving and diagonal joints stop at the gates, clear of the public sidewalk.
  const tile = (x: number, z: number, h = 0): [number, number, number] => [
    x,
    b.at(x, z) + 0.155 + h + Math.max(0, 13 - z) * 0.12,
    z,
  ]
  for (let i = 0; i < 18; i++)
    for (let j = 0; j < 26; j++) {
      const x = -407 + i,
        z = 11.45 + j
      b.quad(
        'flat',
        (i + j) % 3 === 1 ? 0x804c44 : 0x77463f,
        tile(x, z),
        tile(x, z + 1),
        tile(x + 1, z + 1),
        tile(x + 1, z),
      )
      for (const d of [-1, 1]) {
        if ((i - d * j) % 4) continue
        const a = d === 1 ? z : z + 1
        b.quad(
          'flat',
          0xcdbba3,
          tile(x, a - 0.046, 0.012),
          tile(x, a + 0.046, 0.012),
          tile(x + 1, a + d + 0.046, 0.012),
          tile(x + 1, a + d - 0.046, 0.012),
        )
      }
    }
  for (const d of [-1, 1])
    for (const offset of [4.63, 7.76]) {
      const x = -399.45 + d * offset,
        z = 11.41,
        y = b.at(x, z)
      b.post(iron, x, y - 0.22, z, 3.61, 0.18)
      b.box(iron, x, y + 3.43, z, 0.52, 0.084, 0.52)
      b.box(0xf1dfbf, x, y + 3.73, z, 0.37, 0.58, 0.37)
      for (const a of [-0.2, 0.2]) for (const k of [-0.2, 0.2]) b.post(iron, x + a, y + 3.46, z + k, 0.6, 0.044)
      b.box(iron, x, y + 4.06, z, 0.59, 0.12, 0.59)
      b.post(iron, x, y + 4.11, z, 0.17, 0.13)
    }
  const lobby = new Wall(b, -388.49, 38.11, -407.87, 38.11)
  lobby.face('flat', frame, 1.3, 92.3, 16.76, 3.95, 0.175)
  for (let i = 0; i < 8; i++) lobby.face('glass', 0xadc4cb, 1.4 + i * 2.07, 92.52, 1.94, 3.51, 0.205, cell(33))
  recordProfile(lot, parts)
}

const stone = 0xe8e3da,
  steel = 0x969693,
  basalt = 0x4b4b4b
function hallEntrance(b: Batch, world: Walker, w: Wall) {
  const floor = 93.49
  // Five deep bays, with the recessed curtain wall behind the portico.
  w.face('flat', 0x434444, 4.86, floor, 23.2, 13.5, 0.06)
  for (let i = 0; i < 15; i++) {
    const x = 4.9 + i * 1.54
    for (const [y, h] of [
      [floor, 2.44],
      [96.1, 2.78],
      [99.02, 3.45],
      [102.61, 4.3],
    ]) {
      w.face('glass', 0x98adb1, x + 0.04, y, 1.46, h, 0.091, cell(32 + (i % 6)))
    }
    w.ledge(steel, x, floor + 6.8, 0.077, 13.6, 0.12, 0.16)
    w.ledge(steel, x + 0.77, floor + 1.12, 1.53, 0.067, 0.1, 0.2)
    w.ledge(pale, x + 0.14, floor + 1.15, 0.042, 0.72, 0.07, 0.245)
  }
  w.ledge(stone, w.len / 2, 107.51, w.len, 0.7, 4.62, 2.21)
  for (let i = 0; i <= 5; i++)
    for (const depth of [1.02, 4]) {
      const x = 4.91 + 4.62 * i
      w.ledge(stone, x, 100.12, 0.65, 14.4, 0.98, depth)
      world.box(...w.pt(x, 100.03, depth), 0.65, 14.4, 0.98, w.yaw)
    }
  // Landing, flights and slender parallel handrails.
  b.box(basalt, -366.82, floor - 1, 16.03, 32.9, 2, 4.21)
  world.box(-366.82, floor - 1, 16.03, 32.9, 2, 4.21, 0)
  for (let i = 0; i < 13; i++) {
    const top = floor - 0.185 * (12 - i)
    const z = 10.3 + 0.29 * i
    b.box(basalt, -366.82, top - 1, z, 21.9, 2, 0.296)
    world.box(-366.82, top - 1, z, 21.9, 2, 0.296, 0)
    b.box(0x858486, -366.82, top - 0.03, z - 0.148, 21.92, 0.04, 0.026)
  }
  for (let i = 0; i < 9; i++) {
    const x = -376.6 + 2.45 * i
    const front = Math.max(92.18, b.at(x, 10.13) + 0.98)
    for (const d of [-0.105, 0.105]) {
      b.rod(steel, [x + d, front, 10.13], [x + d, 94.4, 13.98], 0.057)
      b.rod(steel, [x + d, 94.4, 13.98], [x + d, 94.4, 14.54], 0.057)
    }
    for (const z of [10.25, 12.01, 13.79]) {
      const h = front + ((z - 10.13) * (94.4 - front)) / 3.85
      b.post(steel, x, h - 1.14, z, 1.14, 0.073)
      b.box(steel, x, h, z, 0.248, 0.063, 0.06)
    }
  }
  for (const x of [-380.52, -352.95]) {
    b.box(stone, x, 92.31, 12.08, 5.51, 2.74, 4.08)
    world.box(x, 92.31, 12.08, 5.51, 2.74, 4.08, 0)
    for (let j = 0; j < 7; j++)
      b.solid('crown', j % 2 ? 0x566134 : 0x4e6031, x - 2.2 + j * 0.75, 94.06, 11.52, 1.21, 1.17, 1.83)
  }
}

// The garage is below the terrace. Keep its two openings and the corner
// glazing distinct from the concert hall's entrance farther uphill.
function hallTerrace(b: Batch, w: Wall) {
  const c = 20.52,
    top = 93.4,
    glass = 0x91a7a4
  w.face('flat', 0x242427, c - 8.09, 87.8, 16.18, top - 87.8, 0.09)
  for (const d of [-1, 1]) {
    const x = c + d * 4.06
    w.face('flat', 0x181818, x - 3.31, 88, 6.62, 4.61, 0.12)
    w.ledge(stone, x + d * 3.95, 90.57, 0.61, 6, 0.86, 0.28)
    for (let j = 0; j < 3; j++) {
      w.face('flat', 0xbfb9ac, x - 0.65 + j * 0.16, 92.69 - j * 0.13, 1.31 - j * 0.32, 0.035, 0.147)
    }
    w.ledge(sand, x, 93.99, 1.42, 0.46, 0.16, 0.64)
    w.face(
      'label',
      0xffffff,
      x - 0.59,
      93.88,
      1.18,
      0.24,
      0.733,
      sign(d < 0 ? 'EXIT' : 'PARKING', '#d6d2c9', d < 0 ? '#9c392d' : '#345249'),
    )
  }
  w.ledge(pale, c, 90.45, 0.69, 6.1, 0.97, 0.41)
  w.face('label', 0xffffff, c - 0.263, 90.38, 0.526, 0.61, 0.91, sign('P', '#39644d', '#ffffff'))
  w.ledge(stone, 26.05, 93.51, 36.9, 0.56, 0.92, 0.24)
  // Shallow buttresses and green transoms by Taylor.
  for (let i = 0; i < 3; i++) {
    const x = 2.48 + i * 2.67
    w.face('flat', frame, x - 1.24, 87.48, 2.48, 8, 0.11)
    for (let j = 0; j < 3; j++) w.face('glass', glass, x - 1.21, 87.68 + 2.62 * j, 2.41, 2.55, 0.13, cell(34))
    w.ledge(stone, x - 1.28, 94.78, 0.47, 12.82, 1.04, 0.5)
    for (let j = 0; j < 3; j++) w.ledge(glass, x, 93.78 + j * 1.06, 2.29, 1.02, 1.11 - j * 0.3, 0.32)
  }
  for (let j = 0; j < 16; j++) {
    const u = 9.1 + 1.85 * j
    w.face('glass', 0xb8d1c7, u, 93.7, 1.81, 1.21, 0.482, cell(33))
    w.ledge(steel, u, 94.32, 0.062, 1.27, 0.085, 0.52)
  }
  for (const u of [13, 20.56, 27.6, 34, 41.6]) {
    const [x, z] = point(w, u, 0.48)
    b.post(0x79624e, x, 93.73, z, 2.54, 0.14)
    for (const d of [-1, 1]) b.rod(0x79624e, [x, 94.61, z], [x + d * 0.64, 96.2, z], 0.092)
    for (const dx of [-0.55, 0.55]) b.solid('crown', 0x59643e, x + dx, 96.61, z, 1.71, 2.68, 1.48)
  }
  // A low-relief panel above the terrace, represented at street scale.
  w.ledge(0xbeb7a9, 12, 103.47, 21.3, 4.57, 0.36, 0.21)
  w.face('flat', 0x928a81, 1.76, 101.57, 20.51, 3.8, 0.412)
  for (let j = 0; j < 8; j++) {
    const x = 2.16 + j * 0.86
    w.ledge(j % 2 ? stone : sand, x, 103.33, 0.43, 2.87, 0.22, 0.52)
    w.ledge(stone, x, 104.99, 0.36, 0.36, 0.27, 0.55)
  }
  for (let j = 0; j < 4; j++)
    for (const d of [-1, 1]) {
      const x = 15.58 + d * (3 + j * 0.78)
      for (const t of [-1, 1]) b.rod(pale, w.pt(x, 103.58, 0.51), w.pt(x + d, 103.58 + t * 1.33, 0.51), 0.25)
    }
  w.ledge(pale, 15.58, 102.02, 12.65, 0.27, 0.14, 0.52)
  for (const d of [-1, 1]) {
    b.rod(0xd2b069, w.pt(15.58, 104.94, 0.51), w.pt(15.58 + d * 0.99, 102.69, 0.51), 0.144)
    b.rod(0xd2b069, w.pt(15.58, 102.56, 0.53), w.pt(15.58 + d * 1.24, 103.8, 0.53), 0.163)
  }
}

function masonic(b: Batch, world: Walker, lot: Building) {
  const p = lot.p,
    parts: Part[] = []
  shell(b, parts, p, 68, 107.86, stone)
  shell(
    b,
    parts,
    [
      [-383, 29],
      [-383, 52.9],
      [-353.4, 52.9],
      [-353.4, 64],
      [-305, 64],
      [-305, 29],
    ],
    107.86,
    112.72,
    0xd2cbbf,
  )
  shell(
    b,
    parts,
    [
      [-378, 35],
      [-378, 52],
      [-345, 52],
      [-345, 35],
    ],
    112.72,
    117.67,
    0xb9b1a9,
  )
  hallTerrace(b, new Wall(b, ...p[0], ...p[1]))
  hallEntrance(b, world, new Wall(b, ...p[2], ...p[3]))
  const east = new Wall(b, ...p[11], ...p[12])
  // The projecting windows stay level while Taylor falls toward Pine.
  for (let i = 0; i < 7; i++) {
    const x = 8.1 + i * 6.49
    for (const side of bay(
      east,
      [
        [x - 1.51, -0.01],
        [x, 0.89],
        [x + 1.51, -0.01],
      ],
      87.76,
      91.36,
      stone,
      parts,
    )) {
      side.face('flat', steel, 0, 88.66, side.len, 2.64, 0.03)
      side.face('glass', 0xb7c4c9, 0.07, 88.74, side.len - 0.14, 2.43, 0.055, cell(32 + (i % 5)))
      side.ledge(pale, side.len / 2, 88.62, side.len, 0.094, 0.12, 0.045)
    }
  }
  const door = 50.3,
    y = b.at(...point(east, door, 0.58))
  east.face('flat', 0x6a6660, door - 0.67, y - 0.12, 1.34, 2.69, 0.055)
  east.face('flat', sand, door - 0.59, y - 0.12, 1.18, 2.53, 0.08)
  east.ledge(iron, door - 0.38, y + 1, 0.23, 0.071, 0.11, 0.118)
  east.face('flat', 0xbd9b45, door - 0.19, y + 1.75, 0.38, 0.18, 0.098)
  for (let h = 74; h < 107.8; h += 0.85) east.face('flat', 0xd8d2c8, 0, h, east.len, 0.023, 0.018)
  for (const part of parts) world.wall(part.p, part.base, part.top)
  recordProfile(lot, parts)
}

export function nobHillSite(b: Batch, world: Walker, lot: Building) {
  if (lot.id === '0000391' && lot.p.length === 14 && lot.p[0][0] === -305.52) {
    masonic(b, world, lot)
    return true
  }
  if (lot.id === '0001003' && lot.p.length === 42 && lot.p[0][0] === -388.49) {
    gramercy(b, world, lot)
    return true
  }
  return false
}
