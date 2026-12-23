// The north side of Clay between Mason and Powell. Unlike the other
// side of the street, plan distances on these walls increase downhill.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, ivory, panel, point, railing, shell, shrub, type Part } from './houseDetails'
import { bars, cladding, door, entryArch, escapeFlight, light, overhead, pair, stairwell } from './clayEast'
import { recordProfile } from './surveyLevels'
import type { Access } from './portalSteps'
import { artwork } from './waterfrontGeometry'

const ivoryTrim = 0xe6d9be,
  wood = 0x866242,
  iron = 0x393631,
  green = 0x4e6253,
  grey = 0x91908a

// Spans are the end points of the ground facade in the original polygon.
// The intermediate vertices are the overhangs, remodeled above head level.
type Lot = [vertices: number, firstX: number, start: number, end: number, roof: number]
const sites: Record<string, Lot> = {
  '0027104': [13, -138.6, 6, 11, 78.89],
  '0051563': [15, -119.56, 9, 14, 83.19],
  '0064127': [8, -119.57, 0, 5, 79.87],
  '0065730': [9, -103.95, 4, 8, 82.16],
  '0035231': [8, -104.03, 0, 5, 79.94],
  '0061588': [18, -85.72, 9, 14, 80.92],
  '0057248': [12, -85.58, 0, 6, 78.96],
  '0058953': [16, -61.69, 9, 15, 77.21],
  '0079538': [14, -53.99, 4, 9, 77.41],
  '0053933': [17, -45.83, 9, 15, 76.4],
  '0087826': [13, -39.73, 4, 10, 72.01],
  '0055430': [19, -39.61, 0, 4, 73.61],
  '0007876': [28, -32.3, 13, 27, 73.51],
  '0040110': [10, -32.05, 2, 9, 68.31],
  '0013703': [4, -26.75, 2, 3, 68.1],
  '0041989': [23, -137.72, 0, 8, 81.02],
  '0052477': [13, -119.49, 2, 8, 77.59],
}
export function upperNextSite(id: string) {
  return Object.hasOwn(sites, id)
}

function gate(w: Wall, x: number, y: number, width: number, h: number, paint = iron) {
  w.face('flat', 0x292725, x - width / 2, y - 0.22, width, h + 0.22, 0.048)
  bars(w, x, y - 0.17, width - 0.11, h + 0.14, paint)
  for (const s of [-1, 1]) w.ledge(paint, x + s * width * 0.5, y + h / 2 - 0.04, 0.087, h + 0.35, 0.112, 0.105)
}
function vent(w: Wall, x: number, y: number, width: number, trim: number) {
  w.face('flat', trim, x - width / 2, y, width, 0.47, 0.039)
  for (let i = 0; i < 4; i++)
    w.face('flat', iron, x - width / 2 + 0.086, y + 0.063 + i * 0.093, width - 0.172, 0.044, 0.068)
}
function sash(w: Wall, x: number, y: number, trim: number) {
  for (const s of [-1, 1]) light(w, x + 0.545 * s, y, 0.94, 1.85, 1, trim)
}
function lintel(w: Wall, x: number, y: number, width: number, rise: number, trim: number) {
  const pt = (i: number) => w.pt(x - width * 0.5 + (i * width) / 12, y + rise * Math.sin((i * Math.PI) / 12), 0.084)
  for (let i = 0; i < 12; i++) w.b.rod(trim, pt(i), pt(i + 1), 0.134, 'matte', 'box')
}

