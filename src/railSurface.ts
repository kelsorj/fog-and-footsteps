import * as T from 'three'
import { random, Wall, roof, type Batch, type Building, type Point } from './geometry'
import { profiles, type RailNetwork, type Kind, type Segment } from './railNetwork'
import { mLineHeight } from './mLine'
import { railHeight, ribbon } from './railMesh'

const kinds = Object.keys(profiles) as Kind[]
const size = 256

// The two layers share a mesh. Lay every bed first so the paving for a
// crossing or switch can never erase the metal on the intersecting track.
function material(steel: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = size * kinds.length
  canvas.height = size
  const g = canvas.getContext('2d')!,
    rng = random(157)
  for (const [i, kind] of kinds.entries()) {
    const { width, gauge } = profiles[kind]
    g.save()
    g.translate(size * (i + 0.5), 0)
    g.scale(size / width, size / 3.3)
    const strip = (x: number, w: number, color: string, y = 0, h = 3.3) => {
      g.fillStyle = color
      g.fillRect(x - w / 2, y, w, h)
    }
    const heavy = kind === 'rail' || kind === 'bart' || kind === 'miniature'
    if (!steel) {
      strip(0, width, heavy ? '#81786d' : '#827e78')
      for (let j = 0; j < 3600; j++) {
        strip(
          (rng() - 0.5) * (width - 0.04),
          0.012 + rng() * 0.025,
          rng() < 0.5 ? '#13101429' : '#fff8e729',
          rng() * 3.3,
          0.028,
        )
      }
      if (heavy) {
        for (let j = 0; j < 5; j++) {
          strip(0, width * 0.84, '#403936', j * 0.66 + 0.11, 0.29)
          strip(0, width * 0.84, '#a49d8f', j * 0.66 + 0.11, 0.24)
        }
      } else {
        strip(0, width, '#514e48', 0, 0.035)
        for (const side of [-1, 1]) strip(side * (width / 2 - 0.024), 0.045, '#696660')
      }
    } else {
      for (const side of [-1, 1]) {
        const x = side * gauge * 0.5
        strip(x, 0.19, '#29272a')
        strip(x + side * 0.025, 0.085, '#b4b1ac')
        strip(x + side * 0.055, 0.022, '#ebe9e1')
        strip(x - side * 0.058, 0.042, '#161518')
      }
      if (kind === 'cable') {
        strip(0, 0.145, '#55514c')
        strip(0, 0.075, '#19181b')
        for (const d of [-0.06, 0.06]) strip(d, 0.023, '#aba8a1')
      }
    }
    g.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return new T.MeshLambertMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: steel ? 0.12 : 0,
    polygonOffset: true,
    polygonOffsetFactor: steel ? -2 : -1,
    polygonOffsetUnits: steel ? -2 : -1,
    depthWrite: false,
  })
}

export class RailSurface {
  private bed = material(false)
  private steel = material(true)
  add(root: T.Group, segments: Segment[], x: number, z: number, at: (x: number, z: number) => number) {
    const positions: number[] = [],
      uv: number[] = [],
      indices: number[] = [],
      bed: number[] = []
    for (const s of segments) {
      const i = kinds.indexOf(s.kind)
      ribbon(s, profiles[s.kind].width, x, z, (poly) => {
        const base = positions.length / 3
        for (const [px, pz, u, v] of poly) {
          const deck = s.kind === 'bart' ? mLineHeight(px, pz) : undefined
          positions.push(px, (deck ?? railHeight(at, px, pz)) + 0.034, pz)
          uv.push((i + 0.004 + u * 0.992) / kinds.length, v)
        }
        for (let j = 1; j < poly.length - 1; j++) {
          indices.push(base, base + j, base + j + 1)
          if (s.role !== 'table') bed.push(base, base + j, base + j + 1)
        }
      })
    }
    if (!indices.length) return
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    const paving = new T.BufferGeometry()
    for (const name of ['position', 'normal', 'uv']) paving.setAttribute(name, geometry.getAttribute(name))
    paving.setIndex(bed)
    const base = new T.Mesh(paving, this.bed),
      rails = new T.Mesh(geometry, this.steel)
    base.name = 'Track beds'
    rails.name = 'Running rails'
    base.receiveShadow = rails.receiveShadow = true
    base.renderOrder = 1
    rails.renderOrder = 2
    root.add(base, rails)
  }
}

