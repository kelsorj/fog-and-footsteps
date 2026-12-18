import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Batch, Wall, white, type V } from './geometry'
import type { Walker } from './physics'
import { shadow } from './streets'
import { sign } from './materials'

const black = 0x1b1b1c,
  chrome = 0xc2c6c5,
  glass = 0x466274
const axis = new T.Vector3(0, 0, 1)
function chassis(b: Batch, x: number, z: number) {
  const y = b.at(x, z) + 0.026,
    slope = (b.at(x + 1.75, z) - b.at(x - 1.75, z)) / 3.5
  const rot = new T.Quaternion().setFromAxisAngle(axis, Math.atan(slope))
  const at = (u: number, v: number, d: number): V => [x + u - v * slope, y + v + slope * u, z + d]
  const part = (c: number, u: number, v: number, t: number, w: number, h: number, d: number, k = 'paint') =>
    b.solid('box', c, ...at(u, v, t), w, h, d, 0, k, rot)
  const wheel = (u: number, t: number, diam = 0.67) => {
    const s = Math.sign(t)
    b.rod(black, at(u, diam / 2 - 0.03, t - s * 0.22), at(u, diam / 2 - 0.03, t), diam)
    b.rod(chrome, at(u, diam / 2 - 0.03, t), at(u, diam / 2 - 0.03, t + s * 0.016), diam * 0.68, 'metal')
    b.rod(0x4a4946, at(u, diam / 2 - 0.03, t + s * 0.016), at(u, diam / 2 - 0.03, t + s * 0.02), diam * 0.45)
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566
      b.rod(
        chrome,
        at(u, diam / 2 - 0.03, t + s * 0.03),
        at(u + 0.15 * Math.cos(a), diam / 2 - 0.03 + 0.15 * Math.sin(a), t + s * 0.03),
        0.035,
        'metal',
        'box',
      )
    }
  }
  return { part, wheel, at }
}
export function cableCar(b: Batch, destination: string) {
  const x = 0,
    z = 0
  const { part, wheel, at } = chassis(b, x, z)
  const red = 0x91271d,
    mahogany = 0x63311d,
    cream = 0xffdead,
    trim = 0xebb250,
    roof = 0x30322d
  for (let i = -3; i < 4; i++) shadow(b, x + i * 1.32, z, 3.15, 3.6, 0.057)
  part(black, 0, 0.41, 0, 8.8, 0.47, 1.87)
  part(mahogany, 0, 0.69, 0, 9.25, 0.21, 2.25)
  part(red, 0, 1.28, 0, 3.86, 1.08, 2.2)
  part(roof, 0, 3.12, 0, 9.81, 0.17, 2.64)
  part(cream, 0, 2.959, 0, 9.36, 0.16, 2.33)
  part(mahogany, 0, 3.29, 0, 7.76, 0.22, 1.78)
  part(roof, 0, 3.45, 0, 8.25, 0.15, 2.06)
  part(cream, 0, 3.55, 0, 7.9, 0.08, 1.67)
  for (const s of [-1, 1]) {
    part(0xbca97c, 0, 3.17, s * 1.3, 9.8, 0.044, 0.07, 'metal')
    part(red, 0, 0.544, s * 1.09, 9.24, 0.11, 0.16)
    for (let j = 0; j < 4; j++) {
      part(mahogany, 0, 1.04 + 0.14 * j, s * 1.106, 3.8, 0.014, 0.017)
      part(trim, 0, 0.46, s * (1.14 + 0.066 * j), 9.23, 0.014, 0.019, 'metal')
    }
    for (let j = -3; j <= 3; j++) part(black, j * 1.14, 0.485, s * 1.06, 0.091, 0.29, 0.15)
    b.solid('ball', trim, ...at(s * 4.32, 3.28, 0), 0.23, 0.24, 0.23, 0, 'metal')
    b.rod(trim, at(s * 4.32, 3.23, 0), at(s * 4.32, 3.26, 0), 0.313, 'metal')
    part(cream, 0, 1.68, s * 1.123, 3.97, 0.18, 0.1)
    part(trim, 0, 0.911, s * 1.123, 3.97, 0.07, 0.11)
    part(trim, 0, 3.06, s * 1.31, 9.72, 0.064, 0.04)
    part(black, 0, 0.38, s * 1.21, 9.22, 0.12, 0.37)
    part(0xdfb979, 0, 0.45, s * 1.23, 9.22, 0.07, 0.34)
    for (let i = -4; i <= 4; i++) part(0xe4cf90, i * 0.76, 3.29, 0.894 * s, 0.54, 0.165, 0.031)
    for (let i = -2; i <= 2; i++) {
      part(glass, i * 0.75, 2.35, s * 1.071, 0.68, 1.09, 0.069, 'metal')
      part(cream, i * 0.75 - 0.362, 2.34, s * 1.09, 0.064, 1.16, 0.09)
      part(cream, i * 0.75, 2.65, s * 1.117, 0.68, 0.063, 0.05)
    }
    for (const t of [-1, 1]) {
      for (const u of [1.94, 2.79, 3.61, 4.45]) {
        part(mahogany, t * u, 1.83, s * 1.076, 0.087, 2.17, 0.09)
        b.rod(trim, at(t * u, 1.01, s * 1.152), at(t * u, 2.56, s * 1.152), 0.042, 'metal')
        for (const y of [1.01, 2.56]) part(trim, t * u, y, s * 1.12, 0.075, 0.045, 0.126, 'metal')
      }
      part(0x934825, t * 3.03, 1.16, s * 0.42, 2.07, 0.111, 0.56)
      part(mahogany, t * 3.03, 1.45, s * 0.11, 2.07, 0.64, 0.12)
      for (let k = 0; k < 3; k++) part(cream, s * 4.46, 1.27 + k * 0.21, t * 0.915, 0.076, 0.048, 0.36)
      wheel(s * 2.68, t * 0.73, 0.74)
      wheel(s * 3.37, t * 0.73, 0.74)
      part(black, s * 4.85, 0.27, t * 0.49, 0.38, 0.1, 0.12)
      part(trim, s * 4.626, 1.218, t * 0.756, 0.016, 0.816, 0.02)
      b.rod(black, at(s * 4.62, 1.3, t * 0.57), at(s * 4.68, 1.3, t * 0.57), 0.16)
      b.rod(0xffc985, at(s * 4.676, 1.3, t * 0.57), at(s * 4.69, 1.3, t * 0.57), 0.105, 'unlit')
      part(cream, s * 4.46, 2.35, t * 0.8, 0.23, 1.27, 0.113)
      part(trim, s * 4.65, 0.7, t * 0.47, 0.12, 0.08, 0.086, 'metal')
    }
    part(red, s * 4.55, 1.19, 0, 0.13, 0.91, 1.66)
    part(cream, s * 4.57, 1.71, 0, 0.16, 0.16, 1.8)
    part(cream, s * 4.57, 0.8, 0, 0.16, 0.11, 1.73)
    part(mahogany, s * 4.5, 2.28, 0, 0.1, 1.16, 1.5)
    for (const t of [-1, 0, 1]) {
      part(glass, s * 4.566, 2.31, t * 0.475, 0.043, 0.91, 0.4, 'metal')
      part(mahogany, s * 4.597, 2.56, t * 0.475, 0.034, 0.037, 0.405)
    }
    part(trim, s * 4.636, 1.609, 0, 0.02, 0.025, 1.5)
    part(black, s * 5.061, 0.337, 0, 0.048, 0.11, 1.859)
    part(black, s * 4.882, 0.297, 0, 0.05, 0.076, 1.84)
    for (let i = -4; i <= 4; i++) part(black, s * 4.78, 0.35, i * 0.21, 0.58, 0.05, 0.096)
    const lamp = at(s * 4.76, 1.36, 0)
    b.rod(black, at(s * 4.43, 1.36, 0), lamp, 0.39)
    b.rod(trim, lamp, at(s * 4.81, 1.36, 0), 0.34, 'metal')
    b.rod(0xffedbe, at(s * 4.81, 1.36, 0), at(s * 4.825, 1.36, 0), 0.27, 'unlit')
    const [ex, ey, ez] = at(s * 4.72, 2.94, 0)
    new Wall(b, ex, ez + s * 0.986, ex, ez - s * 0.986).face(
      'label',
      white,
      0,
      ey - 0.204,
      1.972,
      0.405,
      0,
      sign(destination, '#291b16', '#ffe8b4', 'bold 83px Georgia'),
    )
    const [nx, ny, nz] = at(s * 4.68, 0.94, 0)
    new Wall(b, nx, nz + s * 0.32, nx, nz - s * 0.32).face(
      'label',
      white,
      0,
      ny,
      0.64,
      0.28,
      0,
      sign('52', '#8e2014', '#ffe3a1', 'bold 105px Georgia'),
    )
    const side = (u: number, v: number) => at(s * u, v, s * 1.14)
    b.quad(
      'label',
      white,
      side(-1.61, 1.12),
      side(1.61, 1.12),
      side(1.61, 1.54),
      side(-1.61, 1.54),
      sign('SAN FRANCISCO', '#79231b', '#ffe3a1', 'bold 80px Georgia'),
    )
  }
}

