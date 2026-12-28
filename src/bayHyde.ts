import type { Batch } from './geometry'

// Far-side poles estimated from the two Bay Street panoramas.
export const bayPoles = [
  { x: -726.8, z: -1541, facing: -1 },
  { x: -742.7, z: -1557.2, facing: 1 },
]

export function baySignals(b: Batch) {
  for (const {x,z,facing} of bayPoles) {
    const y = b.at(x,z)
    b.post(0x515453,x,y,z,7.8,0.16)
    b.post(0x494946,x,y,z,0.6,0.32)
    b.rod(0x575956,[x,y+7.7,z],[x,y+8.35,z+facing*2.7],0.09)
    b.box(0x62625b,x,y+8.35,z+facing*2.7,0.35,0.14,0.83)
    b.box(0x242c28,x+facing*0.22,y+4,z,0.4,1.39,0.48)
    for (const h of [3.56,4,4.44]) {
      b.rod(0x151a18,[x+facing*0.4,y+h,z],[x+facing*0.45,y+h,z],0.34)
      b.box(0x202622,x+facing*0.54,y+h+0.18,z,0.3,0.04,0.37)
    }
    b.box(0x292d2b,x,y+2.6,z+facing*0.29,0.47,0.52,0.46)
  }
}
