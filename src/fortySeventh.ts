import type { Wall } from './geometry'
import { arch, garage, hip, panel, windowPane } from './houseDetails'
import { balcony } from './rowHouse'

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

// East side, bhousel 578349093324087 and 316605766522225.
export function eastPair(w: Wall, base: number, top: number, near: boolean, red: boolean) {
  const [x,,z] = w.pt(w.len/2,0)
  const floor = w.b.at(x,z)
  const paint = red ? 0xe7d9d2 : 0x668598
  const trim = red ? 0x922538 : 0xf3eee5
  const left = w.len * .24, right = w.len * .75
  w.face('flat',paint,0,base-1,w.len,top-base+1,.01)
  w.ledge(paint,right,top-1.52,w.len/2,3.04,.46,.22)
  garage(w,left,floor,red ? 2.69 : 2.95,trim,red)
  const width = red ? 1.49 : 2.23
  w.face('flat',0x28262a,right-width/2,floor-.19,width,2.54,.045)
  for (const u of [left,right]) {
    const depth = u === right ? .46 : .03
    windowPane(w,u,top-2.39,1.89,1.79,red ? 3 : 2,depth,trim)
    if (red) w.ledge(trim,u,top-.47,2.21,.12,.29,depth+.09)
    else for (const sign of [-1,1]) {
      const center = u + sign*1.21
      w.ledge(trim,center,top-1.49,.47,1.82,.08,depth+.06)
      if (near) for (let j=0;j<9;j++)
        w.ledge(0xc7c5c4,center,top-2.27+j*.19,.39,.085,.04,depth+.12)
    }
  }
  if (red) balcony(panel(w,w.len/2,w.len,.46),2.6,top-2.39,trim,true)
  if (!near) return
  for (let i=0;i<=9;i++)
    w.ledge(0x514952,right-width/2+i*width/9,floor+1.15,.04,2.3,.05,.095)
}

// The two front walls of 0045086 meet across a short return.
export function creamFront(w: Wall, base: number, top: number, near: boolean, edge: number) {
  const paint = 0xded6ba, trim = 0x60463c
  w.face('flat', paint, 0, base - 1, w.len, top - base + 1, .01)
  if (edge === 7) return
  const entry = edge === 8
  const mid = w.len / 2
  const [x,,z] = w.pt(mid, 0)
  const floor = w.b.at(x,z)
  hip(w, w.len, 4.2, top, entry ? .86 : .69, 0x906d55, true)
  if (entry) {
    w.face('flat', 0x43362f, mid - .74, floor - .25, 1.48, 2.62, .04)
    w.ledge(paint, mid, top - 1.56, w.len, 3.12, .48, .22)
    windowPane(w, mid, top - 2.59, 1.93, 2.08, 3, .48, trim)
    balcony(panel(w, 0, w.len, .47), 2.42, top - 2.64, trim, false)
  } else {
    garage(w, 1.92, floor, 2.73, 0xb6b7b4, false)
    windowPane(w, 1.92, floor + 1.34, 2.59, .47, 2, .13, 0x999c9b)
    windowPane(w, 1.92, top - 2.31, 1.94, 1.68, 2, .035, trim)
    w.ledge(trim, 1.92, top - 2.38, 2.23, .11, .26, .13)
    if (near) for (let j = 0; j < 9; j++)
      w.ledge(paint, w.len - .23, top - .21 - j * .32, .46, .29, .14, .09)
  }
}
