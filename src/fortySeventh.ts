import type { Wall } from './geometry'
import { arch, garage } from './houseDetails'

// West side of 47th Avenue. bhousel 316005516820335 and 369702814421529.
export function fortySeventh(w: Wall, base: number, top: number, near: boolean, gable: boolean) {
  const white = 0xece9e4, tile = 0x99533a
  const [x,,z] = w.pt(w.len/2,0)
  const ground = w.b.at(x,z)
  w.face('flat',gable ? 0xdbd9d6 : 0xdad8c3,0,base,w.len,top-base)
  if (gable) {
    const mid = 3.12
    const peak = w.pt(mid,top+0.93,0.36)
    const left = w.pt(0.89,top,0.36), right = w.pt(5.35,top,0.36)
    w.b.triangle('flat',white,left,right,peak)
    for (const edge of [left,right]) w.b.rod(tile,edge,peak,0.19)
    w.ledge(white,mid,top-1.61,4.46,3.22,0.38,0.17)
    for (const u of [0.54,5.66]) {
      w.ledge(0xd1cfcb,u,top-1.32,0.75,4.28,0.42,0.11)
      w.ledge(white,u,top+0.82,0.94,0.22,0.61,0.14)
    }
    arch(w,mid,top-2.87,1.46,2,0.54,0.42,white,0x657280)
    for (const dx of [-0.71,0.71]) w.ledge(white,mid+dx,top-1.72,0.15,2.31,0.11,0.5)
    w.ledge(white,mid,top-2.89,3.08,0.1,0.28,0.52)
    garage(w,mid,ground,3.05,0xcac6c2,false)
    arch(w,6.57,ground-0.1,0.63,2.36,0.59,0.09,0xb5a496,0x312d2a)
    w.ledge(tile,6.57,ground+3.16,1.49,0.17,0.37,0.2)
    if (near) {
      for (let i=-4;i<=4;i++) w.ledge(0x514642,6.57+i*0.13,ground+1.22,0.035,2.45,0.05,0.16)
      for (const u of [1.06,5.23]) {
        for (const d of [0.82,2.26,3.7]) w.ledge(tile,u,ground+0.38,0.16,0.85,0.16,d)
        for (const h of [0.26,0.72]) w.ledge(tile,u,ground+h,0.12,0.12,3,2.25)
      }
    }
    return
  }
  if (near) for (let y=top-0.17;y>base;y-=0.2)
    w.face('flat',0xaea995,0,y,w.len,0.017,0.015)
  garage(w,5.95,ground,2.73,white,false)
  w.face('flat',0x323139,1.55,ground-0.2,1.36,2.56,0.07)
  for (const [u,width] of [[2.21,1.48],[5.94,2.04]]) {
    w.face('flat',0x414a55,u-width/2,top-2.77,width,1.93,0.08)
    w.ledge(white,u,top-1.8,0.055,1.93,0.09,0.14)
    w.ledge(white,u,top-2.77,width+0.13,0.09,0.14,0.14)
    if (near) {
      w.b.post(0x574439,...w.pt(1.02+(u>4?2.76:0),ground,1.04),1.86,0.16)
      for (let j=0;j<3;j++)
        w.b.solid('crown',0x344628,...w.pt(1.02+(u>4?2.76:0),ground+1.63+j*0.44,1.04),2.05-j*0.35,0.65,1.19)
    }
  }
}
