import type { Point } from './geometry'

const el = (id: string) => document.getElementById(id)!

export function anchorPanel(id: string) {
  const button = el(id)
  const panel = el(button.getAttribute('popovertarget')!)
  const position = () => {
    if (!panel.matches(':popover-open')) return
    const box = button.getBoundingClientRect()
    const top = el('topbar').querySelector('nav')!.getBoundingClientRect().bottom + 8
    const available = innerHeight - top - 12
    panel.style.maxHeight = Math.max(available, Math.min(160, innerHeight - 24)) + 'px'
    panel.style.top = Math.max(12, Math.min(top, innerHeight - panel.offsetHeight - 12)) + 'px'
    panel.style.left = Math.max(12, Math.min(box.left, innerWidth - panel.offsetWidth - 12)) + 'px'
  }
  const observer = new ResizeObserver(position)
  observer.observe(panel)
  observer.observe(el('topbar'))
  panel.addEventListener('toggle', position)
  window.addEventListener('resize', position)
}

type BikeClass = 1 | 2 | 4
export const bikeColors = { 1: '#76f4fc', 2: '#43cfff', 4: '#c399ff' }
type Bikeway = { kind: BikeClass; path: Point[]; x: number; z: number; radius: number }

export class MapLayers {
  traffic = false
  bike = false
  atmosphere = true
  ferries = true
  workZones = true
  seismic = false
  routes: Bikeway[] = []
  private loading = false
  revision = 0

  constructor() {
    anchorPanel('show-layers')
    anchorPanel('help')
    for (const [id, key] of [
      ['traffic-3d', 'traffic'],
      ['bike-lanes', 'bike'],
      ['bay-effects', 'atmosphere'],
      ['live-ferries', 'ferries'],
      ['work-zones', 'workZones'],
      ['recent-quakes', 'seismic'],
    ] as const) {
      try {
        const saved = localStorage.getItem('sf.walk.' + id)
        if (saved !== null) this[key] = saved === 'on'
      } catch {
        /* Use the defaults when storage is disabled. */
      }
      el(id).setAttribute('aria-pressed', String(this[key]))
      el(id).onclick = () => {
        this[key] = !this[key]
        el(id).setAttribute('aria-pressed', String(this[key]))
        this.sync()
        try {
          localStorage.setItem('sf.walk.' + id, this[key] ? 'on' : 'off')
        } catch {
          /* Session only. */
        }
      }
    }
    const legend = el('map-layers').querySelector('.bike-key')!.cloneNode(true) as HTMLElement
    legend.id = 'explore-bike-key'
    el('toggle-bike-map').after(legend)
    el('toggle-bike-map').onclick = () => el('bike-lanes').click()
    this.sync()
  }

  private sync() {
    el('traffic-3d').setAttribute('aria-pressed', String(this.traffic))
    for (const id of ['bike-lanes', 'toggle-bike-map']) el(id).setAttribute('aria-pressed', String(this.bike))
    el('explore-bike-key').hidden = !this.bike
    el('show-layers').classList.toggle('active', this.bike || this.traffic || this.seismic)
    this.revision++
    if (this.bike && !this.routes.length && !this.loading) void this.load()
  }

  private async load() {
    this.loading = true
    const status = el('bike-status')
    status.textContent = 'Loading bike network…'
    try {
      const response = await fetch('./world/bikeways.json', { signal: AbortSignal.timeout(15000) })
      if (!response.ok) throw Error(response.statusText)
      const rows: [BikeClass, Point[]][] = await response.json()
      if (!rows.length) throw Error('Empty bike network')
      this.routes = rows.map(([kind, path]) => {
        const [x, z] = path[0]
        let radius = 0
        for (const [u, v] of path) radius = Math.max(radius, Math.hypot(x - u, z - v))
        return { kind, path, x, z, radius }
      })
      status.textContent = 'SFMTA network · Approximate alignment'
      this.revision++
    } catch {
      this.bike = false
      this.sync()
      status.textContent = 'Bike network unavailable. Switch on to retry.'
    } finally {
      this.loading = false
    }
  }

  draw(g: CanvasRenderingContext2D, scale: number, x: number, z: number, radius: number) {
    if (!this.bike) return
    const paths = { 1: new Path2D(), 2: new Path2D(), 4: new Path2D() }
    for (const line of this.routes) {
      if (Math.abs(x - line.x) > radius + line.radius || Math.abs(z - line.z) > radius + line.radius) continue
      const batch = paths[line.kind]
      batch.moveTo(...line.path[0])
      for (let i = 1; i < line.path.length; i++) batch.lineTo(...line.path[i])
    }
    g.save()
    g.lineJoin = g.lineCap = 'round'
    const width = Math.min(3, 1.3 + scale * 1.5)
    for (const kind of [2, 4, 1] as const) {
      if (kind === 1) g.setLineDash([5 / scale, 4 / scale])
      g.lineWidth = (width + 1.2) / scale
      g.strokeStyle = '#0d2133'
      g.stroke(paths[kind])
      g.lineWidth = width / scale
      g.strokeStyle = bikeColors[kind]
      g.stroke(paths[kind])
    }
    g.restore()
  }
}
