// Betty Ann Ong Chinese Recreation Center, Washington and Mason.
// USGS 2023 resolves three roof levels and the court above the playground.
// The Rec and Park feature map puts the basketball court at the Truett end.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type V, Wall, cell } from './geometry'
import { type Part, panel, point, shell, volume } from './houseDetails'
import { type Access, portalSteps } from './portalSteps'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x383333,
  red = 0x9c4740,
  concrete = 0xb0a59b,
  pale = 0xe1c697
const court = 71.49,
  play = 69.25

// Lower the coarse terrain under the actual slabs. Leave the Washington,
// Mason and Truett sidewalk sample rows untouched.
export function ongGrade(x: number, z: number, h: number) {
  if (x >= -199.95 && x <= -195 && z >= -255.98 && z <= -253.9) return 67.89
  if (x >= -221.26 && x <= -206.35 && z >= -282.18 && z <= -254.36) return court - 0.1
  if (x < -220 || x > -195 || z < -290 || z > -255) return h
  return play - 0.11
}

function glass(w: Wall, x: number, y: number, width: number, h: number, nx: number, ny: number, light = false) {
  w.face('flat', iron, x, y, width, h, 0.023)
  // The tall curtain wall reflects the sky in larger panes than the
  // short three-row gym windows. Keep the sill and canopy lines continuous.
  const colors = light ? [0x596864, 0x687d79, 0x778d8e, 0x8a9da3, 0x9bafb5, 0xb1c6ce] : [0x455556, 0x516165, 0x697a80]
  const dx = (width - 0.14) / nx,
    dy = (h - 0.14) / ny
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const col = colors[Math.round((j * (colors.length - 1)) / Math.max(1, ny - 1))]
      w.face(
        'flat',
        col,
        x + 0.07 + i * dx,
        y + 0.07 + j * dy,
        dx,
        dy,
        0.042,
        undefined,
        (i + j) % 3 === 0 ? 0.83 : 0.94,
      )
    }

  for (let i = 1; i < nx; i++) w.ledge(iron, x + (i * width) / nx, y + h / 2, 0.064, h, 0.054, 0.056)
  for (let i = 1; i < ny; i++) w.ledge(iron, x + width / 2, y + (i * h) / ny, width, 0.062, 0.054, 0.056)
}

function doubleDoor(w: Wall, height: number, notices: boolean) {
  const span = w.len / 2
  const base = w.b.at(...point(w, span, 0)) - 0.13
  w.face('flat', 0x392e28, 0, base - 0.5, w.len, height - base + 0.5, 0.03)
  for (let i = 0; i < 2; i++) {
    const x = i * span
    w.face('glass', 0xbbd0cb, x + 0.105, base + 0.29, span - 0.21, height - base - 0.42, 0.048, cell(17))
    w.ledge(iron, x + span / 2, base + 1.08, span, 0.089, 0.068, 0.065)
    w.ledge(0xcdc1a9, span + (i ? 1 : -1) * 0.133, base + 1.18, 0.034, 0.44, 0.09, 0.084)
    if (notices) {
      w.face('flat', 0xb7d7d6, x + 0.29, base + 1.37, 0.42, 0.56, 0.079)
      w.face('flat', 0xece9d9, x + 0.21, base + 1.04, 0.25, 0.23, 0.084)
    }
  }
  w.ledge(iron, span, height, w.len + 0.33, 0.27, 0.82, 0.24)
}

function towerName(w: Wall, owned?: MeshLambertMaterial[]) {
  if (!owned || typeof document === 'undefined') return
  const key = artwork(w.b, 'ong-tower', 512, 896, (g) => {
    g.fillStyle = '#3b302b'
    g.textAlign = 'center'
    g.font = 'bold 48px sans-serif'
    Array.from('鄧月薇華人康樂中心').forEach((c, i) => g.fillText(c, 337, 60 + i * 54))
    g.font = 'bold 42px Arial'
    ;['BETTY ANN ONG', 'CHINESE', 'RECREATION', 'CENTER'].forEach((s, i) => g.fillText(s, 254, 645 + i * 53, 497))
  })
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, 0.23, 64.13, w.len - 0.46, 4.55, 0.073)
}

