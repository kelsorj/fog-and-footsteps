import { type Batch, type Building, type Point, Wall, roof } from './geometry'
import { type Part, arch, garage, iron, ivory, point, ridge, shrub, slate, stair, volume, windowPane } from './houseDetails'

// Street fronts from bhousel's September 2016 Mapillary sequence. Heights
// use the 2023 USGS returns relative to the base of each survey footprint.
const tile = 0x9e5942
const guards = new Map([
  ['0147552', [-6339.91, 8]],
  ['0085812', [-6347.42, 5]],
  ['0049324', [-6526.24, 12]],
  ['0051099', [-6527, 14]],
])

function shell(b: Batch, parts: Part[], p: Point[], base: number, top: number, color: number) {
  parts.push({ p, base, top })
  roof(b, p, top, 0x90867a)
  for (let i = 0; i < p.length; i++) {
    const wall = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    wall.face('flat', color, 0, base, wall.len, top - base)
  }
}

function panel(w: Wall, start: number, end: number, out: number) {
  return new Wall(w.b, ...point(w, start, out), ...point(w, end, out))
}

// Build a real projection with glazing on the returns. Each span of the
// bow window has its own normal, including the outermost panes.
function bay(w: Wall, profile: Point[], base: number, top: number, color: number, parts: Part[]) {
  const p = profile.map(([u, v]) => point(w, u, v))
  shell(w.b, parts, p, base, top, color)
  roof(w.b, p, base, color)
  return p.slice(1).map((end, i) => new Wall(w.b, ...p[i], ...end))
}

function roundel(w: Wall, u: number, y: number, radius: number, sides: number, out: number) {
  const edge = (i: number) => {
    const t = 2 * Math.PI * i / sides
    return w.pt(u + radius * Math.cos(t), y + radius * Math.sin(t), out)
  }
  for (let i = 0; i < sides; i++) {
    w.b.triangle('flat', slate, w.pt(u, y, out), edge(i), edge(i + 1))
    w.b.rod(ivory, edge(i), edge(i + 1), 0.09)
  }
}

