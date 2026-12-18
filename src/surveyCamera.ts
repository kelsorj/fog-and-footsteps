// Same perspective in the street photograph and the live scene. The frame
// has a small upward lens shift to include rooflines without keystoning.
export const frameWidth = 640
export const frameHeight = 400
export const focal = 340
export const horizon = 240
export type SurveyCamera = { x: number; z: number; yaw: number }
export type SurveyRender = (camera: SurveyCamera) => Promise<{ image: string; centerBuilding?: string }>

export function alignmentWarning(target: string, center?: string) {
  // Street-side samples are intentionally aimed at a street, not a parcel.
  if (!/^\d{7}(?:\.\d+)?$/.test(target) || target === center) return ''
  return center
    ? `The center of the model view hits building ${center}. Check the location of ${target} or try another angle.`
    : `No building was identified at the center of the model view. Locate ${target} before comparing.`
}
