import { RenderBudget } from './renderBudget'
import { BayTraffic } from './bay'
import { RoadOverlay } from './roadOverlay'
import { MotorTraffic } from './motorTraffic'
import { Conditions } from './conditions'
import { loadPairs, roofTone } from './roofTones'
import {
  aerialHeight, aerialWidth, frameWidth, frameHeight, streetFocal, gridCos, gridSin, streetHorizon,
  surveyBuilding, type SurveyRender,
} from './surveyCamera'
import { sites as auditSites } from './buildingReview'
import { oceanAudit, pickBuilding } from './oceanAudit'
import { bridge } from './goldenGate'
import { atKezar, kezar, stadiumPoint } from './kezarSite'
import { Subway } from './subway'
import { stations, outside, agency } from './stationAccess'
import { sites } from './skylineSite'
import { CityLabels } from './overview'
import { Inset } from './inset'
import { boatHeading, boatView } from './rowing'
import { atHallidie } from './hallidieSite'
import { palaceView, atPalace } from './palaceSite'
import { direction, flightSpeed, overheadHeight } from './flight'
import { CityWorld, loadingWallPhotos } from './world'
import { loadFacades } from './facades'
import * as T from 'three'
import * as R from '@dimforge/rapier3d-compat'
import { Batch, clamp, type V } from './geometry'
import { glazeWindows, materials } from './materials'
import { Walker, STEP } from './physics'
import { data, elevation, tile, ambientShade, type District } from './terrain'
import { architecture } from './buildings'
import { groves, park } from './trees'
import { streets } from './streets'
import { fleet, vehicles } from './vehicles'
import { Panorama } from './panorama'
import { network } from './traffic/service'
import { Traffic } from './traffic'
import { VehicleHover } from './traffic/hover'

const el = (id: string) => document.getElementById(id)!
const canvas = el('view') as HTMLCanvasElement
const city = new T.Scene()
const camera = new T.PerspectiveCamera(63, 1, 0.09, 70000)
const photos = new Panorama()
const pressed = new Set<string>()
// Stand on the southeast corner, clear of both California and Powell traffic.
const powell: [number, number, number, number] = [7.8, 10.4, -0.32, -0.01]
let heading = powell[2],
  pitch = powell[3],
  orbit = 0,
  angle = 0.94,
  zoom = 0,
  target = 0,
  drag = false,
  moved = 0
const locked = () => document.pointerLockElement === canvas
// Orbiting without moving still returns to exactly the same street position.
let flight: T.Vector3 | undefined
let landing = false

function hints() {
  el('keys').innerHTML =
    target > 0
      ? '<span><kbd>WASD</kbd> Fly</span><span><kbd>Shift</kbd> Fast</span><span><kbd>Drag</kbd> Orbit</span>' +
        (target > 1.23
          ? '<span><kbd>Click</kbd> Walk here</span>'
          : '<span><kbd>Scroll</kbd> Zoom</span>')
      : '<span><kbd>WASD</kbd> Walk</span><span><kbd>Shift</kbd> Run</span>' +
        (locked() ? '<span><kbd>Esc</kbd> Release</span>' : '<span><kbd>Click</kbd> Look</span>') +
        '<span><kbd>Scroll</kbd> Overhead</span>'
}
function aerial(t: number) {
  photos.close()
  if (!target && t > 0) {
    orbit = t >= 1.9 ? -Math.PI / 2 + 0.164123 : heading
    angle = 0.94
    if (locked()) document.exitPointerLock()
  }
  target = t
  hints()
}
// Local links open at the same walkable viewpoints as the keyboard shortcuts.
const views = new Map<string, [number, number, number, number]>([
  ['powell', powell],
  ['cars', [11.1, 10.1, -0.45, -0.28]],
  ['fairmont', [-158, -55.8, 0, 0.45]],
  ['grace', [-290, -38.5, Math.PI, 0.43]],
  ['facades', [-288, -6, 0.68, 0.255]],
  ['mapillary', [1.8, -100, -2.5, 0.36]],
  ['sacramento', [1.2, -104.3, 0.21, 0.018]],
])
let transitView = false,
  loadingPlace = false
