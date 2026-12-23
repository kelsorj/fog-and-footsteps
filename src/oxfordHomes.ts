// Oxford facing McLaren Park. The 2016 Mapillary sequence drifts by up to
// two lots. Count back from the Wayland corner and its roundel, using the
// tile ridges, alternating garages and return wall to place the upper bays.
import { cell, Wall, type Batch, type Building, type Point } from './geometry'
import { arch, bay, bow, garage, iron, ivory, panel, point, ridge, shell, shrub, volume, type Part } from './houseDetails'
import { gate } from './surveyDetails'
import { recordProfile } from './surveyLevels'

const tile = 0x9d4d38

// SF Recreation and Parks' Yosemite Marsh Restroom survey, pp. 42–43:
// https://www.sfrecpark.org/DocumentCenter/View/1515/Taskforce-Report-PDF#page=42
// The low 2023 returns lie at 82.1 m below a 106 m canopy. Only the curved
// exterior is visible from Oxford. The two path-side openings are approximate.
const marsh: Point[] = [[-2021.44, 7437.9], [-2021.54, 7439.22], [-2022.45, 7441.31], [-2023.89, 7442.79]]
for (let j = 0; j <= 14; j++) {
  const a = 2.28 - 2.89 * j / 14
  marsh.push([-2021.95 + 4.4 * Math.cos(a), 7440.13 + 4.4 * Math.sin(a)])
}

export function oxfordPlan(lot: Building): Building[] {
  if (lot.id !== '0162981' || lot.p.length !== 12 || lot.p[0][0] !== -2021.87) return []
  return [{ id: lot.id, p: marsh, base: 79.24, top: 82.12 }]
}

function restroom(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  shell(b, parts, marsh, 78.94, lot.top, 0xd9cbb4, 0xa99e8d)
  for (let i = 0; i < marsh.length; i++) {
    const w = new Wall(b, ...marsh[i], ...marsh[(i + 1) % marsh.length])
    if (i === 1 || i === 2) {
      const mid = w.len / 2
      w.face('flat', 0x635b50, mid - 0.62, 79.24, 1.24, 2.37, 0.04)
      w.face('flat', 0x475459, mid - 0.53, 79.25, 1.06, 2.24, 0.065)
      if (near) {
        w.ledge(0xb9b8ac, mid - 0.39, 80.28, 0.12, 0.05, 0.09, 0.1)
        w.face('flat', 0xc3c7c7, mid - 0.1, 80.71, 0.2, 0.24, 0.08)
      }
      const pad = (u: number, v: number) => w.pt(u, b.at(...point(w, u, v)) + 0.04, v)
      b.quad('flat', 0xb1afa4, pad(0, 0), pad(0, 1.5), pad(w.len, 1.5), pad(w.len, 0))
    } else if (near) {
      w.face('flat', 0xb9ad98, 0, 79.25, 0.019, 2.8, 0.012)
    }
    if (near) w.ledge(0xbaa98d, w.len / 2, 82.055, w.len + 0.016, 0.13, 0.082)
  }
  return recordProfile(lot, parts)
}

type Plan = 'round' | 'double' | 'arch' | 'mint' | 'stepped' | 'gable' | 'claret'
type House = [x: number, vertices: number, style: Plan, wall: number, trim: number, garage: number, high: number]
const houses = new Map<string, House>([
  ['0037774', [-1958.51, 11, 'claret', 0x773a39, 0xc9b996, 0xc6b894, 85.72]],
  ['0066066', [-1957.26, 4, 'gable', 0xe5c8aa, 0xad6351, 0xd69f7c, 85.12]],
  ['0066165', [-1956.02, 7, 'mint', 0xc5dcdb, 0x567376, 0xb3ccca, 85.04]],
  ['0069260', [-1954.71, 6, 'stepped', 0xc6b59c, 0x7d6c5a, 0xe0d2bf, 84.93]],
  ['0062577', [-1953.57, 7, 'mint', 0xb9b599, 0x59625a, 0x948066, 84.84]],
  ['0066386', [-1952.30, 7, 'gable', 0xe59c7c, 0x9c4837, 0xce7f58, 84.63]],
  ['0081460', [-1953.49, 8, 'round', 0xe7dfcd, ivory, 0xd69d95, 84.6]],
  ['0080671', [-1952.18, 8, 'arch', 0xc79c5d, 0xa3442f, 0xb4a992, 84.5]],
  ['0079900', [-1950.95, 8, 'double', 0xe5ddcd, ivory, 0xad7055, 84.4]],
  ['0081121', [-1949.75, 8, 'arch', 0xeadfc5, ivory, 0xe7e4d8, 84.3]],
  ['0071166', [-1966.86, 10, 'round', 0xe6dfd0, ivory, 0xe3ded7, 84.1]],
])

