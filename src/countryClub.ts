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

type Side = -1 | 1
type PairStyle = 'balcony' | 'cream' | 'gable' | 'peach' | 'porch'

// The survey car carried four cameras and its recorded positions trail
// the car by most of a house. Footprints were matched by the wide gap
// north of 0050524, the tall 0061902 and the Huntington corner, not by
// the centre of each frame. 1145074729252501 looks south, so the blue
// gable and the peach house stand across the street from this block.
// Each entry names the first corner of the wall that faces the street.
export const pairedFronts: Record<string, [number, PairStyle]> = {
  '0039573': [-8628.8, 'balcony'],
  '0080012': [-8677.11, 'cream'],
  '0069979': [-8619.59, 'gable'],
  '0087392': [-8609.56, 'peach'],
  '0059766': [-8684.38, 'porch'],
}

// Country Club Drive frontages, Mapillary 752831168603034,
// 926829021224446, 1145074729252501 and 836920153839649. Keep the
// original side walls and roof heights.
export function pairedGarageFront(w: Wall, base: number, top: number, near: boolean, style: PairStyle) {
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

export type RowFront = {
  wall: number
  trim: number
  door: number
  frame?: number
  // Colour of the glazed row across each garage door.
  lights?: number
  // A lone garage door under one half.
  single?: Side
  // Half whose upper floor overhangs the garage.
  bay?: Side
  gable?: Side
  // Half that stops short of the roof line under a hipped roof.
  wing?: Side
  end?: number
  tile?: number
  // Width and height of the left and right upper windows.
  windows: [[number, number], [number, number]]
  glass?: number
  shutters?: number
  shelf?: Side
  brick?: number
  plants?: number[]
}

// Fronts seen beside or behind the centre of the lead photographs.
// 0057721 and 0055282 from 752831168603034 and 288760992901974,
// 0057223 from 912726276240823, 0050410 from 766961440683510.
export const rowFronts: Record<string, [number, RowFront]> = {
  '0057721': [-8618.95, {
    wall: 0xb7afab, trim: 0xefebe5, door: 0xe6e2dc, end: 0xd2cdc8, tile: 0x6d6864, brick: 0x8c4a3d,
    bay: 1, gable: 1, shelf: -1, windows: [[1.7, 1.45], [2.5, 1.5]], plants: [0.6, 4.3],
  }],
  '0055282': [-8608.54, {
    wall: 0xbab29f, trim: 0xe6dfcb, door: 0xe3dcc6, brick: 0x8c4a3d,
    bay: 1, shelf: -1, windows: [[2.2, 1.45], [2.5, 1.5]], plants: [4.15, 7.9],
  }],
  '0057223': [-8691.07, {
    wall: 0xd7d0bf, trim: 0x7c5b45, door: 0xbfa080, lights: 0x2b2a2e, glass: 0x454750,
    bay: -1, shelf: 1, windows: [[2.8, 1.6], [2.1, 1.45]], plants: [0.35, 4.3],
  }],
  '0050410': [-8674.34, {
    wall: 0xb1aaa0, trim: 0xddd8ce, door: 0xd9d2c2, lights: 0x3a3d44, end: 0xa59e95, tile: 0x736c66,
    shutters: 0x9a9389, single: 1, wing: -1, gable: 1, windows: [[1.5, 1.5], [2.1, 1.7]],
    plants: [0.7, 2.1, 3.5, 7.9],
  }],
}

// One stucco or sided front over its garages. Heights follow the
// existing roof line, so only the street wall is replaced.
export function rowFront(w: Wall, base: number, top: number, near: boolean, s: RowFront) {
  const half = w.len / 2
  const floor = top - 2.96
  const frame = s.frame ?? s.trim
  const tile = s.tile ?? 0x5f5a56
  const glass = s.glass ?? 0x5d6872
  for (const side of [-1, 1] as const) {
    const i = side < 0 ? 0 : 1
    const start = i * half
    const u = start + half / 2
    const out = s.bay === side ? 0.48 : 0
    const head = s.wing === side ? top - 0.86 : top
    w.face('flat', s.wall, start, base, half, head - base)
    if (out) {
      w.ledge(s.wall, u, (floor + top) / 2, half, top - floor, out, out / 2)
      w.ledge(s.trim, u, floor - 0.05, half + 0.08, 0.1, out + 0.08, out / 2)
    }
    if (s.gable === side) {
      const o = out + 0.3
      const l = w.pt(start - 0.14, top, o), r = w.pt(start + half + 0.14, top, o), peak = w.pt(u, top + 1.25, o)
      const bl = w.pt(start - 0.14, top, -4), br = w.pt(start + half + 0.14, top, -4), back = w.pt(u, top + 1.25, -4)
      w.b.triangle('flat', s.end ?? s.wall, l, r, peak)
      w.b.quad('flat', tile, bl, l, peak, back)
      w.b.quad('flat', tile, r, br, back, peak)
      w.b.triangle('flat', tile, br, bl, back)
      for (const eave of [l, r]) w.b.rod(s.trim, eave, peak, 0.13)
      w.ledge(s.trim, u, top, half + 0.28, 0.12, out + 0.34, out / 2 + 0.15)
    } else if (s.wing === side) {
      // The slope hides the step between the low eave and the roof behind.
      const edge = side < 0 ? start - 0.14 : start + half + 0.14
      const join = side < 0 ? start + half : start
      const a = w.pt(edge, head, 0.36), b = w.pt(join, head, 0.36)
      const c = w.pt(join, head + 1.02, -1.9), d = w.pt(edge + side * -1.3, head + 1.02, -1.9)
      const rear = w.pt(edge, head, -3.8)
      if (side < 0) {
        w.b.quad('flat', tile, a, b, c, d)
        w.b.triangle('flat', tile, rear, a, d)
        w.b.quad('flat', s.wall, w.pt(join, head, -2.4), w.pt(join, head, 0), w.pt(join, top, 0), w.pt(join, top, -2.4))
      } else {
        w.b.quad('flat', tile, b, a, d, c)
        w.b.triangle('flat', tile, a, rear, d)
        w.b.quad('flat', s.wall, w.pt(join, head, 0), w.pt(join, head, -2.4), w.pt(join, top, -2.4), w.pt(join, top, 0))
      }
      w.ledge(s.trim, u, head, half + 0.2, 0.1, 0.16, 0.36)
    } else w.ledge(s.trim, u, top + 0.02, half + 0.26, 0.2, 0.86 + out, 0.3 + out / 2)
    const [span, height] = s.windows[i]
    const sill = head - 0.5 - height
    const o = out + 0.03
    w.face('flat', s.trim, u - span / 2, sill, span, height, o)
    w.face('flat', glass, u - span / 2 + 0.09, sill + 0.09, span - 0.18, height - 0.18, o + 0.02)
    if (s.shutters !== undefined) for (const dx of [-1, 1])
      w.face('flat', s.shutters, u + dx * (span / 2 + 0.22) - 0.18, sill, 0.36, height, o)
    if (s.shelf === side) w.ledge(s.trim, u, sill - 0.42, span + 0.2, 0.1, 0.3, out + 0.15)
    if (near) {
      for (const t of [0.25, 0.75]) w.face('flat', s.trim, u + span * (t - 0.5) - 0.025, sill, 0.05, height, o + 0.04)
      w.ledge(s.trim, u, sill - 0.05, span + 0.14, 0.1, 0.2, o + 0.08)
    }
    if (s.single !== undefined && s.single !== side) continue
    const door = 2.9
    w.face('flat', frame, u - door / 2 - 0.09, base, door + 0.18, floor - base - 0.12, 0.03)
    w.face('flat', s.door, u - door / 2, base, door, floor - base - 0.22, 0.05)
    if (near) for (let j = 0; j < 4; j++) {
      w.face('flat', frame, u - door / 2, floor - 0.72 - j * 0.49, door, 0.025, 0.07)
      if (s.lights !== undefined)
        w.face('flat', s.lights, u - door / 2 + 0.11 + j * door / 4, floor - 0.63, door / 4 - 0.22, 0.29, 0.08)
    }
    if (s.brick !== undefined) {
      const [gx, , gz] = w.pt(u, 0)
      const grade = w.b.at(gx, gz)
      for (const dx of [-1, 1]) w.ledge(s.brick, u + dx * (door / 2 + 0.3), grade + 0.38, 0.34, 0.76, 0.3, 0.15)
    }
  }
  if (near) for (const u of s.plants ?? []) shrub(w, u, 0.9, 1.45)
}

// Lakeshore corner, photograph 887130248511973. The long elevation
// faces the cross street, with the garage pair at the west end.
export function lakeshoreCorner(w: Wall, base: number, top: number, near: boolean) {
  const trim = 0xeeeae1, gray = 0x87928c
  const grade = w.b.at(w.x,w.z)
  w.face('flat',gray,0,base,w.len,top-base)
  if (near) for (let h=top-0.24; h>grade; h-=0.18)
    w.face('flat',0x636d68,0,h,w.len,0.016,0.025)
  w.ledge(0x484846,(w.len+9.6)/2,top,w.len-9.28,0.19,0.88,0.34)
  w.ledge(0x504f4b,4.8,top-1.05,9.6,0.15,1.14,0.46)
  w.face('flat',0xaaa8a0,9.6,base,w.len-9.6,top-base-3.13,0.04)
  for (const u of [13.1,16.96]) {
    w.face('flat',0x514f4d,u-1.88,base,3.76,top-base-3.4,0.08)
    w.face('flat',trim,u-1.8,base,3.6,top-base-3.49,0.11)
    if (near) for (let j=1;j<=4;j++)
      w.face('flat',0xc3beb5,u-1.8,top-3.49-j*0.46,3.6,0.02,0.13)
  }
  const peak = w.pt(5.72,top+0.47,0.71)
  const left = w.pt(3,top-1,0.71), right = w.pt(8.44,top-1,0.71)
  w.b.triangle('flat',0xb6b9b4,left,right,peak)
  for (const edge of [left,right]) w.b.rod(trim,edge,peak,0.13)
  w.face('flat',0x302c2c,8.1,grade,1.8,top-grade-1.2,0.1)
  w.face("flat",0x604d44,8.54,grade+0.86,1.14,2.15,0.13)
  w.face("flat",0x343d43,8.65,grade+1.76,0.92,1.12,0.16)
  w.face('flat',0x914f40,3,base,5.12,grade-base+0.94,0.06)
  for (let j=0;j<5;j++) w.ledge(0x945645,9,grade+0.09+j*0.17,1.8,0.18,0.32,1.56-j*0.31)
  for (const [u,y,width] of [[1.6,top-3.54,2.24],[5.72,top-3.19,3.82],[11.96,top-2.2,2.28],[16.75,top-2.2,2.28]]) {
    const x=u-width/2
    w.face('flat',trim,x-0.1,y,width+0.2,1.69,0.1)
    w.face('flat',0x51575b,x,y+0.09,width,1.51,0.14)
    if (near) {
      for (let j=1;j<6;j++) w.face('flat',trim,x+width*j/6,y,0.045,1.69,0.16)
      for (const h of [0.59,1.12]) w.face('flat',trim,x,y+h,width,0.045,0.17)
      for (const s of [x-0.54,x+width+0.1]) w.face('flat',trim,s,y,0.44,1.69,0.12)
      w.ledge(trim,u,y-0.08,width+0.38,0.16,0.39,0.19)
    }
  }
  if (near) for (const u of [0.7,2,6.94,10.6]) shrub(w,u,0.95,u>5?1.85:0.87)
}

// West side of Country Club, bhousel 571497200489048. Only the front
// slope is visible, so taper it into the existing roof behind the ridge.
export function countryClubBay(w: Wall, base: number, top: number, near: boolean) {
  const peach = 0xd7b59f, ivory = 0xeeeae7, slate = 0x494850
  const mid = w.len / 2
  w.face('flat',peach,0,base,w.len,top-base)
  const a=w.pt(-0.14,top,0.28), b=w.pt(w.len+0.14,top,0.28)
  const c=w.pt(w.len-1.6,top+1.52,-2.15), d=w.pt(1.6,top+1.52,-2.15)
  const e=w.pt(0,top,-4.6), f=w.pt(w.len,top,-4.6)
  w.b.quad('flat',slate,a,b,c,d)
  w.b.quad('flat',slate,d,c,f,e)
  w.b.triangle('flat',slate,a,d,e)
  w.b.triangle('flat',slate,b,f,c)
  w.ledge(ivory,mid,top,w.len+0.26,0.13,0.55,0.09)
  for (const side of [-1,1]) {
    const u = mid+side*1.98
    w.face('flat',0x665653,u-1.52,base,3.04,top-base-3.29,0.04)
    w.face('flat',ivory,u-1.43,base,2.86,top-base-3.37,0.07)
    if (near) for (let j=0;j<4;j++)
      w.face('flat',0xbcb9b4,u-1.43,top-3.84-j*0.47,2.86,0.024,0.09)
    const bay = side>0
    const depth = bay ? 0.57 : 0.06
    if (bay) {
      w.ledge(peach,u,top-1.46,3.73,2.92,0.54,0.27)
      w.b.triangle('flat',peach,w.pt(u-0.92,top,depth),w.pt(u+0.92,top,depth),w.pt(u,top+0.77,depth))
      if (near) for (const dx of [-1.52,1.52]) {
        w.ledge(0xb9947a,u+dx,top-3.08,0.32,0.32,0.39,0.23)
        for (let j=0;j<7;j++) w.ledge(peach,u+dx,top-0.23-j*0.39,0.41,0.34,0.09,0.58)
      }
    } else {
      for (const dx of [-1.3,0.74]) w.face('flat',ivory,u+dx,top-2.5,0.56,2.1,0.09)
      w.ledge(ivory,u,top-2.56,2.75,0.14,0.58,0.27)
      if (near) railing(w,u,top-2.49,2.67,0.53)
    }
    const span=bay?2.38:1.5, h=bay?1.72:2.1
    w.face('flat',ivory,u-span/2,top-h-0.4,span,h,depth+0.02)
    w.face('flat',0x687280,u-span/2+0.07,top-h-0.33,span-0.14,h-0.14,depth+0.04)
    for (const dx of [-0.25,0.25]) w.face('flat',ivory,u+span*dx,top-h-0.4,0.046,h,depth+0.06)
  }
  if (near) shrub(w,0.39,1.03,1.84)
}
