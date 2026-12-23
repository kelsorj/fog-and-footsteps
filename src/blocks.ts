import signoffs from '../docs/block-signoffs.json'
import { loadIndex } from './auditIndex'
import { auditBlocks, signedOff, labels, type AuditBlock, type Geography, type Streets } from './blockAudit'
import { verifiedStreet, differences, inspected, obstructed } from './visualAudit'

const changes = [
  {
    code: '060759803001033',
    image: 'goldman',
    title: 'Goldman Tennis Center',
    note: 'The clubhouse now faces a sunken stadium court. All 16 full courts and five mini courts have markings, nets and fenced surrounds. The entrance passed its street check. The grounds remain open for review.',
    id: '0011349',
    shot: '167877286260345',
  },
  {
    code: '060750112002002',
    image: 'club',
    title: 'Pacific-Union Club',
    note: 'The brick storefronts at Mason and Sacramento are gone. The club now has brownstone wings, a fenced garden and a formal stair.',
    id: '0001136',
    shot: '206589228393805',
  },
  {
    code: '060750119021003',
    image: 'garage',
    title: 'Crocker Garage',
    note: 'Both driveways open into the first parking bay. The concrete screen, central planter and name band replace apartment windows.',
    id: '0001900',
    shot: '859010995339378',
  },
]
const num = (n: number) => n.toLocaleString('en-US')
function el<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T
}
function node(tag: string, text: string) {
  const s = document.createElement(tag)
  s.textContent = text
  return s
}
function link(text: string, url: string) {
  const a = document.createElement('a')
  a.textContent = text
  a.href = url
  return a
}
const search = el<HTMLInputElement>('search'),
  area = el<HTMLSelectElement>('district'),
  status = el<HTMLSelectElement>('status')
const prev = el<HTMLButtonElement>('prev'),
  next = el<HTMLButtonElement>('next')