const models = ['miata', 'model3', 'cybertruck', 'civic', 'italia'] as const
type Model = (typeof models)[number]
type Car = { near: T.Group; far: T.Group; size: T.Vector3 }

export async function fleet() {
  const loader = new GLTFLoader()
  const trim = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.32,
    roughness: 0.38,
    side: T.DoubleSide,
  })
  const windows = new T.MeshStandardMaterial({
    color: 0x233846,
    metalness: 0.33,
    roughness: 0.11,
    envMapIntensity: 1.3,
    side: T.DoubleSide,
  })
  const cars = new Map<Model, Car>()
  await Promise.all(
    models.map(async (model) => {
      const { scene } = await loader.loadAsync('./cars/' + model + '.glb')
      const near = new T.Group(),
        far = new T.Group()
      for (const group of [near, far]) {
        for (const part of ['paint', 'glass', 'trim']) {
          const key = (group === near ? 'near_' : 'far_') + part
          const mesh = scene.getObjectByName(key)
          if (!(mesh instanceof T.Mesh)) throw new Error(`Missing ${model} part ${key}`)
          if (part === 'glass') mesh.material = windows
          if (part === 'trim') mesh.material = trim
          mesh.castShadow = mesh.receiveShadow = true
          group.add(mesh)
        }
      }
      cars.set(model, { near, far, size: new T.Box3().setFromObject(near).getSize(new T.Vector3()) })
    }),
  )
  return cars
}