function pane(w: Wall, u: number, y: number, width: number, height: number, trim: number, panes = 1) {
  const x = u - width / 2
  w.face('flat', ivory, x, y, width, height, 0.023)
  w.face('glass', 0xc1cfda, x + 0.065, y + 0.06, width - 0.13, height - 0.12, 0.044,
    cell(16 + (Math.abs(Math.floor(w.z * 2 + u + y)) % 16)))
  for (let i = 1; i < panes; i++) {
    const fraction = panes === 3 ? (i === 1 ? 0.24 : 0.76) : i / panes
    w.face('flat', ivory, x + width * fraction - 0.024, y, 0.048, height, 0.06)
  }
  w.ledge(trim, u, y, width + 0.06, 0.095, 0.2, 0.084)
}

function wash(w: Wall, u: number, y: number, width: number, color: number) {
  w.ledge(color, u, y, width, 0.13, 0.3, 0.1)
  w.ledge(color, u, y + 0.09, width + 0.06, 0.065, 0.37, 0.13)
}

function door(w: Wall, u: number, y: number, trim: number, near: boolean, curved: boolean) {
  if (curved && near) arch(w, u, y - 0.22, 0.6, 2.37, 0.3, 0.045, trim, iron)
  else w.face('flat', iron, u - 0.61, y - 0.2, 1.22, 2.63, 0.025)
  if (near) gate(w, u, 1.06, iron, true)
}

// The two-story Oxford fronts step up to a higher volume at the back.
// Eaves are local to the garage. Rear levels follow the 2023 USGS returns.
function low(w: Wall, parts: Part[], home: House, id: string, near: boolean, grade: number, eave: number) {
  const [, , style, color, trim, paint] = home
  const round = style === 'round', twin = style === 'double', corner = id === '0071166'
  const gold = id === '0080671'
  const L = w.len
  garage(w, L * 0.423, grade, L * 0.65, paint, gold)
  door(w, L - 0.78, grade, gold ? trim : color, near, true)
  if (corner && near) {
    for (let i = 0; i < 4; i++) {
      const u = L * (0.18 + 0.162 * i)
      const y = grade + 1.86
      const arc = (j: number) => w.pt(u + 0.52 * Math.cos(j * Math.PI / 8), y + 0.3 * Math.sin(j * Math.PI / 8), 0.08)
      for (let j = 0; j < 8; j++) {
        w.b.triangle('flat', iron, w.pt(u, y, 0.08), arc(j), arc(j + 1))
        if (j % 2 === 1) w.b.rod(paint, w.pt(u, y, 0.098), arc(j), 0.025)
      }
    }
    for (const u of [0.56, L - 1.6]) {
      w.ledge(0x9a5940, u, grade + 0.13, 0.63, 0.41, 0.29, 0.15)
      shrub(w, u, 0.23, 1.23)
    }
  }
  const split = L * (twin ? 0.5 : 0.55)
  for (const left of [true, false]) {
    const a = left ? 0 : split, end = left ? split : L
    const size = end - a, mid = (a + end) / 2
    const bottom = grade + (left ? 2.69 : 2.76)
    const sides = bow(w, parts, mid, size - 0.37, bottom, eave - 0.05, color)
    for (const side of sides) {
      if (left && round && side === sides[1] && near)
        arch(side, side.len / 2, bottom + 0.76, side.len / 2 - 0.09, 1.95, 0.34, 0.076, ivory, 0x36424b)
      else pane(side, side.len / 2, bottom + 0.76, side.len - 0.135, 2.04, trim)
      side.ledge(trim, side.len / 2, bottom + 0.04, side.len, 0.11, 0.17, 0.05)
    }
    const cap = panel(w, a, end, 0.92)
    if (left && round) {
      cap.ledge(color, size / 2, eave + 0.38, size, 0.92, 1.03, -0.49)
      wash(cap, size / 2, eave + 0.85, size, 0xa78171)
      if (near) {
        const edge = (i: number) => cap.pt(size / 2 + 0.34 * Math.cos(i * Math.PI / 8),
          eave + 0.34 + 0.34 * Math.sin(i * Math.PI / 8), 0.08)
        for (let i = 0; i < 16; i++) w.b.rod(0xb39d92, edge(i), edge(i + 1), 0.078)
      }
    } else if (left || twin) {
      ridge(cap, 0.04, size - 0.04, eave, eave + 0.82, 4.5, tile, color, false)
      if (twin) cap.face('flat', 0xa49b87, size / 2 - 0.095, eave + 0.17, 0.19, 0.19, 0.24)
      if (style === 'arch' && near) {
        const top = (t: number) => cap.pt(size / 2 + Math.cos(t) * 0.98, eave - 0.11 + 0.29 * Math.sin(t), 0.16)
        for (let j = 0; j < 10; j++) w.b.rod(color, top(j * Math.PI / 10), top((j + 1) * Math.PI / 10), 0.13)
      }
    } else ridge(cap, 0.04, size - 0.04, eave, eave + 0.62, 4.1, tile, color, true)
  }
}