function grounds(b: Batch, x1: number, x2: number, z1: number, z2: number, color: number) {
  // Conform the paving to the two triangles of each five-metre terrain cell.
  const y = (x: number, z: number): V => {
    const u = Math.floor(x / 5) * 5,
      v = Math.floor(z / 5) * 5
    const f = (x - u) / 5,
      g = (z - v) / 5
    const h =
      f + g <= 1
        ? b.at(u, v) * (1 - f - g) + b.at(u + 5, v) * f + b.at(u, v + 5) * g
        : b.at(u + 5, v + 5) * (f + g - 1) + b.at(u + 5, v) * (1 - g) + b.at(u, v + 5) * (1 - f)
    return [x, h + 0.036, z]
  }
  for (let x = x1; x < x2 - 0.001; x += 0.5)
    for (let z = z1; z < z2 - 0.001; z += 0.5) {
      const r = Math.min(x2, x + 0.5),
        t = Math.min(z2, z + 0.5)
      b.quad('flat', color, y(x, t), y(r, t), y(r, z), y(x, z))
    }
}

function facades(b: Batch, parts: Part[], near: boolean, owned?: MeshLambertMaterial[]) {
  const shellAt = (w: Wall, d: number, h: number, color: number, hole?: [number, number, number, number]) => {
    const xy = (u: number, v = 0) => point(w, u, -v)
    const q = [xy(0), xy(w.len), xy(w.len, d), xy(0, d)]
    if (hole) {
      const [l, r, depth, head] = hole
      shell(b, parts, [q[0], xy(l), xy(l, depth), xy(r, depth), xy(r), ...q.slice(1)], 57.5, head, color)
      shell(b, parts, q, head, h, color, 0x706f69)
      w.ledge(iron, (l + r) / 2, head, r - l, 0.09, depth, -depth / 2)
    } else shell(b, parts, q, 57.5, h, color, 0x706f69)
    w.ledge(iron, w.len / 2, h - 0.14, w.len + 0.65, 0.28, 0.72)
  }
  const north = new Wall(b, -165.44, -295.06, -188.93, -295.06)
  const hall = new Wall(b, -158.45, -253.81, -158.45, -277.7)
  const connector = new Wall(b, -159.37, -277.7, -159.37, -284.01)
  const tower = new Wall(b, -158.95, -284.01, -158.95, -286.88)
  const plaza = new Wall(b, -159.37, -286.88, -165.44, -286.88)
  // The entry has real recesses on two perpendicular sides. Its corner
  // pier projects 42 cm beyond the adjacent glass curtain wall.
  // The high returns overhang the grille wall by about a metre on
  // each street. Keep the sidewalk and shelter out from under its collider.
  shellAt(north, 17.36, 75.48, red)
  const cap = volume(north, 11.85, -8.23, 25.6, 18.26, 75.48, 75.69)
  shell(b, parts, cap.p, cap.base, cap.top, iron, 0x8e877c)
  shellAt(hall, 37.63, 74.47, 0xcf745e, [10.14, 12.84, 0.98, 66.41])
  shellAt(connector, 6.07, 73.21, 0x584d48, [0.24, 2.45, 0.54, 63.87])
  shellAt(tower, 0.42, 73.54, pale)
  shellAt(plaza, 2.87, 73.21, 0x584d48, [2.34, 4.59, 0.58, 62.73])
  for (const [x, z, y, sx, sz] of [
    [-178, -271.52, 76.19, 2.55, 5.2],
    [-172.8, -278.77, 76.78, 2.08, 1.73],
  ]) {
    const w = new Wall(b, x + sx / 2, z - sz / 2, x - sx / 2, z - sz / 2)
    const p = volume(w, sx / 2, -sz / 2, sx, sz, 74.47, y)
    shell(b, parts, p.p, p.base, p.top, 0x938d85)
  }
  for (const [x, z, span] of [
    [-158.4, -287.35, 1.44],
    [-157.93, -282.72, 1.05],
  ]) {
    const h = b.at(x, z)
    b.box(0xb2a698, x, h - 0.19, z, 1.36, 0.94, span + 0.58)
    parts.push(
      volume(
        new Wall(b, x + 0.68, z - span / 2 - 0.29, x - 0.68, z - span / 2 - 0.29),
        0.68,
        -span / 2 - 0.29,
        1.36,
        span + 0.58,
        h - 0.65,
        h + 0.28,
      ),
    )
    for (let j = 0; j < 5; j++)
      b.solid(
        'crown',
        j % 2 ? 0x526337 : 0x697440,
        x + Math.sin(j * 3) * 0.31,
        h + 0.49,
        z + span * (j / 4 - 0.5),
        1.16,
        0.74,
        0.96,
      )
  }
  if (!near) return
  const east = new Wall(b, -165.44, -286.88, -165.44, -295.06)
  const west = new Wall(b, -188.93, -295.06, -188.93, -277.7)
  for (const w of [north, east, west]) {
    w.face('flat', concrete, 0, 57.8, w.len, 7.23, 0.012)
    if (w !== north) w.ledge(iron, w.len / 2, 75.45, w.len + 0.18, 0.28, 0.93)
  }
  for (const u of [1.58, 13.01]) {
    glass(north, u, 65.04, 8.94, 3.46, 8, 3)
    glass(north, u, 70.55, 8.94, 3.36, 8, 3)
  }
  for (const u of [2.7, 4.94, 6.06, 8.3, 14.13, 16.37, 17.49, 19.73]) {
    for (const y of [66.21, 71.72]) {
      const a = north.pt(u, y + 0.13, 0.47),
        c = north.pt(u + 1.1, y + 0.13, 0.47),
        d = north.pt(u + 1.1, y + 1.1, 0.08),
        e = north.pt(u, y + 1.1, 0.08)
      b.quad('flat', 0x48616b, a, c, d, e)
      b.rod(iron, a, c, 0.055)
      b.rod(iron, a, e, 0.055)
      b.rod(iron, c, d, 0.055)
    }
  }
  glass(west, 2.4, 70.45, 8.54, 3.53, 7, 3)
  for (const y of [65.1, 70.55]) glass(east, 0.13, y, 4.92, 3.42, 4, 3)
  east.face('flat', 0x342e29, 0.16, 59.83, 2.47, 2.9, 0.04)
  east.ledge(iron, 1.37, 62.81, 2.74, 0.29, 0.83, 0.31)
  north.face('flat', 0x817974, 0.67, 60.31, 2.61, 2.54, 0.035)
  for (const u of [1.34, 2.61])
    for (const y of [60.8, 62.14]) north.face('flat', 0x4d4644, u - 0.45, y, 0.91, 0.19, 0.048)
  for (const u of [4.36, 5.8, 9.95]) {
    north.face('flat', iron, u - 0.41, 62.3, 0.82, 0.86, 0.029)
    for (let j = 1; j <= 5; j++) north.ledge(concrete, u, 62.3 + j * 0.145, 0.83, 0.034, 0.1, 0.06)
  }
  for (const [a, d] of [
    [0, 10.14],
    [12.84, hall.len],
  ])
    hall.face('flat', concrete, a, 59, d - a, 7.71, 0.015)
  hall.face('flat', 0x645b55, 0, 72.25, hall.len, 2.05, 0.016)
  for (const u of [3.75, 12.84]) glass(hall, u, 72.28, 6.4, 1.19, 5, 1)
  glass(hall, 10.14, 66.51, 2.7, 6.96, 2, 6, true)
  doubleDoor(panel(hall, 10.14, 12.84, -0.98), 66.3, false)
  hall.ledge(iron, 11.49, 66.41, 3.27, 0.55, 1.13, 0.29)
  const back = new Wall(b, -196.08, -277.7, -196.08, -253.81)
  glass(back, 0.6, 72.04, 22.66, 1.62, 19, 1)
  const patio = new Wall(b, -188.93, -277.7, -196.08, -277.7)
  glass(patio, 0.11, 69.34, 6.85, 3.69, 4, 3, true)
  glass(connector, 0.04, 63.92, 6.21, 8.48, 4, 6, true)
  glass(connector, 2.47, 61.55, 3.78, 2.38, 2, 2, true)
  doubleDoor(panel(connector, 0.24, 2.45, -0.54), 63.78, true)
  doubleDoor(panel(plaza, 2.34, 4.59, -0.58), 62.64, false)
  glass(plaza, 0.06, 62.72, 4.97, 8.25, 3, 6, true)
  glass(plaza, 0.06, 60.21, 2.21, 2.52, 2, 2)
  for (const [y, h] of [
    [60.85, 1.86],
    [69.72, 2.18],
  ])
    glass(tower, 0.77, y, 1.33, h, 1, 1)
  for (let j = 0; j < 63; j++) {
    const y = 60.62 + j * 0.202
    for (let k = 0; k < 5; k++) {
      if (k > 0 && k < 4 && (y < 62.79 || (y > 69.55 && y < 71.97))) continue
      tower.face('flat', (j + k) % 3 === 0 ? 0xd4ae78 : 0xf1dbb6, k * 0.573 + 0.012, y, 0.548, 0.157, 0.024)
    }
  }
  towerName(tower, owned)
  // The planted corner lies between two paved approaches. Keep the through
  // walk clear on the Mason side of the existing street trees.
  grounds(b, -158.46, -154.15, -277.7, -253.85, 0xbcb3a7)
  grounds(b, -159.47, -158.46, -266.65, -263.95, 0xbcb3a7)
  grounds(b, -159.92, -159.37, -280.17, -277.94, 0xc2b9aa)
  grounds(b, -159.37, -154.15, -286.88, -277.7, 0xc2b9aa)
  grounds(b, -165.44, -154.15, -297.24, -286.88, 0xc9b398)
  grounds(b, -163.96, -161.71, -286.88, -286.3, 0xc9b398)
  grounds(b, -188.93, -165.44, -296.5, -295.06, 0xbab2a8)
  grounds(b, -190.05, -188.93, -296.5, -294.72, 0xbab2a8)
}

