import { differences, inspected, needsAngle, obstructed, revisited, verifiedStreet, showComparison } from './visualAudit'
import {
  aerialHeight, aerialWidth, alignmentWarning, frameWidth, frameHeight, streetFocal, gridCos, gridSin, streetHorizon,
  roofCamera, type SurveyCamera, type SurveyRender,
} from './surveyCamera'
import { projectPhoto, type CameraPose } from './projection'
import { sites } from './buildingReview'
import { readWallState, loadWalls, wallUrl, type Face, type WallState } from './wallPhotos'
import roofs from '../docs/roof-survey.json'
import aerialChecks from '../docs/aerial-checks.json'
import views from './registeredViews.json'
import { sloatWings } from './sloatPlan'

// Several landmarks are assigned to cross streets. Use the same walkable
// camera positions for the tour and for direct visits from their records.
type View = [title: string, x: number, z: number]
const ulloaViews = new Map<string, View>([
  ['0026713', ['Church at 24th and Ulloa', -7145, 4601]],
  ['0005543', ['Portola hall', -4899, 4793]],
  ['0123127', ['Portola house', -4914, 4808]],
  ['0109653', ['Teal fuel canopy', -5740, 4858]],
  ['0019323', ['Office and service bays', -5756, 4870]],
  ['0124804', ['Blue fuel canopy', -5780, 4851]],
  ['0020176', ['Station back wall', -5751, 4847]],
  ['0102040', ['Claremont repair shop', -5745, 4838]],
])

const irvingViews = new Map<string, View>([
  ['0004052', ['Auto service and corner shop', -5272, 2316]],
  ['0018628', ['Corner flats at 7th', -5301, 2293]],
  ['0035967', ['Blue and peach shops', -5301, 2293]],
  ['0021188', ['Restaurant with rooftop billboard', -5309, 2291]],
  ['0014674', ['Blue flats and fire escape', -5316, 2291]],
  ['0010147', ['Mission parapet', -5332, 2288]],
  ['0020014', ['Recessed red shop', -5349, 2287]],
  ['0004805', ['Restaurant row', -5349, 2287]],
  ['0016180', ['Emporium at 8th', -5349, 2287]],
  ['0015647', ['Arched bank', -5389, 2284]],
  ['0007524', ['Pizzeria and adjoining shops', -5380, 2286]],
  ['0043570', ['Rose twin gables', -5388, 2284]],
  ['0009259', ['Wells Fargo', -5401, 2283]],
  ['0014229', ['Progress Hardware', -5409, 2283]],
  ['0017415', ['Pink and black cafe', -5425, 2279]],
  ['0008519', ['Bagel shop and dark storefront', -5417, 2281]],
  ['0017481', ['White gables and red awning', -5425, 2279]],
  ['0004904', ['Blue storefronts on 9th', -5469, 2313]],
  ['0018413', ['White gallery', -5425, 2280]],
  ['0026973', ['Corner laundry', -6043, 2215]],
  ['0089059', ['Blue front and dormer', -6050, 2214]],
  ['0035006', ['Stacked balconies', -6056, 2216]],
  ['0139593', ['Arched gate', -6069, 2215]],
  ['0113149', ['Shop and side stair', -6077, 2214]],
  ['0084226', ['Pale blue flats', -6085, 2213]],
  ['0116378', ['Shared staircase', -6093, 2209]],
  ['0098893', ['Stone front and vacant lot', -6102, 2209]],
])
const taravalViews = new Map<string, View>([
  ['0008903', ['West Portal School', -5634, 4527]],
  ['0118579', ['School rear wing', -5602, 4575]],
  ['0002570', ['Classroom gable', -5669, 4526]],
  ['0036175', ['Karate studio at 16th', -6353, 4478]],
  ['0111627', ['Gabled storefront', -6333, 4479]],
  ['0114427', ['Twin balconies', -6333, 4479]],
  ['0124192', ['Green gable', -6323, 4480]],
  ['0117014', ['Peach bays', -6313, 4481]],
  ['0136933', ['Pale blue shopfront', -6304, 4482]],
  ['0134847', ['Charcoal house', -6296, 4482]],
  ['0135481', ['Cream house', -6290, 4486]],
  ['0121069', ['Gray gable', -6284, 4484]],
  ['0118349', ['White corner at 15th', -6278, 4485]],
  ['0090482', ['Palm garden at the corner', -9198, 4181]],
  ['0047137', ['Dark house by Great Highway', -9205, 4179]],
  ['0034715', ['Pair of paneled garages', -9216, 4179]],
  ['0026537', ['Blue flats', -9223, 4177]],
])
const santiagoViews = new Map<string, View>([
  ['0160387', ['Santiago and 19th · filling station', -6620, 4233]],
  ['0159212', ['West pump island', -6654, 4236]],
  ['0159453', ['19th Avenue pump island', -6627, 4260]],
  ['0037965', ['Blue tiled bay', -6626, 4284]],
  ['0046588', ['Ivory bay and recessed garage', -6626, 4293]],
])
const sunsetViews = new Map<string, View>([
  ['0013892', ['Yellow corner house on 28th', -7467, 4133]],
  ['0146055', ['Sand-colored house · red steps', -9278, 3963]],
  ['0149325', ['Mint house · divided garage', -9285, 3963]],
  ['0148991', ['Rose house · white cornice', -9293, 3962]],
  ['0148012', ['Blue house · balcony', -9300, 3961]],
  ['0150419', ['Cream house · setback upper floor', -9308, 3960]],
  ['0150314', ['Taupe house · vented gable', -9316, 3959]],
  ['0138069', ['Cream siding · red garage', -9292, 3962]],
  ['0135886', ['Gray gable · arched gate', -9300, 3961]],
  ['0139852', ['Peach house · sage garage', -9308, 3960]],
  ['0127509', ['White house · lattice fence', -9316, 3959]],
])
const riveraViews = new Map<string, View>([
  ['0147552', ['Yellow gable · side garage', -6344, 4059]],
  ['0085812', ['Cream bow window · five panes', -6354, 4058]],
  ['0049324', ['18th Avenue · four arches', -6508, 4068]],
  ['0051099', ['18th Avenue · gray bay', -6509, 4076]],
])
const riveraWestViews = new Map<string, View>([
  ['0100798', ['27th Avenue · arched window and brick posts', -7352, 3969]],
  ['0091906', ['27th Avenue · rose house with balcony', -7353, 3977]],
  ['0071640', ['31st Avenue · green corner with loft', -7725, 3899]],
  ['0082971', ['31st Avenue · peach bay and red drive', -7724, 3891]],
  ['0100596', ['31st Avenue · white siding and brown garage', -7729, 3931]],
  ['0099364', ['31st Avenue · blue bow window', -7730, 3939]],
])
const riveraFieldViews = new Map<string, View>([
  ['0004970', ['East stand · booth above the seats', -8414, 3738]],
  ['0011788', ['West stand · four low tiers', -8411, 3749]],
  ['0163747', ['Rivera fence · field edge behind screen', -8390, 3848]],
  ['0142369', ['White siding and inset door', -8525, 3834]],
  ['0073698', ['Red garage panels and shutters', -8532, 3833]],
  ['0131876', ['White gable and orange garage', -8540, 3832]],
  ['0161000', ['Low garage and sloping roof', -8547, 3831]],
])
const quintaraViews = new Map<string, View>([
  ['0082557', ['10th Avenue · five arches on the hill', -5736, 3914]],
  ['0160548', ['19th Avenue · flower stand', -6580, 3842]],
  ['0085745', ['Red house with a white balcony', -7188, 3763]],
  ['0072564', ['Cream house with a timber garage', -7195, 3763]],
  ['0033671', ['29th Avenue · pink wing with a round window', -7521, 3745]],
  ['0062568', ['29th Avenue · white gable above the entry', -7522, 3754]],
  ['0104351', ['32nd Avenue · gray bay over the garden', -7797, 3684]],
  ['0089223', ['46th Avenue · blue garage and stepped trim', -9118, 3579]],
  ['0089866', ['46th Avenue · dormer and chimney', -9119, 3585]],
])
const pachecoViews = new Map<string, View>([
  ['0110316', ['Pacheco · red terrace', -6173, 3631]],
  ['0108698', ['Pacheco · paired garages', -6184, 3646]],
  ['0106704', ['Pacheco · Mandalay steps', -6187, 3657]],
  ['0081859', ['Sage house under the trees', -5366, 4186]],
  ['0105934', ['Clipped gable and timber bay', -5369, 4195]],
  ['0020275', ['Terrace above the garage', -5370, 4207]],
  ['0048819', ['19th Avenue · fuel canopy', -6553, 3648]],
  ['0164759', ['19th Avenue · station kiosk', -6545, 3657]],
  ['0066933', ['Pacheco · gable beside the station', -6522, 3625]],
  ['0074650', ['19th Avenue · mint corner', -6557, 3604]],
])
const ortegaViews = new Map<string, View>([
  ['0097180', ['19th Avenue · pump canopy', -6526, 3381]],
  ['0067970', ['Ortega · service shop', -6505, 3399]],
  ['0161468', ['19th Avenue · rear shed', -6509, 3373]],
  ['0001668', ['19th Avenue · pharmacy', -6533, 3440]],
  ['0092275', ['Blue house with side stairs', -7062, 3359]],
  ['0080794', ['Three arched windows', -7055, 3360]],
  ['0078419', ['White porch', -7136, 3351]],
  ['0082465', ['Gable and tile', -7144, 3350]],
  ['0097107', ['Twin hips', -7150, 3349]],
  ['0099917', ['Stepped parapet', -7158, 3348]],
  ['0150726', ['Raised entrance', -7332, 3330]],
  ['0043321', ['Wide garage', -7340, 3330]],
  ['0003008', ['Ortega Branch Library', -8445, 3204]],
])
const tours = new Map([
  ['ortega', ortegaViews],
  ['pacheco', pachecoViews],
  ['quintara', quintaraViews],
  ['rivera-field', riveraFieldViews],
  ['rivera-west', riveraWestViews],
  ['rivera', riveraViews],
  ['ulloa', ulloaViews], ['taraval', taravalViews], ['irving', irvingViews],
  ['santiago', santiagoViews], ['santiago-west', sunsetViews],
])
const walkViews = new Map([...tours.values()].flatMap((group) => [...group]))
const isTour = (key: string) => tours.has(key) || key === 'revisited'

