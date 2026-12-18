import survey from './unitySurvey.json' with { type: 'json' }
import type { Point } from './geometry'
export const origin = survey.origin as Point
export const [a, b] = survey.axis
export const ways: Record<string, Point[]> = Object.fromEntries(
  Object.entries(survey.ways).map(([key, points]) => [key, points.map(([u, v]): Point => [u, v])]),
)
export const plazaOutline = ways[660088933]
export const terminalDrive = ways[222619426]
export const platformLanes = [
  [660001487, 680796538],
  [660001478, 680796537],
  [660001488, 680796536],
].map(([lane, exit]) => [...ways[lane], ...ways[exit].slice(1)])
export function oceanPoint([u, v]: Point): Point {
  return [origin[0] + a * u - b * v, origin[1] + b * u + a * v]
}

export function terminalOpenings(cut: (from: Point, to: Point, r: number) => void) {
  cut(oceanPoint(terminalDrive[0]), oceanPoint(terminalDrive[2]), 8.2)
  for (const lane of platformLanes) cut(oceanPoint(lane.at(-2)!), oceanPoint(lane.at(-1)!), 2.4)
}
