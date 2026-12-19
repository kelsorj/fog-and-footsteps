import repairs from './foreground.json'
import { addWindows, loadWindows, type WallWindows } from './wallWindows'
import { addMaskedSwatch, addSwatch, loadMasked, loadSwatches, type WallPaint } from './wallTones'
import type { Mask } from './vehicleMasks'
import { palaceLots } from './palaceSite'
import { replacesFacade } from './skylineSite'
import { Wall, roof, type Point } from './geometry'

export type Attribution = {
  photo: string
  by: string
  source: string
  profile: string
  date: string
}
export type Face = Attribution & {
  license?: string
  w: number
  h: number
  a: Point
  b: Point
  bottom: number
  roof: number
  score: number
  x: number
  z: number
  recovery?: { method: string; coverage: number; certainty: number; drift: number; donors: Attribution[] }
  mask?: Mask
  cut?: number
  reviewed?: boolean
  ground?: { endEdge: number; height: number }
}
export type Pack = Record<string, Record<string, Face>>
type Review = { catalog?: Pack; excluded: Record<string, string[]> }

export type PhotoMarker = { revision: string; audit?: string }
export type Audit = {
  manifest?: string
  version: number
  revision: string
  checked: number
  cuts?: Record<string, number>
  masks?: Record<string, [string, Mask]>
  hidden: Record<string, [string, ...string[]]>
}
export type Held = { blockKey: string; p: Point[]; edges: number[]; reasons: string[] }

// Hand reviews can change between deliveries. Compare the small review file on
// each poll so a withdrawal takes effect without reloading the full catalog.
export async function readWallState() {
  const [delivery, review] = await Promise.all([
    fetch('./world/revision.json', { cache: 'no-store' }),
    fetch('./facades/reviewed/reviewed.json', { cache: 'no-cache' }),
  ])
  if (!delivery.ok || !review.ok) throw Error('Wall delivery or review unavailable')
  const marker: PhotoMarker = await delivery.json()
  const reviewed: Review = await review.json()
  if (
    !marker.revision ||
    !reviewed.excluded ||
    Array.isArray(reviewed.excluded) ||
    typeof reviewed.excluded !== 'object' ||
    Object.values(reviewed.excluded).some(
      (ids) => !Array.isArray(ids) || ids.some((id) => typeof id !== 'string'),
    )
  )
    throw Error('Incomplete wall delivery or review')
  const revision = JSON.stringify([marker.revision, marker.audit, reviewed])
  return { marker, reviewed, revision }
}

async function readAudit(
  marker: PhotoMarker,
  survey: { revision: string; pipeline?: boolean; summary?: { accepted: number } },
) {
  if (!survey.pipeline) return
  if (marker.revision !== survey.revision) throw Error('Photo delivery in progress')
  if (!marker.audit) return
  if (!/^[0-9a-f]{64}$/.test(marker.audit)) throw Error('Bad audit reference')
  const res = await fetch('./facades/audit/' + marker.audit + '.json')
  if (!res.ok) throw Error('Missing photo inspection')
  const raw = await res.arrayBuffer()
  if (globalThis.crypto?.subtle) {
    const bytes = await crypto.subtle.digest('SHA-256', raw)
    const sha = Array.from(new Uint8Array(bytes), (u) => u.toString(16).padStart(2, '0')).join('')
    if (sha !== marker.audit) throw Error('Audit checksum mismatch')
  }
  const report: Audit = JSON.parse(new TextDecoder().decode(raw))
  if (
    report.version !== 1 ||
    report.revision !== survey.revision ||
    report.checked !== survey.summary?.accepted
  )
    throw Error('Outdated photo inspection')
  return report
}

// These polygons use UVs from one exact photo delivery. New photos and
// separately modeled replacements must never inherit the old cutouts.
type Foreground = {
  masks: Record<string, [string, Mask]>
  hidden: Record<string, string>
}

export type WallState = Awaited<ReturnType<typeof readWallState>>

