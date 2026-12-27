import { Wall, type Batch, type Point } from './geometry'
import type { MeshLambertMaterial } from 'three'
import { artwork, rim, top } from './waterfrontGeometry'

// USGS B23 roof returns in a frame parallel to Channel. Street elevations
// from Mapillary 1877838562779980, 2057801044626213 and 1164963698798644.
function point(u: number, v: number): Point {
  return [1227 + 0.997*u + 0.082*v, 2156 + 0.082*u - 0.997*v]
}

function elevation(w: Wall, near: boolean, red: boolean) {
  const n = Math.max(1, Math.round(w.len / (red ? 5.5 : 6.4)))
  const pitch = w.len / n
  w.face('flat', 0x554d4b, 0, 1, w.len, 6.9, 0.02)
  for (let i = 0; i < n; i++) {
    const x = i*pitch
    for (let j = 0; j <= 5; j++) {
      const h = j ? 2.25 : 3.65
      const y = j ? 8.38 + (j-1)*3.04 : 3.82
      const width = pitch - (j ? 0.95 : 0.44)
      const left = x + (pitch-width)/2
      w.face('flat', 0xddd7ca, left-.1, y-.12, width+.2, h+.24, .055)
      w.face('flat', j ? 0x344858 : 0x243640, left, y, width, h, .08)
      if (!near) continue
      w.face('flat', j ? 0x718694 : 0x49616b, left, y+h*.67, width, h*.33, .09)
      const panes = j ? 6 : 4
      for (let k=1; k<panes; k++)
        w.face('flat', 0xbbb9ad, left+width*k/panes-.035, y, .07, h, .12)
      w.face('flat', 0xbcbeb8, left, y+h*.67, width, .07, .13)
      if (!j) {
        const door = left + width/2
        w.face('flat', 0x182a32, door-.87, 3.4, 1.74, 2.75, .135)
        for (const e of [-.87,0,.87]) w.face('flat', 0xd9d9cf, door+e-.035, 3.4, .07, 2.8, .15)
        w.face('flat', 0xd9d9cf, door-.91, 6.13, 1.82, .09, .15)
        for (const e of [-.12,.12]) w.ledge(0xcfcbc1, door+e, 4.55, .035, .61, .05, .19)
      } else {
        w.face('flat', 0x99acb0, left, y+.14, width, .24, .1)
        if (i%3 === 2) w.face('flat', 0x97a5a5, left+width*.67, y+.4, width*.32, h-.44, .1)
      }
      if (!j || (red && i%3 === 1)) w.ledge(0xccc6b9, x+pitch/2, y-.13, width+.35, .16, .38, .14)
    }
    if (near && red && i%3 === 1) w.ledge(0x56565a, x+.1, 15.6, .38, 15.6, .65, .22)
  }
  w.ledge(0xbab4a8, w.len/2, 7.94, w.len, .22, .44, .18)
  w.ledge(0xddd8cc, w.len/2, 23.33, w.len, .26, .38, .1)
}

export function channelCorner(b: Batch, near: boolean) {
  const p = [[0,0],[19,0],[19,-1],[79,-1],[79,20],[38,20],[72,55],[61,70],[10,26],[10,20],[0,20]]
    .map(([u,v]) => point(u,v))
  rim(b,p,0,23.45,0xb8a78a)
  top(b,p,23.45,0x858581)
  for (const i of [0,2,3,4,5,7,10]) {
    const w = new Wall(b,...p[i],...p[(i+1)%p.length])
    const red = i === 2 || i === 3
    if (red) w.face('flat',0x99584b,0,1,w.len,22.3,.01)
    elevation(w,near,red)
  }
  if (near) {
    // Timber screen and the two sloping shades on the Fourth Street patio.
    const patio = new Wall(b, ...point(0,20), ...point(0,0))
    patio.ledge(0xb8aea2, 12, 3.65, 15.6, .58, .22, 3.1)
    for (let k=0; k<9; k++) patio.ledge(0x694c3d, 12, 4+k*.125, 15.6, .114, .14, 3.1)
    for (const u of [8,15]) {
      for (const e of [-1,1]) patio.ledge(0x534e45, u+e*1.8, 5.34, .06, 1.1, .06, 2.88)
      b.quad('flat', 0xd0b78b, patio.pt(u-1.9,6.56,.16), patio.pt(u+1.9,6.56,.16),
        patio.pt(u+1.9,5.84,2.93), patio.pt(u-1.9,5.84,2.93))
    }
  }
  const penthouse = [point(14,8),point(30,8),point(30,19),point(14,19)]
  rim(b,penthouse,23.45,26.9,0x99948a)
  top(b,penthouse,26.9,0x747675)
  return [p, [point(-3.2,.2), point(0,.2), point(0,15.8), point(-3.2,15.8)]]
}

