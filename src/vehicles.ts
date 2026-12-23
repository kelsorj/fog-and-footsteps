import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Batch } from './geometry'
import type { Walker } from './physics'
import { shadow } from './streets'

const axis = new T.Vector3(0, 0, 1)
const models = ['miata', 'model3', 'cybertruck', 'civic', 'italia'] as const
export type Model = (typeof models)[number]
export type Car = { near: T.Group; far: T.Group; size: T.Vector3 }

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
  // Keep the signed lobby approach at x = -170 clear beside the California steps.
  [-1, -181, 'civic', 0xd0cac2],
  // The two drives flank the Crocker planter. Park only in front of the planter.
  [1, -203.4, 'civic', 0x2c3346],
  [-1, -204, 'miata', 0xd2d4dd],
  [-1, -234, 'civic', 0x315369],
  [1, -253, 'cybertruck', 0xacb0b1],
  [-1, -268, 'model3', 0xedebe7],
  [1, -274, 'civic', 0x8e867d],
  // Clear the Masonic garage and keep both cars on the road side of the curb.
  [1, -340, 'miata', 0xe4c254],
  [-1, -345, 'model3', 0x3b4052],
  [1, -351, 'civic', 0x474747],
]

export function vehicles(b: Batch, world: Walker, scene: T.Scene, cars: Map<Model, Car>) {
  for (const [side, x, model, color] of parking) {
    const { near, far, size } = cars.get(model)!
    // The south curb narrows by the Huntington and Masonic entrances.
    const inset = side > 0 && x <= -253
    const z = side * (inset ? 7.07 : x > 0 && side < 0 ? 6.87 : 7.84)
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
