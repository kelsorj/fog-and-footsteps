import type { Building, Elevation, Point } from './geometry'
import survey from './skyline.json' with { type: 'json' }

// Plan centers are in local metres. The separate, quantized centers in the
// survey identify the old oriented boxes in the binary city overview.
export const sites = {
  salesforce: { id: '0000548', name: 'Salesforce Tower', x: 1027, z: 416, height: 326.1 },
  transamerica: { id: '0000687', name: 'Transamerica Pyramid', x: 610.5, z: -254.8, height: 260 },
  coit: { id: '0006230', name: 'Coit Tower', x: 471, z: -1087, height: 55.47 },
  fremont: { id: '0003335', name: '181 Fremont', x: 1166, z: 442, height: 246.9 },
  california: { id: '0000769', name: '555 California', x: 471.8, z: 68, height: 237.4 },
  center: { id: '0000518', name: '345 California', x: 768, z: 60, height: 211.8 },
  rincon: { id: '0000534', name: 'One Rincon Hill', x: 1381, z: 915, height: 184.4 },
}
export type Site = (typeof sites)[keyof typeof sites]
const custom = new Map<string, Site>(Object.values(sites).map((s) => [s.id, s]))
// Two parcels under 181 Fremont. The three former excavation pits along
// the transit center now have an elevated deck, open at street level.
// One and Four Embarcadero Center are part of the four-block model.
const cleared = new Set(['0000909', '0000633', '0007679', '0000060', '0001035', '0001104'])
export function replacesFacade(id: string) {
  return id === '0000866' || custom.has(id) || cleared.has(id)
}
export const skylineLots = new Set(survey.map((b) => b.id))
const code = (x: number, z: number) => x * 4 * 65536 + z * 4
const proxies = new Set(survey.map((b) => code(b.x, b.z)))
export function skylineProxy(x: number, z: number) {
  return x > 0 && x < 1750 && z > -1200 && z < 1240 && proxies.has(code(x, z))
}

export const market = 0.625
export function transform(x: number, z: number, yaw: number, u: number, v: number): Point {
  return [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)]
}
export function rectangle(x: number, z: number, w: number, d: number, yaw = 0): Point[] {
  return [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ].map(([a, b]) => transform(x, z, yaw, (a * w) / 2, (b * d) / 2))
}

// Interpolate between a rounded square at Mission Street and an almost
// circular crown. Evenly spaced angles avoid pinching the corner panels.
export function salesforceRing(t: number, offset = 0): Point[] {
  const n = 4.5 - 2.38 * t * t
  const r = 25.5 - 1.5 * t - 6.5 * t * t + offset
  return Array.from({ length: 64 }, (_, i) => {
    const a = (-i * Math.PI) / 32,
      c = Math.cos(a),
      s = Math.sin(a)
    const scale = r / (Math.abs(c) ** n + Math.abs(s) ** n) ** (1 / n)
    return transform(sites.salesforce.x, sites.salesforce.z, market, c * scale, s * scale)
  })
}
export type Tower = Building & { site?: Site; peak: number; street: number; plant: number[] }
export function skylinePlan(terrain: Pick<Elevation, 'at'>) {
  const lots = new Map<string, Tower>()
  for (const b of survey) {
    if (cleared.has(b.id)) continue
    const site = custom.get(b.id)
    let p = b.p as Point[]
    if (site === sites.salesforce) p = salesforceRing(0)
    if (site === sites.fremont) p = rectangle(site.x, site.z, 29, 29, market)
    if (site === sites.transamerica) p = rectangle(site.x, site.z, 53, 53)
    if (site === sites.coit) p = rectangle(site.x, site.z, 20, 20, 0.104)
    const elevations = p.map(([x, z]) => terrain.at(x, z))
    const street = site ? terrain.at(site.x, site.z) : elevations.reduce((a, b) => a + b, 0) / p.length
    const roof = street + (site?.height ?? b.height)
    // A nearby antenna or crane can return a very high first pulse. Limit
    // unverified roof plant to a small part of the measured tower height.
    const peak = site ? roof : Math.max(roof, Math.min(b.peak, roof + Math.min(23, b.height * 0.16)))
    lots.set(b.id, {
      id: b.id,
      p,
      site,
      street,
      plant: b.plant,
      base: Math.min(...elevations) - 2,
      top: peak,
      peak: peak - roof,
    })
  }
  return lots
}

// North entrance at Pioneer Park. Generate the same stair treads for Rapier
// and the visible model, including the landing at the top.
export function entranceSteps(street: number) {
  const { x, z } = sites.coit
  return Array.from({ length: 22 }, (_, i): [number, number, number, number, number, number, number] => {
    const [a, c] = transform(x, z, 0.104, 0, -10.46 - i * 0.88)
    return [a, street - 0.17 - i * 0.192, c, 8.4, 0.86, 0.88, 0.104]
  })
}
