// North of the Clay frontages. Distances on Washington increase uphill
// (west), on Powell north, and on Mason south toward Clay.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, ivory, panel, point, shell, shrub, type Part } from './houseDetails'
import { bars, door, entryArch, escapeFlight, light, overhead, pair, stairwell } from './clayEast'
import { sign } from './surveyDetails'
import { recordProfile } from './surveyLevels'
import type { Access } from './portalSteps'

const greySteel = 0x797876,
  cream = 0xe1d0b3,
  gold = 0xd7a75d,
  slate = 0x585858,
  iron = 0x323136,
  brown = 0x825a43,
  taupe = 0xb9ad9d

// Vertices in the survey include upper rooms which overhang the street.
// Replace the span between start and end with the wall at sidewalk level.
type Lot = [vertices: number, firstX: number, start: number, end: number, roof: number]
const sites: Record<string, Lot> = {
  '0071057': [14, -23.98, 7, 10, 65.89],
  '0100147': [4, -10.28, 0, 1, 62.46],
  '0092471': [4, -10.37, 0, 1, 60.72],
  '0107380': [4, -29.77, 2, 3, 61.14],
  '0017882': [4, -10.54, 0, 1, 61.35],
  '0048431': [13, -139.15, 0, 6, 75.77],
  '0021637': [26, -113.01, 13, 18, 74.97],
  '0013584': [10, -125.42, 0, 1, 71.34],
  '0019613': [16, -112.77, 0, 5, 70.59],
  '0017763': [20, -103.83, 0, 7, 69.62],
  '0030140': [17, -95.94, 0, 4, 66.67],
  '0008831': [12, -95.91, 2, 3, 67.74],
  '0046157': [12, -61.84, 0, 5, 66.38],
  '0048529': [11, -61.93, 6, 10, 65.6],
  '0122539': [6, -53.29, 2, 5, 61.9],
  '0116390': [10, -41.2, 1, 6, 62.23],
  '0125998': [4, -35.12, 1, 2, 61.49],
  '0096540': [4, -95.77, 1, 2, 71.55],
}
export function upperMoreSite(id: string) {
  return Object.hasOwn(sites, id)
}

type Front = { w: Wall; ring: Point[]; top: number; parts: Part[]; near: boolean; access?: Access }
function body({ w, ring, top, parts }: Front, base: number, paint: number, breakAt?: number, lower = paint) {
  if (breakAt !== undefined) shell(w.b, parts, ring, base, breakAt, lower)
  shell(w.b, parts, ring, breakAt ?? base, top, paint)
}
function cap({ w, parts, top }: Front, x: number, z: number, width: number, depth: number, high: number) {
  shell(
    w.b,
    parts,
    [
      [x, z],
      [x + width, z],
      [x + width, z - depth],
      [x, z - depth],
    ],
    top,
    high,
    taupe,
  )
}
function ground(w: Wall, x: number) {
  return w.b.at(...point(w, x, 0.18))
}
function gate(w: Wall, x: number, span: number, high: number, paint = iron) {
  const y = ground(w, x) - 0.25
  w.face('flat', 0x232124, x - span / 2, y, span, high - y, 0.034)
  bars(w, x, y, span - 0.12, high - y, paint)
  for (const s of [-1, 1]) w.ledge(paint, x + s * span * 0.5, (y + high) * 0.5, 0.091, high - y + 0.08, 0.16, 0.088)
}
function cornice(w: Wall, top: number, paint: number, depth = 0.45) {
  w.ledge(paint, w.len / 2, top - 0.14, w.len + 0.17, 0.27, depth, depth * 0.42)
  const n = Math.floor(w.len / 0.48)
  for (let i = 0; i < n; i++)
    w.ledge(paint, (w.len * (i + 0.5)) / n, top - 0.36, 0.12, 0.19, depth * 0.71, depth * 0.34)
}
function curve(w: Wall, x: number, width: number, y: number, rise: number, paint: number, fill?: number) {
  const pt = (k: number) =>
    w.pt(x - (Math.cos((k * Math.PI) / 12) * width) / 2, y + rise * Math.sin((k * Math.PI) / 12), 0.14)
  for (let i = 0; i < 12; i++) {
    w.b.rod(paint, pt(i), pt(i + 1), 0.146, 'matte', 'box')
    if (fill !== undefined) w.b.triangle('flat', fill, w.pt(x, y, 0.14), pt(i + 1), pt(i))
  }
}
function escape(w: Wall, x: number, width: number, base: number, pitch: number, paint: number, floors = 3) {
  for (let i = 0; i < floors; i++)
    escapeFlight(w, x, width, base + pitch * i, i === floors - 1 ? 0 : pitch, i % 2 ? 1 : -1, paint)
}
function doubleLight(w: Wall, x: number, y: number, width: number, h: number, paint = ivory) {
  for (const s of [-1, 1]) light(w, x + s * width * 0.25, y, width * 0.47, h, 1, paint)
}
function roundRoom({ w, parts, near, top }: Front, x: number, width: number, low: number, paint: number, trim: number) {
  const profile: Point[] = Array.from({ length: 6 }, (_, k) => [
    x - width * 0.5 * Math.cos((k * Math.PI) / 5),
    0.99 * Math.sin((k * Math.PI) / 5),
  ])
  const faces = bay(w, profile, low, top, paint, parts)
  if (!near) return
  for (const [n, face] of faces.entries()) {
    if (n > 0 && n < 4)
      for (const y of [low + 0.59, (low + top) * 0.5 + 0.46])
        light(face, face.len / 2, y, face.len - 0.16, 1.91, 1, trim)
    for (const y of [low + 0.24, (low + top) * 0.5 + 0.12, top - 0.14])
      face.ledge(trim, face.len / 2, y, face.len + 0.08, 0.097, 0.23, 0.088)
  }
}

