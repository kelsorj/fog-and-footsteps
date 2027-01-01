import type { Wall } from './geometry'
import { arch, iron, railing, windowPane } from './houseDetails'

// 48th Avenue, September 2024. Mapillary 1707725093361183 and 2553087304886996.
export function glassFront(w: Wall, base: number, top: number) {
  const [x,,z] = w.pt(w.len/2,0)
  const floor = w.b.at(x,z)
  const dark = 0x303744
  w.face('flat',0xd1d4d3,0,base-1,w.len,top-base+1,.01)
  w.face('flat',iron,.58,floor-.22,1.41,2.71,.04)
  w.face('flat',0xb7bcbf,2.55,floor-.22,4.34,2.71,.04)
  w.ledge(dark,w.len/2,top-3.29,w.len,6.58,.52,.25)
  const edges = [.17,.79,2.12,3.04,5.12,6.21,w.len-.17]
  for (const row of [0,1]) {
    for (let i=0;i<edges.length-1;i++) {
      const blind = row === 0 ? i >= 4 : i >= 2
      w.face('flat',blind ? 0x738b99 : 0x334e65,edges[i],top-5.08+row*2.57,
        edges[i+1]-edges[i]-.06,2.23,.53)
    }
  }
}

export function apartmentFront(w: Wall, base: number, top: number, near: boolean) {
  const trim = 0xe3e4de
  const [x,,z] = w.pt(w.len/2,0)
  const floor = w.b.at(x,z)
  w.face('flat',0x493737,0,base-1,w.len,top-base+1,.01)
  arch(w,7.55,floor,1.41,2.12,.29,.08,trim,iron)
  for (const u of [3.78,11.74]) {
    windowPane(w,u,floor+.61,3.06,1.66,3,.1,trim)
    for (const side of [-1,1])
      w.b.rod(trim,w.pt(u+side*1.53,floor+2.21,.18),w.pt(u,floor+2.49,.18),.12)
  }
  for (const y of [top-5.36,top-2.35]) {
    for (const u of [1.52,4.56,6.81,8.23,10.28,12.99])
      windowPane(w,u,y,u===1.52 || u===12.99 ? 2.16 : 1.12,1.86,u===1.52 || u===12.99 ? 2 : 1,.07,trim)
  }
  const y = top-8.45
  arch(w,.93,y,.61,1.34,.57,.06,trim,0x354657)
  for (const [u,width] of [[2.97,2.49],[7.43,5.96],[11.84,2.54]]) {
    w.ledge(trim,u,y+.93,width,1.96,.38,.18)
    windowPane(w,u,y,width,1.86,width>3 ? 3 : 2,.39,trim)
    for (const side of [-1,1])
      w.b.rod(trim,w.pt(u+side*width/2,y+1.83,.46),w.pt(u,y+2.08,.46),.1)
  }
  if (!near) return
  for (const level of [y,top-5.36,top-2.35]) {
    w.ledge(iron,4.64,level,3.17,.12,1.14,.55)
    railing(w,4.64,level,3.17,1.1,iron)
    if (level < top-2.35)
      for (const side of [-1,1])
        w.b.rod(iron,w.pt(5.68,level,.77+side*.27),w.pt(3.6,level+3.05,.77+side*.27),.08)
  }
}
