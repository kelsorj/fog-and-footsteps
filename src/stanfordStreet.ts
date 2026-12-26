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