function vermilion(f: Front) {
  const { w, top, near, parts } = f
  const red = 0xc75f51
  body(f, 49.7, red)
  for (const x of [1.88, 5.91]) {
    pair(w, parts, near, x, 3.34, 59.21, top, red, gold)
    if (!near) continue
    for (const s of [-1, 1])
      w.b.rod(0x964b3f, w.pt(x, top + 0.27, 1.05), w.pt(x + s * 1.73, top - 0.07, 1.05), 0.19, 'matte', 'box')
  }
  if (!near) return
  escape(w, 3.88, 1.88, 59.26, 3.33, 0x9f493e, 2)
  door(w, 0.89, 53.86, 0.92, cream, taupe)
  overhead(w, 3.04, 2.41, gold, 0xb28149, 2)
  light(w, 2.52, 57.03, 3.13, 1.28, 3, gold)
  curve(w, 2.52, 3.13, 58.31, 0.52, gold, 0x49575a)
  gate(w, 6.15, 2.37, 58.07, slate)
  curve(w, 6.15, 2.37, 58.07, 0.68, 0xa24c38, 0x272528)
  w.ledge(iron, 6.15, 56.83, 2.44, 0.12, 0.21, 0.09)
}
function redFascia(f: Front, owned: MeshLambertMaterial[]) {
  const { w, near, parts, top } = f
  body(f, 49.6, 0xbb5648, 56.18, 0xb79571)
  pair(w, parts, near, 4.03, 3.34, 56.29, top, 0xc05e4c, ivory)
  cap(f, -22.31, -266.55, 2.14, 1.66, 64.42)
  if (!near) return
  cornice(w, top, gold, 0.77)
  for (const y of [56.81, 59.54]) light(w, 1.34, y, 1.03, 2.04, 1, ivory)
  w.ledge(0xa2443b, 3.04, 55.86, 6.12, 0.96, 0.63, 0.29)
  // The five characters are painted right to left on the fascia.
  sign(w, owned, '社道佛善至', '#e3bd69', 3.04, 55.54, 5.41, 0.67, 0.624)
  for (const x of [0.77, 3.29]) light(w, x, 53.34, 0.81, 1.62, 1, gold, 0)
  door(w, 2.02, 52.82, 1.19, iron, brown)
  door(w, 5.11, 52.38, 1.26, brown, gold)
}
function yellowFascia(f: Front, owned: MeshLambertMaterial[]) {
  const { w, near, parts, top } = f
  body(f, 48.46, 0xd3c4ac)
  pair(w, parts, near, 1.82, 3.11, 57.34, top, cream, taupe, 1)
  if (!near) return
  cornice(w, top, cream)
  light(w, 4.67, 58.09, 1.23, 1.91, 1, taupe)
  for (const x of [1.05, 3.41]) light(w, x, 55.67, 1.21, 1.17, 2, slate, 0)
  w.ledge(0xdec05e, 2.47, 55.06, 4.99, 0.95, 0.39, 0.17)
  sign(w, owned, 'Harmony MASSAGE', '#36291e', 2.47, 54.77, 4.59, 0.61, 0.388)
  for (const x of [1.04, 3.87]) light(w, x, 52.15, 1.71, 2.41, 2, ivory, 0)
  door(w, 2.48, 52.06, 1.12, 0x7d8d8f, ivory)
  gate(w, 5.49, 0.89, 54.41, slate)
}