function tall(w: Wall, parts: Part[], home: House, near: boolean, grade: number, eave: number) {
  const [, , style, color, trim, paint] = home
  const mint = style === 'mint', stepped = style === 'stepped', claret = style === 'claret'
  const car = w.len * (mint ? 0.301 : 0.697), entry = w.len * (mint ? 0.824 : 0.169)
  garage(w, car, grade, claret ? 3.44 : 3.88, paint, claret)
  door(w, entry, grade, trim, near, !mint)
  if (mint || claret) {
    const edge = panel(w, car - 2.08, car + 2.08, 0.72)
    bay(w, [[car - 2.08, -0.04], [car - 2.08, 0.72], [car + 2.08, 0.72], [car + 2.08, -0.04]],
      grade + 2.78, eave + 0.24, color, parts)
    wash(edge, 2.08, grade + 2.8, 4.17, trim)
    wash(edge, 2.08, eave + 0.24, 4.18, trim)
    for (const level of [grade + 3.62, grade + 6.72]) {
      pane(edge, 2.08, level, claret ? 2.73 : 3.09, 1.83, trim, claret ? 2 : 3)
      pane(w, entry, level, 1.85, 1.57, trim, 2)
    }
    wash(w, w.len / 2, eave - 0.1, w.len - 0.03, trim)
    return
  }
  for (const upper of [false, true]) {
    const y = grade + (upper ? 6.39 : 3.12)
    const u = stepped && !upper ? entry + 0.56 : car
    const base = upper ? grade + 5.98 : grade + 2.71
    const head = upper ? eave : grade + 5.95
    const span = 3.24
    const panels = bay(w, [[u - 1.93, -0.035], [u - span / 2, 0.78], [u + span / 2, 0.78], [u + 1.93, -0.035]],
      base, head, color, parts)
    const wall = panels[1]
    if (stepped && near) {
      arch(wall, span / 2, y, 0.48, 1.59, 0.46, 0.08, ivory, 0x344152)
      for (const x of [0.55, span - 0.55]) pane(wall, x, y, 0.83, 1.64, trim)
    } else pane(wall, span / 2, y, 2.73, 1.76, trim, 3)
    for (const s of [panels[0], panels[2]]) pane(s, s.len / 2, y, s.len - 0.2, 1.76, trim)
    pane(w, stepped && !upper ? car : entry + 0.29, y, 1.94, 1.54, trim, 2)
    wash(wall, span / 2, base, span, trim)
    if (upper || stepped) ridge(wall, -0.31, span + 0.31, head, head + 0.8, 3.2, tile, color, false)
  }
  w.ledge(tile, w.len / 2, eave, w.len, 0.16, 0.41, 0.05)
}

