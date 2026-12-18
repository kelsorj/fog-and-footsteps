// A captured view, an automated lead and a reviewer's judgement are separate records.
const $ = (id) => document.getElementById(id)
// Preserve the old lead IDs so notes survive the surface corrections.
const freeways = [
  'sixth-seventh',
  'eighth-ninth',
  'bryant-ten',
  'central-split',
  'bayshore-split',
  'octavia-ramps',
  'vermont-ramp',
  'potrero-ramps',
  'king-sixth',
  'mariposa-ramps',
  'pennsylvania-ramps',
  'alemany-split',
  'silver-ramps',
  'paul-ramps',
  'third-bayshore',
  'alemany-west',
  'bosworth-ramps',
  'geneva-ramps',
  'san-jose-ramps',
  'daly-border',
]
const waterfront = [
  'ferry-building',
  'harry-bridges',
  'embarcadero-plaza',
  'ferry-plaza',
  'oracle-park',
  'home-plate',
  'china-basin',
  'mission-creek',
  'mission-bay',
  'chase-center',
]
const west = [
  'treasure-island',
  'east-span',
  'way-28353177',
  'way-133809962',
  'way-1561749820',
  'way-1561749816',
  'way-99060801',
  'way-99060807',
  'way-133809964',
  '5-landmark',
  '5-junction',
  'hangars',
  'relation-19585233',
  'way-1428380764',
  'cityside',
  '5-open',
  'ti-landing',
  'yerba-buena',
  'west-span',
  'double-deck',
  'rincon',
  'harrison-loop',
  'first-essex',
  'fremont-exit',
  'third-decks',
  'fourth-fifth',
  'mission-first',
  ...waterfront,
  ...freeways,
]
const tour = (mode) =>
  mode === 'west' ? west : mode === 'freeways' ? freeways : mode === 'waterfront' ? waterfront : null
