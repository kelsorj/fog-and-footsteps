import { local as plazaCoordinates } from './hallidieSite'
import * as T from 'three'
import type { Elevation, Finish } from './geometry'
import { access, agency, outside, stations, type Station, type Door } from './stationAccess'
import { layout, walk, height, liftX, liftZ, linkX, linkEnd, type Position } from './stationLayout'
import { StationModel } from './stationModel'
import type { Sample } from './traffic/service'

type Gate = { site: Station; door: Door }
const el = (id: string) => document.getElementById(id)!
function show(id: string, text: string) {
  if (el(id).textContent !== text) el(id).textContent = text
}
function closest(x: number, z: number, heading: number) {
  let nearest: Gate | undefined,
    best = Infinity
  for (const g of access) {
    const d = g.door
    if (Math.abs(x - d.x) > 10 || Math.abs(z - d.z) > 10) continue
    const front = outside(d, 0)
    const dx = front.x - x,
      dz = front.z - z
    const dist = Math.hypot(dx, dz)
    if (dist > 6.6 || dx * Math.cos(d.angle) + dz * Math.sin(d.angle) < -0.78) continue
    if (dist > 1.55 && dx * Math.cos(heading) + dz * Math.sin(heading) < dist * 0.38) continue
    const score = dist + 1.6 * Math.abs(dx * Math.sin(heading) - dz * Math.cos(heading))
    if (score >= best) continue
    nearest = g
    best = score
  }
  return nearest
}

