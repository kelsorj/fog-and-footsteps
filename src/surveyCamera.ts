// Same perspective in the street photograph and the live scene. The frame
// has a small upward lens shift to include rooflines without keystoning.
export const frameWidth = 640
export const frameHeight = 400
export const focal = 340
export const horizon = 240
export type SurveyCamera = { x: number; z: number; yaw: number }
export type SurveyRender = (camera: SurveyCamera) => Promise<string>