const observations = {
  'treasure-island': [
    'Updated',
    'Follow the causeway between the flat island and the wooded hill. Check the new waterfront, fields and bridge. The Oakland shore is distant scenery.',
  ],
  'east-span': [
    'Updated',
    'The east span now has separate curved decks, a single tower and a bike path. Inspect the ramp connections and the change in deck heights by the tunnel.',
  ],
  'way-28353177': [
    'Check',
    'The field was classified as a sports center and missed by the first screen. Verify the diamond orientation and the boundary with the construction parcel.',
  ],
  'way-133809962': [
    'Check',
    'The Ketcham diamond now appears beside the soccer fields. Check home plate, the outfield edge and nearby structures.',
  ],
  'way-1561749820': [
    'Updated',
    'The Glens complex now includes the main field and three small pitches. Spectator facilities and fencing still need a closer look.',
  ],
  'way-1561749816': [
    'Updated',
    'Check the sidelines and the spacing of the three smaller pitches along the main field. The white markings are illustrative.',
  ],
  'way-99060801': [
    'Updated',
    'The smaller Gaelic field now has grass and field lines. Check the setback from the road and the neighboring field.',
  ],
  'way-99060807': [
    'Check',
    'The mapped grass footprint is unusually wide for one Gaelic pitch. Verify how it is subdivided before accepting the markings.',
  ],
  'way-133809964': [
    'Check',
    'The Job Corps diamond is now visible beside the courts. Check its orientation and the buildings along the edge.',
  ],
  '5-landmark': [
    'Check',
    'The two-story Job Corps building now uses the public building footprint and height. Check the entrance, facade and parking areas.',
  ],
  '5-junction': [
    'Check',
    'The island roads now follow the mapped street network. Verify which sections of Avenue D and 4th remain open during redevelopment.',
  ],
  hangars: [
    'Updated',
    'Buildings 2 and 3 now have broad doors and vaulted roofs. Check the apron and shoreline in front of both hangars.',
  ],
  'relation-19585233': [
    'Check',
    'The plaza and curved terminal now appear beside Avenue of the Palms. Check the paving, planting and access from the ferry.',
  ],
  'way-1428380764': [
    'Check',
    'The marina now has docks and a promenade. Check the connection between the ramps and the shore. Boat locations are illustrative.',
  ],
  cityside: [
    'Updated',
    'Isle House now rises above its podium beside the waterfront park. Check the neighboring blocks against the latest construction phase.',
  ],
  '5-open': [
    'Updated',
    'The waterfront lawn now has footpaths and trees. Compare the promenade and the edge of the park along the water.',
  ],
  'ti-landing': [
    'Updated',
    'Check the floating landing, covered waiting area and breakwater. The pier is visual only.',
  ],
  'yerba-buena': [
    'Updated',
    'The hill now has trees, paths and the summit park. The freeway stops at the tunnel portals. Check the hillside roads and beach access.',
  ],
  'west-span': [
    'Updated',
    'Follow the two suspension sections over the central anchorage to San Francisco. Check tower spacing and the two decks.',
  ],
  'double-deck': [
    'Updated',
    'Follow the upper deck into San Francisco and the lower deck toward Oakland. Check the gap between them where the steel trusses end.',
  ],
  rincon: [
    'Updated',
    'Both decks now carry through Rincon Hill above the streets. Check the approaches where the ramps start to peel away.',
  ],
  'harrison-loop': [
    'Updated',
    'Trace the Harrison exit from the upper deck, over the Sterling entrance and back under both decks. Check the opening at each merge.',
  ],
  'first-essex': [
    'Updated',
    'Follow the entrances from 1st and Essex to the lower deck. Check the clearance beneath the westbound exits.',
  ],
  'fremont-exit': [
    'Updated',
    'Follow the upper deck exit to the Fremont and Folsom split. Check the separate elevated bus connection to the Transbay terminal.',
  ],
  'third-decks': [
    'Updated',
    'Look east from the parallel roadways at 3rd. The eastbound lanes should pass under the westbound lanes toward the bridge.',
  ],
  'fourth-fifth': [
    'Updated',
    'Trace the 4th and 5th Street entrances and exits across the freeway. Check the crossings at different heights and where each ramp meets the street.',
  ],
  'mission-first': [
    'Updated',
    'Four tree records shared one spot inside the junction. Check the clear lane and crosswalk ahead, then walk past 1st to inspect the sidewalk trees.',
  ],

  'sixth-seventh': [
    'Updated',
    'Follow both directions from 6th. Check the 7th Street split and where the Bryant entrance joins the eastbound lanes.',
  ],
  'eighth-ninth': [
    'Updated',
    'Follow the exit above the Harrison entrance to the separate 8th Street and 9th Street branches.',
  ],
  'bryant-ten': [
    'Updated',
    'Trace the US 101 northbound exit to 9th at Bryant, then follow the separate 10th Street entrance south over Brannan.',
  ],
  'central-split': [
    'Updated',
    'Check both flyovers between the Central Freeway and I-80. Look underneath for the 10th Street ramp and Potrero Avenue.',
  ],
  'bayshore-split': [
    'Updated',
    'Follow the westbound merge onto US 101 South. The northbound road crosses above it on its way to the Central Freeway.',
  ],
  'octavia-ramps': [
    'Updated',
    'Trace both directions to Market at Octavia. Check the Mission and Duboce split and the 13th Street entrance loop.',
  ],
  'vermont-ramp': [
    'Updated',
    'Follow the northbound exit up to Vermont at Mariposa and look for a step where it leaves the freeway.',
  ],
  'potrero-ramps': [
    'Updated',
    'Check the separate Potrero, Bayshore and Cesar Chavez branches. Follow both approaches over the lower streets.',
  ],
  'king-sixth': [
    'Updated',
    'Follow King and 6th separately across Mission Creek. The northbound 6th exit crosses over both through roads.',
  ],
  'mariposa-ramps': [
    'Updated',
    'Check the stacked Mariposa and 18th Street movements on both sides. Pay particular attention to the steep uphill transitions.',
  ],
  'pennsylvania-ramps': [
    'Updated',
    'Check the 25th Street fork, Pennsylvania entrances and long northbound exit. The warehouses should clear both decks.',
  ],
  'alemany-split': [
    'Updated',
    'Trace the four turns from US 101 to I-280 and the four in reverse. Check that the Alemany branches remain accessible below.',
  ],
  'silver-ramps': [
    'Updated',
    'Follow the southbound and northbound Silver exits below the freeway connectors. Check the divided Silver Avenue bridge.',
  ],
  'paul-ramps': [
    'Updated',
    'Follow the Paul exit to San Bruno and Mansell, then check the Bayshore entrances and the Paul Avenue underpass.',
  ],
  'third-bayshore': [
    'Updated',
    'Check the split to 3rd and the beginning of the Candlestick exit. The southern continuation is outside the terrain.',
  ],
  'alemany-west': [
    'Updated',
    'Check both pairs of Alemany ramps and the crossings at the ends of this section.',
  ],
  'bosworth-ramps': [
    'Updated',
    'Trace the Bosworth and San Jose entrances, then check the Monterey crossings and San Jose exit beneath I-280.',
  ],
  'geneva-ramps': [
    'Updated',
    'Follow the Ocean and Geneva approaches on either side. Both divided streets cross above the freeway.',
  ],
  'san-jose-ramps': [
    'Updated',
    'Trace the San Jose exit and entrance near Mission. Inspect the return to ground level and clearance over the lower road.',
  ],
  'daly-border': [
    'Updated',
    'Check where the John Daly ramps peel away from I-280. The far ends of the ramps lie outside the city model.',
  ],
  'twin-peaks': [
    'Updated',
    'Christmas Tree Point now has two radio towers, a low transmission building, a loop, parking, a viewing terrace and hillside trails. Check the turns and views from the wall. Stall layout and planting are approximate.',
  ],
  embarcadero: [
    'Updated',
    'The two sides now follow separate routes past the streetcar tracks. Check the median and the approaches to Chestnut and Lombard. Lane widths and markings remain approximate.',
  ],
  '0-landmark': [
    'Issue',
    'The cathedral has a flat roof in the model. Its distinctive curved roof is missing.',
  ],
  '21-landmark': ['Updated', 'Check the playing field inside the seating bowl and the gap toward the bay.'],
  'ferry-building': [
    'Updated',
    'Check the height of the clock tower, the two arcaded wings and the alignment with Market Street.',
  ],
  'harry-bridges': [
    'Updated',
    'Check the clock against San Francisco time in the game, then walk through the central passage to the bay.',
  ],
  'embarcadero-plaza': [
    'Updated',
    'Check the brick terraces and the crossing to Harry Bridges Plaza. The old fountain sculpture has been removed.',
  ],
  'ferry-plaza': [
    'Updated',
    'Check the rooftop lettering, market apron and covered landings. The boats and gangways are scenery.',
  ],
  'oracle-park': [
    'Updated',
    'Check the open grandstand, foul poles and the short right-field wall facing the cove.',
  ],
  'home-plate': [
    'Updated',
    'Walk out toward the scoreboard. Look left for the fan lot and right for the brick arcade.',
  ],
  'china-basin': [
    'Updated',
    'Compare the waterfront paths, central lawn and four Mission Rock blocks across the channel.',
  ],
  'mission-creek': [
    'Updated',
    'Check the bascule frame and the roadway between the ballpark and Mission Bay.',
  ],
  'mission-bay': ['Updated', 'Follow Third Street past the campus, Mission Bay Commons and the arena.'],
  'chase-center': [
    'Updated',
    'Check the layered arena roof, neighboring offices and the park between Terry Francois Boulevard and the bay.',
  ],

  '23-junction': [
    'Check',
    'The two sets of crossing stripes appear to overlap. Check both ends against the curb on this grade.',
  ],
  '26-landmark': ['Issue', 'The building has a flat roof with no central dome. The plaza is sparse.'],
  '28-open': [
    'Issue',
    'The Peace Pagoda appears as a cylindrical building. Check the tiers and surrounding plaza.',
  ],
  '32-landmark': [
    'Issue',
    'The default building shape misses the museum’s observation tower. Check the roof and courtyard.',
  ],
  '7-landmark': [
    'Issue',
    'Check the land bridge, pedestrian routes and vegetation over the roadway. The park has very little surface detail.',
  ],
  '18-landmark': ['Sample', 'Check the open court, gate and approach from the fountain.'],
  '3-junction': [
    'Updated',
    'The approach now connects to the new loop. Check its transition to the pedestrian side of Twin Peaks Boulevard.',
  ],
}
const restored = [
  'way-1329130170',
  'way-27656676',
  'way-446183018',
  'way-84821725',
  'way-500283910',
  'way-257344295',
  'way-641734127',
]
for (const id of restored)
  observations[id] = ['Updated', 'Check the mapped surface and its edges against nearby paths and buildings.']
