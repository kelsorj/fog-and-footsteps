import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, shell } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { lettering } from './waterfrontGeometry'

// Metres from Second and King, along King and back toward Townsend.
const point = (u: number, v: number): Point =>
  [1490.53 - 0.81 * u - 0.586 * v, 1605.54 + 0.586 * u - 0.81 * v]
const plaster = 0xe5c499, dark = 0x2f2827, rail = 0x34403e, concrete = 0xb7afa3
const deck = 5.64

function striped(w: Wall, x: number, width: number, y: number, near: boolean) {
  const count = near ? 15 : 1
  for (let i = 0; i < count; i++) {
    const l = x + width * (i / count - 0.5), r = l + width / count
    const color = i % 2 ? 0xebe0c9 : 0x594843
    w.b.quad('flat', color, w.pt(l, y, 0.03), w.pt(r, y, 0.03), w.pt(r, y - 0.94, 0.94), w.pt(l, y - 0.94, 0.94))
    w.face('flat', color, l, y - 1.08, r - l, 0.14, 0.94)
  }
}

function fence(w: Wall) {
  for (const y of [0.09, 1.03]) w.ledge(rail, w.len / 2, deck + y, w.len, 0.06, 0.08)
  const count = Math.ceil(w.len / 0.17)
  for (let i = 0; i < count; i++) {
    const u = i * w.len / count
    w.face('flat', rail, u, deck, i % 12 ? 0.035 : 0.085, 1.04, 0.01)
  }
}

