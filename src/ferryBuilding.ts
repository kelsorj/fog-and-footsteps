import * as T from 'three'
import {
  Batch,
  Wall,
  white,
  type Point,
  type V,
  type Building,
  type Elevation,
  type Finish,
} from './geometry'
import { canvasMaterial, lettering, sign } from './waterfrontGeometry'

const stone = 0xc4beb3,
  cream = 0xe5dfca,
  shade = 0x918d84,
  metal = 0x345051,
  patina = 0x60867c
// Fit the two long edges of the terminal to way 558731934.
// u runs south down the nave, v points inland toward Market.
const yaw = -Math.atan2(178, 91.5),
  cs = Math.cos(yaw),
  sn = Math.sin(yaw)
export function terminal(u: number, v: number): Point {
  return [1430 + cs * u + sn * v, -165 - sn * u + cs * v]
}
export function ferryLocal(x: number, z: number): Point {
  return [(x - 1430) * cs - (z + 165) * sn, (x - 1430) * sn + (z + 165) * cs]
}
function rect(u: number, v: number, w: number, d: number) {
  return [terminal(u - w, v - d), terminal(u + w, v - d), terminal(u + w, v + d), terminal(u - w, v + d)]
}
const sfTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
})

function dial(b: Batch) {
  const { g, map, material } = canvasMaterial(512, 512)
  g.translate(256, 256)
  for (const [r, c] of [
    [255, '#394249'],
    [243, '#bdad82'],
    [237, '#272b2b'],
    [226, '#fff5d4'],
  ] as const) {
    g.fillStyle = c
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#192532'
  g.font = 'bold 48px Georgia'
  g.textAlign = 'center'
  const roman = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
  for (let i = 0; i < 60; i++) {
    g.fillRect(-2, -224, 4, i % 5 === 0 ? 17 : 9)
    if (i % 5 === 0) g.fillText(roman[i / 5], 0, -164)
    g.rotate(Math.PI / 30)
  }

  // The four faces share one texture. Refresh on the first visible frame of
  // each minute, including after a sleeping tab or a daylight saving change.
  let lastMinute = -1
  function update() {
    const now = Date.now()
    const minute = Math.floor(now / 60000)
    if (lastMinute === minute) return
    lastMinute = minute
    const parts = sfTime.formatToParts(now)
    const h = Number(parts.find((p) => p.type === 'hour')!.value) % 12
    const m = Number(parts.find((p) => p.type === 'minute')!.value)
    // Only clear the center, keeping the numerals and ticks intact.
    g.fillStyle = '#fff5d4'
    g.beginPath()
    g.arc(0, 0, 160, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#192532'
    for (const [angle, len] of [
      [((h + m / 60) * Math.PI) / 6, 108],
      [(m * Math.PI) / 30, 155],
    ]) {
      g.save()
      g.rotate(angle)
      g.fillRect(-7, -len, 14, len + 26)
      g.fillRect(-13, -len + 10, 26, 34)
      g.restore()
    }
    g.beginPath()
    g.arc(0, 0, 16, 0, Math.PI * 2)
    g.fill()
    map.needsUpdate = true
  }
  update()
  material.onBeforeRender = update
  b.materials.dial = material
  return 'dial'
}
function arch(w: Wall, u: number, lo: number, shoulder: number, r: number, out: number) {
  w.face('flat', 0x273843, u - r, lo, 2 * r, shoulder - lo, out)
  for (const s of [-1, 1]) {
    w.ledge(cream, u + s * (r + 0.16), (lo + shoulder) / 2, 0.34, shoulder - lo, 0.43, out)
    w.ledge(cream, u + s * (r + 0.16), shoulder, 0.63, 0.24, 0.59, out)
    w.ledge(shade, u + (s * r) / 3, (lo + shoulder) / 2, 0.13, shoulder - lo, 0.23, out)
  }
  w.ledge(cream, u, shoulder, r * 2, 0.16, 0.32, out)
  w.ledge(shade, u, lo + 0.17, r * 2, 0.34, 0.67, out)
  const arc = (i: number, d: number, z: number) =>
    w.pt(u + Math.cos((i * Math.PI) / 12) * d, shoulder + Math.sin((i * Math.PI) / 12) * d, out + z)
  for (let i = 0; i < 12; i++) {
    w.b.triangle('flat', 0x354c59, w.pt(u, shoulder, out), arc(i, r, 0), arc(i + 1, r, 0))
    w.b.quad(
      'flat',
      i % 2 ? cream : 0xd9d0bd,
      arc(i, r, 0.1),
      arc(i + 1, r, 0.1),
      arc(i + 1, r + 0.35, 0.1),
      arc(i, r + 0.35, 0.1),
    )
    if (i % 2 === 0) w.b.rod(shade, w.pt(u, shoulder, out + 0.04), arc(i, r, 0.04), 0.09)
  }
  w.ledge(cream, u, shoulder + r + 0.14, 0.47, 0.72, 0.49, out)
}
function tower(b: Batch) {
  const face = dial(b)
  const block = (color: number, y: number, width: number, h: number) =>
    b.box(color, 0, y, 24, width, h, width)
  block(stone, 31, 11.8, 25)
  block(shade, 43, 12.1, 1.4)
  block(cream, 43.8, 13, 0.58)
  block(0x454342, 49, 9.3, 10)
  block(stone, 54.3, 12.1, 1.3)
  block(cream, 55.2, 13.5, 0.7)
  for (const h of [22, 25, 32, 33.2, 42, 52.8]) block(cream, h, 12.5, 0.37)
  const corners: Point[] = [
    [-6, 30],
    [6, 30],
    [6, 18],
    [-6, 18],
  ]
  corners.forEach((p, i) => {
    const w = new Wall(b, ...p, ...corners[(i + 1) % 4])
    for (const u of [1, 11]) {
      w.ledge(cream, u, 32.6, 0.89, 19, 0.77)
      w.ledge(shade, u, 38, 0.38, 8, 0.83)
    }
    for (const u of [4.2, 6, 7.8]) arch(w, u, 25.5, 30.7, 0.49, 0.01)
    w.face(face, white, 2.12, 34.05, 7.76, 7.76, 0.1)
    for (const u of [2.5, 6, 9.5]) arch(w, u, 44.4, 50.8, 1.28, -1.31)
    for (const u of [0.6, 1.32, 4.27, 7.73, 10.68, 11.4]) {
      const [x, , z] = w.pt(u, 0, -0.37)
      b.post(cream, x, 44, z, 9.2, 0.65)
      b.post(stone, x, 51.94, z, 1, 1)
    }
    b.post(patina, p[0], 55.5, p[1], 1.52, 0.62)
    b.solid('ball', cream, p[0], 57.22, p[1], 0.78, 0.78, 0.78)
  })
  block(patina, 56, 10, 1.1)
  b.solid('cone', patina, 0, 58, 24, 11.8, 3.8, 11.8, Math.PI / 4)
  b.post(cream, 0, 59, 24, 3.8, 4.6)
  for (let i = 0; i < 8; i++)
    b.post(metal, 2.25 * Math.cos(i * 0.7854), 59.8, 24 + 2.25 * Math.sin(i * 0.7854), 2.6, 0.39)
  b.post(patina, 0, 62.5, 24, 0.58, 5.6)
  b.solid('spire', patina, 0, 65, 24, 5.5, 5, 5.5)
  b.post(metal, 0, 67, 24, 4.6, 0.23)
  b.solid('ball', 0xcbae6c, 0, 67.6, 24, 0.98, 0.98, 0.98)
  for (let i = 0; i < 7; i++) b.box(i % 2 ? cream : 0xb4493b, 1.72, 71.28 - i * 0.27, 24, 3.4, 0.28, 0.08)
  b.box(0x344660, 0.76, 70.86, 24, 1.5, 1.07, 0.11)
}
function terminalHall(b: Batch, lots: Building[]) {
  // Keep the central market passage open, all the way through to the wharf.
  for (const s of [-1, 1]) {
    b.box(stone, 52 * s, 7.8, 0, 96, 17.6, 46)
    lots.push({ id: 'ferry-wing-' + s, p: rect(52 * s, 0, 48, 23), base: 3.4, top: 20.2 })
    b.box(0x524c43, 52 * s, 16.8, 0, 96, 0.45, 46)
    b.box(stone, s * 12, 8.4, 27, 16, 18.2, 8)
    lots.push({ id: 'ferry-porch-' + s, p: rect(s * 12, 27, 8, 4), base: 3.4, top: 22 })
    const end = new Wall(b, 100 * s, 23 * s, 100 * s, -23 * s)
    for (let i = 0; i < 7; i++) arch(end, 3.5 + i * 6.5, 5.5, 11.1, 2.25, 0.1)
    end.ledge(cream, 23, 15.7, 46, 0.71, 0.97)
    const arcade = new Wall(b, -4 * s, -23 * s, -4 * s, 29 * s)
    for (let i = 0; i < 12; i++) {
      arcade.ledge(i % 2 ? 0x876443 : metal, i * 4.1 + 2.1, 2.6, 3.75, 4.9, 0.2)
      arcade.ledge(cream, i * 4.1, 3, 0.5, 6, 0.5)
      arcade.ledge(0xf4cf89, i * 4.1 + 2, 5.24, 3.7, 0.26, 0.41, 0, 'unlit')
    }
  }
  b.box(stone, 0, 11.8, 0, 8.1, 10, 46)
  b.box(stone, 0, 13, 27, 8.1, 12.4, 8)
  b.box(cream, 0, 18.8, 24, 41, 1.2, 15.6)
  for (const s of [-1, 1]) {
    const w = new Wall(b, 0, 23 * s, 100 * s, 23 * s)
    for (let i = -15; i <= 15; i++) {
      if (s > 0 && Math.abs(i) < 3) continue
      const u = i * 6.36
      arch(w, u, 6.2, 11.26, 2.32, 0.09)
      if (!i) continue
      w.ledge(metal, u, 2.7, 5.55, 5.5, 0.23, 0.05)
      for (const dx of [-1.6, 0, 1.6]) w.ledge(0x61767a, u + dx, 2.45, 1.43, 4.4, 0.21, 0.19)
      w.ledge(0x305857, u, 4.8, 6, 0.44, 3, 1.44)
      w.ledge(cream, u, 4.41, 6, 0.4, 0.17, 2.88)
      const [x, , z] = w.pt(u - 2.9, 0, 2.78)
      b.post(metal, x, -0.5, z, 5.25, 0.17)
    }
    for (const [h, d] of [
      [5.9, 0.62],
      [14.67, 0.47],
      [16.36, 0.71],
    ])
      w.ledge(cream, 0, h, 201, d, 1.32)
    for (let i = -31; i <= 31; i++) w.ledge(metal, i * 3.16, 15.48, 2.25, 0.73, 0.24)
    b.quad('flat', 0x687678, [-98, 17, 19 * s], [98, 17, 19 * s], [98, 20, 6 * s], [-98, 20, 6 * s])
    for (let i = -96; i <= 96; i += 4) b.rod(shade, [i, 17.1, 19 * s], [i, 20.1, 6 * s], 0.14)
    b.quad('flat', 0x90b1b3, [-98, 20, 6 * s], [98, 20, 6 * s], [98, 22, 0], [-98, 22, 0])
    for (let i = -98; i <= 98; i += 2) b.rod(cream, [i, 20, 6 * s], [i, 22, 0], 0.18)
  }
  const entry = new Wall(b, 0, 31, 20, 31)
  for (const u of [-12, 12]) arch(entry, u, 1, 11.2, 3.48, 0.09)
  for (const u of [-18, -16, -6, -4.6, 4.6, 6, 16, 18]) {
    b.post(cream, u, -0.7, 31.6, 15.69, 0.97)
    b.post(stone, u, 14.57, 31.6, 1, 1.38)
    b.post(shade, u, -0.7, 31.6, 2, 1.3)
  }
  entry.ledge(cream, 0, 15.8, 40.6, 0.56, 2.6)
  entry.ledge(stone, 0, 17, 40, 2.2, 1)
  entry.face(
    lettering(b, 'terminal-title', 'F E R R Y   B U I L D I N G', '#393e42'),
    white,
    -9,
    16,
    18,
    2,
    0.66,
  )
  entry.face('flat', metal, -4, 6.83, 8, 8.42, 0.11)
  for (let u = -3.8; u <= 4; u += 0.76) entry.ledge(cream, u, 11, 0.11, 8, 0.27, 0.2)
  for (let i = 0; i < 12; i++) b.box(cream, 0, 6.72, i * 4 - 22, 8, 0.28, 0.44)
  for (let i = -7; i <= 7; i++) b.post(metal, 5 * i, 16.9, -20, 5.6, 0.19)
  sign(b, lettering(b, 'port', 'PORT OF SAN FRANCISCO', '#273534'), [37, -20.5], [-37, -20.5], 18.2, 5)
  b.materials.port.side = T.FrontSide
  tower(b)
}
function palm(b: Batch, u: number, v: number, h: number) {
  b.solid('cone', 0x74533d, u, h / 2 - 0.5, v, 1.15, h + 1, 1.15)
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      r = 3.3 + (i % 4) * 0.4
    const p = (s: number, y: number, w = 0): V => [
      u + Math.cos(a) * s - Math.sin(a) * w,
      h + y,
      v + Math.sin(a) * s + Math.cos(a) * w,
    ]
    const c = [0x486738, 0x668348, 0x354f31][i % 3]
    for (const side of [-1, 1])
      b.quad('flat', c, p(0, 0), p(r * 0.52, 0.79, 0.63 * side), p(r, 1.4 - (i % 5) * 0.86), p(r * 0.53, 1.2))
  }
}
function market(b: Batch) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) palm(b, s * (24 + i * 13), 42, 9 + (i % 3))
    const u = s * 14
    b.box(shade, u, 1, 84, 3, 3, 3)
    b.box(stone, u, 5.8, 84, 2, 8, 2)
    b.box(cream, u, 9.83, 84, 3, 0.54, 3)
    b.box(0xe0ce9d, u, 11.3, 84, 1.7, 2.6, 1.7)
    for (const x of [-1, 1])
      for (const z of [-1, 1]) b.post(metal, u + x * 0.93, 10, 84 + z * 0.93, 2.8, 0.18)
    b.box(patina, u, 12.8, 84, 2.7, 0.44, 2.7)
    for (let i = 0; i < 6; i++) {
      const x = s * (28 + 10 * i)
      b.box(0x74513a, x, 0.32, 36, 4, 0.24, 0.86)
      b.box(0x845236, x, 0.74, 36.35, 4, 0.6, 0.16)
    }
  }
  // Daytime market stalls on the south apron.
  for (let i = 0; i < 12; i++) {
    const x = 110 + Math.floor(i / 4) * 5.6,
      z = 19 - (i % 4) * 7
    const color = [0xf3e6c9, 0x557979, 0xbb5b3e, 0xf5f2e7][i % 4]
    for (const a of [-2, 2]) for (const d of [-2, 2]) b.post(cream, x + a, -0.6, z + d, 3, 0.08)
    b.box(color, x, 2.45, z, 4.6, 0.38, 4.6)
    b.solid('spire', color, x, 3.16, z, 6.53, 1.2, 6.53, Math.PI / 4)
    b.box(0xad8459, x, 0.35, z, 3.7, 1.24, 1.23)
  }
  // Moored catamarans, with a separate hull on each side of the cabin.
  for (const [u, v] of [
    [-109, -84],
    [148, -104],
  ]) {
    for (const s of [-1, 1]) b.box(0x294552, u + s * 4, -2.53, v, 2.8, 2.85, 37)
    b.box(cream, u, -1.12, v, 12, 1, 37)
    for (const h of [0.6, 3.65]) {
      const l = h < 1 ? 30 : 21
      b.box(white, u, h, v, 10, 3, l)
      b.box(0x2b4757, u, h + 0.15, v, 10.25, 1.52, l + 0.22)
      b.box(0x337593, u, h + 1.61, v, 11.6, 0.29, l + 1.2)
      for (let k = -9; k <= 9; k += 3) b.box(cream, u, h + 0.15, v + k, 10.34, 1.55, 0.14)
    }
    b.post(cream, u, 5.1, v - 4, 4, 0.22)
    b.box(white, u, 8.2, v - 4, 2.9, 0.41, 0.46)
  }
  for (const [u, v] of [
    [-95, -82],
    [9, -80],
    [17, -143],
    [133, -102],
    [183, -102],
    [233, -101],
  ]) {
    b.box(0x9d988f, u, -2.61, v, 13, 1.22, 40)
    for (const a of [-1, 1]) for (let j = -16; j <= 16; j += 8) b.post(metal, u + a * 5.7, -3, v + j, 5, 0.47)
    b.box(0xc6d2ca, u, 2.1, v, 12, 0.49, 31)
  }
  // Continuous waterside apron and sloping gangways to the floating berths.
  b.box(shade, 0, -0.64, -29.6, 204, 1.16, 12.2)
  for (let x = -98; x < 99; x += 5) b.post(metal, x, -3.6, -35, 3.6, 0.5)
  for (const [u, v] of [
    [-95, -62],
    [9, -60],
    [17, -123],
    [133, -82],
    [183, -82],
    [233, -81],
  ]) {
    const start = u > 110 ? -7 : -32
    for (const dx of [-2.4, 2.4]) {
      b.rod(metal, [u + dx, 1.1, start], [u + dx, -0.84, v], 0.14)
      b.rod(metal, [u + dx, -0.2, start], [u + dx, -2, v], 0.39)
    }
    b.quad(
      'flat',
      0xaaa89e,
      [u - 2.5, -0.09, start],
      [u + 2.5, -0.09, start],
      [u + 2.5, -1.96, v],
      [u - 2.5, -1.96, v],
    )
  }
  for (const n of [133, 183, 233]) {
    for (let i = 0; i < 6; i++) {
      b.post(metal, n - 2, -2, -43 - 7 * i, 5, 0.21)
      b.post(metal, n + 2, -2, -43 - 7 * i, 5, 0.21)
    }
    b.box(cream, n, 3, -61, 5, 0.6, 44)
  }
}

export function ferryBuilding(scene: T.Scene, terrain: Elevation, finish: Finish, lots: Building[]) {
  const group = new T.Group()
  group.name = 'Ferry Building'
  group.rotation.y = yaw
  group.position.set(1430, 3.4, -165)
  const b = new Batch(terrain, { ...finish })
  terminalHall(b, lots)
  market(b)
  b.build(group)
  scene.add(group)
}
