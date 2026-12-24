// The Jackson entrance is a private drive. The street views show an
// iron gate, a projecting canopy over the west edge and yellow bollards.
// The curb survey fixes the two mouths. The inner edges are estimates.
import { type Batch, Wall } from './geometry'
import type { Walker } from './physics'

export function customHouseGround(g: CanvasRenderingContext2D) {
  g.save()
  g.fillStyle = '#928f88'
  g.fillRect(763.92, -395, 8.5, 82.5)
  g.fillStyle = '#a09c92'
  for (const [x, z, h] of [
    [763.42, -396.28, 8],
    [763.63, -314.5, 7.41],
  ])
    g.fillRect(x, z, 5.34, h)
  g.fillStyle = '#f2f1ea'
  g.beginPath()
  g.moveTo(766.51, -395.92)
  g.lineTo(766.51, -394.37)
  g.lineTo(766.17, -394.37)
  g.lineTo(766.74, -393.47)
  g.lineTo(767.31, -394.37)
  g.lineTo(766.97, -394.37)
  g.lineTo(766.97, -395.92)
  g.fill()
  g.translate(766.37, -309.22)
  g.scale(0.01, 0.01)
  g.font = 'bold 29px sans-serif'
  g.textAlign = 'center'
  g.fillText('DO NOT ENTER', 0, 0)
  g.restore()
}

export function customHouseGate(b: Batch, player?: Walker) {
  const iron = 0x292827
  const blocks = []
  for (const z of [-388.61, -313.86]) {
    const floor = b.at(768, z)
    if (player) blocks.push(player.box(768.13, floor + 1.7, z, 8.65, 4.1, 0.13))
    for (const x of [763.96, 765.76, 770.19, 772.31]) b.box(iron, x, floor + 1.91, z, 0.18, 4.26, 0.19)
    for (const h of [0.13, 2.14, 3.81]) b.box(iron, 768.12, floor + h, z, 8.52, 0.105, 0.11)
    for (let i = 0; i < 58; i++) b.box(iron, 763.99 + 0.146 * i, floor + 2.03, z, 0.041, 3.91, 0.05)
  }
  const floor = b.at(768, -388.61)
  // The overhang follows the west edge, measured at 8.3 m near Jackson.
  b.box(0x666563, 764.97, 8.23, -353, 2.18, 0.19, 80.6)
  if (!player) return blocks
  for (const x of [769.16, 769.84]) {
    const y = b.at(x, -393.55)
    b.post(0xe4b327, x, y - 0.17, -393.55, 1.2, 0.137)
    blocks.push(player.box(x, y + 0.44, -393.55, 0.14, 1.18, 0.14))
  }
  b.box(0x92948f, 769.42, floor + 0.43, -392.91, 0.74, 1.06, 0.54)
  b.box(iron, 769.35, floor + 1.98, -391.85, 0.16, 4.38, 0.16)
  b.box(iron, 769.07, floor + 4.15, -391.85, 0.7, 0.09, 0.11)
  b.post(0xdcd9ce, 768.78, floor + 3.93, -391.85, 0.15, 0.28)
  b.box(0xc89b31, 769.23, floor + 0.9, -391.61, 1.5, 0.085, 0.1)
  blocks.push(player.box(769.29, floor + 1.18, -392.21, 0.85, 2.72, 1.48))
  for (const x of [763.9, 765.03, 769.75, 770.84]) {
    const y = b.at(x, -311.42)
    b.post(0xebba32, x, y - 0.15, -311.42, 1.39, 0.18)
    blocks.push(player.box(x, y + 0.52, -311.42, 0.18, 1.4, 0.18))
  }
  // Recessed base courses on the two wall returns at the gates.
  for (const jackson of [true, false]) {
    const z = jackson ? -395.06 : -312.32
    const w = jackson ? new Wall(b, 781.82, -395.15, 772.42, -395.15) : new Wall(b, 772.45, -312.68, 782, -312.68)
    const h = jackson ? new Wall(b, 763.89, z, 756, z) : new Wall(b, 756, z, 763.81, z)
    const y = b.at(767, z)
    w.ledge(0xb1a99c, w.len / 2, y + 2.3, w.len, 5.5, 0.35, 0.12)
    for (const height of [1.38, 2.84, 4.29]) w.ledge(0x8c857c, w.len / 2, y + height, w.len, 0.31, 0.07, 0.31)
    const u = jackson ? w.len - 2.12 : 3.6
    w.ledge(iron, u, y + 1.94, 1.44, 1.84, 0.08, 0.365)
    for (let i = 0; i < 14; i++) w.ledge(0x4c4945, u, y + 1.12 + i * 0.125, 1.4, 0.035, 0.08, 0.42)
    h.ledge(0xafa28c, h.len / 2, y + 2.29, h.len, 5.55, 0.37, 0.11)
    for (let i = 0; i < 7; i++) h.ledge(0xd7cab2, h.len / 2, y + 1.25 + i * 0.534, h.len, 0.46, 0.14, 0.35)
    h.ledge(0xddd2bc, h.len / 2, y + 5.02, h.len, 0.22, 0.42, 0.41)
    h.ledge(iron, h.len / 2, y + 2.54, 1.02, 0.32, 0.07, 0.446)
    const side = jackson ? new Wall(b, 772.42, -395.15, 772.42, -388.54) : new Wall(b, 772.45, -312.68, 772.45, -318.84)
    side.ledge(0xb0a490, side.len / 2, y + 2.16, side.len, 5.31, 0.14, 0)
    for (let i = 0; i < 7; i++) side.ledge(0xd7cab2, side.len / 2, y + 1.25 + i * 0.534, side.len, 0.46, 0.08, 0.078)
  }
  return blocks
}
