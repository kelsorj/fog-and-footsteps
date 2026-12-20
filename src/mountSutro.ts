import * as T from 'three'
import { Batch, choose, random, type Point, type V } from './geometry'
import { trace } from './parkWater'
import { branch } from './trees'
import sutro from './mountSutro.json'

function paths(lines: number[][][]) {
  const path = new Path2D()
  for (const line of lines) path.addPath(trace(line as Point[]))
  return path
}
export const sutroFloor = paths(sutro.floor)
const meadow = trace(sutro.meadow as Point[])
const trails = paths(sutro.trail)
const access = paths(sutro.road)
export const sutroStands = new Map<string, V[]>()
for (const tree of sutro.trees as V[]) {
  const key = Math.floor(tree[0] / 250) + '_' + Math.floor(tree[1] / 250)
  if (!sutroStands.has(key)) sutroStands.set(key, [])
  sutroStands.get(key)!.push(tree)
}

export function paintSutro(
  g: CanvasRenderingContext2D,
  x: number,
  z: number,
  w: number,
  d: number,
  inset = false,
) {
  if (x > -4200 || x + w < -5500 || z > 4200 || z + d < 2400) return
  g.save()
  g.fillStyle = inset ? '#245245' : '#54613b'
  g.fill(sutroFloor, 'evenodd')
  if (!inset && w === 250) {
    // Overlapping litter and undergrowth patches, continuous over tile seams.
    g.save()
    g.clip(sutroFloor, 'evenodd')
    for (const [u, v, h] of sutro.trees) {
      if (u < x - 14 || u > x + w + 14 || v < z - 14 || v > z + d + 14) continue
      const r = random(u * 737 + v)
      for (let i = 0; i < 7; i++) {
        g.beginPath()
        g.fillStyle = i === 0 ? '#292a22a0' : i % 2 ? '#2e391966' : '#9d854938'
        const radius = i === 0 ? 2 + h / 9 : 1 + r() * 3.5
        const a = u + r() * i * 2 - i, b = v + r() * i * 2 - i
        g.ellipse(a, b, radius, radius * 0.65, r() * Math.PI, 0, 2 * Math.PI)
        g.fill()
        g.fillStyle = i % 2 ? '#bc9e6752' : '#18291c61'
        for (let j = 0; j < 18; j++)
          g.fillRect(a + 5 * r() - 2.5, b + 5 * r() - 2.5, 0.1 + r() * 0.38, 0.2)
      }
    }
    g.restore()
  }
  g.fillStyle = inset ? '#48705a' : '#889750'
  g.fill(meadow)
  g.lineCap = g.lineJoin = 'round'
  g.strokeStyle = inset ? '#729486' : '#8a8271'
  g.lineWidth = 3.5
  g.stroke(access)
  if (!inset) {
    g.strokeStyle = '#746446'
    g.lineWidth = 2.3
    g.stroke(trails)
  }
  g.strokeStyle = inset ? '#8eaa8a' : '#ae906a'
  g.lineWidth = inset ? 2 : 1.65
  g.stroke(trails)
  g.restore()
}

export type Trunk = (x: number, y: number, z: number, width: number) => void
const greens = [0x375640, 0x496747, 0x344e36, 0x4c653e, 0x536e4f, 0x345343]
const bark = [0xb8a38b, 0xc9bfae, 0x9e9080, 0x897761]

// Tall, peeling trunks share one streaked texture across streamed tiles.
let gum: T.MeshLambertMaterial | undefined
function gumBark() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 512
  const g = canvas.getContext('2d')!, r = random(472)
  g.fillStyle = '#f1efea'
  g.fillRect(0, 0, 128, 512)
  for (let i = 0; i < 480; i++) {
    const x = r() * 128, y = r() * 600 - 40
    g.fillStyle = choose(['#ffffff94', '#75654d50', '#b49a6a49', '#4d47393b'], r)
    g.beginPath()
    g.ellipse(x, y, 0.3 + r() * 4, 4 + r() * 46, r() * 0.12 - 0.06, 0, Math.PI * 2)
    g.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshLambertMaterial({ map })
}

// Use the same branching points at both scales. Only nearby stands need
// the forks, overlapping leaf clusters, understory and walk collisions.
export function sutroTrees(b: Batch, trees: V[], trunk?: Trunk) {
  if (trunk) {
    b.materials.leaves ??= branch()
    b.materials.gum = gum ??= gumBark()
  }
  for (const [x, z, h] of trees) {
    const y = b.at(x, z)
    const r = random(x * 33113 + z * 4717)
    const wood = choose(bark, r)
    const width = (0.19 + h * 0.022) * (0.88 + r() * 0.3)
    const span = Math.min(13.8, 3.5 + h * 0.29) * (0.87 + r() * 0.26)
    const heading = r() * Math.PI * 2
    const fork = y + h * (0.38 + r() * 0.14)
    const lean = 0.055 * h * r()
    const east = Math.cos(heading) * lean, south = Math.sin(heading) * lean
    const tip: V = [x + east, y + h * 0.83, z + south]
    b.rod(wood, [x, y - 1, z], tip, width, trunk ? 'gum' : 'matte', trunk ? 'cone' : 'trunk')
    trunk?.(x, y, z, width * 0.91)
    for (let k = 0; k < 4; k++) {
      const a = heading + k * 2.4
      const offset = k === 0 ? span * 0.05 : span * (0.27 + 0.11 * r())
      const u = tip[0] + offset * Math.cos(a), v = tip[2] + offset * Math.sin(a)
      const cy = y + h * (k === 0 ? 0.86 : 0.62 + r() * 0.17)
      const size = span * (0.63 + r() * 0.26)
      const shade = choose(greens, r)
      if (!trunk) {
        b.solid('crown', shade, u, cy, v, size, h * (k === 0 ? 0.27 : 0.33), size * 0.9, a)
        continue
      }
      if (k) b.rod(wood, [x + east * 0.55, fork, z + south * 0.55], [u, cy, v], width * 0.49, 'gum', 'trunk')
      const color = k ? 0x879e84 : 0xa1b893
      for (let j = 0; j < 3; j++) {
        const angle = a + j * 1.047
        const dx = Math.cos(angle) * size * 0.74, dz = Math.sin(angle) * size * 0.74
        const rise = h * (k ? 0.21 : 0.16)
        const point = (s: number, t: number): V =>
          [u + s * dx - t * dz * 0.48, cy + t * rise, v + s * dz + t * dx * 0.48]
        b.quad('leaves', color, point(-1, -1), point(1, -1), point(1, 1), point(-1, 1), undefined, 0.46)
      }
    }
    if (!trunk) continue
    for (let k = 0; k < 6; k++) {
      const a = heading + k * 2.4
      const dx = Math.cos(a), dz = Math.sin(a)
      const u = x + dx, v = z + dz, base = b.at(u, v) - 0.35
      const height = base + 1.2 + 1.6 * r()
      const color = choose([0x7e9756, 0x98b46a, 0x739455], r)
      b.quad(
        'leaves', color,
        [u - dz, base, v + dx], [u + dz, base, v - dx],
        [u + dz + dx * 0.65, height, v - dx + dz * 0.65],
        [u - dz + dx * 0.65, height, v + dx + dz * 0.65],
        undefined, 0.38,
      )
    }
  }
}