function yellow(b: Batch, { p, base }: Building, parts: Part[], near: boolean) {
  const w = new Wall(b, ...p[3], ...p[4])
  const side = new Wall(b, ...p[5], ...p[6])
  const color = 0xebe1b4
  const top = base + 6
  shell(b, parts, p.slice(1, 5), base - 2, top, color)
  ridge(w, 0, w.len, top, base + 7.8, 10.68, 0x776654, color, false)
  w.ledge(ivory, w.len / 2, top, w.len + 0.14, 0.17, 0.32, 0.14)
  if (near) {
    for (let h = 0.1; h < 7.65; h += 0.19) {
      const inset = Math.max(0, h - 6) * 1.72
      w.face('flat', 0xb8ab85, inset, base + h, w.len - inset * 2, 0.016, h > 6 ? 0.2 : 0.009)
    }
  }
  roundel(w, w.len / 2, base + 6.72, 0.32, 20, 0.22)
  for (const h of [-0.12, 0, 0.12]) w.ledge(ivory, w.len / 2, base + 6.72 + h, 0.48, 0.05, 0.08, 0.255)
  windowPane(w, 2.08, base + 3.92, 1.13, 1.53, 1)
  roundel(w, 5.08, base + 4.66, 0.39, 6, 0.048)
  const y = b.at(...point(w, 4.89, 1.36))
  const faces = bay(w, [[0.63, 0], [1.19, 0.59], [2.68, 0.59], [3.31, 0]], base + 0.33, base + 3.13, color, parts)
  for (const face of faces) windowPane(face, face.len / 2, base + 0.85, face.len - 0.03, 1.98, face === faces[1] ? 2 : 1)
  w.ledge(0x84644f, 1.97, base + 3.19, 2.87, 0.17, 0.86, 0.33)
  const entry = panel(w, 4.2, 5.56, 0.82)
  w.ledge(0x673e30, 4.88, y + 1.83, 0.96, 2.17, 0.1, 0.06)
  for (const x of [4.29, 5.47]) w.ledge(ivory, x, y + 1.87, 0.1, 2.26, 0.1, 0.76)
  ridge(entry, -0.12, 1.48, y + 2.97, y + 3.48, 0.87, 0x837563, ivory, false)
  w.ledge(0xa04d39, 4.88, y + 0.22, 1.36, 1.06, 0.84, 0.41)
  parts.push(volume(w, 4.88, 0.41, 1.36, 0.84, y - 0.31, y + 0.75))
  stair(entry, 0.68, y, 1.36, 0.75, 0xa04d39, parts, near)
  shrub(w, 1.04, 1.67, 2.43)
  const fence = b.at(...point(w, 1.87, 4.92))
  for (const h of [0.16, 0.58]) w.ledge(ivory, 1.88, fence + h, 3.82, 0.07, 0.07, 4.92)
  for (let i = 0; i <= 24; i++) {
    const x = (3.76 * i) / 24
    const h = b.at(...point(w, x, 4.92))
    w.ledge(ivory, x, h + 0.36, 0.104, 0.83, 0.075, 4.92)
  }
  parts.push(volume(w, 1.88, 4.92, 3.86, 0.08, fence - 0.3, fence + 0.78))
  // The older photo shows a low garage. The later scan records a taller
  // roof on this wing. Keep the lower eave above the door and step back.
  shell(b, parts, [p[5], p[6], p[7], p[0]], base - 2, base + 3.39, color)
  garage(side, side.len / 2, b.at(...point(side, 1.5, 0)), 2.52, ivory, false)
  side.ledge(0x805b47, 1.47, base + 3.4, 3.05, 0.14, 0.45, 0.1)
  const rear = volume(side, 1.47, -4, 2.94, 4.13, base + 3.39, base + 6.4)
  shell(b, parts, rear.p, rear.base, rear.top, color)
  windowPane(panel(side, 0, 2.94, -1.935), 1.47, base + 4.18, 1.64, 1.24, 2)
}

