// A street check describes the visible exterior in a dated photograph and a
// specific game render. Aerial screens and saved user decisions stay separate.
export const exterior = {
  use: 'Building use',
  roof: 'Height & roof',
  doors: 'Doors & ground floor',
  windows: 'Windows & finishes',
  access: 'Sidewalk & access',
}

export type StreetCheck = Record<keyof typeof exterior, string> & {
  inspected: string
  render: string
}
type Pair = {
  finding: string
  source: string
  photo: string
  model: string
  date: string
  recheck?: {
    revision: string
    model: string
    note: string
    verification?: StreetCheck
    registration?: { source: string; x: number; z: number; yaw: number; photoYaw?: number; lowRise?: true; zoom?: number }
    alignedBaseline?: { photo: string; model: string; source: string; date: string; yaw: number }
  }
}

export function streetCheck(entry: Pair) {
  const follow = entry.recheck
  const evidence = follow?.verification
  if (!evidence || !follow || entry.finding === 'obscured') return
  if (!follow.revision?.trim() || !follow.note?.trim() || evidence.render !== follow.model) return
  const pose = follow.registration
  const aligned = follow.alignedBaseline
  if (pose && (pose.source !== entry.source || ![pose.x, pose.z, pose.yaw].every(Number.isFinite))) return
  if (pose?.photoYaw !== undefined && !Number.isFinite(pose.photoYaw)) return
  if (pose?.lowRise !== undefined && pose.lowRise !== true) return
  if (pose?.zoom !== undefined && (!Number.isFinite(pose.zoom) || pose.zoom < 1 || pose.zoom > 4)) return
  if (aligned && (!pose || aligned.source !== pose.source || aligned.yaw !== pose.yaw || aligned.date !== entry.date)) return
  const before = aligned ?? entry
  const digests = [before.source, before.photo, before.model, follow.model]
  if (new Set(digests).size !== 4 || !digests.every((s) => /^[0-9a-f]{64}$/.test(s))) return
  if (![entry.date, evidence.inspected].every((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)) || entry.date > evidence.inspected) return
  const notes = (Object.keys(exterior) as (keyof typeof exterior)[]).map((key) => evidence[key]?.trim())
  if (notes.every(Boolean) && new Set(notes).size === notes.length) return evidence
}
