import { davidsonProxy } from './mountDavidson'
import { tankProxy } from './mclaren'
import { stadiumProxy } from './kezarSite'
import { parkProxy } from './parkShore'
import type { LandscapesMap } from './landscapes'
import * as T from 'three'
import type { Elevation } from './geometry'
import type { RailNetwork } from './railNetwork'
import { skylineProxy } from './skylineSite'
import { palaceProxy } from './palaceSite'
import { churchProxy } from './saintsPeterPaul'

const tileSize = 250
const box = new T.BoxGeometry()
const colors = new Float32Array(24 * 3)
for (let i = 0; i < 24; i++) {
  const y = box.attributes.position.getY(i)
  const roof = box.attributes.normal.getY(i) > 0.5
  colors.set(roof ? [0.85, 0.84, 0.84] : y > 0 ? [0.86, 0.87, 0.9] : [0.37, 0.41, 0.48], i * 3)
}
box.setAttribute('color', new T.BufferAttribute(colors, 3))
const palette = [0xd7c8b2, 0xcabeb3, 0xb4b7af, 0xd3cbc2, 0xdec7b3, 0xc8b0a5, 0xa7b1b3, 0xbcbcaf].map(
  (c) => new T.Color(c),
)
const tower = new T.Color(0x90a4af)

function landMaterial(
  data: Uint8Array,
  width: number,
  height: number,
  land: LandscapesMap,
  t: Elevation,
  tracks: RailNetwork,
) {
  if (data.length !== width * height) throw Error('Invalid land-use data')
  const rgb = [0x567a87, 0xb9af99, 0x728854, 0x727173, 0x54565b, 0x435f3a]
  const pixels = new Uint8Array(data.length * 4)
  for (let i = 0; i < data.length; i++) {
    const color = rgb[data[i]]
    const n = ((Math.imul(i, 0x343fd) ^ Math.imul(i, 0x598da1)) >>> 28) - 7
    pixels[i * 4] = (color >> 16) + n
    pixels[i * 4 + 1] = ((color >> 8) & 255) + n
    pixels[i * 4 + 2] = (color & 255) + n
    pixels[i * 4 + 3] = 255
  }
  land.overview(pixels, width, t)
  // At skyline resolution each texel covers five metres. Continue the same
  // corridors beyond the edge of the streamed street meshes.
  const [west, north, , , step] = t.info
  for (const { a, dx, dz, role, length } of tracks.segments) {
    if (role === 'tunnel') continue
    for (let d = 0; d < length; d += step / 2) {
      const x = Math.round((a[0] + d * dx - west) / step)
      const z = Math.round((a[1] + d * dz - north) / step)
      const k = x + z * width
      if (data[k]) pixels.set([100, 96, 93], k * 4)
    }
  }
  const map = new T.DataTexture(pixels, width, height)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return new T.MeshLambertMaterial({ map })
}

type Block = { key: string; i: number; j: number; start: number; count: number }
type Sector = { x: number; z: number; land: T.Mesh; buildings: T.InstancedMesh }
type Slot = {
  cells: number
  sector: Sector
  index: number
  start: number
  count: number
  data: number
  visible: boolean
}

