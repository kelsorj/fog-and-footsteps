import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const digest = (data) => createHash('sha256').update(data).digest('hex')

test('Misplaced vehicle, dumpster, storefront and street sign photos stay excluded on their reviewed walls', () => {
  const { excluded } = JSON.parse(readFileSync('public/facades/reviewed/reviewed.json'))
  for (const [wall, photo] of [
    ['0008519-3', '474393837223153'],
    ['0018413-3', '311301120649416'],
    ['0014229-2', '765947897426364'],
    ['0021188-2', '973934326699066'],
    ['0014674-2', '273642047840351'],
    ['0113108-8', '497121308142148'],
    ['0082351-7', '1089714184883807'],
    ['0019263-0', '889345762220679'],
    ['0012745-2', '655191439595778'],
    ['0011162-14', '457357349814344'],
    ['0019292-1', '514317880637058'],
    ['0067411-2', '383853404777715'],
    ['0151640-2', '770327930336296'],
    ['0151910-0', '1160469777750202'],
    ['0128539-4', '1316954742031529'],
    ['0142158-2', '468035991098510'],
    ['0014148-9', '3252277898321716'],
    ['0132274-6', '510264785130515'],
    ['0144953-0', '489463173914018'],
    ['0146603-2', '2283917618646786'],
    ['0137278-2', '504225275796564'],
    ['0157113-1', '1344105463158919'],
    ['0153343-1', '1577189982485986'],
    ['0167030-1', '773272860218339'],
    ['0003641-0', '834178860525653'],
    ['0047137-0', '1727933967970809'],
    ['0007718-3', '524510350278397'],
    ['0010080-13', '1235874067753847'],
    ['0010080-15', '467430316283154'],
    ['0010080-17', '2306625819673660'],
    ['0014899-5', '2275066196553478'],
    ['0050107-0', '2669960266779312'],
    ['0100054-0', '2669960266779312'],
    ['0101942-2', '502213089231087'],
    ['0139273-1', '1160639456438313'],
    ['0149992-2', '1143507914991715'],
    ['0152995-2', '2047580859263073'],
    ['0130659-0', '718498259946427'],
    ['0032832-2', '5898440466880951'],
  ])
    assert.ok(excluded[wall]?.includes(photo), wall)
})

test('The wall inspection matches the installed delivery and every recovery donor has credit', () => {
  const marker = JSON.parse(readFileSync('public/world/revision.json'))
  assert.match(marker.audit, /^[a-f0-9]{64}$/)
  const data = readFileSync('public/world/photos.json')
  const check = readFileSync('public/facades/audit/' + marker.audit + '.json')
  assert.equal(digest(check), marker.audit)
  const report = JSON.parse(check)
  assert.equal(digest(data), report.manifest)
  const { revision, summary, catalog } = JSON.parse(data)
  assert.equal(revision, marker.revision)
  assert.equal(report.revision, revision)
  assert.equal(report.checked, summary.accepted)
  assert.equal(marker.accepted, summary.accepted)

  const seen = new Set()
  const kept = new Set()
  let recovered = 0
  function checkCredit(key, credit) {
    assert.ok(credit.by && credit.profile.startsWith('https://www.mapillary.com/app/user/') && credit.photo, key)
    assert.equal(credit.license, 'CC-BY-SA-4.0', key)
    assert.equal(credit.source, 'https://www.mapillary.com/app/?pKey=' + credit.photo, key)
  }
  for (const faces of Object.values(catalog)) {
    for (const [key, face] of Object.entries(faces)) {
      assert.ok(!seen.has(key), 'Duplicate wall ' + key)
      seen.add(key)
      if (face.recovery) {
        recovered++
        for (const donor of face.recovery.donors) checkCredit(key, donor)
      }
      const hidden = report.hidden[key]
      if (hidden) assert.equal(hidden[0], face.photo, key)
      else kept.add(key.split('-')[0])
      if (report.masks[key]) assert.equal(report.masks[key][0], face.photo, key)
    }
  }
  assert.equal(seen.size, report.checked)
  assert.equal(recovered, summary.recovered ?? 0)
  assert.equal(kept.size, report.buildings)
  assert.equal(seen.size - Object.keys(report.hidden).length, report.kept)
  for (const key of Object.keys(report.hidden)) assert.ok(seen.has(key), key)
  for (const key of Object.keys(report.masks)) assert.ok(seen.has(key) && !report.hidden[key], key)
})
