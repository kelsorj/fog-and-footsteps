import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { type Part, shell, point } from './houseDetails'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

// Both original photo sheets include traffic. Use geometry and one small
// lettering sheet instead of projecting parked cars onto the storefront.
export function townsendStore(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0005523' || p.length !== 4 || p[3][0] !== 1200.77 || p[3][1] !== 1653.25) return
  const parts: Part[] = []
  const red = 0x973f39, dark = 0x322f30, ochre = 0xd6a56e
  shell(b,parts,p,6.12,13.63,ochre)
  const sheet = 'third-townsend-store'
  if (near) {
    artwork(b,sheet,1024,256,g => {
      g.fillStyle='#1a2026'
      g.fillRect(0,0,1024,64)
      g.fillStyle='#f4ebd8'
      g.textAlign='center'
      g.font='bold 51px Arial'
      g.fillText('3RD & TOWNSEND CORNER STORE',512,51)
      g.fillStyle='#d9482c'
      g.fillRect(0,64,1024,192)
      g.fillStyle='#201e22'
      g.fillRect(323,64,259,192)
      g.font='italic bold 144px Arial'
      g.fillText('RESILI',162,213,309)
      g.fillStyle='#fff3de'
      g.fillText('ENT',452,213,236)
      g.fillStyle='#261d22'
      g.font='italic bold 85px Georgia'
      g.fillText('San Francisco',802,189,425)
      g.fillRect(593,204,419,6)
    })
    owned.push(b.materials[sheet] as MeshLambertMaterial)
  }
  for (const i of [2,3]) {
    const w = new Wall(b,...p[i],...p[(i+1)%4])
    const street = i === 2
    const step = w.len/(street ? 3 : 5)
    const y = b.at(...point(w,w.len/2,0.4))
    const x = street ? 2*step : 0
    w.face('flat',0x924836,0,6.14,w.len,10.17-6.14,0.04)
    w.ledge(0x9e543f,w.len/2,13.37,w.len,0.37,0.74,0.31)
    w.ledge(dark,w.len/2,13.13,w.len,0.12,0.77,0.32)
    for (let j=0;j<=(street ? 3 : 5);j++)
      w.ledge(red,j*step,11.88,0.47,3.77,0.53,0.21)
    w.face('flat',dark,x+0.56,y,step-1.12,2.68,0.09)
    if (near) {
      const clear = step-1.52
      w.face('flat',0x354451,x+0.76,y+0.83,clear,1.54,0.13)
      w.face('flat',0x596369,x+0.76,y+1.97,clear,0.4,0.14)
      for (let k=0;k<=4;k++) w.face('flat',dark,x+0.73+k*clear/4,y+0.8,0.074,1.61,0.17)
      w.ledge(0x654336,x+step/2,y+0.79,clear+0.29,0.12,0.32,0.19)
      if (street) {
        w.face('flat',0x283338,x+0.76,y,1.35,2.39,0.37)
        w.ledge(0xa49986,x+1.87,y+1.13,0.055,0.44,0.08,0.42)
      }
    }
    w.ledge(red,x+step/2,9.68,step-0.4,0.27,0.72,0.34)
    w.face(near ? sheet : 'flat',near ? 0xffffff : dark,x+0.38,10.68,step-0.76,0.59,0.15,[0,0.75,1,1])
    if (street) {
      for (let j=0;j<2;j++) {
        const left = j*step
        w.face('flat',0x253337,left+0.18,y,step-0.36,12.97-y,0.08)
        w.face('flat',0x435056,left+0.23,y+0.6,step-0.46,1.89,0.095)
        w.ledge(red,left+0.11,9.83,0.39,7.32,0.48,0.19)
        if (near) for (let k=1;k<6;k++) w.face('flat',dark,left+k*step/6,y,0.094,12.95-y,0.12)
      }
    } else {
      w.face(near ? sheet : 'flat',near ? 0xffffff : 0xc5452d,step,y-0.08,3*step,10.19-y,0.1,[0,0,1,0.75])
      w.ledge(0xb98861,2.5*step,10.21,3*step,0.18,0.46,0.18)
      w.face('flat',0x806a64,4*step+0.19,y-0.1,step-0.38,11.71-y,0.11)
      w.ledge(0xcebaa5,4.5*step,11.83,step,0.66,0.54,0.21)
      w.face('flat',dark,3.5*step-0.48,10.67,0.96,1.45,0.09)
      if (near) {
        for (let j=1;j<=2;j++) {
          w.face('flat',0x896444,j*step+0.85,10.74,step-1.7,2.03,0.08)
          w.face('flat',0xc49369,j*step+0.96,10.83,step-1.92,1.85,0.09)
        }
        for (let j=0;j<19;j++) w.face('flat',0x705e5a,4*step+0.19,y+j*0.22,step-0.38,0.034,0.13)
        for (const side of [-1,1]) w.ledge(0xa49683,4*step+side*0.32,10.92,0.065,6.55,0.07,0.58)
        for (let j=0;j<17;j++) w.ledge(0xa49683,4*step,7.86+j*0.38,0.69,0.05,0.07,0.58)
      }
    }
  }
  return recordProfile(lot,parts)
}
