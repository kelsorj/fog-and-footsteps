import type { CityFeeds, RoadEvent } from '../cityFeeds'
import type { Point } from '../geometry'
export const layers = {
  roads: ['Road events', '#ff986c'],
  bikes: ['Bike share', '#b7e268'],
} as const
export type Layer = keyof typeof layers
type Position = (x: number, z: number) => Point
type Snapshot = CityFeeds['data']
const clock = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Los_Angeles',
})
const date = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Los_Angeles',
})
const stamp = (t: number) => clock.format(t * 1000) + ' PT'
export function layerStatus(button: HTMLButtonElement, mode: Layer, live: Snapshot, replay: boolean) {
  const list = live[mode]
  const status =
    mode === 'roads'
      ? live.needKey
        ? '511 key needed'
        : live.partial
          ? 'Partial 511 data'
          : '511 · ' + stamp(live.roadAt)
      : 'Stations · ' + stamp(live.bikeAt ?? 0)
  button.disabled = replay
  button.querySelector('b')!.textContent = replay || !list ? '–' : String(list.length)
  button.querySelector('small')!.textContent = replay
    ? 'Real time only'
    : !list
      ? mode === 'roads' && live.needKey
        ? '511 key needed'
        : 'No current data'
      : status
}

export function midpoint(e: RoadEvent) {
  if (!e.line) return e.points[0]
  const i = Math.floor(e.points.length / 2)
  if (e.points.length % 2) return e.points[i]
  const [x, z] = e.points[i - 1],
    [u, v] = e.points[i]
  return [(x + u) / 2, (z + v) / 2] as Point
}

export function drawLayer(
  g: CanvasRenderingContext2D,
  live: Snapshot,
  mode: Layer | undefined,
  selected: string | undefined,
  pos: Position,
  hits: [number, number, string][],
  zoom: number,
  overlays?: { ferries: boolean; seismic: boolean },
) {
  g.save()
  g.strokeStyle = '#10202c'
  const dot = (p: Point, id: string, color: string, r: number) => {
    const [x, y] = pos(...p)
    if (x < 0 || y < 0 || x > g.canvas.width || y > g.canvas.height) return
    hits.push([x, y, id])
    g.beginPath()
    g.arc(x, y, r, 0, 2 * Math.PI)
    g.fillStyle = color
    g.fill()
    g.lineWidth = 1.25
    g.strokeStyle = '#10202c'
    g.stroke()
    if (id === selected) {
      g.beginPath()
      g.arc(x, y, r + 4, 0, 2 * Math.PI)
      g.strokeStyle = 'white'
      g.lineWidth = 2
      g.stroke()
    }
  }
  if (!mode && overlays?.seismic)
    for (const q of live.quakes ?? []) dot(q.point, 'quake:' + q.at, '#f7bc60', Math.max(3, 2 + q.mag))
  if (!mode && overlays?.ferries) for (const f of live.ferries ?? []) dot(f.point, f.id, '#59effa', 5)
  if (mode === 'bikes') {
    for (const b of live.bikes ?? [])
      dot(
        b.point,
        b.id,
        !b.rent || !b.bikes ? '#ff986c' : !b.returns || !b.docks ? '#84ceff' : layers.bikes[1],
        zoom > 2 ? 6 : 3.8,
      )
  } else {
    for (const r of live.roads ?? []) {
      if (!mode && (!r.active || !['Road closed', 'Collision', 'Incident'].includes(r.kind))) continue
      const color = !r.active
        ? '#b8bdc4'
        : r.kind === 'Detour'
          ? '#62ceff'
          : r.kind === 'Road closed'
            ? '#ff6269'
            : layers.roads[1]
      if (r.line) {
        g.beginPath()
        for (const point of r.points) g.lineTo(...pos(...point))
        g.lineWidth = r.id === selected ? 6 : 3
        g.strokeStyle = color
        g.stroke()
      }
      if (!r.line) for (const end of r.points.slice(1)) dot(end, r.id, color, 4)
      const p = midpoint(r)
      dot(p, r.id, color, mode ? 6 : 4)
      if (mode) {
        const [x, y] = pos(...p)
        g.fillStyle = '#192636'
        g.font = 'bold 10px system-ui'
        g.textAlign = 'center'
        g.fillText(r.kind === 'Road closed' ? '×' : r.kind === 'Detour' ? '↗' : '!', x, y + 3.4)
      }
    }
  }
  g.restore()
}

export function layerDetails(live: Snapshot, id: string) {
  if (id.startsWith('ferry:')) {
    const f = live.ferries?.find((f) => f.id === id)
    if (f)
      return {
        point: f.point,
        lines: [
          'Ferry · ' + f.id.slice(6).split(':').at(-1),
          'Route ' + f.route + ' · 511.org · ' + stamp(f.at),
          routeNotice(live, f.agency, f.route),
        ],
      }
    return
  }
  if (id.startsWith('quake:')) {
    const q = live.quakes?.find((q) => 'quake:' + q.at === id)
    if (q)
      return {
        point: q.point,
        lines: ['M' + q.mag.toFixed(1) + ' · ' + q.place, 'USGS · ' + date.format(q.at * 1000) + ' PT'],
      }
    return
  }
  if (id.startsWith('bike:')) {
    const b = live.bikes?.find((b) => b.id === id)
    if (!b) return
    return {
      point: b.point,
      lines: [
        b.name,
        b.rent
          ? b.bikes + ' bikes available' + (b.electric === undefined ? '' : ' · ' + b.electric + ' electric')
          : 'Rentals paused',
        b.returns ? b.docks + ' open docks' : 'Returns paused',
        'Bike share · ' + stamp(b.at),
      ],
    }
  }
  const r = live.roads?.find((r) => r.id === id)
  if (!r) return
  return {
    point: midpoint(r),
    lines: [
      (r.active ? '' : 'Planned · ') + r.kind + ' · ' + r.road,
      r.detail,
      !r.active && r.start
        ? 'Starts ' + date.format(r.start * 1000) + ' PT'
        : r.end
          ? 'Until ' + date.format(r.end * 1000) + ' PT'
          : '',
      '511.org · ' + stamp(live.roadAt),
    ],
  }
}

export function routeNotice(live: Snapshot, agency: string, route: string) {
  const code = agency + ' ' + route
  const active = live.disruptions?.find((a) => a.routes.includes(code))
  if (!active) return ''
  const summary = active.detail && /alert$/i.test(active.title) ? active.detail : active.title
  return '511 · ' + (summary.length > 120 ? summary.slice(0, 118) + '…' : summary)
}
