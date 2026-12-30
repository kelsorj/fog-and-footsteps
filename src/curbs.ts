import jeffersonMason from "./jeffersonMason.json" with { type: "json" }
import jeffersonTaylor from "./jeffersonTaylor.json" with { type: "json" }
import jeffersonJonesT from "./jeffersonJonesT.json" with { type: "json" }
import beachJones from "./beachJones.json" with { type: "json" }
import beachLeavenworth from "./beachLeavenworth.json" with { type: "json" }
import beachColumbus from "./beachColumbus.json" with { type: "json" }
import beachHyde from "./beachHyde.json" with { type: "json" }
import beachLarkin from "./beachLarkin.json" with { type: "json" }
import beachPolk from "./beachPolk.json" with { type: "json" }
import jonesFrancisco from "./jonesFrancisco.json" with { type: "json" }
import bretFrancisco from "./bretFrancisco.json" with { type: "json" }
import polkFrancisco from "./polkFrancisco.json" with { type: "json" }
import vanNessFrancisco from "./vanNessFrancisco.json" with { type: "json" }
import franklinFrancisco from "./franklinFrancisco.json" with { type: "json" }
import scottFrancisco from "./scottFrancisco.json" with { type: "json" }
import bakerFrancisco from "./bakerFrancisco.json" with { type: "json" }
import lyonRichardson from "./lyonRichardson.json" with { type: "json" }
import lyonFrancisco from "./lyonFrancisco.json" with { type: "json" }
import franciscoRichardson from "./franciscoRichardson.json" with { type: "json" }
import chestnutRichardson from "./chestnutRichardson.json" with { type: "json" }
import richardsonBroderick from "./richardsonBroderick.json" with { type: "json" }
import buchananLombard from "./buchananLombard.json" with { type: "json" }
import goughLombard from "./goughLombard.json" with { type: "json" }
import frankLombard from "./frankLombard.json" with { type: "json" }
import vanLombard from "./vanLombard.json" with { type: "json" }
import polkLombard from "./polkLombard.json" with { type: "json" }
import bayVanNess from "./bayVanNessCurbs.json" with { type: "json" }
import bayPolk from "./bayPolkCurbs.json" with { type: "json" }
import bayLarkin from "./bayLarkinCurbs.json" with { type: "json" }
import northPoint from "./northPointCurbs.json" with { type: "json" }
import hydeNorth from "./hydeNorthCurbs.json" with { type: "json" }
import bayJones from "./bayJonesCurbs.json" with { type: "json" }
import lanes from './surveyedLanes.json' with { type: 'json' }
import type { Point } from './geometry'
import type { Street, StreetData } from './streetDetail'

// One metre divides the terrain's five metre triangles exactly. All tiles
// sample the same world grid, including their shared row of boundary points.
const size = 250
const stride = size + 1
const height = 0.15
const width = 3.3
const unit = (x: number) => Math.max(0, Math.min(1, x))

// These narrow streets still have surveyed gutters on both sides. Avoid
// promoting unrelated pedestrian paths or driveways to raised sidewalks.
const narrowWalks = new Set(lanes.map(([name, , , span]) => name + ':' + span))

narrowWalks.add('Lusk:2.4')

export function sidewalkStreet(name: string, w: number) {
  // These lanes have two surveyed curbs despite the narrow pavement.
  if (name === 'Codman Pl' || name === 'Pratt' || name === 'Auburn' || name === 'Salmon' || name === 'Himmelmann') return true
  if (name === 'Balance' || name === 'Burgoyne' || name === 'Morrell') return true
  if (w < 4) return narrowWalks.has(name + ':' + w)
  return w >= 4 && !/^(Hwy |I-\d+ |Christmas Tree Point Rd$|Twin Peaks Blvd$)| (Ramp|On|Off)$/.test(name)
}

