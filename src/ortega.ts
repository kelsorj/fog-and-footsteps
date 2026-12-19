// Two separate retaining walls on Ortega between 11th Avenue and the crest.
import profiles from './ortegaGrade.json'
import { splitGrade } from './splitGrade'

export const onOrtega = (x: number, z: number) => x > -6045 && x < -5780 && z > 3195 && z < 3500
export const {
  height: ortegaHeight,
  surface: ortegaSurface,
  walls: ortegaWalls,
  clearDivider: clearOrtegaDivider,
} = splitGrade(profiles)