function controls(player: Walker, traffic: Traffic, world: CityWorld, subway: Subway) {
  const map = traffic.map,
    street = traffic.street
  const stop = () => {
    street.focus = undefined
    transitView = false
    el('tracking').hidden = true
  }
  let photosList = map.shots
  function refreshShots() {
    photosList = Object.values(world.photos)
      .flatMap((rows) => Object.entries(rows))
      .map(([key, p]) => ({
        key,
        x: p.x,
        z: p.z,
        resolution: Math.min(p.w, p.h),
        yaw: Math.atan2((p.a[1] + p.b[1]) / 2 - p.z, (p.a[0] + p.b[0]) / 2 - p.x),
        score: p.score,
      }))
      .sort((a, b) => b.score - a.score || b.resolution - a.resolution)
    map.shots = photosList
    el('discover').hidden = !photosList.length
    el('photo-count').textContent =
      photosList.length.toLocaleString() + ' photographed walls. Turn Traffic off to see the mint dots.'
  }
  refreshShots()
  async function watchPhotos(initial = false) {
    try {
      if ((initial || !document.hidden) && (await world.refreshPhotos())) {
        const pendingLink = !photosList.length && location.hash.startsWith('#wall-')
        refreshShots()
        if (pendingLink && photosList.length) fromLink()
      }
    } catch {
      // Retain the last working catalog while the local server is offline.
    } finally {
      window.setTimeout(watchPhotos, 30000)
    }
  }
  // Start with local materials. The large city photo catalog is optional
  // and the existing refresh loop can retry it after a failed first load.
  window.setTimeout(() => void watchPhotos(true), 0)
  let seq = 0
  const [fieldX, , fieldZ] = stadiumPoint(-15, 0, 40.2)
  const landmarks = new Map([
    ['treasure-island', { name: 'Treasure Island', x: 3698, z: -2175, yaw: -0.18, pitch: 0.62, zoom: 1.32 }],
    ['east-span', { name: 'Bay Bridge East Span', x: 4631, z: -1750, yaw: 0.8, pitch: 0.5, zoom: 1.29 }],
    ['hangars', { name: 'Treasure Island Hangars', x: 4067, z: -2243, yaw: -2, pitch: 0.55, zoom: 0.88 }],
    ['cityside', { name: 'Cityside Park', x: 3606, z: -2516, yaw: 0.2, pitch: 0.52, zoom: 0.8 }],
    ['ti-landing', { name: 'Treasure Island Landing', x: 3650, z: -2185, yaw: -0.7, pitch: 0.52, zoom: 0.6 }],
    ['yerba-buena', { name: 'Yerba Buena Island', x: 3848, z: -1462, yaw: 1.25, pitch: 0.6, zoom: 1.18 }],
    ['west-span', { name: 'Bay Bridge West Span', x: 1758, z: 698, yaw: 2.12, pitch: 0.53, zoom: 1.415 }],
    [
      'double-deck',
      { name: 'Bay Bridge · Two Decks', x: 1597, z: 816, yaw: -2.308, pitch: 0.48, zoom: 0.49 },
    ],
    ['ferry-building', { name: 'Ferry Building', x: 1388, z: -144, yaw: -0.09, pitch: 0.49, zoom: 0.56 }],
    ['harry-bridges', { name: 'Harry Bridges Plaza', x: 1353, z: -126, yaw: -0.472, pitch: 0.465, zoom: 0 }],
    ['embarcadero-plaza', { name: 'Embarcadero Plaza', x: 1286, z: -139, yaw: 2.45, pitch: 0.7, zoom: 0.6 }],
    ['ferry-plaza', { name: 'Ferry Plaza', x: 1479, z: -142, yaw: 2.95, pitch: 0.59, zoom: 0.68 }],
    ['oracle-park', { name: 'Oracle Park', x: 1470, z: 1768, yaw: -2.23, pitch: 0.71, zoom: 0.84 }],
    ['home-plate', { name: 'Oracle Park · Home Plate', x: 1430, z: 1765, yaw: 0.035, pitch: 0.07, zoom: 0 }],
    ['china-basin', { name: 'China Basin Park', x: 1460, z: 1990, yaw: 1.94, pitch: 0.61, zoom: 0.71 }],
    [
      'mission-creek',
      { name: 'Third Street Bridge', x: 1379, z: 1939, yaw: -2.82, pitch: 0.54, zoom: 0.845 },
    ],
    ['mission-harbor', { name: 'Mission Creek Harbor', x: 800.69, z: 2379.98, yaw: 0.96, pitch: 0.65, zoom: 0.62 }],
    ['mission-bay', { name: 'Mission Bay', x: 1332, z: 2674, yaw: 2.62, pitch: 0.63, zoom: 1.171 }],
    ['koret-quad', { name: 'UCSF Mission Bay · Koret Quad', x: 1095, z: 2856, yaw: 2.27, pitch: 0.56, zoom: 0.82 }],
    ['chase-center', { name: 'Chase Center', x: 1557, z: 2949, yaw: -2.72, pitch: 0.71, zoom: 0.765 }],
    ['rincon', { name: 'Rincon Hill', x: 1517, z: 879, yaw: 2.62, pitch: 0.55, zoom: 0.92 }],
    [
      'harrison-loop',
      { name: 'Harrison Street Loop', x: 1339, z: 1031, yaw: -2.263, pitch: 0.66, zoom: 0.78 },
    ],
    ['first-essex', { name: '1st and Essex Ramps', x: 1281, z: 977, yaw: -2.21, pitch: 1.02, zoom: 0.765 }],
    [
      'fremont-exit',
      { name: 'Fremont and Folsom Exit', x: 1081, z: 818, yaw: -0.196, pitch: 1.05, zoom: 0.89 },
    ],
    ['third-decks', { name: 'I-80 at 3rd Street', x: 883, z: 1297, yaw: -0.643, pitch: 0.49, zoom: 0.655 }],
    [
      'fourth-fifth',
      { name: '4th and 5th Street Ramps', x: 562, z: 1528, yaw: 0.875, pitch: 0.66, zoom: 0.975 },
    ],
    [
      'sixth-seventh',
      { name: 'I-80 · 6th and 7th Streets', x: 48, z: 1896, yaw: 2.516, pitch: 0.756, zoom: 0.956 },
    ],
    [
      'eighth-ninth',
      {
        name: 'Harrison, 8th and 9th Street exits',
        x: -136,
        z: 2070,
        yaw: -2.537,
        pitch: 0.737,
        zoom: 0.949,
      },
    ],
    [
      'bryant-ten',
      { name: 'Bryant · 9th and 10th Street ramps', x: -311, z: 2385, yaw: 0.884, pitch: 0.705, zoom: 0.992 },
    ],
    [
      'central-split',
      {
        name: 'I-80 and US 101 · Central Freeway split',
        x: -133,
        z: 2510,
        yaw: -2.524,
        pitch: 0.794,
        zoom: 1.079,
      },
    ],
    [
      'bayshore-split',
      { name: 'US 101 · Bay Bridge connections', x: -135, z: 2790, yaw: -1.239, pitch: 0.695, zoom: 0.982 },
    ],
    [
      'octavia-ramps',
      {
        name: 'Central Freeway · Octavia and Mission',
        x: -1264,
        z: 2250,
        yaw: 2.205,
        pitch: 0.69,
        zoom: 1.05,
      },
    ],
    [
      'vermont-ramp',
      { name: 'US 101 · Vermont Street exit', x: -157, z: 3280, yaw: -2.73, pitch: 0.641, zoom: 0.91 },
    ],
    [
      'potrero-ramps',
      { name: 'US 101 · Cesar Chavez and Potrero', x: -313, z: 4740, yaw: -2.851, pitch: 0.753, zoom: 1.066 },
    ],
    [
      'king-sixth',
      { name: 'I-280 · King and 6th Street ramps', x: 758, z: 2474, yaw: 0.0, pitch: 0.727, zoom: 1.092 },
    ],
    [
      'mariposa-ramps',
      { name: 'I-280 · Mariposa and 18th', x: 892, z: 3350, yaw: -0.208, pitch: 0.753, zoom: 1.046 },
    ],
    [
      'pennsylvania-ramps',
      {
        name: 'I-280 · Pennsylvania and Cesar Chavez',
        x: 786,
        z: 4620,
        yaw: -2.785,
        pitch: 0.77,
        zoom: 1.062,
      },
    ],
    [
      'alemany-split',
      {
        name: 'I-280 and US 101 · Alemany interchange',
        x: -850,
        z: 6147,
        yaw: -0.653,
        pitch: 0.724,
        zoom: 1.105,
      },
    ],
    [
      'silver-ramps',
      {
        name: 'US 101 · Silver and I-280 connectors',
        x: -623,
        z: 6750,
        yaw: -2.543,
        pitch: 0.734,
        zoom: 1.082,
      },
    ],
    [
      'paul-ramps',
      {
        name: 'US 101 · Paul, Mansell and Bayshore',
        x: -463,
        z: 7877,
        yaw: -0.14,
        pitch: 0.737,
        zoom: 1.041,
      },
    ],
    [
      'third-bayshore',
      {
        name: 'US 101 · 3rd Street and Candlestick',
        x: -288,
        z: 8791,
        yaw: 2.671,
        pitch: 0.753,
        zoom: 1.099,
      },
    ],
    [
      'alemany-west',
      { name: 'I-280 · Alemany Boulevard ramps', x: -1834, z: 6459, yaw: -1.799, pitch: 0.718, zoom: 1.027 },
    ],
    [
      'bosworth-ramps',
      {
        name: 'I-280 · Bosworth, San Jose and Monterey',
        x: -3276,
        z: 6238,
        yaw: 1.335,
        pitch: 0.721,
        zoom: 1.038,
      },
    ],
    [
      'geneva-ramps',
      { name: 'I-280 · Ocean and Geneva', x: -4535, z: 7020, yaw: 0.732, pitch: 0.76, zoom: 1.089 },
    ],
    [
      'san-jose-ramps',
      { name: 'I-280 · San Jose Avenue', x: -5335, z: 8158, yaw: 1.311, pitch: 0.723, zoom: 0.975 },
    ],
    [
      'daly-border',
      {
        name: 'I-280 · John Daly split at city line',
        x: -6458,
        z: 8257,
        yaw: 1.231,
        pitch: 0.614,
        zoom: 0.88,
      },
    ],
    ['twin-peaks', { name: 'Christmas Tree Point', x: -3930, z: 3551, yaw: -2.15, pitch: 0.71, zoom: 0.67 }],
    ['overlook', { name: 'Twin Peaks overlook', x: -3908, z: 3540.7, yaw: -0.71, pitch: -0.14, zoom: 0 }],
    ['embarcadero', { name: 'The Embarcadero', x: 780, z: -1300, yaw: 0.973, pitch: 0.67, zoom: 0.76 }],
    ['legion', { name: 'Legion of Honor', x: -8032.7, z: -487.2, yaw: 2.26, pitch: 0.77, zoom: 0.61 }],
    [
      'legion-court',
      { name: 'Court of Honor', x: -8040.33, z: -482.46, yaw: Math.PI - 0.5564, pitch: 0.247, zoom: 0 },
    ],
    ['lincoln-park', { name: 'Lincoln Park', x: -7970, z: -426, yaw: 1.65, pitch: 1.02, zoom: 1.185 }],
    ['va', { name: 'SF VA Medical Center', x: -8512, z: -371, yaw: 1.79, pitch: 0.84, zoom: 0.894 }],
    ['sutro-baths', { name: 'Sutro Baths', x: -9270, z: -130, yaw: -2.17, pitch: 0.825, zoom: 0.596 }],
    ['cliff-house', { name: 'Cliff House', x: -9326, z: 17, yaw: -0.39, pitch: 0.369, zoom: 0.466 }],
    [
      'kezar',
      {
        name: 'Kezar Stadium',
        x: kezar.x,
        z: kezar.z,
        yaw: kezar.yaw + Math.PI / 2,
        pitch: 0.82,
        zoom: 0.672,
      },
    ],
    [
      'kezar-field',
      { name: 'Kezar running track', x: fieldX, z: fieldZ, yaw: kezar.yaw - 2.62, pitch: 0.045, zoom: 0 },
    ],
    [
      'golden-gate-park',
      { name: 'Golden Gate Park', x: -6770, z: 1510, yaw: -1.48, pitch: 1.37, zoom: 1.535 },
    ],
    ['alemany-market', { name: 'Alemany Farmers’ Market', x: -991.7, z: 6098.2, yaw: 2.62, pitch: 0.04, zoom: 0 }],
    ['goldman-tennis', { name: 'Goldman Tennis Center', x: -4710, z: 1698, yaw: 1.35, pitch: 0.68, zoom: 0.65 }],
    ['blue-heron', { name: 'Blue Heron Lake', x: -6110, z: 1609, yaw: -1.22, pitch: 1.06, zoom: 1.07 }],
    [
      'strawberry-hill',
      { name: 'Strawberry Hill bridge', x: -6278.15, z: 1716.71, yaw: -1.51, pitch: -0.095, zoom: 0 },
    ],
    ['spreckels', { name: 'Spreckels Lake', x: -7740, z: 1200, yaw: -1.54, pitch: 0.02, zoom: 0 }],
    [
      'merced',
      { name: 'Lake Merced & Harding Park', x: -8398, z: 6580, yaw: -2.98, pitch: 1.21, zoom: 1.42 },
    ],
    [
      'boathouse',
      {
        name: 'Pacific Rowing Club',
        x: boatView[0],
        z: boatView[2],
        yaw: boatHeading,
        pitch: 0.077,
        zoom: 0,
      },
    ],
    ['mclaren', { name: 'John McLaren Park', x: -2148, z: 7882, yaw: 1.67, pitch: 0.97, zoom: 1.384 }],
    ['glen-canyon', { name: 'Glen Canyon Park', x: -3736, z: 5330, yaw: -1.84, pitch: 0.81, zoom: 1.15 }],
    ['buena-vista', { name: 'Buena Vista Park', x: -3235, z: 2081, yaw: -0.84, pitch: 0.9, zoom: 1.05 }],
    ['mount-davidson-cross', { name: 'Mount Davidson Cross', x: -4871.7, z: 5262.4, yaw: -2.832, pitch: 0.36, zoom: 0 }],
    ['mount-davidson', { name: 'Mount Davidson', x: -4894, z: 5255, yaw: -2.63, pitch: 0.54, zoom: 0.47 }],
    ['stern-grove', { name: 'Stern Grove', x: -7054, z: 5172, yaw: 2.9, pitch: 0.9, zoom: 1.09 }],
    ['la-grande', { name: 'La Grande Tank', x: -2539, z: 7338, yaw: 0.18, pitch: 0.37, zoom: 0 }],
    ['bernal-heights', { name: 'Bernal Heights Park', x: -1370, z: 5308, yaw: 0.02, pitch: 0.81, zoom: 1.055 }],
    ['bernal-summit', { name: 'Bernal Heights · Summit', x: -1359, z: 5308, yaw: -1.45, pitch: 0.21, zoom: 0 }],
    ['mount-sutro', { name: 'Mount Sutro', x: -5011, z: 3124, yaw: 0.02, pitch: 0.8, zoom: 1.24 }],
    ['sutro-trail', { name: 'Mount Sutro · Historic Trail', x: -4945, z: 3236, yaw: -1.68, pitch: 0.08, zoom: 0 }],
    ['sutro', { name: 'Sutro Tower', x: -4441, z: 3399, yaw: 1.53, pitch: 0.68, zoom: 1.1 }],
    ['stonestown', { name: 'Stonestown Galleria', x: -6948, z: 6105, yaw: -2.94, pitch: 0.67, zoom: 0.688 }],
    ['hallidie', { name: 'Hallidie Plaza', x: -7, z: 836.39, yaw: 2.51659, pitch: -0.18, zoom: 0 }],
    [
      'turnaround',
      { name: 'Powell cable car turnaround', x: 0.25, z: 836, yaw: -1.44, pitch: 0.02, zoom: 0 },
    ],
    ['beale-plaza', { name: '50 Beale Street Plaza', x: 1055, z: 228, yaw: -2.2, pitch: 0.04, zoom: 0 }],
    ['salesforce-park', { name: 'Salesforce Park', x: 1021, z: 491, yaw: -2.19, pitch: 1.05, zoom: 0.86 }],
    [
      'transbay-hall',
      { name: 'Transit Center · Fremont Street', x: 1080, z: 376, yaw: 0.935, pitch: 0.212, zoom: 0 },
    ],
    [
      'moscone-west',
      {
        name: 'Moscone West · Fourth & Howard',
        x: 406.99,
        z: 1053.58,
        yaw: -3.0436,
        pitch: 0.5535,
        zoom: 0.618,
      },
    ],
    [
      'moscone-south',
      { name: 'Moscone South · Howard Street', x: 503.83, z: 967.37, yaw: 0.4079, pitch: 0.1888, zoom: 0.0 },
    ],
    [
      'howard-bridges',
      { name: 'Howard Street bridges', x: 507.41, z: 980.83, yaw: -0.6126, pitch: 0.6605, zoom: 0.577 },
    ],
    [
      'howard-walk',
      { name: 'Howard Street · east bridge', x: 500.12, z: 986.11, yaw: -0.646, pitch: 0.0753, zoom: 0.0 },
    ],
    [
      'creativity',
      { name: 'Children’s Creativity Museum', x: 504.99, z: 1054.2, yaw: 0.039, pitch: 0.7056, zoom: 0.527 },
    ],
    [
      'carousel',
      { name: 'LeRoy King Carousel', x: 435.23, z: 1051.65, yaw: -0.0286, pitch: 0.1152, zoom: 0.0 },
    ],
    [
      'sfmoma',
      { name: 'SFMOMA · Third Street', x: 584.98, z: 813.49, yaw: -0.9974, pitch: 0.6025, zoom: 0.48 },
    ],
    [
      'sfmoma-oculus',
      { name: 'SFMOMA · brick entrance', x: 564.15, z: 827.34, yaw: -0.6269, pitch: 0.3034, zoom: 0.0 },
    ],
    [
      'sfmoma-east',
      { name: 'SFMOMA · Howard Street', x: 690.5, z: 843.23, yaw: -2.9589, pitch: 0.4841, zoom: 0.427 },
    ],
    [
      'minna',
      { name: 'Minna Street · Fifth to Mary', x: 105, z: 1115, yaw: 2.5161, pitch: 0.008, zoom: 0.0 },
    ],
    ['ross-alley', { name: 'Ross Alley', x: 217, z: -391, yaw: 1.577, pitch: 0.043, zoom: 0.0 }],
    [
      'broadway-east',
      { name: 'Broadway Tunnel · Chinatown', x: -34, z: -602, yaw: 3.057, pitch: 0.2161, zoom: 0.182 },
    ],
    [
      'broadway-west',
      { name: 'Broadway Tunnel · Russian Hill', x: -757, z: -595, yaw: 0.0, pitch: 0.251, zoom: 0.232 },
    ],
    [
      'four-blocks',
      { name: 'Embarcadero Center · four towers', x: 1031, z: -165, yaw: 2.3727, pitch: 0.5587, zoom: 1.1 },
    ],
    [
      'commercial-walk',
      { name: 'Commercial Street · west entrance', x: 770, z: -155, yaw: -0.0127, pitch: 0.0934, zoom: 0.0 },
    ],
    [
      'front-link',
      { name: 'Front Street · promenade', x: 926, z: -155.8, yaw: 0.0715, pitch: 0.1024, zoom: 0.0 },
    ],
    [
      'davis-link',
      { name: 'Davis Street · lower level', x: 1031, z: -180, yaw: 1.5708, pitch: 0.108, zoom: 0.0 },
    ],
    [
      'drumm-link',
      { name: 'Drumm Street · east crossing', x: 1138, z: -179, yaw: 1.6345, pitch: 0.9719, zoom: 0.456 },
    ],
    [
      'portsmouth',
      { name: 'Kearny Street · Portsmouth Square', x: 423, z: -269, yaw: -0.48, pitch: 0.6696, zoom: 0.577 },
    ],
    [
      'park-tower',
      { name: 'Park Tower · Beale Street', x: 1225, z: 372, yaw: -2.8066, pitch: 0.88, zoom: 1.086 },
    ],
    [
      'saint-george',
      { name: 'Saint George Alley', x: 394.3, z: 116, yaw: 1.5687, pitch: -0.0017, zoom: 0.0 },
    ],
    ['decker', { name: 'Decker Alley', x: -206, z: 1783, yaw: -0.7419, pitch: 0.7103, zoom: 0.28 }],
    [
      'grove-block',
      { name: 'Grove Street · Opera House', x: -1291, z: 1364, yaw: 0.0, pitch: 0.0788, zoom: 0.0 },
    ],
    [
      'webster-bridge',
      { name: 'Webster Street · Japan Center', x: -2052, z: 424, yaw: 1.3734, pitch: 0.1013, zoom: 0.0 },
    ],
    ['cottage-row', { name: 'Cottage Row', x: -2106, z: 310, yaw: -1.5708, pitch: 0.1445, zoom: 0.0 }],
    [
      'long-bridge',
      { name: 'Long Bridge Street · Mission Bay', x: 902, z: 2528, yaw: -0.9299, pitch: 0.8902, zoom: 0.771 },
    ],
    [
      'campus-path',
      { name: 'City College · Wellness Center', x: -4762, z: 6987, yaw: -1.0204, pitch: 0.6387, zoom: 0.597 },
    ],
    [
      'winston',
      { name: 'Winston Drive · west portal', x: -7129, z: 6170, yaw: 0.155, pitch: 0.0438, zoom: 0.0 },
    ],
    [
      'winston-east',
      { name: 'Winston Drive · east portal', x: -7016, z: 6186, yaw: -2.9442, pitch: 0.0028, zoom: 0.0 },
    ],
    ['toll-plaza', { name: 'Golden Gate · toll plaza', x: -5533, z: -2602, yaw: 0.9330, pitch: 0.5910, zoom: 0.463 }],
    ['toll-lanes', { name: 'Golden Gate · southbound lanes', x: -5536, z: -2611, yaw: 1.0122, pitch: 0.0458, zoom: 0.000 }],
    ['bridge-patrol', { name: 'Bridge Patrol', x: -5512, z: -2534, yaw: -2.2502, pitch: 0.4784, zoom: 0.392 }],
    ['toll-tunnel', { name: 'Toll Plaza Tunnel', x: -5456, z: -2605, yaw: 2.5930, pitch: -0.0106, zoom: 0.000 }],
    ['presidio-interchange', { name: 'Golden Gate · US 101 and Highway 1', x: -5075, z: -2050, yaw: 1.805, pitch: 0.68, zoom: 0.81 }],
    ['presidio-viaduct', { name: 'Presidio Viaduct', x: -4870, z: -1947, yaw: -2.58, pitch: 0.33, zoom: 0.54 }],
    ['nineteenth-exit', { name: '19th Avenue exit', x: -5350, z: -2307, yaw: .992, pitch: .025, zoom: 0 }],
    ['park-presidio', { name: 'Park Presidio Boulevard', x: -5658, z: 0, yaw: 1.673, pitch: 0.03, zoom: 0 }],
    ['old-st-marys', { name: 'Old St. Mary’s Cathedral', x: 306.8, z: 9.4, yaw: -1.535, pitch: 0.44, zoom: 0 }],
    ['grant-avenue', { name: 'Grant Avenue · Chinatown', x: 288.4, z: -4.6, yaw: -1.59, pitch: 0.35, zoom: 0 }],
    ['townsend-yard', { name: 'Caltrain yard · Townsend Street', x: 844, z: 1928, yaw: 0.75, pitch: 0.03, zoom: 0 }],
    ['sun-sing', { name: 'Sun Sing · Grant Avenue', x: 291.1, z: -439.1, yaw: 3.06, pitch: 0.22, zoom: 0 }],
    ['internet-archive', { name: 'Internet Archive · 300 Funston', x: -5633, z: 196.64, yaw: 0.103, pitch: 0.31, zoom: 0 }],
    ['macarthur-north', { name: 'MacArthur Tunnel · toward 19th Avenue', x: -5173, z: -1336, yaw: 1.744, pitch: .035, zoom: 0 }],
    ['macarthur-south', { name: 'MacArthur Tunnel · toward Golden Gate Bridge', x: -5251, z: -848, yaw: -1.398, pitch: -.025, zoom: 0 }],
    ['battery-tunnel', { name: 'Battery Tunnel · Presidio Parkway', x: -4702, z: -1875, yaw: .4, pitch: .04, zoom: 0 }],
    ['main-post-tunnel', { name: 'Main Post Tunnel · US 101', x: -4076, z: -1813, yaw: -.19, pitch: .03, zoom: 0 }],
    ['girard', { name: 'Presidio Parkway · Girard Road', x: -3536, z: -1780, yaw: -1.8816, pitch: 0.6795, zoom: 0.661 }],
    ['girard-under', { name: 'Girard Road · under US 101', x: -3522, z: -1805, yaw: -0.5494, pitch: 0.0397, zoom: 0.000 }],
    ['girard-exit', { name: 'US 101 · Marina Boulevard ramps', x: -3454, z: -1832, yaw: 2.5329, pitch: 0.5738, zoom: 0.486 }],
    ['macalla', { name: 'Macalla Road · bend', x: 3837, z: -1560, yaw: 0.5962, pitch: 0.1415, zoom: 0.000 }],
    ['healy', { name: 'Healy Avenue · east bend', x: 4522, z: -1612, yaw: -2.6779, pitch: 0.4725, zoom: 0.257 }],
    ['potrero-eve', { name: 'EVE Community Village', x: 314, z: 4581, yaw: -2.3019, pitch: 0.5467, zoom: 0.563 }],
    ['arkansas', { name: 'Arkansas Street · service drive', x: 312, z: 4611, yaw: -1.5084, pitch: 0.1636, zoom: 0.000 }],
    ['memory-lane', { name: 'Memory Lane · Fairfax Avenue', x: 1657, z: 6651, yaw: -0.4354, pitch: 0.7326, zoom: 0.631 }],
    ['memory-north', { name: 'Hunters View · north block', x: 1671, z: 6576, yaw: 0.7153, pitch: 0.3113, zoom: 0.269 }],
    ['memory-south', { name: 'Hunters View · south block', x: 1649, z: 6700, yaw: -1.4869, pitch: 0.4734, zoom: 0.404 }],
    ['pier-96', { name: 'Pier 96 · Amador gate', x: 2316, z: 6152, yaw: -1.5143, pitch: 0.5562, zoom: 0.306 }],
    ['medical-center', { name: 'Medical Center Way', x: -4636, z: 2601, yaw: 2.4009, pitch: 0.1285, zoom: 0.000 }],
    ['connecticut', { name: 'Connecticut Street', x: 495, z: 3467, yaw: 1.6539, pitch: 0.1151, zoom: 0.000 }],
    ['kirkwood', { name: 'Kirkwood Avenue · Rankin Street', x: 269, z: 5712, yaw: 0.8023, pitch: -0.0007, zoom: 0.000 }],
    ['cooper-alley', { name: 'Cooper Alley', x: 358.1, z: -367, yaw: -1.5658, pitch: -0.007, zoom: 0.0 }],
    ['zeno', { name: 'Zeno Place', x: 1317, z: 642, yaw: 0.9346, pitch: 0.0291, zoom: 0.0 }],
    [
      'filbert-west',
      { name: 'Filbert Steps · Pioneer Park', x: 440, z: -1017.3, yaw: 0.01, pitch: 0.22, zoom: 0.0 },
    ],
    [
      'filbert-steps',
      { name: 'Filbert Steps · gardens', x: 646, z: -1027.7, yaw: -3.1249, pitch: 0.22, zoom: 0.0 },
    ],
    [
      'filbert-bend',
      { name: 'Filbert Steps · lower turn', x: 665, z: -1027, yaw: -2.8083, pitch: 0.592, zoom: 0.326 },
    ],
    ['greenwich-steps', { name: 'Greenwich Steps', x: 596, z: -1124, yaw: 3.1416, pitch: 0.22, zoom: 0.0 }],
    [
      'greenwich-bend',
      { name: 'Greenwich Steps · east landing', x: 660, z: -1129, yaw: -2.7283, pitch: 0.6046, zoom: 0.354 },
    ],
    [
      'fort-mason-lanes',
      { name: 'Fort Mason · service lanes', x: -1255.5, z: -1633, yaw: -2.1157, pitch: 0.9262, zoom: 0.695 },
    ],
    ['birmingham', { name: 'Birmingham Road', x: -3459, z: -1662, yaw: -1.0089, pitch: 0.8724, zoom: 0.594 }],
    ['catherine', { name: 'Catherine Court', x: -1441, z: 3571.1, yaw: 0.0861, pitch: 0.01, zoom: 0.0 }],
    [
      'treat-end',
      { name: 'Treat Avenue · Mistral Street', x: -953, z: 3449, yaw: 2.4669, pitch: 0.9371, zoom: 0.427 },
    ],
    ['vulcan', { name: 'Vulcan Stairway', x: -3221, z: 2694.5, yaw: -2.9655, pitch: 0.22, zoom: 0.0 }],
    ['monument-way', { name: 'Monument Way', x: -3761, z: 2756, yaw: -3.0073, pitch: 0.9659, zoom: 0.4 }],
    [
      'copper-alley',
      { name: 'Copper Alley', x: -3642.4, z: 3387.4, yaw: -0.6261, pitch: -0.0968, zoom: 0.0 },
    ],
    ['lamson', { name: 'Lamson Lane', x: -3263.5, z: 3142, yaw: -1.4978, pitch: -0.2164, zoom: 0.0 }],
    ['ohlone', { name: 'Ohlone Way', x: -3239, z: 5774, yaw: 0.0526, pitch: 0.8725, zoom: 0.651 }],
    ['hamerton', { name: 'Hamerton Avenue', x: -3483, z: 5955, yaw: 1.9513, pitch: 0.22, zoom: 0.0 }],
    ['ingleside-path', { name: 'Ingleside Path', x: -5897, z: 6575, yaw: -0.9391, pitch: 0.0899, zoom: 0.0 }],
    [
      'parkmerced-approach',
      { name: 'Parkmerced · service drive', x: -6956, z: 7187, yaw: 1.2341, pitch: 0.9712, zoom: 0.43 },
    ],
    [
      'tiled-steps',
      { name: '16th Avenue Tiled Steps', x: -6231.5, z: 3028.6, yaw: 0.1063, pitch: 0.22, zoom: 0.0 },
    ],
    [
      'moraga-walk',
      { name: 'Moraga Street · 7th to 8th', x: -5405, z: 3104, yaw: 1.2068, pitch: 0.8643, zoom: 0.489 },
    ],
    [
      'park-golf',
      {
        name: 'Golden Gate Park · golf course drive',
        x: -8945,
        z: 1132,
        yaw: 1.916,
        pitch: 0.7765,
        zoom: 0.607,
      },
    ],
    ['hyde-pier', { name: 'Hyde Street Pier', x: -735, z: -1887, yaw: -0.2729, pitch: 0.69, zoom: 0.877 }],
    [
      'hyde-gate',
      { name: 'Hyde · museum approach', x: -735, z: -1884, yaw: -1.5708, pitch: -0.03, zoom: 0.0 },
    ],
    [
      'jones-wharf',
      { name: 'Jones at Jefferson', x: -441, z: -1864, yaw: -2.3342, pitch: 0.7026, zoom: 0.58 },
    ],
    [
      'pier-47',
      { name: 'Pier 47 · Al Scoma Way', x: -465, z: -1917, yaw: -1.8119, pitch: 0.68, zoom: 0.852 },
    ],
    [
      'scoma-walk',
      { name: 'Pier 47 · waterside path', x: -521, z: -1974, yaw: -0.7291, pitch: 0.4453, zoom: 0.375 },
    ],
    [
      'pier-45',
      { name: 'Pier 45 · sheds and apron', x: -435, z: -2108, yaw: -2.1619, pitch: 0.6122, zoom: 0.897 },
    ],
    ['pampanito', { name: 'USS Pampanito', x: -295, z: -2019, yaw: 2.559, pitch: 0.408, zoom: 0.358 }],
    [
      'hyde-harbor',
      { name: 'Hyde Street Harbor', x: -735, z: -1887, yaw: 2.2448, pitch: 0.5937, zoom: 0.676 },
    ],
    ['edgardo', { name: 'Edgardo Place', x: 277, z: -1196, yaw: -3.1241, pitch: -0.0344, zoom: 0.0 }],
    ['reno-stairs', { name: 'Reno Place steps', x: 459, z: -812, yaw: 1.5486, pitch: 0.8175, zoom: 0.375 }],
    ['san-antonio', { name: 'San Antonio Place', x: 409, z: -766, yaw: -2.6422, pitch: 1.181, zoom: 0.427 }],
    ['redfield', { name: 'Redfield Alley', x: -347, z: -985, yaw: 0.4266, pitch: 1.2875, zoom: 0.502 }],
    ['attridge', { name: 'Attridge Alley', x: -474, z: -1032, yaw: -1.8805, pitch: 1.1325, zoom: 0.408 }],
    ['houston-steps', { name: 'Houston Street steps', x: -437, z: -1395, yaw: 0.0, pitch: -0.22, zoom: 0.0 }],
    ['goldberg', { name: 'Goldberg Lane', x: -2163, z: -191, yaw: 1.5708, pitch: 1.1354, zoom: 0.354 }],
    [
      'broderick',
      { name: 'Broderick · winding drive', x: -2939, z: -625, yaw: -1.7154, pitch: 0.8264, zoom: 0.591 },
    ],
    [
      'locust',
      { name: 'Locust · California Street passage', x: -3799, z: 9, yaw: 1.5708, pitch: -0.001, zoom: 0.0 },
    ],
    [
      'pacific-ave',
      { name: 'Pacific at Locust', x: -3880, z: -474, yaw: -1.4056, pitch: 1.1638, zoom: 0.628 },
    ],
    [
      'thomas-ave',
      { name: 'Presidio · Thomas Avenue', x: -4545, z: -1102, yaw: -2.1056, pitch: 0.7471, zoom: 0.729 },
    ],
    ['pinar', { name: 'Pinar Lane', x: -3035, z: 853, yaw: -0.0713, pitch: 1.2127, zoom: 0.476 }],
    ['vista-steps', { name: 'Vista Lane steps', x: -3845, z: 3828, yaw: 1.5375, pitch: 0.9446, zoom: 0.502 }],
    [
      'glen-walk',
      { name: 'Glen Park · Chenery footpath', x: -3077, z: 5945, yaw: -1.2737, pitch: 1.0484, zoom: 0.521 },
    ],
    [
      'west-access',
      { name: 'West Access Road', x: -2507, z: 8492, yaw: -2.8753, pitch: 0.9179, zoom: 0.718 },
    ],
    [
      'sunnydale',
      { name: 'Sunnydale · Santos Street', x: -2159, z: 8594, yaw: 0.5233, pitch: 0.8, zoom: 1.044 },
    ],
    [
      'sunnydale-hub',
      { name: 'The Hub at Sunnydale', x: -2052, z: 8652, yaw: -0.8669, pitch: 0.6042, zoom: 0.375 },
    ],
    ['amani', { name: 'Amani and Nia', x: -2046, z: 8655, yaw: 2.8623, pitch: 0.6499, zoom: 0.56 }],
    [
      'malosi',
      { name: '290 Malosi · Sunrise Way', x: -2214, z: 8827, yaw: -0.5942, pitch: 0.6031, zoom: 0.618 },
    ],
    ['golden-gate', { name: 'Golden Gate Bridge', x: -5487, z: -2799, yaw: -2.471, pitch: 0.53, zoom: 1.26 }],
    [
      'gate-approach',
      { name: 'US 101 · south approach', x: -5568, z: -2679, yaw: -2.1214, pitch: 0.76, zoom: 0.834 },
    ],
    ['fort-arch', { name: 'Fort Point Arch', x: -5552, z: -2937, yaw: 3.0389, pitch: 0.68, zoom: 0.656 }],
    ['fort-point', { name: 'Fort Point', x: -5567, z: -2937, yaw: -2.4347, pitch: 0.76, zoom: 0.512 }],
    [
      'sally-port',
      { name: 'Fort Point · sally port', x: -5566, z: -2935, yaw: -2.0344, pitch: 0.1748, zoom: 0.0 },
    ],
    [
      'fort-court',
      { name: 'Fort Point · parade ground', x: -5578, z: -2961, yaw: -2.3162, pitch: 0.2786, zoom: 0.0 },
    ],
    ['fort-light', { name: 'Fort Point Light', x: -5590, z: -2970, yaw: 2.7468, pitch: 0.58, zoom: 0.375 }],
    [
      'marine-drive',
      { name: 'Marine Drive · turnaround', x: -5537, z: -2915, yaw: -2.3778, pitch: 0.5254, zoom: 0.411 },
    ],
    ['pier-70', { name: 'Pier 70 · shipyard', x: 1634, z: 4052, yaw: -2.352, pitch: 0.86, zoom: 1.086 }],
    [
      'loft-roof',
      { name: 'Building 12 · roof monitors', x: 1637, z: 4025, yaw: -2.5899, pitch: 0.425, zoom: 0.48 },
    ],
    [
      'loft-entry',
      { name: 'Building 12 · Maryland entrance', x: 1642, z: 4017, yaw: -2.433, pitch: 0.22, zoom: 0.0 },
    ],
    [
      'frame-15',
      { name: '22nd Street · Building 15', x: 1524, z: 4044, yaw: 0.0535, pitch: 0.094, zoom: 0.0 },
    ],
    [
      'shops-21',
      { name: '21st Street · west workshops', x: 1450, z: 3899, yaw: -2.0257, pitch: 0.5004, zoom: 0.408 },
    ],
    [
      'iron-works',
      { name: '20th Street · machine shop', x: 1503, z: 3762, yaw: 0.7157, pitch: 0.4834, zoom: 0.438 },
    ],
    [
      'maryland',
      { name: 'Maryland Street · north approach', x: 1655, z: 3804, yaw: 1.6695, pitch: 0.016, zoom: 0.0 },
    ],
    [
      'louisiana',
      {
        name: 'Louisiana Street · brick and concrete',
        x: 1543,
        z: 3909,
        yaw: 0.6018,
        pitch: 0.4203,
        zoom: 0.362,
      },
    ],
    ['crane-cove', { name: 'Crane Cove Park', x: 1411, z: 3522, yaw: 2.8128, pitch: 0.5891, zoom: 0.683 }],
    [
      'keel-park',
      { name: 'Slipway 4 · Keel Park', x: 1402, z: 3595, yaw: -1.0197, pitch: 0.0111, zoom: 0.0 },
    ],
    ['crane-beach', { name: 'Crane Cove Beach', x: 1408, z: 3430, yaw: 0.7188, pitch: 0.078, zoom: 0.0 }],
    [
      'station-a',
      { name: 'Georgia Lane · Station A', x: 1473, z: 4249, yaw: -0.6066, pitch: 0.6136, zoom: 0.506 },
    ],
    [
      'sophie-maxwell',
      { name: 'Sophie Maxwell Building', x: 1621, z: 4227, yaw: 2.53, pitch: 0.4719, zoom: 0.375 },
    ],
    [
      'power-stack',
      { name: 'Potrero Power Station · stack', x: 1681, z: 4348, yaw: -0.764, pitch: 0.3909, zoom: 0.58 },
    ],
    ['yerba-gardens', { name: 'Yerba Buena Gardens', x: 445, z: 894, yaw: 0.872, pitch: 0.88, zoom: 0.735 }],
    ['mlk-memorial', { name: 'MLK Memorial waterfall', x: 456, z: 889, yaw: 0.91, pitch: 0.047, zoom: 0 }],
    ['union-square', { name: 'Union Square', x: 70, z: 487, yaw: -1.81, pitch: 0.95, zoom: 0.59 }],
    ['dewey', { name: 'Dewey Monument', x: 73, z: 505, yaw: -1.602, pitch: 0.39, zoom: 0 }],
    ['civic-plaza', { name: 'Civic Center Plaza', x: -958, z: 1260, yaw: -2.62, pitch: 0.723, zoom: 0.675 }],
    [
      'city-hall',
      { name: 'San Francisco City Hall', x: -1021, z: 1259, yaw: -2.71, pitch: 0.52, zoom: 0.568 },
    ],
    [
      'city-hall-steps',
      { name: 'City Hall · Polk Street', x: -945, z: 1260, yaw: Math.PI, pitch: 0.23, zoom: 0 },
    ],
    [
      'stockton-crossing',
      { name: 'Stockton & O’Farrell', x: 146, z: 633, yaw: -Math.PI / 2, pitch: 1.53, zoom: 0.305 },
    ],
    [
      'hyde-lombard',
      { name: 'Hyde & Lombard', x: -735, z: -1235, yaw: -Math.PI / 2, pitch: 1.47, zoom: 0.316 },
    ],
    ['cathedral', { name: 'St. Mary’s Cathedral', x: -1546, z: 588, yaw: 2.225, pitch: 0.696, zoom: 0.642 }],
    [
      'geary-plaza',
      { name: 'Cathedral · Geary approach', x: -1546, z: 540, yaw: Math.PI / 2, pitch: 0.345, zoom: 0 },
    ],
    [
      'peace-plaza',
      { name: 'Japantown Peace Plaza', x: -1910, z: 465, yaw: 2.118, pitch: 0.92, zoom: 0.404 },
    ],
    [
      'peace-pagoda',
      { name: 'Peace Pagoda · Post Street', x: -1907, z: 445, yaw: 1.951, pitch: 0.355, zoom: 0 },
    ],
    ['music-concourse', { name: 'Music Concourse', x: -5431, z: 1527, yaw: 2.57, pitch: 0.83, zoom: 0.994 }],
    ['de-young', { name: 'de Young Museum', x: -5500, z: 1459, yaw: -2.46, pitch: 0.75, zoom: 0.693 }],
    [
      'hamon-tower',
      { name: 'Hamon Observation Tower', x: -5450, z: 1362, yaw: 2.949, pitch: 0.426, zoom: 0 },
    ],
    [
      'living-roof',
      { name: 'California Academy of Sciences', x: -5374, z: 1592, yaw: 1.04, pitch: 0.94, zoom: 0.701 },
    ],
    [
      'bandshell',
      { name: 'Spreckels Temple of Music', x: -5501, z: 1571, yaw: 2.571, pitch: 0.093, zoom: 0 },
    ],
    ['downtown', { name: 'Downtown skyline', x: 822, z: 180, yaw: -0.29, pitch: 0.47, zoom: 1.125 }],
    ['coit', { name: 'Coit Tower', x: 464, z: -1137, yaw: 1.433, pitch: 0.455, zoom: 0 }],
    [
      'saints-peter-paul',
      { name: 'Saints Peter and Paul Church', x: 77, z: -1000, yaw: -1.571, pitch: 0.5, zoom: 0 },
    ],
    [
      'palace',
      {
        name: 'Palace of Fine Arts',
        x: palaceView[0],
        z: palaceView[1],
        yaw: Math.PI,
        pitch: 0.139,
        zoom: 0,
      },
    ],
    ['salesforce', { name: 'Salesforce Tower', x: 1094, z: 319, yaw: 2.175, pitch: 0.812, zoom: 0 }],
    ['transamerica', { name: 'Transamerica Pyramid', x: 569, z: -315, yaw: 0.967, pitch: 0.82, zoom: 0 }],
  ])
  const travel = async (
    x: number,
    z: number,
    yaw?: number,
    id?: string,
    descend = false,
    viewPitch?: number,
    facing?: string,
  ) => {
    subway.reset()
    const request = ++seq
    pressed.clear()
    photos.close()
    loadingPlace = true
    el('walk-error').textContent = 'Loading nearby blocks…'
    el('edge').hidden = false
    el('edge').textContent = 'Loading nearby blocks…'
    try {
      const bearing = await world.arrive(x, z, !!id || descend || viewPitch !== undefined, facing)
      if (request !== seq || bearing === undefined) return
      map.dialog.close()
      stop()
      heading = yaw ?? bearing
      const place = landmarks.get(id ?? '')
      pitch =
        viewPitch ??
        (id?.startsWith('station-')
          ? 0.02
          : place?.zoom
            ? 0.08
            : (place?.pitch ?? (id && id !== 'return' ? 0.25 : 0.056)))
      flight = undefined
      landing = descend
      target = 0
      if (!descend) zoom = 0
      else {
        x = player.position.x
        z = player.position.z
      }
      if (place?.zoom) {
        aerial(place.zoom)
        zoom = target
        angle = place.pitch
        if (id === 'mount-sutro' || id === 'golden-gate-park' || id === 'treasure-island' || id === 'west-span')
          flight = player.position.clone()
      }
      hints()
      history.replaceState(
        null,
        '',
        place || id?.startsWith('station-')
          ? '#' + id
          : id && id !== 'return'
            ? '#wall-' + id
            : '#walk-' + Math.round(x) + '_' + Math.round(z) + (facing ? '_' + facing : ''),
      )
      el('walk-error').textContent = ''
    } catch (e) {
      if (request !== seq) return
      el('walk-error').textContent = e instanceof Error ? e.message : 'Choose a nearby street'
      el('edge').textContent = el('walk-error').textContent
    } finally {
      if (request === seq) {
        loadingPlace = false
        el('edge').hidden = !(descend && flight)
      }
    }
  }
  const changeAltitude = (t: number) => {
    if (loadingPlace || subway.active || subway.frozen) return
    if (!t && flight) {
      void travel(flight.x, flight.z, orbit, undefined, true)
      return
    }
    aerial(t)
  }
  subway.onExit = ({ site, door }) => {
    const point = outside(door, 1.55)
    void travel(
      point.x,
      point.z,
      door.angle + Math.PI,
      'station-' + site.id + (door.kind === 'lift' ? '-lift' : ''),
    )
  }
  const visitStation = (hash: string) => {
    const site = stations.find((s) => hash === 'station-' + s.id || hash === 'station-' + s.id + '-lift')
    if (!site) return false
    const door = hash.endsWith('-lift') ? site.doors.find((d) => d.kind === 'lift')! : site.doors[0]
    const { x, z } = outside(door)
    void travel(x, z, door.angle, hash)
    return true
  }
  for (const site of stations) {
    const option = document.createElement('option')
    option.value = 'station-' + site.id
    option.textContent = site.name + ' · ' + agency(site)
    el('station-select').append(option)
  }
  const selectStation = () => (el('station-select') as HTMLSelectElement).value
  el('visit-stairs').onclick = () => visitStation(selectStation())
  el('visit-lift').onclick = () => visitStation(selectStation() + '-lift')
  map.onWalk = travel
  map.onBike = async (point) => {
    const request = seq + 1
    await travel(...point)
    if (request !== seq || map.dialog.open) return
    const rack = world.bikeCurb(point)
    if (rack) {
      heading = Math.atan2(rack.z - player.position.z, rack.x - player.position.x)
      pitch = -0.13
    }
  }
  const visitLandmark = (id: string) => {
    const place = landmarks.get(id)!
    void travel(place.x, place.z, place.yaw, id)
  }
  const places: [string, number, number, (() => void)?][] = [
    ...Array.from(landmarks, ([id, place]): [string, number, number, () => void] => [
      place.name,
      place.x,
      place.z,
      () => visitLandmark(id),
    ]),
    ['Mission · 16th Street', -1389, 2797],
    ['Castro', -2782, 2852],
    ['4th & King · Caltrain', 949, 1894],
    ['Outer Richmond', -7431, 384],
    ['North Beach', 179, -1388],
  ]
  for (const [name, x, z, visitPlace] of places) {
    const link = document.createElement('button')
    link.textContent = name
    link.onclick = visitPlace ?? (() => void travel(x, z))
    el('destinations').append(link)
  }
  let photoIndex = 0
  el('discover').onclick = () => {
    const next = photosList[photoIndex++ % photosList.length]
    if (next) void travel(next.x, next.z, next.yaw, next.key)
  }
  map.onFollow = (id) => {
    if (id.startsWith('air-')) return
    subway.reset()
    seq++
    world.cancel()
    loadingPlace = false
    pressed.clear()
    map.dialog.close()
    photos.close()
    if (locked()) document.exitPointerLock()
    street.focus = id
    street.set(traffic.samples, true)
    transitView = !!street.followed
    flight = undefined
    landing = false
    el('edge').hidden = true
    target = zoom = 0
  }
  const endFollow = () => {
    if (!transitView || loadingPlace) return
    void travel(player.position.x, player.position.z, heading, 'return')
  }
  el('tracking').onclick = endFollow
  el('explore').onclick = () => {
    photos.close()
    pressed.clear()
    map.toggle(true)
  }

  const compare = () => {
    if (
      subway.active ||
      subway.frozen ||
      flight ||
      transitView ||
      !world.terrain.district(player.position.x, player.position.z)
    )
      return
    if (target > 0 || zoom > 0) {
      aerial(0)
      zoom = 0
    }
    pressed.clear()
    void photos.toggle(player.position.x, player.position.z)
  }
  const trafficMap = () => {
    photos.close()
    pressed.clear()
    traffic.map.toggle()
  }
  el('open-traffic').onclick = trafficMap
  const visit = (place: string) => {
    const view = views.get(place)
    if (!view) return
    subway.reset()
    seq++
    world.cancel()
    stop()
    loadingPlace = false
    flight = undefined
    landing = false
    el('edge').hidden = true
    const [x, z, yaw, tilt] = view
    pressed.clear()
    heading = yaw
    pitch = tilt
    zoom = 0
    aerial(0)
    player.spawn(x, z)
  }
  const home = () => visit('powell')
  const audit = oceanAudit(({ x, z, yaw, pitch }) => void travel(x, z, yaw, undefined, false, pitch))
  const review = (id?: string, view?: string) => {
    drag = false
    pressed.clear()
    if (locked()) document.exitPointerLock()
    if (map.dialog.open) map.dialog.close()
    photos.close()
    void audit.open(id, view)
  }
  const fromLink = () => {
    const hash = location.hash.slice(1)
    const building = hash.match(/^building-(\d{7}|unity)(?:-([a-z]+))?$/)
    if (building) return review(building[1], building[2])
    if (audit.dialog.open) audit.close()
    if (visitStation(hash)) return
    if (landmarks.has(hash)) return visitLandmark(hash)
    if (hash === 'city') {
      subway.reset()
      map.dialog.close()
      stop()
      if (world.overview && target < 1.23) el('city-view').click()
      return
    }
    if (hash === 'explore' || hash === 'traffic') {
      if (map.dialog.open) map.dialog.close()
      photos.close()
      pressed.clear()
      map.toggle(hash === 'explore')
      return
    }
    if (map.dialog.open) map.dialog.close()
    const shot = photosList.find((p) => 'wall-' + p.key === hash)
    if (shot) return void travel(shot.x, shot.z, shot.yaw, shot.key)
    const view = hash.match(/^audit-(-?\d+)_(-?\d+)$/)
    if (view) {
      const x = Number(view[1]),
        z = Number(view[2])
      if (Math.abs(x) > 10000 || Math.abs(z) > 10000) return
      subway.reset()
      world.cancel()
      seq++
      stop()
      loadingPlace = false
      el('edge').hidden = true
      pressed.clear()
      landing = false
      aerial(0.85)
      zoom = target
      angle = 1.28
      orbit = -1.407
      flight = new T.Vector3(x, Math.max(0, player.at(x, z)) + 0.88, z)
      return
    }
    const match = hash.match(/^walk-(-?\d+)_(-?\d+)(?:_(\d{7}))?$/)
    if (match) {
      // Keep the rose window on Judah and the uphill Pacheco roofs in view from the street.
      const tilt = match[3] === '0000934' ? 0.45 :
        match[3] === '0081859' || match[3] === '0105934' ? 0.25 : undefined
      return void travel(+match[1], +match[2], undefined, undefined, false, tilt, match[3])
    }
    visit(hash || 'powell')
  }
  window.addEventListener('hashchange', fromLink)

  const toggle = () => changeAltitude(target ? 0 : 0.78)
  const overview = () => {
    if (subway.active || subway.frozen || transitView || !world.overview) return
    if (target > 1.23) changeAltitude(0)
    else {
      aerial(2)
      orbit = -Math.PI / 2 + 0.164123
    }
  }
  el('city-view').onclick = overview
  if (location.hash) fromLink()
  el('toggle').onclick = toggle
  el('home').onclick = home
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || audit.dialog.open || el('conditions').matches(':popover-open')) return
    // Let Escape dismiss the toolbar panel without landing or leaving a vehicle.
    if (e.code === 'Escape' && document.querySelector('#hud :popover-open')) return
    if (e.code === 'KeyB' && !e.repeat && !traffic.map.dialog.open && !subway.frozen) {
      review()
      return
    }
    if (!traffic.map.dialog.open && !loadingPlace && !transitView && !zoom && !target && !photos.open) {
      if (!e.repeat && subway.key(e.code)) {
        e.preventDefault()
        pressed.clear()
        return
      }
      if (subway.frozen) return
    }
    if (e.code === 'KeyG' && !e.repeat) {
      el('explore').click()
      return
    }
    if (e.code === 'KeyT' && !e.repeat) {
      trafficMap()
      return
    }
    if (traffic.map.dialog.open) return
    if (transitView && e.code === 'Escape') {
      endFollow()
      return
    }
    if (transitView && e.code === 'KeyM') return
    if (e.code === 'KeyP' && !e.repeat) {
      compare()
      return
    }
    if (['KeyA', 'KeyW', 'KeyS', 'KeyD'].includes(e.code)) photos.close()
    pressed.add(e.code)
    if (e.repeat) return
    if (e.code === 'KeyM') toggle()
    if (e.code === 'KeyV') overview()
    if (e.code === 'KeyI' && !transitView && !photos.open) {
      const center = flight ?? player.position
      const blend = flight ? 0 : T.MathUtils.smoothstep(zoom, 1.35, 2)
      const x = Math.round(T.MathUtils.lerp(center.x, -2550, blend))
      const z = Math.round(T.MathUtils.lerp(center.z, 2750, blend))
      pressed.clear()
      if (locked()) document.exitPointerLock()
      window.open('./audit/index.html#' + x + '_' + z, '_blank', 'noopener')
    }
    if (e.code === 'KeyR') home()
    if (/^Digit[1-6]$/.test(e.code)) visit([...views.keys()][Number(e.code.slice(-1)) - 1])
    if (e.code === 'Escape') changeAltitude(0)
  })
  window.addEventListener('keyup', (e) => pressed.delete(e.code))
  window.addEventListener('blur', () => {
    pressed.clear()
    drag = false
  })
  document.addEventListener('pointerlockchange', hints)
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      if (transitView) return
      const step = clamp(e.deltaY * (e.deltaMode === 1 ? 0.022 : 0.00145), -0.27, 0.27)
      let t = clamp(target + step, 0, world.overview ? 2 : 1)
      if (step < 0 && t < 0.083) t = 0
      if (!target && t > 0) t = Math.max(0.15, t)
      changeAltitude(t)
    },
    { passive: false },
  )
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || transitView || subway.frozen) return
    if (e.shiftKey && !locked()) {
      const id = pickBuilding(camera, (2 * e.clientX) / innerWidth - 1, 1 - (2 * e.clientY) / innerHeight, [
        ...world.cores,
        ...Array.from(world.loaded.values()).flatMap((tile) => tile.data.b),
      ])
      if (id) {
        if (auditSites.some((site) => site.id === id)) return review(id)
        window.open('./survey.html#building-' + id, '_blank', 'noopener,noreferrer')
        return
      }
    }
    canvas.focus()
    drag = true
    moved = 0
    if (!locked()) canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointercancel = () => {
    drag = false
  }
  canvas.onpointerup = (e) => {
    if (drag && moved < 4 && zoom > 1.23 && world.overview) {
      const hit = world.overview.pick(
        camera,
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      )
      if (hit && player.at(hit.x, hit.z) > 0.1) void travel(hit.x, hit.z)
    }
    if (drag && moved < 4 && !target && !locked()) canvas.requestPointerLock?.()?.catch(() => {})
    drag = false
  }
  document.addEventListener('mousemove', (e) => {
    if (!locked() && !drag) return
    moved += Math.abs(e.movementX) + Math.abs(e.movementY)
    if (target > 0) {
      orbit -= e.movementX * 0.006
      angle = clamp(angle + e.movementY * 0.005, 0.47, 1.55)
    } else {
      heading += e.movementX * 0.0027
      pitch = clamp(pitch - e.movementY * 0.0027, -1.5, 1.5)
    }
  })
  return landmarks
}