function corner(b: Batch, p: Point[], top: number, parts: Part[], near: boolean) {
  const ring: Point[] = [[-137.79, -211.98], p[11], p[12], [-137.79, -231.69]]
  const w = new Wall(b, ...ring[0], ...ring[1]),
    side = new Wall(b, ...ring[3], ...ring[0])
  const paint = 0xe1be77
  shell(b, parts, ring, 64.5, top, paint)
  for (const x of [1.39, 6.46]) {
    pair(w, parts, near, x, 2.61, 74.56, top, paint, ivoryTrim, 1)
    if (near) sash(w, x < 2 ? 1.84 : 5.52, 72.08, ivory)
  }
  for (const x of [2.13, 8.85, 15.45]) pair(side, parts, near, x, 3.21, 74.56, top, paint, ivoryTrim, 1)
  if (!near) return
  door(w, 8.07, 70.41, 1.06, wood)
  vent(w, 6.13, 70.81, 1.11, ivory)
  light(w, 4.2, 76.11, 1.23, 0.82, 2, ivoryTrim)
  for (const x of [2.25, 5.77, 9.81]) {
    sash(side, x, 71.72, ivory)
    if (x > 4) sash(side, x, 75.46, ivoryTrim)
  }
  light(side, 13.98, 72.38, 0.79, 1.29, 1, ivory)
  light(side, 17.58, 71.91, 0.92, 1.81, 1, ivory)
  door(side, 12.51, 69.21, 1.18, wood)
  door(side, 8.88, 68.39, 0.99, ivoryTrim)
  gate(side, 1.08, 67.89, 1.67, 3.47, grey)
  sash(side, 3.32, 68.68, ivoryTrim)
  sash(side, 5.67, 68.83, ivoryTrim)
  vent(side, 10.6, 69.67, 1.05, ivory)
  vent(side, 15.16, 70.31, 1.05, ivory)
}

function twinGarage(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1])
  const paint = 0xddd3bf
  shell(b, parts, ring, 64.1, top, paint)
  shell(
    b,
    parts,
    [
      [-125.46, -220.42],
      [-122.43, -220.42],
      [-122.43, -222.75],
      [-125.46, -222.75],
    ],
    top,
    84.98,
    grey,
  )
  for (const x of [1.99, 6.33]) pair(w, parts, near, x, 3.51, 73.12, top, paint, ivory, 3, true)
  if (!near) return
  for (const x of [2.38, 5.45]) overhead(w, x, 2.76, 0xddd8cd, 0xb8b2a7, 3, true)
  door(w, 7.97, 70.45, 1.06, iron, ivoryTrim)
  for (let j = 0; j < 3; j++) {
    const y = 73.25 + 3.23 * j
    light(w, 4.16, y + 0.072, 1.09, 2.64, 1, ivoryTrim)
    escapeFlight(panel(w, 0, w.len, 0.91), 4.16, 2.96, y, j === 2 ? 0 : 3.23, j === 1 ? 1 : -1, grey)
  }
}

function broadArch(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1])
  const paint = 0xe3caa6
  const l = 0.84,
    r = 6.51
  const recess = [ring[0], point(w, l, 0), point(w, l, -1.18), point(w, r, -1.18), point(w, r, 0), ...ring.slice(1)]
  shell(b, parts, recess, 64.1, 73.24, paint)
  shell(b, parts, ring, 73.24, top, paint)
  pair(w, parts, near, 4.56, 3.52, 73.48, top, paint, ivory, 2, true)
  if (!near) return
  const inner = panel(w, l, r, -1.18)
  gate(inner, 1.47, 70.23, 1.97, 2.59, grey)
  overhead(inner, 4.15, 2.49, 0xae9577, wood, 1)
  w.ledge(paint, (l + r) / 2, 73.14, r - l, 0.2, 1.19, -0.59)
  lintel(w, (l + r) / 2, 72.54, r - l, 0.57, ivoryTrim)
  for (let i = 0; i < 16; i++) {
    const y = 72.54 + 0.57 * Math.sin(((i + 0.5) * Math.PI) / 16)
    w.face('flat', paint, l + ((r - l) * i) / 16, y, (r - l) / 16 + 0.006, 73.26 - y, 0.027)
  }
  light(w, 1.16, 74.48, 0.56, 1.08, 1, wood)
  light(w, 1.24, 76.97, 1.24, 2.22, 1, wood)
  w.ledge(ivoryTrim, 1.29, 76.9, 2.29, 0.105, 0.68, 0.32)
  railing(w, 1.29, 76.92, 2.29, 0.62, iron)
  shrub(w, 0.46, 0.21, 2.37)
  shrub(w, 6.84, 0.22, 2.28)
}