function fence(w: Wall, parts: Part[], lo: number, y: number, h: number, near: boolean) {
  const u = w.len / 2
  w.ledge(concrete, u, (lo + y) / 2, w.len, y - lo, 0.155, -0.08)
  parts.push(volume(w, u, -0.08, w.len, 0.16, lo, y + h))
  w.ledge(iron, u, y + h, w.len, 0.05, 0.053, -0.08)
  const n = Math.ceil(w.len / 2.44)
  for (let j = 0; j <= n; j++) w.ledge(iron, (j * w.len) / n, y + h / 2, 0.049, h, 0.055, -0.08)
  if (near) w.face('chainLink', 0x665d57, 0, y, w.len, h, -0.08, [0, 0, w.len * 7, h * 7])
}

function deck(
  b: Batch,
  route: Access | undefined,
  x1: number,
  x2: number,
  z1: number,
  z2: number,
  y: number,
  color: number,
  depth = 0.32,
) {
  const x = (x1 + x2) / 2,
    z = (z1 + z2) / 2
  b.box(color, x, y - depth / 2, z, x2 - x1, depth, z2 - z1)
  if (route) route.colliders.push(route.walker.box(x, y - depth / 2, z, x2 - x1, depth, z2 - z1))
}

function courtMarkings(b: Batch, parts: Part[]) {
  const paint = 0xf1ede8,
    x = -213.57,
    z = -268.26,
    y = court + 0.015
  const line = (x: number, z: number, w: number, d: number) => b.box(paint, x, y, z, w, 0.013, d)
  for (const s of [-1, 1]) {
    line(x + s * 6.27, z, 0.056, 24.25)
    line(x, z + s * 12.11, 12.54, 0.056)
    for (const dx of [-1.77, 1.77]) line(x + dx, z + s * 9.64, 0.056, 4.93)
    line(x, z + s * 7.18, 3.54, 0.056)
    for (let j = 0; j < 14; j++) {
      const v = (i: number): V => [
        x + 1.77 * Math.cos((i * Math.PI) / 14),
        y,
        z + s * (7.18 - 1.77 * Math.sin((i * Math.PI) / 14)),
      ]
      b.rod(paint, v(j), v(j + 1), 0.052, 'matte', 'box')
    }
    const back = z + s * 10.99
    b.post(iron, x, court, z + s * 12.75, 3.54, 0.136)
    b.rod(iron, [x, court + 3.5, z + s * 12.75], [x, court + 3.5, back], 0.121)
    b.box(0xc8b9a6, x, court + 3.55, back, 1.76, 1.06, 0.095)
    b.box(0xd58c59, x, court + 3.31, back - s * 0.058, 0.66, 0.49, 0.018)
    b.box(0xded8be, x, court + 3.31, back - s * 0.07, 0.58, 0.41, 0.018)
    for (let j = 0; j < 12; j++) {
      const rim = (i: number, r: number, drop: number): V => [
        x + r * Math.sin((i * Math.PI) / 6),
        court + 3.05 - drop,
        back - s * 0.32 + r * Math.cos((i * Math.PI) / 6),
      ]
      b.rod(0xbb4528, rim(j, 0.235, 0), rim(j + 1, 0.235, 0), 0.034)
      b.rod(paint, rim(j, 0.23, 0), rim(j + 1, 0.143, 0.32), 0.013)
    }
    const post = new Wall(b, x + 0.09, z + s * 12.75, x - 0.09, z + s * 12.75)
    parts.push(volume(post, 0.09, 0, 0.18, 0.18, court, court + 3.52))
  }
}

