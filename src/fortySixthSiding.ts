import type { Wall } from './geometry'
import { arch, garage, iron, railing, windowPane } from './houseDetails'

// 46th Avenue east frontage, Mapillary 1087650152985542.
export function yellowSiding(w: Wall, base: number, top: number, near: boolean) {
  const [x,,z] = w.pt(w.len / 2, 0)
  const floor = w.b.at(x,z)
  const trim = 0xf1e5ce
  w.face('flat', 0xe6c98f, 0, base - 1, w.len, top - base + 1, .005)
  if (near) {
    for (let y = top - .15; y > floor; y -= .16)
      w.face('flat', 0xc8a979, 0, y, w.len, .016, .012)
  }
  for (const u of [1.87, 5.58]) {
    w.face('flat', trim, u - 1.11, top - 2.54, 2.22, 1.82, .027)
    w.face('flat', 0x374754, u - 1.04, top - 2.46, 2.08, 1.67, .04)
    for (const dx of [-.48,.48])
      w.face('flat', trim, u + dx, top - 2.46, .045, 1.67, .05)
  }
  w.ledge(trim, 1.87, top - 2.52, 2.25, .18, .18, .05)
  garage(w, 5.56, floor, 2.37, trim, true)
  w.face('flat', 0x373238, 1.03, floor - .24, 1.66, 2.57, .04)
  if (near) for (let i = 0; i <= 12; i++)
    w.face('flat', 0x60595a, 1.03 + i * .135, floor, .035, 2.31, .06)
}

// Adjacent rose house in the same panorama. Retain the photographic wall.
export function roseGable(w: Wall, top: number, near: boolean) {
  const trim = 0xe5d6c5
  const mid = w.len * .77
  const peak = w.pt(mid, top + .86, .15)
  const left = w.pt(mid - 1.8, top - .09, .15)
  const right = w.pt(mid + 1.8, top - .09, .15)
  w.b.triangle('flat', 0xa35e55, left, right, peak)
  for (const corner of [left, right]) w.b.rod(trim, corner, peak, .1)
  w.ledge(trim, mid, top - .08, 3.62, .13, .23, .09)
  if (near) {
    w.face('flat', trim, mid - .14, top + .08, .28, .43, .17)
    for (let i = 0; i < 4; i++)
      w.face('flat', 0x67483e, mid - .1, top + .13 + i * .09, .2, .05, .19)
  }
}

// West side, Mapillary 500167869575513.
export function blueSiding(w: Wall, base: number, top: number, near: boolean) {
  const [x,,z] = w.pt(w.len / 2, 0)
  const floor = w.b.at(x,z)
  const paint = 0x547fa7, trim = 0xe4e1d9
  w.face('flat', paint, 0, base - 1, w.len, top - base + 1, .005)
  const bay = 5.65
  w.ledge(paint, bay, top - 1.42, 3.56, 2.84, .46, .21)
  const peak = w.pt(bay, top + 1.22, .45)
  const ends = [w.pt(bay - 1.78, top, .45), w.pt(bay + 1.78, top, .45)]
  w.b.triangle('flat',paint,ends[0],ends[1],peak)
  for (const end of ends) w.b.rod(trim,end,peak,.09)
  garage(w,bay,floor,2.39,trim,false)
  arch(w,2.02,floor,.8,2.07,.28,.06,trim,iron)
  windowPane(w,2.02,top - 2.42,2.37,2.02,3,.07,trim)
  windowPane(w,bay,top - 2.19,1.63,1.72,2,.47,trim)
  if (!near) return
  for (let i = 0; i < 9; i++) w.ledge(0x695c55,1.34 + .17*i,floor + 1.08,.03,2.16,.04,.14)
  for (let y = top - .16; y > floor; y -= .16) {
    w.face('flat',0x40698d,0,y,w.len,.015,.015)
    if (y > top - 2.84) w.face('flat',0x40698d,bay - 1.78,y,3.56,.015,.45)
  }
  w.ledge(trim,bay,top + .46,.36,.54,.05,.49)
  railing(w,2.02,top - 2.42,2.37,.29)
  railing(w,bay,top - 2.19,1.63,.68)
}
