import type { Wall } from './geometry'

const trim = 0x343b43, plaster = 0xd6cbb1

export function brannanReturn(w: Wall, edge: number, base: number, top: number, near: boolean) {
  if (edge === 1 && w.x === 1117.08 && w.z === 1506.71) {
    w.face('flat',trim,0,base,w.len,top-base)
    const span = w.len/3
    for (let i=0;i<3;i++) {
      const x = i*span
      w.face('flat',plaster,x+0.12,8.4,0.41,top-10.3,0.08)
      w.face('flat',plaster,x+1.05,13.32,span-2.1,0.8,0.08)
      for (const [y,h,cols,rows] of [[8.49,4.37,8,7],[14.63,2.35,4,3]]) {
        const width = span-1.4
        w.face('flat',0x758187,x+0.76,y,width,h,0.08)
        if (!near) continue
        for (let j=0;j<=cols;j++) w.face('flat',0x26282b,x+0.72+j*width/cols,y,0.08,h,0.1)
        for (let j=0;j<=rows;j++) w.face('flat',0x26282b,x+0.76,y+j*h/rows,width,0.06,0.1)
      }
    }
    w.ledge(0x26272a,w.len/2,7.65,w.len,1.52,0.22,0.11)
    cornice(w,top)
    return true
  }
  if (edge === 0 && w.x === 1141.5 && w.z === 1541.06) {
    w.face('flat',plaster,0,base,w.len,top-base)
    for (let j=0;j<8;j++) {
      const x = 0.6+j*w.len/8
      w.face('flat',0x434950,x,13.34,4.1,2.67,0.08)
      if (near) for (let k=1;k<4;k++) w.face('flat',trim,x+k,13.34,0.09,2.67,0.11)
    }
    w.ledge(0xbdb198,w.len/2,12.45,w.len,0.44,0.55,0.25)
    w.face('flat',0x665e50,w.len-13,7,6,3.6,0.08)
    return true
  }
  return false
}

function cornice(w: Wall, top: number) {
  w.ledge(plaster,w.len/2,top-0.87,w.len,1.15,0.32,0.15)
  for (const y of [top-1.49,top-0.19]) w.ledge(trim,w.len/2,y,w.len+0.38,0.31,0.61,0.29)
}

export function thirdIndustrial(w: Wall, photo: string, floor: number, top: number) {
  if (photo !== '1462094381499666' || w.x !== 1102.36 || w.z !== 1517.85) return false
  w.face('0004051-2',[1.34,1.31,1.24],0,floor-0.22,w.len,top-floor-1.24,0.07,[0,0.035,1,1])
  cornice(w,top)
  w.ledge(trim,w.len*0.564,floor+3.65,4.42,0.14,1.15,0.56)
  return true
}