function streetName(x: number, z: number) {
  const xStreets: [number, string][] = [
    [0, 'Powell'],
    [-146.77, 'Mason'],
    [-293.28, 'Taylor'],
  ]
  const zStreets: [number, string][] = [
    [0, 'California'],
    [-104, 'Sacramento'],
    [107, 'Pine'],
  ]
  if (x < -228 && x > -289 && z < -11 && z > -100) return 'Huntington Park'
  if (x < -301 && z < -11 && z > -96) return 'Grace Cathedral'
  const [xx, ns] = xStreets.sort(([a], [b]) => Math.abs(a - x) - Math.abs(b - x))[0]
  const [zz, ew] = zStreets.sort(([a], [b]) => Math.abs(a - z) - Math.abs(b - z))[0]
  if (Math.abs(x - xx) < 22 && Math.abs(z - zz) < 22) return ew + ' & ' + ns
  return (Math.abs(x - xx) < Math.abs(z - zz) ? ns : ew) + ' Street'
}

const budget = new RenderBudget()

function run(
  renderer: T.WebGLRenderer,
  player: Walker,
  sun: T.DirectionalLight,
  district: District,
  traffic: Traffic,
  world: CityWorld,
  subway: Subway,
  conditions: Conditions,
  cars: MotorTraffic,
) {
  const landmarks = controls(player, traffic, world, subway)
  const labels = new CityLabels(world.terrain, traffic.net.atlas.labels)
  const bay = new BayTraffic(city)
  const overlay = new RoadOverlay(city, world.terrain, traffic.map)
  const inset = new Inset(world, traffic, district.rotation)
  const hover = new VehicleHover(canvas, traffic.street, player, inset)
  const clock = new T.Timer()
  clock.connect(document)
  const eye = new T.Vector3()
  const lead = new T.Vector3()
  const aim = new T.Vector3()
  let time = 0,
    tilt = angle,
    acc = 0
  const key = (code: string) => Number(pressed.has(code))
  const show = (id: string, s: string) => {
    if (el(id).textContent !== s) el(id).textContent = s
  }
  let frame = 0
  function render(stamp: number) {
    clock.update(stamp)
    const delta = clock.getDelta()
    const dt = Math.min(0.1, delta)
    if (
      frame > 90 &&
      !document.hidden &&
      !traffic.map.dialog.open &&
      !photos.open &&
      !loadingPlace &&
      budget.sample(delta)
    )
      renderer.setPixelRatio(budget.ratio(devicePixelRatio, innerWidth, innerHeight))
    traffic.tick(dt)
    zoom = T.MathUtils.damp(zoom, target, 7.6, dt)
    if (Math.abs(zoom - target) < 0.0004) zoom = target
    if (zoom === 0) landing = false
    const free = !transitView && !loadingPlace && !traffic.map.dialog.open && !photos.open
    const f = key('KeyW') - key('KeyS'),
      s = key('KeyD') - key('KeyA')
    const fast = !!(key('ShiftLeft') || key('ShiftRight'))
    if (subway.active) {
      conditions.sync(stamp, sun, player.position.x, player.position.z)
      if (traffic.map.dialog.open)
        cars.tick(dt, player.position.x, player.position.z, camera, traffic, conditions, false, false)
      if (free && !subway.frozen) {
        heading += (key('ArrowRight') - key('ArrowLeft')) * 1.65 * dt
        pitch = clamp(pitch + (key('ArrowUp') - key('ArrowDown')) * 1.32 * dt, -1.5, 1.5)
      }
      const { x: dx, z: dz } = direction(f, s, heading)
      const step = free ? dt * (fast ? 4.7 : 1.76) : 0
      subway.draw(dt, dx * step, dz * step, heading, pitch, camera, renderer, traffic.samples)
      const interactive = free && !subway.frozen && !!subway.model && !drag
      el('reticle').hidden = !interactive || !locked()
      hover.update(stamp, camera, traffic.map.seconds, interactive, locked(), subway.model?.pick)
      requestAnimationFrame(render)
      return
    }
    subway.street(player.position.x, player.position.z, heading, free && !zoom && !target)
    const height = overheadHeight(zoom, camera.aspect)
    const cityScale = T.MathUtils.smoothstep(zoom, 1.35, 2)
    if (zoom === 0 && free && !subway.frozen) {
      heading += (key('ArrowRight') - key('ArrowLeft')) * 1.65 * dt
      pitch = clamp(pitch + (key('ArrowUp') - key('ArrowDown')) * 1.32 * dt, -1.5, 1.5)
      const { x: dx, z: dz } = direction(f, s, heading)
      const speed = f || s ? (fast ? 4.7 : 1.76) : 0
      acc += dt
      while (acc >= STEP) {
        player.tick(dx, dz, speed)
        acc -= STEP
      }
      time += Math.hypot(player.velocity.x, player.velocity.z) * dt
    } else if (free && target > 0 && zoom > 0.08) {
      orbit += (key('ArrowRight') - key('ArrowLeft')) * 1.65 * dt
      angle = clamp(angle + (key('ArrowDown') - key('ArrowUp')) * dt, 0.47, 1.55)
      if (f || s) {
        // Use the current view center, including when completely zoomed out.
        if (!flight) {
          flight = player.position.clone()
          if (!landing) flight.lerp(new T.Vector3(-2550, flight.y, 2750), cityScale)
          landing = false
        }
        el('edge').hidden = true
        const step = flightSpeed(height, fast) * dt
        const delta = direction(f, s, orbit)
        const terrain = world.terrain
        flight.x = clamp(flight.x + step * delta.x, terrain.west, terrain.west + terrain.width)
        flight.z = clamp(flight.z + step * delta.z, terrain.north, terrain.north + terrain.depth)
      }
      if (flight)
        flight.y = T.MathUtils.damp(flight.y, Math.max(0, player.at(flight.x, flight.z)) + 0.88, 10, dt)
    }
    eye.lerpVectors(player.previous, player.position, acc / STEP)
    if (flight) eye.copy(flight)
    const follow = traffic.street.followed
    if (transitView && !follow && !loadingPlace) el('tracking').click()
    const { x, z } = follow ? follow.position : eye,
      y = follow ? follow.position.y + 2 : eye.y + 0.795
    conditions.sync(stamp, sun, x, z)
    world.wetPavement.value = conditions.wet ? 1 : 0
    world.tick(x, z, sun, zoom)
    const high = zoom > 0.001 && !transitView
    if (follow) {
      const sample = traffic.samples.find((s) => s.id === traffic.street.focus)
      const road = follow.userData.road
      const below = !!follow.userData.underground || road?.tunnel
      const rail = sample?.kind === 'caltrain' || sample?.kind === 'bart'
      const offset = below ? 7.5 : rail ? 12 : 7
      // Stay beside the bus inside the physical bore and under the
      // viaduct. A ground-height clamp here would send the camera uphill.
      if (road) lead.set(10, 3.65, -1.8)
      else lead.set(rail ? 19 : 11, below ? 3.35 : 5.05, offset)
      lead.applyQuaternion(follow.quaternion)
      camera.position.copy(follow.position).add(lead)
      if (!below && !road)
        camera.position.y = Math.max(camera.position.y, player.at(camera.position.x, camera.position.z) + 2.4)
      aim.copy(follow.position)
      aim.y += rail ? 2 : 1.6
      if (sample) {
        const source =
          sample.source === 'Position'
            ? '511 position'
            : sample.source === 'Prediction'
              ? 'Arrival estimate'
              : sample.source
        const age = sample.at
          ? ' · ' + Math.max(0, Math.round(traffic.map.seconds - sample.at)) + 's ago'
          : ''
        show(
          'tracking',
          (sample.kind === 'cable' ? 'Cable car' : follow.userData.type) +
            ' · ' +
            sample.route +
            ' · ' +
            source +
            age +
            (below ? ' · Tunnel' : '') +
            '    ×  Back to walk',
        )
      }
    } else if (!high) {
      const bob = 0.016 * Math.min(1, player.velocity.length() / 1.5) * Math.sin(time * 7.4)
      camera.position.set(x, y + bob, z)
      aim.set(
        x + Math.cos(pitch) * Math.cos(heading),
        y + bob + Math.sin(pitch),
        z + Math.cos(pitch) * Math.sin(heading),
      )
    } else {
      const cx = flight || landing ? x : T.MathUtils.lerp(x, -2550, cityScale)
      const cz = flight || landing ? z : T.MathUtils.lerp(z, 2750, cityScale)
      const blend = flight ? 1 : T.MathUtils.smoothstep(zoom, 0, 0.19)
      const yaw = heading + blend * Math.atan2(Math.sin(orbit - heading), Math.cos(orbit - heading))
      const point = (a: number): V => [
        cx - (Math.cos(yaw) * height) / Math.tan(a),
        y + height,
        cz - (Math.sin(yaw) * height) / Math.tan(a),
      ]
      let desired = T.MathUtils.lerp(angle, clamp(1.2 + (angle - 0.94) * 0.48, 1.0, 1.53), cityScale)
      // Once above the tallest roof, walls between the camera and the
      // ground marker should no longer force a top-down view.
      while (height < 350 && desired < 1.54 && player.blocksView([x, y, z], point(desired))) desired += 0.083
      tilt = clamp(Math.max(desired, T.MathUtils.damp(tilt, desired, 6, dt)), 0.47, 1.56)
      camera.position.set(...point(tilt))
      if (flight && height < 350) {
        const floor = world.roofAt(camera.position.x, camera.position.z)
        camera.position.y = Math.max(camera.position.y, floor + 3)
      }
      const down = flight
        ? Math.atan2(camera.position.y - y, Math.hypot(camera.position.x - x, camera.position.z - z))
        : T.MathUtils.lerp(-pitch, tilt, blend)
      aim
        .set(Math.cos(yaw) * Math.cos(down), -Math.sin(down), Math.sin(yaw) * Math.cos(down))
        .add(camera.position)
    }
    camera.lookAt(aim)
    const near = zoom > 1.23 ? 20 : height > 350 ? 4 : zoom > 0.23 ? 1 : 0.09
    if (camera.near !== near) {
      camera.near = near
      camera.updateProjectionMatrix()
    }
    world.setTide(T.MathUtils.damp(
      world.sea.position.y,
      traffic.map.city.data.tide?.level ?? 0,
      1.2,
      dt,
    ))
    bay.tick(world, traffic.map, camera)
    conditions.tick(dt, camera, sun, x, y, z, zoom)
    cars.tick(dt, x, z, camera, traffic, conditions, zoom <= 1.23 && !photos.open, !high && !follow)
    overlay.tick(x, z, high ? height : 0)
    if (frame % 30 === 0 && el('map-layers').matches(':popover-open')) {
      show('road-source', !traffic.map.flow.revision ? 'Loading traffic…' : traffic.map.simulation
        ? 'Simulated traffic'
        : traffic.map.flow.speedTime ? 'Estimates + Caltrans ' + traffic.map.flow.speedTime : 'Estimated traffic')
    }
    el('rose').style.transform =
      'rotate(' + (-(high ? orbit : heading) - Math.PI / 2 + district.rotation) + 'rad)'
    el('locator').hidden = !flight && (zoom < 0.19 || zoom > 1.23)
    el('toggle').setAttribute('aria-pressed', String(target > 0 && target <= 1.23))
    el('city-view').setAttribute('aria-pressed', String(target > 1.23))
    el('city-view').title = target > 1.23 ? 'Return to street (V)' : 'View the entire city in 3D (V)'
    el('tracking').hidden = !transitView
    el('controls').hidden = transitView
    el('compass').hidden = transitView
    if (frame % 5 === 0) {
      show('credits', 'Credits · © OpenStreetMap contributors')
      show('area', world.districtName(x, z))
      // An elevated review stop can sit directly above a different street.
      const place = !follow ? landmarks.get(location.hash.slice(1)) : undefined
      const atStop = place && (high || !place.zoom) && Math.hypot(place.x - x, place.z - z) < 5
      show(
        'where',
        (Math.hypot(x + 3930, z - 3570) < 80
          ? 'Christmas Tree Point'
          : Math.hypot(x + 8077, z + 460) < 96
            ? 'Legion of Honor'
            : Math.hypot(x + 7970, z + 426) < 92
              ? 'Lincoln Park'
              : x > -8760 && x < -8310 && z > -448 && z < -130
                ? 'San Francisco VA Medical Center'
                : Math.hypot(x + 9304, z + 146) < 103
                  ? 'Sutro Baths'
                  : Math.hypot(x + 9352, z - 25) < 66
                    ? 'Cliff House'
                    : atKezar(x, z)
                      ? 'Kezar Stadium'
                      : Math.hypot(x + 6110, z - 1615) < 295
                        ? 'Blue Heron Lake'
                        : Math.hypot(x + 7740, z - 1110) < 167
                          ? 'Spreckels Lake'
                          : Math.hypot(x + 6725, z - 1490) < 80
                            ? 'Golden Gate Park'
                            : undefined) ??
          Object.values(sites).find(
            (site) => Math.hypot(site.x - x, site.z - z) < (site === sites.coit ? 58 : 48),
          )?.name ??
          (Math.hypot(x + 9020, z - 6026) < 94
            ? 'Lake Merced Boathouse'
            : Math.hypot(x + 4440, z - 3427) < 95
              ? 'Sutro Tower'
              : !atStop && Math.hypot(x + 7010, z - 6090) < 188
                ? 'Stonestown Galleria'
                : Math.hypot(x + 8330, z - 6540) < 450
                  ? 'TPC Harding Park'
                  : atHallidie(x, z)
                    ? 'Hallidie Plaza'
                    : atPalace(x, z)
                      ? 'Palace of Fine Arts'
                      : atStop
                        ? place.name
                        : world.terrain.district(x, z)
                          ? streetName(x, z)
                          : inset.street(x, z) || world.name(x, z)),
      )
      show('alt', Math.round(follow ? follow.position.y : high ? camera.position.y : eye.y - 0.88) + ' m')
    }
    const tracked = follow && traffic.samples.find((s) => s.id === traffic.street.focus)
    inset.draw(stamp, x, z, tracked ? Math.atan2(tracked.dz, tracked.dx) : high ? orbit : heading)
    labels.draw(camera, x, y, z, zoom)
    traffic.street.occlude(camera, innerHeight)
    const interactive = !photos.open && !traffic.map.dialog.open && !loadingPlace && !drag && zoom <= 1.23
    el('reticle').hidden = !interactive || !locked()
    if (photos.open) photos.draw(renderer, camera)
    else renderer.render(city, camera)
    hover.update(stamp, camera, traffic.map.seconds, interactive, locked())
    if (frame++ === 0) {
      el('loading').hidden = true
      el('hud').hidden = false
    }
    requestAnimationFrame(render)
  }
  requestAnimationFrame(render)
}

