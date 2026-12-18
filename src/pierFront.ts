import type { MeshLambertMaterial } from 'three'
import { Wall, type Point } from './geometry'
import { canvasMaterial } from './waterfrontGeometry'

const stone = 0xe1e1db,
  trim = 0xf9f7f0,
  metal = 0x26343b

// Glazed museum arch at Pier 15 and the rolling shutter at Pier 23. The
// photographed frontage ends at the returns, leaving the shed roofs in place.
export function pierFront(
  w: Wall,
  id: string,
  edge: number,
  base: number,
  top: number,
  owned: MeshLambertMaterial[],
  outline: Point[],
) {
  const museum = id === '0000005'
  if (museum ? edge < 14 || edge > 18 : id !== '0000010' || edge < 7 || edge > 12) return false
  // Two almost collinear edges form the entrance bay of Pier 23.
  if (!museum && edge === 9) return true
  if (!museum && edge === 10) w = new Wall(w.b, ...outline[9], ...outline[11])
  const mid = w.len / 2
  const [x, , z] = w.pt(mid, 0)
  const floor = w.b.at(x, z)
  w.face('flat', stone, 0, base, w.len, top - base)
  w.ledge(trim, mid, floor + 0.91, w.len, 0.2, 0.23)
  if (edge !== (museum ? 16 : 10)) {
    w.ledge(trim, mid, top - 0.16, w.len, 0.36, 0.48)
    if (w.len > 5) {
      const n = Math.round(w.len / (museum ? 2.7 : 4.7))
      const step = w.len / n
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) * step
        const width = step * (museum ? 0.62 : 0.42)
        if (!museum && ((edge === 7 && i === n - 1) || (edge === 12 && i === 0))) {
          w.ledge(metal, u, floor + 1.1, width, 2.2, 0.25, 0.1)
        }
        for (const [low, high] of museum
          ? [
              [floor + 1.4, floor + 4.6],
              [floor + 6.1, top - 1.65],
            ]
          : [[floor + 1.6, top - 2.9]]) {
          w.face('flat', museum ? 0x304c5b : 0x565350, u - width / 2, low, width, high - low, 0.03)
          w.ledge(trim, u, low, width + 0.25, 0.14, 0.36)
          for (let j = 1; j < 4; j++)
            w.face('flat', metal, u - width / 2, low + ((high - low) * j) / 4, width, 0.065, 0.06)
          w.face('flat', metal, u - 0.04, low, 0.08, high - low, 0.07)
        }
      }
    }
    return true
  }

  const shoulder = floor + 11.1
  const peak = shoulder + 2.35
  const span = mid * (museum ? 0.69 : 0.61)
  w.face('flat', stone, 0, top, w.len, shoulder - top)
  w.b.triangle('flat', stone, w.pt(mid - span, shoulder), w.pt(mid + span, shoulder), w.pt(mid, peak))
  for (const side of [-1, 1]) {
    const u = mid + (side * (mid + span)) / 2
    w.ledge(stone, u, (shoulder + floor) / 2, mid - span, shoulder - floor, 0.62)
    w.ledge(trim, u, shoulder, mid - span + 0.28, 0.54, 0.97)
    w.ledge(trim, u, floor + 1.85, mid - span + 0.2, 0.26, 0.79)
    if (museum) {
      w.ledge(metal, u, floor + 1.25, 1.2, 2.5, 0.11, 0.36)
      w.ledge(trim, u, floor + 2.6, 1.46, 0.16, 0.74, 0.39)
    } else {
      for (let y = 2.5; y < 10.8; y += 0.62)
        w.face('flat', 0x928f88, u - (mid - span) / 2, floor + y, mid - span, 0.045, 0.34)
    }
    w.b.rod(trim, w.pt(mid, peak, 0.2), w.pt(mid + side * span, shoulder, 0.2), 0.52, 'matte', 'box')
  }
  const radius = museum ? 4.42 : 4.48
  const spring = floor + 4.15
  // Stepped archivolt with the face recessed behind both mouldings.
  for (const [r, depth, color] of [
    [radius + 1.3, 0.18, trim],
    [radius + 0.96, 0.24, 0xbabbb7],
    [radius + 0.71, 0.3, trim],
    [radius + 0.34, 0.34, 0x959790],
    [radius, 0.37, metal],
  ]) {
    w.face('flat', color, mid - r, floor - 0.15, 2 * r, spring - floor + 0.15, depth)
    const point = (i: number) =>
      w.pt(mid + r * Math.cos((i * Math.PI) / 32), spring + r * Math.sin((i * Math.PI) / 32), depth)
    for (let i = 0; i < 32; i++) w.b.triangle('flat', color, w.pt(mid, spring, depth), point(i), point(i + 1))
  }
  const { g, material } = canvasMaterial(512, 768)
  const name = museum ? 'pier15' : 'pier23'
  w.b.materials[name] = material
  owned.push(material)
  g.fillStyle = '#3c4447'
  g.textAlign = 'center'
  g.font = 'bold 43px Georgia'
  g.fillText(museum ? '· P I E R  1 5 ·' : '· P I E R  2 3 ·', 256, 161)
  g.beginPath()
  g.arc(256, 531, 245, Math.PI, 2 * Math.PI)
  g.lineTo(501, 768)
  g.lineTo(11, 768)
  g.clip()
  if (museum) {
    const glass = g.createLinearGradient(0, 286, 0, 768)
    glass.addColorStop(0, '#476887')
    glass.addColorStop(0.5, '#234652')
    glass.addColorStop(0.56, '#122527')
    glass.addColorStop(1, '#28353b')
    g.fillStyle = glass
    g.fillRect(0, 286, 512, 482)
    g.fillStyle = '#172127'
    for (let i = 0; i <= 8; i++) g.fillRect(12 + i * 60, 285, 6, 483)
    for (const y of [422, 533, 574, 723]) g.fillRect(0, y, 512, y === 574 ? 21 : 6)
    g.strokeStyle = '#526169'
    g.lineWidth = 6
    for (let i = 0; i < 4; i++) {
      g.strokeRect(28 + 116 * i, 598, 105, 169)
      g.strokeRect(113 + 116 * i, 664, 6, 43)
    }
    g.beginPath()
    g.arc(256, 426, 99, 0, Math.PI * 2)
    g.strokeStyle = '#e6eded'
    g.lineWidth = 17
    g.stroke()
  } else {
    g.fillStyle = '#ada49a'
    g.fillRect(0, 286, 512, 482)
    g.fillStyle = '#897f74'
    for (let y = 290; y < 768; y += 7) g.fillRect(0, y, 512, 1)
    g.fillStyle = '#4e463e'
    g.fillRect(0, 412, 512, 8)
    g.fillStyle = '#171c24'
    g.fillRect(0, 479, 512, 289)
    g.fillStyle = '#74767d'
    for (const x of [117, 254, 391]) g.fillRect(x, 583, 5, 185)
    for (const y of [608, 674]) g.fillRect(0, y, 512, 5)
  }
  w.face(name, 0xffffff, mid - radius, floor, 2 * radius, ((spring - floor) * 768) / 237, 0.405)
  return true
}
