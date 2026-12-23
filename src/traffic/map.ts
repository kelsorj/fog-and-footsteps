import { MapLayers } from '../mapLayers'
import { CityFeeds } from '../cityFeeds'
import { TrafficFlow } from './flow'
import { streetLabels } from '../streetLabels'
import { routeNotice, layers, drawLayer, layerDetails, layerStatus, type Layer } from './cityLayers'
import { project, agencies, modes, fresh, airStatus, type Network, type Sample, type Mode } from './service'
import type { Point } from '../geometry'

import { info, details, VehicleTip } from './details'

const el = (id: string) => document.getElementById(id)!
const time = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  timeZone: 'America/Los_Angeles',
  timeZoneName: 'short',
})
const simStart = Date.parse('2026-12-17T08:16:47-08:00') / 1000
const needle = new Path2D('M0 -10L2 -2L9 2L9 4L2 2L1 7L4 9L4 10L0 9L-4 10L-4 9L-1 7L-2 2L-9 4L-9 2L-2 -2Z')
const labels = new Set([
  'Mission',
  'Nob Hill',
  'Golden Gate Park',
  'Potrero Hill',
  'Outer Richmond',
  'Excelsior',
  'Twin Peaks',
  'Marina',
  'Bayview Hunters Point',
  'Sunset/Parkside',
])
const rotation = 0.164123
const c = Math.cos(rotation),
  s = Math.sin(rotation)
function north(x: number, z: number): Point {
  return [x * c + z * s, z * c - x * s]
}
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