// Minimum distance to a round-ended pavement stroke. Taking the minimum
// across *all* roads removes the inside edges at T junctions, splits and
// bends. Alleys and slips cut an opening even when they have no sidewalk.
function stroke(
  field: Float32Array,
  x: number,
  z: number,
  u: number,
  v: number,
  radius: number,
  margin: number,
  bearings?: Float32Array,
  corners?: Float32Array,
) {
  const reach = radius + margin
  const left = Math.max(0, Math.ceil(Math.min(x, u) - reach))
  const right = Math.min(size, Math.floor(Math.max(x, u) + reach))
  const top = Math.max(0, Math.ceil(Math.min(z, v) - reach))
  const bottom = Math.min(size, Math.floor(Math.max(z, v) + reach))
  const dx = u - x,
    dz = v - z
  const inverse = 1 / (dx * dx + dz * dz || 1)
  const heading = Math.atan2(dz, dx)
  for (let j = top; j <= bottom; j++) {
    for (let i = left; i <= right; i++) {
      const t = unit(((i - x) * dx + (j - z) * dz) * inverse)
      const a = i - x - dx * t,
        b = j - z - dz * t
      const k = j * stride + i
      const gap = Math.sqrt(a * a + b * b) - radius
      const previous = field[k]
      let nearest = Math.min(previous, gap)
      if (bearings) {
        // Round the inside corner where two roads meet. Parallel strokes,
        // including the two sides of a divided boulevard, retain their width.
        if (previous < 5 && Math.abs(previous - gap) < 5) {
          const angle = Math.sin(bearings[k] - heading)
          // Match the measured offset at the bisector, tapering to the
          // original tangents within the existing five metre search.
          const blend = (3 + (corners?.[k] ?? 0)) * angle * angle
          const span = Math.min(4.8, blend)
          const overlap = span - Math.abs(previous - gap)
          if (overlap > 0) nearest -= ((overlap * overlap) / (4 * span)) * (blend / span)
        }
        if (gap < previous) bearings[k] = heading
      }
      // Snap the field once. Snapping individual intersections can move
      // one end of a short edge onto a tile seam but leave its twin behind.
      field[k] = Math.abs(nearest) < 0.0015 ? 0 : nearest
    }
  }
}

type Detail = Pick<StreetData, 'marks' | 'paths'>
type Cut = (a: Point, b: Point, radius: number) => void

// Only the smooth union of intersecting strokes uses these measured
// radii. Keep the straight road edges and the medians at their full widths.
function fitCorners(field: Float32Array, words: Uint32Array) {
  for (const word of words) {
    const x = ((word & 4095) - 60) / 10,
      z = (((word >>> 12) & 4095) - 60) / 10
    const blend = (word >>> 24) / 20
    if (blend < 1.4 || blend > 6.6) continue
    for (let j = Math.max(0, Math.ceil(z - 6)); j <= Math.min(size, z + 6); j++) {
      for (let i = Math.max(0, Math.ceil(x - 6)); i <= Math.min(size, x + 6); i++) {
        const k = j * stride + i
        const weight = unit((6 - Math.hypot(i - x, j - z)) / 3)
        field[k] += (blend - 3) * weight
      }
    }
  }
}

// Recover the actual centre and tangents of a surveyed corner. Positive
// distances are sidewalk. Only widen a clipped return, never pinch a lane.
// Both tiles evaluate the same samples in a shared eight metre halo.
function alignArcs(field: Float32Array, words: Uint32Array, originX: number, originZ: number) {
  const infill: Point[] = []
  for (let k = 0; k + 1 < words.length; k += 2) {
    const x = ((words[k] & 65535) - 800) / 100
    const z = ((words[k] >>> 16) - 800) / 100
    const radius = (words[k + 1] & 1023) / 100
    const angle = (((words[k + 1] >>> 10) & 16383) - 8192) / 2500
    const half = (words[k + 1] >>> 24) / 200
    if (radius < 1 || radius > 7 || half < 0.5 || half > 1.06) continue
    const u = Math.cos(angle), v = Math.sin(angle)
    const c = Math.cos(half), s = Math.sin(half)
    for (let j = Math.max(0, Math.ceil(z - 8)); j <= Math.min(size, z + 8); j++) {
      for (let i = Math.max(0, Math.ceil(x - 8)); i <= Math.min(size, x + 8); i++) {
        const n = j * stride + i
        const d = field[n]
        if (d <= -2 || d >= 4) continue
        const dx = i - x, dz = j - z
        const radial = radius + dx * u + dz * v
        const lateral = Math.abs(dz * u - dx * v)
        const projected = lateral * c < radial * s
          ? Math.sqrt(radial * radial + lateral * lateral)
          : radial * c + lateral * s
        const t = unit((8 - Math.sqrt(dx * dx + dz * dz)) / 5)
        const offset = d + projected - radius
        if (offset <= 0 || t <= 0) continue
        // A different nearby stroke can take over at a skew junction.
        // Ease out if its offset no longer agrees with the sampled turn.
        const delta = Math.min(1.45, offset) * unit((3.65 - offset) / 1.45)
        const value = d - delta * t * t * (3 - 2 * t)
        field[n] = Math.abs(value) < 0.0015 ? 0 : value
        // On a skew turn the new curb can be several metres beyond the
        // round-ended road paint. Include the transition to the old gutter.
        if (delta > 0 && value <= 0) infill.push([originX + i, originZ + j])
      }
    }
  }
  return infill
}