function equipment(b: Batch, parts: Part[]) {
  // The Rec and Park photo shows a cone net, blue tube slide and orange
  // balance beams on the light rubber mat. Positions follow high returns.
  const blue = 0x37749e
  const net = (n: number, j: number): V => {
    const a = (Math.PI * n) / 6,
      r = 1.78 * (1 - j / 6)
    return [-202.85 + r * Math.cos(a), play + 0.17 + j * 0.49, -264.09 + r * Math.sin(a)]
  }
  b.post(iron, -202.85, play, -264.09, 3.14, 0.141)
  for (let n = 0; n < 12; n++) {
    b.rod(blue, net(n, 0), net(n, 6), 0.032)
    for (let j = 0; j < 6; j++) b.rod(j === 2 ? iron : blue, net(n, j), net(n + 1, j), j === 2 ? 0.074 : 0.028)
  }
  parts.push(volume(new Wall(b, -201.78, -265.16, -203.92, -265.16), 1.07, -1.07, 2.14, 2.14, play, play + 1.9))
  const start: V = [-202.96, 72.06, -282.4],
    end: V = [-202.96, 70, -277.47]
  b.rod(blue, start, end, 0.9)
  b.rod(0x273741, end, [end[0], end[1] - 0.02, end[2] + 0.04], 0.74)
  b.post(iron, start[0], play, start[2], 2.65, 0.119)
  for (let i = 0; i < 7; i++) {
    const v = (k: number): V => [
      -202.96 + 1.96 * Math.cos((k * Math.PI) / 7),
      play + 0.16 + 2.92 * Math.sin((k * Math.PI) / 7),
      -288.5,
    ]
    b.rod(0x81989a, v(i), v(i + 1), 0.079)
    if (i < 4) b.rod(blue, v(i), v(7 - i), 0.037)
  }
  for (const [x, z] of [
    [-202.96, -280],
    [-202.96, -288.5],
  ]) {
    const w = new Wall(b, x + 0.48, z - 1.8, x - 0.48, z - 1.8)
    parts.push(volume(w, 0.48, -1.8, 0.96, 3.6, play, play + 1.74))
  }
  for (const z of [-270, -273]) {
    b.post(iron, -201.08, play, z, 0.48, 0.28)
    b.rod(0x437157, [-202.66, play + 0.28, z], [-199.5, play + 0.63, z], 0.092)
    for (const s of [-1, 1]) b.box(0xeb923c, -201.08 + s * 1.58, play + 0.47 + s * 0.175, z, 0.42, 0.091, 0.36)
  }
}

