import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'

const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
const compared = new Set()
for (const file of ['visual-audit', 'aerial-checks']) {
  for (const entry of JSON.parse(readFileSync('docs/' + file + '.json')).entries) {
    if (entry.note && entry.photo && entry.model && entry.finding !== 'obscured') {
      compared.add(entry.segment + '/' + entry.id)
    }
  }
}

function checkStreet(street, total) {
  const seen = new Set()
  for (const segment of segments.filter((s) => s[1] === street)) {
    for (const [id] of segment[10]) {
      assert.ok(!seen.has(id), id)
      assert.ok(compared.has(segment[0] + '/' + id), id)
      seen.add(id)
    }
  }
  assert.equal(seen.size, total)
}

test('Each Kirkham footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('KIRKHAM ST', 423)
})

test('Each Judah footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('JUDAH ST', 440)
})

test('Each Irving footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('IRVING ST', 426)
})

test('Each Lincoln Way footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('LINCOLN WAY', 303)
})

test('Each Fulton footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('FULTON ST', 471)
})

test('Each Cabrillo footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('CABRILLO ST', 408)
})

test('Each Balboa footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('BALBOA ST', 438)
})

test('Each Geary Boulevard footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('GEARY BLVD', 469)
})

test('Each Clement Street footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('CLEMENT ST', 414)
})

test('Each 21st Avenue footprint has street or aerial evidence on its assigned segment', () => {
  checkStreet('21ST AVE', 1035)
})
