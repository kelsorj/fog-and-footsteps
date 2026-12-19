import type { MeshLambertMaterial } from 'three'
import { type Point, Wall } from './geometry'
import { arch, hip, ivory, panel, point, ridge, shell, volume, windowPane } from './houseDetails'
import { block, sign, type Site } from './marquee'
import { portalSteps, type Access } from './portalSteps'
import { artwork } from './waterfrontGeometry'

const white = 0xfffaf0,
  wine = 0x973931,
  shadow = 0x47312c,
  gold = 0xf0ba43,
  tile = 0x985344,
  cream = 0xe8c9b4,
  molding = 0xf2dfcb,
  glass = 0x302c30

// Each section gives absolute elevation and radius in meters. Use separate
// normals around each leaf of the domes rather than scaling a hemisphere.
function turn(w: Wall, u: number, z: number, section: Point[], color: number, count: number) {
  const p = (j: number, k: number) => {
    const [y, r] = section[k],
      a = (2 * Math.PI * j) / count
    return w.pt(u + Math.cos(a) * r, y, z + Math.sin(a) * r)
  }
  for (let j = 0; j < count; j++) {
    for (let k = 1; k < section.length; k++) {
      w.b.quad('flat', color, p(j + 1, k - 1), p(j, k - 1), p(j, k), p(j + 1, k), undefined, j % 2 ? 0.93 : 1)
    }
  }
}

function finial(w: Wall, u: number, z: number, base: number, top: number, orthodox = false) {
  const h = top - base
  const rod = (x: number, y: number, r: number, s: number) =>
    w.b.rod(
      gold,
      w.pt(u + x * h, base + y * h, z),
      w.pt(u + r * h, base + s * h, z),
      Math.max(0.072, h * 0.041),
    )
  rod(0, 0, 0, 1)
  rod(-0.247, 0.69, 0.247, 0.69)
  if (orthodox) {
    rod(-0.135, 0.875, 0.135, 0.875)
    rod(-0.153, 0.47, 0.153, 0.385)
  }
}

// The four corner drums stand on the lower roof. Only the central dome
// reaches the high lantern and cross in the 2023 lidar section.
function gildedDome(s: Site, u: number, z: number, large: boolean) {
  const { w, near, parts } = s
  const r = large ? 3.39 : 1.69
  const h = large ? 75.3 : 70.61
  const y = large ? 70.43 : 66.9
  const tip = large ? 85.1 : 74.91
  const n = near ? 36 : 20
  const ring = (section: Point[], c: number) => turn(w, u, z, section, c, n)
  parts.push(volume(w, u, z, 2 * r, 2 * r, 63, tip))
  ring(
    [
      [63.32, r * 1.23],
      [y - 0.6, r * 1.23],
      [y, r * 1.05],
    ],
    wine,
  )
  ring(
    [
      [y - 0.22, r * 1.31],
      [y + 0.1, r * 1.31],
      [y + 0.14, r],
      [h, r],
    ],
    white,
  )
  ring(
    [
      [h - 0.86, r + 0.03],
      [h - 0.65, r + 0.23],
      [h - 0.14, r + 0.24],
      [h, r],
    ],
    wine,
  )
  ring(
    [
      [h - 0.2, r + 0.29],
      [h - 0.02, r + 0.29],
      [h + 0.09, r],
    ],
    white,
  )
  const lathe: Point[] = [
    [0, 0.96],
    [0.1, 1.035],
    [0.28, 1.19],
    [0.4, 1.21],
    [0.5, 1.13],
    [0.61, 0.94],
    [0.73, 0.63],
    [0.84, 0.26],
    [0.93, 0.1],
    [1, 0.046],
  ]
  ring(
    lathe.map(([t, a]) => [h + t * (tip - h), a * r]),
    gold,
  )
  if (near) {
    for (let j = 0; j < 12; j++) {
      const a = (2 * Math.PI * j) / 12
      const p = (k: number) => point(w, u + Math.cos(k) * r, z + Math.sin(k) * r)
      const f = new Wall(w.b, ...p(a + Math.PI / 12), ...p(a - Math.PI / 12))
      arch(f, f.len / 2, y + 0.17, f.len * 0.325, h - y - 1.74, 0.58, 0.14, ivory, shadow)
      f.ledge(white, 0.032, (h + y - 0.8) / 2, 0.1, h - y - 0.8, 0.13, 0.15)
    }
  }
  finial(w, u, z, tip - 0.18, large ? 89.05 : 77.65, true)
}

