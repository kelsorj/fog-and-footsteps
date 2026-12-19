import './oceanAudit.css'
import { plazaOutline, platformLanes, terminalDrive, origin, a, b } from './unityLayout'
import * as T from 'three'
import { contains, type Building } from './geometry'
import {
  sites,
  blocks as blockNames,
  buildings as buildingSites,
  spaces,
  checks,
  states,
  revision,
  modelRevision,
  reviewProgress,
  buildingStatus,
  lastReview,
  validReview,
  type Status,
  type Review,
} from './buildingReview'

type Pose = {
  x: number
  z: number
  yaw: number
  pitch: number
  lat: number
  lng: number
  by: string
  source: string
  date: string
}
const endpoint = './api/building-reviews'
const headers = { 'X-Building-Review': '1' }
const store = 'sf.building-reviews'
const statusKeys = Object.keys(states) as Status[]
const allViews = sites.flatMap((s) => Object.keys(s.views))
const buildingViewCount = buildingSites.reduce((n, site) => n + Object.keys(site.views).length, 0)
const spaceViewCount = allViews.length - buildingViewCount
const surveyUrl = new URL('./unitySurvey.json', import.meta.url).href
const link = (url: string, name: string) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`

export function pickBuilding(camera: T.Camera, x: number, y: number, buildings: Building[]) {
  const cast = new T.Raycaster()
  cast.setFromCamera(new T.Vector2(x, y), camera)
  const ray = cast.ray,
    hit = new T.Vector3()
  let best = Infinity,
    id = ''
  for (const b of buildings) {
    const test = () => {
      const d = ray.origin.distanceTo(hit)
      if (d < best) {
        best = d
        id = b.id
      }
    }
    if (ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -b.top), hit) && contains(b.p, hit.x, hit.z))
      test()
    for (const [i, [a, c]] of b.p.entries()) {
      const [u, v] = b.p[(i + 1) % b.p.length]
      const bottom = b.id === '0136561' ? b.top - 1 : b.base - 2
      const l = new T.Vector3(a, bottom, c),
        r = new T.Vector3(u, bottom, v),
        t = new T.Vector3(u, b.top, v)
      if (
        ray.intersectTriangle(l, r, t, false, hit) ||
        ray.intersectTriangle(l, t, new T.Vector3(a, b.top, c), false, hit)
      )
        test()
    }
  }
  return /^\d{7}$/.test(id) ? id : undefined
}

function streetMap(buildings: Building[], block: number) {
  const polygons = sites
    .map((site, i) => {
      if ((site.block ?? 0) !== block) return ''
      const pts = site.publicSpace
        ? plazaOutline
        : buildings
            .find((item) => item.id === site.id)!
            .p.map(([x, z]) => [
              a * (x - origin[0]) + b * (z - origin[1]),
              a * (z - origin[1]) - b * (x - origin[0]),
            ])
      return `<polygon data-site="${i}" points="${pts.map((p) => p.join(',')).join(' ')}"><title>${site.name}</title></polygon>`
    })
    .join('')
  if (block) {
    const left = [0, -107, -196, -241][block]
    const span = [0, 124, 121, 89][block]
    const labels = [
      [-219, -30, 'Plymouth'],
      [-185, 32, 'Plymouth'],
      [-102, -32, 'Brighton'],
      [-87, 32, 'Brighton'],
      [-6, -34, 'Lee'],
      [7, 30, 'Lee'],
    ] as const
    return `<svg viewBox="${left} -62 ${span} 119" role="group" aria-label="${blockNames[block]}">
    <g stroke="#394d5a" stroke-width="8" fill="none">
    <path d="M-250 0 H22" stroke-width="16"/><path d="M-221 -65L-220 0 M-185 0L-173 55 M-103 -65L-102 -8 M-93 0L-80 60 M-13 -64L0 0L16 58"/>
    </g>
    <path stroke="#566976" stroke-width=".5" d="M-250 -1H22 M-250 1H22"/>
    ${polygons}
    <g fill="#edf4f4" text-anchor="middle" font-weight="600" font-size="5">
    <text x="${left + span / 2}" y="1.5">Ocean Ave</text>
    ${labels.map(([x, z, name]) => `<text transform="translate(${x} ${z}) rotate(${z < 0 && x < -90 ? 90 : 76})">${name}</text>`).join('')}
    </g></svg>`
  }
  return `<svg viewBox="-10 -84 185 137" aria-label="Pick a building or public space on Ocean Avenue" role="group">
 <g stroke="#394d5a" fill="none" stroke-width="8">
 ${[terminalDrive, ...platformLanes].map((path) => `<polyline points="${path.map((pt) => pt.join(',')).join(' ')}" stroke-width="4"/>`).join('')}
 <path d="M-16 0H178" stroke-width="16"/><path d="M-13 -64 L0 0 16 58 M92 0 L108 58 M144 -65 L163 0 177 11"/>
 </g>
 <g stroke="#566976" stroke-width=".55"><path d="M-12 -1H175 M-12 1H175"/></g>
 ${polygons}
 <g fill="#e5edf0" text-anchor="middle" font-size="5" font-weight="600">
 <text x="78" y="1.9" stroke="#394d5a" stroke-width="2" paint-order="stroke">Ocean Ave</text>
 <text transform="translate(9 30) rotate(75)">Lee Ave</text>
 <text transform="translate(101 31) rotate(75)">Harold</text>
 <text transform="translate(156 -32) rotate(74)">Frida Kahlo</text></g>
 </svg>`
}

export function oceanAudit(walk: (pose: Pose) => void) {
  const d = document.createElement('dialog')
  d.id = 'ocean-audit'
  d.setAttribute('aria-labelledby', 'oa-title')
  document.body.append(d)
  const get = <E extends HTMLElement = HTMLElement>(id: string) => d.querySelector<E>('#oa-' + id)!
  let index = 0,
    view = allViews[0],
    before = false,
    previousHash = ''
  let log: Review[] = [],
    local = false,
    busy = false,
    token = 0
  let poses: Record<string, Pose>, blocks: Building[]
  let comparison: typeof import('./visualAudit') | undefined
  const drafts = new Map<string, Review>()
  const form = (): Review => ({
    site: sites[index].id,
    view,
    revision: modelRevision(sites[index].id),
    time: new Date().toISOString(),
    status: get<HTMLSelectElement>('verdict').value as Status,
    notes: get<HTMLTextAreaElement>('notes').value,
    passed: Array.from(d.querySelectorAll<HTMLInputElement>('input[type=checkbox]'), (e) => e.checked),
  })
  const draftKey = () => store + '.draft.' + modelRevision(sites[index].id) + '.' + view
  function remember() {
    const r = form()
    drafts.set(view, r)
    try {
      localStorage.setItem(draftKey(), JSON.stringify(r))
      get('message').textContent = 'Draft on this device'
    } catch {
      get('message').textContent = 'Draft in memory only'
    }
  }
  function renderMenu() {
    const section = sites[index].block ?? 0
    const select = get<HTMLSelectElement>('block')
    select.innerHTML = blockNames
      .map((name, i) => {
        const group = sites.filter((s) => (s.block ?? 0) === i)
        const reviewed = group.filter((s) =>
          Object.keys(s.views).every((v) => {
            const r = lastReview(log, s.id, v)
            return r && r.status !== 'unreviewed'
          }),
        ).length
        return `<option value="${i}">${name} · ${reviewed}/${group.length}</option>`
      })
      .join('')
    select.value = String(section)
    get('map').innerHTML = streetMap(blocks, section)
    const statuses = sites.map((s) => buildingStatus(log, s))
    const count = buildingSites.filter((s) => buildingStatus(log, s) === 'verified').length
    const n = buildingSites.reduce(
      (n, s) =>
        n + Object.keys(s.views).filter((v) => lastReview(log, s.id, v)?.status === 'verified').length,
      0,
    )
    const { buildings, buildingViews, views, pending } = reviewProgress(log)
    get('coverage').textContent =
      `${buildings} of ${buildingSites.length} buildings reviewed · ${buildingViews} of ${buildingViewCount} views`
    get('verified').textContent =
      `${count} of ${buildingSites.length} buildings verified · ${n} of ${buildingViewCount} views`
    get('spaces').textContent =
      `${spaces.map((s) => s.name).join(', ')} · ${views - buildingViews} of ${spaceViewCount} views reviewed`
    get<HTMLProgressElement>('bar').value = views
    const next = get<HTMLButtonElement>('pending')
    next.hidden = !pending.length
    next.textContent = `Next pending view (${pending.length}) →`
    next.onclick = () => {
      const current = pending.findIndex((p) => p.index === index && p.view === view)
      const target = pending[(current + 1) % pending.length]
      if (target) {
        before = false
        choose(target.index, target.view)
      }
    }
    get('list').innerHTML = sites
      .map((s, i) => {
        if ((s.block ?? 0) !== section) return ''
        const [label, color] = states[statuses[i]]
        return `<button data-site="${i}" title="${label}" aria-label="${s.name}, ${label}" aria-current="${index === i}"><i style="background:${color}"></i><span>${s.name}<small>${s.address}</small></span></button>`
      })
      .join('')
    d.querySelectorAll<SVGPolygonElement>('polygon[data-site]').forEach((p) => {
      const i = Number(p.dataset.site)
      p.setAttribute('fill', states[statuses[i]][1])
      p.classList.toggle('selected', i === index)
    })
    get('list').querySelector('[aria-current=true]')!.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function renderPhotos() {
    const p = poses[view]
    get<HTMLImageElement>('photo').src = './ocean/' + view + '.webp'
    get<HTMLImageElement>('image').src = './ocean/' + view + (before ? '-before' : '-model') + '.webp'
    get('model').textContent = before ? 'Original game' : 'Rebuilt model'
    get('original').setAttribute('aria-pressed', String(before))
    get('rebuilt').setAttribute('aria-pressed', String(!before))
    get('date').textContent = p.date
    get('sources').innerHTML =
      link(p.source, 'Mapillary · ' + p.by) +
      ' · ' +
      link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0') +
      ' · cropped'
    get('more').innerHTML =
      (sites[index].publicSpace
        ? `<a href="${surveyUrl}" download="unity-survey.json">Survey · ODbL ↓</a>`
        : '') +
      ' &nbsp; ' +
      (sites[index].osm
        ? link('https://www.openstreetmap.org/way/' + sites[index].osm, 'OpenStreetMap ↗')
        : link('https://data.sf.gov/d/ynuv-fyni', 'DataSF ↗'))
  }
  function setupVerdict() {
    const select = get<HTMLSelectElement>('verdict'),
      complete = form().passed.every(Boolean)
    select.querySelector<HTMLOptionElement>('option[value="verified"]')!.disabled = !complete
    if (!complete && select.value === 'verified') select.value = 'reconstructed'
    select.style.color = states[select.value as Status][1]
    get('rule').textContent = complete
      ? 'This view can be verified.'
      : 'Check all five details to enable Verified.'
  }
  function choose(i: number, key?: string) {
    index = (i + sites.length) % sites.length
    const s = sites[index]
    view = key && Object.hasOwn(s.views, key) ? key : Object.keys(s.views)[0]
    history.replaceState(null, '', '#building-' + s.id + (view === Object.keys(s.views)[0] ? '' : '-' + view))
    const [label, color] = states[buildingStatus(log, s)]
    get('overall').textContent = label
    get('overall').style.color = color
    get('name').textContent = s.name
    get('address').textContent = s.address + (s.publicSpace ? '' : '  ·  ' + s.id)
    const items = s.checks ?? checks
    get('checklist').innerHTML = items.map((c) => `<label><input type="checkbox"> ${c}</label>`).join('')
    get('focus').textContent = s.focus
    comparison?.showComparison(get('comparison'), s.id, view)
    get('views').innerHTML = Object.entries(s.views)
      .map(([v, n]) => {
        const current = lastReview(log, s.id, v)
        const status = current?.status ?? 'reconstructed'
        const hint = current
          ? 'Saved · ' + states[status][0]
          : log.some((r) => r.site === s.id && r.view === v)
            ? 'Model updated'
            : 'No saved review'
        return `<button data-view="${v}" aria-pressed="${view === v}" title="${hint}"><i style="background:${states[status][1]}"></i>${n}</button>`
      })
      .join('')
    let draft = drafts.get(view)
    if (!draft)
      try {
        const cached = JSON.parse(localStorage.getItem(draftKey()) || 'null')
        if (validReview(cached) && cached.revision === modelRevision(s.id) && cached.view === view)
          draft = cached
      } catch {}
    const saved = lastReview(log, s.id, view)
    const r = draft ?? saved
    get<HTMLSelectElement>('verdict').value = r?.status ?? 'reconstructed'
    get<HTMLTextAreaElement>('notes').value = r?.notes ?? ''
    d.querySelectorAll<HTMLInputElement>('input[type=checkbox]').forEach(
      (c, i) => (c.checked = r?.passed[i] ?? false),
    )
    get('message').textContent = draft
      ? 'Unsaved draft'
      : local
        ? 'Browser storage only'
        : saved
          ? 'Saved in workspace'
          : 'Saves in this workspace'
    get('history').replaceChildren()
    const records = log.filter((r) => r.site === s.id && r.view === view).reverse()
    const update = get('update')
    update.hidden = !!saved || !records.length
    update.textContent = update.hidden
      ? ''
      : 'Model updated since your last review.' +
        (records[0].notes ? ' Previous note — ' + records[0].notes : '')
    get('summary').textContent = 'Review history (' + records.length + ')'
    for (const entry of records) {
      const item = document.createElement('p')
      const pending = items.filter((_, i) => !entry.passed[i])
      item.textContent =
        states[entry.status][0] +
        ' · ' +
        new Date(entry.time).toLocaleString() +
        ' · ' +
        entry.revision +
        '\n' +
        (pending.length ? 'Unchecked · ' + pending.join(' / ') + '\n' : '') +
        entry.notes
      get('history').append(item)
    }
    setupVerdict()
    renderMenu()
    renderPhotos()
    get('workspace').scrollTop = 0
  }
  async function save() {
    if (busy) return
    const record = form()
    if (!validReview(record)) return
    busy = true
    get<HTMLButtonElement>('save').disabled = true
    get('message').textContent = 'Saving…'
    const key = draftKey()
    try {
      if (local) {
        localStorage.setItem(store, JSON.stringify([...log, record]))
        log.push(record)
      } else {
        const reply = await fetch(endpoint, {
          method: 'POST',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        })
        if (!reply.ok) throw Error()
        const saved = await reply.json()
        if (!validReview(saved)) throw Error()
        log.push(saved)
      }
      const newer = drafts.get(record.view)
      if (!newer || newer.time <= record.time) {
        drafts.delete(record.view)
        try {
          localStorage.removeItem(key)
        } catch {}
      }
      if (d.open && get('workspace') && record.view === view) choose(index, view)
      else if (d.open && get('workspace')) renderMenu()
    } catch {
      get('message').textContent = 'Save failed. Draft retained.'
    } finally {
      busy = false
      if (get('save')) get<HTMLButtonElement>('save').disabled = false
    }
  }
  function draw() {
    d.innerHTML = `<aside>
    <div class="oa-kicker">Building audit</div><h2 id="oa-title">Ocean Avenue</h2>
    <span id="oa-progress"><span id="oa-coverage"></span><br><span id="oa-verified"></span><br><span id="oa-spaces"></span></span>
    <progress id="oa-bar" aria-label="Views reviewed" max="${allViews.length}"></progress>
    <select id="oa-block" aria-label="Ocean Avenue block"></select>
    <div id="oa-map"></div>
    <button id="oa-pending"></button>
    <div id="oa-list" aria-label="Buildings and public spaces"></div>
    <a href="./survey.html" id="oa-city">Citywide survey ↗</a><button id="oa-export">Export reviews ↓</button>
    </aside>
    <section id="oa-workspace">
     <header><div><div class="oa-kicker"><span id="oa-address"></span> · <span id="oa-overall"></span></div><h2 id="oa-name"></h2></div>
     <div class="oa-group"><button id="oa-prev" aria-label="Previous building">←</button><button id="oa-next" aria-label="Next building">→</button>
     <button id="oa-close" aria-label="Close audit">×</button></div></header>
     <div class="oa-line"><div id="oa-views" class="oa-group"></div>
     <div class="oa-group"><button id="oa-original">Original</button><button id="oa-rebuilt">Rebuilt</button></div></div>
     <div id="oa-pair">
     <button id="oa-ref" title="Enlarge street photo"><img id="oa-photo" alt="Street photograph"><span>Street photo · <b id="oa-date"></b></span></button>
     <button id="oa-game" title="Enlarge game render"><img id="oa-image" alt="Matched game render"><span id="oa-model"></span></button>
     </div>
     <div class="oa-line oa-credit"><span id="oa-sources"></span><span id="oa-more"></span></div>
     <div class="oa-line oa-callout"><p id="oa-focus"></p><button id="oa-walk">Walk here ↗</button></div>
     <details id="oa-comparison" hidden></details>
     <p id="oa-update" hidden></p>
     <div class="oa-review">
       <div><h3>Details that match</h3><div id="oa-checklist"></div></div>
       <div><h3><label for="oa-notes">Notes for this view</label></h3>
       <textarea id="oa-notes" maxlength="4000" placeholder="What needs changing? Mention the side, color or detail."></textarea>
       <div class="oa-line"><select id="oa-verdict" aria-label="Review status">${statusKeys.map((k) => `<option value="${k}">${states[k][0]}</option>`).join('')}</select>
       <button id="oa-save">Save review</button></div>
       <div class="oa-line oa-credit"><span id="oa-rule"></span><span role="status" id="oa-message"></span></div></div>
     </div>
     <details><summary id="oa-summary"></summary><div id="oa-history"></div></details>
    </section>
    <div id="oa-lightbox" hidden><button id="oa-back">× Close</button><img id="oa-large" alt="Enlarged comparison"><button id="oa-flip">Switch image</button></div>`
    get<HTMLSelectElement>('block').onchange = () => {
      before = false
      choose(sites.findIndex((s) => (s.block ?? 0) === Number(get<HTMLSelectElement>('block').value)))
    }
    get('verdict').onchange = () => {
      setupVerdict()
      remember()
    }
    get('notes').oninput = remember
    get('checklist').onchange = () => {
      setupVerdict()
      remember()
    }
    get('save').onclick = save
    get('walk').onclick = () => {
      close()
      walk(poses[view])
    }
    get('close').onclick = close
    get('prev').onclick = () => choose(index - 1)
    get('next').onclick = () => choose(index + 1)
    get('original').onclick = () => {
      before = true
      renderPhotos()
    }
    get('rebuilt').onclick = () => {
      before = false
      renderPhotos()
    }
    const enlarge = (photo: boolean) => {
      get('workspace').inert = true
      d.querySelector('aside')!.inert = true
      get('lightbox').hidden = false
      get<HTMLImageElement>('large').src = get<HTMLImageElement>(photo ? 'photo' : 'image').src
      get('flip').textContent = photo
        ? 'Show ' + get('model').textContent?.toLowerCase()
        : 'Show street photo'
      get('flip').onclick = () => enlarge(!photo)
      get('flip').focus()
    }
    get('back').onclick = () => {
      get('lightbox').hidden = true
      get('workspace').inert = false
      d.querySelector('aside')!.inert = false
      get('ref').focus()
    }
    get('ref').onclick = () => enlarge(true)
    get('game').onclick = () => enlarge(false)
    get('export').onclick = () => {
      const a = document.createElement('a')
      a.download = 'ocean-avenue-reviews.json'
      a.href = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify(
              {
                revision,
                checks,
                sites: sites.map((s) => ({
                  ...s,
                  revision: modelRevision(s.id),
                  status: buildingStatus(log, s),
                })),
                poses,
                log,
              },
              null,
              2,
            ),
          ],
          { type: 'application/json' },
        ),
      )
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }
  }
  function close() {
    token++
    if (location.hash.startsWith('#building-'))
      history.replaceState(null, '', previousHash || location.pathname + location.search)
    d.close()
  }
  d.oncancel = (e) => {
    e.preventDefault()
    if (get('lightbox') && !get('lightbox').hidden) get('back').click()
    else close()
  }
  d.onkeydown = (e) => e.stopPropagation()
  d.onclick = (e) => {
    const button = (e.target as Element).closest<HTMLElement>('[data-site],[data-view]')
    if (button?.dataset.site) choose(+button.dataset.site)
    if (button?.dataset.view) choose(index, button.dataset.view)
  }
  async function open(id?: string, angle?: string) {
    const n = ++token
    if (!d.open) {
      before = false
      previousHash = location.hash.startsWith('#building-') ? '' : location.hash
      d.showModal()
    }
    d.innerHTML = '<p class="oa-loading">Loading Ocean Avenue…</p>'
    try {
      // Only this dialog needs the citywide comparison notes. A missing
      // report must not prevent opening the buildings or playing the game.
      const [records, notes] = await Promise.all([
        fetch(endpoint, { headers })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        import('./visualAudit').catch(() => undefined),
      ])
      if (n !== token) return
      comparison = notes
      local = !Array.isArray(records)
      log = (local ? JSON.parse(localStorage.getItem(store) || '[]') : records).filter(validReview)
      if (!blocks) {
        const [data, west, photos] = await Promise.all(
          ['./world/-21_27.json', './world/-22_27.json', './ocean/views.json'].map((url) =>
            fetch(url).then((r) => r.json()),
          ),
        )
        blocks = data.b.concat(west.b)
        poses = photos
      }
      if (n !== token) return
      draw()
      const next = id ? sites.findIndex((s) => s.id === id) : index
      choose(Math.max(0, next), id ? angle : view)
      get('close').focus({ preventScroll: true })
    } catch {
      if (n !== token) return
      d.innerHTML =
        '<p class="oa-loading">Could not load Ocean Avenue. <button id="oa-close">Close</button></p>'
      get('close').onclick = close
    }
  }
  return { dialog: d, open, close }
}