function roundBays(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean, access?: Access) {
  const paint = 0xe4c999
  const w = stairwell(b, parts, ring, 5.49, 1.94, 3.52, 64.2, 74.04, 71.65, paint, near, access)
  shell(b, parts, ring, 74.04, top, paint)
  for (const x of [1.91, 5.49]) {
    const contour: Point[] = Array.from({ length: 8 }, (_, k) => [
      x - 1.621 * Math.cos((k * Math.PI) / 7),
      1.15 * Math.sin((k * Math.PI) / 7),
    ])
    const faces = bay(w, contour, 74.21, top, paint, parts)
    if (!near) continue
    for (const face of faces) {
      for (const y of [75.14, 78.52]) light(face, face.len / 2, y, face.len - 0.052, 2.28, 1, wood)
      for (const y of [74.23, 74.83, 77.81, 81.92])
        face.ledge(wood, face.len / 2, y, face.len + 0.12, 0.123, 0.241, 0.092)
    }
  }
  if (!near) return
  for (const sub of [panel(w, 0, 4.5, 0), panel(w, 6.48, w.len, 0)]) cladding(sub, 70.28, 71.59, 0xb79265)
  sash(w, 1.91, 72.1, wood)
  light(w, 1.91, 70.33, 2.32, 0.94, 2, wood)
  lintel(w, 5.49, 73.15, 2, 0.78, ivoryTrim)
  for (let i = 0; i < 16; i++) {
    const y = 73.15 + 0.78 * Math.sin(((i + 0.5) * Math.PI) / 16)
    w.face('flat', paint, 4.49 + i / 8, y, 0.128, 74.08 - y, 0.026)
  }
  for (const x of [4.45, 6.52]) w.ledge(ivoryTrim, x, 71.81, 0.18, 3.21, 0.209, 0.095)
}

function blueBrick(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1]),
    paint = 0x91acc7
  shell(b, parts, ring, 64.4, 73.06, 0xac6446)
  shell(b, parts, ring, 73.06, top, paint)
  for (const x of [1.99, 6.24]) pair(w, parts, near, x, 3.33, 73.06, top, paint, ivory)
  if (!near) return
  entryArch(w, 1.14, 1.84, 70.11, 0xb16c50, 0xd8d1c7)
  overhead(w, 4.34, 2.71, 0xd2cbbe, 0xaba89f, 1)
  door(w, 7.11, 70.01, 1.03, ivory, ivoryTrim)
  for (let i = -3; i <= 3; i++)
    b.rod(
      ivory,
      w.pt(1.14, 71.02, 0.183),
      w.pt(1.14 + i * 0.21, 71.47 + 0.41 * Math.cos((i * Math.PI) / 6), 0.183),
      0.031,
    )
}

function amber(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1]),
    paint = 0xe7c286
  shell(b, parts, ring, 65.6, top, paint)
  for (const x of [2.05, 6.42]) pair(w, parts, near, x, 3.28, 73.56, top, paint, wood)
  if (!near) return
  cladding(w, 70.24, top, 0xb28b5a)
  w.ledge(0x89704f, 2.69, 70.56, 5.36, 0.194, 0.18, 0.061)
  light(w, 2.09, 71.34, 2.88, 1.87, 2, wood)
  bars(w, 2.09, 71.32, 2.84, 1.87, grey)
  gate(w, 6.53, 69.07, 1.94, 2.86, grey)
  lintel(w, 6.53, 71.91, 1.97, 0.2, iron)
  vent(w, 4.37, 69.82, 0.91, wood)
}

