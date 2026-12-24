import type { Elevation } from './geometry'

// East sidewalk, Pacific to Jackson. The coarse relief averaged the low
// courtyard behind the retaining wall into the shop entrances. USGS 2023
// class 2 returns at the road and storefront, every 5 m heading south.
// Carry the shop floor under the recessed thresholds only on the final
// seven rows. Leave the lower courtyard and the two crossings in place.
const levels = [
  [28.43, 28.42],
  [28.53, 28.59],
  [28.7, 28.8],
  [28.88, 29.01],
  [29.1, 29.24],
  [29.3, 29.47],
  [29.5, 29.72],
  [29.72, 29.92],
  [29.91, 30.1],
  [30.09, 30.32],
  [30.3, 30.53],
  [30.5, 30.78, 30.78],
  [30.74, 31.04, 31.04],
  [30.95, 31.18, 31.18],
  [31.14, 31.4, 31.4],
  [31.33, 31.54, 31.62],
  [31.53, 31.76, 31.76],
  [31.71, 31.89, 31.48],
]

export function stocktonGrade(t: Elevation) {
  const [west, north, width, , step] = t.info
  if (step !== 5 || west > 150 || north > -495 || west + t.width < 160 || north + t.depth < -410) return
  const start = ((-495 - north) / step) * width + (150 - west) / step
  levels.forEach((row, i) => t.values.set(row, start + i * width))
}
