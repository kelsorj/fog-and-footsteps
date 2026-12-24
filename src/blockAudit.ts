export type Streets = {
  districts: string[]
  summary: { footprints: number }
  segments: [string, string, number, ...unknown[], [string, string, number, number, number, number][]][]
}
export type Geography = { blocks: string[]; byId: Record<string, number> }
export type Evidence = {
  verified: Set<string>
  obstructed: Set<string>
  differences: Set<string>
  inspected: Set<string>
}
export type BuildingRow = {
  id: string
  segment: string
  street: string
  side: string
  district: string
  status: keyof typeof labels
}
export const labels = {
  verified: 'Five checks passed',
  mismatch: 'Mismatch to resolve',
  partial: 'Partial view',
  blocked: 'View blocked',
  overhead: 'Overhead only',
}
type Location = [number, number] | null
export const curbStatus = {
  discrepancy: 'Curb mismatch',
  'within-tolerance': 'Within tolerance',
  'insufficient-survey': 'Survey incomplete',
  'insufficient-game': 'Game geometry incomplete',
  partial: 'Partial comparison',
}
export type StreetNode = { streets: string; at: [number, number]; status: keyof typeof curbStatus; blocks: string[] }
export type Sites = {
  nodes: Record<string, StreetNode>
  land: Record<string, Location>
  parks: Record<string, { at: Location; overlap: Record<string, [number, Location]> }>
}
export type AuditBlock = {
  code: string
  rows: BuildingRow[]
  passed: number
  checked: number
  nodes?: string[]
  land?: Location
  parks?: { name: string; area: number; at: Location }[]
}
export function auditBlocks(streets: Streets, geo: Geography, proof: Evidence) {
  const blocks = new Map<string, AuditBlock>()
  const known = new Set<string>()
  const counts = { verified: 0, mismatch: 0, partial: 0, blocked: 0, overhead: 0 }
  for (const segment of streets.segments) {
    const [cnn, street, area] = segment
    const rows = segment[segment.length - 1] as [string, string, number, number, number, number][]
    for (const [id, side] of rows) {
      const code = geo.blocks[geo.byId[id]]
      if (!code || known.has(id)) throw Error('Missing or duplicate footprint ' + id)
      known.add(id)
      const block: AuditBlock = blocks.get(code) ?? { code, rows: [], passed: 0, checked: 0 }
      const status = proof.verified.has(id)
        ? 'verified'
        : proof.differences.has(id)
          ? 'mismatch'
          : proof.obstructed.has(id)
            ? 'blocked'
            : proof.inspected.has(id)
              ? 'partial'
              : 'overhead'
      counts[status]++
      if (status === 'verified') block.passed++
      if (status !== 'overhead') block.checked++
      block.rows.push({ id, street, segment: cnn, side, district: streets.districts[area], status })
      blocks.set(code, block)
    }
  }
  if (known.size !== streets.summary.footprints || known.size !== Object.keys(geo.byId).length)
    throw Error('Street and block inventories disagree')
  return { blocks, counts, total: known.size }
}

// The park inventory may add blocks. It cannot change the building denominator.
export function attachSites(blocks: Map<string, AuditBlock>, sites: Sites) {
  for (const [code, land] of Object.entries(sites.land)) {
    const block: AuditBlock = blocks.get(code) ?? { code, rows: [], passed: 0, checked: 0 }
    block.land = land
    block.parks = []
    block.nodes = []
    blocks.set(code, block)
  }
  for (const [id, node] of Object.entries(sites.nodes)) {
    if (!Object.hasOwn(curbStatus, node.status)) throw Error('Unknown curb status ' + id)
    for (const code of node.blocks) {
      const block = blocks.get(code)
      if (!block?.nodes) throw Error('Missing intersection block ' + code)
      block.nodes.push(id)
    }
  }
  const properties = new Map<string, AuditBlock[]>()
  for (const [name, { overlap }] of Object.entries(sites.parks)) {
    const list: AuditBlock[] = []
    for (const [code, [area, at]] of Object.entries(overlap)) {
      const block = blocks.get(code)
      if (!block?.parks) throw Error('Missing park block ' + code)
      block.parks.push({ name, area, at })
      list.push(block)
    }
    if (list.length) properties.set(name, list)
  }
  return properties
}

// These are work queues. A building pass alone never signs off a block.
export function reviewQueue(block: AuditBlock, complete: boolean) {
  if (complete || !block.passed) return
  const remaining = block.rows.length - block.passed
  if (remaining === 0) return 'perimeter'
  if (remaining === 1 || remaining === 2) return 'near'
}

type Signoff = {
  ids: string[]
  inspected: string
  frontages: string
  publicSites: string
  evidence: string
  parks?: Record<string, string>
  intersections?: Record<string, string>
}
export function signedOff(block: AuditBlock, signoffs: Record<string, Signoff>) {
  const review = signoffs[block.code]
  if (
    !review ||
    (!block.rows.length && !block.land) ||
    block.rows.length !== block.passed ||
    !/^\d{4}-\d{2}-\d{2}$/.test(review.inspected)
  )
    return false
  if (!review.frontages.trim() || !review.publicSites.trim() || !review.evidence.startsWith('https://')) return false
  const parks = block.parks ?? []
  if (Object.keys(review.parks ?? {}).length !== parks.length || parks.some((p) => !review.parks?.[p.name]?.trim()))
    return false
  const nodes = block.nodes ?? []
  if (
    Object.keys(review.intersections ?? {}).length !== nodes.length ||
    nodes.some((id) => !review.intersections?.[id]?.trim())
  )
    return false
  const ids = new Set(review.ids)
  return ids.size === review.ids.length && ids.size === block.rows.length && block.rows.every((row) => ids.has(row.id))
}
