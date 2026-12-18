import * as T from 'three'
import * as R from '@dimforge/rapier3d-compat'
import { Batch, Elevation, Wall, white, type Finish } from '../geometry'
import { shadow } from '../streets'
import { cableCar } from '../vehicles'
import { trolleybus } from './details'
import type { Walker } from '../physics'
import { along, type Sample } from './service'
import { tunnel, bore, length, train, type RailStyle } from './rail'

const grey = 0xc2c8c8,
  charcoal = 0x19252c,
  red = 0xb13629
const flat = new Elevation([0, 0, 2, 2, 1], new Float32Array(4))

function bus(b: Batch, route: string) {
  const box = (c: number, x: number, y: number, z: number, w: number, h: number, d: number) =>
    b.box(c, x, y, z, w, h, d, 0, 'paint')
  const rubber = 0x141618
  box(rubber, 0, 0.48, 0, 11.9, 0.52, 2.39)
  box(grey, 0, 1.1, 0, 12, 1.14, 2.48)
  box(charcoal, 0, 2.12, 0, 11.95, 1.38, 2.49)
  box(0xe0e1db, 0, 2.88, 0, 12.02, 0.17, 2.54)
  box(grey, -1, 3.1, 0, 7.6, 0.31, 1.84)
  box(red, 0, 1.24, 0, 12.06, 0.31, 2.55)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = i * 1.28 - 5.24
      box(0x294457, x, 2.1, 1.25 * s, 1.18, 1.05, 0.037)
      box(0x182737, x, 2.35, 1.28 * s, 1.23, 0.035, 0.02)
    }
    for (const x of [-3.74, 3.85]) {
      b.rod(rubber, [x, 0.5, s * 0.86], [x, 0.5, s * 1.29], 1.04)
      b.rod(grey, [x, 0.5, s * 1.29], [x, 0.5, s * 1.31], 0.65, 'metal')
      b.rod(0x5f6565, [x, 0.5, s * 1.31], [x, 0.5, s * 1.33], 0.37, 'metal')
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        b.post(charcoal, x + 0.25 * Math.cos(a), 0.49 + 0.25 * Math.sin(a), s * 1.32, 0.055, 0.052)
      }
    }
    for (const x of [-1.7, 5.15]) {
      box(charcoal, x, 1.53, 1.3, 1.2, 2.32, 0.09)
      for (const delta of [-0.27, 0.27]) box(0x425866, x + delta, 1.59, 1.355, 0.45, 1.9, 0.04)
    }
    box(rubber, 5.7, 2.46, s * 1.45, 0.1, 0.09, 0.59)
    box(charcoal, 5.62, 2.32, s * 1.66, 0.16, 0.39, 0.15)
    box(0x40596b, 6.01, 1.96, s * 0.575, 0.045, 1.11, 1.09)
    box(0xfff7bf, 6.05, 0.84, s * 0.87, 0.07, 0.21, 0.48)
    box(0xd52316, -6.05, 0.92, s * 1.03, 0.055, 0.53, 0.18)
    box(charcoal, s * 6, 0.49, 0, 0.32, 0.18, 2.57)
  }
  for (let i = 0; i < 9; i++) box(0x5c6062, -6.02, 0.67 + 0.06 * i, 0, 0.04, 0.025, 1.48)
  new Wall(b, 6.075, 1.18, 6.075, -1.18).face('bus-display', white, 0, 2.52, 2.36, 0.35)
  // Front grille, marker lamps, windscreen wipers and bumper trim.
  for (const s of [-1, 1]) {
    b.rod(charcoal, [6.08, 1.46, s * 0.24], [6.08, 2.08, s * 0.81], 0.032)
    box(0xeb991a, 6.06, 2.95, s * 0.93, 0.06, 0.065, 0.21)
    box(0x525659, 6.11, 0.56, s * 0.85, 0.13, 0.065, 0.58)
  }
  for (let j = 0; j < 5; j++) box(charcoal, 6.053, 0.68 + 0.084 * j, 0, 0.05, 0.036, 1.03)
  // Twin trolley poles on the electric route.
  if (route === '1' || route === 'Trolleybus')
    for (const s of [-1, 1]) {
      b.rod(charcoal, [-1, 3.21, s * 0.41], [-6.5, 5.43, s * 0.41], 0.056, 'metal')
      box(charcoal, -6.5, 5.43, s * 0.41, 0.38, 0.09, 0.09)
    }
  for (const x of [-4, 0, 4]) shadow(b, x, 0, 8, 4.1)
}