function yard(b: Batch, parts: Part[], near: boolean, route?: Access) {
  // The stop shares the concrete corner apron. Its back panel and
  // bench sit behind the eastbound path, away from the crosswalk.
  const stop = new Wall(b, -162.94, -294.58, -165.34, -294.58)
  const floor = b.at(-164.14, -294.58)
  for (const x of [0.08, 2.32]) stop.ledge(iron, x, (floor + 63) / 2, 0.084, 63 - floor, 0.074)
  stop.ledge(0x849696, 1.2, floor + 1.32, 2.25, 1.95, 0.045)
  stop.ledge(0x6d6a67, 1.2, floor + 0.45, 2.22, 0.12, 0.38, 0.22)
  parts.push(volume(stop, 1.2, 0.17, 2.4, 0.5, floor - 0.18, 63.13))
  for (let i = 0; i < 8; i++) {
    const pt = (n: number, out: number) => stop.pt(n * 0.3, 63.19 + 0.11 * Math.sin((n * Math.PI) / 2), out)
    b.quad('flat', 0xb3372b, pt(i, -0.08), pt(i + 1, -0.08), pt(i + 1, 1.68), pt(i, 1.68))
    b.rod(0x913729, pt(i, 1.68), pt(i + 1, 1.68), 0.097)
  }
  const surface = near ? route : undefined,
    mat = 0xcda366
  // Slabs have matching box tops. The wall collider used on ordinary
  // buildings only seals their edges and would drop walkers through them.
  deck(b, surface, -221.26, -206.35, -282.18, -254.3, court, 0x394979, 2.55)
  deck(b, surface, -206.35, -196.08, -282.18, -256.2, play, mat)
  deck(b, surface, -206.35, -199.95, -256.2, -254.3, play, mat)
  const truett = new Wall(b, -199.95, -254.3, -199.95, -256.2)
  portalSteps(truett, play, 2.12, near, surface, [0.07, 1.83], concrete, 68.06)
  if (near) grounds(b, -197.83, -196.08, -256.18, -253.82, concrete)
  deck(b, surface, -221.26, -188.93, -293.88, -282.18, play, mat)
  deck(b, surface, -221.26, -199.19, -294.56, -293.88, play, mat)
  deck(b, surface, -197.17, -188.93, -294.56, -293.88, play, mat)
  deck(b, surface, -196.08, -188.93, -282.18, -277.7, play, mat)
  const line = (x: number, z: number, x2: number, z2: number) => new Wall(b, x, z, x2, z2)
  const west = line(-221.25, -282.18, -221.25, -254.36)
  const east = line(-206.36, -254.36, -206.36, -282.18)
  fence(west, parts, 70.8, court + 0.13, 3.15, near)
  fence(panel(east, 2.27, east.len, 0), parts, play - 0.17, court + 0.13, 3.15, near)
  fence(line(-221.25, -254.36, -206.35, -254.36), parts, 70.89, court + 0.13, 3.15, near)
  fence(line(-206.35, -254.36, -199.95, -254.36), parts, 67.39, play + 0.29, 2.09, near)
  const rail = line(-206.35, -282.18, -221.25, -282.18)
  fence(panel(rail, 0, 9.31, 0), parts, play - 0.21, court + 0.13, 3.15, near)
  fence(panel(rail, 11.68, rail.len, 0), parts, play - 0.21, court + 0.13, 3.15, near)
  const north = panel(rail, 9.31, 11.68, 0)
  const south = panel(east, 0.18, 2.27, 0)
  for (const w of [north, south]) {
    portalSteps(w, court, 4.13, near, surface, [0.054, w.len - 0.054], concrete, play)
    for (const x of [0, w.len]) parts.push(volume(w, x, 2.06, 0.086, 4.12, play - 0.2, court + 0.99))
  }
  fence(line(-188.93, -294.72, -190.05, -294.72), parts, 64.5, 69.73, 2.2, near)
  const curb = line(-190.05, -294.72, -221.26, -294.72)
  fence(panel(curb, 0, 7.12, 0), parts, 64.5, 69.73, 2.2, near)
  fence(panel(curb, 9.14, 25.46, 0), parts, 64.5, 69.73, 2.2, near)
  const service = panel(curb, 7.12, 9.14, -0.64)
  fence(service, parts, 65.2, 69.73, 2.2, near)
  for (const x of [7.12, 9.14]) {
    const p = volume(curb, x, -0.35, 0.096, 0.7, 65.2, 69.73)
    shell(b, parts, p.p, p.base, p.top, concrete)
  }
  const gate = panel(curb, 25.46, curb.len, 0)
  fence(gate, parts, 68.17, 69.43, 1.96, near)
  courtMarkings(b, parts)
  equipment(b, parts)
  if (near) {
    const base = b.at(...point(service, 1, 0))
    service.face('flat', iron, 0, base - 0.27, 2.02, 2.76, 0.027)
    service.face('flat', 0x504749, 0.09, base + 0.06, 1.84, 2.27, 0.051)
    service.face('flat', 0xebe7de, 0.83, base + 1.3, 0.34, 0.43, 0.072)
    gate.face('flat', 0x255948, 0.45, 70.13, 0.81, 1.11, 0.052)
    for (let i = 0; i < 5; i++) gate.face('flat', 0xefe4d9, 0.56, 70.32 + 0.16 * i, 0.54, 0.036, 0.066)
    for (const x of [0, 1.36, 2.76, 4.63, 5.75]) gate.ledge(iron, x, 70.33, 0.075, 2.08, 0.081, 0.049)
    grounds(b, -221.28, -190.1, -296.69, -294.72, 0xb7b0a7)
    grounds(b, -199.19, -197.17, -294.72, -294.08, 0xb7b0a7)
  }
}

export function ongCenter(b: Batch, item: Building, near: boolean, route?: Access, owned?: MeshLambertMaterial[]) {
  const parts: Part[] = []
  facades(b, parts, near, owned)
  yard(b, parts, near, route)
  return recordProfile(item, parts)
}