// Survey footprints include the canopy over Balboa Park BART, the small
// shelters at 4th & King, and the zoo's miniature railway station.
const canopies = new Set(['0001096', '0041557', '0159756', '0159677', '0035247'])
export function railShelter(b: Batch, { id, p }: Building, network: RailNetwork) {
  if (!canopies.has(id)) return false
  const y = Math.max(...p.map(([x, z]) => b.at(x, z))) + (id === '0035247' ? 3.2 : 5.4)
  roof(b, p, y, 0x9b9e97)
  for (const [j, a] of p.entries()) {
    const edge = new Wall(b, ...a, ...p[(j + 1) % p.length])
    edge.ledge(0x616361, edge.len / 2, y - 0.17, edge.len, 0.34, 0.25)
    for (let i = 0.6; i < edge.len; i += 8) {
      const [x, , z] = edge.pt(i, 0)
      if (!network.near(x, z)) b.post(0x636864, x, b.at(x, z) - 0.1, z, y - b.at(x, z), 0.21)
    }
  }
  return true
}

export function railDetails(b: Batch, network: RailNetwork, x: number, z: number) {
  const inside = ([a, d]: Point) => a >= x && a < x + 250 && d >= z && d < z + 250
  for (const [kind, p, q] of network.data.stops) {
    if (!inside(p)) continue
    const w = new Wall(b, ...p, ...q),
      y = b.at(...p)
    if (kind === 'cable') {
      w.ledge(0xd7b64c, 0, y + 0.045, 0.22, 0.05, 2.2)
    } else {
      for (const side of [-1, 1]) w.ledge(0x393b3c, 0.55, y + 0.39, 1.23, 1, 0.18, side * 0.72)
      w.ledge(0xa6402b, 0.98, y + 0.86, 0.32, 0.34, 2.41)
      w.ledge(0xf2eccb, 1.15, y + 0.86, 0.025, 0.17, 0.72)
    }
  }
  // A short concrete entrance at each mapped portal hides
  // the join between the surface line and the separate subway view.
  for (const [kind, p, q] of network.data.portals) {
    if (!inside(p)) continue
    const w = new Wall(b, ...p, ...q),
      y = b.at(...p)
    const h = kind === 'rail' ? 6.1 : 4.7,
      width = kind === 'metro' ? 3.14 : 3.84
    w.ledge(0x181d20, -0.12, y + h / 2 - 0.18, 0.23, h + 0.5, width)
    w.ledge(0x9e9990, 1.45, y + h, 3.7, 0.5, width + 0.25)
    for (const side of [-1, 1]) {
      w.ledge(0x85817b, 1.48, y + h / 2 - 0.34, 3.46, h + 1, 0.19, (side * width) / 2)
      w.ledge(0xc0bcb4, 3.14, y + h / 2 - 0.36, 0.45, h + 1, 0.25, (side * width) / 2)
      w.ledge(0xdfad52, 3.39, y + 1.55, 0.045, 0.8, 0.15, (side * width) / 2)
    }
  }
  for (const s of network.at(x, z)) {
    // Hallidie Plaza has its own timber deck.
    if (s.role !== 'table' || s.start !== 0 || s.b[1] > 0 || !inside(s.b)) continue
    const [u, v] = s.b,
      y = b.at(u, v)
    b.post(0x363738, u, y - 0.13, v, 0.143, 2 * s.length + 0.4)
    b.post(0x9c7957, u, y - 0.1, v, 0.123, 2 * s.length)
  }
}
