import { Group, type Object3D } from 'three'
import { Batch, type Point } from './geometry'

// NOAA heights are metres relative to mean sea level. The game has a shallow
// artificial seabed at -0.60 and fixed landings as low as +1.64. Bound only
// the rendered sea to that range. The instrument still reports the raw reading.
export function renderedTide(metres: number) {
  return Number.isFinite(metres) ? Math.max(-0.5, Math.min(1.4, metres)) : 0
}

export class HarborTide {
  level = 0
  private updates = new Set<(height: number) => void>()

  set(metres: number) {
    const level = renderedTide(metres)
    if (this.level !== level) {
      this.level = level
      for (const update of this.updates) update(level)
    }
    return level
  }

  follow(update: (height: number) => void) {
    update(this.level)
    this.updates.add(update)
    return () => this.updates.delete(update)
  }

  float(group: Object3D) {
    const base = group.position.y
    return this.follow((height) => {
      group.position.y = base + height
    })
  }

  // A shear changes the slope of the entire gangway, including its rails.
  // The bank stays fixed and the opposite end tracks the float exactly.
  gangway(parent: Object3D, batch: Batch, bank: Point, berth: Point) {
    const group = new Group()
    group.name = 'Tidal gangway'
    batch.build(group)
    parent.add(group)
    const dx = berth[0] - bank[0],
      dz = berth[1] - bank[1]
    const length2 = dx * dx + dz * dz
    group.matrixAutoUpdate = false
    this.follow((height) => {
      const a = (dx * height) / length2,
        b = (dz * height) / length2
      group.matrix.set(1, 0, 0, 0, a, 1, b, -a * bank[0] - b * bank[1], 0, 0, 1, 0, 0, 0, 0, 1)
      group.matrixWorldNeedsUpdate = true
    })
  }
}
