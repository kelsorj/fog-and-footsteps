import { test } from 'node:test'
import assert from 'node:assert/strict'
import { obscuresThirdEntry, paintThirdTransit } from '../src/thirdTransit.ts'

test('Third industrial frontage excludes only the four surveyed tree positions', () => {
  for (const p of [[1172.5,1619.2],[1162.4,1605.2],[1157.8,1599.2],[1167,1612.6]]) {
    assert.ok(obscuresThirdEntry(...p))
    assert.ok(!obscuresThirdEntry(p[0],p[1]+1))
  }
  assert.ok(!obscuresThirdEntry(1146.9,1585.1))
})

test('transit paint ends before the crossing and restores the canvas', () => {
  let depth=0
  const rects=[], text=[]
  paintThirdTransit({
    save(){depth++},restore(){depth--},translate(){},rotate(){},scale(){},
    fillRect(...r){rects.push(r)},fillText(label){text.push(label)},
  })
  assert.equal(depth,0)
  assert.ok(rects.every(([x,y,w,h])=>x>0 && y+h<=-11 && w>0 && h>0))
  assert.deepEqual(text,['ONLY','ONLY','ONLY'])
})
