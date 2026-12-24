import type { Building, Point } from './geometry'

export function isVistaNorth(lot: Building) {
  return lot.id === '0003629' && lot.p.length === 20 && lot.p[0][0] === 962.06
}

// Use the whole podium as the planting exclusion, including the open walks.
// The source ring follows the projecting balconies above Jackson.
export const vistaArcade = { x: 936.34, z: -392.06, pitch: 6.09 }
export function vistaDeck(): Point[] {
  const { x, z, pitch } = vistaArcade
  const span = 5 * pitch + 0.52
  return [
    [x - 0.52, z - 0.52],
    [x - 0.52, z + span],
    [x + span, z + span],
    [x + span, z - 0.52],
  ]
}
