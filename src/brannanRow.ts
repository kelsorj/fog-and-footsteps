import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { type Part, point, shell, volume } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

const iron = 0x34363c, brick = 0x914c41
// August 2025 street views, with roof planes from the B23 laser survey.
// Guard edge order because the two industrial entrances face opposite ways.
const sites: Record<string, [number, number, number, number]> = {
  '0007166':[3,1145.96,1455.84,16.64],
  '0037428':[7,1161.37,1444.47,18.16],
  '0006271':[1,1167.32,1439.7,22.68],
  '0003676':[2,1194.91,1419.86,26.05],
  '0007711':[2,1218.73,1402.76,23.75],
  '0135574':[1,1235.02,1390.61,17.48],
  '0002174':[4,1273.7,1324.42,29.5],
  '0008516':[3,1242.24,1385.62,19.77],
  '0002471':[0,1288.65,1346.41,32.48],
  '0002332':[1,1306.75,1371.61,34.2],
  '0000517':[3,1258.34,1405.27,31.4],
  '0001461':[2,1171.07,1468.6,14.35],
  '0001907':[1,1185.94,1458,19.1],
  '0002014':[1,1205.13,1443.63,19.3],
  '0001639':[1,1220.98,1432.19,31.15],
}

function grid(w: Wall, x: number, y: number, width: number, h: number, near: boolean) {
  w.face('flat',0x44535c,x,y,width,h,0.08)
  if (!near) return
  w.face('flat',0x6e7e84,x,y+h*0.65,width,h*0.35,0.09)
  for (let k=0;k<=6;k++) w.face('flat',iron,x+width*k/6,y,0.056,h,0.11)
  for (let k=0;k<=4;k++) w.face('flat',iron,x,y+h*k/4,width,0.055,0.12)
}

function number(w: Wall, label: string, x: number, y: number, owned: MeshLambertMaterial[], size=1, offset=0.47) {
  const key = artwork(w.b,'brannan-'+label,128,64,g=>{
    g.fillStyle='#eee7d6'
    g.textAlign='center'
    g.font='bold 49px Arial'
    g.fillText(label,64,50)
  })
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key,0xffffff,x-0.54*size,y,1.08*size,0.54*size,offset,[0,0,1,1])
}

