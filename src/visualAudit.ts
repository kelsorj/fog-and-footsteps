import { exterior, streetCheck } from './streetEvidence'
import report from '../docs/visual-audit.json'

// Inspection notes describe one captured pair. They must never set the
// user's status, fill the checklist, or be counted as approval.
type Comparison = (typeof report.entries)[number]
const records = new Map<string, Comparison[]>()
for (const entry of report.entries) {
  const views = records.get(entry.id) ?? []
  views.push(entry)
  records.set(entry.id, views)
}

export const inspected = new Set([...records.keys()].filter((key) => key !== 'unity'))
export const verifiedStreet = new Set([...inspected].filter((id) => records.get(id)!.some(streetCheck)))
export const revisited = new Set([...inspected].filter((id) => records.get(id)!.some((r) => r.recheck)))
// Group by footprint, so a second angle can resolve an obstruction without
// double-counting a house or erasing a difference in another view.
export const differences = new Set(
  [...inspected].filter((id) => records.get(id)!.some((r) => r.finding === 'mismatch')),
)
export const obstructed = new Set(
  [...inspected].filter((id) => records.get(id)!.every((r) => r.finding === 'obscured' && !r.recheck?.photo)),
)
export const needsAngle = new Set(
  [...inspected].filter((id) => obstructed.has(id) || records.get(id)!.some((r) => r.finding === 'partial')),
)

export function showComparison(target: HTMLElement, id: string, angle?: string) {
  const views = records.get(id)?.filter((r) => !angle || r.view === angle)
  target.replaceChildren()
  target.hidden = !views?.length
  if (!views?.length) return
  const summary = document.createElement('summary')
  summary.textContent = 'Codex visual comparison · ' + report.inspected
  target.append(summary)
  for (const r of views) {
    const note = document.createElement('p')
    const label =
      r.finding === 'mismatch' ? 'Difference' : r.finding === 'obscured' ? 'Obscured' : 'Partial view'
    const camera = r.angle === 4 ? 'Aligned block view' : r.angle ? 'Alternate ' + r.angle : r.view
    note.textContent =
      [angle ? '' : camera, label, r.date + ' photo'].filter(Boolean).join(' · ') + ' — ' + r.note
    target.append(note)
    if (r.recheck) {
      if (r.recheck.alignedBaseline) {
        const before = document.createElement('p')
        before.textContent = 'Aligned block view · ' + r.recheck.alignedBaseline.note
        target.append(before)
      }
      const follow = document.createElement('p')
      follow.textContent = 'Rechecked · ' + r.recheck.revision + ' — ' + r.recheck.note
      target.append(follow)
      const evidence = streetCheck(r)
      if (evidence) {
        const title = document.createElement('strong')
        title.textContent = 'Street exterior verified · ' + evidence.inspected
        target.append(title)
        for (const key of Object.keys(exterior) as (keyof typeof exterior)[]) {
          const detail = document.createElement('p')
          detail.textContent = exterior[key] + ' · ' + evidence[key]
          target.append(detail)
        }
      }
    }
  }
}
