import { paintMcLaren } from './mclaren'
import { bernalWalk, paintBernal } from './bernal'
import { paintSutro } from './mountSutro'
import { workingOutlines } from './workingPiers'
import { coveWater } from './pier70'
import { paintKezar } from './kezarSite'
import type { CityWorld } from './world'
import { cx, cz, shore, palaceLots, hall, supports } from './palaceSite'
import type { Point } from './geometry'
import type { Traffic } from './traffic'
import type { Atlas, Sample } from './traffic/service'

const element = (id: string) => document.getElementById(id)!
const storage = 'sf.walk.inset'
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
type Segment = { a: Point; b: Point; name: string; major: boolean }
const full = Math.PI * 2
const course = new Path2D('M0 -12 L9 9 L0 5 L-9 9 Z')
const colors = {
  bus: '#8ec9ff',
  tram: '#e5b2ff',
  bart: '#73e4cd',
  caltrain: '#ff9785',
  cable: '#ffc26a',
  air: '#ffffff',
}
const cell = (x: number, z: number) => Math.floor(x / 250) + '_' + Math.floor(z / 250)

export class Inset {
  private hud = element('hud')
  private frame = element('inset')
  private canvas = element('inset-map') as HTMLCanvasElement
  private dragHint = this.canvas.title
  private pointer?: { x: number; y: number; u: number; v: number }
  hover?: { x: number; y: number; sample: Sample }
  private g = this.canvas.getContext('2d')!
  private layer = document.createElement('canvas')
  private land = new Path2D()
  private segments = new Map<string, Segment[]>()
  private x = Infinity
  private z = Infinity
  private width = 0
  private height = 0
  private scale = 1
  private level = 1
  private ratio = 1
  private next = 0
  private count = 0
  private dragging?: { id: number; ox: number; oy: number }
  private corner = 'br'
  private cos: number
  private sin: number
  constructor(
    private world: CityWorld,
    private traffic: Traffic,
    private rotation: number,
  ) {
    this.cos = Math.cos(rotation)
    this.sin = Math.sin(rotation)
    this.index(traffic.net.atlas)
    try {
      const [corner, level] = (localStorage.getItem(storage) ?? '').split(',')
      if (/^[tb][lr]$/.test(corner)) this.corner = corner
      if ([0, 1, 2, 3].includes(+level)) this.level = +level
    } catch {
      /* Storage is optional. */
    }
    this.dock(this.corner)
    this.bind()
  }
  private index(atlas: Atlas) {
    for (const ring of atlas.land) {
      this.land.moveTo(...ring[0])
      for (const p of ring) this.land.lineTo(...p)
      this.land.closePath()
    }
    atlas.streets.forEach((path, k) => {
      const name = atlas.names?.[k] ?? ''
      if (bernalWalk(name, path)) return
      const major = / (St|Ave|Blvd|Dr|Way|Rd|Hwy)$/.test(name) || /Broadway|Embarcadero/.test(name)
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1],
          b = path[j]
        const road = { a, b, name, major }
        const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 170) || 1
        let prev = ''
        for (let i = 0; i <= n; i++) {
          const key = cell(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)
          if (key === prev) continue
          if (!this.segments.has(key)) this.segments.set(key, [])
          this.segments.get(key)!.push(road)
          prev = key
        }
      }
    })
  }
  private clearHover = () => {
    this.pointer = this.hover = undefined
    this.canvas.title = this.dragHint
  }
  private dock(corner: string) {
    this.clearHover()
    this.corner = this.hud.dataset.inset = corner
    this.dragging = undefined
    this.frame.removeAttribute('style')
    this.frame.classList.remove('moving')
    this.canvas.setAttribute(
      'aria-label',
      'Street map, ' +
        (corner[0] === 't' ? 'top' : 'bottom') +
        ' ' +
        (corner[1] === 'l' ? 'left' : 'right') +
        '. Drag or use arrow keys to move to a corner.',
    )
    try {
      localStorage.setItem(storage, corner + ',' + this.level)
    } catch {
      /* Private session. */
    }
    ;(element('inset-in') as HTMLButtonElement).disabled = this.level === 3
    ;(element('inset-out') as HTMLButtonElement).disabled = this.level === 0
  }
  private bind() {
    const c = this.canvas,
      f = this.frame
    const zoom = (d: number) => {
      if (this.dragging) return
      this.level = clamp(this.level + d, 0, 3)
      this.width = 0
      this.dock(this.corner)
    }
    element('inset-in').onclick = () => zoom(1)
    element('inset-out').onclick = () => zoom(-1)
    c.onwheel = (e) => {
      e.preventDefault()
      zoom(e.deltaY < 0 ? 1 : -1)
    }
    c.onkeydown = (e) => {
      const [v, h] = this.corner
      const dest: Record<string, string> = {
        ArrowUp: 't' + h,
        ArrowDown: 'b' + h,
        ArrowLeft: v + 'l',
        ArrowRight: v + 'r',
      }
      if (dest[e.code] || ['+', '-', '='].includes(e.key)) {
        e.preventDefault()
        e.stopPropagation()
        if (dest[e.code]) this.dock(dest[e.code])
        else zoom(e.key === '-' ? -1 : 1)
      }
    }
    c.onpointerleave = this.clearHover
    window.addEventListener('blur', this.clearHover)
    c.onpointerdown = (e) => {
      this.clearHover()
      if (this.dragging || e.button !== 0) return
      e.preventDefault()
      const r = f.getBoundingClientRect()
      this.dragging = { id: e.pointerId, ox: e.clientX - r.left, oy: e.clientY - r.top }
      c.setPointerCapture(e.pointerId)
      f.classList.add('moving')
    }
    c.onpointermove = (e) => {
      const d = this.dragging
      if (!d && e.pointerType !== 'touch')
        this.pointer = { x: e.clientX, y: e.clientY, u: e.offsetX, v: e.offsetY }
      if (!d || d.id !== e.pointerId) return
      const left = clamp(e.clientX - d.ox, 0, innerWidth - f.offsetWidth)
      const top = clamp(e.clientY - d.oy, 0, innerHeight - f.offsetHeight)
      f.style.inset = top + 'px auto auto ' + left + 'px'
    }
    c.onpointerup = (e) => {
      if (this.dragging?.id !== e.pointerId) return
      const rect = f.getBoundingClientRect()
      this.dock(
        (rect.top + rect.height / 2 < innerHeight / 2 ? 't' : 'b') +
          (rect.left + rect.width / 2 < innerWidth / 2 ? 'l' : 'r'),
      )
    }
    c.onlostpointercapture = c.onpointercancel = () => {
      if (this.dragging) this.dock(this.corner)
    }
    window.addEventListener('resize', () => this.dock(this.corner))
  }
  private pos(x: number, z: number): Point {
    const u = x - this.x,
      v = z - this.z
    return [
      this.width / 2 + (u * this.cos + v * this.sin) * this.scale,
      this.height / 2 + (v * this.cos - u * this.sin) * this.scale,
    ]
  }
  street(x: number, z: number) {
    let nearest = 45 ** 2,
      found = ''
    const i = Math.floor(x / 250),
      j = Math.floor(z / 250)
    for (let u = i - 1; u <= i + 1; u++)
      for (let v = j - 1; v <= j + 1; v++)
        for (const { a, b, name } of this.segments.get(u + '_' + v) ?? []) {
          if (!name) continue
          const dx = b[0] - a[0],
            dz = b[1] - a[1]
          const f = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx ** 2 + dz ** 2 || 1), 0, 1)
          const d = (x - a[0] - dx * f) ** 2 + (z - a[1] - dz * f) ** 2
          if (d < nearest) {
            found = name
            nearest = d
          }
        }
    return found
  }
  private background(x: number, z: number) {
    this.x = x
    this.z = z
    this.count = this.world.loaded.size
    const { width: w, height: h, scale: s, ratio } = this
    const g = this.layer.getContext('2d')!
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    g.fillStyle = '#1b4d64'
    g.fillRect(0, 0, w, h)
    g.save()
    g.translate(w / 2, h / 2)
    g.rotate(-this.rotation)
    g.scale(s, s)
    g.translate(-x, -z)
    g.fillStyle = '#1a2b36'
    g.fill(this.land)
    const draw = (p: Point[]) => {
      g.moveTo(...p[0])
      for (let i = 1; i < p.length; i++) g.lineTo(...p[i])
    }
    const r = Math.hypot(w, h) / 2 / s
    if (Math.hypot(x + 670, z + 2050) < r + 270) {
      for (const p of Object.values(this.world.land.spaces.data.harbor.piers)) {
        g.beginPath()
        draw(p)
        g.fill()
      }
    }
    for (const p of workingOutlines) {
      if (Math.hypot(x - p[0][0], z - p[0][1]) > r + 65) continue
      g.beginPath()
      draw(p)
      g.fill()
    }
    this.world.land.islands.paint(g, x - r, z - r, 2 * r, 2 * r, true)
    this.world.waterfront.inset(g, x, z, r)
    const roads = new Set<Segment>()
    for (let i = Math.floor((x - r - 170) / 250); i <= Math.floor((x + r + 170) / 250); i++)
      for (let j = Math.floor((z - r - 170) / 250); j <= Math.floor((z + r + 170) / 250); j++) {
        const key = i + '_' + j
        for (const a of this.segments.get(key) ?? []) roads.add(a)
        const data = this.world.loaded.get(key)?.data
        if (!data) continue
        g.fillStyle = '#26584d'
        for (const p of data.p) {
          g.beginPath()
          draw(p)
          g.fill()
        }
        this.world.land.spaces.paint(g, i * 250, j * 250, true)
        g.fillStyle = '#293d48'
        g.beginPath()
        for (const b of data.b) {
          if (palaceLots.has(b.id) && b.id !== hall) continue
          draw(b.p)
          g.closePath()
        }
        g.fill()
      }
    if (Math.hypot(x - 1450, z - 3440) < r + 130) {
      const yard = this.world.land.spaces.data.yard
      g.fillStyle = '#476159'
      for (const p of [yard.beach, yard.slip]) {
        g.beginPath()
        draw(p)
        g.fill()
      }
      g.fillStyle = '#1b4d64'
      g.fill(coveWater(yard.shore))
    }
    paintMcLaren(g, x - r, z - r, 2 * r, 2 * r, true)
    paintBernal(g, x - r, z - r, 2 * r, 2 * r, true)
    paintSutro(g, x - r, z - r, 2 * r, 2 * r, true)
    this.world.land.waterMap(g, x - r, z - r, r * 2, r * 2, true)
    paintKezar(g, x - r, z - r, r * 2, r * 2, true)
    if (Math.hypot(x - cx, z - cz) < r + 170) {
      g.save()
      g.translate(cx, cz)
      g.beginPath()
      draw(shore)
      g.closePath()
      g.fillStyle = '#1b4d64'
      g.fill()
      g.strokeStyle = '#509096'
      g.lineWidth = 1.8
      g.stroke()
      g.fillStyle = '#b19674'
      for (const p of supports) {
        g.save()
        g.translate(p.x, p.z)
        g.rotate(-p.yaw)
        g.fillRect(-p.w / 2, -p.d / 2, p.w, p.d)
        g.restore()
      }
      g.restore()
    }
    if (Math.hypot(x + 155, z) < 900) {
      g.fillStyle = '#293d48'
      g.beginPath()
      for (const b of this.world.cores) {
        draw(b.p)
        g.closePath()
      }
      g.fill()
    }
    const minor = new Path2D(),
      major = new Path2D()
    for (const road of roads) {
      const path = road.major ? major : minor
      path.moveTo(...road.a)
      path.lineTo(...road.b)
    }
    g.lineCap = 'round'
    for (const [path, size, fill] of [
      [major, 15, '#152731'],
      [minor, 5, '#405462'],
      [major, 12, '#526775'],
    ] as const) {
      g.strokeStyle = fill
      g.lineWidth = clamp(size * s, 2, 19) / s
      g.stroke(path)
    }
    g.restore()
    this.labels(g, roads)
    const metres = s >= 1 ? 25 : s >= 0.5 ? 50 : 100
    const y = h - 12
    g.lineWidth = 1.5
    g.strokeStyle = '#d0e2e7'
    g.beginPath()
    g.moveTo(13, y - 4)
    g.lineTo(13, y)
    g.lineTo(13 + metres * s, y)
    g.lineTo(13 + metres * s, y - 4)
    g.stroke()
    g.font = '600 10px system-ui'
    g.textAlign = 'left'
    g.fillStyle = '#e0edf0'
    g.fillText(metres + ' m', 14, y - 11)
  }
  private labels(g: CanvasRenderingContext2D, roads: Set<Segment>) {
    const { width: w, height: h } = this
    const ranked = []
    for (const { a, b, name, major } of roads) {
      if (!name || /^(Unnamed|Unknown)| (Ramp|Tunl)$/.test(name)) continue
      const [x, y] = this.pos(...a),
        [u, v] = this.pos(...b)
      const len = Math.hypot(u - x, v - y)
      if (len < 24) continue
      let angle = Math.atan2(v - y, u - x)
      if (Math.abs(angle) > Math.PI / 2) angle -= Math.sign(angle) * Math.PI
      const dx = (u - x) / len,
        dy = (v - y) / len
      const near = clamp((w / 2 - x) * dx + (h / 2 - y) * dy, 0, len)
      const dist = Math.hypot(x + near * dx - w / 2, y + near * dy - h / 2)
      if (dist > Math.hypot(w, h) / 2) continue
      ranked.push({ x, y, dx, dy, len, angle, name, major, near, score: dist + (major ? 0 : 112) })
    }
    ranked.sort((a, b) => a.score - b.score)
    const labels = new Set<string>(),
      occupied: Point[] = []
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.strokeStyle = '#172733'
    g.lineWidth = 3.2
    for (const road of ranked) {
      const { name, major, len, angle, dx, dy } = road
      if (labels.has(name)) continue
      g.font = (major ? '600 11' : '500 10') + 'px system-ui'
      const length = g.measureText(name).width
      if (length > len + 22) continue
      for (const mid of [
        len / 2,
        road.near - length / 2 - 22,
        road.near + length / 2 + 22,
        len * 0.32,
        len * 0.68,
      ]) {
        if (mid < length / 2 - 11 || mid > len - length / 2 + 11) continue
        const x = road.x + mid * dx,
          y = road.y + mid * dy
        const spots: Point[] = []
        let free = true
        for (let j = 0, n = Math.ceil(length / 6); j <= n; j++) {
          const u = x + (j / n - 0.5) * length * dx,
            v = y + (j / n - 0.5) * length * dy
          if (
            u < 11 ||
            v < 13 ||
            u > w - 11 ||
            v > h - 13 ||
            Math.hypot(u - w / 2, v - h / 2) < 22 ||
            (u < 65 && v > h - 34) ||
            (u > w - 44 && v < 43) ||
            (u > w - 66 && v > h - 38) ||
            (Math.abs(u - w / 2) < 24 && v < 22) ||
            occupied.some(([a, b]) => (a - u) ** 2 + (b - v) ** 2 < 17 ** 2)
          ) {
            free = false
            break
          }
          spots.push([u, v])
        }
        if (!free) continue
        occupied.push(...spots)
        labels.add(name)
        g.save()
        g.translate(x, y)
        g.rotate(angle)
        g.strokeText(name, 0, 0)
        g.fillStyle = major ? '#f4f6f5' : '#bed1dc'
        g.fillText(name, 0, 0)
        g.restore()
        break
      }
    }
    this.canvas.dataset.streets = [...labels].join(', ')
  }
  draw(stamp: number, x: number, z: number, yaw: number) {
    if (stamp < this.next || this.traffic.map.dialog.open) return
    this.next = stamp + 55
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight,
      ratio = Math.min(2, window.devicePixelRatio || 1)
    if (!w || !h) return
    if (w !== this.width || h !== this.height || this.ratio !== ratio) {
      this.ratio = ratio
      this.width = w
      this.height = h
      this.canvas.width = this.layer.width = Math.round(w * ratio)
      this.canvas.height = this.layer.height = Math.round(h * ratio)
      this.scale = w / [760, 445, 305, 195][this.level]
      this.x = Infinity
    }
    if (Math.hypot(x - this.x, z - this.z) * this.scale > 1 || this.count !== this.world.loaded.size)
      this.background(x, z)
    const g = this.g
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    g.drawImage(this.layer, 0, 0, w, h)
    this.hover = undefined
    let radius = 9
    const pointer = this.pointer
    for (const v of this.traffic.samples) {
      if (v.kind === 'air' || v.kind === 'bart' || Math.abs(v.x - x) > 550 || Math.abs(v.z - z) > 550)
        continue
      const [u, t] = this.pos(v.x, v.z)
      if (u < 5 || t < 5 || u > w - 5 || t > h - 5 || Math.hypot(u - w / 2, t - h / 2) < 13) continue
      if (pointer) {
        const distance = Math.hypot(u - pointer.u, t - pointer.v)
        if (distance < radius) {
          radius = distance
          this.hover = { x: pointer.x, y: pointer.y, sample: v }
        }
      }
      g.fillStyle = colors[v.kind]
      g.strokeStyle = '#112331'
      g.lineWidth = 1.4
      g.beginPath()
      g.arc(u, t, 3.6, 0, full)
      g.fill()
      g.stroke()
    }
    if (pointer) this.canvas.title = this.hover ? '' : this.dragHint
    g.save()
    g.translate(w / 2, h / 2)
    g.rotate(yaw - this.rotation + Math.PI / 2)
    const vision = g.createRadialGradient(0, 0, 0, 0, 0, 57)
    vision.addColorStop(0, '#65ffdb80')
    vision.addColorStop(1, '#65ffdb00')
    g.fillStyle = vision
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, 57, -2.17, -0.97)
    g.fill()
    g.lineJoin = 'round'
    g.shadowBlur = 6
    g.shadowColor = '#07151f'
    g.fillStyle = '#62f9cf'
    g.strokeStyle = '#111d28'
    g.lineWidth = 5
    g.stroke(course)
    g.strokeStyle = 'white'
    g.lineWidth = 1.8
    g.stroke(course)
    g.fill(course)
    g.restore()
  }
}