// Two registered lots share a continuous brick upper facade and cornice.
// The three ground-floor shops change height along the cable tracks.
function brickShops(f: Front, owned: MeshLambertMaterial[], corner: boolean) {
  const { w, ring, top, near } = f
  const brick = 0x93604b,
    trim = 0xb99477
  body(f, 46.79, brick, 54.27, corner ? 0x936849 : 0x483d38)
  if (!near) return
  cornice(w, 61.91, trim, 0.82)
  w.ledge(trim, w.len / 2, 61.48, w.len, 0.77, 0.14, 0.031)
  w.ledge(taupe, w.len / 2, 54.35, w.len, 0.18, 0.31, 0.132)
  const upper = (face: Wall, x: number, width: number) => {
    for (const y of [54.91, 58.13]) {
      light(face, x, y, width, 1.92, width > 1.45 ? 3 : 1, trim)
      curve(face, x, width + 0.08, y + 1.98, 0.14, brown)
    }
  }
  const stairs = corner ? 5.29 : 1.46
  for (const [x, width] of corner
    ? [
        [1.74, 1.87],
        [5.69, 1.91],
        [9.92, 2.13],
      ]
    : [
        [1.46, 2.09],
        [4.69, 0.91],
      ])
    upper(w, x, width)
  escape(w, stairs, 2.51, 54.66, 3.25, trim, 2)
  for (const s of [-1, 1]) w.ledge(slate, stairs + 0.21 + s * 0.25, 60.51, 0.05, 5.34, 0.053, 1.03)
  for (let j = 0; j < 15; j++) w.ledge(slate, stairs + 0.21, 58.12 + j * 0.34, 0.55, 0.038, 0.056, 1.03)
  if (!corner) {
    w.ledge(iron, 2.92, 53.97, 5.81, 0.78, 0.54, 0.24)
    sign(w, owned, 'RURAL Ramen Bar', '#eeeae6', 2.86, 53.74, 5.32, 0.48, 0.526)
    for (const x of [1.05, 4.75]) light(w, x, 51.36, 1.93, 2.24, 2, iron, 0)
    door(w, 2.91, 51.29, 1.48, iron, slate)
    return
  }
  const washington = new Wall(w.b, ...ring[1], ...ring[2]),
    codman = new Wall(w.b, ...ring[2], ...ring[3])
  for (const x of [2.26, 5.71, 8.31, 10.77, 13.65, 16.94]) upper(washington, x, x < 3 || x > 16 ? 2.13 : 0.95)
  for (const face of [washington, codman]) {
    cornice(face, 61.91, trim, 0.79)
    face.ledge(trim, face.len / 2, 61.48, face.len, 0.77, 0.16, 0.04)
    face.ledge(taupe, face.len / 2, 54.35, face.len, 0.18, 0.32, 0.14)
  }
  for (const [x, y, span] of [
    [2.8, 53.79, 5.52],
    [9.25, 52.99, 5.73],
  ]) {
    w.ledge(0x315477, x, y, span, 1.05, 0.53, 0.21)
    const h = y - 3.24
    door(w, x + (x < 4 ? -1.81 : 1.61), h, 1.42, iron, brown)
    const center = x + (x < 4 ? 0.81 : -0.89)
    light(w, center, h + 0.68, 3.28, 1.91, 2, slate, 0)
    bars(w, center, h + 0.68, 3.25, 1.91, greySteel)
  }
  sign(w, owned, 'CABLE CAR CORNER', '#eeeae3', 9.28, 52.87, 4.73, 0.42, 0.49)
  washington.ledge(0x315477, 1.91, 53.14, 3.31, 0.94, 0.51, 0.212)
  const cornerSign = 'survey-sign-CABLE CAR CORNER'
  if (w.b.materials[cornerSign]) washington.face(cornerSign, 0xffffff, 0.45, 53.01, 2.9, 0.36, 0.48)
  light(washington, 1.91, 50.85, 2.64, 1.76, 2, slate)
  bars(washington, 1.91, 50.85, 2.64, 1.76, iron)
  gate(washington, 12.25, 2.79, 53.58, greySteel)
  for (const x of [8.39, 10.02, 14.75, 17.94]) light(washington, x, 51.77, 0.88, 1.54, 1, brown)
  codman.face('flat', cream, 0, 48.63, codman.len, 5.64, 0.011)
  for (const x of [1.39, 4.61, 7.33, 10.53]) {
    upper(codman, x, 1.11)
    light(codman, x, 52.46, 0.84, 0.94, 1, brown)
  }
  door(codman, 6.09, 52.46, 1.03, brown, taupe)
}