async function start() {
  const [streets, geo] = await Promise.all([loadIndex<Streets>('streets'), loadIndex<Geography>('blocks')])
  const { blocks, counts, total } = auditBlocks(streets, geo, {
    verified: verifiedStreet,
    obstructed,
    inspected,
    differences,
  })
  const all = [...blocks.values()].sort(
    (a, b) => b.passed - a.passed || b.checked - a.checked || a.code.localeCompare(b.code),
  )
  const boundary = all.filter((b) => b.code.startsWith('06081'))
  const stats: [string, string][] = [
    ['Buildings with five checks', num(counts.verified) + ' / ' + num(total)],
    ['Street checks outstanding', num(total - counts.verified)],
    ['Views blocked', num(counts.blocked)],
    ['Overhead only', num(counts.overhead)],
    ['Blocks signed off', num(all.filter((b) => signedOff(b, signoffs)).length) + ' / ' + num(all.length)],
  ]
  for (const [title, count] of stats) {
    const box = node('div', title)
    box.prepend(node('strong', count))
    el('totals').append(box)
  }
  el('rule').textContent =
    ((counts.verified * 100) / total).toFixed(4) +
    '% of buildings verified · ' +
    (counts.verified - 1086).toLocaleString('en-US', { signDisplay: 'always' }) +
    ' since the 1,086 baseline · How blocks are counted'
  el('region').textContent =
    num(all.length - boundary.length) +
    ' San Francisco blocks and ' +
    num(boundary.length) +
    ' adjoining San Mateo County blocks are in the game. The latter contain ' +
    num(boundary.reduce((n, b) => n + b.rows.length, 0)) +
    ' buildings. Blocks with five checks for every building · ' +
    num(all.filter((b) => b.rows.length === b.passed).length)
  for (const district of [...streets.districts].sort()) area.add(new Option(district, district))
  for (const [key, label] of Object.entries(labels))
    status.add(new Option(label + ' · ' + num(counts[key as keyof typeof labels]), key))
  let page = 0
  const size = 10
  let selected = location.hash.slice(1) || changes[0].code
  let list: AuditBlock[] = []
  function render() {
    const block = list.find((b) => b.code === selected)
    const results = el('results'),
      rows = el('buildings')
    rows.replaceChildren()
    results.replaceChildren()
    el('sites').replaceChildren()
    el('found').textContent = num(list.length) + ' matching blocks'
    prev.disabled = !page
    next.disabled = (page + 1) * size >= list.length
    for (const b of list.slice(page * size, (page + 1) * size)) {
      const button = document.createElement('button')
      button.className = 'row'
      button.setAttribute('aria-pressed', String(b.code === selected))
      const detail = node('span', '')
      const streets = [...new Set(b.rows.map((r) => r.street))]
      detail.append(
        node('b', streets.slice(0, 2).join(' · ') + (streets.length > 2 ? ' …' : '')),
        node('small', b.code + ' · ' + (b.code.startsWith('06081') ? 'San Mateo County' : b.rows[0].district)),
      )
      button.append(detail, node('span', b.passed + ' / ' + b.rows.length))
      button.onclick = () => {
        selected = b.code
        render()
      }
      results.append(button)
    }
    el('selected').textContent = block ? 'Block ' + selected : 'No matching blocks'
    el('summary').textContent = block
      ? block.passed +
        ' of ' +
        block.rows.length +
        ' buildings passed · ' +
        block.checked +
        ' with a street comparison · ' +
        (signedOff(block, signoffs) ? 'Signed off' : 'Block open')
      : 'Try another street or clear the filters.'
    if (!block) return
    history.replaceState(null, '', '#' + selected)
    if (block.code === '060759803001033')
      el('sites').append(link('Goldman Tennis Center · Site review open ↗', './#goldman-tennis'))
    for (const r of block.rows) {
      const a = link('', './survey.html#' + r.segment + '/' + r.id)
      a.className = 'row'
      const detail = node('span', '')
      detail.append(node('b', r.street + ' · ' + r.side), node('small', 'Building ' + r.id))
      const state = node('span', labels[r.status] + ' ↗')
      state.className = r.status
      a.append(detail, state)
      rows.append(a)
    }
    rows.scrollTop = 0
  }
  function filter() {
    const q = search.value.trim().toUpperCase()
    list = all.filter((b) =>
      b.rows.some(
        (r) =>
          (!area.value || r.district === area.value) &&
          (!status.value || r.status === status.value) &&
          (!q || b.code.includes(q) || r.id.includes(q) || r.street.includes(q)),
      ),
    )
    const index = list.findIndex((b) => b.code === selected)
    page = index < 0 ? 0 : Math.floor(index / size)
    if (index < 0) selected = list[0]?.code ?? ''
    render()
  }
  function show(c: (typeof changes)[number]) {
    el('title').textContent = c.title
    el('change').textContent = c.note
    for (const side of ['before', 'after'])
      el<HTMLImageElement>(side).src = './audit/changes/' + c.image + '-' + side + '.png'
    const r = blocks.get(c.code)!.rows.find((b) => b.id === c.id)!
    el('actions').replaceChildren(
      link('Survey record', './survey.html#' + r.segment + '/' + r.id),
      link('Street photo ↗', 'https://www.mapillary.com/app/?pKey=' + c.shot),
    )
    if (c.image === 'goldman') el('actions').append(link('Explore courts ↗', './#goldman-tennis'))
    for (const button of el('switches').children)
      button.setAttribute('aria-pressed', String(button.textContent === c.title))
  }
  for (const c of changes) {
    const b = document.createElement('button')
    b.textContent = c.title
    b.onclick = () => {
      search.value = area.value = status.value = ''
      selected = c.code
      show(c)
      filter()
    }
    el('switches').append(b)
  }
  for (const input of [search, area, status]) input.oninput = filter
  for (const b of [prev, next])
    b.onclick = () => {
      page += b === prev ? -1 : 1
      selected = list[page * size].code
      render()
      el('results').scrollTop = 0
    }
  show(changes.find((c) => c.code === selected) ?? changes[0])
  filter()
  el('message').hidden = true
  document.querySelector('main')!.hidden = false
}
void start().catch((e) => {
  el('message').textContent = 'Cannot load the block inventory. ' + e.message
})
