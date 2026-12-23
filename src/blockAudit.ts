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
export type Sites = {
  land: Record<string, Location>
  parks: Record<string, { at: Location; overlap: Record<string, [number, Location]> }>
}
export type AuditBlock = {
  code: string
  rows: BuildingRow[]
  passed: number
  checked: number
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
    blocks.set(code, block)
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

type Signoff = {
  ids: string[]
  inspected: string
  frontages: string
  publicSites: string
  evidence: string
  parks?: Record<string, string>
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
  const ids = new Set(review.ids)
  return ids.size === review.ids.length && ids.size === block.rows.length && block.rows.every((row) => ids.has(row.id))
}
