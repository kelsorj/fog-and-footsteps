import { Wall, type Batch, type Point } from './geometry'
import { rim, top } from './waterfrontGeometry'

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