async function boot() {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = true
  renderer.shadowMap.needsUpdate = true
  function resize() {
    renderer.setPixelRatio(budget.ratio(devicePixelRatio, innerWidth, innerHeight))
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  window.addEventListener('resize', resize)
  resize()
  city.fog = new T.Fog(0xc1d3de, 96, 722)
  const sun = new T.DirectionalLight(0xffe3c3, 3.04)
  sun.castShadow = true
  sun.shadow.mapSize.set(3072, 3072)
  sun.shadow.autoUpdate = false
  Object.assign(sun.shadow.camera, { left: -115, right: 115, top: 115, bottom: -115, near: 8, far: 430 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.081
  sun.shadow.bias = -0.00011
  sun.shadow.radius = 2.6
  const ambient = new T.HemisphereLight(0xd5e7ff, 0xb69f8d, 1.09)
  city.add(sun, sun.target, ambient)
  el('status').textContent = 'Loading terrain and transit…'
  const [district, finish, cars, transit] = await Promise.all([
    data<District>('district'),
    materials(city),
    fleet(),
    network(),
    R.init(),
  ])
  const [heights, facades, clearance, tones, shops] = await Promise.all([
    elevation(district.grid, 'heights'), loadFacades(finish), loadPairs('./world/wall-clearance.bin'),
    loadPairs('./world/roof-tones.bin'), loadPairs('./world/shopfronts.bin'),
  ])
  glazeWindows(finish)
  const walker = new Walker(heights)
  const parts = await Promise.all(district.tiles.map((t) => tile(t.id, finish, walker, city)))
  el('status').textContent = 'Building the streets…'
  await new Promise((resolve) => requestAnimationFrame(resolve))
  ambientShade(parts, finish, heights)
  // The survey assigns numeric IDs to the final ring for two repeated IDs.
  const cores = parts.flatMap((t) => t.buildings)
  const surveyed = new Map(cores.map((b) => [b.id, b]))
  for (const part of parts) {
    const b = new Batch(heights, finish)
    architecture(b, part.buildings, walker, facades, clearance, shops, (item, fallback) =>
      surveyed.get(item.id) === item ? roofTone(tones, item.id, fallback) : fallback,
    )
    // The inventory still has mature curb trees in front of the Flood Mansion
    // stairs. The 2025 California Street view shows an open approach here.
    const trees = part.trees.filter(([x, z]) => !(x > -225 && x < -158 && z > -12 && z < -9))
    // The surveyed trunk was centered on the Taylor garage. The August 2025
    // view places it just uphill. Keep the source point in the original tile.
    const garageTree = trees.findIndex(([x, z]) => x === -286.94 && z === 77.75)
    if (garageTree !== -1) trees[garageTree] = [-286.94, 75.47, trees[garageTree][2]]
    groves(b, walker, trees)
    b.build(city)
  }
  const core = new T.Group()
  core.name = 'Nob Hill district'
  for (const child of [...city.children])
    if (child !== sun && child !== sun.target && !(child instanceof T.Light)) core.add(child)
  city.add(core)
  el('status').textContent = 'Preparing city blocks…'
  const world = await CityWorld.load(
    city,
    walker,
    finish,
    transit,
    cores,
    clearance,
    tones,
    shops,
  )
  bridge(new Batch(world.terrain, finish), city)
  const street = new Batch(heights, finish)
  const heads = streets(street, walker, world.crossingMarks)
  vehicles(street, walker, city, cars)
  park(street, walker)
  street.build(core)
  if (window.parent !== window && location.search === '?survey-frame') {
    // Photo comparisons must capture the completed delivery.
    await world.refreshPhotos()
    renderer.setPixelRatio(1)
    // Isolate the automated overhead captures from play and the street camera.
    if (import.meta.env.DEV && location.hash === '#tiles') {
      const top = new T.OrthographicCamera(-125, 125, 125, -125, 1, 910)
      top.up.set(0, 0, -1)
      renderer.shadowMap.enabled = false
      renderer.setSize(500, 500, false)
      const surveyTile = async (key: string) => {
        if (!/^-?\d+_-?\d+$/.test(key)) throw Error('Invalid tile')
        const [x, z] = key.split('_').map((n) => Number(n) * 250 + 125)
        await world.loadOverhead(x, z)
        world.tick(x, z, sun, 0)
        if (!world.loaded.get(key)?.near) throw Error('Missing detailed tile ' + key)
        const fog = city.fog as T.Fog
        fog.near = 1050
        fog.far = 1500
        const y = world.terrain.at(x, z)
        top.position.set(x, y + 450, z)
        top.lookAt(x, y, z)
        sun.position.set(x - 114, y + 138, z + 68)
        sun.target.position.set(x, y, z)
        renderer.render(city, top)
        return canvas.toDataURL('image/png')
      }
      Object.assign(window, { surveyTile })
      return
    }
    const view = camera.clone()
    view.aspect = frameWidth / frameHeight
    let generation = 0
    const surveySnapshot: SurveyRender = async (shot) => {
      const { x, z } = shot
      const request = ++generation
      if (!Number.isFinite(x + z)) throw Error('Camera unavailable')
      if ('roofWidth' in shot) {
        if (!(shot.roofWidth > 0 && shot.roofWidth <= 276)) throw Error('Invalid aerial width')
        await world.loadOverhead(x, z)
      } else if (!Number.isFinite(shot.yaw) || (await world.arrive(x, z, true)) === undefined)
        throw Error('Camera unavailable')
      // Let the normal streaming queue fetch surrounding streets and textures.
      for (let i = 0; i < 40; i++) {
        if (request !== generation) throw Error('Changed viewpoint')
        world.tick(x, z, sun, 0)
        await new Promise((done) => setTimeout(done, 25))
      }
      if (!('roofWidth' in shot)) {
        const deadline = performance.now() + 8000
        while (loadingWallPhotos()) {
          if (request !== generation) throw Error('Changed viewpoint')
          if (performance.now() > deadline) throw Error('Wall photos still loading. Try this view again.')
          await new Promise((done) => setTimeout(done, 40))
        }
      }
      if (request !== generation) throw Error('Changed viewpoint')
      const y = 'roofWidth' in shot ? world.terrain.at(x, z) : walker.at(x, z) + 2.45
      sun.target.position.set(x, y, z)
      sun.position.set(x - 114, y + 138, z + 68)
      sun.shadow.needsUpdate = true
      if ('roofWidth' in shot) {
        // Parallel rays preserve ground scale even for tall towers.
        const w = shot.roofWidth / 2
        const h = w * aerialHeight / aerialWidth
        const top = new T.OrthographicCamera(-w, w, h, -h, 1, 900)
        top.up.set(gridSin, 0, -gridCos)
        top.position.set(x, y + 450, z)
        top.lookAt(x, y, z)
        renderer.setSize(aerialWidth, aerialHeight, false)
        renderer.render(city, top)
        return { image: canvas.toDataURL('image/png') }
      }
      renderer.setSize(frameWidth, frameHeight, false)
      view.fov = T.MathUtils.radToDeg(2 * Math.atan(frameHeight / (2 * streetFocal(shot.zoom))))
      view.setViewOffset(frameWidth, frameHeight, 0, frameHeight / 2 - streetHorizon(shot.lowRise), frameWidth, frameHeight)
      view.position.set(x, y, z)
      view.lookAt(x + Math.cos(shot.yaw), y, z + Math.sin(shot.yaw))
      renderer.render(city, view)
      // Use the same footprint test as shift-click, after rendering has
      // updated the camera matrices. This cannot establish photo alignment.
      const buildings = [
        ...world.cores,
        ...Array.from(world.loaded.values()).flatMap((tile) => tile.data.b),
      ]
      const centerBuilding = surveyBuilding((v) => pickBuilding(view, 0, v, buildings), shot.lowRise)
      return { image: canvas.toDataURL('image/png'), centerBuilding }
    }
    Object.assign(window, { surveySnapshot })
    return
  }
  const traffic = new Traffic(transit, city, walker, finish, world.railways)
  traffic.map.flow.addBridges(world.decks)
  const conditions = new Conditions(city, traffic.map, ambient, finish)
  const motors = new MotorTraffic(city, world, walker, cars, finish.shadow, heads)
  walker.spawn(powell[0], powell[1])
  const subway = new Subway(world.terrain, finish, (h, p) => {
    heading = h
    pitch = p
  })
  if (import.meta.env.DEV && location.search.includes('inspect')) {
    Object.assign(window, {
      demo: {
        walker,
        conditions,
        cars: motors,
        subway,
        world,
        traffic,
        photos,
        city,
        camera,
        renderer,
        heading: () => heading,
        zoom: () => zoom,
        flight: () => flight?.toArray(),
        view: (x: number, z: number, yaw: number, p: number) => {
          walker.spawn(x, z)
          flight = undefined
          landing = false
          heading = yaw
          pitch = p
          target = zoom = 0
        },
      },
    })
  }
  el('status').textContent = 'Drawing the first street…'
  run(renderer, walker, sun, district, traffic, world, subway, conditions, motors)
}
boot().catch((e) => {
  console.error(e)
  el('status').textContent = 'Unable to load San Francisco. Check WebGL 2 and reload the page.'
})