function shephard(f: Front) {
  const { w, parts, ring, near, top } = f
  body(f, 59.38, 0xdddcd9, 65.84, 0x687079)
  for (const x of [2.01, 6.34]) {
    pair(w, parts, near, x, 3.61, 68.07, top, 0xe2ded5, taupe, 2, true)
    if (near) {
      w.ledge(cream, x, 68.11, 3.74, 0.29, 1.31, 0.53)
      for (const s of [-1, 1]) w.ledge(taupe, x + s * 1.07, 68.49, 0.66, 0.34, 0.13, 1.08)
    }
  }
  if (!near) return
  gate(w, 2.04, 1.98, 67.16, greySteel)
  for (const s of [-1, 1]) w.ledge(cream, 2.04 + s * 1.04, 65.63, 0.18, 3.31, 0.22, 0.07)
  curve(w, 2.04, 2.07, 67.16, 0.22, cream, iron)
  w.ledge(cream, 2.04, 67.34, 0.47, 0.47, 0.22, 0.13)
  overhead(w, 6.31, 2.68, 0xc9c6bc, greySteel, 3, true)
  light(w, 6.31, 67.03, 2.32, 0.81, 3, cream, 0.76)
  w.face('flat', iron, 4.13, 64.51, 0.27, 0.31, 0.034)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const x of [3.42, 7.18, 11.93, 14.74]) {
    for (const y of [69.04, 72.57]) light(side, x, y, 0.99, 1.73, 1, taupe)
    if (x > 6) light(side, x, 66.31, 1.22, 1.56, 1, taupe)
  }
  for (const y of [65.84, 67.89, 68.08, 68.33]) side.ledge(taupe, side.len / 2, y, side.len, 0.084, 0.15, 0.05)
}
function barredMason(f: Front) {
  const { w, near, parts, top } = f
  body(f, 58.17, 0xddd0bf, 64.79, 0xb4ada5)
  for (const x of [1.88, 6.99]) {
    pair(w, parts, near, x, 3.47, 66.23, top, 0xe1d6c7, ivory, 3)
    if (near) {
      const y = x < 4 ? 63.95 : 64.29
      light(w, x, y, 1.68, 1.67, 2, greySteel)
      bars(w, x, y, 1.68, 1.66, slate)
    }
  }
  if (!near) return
  cornice(w, top, cream)
  gate(w, 4.49, 2.09, 65.03, iron)
  w.ledge(cream, 4.49, 65.11, 2.76, 0.24, 0.27, 0.095)
  for (const s of [-1, 1]) w.ledge(cream, 4.49 + s * 1.14, 63.78, 0.17, 2.57, 0.15, 0.064)
  w.face('flat', slate, 1.41, 62.55, 0.95, 0.47, 0.046)
  for (const y of [66.42, 69.42, 72.46]) light(w, 4.49, y, 1.28, 1.67, 2, ivory)
}

