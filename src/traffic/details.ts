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

const lineColors: Record<string, string> = {
  Yellow: '#ffdf19',
  Red: '#ff3931',
  Green: '#29cf77',
  Blue: '#258cff',
  Orange: '#ff9534',
}
const cableLines: Record<string, string> = { CA: 'CALIFORNIA', PM: 'POWELL & MASON', PH: 'POWELL & HYDE' }
const clean = (s: string) =>
  s
    .replace(/\x60/g, "'")
    .replace(/\s\+\s/g, ' & ')
    .trim()
    .toUpperCase()

export function trainNumber(s: Sample) {
  return s.kind === 'caltrain' ? /^caltrain-M?(\d+)$/.exec(s.id)?.[1] : undefined
}

// Keep short turns. Multiple trips on the same line can have different terminals.
export function headsign(s: Sample) {
  const name = clean(s.routeName ?? '')
  const to = clean(s.destination)
  const route = clean(s.route)
  if (s.kind === 'bart') {
    const line = s.route.split('-')[0]
    // GTFS separates via points with spaces around the slash. Keep the
    // slashes within station names such as Dublin/Pleasanton intact.
    const stop = to
      .split(' / ')
      .at(-1)!
      .replace(/ \(CALTRAIN TRANSFER PLATFORM\)/, '')
      .replace(/SAN FRANCISCO (INT'L|INTERNATIONAL) AIRPORT/, 'SFO')
    return { code: '', title: stop || clean(line), detail: '', color: lineColors[line] }
  }
  if (s.kind === 'caltrain')
    return {
      code: trainNumber(s) ?? '',
      title: to || route,
      detail: to ? route.replace(/ (WEEKDAY|WEEKEND)$/, '') : '',
    }
  if (s.kind === 'cable')
    return { code: '', title: cableLines[route] || name || route, detail: to === name ? '' : to }
  if (s.kind === 'tram' && route === 'F') return { code: route, title: to || name, detail: '' }
  const title = name || to
  return { code: route, title, detail: title === to ? '' : to }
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
  const number = trainNumber(s) || s.vehicleId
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
    this.showDetails(details(s, now), info[s.kind][1], x, y)
  }
  showDetails(d: ReturnType<typeof details>, color: string, x: number, y: number) {
    const set = (node: HTMLElement, text: string) => {
      if (node.textContent !== text) node.textContent = text
      node.hidden = !text
    }
    set(this.badge, d.badge)
    set(this.title, d.title)
    set(this.subtitle, d.subtitle)
    set(this.stats, d.stats)
    set(this.source, d.source)
    this.card.style.setProperty('--accent', color)
    this.card.hidden = false
    const place = (cursor: number, size: number, limit: number) =>
      Math.max(8, cursor + size + 26 > limit ? cursor - size - 18 : cursor + 18)
    this.card.style.left = place(x, this.card.offsetWidth, this.parent.clientWidth) + 'px'
    this.card.style.top = place(y, this.card.offsetHeight, this.parent.clientHeight) + 'px'
  }
}
