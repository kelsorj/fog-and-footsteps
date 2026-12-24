// The lane is flush. In the June 2022 view from Jackson the brick
// shoulders curl around a lighter stone border on both sides of the drive.
// Paint this once into the existing ground map, including the entrance fan.
export function hotalingPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(621.26, -396.35)
  g.rotate(0.0028)
  g.fillStyle = '#94897c'
  g.fillRect(-3.03, 0, 6.06, 89.2)
  for (const side of [-1, 1]) {
    g.save()
    g.scale(side, 1)
    g.beginPath()
    g.moveTo(3.02, 0)
    g.bezierCurveTo(1.45, 0.95, 1.5, 2.45, 1.5, 3.8)
    g.bezierCurveTo(1.5, 7, 2.12, 9, 1.7, 13.5)
    g.lineTo(1.7, 85.9)
    g.bezierCurveTo(1.7, 87.5, 2.15, 88.65, 3.03, 89.2)
    g.strokeStyle = '#b9b2a4'
    g.lineWidth = 0.58
    g.stroke()
    g.lineTo(3.03, 89.2)
    g.lineTo(3.03, 0)
    g.fillStyle = '#9e5d4b'
    g.fill()
    g.restore()
  }
  g.restore()
}
