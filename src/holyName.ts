import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, panel, point, shell, shrub, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { measuredHeight, recordProfile } from './surveyLevels'

// Lawton faces south. All roof heights are absolute, from the 2023 USGS
// scan. Trim, glazing and the two porticos follow the street photographs.
const plaster = 0xf0d2b2, trim = 0xffedd4, stone = 0xb39578, tile = 0x995038
const glass = 0x312936, copper = 0x695746
const cx = 11.14, cz = -30.72

// Match the smaller crowns along Lawton and 39th. Keep the survey positions
// and avoid shifting the random sequence used for the rest of this tile.
export function holyNameCanopies(limits = new Map<string, number>()) {
  for (const [x, z, height] of [
    [-8427, 2586.1, 1.45], [-8417.4, 2587.1, 2.1], [-8406.9, 2587.8, 1.2],
    [-8397.6, 2588.8, 2.6], [-8387.8, 2590, 4.35], [-8376.2, 2590.9, 2.7],
    [-8369.4, 2591.4, 3.1], [-8364.3, 2592.3, 3.6], [-8339.3, 2594.7, 2.4],
    [-8356.7, 2583.9, 1.3], [-8355.7, 2577, 1.9], [-8355.3, 2570.2, 5.65],
    [-8354.1, 2561.1, 2.9], [-8353.3, 2554.3, 5.3], [-8352.8, 2547.7, 3.4],
    [-8351.8, 2540.5, 2.5], [-8351.4, 2533.2, 1.5],
  ]) {
    const key = x + ',' + z
    limits.set(key, Math.min(limits.get(key) ?? Infinity, height / 6.4))
  }
  return limits
}

function schoolGate(w: Wall, parts: Part[], near: boolean) {
  const iron = 0x453d37
  for (const u of [-19.15, -14.17, -4.44, -0.35]) {
    const width = u === -14.17 || u === -4.44 ? 2.35 : 0.74
    const top = 45.58 + u * 0.055
    w.ledge(plaster, u, top - 1.68, width, 3.36, 0.65, -1.82)
    w.ledge(trim, u, top, width + 0.29, 0.15, 0.86, -1.82)
    parts.push(volume(w, u, -1.82, width, 0.65, 40, top))
    if (width > 1 && near) {
      arch(w, u, top - 2.19, 0.92, 1.1, 0.87, -1.47, trim, stone)
      w.ledge(trim, u, top - 1.26, 0.14, 1.11, 0.19, -1.41)
      w.ledge(trim, u, top - 1.02, 0.71, 0.14, 0.19, -1.41)
    }
  }
  for (const [l, r] of [[-18.83, -15.32], [-13.03, -5.57], [-3.3, 2.1]]) {
    const base = 43.07 + (l + r) * 0.025
    for (const y of [0.25, 1.87, 2.02]) w.ledge(iron, (l + r) / 2, base + y, r - l, 0.068, 0.12, -1.83)
    for (let u = l; u < r; u += near ? 0.142 : 0.32)
      w.ledge(iron, u, base + 1.09, 0.041, 2.17, 0.07, -1.83)
    parts.push(volume(w, (l + r) / 2, -1.83, r - l, 0.1, base - 1, base + 2.17))
  }
  if (near) for (const u of [-18.5, -14.14, -9.24, -4.44, -0.36]) {
    const y = 45.12 + u * 0.055
    w.b.post(iron, ...w.pt(u, y - 0.3, -2.12), 1.84, 0.048)
    w.b.triangle('flat', 0xac2832, w.pt(u, y + 1.52, -2.12),
      w.pt(u + 0.88, y + 0.87, -1.79), w.pt(u, y + 0.63, -2.12))
  }
}

