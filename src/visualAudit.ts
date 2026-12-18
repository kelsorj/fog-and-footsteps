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
export const revisited = new Set([...inspected].filter((id) => records.get(id)!.some((r) => r.recheck)))
export const needsAngle = new Set(
  [...inspected].filter((id) => {
    const views = records.get(id)!
    return (
      views.some((r) => r.finding === 'partial') ||
      views.every((r) => r.finding === 'obscured' && !r.recheck?.photo)
    )
  }),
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
    const camera = r.angle ? 'Alternate ' + r.angle : r.view
    note.textContent =
      [angle ? '' : camera, label, r.date + ' photo'].filter(Boolean).join(' · ') + ' — ' + r.note
    target.append(note)
    if (r.recheck) {
      const follow = document.createElement('p')
      follow.textContent = 'Rechecked · ' + r.recheck.revision + ' — ' + r.recheck.note
      target.append(follow)
    }
  }
}
