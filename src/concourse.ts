import * as T from 'three'
import { Batch, type Building, type Point, type V, white } from './geometry'
import { rectangle, transform } from './skylineSite'
import { canvasMaterial, lettering, rim, top } from './waterfrontGeometry'

// Long axis from the three mapped fountain basins, positive u toward the
// northeast. The museum and Academy face each other across this axis.
const yaw = 0.572
const at = (u: number, v: number) => transform(-5445.8, 1535.4, yaw, u, v)
function pt(u: number, h: number, v: number): V {
  const [x, z] = at(u, v)
  return [x, h, z]
}
const dark = 0x2e4044,
  bronze = 0x695544,
  stone = 0xcabc9f,
  light = 0xe6ddc6
const copper = 'deYoungCopper'
export function concoursePaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-5445.8, 1535.4)
  g.rotate(-yaw)
  g.fillStyle = '#b3a899'
  g.fillRect(-89, -103, 140, 19)
  g.fillRect(-47, 87, 156, 24)
  for (const [center, start, depth] of [
    [-15, -103, 21],
    [31, 85, 25],
  ]) {
    for (let i = -5; i <= 5; i++) {
      g.fillStyle = i % 2 ? '#cbbfac' : '#d8cdb9'
      g.fillRect(center + 3 * i - 1.5, start, 3, depth)
    }
  }
  g.restore()
}

function screen(b: Batch) {
  const { g, map, material } = canvasMaterial(512, 512)
  map.wrapS = map.wrapT = T.RepeatWrapping
  g.fillStyle = '#8e674f'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 64; i++)
    for (let j = 0; j < 64; j++) {
      const x = i * 8 + 4,
        y = j * 8 + 4
      const shade =
        Math.sin(i * 0.295 + Math.sin(j * 0.196) * 2.5) * Math.cos(j * 0.393) +
        Math.cos(i * 0.196 - Math.sin(j * 0.295))
      g.fillStyle = '#3c3735'
      g.beginPath()
      g.arc(x, y, 2.06 + shade * 0.68, 0, 2 * Math.PI)
      g.fill()
    }
  g.fillStyle = '#443b33'
  for (let i = 0; i < 512; i += 128) {
    g.fillRect(i, 0, 2, 512)
    g.fillRect(0, i, 512, 2)
  }
  b.materials[copper] = material
}