// Channel and Third. B23 elevations plus the two street-facing approaches.
// One atlas for the perforated screens and the sign, owned by the tile.
export function channelHotel(b: Batch, near: boolean, owned: MeshLambertMaterial[]) {
  const base = [point(79,-1),point(137,-1),point(137,46),point(90,46),point(90,20),point(79,20)]
  const tower = [point(93,0),point(131,0),point(131,8),point(137,8),
    point(137,40),point(125,40),point(125,36),point(117,36),point(117,19),point(93,19)]
  rim(b,base,0,16.1,0xbdbebd)
  top(b,base,16.1,0xa4a6a6)
  rim(b,tower,16.1,53,0xe2e0db)
  top(b,tower,53,0x858983)
  const cap = [point(94,9),point(136,9),point(136,18),point(126,18),point(126,35),point(117,35),point(117,18),point(94,18)]
  rim(b,cap,53,58,0x9d9fa2)
  top(b,cap,58,0x8d8f8f)
  for (const [index, start] of tower.entries()) {
    const w = new Wall(b,...start,...tower[(index+1)%tower.length])
    const count = Math.max(1, Math.round(w.len/3.35))
    const pitch = w.len/count
    const glass = index === 1 || index === 2
    for (let j=0; j<11; j++) {
      const y = 16.1+j*3.34
      if (near) w.face('flat',0xbebdb9,0,y,w.len,.08,.045)
      for (let i=0; i<count; i++) {
        const x = i*pitch
        const inset = glass ? .04 : .52
        const width = pitch-2*inset
        w.face('flat',0x334451,x+inset,y+.32,width,glass ? 3.02 : 2.32,.06)
        if (near) {
          w.face('flat',glass ? 0x598493 : 0x57727f,x+inset+.1,y+.4,width-.2,1.9,.08)
          w.face('flat',0x9aabb2,x+inset,y+.32,width,.09,.1)
        }
      }
    }
    if (index < 4) w.ledge(0xf1eee7,w.len/2,53,w.len,.36,.6,.2)
  }
  let atlas = ''
  if (near && typeof document !== 'undefined') {
    atlas = artwork(b,'channel-hotel',512,512,g => {
      g.fillStyle='#ddddda'
      g.fillRect(0,0,512,416)
      g.fillStyle='#7c8389'
      for (let j=0; j<23; j++) for (let i=0; i<28; i++) {
        const x = 10+i*18+(j%2)*6, y = 10+j*18
        g.beginPath()
        for (let k=0; k<6; k++) {
          const t = i+j+k*Math.PI/3
          const r = 6.8+1.6*Math.cos(17*i+5*j+k)
          g.lineTo(x+r*Math.cos(t),y+r*Math.sin(t))
        }
        g.closePath()
        g.fill()
      }
      g.fillStyle='#ffffff'
      g.font='64px Arial'
      g.textAlign='center'
      g.fillText('L U M A',256,492)
    })
    owned.push(b.materials[atlas] as MeshLambertMaterial)
  }
  for (const index of [0,1]) {
    const w = new Wall(b,...base[index],...base[index+1])
    const lo = index === 0 ? 0 : 15
    const hi = index === 0 ? 34 : w.len
    w.face('flat',0x375764,0,3.1,w.len,12.85,.07)
    if (near) {
      for (let y=4; y<16; y+=1.6) w.face('flat',0x809da2,0,y,w.len,.1,.09)
      for (let x=0; x<w.len; x+=2.6) w.face('flat',0x202e34,x,3.1,.11,12.9,.1)
    }
    const pitch = (hi-lo)/3
    for (let i=0; i<3; i++) {
      const x = lo+i*pitch
      w.ledge(0xd6d5ce,x+.2,9.5,.42,13,.52,.23)
      if (atlas) w.face(atlas,0xffffff,x+.4,7.3,pitch-.4,8.4,.25,[0,.19,1,1])
      else w.face('flat',0xbcbfbe,x+.4,7.3,pitch-.4,8.4,.25)
    }
    w.ledge(0xe3e1db,w.len/2,16,w.len,.36,.9,.32)
    if (index === 0) {
      w.face('flat',0x181d22,34,3.15,9,4.5,.14)
      w.ledge(0xe6e5df,38.5,7.7,10,.32,3.2,1.55)
      if (atlas) {
        w.face(atlas,0xffffff,35.9,7.96,5.2,.92,3.04,[0,0,1,.18])
        for (const u of [34,43]) w.ledge(0xc7c5be,u,5.4,.36,4.38,.65,.38)
        w.face('flat',0x39444c,35,3.48,7,3.45,.17)
        for (let j=0; j<4; j++) w.face('flat',0x52636a,35.1+j*1.72,3.53,1.62,2.71,.19)
        for (const u of [38.36,38.64]) w.ledge(0xdddacb,u,4.8,.04,.86,.08,.25)
        for (let j=0; j<6; j++) w.ledge(0x939693,38.5,7.49,9.3,.11,.09,.32+j*.48)
      }
    }
  }
  return base
}
