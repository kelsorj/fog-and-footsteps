import type { RailNetwork } from '../railNetwork'
import * as T from 'three'
import * as R from '@dimforge/rapier3d-compat'
import { Elevation, type Finish } from '../geometry'
import { template, carSize } from './fleet'
import { Displays, signChanged } from './displays'
import { trolleybus } from './details'
import type { Walker } from '../physics'
import { carAlong, type Sample } from './service'
import { mLineHeight } from '../mLine'
import { tunnel, bore } from './rail'

const flat = new Elevation([0, 0, 2, 2, 1], new Float32Array(4))

// 511 usually identifies the trip, not the equipment assignment. These
// are representative consists and coach lengths for each service.
const articulated = new Set(['5R', '8', '8AX', '8BX', '9R', '14', '14R', '30', '38', '38R', '49'])
function equipment(s: Sample): [string, number, number] {
  switch (s.kind) {
    case 'air':
      return ['Aircraft', 34, 1]
    case 'caltrain':
      return ['Caltrain', carSize.Caltrain, 7]
    case 'bart':
      return ['BART', carSize.BART, 6]
    case 'tram':
      return s.route === 'F' ? ['Streetcar', 14, 1] : ['Metro', carSize.Metro, 2]
    case 'cable':
      return s.route === 'CA' ? ['California', 9.6, 1] : ['Powell', 8.35, 1]
    case 'bus': {
      const long = articulated.has(s.route)
      return [trolleybus(s.route) ? 'Trolleybus' : 'Bus', long ? 9 : 12.2, long ? 2 : 1]
    }
  }
}

// Low-poly twinjet in metres. The aircraft icon and this mesh use the same
// observation and track. Atmospheric fog is disabled for high-altitude objects.
function jet() {
  const group = new T.Group()
  const paint = new T.MeshStandardMaterial({
    color: 0xf8f9fc,
    fog: false,
    roughness: 0.43,
    side: T.DoubleSide,
  })
  const accent = new T.MeshStandardMaterial({ color: 0x21516c, fog: false, side: T.DoubleSide })
  const body = new T.Mesh(new T.CapsuleGeometry(1.86, 30, 6, 12), paint)
  body.rotation.z = Math.PI / 2
  group.add(body)
  const dark = new T.MeshBasicMaterial({ color: 0x142b3a, fog: false })
  const cockpit = new T.Mesh(new T.SphereGeometry(1, 14, 8), dark)
  cockpit.scale.set(1.16, 0.68, 1.59)
  cockpit.position.set(15.46, 0.56, 0)
  group.add(cockpit)
  for (const s of [-1, 1]) {
    for (const [offset, span, chord] of [
      [1, 17, 6],
      [-13, 6.5, 3.3],
    ]) {
      const wing = new T.BufferGeometry()
      wing.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [
            offset + chord * 0.65,
            0,
            0,
            offset - span * 0.29,
            1,
            span * s,
            offset - span * 0.39,
            1,
            span * s,
            offset - chord * 0.69,
            0,
            0,
          ],
          3,
        ),
      )
      wing.setIndex([0, 1, 2, 0, 2, 3])
      wing.computeVertexNormals()
      group.add(new T.Mesh(wing, paint))
    }
    const engine = new T.Mesh(new T.CylinderGeometry(1, 1.1, 3.9, 12), accent)
    engine.rotation.z = Math.PI / 2
    engine.position.set(1, -1.3, s * 6)
    group.add(engine)
    const intake = new T.Mesh(new T.CylinderGeometry(0.84, 0.88, 4.02, 12), dark)
    intake.rotation.z = Math.PI / 2
    intake.position.copy(engine.position)
    group.add(intake)
    const tip = new T.Mesh(new T.BoxGeometry(1.6, 1.6, 0.15), accent)
    tip.position.set(-5.05, 1.71, s * 16.95)
    tip.rotation.z = 0.42
    group.add(tip)
    const lamp = new T.Mesh(
      new T.SphereGeometry(0.19, 5, 4),
      new T.MeshBasicMaterial({ color: s < 0 ? 0xff3232 : 0x00ff95, fog: false, toneMapped: false }),
    )
    lamp.position.set(-4.3, 1.2, 17 * s)
    group.add(lamp)
    const line = new T.Mesh(new T.BoxGeometry(25, 0.25, 0.14), accent)
    line.position.set(0.3, 0.18, 1.8 * s)
    group.add(line)
  }
  const fin = new T.Mesh(new T.BoxGeometry(3, 5, 0.28), accent)
  fin.position.set(-14, 3.1, 0)
  fin.rotation.z = 0.38
  group.add(fin)
  return group
}

