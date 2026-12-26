import type { Batch } from './geometry'

// Bay Wheels station_information, Second at Townsend. The 2023 laser
// returns place the rack in the parking lane, 17–43 m south of Townsend.
export const townsendStation = 'bike:ba25987f-399d-49ce-9354-52785e48ea13'
export const rackSize = 39
const dx = -0.586, dz = -0.81
const yaw = -Math.atan2(dz, dx)

export function townsendSlot(i: number) {
  const s = 42.65 - i * 0.66
  return { x: 1422.06 - s * dx - 6.52 * dz, z: 1510.91 - s * dz + 6.52 * dx, yaw }
}

// Permanent hardware is visible in the survey and with live data off.
// StreetActivity adds only bicycles here, using the same station positions.
export function townsendRack(b: Batch) {
  for (let i = 0; i < rackSize; i++) {
    const { x, z } = townsendSlot(i)
    const y = b.at(x, z) + 0.035
    const u = x + 0.51 * dz, v = z - 0.51 * dx
    b.box(0x363d44, u, y + 0.05, v, 0.66, 0.1, 0.56, yaw)
    b.box(0x555d64, u, y + 0.36, v, 0.23, 0.66, 0.25, yaw)
    b.box(0x232d34, u, y + 0.68, v, 0.24, 0.2, 0.4, yaw)
    b.box(0xa2bc60, u, y + 0.79, v, 0.19, 0.03, 0.2, yaw)
  }
  const { x, z } = townsendSlot(rackSize)
  const y = b.at(x, z)
  b.box(0x293740, x, y + 1.08, z, 0.28, 2.16, 0.52, yaw)
  b.box(0x1b78a9, x, y + 1.95, z, 0.31, 0.48, 0.54, yaw)
  b.box(0xbfd7dd, x, y + 1.33, z, 0.3, 0.37, 0.38, yaw)
}