export function curbMesh(
  x: number,
  z: number,
  roads: Street[],
  details: Detail | undefined,
  clear: (cut: Cut) => void,
  ground: (x: number, z: number) => number,
  customSurface?: (x: number, z: number) => boolean,
  driveway?: (i: number, j: number, depth: number) => number,
  corners?: Uint32Array,
  arcs?: Uint32Array,
) {
  if (!roads.some(([name, w]) => sidewalkStreet(name, w))) return
  const distance = new Float32Array(stride * stride).fill(6)
  const bearings = new Float32Array(distance.length)
  // Reuse this scratch space for the crossing distances once the curbs are set.
  const crossings = new Float32Array(distance.length)
  if (corners) fitCorners(crossings, corners)
  const clearance = new Float32Array(distance.length).fill(4)
  const cut: Cut = ([a, b], [u, v], radius) => stroke(clearance, a - x, b - z, u - x, v - z, radius, 3)
  for (const [name, w, path, , shape] of roads) {
    const raised = sidewalkStreet(name, w)
    for (let j = 1; j < path.length; j++) {
      const [a, b] = path[j - 1],
        [u, v] = path[j]
      // The apron already traces a fitted corner. Smoothing it as a
      // second junction would enlarge the pavement beyond its outline.
      stroke(distance, a - x, b - z, u - x, v - z, w / 2, 5, shape ? undefined : bearings, corners && crossings)
      if (name === 'Bergen Aly' && j === 1) continue
      if (!raised) cut(path[j - 1], path[j], w / 2 + width)
    }
  }
  const infill = arcs ? alignArcs(distance, arcs, x, z) : []
  // The two surveyed returns at Bergen end before the alley walls.
  if (x === -750 && z === -1750) {
    for (let j=144; j<=157; j++) for (let i=4; i<=10; i++) {
      const k=j*stride+i
      const dx=i-4.64, dz=Math.abs(j-150.67)
      if (dz>6.4 || dx>4.56) continue
      const d=4.56-Math.hypot(Math.max(0,dx),6.46-dz)
      if (distance[k]>0 && d<=0) infill.push([x+i,z+j])
      distance[k]=d
      clearance[k]=Math.min(4,i-4.5)
    }
  }
  if ((x === -500 || x === -750) && (z === -1750 || z === -1500))
    fitSurvey(distance, infill, x, z, bayJones, -441.22, -1549.79, -61, 33, -33, 68)
  if (x === -750 && z === -1750)
    fitSurvey(distance, infill, x, z, northPoint, -557.66, -1654.33, -64, 35, -68, 35)
  if ((x === -750 || x === -1000) && z === -1750)
    fitSurvey(distance, infill, x, z, hydeNorth, -735.01, -1653.68, -32, 32, -32, 32)
  if (x === -1000 && z === -1750)
    fitSurvey(distance, infill, x, z, bayLarkin, -880.9, -1547.11, -32, 32, -32, 32)
  if ((x === -1000 || x === -1250) && z === -1750)
    fitSurvey(distance, infill, x, z, bayPolk, -1028.07, -1546.96, -32, 32, -32, 32)
  // Bay and Van Ness. The northwest survey ends at the curb return.
  // Continue its tangent to the edge of the blend.
  if (x === -1250 && z === -1750)
    fitSurvey(distance, infill, x, z, bayVanNess, -1174.6, -1546.81, -32, 32, -32, 32)
  // Fort Mason entrance. Surveyed Bay returns, estimated driveway
  // behind the bollards where the city curb lines stop.
  if (x === -1250 && z === -1750)
    fitSurvey(distance, infill, x, z, [
      [[-38,7.5],[-26,7.5],[-24.6,9],[-23.7,9.3],[12,9.3],[12,38],[-38,38]],
      [[-38,-9.3],[-7.8,-9.3],[-5.4,-10.1],[-5,-33],[-38,-33]],
      [[12,-9.3],[9.8,-9.3],[5,-10],[4,-33],[12,-33]],
    ], -1203.13, -1546.78, -35, 9, -28, 29)
  // Lombard at Polk spans both tile seams.
  if ((x === -1250 || x === -1000) && (z === -1500 || z === -1250))
    fitSurvey(distance, infill, x, z, polkLombard, -1027.83, -1232.69, -32, 32, -32, 32)
  // Asymmetric Lombard approaches and north refuge at Van Ness.
  if (x === -1250 && (z === -1500 || z === -1250))
    fitSurvey(distance, infill, x, z, vanLombard, -1174.55, -1227.49, -32, 32, -32, 32)
  if (x === -1500 && (z === -1500 || z === -1250))
    fitSurvey(distance, infill, x, z, frankLombard, -1320.92, -1227.41, -32, 32, -32, 32)
  if ((x === -1500 || x === -1750) && (z === -1500 || z === -1250))
    fitSurvey(distance, infill, x, z, goughLombard, -1467.58, -1227.33, -32, 32, -32, 32)
  if (x === -2000 && (z === -1500 || z === -1250))
    fitSurvey(distance, infill, x, z, buchananLombard, -1907.61, -1227.04, -32, 32, -32, 32)
  // Retain the unsurveyed Presidio edge. Widen the survey only at the
  // triangular island, then follow the diagonal median southeast.
  if (x === -3250 && (z === -1500 || z === -1750)) {
    const fit = (left: number, top: number, bottom: number) =>
      fitSurvey(distance, infill, x, z, lyonRichardson, -3196.01, -1496.74, left, 44, top, bottom)
    fit(-2, -54, 20)
    fit(-21, -40, 6)
    fit(1, 10, 24)
    fit(4, 16, 28)
    fit(8, 22, 34)
    // The highway mask would otherwise erase the pedestrian island at Lyon.
    for (let j = Math.max(0, -1538-z); j <= Math.min(size, -1495-z); j++)
      for (let i = -3212-x; i <= -3184-x; i++) clearance[j*stride+i] = 4
  }
  if (x === -3250 && z === -1500)
    fitSurvey(distance, infill, x, z, bakerFrancisco, -3084.97, -1440.22, -32, 32, -32, 32)
  if (x === -2750 && z === -1500)
    fitSurvey(distance, infill, x, z, scottFrancisco, -2640.84, -1441.2, -32, 32, -32, 32)
  if (x === -1500 && z === -1500)
    fitSurvey(distance, infill, x, z, franklinFrancisco, -1321.19, -1441.21, -32, 32, -32, 32)
  if (x === -1250 && z === -1500)
    fitSurvey(distance, infill, x, z, vanNessFrancisco, -1174.43, -1441.14, -32, 32, -32, 32)
  if ((x === -1250 || x === -1000) && z === -1500)
    fitSurvey(distance, infill, x, z, polkFrancisco, -1027.91, -1441.07, -32, 32, -32, 32)
  // Survey lines end ten metres into Bret Harte. Blend out north of the returns.
  if ((x === -750 || x === -500) && z === -1500)
    fitSurvey(distance, infill, x, z, bretFrancisco, -511.09, -1444.74, -32, 32, -19, 32)
  if (x === -500 && z === -1500)
    fitSurvey(distance, infill, x, z, jonesFrancisco, -440.89, -1444.68, -32, 32, -32, 32)
  if (z === -2000 || z === -1750) {
    if (x === -1000)
      fitSurvey(distance, infill, x, z, beachLarkin, -881.35, -1757.44, -32, 32, -32, 32)
    if (x === -1250 || x === -1000)
      fitSurvey(distance, infill, x, z, beachPolk, -1028.41, -1756.77, -32, 32, -32, 32)
  }
  if ((x === -1000 || x === -750) && (z === -2000 || z === -1750))
    fitSurvey(distance, infill, x, z, beachHyde, -735.24, -1759.05, -32, 32, -32, 32)
  if (x === -750 && (z === -2000 || z === -1750))
    fitSurvey(distance, infill, x, z, beachColumbus, -647.68, -1758.85, -32, 32, -32, 32)
  if (x === -750 && (z === -2000 || z === -1750))
    fitSurvey(distance, infill, x, z, beachLeavenworth, -588.05, -1758.67, -28, 32, -32, 32)
  if (x === -500 && (z === -2000 || z === -1750)) {
    fitSurvey(distance, infill, x, z, beachJones, -441.18, -1758.82, -32, 32, -32, 32)
    if (z === -2000) {
      // The survey's fourth arm points into Castagnola's. The north
      // return is continuous in the Jones panorama (159394306413017).
      fitSurvey(distance, infill, x, z, jeffersonJonesT, -440.88, -1864.47, -32, 32, -32, 32)
      // Follow the F alignment east until it bends back inside Jefferson.
      for (let i = 78; i <= 137; i++) {
        const edge = -1871.72 + Math.max(0,i-110)*0.093
        for (let j = 126; j <= 134; j++) {
          const k = j*stride+i
          const old = distance[k]
          distance[k] = Math.min(old, edge-(z+j))
          if (old > 0 && distance[k] <= 0) infill.push([x+i,z+j])
        }
      }
    }
    // The west survey line cuts through the F track. Reserve the track bed
    // to the platform edge, tapering where the rails curve off Jones.
    if (z === -2000) {
      for (let j = 145; j <= 234; j++) {
        const edge = -448.3 + Math.max(0, 156-j, j-225)*0.28
        for (let i = 48; i <= 57; i++) {
          const k = j*stride+i
          const old = distance[k]
          distance[k] = Math.min(old, edge-(x+i))
          if (old > 0 && distance[k] <= 0) infill.push([x+i,z+j])
        }
      }
    }
  }
  if (x === -500 && z === -2000)
    fitSurvey(distance, infill, x, z, jeffersonTaylor, -294.5, -1863.72, -32, 32, -32, 32)
  // Preserve the marked driveway on the north side, absent in the curb survey.
  if (x === -250 && z === -2000)
    fitSurvey(distance, infill, x, z, jeffersonMason, -148.49, -1863.74, -32, 32, -19, 32)
  // North curb follows the F track across the Taylor–Mason tile seam.
  if ((x === -500 || x === -250) && z === -2000) {
    for (let i = Math.max(0,-284-x); i <= Math.min(size,-12-x); i++) {
      const edge = -1870.75 - 0.07*unit((-157-x-i)/10) + Math.max(0,-275-x-i)*0.103 + Math.max(0,x+i+39)*0.129
      for (let j = 126; j <= 134; j++) {
        const k = j*stride+i
        const old = distance[k]
        distance[k] = Math.min(old,edge-(z+j))
        if (old>0 && distance[k]<=0) infill.push([x+i,z+j])
      }
    }
  }
  // The Gorgas approach has estimated ends at the Presidio survey boundary.
  if (x === -3250 && z === -1500) {
    fitSurvey(distance, infill, x, z, lyonFrancisco, -3197.78, -1439.93, -20, 32, -32, 32)
    fitSurvey(distance, infill, x, z, franciscoRichardson, -3154.73, -1440.04, -32, 32, -32, 32)
  }
  // Baker and Chestnut share the same pair of Richardson islands.
  if (x === -3250 && z === -1500)
    fitSurvey(distance, infill, x, z, chestnutRichardson, -3076, -1350, -60, 60, -60, 52)
  // One survey across the fork keeps the curved divider continuous.
  if ((x === -3250 || x === -3000) && (z === -1500 || z === -1250))
    fitSurvey(distance, infill, x, z, richardsonBroderick, -2960, -1232, -60, 56, -44, 40)
  crossings.fill(4)
  // Use the full pedestrian routes, before the stripe ends were trimmed.
  // Crossing lines end just inside the road. Carry the center of each
  // landing into the sidewalk so a sloped approach can meet the paint.
  for (const [a, b, u, v] of details?.marks ?? []) {
    const scale = 1.4 / (Math.hypot(u - a, v - b) || 1)
    const dx = (u - a) * scale,
      dz = (v - b) * scale
    stroke(crossings, a - x - dx, b - z - dz, u - x + dx, v - z + dz, 0, 4)
  }
  // Chestnut at Leavenworth, southeast corner (Mapillary 647602989722572).
  // The two landings turn around the curb before the stripe ends.
  if (x === -750 && z === -1500) {
    stroke(crossings, 167.5, 168.6, 169.65, 169.3, 0, 4)
    stroke(crossings, 170.25, 165.87, 171.27, 167.67, 0, 4)
  }
  // The unstriped crossing of Balance has two yellow tactile pads and
  // lowered lips (Mapillary 658387912541077). No zebra on Jackson.
  if (x === 500 && z === -500) stroke(crossings, 163.6, 92.5, 169.3, 92.5, 0, 4)
  for (const [, w, p] of details?.paths ?? [])
    for (let i = 1; i < p.length; i++) cut(p[i - 1], p[i], w / 2 + 0.35)
  clear(cut)
  if (customSurface) {
    for (let j = 0; j <= size; j++)
      for (let i = 0; i <= size; i++) {
        const k = j * stride + i
        if (distance[k] < 5 && distance[k] > -2 && customSurface(x + i, z + j)) clearance[k] = -1
      }
  }

  const positions: number[] = [],
    indices: number[] = [],
    profile: number[] = []
  const gutter: number[] = []
  const nodes = new Int32Array(distance.length).fill(-1)
  const edges = new Map<number, number>()
  const bottom = new Map<number, number>()
  // The back of the sidewalk feathers into the original grade. This
  // preserves existing doorways without adding a second step behind them.
  function vertex(i: number, j: number, d: number, gap: number, crossing: number) {
    const id = positions.length / 3
    const apron = unit(Math.max(0, crossing - 1.25) / 1.5 + Math.max(0, d) / 1.8)
    const lift = height * unit((width - d) / 1.25) * unit(gap / 1.5) * Math.min(apron, driveway?.(i, j, d) ?? 1)
    const y = ground(x + i, z + j)
    positions.push(x + i, y + lift, z + j)
    profile.push(d, lift, crossing)
    return id
  }
  function node(k: number) {
    if (nodes[k] < 0)
      nodes[k] = vertex(k % stride, Math.floor(k / stride), distance[k], clearance[k], crossings[k])
    return nodes[k]
  }
  // Split each triangle at the street edge. Cache cuts in either direction
  // so the walk, curb face and Rapier collider share identical vertices.
  function edge(a: number, b: number) {
    const t = distance[a] / (distance[a] - distance[b])
    if (t === 0) return node(a)
    if (t === 1) return node(b)
    const key = Math.min(a, b) * distance.length + Math.max(a, b)
    const old = edges.get(key)
    if (old !== undefined) return old
    const id = vertex(
      (a % stride) * (1 - t) + (b % stride) * t,
      Math.floor(a / stride) * (1 - t) + Math.floor(b / stride) * t,
      0,
      clearance[a] * (1 - t) + clearance[b] * t,
      crossings[a] * (1 - t) + crossings[b] * t,
    )
    edges.set(key, id)
    return id
  }
  function foot(top: number) {
    const h = profile[3 * top + 1]
    if (!h) return top
    const old = bottom.get(top)
    if (old !== undefined) return old
    const id = positions.length / 3
    positions.push(positions[3 * top], positions[3 * top + 1] - h, positions[3 * top + 2])
    profile.push(-1, 0, 4)
    bottom.set(top, id)
    return id
  }
  function face(a: number, b: number, c: number) {
    if (a !== b && b !== c && a !== c && (profile[3 * a + 1] || profile[3 * b + 1] || profile[3 * c + 1]))
      indices.push(a, b, c)
  }
  function triangle(a: number, b: number, c: number) {
    const da = distance[a],
      db = distance[b],
      dc = distance[c]
    if (Math.min(da, db, dc) >= width || Math.max(da, db, dc) <= 0) return
    if (Math.max(clearance[a], clearance[b], clearance[c]) <= 0) return
    if (Math.min(da, db, dc) > 0) {
      face(node(a), node(b), node(c))
      return
    }
    // Rotate to put the lone vertex (on either side) first.
    if (db > 0 !== dc > 0) {
      if (da > 0 === db > 0) [a, b, c] = [c, a, b]
      else [a, b, c] = [b, c, a]
    }
    let p = edge(a, b),
      q = edge(a, c)
    if (distance[a] > 0) {
      face(node(a), p, q)
    } else {
      face(p, node(b), node(c))
      face(p, node(c), q)
      const temp = p
      p = q
      q = temp
    }
    if (p === q) return
    gutter.push(p, q)
    const lo = foot(p),
      hi = foot(q)
    face(p, lo, q)
    face(q, lo, hi)
  }
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const k = j * stride + i
      if (distance[k] >= 6 || distance[k] < -3) continue
      triangle(k, k + stride, k + 1)
      triangle(k + 1, k + stride, k + stride + 1)
    }
  // The surveyed strip between the tracks east of Second is only 61 cm
  // wide. It falls between grid samples, so build its four sides directly.
  if (x === 1500 && z === 1500 && roads.some(([name, , path]) =>
    name === 'King' && path.some(([a, b]) => a === 1510.53 && b === 1612.27))) {
    const rim: number[] = []
    for (const side of [0, 1]) {
      for (let i = 0; i <= 5; i++) {
        const t = side ? 1 - i / 5 : i / 5
        rim.push(vertex(4.47 + 2.46 * t + 0.5 * side, 97.47 + 3.4 * t - 0.35 * side, 0, 4, 4))
      }
    }
    for (let i = 0; i < 5; i++) {
      face(rim[i], rim[i + 1], rim[11 - i])
      face(rim[i + 1], rim[10 - i], rim[11 - i])
    }
    for (let i = 0; i < rim.length; i++) {
      const a = rim[i], b = rim[(i + 1) % rim.length]
      gutter.push(a, b)
      face(a, foot(a), b)
      face(b, foot(a), foot(b))
    }
  }
  if (indices.length) return { positions, indices, profile, gutter, infill }
}

