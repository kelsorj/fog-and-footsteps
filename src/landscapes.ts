import { paintGoldman, insideGoldman } from './goldman'
import type { OpenSpaces } from './openSpaces'
import type { Islands } from './islands'
import { summitGround, type Summit } from './twinPeaks'
import type { WesternSites } from './landsEnd'
import { paintCourt } from './legion'
import { paintKezar } from './kezarSite'
import { shore, onLanding } from './parkShore'
import { urbanTrees, type TreeLocation } from './trees'
import parkPresidioTrees from './parkPresidioTrees.json'
import parkCanopy from './parkCanopy.json'
import * as T from 'three'
import { Batch, random, type Point, type Elevation, type Finish } from './geometry'
import { boatGrade, onDock, boathouse } from './rowing'
import { mall, parking } from './stonestown'
import {
  type Basin,
  type Crossing,
  basinShape,
  waterMesh,
  gradeBasin,
  bounds,
  trace,
  crossings,
} from './parkWater'
import { sutro } from './sutro'
import { paintSutro, sutroFloor, sutroCanopy, sutroTrees, type Trunk } from './mountSutro'
import { mclarenFloor, mclarenTrees, paintMcLaren } from './mclaren'
import { bernalFloor, bernalTrees, paintBernal, bernalGrass } from './bernal'

export const hillStands = new Map<string, typeof sutroCanopy>()
for (const tree of [...sutroCanopy, ...bernalTrees, ...mclarenTrees, ...(parkCanopy as typeof sutroCanopy)]) {
  if (insideGoldman(tree[0], tree[1])) continue
  const key = Math.floor(tree[0] / 250) + '_' + Math.floor(tree[1] / 250)
  if (!hillStands.has(key)) hillStands.set(key, [])
  hillStands.get(key)!.push(tree)
}