export function kingPatio(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0003726' || p.length !== 12 || p[0][0] !== 1414.24 || p[0][1] !== 1584.32) return
  const parts: Part[] = []
  shell(b, parts, p, 3.8, 10.16, plaster)
  const king = new Wall(b, ...p[2], ...p[3])
  for (const y of [6.1, 9.17, 10.12]) king.ledge(dark, king.len / 2, y, king.len, 0.1, 0.14, 0.07)
  for (const x of [3.13, 8.47]) {
    king.face('flat', dark, x - 1.32, 5.86, 2.64, 2.86, 0.06)
    striped(king, x, 3.04, 8.95, near)
    if (near) {
      king.face('flat', 0x343231, x - 1.25, 6.24, 2.5, 1.31, 0.108)
      king.ledge(dark, x, 5.83, 2.82, 0.13, 0.27, 0.09)
      for (const dx of [-1.15, 1.15]) {
        king.ledge(rail, x + dx, 9.28, 0.046, 0.05, 0.66, 0.33)
        b.post(rail, ...king.pt(x + dx, 9.12, 0.65), 0.17, 0.18)
      }
    }
  }
  const entry = new Wall(b, ...p[5], ...p[6])
  const mid = entry.len / 2
  shell(b, parts, [p[5], p[6], p[7], p[4]], 10.16, 11.38, plaster)
  entry.face('flat', dark, mid - 2.6, deck, 5.2, 3.6, 0.04)
  striped(entry, mid, 5.55, 9.43, near)
  entry.ledge(0x926642, mid, 11.17, entry.len + 0.12, 0.23, 0.3, 0.12)
  const apron = [p[3], point(24, 21.4), point(11.72, 30.7), p[9], p[8], p[7], p[6], p[5], p[4]]
  shell(b, parts, apron, 3.8, deck, concrete, 0xb3a491)
  for (const i of [3, 7, 8]) {
    const w = new Wall(b, ...p[i], ...p[i+1])
    w.face('flat', dark, 0.13, deck, w.len - 0.26, 2.9, 0.06)
    if (i === 3) {
      const roof = [p[3], point(24, 21.4), p[5], p[4]]
      shell(b, parts, roof, 8.54, 8.81, dark, 0xb3a392)
    } else striped(w, w.len / 2, w.len - 0.18, 9.07, near)
  }
  if (near) {
    const side = new Wall(b, ...p[9], ...p[10])
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 4; j++) b.solid('crown', (i + j) % 2 ? 0x3d4d27 : 0x536638,
        ...side.pt(0.62 + i * 0.59, 5.69 + j * 1.17, 0.15), 1.55, 2.17, 1.11)
    }
    const inside = new Wall(b, ...p[3], ...p[4])
    for (let j = 0; j < 6; j++) {
      const x = 0.25 + j * 2.35
      inside.face('flat', 0x30383b, x, deck, 2.11, 2.63, 0.09)
      inside.face('flat', 0x695644, x, deck + 1.78, 2.11, 0.7, 0.11)
      inside.face('flat', dark, x + 1.05, deck, 0.056, 2.64, 0.12)
    }
    // Keep the patio furniture on the raised side of both railings.
    const kingRail = new Wall(b, ...apron[0], ...apron[1])
    for (const u of [3.3, 7.6, 11.9, 16.2]) {
      b.post(rail, ...kingRail.pt(u, deck, -0.12), 2.93, 0.088)
    }
    for (let i = 0; i < 15; i++) {
      b.solid('ball', 0xffdc8d, ...kingRail.pt(2.8 + i, 8.43, -0.33), 0.096, 0.14, 0.096)
    }
    function seating(w: Wall, u: number, depth: number) {
      w.ledge(0x795942, u, deck + 0.78, 0.86, 0.07, 0.81, -depth)
      b.post(rail, ...w.pt(u, deck, -depth), 0.78, 0.086)
      for (const sign of [-1, 1]) {
        const x = u + sign * 0.7
        w.ledge(rail, x, deck + 0.45, 0.47, 0.07, 0.46, -depth)
        w.ledge(0x665748, x + sign * 0.21, deck + 0.73, 0.05, 0.54, 0.45, -depth)
        for (const dz of [-0.19, 0.19]) b.post(rail, ...w.pt(x, deck, -depth + dz), 0.44, 0.04)
      }
    }
    for (const u of [5.8, 9.9, 14.1]) seating(kingRail, u, 1.12)
    const secondRail = new Wall(b, ...apron[2], ...apron[3])
    for (const u of [1.75, 4.44, 7.15]) seating(secondRail, u, 1.31)
    for (const i of [0, 2]) fence(new Wall(b, ...apron[i], ...apron[i+1]))
    const front = new Wall(b, ...apron[1], ...apron[2])
    const center = front.len / 2
    for (let i = 0; i < 6; i++) {
      const top = deck - 0.17 * (i + 1)
      front.ledge(concrete, center, top - 0.69, 5.6, 1.38, 0.31, 0.15 + 0.3 * i)
    }
    for (const dx of [-2.75, 0, 2.75]) {
      const u = center + dx
      b.rod(rail, front.pt(u, deck + 0.86), front.pt(u, deck - 0.14, 1.83), 0.052)
      for (const v of [0, 1.8]) b.post(rail, ...front.pt(u, deck - 0.56 * v - 0.09, v), 0.97, 0.05)
    }
    for (const [l, r] of [[0, center - 2.8], [center + 2.8, front.len]]) {
      const a = front.pt(l, 0), c = front.pt(r, 0)
      fence(new Wall(b, a[0], a[2], c[0], c[2]))
    }
    for (let i = 0; i < 5; i++) {
      const u = front.len - 0.6 - i * 0.75
      b.post(0x514130, ...front.pt(u, deck, -1.16), 3.63, 0.14)
      for (let j = 0; j < 4; j++) {
        b.solid('crown', j % 2 ? 0x405428 : 0x526539,
          ...front.pt(u + j * 0.23 - 0.4, deck + 3.73 + 0.1 * Math.sin(i + j), -1.16 + j % 2 * 0.44), 1.3, 1.18, 1.44)
      }
    }
    for (let i = 0; i < 10; i++) {
      const x = 0.26 + 0.95 * i
      b.solid('crown', i % 2 ? 0x465c35 : 0x3c4f29, ...entry.pt(x, 11.47, -0.52), 1.41, 0.75, 1.03)
    }
    for (const offset of [-2.44, -0.91, 0, 0.91, 2.44]) entry.ledge(rail, mid + offset, 7.06, 0.08, 2.85, 0.09, 0.11)
    const key = lettering(b, 'king-patio', "MoMo’s", '#322621')
    owned.push(b.materials[key] as MeshLambertMaterial)
    entry.face(key, 0xffffff, mid - 2.82, 9.58, 5.64, 0.83, 0.08)
  }
  return recordProfile(lot, parts)
}

const red = 0xb75b48, steel = 0xa2a9ab, glass = 0x455662

function grid(w: Wall, u: number, width: number, y: number, height: number, n: number, near: boolean) {
  w.face('flat', glass, u, y, width, height, 0.058)
  if (!near) return
  w.face('flat', 0x6f8188, u, y + height * 0.63, width, height * 0.37, 0.071)
  w.face('flat', steel, u, y + height * 0.63, width, 0.069, 0.087)
  for (let i = 0; i <= n; i++) w.face('flat', steel, u + width * i / n - 0.04, y, 0.08, height, 0.09)
}

