// Brannan eastbound from Stanford to Second. The cycle lane continues
// between the through and right-turn lanes (August 2025 panoramas).
export function paintBrannanApproach(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1254.86,1392.64)
  g.rotate(Math.atan2(-38.97,53.96))
  g.fillStyle = '#eeeae3'
  for (const u of [9,12,15,18,21,24]) {
    g.fillRect(u-0.66,6.42,1.32,1.86)
    g.fillStyle = '#669464'
    g.fillRect(u-0.66,6.56,1.32,1.58)
    g.fillStyle = '#eeeae3'
  }
  // Transition away from the curb before the right-turn pocket.
  for (const edge of [4.19,6.13]) {
    g.beginPath()
    g.moveTo(25,edge+2.23)
    g.lineTo(34,edge)
    g.lineTo(53,edge)
    g.lineWidth = 0.14
    g.strokeStyle = '#eeeae3'
    g.stroke()
  }
  g.fillRect(53,0.15,0.32,9.17)
  for (const u of [36,47]) {
    g.fillRect(u-2,2.02,3.34,0.22)
    g.beginPath()
    g.moveTo(u+2,2.13)
    g.lineTo(u+0.75,1.51)
    g.lineTo(u+0.75,2.75)
    g.fill()
    g.beginPath()
    g.moveTo(u-1.62,7.18)
    g.quadraticCurveTo(u+0.85,7.18,u+0.85,8.03)
    g.lineWidth=0.27
    g.stroke()
    g.beginPath()
    g.moveTo(u+0.85,8.67)
    g.lineTo(u+0.23,7.84)
    g.lineTo(u+1.47,7.84)
    g.fill()
  }
  g.fillStyle='#9f3536'
  g.fillRect(16,9.32,39,0.19)
  g.restore()
}
