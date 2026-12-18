import { cleanPage, eraseCars } from './vehicleMasks'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Batch, Elevation, Wall, roof, type Building, type Point } from './geometry'
import { projectPhoto, type CameraPose } from './projection'
import type { Facades } from './facades'
import type { Atlas } from './traffic/service'
import {
  photoVersion,
  type Held,
  loadWalls,
  wallUrl,
  matches,
  groundFront,
  type Attribution,
  type Face,
  type Pack,
} from './wallPhotos'

type Preview = Building & { faces: Record<number, string> }
type Pin = Preview | { id: string; p: Point[]; blockKey: string }
type Photo = CameraPose & {
  id: string
  date: string
  by: string
  source: string
  profile?: string
  image?: string
}
type Catalog = { buildings: Preview[]; photos: Record<string, Photo> }
const requested = new URLSearchParams(location.search).get('tile')
const tile = requested && /^-?\d+_-?\d+$/.test(requested) ? requested : null
const folder = tile ? 'facades/tiles/' + tile + '/' : 'facades/'
type Baked = Catalog & { walls: Facades }
let baked: Baked
type Survey = {
  grid: number
  tiles: number[][]
  footprints: number
  mapillaryBuildings: number
  mapillaryWalls: number
  panoramaxBuildings: number
}
const el = (id: string) => document.getElementById(id)!
const canvas = el('coverage') as HTMLCanvasElement,
  model = el('model') as HTMLCanvasElement
const ctx = canvas.getContext('2d')!
const fmt = (n: number) => n.toLocaleString('en-US')
const renderer = new T.WebGLRenderer({ canvas: model, alpha: true, antialias: true })
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(42, 1, 0.08, 1500)
const controls = new OrbitControls(camera, model)
controls.maxPolarAngle = Math.PI * 0.51
controls.minDistance = 1
controls.maxDistance = 650
const draw = () => renderer.render(scene, camera)
controls.addEventListener('change', draw)
const light = new T.DirectionalLight(0xfff2d5, 1.9)
light.position.set(2, 4, 3)
scene.add(new T.HemisphereLight(0xfbfdff, 0xb4c0cb, 1.8), light)
const grid = new T.GridHelper(400, 80, 0x4b616f, 0x4b616f)
scene.add(grid)
let group = new T.Group()
const loader = new T.TextureLoader()

function surface(w: Wall, height: number, photo: Photo) {
  const face = w.b.surface(photo.id)
  const cols = Math.ceil(w.len / 0.8),
    rows = Math.ceil(height / 0.8)
  const start = face.xyz.length / 3
  const centre = projectPhoto(photo, w.x + w.len * w.dx * 0.5, 0, w.z + w.len * w.dz * 0.5)[0]
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const xyz = w.pt((w.len * j) / cols, (height * i) / rows)
      const [u, v] = projectPhoto(photo, ...xyz)
      face.xyz.push(...xyz)
      face.uv.push(u + Math.round(centre - u), v)
      face.rgb.push(1, 1, 1)
      if (i < rows && j < cols) {
        const k = start + i * (cols + 1) + j
        face.index.push(k, k + 1, k + cols + 2, k, k + cols + 2, k + cols + 1)
      }
    }
}