export function deYoung(b: Batch, lots: Building[], rings: Point[][]) {
  screen(b)
  const floor = 75.95,
    roof = floor + 13
  // Triangulate around all four interior courts rather than spanning them.
  const contours = rings.map((p) => p.map(([x, z]) => new T.Vector2(x, z)))
  const faces = T.ShapeUtils.triangulateShape(contours[0], contours.slice(1))
  const vertices = contours.flat().map(({ x, y }): V => [x, roof, y])
  for (const [i, j, k] of faces) b.triangle('flat', 0x776052, vertices[i], vertices[j], vertices[k])
  for (const [i, p] of rings.entries()) {
    rim(b, p, 70, 80, dark)
    if (i) rim(b, p, 80, roof - 0.5, 0x466269)
    rim(b, p, roof - 0.5, roof + 0.2, bronze)
    if (i) top(b, p, 76.18, 0x627c47)
    for (let j = 0; j < p.length; j++) {
      const [x, z] = p[j],
        [u, v] = p[(j + 1) % p.length]
      const length = Math.hypot(x - u, z - v)
      if (!i)
        b.quad(
          copper,
          white,
          [x, 80, z],
          [u, 80, v],
          [u, roof - 0.5, v],
          [x, roof - 0.5, z],
          [0, 0, length / 10, 0.85],
        )
      const count = Math.ceil(length / 3.6)
      for (let k = 0; k < count; k++)
        b.post(bronze, x + ((u - x) * k) / count, 73, z + ((v - z) * k) / count, 7.2, 0.25)
    }
  }
  lots.push({ id: 'central-de-young', p: rings[0], base: 70, top: roof })
  // The four corners turn from the museum grid toward the street grid.
  // OSM ways 1418750069 and 1418750071 give the two ends of the twist.
  const lower = [
    [-5505.2, 1362.4],
    [-5489.9, 1385.8],
    [-5482.3, 1380.8],
    [-5497.6, 1357.5],
  ]
  const upper = [
    [-5495.2, 1356],
    [-5493.8, 1388.4],
    [-5486.2, 1383.4],
    [-5487.6, 1351.1],
  ]
  const high = floor + 43.9
  const ring = (t: number): Point[] =>
    lower.map(([x, z], i) => [x + (upper[i][0] - x) * t, z + (upper[i][1] - z) * t])
  const pane = (t: number, i: number): V => {
    const [x, z] = ring(t)[i]
    return [x, roof - 0.5 + t * (high - roof - 4.5), z]
  }
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    for (let k = 0; k < 24; k++) {
      const a = k / 24,
        c = (k + 1) / 24
      b.quad(copper, white, pane(a, i), pane(a, j), pane(c, j), pane(c, i), [0, a * 3, i % 2 ? 1 : 3, c * 3])
    }
    b.rod(bronze, pane(0, i), pane(1, i), 0.24)
    const n = i % 2 ? 4 : 14
    for (let k = 0; k < n; k++) {
      const x = upper[i][0] + ((upper[j][0] - upper[i][0]) * k) / n
      const z = upper[i][1] + ((upper[j][1] - upper[i][1]) * k) / n
      b.post(dark, x, high - 5, z, 4.4, 0.18)
    }
  }
  const crown = ring(1)
  rim(b, crown, high - 5, high - 1.18, 0x4e737f)
  rim(b, crown, high - 1.18, high, white, copper)
  top(b, crown, high, bronze)
  lots.push({ id: 'central-hamon', p: lower.map(([x, z]) => [x, z]), base: 73, top: high })
  // The south entry canopy and recessed doors face the concourse.
  b.box(bronze, ...pt(-15, 80, -100), 28, 0.46, 8, yaw)
  for (let j = -3; j <= 3; j++) {
    b.box(0x7b8b86, ...pt(-15 + j * 2.4, 77.6, -101.4), 2.22, 3.8, 0.55, yaw)
    b.box(bronze, ...pt(-15 + j * 2.4, 77.6, -101), 0.11, 3.8, 0.18, yaw)
  }
  const name = lettering(b, 'deYoungSign', 'de Young', '#f9f1db')
  b.quad(name, white, pt(-8, 81, -101.2), pt(-22, 81, -101.2), pt(-22, 83.5, -101.2), pt(-8, 83.5, -101.2))
}