export function oxfordHome(b: Batch, lot: Building, near: boolean) {
  if (lot.id === '0162981' && lot.p === marsh) return restroom(b, lot, near)
  const house = houses.get(lot.id)
  if (!house || lot.p[0]?.[0] !== house[0] || lot.p.length !== house[1]) return
  const [, , style, color, , , high] = house
  const parts: Part[] = []
  const p = lot.p.slice()
  let edge = lot.id === '0071166' ? 0 : 2
  // Undo the upper-level projections in the mapped footprint so they
  // don't create a second ground-floor projection into the sidewalk.
  if (lot.id === '0037774') {
    edge = 5
    p.splice(6, 4)
  } else if (lot.id === '0066165' || lot.id === '0069260' || lot.id === '0062577' || lot.id === '0066386') {
    p.splice(3, p.length - 4)
  }
  const w = new Wall(b, ...p[edge], ...p[edge + 1])
  const grade = b.at(...point(w, w.len / 2, 0))
  const single = style === 'double' || style === 'arch' || style === 'round'
  const eave = single ? grade + 5.98 : Math.min(grade + 9.01, high - 0.22)
  shell(b, parts, p, lot.base - 0.73, eave, color)
  if (single) {
    // A crosswise ridge at depth 9–10 m, descending again to the rear.
    // Keep the projected front gables independent of that larger roof.
    ridge(w, 0.08, w.len - 0.08, eave, high, 17.9, tile, color, true, -1.2)
    for (const v of [3.9, 9.45, 15]) {
      parts.push(volume(w, w.len / 2, -v, w.len, 5.55, eave, v === 9.45 ? high : eave + 1.92))
    }
    low(w, parts, house, lot.id, near, grade, eave)
  } else tall(w, parts, house, near, grade, eave)
  if (lot.id === '0071166') {
    const side = new Wall(b, ...p[1], ...p[2])
    ridge(side, 0.03, side.len - 0.03, eave, eave + 1.13, 3.1, tile, color, false)
    for (const u of [0.88, 2.02, 4.28, 5.42]) pane(side, u, eave - 1.07, 1.05, 0.58, color)
    // Wayland. Tall recessed glazing separates the four clerestories
    // from the projecting room with its own, smaller tile gable.
    const slot = new Wall(b, ...p[3], ...p[4])
    slot.face('flat', color, 0, eave - 0.03, slot.len, 1.05, 0.01)
    pane(slot, slot.len / 2, eave - 2.53, slot.len - 0.19, 3.25, ivory, 3)
    slot.ledge(ivory, slot.len / 2, eave - 0.69, slot.len, 0.095, 0.1, 0.06)
    const end = new Wall(b, ...p[7], ...p[8])
    const mid = end.len * 0.44
    const panels = bow(end, parts, mid, 4.05, eave - 2.67, eave - 0.03, color)
    for (const face of panels) {
      pane(face, face.len / 2, eave - 2.16, face.len - 0.09, 1.78, color, face.len > 1.6 ? 2 : 1)
      face.ledge(color, face.len / 2, eave - 2.63, face.len, 0.12, 0.18, 0.07)
    }
    for (const u of [mid - 0.74, mid + 0.74]) pane(end, u, eave - 4.86, 1.32, 1, color, 2)
    ridge(panel(end, 0, end.len, 1.05), 0.11, end.len - 0.11, eave, eave + 1.1, 2.52, tile, color, false)
    end.ledge(ivory, end.len / 2, eave - 4.93, end.len, 0.14, 0.27, 0.08)
    const rear = new Wall(b, ...p[8], ...p[9])
    for (const u of [1.12, 3.11, 5.31]) pane(rear, u, eave - 2.37, 1.25, 1.8, ivory, 2)
    if (near) {
      for (let i = 0; i < 9; i++) {
        const u = i * 1.01 + 0.65, y = b.at(...point(side, u, 0.25))
        side.ledge(0x714734, u, y + 1.23, 0.075, 2.68, 0.08, 0.26)
        side.ledge(0x995b46, u, y + 0.06, 1.02, 0.41, 0.3, 0.17)
        for (let j = 0; j < 4; j++)
          b.solid('crown', [0x662036, 0x89233a, 0xb01040, 0x8a1539][j],
            ...side.pt(u + j * 0.26 - 0.39, y + 2.39 + Math.sin(i + j) * 0.36, 0.5 + j * 0.057),
            1.37, 1.66 - j * 0.16, 0.88)
      }
    }
  }
  return recordProfile(lot, parts)
}
