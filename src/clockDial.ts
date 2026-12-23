import { canvasMaterial } from './waterfrontGeometry'

const sfTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
})

export function clockDial() {
  const { g, map, material } = canvasMaterial(512, 512)
  g.translate(256, 256)
  for (const [r, c] of [
    [255, '#394249'],
    [243, '#bdad82'],
    [237, '#272b2b'],
    [226, '#fff5d4'],
  ] as const) {
    g.fillStyle = c
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#192532'
  g.font = 'bold 48px Georgia'
  g.textAlign = 'center'
  const roman = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
  for (let i = 0; i < 60; i++) {
    g.fillRect(-2, -224, 4, i % 5 === 0 ? 17 : 9)
    if (i % 5 === 0) g.fillText(roman[i / 5], 0, -164)
    g.rotate(Math.PI / 30)
  }

  // All faces on a tower share one texture. Refresh on the first visible frame of
  // each minute, including after a sleeping tab or a daylight saving change.
  let lastMinute = -1
  function update(now = Date.now()) {
    const minute = Math.floor(now / 60000)
    if (lastMinute === minute) return
    lastMinute = minute
    const parts = sfTime.formatToParts(now)
    const h = Number(parts.find((p) => p.type === 'hour')!.value) % 12
    const m = Number(parts.find((p) => p.type === 'minute')!.value)
    // Only clear the center, keeping the numerals and ticks intact.
    g.fillStyle = '#fff5d4'
    g.beginPath()
    g.arc(0, 0, 160, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#192532'
    for (const [angle, len] of [
      [((h + m / 60) * Math.PI) / 6, 108],
      [(m * Math.PI) / 30, 155],
    ]) {
      g.save()
      g.rotate(angle)
      g.fillRect(-7, -len, 14, len + 26)
      g.fillRect(-13, -len + 10, 26, 34)
      g.restore()
    }
    g.beginPath()
    g.arc(0, 0, 16, 0, Math.PI * 2)
    g.fill()
    map.needsUpdate = true
  }
  update()
  material.onBeforeRender = (_, scene) => update(scene?.userData?.sfTime)
  return material
}
