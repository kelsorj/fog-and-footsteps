import { test } from 'node:test'
import assert from 'node:assert/strict'
import { obscuresThirdEntry, paintThirdTransit, paintToniStone, toniIsland } from '../src/thirdTransit.ts'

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

import { paintBrannanApproach } from '../src/brannanApproach.ts'

test('Brannan cycle lane reaches the Second stop line between the two arrow rows', () => {
  const lines=[], arrows=[], marks=[]
  let depth=0
  paintBrannanApproach({
    save(){depth++},restore(){depth--},translate(){},rotate(){},
    fillRect(...r){marks.push(r)},beginPath(){},moveTo(){},
    lineTo(x,y){if(x===53) lines.push(y)},
    quadraticCurveTo(x,y){arrows.push(y)},stroke(){},fill(){},
  })
  assert.equal(depth,0)
  assert.deepEqual(lines,[4.19,6.13])
  assert.equal(arrows.length,2)
  assert.ok(arrows.every(y=>y>lines[1]))
  assert.ok(marks.every(([x,y,w,h])=>x+w<56 && y+h<=9.52))
})

test('Toni Stone leaves the zebra clear and frames the turn with two posts', () => {
  const bars = [], posts = [], pieces = []
  let depth = 0
  paintToniStone({
    save() { depth++ }, restore() { depth-- }, rotate() {}, translate() {},
    beginPath() {}, moveTo() {}, quadraticCurveTo() {}, stroke() {},
    fillRect(...args) { if (this.fillStyle === '#d9a33e') bars.push(args) },
  })
  assert.equal(depth, 0)
  assert.equal(bars.length, 2)
  assert.ok(bars.every(([x,,width]) => x > 15 && x + width < 70))
  toniIsland({at: () => 3, post: (...p) => posts.push(p), box: (...p) => pieces.push(p)})
  assert.equal(posts.length, 2)
  assert.equal(pieces.length, 4)
  assert.ok(pieces.every(([,x,y,z]) => x < 1394 && y > 3 && z > 2088))
})