// An overhead comparison can help where the street view is blocked. It
// cannot establish a facade match or change a reviewer's saved decision.
const roofChecks = new Map(aerialChecks.entries.map((entry) => [entry.id, entry]))
function showRoofComparison(id: string) {
  const target = get('roof-comparison')
  const entry = roofChecks.get(id)
  target.replaceChildren()
  target.hidden = !entry
  if (!entry) return
  const heading = document.createElement('summary')
  heading.textContent = 'Roof comparison · ' + aerialChecks.inspected
  const note = document.createElement('p')
  note.textContent = 'USDA NAIP 2022 · ' + entry.width + ' m across — ' + entry.note
  target.append(heading, note)
  if (entry.recheck) {
    const follow = document.createElement('p')
    follow.textContent = 'Rechecked in 3D — ' + entry.recheck.note
    target.append(follow)
  }
}

// Public index has no remote camera identifiers. The dev server can look up one
// source link and local aerial tile for a selected footprint.
const leadNames: Record<number, string> = {
  0: 'Needs street imagery',
  1: 'Mapillary wall candidate',
  2: 'Panoramax candidate',
  3: 'Mapillary wall candidate · Panoramax also available',
  4: 'Panorama sightline',
  8: 'Directional sightline',
  16: 'Oblique sightline',
  32: 'Possible upper wall only · check roof obstructions',
  64: 'KartaView · check date and direction',
  128: 'Mapillary sightline from beyond the land boundary',
  256: 'Possible partial wall · check the visible section',
  512: 'Narrow or distant wall panel · check details and scale',
}
type Building = [
  id: string,
  side: string,
  x: number,
  z: number,
  setback: number,
  lead: number,
  clearStreet?: string,
]
type Segment = [
  cnn: string,
  street: string,
  district: number,
  layer: string,
  x: number,
  z: number,
  length: number,
  count: number,
  any: number,
  pano: number,
  buildings: Building[],
]
type Index = {
  segments: Segment[]
  districts: string[]
  summary: { km: number; cameraKm: number; footprints: number; leads: Record<string, number> }
}
type SideIndex = {
  summary: { sides: number; withLead: number; everySample: number }
  sides: Record<string, [string, string]>
}
const sideNames = ['N/W', 'S/E']
const kinds: Record<string, string> = {
  P: 'Panorama lead',
  D: 'Directional lead',
  X: 'Check building overlap or centerline geometry',
  '-': 'No usable street angle found',
}
type Entry = { status: string; note: string; time: string }
const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const text = (id: string, value: string) => (get(id).textContent = value)
const select = (id: string) => get<HTMLSelectElement>(id)
const num = (v: number) => v.toLocaleString('en-US')
const label = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase())
const colors = ['#fb946c', '#7197ab', '#adebda']
const ocean = new Map(sites.map((s) => [s.id, s]))
const cache = 'sf.survey.notes.v1'
const api = './api/street-survey/'
const data = async (key: string) => {
  const r = await fetch(api + key, { headers: { 'X-Street-Survey': '1' } })
  if (!r.ok || !r.headers.get('Content-Type')?.includes('application/json')) return {}
  return r.json()
}
function button(value: string, current: boolean, action: () => void) {
  const el = document.createElement('button')
  el.textContent = value
  el.setAttribute('aria-current', String(current))
  el.onclick = action
  return el
}
function link(url: string, caption: string) {
  const a = document.createElement('a')
  a.textContent = caption
  a.href = url
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  return a
}
function figure(content: HTMLElement, caption: string | HTMLElement) {
  const f = document.createElement('figure'),
    c = document.createElement('figcaption')
  c.append(caption)
  f.append(content, c)
  get('images').append(f)
  return f
}
// Leave any rays outside a flat camera’s field of view transparent.
function towardBuilding(img: HTMLImageElement, pose: CameraPose, yaw: number, lowRise: boolean, focal = streetFocal()) {
  const horizon = streetHorizon(lowRise)
  const source = document.createElement('canvas')
  const w = (source.width = img.naturalWidth),
    h = (source.height = img.naturalHeight)
  const ctx = source.getContext('2d')!
  ctx.drawImage(img, 0, 0)
  const pixels = new Uint32Array(ctx.getImageData(0, 0, w, h).data.buffer)
  const view = document.createElement('canvas')
  view.width = frameWidth
  view.height = frameHeight
  const out = view.getContext('2d')!,
    raw = out.createImageData(view.width, view.height)
  const buffer = new Uint32Array(raw.data.buffer)
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw)
  const camera = { ...pose, y: 0 }
  let covered = 0
  for (let j = 0; j < view.height; j++)
    for (let i = 0; i < view.width; i++) {
      const up = (horizon - j) / focal,
        side = (i - frameWidth / 2) / focal
      const [u, v] = projectPhoto(camera, pose.x + cos - side * sin, up, pose.z + sin + side * cos)
      if (!Number.isFinite(u + v) || v < 0 || v > 1) continue
      if (pose.lens && (u < 0 || u >= 1)) continue
      const col = pose.lens ? u : (u + 2) % 1
      buffer[j * view.width + i] = pixels[Math.min(h - 1, Math.floor((1 - v) * h)) * w + Math.floor(col * w)]
      covered++
    }
  if (covered < buffer.length * 0.28 || !buffer[Math.round(horizon) * view.width + view.width / 2]) return
  out.putImageData(raw, 0, 0)
  view.setAttribute('aria-label', 'Approximate view toward the selected location')
  return view
}

