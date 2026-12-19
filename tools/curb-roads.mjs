// Ask the same tile code used on foot. This includes replacement paths,
// divided carriageways and shifts from the measured-curb survey.
import { readFileSync } from 'node:fs'
import { StreetDetail } from '../src/streetDetail.ts'
import { sidewalkStreet } from '../src/curbs.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const streets = new StreetDetail(read('street-detail'), {})
const seen = new Set()
for (const key of read('index').tiles) {
  for (const [name, w, path] of streets.tile(key, read(key).r).roads)
    seen.add(JSON.stringify([name, w, path, sidewalkStreet(name, w)]))
}
process.stdout.write('[' + [...seen].join(',') + ']')