function westWetmore(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const paint = 0x9c9981,
    w = new Wall(b, ...ring[0], ...ring[1])
  shell(b, parts, ring, 63.2, 69.12, 0xa46b4d)
  shell(b, parts, ring, 69.12, top, paint)
  for (const x of [1.92, 5.94]) {
    pair(w, parts, near, x, 3.49, 72.16, top, paint, ivory)
    if (near) w.ledge(iron, x, 72.02, 0.18, 0.27, 0.21, 0.18)
  }
  if (!near) return
  entryArch(w, 1.92, 2.59, 68.64, ivoryTrim, grey)
  arch(w, 5.94, 69.29, 1.33, 1.51, 0.56, 0.051, ivory, iron)
  bars(w, 5.94, 69.27, 2.54, 1.66, ivory)
  const side = new Wall(b, ...ring[1], ...ring[2])
  for (const x of [3.17, 8.13, 13.74]) for (const y of [69.94, 73.03, 76.41]) light(side, x, y, 1.57, 1.67, 2, ivory)
}

function eastWetmore(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean, access?: Access) {
  const paint = 0xb7b5b0
  const w = stairwell(b, parts, ring, 6.06, 1.91, 3.27, 62.6, 69.56, 67.06, paint, near, access)
  shell(b, parts, ring, 69.56, top, paint)
  for (const x of [2.28, 6.06]) pair(w, parts, near, x, 3.28, 70.34, top, paint, ivory)
  const side = new Wall(b, ...ring.at(-1)!, ...ring[0])
  pair(side, parts, near, 2.42, 3.82, 67.43, top, paint, ivory, 3)
  if (!near) return
  for (const sub of [panel(w, 0, 5.09, 0), panel(w, 7.03, w.len, 0)]) cladding(sub, 66.23, 70.31, grey)
  sash(w, 2.33, 68.09, grey)
  vent(w, 4.12, 66.84, 1.04, ivory)
  for (const x of [5.05, 7.06]) w.ledge(ivory, x, 67.69, 0.16, 3.85, 0.217, 0.092)
  light(w, 6.06, 69.61, 1.92, 0.59, 4, ivory, 0)
  const sideRear = new Wall(b, ...ring[ring.length - 2], ...ring[ring.length - 1])
  for (const y of [68.16, 71.49, 74.97]) light(sideRear, sideRear.len * 0.52, y, 2.01, 1.65, 2)
}

function paleYellow(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1]),
    paint = 0xe7ce8d
  shell(b, parts, ring, 61.26, 66.94, 0xaf7154)
  shell(b, parts, ring, 66.94, top, paint)
  for (const x of [1.72, 5.81]) pair(w, parts, near, x, 3.02, 70.16, top, paint, ivoryTrim)
  if (!near) return
  gate(w, 1.08, 65.43, 1.72, 3.76, iron)
  light(w, 2.87, 67.74, 0.73, 1.31, 1, ivoryTrim)
  light(w, 5.74, 67.41, 2.93, 1.85, 3, ivoryTrim)
  w.ledge(wood, 4.89, 66.96, 5.72, 0.116, 0.226, 0.091)
  overhead(w, 5.96, 2.39, 0xb9925f, 0x867150, 1)
  vent(w, 3.05, 65.93, 0.68, wood)
}

function greenTrim(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1]),
    paint = 0x9ba368,
    trim = 0xdfb35e
  shell(b, parts, ring, 60.47, 65.34, 0x90985b)
  shell(b, parts, ring, 65.34, top, paint)
  for (const x of [2.03, 6.17]) {
    pair(w, parts, near, x, 3.41, 68.86, top, paint, trim)
    if (near) w.ledge(0x964333, x, top - 0.21, 3.63, 0.187, 1.29, 0.559)
  }
  if (!near) return
  gate(w, 2.35, 64.11, 1.54, 3.69, grey)
  gate(w, 6.89, 63.58, 1.27, 1.57, iron)
  lintel(w, 6.89, 65.15, 1.4, 0.19, trim)
  light(w, 6.03, 66.01, 2.41, 1.98, 3, ivoryTrim)
  for (let i = 0; i < 10; i++) {
    const oval = (k: number) =>
      w.pt(0.78 + 0.41 * Math.cos((k * Math.PI) / 5), 66.87 + 0.81 * Math.sin((k * Math.PI) / 5), 0.062)
    b.triangle('flat', iron, w.pt(0.78, 66.87, 0.062), oval(i), oval(i + 1))
    b.rod(wood, oval(i), oval(i + 1), 0.108)
  }
  for (const [start, end] of [
    [0, 1.52],
    [3.18, 7.78],
  ])
    w.ledge(wood, (start + end) / 2, 65.43, end - start, 0.098, 0.169, 0.075)
}