// The stair ends behind the elevation. Cover the opening only at lintel
// height so the walker can climb the flight to the inner door.
function steps(
  f: Front,
  x: number,
  width: number,
  depth: number,
  base: number,
  floor: number,
  ceiling: number,
  paint: number,
  lower = paint,
) {
  const { w, parts, ring, top, near, access } = f
  stairwell(w.b, parts, ring, x, width, depth, base, ceiling, floor, lower, near, access)
  shell(w.b, parts, ring, ceiling, top, paint)
}
function stairArch(w: Wall, x: number, width: number, ceiling: number, rise: number, paint: number, trim: number) {
  const p = (k: number) =>
    w.pt(x - width * 0.5 * Math.cos((k * Math.PI) / 16), ceiling - rise + rise * Math.sin((k * Math.PI) / 16), 0.038)
  for (let k = 0; k < 16; k++) {
    const a = p(k),
      b = p(k + 1)
    w.b.quad('flat', paint, a, b, [b[0], ceiling + 0.05, b[2]], [a[0], ceiling + 0.05, a[2]])
    w.b.rod(trim, a, b, 0.17, 'matte', 'box')
  }
  for (const s of [-1, 1]) {
    const u = x + s * width * 0.5,
      bottom = ground(w, u) - 0.21,
      high = ceiling - rise
    w.ledge(trim, u, (high + bottom) / 2, 0.172, high - bottom, 0.22, 0.062)
  }
}
function washingtonCorner(f: Front) {
  const { w, parts, near, top, ring } = f
  const paint = 0xdac6ac
  steps(f, 1.69, 2.13, 3.21, 55.44, 59.42, 62.12, paint)
  // The uphill wing on Mason turns the corner of the inner court.
  shell(
    w.b,
    parts,
    [
      [-138.53, -280.23],
      ring[2],
      ring[3],
      ring[4],
      ring[5],
      ring[6],
      ring[7],
      [-126.95, -287.29],
      [-130.66, -287.29],
      [-130.66, -280.99],
      [-135.41, -280.99],
      [-135.41, -280.23],
    ],
    top,
    74.12,
    paint,
  )
  shell(
    w.b,
    parts,
    [
      [-132.91, -276.94],
      [-130.46, -276.94],
      [-130.46, -279.96],
      [-132.91, -279.96],
    ],
    74.12,
    75.21,
    taupe,
  )
  for (const x of [1.89, 11.15]) pair(w, parts, near, x, 3.69, 62.29, top, paint, cream, 3)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  pair(side, parts, near, 8.66, 3.54, 62.29, top, paint, cream, 3)
  pair(side, parts, near, 18.94, 3.64, 65.11, 74.12, paint, cream, 3)
  if (!near) return
  stairArch(w, 1.69, 2.13, 62.12, 0.96, paint, cream)
  for (const x of [4.14, 7.25, 11.86]) light(w, x, 59.35, 1.64, 1.83, 2, ivory)
  door(w, 9.34, 58.82, 1.08, slate, taupe)
  for (const x of [5.59, 7.71]) for (const y of [62.92, 65.81, 68.7]) light(w, x, y, 1.25, 1.8, 1, cream)
  escape(w, 6.61, 3.91, 62.52, 2.91, taupe)
  for (const x of [1.71, 4.26, 11.48, 13.96]) {
    for (const y of [62.89, 65.81, 68.7]) light(side, x, y, 1.06, 1.73, 1, cream)
    if (x < 5) light(side, x, 59.84, 1.44, 1.76, 2, ivory, 0.72)
  }
  light(side, 8.54, 60.4, 2.31, 1.51, 3, ivory)
  light(side, 14.84, 61.23, 1.94, 1.52, 2, ivory)
  door(side, 11.62, 60.1, 0.92, taupe, cream)
  escape(side, 11.91, 3.76, 62.42, 2.93, taupe)
  door(side, 17.47, 61.19, 1.17, iron, taupe)
  for (const x of [19.11, 21.27]) light(side, x, 62.2, 1.66, 1.89, 2, ivory)
  side.ledge(taupe, 5.29, 62.21, 10.58, 0.16, 0.25, 0.088)
}
function threeGarages(f: Front) {
  const { w, parts, top, near } = f
  const paint = 0xd2c5ad
  steps(f, 11.34, 1.69, 2.47, 54.26, 58.56, 61.18, paint, 0xb8a58f)
  for (const x of [3.73, 8.79]) pair(w, parts, near, x, 3.42, 61.45, top, paint, cream, 3)
  cap(f, -119.83, -285.27, 3.16, 1.96, 72.31)
  if (!near) return
  stairArch(w, 11.34, 1.69, 61.18, 0.94, paint, cream)
  w.ledge(cream, 11.34, 61.22, 0.41, 0.49, 0.22, 0.142)
  door(w, 0.79, 57.22, 0.81, taupe, cream)
  for (const x of [2.78, 5.96, 9.03]) overhead(w, x, 2.54, 0xb9a38d, 0xa5927e, 1)
  for (const x of [1.11, 6.36, 11.54]) for (const y of [62.01, 65.07, 68.14]) light(w, x, y, 1.09, 1.71, 1, ivory)
  escape(w, 6.29, 3.75, 61.68, 3.06, taupe)
}
function ornamental(f: Front) {
  const { w, parts, top, near } = f
  const paint = 0xc6a891
  steps(f, 7.19, 1.98, 2.35, 53.06, 57.44, 59.71, paint, 0x946e53)
  cap(f, -108.23, -279.74, 2.02, 3.23, 72.16)
  for (const x of [2.07, 6.91]) {
    pair(w, parts, near, x, 3.62, 59.89, top, paint, brown, 3)
    if (!near) continue
    for (const y of [60.01, 63.23, 66.46]) {
      w.ledge(taupe, x, y, 2.14, 0.25, 0.32, 1.03)
      for (const s of [-1, 0, 1]) w.ledge(cream, x + s * 0.57, y + 0.12, 0.21, 0.26, 0.15, 1.23)
    }
  }
  if (!near) return
  door(w, 0.92, 56.56, 0.84, brown, taupe)
  overhead(w, 3.62, 3.57, 0xb59d8b, 0x9c7c65, 3, true)
  w.ledge(brown, 3.62, 59.17, 3.94, 0.17, 0.21, 0.073)
  for (const y of [60.43, 63.66, 66.86]) light(w, 4.47, y, 1.11, 1.89, 1, ivory)
  escape(w, 4.46, 3.12, 60.21, 3.16, greySteel)
}
function bandedStair(f: Front) {
  const { w, near } = f
  const paint = 0xe1d4bf
  steps(f, 1.37, 1.96, 2.76, 52.67, 56.71, 59.27, paint)
  for (const x of [1.97, 5.95]) roundRoom(f, x, 3.54, 59.49, paint, taupe)
  cap(f, -102.65, -278.16, 2.03, 3.48, 68.65)
  if (!near) return
  stairArch(w, 1.37, 1.96, 59.27, 0.44, paint, cream)
  for (const x of [0.37, 2.37])
    for (let k = 0; k < 4; k++) w.ledge(0xb49577, x, 56.25 + 0.73 * k, 0.39, 0.35, 0.17, 0.128)
  for (const [x, width] of [
    [3.04, 0.68],
    [4.94, 2.09],
  ]) {
    light(w, x, 57.01, width, 1.74, width > 1 ? 2 : 1, taupe)
    bars(w, x, 57.01, width, 1.71, slate)
  }
  door(w, 7.16, 56.45, 0.87, taupe, cream)
}

