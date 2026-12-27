import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { type Part, point, shell, volume } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

const iron = 0x303033
function windowGrid(w: Wall, x: number, y: number, width: number, h: number, near: boolean, nx = 1, ny = 1) {
  const left = x - width / 2
  w.face('flat', 0x414b58, left, y, width, h, 0.07)
  if (!near) return
  w.face('flat', 0x6d8192, left, y + h * 0.64, width, h * 0.36, 0.08)
  for (let j = 0; j <= nx; j++) w.face('flat', iron, left + width * j / nx - 0.028, y, 0.056, h, 0.092)
  for (let j = 0; j <= ny; j++) w.face('flat', iron, left, y + h * j / ny - 0.028, width, 0.056, 0.094)
}

function rail(w: Wall, x: number, y: number, width: number, depth: number) {
  w.ledge(iron, x, y, width, 0.18, depth, depth / 2)
  w.ledge(iron, x, y + 1, width, 0.05, 0.05, depth)
  for (const s of [-1,1]) w.ledge(iron, x + s * width / 2, y + 1, 0.05, 0.05, depth, depth / 2)
  for (let i = 0; i <= 14; i++) w.face('flat', iron, x - width / 2 + i * width / 14, y, 0.035, 1, depth)
}

function office139(w: Wall, near: boolean, owned: MeshLambertMaterial[]) {
  const pitch = w.len / 6
  const mid = pitch * 2.5
  w.ledge(iron, w.len / 2, 12.58, w.len, 0.34, 0.52, 0.24)
  w.ledge(iron, w.len / 2, 9.36, w.len - 2, 0.29, 0.31, 0.15)
  for (let j = 0; j < 6; j++) {
    const x = (j + 0.5) * pitch
    const y = w.b.at(...point(w, x, 0.45)) + 0.12
    const start = j === 0 || j === 5 ? y + 0.69 : y - 0.2
    windowGrid(w, x, start, pitch - 1.26, 12.31 - start, near, j === 2 ? 3 : 1, 2)
    for (let i = 0; i < 5; i++) {
      windowGrid(w, x, 13.03 + i * 3.8, 2.37, 2.68, near)
      if (near && i === 0) rail(w, x, 12.99, 2.51, 0.71)
    }
    if (!near) continue
    if (j !== 0) for (let k = 0; k < 9; k++)
      w.face('flat', 0x754137, x - pitch / 2 - 0.49, 6.85 + k * 0.64, 0.98, 0.045, 0.05)
    if (j === 2) {
      w.ledge(iron, mid, 9.59, 4.13, 0.32, 2.08, 1.02)
      for (const dx of [-0.21, 0.21]) w.ledge(0xb5a996, mid + dx, y + 1.32, 0.045, 0.95, 0.05, 0.18)
      w.b.rod(iron, w.pt(mid + 0.25, 12.31, 0.13), w.pt(mid + 1.48, y, 0.13), 0.19)
    }
  }
  if (!near) return
  const key = artwork(w.b, 'townsend-139', 256, 128, g => {
    g.fillStyle = '#e9dbc1'
    g.font = '48px Georgia'
    g.textAlign = 'center'
    g.fillText('139', 128, 47)
    g.fillStyle = '#164d7f'
    g.fillRect(0, 64, 256, 64)
    g.fillStyle = '#e3e7e9'
    g.font = 'bold 24px Arial'
    g.fillText('FOR LEASE', 128, 104)
  })
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, mid - 0.84, 9.36, 1.68, 0.44, 2.09, [0, 0.5, 1, 1])
  w.face(key, 0xffffff, w.len - 1.08, 10.14, 1.01, 1.15, 0.14, [0, 0, 1, 0.5])
}