function cornerGarden(w: Wall, parts: Part[]) {
  // The top of the plinth is at 47 m. Reproduce the silhouette of the
  // open metalwork on its diagonal face, as viewed from across 39th.
  const outline: Point[] = [[27.26, -6.19], [27.26, -1.38], [29.28, 0], [33.52, -3.38], [33.52, -6.19]]
  shell(w.b, parts, outline.map(([u, v]) => point(w, u, v)), 44, 47, stone, 0x838255)
  const post = new Wall(w.b, ...point(w, 28.23, -3.58), ...point(w, 30.41, -5.42))
  const bronze = 0x504a38
  const frame = [[0.97, 47], [0.09, 48.94], [0.36, 49.63], [1.09, 50.27],
    [1.82, 49.63], [2.09, 48.94], [1.21, 47]]
  for (let j = 1; j < frame.length; j++)
    w.b.rod(bronze, post.pt(frame[j - 1][0], frame[j - 1][1]), post.pt(frame[j][0], frame[j][1]), 0.21)
  post.ledge(bronze, 1.09, 48.2, 0.39, 2.43, 0.33)
  for (const side of [-1, 1]) w.b.rod(bronze, post.pt(1.09, 48.38), post.pt(1.09 + side, 49), 0.18)
  parts.push(volume(post, 1.09, 0, 2.18, 0.35, 47, 50.27))
}

function sanctuaryRoof(w: Wall, parts: Part[]) {
  const b = w.b
  const at = (i: number, radius: number, height: number) => {
    const a = Math.PI * i / 32
    return w.pt(cx + 13.22 * radius * Math.cos(a), height, cz + 25.32 * radius * Math.sin(a))
  }
  // The lantern narrows more sharply than the tiled roof. Carry the shape
  // through to the flight camera, keeping the high cross local to the apex.
  const rings = [
    [0.89, 56], [0.89, 60.92], [1, 61.26], [1, 61.64],
    [0.33, 67.32], [0.275, 67.46], [0.14, 70.62], [0.064, 73.45],
  ]
  const colors = [plaster, trim, trim, tile, stone, 0x8a7a68, copper]
  for (let j = 0; j < colors.length; j++) {
    const [r, y] = rings[j], [r2, y2] = rings[j + 1]
    const p: Point[] = []
    for (let i = 0; i < 64; i++) {
      const a = at(i, r, y), c = at(i, r2, y2)
      const d = at(i + 1, r, y)
      b.quad('flat', colors[j], d, a, c, at(i + 1, r2, y2))
      p.push([a[0], a[2]])
      if (j === 0 && i % 4 !== 3) {
        const side = new Wall(b, d[0], d[2], a[0], a[2])
        side.face('flat', 0x87694c, side.len / 2 - 0.15, 59.08, 0.3, 1.2, 0.025)
      }
      if (j === 3 && i % 2 === 0) b.rod(0xa65236, a, c, 0.069)
      if (j >= 5 && i % 4 === 0) b.rod(stone, a, c, 0.16)
      if (j === 6) {
        b.triangle('flat', copper, c, at(i + 1, r2, y2), w.pt(cx, 73.62, cz))
        if (i % 8 === 0) b.post(copper, ...c, 1.38, 0.115)
      }
    }
    if (j === 3 || j === 5 || j === 6) parts.push({ p, base: y, top: y2 })
  }
  w.ledge(copper, cx, 77.13, 0.21, 7.36, 0.22, cz)
  w.ledge(copper, cx, 79.06, 0.22, 0.23, 3.92, cz)
  parts.push(volume(w, cx, cz, 0.22, 3.92, 73.45, 80.81))
}

