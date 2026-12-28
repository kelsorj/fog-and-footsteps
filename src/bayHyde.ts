import type { Batch } from './geometry'

// Estimated from both Hyde approaches and both Bay approaches.
// Each far-side pole serves the two intersecting traffic phases.
export const bayPoles = [
  { x: -725.1, z: -1539.1, dx: -1, dz: -1 },
  { x: -744.4, z: -1559.1, dx: 1, dz: 1 },
  { x: -725.1, z: -1559.1, dx: -1, dz: 1 },
  { x: -744.4, z: -1539.1, dx: 1, dz: -1 },
]

export function baySignals(b: Batch) {
  for (const { x, z, dx, dz } of bayPoles) {
    const y = b.at(x, z)
    const tall = dx === dz
    b.post(0x515453, x, y, z, tall ? 7.8 : 5.1, 0.16)
    b.post(0x494946, x, y, z, 0.6, 0.32)
    if (tall) {
      b.rod(0x575956, [x,y+7.7,z], [x,y+8.35,z+dz*2.7], 0.09)
      b.box(0x62625b, x, y+8.35, z+dz*2.7, 0.35, 0.14, 0.83)
    }
    b.box(0x242c28, x+dx*0.22, y+4, z, 0.4, 1.39, 0.48)
    b.box(0x242c28, x, y+4, z+dz*0.22, 0.48, 1.39, 0.4)
    for (const h of [3.56,4,4.44]) {
      b.rod(0x151a18, [x+dx*0.4,y+h,z], [x+dx*0.45,y+h,z], 0.34)
      b.box(0x202622, x+dx*0.54, y+h+0.18, z, 0.3, 0.04, 0.37)
      b.rod(0x151a18, [x,y+h,z+dz*0.4], [x,y+h,z+dz*0.45], 0.34)
      b.box(0x202622, x, y+h+0.18, z+dz*0.54, 0.37, 0.04, 0.3)
    }
    b.box(0x292d2b, x, y+2.6, z+dz*0.29, 0.47, 0.52, 0.46)
  }
}