function office135(w: Wall, near: boolean, owned: MeshLambertMaterial[]) {
  const pitch = w.len / 5
  w.face('flat', 0x84929d, 0, 5.42, w.len, 7.01, 0.031)
  for (const y of [11.16,12.46,28.48]) w.ledge(0x81909c, w.len / 2, y, w.len, 0.16, 0.43, 0.2)
  for (let j = 0; j < 5; j++) {
    const x = pitch * (j + 0.5)
    const floor = w.b.at(...point(w, x, 0.38)) + 0.12
    const door = j === 0 || j === 4
    windowGrid(w, x, floor - 0.25, pitch - 0.76, 11.15 - floor, near, door ? 3 : 2, 1)
    if (near && door) {
      const h = j === 0 ? 2.99 : 3.42
      w.face('flat', 0x2e343b, x - 1.36, floor - 0.18, 2.72, h, 0.143)
      for (const dx of [-1.31,0,1.31]) w.face('flat', iron, x + dx, floor, 0.076, h, 0.158)
      for (const dx of [-0.14,0.14]) w.ledge(0xbab2a6, x + dx, floor + 1.14, 0.045, 0.62, 0.05, 0.21)
    }
    if (near && j === 1) {
      for (let k = 0; k < 8; k++) w.face('flat', 0xc59b65, x - 1.46 + k * 0.38, floor + 1.86, 0.032, 0.41, 0.115)
      w.face('flat', 0x71523e, x - 1.52, floor + 0.11, 3.04, 0.49, 0.125)
    }
    if (near && j < 2) {
      w.face('flat', 0x728391, x - pitch / 2, 9.46, pitch, 0.38, 0.15)
      for (const dx of [-1.68,1.68]) for (let k = 0; k < 7; k++)
        w.face('flat', iron, x + dx - 0.42, 9.89 + 0.13 * k, 0.84, 0.092, 0.13)
    }
    for (let i = 0; i < 4; i++) {
      const y = 12.93 + 3.86 * i
      for (const dx of [-0.91,0.91]) windowGrid(w, x + dx, y, 1.49, 2.69, near, 3, 5)
      if (!near || !door) continue
      const f = y - 0.46
      rail(w, x, f, 3.86, 1.02)
      if (i === 3) continue
      const direction = j ? 1 : -1
      for (const d of [0.26,0.95]) w.b.rod(iron, w.pt(x - direction * 1.4, f, d), w.pt(x + direction * 1.4, f + 3.86, d), 0.077)
      for (let k = 1; k < 14; k++) w.ledge(iron, x + direction * (k - 7) * 0.2, f + 3.86 * k / 14, 0.22, 0.044, 0.71, 0.6)
    }
  }
  if (!near) return
  const key = artwork(w.b, 'townsend-sap', 256, 128, g => {
    for (let k = 0; k < 64; k++) {
      g.fillStyle = k < 30 ? '#51a8da' : '#2084c8'
      g.fillRect(0, 2 * k, 256 - k * 1.91, 2)
    }
    g.fillStyle = '#ffffff'
    g.font = 'bold 82px Arial'
    g.fillText('SAP', 4, 87)
  })
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, w.len / 2 - 0.94, 11.31, 1.88, 0.94, 0.23)
}

export function townsendOffices(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id==='0003464' && p.length===11 && p[0][0]===1044.84) return luskTower(b,lot,near)
  if (p.length !== 4) return
  const sap = lot.id === '0002920' && p[0][0] === 1386.87 && p[0][1] === 1597.11
  if (!sap && (lot.id !== '0002604' || p[0][0] !== 1365.83 || p[0][1] !== 1612.19)) return
  const parts: Part[] = []
  const front = new Wall(b, ...p[1], ...p[2])
  const roof = sap ? 28.69 : 31.92
  shell(b, parts, p, 5.36, roof, sap ? 0xcfd3d4 : 0x994d41)
  for (let i = 0; i < 4; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % 4])
    if (near && !sap) w.face('brick', [1.78,1.19,1.04], 0, 5.37, w.len, 26.5, 0.019, [0,0,w.len / 0.81,31])
    if (i === 1) (sap ? office135 : office139)(w, near, owned)
    if (i === 3 || (i === 2 && !sap)) {
      const n = i === 2 ? 10 : 7
      for (let j = 0; j < n; j++) for (let k = 0; k < (sap ? 5 : 6); k++)
        windowGrid(w, (j + 0.5) * w.len / n, k ? 9.23 + k * 3.8 : 7.24, 1.82, k ? 2.62 : 4.6, false)
    }
  }
  if (!sap) for (const [x,y,width,depth,top] of [[11,-22,8,10,35.87],[8,-12,4,6,34.6],[23,-26,5,5,34.8]])
    shell(b, parts, volume(front, x, y, width, depth, 0, 0).p, 31.92, top, 0xa2998f)
  return recordProfile(lot, parts)
}