// Low-poly twinjet in metres. The aircraft icon and this mesh use the same
// observation and track. Atmospheric fog is disabled for high-altitude objects.
function jet() {
  const group = new T.Group()
  const paint = new T.MeshStandardMaterial({ color: 0xf8f9fc, fog: false, roughness: 0.43, side: T.DoubleSide })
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
  private displays = new Map<string, T.MeshBasicMaterial>()
  private templates = new Map<string, T.Group>()
  private layer = new T.Group()
  constructor(
    scene: T.Scene,
    private walker: Walker,
    finish: Finish,
  ) {
    finish['bus-display'] = new T.MeshBasicMaterial()
    this.layer.name = 'Moving traffic'
    scene.add(this.layer)
    for (const [route, name] of Object.entries({
      CA: 'CALIFORNIA ST',
      PM: 'POWELL · MASON',
      PH: 'POWELL · HYDE',
      '1': '',
      '1X': '',
      Bus: '',
      Trolleybus: '',
    })) {
      const b = new Batch(flat, finish),
        mesh = new T.Group()
      if (name) cableCar(b, name)
      else bus(b, route)
      b.build(mesh, false)
      for (const child of mesh.children)
        if (child instanceof T.Mesh && child.name !== 'shadow') child.receiveShadow = true
      this.templates.set(route, mesh)
    }
    this.templates.set('Aircraft', jet())
    for (const style of ['Metro', 'Streetcar', 'BART', 'Caltrain'] as const)
      for (const lead of [true, false]) {
        const group = new T.Group(),
          b = new Batch(flat, finish)
        train(b, style, lead)
        b.build(group, false)
        this.templates.set(style + (lead ? '' : '-coach'), group)
      }
    this.tunnelMesh = bore(flat, finish)
    scene.add(this.tunnelMesh)
  }
  private display(route: string) {
    let mat = this.displays.get(route)
    if (!mat) {
      const board = document.createElement('canvas')
      board.width = 512
      board.height = 80
      const g = board.getContext('2d')!
      g.fillStyle = '#11181b'
      g.fillRect(0, 0, 512, 80)
      g.fillStyle = '#ffba4a'
      g.font = 'bold 60px monospace'
      g.textBaseline = 'middle'
      g.fillText(route, 18, 43, 125)
      g.textAlign = 'right'
      g.fillText(route === '1' || route === '1X' ? 'CALIFORNIA' : 'MUNI', 490, 43, 316)
      const map = new T.CanvasTexture(board)
      map.colorSpace = T.SRGBColorSpace
      mat = new T.MeshBasicMaterial({ map, toneMapped: false })
      this.displays.set(route, mat)
    }
    return mat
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
    const inCore = (s: Sample) => Number(s.x >= -395 && s.x <= 75 && Math.abs(s.z) < 154)
    for (const s of local) {
      const air = s.kind === 'air',
        cable = s.kind === 'cable'
      const style: RailStyle | undefined =
        s.kind === 'caltrain'
          ? 'Caltrain'
          : s.kind === 'bart'
            ? 'BART'
            : s.kind === 'tram'
              ? s.route === 'F'
                ? 'Streetcar'
                : 'Metro'
              : undefined
      const busKey = trolleybus(s.route) ? 'Trolleybus' : 'Bus'
      const name = air
        ? 'Aircraft'
        : (style ?? (cable || s.route === '1' || s.route === '1X' ? s.route : busKey))
      const n = style === 'Caltrain' ? 7 : style === 'BART' ? 6 : style === 'Metro' ? 2 : 1
      const size = style ? length[style] : cable ? 9.6 : 12
      const below = tunnel(s.kind, s.route, s.x, s.z)
      const depth = below ? (s.kind === 'bart' ? 24 : 13) : 0
      for (let j = 0; j < n; j++) {
        const model = this.templates.get(name + (j ? '-coach' : ''))
        if (!model) continue
        const id = j ? s.id + '-coach-' + j : s.id
        let { x, z, dx, dz } = s
        const offset = j * (size + 0.28)
        if (style && s.path && s.distance !== undefined) {
          const d = s.distance - offset
          const mid = along(s.path, Math.max(0, d))
          const start = along(s.path, Math.max(0, d - size * 0.45)),
            end = along(s.path, Math.max(0, d) + size * 0.45)
          const span = Math.hypot(end.x - start.x, end.z - start.z)
          if (span > 0.01) {
            dx = (end.x - start.x) / span
            dz = (end.z - start.z) / span
          }
          x = mid.x + Math.min(0, d) * dx
          z = mid.z + Math.min(0, d) * dz
        } else {
          x -= dx * offset
          z -= dz * offset
        }
        if (cable && (s.route === 'PH' || s.route === 'PM') && Math.abs(x) < 8 && z > 750) {
          // The GTFS line extends into Market. The slots end on the turntable.
          z = Math.min(z, 824.5)
          dz = Math.sign(dz) || 1
          dx = 0
          x = -dz * 1.75 * Math.min(1, Math.max(0, (819 - z) / 11))
        } else if (cable && inCore(s)) {
          if (s.route === 'CA') {
            z = Math.sign(dx) * 1.75
            dx = Math.sign(dx)
            dz = 0
          } else {
            x = -Math.sign(dz) * 1.75
            dz = Math.sign(dz)
            dx = 0
          }
        } else if (!air) {
          const lane = cable || s.kind === 'tram' ? 1.75 : style ? 2.25 : 1.46
          x -= dz * lane
          z += dx * lane
        }
        seen.add(id)
        let actor = this.active.get(id)
        if (actor && actor.mesh.userData.type !== name) {
          this.release(actor)
          this.active.delete(id)
          actor = undefined
        }
        const created = !actor
        if (!actor) {
          const mesh = model.clone()
          mesh.name = s.route
          const board = mesh.getObjectByName('bus-display')
          if (board instanceof T.Mesh) board.material = this.display(s.route)
          mesh.userData.type = name
          mesh.userData.length = size
          this.layer.add(mesh)
          const collider = air
            ? undefined
            : this.walker.world.createCollider(R.ColliderDesc.cuboid(size / 2, 1.57, style ? 1.42 : 1.21))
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
        actor.sample = s
        actor.mesh.userData.underground = below
        actor.mesh.userData.source = s.source
        const span = style ? size * 0.4 : 3
        const front = this.walker.at(x + dx * span, z + dz * span),
          back = this.walker.at(x - dx * span, z - dz * span)
        const slope = air ? (s.climb ?? 0) / Math.max(s.speed, 1) : below ? 0 : (front - back) / (span * 2)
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
