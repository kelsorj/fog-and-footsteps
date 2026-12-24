// East side of Bradford, below Powhattan. Use the sides of the houses
// to register each front. The source rings include a flight of steps and
// an upper bay as though they were full-height rooms.
import { type Batch, type Building, Wall, cell } from './geometry'
import { bay, ivory, panel, point, ridge, shell, shrub, tileEdge, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const ink = 0x202632,
  concrete = 0xbbb4a7
function windowGroup(
  w: Wall,
  x: number,
  y: number,
  width: number,
  height: number,
  panes: number,
  rail = 0,
  trim = ivory,
) {
  const left = x - width / 2
  w.face('flat', trim, left, y, width, height, 0.03)
  w.face(
    'glass',
    0x91aaba,
    left + 0.065,
    y + 0.065,
    width - 0.13,
    height - 0.13,
    0.046,
    cell(16 + (Math.floor(x + y) % 16)),
  )
  for (let i = 1; i < panes; i++) {
    const inset = panes === 3 ? (i === 1 ? 0.22 : 0.78) : i / panes
    w.face('flat', trim, left + width * inset - 0.025, y, 0.05, height, 0.063)
  }
  if (rail) w.face('flat', trim, left, y + rail, width, 0.056, 0.066)
  w.ledge(trim, x, y, width + 0.057, 0.058, 0.118, 0.052)
}
function approach(
  w: Wall,
  x: number,
  width: number,
  y: number,
  paint: number,
  near: boolean,
  access?: Access,
  run = 0,
  landing = 0.76,
) {
  const left = x - width / 2,
    right = x + width / 2
  w.ledge(paint, x, y - 0.13, width, 0.26, landing, landing / 2)
  if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.1, landing / 2), width, 0.2, landing, w.yaw))
  if (run) portalSteps(panel(w, left, right, landing), y, run, near, access, [], paint)
  const start = landing + run
  // The lower garages sit much closer to Bradford. End each strip on the
  // concrete walk, well outside the 4.5 m half-width of the carriageway.
  const sidewalk = (u: number) => {
    const [X, Z] = point(w, u, 0)
    return ((X + 913.11) * 163.32 + (Z - 5553.65) * 37.78) / Math.hypot(163.32, 37.78) - 5.62
  }
  const length = Math.min(sidewalk(left), sidewalk(right))
  // At a garage the apron meets the sill without any treads.
  const pt = (u: number, d: number) => w.pt(u, d === start && !run ? y : w.b.at(...point(w, u, d)) + 0.029, d)
  for (let i = 0; i < 8; i++) {
    const a = start + ((length - start) * i) / 8,
      b = start + ((length - start) * (i + 1)) / 8
    w.b.quad('flat', concrete, pt(left, a), pt(left, b), pt(right, b), pt(right, a))
    if (near && i && i % 3 === 0) w.b.rod(0x938e83, pt(left, a), pt(right, a), 0.018)
  }
}

function courses(w: Wall, floor: number, top: number, trim: number) {
  for (let y = floor + 0.17; y < top; y += 0.17) w.face('flat', trim, 0, y, w.len, 0.015, 0.009)
}

function drive(
  f: Wall,
  x: number,
  y: number,
  width: number,
  paint: number,
  near: boolean,
  access?: Access,
  glassRows = 0,
) {
  const left = x - width / 2,
    cols = glassRows === 4 ? 3 : 2
  f.face('flat', ivory, left - 0.105, y - 0.46, width + 0.21, 2.83, 0.018)
  f.face('flat', paint, left, y - 0.46, width, 2.72, 0.034)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < cols; i++) {
      const glass = glassRows === 4 || (glassRows === 1 && j === 2)
      f.face(
        'flat',
        glass ? ink : paint,
        left + (i * width) / cols + 0.048,
        y + 0.06 + j * 0.55,
        width / cols - 0.096,
        0.43,
        0.051,
        undefined,
        glass ? 1 : 0.78,
      )
      if (near && j === 0 && glassRows !== 4)
        for (let k = 0; k < 6; k++)
          f.face('flat', ink, x + ((i - 0.5) * width) / cols + (k - 3) * 0.046, y + 0.11, 0.02, 0.115, 0.067)
    }
  approach(f, x, width, y, concrete, near, access)
}

function pickets(w: Wall, y: number, near: boolean) {
  for (const h of [0.16, 0.68]) w.ledge(ivory, w.len / 2, y + h, w.len, 0.073, 0.062, 0)
  const count = Math.ceil(w.len / 0.167)
  for (let j = 0; j <= count; j++) {
    const x = (w.len * j) / count
    w.ledge(ivory, x, y + 0.46, 0.09, 0.92, 0.054, 0.036)
    if (near)
      w.b.triangle(
        'flat',
        ivory,
        w.pt(x - 0.045, y + 0.92, 0.06),
        w.pt(x + 0.045, y + 0.92, 0.06),
        w.pt(x, y + 1.01, 0.06),
      )
  }
}

