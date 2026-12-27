import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { shell, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

// August 2025 Brannan panoramas and B23 roof planes. These three lots
// are indexed to Varney Place even though their entrances face Brannan.
export function varneyFronts(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  if (lot.id==='0003446') return cornerLofts(b,lot,near)
  const hall=lot.id==='0033316', shop=lot.id==='0046862'
  if (!hall && !shop && lot.id!=='0007304') return
  const p=lot.p, i=hall ? 2 : shop ? 3 : 0
  if (p.length!==4 || p[i][0] !== (hall ? 1138.82 : shop ? 1133.66 : 1117.3)) return
  const w=new Wall(b,...p[i],...p[(i+1)%4])
  const parts: Part[]=[]
  const frame=0x303a40, blue=0x465769, trim=0xd2caba
  const top=hall ? 16.51 : shop ? 16.72 : 19.54
  shell(b,parts,p,8,top,hall ? 0xcac1a8 : shop ? 0x828888 : blue)
  const pane=(x:number,y:number,width:number,h:number,n:number,color=frame)=>{
    w.face('flat',0x54616a,x,y,width,h,0.08)
    if (!near) return
    for(let j=0;j<=n;j++) w.face('flat',color,x+j*width/n,y,0.048,h,0.11)
    for(let j=0;j<=4;j++) w.face('flat',color,x,y+j*h/4,width,0.044,0.12)
  }
  if (hall) {
    for (const x of [0.52,4.04]) pane(x,13.56,3.45,2.08,10,trim)
    w.face('flat',0x344d43,2.55,11.02,w.len-2.55,0.13,0.14)
    w.face('flat',frame,3.57,11.84,1.11,0.39,0.15)
    pane(0.61,9.96,1.98,2.84,3,trim)
    w.face('flat',frame,1.12,9.98,0.91,2.08,0.16)
    w.ledge(trim,0.24,16.73,0.54,0.72,0.29,0.08)
    w.face('flat',frame,0.14,16.53,0.22,0.41,0.26)
  } else {
    const mid=shop ? 3.26 : 7.85
    if (shop) {
      w.face('flat',0x6b7888,0,9,w.len,top-9,0.03)
      pane(0.52,13.88,w.len-1.04,2.09,9)
      w.face('flat',frame,0.52,12.9,w.len-1.04,0.61,0.09)
      w.face('flat',0x354c76,0.75,9.76,1.11,2.54,0.1)
      w.face('flat',frame,2.15,10.56,1.53,1.99,0.1)
      w.face('flat',0x925b3b,3.81,10.56,2.09,1.99,0.1)
      w.face('flat',0xc79666,3.81,11.48,2.09,0.09,0.14)
      w.ledge(blue,mid,16.69,w.len,0.17,0.48,0.17)
    } else {
      const split=14.45
      w.face('flat',0x96a19b,split,9,w.len-split,top-9,0.04)
      for(let j=0;j<3;j++) pane(split+0.55+1.67*j,13.78,1.32,2.06,3)
      pane(split+1.13,10,3.23,2.61,6)
      w.face('flat',frame,split+1.16,9.46,0.89,3.13,0.15)
      w.ledge(frame,split+2.79,16.54,5.57,0.18,0.54,0.22)
      w.face('flat',0xb34d47,0,18.72,split,0.57,0.08)
      w.ledge(frame,split/2,15.38,split,0.2,0.34,0.15)
      w.face('flat',frame,0.68,9.25,3.71,3.68,0.1)
      w.ledge(blue,2.54,11.04,0.07,3.55,0.14,0.16)
      for (const u of [4.67,9.51,12.02]) pane(u,10.08,2.13,1.61,12)
      for (let j=0;j<5;j++) pane(0.95+j*2.77,16.02,1.58,2.38,4)
      for (let j=0;j<5;j++) {
        const x=4.6+j*1.98
        pane(x,13.28,1.29,1.14,3)
        w.ledge(frame,x+0.65,14.47,1.55,0.14,0.3,0.13)
      }
      w.face('flat',frame,mid-0.63,9.49,1.26,2.87,0.1)
      w.face('flat',0x637082,mid-0.54,9.52,1.08,2.45,0.14)
      w.face('flat',trim,13.43,9.77,0.93,2.49,0.12)
      if(near) {
        w.ledge(frame,8.44,15.86,4.51,0.13,1.18,0.62)
        w.ledge(frame,8.44,16.86,4.51,0.06,0.06,1.17)
        for(let j=0;j<=16;j++) w.ledge(frame,6.2+j*0.28,16.36,0.035,1,0.04,1.17)
      }
    }
    if(near) {
      const label=shop ? '370' : '380'
      const key=artwork(b,'varney-'+label,128,64,g=>{
        g.fillStyle=shop ? '#ede4d7' : '#19191b'
        g.font='bold 48px Arial'
        g.textAlign='center'
        g.fillText(label,64,50)
      })
      owned.push(b.materials[key] as MeshLambertMaterial)
      if (!shop) {
        const pair=artwork(b,'varney-pair',512,64,g=>{
          g.fillStyle='#d5d3c8'
          g.font='42px Arial'
          g.fillText('374',6,49)
          g.fillText('372',431,49)
        })
        owned.push(b.materials[pair] as MeshLambertMaterial)
        w.face(pair,0xffffff,14.55,12.1,5.41,0.67,0.26,[0,0,1,1])
      }
      w.face(key,0xffffff,shop ? 0.87 : mid-0.42,shop ? 12.43 : 12.44,0.84,0.42,0.25,[0,0,1,1])
    }
  }
  return recordProfile(lot,parts)
}

// Brannan and Third, from both public faces in the August 2025 panoramas.
function cornerLofts(b: Batch, lot: Building, near: boolean) {
  const p=lot.p, parts: Part[]=[]
  if (p.length!==12 || p[11][0]!==1087.68) return
  const sand=0xc5b99f, gold=0xc5a467, steel=0x384554
  shell(b,parts,p,lot.base,lot.top,sand)
  const glass=(w:Wall,x:number,y:number,width:number,h:number,n:number,door=false)=>{
    w.face('flat',door ? 0x273039 : 0x8196a1,x,y,width,h,0.09)
    if (!near) return
    for(let i=0;i<=n;i++) w.face('flat',door ? steel : 0xc1c6c3,x+i*width/n,y,0.065,h,0.13)
    const rows=door ? 5 : 3
    for(let j=0;j<=rows;j++) w.face('flat',door ? steel : 0xc1c6c3,x,y+h*j/rows,width,0.06,0.14)
  }
  const front=new Wall(b,...p[11],...p[0])
  const bay=front.len/6
  for(let i=0;i<6;i++){
    const x=i*bay
    if(i>=4) front.face('flat',0x455970,x,14.6,bay,lot.top-14.6,0.03)
    if (near) front.face('flat',gold,x,8.5,0.83,lot.top-8.5,0.06)
    for(const y of [15,19]) glass(front,x+1.28,y,bay-1.84,3.2,4)
    const garage=i===1 || i===4
    if(garage) glass(front,x+0.94,lot.base,bay-1.1,11.78-lot.base,4,true)
    glass(front,x+1.28,garage ? 12.6 : 10.4,bay-1.84,garage ? 1.32 : 3.43,4)
  }
  for(const i of [2,10]){
    const side=new Wall(b,...p[i],...p[i+1])
    for(const y of [10.4,15,19]) glass(side,1,y,side.len-2,3.2,6)
    side.face('flat',gold,0,8.5,0.8,lot.top-8.5,0.05)
  }
  const entry=new Wall(b,...p[6],...p[7])
  entry.face('flat',steel,0,8,entry.len,lot.top-8,0.04)
  glass(entry,0.14,lot.base,entry.len-0.28,12.6-lot.base,2,true)
  if (near) entry.ledge(steel,0,12.65,entry.len,0.21,1.22,0.06)
  return recordProfile(lot,parts)
}
