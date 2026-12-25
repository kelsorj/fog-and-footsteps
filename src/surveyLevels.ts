import levels from './surveyLevels.json'
import { type Building, type Point, contains } from './geometry'
import type { Part } from './houseDetails'

const sites = new Map(Object.entries(levels))

// Use the same 2023 USGS measurements in flight, the skyline and the survey.
// Guard each replacement against split footprints and future tile changes.
export function measuredHeight(lot: Building, street?: 'Arguello' | 'Lawton' | 'Moraga' | 'Noriega' | 'Ortega' | 'Pacheco' | 'Presidio' | 'Quintara' | 'Rivera') {
  const s = sites.get(lot.id)
  if (s && (!street || s.street === street) && lot.p[0]?.[0] === s.x && lot.p.length === s.vertices) return s.height
}

// Keep the original survey ring for source comparisons. A measured footprint
// may sit off center on that ring, as at the edge of the Rossi ball field.
export function measuredPlan(lot: Building) {
  const site = sites.get(lot.id)
  if (site && 'p' in site && measuredHeight(lot) !== undefined)
    return { ...lot, p: site.p as Point[], top: lot.base + site.height }
}

// Follow actual pieces on a loaded tile. A booth or a ridge should only
// lift the overhead camera where it stands.
const profiles = new WeakMap<Building, Part[]>()
export function recordProfile(lot: Building, parts: Part[]) {
  profiles.set(lot, parts)
  return parts
}

export function measuredRoof(lot: Building, x: number, z: number, outside?: number) {
  const parts = profiles.get(lot)
  if (!parts) return outside ?? lot.top
  let roof = outside ?? lot.base
  for (const part of parts) if (part.top > roof && contains(part.p, x, z)) roof = part.top
  return roof
}
