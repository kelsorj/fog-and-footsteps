import test from 'node:test'
import assert from 'node:assert/strict'
import { gradeAquaticBeach } from '../src/aquaticBeach.ts'

test('Aquatic Park slopes down to a tidal edge without filling the cove or lowering existing land', () => {
  const info = [-1100, -2000, 81, 51, 5]
  const values = new Float32Array(81 * 51).fill(-0.6)
  const index = (x,z) => (x+1100)/5 + (z+2000)/5*81
  values[index(-1000,-1810)] = 3.7
  gradeAquaticBeach({info, values})
  const y = (z) => values[index(-1030,z)]
  assert.ok(y(-1825)<0 && y(-1820)>0 && y(-1820)<1.4)
  assert.ok(y(-1815)<y(-1810) && y(-1805)>1.4 && y(-1800)>1.4)
  assert.equal(values[index(-1000,-1810)], Math.fround(3.7))
  assert.ok(y(-1780)<0)
  const once = values.slice()
  gradeAquaticBeach({info, values})
  assert.deepEqual(values, once)
})
