import { Wall, type Batch, type Building } from './geometry'
import { arch, panel, point, ridge, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

const cream = 0xe0cbb7,
  trim = 0xffeee0,
  rose = 0xe2c5c5,
  clay = 0x785851,
  glass = 0x27293c

// The four corner shafts step back twice. Keep the openings between them
// clear so the sky is visible through the top from either side of Judah.
function belfry(w: Wall, near: boolean) {
  for (const x of [0.51, 4.35]) {
    w.ledge(cream, x, 30.05, 1.04, 10.9, 0.26, 0.1)
    w.ledge(trim, x, 35.54, 1.07, 0.09, 0.32, 0.1)
    w.ledge(cream, x, 36.87, 0.78, 2.6, 0.85, -0.36)
    w.ledge(trim, x, 38.18, 0.83, 0.08, 0.88, -0.36)
    w.ledge(rose, x, 38.8, 0.57, 1.19, 0.58, -0.42)
    if (near) arch(w, x, 35.62, 0.17, 2.03, 0.23, 0.085, trim, 0xac7476)
  }
  w.ledge(trim, 2.43, 35.04, 3.11, 0.14, 0.46, -0.08)
  w.ledge(rose, 2.43, 36.13, 3.43, 2.04, 0.48, -0.31)
  w.ledge(cream, 2.43, 37.14, 3.49, 0.15, 0.55, -0.31)
  w.ledge(trim, 2.43, 38.37, 0.22, 2.44, 0.35, -0.39)
  for (const x of [1.05, 3.81]) w.ledge(trim, x, 38.37, 0.37, 2.44, 0.52, -0.41)
  for (const x of [1.77, 3.09]) {
    if (near) {
      arch(w, x, 35.27, 0.38, 1.06, 0.47, -0.044, trim, 0xb3807f)
      w.ledge(glass, x, 35.99, 0.11, 0.46, 0.04, -0.01)
    }
    for (const side of [-1, 1]) {
      w.b.rod(trim, w.pt(x + 0.58 * side, 39, -0.35), w.pt(x, 39.54, -0.35), 0.2, 'matte', 'box')
    }
  }
}

// 43rd Avenue. Four pointed nave windows and a blind arch at the north
// end. The smaller gabled doorway faces the same street, projecting
// slightly past the nave wall on the return around the Judah corner.
function avenue(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const w = new Wall(b, ...lot.p[15], ...lot.p[16])
  const bay = w.len / 5
  w.ledge(rose, w.len / 2, 25.49, w.len, 0.68, 0.09, 0.04)
  w.ledge(clay, w.len / 2, 31.94, w.len + 0.18, 0.14, 0.51, 0.14)
  for (let k = 0; k < 5; k++) {
    const u = bay * (k + 0.5)
    if (near) {
      arch(w, u, 25.83, bay * 0.46, 5.16, 0.69, 0.036, trim, cream, true)
      for (let j = 0; j < 8; j++) w.ledge(trim, k * bay + j * bay / 8, 31.78, 0.082, 0.24, 0.38, 0.18)
    }
    if (k === 4) continue
    arch(w, u, 27.46, 0.73, 2.93, 0.37, 0.095, trim, 0x3c4856, true)
    if (!near) continue
    for (const y of [27.48, 28.46, 29.23, 29.88, 30.39])
      w.ledge(trim, u, y, 1.43, y === 27.48 ? 0.11 : 0.051, 0.09, 0.16)
    w.ledge(glass, u, 29.04, 0.04, 3.16, 0.069, 0.16)
    shrub(w, u + 0.48, 0.72, 0.52)
  }
  const corner = new Wall(b, ...lot.p[13], ...lot.p[14])
  const door = panel(corner, -0.45, corner.len + 0.65, 3.05)
  const u = door.len / 2
  const floor = b.at(...point(door, u, 0))
  const vestibule = volume(door, u, -1.525, door.len, 3.05, lot.base - 1, 31.96)
  shell(b, parts, vestibule.p, vestibule.base, vestibule.top, cream, clay)
  ridge(door, 0, door.len, 31.96, 32.84, 3.05, cream, cream, false, 0.03)
  parts.push({ ...vestibule, base: 31.96, top: 32.84 })
  const south = new Wall(b, ...vestibule.p[0], ...vestibule.p[1])
  windowPane(south, 1.35, 29.98, 0.98, 1.34, 2, 0, trim)
  door.ledge(rose, u, 25.49, door.len, 0.68, 0.05, 0.025)
  arch(door, u, floor, 1.02, 2.39, 0.47, 0.056, trim, glass, true)
  for (const s of [-1, 1]) door.ledge(0x432e36, u + 0.47 * s, floor + 1.11, 0.92, 2.22, 0.08, 0.118)
  windowPane(door, u, 29.14, 1.07, 1.99, 2, 0.06, trim)
  if (!near) return
  for (let j = -3; j <= 3; j++) {
    door.ledge(trim, u + j * 0.23, floor + 2.39, 0.035, 0.34, 0.036, 0.14)
    door.ledge(0x817778, u + j * 0.16, 29.51, 0.028, 0.88, 0.029, 0.28)
  }
  for (const y of [29.07, 29.91]) door.ledge(0x817778, u, y, 1.18, 0.049, 0.08, 0.28)
  driveway(door, u, u, 9.39, 0xb7aea5, 2.31)
}

// Distances run east from the left jamb of the projecting tower. Heights
// are absolute 2023 USGS elevations, including the lower garden wing.
export function judahBell(b: Batch, lot: Building, near: boolean) {
  const w = new Wall(b, ...lot.p[10], ...lot.p[11])
  const parts: Part[] = []
  shell(b, parts, lot.p, lot.base - 1, 31.96, cream, clay)
  const front = panel(w, 4.86, 10.73, -1.63)
  const garden = panel(w, -6.56, 0, -1.46)
  const rear = panel(w, -21.7, 0.15, -15.6)
  ridge(garden, 0, 6.56, 32, 33.08, 5.7, clay, cream, true)
  ridge(rear, 0, 21.85, 32, 34.08, 12.25, clay, cream, true)
  ridge(panel(w, 0.25, 13.26, -4.8), 0, 13.01, 32, 34.25, 17.14, clay, cream, false)
  parts.push(
    volume(w, -3.28, -4.31, 6.56, 5.7, 31.96, 33.08),
    volume(w, -10.81, -21.73, 21.85, 12.25, 31.96, 34.08),
    volume(w, 6.76, -13.37, 13.01, 17.14, 31.96, 34.25),
  )
  const tower = volume(w, 2.43, -2.43, 4.86, 4.86, 31.96, 35.05)
  shell(b, parts, tower.p, tower.base, tower.top, rose, 0x62403d)
  for (let j = 0; j < 4; j++) belfry(new Wall(b, ...tower.p[j], ...tower.p[(j + 1) % 4]), near)
  w.ledge(cream, 2.43, 39.55, 4.41, 0.24, 4.41, -2.43)
  ridge(panel(w, 0.22, 4.64, -0.22), 0, 4.42, 39.67, 40.29, 4.42, clay, cream, true, 0.03)
  parts.push(volume(w, 2.43, -2.43, 4.42, 4.42, 35.05, 40.29))
  w.face('flat', rose, 0, 24.95, 4.85, 7.04, 0.02)
  arch(w, 2.43, 25.08, 1.07, 2.54, 0.41, 0.046, trim, 0x543d43)
  for (const x of [1.94, 2.92]) {
    w.ledge(0xc4858b, x, 26.36, 0.965, 2.51, 0.05, 0.085)
    if (near) {
      w.ledge(0x75524a, x < 2 ? 2.34 : 2.52, 26.31, 0.035, 0.28, 0.06, 0.13)
      w.ledge(rose, x, 28.63, 1.64, 0.12, 0.23, 0.08)
    }
  }
  arch(w, 2.43, 31.73, 0.22, 0.74, 0.23, 0.048, trim, glass)
  w.ledge(rose, 2.43, 28.98, 0.92, 0.66, 0.16, 0.08)
  w.ledge(trim, 2.43, 29.31, 1.08, 0.12, 0.23, 0.08)
  w.ledge(glass, 4.3, 26.87, 0.72, 1.01, 0.14, 0.3)
  w.ledge(rose, 4.3, 26.87, 0.57, 0.87, 0.035, 0.38)
  const gable = volume(front, 2.935, -1.62, 5.87, 3.24, 31.96, 33.73)
  shell(b, parts, gable.p, gable.base, gable.top, cream, clay)
  ridge(front, 0, 5.87, 33.73, 34.69, 3.24, cream, cream, false, 0.01)
  parts.push({ ...gable, base: 33.73, top: 34.69 })
  arch(front, 2.77, 27.19, 2.07, 5, 0.94, 0.06, trim, rose, true)
  arch(front, 2.77, 27.37, 1.85, 4.65, 0.85, 0.103, rose, glass, true)
  front.ledge(rose, 2.77, 29.66, 3.84, 0.96, 0.18, 0.093)
  for (const x of [2.07, 3.47]) front.ledge(trim, x, 29.92, 0.18, 5.25, 0.21, 0.18)
  for (const x of [0.35, 5.31]) front.ledge(cream, x, 29.26, 0.54, 9.19, 0.83, 0.39)
  front.ledge(0xab7461, 2.77, 33.65, 0.57, 0.57, 0.07, 0.08)
  if (near) {
    for (const y of [28.42, 31.22]) front.ledge(0x534758, 2.77, y, 3.64, 0.045, 0.04, 0.145)
    for (const y of [29.22, 30.11]) front.ledge(trim, 2.77, y, 3.74, 0.09, 0.09, 0.18)
    front.ledge(trim, 2.77, 33.64, 0.07, 0.41, 0.07, 0.12)
    front.ledge(trim, 2.77, 33.71, 0.27, 0.07, 0.07, 0.12)
  }
  for (const x of [0.78, 1.76, 3.02, 5.04, 5.99]) {
    windowPane(garden, x, 27.04, 0.79, 1.51, 1)
    windowPane(garden, x, 30.31, 0.72, 1.17, 1)
  }
  garden.ledge(cream, 0.1, 29, 0.34, 8.44, 0.56, 0.05)
  const courtyard = new Wall(b, ...lot.p[4], ...lot.p[5])
  for (const x of [5.4, 6.61, 7.82, 9.03, 10.24, 11.45, 12.66, 13.87, 15.08])
    windowPane(courtyard, x, 30.09, 0.8, 1.38, 1)

  // The lower roof at the back of the garden is distinct from the tall
  // rear hall. Leave a walk between the beds and the mural next door.
  const shed = volume(w, -11.5, -13.98, 6.7, 3.6, 24.38, 27.8)
  shell(b, parts, shed.p, shed.base, shed.top, 0xb39a85, 0x7c6f60)
  for (const x of [-16.61, -11.64, -7.83]) {
    const width = x === -11.64 ? 4 : 2.01
    for (let j = 0; j < 4; j++) {
      const d = -2.52 - 2.46 * j
      const y = b.at(...point(w, x, d))
      w.ledge(0x8e785c, x, y - 0.1, width, 0.37, 2.45, d)
      w.ledge(0x62503b, x, y + 0.09, width - 0.18, 0.045, 2.21, d)
      shrub(w, x, d, 0.62 + 0.17 * (j % 3))
      if (near) shrub(w, x - width * 0.27, d + 0.56, 0.48)
    }
  }
  shrub(w, -6.18, -10.78, 3.81)
  shrub(w, -7.42, -11.4, 2.48)
  avenue(b, lot, parts, near)
  for (const [x, d, h] of [
    [-5.7, 0, 1.3],
    [-4.53, -0.3, 1.94],
    [-3.19, 0, 0.7],
    [-1.72, -0.43, 0.82],
    [8.1, -0.36, 2.46],
    [9.1, 0.05, 1.67],
    [10.7, 0.07, 0.79],
  ])
    shrub(w, x, d, h)
  return recordProfile(lot, parts)
}