const reasons: Record<string, string> = {
  fragment: 'Partial frontage',
  traffic: 'Vehicle or pedestrian',
  sky: 'Sky on wall',
  tilt: 'Tilted windows',
  street: 'Road or pavement',
  structure: 'Too little visible building',
  obstruction: 'Obstructed view',
  geometry: 'Geometry mismatch',
  resolution: 'Low resolution',
  manual: 'Manual exclusion',
}
function preview(
  building: Preview,
  photos: Catalog['photos'],
  finished: Record<string, Face> = {},
  held?: Held,
) {
  scene.remove(group)
  const disposed = new Set<T.Material>()
  group.traverse((mesh) => {
    if (mesh instanceof T.Mesh) {
      mesh.geometry.dispose()
      if (!disposed.has(mesh.material)) {
        mesh.material.map?.dispose()
        mesh.material.dispose()
        disposed.add(mesh.material)
      }
    }
  })
  group = new T.Group()
  const target = group
  const wall = new T.MeshLambertMaterial({ color: 0x8496a3, side: T.DoubleSide })
  const b = new Batch(new Elevation([0, 0, 2, 2, 1], new Float32Array(4)), { wall })
  const h = building.top - building.base,
    p = building.p
  if (held) {
    b.materials.flagged = new T.MeshLambertMaterial({ color: 0xe48b64, side: T.DoubleSide })
  }
  const panels = new Map<number, Face>()
  const resources = new Map<string, string>()
  p.forEach((a, i) => {
    const key = building.id + '-' + i,
      face = finished[key]
    if (!face || !matches(face, a, p[(i + 1) % p.length])) return
    panels.set(i, face)
    resources.set(key, wallUrl(key, face))
    if (face.ground) resources.set(key + '-ground', wallUrl(key + '-ground', face))
  })
  // A single panorama can supply several different WebPs. Credit it once,
  // keeping the material for each wall independent of its source ID.
  const sources = new Map<string, Photo | Attribution>()
  for (const face of panels.values()) {
    sources.set(face.photo, face)
    for (const donor of face.recovery?.donors ?? []) sources.set(donor.photo, donor)
  }
  const matching = (index: number) => {
    const face = baked.walls[building.id + '-' + index]
    return face && face.photo === building.faces[index] && !photos[face.photo]?.image ? face : undefined
  }
  for (const [edge, id] of Object.entries(panels.size ? {} : building.faces)) {
    const match = matching(Number(edge))
    sources.set(id, match ? baked.photos[id] : photos[id])
    if (match) resources.set('atlas-' + match.page, folder + 'walls-' + match.page + '.jpg')
    else if (photos[id]?.image) resources.set(id, photos[id].image!)
    else if (!photos[id]?.profile) resources.set(id, 'https://pano.locus.sbs/api/pictures/' + id + '/sd.jpg')
  }
  const credit = el('credit')
  credit.replaceChildren()
  let loaded = 0,
    failed = 0
  el('message').textContent = resources.size ? 'Loading photos…' : 'No matching wall for this footprint.'
  if (held) {
    el('message').textContent = 'Photo withheld from the game'
    credit.textContent = [...new Set(held.reasons)].map((code) => reasons[code] ?? code).join(' · ')
  }
  const license = credit.nextElementSibling as HTMLElement
  license.hidden = !sources.size
  const credits = [...sources.values()]
  credits.forEach((photo, index) => {
    const link = document.createElement('a')
    link.href = photo.source
    link.textContent = (photo.profile ? 'Mapillary' : 'Panoramax') + ' ' + (index + 1)
    link.target = '_blank'
    link.rel = 'noopener'
    credit.append(index ? ' · ' : '', link)
    if (!index || photo.profile || photo.by !== credits[0].by || photo.date !== credits[0].date) {
      const creator = document.createElement('a')
      creator.href = photo.profile || photo.source
      creator.textContent = photo.by
      credit.append(' by ', creator, ' · ', photo.date)
    }
  })
  resources.forEach((url, id) => {
    const mat = new T.MeshBasicMaterial({
      color: 0x879dad,
      side: T.DoubleSide,
      alphaTest: finished[id]?.recovery ? 0.5 : 0,
    })
    b.materials[id] = mat
    void loader
      .loadAsync(url)
      .then((map) => {
        if (group !== target) {
          map.dispose()
          return
        }
        if (!tile && id.startsWith('atlas-')) cleanPage(map, baked.walls, Number(id.slice(6)))
        else eraseCars(map, finished[id]?.mask)
        map.colorSpace = T.SRGBColorSpace
        if (!panels.size && !id.startsWith('atlas-')) map.wrapS = T.RepeatWrapping
        map.anisotropy = 4
        mat.color.set(0xffffff)
        mat.map = map
        mat.needsUpdate = true
        draw()
      })
      .catch(() => {
        failed++
      })
      .finally(() => {
        if (group === target && group.visible && ++loaded === resources.size)
          el('message').textContent = failed ? 'Some photos are unavailable.' : ''
      })
  })
  let longest = 0
  p.forEach((pt, i) => {
    const w = new Wall(b, ...pt, ...p[(i + 1) % p.length])
    if (w.len < 0.01) return
    const source = !panels.size && photos[building.faces[i]]
    const match = !panels.size && matching(i)
    const panel = panels.get(i)
    if (held?.edges.includes(i)) {
      w.face('flagged', 0xffffff, 0, 0, w.len, h)
    } else if (panel) {
      // The bake includes a small strip below the sidewalk for terrain overlap.
      const span = panel.roof - panel.bottom
      const trim = Math.max(0, h - span * (1 - (panel.cut ?? 0)))
      if (panel.recovery || panel.cut) w.face('wall', 0xffffff, 0, 0, w.len, h)
      w.face(
        building.id + '-' + i,
        0xffffff,
        0,
        panel.cut ? trim : 0,
        w.len,
        panel.cut ? h - trim : h,
        panel.recovery?.method || panel.cut ? 0.02 : 0,
        [0, Math.max(panel.cut ?? 0, 1 - h / span), 1, 1],
      )
      if (panel.ground) groundFront(w, p, building.id + '-' + i + '-ground', panel, h - span, 'wall')
    } else if (match) {
      const [left, bottom, right, top] = match.uv
      const at = (y: number) =>
        bottom + (top - bottom) * Math.min(1, Math.max(0, (y - match.base) / (match.top - match.base)))
      // Trim below-street pixels when inspecting a facade without the terrain mesh.
      const ymin = tile ? building.base : Math.max(building.base, (match.pose?.y ?? building.base) - 2.35)
      w.face('atlas-' + match.page, 0xffffff, 0, 0, w.len, h, 0, [left, at(ymin), right, at(match.top)])
    } else if (source) surface(w, h, { ...source, y: 2.35 })
    else {
      w.face('wall', 0xffffff, 0, 0, w.len, h)
      return
    }
    if (w.len > longest) {
      longest = w.len
      // Frame the complete frontage including parallel recessed bays.
      const extent = [0, w.len]
      if (held) for (const [x, z] of p) extent.push((x - w.x) * w.dx + (z - w.z) * w.dz)
      for (const part of panels.values()) {
        const dx = part.b[0] - part.a[0],
          dz = part.b[1] - part.a[1]
        if (dx * w.dx + dz * w.dz < 0.98 * Math.hypot(dx, dz)) continue
        for (const [x, z] of [part.a, part.b]) extent.push((x - w.x) * w.dx + (z - w.z) * w.dz)
      }
      const min = Math.min(...extent),
        max = Math.max(...extent)
      const [x, , z] = w.pt((min + max) / 2, 0)
      const length = Math.max(h, (max - min) / camera.aspect) * 1.96
      const angle = panels.size > 1 ? 0.015 : 0.31
      camera.position.set(
        x - length * (0.96 * w.dz + angle * w.dx),
        h * 0.48 + length * (panels.size > 1 ? 0.085 : 0.26),
        z + length * (0.96 * w.dx - angle * w.dz),
      )
      controls.target.set(x, h * 0.48, z)
      grid.position.set(x, -0.02, z)
    }
  })
  roof(b, p, h, 0xffffff, 'wall')
  b.build(group, false)
  scene.add(group)
  controls.update()
  draw()
}

