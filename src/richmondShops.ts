import { Wall } from './geometry'
import { bay, panel, point, shell, volume, windowPane } from './houseDetails'
import { block, sign, type Site } from './marquee'

const trim = 0xd9d3bf, glass = 0x1e3038, metal = 0x544e49

function glazing(w: Wall, left: number, right: number, floor: number, h: number, n: number, near: boolean) {
  w.face('flat', glass, left, floor, right - left, h, 0.04)
  w.face('flat', 0x384955, left, floor + h * 0.74, right - left, h * 0.26, 0.05)
  w.ledge(metal, (left + right) / 2, floor + h * 0.74, right - left, 0.064, 0.1, 0.08)
  if (near) for (let i = 0; i <= n; i++)
    w.ledge(0x928e81, left + i * (right - left) / n, floor + h / 2, 0.072, h, 0.13, 0.075)
}

function entrance(w: Wall, center: number, y: number, width: number) {
  const frame = 0xbbb9aa
  const left = center - width / 2
  w.face('flat', 0x304351, left, y, width, 2.48, 0.19)
  for (const u of [left, center, left + width])
    w.ledge(frame, u, y + 1.24, 0.077, 2.48, 0.095, 0.22)
  for (const h of [0.13, 1.03, 2.47])
    w.ledge(frame, center, y + h, width, h === 0.13 ? 0.24 : 0.084, 0.1, 0.22)
  for (const du of [-0.14, 0.14]) w.ledge(0x493e38, center + du, y + 1.13, 0.045, 0.57, 0.05, 0.3)
}

function awning(w: Wall, left: number, right: number, y: number, r: number, color: number) {
  const corner = (x: number, a: number) => w.pt(x, y + r * Math.sin(a), 0.04 + r * Math.cos(a))
  for (let k = 0; k < 8; k++) {
    const a = Math.PI * k / 16, b = Math.PI * (k + 1) / 16
    w.b.quad('flat', color, corner(left, a), corner(right, a), corner(right, b), corner(left, b))
    w.b.triangle('flat', color, w.pt(left, y), corner(left, a), corner(left, b))
    w.b.triangle('flat', color, w.pt(right, y), corner(right, b), corner(right, a))
  }
  w.ledge(color, (left + right) / 2, y - 0.16, right - left, 0.32, 0.08, r + 0.02)
  w.ledge(0x595148, (left + right) / 2, y - 0.02, right - left, 0.05, r, r / 2)
}

export function arguelloMarket(s: Site) {
  const { w, lot, parts, near } = s
  const salmon = 0xc78266, canvas = 0xe3dfd2
  // The back service wing is a full story shorter than the sign wall.
  const p = lot.p
  shell(w.b, parts, [p[0], p[1], p[2], p[3], p[4], [-4531.6, 1108.77]], 66, 74.27, salmon, 0xd4d1c4)
  shell(w.b, parts, [[-4531.6, 1108.77], p[5], p[6], p[7]], 66, 71.55, trim)
  block(s, 0.05, w.len - 0.1, -1.7, -0.04, 74.25, 77.5, salmon)
  w.ledge(0x906350, w.len / 2, 77.44, w.len, 0.12, 1.88, -0.82)
  glazing(w, 0.45, w.len - 0.45, 68.78, 3.11, 9, near)
  entrance(w, 3.95, 68.86, 2.23)
  awning(w, 0.16, w.len - 0.16, 71.93, 1.42, canvas)
  awning(w, 0.16, 5.65, 73.35, 1.3, canvas)
  w.ledge(0x742b35, 6, 75.54, 7.24, 0.96, 0.21, 0.09)
  sign(s, w, 'market', 6, 75.09, 7.2, 0.9, 0.21, ['ARGUELLO MARKET'], '#fff3db', '#7f2e35')
  sign(s, w, 'canvas', 8.65, 71.61, 5.6, 0.32, 1.5, ['A R G U E L L O   M A R K E T'], '#772930', '#e3dfd2')
  if (!near) return
  for (const u of [1.48, 6.9, 9.26, 11.62, 13.54]) {
    const y = w.b.at(...point(w, u, 0.82))
    w.b.post(metal, ...w.pt(u, y, 0.82), 0.76, 0.08)
    w.ledge(0x996349, u, y + 0.74, 0.77, 0.07, 0.74, 0.82)
    for (const x of [u - 0.65, u + 0.65]) {
      w.ledge(0xaa6e44, x, y + 0.44, 0.42, 0.08, 0.45, 0.82)
      w.ledge(0xa56745, x + Math.sign(x - u) * 0.2, y + 0.7, 0.05, 0.49, 0.45, 0.82)
      for (const d of [0.65, 0.99]) w.b.post(metal, ...w.pt(x, y, d), 0.42, 0.05)
    }
  }
}

