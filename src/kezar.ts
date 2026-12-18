import * as T from 'three'
import { Batch, type Elevation, type Finish, type V, random } from './geometry'
import { kezar, stadiumPoint, trackSurface, front, rows, rise, tread } from './kezarSite'
import type { Walker } from './physics'
import { Boards } from './stationAccess'

const stucco = 0xecd8af,
  coping = 0xbc7753,
  steel = 0x586263,
  stone = 0xc4bca9,
  ivory = 0xf9f6e6
const sides = [-1, 1]
function track(root: T.Group) {
  const canvas = document.createElement('canvas')
  canvas.width = 3072
  canvas.height = 1600
  const g = canvas.getContext('2d')!
  g.translate(1536, 800)
  g.scale(16, 16)
  trackSurface(g, true)
  const rng = random(85)
  g.globalCompositeOperation = 'source-atop'
  for (let i = 0; i < 48000; i++) {
    g.fillStyle = i % 2 ? '#ffe6a80e' : '#11161212'
    g.fillRect(rng() * 180 - 90, rng() * 96 - 48, 0.16 + rng() * 0.52, 0.1)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const mesh = new T.Mesh(
    new T.PlaneGeometry(192, 100),
    new T.MeshLambertMaterial({
      map,
      alphaTest: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    }),
  )
  mesh.name = 'Kezar nine-lane track and pitch'
  mesh.receiveShadow = true
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = 0.034
  root.add(mesh)
}

function obstacle(player: Walker, u: number, y: number, v: number, w: number, h: number, d: number) {
  player.box(...stadiumPoint(u, y, v), w, h, d, -kezar.yaw)
}

function stand(b: Batch, player: Walker, side: number) {
  const top = rows * rise,
    end = front + rows * tread
  // Aisles have half-steps so the walking controller can climb each riser.
  for (let i = 0; i < rows; i++) {
    const y = (i + 1) * rise,
      v = front + (i + 0.5) * tread
    b.box(stone, 0, y / 2, side * v, 140, y, tread)
    obstacle(player, 0, y / 2, side * (v + tread / 4), 140, y, tread / 2)
    obstacle(player, 0, (y - rise / 2) / 2, side * (v - tread / 4), 140, y - rise / 2, tread / 2)
    for (let j = -5; j < 5; j++) {
      const u = 14 * j + 7
      const seats = Math.abs(u) < (side > 0 ? 56 : 42)
      b.box(0x474445, u, y + 0.145, side * (v + 0.12), 12.25, 0.28, 0.21)
      b.box(seats ? 0x9c3027 : 0x986845, u, y + 0.32, side * (v + 0.075), 12.34, 0.1, 0.41)
      if (seats)
        for (let seat = 0; seat < 23; seat++)
          b.box(
            (seat + i) % 5 ? 0xb33428 : 0x9d3026,
            u + (seat - 11) * 0.535,
            y + 0.54,
            side * (v + 0.28),
            0.5,
            0.43,
            0.1,
          )
    }
  }
  // A stair nosing and rail down each aisle. Leave the centre aisle open.
  for (let u = -70; u <= 70; u += 14) {
    const x = u === 0 ? 0.76 : u
    b.rod(steel, [x, 0.96, side * front], [x, top + 0.96, side * end], 0.062)
    for (let i = 0; i < rows; i++) {
      const y = (i + 0.5) * rise,
        v = side * (front + (i + 0.25) * tread)
      b.box(0xd6cfbd, u, y - 0.07, v, 1.65, 0.14, tread / 2)
      if (i % 3 === 0) b.post(steel, x, y, v, 0.9, 0.056)
    }
  }
  b.box(0xaea799, 0, top / 2, side * (end + 1), 140, top, 2)
  obstacle(player, 0, top / 2, side * (end + 1), 140, top, 2)
  b.box(steel, 0, top + 1.08, side * (end + 1.96), 140, 0.078, 0.08)
  for (let u = -70; u <= 70; u += 2) b.post(steel, u, top, side * (end + 1.96), 1.08, 0.066)
  // Low rooms recessed into the rim at the midfield survey footprints.
  const h = side > 0 ? 10.58 : 9.08,
    v = side * (side > 0 ? 72.2 : 73.5)
  b.box(stucco, -1.3, h - 2.62, v, 28.2, 5.24, 6.62)
  obstacle(player, -1.3, h - 2.62, v, 28.2, 5.24, 6.62)
  b.box(0x827563, -1.3, h, v, 29.4, 0.3, 7.56)
  b.box(coping, -1.3, h - 0.22, v, 29.2, 0.2, 7.28)
  for (let i = -6; i <= 6; i++) {
    b.box(0x344750, -1.3 + i * 2, h - 1.36, v - side * 3.35, 1.84, 1.44, 0.11)
    b.box(0xeadbbf, -1.3 + i * 2, h - 2.14, v - side * 3.4, 1.95, 0.12, 0.24)
  }
  for (const u of [-28.4, 25.65]) {
    const v = side * (side < 0 ? 69.9 : 68.6),
      y = (u < 0 ? 29.6 : 26.95) - (side < 0 ? 0.64 : 0)
    b.post(steel, u, 3, v, y - 3, 0.54)
    b.post(0x94938a, u, 5, v, 2.8, 0.86)
    obstacle(player, u, 6, v, 0.74, 5, 0.74)
    b.box(steel, u, y - 0.94, v, 6, 2, 0.31)
    for (let row = 0; row < 3; row++)
      for (let col = -4; col <= 4; col++) {
        b.box(0xb6b6ad, u + col * 0.65, y - 0.32 - 0.64 * row, v - side * 0.32, 0.56, 0.52, 0.45)
        b.box(0xfff7d7, u + col * 0.65, y - 0.32 - 0.64 * row, v - side * 0.56, 0.44, 0.4, 0.04, 0, 'unlit')
      }
    for (const j of sides) b.rod(steel, [u, y - 4.43, v], [u + j * 2.67, y - 1.63, v], 0.115)
  }
}

function goal(b: Batch, player: Walker, side: number) {
  const x = side * 50.3,
    back = x + side * 2.2
  b.rod(ivory, [x, 2.49, -3.66], [x, 2.49, 3.66], 0.122)
  for (const j of sides) {
    const z = 3.66 * j
    b.post(ivory, x, 0.04, z, 2.46, 0.12)
    obstacle(player, x, 1.25, z, 0.14, 2.5, 0.14)
    b.rod(ivory, [x, 2.48, z], [back, 0.06, z], 0.054)
    b.rod(ivory, [x, 0.06, z], [back, 0.06, z], 0.062)
    b.post(ivory, x, 0.04, j * 32.9, 1.58, 0.034)
    b.quad(
      'flat',
      0xffc322,
      [x, 1.6, j * 32.9],
      [x + 0.52, 1.44, j * 32.94],
      [x, 1.2, j * 32.9],
      [x, 1.2, j * 32.9],
    )
  }
  for (let i = 0; i <= 30; i++) {
    const z = -3.66 + (7.32 * i) / 30
    b.rod(0xd4d8c7, [x, 2.47, z], [back, 0.06, z], 0.014, 'matte', 'box')
  }
  for (let i = 1; i <= 12; i++) {
    const u = x + (side * 2.2 * i) / 12,
      y = 2.47 - (2.41 * i) / 12
    b.rod(0xd4d8c7, [u, y, -3.66], [u, y, 3.66], 0.014, 'matte', 'box')
  }
}

// Local x across the arch becomes the transverse axis. Extrude a real
// semicircular opening so the field is visible and reachable through it.
function westArch(root: T.Group, b: Batch, player: Walker) {
  const u = -126.1,
    base = 4.37
  const shape = new T.Shape()
  shape.moveTo(-8, 0)
  shape.lineTo(-8, 12.9)
  shape.lineTo(8, 12.9)
  shape.lineTo(8, 0)
  shape.lineTo(4.7, 0)
  shape.absarc(0, 4.9, 4.7, 0, Math.PI, false)
  shape.lineTo(-4.7, 0)
  shape.closePath()
  const arch = new T.Mesh(
    new T.ExtrudeGeometry(shape, { depth: 3.5, bevelEnabled: false, curveSegments: 24 }),
    new T.MeshLambertMaterial({ color: stucco }),
  )
  arch.name = 'Kezar west arch'
  arch.rotation.y = Math.PI / 2
  arch.position.set(u - 1.75, base, 0)
  arch.castShadow = arch.receiveShadow = true
  root.add(arch)
  const text = document.createElement('canvas')
  text.width = 1024
  text.height = 128
  const g = text.getContext('2d')!
  g.fillStyle = '#693a27'
  g.font = 'bold 97px Georgia'
  g.textAlign = 'center'
  g.fillText('KEZAR STADIUM', 512, 97, 980)
  const map = new T.CanvasTexture(text)
  map.colorSpace = T.SRGBColorSpace
  const lettering = new T.MeshLambertMaterial({ map, alphaTest: 0.45 })
  for (const j of sides) {
    const sign = new T.Mesh(new T.PlaneGeometry(13, 1.625), lettering)
    sign.rotation.y = (j * Math.PI) / 2
    sign.position.set(u + j * 1.78, base + 11.26, 0)
    root.add(sign)
    obstacle(player, u, base + 6, j * 6.35, 3.66, 12, 3.3)
    b.box(coping, u, base + 0.24, j * 6.35, 4.05, 0.57, 3.55)
    b.box(coping, u, base + 4.9, j * 6.35, 3.95, 0.23, 3.53)
    for (const edge of sides) b.box(0xe8c698, u + edge * 1.8, base + 6, j * 7.3, 0.38, 12, 1.06)
    const at = (a: number): V => [u + 1.79 * j, base + 4.9 + 4.85 * Math.sin(a), 4.85 * Math.cos(a)]
    for (let k = 0; k < 32; k++)
      b.rod(coping, at((Math.PI * k) / 32), at((Math.PI * (k + 1)) / 32), 0.33, 'matte', 'box')
  }
  b.box(coping, u, base + 12.82, 0, 4.21, 0.38, 16.8)
  b.box(stucco, u, base + 13.23, 0, 3.98, 0.44, 16.36)
  b.box(coping, u, base + 13.54, 0, 4.21, 0.18, 16.72)
}

export function buildKezar(scene: T.Scene, t: Elevation, finish: Finish, player: Walker) {
  const root = new T.Group()
  root.name = 'Kezar Stadium'
  root.rotation.y = -kezar.yaw
  root.position.set(kezar.x, kezar.floor, kezar.z)
  const boards = new Boards(1)
  const b = new Batch(t, { ...finish, wayfinding: boards.material })
  track(root)
  westArch(root, b, player)
  for (const side of sides) {
    stand(b, player, side)
    goal(b, player, side)
    b.post(steel, 101, 1, side * 4, 6, 0.24)
    obstacle(player, 101, 4, side * 4, 0.27, 6, 0.27)
  }
  b.box(0x27302e, 101, 7, 0, 0.65, 4.4, 13.5)
  boards.sign(b, 100.65, 7, 0, 13, Math.PI, 'KEZAR STADIUM', '#18282c', 'HOME    0      00:00      0    GUEST')
  b.build(root)
  scene.add(root)
}