export type Landscapes = {
  west: WesternSites
  basins: Basin[]
  bridges: Crossing[]
  features: Record<string, Point[][]>
  flags: Point[]
  planting: Point[]
}
const style: [string, string, number?][] = [
  ['headland', '#64814b'],
  ['campus', '#89965d'],
  ['scrub', '#78844f'],
  ['ruin', '#a3947c'],
  ['garden', '#608448'],
  ['forest', '#465f37'],
  ['plaza', '#cbbca1'],
  ['lawn', '#8eaa5b'],
  ['flowers', '#cc9861'],
  ['stadium', '#77964b'],
  ['track', '#b09470'],
  ['field', '#7b9f57'],
  ['diamond', '#84a04f'],
  ['court', '#50818b'],
  ['soccer', '#64934c'],
  ['yard', '#9c9c90'],
  ['course', '#668542'],
  ['driving_range', '#759748'],
  ['fairway', '#83a950'],
  ['tee', '#98b962'],
  ['green', '#afce71'],
  ['bunker', '#e2d5ad'],
  ['cartpath', '#b3aa92', 2.6],
  ['path', '#bbae91', 2.3],
  ['creek', '#387783', 2.6],
  ['promenade', '#b9ad92', 4.3],
  ['trail', '#c4b69a', 2.1],
  ['retail', '#acaca4'],
  ['parking', '#66696b'],
  ['drive', '#515458', 6],
  ['aisle', '#55585b', 5.5],
]
function layer(data: Landscapes) {
  return style.flatMap(([key, color, width]) =>
    data.features[key].map((ring) => ({
      path: trace(ring),
      key,
      color,
      width,
      ...bounds(ring),
    })),
  )
}
// One set of projected rings for streaming tiles, the citywide relief and landing tests.
export class LandscapesMap {
  private stands = new Map<string, { points: TreeLocation[]; group: T.Group }>()
  readonly va: Set<string>
  readonly shapes
  readonly lakes
  readonly launchHeight: number
  readonly bridges
  private ctx = document.createElement('canvas').getContext('2d')!
  private water = new T.Group()
  private clock = { value: 0 }
  constructor(
    private data: Landscapes,
    scene: T.Scene,
    t: Elevation,
    finish: Finish,
    private summit: Summit,
    readonly islands: Islands,
    readonly spaces: OpenSpaces,
    mallGround: Point[][],
  ) {
    this.va = new Set(data.west.campus)
    this.shapes = layer(data)
    const material = new T.ShaderMaterial({
      uniforms: { seconds: this.clock },
      vertexShader: `varying vec3 place;
   void main(){place=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 place;
   uniform float seconds;
   float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float noise(vec2 p){
     vec2 a=floor(p),f=fract(p);
     f=f*f*(3.-2.*f);
     return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);
   }
   void main(){
     vec2 p=place.xz;
     vec3 d=cameraPosition-place;
     float r=length(d);
     float edge=1.-clamp(d.y/r,0.,1.);
     float swell=1.4*noise(.007*p)+.4*noise(.035*p)-.9;
     float wave=sin(p.x*1.37+p.y*4.31+seconds+swell)+sin(2.3*p.x-6.3*p.y-seconds*1.12);
     float ripple=sin(17.*p.y+wave*2.+seconds)*cos(3.7*p.x-wave+seconds);
     float shine=pow(max(0.,ripple),5.)*.23;
     vec3 c=mix(vec3(.019,.145,.178),vec3(.24,.45,.51),pow(edge,3.));
     c+=.026*swell+(.012*wave+.018*ripple+shine)*(1.-smoothstep(35.,360.,r));
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`,
    })
    this.water.name = 'San Francisco lakes and ponds'
    this.lakes = data.basins.map(basinShape)
    for (const lake of this.lakes) {
      gradeBasin(t, lake, this.ctx)
      this.water.add(waterMesh(lake, material))
    }
    this.launchHeight = this.lakes.find((l) => l.name === 'Blue Heron Lake')!.level + 0.18
    this.bridges = crossings(data.bridges, this.lakes, t, finish, scene, this.ctx)
    scene.add(this.water)
    boatGrade(t)
    boathouse(scene, t, finish)
    sutro(scene, t, finish)
    mall(scene, t, finish, mallGround)
    parking(
      data.features,
      this.shapes.filter((f) => f.key === 'parking').map((f) => f.path),
      scene,
      t,
      finish,
    )
    // Cluster the low-cost, distant canopy by sector for frustum culling.
    const stands = new Map<string, Batch>(),
      rng = random(931)
    // Append the measured canopy last to keep the seeded trees elsewhere unchanged.
    for (const tree of [...data.planting, ...islands.data.trees, ...(parkPresidioTrees as TreeLocation[])]) {
      const [x, z, height] = tree
      const h = height ?? (z < 2200 ? 8 : 6) + 10 * rng(),
        d = h * (height ? 0.57 + 0.18 * rng() : 0.64 + 0.41 * rng())
      if (insideGoldman(x, z)) {
        // Keep the two crown variations in sequence for the rest of the city.
        for (let i = 0; i < 6; i++) rng()
        continue
      }
      const size = z < 2200 ? 250 : 500
      const k = (size === 250 ? '' : 'wide-') + Math.floor(x / size) + '_' + Math.floor(z / size)
      if (size === 250) {
        if (!this.stands.has(k)) this.stands.set(k, { points: [], group: new T.Group() })
        this.stands.get(k)!.points.push(tree)
      }
      let b = stands.get(k)
      if (!b) {
        b = new Batch(t, finish)
        stands.set(k, b)
      }
      const y = t.at(x, z)
      b.solid('trunk', 0x574c3a, x, y + h * 0.35, z, 0.62, h * 0.8, 0.62)
      for (const side of [-1, 1]) {
        b.solid(
          'crown',
          side < 0 ? 0x314c30 : 0x496138,
          x + side * d * 0.17,
          y + h * (0.72 + rng() * 0.12),
          z + side * d * 0.12,
          d * 0.8,
          h * (0.32 + rng() * 0.17),
          d * 0.69,
          rng() * 3,
        )
      }
    }
    for (const [k, trees] of hillStands) {
      // A measured stand can share a tile with earlier park plantings.
      // Keep both the distant geometry and the nearby tree locations.
      const b = stands.get(k) ?? new Batch(t, finish)
      sutroTrees(b, trees)
      if (!this.stands.has(k)) this.stands.set(k, { points: [], group: new T.Group() })
      stands.set(k, b)
    }
    for (const [k, b] of stands) {
      const group = this.stands.get(k)?.group
      if (group) scene.add(group)
      b.build(group ?? scene, false)
    }
  }
  tick(wide: boolean, loaded: Map<string, { near: boolean }>) {
    for (const [k, stand] of this.stands) stand.group.visible = wide || !loaded.get(k)?.near
    this.clock.value = performance.now() * 0.001
  }
  bridgeHeight(x: number, z: number) {
    if (onLanding(x, z)) return this.launchHeight
    for (const bridge of this.bridges) {
      const y = bridge.height(x, z)
      if (y !== undefined) return y
    }
  }
  onHillside(x: number, z: number) {
    return (
      this.ctx.isPointInPath(sutroFloor, x, z, 'evenodd') ||
      this.ctx.isPointInPath(bernalFloor, x, z, 'evenodd') ||
      this.ctx.isPointInPath(mclarenFloor, x, z, 'evenodd')
    )
  }
  submerged(x: number, z: number) {
    return (
      this.lakes.some(
        (b) =>
          x >= b.west &&
          x <= b.east &&
          z >= b.north &&
          z <= b.south &&
          this.ctx.isPointInPath(b.path, x, z, 'evenodd'),
      ) &&
      !onDock(x, z) &&
      this.bridgeHeight(x, z) === undefined
    )
  }
  waterMap(g: CanvasRenderingContext2D, x: number, z: number, w: number, d: number, inset = false) {
    g.save()
    for (const lake of this.lakes) {
      if (lake.east < x || lake.west > x + w || lake.south < z || lake.north > z + d) continue
      if (!inset) {
        g.strokeStyle = '#687844'
        g.lineWidth = lake.name === 'Lake Merced' ? 12 : 2.5
        g.stroke(lake.path)
      }
      g.fillStyle = inset ? '#245c79' : '#386e78'
      g.fill(lake.path, 'evenodd')
    }
    for (const { edge, width } of this.bridges) {
      if (edge.x < x - 30 || edge.x > x + w + 30 || edge.z < z - 30 || edge.z > z + d + 30) continue
      g.beginPath()
      g.moveTo(edge.x, edge.z)
      g.lineTo(edge.x + edge.dx * edge.len, edge.z + edge.dz * edge.len)
      g.strokeStyle = '#b9a98d'
      g.lineWidth = width
      g.stroke()
    }
    g.restore()
  }
  paint(g: CanvasRenderingContext2D, x: number, z: number, w = 250, d = 250) {
    if (x + w > 3100) return this.islands.paint(g, x, z, w, d)
    paintBernal(g, x, z, w, d)
    paintMcLaren(g, x, z, w, d)
    if (x > -1500 || z + d < -975 || x + w < -10000 || z > 8750) return
    summitGround(g, this.summit, x, z, w, d)
    if (x > -4200) {
      this.waterMap(g, x, z, w, d)
      return
    }
    g.save()
    for (const f of this.shapes) {
      if (f.east < x || f.west > x + w || f.south < z || f.north > z + d) continue
      if (f.width) {
        g.lineWidth = f.width
        g.strokeStyle = f.color
        g.stroke(f.path)
      } else {
        g.fillStyle = f.color
        g.fill(f.path)
        if (f.key === 'soccer' || f.key === 'court') {
          g.strokeStyle = '#ece9d6'
          g.lineWidth = f.key === 'court' ? 0.16 : 0.33
          g.stroke(f.path)
        }
        if (f.key === 'fairway' || f.key === 'soccer') {
          g.save()
          g.clip(f.path)
          g.fillStyle = '#c1dc7033'
          for (let a = Math.floor(f.west / 16) * 16; a < f.east; a += 16)
            g.fillRect(a, f.north, 8, f.south - f.north)
          g.restore()
        }
      }
    }
    paintSutro(g, x, z, w, d)
    this.waterMap(g, x, z, w, d)
    paintGoldman(g, x, z, w, d)
    paintKezar(g, x, z, w, d)
    paintCourt(g, x, z, w, d)
    if (x <= -8970 && x + w >= -9100 && z <= 6100 && z + d >= 5980) {
      g.translate(-9031.6, 6000.3)
      g.rotate(0.8555)
      g.fillStyle = '#afa79a'
      g.fillRect(-5, -7, 58, 39)
      g.fillRect(0, 32, 52, 5)
      g.fillStyle = '#6e7170'
      g.fillRect(-9, -20, 70, 18)
      g.fillStyle = '#ede5c8'
      for (let i = 0; i < 20; i++) g.fillRect(i * 2.92, -9, 0.13, 5)
    }
    g.restore()
  }
  overview(pixels: Uint8Array, width: number, t: Elevation) {
    // Downsample the very same vector paths into the aerial land-use map.
    for (const [x, z, w, h] of [
      [3100, -4200, 1850, 3250],
      [-10000, 5350, 3450, 3400],
      [-1625, 5040, 785, 440],
      [-5650, 2350, 2050, 2000],
      [-5650, -600, 415, 350],
      [-8250, 4750, 550, 550],
      [-9450, 4825, 750, 500],
      [-3550, 7050, 2450, 1700],
      [-9300, 850, 5100, 1375],
      [-9750, -975, 2400, 1500],
    ]) {
      const c = document.createElement('canvas'),
        s = t.info[4]
      c.width = w / s
      c.height = h / s
      const g = c.getContext('2d')!
      g.scale(1 / s, 1 / s)
      g.translate(-x + s * 0.5, -z + s * 0.5)
      this.paint(g, x, z, w, h)
      const a = g.getImageData(0, 0, c.width, c.height).data
      for (let j = 0; j < c.height; j++)
        for (let i = 0; i < c.width; i++) {
          const k = 4 * (i + j * c.width),
            n = 4 * ((x - t.west) / s + i + ((z - t.north) / s + j) * width)
          if (a[k + 3] < 70 || (pixels[n] === 0x54 && pixels[n + 1] === 0x56)) continue
          for (let v = 0; v < 3; v++) pixels[n + v] = a[k + v]
        }
    }
  }
  details(b: Batch, x: number, z: number, trunk: Trunk) {
    const key = x / 250 + '_' + z / 250
    bernalGrass(b, x, z)
    const forest = hillStands.get(key)
    if (forest) sutroTrees(b, forest, trunk)
    const canopy = this.stands.get(key)
    if (canopy?.points.length) urbanTrees(b, canopy.points, 2.28)
    for (const lake of this.lakes) shore(b, lake, x, z)
    for (const [u, v] of [...this.data.flags, ...this.data.west.flags]) {
      if (u < x || u >= x + 250 || v < z || v >= z + 250) continue
      const h = b.at(u, v)
      b.post(0xf5f4e6, u, h, v, 2.32, 0.05)
      b.box(0xce2821, u + 0.34, h + 2.08, v, 0.68, 0.46, 0.038)
    }
  }
}