const previous = new Set([
  ...restored,
  '21-landmark',
  ...west,
  'twin-peaks',
  'embarcadero',
  '7-open',
  '27-landmark',
  '27-open',
  '29-landmark',
])
for (const id of ['7-open', '13-open', '27-landmark', '27-open', '29-landmark']) {
  observations[id] = [
    'Updated',
    'The model now includes this water surface. Check the shore and surrounding land cover. The banks and vegetation still need detail.',
  ]
}
const checks = {
  landmark: 'Check the silhouette, roof, entrance and approach.',
  junction:
    'Check the curb, markings, grade and connecting streets. Try the overhead view for the full junction.',
  open: 'Check water, trees, paths, playing surfaces and access.',
}
const colors = {
  Updated: '#9ce8d4',
  Issue: '#ffa781',
  Check: '#e9c875',
  Sample: '#b3c5cb',
  Reviewed: '#81b7ff',
}
// One assessment per feature, even if the screen also picked up a neighborhood sample.
const samples = new Map(sites.map((row) => [row.source, row]))
const extra = []
const aliases = new Map()
for (const lead of coverage.leads) {
  const sample = samples.get(lead.source)
  if (sample && sample.x === lead.x && sample.z === lead.z) {
    sample.coverage = lead.coverage
    aliases.set(lead.id, sample.id)
  } else extra.push(lead)
}
const base = [...sites.slice(-2), ...sites.slice(0, -2), ...extra].map((row) => {
  const [status, reason] =
    observations[row.id] ??
    (row.coverage !== undefined
      ? [
          'Check',
          'The game’s matching ground layer covers ' +
            row.coverage +
            '% of this mapped feature. Verify the view before reporting a gap.',
        ]
      : ['Sample', checks[row.kind]])
  return { ...row, status, reason }
})
const svg = $('map'),
  ns = svg.namespaceURI