// This specific rectification includes most of the neighboring brick wall
// on its right. Keep the two complete window pairs and rebuild the lost bay.
export function townsendPhoto(w: Wall, name: string, photo: string, base: number, floor: number, roof: number) {
  if (name !== '0006227-2' || photo !== '1370409137838304' || w.x !== 1396.1 || w.z !== 1543.15) return false
  const cut = 4.44
  const ledge = floor + (roof - floor) * 0.383
  const tint: [number, number, number] = [2.18, 2.07, 1.92]
  w.face(name, tint, cut, floor - 0.22, w.len - cut, roof - floor + 0.22, 0.041, [0.047, 0.024, 0.747, 1])
  // Repeat the adjacent pair above the driveway, where the image ends.
  w.face(name, tint, 0, ledge, cut, roof - ledge, 0.041, [0.07, 0.407, 0.35, 1])
  w.face('flat', 0x333742, 0, base, w.len, ledge - base, 0.036)
  w.face('flat', 0xadb8c1, 0, ledge, cut, roof - ledge, 0.035)
  w.face('flat', 0x746f69, 0.68, floor - 0.29, 3.14, 3.98, 0.05)
  w.face('flat', 0x343338, 0.71, floor - 0.27, 0.78, 3.95, 0.066)
  w.ledge(0x353a43, w.len / 2, ledge, w.len, 0.19, 0.32, 0.14)
  w.ledge(0x676f76, w.len / 2, roof - 0.21, w.len, 0.21, 0.56, 0.28)
  return true
}

// The north side garage photos include the adjoining building on the left
// and parked cars at the bottom. Anchor the retained door panels at grade.
export function northTownsendPhoto(w: Wall, name: string, photo: string, floor: number, roof: number) {
  // The left quarter of the source is across Clyde. Reuse a complete
  // window bay at the cropped right end and give the flutes real relief.
  if(name==='0002834-3' && photo==='1108405397926479' && w.x===1112.15){
    const bay=w.len/5, jade=0x278372, stone=0xc6c1ae
    const spans=[[0.28,0.435],[0.435,0.61],[0.61,0.825],[0.825,0.989],[0.435,0.61]]
    w.face('flat',jade,0,floor-0.45,w.len,1.29,0.03)
    for(const [i,[left,right]] of spans.entries()){
      w.face(name,0xffffff,i*bay,floor-0.11,bay,roof-floor+0.11,0.06,[left,0.025,right,1])
    }
    for(let i=0;i<=5;i++){
      const x=0.19+(w.len-0.38)*i/5
      const h=roof-floor+(i===2 || i===3 ? 1.19 : 0.48)
      w.ledge(stone,x,floor+h/2,0.59,h,0.38,0.2)
      w.face('flat',jade,x-0.15,floor,0.3,h-0.14,0.41)
    }
    for(let i=-3;i<=3;i++){
      const h=1.74-Math.abs(i)*0.32
      w.ledge(i%2 ? jade : 0x459a88,w.len/2+i*0.45,roof+h/2-0.12,0.45,h,0.54,0.25)
    }
    return true
  }
  // Exclude the parked car and the image of Third wrapping around the right edge.
  if(name==='0002210-0' && photo==='4211364599108605' && w.x===1160.53){
    const start=floor+4.83
    w.face('flat',0x98959d,0,floor-1,w.len,5.85,0.028)
    for(const [x,width,n] of [[0,4.58,8],[6.54,2.12,2],[10.9,3.75,3],[15.74,7.88,6]]){
      w.face('flat',0x374850,x,floor-0.24,width,4.79,0.04)
      for(let j=1;j<n;j++) w.face('flat',0x22292f,x+width*j/n,floor,0.09,4.55,0.05)
      w.face('flat',0x22292f,x,floor+3.23,width,0.12,0.06)
    }
    w.ledge(0x323239,12.77,floor+3.34,4.16,0.18,0.88,0.44)
    w.face(name,0xffffff,0,start,w.len,roof-start,0.06,[0,0.264,0.85,1])
    return true
  }
  const grid = name === '0002044-2' && photo === '1713157012739154' && w.x === 1305.81 && w.z === 1578.15
  const parking = name === '0003021-0' && photo === '3648978492073464' && w.x === 1320.23 && w.z === 1568.8
  if (!grid && !parking) return false
  const y = floor - 0.16
  const h = roof - y
  if (grid) {
    const span = w.len * 0.75
    const tint: [number,number,number] = [1.35,1.73,1.06]
    w.face(name,tint,0,y,span,h,0.052,[0.237,0.129,0.991,1])
    // The camera stopped at the third bay. Repeat the upper grid once
    // and model the narrower pedestrian entry visible from the east.
    const split = y + h * 0.455
    w.face(name,tint,span,split,w.len-span,roof-split,0.052,[0.751,0.525,0.991,1])
    w.face('flat',0x827c75,span,y,w.len-span,split-y,0.049)
    w.face('flat',0x232528,span+1.06,y,1.94,2.99,0.074)
    w.face('flat',0x939593,span+2,y,0.052,2.99,0.091)
    for (let j=0;j<4;j++) w.face('flat',0x364049,span+0.3+j*0.87,split-1.18,0.72,0.83,0.075)
    w.ledge(0x49494a,w.len/2,y+h*0.437,w.len,0.16,0.4,0.18)
    for (const x of [span+1.85,span+2.22]) w.ledge(0xaea99c,x,y+1.38,0.045,0.56,0.12,0.15)
  } else {
    w.face(name,[1.54,1.56,1.62],0,y,w.len,h,0.052,[0.12,0.145,1,1])
    w.ledge(0x424647,w.len/2,y+h*0.502,w.len,0.12,0.29,0.12)
    w.ledge(0x414448,w.len*0.235,y+h*0.385,0.11,1.97,1.53,0.74)
  }
  return true
}