// Load a single, idle, same-origin game frame only on request. It renders
// one snapshot at a time, without a traffic feed or a continuous render loop.
let game: HTMLIFrameElement | undefined
async function renderer() {
  if (!game) {
    game = document.createElement('iframe')
    game.width = String(frameWidth)
    game.height = String(frameHeight)
    game.title = '3D comparison renderer'
    game.tabIndex = -1
    game.setAttribute('aria-hidden', 'true')
    game.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none;border:none'
    game.src = './?survey-frame'
    document.body.appendChild(game)
  }
  for (let i = 0; i < 600; i++) {
    const render = (game?.contentWindow as (Window & { surveySnapshot?: SurveyRender }) | null)
      ?.surveySnapshot
    if (render) return render
    await new Promise((done) => setTimeout(done, 100))
  }
  game?.remove()
  game = undefined
  throw Error('Unable to initialize game')
}
function splitView(reference: HTMLCanvasElement, model: HTMLImageElement, label: string) {
  const pair = document.createElement('div')
  const control = document.createElement('label')
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.setAttribute('aria-label', label)
  const updateSplit = () => {
    pair.style.setProperty('--split', slider.value + '%')
    slider.setAttribute(
      'aria-valuetext',
      slider.value + '% photo, ' + (100 - slider.valueAsNumber) + '% model',
    )
  }
  slider.oninput = updateSplit
  updateSplit()
  const credit = model.previousElementSibling!
  control.append('Photo on left · model on right', slider)
  const toggle = button('Slide to compare', false, () => {
    const split = pair.classList.toggle('split-view')
    control.hidden = !split
    if (split) pair.append(model)
    else credit.after(model)
    toggle.textContent = split ? 'Stack both views' : 'Slide to compare'
  })
  control.hidden = true
  reference.replaceWith(toggle, pair, control)
  pair.append(reference)
}

function compare(
  section: HTMLElement,
  id: string,
  camera: SurveyCamera,
  reference: HTMLCanvasElement,
) {
  const roof = 'roofWidth' in camera
  const load = button(roof ? 'Compare roof in 3D' : 'Compare 3D from here', false, async () => {
    load.disabled = true
    load.textContent = 'Rendering this view…'
    try {
      const render = await renderer()
      if (!load.isConnected) return
      const img = new Image()
      const { image, centerBuilding } = await render(camera)
      img.src = image
      img.alt = roof ? 'Current 3D roof from above' : 'Current 3D model from the same camera coordinates'
      await img.decode()
      if (!load.isConnected) return
      const caption = document.createElement('figcaption')
      caption.textContent = roof
        ? 'Current model · north up · ' + camera.roofWidth + ' m across'
        : 'Current model · approximate lens and mounting height'
      const warning = !roof && alignmentWarning(id, centerBuilding)
      if (warning) {
        const hint = document.createElement('strong')
        hint.className = 'alignment-warning'
        hint.textContent = warning
        caption.prepend(hint)
      }
      load.replaceWith(img, caption)
      if (roof) section.classList.add('roof-pair')
      splitView(reference, img, roof ? 'Aerial photo share' : 'Street photo share')
    } catch (error) {
      if (String(error).includes('Choose a spot on land')) {
        load.replaceWith(
          'The camera is outside the playable terrain. Use Walk here to inspect the nearest mapped street.',
        )
        return
      }
      load.textContent = '3D view unavailable · retry'
      load.disabled = false
    }
  })
  if (roof) load.className = 'outline-toggle'
  section.append(load)
}

// Measured from the street sequence, curb openings and surveyed lot edges.
// A refreshed index must never apply an old correction to a different frame.
const registeredViews = new Map(Object.entries(views))

