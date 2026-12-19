import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, bay, iron, panel, point, railing, shell, shrub, slate, volume, windowPane } from './houseDetails'

// Pacheco at the foot of the Mandalay steps. The photograph from the
// opposite side of 15th shows all three bays. USGS separates the low
// garage decks and their recessed entries from the main roof planes.
const finishes = {
  '0110316': { edge: 1, deck: 3.36, wall: 0xf1ebe6, trim: 0x8b3b42, shingles: 0xa24c50 },
  '0108698': { edge: 1, deck: 3.56, wall: 0xe2dbd3, trim: 0x938780, shingles: 0xc7bdac },
  '0106704': { edge: 2, deck: 3.47, wall: 0xd6b895, trim: 0x8c6151, shingles: 0xe9d8b1 },
}

function paneledDoor(w: Wall, u: number, floor: number, trim: number, panelColor: number, near: boolean) {
  w.face('flat', 0x483b34, u - 1.49, floor - 0.52, 2.98, 2.96, 0.024)
  w.face('flat', trim, u - 1.42, floor - 0.45, 2.84, 2.82, 0.04)
  if (!near) return
  for (let i = -1; i <= 1; i++) {
    for (let j = 0; j < 5; j++) {
      const left = u + i * 0.91 - 0.41, y = floor - 0.12 + j * 0.49
      w.face('flat', j === 3 ? slate : panelColor, left, y, 0.82, 0.39, 0.058)
      if (j === 3) continue
      w.face('flat', trim, left + 0.08, y + 0.07, 0.66, 0.25, 0.069)
      w.face('flat', panelColor, left + 0.12, y + 0.1, 0.58, 0.19, 0.078)
    }
  }
}

export function garageRow(b: Batch, lot: Building, height: number, near: boolean) {
  const { id, base: y, p } = lot
  const { edge, deck, wall, trim, shingles } = finishes[id as keyof typeof finishes]
  const parts: Part[] = []
  const garage = new Wall(b, ...p[edge], ...p[edge + 1])
  const front = panel(garage, 0, 9.39, -3.65)
  const body = [...p.slice(0, edge), point(front, 0, 0), point(front, front.len, 0), ...p.slice(edge + 4)]
  const roof = y + height
  const surface = id === '0110316' ? 0x4e5359 : id === '0108698' ? 0xabb0b3 : 0x98816b
  shell(b, parts, body, y - 0.52, roof, wall, surface)
  shell(b, parts, [point(front, 0, -0.03), p[edge], p[edge + 1], point(front, garage.len, -0.03)], y - 0.5, y + deck, wall)
  garage.ledge(trim, garage.len / 2, y + deck - 0.09, garage.len + 0.06, 0.16, 0.21)
  for (const u of [1.85, 5.1]) {
    const ground = b.at(...point(garage, u, 0))
    paneledDoor(garage, u, Math.min(ground, y + deck - 2.55), trim, wall, near)
  }
  const porch = b.at(...point(front, 8.13, 0))
  front.face('flat', 0x513833, 7.23, porch - 0.52, 1.78, 2.81, 0.04)
  for (const u of [7.4, 8.19]) front.face('flat', slate, u, porch + 1.41, 0.65, 0.69, 0.06)
  front.ledge(trim, 8.12, porch + 2.38, 2.08, 0.13, 0.7, 0.29)
  if (id === '0110316') {
    railing(garage, 3.47, y + deck, 6.92, 0)
    railing(new Wall(b, ...p[edge + 1], ...point(front, garage.len, 0)), 1.82, y + deck, 3.64, 0)
    const gate = panel(garage, garage.len, front.len, -0.49)
    for (const h of [0.18, 1.36, 2.13]) gate.ledge(iron, 1.22, y + h, 2.44, 0.06, 0.06)
    for (let k = 0; k <= 14; k++) gate.ledge(iron, k * 0.173, y + 1.17, 0.043, 2.31, 0.04)
    parts.push(volume(gate, 1.22, -0.04, 2.44, 0.08, y - 0.36, y + 2.31))
    shrub(gate, 0.57, -0.53, 1.32)
  } else if (id === '0106704') {
    // A brick planter ends the row at the foot of the public stairs.
    garage.ledge(0x905e4d, 10.58, y + 0.32, 2.34, 1.09, 0.36, -0.78)
    parts.push(volume(garage, 10.58, -0.78, 2.34, 0.36, y - 0.23, y + 0.87))
    for (let k = 0; k < 17; k++) {
      const u = 10.28 + 0.55 * (k % 2), v = -1.82 - k * 0.81
      shrub(garage, u, v, k < 4 ? 2.27 : 1.44)
    }
  }
  // Three-sided shingled projection below two flush upper windows.
  const sill = y + deck + (id === '0110316' ? 0.04 : 0.62)
  const cap = roof - 3.31
  const glazing = bay(front, [[1.44, -0.05], [2.05, 0.91], [4.91, 0.91], [5.52, -0.05]],
    sill, cap, shingles, parts)
  for (const [j, face] of glazing.entries()) {
    const span = face.len
    if (near) for (let k = 1; k < (cap - sill) / 0.17; k++)
      face.face('flat', trim, 0, sill + k * 0.17, span, 0.016, 0.014)
    windowPane(face, span / 2, sill + 0.49, span - 0.27, cap - sill - 0.81, j === 1 ? 2 : 1, 0, iron)
    face.ledge(trim, span / 2, cap, span + 0.06, 0.1, 0.15)
  }
  windowPane(front, 7.21, cap - 2.31, 2.97, 1.96, 2, 0, trim)
  for (const u of [2.24, 7.21]) windowPane(front, u, roof - 2.58, 3.17, 1.93, 2, 0, trim)
  front.ledge(trim, front.len / 2, roof - 0.09, front.len, 0.17, 0.28)
  return parts
}

export function garageCuts(cut: (a: Point, b: Point, r: number) => void) {
  cut([-6164.6, 3629.2], [-6165.1, 3634], 1.1)
  cut([-6165.6, 3638.5], [-6166.1, 3643.3], 1.1)
  cut([-6166.55, 3647.8], [-6167.04, 3652.6], 1.1)
}