// Six small, original stylized mosaic figures. The tile colors, rhythm
// and scale come from the facade views. No photograph is displayed here.
function icons(s: Site) {
  if (!s.near || typeof document === 'undefined') return
  const key = artwork(s.w.b, 'geary-icon-panels', 768, 448, (g) => {
    for (let i = 0; i < 6; i++) {
      g.save()
      g.translate(128 * i, 0)
      const bg = g.createLinearGradient(0, 0, 0, 448)
      bg.addColorStop(0, '#527472')
      bg.addColorStop(1, '#a76551')
      g.fillStyle = bg
      g.fillRect(0, 0, 128, 448)
      const circle = (r: number, y: number, ink: string) => {
        g.beginPath()
        g.arc(64, y, r, 0, Math.PI * 2)
        g.fillStyle = ink
        g.fill()
      }
      circle(40, 88, '#e8b760')
      circle(35, 88, '#f8d786')
      circle(22, 93, '#633e2f')
      circle(17, 102, '#bc8556')
      g.fillStyle = i % 2 ? '#793830' : '#a34838'
      g.beginPath()
      g.moveTo(15, 428)
      g.lineTo(28, 164)
      g.lineTo(64, 128)
      g.lineTo(102, 163)
      g.lineTo(119, 428)
      g.fill()
      g.fillStyle = ['#ddd0a4', '#76969a', '#dd9b63'][i % 3]
      g.beginPath()
      g.moveTo(54, 425)
      g.lineTo(51, 136)
      g.lineTo(74, 134)
      g.lineTo(92, 425)
      g.fill()
      g.strokeStyle = '#ebd4a7'
      g.lineWidth = 7
      g.beginPath()
      g.moveTo(25, 244)
      g.lineTo(68, 207)
      g.lineTo(104, 246)
      g.stroke()
      g.fillStyle = '#d1a059'
      g.fillRect(52, 190, 29, 43)
      g.fillStyle = '#693c29'
      g.fillRect(65, 194, 4, 33)
      g.fillRect(56, 201, 22, 4)
      g.restore()
    }
  })
  s.owned.push(s.w.b.materials[key] as MeshLambertMaterial)
  return key
}