function whiteCorner(f: Front) {
  const { w, ring, near, parts, top } = f
  const paint = 0xe0dfdb,
    trim = 0x818b88
  // Two covered passages open at grade between the three garage doors.
  const base: Point[] = [ring[0]]
  for (const [l, r] of [
    [0.87, 2.44],
    [7.52, 9.76],
  ])
    base.push(point(w, l, 0), point(w, l, -1.69), point(w, r, -1.69), point(w, r, 0))
  shell(w.b, parts, [...base, ...ring.slice(1)], 51.26, 57.91, paint)
  shell(w.b, parts, ring, 57.91, top, paint)
  cap(f, -85.04, -279.58, 1.95, 2.33, 69.13)
  for (const x of [2.12, 6.19, 12.35, 16.42]) pair(w, parts, near, x, 3.42, 58.21, top, paint, trim, 3)
  if (!near) return
  for (const [l, r] of [
    [0.87, 2.44],
    [7.52, 9.76],
  ]) {
    const back = panel(w, l, r, -1.69)
    door(back, (r - l) / 2, ground(w, (l + r) / 2), r - l - 0.22, iron, slate)
    stairArch(w, (l + r) / 2, r - l, 57.91, 0.32, paint, paint)
    w.ledge(taupe, (l + r) / 2, 57.92, r - l, 0.13, 1.69, -0.84)
  }
  for (const x of [5.23, 11.62, 15.92]) overhead(w, x, 2.67, 0xd1d1ca, 0x667779, 3)
  for (const x of [3.14, 7.26, 9.97]) shrub(w, x, 0.32, 2.38)
  for (const y of [58.91, 62.02, 65.13]) light(w, 9.26, y, 1.13, 1.84, 1, trim)
  escape(w, 9.26, 2.71, 58.74, 3.11, greySteel)
  const side = new Wall(w.b, ...ring[ring.length - 1], ...ring[0])
  for (const x of [2.51, 6.87, 10.76, 14.21, 18.53, 21.95]) {
    for (const y of [58.81, 61.91, 65.11]) light(side, x, y, 1.66, 1.79, 2, trim)
    if (x > 10) light(side, x, 56.11, 1.08, 1.17, 1, trim)
  }
  door(side, 8.43, 56.14, 1.07, slate, taupe)
}
function brownCorner(f: Front) {
  const { w, ring, near } = f
  const paint = 0xb9ab92
  body(f, 50.14, paint, 59.93, 0x704b3b)
  for (const x of [2.37, 6.99]) roundRoom(f, x, 3.72, 59.97, paint, ivory)
  cap(f, -68.06, -284.43, 2.36, 1.87, 67.64)
  if (!near) return
  gate(w, 2.21, 2.39, 56.42, iron)
  for (const x of [6.21, 7.82]) {
    light(w, x, 54.63, 1.14, 1.55, 1, taupe)
    bars(w, x, 54.63, 1.13, 1.51, slate)
  }
  for (const x of [2.37, 6.99]) {
    light(w, x, 57.29, 2.61, 1.94, 3, ivory, 0.78)
    for (let i = -2; i <= 2; i++)
      w.b.rod(taupe, w.pt(x + i * 0.53, 59.76, 0.03), w.pt(x + i * 0.53, 59.95, 0.88), 0.083, 'matte', 'box')
  }
  w.ledge(cream, w.len / 2, 59.9, w.len, 0.17, 0.24, 0.12)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const x of [1.79, 5.53, 9.92, 13.13, 16.26])
    for (const y of [57.26, 60.61, 63.56]) light(side, x, y, 1.72, 1.69, 2, ivory)
  door(side, 8.11, 55.69, 1.19, slate, taupe)
  side.ledge(cream, side.len / 2, 59.91, side.len, 0.17, 0.25, 0.11)
}
function roundGate(f: Front) {
  const { w, near, top } = f
  const paint = 0xdededa
  body(f, 50.02, paint, 54.84, 0x383a42)
  for (const x of [1.88, 5.89]) roundRoom(f, x, 3.47, 58.43, paint, slate)
  if (!near) return
  cornice(w, top, iron)
  arch(w, 5.86, 53.07, 1.02, 2.83, 0.94, 0.062, slate, 0x25242a)
  bars(w, 5.86, 53.08, 1.93, 2.87, greySteel)
  for (let i = -3; i <= 3; i++) {
    const t = i / 4
    w.ledge(greySteel, 5.86 + t, 55.89 + 0.44 * Math.sqrt(1 - t * t), 0.027, 0.91 * Math.sqrt(1 - t * t), 0.041, 0.135)
  }
  doubleLight(w, 1.89, 55.48, 2.23, 1.83, slate)
  w.face('flat', 0x222431, 0.28, 52.56, 1.05, 2.09, 0.041)
  w.face('flat', 0x353943, 1.55, 52.31, 2.31, 2.39, 0.045)
  for (let i = 0; i < 4; i++) w.face('flat', 0x535d66, 1.71 + i * 0.52, 54.02, 0.39, 0.36, 0.063)
}
function graphiteStair(f: Front) {
  const { w, parts, near, top } = f
  const paint = 0x535963
  steps(f, 4.87, 1.76, 4.37, 49.69, 54.89, 57.81, paint)
  pair(w, parts, near, 1.98, 3.61, 55.07, top, paint, ivory, 2, true)
  cap(f, -52.55, -280.36, 2.22, 3.86, 64.12)
  if (!near) return
  cornice(w, top, ivory, 0.62)
  doubleLight(w, 4.88, 58.71, 1.77, 1.91)
  overhead(w, 2.68, 2.29, 0x505560, 0x474c56, 1)
  gate(w, 0.68, 0.82, 54.52, slate)
}
function paintedStair(f: Front) {
  const { w, parts, near, top } = f
  const paint = 0x988675,
    red = 0x874437
  steps(f, 1.19, 1.94, 4.41, 49.12, 54.44, 58.04, paint, 0x574c47)
  pair(w, parts, near, 4.06, 3.26, 54.59, 58.02, paint, ivory, 1)
  for (const x of [1.48, 4.38]) pair(w, parts, near, x, 2.68, 58.09, top, paint, ivory, 1)
  cap(f, -46.06, -286.98, 1.15, 1.19, 64.41)
  if (!near) return
  for (const x of [0.25, 2.22]) w.ledge(red, x, 56.29, 0.18, 3.53, 0.23, 0.09)
  for (const x of [1.48, 4.38]) for (const y of [58.22, 62.04]) w.ledge(red, x, y, 2.72, 0.19, 1.28, 0.56)
  const back = panel(w, 0.22, 2.16, -4.41)
  for (const x of [0.51, 1.43]) {
    back.face('flat', 0x502f24, x - 0.42, 54.44, 0.83, 2.23, 0.205)
    back.face('flat', 0x404548, x - 0.32, 55.32, 0.64, 0.95, 0.219)
  }
  overhead(w, 3.46, 2.14, 0xeee8df, 0xc2bcb3, 3)
  door(w, 5.28, 52.39, 0.81, ivory, 0xd6ccc5)
  w.ledge(ivory, 4.02, 54.68, 3.78, 0.14, 0.29, 0.118)
}
function codmanCorner(f: Front) {
  const { w, ring, near, top } = f
  body(f, 48.64, 0xc7b69e)
  if (!near) return
  const trim = 0x526252
  w.ledge(trim, w.len / 2, top - 0.22, w.len + 0.12, 0.35, 0.32, 0.144)
  for (const x of [1.12, 4.94]) {
    for (const y of [55.14, 58.17]) doubleLight(w, x, y, 1.83, 1.79)
    light(w, x, 52.31, 0.91, 1.89, 1, ivory)
    bars(w, x, 52.31, 0.91, 1.89, greySteel)
  }
  door(w, 3.03, 51.84, 1.06, ivory, taupe)
  w.ledge(trim, 3.03, 54.39, 1.81, 0.15, 0.88, 0.41)
  const side = new Wall(w.b, ...ring[ring.length - 1], ...ring[0])
  for (const x of [2.19, 5.87]) for (const y of [55.27, 58.42]) light(side, x, y, 0.97, 1.76, 1, ivory)
}

