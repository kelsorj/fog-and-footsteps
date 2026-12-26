import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, point, shell } from './houseDetails'
import { glazing, masonry } from './kingThird'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

// Survey coordinates along King toward Third, then across the block toward Townsend.
function at(u: number, v: number): Point {
  return [1490.53 - 0.81 * u - 0.586 * v, 1605.54 + 0.586 * u - 0.81 * v]
}

export function hotelPlan(lot: Building) {
  if (lot.id !== '0016436' || lot.p.length !== 10 || lot.p[0][0] !== 1225.81 || lot.p[0][1] !== 1666.5) return
  const p = [at(233,105.7), at(263,105.7), at(263,63.65), at(249,63.65), at(249,72.4),
    at(244.4,72.4), at(244.4,87.35), at(237.7,87.35), at(237.7,84.6), at(233,84.6)]
  return { ...lot, p, top: 44.6 }
}

const charcoal = 0x38383d, brick = 0x985442, stone = 0xdad4c7

function panel(w: Wall, x: number, y: number, width: number, label: string, owned: MeshLambertMaterial[], depth = 1.72) {
  const key = artwork(w.b, 'townsend-' + label, 512, 128, g => {
    g.fillStyle = '#272729'
    g.fillRect(0,0,512,128)
    g.font = 'bold 96px Arial'
    g.fillStyle = '#fffbe8'
    g.textAlign = 'center'
    if (label === 'SUBWAY') {
      g.fillText('SUB',142,101)
      g.fillStyle = '#ffca39'
      g.fillText('WAY',349,101)
    } else g.fillText(label,256,101)
  })
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key,0xffffff,x - width/2,y,width,width/4,depth,[0,0,1,1])
}

function hotelFace(w: Wall, third: boolean, near: boolean, owned: MeshLambertMaterial[]) {
  // Measure both wings from their shared glass corner.
  const u = (x: number) => third ? x : w.len - x
  const length = third ? 33.3 : w.len
  if (near) {
    masonry(new Wall(w.b,...point(w,0,0),...point(w,length,0)),5.6,39.37)
    if (!third) panel(w,u(2),8.31,2.13,'KAIYO',owned,0.17)
    else {
      w.face('flat',0x724f3a,0.79,6.38,1.52,3.35,0.18)
      w.ledge(stone,2.1,8.13,0.06,0.72,0.12,0.22)
    }
    w.ledge(charcoal,u(2),10.57,4.25,0.15,1.36,0.64)
  }
  w.ledge(stone,w.len/2,10.74,w.len,0.16,0.25,0.1)
  w.face('flat',charcoal,u(2) - 2,5.6,4,5.05,0.15)
  w.face('flat',0x3e5965,u(2) - 2,10.81,4,28.37,0.13)
  for (let j = 0; j < 9; j++) glazing(w,u(2),10.84 + j*3.14,3.95,3.03,near,0.16)
  const pitch = (length - 4) / 3
  for (let i = 0; i < 3; i++) {
    const x = u(4 + (i+0.5)*pitch)
    const y = w.b.at(...point(w,x,0.4)) + 0.12
    const entrance = third && i === 2
    const width = entrance ? pitch - 0.38 : pitch - 2.2
    glazing(w,x,y-0.18,width,10.7-y,near,0.09,true)
    if (third && !entrance) {
      w.face('flat',0x392722,x-pitch/2-0.55,y-0.1,1.1,3.21,0.12)
      w.face('flat',stone,x-pitch/2+0.55,y-0.12,0.54,0.88,0.1)
    }
    if (entrance) {
      glazing(w,x,10.68,width,2.46,near)
      w.ledge(charcoal,x,10.37,width,0.22,1.71,0.84)
      for (const side of [-1,1]) w.ledge(0xaba9a3,x+side*width/2,(13.4+y)/2,0.29,13.4-y,0.52,0.25)
      w.ledge(stone,x,13.36,width+0.3,0.23,0.52,0.25)
      if (near) panel(w,x,10.42,2.82,'HOTEL',owned)
    } else {
      for (const d of [-1,0,1]) glazing(w,x+d*pitch/3,11.41,1.57,1.89,near,0.085,true)
    }
    const bay = pitch*0.61
    w.ledge(charcoal,x,26.19,bay,24.93,0.94,0.45)
    for (let j = 0; j < 8; j++) {
      const bottom = 14.23 + 3.12*j
      glazing(w,x,bottom,bay-0.36,1.91,near,0.96,true)
      if (near) w.face('flat',0x595b65,x-bay/2,bottom+2.03,bay,0.72,0.95)
      glazing(w,x+(third ? 1 : -1)*pitch*0.4,bottom,1.49,1.92,near,0.08,true)
    }
  }
  w.ledge(charcoal,u(length/2),39.32,length,0.18,0.37,0.14)
  if (third) {
    w.face('flat',0x575962,33.31,5.62,w.len-33.31,25.6,0.05)
    w.face('flat',0x242426,37.1,5.7,4.92,4.45,0.19)
    for (let j = 1; j < 8; j++) for (const x of [36.9,40.2]) glazing(w,x,7.56+2.94*j,1.81,1.76,near)
  }
}