function holyVirgin(s: Site, access?: Access) {
  const { w, near } = s,
    b = w.b
  block(s, 0, 18.33, -25.5, 0, 44.11, 63.43, white)
  block(s, 0.68, 17.85, -28.06, -25.39, 44.21, 58.14, ivory)
  block(s, 1.75, 17.65, -22.73, -2.18, 63.37, 65.24, wine)
  gildedDome(s, 10.47, -13.27, true)
  for (const u of [4.87, 16.04]) for (const v of [-7.71, -18.84]) gildedDome(s, u, v, false)
  const center = 9.16
  w.ledge(wine, center, 63.23, 18.42, 0.55, 0.29, 0.07)
  // Raise the middle arch above the side panels and return it into the roof.
  const arc = (n: number, start: number, end: number, z: number) =>
    w.pt(
      center + 3.18 * Math.cos((n * Math.PI) / 28),
      start + (end - start) * Math.sin((n * Math.PI) / 28),
      z,
    )
  for (let i = 0; i < 28; i++) {
    const a = arc(i, 62.93, 66.14, 0.36),
      c = arc(i + 1, 62.93, 66.14, 0.36)
    b.triangle('flat', white, w.pt(center, 62.93, 0.36), a, c)
    b.quad('flat', wine, c, a, arc(i, 62.93, 66.14, -4), arc(i + 1, 62.93, 66.14, -4))
    b.rod(white, a, c, 0.29)
  }
  arch(w, center, 51.52, 2.89, 11.24, 3.03, 0.415, wine, ivory)
  const atlas = icons(s)
  for (const [j, u] of [1.21, 3.06, 4.91, 13.41, 15.26, 17.11].entries()) {
    arch(w, u, 51.16, 0.89, 11.59, 1.03, 0.145, white, white)
    arch(w, u, 58.72, 0.779, 3.84, 0.94, 0.221, white, 0x64817f)
    if (atlas)
      w.face(atlas, 0xffffff, u - 0.767, 58.68, 1.534, 3.95, 0.245, [(j + 0.01) / 6, 0, (j + 0.99) / 6, 1])
    for (const dx of [-0.918, 0.918]) w.ledge(wine, u + dx, 56.99, 0.059, 11.96, 0.165, 0.14)
    if (j === 0 || j === 5) arch(w, u, 52, 0.5, 1.7, 0.71, 0.243, ivory, shadow)
  }
  for (const offset of [0.56, 0.69]) {
    const c = offset > 0.6 ? gold : shadow,
      thickness = offset > 0.6 ? 0.29 : 0.62
    w.ledge(c, center, 60.94, thickness, 3.88, 0.18, offset)
    for (const [y, width] of [
      [62.27, 1.38],
      [61.61, 2.48],
      [59.92, 1.36],
    ])
      w.ledge(c, center, y, width, thickness, 0.19, offset)
  }
  // Carved door surround below the recessed cross.
  const landing = 51.64
  // A solid return below the entry prevents falling into the recess
  // between the top riser and the wall when backing away from the doors.
  block(s, center - 4.04, center + 4.04, -0.16, 0.61, 49.14, landing, ivory)
  block(s, center - 2.89, center + 2.89, -0.16, 0.61, landing, 55.42, shadow)
  w.ledge(shadow, center, 53.54, 5.81, 4.2, 0.82, 0.465)
  w.face('flat', 0x97663e, center - 1.96, landing, 3.92, 3.66, 0.896)
  w.ledge(wine, center, 55.65, 6.36, 0.34, 1.21, 0.53)
  arch(w, center, 55.79, 2.67, 0.1, 1.89, 0.68, wine, 0xad7254, true)
  if (near) {
    for (let j = 0; j < 6; j++)
      for (let k = 0; k < 5; k++) {
        const u = center + (j - 2.5) * 0.63,
          y = landing + 0.4 + k * 0.71
        w.ledge(0x684128, u, y, 0.53, 0.565, 0.06, 0.916)
        w.ledge(0xad7a4a, u, y, 0.458, 0.482, 0.08, 0.928)
      }
    w.ledge(shadow, center, 53.45, 0.05, 3.65, 0.12, 0.936)
  }
  portalSteps(
    panel(w, center - 4.04, center + 4.04, 0.54),
    landing,
    3.09,
    near,
    access,
    [0.19, 1.63, 6.45, 7.89],
  )
  for (const [a, c] of [
    [2, 3],
    [6, 7],
  ]) {
    const side = new Wall(b, ...s.lot.p[a], ...s.lot.p[c])
    if (side.len < 4) continue
    for (let j = 0; j < 8; j++) {
      const u = ((j + 0.5) * side.len) / 8
      arch(side, u, 52.44, 1.24, 9.55, 1.4, 0.17, wine, white)
      if (near) arch(side, u, 54, 0.54, 5.98, 0.54, 0.25, ivory, 0x523b32)
    }
  }
}

