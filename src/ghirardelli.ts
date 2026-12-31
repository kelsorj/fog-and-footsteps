import type { Material } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import { arch, shell, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

const stone = 0xe4ceb0, iron = 0x353438, glass = 0x293640

// SF Planning 2017-008875CUA, pp. 36–43 (152 × 19 feet). The bay-facing letters span
// Cocoa and Mustard. Keep the sky visible through the supporting ironwork.
function rooftop(b: Batch, owned: Material[]) {
  const w = new Wall(b, -936.33, -1682, -982.66, -1682)
  const key = artwork(b, 'ghirardelliLetters', 2048, 256, g => {
    g.font = 'bold 268px Georgia, serif'
    g.fillStyle = '#fff4dc'
    g.strokeStyle = '#783d29'
    g.lineWidth = 10
    g.textAlign = 'center'
    g.strokeText('GHIRARDELLI', 1024, 220, 2020)
    g.fillText('GHIRARDELLI', 1024, 220, 2020)
  })
  owned.push(b.materials[key])
  w.face(key, 0xffffff, 0, 40.3, w.len, 7.8, 0.17)
  for (const y of [41.35, 44.05, 46.65])
    w.ledge(iron, w.len / 2, y, w.len, 0.13, 0.18)
  for (let i = 0; i <= 11; i++) {
    const u = 0.65 + i * (w.len - 1.3) / 11
    const base = u > 24 ? 36.07 : 27.78
    b.rod(iron, w.pt(u, base), w.pt(u, 46.8), 0.16, 'matte', 'box')
    b.rod(iron, w.pt(u, base, -5.7), w.pt(u, 46.5), 0.15, 'matte', 'box')
    if (i < 11) b.rod(iron, w.pt(u, 41.25), w.pt(u + (w.len - 1.3) / 11, 46.65), 0.088)
  }
}

// WavyPanels 294619542420739, Larkin at North Point. The survey
// combines the tower and lower wings into one building.
function clockTower(b: Batch, parts: Part[], owned: Material[], near: boolean) {
  const ring: Point[] = [[-906,-1672.5],[-906,-1663.6],[-897.4,-1663.6],[-897.4,-1672.5]]
  const eave = 40.4
  shell(b, parts, ring, 27.78, eave, 0xaa6351)
  const key = artwork(b, 'ghirardelliDial', 256, 256, g => {
    g.translate(128,128)
    g.fillStyle = '#f4e0bc'
    g.textAlign = 'center'
    g.font = 'bold 25px serif'
    for (const n of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']) {
      g.fillText(n, 0, -95)
      g.rotate(Math.PI / 6)
    }
    g.fillStyle = '#392c29'
    g.rotate(-0.83)
    g.fillRect(-5, -72, 10, 85)
    g.rotate(3.15)
    g.fillRect(-3, -99, 6, 115)
  })
  owned.push(b.materials[key])
  const peak: [number,number,number] = [-901.7, 47, -1668.05]
  for (let i = 0; i < 4; i++) {
    const w = new Wall(b, ...ring[i], ...ring[(i+1)%4])
    const m = w.len / 2
    for (const u of [0.42,w.len-0.42]) w.ledge(stone,u,34.1,0.86,12.6,0.44)
    for (const h of [28,29.2,34.5,39.2,40.17])
      w.ledge(stone,m,h,w.len+0.84,0.31,h>39?1.24:0.76)
    w.face(key,0xffffff,m-2.1,34.73,4.2,4.2,0.08)
    w.ledge(stone,m,31.9,2.03,2.63,0.27)
    w.face('flat',glass,m-0.7,30.92,1.4,1.98,0.16)
    w.ledge(stone,m,33.09,2.23,0.3,0.68)
    if (near) for(let j=0;j<10;j++) w.ledge(stone,(j+0.5)*w.len/10,39.69,0.42,0.64,0.8)
    b.triangle('flat',0x8b8274,w.pt(0,eave),w.pt(w.len,eave),peak)
    b.rod(stone,w.pt(0,eave),peak,0.21)
  }
  b.post(iron,...peak,1.08,0.11)
}

// The Larkin entrance sits directly under the east face of the tower.
// WavyPanels 294619542420739 shows a single arch and paired upper lights.
function towerEntrance(w: Wall, base: number, top: number, near: boolean) {
  const width = 8.9
  const m = width/2
  const [x,,z] = w.pt(m,0,0.4)
  const grade = w.b.at(x,z)
  const band = grade + (top-grade)*0.49
  w.face('flat',0xae6554,0,base,width,top-base,0.04)
  w.face('flat',stone,0,base,width,band-base,0.07)
  for (const u of [0.48,width-0.48]) {
    w.ledge(stone,u,(base+top)/2,0.86,top-base,0.51,0.16)
    w.ledge(stone,u,grade+0.88,1.22,2.1,0.77,0.19)
  }
  w.ledge(stone,m,band,width-1,0.68,0.88,0.33)
  w.ledge(stone,m,band-0.43,width-1.33,0.16,0.65,0.3)
  const spring = band-2.2
  arch(w,m,grade-0.21,1.25,spring-grade+0.21,1.25,0.21,0xb49c80,0x192329)
  w.ledge(stone,m,top-2.55,3.38,2.92,0.31,0.14)
  w.face('flat',glass,m-1.26,top-3.76,2.52,2.32,0.35)
  w.ledge(stone,m,top-2.6,0.14,2.4,0.14,0.43)
  w.ledge(stone,m,top-2.16,2.6,0.14,0.14,0.43)
  if (!near) return
  w.ledge(iron,m,spring,2.48,0.11,0.11,0.27)
  w.ledge(iron,m,(grade+spring)/2,0.09,spring-grade,0.12,0.28)
  for (const side of [-1,1]) {
    w.ledge(stone,m+side*1.45,(grade+spring)/2,0.28,spring-grade,0.31,0.21)
    w.ledge(stone,m+side*1.45,spring,0.62,0.24,0.52,0.22)
    w.ledge(iron,m+side*2.15,spring+0.19,0.2,0.5,0.24,0.23)
  }
}

// GoProMAX3M 587535370038546, 669376321227711 and 1521505408359929.
// Retain the mapped courts and use the shared brick material for all wings.
export function ghirardelli(b: Batch, lot: Building, near: boolean, owned: Material[]) {
  const beach = lot.id === '0000879', mill = lot.id === '0002024'
  const cocoa = lot.id === '0001585', mustard = lot.id === '0000969'
  if (!beach && !mill && !cocoa && !mustard) return undefined
  const parts: Part[] = [], p = lot.p, top = lot.top
  shell(b,parts,p,lot.base-6,top,0x995544,0x776d62)
  for (let i=0;i<p.length;i++) {
    const w = new Wall(b,...p[i],...p[(i+1)%p.length])
    if (w.len < 1.2) continue
    const base = lot.base-6
    w.face('brick',0xf3c4b3,0,base,w.len,top-base,0.015,[0,0,w.len/3,(top-base)/3])
    w.ledge(stone,w.len/2,top-0.12,w.len+0.13,0.25,0.43)
    if (w.len < 2.6) continue
    if (mustard && i===23) towerEntrance(w,base,top,near)
    const arcade = beach && (i===23 || i===25)
    const count = Math.max(1,Math.round(w.len/(arcade?6.2:3.56)))
    const pitch = w.len/count
    if (arcade) w.ledge(iron,w.len/2,top-3.56,w.len,0.27,0.84,0.29)
    for (let j=0;j<count;j++) {
      const u = pitch*(j+0.5)
      if (mustard && i===23 && u-pitch*0.28<8.9) continue
      const [x,,z] = w.pt(u,0,0.33)
      const y = b.at(x,z)
      if (arcade) {
        const span = pitch*0.79
        arch(w,u,y-0.22,span/2,Math.max(1,top-y-5.39),1.76,0.07,iron,glass)
        w.face('flat',glass,u-pitch/2,top-3.45,pitch,3.13,0.22)
        for (const d of [-pitch/2,0]) w.ledge(iron,u+d,top-1.86,0.13,3.16,0.24,0.32)
        // Beach Street, Mapillary 587535370038546. Narrow balcony guards,
        // divided fanlights and the west parking portal.
        if (near) {
          for (const d of [-0.25,0.25]) {
            const center = u + pitch*d
            w.face('flat',0x546474,center-pitch*0.24,top-3.4,pitch*0.48,3,0.24)
            w.ledge(iron,center,top-1.88,0.067,3.08,0.1,0.32)
            w.ledge(iron,center,top-3.48,pitch*0.41,0.16,0.86,0.61)
            w.ledge(iron,center,top-2.66,pitch*0.41,0.06,0.06,1.01)
            for (let n=-4;n<=4;n++)
              w.ledge(iron,center+n*pitch*0.05,top-3.07,0.033,0.82,0.04,1.01)
          }
          if (i===23 && j===count-1) {
            w.face('flat',0x18191e,u-span/2,y-0.1,span,2.17,0.12)
            w.ledge(0xd5af58,u,y+1.98,span*0.83,0.075,0.11,0.18)
            if (typeof document !== 'undefined') {
              const key = artwork(b,'ghParking',128,128,g=>{
                g.fillStyle='#174177'
                g.beginPath()
                g.arc(64,64,63,0,2*Math.PI)
                g.fill()
                g.fillStyle='white'
                g.font='bold 94px Arial'
                g.fillText('P',33,97)
              })
              owned.push(b.materials[key])
              w.face(key,0xffffff,u-span/2-0.35,y+2.03,0.91,0.91,0.34)
            }
          } else {
            const spring = y-0.22+Math.max(1,top-y-5.39)
            w.ledge(iron,u,spring,span,0.1,0.18,0.16)
            for (const t of [-0.5,0,0.5]) {
              const h = spring-y+1.76*Math.sqrt(1-t*t)
              w.ledge(iron,u+t*span/2,y+h/2,0.075,h,0.11,0.15)
            }
            w.face('flat',0x526575,u-span/2,y+0.21,span,0.55,0.11)
          }
        }
        continue
      }
      // North Point, GoProMAX3M 1521505408359929. The light three-window
      // panel and its courses belong to the lower two floors.
      if (cocoa && i===2 && j>=7 && j<=13) {
        const center = pitch*10.5+1.1
        const grade = b.at(p[2][0]+center,p[2][1])
        const floor = 3.84
        const bay = center + (j-10)*2.52
        w.face('flat',0xad5941,u-pitch/2,grade+0.8,pitch,2*floor-0.8,0.03)
        if (j===10) w.face('flat',0xd4bfa4,center-3.78,grade+0.8,7.56,2*floor-0.8,0.056)
        for (const h of [0.8,floor,2*floor])
          w.ledge(stone,u,grade+h,pitch,0.34,0.25,0.13)
        if (near && (j===9 || j===11)) {
          const edge = center + (j-10)*3.78
          for (let n=0;n<18;n++)
            w.ledge(stone,edge,grade+1.15+n*0.4,n%2 ? 0.44 : 0.62,0.38,0.19,0.16)
        }
        for (let k=0;k<2;k++) {
          const sill = grade+floor*k+(j===10 ? 1.18 : 1.74)
          const h = grade+floor*k+3.35-sill
          const half = j===10 ? 0.56 : 0.67
          if (near) {
            arch(w,bay,sill,half,h,0.16,0.13,iron,glass)
            for (let n=1;n<4;n++)
              w.face('flat',iron,bay-half,sill+h*n/4,half*2,0.049,0.19)
            w.face('flat',iron,bay-0.03,sill,0.06,h,0.19)
            for (const side of [-1,1])
              b.rod(stone,w.pt(bay,sill+h+0.29,0.2),w.pt(bay+side*(half+0.15),sill+h+0.14,0.2),0.24,'matte','box')
          } else w.face('flat',glass,bay-half,sill,half*2,h,0.09)
          w.ledge(stone,bay,sill,half*2+0.19,0.1,0.24,0.14)
        }
      }
      const levels = Math.max(1,Math.round((top-y)/4.15))
      const step = (top-y)/levels
      if (step < 2.4) continue
      const span = pitch * (mill ? 0.49 : 0.56)
      for (let k=0;k<levels;k++) {
        if (cocoa && i===2 && j>=7 && j<=13 && k>=levels-2) continue
        const sill = top - (k+1)*step + 0.73
        const height = step-1.39
        w.face('flat',glass,u-span/2,sill,span,height,0.044)
        w.ledge(stone,u,sill,span+0.24,0.14,0.26,0.1)
        w.ledge(stone,u,sill+height,span+0.28,0.22,0.22,0.08)
        if (near) {
          w.face('flat',iron,u-0.05,sill,0.1,height,0.065)
          w.face('flat',iron,u-span/2,sill+height*0.63,span,0.092,0.065)
        }
      }
    }
  }
  if (mustard) clockTower(b,parts,owned,near)
  if (cocoa) rooftop(b,owned)
  return recordProfile(lot,parts)
}

// Polk Street, Mapillary 669376321227711. Closed service frontage only.
// Keep the adjoining Cocoa wall and the original collision ring independent.
export function polkServiceWall(w: Wall, base: number, top: number, near: boolean) {
  const [x,,z] = w.pt(7,0,0.3)
  const grade = w.b.at(x,z)
  const brick = 0xbb674a
  w.face('flat',brick,0,base,w.len,top-base)
  w.ledge(stone,w.len/2,top-0.12,w.len,0.24,0.36)
  const shutter = (u: number, width: number, y: number, color: number) => {
    const h = grade + 4.2 - y
    w.face('flat',iron,u,y,width,h,0.03)
    w.face('flat',color,u+0.1,y,width-0.2,h-0.53,0.055)
    if (near) for (let v=y+0.15;v<grade+3.65;v+=0.14)
      w.face('flat',iron,u+0.1,v,width-0.2,0.018,0.07)
  }
  shutter(0.28,6.38,grade-0.85,0x887f76)
  w.face('flat',0xcac1ac,0.38,grade-0.82,6.18,1.42,0.09)
  shutter(9.83,3.48,grade-0.24,0x423936)
  w.ledge(stone,11.57,grade+4.42,3.82,0.56,0.32,0.17)
  for (let i=0;i<6;i++) {
    const u = 7.8+i*1.29
    w.face('flat',glass,u-0.49,top-3.12,0.98,2.21,0.05)
    w.ledge(stone,u,top-3.14,1.11,0.13,0.21,0.12)
    if (near) w.face('flat',iron,u-0.49,top-2.07,0.98,0.07,0.08)
  }
  for (const [u,h,size] of [[14.23,3.8,0.81],[8.96,1.4,0.42]]) {
    w.face('flat',iron,u,grade+h,size,size,0.06)
    if (near) for (let j=1;j<6;j++)
      w.face('flat',0x716660,u,grade+h+j*size/6,size,0.033,0.08)
  }
}

// Hyde and Beach, Mapillary 371629767816884 and 1353930575351259.
// Preserve the surveyed roof and only replace the two street-facing walls.
export function hydeBrickWall(w: Wall, base: number, top: number, near: boolean, beach: boolean) {
  const brick = 0xb05e40
  const trim = 0xd28b63
  const sill = 0xc3a58a
  const [cx,,cz] = w.pt(beach ? 0 : w.len,0,0.2)
  const level = (top-w.b.at(cx,cz))/10
  const count = beach ? 10 : 15
  const bay = w.len/count
  w.face('flat', brick, 0, base, w.len, top-base)
  for (const [y,h,depth] of [[top-0.18,0.35,0.55],[top-1,0.23,0.42],[top-5.4*level,0.27,0.39]])
    w.ledge(trim,w.len/2,y,w.len,h,depth,0.14)
  for (let j=0;j<count;j++) {
    const u = (j+0.5)*bay
    const [x,,z] = w.pt(u,0,0.2)
    const grade = w.b.at(x,z)
    const low = Math.min(grade+0.89,top-8.1*level)
    const wide = beach ? 1.42 : 1.06
    if (near) {
      arch(w,u,low,wide,top-7.1*level-low,0.42,0.12,trim,glass)
      arch(w,u,top-4.85*level,0.74,2.34*level,0.26,0.12,trim,glass)
      w.ledge(iron,u,top-7.86*level,wide*2,0.11,0.11,0.19)
      w.ledge(iron,u,top-3.61*level,0.086,2.56*level,0.1,0.19)
      w.ledge(trim,u,top-1.45*level,0.36,0.42,0.29,0.16)
    } else {
      w.face('flat',glass,u-wide,low,wide*2,top-6.89*level-low,0.06)
      w.face('flat',glass,u-0.74,top-4.85*level,1.48,2.47*level,0.06)
    }
    w.ledge(sill,u,low,wide*2+0.34,0.16,0.4,0.12)
    w.ledge(sill,u,top-4.85*level,1.74,0.12,0.3,0.11)
    if (j%3===0 || j===count-1)
      w.ledge(brick,j*bay+0.25,(base+top)/2,0.53,top-base,0.5,0.17)
  }
}

// Southwest corner of Beach and Hyde. marker_geo1 773876468568385 and
// GoProMAX3M 901527224544607 show two tiers of bays over a dark storefront.
export function hydeCornerWall(w: Wall, base: number, top: number, near: boolean) {
  const cream = 0xeee3c9
  const sage = 0xb9c1ab
  const trim = 0x788175
  const shop = top-6.93
  const mid = w.len/2
  w.face('flat',sage,0,base,w.len,top-base)
  w.face('flat',0x41483f,0,base,w.len,shop-base,0.035)
  w.ledge(iron,mid,top-0.37,w.len+0.08,0.34,0.62,0.19)
  w.ledge(cream,mid,top-0.12,w.len+0.12,0.17,0.75,0.26)
  w.ledge(trim,mid,shop,w.len+0.05,0.41,0.59,0.2)
  w.ledge(iron,mid,shop-0.28,w.len+0.06,0.17,0.85,0.32)
  if (w.len < 0.62) return
  const spans = Math.max(1, Math.round(w.len/2.62))
  const pitch = w.len/spans
  for (let i=0;i<spans;i++) {
    const u = (i+0.5)*pitch
    const [x,,z] = w.pt(u,0,0.3)
    const bottom = w.b.at(x,z)+0.48
    if (shop-bottom>0.65) {
      w.face('flat',0x213039,u-pitch*0.45,bottom,pitch*0.9,shop-bottom-0.53,0.07)
      if (near) {
        w.ledge(0x726a5d,u,shop-0.62,pitch,0.16,0.32,0.14)
        w.face('flat',iron,u-0.035,bottom,0.07,shop-bottom-0.5,0.12)
      }
    }
    for (const sill of [shop+0.83,shop+3.95]) {
      const width = pitch*0.73
      w.face('flat',0x394a54,u-width/2,sill,width,2.01,0.05)
      w.ledge(cream,u,sill,width+0.17,0.17,0.29,0.14)
      if (!near) continue
      for (const t of [-0.5,0,0.5])
        w.face('flat',cream,u+t*width-0.04,sill,0.08,2.05,0.11)
      w.face('flat',cream,u-width/2,sill+1.39,width,0.07,0.12)
      w.ledge(trim,u,sill-0.42,width,0.48,0.17,0.09)
      w.ledge(cream,u,sill-0.41,width*0.68,0.21,0.16,0.14)
    }
  }
}

// Opposite the pale bays, the southeast corner has continuous vertical
// masonry piers and dark recessed glazing, including the angled return.
export function hydeEastWall(w: Wall, base: number, top: number, near: boolean) {
  const wall = 0x8e5140
  const frame = 0x343335
  const mid = w.len/2
  w.face('flat',wall,0,base,w.len,top-base)
  w.ledge(wall,mid,top-0.15,w.len,0.29,0.47,0.12)
  if (w.len < 1) return
  const spans = Math.max(1,Math.round(w.len/3.9))
  const pitch = w.len/spans
  for (let i=0;i<spans;i++) {
    const u = pitch*(i+0.5)
    const width = pitch*0.77
    w.face('flat',frame,u-width/2,top-9.45,width,9.06,0.04)
    for (const sill of [top-9.28,top-6.32,top-3.36]) {
      w.face('flat',0x384a5c,u-width/2+0.11,sill,width-0.22,2.42,0.09)
      if (near) w.face('flat',frame,u-0.043,sill,0.086,2.42,0.12)
    }
    w.ledge(wall,u-pitch/2+0.13,top-4.89,0.29,9.54,0.41,0.14)
    w.face('flat',0x272329,u-width/2,base,width,top-9.91-base,0.07)
  }
}