// DataSF CURBS and ISLANDS relative to the Bay and North Point nodes.
// Blend into road strokes outside each cluster of three survey circles.
function fitSurvey(
  field: Float32Array, infill: Point[], x: number, z: number, rings: number[][][],
  cx: number, cz: number, left: number, right: number, top: number, bottom: number,
) {
  for (let j = Math.max(0,Math.ceil(cz+top-z)); j <= Math.min(size,cz+bottom-z); j++) {
    const v = z+j-cz
    for (let i = Math.max(0,Math.ceil(cx+left-x)); i <= Math.min(size,cx+right-x); i++) {
      const u = x+i-cx
      const weight = unit(Math.min(u-left,right-u,v-top,bottom-v)/9)
      if (!weight) continue
      let inside = false
      let nearest = 36
      for (const ring of rings) {
        let [a,b] = ring[ring.length-1]
        for (const [c,d] of ring) {
          const dx = c-a, dz = d-b
          if ((b>v) !== (d>v) && u < a+(v-b)*dx/dz) inside = !inside
          const t = unit(((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz))
          nearest = Math.min(nearest,(u-a-t*dx)**2+(v-b-t*dz)**2)
          a = c
          b = d
        }
      }
      const k = j*stride+i
      const old = field[k]
      field[k] += weight*((inside ? 1 : -1)*Math.sqrt(nearest)-old)
      if (old>0 && field[k]<=0) infill.push([x+i,z+j])
    }
  }
}