function previewLink(id: string, outside: boolean, alternates = 0, preferAlternate = false, primary = true) {
  const section = get('reference')
  const result = document.createElement('div')
  const camera = document.createElement('select')
  const registered = registeredViews.get(id)
  if (alternates || registered) {
    camera.setAttribute('aria-label', 'Street photo angle')
    if (primary) camera.add(new Option('Primary view', ''))
    for (let i = 1; i <= alternates; i++) camera.add(new Option('Alternate view ' + i, '/' + i))
    if (primary && preferAlternate) {
      camera.value = '/1'
      camera.options[1].text = 'Alternate view 1 · suggested'
    }
    if (registered) {
      camera.add(new Option('Aligned block view', '/aligned'))
      camera.value = '/aligned'
    }
    section.append(camera)
  }
  const load = button('View street photo', false, async () => {
    result.replaceChildren(load)
    load.disabled = true
    camera.disabled = true
    load.textContent = 'Loading photo…'
    try {
      const view = camera.value === '/aligned' ? registered : undefined
      const { image, photo, yaw: recordedYaw, panorama, positionShift } = await data('photo/' + (view?.ref ?? id + camera.value))
      if (view) {
        const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(photo?.id))
        const source = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('')
        if (source !== view.source) throw Error('Street photo changed')
      }
      const yaw = view?.yaw ?? recordedYaw
      if (!photo || photo.license !== 'CC-BY-SA-4.0') throw Error('No licensed image')
      const img = new Image()
      img.alt = 'Nearby photo for review'
      img.src = image
      await img.decode()
      if (!load.isConnected) return
      const tilt = panorama && photo.tiltedFrame
      const level = view && !panorama && photo.level
      const pose = tilt ? { ...photo, frame: tilt } : level ? { ...photo, ...level } : photo
      // A heading correction rotates the game camera relative to the source
      // frame. Keep the original crop fixed when positioning the second view.
      const photoYaw = view && 'photoYaw' in view ? view.photoYaw : yaw
      const lowRise = !!view && 'lowRise' in view && view.lowRise === true
      const zoom = view && 'zoom' in view && typeof view.zoom === 'number' ? view.zoom : 1
      const projected = panorama || pose.lens ? towardBuilding(img, pose, photoYaw, lowRise, streetFocal(zoom)) : undefined
      const by = document.createElement('figcaption')
      by.append(
        link(photo.source, photo.by + ' · ' + photo.date + ' on Mapillary'),
        ' · ',
        link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'),
        projected ? ' · perspective crop' : ' · full frame',
        projected && level ? ' · Level camera assumed' : '',
        projected && !panorama ? ' · dark borders are outside the camera view.' : '',
        view ? ' · Aligned to the block. Camera adjustment ' + num(Math.hypot(view.x - photo.x, view.z - photo.z)) + ' m.' : '',
        ' · Check the address.',
      )
      if (zoom !== 1) by.append(' · Photo and model magnified ' + zoom + '×.')
      if (photoYaw !== yaw) by.append(' · Heading adjustment ' + Math.round((yaw - photoYaw) * 180 / Math.PI) + '°.')
      result.replaceChildren(projected ?? img, by)
      // A corrected position may be more accurate. Warn without rejecting a
      // potentially useful angle or moving it back to the recorded location.
      if (Number.isFinite(positionShift) && positionShift >= 40) {
        const hint = document.createElement('strong')
        hint.className = 'alignment-warning'
        hint.textContent =
          'Recorded and computed camera positions differ by ' +
          num(positionShift) +
          ' m. Check the street and neighboring buildings against another view.'
        by.prepend(hint)
      }
      if (tilt && projected) {
        // Some panoramas were levelled before upload. Keep the mounted
        // canvas so this also works after starting the split comparison.
        const toggle = document.createElement('button')
        toggle.type = 'button'
        toggle.textContent = 'Correct camera tilt'
        toggle.setAttribute('aria-pressed', 'true')
        toggle.onclick = () => {
          const apply = toggle.getAttribute('aria-pressed') !== 'true'
          const crop = towardBuilding(img, apply ? pose : photo, photoYaw, lowRise, streetFocal(zoom))
          if (!crop) return
          const ctx = projected.getContext('2d')!
          ctx.clearRect(0, 0, projected.width, projected.height)
          ctx.drawImage(crop, 0, 0)
          toggle.setAttribute('aria-pressed', String(apply))
        }
        by.append(toggle)
      }
      if (outside)
        by.append(' This footprint is outside the base terrain. Check map coverage before comparing in 3D.')
      else if (projected) compare(result, id, { x: view?.x ?? photo.x, z: view?.z ?? photo.z, yaw, lowRise, zoom }, projected)
    } catch {
      load.textContent = 'Photo unavailable · retry'
    } finally {
      camera.disabled = false
      load.disabled = false
    }
  })
  camera.onchange = () => {
    if (!load.isConnected) load.click()
    else load.textContent = 'View street photo'
  }
  result.append(load)
  section.append(result)
}

async function loadIndex<T>(name: string): Promise<T> {
  const response = await fetch('./audit/' + name + '.json.gz')
  if (!response.ok) throw Error('Street index unavailable')
  const blob = await response.blob()
  const compressed = new Uint8Array(await blob.slice(0, 2).arrayBuffer())[0] === 31
  return JSON.parse(
    compressed
      ? await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text()
      : await blob.text(),
  )
}

// The existing Panoramax atlas sometimes covers a second face of a
// building whose primary camera is on Mapillary.
let secondary: Promise<Map<string, string[]>> | undefined
function otherViews() {
  return (secondary ??= fetch('./facades/preview.json')
    .then((r) => r.json())
    .then(({ buildings, photos }) => {
      const views = new Map<string, string[]>()
      for (const building of buildings) {
        const ids = Object.values<string>(building.faces).filter(
          (id) => photos[id]?.license === 'CC-BY-SA-4.0' && /^[a-f0-9-]{36}$/.test(id),
        )
        views.set(building.id, Array.from(new Set(ids)))
      }
      return views
    })
    .catch(() => new Map<string, string[]>()))
}