function sanctuary(w: Wall, near: boolean, access?: Access) {
  const parts: Part[] = []
  const ring: Point[] = [
    [2.45, -0.92], [19.83, -0.92], [22.11, -7.66], [27.68, -7.66],
    [29.86, -14], [31.32, -22], [31.82, -31], [31.32, -40], [29.86, -48],
    [27.68, -54.1], [22.11, -54.1], [19.83, -60.92], [2.45, -60.92],
    [0.02, -54], [-2.35, -46], [-3.88, -38], [-4.31, -31], [-3.88, -23],
    [-2.35, -15], [0.02, -7.66],
  ]
  const p = ring.map(([u, v]) => point(w, u, v))
  shell(w.b, parts, p, 39, 46.1, stone)
  shell(w.b, parts, p, 46.1, 55.34, plaster, trim)
  const eave = ring.map(([u, v]) => w.pt(cx + (u - cx) * 1.084, 55.92, cz + (v - cz) * 1.061))
  for (let i = 0; i < p.length; i++) {
    const k = (i + 1) % p.length
    const side = new Wall(w.b, ...p[i], ...p[k])
    const a = eave[i], d = eave[k]
    w.b.triangle('flat', tile, a, d, w.pt(cx, 61.95, cz))
    w.b.quad('flat', trim, side.pt(0, 55.31), side.pt(side.len, 55.31), d, a)
    w.b.rod(trim, a, d, 0.26, 'matte', 'box')
    if ((i > 2 && i < 10) || i >= 13) {
      side.ledge(plaster, 0, 50.69, 0.43, 9.36, 0.41, 0.13)
      side.ledge(stone, 0, 44.78, 0.44, 2.65, 0.43, 0.13)
    }
  }
  sanctuaryRoof(w, parts)
  schoolGate(w, parts, near)
  cornerGarden(w, parts)
  w.ledge(0xd1b292, cx, 45.53, 17.91, 1.29, 0.56, -0.72)
  for (const u of [4.15, 5.35, cx, 16.93, 18.13]) {
    const n = u === cx ? 6 : 1, span = n === 1 ? 0.49 : 6.04
    w.face('flat', glass, u - span / 2, 46.18, span, 8.89, -0.895)
    for (let j = 0; j <= n; j++)
      w.ledge(trim, u + span * (j / n - 0.5), 50.63, 0.095, 8.96, 0.29, -0.79)
    if (near) for (let j = 1; j < 7; j++)
      w.ledge(trim, u, 46.18 + j * 1.288, span, j === 2 ? 0.16 : 0.058, 0.16, -0.81)
  }
  const floor = 46.25, door = 24.79
  w.ledge(trim, door, 55.29, 8.69, 0.3, 4.18, -6.77)
  w.ledge(tile, door, 55.48, 8.74, 0.12, 4.22, -6.77)
  w.ledge(0x785038, door, floor + 1.43, 3.51, 2.86, 0.12, -7.59)
  for (const s of [-1, 1]) {
    w.face('flat', glass, door + s * 0.8 - 0.67, floor + 1, 1.34, 1.7, -7.51)
    w.ledge(trim, door + s * 0.07, floor + 1.04, 0.04, 0.62, 0.14, -7.47)
    const u = door + s * 2.63
    w.ledge(trim, u, 50.34, 0.43, 11.07, 0.43, -5.32)
    parts.push(volume(w, u, -5.32, 0.43, 0.43, 44, 56))
  }
  portalSteps(panel(w, 22.52, 26.99, -7.42), floor, 3.98, near, access, [0, 4.47], 0x9b6851)
  return parts
}