export function brannanRow(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], mural?: () => boolean) {
  const site = sites[lot.id]
  if (!site) return
  const [edge,x,z,top] = site, p = lot.p
  if (p[edge]?.[0] !== x || p[edge][1] !== z) return
  const w = new Wall(b,...p[edge],...p[(edge+1)%p.length])
  const parts: Part[] = []
  const y = b.at(...point(w,w.len/2,0.35))
  const warehouse = lot.id==='0001461', office = lot.id==='0001639', east = lot.id==='0002014'
  const plaster = east ? 0x91897c : 0xbbc7c5
  if (lot.id==='0037428') {
    const red=0xb65349
    const front = new Wall(b,...p[7],...p[0])
    if (p.length!==12) return
    shell(b,parts,p.slice(0,8),9,top,red)
    const key='0007166-3'
    // Only the red ground floor belongs here. Drop the car, adjacent
    // warehouse and stone arch from the original rectified image.
    if (near && mural?.()) {
      front.face(key,0xffffff,0,10.62,front.len,3.63,0.05,[590/1192,1-373/435,1083/1192,1-138/435])
    } else {
      front.face('flat',iron,0.62,10.62,3.13,2.92,0.05)
      front.face('flat',0x424e61,front.len-1.49,10.62,1.28,2.56,0.05)
    }
    for (const u of [front.len/4,3*front.len/4]) {
      const corners=[point(front,u-1.54,0),point(front,u-0.68,1.08),
        point(front,u+0.68,1.08),point(front,u+1.54,0)]
      for (let j=0;j<3;j++) {
        const face=new Wall(b,...corners[j],...corners[j+1])
        face.face('flat',red,0,14.24,face.len,3.92,0.01)
        face.face('flat',0xc3b9ac,0.15,15.04,face.len-0.3,2.01,0.03)
        face.face('flat',0x87959e,0.21,15.11,face.len-0.42,1.87,0.05)
        face.face('flat',iron,0.21,16.08,face.len-0.42,0.06,0.07)
        face.ledge(red,face.len/2,14.31,face.len,0.14,0.19,0.06)
      }
      front.ledge(red,u,18.15,3.13,0.14,1.22,0.52)
      front.ledge(red,u,14.27,3.13,0.13,1.22,0.52)
    }
    return recordProfile(lot,parts)
  }
  if (lot.id==='0007166') {
    const plaster=0xcac1a8
    shell(b,parts,p,9,14.82,plaster)
    shell(b,parts,volume(w,w.len/2,-3,w.len,6,0,0).p,14.82,top,plaster)
    shell(b,parts,volume(w,13.6,-10.1,9.65,8.2,0,0).p,14.82,16.5,plaster)
    w.ledge(0x415549,w.len/2,11.08,w.len,0.13,0.18,0.09)
    for (let j=0;j<5;j++) {
      const x=0.56+j*3.56
      grid(w,x,13.56,3.51,2.08,false)
      if (near) {
        for (let k=0;k<=7;k++) w.face('flat',0xbebcaf,x+k*0.5,13.56,0.045,2.08,0.13)
        for (let k=1;k<4;k++) w.face('flat',0xbebcaf,x,13.56+k*0.52,3.51,0.04,0.14)
      }
      if (j) w.face('flat',iron,x+1.1,11.81,1.1,0.36,0.12)
    }
    grid(w,0.56,10.57,2.44,2.61,near)
    return recordProfile(lot,parts)
  }
  if (lot.id==='0006271') {
    const stucco=0xdddcd3, trim=0xbba991, frame=0x30383a
    shell(b,parts,p,9,top,stucco)
    shell(b,parts,volume(w,10,-15,4.8,5.2,0,0).p,top,24.2,stucco)
    const side = new Wall(b,...p[2],...p[3])
    for (const wall of [w,side]) {
      wall.ledge(stucco,wall.len/2,top,wall.len,0.68,0.3,0.06)
      wall.ledge(stucco,wall.len/2,21.69,wall.len,0.19,0.46,0.22)
      wall.ledge(stucco,wall.len/2,15.12,wall.len,0.18,0.39,0.17)
    }
    const pitch=w.len/6
    for (let j=0;j<6;j++) {
      const mid=(j+0.5)*pitch
      for (const low of [15.68,19.03]) grid(w,mid-1.38,low,2.76,2.14,near)
      if (j>0 && j<5) {
        w.face('flat',frame,mid-1.54,11.52,3.08,3.13,0.08)
        for (const dx of [-1.5,0.03]) w.face('flat',0x506a72,mid+dx,11.59,1.47,1.82,0.11)
      } else {
        w.face('flat',trim,mid-1.44,11.18,2.88,3.82,0.06)
        w.face('flat',frame,mid-1.02,11.08,2.04,2.43,0.12)
        w.face('flat',j ? 0x57727c : 0x303d40,mid-0.96,11.26,1.92,1.88,0.14)
        const edge=(k:number)=>w.pt(mid+1.03*Math.cos(k*Math.PI/12),13.51+1.03*Math.sin(k*Math.PI/12),0.13)
        for (let k=0;k<12;k++) {
          b.triangle('flat',frame,w.pt(mid,13.51,0.13),edge(k),edge(k+1))
          if (near) b.rod(stucco,edge(k),edge(k+1),0.16)
        }
        for (const dx of [-1.08,1.08]) w.ledge(stucco,mid+dx,12.31,0.17,2.56,0.23,0.15)
      }
      w.ledge(stucco,j*pitch+0.13,19.21,0.24,7.84,0.29,0.13)
    }
    for (const [u,width] of [[1,5.1],[7.6,4.9],[13.9,1.35],[16.7,1.36],[19.35,4.14]]) {
      for (const h of [12.39,15.71,19.02]) {
        if (h<13 && u>15) side.face('flat',0x625c55,u-0.48,10.85,width+0.91,3.68,0.09)
        else grid(side,u,h,width,2.04,near)
      }
    }
    if (near) {
      for (const h of [15.33,18.71]) {
        side.ledge(iron,6.27,h,4.63,0.11,1.15,0.6)
        side.ledge(iron,6.27,h+0.85,4.63,0.06,0.06,1.16)
        for (let j=0;j<=10;j++) side.ledge(iron,4+j*0.45,h+0.43,0.04,0.84,0.04,1.16)
      }
      b.rod(iron,side.pt(5,18.7,1),side.pt(7.2,15.34,1),0.1)
      for (const u of [6.1,6.7]) side.ledge(iron,u,21.1,0.06,4.85,0.08,0.29)
      for (let j=0;j<14;j++) side.ledge(iron,6.4,19+j*0.32,0.61,0.045,0.07,0.29)
    }
    return recordProfile(lot,parts)
  }
  if (lot.id==='0003676') {
    const zinc=0x747f7c, band=0x8a9597, glass=0x23333a
    const mid=w.len/2, left=mid-5.4, right=mid+5.4
    // Pull the ground-floor entrance behind the upper wall at 340 Brannan.
    const recess=[...p.slice(0,3),point(w,left,0),point(w,left,-2.3),
      point(w,right,-2.3),point(w,right,0),p[3]]
    shell(b,parts,recess,9,15.46,0x393e3e)
    shell(b,parts,p,15.46,top,zinc)
    shell(b,parts,volume(w,12,-9.5,5.7,5.1,0,0).p,top,28.6,band)
    b.quad('flat',iron,w.pt(left,15.46,0),w.pt(right,15.46,0),
      w.pt(right,15.46,-2.3),w.pt(left,15.46,-2.3))
    for (const face of [w,new Wall(b,...p[1],...p[2])]) {
      const pitch=face.len/5
      for (const low of [16.97,20.45,23.86]) {
        face.face('flat',band,0,low-1.48,face.len,1.44,0.03)
        for (let j=0;j<5;j++) {
          const start=(j+0.21)*pitch
          face.face('flat',low<19 ? glass : 0x84949b,start,low,pitch*0.58,1.67,0.08)
          if (near) {
            face.face('flat',0xb0b8b7,start,low+1.34,pitch*0.58,0.055,0.1)
            face.face('flat',iron,start+pitch*0.29,low,0.05,1.67,0.11)
          }
        }
      }
    }
    const alley = new Wall(b,...p[1],...p[2])
    alley.face('flat',glass,0,11.56,alley.len,1.4,0.09)
    for (let j=0;j<5;j++) alley.face('flat',0x272d30,(j+0.2)*alley.len/5,13.49,3.65,1.31,0.09)
    alley.ledge(zinc,alley.len/2,13.2,alley.len,0.45,0.27,0.12)
    for (const start of [0,right]) {
      w.face('flat',glass,start,11.44,left,1.48,0.07)
      w.face('flat',0x20292a,start,13.51,left,1.23,0.07)
      w.ledge(zinc,start+left/2,13.2,left,0.53,0.25,0.11)
      if (near) for (let i=1;i<5;i++) w.face('flat',iron,start+i*left/5,11.44,0.045,1.5,0.09)
    }
    w.ledge(iron,mid,13.12,0.51,4.68,0.43,-0.24)
    w.ledge(iron,mid+2.7,14.83,5.4,1.19,0.39,-0.08)
    w.ledge(band,mid,15.46,w.len,0.14,0.35,0.13)
    w.face('flat',glass,left+0.65,11.18,3.5,3.35,-2.21)
    w.ledge(iron,mid+2.7,y+0.12,4.61,0.39,1.15,-1.13)
    w.ledge(0x425131,mid+2.7,y+0.51,4.44,0.48,0.92,-1.13)
    parts.push(volume(w,mid,-0.24,0.51,0.43,10.78,15.46),
      volume(w,mid+2.7,-1.13,4.61,1.15,y-0.08,y+0.75))
    if (near) {
      number(w,'340',mid+2.7,14.39,owned,1.83,0.13)
      for (const u of [left+0.66,left+2.4,left+4.08])
        w.face('flat',band,u,11.18,0.07,3.35,-2.15)
      w.face('flat',band,left+0.65,13.64,3.5,0.06,-2.14)
    }
    return recordProfile(lot,parts)
  }
  if (lot.id==='0135574') {
    // B23 shows open pavement for eight metres before the low rear roof.
    const mid=w.len/2
    shell(b,parts,[p[0],point(w,0,-8),point(w,w.len,-8),p[3]],10,top,0x77746a)
    shell(b,parts,volume(w,mid,-0.09,w.len,0.18,0,0).p,10,14.18,0x22242a)
    for (const d of [0.8,2.6,4.4]) w.ledge(iron,mid,15.11,w.len,0.14,0.17,-d)
    for (const u of [0.34,w.len-0.34]) w.ledge(iron,u,15.08,0.11,0.12,7.9,-4)
    w.ledge(0x385337,mid,14.18,w.len-0.2,1.32,1.05,-2.3)
    if (near) {
      const key=artwork(b,'brannan-gate',512,192,g=>{
        g.fillStyle='#171922'
        g.fillRect(0,0,512,192)
        g.textAlign='center'
        for (let i=0;i<8;i++) {
          const x=32+64*i
          g.fillStyle='#45464e'
          g.fillRect(x-18,24,36,144)
          g.fillRect(x-6,0,12,192)
          g.fillStyle='#20232b'
          g.fillRect(x-16,26,32,140)
          g.fillStyle='#e2dcce'
          g.font='14px Georgia'
          g.fillText('jax',x,50+i%2*90)
        }
        g.fillStyle='#af2634'
        g.font='90px Arial'
        g.fillText('●',416,102)
        g.fillStyle='#171922'
        g.font='bold 25px Georgia'
        g.fillText('jax',416,80)
      })
      owned.push(b.materials[key] as MeshLambertMaterial)
      w.face(key,0xffffff,0,11.51,w.len,2.65,0.04,[0,0,1,1])
    }
    return recordProfile(lot,parts)
  }
  shell(b,parts,p,7,top,warehouse ? 0x59636d : office ? iron : plaster)
  if (lot.id==='0007711') {
    const concrete=0x948e80, blue=0x627880
    shell(b,parts,volume(w,17,-8,5.6,6.1,0,0).p,top,27.23,blue)
    w.face('flat',concrete,0,10,w.len,top-10,0.06)
    w.face('flat',blue,15,10,w.len-15,top-10,0.07)
    w.face('flat',0x343b40,0.42,11,9.62,4.65,0.13)
    w.ledge(iron,7.5,16.03,15,0.21,0.58,0.29)
    w.face('flat',0x22242b,16.28,11.1,2.92,4.68,0.14)
    for (let j=0;j<3;j++) grid(w,10.64+j*1.22,12.91,1.13,2.14,near)
    for (const low of [16.57,20.26]) {
      for (let j=0;j<6;j++) grid(w,j*2.47+0.34,low,1.97,2.89,near)
      for (let j=0;j<2;j++) grid(w,16.29+j*1.52,low,1.38,2.89,near)
    }
    for (let j=0;j<=6;j++) w.ledge(concrete,j*2.47+0.1,19.84,0.26,7.54,0.36,0.19)
    for (let j=0;j<10;j++) {
      const arc=(i:number)=>w.pt(16.28+i*0.292,15.7+0.26*Math.sin(i*Math.PI/10),0.22)
      b.rod(iron,arc(j),arc(j+1),0.1)
    }
  } else if (lot.id==='0002174') {
    const cream=0xe0ddd6, glass=0x233e44
    shell(b,parts,volume(w,7,-13,7,16,0,0).p,top,31.9,cream)
    for (const i of [0,2,4,5,6,7]) {
      const wall = new Wall(b,...p[i],...p[(i+1)%p.length])
      wall.face('flat',cream,0,7,wall.len,top-7,0.04)
      for (const h of [21.17,29.37]) wall.ledge(cream,wall.len/2,h,wall.len,0.33,0.72,0.3)
      const count = Math.round(wall.len/5.3), span=wall.len/count
      for (let j=0;j<count;j++) {
        const mid=(j+0.5)*span, r=span*0.345
        for (const level of [21.86,25.89]) grid(wall,mid-r,level,r*2,2.41,near)
        const spring=20.48-r
        const low=i===4 && j===0 || i===6 && j===1 ? 12.1 : 14.42
        wall.face('flat',glass,mid-r,low,2*r,spring-low,0.09)
        const steps=near ? 14 : 6
        const edge=(k:number)=>wall.pt(mid+r*Math.cos(k*Math.PI/steps),spring+r*Math.sin(k*Math.PI/steps),0.09)
        for (let k=0;k<steps;k++) b.triangle('flat',glass,wall.pt(mid,spring,0.09),edge(k),edge(k+1))
        if (near) {
          for (let k=-3;k<=3;k++) wall.face('flat',iron,mid+k*r/4,low,0.055,spring-low+r*Math.sqrt(1-k*k/16),0.12)
          for (let h=low+0.49;h<=spring;h+=0.53) wall.face('flat',iron,mid-r,h,2*r,0.053,0.13)
          wall.ledge(cream,mid,low,2*r,0.14,0.28,0.12)
        }
      }
    }
  } else if (lot.id==='0008516') {
    const blue=0x658197, black=0x22272c
    w.face('flat',blue,0,8,w.len,top-8,0.05)
    for (const start of [0.37,7.57]) {
      w.face('flat',0x9baeb3,start,12.24,6.65,2.61,0.09)
      w.face('flat',0x586772,start,16.8,6.65,1.77,0.09)
      for (let k=1;k<6;k++) w.face('flat',0xb9bdba,start+6.65*k/6,16.8,0.064,1.77,0.12)
      for (let k=1;k<3;k++) w.face('flat',0xb9bdba,start,16.8+k*0.59,6.65,0.06,0.13)
    }
    w.ledge(black,7.3,15.61,14.6,1.61,0.72,0.31)
    w.ledge(black,w.len/2,19.21,w.len,1.15,0.85,0.36)
    w.face('flat',black,15.28,11.3,2.07,3.71,0.08)
    w.ledge(black,16.31,15.57,2.54,1.67,0.47,0.2)
    if (near) number(w,'318',16.31,15.32,owned)
    const side=new Wall(b,...p[2],...p[3])
    side.face('flat',blue,0,8,side.len,top-8,0.04)
  } else if (lot.id==='0002471') {
    const ash = 0x575e67, tile = 0xc9ccca
    shell(b,parts,volume(w,14,-18,4.6,4.8,0,0).p,top,37.2,ash)
    for (const i of [0,2,5,7,8]) {
      const wall = new Wall(b,...p[i],...p[(i+1)%p.length])
      const count = i===0 ? 5 : i===5 ? 5 : i===2 ? 6 : 1
      const pitch = wall.len/count
      wall.face('flat',ash,0,8,wall.len,top-8,0.04)
      wall.ledge(iron,wall.len/2,18.67,wall.len,0.36,0.69,0.32)
      wall.ledge(ash,wall.len/2,19.03,wall.len,0.31,0.88,0.38)
      wall.ledge(iron,wall.len/2,top,wall.len,0.42,1.02,0.46)
      for (let j=0;j<count;j++) {
        const u = j*pitch, mid = u+pitch/2
        wall.ledge(tile,u+0.38,25.65,0.77,13.05,0.37,0.13)
        wall.face('flat',0x292d34,u+0.52,11,pitch-1.04,7.22,0.055)
        for (let level=0;level<4;level++) {
          const low = 19.42+level*3.22
          grid(wall,u+0.86,low,pitch-1.04,2.46,near)
          if (near) for (const t of [1,2])
            wall.face('flat',ash,u+0.86+t*(pitch-1.04)/3,low,0.13,3.12,0.16)
        }
        if (i===5) {
          grid(wall,u+0.57,16.15,pitch-1.14,1.65,near)
          if (j!==2) grid(wall,u+0.56,12.09,pitch-1.12,2.94,near)
          if (j<4) wall.ledge(ash,mid,15.65,pitch,0.28,1.47,0.72)
          if (near && j===3) for (let k=0;k<5;k++) {
            const h = 19.33+k*3.22
            wall.ledge(iron,mid,h,3.61,0.13,1.15,0.68)
            wall.ledge(iron,mid,h+0.91,3.61,0.06,0.06,1.21)
            for (const dx of [-1.72,0,1.72]) wall.ledge(iron,mid+dx,h+0.46,0.05,0.95,0.05,1.21)
            wall.b.rod(iron,wall.pt(mid-1.45,h,1),wall.pt(mid+1.45,h-3.22,1),0.1)
          }
        } else {
          grid(wall,u+0.58,12.33,pitch-1.16,2.6,near)
          if (i===0 && j===4) wall.face('flat',ash,u+0.55,11.5,pitch-1.1,4.14,0.19)
          if (near && (i===7 || i===0)) wall.ledge(iron,mid,14.59,pitch-1.09,0.08,0.14,0.31)
        }
      }
    }
  } else if (lot.id==='0002332') {
    const stone = 0xb9ad9b, red = 0x9f5645
    shell(b,parts,volume(w,22.5,-11,14.5,6,0,0).p,top,38,stone)
    for (const i of [0,1,2,3]) {
      const wall = new Wall(b,...p[i],...p[(i+1)%4])
      const mid = wall.len/2, count = i%2 ? 17 : 9
      wall.face('flat',red,0,7,wall.len,top-7,0.04)
      wall.face('flat',stone,0,7,wall.len,5.94,0.07)
      wall.ledge(stone,mid,16.55,wall.len,0.29,0.52,0.22)
      wall.ledge(red,mid,top,wall.len,0.37,0.41,0.19)
      if (near) for (let k=0;k<8;k++) wall.face('flat',0x723a32,0,13.08+k*0.41,wall.len,0.036,0.08)
      for (let j=0;j<count;j++) {
        const u = (j+0.5)*wall.len/count
        for (let level=0;level<6;level++) {
          if (!level && i===1 && Math.abs(u-mid)<2.5) continue
          const low = level ? 16.88+(level-1)*3.36 : 12.95
          const h = level ? 2.28 : 2.88
          wall.face('flat',0x262629,u-0.7,low,1.4,h,0.1)
          if (!near) continue
          wall.face('flat',0x44484c,u-0.61,low+0.1,1.22,h-0.25,0.12)
          wall.face('flat',iron,u-0.64,low+h*0.68,1.28,0.09,0.14)
          wall.face('flat',stone,u-0.76,low-0.09,1.52,0.1,0.16)
        }
      }
    }
    const mid = w.len/2
    w.face('flat',0x262224,mid-2.03,y-0.5,4.06,15.48-y+0.5,0.17)
    w.ledge(stone,mid,15.94,4.84,1.19,0.62,0.32)
    w.face('flat',0x262224,mid-1.69,15.62,3.38,0.58,0.65)
    for (const side of [-1,1]) {
      w.ledge(stone,mid+side*2.15,13.48,0.44,6.1,0.83,0.4)
      w.ledge(iron,mid+side*2.91,15.46,0.39,0.85,0.56,0.35)
      w.ledge(0xeadcb9,mid+side*2.91,15.46,0.31,0.67,0.57,0.4)
      w.face('flat',0x434047,mid+side*0.58-0.52,y,1.04,2.72,0.19)
    }
    if (near) {
      const key = artwork(b,'brannan-entry',256,48,g=>{
        g.fillStyle='#e2d8bf'
        g.font='32px Georgia'
        g.textAlign='center'
        g.fillText('BRANNAN',128,36)
      })
      owned.push(b.materials[key] as MeshLambertMaterial)
      w.face(key,0xffffff,mid-1.63,15.63,3.26,0.56,0.67,[0,0,1,1])
    }
  } else if (lot.id==='0000517') {
    // The glass corner turns down Stanford, with a concrete column below.
    const side = new Wall(b,...p[2],...p[3])
    for (const wall of [w,side]) {
      const front = wall === w
      const span = front ? 6.8 : 15.5
      const offset = front ? span : 0
      const corner = front ? 0 : wall.len-span
      const count = front ? 10 : 11
      const pitch = (wall.len-span)/count
      wall.face('flat',0x883f34,offset,7,wall.len-span,top-7,0.03)
      wall.face('flat',0x253436,corner,7,span,top-7,0.04)
      for (let floor=0;floor<5;floor++) {
        const low = floor ? 15.46+(floor-1)*3.78 : y-0.42
        const height = floor ? 2.88 : 14.72-low
        grid(wall,corner,low,span,height,near)
        wall.ledge(iron,corner+span/2,low+height,span,0.22,0.79,0.35)
        for (let j=0;j<count;j++) {
          const start = offset+j*pitch
          if (!floor && front && j===2) wall.face('flat',0x20345e,start,low,pitch, height,0.14)
          else {
            if (near) wall.face('flat',0x23282a,start+0.37,low-0.09,pitch-0.74,height+0.18,0.06)
            wall.face('flat',floor ? 0x495961 : 0x293639,start+0.5,low,pitch-1,height,0.09)
            if (near) {
              wall.face('flat',iron,start+pitch/2,low,0.07,height,0.12)
              wall.ledge(iron,start+pitch/2,low+height-0.17,pitch-0.72,0.32,0.4,0.18)
            }
          }
        }
      }
      wall.ledge(iron,wall.len/2,top,wall.len,0.35,0.6,0.25)
    }
    w.ledge(0x999994,0.32,12.1,0.57,5.8,0.61,0.31)
  } else if (warehouse) {
    w.ledge(iron,w.len/2,top,w.len,0.16,0.24,0.1)
    for (let i=0;i<3;i++) {
      const start = w.len-14+i*4.28
      w.face('flat',0x22242b,start,8,3.99,4.75,0.12)
      if (near) for (let j=0;j<15;j++) w.face('flat',iron,start,8.95+j*0.24,3.99,0.035,0.15)
    }
    w.ledge(0x424953,w.len-7.5,12.99,15,0.42,1.25,0.61)
    w.ledge(0x313945,w.len/2,13.35,w.len,0.085,0.1,0.13)
  } else if (office) {
    shell(b,parts,volume(w,2.8,-29,4.5,7,0,0).p,top,35.8,iron)
    const pitch = w.len/4
    for (let j=0;j<4;j++) {
      const start = pitch*j
      w.ledge(brick,start+0.27,20.93,0.55,20.46,0.58,0.25)
      for (let k=0;k<5;k++) {
        const bottom = k ? 15.84+(k-1)*3.83 : y-0.15
        grid(w,start+0.57,bottom,pitch-0.62,k ? 2.34 : 3.24,near)
      }
    }
    w.ledge(iron,w.len/2,14.85,w.len,0.19,1.35,0.62)
    w.face('flat',0x222629,0.59,y-0.17,pitch-0.69,3.5,0.18)
    if (near) number(w,'345',pitch/2,15.04,owned)
    for (const j of [0,2]) {
      const side = new Wall(b,...p[j],...p[j+1])
      for (let k=0;k<4;k++) side.face('flat',0x44535c,0,15.84+k*3.83,side.len,2.34,0.05)
    }
  } else {
    const pitch = w.len/3
    for (let j=0;j<3;j++) {
      const start = j*pitch
      grid(w,start+0.72,top-3.68,pitch-1.44,2.34,near)
      w.face('flat',east ? 0xbfb6a4 : 0xe4e5db,start+0.47,top-4.81,pitch-0.94,0.79,0.1)
      if (j===1) {
        const mid = start+pitch/2
        w.face('flat',iron,mid-1.22,y-0.24,2.44,top-5.01-y,0.1)
        for (const s of [-1,1]) w.ledge(plaster,mid+s*1.34,y+1.55,0.21,3.71,0.53,0.23)
        w.ledge(plaster,mid,top-5.09,3.06,0.18,0.69,0.29)
        if (near && east) number(w,'355',mid,top-4.68,owned)
      } else {
        grid(w,start+0.49,y+0.24,pitch-0.98,top-y-5.43,near)
        if (near) for (let k=0;k<18;k++) w.face('flat',0x777976,start+0.5+k*(pitch-1)/18,y+0.16,0.064,top-y-5.27,0.17)
      }
    }
    for (let j=0;j<=3;j++) w.ledge(plaster,j*pitch,top-4.28,0.48,9.25,0.51,0.23)
    const i = east ? 2 : 0
    const side = new Wall(b,...p[i],...p[i+1])
    for (let j=0;j<8;j++) grid(side,0.89+j*side.len/8,top-3.69,3.14,2.31,false)
  }
  return recordProfile(lot,parts)
}