// Only the end wall can be seen from the mouth of Shephard Place.
function alleyEnd(f: Front) {
  const { w, near, parts } = f
  const paint = 0xc7b297
  body(f, 59.84, paint)
  const red = 0x954c39
  const peak: Point[] = [point(w, 0.14, 0.18), point(w, 4.98, 0.18), point(w, 4.98, -0.14), point(w, 0.14, -0.14)]
  shell(w.b, parts, peak, 71.55, 71.85, paint)
  if (!near) return
  for (const s of [-1, 1])
    w.b.rod(red, w.pt(2.54, 72.17, 0.24), w.pt(2.54 + s * 2.34, 71.39, 0.24), 0.19, 'matte', 'box')
  arch(w, 2.42, 67.65, 1.27, 1.02, 1.05, 0.04, taupe, 0x726358)
  for (const x of [1.63, 2.42, 3.21])
    light(panel(w, 0, 4.81, 0.07), x, 67.63, 0.69, x === 2.42 ? 1.91 : 1.62, 1, cream, 0.68)
  const y = ground(w, 2.28)
  arch(w, 2.37, y - 0.26, 1.61, 2.17, 0.65, 0.031, taupe, iron)
  w.face('flat', paint, 3.3, y - 0.32, 0.68, 1.44, 0.078)
  overhead(panel(w, 0, 4.42, 0.061), 1.99, 2.29, 0xa1927e, 0x756555, 1)
}

