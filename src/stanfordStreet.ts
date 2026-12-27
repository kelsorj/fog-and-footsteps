import type { Batch } from './geometry'
import { Wall } from './geometry'

// Brannan at Stanford, August 2025. Local +z runs into Stanford,
// against traffic. The bicycle crossing follows Brannan.
export function paintStanford(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1254.86, 1392.64)
  g.rotate(Math.atan2(-0.584, 0.812))
  for (let u = -6; u <= 6; u += 3) {
    g.fillStyle = '#e7e5dc'
    g.fillRect(u - 0.66, 6.42, 1.32, 1.86)
    g.fillStyle = '#669464'
    g.fillRect(u - 0.66, 6.56, 1.32, 1.58)
  }
  g.fillStyle = '#e7e5dc'
  g.fillRect(-2.72, 15.08, 6.64, 0.31)
  g.translate(0, 19.4)
  g.scale(0.01, 0.024)
  g.textAlign = 'center'
  g.font = 'bold 102px sans-serif'
  g.fillText('STOP', 0, 0)
  g.restore()
}

// The entry restriction faces Brannan. Use the existing flat batch for
// both sides of the sign and leave the red face off the outbound view.
export function stanfordSign(b: Batch) {
  const x = 1254.86 + 0.584 * 15.6 + 0.812 * 4.42
  const z = 1392.64 + 0.812 * 15.6 - 0.584 * 4.42
  const floor = b.at(x, z), y = floor + 2.51
  b.post(0x838585, x, floor, z, 2.55, 0.077)
  const w = new Wall(b, x, z, x - 0.812, z + 0.584)
  for (const [out, color] of [[-0.06, 0x919598], [0.06, 0xbd2223]]) {
    const rim = (i: number) => w.pt(0.4 * Math.cos(i * Math.PI / 10), y + 0.4 * Math.sin(i * Math.PI / 10), out)
    for (let i = 0; i < 20; i++) b.triangle('flat', color, w.pt(0, y, out), rim(i), rim(i + 1))
  }
  w.face('flat', 0xfbf8ef, -0.315, y - 0.069, 0.63, 0.138, 0.075)
}

// Approximate the two covered bays in August 2025 panorama 677440235462875.
// Use the same signed station convention as the Brannan parking places.
export function brannanParklet(b: Batch) {
  const w = new Wall(b,1254.86,1392.64,1196.98,1434.46)
  const [x,,z] = w.pt(38,0,-8.57)
  const y = b.at(x,z)+0.18
  const steel = 0x929da4, blue = 0x303976
  w.ledge(0x665854,38,y-0.13,7,0.26,1.88,-8.57)
  for (const u of [36,40]) {
    w.ledge(blue,u,y+0.51,3,1.02,0.09,-7.69)
    w.ledge(0x475360,u,y+2.27,3,0.09,1.87,-8.57)
    for (const side of [-1,1]) {
      for (const off of [-7.69,-9.43])
        w.ledge(steel,u+side*1.45,y+1.13,0.064,2.26,0.064,off)
      w.ledge(0x33312e,u+side*0.75,y+0.37,0.085,0.74,0.085,-8.56)
      w.ledge(0x715343,u+side*0.75,y+0.76,0.75,0.07,0.71,-8.56)
    }
    const plaque = u+(u<38?0.64:-0.64)
    w.ledge(0xb9a26f,plaque,y+0.68,0.68,0.32,0.025,-7.63)
    w.ledge(0x222749,plaque,y+0.68,0.63,0.27,0.02,-7.61)
    w.ledge(steel,u,y+1.54,3,0.045,0.046,-7.69)
    w.ledge(steel,u,y+1.64,0.044,1.18,0.045,-7.69)
    w.ledge(blue,u+(u<38?-1.46:1.46),y+0.51,0.08,1.02,1.76,-8.57)
  }
  return { p: [w.pt(34.5,0,-9.5),w.pt(41.5,0,-9.5),w.pt(41.5,0,-7.64),w.pt(34.5,0,-7.64)].map(([a,,c]): [number,number]=>[a,c]), base:y-0.26, top:y+2.32 }
}
