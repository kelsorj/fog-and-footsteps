import { franklinArms, bayJunctions, bayPoles, westBayArms, jonesArms } from "./bayHyde"
import { thirdKingSignal } from './kingThird'
import type { SignalHead } from './streets'
import { StreetActivity } from './streetActivity'
import * as T from 'three'
import {
  signalPhase,
  deckCars,
  demand,
  peakMix,
  CarFlow,
  noise,
  type Auto,
  type Obstacle,
  type StreetRow,
} from './carFlow'
import type { Conditions } from './conditions'
import type { Traffic } from './traffic'
import type { Car, Model } from './vehicles'
import type { Walker } from './physics'
import type { CityWorld } from './world'

const colors = [
  0xf0eee9, 0xe9edf1, 0xf5f5f0, 0xd2d5d6, 0x919ca6, 0x707882, 0x474952, 0x252934, 0x141721, 0x292c31,
  0x5c666d, 0x283d5b, 0x305b83, 0x8a2028, 0xc5382b, 0x395951, 0xb0a395,
].map((c) => new T.Color(c))
const lenses = {
  red: { color: new T.Color(0xff3922), offset: 0.44 },
  amber: { color: new T.Color(0xffbc24), offset: 0 },
  green: { color: new T.Color(0x44ffab), offset: -0.44 },
}
const steel = new T.Color(0xbfc5c7)
const up = new T.Vector3(0, 1, 0),
  axle = new T.Vector3(0, 0, 1),
  nose = new T.Vector3(1, 0, 0)
const unit = new T.Vector3(1, 1, 1)
const whiteBeam = new T.Color(0xf9f0d6),
  brakeBeam = new T.Color(0xeb2114)
const front = new T.Color(0xffefcd).multiplyScalar(3),
  tail = new T.Color(0xdd2518),
  stop = new T.Color(0xff2714).multiplyScalar(3)

function model(id: number): Model {
  const p = noise(id + 616)
  return p < 0.52 ? 'civic' : p < 0.93 ? 'model3' : p < 0.982 ? 'miata' : p < 0.995 ? 'cybertruck' : 'italia'
}

