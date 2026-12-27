import { RepeatWrapping, type MeshLambertMaterial } from 'three'
import { Wall, white, type Batch } from './geometry'
import { artwork } from './waterfrontGeometry'

// Street elevations in August 2025 views 786175383946533 and 1125092782849925.
// Repeat a four-bay sheet instead of creating meshes for individual panes.
export function toniFront(b: Batch, w: Wall, base: number, roof: number, north: boolean) {
  const key = north ? 'toniBrick' : 'toniStone'
  if (!b.materials[key]) {
    artwork(b, key, 512, 512, g => {
      g.fillStyle = north ? '#bc684e' : '#ded0bc'
      g.fillRect(0,0,512,512)
      for (let j=0;j<4;j++) for (let i=0;i<4;i++) {
        const x=i*128+(north ? 20 : 13), y=j*128+17
        const width=north ? 88 : 102, h=north ? 97 : 85
        g.fillStyle=north ? '#864331' : '#aa9781'
        g.fillRect(x-3,y-3,width+6,h+6)
        g.fillStyle='#24292b'
        g.fillRect(x,y,width,h)
        const glass=g.createLinearGradient(x,y,x+24,y+h)
        glass.addColorStop(0,(i+j)%3 ? '#526c7e' : '#364652')
        glass.addColorStop(1,(i+2*j)%3 ? '#28343e' : '#777977')
        g.fillStyle=glass
        g.fillRect(x+4,y+6,width-8,h-10)
        g.fillStyle='#252b30'
        g.fillRect(x+width*.68,y,3,h)
        g.fillRect(x+width*.68,y+h*.67,width*.32,3)
        g.fillStyle=north ? '#d38567' : '#ebe3d6'
        g.fillRect(x-3,y+h+3,width+6,3)
      }
    })
    const map=(b.materials[key] as MeshLambertMaterial).map!
    map.wrapS=map.wrapT=RepeatWrapping
  }
  const bays=Math.round(w.len/3.35)
  const podium=base+5.2
  const trim=north ? 0xa3543f : 0xc7b8a4
  w.face(key,white,0,podium,w.len,roof-podium,.045,[0,0,bays/4,Math.round((roof-podium)/3.52)/4])
  w.face('flat',0x304349,0,base-1,w.len,6.2,.05)
  const span=w.len/Math.round(w.len/5.3)
  for (let i=0;i<Math.round(w.len/span);i++) {
    const u=i*span
    w.ledge(trim,u+.33,base+2.12,.66,6.04,.52,.22)
    w.face('flat',0x526467,u+.66,base+3.2,span-.66,1.43,.075)
    w.face('flat',0x202728,u+.66,base+3.14,span-.66,.1,.1)
    if (north && i === 0) {
      w.face('flat',0x192e35,u+1.4,base,2.4,3.1,.13)
      for (const x of [1.4,2.6,3.8]) w.face('flat',0x998c73,u+x,base,.07,3.12,.16)
      for (const x of [2.43,2.8]) w.ledge(0xd8cbac,u+x,base+1.3,.04,.74,.06,.22)
    }
    for (let k=1;k<4;k++) w.face('flat',0x22292b,u+.66+(span-.66)*k/4,base,.085,4.7,.11)
  }
  w.ledge(trim,w.len/2,podium-.32,w.len,.66,.74,.32)
  w.ledge(north ? 0x703528 : 0x766b60,w.len/2,podium-.68,w.len,.08,.6,.25)
}