function gable(w: Wall, p: Building['p'], base: number, parts: Part[], near: boolean, access?: Access) {
  const b = w.b,
    paint = 0x8eb5c3,
    f = panel(w, 0, w.len, -1.15),
    door = panel(w, 0, w.len, -2.24)
  const step = 42.96,
    eave = 46.03,
    high = 49.28
  // Blue house. The high returns at the left of the pickets are a tree.
  shell(
    b,
    parts,
    [point(door, 0, 0), point(door, 4.5, 0), point(f, 4.5, 0), point(f, w.len, 0), p[7], p[0]],
    base,
    eave,
    paint,
  )
  ridge(f, 0, w.len, eave, high, 10.15, 0x455360, paint, false)
  const attic = panel(f, 0, w.len, 0.2)
  for (const end of [0, w.len]) {
    b.rod(ivory, f.pt(end, eave, 0.27), f.pt(w.len / 2, high, 0.27), 0.145)
    b.rod(0x486679, f.pt(end + 0.12 * (end ? -1 : 1), eave, 0.27), f.pt(w.len / 2, high - 0.16, 0.27), 0.069)
  }
  windowGroup(attic, w.len / 2, 46.61, 1.52, 1.32, 2, 0.65)
  f.ledge(ivory, w.len / 2, eave, w.len + 0.29, 0.18, 0.54, 0.01)
  f.ledge(0x698996, w.len / 2, eave - 0.134, w.len + 0.18, 0.086, 0.52, 0.02)
  f.ledge(paint, 2.25, eave - 0.19, 4.5, 0.32, 1.18, -0.52)
  if (near) {
    courses(panel(door, 0, 4.5, 0), step, eave - 0.36, 0x658797)
    courses(panel(f, 4.5, w.len, 0), 40.26, eave, 0x7497a1)
  }
  drive(f, 6.09, 40.39, 2.65, 0xafc6cc, near, access, 1)
  const angles = bay(
    f,
    [
      [4.53, 0],
      [5.06, 0.59],
      [7.05, 0.59],
      [w.len, 0],
    ],
    43.02,
    45.8,
    paint,
    parts,
  )
  for (const face of angles) windowGroup(face, face.len / 2, 43.56, face.len - 0.17, 1.68, 1, 0.85)
  f.ledge(ivory, 6.09, 43.47, 3.08, 0.104, 0.77, 0.28)
  windowGroup(door, 1.39, 43.56, 1.82, 1.74, 2, 0.85)
  door.face('flat', ivory, 3.12, step, 1.14, 2.26, 0.025)
  door.face('flat', 0x1c3341, 3.215, step, 0.95, 2.16, 0.043)
  door.ledge(0xb99553, 3.31, step + 1, 0.063, 0.063, 0.063, 0.089)
  for (const x of [0.12, 2.87, 4.5]) f.ledge(ivory, x, 44.31, 0.128, 2.86, 0.138, 0.08)
  f.ledge(paint, 1.46, 42.38, 2.92, 2.14, 0.22, 0.05)
  f.ledge(ivory, 1.46, 43.49, 2.92, 0.081, 0.29, 0.072)
  parts.push(volume(f, 1.46, 0.05, 2.92, 0.22, 41.31, 43.49))
  const stair = panel(w, 2.91, 4.46, -0.87)
  // The porch carries the entire landing behind both the rail and the stairs.
  w.ledge(0x656f73, 2.25, step - 0.17, 4.5, 0.34, 1.38, -1.55)
  if (access) access.colliders.push(access.walker.box(...w.pt(2.25, step - 0.1, -1.55), 4.5, 0.2, 1.38, w.yaw))
  portalSteps(stair, step, 3.03, near, access, [], 0x69757c)
  for (const x of [0, stair.len]) {
    b.rod(ivory, stair.pt(x, step + 0.84, 0), stair.pt(x, 41.49, 3.03), 0.085)
    b.rod(ivory, stair.pt(x, step + 0.11, 0), stair.pt(x, 40.77, 3.03), 0.11)
    for (let j = 0; j <= 15; j++) b.post(ivory, ...stair.pt(x, step + 0.11 - j * 0.153, (3.03 * j) / 15), 0.74, 0.048)
  }
  w.ledge(0x985540, 1.39, 41.02, 2.78, 0.82, 0.22, 2.33)
  pickets(panel(w, 0, 2.78, 2.33), 41.43, near)
  parts.push(volume(w, 1.39, 2.33, 2.78, 0.22, 40.61, 42.42))
  // Swing the gate back against the stair rails for access.
  for (const x of [2.78, 4.53]) {
    const leaf = new Wall(b, ...point(w, x, 2.33), ...point(w, x, 1.52))
    pickets(leaf, 40.83, near)
    b.rod(ivory, leaf.pt(0, 41.02, 0.07), leaf.pt(0.81, 41.62, 0.07), 0.056)
  }
  for (const x of [0.49, 1.52, 2.34]) shrub(w, x, 0.65, 1.77)
  return volume(f, w.len / 2, -4.93, 1.34, 10.23, eave, high)
}

