import type { Mode, Sample } from './service'

export const info: Record<Mode, [string, string]> = {
  bus: ['Buses & trolleybuses', '#77baf6'],
  tram: ['Streetcars & Metro', '#e29cf8'],
  cable: ['Cable cars', '#ffb153'],
  caltrain: ['Caltrain', '#ff6e66'],
  bart: ['BART', '#50dfc3'],
  air: ['Aircraft', '#f7f7ec'],
}

const trolley = new Set([
  '1',
  '1X',
  '5',
  '5R',
  '6',
  '14',
  '14R',
  '22',
  '24',
  '30',
  '31',
  '33',
  '41',
  '45',
  '49',
])
export function trolleybus(route: string) {
  return trolley.has(route)
}
function service(s: Sample) {
  switch (s.kind) {
    case 'bus':
      return trolleybus(s.route) ? 'Muni trolleybus' : 'Muni bus'
    case 'tram':
      return s.route === 'F' ? 'Muni streetcar' : 'Muni Metro'
    case 'cable':
      return 'Cable car'
    case 'bart':
      return 'BART'
    case 'caltrain':
      return 'Caltrain'
    case 'air':
      return 'Aircraft'
  }
}

export function details(s: Sample, now: number) {
  const age = s.at === undefined ? '' : ' · ' + Math.max(0, Math.round(now - s.at)) + 's ago'
  if (s.kind === 'air') {
    const identity = s.callsign || s.registration || s.id.slice(4).toUpperCase()
    const type = [s.aircraftType, s.registration !== identity && s.registration].filter(Boolean).join(' · ')
    const feet = Math.round(s.altitude! / 0.3048).toLocaleString('en-US')
    const track =
      s.heading === undefined ? '' : ' · ' + String(Math.round(s.heading) % 360).padStart(3, '0') + '°'
    return {
      badge: 'Aircraft',
      title: identity,
      subtitle: type,
      stats: feet + ' ft · ' + Math.round(s.speed / 0.514444) + ' kt' + track,
      source: 'ADS-B' + age,
    }
  }
  const source =
    s.source === 'Position' ? '511 position' : s.source === 'Prediction' ? 'Arrival estimate' : 'Timetable'
  const speed = s.source === 'Position' ? s.reportedSpeed : s.speed
  const mph =
    speed === undefined ? '' : Math.round(speed * 2.237) + ' mph' + (s.source === 'Position' ? '' : ' est.')
  // The modified weekday calendar prefixes the same train numbers with M.
  const number = (s.kind === 'caltrain' && /^caltrain-M?(\d+)$/.exec(s.id)?.[1]) || s.vehicleId
  return {
    badge: s.route,
    title: service(s),
    subtitle: s.destination ? 'To ' + s.destination : '',
    stats: s.next ? 'Next · ' + s.next : '',
    source: [source + age, number && '#' + number, mph].filter(Boolean).join(' · '),
  }
}

// The traffic dialog is in the browser's top layer, so each view owns its own card.
export class VehicleTip {
  private card = document.createElement('div')
  private badge = document.createElement('b')
  private title = document.createElement('strong')
  private subtitle = document.createElement('div')
  private stats = document.createElement('div')
  private source = document.createElement('small')
  private readonly parent: HTMLElement
  constructor(parent: HTMLElement) {
    this.parent = parent
    const head = document.createElement('div')
    head.append(this.badge, this.title)
    this.card.className = 'vehicle-tip'
    this.card.setAttribute('role', 'tooltip')
    this.card.append(head, this.subtitle, this.stats, this.source)
    this.hide()
    parent.append(this.card)
  }
  hide() {
    this.card.hidden = true
  }
  show(s: Sample, now: number, x: number, y: number) {
    const d = details(s, now)
    const set = (node: HTMLElement, text: string) => {
      if (node.textContent !== text) node.textContent = text
      node.hidden = !text
    }
    set(this.badge, d.badge)
    set(this.title, d.title)
    set(this.subtitle, d.subtitle)
    set(this.stats, d.stats)
    set(this.source, d.source)
    this.card.style.setProperty('--accent', info[s.kind][1])
    this.card.hidden = false
    const place = (cursor: number, size: number, limit: number) =>
      Math.max(8, cursor + size + 26 > limit ? cursor - size - 18 : cursor + 18)
    this.card.style.left = place(x, this.card.offsetWidth, this.parent.clientWidth) + 'px'
    this.card.style.top = place(y, this.card.offsetHeight, this.parent.clientHeight) + 'px'
  }
}
