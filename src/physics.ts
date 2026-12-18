import * as R from '@dimforge/rapier3d-compat'
import * as T from 'three'
import { type Elevation, type Point, type V } from './geometry'

export const STEP = 1 / 60
export class Walker {
  world = new R.World({ x: 0, y: -9.81, z: 0 })
  body = this.world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
  capsule = this.world.createCollider(R.ColliderDesc.capsule(0.55, 0.32), this.body)
  controller = this.world.createCharacterController(0.012)
  velocity = new T.Vector3()
  position = new T.Vector3()
  previous = new T.Vector3()
  grounded = false
  constructor(public terrain: Elevation) {
    this.world.timestep = STEP
    this.controller.enableAutostep(0.24, 0.16, false)
    this.controller.enableSnapToGround(0.29)
    this.controller.setMaxSlopeClimbAngle(Math.PI / 4)
    this.controller.setMinSlopeSlideAngle(Math.PI / 4)
  }
  canEnter = (x: number, z: number) => true
  at(x: number, z: number, _height?: number) {
    return this.terrain.at(x, z)
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, yaw: number | T.Quaternion = 0) {
    return this.world.createCollider(
      R.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
        .setTranslation(x, y, z)
        .setRotation(
          typeof yaw === 'number' ? { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) } : yaw,
        ),
    )
  }
  wall(p: Point[], lo: number, hi: number) {
    const coords: number[] = [],
      faces: number[] = []
    for (const [x, z] of p) coords.push(x, lo, z, x, hi, z)
    for (let i = 0; i < p.length; i++) {
      const a = i * 2,
        b = (a + 2) % (2 * p.length)
      faces.push(a, b, b + 1, a, b + 1, a + 1)
    }
    return this.world.createCollider(R.ColliderDesc.trimesh(new Float32Array(coords), new Uint32Array(faces)))
  }
  ground(mesh: T.Mesh) {
    const g = mesh.geometry
    return this.world.createCollider(
      R.ColliderDesc.trimesh(
        new Float32Array(g.getAttribute('position').array),
        new Uint32Array(g.index!.array),
        R.TriMeshFlags.FIX_INTERNAL_EDGES,
      ),
    )
  }
  spawn(x = 1.5, z = 4.7) {
    const y = this.at(x, z) + 1.09
    this.position.set(x, y, z)
    this.previous.copy(this.position)
    this.velocity.set(0, 0, 0)
    this.body.setTranslation(this.position, true)
    this.body.setNextKinematicTranslation(this.position)
    this.world.step()
    this.grounded = false
    for (let j = 0; j < 20; j++) this.tick(0, 0, 0)
  }
  tick(x: number, z: number, speed: number) {
    this.previous.copy(this.position)
    const v = this.velocity
    const response = 1 - Math.exp(-STEP * (speed ? 12 : 19))
    v.x += (x * speed - v.x) * response
    v.z += (z * speed - v.z) * response
    v.y = this.grounded ? -0.12 : Math.max(-32, v.y - 9.81 * STEP)
    this.controller.computeColliderMovement(this.capsule, { x: v.x * STEP, y: v.y * STEP, z: v.z * STEP })
    const delta = this.controller.computedMovement()
    this.grounded = this.controller.computedGrounded()
    if (!this.canEnter(this.position.x + delta.x, this.position.z + delta.z)) {
      delta.x = 0
      delta.z = 0
      delta.y = 0
      this.grounded = true
      v.set(0, 0, 0)
    }
    this.position.add(delta)
    this.body.setNextKinematicTranslation(this.position)
    this.world.step()
    // A bridge deck is a valid landing height, but walking on the road
    // underneath it is not a fall through the ground.
    const p = this.position
    if (p.y < this.at(p.x, p.z, p.y) - 5) this.spawn()
  }
  blocksView(a: V, b: V, ignore?: R.Collider) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a))
    const distance = dir.length()
    const ray = new R.Ray({ x: a[0], y: a[1], z: a[2] }, dir.normalize())
    return !!this.world.castRay(
      ray,
      distance,
      true,
      undefined,
      undefined,
      this.capsule,
      undefined,
      ignore ? (collider) => collider.handle !== ignore.handle : undefined,
    )
  }
}