function yellowGreen(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1]),
    paint = 0xe2bc72,
    trim = 0x76836a
  shell(b, parts, ring, 59.46, top, paint)
  for (const x of [1.61, 4.85]) pair(w, parts, near, x, 2.97, 67.12, top, paint, trim, 1)
  if (!near) return
  cladding(w, 65.21, 67.11, 0xc99a56)
  w.face('flat', trim, 0.08, 64.22, 2.14, 2.85, 0.018)
  entryArch(w, 1.17, 1.76, 63.19, trim, grey)
  overhead(w, 3.65, 2.37, 0xc99e5e, trim, 2)
  gate(w, 5.78, 62.31, 0.92, 2.22, grey)
  light(w, 4.13, 65.09, 2.64, 1.87, 2, trim)
}

function iceBlue(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1]),
    paint = 0xc4c9cf
  shell(b, parts, ring, 58.1, top, paint)
  pair(w, parts, near, 4.09, 2.72, 66.96, top, paint, ivory)
  if (!near) return
  cladding(w, 61.74, 73.46, 0x9d9d9a)
  gate(w, 1.19, 62.31, 1.87, 3.18, iron)
  for (const x of [0.19, 2.22]) {
    b.post(ivory, ...w.pt(x, 62.29, 0.186), 3.23, 0.14)
    w.ledge(green, x, 62.53, 0.325, 0.58, 0.32, 0.173)
  }
  sash(w, 4.07, 64.53, ivory)
  vent(w, 4.1, 62.58, 0.99, green)
  for (const y of [67.56, 70.52]) light(w, 1.07, y, 1.06, 1.72, 1, ivory)
}

// The 2025 corner views show a painted floral plinth and new dark
// storefronts in place of the blue canvas awning in the 2021 panorama.
// Abstract color and petal groups on one near-only texture.
function flowerPanel(g: CanvasRenderingContext2D) {
  g.fillStyle = '#e9dfdc'
  g.fillRect(0, 0, 768, 256)
  g.fillStyle = '#58a1b0'
  g.beginPath()
  g.moveTo(0, 252)
  g.bezierCurveTo(105, 75, 244, 265, 362, 142)
  g.quadraticCurveTo(446, 130, 471, 256)
  g.fill()
  for (let k = 0; k < 5; k++) {
    g.strokeStyle = '#c5e0e4'
    g.beginPath()
    g.moveTo(0, 257 - k * 9)
    g.bezierCurveTo(135, 149 - k * 9, 220, 303 - k * 9, 363, 201 - k * 9)
    g.quadraticCurveTo(417, 179 - k * 8, 448, 256)
    g.stroke()
  }
  const flower = (x: number, y: number, r: number, paint: string, shade: string) => {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + j * 0.37,
          s = r * (1 - j * 0.28)
        g.fillStyle = j % 2 ? shade : paint
        g.beginPath()
        g.ellipse(x + s * 0.54 * Math.cos(a), y + s * 0.54 * Math.sin(a), s * 0.56, s * 0.275, a, 0, 2 * Math.PI)
        g.fill()
      }
  }
  flower(655, 60, 64, '#ae4b43', '#d18461')
  flower(392, 93, 51, '#cb7780', '#e0aeab')
  flower(315, 103, 29, '#ac4e5a', '#d68b8d')
  flower(544, 19, 32, '#dad0a3', '#bc9d68')
  flower(266, 34, 24, '#415978', '#7594a1')
  flower(38, 99, 36, '#415978', '#758eaf')
  for (const [x, y, r, fill] of [
    [195, 87, 76, '#deb3ae'],
    [690, 175, 39, '#ad6241'],
  ] as const) {
    g.fillStyle = fill
    g.beginPath()
    g.arc(x, y, r, 0, 2 * Math.PI)
    g.fill()
  }
}