function hall(w: Wall, near: boolean, access?: Access) {
  const parts: Part[] = []
  const center = w.len / 2, floor = 42.69
  const brick = 0x954332, ochre = 0xe3c298
  const block = (left: number, right: number, front: number, top: number) => {
    const { p, base } = volume(w, (left + right) / 2, (front - 36.4) / 2, right - left, 36.4 + front, 39, top)
    shell(w.b, parts, p, base, top, ochre, tile)
  }
  block(-4.22, 15.78, -3.54, 47.06)
  block(-1.78, 14.12, -1.41, 50.72)
  block(0, w.len, 0, 51.85)
  // The upper roof is offset to the east of the projecting entrance.
  function gable(x: number, span: number, eave: number, top: number, v: number, rear: number) {
    const ridge = w.pt(x, top, v), far = w.pt(x, top, rear)
    const edges = [-1, 1].map((s) => w.pt(x + s * span, eave, v))
    w.b.triangle('flat', ochre, edges[0], edges[1], ridge)
    for (const [j, a] of edges.entries()) {
      const back = w.pt(x + (j ? span : -span), eave, rear)
      w.b.quad('flat', tile, a, ridge, far, back)
      w.b.rod(brick, a, ridge, 0.21)
      w.b.rod(tile, a, back, 0.14)
    }
    w.b.rod(brick, ridge, far, 0.15)
    parts.push(volume(w, x, (v + rear) / 2, 2 * span, v - rear, eave, top))
  }
  gable(6.17, 8.23, 50.72, 54.09, -1.38, -36.4)
  gable(center, 4.96, 51.85, 53.86, 0.09, -3.55)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const u = (i + 0.5) * 0.395
      w.ledge(trim, center + s * u, 53.14 - u * 0.4, 0.23, 0.99, 0.21, 0.13)
    }
    const u = center + s * 1.75
    w.b.post(trim, ...w.pt(u, floor, 0.28), 5.23, 0.43)
    for (const y of [42.98, 47.52])
      w.ledge(trim, u, y, 0.74, 0.56, 0.67, 0.27)
    w.ledge(trim, center + s * 1.08, 49.53, 0.22, 3.21, 0.35, 0.21)
    w.ledge(brick, center + s * 3.79, 42.25, 1.16, 1.64, 2.08, 1)
    parts.push(volume(w, center + s * 3.79, 1, 1.16, 2.08, 40, 43.07))
    if (near) {
      for (let i = 0; i < 5; i++) shrub(w, center + s * (5.18 + 0.64 * i), 0.65, 1.55)
      for (let i = 0; i < 7; i++) w.ledge(0x9a7555, center + s * (2.84 + 0.13 * i), 44.66, 0.047, 1.86, 0.17, 0.08)
    }
  }
  arch(w, center, floor, 1.37, 2.49, 1.37, 0.18, trim, 0x493324)
  w.face('flat', 0x875c3b, center - 1.3, floor, 2.6, 2.35, 0.21)
  w.ledge(0x5e3925, center, 43.89, 0.045, 2.31, 0.08, 0.23)
  arch(w, center, 48, 0.94, 2.64, 0.93, 0.09, trim, glass)
  for (const y of [47.8, 48.1, 50.57]) w.ledge(trim, center, y, y < 48 ? 4.42 : 2.65, 0.19, 0.67, 0.22)
  const west = new Wall(w.b, ...point(w, -4.22, -36.4), ...point(w, -4.22, -3.54))
  west.ledge(tile, west.len / 2, 47.07, west.len, 0.15, 0.33)
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) * west.len / 7
    arch(west, u, 41.26, 1.95, 3.43, 1.75, 0.04, 0xc4ac90, 0xd1b794)
    arch(west, u, 43.6, 0.74, 1.15, 0.86, 0.14, trim, plaster)
    arch(west, u, 48.22, 0.74, 1.15, 0.86, -2.38, trim, plaster)
    west.ledge(trim, u, 43.6, 1.74, 0.14, 0.3, 0.14)
  }
  portalSteps(panel(w, center - 3.19, center + 3.19, 0.23), floor, 1.91, near, access, [], brick)
  return parts
}

export function holyName(b: Batch, lot: Building, near: boolean, access?: Access) {
  const main = lot.id === '0001106'
  if ((!main && lot.id !== '0004908') || measuredHeight(lot, 'Lawton') === undefined) return
  const i = main ? 7 : 5
  const w = new Wall(b, ...lot.p[i], ...lot.p[i + 1])
  return recordProfile(lot, main ? sanctuary(w, near, access) : hall(w, near, access))
}
