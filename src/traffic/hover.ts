import * as T from 'three'
import type { Inset } from '../inset'
import type { Walker } from '../physics'
import { VehicleTip } from './details'
import type { StreetTraffic } from './models'
import type { Sample } from './service'

export class VehicleHover {
  private tip = new VehicleTip(document.getElementById('hud')!)
  private pointer = new T.Vector2()
  private inside = false
  private next = 0
  private caster = new T.Raycaster()
  private ndc = new T.Vector2()
  private delta = new T.Vector3()
  private projected = new T.Vector3()
  private hits: T.Intersection[] = []

  constructor(
    canvas: HTMLCanvasElement,
    private street: StreetTraffic,
    private player: Walker,
    private inset: Inset,
  ) {
    const reset = () => {
      this.inside = false
      this.tip.hide()
    }
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return reset()
      this.inside = true
      this.pointer.set(e.clientX, e.clientY)
    })
    canvas.addEventListener('pointerleave', reset)
    canvas.addEventListener('pointercancel', reset)
    window.addEventListener('blur', reset)
    document.addEventListener('pointerlockchange', reset)
  }
  update(
    stamp: number,
    camera: T.PerspectiveCamera,
    now: number,
    enabled: boolean,
    locked: boolean,
    platform?: (caster: T.Raycaster) => Sample | undefined,
  ) {
    const dot = !platform && !locked && this.inset.hover
    if (!enabled || (!locked && !this.inside && !dot)) return this.tip.hide()
    // Refresh even with a stationary mouse as the vehicles move under it.
    if (stamp < this.next) return
    this.next = stamp + 40
    if (dot) return this.tip.show(dot.sample, now, dot.x, dot.y)
    const x = locked ? innerWidth / 2 : this.pointer.x
    const y = locked ? innerHeight / 2 : this.pointer.y
    this.ndc.set((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight)
    this.caster.setFromCamera(this.ndc, camera)
    this.caster.near = camera.near
    this.caster.far = camera.far
    const hit = platform ? platform(this.caster) : this.pick(camera)
    if (hit) this.tip.show(hit, now, x, y)
    else this.tip.hide()
  }
  private pick(camera: T.PerspectiveCamera) {
    const { caster, ndc, hits } = this
    const { origin, direction } = caster.ray
    const underground = !!this.street.followed?.userData.underground
    let best: Sample | undefined,
      closest = Infinity,
      margin = 12
    for (const { mesh, sample, collider } of this.street.actors) {
      if (!mesh.visible || !!mesh.userData.underground !== underground) continue
      const center = mesh.position
      if (this.delta.subVectors(center, origin).dot(direction) <= 0) continue
      const air = sample.kind === 'air'
      const radius = air ? 20 * mesh.scale.x : mesh.userData.length / 2 + 4
      if (caster.ray.distanceSqToPoint(center) <= radius * radius) {
        hits.length = 0
        caster.intersectObject(mesh, true, hits)
        const hit = hits.find((h) => h.object.name !== 'shadow')
        if (
          hit &&
          hit.distance < closest &&
          !this.player.blocksView(origin.toArray(), hit.point.toArray(), collider)
        ) {
          best = sample
          closest = hit.distance
        }
      }
      // Small planes can be only a few pixels across. Prefer an exact mesh hit
      // and, in open sky, accept the nearest visible aircraft within 12 CSS px.
      if (!air || closest < Infinity) continue
      const p = this.projected.copy(center).project(camera)
      if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || Math.abs(p.z) > 1) continue
      const miss = Math.hypot(((p.x - ndc.x) * innerWidth) / 2, ((p.y - ndc.y) * innerHeight) / 2)
      if (miss < margin && !this.player.blocksView(origin.toArray(), center.toArray())) {
        best = sample
        margin = miss
      }
    }
    return best
  }
}
