// Same perspective in the street photograph and the live scene. The frame
// has a small upward lens shift to include rooflines without keystoning.
export const frameWidth = 640
export const frameHeight = 400
export const focal = 340
// Apply the same magnification to the source rays and the rendered camera.
// Distant, oblique comparisons need a narrower field than curbside shots.
export function streetFocal(zoom = 1) {
  if (!Number.isFinite(zoom) || zoom < 1 || zoom > 4) throw Error('Invalid street magnification')
  return focal * zoom
}
export const horizon = 240
// A high lens shift can put the center ray behind a one-story home.
// Use the same smaller shift for both sides of a registered comparison.
export const streetHorizon = (lowRise = false) => lowRise ? frameHeight / 2 + 12 : horizon
export type SurveyCamera = { x: number; z: number } & ({ yaw: number; lowRise?: boolean; zoom?: number } | { roofWidth: number })
export type SurveyRender = (camera: SurveyCamera) => Promise<{ image: string; centerBuilding?: string }>

// Inverse of tools/geo.py utm(). The aerial tile is in EPSG:26910, while
// game +x follows California Street from Powell and +z points toward Pine.
export const gridCos = 0.9865620003304955
export const gridSin = 0.16338732969202807
export const aerialWidth = 600
export const aerialHeight = 420
export function roofCamera(east: number, north: number, width: number) {
  const e = east - 552019.5488426968
  const n = north - 4182906.4753574203
  return { x: e * gridCos + n * gridSin, z: e * gridSin - n * gridCos, roofWidth: width }
}

// The lens shift puts the middle of the picture above eye level. If it
// clears a low roof, require two lower rays to agree on the same building.
// Never let a lower ray override a different building at the center.
export function surveyBuilding(pick: (ndcY: number) => string | undefined, lowRise = false) {
  const centerRow = streetHorizon(lowRise)
  const center = pick(0)
  if (center) return center
  const level = pick(1 - (2 * centerRow) / frameHeight)
  const below = 1 - (2 * (centerRow + 20)) / frameHeight
  return level && level === pick(below) ? level : undefined
}

export function alignmentWarning(target: string, center?: string) {
  // Street-side samples are intentionally aimed at a street, not a parcel.
  if (!/^\d{7}(?:\.\d+)?$/.test(target) || target === center) return ''
  return center
    ? `The model view points at building ${center}. Check the location of ${target} or try another angle.`
    : `No building could be identified reliably along the model centerline. Locate ${target} before comparing.`
}