// The 164 Townsend image starts on the neighboring brick warehouse and
// stops just inside the last garage. Repeat one complete garage bay there.
export function townsend164(w: Wall, photo: string, floor: number, roof: number) {
  if (photo !== '752310547611055' || w.x !== 1269.52 || w.z !== 1604.82) return false
  const y = floor - 0.12, step = w.len/4
  const tint: [number,number,number] = [1.38,1.44,1.62]
  for (let i=0;i<4;i++) {
    const left = [0.198,0.44,0.683,0.683][i]
    w.face('0002005-0',tint,i*step,y,step,roof-y,0.055,[left,0.097,left+0.242,1])
  }
  w.ledge(0x464446,w.len/2,y+(roof-y)*0.798,w.len,0.14,0.29,0.12)
  return true
}

// Both narrow towers belong to the parking building. Its eastern tower
// is fully visible only in the left margin of the next wall photograph.
export function townsendTowersPhoto(w: Wall, photo: string, adjacent: string | undefined, floor: number, roof: number) {
  if (photo !== '1264286958507753' || adjacent !== '1713157012739154' ||
      w.x !== 1283.23 || w.z !== 1594.86) return false
  const y = floor - 0.16, width = w.len*0.132
  const tint: [number,number,number] = [1.18,1.28,1.45]
  w.face('0001102-1',tint,0,y,w.len-width,roof-y,0.058,[0.155,0.064,0.938,1])
  w.face('0002044-2',[1.33,1.59,1.21],w.len-width,y,width,roof-y,0.059,[0.022,0.089,0.217,0.921])
  const band = y + (roof-y)*0.78
  w.ledge(0xbbb5aa,w.len/2,band,w.len-2*width,0.13,0.28,0.12)
  // The photographed balustrades already include the rails. Only
  // project their slabs, following the separate scales of the two crops.
  w.ledge(0xc9c3b5,width/2,y+(roof-y)*0.762,width*0.82,0.1,0.46,0.21)
  w.ledge(0xc9c3b5,w.len-width/2,y+(roof-y)*0.626,width*0.82,0.1,0.46,0.21)
  return true
}