// Seven planted rises surround the glazed central piazza. These profiles
// approximate the living roof and keep its two large domes continuous.
const hills = [
  [-35, 0, 25, 9.5],
  [35, 0, 25, 9.5],
  [-57, -23, 17, 3],
  [-48, 25, 17, 3.5],
  [4, 29, 14, 2.2],
  [54, 24, 16, 3.2],
  [48, -26, 14, 2.9],
]
function roofLevel(u: number, v: number) {
  let h = 86.2
  for (const [x, z, r, rise] of hills) {
    const k = Math.max(0, 1 - ((x - u) ** 2 + (z - v) ** 2) / (r * r))
    h += rise * k * k
  }
  return h
}
export function academy(b: Batch, lots: Building[]) {
  const [x, z] = at(31.4, 150.4)
  const box = (color: number, u: number, h: number, v: number, w: number, height: number, d: number) =>
    b.box(color, ...pt(31.4 + u, h, 150.4 + v), w, height, d, yaw)
  // Solar perimeter shade on slender supports, above the glass gallery.
  box(0x415563, 0, 85.58, 0, 161, 0.26, 102)
  box(0x556c3a, 0, 85.9, 0, 146, 0.55, 86)
  box(0x4c6871, 0, 77.57, 0, 142, 15.7, 81)
  for (const s of [-1, 1]) {
    for (let i = -20; i <= 20; i++) {
      box(0x82929b, i * 3.98, 85.75, s * 47, 0.13, 0.11, 8)
      if (i % 2 === 0) box(light, i * 3.65, 80, s * 44, 0.34, 11.3, 0.34)
      box(0xbbc4c1, i * 3.53, 80, s * 40.58, 0.11, 11.14, 0.2)
    }
    for (let j = -12; j <= 12; j++) {
      box(0x82929b, s * 76.8, 85.75, j * 4.1, 7.4, 0.11, 0.15)
      if (j % 2 === 0) box(light, s * 74, 80, j * 3.6, 0.34, 11.3, 0.34)
    }
    box(light, 0, 85.52, s * 51, 161, 0.54, 0.19)
    box(light, s * 80.5, 85.52, 0, 0.19, 0.54, 102)
    box(stone, s * 47, 79.44, -40.68, 43, 9, 0.74)
    for (let i = -3; i <= 3; i++) box(dark, s * 47 + i * 5.5, 79.77, -41.1, 3.36, 5.1, 0.21)
  }
  const skin = (u: number, v: number) => pt(31.4 + u, roofLevel(u, v), 150.4 + v)
  for (let u = -73; u < 73; u += 2)
    for (let v = -43; v < 43; v += 2) {
      const c = [0x728548, 0x798f49, 0x84954f, 0x778a48][
        Math.floor(2 + 0.87 * Math.sin(u * 0.13 + v * 0.25) + 0.9 * Math.cos(v * 0.17 - u * 0.15))
      ]
      b.quad('flat', c, skin(u, v), skin(u, v + 2), skin(u + 2, v + 2), skin(u + 2, v))
    }
  for (const cx of [-35, 35]) {
    for (const [r, count] of [
      [0, 1],
      [5.3, 6],
      [10.7, 12],
      [16.2, 18],
    ]) {
      for (let i = 0; i < count; i++) {
        const a = (2 * Math.PI * i) / count,
          u = cx + Math.cos(a) * r,
          v = Math.sin(a) * r
        const center = skin(u, v)
        const axis = new T.Vector3(
          roofLevel(u - 0.5, v) - roofLevel(u + 0.5, v),
          1,
          roofLevel(u, v - 0.5) - roofLevel(u, v + 0.5),
        )
          .normalize()
          .applyAxisAngle(new T.Vector3(0, 1, 0), yaw)
        const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis)
        b.solid('post', 0xc7d2ce, ...center, 2.68, 0.5, 2.68, 0, 'matte', q)
        b.solid(
          'ball',
          0x405965,
          center[0] + axis.x * 0.24,
          center[1] + axis.y * 0.24,
          center[2] + axis.z * 0.24,
          2.29,
          0.72,
          2.29,
          0,
          'matte',
          q,
        )
      }
    }
  }
  box(0x7298a0, 0, 86.47, 0, 24, 0.8, 33)
  for (let i = -4; i <= 4; i++) box(light, i * 3, 86.94, 0, 0.15, 0.16, 33)
  for (let i = -5; i <= 5; i++) box(light, 0, 86.94, i * 3.3, 24, 0.16, 0.14)
  lots.push({ id: 'central-academy', p: rectangle(x, z, 142, 81, yaw), base: 70, top: 87 })
}

// Areas of roof overhang are open at ground level. Keep a flying camera
// above the canopy and the planted domes independently of walking walls.
export function concourseRoof(x: number, z: number) {
  const a = x + 5445.8,
    d = z - 1535.4
  const u = a * Math.cos(yaw) - d * Math.sin(yaw) - 31.4,
    v = a * Math.sin(yaw) + d * Math.cos(yaw) - 150.4
  if (Math.abs(u) < 80.6 && Math.abs(v) < 51.1) return roofLevel(u, v) + 0.92
  if (Math.abs(x + 5491) < 6 && Math.abs(z - 1370) < 20) return 119.85
  return 0
}