// A lightweight representation of every lot, including the detailed district.
// Keep the 250 m tiles aligned so no proxy remains inside a loaded building.
export class Overview {
  readonly group = new T.Group()
  private sectors: Sector[] = []
  private slots = new Map<string, Slot>()
  private cast = new T.Raycaster()
  private model = new T.Matrix4()
  private material = new T.MeshLambertMaterial({ vertexColors: true })
  private west: number
  private north: number
  constructor(
    terrain: Elevation,
    keys: string[],
    private data: Uint16Array,
    cover: Uint8Array,
    sites: LandscapesMap,
    tracks: RailNetwork,
    facade: T.Texture,
  ) {
    // Scale each face in the vertex shader from its existing instance
    // transform. Roofs sample a blank plaster texel, never a row of windows.
    this.material.map = facade
    this.material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        #ifdef USE_INSTANCING
          vec3 span = abs(normal.x) > 0.5 ? instanceMatrix[2].xyz : instanceMatrix[0].xyz;
          vec2 bays = max(vec2(1.),round(vec2(length(span)/3., instanceMatrix[1].y/3.4)));
          vMapUv = abs(normal.y) > 0.5 ? vec2(0.009,0.06) : uv*bays/8.;
        #endif`,
      )
    }
    this.group.name = 'San Francisco skyline'
    const [west, north, w, h] = terrain.info
    this.west = west
    this.north = north
    const land = landMaterial(cover, w, h, sites, terrain, tracks)
    const tileCount = data[1]
    if (data[0] !== 1 || tileCount !== keys.length + 1) throw Error('Invalid skyline data')
    let start = tileCount + 2
    const buckets = new Map<string, Block[]>()
    for (const [n, key] of [...keys, 'district'].entries()) {
      const [i, j] = key === 'district' ? [0, 0] : key.split('_').map(Number)
      const sector = Math.floor(i / 5) + '_' + Math.floor(j / 5)
      if (!buckets.has(sector)) buckets.set(sector, [])
      const count = data[n + 2]
      buckets.get(sector)!.push({ key, i, j, start, count })
      start += 7 * count
    }
    if (start !== data.length) throw Error('Incomplete skyline data')
    for (const [key, blocks] of buckets) {
      const [a, b] = key.split('_').map(Number)
      // Resolve the island causeway and Crane Cove beach at relief-grid spacing.
      // A full sector still fits in Uint16 indices (25 * 51 * 51 vertices).
      const cells = (a >= 2 && a <= 3 && b < 0) || (a === 1 && b === 2) ? 50 : 10
      const perTile = cells * cells * 6
      const size = blocks.filter((t) => t.key !== 'district').length
      const n = blocks.reduce((s, t) => s + t.count, 0)
      const buildings = new T.InstancedMesh(box, this.material, n)
      buildings.instanceMatrix.setUsage(T.DynamicDrawUsage)
      const geo = new T.BufferGeometry()
      const points: number[] = [],
        uv: number[] = []
      const indices = new T.BufferAttribute(new Uint16Array(size * perTile), 1).setUsage(T.DynamicDrawUsage)
      geo.setIndex(indices)
      const mesh = new T.Mesh(geo, land)
      const sector = { x: (a + 0.5) * 1250, z: (b + 0.5) * 1250, land: mesh, buildings }
      this.sectors.push(sector)
      this.group.add(mesh, buildings)
      let j = 0,
        k = 0
      for (const block of blocks) {
        const district = block.key === 'district'
        const slot = {
          cells,
          sector,
          index: district ? -1 : j++,
          start: k,
          count: block.count,
          data: block.start,
          visible: false,
        }
        this.slots.set(block.key, slot)
        if (!district) {
          for (let q = 0; q <= cells; q++)
            for (let p = 0; p <= cells; p++) {
              const x = (block.i + p / cells) * tileSize,
                z = (block.j + q / cells) * tileSize
              points.push(x, terrain.at(x, z), z)
              uv.push((x - west) / terrain.width, (z - north) / terrain.depth)
            }
        }
        this.show(block.key, true)
        for (let m = 0; m < block.count; m++, k++) {
          const offset = block.start + 7 * m
          buildings.setColorAt(
            k,
            data[offset + 4] > 400 ? tower : palette[(data[offset] + data[offset + 1]) % palette.length],
          )
        }
      }
      geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      geo.computeVertexNormals()
      geo.computeBoundingSphere()
      buildings.computeBoundingSphere()
      buildings.visible = n > 0
    }
  }
  show(key: string, visible: boolean) {
    const slot = this.slots.get(key)
    if (!slot || slot.visible === visible) return
    slot.visible = visible
    const { cells, sector, index, start, count } = slot
    const perTile = cells * cells * 6
    if (index >= 0) {
      const attr = sector.land.geometry.index!
      let cursor = index * perTile
      if (!visible) attr.array.fill(0, cursor, cursor + perTile)
      else {
        const step = cells + 1
        for (let j = 0; j < cells; j++)
          for (let i = 0; i < cells; i++) {
            const v = index * step * step + j * step + i
            attr.array.set([v, v + step, v + 1, v + 1, v + step, v + step + 1], cursor)
            cursor += 6
          }
      }
      attr.addUpdateRange(index * perTile, perTile)
      attr.needsUpdate = true
    }
    const { data, model } = this
    for (let i = 0; i < count; i++) {
      const p = slot.data + i * 7
      const x = this.west + data[p] / 4,
        z = this.north + data[p + 1] / 4
      if (
        !visible ||
        !data[p + 4] ||
        (Math.abs(x + 30.5) < 5 && Math.abs(z - 859) < 5) ||
        (data[p + 4] > 1600 && Math.abs(x + 4440) < 35 && Math.abs(z - 3427) < 35) ||
        (x === -9027.25 && z === 6028.5) ||
        (x === -6975 && z === 5955.75) ||
        (x === -7029.5 && z === 6127.5) ||
        (x === -7011 && z === 6232.75) ||
        (x > -3959 && x < -3899 && z > 3560 && z < 3615) ||
        (Math.abs(x + 1374) < 23 && Math.abs(z - 5278) < 16) || // Bernal radio compound
        davidsonProxy(x, z) ||
        tankProxy(x, z) ||
        parkProxy(x, z) ||
        stadiumProxy(x, z) ||
        palaceProxy(x, z) ||
        churchProxy(x, z) ||
        skylineProxy(x, z)
      )
        model.makeTranslation(0, -20000, 0)
      else {
        const a = data[p + 6] / 10000 - Math.PI
        const c = Math.cos(a),
          s = Math.sin(a),
          w = data[p + 3] / 10,
          h = data[p + 4] / 10,
          d = data[p + 5] / 10
        model.set(
          c * w,
          0,
          -s * d,
          this.west + data[p] / 4,
          0,
          h,
          0,
          data[p + 2] / 10 - 10,
          s * w,
          0,
          c * d,
          this.north + data[p + 1] / 4,
          0,
          0,
          0,
          1,
        )
      }
      sector.buildings.setMatrixAt(start + i, model)
    }
    if (count) {
      sector.buildings.instanceMatrix.addUpdateRange(start * 16, count * 16)
      sector.buildings.instanceMatrix.needsUpdate = true
    }
  }
  tick(x: number, z: number, range: number) {
    for (const sector of this.sectors) {
      const on = Math.hypot(x - sector.x, z - sector.z) < range + 950
      sector.land.visible = on
      sector.buildings.visible = on && !!sector.buildings.count
    }
  }
  pick(camera: T.Camera, x: number, y: number) {
    this.cast.setFromCamera(new T.Vector2(x, y), camera)
    return this.cast.intersectObjects(
      this.sectors.map((s) => s.land),
      false,
    )[0]?.point
  }
}