// The bottom of the 180 Townsend photograph is obscured by cars. Extend
// the arched door and the four window sills below the unobstructed crop.
export function townsend180(w: Wall, photo: string, floor: number, roof: number) {
  if (photo !== '1723161938333092' || w.x !== 1222.24 || w.z !== 1637.82) return false
  const y = floor - 0.13
  const bottom = y + 1.16
  const pitch = w.len/5
  const tint: [number,number,number] = [1.64,1.68,1.78]
  w.face('flat',0x51494c,0,y,w.len,bottom-y+0.04,0.05)
  for (let i=0;i<5;i++) {
    const center = [0.22,0.418,0.616,0.812,0.418][i]
    const x = (i+0.5)*pitch
    w.face('0003782-3',tint,x-pitch/2,bottom,pitch,roof-bottom,0.065,[center-0.098,0.151,center+0.098,1])
    if (i===2) {
      w.face('flat',0x282526,x-1.44,y,2.88,1.23,0.081)
      for (const u of [-0.8,0,0.8]) w.face('flat',0x887d76,x+u,y,0.06,1.22,0.098)
    } else {
      w.face('flat',0x28272b,x-1.04,y+0.68,2.08,0.54,0.089)
      w.ledge(0x8b5243,x,y+0.67,2.22,0.11,0.26,0.13)
    }
  }
  const cornice = roof - (roof-bottom)*0.264
  w.ledge(0xaca29a,w.len/2,cornice,w.len,0.19,0.73,0.35)
  for (let i=0;i<28;i++) w.ledge(0x978b82,w.len*(i+0.5)/28,cornice-0.22,0.16,0.31,0.48,0.24)
  return true
}

// Third and Ritch returns at Townsend, August 2025. Keep the existing
// photographic Townsend walls separate from their perpendicular returns.
export function townsendReturns(w: Wall,id:string,i:number,base:number,top:number,near:boolean){
  if(id==='0002834' && (i===0 || i===2)){
    w.face('flat',0xbcb7a9,0,base,w.len,top-base)
    w.face('flat',0x327465,0,base,w.len,1.48,0.06)
    return true
  }
  const third=id==='0002210' && i===1 && w.x===1180.24
  const ritch=id==='0006267' && i===1 && w.x===1126.57
  if(!third && !ritch) return false
  const steel=0x343841, brick=0x985343
  w.face('flat',third ? 0xcc7869 : brick,0,base,w.len,top-base)
  if(ritch){
    for(let j=0;j<6;j++){
      const x=j*w.len/6
      w.face('flat',0x393337,x+0.3,8.65,w.len/6-0.59,2.52,0.04)
      if(near) w.ledge(brick,x+0.16,9.6,0.27,5.68,0.22,0.1)
    }
    w.ledge(0x714637,w.len/2,top-0.21,w.len,0.36,0.56,0.26)
    return true
  }
  w.face('flat',0x74717a,0,base,w.len,11.54-base,0.03)
  w.face('flat',0xbac0c4,0,11.54,5.52,top-11.54,0.05)
  const bay=w.len/7
  for(let j=0;j<7;j++){
    const x=j*bay+0.52, width=bay-1.13
    w.face('flat',steel,x,base,width,11.21-base,0.07)
    w.face('flat',j===0 ? 0x54575c : 0x788785,x+0.12,7.22,width-0.24,3.36,0.1)
    if(near) for(let n=1;n<3;n++) w.face('flat',steel,x+n*width/3,7.22,0.08,3.36,0.14)
    for(let k=0;k<3;k++){
      const y=11.65+k*5.04
      const wide=j===0 || j%2===1
      const u=wide ? x : x+0.7, span=wide ? width : width-1.4
      w.face('flat',steel,u,y,span,4.55,0.09)
      if(!near) continue
      w.face('flat',j===0 ? 0x91a6ac : 0x696979,u+0.1,y+0.65,span-0.2,3.78,0.12)
      for(let n=1;n<3;n++) w.face('flat',steel,u+n*span/3,y+0.65,0.074,3.78,0.15)
      w.face('flat',steel,u,y+3.42,span,0.09,0.16)
      if(wide && j>0){
        w.ledge(steel,u+span-0.76,y+0.09,1.54,0.15,0.69,0.34)
        w.ledge(steel,u+span-0.76,y+1.03,1.54,0.06,0.06,0.66)
        for(let m=0;m<5;m++) w.ledge(steel,u+span-1.49+m*0.36,y+0.57,0.04,0.93,0.04,0.66)
      }
    }
  }
  return true
}