// Curb, position along California Street, model and paint. Positive Z faces downhill.
const parking: [number, number, Model, number][] = [
  [1, 15.5, 'italia', 0xde1511],
  [1, 22.8, 'model3', 0xe3e8ec],
  [1, 34, 'civic', 0x2a4c59],
  [1, 47, 'cybertruck', 0xb9bdc0],
  [1, 58, 'civic', 0x692423],
  [-1, 17.2, 'miata', 0x1971af],
  [-1, 25, 'model3', 0x252d35],
  [-1, 46, 'civic', 0xe1dfce],
  [-1, -17, 'model3', 0xe5e4df],
  [-1, -28, 'civic', 0x2d4247],
  [1, -23, 'miata', 0x9e1517],
  [1, -45, 'model3', 0x263f71],
  [-1, -52, 'civic', 0x975348],
  [1, -66, 'civic', 0x494848],
  [-1, -81, 'cybertruck', 0xa6a9ae],
  [-1, -90, 'model3', 0xf5f5f5],
  [1, -102, 'civic', 0x234455],
  [-1, -114, 'model3', 0x312e35],
  [1, -124, 'miata', 0x2b5548],
  [1, -170, 'model3', 0x687079],
  [-1, -181, 'civic', 0xd0cac2],
  [1, -193, 'civic', 0x2c3346],
  [-1, -204, 'miata', 0xd2d4dd],
  [1, -215, 'model3', 0x801d22],
  [-1, -234, 'civic', 0x315369],
  [1, -253, 'cybertruck', 0xacb0b1],
  [-1, -268, 'model3', 0xedebe7],
  [1, -274, 'civic', 0x8e867d],
  [1, -330, 'miata', 0xe4c254],
  [-1, -345, 'model3', 0x3b4052],
  [1, -351, 'civic', 0x474747],
]

export function vehicles(b: Batch, world: Walker, scene: T.Scene, cars: Map<Model, Car>) {
  for (const [side, x, model, color] of parking) {
    const { near, far, size } = cars.get(model)!
    const z = side * (x > 0 && side < 0 ? 6.87 : 7.84)
    const car = new T.LOD()
    car.name = model
    const steel = model === 'cybertruck'
    const paint = new T.MeshPhysicalMaterial({
      color,
      roughness: steel ? 0.38 : 0.24,
      metalness: steel ? 0.76 : 0.32,
      clearcoat: steel ? 0 : 0.85,
      clearcoatRoughness: 0.14,
      side: T.DoubleSide,
    })
    for (const level of [near, far]) {
      const copy = level.clone()
      const body = copy.children[0] as T.Mesh
      body.material = paint
      car.addLevel(copy, level === near ? 0 : 34, 0.12)
    }
    // Follow the grade between the axles. Rest the tires on the street mesh.
    const half = size.x * 0.31,
      front = b.at(x + half, z),
      back = b.at(x - half, z)
    car.position.set(x, (front + back) / 2 - 0.008, z)
    car.quaternion.setFromAxisAngle(axis, Math.atan2(front - back, 2 * half))
    if (side < 0) car.rotateY(Math.PI)
    const center = new T.Vector3(0, size.y / 2, 0).applyQuaternion(car.quaternion).add(car.position)
    world.box(center.x, center.y, center.z, size.x * 0.98, size.y, size.z * 0.9, car.quaternion)
    shadow(b, x, z, size.x * 1.42, size.z * 1.68)
    for (const axle of [-half, half])
      for (const wheel of [-0.37, 0.37]) shadow(b, x + axle, z + size.z * wheel, 0.95, 0.57, 0.046)
    scene.add(car)
  }
}