function hall(s: Site) {
  const { w, near, parts } = s
  const sand = 0xd6b38d,
    trim = 0xb78f68
  block(s, 0, 13, -30.6, 0, 44.73, 56.28, sand)
  hip(w, 13, 30.6, 56.27, 1.65, 0x463832)
  parts.push(volume(w, 6.5, -15, 8.5, 24, 56.28, 57.92))
  for (const u of [3.09, 9.91]) {
    block(s, u - 0.81, u + 0.81, -4, -0.7, 56.27, 57.51, sand)
    parts.push(volume(w, u, -2.37, 1.62, 3.3, 57.51, 58.06))
    ridge(panel(w, 0, 13, -0.7), u - 0.81, u + 0.81, 57.5, 58.06, 3.3, tile, sand, false)
    if (near) windowPane(w, u, 56.4, 1.05, 0.91, 1, -0.67, trim)
  }
  const flank = new Wall(w.b, ...s.lot.p[2], ...s.lot.p[3])
  for (const f of [w, flank]) {
    f.ledge(wine, f.len / 2, 55.98, f.len + 0.21, 0.58, 0.41, 0.16)
    f.ledge(tile, f.len / 2, 56.21, f.len + 0.47, 0.15, 0.66, 0.15)
    const count = f === w ? 3 : 7
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * f.len) / count
      arch(f, u, 49.58, 1.55, 4.38, 1.31, 0.044, trim, sand)
      arch(f, u, 51.2, 0.83, 2.13, 0.89, 0.11, 0xb89171, glass)
      if (near) f.ledge(shadow, u, 52.47, 0.057, 2.68, 0.08, 0.17)
    }
  }
}

// St. Monica has a single west bell chamber and two smaller east tiers.
// The two axes don't coincide with the corners of the source polygon.
function belfry(s: Site, east: boolean) {
  const { w, near, parts } = s
  const u = east ? 20.29 : 5.54,
    z = east ? -2.34 : -1.9,
    r = east ? 2.69 : 2.11
  const cap = east ? 65.24 : 62.31,
    summit = east ? 67.36 : 64.05
  const stack = (a: number, h: number, y: number, c: number) => block(s, u - a, u + a, z - a, z + a, h, y, c)
  stack(r, 57.11, 57.66, molding)
  const count = east ? 2 : 1
  for (let j = 0; j < count; j++) {
    const a = r - 0.16 - 0.18 * j
    const start = 57.65 + (j * (cap - 57.65)) / count,
      end = start + (cap - 57.65) / count
    stack(a, start, end - 0.21, cream)
    stack(a + 0.27, end - 0.23, end, molding)
    const faces = volume(w, u, z, 2 * a, 2 * a, 0, 1).p
    for (const [k, v] of faces.entries()) {
      const f = new Wall(w.b, ...v, ...faces[(k + 1) % 4])
      for (const x of east ? [a * 0.54, a * 1.46] : [a]) {
        const width = east ? 0.64 : 0.99
        arch(f, x, start + 0.32, width, end - start - width - 0.89, width, 0.061, molding, 0x4e3f35)
        if (near) {
          for (const d of [-1, 1])
            f.ledge(molding, x + d * (width + 0.14), (start + end) / 2, 0.21, end - start - 0.28, 0.3, 0.123)
        }
      }
      if (near) for (const x of [0.12, f.len - 0.12]) f.ledge(molding, x, end - 0.02, 0.18, 0.79, 0.19, 0.094)
    }
  }
  turn(
    w,
    u,
    z,
    [
      [cap - 0.04, r * 0.84],
      [cap + 0.32, r * 0.79],
      [summit - 0.61, r * 0.54],
      [summit, 0.12],
    ],
    0xd0b280,
    8,
  )
  parts.push(volume(w, u, z, 1.53 * r, 1.53 * r, cap, summit))
  finial(w, u, z, summit - 0.17, east ? 69.84 : 65.85)
}