// The laser returns trace a lower podium and a notch behind the narrow
// red side wall. Its upper storeys stop short of the back of the lot.
export function secondApartments(b: Batch, lot: Building, near: boolean) {
  const p = lot.p
  if (lot.id !== '0005658' || p.length !== 4 || p[0][0] !== 1453.82 || p[0][1] !== 1574.65) return
  const parts: Part[] = []
  shell(b, parts, p, 3.9, 12.94, 0x797778)
  const plan = [p[0], p[1], point(45.6, 61.87), point(45.6, 50.53), point(35.65, 50.53), point(35.65, 46.36)]
  shell(b, parts, plan, 12.94, 34.93, red, 0xb6b5b0)
  const front = new Wall(b, ...p[0], ...p[1])
  const grade = b.at(...p[0]) + 0.17
  grid(front, 0.28, 3.61, grade, 4.22, 1, near)
  grid(front, 4.12, 10.93, grade, 4.22, 9, near)
  if (near) {
    for (let i = 1; i < 6; i++) front.face('flat', steel, 0.28, grade + 0.69 * i, 3.61, 0.07, 0.12)
    for (const x of [4.36, 7.1, 8.29, 12.64]) {
      front.face('flat', dark, x, grade, 1.11, 2.85, 0.14)
      front.face('flat', glass, x + 0.065, grade + 0.12, 0.98, 2.6, 0.16)
      front.ledge(steel, x + 0.13, grade + 1.26, 0.035, 0.6, 0.07, 0.23)
    }
    // Shades sit inside the steel frame, behind the vertical divisions.
    for (const x of [0.22, 7.66, 8.7, 11.82, 13.9]) {
      front.face('flat', 0x92a09c, x, 9.9, 1.02, 2.78, 0.076)
      for (let j = 0; j < 13; j++) front.face('flat', 0x707d79, x, 10.05 + j * 0.2, 1.02, 0.024, 0.079)
    }
    for (const x of [0.14, 3.99, 6.52, 12.03, 15.06]) front.ledge(steel, x, 9, 0.18, 7.95, 0.33, 0.17)
  }
  const side = new Wall(b, ...plan[5], ...p[0])
  const back = new Wall(b, ...plan[3], ...plan[4])
  const end = new Wall(b, ...plan[2], ...plan[3])
  const alley = new Wall(b, ...p[1], ...plan[2])
  for (let f = 0; f < 8; f++) {
    const y = 9.88 + 3.11 * f
    grid(front, 0.22, 5.07, y, 2.82, 5, near)
    grid(front, 6.62, 8.31, y, 2.82, 8, near)
    if (near) front.ledge(steel, 10.78, y - 0.045, 8.52, 0.18, 0.25, 0.14)
    for (const [w, x, span] of [[front, 1.87, 3.55], [front, 13.17, 3.88], [back, 4.94, 9.79]] as const) {
      w.face('flat', 0x8f9ba3, x - span / 2, y, span, 1.04, 1.08)
      if (!near) continue
      w.ledge(w === front && x < 3 ? red : steel, x, y, span, 0.18, 1.18, 0.55)
      w.ledge(steel, x, y + 1.07, span, 0.054, 0.066, 1.08)
      for (const edge of [x - span / 2, x + span / 2]) {
        w.b.quad('flat', 0x78858f, w.pt(edge, y), w.pt(edge, y + 1.04), w.pt(edge, y + 1.04, 1.08), w.pt(edge, y, 1.08))
      }
    }
    if (!f) continue
    side.face('flat', dark, 5.57, y + 1.32, 1.84, 0.34, 0.08)
    side.face('flat', glass, 12.04, y, 0.95, 2.93, 0.08)
    grid(back, 0.17, 9.51, y, 2.67, 6, near)
    for (let j = 0; j < 3; j++) grid(end, j * 3.65 + 0.4, 2.45, y + 0.31, 2.19, 2, near)
    for (let j = 0; j < 9; j++) grid(alley, j * 3.71 + 0.57, 2.28, y + 0.24, 2.16, 2, false)
  }
  if (near) {
    for (let i = 0; i < 28; i++) side.face('flat', 0x994836, 0, 13.1 + 0.77 * i, side.len, 0.025, 0.03)
    side.ledge(steel, 12.51, 23.88, 0.09, 21.81, 0.14, 0.11)
    for (let j = 0; j < 8; j++) {
      const y = 9.88 + j * 3.11
      for (const [x, width] of [[0.16, 3.47], [11.31, 3.79]]) {
        for (let q = 0; q < 4; q++) front.face('flat', steel, x + width * q / 3, y, 0.046, 1.07, 1.092)
      }
    }
    for (const x of [0.18, 3.74, 5.31, 6.55, 12.03, 15.13]) front.ledge(steel, x, 22.2, 0.12, 25.11, 0.27, 0.14)
  }
  front.ledge(steel, 7.57, 34.89, 15.58, 0.32, 0.91, 0.32)
  return recordProfile(lot, parts)
}