// B23 returns at Townsend and Lusk put the main parapet below the inset
// upper floor and the mechanical room. Dimensions here are in frontage axes.
function luskTower(b:Batch,lot:Building,near:boolean){
  const p=lot.p, parts:Part[]=[]
  const w=new Wall(b,...p[0],...p[1])
  const clay=0xb97560, glass=0x293137
  shell(b,parts,p,lot.base,27.18,clay)
  for(let i=0;i<p.length;i++){
    const side=new Wall(b,...p[i],...p[(i+1)%p.length])
    const bays=Math.max(1,Math.round(side.len/7.6))
    for(let k=0;k<5;k++){
      const y=9.24+3.65*k
      side.face('flat',glass,0,y,side.len,2.24,0.045)
      if(!near || bays===1) continue
      for(let n=1;n<bays;n++) side.ledge(clay,n*side.len/bays,y+1.12,0.56,2.28,0.29,0.08)
      for(let n=1;n<bays*4;n++) if(n%4) side.face('flat',0x171f26,n*side.len/(4*bays),y,0.07,2.24,0.075)
    }
  }
  const inset=volume(w,11,-16.7,21.4,24.8,27.18,31.25)
  shell(b,parts,inset.p,27.18,31.25,clay)
  for(let i=0;i<4;i++){
    const wall=new Wall(b,...inset.p[i],...inset.p[(i+1)%4])
    wall.face('flat',glass,0.32,27.63,wall.len-0.64,2.47,0.04)
  }
  shell(b,parts,volume(w,4.8,-13.4,8.2,9.8,31.25,35.76).p,31.25,35.76,0x91877e)
  // Low terrace and two wings leave a recessed approach to the glass lobby.
  for(const [left,right,depth] of [[-0.8,10.2,6.8],[17.9,24.2,4.9]]){
    shell(b,parts,volume(w,(left+right)/2,depth/2,right-left,depth,lot.base,8.64).p,lot.base,8.64,clay)
    w.face('flat',0x663f36,left,7.54,right-left,0.22,depth+0.06)
    if(near) w.ledge(0x596340,(left+right)/2,8.98,right-left-0.45,0.69,0.95,depth-0.84)
  }
  shell(b,parts,volume(w,14.05,1.76,7.6,3.52,lot.base,14.1).p,lot.base,14.1,0x475562)
  w.face('flat',glass,11.82,lot.base,4.46,3.42,3.56)
  w.ledge(0x858786,14.05,8.1,5.12,0.32,2.36,4.62)
  if(near){
    for(let j=0;j<=6;j++) w.face('flat',0xb4b6b4,10.25+j*1.26,lot.base,0.07,14.1-lot.base,3.61)
    for(let j=0;j<5;j++) w.face('flat',0x8b9399,10.25,8.32+j*1.4,7.6,0.07,3.62)
  }
  return recordProfile(lot,parts)
}

