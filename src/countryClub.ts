import { Wall, roof, type Batch, type Point } from './geometry'
import { railing, shrub } from './houseDetails'

// Country Club at Huntington, Mapillary 425457578485430. Relative heights
// and colours estimated from the street. Preserve the measured footprint.
export function countryClubFront(b: Batch, p: Point[], base: number, top: number, near: boolean) {
  const trim = 0xeeeae2
  const rear: Point = [-8570.38,5575]
  const upper = [p[0],p[1],p[2],rear]
  roof(b,upper,top+1.42,0x635e5b,'roof')
  for (let i=0; i<4; i++) {
    const w = new Wall(b,...upper[i],...upper[(i+1)%4])
    w.face('flat',0xb5b2af,0,top,w.len,1.42)
    w.ledge(0x514e4b,w.len/2,top+1.42,w.len+0.38,0.16,0.55,0.16)
  }
  for (const i of [0,4,5,6,7,8]) {
    const w = new Wall(b,...p[i],...p[(i+1)%p.length])
    const h = i === 0 ? top+1.42 : top
    w.face('flat',i === 0 ? 0xb5b2af : 0xa29b94,0,base,w.len,top-base)
    if (i !== 0) w.ledge(0x534c45,w.len/2,h,w.len,0.18,0.85,0.25)
    if (i === 0 && near) {
      for (let y=h-3.2; y<h; y+=0.18)
        w.face('flat',0x807f80,0,y,w.len,0.016,0.03)
      shrub(w,0.65,1.2,3.9)
    }
    if (i === 6) {
      w.face('flat',0x995e48,0,base,w.len,top-base-3.6,0.02)
      if (near) {
        for (let y=top-3.68;y>base;y-=0.09) w.face('flat',0xc5a894,0,y,w.len,0.012,0.04)
        for (const u of [0.1,5]) shrub(w,u,1.1,3.5)
      }
    }
    if (i !== 0 && i !== 4 && i !== 6) continue
    const width = i===6 ? 3.25 : 1.88
    const height = i===4 ? 2.27 : 1.35
    for (const center of i===0 ? [2.65,6.7] : [i===4 ? 1.14 : 2.68]) {
      if (i===0) {
        const [gx,,gz] = w.pt(center,0)
        const grade = b.at(gx,gz)
        w.face('flat',0x655f5c,center-1.64,grade-0.38,3.28,3.04,0.04)
        w.face('flat',0xe6e2da,center-1.55,grade-0.38,3.1,2.95,0.06)
        if (near) {
          for (let j=0;j<4;j++) {
            w.face('flat',0x575350,center-1.42+j*0.76,grade+2.12,0.55,0.22,0.08)
            w.face('flat',0xb0aaa0,center-1.55,grade+0.52+j*0.49,3.1,0.024,0.08)
          }
          for(const offset of [-1.33,0.94])
            w.face('flat',0x32373a,center+offset,h-2.1,0.39,1.6,0.06)
        }
      }
      const x=center-width/2, y=h-height-0.57
      w.face('flat',trim,x,y,width,height,0.07)
      w.face('flat',0x38424d,x+0.09,y+0.09,width-0.18,height-0.18,0.09)
      if (near) {
        for(let j=1;j<4;j++) w.face('flat',trim,x+j*width/4,y,0.045,height,0.11)
        w.face('flat',trim,x,y+height/2,width,0.035,0.12)
        w.ledge(trim,center,y-0.06,width+0.12,0.11,0.24,0.12)
      }
    }
  }
}

// Two separate Country Club Drive frontages, Mapillary 752831168603034
// and 3983654321729131. Keep the original side walls and roof heights.
export function pairedGarageFront(w: Wall, base: number, top: number, near: boolean, style: 'balcony' | 'cream' | 'gable' | 'peach' | 'porch') {
  const balcony = style === 'balcony'
  const gable = style === 'gable'
  const peach = style === 'peach'
  const porchHouse = style === 'porch'
  const ivory = 0xe7e3dc
  const blue = 0x354463
  const wall = balcony ? 0xbbbdbc : peach ? 0xe1c1ad : porchHouse ? 0xc4bfb1 : 0xe3dbcc
  const mid = w.len / 2
  w.face('flat',wall,0,base,w.len,top-base)
  w.ledge(0x59493e,mid,top,w.len+0.34,0.21,0.98,0.38)
  w.ledge(balcony ? blue : ivory,mid,top-2.88,w.len,0.18,0.64,0.28)
  if (gable) {
    const center = mid / 2
    w.face('flat',0x7c999f,0,top-2.86,w.len,2.86,0.02)
    if (near) for (let j=1;j<19;j++)
      w.face('flat',0x607c84,0,top-j*0.15,w.len,0.018,0.035)
    const peak = w.pt(center,top+1.33,0.28)
    const left = w.pt(0,top,0.28), right = w.pt(mid,top,0.28)
    w.b.triangle('flat',ivory,left,right,peak)
    for (const edge of [left,right]) w.b.rod(0x6f7371,edge,peak,0.13)
    w.face('flat',0x5b7379,center-0.2,top+0.46,0.4,0.4,0.31)
  }
  for (const side of [-1,1]) {
    const u = mid + side * w.len * 0.226
    const door = balcony ? 2.97 : 3.1
    const finish = gable ? 0xe3ebec : peach ? 0xdbc7af : balcony ? 0x898687 : 0xcac3b8
    w.face('flat',0x4f4c49,u-door/2-0.09,base,door+0.18,top-base-3.08,0.03)
    w.face('flat',finish,u-door/2,base,door,top-base-3.18,0.05)
    if (near) for (let i=0;i<4;i++) {
      w.face('flat',0x746e67,u-door/2,top-3.68-i*0.49,door,0.025,0.07)
      if (!balcony && !peach) w.face('flat',0x3b3c42,u-door/2+0.11+i*door/4,top-3.59,0.55,0.29,0.08)
    }
    const porch = balcony && side===1
    const height = porch ? 2.26 : 1.65
    w.face('flat',ivory,u-1.26,top-0.43-height,2.52,height,0.06)
    w.face('flat',0x63717d,u-1.17,top-0.34-height,2.34,height-0.18,0.08)
    for (const dx of [-0.64,0.64]) w.face('flat',ivory,u+dx,top-height-0.43,0.06,height,0.1)
    if (gable) {
      w.ledge(ivory,u,top-2.12,2.86,0.09,0.3,0.14)
      w.ledge(ivory,u,top-0.39,2.86,0.11,0.32,0.14)
      w.face('flat',0x4e747b,u-0.04,base,0.08,top-base-3.18,0.1)
    } else if (porchHouse && side===1) {
      for (const x of [-1.64,1.64]) w.ledge(ivory,u+x,top-1.45,0.12,2.9,0.15,0.44)
      w.ledge(ivory,u,top-2.31,3.38,0.48,0.22,0.44)
    } else if (porch) {
      w.ledge(blue,u,top-2.78,3.8,0.18,1.18,0.55)
      for (const dx of [-1.76,1.76]) w.ledge(blue,u+dx,top-1.42,0.12,2.8,0.12,1.06)
      if (near) railing(w,u,top-2.69,3.54,1.06,blue)
    } else if (near) {
      for (const dx of [-1.64,1.26]) w.face('flat',balcony ? blue : 0xb2aba4,u+dx,top-2.08,0.38,1.65,0.1)
    }
  }
}