function monica(s: Site, access?: Access) {
  const { w, parts, near, lot } = s,
    b = w.b
  // Follow the side street as it diverges from the facade axis.
  const walls = [23, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 17, 21, 22].map((i) => lot.p[i])
  shell(b, parts, walls, 41.54, 56.41, cream)
  block(s, -1.02, 15.1, -64.3, -58, 41.63, 50.76, cream)
  ridge(panel(w, 0, 19, -3.04), 0.4, 17.53, 56.4, 59.18, 50.61, tile, cream, false)
  parts.push(volume(w, 8.95, -28, 10, 49, 56.41, 59.18))
  for (const east of [true, false]) {
    const u = east ? 20.29 : 5.54,
      r = east ? 2.69 : 2.11,
      z = east ? 0.35 : 0.21
    block(s, u - r, u + r, z - r * 2, z, 41.49, 57.16, cream)
    belfry(s, east)
    for (const x of east ? [u - 1.1, u + 1.1] : [u]) {
      arch(w, x, 47.14, 0.412, 1.71, 0.51, z + 0.036, molding, glass)
      arch(w, x, 55.87, 0.24, 0.65, 0.26, z + 0.036, molding, glass)
    }
    for (const x of [u - r + 0.18, u + r - 0.18]) w.ledge(molding, x, 51.33, 0.33, 11.97, 0.21, z + 0.085)
  }
  const c = 12.39
  block(s, 7.52, 17.67, -4.2, -0.26, 41.51, 57.21, cream)
  for (let j = 0; j < 32; j++) {
    const at = (i: number, v: number) =>
      w.pt(c + 4.86 * Math.cos((Math.PI * i) / 32), 57.16 + 4.32 * Math.sin((Math.PI * i) / 32), v)
    const a = at(j, -0.26),
      d = at(j + 1, -0.26)
    b.triangle('flat', cream, w.pt(c, 57.16, -0.26), a, d)
    b.quad('flat', tile, d, a, at(j, -3), at(j + 1, -3))
    b.rod(molding, a, d, 0.29)
  }
  parts.push(volume(w, c, -1.65, 5.11, 2.59, 57.21, 61.48))
  finial(w, c, -0.76, 61.34, 62.91)
  for (const offset of [-3.24, 0, 3.24]) {
    const u = c + offset
    arch(w, u, 46.01, offset ? 1.09 : 1.29, 2.44, 1.17, -0.19, molding, glass)
    w.face(
      'flat',
      offset ? shadow : 0x513025,
      u - (offset ? 0.91 : 1.21),
      45.89,
      offset ? 1.82 : 2.42,
      2.66,
      -0.147,
    )
    if (near) {
      w.ledge(molding, u, 48.51, 2.29, 0.13, 0.21, -0.082)
      w.ledge(0x936d47, u, 47.21, 0.049, 2.53, 0.085, -0.113)
    }
  }
  arch(w, c, 51.76, 1.48, 3.39, 1.44, -0.16, molding, glass)
  for (const d of [-1, 1]) {
    const u = c + d * 6.62
    w.ledge(cream, u, 44.93, 4.23, 2.2, 1.54, 1.01)
    block(s, u - 2.11, u + 2.11, 0.31, 1.78, 43.06, 46, cream)
    w.ledge(molding, u, 46.91, 4.3, 0.23, 0.34, 1.65)
    for (let i = -5; i <= 5; i++) w.ledge(molding, u + 0.38 * i, 46.43, 0.15, 0.89, 0.2, 1.65)
  }
  for (const [y, span] of [
    [50.82, 6.06],
    [51.22, 6.61],
    [56.99, 6.38],
    [57.36, 6.74],
    [59.23, 2.64],
  ]) {
    w.ledge(molding, c, y, span, 0.23, 0.88, 0.082)
  }
  for (const d of [-1, 1]) {
    for (const x of [1.77, 2.29]) {
      w.ledge(molding, c + d * x, 53.98, 0.26, 5.6, 0.44, 0.04)
      w.ledge(molding, c + d * x, 48.52, 0.294, 4.51, 0.48, 0.097)
      if (near)
        for (const y of [46.22, 50.52, 51.53, 56.76]) w.ledge(ivory, c + d * x, y, 0.425, 0.235, 0.64, 0.078)
    }
    w.ledge(molding, c + d * 0.85, 59, 0.18, 3.73, 0.3, -0.119)
  }
  if (near) {
    for (let i = -3; i <= 3; i++) w.face('flat', 0x625047, c + i * 0.34 - 0.022, 51.77, 0.048, 3.56, -0.13)
    for (let i = 0; i < 9; i++) w.ledge(molding, c + (i - 4) * 0.47, 51.54, 0.17, 0.56, 0.2, 0.39)
  }
  portalSteps(panel(w, c - 4.62, c + 4.62, -0.06), 46, 3.41, near, access, [0.04, 2.99, 6.25, 9.2])
  const side = new Wall(b, ...lot.p[8], ...lot.p[9])
  // The door on 23rd is reached by a flight parallel to the building.
  // Let the player turn on the landing at the head of that flight.
  const landing = 47.16,
    at = 14.6
  const stair = new Wall(b, ...point(side, at, 0), ...point(side, at, 1.78))
  portalSteps(stair, landing, 6.42, near, access, [0.12, 1.67])
  side.ledge(cream, at + 1.12, 44.58, 2.24, 5.16, 1.78, 0.89)
  if (access)
    access.colliders.push(
      access.walker.box(...side.pt(at + 1.12, landing - 0.21, 0.89), 2.24, 0.27, 1.78, side.yaw),
      access.walker.box(...side.pt(at + 2.22, landing + 0.49, 0.89), 0.06, 0.98, 1.78, side.yaw),
      access.walker.box(...side.pt(at + 1.12, landing + 0.49, 1.69), 2.24, 0.98, 0.06, side.yaw),
    )
  arch(side, at + 1.12, landing, 0.84, 2.11, 0.75, 0.24, molding, shadow)
  side.ledge(molding, at + 1.12, 50.08, 2.43, 0.21, 1.17, 0.56)
  if (near) {
    b.rod(glass, side.pt(at + 2.22, landing + 0.96, 0.01), side.pt(at + 2.22, landing + 0.96, 1.69), 0.058)
    side.ledge(glass, at + 1.12, landing + 0.96, 2.25, 0.055, 0.064, 1.69)
    for (let i = 0; i <= 6; i++) b.post(glass, ...side.pt(at + i * 0.37, landing, 1.69), 0.97, 0.043)
  }
  for (const u of [2.22, 6.76, 11.3, 15.84]) {
    arch(side, u, u > 14 ? 50.18 : 49.07, 0.93, u > 14 ? 2 : 3.11, 0.98, 0.057, molding, glass)
    // Keep the basement lights out from behind the stair flight.
    if (u < 10) windowPane(side, u, 44.21, 2.23, 1.47, 3, 0.054, molding)
    if (near) side.ledge(molding, u + 2.23, 49.83, 0.28, 12.93, 0.42, 0.12)
  }
  side.ledge(molding, at / 2, 48.87, at, 0.25, 0.38, 0.12)
  for (const y of [54.56, 56.32]) side.ledge(molding, side.len / 2, y, side.len, 0.25, 0.38, 0.12)
}

