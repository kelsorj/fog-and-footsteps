import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { shell, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

// August 2025 Brannan panoramas and B23 roof planes. These three lots
// are indexed to Varney Place even though their entrances face Brannan.
export function varneyFronts(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  if (lot.id==='0001270' || lot.id==='0001081') return thirdIndustrial(b,lot,near)
  if (lot.id==='0035580' || lot.id==='0022641') return localTap(b,lot,near,owned)
  if (lot.id==='0003387' || lot.id==='0000949') return southBrannan(b,lot,near)
  if (lot.id==='0001274' || lot.id==='0016827' || lot.id==='0002778') return thirdRow(b,lot,near)
  if (lot.id==='0027442' || lot.id==='0030230' || lot.id==='0032909') return ritchRow(b,lot,near)
  if (lot.id==='0007274') return kinoko(b,lot,near,owned)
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

// Third and Brannan, August 18 and 20, 2025. One sign atlas per near tile.
function kinoko(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p=lot.p, parts: Part[]=[]
  if (p.length!==10 || p[8][0]!==1048.51) return
  const ink=0x17191f, trim=0xc9ced0
  shell(b,parts,p,lot.base,lot.top,0xb9bfbd)
  let sign=''
  if (near) {
    sign=artwork(b,'brannan-kinoko',512,128,g=>{
      g.fillStyle='#17191f'
      g.fillRect(0,0,512,128)
      g.textAlign='center'
      g.fillStyle='white'
      g.font='bold 52px sans-serif'
      g.fillText('kinoko',256,51)
      g.font='bold 32px sans-serif'
      g.fillText('DIVINE YOGA STUDIO',256,111)
    })
    owned.push(b.materials[sign] as MeshLambertMaterial)
  }
  for(const i of [8,9]){
    const w=new Wall(b,...p[i],...p[(i+1)%10]), front=i===8
    w.face('flat',0x69777e,0,lot.base,w.len,11.05-lot.base,0.03)
    w.face('flat',ink,0,lot.base,w.len,7.96-lot.base,0.05)
    for(const y of [10.96,14.5]) w.face('flat',ink,0,y,w.len,0.17,0.07)
    const centers=front ? [1.92,5.86,10.05,13.09,15.8,18.48,21.63] : [2.18,5.67,9.28,13.27,17.1,21.26]
    for(const [j,x] of centers.entries()){
      const width=front && j>=3 && j<=5 ? 1.04 : 2.82
      w.face('flat',0x87959e,x-width/2,12,width,1.65,0.06)
      if(!near) continue
      for(let k=0;k<=3;k++) w.face('flat',trim,x-width/2+k*width/3,12,0.05,1.65,0.09)
      if(front && j<3) w.ledge(0x878a88,x+0.75,12,0.58,0.39,0.42,0.1)
    }
    if(front) w.face('flat',ink,0.38,lot.base,4.19,10.13-lot.base,0.1)
    const bays=front ? [[5.72,1.2],[7,6.32],[13.55,4.5],[18.42,4.54]] : [[0.18,4.66],[5.1,4.72],[10,4.4],[14.7,4.2],[19.15,4.55]]
    for(const [x,width] of bays){
      const yoga=front && x===7, door=width<2 || (!front && x===10)
      const y=door ? lot.base : 8.36
      w.face('flat',trim,x+0.11,y,width-0.22,10.1-y,0.08)
      w.face('flat',door ? 0x38474d : 0x253339,x+0.19,y+0.06,width-0.38,9.98-y,0.1)
      if(yoga) for(const offset of [3,4.9]) w.face('flat',0x37464b,x+offset,lot.base,1.02,10-lot.base,0.14)
      if(!near) continue
      w.ledge(ink,x+width/2,10.435,width,0.95,0.84,0.45)
      if(width>2 && (front || x<19)) w.face(sign,0xffffff,x,9.98,width,0.91,0.88,[0,yoga ? 0 : 0.5,1,yoga ? 0.5 : 1])
    }
  }
  return recordProfile(lot,parts)
}

// August 2025 Brannan and Ritch panoramas. B23 roof samples five metres
// behind the street wall show a taller middle volume behind the navy front.
function ritchRow(b: Batch,lot: Building,near: boolean) {
  const east=lot.id==='0027442', middle=lot.id==='0030230'
  const p=lot.p, i=middle ? 3 : 2, parts:Part[]=[]
  if(p.length!==4 || p[i][0] !== (east ? 1041.21 : middle ? 1034.16 : 1027.67)) return
  const navy=0x34405a, frame=0x171e29, top=middle ? 19.72 : 16.81
  shell(b,parts,p,lot.base,top,navy)
  const front=new Wall(b,...p[i],...p[(i+1)%4])
  const windowBay=(w:Wall,x:number,y:number,width:number,h:number)=>{
    w.face('flat',frame,x,y,width,h,0.05)
    if(!near) return
    w.face('flat',y>11 ? 0x8896a2 : 0x364552,x+0.11,y+0.12,width-0.22,h-0.26,0.08)
    w.face('flat',frame,x,y+h*0.67,width,0.09,0.11)
    w.face('flat',frame,x+width/2,y,0.065,h*0.67,0.11)
  }
  front.face('flat',0x252e41,0,top-0.26,front.len,0.22,0.05)
  if(east || middle){
    for(let j=0;j<4;j++){
      const x=0.48+j*front.len/4
      windowBay(front,x,12.53,1.36,2.48)
      if(middle) windowBay(front,x,16.38,1.36,2.18)
    }
    for(const x of (east ? [0.42,1.95,4.06] : [3.02,4.25,6.03,7.26])) windowBay(front,x,7.65,1.05,3.52)
    if(east){
      windowBay(front,5.88,lot.base,2.36,4.45)
      for(let j=0;j<16;j++){
        const x=(j+0.5)/8-1
        front.face('flat',frame,5.88+j*0.1475,lot.base+4.45,0.148,1.16*Math.sqrt(1-x*x),0.07)
      }
    }
  } else {
    const side=new Wall(b,...p[1],...p[2])
    for(const x of [3,5.1,7.2,9.3,17.42]) windowBay(side,x,12.42,1.54,2.63)
    windowBay(side,17.42,lot.base,2.85,4.94)
    windowBay(side,8.4,7.7,2.02,3.63)
    side.face('flat',frame,2.86,lot.base,3.72,5.5,0.06)
    if(near){
      side.ledge(frame,18.19,12.37,2.34,0.14,1.04,0.51)
      side.ledge(frame,18.19,13.36,2.34,0.08,0.08,1)
      for(let j=0;j<=8;j++) side.ledge(frame,17.06+j*0.28,12.86,0.04,1,0.04,1)
    }
  }
  return recordProfile(lot,parts)
}

// Third opposite the Varney row. August 2025 panoramas and B23 front roof samples.
function thirdRow(b: Batch,lot: Building,near: boolean) {
  const brick=lot.id==='0001274', dark=lot.id==='0016827'
  const p=lot.p, parts:Part[]=[], i=brick ? 13 : 0
  if(p.length!==(brick ? 14 : 4) || p[i][0] !== (brick ? 1054.55 : dark ? 1033.22 : 1027.33)) return
  const w=new Wall(b,...p[i],...p[(i+1)%p.length])
  const top=brick ? 18.4 : dark ? 13.2 : 13.4
  const iron=0x30282a, steel=0x29343d
  shell(b,parts,p,lot.base,top,brick ? 0x9b6553 : dark ? 0x434d55 : 0xd1cfc9)
  const pane=(x:number,y:number,width:number,height:number,n:number,rows:number)=>{
    w.face('flat',steel,x,y,width,height,0.08)
    if(!near) return
    w.face('flat',brick ? 0x61707e : 0x324758,x+0.08,y+0.08,width-0.16,height-0.16,0.1)
    for(let j=1;j<n;j++) w.face('flat',steel,x+j*width/n,y,0.05,height,0.14)
    for(let j=1;j<rows;j++) w.face('flat',steel,x,y+height*j/rows,width,0.06,0.15)
  }
  if(brick){
    w.face('flat',0xc6a892,0,lot.base,w.len,11.04-lot.base,0.03)
    for(const y of [10.91,11.38,18.03]) w.face('flat',0x633e33,0,y,w.len,0.19,0.19)
    for(let j=0;j<6;j++){
      const x=j*6.02
      w.face('flat',0x986951,x,lot.base,0.38,11-lot.base,0.07)
      for(const offset of [0.86,3.82]){
        if(j<5 || offset<3) pane(x+offset,8.81,1.18,1.75,1,2)
        for(const y of [11.96,15.1]) pane(x+offset,y,1.21,2.03,1,2)
      }
      if(near && j<5) for(let k=0;k<4;k++) w.face('flat',iron,x+0.84+k*0.31,7.55,0.23,0.45,0.13)
    }
    w.face('flat',iron,w.len-3.3,lot.base,2.84,10.68-lot.base,0.11)
    w.face('flat',0x764426,w.len-2.87,6.55,1.85,2.86,0.14)
    if(near) for(const x of [3.18,w.len-3.35]) for(const y of [11.74,14.91]){
      w.ledge(iron,x,y,5.93,0.1,1.24,0.62)
      w.ledge(iron,x,y+1,5.93,0.06,0.06,1.2)
      for(let j=-6;j<=6;j++) w.ledge(iron,x+j*0.48,y+0.5,0.045,1,0.045,1.2)
      b.rod(iron,w.pt(x-1.35,y,1),w.pt(x+1.35,y+3.17,1),0.12)
    }
  } else if(dark){
    pane(0.66,6.55,2.95,2.96,4,4)
    pane(0.66,10.44,2.95,1.93,2,1)
    pane(4.14,6.57,w.len-4.48,5.84,4,3)
    w.face('flat',0x18202a,0,12.56,w.len,0.21,0.19)
  } else {
    w.face('flat',0x4b515d,0,lot.base,w.len,7.93-lot.base,0.05)
    for(const x of [1.04,5.14,12.59,16.8]){
      pane(x,7.94,3.32,3.95,3,4)
      w.face('flat',0x8fa8b4,x+0.08,8.03,3.16,1.72,0.12)
    }
    pane(9.53,6.12,1.94,5.81,2,4)
  }
  return recordProfile(lot,parts)
}

// South side of Brannan, August 2025. Front roof elevations from B23.
function southBrannan(b: Batch,lot: Building,near: boolean) {
  const corner=lot.id==='0003387', p=lot.p, parts:Part[]=[]
  if(p.length!==(corner ? 4 : 7) || p[1][0] !== (corner ? 1033.16 : 1012.88)) return
  const top=corner ? 16.08 : 14.4
  const wall=corner ? 0x373f49 : 0xba9f7b, trim=corner ? 0x59636d : 0x9f825f
  shell(b,parts,p,lot.base,top,wall)
  const w=new Wall(b,...p[1],...p[2])
  const glass=(x:number,y:number,width:number,height:number,n:number)=>{
    w.face('flat',0x293641,x,y,width,height,0.07)
    if(!near) return
    w.face('flat',y>10 ? 0x6e8291 : 0x425461,x+0.08,y+0.08,width-0.16,height-0.16,0.1)
    const frame=corner ? 0xadb6ba : 0x4d5154
    for(let j=1;j<n;j++) w.face('flat',frame,x+width*j/n,y,0.066,height,0.13)
    for(let j=1;j<3;j++) w.face('flat',frame,x,y+height*j/3,width,0.056,0.14)
  }
  if(corner){
    const bay=w.len/5
    for(let j=0;j<5;j++){
      const x=j*bay+0.54
      glass(x,12.14,bay-1.08,2.08,2)
      const entrance=j===1 || j===4
      glass(x,entrance ? lot.base : 7.76,bay-1.08,entrance ? 4.31 : 2.71,2)
      if(entrance) glass(x+0.78,lot.base,bay-2.64,2.94,2)
      w.face('flat',0x29323b,j*bay,lot.base,0.37,top-lot.base,0.17)
    }
    w.face('flat',0x384987,w.len-bay+0.58,6.31,1.67,2.41,0.21)
    for(const y of [10.86,14.53,15.91]) w.ledge(trim,w.len/2,y,w.len,0.18,0.34,0.14)
    w.face('flat',trim,0,lot.base,bay,7.63-lot.base,0.18)
    for(const x of [2,8,14,20]) w.face('flat',trim,x-1.82,15.08,3.64,0.54,0.08)
  } else {
    for(const y of [13.65,14.08]) w.face('flat',trim,0,y,w.len,0.12,0.14)
    glass(1.28,10.45,w.len-2.56,1.62,18)
    const mid=w.len/2
    for(const x of [1.26,mid+2.22]) glass(x,7.16,mid-3.48,1.7,8)
    glass(mid-1.86,lot.base,3.72,9.01-lot.base,4)
    w.ledge(trim,mid,9.17,5.14,0.25,1.36,0.67)
    if(near) w.ledge(0xd6d2c6,mid,12.02,0.44,5.09,1.5,0.76)
  }
  return recordProfile(lot,parts)
}

// Brannan between Third and Ritch. August 2025 street views, B23 front roof samples.
function localTap(b: Batch,lot: Building,near: boolean,owned: MeshLambertMaterial[]) {
  const pub=lot.id==='0035580', p=lot.p, parts:Part[]=[]
  if(p.length!==(pub ? 6 : 4) || p[1][0] !== (pub ? 1082.03 : 1063.31)) return
  const top=pub ? 15.6 : 13.4
  shell(b,parts,p,lot.base,top,pub ? 0x949e9d : 0x78838c)
  const slate=0x38414b
  const pane=(w:Wall,x:number,y:number,width:number,h:number,n:number)=>{
    w.face('flat',slate,x,y,width,h,0.09)
    if(!near) return
    w.face('flat',y>11 ? 0x677686 : 0x233039,x+0.07,y+0.07,width-0.14,h-0.14,0.11)
    for(let i=1;i<n;i++) w.face('flat',0xacafb0,x+width*i/n,y,0.045,h,0.14)
    w.face('flat',0x989b9d,x,y+h*0.77,width,0.04,0.14)
  }
  const front=new Wall(b,...p[1],...p[2])
  if(!pub){
    front.ledge(0x954c35,front.len/2,13.26,front.len,0.3,0.42,0.2)
    for(const x of [0.47,4.91]){
      pane(front,x,10.73,3.56,1.91,3)
      pane(front,x,7.65,3.56,2.04,3)
    }
    for(const x of [0.34,4.46]) pane(front,x,lot.base,1.14,2.86,1)
  } else {
    for(const w of [front,new Wall(b,...p[0],...p[1])]){
      w.face('flat',slate,0,lot.base,w.len,4.09,0.04)
      w.face('flat',0x894a39,0,lot.base,w.len,1.17,0.06)
      w.face('flat',0x36484a,0,15.12,w.len,0.48,0.06)
      for(let x=0.61;x+1.85<w.len;x+=3.65) pane(w,x,12.78,1.85,1.35,3)
    }
    for(const x of [0.62,5.74,7.15,10.45,13.94,17.33,20.48]) {
      const door=x===20.48
      pane(front,x,door ? lot.base : 8.52,x<8 ? 0.78 : 2.23,door ? 3.12 : 1.58,1)
    }
    if(near){
      const sign=artwork(b,'brannan-local-tap',256,192,g=>{
        g.fillStyle='#151c28'
        g.fillRect(0,0,256,192)
        g.textAlign='center'
        g.fillStyle='#eeeae1'
        g.font='48px serif'
        g.fillText('LOCAL',128,59)
        g.font='86px serif'
        g.fillText('TAP',128,145)
        g.font='16px sans-serif'
        g.fillText('BAR & GRILL',128,173)
      })
      owned.push(b.materials[sign] as MeshLambertMaterial)
      front.face('flat',0xd0c9bf,1.85,8.43,2.97,2.24,0.16)
      front.face(sign,0xffffff,1.92,8.5,2.83,2.1,0.19,[0,0,1,1])
    }
  }
  return recordProfile(lot,parts)
}

// Third between Brannan and Townsend. August 2025 panoramas and B23 roof returns.
function thirdIndustrial(b: Batch,lot: Building,near: boolean) {
  const brick=lot.id==='0001081', p=lot.p, parts:Part[]=[]
  if(p.length!==(brick ? 4 : 8) || p[0][0] !== (brick ? 1157.05 : 1104.17)) return
  const w=new Wall(b,...p[brick ? 0 : 7],...p[brick ? 1 : 0])
  const top=brick ? 22.56 : 16.4, trim=brick ? 0xaa6747 : 0xd4b684
  const steel=0x343938, ivory=0xe6dfcd
  shell(b,parts,p,lot.base,top,brick ? 0xb97c59 : 0xd6b98c)
  const pane=(x:number,y:number,width:number,h:number,n:number,glass:number)=>{
    w.face('flat',steel,x,y,width,h,0.07)
    if(!near) return
    w.face('flat',glass,x+0.08,y+0.08,width-0.16,h-0.16,0.1)
    for(let j=1;j<n;j++) w.face('flat',steel,x+j*width/n,y,0.064,h,0.14)
    const rows=n===1 ? 2 : 4
    for(let j=1;j<rows;j++) w.face('flat',steel,x,y+j*h/rows,width,0.05,0.15)
  }
  const bay=w.len/(brick ? 7 : 6)
  for(let j=0;j<(brick ? 7 : 6);j++){
    const x=j*bay
    if(brick){
      for(const y of [12.71,16.1,19.48]){
        for(const offset of [0.88,3.87]){
          pane(x+offset,y,1.53,2.18,1,0x454847)
          if(near) w.ledge(0x915338,x+offset+0.765,y,1.77,0.12,0.23,0.11)
        }
      }
      for(let k=0;k<3;k++){
        const u=x+0.48+1.81*k
        const door=k===1 || (j===3 && k===0)
        pane(u,door ? lot.base : 7.61,1.75,door ? 3.17 : 2.42,1,door ? 0x294042 : j>=5 ? 0x7492a5 : 0x80928c)
        pane(u,10.06,1.75,1.44,near ? 4 : 1,0x4a5452)
      }
      w.face('flat',trim,x,lot.base,0.36,12.26-lot.base,0.18)
    } else {
      pane(x+0.49,12.9,bay-1.02,2.6,4,j===4 ? 0x9cafab : 0x617078)
      w.face('flat',trim,x,lot.base,0.41,top-lot.base,0.18)
      if(near) w.face('flat',ivory,x+0.08,15.33,0.24,1.05,0.23)
      if(j===3){
        const mid=x+bay/2
        w.face('flat',ivory,x+0.48,lot.base,bay-1,12.81-lot.base,0.06)
        pane(mid-1.01,lot.base,2.02,3.68,1,0x384c4d)
        if(near){
          for(const dx of [-1.46,1.46]) w.ledge(ivory,mid+dx,9.1,0.26,4.64,0.33,0.17)
          w.ledge(ivory,mid,11.53,3.38,0.27,0.38,0.19)
          for(let k=0;k<16;k++){
            const dx=(k+0.5)/8-1
            w.face('flat',0x847869,mid-1.24+k*0.155,10.18,0.156,0.47*Math.sqrt(1-dx*dx),0.24)
          }
        }
      } else {
        if(j===0 || j===5){
          pane(x+0.49,7.56,1.31,2.97,1,0x314c50)
          pane(x+4.58,7.56,bay-5.11,2.97,1,0x314c50)
          pane(x+1.91,lot.base,2.57,3.4,2,0x243334)
        } else pane(x+0.49,7.56,bay-1.02,2.97,3,0x314c50)
        pane(x+0.49,10.6,bay-1.02,1.12,4,0x53605e)
      }
    }
  }
  if(brick){
    w.ledge(trim,w.len/2,12.13,w.len,0.24,0.34,0.17)
    w.ledge(steel,w.len/2,9.64,bay,0.29,1.16,0.58)
    if(near) for(const x of [bay*1.5,bay*5.5]) for(const y of [12.5,15.89,19.28]){
      w.ledge(steel,x,y,4.92,0.11,1.15,0.57)
      w.ledge(steel,x,y+1,4.92,0.06,0.06,1.1)
      for(let k=-5;k<=5;k++) w.ledge(steel,x+k*0.48,y+0.5,0.05,1,0.05,1.1)
      if(y<19) b.rod(steel,w.pt(x-1.5,y,1),w.pt(x+1.5,y+3.39,1),0.12)
    }
  }
  return recordProfile(lot,parts)
}