const cos = Math.cos(0.164123),
  sin = Math.sin(0.164123)
function north([x, z]: Point): Point {
  return [x * cos + z * sin, z * cos - x * sin]
}
function polygon(path: Path2D, points: Point[]) {
  points.forEach((pt, i) => {
    if (!i) path.moveTo(...north(pt))
    else path.lineTo(...north(pt))
  })
}
const centroid = (p: Point[]): Point => [
  p.reduce((a, v) => a + v[0], 0) / p.length,
  p.reduce((a, v) => a + v[1], 0) / p.length,
]

async function local<T>(name: string): Promise<T> {
  const result = await fetch('./api/facades/' + name, { headers: { 'X-Photo-Map': '1' } })
  if (!result.ok || !result.headers.get('content-type')?.includes('application/json'))
    throw Error('Preview unavailable')
  return result.json()
}

async function start() {
  const walls = tile ? undefined : loadWalls().catch(() => undefined)
  const [data, survey, atlas]: [Catalog, Survey, Atlas] = (await Promise.all(
    ['facades/preview', 'facades/survey', 'transit/map'].map(async (name) =>
      (await fetch('./' + name + '.json')).json(),
    ),
  )) as [Catalog, Survey, Atlas]
  const response = await fetch(folder + 'manifest.json')
  if (!response.ok) throw Error('Missing facade manifest')
  baked = await response.json()
  const online =
    !tile && (await local<{ available: boolean }>('status').catch(() => ({ available: false }))).available
  if (!tile) {
    // The reviewed game surface takes priority for its exact footprint.
    const reviewed = new Set(baked.buildings.map((b) => b.id))
    data.buildings = [...baked.buildings, ...data.buildings.filter((b) => !reviewed.has(b.id))]
    // Other buildings can reuse a panorama. Keep their full projection data.
    data.photos = { ...baked.photos, ...data.photos }
    if (online)
      el('context').textContent =
        'Choose a blue square for Mapillary or an orange dot for an indexed building. Brighter squares have a higher share of matches.'
  }
  if (tile) {
    data.buildings = baked.buildings
    data.photos = baked.photos
    el('context').textContent =
      'Offline tile ' +
      tile +
      '. The orange dots show buildings included in this tile. Blue squares show citywide Mapillary candidate density.'
  }
  el('mly').textContent = fmt(survey.mapillaryBuildings) + ' Mapillary candidates'
  const homeCaption = el('context').textContent
  const initial = await walls
  let catalog: Pack = initial?.catalog ?? {},
    revision = initial?.revision
  let held = initial?.held ?? new Map<string, Held>()
  let audited = initial?.audited ?? false
  let showingHeld = false
  const home: Pin[] = []
  const withheld: Pin[] = []
  function showSummary(review = initial) {
    el('review-stats').textContent = review?.audited
      ? 'Automatic review checked ' +
        fmt(review.checked) +
        ' wall textures and withheld ' +
        fmt(review.withheld) +
        '. Vehicle and pedestrian masks applied to ' +
        fmt(review.masked) +
        '. Orange panels mark withheld photos.'
      : ''
  }
  showSummary()
  const indexById = new Map<string, string>()

  const districtIds = new Set(baked.buildings.map((b) => b.id))
  function indexWalls() {
    indexById.clear()
    home.length = withheld.length = 0
    home.push(...(audited ? baked.buildings : data.buildings))
    const existing = new Set(home.map((b) => b.id))
    for (const [blockKey, faces] of Object.entries(catalog)) {
      for (const [key, face] of Object.entries(faces)) {
        const id = key.split('-')[0]
        if (indexById.has(id) || districtIds.has(id)) continue
        indexById.set(id, blockKey)
        // Citywide pins only need a position. Fetch the full polygon on selection.
        if (!existing.has(id)) home.push({ id, blockKey, p: [face.a, face.b] })
      }
    }
    for (const [id, info] of held) {
      if (!indexById.has(id) && !districtIds.has(id)) withheld.push({ id, p: info.p, blockKey: info.blockKey })
    }
    el('audit').hidden = !audited || !withheld.length
    if (!withheld.length) showingHeld = false
  }
  indexWalls()
  const homeLegend = () =>
    showingHeld
      ? fmt(withheld.length) + ' buildings withheld'
      : fmt(home.length) + (tile ? ' baked previews' : audited ? ' reviewed buildings' : ' indexed previews')
  const setMode = () => {
    el('audit').textContent = showingHeld ? 'Show approved' : 'Show withheld'
    el('context').textContent = showingHeld
      ? 'Choose a dot to see which wall failed review and why. Its photo stays out of the game.'
      : homeCaption
    el('pan').textContent = homeLegend()
  }
  el('pan').textContent = homeLegend()
  el('stats').textContent =
    'The citywide scan found possible lines of sight to ' +
    fmt(survey.mapillaryWalls) +
    ' walls across ' +
    fmt(survey.footprints) +
    ' tested footprints. A candidate can be missing, outdated or obscured.'
  const land = new Path2D(),
    roads = new Path2D()
  atlas.land.forEach((p) => {
    polygon(land, p)
    land.closePath()
  })
  atlas.streets.forEach((p) => polygon(roads, p))
  let buildings = home,
    block = '',
    sequence = 0
  let points = buildings.map((b) => north(centroid(b.p)))
  const focus: Point = [-2300, 3300]
  let zoom = tile ? 10 : 1,
    scale = 1,
    width = 0,
    height = 0,
    current = 0
  const pos = ([x, z]: Point): Point => [
    (x - focus[0]) * scale + width / 2,
    (z - focus[1]) * scale + height / 2,
  ]
  function paint() {
    const ratio = canvas.width / width
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width, height)
    scale = Math.min(width / 15700, height / 14900) * zoom
    ctx.save()
    ctx.translate(...pos([0, 0]))
    ctx.scale(scale, scale)
    ctx.fillStyle = '#223d4c'
    ctx.fill(land)
    ctx.save()
    ctx.clip(land)
    ctx.rotate(-0.164123)
    ctx.fillStyle = '#51a5db'
    const d = survey.grid
    for (const [x, z, total, count] of survey.tiles) {
      if (!count) continue
      ctx.globalAlpha = 0.14 + (0.84 * count) / total
      ctx.fillRect(x * d, z * d, d - 1, d - 1)
    }
    ctx.restore()
    ctx.strokeStyle = '#add2e447'
    ctx.lineWidth = Math.max(0.48 / scale, 2.6)
    ctx.stroke(roads)
    ctx.restore()
    if (block) {
      ctx.save()
      ctx.translate(...pos([0, 0]))
      ctx.scale(scale, scale)
      ctx.fillStyle = '#192f41b8'
      ctx.strokeStyle = '#d6eef992'
      ctx.lineWidth = 1 / scale
      for (const building of buildings) {
        const outline = new Path2D()
        polygon(outline, building.p)
        outline.closePath()
        ctx.fill(outline)
        ctx.stroke(outline)
      }
      ctx.restore()
    }
    ctx.fillStyle = '#ffa375'
    const radius = Math.min(4, 1.45 * zoom ** 0.45)
    ctx.beginPath()
    for (const p of points) {
      const [x, y] = pos(p)
      if (x < -radius || y < -radius || x > width + radius || y > height + radius) continue
      if (zoom <= 1.5) {
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
        continue
      }
      ctx.moveTo(x + radius, y)
      ctx.arc(x, y, radius, 0, Math.PI * 2)
    }
    ctx.fill()
    ctx.font = '600 11px system-ui'
    ctx.textAlign = 'center'
    ctx.lineWidth = 3
    ctx.strokeStyle = '#142633ce'
    ctx.fillStyle = '#fff'
    for (const [name, x, z] of atlas.labels) {
      if (
        zoom < 2.1 &&
        ![
          'Outer Richmond',
          'Sunset/Parkside',
          'Mission',
          'Excelsior',
          'Marina',
          'Twin Peaks',
          'Nob Hill',
          'Bayview Hunters Point',
        ].includes(name)
      )
        continue
      const coord = pos(north([x, z]))
      ctx.strokeText(name, ...coord)
      ctx.fillText(name, ...coord)
    }
    ctx.beginPath()
    ctx.arc(...pos(points[current]), 7, 0, Math.PI * 2)
    ctx.strokeStyle = '#fff'
    ctx.fillStyle = '#df572c'
    ctx.fill()
    ctx.stroke()
  }
  function select(i: number) {
    current = (i + points.length) % points.length
    const item = buildings[current]
    const faces = catalog[indexById.get(item.id) ?? '']
    const shot =
      faces &&
      ('blockKey' in item
        ? Object.keys(faces).find((k) => k.startsWith(item.id + '-'))
        : item.p
            .map((_, i) => item.id + '-' + i)
            .find((key, i) => faces[key] && matches(faces[key], item.p[i], item.p[(i + 1) % item.p.length])))
    const [streetX, streetZ] = centroid(item.p)
    const link = el('walk-here') as HTMLAnchorElement
    link.href = shot
      ? './#wall-' + shot
      : item.id === '0009401'
        ? './#mapillary'
        : './#walk-' + Math.round(streetX) + '_' + Math.round(streetZ)
    const request = ++sequence
    const dist = ([, x, z]: [string, number, number]) =>
      Math.hypot(...north([x, z]).map((v, k) => v - points[current][k]))
    const district = atlas.labels.slice().sort((a, b) => dist(a) - dist(b))[0][0]
    const rejected = !shot && !districtIds.has(item.id) ? held.get(item.id) : undefined
    const kind = rejected
      ? 'Photo withheld'
      : shot
        ? faces[shot].reviewed
          ? 'Reviewed facade'
          : faces[shot].recovery
            ? 'Recovered facade'
            : audited
              ? 'AI-checked wall'
              : 'Screened facade'
        : block
          ? 'Unreviewed candidate'
          : districtIds.has(item.id)
            ? 'Reviewed facade'
            : '3D preview'
    el('district').textContent = district + ' · ' + kind
    el('building').textContent = 'Building ' + item.id
    const url = new URL(location.href)
    if (block) url.searchParams.set('block', block)
    else url.searchParams.delete('block')
    url.hash = item.id
    history.replaceState(null, '', url)
    if (zoom > 1) Object.assign(focus, points[current])
    if ('blockKey' in item) {
      group.visible = false
      draw()
      el('credit').replaceChildren()
      el('message').textContent = 'Loading building…'
      fetch('./world/' + item.blockKey + '.json')
        .then((r) => r.json())
        .then(({ b }: { b: Building[] }) => {
          if (request !== sequence) return
          const building = b.find((v) => v.id === item.id)
          if (!building) throw Error('Missing building')
          preview({ ...building, faces: {} }, {}, faces, rejected)
        })
        .catch(() => {
          if (request === sequence) el('message').textContent = 'Building unavailable.'
        })
    } else if (rejected) preview({ ...item, faces: {} }, {}, {}, rejected)
    else if (!block || shot) preview(item, data.photos, faces)
    else {
      group.visible = false
      draw()
      el('credit').replaceChildren()
      el('message').textContent = 'Loading Mapillary photo…'
      local<{ edge: number; photo: Photo }>(block + '/' + item.id)
        .then(({ edge, photo }) => {
          if (request !== sequence) return
          preview({ ...item, faces: { [edge]: photo.id } }, { [photo.id]: photo })
        })
        .catch(() => {
          if (request === sequence) el('message').textContent = 'No usable view here. Choose another building.'
        })
    }
    paint()
  }
  function homeView() {
    showingHeld = false
    block = ''
    setMode()
    buildings = home
    points = home.map((b) => north(centroid(b.p)))
    el('context').textContent = homeCaption
    el('pan').textContent = homeLegend()
    el('reset').textContent = 'Fit'
    zoom = 1
    Object.assign(focus, [-2300, 3300])
    select(
      Math.max(
        0,
        buildings.findIndex((b) => b.id === '0009401'),
      ),
    )
  }
  async function enterBlock(name: string, x: number, z: number, preferred?: string) {
    const request = ++sequence
    el('message').textContent = 'Loading building footprints…'
    try {
      const rows = await local<Preview[]>(name)
      if (request !== sequence) return
      if (!rows.length) throw Error('No buildings')
      block = name
      buildings = rows
      points = rows.map((b) => north(centroid(b.p)))
      let best = Infinity,
        chosen = 0
      for (let i = 0; i < rows.length; i++) {
        const [u, v] = points[i]
        const distance = Math.hypot(x - u, z - v)
        if (distance < best) {
          chosen = i
          best = distance
        }
        if (rows[i].id === preferred) {
          chosen = i
          break
        }
      }
      zoom = 32
      el('context').textContent =
        'Select an orange dot to project the best available Mapillary view of a wall. Use Citywide to return to the full map.'
      el('pan').textContent = rows.length + ' buildings in this tile'
      el('reset').textContent = 'Citywide'
      select(chosen)
    } catch {
      if (request === sequence) el('message').textContent = 'This tile is unavailable. Try another blue square.'
    }
  }
  const size = () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const ratio = Math.min(2, devicePixelRatio)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    renderer.setPixelRatio(ratio)
    renderer.setSize(model.clientWidth, model.clientHeight, false)
    camera.aspect = model.clientWidth / model.clientHeight
    camera.updateProjectionMatrix()
    paint()
    draw()
  }
  size()
  new ResizeObserver(size).observe(canvas.parentElement!)
  el('audit').onclick = () => {
    showingHeld = !showingHeld
    block = ''
    buildings = showingHeld ? withheld : home
    points = buildings.map((b) => north(centroid(b.p)))
    el('reset').textContent = 'Fit'
    setMode()
    let best = Infinity,
      near = 0
    points.forEach(([x, z], i) => {
      const dist = Math.hypot(focus[0] - x, focus[1] - z)
      if (dist < best) {
        best = dist
        near = i
      }
    })
    select(near)
  }
  el('prev').onclick = () => select(current - 1)
  el('next').onclick = () => select(current + 1)
  window.addEventListener('keydown', (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      select(current + (event.key === 'ArrowLeft' ? -1 : 1))
    } else if (event.key === 'Escape' && (block || showingHeld)) homeView()
  })
  el('plus').onclick = () => {
    zoom = Math.min(100, zoom * 2)
    Object.assign(focus, points[current])
    paint()
  }
  el('minus').onclick = () => {
    zoom = Math.max(1, zoom / 2)
    paint()
  }
  el('reset').onclick = () => {
    if (block) return homeView()
    zoom = 1
    Object.assign(focus, [-2300, 3300])
    paint()
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    const next = Math.min(100, Math.max(1, zoom * Math.exp(-e.deltaY * 0.002)))
    focus[0] += ((e.offsetX - width / 2) * (1 - zoom / next)) / scale
    focus[1] += ((e.offsetY - height / 2) * (1 - zoom / next)) / scale
    zoom = next
    paint()
  }
  let pan: Point | undefined,
    drag = 0
  canvas.onpointerdown = (e) => {
    pan = [e.offsetX, e.offsetY]
    drag = 0
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    const x = (e.offsetX - width / 2) / scale + focus[0],
      z = (e.offsetY - height / 2) / scale + focus[1]
    const u = Math.floor((x * cos - z * sin) / survey.grid),
      v = Math.floor((x * sin + z * cos) / survey.grid)
    const counts = survey.tiles.find(([i, j]) => i === u && j === v)
    el('cell').textContent = counts
      ? 'Tile ' +
        u +
        '_' +
        v +
        ' · ' +
        counts[2] +
        ' footprints · ' +
        counts[3] +
        ' Mapillary · ' +
        counts[5] +
        ' Panoramax'
      : ''
    if (!pan) return
    const dx = pan[0] - e.offsetX,
      dz = pan[1] - e.offsetY
    drag += Math.hypot(dx, dz)
    focus[0] += dx / scale
    focus[1] += dz / scale
    pan = [e.offsetX, e.offsetY]
    paint()
  }
  canvas.onpointerleave = () => {
    el('cell').textContent = ''
  }
  canvas.onpointercancel = () => {
    pan = undefined
  }
  canvas.onpointerup = (e) => {
    pan = undefined
    if (drag > 5) return
    let best = Infinity,
      index = 0
    points.forEach((p, i) => {
      const [x, z] = pos(p),
        d = Math.hypot(x - e.offsetX, z - e.offsetY)
      if (d < best) {
        best = d
        index = i
      }
    })
    if (online && best > 7) {
      const x = (e.offsetX - width / 2) / scale + focus[0],
        z = (e.offsetY - height / 2) / scale + focus[1]
      const u = Math.floor((x * cos - z * sin) / survey.grid),
        v = Math.floor((x * sin + z * cos) / survey.grid)
      const candidate = survey.tiles.find(([i, j]) => i === u && j === v)
      const key = u + '_' + v
      if (candidate?.[3] && key !== block) {
        void enterBlock(key, x, z)
        return
      }
      if (best > 24) return
    }
    select(index)
  }
  // After a delivery preserve the map position and any active block. The
  // new inspection can also withdraw a photo, so restore selection by ID.
  async function refresh() {
    try {
      if (document.hidden) return
      const marker = await (await fetch('./world/revision.json', { cache: 'no-store' })).json()
      if (photoVersion(marker) === revision) return
      const next = await loadWalls()
      const item = buildings[current]
      catalog = next.catalog
      revision = next.revision
      held = next.held
      audited = next.audited
      showSummary(next)
      indexWalls()
      if (!block) {
        showingHeld =
          withheld.some((b) => b.id === item.id) || (showingHeld && !home.some((b) => b.id === item.id))
        buildings = showingHeld ? withheld : home
        points = buildings.map((b) => north(centroid(b.p)))
        setMode()
      }
      select(
        Math.max(
          0,
          buildings.findIndex((b) => b.id === item.id),
        ),
      )
    } catch {
      // Retain the current view while disconnected.
    } finally {
      window.setTimeout(refresh, 30000)
    }
  }
  if (!tile) window.setTimeout(refresh, 30000)
  const id = location.hash.slice(1) || '0009401'
  showingHeld = audited && withheld.some((b) => b.id === id)
  if (showingHeld) {
    buildings = withheld
    points = withheld.map((b) => north(centroid(b.p)))
  }
  setMode()
  const requestBlock = new URLSearchParams(location.search).get('block')
  if (
    online &&
    requestBlock &&
    /^-?\d+_-?\d+$/.test(requestBlock) &&
    survey.tiles.some(([x, z, , n]) => n > 0 && requestBlock === x + '_' + z)
  ) {
    await enterBlock(requestBlock, 0, 0, id)
    return
  }
  select(
    Math.max(
      0,
      buildings.findIndex((b) => b.id === id),
    ),
  )
}
void start().catch(() => {
  el('message').textContent = tile ? 'Tile unavailable. Bake this tile first.' : 'Could not load city data.'
})