function paintedCorner(
  b: Batch,
  p: Point[],
  top: number,
  parts: Part[],
  near: boolean,
  owned: MeshLambertMaterial[],
  access?: Access,
) {
  const ring: Point[] = [[-10.78, -211.49], [-10.8, -232.38], p[0], [-32.04, -211.53]]
  const w = stairwell(b, parts, ring, 19.67, 1.67, 2.58, 53.3, 59.86, 57.28, 0x343334, near, access)
  const paint = 0x969ca6
  // The slot between the Clay wings is covered at the sidewalk. The
  // roof steps down over the lightwell and up at its north end.
  shell(b, parts, ring, 59.86, 63.79, paint)
  shell(b, parts, [...ring, [-22.84, -211.51], p[5], p[6], [-20.56, -211.51]], 63.79, top, paint)
  shell(
    b,
    parts,
    [
      [-22.69, -227.95],
      [-20.28, -227.95],
      [-20.28, -230.57],
      [-22.69, -230.57],
    ],
    top,
    76.5,
    grey,
  )
  const clay = new Wall(b, ...ring[3], ...ring[0])
  for (const x of [1.96, 6.5, 10.52, 14.79, 18.9])
    pair(w, parts, near, x, 3.31, x < 8 ? 63.71 : 59.86, top, 0xd4d6da, grey, x < 8 ? 3 : 4, true)
  for (const x of [1.82, 7.39, 13.37, 19.03]) pair(clay, parts, near, x, 3.39, 63.79, top, 0xd4d6da, grey, 3, true)
  if (!near) return
  if (typeof document !== 'undefined') {
    const key = artwork(b, 'powell-floral', 768, 256, flowerPanel)
    owned.push(b.materials[key] as MeshLambertMaterial)
    clay.face(key, 0xffffff, 0, 58.81, clay.len, 4.98, 0.017)
    w.face(key, 0xffffff, 0, 57.91, 8.31, 5.81, 0.016)
  }
  clay.face('flat', iron, 11.31, 58.22, 9.88, 1.44, 0.023)
  door(clay, 1.19, 61.19, 1.01, iron, grey)
  light(clay, 2.83, 61.21, 1.71, 2.04, 1, iron, 0)
  bars(clay, 2.83, 61.21, 1.71, 2.04, grey)
  door(clay, 5.12, 60.82, 1.41, iron, grey)
  light(clay, 7.71, 61.61, 2.07, 1.39, 2, iron, 0)
  bars(clay, 7.71, 61.61, 2.07, 1.39, grey)
  light(clay, 13.95, 59.53, 3.76, 2.88, 2, iron, 0.59)
  door(clay, 19.53, 58.88, 1.47, iron, iron)
  for (const x of [4.66, 16.23])
    for (let j = 0; j < 3; j++) {
      const y = 64.01 + j * 3.05
      light(clay, x, y + 0.09, 1.33, 2.48, 1, grey)
      escapeFlight(clay, x, 2.21, y, j === 2 ? 0 : 3.05, j === 1 ? -1 : 1, grey)
    }
  light(w, 3.84, 58.15, 3.81, 3.72, 2, iron, 0.67)
  w.ledge(iron, 3.84, 60.62, 3.89, 0.13, 0.82, 0.39)
  for (let i = 0; i < 3; i++) {
    const x = 9.96 + i * 3.57
    const y = 57.87 - i * 0.48
    light(w, x, y, 3.05, 59.64 - y, 2, iron, 0)
  }
  for (const y of [64.46, 67.62, 70.78]) light(w, 4.19, y, 0.82, 1.67, 1, grey)
  w.ledge(iron, 13.68, 59.72, 10.26, 0.16, 1.36, 0.62)
}

