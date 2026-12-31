import type { Material } from 'three'
import type { Wall } from './geometry'
import { shrub } from './houseDetails'
import { artwork } from './waterfrontGeometry'

// Only the surveyed Beach, Jefferson and Powell faces. The source ring also includes
// the bridge and pier, which do not share the parking structure's elevations.
export function pierGarage(w: Wall, beach: boolean, base: number, top: number, near: boolean, owned: Material[], northX?: number) {
  const north = northX !== undefined
  const grade = w.b.at(w.x, w.z)
  const step = (top - grade) / 4
  const cream = 0xd7c9ae
  w.face('flat', 0x1f2529, 0, base, w.len, top - base)
  for (let floor = 1; floor <= 4; floor++) {
    const h = grade + step * floor
    w.face('flat', 0x403e39, 0, h - 0.86, w.len, 0.78, 0.03)
    w.ledge(cream, w.len / 2, h - 0.12, w.len, 0.24, 0.68, 0.24)
    w.ledge(north ? 0x87847c : 0x705044, w.len / 2, h + 0.31, w.len, 0.63, 0.16, 0.43)
  }
  const spans = northX === 50.74 ? 8 : north ? Math.max(1, Math.round(w.len / 7.9)) : beach ? 14 : 5
  for (let j = 0; j <= spans; j++) {
    const u = j * w.len / spans
    w.ledge(cream, u, (base + top) / 2, 0.62, top - base, 0.65, 0.24)
    if (near) for (let floor = 1; floor <= 4; floor++)
      w.ledge(cream, u, grade + step * floor - 0.38, 1.39, 0.48, 0.82, 0.3)
  }
  if (north) {
    // Jefferson garage driveway, west of the stair return (121127824130864).
    if (northX === 50.74) {
      const width = 3 * w.len / spans
      w.ledge(0x234274, width / 2, grade + step + 0.28, width, 1.06, 1.35, 0.86)
      if (near) for (let u = 0.15; u < width; u += 0.47)
        w.face('flat', 0x426899, u, grade + step - 0.24, 0.21, 1.04, 1.55)
    }
    if (northX === 120.86)
      w.ledge(0x315479, 1.8, (base + top) / 2, 3.6, top - base, 0.8, 0.54)
    return
  }
  if (!beach) {
    for (const u of [5, w.len - 5])
      w.ledge(0xc8c1ae, u, (top + base) / 2, 10, top - base, 0.82, 0.52)
    if (near) for (let u = 1; u < w.len; u += 1.18) shrub(w, u, 1.45, 1.48)
    return
  }
  w.ledge(0xc8c1ae, 36, (top + base) / 2, 15.4, top - base, 0.82, 0.52)
  if (!near) return
  for (let u = 0; u < w.len; u += 1.18)
    if (u < 14 || u > 24) shrub(w, u, 1.35, 1.23)
  if (typeof document === 'undefined') return
  const key = artwork(w.b, 'pierPublicParking', 512, 160, g => {
    for (let j = 0; j < 16; j++) {
      g.fillStyle = ['#91b0cd', '#85aaca', '#7599bc'][j % 3]
      g.fillRect(j * 32, 0, 32, 160)
    }
    g.fillStyle = '#20354c'
    g.textAlign = 'center'
    g.font = 'bold 76px Arial'
    g.fillText('39', 256, 82)
    g.font = 'bold 39px Arial'
    g.fillText('P U B L I C   P A R K I N G', 256, 139, 490)
  })
  owned.push(w.b.materials[key])
  w.face(key, 0xffffff, 15.55, grade + step, 7.9, step - 0.17, 0.8)
}

// Northwest corner of Beach and Jones, GoProMAX3M 508444431307021
// and 839980607145730. Keep the offset between the two stair walls.
export function jonesGarage(w: Wall, edge: number, base: number, top: number, near: boolean, owned: Material[]) {
  const ochre = 0xb18b48
  const steel = 0x545858
  const grade = w.b.at(-454,-1775)
  const step = (top-grade)/4
  const tower = edge===6 || edge===11 ? 2.25 : w.len
  const start = edge===6 ? w.len-tower : 0
  w.face('flat',0x25282c,0,base,w.len,top-base)
  w.face('flat',ochre,start,base,tower,top-base,0.05)
  if (edge===10) {
    w.face('flat',0x839775,0.54,grade,w.len-1.08,3*step,0.1)
    for (let i=0;i<2;i++) {
      const h = grade+i*step
      w.face('flat',0x738696,0.55,h,w.len-1.1,step,0.13)
      w.ledge(0xb6c2c7,w.len/2,h+step,w.len-0.72,0.45,0.31,0.23)
      if (near) for (const u of [0.58,w.len/2,w.len-0.58])
        w.face('flat',0xafbcbc,u-0.065,h,0.13,step,0.17)
    }
  }
  if (edge===7) {
    w.face('flat',0x56554a,1.35,base,w.len-1.35,top-base-0.6,0.09)
  }
  if (edge!==6 && edge!==11) return
  const offset = edge===11 ? tower : 0
  const width = w.len-tower
  for (let i=1;i<=4;i++) {
    const h = grade+i*step
    w.ledge(steel,offset+width/2,h-0.17,width,0.32,0.49,0.17)
    const height = i===1 ? step : 1.19
    w.face('flat',0x3c4141,offset,h-0.25,width,height,0.19)
    if (near) for (let u=0.1;u<Math.min(28,width);u+=0.37) {
      const x = edge===6 ? width-u : offset+u
      w.face('flat',0x858884,x,h-0.25,0.095,height,0.21)
    }
  }
  for (let u=offset+5;u<offset+width;u+=8)
    w.ledge(steel,u,(top+base)/2,0.34,top-base,0.53,0.22)
  if (edge===11) {
    w.face('flat',0x71889b,offset+1.2,grade,9.5,step,0.1)
    w.ledge(0xa7b6c3,offset+5.95,grade+step-0.27,9.5,0.54,0.35,0.21)
  }
  if (edge!==6 || !near || typeof document==='undefined') return
  const key = artwork(w.b,'jonesPark',128,512,g=>{
    g.fillStyle='#b6c581'
    g.fillRect(0,0,128,512)
    g.translate(64,256)
    g.rotate(-Math.PI/2)
    g.textAlign='center'
    g.fillStyle='#234c79'
    g.font='bold 109px Arial'
    g.fillText('PARK',0,38,480)
  })
  owned.push(w.b.materials[key])
  w.ledge(steel,width-0.9,top-2.62,1.45,5.7,0.43,0.64)
  w.face(key,0xffffff,width-1.6,top-5.42,1.4,5.6,0.88)
}
