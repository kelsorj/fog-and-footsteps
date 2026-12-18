import { agencies, modes, fresh, type Network, type Sample, type Mode } from './service'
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
const c = Math.cos(0.164123),
  s = Math.sin(0.164123)
function north(x: number, z: number): Point {
  return [x * c + z * s, z * c - x * s]
}
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

export class TrafficMap {
  dialog = el('tracker') as HTMLDialogElement
  private canvas = el('network') as HTMLCanvasElement
  private base = document.createElement('canvas')
  private ctx = this.canvas.getContext('2d')!
  private buttons = new Map<Mode, HTMLButtonElement>()
  private filter?: Mode
  private selected?: string
  private tip = new VehicleTip(el('city-map'))
  private pointer?: Point
  private hits: [number, number, string][] = []
  private focus: Point = [-2950, 3420]
  private scale = 1
  private zoom = 1
  explore = false
  shots: { x: number; z: number; yaw: number; score: number; key: string }[] = []
  onWalk?: (x: number, z: number, yaw?: number, key?: string) => void
  onFollow?: (id: string) => void
  private dirty = true
  private width = 0
  private height = 0
  private started = 0
  private nextDraw = 0
  private vehicles: Sample[] = []
  private streets = new Path2D()
  private land = new Path2D()
  private paths = new Map<Mode, Path2D>()
  private stations = new Map<Mode, Map<string, Point>>()
  constructor(private net: Network) {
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
    for (const mode of modes) {
      const [name, color] = info[mode]
      const button = document.createElement('button')
      button.dataset.mode = mode
      button.style.setProperty('--color', color)
      button.innerHTML = '<i></i><span>' + name + '<small></small></span><b></b>'
      button.setAttribute('aria-pressed', 'false')
      button.onclick = () => {
        this.filter = this.filter === mode ? undefined : mode
        for (const [m, b] of this.buttons) b.setAttribute('aria-pressed', String(this.filter === m))
        this.fit()
      }
      el('modes').append(button)
      this.buttons.set(mode, button)
    }
    el('follow').onclick = () => {
      if (this.selected && !this.selected.startsWith('air-')) this.onFollow?.(this.selected)
    }
    el('open-traffic').onclick = () => this.toggle()
    el('exit-map').onclick = () => this.dialog.close()
    el('replay').onclick = () => this.replay(true)
    el('now').onclick = el('clock-mode').onclick = () => this.replay(false)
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
        if (!this.explore && e.pointerType !== 'touch') this.pointer = [e.offsetX, e.offsetY]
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
          const u = (e.offsetX - this.width / 2) / this.scale + this.focus[0],
            v = (e.offsetY - this.height / 2) / this.scale + this.focus[1]
          const x = u * c - v * s,
            z = u * s + v * c
          const pick = this.shots.find((f) => Math.hypot(f.x - x, f.z - z) * this.scale < 7)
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
  toggle(explore = false) {
    if (this.dialog.open) {
      this.dialog.close()
      return
    }
    if (document.pointerLockElement) document.exitPointerLock()
    if (this.explore !== explore) {
      this.filter = undefined
      for (const b of this.buttons.values()) b.setAttribute('aria-pressed', 'false')
      this.fit()
    }
    this.explore = explore
    el('traffic-panel').hidden = explore
    el('walk-panel').hidden = !explore
    el('vehicle').hidden = el('follow').hidden = true
    this.dialog.setAttribute('aria-label', explore ? 'Explore San Francisco' : 'City traffic')
    this.dialog.showModal()
    this.dirty = true
  }
  replay(enable: boolean) {
    this.started = enable ? performance.now() : 0
    this.selected = undefined
    el('replay').setAttribute('aria-pressed', String(enable))
    el('now').setAttribute('aria-pressed', String(!enable))
    el('clock-mode').hidden = !enable
  }
  get simulation() {
    return this.started
  }
  get seconds() {
    return this.started ? simStart + (performance.now() - this.started) / 1000 : Date.now() / 1000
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
    if (this.zoom > 0.5) {
      g.font = '550 11px system-ui'
      g.fillStyle = '#bbced8'
      for (const [name, x, z] of this.net.atlas.labels) {
        if (!labels.has(name) && this.zoom < 2) continue
        label(name.toUpperCase(), ...this.pos(x, z))
      }
    }
    if (this.filter && this.stations.has(this.filter)) {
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
    el('clock').textContent = (this.started ? 'Dec 17, 2026 · ' : '') + time.format(now * 1000)
    const counts = new Map<Mode, string[]>()
    for (const v of this.vehicles) {
      if (!counts.has(v.kind)) counts.set(v.kind, [])
      counts.get(v.kind)!.push(v.source)
    }
    for (const [mode, button] of this.buttons) {
      const list = counts.get(mode) ?? []
      const types = new Set(list)
      const source = types.has('Position')
        ? '511 positions'
        : types.has('Prediction')
          ? 'Live predictions'
          : types.has('ADS-B')
            ? 'ADS-B'
            : ''
      const idle =
        mode === 'air'
          ? this.started
            ? 'Off in replay'
            : fresh(this.net.feeds.air, now, 75)
              ? 'No nearby flights'
              : 'Feed unavailable'
          : 'No current trips'
      button.querySelector('b')!.textContent = String(list.length)
      button.querySelector('small')!.textContent = !list.length
        ? idle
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
      ? 'Timetable replay. Close the map to see the morning cable car at Powell.'
      : this.net.expired.length
        ? 'Schedule dates outside range for ' + this.net.expired.join(', ') + '. Refresh the GTFS files.'
        : observed
          ? 'GPS and aircraft positions are projected between reports.'
          : 'Muni and Caltrain follow timetables when 511 reports are unavailable.'
    el('sources').textContent = note + ' BART positions are estimates between stops.'
  }
  draw(now: number, vehicles: Sample[], player: Point, age: number) {
    if (!this.dialog.open || !this.canvas.clientWidth) return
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
    if (this.filter && !this.selected) {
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
    const hovered = id && vehicles.find((v) => v.id === id)
    if (this.pointer && hovered) this.tip.show(hovered, now, ...this.pointer)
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
      const d = details(picked, now)
      el('vehicle').textContent = [d.badge + ' · ' + d.title, d.subtitle, d.stats, d.source]
        .filter(Boolean)
        .join('\n')
    }
  }
}
