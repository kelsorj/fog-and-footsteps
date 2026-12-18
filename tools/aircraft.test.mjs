import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { aircraftSource, flights, localAircraftRequest } from '../server/aircraft.mjs'
import { airStatus, airUpdate } from '../src/traffic/service.ts'

const epoch = 1797611100
const plane = { hex: '123abc', lat: 37.75, lon: -122.4, track: 200, gs: 133, alt_baro: 4100, seen_pos: 4 }
const snapshot = (now, ac = [plane]) => Response.json({ now: now * 1000, ac })

test('Decode seconds and milliseconds and ignore broken individual ADS-B records', () => {
  const input = [null, {}, plane, { ...plane, seen_pos: -100 }, { ...plane, lat: 0 }]
  const current = flights({ now: epoch * 1000, ac: input })
  assert.deepEqual(flights({ now: epoch + 0.1, aircraft: input }), current)
  assert.equal(current.timestamp, epoch)
  assert.equal(current.aircraft.length, 1)
  assert.equal(current.aircraft[0].at, epoch - 4)
  assert.throws(() => flights({ now: epoch, error: 'unavailable' }))
  assert.throws(() => flights({ ac: [plane] }))
})

test('Only a direct loopback client is eligible for the personal feed', () => {
  const req = { socket: { remoteAddress: '127.0.0.1' }, headers: { host: '127.0.0.1:5175' } }
  assert.equal(localAircraftRequest(req), true)
  for (const extra of [
    { host: 'public.example' },
    { 'x-forwarded-for': '192.0.2.2' },
    { 'sec-fetch-site': 'cross-site' },
  ])
    assert.equal(localAircraftRequest({ ...req, headers: { ...req.headers, ...extra } }), false)
  assert.equal(localAircraftRequest({ ...req, socket: { remoteAddress: '192.0.2.2' } }), false)
})

test('Short sessions keep the public sky fresh without spending the daily quota across tabs', async () => {
  let now = epoch,
    calls = 0
  const get = aircraftSource(
    async (url) => {
      assert.equal(new URL(url).host, 'api.adsb.lol')
      calls++
      return snapshot(now)
    },
    { clock: () => now * 1000 },
  )
  for (; now < epoch + 86400; now += 10) {
    const [feed] = await Promise.all([get(), get(), get()])
    if (now < epoch + 5400) assert.equal(feed.status, 'ok')
  }
  assert.ok(calls >= 479 && calls <= 480)
})

test('The public allowance survives restarts, refills while idle and never bursts past its cap', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'sf-air-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'cooldowns.json')
  let now = epoch
  const times = []
  const request = async () => {
    times.push(now)
    return snapshot(now)
  }
  const create = () => aircraftSource(request, { clock: () => now * 1000, file })
  let get = create()
  for (let i = 0; i < 650; i++) {
    const { retryAt } = await get()
    assert.ok(retryAt >= now + 45)
    if (i % 10 === 0) {
      get = create()
      await get()
      assert.equal(times.length, i + 1)
    }
    now = retryAt
    if (i === 460) now += 10 * 3600
    if (i === 461) assert.equal(retryAt - times[i], 45)
  }
  assert.equal(times.length, 650)
  for (let i = 480; i < times.length; i++) assert.ok(times[i] - times[i - 480] >= 86400)
})

test('429 fails over once, honors Retry-After across reloads, then returns to the primary', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'sf-air-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'cooldown.json')
  let now = epoch
  const calls = []
  const provider = async (url) => {
    const host = new URL(url).host
    calls.push(host)
    if (host === 'opendata.adsb.fi' && now < epoch + 240)
      return new Response('limited', {
        status: 429,
        headers: { 'Retry-After': new Date((epoch + 240) * 1000).toUTCString() },
      })
    return snapshot(now)
  }
  const create = () => aircraftSource(provider, { clock: () => now * 1000, file })
  const get = create()
  const a = await Promise.all([get(true), get(true), get(true)])
  assert.deepEqual(calls, ['opendata.adsb.fi', 'api.adsb.lol'])
  for (const report of a) {
    assert.equal(report.provider, 'adsb.lol')
    assert.equal(report.aircraft.length, 1)
  }
  const reloaded = create()
  now += 25
  await reloaded(true)
  assert.equal(calls.length, 2)
  assert.ok(!readFileSync(file, 'utf8').includes(plane.hex))
  now = epoch + 240
  assert.equal((await reloaded(true)).provider, 'adsb.fi')
  assert.equal(calls.length, 3)
  // A subsequent public caller cannot receive the cached personal feed.
  assert.equal((await reloaded()).provider, 'adsb.lol')
})

test('Timeout and rate limit retain recent reports, then expire them and recover without restarting', async () => {
  let now = epoch,
    personal = 0,
    backup = 0
  const get = aircraftSource(
    async (url, opts) => {
      assert.equal(opts.redirect, 'error')
      assert.ok(opts.signal instanceof AbortSignal)
      if (url.startsWith('https://opendata.adsb.fi/')) {
        personal++
        if (now > epoch && now < epoch + 100) throw Error('timeout')
        return snapshot(now)
      }
      backup++
      return new Response(null, { status: 429, headers: { 'Retry-After': '600' } })
    },
    { clock: () => now * 1000 },
  )
  const first = await get(true)
  now += 20
  const second = await get(true)
  assert.equal(second.status, 'unavailable')
  assert.equal(second.timestamp, first.timestamp)
  assert.match(airStatus(second, now, 1, false), /Cached/)
  now = epoch + 76
  assert.equal((await get(true)).aircraft, undefined)
  now = epoch + 150
  const restored = await get(true)
  assert.equal(restored.timestamp, now)
  assert.equal(restored.status, 'ok')
  assert.equal(personal, 4)
  assert.equal(backup, 1)
})

test('An empty sky is valid, malformed and stale reports trigger fallback', async () => {
  for (const bad of [
    () => new Response('not JSON'),
    () => snapshot(epoch - 90),
    () => snapshot(epoch + 100),
  ]) {
    const get = aircraftSource(async (url) => (url.includes('adsb.fi') ? bad() : snapshot(epoch, [])), {
      clock: () => epoch * 1000,
    })
    const response = await get(true)
    assert.equal(response.provider, 'adsb.lol')
    assert.equal(airStatus(response, epoch, 0, false), 'No nearby flights')
  }
})

test('Browser retains reports through a relay failure without replaying expired flights', () => {
  const feed = { ...flights({ now: epoch, ac: [plane] }), status: 'ok', provider: 'adsb.fi' }
  const cached = airUpdate(feed, undefined, epoch + 15)
  assert.equal(cached.timestamp, epoch)
  assert.match(airStatus(cached, epoch + 15, 1, false), /Cached/)
  assert.equal(airStatus(cached, epoch + 15, 1, true), 'Off in replay')
  assert.equal(airUpdate(cached, undefined, epoch + 76).aircraft, undefined)
  const empty = { ...feed, timestamp: epoch + 17, aircraft: [] }
  assert.deepEqual(airUpdate(cached, empty, epoch + 17), empty)
  assert.match(
    airStatus(
      { status: 'unavailable', timestamp: 0, reason: 'rate limited', retryAt: epoch + 30 },
      epoch,
      0,
      false,
    ),
    /Rate limited · 30s/,
  )
})