function pairedShop(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean, access?: Access) {
  const paint = 0xb6a194
  const w = stairwell(b, parts, ring, 1.58, 2.24, 2.41, 53.42, 59.1, 56.91, paint, near, access)
  shell(b, parts, ring, 59.1, top, paint)
  for (const x of [1.66, 5.83]) {
    const face = bay(
      w,
      [
        [x - 1.53, 0],
        [x - 1.53, 0.97],
        [x + 1.53, 0.97],
        [x + 1.53, 0],
      ],
      59.23,
      top,
      paint,
      parts,
    )[1]
    if (!near) continue
    for (const y of [59.4, 63.57]) {
      face.ledge(wood, 1.53, y + 0.52, 3.14, 1.05, 0.13, 0.068)
      face.face('flat', ivoryTrim, 0.18, y + 0.19, 2.7, 0.69, 0.146)
      for (const s of [-1, 1])
        b.rod(wood, face.pt(0.28, y + 0.537 + s * 0.25, 0.191), face.pt(2.78, y + 0.537 - s * 0.25, 0.191), 0.049)
      sash(face, 1.53, y + 1.27, iron)
    }
    for (let i = -3; i <= 3; i++)
      b.rod(wood, w.pt(x + i * 0.39, 58.96, 0.019), w.pt(x + i * 0.39, 59.25, 0.88), 0.135, 'matte', 'box')
    face.ledge(wood, 1.53, top - 0.21, 3.37, 0.36, 0.416, 0.21)
  }
  if (!near) return
  cladding(panel(w, 0.07, w.len - 0.06, 0), 59.28, top, 0x806f66)
  const back = panel(w, 0.46, 2.7, -2.41)
  for (const x of [0.58, 1.66]) {
    back.face('flat', green, x - 0.524, 56.91, 1.04, 2.05, 0.208)
    back.face('flat', iron, x - 0.426, 58.51, 0.85, 0.36, 0.22)
  }
  door(w, 3.92, 55.92, 1.12, wood)
  w.face('flat', 0x9e7b55, 4.62, 56.66, 2.47, 1.89, 0.052)
  for (let i = 0; i < 4; i++) w.ledge(wood, 4.64 + 0.797 * i, 57.62, 0.042, 1.86, 0.05, 0.08)
  w.ledge(wood, 5.26, 58.61, 3.67, 0.18, 0.72, 0.329)
}

function brickRow(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1]),
    paint = 0xb6816d
  shell(b, parts, ring, 51.63, top, paint)
  for (const x of [1.77, 9.05, 16.35]) pair(w, parts, near, x, 3.42, 58.12, top, 0xe3aa93, green, 3)
  if (!near) return
  for (const x of [5.39, 12.74])
    for (let j = 0; j < 3; j++) {
      const y = 58.38 + j * 3.17
      for (const s of [-1, 1]) light(w, x + s * 0.84, y + 0.28, 0.91, 1.94, 1, green)
      escapeFlight(w, x - 0.42, 2.46, y, j === 2 ? 0 : 3.17, j === 1 ? -1 : 1, 0xb6836e)
    }
  entryArch(w, 1.62, 1.84, 55.33, 0xa6725a)
  for (const x of [5.67, 11.07]) {
    overhead(w, x, 2.26, 0x98646e, 0x8a5c5a, 1)
    lintel(w, x, b.at(...point(w, x, 0.17)) + 2.36, 2.39, 0.45, 0x885748)
  }
  gate(w, 16.96, 54.09, 0.94, 1.79, wood)
  w.ledge(green, w.len / 2, top - 0.26, w.len + 0.24, 0.29, 0.51, 0.27)
}

