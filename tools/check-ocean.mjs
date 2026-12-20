import { chromium } from 'playwright'
import { createServer } from 'vite'
import { strict as assert } from 'node:assert'
import { mkdtemp, rm, readFile, appendFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildingReview } from '../server/buildingReview.mjs'
const dir = await mkdtemp(join(tmpdir(), 'sf-reviews-'))
const server = await createServer({
  cacheDir: join(dir, 'vite'),
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false },
  plugins: [
    {
      name: 'test-building-audit',
      enforce: 'pre',
      configureServer(s) {
        s.middlewares.use(buildingReview(dir))
      },
    },
  ],
})
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  // Check every inspected entrance against its real outline, including the
  // replacement for the pier. Only one elevation should accept engine bays.
  const { stationFront, fireboatHouse } = await server.ssrLoadModule('/src/fireStations.ts')
  const { Wall, Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const sources = JSON.parse(await readFile('public/audit/fire-stations.json'))
  assert.deepEqual(fireboatHouse.p, sources.fireboatHouse)
  const { entries } = JSON.parse(await readFile('docs/visual-audit.json'))
  const { sloatWings } = await server.ssrLoadModule('/src/sloatPlan.ts')
  const { sloatCourt } = await server.ssrLoadModule('/src/sloatCourt.ts')
  const original = JSON.parse(await readFile('public/world/-38_19.json')).b
  assert.equal(sloatWings.size, 3)
  for (const [id, x, z, count] of [
    ['0009292', -9322, 4821, 3],
    ['0003601', -9296, 4826, 3],
    ['0156166', -9269, 4830, 2],
  ]) {
    const parts = sloatWings.get(id)
    assert.equal(parts.length, count)
    assert.ok(contains(parts[0].p, x, z))
    assert.ok(original.some((b) => b.id === id))
    assert.equal(entries.filter((e) => e.id === id && e.recheck?.revision === 'sloat-1').length, 4)
    for (const part of parts) {
      assert.equal(part.id, id)
      assert.ok(part.top > part.base)
      assert.equal(part.top > 26, part === parts[0])
      const batch = new Batch({ at: () => part.base }, {})
      assert.ok(sloatCourt(batch, part))
      assert.ok(batch.surfaces.get('flat').xyz.length)
      for (const surface of batch.surfaces.values()) assert.ok(surface.xyz.every(Number.isFinite), id)
      for (const group of batch.instances.values()) assert.ok(group.matrices.every(Number.isFinite), id)
    }
  }
  // A former solid wall at the entrance must remain open for walking.
  assert.ok(contains(original.find((b) => b.id === '0009292').p, -9312, 4843))
  assert.ok([...sloatWings.values()].flat().every((part) => !contains(part.p, -9312, 4843)))
  const { duneWall } = await server.ssrLoadModule('/src/greatHighway.ts')
  for (const [tile, id] of [['-38_16', '0036363'], ['-38_18', '0166173'], ['-38_18', '0153610']]) {
    const lot = JSON.parse(await readFile('public/world/' + tile + '.json')).b.find((b) => b.id === id)
    const { p, base, top } = lot
    const batch = new Batch({ at: () => base }, {})
    for (const [edge, point] of p.entries()) {
      const wall = new Wall(batch, ...point, ...p[(edge + 1) % p.length])
      if (edge === 0) assert.ok(wall.dz < -0.99, 'Dune frontage faces east')
      assert.equal(duneWall(wall, 'unrelated', edge, base - 2, top), false)
      assert.equal(duneWall(wall, id, edge, base - 2, top), true)
    }
    assert.deepEqual([...batch.surfaces.keys()], ['flat'])
    assert.ok(batch.surfaces.get('flat').xyz.every(Number.isFinite))
    for (const group of batch.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
  }
  for (const { id, tile } of sources.stations) {
    const lot = JSON.parse(await readFile('public/world/' + tile + '.json')).b.find((b) => b.id === id)
    const { p: ring, base, top } = id === fireboatHouse.id ? fireboatHouse : lot
    const batch = new Batch({ at: () => base }, {})
    const sides = ring.filter((a, i) => {
      const wall = new Wall(batch, ...a, ...ring[(i + 1) % ring.length])
      assert.equal(stationFront(wall, 'unknown', i, base, top, [], false), false)
      return stationFront(wall, id, i, base, top, [], false)
    })
    assert.equal(sides.length, 1, id)
    assert.ok(batch.surfaces.get('flat').xyz.length > 0)
    for (const surface of batch.surfaces.values()) assert.ok(surface.xyz.every(Number.isFinite), id)
    assert.ok(
      entries.some((e) => e.id === id && e.recheck?.revision === 'stations-2' &&
        e.recheck.previous?.revision === 'stations-1' && e.recheck.previous.model !== e.recheck.model),
      id,
    )
  }
  const p = await browser.newPage({ viewport: { width: 1490, height: 900 } })
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 150))
  })
  await p.route('**/api/traffic/*', (r) => r.fulfill({ json: { status: 'unavailable' } }))
  const url = server.resolvedUrls.local[0]
  const api = url + 'api/building-reviews'
  assert.equal((await fetch(api)).status, 403)
  assert.equal(
    (
      await fetch(api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Building-Review': '1' },
        body: '{"view":"station","status":"verified"}',
      })
    ).status,
    400,
  )
  await p.goto(url + '?inspect#building-0004399')
  // Use the actual canvas sign, both adjoining tiles, and a slope. The
  // walkway must stay open even where it passes the sign and planters.
  const zoo = await p.evaluate(async () => {
    const { Batch } = await import('/src/geometry.ts')
    const { zooFront } = await import('/src/zooFront.ts')
    const terrain = { at: (x) => 7.5 + 0.015 * (x + 9440) }
    const b = new Batch(terrain, {})
    const owned = []
    const boxes = [true, false].flatMap((west) => zooFront(b, west, { box: (...args) => args }, owned))
    function blocked(u, v) {
      const x = u - 9440, z = 4865 + 0.15 * u + v
      return boxes.some(([cx, y, cz, w, h, d, yaw]) => {
        const dx = x - cx, dz = z - cz
        return Math.abs(Math.cos(yaw) * dx - Math.sin(yaw) * dz) <= w / 2 + 0.32 &&
          Math.abs(Math.sin(yaw) * dx + Math.cos(yaw) * dz) <= d / 2 + 0.32 &&
          Math.abs(y - terrain.at(x) - 1) < h / 2
      })
    }
    const sign = b.surfaces.get('zooSign')
    const finite = boxes.flat().every(Number.isFinite) &&
      [...b.instances.values()].every((group) => group.matrices.every(Number.isFinite))
    for (const material of owned) {
      material.map.dispose()
      material.dispose()
    }
    return {
      finite,
      signFaces: sign.index.length / 6,
      opening: Array.from({ length: 18 }, (_, i) => i + 2).every((v) => !blocked(71 - v * 0.15, v)),
      fence: blocked(120, 9.93) && blocked(190, 10.7) && blocked(257, 7.17),
      gates: blocked(226.75, 6.6) && blocked(280.25, 7.6),
      street: !blocked(120, -4) && !blocked(226.75, -4) && !blocked(280.25, -4),
    }
  })
  assert.deepEqual(zoo, { finite: true, signFaces: 2, opening: true, fence: true, gates: true, street: true })
  const ready = () =>
    p.waitForFunction(
      () =>
        document.querySelector('#oa-game img')?.naturalWidth &&
        document.querySelector('#oa-photo')?.naturalWidth,
      null,
      { timeout: 60000 },
    )
  await ready()
  const snap = async (name) => {
    if (process.env.OCEAN_SCREENSHOTS)
      await p.screenshot({ path: process.env.OCEAN_SCREENSHOTS + '/' + name + '.jpg', quality: 94 })
  }
  await snap('desktop')
  assert.match(await p.textContent('#oa-comparison'), /three recessed red bays/i)
  assert.equal(await p.locator('#ocean-audit input:checked').count(), 0)
  assert.equal(await p.locator('#oa-name').textContent(), 'Fire Station 15')
  assert.equal(await p.locator('#oa-list button').count(), 11)
  assert.equal(await p.locator('#oa-views button').count(), 3)
  assert.equal(await p.locator('#oa-verdict option[value=verified]').isDisabled(), true)
  await p.click('#oa-original')
  assert.match(await p.locator('#oa-image').getAttribute('src'), /station-before/)
  await p.click('#oa-rebuilt')
  await p.click('#oa-ref')
  await p.click('#oa-flip')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#oa-lightbox').isVisible(), false)
  await p.fill('#oa-notes', 'Bay details <check> & trim')
  await p.click('#oa-views [data-view=west]')
  assert.equal(await p.inputValue('#oa-notes'), '')
  await p.click('#oa-views [data-view=station]')
  assert.equal(await p.inputValue('#oa-notes'), 'Bay details <check> & trim')
  for (const c of await p.locator('#ocean-audit input').all()) await c.check()
  await p.selectOption('#oa-verdict', 'verified')
  await p.click('#oa-save')
  await p.waitForFunction(() => document.querySelector('#oa-summary')?.textContent.includes('(1)'))
  assert.match(await readFile(join(dir, 'reviews.jsonl'), 'utf8'), /Bay details/)
  assert.match(await p.textContent('#oa-coverage'), /^1 of 20 buildings reviewed · 1 of 31/)
  assert.match(await p.textContent('#oa-verified'), /^0 of 20 buildings verified · 1 of 31/)
  await p.reload()
  await ready()
  assert.equal(await p.inputValue('#oa-notes'), 'Bay details <check> & trim')
  assert.equal(await p.inputValue('#oa-verdict'), 'verified')
  assert.equal(await p.textContent('#oa-overall'), 'Reconstructed')
  for (const angle of ['apron', 'west']) {
    await p.click('#oa-views [data-view=' + angle + ']')
    for (const c of await p.locator('#ocean-audit input').all()) await c.check()
    await p.selectOption('#oa-verdict', 'verified')
    await p.click('#oa-save')
    await p.waitForFunction(() => document.querySelector('#oa-summary')?.textContent.includes('(1)'))
  }
  assert.equal(await p.textContent('#oa-overall'), 'Verified')
  assert.match(await p.textContent('#oa-verified'), /^1 of 20 buildings verified · 3 of 31/)
  await p.click('#oa-map [data-site="2"]')
  assert.equal(await p.textContent('#oa-name'), 'Ocean Avenue Veterinary Hospital')
  await p.click('#oa-views [data-view=harold]')
  await p.selectOption('#oa-verdict', 'incorrect')
  await p.click('#oa-save')
  await p.waitForFunction(() => document.querySelector('#oa-summary')?.textContent.includes('(1)'))
  assert.match(await p.getAttribute('#oa-list button[aria-current=true]', 'title'), /Incorrect/)
  const download = p.waitForEvent('download')
  await p.click('#oa-export')
  const exported = JSON.parse(await readFile(await (await download).path()))
  assert.equal(exported.log.length, 4)
  const previous = {
    ...exported.log[0],
    site: '0116944',
    view: 'burgers',
    revision: 'ocean-1',
    notes: 'Old sign <b>detail</b>',
  }
  await appendFile(join(dir, 'reviews.jsonl'), JSON.stringify(previous) + '\n')
  assert.equal(
    (
      await fetch(api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Building-Review': '1' },
        body: JSON.stringify(previous),
      })
    ).status,
    400,
  )
  await p.reload()
  await ready()
  await p.click('#oa-pending')
  assert.equal(await p.textContent('#oa-name'), 'Beep’s Burgers')
  assert.match(await p.textContent('#oa-update'), /Old sign <b>detail<\/b>/)
  assert.equal(await p.locator('#ocean-audit input:checked').count(), 0)
  assert.equal(await p.inputValue('#oa-verdict'), 'reconstructed')
  await p.click('#oa-save')
  await p.waitForFunction(() => document.querySelector('#oa-summary')?.textContent.includes('(2)'))
  assert.equal(await p.locator('#oa-update').isVisible(), false)
  assert.match(await p.textContent('#oa-coverage'), /^3 of 20 buildings reviewed · 5 of 31/)
  assert.match(await p.textContent('#oa-verified'), /^1 of 20 buildings verified · 3 of 31/)
  await p.click('#oa-map [data-site="10"]')
  assert.equal(await p.textContent('#oa-name'), 'Unity Plaza')
  assert.match(await p.textContent('#oa-checklist'), /Seating & lighting/)
  await p.click('#oa-views [data-view=loop]')
  assert.match(p.url(), /#building-unity-loop$/)
  await p.reload()
  await ready()
  assert.match(await p.getAttribute('#oa-image', 'src'), /loop-model/)
  const survey = p.waitForEvent('download')
  await p.click('#oa-more a[download]')
  assert.ok(JSON.parse(await readFile(await (await survey).path())).ways['660088933'])
  await p.check('#oa-checklist label:first-child input')
  await p.click('#oa-save')
  await p.waitForFunction(() => document.querySelector('#oa-spaces')?.textContent.includes('1 of 2'))
  assert.match(await p.textContent('#oa-coverage'), /^3 of 20 buildings reviewed · 5 of 31/)
  await p.selectOption('#oa-block', '1')
  await ready()
  assert.match(await p.textContent('#oa-name'), /Randy/)
  assert.equal(await p.locator('#oa-map polygon').count(), 5)
  assert.equal(await p.locator('#oa-list button').count(), 5)
  await p.click('#oa-map [data-site="15"]')
  assert.match(await p.textContent('#oa-name'), /Whole Foods/)
  await p.click('[data-view=grocery]')
  assert.match(p.url(), /#building-0000496-grocery$/)
  await p.selectOption('#oa-block', '2')
  assert.equal(await p.locator('#oa-map polygon').count(), 2)
  await p.selectOption('#oa-block', '3')
  await ready()
  assert.match(await p.textContent('#oa-name'), /Library/)
  assert.equal(await p.locator('#oa-map polygon').count(), 3)
  assert.equal(await p.locator('a[href*="google.com"]').count(), 0)
  await p.click('[data-view=entrance]')
  await p.reload()
  await ready()
  assert.equal(await p.inputValue('#oa-block'), '3')
  assert.match(await p.getAttribute('#oa-image', 'src'), /entrance-model/)
  await snap('library')
  await p.selectOption('#oa-block', '0')
  await p.click('#oa-list [data-site="0"]')
  assert.match(await p.textContent('#oa-checklist'), /Height & roof/)
  await p.click('#oa-walk')
  await p.waitForFunction(
    () => location.hash.startsWith('#walk-') && Math.abs(demo.walker.position.x + 5016) < 1,
    null,
    { timeout: 45000 },
  )
  await p.waitForTimeout(950)
  await snap('walk')
  await p.keyboard.down('Shift')
  await p.mouse.click(795, 435)
  await p.keyboard.up('Shift')
  await ready()
  assert.equal(await p.textContent('#oa-name'), 'Fire Station 15')
  await p.keyboard.press('Escape')
  await p.keyboard.press('b')
  await ready()
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(300)
  await snap('mobile')
  assert.equal(await p.locator('#ocean-audit').evaluate((d) => d.scrollWidth === d.clientWidth), true)
  await p.click('#oa-next')
  assert.equal(await p.textContent('#oa-name'), '76 fuel canopy')
  for (const [tour, count] of [['ulloa', 8], ['taraval', 12]]) {
    await p.goto(url + 'survey.html?tour=' + tour)
    await p.waitForSelector('main:not([hidden])')
    assert.equal(await p.textContent('#result-total'), count + ' matching footprints')
    const visits = new Set()
    for (let i = 0; i < count; i++) {
      const id = new URL(p.url()).hash.split('/')[1]
      visits.add(id)
      assert.ok((await p.textContent('#comparison')).includes('Rechecked · ' + tour + '-1'))
      const walk = await p.getAttribute('#walk', 'href')
      assert.ok(walk.endsWith('_' + id))
      if (id === '0026713') assert.equal(walk, './#walk--7145_4601_0026713')
      if (id === '0008903') assert.equal(walk, './#walk--5634_4527_0008903')
      if (i === 3) {
        await p.reload()
        await p.waitForSelector('main:not([hidden])')
        assert.equal(await p.inputValue('#filter'), tour)
        assert.equal(await p.getAttribute('#walk', 'href'), walk)
      }
      if (i + 1 < count) await p.click('#advance')
    }
    assert.equal(visits.size, count)
    assert.ok(await p.isDisabled('#advance'))
    await p.selectOption('#filter', '')
    assert.equal(new URL(p.url()).searchParams.has('tour'), false)
    // Same-tab links can change just the hash, without a page reload.
  }
  await p.goto(url + 'survey.html#9820101/0017243')
  await p.waitForFunction(() => document.querySelector('#walk')?.getAttribute('href')?.endsWith('_0017243'))
  assert.match(await p.textContent('#title'), /Randy/)
  assert.equal(await p.getAttribute('#matched', 'href'), './#building-0017243')
  assert.match(await p.getAttribute('#walk', 'href'), /_0017243$/)
  assert.match(await p.textContent('#comparison'), /mansard/)
  assert.equal(await p.inputValue('#note'), '')
  await p.fill('#note', 'Corner needs a second view')
  await p.click('#next')
  await p.click('#prev')
  assert.equal(await p.inputValue('#note'), 'Corner needs a second view')
  await p.selectOption('#issue', 'Model incorrect')
  await p.click('button[type=submit]')
  await p.waitForFunction(() => document.getElementById('message')?.textContent === 'Saved on this browser')
  await p.reload()
  await p.waitForSelector('main:not([hidden])')
  assert.equal(await p.inputValue('#issue'), 'Model incorrect')
  assert.equal(await p.evaluate(() => document.body.scrollWidth <= innerWidth), true)
  await p.fill('#search', '')
  await p.selectOption('#filter', 'issue')
  assert.equal(await p.textContent('#result'), '1 of 1')
  await p.selectOption('#filter', 'pending')
  const currentBuilding = await p.innerText('#subject')
  await p.selectOption('#issue', 'Model incorrect')
  await p.click('button[type=submit]')
  await p.waitForFunction(
    (building) => document.getElementById('subject')?.innerText !== building,
    currentBuilding,
  )
  await p.selectOption('#filter', 'compared')
  assert.match(await p.textContent('#comparison'), /Codex visual comparison/)
  await p.fill('#search', '4146000')
  assert.match(await p.textContent('#cross'), /compared 26 of 26 buildings and rechecked 26/)
  await p.selectOption('#filter', 'uncompared')
  assert.equal(await p.textContent('#result'), 'No results')
  await p.fill('#search', '')
  assert.equal(await p.isVisible('#comparison'), false)
  await p.selectOption('#filter', 'revisited')
  assert.match(await p.textContent('#comparison'), /Rechecked/)
  const counts = (await p.textContent('#comparison-count')).replaceAll(',', '').match(/\d+/g).map(Number)
  assert.equal(counts[2], counts[3] + counts[4] + counts[5])
  const total = Number((await p.locator('#stats strong').nth(1).textContent()).replaceAll(',', ''))
  const matching = async (count) =>
    assert.equal(await p.textContent('#result-total'), count.toLocaleString('en-US') + ' matching footprints')
  assert.equal(counts[1], total)
  await p.selectOption('#filter', 'street-verified')
  await matching(counts[0])
  await p.selectOption('#filter', 'street-needed')
  await matching(total - counts[0])
  await p.selectOption('#filter', 'usable')
  await matching(counts[3] + counts[4])
  assert.ok((await p.textContent('#stats')).includes((counts[3] + counts[4]).toLocaleString('en-US') + ' · '))
  await p.selectOption('#filter', 'untouched')
  const roofs = JSON.parse(await readFile('docs/aerial-checks.json'))
  const done = new Set([...entries, ...roofs.entries].map((e) => e.id))
  done.delete('unity')
  await matching(total - done.size)
  await p.fill('#search', '2076000')
  assert.equal(await p.textContent('#result'), 'No results')
  await p.fill('#search', '')
  await p.selectOption('#filter', 'roof')
  await matching(roofs.entries.length)
  await p.fill('#search', '0174227')
  assert.match(await p.textContent('#roof-comparison'), /USDA NAIP 2022.*Rechecked in 3D/)
  assert.equal(await p.isVisible('#comparison'), false)
  await p.fill('#search', '')
  await p.selectOption('#filter', 'difference')
  assert.match(await p.textContent('#comparison'), /Difference/)
  await p.fill('#search', '0009292')
  assert.match(await p.textContent('#height'), /Revised Sloat wing, about 18.5 m tall/)
  assert.match(await p.textContent('#comparison'), /Rechecked · sloat-1/)
  await p.fill('#search', '')
  await p.selectOption('#filter', 'obstructed')
  assert.match(await p.textContent('#comparison'), /Obscured/)
  assert.doesNotMatch(await p.textContent('#comparison'), /Difference|Partial view/)
  await p.selectOption('#filter', 'angle')
  assert.match(await p.textContent('#comparison'), /Obscured|Partial view/)
  await p.selectOption('#filter', 'check-256')
  assert.match(await p.textContent('#checks'), /Outside base terrain/)
  await p.selectOption('#filter', 'partial')
  assert.match(await p.textContent('#source'), /partial wall/)
  await p.selectOption('#filter', 'clear')
  assert.match(await p.textContent('#source'), /possible sightline/)
  await p.selectOption('#filter', 'hidden')
  assert.match(await p.textContent('#source'), /no clear line/)
  await p.selectOption('#filter', '')
  await p.fill('#search', '0005025')
  assert.match(await p.textContent('#title'), /Library/)
  await p.goto(url + 'survey.html#building-0017243')
  await p.reload()
  await p.waitForSelector('main:not([hidden])')
  assert.match(await p.textContent('#title'), /Randy/)
  await p.selectOption('#filter', 'sides')
  assert.match(await p.textContent('#title'), /N\/W side/)
  assert.equal(await p.locator('#comparison').isVisible(), false)
  assert.equal(await p.locator('#roof-comparison').isVisible(), false)
  const segment = await p.textContent('#street')
  await p.click('#advance')
  assert.match(await p.textContent('#title'), /S\/E side/)
  assert.equal(await p.textContent('#street'), segment)
  await p.click('#advance')
  assert.notEqual(await p.textContent('#street'), segment)
  await p.fill('#search', '')
  await p.selectOption('#filter', 'conflict')
  assert.match(await p.textContent('#source'), /overlap/)
  await p.selectOption('#filter', 'panel')
  assert.match(await p.textContent('#source'), /panel/)
  await p.goto(url + 'survey.html#9820101/N/W/3')
  await p.reload()
  await p.waitForSelector('#strip button')
  assert.match(await p.textContent('#title'), /sample 3/)
  await p.click('#strip button:first-child')
  assert.match(p.url(), /N\/W\/1$/)
  assert.equal(await p.evaluate(() => document.body.scrollWidth <= innerWidth), true)
  const endpoint = url + 'api/street-survey/side/9820101/0/'
  assert.equal((await fetch(endpoint + '0')).status, 403)
  const headers = { 'X-Street-Survey': '1' }
  assert.equal((await fetch(endpoint + '1000', { headers })).status, 404)
  const sideResponse = await fetch(endpoint + '0', { headers })
  if (sideResponse.ok) {
    const row = await sideResponse.json()
    assert.equal(row.center.length, 2)
    if (row.target) await p.waitForSelector('#images canvas')
  }
  const evidence = await fetch(url + 'api/street-survey/0017243', { headers: { 'X-Street-Survey': '1' } })
  if (evidence.ok && (await evidence.json()).roof?.[4]?.length) {
    await p.goto(url + 'survey.html#building-0017243')
    await p.reload()
    const crop = p.locator('#images canvas').first()
    const pixels = () => crop.evaluate((canvas) => canvas.toDataURL())
    const hide = p.getByRole('button', { name: 'Hide game outline' })
    await hide.waitFor()
    const marked = await pixels()
    await hide.click()
    assert.notEqual(await pixels(), marked)
    await p.getByRole('button', { name: 'Show game outline' }).click()
    assert.equal(await pixels(), marked)
    const images = p.locator('#images')
    await images.getByRole('button', { name: 'Compare roof in 3D' }).click()
    const top = images.getByRole('img', { name: 'Current 3D roof from above' })
    await top.waitFor({ timeout: 75000 })
    assert.deepEqual(await top.evaluate((el) => [el.naturalWidth, el.naturalHeight]), [600, 420])
    await images.getByRole('button', { name: 'Slide to compare' }).click()
    const layers = await images.locator('.split-view').evaluate((el) =>
      [...el.children].map((child) => child.getBoundingClientRect().toJSON()),
    )
    assert.equal(layers.length, 2)
    assert.deepEqual(layers[0], layers[1])
    const aerial = images.getByRole('slider', { name: 'Aerial photo share' })
    await aerial.press('End')
    assert.equal(await aerial.getAttribute('aria-valuetext'), '100% photo, 0% model')
    await hide.click()
    assert.notEqual(await pixels(), marked)
    await images.getByRole('button', { name: 'Stack both views' }).click()
    assert.equal(await aerial.isVisible(), false)
    assert.equal(await p.evaluate(() => document.body.scrollWidth <= innerWidth), true)
  }
  assert.equal((await fetch(url + 'api/street-survey/0017243')).status, 403)
  assert.equal(
    (
      await fetch(url + 'api/street-survey/0017243', {
        headers: { 'X-Street-Survey': '1', 'sec-fetch-site': 'cross-site' },
      })
    ).status,
    403,
  )
  for (const suffix of ['/0', '/4', '/01', '/1/2', '/1?camera=other'])
    assert.equal((await fetch(url + 'api/street-survey/photo/0017243' + suffix, { headers })).status, 404)

  // Exercise changing the camera after rendering. Never request a real street photo in tests.
  const image = await p.evaluate(() => {
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.fillStyle = 'gold'
    ctx.fillRect(0, 0, c.width, c.height / 2)
    return c.toDataURL()
  })
  await p.route('**/api/street-survey/0002522', (r) =>
    r.fulfill({ json: { preview: true, lead: '121', roof: [551000, 4181000, 'test'], alternates: 2, preferAlternate: true } }),
  )
  await p.route('**/api/street-survey/photo/**', async (r) => {
    const path = new URL(r.request().url()).pathname
    const by = path.endsWith('/2') ? 'Second' : path.endsWith('/1') ? 'First' : 'Primary'
    const photo = {
      x: 1734.1,
      z: 502.92,
      heading: 90,
      by,
      source: 'https://www.mapillary.com/',
      date: '2025-08-23',
      license: 'CC-BY-SA-4.0',
      tiltedFrame: by === 'First' ? [0.8, 0.6, 0, 0.6, -0.8, 0, 0, 0, -1] : undefined,
    }
    await r.fulfill({ json: { photo, image, panorama: true, yaw: by === 'Second' ? 2.64726 : -0.49433 } })
  })
  await p.goto(url + 'survey.html#12550202/0002522')
  await p.reload()
  const camera = p.getByLabel('Street photo angle')
  assert.equal(await camera.inputValue(), '/1')
  await p.getByRole('button', { name: 'View street photo' }).click()
  const by = p.locator('#reference figcaption').first()
  await by.waitFor()
  assert.match(await by.innerText(), /^First /)
  await p.getByRole('button', { name: 'Compare 3D from here' }).click()
  await p.getByRole('button', { name: 'Slide to compare' }).click({ timeout: 75000 })
  const tilt = p.getByRole('button', { name: 'Correct camera tilt' })
  const crop = () => p.locator('#reference canvas').evaluate((canvas) => canvas.toDataURL())
  const levelled = await crop()
  assert.equal(await tilt.getAttribute('aria-pressed'), 'true')
  await tilt.click()
  assert.notEqual(await crop(), levelled)
  await tilt.click()
  assert.equal(await crop(), levelled)
  const slider = p.getByRole('slider', { name: 'Street photo share' })
  const bounds = await p.locator('.split-view').evaluate((el) =>
    [...el.children].map((layer) => {
      const { x, y, width, height } = layer.getBoundingClientRect()
      return [x, y, width, height]
    }),
  )
  assert.equal(bounds.length, 2)
  assert.deepEqual(bounds[0], bounds[1])
  await slider.press('Home')
  assert.equal(await slider.getAttribute('aria-valuetext'), '0% photo, 100% model')
  await slider.press('End')
  assert.equal(await p.locator('.split-view').evaluate((el) => el.style.getPropertyValue('--split')), '100%')
  await p.getByRole('button', { name: 'Stack both views' }).click()
  assert.equal(await slider.isVisible(), false)
  await camera.selectOption('/2')
  await p.waitForFunction(() =>
    document.querySelector('#reference figcaption')?.textContent.startsWith('Second '),
  )
  assert.equal(await p.locator('#reference img').count(), 0)
  assert.equal(await tilt.count(), 0)
  await p.getByRole('button', { name: 'Compare 3D from here' }).click()
  const warning = p.locator('#reference .alignment-warning')
  await warning.waitFor()
  assert.match(await warning.innerText(), /0002522/)
  await camera.selectOption('')
  await p.waitForFunction(() =>
    document.querySelector('#reference figcaption')?.textContent.startsWith('Primary '),
  )
  assert.equal(await warning.count(), 0)
  assert.equal(await p.evaluate(() => document.body.scrollWidth <= innerWidth), true)
  assert.deepEqual(errors, [])
  console.log('Ocean Avenue review and street checks passed')
} finally {
  await browser.close()
  await server.close()
  await rm(dir, { recursive: true, force: true })
}