function cream(b: Batch, { p, base }: Building, parts: Part[], near: boolean) {
  const w = new Wall(b, ...p[3], ...p[0])
  const color = 0xe8cdb8
  const y = b.at(...point(w, 3.64, -1.32))
  // Leave both the sloped apron under the bay and the stairwell open.
  const upper = [point(w, 7.34, -9), point(w, 0.31, -9), p[3], point(w, 7.34, 0)]
  shell(b, parts, [
    point(w, 7.34, -4.1), point(w, w.len + 0.14, -4.1), p[1], p[2], p[3],
    point(w, 1.62, 0), point(w, 1.62, -1.32), point(w, 5.66, -1.32),
    point(w, 5.66, 0), point(w, 7.34, 0),
  ], base - 2, base + 3.04, color)
  shell(b, parts, upper, base + 3.04, base + 6.23, color)
  ridge(w, 0.13, 7.25, base + 6.23, base + 7.72, 9, 0x977463, color, false, 0)
  garage(panel(w, 1.62, 5.66, -1.32), 2.02, y, 2.72, 0xe1c9ae, true)
  w.ledge(color, 3.64, base + 2.94, 4.05, 0.22, 1.33, -0.65)
  const faces = bay(w, [[0.95, 0], [2, 0.4], [3.09, 0.6], [4.18, 0.6], [5.27, 0.4], [6.32, 0]],
    base + 3.07, base + 7.06, color, parts)
  // Curved parapet and shallow peaked moldings above the five tall lights.
  for (const face of faces) {
    const u = face.len / 2
    windowPane(face, u, base + 3.34, face.len - 0.11, 1.98, 1, 0, 0xf2deca)
    face.ledge(0xb2937b, u, base + 3.24, face.len + 0.03, 0.12, 0.21, 0.07)
    if (near) for (const end of [0, face.len])
      b.rod(0xc5a68f, face.pt(end, base + 5.85, 0.04), face.pt(u, base + 6.05, 0.04), 0.055)
  }
  const cap = (i: number) => w.pt(7.34 * i / 16, base + 7.1 + 0.72 * Math.sin(Math.PI * i / 16), 0.68)
  for (let i = 0; i < 16; i++) {
    const a = cap(i), d = cap(i + 1)
    b.quad('flat', color, [a[0], base + 6.27, a[2]], [d[0], base + 6.27, d[2]], d, a)
    b.quad('flat', color, a, d, [d[0], d[1], d[2] - 0.8], [a[0], a[1], a[2] - 0.8])
    b.rod(0xc4a084, a, d, 0.14)
  }
  for (const u of [0.51, 6.83]) {
    w.ledge(color, u, base + 6.55, 1.02, 1.34, 0.74, 0.31)
    w.ledge(color, u, base + 4.51, 1.02, 3.03, 0.75, 0.3)
    w.ledge(tile, u, base + 6.82, 1.27, 0.27, 0.96, 0.41)
    if (near) for (let j = -3; j <= 3; j++)
      b.rod(tile, w.pt(u + 0.18 * j, base + 7.1, 0.33), w.pt(u + 0.18 * j, base + 6.79, 0.96), 0.17)
  }
  for (const u of [1.21, 6.06]) {
    shrub(w, u, 0.7, 2.64)
    shrub(w, u, 1.63, 1)
    if (near) for (let i = 0; i < 7; i++)
      b.solid('crown', 0x9a2738, ...w.pt(u + 0.46 * Math.cos(i * 2.4), base + 1.3 + i * 0.16, 1.14), 0.26, 0.19, 0.24)
  }
  const access = panel(w, 7.34, 9.42, -4.1)
  const grade = b.at(...point(access, 1.04, 4))
  stair(access, 1.04, grade, 1.55, base + 3.04 - grade, 0x9e9186, parts, near)
  access.ledge(color, 1.04, base + 4.24, 2.08, 2.4, 0.26)
  access.ledge(0x5c4135, 1.04, base + 4.13, 1.06, 2.18, 0.1, 0.16)
}