// The older oblique image indexed to the end wall shows the long Townsend
// frontage. Retain only the furniture banner still visible in August 2025.
export function buttercupWarehouse(b:Batch,lot:Building,near:boolean,owned:MeshLambertMaterial[]){
  const p=lot.p
  if(lot.id!=='0003204' || p.length!==4 || p[3][0]!==991.61) return
  const parts:Part[]=[], graphite=0x434442, trim=0xaaa99e
  shell(b,parts,p,lot.base,12.65,graphite)
  let panel=''
  let block=''
  if(near){
    panel=artwork(b,'townsend-furniture',256,256,g=>{
      g.fillStyle='#e3dfd6'
      g.fillRect(0,0,256,256)
      g.fillStyle='#3c4043'
      g.textAlign='center'
      g.font='bold 19px serif'
      g.fillText('HD BUTTERCUP',128,33)
      g.fillRect(38,61,71,83)
      g.fillRect(117,61,26,83)
      g.fillStyle='#afb2ac'
      g.fillRect(45,68,57,70)
      g.fillRect(124,68,12,70)
      g.fillRect(10,177,235,11)
      g.fillStyle='#454950'
      g.fillRect(52,124,124,48)
      g.fillRect(36,139,17,33)
      g.fillRect(176,139,17,33)
      g.fillRect(44,172,5,9)
      g.fillRect(181,172,5,9)
      g.fillRect(214,89,4,87)
      g.fillRect(199,83,34,21)
      g.fillStyle='#818284'
      g.fillRect(54,148,119,12)
      g.fillStyle='#933f37'
      g.fillRect(150,131,20,16)
    })
    owned.push(b.materials[panel] as MeshLambertMaterial)
    block=artwork(b,'townsend-glass-blocks',512,160,g=>{
      g.fillStyle='#343f40'
      g.fillRect(0,0,512,160)
      for(let i=0;i<32;i++) for(let j=0;j<10;j++){
        g.fillStyle=['#586364','#4c5859','#505959'][(i*j+i+j)%3]
        g.fillRect(i*16+1,j*16+1,14,14)
        g.fillStyle='#77817e'
        g.fillRect(i*16+1,j*16+1,14,1)
      }
    })
    owned.push(b.materials[block] as MeshLambertMaterial)
  }
  for(const i of [3,2,0]){
    const w=new Wall(b,...p[i],...p[(i+1)%4])
    const n=i===3 ? 7 : 3, bay=w.len/n
    w.face('flat',0x333432,0,lot.base,w.len,1.34,0.03)
    w.face('flat',iron,0,12.5,w.len,0.18,0.07)
    for(let j=0;j<n;j++){
      const x=j*bay+0.49, width=bay-0.98
      const banner=i===3 && (j===1 || j===3)
      const gate=i===3 && j===4
      for(const y of [7.61,10.18]){
        if(banner || (gate && y<10)) continue
        w.face(block || 'flat',near ? 0xffffff : 0x535e60,x,y,width,1.78,0.06,[0,0,1,1])
      }
      w.face('flat',trim,x-0.21,4.06,0.19,7.98,0.09)
      if(banner){
        w.face(panel || 'flat',near ? 0xffffff : 0xcac7bd,x,6.68,width,5.24,0.16,[0,0,1,1])
      }
      const opening=gate ? width : 2.19, left=x+(width-opening)/2
      w.face('flat',i===2 ? 0x724e59 : 0x252628,left,lot.base,opening,gate ? 5.34 : 2.94,0.11)
      if(!near) continue
      if(gate){
        w.face('flat',0xc4c0b7,x,9.1,width,1.06,0.12)
        for(let k=0;k<18;k++) w.face('flat',0x646461,x+k*width/18,4,0.039,4.93,0.16)
      } else if(!banner){
        for(let k=0;k<8;k++) w.face('flat',0x636464,left+k*opening/8,4,0.036,2.64,0.16)
        for(let k=0;k<9;k++) w.face('flat',0x636464,left,4+k*0.29,opening,0.04,0.17)
      }
    }
  }
  return recordProfile(lot,parts)
}

