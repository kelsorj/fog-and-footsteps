// Four synthetic curb trees obstruct the industrial windows and the
// wooden entrance in the August 2025 views. Keep the trees farther north.
export function obscuresThirdEntry(x: number, z: number) {
  return (x === 1172.5 && z === 1619.2) || (x === 1162.4 && z === 1605.2) ||
    (x === 1157.8 && z === 1599.2) || (x === 1167 && z === 1612.6)
}

// Paint once on the existing road canvas. End at the Townsend crosswalk
// and leave the north loading area and the next block untouched.
export function paintThirdTransit(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1198.19,1672.49)
  g.rotate(Math.atan2(-113.26,157.08))
  g.fillStyle = '#ad4447'
  // Separate Brannan approach with broken red paint past the driveways.
  g.fillRect(4.75,-180,3.5,38)
  for (let y=-140;y<-114;y+=6) g.fillRect(4.75,y,3.5,1.35)
  g.fillRect(4.75,-112,3.5,101)
  g.fillStyle = '#eeeae3'
  g.fillRect(4.6,-180,0.15,38)
  g.fillRect(8.25,-180,0.14,38)
  g.fillRect(8.25,-112,0.14,101)
  g.fillRect(4.6,-112,0.15,70)
  for (let y=-42;y<-12;y+=3) g.fillRect(4.6,y,0.15,1.55)
  g.textAlign = 'center'
  g.font = 'bold 1px Arial'
  for (const y of [-171,-104,-34]) {
    g.save()
    g.translate(6.5,y)
    g.scale(1,2.2)
    g.fillText('ONLY',0,0,2.8)
    g.restore()
  }
  g.restore()
}

// Third and Toni Stone, August 2025 (786175383946533, 1206444814572406).
// Local axes follow the east arm and Third southbound, in metres.
const turn = Math.atan2(6.61, 80.6)
export function paintToniStone(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1381.74, 2095.19)
  g.rotate(turn)
  g.fillStyle = '#d9a33e'
  for (const z of [-0.21, 0.07]) g.fillRect(17, z, 49, 0.14)
  g.fillStyle = '#ece9dd'
  g.fillRect(16.8, -4.5, 0.3, 4.5)
  g.fillRect(16.9, -3.13, 36, 0.14)
  g.fillRect(8.55, -28, 0.14, 17.8)
  g.fillRect(6.4, -28, 0.14, 17.8)
  g.fillStyle = '#509960'
  g.fillRect(17.1, -4.46, 9, 1.3)
  g.fillRect(6.6, -16, 1.88, 5.8)
  g.beginPath()
  g.moveTo(7.65, -6.72)
  g.quadraticCurveTo(8.1, -4.04, 11.45, -3.78)
  g.strokeStyle = '#549654'
  g.lineWidth = 1.25
  g.stroke()
  g.restore()
}

export function toniIsland(b: import('./geometry').Batch) {
  const local = (u: number, v: number) => [
    1381.74 + u*Math.cos(turn) - v*Math.sin(turn),
    2095.19 + u*Math.sin(turn) + v*Math.cos(turn),
  ]
  const edge = [[6.68,-6.46],[7.25,-4.96],[8.34,-3.8],[9.78,-3.14],[11.35,-2.98]]
  for (const [i, [u,v]] of edge.entries()) {
    const [x,z] = local(u,v)
    const y = b.at(x,z)
    if (!i || i === edge.length-1) b.post(0xe5e1d7,x,y+0.16,z,0.82,0.09)
    if (!i) continue
    const [a,c] = local(...edge[i-1] as [number,number])
    b.box(0xb9b7ae,(a+x)/2,(y+b.at(a,c))/2+0.06,(c+z)/2,
      Math.hypot(x-a,z-c)+0.08,0.21,0.42,Math.atan2(c-z,x-a))
  }
}