function mason(b: Batch, ring: Point[], top: number, parts: Part[], near: boolean, south: boolean) {
  const w = new Wall(b, ...ring[0], ...ring[1]),
    trim = south ? green : grey
  const paint = south ? 0xe3d8bd : 0xd6c9ba
  const low = south ? 71.46 : 70.12
  if (south) {
    const opening = [
      ring[0],
      point(w, 3.26, 0),
      point(w, 3.26, -1.29),
      point(w, 5.72, -1.29),
      point(w, 5.72, 0),
      ...ring.slice(1),
    ]
    shell(b, parts, opening, 62.8, 69.42, paint)
    shell(b, parts, ring, 69.42, top, paint)
  } else shell(b, parts, ring, 62.8, top, paint)
  const corners = south ? [1.67, 7.45] : [1.73, 5.77]
  for (const x of corners) pair(w, parts, near, x, 3.03, low, top, paint, trim, south ? 3 : 2)
  if (!near) return
  if (south) {
    w.ledge(0xbeb29c, 4.49, 69.33, 3.31, 0.29, 1.68, -0.45)
    gate(panel(w, 3.26, 5.72, -1.29), 1.22, 66.96, 2.11, 2.16, grey)
    for (const x of corners) sash(w, x, 68.58, green)
    for (let j = 0; j < 3; j++) {
      const y = 71.68 + 3.06 * j
      light(w, 4.51, y + 0.44, 0.99, 1.72, 2, ivory)
      escapeFlight(w, 4.51, 2.65, y, j === 2 ? 0 : 3.06, j === 1 ? 1 : -1, grey)
    }
    w.face('flat', 0x28342e, 0.41, 65.99, 0.77, 2.29, 0.038)
    vent(w, 2.36, 67.11, 1.07, green)
  } else {
    sash(w, 1.82, 67.52, grey)
    gate(w, 5.06, 66.04, 2.05, 3.11, iron)
    vent(w, 6.77, 66.64, 0.73, grey)
    light(w, 6.81, 68.34, 0.43, 0.72, 1, grey)
    light(w, 1.88, 65.27, 2.05, 1.08, 2, grey)
    bars(w, 1.88, 65.22, 2.04, 1.15, grey)
    const side = new Wall(b, ...ring.at(-1)!, ...ring[0])
    for (const x of [4.71, 10.66, 15.29]) for (const y of [67.41, 70.86, 74.15]) light(side, x, y, 1.74, 1.66, 2, grey)
  }
}

export function upperNext(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
  access?: Access,
): Part[] | undefined {
  if (!upperNextSite(lot.id)) return
  const [count, firstX, start, end, top] = sites[lot.id]
  const p = lot.p
  if (count !== p.length || firstX !== p[0][0]) return
  const ring = [p[start], ...p.slice(end), ...p.slice(0, start)]
  const parts: Part[] = []
  switch (lot.id) {
    case '0007876':
      paintedCorner(b, p, top, parts, near, owned, access)
      break
    case '0040110':
      pairedShop(b, [p[2], [-10.69, -240.06], p[0], p[1]], top, parts, near, access)
      break
    case '0013703':
      brickRow(b, ring, top, parts, near)
      break
    case '0041989':
    case '0052477':
      mason(b, ring, top, parts, near, lot.id === '0041989')
      break
    case '0027104':
      corner(b, p, top, parts, near)
      break
    case '0051563':
      twinGarage(b, ring, top, parts, near)
      break
    case '0064127':
      broadArch(b, ring, top, parts, near)
      break
    case '0065730':
      roundBays(b, ring, top, parts, near, access)
      break
    case '0035231':
      blueBrick(b, ring, top, parts, near)
      break
    case '0061588':
      amber(b, ring, top, parts, near)
      break
    case '0057248':
      westWetmore(b, ring, top, parts, near)
      break
    case '0058953':
      eastWetmore(b, ring, top, parts, near, access)
      break
    case '0079538':
      paleYellow(b, ring, top, parts, near)
      break
    case '0053933':
      greenTrim(b, ring, top, parts, near)
      break
    case '0087826':
      yellowGreen(b, ring, top, parts, near)
      break
    case '0055430':
      iceBlue(b, ring, top, parts, near)
      break
  }
  return recordProfile(lot, parts)
}