type Actor = {
  sample: Sample
  detach?: () => void
  mesh: T.Group
  collider?: R.Collider
  target: T.Vector3
  rotation: T.Quaternion
  velocity: T.Vector3
}
const up = new T.Vector3(0, 1, 0)
const lateral = new T.Vector3(0, 0, 1)
export class StreetTraffic {
  focus?: string
  private tunnelMesh: T.Group
  private distance = 0
  private active = new Map<string, Actor>()
  private displays = new Displays()
  private aircraft = jet()
  private layer = new T.Group()
  constructor(
    scene: T.Scene,
    private walker: Walker,
    private finish: Finish,
    private tracks: RailNetwork,
  ) {
    this.layer.name = 'Moving traffic'
    scene.add(this.layer)
    this.tunnelMesh = bore(flat, finish)
    scene.add(this.tunnelMesh)
  }
  get actors() {
    return this.active.values()
  }
  get followed() {
    return this.focus ? this.active.get(this.focus)?.mesh : undefined
  }
  set(samples: Sample[], jump = false) {
    const seen = new Set<string>()
    const center = samples.find((s) => s.id === this.focus && s.kind !== 'air') ?? this.walker.position
    const local = samples.filter((s) =>
      s.kind === 'air'
        ? Math.hypot(s.x - center.x, s.z - center.z, s.altitude!) < 34000
        : Math.hypot(s.x - center.x, s.z - center.z) < 560,
    )
    for (const s of local) {
      const air = s.kind === 'air',
        cable = s.kind === 'cable'
      const [name, size, n] = equipment(s)
      const rail = s.kind === 'tram' || s.kind === 'bart' || s.kind === 'caltrain'
      for (let j = 0; j < n; j++) {
        const model = air ? this.aircraft : template(this.finish, name, size, j, n)
        const id = j ? s.id + '-coach-' + j : s.id
        let { x, z, dx, dz } = s
        if ((rail || n > 1) && s.path && s.distance !== undefined) {
          const car = carAlong(s.path, s.distance, size, j, n, s.kind === 'caltrain')
          x = car.x
          z = car.z
          dx = car.dx
          dz = car.dz
        } else {
          const offset = j * (size + 0.28)
          x -= dx * offset
          z -= dz * offset
        }
        if (cable && (s.route === 'PH' || s.route === 'PM') && Math.abs(x) < 8 && z > 750) {
          // The GTFS line extends into Market. The slots end on the turntable.
          z = Math.min(z, 824.5)
          dz = Math.sign(dz) || 1
          dx = 0
          x = 0
        }
        const track = this.tracks.snap(s.kind, s.route, x, z, dx, dz)
        const below = track?.tunnel ?? tunnel(s.kind, s.route, x, z)
        const depth = below ? (s.kind === 'bart' ? 24 : 13) : 0
        if (track) {
          x = track.x
          z = track.z
          dx = track.dx
          dz = track.dz
        } else if (!air && !s.road) {
          const lane = cable || s.kind === 'tram' ? 1.75 : rail ? 2.25 : 1.46
          x -= dz * lane
          z += dx * lane
        }
        seen.add(id)
        let actor = this.active.get(id)
        if (actor && actor.mesh.userData.variant !== model.userData.variant) {
          this.release(actor)
          this.active.delete(id)
          actor = undefined
        }
        const created = !actor
        if (!actor) {
          const mesh = model.clone()
          mesh.userData.type = name
          mesh.userData.length = size
          this.layer.add(mesh)
          const collider = air
            ? undefined
            : this.walker.world.createCollider(R.ColliderDesc.cuboid(size / 2, 1.57, rail ? 1.42 : 1.21))
          actor = {
            sample: s,
            mesh,
            collider,
            target: new T.Vector3(),
            rotation: new T.Quaternion(),
            velocity: new T.Vector3(),
          }
          this.active.set(id, actor)
        }
        if (!air && (created || signChanged(actor.sample, s))) {
          actor.detach?.()
          actor.mesh.name = s.route
          actor.detach = this.displays.connect(actor.mesh, s)
        }
        actor.sample = s
        actor.mesh.userData.underground = below
        actor.mesh.userData.road = s.road
        actor.mesh.userData.source = s.source
        const span = rail ? size * 0.4 : 3
        const level = (distance: number) => {
          const u = x + dx * distance, v = z + dz * distance
          const deck = s.kind === 'bart' && !below ? mLineHeight(u, v) : undefined
          return s.road?.height ?? deck ?? this.walker.at(u, v)
        }
        const front = level(span), back = level(-span)
        const slope = air
          ? (s.climb ?? 0) / Math.max(s.speed, 1)
          : below
            ? 0
            : (s.road?.slope ?? (front - back) / (span * 2))
        const elevation = below ? this.walker.at(s.x, s.z) - depth : (front + back) / 2 + 0.012
        actor.target.set(x, air ? s.altitude! : elevation, z)
        actor.rotation
          .setFromAxisAngle(up, Math.atan2(-dz, dx))
          .multiply(new T.Quaternion().setFromAxisAngle(lateral, Math.atan(slope)))
        actor.velocity.set(dx, slope, dz).multiplyScalar(s.speed)
        if (created || jump || actor.mesh.position.distanceTo(actor.target) > (air ? 900 : 10)) {
          actor.mesh.position.copy(actor.target)
          actor.mesh.quaternion.copy(actor.rotation)
        }
      }
    }
    for (const [id, a] of this.active)
      if (!seen.has(id)) {
        this.release(a)
        this.active.delete(id)
      }
  }
  private release(a: Actor) {
    a.detach?.()
    this.layer.remove(a.mesh)
    if (a.collider) this.walker.world.removeCollider(a.collider, true)
    for (const part of a.mesh.children) if (part instanceof T.InstancedMesh) part.dispose()
  }
  private localEye = new T.Vector3()
  occlude(camera: T.PerspectiveCamera, height: number) {
    const eye = camera.position
    const metersPerPixel = (2 * Math.tan((camera.fov * Math.PI) / 360)) / height
    // A new GPS observation can place a car across a stationary walker.
    // Suppress the shell only while the eye is inside that vehicle.
    for (const { mesh, collider } of this.active.values()) {
      if (!collider) {
        // Keep distant aircraft legible against the sky, retaining full 3D depth.
        const minSpan = 20 * metersPerPixel * mesh.position.distanceTo(eye)
        mesh.scale.setScalar(T.MathUtils.clamp(minSpan / 34, 1, 16))
        continue
      }
      mesh.visible = true
      if (mesh.position.distanceToSquared(eye) > 250) continue
      const p = mesh.worldToLocal(this.localEye.copy(eye))
      if (p.y >= -0.2 && p.y < 4.4 && Math.abs(p.z) < 1.52 && Math.abs(p.x) < mesh.userData.length / 2 + 0.25)
        mesh.visible = false
    }
  }
  tick(dt: number) {
    const ease = 1 - Math.exp(-dt * 8)
    for (const a of this.active.values()) {
      a.target.addScaledVector(a.velocity, dt)
      const m = a.mesh
      m.position.addScaledVector(a.velocity, dt).lerp(a.target, ease)
      m.quaternion.slerp(a.rotation, ease)
      if (a.collider) {
        a.collider.setTranslation({ x: m.position.x, y: m.position.y + 1.57, z: m.position.z })
        a.collider.setRotation(m.quaternion)
      }
    }
    const follow = this.followed
    this.tunnelMesh.visible = !!follow?.userData.underground
    if (follow && this.tunnelMesh.visible) {
      this.distance = (this.distance + dt * this.active.get(this.focus!)!.velocity.length()) % 8
      this.tunnelMesh.quaternion.copy(follow.quaternion)
      this.tunnelMesh.position.copy(follow.position)
      this.tunnelMesh.translateX(-this.distance)
    }
  }
}
