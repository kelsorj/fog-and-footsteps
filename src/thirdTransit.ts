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