// A few dozen triangles at distance. Body and glass are separate so dark
// cars keep reflective windows. The origin and forward axis match the GLBs.
function shell(top: boolean) {
  const rings = top
    ? [
        [0.82, 0.95, 1],
        [1.37, 0.72, 0.54],
      ]
    : [
        [0.13, 0.81, 0.95],
        [0.42, 0.91, 1],
        [0.83, 0.88, 0.97],
      ]
  const vertices: number[] = [],
    indices: number[] = []
  for (const [y, w, s] of rings) {
    const b = vertices.length / 3
    for (const [u, v] of [
      [-2.21, -0.78],
      [-2, -1],
      [1.96, -1],
      [2.21, -0.75],
      [2.21, 0.75],
      [1.96, 1],
      [-2, 1],
      [-2.21, 0.78],
    ])
      vertices.push(u * s - (top ? 0.14 : 0), y, w * v)
    if (b)
      for (let i = 0; i < 8; i++) {
        const a = b + i,
          c = b + ((i + 1) % 8)
        indices.push(a - 8, a, c, c, c - 8, a - 8)
      }
  }
  const b = vertices.length / 3 - 8
  for (let i = 1; i < 7; i++) indices.push(b, b + i + 1, b + i)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function batch(parent: T.Group, geometry: T.BufferGeometry, material: T.Material, max: number) {
  const mesh = new T.InstancedMesh(geometry, material, max)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.count = 0
  parent.add(mesh)
  return mesh
}
function add(mesh: T.InstancedMesh, matrix: T.Matrix4, color?: T.Color) {
  if (mesh.count >= mesh.instanceMatrix.count) return
  if (color) mesh.setColorAt(mesh.count, color)
  mesh.setMatrixAt(mesh.count++, matrix)
}

export class MotorTraffic {
  private layer = new T.Group()
  private flow?: CarFlow
  private streetActivity: StreetActivity
  private decks: ReturnType<typeof deckCars>
  private models = new Map<Model, T.InstancedMesh[]>()
  private closeups = new Map<Model, T.InstancedMesh[]>()
  private bodies = batch(this.layer, shell(false), new T.MeshLambertMaterial({ side: T.DoubleSide }), 2800)
  private windows = batch(
    this.layer,
    shell(true),
    new T.MeshLambertMaterial({ color: 0x223748, side: T.DoubleSide }),
    2800,
  )
  private lights = batch(this.layer, new T.BoxGeometry(0.09, 0.14, 0.33), new T.MeshBasicMaterial(), 1800)
  private signals: T.InstancedMesh
  private shadows: T.InstancedMesh
  private beam: T.InstancedMesh
  private matrix = new T.Matrix4()
  private local = new T.Matrix4()
  private rotation = new T.Quaternion()
  private tilt = new T.Quaternion()
  private position = new T.Vector3()
  private sphere = new T.Sphere(new T.Vector3(), 3)
  private frustum = new T.Frustum()
  private colliders = new Map<number, ReturnType<Walker['box']>>()
  private lastMode = -1
  counts = { parked: 0, moving: 0 }
  constructor(
    scene: T.Scene,
    private world: CityWorld,
    private walker: Walker,
    private fleet: Map<Model, Car>,
    shadow: T.Material,
    private heads: SignalHead[],
  ) {
    this.signals = batch(
      this.layer,
      new T.CylinderGeometry(0.148, 0.148, 0.02, 12).rotateZ(Math.PI / 2),
      new T.MeshBasicMaterial(),
      heads.length + 1 + 2 * bayPoles.length + jonesArms.length + westBayArms.length,
    )
    this.streetActivity = new StreetActivity(scene)
    this.decks = deckCars(world.decks)
    this.layer.name = 'Street cars and parking'
    const paint = new T.MeshStandardMaterial({
      roughness: 0.24,
      metalness: 0.41,
      envMapIntensity: 1.18,
      side: T.DoubleSide,
    })
    for (const [name, car] of fleet) {
      const level = (group: T.Group, max: number) =>
        group.children.map((part, i) => {
          const source = part as T.Mesh<T.BufferGeometry, T.Material>
          const mesh = batch(this.layer, source.geometry, i ? source.material : paint, max)
          mesh.receiveShadow = true
          return mesh
        })
      this.models.set(name, level(car.far, 96))
      this.closeups.set(name, level(car.near, 16))
    }
    const plane = new T.PlaneGeometry().rotateX(-Math.PI / 2)
    this.shadows = batch(this.layer, plane, shadow, 1700)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')!
    for (const y of [22, 42]) {
      ctx.save()
      ctx.translate(24, y)
      ctx.scale(1.24, 0.66)
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 32)
      gradient.addColorStop(0, 'rgba(255,249,234,.43)')
      gradient.addColorStop(0.48, 'rgba(246,238,221,.16)')
      gradient.addColorStop(1, 'rgba(255,218,164,0)')
      ctx.fillStyle = gradient
      ctx.fillRect(-32, -32, 64, 64)
      ctx.restore()
    }
    // Two overlapping headlight lobes and tinted brake spill share one batch.
    this.beam = batch(
      this.layer,
      plane,
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(canvas),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
      380,
    )
    scene.add(this.layer)
    void this.load()
  }

  private async load() {
    try {
      const response = await fetch('./world/car-roads.json')
      if (!response.ok) throw new Error('Road data ' + response.status)
      this.flow = new CarFlow((await response.json()) as StreetRow[])
    } catch (error) {
      console.warn('Retrying street traffic in a minute', error)
      window.setTimeout(() => void this.load(), 60000)
    }
  }

  private draw(car: Auto, camera: T.Camera, lights: boolean, nearby: Set<number>) {
    const { x, z, dx, dz, id } = car
    const d2 = (camera.position.x - x) ** 2 + (camera.position.z - z) ** 2
    const close =
      car.parked && (this.walker.position.x - x) ** 2 + (this.walker.position.z - z) ** 2 < 24 ** 2
    if (!close && d2 > 370 ** 2) return
    const terrain = this.world.terrain
    const y = car.height ?? terrain.at(x, z)
    this.sphere.center.set(x, y + 0.8, z)
    const visible = this.frustum.intersectsSphere(this.sphere)
    if (!visible && !close) return
    const name = model(id),
      size = this.fleet.get(name)!.size
    const distance = d2 + (camera.position.y - y) ** 2
    const detailed = distance < 62 ** 2
    const half = 1.4
    const f = car.height ?? terrain.at(x + dx * half, z + dz * half),
      b = car.height ?? terrain.at(x - dx * half, z - dz * half)
    const slope = car.slope ?? (f - b) / (2 * half)
    const roll =
      car.height === undefined && distance < 130 ** 2
        ? (terrain.at(x + dz, z - dx) - terrain.at(x - dz, z + dx)) / 2
        : 0
    this.position.set(x, (f + b) * 0.5 + 0.016, z)
    this.rotation
      .setFromAxisAngle(up, Math.atan2(-dz, dx))
      .multiply(this.tilt.setFromAxisAngle(axle, Math.atan(slope)))
      .multiply(this.tilt.setFromAxisAngle(nose, Math.atan(roll)))
    if (close) {
      nearby.add(id)
      if (!this.colliders.has(id)) {
        const w = this.walker.position
        if ((w.x - x) ** 2 + (w.z - z) ** 2 < 2.9 ** 2) {
          // Never materialize a new parked collider around the walker.
          if (Math.abs((w.x - x) * dz - (w.z - z) * dx) < 1.35) return
        }
        const center = new T.Vector3(0, size.y * 0.5, 0).applyQuaternion(this.rotation).add(this.position)
        this.colliders.set(
          id,
          this.walker.box(center.x, center.y, center.z, size.x * 0.98, size.y, size.z * 0.89, this.rotation),
        )
      }
    }
    if (!visible) return
    const color = name === 'cybertruck' ? steel : colors[Math.floor(noise(id + 8273) * colors.length)]
    this.matrix.compose(this.position, this.rotation, unit)
    if (detailed) {
      const parts = (distance < 13 ** 2 ? this.closeups : this.models).get(name)!
      for (let i = 0; i < parts.length; i++) add(parts[i], this.matrix, i ? undefined : color)
    } else {
      add(this.bodies, this.matrix, color)
      add(this.windows, this.matrix)
    }
    if (distance < 200 ** 2) {
      this.local
        .makeScale(size.x * 1.36, 1, size.z * 1.59)
        .setPosition(0, 0.045, 0)
        .premultiply(this.matrix)
      add(this.shadows, this.local)
    }
    if (!car.parked && (lights || car.braking)) {
      for (const side of [-1, 1]) {
        const length = detailed ? size.x * 0.48 : 2.21
        if (lights)
          add(
            this.lights,
            this.local.makeTranslation(length, 0.55, side * 0.62).premultiply(this.matrix),
            front,
          )
        add(
          this.lights,
          this.local.makeTranslation(-length, 0.67, side * 0.62).premultiply(this.matrix),
          car.braking ? stop : tail,
        )
      }
      if (lights && car.braking && distance < 58 ** 2) {
        this.local.makeScale(-2.8, 1, -3.5).setPosition(-3.1, 0.065, 0).premultiply(this.matrix)
        add(this.beam, this.local, brakeBeam)
      }
      if (lights && distance < 130 ** 2) {
        this.local.makeScale(8, 1, 4.3).setPosition(5.4, 0.08, 0).premultiply(this.matrix)
        add(this.beam, this.local, whiteBeam)
      }
    }
    if (car.parked) this.counts.parked++
    else this.counts.moving++
  }

  tick(
    dt: number,
    x: number,
    z: number,
    camera: T.Camera,
    traffic: Traffic,
    conditions: Conditions,
    visible: boolean,
    walking: boolean,
  ) {
    this.layer.visible = visible
    if (!this.flow) return
    const live = !traffic.map.simulation
    const city = traffic.map.city.data
    this.streetActivity.tick(city, this.flow, x, z, this.world, live, visible, traffic.map.overlays.workZones)
    const { minutes, weekend } = conditions.local
    const volume = demand(minutes, weekend)
    traffic.map.flow.update(
      this.flow,
      volume,
      peakMix(minutes),
      conditions.wet,
      traffic.map.simulation,
      city,
      visible,
    )
    if (!visible) return
    const player = this.walker.position
    const obstacles: Obstacle[] = []
    // The grounded walker stays behind when flying or following transit.
    // Someone standing on a deck should not stop the street below either.
    if (walking && Math.abs(player.y - this.world.terrain.at(player.x, player.z)) < 2.5)
      obstacles.push({ x: player.x, z: player.z, half: 0.35 })
    for (const { mesh, sample } of traffic.street.actors) {
      if (!['bus', 'cable', 'tram'].includes(sample.kind) || mesh.userData.underground || sample.road)
        continue
      const { x, z } = mesh.position
      const half = mesh.userData.length * 0.5
      for (let d = -half + 1; d < half; d += 2)
        obstacles.push({ x: x + d * sample.dx, z: z + d * sample.dz, half: 1.25 })
    }
    const { parked, moving } = this.flow.tick(
      dt,
      x,
      z,
      minutes,
      weekend,
      conditions.wet,
      obstacles,
      this.lastMode !== traffic.map.simulation,
    )
    this.lastMode = traffic.map.simulation
    camera.updateMatrixWorld()
    this.frustum.setFromProjectionMatrix(
      this.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    const batches = this.layer.children as T.InstancedMesh[]
    for (const mesh of batches) mesh.count = 0
    if (Math.abs(x - 1269) < 400 && Math.abs(z - 1744) < 400 && this.world.loaded.get('5_6')?.near) {
      const head = thirdKingSignal((u, v) => this.world.terrain.at(u, v))
      const lens = lenses[this.flow.signal(signalPhase(1264.63, 1764.62), false)]
      this.local.makeRotationY(head.angle).setPosition(head.x, head.y + lens.offset, head.z)
      add(this.signals, this.local, lens.color)
    }
    if (this.world.loaded.get('-2_-7')?.near && Math.hypot(x+441,z+1550)<400) {
      const lens = lenses[this.flow.signal(signalPhase(-441.22,-1549.79), true)]
      for (const {x,z,dx,reach} of jonesArms) {
        const height = this.world.terrain.at(x,z) + 6.15
        add(this.signals, this.local.makeTranslation(x+dx*0.27,height+lens.offset,z+reach),lens.color)
      }
    }
    for (const junction of bayJunctions) {
      if (!this.world.loaded.get(junction.tile)?.near) continue
      if (Math.abs(x-junction.x) > 400 || Math.abs(z-junction.z) > 400) continue
      const phase = signalPhase(junction.x, junction.z)
      const bay = lenses[this.flow.signal(phase, true)]
      const crossStreet = lenses[this.flow.signal(phase, false)]
      if (junction.tile === '-5_-7' || junction.tile === '-6_-5') for (const {x,z,dx,reach} of junction.tile === '-6_-5' ? franklinArms : westBayArms) {
        if (!junction.poles.some(p => p.x === x && p.z === z)) continue
        const height = this.world.terrain.at(x,z) + 6.15
        add(this.signals, this.local.makeTranslation(x+dx*0.27,height+bay.offset,z+reach),bay.color)
      }
      for (const { x, z, dx, dz } of junction.poles) {
        const height = this.world.terrain.at(x, z) + 4
        add(this.signals, this.local.makeTranslation(x + dx*0.47, height + bay.offset, z), bay.color)
        this.local.makeRotationY(Math.PI / 2).setPosition(x, height + crossStreet.offset, z + dz*0.47)
        add(this.signals, this.local, crossStreet.color)
      }
    }
    for (const head of this.heads) {
      if (Math.abs(x - head.x) > 400 || Math.abs(z - head.z) > 400) continue
      const lens = lenses[this.flow.signal(head.phase, true)]
      add(this.signals, this.local.makeTranslation(head.x, head.y + lens.offset, head.z), lens.color)
    }
    this.counts.parked = this.counts.moving = 0
    const nearby = new Set<number>()
    for (const car of parked) this.draw(car, camera, false, nearby)
    for (const car of moving) this.draw(car, camera, conditions.dark || conditions.wet, nearby)
    this.decks(
      dt,
      x,
      z,
      volume,
      conditions.wet,
      (car) => this.draw(car, camera, conditions.dark || conditions.wet, nearby),
      live ? city.roads : undefined,
    )
    for (const [id, body] of this.colliders)
      if (!nearby.has(id)) {
        this.walker.world.removeCollider(body, true)
        this.colliders.delete(id)
      }
    for (const mesh of batches) {
      mesh.visible = mesh.count > 0
      if (!mesh.count) continue
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }
}