export async function loadWalls(state?: WallState, includePaint = false) {
  const [survey, { reviewed, marker, revision }] = await Promise.all([
    fetch('./world/photos.json', { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw Error('Missing photo catalog')
      return r.json()
    }),
    state ?? readWallState(),
  ])
  const [report, samples, masked, measured] = await Promise.all([
    readAudit(marker, survey),
    includePaint ? loadSwatches(marker) : undefined,
    includePaint ? loadMasked(marker) : undefined,
    includePaint ? loadWindows(marker) : undefined,
  ])
  const windows: WallWindows = {}
  const paint: WallPaint = {}
  const reserved = new Set<string>()
  if (masked && samples) {
    for (const key of Object.keys(samples)) reserved.add(key.split('-')[0])
    for (const replacements of Object.values(reviewed.catalog ?? {}))
      for (const key of Object.keys(replacements)) reserved.add(key.split('-')[0])
  }
  const foreground = report && marker.audit === repairs.audit ? (repairs as unknown as Foreground) : undefined
  let maskCount = 0
  let withheld = 0
  const catalog: Pack = survey.catalog
  const held = new Map<string, Held>()
  for (const [blockKey, faces] of Object.entries(catalog)) {
    for (const [key, face] of Object.entries(faces)) {
      const [id, edge] = key.split('-')
      const foregroundHidden = foreground?.hidden[key] === face.photo
      const rule = report?.hidden[key] ?? (foregroundHidden ? [face.photo, 'foreground'] : undefined)
      const patch = foreground?.masks[key]
      const mask = report?.masks?.[key]
      if (mask) {
        if (mask[0] !== face.photo) throw Error('Mask refers to another photo')
        face.mask = mask[1]
        const cut = report?.cuts?.[key]
        if (cut) {
          if (!Number.isFinite(cut) || cut < 0 || cut > 0.2) throw Error('Invalid wall trim')
          face.cut = cut
        }
      }
      if (patch?.[0] === face.photo) face.mask = [...(face.mask ?? []), ...patch[1]]
      if (rule) withheld++
      else if (face.mask) maskCount++
      if (rule && rule[0] !== face.photo) throw Error('Inspection refers to a different image')
      if (palaceLots.has(id) || replacesFacade(id)) {
        delete faces[key]
        continue
      }
      if (measured && report && !reviewed.catalog?.[blockKey]?.[key])
        addWindows(windows, blockKey, key, face, measured, report, reviewed.excluded)
      if (samples && report) addSwatch(paint, blockKey, id, edge, face, samples, report, reviewed.excluded)
      if (masked && report && !reserved.has(id))
        addMaskedSwatch(paint, blockKey, id, edge, face, masked, report, reviewed.excluded)
      if (!rule && !reviewed.excluded[key]?.includes(face.photo)) continue
      const entry: Held = held.get(id) ?? { blockKey, p: [face.a, face.b], edges: [], reasons: [] }
      entry.edges.push(Number(edge))
      entry.reasons.push(...(rule ? rule.slice(1) : ['manual']))
      held.set(id, entry)
      delete faces[key]
    }
  }
  // The hand-checked replacement pack has its own files and takes precedence.
  for (const [tile, faces] of Object.entries(reviewed.catalog ?? {}))
    Object.assign((catalog[tile] ??= {}), faces)
  return {
    catalog,
    paint,
    windows,
    held,
    revision,
    audited: !!report,
    checked: report?.checked ?? 0,
    masked: maskCount,
    withheld,
  }
}

export function matches(face: Face, a: Point, b: Point) {
  return a[0] === face.a[0] && a[1] === face.a[1] && b[0] === face.b[0] && b[1] === face.b[1]
}
export function wallUrl(key: string, face: Face) {
  const dir = face.reviewed ? './facades/reviewed/' : './world/photos/'
  return dir + key + '.webp?photo=' + face.photo
}

// A footprint can follow a bay in the upper storeys even when the actual
// garage spans the full frontage. Use a separate projection for that plane.
export function groundFront(w: Wall, p: Point[], key: string, face: Face, y: number, trim: string) {
  const { height, endEdge } = face.ground!
  const back = p[(endEdge + 1) % p.length]
  const width = (back[0] - w.x) * w.dx + (back[1] - w.z) * w.dz
  const left = w.pt(0, y, 0.08),
    right = w.pt(width, y, 0.08)
  const footprint: Point[] = [[left[0], left[2]], [right[0], right[2]], back, p[endEdge], face.b, face.a]
  w.face(key, 0xffffff, 0, y, width, height, 0.08)
  roof(w.b, footprint, y + height, 0x9b7762, trim)
  for (const [a, b] of [
    [footprint[1], back],
    [face.a, footprint[0]],
  ]) {
    const side = new Wall(w.b, ...a, ...b)
    side.face(trim, 0x9b6451, 0, y, side.len, height)
  }
  return footprint
}