const make = (tag, attrs) => {
  const node = document.createElementNS(ns, tag)
  for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val)
  return node
}
const districtPaths = []
const names = Array.from(new Set(coverage.areas.map((row) => row[0]))).sort()
for (const name of names) $('area').add(new Option(name, name))
const prefix = 'sf-review:v1:'
let notes = {},
  rows = [],
  focusId = '',
  enabled = true
function load() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key.startsWith(prefix)) {
        const item = JSON.parse(localStorage.getItem(key))
        if (item?.id && Number.isFinite(item.x + item.z)) notes[item.id] = item
      }
    }
  } catch {
    noStorage()
  }
  rows = [...Object.values(notes).filter((n) => n.id.startsWith('pin-')), ...base]
}
function noStorage() {
  enabled = false
  $('storage').textContent = 'Storage unavailable. Export before closing.'
}
function save(row, text, rating) {
  const record = {
    id: row.id,
    label: row.label,
    name: row.name,
    x: row.x,
    z: row.z,
    text,
    rating,
    updated: new Date().toISOString(),
  }
  if (rating || text.trim() || row.id.startsWith('pin-')) notes[row.id] = record
  else delete notes[row.id]
  if (enabled)
    try {
      if (notes[row.id]) localStorage.setItem(prefix + row.id, JSON.stringify(record))
      else localStorage.removeItem(prefix + row.id)
      $('storage').textContent = 'Saved locally · ' + new Date().toLocaleTimeString()
    } catch {
      noStorage()
    }
  progress()
}
function progress() {
  const n = Object.values(notes)
  $('progress').textContent =
    n.filter((r) => r.rating).length +
    ' assessed by you · ' +
    n.filter((r) => r.text?.trim()).length +
    ' written notes'
}
function status(row) {
  return notes[row.id]?.rating || row.status || 'Check'
}
function clear() {
  focusId = ''
  $('filter').value = $('search').value = $('area').value = ''
  history.replaceState(null, '', location.pathname)
}
function selectRow(id) {
  clear()
  location.hash = id
}
for (const [name, ring] of coverage.areas) {
  const path = make('path', { d: 'M' + ring.join('L') + 'Z' })
  const title = make('title', {})
  title.textContent = name
  path.append(title)
  path.onclick = () => {
    clear()
    $('area').value = name
    render()
  }
  svg.append(path)
  districtPaths.push([name, path])
}
function locationName(x, z) {
  const p = new DOMPoint(x, z)
  return districtPaths.find(([, path]) => path.isPointInFill(p))?.[0] || 'San Francisco'
}
function marker(row) {
  const dot = make('circle', {
    cx: row.x,
    cy: row.z,
    r: row.id === focusId ? 188 : 96,
    fill: colors[status(row)] || colors.Check,
  })
  const title = make('title', {})
  title.textContent = row.label
  dot.append(title)
  dot.onclick = () => selectRow(row.id)
  return dot
}
function card(row) {
  const el = $('card').content.firstElementChild.cloneNode(true)
  const find = (s) => el.querySelector(s)
  const mine = notes[row.id]
  const custom = row.id.startsWith('pin-')
  const line = find('small')
  function update() {
    const route = tour($('filter').value)
    const stop = route ? String(route.indexOf(row.id) + 1).padStart(2, '0') + ' / ' + route.length : ''
    line.textContent = [stop, status(row), row.name, row.kind].filter(Boolean).join(' · ').toUpperCase()
    line.style.color = colors[status(row)] || colors.Check
  }
  update()
  find('h2').textContent = row.label
  find('.reason').textContent =
    row.reason ?? 'Pinned from the game. Describe what looks wrong and what you expected to see.'
  if (custom) find('.photo').remove()
  else {
    const setImage = (before) => {
      const file = (before ? 'previous/' : 'views/') + row.id + '.jpg'
      find('img').src = file
      find('img').alt = (before ? 'Previous view of ' : 'Game view of ') + row.label
      find('.image').href = file
      find('.compare').textContent = before ? 'Show current' : 'Show before'
    }
    setImage(false)
    find('.compare').hidden = !previous.has(row.id)
    find('.compare').onclick = () => setImage(find('.compare').textContent === 'Show before')
  }
  const pin = row.x + '_' + row.z
  find('.pin').href = '#' + (custom ? pin : row.id)
  find('.play').href =
    '../index.html#' +
    (row.kind === 'site' ? row.id : row.kind === 'junction' ? 'walk-' + pin : 'audit-' + pin)
  if (row.source) find('.source').href = row.source
  else find('.source').remove()
  const assessment = find('select'),
    text = find('textarea'),
    toggle = find('.note')
  assessment.value = mine?.rating || ''
  text.value = mine?.text || ''
  const open = (show) => {
    text.hidden = !show
    toggle.textContent = show ? 'Hide note' : text.value ? 'Edit note' : 'Add note'
  }
  open(Boolean(text.value || custom))
  toggle.onclick = () => {
    open(text.hidden)
    if (!text.hidden) text.focus()
  }
  const write = () => {
    save(row, text.value, assessment.value)
    update()
    const dot = svg.querySelector('#marker-' + row.id)
    if (dot) dot.setAttribute('fill', colors[status(row)])
  }
  text.oninput = write
  assessment.onchange = () => {
    write()
    if (assessment.value === 'Issue') open(true)
  }
  return el
}
function render() {
  const mode = $('filter').value,
    area = $('area').value,
    query = $('search').value.toLowerCase().trim()
  const route = tour(mode)
  const selected = rows.filter(
    (r) =>
      (!focusId || r.id === focusId) &&
      (!area || r.name === area) &&
      (!mode || (route ? route.includes(r.id) : mode === 'mine' ? notes[r.id] : status(r) === mode)) &&
      [r.name, r.label, r.kind, r.id, notes[r.id]?.text].join(' ').toLowerCase().includes(query),
  )
  if (route) selected.sort((a, b) => route.indexOf(a.id) - route.indexOf(b.id))
  for (const [name, path] of districtPaths) path.classList.toggle('active', name === area)
  svg.querySelectorAll('circle').forEach((c) => c.remove())
  for (const row of selected.slice().reverse()) {
    const dot = marker(row)
    dot.id = 'marker-' + row.id
    svg.append(dot)
  }
  $('count').textContent =
    selected.length === 1
      ? '1 location · ' + selected[0].x + ', ' + selected[0].z + ' m'
      : selected.length.toLocaleString() + ' locations'
  $('cards').replaceChildren(...selected.map(card))
  if (!selected.length) $('cards').textContent = 'No matching locations. Reset to see the whole city.'
  progress()
}
function navigate() {
  const hash = location.hash.slice(1)
  const target = aliases.get(hash) ?? hash
  const match = target.match(/^(-?\d+)_(-?\d+)$/)
  focusId = ''
  $('filter').value = $('area').value = $('search').value = ''
  if (match && Math.abs(+match[1]) <= 10000 && Math.abs(+match[2]) <= 10000) {
    const x = +match[1],
      z = +match[2]
    focusId = 'pin-' + target
    if (!notes[focusId]) {
      const row = { id: focusId, x, z, name: locationName(x, z), label: 'Map pin · ' + x + ', ' + z }
      save(row, '', 'Check')
      rows.unshift(row)
    }
  } else if (tour(target)) $('filter').value = target
  else if (rows.some((row) => row.id === target)) focusId = target
  render()
  window.scrollTo(0, 0)
}
$('export').onclick = () => {
  const findings = Object.values(notes).map((r) => ({
    ...r,
    link: new URL('../index.html#audit-' + r.x + '_' + r.z, location.href).href,
  }))
  const blob = new Blob([JSON.stringify({ findings }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'sf-map-notes.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
$('clear').onclick = () => {
  clear()
  render()
}
for (const input of ['area', 'filter', 'search'])
  $(input).oninput = () => {
    focusId = ''
    history.replaceState(
      null,
      '',
      location.pathname + (tour($('filter').value) ? '#' + $('filter').value : ''),
    )
    render()
  }
window.addEventListener('hashchange', navigate)
window.addEventListener('storage', (e) => {
  if (!e.key?.startsWith(prefix)) return
  delete notes[e.key.slice(prefix.length)]
  load()
  if (!document.activeElement.matches('textarea,select,input')) render()
})
$('stats').textContent =
  names.length +
  ' neighborhoods · ' +
  Object.keys(coverage.tiles).length.toLocaleString() +
  ' tiles screened · ' +
  coverage.leads.length +
  ' leads to verify'
load()
navigate()