export function thirdTownsend(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0016436' || p.length !== 10 || p[0][0] !== at(233,105.7)[0]) return
  const parts: Part[] = []
  shell(b,parts,p,5.32,31.25,brick)
  shell(b,parts,[p[0],p[1],at(263,72.4),...p.slice(5)],31.25,39.4,brick)
  shell(b,parts,[at(244,102),at(255,102),at(255,88),at(244,88)],39.4,44.6,charcoal)
  shell(b,parts,[at(255,101),at(260,101),at(260,75),at(255,75)],39.4,42.25,0x77797a)
  hotelFace(new Wall(b,...p[0],...p[1]),false,near,owned)
  hotelFace(new Wall(b,...p[1],...p[2]),true,near,owned)
  return recordProfile(lot,parts)
}

// Widen the lane at the photographed bend, leaving the zebra stripes above the green paint.
export function paintThirdTownsend(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1198.19,1672.49)
  g.rotate(Math.atan2(-66.44,92.13))
  g.fillStyle = '#518a63'
  for (let y = -9; y < 6; y += 3) {
    g.fillStyle = '#518a63'
    g.fillRect(6.11,y,3.18,1.88)
    g.fillStyle = '#eeeae1'
    for (const x of [5.96,9.29]) g.fillRect(x,y,0.15,1.88)
  }
  g.fillStyle = '#518a63'
  g.fillRect(6.11,6.22,3.18,5.78)
  g.fillStyle = '#eeeae1'
  g.fillRect(6,6.22,0.11,5.78)
  g.fillStyle = '#edc36b'
  g.fillRect(7.63,6.22,0.12,5.78)
  g.restore()
}

export function townsendGarage(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0001773' || p.length !== 20 || p[0][0] !== 1305.33 || p[0][1] !== 1673.79) return
  const parts: Part[] = []
  const w = new Wall(b,...p[4],...p[5])
  const side = new Wall(b,...p[2],...p[3])
  glazing(side,side.len/2,5.83,side.len-0.24,3.41,near,0.11,true)
  for (let i=0;i<8;i++) glazing(side,side.len/2,10.05+i*3.4,side.len-0.33,2.52,false)
  const pitch = w.len/5
  // Return the garage jambs into the building instead of painting a door on the pavement.
  const a = 1.13, d = pitch - 0.76
  const base = [...p.slice(0,5), point(w,a,0), point(w,a,-4.4), point(w,d,-4.4), point(w,d,0), ...p.slice(5)]
  shell(b,parts,base,4.91,9.76,stone)
  b.quad('flat',charcoal,w.pt(a,9.75),w.pt(d,9.75),w.pt(d,9.75,-4.4),w.pt(a,9.75,-4.4))
  w.face('flat',0x29292b,a,5.1,d-a,4.6,-4.35)
  shell(b,parts,p,9.76,29.9,stone)
  const upper = [at(179.8,79),...p.slice(2,5),point(w,4*pitch,0),at(222.7,79.4),...p.slice(13)]
  shell(b,parts,upper,29.9,37.9,stone)
  shell(b,parts,[at(197,97),at(205,97),at(205,86),at(197,86)],37.9,43,0x868484)
  shell(b,parts,[at(217,98),at(222,98),at(222,88),at(217,88)],37.9,44,0x76777a)
  for (let i = 0; i < 5; i++) {
    const x = pitch*(i+0.5), width = pitch-1.56
    const floor = b.at(...point(w,x,0.5))+0.11
    w.ledge(brick,x-pitch/2+0.32,11.4,1.3,10.2,0.32,0.14)
    if (i < 2) {
      w.face('flat',0x6e6761,x-width/2,9.82,width,2.67,0.12)
      if (near) {
        for (let j = 1; j < 21; j++) w.face('flat',0xaaa49b,x-width/2,9.82+j*0.124,width,0.046,0.16)
        for (let j = 1; j < 5; j++) w.face('flat',stone,x-width/2+width*j/5,9.8,0.11,2.76,0.18)
        if (i) for (const side of [-1,1]) w.face('flat',0xb9b2a6,x+side*width/4-width/4+0.04,floor,width/2-0.08,9.59-floor,0.06)
      }
    } else {
      glazing(w,x,floor-0.25,width,9.76-floor,near,0.09,true)
      glazing(w,x,9.71,width,2.73,near)
      w.ledge(charcoal,x,9.53,pitch,0.19,1.7,0.83)
      if (near) {
        glazing(w,x+1.72,floor,1.64,3.19,near,0.17,true)
        if (i === 2) panel(w,x,9.59,2.87,'SUBWAY',owned)
      }
    }
    for (const side of [-1,0,1]) glazing(w,x+side*width/3,12.98,width/3-0.39,2.25,near)
    w.ledge(stone,x,16.08,pitch,1.29,0.49,0.24)
    const levels = i === 4 ? 4 : 6
    w.ledge(brick,x-pitch/2+0.72,16.68+levels*1.65,2.17,levels*3.3,0.34,0.15)
    w.ledge(0x92989a,x,16.68+levels*1.65,4.15,levels*3.3,1.1,0.53)
    for (let j = 0; j < levels; j++) {
      const bottom = 16.74+j*3.31
      glazing(w,x,bottom,4.08,3.05,near,1.11)
      glazing(w,x+3.4,bottom+0.39,1.88,2.24,near)
    }
  }
  return recordProfile(lot,parts)
}