export function marketNeighbor(s: Site) {
  const { w, parts, near, lot } = s
  shell(w.b, parts, lot.p, 67.8, 77.39, 0xb6a08b, 0x8d8985)
  glazing(w, 0.15, w.len - 0.2, 69.06, 3.18, 6, near)
  for (const [i, u] of [1.97, 5.7].entries()) {
    awning(w, u - 1.63, u + 1.63, 71.86, 0.85, i ? 0x693b39 : 0x32486a)
    entrance(w, u + 0.79, 69.09, 1.2)
    const faces = bay(w, [[u - 1.6, 0], [u - 1.03, 0.88], [u + 1.03, 0.88], [u + 1.6, 0]],
      72.85, 76.98, 0xc9b999, parts)
    for (const face of faces) windowPane(face, face.len / 2, 73.63, face.len - 0.19, 2.42, face.len > 2 ? 2 : 1)
    w.ledge(trim, u, 77.09, 3.59, 0.22, 1.12, 0.5)
  }
  block(s, 0.7, 7, -14.5, -6.2, 77.38, 79.9, 0x7f7a71)
}

// La Playa faces the parking lot. The 48th Avenue wall is almost blind.
// Recess the glazing behind the roofline so the sheltered walk stays open.
export function laPlaya(s: Site) {
  const { lot, w, parts, near } = s
  const p = [...lot.p]
  p[0] = point(w, w.len, -4.32)
  p[11] = point(w, 0, -4.32)
  shell(w.b, parts, p, 7.7, 15.24, 0xe0d9c3, 0xd4d0c7)
  const wall = panel(w, 0, w.len, -4.32)
  glazing(wall, 1, w.len - 1, 10.22, 4.33, 38, near)
  for (const u of [34, 42]) entrance(wall, u, 10.33, 3.95)
  if (near) for (const i of [3, 5]) {
    const rear = new Wall(w.b, ...p[i], ...p[i + 1])
    for (let h = 10.45; h < 15.24; h += 0.26)
      rear.face('flat', 0xbbb4a1, 0, h, rear.len, 0.021, 0.025)
    rear.ledge(trim, rear.len / 2, 15.21, rear.len, 0.14, 0.3)
  }
  for (const u of [6, 14, 22, 30, 38, 46]) {
    block(s, u - 0.23, u + 0.23, -1.84, -1.27, 9.6, 14.88, 0xbaa58c)
    if (near) w.ledge(metal, u, 10.66, 0.55, 0.72, 0.68, -1.56)
  }
  // The hip slopes out from the raised center on all four sides.
  const corners = [[-0.25, 0], [53.5, 0], [53.5, -49.2], [-0.25, -49.2]]
  const low = corners.map(([x, z]) => w.pt(x, 14.73, z))
  const high = corners.map(([x, z]) => w.pt(x + (x < 0 ? 2.4 : -2.4), 17.7, z + (z < 0 ? 2.4 : -2.4)))
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    w.b.quad('flat', 0xb8afa2, low[i], low[j], high[j], high[i])
    w.b.rod(0x71665e, high[i], high[j], 0.17)
    w.b.rod(0x776e64, low[i], low[j], 0.13)
    if (near) for (let k = 0; k < 92; k++) {
      const a = k / 92
      const at = (v: typeof low) => v[i].map((n, m) => n + a * (v[j][m] - n)) as typeof low[number]
      w.b.rod(0x82786d, at(low), at(high), 0.042)
    }
  }
  w.ledge(0xb3a89c, 26.63, 14.65, 53.73, 0.16, 4.45, -2.2)
  parts.push(volume(w, 26.63, -2.2, 53.73, 4.45, 14.57, 14.82))
  w.ledge(0xd4d1c6, 26.63, 17.61, 48.95, 0.16, 44.4, -24.6)
  parts.push(volume(w, 26.63, -24.6, 48.95, 44.4, 15.23, 17.7))
  w.ledge(0xc0b8ae, 26.63, 16.24, 8.9, 1.31, 1.32, -0.58)
  sign(s, w, 'market', 25.94, 15.6, 7.46, 1.28, 0.09, ['SAFEWAY'], '#292532', '#c0b8ae')
  w.b.rod(0xb52036, w.pt(30.53, 16.24, 0.1), w.pt(30.53, 16.24, 0.2), 1.06, 'matte', 'wheel')
}

// The small second survey polygon covers only the projecting canopy.
export function laPlayaCanopy({ lot, w, parts, near }: Site) {
  const p = lot.p
  shell(w.b, parts, p, 13.45, 13.69, 0x8b827b)
  w.ledge(trim, w.len / 2, 13.43, w.len, 0.14, 0.16)
  for (const u of [0.13, w.len - 0.13]) {
    w.ledge(metal, u, 11.85, 0.13, 3.3, 0.13, -0.1)
    parts.push(volume(w, u, -0.1, 0.13, 0.13, 10, 13.5))
  }
  const back = new Wall(w.b, ...p[1], ...p[0])
  w.b.quad('flat', 0xaca399, w.pt(0, 13.7), w.pt(w.len, 13.7), back.pt(back.len, 14.84), back.pt(0, 14.84))
  if (near) for (let u = 0; u < w.len; u += 0.42)
    w.b.rod(0x827770, w.pt(u, 13.7), back.pt(u, 14.84), 0.04)
  parts.push(volume(w, w.len / 2, -1.67, w.len, 0.5, 13.69, 14.84))
}