function olive(w: Wall, p: Building['p'], base: number, parts: Part[], near: boolean, access?: Access) {
  const b = w.b,
    tint = 0x63684b,
    top = 45.22,
    f = panel(w, 0, w.len, -1.61),
    garage = panel(w, 0, w.len, -3.12)
  shell(
    b,
    parts,
    [
      point(f, 0, 0),
      point(f, 0.24, 0),
      point(garage, 0.24, 0),
      point(garage, 4.61, 0),
      point(f, 4.61, 0),
      point(f, w.len, 0),
      p[0],
      p[1],
    ],
    base,
    top,
    tint,
  )
  bay(
    w,
    [
      [0.24, -3.12],
      [0.24, -1.61],
      [4.61, -1.61],
      [4.61, -3.12],
    ],
    41.73,
    top,
    tint,
    parts,
  )
  drive(garage, 1.98, 39.37, 2.93, 0x899693, near, access, 4)
  // In both uphill views the white door sits in the return of the garage.
  const side = new Wall(b, ...point(garage, 4.61, 0), ...point(f, 4.61, 0))
  side.face('flat', 0x352d25, 0.12, 39.07, 1.27, 2.33, 0.021)
  side.face('flat', ivory, 0.25, 39.09, 1.01, 2.18, 0.035)
  side.ledge(ink, 1.15, 40.12, 0.066, 0.066, 0.084, 0.077)
  approach(garage, 4.02, 1.11, 39.09, concrete, near, access, 0.77, 1.38)
  for (const [x, width, n] of [
    [2.34, 2.67, 3],
    [5.99, 1.76, 2],
  ]) {
    f.face('flat', 0x36382d, x - width / 2 - 0.064, 42.68, width + 0.128, 1.78, 0.021)
    windowGroup(f, x, 42.73, width, 1.68, n)
    f.ledge(0x433f35, x, 44.69, width + 0.25, 0.14, 0.46, 0.187)
    if (near)
      for (let i = 0; i < width + 0.23; i += 0.14)
        b.rod(
          0x514e3f,
          f.pt(x - width / 2 - 0.09 + i, 44.81, 0.036),
          f.pt(x - width / 2 - 0.09 + i, 44.54, 0.52),
          0.112,
        )
  }
  f.face('flat', ink, 4.95, 39.82, 2.44, 1.75, 0.019)
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 10; i++)
      f.face('flat', 0x6b8580, 5 + i * 0.235, 39.86 + j * 0.237, 0.207, 0.205, 0.041, undefined, (i + j) % 2 ? 0.85 : 1)
  for (const x of [5.03, 5.96, 6.8, 7.26]) shrub(w, x, -0.67, 1.22)
  w.ledge(0x514a34, 6.27, 38.04, 2.58, 1.21, 0.41, -0.57)
  parts.push(volume(w, 6.27, -0.57, 2.58, 0.41, 37.44, 38.65))
  b.post(0x5c4c32, ...w.pt(7.05, 37.61, -0.69), 3.98, 0.23)
  for (let k = 0; k < 5; k++)
    b.solid(
      'crown',
      k % 2 ? 0x2c4629 : 0x384e2e,
      ...w.pt(7.05, 39.48 + 1.02 * k, -0.69),
      1.86 - k * 0.26,
      2.7,
      1.89 - k * 0.24,
    )
}