function rectory(s: Site) {
  const { w, parts, near } = s
  const tint = 0xf1daca
  const front = panel(w, 0, 10.96, -2.69)
  block(s, 0, 10.96, -33.78, -2.69, 42.62, 57.48, tint)
  block(s, 0.02, 5.42, -2.7, 0, 42.76, 52.75, cream)
  hip(front, 10.96, 31.09, 57.47, 2.4, tile)
  parts.push(volume(w, 5.48, -18.33, 6.22, 30.82, 57.48, 59.87))
  for (const u of [1.19, 3.31, 5.48, 7.65, 9.77]) {
    windowPane(front, u, 54.21, 1.02, 2.04, 2)
    if (u > 5.48) windowPane(front, u, 50.33, 1.02, 1.94, 2)
  }
  front.ledge(molding, 5.48, 57.39, 11.33, 0.31, 0.49, 0.2)
  const side = new Wall(w.b, ...point(w, 0, -33.6), ...point(w, 0, -2.69))
  if (near)
    for (let i = 0; i < 11; i++) {
      for (const y of [50.33, 54.21]) windowPane(side, 1.43 + 2.81 * i, y, 0.95, 1.91, 2)
    }
  arch(w, 2.69, 45.42, 1.31, 2.45, 1.3, 0.07, molding, shadow)
  arch(w, 2.69, 50.12, 0.73, 1.09, 0.74, 0.07, molding, glass)
  const frontWall = panel(w, 5.4, 14.78, -1.52)
  block(s, 5.4, 14.78, -2.73, -1.52, 42.55, 50.24, cream)
  frontWall.ledge(tile, 4.69, 50.28, 9.61, 0.25, 0.46, 0.17)
  for (const u of [1.57, 4.69, 7.81]) {
    arch(frontWall, u, 45.12, 1.23, 2.74, 1.26, 0.08, molding, 0x8b8176)
    if (near)
      for (let i = -5; i <= 5; i++) frontWall.ledge(glass, u + i * 0.22, 46.35, 0.035, 2.36, 0.047, 0.144)
  }
}