export class TrafficMap {
  dialog = el('tracker') as HTMLDialogElement
  private canvas = el('network') as HTMLCanvasElement
  private base = document.createElement('canvas')
  private ctx = this.canvas.getContext('2d')!
  readonly city = new CityFeeds(project)
  readonly flow: TrafficFlow
  readonly overlays = new MapLayers()
  private layerRevision = -1
  showTraffic = true
  private flowRevision = -1
  private buttons = new Map<Mode | Layer, HTMLButtonElement>()
  private filter?: Mode | Layer
  private selected?: string
  private tip = new VehicleTip(el('city-map'))
  private pointer?: Point
  private hits: [number, number, string][] = []
  private focus: Point = [-2950, 3420]
  private scale = 1
  private zoom = 1
  explore = false
  shots: { x: number; z: number; yaw: number; score: number; key: string }[] = []
  onBike?: (point: Point) => void
  onWalk?: (x: number, z: number, yaw?: number, key?: string) => void
  onFollow?: (id: string) => void
  private dirty = true
  private width = 0
  private height = 0
  private started = 0
  private origin = simStart
  private nextDraw = 0
  private vehicles: Sample[] = []
  private streets = new Path2D()
  private land = new Path2D()
  private paths = new Map<Mode, Path2D>()
  private stations = new Map<Mode, Map<string, Point>>()
  constructor(private net: Network) {
    this.flow = new TrafficFlow(net.atlas)
    const toggle = el('toggle-flow')
    try {
      this.showTraffic = localStorage.getItem('sf.walk.traffic') !== 'off'
    } catch {
      /* Storage may be blocked. */
    }
    const syncTraffic = () => {
      for (const button of [toggle, el('map-flow')]) button.setAttribute('aria-pressed', String(this.showTraffic))
    }
    syncTraffic()
    toggle.onclick = el('map-flow').onclick = () => {
      this.showTraffic = !this.showTraffic
      syncTraffic()
      this.dirty = true
      this.tip.hide()
      try {
        localStorage.setItem('sf.walk.traffic', this.showTraffic ? 'on' : 'off')
      } catch {
        /* Retain the setting for this session. */
      }
    }
    const path = (p: Path2D, points: number[][]) => {
      for (let j = 0; j < points.length; j++) {
        const [x, y] = north(points[j][0], points[j][1])
        if (j === 0) p.moveTo(x, y)
        else p.lineTo(x, y)
      }
    }
    for (const line of net.atlas.streets) path(this.streets, line)
    for (const ring of net.atlas.land) {
      path(this.land, ring)
      this.land.closePath()
    }
    for (const a of agencies) {
      const data = net.tables[a]
      const seen = new Set<string>()
      for (const [shape, r, , ids] of data.patterns) {
        const [mode] = data.routes[r]
        if (seen.has(shape)) continue
        seen.add(shape)
        if (!this.paths.has(mode)) this.paths.set(mode, new Path2D())
        path(this.paths.get(mode)!, data.shapes[shape])
        if (mode === 'caltrain' || mode === 'bart') {
          if (!this.stations.has(mode)) this.stations.set(mode, new Map())
          for (const id of ids) {
            const [name, x, z] = data.stops[id]
            this.stations.get(mode)!.set(name.replace(/ Caltrain .*/, '').replace(' / UN Plaza', ''), [x, z])
          }
        }
      }
    }
    const options = { ...info, ...layers }
    for (const mode of [...modes, 'roads', 'bikes'] as const) {
      const [name, color] = options[mode]
      const button = document.createElement('button')
      button.dataset.mode = mode
      button.style.setProperty('--color', color)
      button.innerHTML = '<i></i><span>' + name + '<small></small></span><b></b>'
      button.setAttribute('aria-pressed', 'false')
      button.onclick = () => {
        this.switchTo(this.filter === mode ? undefined : mode)
      }
      el('modes').append(button)
      this.buttons.set(mode, button)
    }
    el('follow').onclick = () => {
      const detail = this.selected && layerDetails(this.city.data, this.selected)
      if (detail) {
        if (this.selected?.startsWith('bike:')) this.onBike?.(detail.point)
        else this.onWalk?.(...detail.point)
        return
      }
      if (this.selected && !this.selected.startsWith('air-')) this.onFollow?.(this.selected)
    }
    el('open-traffic').onclick = () => this.toggle()
    el('exit-map').onclick = () => this.dialog.close()
    el('replay').onclick = () => this.replay(true)
    el('now').onclick = () => this.replay(false)
    el('fit').onclick = () => this.fit()
    el('in').onclick = () => this.zoomTo(1.5)
    el('out').onclick = () => this.zoomTo(1 / 1.5)
    this.canvas.onwheel = (e) => {
      e.preventDefault()
      this.zoomTo(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY)
    }
    let start: Point | undefined,
      dx = 0,
      dy = 0
    const clearPointer = () => {
      this.pointer = undefined
      this.tip.hide()
    }
    this.canvas.onpointerleave = clearPointer
    this.dialog.addEventListener('close', clearPointer)
    this.canvas.onpointerdown = (e) => {
      clearPointer()
      this.canvas.setPointerCapture(e.pointerId)
      start = [e.offsetX, e.offsetY]
      dx = dy = 0
    }
    this.canvas.onpointermove = (e) => {
      if (!start) {
        if (e.pointerType !== 'touch') {
          this.pointer = [e.offsetX, e.offsetY]
          if (this.explore && this.showTraffic) this.roadTip()
        }
        return
      }
      const mx = e.offsetX - start[0],
        my = e.offsetY - start[1]
      this.focus[0] -= (mx - dx) / this.scale
      this.focus[1] -= (my - dy) / this.scale
      dx = mx
      dy = my
      this.dirty = true
    }
    this.canvas.onpointercancel = () => {
      start = undefined
    }
    this.canvas.onpointerup = (e) => {
      if (start && Math.hypot(dx, dy) < 5) {
        if (this.explore) {
          const [x, z] = this.world(e.offsetX, e.offsetY)
          const pick =
            !this.showTraffic && !this.overlays.bike && this.shots.find((f) => Math.hypot(f.x - x, f.z - z) * this.scale < 7)
          if (pick) this.onWalk?.(pick.x, pick.z, pick.yaw, pick.key)
          else this.onWalk?.(x, z)
          start = undefined
          return
        }
        this.selected = this.nearest(e.offsetX, e.offsetY, 20)
      }
      start = undefined
    }
  }
  private nearest(px: number, py: number, radius: number) {
    let found: string | undefined
    for (const [x, y, id] of this.hits) {
      const d = Math.hypot(x - px, y - py)
      if (d < radius) {
        found = id
        radius = d
      }
    }
    return found
  }
  private switchTo(mode?: Mode | Layer) {
    this.filter = mode
    this.pointer = undefined
    for (const [m, b] of this.buttons) b.setAttribute('aria-pressed', String(mode === m))
    el('map-note').textContent =
      mode === 'roads'
        ? 'Red marks full closures, orange marks disruptions and blue marks detours. Select an event for details.'
        : mode === 'bikes'
          ? 'Select a station. Green has bikes and docks, orange has no rentals, blue has no returns.'
          : 'Hover for details. Select a bus or train to follow it in 3D.'
    this.fit()
  }
  toggle(explore = false) {
    if (this.dialog.open) {
      this.dialog.close()
      return
    }
    if (document.pointerLockElement) document.exitPointerLock()
    if (this.explore !== explore) {
      this.switchTo()
    }
    this.explore = explore
    el('traffic-panel').hidden = explore
    el('walk-panel').hidden = !explore
    el('vehicle').hidden = el('follow').hidden = true
    this.dialog.setAttribute('aria-label', explore ? 'Explore San Francisco' : 'City traffic')
    this.dialog.showModal()
    this.dirty = true
  }
  replay(enable: boolean, epoch = simStart) {
    if (enable && (this.filter === 'bikes' || this.filter === 'roads')) this.switchTo()
    this.origin = epoch
    this.dirty = true
    this.started = enable ? performance.now() : 0
    this.selected = undefined
    el('replay').setAttribute('aria-pressed', String(enable && epoch === simStart))
    el('now').setAttribute('aria-pressed', String(!enable))
  }
  get simulation() {
    return this.started
  }
  get seconds() {
    return this.started ? this.origin + (performance.now() - this.started) / 1000 : Date.now() / 1000
  }
  private fit() {
    this.focus =
      this.filter === 'air'
        ? [0, 0]
        : this.filter === 'cable'
          ? [-680, -680]
          : this.filter === 'caltrain'
            ? [1600, 5100]
            : this.filter === 'bart'
              ? [0, 3600]
              : [-2950, 3420]
    this.zoom = this.filter === 'air' ? 0.38 : this.filter === 'cable' ? 3.4 : 1
    this.selected = undefined
    this.dirty = true
  }
  private zoomTo(factor: number, x = this.width / 2, y = this.height / 2) {
    const zoom = clamp(this.zoom * factor, 0.28, 25)
    const offset = (1 - this.zoom / zoom) / this.scale
    this.focus[0] += (x - this.width / 2) * offset
    this.focus[1] += (y - this.height / 2) * offset
    this.zoom = zoom
    this.dirty = true
  }
  private pos(x: number, z: number): Point {
    const [u, v] = north(x, z)
    return [
      this.width / 2 + (u - this.focus[0]) * this.scale,
      this.height / 2 + (v - this.focus[1]) * this.scale,
    ]
  }
  private world(px: number, py: number): Point {
    const u = (px - this.width / 2) / this.scale + this.focus[0]
    const v = (py - this.height / 2) / this.scale + this.focus[1]
    return [u * c - v * s, u * s + v * c]
  }
  private roadTip() {
    if (!this.pointer) return
    const hit = this.flow.at(...this.world(...this.pointer), this.scale)
    if (hit) this.tip.showDetails(hit, hit.color, ...this.pointer)
    else this.tip.hide()
  }
  private get trafficVisible() {
    return this.explore ? this.showTraffic : this.filter === 'roads'
  }
  private background() {
    const { base, canvas } = this
    const ratio = Math.min(devicePixelRatio, 2)
    this.width = canvas.clientWidth
    this.height = canvas.clientHeight
    base.width = canvas.width = this.width * ratio
    base.height = canvas.height = this.height * ratio
    this.scale = Math.min(this.width / 14500, this.height / 13600) * this.zoom
    const g = base.getContext('2d')!,
      scale = this.scale
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    g.fillStyle = '#0d202e'
    g.fillRect(0, 0, this.width, this.height)
    g.save()
    g.translate(this.width / 2 - this.focus[0] * scale, this.height / 2 - this.focus[1] * scale)
    g.scale(scale, scale)
    g.fillStyle = '#223642'
    g.fill(this.land)
    g.strokeStyle = '#476170'
    g.lineWidth = 1 / scale
    g.stroke(this.land)
    g.strokeStyle = '#324a58'
    g.lineWidth = clamp(5 * scale, 0.55, 3) / scale
    g.stroke(this.streets)
    this.flowRevision = this.flow.revision
    const key = el('flow-key')
    const parent = el(this.explore ? 'traffic-settings' : 'road-key')
    if (key.parentElement !== parent) parent.append(key)
    el('road-key').hidden = this.filter !== 'roads'
    key.hidden = !this.trafficVisible
    if (this.trafficVisible) {
      const center = this.world(this.width / 2, this.height / 2)
      g.save()
      g.rotate(-rotation)
      this.flow.draw(g, scale, ...center, Math.hypot(this.width, this.height) / (2 * scale))
      g.restore()
      if (this.explore) this.roadTip()
      el('flow-source').textContent = !this.flow.revision
        ? 'Loading road traffic…'
        : this.simulation
          ? 'Simulated traffic · ' + (this.origin === simStart ? 'Morning replay' : 'Custom time')
          : this.flow.speedTime
            ? 'Estimates + Caltrans ' + this.flow.speedTime
            : 'Estimated traffic · No recent freeway speeds'
    }
    this.layerRevision = this.overlays.revision
    if (this.overlays.bike && (this.explore || this.filter === 'bikes')) {
      g.save()
      g.rotate(-rotation)
      this.overlays.draw(g, scale, ...this.world(this.width / 2, this.height / 2), Math.hypot(this.width, this.height) / (2 * scale))
      g.restore()
    }
    if (!this.explore)
      for (const [mode, path] of this.paths) {
        if (this.filter && this.filter !== mode) continue
        g.strokeStyle = info[mode][1]
        g.globalAlpha = this.filter ? 0.82 : mode === 'bus' ? 0.13 : 0.61
        g.lineWidth = (mode === 'bus' ? 1 : 2.2) / scale
        g.stroke(path)
      }
    g.restore()
    g.textAlign = 'center'
    g.lineWidth = 3
    const label = (name: string, x: number, y: number) => {
      g.strokeStyle = '#132430c9'
      g.strokeText(name, x, y)
      g.fillText(name, x, y)
    }
    if (this.explore && (this.showTraffic || this.overlays.bike) && scale >= 0.32) {
      const center = this.world(this.width / 2, this.height / 2)
      const roads = this.flow.streetNames(...center, Math.hypot(this.width, this.height) / (2 * scale))
      g.save()
      streetLabels(g, roads, (x, z) => this.pos(x, z), this.width, this.height, false)
      g.restore()
    } else if (this.zoom > 0.5) {
      g.font = '550 11px system-ui'
      g.fillStyle = '#bbced8'
      for (const [name, x, z] of this.net.atlas.labels) {
        if (!labels.has(name) && this.zoom < 2) continue
        const [px, py] = this.pos(x, z)
        if (px < 0 || px > this.width || py < 0 || py > this.height) continue
        const text = (this.width < 450 && name === 'Bayview Hunters Point' ? 'Bayview' : name).toUpperCase()
        const edge = g.measureText(text).width / 2 + 6
        label(text, clamp(px, edge, this.width - edge), py)
      }
    }
    if (this.filter && this.filter !== 'roads' && this.filter !== 'bikes' && this.stations.has(this.filter)) {
      g.textAlign = 'left'
      g.font = '12px system-ui'
      g.fillStyle = 'white'
      for (const [station, [x, z]] of this.stations.get(this.filter)!) {
        const [px, py] = this.pos(x, z)
        g.beginPath()
        g.arc(px, py, 3.4, 0, Math.PI * 2)
        g.fill()
        if (this.zoom > 1.8 || showAtCityScale(station)) label(station, px + 9, py + 3)
      }
    }
    function showAtCityScale(station: string) {
      return !['Powell Street', 'Montgomery Street'].includes(station)
    }
    const metres =
      scale > 2
        ? 25
        : scale > 0.55
          ? 100
          : scale > 0.18
            ? 250
            : scale > 0.07
              ? 500
              : scale > 0.036
                ? 1000
                : 3000
    el('scale').style.width = scale * metres + 'px'
    el('scale').textContent = metres >= 1000 ? metres / 1000 + ' km' : metres + ' m'
    this.dirty = false
  }
  private status(now: number) {
    el('clock').textContent =
      (this.started ? (this.origin === simStart ? 'Dec 17, 2026 · ' : 'Custom · ') : '') +
      time.format(now * 1000)
    const counts = new Map<Mode, string[]>()
    for (const v of this.vehicles) {
      if (!counts.has(v.kind)) counts.set(v.kind, [])
      counts.get(v.kind)!.push(v.source)
    }
    for (const [mode, button] of this.buttons) {
      if (mode === 'roads' || mode === 'bikes') {
        layerStatus(button, mode, this.city.data, !!this.started)
        continue
      }
      const list = counts.get(mode) ?? []
      const types = new Set(list)
      const source = types.has('Position')
        ? '511 positions'
        : types.has('Prediction')
          ? 'Live predictions'
          : types.has('ADS-B')
            ? 'ADS-B'
            : ''
      button.querySelector('b')!.textContent = String(list.length)
      button.querySelector('small')!.textContent =
        mode === 'air'
          ? airStatus(this.net.feeds.air, now, list.length, !!this.started)
          : !list.length
            ? 'No current trips'
            : source
              ? source + (types.has('Schedule') ? ' + schedule' : '')
              : 'Schedule'
    }
    const missing = [this.net.feeds.muni, this.net.feeds.caltrain].some(
      (feed) => feed?.status === 'unconfigured' || feed?.reason === 'key rejected',
    )
    el('regional').hidden = !!this.started
    el('get-token').hidden = el('connect-help').hidden = !missing
    for (const a of ['muni', 'caltrain'] as const) {
      const f = this.net.feeds[a]
      const recent = fresh(f, now, 165)
      // 511 also reports unassigned vehicles, which have no route to display.
      const fixes = this.vehicles.filter((v) => v.source === 'Position' && v.id.startsWith(a + '-')).length
      const status = !f
        ? 'checking'
        : f.status === 'offline'
          ? 'relay offline'
          : f.status === 'unconfigured'
            ? 'key needed'
            : fixes
              ? fixes +
                (fixes === 1 ? ' position · ' : ' positions · ') +
                Math.max(0, Math.round(now - f.timestamp)) +
                's ago'
              : (f.reason ??
                (f.status === 'unavailable'
                  ? 'feed unavailable'
                  : recent
                    ? 'no current route matches'
                    : 'stale report'))
      el(a === 'muni' ? 'muni-status' : 'train-status').textContent =
        (a === 'muni' ? 'Muni' : 'Caltrain') + ' · ' + status
    }
    const observed = !!fresh(this.net.feeds.muni, now, 165) || !!fresh(this.net.feeds.caltrain, now, 165)
    const note = this.started
      ? this.origin === simStart
        ? 'Timetable replay. Close the map to see the morning cable car at Powell.'
        : 'Custom time. Transit follows the timetable. Choose Now for live feeds.'
      : this.net.expired.length
        ? 'Schedule dates outside range for ' + this.net.expired.join(', ') + '. Refresh the GTFS files.'
        : observed
          ? 'GPS and aircraft positions are projected between reports.'
          : 'Muni and Caltrain follow timetables when 511 reports are unavailable.'
    el('sources').textContent = note + ' BART positions are estimates between stops.'
  }
  draw(now: number, vehicles: Sample[], player: Point, age: number) {
    if (!this.dialog.open || !this.canvas.clientWidth) return
    if (this.layerRevision !== this.overlays.revision) this.dirty = true
    if (this.trafficVisible && this.flowRevision !== this.flow.revision) this.dirty = true
    if (performance.now() < this.nextDraw && !this.dirty) return
    this.nextDraw = performance.now() + 50
    if (this.dirty || this.width !== this.canvas.clientWidth || this.height !== this.canvas.clientHeight)
      this.background()
    if (vehicles !== this.vehicles) {
      this.vehicles = vehicles
      this.status(now)
    }
    const g = this.ctx
    g.drawImage(this.base, 0, 0, this.width, this.height)
    const [px, py] = this.pos(...player)
    g.lineWidth = 2
    g.strokeStyle = '#fff'
    g.fillStyle = '#e66442'
    g.beginPath()
    g.arc(px, py, 6, 0, Math.PI * 2)
    g.fill()
    g.stroke()
    this.hits = []
    if (this.explore) {
      if (this.showTraffic || this.overlays.bike) return
      g.fillStyle = '#78e6d0'
      g.strokeStyle = '#12212f'
      g.lineWidth = 1.2
      for (const shot of this.shots) {
        g.beginPath()
        g.arc(...this.pos(shot.x, shot.z), this.zoom > 2 ? 5 : 3.6, 0, 2 * Math.PI)
        g.fill()
        g.stroke()
      }
      return
    }
    const layer = this.filter === 'bikes' || this.filter === 'roads' ? this.filter : undefined
    if (!this.started && (!this.filter || layer)) {
      drawLayer(
        g,
        this.city.data,
        layer,
        this.selected,
        (x, z) => this.pos(x, z),
        this.hits,
        this.zoom,
        this.overlays,
      )
      if (layer && !this.selected) this.selected = this.nearest(px, py, Infinity)
    }
    if (this.filter && !layer && !this.selected) {
      const suitable = vehicles.filter(
        (v) =>
          v.kind === this.filter &&
          (v.kind === 'air' || (v.x > -9500 && v.x < 2800 && v.z < 8900 && v.z > -2900)),
      )
      const priority = (v: Sample) =>
        (v.source === 'Schedule' ? 100000 : 0) +
        (v.speed < 0.1 ? 20000 : 0) +
        Math.hypot(v.x - player[0], v.z - player[1])
      this.selected = suitable.sort((a, b) => priority(a) - priority(b))[0]?.id
    }
    let picked: Sample | undefined
    for (const v of vehicles) {
      const { kind, dx, dz } = v
      if (this.filter && kind !== this.filter) continue
      const [x, y] = this.pos(v.x + dx * age * v.speed, v.z + dz * age * v.speed)
      if (x < -15 || y < -15 || x > this.width + 15 || y > this.height + 15) continue
      this.hits.push([x, y, v.id])
      g.save()
      g.translate(x, y)
      if (v.id === this.selected) {
        picked = v
        g.strokeStyle = '#fff'
        g.lineWidth = 1.75
        g.beginPath()
        g.arc(0, 0, 13, 0, Math.PI * 2)
        g.stroke()
      }
      g.rotate(Math.atan2(dz, dx) - 0.164123)
      g.fillStyle = info[kind][1]
      g.strokeStyle = '#0b1724'
      g.lineWidth = 1.3
      if (kind === 'air') {
        g.rotate(Math.PI / 2)
        g.fill(needle)
        g.stroke(needle)
      } else {
        const length = kind === 'bus' ? 6 : kind === 'cable' ? 10 : kind === 'tram' ? 11 : 18
        g.beginPath()
        g.roundRect(-length / 2, -2.7, length, 5.4, 2)
        g.fill()
        g.stroke()
        if (length > 12) {
          g.fillStyle = '#112432'
          g.fillRect(-3, -2.6, 1, 5.2)
          g.fillRect(2, -2.6, 1, 5.2)
        }
        if (this.filter || this.zoom > 2) {
          g.fillStyle = 'white'
          g.fillRect(length / 2 - 2, -1.6, 1.3, 3.2)
        }
      }
      g.restore()
    }
    const id = this.pointer && this.nearest(...this.pointer, 12)
    const overlayId = id ?? this.selected
    const detail = overlayId && layerDetails(this.city.data, overlayId)
    if (detail) {
      this.tip.hide()
      el('vehicle').hidden = false
      el('vehicle').textContent = detail.lines.filter(Boolean).join('\n')
      el('follow').textContent = 'Walk nearby ↗'
      el('follow').hidden = overlayId !== this.selected || /^(quake|ferry):/.test(overlayId)
      return
    }
    if (el('follow').textContent !== 'Follow in 3D ↗') el('follow').textContent = 'Follow in 3D ↗'
    const hovered = id && vehicles.find((v) => v.id === id)
    const vehicleInfo = (v: Sample) => {
      const d = details(v, now)
      if (!this.simulation && v.kind !== 'air') {
        const agency = v.kind === 'bart' ? 'BA' : v.kind === 'caltrain' ? 'CT' : 'SF'
        const alert = routeNotice(this.city.data, agency, v.route)
        if (alert) d.source += ' · ' + alert
      }
      return d
    }
    if (this.pointer && hovered)
      this.tip.showDetails(vehicleInfo(hovered), info[hovered.kind][1], ...this.pointer)
    else this.tip.hide()
    el('vehicle').hidden = !picked || !!hovered
    el('follow').hidden =
      !picked ||
      picked.kind === 'air' ||
      picked.z > 9500 ||
      picked.z < -3400 ||
      Math.abs(picked.x) > 10100 ||
      picked.x > 4400
    if (!picked && this.selected && !vehicles.some((v) => v.id === this.selected)) this.selected = undefined
    if (picked) {
      const d = vehicleInfo(picked)
      el('vehicle').textContent = [d.badge + ' · ' + d.title, d.subtitle, d.stats, d.source]
        .filter(Boolean)
        .join('\n')
    }
  }
}