// Fourth Street, north of Townsend. The cadastral outline groups three fronts.
export function fourthWorkshops(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0001787' || p.length !== 11 || p[0][0] !== 932.75) return
  const w = new Wall(b, ...p[0], ...p[1])
  const parts: Part[] = []
  const split = point(w, 19, 0), end = point(w, 42.8, 0)
  const back: typeof split = [(p[6][0]+p[7][0])/2, (p[6][1]+p[7][1])/2]
  const green = 0x00895e, brown = 0x584942
  shell(b, parts, [p[0], split, back, ...p.slice(7)], lot.base, 13.5, green)
  shell(b, parts, [split, end, ...p.slice(4,7), back], lot.base, 9.55, brown)
  shell(b, parts, [end, ...p.slice(1,5)], lot.base, 7.65, brown)
  w.face('flat', 0xf2eee6, 19, lot.base, 11.5, 9.55-lot.base, 0.03)
  windowGrid(w, 9.5, 9.38, 18.85, 1.87, near, 15, 3)
  windowGrid(w, 3.2, 5.26, 4.3, 2.51, near, 5, 3)
  for (const x of [9.5,15.8]) windowGrid(w, x, 3.78, 5.84, 3.99, near, 5, 3)
  for (const x of [21.35,27.72]) windowGrid(w, x, 3.72, 4.33, 3.97, near, 4, 2)
  windowGrid(w, 24.43, 3.7, 1.32, 2.93, near, 1, 1)
  w.face('flat', 0x342c28, 30.9, 3.67, 5.44, 3.86, 0.06)
  w.face('flat', 0xe0dace, 36.85, 4.76, 5.58, 3.27, 0.07)
  if (near) {
    for (let i=0; i<=6; i++) w.face('flat', iron, 36.85+i*0.93, 4.76, 0.05, 3.27, 0.09)
    for (let i=0; i<=4; i++) w.face('flat', iron, 36.85, 4.76+i*0.81, 5.58, 0.04, 0.09)
  }
  if (near) {
    const logo = artwork(b, 'fourth-payjoy', 512, 96, g => {
      g.fillStyle = '#00895e'
      g.fillRect(0,0,512,96)
      g.font = 'bold 92px sans-serif'
      g.fillStyle = 'white'
      g.fillText('PAY',66,81)
      g.fillStyle = '#ffe025'
      g.fillText('JOY',254,81)
    })
    owned.push(b.materials[logo] as MeshLambertMaterial)
    w.face(logo, 0xffffff, 5.5, 11.64, 8, 1.5, 0.08, [0,0,1,1])
    for (let i=0; i<20; i++) w.face('flat', 0x66564b, 30.9, 3.7+i*0.19, 5.44, 0.15, 0.09)
    for (let i=0; i<5; i++) w.face('flat', iron, 31+i*2.65, 8.52, 0.39, 0.39, 0.09)
  }
  return recordProfile(lot, parts)
}

// Fourth and Brannan. The tall ground floor includes a raised loading level.
export function fourthBrannan(b: Batch, lot: Building, near: boolean) {
  const p = lot.p
  if (lot.id !== '0000596' || p.length !== 16 || p[3][0] !== 877.99) return
  const parts: Part[] = [], stone = 0xdacdbb
  shell(b, parts, p, lot.base, 18.88, stone)
  const side = new Wall(b, ...p[3], ...p[4])
  const plant = volume(side, 55, -26, 24, 10, 18.88, 22.56)
  shell(b, parts, plant.p, plant.base, plant.top, 0x988f82)
  for (const i of [2,3,4]) {
    const w = new Wall(b,...p[i],...p[i+1])
    const bays = i === 3 ? 14 : 7, pitch = w.len / bays
    for (const y of [9.65,18.51]) w.ledge(0xeee3cf, w.len/2, y, w.len, 0.27, 0.42, 0.17)
    for (let j=0; j<bays; j++) {
      const u = (j+0.5)*pitch, width = pitch-1.14, left = u-width/2
      w.face('flat', 0xbb9f95, left, 13.23, width, 1.32, 0.04)
      for (const y of [10.03,14.49]) windowGrid(w,u,y,width,3.43,near && i!==4,6,5)
      const entry = i===3 && [5,6,8,9,11,12].includes(j)
      if (!entry) {
        windowGrid(w,u,5.71,width-0.39,3.21,near && i!==4,6,4)
        w.face('flat',0x262528,left+0.19,4.01,width-0.38,0.68,0.08)
        continue
      }
      w.face('flat',0x3d3835,left,3.69,width,5.45,0.03)
      windowGrid(w,u,5.36,width-0.65,3.57,near,4,3)
      if (!near) continue
      // Model the stair profile inside the bay without blocking the sidewalk.
      for (let k=0; k<9; k++) {
        w.face('flat',stone,left+0.1+k*0.29,3.67,width-0.2-k*0.29,0.19*(k+1),0.11+k*0.01)
      }
      b.rod(iron,w.pt(left+0.16,4.71,0.23),w.pt(left+2.7,6.32,0.23),0.06)
      for (const x of [0.16,1.43,2.7]) b.post(iron,...w.pt(left+x,3.8+(x-0.16)*0.63,0.23),0.95,0.055)
    }
  }
  return recordProfile(lot, parts)
}