// The north elevation has a service entrance. Behind the high fascia
// two banks of dark panels follow the shallow crown of the long roof.
export function serviceBays(s: Site) {
  const { lot, w, parts, near } = s
  const white = 0xe2e4e2, red = 0x9e2425
  // The eastern projection is the roof of the drive-through. The wall
  // carrying the roll-up doors is about 16 m behind the edge of the roof.
  const p = lot.p
  const east = new Wall(w.b, ...p[8], ...p[9])
  const rear = new Wall(w.b, ...p[7], ...p[10])
  shell(w.b, parts, [...p.slice(0, 8), ...p.slice(10)], 52, 60.24, white, 0xd9dbdc)
  east.ledge(0xc4c4be, 10.03, 59.72, east.len, 0.56, 16.36, -8.18)
  parts.push(volume(east, 10.03, -8.18, east.len, 16.36, 59.44, 60))
  for (const u of [1.2, 10.03, 18.86]) {
    east.ledge(white, u, 56.65, 0.4, 5.7, 0.4, -2.2)
    parts.push(volume(east, u, -2.2, 0.4, 0.4, 53.8, 59.5))
    east.ledge(0x7e7b76, u, 59.21, 0.41, 0.46, 16.1, -8.18)
  }
  for (const u of [1.4, 7.7]) {
    rear.face('flat', 0x686767, u, 54.2, 5.7, 4.18, 0.015)
    glazing(rear, u + 0.15, u + 5.55, 55.47, 0.83, 6, near)
    if (near) for (let i = 0; i < 9; i++)
      rear.ledge(metal, u + 2.85, 56.5 + i * 0.21, 5.7, 0.04, 0.08, 0.09)
  }
  glazing(rear, 14.1, 19.67, 54.28, 4.18, 6, near)
  east.ledge(white, 17.36, 60.45, 5.36, 2.52, 0.19, 0.09)
  east.ledge(red, 17.36, 59.24, 5.36, 0.17, 0.23, 0.11)
  sign(s, east, 'drive', 17.36, 59.88, 4.4, 0.99, 0.2, ['TOYOTA'], '#ae2024', '#e2e4e2')
  w.ledge(white, 23.62, 61.34, 47.24, 2.25, 1.6, -0.76)
  parts.push(volume(w, 23.62, -0.76, 47.24, 1.6, 60.24, 62.47))
  w.ledge(red, 23.62, 58.44, 47.23, 0.24, 0.17, 0.08)
  block(s, 2.2, 10.12, -1.42, 0.29, 58.35, 64, white)
  sign(s, w, 'service', 6.16, 60.84, 6.7, 1.17, 0.31, ['TOYOTA'], '#ae2024', '#e2e4e2')
  for (let k = 0; k < 4; k++) {
    const x = 13.5 + k * 5.05
    glazing(w, x, x + 4.58, 54.05, 4.1, 5, near)
    for (let j = 1; j < 6; j++) w.ledge(0xa4a7a6, x + 2.29, 54.13 + j * 0.67, 4.58, 0.07, 0.1, 0.16)
    w.ledge(white, x - 0.25, 56.04, 0.43, 4.37, 0.53, 0.24)
  }
  glazing(w, 36.9, 46.9, 54.2, 4.04, 7, near)
  entrance(w, 41.85, 54.25, 2.48)
  const west = new Wall(w.b, ...lot.p[2], ...lot.p[3])
  glazing(west, 1, 11.85, 54.33, 3.78, 8, near)
  west.ledge(red, 6.42, 58.42, 12.83, 0.24, 0.14, 0.08)
  const crown = (x: number) => 63.76 - 0.0056 * (x - 28.55) ** 2
  const edge = (x: number, v: number) => w.pt(x, crown(x), v)
  for (let k = 0; k < 20; k++) {
    const l = 10 + k * 1.85, r = l + 1.85
    w.b.quad('flat', white, edge(l, -6), edge(r, -6), edge(r, -33), edge(l, -33))
    w.b.quad('flat', white, w.pt(l, 60.23, -6), w.pt(r, 60.23, -6), edge(r, -6), edge(l, -6))
    w.b.quad('flat', white, w.pt(r, 60.23, -33), w.pt(l, 60.23, -33), edge(l, -33), edge(r, -33))
    if (k < 2 || k === 9 || k === 10 || k > 17) continue
    for (let i = 0; i < 12; i++) {
      const a = -8.4 - i * 1.85, b = a - 1.78
      const pt = (x: number, v: number) => w.pt(x, crown(x) + 0.084, v)
      w.b.quad('flat', k < 10 ? 0x45546a : 0x57677c, pt(l, a), pt(r - 0.05, a), pt(r - 0.05, b), pt(l, b))
    }
  }
  for (const x of [10, 47]) w.ledge(white, x, (60.24 + crown(x)) / 2, 0.1, crown(x) - 60.24, 27, -19.5)
  parts.push(volume(w, 28.5, -19.5, 37, 27, 60.24, 63.85))
}