function tiles(w: Wall, p: Building['p'], base: number, parts: Part[], near: boolean, access?: Access) {
  const b = w.b,
    paint = 0x829aa7,
    top = 42.83,
    f = panel(w, 0, w.len, -1.52),
    door = panel(w, 0, w.len, -3.18)
  shell(
    b,
    parts,
    [
      point(f, 0, 0),
      point(f, 4.04, 0),
      point(door, 4.04, 0),
      point(door, 6.32, 0),
      point(f, 6.32, 0),
      point(f, w.len, 0),
      p[5],
      p[6],
    ],
    base,
    top,
    paint,
  )
  bay(
    w,
    [
      [4.04, -3.18],
      [4.04, -1.52],
      [6.32, -1.52],
      [6.32, -3.18],
    ],
    39.65,
    top,
    paint,
    parts,
  )
  drive(f, 2.13, 37.34, 3.12, 0x425968, near, access)
  tileEdge(f, top + 0.17)
  f.ledge(0x995445, w.len / 2, top + 0.09, w.len, 0.27, 0.39, 0.04)
  const faces = bay(
    f,
    [
      [0.68, 0],
      [1.26, 0.88],
      [3.11, 0.88],
      [3.72, 0],
    ],
    39.97,
    42.72,
    paint,
    parts,
  )
  for (const face of faces) {
    const x = face.len / 2,
      h = face.len - 0.31
    windowGroup(face, x, 40.55, h, 1.51, face === faces[1] ? 2 : 1)
    for (const y of [0.38, 0.76, 1.13]) face.face('flat', ivory, x - h / 2, 40.55 + y, h, 0.021, 0.069)
    if (near)
      for (let i = 1; i < Math.round(h / 0.24); i++)
        face.face('flat', ivory, x - h / 2 + (i * h) / Math.round(h / 0.24), 40.55, 0.019, 1.49, 0.071)
    tileEdge(face, 42.66)
  }
  windowGroup(f, 5.79, 40.43, 1.41, 1.5, 2)
  b.rod(0x566670, f.pt(3.91, 39.69, 0.054), f.pt(3.91, 42.38, 0.054), 0.056)
  const x = 5.18,
    y = 37.21
  door.face('flat', 0x392e24, x - 1.08, y, 2.16, 2.26, 0.021)
  door.face('flat', 0xb78844, x - 0.58, y, 1.16, 2.18, 0.03)
  for (const u of [-0.81, 0.81]) door.face('flat', 0x3c4a4e, x + u - 0.145, y + 0.42, 0.29, 1.59, 0.041)
  const oval = (t: number) => door.pt(x + 0.235 * Math.cos(t), y + 1.28 + 0.59 * Math.sin(t), 0.043)
  for (let i = 0; i < 20; i++)
    b.triangle('flat', ink, door.pt(x, y + 1.28, 0.043), oval((i * Math.PI) / 10), oval(((i + 1) * Math.PI) / 10))
  const arch = (t: number) => door.pt(x + 1.05 * Math.cos(t), y + 2.13 + 0.245 * Math.sin(t), 0.139)
  for (let i = 0; i < 16; i++) {
    b.rod(ink, arch((i * Math.PI) / 16), arch(((i + 1) * Math.PI) / 16), 0.045)
    if (i % 3 === 2) b.rod(ink, door.pt(x, y + 2.13, 0.14), arch((i * Math.PI) / 16), 0.022)
  }
  for (const h of [0.12, 0.39, 2.13]) door.ledge(ink, x, y + h, 2.09, 0.037, 0.039, 0.136)
  for (let i = -5; i <= 5; i++) if (i !== 0) door.ledge(ink, x + i * 0.21, y + 1.08, 0.024, 2.15, 0.03, 0.134)
  const brick = 0xa5503c
  approach(door, x, 1.98, y, brick, near, access, 1.42)
  for (const u of [4, 6.37]) {
    w.ledge(brick, u, 36.72, 0.3, 1.29, 1.11, -1.73)
    parts.push(volume(w, u, -1.73, 0.3, 1.11, 36.075, 37.365))
    b.rod(ink, w.pt(u, 38.06, -2.36), w.pt(u, 37.2, -1.06), 0.042)
  }
  shrub(w, 3.97, -1.54, 1.24)
  shrub(w, 6.89, -1.61, 2.34)
  for (let i = 0; i < 12; i++)
    b.solid(
      'crown',
      i % 3 === 0 ? 0x5d343a : i % 2 ? 0x973861 : 0x8f2754,
      ...w.pt(7.13 + 0.36 * Math.sin(i * 4.1), 37.8 + 0.28 * i, -1.63 + 0.16 * Math.cos(i)),
      1.16,
      1.33,
      1.37,
    )
}

export function bernalNext5(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const { id, p } = item,
    base = item.base - 1,
    parts: Part[] = [],
    access = near ? route : undefined
  const same = (x: number, z: number, n: number) => p.length === n && p[0][0] === x && p[0][1] === z
  if (id === '0141893' && same(-905.11, 5607.51, 8)) {
    const cap = gable(new Wall(b, ...p[1], ...p[6]), p, base, parts, near, access)
    recordProfile(item, [...parts, cap])
  } else if (id === '0115358' && same(-908.77, 5622.19, 4)) {
    olive(new Wall(b, ...p[2], ...p[3]), p, base, parts, near, access)
    recordProfile(item, parts)
  } else if (id === '0095886' && same(-922.67, 5619.04, 7)) {
    tiles(new Wall(b, ...p[0], ...p[4]), p, base, parts, near, access)
    recordProfile(item, parts)
  } else return
  return parts
}
