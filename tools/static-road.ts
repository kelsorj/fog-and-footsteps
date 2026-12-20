import type { Traffic } from '../src/traffic'

// Synchronous walker ticks advance no simulation time for nearby vehicles.
// During a road geometry check a frozen vehicle can block the entire lane.
// Restore the schedule before the next frame, even if the walk throws.
export function staticRoad<T>({ street, samples }: Traffic, walk: () => T): T {
  street.set([])
  try {
    return walk()
  } finally {
    street.set(samples, true)
  }
}
