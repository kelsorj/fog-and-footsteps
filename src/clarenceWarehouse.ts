import { type Batch, type Building, Wall } from './geometry'
import { type Part, point, ridge, shell, volume } from './houseDetails'
import { masonry } from './kingThird'
import { recordProfile } from './surveyLevels'

const red = 0x9b4838, dark = 0x29262a, metal = 0x464b50

function sash(w: Wall, x: number, y: number, width: number, h: number, near: boolean) {
  w.face('flat',0x22313b,x-width/2,y,width,h,0.14)
  if (!near) return
  w.face('flat',0x3e515c,x-width/2,y+h*0.68,width,h*0.32,0.151)
  for (let i=0;i<=3;i++) w.face('flat',dark,x-width/2+width*i/3-0.05,y,0.1,h,0.16)
  for (let i=0;i<=3;i++) w.face('flat',dark,x-width/2,y+i*h/3,width,0.1,0.17)
}

// The warehouse roof rises across the frontage. The first abrupt height
// break in the laser returns is twelve metres back from Townsend.
export function clarenceWarehouse(b: Batch, lot: Building, near: boolean) {
  const p = lot.p
  if (lot.id !== '0001245' || p.length !== 6 || p[4][0] !== 1249.26 || p[4][1] !== 1619.25) return
  const parts: Part[] = []
  const w = new Wall(b,...p[4],...p[5])
  const mid = w.len/2
  const left = point(w,0,-12), right = point(w,w.len,-12)
  shell(b,parts,[left,p[4],p[5],right],6.4,13.94,red)
  ridge(w,0,w.len,13.94,17.45,12,0x777170,red,false,0)
  // Keep roof queries close to the slope without subdividing the street wall.
  for (let j=1;j<=5;j++) parts.push(volume(w,mid,-6,w.len*(1-j/6),12,13.94,13.94+j*0.645))
  const rear = [...p.slice(0,4),left,right]
  shell(b,parts,rear,6.4,22.86,metal)
  shell(b,parts,volume(w,mid,-32,19.8,25,0,0).p,22.86,26.47,0x57595e)
  for (const i of [0,1,3,4,5]) {
    const wall = new Wall(b,...rear[i],...rear[(i+1)%rear.length])
    const side = i === 3
    if (side && near) masonry(wall,6.43,13.94)
    if (side) {
      wall.face('flat',red,0,6.4,wall.len,7.54,0.01)
      for (let j=0;j<6;j++) sash(wall,(j+0.5)*wall.len/6,8.21,1.55,2.38,near)
    }
    for (let j=0;j<3;j++) {
      const y = 14.04+j*2.92
      wall.face('flat',j===1 ? 0x435866 : 0x526c78,0,y,wall.len,2.61,0.08)
      wall.ledge(metal,wall.len/2,y,wall.len,0.25,0.41,0.18)
      if (near) for (let x=0.5;x<wall.len;x+=2.41) wall.face('flat',metal,x,y,0.11,2.72,0.12)
    }
  }
  const alley = new Wall(b,...left,...p[4])
  if (near) {
    masonry(w,6.4,13.92)
    masonry(alley,6.4,13.92)
  }
  for (const x of [2,8.8]) sash(alley,x,8.25,1.48,2.26,near)
  // Stepped brick parapet hides the sloped roof edge.
  const step = w.len/15
  for (let j=0;j<15;j++) {
    const h = 0.84+Math.min(j,14-j)*0.47
    const x = (j+0.5)*step
    w.ledge(red,x,13.89+h/2,step+0.006,h,0.3,-0.035)
    if (near) {
      w.face('flat',0x9d8c7e,x-0.12,13.43+h,0.24,0.24,0.132)
      w.ledge(0x763b32,x,13.9+h,step,0.09,0.39,0)
    }
  }
  for (const x of [0.46,7.23,w.len-7.23,w.len-0.46])
    w.ledge(red,x,10.67,0.69,8.24,0.39,0.16)
  w.ledge(0x78372b,mid,13.56,w.len-0.6,0.31,0.28,0.11)
  const y = b.at(...point(w,mid,0.5))+0.1
  sash(w,4.07,y-0.17,3.52,5.12,near)
  sash(w,w.len-4.07,y+0.88,3.52,4.12,near)
  sash(w,mid,14.23,1.63,2.54,near)
  w.face('flat',dark,mid-2.76,y-0.19,5.52,5.36,0.11)
  sash(w,mid,y,4.83,4.81,near)
  if (near) {
    for (const s of [-1,1]) w.ledge(0xa49379,mid+s*0.16,y+1.34,0.042,0.68,0.09,0.22)
    const curve = (a: number) => w.pt(4.07+1.81*Math.cos(a),y+4.92+0.46*Math.sin(a),0.2)
    for (let i=0;i<10;i++) w.b.rod(0x73352b,curve(i*Math.PI/10),curve((i+1)*Math.PI/10),0.19)
  }
  w.ledge(dark,mid,y+5.12,5.57,0.16,1.02,0.5)
  if (near) {
    for (let j=0;j<14;j++) {
      const p = (a: number) => w.pt(mid+2.45*Math.cos(a),y+5.15+1.48*Math.sin(a),0.25)
      b.rod(0x73352b,p(j*Math.PI/14),p((j+1)*Math.PI/14),0.21)
    }
    for (const s of [-1,1]) {
      w.ledge(dark,mid+s*2.58,y+2.51,0.38,5.16,0.64,0.31)
      w.ledge(0x77716a,mid+s*3.19,y+0.36,0.86,0.72,0.84,0.68)
      b.solid('crown',0x465338,...w.pt(mid+s*3.19,y+1.36,0.68),1.21,1.84,1.19)
    }
  }
  return recordProfile(lot,parts)
}

// Clarence has no centre stripe in either approach view. Only suppress
// the generated paint on this segment, leaving the traffic network intact.
export function unstripedClarence(x: number, z: number, endX: number, endZ: number) {
  return x === 1196.91 && z === 1556.24 && endX === 1252.5 && endZ === 1633.3
}

export function clarenceSide(w: Wall, base: number, top: number, near: boolean) {
  if (w.x !== 1240.01 || w.z !== 1625.21 || Math.abs(w.len-37.6)>0.2) return false
  w.face('flat',red,0,base,w.len,top-base)
  if (near) masonry(w,base,top)
  w.face('flat',0x565053,0,base,7.8,11.46-base,0.049)
  w.face('flat',0xd5cec6,0,11.46,7.8,1.49,0.062)
  w.ledge(0x7e4237,w.len/2,12.94,w.len,0.21,0.27,0.12)
  w.ledge(0xb4a797,4,18,8,0.22,0.73,0.32)
  for (let i=0;i<8;i++) {
    const x = 2.3+i*4.65
    const y = w.b.at(...point(w,x,0.26))+0.08
    sash(w,x,i<2 ? y : y+0.74,i<2 ? 1.7 : 1.52, i<2 ? 3.05 : 1.93,near)
    for (const floor of [13.81,18.43]) {
      sash(w,x,floor,1.38,1.97,near)
      if (near) {
        const arc = (a: number) => w.pt(x+0.69*Math.cos(a),floor+1.97+0.61*Math.sin(a),0.13)
        for (let j=0;j<6;j++) w.b.triangle('flat',0x26323b,w.pt(x,floor+1.97,0.13),arc(j*Math.PI/6),arc((j+1)*Math.PI/6))
      }
    }
  }
  return true
}