// Project labels onto the same relief used for selecting a place to walk.
export class CityLabels {
  private marks: { point: T.Vector3; node: HTMLSpanElement }[] = []
  private walker = document.createElement('i')
  private container = document.createElement('div')
  private v = new T.Vector3()
  constructor(terrain: Elevation, places: [string, number, number][]) {
    const priorities = [
      'Treasure Island',
      'Mission',
      'Presidio',
      'Outer Richmond',
      'Golden Gate Park',
      'North Beach',
      'Twin Peaks',
      'Sunset/Parkside',
      'Bayview Hunters Point',
      'Excelsior',
      'Marina',
      'Mission Bay',
      'Castro/Upper Market',
      'South of Market',
      'Glen Park',
      'Lakeshore',
      'Pacific Heights',
      'Bernal Heights',
      'Noe Valley',
      'Tenderloin',
      'McLaren Park',
      'Outer Mission',
      'Chinatown',
    ]
    this.container.id = 'city-labels'
    this.container.hidden = true
    this.container.setAttribute('aria-hidden', 'true')
    this.container.append(this.walker)
    for (const name of priorities) {
      const place = places.find((p) => p[0] === name)
      if (!place) continue
      const [, x, z] = place
      const node = document.createElement('span')
      node.textContent = name.split('/')[0]
      this.container.append(node)
      this.marks.push({ node, point: new T.Vector3(x, terrain.at(x, z), z) })
    }
    document.getElementById('hud')!.prepend(this.container)
  }
  draw(camera: T.Camera, x: number, y: number, z: number, zoom: number) {
    this.container.hidden = zoom < 1.25
    if (this.container.hidden) return
    camera.updateMatrixWorld()
    const w = innerWidth,
      h = innerHeight
    const occupied: [number, number, number][] = []
    const project = (node: HTMLElement, size: number) => {
      const p = this.v.project(camera)
      const a = ((p.x + 1) * w) / 2,
        b = ((1 - p.y) * h) / 2
      node.hidden =
        p.z > 1 ||
        p.z < -1 ||
        a < size ||
        a > w - size ||
        b < 65 ||
        b > h - 68 ||
        occupied.some(([u, v, r]) => Math.abs(u - a) < size + r + 9 && Math.abs(v - b) < 23)
      if (node.hidden) return
      occupied.push([a, b, size])
      node.style.transform = 'translate(' + Math.round(a) + 'px,' + Math.round(b) + 'px) translate(-50%,-50%)'
    }
    this.v.set(x, y, z)
    project(this.walker, 11)
    for (const { point, node } of this.marks) {
      this.v.copy(point)
      project(node, node.textContent!.length * 3.55)
    }
  }
}