export class Subway {
  model?: StationModel
  gate?: Gate
  p: Position = { x: 0, z: 0, deck: 0 }
  nearby?: Gate
  private lift?: Gate
  private ride?: { time: number; duration: number; from: number; to: number; deck: number }
  private action?: () => void
  private cancelLift = () => {
    this.lift = undefined
    el('lift-menu').hidden = true
  }
  onExit: (gate: Gate) => void = () => {}
  constructor(
    private terrain: Elevation,
    private finish: Finish,
    private look: (h: number, pitch: number) => void,
  ) {
    el('station-action').onclick = () => this.use()
    el('lift-cancel').onclick = this.cancelLift
    el('station-exit').onclick = () => this.leave()
  }
  get active() {
    return !!this.model
  }
  get frozen() {
    return !!(this.ride || this.lift)
  }
  private prompt(label: string, act?: () => void) {
    this.action = act
    el('station-action').hidden = !act || this.frozen
    show('station-label', label)
  }
  street(x: number, z: number, yaw: number, free: boolean) {
    if (this.active) return
    if (this.lift && !free) this.cancelLift()
    const [u, v] = plazaCoordinates(x, z)
    const portal = u > 11 && u < 27 && v >= -8 && v < -3
    const g = (this.nearby = free
      ? portal
        ? access.find((a) => a.door.gtfs === 'POWL_7')
        : closest(x, z, yaw)
      : undefined)
    if (!g) return this.prompt('')
    const { site, door } = g
    const name = portal
      ? 'Enter station'
      : door.kind === 'lift'
        ? 'Elevator'
        : door.kind === 'ramp'
          ? 'Take ramp'
          : 'Take stairs'
    this.prompt(name + '  ·  ' + site.name, () => {
      if (door.kind === 'lift') this.menu(g)
      else {
        this.enter(g)
        this.p = portal
          ? { x: -14, z: this.model!.plan.flights[0].z, deck: 0 }
          : { x: -25.32, z: this.model!.plan.flights[0].z, stairs: 0, deck: 0 }
        this.look(0, -0.055)
      }
    })
  }
  use() {
    if (!this.frozen) this.action?.()
  }
  key(code: string) {
    if (this.lift) {
      if (code === 'Escape' || code === 'KeyE') this.cancelLift()
      else if (/^Digit[0-3]$/.test(code)) document.getElementById('floor-' + code.slice(-1))?.click()
      return true
    }
    if (code === 'KeyE') {
      this.use()
      return true
    }
    if (!this.model) return false
    if (code === 'KeyM') {
      this.leave()
      return true
    }
    return ['KeyP', 'KeyV', 'Escape'].includes(code) || /^Digit/.test(code)
  }
  private enter(g: Gate) {
    this.model?.dispose()
    this.model = new StationModel(g.site, layout(g.site), this.terrain, this.finish, g.door.kind === 'ramp')
    this.p = { x: liftX + 3, z: liftZ, deck: 0 }
    this.gate = g
    el('hud').classList.add('underground')
    el('station-info').hidden = false
    el('station-exit').hidden = false
    el('reticle').hidden = true
    el('edge').hidden = true
    this.prompt('')
    show('area', g.site.name)
    show('station-service', agency(g.site) + (g.site.muni ? '   ·   ' + g.site.muni.split('').join('  ') : ''))
  }
  reset() {
    this.model?.dispose()
    this.model = undefined
    this.gate = undefined
    this.nearby = undefined
    this.ride = undefined
    this.cancelLift()
    this.prompt('')
    el('hud').classList.remove('underground')
    el('station-info').hidden = el('station-exit').hidden = el('lift-ride').hidden = true
  }
  private leave(kind?: string) {
    if (!this.gate) return
    const { site, door } = this.gate
    const exit = kind && kind !== door.kind ? (site.doors.find((d) => d.kind === kind) ?? door) : door
    this.reset()
    this.onExit({ site, door: exit })
  }
  private transfer(id: string) {
    const site = stations.find((s) => s.id === id)!
    this.enter({ site, door: site.doors[0] })
    this.p = { x: linkX, z: linkEnd - 4, deck: 0 }
    this.look(-Math.PI / 2, -0.05)
  }
  private menu(g: Gate) {
    this.lift = g
    if (document.pointerLockElement) document.exitPointerLock()
    el('station-action').hidden = true
    show('lift-title', g.site.name)
    const options = el('lift-options')
    options.replaceChildren()
    const plan = layout(g.site)
    const current = this.model ? this.p.deck + 1 : 0
    ;['Street', ...plan.decks].forEach((name, i) => {
      const btn = document.createElement('button')
      btn.id = 'floor-' + i
      const key = document.createElement('kbd')
      key.textContent = i ? 'B' + i : '0'
      btn.append(key, ' ' + name + (current === i ? '  ·  Here' : ''))
      btn.disabled = i === current
      btn.onclick = () => {
        this.cancelLift()
        if (!this.model) this.enter(g)
        const from = plan.levels[current - 1] ?? 0,
          to = plan.levels[i - 1] ?? 0
        this.ride = { time: 0, from, to, deck: i - 1, duration: 1.1 + Math.abs(from - to) / 5 }
        el('lift-ride').hidden = false
        show('lift-to', (to > from ? '↑  ' : '↓  ') + name)
      }
      options.append(btn)
    })
    el('lift-menu').hidden = false
  }
  private updateRide(dt: number) {
    const r = this.ride!
    r.time += dt
    const t = T.MathUtils.smoothstep(r.time, 0.42, r.duration - 0.42)
    const elevation = T.MathUtils.lerp(r.from, r.to, t)
    const open = 1 - T.MathUtils.smoothstep(Math.min(r.time, r.duration - r.time), 0, 0.44)
    el('lift-ride').style.setProperty('--gap', open * 100 + '%')
    show('lift-depth', Math.round(Math.abs(elevation)) + ' m')
    if (t === 1 && r.deck >= 0) {
      this.p = { x: liftX + 3, z: liftZ, deck: r.deck }
      this.look(0, -0.07)
    }
    if (r.time >= r.duration) {
      this.ride = undefined
      el('lift-ride').hidden = true
      if (r.deck < 0) this.leave('lift')
    }
  }
  draw(
    dt: number,
    dx: number,
    dz: number,
    heading: number,
    pitch: number,
    camera: T.PerspectiveCamera,
    renderer: T.WebGLRenderer,
    samples: Sample[],
  ) {
    const model = this.model!,
      { plan, site } = model
    if (this.ride) this.updateRide(dt)
    if (!this.model) return
    const p = this.p
    if (!this.frozen && walk(plan, p, dx, dz)) {
      this.leave(this.gate?.door.kind === 'ramp' ? 'ramp' : 'stairs')
      return
    }
    const y = height(plan, p)
    const stairs = p.stairs
    const distance = Math.hypot(p.x - liftX - 1.2, p.z - liftZ)
    const link = plan.link
    const movingDown = Math.cos(heading) > 0
    const destination = stairs === undefined ? p.deck : movingDown ? stairs : stairs === 0 ? -1 : 0
    const target = plan.decks[destination] ?? 'Street'
    const service =
      stairs === undefined
        ? plan.decks[p.deck]
        : (stairs === 0 && this.gate!.door.kind === 'ramp' ? 'Ramp' : 'Stairs') + '  ·  ' + target
    show('area', site.name)
    show('where', service)
    show('alt', (stairs === undefined ? 'B' + (p.deck + 1) + '  ·  ' : '') + Math.round(-y) + ' m down')
    const level = stairs ?? p.deck
    show(
      'station-service',
      level === 0
        ? agency(site)
        : plan.decks[level] === 'BART'
          ? 'BART'
          : 'Muni Metro  ·  ' + site.muni.split('').join('  '),
    )
    if (stairs === 0 && p.x < -25 && Math.cos(heading) < 0) this.prompt('Back to street', () => this.leave())
    else if (stairs === undefined && link && p.deck === 0 && p.z > linkEnd - 3)
      this.prompt('Transfer to ' + stations.find((s) => s.id === link)!.name, () => this.transfer(link))
    else if (stairs === undefined && (distance < 1.9 || (distance < 3.52 && Math.abs(p.z - liftZ) < 1.5)))
      this.prompt('Call elevator', () => this.menu(this.gate!))
    else this.prompt('')
    const bearing = Math.atan2(liftZ - p.z, liftX + 1.2 - p.x) - heading
    const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][((Math.round((bearing * 4) / Math.PI) % 8) + 8) % 8]
    const levelName = (destination < 0 ? '' : 'B' + (destination + 1) + '  ·  ') + target
    show(
      'station-guide',
      stairs !== undefined
        ? (movingDown ? '↓  ' : '↑  ') + levelName
        : p.deck === 0 && p.z > 5.45
          ? 'Transfer passage'
          : plan.shared && p.deck === 0 && p.x < 0 && movingDown && p.z > -2.9
            ? 'Left  ·  BART     /     Right  ·  Muni'
            : arrow + '  Elevator  ·  ' + Math.ceil(distance) + ' m',
    )
    // Look down the steps on descent and level out on the landing.
    if (stairs !== undefined) {
      const f = plan.flights[stairs]
      const weight = Math.min(1, (p.x - f.start) / 1.6, (f.end - p.x) / 1.6)
      pitch = T.MathUtils.clamp(pitch - 0.4 * Math.cos(heading) * weight, -1.5, 1.5)
    }
    camera.position.set(p.x, y + 1.64, p.z)
    camera.lookAt(
      p.x + Math.cos(heading) * Math.cos(pitch),
      y + 1.64 + Math.sin(pitch),
      p.z + Math.sin(heading) * Math.cos(pitch),
    )
    model.tick(dt, samples, camera)
    const train = stairs === undefined && model.trainAt(p.deck)
    show(
      'station-train',
      train
        ? train.route +
            '  ·  ' +
            train.destination +
            '  ·  ' +
            (train.source === 'Position' ? '511' : train.source)
        : '',
    )
    renderer.render(model.scene, camera)
  }
}
