// Render only the local game. Reference links are for a human reviewer.
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const museum = 'https://artondemand.famsf.org/search/collection/museum%2Barchitecture%2Bphotography'
const lakes = 'https://recpark.sf.gov/1870/Golden-Gate-Park-Lakes'
const views = {
  'twin-peaks': [
    'Christmas Tree Point',
    'Check the one-way parking loop, radio towers and overlook wall.',
    'https://www.sfmta.com/media/24974/download?inline=#page=4',
  ],
  overlook: [
    'Christmas Tree Point',
    'Check benches, wall height and the view across the city.',
    'https://sfrecpark.org/facilities/facility/details/twinpeaks-384',
  ],
  embarcadero: [
    'The Embarcadero',
    'Check that the two sides stay apart at Lombard and Chestnut.',
    'https://www.openstreetmap.org/way/397094231',
  ],
  merced: [
    'TPC Harding Park',
    'Check the three basins, fairways and lakeshore.',
    'https://www.openstreetmap.org/relation/16308125',
  ],
  boathouse: [
    'Lake Merced Boathouse',
    'Check the floating dock, gangway and exterior.',
    'https://www.pacificrowingclub.org/contact-us',
  ],
  sutro: [
    'Sutro Tower',
    'Check the trusses, decks and antenna masts.',
    'https://sfplanning.s3.amazonaws.com/archives/documents/6728-Sutro%20Tower%20DEIR%2008-0517%281%29.pdf#page=42',
  ],
  stonestown: [
    'Stonestown Galleria',
    'Check the roof steps, anchors, skylights and parking aisles.',
    'https://www.openstreetmap.org/way/147002139',
  ],
  hallidie: [
    'Hallidie Plaza',
    'Check the steps and concourse relative to street level.',
    'https://sfpublicworks.org/sites/default/files/2025-08/Hallidie%20Plaza_First%20Open%20House_2025_07_23_webpage.pdf#page=8',
  ],
  'lincoln-park': [
    'Lincoln Park',
    'Course, tree belts, approach to the museum and the hospital to the west.',
    'https://www.sfrecpark.org/facilities/facility/details/Lincoln-Park-186',
  ],
  legion: ['Legion of Honor', 'Check the fountain axis, wing proportions, roof and open court.', museum],
  'legion-court': [
    'Legion of Honor',
    'Check the entrance arch, statue, colonnades and pavement at eye level.',
    museum,
  ],
  va: [
    'San Francisco VA Medical Center',
    'Check the stepped wings, lower campus buildings, garages and open space.',
    'https://www.va.gov/files/2024-06/SFVAMC%20Historic%20Landscape%20Study%20-%20Final.pdf#page=69',
  ],
  'sutro-baths': [
    'Sutro Baths',
    'Check the surviving pools, broken partitions, paths and ocean edge. Use present-day views.',
    'https://www.nps.gov/goga/learn/photosmultimedia/now-and-then.htm',
  ],
  'cliff-house': [
    'Cliff House',
    'Check the glazed north wing, masonry block and separate Camera Obscura.',
    'https://www.nps.gov/places/000/cliff-house.htm',
  ],
  kezar: [
    'Kezar Stadium',
    'Check the alignment of the oval, stands along the straights and west entrance.',
    'https://recpark.sf.gov/Facilities/Facility/Details/Kezar-Stadium-417',
  ],
  'kezar-field': [
    'Kezar Stadium',
    'Check the lane markings, arch and sightlines from the track.',
    'https://verdedesigninc.com/kezar-stadium-track-san-francisco/',
  ],
  'golden-gate-park': [
    'Golden Gate Park',
    'Check for missing lakes and ponds, especially after switching to the city overview.',
    lakes,
  ],
  'blue-heron': ['Blue Heron Lake', 'Check that Strawberry Hill is dry and the lake wraps around it.', lakes],
  'strawberry-hill': [
    'Blue Heron Lake',
    'Check the stone bridge, banks and island approach at eye level.',
    lakes,
  ],
  spreckels: ['Spreckels Lake', 'Check the south shoreline, model boats and water level.', lakes],
}
const ids = process.argv.length > 2 ? [...new Set(process.argv.slice(2))] : Object.keys(views)
for (const id of ids) if (!Object.hasOwn(views, id)) throw Error('Choose from ' + Object.keys(views).join(', '))
const out = '.cache/review-landmarks'
await mkdir(out, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, watch: null }, logLevel: 'error' })
let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
  const page = await browser.newPage({ viewport: { width: 1220, height: 720 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/traffic/*', (r) => r.fulfill({ json: { status: 'unavailable' } }))
  const cards = []
  for (const id of ids) {
    const [title, check, url] = views[id]
    // Reload so a nearby shortcut with the same HUD label cannot reuse the last pose.
    await page.goto(server.resolvedUrls.local[0] + '?inspect&review=' + id + '#' + id)
    await page.waitForFunction(
      (label) =>
        window.demo?.world.overview &&
        document.querySelector('#loading').hidden &&
        document.querySelector('#edge').hidden &&
        document.querySelector('#where').textContent === label &&
        (demo.zoom() > 1.23 || (!demo.world.queue.length && !demo.world.pending.size)),
      title,
      { timeout: 60000 },
    )
    const pose = await page.evaluate(async () => {
      for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame)
      return demo.camera.position
        .toArray()
        .map((n) => n.toFixed(1))
        .join(', ')
    })
    if (errors.length) throw Error(errors.join('\n'))
    await page.screenshot({ path: out + '/' + id + '.jpg', quality: 94 })
    console.log(id, pose)
    cards.push(`<article><a href="${id}.jpg"><img src="${id}.jpg" alt="${title}"></a>
     <h2>${title}</h2><small>#${id} · camera XYZ (${pose}) m</small>
     <p>${check}</p><a href="${url}" target="_blank" rel="noreferrer">Open ${new URL(url).hostname} reference ↗</a></article>`)
  }
  await writeFile(
    out + '/index.html',
    `<!doctype html><html lang="en"><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><title>SF landmark review</title>
 <style>body{margin:4%;background:#10242e;color:#eef4ea;font:16px/1.45 system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,510px),1fr));gap:28px}img{width:100%;border-radius:10px}small,a{color:#9ae8dc}h2{margin:8px 0 0}article{padding-bottom:18px;border-bottom:1px solid #42545d}</style>
 <h1>San Francisco landmark review</h1><p>${ids.length} local game views · ${new Date().toISOString().slice(0, 10)} UTC · Select a view for full size. Check each against its linked reference.</p>
 <main>${cards.join('\n')}</main></html>`,
  )
  console.log(out + '/index.html')
} finally {
  await browser?.close()
  await server.close()
}