export function upperMore(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
  access?: Access,
): Part[] | undefined {
  if (!upperMoreSite(lot.id)) return
  const [length, firstX, start, end, top] = sites[lot.id],
    p = lot.p
  if (p.length !== length || p[0][0] !== firstX) return
  const ring = [p[start], ...p.slice(end), ...p.slice(0, start)]
  // Recess the walls behind the two upper overhangs at Shephard and
  // normalize the base courses on Washington below the projecting rooms.
  if (lot.id === '0048431') ring[0] = [-138.27, -261.91]
  if (lot.id === '0021637') ring[0] = [-138.27, -270.89]
  if (lot.id === '0122539') ring[0] = [-47.38, -296.23]
  if (lot.id === '0116390') ring[1] = [-47.11, -296.46]
  const parts: Part[] = []
  const f = { w: new Wall(b, ...ring[0], ...ring[1]), ring, top, parts, near, access }
  switch (lot.id) {
    case '0071057':
      vermilion(f)
      break
    case '0100147':
      redFascia(f, owned)
      break
    case '0092471':
      yellowFascia(f, owned)
      break
    case '0107380':
      brickShops(f, owned, false)
      break
    case '0017882':
      brickShops(f, owned, true)
      break
    case '0048431':
      shephard(f)
      break
    case '0021637':
      barredMason(f)
      break
    case '0013584':
      washingtonCorner(f)
      break
    case '0019613':
      threeGarages(f)
      break
    case '0017763':
      ornamental(f)
      break
    case '0030140':
      bandedStair(f)
      break
    case '0008831':
      whiteCorner(f)
      break
    case '0046157':
      brownCorner(f)
      break
    case '0048529':
      roundGate(f)
      break
    case '0122539':
      graphiteStair(f)
      break
    case '0116390':
      paintedStair(f)
      break
    case '0125998':
      codmanCorner(f)
      break
    case '0096540':
      alleyEnd(f)
      break
  }
  return recordProfile(lot, parts)
}
