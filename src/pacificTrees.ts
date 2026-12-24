import type { Point } from './geometry'

// Both 2022 directions and the 2023 return strip show open pavement at
// the Larkin entry despite two undated trees in the planting inventory.
// Keep the small trees flanking the three garage aprons in the curb strip.
export function pacificTrees(points: Point[]): Point[] {
  return points
    .filter(([x, z]) => z !== -506.7 || (x !== -860.3 && x !== -856.9))
    .map(([x, z]): Point => {
      if (x === -846.7 && z === -506.7) return [-846.05, -506.35]
      if (x === -839.2 && z === -506.7) return [-839.65, -506.36]
      return [x, z]
    })
}

export function pacificCanopies(limits: Map<string, number>) {
  limits.set('-846.05,-506.35', 0.66)
  limits.set('-839.65,-506.36', 0.53)
  limits.set('-831.1,-506.4', 0.59)
  limits.set('-766.2,-506.7', 0.8)
}
