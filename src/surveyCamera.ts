// Same perspective in the street photograph and the live scene. The frame
// has a small upward lens shift to include rooflines without keystoning.
export const frameWidth = 640
export const frameHeight = 400
export const focal = 340
export const horizon = 240
export type SurveyCamera = { x: number; z: number; yaw: number }
export type SurveyRender = (camera: SurveyCamera) => Promise<{ image: string; centerBuilding?: string }>

// The lens shift puts the middle of the picture above eye level. If it
// clears a low roof, require two lower rays to agree on the same building.
// Never let a lower ray override a different building at the center.
export function surveyBuilding(pick: (ndcY: number) => string | undefined) {
  const center = pick(0)
  if (center) return center
  const level = pick(1 - (2 * horizon) / frameHeight)
  const below = 1 - (2 * (horizon + 20)) / frameHeight
  return level && level === pick(below) ? level : undefined
}

export function alignmentWarning(target: string, center?: string) {
  // Street-side samples are intentionally aimed at a street, not a parcel.
  if (!/^\d{7}(?:\.\d+)?$/.test(target) || target === center) return ''
  return center
    ? `The model view points at building ${center}. Check the location of ${target} or try another angle.`
    : `No building could be identified reliably along the model centerline. Locate ${target} before comparing.`
}