function avenue(b: Batch, { id, p, base }: Building, parts: Part[], near: boolean) {
  const arches = id === '0049324'
  const color = arches ? 0xece2bd : 0x9e928a
  const w = new Wall(b, ...p[p.length - 2], ...p[p.length - 1])
  const u = arches ? 1.34 : 1.95
  const y = b.at(...point(w, u, 0.1))
  const top = base + (arches ? 7.26 : 6.68)
  shell(b, parts, p, base - 2, top, color)
  garage(w, u, y, 2.43, arches ? 0xe2d4b6 : 0xcac9c9, false)
  if (arches) {
    // The garage has a shallow curved transom below the deeper upper bay.
    w.face('flat', color, u - 1.31, y + 1.72, 2.62, 0.68, 0.068)
    arch(w, u, y + 1.72, 1.17, 0.21, 0.39, 0.08, color, slate)
    for (const dx of [-1, -0.55, 0, 0.55, 1])
      b.rod(ivory, w.pt(u, y + 1.72, 0.1), w.pt(u + dx, y + 2.32 - dx * dx * 0.2, 0.1), 0.04)
    const rear = volume(w, 3.31, -13.82, 5.85, 8.8, top, base + 10.24)
    shell(b, parts, rear.p, rear.base, rear.top, color)
    const facade = panel(w, 0.385, 6.235, -9.42)
    for (const x of [1.48, 4.37]) windowPane(facade, x, top + 0.78, 1.34, 1.38, 2)
  }
  const span = arches ? 1.65 : 2.19
  const inner = arches ? 0.96 : 1.38
  const faces = bay(w, [[u - span, -0.27], [u - inner, 0.6], [u + inner, 0.6], [u + span, -0.27]],
    y + 2.47, top, color, parts)
  for (const face of faces) {
    const x = face.len / 2
    if (arches) {
      const panes = face === faces[1] ? 2 : 1
      const width = face.len / panes
      for (let i = 0; i < panes; i++) {
        const middle = width * (i + 0.5)
        arch(face, middle, y + 3.18, width * 0.42, 1.54, 0.42, 0.05, ivory, slate)
        face.ledge(iron, middle, y + 4.03, 0.036, 1.7, 0.04, 0.09)
        face.ledge(iron, middle, y + 4.68, width * 0.8, 0.04, 0.04, 0.09)
      }
      face.ledge(tile, x, top, face.len + 0.07, 0.32, 0.29, 0.08)
      if (near) for (let i = 0.08; i < face.len; i += 0.18)
        b.rod(tile, face.pt(i, top + 0.23, -0.07), face.pt(i, top - 0.13, 0.29), 0.15)
    } else {
      windowPane(face, x, y + 3.16, face.len - 0.13, 1.76, 1)
      if (near) for (let h = 0.17; h < 1.67; h += 0.11)
        face.ledge(0x839295, x, y + 3.16 + h, face.len - 0.31, 0.05, 0.03, 0.074)
    }
  }
  const left = new Wall(b, ...p[p.length - 3], ...p[p.length - 2])
  for (const edge of [left, w]) {
    const x = edge === w ? w.len - 0.48 : 0.48
    edge.ledge(tile, x, top, 0.89, 0.18, 0.44, -0.07)
    if (near) for (let j = -2; j <= 2; j++)
      b.rod(tile, edge.pt(x + j * 0.18, top + 0.14, -0.19), edge.pt(x + j * 0.18, top - 0.18, 0.25), 0.16)
  }
  const access = new Wall(b, ...p[0], ...p[1])
  const center = access.len / 2
  const grade = b.at(...point(access, center, 3.51))
  const landing = base + (arches ? 3.64 : 3.42)
  stair(access, center, grade, access.len - 0.1, landing - grade, 0x957e71, parts, near)
  access.ledge(0x5c4135, center, landing + 1.06, 1.03, 2.12, 0.11, 0.07)
  if (!arches) {
    shrub(w, u - 2.3, 1.98, 1.05)
    shrub(w, u + 2.32, 2.46, 1.47)
  }
}

export function riveraBuilding(b: Batch, lot: Building, near: boolean) {
  const guard = guards.get(lot.id)
  if (!guard || lot.p[0]?.[0] !== guard[0] || lot.p.length !== guard[1]) return
  const parts: Part[] = []
  if (lot.id === '0147552') yellow(b, lot, parts, near)
  else if (lot.id === '0085812') cream(b, lot, parts, near)
  else avenue(b, lot, parts, near)
  return parts
}

// Keep the driveway inside its yard. Rivera's two doors are set back
// from the main facade, while the avenue aprons begin at the bay line.
export function riveraPaving(g: CanvasRenderingContext2D, lots: Building[]) {
  for (const { p, id } of lots) {
    const guard = guards.get(id)
    if (!guard || p[0]?.[0] !== guard[0] || p.length !== guard[1]) continue
    const side = id === '0147552', bow = id === '0085812'
    const [x, z] = side ? p[5] : bow ? p[3] : p[p.length - 2]
    const [x2, z2] = side ? p[6] : bow ? p[0] : p[p.length - 1]
    const depth = side ? 7.3 : bow ? 5.52 : 6.87
    const u = side ? 1.47 : bow ? 3.64 : id === '0049324' ? 1.34 : 1.95
    g.save()
    g.translate(x, z)
    g.rotate(Math.atan2(z2 - z, x2 - x))
    g.fillStyle = side ? '#975f50' : '#938377'
    g.fillRect(u - 1.76, -0.2, 3.52, depth + 0.2)
    g.fillStyle = '#bcb6ab'
    g.fillRect(u - 1.61, -1.36, 3.22, depth + 1.36)
    g.fillStyle = '#958d82'
    for (let v = 1.5; v < depth; v += 1.5) g.fillRect(u - 1.61, v, 3.22, 0.055)
    g.restore()
  }
}