async function run() {
  type Checks = { reasons: Record<string, string>; flags: Record<string, number> }
  type Elevations = Record<string, [number, number | null, number | null, number | null]>
  const [{ segments, districts, summary }, { reasons, flags }, { sides, summary: sideStats }, heights] =
    await Promise.all([
      loadIndex<Index>('streets'),
      loadIndex<Checks>('review'),
      loadIndex<SideIndex>('sides'),
      loadIndex<Elevations>('lidar'),
    ])
  text(
    'side-count',
    num(sideStats.withLead) +
      ' of ' +
      num(sideStats.sides) +
      ' street sides have at least one camera lead. ' +
      num(sideStats.everySample) +
      ' have one at every sample.',
  )
  const usable = (id: string) => inspected.has(id) && !obstructed.has(id)
  const assessed = inspected.size - obstructed.size
  const partial = assessed - differences.size
  text(
    'comparison-count',
    `All five street checks passed for ${num(verifiedStreet.size)} of ${num(summary.footprints)} buildings. ` +
      `Among ${num(inspected.size)} buildings compared at street level, ${num(differences.size)} showed differences, ` +
      `${num(partial)} had partial views and ${num(obstructed.size)} had no usable view. ` +
      'Original findings stay on record after corrections. Roof comparisons and camera leads are tracked separately.',
  )
  const rules = Object.entries(reasons)
  const photos = new Map<string, [string, Face][]>()
  let held = new Set<string>(),
    token = 0,
    revision = ''
  const notes: Record<string, Entry> = {}
  // One transaction per selection. A citywide review log exceeds typical
  // localStorage limits and separate tabs must not overwrite unrelated notes.
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open(cache, 1)
    open.onupgradeneeded = () => open.result.createObjectStore('notes')
    open.onsuccess = () => resolve(open.result)
    open.onerror = () => reject(open.error)
  }).catch(() => undefined)
  async function readNotes() {
    if (!database) return
    const store = database.transaction('notes').objectStore('notes')
    const all = store.getAll()
    await new Promise<void>((resolve, reject) => {
      all.onsuccess = () => {
        for (const { key, value } of all.result) notes[key] = value
        resolve()
      }
      all.onerror = () => reject(all.error)
    })
  }
  await readNotes().catch(() => {})
  const drafts = new Map<string, Entry>()
  const selections = new Map<Segment, string>()
  const area = select('area'),
    filter = select('filter'),
    search = get<HTMLInputElement>('search')
  const issue = select('issue'),
    note = get<HTMLTextAreaElement>('note')
  const profiles = new Map<string, Segment>()
  for (const s of segments) for (const b of s[10]) profiles.set(b[0], s)
  const eligible = (b: Building) => (photos.has(b[0]) ? 2 : b[5] ? 1 : 0)
  let filtered = segments,
    current = segments[0],
    subject = '',
    active: Building | undefined
  function stats() {
    const count = summary.footprints,
      leads = count - summary.leads['Needs photography']
    const rows = [
      [num(segments.length), 'DataSF segments'],
      [num(count), 'footprints indexed'],
      [num(verifiedStreet.size), 'street exteriors verified'],
      [num(leads) + ' · ' + ((100 * leads) / count).toFixed(1) + '%', 'street-level leads'],
      [
        num(assessed) + ' · ' + ((100 * assessed) / count).toFixed(2) + '%',
        'usable street comparisons',
      ],
      [num(summary.leads['Needs photography']), 'need street imagery'],
      [num(roofs.screened - roofs.results['no pixels']), 'with aerial samples'],
      [revision ? num(photos.size) : '—', 'with eligible wall photos'],
    ]
    get('stats').replaceChildren(
      ...rows.map(([n, title]) => {
        const el = document.createElement('span'),
          strong = document.createElement('strong')
        strong.textContent = n
        el.append(strong, title)
        return el
      }),
    )
  }
  const conditions = document.createElement('optgroup')
  conditions.label = 'Check model'
  for (const [key, value] of rules) conditions.append(new Option(value, 'check-' + key))
  filter.append(conditions)
  function matches(s: Segment, b: Building) {
    if (filter.value.startsWith('check-')) return !!(flags[b[0]] & Number(filter.value.slice(6)))
    const tour = tours.get(filter.value)
    if (tour) return tour.has(b[0])
    switch (filter.value) {
      case 'street-verified':
        return verifiedStreet.has(b[0])
      case 'street-needed':
        return !verifiedStreet.has(b[0])
      case 'compared':
        return inspected.has(b[0])
      case 'usable':
        return usable(b[0])
      case 'untouched':
        return !inspected.has(b[0]) && !roofChecks.has(b[0])
      case 'roof':
        return roofChecks.has(b[0])
      case 'difference':
        return differences.has(b[0])
      case 'obstructed':
        return obstructed.has(b[0])
      case 'uncompared':
        return !inspected.has(b[0]) && eligible(b) > 0
      case 'revisited':
        return revisited.has(b[0])
      case 'angle':
        return needsAngle.has(b[0])
      case 'gap':
        return !b[5] && !photos.has(b[0])
      case 'clear':
        return !!b[6] && !photos.has(b[0])
      case 'hidden':
        return !b[5] && !b[6] && !photos.has(b[0])
      case 'photo':
        return photos.has(b[0])
      case 'upper':
        return !!(b[5] & 32)
      case 'panel':
        return !!(b[5] & 512)
      case 'partial':
        return !!(b[5] & 256)
      case 'edge':
        return !!(b[5] & 128)
      case 'karta':
        return !!(b[5] & 64)
      case 'pending':
        return !notes[s[0] + '/' + b[0]]?.status
      case 'lead':
        return b[5] && !photos.has(b[0])
      case 'held':
        return held.has(b[0])
      case 'issue':
        return flagged(s[0] + '/' + b[0])
      default:
        return true
    }
  }
  function flagged(key: string) {
    return ['Model incorrect', 'Needs photography'].includes(notes[key]?.status)
  }
  const map = get<HTMLCanvasElement>('coverage'),
    ctx = map.getContext('2d')!
  // World axes are rotated relative to true east and north.
  const project = (x: number, z: number) => [
    465 + (x * gridCos + z * gridSin) * 0.042,
    210 + (z * gridCos - x * gridSin) * 0.042,
  ]
  function drawMap() {
    ctx.clearRect(0, 0, map.width, map.height)
    const relevant = new Set(filtered)
    for (const s of segments) {
      const isMatch = relevant.has(s)
      for (const b of s[10]) {
        const [x, y] = project(b[2], b[3])
        ctx.globalAlpha = isMatch && !sideFilter() && matches(s, b) ? 0.95 : 0.12
        ctx.fillStyle = colors[eligible(b)]
        ctx.fillRect(x, y, 1.75, 1.75)
      }
    }
    if (sideFilter()) {
      ctx.globalAlpha = 0.95
      for (const s of filtered) {
        const [x, y] = project(s[4], s[5])
        ctx.fillStyle = /[-X]/.test(sides[s[0]].join('')) ? colors[0] : colors[1]
        ctx.fillRect(x - 1.4, y - 1.4, 2.8, 2.8)
      }
    }
    ctx.globalAlpha = 1
    if (filtered.length) {
      const [x, y] = project(current[4], current[5])
      ctx.beginPath()
      ctx.arc(x, y, 9, 0, 2 * Math.PI)
      ctx.lineWidth = 3
      ctx.strokeStyle = 'white'
      ctx.stroke()
    }
  }
  function list() {
    const i = filtered.indexOf(current)
    text('result', i === -1 ? 'No results' : num(i + 1) + ' of ' + num(filtered.length))
    get<HTMLButtonElement>('prev').disabled = i <= 0
    get<HTMLButtonElement>('next').disabled = i < 0 || i === filtered.length - 1
    const start = Math.max(0, Math.min(i - 2, filtered.length - 30))
    const rows = filtered.slice(start, start + 30).map((s) => {
      const el = button(label(s[1]) + ' · ' + s[0], s === current, () => choose(s))
      const sub = document.createElement('small')
      sub.textContent = districts[s[2]] + ' · ' + s[6] + ' m · ' + s[10].length + ' footprints'
      el.append(sub)
      return el
    })
    get('segments').replaceChildren(...rows)
    const saved = Object.entries(notes).filter(([, v]) => v.status)
    const faces = saved.filter(([k]) => k.endsWith('/S/E') || k.endsWith('/N/W')).length
    text(
      'reviewed',
      num(saved.length - faces) + ' building notes · ' + num(faces) + ' street side notes locally',
    )
    get('segments').scrollTop = 0
    drawMap()
  }
  const samplePositions = new Map<string, number>()
  const sideFilter = () => ['sides', 'side-gap', 'conflict'].includes(filter.value)
  const matchPoint = (code: string) =>
    filter.value === 'conflict' ? code === 'X' : filter.value === 'side-gap' ? /[-X]/.test(code) : true
  const sideQueue = (s: Segment) => sideNames.filter((_, i) => Array.from(sides[s[0]][i]).some(matchPoint))
  function refine(preferred?: Segment, id?: string) {
    const q = search.value.toUpperCase().trim()
    filtered = segments.filter(
      (s) =>
        (!q || s[1].includes(q) || s[0] === q || s === profiles.get(q)) &&
        (!area.value || s[2] === Number(area.value)) &&
        (!filter.value ||
          (sideFilter()
            ? sideQueue(s).length > 0
            : filter.value === 'none'
              ? !s[10].length
              : s[10].some((b) => matches(s, b)) ||
                (filter.value === 'issue' && ['N/W', 'S/E'].some((side) => flagged(s[0] + '/' + side))))),
    )
    // Avenue corners share this walk with the Quintara houses beside them.
    if (filter.value === 'quintara') {
      const order = [...quintaraViews.keys()].map((id) => profiles.get(id))
      filtered.sort((a, b) => order.indexOf(a) - order.indexOf(b))
    }
    const total = filtered.reduce((sum, s) => sum + s[10].reduce((n, b) => n + Number(!!matches(s, b)), 0), 0)
    text(
      'result-total',
      sideFilter()
        ? num(filtered.reduce((sum, s) => sum + sideQueue(s).length, 0)) + ' matching street sides'
        : num(total) + ' matching footprints',
    )
    get('details').hidden = !filtered.length
    if (filtered.length) choose(preferred && filtered.includes(preferred) ? preferred : filtered[0], id || q)
    else {
      token++
      list()
    }
  }
  const orderedMembers = (s: Segment) =>
    s[10].filter((b) => matches(s, b)).sort((a, b) => b[2] - a[2] || a[3] - b[3])
  function choose(s: Segment, id = selections.get(s)) {
    current = s
    const [cnn, name, d, layer, x, z, length, n, near, pano, members] = s
    if (sideFilter() && !sideNames.includes(id ?? '')) id = sideQueue(s)[0]
    active = members.find((b) => b[0] === id)
    if (!active && id !== 'N/W' && id !== 'S/E') active = orderedMembers(s)[0]
    const pickSouth = id === 'S/E' || (filter.value === 'issue' && id !== 'N/W' && flagged(cnn + '/S/E'))
    const key = active?.[0] ?? (pickSouth ? 'S/E' : 'N/W')
    selections.set(s, key)
    subject = cnn + '/' + key
    const address = new URL(location.href)
    if (isTour(filter.value)) address.searchParams.set('tour', filter.value)
    else address.searchParams.delete('tour')
    // A reload between choosing a side and drawing its strip must retain
    // the sample number. Write the complete side URL in sample() below.
    if (active) {
      address.hash = subject
      history.replaceState(null, '', address)
    }
    text('street', label(name) + ' · ' + cnn)
    const compared = members.filter(([id]) => inspected.has(id)).length
    const rechecked = members.filter(([id]) => revisited.has(id)).length
    const streetCount = members.filter(([id]) => usable(id)).length
    const roofCount = members.filter(([id]) => roofChecks.has(id)).length
    text(
      'cross',
      districts[d] +
        ' · ' +
        layer +
        ' · ' +
        length +
        ' m. ' +
        near +
        '/' +
        n +
        ' samples within 25 m of a camera, ' +
        pano +
        '/' +
        n +
        ' near a panorama.' +
        (members.length
          ? ` Codex compared ${compared} of ${members.length} buildings and rechecked ${rechecked}. Usable street views · ${streetCount}. Roof comparisons · ${roofCount}.`
          : ''),
    )
    const target = walkViews.get(key)?.slice(1) ?? (active ? [active[2], active[3]] : [x, z])
    get<HTMLAnchorElement>('walk').href =
      './#walk-' + target.join('_') + (active ? '_' + key.split('.')[0] : '')
    const comparison = get<HTMLAnchorElement>('matched')
    comparison.hidden = !ocean.has(key)
    comparison.href = './#building-' + key
    const queue = orderedMembers(s)
    get<HTMLButtonElement>('advance').disabled =
      filtered.at(-1) === current &&
      (sideFilter()
        ? !sideQueue(s).some((v) => sideNames.indexOf(v) > sideNames.indexOf(key))
        : queue.length === 0 || queue.at(-1) === active)
    const faces = get('faces')
    faces.replaceChildren()
    for (const [i, side] of sideNames.entries()) {
      const row = document.createElement('div')
      const code = sides[cnn][i]
      const head = button(
        side +
          ' side · ' +
          code.replace(/[-X]/g, '').length +
          '/' +
          code.length +
          (notes[cnn + '/' + side]?.status ? ' •' : ''),
        key === side,
        () => choose(s, side),
      )
      head.title = 'Samples with camera leads / total samples'
      head.className = 'side'
      row.append(head)
      const sorted = members.filter((b) => side.includes(b[1])).sort((a, b) => b[2] - a[2] || a[3] - b[3])
      for (const b of sorted) {
        const el = button(b[1] + ' ' + b[0] + (notes[cnn + '/' + b[0]] ? ' •' : ''), key === b[0], () =>
          choose(s, b[0]),
        )
        el.style.color = eligible(b) === 1 ? '#b8d5e4' : colors[eligible(b)]
        row.append(el)
      }
      faces.append(row)
    }
    const selected = faces.querySelector<HTMLElement>('[aria-current=true]')
    if (selected)
      faces.scrollTop = selected.getBoundingClientRect().top - faces.getBoundingClientRect().top - 40
    const saved = drafts.get(subject) ?? notes[subject]
    issue.value = saved?.status ?? ''
    note.value = saved?.note ?? ''
    text(
      'message',
      drafts.has(subject) ? 'Unsaved note' : saved ? 'Saved on this browser' : 'Notes stay in this browser.',
    )
    text('subject', active ? 'Building ' + key : sideTitle(key))
    showComparison(get('comparison'), active ? key : '')
    showRoofComparison(active ? key : '')
    get('strip').hidden = !!active
    get('height').hidden = !active
    get('reference').replaceChildren()
    get('links').replaceChildren()
    get('images').replaceChildren()
    token++
    if (active) void show(active, token)
    else showSide(s, key, address)
    list()
  }
  function sideTitle(side: string) {
    return side + ' side · check crossings, paths and open spaces'
  }
  function showSide(s: Segment, side: string, address: URL) {
    const index = sideNames.indexOf(side)
    const codes = Array.from(sides[s[0]][index])
    const strip = get('strip')
    const samples = codes.map((code, i) => {
      const item = button(String(i + 1), false, () => void sample(i))
      item.dataset.kind = code
      item.title = 'Sample ' + (i + 1) + ' · ' + kinds[code]
      item.setAttribute('aria-label', item.title)
      return item
    })
    strip.replaceChildren(...samples)
    text('checks', '')
    const missingOnly = filter.value === 'side-gap' || filter.value === 'conflict'
    const first = codes.findIndex((c) => (missingOnly ? matchPoint(c) : /[PD]/.test(c)))
    const previous = samplePositions.get(subject) ?? -1
    void sample(
      previous >= 0 && previous < codes.length && matchPoint(codes[previous]) ? previous : Math.max(0, first),
    )
    async function sample(i: number) {
      samplePositions.set(subject, i)
      address.hash = subject + '/' + (i + 1)
      history.replaceState(null, '', address)
      const request = ++token
      samples.forEach((item, j) => item.setAttribute('aria-current', String(i === j)))
      strip.scrollLeft = samples[i].offsetLeft - strip.offsetLeft - strip.clientWidth / 2
      const code = codes[i]
      text('title', side + ' side · sample ' + (i + 1) + ' of ' + codes.length)
      text(
        'source',
        kinds[code] +
          ' · ' +
          Math.round(((i + 0.5) * s[6]) / codes.length) +
          ' m along the mapped segment. Notes cover this whole side.',
      )
      get('links').replaceChildren()
      get('images').replaceChildren()
      get('reference').replaceChildren()
      get<HTMLAnchorElement>('walk').href = './#walk-' + s[4] + '_' + s[5]
      const ref = 'side/' + s[0] + '/' + index + '/' + i
      const { target, center, lead, preview } = await data(ref).catch(() => ({}))
      if (request !== token) return
      if (!center) {
        get('source').append(' Open the local survey with its side index for imagery.')
        return
      }
      get<HTMLAnchorElement>('walk').href = './#walk-' + center.join('_')
      if (/^[0-9]+$/.test(lead) && /[PD]/.test(code)) {
        if (preview) previewLink(ref, false)
        get('links').append(link('https://www.mapillary.com/app/?pKey=' + lead, 'Mapillary lead ↗'))
      }
      if (target) await aerial(target[0], target[1], 'approximate side target', request)
    }
  }
  async function show(b: Building, request: number) {
    const [id, , , , gap, code] = b
    const label = leadNames[code]
    const [n, median, spread, delta] = heights[id]
    const height = get('height')
    height.replaceChildren(
      link('https://www.fisheries.noaa.gov/inport/item/73386/full-list', '2023 USGS lidar ↗'),
    )
    const wing = sloatWings.get(id)?.[0]
    const cleared = roofChecks.get(id)?.recheck?.revision === 'island-ground'
    if (cleared) {
      height.append(' · The former building was removed from the game. The dense scan found mostly ground here.')
    } else if (id === '0157302') {
      height.append(' · The former 17 m box across the curb was removed. The scan shows mostly ground here.')
    } else if (id === '0176169') {
      height.append(' · The revised roof is about 2 m high and sits east of the original outline.')
    } else if (id === '0173389') {
      height.append(' · The revised roof is about 2.4 m high and sits southeast of the original outline.')
    } else if (id === '0167863') {
      height.append(' · The yard is open in the revised model. The scan shows a ridge along its north edge.')
    } else if (wing) {
      height.append(' · Revised Sloat wing, about ' + (wing.top - wing.base).toFixed(1) +
        ' m tall. The old footprint crosses a courtyard. Check the entrances from Sloat.')
    } else if (!n || median === null || spread === null || delta === null) height.append(' · No interior returns.')
    else {
      height.append(' · ' + num(n) + ' points · median elevation ' + median.toFixed(1) + ' m.')
      if (n < 8) height.append(' Too few points for a comparison.')
      else if (spread > 1.8) height.append(' Mixed elevations. Check trees, slopes and roof levels.')
      else if (Math.abs(delta) < 0.05) height.append(' Model roof is within 5 cm of the median.')
      else
        height.append(
          ' Model roof is ' + Math.abs(delta).toFixed(1) + ' m ' + (delta > 0 ? 'higher.' : 'lower.'),
        )
    }
    text('title', cleared ? 'Former footprint ' + id : ocean.get(id)?.name ?? walkViews.get(id)?.[0] ?? 'Footprint ' + id)
    const checks = rules.filter(([bit]) => flags[id] & Number(bit)).map(([, reason]) => reason)
    text('checks', checks.length ? 'Flags · ' + checks.join(' · ') : '')
    text(
      'source',
      label + ' · ' + gap + ' m from centerline' + (held.has(id) ? ' · some views withheld' : ''),
    )
    if (!code)
      get('source').append(
        b[6]
          ? ' · possible sightline from ' + b[6] + '. Check access.'
          : ' · no clear line from sampled streets.',
      )
    for (const [key, face] of photos.get(id) ?? []) {
      const img = new Image()
      img.alt = 'Projected wall ' + key
      img.src = wallUrl(key, face)
      const caption = document.createElement('span')
      caption.append(
        link(face.source, face.by + ' · ' + face.date),
        ' · ',
        link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0 · source crop'),
      )
      if (face.mask || face.cut) caption.append(' · masked or trimmed in game')
      if (face.recovery) {
        caption.append(' · recovered')
        for (const donor of face.recovery.donors)
          caption.append(' · ', link(donor.source, donor.by + ' · ' + donor.date))
      }
      figure(img, caption)
    }
    if (photos.has(id)) get('links').append(link('./facades.html#' + id, 'Inspect wall ↗'))
    const { preview, roof, lead, use, story, alternates, preferAlternate } = await data(id).catch(() => ({}))
    if (request !== token) return
    // Some lots appear only in an aligned frame from the neighboring frontage.
    const primary = !!lead && /^\d+$/.test(lead)
    if (preview && roof && (primary || registeredViews.has(id)))
      previewLink(id, !!(flags[id] & 256), alternates, preferAlternate, primary)
    if (lead && /^\d+$/.test(lead))
      get('links').append(link('https://www.mapillary.com/app/?pKey=' + lead, 'Mapillary lead ↗'))
    if (code & 2) {
      const views = (await otherViews()).get(id) ?? []
      if (request !== token) return
      const refs = new Set(views)
      if (lead && /^[a-f0-9-]{36}$/.test(lead)) refs.add(lead)
      for (const [i, ref] of [...refs].entries())
        get('links').append(link('https://panoramax.fr/#focus=pic&pic=' + ref, 'Panoramax ' + (i + 1) + ' ↗'))
    }
    const old = typeof lead === 'string' && /^karta\/(\d+)\/(\d+)\/(\d+)\/(\d{4}-\d{2}-\d{2})$/.exec(lead)
    if (old) {
      const [, sequence, frame, photo, date] = old
      get('links').append(
        link(
          'https://kartaview.org/details/' + sequence + '/' + frame + '/track-info',
          'KartaView · ' + date + ' ↗',
        ),
        link('https://api.kartaview.org/2.0/photo/' + photo, 'Camera record ↗'),
        link(
          'https://creativecommons.org/licenses/by-sa/4.0/',
          '© Grab and KartaView Contributors · CC BY-SA 4.0',
        ),
      )
    }
    if (use)
      get('links').append(
        link('https://data.sf.gov/d/c5ge-t6pj', 'Parcel · ' + use[0] + ' · ' + use[1] + '% overlap ↗'),
      )
    if (story && !cleared) {
      const [levels, height, reason] = story
      get('links').append(
        link(
          'https://data.sf.gov/d/wv5m-vpq2',
          '2025 roll · ' +
            levels +
            (levels === 1 ? ' story' : ' stories') +
            ' · ' +
            height +
            ' m in model · ' +
            reason +
            ' ↗',
        ),
      )
    }
    if (!roof) return
    if (wing) {
      const { x, z } = roofCamera(roof[0], roof[1], 0)
      const outline = wing.p.map(([u, v]): [number, number] => [
        (u - x) * gridCos + (v - z) * gridSin,
        (v - z) * gridCos - (u - x) * gridSin,
      ])
      await aerial(roof[0], roof[1], 'revised main wing', request, outline)
      return
    }
    await aerial(roof[0], roof[1], cleared ? 'former footprint' : roof[2], request, roof[4])
  }
  async function aerial(e: number, n: number, reason: string, request: number, outline?: [number, number][]) {
    const x = Math.floor(e / 3000) * 3000,
      y = Math.floor(n / 3000) * 3000
    const img = new Image()
    img.src = api + x + '_' + y + '.jpg'
    try {
      await img.decode()
    } catch {
      return
    }
    if (request !== token) return
    const tile = document.createElement('canvas')
    tile.width = aerialWidth
    tile.height = aerialHeight
    const c = tile.getContext('2d')!
    // A footprint's representative point need not be its bounding-box center.
    // Fit the furthest vertex on each axis. The tile has a 140 m margin.
    const extent = outline?.reduce((a, [u, v]) => Math.max(a, Math.abs(u), Math.abs(v) / 0.7), 0) ?? 0
    const width = extent ? Math.min(276, Math.max(24, Math.ceil(extent * 2.6))) : 100
    const height = width * 0.7
    const scale = tile.width / width
    function draw(show: boolean) {
      c.drawImage(img, e - x + 140 - width / 2, y + 3140 - n - height / 2, width, height, 0, 0, tile.width, tile.height)
      if (!show) return
      c.beginPath()
      if (outline?.length) {
        for (const [u, v] of outline) c.lineTo(300 + u * scale, 210 + v * scale)
        c.closePath()
      } else c.arc(300, 210, 24, 0, Math.PI * 2)
      c.lineJoin = 'round'
      c.strokeStyle = '#101e28'
      c.lineWidth = 8
      c.stroke()
      c.strokeStyle = '#ffad60'
      c.lineWidth = 4
      c.stroke()
    }
    draw(true)
    tile.setAttribute('aria-label', 'North-up aerial image, ' + width + ' m across')
    const caption = document.createElement('span')
    caption.append('USDA NAIP 2022 · ' + reason + ' · ' + width + ' m across')
    if (extent) {
      let visible = true
      const toggle = button('Hide game outline', false, () => {
        visible = !visible
        draw(visible)
        toggle.textContent = visible ? 'Hide game outline' : 'Show game outline'
      })
      toggle.className = 'outline-toggle'
      caption.append(toggle)
      if (extent > width / 2) caption.append(' Only part of the footprint fits in this view.')
    }
    const section = figure(tile, caption)
    if (extent) compare(section, '', roofCamera(e, n, width), tile)
  }
  function options() {
    for (const d of [...districts].sort()) area.add(new Option(d, String(districts.indexOf(d))))
    for (const control of [area, filter, search])
      control.oninput = () => {
        selections.clear()
        refine()
      }
    get('prev').onclick = () => choose(filtered[filtered.indexOf(current) - 1])
    get('next').onclick = () => choose(filtered[filtered.indexOf(current) + 1])
    map.onclick = (e) => {
      const x = (e.offsetX * map.width) / map.clientWidth,
        y = (e.offsetY * map.height) / map.clientHeight
      const distance = (s: Segment) => {
        const [u, v] = project(s[4], s[5])
        return (x - u) ** 2 + (y - v) ** 2
      }
      if (sideFilter() && filtered.length) {
        const closest = filtered.reduce((a, b) => (distance(a) < distance(b) ? a : b))
        return choose(closest)
      }
      const nearest = segments.reduce((a, b) => (distance(a) < distance(b) ? a : b))
      area.value = filter.value = ''
      search.value = nearest[1]
      refine(nearest)
    }
    const entry = () => ({ note: note.value, status: issue.value, time: new Date().toISOString() })
    issue.oninput = note.oninput = () => {
      drafts.set(subject, entry())
      text('message', 'Unsaved note')
    }
    get('advance').onclick = () => {
      if (sideFilter()) {
        const i = sideNames.indexOf(selections.get(current) ?? '')
        const other = sideQueue(current).find((v) => sideNames.indexOf(v) > i)
        if (other) return choose(current, other)
      }
      const queue = orderedMembers(current)
      const i = queue.findIndex((b) => b[0] === active?.[0])
      if (!sideFilter() && i + 1 < queue.length) return choose(current, queue[i + 1][0])
      const next = filtered[filtered.indexOf(current) + 1]
      if (next) choose(next, '')
    }
    document.querySelector('form')!.onsubmit = async (e) => {
      e.preventDefault()
      const key = subject,
        value = drafts.get(key) ?? entry()
      try {
        if (!database) throw Error('Storage unavailable')
        await new Promise<void>((resolve, reject) => {
          const tx = database.transaction('notes', 'readwrite')
          tx.oncomplete = () => resolve()
          tx.onabort = () => reject(tx.error)
          tx.objectStore('notes').put({ key, value }, key)
        })
        const before = orderedMembers(current)
        const following = active && before[before.indexOf(active) + 1]
        notes[key] = value
        if (drafts.get(key) === value) drafts.delete(key)
        if (subject === key) {
          if ((filter.value === 'pending' || filter.value === 'issue') && !drafts.has(key)) {
            const target = active && matches(current, active) ? active : following
            const next = filtered[filtered.indexOf(current) + 1]
            refine(target || !next ? current : next, target?.[0])
          } else {
            text('message', drafts.has(key) ? 'Unsaved note' : 'Saved on this browser')
            list()
          }
        }
      } catch {
        if (subject === key) text('message', 'Storage unavailable. Draft retained in this tab.')
      }
    }
    get('export').onclick = async () => {
      await readNotes().catch(() => {})
      const el = document.createElement('a')
      el.href = URL.createObjectURL(new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json' }))
      el.download = 'sf-street-notes.json'
      el.click()
      setTimeout(() => URL.revokeObjectURL(el.href), 1000)
    }
  }
  async function progress() {
    const { updated, processed, eligible, audit, recovery } = await data('progress').catch(() => ({}))
    if (updated) {
      const status = ['Camera processing · ' + num(processed) + ' of ' + num(eligible)]
      if (audit)
        status.push('Wall checks (' + audit.stage + ') · ' + num(audit.checked) + ' of ' + num(audit.total))
      if (recovery)
        status.push(
          'Recovery · ' +
            recovery.phase +
            (recovery.total ? ' · ' + num(recovery.checked) + ' of ' + num(recovery.total) : ''),
        )
      const time = Math.max(
        Date.parse(updated),
        Date.parse(recovery?.updated) || 0,
        Number(audit?.updated || 0) * 1000,
      )
      text(
        'pipeline',
        status.join('. ') +
          '. Last report ' +
          new Date(time).toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }) +
          ' SF time.',
      )
    }
    // The receiver only updates the marker after checking the entire delivery.
    try {
      const state = await readWallState()
      if (state.revision !== revision) {
        await refresh(state)
        refine(current, subject.slice(subject.indexOf('/') + 1))
      }
    } catch {
      /* Keep the last good catalog until the next poll. */
    }
  }
  async function refresh(state?: WallState) {
    try {
      const walls = await loadWalls(state)
      if (revision && revision !== walls.revision) {
        game?.remove()
        game = undefined
      }
      revision = walls.revision
      photos.clear()
      held = new Set(walls.held.keys())
      for (const pack of Object.values(walls.catalog))
        for (const [key, face] of Object.entries(pack)) {
          const id = key.split('-')[0]
          if (!profiles.has(id) || ocean.has(id)) continue
          const rows = photos.get(id) ?? []
          rows.push([key, face])
          photos.set(id, rows)
        }
      text(
        'catalog',
        num(walls.checked) +
          ' catalog walls screened · ' +
          num(walls.withheld) +
          ' withheld before site-specific adjustments. The photo count excludes custom Ocean models and the separate downtown atlas.',
      )
      stats()
    } catch {
      text(
        'catalog',
        revision
          ? 'Waiting for the next complete delivery. Showing the last catalog.'
          : 'Wall catalog unavailable. Camera leads still shown.',
      )
    }
  }
  await refresh()
  options()
  stats()
  function openLocation() {
    selections.clear()
    area.value = ''
    const [cnn, ...id] = location.hash.slice(1).split('/')
    if (id.length === 3 && sideNames.includes(id.slice(0, 2).join('/')) && /^\d+$/.test(id[2])) {
      const position = Number(id.pop()) - 1
      samplePositions.set(cnn + '/' + id.join('/'), position)
    }
    const direct = cnn.match(/^building-(\d{7})$/)?.[1]
    const initial = direct ? profiles.get(direct) : segments.find((s) => s[0] === (cnn || '9820101'))
    const tour = new URLSearchParams(location.search).get('tour')
    filter.value = tour && isTour(tour) ? tour : ''
    search.value = filter.value ? '' : initial?.[1] ?? ''
    refine(filter.value && !cnn ? undefined : initial, direct || id.join('/'))
  }
  document.querySelector('main')!.hidden = false
  openLocation()
  window.addEventListener('hashchange', openLocation)
  void progress()
  setInterval(progress, 60000)
}
run().catch((e) => {
  text('stats', 'Survey unavailable. Refresh after the street index finishes loading.')
  console.error(e)
})