export function musicConcourse(b: Batch, lots: Building[]) {
  // Retain the water meshes and build stone lips at their individual grades.
  for (const [x, z, h, r] of [
    [-5487, 1561.7, 71.76, 4.15],
    [-5445.8, 1535.4, 71.46, 10.4],
    [-5404.8, 1509.2, 71.36, 4.15],
  ]) {
    const edge = (i: number): V => [
      x + r * Math.cos((i * Math.PI) / 24),
      h + 0.12,
      z + r * Math.sin((i * Math.PI) / 24),
    ]
    for (let i = 0; i < 48; i++) b.rod(stone, edge(i), edge(i + 1), 0.57, 'matte', 'box')
    b.post(stone, x, h - 0.5, z, 0.92, r * 0.47)
    b.post(0x958d7d, x, h + 0.4, z, 1.08, r * 0.22)
    b.post(light, x, h + 1.45, z, 0.23, r * 0.39)
    if (r > 6) {
      b.post(stone, x, h + 1.61, z, 1.4, 1.18)
      b.post(light, x, h + 2.97, z, 0.34, 2.7)
      b.solid('ball', 0x41645b, x, h + 3.72, z, 1.02, 1.21, 1.02)
    }
  }
  // The sandstone stage opens northeast along the fountain axis.
  const stage = (u: number, y: number, v: number) => pt(u, 75.4 + y, v + 1.4)
  const box = (c: number, u: number, y: number, v: number, w: number, h: number, d: number) =>
    b.box(c, ...stage(u, y, v), w, h, d, yaw)
  box(stone, -130.5, -1.26, 0, 22, 3.2, 19)
  box(bronze, -138.8, 5.6, 0, 2.8, 11.2, 15.8)
  for (let i = 0; i < 5; i++) box(light, -119.4 + i * 0.39, 0.18 - i * 0.168, 0, 0.39, 0.32, 16)
  for (const sign of [-1, 1]) {
    box(stone, -131.3, 5, sign * 8.45, 20.2, 12, 1.95)
    box(stone, -129, 0, sign * 17.95, 7, 2.25, 18.4)
    box(stone, -127.7, 6.91, sign * 17.95, 7, 1.22, 18.4)
    box(light, -127.7, 7.58, sign * 17.95, 7.8, 0.33, 18.93)
    for (const v of [8.9, 11.5, 14.5, 17.5, 20.5, 23.5, 26.5]) {
      for (const u of [-130.2, -125.25]) {
        b.rod(stone, stage(u, 0.62, sign * v), stage(u, 6.6, sign * v), 0.77)
        for (const h of [1.26, 6.07]) box(light, u, h, sign * v, 1.27, 0.51, 1.27)
      }
    }
    box(light, -120.9, 3.1, sign * 8.47, 1, 6.5, 2.3)
  }
  for (let i = 0; i < 32; i++) {
    const point = (j: number, u: number, r: number) =>
      stage(u, 5.52 + r * Math.sin((j * Math.PI) / 32), r * Math.cos((j * Math.PI) / 32))
    for (const [r, c] of [
      [7.55, 0x947e68],
      [9.2, stone],
    ])
      b.quad(
        'flat',
        c,
        point(i, -140, r),
        point(i, -120.5, r),
        point(i + 1, -120.5, r),
        point(i + 1, -140, r),
      )
    b.quad(
      'flat',
      i % 2 ? light : stone,
      point(i, -120.5, 7.55),
      point(i + 1, -120.5, 7.55),
      point(i + 1, -120.5, 9.2),
      point(i, -120.5, 9.2),
    )
    b.triangle('flat', bronze, stage(-138, 5.52, 0), point(i, -138, 7.55), point(i + 1, -138, 7.55))
    b.triangle('flat', stone, stage(-140, 5.52, 0), point(i, -140, 9.2), point(i + 1, -140, 9.2))
  }
  lots.push({ id: 'central-bandshell', p: rectangle(...at(-130.45, 1.4), 22, 19, yaw), base: 70, top: 90.12 })
  for (const s of [-1, 1])
    lots.push({
      id: 'central-wings-' + s,
      p: rectangle(...at(-128, 1.4 + s * 18), 7.8, 18, yaw),
      base: 70,
      top: 83.2,
    })
}