function school(s: Site) {
  const { w, near } = s,
    b = w.b
  const plaster = 0xffe9dd
  // First returns in the eastern half are at play yard height. A low
  // perimeter wall and iron gate enclose it, separate from the classrooms.
  block(s, 0, 19.44, -58, -0.33, 43.2, 57.82, plaster)
  block(s, 19.44, 36.04, -57.96, -55.82, 43.2, 57.3, plaster)
  block(s, 19.44, 36.03, -0.67, -0.22, 43.3, 48.03, plaster)
  block(s, 35.61, 36.04, -55.83, -0.67, 43.24, 48.04, plaster)
  block(s, 0, 19.44, -33.62, -30.82, 57.8, 59.71, cream)
  const side = new Wall(b, ...point(w, 0, -58), ...point(w, 0, -0.33))
  const inner = new Wall(b, ...point(w, 19.44, -0.33), ...point(w, 19.44, -55.82))
  const front = panel(w, 0, 19.44, -0.33)
  for (const face of [side, inner, front]) {
    const span = face.len,
      count = face === front ? 3 : 8
    for (const y of [47.54, 52.42, 57.33, 57.81])
      face.ledge(y > 57.7 ? tile : cream, span / 2, y, span + 0.18, 0.226, 0.49, 0.147)
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * span) / count
      for (const y of [48.05, 53.48]) {
        windowPane(face, u, y, 4.13, 3.49, 3, 0.07, ivory)
        if (near) {
          face.ledge(molding, u, y + 2.13, 4.12, 0.088, 0.147, 0.13)
          windowPane(face, u - 2.78, y + 0.78, 0.69, 1.92, 1, 0.06)
        }
      }
      if (near) windowPane(face, u, 45.81, 3.94, 1.18, 3, 0.07)
    }
  }
  sign(s, side, 'monica', 38.76, 52.56, 8.22, 0.77, 0.17, ['SAINT MONICA SCHOOL'], '#574335', '#efd6c6')
  const g = 29.77
  for (const d of [-1, 1]) {
    block(s, g + d * 3.2 - 0.36, g + d * 3.2 + 0.36, -1.07, 0.07, 43.5, 49.36, plaster)
    b.rod(molding, w.pt(g + d * 3.58, 49.36, 0.07), w.pt(g, 50.55, 0.07), 0.24)
    b.triangle(
      'flat',
      plaster,
      w.pt(g, 50.55, 0.035),
      w.pt(g + (d === 1 ? 0 : -3.58), 49.32, 0.035),
      w.pt(g + (d === 1 ? 3.58 : 0), 49.32, 0.035),
    )
  }
  w.ledge(plaster, g, 48.69, 6.42, 1.34, 0.51, -0.223)
  arch(w, g, 45.37, 2.83, 3.2, 0.58, 0.061, ivory, 0xb9b1a4)
  if (near) {
    for (let i = -14; i <= 14; i++) w.ledge(glass, g + i * 0.19, 47.07, 0.043, 3.35, 0.066, 0.142)
    for (const y of [46.16, 48.24]) w.ledge(glass, g, y, 5.61, 0.069, 0.08, 0.17)
  }
}

export function outerGeary(s: Site, access?: Access) {
  switch (s.lot.id) {
    case '0006543':
      holyVirgin(s, access)
      break
    case '0009347':
      hall(s)
      break
    case '0001514':
      monica(s, access)
      break
    case '0009752':
      rectory(s)
      break
    case '0000911':
      school(s)
      break
    default:
      return false
  }
  return true
}
